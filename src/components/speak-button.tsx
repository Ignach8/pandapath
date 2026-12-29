import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { SayTurn, SpeechLang, VoiceAccent, VoiceGender } from "@/content/types";
import { buzz, speak, stopSpeaking } from "@/lib/audio";
import { colors } from "@/theme";

type Props = {
  text: string;
  lang: SpeechLang;
  size?: number;
  slowToo?: boolean;
  label?: string;
  gender?: VoiceGender;
  accent?: VoiceAccent;
  audioKey?: string;
  turns?: SayTurn[];
  onTurn?: (index: number) => void;
  /** En modo examen real: número de reproducciones restantes. */
  playsLeft?: number;
  hideSlow?: boolean;
  onPlayStart?: () => void;
};

/** Botón de altavoz: voz neuronal offline (normal y tortuga lenta), multi-turno y límite opcional de examen. */
export function SpeakButton({
  text,
  lang,
  size = 56,
  slowToo = true,
  label,
  gender,
  accent,
  audioKey,
  turns,
  onTurn,
  playsLeft,
  hideSlow = false,
  onPlayStart,
}: Props) {
  const [busy, setBusy] = useState(false);
  const exhausted = playsLeft !== undefined && playsLeft <= 0 && !busy;

  const play = (slow: boolean) => {
    if (exhausted) return;
    buzz("tap");
    if (busy) {
      stopSpeaking();
      setBusy(false);
      onTurn?.(-1);
      return;
    }
    onPlayStart?.();
    setBusy(true);
    speak(text, lang, {
      slow,
      gender,
      accent,
      audioKey,
      turns,
      onTurn,
      onDone: () => {
        setBusy(false);
        onTurn?.(-1);
      },
    });
  };

  return (
    <View style={s.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={exhausted ? "Audio locked" : busy ? "Stop audio" : label ?? "Play audio"}
        disabled={exhausted}
        onPress={() => play(false)}
        style={[
          s.btn,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: exhausted ? colors.locked : busy ? colors.skyDark : colors.sky,
            opacity: exhausted ? 0.7 : 1,
          },
        ]}
      >
        <Text style={{ fontSize: size * (exhausted ? 0.36 : 0.44) }}>
          {exhausted ? "🔒" : busy ? "⏹" : "🔊"}
        </Text>
      </Pressable>
      {playsLeft !== undefined && (
        <Text style={[s.playsBadge, playsLeft <= 0 && s.playsBadgeDone]}>
          {playsLeft <= 0 ? "0/1" : `${playsLeft}×`}
        </Text>
      )}
      {slowToo && !hideSlow && !exhausted && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Slow audio"
          onPress={() => play(true)}
          style={[s.btn, { width: size * 0.7, height: size * 0.7, borderRadius: size, backgroundColor: colors.skySoft }]}
        >
          <Text style={{ fontSize: size * 0.32 }}>🐢</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  btn: { alignItems: "center", justifyContent: "center", borderBottomWidth: 4, borderBottomColor: "rgba(0,0,0,0.18)" },
  playsBadge: {
    fontSize: 12.5,
    fontWeight: "900",
    color: colors.skyDark,
    backgroundColor: colors.skySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  playsBadgeDone: { color: colors.inkSoft, backgroundColor: colors.line },
});
