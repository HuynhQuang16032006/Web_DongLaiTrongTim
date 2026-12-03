import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// GET dùng để kiểm tra mã vé trước khi checkin (trả về tổng vé, đã checkin, lịch sử checkin)
export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.json({ message: "Thiếu mã vé" }, { status: 400 });

  try {
    const order = await prisma.order.findUnique({
      where: { orderCode: code.toUpperCase() },
      include: {
        checkinLogs: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!order) return NextResponse.json({ message: "Không tìm thấy vé" }, { status: 404 });
    if (order.status === "PENDING" || order.status === "EXPIRED") {
      return NextResponse.json(
        { message: `Vé chưa thanh toán hoặc đã huỷ (${order.status})` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      orderCode: order.orderCode,
      customerName: order.customerName,
      ticketQuantity: order.ticketQuantity,
      checkedInCount: order.checkedInCount,
      status: order.status,
      checkinLogs: order.checkinLogs,
    });
  } catch {
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();

  try {
    const { orderCode, checkinCount } = await req.json();
    const count = Number(checkinCount);

    if (!orderCode || !Number.isInteger(count) || count <= 0) {
      return NextResponse.json({ message: "Vui lòng nhập số lượng hợp lệ" }, { status: 400 });
    }

    const normalizedCode = String(orderCode).trim().toUpperCase();

    // Dùng transaction để tránh xung đột khi 2 tài khoản check-in cùng 1 vé cùng thời điểm
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { orderCode: normalizedCode },
      });

      if (!order) {
        return { error: "Không tìm thấy vé", status: 404 as const };
      }

      if (order.status === "PENDING" || order.status === "EXPIRED") {
        return { error: "Vé chưa thanh toán!", status: 400 as const };
      }

      const availableToCheckin = order.ticketQuantity - order.checkedInCount;

      if (availableToCheckin <= 0) {
        return { error: "Mã vé này ĐÃ ĐƯỢC CHECK-IN đủ số lượng!", status: 400 as const };
      }

      if (count > availableToCheckin) {
        return { error: `Mã vé này chỉ còn trống ${availableToCheckin} chỗ.`, status: 400 as const };
      }

      const newCheckedInCount = order.checkedInCount + count;
      const newStatus = newCheckedInCount === order.ticketQuantity ? "CHECKED_IN" : order.status;

      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          checkedInCount: newCheckedInCount,
          status: newStatus,
        },
      });

      await tx.checkinLog.create({
        data: {
          orderId: order.id,
          adminId: admin.id,
          adminName: admin.displayName,
          count,
        },
      });

      return { updatedOrder, newCheckedInCount };
    });

    if ("error" in result) {
      return NextResponse.json({ message: result.error }, { status: result.status });
    }

    return NextResponse.json(
      {
        success: true,
        message: `${admin.displayName} đã check-in thành công ${count} khách cho đơn ${result.updatedOrder.customerName} (${result.newCheckedInCount}/${result.updatedOrder.ticketQuantity})`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Lỗi checkin:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
