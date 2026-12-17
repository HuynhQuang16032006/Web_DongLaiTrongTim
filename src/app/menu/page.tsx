"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import axios from "axios";
import {
  Coffee,
  Plus,
  Minus,
  CheckCircle2,
  ArrowRight,
  Ticket,
  Loader2,
  Home,
  Clock,
  ClipboardCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import VietnameseQrScanner from "@/components/VietnameseQrScanner";

// Menu đồ uống áp dụng tại Nhà hàng Hoa Viên Đệ Nhất
const MENU_ITEMS = [
  // Cà phê
  { id: 1, name: "Cà phê đen nóng", category: "Cà phê" },
  { id: 2, name: "Cà phê đen đá", category: "Cà phê" },
  { id: 3, name: "Cà phê sữa nóng", category: "Cà phê" },
  { id: 4, name: "Cà phê sữa đá", category: "Cà phê" },

  // Trà & Sữa
  { id: 5, name: "Trà Lipton", category: "Trà & Sữa" },
  { id: 6, name: "Trà bông cúc", category: "Trà & Sữa" },
  { id: 7, name: "Trà Ô long", category: "Trà & Sữa" },
  { id: 8, name: "Sữa tươi", category: "Trà & Sữa" },

  // Nước ép trái cây
  { id: 9, name: "Nước ép ổi", category: "Nước ép trái cây" },
  { id: 10, name: "Nước ép thơm", category: "Nước ép trái cây" },
  { id: 11, name: "Nước ép dưa hấu", category: "Nước ép trái cây" },
  { id: 12, name: "Nước ép cà chua", category: "Nước ép trái cây" },
  { id: 13, name: "Nước ép cà rốt", category: "Nước ép trái cây" },

  // Nước giải khát & Nước suối
  { id: 14, name: "Pepsi (lon)", category: "Nước giải khát & Nước suối" },
  { id: 15, name: "Soda Water (lon)", category: "Nước giải khát & Nước suối" },
  { id: 16, name: "Red Bull (lon)", category: "Nước giải khát & Nước suối" },
  { id: 17, name: "Nước suối 500ml", category: "Nước giải khát & Nước suối" },

  // Bia (chỉ phục vụ khách từ đủ 18 tuổi)
  { id: 18, name: "Bia Heineken Xanh (lon)", category: "Bia (Từ đủ 18 tuổi)" },
  { id: 19, name: "Bia Heineken Bạc (lon)", category: "Bia (Từ đủ 18 tuổi)" },
  { id: 20, name: "Bia Tiger (lon)", category: "Bia (Từ đủ 18 tuổi)" },
];

interface CustomerDrinkOrder {
  id: string;
  tableNumber: string;
  status: string;
  items: { name: string; quantity: number; note?: string }[];
  createdAt: string;
  orderedAt?: string | null;
  deliveredAt?: string | null;
}

interface TicketDrinkInfo {
  customerName: string;
  availableFree: number;
  ticketQuantity: number;
  checkedInCount: number;
  claimedDrinks: number;
  drinkOrders?: CustomerDrinkOrder[];
}

function formatTime(iso?: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DrinkOrderTracker({ orders }: { orders: CustomerDrinkOrder[] }) {
  if (!orders || orders.length === 0) return null;

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand space-y-4 text-left">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="font-bold text-warm-dark text-sm sm:text-base flex items-center gap-2">
          <Clock size={16} className="text-warm-orange" />
          Tiến độ đơn nước của bạn
        </h3>
        <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-medium">
          Tự cập nhật mỗi 5 giây
        </span>
      </div>

      <div className="space-y-4">
        {orders.map((fo) => {
          const step = fo.status === "DELIVERED" ? 3 : fo.status === "ORDERED" ? 2 : 1;

          return (
            <div
              key={fo.id}
              className={`p-4 rounded-xl border space-y-3 ${
                step === 3
                  ? "bg-emerald-50/50 border-emerald-200"
                  : step === 2
                  ? "bg-sky-50/50 border-sky-200"
                  : "bg-warm-cream/60 border-warm-sand"
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-bold text-warm-dark text-sm">Bàn {fo.tableNumber}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    step === 3
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : step === 2
                      ? "bg-sky-100 text-sky-900 border-sky-200"
                      : "bg-amber-100 text-amber-900 border-amber-200"
                  }`}
                >
                  {step === 3 ? (
                    <>
                      <CheckCircle2 size={12} /> Đã giao tới bàn
                    </>
                  ) : step === 2 ? (
                    <>
                      <Truck size={12} /> Staff đã order nhà hàng
                    </>
                  ) : (
                    <>
                      <Clock size={12} /> Đã gửi đơn — Chờ xác nhận
                    </>
                  )}
                </span>
              </div>

              {/* Thanh 3 giai đoạn trực quan */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <div className="space-y-1">
                  <div className="h-1.5 rounded-full bg-warm-orange" />
                  <p className="text-[10px] sm:text-[11px] font-semibold text-warm-dark flex items-center gap-1">
                    <Clock size={10} className="shrink-0 text-warm-orange" />
                    1. Đã gửi
                  </p>
                  <p className="text-[10px] text-warm-brown">{formatTime(fo.createdAt)}</p>
                </div>

                <div className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      step >= 2 ? "bg-sky-500" : "bg-warm-sand"
                    }`}
                  />
                  <p
                    className={`text-[10px] sm:text-[11px] flex items-center gap-1 ${
                      step >= 2 ? "font-semibold text-sky-900" : "text-warm-brown/60"
                    }`}
                  >
                    <ClipboardCheck size={10} className="shrink-0" />
                    2. Đã order bếp
                  </p>
                  <p className="text-[10px] text-warm-brown">
                    {fo.orderedAt ? formatTime(fo.orderedAt) : step >= 2 ? "Đã báo" : "Đang chờ"}
                  </p>
                </div>

                <div className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      step >= 3 ? "bg-emerald-500" : "bg-warm-sand"
                    }`}
                  />
                  <p
                    className={`text-[10px] sm:text-[11px] flex items-center gap-1 ${
                      step >= 3 ? "font-semibold text-emerald-800" : "text-warm-brown/60"
                    }`}
                  >
                    <CheckCircle2 size={10} className="shrink-0" />
                    3. Đã giao
                  </p>
                  <p className="text-[10px] text-warm-brown">
                    {fo.deliveredAt ? formatTime(fo.deliveredAt) : "Chờ bưng ra"}
                  </p>
                </div>
              </div>

              {/* Danh sách món trong đơn */}
              <ul className="pt-2 border-t border-warm-sand/60 space-y-1 text-xs text-warm-dark">
                {fo.items.map((it, i) => (
                  <li key={i} className="flex items-start justify-between gap-2">
                    <span>
                      {it.name}
                      {it.note && <span className="text-warm-brown italic"> ({it.note})</span>}
                    </span>
                    <span className="font-bold text-warm-orange shrink-0">x{it.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MenuPage() {
  const [orderCode, setOrderCode] = useState("");
  const [ticketInfo, setTicketInfo] = useState<TicketDrinkInfo | null>(null);

  const [tableNumber, setTableNumber] = useState("");
  const [tableFromQr, setTableFromQr] = useState(false);
  const [cart, setCart] = useState<{ id: number; quantity: number; note: string }[]>([]);

  const [loadingCode, setLoadingCode] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [success, setSuccess] = useState<{ tableNumber: string } | null>(null);

  useEffect(() => {
    const savedCode = localStorage.getItem("orderCode");
    if (savedCode) {
      setOrderCode(savedCode);
    }

    // Tự động điền số bàn khi khách quét mã QR gắn trên bàn (VD: /menu?table=A1)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tableParam = params.get("table");
      if (tableParam && tableParam.trim().length > 0) {
        const cleaned = tableParam.trim().replace(/^bàn\s+/i, "").toUpperCase();
        setTableNumber(cleaned);
        setTableFromQr(true);
      }
    }
  }, []);

  const refreshTicketSilently = useCallback(async (codeToRefresh: string) => {
    if (!codeToRefresh) return;
    try {
      const res = await axios.get(
        `/api/orders/food?code=${encodeURIComponent(codeToRefresh)}&t=${Date.now()}`
      );
      setTicketInfo(res.data);
    } catch {
      // Bỏ qua lỗi mạng thoáng qua khi đồng bộ nền
    }
  }, []);

  // Tự động cập nhật trạng thái 3 bước mỗi 5 giây khi còn đơn nước chưa giao xong
  useEffect(() => {
    const cleanCode = orderCode.trim().toUpperCase();
    const activeDrinkOrders = ticketInfo?.drinkOrders || [];
    const hasInProgress = activeDrinkOrders.some(
      (fo) => fo.status === "PENDING" || fo.status === "ORDERED"
    );

    if (!cleanCode || !ticketInfo || !hasInProgress) return;

    const timer = setInterval(() => {
      refreshTicketSilently(cleanCode);
    }, 5000);

    return () => clearInterval(timer);
  }, [orderCode, ticketInfo, refreshTicketSilently]);

  const checkTicketCode = async (scannedCode?: string) => {
    const raw = (scannedCode || orderCode).trim();
    if (!raw) return;
    const match = raw.match(/DLTT[a-zA-Z0-9]{6}/i);
    const codeToSearch = (match ? match[0] : raw).toUpperCase();
    setOrderCode(codeToSearch);
    setLoadingCode(true);
    try {
      const res = await axios.get(
        `/api/orders/food?code=${encodeURIComponent(codeToSearch)}&t=${Date.now()}`
      );
      setTicketInfo(res.data);
      localStorage.setItem("orderCode", codeToSearch);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Mã vé không hợp lệ");
      setTicketInfo(null);
    } finally {
      setLoadingCode(false);
    }
  };

  const currentTotalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleQuantity = (id: number, delta: number) => {
    if (!ticketInfo) return;

    if (delta > 0 && currentTotalQty >= ticketInfo.availableFree) {
      toast.error(`Bạn chỉ được chọn tối đa ${ticketInfo.availableFree} phần nước theo vé của mình.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        const newQ = Math.max(0, existing.quantity + delta);
        if (newQ === 0) return prev.filter((item) => item.id !== id);
        return prev.map((item) => (item.id === id ? { ...item, quantity: newQ } : item));
      }
      if (delta > 0) return [...prev, { id, quantity: 1, note: "" }];
      return prev;
    });
  };

  const handleNote = (id: number, note: string) => {
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, note } : item)));
  };

  const getQuantity = (id: number) => cart.find((i) => i.id === id)?.quantity || 0;
  const getNote = (id: number) => cart.find((i) => i.id === id)?.note || "";

  const handleSubmit = async () => {
    if (!orderCode || !tableNumber || cart.length === 0) {
      toast.error("Vui lòng điền đủ số bàn và chọn ít nhất 1 món.");
      return;
    }
    setLoadingSubmit(true);

    const itemsDetail = cart.map((item) => {
      const p = MENU_ITEMS.find((m) => m.id === item.id);
      return { id: item.id, name: p?.name, quantity: item.quantity, category: p?.category, note: item.note };
    });

    const cleanedTable = tableNumber.trim().replace(/^bàn\s+/i, "");

    try {
      await axios.post("/api/orders/food", {
        orderCode: orderCode.toUpperCase(),
        tableNumber: cleanedTable,
        items: itemsDetail,
      });
      await refreshTicketSilently(orderCode.toUpperCase());
      setCart([]);
      setSuccess({ tableNumber: cleanedTable });
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi đặt món. Vui lòng thử lại.");
    } finally {
      setLoadingSubmit(false);
    }
  };

  // Gom nhóm menu theo category
  const categories = Array.from(new Set(MENU_ITEMS.map((item) => item.category)));

  if (success) {
    return (
      <div className="min-h-screen bg-warm-cream flex items-center justify-center p-4 sm:p-6 text-center">
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl max-w-lg w-full space-y-6 animate-in zoom-in">
          <div>
            <CheckCircle2 size={58} className="mx-auto text-green-500 mb-4" />
            <h2 className="text-3xl font-playfair font-bold text-warm-dark mb-2">
              Gọi nước thành công!
            </h2>
            <p className="text-warm-brown text-sm sm:text-base">
              Yêu cầu của bạn ở <strong>Bàn {success.tableNumber}</strong> đã được gửi đến đội ngũ Staff.
              Bạn có thể theo dõi tiến độ pha chế &amp; giao nước trực tiếp bên dưới!
            </p>
          </div>

          {ticketInfo?.drinkOrders && ticketInfo.drinkOrders.length > 0 && (
            <DrinkOrderTracker orders={ticketInfo.drinkOrders} />
          )}

          <div className="space-y-3 pt-2">
            {ticketInfo && ticketInfo.availableFree > 0 && (
              <button
                type="button"
                onClick={() => setSuccess(null)}
                className="px-6 py-3.5 bg-warm-orange hover:bg-warm-brown text-white rounded-full font-semibold w-full transition-colors flex items-center justify-center gap-2 shadow-md"
              >
                <Coffee size={18} /> Chọn tiếp {ticketInfo.availableFree} phần nước còn lại
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSuccess(null);
                setCart([]);
                setTicketInfo(null);
                setOrderCode("");
              }}
              className="px-6 py-3.5 bg-warm-dark hover:bg-black text-white rounded-full font-semibold w-full transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <Ticket size={18} /> Gọi thêm cho mã vé khác
            </button>
            <Link
              href="/"
              className="px-6 py-3 bg-warm-cream hover:bg-warm-sand text-warm-dark border border-warm-sand rounded-full font-medium w-full transition-colors flex items-center justify-center gap-2"
            >
              <Home size={18} /> Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-cream pb-32">
      {/* Header */}
      <div className="bg-warm-dark text-white p-6 sticky top-0 z-10 shadow-md">
        <h1 className="text-2xl font-playfair font-bold text-center flex items-center justify-center gap-2">
          <Coffee className="text-warm-orange" /> Menu Đồ Uống
        </h1>
      </div>

      <div className="max-w-xl mx-auto p-4 space-y-6 mt-4">
        {/* Xác thực vé */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand space-y-4">
          {!ticketInfo ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-warm-dark mb-1">
                  Xác nhận mã vé để chọn nước miễn phí
                </h2>
                <p className="text-xs sm:text-sm text-warm-brown">
                  Chọn ảnh vé đã lưu trong Album ảnh của bạn, quét mã QR bằng Camera hoặc nhập mã vé bên dưới.
                </p>
              </div>

              <VietnameseQrScanner
                mode="album-first"
                onScanSuccess={(decodedText) => checkTicketCode(decodedText)}
              />

              <div className="flex items-center gap-3 pt-1">
                <div className="h-px bg-warm-sand flex-1" />
                <span className="text-xs text-warm-brown font-medium">Hoặc nhập mã thủ công</span>
                <div className="h-px bg-warm-sand flex-1" />
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Nhập mã vé (VD: DLTT...)"
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-warm-sand uppercase focus:border-warm-orange outline-none font-mono text-base sm:text-sm"
                  onKeyDown={(e) => e.key === "Enter" && checkTicketCode()}
                />
                <button
                  type="button"
                  onClick={() => checkTicketCode()}
                  disabled={loadingCode || !orderCode}
                  className="px-6 py-3 bg-warm-dark text-white rounded-xl hover:bg-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shrink-0 whitespace-nowrap font-medium"
                >
                  {loadingCode ? <Loader2 size={18} className="animate-spin" /> : <Ticket size={18} />}
                  Tiếp tục
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center bg-warm-cream/30 p-4 rounded-xl border border-warm-orange/20">
              <div>
                <p className="text-sm text-warm-brown">
                  Mã vé: <strong className="text-warm-dark">{orderCode.toUpperCase()}</strong>
                </p>
                <p className="font-bold text-warm-dark mt-1">Xin chào, {ticketInfo.customerName}</p>
                {ticketInfo.availableFree > 0 ? (
                  <p className="text-sm text-green-600 mt-2 font-medium flex items-center gap-1">
                    <CheckCircle2 size={14} /> Bạn được chọn{" "}
                    <strong className="text-lg">{ticketInfo.availableFree}</strong> phần nước
                  </p>
                ) : ticketInfo.ticketQuantity > ticketInfo.checkedInCount ? (
                  <p className="text-sm text-red-500 mt-2 font-medium">
                    Vui lòng ra quầy checkin trước khi gọi món (còn{" "}
                    {ticketInfo.ticketQuantity - ticketInfo.checkedInCount} vé chưa checkin).
                  </p>
                ) : (
                  <p className="text-sm text-warm-orange mt-2 font-medium">
                    Bạn đã gọi đủ số lượng nước của vé.
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setTicketInfo(null);
                  setCart([]);
                  setOrderCode("");
                  localStorage.removeItem("orderCode");
                }}
                className="text-xs text-warm-brown underline hover:text-warm-dark whitespace-nowrap ml-2"
              >
                Đổi mã vé
              </button>
            </div>
          )}
        </div>

        {/* Tiến độ đơn nước đã gọi (tự cập nhật 3 giai đoạn) */}
        {ticketInfo?.drinkOrders && ticketInfo.drinkOrders.length > 0 && (
          <DrinkOrderTracker orders={ticketInfo.drinkOrders} />
        )}

        {/* Menu (Chỉ hiện khi đã xác nhận vé và còn suất nước) */}
        {ticketInfo && ticketInfo.availableFree > 0 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand">
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <label className="block text-sm font-medium text-warm-dark">
                  Bạn đang ngồi ở bàn nào?
                </label>
                {tableFromQr && tableNumber && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 size={12} /> Đã tự điền từ QR: Bàn {tableNumber}
                  </span>
                )}
              </div>
              <input
                type="text"
                placeholder="VD: A1, B5..."
                value={tableNumber}
                onChange={(e) => {
                  setTableNumber(e.target.value);
                  setTableFromQr(false);
                }}
                className="w-full px-4 py-3 rounded-xl border border-warm-sand focus:border-warm-orange outline-none font-semibold text-warm-dark"
              />
            </div>

            <div className="space-y-6">
              <div className="text-center">
                <h3 className="font-playfair font-bold text-warm-dark text-3xl">
                  Menu Nhà hàng Hoa Viên Đệ Nhất
                </h3>
                <p className="text-sm text-warm-brown italic mt-1">
                  * Vui lòng chọn nước tương ứng với số lượng vé
                </p>
              </div>

              {categories.map((category) => (
                <div key={category} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-px bg-warm-orange/30 flex-1" />
                    <h4 className="font-bold text-warm-orange text-lg uppercase tracking-wider">
                      {category}
                    </h4>
                    <div className="h-px bg-warm-orange/30 flex-1" />
                  </div>

                  {category.startsWith("Bia") && (
                    <p className="text-xs text-center text-amber-800 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-1.5">
                      * Đồ uống có cồn chỉ phục vụ khán giả từ đủ 18 tuổi trở lên.
                    </p>
                  )}

                  {MENU_ITEMS.filter((i) => i.category === category).map((item) => (
                    <div
                      key={item.id}
                      className="bg-white p-4 rounded-2xl shadow-sm border border-warm-sand flex flex-col gap-3 transition-all hover:border-warm-orange/50"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1 pr-4">
                          <p className="font-bold text-warm-dark">{item.name}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            onClick={() => handleQuantity(item.id, -1)}
                            className="w-8 h-8 rounded-full bg-warm-cream flex items-center justify-center text-warm-dark hover:bg-warm-sand transition-colors"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="w-4 text-center font-bold text-lg">
                            {getQuantity(item.id)}
                          </span>
                          <button
                            onClick={() => handleQuantity(item.id, 1)}
                            disabled={currentTotalQty >= ticketInfo.availableFree}
                            className="w-8 h-8 rounded-full bg-warm-orange flex items-center justify-center text-white hover:bg-warm-brown transition-colors disabled:opacity-30 disabled:hover:bg-warm-orange"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>

                      {getQuantity(item.id) > 0 && (
                        <input
                          type="text"
                          placeholder="Ghi chú (ít đá, không đường, nóng/lạnh...)"
                          value={getNote(item.id)}
                          onChange={(e) => handleNote(item.id, e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-warm-cream/30 border border-warm-sand rounded-lg focus:outline-none focus:border-warm-orange text-warm-dark"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cart bottom bar */}
      {ticketInfo && currentTotalQty > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-warm-sand p-4 shadow-[0_-20px_40px_rgba(0,0,0,0.08)] z-20 animate-in slide-in-from-bottom-full">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm text-warm-dark font-medium">
                Đã chọn: <strong className="text-warm-orange text-lg">{currentTotalQty} / {ticketInfo.availableFree}</strong> phần
              </p>
            </div>
            <button
              onClick={handleSubmit}
              disabled={loadingSubmit}
              className="px-6 py-4 bg-warm-dark text-white rounded-full font-bold flex items-center gap-2 hover:bg-black transition-transform active:scale-95 disabled:opacity-50 whitespace-nowrap shadow-lg"
            >
              {loadingSubmit ? <Loader2 size={20} className="animate-spin" /> : "Xác nhận gọi nước"}{" "}
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
