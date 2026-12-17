"use client";

import TicketForm from "@/components/TicketForm";
import {
  usePublicWishes,
  HeroDesktopFloatingWishes,
  HeroMobileWishTicker,
  WishesWallSection,
} from "@/components/WishesShowcase";
import Link from "next/link";
import { Calendar, MapPin, Heart, Music, Users, Sparkles, ArrowDown, Ticket, Mail, Phone, ShieldCheck, FileText, HeartHandshake, MessageSquareHeart } from "lucide-react";
import Image from "next/image";
import { LEGAL_INFO } from "@/lib/legal-config";

export default function Home() {
  const { realWishes, displayPool } = usePublicWishes();

  const scrollToTicket = () => {
    document.getElementById("ticket-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToWishes = () => {
    document.getElementById("wishes-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="flex-1 bg-warm-cream selection:bg-warm-orange selection:text-white">
      {/* HERO SECTION — Full màn hình (100dvh) nền nâu ấm áp + 12 khung lời chúc rải vòng tự nhiên */}
      <section className="relative min-h-screen min-h-[100dvh] flex items-center justify-center overflow-hidden bg-warm-dark">
        {/* Nền trơn chuyển sắc ấm áp (bỏ ảnh poster nền tránh đè chữ) */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#2A1410] via-[#3A1C16] to-warm-dark">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full bg-warm-orange/15 blur-[130px] pointer-events-none" />
          <div className="absolute top-[15%] left-[12%] w-[360px] h-[360px] rounded-full bg-amber-500/10 blur-[110px] pointer-events-none" />
          <div className="absolute bottom-[10%] right-[12%] w-[380px] h-[380px] rounded-full bg-rose-900/20 blur-[120px] pointer-events-none" />
        </div>

        {/* 12 khung lời chúc kính mờ rải vòng tự nhiên xung quanh trung tâm (Desktop) */}
        <HeroDesktopFloatingWishes wishes={displayPool} />

        <div className="relative z-20 container mx-auto px-4 max-w-lg lg:max-w-[560px] xl:max-w-[620px] 2xl:max-w-2xl text-center text-white py-12 lg:py-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-warm-cream text-xs sm:text-sm font-medium mb-4 lg:mb-5 backdrop-blur-md uppercase tracking-widest shadow-xl">
            <Sparkles size={15} className="text-warm-orange-light" />
            Show Âm Nhạc Gây Quỹ
          </span>
          <h1 className="text-[clamp(1.55rem,7.6vw,3.1rem)] lg:text-[2.95rem] xl:text-[3.45rem] 2xl:text-[4rem] whitespace-nowrap leading-tight font-playfair font-bold mb-3 lg:mb-4 tracking-tight drop-shadow-2xl">
            Đọng Lại Trong Tim
          </h1>
          <p className="text-base sm:text-xl lg:text-2xl font-light text-warm-cream/90 max-w-xl mx-auto mb-6 lg:mb-7 drop-shadow-lg">
            Nơi âm nhạc vang lên, tình yêu thương lan tỏa.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-warm-cream mb-6 lg:mb-7">
            <div className="flex items-center gap-2.5 bg-white/[0.06] border border-white/15 px-4 py-3 lg:px-5 lg:py-3.5 rounded-2xl backdrop-blur-md shadow-2xl hover:bg-white/10 transition-colors w-full sm:w-auto shrink-0">
              <Calendar className="text-warm-orange shrink-0" size={20} />
              <div className="text-left">
                <p className="text-[11px] text-white/50 uppercase tracking-wider">Thời gian</p>
                <p className="font-semibold text-sm sm:text-base whitespace-nowrap">17h30 Thứ Bảy, 09/01/2027</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-white/[0.06] border border-white/15 px-4 py-3 lg:px-5 lg:py-3.5 rounded-2xl backdrop-blur-md shadow-2xl hover:bg-white/10 transition-colors w-full sm:w-auto">
              <MapPin className="text-warm-orange shrink-0" size={20} />
              <div className="text-left">
                <p className="text-[11px] text-white/50 uppercase tracking-wider">Địa điểm</p>
                <p className="font-semibold text-sm sm:text-base leading-snug">Nhà hàng hoa viên Đệ Nhất, 21 Hoàng Việt, Phường Tân Sơn Nhất, TP. Hồ Chí Minh</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={scrollToTicket}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-warm-orange hover:bg-warm-brown text-white text-sm sm:text-base font-semibold rounded-full shadow-[0_0_40px_rgba(212,123,74,0.4)] hover:shadow-[0_0_60px_rgba(139,90,51,0.6)] transition-all scale-100 hover:scale-105 w-full sm:w-auto justify-center"
            >
              <Ticket size={19} />
              Đặt vé ngay
            </button>

            <button
              type="button"
              onClick={scrollToWishes}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-amber-200/85 hover:text-amber-100 transition-colors cursor-pointer"
            >
              <MessageSquareHeart size={15} />
              <span>
                {realWishes.length > 0
                  ? `Xem tất cả ${realWishes.length} lời chúc gửi Làng Trẻ em SOS Gò Vấp`
                  : "Xem góc lời chúc gửi Làng Trẻ em SOS Gò Vấp"}
              </span>
            </button>
          </div>

          {/* Thẻ lời chúc gọn cho Mobile/Tablet */}
          <HeroMobileWishTicker wishes={displayPool} />
        </div>

        <button onClick={scrollToTicket} className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 animate-bounce text-white/50 hover:text-white transition-colors cursor-pointer">
          <ArrowDown size={28} />
        </button>
      </section>

      {/* GIỚI THIỆU SỰ KIỆN & BAND */}
      <section className="py-24 bg-warm-cream relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-warm-orange/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center">

            {/* Ảnh Band */}
            <div className="w-full lg:w-1/2 relative group px-4 sm:px-0">
              <div className="absolute inset-0 bg-warm-orange/20 rounded-3xl translate-x-4 translate-y-4 transition-transform group-hover:translate-x-6 group-hover:translate-y-6" />
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border-4 sm:border-8 border-white shadow-2xl bg-warm-dark/10">
                <Image
                  src="/band-about.jpg"
                  alt="Đọng Band"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Nội dung */}
            <div className="w-full lg:w-1/2 space-y-8 relative z-10">
              <div>
                <h3 className="text-warm-orange font-semibold tracking-widest uppercase text-sm mb-2">Về chúng tôi</h3>
                <h2 className="text-4xl md:text-5xl font-playfair font-bold text-warm-dark mb-6 leading-tight">
                  Âm nhạc kết nối<br />những tâm hồn
                </h2>
                <div className="w-24 h-1.5 bg-warm-orange rounded-full mb-8" />

                <p className="text-base sm:text-lg text-warm-brown leading-relaxed mb-6 font-light">
                  <strong className="text-warm-dark font-medium">"Đọng Lại Trong Tim"</strong> là một đêm nhạc acoustic mộc mạc, nơi chúng ta có thể tạm gác lại những lo âu hối hả của cuộc sống, ngồi lại bên nhau trong một không gian gần gũi.
                </p>
                <p className="text-base sm:text-lg text-warm-brown leading-relaxed font-light">
                  Đọng Band tin rằng âm nhạc không chỉ để nghe, mà còn để chia sẻ. Toàn bộ lợi nhuận từ việc bán vé và quyên góp trong đêm nhạc sẽ được chúng tôi sử dụng vào mục đích thiện nguyện, mang lại một chút ấm áp cho những hoàn cảnh khó khăn.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand hover:shadow-md transition-shadow group">
                  <Music className="text-warm-orange w-8 h-8 mb-4 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-warm-dark mb-2">Acoustic Live</h4>
                  <p className="text-sm text-warm-brown">Những bản tình ca nhẹ nhàng, sâu lắng.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand hover:shadow-md transition-shadow group">
                  <Heart className="text-red-400 w-8 h-8 mb-4 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-warm-dark mb-2">Gây quỹ từ thiện</h4>
                  <p className="text-sm text-warm-brown">100% lợi nhuận dành cho các hoạt động ý nghĩa.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* GÓC LỜI CHÚC GỬI LÀNG TRẺ EM SOS GÒ VẤP (ngay phía trên phần Đặt vé) */}
      <WishesWallSection
        realWishes={realWishes}
        displayPool={displayPool}
        onScrollToTicket={scrollToTicket}
      />

      {/* ĐẶT VÉ SECTION */}
      <section id="ticket-section" className="py-24 bg-warm-dark relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-warm-orange/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-[100px]" />

        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-playfair font-bold text-white mb-4">Giữ chỗ cho đêm nhạc</h2>
            <p className="text-warm-cream/70 max-w-2xl mx-auto text-lg">
              Chỉ có giới hạn 120 vé để đảm bảo không gian ấm cúng nhất. Hãy nhanh tay đặt vé và cùng lan tỏa yêu thương cùng Đọng Band.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* Cột trái: Minh bạch giá vé & Quyên góp */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white/5 border border-white/10 p-7 rounded-3xl backdrop-blur-sm text-white space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-warm-orange/20 rounded-full flex items-center justify-center shrink-0">
                    <HeartHandshake className="text-warm-orange-light" size={22} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold leading-snug">Minh bạch cơ cấu giá vé</h3>
                    <p className="text-xs text-warm-orange-light uppercase tracking-wider font-semibold">
                      Hoạt động 100% phi lợi nhuận
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3 bg-warm-dark/60 p-3.5 rounded-xl border border-white/10">
                    <div>
                      <p className="font-semibold text-white">Tiền nước tại địa điểm</p>
                      <p className="text-xs text-warm-cream/65">BTC thanh toán cho Nhà hàng hoa viên Đệ Nhất</p>
                    </div>
                    <span className="font-bold text-warm-cream shrink-0">45.000đ</span>
                  </div>
                  <div className="flex items-start justify-between gap-3 bg-warm-orange/15 p-3.5 rounded-xl border border-warm-orange/30">
                    <div>
                      <p className="font-semibold text-warm-orange-light">Đóng góp Quỹ thiện nguyện</p>
                      <p className="text-xs text-warm-cream/75">
                        Cùng 100% khoản quyên góp thêm (trao tặng Làng Trẻ em SOS Gò Vấp)
                      </p>
                    </div>
                    <span className="font-bold text-warm-orange-light shrink-0">44.000đ</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-sm">
                  <span className="text-warm-cream/80">Giá vé trọn gói / khách:</span>
                  <span className="text-xl font-bold text-white">89.000đ</span>
                </div>

                <p className="text-xs text-warm-cream/70 leading-relaxed">
                  Cam kết công khai đầy đủ sao kê thu – chi ngân hàng và chứng từ trao tặng trong vòng{" "}
                  <strong className="text-white">07 ngày</strong> sau đêm diễn.{" "}
                  <Link href="/chinh-sach/minh-bach-quy" className="text-warm-orange-light underline hover:text-white">
                    Xem chi tiết cam kết →
                  </Link>
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 p-7 rounded-3xl backdrop-blur-sm text-white">
                <div className="w-11 h-11 bg-warm-orange/20 rounded-full flex items-center justify-center mb-4">
                  <Heart className="text-warm-orange-light" size={22} />
                </div>
                <h3 className="text-xl font-bold mb-2">Mở rộng tấm lòng</h3>
                <p className="text-warm-cream/70 text-sm leading-relaxed mb-4">
                  Ngoài việc mua vé, bạn hoàn toàn có thể đóng góp thêm một khoản nhỏ tùy tâm vào quỹ từ thiện của chương trình.
                </p>
                <div className="bg-warm-dark/50 p-3.5 rounded-xl border border-white/5">
                  <p className="text-sm font-medium italic text-warm-orange-light">
                    &quot;Một chút yêu thương cho đi, là một đời bình an ở lại.&quot;
                  </p>
                </div>
              </div>

              <div className="bg-warm-orange/15 border border-warm-orange/35 p-5 rounded-3xl backdrop-blur-sm text-warm-orange-light flex items-center gap-4 hover:bg-warm-orange/20 transition-colors">
                <Users size={30} className="shrink-0 text-warm-orange-light" />
                <div>
                  <h4 className="font-bold text-warm-orange-light">Số lượng có hạn (120 vé)</h4>
                  <p className="text-xs sm:text-sm text-warm-cream/85">
                    Đặt chỗ sớm để giữ không gian ấm cúng nhất cùng Đọng Band
                  </p>
                </div>
              </div>
            </div>

            {/* Cột phải: Form đặt vé */}
            <div className="lg:col-span-7">
              <TicketForm />
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER — Đầy đủ thông tin chủ sở hữu & Chính sách theo Điều 29–34 Nghị định 52/2013/NĐ-CP */}
      <footer className="bg-warm-dark border-t border-white/10 pt-16 pb-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">

            {/* Cột 1: Brand & Socials */}
            <div>
              <h3 className="text-3xl font-playfair font-bold text-white mb-4">Đọng Band</h3>
              <p className="text-warm-cream/70 text-sm mb-6 leading-relaxed">
                Lan tỏa yêu thương qua từng nốt nhạc. Đêm nhạc acoustic gây quỹ phi lợi nhuận Đọng Lại Trong Tim 2027.
              </p>
              <div className="flex items-center gap-3">
                {/* Facebook Icon */}
                <a href="https://www.facebook.com/bannhacdong" target="_blank" rel="noopener noreferrer" aria-label="Facebook Đọng Band" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-warm-orange transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                {/* YouTube Icon */}
                <a href="https://www.youtube.com/@bannhacdong2025" target="_blank" rel="noopener noreferrer" aria-label="YouTube Đọng Band" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-warm-orange transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
                    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                  </svg>
                </a>
                {/* TikTok Icon */}
                <a href="https://www.tiktok.com/@bannhacdong" target="_blank" rel="noopener noreferrer" aria-label="TikTok Đọng Band" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-warm-orange transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19.589 6.686a4.793 4.793 0 0 1-3.97-1.539 4.99 4.99 0 0 1-1.134-2.253h-3.453v14.396a3.338 3.338 0 0 1-4.114 3.001 3.372 3.372 0 0 1-2.163-1.773 3.342 3.342 0 0 1-.224-2.583 3.34 3.34 0 0 1 2.37-2.122 3.36 3.36 0 0 1 3.003.585V10.87a6.746 6.746 0 0 0-4.043-.637 6.843 6.843 0 0 0-4.802 4.3 6.784 6.784 0 0 0 .452 5.234 6.868 6.868 0 0 0 4.407 3.588 6.756 6.756 0 0 0 6.096-1.189 6.83 6.83 0 0 0 2.26-5.836V7.438a8.314 8.314 0 0 0 5.315 1.942v-3.46a4.773 4.773 0 0 1-3.97-1.539 4.99 4.99 0 0 1-1.134-2.253h-3.453V6.686z" />
                  </svg>
                </a>
              </div>
              {/* Biểu tượng "Đã thông báo Bộ Công Thương" chính thức (online.gov.vn đã xác nhận 17/12/2026) */}
              <div className="mt-5">
                <a
                  href="https://online.gov.vn/nen-tang/6dfd3ca3-41ae-4a1c-bd37-c423ff7f2b3f"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Đã xác nhận với Bộ Công Thương"
                  className="inline-block transition-opacity hover:opacity-90"
                >
                  <img
                    src="/Logo_XacNhan_Platform.png"
                    alt="Đã thông báo Bộ Công Thương"
                    className="h-12 w-auto"
                  />
                </a>
              </div>
            </div>

            {/* Cột 2: Chính sách & Quy định bắt buộc */}
            <div>
              <h4 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <FileText size={18} className="text-warm-orange" /> Chính sách &amp; Quy định
              </h4>
              <ul className="space-y-3 text-sm text-warm-cream/80">
                <li>
                  <Link href="/chinh-sach/dieu-khoan" className="hover:text-warm-orange-light transition-colors">
                    Điều kiện giao dịch &amp; Hoàn / Đổi vé
                  </Link>
                </li>
                <li>
                  <Link href="/chinh-sach/thanh-toan" className="hover:text-warm-orange-light transition-colors">
                    Chính sách thanh toán &amp; Giao nhận vé điện tử
                  </Link>
                </li>
                <li>
                  <Link href="/chinh-sach/bao-mat" className="hover:text-warm-orange-light transition-colors">
                    Chính sách bảo mật thông tin cá nhân
                  </Link>
                </li>
                <li>
                  <Link href="/chinh-sach/minh-bach-quy" className="hover:text-warm-orange-light transition-colors">
                    Cam kết phi lợi nhuận &amp; Minh bạch quỹ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Cột 3: Thông tin Chủ sở hữu Website (Điều 29 Nghị định 52/2013/NĐ-CP) */}
            <div>
              <h4 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <ShieldCheck size={18} className="text-warm-orange" /> Thông tin chủ sở hữu
              </h4>
              <ul className="space-y-3 text-sm text-warm-cream/80">
                <li>
                  <strong className="text-white">Chủ sở hữu:</strong> {LEGAL_INFO.ownerName} (Trưởng BTC)
                </li>
                <li>
                  <strong className="text-white">Mã số thuế cá nhân:</strong>{" "}
                  <span className="font-mono">{LEGAL_INFO.taxId}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone size={16} className="text-warm-orange shrink-0 mt-0.5" />
                  <span>{LEGAL_INFO.phone} (Hỗ trợ &amp; giải quyết khiếu nại)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail size={16} className="text-warm-orange shrink-0 mt-0.5" />
                  <span>{LEGAL_INFO.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin size={16} className="text-warm-orange shrink-0 mt-0.5" />
                  <span>{LEGAL_INFO.address}</span>
                </li>
              </ul>
            </div>

          </div>

          <div className="pt-8 border-t border-white/10 text-center">
            <p className="text-warm-cream/50 text-sm">
              &copy; Đọng Lại Trong Tim - Designed By Huỳnh Nhật Quang
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
