"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ticket,
  Heart,
  Loader2,
  Gift,
  MessageSquareHeart,
  Clock,
  ExternalLink,
  Search,
  HeartHandshake,
  Flame,
  AlertTriangle,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import PolicyQuickModal from "./PolicyQuickModal";
import TicketLookupModal from "./TicketLookupModal";
import { PolicyModalKey } from "./PolicyContent";
import { TICKET_DRAFT_STORAGE_KEY } from "@/lib/legal-config";

const DONATION_PRESETS = [
  { label: "+20k", amount: 20000 },
  { label: "+50k", amount: 50000 },
  { label: "+100k", amount: 100000 },
  { label: "+200k", amount: 200000 },
];

const DONATION_ONLY_PRESETS = [
  { label: "44k", sub: "1 phần quà", amount: 44000 },
  { label: "89k", sub: "1 suất thương", amount: 89000 },
  { label: "100k", sub: "Góp Xuân", amount: 100000 },
  { label: "200k", sub: "Tấm lòng vàng", amount: 200000 },
];

const EMAIL_DOMAIN_TYPOS: Record<string, string> = {
  "gmail": "gmail.com",
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gimail.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.cmo": "gmail.com",
  "gmail.vom": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.vn": "gmail.com",
  "yaho.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "iclod.com": "icloud.com",
  "icoud.com": "icloud.com",
  "icloud.con": "icloud.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
};

function getEmailTypoSuggestion(rawEmail: string): string | null {
  const trimmed = rawEmail.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return null;
  const localPart = trimmed.slice(0, atIndex);
  const domainPart = trimmed.slice(atIndex + 1).toLowerCase();
  if (!domainPart) return null;
  const correctedDomain = EMAIL_DOMAIN_TYPOS[domainPart];
  if (!correctedDomain) return null;
  return `${localPart}@${correctedDomain}`;
}

type FormMode = "ticket" | "donation";

export default function TicketForm() {
  const router = useRouter();
  const [mode, setMode] = useState<FormMode>("ticket");
  const [anonymous, setAnonymous] = useState(false);
  const [hideWishName, setHideWishName] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    quantity: 1,
    donation: 0,
    donationOnlyAmount: 44000,
    wishMessage: "",
  });
  const [phoneError, setPhoneError] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [activePolicyModal, setActivePolicyModal] = useState<PolicyModalKey | null>(null);
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [siteSettings, setSiteSettings] = useState<{
    ticketSalesEnabled: boolean;
    donationEnabled: boolean;
    showFundProgress: boolean;
    showLowTicketBadge: boolean;
    pausedNotice: string;
    waitlistUrl: string;
    isSoldOut: boolean;
    remainingTickets: number | null;
    fundSummary: { totalCharityFund: number; contributorCount: number } | null;
  } | null>(null);

  // Tải trạng thái Bật/Tắt cổng thanh toán từ Super Admin
  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        const resolved = {
          ticketSalesEnabled: Boolean(data?.ticketSalesEnabled),
          donationEnabled: Boolean(data?.donationEnabled),
          showFundProgress: Boolean(data?.showFundProgress),
          showLowTicketBadge: Boolean(data?.showLowTicketBadge),
          pausedNotice:
            typeof data?.pausedNotice === "string" && data.pausedNotice.trim()
              ? data.pausedNotice
              : "Cổng đặt vé trực tuyến đang tạm đóng để hoàn tất khâu chuẩn bị. Quý khán giả vui lòng đăng ký giữ chỗ ưu tiên (0đ) để nhận thông báo mở bán sớm nhất!",
          waitlistUrl:
            typeof data?.waitlistUrl === "string"
              ? data.waitlistUrl
              : "https://forms.gle/nCMkQuNuYwyXXj388",
          isSoldOut: Boolean(data?.isSoldOut),
          remainingTickets:
            typeof data?.remainingTickets === "number" && data.remainingTickets > 0
              ? data.remainingTickets
              : null,
          fundSummary: data?.fundSummary || null,
        };
        setSiteSettings(resolved);
        // Nếu bán vé tạm tắt (hoặc hết vé) nhưng quyên góp vẫn mở -> tự chuyển sang tab Quyên góp
        if ((!resolved.ticketSalesEnabled || resolved.isSoldOut) && resolved.donationEnabled) {
          setMode("donation");
        } else if (resolved.ticketSalesEnabled && !resolved.donationEnabled) {
          setMode("ticket");
        }
      })
      .catch(() => {
        if (!active) return;
        setSiteSettings({
          ticketSalesEnabled: false,
          donationEnabled: false,
          showFundProgress: false,
          showLowTicketBadge: false,
          pausedNotice:
            "Cổng đặt vé trực tuyến đang tạm đóng để hoàn tất khâu chuẩn bị. Quý khán giả vui lòng đăng ký giữ chỗ ưu tiên (0đ) để nhận thông báo mở bán sớm nhất!",
          waitlistUrl: "https://forms.gle/nCMkQuNuYwyXXj388",
          isSoldOut: false,
          remainingTickets: null,
          fundSummary: null,
        });
      });
    return () => {
      active = false;
    };
  }, []);

  // Tự động khôi phục dữ liệu nháp khi khách quay lại từ trang chính sách / nút Back
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(TICKET_DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.mode === "ticket" || parsed.mode === "donation") {
          setMode(parsed.mode);
        }
        if (typeof parsed.anonymous === "boolean") {
          setAnonymous(parsed.anonymous);
        }
        if (typeof parsed.hideWishName === "boolean") {
          setHideWishName(parsed.hideWishName);
        }
        setFormData({
          name: typeof parsed.name === "string" ? parsed.name : "",
          phone: typeof parsed.phone === "string" ? parsed.phone : "",
          email: typeof parsed.email === "string" ? parsed.email : "",
          quantity:
            typeof parsed.quantity === "number" && parsed.quantity >= 1 && parsed.quantity <= 10
              ? Math.floor(parsed.quantity)
              : 1,
          donation:
            typeof parsed.donation === "number" && parsed.donation >= 0
              ? Math.floor(parsed.donation)
              : 0,
          donationOnlyAmount:
            typeof parsed.donationOnlyAmount === "number" && parsed.donationOnlyAmount >= 0
              ? Math.floor(parsed.donationOnlyAmount)
              : 44000,
          wishMessage: typeof parsed.wishMessage === "string" ? parsed.wishMessage.slice(0, 180) : "",
        });
        if (typeof parsed.agreedTerms === "boolean") {
          setAgreedTerms(parsed.agreedTerms);
        }
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage hoặc dữ liệu không hợp lệ
    } finally {
      setDraftHydrated(true);
    }
  }, []);

  // Tự động lưu nháp vào sessionStorage (chỉ tồn tại trong phiên làm việc hiện tại)
  useEffect(() => {
    if (!draftHydrated) return;
    try {
      const hasInput =
        mode !== "ticket" ||
        anonymous ||
        hideWishName ||
        formData.name.trim() !== "" ||
        formData.phone.trim() !== "" ||
        formData.email.trim() !== "" ||
        formData.quantity !== 1 ||
        formData.donation > 0 ||
        formData.donationOnlyAmount !== 44000 ||
        formData.wishMessage.trim() !== "" ||
        agreedTerms;

      if (hasInput) {
        sessionStorage.setItem(
          TICKET_DRAFT_STORAGE_KEY,
          JSON.stringify({ ...formData, mode, anonymous, hideWishName, agreedTerms })
        );
      } else {
        sessionStorage.removeItem(TICKET_DRAFT_STORAGE_KEY);
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }, [draftHydrated, formData, mode, anonymous, hideWishName, agreedTerms]);

  const openPolicyModal = (
    e: React.MouseEvent<HTMLAnchorElement>,
    key: PolicyModalKey
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setActivePolicyModal(key);
  };

  const ticketPrice = 89000;
  const isDonationOnly = mode === "donation";
  const totalAmount = isDonationOnly
    ? Number(formData.donationOnlyAmount || 0)
    : formData.quantity * ticketPrice + Number(formData.donation || 0);

  const emailSuggestion = getEmailTypoSuggestion(formData.email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanName = isDonationOnly && anonymous ? "Nhà hảo tâm ẩn danh" : formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.email.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, "");

    const typoFix = getEmailTypoSuggestion(cleanEmail);
    if (typoFix) {
      toast.error(
        `Email có vẻ bị gõ nhầm đuôi (ý bạn là ${typoFix}?). Hãy bấm nút sửa ngay dưới ô Email để chắc chắn nhận được vé nhé!`
      );
      return;
    }

    if (!isDonationOnly && phoneDigits.length < 10) {
      const msg = "Số điện thoại phải có tối thiểu 10 chữ số.";
      setPhoneError(msg);
      toast.error(msg);
      return;
    }

    if (isDonationOnly && cleanPhone && phoneDigits.length < 10) {
      const msg = "Số điện thoại không hợp lệ (cần tối thiểu 10 chữ số hoặc bỏ trống).";
      setPhoneError(msg);
      toast.error(msg);
      return;
    }

    if (isDonationOnly && Number(formData.donationOnlyAmount || 0) < 10000) {
      toast.error("Số tiền quyên góp tối thiểu là 10.000đ.");
      return;
    }

    if (!agreedTerms) {
      toast.error("Vui lòng xác nhận đồng ý với Điều kiện giao dịch và Chính sách bảo mật.");
      return;
    }

    setPhoneError("");
    setIsSubmitting(true);

    try {
      const response = await axios.post("/api/orders", {
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerEmail: cleanEmail,
        ticketQuantity: isDonationOnly ? 0 : formData.quantity,
        donationAmount: isDonationOnly
          ? Number(formData.donationOnlyAmount || 0)
          : Number(formData.donation || 0),
        wishMessage: formData.wishMessage.trim(),
        hideWishName: isDonationOnly ? anonymous || hideWishName : hideWishName,
      });

      const { orderCode } = response.data;
      try {
        sessionStorage.removeItem(TICKET_DRAFT_STORAGE_KEY);
      } catch {}
      router.push(`/checkout/${orderCode}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Đã có lỗi xảy ra. Vui lòng thử lại sau.");
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  };

  if (!siteSettings) {
    return (
      <div className="bg-white/80 backdrop-blur-sm p-8 md:p-12 rounded-2xl shadow-xl border border-warm-sand/50 flex flex-col items-center justify-center gap-3 min-h-[280px]">
        <Loader2 className="animate-spin text-warm-orange w-7 h-7" />
        <p className="text-sm text-warm-brown">Đang tải thông tin cổng đặt vé...</p>
      </div>
    );
  }

  const bothDisabled = !siteSettings.ticketSalesEnabled && !siteSettings.donationEnabled;
  const ticketTabSoldOut = !isDonationOnly && siteSettings.ticketSalesEnabled && siteSettings.isSoldOut;
  const currentTabDisabled = isDonationOnly
    ? !siteSettings.donationEnabled
    : !siteSettings.ticketSalesEnabled || siteSettings.isSoldOut;

  const fundProgressBanner =
    siteSettings.showFundProgress && siteSettings.fundSummary ? (
      <div className="mb-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#8B1E1E] via-[#991B1B] to-[#B45309] text-white shadow-lg border border-amber-300/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white/15 shrink-0">
              <HeartHandshake size={22} className="text-amber-200" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-amber-200 font-semibold">
                Quỹ thiện nguyện hướng về Làng Trẻ em SOS Gò Vấp
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
                {new Intl.NumberFormat("vi-VN").format(siteSettings.fundSummary.totalCharityFund)} VNĐ
              </p>
            </div>
          </div>
          <div className="sm:text-right text-xs text-amber-100/90 leading-relaxed">
            <p className="font-semibold text-white">
              {siteSettings.fundSummary.contributorCount} lượt chung tay
            </p>
            <p className="text-[11px] opacity-85">44.000đ/vé &amp; quyên góp tùy tâm</p>
          </div>
        </div>
      </div>
    ) : null;

  const lookupTriggerBar = (
    <div className="mt-5 text-center">
      <button
        type="button"
        onClick={() => setShowLookupModal(true)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 hover:bg-white text-warm-brown hover:text-warm-dark border border-warm-sand shadow-sm text-xs sm:text-sm font-medium transition-colors cursor-pointer"
      >
        <Search size={14} className="text-warm-orange" />
        Đã đặt vé hoặc quyên góp? <span className="underline font-semibold">Tra cứu lại Vé QR &amp; Thiệp Tri Ân</span>
      </button>
    </div>
  );

  if (bothDisabled) {
    return (
      <div>
        {fundProgressBanner}
        <div className="bg-white/90 backdrop-blur-sm p-6 md:p-10 rounded-2xl shadow-xl border border-warm-sand/60 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/90 border border-amber-300/70 text-amber-900 text-xs font-bold uppercase tracking-wider">
            <Clock size={14} />
            Sắp mở bán chính thức
          </div>

          <div className="space-y-2.5 max-w-xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-playfair font-bold text-warm-dark">
              Cổng thanh toán trực tuyến đang tạm đóng
            </h3>
            <p className="text-warm-brown text-sm sm:text-base leading-relaxed">
              {siteSettings.pausedNotice}
            </p>
          </div>

          {siteSettings.waitlistUrl && /^https?:\/\//i.test(siteSettings.waitlistUrl) && (
            <div className="pt-2">
              <a
                href={siteSettings.waitlistUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-warm-orange hover:bg-warm-brown text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all text-sm sm:text-base w-full sm:w-auto"
              >
                <Ticket size={18} />
                Đăng ký giữ chỗ ưu tiên (0đ)
                <ExternalLink size={16} />
              </a>
            </div>
          )}

          <div className="pt-4 border-t border-warm-sand/60 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-warm-brown">
            <span>Giới hạn 120 suất</span>
            <span>•</span>
            <span>89.000đ/vé (gồm 45k nước + 44k quỹ SOS Gò Vấp)</span>
            <span>•</span>
            <span>17h30 Thứ Bảy, 09/01/2027</span>
          </div>
        </div>
        {lookupTriggerBar}
        <TicketLookupModal open={showLookupModal} onClose={() => setShowLookupModal(false)} />
      </div>
    );
  }

  return (
    <div>
      {fundProgressBanner}
      <div className="bg-white/80 backdrop-blur-sm p-5 md:p-8 rounded-2xl shadow-xl border border-warm-sand/50">
        {/* 2-Tab Switcher: Đặt vé tham dự vs Chỉ quyên góp */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-warm-cream rounded-2xl border border-warm-sand mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("ticket");
              setPhoneError("");
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              !isDonationOnly
                ? "bg-warm-orange text-white shadow-sm"
                : "text-warm-brown hover:text-warm-dark hover:bg-white/60"
            }`}
          >
            <Ticket size={16} className="shrink-0" />
            <span>Đặt vé tham dự</span>
            {!siteSettings.ticketSalesEnabled ? (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded-full bg-black/15">
                Sắp mở
              </span>
            ) : siteSettings.isSoldOut ? (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded-full bg-black/15">
                Hết vé
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("donation");
              setPhoneError("");
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              isDonationOnly
                ? "bg-[#991B1B] text-white shadow-sm"
                : "text-warm-brown hover:text-warm-dark hover:bg-white/60"
            }`}
          >
            <Gift size={16} className="shrink-0" />
            <span>Chỉ quyên góp</span>
            {!siteSettings.donationEnabled && (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded-full bg-black/15">
                Tạm đóng
              </span>
            )}
          </button>
        </div>

        {currentTabDisabled ? (
          <div className="py-8 px-4 text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold uppercase tracking-wider">
              <Clock size={13} />
              {isDonationOnly
                ? "Tạm đóng cổng quyên góp"
                : ticketTabSoldOut
                ? "Đã hết 120/120 vé"
                : "Sắp mở bán vé chính thức"}
            </div>
            <p className="text-warm-brown text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              {isDonationOnly
                ? "Cổng đóng góp trực tuyến không kèm vé hiện đang tạm đóng. Bạn vẫn có thể ủng hộ quỹ bằng cách đặt vé tham dự đêm nhạc ở tab bên cạnh."
                : ticketTabSoldOut
                ? "Đêm nhạc Đọng Lại Trong Tim 2027 đã đạt giới hạn 120/120 ghế! Cảm ơn tình cảm của quý khán giả — bạn vẫn có thể gửi quà Tết từ xa cho Làng Trẻ em SOS Gò Vấp ở tab \"Chỉ quyên góp\" nhé."
                : siteSettings.pausedNotice}
            </p>
            {!isDonationOnly &&
              !ticketTabSoldOut &&
              siteSettings.waitlistUrl &&
              /^https?:\/\//i.test(siteSettings.waitlistUrl) && (
                <div>
                  <a
                    href={siteSettings.waitlistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-warm-orange hover:bg-warm-brown text-white font-semibold rounded-full shadow-md transition-all text-sm"
                  >
                    <Ticket size={17} />
                    Đăng ký giữ chỗ ưu tiên (0đ)
                    <ExternalLink size={15} />
                  </a>
                </div>
              )}
          </div>
        ) : (
          <>

      <div className="text-center mb-7">
        <h3 className="text-2xl font-playfair font-bold text-warm-dark mb-1.5">
          {isDonationOnly ? "Gửi Quà Tết Tùy Tâm" : "Đặt Vé Tham Gia"}
        </h3>
        <p className="text-warm-brown text-sm">
          {isDonationOnly
            ? "Không thể tham dự trực tiếp? Bạn vẫn có thể gửi trọn tấm lòng về Làng Trẻ em SOS Gò Vấp"
            : "Cùng chung tay tạo nên những điều ý nghĩa"}
        </p>
        {!isDonationOnly && siteSettings.remainingTickets !== null && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold shadow-xs">
            <Flame size={14} className="text-orange-600 shrink-0 animate-pulse" />
            <span>Chỉ còn {siteSettings.remainingTickets} suất cuối cùng!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-6">
        {/* Thông tin cá nhân */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-warm-dark">
                {isDonationOnly ? "Tên hiển thị trên Thiệp Tri Ân" : "Họ và tên"}
              </label>
              {isDonationOnly && (
                <label className="inline-flex items-center gap-1.5 text-xs text-warm-brown cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-warm-sand accent-[#991B1B] cursor-pointer"
                  />
                  Quyên góp ẩn danh
                </label>
              )}
            </div>
            <input
              required={!isDonationOnly || !anonymous}
              disabled={isDonationOnly && anonymous}
              type="text"
              className="w-full px-4 py-3 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 transition-all disabled:opacity-70 disabled:bg-warm-sand/30"
              placeholder={
                isDonationOnly && anonymous
                  ? "Nhà hảo tâm ẩn danh"
                  : "Ví dụ: Nguyễn Văn A"
              }
              value={isDonationOnly && anonymous ? "Nhà hảo tâm ẩn danh" : formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-warm-dark mb-1">
                {isDonationOnly
                  ? "Số điện thoại (tùy chọn)"
                  : "Số điện thoại (tối thiểu 10 số)"}
              </label>
              <input
                required={!isDonationOnly}
                type="tel"
                inputMode="numeric"
                minLength={isDonationOnly ? undefined : 10}
                className={`w-full px-4 py-3 rounded-xl border bg-warm-cream/50 focus:outline-none focus:ring-2 transition-all ${
                  phoneError
                    ? "border-red-400 focus:ring-red-300"
                    : "border-warm-sand focus:ring-warm-orange/50"
                }`}
                placeholder="09xx xxx xxx"
                value={formData.phone}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({ ...formData, phone: val });
                  if (phoneError && (val.trim() === "" || val.replace(/\D/g, "").length >= 10)) {
                    setPhoneError("");
                  }
                }}
              />
              {phoneError && <p className="text-xs text-red-600 mt-1">{phoneError}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-warm-dark mb-1">
                {isDonationOnly ? "Email (để nhận Thiệp Tri Ân)" : "Email (để nhận vé)"}
              </label>
              <input
                required
                type="email"
                className={`w-full px-4 py-3 rounded-xl border bg-warm-cream/50 focus:outline-none focus:ring-2 transition-all ${
                  emailSuggestion
                    ? "border-amber-400 focus:ring-amber-300"
                    : "border-warm-sand focus:ring-warm-orange/50"
                }`}
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {emailSuggestion && (
                <div className="mt-1.5 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                    <AlertTriangle size={13} className="text-amber-600 shrink-0" />
                    <span className="truncate">
                      Ý bạn là <strong>{emailSuggestion}</strong>?
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, email: emailSuggestion })}
                    className="shrink-0 px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors cursor-pointer"
                  >
                    Sửa ngay
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <hr className="border-warm-sand" />

        {/* Nội dung theo Tab */}
        {isDonationOnly ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 leading-relaxed">
              <p className="font-semibold text-[#991B1B] mb-1 flex items-center gap-1.5">
                <Heart size={15} className="text-[#991B1B] shrink-0" />
                100% gửi trọn đến Làng Trẻ em SOS Gò Vấp
              </p>
              <p>
                Khoản đóng góp đi thẳng vào tài khoản thiện nguyện riêng <strong>MB Bank 6070607062006</strong> (0% khấu trừ chi phí tổ chức). Sau khi chuyển khoản, hệ thống tự động gửi <strong>Thiệp Tri Ân điện tử (.png)</strong> kèm mã ghi nhận <strong>QG</strong> qua Email <em>(không kèm vé vào cửa)</em>.
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-warm-dark flex items-center gap-2 mb-2">
                <Heart size={16} className="text-[#991B1B]" />
                Chọn mức đóng góp tùy tâm (tối thiểu 10.000đ)
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                {DONATION_ONLY_PRESETS.map((preset) => {
                  const isSelected = formData.donationOnlyAmount === preset.amount;
                  return (
                    <button
                      key={preset.amount}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          donationOnlyAmount: preset.amount,
                        })
                      }
                      className={`py-2.5 px-2 rounded-xl border transition-all text-center ${
                        isSelected
                          ? "bg-[#991B1B] text-white border-[#991B1B] shadow-sm"
                          : "bg-warm-cream/70 text-warm-dark border-warm-sand hover:bg-warm-sand/50"
                      }`}
                    >
                      <div className="text-sm font-bold">{preset.label}</div>
                      <div
                        className={`text-[10px] ${
                          isSelected ? "text-amber-100" : "text-warm-brown"
                        }`}
                      >
                        {preset.sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <input
                  required
                  type="number"
                  min="10000"
                  step="1000"
                  className="w-full px-4 py-3 pr-16 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-[#991B1B]/40 transition-all"
                  placeholder="Hoặc tự nhập số tiền tùy tâm..."
                  value={formData.donationOnlyAmount || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      donationOnlyAmount: Math.max(0, parseInt(e.target.value) || 0),
                    })
                  }
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-brown font-medium">
                  VNĐ
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-warm-cream rounded-xl border border-warm-sand">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-warm-orange/10 flex items-center justify-center text-warm-orange">
                  <Ticket size={20} />
                </div>
                <div>
                  <p className="font-semibold text-warm-dark">Vé Sự Kiện</p>
                  <p className="text-sm text-warm-brown">89.000đ / vé</p>
                  <p className="text-[11px] text-warm-brown/80">Gồm 45.000đ nước + 44.000đ thiện nguyện</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="w-8 h-8 rounded-full bg-white border border-warm-sand flex items-center justify-center hover:bg-warm-sand/50 transition-colors"
                  onClick={() =>
                    setFormData({ ...formData, quantity: Math.max(1, formData.quantity - 1) })
                  }
                >
                  -
                </button>

                <input
                  type="number"
                  min="1"
                  max="10"
                  className="w-12 text-center font-medium bg-transparent border-b border-warm-sand focus:outline-none focus:border-warm-orange p-1 appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  value={formData.quantity}
                  onChange={(e) => {
                    let val = parseInt(e.target.value);
                    if (isNaN(val) || val < 1) val = 1;
                    if (val > 10) val = 10;
                    setFormData({ ...formData, quantity: val });
                  }}
                />

                <button
                  type="button"
                  className="w-8 h-8 rounded-full bg-white border border-warm-sand flex items-center justify-center hover:bg-warm-sand/50 transition-colors"
                  onClick={() =>
                    setFormData({ ...formData, quantity: Math.min(10, formData.quantity + 1) })
                  }
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-warm-dark flex items-center gap-2">
                  <Heart size={16} className="text-red-400" />
                  Quyên góp thêm (Tùy tâm)
                </label>
                {formData.donation > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, donation: 0 })}
                    className="text-xs text-warm-brown underline hover:text-warm-dark"
                  >
                    Đặt về 0đ
                  </button>
                )}
              </div>

              {/* Các nút chọn nhanh */}
              <div className="grid grid-cols-4 gap-2 mb-3">
                {DONATION_PRESETS.map((preset) => {
                  const isSelected = formData.donation === preset.amount;
                  return (
                    <button
                      key={preset.amount}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          donation: isSelected ? 0 : preset.amount,
                        })
                      }
                      className={`py-2 px-2 rounded-xl text-sm font-semibold border transition-all ${
                        isSelected
                          ? "bg-warm-orange text-white border-warm-orange shadow-sm"
                          : "bg-warm-cream/70 text-warm-dark border-warm-sand hover:bg-warm-sand/50"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Tự nhập số tiền tùy ý */}
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="1000"
                  className="w-full px-4 py-3 pr-16 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 transition-all"
                  placeholder="Hoặc tự nhập số tiền..."
                  value={formData.donation || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      donation: Math.max(0, parseInt(e.target.value) || 0),
                    })
                  }
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-warm-brown font-medium">
                  VNĐ
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Lời chúc gửi các em nhỏ Làng Trẻ em SOS Gò Vấp (Cả 2 tab) */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="wish-message-input"
              className="text-sm font-medium text-warm-dark flex items-center gap-1.5"
            >
              <MessageSquareHeart size={16} className="text-warm-orange shrink-0" />
              <span>Lời chúc gửi các em nhỏ Làng SOS (tùy chọn)</span>
            </label>
            <span className="text-[11px] text-warm-brown/75 shrink-0">
              {formData.wishMessage.length}/180
            </span>
          </div>
          <textarea
            id="wish-message-input"
            rows={2}
            maxLength={180}
            className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 transition-all text-sm resize-none"
            placeholder='Ví dụ: "Chúc các em một mùa Tết thật ấm áp, mạnh khỏe và luôn cười thật tươi nhé!"'
            value={formData.wishMessage}
            onChange={(e) =>
              setFormData({ ...formData, wishMessage: e.target.value.slice(0, 180) })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.stopPropagation();
              }
            }}
          />
          {!(isDonationOnly && anonymous) && (
            <label className="inline-flex items-start gap-2 text-xs text-warm-brown cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideWishName}
                onChange={(e) => setHideWishName(e.target.checked)}
                className="w-3.5 h-3.5 mt-0.5 rounded border-warm-sand accent-warm-orange cursor-pointer shrink-0"
              />
              <span>
                Ẩn tên của tôi trên Bảng Lời Chúc công khai{" "}
                {!isDonationOnly && (
                  <em className="text-warm-brown/80">(vé check-in vẫn giữ tên thật)</em>
                )}
              </span>
            </label>
          )}
        </div>

        {/* Tổng kết & Xác nhận đồng ý điều khoản */}
        <div className="pt-4 border-t border-warm-sand space-y-5">
          <div className="flex justify-between items-end">
            <span className="text-warm-brown">
              {isDonationOnly ? "Số tiền quyên góp:" : "Tổng cộng:"}
            </span>
            <span className="text-3xl font-bold text-warm-dark">
              {new Intl.NumberFormat("vi-VN").format(totalAmount)}đ
            </span>
          </div>

          <div className="flex items-start gap-3 text-xs sm:text-sm text-warm-brown">
            <label
              htmlFor="agree-terms-checkbox"
              className="p-1.5 -m-1.5 mt-0 cursor-pointer shrink-0 flex items-center"
            >
              <input
                id="agree-terms-checkbox"
                type="checkbox"
                required
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="w-4 h-4 rounded border-warm-sand accent-warm-orange cursor-pointer"
              />
            </label>
            <div className="leading-relaxed">
              <label htmlFor="agree-terms-checkbox" className="cursor-pointer select-none">
                Tôi đã đọc và đồng ý với{" "}
              </label>
              <a
                href="/chinh-sach/dieu-khoan"
                onClick={(e) => openPolicyModal(e, "dieu-khoan")}
                className="text-warm-orange font-semibold underline hover:text-warm-brown"
              >
                Điều kiện giao dịch &amp; Hoàn/Đổi vé
              </a>
              <label htmlFor="agree-terms-checkbox" className="cursor-pointer select-none">
                ,{" "}
              </label>
              <a
                href="/chinh-sach/thanh-toan"
                onClick={(e) => openPolicyModal(e, "thanh-toan")}
                className="text-warm-orange font-semibold underline hover:text-warm-brown"
              >
                Chính sách thanh toán
              </a>
              <label htmlFor="agree-terms-checkbox" className="cursor-pointer select-none">
                {" "}và{" "}
              </label>
              <a
                href="/chinh-sach/bao-mat"
                onClick={(e) => openPolicyModal(e, "bao-mat")}
                className="text-warm-orange font-semibold underline hover:text-warm-brown"
              >
                Chính sách bảo mật thông tin
              </a>
              <label htmlFor="agree-terms-checkbox" className="cursor-pointer select-none">
                .
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 rounded-xl text-white font-semibold text-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-70 flex items-center justify-center gap-2 ${
              isDonationOnly
                ? "bg-[#991B1B] hover:bg-[#7F1D1D]"
                : "bg-warm-orange hover:bg-warm-brown"
            }`}
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" />
            ) : isDonationOnly ? (
              "Tiến hành quyên góp"
            ) : (
              "Tiến hành thanh toán"
            )}
          </button>
        </div>
      </form>
        </>
      )}

      <PolicyQuickModal
        activePolicy={activePolicyModal}
        onSelectPolicy={setActivePolicyModal}
        onClose={() => setActivePolicyModal(null)}
      />
      </div>
      {lookupTriggerBar}
      <TicketLookupModal open={showLookupModal} onClose={() => setShowLookupModal(false)} />
    </div>
  );
}
