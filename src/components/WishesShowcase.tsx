"use client";

import { useEffect, useMemo, useState } from "react";
import { Heart, Ticket, Gift, Music, Sparkles, ChevronDown, ChevronUp } from "lucide-react";

export interface PublicWishItem {
  id: string;
  displayName: string;
  wishMessage: string;
  type: "ticket" | "donation" | "band";
  createdAt?: string;
}

const STARTER_WISHES: PublicWishItem[] = [
  {
    id: "starter-1",
    displayName: "Đọng Band",
    wishMessage: "Chúc các em nhỏ Làng SOS một mùa Tết thật ấm áp và rạng rỡ nụ cười!",
    type: "band",
  },
  {
    id: "starter-2",
    displayName: "BTC Đọng Lại Trong Tim",
    wishMessage: "Gói chuyện năm qua – Mở mùa thương mới, gửi trọn yêu thương về Làng.",
    type: "band",
  },
  {
    id: "starter-3",
    displayName: "Huỳnh Quang",
    wishMessage: "Chúc các em năm mới học thật giỏi, bình an và luôn có vòng tay yêu thương.",
    type: "band",
  },
  {
    id: "starter-4",
    displayName: "Ekip Đọng Band",
    wishMessage: "Mỗi tấm vé, mỗi lời chúc đều là một phần quà Xuân ngọt ngào gửi các em.",
    type: "band",
  },
  {
    id: "starter-5",
    displayName: "Team Âm Nhạc",
    wishMessage: "Mong Xuân 2027 mang thật nhiều niềm vui nhỏ và nắng ấm đến mái nhà SOS.",
    type: "band",
  },
  {
    id: "starter-6",
    displayName: "Team Truyền Thông",
    wishMessage: "Cảm ơn những tấm lòng đã lắng nghe và sẻ chia cùng Đọng Band năm nay.",
    type: "band",
  },
  {
    id: "starter-7",
    displayName: "Đọng Band",
    wishMessage: "Chúc các em luôn hồn nhiên, mơ thật lớn và tự tin đón năm mới 2027.",
    type: "band",
  },
  {
    id: "starter-8",
    displayName: "Acoustic Night",
    wishMessage: "Mong tiếng đàn đêm 09/01 sẽ nối dài hơi ấm đến các em nhỏ Gò Vấp.",
    type: "band",
  },
  {
    id: "starter-9",
    displayName: "Ekip Hậu Cần",
    wishMessage: "Chúc các em một cái Tết đủ đầy bánh mứt, áo mới và tiếng cười giòn tan.",
    type: "band",
  },
  {
    id: "starter-10",
    displayName: "BTC Đọng Lại Trong Tim",
    wishMessage: "Một chút sẻ chia hôm nay, đọng lại thành kỷ niệm thật đẹp trong tim.",
    type: "band",
  },
  {
    id: "starter-11",
    displayName: "Đọng Band",
    wishMessage: "Gửi ngàn cái ôm ấm áp và thật nhiều điều diệu kỳ đến các em nhỏ!",
    type: "band",
  },
  {
    id: "starter-12",
    displayName: "Ekip Đọng Band",
    wishMessage: "Mong mỗi mùa Xuân về, các em luôn thấy yêu thương ở thật gần bên mình.",
    type: "band",
  },
  {
    id: "starter-13",
    displayName: "Đọng Band",
    wishMessage: "Gửi chút nắng Xuân sớm và thật nhiều bình an đến mái nhà SOS Gò Vấp.",
    type: "band",
  },
  {
    id: "starter-14",
    displayName: "Team Kỹ Thuật",
    wishMessage: "Mong đêm nhạc 09/01 sẽ mang thật nhiều tiếng cười ấm áp đến với các em.",
    type: "band",
  },
  {
    id: "starter-15",
    displayName: "BTC Đọng Lại Trong Tim",
    wishMessage: "Chúc các em một năm 2027 tràn đầy sức khỏe, niềm vui và ước mơ bay xa.",
    type: "band",
  },
];

type NoteTone = "amber" | "candle" | "rose";

interface DesktopSlotConfig {
  posClass: string;
  tiltClass: string;
  widthClass: string;
  depthClass: string;
  floatClass: "wish-float-a" | "wish-float-b";
  delay: string;
  duration: string;
  tone: NoteTone;
}

// 15 vị trí rải tự nhiên khắp bầu trời Hero — bao quanh trung tâm, đa dạng kích thước, bay nhẹ lệch nhịp & né nút chat
const DESKTOP_SLOTS: DesktopSlotConfig[] = [
  // Vòng trên (5 mảnh: 2 trái + 1 giữa trên Show Gây Quỹ + 2 phải)
  {
    posClass: "top-[3.5%] left-[1.8%] xl:left-[2.8%]",
    tiltClass: "-rotate-2",
    widthClass: "max-w-[195px] xl:max-w-[220px]",
    depthClass: "opacity-95",
    floatClass: "wish-float-a",
    delay: "0s",
    duration: "7.2s",
    tone: "amber",
  },
  {
    posClass: "top-[5%] left-[20%] xl:left-[21.5%]",
    tiltClass: "rotate-1",
    widthClass: "max-w-[185px] xl:max-w-[210px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-b",
    delay: "-1.8s",
    duration: "8.4s",
    tone: "candle",
  },
  {
    // Chỗ trống #1: Phía trên "SHOW ÂM NHẠC GÂY QUỸ"
    posClass: "top-[4%] left-[41.5%] xl:left-[42.5%]",
    tiltClass: "-rotate-1",
    widthClass: "max-w-[185px] xl:max-w-[210px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-a",
    delay: "-2.3s",
    duration: "8.0s",
    tone: "amber",
  },
  {
    posClass: "top-[3.2%] right-[20%] xl:right-[21.5%]",
    tiltClass: "rotate-2",
    widthClass: "max-w-[188px] xl:max-w-[212px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-b",
    delay: "-3.1s",
    duration: "7.8s",
    tone: "rose",
  },
  {
    posClass: "top-[6.8%] right-[2%] xl:right-[3%]",
    tiltClass: "rotate-2",
    widthClass: "max-w-[190px] xl:max-w-[215px]",
    depthClass: "opacity-95",
    floatClass: "wish-float-a",
    delay: "-0.9s",
    duration: "8.9s",
    tone: "amber",
  },
  // 2 bên cánh (6 mảnh so le — thêm 1 mảnh bên trái ô Thời gian & 1 mảnh bên phải chữ TIM)
  {
    posClass: "top-[25%] left-[3.5%] xl:left-[5%]",
    tiltClass: "rotate-2",
    widthClass: "max-w-[185px] xl:max-w-[208px]",
    depthClass: "opacity-90",
    floatClass: "wish-float-b",
    delay: "-2.4s",
    duration: "8.1s",
    tone: "rose",
  },
  {
    // Chỗ trống #2: Bên trái ô Thời gian
    posClass: "top-[47%] left-[16%] xl:left-[17.5%]",
    tiltClass: "-rotate-2",
    widthClass: "max-w-[172px] xl:max-w-[194px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-a",
    delay: "-1.1s",
    duration: "8.7s",
    tone: "amber",
  },
  {
    posClass: "top-[61%] left-[1.5%] xl:left-[2%]",
    tiltClass: "-rotate-1",
    widthClass: "max-w-[182px] xl:max-w-[205px]",
    depthClass: "opacity-95",
    floatClass: "wish-float-b",
    delay: "-4.2s",
    duration: "7.6s",
    tone: "candle",
  },
  {
    posClass: "top-[26%] right-[1.5%] xl:right-[2.5%]",
    tiltClass: "-rotate-2",
    widthClass: "max-w-[184px] xl:max-w-[208px]",
    depthClass: "opacity-95",
    floatClass: "wish-float-a",
    delay: "-1.5s",
    duration: "8.6s",
    tone: "candle",
  },
  {
    // Chỗ trống #3: Bên phải chữ TIM
    posClass: "top-[31%] right-[17.8%] xl:right-[19%]",
    tiltClass: "rotate-2",
    widthClass: "max-w-[174px] xl:max-w-[196px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-b",
    delay: "-3.4s",
    duration: "8.2s",
    tone: "rose",
  },
  {
    posClass: "top-[52%] right-[5%] xl:right-[6.5%]",
    tiltClass: "rotate-1",
    widthClass: "max-w-[184px] xl:max-w-[208px]",
    depthClass: "opacity-90",
    floatClass: "wish-float-a",
    delay: "-3.6s",
    duration: "7.4s",
    tone: "amber",
  },
  // Vòng dưới (4 mảnh so le, né bong bóng Zalo/Messenger ở góc phải dưới)
  {
    posClass: "bottom-[4.5%] left-[2.5%] xl:left-[3.5%]",
    tiltClass: "rotate-1",
    widthClass: "max-w-[195px] xl:max-w-[218px]",
    depthClass: "opacity-95",
    floatClass: "wish-float-b",
    delay: "-2.1s",
    duration: "8.8s",
    tone: "amber",
  },
  {
    posClass: "bottom-[5%] left-[21.5%] xl:left-[23.5%]",
    tiltClass: "-rotate-2",
    widthClass: "max-w-[188px] xl:max-w-[212px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-a",
    delay: "-0.7s",
    duration: "7.9s",
    tone: "rose",
  },
  {
    posClass: "bottom-[4.2%] right-[24.5%] xl:right-[25.5%]",
    tiltClass: "rotate-1",
    widthClass: "max-w-[188px] xl:max-w-[210px]",
    depthClass: "opacity-80",
    floatClass: "wish-float-b",
    delay: "-4.5s",
    duration: "8.3s",
    tone: "candle",
  },
  {
    posClass: "bottom-[12.5%] right-[7%] xl:right-[7.5%]",
    tiltClass: "-rotate-2",
    widthClass: "max-w-[190px] xl:max-w-[215px]",
    depthClass: "opacity-95",
    floatClass: "wish-float-a",
    delay: "-2.9s",
    duration: "7.5s",
    tone: "rose",
  },
];

const TONE_STYLES: Record<NoteTone, string> = {
  amber:
    "bg-gradient-to-br from-amber-300/[0.11] via-amber-500/[0.04] to-white/[0.02] border-amber-200/25 shadow-[0_10px_30px_rgba(245,158,11,0.09)] hover:border-amber-200/60 hover:shadow-[0_14px_36px_rgba(245,158,11,0.22)]",
  candle:
    "bg-gradient-to-br from-[#FFF8EB]/[0.11] via-warm-orange/[0.05] to-white/[0.02] border-warm-cream/20 shadow-[0_10px_30px_rgba(253,251,247,0.06)] hover:border-warm-orange-light/60 hover:shadow-[0_14px_36px_rgba(212,123,74,0.22)]",
  rose:
    "bg-gradient-to-br from-rose-300/[0.10] via-amber-400/[0.04] to-white/[0.02] border-rose-200/20 shadow-[0_10px_30px_rgba(251,113,133,0.08)] hover:border-rose-200/55 hover:shadow-[0_14px_36px_rgba(251,113,133,0.20)]",
};

// Các đốm sáng đom đóm ấm li ti tạo chiều sâu đêm nhạc acoustic
const FIREFLIES = [
  { top: "14%", left: "16%", size: "w-1.5 h-1.5", delay: "0s" },
  { top: "22%", left: "34%", size: "w-1 h-1", delay: "1.2s" },
  { top: "18%", right: "18%", size: "w-1.5 h-1.5", delay: "0.7s" },
  { top: "38%", left: "24%", size: "w-1 h-1", delay: "2.1s" },
  { top: "42%", right: "23%", size: "w-1.5 h-1.5", delay: "1.6s" },
  { top: "68%", left: "19%", size: "w-1 h-1", delay: "0.4s" },
  { top: "74%", right: "19%", size: "w-1.5 h-1.5", delay: "2.6s" },
  { top: "86%", left: "44%", size: "w-1 h-1", delay: "1.9s" },
  { top: "12%", left: "52%", size: "w-1 h-1", delay: "2.9s" },
];

export function usePublicWishes() {
  const [realWishes, setRealWishes] = useState<PublicWishItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/wishes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { wishes: [] }))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.wishes) ? data.wishes : [];
        setRealWishes(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Nếu chưa đủ 12 lời chúc thật, tự động bù bằng lời chúc mở màn của Đọng Band (ưu tiên lời chúc thật lên đầu)
  const displayPool = useMemo(() => {
    if (realWishes.length >= DESKTOP_SLOTS.length) return realWishes;
    return [...realWishes, ...STARTER_WISHES.slice(0, DESKTOP_SLOTS.length - realWishes.length)];
  }, [realWishes]);

  return { realWishes, displayPool, loaded };
}

function WishTypeBadge({ type, dark = false }: { type: PublicWishItem["type"]; dark?: boolean }) {
  if (type === "donation") {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 ${
          dark
            ? "bg-rose-400/20 text-rose-200 border border-rose-300/25"
            : "bg-rose-50 text-rose-700 border border-rose-200"
        }`}
      >
        <Gift size={10} className="shrink-0" /> Gửi quà từ xa
      </span>
    );
  }
  if (type === "band") {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 ${
          dark
            ? "bg-amber-400/20 text-amber-200 border border-amber-300/25"
            : "bg-amber-50 text-amber-800 border border-amber-200"
        }`}
      >
        <Music size={10} className="shrink-0" /> Đọng Band
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 ${
        dark
          ? "bg-warm-orange/25 text-warm-cream border border-warm-orange/35"
          : "bg-warm-cream text-warm-brown border border-warm-sand"
      }`}
    >
      <Ticket size={10} className="shrink-0" /> Khán giả
    </span>
  );
}

function WishSubtleMarker({ type }: { type: PublicWishItem["type"] }) {
  if (type === "donation") {
    return (
      <span className="text-rose-300 text-[10px] leading-none drop-shadow-[0_0_6px_rgba(251,113,133,0.7)]" aria-hidden="true">
        ♥
      </span>
    );
  }
  if (type === "ticket") {
    return (
      <span className="text-warm-orange-light text-[10px] leading-none drop-shadow-[0_0_6px_rgba(245,176,118,0.7)]" aria-hidden="true">
        ♪
      </span>
    );
  }
  return (
    <span className="text-amber-300 text-[10px] leading-none drop-shadow-[0_0_6px_rgba(252,211,77,0.75)]" aria-hidden="true">
      ✦
    </span>
  );
}

/**
 * 12 mảnh lời chúc bay nhẹ phát sáng ấm (Floating Glow Notes) rải vòng tự nhiên xung quanh Hero (Desktop lg+)
 * Không cắt chữ, không lặp badge, bồng bềnh nhẹ nhàng, rê chuột vào là dừng bay & sáng nổi bật
 */
export function HeroDesktopFloatingWishes({ wishes }: { wishes: PublicWishItem[] }) {
  const [pageOffset, setPageOffset] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slotCount = DESKTOP_SLOTS.length;

  useEffect(() => {
    if (wishes.length <= slotCount || isPaused) return;
    const timer = setInterval(() => {
      setPageOffset((prev) => (prev + slotCount) % wishes.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [wishes.length, slotCount, isPaused]);

  const visibleCards = useMemo(() => {
    if (wishes.length === 0) return [];
    const count = Math.min(slotCount, wishes.length);
    const arr: PublicWishItem[] = [];
    for (let i = 0; i < count; i++) {
      arr.push(wishes[(pageOffset + i) % wishes.length]);
    }
    return arr;
  }, [wishes, pageOffset, slotCount]);

  return (
    <div
      className="hidden lg:block pointer-events-none absolute inset-0 z-10 overflow-hidden"
      aria-label="Lời chúc gửi đến Làng Trẻ em SOS Gò Vấp"
    >
      {/* Đốm sáng đom đóm ấm li ti như ánh đèn sân khấu acoustic */}
      {FIREFLIES.map((dot, i) => (
        <span
          key={i}
          className={`firefly-dot absolute rounded-full bg-amber-200/80 shadow-[0_0_10px_2px_rgba(251,191,36,0.55)] ${dot.size}`}
          style={{
            top: dot.top,
            left: dot.left,
            right: dot.right,
            animationDelay: dot.delay,
          }}
        />
      ))}

      {visibleCards.map((item, idx) => {
        const slot = DESKTOP_SLOTS[idx];
        return (
          <div
            key={`${item.id}-${idx}`}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className={`pointer-events-auto absolute ${slot.posClass} ${slot.floatClass} hover:z-30`}
            style={{
              animationDelay: slot.delay,
              animationDuration: slot.duration,
            }}
          >
            <div
              className={`group ${slot.tiltClass} ${slot.widthClass} ${slot.depthClass} ${TONE_STYLES[slot.tone]} px-3.5 py-2.5 xl:px-4 xl:py-3 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:rotate-0 hover:scale-105 hover:opacity-100 hover:bg-[#3A1E17]/95 text-left`}
            >
              <p className="text-warm-cream/95 text-[11px] xl:text-[12px] leading-relaxed italic line-clamp-3 group-hover:line-clamp-none">
                <span className="text-amber-300/80 font-serif not-italic mr-0.5">&ldquo;</span>
                {item.wishMessage}
                <span className="text-amber-300/80 font-serif not-italic ml-0.5">&rdquo;</span>
              </p>
              <div className="mt-1.5 flex items-center justify-end gap-1.5">
                <WishSubtleMarker type={item.type} />
                <span className="text-[10.5px] xl:text-[11px] font-medium text-amber-200/90 tracking-wide">
                  {item.displayName}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Thẻ lời chúc gọn nhẹ cho Mobile/Tablet ngay bên dưới nút Đặt vé ngay (không che chữ Hero)
 */
export function HeroMobileWishTicker({ wishes }: { wishes: PublicWishItem[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (wishes.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % wishes.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [wishes.length]);

  const current = wishes[index % Math.max(1, wishes.length)];
  if (!current) return null;

  return (
    <div className="lg:hidden mt-6 max-w-md mx-auto">
      <div
        key={current.id}
        className="px-4 py-3 rounded-2xl bg-gradient-to-br from-amber-300/[0.11] via-warm-orange/[0.05] to-white/[0.02] border border-amber-200/25 backdrop-blur-md text-left shadow-lg animate-in fade-in duration-500"
      >
        <p className="text-warm-cream/95 text-xs sm:text-sm leading-relaxed italic">
          <span className="text-amber-300/80 font-serif not-italic mr-0.5">&ldquo;</span>
          {current.wishMessage}
          <span className="text-amber-300/80 font-serif not-italic ml-0.5">&rdquo;</span>
        </p>
        <div className="mt-2 flex items-center justify-end gap-1.5">
          <WishSubtleMarker type={current.type} />
          <span className="text-xs font-medium text-amber-200/90 tracking-wide">
            {current.displayName}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Khu vực "Xem tất cả lời chúc" đặt ngay phía trên phần Đặt vé
 */
export function WishesWallSection({
  realWishes,
  displayPool,
  onScrollToTicket,
}: {
  realWishes: PublicWishItem[];
  displayPool: PublicWishItem[];
  onScrollToTicket: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  // Mặc định hiện 8 ô trên laptop/PC (2 hàng × 4 cột) và 10 ô trên màn rộng 2xl (2 hàng × 5 cột) để luôn vuông vắn
  const wallList = displayPool;
  const visibleItems = expanded ? wallList : wallList.slice(0, 10);
  const hasMore = wallList.length > 8;

  return (
    <section
      id="wishes-section"
      className="py-16 sm:py-20 bg-gradient-to-b from-warm-cream to-[#F7EFE4] border-t border-warm-sand/70"
    >
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
        <div className="text-center mb-10 sm:mb-12 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-warm-orange/10 border border-warm-orange/25 text-warm-orange text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} />
            {realWishes.length > 0
              ? `${realWishes.length} lời chúc đã được gửi đi`
              : "Góc gửi yêu thương"}
          </span>
          <h2 className="text-3xl sm:text-4xl font-playfair font-bold text-warm-dark">
            Những lời thương gửi về Làng Trẻ em SOS Gò Vấp
          </h2>
          <p className="text-warm-brown text-sm sm:text-base max-w-2xl mx-auto">
            Mỗi lời chúc bạn để lại khi đặt vé hoặc quyên góp sẽ hiển thị tại đây và được Đọng Band gói ghém gửi tặng tận tay các em nhỏ dịp Tết 2027.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4">
          {visibleItems.map((item, idx) => (
            <div
              key={item.id}
              className={`${
                !expanded && idx >= 8 ? "hidden 2xl:flex" : "flex"
              } bg-white rounded-2xl p-5 border border-warm-sand/80 shadow-sm hover:shadow-md transition-shadow flex-col justify-between gap-3.5`}
            >
              <div className="space-y-2">
                <Heart size={16} className="text-warm-orange/75 fill-warm-orange/15" />
                <p className="text-warm-dark text-sm leading-relaxed italic">
                  &ldquo;{item.wishMessage}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-warm-sand/60">
                <span className="text-xs sm:text-[13px] font-bold text-warm-dark truncate">
                  {item.displayName}
                </span>
                <WishTypeBadge type={item.type} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-warm-sand/40 text-warm-dark font-semibold text-sm border border-warm-sand shadow-sm transition-colors"
            >
              {expanded ? (
                <>
                  Thu gọn bớt <ChevronUp size={16} />
                </>
              ) : (
                <>
                  Xem thêm tất cả {wallList.length} lời chúc <ChevronDown size={16} />
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onScrollToTicket}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-warm-orange hover:bg-warm-brown text-white font-semibold text-sm shadow-md transition-colors"
          >
            <Heart size={15} />
            Gửi lời chúc cùng Đọng Band
          </button>
        </div>
      </div>
    </section>
  );
}
