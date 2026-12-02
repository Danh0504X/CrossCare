import { useSyncExternalStore } from "react";
import {
  newPlayer,
  scoreTask,
  type Player,
  type Profile,
  type TaskResult,
} from "./score";
import type { Task } from "./model";

/* Mọi dữ liệu người học nằm trên trình duyệt này. Không có backend. */

const BANK_KEY = "crosscare-academy-150-v2";
const CASE_KEY = "crosscare-academy-cases-v1";
const BOARD_KEY = "crosscare-academy-session-board";

function createStore<T>(
  key: string,
  storage: () => Storage,
  fallback: () => T,
) {
  const read = (): T => {
    try {
      const v = storage().getItem(key);
      return v ? (JSON.parse(v) as T) : fallback();
    } catch {
      return fallback();
    }
  };
  let state = read();
  let ok = true;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  return {
    get: () => state,
    ok: () => ok,
    set(next: T) {
      state = next;
      try {
        storage().setItem(key, JSON.stringify(next));
        ok = true;
      } catch {
        ok = false;
      }
      emit();
    },
    reload() {
      state = read();
      emit();
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}
type Store<T> = ReturnType<typeof createStore<T>>;
export function useStore<T>(s: Store<T>) {
  return useSyncExternalStore(s.subscribe, s.get);
}

/* ---------- Bài chuyên sâu: chỉ lưu lựa chọn, điểm tính lại từ dữ liệu ---------- */

export interface RawAttempt {
  qid: string;
  option: string;
  profile: Profile;
  time: string;
}
export const attemptsStore = createStore<RawAttempt[]>(
  BANK_KEY,
  () => localStorage,
  () => [],
);
export function addAttempt(a: RawAttempt) {
  attemptsStore.set([...attemptsStore.get(), a]);
}

/* ---------- Hồ sơ ba giai đoạn ---------- */

export interface TaskRecord extends TaskResult {
  id: string;
  caseGroup: string;
  stage: number;
  selected: string[];
  profile: Profile;
  role: string;
  trustAfter: number;
  sellerAfter: number;
  time: string;
}
export interface RunSummary {
  caseGroup: string;
  caseTitle: string;
  role: string;
  profile: Profile;
  xp: number;
  correct: number;
  business: number;
  trustStart: number;
  trustEnd: number;
  sellerStart: number;
  sellerEnd: number;
  time: string;
}
export interface ActiveRun {
  caseGroup: string;
  step: number;
  records: TaskRecord[];
  trustStart: number;
  sellerStart: number;
  done: boolean;
}
export interface CaseState {
  version: 1;
  player: Player;
  history: TaskRecord[];
  runs: RunSummary[];
  run: ActiveRun | null;
}
const blankCases = (name?: string): CaseState => ({
  version: 1,
  player: newPlayer(name),
  history: [],
  runs: [],
  run: null,
});
export const caseStore = createStore<CaseState>(
  CASE_KEY,
  () => localStorage,
  blankCases,
);

export interface BoardEntry {
  name: string;
  caseTitle: string;
  role: string;
  xp: number;
  correct: number;
  trustEnd: number;
  sellerEnd: number;
  time: string;
}
/** Bảng xếp hạng vui trong phiên: sessionStorage, mất khi đóng tab. */
export const boardStore = createStore<BoardEntry[]>(
  BOARD_KEY,
  () => sessionStorage,
  () => [],
);

export function updatePlayer(patch: Partial<Player>) {
  const s = caseStore.get();
  caseStore.set({ ...s, player: { ...s.player, ...patch } });
}

export function startRun(group: string) {
  const s = caseStore.get();
  caseStore.set({
    ...s,
    run: {
      caseGroup: group,
      step: 0,
      records: [],
      trustStart: s.player.trust,
      sellerStart: s.player.seller,
      done: false,
    },
  });
}

export function submitTask(task: Task, selected: string[]) {
  const s = caseStore.get();
  const run = s.run;
  if (
    !run ||
    run.caseGroup !== task.caseGroup ||
    run.records.length !== run.step ||
    task.stageIndex !== run.step + 1 ||
    selected.length !== task.selectionLimit
  )
    return null;
  const { player, result } = scoreTask(task, selected, s.player);
  const record: TaskRecord = {
    ...result,
    id: task.id,
    caseGroup: task.caseGroup,
    stage: task.stageIndex,
    selected,
    profile: s.player.profile,
    role: s.player.role,
    trustAfter: player.trust,
    sellerAfter: player.seller,
    time: new Date().toISOString(),
  };
  caseStore.set({
    ...s,
    player,
    history: [...s.history, record],
    run: { ...run, records: [...run.records, record] },
  });
  return record;
}

export function advanceRun(caseTitle: string) {
  const s = caseStore.get();
  const run = s.run;
  if (!run || run.records.length <= run.step) return;
  if (run.step < 2) {
    caseStore.set({ ...s, run: { ...run, step: run.step + 1 } });
    return;
  }
  const recs = run.records;
  const summary: RunSummary = {
    caseGroup: run.caseGroup,
    caseTitle,
    role: s.player.role,
    profile: s.player.profile,
    xp: recs.reduce((n, r) => n + r.xp, 0),
    correct: recs.filter((r) => r.exact).length,
    business: Math.round(recs.reduce((n, r) => n + r.business, 0) / 3),
    trustStart: run.trustStart,
    trustEnd: s.player.trust,
    sellerStart: run.sellerStart,
    sellerEnd: s.player.seller,
    time: new Date().toISOString(),
  };
  caseStore.set({
    ...s,
    runs: [...s.runs, summary],
    run: { ...run, step: 3, done: true },
  });
  boardStore.set(
    [
      ...boardStore.get(),
      {
        name: s.player.name,
        caseTitle,
        role: s.player.role,
        xp: summary.xp,
        correct: summary.correct,
        trustEnd: summary.trustEnd,
        sellerEnd: summary.sellerEnd,
        time: summary.time,
      },
    ]
      .sort(
        (a, b) =>
          b.xp - a.xp || b.correct - a.correct || a.time.localeCompare(b.time),
      )
      .slice(0, 10),
  );
}

export function resetCases() {
  caseStore.set(blankCases(caseStore.get().player.name));
}
export function resetAttempts() {
  attemptsStore.set([]);
}

export function exportProgress() {
  return JSON.stringify(
    {
      app: "CrossCare Academy",
      exported: new Date().toISOString(),
      cases: caseStore.get(),
      attempts: attemptsStore.get(),
    },
    null,
    1,
  );
}
export function importProgress(text: string) {
  const data = JSON.parse(text) as {
    cases?: CaseState;
    attempts?: RawAttempt[];
  };
  if (
    data.cases?.version !== 1 ||
    !Array.isArray(data.cases.history) ||
    !Array.isArray(data.attempts) ||
    typeof data.cases.player?.trust !== "number"
  )
    throw new Error("Tệp không đúng định dạng tiến độ CrossCare Academy.");
  caseStore.set({ ...blankCases(), ...data.cases, run: null });
  attemptsStore.set(data.attempts);
}

if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === CASE_KEY) caseStore.reload();
    if (e.key === BANK_KEY) attemptsStore.reload();
  });
