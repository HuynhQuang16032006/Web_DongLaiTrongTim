import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";
import {
  DEFAULT_PAUSED_NOTICE,
  DEFAULT_WAITLIST_URL,
  getSiteSettings,
} from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền xem/điều khiển cổng thanh toán.");
  }

  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error("Error fetching admin site settings:", error);
    return NextResponse.json({ message: "Lỗi máy chủ" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền tắt/bật cổng thanh toán.");
  }

  try {
    const body = await req.json();
    const current = await getSiteSettings();

    const nextTicketSalesEnabled =
      typeof body.ticketSalesEnabled === "boolean"
        ? body.ticketSalesEnabled
        : current.ticketSalesEnabled;

    const nextDonationEnabled =
      typeof body.donationEnabled === "boolean"
        ? body.donationEnabled
        : current.donationEnabled;

    const nextShowFundProgress =
      typeof body.showFundProgress === "boolean"
        ? body.showFundProgress
        : current.showFundProgress;

    const nextShowLowTicketBadge =
      typeof body.showLowTicketBadge === "boolean"
        ? body.showLowTicketBadge
        : current.showLowTicketBadge;

    let nextPausedNotice = current.pausedNotice;
    if (typeof body.pausedNotice === "string") {
      const cleaned = body.pausedNotice.replace(/\s+/g, " ").trim().slice(0, 400);
      nextPausedNotice = cleaned || DEFAULT_PAUSED_NOTICE;
    }

    let nextWaitlistUrl = current.waitlistUrl;
    if (typeof body.waitlistUrl === "string") {
      const cleanedUrl = body.waitlistUrl.trim().slice(0, 300);
      if (cleanedUrl === "") {
        nextWaitlistUrl = "";
      } else if (/^https?:\/\//i.test(cleanedUrl)) {
        nextWaitlistUrl = cleanedUrl;
      } else {
        return NextResponse.json(
          { message: "Link giữ chỗ phải bắt đầu bằng https:// hoặc http://" },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.siteSetting.upsert({
      where: { id: "global" },
      update: {
        ticketSalesEnabled: nextTicketSalesEnabled,
        donationEnabled: nextDonationEnabled,
        showFundProgress: nextShowFundProgress,
        showLowTicketBadge: nextShowLowTicketBadge,
        pausedNotice: nextPausedNotice,
        waitlistUrl: nextWaitlistUrl,
        updatedByName: admin.displayName,
      },
      create: {
        id: "global",
        ticketSalesEnabled: nextTicketSalesEnabled,
        donationEnabled: nextDonationEnabled,
        showFundProgress: nextShowFundProgress,
        showLowTicketBadge: nextShowLowTicketBadge,
        pausedNotice: nextPausedNotice || DEFAULT_PAUSED_NOTICE,
        waitlistUrl: nextWaitlistUrl || DEFAULT_WAITLIST_URL,
        updatedByName: admin.displayName,
      },
    });

    return NextResponse.json(
      {
        success: true,
        settings: {
          ticketSalesEnabled: updated.ticketSalesEnabled,
          donationEnabled: updated.donationEnabled,
          showFundProgress: updated.showFundProgress,
          showLowTicketBadge: updated.showLowTicketBadge,
          pausedNotice: updated.pausedNotice,
          waitlistUrl: updated.waitlistUrl,
          updatedByName: updated.updatedByName,
          updatedAt: updated.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating admin site settings:", error);
    return NextResponse.json({ message: "Lỗi máy chủ khi lưu cấu hình" }, { status: 500 });
  }
}
