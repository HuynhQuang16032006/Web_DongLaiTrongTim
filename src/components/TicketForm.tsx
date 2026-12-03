"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ticket, Heart, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const DONATION_PRESETS = [
  { label: "+20k", amount: 20000 },
  { label: "+50k", amount: 50000 },
  { label: "+100k", amount: 100000 },
  { label: "+200k", amount: 200000 },
];

export default function TicketForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    quantity: 1,
    donation: 0,
  });
  const [phoneError, setPhoneError] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ticketPrice = 89000;
  const totalAmount = formData.quantity * ticketPrice + Number(formData.donation || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.email.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, "");

    if (phoneDigits.length < 10) {
      const msg = "Số điện thoại phải có tối thiểu 10 chữ số.";
      setPhoneError(msg);
      toast.error(msg);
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
        ticketQuantity: formData.quantity,
        donationAmount: Number(formData.donation || 0),
      });

      const { orderCode } = response.data;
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

  return (
    <div className="bg-white/80 backdrop-blur-sm p-5 md:p-8 rounded-2xl shadow-xl border border-warm-sand/50">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-playfair font-bold text-warm-dark mb-2">Đặt Vé Tham Gia</h3>
        <p className="text-warm-brown text-sm">Cùng chung tay tạo nên những điều ý nghĩa</p>
      </div>

      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-6">
        {/* Thông tin cá nhân */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-warm-dark mb-1">Họ và tên</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 transition-all"
              placeholder="Ví dụ: Nguyễn Văn A"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-warm-dark mb-1">
                Số điện thoại (tối thiểu 10 số)
              </label>
              <input
                required
                type="tel"
                inputMode="numeric"
                minLength={10}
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
                  if (phoneError && val.replace(/\D/g, "").length >= 10) {
                    setPhoneError("");
                  }
                }}
              />
              {phoneError && <p className="text-xs text-red-600 mt-1">{phoneError}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-warm-dark mb-1">
                Email (để nhận vé)
              </label>
              <input
                required
                type="email"
                className="w-full px-4 py-3 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 transition-all"
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>
        </div>

        <hr className="border-warm-sand" />

        {/* Thông tin vé & Quyên góp */}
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

        {/* Tổng kết & Xác nhận đồng ý điều khoản */}
        <div className="pt-4 border-t border-warm-sand space-y-5">
          <div className="flex justify-between items-end">
            <span className="text-warm-brown">Tổng cộng:</span>
            <span className="text-3xl font-bold text-warm-dark">
              {new Intl.NumberFormat("vi-VN").format(totalAmount)}đ
            </span>
          </div>

          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-warm-brown cursor-pointer select-none">
            <input
              type="checkbox"
              required
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-warm-sand accent-warm-orange shrink-0"
            />
            <span className="leading-relaxed">
              Tôi đã đọc và đồng ý với{" "}
              <Link
                href="/chinh-sach/dieu-khoan"
                target="_blank"
                className="text-warm-orange font-semibold underline hover:text-warm-brown"
              >
                Điều kiện giao dịch &amp; Hoàn/Đổi vé
              </Link>
              ,{" "}
              <Link
                href="/chinh-sach/thanh-toan"
                target="_blank"
                className="text-warm-orange font-semibold underline hover:text-warm-brown"
              >
                Chính sách thanh toán
              </Link>{" "}
              và{" "}
              <Link
                href="/chinh-sach/bao-mat"
                target="_blank"
                className="text-warm-orange font-semibold underline hover:text-warm-brown"
              >
                Chính sách bảo mật thông tin
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-warm-orange hover:bg-warm-brown text-white font-semibold text-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : "Tiến hành thanh toán"}
          </button>
        </div>
      </form>
    </div>
  );
}
