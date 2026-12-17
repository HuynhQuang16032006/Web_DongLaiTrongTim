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
    wishMessage: "Chúc các em nhỏ Làng SOS Gò Vấp một mùa Tết thật ấm áp, mạnh khỏe và rạng rỡ nụ cười!",
    type: "band",
  },
  {
    id: "starter-2",
    displayName: "BTC Đọng Lại Trong Tim",
    wishMessage: "Gói chuyện năm qua – Mở mùa thương mới. Mong từng giai điệu sẽ gửi thật nhiều yêu thương đến các em.",
    type: "band",
  },
  {
    id: "starter-3",
    displayName: "Huỳnh Quang — Trưởng BTC",
    wishMessage: "Chúc các em năm mới học thật giỏi, bình an và luôn có thật nhiều vòng tay yêu thương bên cạnh.",
    type: "band",
  },
  {
    id: "starter-4",
    displayName: "Ekip Đọng Band",
    wishMessage: "Mỗi tấm vé, mỗi lời chúc của khán giả đều là một phần quà Xuân ngọt ngào gửi về Làng SOS.",
    type: "band",
  },
  {
    id: "starter-5",
    displayName: "Team Âm Nhạc — Đọng",
    wishMessage: "Mong mùa Xuân 2027 sẽ mang đến thật nhiều niềm vui nhỏ bé và những ngày nắng ấm cho các em.",
    type: "band",
  },
  {
    id: "starter-6",
    displayName: "Team Truyền Thông",
    wishMessage: "Cảm ơn những tấm lòng đã chọn lắng nghe và sẻ chia cùng Đọng Band trong đêm nhạc năm nay.",
    type: "band",
  },
  {
    id: "starter-7",
    displayName: "Thành viên Đọng Band",
    wishMessage: "Chúc các em luôn giữ được sự hồn nhiên, ước mơ thật lớn và tự tin bước vào năm mới 2027.",
    type: "band",
  },
  {
    id: "starter-8",
    displayName: "Đọng Band",
    wishMessage: "Hy vọng tiếng đàn acoustic đêm 09/01 sẽ nối dài thêm thật nhiều hơi ấm đến mái nhà SOS Gò Vấp.",
    type: "band",
  },
  {
    id: "starter-9",
    displayName: "Ekip Hậu Cần",
    wishMessage: "Chúc các em một cái Tết đủ đầy bánh mứt, áo mới và thật nhiều tiếng cười giòn tan bên nhau.",
    type: "band",
  },
  {
    id: "starter-10",
    displayName: "BTC Đọng Lại Trong Tim",
    wishMessage: "Một chút sẻ chia hôm nay, đọng lại thành kỷ niệm thật đẹp trong tim của cả người trao lẫn người nhận.",
    type: "band",
  },
  {
    id: "starter-11",
    displayName: "Thành viên Đọng Band",
    wishMessage: "Gửi ngàn cái ôm ấm áp đến các em nhỏ! Chúc năm mới thật nhiều sức khỏe và điều diệu kỳ.",
    type: "band",
  },
  {
    id: "starter-12",
    displayName: "Đọng Band",
    wishMessage: "Mong rằng mỗi mùa Xuân về, các em luôn cảm nhận được tình thương từ cộng đồng luôn ở cạnh bên.",
    type: "band",
  },
];

// 12 vị trí rải vòng tự nhiên xung quanh khối chữ trung tâm (cố tình lệch tầng, lệch góc, né nút chat góc phải dưới)
const DESKTOP_SLOTS = [
  // Vòng trên (4 khung lệch tầng)
  { className: "top-[3.5%] left-[1.5%] xl:left-[2.5%] -rotate-3 opacity-95" },
  { className: "top-[5%] left-[20%] xl:left-[22%] rotate-2 opacity-80" },
  { className: "top-[3%] right-[20.5%] xl:right-[22.5%] -rotate-2 opacity-80" },
  { className: "top-[6.5%] right-[2%] xl:right-[3%] rotate-3 opacity-95" },
  // 2 bên cánh (4 khung so le chiều ngang & chiều cao)
  { className: "top-[27%] left-[5.5%] xl:left-[7.5%] rotate-2 opacity-90" },
  { className: "top-[52%] left-[1.5%] xl:left-[2%] -rotate-2 opacity-95" },
  { className: "top-[29%] right-[1.5%] xl:right-[2.5%] -rotate-2 opacity-95" },
  { className: "top-[50%] right-[7%] xl:right-[8.5%] rotate-2 opacity-90" },
  // Vòng dưới (4 khung so le, khung phải dưới chủ động dịch trái & nâng nhẹ để né bong bóng Zalo/Messenger)
  { className: "bottom-[4.5%] left-[2.5%] xl:left-[3.5%] rotate-1 opacity-95" },
  { className: "bottom-[5%] left-[21%] xl:left-[23%] -rotate-2 opacity-80" },
  { className: "bottom-[4%] right-[24%] xl:right-[25%] rotate-2 opacity-80" },
  { className: "bottom-[12%] right-[7%] xl:right-[7.5%] -rotate-3 opacity-95" },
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

/**
 * 12 khung lời chúc kính mờ rải vòng tự nhiên xung quanh Hero (Desktop lg+)
 * Không cản trở chữ trung tâm hay nút chat, tự xoay vòng mượt khi có >12 lời chúc
 */
export function HeroDesktopFloatingWishes({ wishes }: { wishes: PublicWishItem[] }) {
  const [pageOffset, setPageOffset] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slotCount = DESKTOP_SLOTS.length;

  useEffect(() => {
    if (wishes.length <= slotCount || isPaused) return;
    const timer = setInterval(() => {
      setPageOffset((prev) => (prev + slotCount) % wishes.length);
    }, 8000);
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
      {visibleCards.map((item, idx) => {
        const slot = DESKTOP_SLOTS[idx];
        return (
          <div
            key={`${item.id}-${idx}`}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className={`group pointer-events-auto absolute ${slot.className} w-[178px] xl:w-[198px] 2xl:w-[225px] p-2.5 xl:p-3 rounded-xl xl:rounded-2xl bg-white/[0.07] hover:bg-warm-dark/95 hover:opacity-100 border border-amber-200/20 hover:border-amber-200/55 backdrop-blur-md shadow-xl transition-all duration-300 hover:scale-105 hover:rotate-0 hover:z-30 text-left animate-in fade-in`}
          >
            <p className="text-warm-cream/90 text-[10.5px] xl:text-[11.5px] 2xl:text-xs leading-snug italic line-clamp-2 group-hover:line-clamp-none mb-2">
              &ldquo;{item.wishMessage}&rdquo;
            </p>
            <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-white/10">
              <span className="text-[10px] xl:text-[11px] font-semibold text-amber-200 truncate">
                — {item.displayName}
              </span>
              <WishTypeBadge type={item.type} dark />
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
    <div className="lg:hidden mt-8 max-w-md mx-auto">
      <div
        key={current.id}
        className="p-4 rounded-2xl bg-white/[0.08] border border-amber-200/20 backdrop-blur-md text-left shadow-lg animate-in fade-in duration-500"
      >
        <p className="text-warm-cream/90 text-xs sm:text-sm leading-relaxed italic mb-2.5">
          &ldquo;{current.wishMessage}&rdquo;
        </p>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <span className="text-xs font-semibold text-amber-200 truncate">
            — {current.displayName}
          </span>
          <WishTypeBadge type={current.type} dark />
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

  // Luôn hiển thị đầy đặn ít nhất 6 lời chúc (ưu tiên lời chúc thật lên đầu, bù bằng lời chúc mở màn của Đọng Band)
  const wallList = displayPool;
  const visibleItems = expanded ? wallList : wallList.slice(0, 6);
  const hasMore = wallList.length > 6;

  return (
    <section
      id="wishes-section"
      className="py-20 bg-gradient-to-b from-warm-cream to-[#F7EFE4] border-t border-warm-sand/70"
    >
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12 space-y-3">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 border border-warm-sand/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <Heart size={18} className="text-warm-orange/70 fill-warm-orange/15" />
                <p className="text-warm-dark text-sm sm:text-[15px] leading-relaxed italic">
                  &ldquo;{item.wishMessage}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-warm-sand/60">
                <span className="text-xs sm:text-sm font-bold text-warm-dark truncate">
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
