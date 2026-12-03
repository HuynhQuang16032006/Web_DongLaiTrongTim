"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import {
  Check,
  MailCheck,
  LogOut,
  Loader2,
  AlertCircle,
  QrCode,
  Coffee,
  Users,
  CheckCircle2,
  Trash2,
  Banknote,
  BarChart2,
  ShieldCheck,
  KeyRound,
  RefreshCw,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import ChangePasswordModal from "@/components/ChangePasswordModal";

interface CheckinLog {
  id: string;
  adminName: string;
  count: number;
  createdAt: string;
}

interface FoodOrderItem {
  id: string;
  items: string;
  status: string;
  deliveredByName?: string | null;
  deliveredAt?: string | null;
}

interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  ticketQuantity: number;
  totalAmount?: number;
  donationAmount?: number;
  status: string;
  checkedInCount: number;
  confirmedByName?: string | null;
  checkinLogs?: CheckinLog[];
  foodOrders?: FoodOrderItem[];
}

interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
}

interface DashboardData {
  currentAdmin: CurrentAdmin;
  orders: OrderRecord[];
  summary: {
    ticketsSold: number;
    totalCheckedIn: number;
    totalDonations?: number;
    totalRevenue?: number;
    foodStats?: Record<string, { total: number; delivered: number; pending: number }>;
  };
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const hasLoadedRef = useRef(false);
  const router = useRouter();

  const fetchData = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const res = await axios.get(`/api/admin/orders?t=${Date.now()}`);
        setData(res.data);
        hasLoadedRef.current = true;
        setError("");
      } catch (err: any) {
        if (err.response?.status === 401) {
          router.push("/admin");
        } else if (!hasLoadedRef.current) {
          setError("Lỗi tải dữ liệu");
        }
      } finally {
        setLoading(false);
        if (manual) setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData(false);
    }, 3000); // Tự động đồng bộ mỗi 3 giây giữa tất cả các máy Admin
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const confirmPayment = async (orderId: string) => {
    if (!confirm("Xác nhận đã nhận tiền và gửi vé cho đơn hàng này?")) return;

    try {
      await axios.post(`/api/admin/orders/${orderId}/confirm`);
      toast.success("Đã xác nhận thanh toán và gửi email vé!");
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể xác nhận");
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa đơn hàng này không? Dữ liệu không thể khôi phục.")) return;

    try {
      await axios.delete(`/api/admin/orders/${orderId}`);
      toast.success("Đã xóa đơn hàng!");
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể xóa");
    }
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

  const isSuperAdmin = data.currentAdmin.role === "SUPER_ADMIN";

  const renderCheckinStatus = (order: OrderRecord) => {
    const logs = order.checkinLogs || [];
    const grouped: { adminName: string; count: number }[] = [];

    for (const log of logs) {
      const existing = grouped.find((item) => item.adminName === log.adminName);
      if (existing) {
        existing.count += log.count;
      } else {
        grouped.push({ adminName: log.adminName, count: log.count });
      }
    }

    const isFullyCheckedIn =
      order.status === "CHECKED_IN" ||
      (order.checkedInCount > 0 && order.checkedInCount >= order.ticketQuantity);

    return (
      <div className="flex flex-col gap-1.5 items-start">
        {order.status === "PENDING" && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
            <AlertCircle size={12} /> Chờ thanh toán
          </span>
        )}
        {order.status === "EXPIRED" && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
            <AlertCircle size={12} /> Hết hạn
          </span>
        )}
        {order.status === "PAID" && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
            <Check size={12} /> Đã thanh toán
          </span>
        )}

        {order.confirmedByName && (
          <span className="text-[11px] text-warm-brown">
            Duyệt tay: <strong className="text-warm-dark">{order.confirmedByName}</strong>
          </span>
        )}

        {/* Chi tiết người check-in */}
        {grouped.length === 1 && isFullyCheckedIn && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <CheckCircle2 size={12} /> {grouped[0].adminName} - Checkin toàn bộ
          </span>
        )}

        {grouped.length === 1 && !isFullyCheckedIn && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-warm-orange/15 text-warm-brown border border-warm-orange/30">
            <Users size={12} /> {grouped[0].adminName} - Checkin {grouped[0].count}/{order.ticketQuantity}
          </span>
        )}

        {grouped.length > 1 && (
          <>
            {isFullyCheckedIn && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                <CheckCircle2 size={12} /> Check-in toàn bộ ({order.checkedInCount}/{order.ticketQuantity})
              </span>
            )}
            {grouped.map((entry) => (
              <span
                key={entry.adminName}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-warm-orange/15 text-warm-brown border border-warm-orange/30"
              >
                <Users size={12} /> {entry.adminName} - Checkin {entry.count}/{order.ticketQuantity}
              </span>
            ))}
          </>
        )}

        {/* Fallback cho dữ liệu check-in cũ chưa có CheckinLog */}
        {grouped.length === 0 && order.status === "CHECKED_IN" && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
            <CheckCircle2 size={12} /> Check-in toàn bộ
          </span>
        )}
        {grouped.length === 0 && order.status === "PAID" && order.checkedInCount > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-warm-orange/10 text-warm-brown border border-warm-orange/20">
            <Users size={12} /> Đã đến {order.checkedInCount}/{order.ticketQuantity}
          </span>
        )}
      </div>
    );
  };

  const renderFoodStatus = (order: OrderRecord) => {
    const foodOrders = order.foodOrders || [];
    if (foodOrders.length === 0) {
      return <span className="text-warm-brown text-xs">Chưa gọi</span>;
    }

    let pendingQty = 0;
    const deliveredByAdmin: { adminName: string; qty: number }[] = [];

    for (const fo of foodOrders) {
      let qty = 0;
      try {
        const items = JSON.parse(fo.items);
        qty = items.reduce((sum: number, item: { quantity: number }) => sum + (item.quantity || 0), 0);
      } catch {}

      if (qty <= 0) continue;

      if (fo.status === "DELIVERED") {
        const name = fo.deliveredByName || "";
        const existing = deliveredByAdmin.find((d) => d.adminName === name);
        if (existing) {
          existing.qty += qty;
        } else {
          deliveredByAdmin.push({ adminName: name, qty });
        }
      } else {
        pendingQty += qty;
      }
    }

    if (pendingQty === 0 && deliveredByAdmin.length === 0) {
      return <span className="text-warm-brown text-xs">Chưa gọi</span>;
    }

    return (
      <div className="flex flex-col gap-1.5 items-start">
        {deliveredByAdmin.map((entry, idx) => (
          <span
            key={entry.adminName || idx}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200"
          >
            <CheckCircle2 size={12} />
            {entry.adminName ? `${entry.adminName} - Đã giao ${entry.qty} món` : `Đã giao ${entry.qty} món`}
          </span>
        ))}
        {pendingQty > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
            <Coffee size={12} />
            {deliveredByAdmin.length > 0 ? `Đã gọi ${pendingQty} món (chờ giao)` : `Đã gọi ${pendingQty} món`}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-warm-cream p-4 sm:p-6 pb-20">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start lg:items-center flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-playfair font-bold text-warm-dark">Dashboard</h1>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  isSuperAdmin
                    ? "bg-amber-100 text-amber-900 border-amber-300"
                    : "bg-sky-100 text-sky-800 border-sky-200"
                }`}
              >
                <ShieldCheck size={14} />
                {data.currentAdmin.displayName} ({isSuperAdmin ? "Super Admin" : "Thành viên BTC"})
              </span>
            </div>
            <p className="text-warm-brown text-sm mt-1 flex items-center gap-2">
              <span>Quản lý đặt vé Đọng Lại Trong Tim</span>
              <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Đồng bộ tự động
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-2 bg-white rounded-lg border border-warm-sand text-warm-dark hover:bg-warm-sand/30 transition-colors shadow-sm text-sm"
              title="Làm mới ngay"
            >
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            </button>
            <Link
              href="/admin/checkin"
              className="flex items-center gap-2 px-4 py-2 bg-warm-orange rounded-lg text-white font-medium hover:bg-warm-brown transition-colors shadow-sm text-sm"
            >
              <QrCode size={16} /> Check-in Vé
            </Link>
            <Link
              href="/admin/kitchen"
              className="flex items-center gap-2 px-4 py-2 bg-warm-dark rounded-lg text-white font-medium hover:bg-black transition-colors shadow-sm text-sm"
            >
              <Coffee size={16} /> Quầy nước / Bếp
            </Link>
            <Link
              href="/admin/food-stats"
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 rounded-lg text-white font-medium hover:bg-purple-700 transition-colors shadow-sm text-sm"
            >
              <BarChart2 size={16} /> Thống kê món
            </Link>
            {isSuperAdmin && (
              <>
                <Link
                  href="/admin/statements"
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg text-white font-medium hover:bg-green-700 transition-colors shadow-sm text-sm"
                >
                  <Banknote size={16} /> Sao kê
                </Link>
                <Link
                  href="/admin/users"
                  className="flex items-center gap-2 px-4 py-2 bg-amber-600 rounded-lg text-white font-medium hover:bg-amber-700 transition-colors shadow-sm text-sm"
                >
                  <UserCog size={16} /> Tài khoản
                </Link>
              </>
            )}
            <button
              onClick={() => setShowChangePassword(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-white rounded-lg border border-warm-sand text-warm-dark hover:bg-warm-sand/30 transition-colors shadow-sm text-sm font-medium"
            >
              <KeyRound size={15} /> Đổi mật khẩu
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3.5 py-2 bg-white rounded-lg border border-warm-sand text-warm-dark hover:bg-warm-sand/30 transition-colors shadow-sm text-sm font-medium"
            >
              <LogOut size={15} /> Đăng xuất
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className={`grid grid-cols-1 ${isSuperAdmin ? "md:grid-cols-4" : "md:grid-cols-2"} gap-6`}>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand">
            <p className="text-warm-brown text-sm font-medium mb-1">Tổng vé đã bán</p>
            <p className="text-3xl font-bold text-warm-dark">{data.summary.ticketsSold} / 120</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand">
            <p className="text-warm-brown text-sm font-medium mb-1">Khách đã đến (Checkin)</p>
            <p className="text-3xl font-bold text-blue-600">
              {data.summary.totalCheckedIn} / {data.summary.ticketsSold}
            </p>
          </div>
          {isSuperAdmin && (
            <>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand">
                <p className="text-warm-brown text-sm font-medium mb-1">Tổng tiền quyên góp</p>
                <p className="text-3xl font-bold text-warm-orange-light">
                  {new Intl.NumberFormat("vi-VN").format(data.summary.totalDonations || 0)}đ
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-warm-sand">
                <p className="text-warm-brown text-sm font-medium mb-1">Tổng doanh thu</p>
                <p className="text-3xl font-bold text-green-600">
                  {new Intl.NumberFormat("vi-VN").format(data.summary.totalRevenue || 0)}đ
                </p>
              </div>
            </>
          )}
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-warm-sand overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-warm-sand/30 text-warm-dark font-medium border-b border-warm-sand">
                <tr>
                  <th className="p-4">Mã vé</th>
                  <th className="p-4">Khách hàng</th>
                  <th className="p-4">Thông tin liên hệ</th>
                  <th className="p-4">Chi tiết vé</th>
                  <th className="p-4">Trạng thái Checkin</th>
                  <th className="p-4">Gọi món</th>
                  {isSuperAdmin && <th className="p-4">Hành động</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-sand/50">
                {data.orders.map((order) => (
                  <tr key={order.id} className="hover:bg-warm-cream/30 transition-colors">
                    <td className="p-4 font-mono font-medium text-warm-dark">{order.orderCode}</td>
                    <td className="p-4 font-medium text-warm-dark">{order.customerName}</td>
                    <td className="p-4">
                      <div className="text-warm-dark">{order.customerPhone}</div>
                      <div className="text-warm-brown text-xs">{order.customerEmail}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-warm-dark font-medium">{order.ticketQuantity} vé</div>
                      {isSuperAdmin && typeof order.totalAmount === "number" && (
                        <div className="text-green-600 font-bold mt-1 text-xs">
                          {new Intl.NumberFormat("vi-VN").format(order.totalAmount)}đ
                        </div>
                      )}
                    </td>
                    <td className="p-4">{renderCheckinStatus(order)}</td>
                    <td className="p-4">{renderFoodStatus(order)}</td>
                    {isSuperAdmin && (
                      <td className="p-4">
                        <div className="flex gap-2">
                          {order.status === "PENDING" && (
                            <button
                              onClick={() => confirmPayment(order.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-warm-orange text-white rounded-lg text-xs font-medium hover:bg-warm-brown transition-colors"
                            >
                              <MailCheck size={14} /> Xác nhận tiền
                            </button>
                          )}
                          <button
                            onClick={() => deleteOrder(order.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors"
                          >
                            <Trash2 size={14} /> Xóa
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {data.orders.length === 0 && (
                  <tr>
                    <td colSpan={isSuperAdmin ? 7 : 6} className="p-8 text-center text-warm-brown">
                      Chưa có đơn hàng nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Đổi mật khẩu (bắt buộc nếu lần đầu dùng MK mặc định) */}
      <ChangePasswordModal
        open={data.currentAdmin.mustChangePassword || showChangePassword}
        forced={data.currentAdmin.mustChangePassword}
        adminName={`${data.currentAdmin.displayName} (${data.currentAdmin.username})`}
        onClose={() => setShowChangePassword(false)}
        onSuccess={() => {
          setShowChangePassword(false);
          fetchData(true);
        }}
        onLogout={handleLogout}
      />
    </div>
  );
}
