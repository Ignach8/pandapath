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
};

/** Botón de altavoz: voz neuronal offline (normal y tortuga lenta), con soporte multi-turno y detener. */
export function SpeakButton({ text, lang, size = 56, slowToo = true, label, gender, accent, audioKey, turns, onTurn }: Props) {
  const [busy, setBusy] = useState(false);

  const play = (slow: boolean) => {
    buzz("tap");
    if (busy) {
      stopSpeaking();
      setBusy(false);
      onTurn?.(-1);
      return;
    }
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
        accessibilityLabel={busy ? "Stop audio" : label ?? "Play audio"}
        onPress={() => play(false)}
        style={[s.btn, { width: size, height: size, borderRadius: size / 2, backgroundColor: busy ? colors.skyDark : colors.sky }]}
      >
        <Text style={{ fontSize: size * 0.44 }}>{busy ? "⏹" : "🔊"}</Text>
      </Pressable>
      {slowToo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Slow audio"
          onPress={() => {
            buzz("tap");
            setBusy(true);
            speak(text, lang, {
              slow: true,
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
          }}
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
});
