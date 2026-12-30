import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Ex, Lang } from "@/content/types";

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 20 * 60 * 1000;
export const HEART_REFILL_COST = 40;

export type VoiceMode = "mixed" | "female" | "male";
export type SensoryLevel = "soft" | "intense";
export type MistakeKind = "reading" | "listening" | "writing" | "speaking" | "vocab" | "trap" | "chinese";
export type MistakeItem = {
  id: string;
  kind: MistakeKind;
  prompt: string;
  expected: string;
  note?: string;
  course: "toefl" | "zh";
  count: number;
  resolved: number;
  lastAt: number;
  /** Snapshot ligero para re-practicar (mc, type, bank, speak). */
  ex?: Ex;
};
export type MockAttempt = {
  id: string;
  date: string;
  level: "b1" | "b2" | "c1" | "adaptive";
  mode: "full" | "reading" | "listening" | "speaking" | "writing";
  band: number;
  score120: number;
  sections: Partial<Record<"reading" | "listening" | "speaking" | "writing", { pct: number; band: number }>>;
  routing?: Partial<Record<"reading" | "listening", "upper" | "lower">>;
  pacing?: Partial<Record<"reading" | "listening" | "speaking" | "writing", { avgSec: number; targetSec: number }>>;
  totalItems: number;
  durationSec: number;
};
export type Srs = { box: number; due: number; seen: number; wrong: number };
export type Daily = { date: string; xp: number; lessons: number; correct: number; claimed: string[] };

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const DAY = 24 * 60 * 60 * 1000;
const BOX_DAYS = [0, 1, 2, 4, 8, 16, 32];

type State = {
  ready: boolean;
  onboarded: boolean;
  uiLang: Lang;
  courseId: string;
  dailyGoal: number;
  sound: boolean;
  haptics: boolean;
  sensoryLevel: SensoryLevel;
  showPinyin: boolean;
  showTranslation: boolean;
  slowTts: boolean;
  voiceMode: VoiceMode;
  examModeDefault: boolean;
  mockHistory: MockAttempt[];
  mistakes: MistakeItem[];
  mistakesConquered: number;
  unlockedHats: string[];
  equippedHat: string;
  chestsOpened: number;
  bestCombo: number;
  xp: number;
  gems: number;
  streak: number;
  lastActive: string;
  hearts: number;
  heartsAt: number;
  done: Record<string, number>;
  skipTo: Record<string, number>;
  srs: Record<string, Srs>;
  daily: Daily;
  perfect: number;
  // acciones
  setLang: (l: Lang) => void;
  finishOnboarding: (p: { courseId: string; goal: number }) => void;
  setCourse: (id: string) => void;
  set: (
    p: Partial<
      Pick<
        State,
        | "dailyGoal"
        | "sound"
        | "haptics"
        | "sensoryLevel"
        | "showPinyin"
        | "showTranslation"
        | "slowTts"
        | "voiceMode"
        | "examModeDefault"
      >
    >,
  ) => void;
  refreshHearts: () => void;
  loseHeart: () => void;
  refillHearts: () => boolean;
  grantHeart: () => void;
  completeLesson: (p: {
    lessonId: string;
    xp: number;
    gems: number;
    correct: number;
    total: number;
    wordResults: Record<string, boolean>;
  }) => number;
  recordMockAttempt: (a: MockAttempt, xp: number, gems: number) => void;
  recordMistake: (m: Omit<MistakeItem, "count" | "resolved" | "lastAt">) => void;
  resolveMistake: (id: string) => void;
  clearResolvedMistakes: () => void;
  claimChestReward: (p: { gems: number; hatId?: string }) => void;
  equipHat: (hatId: string) => void;
  recordBestCombo: (combo: number) => void;
  jumpTo: (courseId: string, lessonIndex: number) => void;
  claimQuest: (id: string, gems: number) => void;
  touchDaily: () => Daily;
  reset: () => void;
};

const freshDaily = (): Daily => ({ date: todayKey(), xp: 0, lessons: 0, correct: 0, claimed: [] });

const initial = {
  onboarded: false,
  uiLang: "es" as Lang,
  courseId: "hsk1",
  dailyGoal: 20,
  sound: true,
  haptics: true,
  sensoryLevel: "intense" as SensoryLevel,
  showPinyin: true,
  showTranslation: true,
  slowTts: false,
  voiceMode: "mixed" as VoiceMode,
  examModeDefault: false,
  mockHistory: [] as MockAttempt[],
  mistakes: [] as MistakeItem[],
  mistakesConquered: 0,
  unlockedHats: [] as string[],
  equippedHat: "",
  chestsOpened: 0,
  bestCombo: 0,
  xp: 0,
  gems: 20,
  streak: 0,
  lastActive: "",
  hearts: MAX_HEARTS,
  heartsAt: 0,
  done: {} as Record<string, number>,
  skipTo: {} as Record<string, number>,
  srs: {} as Record<string, Srs>,
  daily: freshDaily(),
  perfect: 0,
};

const capMistakes = (list: MistakeItem[]): MistakeItem[] => {
  const active = list.filter((x) => !x.resolved);
  const resolved = list.filter((x) => x.resolved > 0).slice(0, 30);
  return [...active, ...resolved].slice(0, 80);
};

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ready: false,
      ...initial,
      setLang: (uiLang) => set({ uiLang }),
      finishOnboarding: ({ courseId, goal }) => set({ onboarded: true, courseId, dailyGoal: goal }),
      setCourse: (courseId) => set({ courseId }),
      set: (p) => set(p),
      refreshHearts: () => {
        const s = get();
        if (s.hearts >= MAX_HEARTS) return;
        const now = Date.now();
        const gained = Math.floor((now - s.heartsAt) / HEART_REGEN_MS);
        if (gained > 0) {
          const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
          set({ hearts, heartsAt: hearts >= MAX_HEARTS ? 0 : s.heartsAt + gained * HEART_REGEN_MS });
        }
      },
      loseHeart: () => {
        const s = get();
        set({ hearts: Math.max(0, s.hearts - 1), heartsAt: s.hearts >= MAX_HEARTS ? Date.now() : s.heartsAt });
      },
      refillHearts: () => {
        const s = get();
        if (s.gems < HEART_REFILL_COST) return false;
        set({ gems: s.gems - HEART_REFILL_COST, hearts: MAX_HEARTS, heartsAt: 0 });
        return true;
      },
      grantHeart: () => {
        const s = get();
        set({ hearts: Math.min(MAX_HEARTS, s.hearts + 1) });
      },
      touchDaily: () => {
        const s = get();
        if (s.daily.date !== todayKey()) {
          const d = freshDaily();
          set({ daily: d });
          return d;
        }
        return s.daily;
      },
      completeLesson: ({ lessonId, xp, gems, correct, total, wordResults }) => {
        const s = get();
        const daily = s.daily.date === todayKey() ? s.daily : freshDaily();
        const today = todayKey();
        let streak = s.streak;
        if (s.lastActive !== today) {
          const y = todayKey(new Date(Date.now() - DAY));
          streak = s.lastActive === y ? s.streak + 1 : 1;
        }
        const stars = total === 0 ? 3 : correct / total >= 0.95 ? 3 : correct / total >= 0.8 ? 2 : 1;
        const srs = { ...s.srs };
        const now = Date.now();
        for (const [id, ok] of Object.entries(wordResults)) {
          const cur = srs[id] ?? { box: 0, due: 0, seen: 0, wrong: 0 };
          // Retroceso suave tipo FSRS para no castigar un despiste aislado desde caja alta
          const box = ok ? Math.min(BOX_DAYS.length - 1, cur.box + 1) : cur.box >= 2 ? Math.max(1, cur.box - 2) : 0;
          srs[id] = { box, due: now + BOX_DAYS[box] * DAY, seen: cur.seen + 1, wrong: cur.wrong + (ok ? 0 : 1) };
        }
        set({
          xp: s.xp + xp,
          gems: s.gems + gems,
          streak,
          lastActive: today,
          srs,
          done: { ...s.done, [lessonId]: Math.max(s.done[lessonId] ?? 0, stars) },
          daily: { ...daily, xp: daily.xp + xp, lessons: daily.lessons + 1, correct: daily.correct + correct },
          perfect: s.perfect + (stars === 3 && total > 0 ? 1 : 0),
        });
        return stars;
      },
      recordMockAttempt: (a, xp, gems) => {
        const s = get();
        const daily = s.daily.date === todayKey() ? s.daily : freshDaily();
        const today = todayKey();
        let streak = s.streak;
        if (s.lastActive !== today) {
          const y = todayKey(new Date(Date.now() - DAY));
          streak = s.lastActive === y ? s.streak + 1 : 1;
        }
        const prev = Array.isArray(s.mockHistory) ? s.mockHistory : [];
        set({
          xp: s.xp + xp,
          gems: s.gems + gems,
          streak,
          lastActive: today,
          daily: { ...daily, xp: daily.xp + xp, lessons: daily.lessons + 1 },
          mockHistory: [a, ...prev].slice(0, 30),
        });
      },
      recordMistake: (m) => {
        const s = get();
        const list = Array.isArray(s.mistakes) ? [...s.mistakes] : [];
        const now = Date.now();
        const idx = list.findIndex((it) => it.id === m.id);
        if (idx >= 0) {
          const existing = list[idx];
          list.splice(idx, 1);
          list.unshift({
            ...existing,
            ...m,
            count: existing.count + 1,
            resolved: 0,
            lastAt: now,
            ex: m.ex ?? existing.ex,
          });
        } else {
          list.unshift({ ...m, count: 1, resolved: 0, lastAt: now });
        }
        set({ mistakes: capMistakes(list) });
      },
      resolveMistake: (id) => {
        const s = get();
        const list = Array.isArray(s.mistakes) ? s.mistakes : [];
        let conquered = false;
        const next = list.map((it) => {
          if (it.id === id && !it.resolved) {
            conquered = true;
            return { ...it, resolved: 1, lastAt: Date.now() };
          }
          return it;
        });
        if (!conquered) return;
        set({
          mistakes: capMistakes(next),
          mistakesConquered: (s.mistakesConquered ?? 0) + 1,
        });
      },
      clearResolvedMistakes: () => {
        const s = get();
        const list = Array.isArray(s.mistakes) ? s.mistakes : [];
        set({ mistakes: list.filter((it) => !it.resolved) });
      },
      claimChestReward: ({ gems, hatId }) => {
        const s = get();
        const prev = Array.isArray(s.unlockedHats) ? s.unlockedHats : [];
        const unlockedHats = hatId && !prev.includes(hatId) ? [...prev, hatId] : prev;
        set({
          gems: s.gems + gems,
          unlockedHats,
          chestsOpened: (s.chestsOpened ?? 0) + 1,
        });
      },
      equipHat: (hatId) => set({ equippedHat: hatId }),
      recordBestCombo: (combo) => set((s) => ({ bestCombo: Math.max(s.bestCombo ?? 0, combo) })),
      jumpTo: (courseId, lessonIndex) =>
        set((s) => ({ skipTo: { ...s.skipTo, [courseId]: Math.max(s.skipTo[courseId] ?? -1, lessonIndex - 1) } })),
      claimQuest: (id, gems) =>
        set((s) => ({
          gems: s.gems + gems,
          daily: { ...s.daily, claimed: [...s.daily.claimed, id] },
        })),
      reset: () =>
        set({
          ...initial,
          daily: freshDaily(),
          mockHistory: [],
          mistakes: [],
          unlockedHats: [],
          onboarded: false,
        }),
    }),
    {
      name: "pandapath-v1",
      version: 2,
      migrate: (persistedState) => {
        const old = (persistedState && typeof persistedState === "object" ? persistedState : {}) as Partial<State>;
        return {
          ...initial,
          ...old,
          mockHistory: Array.isArray(old.mockHistory) ? old.mockHistory : [],
          mistakes: Array.isArray(old.mistakes) ? old.mistakes : [],
          mistakesConquered: typeof old.mistakesConquered === "number" ? old.mistakesConquered : 0,
          unlockedHats: Array.isArray(old.unlockedHats) ? old.unlockedHats : [],
          sensoryLevel: old.sensoryLevel === "soft" || old.sensoryLevel === "intense" ? old.sensoryLevel : "intense",
          daily: old.daily && typeof old.daily === "object" ? old.daily : freshDaily(),
        } as State;
      },
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
        useApp.setState({ ready: true });
      },
      partialize: ({ ready: _r, ...rest }) => {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(rest)) if (typeof v !== "function") out[k] = v;
        return out as never;
      },
    },
  ),
);

export const dueWords = (srs: Record<string, Srs>, now = Date.now()) =>
  Object.entries(srs)
    .filter(([, v]) => v.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);

export const activeMistakes = (mistakes: MistakeItem[] | undefined, course?: "toefl" | "zh"): MistakeItem[] =>
  (Array.isArray(mistakes) ? mistakes : [])
    .filter((m) => !m.resolved && (!course || m.course === course))
    .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);
