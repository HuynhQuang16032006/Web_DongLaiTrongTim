import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền xóa đơn hàng");
  }

  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.foodOrder.deleteMany({ where: { orderCode: order.orderCode } }),
      prisma.checkinLog.deleteMany({ where: { orderId: id } }),
      prisma.order.delete({ where: { id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lỗi xóa đơn hàng:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
