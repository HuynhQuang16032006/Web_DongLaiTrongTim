"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, BarChart2, CheckCircle2, Clock } from "lucide-react";
import ChangePasswordModal from "@/components/ChangePasswordModal";

interface FoodStatItem {
  total: number;
  delivered: number;
  pending: number;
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
    // Ưu tiên món còn đang chờ giao lên trên, sau đó sắp xếp theo tổng số lượng giảm dần
    if (b[1].pending !== a[1].pending) return b[1].pending - a[1].pending;
    return b[1].total - a[1].total;
  });

  const totalOrdered = entries.reduce((sum, [, stat]) => sum + stat.total, 0);
  const totalDelivered = entries.reduce((sum, [, stat]) => sum + stat.delivered, 0);
  const totalPending = entries.reduce((sum, [, stat]) => sum + stat.pending, 0);

  return (
    <div className="min-h-screen bg-warm-cream p-4 sm:p-6 pb-20">
      <div className="max-w-7xl mx-auto space-y-8">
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
              Theo dõi tiến độ giao từng món nước • Tự động đồng bộ mỗi 3 giây
            </p>
          </div>
        </div>

        {/* Tổng quan nhanh */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand">
            <p className="text-warm-brown text-sm font-medium mb-1">Tổng số ly khách gọi</p>
            <p className="text-3xl font-bold text-warm-dark">{totalOrdered}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand">
            <p className="text-warm-brown text-sm font-medium mb-1">Đã giao xong</p>
            <p className="text-3xl font-bold text-emerald-600">
              {totalDelivered} / {totalOrdered}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-warm-sand">
            <p className="text-warm-brown text-sm font-medium mb-1">Đang chờ giao</p>
            <p className="text-3xl font-bold text-warm-orange">{totalPending}</p>
          </div>
        </div>

        {entries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {entries.map(([name, stat]) => {
              const isComplete = stat.delivered >= stat.total;
              const percent = stat.total > 0 ? Math.round((stat.delivered / stat.total) * 100) : 0;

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
                          : "bg-amber-100 text-amber-900 border-amber-200"
                      }`}
                    >
                      {isComplete ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                      Đã giao {stat.delivered}/{stat.total}
                    </span>
                  </div>

                  {/* Thanh tiến độ */}
                  <div className="w-full h-2 bg-warm-sand/50 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isComplete ? "bg-emerald-500" : "bg-warm-orange"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-warm-brown">
                    <span>Tổng gọi: <strong>{stat.total}</strong> ly</span>
                    {stat.pending > 0 ? (
                      <span className="text-warm-orange font-semibold">
                        Còn chờ: {stat.pending} ly
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold">Đã giao đủ</span>
                    )}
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
