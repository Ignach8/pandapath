import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card } from "@/components/ui";
import type { ExamLevel, ExamSection } from "@/content/types";
import { K, useT } from "@/i18n";
import { buzz } from "@/lib/audio";
import { activeMistakes, useApp } from "@/store/app-store";
import { colors } from "@/theme";

type HubLevel = "adaptive" | ExamLevel;

const LEVELS: { id: HubLevel; title: K; range: string; desc: K; color: string; bg: string }[] = [
  { id: "adaptive", title: "lvl_adaptive", range: "ETS 2026", desc: "lvl_adaptive_desc", color: "#6B46C1", bg: "#F2EBFF" },
  { id: "b1", title: "lvl_b1", range: "70–84", desc: "lvl_b1_desc", color: colors.bambooDark, bg: colors.bambooSoft },
  { id: "b2", title: "lvl_b2", range: "85–95", desc: "lvl_b2_desc", color: colors.skyDark, bg: colors.skySoft },
  { id: "c1", title: "lvl_c1", range: "96–112", desc: "lvl_c1_desc", color: colors.goldDark, bg: colors.goldSoft },
];

const SECTIONS: { id: ExamSection; icon: string; title: K; sub: K }[] = [
  { id: "reading", icon: "📖", title: "skill_reading", sub: "mock_sec_reading" },
  { id: "listening", icon: "🎧", title: "skill_listening", sub: "mock_sec_listening" },
  { id: "writing", icon: "✍️", title: "skill_writing", sub: "mock_sec_writing" },
  { id: "speaking", icon: "🎤", title: "skill_speaking", sub: "mock_sec_speaking" },
];

export function ExamHubScreen() {
  const { t } = useT();
  const rawHistory = useApp((s) => s.mockHistory);
  const mistakes = useApp((s) => s.mistakes);
  const conquered = useApp((s) => s.mistakesConquered ?? 0);
  const history = Array.isArray(rawHistory) ? rawHistory : [];
  const pendingMistakes = activeMistakes(mistakes, "toefl").length;
  const [level, setLevel] = useState<HubLevel>("adaptive");

  const best = history.reduce<{ band: number; score120: number } | null>(
    (acc, it) => (!acc || it.score120 > acc.score120 ? { band: it.band, score120: it.score120 } : acc),
    null,
  );
  const gap = best ? Math.max(0, 86 - best.score120) : null;

  const launch = (mode: "full" | ExamSection) => {
    buzz("tap");
    const targetLevel = level === "adaptive" && (mode === "writing" || mode === "speaking") ? "b2" : level;
    router.push({ pathname: "/lesson/[id]", params: { id: `mock:toefl:${targetLevel}:${mode}` } });
  };

  return (
    <SafeAreaView style={s.root} edges={["bottom"]}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Card style={s.hero}>
          <Text style={s.heroKicker}>TOEFL iBT · 2026–2027</Text>
          <Text style={s.heroTitle}>{t("exam_hub_title")}</Text>
          <Text style={s.heroBody}>{t("exam_hub_rules")}</Text>
          {best ? (
            <View style={s.bestRow}>
              <Text style={s.bestPill}>🏆 {t("exam_best")}: {best.band.toFixed(1)} (~{best.score120}/120)</Text>
              <Text style={[s.gapPill, gap === 0 && { backgroundColor: colors.bambooSoft, color: colors.bambooDark }]}>
                {gap === 0 ? t("exam_goal_met") : t("exam_gap", { n: gap ?? 0 })}
              </Text>
            </View>
          ) : null}
        </Card>

        {pendingMistakes > 0 && (
          <Card onPress={() => { buzz("tap"); router.push("/mistakes"); }} style={s.mistakeCard}>
            <Text style={{ fontSize: 28 }}>📓</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.mistakeTitle}>{t("mistakes_title")}</Text>
              <Text style={s.mistakeSub}>{t("mistakes_cta_sub", { n: pendingMistakes, c: conquered })}</Text>
            </View>
            <Text style={{ color: colors.redDark, fontSize: 22, fontWeight: "900" }}>›</Text>
          </Card>
        )}

        <Text style={s.section}>{t("exam_pick_level")}</Text>
        <View style={{ gap: 10 }}>
          {LEVELS.map((lv) => {
            const on = level === lv.id;
            return (
              <Pressable
                key={lv.id}
                accessibilityRole="button"
                onPress={() => {
                  buzz("tap");
                  setLevel(lv.id);
                }}
                style={[s.lvlCard, on && { borderColor: lv.color, backgroundColor: lv.bg }]}
              >
                <View style={s.lvlTop}>
                  <Text style={[s.lvlTitle, on && { color: lv.color }]}>
                    {on ? "● " : "○ "}
                    {t(lv.title)}
                  </Text>
                  <Text style={[s.lvlRange, { color: lv.color }]}>{lv.range}</Text>
                </View>
                <Text style={s.lvlDesc}>{t(lv.desc)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Button
          label={`🚀 ${t("exam_start_full")} (${level === "adaptive" ? "ETS" : level.toUpperCase()})`}
          onPress={() => launch("full")}
        />

        <Text style={s.section}>{t("exam_by_section")}</Text>
        <View style={s.secGrid}>
          {SECTIONS.map((sec) => (
            <Card key={sec.id} onPress={() => launch(sec.id)} style={s.secCard}>
              <Text style={{ fontSize: 28 }}>{sec.icon}</Text>
              <Text style={s.secTitle}>{t(sec.title)}</Text>
              <Text style={s.secSub}>{t(sec.sub)}</Text>
            </Card>
          ))}
        </View>

        <Text style={s.section}>{t("exam_history")}</Text>
        {!history.length ? (
          <Card>
            <Text style={s.empty}>{t("exam_history_empty")}</Text>
          </Card>
        ) : (
          <View style={{ gap: 8 }}>
            {history.slice(0, 10).map((it) => (
              <View key={it.id} style={s.histRow}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.histTitle}>
                    {it.mode.toUpperCase()} · {it.level === "adaptive" ? "ADAPTIVE" : it.level.toUpperCase()}
                  </Text>
                  <Text style={s.histDate}>
                    {it.date} · {Math.max(1, Math.round(it.durationSec / 60))} min
                  </Text>
                  {it.routing && (it.routing.reading || it.routing.listening) ? (
                    <View style={s.routeRow}>
                      {it.routing.reading ? (
                        <Text style={[s.routePill, it.routing.reading === "upper" && s.routeUpper]}>
                          R: {it.routing.reading === "upper" ? `🚀 ${t("route_upper_badge")}` : `🛡️ ${t("route_lower_badge")}`}
                        </Text>
                      ) : null}
                      {it.routing.listening ? (
                        <Text style={[s.routePill, it.routing.listening === "upper" && s.routeUpper]}>
                          L: {it.routing.listening === "upper" ? `🚀 ${t("route_upper_badge")}` : `🛡️ ${t("route_lower_badge")}`}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                </View>
                <View style={s.histScore}>
                  <Text style={s.histBand}>{it.band.toFixed(1)}</Text>
                  <Text style={s.hist120}>~{it.score120}/120</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  hero: { backgroundColor: colors.skySoft, borderColor: colors.sky, gap: 8 },
  heroKicker: { fontSize: 12, fontWeight: "900", color: colors.skyDark, letterSpacing: 1 },
  heroTitle: { fontSize: 22, fontWeight: "900", color: colors.ink },
  heroBody: { fontSize: 13.5, color: colors.inkSoft, lineHeight: 20 },
  bestRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  bestPill: { fontSize: 12.5, fontWeight: "900", color: colors.skyDark, backgroundColor: colors.white, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  gapPill: { fontSize: 12.5, fontWeight: "900", color: colors.goldDark, backgroundColor: colors.goldSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  mistakeCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.redSoft, borderColor: colors.red },
  mistakeTitle: { fontSize: 15.5, fontWeight: "900", color: colors.redDark },
  mistakeSub: { fontSize: 12.5, fontWeight: "700", color: colors.inkSoft },
  section: { fontSize: 13.5, fontWeight: "900", color: colors.inkSoft, textTransform: "uppercase", letterSpacing: 1, marginTop: 4 },
  lvlCard: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 4, padding: 14, gap: 4 },
  lvlTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  lvlTitle: { fontSize: 16.5, fontWeight: "900", color: colors.ink },
  lvlRange: { fontSize: 13, fontWeight: "900" },
  lvlDesc: { fontSize: 13, color: colors.inkSoft, lineHeight: 18 },
  secGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  secCard: { width: "48%", gap: 4, padding: 14 },
  secTitle: { fontSize: 16, fontWeight: "900", color: colors.ink },
  secSub: { fontSize: 12, color: colors.inkSoft, lineHeight: 17 },
  empty: { color: colors.inkSoft, fontSize: 14, textAlign: "center" },
  histRow: { flexDirection: "row", alignItems: "center", backgroundColor: colors.white, borderRadius: 14, borderWidth: 2, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: 10 },
  histTitle: { fontSize: 14.5, fontWeight: "900", color: colors.ink },
  histDate: { fontSize: 12, color: colors.inkSoft },
  routeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  routePill: { fontSize: 11, fontWeight: "800", color: colors.goldDark, backgroundColor: colors.goldSoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: "hidden" },
  routeUpper: { color: colors.bambooDark, backgroundColor: colors.bambooSoft },
  histScore: { alignItems: "flex-end" },
  histBand: { fontSize: 18, fontWeight: "900", color: colors.skyDark },
  hist120: { fontSize: 12, fontWeight: "800", color: colors.inkSoft },
});
