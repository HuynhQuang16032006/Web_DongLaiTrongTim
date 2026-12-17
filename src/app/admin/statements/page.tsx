"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, Banknote } from "lucide-react";
import { toast } from "sonner";
import ChangePasswordModal from "@/components/ChangePasswordModal";

export default function StatementsPage() {
  const [data, setData] = useState<{ orders: any[]; currentAdmin: any } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/orders?t=${Date.now()}`);
      if (res.data.currentAdmin?.role !== "SUPER_ADMIN") {
        toast.error("Bạn không có quyền xem mục Sao kê");
        router.replace("/admin/dashboard");
        return;
      }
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
    const interval = setInterval(fetchData, 5000);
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
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-cream text-red-500">
        {error || "Lỗi tải dữ liệu"}
      </div>
    );
  }

  const paidOrders = (data.orders || []).filter(
    (o: any) => o.status === "PAID" || o.status === "CHECKED_IN"
  );

  return (
    <div className="min-h-screen bg-warm-cream p-6 pb-20">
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
              <Banknote className="text-green-600" /> Sao kê thanh toán
            </h1>
            <p className="text-warm-brown text-sm">Lịch sử giao dịch chuyển khoản từ khách hàng</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-warm-sand/30 text-warm-dark font-medium border-b border-warm-sand">
                <tr>
                  <th className="p-3">Thời gian nhận</th>
                  <th className="p-3">Mã giao dịch</th>
                  <th className="p-3">Phân loại</th>
                  <th className="p-3">Khách hàng</th>
                  <th className="p-3">Xác nhận bởi</th>
                  <th className="p-3">Số tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-sand/50">
                {paidOrders.length > 0 ? (
                  paidOrders.map((order: any) => (
                    <tr key={"tx-" + order.id} className="hover:bg-warm-cream/30">
                      <td className="p-3 text-warm-brown">
                        {new Date(order.confirmedAt || order.updatedAt).toLocaleString("vi-VN")}
                      </td>
                      <td className="p-3 font-mono font-medium text-warm-dark">{order.orderCode}</td>
                      <td className="p-3 text-xs">
                        {order.ticketQuantity === 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                            Chỉ quyên góp
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-warm-dark border border-warm-sand font-medium">
                            {order.ticketQuantity} vé{order.donationAmount > 0 ? " + QG" : ""}
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-medium">{order.customerName}</td>
                      <td className="p-3 text-xs text-warm-brown">
                        {order.confirmedByName ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                            Duyệt tay: {order.confirmedByName}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Tự động (SePay)
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-bold text-green-600">
                        +{new Intl.NumberFormat("vi-VN").format(order.totalAmount)}đ
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-warm-brown">
                      Chưa có giao dịch thanh toán nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {data.currentAdmin && (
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
