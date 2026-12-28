import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const MAX_TICKETS = 120;
const LOW_TICKET_THRESHOLD = 30;
const CHARITY_PER_TICKET = 44000;
const PENDING_EXPIRY_MS = 10 * 60 * 1000;

export async function GET() {
  try {
    const expiryCutoff = new Date(Date.now() - PENDING_EXPIRY_MS);

    // Chạy song song 2 truy vấn nhẹ nhất để giảm độ trễ khi đông khách mở trang chủ cùng lúc
    const [settings, activeTicketAgg] = await Promise.all([
      getSiteSettings(),
      prisma.order.aggregate({
        where: {
          ticketQuantity: { gt: 0 },
          OR: [
            { status: { in: ["PAID", "CHECKED_IN"] } },
            { status: "PENDING", createdAt: { gte: expiryCutoff } },
          ],
        },
        _sum: { ticketQuantity: true },
      }),
    ]);

    const activeTickets = activeTicketAgg._sum.ticketQuantity || 0;
    const remainingRaw = Math.max(0, MAX_TICKETS - activeTickets);
    const isSoldOut = remainingRaw === 0;

    // Chỉ trả về số vé còn lại khi Super Admin bật công tắc showLowTicketBadge VÀ còn từ 1 đến 30 vé
    const remainingTickets =
      settings.showLowTicketBadge && remainingRaw > 0 && remainingRaw <= LOW_TICKET_THRESHOLD
        ? remainingRaw
        : null;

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
        showLowTicketBadge: settings.showLowTicketBadge,
        pausedNotice: settings.pausedNotice,
        waitlistUrl: settings.waitlistUrl,
        isSoldOut,
        remainingTickets,
        fundSummary,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10",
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
        showLowTicketBadge: false,
        pausedNotice:
          "Cổng đặt vé trực tuyến đang tạm đóng. Vui lòng thử lại sau ít phút!",
        waitlistUrl: "https://forms.gle/nCMkQuNuYwyXXj388",
        isSoldOut: false,
        remainingTickets: null,
        fundSummary: null,
      },
      { status: 200 }
    );
  }
}
