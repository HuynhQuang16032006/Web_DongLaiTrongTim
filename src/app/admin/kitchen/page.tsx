"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Coffee, CheckCircle2, ArrowLeft, Loader2, Utensils, Clock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { toast } from "sonner";
import ChangePasswordModal from "@/components/ChangePasswordModal";

interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
}

export default function KitchenDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const router = useRouter();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/kitchen?t=${Date.now()}`);
      setOrders(res.data.orders || []);
      if (res.data.currentAdmin) setCurrentAdmin(res.data.currentAdmin);
    } catch (e: any) {
      if (e.response?.status === 401) router.push("/admin");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000); // Đồng bộ mỗi 3 giây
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
      setOrders((prev) => prev.filter((o) => o.id !== id));
      toast.success(`${res.data.deliveredByName || "Admin"} đã xác nhận giao nước thành công!`);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-cream">
        <Loader2 className="animate-spin text-warm-orange w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-cream p-6">
      <div className="max-w-7xl mx-auto space-y-8">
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
          <div className="bg-white px-4 py-2 rounded-full border border-warm-sand flex items-center gap-2 font-medium text-warm-orange">
            <Utensils size={16} /> Đang chờ: {orders.length} đơn
          </div>
        </div>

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

                <div className="p-4 pt-0">
                  <button
                    onClick={() => markDelivered(order.id)}
                    disabled={submittingId === order.id}
                    className="w-full py-3 bg-warm-orange hover:bg-green-600 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {submittingId === order.id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}
                    Đã giao xong
                  </button>
                </div>
              </div>
            );
          })}

          {orders.length === 0 && (
            <div className="col-span-full py-20 text-center text-warm-brown flex flex-col items-center justify-center">
              <Coffee size={48} className="text-warm-sand mb-4" />
              <p className="text-xl font-medium">Chưa có đơn món nào</p>
              <p className="text-sm">Hãy nghỉ ngơi một chút, các đơn mới sẽ hiện ở đây.</p>
            </div>
          )}
        </div>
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
