"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import {
  ArrowLeft,
  Loader2,
  UserPlus,
  Pencil,
  Trash2,
  ShieldCheck,
  Users,
  X,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import ChangePasswordModal from "@/components/ChangePasswordModal";

interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
  createdAt: string;
}

interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [rootUsername, setRootUsername] = useState("DLTT2027");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Form tạo tài khoản mới
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    displayName: "",
    username: "",
    password: "DLTT2027",
    role: "STAFF" as "SUPER_ADMIN" | "STAFF",
    mustChangePassword: true,
  });
  const [creating, setCreating] = useState(false);

  // Modal sửa tài khoản
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editForm, setEditForm] = useState({
    displayName: "",
    role: "STAFF" as "SUPER_ADMIN" | "STAFF",
    newPassword: "",
    mustChangePassword: false,
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/users?t=${Date.now()}`);
      setUsers(res.data.users);
      setCurrentAdmin(res.data.currentAdmin);
      if (res.data.rootUsername) setRootUsername(res.data.rootUsername);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/admin");
      } else if (err.response?.status === 403) {
        toast.error("Bạn không có quyền truy cập trang Quản lý tài khoản");
        router.push("/admin/dashboard");
      } else {
        toast.error("Lỗi tải danh sách tài khoản");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await axios.post("/api/admin/users", createForm);
      toast.success(`Đã tạo tài khoản ${createForm.username} thành công!`);
      setCreateForm({
        displayName: "",
        username: "",
        password: "DLTT2027",
        role: "STAFF",
        mustChangePassword: true,
      });
      setShowCreate(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể tạo tài khoản");
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setEditForm({
      displayName: user.displayName,
      role: user.role,
      newPassword: "",
      mustChangePassword: user.mustChangePassword,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    if (!editingUser) return;
    e.preventDefault();
    setSavingEdit(true);
    try {
      await axios.patch(`/api/admin/users/${editingUser.id}`, {
        displayName: editForm.displayName,
        role: editForm.role,
        newPassword: editForm.newPassword || undefined,
        mustChangePassword: editForm.mustChangePassword,
      });
      toast.success(`Đã cập nhật tài khoản ${editingUser.username}!`);
      setEditingUser(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể cập nhật tài khoản");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (
      !confirm(
        `Bạn có chắc chắn muốn xóa tài khoản "${user.displayName}" (${user.username})? Hành động này không thể hoàn tác.`
      )
    ) {
      return;
    }

    try {
      await axios.delete(`/api/admin/users/${user.id}`);
      toast.success(`Đã xóa tài khoản ${user.username}!`);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể xóa tài khoản");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-cream">
        <Loader2 className="animate-spin text-warm-orange w-8 h-8" />
      </div>
    );
  }

  const isRoot = (username: string) => username.toLowerCase() === rootUsername.toLowerCase();
  const actingIsRoot = currentAdmin ? isRoot(currentAdmin.username) : false;

  return (
    <div className="min-h-screen bg-warm-cream p-4 sm:p-6 pb-20">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/dashboard"
              className="p-2 bg-white rounded-full shadow-sm text-warm-dark hover:bg-warm-sand transition-colors"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-3xl font-playfair font-bold text-warm-dark">Quản lý tài khoản Admin</h1>
              <p className="text-warm-brown text-sm">
                Thêm, phân quyền, đặt lại mật khẩu hoặc xóa tài khoản thành viên BTC
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-warm-orange hover:bg-warm-brown text-white font-semibold rounded-xl shadow-sm transition-colors"
          >
            <UserPlus size={18} /> Thêm tài khoản mới
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-warm-sand overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-warm-sand/30 text-warm-dark font-medium border-b border-warm-sand">
                <tr>
                  <th className="p-4">Tên hiển thị</th>
                  <th className="p-4">Tên đăng nhập</th>
                  <th className="p-4">Vai trò</th>
                  <th className="p-4">Trạng thái mật khẩu</th>
                  <th className="p-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-sand/50">
                {users.map((user) => {
                  const targetIsRoot = isRoot(user.username);
                  const isSelf = currentAdmin?.id === user.id;
                  const canEdit = !targetIsRoot || actingIsRoot;
                  const canDelete = !targetIsRoot && !isSelf;

                  return (
                    <tr key={user.id} className="hover:bg-warm-cream/30 transition-colors">
                      <td className="p-4 font-semibold text-warm-dark">
                        <div className="flex items-center gap-2">
                          <span>{user.displayName}</span>
                          {targetIsRoot && (
                            <span className="px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300 rounded-full">
                              Gốc
                            </span>
                          )}
                          {isSelf && (
                            <span className="px-2 py-0.5 text-[11px] font-medium bg-warm-sand/60 text-warm-dark rounded-full">
                              Bạn
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-warm-dark">{user.username}</td>
                      <td className="p-4">
                        {user.role === "SUPER_ADMIN" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                            <ShieldCheck size={13} /> Super Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-100 text-sky-800 border border-sky-200">
                            <Users size={13} /> Thành viên BTC
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        {user.mustChangePassword ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                            <AlertTriangle size={12} /> Chưa đổi MK mặc định
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 size={12} /> Đã kích hoạt
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          {canEdit ? (
                            <button
                              onClick={() => openEditModal(user)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-warm-dark hover:bg-black text-white rounded-lg text-xs font-medium transition-colors"
                            >
                              <Pencil size={13} /> Sửa
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-warm-brown px-2">
                              <Lock size={12} /> Được bảo vệ
                            </span>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(user)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-700 text-white rounded-lg text-xs font-medium transition-colors"
                            >
                              <Trash2 size={13} /> Xóa
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Tạo Tài Khoản Mới */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-warm-sand p-6 md:p-8 relative">
            <button
              onClick={() => setShowCreate(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-warm-brown hover:bg-warm-sand/40"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-playfair font-bold text-warm-dark mb-1">Thêm tài khoản mới</h2>
            <p className="text-xs text-warm-brown mb-5">
              Quy tắc gợi ý: tên viết liền không dấu + <span className="font-mono">DLTT</span> (VD: <span className="font-mono">minhanhDLTT</span>)
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">Tên hiển thị</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Minh Anh"
                  value={createForm.displayName}
                  onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">Tên đăng nhập</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: minhanhDLTT"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 font-mono"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">Mật khẩu mặc định</label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 font-mono"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">Vai trò</label>
                <select
                  value={createForm.role}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, role: e.target.value as "SUPER_ADMIN" | "STAFF" })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50"
                >
                  <option value="STAFF">Thành viên BTC (Check-in, Bếp, Thống kê món - Ẩn tiền)</option>
                  <option value="SUPER_ADMIN">Super Admin (Toàn quyền)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm text-warm-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={createForm.mustChangePassword}
                  onChange={(e) => setCreateForm({ ...createForm, mustChangePassword: e.target.checked })}
                  className="rounded border-warm-sand accent-warm-orange w-4 h-4"
                />
                Bắt buộc đổi mật khẩu ở lần đăng nhập đầu tiên
              </label>

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 rounded-xl bg-warm-orange hover:bg-warm-brown text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {creating ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
                {creating ? "Đang tạo..." : "Tạo tài khoản"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sửa Tài Khoản */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-warm-sand p-6 md:p-8 relative">
            <button
              onClick={() => setEditingUser(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-warm-brown hover:bg-warm-sand/40"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-playfair font-bold text-warm-dark mb-1">Chỉnh sửa tài khoản</h2>
            <p className="text-xs text-warm-brown font-mono mb-5">@{editingUser.username}</p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">Tên hiển thị</label>
                <input
                  type="text"
                  required
                  value={editForm.displayName}
                  onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">Vai trò</label>
                <select
                  value={editForm.role}
                  disabled={isRoot(editingUser.username) || editingUser.id === currentAdmin?.id}
                  onChange={(e) =>
                    setEditForm({ ...editForm, role: e.target.value as "SUPER_ADMIN" | "STAFF" })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 disabled:opacity-60"
                >
                  <option value="STAFF">Thành viên BTC</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">
                  Đặt lại mật khẩu mới (để trống nếu giữ nguyên)
                </label>
                <input
                  type="text"
                  minLength={6}
                  placeholder="Nhập mật khẩu mới hoặc để trống..."
                  value={editForm.newPassword}
                  onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 font-mono"
                />
              </div>

              {!isRoot(editingUser.username) && (
                <label className="flex items-center gap-2 text-sm text-warm-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.mustChangePassword}
                    onChange={(e) => setEditForm({ ...editForm, mustChangePassword: e.target.checked })}
                    className="rounded border-warm-sand accent-warm-orange w-4 h-4"
                  />
                  Yêu cầu đổi mật khẩu ở lần đăng nhập tới
                </label>
              )}

              <button
                type="submit"
                disabled={savingEdit}
                className="w-full py-3 rounded-xl bg-warm-orange hover:bg-warm-brown text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {savingEdit ? <Loader2 size={18} className="animate-spin" /> : null}
                {savingEdit ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bắt buộc đổi mật khẩu nếu Super Admin mới đăng nhập lần đầu */}
      {currentAdmin && (
        <ChangePasswordModal
          open={currentAdmin.mustChangePassword}
          forced
          adminName={`${currentAdmin.displayName} (${currentAdmin.username})`}
          onSuccess={fetchUsers}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
