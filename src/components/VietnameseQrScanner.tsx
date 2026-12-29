"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, Image as ImageIcon, Loader2, RefreshCw, X, AlertCircle, FlipHorizontal2 } from "lucide-react";
import { toast } from "sonner";

const CAMERA_ID_STORAGE_KEY = "dltt_preferred_camera_id";
const CAMERA_LABEL_STORAGE_KEY = "dltt_preferred_camera_label";
const CAMERA_MIRROR_PREFS_KEY = "dltt_camera_mirror_prefs";

const EXTERNAL_WEBCAM_RE =
  /brio|logi|usb|external|webcam|uvc|rapoo|hikvision|anker|elgato|c920|c270|c310|hd\s*pro|ngoài|rời/i;
const BUILTIN_CAMERA_RE = /back|rear|environment|mặt sau|chính|front|trước|facetime|built-in|integrated/i;

function isLikelyExternalWebcam(label: string): boolean {
  const clean = (label || "").trim();
  if (!clean) return false;
  if (REAR_CAMERA_RE.test(clean)) return false;
  if (EXTERNAL_WEBCAM_RE.test(clean)) return true;
  // Nếu không chứa bất kỳ từ khóa camera tích hợp nào (Back/Front/FaceTime/Integrated...) thì coi là webcam rời
  return !BUILTIN_CAMERA_RE.test(clean);
}

function loadMirrorOverride(cam: CameraDeviceInfo | undefined): boolean | null {
  if (!cam) return null;
  try {
    const raw = localStorage.getItem(CAMERA_MIRROR_PREFS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, boolean>;
    const key = cam.label || cam.id;
    if (key && typeof map[key] === "boolean") return map[key];
    if (cam.id && typeof map[cam.id] === "boolean") return map[cam.id];
  } catch {}
  return null;
}

function saveMirrorOverride(cam: CameraDeviceInfo | undefined, mirrored: boolean) {
  if (!cam) return;
  try {
    const raw = localStorage.getItem(CAMERA_MIRROR_PREFS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    const key = cam.label || cam.id;
    if (key) map[key] = mirrored;
    localStorage.setItem(CAMERA_MIRROR_PREFS_KEY, JSON.stringify(map));
  } catch {}
}

function resolveMirrorForCamera(cam: CameraDeviceInfo | undefined): boolean {
  if (!cam) return false;
  const saved = loadMirrorOverride(cam);
  if (saved !== null) return saved;
  return isLikelyExternalWebcam(cam.label);
}

function savePreferredCamera(cam: { id: string; label: string }) {
  try {
    localStorage.setItem(CAMERA_ID_STORAGE_KEY, cam.id);
    if (cam.label) {
      localStorage.setItem(CAMERA_LABEL_STORAGE_KEY, cam.label);
    }
  } catch {}
}

function loadPreferredCamera(): { id: string; label: string } {
  try {
    return {
      id: localStorage.getItem(CAMERA_ID_STORAGE_KEY) || "",
      label: localStorage.getItem(CAMERA_LABEL_STORAGE_KEY) || "",
    };
  } catch {
    return { id: "", label: "" };
  }
}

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

const VIRTUAL_OR_IR_CAMERA_RE = /virtual|obs\b|snap\s*camera|droidcam|iriun|manycam|infrared|\bir\b/i;
const REAR_CAMERA_RE = /back|rear|environment|mặt sau|chính/i;

function pickPreferredCameraIndex(list: CameraDeviceInfo[]): number {
  if (list.length <= 1) return 0;
  // 1. Ưu tiên camera sau trên điện thoại / iPad
  const rearIdx = list.findIndex((c) => REAR_CAMERA_RE.test(c.label) && !VIRTUAL_OR_IR_CAMERA_RE.test(c.label));
  if (rearIdx >= 0) return rearIdx;
  // 2. Trên máy tính: ưu tiên webcam USB rời (chứa usb/external/hd/logitech/webcam...) và né camera ảo (OBS, Virtual, IR)
  const externalUsbIdx = list.findIndex(
    (c) => !VIRTUAL_OR_IR_CAMERA_RE.test(c.label) && /usb|external|logitech|rapoo|hikvision|anker|elgato|c920|c270|c310|uvc|hd\s*pro/i.test(c.label)
  );
  if (externalUsbIdx >= 0) return externalUsbIdx;
  // 3. Bất kỳ camera vật lý thật nào (không phải camera ảo / IR)
  const realIdx = list.findIndex((c) => !VIRTUAL_OR_IR_CAMERA_RE.test(c.label));
  return realIdx >= 0 ? realIdx : 0;
}

function formatCameraError(err: unknown): string {
  const rawMsg = err instanceof Error ? `${err.name}: ${err.message}` : String(err || "");
  if (/Permission|NotAllowedError|denied/i.test(rawMsg)) {
    return "Trình duyệt chưa được cấp quyền mở Camera. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ → Cho phép Camera rồi thử lại!";
  }
  if (/NotReadableError|TrackStartError|Could not start video source|in use|busy/i.test(rawMsg)) {
    return "Webcam đang bị ứng dụng khác chiếm dụng (app Camera Windows, OBS, Zalo, Meet...) hoặc chưa khởi động kịp. Hãy tắt app đó / cắm lại USB rồi chọn lại Camera nhé!";
  }
  if (/NotFoundError|no camera|Requested device not found|DevicesNotFoundError/i.test(rawMsg)) {
    return "Chưa nhận diện được Camera trên máy. Hãy kiểm tra lại dây cắm USB webcam rồi bấm Bật Camera lại (hoặc chọn ảnh vé từ máy)!";
  }
  if (/OverconstrainedError|ConstraintNotSatisfiedError/i.test(rawMsg)) {
    return "Webcam không hỗ trợ thông số khung hình mặc định. Hãy thử đổi sang Camera khác trong danh sách nhé!";
  }
  const shortDetail = rawMsg ? ` (${rawMsg.slice(0, 80)})` : "";
  return `Không thể mở Camera lúc này${shortDetail}. Bạn có thể thử chọn Camera khác hoặc dùng nút Chọn ảnh vé từ máy nhé!`;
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
  const [mirrorPreview, setMirrorPreview] = useState(false);
  const [readingImage, setReadingImage] = useState(false);

  // Tự động cập nhật chế độ lật gương ngang khi đổi camera (ưu tiên cấu hình đã lưu, mặc định BẬT cho webcam cắm ngoài)
  useEffect(() => {
    const activeCam = cameras[activeCameraIdx];
    setMirrorPreview(resolveMirrorForCamera(activeCam));
  }, [cameras, activeCameraIdx]);

  const handleToggleMirror = () => {
    const next = !mirrorPreview;
    setMirrorPreview(next);
    saveMirrorOverride(cameras[activeCameraIdx], next);
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const qrInstanceRef = useRef<Html5Qrcode | null>(null);
  const onScanSuccessRef = useRef(onScanSuccess);
  onScanSuccessRef.current = onScanSuccess;
  const lastDecodedRef = useRef<{ text: string; time: number }>({ text: "", time: 0 });
  const shouldResumeAfterPauseRef = useRef(false);
  const prevPausedRef = useRef(paused);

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

  const handleManualStopCamera = async () => {
    shouldResumeAfterPauseRef.current = false;
    await stopCamera();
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

  // Tạm tắt camera khi hiện thẻ xác nhận check-in và TỰ ĐỘNG BẬT LẠI ĐÚNG WEBCAM sau khi check-in xong
  useEffect(() => {
    const wasPaused = prevPausedRef.current;
    prevPausedRef.current = paused;

    if (paused && !wasPaused) {
      if (cameraActive && mode === "camera-first") {
        shouldResumeAfterPauseRef.current = true;
      }
      if (cameraActive) {
        stopCamera();
      }
    } else if (!paused && wasPaused && shouldResumeAfterPauseRef.current && mode === "camera-first") {
      shouldResumeAfterPauseRef.current = false;
      handleOpenCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, cameraActive, mode]);

  const startCameraWithConfig = async (
    cameraIdOrConfig: string | { facingMode: string },
    suppressError = false
  ): Promise<boolean> => {
    await stopCamera();
    if (!suppressError) setCameraError("");
    setCameraStarting(true);
    setCameraActive(true);

    // Chờ React mount thẻ div chứa camera
    await new Promise((r) => setTimeout(r, 60));

    try {
      const container = document.getElementById(cameraContainerId);
      if (!container) {
        setCameraStarting(false);
        setCameraActive(false);
        return false;
      }

      const instance = new Html5Qrcode(cameraContainerId, { verbose: false });
      qrInstanceRef.current = instance;

      // Không ép cứng aspectRatio: 1 để tương thích 100% webcam USB ngoài (16:9 / 4:3)
      await instance.start(
        cameraIdOrConfig,
        {
          fps: 10,
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const maxSafe = Math.max(120, minEdge - 20);
            const boxSize = Math.min(maxSafe, Math.max(160, Math.min(260, Math.floor(minEdge * 0.72))));
            return { width: boxSize, height: boxSize };
          },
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
          if (mode === "camera-first") {
            shouldResumeAfterPauseRef.current = true;
          }
          stopCamera();
          onScanSuccessRef.current(decodedText);
        },
        () => {}
      );
      return true;
    } catch (err: unknown) {
      await stopCamera();
      if (!suppressError) {
        setCameraError(formatCameraError(err));
      }
      return false;
    } finally {
      setCameraStarting(false);
    }
  };

  const handleOpenCamera = async (preferredCameraId?: string) => {
    setCameraError("");
    setCameraStarting(true);

    try {
      // Quét lại danh sách camera mỗi lần bấm (nhận ngay webcam USB vừa cắm thêm)
      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length > 0) {
        const mapped = devices.map((d, idx) => ({
          id: d.id,
          label: d.label || `Camera ${idx + 1}`,
        }));
        setCameras(mapped);

        // Ưu tiên: 1. Camera vừa truyền vào -> 2. Camera người dùng đã chọn trước đó (lưu trong localStorage) -> 3. Tự nhận diện thông minh
        const saved = loadPreferredCamera();
        let primaryIdx = -1;
        if (preferredCameraId) {
          primaryIdx = mapped.findIndex((c) => c.id === preferredCameraId);
        }
        if (primaryIdx < 0 && saved.id) {
          primaryIdx = mapped.findIndex((c) => c.id === saved.id);
        }
        if (primaryIdx < 0 && saved.label) {
          primaryIdx = mapped.findIndex((c) => c.label === saved.label);
        }
        if (primaryIdx < 0) {
          primaryIdx = pickPreferredCameraIndex(mapped);
        }

        // Thử camera ưu tiên trước; nếu lỗi (ví dụ camera ảo / bị chiếm), tự thử các camera còn lại
        const tryOrder = [
          primaryIdx,
          ...mapped.map((_, i) => i).filter((i) => i !== primaryIdx),
        ];

        for (let step = 0; step < tryOrder.length; step++) {
          const idx = tryOrder[step];
          setActiveCameraIdx(idx);
          const isLast = step === tryOrder.length - 1;
          const ok = await startCameraWithConfig(mapped[idx].id, !isLast);
          if (ok) {
            savePreferredCamera(mapped[idx]);
            return;
          }
        }
        return;
      }
    } catch {
      // Một số trình duyệt (iOS Safari) chỉ liệt kê camera sau khi xin facingMode
    }

    // Fallback: thử camera sau (điện thoại), nếu máy tính không có camera sau thì tự chuyển sang camera trước/USB
    const rearOk = await startCameraWithConfig({ facingMode: "environment" }, true);
    if (!rearOk) {
      await startCameraWithConfig({ facingMode: "user" }, false);
    }
  };

  const handleSwitchCamera = async () => {
    if (cameras.length < 2) return;
    const nextIdx = (activeCameraIdx + 1) % cameras.length;
    setActiveCameraIdx(nextIdx);
    savePreferredCamera(cameras[nextIdx]);
    await startCameraWithConfig(cameras[nextIdx].id);
  };

  const handleSelectCamera = async (cameraId: string) => {
    const idx = cameras.findIndex((c) => c.id === cameraId);
    if (idx < 0) return;
    setActiveCameraIdx(idx);
    savePreferredCamera(cameras[idx]);
    await startCameraWithConfig(cameras[idx].id);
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
          <div
            id={cameraContainerId}
            className={`w-full min-h-[260px] ${mirrorPreview ? "[&_video]:-scale-x-100" : ""}`}
          />

          {cameraStarting && (
            <div className="absolute inset-0 bg-black/75 text-white flex flex-col items-center justify-center gap-2 z-10">
              <Loader2 size={28} className="animate-spin text-warm-orange" />
              <span className="text-sm font-medium">Đang mở Camera...</span>
            </div>
          )}

          <div className="bg-warm-dark text-white px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-warm-cream/85 truncate max-w-[200px]">
              {cameras[activeCameraIdx]?.label || "Đưa mã QR trên vé vào giữa khung hình"}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={handleToggleMirror}
                title="Lật ngang hình ảnh hiển thị như soi gương (không ảnh hưởng tốc độ quét QR)"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  mirrorPreview
                    ? "bg-warm-orange text-white"
                    : "bg-white/15 hover:bg-white/25 text-white"
                }`}
              >
                <FlipHorizontal2 size={13} /> Lật gương
              </button>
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
                onClick={handleManualStopCamera}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/90 hover:bg-red-600 text-white text-xs font-semibold transition-colors"
              >
                <X size={14} /> Tắt camera
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bộ chọn đích danh Camera khi máy có nhiều hơn 1 camera (ví dụ Laptop + Webcam USB ngoài) */}
      {cameras.length > 1 && (
        <div className="flex items-center gap-2 text-xs">
          <label className="text-warm-brown font-medium shrink-0">Chọn thiết bị:</label>
          <select
            value={cameras[activeCameraIdx]?.id || ""}
            onChange={(e) => handleSelectCamera(e.target.value)}
            disabled={cameraStarting}
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-warm-sand bg-warm-cream/60 text-warm-dark text-xs focus:outline-none focus:ring-2 focus:ring-warm-orange/40"
          >
            {cameras.map((cam, idx) => (
              <option key={cam.id} value={cam.id}>
                {cam.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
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
              onClick={() => handleOpenCamera()}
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
              onClick={() => handleOpenCamera()}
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
