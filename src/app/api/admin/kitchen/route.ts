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

// PATCH hỗ trợ:
// - action = "UNDO": Hoàn tác đơn đã giao nhầm quay về trạng thái PENDING (Chờ làm)
// - action = "CANCEL": Hủy đơn nước đang chờ làm (hoàn trả lại suất ly cho mã vé của khách)
export async function PATCH(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  try {
    const { id, action } = await req.json();
    if (!id || (action !== "UNDO" && action !== "CANCEL")) {
      return NextResponse.json({ message: "Yêu cầu không hợp lệ" }, { status: 400 });
    }

    if (action === "UNDO") {
      const result = await prisma.foodOrder.updateMany({
        where: { id, status: "DELIVERED" },
        data: {
          status: "PENDING",
          deliveredById: null,
          deliveredByName: null,
          deliveredAt: null,
        },
      });

      if (result.count === 0) {
        return NextResponse.json(
          { message: "Đơn nước không ở trạng thái đã giao hoặc đã được hoàn tác trước đó." },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `${admin.displayName} đã hoàn tác đơn về danh sách chờ làm.`,
      });
    }

    // action === "CANCEL"
    const result = await prisma.foodOrder.updateMany({
      where: { id, status: "PENDING" },
      data: {
        status: "CANCELLED",
        deliveredById: null,
        deliveredByName: null,
        deliveredAt: null,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Chỉ có thể hủy đơn đang chờ làm (nếu đã giao, vui lòng hoàn tác trước)." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${admin.displayName} đã hủy đơn nước và hoàn lại suất ly cho khách.`,
    });
  } catch (error) {
    console.error("Error updating kitchen order:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}
