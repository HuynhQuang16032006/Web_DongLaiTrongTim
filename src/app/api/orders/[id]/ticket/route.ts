import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateTicketImageBuffer } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const orderCode = id.trim().toUpperCase();

    const order = await prisma.order.findUnique({
      where: { orderCode },
      select: {
        orderCode: true,
        customerName: true,
        status: true,
      },
    });

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    if (order.status !== "PAID" && order.status !== "CHECKED_IN") {
      return NextResponse.json(
        { message: "Vé chỉ khả dụng sau khi đơn hàng đã được thanh toán thành công" },
        { status: 403 }
      );
    }

    const ticketBuffer = await generateTicketImageBuffer(order.orderCode, order.customerName);
    const { searchParams } = new URL(req.url);
    const isDownload = searchParams.get("download") === "1";

    const headers = new Headers();
    headers.set("Content-Type", "image/png");
    headers.set(
      "Content-Disposition",
      `${isDownload ? "attachment" : "inline"}; filename="ve-dong-lai-trong-tim-${order.orderCode}.png"`
    );
    headers.set("Cache-Control", "private, max-age=3600");

    return new NextResponse(new Uint8Array(ticketBuffer), { status: 200, headers });
  } catch (error) {
    console.error("Error generating ticket download:", error);
    return NextResponse.json({ message: "Không thể tạo ảnh vé" }, { status: 500 });
  }
}
