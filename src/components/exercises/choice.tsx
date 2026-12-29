import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { Ex, VoiceAccent } from "@/content/types";
import { useT } from "@/i18n";
import { buzz, sfx, speak, stopSpeaking } from "@/lib/audio";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { SpeakButton } from "../speak-button";
import { Tr, TrFold } from "../tr-text";
import type { ExProps } from "./types";

type MC = Extract<Ex, { t: "mc" }>;

const ACCENT_LABEL: Record<VoiceAccent, string> = {
  us: "🇺🇸 US",
  gb: "🇬🇧 UK",
  au: "🇦🇺 AU",
  ca: "🇨🇦 CA",
};

export function Choice({ ex, locked, bind, examMode }: ExProps<MC>) {
  const { t, ti } = useT();
  const showPinyin = useApp((s) => s.showPinyin);
  const [sel, setSel] = useState<number | null>(null);
  const [activeTurn, setActiveTurn] = useState(-1);
  const [showScript, setShowScript] = useState(false);
  const [playsUsed, setPlaysUsed] = useState(() => (ex.say?.auto ? 1 : 0));
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (ex.say?.auto) {
      speak(ex.say.text, ex.say.lang, {
        gender: ex.say.gender,
        accent: ex.say.accent,
        audioKey: ex.say.audioKey,
        turns: ex.say.turns,
        onTurn: setActiveTurn,
        onDone: () => setActiveTurn(-1),
      });
    }
    return stopSpeaking;
  }, [ex]);

  useEffect(() => {
    bind(
      sel === null
        ? null
        : () => ({
            ok: sel === ex.ans,
            score: sel === ex.ans ? 1 : 0,
            correct: ex.opts[ex.ans].label,
            note: ex.why,
          }),
    );
  }, [sel, ex, bind]);

  const hidden = ex.say?.hideText;
  const turns = ex.say?.turns;
  const isClozeStem = ex.stem.includes("___");
  const hideTranslations = Boolean(examMode && !locked);
  const isOnePlay = Boolean((examMode && ex.say?.hideText) || ex.say?.maxPlays);
  const maxPlays = ex.say?.maxPlays ?? 1;
  const playsLeft = isOnePlay && !locked ? Math.max(0, maxPlays - playsUsed) : undefined;
  const showNotes = Boolean(
    ex.say?.allowNotes ||
      (turns && turns.length > 0) ||
      (ex.say?.hideText && ex.say.text.length > 180),
  );

  const transcriptText = turns?.length
    ? turns.map((x) => `${x.speaker ? `${x.speaker}: ` : ""}${x.text}`).join("\n")
    : ex.say?.text;

  const accents = Array.from(
    new Set(
      turns?.length
        ? turns.map((x) => x.accent).filter((a): a is VoiceAccent => !!a)
        : ex.say?.accent
          ? [ex.say.accent]
          : [],
    ),
  );

  return (
    <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {ex.passage && (
        <View style={s.passage}>
          {ex.passage.title ? <Text style={s.passTitle}>{ex.passage.title}</Text> : null}
          <Text style={s.passText}>{ex.passage.text}</Text>
          {!hideTranslations ? <TrFold en={ex.passage.text} /> : null}
        </View>
      )}
      <Text style={s.prompt}>{ex.big ? t("ex_pick_meaning") : ti(ex.stem)}</Text>
      {!ex.big && !ex.say?.hideText && !hideTranslations && !(isClozeStem && !locked) ? <Tr en={ex.stem} /> : null}

      {isOnePlay && !locked && ex.say?.lang === "en-US" ? (
        <Text style={s.examBadge}>🔒 {t("exam_one_play")}</Text>
      ) : null}

      {turns?.length ? (
        <View style={s.convoBar}>
          <Text style={s.convoBadge}>
            🎧 {t("voice_convo_2")}
            {accents.length ? ` · ${accents.map((a) => ACCENT_LABEL[a]).join(" ")}` : ""}
          </Text>
          {activeTurn >= 0 && turns[activeTurn] ? (
            <Text style={s.convoTurn}>
              {activeTurn + 1}/{turns.length} · {turns[activeTurn].speaker ?? (turns[activeTurn].gender === "m" ? "M" : "F")}
            </Text>
          ) : null}
        </View>
      ) : accents.length ? (
        <Text style={s.convoBadge}>{accents.map((a) => ACCENT_LABEL[a]).join(" · ")}</Text>
      ) : null}

      {ex.say?.hideText && ex.say.lang === "en-US" && (!examMode || locked) ? (
        <View style={{ gap: 6 }}>
          <Pressable onPress={() => setShowScript((v) => !v)} accessibilityRole="button" hitSlop={8}>
            <Text style={s.scriptToggle}>📝 {showScript ? t("transcript_hide") : t("transcript_show")}</Text>
          </Pressable>
          {showScript && transcriptText ? (
            <View style={s.scriptBox}>
              <Text style={s.scriptText}>{transcriptText}</Text>
            </View>
          ) : null}
          <TrFold en={ex.say.text} />
        </View>
      ) : null}

      <View style={s.stemRow}>
        {ex.say && (
          <SpeakButton
            text={ex.say.text}
            lang={ex.say.lang}
            size={hidden ? 76 : 52}
            gender={ex.say.gender}
            accent={ex.say.accent}
            audioKey={ex.say.audioKey}
            turns={ex.say.turns}
            onTurn={setActiveTurn}
            playsLeft={playsLeft}
            hideSlow={isOnePlay && !locked}
            onPlayStart={() => setPlaysUsed((n) => n + 1)}
          />
        )}
        {!hidden && ex.big && (
          <View style={{ flex: 1 }}>
            <Text style={s.big}>{ex.stem}</Text>
            {ex.stemSub && (showPinyin || ex.say?.lang === "en-US") ? <Text style={s.sub}>{ex.stemSub}</Text> : null}
          </View>
        )}
        {!hidden && !ex.big && ex.stemSub ? <Text style={[s.sub, { flex: 1 }]}>{ex.stemSub}</Text> : null}
      </View>

      {showNotes && (
        <View style={{ gap: 6 }}>
          <Pressable onPress={() => setNotesOpen((v) => !v)} accessibilityRole="button" style={s.notesBtn}>
            <Text style={s.notesBtnText}>🗒️ {notesOpen ? t("notes_hide") : t("notes_show")}</Text>
          </Pressable>
          {notesOpen && (
            <TextInput
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholder={t("notes_placeholder")}
              placeholderTextColor={colors.lockedDark}
              textAlignVertical="top"
              style={s.notesInput}
              accessibilityLabel={t("notes_show")}
            />
          )}
        </View>
      )}

      <View style={s.opts}>
        {ex.opts.map((o, i) => {
          const picked = sel === i;
          const showRight = locked && i === ex.ans;
          const showWrong = locked && picked && i !== ex.ans;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityState={{ selected: picked }}
              disabled={locked}
              onPress={() => {
                sfx("tile");
                buzz("tile");
                setSel(i);
              }}
              style={[s.opt, picked && s.optSel, showRight && s.optRight, showWrong && s.optWrong]}
            >
              <Text style={[s.optNum, picked && { color: colors.skyDark }]}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[s.optText, /[一-鿿]/.test(o.label) && { fontSize: 24 }]}>{o.label}</Text>
                {!hideTranslations ? <Tr en={o.label} style={{ fontSize: 13, marginTop: 2 }} /> : null}
                {o.sub && showPinyin ? <Text style={s.optSub}>{o.sub}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 14, paddingBottom: 24 },
  prompt: { fontSize: 20, fontWeight: "800", color: colors.ink },
  stemRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  big: { fontSize: 44, fontWeight: "700", color: colors.ink },
  sub: { fontSize: 18, color: colors.bambooDark, fontWeight: "700" },
  examBadge: { fontSize: 12, fontWeight: "900", color: colors.goldDark, backgroundColor: colors.goldSoft, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  convoBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  convoBadge: { fontSize: 12.5, fontWeight: "800", color: colors.skyDark, backgroundColor: colors.skySoft, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  convoTurn: { fontSize: 12.5, fontWeight: "800", color: colors.bambooDark },
  scriptToggle: { fontSize: 14, fontWeight: "800", color: colors.bambooDark },
  scriptBox: { backgroundColor: colors.white, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, padding: 12 },
  scriptText: { fontSize: 14.5, lineHeight: 21, color: colors.ink },
  notesBtn: { alignSelf: "flex-start", backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  notesBtnText: { fontSize: 13, fontWeight: "800", color: colors.inkSoft },
  notesInput: { minHeight: 84, backgroundColor: colors.goldSoft, borderRadius: 12, borderWidth: 1.5, borderColor: colors.gold, padding: 10, fontSize: 14, color: colors.ink },
  opts: { gap: 10 },
  opt: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 4, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 },
  optSel: { borderColor: colors.sky, backgroundColor: colors.skySoft },
  optRight: { borderColor: colors.bamboo, backgroundColor: colors.bambooSoft },
  optWrong: { borderColor: colors.red, backgroundColor: colors.redSoft },
  optNum: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: colors.line, textAlign: "center", lineHeight: 24, fontWeight: "800", color: colors.inkSoft },
  optText: { fontSize: 17, color: colors.ink, fontWeight: "600" },
  optSub: { fontSize: 14, color: colors.bambooDark, marginTop: 2 },
  passage: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, padding: 14, gap: 6 },
  passTitle: { fontWeight: "900", color: colors.skyDark, fontSize: 13, textTransform: "uppercase", letterSpacing: 1 },
  passText: { fontSize: 15.5, lineHeight: 23, color: colors.ink },
});
