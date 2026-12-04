"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, Image as ImageIcon, Loader2, RefreshCw, X, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface VietnameseQrScannerProps {
  /** "album-first": ưu tiên chọn ảnh từ Album (dành cho khách hàng ở /menu)
   *  "camera-first": ưu tiên bật Camera quét QR (dành cho Staff ở /admin/checkin) */
  mode: "album-first" | "camera-first";
  onScanSuccess: (decodedText: string) => void;
  /** Khi true sẽ tự tắt/tạm dừng camera (ví dụ khi đang mở thẻ xác nhận check-in) */
  paused?: boolean;
}

interface CameraDeviceInfo {
  id: string;
  label: string;
}

/**
 * Cắt 1 vùng ảnh trên canvas với nền trắng (tăng tương phản cho QR trong suốt trên phôi vé)
 * và xuất thành File PNG để Html5Qrcode.scanFile() đọc chính xác 100%.
 */
async function cropImageToFile(
  img: HTMLImageElement,
  sxRatio: number,
  syRatio: number,
  swRatio: number,
  shRatio: number,
  scale = 2
): Promise<File | null> {
  const sx = Math.floor(img.naturalWidth * sxRatio);
  const sy = Math.floor(img.naturalHeight * syRatio);
  const sw = Math.floor(img.naturalWidth * swRatio);
  const sh = Math.floor(img.naturalHeight * shRatio);
  if (sw <= 20 || sh <= 20) return null;

  const pad = 28;
  const outW = Math.min(1200, Math.round(sw * scale));
  const outH = Math.min(1200, Math.round(sh * scale));

  const canvas = document.createElement("canvas");
  canvas.width = outW + pad * 2;
  canvas.height = outH + pad * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, sx, sy, sw, sh, pad, pad, outW, outH);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        resolve(new File([blob], "qr-crop.png", { type: "image/png" }));
      },
      "image/png",
      1
    );
  });
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export default function VietnameseQrScanner({
  mode,
  onScanSuccess,
  paused = false,
}: VietnameseQrScannerProps) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const cameraContainerId = `vn-qr-camera-${safeId}`;
  const fileScannerContainerId = `vn-qr-file-${safeId}`;

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameras, setCameras] = useState<CameraDeviceInfo[]>([]);
  const [activeCameraIdx, setActiveCameraIdx] = useState(0);
  const [readingImage, setReadingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const qrInstanceRef = useRef<Html5Qrcode | null>(null);
  const onScanSuccessRef = useRef(onScanSuccess);
  onScanSuccessRef.current = onScanSuccess;
  const lastDecodedRef = useRef<{ text: string; time: number }>({ text: "", time: 0 });

  const stopCamera = async () => {
    const instance = qrInstanceRef.current;
    qrInstanceRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
      } catch {}
      try {
        instance.clear();
      } catch {}
    }
    setCameraActive(false);
    setCameraStarting(false);
  };

  // Dừng camera khi component unmount
  useEffect(() => {
    return () => {
      const instance = qrInstanceRef.current;
      qrInstanceRef.current = null;
      if (instance) {
        instance
          .stop()
          .catch(() => {})
          .finally(() => {
            try {
              instance.clear();
            } catch {}
          });
      }
    };
  }, []);

  // Nếu cha báo paused (đang hiển thị thẻ xác nhận check-in) thì tạm dừng/tắt camera gọn gàng
  useEffect(() => {
    if (paused && cameraActive) {
      stopCamera();
    }
  }, [paused, cameraActive]);

  const startCameraWithConfig = async (cameraIdOrConfig: string | { facingMode: string }) => {
    await stopCamera();
    setCameraError("");
    setCameraStarting(true);
    setCameraActive(true);

    // Chờ React mount thẻ div chứa camera
    await new Promise((r) => setTimeout(r, 60));

    try {
      const container = document.getElementById(cameraContainerId);
      if (!container) {
        setCameraStarting(false);
        setCameraActive(false);
        return;
      }

      const instance = new Html5Qrcode(cameraContainerId, { verbose: false });
      qrInstanceRef.current = instance;

      await instance.start(
        cameraIdOrConfig,
        {
          fps: 10,
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const boxSize = Math.max(170, Math.min(250, Math.floor(minEdge * 0.72)));
            return { width: boxSize, height: boxSize };
          },
          aspectRatio: 1,
        },
        (decodedText) => {
          const now = Date.now();
          if (
            lastDecodedRef.current.text === decodedText &&
            now - lastDecodedRef.current.time < 2000
          ) {
            return;
          }
          lastDecodedRef.current = { text: decodedText, time: now };
          stopCamera();
          onScanSuccessRef.current(decodedText);
        },
        () => {}
      );
    } catch (err: unknown) {
      await stopCamera();
      const rawMsg = err instanceof Error ? err.message : String(err || "");
      if (/Permission|NotAllowedError|denied/i.test(rawMsg)) {
        setCameraError(
          "Trình duyệt chưa được cấp quyền mở Camera. Vui lòng bấm Cho phép Camera hoặc dùng nút Chọn ảnh vé từ Album nhé!"
        );
      } else if (/NotFoundError|no camera|Requested device not found/i.test(rawMsg)) {
        setCameraError(
          "Thiết bị không có Camera khả dụng. Bạn hãy bấm nút Chọn ảnh vé từ máy / Album ảnh nhé!"
        );
      } else {
        setCameraError(
          "Không thể mở Camera lúc này. Bạn có thể bấm nút Chọn ảnh vé từ Album ảnh để quét nhanh hơn!"
        );
      }
    } finally {
      setCameraStarting(false);
    }
  };

  const handleOpenCamera = async () => {
    setCameraError("");
    setCameraStarting(true);

    try {
      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length > 0) {
        const mapped = devices.map((d, idx) => ({
          id: d.id,
          label: d.label || `Camera ${idx + 1}`,
        }));
        setCameras(mapped);

        // Ưu tiên tự chọn camera sau (back/rear/environment) cho điện thoại & iPad
        const backIdx = mapped.findIndex((c) =>
          /back|rear|environment|mặt sau|chính/i.test(c.label)
        );
        const chosenIdx = backIdx >= 0 ? backIdx : 0;
        setActiveCameraIdx(chosenIdx);
        await startCameraWithConfig(mapped[chosenIdx].id);
        return;
      }
    } catch {
      // Một số trình duyệt (iOS Safari) chỉ liệt kê camera sau khi xin facingMode
    }

    await startCameraWithConfig({ facingMode: "environment" });
  };

  const handleSwitchCamera = async () => {
    if (cameras.length < 2) return;
    const nextIdx = (activeCameraIdx + 1) % cameras.length;
    setActiveCameraIdx(nextIdx);
    await startCameraWithConfig(cameras[nextIdx].id);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input để có thể chọn lại cùng 1 ảnh nếu cần
    e.target.value = "";
    if (!file) return;

    await stopCamera();
    setCameraError("");
    setReadingImage(true);

    const fileScanner = new Html5Qrcode(fileScannerContainerId, { verbose: false });

    const tryScan = async (candidate: File): Promise<string | null> => {
      try {
        const decoded = await fileScanner.scanFile(candidate, false);
        return decoded || null;
      } catch {
        return null;
      }
    };

    try {
      // Bước 1: Quét trực tiếp ảnh gốc
      let decoded = await tryScan(file);

      // Bước 2: Nếu là phôi vé Đọng Band (2000x1000, QR ở góc phải dưới) hoặc ảnh chụp màn hình rộng,
      // tự động cắt phóng to trên nền trắng các vùng chứa QR để đọc chính xác 100%
      if (!decoded) {
        try {
          const img = await loadHtmlImage(file);
          const cropRegions: [number, number, number, number, number][] = [
            // Góc phải dưới (chính xác vị trí QR trên phôi vé 2000x1000: x=75..96%, y=55..94%)
            [0.72, 0.50, 0.28, 0.50, 2],
            // Nửa phải toàn chiều cao (trường hợp ảnh vé bị chụp kèm viền trên/dưới)
            [0.55, 0.25, 0.45, 0.75, 2],
            // Giữa ảnh (trường hợp ảnh chụp màn hình điện thoại căn giữa)
            [0.15, 0.25, 0.70, 0.65, 1.5],
            // Toàn ảnh đặt trên nền trắng (xử lý QR nền trong suốt)
            [0, 0, 1, 1, 1],
          ];

          for (const [sx, sy, sw, sh, scale] of cropRegions) {
            const cropped = await cropImageToFile(img, sx, sy, sw, sh, scale);
            if (!cropped) continue;
            decoded = await tryScan(cropped);
            if (decoded) break;
          }
        } catch {}
      }

      if (decoded) {
        toast.success("Đã đọc mã QR từ ảnh vé thành công!");
        onScanSuccessRef.current(decoded);
      } else {
        const msg =
          "Không tìm thấy mã QR rõ nét trong ảnh này. Hãy chọn đúng ảnh vé điện tử hoặc nhập mã vé ở ô bên dưới nhé!";
        setCameraError(msg);
        toast.error("Không đọc được mã QR từ ảnh đã chọn");
      }
    } finally {
      try {
        fileScanner.clear();
      } catch {}
      setReadingImage(false);
    }
  };

  const triggerAlbumPicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      {/* Input ẩn mở thẳng Album Ảnh — hoàn toàn không hiện chữ tiếng Anh "Choose file" */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {/* Div ẩn dùng riêng cho scanFile */}
      <div id={fileScannerContainerId} className="hidden" />

      {/* Khung Camera trực tiếp khi đang bật */}
      {cameraActive && (
        <div className="rounded-2xl overflow-hidden border-2 border-warm-orange/40 bg-black relative">
          <div id={cameraContainerId} className="w-full min-h-[260px]" />

          {cameraStarting && (
            <div className="absolute inset-0 bg-black/75 text-white flex flex-col items-center justify-center gap-2 z-10">
              <Loader2 size={28} className="animate-spin text-warm-orange" />
              <span className="text-sm font-medium">Đang mở Camera...</span>
            </div>
          )}

          <div className="bg-warm-dark text-white px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-warm-cream/85">
              Đưa mã QR trên vé vào giữa khung hình
            </span>
            <div className="flex items-center gap-2">
              {cameras.length > 1 && (
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors"
                >
                  <RefreshCw size={13} /> Đổi camera
                </button>
              )}
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/90 hover:bg-red-600 text-white text-xs font-semibold transition-colors"
              >
                <X size={14} /> Tắt camera
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Các nút chọn thao tác 100% Tiếng Việt */}
      {mode === "album-first" ? (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={triggerAlbumPicker}
            disabled={readingImage}
            className="w-full py-3.5 px-4 bg-warm-orange hover:bg-warm-brown text-white rounded-xl font-semibold flex items-center justify-center gap-2.5 transition-all shadow-md active:scale-[0.99] disabled:opacity-60"
          >
            {readingImage ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Đang đọc mã QR từ ảnh vé...
              </>
            ) : (
              <>
                <ImageIcon size={19} />
                Chọn ảnh vé từ Album ảnh
              </>
            )}
          </button>

          {!cameraActive && (
            <button
              type="button"
              onClick={handleOpenCamera}
              disabled={cameraStarting || readingImage}
              className="w-full py-3 px-4 bg-warm-cream hover:bg-warm-sand/60 text-warm-dark border border-warm-sand rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Camera size={17} className="text-warm-orange" />
              Hoặc quét mã QR trực tiếp bằng Camera
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {!cameraActive && (
            <button
              type="button"
              onClick={handleOpenCamera}
              disabled={cameraStarting || readingImage}
              className="w-full py-3.5 px-4 bg-warm-orange hover:bg-warm-brown text-white rounded-xl font-semibold flex items-center justify-center gap-2.5 transition-all shadow-md active:scale-[0.99] disabled:opacity-60"
            >
              {cameraStarting ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Đang mở Camera...
                </>
              ) : (
                <>
                  <Camera size={19} />
                  Bật Camera quét mã QR
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={triggerAlbumPicker}
            disabled={readingImage}
            className="w-full py-3 px-4 bg-warm-cream hover:bg-warm-sand/60 text-warm-dark border border-warm-sand rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {readingImage ? (
              <>
                <Loader2 size={17} className="animate-spin text-warm-orange" />
                Đang đọc mã QR từ ảnh...
              </>
            ) : (
              <>
                <ImageIcon size={17} className="text-warm-orange" />
                Chọn ảnh vé từ máy / Album ảnh
              </>
            )}
          </button>
        </div>
      )}

      {/* Thông báo lỗi tiếng Việt dễ hiểu */}
      {cameraError && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-2">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
          <span>{cameraError}</span>
        </div>
      )}
    </div>
  );
}
