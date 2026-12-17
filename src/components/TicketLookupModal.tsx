"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  X,
  Search,
  Download,
  Mail,
  Ticket,
  Gift,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

interface LookupOrderItem {
  orderCode: string;
  customerName: string;
  ticketQuantity: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

type LookupTab = "by_contact" | "by_code" | "resend_email";

export default function TicketLookupModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<LookupTab>("by_contact");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<LookupOrderItem[]>([]);
  const [resendSuccessMsg, setResendSuccessMsg] = useState("");
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);

  if (!open) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResults([]);
    setResendSuccessMsg("");

    try {
      if (tab === "by_contact") {
        const res = await axios.post("/api/orders/lookup", {
          mode: "by_contact",
          phone,
          email,
        });
        setResults(res.data.orders || []);
      } else if (tab === "by_code") {
        const res = await axios.post("/api/orders/lookup", {
          mode: "by_code",
          orderCode,
          contact,
        });
        setResults(res.data.orders || []);
      } else {
        const res = await axios.post("/api/orders/lookup", {
          mode: "resend_email",
          email,
        });
        setResendSuccessMsg(res.data.message || "Đã gửi lại email!");
        toast.success("Đã gửi yêu cầu gửi lại email!");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể tra cứu lúc này.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadImage = async (item: LookupOrderItem) => {
    setDownloadingCode(item.orderCode);
    const isDonation = item.ticketQuantity === 0;
    const filename = isDonation
      ? `thiep-tri-an-dong-lai-trong-tim-${item.orderCode}.png`
      : `ve-dong-lai-trong-tim-${item.orderCode}.png`;

    try {
      const response = await fetch(`/api/orders/${item.orderCode}/ticket?download=1`);
      if (!response.ok) throw new Error("Không thể tải ảnh");
      const blob = await response.blob();
      const file = new File([blob], filename, { type: "image/png" });

      const isApple =
        typeof navigator !== "undefined" &&
        (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

      if (
        isApple &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: isDonation
              ? `Thiệp Tri Ân ${item.orderCode}`
              : `Vé Đọng Lại Trong Tim ${item.orderCode}`,
          });
          toast.success("Đã mở bảng chia sẻ để lưu vào Ảnh!");
          return;
        } catch (shareErr: any) {
          if (shareErr?.name === "AbortError") return;
        }
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      toast.success(isDonation ? "Đã tải Thiệp Tri Ân về máy!" : "Đã tải ảnh Vé QR về máy!");
    } catch {
      toast.error("Lỗi khi tải ảnh. Bạn có thể bấm \"Xem trực tiếp\" để chụp/lưu màn hình.");
    } finally {
      setDownloadingCode(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-warm-sand max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-playfair font-bold text-warm-dark flex items-center gap-2">
              <Search size={19} className="text-warm-orange" />
              Tra cứu Vé QR &amp; Thiệp Tri Ân
            </h3>
            <p className="text-xs text-warm-brown mt-0.5">
              Tải lại ảnh vé hoặc gửi lại email hoàn toàn tự động và bảo mật
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-warm-brown hover:bg-warm-sand/50 hover:text-warm-dark transition-colors"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>

        {/* 3 Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-warm-cream rounded-xl border border-warm-sand text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setTab("by_contact");
              setResults([]);
              setResendSuccessMsg("");
            }}
            className={`py-2 px-2 rounded-lg transition-colors ${
              tab === "by_contact"
                ? "bg-warm-orange text-white shadow-sm"
                : "text-warm-brown hover:text-warm-dark"
            }`}
          >
            Quên mã đơn
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("by_code");
              setResults([]);
              setResendSuccessMsg("");
            }}
            className={`py-2 px-2 rounded-lg transition-colors ${
              tab === "by_code"
                ? "bg-warm-orange text-white shadow-sm"
                : "text-warm-brown hover:text-warm-dark"
            }`}
          >
            Nhớ mã đơn
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("resend_email");
              setResults([]);
              setResendSuccessMsg("");
            }}
            className={`py-2 px-2 rounded-lg transition-colors ${
              tab === "resend_email"
                ? "bg-warm-dark text-white shadow-sm"
                : "text-warm-brown hover:text-warm-dark"
            }`}
          >
            Gửi lại Email
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSearch} className="space-y-3.5">
          {tab === "by_contact" && (
            <>
              <p className="text-xs text-warm-brown bg-warm-cream/80 p-3 rounded-xl border border-warm-sand/80">
                Nhập <strong>đồng thời SĐT và Email</strong> đã dùng lúc đặt vé để mở khóa tải lại toàn bộ ảnh vé của bạn.
              </p>
              <div>
                <label className="block text-xs font-semibold text-warm-dark mb-1">
                  Số điện thoại đã đặt vé
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0912345678"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-warm-dark mb-1">
                  Email đã đặt vé
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="VD: email@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
                />
              </div>
            </>
          )}

          {tab === "by_code" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-warm-dark mb-1">
                  Mã đơn hàng / Mã quyên góp
                </label>
                <input
                  required
                  type="text"
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
                  placeholder="VD: DLTT8A9B2C hoặc QG4F1E2A"
                  className="w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-warm-dark mb-1">
                  Email hoặc Số điện thoại khớp với đơn
                </label>
                <input
                  required
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Nhập Email hoặc SĐT đã đăng ký"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
                />
              </div>
            </>
          )}

          {tab === "resend_email" && (
            <>
              <p className="text-xs text-warm-brown bg-warm-cream/80 p-3 rounded-xl border border-warm-sand/80">
                Dành cho cả trường hợp <strong>quên mã đơn</strong> hoặc <strong>đóng góp tùy tâm (QG) không nhập SĐT</strong>. Hệ thống sẽ gửi lại Vé QR / Thiệp Tri Ân vào chính hòm thư này.
              </p>
              <div>
                <label className="block text-xs font-semibold text-warm-dark mb-1">
                  Email nhận lại vé / Thiệp Tri Ân
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="VD: email@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-warm-orange hover:bg-warm-brown text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : tab === "resend_email" ? (
              <Mail size={17} />
            ) : (
              <Search size={17} />
            )}
            {tab === "resend_email" ? "Gửi lại vào Email của tôi" : "Tra cứu ngay"}
          </button>
        </form>

        {/* Kết quả gửi lại email */}
        {resendSuccessMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-start gap-2.5">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{resendSuccessMsg}</p>
          </div>
        )}

        {/* Kết quả danh sách vé / Thiệp Tri Ân */}
        {results.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-warm-sand/70">
            <p className="text-xs font-bold text-warm-dark uppercase tracking-wider">
              Tìm thấy {results.length} đơn đã thanh toán
            </p>
            {results.map((item) => {
              const isDonation = item.ticketQuantity === 0;
              return (
                <div
                  key={item.orderCode}
                  className="p-4 rounded-2xl bg-warm-cream/60 border border-warm-sand space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        {isDonation ? (
                          <Gift size={14} className="text-rose-600" />
                        ) : (
                          <Ticket size={14} className="text-warm-orange" />
                        )}
                        <span className="font-mono font-bold text-warm-dark text-sm">
                          {item.orderCode}
                        </span>
                      </div>
                      <p className="text-xs text-warm-brown mt-0.5">
                        {item.customerName} •{" "}
                        {isDonation
                          ? `Quyên góp ${new Intl.NumberFormat("vi-VN").format(item.totalAmount)}đ`
                          : `${item.ticketQuantity} vé`}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                      Đã thanh toán
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={downloadingCode === item.orderCode}
                      onClick={() => handleDownloadImage(item)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-warm-dark hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                    >
                      {downloadingCode === item.orderCode ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Download size={14} />
                      )}
                      {isDonation ? "Tải Thiệp Tri Ân" : "Tải ảnh Vé QR"}
                    </button>
                    <a
                      href={`/api/orders/${item.orderCode}/ticket`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-white hover:bg-warm-sand/40 text-warm-dark border border-warm-sand text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                    >
                      Xem ảnh <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
