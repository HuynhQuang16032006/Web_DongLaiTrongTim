import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const authAdmin = await getAuthenticatedAdmin(req);
  if (!authAdmin) {
    return unauthorizedResponse();
  }

  try {
    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ message: "Vui lòng điền đầy đủ mật khẩu hiện tại và mật khẩu mới" }, { status: 400 });
    }

    if (typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự" }, { status: 400 });
    }

    const dbAdmin = await prisma.admin.findUnique({ where: { id: authAdmin.id } });
    if (!dbAdmin) {
      return unauthorizedResponse();
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, dbAdmin.password);
    if (!isCurrentValid) {
      return NextResponse.json({ message: "Mật khẩu hiện tại không chính xác" }, { status: 400 });
    }

    if (currentPassword === newPassword) {
      return NextResponse.json({ message: "Mật khẩu mới phải khác mật khẩu hiện tại" }, { status: 400 });
    }

    if (dbAdmin.mustChangePassword && newPassword === "DLTT2027") {
      return NextResponse.json({ message: "Vui lòng chọn mật khẩu khác mật khẩu mặc định DLTT2027" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.admin.update({
      where: { id: authAdmin.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });

    return NextResponse.json({ success: true, message: "Đổi mật khẩu thành công!" }, { status: 200 });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
