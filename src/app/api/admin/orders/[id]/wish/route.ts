import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền ẩn hoặc hiện lời chúc");
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const isWishHidden = Boolean(body?.isWishHidden);

    const existing = await prisma.order.findUnique({
      where: { id },
      select: { id: true, wishMessage: true },
    });

    if (!existing) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { isWishHidden },
      select: { id: true, isWishHidden: true },
    });

    return NextResponse.json(
      {
        success: true,
        order: updated,
        message: isWishHidden
          ? "Đã ẩn lời chúc khỏi trang chủ!"
          : "Đã hiện lại lời chúc trên trang chủ!",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error toggling wish visibility:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
