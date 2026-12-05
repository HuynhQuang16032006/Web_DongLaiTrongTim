"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { X, ExternalLink, FileText, CreditCard, ShieldCheck } from "lucide-react";
import {
  POLICY_MODAL_META,
  PolicyModalKey,
  TermsPolicyContent,
  PaymentPolicyContent,
  PrivacyPolicyContent,
} from "./PolicyContent";

interface PolicyQuickModalProps {
  activePolicy: PolicyModalKey | null;
  onSelectPolicy: (key: PolicyModalKey) => void;
  onClose: () => void;
}

const MODAL_TABS: { key: PolicyModalKey; icon: typeof FileText }[] = [
  { key: "dieu-khoan", icon: FileText },
  { key: "thanh-toan", icon: CreditCard },
  { key: "bao-mat", icon: ShieldCheck },
];

export default function PolicyQuickModal({
  activePolicy,
  onSelectPolicy,
  onClose,
}: PolicyQuickModalProps) {
  useEffect(() => {
    if (!activePolicy) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePolicy, onClose]);

  if (!activePolicy || typeof document === "undefined") return null;

  const meta = POLICY_MODAL_META[activePolicy];

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-warm-sand w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden text-[#2C1810]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-warm-dark text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 id="policy-modal-title" className="text-lg sm:text-xl font-playfair font-bold leading-snug">
              {meta.title}
            </h3>
            <p className="text-xs text-warm-cream/75 mt-1">{meta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Quick-switch tabs */}
        <div className="bg-warm-cream/70 border-b border-warm-sand px-4 py-2.5 flex flex-wrap gap-1.5 shrink-0">
          {MODAL_TABS.map(({ key, icon: Icon }) => {
            const isActive = key === activePolicy;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectPolicy(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  isActive
                    ? "bg-warm-orange text-white border-warm-orange shadow-xs"
                    : "bg-white text-warm-dark border-warm-sand hover:bg-warm-sand/40"
                }`}
              >
                <Icon size={13} />
                {POLICY_MODAL_META[key].shortLabel}
              </button>
            );
          })}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5 text-sm leading-relaxed">
          {activePolicy === "dieu-khoan" && <TermsPolicyContent />}
          {activePolicy === "thanh-toan" && <PaymentPolicyContent />}
          {activePolicy === "bao-mat" && <PrivacyPolicyContent />}
        </div>

        {/* Sticky footer */}
        <div className="bg-warm-cream/60 border-t border-warm-sand px-5 py-3.5 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 shrink-0">
          <Link
            href={meta.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-warm-brown hover:text-warm-dark underline"
          >
            <ExternalLink size={13} />
            Mở trang chính sách đầy đủ
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-warm-orange hover:bg-warm-brown text-white font-semibold text-sm transition-colors shadow-sm"
          >
            Đã hiểu &amp; quay lại đặt vé
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
