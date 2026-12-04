import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ACC_NO = "6070607062006";
const ACC_NAME = "HUYNH NHAT QUANG";

/**
 * Proxy same-origin trả về ảnh QR chuyển khoản VietQR của đơn hàng
 * giúp trình duyệt iOS/Android tải file PNG trực tiếp / mở bảng Lưu hình ảnh không bị chặn CORS.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderCode = id.trim().toUpperCase();

    const order = await prisma.order.findUnique({
      where: { orderCode },
      select: { orderCode: true, totalAmount: true },
    });

    if (!order) {
      return NextResponse.json({ message: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    const vietQrUrl = `https://img.vietqr.io/image/MB-${ACC_NO}-compact2.png?amount=${order.totalAmount}&addInfo=${order.orderCode}&accountName=${encodeURIComponent(ACC_NAME)}`;
    const upstream = await fetch(vietQrUrl, { cache: "no-store" });

    if (!upstream.ok) {
      return NextResponse.json({ message: "Không thể tải mã QR ngân hàng" }, { status: 502 });
    }

    const arrayBuf = await upstream.arrayBuffer();
    const { searchParams } = new URL(req.url);
    const isDownload = searchParams.get("download") === "1";

    return new NextResponse(Buffer.from(arrayBuf), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, max-age=300",
        ...(isDownload
          ? { "Content-Disposition": `attachment; filename="qr-chuyen-khoan-${order.orderCode}.png"` }
          : {}),
      },
    });
  } catch (error) {
    console.error("Error proxying VietQR image:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
