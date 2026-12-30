import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Ex, VoiceAccent } from "@/content/types";
import { useT } from "@/i18n";
import { buzz, speak, stopSpeaking } from "@/lib/audio";
import { analyzeSpokenDiff, normHan, similarity, wordF1 } from "@/lib/pinyin";
import { useListen } from "@/lib/use-listen";
import { useRecorder } from "@/lib/use-recorder";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { SpeakButton } from "../speak-button";
import { Tr } from "../tr-text";
import { Button } from "../ui";
import type { ExProps } from "./types";

type SP = Extract<Ex, { t: "speak" }>;

const score = (said: string, target: string, lang: SP["lang"]) =>
  lang === "zh-CN" ? similarity(normHan(said), normHan(target)) : wordF1(said, target);

const ACCENT_TAG: Record<VoiceAccent, string> = {
  us: "🇺🇸 US",
  gb: "🇬🇧 UK",
  au: "🇦🇺 AU",
  ca: "🇨🇦 CA",
};

/** Pronunciación: voz neuronal + grabadora propia (reproduce y compara) + STT con WPM + modo examen real. */
export function Speak({ ex, locked, auto, examMode }: ExProps<SP>) {
  const { t } = useT();
  const showPinyin = useApp((s) => s.showPinyin);
  const mic = useListen(ex.lang);
  const rec = useRecorder();
  const [result, setResult] = useState<number | null>(null);
  const [missedWords, setMissedWords] = useState<string[]>([]);
  const [wpm, setWpm] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [playsUsed, setPlaysUsed] = useState(1);
  const sttStartRef = useRef<number | null>(null);
  const threshold = ex.lang === "zh-CN" ? 0.75 : 0.7;

  const blindExam = Boolean(examMode && ex.lang === "en-US" && !locked && result === null);
  const playsLeft = examMode && ex.lang === "en-US" && !locked ? Math.max(0, 1 - playsUsed) : undefined;

  useEffect(() => {
    speak(ex.text, ex.lang, { gender: ex.gender, accent: ex.accent });
    return stopSpeaking;
  }, [ex.text, ex.lang, ex.gender, ex.accent]);

  useEffect(() => {
    if (mic.listening || !mic.transcript || result !== null) return;
    const sc = score(mic.transcript, ex.text, ex.lang);
    const diff = ex.lang === "en-US" ? analyzeSpokenDiff(mic.transcript, ex.text) : null;
    const words = mic.transcript.trim().split(/\s+/).filter(Boolean).length;
    const elapsed = sttStartRef.current ? Math.max(1, (Date.now() - sttStartRef.current) / 1000) : 0;
    const calcWpm = ex.lang === "en-US" && elapsed >= 2 && words >= 3 ? Math.round((words / elapsed) * 60) : null;
    const id = setTimeout(() => {
      setResult(sc);
      setMissedWords(diff ? diff.missing : []);
      setWpm(calcWpm);
      setTries((n) => n + 1);
      if (sc >= threshold) {
        buzz("ok");
        auto({ ok: true, score: sc, soft: true, note: `${t("ex_heard")} ${mic.transcript}` });
      }
    }, 0);
    return () => clearTimeout(id);
  }, [mic.listening, mic.transcript, result, ex.text, ex.lang, threshold, auto, t]);

  const startStt = async () => {
    if (rec.recording) await rec.stop();
    rec.stopPlayback();
    stopSpeaking();
    sttStartRef.current = Date.now();
    mic.start();
  };

  const retry = async () => {
    setResult(null);
    setMissedWords([]);
    setWpm(null);
    mic.reset();
    await startStt();
  };

  const toggleRecord = async () => {
    buzz("tap");
    if (rec.recording) {
      await rec.stop();
      return;
    }
    if (mic.listening) mic.stop();
    await rec.start();
  };

  const failedTwice = result !== null && result < threshold && tries >= 2;
  useEffect(() => {
    if (failedTwice && result !== null) {
      auto({ ok: false, score: result, soft: true, correct: ex.text, note: `${t("ex_heard")} ${mic.transcript}` });
    }
  }, [failedTwice, result, ex.text, mic.transcript, auto, t]);

  return (
    <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <Text style={s.prompt}>{blindExam ? t("exam_listen_repeat") : t("ex_say")}</Text>
      {ex.lang === "en-US" && ex.accent ? <Text style={s.accentTag}>{ACCENT_TAG[ex.accent]}</Text> : null}
      {playsLeft !== undefined && <Text style={s.examTag}>🔒 {t("exam_one_play")}</Text>}

      <View style={s.card}>
        {blindExam ? (
          <Text style={s.blindText}>🎧 {t("exam_blind_hint")}</Text>
        ) : (
          <>
            <Text style={[s.text, ex.lang !== "zh-CN" && { fontSize: 22, lineHeight: 30 }]}>{ex.text}</Text>
            {ex.sub && (showPinyin || ex.lang !== "zh-CN") ? <Text style={s.sub}>{ex.sub}</Text> : null}
            {ex.meaning ? <Text style={s.meaning}>{ex.meaning}</Text> : null}
            {ex.lang === "en-US" && !examMode ? <Tr en={ex.text} /> : null}
          </>
        )}
        <SpeakButton
          text={ex.text}
          lang={ex.lang}
          size={58}
          gender={ex.gender}
          accent={ex.accent}
          playsLeft={playsLeft}
          hideSlow={playsLeft !== undefined}
          onPlayStart={() => setPlaysUsed((n) => n + 1)}
        />
      </View>

      <View style={s.recCard}>
        <Text style={s.recTitle}>🎙️ {t("rec_title")}</Text>
        <View style={s.recRow}>
          <Pressable
            accessibilityRole="button"
            onPress={toggleRecord}
            style={[s.recBtn, rec.recording && s.recBtnActive]}
          >
            <Text style={s.recBtnText}>
              {rec.recording ? `⏹ ${t("rec_stop")} (${rec.durationSec}s)` : `⏺ ${t("rec_start")}`}
            </Text>
          </Pressable>
          {rec.uri && !rec.recording && (
            <Pressable
              accessibilityRole="button"
              onPress={() => rec.playRecording()}
              style={s.playMine}
            >
              <Text style={s.playMineText}>
                {rec.playing ? `⏹ ${t("rec_playing")}` : `▶ ${t("rec_play_mine")}`}
              </Text>
            </Pressable>
          )}
        </View>
        {rec.error === "denied" ? <Text style={s.note}>{t("rec_denied")}</Text> : null}
      </View>

      {mic.available ? (
        <View style={s.micArea}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("ex_hold_mic")}
            onPress={() => (mic.listening ? mic.stop() : result !== null ? retry() : startStt())}
            style={[s.mic, mic.listening && { backgroundColor: colors.red, borderBottomColor: colors.redDark }]}
          >
            <Text style={{ fontSize: 32 }}>{mic.listening ? "⏹" : "🎤"}</Text>
          </Pressable>
          <Text style={s.micLabel}>{mic.listening ? t("ex_listening") : t("ex_hold_mic")}</Text>
          {mic.transcript ? (
            <Text style={s.heard}>
              {t("ex_heard")} {mic.transcript}
            </Text>
          ) : null}
          {result !== null && (
            <Text style={[s.score, { color: result >= threshold ? colors.bambooDark : colors.redDark }]}>
              {t("ex_score")}: {Math.round(result * 100)}%{wpm ? ` · ${wpm} WPM` : ""}
            </Text>
          )}
          {result !== null && result < 0.95 && missedWords.length > 0 && (
            <Text style={s.note}>
              ⚠️ {t("speak_missed")}: {missedWords.join(", ")}
            </Text>
          )}
          {mic.error === "not-allowed" ? <Text style={s.note}>{t("rec_denied")}</Text> : null}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <Text style={s.note}>{t("ex_no_stt")}</Text>
          <Button label={t("ex_self_ok")} onPress={() => auto({ ok: true, score: 0.85, soft: true })} />
          {!examMode && (
            <Button
              tone="secondary"
              label={t("ex_self_retry")}
              onPress={() => speak(ex.text, ex.lang, { gender: ex.gender, accent: ex.accent })}
            />
          )}
        </View>
      )}

      {rec.uri && !mic.listening && result === null && mic.available && (
        <Button tone="secondary" label={t("ex_self_ok")} onPress={() => auto({ ok: true, score: 0.82, soft: true })} />
      )}
      <Button tone="ghost" small label={t("ex_skip_voice")} onPress={() => auto({ ok: true, skipped: true, silent: true })} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  prompt: { fontSize: 20, fontWeight: "800", color: colors.ink },
  accentTag: { fontSize: 12.5, fontWeight: "800", color: colors.skyDark, backgroundColor: colors.skySoft, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: "hidden" },
  examTag: { fontSize: 12, fontWeight: "900", color: colors.goldDark, backgroundColor: colors.goldSoft, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: "hidden" },
  card: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 5, padding: 18, alignItems: "center", gap: 10 },
  blindText: { fontSize: 16, fontWeight: "700", color: colors.inkSoft, textAlign: "center", paddingVertical: 10 },
  text: { fontSize: 38, fontWeight: "700", color: colors.ink, textAlign: "center" },
  sub: { fontSize: 17, color: colors.bambooDark, fontWeight: "700", textAlign: "center" },
  meaning: { fontSize: 15.5, color: colors.inkSoft, textAlign: "center" },
  recCard: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 12, gap: 8 },
  recTitle: { fontSize: 13.5, fontWeight: "900", color: colors.ink },
  recRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  recBtn: { backgroundColor: colors.skySoft, borderWidth: 2, borderColor: colors.sky, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  recBtnActive: { backgroundColor: colors.redSoft, borderColor: colors.red },
  recBtnText: { fontWeight: "800", fontSize: 13.5, color: colors.ink },
  playMine: { backgroundColor: colors.bambooSoft, borderWidth: 2, borderColor: colors.bamboo, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  playMineText: { fontWeight: "800", fontSize: 13.5, color: colors.bambooDark },
  micArea: { alignItems: "center", gap: 8 },
  mic: { width: 78, height: 78, borderRadius: 39, backgroundColor: colors.bamboo, borderBottomWidth: 5, borderBottomColor: colors.bambooDark, alignItems: "center", justifyContent: "center" },
  micLabel: { color: colors.inkSoft, fontWeight: "700" },
  heard: { color: colors.ink, fontSize: 15.5, textAlign: "center" },
  score: { fontSize: 17.5, fontWeight: "900" },
  note: { color: colors.inkSoft, fontSize: 13.5, textAlign: "center", lineHeight: 19 },
});
