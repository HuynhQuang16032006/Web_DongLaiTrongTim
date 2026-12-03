import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedAdmin,
  isSuperAdmin,
  isRootAdminUsername,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const authAdmin = await getAuthenticatedAdmin(req);
  if (!authAdmin) return unauthorizedResponse();
  if (!isSuperAdmin(authAdmin)) return forbiddenResponse();

  try {
    const { id } = await params;
    const { displayName, role, newPassword, mustChangePassword } = await req.json();

    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ message: "Không tìm thấy tài khoản" }, { status: 404 });
    }

    const targetIsRoot = isRootAdminUsername(target.username);
    const actingIsRoot = isRootAdminUsername(authAdmin.username);

    if (targetIsRoot && !actingIsRoot) {
      return forbiddenResponse("Không thể chỉnh sửa tài khoản Super Admin gốc (DLTT2027)");
    }

    const updateData: {
      displayName?: string;
      role?: string;
      password?: string;
      mustChangePassword?: boolean;
    } = {};

    if (typeof displayName === "string" && displayName.trim().length > 0) {
      updateData.displayName = displayName.trim();
    }

    if (role === "SUPER_ADMIN" || role === "STAFF") {
      if (targetIsRoot && role !== "SUPER_ADMIN") {
        return forbiddenResponse("Không thể hạ quyền tài khoản Super Admin gốc (DLTT2027)");
      }
      if (target.id === authAdmin.id && role !== "SUPER_ADMIN") {
        return NextResponse.json({ message: "Bạn không thể tự hạ quyền của chính mình" }, { status: 400 });
      }
      updateData.role = role;
    }

    if (typeof newPassword === "string" && newPassword.trim().length > 0) {
      if (newPassword.length < 6) {
        return NextResponse.json({ message: "Mật khẩu mới phải có ít nhất 6 ký tự" }, { status: 400 });
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
      if (typeof mustChangePassword === "boolean") {
        updateData.mustChangePassword = mustChangePassword;
      } else if (target.id !== authAdmin.id) {
        updateData.mustChangePassword = true;
      }
    } else if (typeof mustChangePassword === "boolean" && !targetIsRoot) {
      updateData.mustChangePassword = mustChangePassword;
    }

    const updated = await prisma.admin.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({ success: true, user: updated }, { status: 200 });
  } catch (error) {
    console.error("Error updating admin user:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const authAdmin = await getAuthenticatedAdmin(req);
  if (!authAdmin) return unauthorizedResponse();
  if (!isSuperAdmin(authAdmin)) return forbiddenResponse();

  try {
    const { id } = await params;

    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ message: "Không tìm thấy tài khoản" }, { status: 404 });
    }

    if (isRootAdminUsername(target.username)) {
      return forbiddenResponse("Không thể xóa tài khoản Super Admin gốc (DLTT2027)");
    }

    if (target.id === authAdmin.id) {
      return NextResponse.json({ message: "Bạn không thể tự xóa tài khoản đang đăng nhập" }, { status: 400 });
    }

    await prisma.admin.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Đã xóa tài khoản thành công" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting admin user:", error);
    return NextResponse.json({ message: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
