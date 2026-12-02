import { useSyncExternalStore } from "react";
import musicUrl from "./assets/background-music.mp3";

/*
 * Âm thanh của Academy.
 * - Hiệu ứng thao tác (WebAudio, theo bản 9.6) luôn bật, không cần bật trong cài đặt.
 *   Trình duyệt chỉ cho phát âm thanh sau cử chỉ đầu tiên, nên AudioContext được mở
 *   ngay ở lần chạm/nhấn phím đầu tiên; từ đó mọi nút bấm đều có tiếng.
 * - Nhạc nền lấy từ demo 9.6 (Newdemo/CrossCare_Academy_9.6 (1).html), tách thành
 *   tệp riêng, chỉ tải khi người dùng bấm phát ở header.
 */

let ctx: AudioContext | undefined;

const patterns = {
  click: [[430, 0, 0.06]],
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
} satisfies Record<string, [number, number, number][]>;
export type SfxKind = keyof typeof patterns;

function unlock() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    document.documentElement.dataset.audio = "ready";
  } catch {
    /* Trình duyệt không hỗ trợ WebAudio: bỏ qua hiệu ứng. */
  }
}

export function playSfx(kind: SfxKind) {
  if (!ctx) return;
  try {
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
    /* Bỏ qua lỗi phát hiệu ứng. */
  }
}

if (typeof window !== "undefined") {
  // Cử chỉ đầu tiên mở khóa âm thanh (capture để chạy trước mọi xử lý khác).
  for (const type of ["pointerdown", "keydown"])
    window.addEventListener(type, unlock, { capture: true, passive: true });
  // Tiếng click cho mọi nút và liên kết; phần tử có data-sfx tự phát âm riêng.
  window.addEventListener(
    "click",
    (e) => {
      const el = (e.target as Element | null)?.closest?.(
        "button, a[href], summary, [role='tab'], [role='radio']",
      );
      if (
        el &&
        !el.closest("[data-sfx]") &&
        !(el as HTMLButtonElement).disabled
      )
        playSfx("click");
    },
    { capture: true },
  );
}

/* ---------- Nhạc nền ---------- */

const VOLUME_KEY = "crosscare-academy-music-volume";
interface MusicState {
  playing: boolean;
  volume: number;
  error: string;
}
let music: MusicState = {
  playing: false,
  volume: (() => {
    try {
      const v = Number(localStorage.getItem(VOLUME_KEY));
      return Number.isFinite(v) && v > 0 && v <= 100 ? v : 28;
    } catch {
      return 28;
    }
  })(),
  error: "",
};
const listeners = new Set<() => void>();
const emit = (patch: Partial<MusicState>) => {
  music = { ...music, ...patch };
  listeners.forEach((l) => l());
};

let audio: HTMLAudioElement | undefined;
function element() {
  if (!audio) {
    audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.src = musicUrl;
    audio.volume = music.volume / 100;
    audio.addEventListener("play", () => emit({ playing: true, error: "" }));
    audio.addEventListener("pause", () => emit({ playing: false }));
    audio.addEventListener("error", () =>
      emit({ playing: false, error: "Không tải được nhạc nền" }),
    );
  }
  return audio;
}

export async function toggleMusic() {
  const a = element();
  if (!a.paused) {
    a.pause();
    return;
  }
  try {
    await a.play();
  } catch {
    emit({ playing: false, error: "Trình duyệt chưa cho phép phát" });
  }
}

export function setMusicVolume(v: number) {
  const volume = Math.max(0, Math.min(100, Math.round(v)));
  if (audio) audio.volume = volume / 100;
  try {
    localStorage.setItem(VOLUME_KEY, String(volume));
  } catch {
    /* Chỉ áp dụng trong phiên. */
  }
  emit({ volume });
}

export function useMusic() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => music,
  );
}
