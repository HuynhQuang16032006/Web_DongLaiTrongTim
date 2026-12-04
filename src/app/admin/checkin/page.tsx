"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { Search, CheckCircle2, AlertCircle, ArrowLeft, Users, Loader2, Minus, Plus, Phone, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Html5QrcodeScanner } from "html5-qrcode";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import { playSuccessBeep, playErrorBeep } from "@/lib/sound";

interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  role: "SUPER_ADMIN" | "STAFF";
  mustChangePassword: boolean;
}

export default function CheckinPage() {
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdmin | null>(null);
  const [orderCode, setOrderCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [searchMatches, setSearchMatches] = useState<any[]>([]);
  const [hasSearchedList, setHasSearchedList] = useState(false);
  const [checkinCount, setCheckinCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const router = useRouter();

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const handleCheckTicketRef = useRef<any>(null);

  const fetchMe = useCallback(async () => {
    try {
      const res = await axios.get(`/api/admin/me?t=${Date.now()}`);
      setCurrentAdmin(res.data.admin);
    } catch {
      router.push("/admin");
    }
  }, [router]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const handleLogout = async () => {
    try {
      await axios.post("/api/admin/logout");
    } catch {}
    router.push("/admin");
  };

  const selectOrderForCheckin = (order: any) => {
    if (scannerRef.current && scannerRef.current.getState() !== 3) {
      try {
        scannerRef.current.pause(true);
      } catch {}
    }
    setOrderInfo(order);
    setOrderCode(order.orderCode);
    setSearchMatches([]);
    setHasSearchedList(false);
    setError("");
    const available = order.ticketQuantity - order.checkedInCount;
    setCheckinCount(Math.max(1, available));
    if (available > 0) {
      playSuccessBeep();
    } else {
      playErrorBeep();
    }
  };

  const handleCheckTicket = async (
    e?: React.FormEvent,
    scannedCode?: string,
    isLiveTyping = false
  ) => {
    if (e) e.preventDefault();
    const rawInput = (scannedCode || orderCode).trim();
    if (!rawInput) {
      setSearchMatches([]);
      setHasSearchedList(false);
      return;
    }

    setLoading(true);
    setError("");
    if (!isLiveTyping) {
      setOrderInfo(null);
      setSuccessMsg("");
    }

    try {
      const paramKey = scannedCode ? "code" : "q";
      const res = await axios.get(
        `/api/admin/checkin?${paramKey}=${encodeURIComponent(rawInput)}&t=${Date.now()}`
      );
      if (res.data.mode === "list" && Array.isArray(res.data.matches)) {
        setSearchMatches(res.data.matches);
        setHasSearchedList(true);
        if (!isLiveTyping && res.data.matches.length === 0) {
          playErrorBeep();
        }
      } else {
        const order = res.data.order || res.data;
        if (isLiveTyping) {
          // Khi đang gõ chưa bấm tìm, ngay cả nếu gõ đủ mã vé vẫn hiện danh sách để tránh nhảy bất ngờ
          setSearchMatches([order]);
          setHasSearchedList(true);
        } else {
          selectOrderForCheckin(order);
        }
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        window.location.href = "/admin";
        return;
      }
      if (!isLiveTyping) {
        playErrorBeep();
        setError(err.response?.data?.message || "Lỗi không xác định");
      } else {
        setSearchMatches([]);
        setHasSearchedList(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // Tự động lọc danh sách realtime khi Staff gõ tên / SĐT (debounce 250ms)
  useEffect(() => {
    if (orderInfo || successMsg) return;
    const trimmed = orderCode.trim();
    if (trimmed.length < 2) {
      setSearchMatches([]);
      setHasSearchedList(false);
      return;
    }

    const timer = setTimeout(() => {
      if (handleCheckTicketRef.current) {
        handleCheckTicketRef.current(undefined, undefined, true);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [orderCode, orderInfo, successMsg]);

  handleCheckTicketRef.current = handleCheckTicket;

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 }, rememberLastUsedCamera: true },
      false
    );

    scannerRef.current.render(
      (decodedText) => {
        setOrderCode(decodedText);
        if (scannerRef.current && scannerRef.current.getState() !== 3) {
          try {
            scannerRef.current.pause(true);
          } catch (e) {
            console.error("Lỗi khi pause scanner", e);
          }
        }
        if (handleCheckTicketRef.current) {
          handleCheckTicketRef.current(undefined, decodedText);
        }
      },
      () => {}
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, []);

  const submitCheckin = async () => {
    if (!orderCode || checkinCount <= 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await axios.post("/api/admin/checkin", {
        orderCode: orderCode.trim().toUpperCase(),
        checkinCount,
      });
      playSuccessBeep();
      setSuccessMsg(res.data.message);
      setOrderInfo(null);
      setOrderCode("");
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push("/admin");
        return;
      }
      playErrorBeep();
      setError(err.response?.data?.message || "Lỗi không xác định");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResumeScanner = () => {
    setSuccessMsg("");
    setOrderInfo(null);
    setSearchMatches([]);
    setHasSearchedList(false);
    setOrderCode("");
    setError("");
    if (scannerRef.current) {
      try {
        scannerRef.current.resume();
      } catch (e) {
        console.error("Lỗi khi resume scanner", e);
      }
    }
  };

  // Nhóm lịch sử check-in theo tên Admin để dễ theo dõi trên màn hình soát vé
  const groupedLogs: { adminName: string; count: number }[] = [];
  if (orderInfo?.checkinLogs) {
    for (const log of orderInfo.checkinLogs) {
      const existing = groupedLogs.find((item) => item.adminName === log.adminName);
      if (existing) existing.count += log.count;
      else groupedLogs.push({ adminName: log.adminName, count: log.count });
    }
  }

  return (
    <div className="min-h-screen bg-warm-cream p-6 pb-20">
      <div className="max-w-xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/dashboard"
            className="p-2 bg-white rounded-full shadow-sm text-warm-dark hover:bg-warm-sand"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-playfair font-bold text-warm-dark">Kiểm soát vé</h1>
            <p className="text-warm-brown text-sm">
              {currentAdmin
                ? `Đang check-in với tên: ${currentAdmin.displayName}`
                : "Quét mã QR hoặc nhập mã thủ công"}
            </p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-warm-sand">
          <div className={!orderInfo && !successMsg ? "block" : "hidden"}>
            <div className="mb-8 rounded-xl overflow-hidden border-2 border-warm-sand">
              <div id="qr-reader" className="w-full"></div>
            </div>

            <form onSubmit={handleCheckTicket} className="space-y-4">
              <div>
                <label className="block text-left text-sm font-medium text-warm-dark mb-1">
                  Tìm bằng Mã vé, Tên khách hoặc Số điện thoại
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 pr-24 rounded-xl border border-warm-sand bg-warm-cream/50 focus:outline-none focus:ring-2 focus:ring-warm-orange/50 tracking-wide"
                    placeholder="VD: DLTT..., Nguyễn Văn A, 0931..."
                    value={orderCode}
                    onChange={(e) => setOrderCode(e.target.value)}
                  />
                  {orderCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrderCode("");
                        setSearchMatches([]);
                        setHasSearchedList(false);
                        setError("");
                      }}
                      className="absolute right-12 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-warm-brown hover:bg-warm-sand/50 transition-colors"
                      aria-label="Xóa ô tìm kiếm"
                    >
                      <X size={16} />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-warm-dark text-white rounded-lg hover:bg-black transition-colors disabled:opacity-50 flex items-center gap-2"
                    aria-label="Tìm kiếm vé"
                  >
                    {loading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
                  </button>
                </div>
              </div>
            </form>

            {searchMatches.length > 0 && (
              <div className="mt-5 space-y-2.5 animate-in fade-in">
                <p className="text-xs font-semibold uppercase tracking-wider text-warm-brown">
                  Tìm thấy {searchMatches.length} vé — kiểm tra tên &amp; SĐT rồi chạm để chọn:
                </p>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {searchMatches.map((item) => {
                    const remaining = item.ticketQuantity - item.checkedInCount;
                    return (
                      <button
                        key={item.orderCode}
                        type="button"
                        onClick={() => selectOrderForCheckin(item)}
                        className="w-full text-left p-3.5 rounded-xl border border-warm-sand bg-warm-cream/40 hover:bg-warm-orange/10 hover:border-warm-orange/40 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-warm-dark truncate">{item.customerName}</p>
                          <div className="flex items-center gap-2 text-xs text-warm-brown mt-0.5 flex-wrap">
                            <span className="font-mono font-semibold text-warm-orange">{item.orderCode}</span>
                            {item.customerPhone && (
                              <span className="inline-flex items-center gap-1 font-medium text-warm-dark/80">
                                <Phone size={11} /> {item.customerPhone}
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                            remaining > 0
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : "bg-blue-100 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {item.checkedInCount}/{item.ticketQuantity} đã vào
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {hasSearchedList && searchMatches.length === 0 && !loading && !error && (
              <div className="mt-4 p-3.5 rounded-xl bg-warm-cream/60 border border-warm-sand text-center text-sm text-warm-brown">
                Không tìm thấy vé đã thanh toán nào khớp với{" "}
                <strong className="text-warm-dark">&quot;{orderCode.trim()}&quot;</strong>.
              </div>
            )}
          </div>

          {orderInfo && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 mt-6">
              <div className="text-center pb-6 border-b border-warm-sand">
                <p className="text-sm text-warm-brown uppercase tracking-wider mb-2">Thông tin vé</p>
                <h3 className="text-3xl font-bold text-warm-dark mb-1.5">{orderInfo.customerName}</h3>
                <div className="flex items-center justify-center gap-3 flex-wrap text-sm">
                  <span className="text-warm-orange font-mono font-semibold">{orderInfo.orderCode}</span>
                  {orderInfo.customerPhone && (
                    <span className="inline-flex items-center gap-1 text-warm-brown font-medium">
                      <Phone size={13} /> {orderInfo.customerPhone}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-warm-cream p-4 rounded-2xl">
                  <p className="text-sm text-warm-brown mb-1">Tổng số vé mua</p>
                  <p className="text-2xl font-bold text-warm-dark">{orderInfo.ticketQuantity}</p>
                </div>
                <div className="bg-warm-cream p-4 rounded-2xl">
                  <p className="text-sm text-warm-brown mb-1">Đã Check-in</p>
                  <p className="text-2xl font-bold text-green-600">{orderInfo.checkedInCount}</p>
                </div>
              </div>

              {groupedLogs.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                    Lịch sử check-in trước đó
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {groupedLogs.map((log) => (
                      <span
                        key={log.adminName}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white text-blue-900 border border-blue-200"
                      >
                        {log.adminName} - Checkin {log.count}/{orderInfo.ticketQuantity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {orderInfo.ticketQuantity - orderInfo.checkedInCount > 0 ? (
                <div className="bg-warm-orange/10 p-5 sm:p-6 rounded-2xl border border-warm-orange/20 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <label className="text-warm-dark font-medium flex items-center gap-2">
                      <Users size={18} className="text-warm-orange shrink-0" />
                      Số khách ĐANG CÓ MẶT
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCheckinCount((prev) => Math.max(1, prev - 1))}
                        disabled={checkinCount <= 1}
                        className="w-11 h-11 rounded-xl bg-white border border-warm-orange/40 text-warm-dark flex items-center justify-center hover:bg-warm-cream active:scale-95 transition-all disabled:opacity-40"
                        aria-label="Giảm số khách"
                      >
                        <Minus size={18} />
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
                        className="w-11 h-11 rounded-xl bg-warm-orange text-white flex items-center justify-center hover:bg-warm-brown active:scale-95 transition-all disabled:opacity-40"
                        aria-label="Tăng số khách"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={submitCheckin}
                    disabled={submitting}
                    className="w-full py-3.5 bg-warm-orange text-white font-bold rounded-xl hover:bg-warm-brown transition-colors flex items-center justify-center gap-2 disabled:opacity-50 text-base"
                  >
                    {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
                    Xác nhận cho {checkinCount} khách vào
                  </button>
                </div>
              ) : (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-center font-medium">
                  Tất cả khách của mã vé này đã check-in.
                </div>
              )}

              <button
                onClick={handleResumeScanner}
                className="w-full py-3 text-warm-brown font-medium hover:text-warm-dark transition-colors"
              >
                Hủy / Quét mã khác
              </button>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 rounded-xl flex items-start gap-3 bg-red-50 text-red-700 border border-red-200">
              <AlertCircle className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {successMsg && (
            <div className="mt-6 p-6 rounded-2xl bg-green-50 text-green-800 border border-green-200 text-center space-y-4">
              <CheckCircle2 size={48} className="mx-auto text-green-500" />
              <p className="font-bold text-lg">{successMsg}</p>
              <button
                onClick={handleResumeScanner}
                className="px-6 py-2 bg-green-600 text-white rounded-full text-sm font-medium hover:bg-green-700 transition-colors"
              >
                Tiếp tục quét
              </button>
            </div>
          )}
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
