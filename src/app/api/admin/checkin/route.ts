import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

function extractOrderCode(raw: string): string | null {
  const match = raw.trim().match(/DLTT[a-zA-Z0-9]{6}/i);
  return match ? match[0].toUpperCase() : null;
}

// GET hỗ trợ:
// - ?all=1: trả toàn bộ danh sách vé đã thanh toán (PAID/CHECKED_IN) để client lọc tức thì 0ms
// - ?code= / ?q=: tra cứu trực tiếp theo mã vé (quét QR) hoặc tìm theo tên/SĐT
export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  if (searchParams.get("all") === "1") {
    try {
      const paidOrders = await prisma.order.findMany({
        where: {
          status: { in: ["PAID", "CHECKED_IN"] },
          ticketQuantity: { gt: 0 },
        },
        orderBy: { createdAt: "desc" },
        include: {
          checkinLogs: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      const orders = paidOrders.map((order) => ({
        orderCode: order.orderCode,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        ticketQuantity: order.ticketQuantity,
        checkedInCount: order.checkedInCount,
        status: order.status,
        checkinLogs: order.checkinLogs,
      }));

      return NextResponse.json({ orders });
    } catch {
      return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
    }
  }

  const rawCode = searchParams.get("code");
  const rawQuery = searchParams.get("q") || rawCode;
  if (!rawQuery || !rawQuery.trim()) {
    return NextResponse.json({ message: "Vui lòng nhập mã vé, tên khách hoặc SĐT" }, { status: 400 });
  }

  try {
    const trimmed = rawQuery.trim();
    const extractedCode = extractOrderCode(trimmed);
    const isExactCodeQuery = Boolean(rawCode) || (Boolean(extractedCode) && trimmed.toUpperCase() === extractedCode);

    // 1. Quét QR (?code=) hoặc nhập đúng trọn vẹn mã vé duy nhất DLTTxxxxxx -> mở thẳng xác nhận check-in
    if (isExactCodeQuery) {
      const targetCode = extractedCode || trimmed.toUpperCase();
      const order = await prisma.order.findUnique({
        where: { orderCode: targetCode },
        include: {
          checkinLogs: {
            orderBy: { createdAt: "asc" },
          },
        },
      });
      if (!order) return NextResponse.json({ message: "Không tìm thấy vé" }, { status: 404 });
      if (order.ticketQuantity === 0) {
        return NextResponse.json(
          { message: `Mã ${order.orderCode} là đóng góp thiện nguyện (không kèm vé vào cửa), không thể check-in.` },
          { status: 400 }
        );
      }
      if (order.status === "PENDING" || order.status === "EXPIRED" || order.status === "CANCELLED") {
        return NextResponse.json(
          { message: `Vé chưa thanh toán hoặc đã huỷ (${order.status})` },
          { status: 400 }
        );
      }

      const payload = {
        orderCode: order.orderCode,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        ticketQuantity: order.ticketQuantity,
        checkedInCount: order.checkedInCount,
        status: order.status,
        checkinLogs: order.checkinLogs,
      };
      return NextResponse.json({ mode: "single", order: payload, ...payload });
    }

    // 2. Tìm kiếm theo Tên (không dấu), SĐT hoặc 1 phần mã vé -> LUÔN trả về danh sách để Staff tự chọn
    const normalizedQuery = normalizeText(trimmed);
    const digitsQuery = trimmed.replace(/\D/g, "");

    const paidOrders = await prisma.order.findMany({
      where: {
        status: { in: ["PAID", "CHECKED_IN"] },
        ticketQuantity: { gt: 0 },
      },
      orderBy: { createdAt: "desc" },
      include: {
        checkinLogs: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const matches = paidOrders
      .filter((order) => {
        const nameMatch = normalizeText(order.customerName).includes(normalizedQuery);
        const codeMatch = order.orderCode.toLowerCase().includes(normalizedQuery);
        const phoneClean = order.customerPhone.replace(/\D/g, "");
        const phoneMatch = digitsQuery.length >= 2 && phoneClean.includes(digitsQuery);
        return nameMatch || codeMatch || phoneMatch;
      })
      .slice(0, 25)
      .map((order) => ({
        orderCode: order.orderCode,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        ticketQuantity: order.ticketQuantity,
        checkedInCount: order.checkedInCount,
        status: order.status,
        checkinLogs: order.checkinLogs,
      }));

    return NextResponse.json({ mode: "list", matches });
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

      if (order.ticketQuantity === 0) {
        return {
          error: `Mã ${order.orderCode} là đóng góp thiện nguyện (không kèm vé vào cửa), không thể check-in.`,
          status: 400 as const,
        };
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

// PATCH: Hoàn tác (giảm bớt) số vé đã check-in — CHỈ dành riêng cho Super Admin
// Có chốt an toàn không cho hoàn tác thấp hơn số ly nước đã order ở quầy /menu
export async function PATCH(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền hoàn tác check-in.");
  }

  try {
    const { orderCode, undoCount } = await req.json();
    const count = Number(undoCount);

    if (!orderCode || !Number.isInteger(count) || count <= 0) {
      return NextResponse.json({ message: "Số vé cần hoàn tác không hợp lệ." }, { status: 400 });
    }

    const normalizedCode = String(orderCode).trim().toUpperCase();

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { orderCode: normalizedCode },
        include: { foodOrders: true },
      });

      if (!order) {
        return { error: "Không tìm thấy vé.", status: 404 as const };
      }

      if (order.checkedInCount <= 0) {
        return { error: "Đơn này chưa có lượt check-in nào để hoàn tác.", status: 400 as const };
      }

      if (count > order.checkedInCount) {
        return {
          error: `Đơn này mới check-in ${order.checkedInCount} vé, không thể hoàn tác ${count} vé.`,
          status: 400 as const,
        };
      }

      // Tính số ly nước đã order (chưa hủy) để bảo vệ sổ quầy nước
      let claimedDrinks = 0;
      for (const fo of order.foodOrders) {
        if (fo.status === "CANCELLED") continue;
        try {
          const parsed = JSON.parse(fo.items);
          if (Array.isArray(parsed)) {
            for (const item of parsed) {
              claimedDrinks += Number(item?.quantity) || 0;
            }
          }
        } catch {}
      }

      const newCheckedInCount = order.checkedInCount - count;
      if (newCheckedInCount < claimedDrinks) {
        const maxUndo = Math.max(0, order.checkedInCount - claimedDrinks);
        return {
          error:
            maxUndo > 0
              ? `Đơn này đã gọi ${claimedDrinks} ly nước, chỉ có thể hoàn tác tối đa ${maxUndo} vé.`
              : `Đơn này đã gọi đủ ${claimedDrinks} ly nước tương ứng số vé check-in nên không thể hoàn tác thêm.`,
          status: 400 as const,
        };
      }

      const newStatus = newCheckedInCount < order.ticketQuantity ? "PAID" : "CHECKED_IN";

      await tx.order.update({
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
          count: -count,
        },
      });

      const refreshed = await tx.order.findUnique({
        where: { id: order.id },
        include: {
          checkinLogs: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      return { refreshed, newCheckedInCount, newStatus };
    });

    if ("error" in result) {
      return NextResponse.json({ message: result.error }, { status: result.status });
    }

    const updated = result.refreshed!;
    return NextResponse.json(
      {
        success: true,
        message: `${admin.displayName} đã hoàn tác ${count} vé cho ${updated.customerName} (còn ${result.newCheckedInCount}/${updated.ticketQuantity} đã vào).`,
        order: {
          orderCode: updated.orderCode,
          customerName: updated.customerName,
          customerPhone: updated.customerPhone,
          ticketQuantity: updated.ticketQuantity,
          checkedInCount: updated.checkedInCount,
          status: updated.status,
          checkinLogs: updated.checkinLogs,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Lỗi hoàn tác checkin:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
