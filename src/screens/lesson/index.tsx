import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BambooChest } from "@/components/bamboo-chest";
import { Exercise, Result } from "@/components/exercises";
import { Panda } from "@/components/panda";
import { AnimatedPanda, ComboBadge, ConfettiBurst, ShakeBox } from "@/components/sensory";
import { Button, Progress } from "@/components/ui";
import { findLesson } from "@/content";
import { buildAdaptiveStage, exSignature, type AdaptiveStage } from "@/content/toefl-bank";
import type { Ex, ExamSection, Say, VoiceGender } from "@/content/types";
import { K, useT } from "@/i18n";
import {
  buzz,
  computeBaseLessonGender,
  preloadSfx,
  setActiveGender,
  setLessonVoice,
  sfx,
  sfxCombo,
  speak,
  stopSpeaking,
  voiceLabelFor,
} from "@/lib/audio";
import { buildLesson } from "@/lib/builder";
import { computeMockScore, type MockScoreSummary } from "@/lib/toefl-eval";
import {
  HEART_REFILL_COST,
  HEART_REGEN_MS,
  dueWords,
  todayKey,
  useApp,
  type MistakeItem,
  type MistakeKind,
} from "@/store/app-store";
import { colors } from "@/theme";

type Phase = "answer" | "feedback" | "done";

const wordIdsOf = (ex: Ex): string[] => {
  if (ex.t === "intro") return [ex.word.id];
  if (ex.t === "match") return ex.wordIds ?? [];
  if (ex.t === "mc" || ex.t === "bank" || ex.t === "trace" || ex.t === "speak") return ex.wordId ? [ex.wordId] : [];
  return [];
};

const secOf = (ex: Ex): ExamSection | undefined => {
  if ("section" in ex) return ex.section;
  return undefined;
};

const feedbackSayOf = (ex: Ex | undefined): Say | undefined => {
  if (!ex) return undefined;
  if ("sayOnFeedback" in ex && ex.sayOnFeedback) return ex.sayOnFeedback;
  if ("say" in ex && ex.say) return ex.say;
  return undefined;
};

const buildMistakeSnapshot = (
  ex: Ex,
  r: Result,
  isToefl: boolean,
): Omit<MistakeItem, "count" | "resolved" | "lastAt"> | null => {
  if (!r.correct && !r.note) return null;
  const kind: MistakeKind = isToefl
    ? (secOf(ex) ?? (ex.t === "mc" && ex.wordId ? "vocab" : "reading"))
    : "chinese";
  let id = "mistakeId" in ex && ex.mistakeId ? ex.mistakeId : "";
  let prompt = "";
  if (ex.t === "mc") {
    if (!id) id = `${kind}:${ex.passage?.title ?? ""}|${ex.stem.slice(0, 60)}`;
    prompt = ex.say?.hideText ? ex.say.text.slice(0, 90) : ex.stem;
  } else if (ex.t === "type") {
    if (!id) id = `type:${ex.before ?? ""}${ex.ans[0]}`;
    prompt = `${ex.before ?? ""}___${ex.after ?? ""}`;
  } else if (ex.t === "bank") {
    if (!id) id = `bank:${ex.stem.slice(0, 60)}`;
    prompt = ex.stem;
  } else if (ex.t === "cloze") {
    if (!id) id = `cloze:${ex.title ?? ex.stem.slice(0, 40)}`;
    prompt = ex.title ?? ex.stem;
  } else if (ex.t === "speak") {
    if (!id) id = `speak:${ex.text.slice(0, 60)}`;
    prompt = ex.text;
  } else {
    return null;
  }
  const expected = r.correct ?? "";
  if (!expected) return null;
  const snapshot = ex.t === "mc" || ex.t === "type" || ex.t === "bank" || ex.t === "speak" ? ex : undefined;
  return {
    id,
    kind,
    prompt,
    expected: expected.slice(0, 200),
    note: r.note?.slice(0, 240),
    course: isToefl ? "toefl" : "zh",
    ex: snapshot,
  };
};

type RoutingBanner = {
  branch: "upper" | "lower";
  sec: "reading" | "listening";
  pct: number;
  nextItems: Ex[];
  nextStage: AdaptiveStage;
};

const fmtClock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

export function LessonScreen({ lessonId }: { lessonId: string }) {
  const { t, lang, tr } = useT();
  const app = useApp();
  const isMock = lessonId.startsWith("mock:toefl:");
  const practice = isMock || lessonId === "review" || lessonId.startsWith("drill:");

  const built = useMemo(() => {
    const s = useApp.getState();
    setLessonVoice(lessonId);
    return buildLesson(lessonId, lang, {
      dueIds: dueWords(s.srs),
      learnedIds: Object.keys(s.srs),
      courseId: s.courseId,
      mistakes: s.mistakes,
    });
  }, [lessonId, lang]);

  const examMock = built?.examMock;
  const isToeflLesson =
    isMock ||
    lessonId.startsWith("toefl") ||
    lessonId.startsWith("drill:toefl_") ||
    (lessonId === "review" && app.courseId === "toefl") ||
    (lessonId === "drill:mistakes" && app.courseId === "toefl");

  const [examMode, setExamMode] = useState<boolean>(() => isMock || Boolean(isToeflLesson && useApp.getState().examModeDefault));
  const alternatesPerEx =
    !examMock &&
    app.voiceMode === "mixed" &&
    (lessonId.endsWith("-test") || lessonId === "review" || lessonId.startsWith("drill:"));
  const baseGender = useMemo(() => computeBaseLessonGender(lessonId), [lessonId]);
  const genderForIndex = useCallback(
    (i: number): VoiceGender => {
      if (app.voiceMode === "female") return "f";
      if (app.voiceMode === "male") return "m";
      if (alternatesPerEx && i % 2 === 1) return baseGender === "f" ? "m" : "f";
      return baseGender;
    },
    [app.voiceMode, alternatesPerEx, baseGender],
  );

  const [queue, setQueue] = useState<Ex[]>(built?.ex ?? []);
  const [baseQueueLen, setBaseQueueLen] = useState<number>(Math.max(1, built?.ex.length ?? 1));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("answer");
  const [result, setResult] = useState<Result | null>(null);
  const [fbTag, setFbTag] = useState<"conquered" | "recovered" | null>(null);
  const [canCheck, setCanCheck] = useState(false);
  const [quit, setQuit] = useState(false);
  const [noHearts, setNoHearts] = useState(() => !practice && useApp.getState().hearts <= 0);
  const [mountedAt] = useState(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [routingBanner, setRoutingBanner] = useState<RoutingBanner | null>(null);

  const turnGender = genderForIndex(idx);

  // Estado del modelo de gancho sensorial
  const [combo, setCombo] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [pandaPulse, setPandaPulse] = useState(0);
  const maxComboRef = useRef(0);
  const fbSpeechTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemStartRef = useRef<number>(mountedAt);

  // Estado de enrutamiento adaptativo ETS 2026–2027
  const adaptiveStageRef = useRef<AdaptiveStage | null>(
    examMock?.adaptive
      ? examMock.mode === "listening"
        ? "listening_m1"
        : examMock.mode === "writing"
          ? "writing_upper"
          : examMock.mode === "speaking"
            ? "speaking_upper"
            : "reading_m1"
      : null,
  );
  const seenKeysRef = useRef<Set<string>>(new Set((built?.ex ?? []).map(exSignature)));
  const routingRef = useRef<Partial<Record<"reading" | "listening", "upper" | "lower">>>({});
  const stageScoresRef = useRef<number[]>([]);

  const [summary, setSummary] = useState<{
    xp: number;
    gems: number;
    acc: number;
    stars: number;
    unitSealed?: boolean;
    mock?: MockScoreSummary;
  } | null>(null);
  const checkRef = useRef<(() => Result) | null>(null);
  const stats = useRef({
    correct: 0,
    total: 0,
    words: {} as Record<string, boolean>,
    retried: new Set<Ex>(),
    sections: {} as Partial<Record<ExamSection, number[]>>,
    pacing: {} as Partial<Record<ExamSection, number[]>>,
  });

  const clearFbSpeech = useCallback(() => {
    if (fbSpeechTimer.current) {
      clearTimeout(fbSpeechTimer.current);
      fbSpeechTimer.current = null;
    }
  }, []);

  useEffect(() => {
    setActiveGender(turnGender);
  }, [turnGender]);

  useEffect(() => {
    itemStartRef.current = Date.now();
  }, [idx]);

  useEffect(() => {
    preloadSfx();
    useApp.getState().refreshHearts();
    return () => {
      clearFbSpeech();
      stopSpeaking();
    };
  }, [lessonId, clearFbSpeech]);

  useEffect(() => {
    if (!examMock || phase === "done") return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - mountedAt) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [examMock, phase, mountedAt]);

  const ex = queue[idx];

  const bind = useCallback((fn: (() => Result) | null) => {
    checkRef.current = fn;
    setCanCheck(!!fn);
  }, []);

  const finish = useCallback(() => {
    clearFbSpeech();
    const st = stats.current;
    const acc = st.total ? st.correct / st.total : 1;
    const xp = examMock ? Math.round(acc * 80) + 30 : st.correct * 10 + 5 + (acc >= 0.95 ? 5 : 0);
    const gems = examMock ? 10 + (acc >= 0.8 ? 10 : 0) : 2 + (acc >= 0.95 ? 2 : 0);
    useApp.getState().recordBestCombo(maxComboRef.current);

    if (examMock) {
      const mock = computeMockScore(st.sections, examMock.level, {
        routing: Object.keys(routingRef.current).length ? routingRef.current : undefined,
        pacing: st.pacing,
      });
      const durationSec = Math.max(1, Math.round((Date.now() - mountedAt) / 1000));
      useApp.getState().recordMockAttempt(
        {
          id: `${Date.now()}-${examMock.level}-${examMock.mode}`,
          date: todayKey(),
          level: examMock.level,
          mode: examMock.mode,
          band: mock.band,
          score120: mock.score120,
          sections: mock.sections,
          routing: mock.routing,
          pacing: mock.pacing,
          totalItems: st.total,
          durationSec,
        },
        xp,
        gems,
      );
      if (mock.score120 >= 86) {
        sfx("level_up");
        buzz("level_up");
      } else {
        sfx("complete");
        buzz("ok", 5);
      }
      setConfettiKey((n) => n + 1);
      setSummary({ xp, gems, acc, stars: mock.score120 >= 86 ? 3 : mock.score120 >= 72 ? 2 : 1, mock });
      setPhase("done");
      return;
    }

    const prevDone = { ...useApp.getState().done };
    const found = !practice ? findLesson(lessonId) : undefined;
    const wasUnitDone = found ? found.unit.lessons.every((ls) => !!prevDone[ls.id]) : true;
    const stars = useApp.getState().completeLesson({ lessonId, xp, gems, correct: st.correct, total: st.total, wordResults: st.words });
    const afterDone = useApp.getState().done;
    const unitSealed = Boolean(found && !wasUnitDone && found.unit.lessons.every((ls) => !!afterDone[ls.id]));

    if (practice) useApp.getState().grantHeart();
    if (unitSealed) {
      sfx("level_up");
      buzz("level_up");
    } else {
      sfx("complete");
      buzz("ok", 5);
    }
    setConfettiKey((n) => n + 1);
    setSummary({ xp, gems, acc, stars, unitSealed });
    setPhase("done");
  }, [lessonId, practice, examMock, mountedAt, clearFbSpeech]);

  const continueAfterRouting = useCallback(() => {
    if (!routingBanner) return;
    const { nextItems, nextStage } = routingBanner;
    adaptiveStageRef.current = nextStage;
    stageScoresRef.current = [];
    setRoutingBanner(null);
    setQueue((q) => [...q, ...nextItems]);
    setBaseQueueLen((n) => n + nextItems.length);
    setActiveGender(genderForIndex(idx + 1));
    setIdx((i) => i + 1);
    setPhase("answer");
  }, [routingBanner, idx, genderForIndex]);

  const advance = useCallback(() => {
    clearFbSpeech();
    stopSpeaking();
    checkRef.current = null;
    setCanCheck(false);
    setResult(null);
    setFbTag(null);
    if (idx + 1 >= queue.length) {
      if (examMock?.adaptive && adaptiveStageRef.current) {
        const stage = adaptiveStageRef.current;
        const scores = stageScoresRef.current;
        const m1Pct = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

        if (stage === "reading_m1") {
          const branch = m1Pct >= 0.7 ? "upper" : "lower";
          routingRef.current.reading = branch;
          const nextStage: AdaptiveStage = branch === "upper" ? "reading_m2_upper" : "reading_m2_lower";
          const nextItems = buildAdaptiveStage(nextStage, seenKeysRef.current);
          sfx(branch === "upper" ? "level_up" : "next");
          buzz(branch === "upper" ? "level_up" : "tap");
          setRoutingBanner({ branch, sec: "reading", pct: Math.round(m1Pct * 100), nextItems, nextStage });
          return;
        }
        if ((stage === "reading_m2_upper" || stage === "reading_m2_lower") && examMock.mode === "full") {
          const nextItems = buildAdaptiveStage("listening_m1", seenKeysRef.current);
          adaptiveStageRef.current = "listening_m1";
          stageScoresRef.current = [];
          setQueue((q) => [...q, ...nextItems]);
          setBaseQueueLen((n) => n + nextItems.length);
          setActiveGender(genderForIndex(idx + 1));
          setIdx((i) => i + 1);
          setPhase("answer");
          return;
        }
        if (stage === "listening_m1") {
          const branch = m1Pct >= 0.7 ? "upper" : "lower";
          routingRef.current.listening = branch;
          const nextStage: AdaptiveStage = branch === "upper" ? "listening_m2_upper" : "listening_m2_lower";
          const nextItems = buildAdaptiveStage(nextStage, seenKeysRef.current);
          sfx(branch === "upper" ? "level_up" : "next");
          buzz(branch === "upper" ? "level_up" : "tap");
          setRoutingBanner({ branch, sec: "listening", pct: Math.round(m1Pct * 100), nextItems, nextStage });
          return;
        }
        if ((stage === "listening_m2_upper" || stage === "listening_m2_lower") && examMock.mode === "full") {
          const overallUpper = routingRef.current.reading === "upper" || routingRef.current.listening === "upper";
          const w = buildAdaptiveStage(overallUpper ? "writing_upper" : "writing_lower", seenKeysRef.current);
          const sp = buildAdaptiveStage(overallUpper ? "speaking_upper" : "speaking_lower", seenKeysRef.current);
          const nextItems = [...w, ...sp];
          adaptiveStageRef.current = overallUpper ? "speaking_upper" : "speaking_lower";
          stageScoresRef.current = [];
          setQueue((q) => [...q, ...nextItems]);
          setBaseQueueLen((n) => n + nextItems.length);
          setActiveGender(genderForIndex(idx + 1));
          setIdx((i) => i + 1);
          setPhase("answer");
          return;
        }
      }
      finish();
      return;
    }
    setActiveGender(genderForIndex(idx + 1));
    setIdx((i) => i + 1);
    setPhase("answer");
  }, [idx, queue.length, finish, clearFbSpeech, genderForIndex, examMock]);

  const commit = useCallback(
    (r: Result) => {
      if (phase !== "answer" || !ex) return;
      if (r.skipped) {
        advance();
        return;
      }
      const st = stats.current;
      const real = ex.t !== "intro";
      for (const id of wordIdsOf(ex)) st.words[id] = ex.t === "intro" ? st.words[id] ?? true : (st.words[id] ?? true) && r.ok;

      const sec = secOf(ex) ?? (examMock?.mode !== "full" ? examMock?.mode : undefined);
      const val = typeof r.score === "number" ? r.score : r.ok ? 1 : 0;
      if (real && sec) {
        st.sections[sec] = [...(st.sections[sec] ?? []), val];
        const itemSec = Math.max(1, Math.round((Date.now() - itemStartRef.current) / 1000));
        st.pacing[sec] = [...(st.pacing[sec] ?? []), itemSec];
        if (examMock?.adaptive) {
          stageScoresRef.current.push(val);
        }
      }

      // Registro automático en Cuaderno de Errores / resolución al superar un error
      if (real) {
        if (!r.ok) {
          const snap = buildMistakeSnapshot(ex, r, isToeflLesson);
          if (snap) useApp.getState().recordMistake(snap);
        } else if ("mistakeId" in ex && ex.mistakeId) {
          useApp.getState().resolveMistake(ex.mistakeId);
          setFbTag("conquered");
        } else if (st.retried.has(ex)) {
          setFbTag("recovered");
        } else {
          setFbTag(null);
        }
      }

      if (r.silent) {
        if (real) {
          st.total += 1;
          if (r.ok) st.correct += 1;
        }
        advance();
        return;
      }
      if (real) {
        st.total += 1;
        if (r.ok) {
          st.correct += 1;
          const nextCombo = combo + 1;
          setCombo(nextCombo);
          if (nextCombo > maxComboRef.current) maxComboRef.current = nextCombo;
          sfxCombo(nextCombo);
          buzz("ok", nextCombo);
          setPopKey((n) => n + 1);
          setPandaPulse((n) => n + 1);
          if (nextCombo > 0 && nextCombo % 5 === 0) setConfettiKey((n) => n + 1);
        } else {
          setCombo(0);
          sfx("wrong");
          buzz("bad");
          setShakeKey((n) => n + 1);
          setPandaPulse((n) => n + 1);
        }
      }

      // Leer automáticamente la palabra/frase completa al comprobar (en la voz activa de la lección)
      clearFbSpeech();
      if (!examMock && "sayOnFeedback" in ex && ex.sayOnFeedback) {
        const sf = ex.sayOnFeedback;
        const g = sf.gender ?? turnGender;
        fbSpeechTimer.current = setTimeout(() => {
          speak(sf.text, sf.lang, { gender: g, accent: sf.accent, audioKey: sf.audioKey });
        }, 450);
      }

      if (!r.ok && !r.soft && !examMock) {
        if (!practice) useApp.getState().loseHeart();
        if (!st.retried.has(ex)) {
          st.retried.add(ex);
          setQueue((q) => [...q, ex]);
        }
      }
      setResult(r);
      setPhase("feedback");
    },
    [phase, ex, advance, practice, examMock, combo, clearFbSpeech, turnGender, isToeflLesson],
  );

  const onCheck = () => {
    const fn = checkRef.current;
    if (fn) commit(fn());
  };

  const onContinue = () => {
    if (!practice && useApp.getState().hearts <= 0 && result && !result.ok && !result.soft) {
      setNoHearts(true);
      return;
    }
    advance();
  };

  if (!built || !ex) {
    return (
      <SafeAreaView style={s.root}>
        <View style={s.center}>
          <Text style={s.title}>{t("loading")}</Text>
          <Button label={t("close")} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  if (phase === "done" && summary) {
    if (summary.mock && examMock) {
      const m = summary.mock;
      const goalHit = m.score120 >= 86;
      return (
        <SafeAreaView style={s.root}>
          <ConfettiBurst trigger={confettiKey} />
          <ScrollView contentContainerStyle={s.mockDone}>
            <AnimatedPanda size={120} mood={goalHit ? "cheer" : "happy"} react="celebrate" pulse={confettiKey} />
            <Text style={s.title}>{t("mock_report_title")}</Text>
            <Text style={s.mockSub}>
              {examMock.mode.toUpperCase()} · {examMock.level.toUpperCase()} · ⏱ {fmtClock(elapsedSec)}
            </Text>

            <View style={s.scoreHero}>
              <Text style={s.heroBand}>{m.band.toFixed(1)} / 6.0</Text>
              <Text style={s.hero120}>~{m.score120} / 120</Text>
              <Text style={[s.heroGoal, goalHit && { color: colors.bambooDark }]}>
                {goalHit ? t("exam_goal_met") : t("exam_gap", { n: 86 - m.score120 })}
              </Text>
            </View>

            <View style={s.secList}>
              {(["reading", "listening", "writing", "speaking"] as ExamSection[]).map((sec) => {
                const entry = m.sections[sec];
                if (!entry) return null;
                const route = sec === "reading" || sec === "listening" ? m.routing?.[sec] : undefined;
                return (
                  <View key={sec} style={s.secRow}>
                    <View style={s.secRowTop}>
                      <Text style={s.secName}>
                        {t(("skill_" + sec) as K)}
                        {route ? (route === "upper" ? ` · 🚀 ${t("route_upper_badge")}` : ` · 🛡️ ${t("route_lower_badge")}`) : ""}
                      </Text>
                      <Text style={s.secVal}>
                        {entry.band.toFixed(1)} / 6.0 ({Math.round(entry.pct * 100)}%)
                      </Text>
                    </View>
                    <Progress value={Math.max(0.05, entry.pct)} />
                  </View>
                );
              })}
            </View>

            {m.pacing && Object.keys(m.pacing).length > 0 && (
              <View style={s.secList}>
                <Text style={s.secName}>⏱ {t("pacing_title")}</Text>
                {(["reading", "listening", "writing", "speaking"] as ExamSection[]).map((sec) => {
                  const p = m.pacing?.[sec];
                  if (!p) return null;
                  const onTime = p.avgSec <= p.targetSec;
                  return (
                    <View key={`p-${sec}`} style={s.secRowTop}>
                      <Text style={s.mockSub}>{t(("skill_" + sec) as K)}</Text>
                      <Text style={{ fontSize: 12.5, fontWeight: "800", color: onTime ? colors.bambooDark : colors.goldDark }}>
                        {t("pacing_item", { avg: p.avgSec, target: p.targetSec })} · {onTime ? t("pacing_ok") : t("pacing_slow")}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}

            <BambooChest isToefl onOpen={() => setConfettiKey((n) => n + 1)} />

            <View style={s.stats}>
              <Stat label={t("xp_earned")} value={`+${summary.xp}`} color={colors.goldDark} />
              <Stat label={t("gems_earned")} value={`+${summary.gems} 💎`} color={colors.skyDark} />
            </View>
          </ScrollView>
          <View style={s.footer}>
            <Button label={t("cont")} onPress={() => router.back()} />
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={s.root}>
        <ConfettiBurst trigger={confettiKey} />
        <ScrollView contentContainerStyle={s.mockDone}>
          <AnimatedPanda size={145} mood="cheer" react="celebrate" pulse={confettiKey} />
          <Text style={s.title}>{t("lesson_complete")}</Text>
          {summary.unitSealed && (
            <View style={s.sealBanner}>
              <Text style={s.sealText}>🏆 {t("unit_sealed")}</Text>
            </View>
          )}
          <Text style={s.stars}>{"⭐".repeat(summary.stars)}</Text>
          <View style={s.stats}>
            <Stat label={t("xp_earned")} value={`+${summary.xp}`} color={colors.goldDark} />
            <Stat label={t("accuracy")} value={`${Math.round(summary.acc * 100)}%`} color={colors.bambooDark} />
            <Stat label={t("gems_earned")} value={`+${summary.gems} 💎`} color={colors.skyDark} />
          </View>
          {summary.acc >= 0.7 && (
            <BambooChest isToefl={isToeflLesson} onOpen={() => setConfettiKey((n) => n + 1)} />
          )}
          <Text style={s.streak}>
            🔥 {t("streak_label")}: {app.streak} {t("days")}
          </Text>
        </ScrollView>
        <View style={s.footer}>
          <Button label={t("cont")} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const good = result?.ok;
  const wait = Math.max(1, Math.ceil((app.heartsAt + HEART_REGEN_MS - mountedAt) / 60000));
  const curSection = secOf(ex);
  const fbSay = feedbackSayOf(ex);
  const langKey = isToeflLesson ? "en" : "zh";
  const isRetryRound = idx >= baseQueueLen && !examMock;
  const voicePillLabel =
    (ex.t === "mc" && ex.say?.turns?.length) || ex.t === "dialogue"
      ? `🎙️ ${t("voice_convo_2")}`
      : ex.t === "mc" && ex.say?.gender
        ? `🎙️ ${t("voice_teacher")}: ${voiceLabelFor(langKey, ex.say.gender, ex.say.accent)}`
        : ex.t === "speak" && ex.gender
          ? `🎙️ ${t("voice_teacher")}: ${voiceLabelFor(langKey, ex.gender, ex.accent)}`
          : ex.t === "essay" && ex.voiceGender
            ? `🎙️ ${t("voice_teacher")}: ${voiceLabelFor(langKey, ex.voiceGender)}`
            : `🎙️ ${t("voice_teacher")}: ${voiceLabelFor(langKey, turnGender)}${alternatesPerEx ? " · F↔M" : ""}`;

  return (
    <SafeAreaView style={s.root}>
      <ConfettiBurst trigger={confettiKey} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={s.header}>
          <Pressable accessibilityRole="button" accessibilityLabel={t("close")} onPress={() => setQuit(true)} hitSlop={12}>
            <Text style={s.x}>✕</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Progress value={Math.min(1, idx / Math.max(1, baseQueueLen))} glow={combo >= 5 || isRetryRound} />
          </View>
          <ComboBadge combo={combo} />
          {examMock ? (
            <Text style={s.clock}>⏱ {fmtClock(elapsedSec)}</Text>
          ) : !practice ? (
            <Text style={s.hearts}>❤️ {app.hearts}</Text>
          ) : null}
        </View>

        <View style={s.voiceRow}>
          {examMock ? (
            <Text style={s.mockPill}>
              🎓 {examMock.level === "adaptive" ? "ADAPTIVE" : examMock.level.toUpperCase()}
              {curSection ? ` · ${t(("skill_" + curSection) as K)}` : ""} · {idx + 1}/{queue.length}
            </Text>
          ) : isRetryRound ? (
            <Text style={s.mockPill}>↺ {t("retry_round")}</Text>
          ) : (
            <Text style={s.voicePill}>{voicePillLabel}</Text>
          )}
          {isToeflLesson && !examMock && (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                buzz("tap");
                setExamMode((v) => !v);
              }}
              style={[s.examToggle, examMode && s.examToggleOn]}
            >
              <Text style={[s.examToggleText, examMode && { color: colors.white }]}>
                🎓 {examMode ? t("exam_on") : t("exam_off")}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={s.body}>
          <ShakeBox shakeKey={shakeKey} popKey={popKey}>
            <Exercise key={idx} ex={ex} locked={phase !== "answer"} bind={bind} auto={commit} examMode={examMode} />
          </ShakeBox>
        </View>

        {phase === "answer" ? (
          <View style={s.footer}>
            <Button
              label={ex.t === "intro" ? t("cont") : t("check")}
              disabled={!canCheck}
              sfx={ex.t === "intro" ? "next" : null}
              noBuzz={ex.t !== "intro"}
              onPress={onCheck}
            />
          </View>
        ) : (
          <View style={[s.footer, s.fb, { backgroundColor: good ? colors.bambooSoft : colors.redSoft }]}>
            <View style={s.fbHead}>
              <AnimatedPanda
                size={52}
                mood={good ? "cheer" : "sad"}
                react={good ? "bounce" : "shake"}
                pulse={pandaPulse}
              />
              <View style={{ flex: 1 }}>
                <Text style={[s.fbTitle, { color: good ? colors.bambooDark : colors.redDark }]}>
                  {good ? "✓ " + t("correct") : "✗ " + t("wrong")}
                  {good && combo >= 3 ? `  🔥 ×${combo}` : ""}
                </Text>
                {good && fbTag ? (
                  <Text style={{ fontSize: 12.5, fontWeight: "900", color: colors.goldDark }}>
                    🌟 {fbTag === "conquered" ? t("mistake_conquered") : t("mistake_recovered")}
                  </Text>
                ) : null}
                {!good && result?.correct ? (
                  <Text style={[s.fbBody, { color: colors.redDark }]} numberOfLines={5}>
                    {t("correct_answer")} {result.correct}{tr(result.correct) ? `\n${tr(result.correct)}` : ""}
                  </Text>
                ) : null}
              </View>
              {fbSay && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("replay_feedback")}
                  onPress={() => {
                    buzz("tap");
                    speak(fbSay.text, fbSay.lang, {
                      gender: fbSay.gender ?? turnGender,
                      accent: fbSay.accent,
                      audioKey: fbSay.audioKey,
                      turns: fbSay.turns,
                    });
                  }}
                  style={[s.replayBtn, { backgroundColor: good ? colors.bamboo : colors.red }]}
                >
                  <Text style={{ fontSize: 18 }}>🔊</Text>
                </Pressable>
              )}
            </View>
            {result?.note ? (
              <Text style={[s.fbBody, { color: good ? colors.bambooDark : colors.redDark }]}>
                {result.note}{tr(result.note) ? `\n${tr(result.note)}` : ""}
              </Text>
            ) : null}
            <Button tone={good ? "primary" : "danger"} label={t("cont")} sfx="next" onPress={onContinue} />
          </View>
        )}
      </KeyboardAvoidingView>

      <Modal transparent animationType="fade" visible={!!routingBanner} onRequestClose={continueAfterRouting}>
        <View style={s.scrim}>
          <View style={s.dialog}>
            <Panda size={88} mood={routingBanner?.branch === "upper" ? "cheer" : "think"} />
            <Text style={s.title}>
              {routingBanner?.branch === "upper" ? `🚀 ${t("route_upper_title")}` : `🛡️ ${t("route_lower_title")}`}
            </Text>
            <Text style={s.dText}>
              {routingBanner?.branch === "upper"
                ? t("route_upper_body", { pct: routingBanner.pct })
                : t("route_lower_body", { pct: routingBanner?.pct ?? 0 })}
            </Text>
            <Button
              tone={routingBanner?.branch === "upper" ? "primary" : "secondary"}
              label={t("adaptive_continue")}
              sfx="next"
              onPress={continueAfterRouting}
              style={{ alignSelf: "stretch" }}
            />
          </View>
        </View>
      </Modal>

      <Modal transparent animationType="fade" visible={quit} onRequestClose={() => setQuit(false)}>
        <View style={s.scrim}>
          <View style={s.dialog}>
            <Panda size={90} mood="sad" />
            <Text style={s.title}>{t("quit_title")}</Text>
            <Text style={s.dText}>{t("quit_body")}</Text>
            <Button label={t("quit_no")} onPress={() => setQuit(false)} style={{ alignSelf: "stretch" }} />
            <Button tone="ghost" label={t("quit_yes")} onPress={() => router.back()} style={{ alignSelf: "stretch" }} />
          </View>
        </View>
      </Modal>

      <Modal transparent animationType="fade" visible={noHearts} onRequestClose={() => setNoHearts(false)}>
        <View style={s.scrim}>
          <View style={s.dialog}>
            <Panda size={90} mood="sleep" />
            <Text style={s.title}>{t("no_hearts")}</Text>
            <Text style={s.dText}>{t("no_hearts_body")}</Text>
            <Text style={s.dText}>{t("hearts_wait", { m: wait })}</Text>
            <Button
              label={t("hearts_refill", { n: HEART_REFILL_COST })}
              disabled={app.gems < HEART_REFILL_COST}
              onPress={() => {
                if (app.refillHearts()) {
                  setNoHearts(false);
                  advance();
                }
              }}
              style={{ alignSelf: "stretch" }}
            />
            <Button
              tone="secondary"
              label={t("hearts_practice")}
              onPress={() => {
                setNoHearts(false);
                router.replace("/practice");
              }}
              style={{ alignSelf: "stretch" }}
            />
            <Button tone="ghost" label={t("close")} onPress={() => router.back()} style={{ alignSelf: "stretch" }} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={s.stat}>
      <Text style={[s.statV, { color }]}>{value}</Text>
      <Text style={s.statL}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 6 },
  voiceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 20, paddingBottom: 2 },
  voicePill: { fontSize: 12, fontWeight: "800", color: colors.skyDark, backgroundColor: colors.skySoft, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: "hidden" },
  mockPill: { fontSize: 12, fontWeight: "900", color: colors.goldDark, backgroundColor: colors.goldSoft, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: "hidden" },
  examToggle: { borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  examToggleOn: { backgroundColor: colors.goldDark, borderColor: colors.goldDark },
  examToggleText: { fontSize: 11.5, fontWeight: "900", color: colors.inkSoft },
  clock: { fontSize: 14, fontWeight: "900", color: colors.skyDark },
  x: { fontSize: 22, color: colors.inkSoft, fontWeight: "900" },
  hearts: { fontSize: 16, fontWeight: "900", color: colors.redDark },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },
  footer: { padding: 16, gap: 10 },
  fb: { paddingBottom: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  fbHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  fbTitle: { fontSize: 21, fontWeight: "900" },
  fbBody: { fontSize: 14.5, fontWeight: "600", lineHeight: 20 },
  replayBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: "rgba(0,0,0,0.18)" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, padding: 24 },
  mockDone: { alignItems: "center", gap: 14, padding: 20, paddingTop: 22, paddingBottom: 28 },
  mockSub: { fontSize: 14, fontWeight: "800", color: colors.inkSoft },
  sealBanner: { backgroundColor: colors.goldSoft, borderWidth: 2, borderColor: colors.gold, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  sealText: { fontSize: 14.5, fontWeight: "900", color: colors.goldDark },
  scoreHero: { alignSelf: "stretch", backgroundColor: colors.white, borderRadius: 20, borderWidth: 2, borderColor: colors.sky, borderBottomWidth: 5, padding: 18, alignItems: "center", gap: 4 },
  heroBand: { fontSize: 34, fontWeight: "900", color: colors.skyDark },
  hero120: { fontSize: 20, fontWeight: "800", color: colors.ink },
  heroGoal: { fontSize: 14, fontWeight: "800", color: colors.goldDark, marginTop: 4 },
  secList: { alignSelf: "stretch", gap: 10, backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14 },
  secRow: { gap: 4 },
  secRowTop: { flexDirection: "row", justifyContent: "space-between" },
  secName: { fontSize: 14, fontWeight: "800", color: colors.ink },
  secVal: { fontSize: 14, fontWeight: "900", color: colors.skyDark },
  title: { fontSize: 26, fontWeight: "900", color: colors.ink, textAlign: "center" },
  stars: { fontSize: 36 },
  stats: { flexDirection: "row", gap: 12, marginTop: 4 },
  stat: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, paddingVertical: 10, paddingHorizontal: 14, alignItems: "center", minWidth: 92 },
  statV: { fontSize: 20, fontWeight: "900" },
  statL: { fontSize: 11.5, color: colors.inkSoft, fontWeight: "800", textTransform: "uppercase" },
  streak: { fontSize: 17, fontWeight: "800", color: colors.peachDark },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 24 },
  dialog: { backgroundColor: colors.cream, borderRadius: 24, padding: 22, alignItems: "center", gap: 10 },
  dText: { fontSize: 15, color: colors.inkSoft, textAlign: "center" },
});
