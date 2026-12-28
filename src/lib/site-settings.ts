import { prisma } from "@/lib/prisma";

export const DEFAULT_PAUSED_NOTICE =
  "Cổng đặt vé trực tuyến đang tạm đóng để hoàn tất khâu chuẩn bị. Quý khán giả vui lòng đăng ký giữ chỗ ưu tiên (0đ) để nhận thông báo mở bán sớm nhất!";

export const DEFAULT_WAITLIST_URL = "https://forms.gle/nCMkQuNuYwyXXj388";

export interface PublicSiteSettings {
  ticketSalesEnabled: boolean;
  donationEnabled: boolean;
  showFundProgress: boolean;
  showLowTicketBadge: boolean;
  pausedNotice: string;
  waitlistUrl: string;
}

export interface AdminSiteSettings extends PublicSiteSettings {
  updatedByName: string | null;
  updatedAt: Date;
}

export async function getSiteSettings(): Promise<AdminSiteSettings> {
  const existing = await prisma.siteSetting.findUnique({
    where: { id: "global" },
  });

  if (existing) {
    return {
      ticketSalesEnabled: existing.ticketSalesEnabled,
      donationEnabled: existing.donationEnabled,
      showFundProgress: existing.showFundProgress,
      showLowTicketBadge: existing.showLowTicketBadge,
      pausedNotice: existing.pausedNotice,
      waitlistUrl: existing.waitlistUrl,
      updatedByName: existing.updatedByName,
      updatedAt: existing.updatedAt,
    };
  }

  const created = await prisma.siteSetting.upsert({
    where: { id: "global" },
    update: {},
    create: {
      id: "global",
      ticketSalesEnabled: false,
      donationEnabled: false,
      showFundProgress: false,
      showLowTicketBadge: false,
      pausedNotice: DEFAULT_PAUSED_NOTICE,
      waitlistUrl: DEFAULT_WAITLIST_URL,
    },
  });

  return {
    ticketSalesEnabled: created.ticketSalesEnabled,
    donationEnabled: created.donationEnabled,
    showFundProgress: created.showFundProgress,
    showLowTicketBadge: created.showLowTicketBadge,
    pausedNotice: created.pausedNotice,
    waitlistUrl: created.waitlistUrl,
    updatedByName: created.updatedByName,
    updatedAt: created.updatedAt,
  };
}
