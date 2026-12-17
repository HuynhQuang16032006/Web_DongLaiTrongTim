import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  if (!code) return NextResponse.json({ message: "Thiếu mã vé" }, { status: 400 });

  try {
    const order = await prisma.order.findUnique({
      where: { orderCode: code.toUpperCase() },
      include: {
        foodOrders: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) return NextResponse.json({ message: "Mã vé không hợp lệ" }, { status: 404 });
    if (order.ticketQuantity === 0) {
      return NextResponse.json(
        { message: `Mã ${order.orderCode} là đóng góp thiện nguyện (không kèm phần nước uống).` },
        { status: 400 }
      );
    }
    if (order.status === "PENDING" || order.status === "EXPIRED" || order.status === "CANCELLED") {
      return NextResponse.json({ message: "Vé chưa thanh toán hoặc chưa hợp lệ" }, { status: 400 });
    }

    let claimedDrinks = 0;
    const drinkOrders: {
      id: string;
      tableNumber: string;
      status: string;
      items: { name: string; quantity: number; note?: string }[];
      createdAt: Date;
      orderedAt: Date | null;
      deliveredAt: Date | null;
    }[] = [];

    order.foodOrders.forEach((fo) => {
      if (fo.status !== "CANCELLED") {
        try {
          const parsedItems = JSON.parse(fo.items);
          const safeItems: { name: string; quantity: number; note?: string }[] = [];
          parsedItems.forEach((item: { name?: string; quantity?: number; note?: string }) => {
            const qty = Number(item.quantity) || 0;
            claimedDrinks += qty;
            if (item.name && qty > 0) {
              safeItems.push({ name: item.name, quantity: qty, note: item.note || "" });
            }
          });
          drinkOrders.push({
            id: fo.id,
            tableNumber: fo.tableNumber,
            status: fo.status,
            items: safeItems,
            createdAt: fo.createdAt,
            orderedAt: fo.orderedAt,
            deliveredAt: fo.deliveredAt,
          });
        } catch {}
      }
    });

    const availableFree = Math.max(0, order.checkedInCount - claimedDrinks);

    return NextResponse.json({
      customerName: order.customerName,
      ticketQuantity: order.ticketQuantity,
      checkedInCount: order.checkedInCount,
      claimedDrinks,
      availableFree,
      drinkOrders,
    });
  } catch (error) {
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { orderCode, tableNumber, items } = await req.json();

    const cleanCode = typeof orderCode === "string" ? orderCode.trim().toUpperCase() : "";
    const cleanTable = typeof tableNumber === "string" ? tableNumber.trim().replace(/^bàn\s+/i, "") : "";

    if (!cleanCode || !cleanTable || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ message: "Vui lòng điền đủ thông tin bàn và chọn nước" }, { status: 400 });
    }

    // Kiểm tra và làm sạch từng món (bắt buộc số lượng nguyên dương)
    const sanitizedItems: { id?: number; name: string; quantity: number; category?: string; note: string }[] = [];
    let requestedQuantity = 0;
    for (const raw of items) {
      const qty = Number(raw?.quantity);
      const name = typeof raw?.name === "string" ? raw.name.trim() : "";
      if (!name || !Number.isInteger(qty) || qty <= 0) {
        return NextResponse.json({ message: "Số lượng món nước không hợp lệ" }, { status: 400 });
      }
      requestedQuantity += qty;
      sanitizedItems.push({
        id: typeof raw?.id === "number" ? raw.id : undefined,
        name,
        quantity: qty,
        category: typeof raw?.category === "string" ? raw.category : undefined,
        note: typeof raw?.note === "string" ? raw.note.trim().slice(0, 200) : "",
      });
    }

    // Thực hiện trong transaction để tránh race condition khi nhiều người dùng chung 1 mã vé đặt cùng lúc
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { orderCode: cleanCode },
        include: { foodOrders: true },
      });

      if (!order) {
        return { error: "Không tìm thấy mã vé này", status: 404 as const };
      }

      if (order.ticketQuantity === 0) {
        return {
          error: `Mã ${order.orderCode} là đóng góp thiện nguyện (không kèm phần nước uống).`,
          status: 400 as const,
        };
      }

      if (order.status !== "PAID" && order.status !== "CHECKED_IN") {
        return { error: "Vé chưa thanh toán hoặc không hợp lệ", status: 400 as const };
      }

      let claimedDrinks = 0;
      order.foodOrders.forEach((fo) => {
        if (fo.status === "CANCELLED") return;
        try {
          const pastItems = JSON.parse(fo.items);
          pastItems.forEach((item: { quantity?: number }) => {
            claimedDrinks += Number(item.quantity) || 0;
          });
        } catch {}
      });

      const availableFree = Math.max(0, order.checkedInCount - claimedDrinks);

      if (requestedQuantity > availableFree) {
        return {
          error: `Lỗi: Với số lượng ${order.checkedInCount} người đã check-in, bạn chỉ còn được chọn thêm ${availableFree} ly nước.`,
          status: 400 as const,
        };
      }

      const foodOrder = await tx.foodOrder.create({
        data: {
          orderCode: cleanCode,
          tableNumber: cleanTable,
          items: JSON.stringify(sanitizedItems),
          totalAmount: 0,
        },
      });

      return { foodOrder };
    });

    if ("error" in result) {
      return NextResponse.json({ message: result.error }, { status: result.status });
    }

    return NextResponse.json({ success: true, foodOrder: result.foodOrder }, { status: 201 });
  } catch (error) {
    console.error("Lỗi tạo đơn:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
