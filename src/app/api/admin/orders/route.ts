import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedAdmin, isSuperAdmin, unauthorizedResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  const canViewFinancials = isSuperAdmin(admin);

  try {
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
    const foodStats: Record<string, { total: number; delivered: number; pending: number }> = {};
    foodOrders.forEach((fo) => {
      if (fo.status === "CANCELLED") return;
      try {
        const items = JSON.parse(fo.items);
        const isDelivered = fo.status === "DELIVERED";
        items.forEach((item: { name: string; quantity: number }) => {
          const qty = Number(item.quantity) || 0;
          if (!item.name || qty <= 0) return;
          if (!foodStats[item.name]) {
            foodStats[item.name] = { total: 0, delivered: 0, pending: 0 };
          }
          foodStats[item.name].total += qty;
          if (isDelivered) {
            foodStats[item.name].delivered += qty;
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
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          checkinLogs: order.checkinLogs,
          foodOrders: order.foodOrders.map((fo) => ({
            id: fo.id,
            orderCode: fo.orderCode,
            tableNumber: fo.tableNumber,
            items: fo.items,
            status: fo.status,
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
