import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  unauthorizedResponse,
  forbiddenResponse,
  ROOT_ADMIN_USERNAME,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) return forbiddenResponse();

  try {
    const users = await prisma.admin.findMany({
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        mustChangePassword: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ role: "desc" }, { createdAt: "asc" }],
    });

    return NextResponse.json(
      {
        users,
        currentAdmin: admin,
        rootUsername: ROOT_ADMIN_USERNAME,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching admin users:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) return unauthorizedResponse();
  if (!isSuperAdmin(admin)) return forbiddenResponse();

  try {
    const { username, displayName, password, role, mustChangePassword } = await req.json();

    const cleanUsername = typeof username === "string" ? username.trim() : "";
    const cleanDisplayName = typeof displayName === "string" ? displayName.trim() : "";
    const rawPassword = typeof password === "string" && password.length > 0 ? password : "DLTT2027";
    const cleanRole = role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "STAFF";

    if (!cleanUsername || !cleanDisplayName) {
      return NextResponse.json({ message: "Vui lòng nhập đầy đủ Tên đăng nhập và Tên hiển thị" }, { status: 400 });
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(cleanUsername)) {
      return NextResponse.json(
        { message: "Tên đăng nhập chỉ được chứa chữ cái không dấu, số, dấu chấm, gạch ngang hoặc gạch dưới" },
        { status: 400 }
      );
    }

    if (rawPassword.length < 6) {
      return NextResponse.json({ message: "Mật khẩu phải có ít nhất 6 ký tự" }, { status: 400 });
    }

    const existing = await prisma.admin.findFirst({
      where: {
        username: {
          equals: cleanUsername,
          mode: "insensitive",
        },
      },
    });

    if (existing) {
      return NextResponse.json({ message: `Tên đăng nhập "${cleanUsername}" đã tồn tại` }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const created = await prisma.admin.create({
      data: {
        username: cleanUsername,
        displayName: cleanDisplayName,
        password: hashedPassword,
        role: cleanRole,
        mustChangePassword: typeof mustChangePassword === "boolean" ? mustChangePassword : true,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        mustChangePassword: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ success: true, user: created }, { status: 201 });
  } catch (error) {
    console.error("Error creating admin user:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
