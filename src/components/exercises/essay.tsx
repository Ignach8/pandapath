import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { Ex, VoiceGender } from "@/content/types";
import { useT } from "@/i18n";
import { speak, stopSpeaking } from "@/lib/audio";
import { useListen } from "@/lib/use-listen";
import { colors } from "@/theme";
import { SpeakButton } from "../speak-button";
import { Tr, TrFold } from "../tr-text";
import { Button } from "../ui";
import type { ExProps } from "./types";

type ES = Extract<Ex, { t: "essay" }>;

const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const fmtTime = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

/** Redacción y entrevista del TOEFL con temporizador real (45 s / 7 min / 10 min) y guía Banda 4.5–5.0. */
export function Essay({ ex, locked, bind }: ExProps<ES>) {
  const { t, tl } = useT();
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [remaining, setRemaining] = useState(ex.timeLimitSec ?? 0);
  const [running, setRunning] = useState(false);
  const base = useRef("");
  const mic = useListen("en-US", { continuous: true });

  const promptGender: VoiceGender = ex.voiceGender ?? "f";
  const modelGender: VoiceGender = promptGender === "f" ? "m" : "f";

  useEffect(() => {
    // En Take an Interview real no hay tiempo de preparación: el reloj de 45 s arranca al terminar la pregunta.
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
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, submitted, locked, remaining]);

  useEffect(() => {
    if (mic.listening) setText((base.current + " " + mic.transcript).trim());
  }, [mic.transcript, mic.listening]);

  useEffect(() => {
    bind(submitted ? () => ({ ok: true, soft: true, silent: true }) : null);
  }, [submitted]);

  const words = countWords(text);
  const enough = words >= Math.min(ex.minWords, 8);
  const checks = ex.checks.map((c) => ({ label: tl(c.label), ok: new RegExp(c.re, "im").test(text) }));
  const hasTimer = !!ex.timeLimitSec && ex.timeLimitSec > 0;
  const lowTime = hasTimer && remaining <= 15 && remaining > 0;
  const timeUp = hasTimer && remaining === 0;

  return (
    <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.topRow}>
        <Text style={s.kind}>{ex.kind === "email" ? t("task_email") : ex.kind === "discussion" ? t("task_discussion") : t("task_interview")}</Text>
        <Text style={s.goalPill}>{t("band_tip")}</Text>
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
        <Tr en={ex.stem} />
        {ex.context ? <Text style={s.context}>{tl(ex.context)}</Text> : null}
        {ex.targetTip ? <Text style={s.tip}>💡 {tl(ex.targetTip)}</Text> : null}
        <SpeakButton text={ex.stem} lang="en-US" size={44} slowToo={false} gender={promptGender} />
      </View>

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
          <Pressable onPress={() => (mic.listening ? mic.stop() : ((base.current = text), mic.start()))} style={[s.mic, mic.listening && { backgroundColor: colors.red }]}>
            <Text style={{ fontSize: 18 }}>{mic.listening ? "⏹" : "🎤"}</Text>
            <Text style={s.micText}>{mic.listening ? t("ex_listening") : t("ex_dictate")}</Text>
          </Pressable>
        )}
      </View>
      {!submitted ? (
        <Button label={t("ex_submit")} disabled={!enough} onPress={() => { setRunning(false); setSubmitted(true); }} />
      ) : (
        <View style={{ gap: 12 }}>
          <View style={s.box}>
            <Text style={s.boxTitle}>{t("ex_checklist")}</Text>
            {checks.map((c) => (
              <Text key={c.label} style={[s.check, { color: c.ok ? colors.bambooDark : colors.redDark }]}>
                {c.ok ? "✓" : "✗"} {c.label}
              </Text>
            ))}
            <Text style={[s.check, { color: words >= ex.minWords ? colors.bambooDark : colors.redDark }]}>
              {words >= ex.minWords ? "✓" : "✗"} {ex.minWords}+ {t("ex_words")}
            </Text>
          </View>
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
  context: { fontSize: 15, color: colors.inkSoft, lineHeight: 22 },
  tip: { fontSize: 13.5, fontWeight: "700", color: colors.bambooDark, backgroundColor: colors.bambooSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, overflow: "hidden" },
  input: { minHeight: 150, backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14, fontSize: 16, color: colors.ink },
  bar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  count: { color: colors.inkSoft, fontWeight: "800" },
  mic: { flexDirection: "row", gap: 6, alignItems: "center", backgroundColor: colors.bamboo, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  micText: { color: colors.white, fontWeight: "800" },
  box: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14, gap: 6 },
  boxTitle: { fontWeight: "900", color: colors.ink, fontSize: 15 },
  check: { fontSize: 15, fontWeight: "700" },
  model: { fontSize: 15.5, lineHeight: 23, color: colors.ink },
});
