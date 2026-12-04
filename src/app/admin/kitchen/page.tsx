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

export default function KitchenDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [deliveredOrders, setDeliveredOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"PENDING" | "DELIVERED">("PENDING");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const knownPendingIdsRef = useRef<Set<string> | null>(null);
  const soundEnabledRef = useRef(true);
  soundEnabledRef.current = soundEnabled;

  const router = useRouter();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/kitchen?t=${Date.now()}`);
      const nextPending: any[] = res.data.orders || [];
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
      setDeliveredOrders(nextDelivered);
      if (res.data.currentAdmin) setCurrentAdmin(res.data.currentAdmin);
    } catch (e: any) {
      if (e.response?.status === 401) router.push("/admin");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const markDelivered = async (id: string) => {
    setSubmittingId(id);
    try {
      const res = await axios.post("/api/admin/kitchen", { id });
      playSuccessBeep();
      toast.success(`${res.data.deliveredByName || "Admin"} đã xác nhận giao nước thành công!`);
      fetchOrders();
    } catch (e: any) {
      if (e.response?.status === 409) {
        toast.warning(e.response.data?.message || "Đơn này đã được admin khác giao!");
        fetchOrders();
      } else if (e.response?.status === 401) {
        router.push("/admin");
      } else {
        toast.error(e.response?.data?.message || "Lỗi cập nhật!");
      }
    } finally {
      setSubmittingId(null);
    }
  };

  const handleKitchenAction = async (id: string, tableNumber: string, action: "UNDO" | "CANCEL") => {
    const confirmText =
      action === "UNDO"
        ? `Hoàn tác đơn của Bàn ${tableNumber} quay lại danh sách "Đang chờ làm"?`
        : `Hủy đơn nước của Bàn ${tableNumber}? Số ly trong đơn này sẽ được hoàn lại để khách chọn món mới.`;
    if (!confirm(confirmText)) return;

    setSubmittingId(id);
    try {
      const res = await axios.patch("/api/admin/kitchen", { id, action });
      toast.success(res.data.message || "Đã cập nhật đơn nước!");
      fetchOrders();
    } catch (e: any) {
      if (e.response?.status === 401) {
        router.push("/admin");
      } else {
        toast.error(e.response?.data?.message || "Không thể cập nhật đơn nước!");
        fetchOrders();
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
                  ? `Đang thao tác: ${currentAdmin.displayName} • Tự động đồng bộ mỗi 3 giây`
                  : "Quản lý gọi món tại bàn"}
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

            <div className="bg-white px-4 py-2 rounded-full border border-warm-sand flex items-center gap-2 font-medium text-warm-orange text-sm">
              <Utensils size={16} /> Đang chờ: {orders.length} đơn
            </div>
          </div>
        </div>

        {/* Tabs: Đang chờ làm / Lịch sử đã giao */}
        <div className="flex items-center gap-2 border-b border-warm-sand pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("PENDING")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === "PENDING"
                ? "bg-warm-orange text-white shadow-sm"
                : "bg-white text-warm-dark border border-warm-sand hover:bg-warm-sand/30"
            }`}
          >
            <Utensils size={16} />
            Đang chờ làm
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "PENDING" ? "bg-white/20 text-white" : "bg-warm-cream text-warm-brown"
              }`}
            >
              {orders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("DELIVERED")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === "DELIVERED"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-white text-warm-dark border border-warm-sand hover:bg-warm-sand/30"
            }`}
          >
            <History size={16} />
            Lịch sử đã giao
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "DELIVERED" ? "bg-white/20 text-white" : "bg-warm-cream text-warm-brown"
              }`}
            >
              {deliveredOrders.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Đang chờ làm */}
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
                    <p className="text-sm text-warm-brown mb-4 flex items-center gap-1">
                      <Clock size={14} />
                      {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true, locale: vi })}
                      <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                        Chờ làm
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
                      onClick={() => markDelivered(order.id)}
                      disabled={submittingId === order.id}
                      className="flex-1 py-3 bg-warm-orange hover:bg-green-600 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {submittingId === order.id ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={18} />
                      )}
                      Đã giao xong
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
                <p className="text-xl font-medium">Chưa có đơn món nào đang chờ</p>
                <p className="text-sm">Hãy nghỉ ngơi một chút, các đơn mới sẽ hiện ở đây kèm chuông báo.</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Lịch sử đã giao */}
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
                    <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 size={13} />
                        {order.deliveredByName
                          ? `Giao bởi: ${order.deliveredByName}`
                          : "Đã giao xong"}
                      </span>
                      <span className="text-xs text-warm-brown">
                        {new Date(deliveredTime).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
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
                      onClick={() => handleKitchenAction(order.id, order.tableNumber, "UNDO")}
                      disabled={submittingId === order.id}
                      className="w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 text-sm disabled:opacity-60"
                    >
                      {submittingId === order.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <RotateCcw size={15} />
                      )}
                      Hoàn tác về chờ làm
                    </button>
                  </div>
                </div>
              );
            })}

            {deliveredOrders.length === 0 && (
              <div className="col-span-full py-20 text-center text-warm-brown flex flex-col items-center justify-center">
                <History size={48} className="text-warm-sand mb-4" />
                <p className="text-xl font-medium">Chưa có đơn nào được giao</p>
                <p className="text-sm">Các đơn sau khi bấm &quot;Đã giao xong&quot; sẽ lưu lại tại đây để đối chiếu.</p>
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
