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
    const [orders, orderedOrders, deliveredOrders] = await Promise.all([
      prisma.foodOrder.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
        include: { order: { select: { customerName: true } } },
      }),
      prisma.foodOrder.findMany({
        where: { status: "ORDERED" },
        orderBy: [{ orderedAt: "asc" }, { createdAt: "asc" }],
        include: { order: { select: { customerName: true } } },
      }),
      prisma.foodOrder.findMany({
        where: { status: "DELIVERED" },
        orderBy: [{ deliveredAt: "desc" }, { updatedAt: "desc" }],
        take: 100,
        include: { order: { select: { customerName: true } } },
      }),
    ]);

    return NextResponse.json(
      { orders, orderedOrders, deliveredOrders, currentAdmin: admin },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching kitchen orders:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

// POST hỗ trợ chuyển giai đoạn theo thứ tự 3 bước:
// - stage = "ORDERED": PENDING -> ORDERED (Staff xác nhận đã order nước với nhà hàng)
// - stage = "DELIVERED": ORDERED -> DELIVERED (Staff xác nhận đã giao nước tận tay khách)
export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  try {
    const { id, stage = "DELIVERED" } = await req.json();
    if (!id || (stage !== "ORDERED" && stage !== "DELIVERED")) {
      return NextResponse.json({ message: "Thiếu mã đơn nước hoặc trạng thái không hợp lệ" }, { status: 400 });
    }

    if (stage === "ORDERED") {
      // Cập nhật có điều kiện status = PENDING để tránh 2 staff bấm order nhà hàng trùng 1 đơn
      const updateResult = await prisma.foodOrder.updateMany({
        where: { id, status: "PENDING" },
        data: {
          status: "ORDERED",
          orderedById: admin.id,
          orderedByName: admin.displayName,
          orderedAt: new Date(),
        },
      });

      if (updateResult.count === 0) {
        const existing = await prisma.foodOrder.findUnique({ where: { id } });
        if (!existing) {
          return NextResponse.json({ message: "Không tìm thấy đơn nước" }, { status: 404 });
        }
        if (existing.status === "ORDERED") {
          return NextResponse.json(
            {
              message: `Đơn này đã được ${existing.orderedByName || "staff khác"} order với nhà hàng trước đó!`,
              alreadyOrdered: true,
            },
            { status: 409 }
          );
        }
        if (existing.status === "DELIVERED") {
          return NextResponse.json(
            { message: `Đơn này đã được ${existing.deliveredByName || "staff khác"} giao xong trước đó!` },
            { status: 409 }
          );
        }
        return NextResponse.json({ message: "Đơn này đã bị hủy trước đó." }, { status: 409 });
      }

      return NextResponse.json(
        {
          success: true,
          orderedByName: admin.displayName,
        },
        { status: 200 }
      );
    }

    // stage === "DELIVERED": chỉ cho phép giao đơn đã qua bước ORDERED
    const updateResult = await prisma.foodOrder.updateMany({
      where: { id, status: "ORDERED" },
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
      if (existing.status === "PENDING") {
        return NextResponse.json(
          { message: "Vui lòng bấm \"Đã order nhà hàng\" trước khi xác nhận đã giao xong!" },
          { status: 409 }
        );
      }
      if (existing.status === "DELIVERED") {
        return NextResponse.json(
          {
            message: `Đơn này đã được ${existing.deliveredByName || "staff khác"} xác nhận giao trước đó!`,
            alreadyDelivered: true,
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ message: "Đơn này đã bị hủy trước đó." }, { status: 409 });
    }

    return NextResponse.json(
      {
        success: true,
        deliveredByName: admin.displayName,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating kitchen order stage:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

// PATCH hỗ trợ:
// - action = "UNDO_ORDERED": Hoàn tác đơn từ ORDERED -> PENDING (Chờ order nhà hàng)
// - action = "UNDO_DELIVERED" (hoặc "UNDO"): Hoàn tác đơn từ DELIVERED -> ORDERED (Đã order / Chờ giao)
// - action = "CANCEL": Hủy đơn đang ở PENDING hoặc ORDERED (hoàn trả suất ly cho khách)
export async function PATCH(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  try {
    const { id, action } = await req.json();
    const validActions = ["UNDO", "UNDO_ORDERED", "UNDO_DELIVERED", "CANCEL"];
    if (!id || !validActions.includes(action)) {
      return NextResponse.json({ message: "Yêu cầu không hợp lệ" }, { status: 400 });
    }

    if (action === "UNDO_ORDERED") {
      const result = await prisma.foodOrder.updateMany({
        where: { id, status: "ORDERED" },
        data: {
          status: "PENDING",
          orderedById: null,
          orderedByName: null,
          orderedAt: null,
        },
      });

      if (result.count === 0) {
        return NextResponse.json(
          { message: "Đơn nước không ở trạng thái \"Đã order nhà hàng\" hoặc đã thay đổi." },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `${admin.displayName} đã hoàn tác đơn quay lại danh sách "Chờ order nhà hàng".`,
      });
    }

    if (action === "UNDO" || action === "UNDO_DELIVERED") {
      const result = await prisma.foodOrder.updateMany({
        where: { id, status: "DELIVERED" },
        data: {
          status: "ORDERED",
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
        message: `${admin.displayName} đã hoàn tác đơn về mục "Đã order / Chờ giao".`,
      });
    }

    // action === "CANCEL" (cho phép hủy ở cả PENDING và ORDERED, ví dụ nhà hàng báo hết món)
    const result = await prisma.foodOrder.updateMany({
      where: { id, status: { in: ["PENDING", "ORDERED"] } },
      data: {
        status: "CANCELLED",
        orderedById: null,
        orderedByName: null,
        orderedAt: null,
        deliveredById: null,
        deliveredByName: null,
        deliveredAt: null,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Chỉ có thể hủy đơn chưa giao (nếu đã giao, vui lòng hoàn tác trước)." },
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
