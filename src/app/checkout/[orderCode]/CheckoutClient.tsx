"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Loader2,
  Download,
  MessageCircle,
  Phone,
} from "lucide-react";
import CopyButton from "./CopyButton";
import axios from "axios";
import { toast } from "sonner";

interface OrderData {
  orderCode: string;
  customerName: string;
  ticketQuantity: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

function getInitialStatus(rawStatus: string, createdAt: string): "PENDING" | "PAID" | "EXPIRED" {
  if (rawStatus === "PAID" || rawStatus === "CHECKED_IN") return "PAID";
  if (rawStatus === "EXPIRED" || rawStatus === "CANCELLED") return "EXPIRED";
  const endTime = new Date(createdAt).getTime() + 10 * 60 * 1000;
  if (Date.now() > endTime) return "EXPIRED";
  return "PENDING";
}

function isAppleTouchDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export default function CheckoutClient({ order }: { order: OrderData }) {
  const router = useRouter();
  const [status, setStatus] = useState<"PENDING" | "PAID" | "EXPIRED">(() =>
    getInitialStatus(order.status, order.createdAt)
  );
  const [timeLeft, setTimeLeft] = useState(() => {
    const diff = Math.floor((new Date(order.createdAt).getTime() + 10 * 60 * 1000 - Date.now()) / 1000);
    return Math.max(0, diff);
  });
  const [ticketImgLoaded, setTicketImgLoaded] = useState(false);
  const [qrImgLoaded, setQrImgLoaded] = useState(false);
  const [savingTicket, setSavingTicket] = useState(false);
  const [savingQr, setSavingQr] = useState(false);

  const bankName = "MB Bank";
  const accNo = "6070607062006";
  const accName = "HUYNH NHAT QUANG";
  const isDonationOnly = order.ticketQuantity === 0;
  // Dùng trực tiếp ảnh PNG thật sinh từ server (chuẩn EMVCo VietQR Napas 247)
  // giúp iPhone nhấn giữ "Lưu vào Ảnh" và nút "Lưu ảnh mã QR" hoạt động 100%
  const qrDownloadApiUrl = `/api/orders/${order.orderCode}/qr`;
  const ticketUrl = `/api/orders/${order.orderCode}/ticket`;

  // Tải sẵn file PNG vào bộ nhớ để khi bấm nút trên iPhone có thể gọi navigator.share()
  // NGAY LẬP TỨC (0ms) trong cùng user-gesture, không bị iOS Safari chặn NotAllowedError
  const preloadedFilesRef = useRef<Record<string, File>>({});

  useEffect(() => {
    const targetUrl = status === "PAID" ? ticketUrl : status === "PENDING" ? qrDownloadApiUrl : null;
    if (!targetUrl) return;
    if (preloadedFilesRef.current[targetUrl]) return;

    const filename =
      status === "PAID"
        ? isDonationOnly
          ? `thiep-tri-an-dong-lai-trong-tim-${order.orderCode}.png`
          : `ve-dong-lai-trong-tim-${order.orderCode}.png`
        : `qr-chuyen-khoan-${order.orderCode}.png`;

    let active = true;
    fetch(targetUrl)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!active || !blob) return;
        preloadedFilesRef.current[targetUrl] = new File([blob], filename, { type: "image/png" });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [status, ticketUrl, qrDownloadApiUrl, isDonationOnly, order.orderCode]);

  const isCheckingStatusRef = useRef(false);

  const checkOrderStatus = useCallback(async () => {
    if (isCheckingStatusRef.current) return;
    isCheckingStatusRef.current = true;
    try {
      const res = await axios.get(`/api/orders/${order.orderCode}/status?t=${Date.now()}`);
      if (res.data.status === "PAID" || res.data.status === "CHECKED_IN") {
        setStatus("PAID");
      } else if (res.data.status === "EXPIRED") {
        setStatus("EXPIRED");
      }
    } catch (e) {
      console.error("Polling error", e);
    } finally {
      isCheckingStatusRef.current = false;
    }
  }, [order.orderCode]);

  // Đếm ngược 10 phút khi đơn đang PENDING
  useEffect(() => {
    if (status !== "PENDING") return;

    const endTime = new Date(order.createdAt).getTime() + 10 * 60 * 1000;

    const countdownInterval = setInterval(() => {
      const now = Date.now();
      const difference = endTime - now;

      if (difference <= 0) {
        setTimeLeft(0);
        // Kiểm tra ngay với server trước khi chốt EXPIRED (phòng khách vừa chuyển lúc 9:58)
        checkOrderStatus();
        clearInterval(countdownInterval);
      } else {
        setTimeLeft(Math.floor(difference / 1000));
      }
    }, 1000);

    return () => {
      clearInterval(countdownInterval);
    };
  }, [order.createdAt, status, checkOrderStatus]);

  // Kiểm tra trạng thái thanh toán:
  // - Khi PENDING: poll mỗi 4 giây (tạm dừng khi ẩn tab) + check TỨC THÌ ngay khi khách từ App Ngân hàng quay lại tab
  // - Khi EXPIRED trong 5 phút đầu sau khi hết giờ: tiếp tục check âm thầm mỗi 5 giây (và khi quay lại tab)
  //   để nếu tiền SePay về trễ vài giây sau phút thứ 10, màn hình vẫn tự chuyển sang "Thanh toán thành công!"
  useEffect(() => {
    if (status === "PAID") return;

    const graceUntil = new Date(order.createdAt).getTime() + 15 * 60 * 1000;
    if (status === "EXPIRED" && Date.now() > graceUntil) return;

    const intervalMs = status === "PENDING" ? 4000 : 5000;

    const pollingInterval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (status === "EXPIRED" && Date.now() > graceUntil) {
        clearInterval(pollingInterval);
        return;
      }
      checkOrderStatus();
    }, intervalMs);

    const handleReturnToTab = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      if (status === "EXPIRED" && Date.now() > graceUntil) return;
      checkOrderStatus();
    };

    document.addEventListener("visibilitychange", handleReturnToTab);
    window.addEventListener("focus", handleReturnToTab);

    return () => {
      clearInterval(pollingInterval);
      document.removeEventListener("visibilitychange", handleReturnToTab);
      window.removeEventListener("focus", handleReturnToTab);
    };
  }, [order.createdAt, status, checkOrderStatus]);

  /**
   * Lưu ảnh thông minh cho cả iPhone, Android và Máy tính:
   * - Trên iPhone/iPad: dùng file PNG đã tải sẵn trong RAM để mở Share Sheet NGAY LẬP TỨC (0ms)
   *   bấm 1 chạm "Lưu hình ảnh" vào thẳng Album Ảnh mà không bị iOS hủy user-gesture.
   * - Nếu trình duyệt trong app (Zalo/Messenger) chặn Share Sheet: hướng dẫn nhấn giữ trực tiếp lên ảnh PNG (luôn hoạt động).
   * - Trên Android / PC: tải file PNG trực tiếp về máy kèm thông báo xác nhận.
   */
  const saveImageToDevice = async ({
    fetchUrl,
    filename,
    shareTitle,
    successToast,
    setBusy,
  }: {
    fetchUrl: string;
    filename: string;
    shareTitle: string;
    successToast: string;
    setBusy: (v: boolean) => void;
  }) => {
    const isApple = isAppleTouchDevice();
    const cachedFile = preloadedFilesRef.current[fetchUrl];

    // Ưu tiên gọi navigator.share ĐỒNG BỘ ngay lập tức bằng file PNG đã tải sẵn (quan trọng nhất cho iPhone/iPad!)
    if (
      isApple &&
      cachedFile &&
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [cachedFile] })
    ) {
      setBusy(true);
      try {
        await navigator.share({
          files: [cachedFile],
          title: shareTitle,
        });
        toast.success(successToast);
        return;
      } catch (shareErr: unknown) {
        if (shareErr instanceof Error && shareErr.name === "AbortError") {
          return;
        }
        // Nếu bị trình duyệt trong app (Zalo/FB) chặn Share Sheet, rơi xuống fallback bên dưới
      } finally {
        setBusy(false);
      }
    }

    setBusy(true);
    try {
      let file = cachedFile;
      if (!file) {
        const response = await fetch(fetchUrl);
        if (!response.ok) {
          throw new Error("Không thể tải ảnh lúc này");
        }
        const blob = await response.blob();
        file = new File([blob], filename, { type: "image/png" });
        preloadedFilesRef.current[fetchUrl] = file;
      }

      if (
        isApple &&
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: shareTitle,
          });
          toast.success(successToast);
          return;
        } catch (shareErr: unknown) {
          if (shareErr instanceof Error && shareErr.name === "AbortError") {
            return;
          }
        }
      }

      if (isApple) {
        // Trên trình duyệt in-app iOS (Zalo/Messenger) không hỗ trợ Share Sheet lẫn blob download:
        // Nhấn giữ trực tiếp lên ảnh PNG phía trên sẽ hiện ngay "Lưu vào Ảnh"
        toast.info("Trên iPhone, bạn hãy nhấn giữ trực tiếp lên ảnh phía trên rồi chọn \"Lưu vào Ảnh\" nhé!");
        return;
      }

      // Android & Máy tính (Windows/Mac): tải file PNG trực tiếp
      const objectUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      toast.success(successToast);
    } catch {
      toast.error("Không thể tự động tải ảnh. Bạn hãy nhấn giữ trực tiếp lên ảnh để lưu nhé!");
    } finally {
      setBusy(false);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (status === "PAID") {

    return (
      <div className="flex-1 p-6 md:p-10 bg-white flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 size={36} />
        </div>
        <h2 className="text-3xl font-playfair font-bold text-warm-dark mb-2">
          {isDonationOnly ? "Cảm ơn tấm lòng vàng của bạn!" : "Thanh toán thành công!"}
        </h2>
        <p className="text-warm-brown text-sm md:text-base mb-6 max-w-lg">
          {isDonationOnly ? (
            <>
              Cảm ơn <strong>{order.customerName}</strong> đã đóng góp{" "}
              <strong>{new Intl.NumberFormat("vi-VN").format(order.totalAmount)}đ</strong> (Mã{" "}
              <span className="font-mono font-semibold text-warm-dark">{order.orderCode}</span>) gửi trọn về{" "}
              <strong>Làng Trẻ em SOS Gò Vấp</strong>. Thiệp Tri Ân điện tử đã được gửi đến email của bạn — bạn có thể lưu ảnh bên dưới làm kỷ niệm nhé!
            </>
          ) : (
            <>
              Cảm ơn <strong>{order.customerName}</strong> ({order.ticketQuantity} vé • Mã{" "}
              <span className="font-mono font-semibold text-warm-dark">{order.orderCode}</span>). Vé điện tử đã
              được gửi đến email của bạn — bạn hãy lưu ảnh vé bên dưới về Album ảnh để check-in và gọi nước tại đêm nhạc!
            </>
          )}
        </p>

        {/* Ảnh vé điện tử thật hoặc Thiệp Tri Ân đóng góp */}
        <div
          className={`w-full ${
            isDonationOnly ? "max-w-md" : "max-w-2xl"
          } mb-3 rounded-2xl overflow-hidden border border-warm-sand bg-warm-cream/40 shadow-md p-2 relative`}
        >
          {!ticketImgLoaded && (
            <div
              className={`${
                isDonationOnly ? "aspect-[4/5]" : "aspect-[2/1]"
              } w-full flex flex-col items-center justify-center gap-2 text-warm-brown`}
            >
              <Loader2 size={28} className="animate-spin text-warm-orange" />
              <span className="text-sm">
                {isDonationOnly ? "Đang tạo Thiệp Tri Ân của bạn..." : "Đang tạo ảnh vé của bạn..."}
              </span>
            </div>
          )}
          <img
            src={ticketUrl}
            alt={
              isDonationOnly
                ? `Thiệp Tri Ân Đọng Lại Trong Tim 2027 - ${order.orderCode}`
                : `Vé tham dự Đọng Lại Trong Tim - ${order.orderCode}`
            }
            onLoad={() => setTicketImgLoaded(true)}
            className={`w-full h-auto rounded-xl transition-opacity duration-300 ${
              ticketImgLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
            }`}
          />
        </div>

        <p className="text-xs text-warm-brown/80 mb-6">
          {isDonationOnly ? (
            <>
              <em>Chứng nhận ghi nhận đóng góp thiện nguyện (không có giá trị thay thế vé vào cửa).</em>{" "}
              Bấm nút bên dưới để lưu Thiệp Tri Ân về Album ảnh.
            </>
          ) : (
            <>
              Mẹo trên iPhone: Bạn có thể bấm nút bên dưới rồi chọn <strong>&quot;Lưu hình ảnh&quot;</strong>, hoặc nhấn giữ trực tiếp lên ảnh vé → <strong>Lưu vào Ảnh</strong>.
            </>
          )}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            disabled={savingTicket}
            onClick={() =>
              saveImageToDevice({
                fetchUrl: ticketUrl,
                filename: isDonationOnly
                  ? `thiep-tri-an-dong-lai-trong-tim-${order.orderCode}.png`
                  : `ve-dong-lai-trong-tim-${order.orderCode}.png`,
                shareTitle: isDonationOnly
                  ? `Thiệp Tri Ân Đọng Lại Trong Tim 2027 - ${order.orderCode}`
                  : `Vé Đọng Lại Trong Tim - ${order.orderCode}`,
                successToast: isDonationOnly
                  ? "Thiệp Tri Ân đã được tải về máy! Cảm ơn tấm lòng của bạn."
                  : "Vé điện tử đã được tải về máy! Hãy kiểm tra trong Album ảnh hoặc Tải xuống.",
                setBusy: setSavingTicket,
              })
            }
            className="w-full sm:w-auto px-7 py-3.5 bg-warm-orange hover:bg-warm-brown text-white font-semibold rounded-full transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
          >
            {savingTicket ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
            {savingTicket
              ? isDonationOnly
                ? "Đang lưu Thiệp..."
                : "Đang lưu ảnh vé..."
              : isDonationOnly
              ? "Lưu Thiệp Tri Ân về Album"
              : "Lưu ảnh vé về Album"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full sm:w-auto px-7 py-3.5 bg-warm-cream hover:bg-warm-sand text-warm-dark font-medium rounded-full border border-warm-sand transition-colors flex items-center justify-center gap-2"
          >
            Quay lại trang chủ <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "EXPIRED") {
    return (
      <div className="flex-1 p-6 md:p-12 bg-white flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
          <XCircle size={40} />
        </div>
        <h2 className="text-3xl font-playfair font-bold text-warm-dark mb-3">
          {isDonationOnly ? "Mã quyên góp đã hết hạn" : "Mã thanh toán đã hết hạn"}
        </h2>
        <p className="text-warm-brown mb-6 max-w-md text-sm sm:text-base">
          {isDonationOnly
            ? "Phiên chuyển khoản (10 phút) đã kết thúc. Nếu bạn chưa chuyển khoản, vui lòng quay lại trang chủ để tạo mã mới."
            : "Thời gian giữ vé (10 phút) đã kết thúc. Nếu bạn chưa chuyển khoản, vui lòng quay lại trang chủ và đặt lại vé mới."}
        </p>

        <div className="w-full max-w-md bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-7 text-left space-y-2.5">
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
            <strong>Đã lỡ chuyển khoản sau khi hết giờ?</strong> Đừng lo lắng — hãy nhắn ngay cho BTC kèm
            ảnh biên lai và mã{" "}
            <span className="font-mono font-bold text-warm-orange">{order.orderCode}</span> để được xác
            nhận gửi {isDonationOnly ? "Thiệp Tri Ân" : "vé"} thủ công ngay lập tức:
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href="https://zalo.me/0931043806"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              <Phone size={13} /> Zalo BTC (0931 043 806)
            </a>
            <a
              href="https://m.me/bannhacdong"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle size={13} /> Messenger Đọng Band
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-8 py-3 bg-warm-dark hover:bg-black text-white font-medium rounded-full transition-colors flex items-center gap-2"
        >
          Đặt vé mới <ArrowRight size={18} />
        </button>
      </div>
    );
  }

  // PENDING Status
  return (
    <>
      {/* Trái: Thông tin chuyển khoản với nút sao chép đầy đủ */}
      <div className="flex-1 p-6 md:p-10 bg-warm-dark text-white flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-warm-orange/20 text-warm-orange-light px-4 py-2 rounded-full text-sm font-medium mb-6 animate-pulse">
            <Loader2 size={16} className="animate-spin" />
            Đang chờ thanh toán...
          </div>
          <h1 className="text-3xl font-playfair font-bold mb-2">
            {isDonationOnly ? "Chuyển khoản quyên góp" : "Thanh toán đơn hàng"}
          </h1>
          <p className="text-warm-cream/70 mb-7 text-sm sm:text-base">
            Mở App Ngân hàng và quét mã QR (hoặc lưu ảnh QR về máy rồi tải lên trong App Ngân hàng). Hệ
            thống tự động duyệt trong vài giây sau khi nhận tiền.
          </p>

          <div className="space-y-4">
            <div>
              <p className="text-xs sm:text-sm text-warm-cream/60 mb-1">
                {isDonationOnly
                  ? "Mã ghi nhận / Nội dung chuyển khoản"
                  : "Mã đơn hàng / Nội dung chuyển khoản"}
              </p>
              <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10 overflow-hidden gap-2">
                <span className="font-mono text-xl font-bold tracking-wider truncate">
                  {order.orderCode}
                </span>
                <CopyButton text={order.orderCode} label="mã đơn hàng" />
              </div>
            </div>

            <div>
              <p className="text-xs sm:text-sm text-warm-cream/60 mb-1">Số tiền thanh toán</p>
              <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10 gap-2">
                <span className="text-2xl font-bold text-warm-orange-light truncate">
                  {new Intl.NumberFormat("vi-VN").format(order.totalAmount)}đ
                </span>
                <CopyButton text={order.totalAmount.toString()} label="số tiền" />
              </div>
            </div>

            <div>
              <p className="text-xs sm:text-sm text-warm-cream/60 mb-1">
                Số tài khoản ({bankName})
              </p>
              <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10 gap-2">
                <span className="font-mono text-lg font-semibold tracking-wider truncate">
                  {accNo}
                </span>
                <CopyButton text={accNo} label="số tài khoản" />
              </div>
            </div>

            <div>
              <p className="text-xs sm:text-sm text-warm-cream/60 mb-1">Chủ tài khoản</p>
              <div className="flex items-center justify-between bg-white/5 p-3.5 rounded-xl border border-white/10 gap-2">
                <span className="text-base font-semibold tracking-wide truncate">{accName}</span>
                <CopyButton text={accName} label="tên chủ tài khoản" />
              </div>
            </div>
          </div>
        </div>

        <p className="mt-8 text-xs text-warm-cream/55">
          Lưu ý: Giữ đúng <strong>Nội dung chuyển khoản ({order.orderCode})</strong> và số tiền để hệ
          thống tự động xuất {isDonationOnly ? "Thiệp Tri Ân" : "vé"} ngay lập tức.
        </p>
      </div>

      {/* Phải: Mã QR + Nút Lưu ảnh QR */}
      <div className="flex-1 p-6 md:p-10 bg-white flex flex-col items-center justify-center relative">
        <div className="relative md:absolute md:top-6 md:right-6 mb-5 md:mb-0 flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-full font-mono font-medium border border-red-100 self-end md:self-auto">
          <Clock size={16} />
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>

        <h3 className="text-lg font-semibold text-warm-dark mb-4 text-center md:mt-10">
          Quét mã QR qua ứng dụng ngân hàng
        </h3>

        <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-warm-sand mb-5 w-full max-w-[300px] relative">
          {!qrImgLoaded && (
            <div className="aspect-[800/1020] w-full flex flex-col items-center justify-center gap-2 text-warm-brown">
              <Loader2 size={24} className="animate-spin text-warm-orange" />
              <span className="text-xs">Đang tạo mã QR chuyển khoản...</span>
            </div>
          )}
          <img
            src={qrDownloadApiUrl}
            alt={`Mã QR chuyển khoản MB Bank ${order.orderCode}`}
            onLoad={() => setQrImgLoaded(true)}
            className={`rounded-xl w-full h-auto select-auto transition-opacity duration-200 ${
              qrImgLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
            }`}
          />
        </div>

        <button
          type="button"
          disabled={savingQr}
          onClick={() =>
            saveImageToDevice({
              fetchUrl: qrDownloadApiUrl,
              filename: `qr-chuyen-khoan-${order.orderCode}.png`,
              shareTitle: `Mã QR thanh toán ${order.orderCode}`,
              successToast: "Đã lưu ảnh mã QR thanh toán về máy! Hãy mở App Ngân hàng và chọn ảnh QR này.",
              setBusy: setSavingQr,
            })
          }
          className="w-full max-w-[300px] mb-3 py-3 px-5 bg-warm-orange hover:bg-warm-brown text-white font-semibold rounded-full transition-colors flex items-center justify-center gap-2 shadow-md text-sm disabled:opacity-60"
        >
          {savingQr ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
          {savingQr ? "Đang tải mã QR..." : "Lưu ảnh mã QR thanh toán"}
        </button>

        <p className="text-center text-[11px] text-warm-brown/80 max-w-xs mb-3">
          Mẹo trên iPhone: Bấm nút trên rồi chọn <strong>&quot;Lưu hình ảnh&quot;</strong>, hoặc{" "}
          <strong>nhấn giữ trực tiếp lên ảnh mã QR</strong> → <strong>Lưu vào Ảnh</strong>.
        </p>

        <p className="text-center text-xs sm:text-sm text-warm-brown max-w-xs">
          Vui lòng giữ nguyên màn hình sau khi chuyển khoản để nhận vé ngay.
        </p>
      </div>
    </>
  );
}
