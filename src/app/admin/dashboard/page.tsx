"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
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
  Search,
  X,
  Filter,
  Download,
  Send,
  EyeOff,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import PaymentControlPanel from "@/components/PaymentControlPanel";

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
  orderedByName?: string | null;
  orderedAt?: string | null;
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
  ticketPrice?: number;
  totalAmount?: number;
  donationAmount?: number;
  status: string;
  checkedInCount: number;
  confirmedByName?: string | null;
  wishMessage?: string | null;
  hideWishName?: boolean;
  isWishHidden?: boolean;
  createdAt?: string;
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
    foodStats?: Record<string, { total: number; pending: number; ordered: number; delivered: number }>;
  };
}

type CheckinFilter =
  | "ALL"
  | "CHECKED_IN_FULL"
  | "NOT_FULL_CHECKED_IN"
  | "DONATION_ONLY"
  | "PENDING_ONLY"
  | "EXPIRED_ONLY";

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

function isOrderFullyCheckedIn(order: OrderRecord): boolean {
  return (
    order.status === "CHECKED_IN" ||
    (order.status === "PAID" && order.ticketQuantity > 0 && order.checkedInCount >= order.ticketQuantity)
  );
}

function isOrderUnpaid(order: OrderRecord): boolean {
  return order.status !== "PAID" && order.status !== "CHECKED_IN";
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkinFilter, setCheckinFilter] = useState<CheckinFilter>("ALL");
  const [hideExpired, setHideExpired] = useState(true);
  const [cleaningExpired, setCleaningExpired] = useState(false);
  const [resendOrder, setResendOrder] = useState<OrderRecord | null>(null);
  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);
  const hasLoadedRef = useRef(false);
  const fetchingRef = useRef(false);
  const router = useRouter();

  const fetchData = useCallback(
    async (manual = false) => {
      if (!manual && fetchingRef.current) return;
      fetchingRef.current = true;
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
        fetchingRef.current = false;
        setLoading(false);
        if (manual) setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchData(false);
    }, 6000); // Tự động đồng bộ mỗi 6 giây khi tab đang mở

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchData(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchData]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const confirmPayment = async (orderId: string, isExpired = false) => {
    const promptMsg = isExpired
      ? "Đơn này đã quá hạn 10 phút. Bạn xác nhận ĐÃ NHẬN ĐƯỢC TIỀN chuyển khoản và muốn duyệt gửi vé?"
      : "Xác nhận đã nhận tiền và gửi vé cho đơn hàng này?";
    if (!confirm(promptMsg)) return;

    try {
      const res = await axios.post(`/api/admin/orders/${orderId}/confirm`);
      if (res.data?.emailSent === false) {
        toast.warning(
          "Đã xác nhận thanh toán, nhưng gửi email vé thất bại! Vui lòng bấm nút 'Gửi lại vé'."
        );
      } else {
        toast.success("Đã xác nhận thanh toán và gửi email vé!");
      }
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể xác nhận");
    }
  };

  const handleCleanupExpired = async () => {
    const count = filterCounts.EXPIRED_ONLY;
    if (count === 0) return;
    if (
      !confirm(
        `Xóa vĩnh viễn toàn bộ ${count} đơn Hết hạn (EXPIRED) chưa check-in để làm gọn bảng quản lý?`
      )
    ) {
      return;
    }

    setCleaningExpired(true);
    try {
      const res = await axios.delete("/api/admin/orders?scope=expired");
      toast.success(`Đã dọn sạch ${res.data.deletedCount ?? count} đơn hết hạn!`);
      if (checkinFilter === "EXPIRED_ONLY") setCheckinFilter("ALL");
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể dọn đơn hết hạn");
    } finally {
      setCleaningExpired(false);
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

  const toggleWishVisibility = async (order: OrderRecord) => {
    try {
      const nextHidden = !order.isWishHidden;
      const res = await axios.patch(`/api/admin/orders/${order.id}/wish`, {
        isWishHidden: nextHidden,
      });
      toast.success(
        res.data?.message || (nextHidden ? "Đã ẩn lời chúc khỏi trang chủ" : "Đã hiện lại lời chúc")
      );
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể cập nhật trạng thái lời chúc");
    }
  };

  const openResendModal = (order: OrderRecord) => {
    setResendOrder(order);
    setResendEmail(order.customerEmail);
  };

  const handleResendTicket = async (e: React.FormEvent) => {
    if (!resendOrder) return;
    e.preventDefault();
    setResending(true);

    try {
      const res = await axios.post(`/api/admin/orders/${resendOrder.id}/resend-ticket`, {
        customerEmail: resendEmail.trim(),
      });
      toast.success(res.data.message || "Đã gửi lại email vé thành công!");
      setResendOrder(null);
      fetchData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể gửi lại email vé");
    } finally {
      setResending(false);
    }
  };

  const handleExportCsv = () => {
    const ordersToExport = filteredOrders;
    if (ordersToExport.length === 0) {
      toast.error("Không có dữ liệu đơn hàng nào để xuất!");
      return;
    }

    const csvEscape = (value: unknown) => {
      const str = String(value ?? "");
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      "Mã vé",
      "Họ và tên",
      "Số điện thoại",
      "Email",
      "Số lượng vé",
      "Tiền vé (VNĐ)",
      "Quyên góp thêm (VNĐ)",
      "Tổng cộng (VNĐ)",
      "Trạng thái đơn",
      "Duyệt tay bởi",
      "Đã check-in",
      "Chi tiết người check-in",
      "Gọi món",
      "Lời chúc gửi Làng SOS",
      "Ẩn tên lời chúc",
      "Thời gian đặt",
    ];

    const statusLabelMap: Record<string, string> = {
      PENDING: "Chờ thanh toán",
      PAID: "Đã thanh toán",
      CHECKED_IN: "Đã check-in toàn bộ",
      EXPIRED: "Hết hạn",
      CANCELLED: "Đã hủy",
    };

    const rows = ordersToExport.map((order) => {
      const checkinGrouped: { adminName: string; count: number }[] = [];
      for (const log of order.checkinLogs || []) {
        const found = checkinGrouped.find((x) => x.adminName === log.adminName);
        if (found) found.count += log.count;
        else checkinGrouped.push({ adminName: log.adminName, count: log.count });
      }
      const checkinSummary =
        order.ticketQuantity === 0
          ? "Không áp dụng (Chỉ quyên góp)"
          : checkinGrouped.length > 0
          ? checkinGrouped.map((x) => `${x.adminName} (${x.count})`).join("; ")
          : order.checkedInCount > 0
          ? `${order.checkedInCount}/${order.ticketQuantity}`
          : "Chưa check-in";

      let pendingDrinks = 0;
      let orderedDrinks = 0;
      const deliveredDrinks: Record<string, number> = {};
      for (const fo of order.foodOrders || []) {
        if (fo.status === "CANCELLED") continue;
        let qty = 0;
        try {
          const items = JSON.parse(fo.items);
          qty = items.reduce((s: number, it: { quantity: number }) => s + (it.quantity || 0), 0);
        } catch {}
        if (qty <= 0) continue;
        if (fo.status === "DELIVERED") {
          const name = fo.deliveredByName || "Admin";
          deliveredDrinks[name] = (deliveredDrinks[name] || 0) + qty;
        } else if (fo.status === "ORDERED") {
          orderedDrinks += qty;
        } else {
          pendingDrinks += qty;
        }
      }
      const foodParts: string[] = [];
      for (const [adminName, qty] of Object.entries(deliveredDrinks)) {
        foodParts.push(`${adminName} - Đã giao ${qty} món`);
      }
      if (orderedDrinks > 0) {
        foodParts.push(`Đã order nhà hàng ${orderedDrinks} món (chờ giao)`);
      }
      if (pendingDrinks > 0) {
        foodParts.push(`Chờ order nhà hàng ${pendingDrinks} món`);
      }
      const foodSummary =
        order.ticketQuantity === 0
          ? "Không áp dụng"
          : foodParts.length > 0
          ? foodParts.join("; ")
          : "Chưa gọi";

      const ticketMoney = order.ticketQuantity * (order.ticketPrice || 89000);
      const donationMoney = order.donationAmount || 0;
      const totalMoney = order.totalAmount ?? ticketMoney + donationMoney;

      return [
        order.orderCode,
        order.customerName,
        `'${order.customerPhone}`,
        order.customerEmail,
        order.ticketQuantity,
        ticketMoney,
        donationMoney,
        totalMoney,
        statusLabelMap[order.status] || order.status,
        order.confirmedByName || (order.status === "PAID" || order.status === "CHECKED_IN" ? "Tự động (SePay)" : ""),
        `${order.checkedInCount}/${order.ticketQuantity}`,
        checkinSummary,
        foodSummary,
        order.wishMessage || "",
        order.wishMessage ? (order.hideWishName ? "Ẩn danh" : "Hiện tên") : "",
        order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : "",
      ].map(csvEscape);
    });

    const csvContent = "\uFEFF" + [headers.map(csvEscape).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `danh-sach-khach-DLTT2027-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Đã xuất ${ordersToExport.length} đơn hàng ra file Excel (.csv)!`);
  };

  const allOrders = data?.orders || [];

  const filterCounts = useMemo(() => {
    let checkedInFull = 0;
    let notFullCheckedIn = 0;
    let donationOnly = 0;
    let pendingOnly = 0;
    let expiredOnly = 0;

    for (const order of allOrders) {
      if (order.status === "PENDING") {
        pendingOnly++;
      } else if (order.status === "EXPIRED" || order.status === "CANCELLED") {
        expiredOnly++;
      } else if (order.ticketQuantity === 0) {
        donationOnly++;
      } else if (isOrderFullyCheckedIn(order)) {
        checkedInFull++;
      } else {
        notFullCheckedIn++;
      }
    }

    return {
      ALL: hideExpired ? allOrders.length - expiredOnly : allOrders.length,
      CHECKED_IN_FULL: checkedInFull,
      NOT_FULL_CHECKED_IN: notFullCheckedIn,
      DONATION_ONLY: donationOnly,
      PENDING_ONLY: pendingOnly,
      EXPIRED_ONLY: expiredOnly,
    };
  }, [allOrders, hideExpired]);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);
    const digitsQuery = searchQuery.replace(/[\s.-]/g, "").toLowerCase();

    return allOrders.filter((order) => {
      const isExpiredOrCancelled = order.status === "EXPIRED" || order.status === "CANCELLED";

      // 1. Lọc theo tab trạng thái check-in
      if (checkinFilter === "ALL" && hideExpired && isExpiredOrCancelled && !normalizedQuery) {
        return false;
      }
      if (checkinFilter === "CHECKED_IN_FULL" && !isOrderFullyCheckedIn(order)) {
        return false;
      }
      if (
        checkinFilter === "NOT_FULL_CHECKED_IN" &&
        (isOrderUnpaid(order) || order.ticketQuantity === 0 || isOrderFullyCheckedIn(order))
      ) {
        return false;
      }
      if (
        checkinFilter === "DONATION_ONLY" &&
        (isOrderUnpaid(order) || order.ticketQuantity !== 0)
      ) {
        return false;
      }
      if (checkinFilter === "PENDING_ONLY" && order.status !== "PENDING") {
        return false;
      }
      if (checkinFilter === "EXPIRED_ONLY" && !isExpiredOrCancelled) {
        return false;
      }

      // 2. Lọc theo từ khóa tìm kiếm (Tên không dấu / SĐT / Mã vé)
      if (!normalizedQuery) return true;

      const nameMatch = normalizeText(order.customerName || "").includes(normalizedQuery);
      const codeMatch = (order.orderCode || "").toLowerCase().includes(normalizedQuery);
      const phoneClean = (order.customerPhone || "").replace(/[\s.-]/g, "").toLowerCase();
      const phoneMatch = digitsQuery.length > 0 && phoneClean.includes(digitsQuery);

      return nameMatch || codeMatch || phoneMatch;
    });
  }, [allOrders, checkinFilter, hideExpired, searchQuery]);

  const hasActiveFilter = checkinFilter !== "ALL" || searchQuery.trim().length > 0;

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
    if (order.ticketQuantity === 0) {
      return (
        <div className="flex flex-col gap-1.5 items-start">
          {order.status === "PENDING" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
              <AlertCircle size={12} /> Chờ chuyển khoản
            </span>
          )}
          {order.status === "EXPIRED" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
              <AlertCircle size={12} /> Hết hạn
            </span>
          )}
          {order.status === "PAID" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
              <Check size={12} /> Đã nhận đóng góp
            </span>
          )}
          {order.confirmedByName && (
            <span className="text-[11px] text-warm-brown">
              Duyệt tay: <strong className="text-warm-dark">{order.confirmedByName}</strong>
            </span>
          )}
        </div>
      );
    }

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
    if (order.ticketQuantity === 0) {
      return <span className="text-warm-brown/60 text-xs italic">Không áp dụng</span>;
    }

    const foodOrders = order.foodOrders || [];
    if (foodOrders.length === 0) {
      return <span className="text-warm-brown text-xs">Chưa gọi</span>;
    }

    let pendingQty = 0;
    const orderedByAdmin: { adminName: string; qty: number }[] = [];
    const deliveredByAdmin: { adminName: string; qty: number }[] = [];

    for (const fo of foodOrders) {
      if (fo.status === "CANCELLED") continue;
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
      } else if (fo.status === "ORDERED") {
        const name = fo.orderedByName || "";
        const existing = orderedByAdmin.find((d) => d.adminName === name);
        if (existing) {
          existing.qty += qty;
        } else {
          orderedByAdmin.push({ adminName: name, qty });
        }
      } else {
        pendingQty += qty;
      }
    }

    if (pendingQty === 0 && orderedByAdmin.length === 0 && deliveredByAdmin.length === 0) {
      return <span className="text-warm-brown text-xs">Chưa gọi</span>;
    }

    return (
      <div className="flex flex-col gap-1.5 items-start">
        {deliveredByAdmin.map((entry, idx) => (
          <span
            key={`del-${entry.adminName || idx}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200"
          >
            <CheckCircle2 size={12} />
            {entry.adminName ? `${entry.adminName} - Đã giao ${entry.qty} món` : `Đã giao ${entry.qty} món`}
          </span>
        ))}
        {orderedByAdmin.map((entry, idx) => (
          <span
            key={`ord-${entry.adminName || idx}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200"
          >
            <Coffee size={12} />
            {entry.adminName
              ? `${entry.adminName} - Đã order ${entry.qty} món`
              : `Đã order nhà hàng ${entry.qty} món`}
          </span>
        ))}
        {pendingQty > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-900 border border-amber-200">
            <Coffee size={12} />
            Chờ order nhà hàng ({pendingQty} món)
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
                <button
                  onClick={handleExportCsv}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 rounded-lg text-white font-medium hover:bg-teal-700 transition-colors shadow-sm text-sm"
                >
                  <Download size={16} /> Xuất Excel
                </button>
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

        {/* Điều khiển Bật/Tắt cổng thanh toán — chỉ hiển thị với Super Admin */}
        {isSuperAdmin && <PaymentControlPanel />}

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

        {/* Search & Filter Toolbar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-warm-sand space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-brown pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm khách theo tên (không dấu), số điện thoại hoặc mã vé..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 text-sm text-warm-dark placeholder:text-warm-brown/60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-warm-brown hover:bg-warm-sand/50 transition-colors"
                  aria-label="Xóa từ khóa"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Active results summary & Reset */}
            <div className="flex items-center justify-between md:justify-end gap-3 text-sm">
              <span className="text-warm-brown">
                Hiển thị <strong className="text-warm-dark">{filteredOrders.length}</strong> /{" "}
                {allOrders.length} đơn
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCheckinFilter("ALL");
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-warm-sand/40 hover:bg-warm-sand text-warm-dark text-xs font-medium transition-colors"
                >
                  <X size={14} /> Xóa bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-warm-sand/60">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-warm-brown mr-1">
                <Filter size={13} /> Trạng thái:
              </span>
              {(
                [
                  {
                    key: "ALL",
                    label: hideExpired ? "Đơn hoạt động" : "Tất cả",
                    count: filterCounts.ALL,
                    activeClass: "bg-warm-dark text-white border-warm-dark",
                  },
                  {
                    key: "CHECKED_IN_FULL",
                    label: "Đã check-in toàn bộ",
                    count: filterCounts.CHECKED_IN_FULL,
                    activeClass: "bg-blue-600 text-white border-blue-600",
                  },
                  {
                    key: "NOT_FULL_CHECKED_IN",
                    label: "Chưa check-in / Chưa đủ",
                    count: filterCounts.NOT_FULL_CHECKED_IN,
                    activeClass: "bg-warm-orange text-white border-warm-orange",
                  },
                  {
                    key: "DONATION_ONLY",
                    label: "Chỉ quyên góp",
                    count: filterCounts.DONATION_ONLY,
                    activeClass: "bg-rose-700 text-white border-rose-700",
                  },
                  {
                    key: "PENDING_ONLY",
                    label: "Đang chờ chuyển khoản",
                    count: filterCounts.PENDING_ONLY,
                    activeClass: "bg-amber-600 text-white border-amber-600",
                  },
                  {
                    key: "EXPIRED_ONLY",
                    label: "Hết hạn",
                    count: filterCounts.EXPIRED_ONLY,
                    activeClass: "bg-gray-600 text-white border-gray-600",
                  },
                ] as const
              ).map((tab) => {
                const isActive = checkinFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setCheckinFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      isActive
                        ? tab.activeClass
                        : "bg-warm-cream/60 text-warm-dark border-warm-sand hover:bg-warm-sand/40"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                        isActive ? "bg-white/20 text-white" : "bg-white text-warm-brown"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filterCounts.EXPIRED_ONLY > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setHideExpired((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    hideExpired
                      ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                      : "bg-white text-warm-dark border-warm-sand hover:bg-warm-cream"
                  }`}
                >
                  {hideExpired ? <EyeOff size={13} /> : <Eye size={13} />}
                  {hideExpired
                    ? `Đang ẩn ${filterCounts.EXPIRED_ONLY} đơn hết hạn`
                    : "Đang hiện đơn hết hạn"}
                </button>

                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={handleCleanupExpired}
                    disabled={cleaningExpired}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-60"
                  >
                    {cleaningExpired ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                    Dọn {filterCounts.EXPIRED_ONLY} đơn hết hạn
                  </button>
                )}
              </div>
            )}
          </div>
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
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-warm-cream/30 transition-colors">
                    <td className="p-4 font-mono font-medium text-warm-dark">{order.orderCode}</td>
                    <td className="p-4 font-medium text-warm-dark max-w-[260px] whitespace-normal">
                      <div>{order.customerName}</div>
                      {order.wishMessage && (
                        <div className="mt-1.5 p-2 rounded-lg bg-amber-50/80 border border-amber-200/70 text-[11px] leading-snug text-warm-brown space-y-1">
                          <p className={order.isWishHidden ? "line-through opacity-60 italic" : "italic"}>
                            &ldquo;{order.wishMessage}&rdquo;
                          </p>
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] text-amber-900/75">
                              {order.hideWishName ? "Ẩn danh" : "Hiện tên"}
                              {order.isWishHidden ? " • Đã ẩn khỏi web" : ""}
                            </span>
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => toggleWishVisibility(order)}
                                className="text-[10px] font-semibold underline text-warm-orange hover:text-warm-dark"
                              >
                                {order.isWishHidden ? "Hiện lại" : "Ẩn lời chúc"}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="text-warm-dark">{order.customerPhone || "—"}</div>
                      <div className="text-warm-brown text-xs">{order.customerEmail}</div>
                    </td>
                    <td className="p-4">
                      {order.ticketQuantity === 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          Chỉ quyên góp (0 vé)
                        </span>
                      ) : (
                        <div className="text-warm-dark font-medium">{order.ticketQuantity} vé</div>
                      )}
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
                          {(order.status === "PENDING" || order.status === "EXPIRED") && (
                            <button
                              onClick={() => confirmPayment(order.id, order.status === "EXPIRED")}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-warm-orange text-white rounded-lg text-xs font-medium hover:bg-warm-brown transition-colors"
                            >
                              <MailCheck size={14} /> Xác nhận tiền
                            </button>
                          )}
                          {(order.status === "PAID" || order.status === "CHECKED_IN") && (
                            <button
                              onClick={() => openResendModal(order)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors"
                            >
                              <Send size={13} /> {order.ticketQuantity === 0 ? "Gửi lại thiệp" : "Gửi lại vé"}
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
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={isSuperAdmin ? 7 : 6} className="p-8 text-center text-warm-brown">
                      {allOrders.length === 0 ? (
                        "Chưa có đơn hàng nào"
                      ) : (
                        <div className="space-y-3">
                          <p>Không tìm thấy khách hàng nào khớp với tìm kiếm hoặc bộ lọc hiện tại.</p>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery("");
                              setCheckinFilter("ALL");
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-warm-orange text-white text-xs font-semibold hover:bg-warm-brown transition-colors"
                          >
                            <X size={14} /> Xóa bộ lọc
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Sửa Email & Gửi lại vé (Super Admin) */}
      {resendOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-warm-sand p-6 md:p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setResendOrder(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-warm-brown hover:bg-warm-sand/40"
              aria-label="Đóng"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-playfair font-bold text-warm-dark mb-1">
              Sửa Email &amp; Gửi lại vé
            </h2>
            <p className="text-sm text-warm-brown mb-5">
              Khách: <strong className="text-warm-dark">{resendOrder.customerName}</strong> • Mã{" "}
              <span className="font-mono font-semibold text-warm-orange">{resendOrder.orderCode}</span>
            </p>

            <form onSubmit={handleResendTicket} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-warm-dark mb-1">
                  Email nhận vé (có thể sửa nếu khách nhập sai)
                </label>
                <input
                  type="email"
                  required
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 text-warm-dark"
                />
              </div>

              <p className="text-xs text-warm-brown">
                Hệ thống sẽ cập nhật email mới vào đơn hàng (nếu bạn có chỉnh sửa) và gửi lại ảnh vé
                kèm mã QR ngay lập tức.
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResendOrder(null)}
                  className="flex-1 py-3 rounded-xl border border-warm-sand text-warm-dark font-medium hover:bg-warm-cream transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={resending}
                  className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {resending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {resending ? "Đang gửi..." : "Gửi lại vé"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
