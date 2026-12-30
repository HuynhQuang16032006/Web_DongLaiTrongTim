import { prisma } from "@/lib/prisma";

const MAX_TICKETS = 120;
const DISCORD_TIMEOUT_MS = 5000;

export interface DiscordOrderInfo {
  orderCode: string;
  customerName: string;
  ticketQuantity: number;
  donationAmount: number;
  totalAmount: number;
}

export interface DiscordNotifyOptions {
  source: "sepay" | "admin";
  confirmedByName?: string | null;
  paidAmount?: number;
}

function formatVnd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;
}

function sanitizeDisplayName(name: string): string {
  // Tránh ký tự markdown làm vỡ định dạng trên Apple Watch/Discord
  return (name || "Khách hàng").trim().replace(/[*_`~|>]/g, "");
}

export async function notifyDiscordOrderPaid(
  order: DiscordOrderInfo,
  options: DiscordNotifyOptions
): Promise<boolean> {
  const webhookUrl = (process.env.DISCORD_WEBHOOK_URL || "").trim();
  if (!webhookUrl) {
    return false;
  }

  try {
    const paidAgg = await prisma.order.aggregate({
      where: { status: { in: ["PAID", "CHECKED_IN"] } },
      _sum: { ticketQuantity: true },
    });
    const totalTicketsSold = paidAgg._sum.ticketQuantity ?? 0;

    const safeName = sanitizeDisplayName(order.customerName);
    const lines: string[] = [];

    if (order.ticketQuantity > 0) {
      lines.push(`🎟 **${safeName}** đã mua **${order.ticketQuantity} vé**`);

      let payLine = `💰 Thanh toán: **${formatVnd(order.totalAmount)}**`;
      if (order.donationAmount > 0) {
        payLine += ` *(gồm +${formatVnd(order.donationAmount)} quyên góp)*`;
      }
      if (
        typeof options.paidAmount === "number" &&
        options.paidAmount > order.totalAmount
      ) {
        payLine += ` *(CK thực nhận: ${formatVnd(options.paidAmount)})*`;
      }
      lines.push(payLine);
    } else {
      const displayAmount =
        typeof options.paidAmount === "number" && options.paidAmount > order.totalAmount
          ? options.paidAmount
          : order.totalAmount;
      lines.push(`💛 **${safeName}** vừa quyên góp **${formatVnd(displayAmount)}**`);
    }

    lines.push(`📊 Tổng vé đã bán: **${totalTicketsSold}/${MAX_TICKETS} vé**`);

    if (options.source === "admin") {
      const adminLabel = options.confirmedByName
        ? `Admin ${sanitizeDisplayName(options.confirmedByName)} xác nhận`
        : "Admin xác nhận thủ công";
      lines.push(`✅ (${adminLabel})`);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DISCORD_TIMEOUT_MS);

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: lines.join("\n"),
          allowed_mentions: { parse: [] },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        console.error("Discord webhook trả về lỗi:", res.status, await res.text().catch(() => ""));
        return false;
      }
      return true;
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    console.error("Gửi thông báo Discord thất bại:", err);
    return false;
  }
}
