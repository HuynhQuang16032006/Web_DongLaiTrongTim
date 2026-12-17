"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, BarChart2, CheckCircle2, Clock, Truck, Utensils } from "lucide-react";
import ChangePasswordModal from "@/components/ChangePasswordModal";

interface FoodStatItem {
  total: number;
  pending: number;
  ordered: number;
  delivered: number;
}

export default function FoodStatsPage() {
  const [data, setData] = useState<{
    summary: { foodStats?: Record<string, FoodStatItem> };
    currentAdmin: any;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/orders?t=${Date.now()}`);
      setData(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/admin");
      } else {
        setError("Lỗi tải dữ liệu");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-cream">
        <Loader2 className="animate-spin text-warm-orange w-8 h-8" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-cream text-red-500">
        {error}
      </div>
    );
  }

  const entries = Object.entries(data?.summary?.foodStats || {}).sort((a, b) => {
    // Ưu tiên món còn CHƯA order nhà hàng lên đầu, tiếp đến món đang chờ giao, rồi tổng số lượng
    if (b[1].pending !== a[1].pending) return b[1].pending - a[1].pending;
    if ((b[1].ordered || 0) !== (a[1].ordered || 0)) {
      return (b[1].ordered || 0) - (a[1].ordered || 0);
    }
    return b[1].total - a[1].total;
  });

  const totalAll = entries.reduce((sum, [, stat]) => sum + stat.total, 0);
  const totalPending = entries.reduce((sum, [, stat]) => sum + (stat.pending || 0), 0);
  const totalOrdered = entries.reduce((sum, [, stat]) => sum + (stat.ordered || 0), 0);
  const totalDelivered = entries.reduce((sum, [, stat]) => sum + (stat.delivered || 0), 0);

  return (
    <div className="min-h-screen bg-warm-cream p-4 sm:p-6 pb-20">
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
              <h1 className="text-3xl font-playfair font-bold text-warm-dark flex items-center gap-2">
                <BarChart2 className="text-purple-600" /> Thống kê đồ uống
              </h1>
              <p className="text-warm-brown text-sm">
                Theo dõi 3 giai đoạn: Chờ order nhà hàng → Đã order / Chờ giao → Đã giao • Đồng bộ mỗi 3 giây
              </p>
            </div>
          </div>

          <Link
            href="/admin/kitchen"
            className="bg-warm-orange hover:bg-warm-brown text-white px-4 py-2 rounded-full font-medium text-sm flex items-center gap-2 shadow-sm transition-colors"
          >
            <Utensils size={16} /> Mở Quầy Bar / Bếp
          </Link>
        </div>

        {/* Tổng quan nhanh 4 ô */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand">
            <p className="text-warm-brown text-sm font-medium mb-1">Tổng ly khách gọi</p>
            <p className="text-3xl font-bold text-warm-dark">{totalAll}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-amber-200">
            <p className="text-amber-800 text-sm font-medium mb-1">1. Chờ order nhà hàng</p>
            <p className="text-3xl font-bold text-warm-orange">{totalPending}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-sky-200">
            <p className="text-sky-800 text-sm font-medium mb-1">2. Đã order / Chờ giao</p>
            <p className="text-3xl font-bold text-sky-600">{totalOrdered}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-emerald-200">
            <p className="text-emerald-800 text-sm font-medium mb-1">3. Đã giao xong</p>
            <p className="text-3xl font-bold text-emerald-600">
              {totalDelivered} / {totalAll}
            </p>
          </div>
        </div>

        {entries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {entries.map(([name, stat]) => {
              const orderedCount = stat.ordered || 0;
              const pendingCount = stat.pending || 0;
              const deliveredCount = stat.delivered || 0;
              const isComplete = deliveredCount >= stat.total;
              const deliveredPct = stat.total > 0 ? (deliveredCount / stat.total) * 100 : 0;
              const orderedPct = stat.total > 0 ? (orderedCount / stat.total) * 100 : 0;

              return (
                <div
                  key={name}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-semibold text-warm-dark text-base leading-snug">
                      {name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 border ${
                        isComplete
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : pendingCount > 0
                          ? "bg-amber-100 text-amber-900 border-amber-200"
                          : "bg-sky-100 text-sky-900 border-sky-200"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 size={13} />
                      ) : pendingCount > 0 ? (
                        <Clock size={13} />
                      ) : (
                        <Truck size={13} />
                      )}
                      {deliveredCount}/{stat.total} ly
                    </span>
                  </div>

                  {/* Thanh tiến độ 3 mức: Xanh lá (đã giao) + Xanh dương (đã order) + Nền (chờ order) */}
                  <div className="w-full h-2.5 bg-warm-sand/50 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${deliveredPct}%` }}
                      title={`Đã giao: ${deliveredCount} ly`}
                    />
                    <div
                      className="h-full bg-sky-500 transition-all duration-300"
                      style={{ width: `${orderedPct}%` }}
                      title={`Đã order / Chờ giao: ${orderedCount} ly`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                    <div className="bg-amber-50 border border-amber-100 rounded-lg px-2 py-1.5 text-center">
                      <p className="text-[10px] text-amber-800">Chờ order</p>
                      <p className="font-bold text-warm-orange text-sm">{pendingCount}</p>
                    </div>
                    <div className="bg-sky-50 border border-sky-100 rounded-lg px-2 py-1.5 text-center">
                      <p className="text-[10px] text-sky-800">Đã order</p>
                      <p className="font-bold text-sky-700 text-sm">{orderedCount}</p>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-1.5 text-center">
                      <p className="text-[10px] text-emerald-800">Đã giao</p>
                      <p className="font-bold text-emerald-700 text-sm">{deliveredCount}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-warm-sand text-center">
            <p className="text-warm-brown text-lg">Chưa có dữ liệu gọi món nào.</p>
          </div>
        )}
      </div>

      {data?.currentAdmin && (
        <ChangePasswordModal
          open={data.currentAdmin.mustChangePassword}
          forced
          adminName={`${data.currentAdmin.displayName} (${data.currentAdmin.username})`}
          onSuccess={fetchData}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
