import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendTicketEmail } from "@/lib/email";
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
    return forbiddenResponse("Chỉ Super Admin mới có quyền sửa email hoặc gửi lại vé");
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const rawEmail = typeof body?.customerEmail === "string" ? body.customerEmail.trim() : "";

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    if (order.status !== "PAID" && order.status !== "CHECKED_IN") {
      return NextResponse.json(
        { message: "Chỉ có thể gửi lại vé cho các đơn đã thanh toán" },
        { status: 400 }
      );
    }

    let targetOrder = order;
    let emailUpdated = false;

    if (rawEmail && rawEmail !== order.customerEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
        return NextResponse.json({ message: "Địa chỉ email mới không hợp lệ" }, { status: 400 });
      }
      targetOrder = await prisma.order.update({
        where: { id },
        data: { customerEmail: rawEmail },
      });
      emailUpdated = true;
    }

    await sendTicketEmail(targetOrder);

    const docLabel = targetOrder.ticketQuantity === 0 ? "thiệp tri ân" : "vé";
    return NextResponse.json(
      {
        success: true,
        order: targetOrder,
        message: emailUpdated
          ? `Đã cập nhật email thành ${targetOrder.customerEmail} và gửi lại ${docLabel} thành công!`
          : `Đã gửi lại email ${docLabel} đến ${targetOrder.customerEmail} thành công!`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Resend ticket error:", error);
    return NextResponse.json(
      { message: "Gửi lại email thất bại. Vui lòng kiểm tra địa chỉ email hoặc thử lại sau." },
      { status: 500 }
    );
  }
}
