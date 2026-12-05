"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, ShieldCheck, FileText, CreditCard, HeartHandshake } from "lucide-react";
import { LEGAL_INFO, TICKET_DRAFT_STORAGE_KEY } from "@/lib/legal-config";

interface PolicyLayoutProps {
  title: string;
  subtitle: string;
  activePath: "dieu-khoan" | "thanh-toan" | "bao-mat" | "minh-bach-quy";
  children: React.ReactNode;
}

const POLICY_LINKS = [
  { key: "dieu-khoan", href: "/chinh-sach/dieu-khoan", label: "Điều kiện giao dịch & Hoàn/Đổi vé", icon: FileText },
  { key: "thanh-toan", href: "/chinh-sach/thanh-toan", label: "Thanh toán & Giao nhận vé", icon: CreditCard },
  { key: "bao-mat", href: "/chinh-sach/bao-mat", label: "Chính sách bảo mật", icon: ShieldCheck },
  { key: "minh-bach-quy", href: "/chinh-sach/minh-bach-quy", label: "Minh bạch quỹ thiện nguyện", icon: HeartHandshake },
] as const;

export default function PolicyLayout({ title, subtitle, activePath, children }: PolicyLayoutProps) {
  const [hasBookingDraft, setHasBookingDraft] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(TICKET_DRAFT_STORAGE_KEY);
      if (raw) {
        setHasBookingDraft(true);
      }
    } catch {}
  }, []);

  return (
    <div className="min-h-screen bg-warm-cream text-warm-dark pb-20">
      {/* Top Bar */}
      <header className="bg-warm-dark text-white py-5 px-4 border-b border-white/10">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <Link
            href={hasBookingDraft ? "/#ticket-section" : "/"}
            className="inline-flex items-center gap-2 text-sm text-warm-cream/90 hover:text-white transition-colors font-medium"
          >
            <ArrowLeft size={18} />{" "}
            {hasBookingDraft
              ? "Quay lại đặt vé (thông tin vẫn được giữ)"
              : `Quay lại trang chủ ${LEGAL_INFO.eventName}`}
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-warm-cream transition-colors print:hidden"
          >
            <Printer size={14} /> In / Lưu bản sao
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 pt-8 space-y-6">
        {/* Policy Navigation Pills */}
        <nav className="flex flex-wrap gap-2 print:hidden" aria-label="Danh mục chính sách">
          {POLICY_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === activePath;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                  isActive
                    ? "bg-warm-orange text-white border-warm-orange shadow-sm"
                    : "bg-white text-warm-dark border-warm-sand hover:bg-warm-sand/40"
                }`}
              >
                <Icon size={15} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Main Content Card (High contrast dark text on white background per Điều 32 NĐ 52/2013) */}
        <article className="bg-white rounded-3xl shadow-sm border border-warm-sand p-6 sm:p-10 space-y-6 leading-relaxed text-[#2C1810]">
          <div className="border-b border-warm-sand pb-5">
            <p className="text-xs font-bold uppercase tracking-widest text-warm-orange mb-2">
              {LEGAL_INFO.eventName} — {LEGAL_INFO.brandName}
            </p>
            <h1 className="text-3xl sm:text-4xl font-playfair font-bold text-warm-dark mb-2">
              {title}
            </h1>
            <p className="text-sm text-warm-brown">{subtitle}</p>
          </div>

          <div className="space-y-6 text-sm sm:text-base">{children}</div>

          {/* Legal Owner Footer Box */}
          <div className="mt-10 pt-6 border-t border-warm-sand bg-warm-cream/60 -mx-6 sm:-mx-10 -mb-6 sm:-mb-10 px-6 sm:px-10 py-6 rounded-b-3xl text-xs sm:text-sm text-warm-brown space-y-1">
            <p className="font-bold text-warm-dark mb-1.5">
              Thông tin đơn vị chịu trách nhiệm vận hành website:
            </p>
            <p>
              <strong>Chủ sở hữu website:</strong> {LEGAL_INFO.ownerName} ({LEGAL_INFO.ownerRole})
            </p>
            <p>
              <strong>Mã số thuế cá nhân:</strong> {LEGAL_INFO.taxId}
            </p>
            <p>
              <strong>Địa chỉ liên hệ:</strong> {LEGAL_INFO.address}
            </p>
            <p>
              <strong>Điện thoại hỗ trợ &amp; khiếu nại:</strong> {LEGAL_INFO.phone} •{" "}
              <strong>Email:</strong> {LEGAL_INFO.email}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
