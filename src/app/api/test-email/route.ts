import { NextResponse } from "next/server";
import { sendTicketEmail } from "@/lib/email";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) {
    return forbiddenResponse("Chỉ Super Admin mới có quyền gửi email kiểm thử");
  }

  try {
    const mockOrder = {
      orderCode: "TEST123456",
      customerName: "Nguyễn Văn A",
      customerEmail: "dongband2025@gmail.com",
      ticketQuantity: 2,
      donationAmount: 0,
      totalAmount: 178000,
    };

    await sendTicketEmail(mockOrder);
    return NextResponse.json({ success: true, message: "Email sent" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
