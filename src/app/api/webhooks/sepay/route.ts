import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendTicketEmail } from "@/lib/email";
import { notifyDiscordOrderPaid } from "@/lib/discord";

// Khóa bảo mật cấu hình trên Webhook của SePay để xác thực
const SEPAY_WEBHOOK_TOKEN = (process.env.SEPAY_WEBHOOK_TOKEN || "dongband-sepay-token").trim();

function isValidSepayAuthHeader(authHeader: string | null): boolean {
  if (!authHeader || !SEPAY_WEBHOOK_TOKEN) return false;
  const provided = authHeader.trim().replace(/^(?:Apikey|Bearer)\s+/i, "").trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(SEPAY_WEBHOOK_TOKEN, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    // 1. Xác thực Webhook bằng so khớp Token chính xác (chống timing attack & khớp chuỗi con)
    const authHeader = req.headers.get("Authorization");
    if (!isValidSepayAuthHeader(authHeader)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // 2. Nhận dữ liệu từ SePay
    const body = await req.json();
    // Payload của SePay tham khảo: https://docs.sepay.vn/
    const { transferAmount, content, transferType } = body;

    // Chỉ xử lý giao dịch cộng tiền (tiền vào)
    if (transferType !== "in") {
      return NextResponse.json({ message: "Ignored" }, { status: 200 });
    }

    // 3. Trích xuất mã đơn hàng từ nội dung chuyển khoản (Ví dụ: DLTTABC123 hoặc QGABC123)
    // Dùng Regex để tìm mã bắt đầu bằng DLTT (vé) hoặc QG (chỉ quyên góp) và theo sau là 6 ký tự
    const contentText = typeof content === "string" ? content : "";
    const orderCodeMatch = contentText.match(/(?:DLTT|QG)[a-zA-Z0-9]{6}/i);
    if (!orderCodeMatch) {
      return NextResponse.json({ message: "Không tìm thấy mã đơn hàng trong nội dung" }, { status: 200 });
    }

    const orderCode = orderCodeMatch[0].toUpperCase();

    // 4. Tìm đơn hàng trong hệ thống
    const order = await prisma.order.findUnique({
      where: { orderCode }
    });

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng trong hệ thống" }, { status: 200 });
    }

    if (order.status === "PAID" || order.status === "CHECKED_IN") {
      return NextResponse.json({ message: "Đơn hàng đã được thanh toán trước đó" }, { status: 200 });
    }

    if (order.status === "CANCELLED") {
      return NextResponse.json({ message: "Đơn hàng đã bị hủy" }, { status: 200 });
    }

    // 5. Kiểm tra số tiền chuyển có đủ không (Cho phép chuyển thừa, nhưng không được thiếu)
    if (Number(transferAmount) < order.totalAmount) {
      return NextResponse.json({ message: "Số tiền chuyển khoản không đủ" }, { status: 200 });
    }

    // 6. Cập nhật có điều kiện trạng thái PENDING/EXPIRED -> PAID + ghi nhận thời điểm confirmedAt
    //    để tránh race condition khi SePay retry song song và giữ đúng thứ tự Bảng Lời Chúc
    const updateResult = await prisma.order.updateMany({
      where: {
        orderCode,
        status: { in: ["PENDING", "EXPIRED"] },
      },
      data: {
        status: "PAID",
        confirmedAt: new Date(),
      },
    });

    if (updateResult.count === 0) {
      return NextResponse.json({ message: "Đơn hàng đã được xử lý trước đó" }, { status: 200 });
    }

    const updatedOrder = await prisma.order.findUnique({
      where: { orderCode },
    });

    // 7. Tự động gửi Email vé và bắn thông báo Discord song song (cô lập lỗi từng luồng)
    if (updatedOrder) {
      await Promise.all([
        sendTicketEmail(updatedOrder).catch((e) => {
          console.error("Gửi email vé thất bại:", e);
        }),
        notifyDiscordOrderPaid(updatedOrder, {
          source: "sepay",
          paidAmount: Number(transferAmount),
        }).catch((e) => {
          console.error("Gửi thông báo Discord thất bại:", e);
        }),
      ]);
    }

    return NextResponse.json({ success: true, message: "Đã xác nhận thanh toán thành công" }, { status: 200 });

  } catch (error) {
    console.error("Lỗi xử lý webhook SePay:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
