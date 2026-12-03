import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  try {
    const [orders, deliveredOrders] = await Promise.all([
      prisma.foodOrder.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
        include: { order: { select: { customerName: true } } },
      }),
      prisma.foodOrder.findMany({
        where: { status: "DELIVERED" },
        orderBy: [{ deliveredAt: "desc" }, { updatedAt: "desc" }],
        take: 100,
        include: { order: { select: { customerName: true } } },
      }),
    ]);

    return NextResponse.json({ orders, deliveredOrders, currentAdmin: admin }, { status: 200 });
  } catch (error) {
    console.error("Error fetching kitchen orders:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: "Thiếu mã đơn nước" }, { status: 400 });
    }

    // Cập nhật có điều kiện status = PENDING để tránh 2 admin bấm xác nhận trùng 1 đơn
    const updateResult = await prisma.foodOrder.updateMany({
      where: { id, status: "PENDING" },
      data: {
        status: "DELIVERED",
        deliveredById: admin.id,
        deliveredByName: admin.displayName,
        deliveredAt: new Date(),
      },
    });

    if (updateResult.count === 0) {
      const existing = await prisma.foodOrder.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json({ message: "Không tìm thấy đơn nước" }, { status: 404 });
      }
      return NextResponse.json(
        {
          message: `Đơn này đã được ${existing.deliveredByName || "admin khác"} xác nhận giao trước đó!`,
          alreadyDelivered: true,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        deliveredByName: admin.displayName,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error confirming kitchen delivery:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}
