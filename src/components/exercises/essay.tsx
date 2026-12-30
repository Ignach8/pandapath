import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { Ex, VoiceGender } from "@/content/types";
import { useT } from "@/i18n";
import { buzz, speak, stopSpeaking } from "@/lib/audio";
import { evaluateResponse } from "@/lib/toefl-eval";
import { useListen } from "@/lib/use-listen";
import { useRecorder } from "@/lib/use-recorder";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { SpeakButton } from "../speak-button";
import { Tr, TrFold } from "../tr-text";
import { Button } from "../ui";
import type { ExProps } from "./types";

type ES = Extract<Ex, { t: "essay" }>;

const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const fmtTime = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

/** Redacción y entrevista del TOEFL con temporizador real, grabadora 45 s, WPM y evaluador offline B1→B2/C1. */
export function Essay({ ex, locked, bind, examMode }: ExProps<ES>) {
  const { t, tl, l } = useT();
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [remaining, setRemaining] = useState(ex.timeLimitSec ?? 0);
  const [running, setRunning] = useState(() => Boolean(examMode && ex.kind !== "interview" && ex.timeLimitSec));
  const [sttSec, setSttSec] = useState(0);
  const sttStartRef = useRef<number | null>(null);
  const base = useRef("");
  const mic = useListen("en-US", { continuous: true });
  const rec = useRecorder();

  const promptGender: VoiceGender = ex.voiceGender ?? "f";
  const modelGender: VoiceGender = promptGender === "f" ? "m" : "f";

  useEffect(() => {
    if (ex.kind === "interview") {
      speak(ex.stem, "en-US", {
        gender: promptGender,
        onDone: () => {
          if (ex.timeLimitSec) setRunning(true);
        },
      });
    }
    return stopSpeaking;
  }, [ex, promptGender]);

  useEffect(() => {
    if (!running || submitted || locked || remaining <= 0) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          if (rec.recording) {
            rec.stop().catch(() => {});
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, submitted, locked, remaining, rec]);

  useEffect(() => {
    if (mic.listening) {
      const merged = (base.current + " " + mic.transcript).trim();
      const id = setTimeout(() => setText(merged), 0);
      return () => clearTimeout(id);
    }
  }, [mic.transcript, mic.listening]);

  const words = countWords(text);
  const audioOnlySubmit = Boolean(ex.kind === "interview" && rec.uri && rec.durationSec >= 5 && words < 8);
  const enough = words >= Math.min(ex.minWords, 8) || audioOnlySubmit;

  const evalRes = useMemo(
    () =>
      evaluateResponse(text, {
        kind: ex.kind,
        minWords: ex.minWords,
        checks: ex.checks,
        elapsedSec: ex.kind === "interview" ? (sttSec || rec.durationSec || undefined) : undefined,
      }),
    [text, ex.kind, ex.minWords, ex.checks, sttSec, rec.durationSec],
  );

  useEffect(() => {
    if (!submitted) {
      bind(null);
      return;
    }
    if (audioOnlySubmit) {
      bind(() => ({ ok: true, score: 0.72, soft: true, silent: true }));
    } else {
      bind(() => ({ ok: evalRes.estimatedBand >= 3.5, score: evalRes.normalizedScore, soft: true, silent: true }));
    }
  }, [submitted, audioOnlySubmit, evalRes.estimatedBand, evalRes.normalizedScore, bind]);

  const toggleDictate = async () => {
    buzz("tap");
    if (mic.listening) {
      mic.stop();
      if (sttStartRef.current) {
        const dt = Math.round((Date.now() - sttStartRef.current) / 1000);
        setSttSec((prev) => prev + Math.max(0, dt));
        sttStartRef.current = null;
      }
      return;
    }
    if (rec.recording) await rec.stop();
    rec.stopPlayback();
    base.current = text;
    sttStartRef.current = Date.now();
    mic.start();
  };

  const toggleRecord = async () => {
    buzz("tap");
    if (rec.recording) {
      await rec.stop();
      return;
    }
    if (mic.listening) {
      mic.stop();
      if (sttStartRef.current) {
        const dt = Math.round((Date.now() - sttStartRef.current) / 1000);
        setSttSec((prev) => prev + Math.max(0, dt));
        sttStartRef.current = null;
      }
    }
    if (ex.timeLimitSec && !running && remaining > 0) setRunning(true);
    await rec.start();
  };

  const handleSubmit = async () => {
    if (mic.listening) mic.stop();
    if (sttStartRef.current) {
      setSttSec((prev) => prev + Math.max(0, Math.round((Date.now() - sttStartRef.current!) / 1000)));
      sttStartRef.current = null;
    }
    if (rec.recording) await rec.stop();
    setRunning(false);
    if (!audioOnlySubmit) {
      for (const trap of evalRes.traps) {
        if (trap.id === "actually_ff") continue;
        useApp.getState().recordMistake({
          id: `trap:${trap.id}`,
          kind: "trap",
          course: "toefl",
          prompt: `“${trap.match}”`,
          expected: l(trap.tip),
          note: l(trap.tip),
        });
      }
    }
    setSubmitted(true);
  };

  const hasTimer = !!ex.timeLimitSec && ex.timeLimitSec > 0;
  const lowTime = hasTimer && remaining <= 15 && remaining > 0;
  const timeUp = hasTimer && remaining === 0;
  const hideTranslations = Boolean(examMode && !submitted);

  return (
    <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 28 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.topRow}>
        <Text style={s.kind}>{ex.kind === "email" ? t("task_email") : ex.kind === "discussion" ? t("task_discussion") : t("task_interview")}</Text>
        <Text style={s.goalPill}>{ex.level ? `${ex.level.toUpperCase()} · ` : ""}{t("band_tip")}</Text>
      </View>

      {hasTimer && !submitted && (
        <View style={[s.timerCard, lowTime && s.timerWarn, timeUp && s.timerDone]}>
          <Text style={[s.timerVal, (lowTime || timeUp) && { color: colors.redDark }]}>
            ⏱ {fmtTime(remaining)}
          </Text>
          <View style={s.timerBtns}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (remaining === 0) setRemaining(ex.timeLimitSec ?? 0);
                setRunning((v) => !v);
              }}
              style={[s.tBtn, running && { backgroundColor: colors.goldSoft, borderColor: colors.gold }]}
            >
              <Text style={s.tBtnText}>{running ? t("timer_pause") : t("timer_start")}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setRunning(false);
                setRemaining(ex.timeLimitSec ?? 0);
              }}
              style={s.tBtn}
            >
              <Text style={s.tBtnText}>{t("timer_reset")}</Text>
            </Pressable>
          </View>
        </View>
      )}
      {timeUp && !submitted && <Text style={s.timeUpText}>{t("timer_up")}</Text>}

      <View style={s.prompt}>
        <Text style={s.promptText}>{ex.stem}</Text>
        {!hideTranslations ? <Tr en={ex.stem} /> : null}
        {ex.context ? <Text style={s.context}>{hideTranslations ? ex.context : tl(ex.context)}</Text> : null}
        {ex.targetTip && !hideTranslations ? <Text style={s.tip}>💡 {tl(ex.targetTip)}</Text> : null}
        <SpeakButton text={ex.stem} lang="en-US" size={44} slowToo={false} gender={promptGender} />
      </View>

      {ex.kind === "interview" && (
        <View style={s.recCard}>
          <Text style={s.recTitle}>🎙️ {t("rec_interview_title")}</Text>
          <View style={s.recRow}>
            {!submitted && (
              <Pressable accessibilityRole="button" onPress={toggleRecord} style={[s.recBtn, rec.recording && s.recBtnActive]}>
                <Text style={s.recBtnText}>
                  {rec.recording ? `⏹ ${t("rec_stop")} (${rec.durationSec}s)` : `⏺ ${t("rec_start_45")}`}
                </Text>
              </Pressable>
            )}
            {rec.uri && !rec.recording && (
              <Pressable accessibilityRole="button" onPress={() => rec.playRecording()} style={s.playMine}>
                <Text style={s.playMineText}>
                  {rec.playing ? `⏹ ${t("rec_playing")}` : `▶ ${t("rec_play_mine")} (${rec.durationSec}s)`}
                </Text>
              </Pressable>
            )}
          </View>
          {rec.error === "denied" ? <Text style={s.noteText}>{t("rec_denied")}</Text> : null}
        </View>
      )}

      <TextInput
        multiline
        value={text}
        editable={!submitted && !locked}
        onChangeText={(v) => {
          base.current = v;
          setText(v);
        }}
        placeholder={t("ex_type_here")}
        placeholderTextColor={colors.lockedDark}
        textAlignVertical="top"
        style={s.input}
        accessibilityLabel={ex.stem}
      />
      <View style={s.bar}>
        <Text style={[s.count, words >= ex.minWords && { color: colors.bambooDark }]}>
          {words} / {ex.minWords} {t("ex_words")}
        </Text>
        {ex.voice && mic.available && !submitted && (
          <Pressable onPress={toggleDictate} style={[s.mic, mic.listening && { backgroundColor: colors.red }]}>
            <Text style={{ fontSize: 18 }}>{mic.listening ? "⏹" : "🎤"}</Text>
            <Text style={s.micText}>{mic.listening ? t("ex_listening") : t("ex_dictate")}</Text>
          </Pressable>
        )}
      </View>

      {!submitted ? (
        <Button label={t("ex_submit")} disabled={!enough} onPress={handleSubmit} />
      ) : (
        <View style={{ gap: 12 }}>
          {!audioOnlySubmit && (
            <View style={s.evalBox}>
              <View style={s.evalTop}>
                <Text style={s.boxTitle}>📊 {t("eval_title")}</Text>
                <View style={s.bandBadge}>
                  <Text style={s.bandBadgeText}>
                    {t("eval_band")} {evalRes.estimatedBand.toFixed(1)} / 6.0
                  </Text>
                </View>
              </View>
              <View style={s.metricsRow}>
                <View style={s.metric}>
                  <Text style={s.metricV}>{evalRes.wordCount}</Text>
                  <Text style={s.metricL}>{t("ex_words")}</Text>
                </View>
                <View style={s.metric}>
                  <Text style={s.metricV}>{evalRes.connectorsFound.length}</Text>
                  <Text style={s.metricL}>{t("eval_connectors")}</Text>
                </View>
                <View style={s.metric}>
                  <Text style={s.metricV}>{evalRes.subordinateCount}</Text>
                  <Text style={s.metricL}>{t("eval_subordinates")}</Text>
                </View>
                <View style={s.metric}>
                  <Text style={s.metricV}>{evalRes.awlHits}</Text>
                  <Text style={s.metricL}>AWL</Text>
                </View>
                {evalRes.wpm ? (
                  <View style={s.metric}>
                    <Text style={s.metricV}>{evalRes.wpm}</Text>
                    <Text style={s.metricL}>WPM</Text>
                  </View>
                ) : null}
              </View>

              {evalRes.strengths.map((st, i) => (
                <Text key={`st-${i}`} style={s.goodLine}>✓ {l(st)}</Text>
              ))}
              {evalRes.improvements.map((im, i) => (
                <Text key={`im-${i}`} style={s.impLine}>→ {l(im)}</Text>
              ))}

              {evalRes.fillersFound.length > 0 && (
                <Text style={s.impLine}>
                  💬 {t("eval_fillers")}: {evalRes.fillersFound.join(", ")}
                </Text>
              )}

              {evalRes.traps.length > 0 && (
                <View style={s.trapBox}>
                  <Text style={s.trapTitle}>⚠️ {t("eval_traps")}</Text>
                  {evalRes.traps.map((trItem) => (
                    <Text key={trItem.id} style={s.trapItem}>
                      • “{trItem.match}” — {l(trItem.tip)}
                    </Text>
                  ))}
                </View>
              )}

              <Text style={s.noteText}>{t("eval_disclaimer")}</Text>
            </View>
          )}

          {audioOnlySubmit && (
            <View style={s.box}>
              <Text style={s.boxTitle}>🎙️ {t("rec_saved_title")}</Text>
              <Text style={s.context}>{t("rec_saved_body")}</Text>
            </View>
          )}

          {!audioOnlySubmit && (
            <View style={s.box}>
              <Text style={s.boxTitle}>{t("ex_checklist")}</Text>
              {evalRes.checkResults.map((c) => (
                <Text key={c.label} style={[s.check, { color: c.ok ? colors.bambooDark : colors.redDark }]}>
                  {c.ok ? "✓" : "✗"} {tl(c.label)}
                </Text>
              ))}
              <Text style={[s.check, { color: words >= ex.minWords ? colors.bambooDark : colors.redDark }]}>
                {words >= ex.minWords ? "✓" : "✗"} {ex.minWords}+ {t("ex_words")}
              </Text>
            </View>
          )}

          <View style={[s.box, { backgroundColor: colors.bambooSoft, borderColor: colors.bamboo }]}>
            <Text style={s.boxTitle}>{t("ex_model")}</Text>
            <Text style={s.model}>{ex.model}</Text>
            <TrFold en={ex.model} />
            <SpeakButton text={ex.model} lang="en-US" size={44} gender={modelGender} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  kind: { color: colors.skyDark, fontWeight: "900", fontSize: 13, letterSpacing: 1, textTransform: "uppercase" },
  goalPill: { fontSize: 11.5, fontWeight: "800", color: colors.goldDark, backgroundColor: colors.goldSoft, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: "hidden" },
  timerCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.white, borderRadius: 14, borderWidth: 2, borderColor: colors.sky, paddingHorizontal: 14, paddingVertical: 8 },
  timerWarn: { borderColor: colors.gold, backgroundColor: colors.goldSoft },
  timerDone: { borderColor: colors.red, backgroundColor: colors.redSoft },
  timerVal: { fontSize: 20, fontWeight: "900", color: colors.skyDark },
  timerBtns: { flexDirection: "row", gap: 8 },
  tBtn: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: colors.cream },
  tBtnText: { fontSize: 12.5, fontWeight: "800", color: colors.ink },
  timeUpText: { fontSize: 13, fontWeight: "800", color: colors.redDark },
  prompt: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14, gap: 8, alignItems: "flex-start" },
  promptText: { fontSize: 17, fontWeight: "700", color: colors.ink, lineHeight: 24 },
  context: { fontSize: 14.5, color: colors.inkSoft, lineHeight: 21 },
  tip: { fontSize: 13.5, fontWeight: "700", color: colors.bambooDark, backgroundColor: colors.bambooSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, overflow: "hidden" },
  recCard: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 12, gap: 8 },
  recTitle: { fontSize: 13.5, fontWeight: "900", color: colors.ink },
  recRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  recBtn: { backgroundColor: colors.skySoft, borderWidth: 2, borderColor: colors.sky, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  recBtnActive: { backgroundColor: colors.redSoft, borderColor: colors.red },
  recBtnText: { fontWeight: "800", fontSize: 13.5, color: colors.ink },
  playMine: { backgroundColor: colors.bambooSoft, borderWidth: 2, borderColor: colors.bamboo, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  playMineText: { fontWeight: "800", fontSize: 13.5, color: colors.bambooDark },
  noteText: { fontSize: 12.5, color: colors.redDark },
  input: { minHeight: 140, backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14, fontSize: 16, color: colors.ink },
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  count: { color: colors.inkSoft, fontWeight: "800" },
  mic: { flexDirection: "row", gap: 6, alignItems: "center", backgroundColor: colors.bamboo, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  micText: { color: colors.white, fontWeight: "800" },
  evalBox: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.sky, padding: 14, gap: 8 },
  evalTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 },
  bandBadge: { backgroundColor: colors.sky, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  bandBadgeText: { color: colors.white, fontWeight: "900", fontSize: 13 },
  metricsRow: { flexDirection: "row", gap: 8 },
  metric: { flex: 1, backgroundColor: colors.cream, borderRadius: 10, paddingVertical: 6, alignItems: "center" },
  metricV: { fontSize: 17, fontWeight: "900", color: colors.ink },
  metricL: { fontSize: 11, fontWeight: "800", color: colors.inkSoft, textTransform: "uppercase" },
  goodLine: { fontSize: 13.5, fontWeight: "700", color: colors.bambooDark, lineHeight: 19 },
  impLine: { fontSize: 13.5, fontWeight: "700", color: colors.skyDark, lineHeight: 19 },
  trapBox: { backgroundColor: colors.goldSoft, borderRadius: 12, borderWidth: 1.5, borderColor: colors.gold, padding: 10, gap: 4, marginTop: 4 },
  trapTitle: { fontSize: 13, fontWeight: "900", color: colors.goldDark },
  trapItem: { fontSize: 13, fontWeight: "600", color: colors.ink, lineHeight: 19 },
  box: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14, gap: 6 },
  boxTitle: { fontWeight: "900", color: colors.ink, fontSize: 15 },
  check: { fontSize: 15, fontWeight: "700" },
  model: { fontSize: 15.5, lineHeight: 23, color: colors.ink },
});
