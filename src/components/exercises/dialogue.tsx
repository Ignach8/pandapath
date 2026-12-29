import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { DialogueTurn, Ex, VoiceGender } from "@/content/types";
import { useT } from "@/i18n";
import { buzz, sfx, speak, stopSpeaking } from "@/lib/audio";
import { shuffle } from "@/lib/rand";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { Panda } from "../panda";
import { SpeakButton } from "../speak-button";
import type { ExProps } from "./types";

type ScrollViewHandle = NonNullable<Parameters<typeof ScrollView>[0]["ref"]> extends infer R ? (R extends { current: infer C } ? NonNullable<C> : never) : never;
type DG = Extract<Ex, { t: "dialogue" }>;
type Line = { who: "panda" | "you"; h: string; p: string; m: string; gender: VoiceGender };

/** Conversación guiada a 2 voces reales: Bambú habla y tú eliges la respuesta en la voz opuesta. */
export function Dialogue({ ex, auto }: ExProps<DG>) {
  const { t, l } = useT();
  const showPinyin = useApp((s) => s.showPinyin);
  const pandaGender: VoiceGender = ex.pandaGender ?? "f";
  const userGender: VoiceGender = pandaGender === "f" ? "m" : "f";

  const [step, setStep] = useState(0);
  const [pickedLines, setPickedLines] = useState<Record<number, Line>>({});
  const [wrong, setWrong] = useState<number | null>(null);
  const [replying, setReplying] = useState(false);
  const mistakes = useRef(0);
  const scroll = useRef<ScrollViewHandle>(null);
  const replyTimers = useRef<{ beat: ReturnType<typeof setTimeout> | null; fallback: ReturnType<typeof setTimeout> | null }>({
    beat: null,
    fallback: null,
  });

  const clearReplyTimers = () => {
    if (replyTimers.current.beat) {
      clearTimeout(replyTimers.current.beat);
      replyTimers.current.beat = null;
    }
    if (replyTimers.current.fallback) {
      clearTimeout(replyTimers.current.fallback);
      replyTimers.current.fallback = null;
    }
  };

  useEffect(() => () => clearReplyTimers(), []);

  const turn: DialogueTurn | undefined = ex.turns[step];

  const lines: Line[] = [];
  for (let i = 0; i <= Math.min(step, ex.turns.length - 1); i++) {
    const tItem = ex.turns[i];
    if (tItem.who === "panda") {
      lines.push({ who: "panda", h: tItem.h.replace(/ /g, ""), p: tItem.p, m: l(tItem.m), gender: pandaGender });
    } else if (pickedLines[i]) {
      lines.push(pickedLines[i]);
    }
  }

  const opts = useMemo(
    () =>
      turn?.who === "you"
        ? shuffle(turn.options.map((o) => ({ h: o.h.replace(/ /g, ""), p: o.p, m: l(o.m), ok: o.ok })))
        : [],
    [turn, l],
  );

  useEffect(() => {
    if (!turn || turn.who !== "panda") return;
    const clean = turn.h.replace(/ /g, "");
    let done = false;
    let beatTimer: ReturnType<typeof setTimeout> | null = null;
    const advanceOnce = () => {
      if (done) return;
      done = true;
      if (beatTimer) clearTimeout(beatTimer);
      setStep((n) => n + 1);
    };
    speak(clean, ex.lang, {
      gender: pandaGender,
      onDone: () => {
        beatTimer = setTimeout(advanceOnce, 400);
      },
    });
    const fallback = setTimeout(advanceOnce, 9000);
    return () => {
      done = true;
      clearTimeout(fallback);
      if (beatTimer) clearTimeout(beatTimer);
      stopSpeaking();
    };
  }, [step, turn, ex.lang, pandaGender]);

  useEffect(() => {
    if (step >= ex.turns.length) auto({ ok: mistakes.current <= 1, soft: true, note: mistakes.current ? `✗ ${mistakes.current}` : undefined });
  }, [step, ex.turns.length, auto]);

  useEffect(() => {
    scroll.current?.scrollToEnd({ animated: true });
  }, [lines.length, step]);

  const choose = (i: number) => {
    if (replying) return;
    const o = opts[i];
    if (!o.ok) {
      mistakes.current += 1;
      sfx("wrong");
      buzz("bad");
      setWrong(i);
      setTimeout(() => setWrong(null), 500);
      return;
    }
    sfx("correct");
    buzz("ok");
    setReplying(true);
    setPickedLines((x) => ({ ...x, [step]: { who: "you", h: o.h, p: o.p, m: o.m, gender: userGender } }));
    clearReplyTimers();
    let done = false;
    const nextOnce = () => {
      if (done) return;
      done = true;
      clearReplyTimers();
      setReplying(false);
      setStep((n) => n + 1);
    };
    speak(o.h, ex.lang, {
      gender: userGender,
      onDone: () => {
        replyTimers.current.beat = setTimeout(nextOnce, 350);
      },
    });
    replyTimers.current.fallback = setTimeout(nextOnce, 6000);
  };

  return (
    <View style={{ flex: 1, gap: 10 }}>
      <View style={s.headRow}>
        <Text style={s.prompt}>{ex.title}</Text>
        <Text style={s.badge}>
          {pandaGender === "f" ? "👩" : "👨"} + {userGender === "f" ? "👩" : "👨"}
        </Text>
      </View>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 8 }}>
        {lines.map((ln, i) => (
          <View key={i} style={[s.row, ln.who === "you" && { flexDirection: "row-reverse" }]}>
            {ln.who === "panda" && <Panda size={44} />}
            <View style={[s.bubble, ln.who === "you" ? s.you : s.panda]}>
              <Text style={s.han}>{ln.h}</Text>
              {showPinyin ? <Text style={s.py}>{ln.p}</Text> : null}
              <Text style={s.tr}>{ln.m}</Text>
            </View>
            <SpeakButton text={ln.h} lang={ex.lang} size={34} slowToo={false} gender={ln.gender} />
          </View>
        ))}
      </ScrollView>
      {turn?.who === "you" && !replying && (
        <View style={{ gap: 8 }}>
          <Text style={s.hint}>{t("ex_talk_pick")}</Text>
          {opts.map((o, i) => (
            <Pressable key={o.h} accessibilityRole="button" disabled={replying} onPress={() => choose(i)} style={[s.opt, wrong === i && { borderColor: colors.red, backgroundColor: colors.redSoft }]}>
              <Text style={s.optHan}>{o.h}</Text>
              {showPinyin ? <Text style={s.optPy}>{o.p}</Text> : null}
              <Text style={s.optTr}>{o.m}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  headRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  prompt: { fontSize: 18, fontWeight: "800", color: colors.ink, flex: 1 },
  badge: { fontSize: 13, backgroundColor: colors.skySoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  bubble: { maxWidth: "70%", borderRadius: 18, padding: 12, gap: 2 },
  panda: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line },
  you: { backgroundColor: colors.skySoft, borderWidth: 2, borderColor: colors.sky },
  han: { fontSize: 22, fontWeight: "700", color: colors.ink },
  py: { fontSize: 14, color: colors.bambooDark, fontWeight: "700" },
  tr: { fontSize: 13.5, color: colors.inkSoft },
  hint: { color: colors.inkSoft, fontWeight: "800", fontSize: 13, textTransform: "uppercase", letterSpacing: 0.8 },
  opt: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 4, borderRadius: 14, padding: 10 },
  optHan: { fontSize: 20, fontWeight: "700", color: colors.ink },
  optPy: { fontSize: 13.5, color: colors.bambooDark, fontWeight: "700" },
  optTr: { fontSize: 13, color: colors.inkSoft },
});
