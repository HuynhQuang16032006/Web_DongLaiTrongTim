let sharedAudioCtx: AudioContext | null = null;
let unlockListenersAttached = false;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

/**
 * Mở khóa AudioContext trên iPadOS / iOS Safari ngay khi người dùng chạm màn hình.
 * Giữ 1 AudioContext duy nhất cho toàn phiên (không close sau mỗi tiếng bíp) để camera
 * tự quét QR không có thao tác chạm tay vẫn phát tiếng ổn định 100%.
 */
export function unlockAudio(): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state !== "running") {
      ctx.resume().catch(() => {});
    }
    // Phát 1 mẫu im lặng (1 sample) để iOS/iPadOS Safari mở khóa hoàn toàn phiên âm thanh
    const silentBuffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = silentBuffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {}
}

function ensureUnlockListeners(): void {
  if (typeof window === "undefined" || unlockListenersAttached) return;
  unlockListenersAttached = true;

  const handleGesture = () => {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    // Mỗi khi Safari tạm đưa AudioContext về suspended/interrupted (ví dụ lúc bật/tắt camera),
    // cú chạm kế tiếp sẽ tự động mở khóa lại ngay lập tức
    if (ctx.state !== "running") {
      unlockAudio();
    }
  };

  window.addEventListener("touchstart", handleGesture, { passive: true, capture: true });
  window.addEventListener("pointerdown", handleGesture, { passive: true, capture: true });
  window.addEventListener("click", handleGesture, { passive: true, capture: true });
}

if (typeof window !== "undefined") {
  ensureUnlockListeners();
}

function withReadyAudioContext(playFn: (ctx: AudioContext) => void): void {
  ensureUnlockListeners();
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    try {
      playFn(ctx);
    } catch {}
    return;
  }

  ctx
    .resume()
    .then(() => {
      if (ctx.state === "running") {
        try {
          playFn(ctx);
        } catch {}
      }
    })
    .catch(() => {});
}

export function vibrateDevice(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {}
  }
}

/** Tiếng bíp 2 nốt tăng nhẹ khi quét QR / check-in thành công */
export function playSuccessBeep() {
  vibrateDevice(100);
  withReadyAudioContext((ctx) => {
    const now = ctx.currentTime + 0.01;
    const tones = [880, 1318.5]; // A5 -> E6
    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t0 = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  });
}

/** Tiếng báo lỗi trầm ngắn khi mã vé không hợp lệ hoặc đã check-in hết */
export function playErrorBeep() {
  vibrateDevice([80, 60, 80]);
  withReadyAudioContext((ctx) => {
    const now = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.setValueAtTime(200, now + 0.12);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  });
}

/** Tiếng chuông nhẹ khi có đơn gọi nước mới đổ về quầy bếp */
export function playNewOrderBell() {
  vibrateDevice([120, 80, 120]);
  withReadyAudioContext((ctx) => {
    const now = ctx.currentTime + 0.01;
    const notes = [659.25, 880, 1046.5]; // E5 -> A5 -> C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const start = now + idx * 0.11;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  });
}
