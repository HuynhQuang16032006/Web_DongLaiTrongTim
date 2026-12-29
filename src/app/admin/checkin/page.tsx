"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Users,
  Loader2,
  Minus,
  Plus,
  Phone,
  X,
  QrCode,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import VietnameseQrScanner from "@/components/VietnameseQrScanner";
import { playSuccessBeep, playErrorBeep } from "@/lib/sound";

interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
}

interface CheckinLogItem {
  id: string;
  adminName: string;
  count: number;
  createdAt: string;
}

interface CheckinOrder {
  orderCode: string;
  customerName: string;
  customerPhone?: string;
  ticketQuantity: number;
  checkedInCount: number;
  status: string;
  checkinLogs?: CheckinLogItem[];
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}

function extractExactOrderCode(raw: string): string | null {
  const trimmed = raw.trim().toUpperCase();
  const match = trimmed.match(/^DLTT[A-Z0-9]{6}$/);
  return match ? match[0] : null;
}

function extractOrderCodeFromScan(raw: string): string | null {
  const match = raw.trim().match(/DLTT[a-zA-Z0-9]{6}/i);
  return match ? match[0].toUpperCase() : null;
}

export default function CheckinPage() {
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [allPaidOrders, setAllPaidOrders] = useState<CheckinOrder[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [showPendingList, setShowPendingList] = useState(false);
  const [listFilter, setListFilter] = useState<"PENDING_ONLY" | "ALL">("PENDING_ONLY");

  const [scanningLoading, setScanningLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderInfo, setOrderInfo] = useState<CheckinOrder | null>(null);
  const [checkinCount, setCheckinCount] = useState(1);
  const [undoCount, setUndoCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const fetchingOrdersRef = useRef(false);
  const activeOrderCodeRef = useRef<string | null>(null);
  const router = useRouter();

  const fetchMe = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/me?t=${Date.now()}`);
      setCurrentAdmin(res.data.admin);
    } catch {
      router.push("/admin");
    }
  }, [router]);

  const fetchPaidOrders = useCallback(
    async (manual = false) => {
      if (!manual && fetchingOrdersRef.current) return;
      fetchingOrdersRef.current = true;
      if (manual) setSyncing(true);
      try {
        const res = await axios.get(`/api/admin/checkin?all=1&t=${Date.now()}`);
        const nextOrders: CheckinOrder[] = res.data.orders || [];
        setAllPaidOrders(nextOrders);
      } catch (err: any) {
        if (err.response?.status === 401) {
          router.push("/admin");
        }
      } finally {
        fetchingOrdersRef.current = false;
        setLoadingList(false);
        if (manual) setSyncing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchMe();
    fetchPaidOrders();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchPaidOrders(false);
    }, 6000); // Tự động đồng bộ ngầm mỗi 6 giây khi tab đang mở

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchPaidOrders(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchMe, fetchPaidOrders]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const selectOrderForCheckin = useCallback((order: CheckinOrder) => {
    activeOrderCodeRef.current = order.orderCode;
    setOrderInfo(order);
    setSuccessMsg("");
    setError("");
    const available = order.ticketQuantity - order.checkedInCount;
    setCheckinCount(Math.max(1, available));
    setUndoCount(1);
    if (available > 0) {
      playSuccessBeep();
    } else {
      playErrorBeep();
    }
  }, []);

  // Xử lý khi quét QR bằng camera / chọn ảnh vé (ưu tiên tra tức thì 0ms trong danh sách đã tải sẵn trên máy)
  const lookupExactCode = useCallback(
    async (rawCode: string) => {
      const cleaned = rawCode.trim();
      if (!cleaned) return;

      const scannedCode = extractOrderCodeFromScan(cleaned);
      const localFound = scannedCode
        ? allPaidOrders.find((o) => o.orderCode === scannedCode)
        : undefined;

      if (localFound) {
        // Hiện tên khách và form xác nhận TỨC THÌ 0ms không phải đợi mạng
        selectOrderForCheckin(localFound);

        // Đồng bộ ngầm số lượt check-in mới nhất từ server (tránh lệch nếu Staff khác vừa quét 1-2 giây trước)
        axios
          .get(`/api/admin/checkin?code=${encodeURIComponent(localFound.orderCode)}&t=${Date.now()}`)
          .then((res) => {
            const fresh: CheckinOrder | undefined = res.data?.order || res.data;
            if (fresh && fresh.orderCode === activeOrderCodeRef.current) {
              setOrderInfo(fresh);
              setCheckinCount((prev) => {
                const available = fresh.ticketQuantity - fresh.checkedInCount;
                if (available <= 0) return 1;
                return Math.min(prev, available);
              });
              setAllPaidOrders((prevList) =>
                prevList.map((item) => (item.orderCode === fresh.orderCode ? fresh : item))
              );
            }
          })
          .catch(() => {});
        return;
      }

      // Dự phòng gọi server nếu là vé mới vừa thanh toán vài giây chưa kịp đồng bộ hoặc mã không hợp lệ
      setScanningLoading(true);
      setError("");
      activeOrderCodeRef.current = null;
      setOrderInfo(null);
      setSuccessMsg("");

      try {
        const res = await axios.get(
          `/api/admin/checkin?code=${encodeURIComponent(cleaned)}&t=${Date.now()}`
        );
        const order: CheckinOrder = res.data.order || res.data;
        selectOrderForCheckin(order);
      } catch (err: any) {
        if (err.response?.status === 401) {
          window.location.href = "/admin";
          return;
        }
        playErrorBeep();
        setError(err.response?.data?.message || "Không tìm thấy vé hợp lệ");
      } finally {
        setScanningLoading(false);
      }
    },
    [allPaidOrders, selectOrderForCheckin]
  );

  // Thống kê nhanh hiển thị trên header
  const stats = useMemo(() => {
    let totalTickets = 0;
    let totalCheckedIn = 0;
    let pendingOrdersCount = 0;

    for (const o of allPaidOrders) {
      totalTickets += o.ticketQuantity;
      totalCheckedIn += o.checkedInCount;
      if (o.checkedInCount < o.ticketQuantity) {
        pendingOrdersCount++;
      }
    }

    return { totalTickets, totalCheckedIn, pendingOrdersCount };
  }, [allPaidOrders]);

  // LỌC TỨC THÌ 0ms ngay trên trình duyệt (y hệt Dashboard, không cần đợi mạng)
  const filteredOrders = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);
    const digitsQuery = searchQuery.replace(/\D/g, "");

    return allPaidOrders.filter((order) => {
      // Khi đang gõ tìm kiếm -> luôn tìm trên TẤT CẢ vé đã thanh toán (kể cả đã check-in để tránh báo nhầm không thấy)
      if (!normalizedQuery) {
        if (listFilter === "PENDING_ONLY" && order.checkedInCount >= order.ticketQuantity) {
          return false;
        }
        return true;
      }

      const nameMatch = normalizeText(order.customerName || "").includes(normalizedQuery);
      const codeMatch = (order.orderCode || "").toLowerCase().includes(normalizedQuery);
      const phoneClean = (order.customerPhone || "").replace(/\D/g, "");
      const phoneMatch = digitsQuery.length > 0 && phoneClean.includes(digitsQuery);

      return nameMatch || codeMatch || phoneMatch;
    });
  }, [allPaidOrders, searchQuery, listFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exactCode = extractExactOrderCode(searchQuery);
    if (exactCode) {
      // Nhập đủ chính xác mã vé duy nhất 10 ký tự DLTTxxxxxx -> mở thẳng xác nhận
      const localFound = allPaidOrders.find((o) => o.orderCode === exactCode);
      if (localFound) {
        selectOrderForCheckin(localFound);
      } else {
        lookupExactCode(exactCode);
      }
      return;
    }
    // Tên / SĐT / 1 phần mã vé -> luôn mở danh sách lọc để Staff chủ động chọn
    setShowPendingList(true);
  };

  const submitCheckin = async () => {
    if (!orderInfo || checkinCount <= 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await axios.post("/api/admin/checkin", {
        orderCode: orderInfo.orderCode,
        checkinCount,
      });
      const checkedCode = orderInfo.orderCode;
      const checkedQty = checkinCount;
      playSuccessBeep();
      setSuccessMsg(res.data.message);
      activeOrderCodeRef.current = null;
      setOrderInfo(null);
      setSearchQuery("");
      // Cập nhật ngay trên danh sách máy để số liệu Header và danh sách phản hồi tức thì
      setAllPaidOrders((prevList) =>
        prevList.map((item) => {
          if (item.orderCode !== checkedCode) return item;
          const nextCheckedIn = Math.min(item.ticketQuantity, item.checkedInCount + checkedQty);
          return {
            ...item,
            checkedInCount: nextCheckedIn,
            status: nextCheckedIn >= item.ticketQuantity ? "CHECKED_IN" : item.status,
          };
        })
      );
      fetchPaidOrders(false);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/admin");
        return;
      }
      playErrorBeep();
      setError(err.response?.data?.message || "Lỗi không xác định");
      fetchPaidOrders(false);
    } finally {
      setSubmitting(false);
    }
  };

  const submitUndoCheckin = async () => {
    if (!orderInfo || undoCount <= 0 || currentAdmin?.role !== "SUPER_ADMIN") return;
    const nextCount = Math.max(0, orderInfo.checkedInCount - undoCount);
    if (
      !confirm(
        `Xác nhận hoàn tác bớt ${undoCount} vé cho ${orderInfo.customerName} (${orderInfo.orderCode})?\nSố vé đã check-in sẽ giảm từ ${orderInfo.checkedInCount}/${orderInfo.ticketQuantity} xuống ${nextCount}/${orderInfo.ticketQuantity}.`
      )
    ) {
      return;
    }

    setUndoing(true);
    setError("");
    try {
      const res = await axios.patch("/api/admin/checkin", {
        orderCode: orderInfo.orderCode,
        undoCount,
      });
      const updatedOrder: CheckinOrder = res.data.order;
      setOrderInfo(updatedOrder);
      const nextAvailable = updatedOrder.ticketQuantity - updatedOrder.checkedInCount;
      setCheckinCount(Math.max(1, nextAvailable));
      setUndoCount(1);
      setAllPaidOrders((prevList) =>
        prevList.map((item) => (item.orderCode === updatedOrder.orderCode ? updatedOrder : item))
      );
      toast.success(res.data.message || "Đã hoàn tác check-in thành công!");
      fetchPaidOrders(false);
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/admin");
        return;
      }
      playErrorBeep();
      const msg = err.response?.data?.message || "Không thể hoàn tác check-in";
      setError(msg);
      toast.error(msg);
      fetchPaidOrders(false);
    } finally {
      setUndoing(false);
    }
  };

  const handleResumeScanner = () => {
    activeOrderCodeRef.current = null;
    setSuccessMsg("");
    setOrderInfo(null);
    setError("");
  };

  // Nhóm lịch sử check-in (tách rõ lượt check-in cộng và lượt hoàn tác trừ)
  const groupedLogs: { adminName: string; count: number }[] = [];
  const undoLogs: { adminName: string; count: number }[] = [];
  if (orderInfo?.checkinLogs) {
    for (const log of orderInfo.checkinLogs) {
      if (log.count < 0) {
        const existingUndo = undoLogs.find((item) => item.adminName === log.adminName);
        if (existingUndo) existingUndo.count += Math.abs(log.count);
        else undoLogs.push({ adminName: log.adminName, count: Math.abs(log.count) });
      } else if (log.count > 0) {
        const existing = groupedLogs.find((item) => item.adminName === log.adminName);
        if (existing) existing.count += log.count;
        else groupedLogs.push({ adminName: log.adminName, count: log.count });
      }
    }
  }

  const hasSearchText = searchQuery.trim().length > 0;
  const shouldShowListOnMobile = hasSearchText || showPendingList;

  return (
    <div className="min-h-screen bg-warm-cream p-4 sm:p-6 pb-20">
      <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/admin/dashboard"
              className="p-2.5 bg-white rounded-full shadow-sm text-warm-dark hover:bg-warm-sand transition-colors shrink-0"
              aria-label="Quay lại Dashboard"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-playfair font-bold text-warm-dark leading-tight">
                Kiểm soát vé
              </h1>
              <p className="text-warm-brown text-xs sm:text-sm">
                {currentAdmin
                  ? `Đang check-in: ${currentAdmin.displayName}`
                  : "Quét QR hoặc tìm nhanh theo tên / SĐT"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-warm-sand shadow-sm text-xs sm:text-sm font-semibold text-warm-dark">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                Đã vào:{" "}
                <strong className="text-blue-600">
                  {stats.totalCheckedIn}/{stats.totalTickets}
                </strong>{" "}
                vé
              </span>
            </div>
            <button
              type="button"
              onClick={() => fetchPaidOrders(true)}
              disabled={syncing}
              className="p-2.5 bg-white rounded-full border border-warm-sand text-warm-dark hover:bg-warm-sand/30 transition-colors shadow-sm"
              title="Đồng bộ danh sách ngay"
              aria-label="Đồng bộ danh sách ngay"
            >
              <RefreshCw size={16} className={syncing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Layout thích ứng đa thiết bị: 1 cột trên Điện thoại, 2 cột song song trên iPad/Laptop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* CỘT TRÁI: Camera quét QR (ẩn tạm trên mobile khi đang hiện form xác nhận để đỡ phải cuộn) */}
          <div
            className={`lg:col-span-5 bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-warm-sand ${
              orderInfo || successMsg ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-bold text-warm-dark flex items-center gap-2 text-base">
                <QrCode size={18} className="text-warm-orange" />
                Quét mã QR vé
              </h2>
            </div>

            <VietnameseQrScanner
              mode="camera-first"
              paused={Boolean(orderInfo || successMsg)}
              onScanSuccess={(decodedText) => lookupExactCode(decodedText)}
            />

            {scanningLoading && (
              <div className="mt-4 p-3 rounded-xl bg-warm-cream flex items-center justify-center gap-2 text-sm text-warm-brown">
                <Loader2 size={16} className="animate-spin text-warm-orange" />
                Đang kiểm tra mã QR...
              </div>
            )}
          </div>

          {/* CỘT PHẢI: Tìm nhanh 0ms + Danh sách chọn / Màn hình xác nhận check-in */}
          <div className="lg:col-span-7 bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-warm-sand space-y-5">
            {/* Trạng thái 1: Màn hình xác nhận Check-in của 1 khách đã chọn */}
            {orderInfo && (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                <div className="text-center pb-5 border-b border-warm-sand">
                  <p className="text-xs text-warm-brown uppercase tracking-wider mb-1.5">
                    Xác nhận thông tin khách
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-warm-dark mb-1.5">
                    {orderInfo.customerName}
                  </h3>
                  <div className="flex items-center justify-center gap-3 flex-wrap text-sm">
                    <span className="text-warm-orange font-mono font-semibold bg-warm-orange/10 px-2.5 py-0.5 rounded-full">
                      {orderInfo.orderCode}
                    </span>
                    {orderInfo.customerPhone && (
                      <span className="inline-flex items-center gap-1 text-warm-dark font-medium">
                        <Phone size={13} className="text-warm-brown" /> {orderInfo.customerPhone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 text-center">
                  <div className="bg-warm-cream p-4 rounded-2xl">
                    <p className="text-xs sm:text-sm text-warm-brown mb-1">Tổng số vé mua</p>
                    <p className="text-2xl sm:text-3xl font-bold text-warm-dark">
                      {orderInfo.ticketQuantity}
                    </p>
                  </div>
                  <div className="bg-warm-cream p-4 rounded-2xl">
                    <p className="text-xs sm:text-sm text-warm-brown mb-1">Đã Check-in</p>
                    <p className="text-2xl sm:text-3xl font-bold text-green-600">
                      {orderInfo.checkedInCount}
                    </p>
                  </div>
                </div>

                {(groupedLogs.length > 0 || undoLogs.length > 0) && (
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                      Lịch sử check-in trước đó
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {groupedLogs.map((log) => (
                        <span
                          key={`in-${log.adminName}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white text-blue-900 border border-blue-200"
                        >
                          {log.adminName} - Checkin {log.count}/{orderInfo.ticketQuantity}
                        </span>
                      ))}
                      {undoLogs.map((log) => (
                        <span
                          key={`undo-${log.adminName}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200"
                        >
                          {log.adminName} - Hoàn tác {log.count} vé
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {orderInfo.ticketQuantity - orderInfo.checkedInCount > 0 ? (
                  <div className="bg-warm-orange/10 p-4 sm:p-6 rounded-2xl border border-warm-orange/20 space-y-4">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <label className="text-warm-dark font-semibold flex items-center gap-2 text-sm sm:text-base">
                        <Users size={18} className="text-warm-orange shrink-0" />
                        Số khách ĐANG CÓ MẶT
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCheckinCount((prev) => Math.max(1, prev - 1))}
                          disabled={checkinCount <= 1}
                          className="w-12 h-12 rounded-xl bg-white border border-warm-orange/40 text-warm-dark flex items-center justify-center hover:bg-warm-cream active:scale-95 transition-all disabled:opacity-40"
                          aria-label="Giảm số khách"
                        >
                          <Minus size={20} />
                        </button>
                        <span className="w-12 text-center text-2xl font-bold text-warm-dark select-none">
                          {checkinCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckinCount((prev) =>
                              Math.min(orderInfo.ticketQuantity - orderInfo.checkedInCount, prev + 1)
                            )
                          }
                          disabled={checkinCount >= orderInfo.ticketQuantity - orderInfo.checkedInCount}
                          className="w-12 h-12 rounded-xl bg-warm-orange text-white flex items-center justify-center hover:bg-warm-brown active:scale-95 transition-all disabled:opacity-40"
                          aria-label="Tăng số khách"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={submitCheckin}
                      disabled={submitting}
                      className="w-full py-4 bg-warm-orange text-white font-bold rounded-xl hover:bg-warm-brown active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-base shadow-md"
                    >
                      {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
                      Xác nhận cho {checkinCount} khách vào
                    </button>
                  </div>
                ) : (
                  <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-center font-medium text-sm sm:text-base">
                    Tất cả khách của mã vé này đã check-in đủ.
                  </div>
                )}

                {/* Nút Hoàn tác check-in — CHỈ hiện với tài khoản SUPER_ADMIN (ẩn hoàn toàn trên iPad Staff tự check-in) */}
                {currentAdmin?.role === "SUPER_ADMIN" && orderInfo.checkedInCount > 0 && (
                  <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 sm:p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-semibold text-amber-950 flex items-center gap-1.5">
                        <RotateCcw size={15} className="text-amber-700 shrink-0" />
                        Hoàn tác check-in (Super Admin)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUndoCount((prev) => Math.max(1, prev - 1))}
                          disabled={undoCount <= 1 || undoing}
                          className="w-8 h-8 rounded-lg bg-white border border-amber-300 text-amber-900 flex items-center justify-center hover:bg-amber-100 disabled:opacity-40"
                          aria-label="Giảm số vé hoàn tác"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-amber-950 select-none">
                          {undoCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setUndoCount((prev) => Math.min(orderInfo.checkedInCount, prev + 1))
                          }
                          disabled={undoCount >= orderInfo.checkedInCount || undoing}
                          className="w-8 h-8 rounded-lg bg-white border border-amber-300 text-amber-900 flex items-center justify-center hover:bg-amber-100 disabled:opacity-40"
                          aria-label="Tăng số vé hoàn tác"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={submitUndoCheckin}
                      disabled={undoing}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {undoing ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <RotateCcw size={15} />
                      )}
                      Hoàn tác bớt {undoCount} vé (còn {Math.max(0, orderInfo.checkedInCount - undoCount)}/{orderInfo.ticketQuantity} đã vào)
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleResumeScanner}
                  className="w-full py-3 rounded-xl border border-warm-sand text-warm-brown font-medium hover:bg-warm-cream hover:text-warm-dark transition-colors"
                >
                  ← Quay lại danh sách / Quét mã khác
                </button>
              </div>
            )}

            {/* Trạng thái 2: Màn hình báo Check-in thành công */}
            {!orderInfo && successMsg && (
              <div className="py-8 px-4 rounded-2xl bg-green-50 text-green-800 border border-green-200 text-center space-y-4 animate-in fade-in zoom-in-95">
                <CheckCircle2 size={52} className="mx-auto text-green-500" />
                <p className="font-bold text-lg">{successMsg}</p>
                <button
                  type="button"
                  onClick={handleResumeScanner}
                  className="px-7 py-3 bg-green-600 text-white rounded-full text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
                >
                  Tiếp tục soát vé tiếp theo
                </button>
              </div>
            )}

            {/* Trạng thái 3: Thanh tìm kiếm tức thì 0ms & Danh sách lọc khách */}
            {!orderInfo && !successMsg && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <label
                      htmlFor="checkin-search-input"
                      className="text-sm font-bold text-warm-dark flex items-center gap-1.5"
                    >
                      <Search size={16} className="text-warm-orange" />
                      Tìm nhanh theo Tên, SĐT hoặc Mã vé
                    </label>
                    <span className="text-xs text-warm-brown">
                      {loadingList ? "Đang tải..." : `${allPaidOrders.length} đơn đã thanh toán`}
                    </span>
                  </div>

                  <form onSubmit={handleSearchSubmit} className="relative">
                    <Search
                      size={18}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-brown pointer-events-none"
                    />
                    <input
                      id="checkin-search-input"
                      type="text"
                      autoComplete="off"
                      className="w-full pl-10 pr-11 py-3.5 rounded-xl border border-warm-sand bg-warm-cream/40 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 text-base text-warm-dark placeholder:text-warm-brown/60"
                      placeholder="Gõ tên không dấu, SĐT hoặc mã DLTT..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (error) setError("");
                      }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setError("");
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-warm-brown hover:bg-warm-sand/60 transition-colors"
                        aria-label="Xóa từ khóa"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </form>
                </div>

                {/* Nút bật/tắt nhanh danh sách trên Mobile (trên iPad/Laptop luôn mở sẵn cho tiện) */}
                {!hasSearchText && (
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setListFilter("PENDING_ONLY");
                          setShowPendingList(true);
                        }}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                          listFilter === "PENDING_ONLY" && shouldShowListOnMobile
                            ? "bg-warm-orange text-white border-warm-orange"
                            : "bg-warm-cream/70 text-warm-dark border-warm-sand hover:bg-warm-sand/40"
                        }`}
                      >
                        Khách chưa vào ({stats.pendingOrdersCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setListFilter("ALL");
                          setShowPendingList(true);
                        }}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                          listFilter === "ALL" && shouldShowListOnMobile
                            ? "bg-warm-dark text-white border-warm-dark"
                            : "bg-warm-cream/70 text-warm-dark border-warm-sand hover:bg-warm-sand/40"
                        }`}
                      >
                        Tất cả ({allPaidOrders.length})
                      </button>
                    </div>

                    {showPendingList && (
                      <button
                        type="button"
                        onClick={() => setShowPendingList(false)}
                        className="lg:hidden text-xs text-warm-brown underline hover:text-warm-dark"
                      >
                        Thu gọn
                      </button>
                    )}
                  </div>
                )}

                {/* Danh sách khách lọc tức thì 0ms */}
                <div className={`${shouldShowListOnMobile ? "block" : "hidden lg:block"} space-y-2.5`}>
                  <div className="flex items-center justify-between text-xs text-warm-brown">
                    <span className="font-semibold uppercase tracking-wider">
                      {hasSearchText
                        ? `Khớp ${filteredOrders.length} khách — chạm đúng tên & SĐT để check-in:`
                        : listFilter === "PENDING_ONLY"
                        ? `Chưa check-in đủ (${filteredOrders.length} đơn):`
                        : `Toàn bộ vé đã thanh toán (${filteredOrders.length} đơn):`}
                    </span>
                  </div>

                  {loadingList ? (
                    <div className="py-10 flex items-center justify-center gap-2 text-sm text-warm-brown">
                      <Loader2 size={18} className="animate-spin text-warm-orange" />
                      Đang tải danh sách khách...
                    </div>
                  ) : filteredOrders.length > 0 ? (
                    <div className="space-y-2 max-h-[420px] lg:max-h-[480px] overflow-y-auto pr-1">
                      {filteredOrders.map((item) => {
                        const remaining = item.ticketQuantity - item.checkedInCount;
                        return (
                          <button
                            key={item.orderCode}
                            type="button"
                            onClick={() => selectOrderForCheckin(item)}
                            className="w-full text-left p-3.5 rounded-2xl border border-warm-sand bg-warm-cream/30 hover:bg-warm-orange/10 hover:border-warm-orange/40 active:scale-[0.99] transition-all flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-warm-dark text-sm sm:text-base truncate">
                                {item.customerName}
                              </p>
                              <div className="flex items-center gap-2.5 text-xs text-warm-brown mt-1 flex-wrap">
                                <span className="font-mono font-semibold text-warm-orange">
                                  {item.orderCode}
                                </span>
                                {item.customerPhone && (
                                  <span className="inline-flex items-center gap-1 font-medium text-warm-dark/80">
                                    <Phone size={11} /> {item.customerPhone}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border ${
                                remaining > 0
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : "bg-blue-50 text-blue-800 border-blue-200"
                              }`}
                            >
                              {item.checkedInCount}/{item.ticketQuantity} đã vào
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-warm-cream/50 border border-warm-sand text-center text-sm text-warm-brown">
                      {hasSearchText ? (
                        <>
                          Không tìm thấy vé đã thanh toán nào khớp với{" "}
                          <strong className="text-warm-dark">&quot;{searchQuery.trim()}&quot;</strong>.
                        </>
                      ) : (
                        "Tất cả khách đã thanh toán đều đã check-in đủ!"
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl flex items-start gap-3 bg-red-50 text-red-700 border border-red-200">
                <AlertCircle className="shrink-0 mt-0.5" size={18} />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {currentAdmin && (
        <ChangePasswordModal
          open={currentAdmin.mustChangePassword}
          forced
          adminName={`${currentAdmin.displayName} (${currentAdmin.username})`}
          onSuccess={fetchMe}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
