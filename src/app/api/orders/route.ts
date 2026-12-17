import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import crypto from "crypto";

const MAX_TICKETS = 120;
const TICKET_PRICE = 89000;
const MIN_DONATION_ONLY = 10000;
const PENDING_EXPIRY_MS = 10 * 60 * 1000; // 10 phút

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      ticketQuantity,
      donationAmount,
      wishMessage,
      hideWishName,
    } = body;

    const cleanName = typeof customerName === "string" ? customerName.trim() : "";
    const cleanPhone = typeof customerPhone === "string" ? customerPhone.trim() : "";
    const cleanEmail = typeof customerEmail === "string" ? customerEmail.trim() : "";
    const cleanWish =
      typeof wishMessage === "string"
        ? wishMessage.replace(/\s+/g, " ").trim().slice(0, 180)
        : "";
    const normalizedWish = cleanWish.length > 0 ? cleanWish : null;
    const shouldHideWishName = Boolean(hideWishName);
    const qty = Number(ticketQuantity);
    const donation = Math.max(0, Math.floor(Number(donationAmount) || 0));
    const isDonationOnly = Number.isInteger(qty) && qty === 0;

    // Kiểm tra công tắc Bật/Tắt cổng thanh toán từ Super Admin
    const siteSettings = await getSiteSettings();
    if (isDonationOnly && !siteSettings.donationEnabled) {
      return NextResponse.json(
        {
          message:
            "Cổng đóng góp trực tuyến hiện đang tạm đóng. Cảm ơn tấm lòng của bạn!",
        },
        { status: 403 }
      );
    }
    if (!isDonationOnly && !siteSettings.ticketSalesEnabled) {
      return NextResponse.json(
        {
          message:
            siteSettings.pausedNotice ||
            "Cổng đặt vé trực tuyến hiện đang tạm đóng. Vui lòng đăng ký giữ chỗ ưu tiên!",
        },
        { status: 403 }
      );
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json({ message: "Vui lòng nhập địa chỉ email hợp lệ" }, { status: 400 });
    }

    if (isDonationOnly) {
      const donorName = cleanName || "Nhà hảo tâm ẩn danh";
      if (donation < MIN_DONATION_ONLY) {
        return NextResponse.json(
          { message: "Số tiền quyên góp tối thiểu là 10.000đ" },
          { status: 400 }
        );
      }

      if (cleanPhone) {
        const phoneDigits = cleanPhone.replace(/\D/g, "");
        if (phoneDigits.length < 10) {
          return NextResponse.json(
            { message: "Số điện thoại không hợp lệ (cần tối thiểu 10 chữ số)" },
            { status: 400 }
          );
        }
      }

      // Tạo mã ghi nhận quyên góp riêng (tiền tố QG), không trừ vào kho 120 vé
      const uniqueId = crypto.randomBytes(3).toString("hex").toUpperCase();
      const orderCode = `QG${uniqueId}`;

      const order = await prisma.order.create({
        data: {
          orderCode,
          customerName: donorName,
          customerPhone: cleanPhone,
          customerEmail: cleanEmail,
          ticketQuantity: 0,
          ticketPrice: 0,
          donationAmount: donation,
          totalAmount: donation,
          wishMessage: normalizedWish,
          hideWishName: shouldHideWishName || donorName === "Nhà hảo tâm ẩn danh",
        },
      });

      return NextResponse.json({ orderCode: order.orderCode }, { status: 201 });
    }

    if (!cleanName || !cleanPhone || !Number.isInteger(qty) || qty < 1) {
      return NextResponse.json({ message: "Vui lòng điền đầy đủ thông tin bắt buộc" }, { status: 400 });
    }

    if (qty > 10) {
      return NextResponse.json({ message: "Mỗi lượt chỉ được đặt tối đa 10 vé" }, { status: 400 });
    }

    const phoneDigits = cleanPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      return NextResponse.json(
        { message: "Số điện thoại không hợp lệ (cần tối thiểu 10 chữ số)" },
        { status: 400 }
      );
    }

    const totalAmount = qty * TICKET_PRICE + donation;
    const expiryCutoff = new Date(Date.now() - PENDING_EXPIRY_MS);

    // Thực hiện trong transaction để vừa tự giải phóng các đơn PENDING quá 10 phút,
    // vừa chống bán lố 120 vé khi có nhiều khách bấm đặt cùng thời điểm
    const result = await prisma.$transaction(async (tx) => {
      // 1. Chuyển các đơn PENDING quá 10 phút sang EXPIRED để nhả vé tự động
      await tx.order.updateMany({
        where: {
          status: "PENDING",
          createdAt: { lt: expiryCutoff },
        },
        data: { status: "EXPIRED" },
      });

      // 2. Tính tổng vé đang được giữ / đã bán
      const currentOrders = await tx.order.aggregate({
        _sum: { ticketQuantity: true },
        where: { status: { notIn: ["CANCELLED", "EXPIRED"] } },
      });

      const currentSold = currentOrders._sum.ticketQuantity || 0;
      if (currentSold + qty > MAX_TICKETS) {
        return {
          error: `Chỉ còn lại ${Math.max(0, MAX_TICKETS - currentSold)} vé.`,
          status: 400 as const,
        };
      }

      // 3. Tạo mã đơn hàng duy nhất: DLTT + 6 ký tự hex viết hoa
      const uniqueId = crypto.randomBytes(3).toString("hex").toUpperCase();
      const orderCode = `DLTT${uniqueId}`;

      const order = await tx.order.create({
        data: {
          orderCode,
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerEmail: cleanEmail,
          ticketQuantity: qty,
          ticketPrice: TICKET_PRICE,
          donationAmount: donation,
          totalAmount,
          wishMessage: normalizedWish,
          hideWishName: shouldHideWishName,
        },
      });

      return { order };
    });

    if ("error" in result) {
      return NextResponse.json({ message: result.error }, { status: result.status });
    }

    return NextResponse.json({ orderCode: result.order.orderCode }, { status: 201 });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
