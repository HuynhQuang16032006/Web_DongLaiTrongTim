import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendTicketEmail } from "@/lib/email";
import { notifyDiscordOrderPaid } from "@/lib/discord";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền xác nhận thanh toán");
  }

  try {
    const { id } = await params;
    const order = await prisma.order.findUnique({ where: { id } });

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    if (order.status === "PAID" || order.status === "CHECKED_IN") {
      return NextResponse.json({ message: "Đơn hàng đã được xác nhận trước đó" }, { status: 400 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: "PAID",
        confirmedByName: admin.displayName,
        confirmedAt: new Date(),
      },
    });

    // Gửi email vé cho khách và báo Discord song song (lỗi Discord không ảnh hưởng trạng thái gửi mail)
    let emailSent = true;
    let emailErrorMsg: string | undefined;
    await Promise.all([
      sendTicketEmail(updatedOrder).catch((emailError: unknown) => {
        emailSent = false;
        emailErrorMsg =
          emailError instanceof Error ? emailError.message : "Lỗi gửi email SMTP";
        console.error("Gửi email thất bại:", emailError);
      }),
      notifyDiscordOrderPaid(updatedOrder, {
        source: "admin",
        confirmedByName: admin.displayName,
      }).catch((e) => {
        console.error("Gửi thông báo Discord thất bại:", e);
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        order: updatedOrder,
        emailSent,
        emailError: emailErrorMsg,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Lỗi xác nhận đơn hàng:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
