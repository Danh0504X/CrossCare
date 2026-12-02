import { useSyncExternalStore } from "react";

/* Hiệu ứng âm thanh tạo bằng WebAudio như bản 9.6. Mặc định tắt, không tải tệp âm thanh. */

const KEY = "crosscare-academy-sound";
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
})();
const listeners = new Set<() => void>();
let ctx: AudioContext | undefined;

const patterns: Record<string, [number, number, number][]> = {
  select: [
    [520, 0, 0.07],
    [680, 0.06, 0.08],
  ],
  correct: [
    [523, 0, 0.12],
    [659, 0.11, 0.13],
    [784, 0.23, 0.2],
  ],
  wrong: [
    [310, 0, 0.14],
    [230, 0.14, 0.2],
  ],
  finish: [
    [523, 0, 0.13],
    [659, 0.12, 0.13],
    [784, 0.24, 0.13],
    [1047, 0.36, 0.28],
  ],
  on: [
    [660, 0, 0.1],
    [880, 0.12, 0.18],
  ],
};

export function playSfx(kind: keyof typeof patterns) {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    for (const [freq, offset, duration] of patterns[kind]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = kind === "wrong" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.07, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + duration + 0.02);
    }
  } catch {
    /* Trình duyệt không hỗ trợ WebAudio: bỏ qua. */
  }
}

export function toggleSound() {
  enabled = !enabled;
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
    /* Không lưu được thì chỉ áp dụng trong phiên. */
  }
  listeners.forEach((l) => l());
  playSfx("on");
}

export function useSound() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => enabled,
  );
}
