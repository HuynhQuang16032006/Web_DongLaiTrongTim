import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json(
      {
        ticketSalesEnabled: settings.ticketSalesEnabled,
        donationEnabled: settings.donationEnabled,
        pausedNotice: settings.pausedNotice,
        waitlistUrl: settings.waitlistUrl,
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
        pausedNotice:
          "Cổng đặt vé trực tuyến đang tạm đóng. Vui lòng thử lại sau ít phút!",
        waitlistUrl: "https://forms.gle/nCMkQuNuYwyXXj388",
      },
      { status: 200 }
    );
  }
}
