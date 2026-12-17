import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const MAX_TICKETS = 120;
const CHARITY_PER_TICKET = 44000;
const PENDING_EXPIRY_MS = 10 * 60 * 1000;

export async function GET() {
  try {
    const settings = await getSiteSettings();
    const expiryCutoff = new Date(Date.now() - PENDING_EXPIRY_MS);

    // Kiểm tra ngầm xem đã bán hết 120/120 vé chưa (không lộ số vé khi chưa hết)
    const activeTicketAgg = await prisma.order.aggregate({
      where: {
        ticketQuantity: { gt: 0 },
        OR: [
          { status: { in: ["PAID", "CHECKED_IN"] } },
          { status: "PENDING", createdAt: { gte: expiryCutoff } },
        ],
      },
      _sum: { ticketQuantity: true },
    });
    const isSoldOut = (activeTicketAgg._sum.ticketQuantity || 0) >= MAX_TICKETS;

    // Chỉ tính và trả về Tổng quỹ thiện nguyện khi Super Admin bật công tắc showFundProgress
    let fundSummary: { totalCharityFund: number; contributorCount: number } | null = null;
    if (settings.showFundProgress) {
      const paidAgg = await prisma.order.aggregate({
        where: { status: { in: ["PAID", "CHECKED_IN"] } },
        _sum: {
          ticketQuantity: true,
          donationAmount: true,
        },
        _count: { id: true },
      });

      const paidTickets = paidAgg._sum.ticketQuantity || 0;
      const paidDonations = paidAgg._sum.donationAmount || 0;
      fundSummary = {
        totalCharityFund: paidTickets * CHARITY_PER_TICKET + paidDonations,
        contributorCount: paidAgg._count.id || 0,
      };
    }

    return NextResponse.json(
      {
        ticketSalesEnabled: settings.ticketSalesEnabled,
        donationEnabled: settings.donationEnabled,
        showFundProgress: settings.showFundProgress,
        pausedNotice: settings.pausedNotice,
        waitlistUrl: settings.waitlistUrl,
        isSoldOut,
        fundSummary,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching public site settings:", error);
    return NextResponse.json(
      {
        ticketSalesEnabled: false,
        donationEnabled: false,
        showFundProgress: false,
        pausedNotice:
          "Cổng đặt vé trực tuyến đang tạm đóng. Vui lòng thử lại sau ít phút!",
        waitlistUrl: "https://forms.gle/nCMkQuNuYwyXXj388",
        isSoldOut: false,
        fundSummary: null,
      },
      { status: 200 }
    );
  }
}
