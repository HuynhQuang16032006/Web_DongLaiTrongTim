import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
const PENDING_EXPIRY_MS = 10 * 60 * 1000; // 10 phút

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  const canViewFinancials = isSuperAdmin(admin);

  try {
    // Tự động cập nhật các đơn PENDING quá 10 phút sang EXPIRED để Dashboard luôn chính xác
    await prisma.order.updateMany({
      where: {
        status: "PENDING",
        createdAt: { lt: new Date(Date.now() - PENDING_EXPIRY_MS) },
      },
      data: { status: "EXPIRED" },
    });

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        foodOrders: {
          orderBy: { createdAt: "asc" },
        },
        checkinLogs: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const summary = await prisma.order.aggregate({
      where: { status: { in: ["PAID", "CHECKED_IN"] } },
      _sum: {
        ticketQuantity: true,
        donationAmount: true,
        totalAmount: true,
        checkedInCount: true,
      },
    });

    const foodOrders = await prisma.foodOrder.findMany();
    const foodStats: Record<
      string,
      { total: number; pending: number; ordered: number; delivered: number }
    > = {};
    foodOrders.forEach((fo) => {
      if (fo.status === "CANCELLED") return;
      try {
        const items = JSON.parse(fo.items);
        items.forEach((item: { name: string; quantity: number }) => {
          const qty = Number(item.quantity) || 0;
          if (!item.name || qty <= 0) return;
          if (!foodStats[item.name]) {
            foodStats[item.name] = { total: 0, pending: 0, ordered: 0, delivered: 0 };
          }
          foodStats[item.name].total += qty;
          if (fo.status === "DELIVERED") {
            foodStats[item.name].delivered += qty;
          } else if (fo.status === "ORDERED") {
            foodStats[item.name].ordered += qty;
          } else {
            foodStats[item.name].pending += qty;
          }
        });
      } catch {}
    });

    // Lọc bỏ hoàn toàn dữ liệu tiền đối với tài khoản không phải SUPER_ADMIN
    const sanitizedOrders = canViewFinancials
      ? orders
      : orders.map((order) => ({
          id: order.id,
          orderCode: order.orderCode,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          ticketQuantity: order.ticketQuantity,
          status: order.status,
          checkedInCount: order.checkedInCount,
          confirmedByName: order.confirmedByName,
          confirmedAt: order.confirmedAt,
          wishMessage: order.wishMessage,
          hideWishName: order.hideWishName,
          isWishHidden: order.isWishHidden,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          checkinLogs: order.checkinLogs,
          foodOrders: order.foodOrders.map((fo) => ({
            id: fo.id,
            orderCode: fo.orderCode,
            tableNumber: fo.tableNumber,
            items: fo.items,
            status: fo.status,
            orderedByName: fo.orderedByName,
            orderedAt: fo.orderedAt,
            deliveredByName: fo.deliveredByName,
            deliveredAt: fo.deliveredAt,
            createdAt: fo.createdAt,
            updatedAt: fo.updatedAt,
          })),
        }));

    const sanitizedSummary = canViewFinancials
      ? {
          ticketsSold: summary._sum.ticketQuantity || 0,
          totalDonations: summary._sum.donationAmount || 0,
          totalRevenue: summary._sum.totalAmount || 0,
          totalCheckedIn: summary._sum.checkedInCount || 0,
          foodStats,
        }
      : {
          ticketsSold: summary._sum.ticketQuantity || 0,
          totalCheckedIn: summary._sum.checkedInCount || 0,
          foodStats,
        };

    return NextResponse.json(
      {
        currentAdmin: admin,
        orders: sanitizedOrders,
        summary: sanitizedSummary,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching admin orders:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

// DELETE ?scope=expired — Cho phép Super Admin dọn sạch hàng loạt đơn EXPIRED chưa check-in
export async function DELETE(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền dọn đơn hết hạn");
  }

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");
  if (scope !== "expired") {
    return NextResponse.json({ message: "Tham số không hợp lệ" }, { status: 400 });
  }

  try {
    const expiredOrders = await prisma.order.findMany({
      where: {
        status: "EXPIRED",
        checkedInCount: 0,
      },
      select: { id: true, orderCode: true },
    });

    if (expiredOrders.length === 0) {
      return NextResponse.json({ success: true, deletedCount: 0 });
    }

    const ids = expiredOrders.map((o) => o.id);
    const codes = expiredOrders.map((o) => o.orderCode);

    await prisma.$transaction([
      prisma.foodOrder.deleteMany({ where: { orderCode: { in: codes } } }),
      prisma.checkinLog.deleteMany({ where: { orderId: { in: ids } } }),
      prisma.order.deleteMany({ where: { id: { in: ids } } }),
    ]);

    return NextResponse.json({ success: true, deletedCount: ids.length });
  } catch (error) {
    console.error("Error cleaning up expired orders:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}
