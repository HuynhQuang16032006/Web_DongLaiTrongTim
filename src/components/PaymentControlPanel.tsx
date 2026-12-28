"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Power,
  Ticket,
  Gift,
  HeartHandshake,
  Flame,
  Loader2,
  Settings2,
  Save,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";

interface AdminSiteSettings {
  ticketSalesEnabled: boolean;
  donationEnabled: boolean;
  showFundProgress: boolean;
  showLowTicketBadge: boolean;
  pausedNotice: string;
  waitlistUrl: string;
  updatedByName: string | null;
  updatedAt: string;
}

export default function PaymentControlPanel() {
  const [settings, setSettings] = useState<AdminSiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingField, setSavingField] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [noticeDraft, setNoticeDraft] = useState("");
  const [waitlistDraft, setWaitlistDraft] = useState("");

  const fetchSettings = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/site-settings?t=${Date.now()}`);
      const s: AdminSiteSettings = res.data.settings;
      setSettings(s);
      setNoticeDraft(s.pausedNotice || "");
      setWaitlistDraft(s.waitlistUrl || "");
    } catch {
      // Bỏ qua nếu không đủ quyền
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleToggle = async (
    field: "ticketSalesEnabled" | "donationEnabled" | "showFundProgress" | "showLowTicketBadge"
  ) => {
    if (!settings) return;
    const nextValue = !settings[field];
    const label =
      field === "ticketSalesEnabled"
        ? "Cổng Đặt vé (DLTT)"
        : field === "donationEnabled"
        ? "Cổng Chỉ quyên góp (QG)"
        : field === "showFundProgress"
        ? "Hiển thị Tổng quỹ thiện nguyện công khai"
        : "Nhãn cảnh báo sắp hết vé (khi còn ≤ 30 vé)";
    const actionText = nextValue ? "BẬT" : "TẮT";

    if (
      !confirm(
        `Bạn chắc chắn muốn ${actionText} ${label} trên website donglaitrongtim.online ngay bây giờ?`
      )
    ) {
      return;
    }

    setSavingField(field);
    try {
      const res = await axios.patch("/api/admin/site-settings", {
        [field]: nextValue,
      });
      setSettings(res.data.settings);
      toast.success(
        nextValue ? `Đã BẬT ${label} trên website!` : `Đã TẠM TẮT ${label} trên website!`
      );
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể cập nhật cấu hình!");
    } finally {
      setSavingField(null);
    }
  };

  const handleSaveText = async () => {
    if (!settings) return;
    setSavingField("text");
    try {
      const res = await axios.patch("/api/admin/site-settings", {
        pausedNotice: noticeDraft,
        waitlistUrl: waitlistDraft,
      });
      setSettings(res.data.settings);
      setNoticeDraft(res.data.settings.pausedNotice || "");
      setWaitlistDraft(res.data.settings.waitlistUrl || "");
      toast.success("Đã lưu thông báo & link giữ chỗ!");
      setShowEditor(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi khi lưu thông báo!");
    } finally {
      setSavingField(null);
    }
  };

  if (loading || !settings) {
    return (
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-warm-sand flex items-center gap-2 text-sm text-warm-brown">
        <Loader2 size={16} className="animate-spin text-warm-orange" />
        Đang tải điều khiển cổng thanh toán...
      </div>
    );
  }

  const bothOff = !settings.ticketSalesEnabled && !settings.donationEnabled;
  const bothOn = settings.ticketSalesEnabled && settings.donationEnabled;

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl ${
              bothOff
                ? "bg-red-50 text-red-600"
                : bothOn
                ? "bg-emerald-50 text-emerald-600"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <Power size={18} />
          </div>
          <div>
            <h2 className="font-bold text-warm-dark text-base">
              Điều khiển cổng thanh toán
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              bothOff
                ? "bg-red-50 text-red-700 border-red-200"
                : bothOn
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                bothOff ? "bg-red-500" : bothOn ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
              }`}
            />
            {bothOff
              ? "Đang TẠM ĐÓNG thanh toán"
              : bothOn
              ? "Đang MỞ BÁN CHÍNH THỨC"
              : settings.ticketSalesEnabled
              ? "Đang mở Đặt vé (Tắt quyên góp)"
              : "Đang mở Chỉ quyên góp (Tắt đặt vé)"}
          </span>

          <button
            type="button"
            onClick={() => setShowEditor((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warm-cream hover:bg-warm-sand/50 text-warm-dark border border-warm-sand text-xs font-medium transition-colors"
          >
            <Settings2 size={14} />
            Chỉnh thông báo
            {showEditor ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* 4 công tắc độc lập */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Công tắc 1: Đặt vé */}
        <div
          className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-colors ${
            settings.ticketSalesEnabled
              ? "bg-emerald-50/50 border-emerald-200"
              : "bg-warm-cream/60 border-warm-sand"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                settings.ticketSalesEnabled
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-warm-sand/60 text-warm-brown"
              }`}
            >
              <Ticket size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-warm-dark text-sm">1. Cổng Đặt vé (DLTT)</p>
              <p className="text-xs text-warm-brown">
                {settings.ticketSalesEnabled
                  ? "Khách đang đặt vé & thanh toán VietQR bình thường"
                  : "Đang tạm đóng — hiển thị thông báo & link giữ chỗ 0đ"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={savingField !== null}
            onClick={() => handleToggle("ticketSalesEnabled")}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
              settings.ticketSalesEnabled
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            {savingField === "ticketSalesEnabled" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.ticketSalesEnabled ? "bg-white" : "bg-gray-500"
                }`}
              />
            )}
            {settings.ticketSalesEnabled ? "ĐANG BẬT" : "ĐANG TẮT"}
          </button>
        </div>

        {/* Công tắc 2: Chỉ quyên góp */}
        <div
          className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-colors ${
            settings.donationEnabled
              ? "bg-emerald-50/50 border-emerald-200"
              : "bg-warm-cream/60 border-warm-sand"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                settings.donationEnabled
                  ? "bg-rose-100 text-rose-700"
                  : "bg-warm-sand/60 text-warm-brown"
              }`}
            >
              <Gift size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-warm-dark text-sm">2. Cổng Chỉ quyên góp (QG)</p>
              <p className="text-xs text-warm-brown">
                {settings.donationEnabled
                  ? "Khách đang gửi quyên góp tùy tâm & nhận Thiệp Tri Ân"
                  : "Đang tạm đóng — không tạo mã chuyển khoản QG"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={savingField !== null}
            onClick={() => handleToggle("donationEnabled")}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
              settings.donationEnabled
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            {savingField === "donationEnabled" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.donationEnabled ? "bg-white" : "bg-gray-500"
                }`}
              />
            )}
            {settings.donationEnabled ? "ĐANG BẬT" : "ĐANG TẮT"}
          </button>
        </div>

        {/* Công tắc 3: Hiện tổng quỹ thiện nguyện công khai */}
        <div
          className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-colors ${
            settings.showFundProgress
              ? "bg-amber-50/70 border-amber-200"
              : "bg-warm-cream/60 border-warm-sand"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                settings.showFundProgress
                  ? "bg-amber-100 text-amber-800"
                  : "bg-warm-sand/60 text-warm-brown"
              }`}
            >
              <HeartHandshake size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-warm-dark text-sm">3. Tổng quỹ công khai</p>
              <p className="text-xs text-warm-brown">
                {settings.showFundProgress
                  ? "Đang hiện số tiền quỹ gửi Làng SOS trên trang chủ"
                  : "Đang ẩn tổng tiền quỹ khỏi trang chủ"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={savingField !== null}
            onClick={() => handleToggle("showFundProgress")}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
              settings.showFundProgress
                ? "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            {savingField === "showFundProgress" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.showFundProgress ? "bg-white" : "bg-gray-500"
                }`}
              />
            )}
            {settings.showFundProgress ? "ĐANG HIỆN" : "ĐANG ẨN"}
          </button>
        </div>

        {/* Công tắc 4: Nhãn cảnh báo sắp hết vé (khi còn ≤ 30 vé) */}
        <div
          className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-colors ${
            settings.showLowTicketBadge
              ? "bg-orange-50/70 border-orange-200"
              : "bg-warm-cream/60 border-warm-sand"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                settings.showLowTicketBadge
                  ? "bg-orange-100 text-orange-700"
                  : "bg-warm-sand/60 text-warm-brown"
              }`}
            >
              <Flame size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-warm-dark text-sm">4. Cảnh báo sắp hết vé (≤ 30 vé)</p>
              <p className="text-xs text-warm-brown">
                {settings.showLowTicketBadge
                  ? "Tự hiện nhãn “Chỉ còn XX suất cuối” khi còn từ 1–30 vé"
                  : "Đang ẩn số lượng vé còn lại khỏi form đặt vé"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={savingField !== null}
            onClick={() => handleToggle("showLowTicketBadge")}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
              settings.showLowTicketBadge
                ? "bg-orange-600 hover:bg-orange-700 text-white shadow-sm"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            {savingField === "showLowTicketBadge" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <span
                className={`w-2 h-2 rounded-full ${
                  settings.showLowTicketBadge ? "bg-white" : "bg-gray-500"
                }`}
              />
            )}
            {settings.showLowTicketBadge ? "ĐANG BẬT" : "ĐANG TẮT"}
          </button>
        </div>
      </div>

      {/* Khu vực tùy chỉnh câu thông báo & link giữ chỗ */}
      {showEditor && (
        <div className="pt-3 border-t border-warm-sand/70 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-warm-dark mb-1">
              Nội dung thông báo hiển thị cho khách khi tạm tắt bán vé
            </label>
            <textarea
              rows={2}
              maxLength={400}
              value={noticeDraft}
              onChange={(e) => setNoticeDraft(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
              placeholder="Ví dụ: Cổng đặt vé trực tuyến đang tạm đóng..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-dark mb-1">
              Link nút &quot;Đăng ký giữ chỗ ưu tiên (0đ)&quot; (để trống nếu không muốn hiện nút)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={waitlistDraft}
                onChange={(e) => setWaitlistDraft(e.target.value)}
                className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
                placeholder="https://forms.gle/..."
              />
              {waitlistDraft && /^https?:\/\//i.test(waitlistDraft) && (
                <a
                  href={waitlistDraft}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl border border-warm-sand text-warm-brown hover:text-warm-dark hover:bg-warm-sand/30"
                  title="Mở thử link giữ chỗ"
                >
                  <ExternalLink size={16} />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            {settings.updatedByName && (
              <p className="text-[11px] text-warm-brown">
                Cập nhật gần nhất bởi <strong>{settings.updatedByName}</strong> lúc{" "}
                {new Date(settings.updatedAt).toLocaleString("vi-VN")}
              </p>
            )}
            <button
              type="button"
              disabled={savingField !== null}
              onClick={handleSaveText}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-warm-orange hover:bg-warm-brown text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {savingField === "text" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Lưu thông báo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
