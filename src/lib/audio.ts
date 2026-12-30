import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { Platform } from "react-native";
import { findLesson } from "@/content";
import { AUDIO_MAP, type AudioClip } from "@/content/generated/audio-map";
import type { SayTurn, SpeechLang, VoiceAccent, VoiceGender } from "@/content/types";
import { useApp } from "@/store/app-store";

export type Sfx =
  | "correct"
  | "wrong"
  | "tap"
  | "tile"
  | "next"
  | "complete"
  | "combo_1"
  | "combo_2"
  | "combo_3"
  | "combo_4"
  | "combo_5"
  | "combo_6"
  | "chest_shake"
  | "chest_open"
  | "level_up";

const SOURCES: Record<Sfx, number> = {
  correct: require("../../assets/sounds/correct.wav"),
  wrong: require("../../assets/sounds/wrong.wav"),
  tap: require("../../assets/sounds/tap.wav"),
  tile: require("../../assets/sounds/tile.wav"),
  next: require("../../assets/sounds/next.wav"),
  complete: require("../../assets/sounds/complete.wav"),
  combo_1: require("../../assets/sounds/combo_1.wav"),
  combo_2: require("../../assets/sounds/combo_2.wav"),
  combo_3: require("../../assets/sounds/combo_3.wav"),
  combo_4: require("../../assets/sounds/combo_4.wav"),
  combo_5: require("../../assets/sounds/combo_5.wav"),
  combo_6: require("../../assets/sounds/combo_6.wav"),
  chest_shake: require("../../assets/sounds/chest_shake.wav"),
  chest_open: require("../../assets/sounds/chest_open.wav"),
  level_up: require("../../assets/sounds/level_up.wav"),
};

const PRELOAD_SFX: Sfx[] = [
  "tap",
  "tile",
  "next",
  "wrong",
  "combo_1",
  "combo_2",
  "combo_3",
  "combo_4",
  "combo_5",
  "combo_6",
];

const players: Partial<Record<Sfx, AudioPlayer>> = {};
let modeSet = false;

export const resetAudioModeAfterRecording = () => {
  modeSet = false;
};

const ensureAudioMode = async () => {
  if (modeSet) return;
  modeSet = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: "mixWithOthers" });
  } catch {
    modeSet = false;
  }
};

export const preloadSfx = async () => {
  if (!useApp.getState().sound) return;
  try {
    await ensureAudioMode();
    for (const name of PRELOAD_SFX) {
      if (!players[name]) {
        players[name] = createAudioPlayer(SOURCES[name]);
      }
    }
  } catch {
    /* la precarga nunca debe romper la lección */
  }
};

export const sfx = async (name: Sfx) => {
  const { sound, sensoryLevel } = useApp.getState();
  if (!sound) return;
  try {
    await ensureAudioMode();
    let p = players[name];
    const created = !p;
    if (!p) {
      p = createAudioPlayer(SOURCES[name]);
      players[name] = p;
    }
    const baseVol = (sensoryLevel ?? "intense") === "soft" ? 0.65 : 1.0;
    p.volume = name === "next" ? baseVol * 0.78 : baseVol;
    if (!created) {
      await p.seekTo(0);
    }
    p.play();
  } catch {
    /* el sonido nunca debe romper la lección */
  }
};

export const sfxCombo = (combo: number) => {
  const step = Math.max(1, Math.min(6, combo));
  return sfx(`combo_${step}` as Sfx);
};

export type BuzzKind = "tap" | "tile" | "ok" | "bad" | "chest_shake" | "chest_roll" | "level_up";

const safeImpact = (style: Haptics.ImpactFeedbackStyle) => {
  try {
    Haptics.impactAsync(style);
  } catch {
    /* noop */
  }
};

const safeNotif = (type: Haptics.NotificationFeedbackType) => {
  try {
    Haptics.notificationAsync(type);
  } catch {
    /* noop */
  }
};

const safeAndroid = (kind: Haptics.AndroidHaptics) => {
  if (Platform.OS !== "android") return;
  try {
    Haptics.performAndroidHapticsAsync(kind);
  } catch {
    /* noop */
  }
};

export const buzz = (kind: BuzzKind = "tap", combo = 1) => {
  const st = useApp.getState();
  if (!st.haptics) return;
  const intense = (st.sensoryLevel ?? "intense") === "intense";
  try {
    if (kind === "tap") {
      if (intense) safeImpact(Haptics.ImpactFeedbackStyle.Light);
      else Haptics.selectionAsync();
      return;
    }
    if (kind === "tile") {
      if (Platform.OS === "android") safeAndroid(Haptics.AndroidHaptics.Segment_Tick);
      else safeImpact(Haptics.ImpactFeedbackStyle.Light);
      return;
    }
    if (kind === "bad") {
      if (Platform.OS === "android" && intense) safeAndroid(Haptics.AndroidHaptics.Reject);
      safeNotif(Haptics.NotificationFeedbackType.Error);
      return;
    }
    if (kind === "chest_shake") {
      safeImpact(intense ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
      return;
    }
    if (kind === "chest_roll") {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => safeImpact(Haptics.ImpactFeedbackStyle.Light), 110);
      setTimeout(() => safeImpact(intense ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light), 200);
      setTimeout(() => safeImpact(intense ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium), 300);
      return;
    }
    if (kind === "level_up") {
      safeImpact(intense ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => safeImpact(intense ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium), 90);
      setTimeout(() => {
        if (Platform.OS === "android") safeAndroid(Haptics.AndroidHaptics.Confirm);
        safeNotif(Haptics.NotificationFeedbackType.Success);
      }, 210);
      return;
    }
    // kind === "ok" — escalado progresivo por combo
    if (combo <= 1) {
      if (intense) safeNotif(Haptics.NotificationFeedbackType.Success);
      else safeImpact(Haptics.ImpactFeedbackStyle.Light);
    } else if (combo <= 4) {
      safeImpact(intense ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => safeImpact(Haptics.ImpactFeedbackStyle.Light), 75);
    } else {
      safeImpact(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => safeImpact(Haptics.ImpactFeedbackStyle.Medium), 65);
      if (intense) setTimeout(() => safeImpact(Haptics.ImpactFeedbackStyle.Heavy), 140);
    }
  } catch {
    /* sin vibración disponible */
  }
};

const RATE: Record<SpeechLang, [number, number]> = {
  "zh-CN": [0.85, 0.58],
  "en-US": [0.95, 0.72],
  "es-ES": [0.95, 0.75],
};

// ---------------- Selección dinámica de voz por lección ----------------
let lessonGender: VoiceGender = "f";
let activeLessonId = "";
let practiceSessionCounter = 0;
let lastPracticeId = "";

const hashStr = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

export const computeBaseLessonGender = (lessonId: string): VoiceGender => {
  const mode = useApp.getState().voiceMode;
  if (mode === "female") return "f";
  if (mode === "male") return "m";
  const found = findLesson(lessonId);
  if (found) {
    return found.index % 2 === 0 ? "f" : "m";
  }
  if (lessonId !== lastPracticeId) {
    lastPracticeId = lessonId;
    practiceSessionCounter += 1;
  }
  return (hashStr(lessonId) + practiceSessionCounter) % 2 === 0 ? "f" : "m";
};

export const setActiveGender = (gender: VoiceGender) => {
  const mode = useApp.getState().voiceMode;
  lessonGender = mode === "female" ? "f" : mode === "male" ? "m" : gender;
};

export const setLessonVoice = (lessonId: string) => {
  activeLessonId = lessonId;
  lessonGender = computeBaseLessonGender(lessonId);
};

export const voiceLabelFor = (lang: "zh" | "en", gender: VoiceGender, accent?: VoiceAccent): string => {
  if (lang === "zh") {
    return gender === "f" ? "Xiaoxiao (F)" : "Yunxi (M)";
  }
  if (accent === "gb") return gender === "f" ? "Sonia (F · UK)" : "Ryan (M · UK)";
  if (accent === "au") return gender === "f" ? "Natasha (F · AU)" : "William (M · AU)";
  if (accent === "ca") return gender === "f" ? "Clara (F · CA)" : "Liam (M · CA)";
  return gender === "f" ? "Ava (F)" : "Andrew (M)";
};

export const getLessonVoice = (lang: "zh" | "en" = "zh"): { gender: VoiceGender; label: string } => {
  const mode = useApp.getState().voiceMode;
  const g: VoiceGender = mode === "female" ? "f" : mode === "male" ? "m" : lessonGender;
  return { gender: g, label: voiceLabelFor(lang, g) };
};

export const activeLessonName = () => activeLessonId;

// ---------------- Caché y ranking de voces del dispositivo (fallback HSK 2–9) ----------------
type VoiceEntry = { identifier: string; language: string; qualityScore: number; gender: VoiceGender | null };
let rankedVoicesCache: Promise<Record<"zh" | "en" | "es", VoiceEntry[]>> | null = null;
let voiceCache: Promise<Record<"zh" | "en" | "es", boolean>> | null = null;

const FEMALE_RE = /(xiaoxiao|xiaoyi|xiaobei|xiaoni|hsiao|huihui|yaoyao|tingting|meijia|sinji|yu-?shu|samantha|ava|emma|aria|jenny|michelle|sonia|hollie|karen|moira|tessa|victoria|female|woman|fem|-f-|zh-cn-x-ccc|zh-cn-x-ccd)/i;
const MALE_RE = /(yunxi|yunyang|yunjian|yunxia|yunjhe|kangkang|daniel|alex|andrew|brian|guy|christopher|oliver|ryan|eric|steffan|roger|male|man|-m-|zh-cn-x-cce|zh-cn-x-ccf)/i;

const scoreVoice = (v: Speech.Voice): number => {
  let s = 0;
  const id = `${v.identifier ?? ""} ${v.name ?? ""}`;
  if (v.quality === Speech.VoiceQuality.Enhanced) s += 100;
  if (/(neural|natural|premium|enhanced|wavenet|studio|network)/i.test(id)) s += 40;
  if (/(local|compact|legacy)/i.test(id)) s -= 10;
  if (/(espeak|pico)/i.test(id)) s -= 100;
  return s;
};

const guessGender = (v: Speech.Voice): VoiceGender | null => {
  const id = `${v.identifier ?? ""} ${v.name ?? ""}`;
  if (FEMALE_RE.test(id)) return "f";
  if (MALE_RE.test(id)) return "m";
  return null;
};

const loadRankedVoices = () => {
  rankedVoicesCache ??= (async () => {
    const out: Record<"zh" | "en" | "es", VoiceEntry[]> = { zh: [], en: [], es: [] };
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      for (const v of voices) {
        const lc = (v.language ?? "").toLowerCase();
        const key = lc.startsWith("zh") ? "zh" : lc.startsWith("en") ? "en" : lc.startsWith("es") ? "es" : null;
        if (!key) continue;
        out[key].push({
          identifier: v.identifier,
          language: v.language,
          qualityScore: scoreVoice(v),
          gender: guessGender(v),
        });
      }
      for (const k of ["zh", "en", "es"] as const) {
        out[k].sort((a, b) => b.qualityScore - a.qualityScore);
      }
    } catch {
      /* fallback silencioso */
    }
    return out;
  })();
  return rankedVoicesCache;
};

/** Detecta si el motor de voz del dispositivo tiene voces para cada idioma. */
export const voiceSupport = () => {
  voiceCache ??= (async () => {
    try {
      const ranked = await loadRankedVoices();
      return { zh: ranked.zh.length > 0, en: ranked.en.length > 0, es: ranked.es.length > 0 };
    } catch {
      return { zh: true, en: true, es: true };
    }
  })();
  return voiceCache;
};

const pickBestDeviceVoice = async (
  lang: SpeechLang,
  wantedGender: VoiceGender,
  requireEnhancedMatch = false,
): Promise<string | undefined> => {
  const lp = lang.startsWith("zh") ? "zh" : lang.startsWith("en") ? "en" : "es";
  const list = (await loadRankedVoices())[lp];
  if (!list.length) return undefined;
  const matched = list.filter((v) => v.gender === wantedGender && (!requireEnhancedMatch || v.qualityScore >= 40));
  if (matched.length) return matched[0].identifier;
  if (requireEnhancedMatch) return undefined;
  return list[0].identifier;
};

// ---------------- Normalización y resolución de MP3 offline ----------------
const normAudioText = (text: string, lp: "zh" | "en" | "es") =>
  lp === "zh" ? text.replace(/\s+/g, "").trim() : text.replace(/\s+/g, " ").trim();

const resolveClip = (
  text: string,
  lang: SpeechLang,
  opts?: { gender?: VoiceGender; accent?: VoiceAccent; audioKey?: string },
): { clip: AudioClip; exactGender: boolean } | null => {
  if (opts?.audioKey && AUDIO_MAP[opts.audioKey]) {
    return { clip: AUDIO_MAP[opts.audioKey], exactGender: true };
  }
  const lp = lang.startsWith("zh") ? "zh" : lang.startsWith("en") ? "en" : "es";
  if (lp === "es") return null;
  const norm = normAudioText(text, lp);
  if (!norm) return null;

  const mode = useApp.getState().voiceMode;
  const wantedGender: VoiceGender = opts?.gender ?? (mode === "female" ? "f" : mode === "male" ? "m" : lessonGender);

  if (opts?.accent && opts.accent !== "us" && AUDIO_MAP[`${lp}|${wantedGender}|${opts.accent}|${norm}`]) {
    return { clip: AUDIO_MAP[`${lp}|${wantedGender}|${opts.accent}|${norm}`], exactGender: true };
  }
  if (opts?.accent && opts.accent !== "us" && AUDIO_MAP[`${lp}|f|${opts.accent}|${norm}`]) {
    const clip = AUDIO_MAP[`${lp}|f|${opts.accent}|${norm}`];
    return { clip, exactGender: clip.gender === wantedGender };
  }
  if (opts?.accent && opts.accent !== "us" && AUDIO_MAP[`${lp}|m|${opts.accent}|${norm}`]) {
    const clip = AUDIO_MAP[`${lp}|m|${opts.accent}|${norm}`];
    return { clip, exactGender: clip.gender === wantedGender };
  }
  if (AUDIO_MAP[`${lp}|${wantedGender}|${norm}`]) {
    return { clip: AUDIO_MAP[`${lp}|${wantedGender}|${norm}`], exactGender: true };
  }
  if (AUDIO_MAP[`${lp}|${norm}`]) {
    const clip = AUDIO_MAP[`${lp}|${norm}`];
    return { clip, exactGender: clip.gender === wantedGender };
  }
  return null;
};

// ---------------- Control global de reproducción ----------------
let playSeq = 0;
let activePlayer: AudioPlayer | null = null;
let activeSub: { remove: () => void } | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;
let activeFinish: (() => void) | null = null;

const releaseActivePlayer = () => {
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  if (activeSub) {
    try {
      activeSub.remove();
    } catch {
      /* noop */
    }
    activeSub = null;
  }
  if (activePlayer) {
    try {
      activePlayer.pause();
      activePlayer.remove();
    } catch {
      /* noop */
    }
    activePlayer = null;
  }
  if (activeFinish) {
    const fn = activeFinish;
    activeFinish = null;
    fn();
  }
};

export const stopSpeaking = () => {
  playSeq += 1;
  releaseActivePlayer();
  try {
    Speech.stop();
  } catch {
    /* noop */
  }
};

const playMp3 = (clip: AudioClip, slow: boolean, seq: number): Promise<boolean> =>
  new Promise((resolve) => {
    if (seq !== playSeq) {
      resolve(false);
      return;
    }
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (activeFinish === cancelFn) activeFinish = null;
      if (seq === playSeq) releaseActivePlayer();
      resolve(ok);
    };
    const cancelFn = () => done(false);

    (async () => {
      try {
        await ensureAudioMode();
        if (seq !== playSeq) {
          done(false);
          return;
        }
        const player = createAudioPlayer(clip.src);
        activePlayer = player;
        activeFinish = cancelFn;
        if (slow) {
          try {
            player.shouldCorrectPitch = true;
            player.setPlaybackRate(0.74, "high");
          } catch {
            try {
              player.setPlaybackRate(0.74);
            } catch {
              /* noop */
            }
          }
        }
        activeSub = player.addListener("playbackStatusUpdate", (status) => {
          if (status.didJustFinish) done(true);
        });
        // Resguardo contra streams colgados en WebView/Android antiguos
        pendingTimer = setTimeout(() => done(true), 90000);
        player.play();
      } catch {
        done(false);
      }
    })();
  });

const playDeviceTts = (text: string, lang: SpeechLang, slow: boolean, wantedGender: VoiceGender, seq: number): Promise<void> =>
  new Promise((resolve) => {
    if (seq !== playSeq) {
      resolve();
      return;
    }
    (async () => {
      const voice = await pickBestDeviceVoice(lang, wantedGender);
      if (seq !== playSeq) {
        resolve();
        return;
      }
      try {
        Speech.speak(text, {
          language: lang,
          voice,
          rate: RATE[lang][slow ? 1 : 0],
          onDone: () => resolve(),
          onStopped: () => resolve(),
          onError: () => resolve(),
        });
      } catch {
        resolve();
      }
    })();
  });

const playSingle = async (
  text: string,
  lang: SpeechLang,
  slow: boolean,
  seq: number,
  opts?: { gender?: VoiceGender; accent?: VoiceAccent; audioKey?: string },
) => {
  const mode = useApp.getState().voiceMode;
  const wantedGender: VoiceGender = opts?.gender ?? (mode === "female" ? "f" : mode === "male" ? "m" : lessonGender);
  const found = resolveClip(text, lang, opts);

  if (found) {
    // Si el usuario forzó F/M en Perfil y el MP3 es del género opuesto (y no es un diálogo explícito),
    // usar voz Enhanced del dispositivo si existe; si no, preferir igual el MP3 neuronal claro.
    const forcedMismatch = !opts?.gender && mode !== "mixed" && !found.exactGender;
    if (forcedMismatch) {
      const enhancedId = await pickBestDeviceVoice(lang, wantedGender, true);
      if (seq !== playSeq) return;
      if (enhancedId) {
        await new Promise<void>((resolve) => {
          try {
            Speech.speak(text, {
              language: lang,
              voice: enhancedId,
              rate: RATE[lang][slow ? 1 : 0],
              onDone: () => resolve(),
              onStopped: () => resolve(),
              onError: () => resolve(),
            });
          } catch {
            resolve();
          }
        });
        return;
      }
    }
    const ok = await playMp3(found.clip, slow, seq);
    if (ok || seq !== playSeq) return;
  }

  await playDeviceTts(text, lang, slow, wantedGender, seq);
};

export type SpeakOpts = {
  slow?: boolean;
  gender?: VoiceGender;
  accent?: VoiceAccent;
  audioKey?: string;
  turns?: SayTurn[];
  onDone?: () => void;
  onTurn?: (index: number) => void;
};

export const speak = (text: string, lang: SpeechLang, opts?: SpeakOpts) => {
  const { slowTts } = useApp.getState();
  const slow = opts?.slow ?? slowTts;
  stopSpeaking();
  const seq = playSeq;

  (async () => {
    if (opts?.turns?.length) {
      for (let i = 0; i < opts.turns.length; i++) {
        if (seq !== playSeq) break;
        const turn = opts.turns[i];
        opts.onTurn?.(i);
        await playSingle(turn.text, lang, slow, seq, {
          gender: turn.gender,
          accent: turn.accent,
          audioKey: turn.audioKey,
        });
        if (seq !== playSeq) break;
        if (i < opts.turns.length - 1) {
          await new Promise<void>((resolve) => {
            pendingTimer = setTimeout(() => {
              pendingTimer = null;
              resolve();
            }, 320);
          });
        }
      }
      if (seq === playSeq) opts?.onDone?.();
      return;
    }

    await playSingle(text, lang, slow, seq, {
      gender: opts?.gender,
      accent: opts?.accent,
      audioKey: opts?.audioKey,
    });
    if (seq === playSeq) opts?.onDone?.();
  })();
};
