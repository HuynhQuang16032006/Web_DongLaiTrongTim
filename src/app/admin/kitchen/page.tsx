"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import {
  Coffee,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Utensils,
  Clock,
  Volume2,
  VolumeX,
  History,
  RotateCcw,
  XCircle,
  ClipboardCheck,
  Truck,
  BarChart2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { toast } from "sonner";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import { playNewOrderBell, playSuccessBeep } from "@/lib/sound";

interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
}

type KitchenTab = "PENDING" | "ORDERED" | "DELIVERED";

function formatShortTime(value?: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function KitchenDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [orderedOrders, setOrderedOrders] = useState<any[]>([]);
  const [deliveredOrders, setDeliveredOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<KitchenTab>("PENDING");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const knownPendingIdsRef = useRef<Set<string> | null>(null);
  const fetchingRef = useRef(false);
  const soundEnabledRef = useRef(true);
  soundEnabledRef.current = soundEnabled;

  const router = useRouter();

  const fetchOrders = useCallback(async (force = false) => {
    if (!force && fetchingRef.current) return;
    fetchingRef.current = true;
    try {
      const res = await axios.get(`/api/admin/kitchen?t=${Date.now()}`);
      const nextPending: any[] = res.data.orders || [];
      const nextOrdered: any[] = res.data.orderedOrders || [];
      const nextDelivered: any[] = res.data.deliveredOrders || [];

      // Phát chuông báo nhẹ nếu có đơn gọi nước mới đổ về (không phát ở lần tải trang đầu tiên)
      if (knownPendingIdsRef.current !== null) {
        const newlyArrived = nextPending.filter((o) => !knownPendingIdsRef.current!.has(o.id));
        if (newlyArrived.length > 0) {
          if (soundEnabledRef.current) {
            playNewOrderBell();
          }
          const tableList = newlyArrived.map((o) => `Bàn ${o.tableNumber}`).join(", ");
          toast.info(`Có ${newlyArrived.length} đơn nước mới (${tableList})!`);
        }
      }
      knownPendingIdsRef.current = new Set(nextPending.map((o) => o.id));

      setOrders(nextPending);
      setOrderedOrders(nextOrdered);
      setDeliveredOrders(nextDelivered);
      if (res.data.currentAdmin) setCurrentAdmin(res.data.currentAdmin);
    } catch (e: any) {
      if (e.response?.status === 401) router.push("/admin");
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders(true);
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchOrders(false);
    }, 4000);

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchOrders(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchOrders]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const advanceStage = async (id: string, stage: "ORDERED" | "DELIVERED") => {
    setSubmittingId(id);
    try {
      const res = await axios.post("/api/admin/kitchen", { id, stage });
      playSuccessBeep();
      if (stage === "ORDERED") {
        toast.success(
          `${res.data.orderedByName || "Staff"} đã xác nhận order nước với nhà hàng!`
        );
      } else {
        toast.success(
          `${res.data.deliveredByName || "Staff"} đã xác nhận giao nước tận bàn!`
        );
      }
      fetchOrders(true);
    } catch (e: any) {
      if (e.response?.status === 409) {
        toast.warning(e.response.data?.message || "Đơn này đã được staff khác cập nhật!");
        fetchOrders(true);
      } else if (e.response?.status === 401) {
        router.push("/admin");
      } else {
        toast.error(e.response?.data?.message || "Lỗi cập nhật!");
      }
    } finally {
      setSubmittingId(null);
    }
  };

  const handleKitchenAction = async (
    id: string,
    tableNumber: string,
    action: "UNDO_ORDERED" | "UNDO_DELIVERED" | "CANCEL"
  ) => {
    const confirmText =
      action === "UNDO_ORDERED"
        ? `Hoàn tác đơn của Bàn ${tableNumber} quay lại mục "Chờ order nhà hàng"?`
        : action === "UNDO_DELIVERED"
        ? `Hoàn tác đơn của Bàn ${tableNumber} quay lại mục "Đã order / Chờ giao"?`
        : `Hủy đơn nước của Bàn ${tableNumber}? Số ly trong đơn này sẽ được hoàn lại để khách chọn món mới.`;
    if (!confirm(confirmText)) return;

    setSubmittingId(id);
    try {
      const res = await axios.patch("/api/admin/kitchen", { id, action });
      toast.success(res.data.message || "Đã cập nhật đơn nước!");
      fetchOrders(true);
    } catch (e: any) {
      if (e.response?.status === 401) {
        router.push("/admin");
      } else {
        toast.error(e.response?.data?.message || "Không thể cập nhật đơn nước!");
        fetchOrders(true);
      }
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-cream">
        <Loader2 className="animate-spin text-warm-orange w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-cream p-4 sm:p-6 pb-20">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/dashboard"
              className="p-2 bg-white rounded-full shadow-sm text-warm-dark hover:bg-warm-sand"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-3xl font-playfair font-bold text-warm-dark">Quầy Bar / Bếp</h1>
              <p className="text-warm-brown text-sm">
                {currentAdmin
                  ? `Đang thao tác: ${currentAdmin.displayName} • Quy trình 3 bước • Tự động đồng bộ mỗi 3 giây`
                  : "Quản lý gọi món tại bàn theo quy trình 3 bước"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playNewOrderBell();
              }}
              className={`px-4 py-2 rounded-full border flex items-center gap-2 text-sm font-medium transition-colors ${
                soundEnabled
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                  : "bg-white border-warm-sand text-warm-brown hover:bg-warm-sand/30"
              }`}
              title="Bật hoặc tắt chuông báo khi có đơn nước mới"
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {soundEnabled ? "Chuông báo: Bật" : "Chuông báo: Tắt"}
            </button>

            <Link
              href="/admin/food-stats"
              className="bg-white hover:bg-purple-50 px-4 py-2 rounded-full border border-purple-200 flex items-center gap-2 font-medium text-purple-700 text-sm transition-colors"
            >
              <BarChart2 size={16} /> Thống kê món
            </Link>
          </div>
        </div>

        {/* Tabs 3 giai đoạn: 1. Chờ order nhà hàng -> 2. Đã order / Chờ giao -> 3. Đã giao xong */}
        <div className="flex items-center gap-2 border-b border-warm-sand pb-3 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab("PENDING")}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === "PENDING"
                ? "bg-warm-orange text-white shadow-sm"
                : "bg-white text-warm-dark border border-warm-sand hover:bg-warm-sand/30"
            }`}
          >
            <Utensils size={16} />
            1. Chờ order nhà hàng
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "PENDING"
                  ? "bg-white/20 text-white"
                  : orders.length > 0
                  ? "bg-warm-orange/15 text-warm-orange font-bold"
                  : "bg-warm-cream text-warm-brown"
              }`}
            >
              {orders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ORDERED")}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === "ORDERED"
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-white text-warm-dark border border-warm-sand hover:bg-warm-sand/30"
            }`}
          >
            <Truck size={16} />
            2. Đã order / Chờ giao
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "ORDERED"
                  ? "bg-white/20 text-white"
                  : orderedOrders.length > 0
                  ? "bg-sky-100 text-sky-800 font-bold"
                  : "bg-warm-cream text-warm-brown"
              }`}
            >
              {orderedOrders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("DELIVERED")}
            className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === "DELIVERED"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-white text-warm-dark border border-warm-sand hover:bg-warm-sand/30"
            }`}
          >
            <History size={16} />
            3. Đã giao xong
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "DELIVERED" ? "bg-white/20 text-white" : "bg-warm-cream text-warm-brown"
              }`}
            >
              {deliveredOrders.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Chờ order nhà hàng (Khách mới gửi) */}
        {activeTab === "PENDING" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map((order) => {
              const items = JSON.parse(order.items);
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl shadow-sm border border-warm-sand overflow-hidden flex flex-col"
                >
                  <div className="bg-warm-dark text-white p-4 flex justify-between items-center gap-2">
                    <div>
                      <h3 className="font-bold text-lg">Bàn {order.tableNumber}</h3>
                      {order.order?.customerName && (
                        <p className="text-xs text-warm-cream/80">{order.order.customerName}</p>
                      )}
                    </div>
                    <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full text-white/90 font-mono shrink-0">
                      {order.orderCode}
                    </span>
                  </div>

                  <div className="p-4 flex-1">
                    <p className="text-sm text-warm-brown mb-4 flex items-center gap-1 flex-wrap">
                      <Clock size={14} />
                      {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true, locale: vi })}
                      <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-900 rounded text-xs font-semibold">
                        Chờ báo nhà hàng
                      </span>
                    </p>

                    <ul className="space-y-3 mb-6">
                      {items.map((item: any, idx: number) => (
                        <li
                          key={idx}
                          className="flex flex-col pb-2 border-b border-warm-sand/50 last:border-0"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-warm-dark">{item.name}</span>
                            <span className="font-bold text-warm-orange">x{item.quantity}</span>
                          </div>
                          {item.note && (
                            <span className="text-xs text-warm-brown mt-1 bg-warm-sand/20 px-2 py-1 rounded inline-block w-fit">
                              Ghi chú: <span className="italic">{item.note}</span>
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 pt-0 flex items-center gap-2">
                    <button
                      onClick={() => advanceStage(order.id, "ORDERED")}
                      disabled={submittingId === order.id}
                      className="flex-1 py-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {submittingId === order.id ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <ClipboardCheck size={18} />
                      )}
                      Đã order nhà hàng
                    </button>
                    <button
                      type="button"
                      onClick={() => handleKitchenAction(order.id, order.tableNumber, "CANCEL")}
                      disabled={submittingId === order.id}
                      className="px-3.5 py-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 text-sm disabled:opacity-60"
                      title="Hủy đơn và hoàn lại suất ly cho khách"
                    >
                      <XCircle size={17} /> Hủy
                    </button>
                  </div>
                </div>
              );
            })}

            {orders.length === 0 && (
              <div className="col-span-full py-20 text-center text-warm-brown flex flex-col items-center justify-center">
                <Coffee size={48} className="text-warm-sand mb-4" />
                <p className="text-xl font-medium">Chưa có đơn mới nào cần báo nhà hàng</p>
                <p className="text-sm">
                  Khi khách gọi nước từ bàn, đơn mới sẽ đổ vào đây kèm chuông báo.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Đã order nhà hàng / Chờ giao tận bàn */}
        {activeTab === "ORDERED" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orderedOrders.map((order) => {
              const items = JSON.parse(order.items);
              const orderedTime = order.orderedAt || order.updatedAt;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl shadow-sm border border-sky-200 overflow-hidden flex flex-col"
                >
                  <div className="bg-sky-700 text-white p-4 flex justify-between items-center gap-2">
                    <div>
                      <h3 className="font-bold text-lg">Bàn {order.tableNumber}</h3>
                      {order.order?.customerName && (
                        <p className="text-xs text-sky-100">{order.order.customerName}</p>
                      )}
                    </div>
                    <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full text-white font-mono shrink-0">
                      {order.orderCode}
                    </span>
                  </div>

                  <div className="p-4 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-900 border border-sky-200">
                        <ClipboardCheck size={13} />
                        {order.orderedByName
                          ? `Order bởi: ${order.orderedByName}`
                          : "Đã order nhà hàng"}
                      </span>
                      <span className="text-xs text-warm-brown flex items-center gap-1">
                        <Clock size={12} />
                        {formatShortTime(orderedTime)}
                      </span>
                    </div>

                    <ul className="space-y-3 mb-6">
                      {items.map((item: any, idx: number) => (
                        <li
                          key={idx}
                          className="flex flex-col pb-2 border-b border-warm-sand/50 last:border-0"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-warm-dark">{item.name}</span>
                            <span className="font-bold text-sky-700">x{item.quantity}</span>
                          </div>
                          {item.note && (
                            <span className="text-xs text-warm-brown mt-1 bg-warm-sand/20 px-2 py-1 rounded inline-block w-fit">
                              Ghi chú: <span className="italic">{item.note}</span>
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 pt-0 space-y-2">
                    <button
                      onClick={() => advanceStage(order.id, "DELIVERED")}
                      disabled={submittingId === order.id}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {submittingId === order.id ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={18} />
                      )}
                      Đã giao xong cho khách
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleKitchenAction(order.id, order.tableNumber, "UNDO_ORDERED")
                        }
                        disabled={submittingId === order.id}
                        className="flex-1 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 text-xs disabled:opacity-60"
                      >
                        <RotateCcw size={14} /> Hoàn tác về chờ order
                      </button>
                      <button
                        type="button"
                        onClick={() => handleKitchenAction(order.id, order.tableNumber, "CANCEL")}
                        disabled={submittingId === order.id}
                        className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-medium rounded-xl transition-colors flex items-center justify-center gap-1 text-xs disabled:opacity-60"
                        title="Hủy đơn (ví dụ nhà hàng hết món) và hoàn lại suất ly cho khách"
                      >
                        <XCircle size={14} /> Hủy
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {orderedOrders.length === 0 && (
              <div className="col-span-full py-20 text-center text-warm-brown flex flex-col items-center justify-center">
                <Truck size={48} className="text-warm-sand mb-4" />
                <p className="text-xl font-medium">Chưa có đơn nào đang chờ giao</p>
                <p className="text-sm">
                  Sau khi báo món với nhà hàng và bấm &quot;Đã order nhà hàng&quot;, đơn sẽ chuyển qua đây chờ bưng ra bàn.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Lịch sử đã giao */}
        {activeTab === "DELIVERED" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deliveredOrders.map((order) => {
              const items = JSON.parse(order.items);
              const deliveredTime = order.deliveredAt || order.updatedAt;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl shadow-sm border border-emerald-200 overflow-hidden flex flex-col"
                >
                  <div className="bg-emerald-700 text-white p-4 flex justify-between items-center gap-2">
                    <div>
                      <h3 className="font-bold text-lg">Bàn {order.tableNumber}</h3>
                      {order.order?.customerName && (
                        <p className="text-xs text-emerald-100">{order.order.customerName}</p>
                      )}
                    </div>
                    <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full text-white font-mono shrink-0">
                      {order.orderCode}
                    </span>
                  </div>

                  <div className="p-4 flex-1">
                    <div className="space-y-1.5 mb-4">
                      {order.orderedByName && (
                        <div className="flex items-center justify-between gap-2 text-xs text-sky-800 bg-sky-50 border border-sky-100 px-2.5 py-1 rounded-lg">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <ClipboardCheck size={12} /> Order: {order.orderedByName}
                          </span>
                          <span>{formatShortTime(order.orderedAt)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <CheckCircle2 size={12} />
                          {order.deliveredByName
                            ? `Giao bởi: ${order.deliveredByName}`
                            : "Đã giao xong"}
                        </span>
                        <span>{formatShortTime(deliveredTime)}</span>
                      </div>
                    </div>

                    <ul className="space-y-2.5">
                      {items.map((item: any, idx: number) => (
                        <li
                          key={idx}
                          className="flex flex-col pb-2 border-b border-warm-sand/50 last:border-0"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-warm-dark">{item.name}</span>
                            <span className="font-bold text-emerald-700">x{item.quantity}</span>
                          </div>
                          {item.note && (
                            <span className="text-xs text-warm-brown mt-1 bg-warm-sand/20 px-2 py-0.5 rounded inline-block w-fit">
                              Ghi chú: <span className="italic">{item.note}</span>
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleKitchenAction(order.id, order.tableNumber, "UNDO_DELIVERED")
                      }
                      disabled={submittingId === order.id}
                      className="w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 text-sm disabled:opacity-60"
                    >
                      {submittingId === order.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <RotateCcw size={15} />
                      )}
                      Hoàn tác về chờ giao
                    </button>
                  </div>
                </div>
              );
            })}

            {deliveredOrders.length === 0 && (
              <div className="col-span-full py-20 text-center text-warm-brown flex flex-col items-center justify-center">
                <History size={48} className="text-warm-sand mb-4" />
                <p className="text-xl font-medium">Chưa có đơn nào được giao</p>
                <p className="text-sm">
                  Các đơn sau khi bấm &quot;Đã giao xong cho khách&quot; sẽ lưu lại tại đây để đối chiếu.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {currentAdmin && (
        <ChangePasswordModal
          open={currentAdmin.mustChangePassword}
          forced
          adminName={`${currentAdmin.displayName} (${currentAdmin.username})`}
          onSuccess={fetchOrders}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
