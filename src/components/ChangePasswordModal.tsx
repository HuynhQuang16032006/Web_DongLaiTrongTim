"use client";

import { useState } from "react";
import axios from "axios";
import { KeyRound, Loader2, ShieldAlert, X, LogOut } from "lucide-react";
import { toast } from "sonner";

interface ChangePasswordModalProps {
  open: boolean;
  forced?: boolean;
  adminName?: string;
  onClose?: () => void;
  onSuccess: () => void;
  onLogout?: () => void;
}

export default function ChangePasswordModal({
  open,
  forced = false,
  adminName,
  onClose,
  onSuccess,
  onLogout,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (forced && newPassword === "DLTT2027") {
      setError("Vui lòng chọn mật khẩu mới khác mật khẩu mặc định DLTT2027.");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post("/api/admin/change-password", {
        currentPassword,
        newPassword,
      });
      toast.success("Đổi mật khẩu thành công!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || "Không thể đổi mật khẩu. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-warm-sand p-6 md:p-8 relative animate-in fade-in zoom-in-95 duration-200">
        {!forced && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full text-warm-brown hover:bg-warm-sand/40 transition-colors"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-warm-orange/15 text-warm-orange flex items-center justify-center shrink-0">
            {forced ? <ShieldAlert size={24} /> : <KeyRound size={24} />}
          </div>
          <div>
            <h2 className="text-2xl font-playfair font-bold text-warm-dark">
              {forced ? "Đổi mật khẩu lần đầu" : "Đổi mật khẩu"}
            </h2>
            {adminName && (
              <p className="text-xs text-warm-brown">Tài khoản: {adminName}</p>
            )}
          </div>
        </div>

        {forced && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
            Bạn đang sử dụng mật khẩu mặc định. Vui lòng đổi sang mật khẩu cá nhân trước khi bắt đầu làm việc.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-warm-dark mb-1">
              Mật khẩu hiện tại {forced ? "(mặc định: DLTT2027)" : ""}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Nhập mật khẩu hiện tại"
              className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 text-warm-dark"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-warm-dark mb-1">
              Mật khẩu mới (tối thiểu 6 ký tự)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nhập mật khẩu mới"
              className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 text-warm-dark"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-warm-dark mb-1">
              Xác nhận mật khẩu mới
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 text-warm-dark"
            />
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-warm-orange hover:bg-warm-brown text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />}
              {submitting ? "Đang lưu..." : "Lưu mật khẩu mới"}
            </button>

            {forced && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full py-2.5 rounded-xl border border-warm-sand text-warm-brown hover:bg-warm-cream text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <LogOut size={15} /> Đăng xuất tài khoản khác
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
