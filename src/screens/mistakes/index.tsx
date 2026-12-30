import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SpeakButton } from "@/components/speak-button";
import { Button, Card } from "@/components/ui";
import { K, useT } from "@/i18n";
import { buzz } from "@/lib/audio";
import { activeMistakes, useApp, type MistakeKind } from "@/store/app-store";
import { colors } from "@/theme";

type Filter = "all" | MistakeKind;

const FILTERS: { id: Filter; key: K }[] = [
  { id: "all", key: "mistakes_all" },
  { id: "reading", key: "skill_reading" },
  { id: "listening", key: "skill_listening" },
  { id: "writing", key: "skill_writing" },
  { id: "speaking", key: "skill_speaking" },
  { id: "vocab", key: "skill_vocab" },
  { id: "trap", key: "mistakes_trap" },
];

const KIND_ICON: Record<MistakeKind, string> = {
  reading: "📖",
  listening: "🎧",
  writing: "✍️",
  speaking: "🎤",
  vocab: "📚",
  trap: "⚠️",
  chinese: "🏮",
};

export function MistakesScreen() {
  const { t } = useT();
  const courseId = useApp((s) => s.courseId);
  const mistakes = useApp((s) => s.mistakes);
  const conquered = useApp((s) => s.mistakesConquered ?? 0);
  const clearResolved = useApp((s) => s.clearResolvedMistakes);
  const [filter, setFilter] = useState<Filter>("all");

  const courseKey: "toefl" | "zh" = courseId === "toefl" ? "toefl" : "zh";
  const allActive = useMemo(() => activeMistakes(mistakes, courseKey), [mistakes, courseKey]);
  const shown = useMemo(
    () => (filter === "all" ? allActive : allActive.filter((m) => m.kind === filter)),
    [allActive, filter],
  );
  const hasResolved = useMemo(
    () => (Array.isArray(mistakes) ? mistakes.some((m) => m.resolved > 0) : false),
    [mistakes],
  );

  return (
    <SafeAreaView style={s.root} edges={["bottom"]}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Card style={s.hero}>
          <Text style={s.heroTitle}>📓 {t("mistakes_title")}</Text>
          <Text style={s.heroSub}>
            {t("mistakes_cta_sub", { n: allActive.length, c: conquered })}
          </Text>
          {allActive.length > 0 && (
            <Button
              label={`🔥 ${t("mistakes_rescue_btn")} (${Math.min(10, allActive.length)})`}
              onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: "drill:mistakes" } })}
            />
          )}
        </Card>

        {courseKey === "toefl" && allActive.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
            {FILTERS.map((f) => {
              const on = filter === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => {
                    buzz("tap");
                    setFilter(f.id);
                  }}
                  style={[s.pill, on && s.pillOn]}
                  accessibilityRole="button"
                >
                  <Text style={[s.pillText, on && { color: colors.white }]}>{t(f.key)}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {shown.length === 0 ? (
          <Card>
            <Text style={s.empty}>{t("mistakes_empty")}</Text>
          </Card>
        ) : (
          <View style={{ gap: 10 }}>
            {shown.map((m) => {
              const speakText = m.kind === "trap" ? undefined : m.expected.length <= 140 ? m.expected : undefined;
              const speakLang = m.course === "zh" ? "zh-CN" : "en-US";
              return (
                <View key={m.id} style={s.card}>
                  <View style={s.cardTop}>
                    <Text style={s.badge}>
                      {KIND_ICON[m.kind]} {m.kind.toUpperCase()}
                    </Text>
                    <Text style={s.count}>×{m.count}</Text>
                  </View>
                  <Text style={s.prompt}>{m.prompt}</Text>
                  <Text style={s.expected}>✓ {m.expected}</Text>
                  {m.note && m.note !== m.expected ? <Text style={s.note}>{m.note}</Text> : null}
                  {speakText && !m.expected.includes("«") ? (
                    <View style={{ marginTop: 4 }}>
                      <SpeakButton text={speakText} lang={speakLang} size={36} slowToo={false} />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {hasResolved && (
          <Button
            tone="ghost"
            small
            label={t("mistakes_clear_done")}
            onPress={clearResolved}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  hero: { backgroundColor: colors.goldSoft, borderColor: colors.gold, gap: 8 },
  heroTitle: { fontSize: 20, fontWeight: "900", color: colors.ink },
  heroSub: { fontSize: 13.5, fontWeight: "800", color: colors.goldDark },
  filters: { gap: 8, paddingRight: 16 },
  pill: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  pillOn: { backgroundColor: colors.sky, borderColor: colors.skyDark },
  pillText: { fontSize: 13, fontWeight: "800", color: colors.ink },
  empty: { fontSize: 14.5, color: colors.inkSoft, textAlign: "center", lineHeight: 21 },
  card: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 4, padding: 14, gap: 5 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { fontSize: 11.5, fontWeight: "900", color: colors.skyDark, backgroundColor: colors.skySoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  count: { fontSize: 12.5, fontWeight: "900", color: colors.redDark, backgroundColor: colors.redSoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  prompt: { fontSize: 15, fontWeight: "800", color: colors.ink, lineHeight: 21 },
  expected: { fontSize: 14, fontWeight: "700", color: colors.bambooDark, lineHeight: 20 },
  note: { fontSize: 13, color: colors.inkSoft, lineHeight: 19 },
});
