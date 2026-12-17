import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendTicketEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// Chống spam gửi lại email (tối đa 1 lần / 60 giây cho mỗi email)
const resendCooldownMap = new Map<string, number>();
const RESEND_COOLDOWN_MS = 60 * 1000;

function normalizePhone(raw: string): string {
  return String(raw || "").replace(/\D/g, "");
}

function normalizeEmail(raw: string): string {
  return String(raw || "").trim().toLowerCase();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode = body?.mode;

    // Chế độ 1: Khách QUÊN mã đơn -> bắt buộc khớp ĐỒNG THỜI cả SĐT + Email
    if (mode === "by_contact") {
      const phoneDigits = normalizePhone(body?.phone || "");
      const email = normalizeEmail(body?.email || "");

      if (phoneDigits.length < 10 || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { message: "Vui lòng nhập đúng cả Số điện thoại và Email đã dùng lúc đặt vé." },
          { status: 400 }
        );
      }

      const candidates = await prisma.order.findMany({
        where: {
          status: { in: ["PAID", "CHECKED_IN"] },
          customerEmail: { equals: email, mode: "insensitive" },
        },
        orderBy: { createdAt: "desc" },
        select: {
          orderCode: true,
          customerName: true,
          customerPhone: true,
          ticketQuantity: true,
          totalAmount: true,
          status: true,
          createdAt: true,
        },
      });

      const matched = candidates
        .filter((o) => normalizePhone(o.customerPhone) === phoneDigits)
        .map((o) => ({
          orderCode: o.orderCode,
          customerName: o.customerName,
          ticketQuantity: o.ticketQuantity,
          totalAmount: o.totalAmount,
          status: o.status,
          createdAt: o.createdAt,
        }));

      if (matched.length === 0) {
        return NextResponse.json(
          {
            message:
              "Không tìm thấy đơn đã thanh toán khớp đồng thời với SĐT và Email này. Vui lòng kiểm tra lại hoặc dùng mục \"Gửi lại qua Email\".",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({ orders: matched }, { status: 200 });
    }

    // Chế độ 2: Khách NHỚ mã đơn -> khớp Mã đơn + (Email HOẶC SĐT)
    if (mode === "by_code") {
      const orderCode = String(body?.orderCode || "").trim().toUpperCase();
      const contactRaw = String(body?.contact || "").trim();

      if (!orderCode || !contactRaw) {
        return NextResponse.json(
          { message: "Vui lòng nhập Mã đơn (DLTT.../QG...) và Email hoặc SĐT đã đăng ký." },
          { status: 400 }
        );
      }

      const order = await prisma.order.findUnique({
        where: { orderCode },
        select: {
          orderCode: true,
          customerName: true,
          customerPhone: true,
          customerEmail: true,
          ticketQuantity: true,
          totalAmount: true,
          status: true,
          createdAt: true,
        },
      });

      if (!order || (order.status !== "PAID" && order.status !== "CHECKED_IN")) {
        return NextResponse.json(
          { message: "Không tìm thấy mã đơn đã thanh toán khớp thông tin bạn cung cấp." },
          { status: 404 }
        );
      }

      const emailMatches = normalizeEmail(contactRaw) === normalizeEmail(order.customerEmail);
      const inputPhoneDigits = normalizePhone(contactRaw);
      const orderPhoneDigits = normalizePhone(order.customerPhone);
      const phoneMatches =
        inputPhoneDigits.length >= 10 &&
        orderPhoneDigits.length >= 10 &&
        inputPhoneDigits === orderPhoneDigits;

      if (!emailMatches && !phoneMatches) {
        return NextResponse.json(
          { message: "Thông tin Email/SĐT chưa khớp với mã đơn này. Vui lòng kiểm tra lại." },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          orders: [
            {
              orderCode: order.orderCode,
              customerName: order.customerName,
              ticketQuantity: order.ticketQuantity,
              totalAmount: order.totalAmount,
              status: order.status,
              createdAt: order.createdAt,
            },
          ],
        },
        { status: 200 }
      );
    }

    // Chế độ 3: Gửi lại Vé QR / Thiệp Tri Ân vào đúng hòm thư Email (hỗ trợ cả đơn QG không có SĐT)
    if (mode === "resend_email") {
      const email = normalizeEmail(body?.email || "");
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ message: "Vui lòng nhập địa chỉ Email hợp lệ." }, { status: 400 });
      }

      const lastSent = resendCooldownMap.get(email) || 0;
      const elapsed = Date.now() - lastSent;
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return NextResponse.json(
          { message: `Vui lòng đợi ${waitSec} giây trước khi yêu cầu gửi lại email.` },
          { status: 429 }
        );
      }

      resendCooldownMap.set(email, Date.now());

      const orders = await prisma.order.findMany({
        where: {
          status: { in: ["PAID", "CHECKED_IN"] },
          customerEmail: { equals: email, mode: "insensitive" },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      });

      for (const order of orders) {
        try {
          await sendTicketEmail(order);
        } catch (err) {
          console.error(`Resend lookup email error for ${order.orderCode}:`, err);
        }
      }

      // Luôn trả về thông báo trung tính để không lộ email nào có/không có trong hệ thống
      return NextResponse.json(
        {
          success: true,
          message:
            "Nếu email này có đơn đã thanh toán, hệ thống đã gửi lại Vé điện tử / Thiệp Tri Ân vào hòm thư của bạn. Vui lòng kiểm tra cả mục Thư rác (Spam) sau 1 phút nhé!",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ message: "Chế độ tra cứu không hợp lệ" }, { status: 400 });
  } catch (error) {
    console.error("Order lookup error:", error);
    return NextResponse.json({ message: "Lỗi máy chủ khi tra cứu. Vui lòng thử lại sau." }, { status: 500 });
  }
}
