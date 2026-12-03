import { NextResponse } from "next/server";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ admin }, { status: 200 });
}
