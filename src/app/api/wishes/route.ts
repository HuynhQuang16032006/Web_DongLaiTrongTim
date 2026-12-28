import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export interface PublicWish {
  id: string;
  displayName: string;
  wishMessage: string;
  type: "ticket" | "donation";
  createdAt: string;
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        status: { in: ["PAID", "CHECKED_IN"] },
        isWishHidden: false,
        wishMessage: { not: null },
      },
      orderBy: [{ confirmedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      take: 150,
      select: {
        id: true,
        customerName: true,
        ticketQuantity: true,
        wishMessage: true,
        hideWishName: true,
        createdAt: true,
      },
    });

    const wishes: PublicWish[] = orders
      .filter((o) => typeof o.wishMessage === "string" && o.wishMessage.trim().length > 0)
      .map((o) => {
        const isAnon =
          o.hideWishName ||
          !o.customerName ||
          o.customerName.trim().toLowerCase() === "nhà hảo tâm ẩn danh";
        return {
          id: o.id,
          displayName: isAnon ? "Tấm lòng ẩn danh" : o.customerName.trim(),
          wishMessage: o.wishMessage!.trim(),
          type: o.ticketQuantity === 0 ? "donation" : "ticket",
          createdAt: o.createdAt.toISOString(),
        };
      });

    return NextResponse.json(
      { wishes, count: wishes.length },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching public wishes:", error);
    return NextResponse.json({ wishes: [], count: 0 }, { status: 200 });
  }
}
