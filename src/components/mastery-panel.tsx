import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { getUnits } from "@/content";
import { useT } from "@/i18n";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { Progress } from "./ui";

const sealFor = (pct: number) => {
  if (pct >= 1) return "🏆";
  if (pct >= 0.8) return "🥇";
  if (pct >= 0.5) return "🥈";
  if (pct >= 0.25) return "🥉";
  return "🌱";
};

export function MasteryPanel() {
  const { t } = useT();
  const done = useApp((s) => s.done);
  const rawHistory = useApp((s) => s.mockHistory);

  const bars = useMemo(() => {
    const toeflUnits = getUnits("toefl");
    const countSkill = (skills: string[]) => {
      const lessons = toeflUnits.filter((u) => skills.includes(u.skill ?? "")).flatMap((u) => u.lessons);
      const hit = lessons.filter((l) => !!done[l.id]).length;
      return { hit, total: Math.max(1, lessons.length), pct: hit / Math.max(1, lessons.length) };
    };
    const r = countSkill(["reading", "vocab"]);
    const ls = countSkill(["listening"]);
    const sw = countSkill(["speaking", "writing"]);
    const mockHistory = Array.isArray(rawHistory) ? rawHistory : [];
    const best120 = mockHistory.reduce((m, a) => Math.max(m, a.score120), 0);
    const swPct = Math.max(sw.pct, best120 ? Math.min(1, best120 / 90) : 0);

    const chinaUnits = [...getUnits("china"), ...getUnits("hsk1").slice(0, 8)];
    const chinaLessons = chinaUnits.flatMap((u) => u.lessons);
    const chinaHit = chinaLessons.filter((l) => !!done[l.id]).length;
    const chinaPct = chinaHit / Math.max(1, chinaLessons.length);

    return [
      { id: "r", icon: "📖", label: "TOEFL Reading & Vocab", pct: r.pct, color: colors.sky },
      { id: "l", icon: "🎧", label: "TOEFL Listening", pct: ls.pct, color: "#9B7EDE" },
      { id: "sw", icon: "🎤", label: best120 ? `Speaking & Writing (~${best120}/120)` : "Speaking & Writing", pct: swPct, color: colors.goldDark },
      { id: "zh", icon: "🏮", label: "China Real & HSK 1", pct: chinaPct, color: colors.bamboo },
    ];
  }, [done, rawHistory]);

  return (
    <View style={s.card}>
      <Text style={s.title}>🏅 {t("mastery_title")}</Text>
      {bars.map((b) => (
        <View key={b.id} style={s.row}>
          <View style={s.top}>
            <Text style={s.label}>
              {sealFor(b.pct)} {b.icon} {b.label}
            </Text>
            <Text style={s.pct}>{Math.round(b.pct * 100)}%</Text>
          </View>
          <Progress value={Math.max(0.03, b.pct)} color={b.color} height={10} />
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    padding: 14,
    gap: 10,
  },
  title: { fontSize: 15, fontWeight: "900", color: colors.ink },
  row: { gap: 4 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 13.5, fontWeight: "800", color: colors.ink },
  pct: { fontSize: 12.5, fontWeight: "900", color: colors.inkSoft },
});
