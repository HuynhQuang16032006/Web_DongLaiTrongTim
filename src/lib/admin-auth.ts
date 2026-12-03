import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const JWT_SECRET = process.env.JWT_SECRET || "dongband-secret-key-2027";
export const ROOT_ADMIN_USERNAME = process.env.ADMIN_USERNAME || "DLTT2027";

export type AdminRole = "SUPER_ADMIN" | "STAFF";

export interface AuthenticatedAdmin {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
  mustChangePassword: boolean;
}

function extractAdminToken(req: Request): string | null {
  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");
  for (const part of cookies) {
    const trimmed = part.trim();
    if (trimmed.startsWith("admin_token=")) {
      return decodeURIComponent(trimmed.slice("admin_token=".length));
    }
  }
  return null;
}

export async function getAuthenticatedAdmin(req: Request): Promise<AuthenticatedAdmin | null> {
  const token = extractAdminToken(req);
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id?: string; username?: string };
    if (!decoded?.id) return null;

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        mustChangePassword: true,
      },
    });

    if (!admin) return null;

    return {
      id: admin.id,
      username: admin.username,
      displayName: admin.displayName,
      role: admin.role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "STAFF",
      mustChangePassword: admin.mustChangePassword,
    };
  } catch {
    return null;
  }
}

export function isSuperAdmin(admin: AuthenticatedAdmin | null): boolean {
  return admin?.role === "SUPER_ADMIN";
}

export function isRootAdminUsername(username: string): boolean {
  return username.toLowerCase() === ROOT_ADMIN_USERNAME.toLowerCase();
}

export function unauthorizedResponse() {
  return NextResponse.json({ message: "Chưa đăng nhập hoặc phiên đăng nhập đã hết hạn" }, { status: 401 });
}

export function forbiddenResponse(message = "Bạn không có quyền thực hiện thao tác này") {
  return NextResponse.json({ message }, { status: 403 });
}
