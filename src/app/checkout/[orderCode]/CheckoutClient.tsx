"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Clock, CheckCircle2, XCircle, ArrowRight, Loader2, Download } from "lucide-react";
import CopyButton from "./CopyButton";
import axios from "axios";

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

  const bankName = "MB Bank";
  const accNo = "6070607062006";
  const accName = "HUYNH NHAT QUANG";
  const amount = order.totalAmount;
  const qrUrl = `https://img.vietqr.io/image/MB-${accNo}-compact2.png?amount=${amount}&addInfo=${order.orderCode}&accountName=${encodeURIComponent(accName)}`;

  useEffect(() => {
    if (status !== "PENDING") return;

    const endTime = new Date(order.createdAt).getTime() + 10 * 60 * 1000;

    const countdownInterval = setInterval(() => {
      const now = Date.now();
      const difference = endTime - now;

      if (difference <= 0) {
        setTimeLeft(0);
        setStatus("EXPIRED");
        clearInterval(countdownInterval);
      } else {
        setTimeLeft(Math.floor(difference / 1000));
      }
    }, 1000);

    const pollingInterval = setInterval(async () => {
      try {
        const res = await axios.get(`/api/orders/${order.orderCode}/status?t=${Date.now()}`);
        if (res.data.status === "PAID" || res.data.status === "CHECKED_IN") {
          setStatus("PAID");
        } else if (res.data.status === "EXPIRED") {
          setStatus("EXPIRED");
        }
      } catch (e) {
        console.error("Polling error", e);
      }
    }, 4000);

    return () => {
      clearInterval(countdownInterval);
      clearInterval(pollingInterval);
    };
  }, [order.createdAt, order.orderCode, status]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (status === "PAID") {
    const ticketUrl = `/api/orders/${order.orderCode}/ticket`;
    const downloadUrl = `/api/orders/${order.orderCode}/ticket?download=1`;

    return (
      <div className="flex-1 p-6 md:p-10 bg-white flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 size={36} />
        </div>
        <h2 className="text-3xl font-playfair font-bold text-warm-dark mb-2">
          Thanh toán thành công!
        </h2>
        <p className="text-warm-brown text-sm md:text-base mb-6 max-w-lg">
          Cảm ơn <strong>{order.customerName}</strong> ({order.ticketQuantity} vé • Mã{" "}
          <span className="font-mono font-semibold text-warm-dark">{order.orderCode}</span>). Vé điện tử đã
          được gửi đến email của bạn — bạn cũng có thể tải trực tiếp ảnh vé bên dưới để dùng check-in tại cửa!
        </p>

        {/* Ảnh vé điện tử thật (Phôi vé + Tên + QR) */}
        <div className="w-full max-w-2xl mb-6 rounded-2xl overflow-hidden border border-warm-sand bg-warm-cream/40 shadow-md p-2 relative">
          {!ticketImgLoaded && (
            <div className="aspect-[2/1] w-full flex flex-col items-center justify-center gap-2 text-warm-brown">
              <Loader2 size={28} className="animate-spin text-warm-orange" />
              <span className="text-sm">Đang tạo ảnh vé của bạn...</span>
            </div>
          )}
          <img
            src={ticketUrl}
            alt={`Vé tham dự Đọng Lại Trong Tim - ${order.orderCode}`}
            onLoad={() => setTicketImgLoaded(true)}
            className={`w-full h-auto rounded-xl transition-opacity duration-300 ${
              ticketImgLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
            }`}
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          <a
            href={downloadUrl}
            download={`ve-dong-lai-trong-tim-${order.orderCode}.png`}
            className="w-full sm:w-auto px-7 py-3.5 bg-warm-orange hover:bg-warm-brown text-white font-semibold rounded-full transition-colors flex items-center justify-center gap-2 shadow-md"
          >
            <Download size={18} /> Tải ảnh vé về máy
          </a>
          <button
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
      <div className="flex-1 p-8 md:p-12 bg-white flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
          <XCircle size={40} />
        </div>
        <h2 className="text-3xl font-playfair font-bold text-warm-dark mb-4">
          Mã thanh toán đã hết hạn
        </h2>
        <p className="text-warm-brown mb-8 max-w-md">
          Thời gian thanh toán (10 phút) đã kết thúc. Nếu bạn vẫn muốn mua vé, vui lòng quay lại trang chủ
          và đặt lại vé mới.
        </p>
        <button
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
      {/* Trái: Thông tin chuyển khoản */}
      <div className="flex-1 p-6 md:p-12 bg-warm-dark text-white flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-warm-orange/20 text-warm-orange-light px-4 py-2 rounded-full text-sm font-medium mb-6 animate-pulse">
            <Loader2 size={16} className="animate-spin" />
            Đang chờ thanh toán...
          </div>
          <h1 className="text-3xl font-playfair font-bold mb-2">Thanh toán đơn hàng</h1>
          <p className="text-warm-cream/70 mb-8">
            Vui lòng mở App Ngân hàng và quét mã QR bên phải. Hệ thống sẽ tự động duyệt trong vài giây sau
            khi chuyển khoản.
          </p>

          <div className="space-y-6">
            <div>
              <p className="text-sm text-warm-cream/50 mb-1">Mã đơn hàng / Nội dung chuyển khoản</p>
              <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10 overflow-hidden">
                <span className="font-mono text-xl font-bold tracking-wider truncate mr-2">
                  {order.orderCode}
                </span>
                <CopyButton text={order.orderCode} />
              </div>
            </div>

            <div>
              <p className="text-sm text-warm-cream/50 mb-1">Số tiền thanh toán</p>
              <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                <span className="text-2xl font-bold text-warm-orange-light truncate mr-2">
                  {new Intl.NumberFormat("vi-VN").format(order.totalAmount)}đ
                </span>
                <CopyButton text={order.totalAmount.toString()} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-2 text-sm text-warm-cream/50">
          <p>
            Ngân hàng: <strong>{bankName}</strong>
          </p>
          <p>
            Số tài khoản: <strong>{accNo}</strong>
          </p>
          <p>
            Chủ tài khoản: <strong>{accName}</strong>
          </p>
        </div>
      </div>

      {/* Phải: Mã QR */}
      <div className="flex-1 p-6 md:p-12 bg-white flex flex-col items-center justify-center relative">
        <div className="relative md:absolute md:top-8 md:right-8 mb-6 md:mb-0 flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-full font-mono font-medium border border-red-100 self-end md:self-auto">
          <Clock size={16} />
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>

        <h3 className="text-lg font-medium text-warm-dark mb-6 text-center md:mt-12">
          Quét mã QR qua ứng dụng ngân hàng
        </h3>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-warm-sand mb-8 w-full max-w-[300px]">
          <Image
            src={qrUrl}
            alt="QR Code"
            width={300}
            height={300}
            className="rounded-xl w-full h-auto"
            unoptimized
          />
        </div>

        <p className="text-center text-sm text-warm-brown max-w-xs flex flex-col items-center gap-2">
          <span>Giữ nguyên màn hình này. Hệ thống đang tự động kiểm tra giao dịch liên tục.</span>
        </p>
      </div>
    </>
  );
}
