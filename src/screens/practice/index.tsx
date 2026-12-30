import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MasteryPanel } from "@/components/mastery-panel";
import { Panda } from "@/components/panda";
import { Card, H1 } from "@/components/ui";
import { K, useT } from "@/i18n";
import { buzz } from "@/lib/audio";
import { activeMistakes, dueWords, useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { Quests } from "../learn/quests";

const DRILLS_ZH: { id: string; icon: string; key: K; sub: K }[] = [
  { id: "china_numbers", icon: "💴", key: "drill_china_numbers", sub: "drill_china_numbers_sub" },
  { id: "tone_pairs", icon: "🎼", key: "drill_tone_pairs", sub: "drill_tone_pairs_sub" },
  { id: "listen", icon: "🎧", key: "drill_listen", sub: "drill_listen_sub" },
  { id: "tones", icon: "🎵", key: "drill_tones", sub: "drill_tones_sub" },
  { id: "speak", icon: "🎤", key: "drill_speak", sub: "drill_speak_sub" },
  { id: "write", icon: "✍️", key: "drill_write", sub: "drill_write_sub" },
];

const DRILLS_TOEFL: { id: string; icon: string; key: K; sub: K }[] = [
  { id: "toefl_collocations", icon: "🧠", key: "drill_toefl_collocations", sub: "drill_toefl_collocations_sub" },
  { id: "toefl_phonetics", icon: "🗣️", key: "drill_toefl_phonetics", sub: "drill_toefl_phonetics_sub" },
  { id: "toefl_cloze", icon: "📝", key: "drill_toefl_cloze", sub: "drill_toefl_cloze_sub" },
  { id: "toefl_vocab", icon: "📚", key: "drill_toefl_vocab", sub: "drill_toefl_vocab_sub" },
  { id: "toefl_listen", icon: "🎧", key: "drill_toefl_listen", sub: "drill_toefl_listen_sub" },
  { id: "toefl_speak", icon: "🎤", key: "drill_toefl_speak", sub: "drill_toefl_speak_sub" },
  { id: "toefl_build", icon: "🧩", key: "drill_toefl_build", sub: "drill_toefl_build_sub" },
];

const isAsciiWord = (id: string) => /^[a-z]+$/i.test(id);

export function Practice() {
  const { t } = useT();
  const srs = useApp((s) => s.srs);
  const mistakes = useApp((s) => s.mistakes);
  const conquered = useApp((s) => s.mistakesConquered ?? 0);
  const courseId = useApp((s) => s.courseId);
  const showPinyin = useApp((s) => s.showPinyin);
  const setApp = useApp((s) => s.set);
  const isToefl = courseId === "toefl";
  const due = dueWords(srs).filter((id) => (isToefl ? isAsciiWord(id) : !isAsciiWord(id))).length;
  const pendingMistakes = activeMistakes(mistakes, isToefl ? "toefl" : "zh").length;
  const drills = isToefl ? DRILLS_TOEFL : DRILLS_ZH;
  const go = (id: string) => router.push({ pathname: "/lesson/[id]", params: { id } });

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView contentContainerStyle={s.scroll}>
        <H1>{t("practice_title")}</H1>

        {isToefl ? (
          <Card onPress={() => { buzz("tap"); router.push("/exam"); }} style={s.examHero}>
            <Text style={{ fontSize: 34 }}>🎯</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.heroTitle}>{t("exam_cta_title")}</Text>
              <Text style={s.heroSub}>{t("exam_cta_sub")}</Text>
            </View>
            <Text style={{ color: colors.goldDark, fontSize: 22, fontWeight: "900" }}>›</Text>
          </Card>
        ) : (
          <View style={{ gap: 10 }}>
            <Card onPress={() => { buzz("tap"); router.push("/phrasebook"); }} style={s.pocketHero}>
              <Text style={{ fontSize: 34 }}>📱</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.heroTitle}>{t("phrase_cta_title")}</Text>
                <Text style={s.heroSub}>{t("phrase_cta_sub")}</Text>
              </View>
              <Text style={{ color: colors.peachDark, fontSize: 22, fontWeight: "900" }}>›</Text>
            </Card>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                buzz("tap");
                setApp({ showPinyin: !showPinyin });
              }}
              style={[s.immersionBar, !showPinyin && s.immersionOn]}
            >
              <Text style={[s.immersionText, !showPinyin && { color: colors.white }]}>
                {showPinyin ? `拼 ${t("pinyin_immersion_off")}` : `汉 ${t("pinyin_immersion_on")}`}
              </Text>
            </Pressable>
          </View>
        )}

        <Card onPress={() => { buzz("tap"); router.push("/mistakes"); }} style={pendingMistakes > 0 ? s.mistakesCard : s.mistakesCardClean}>
          <Text style={{ fontSize: 30 }}>📓</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.dTitle}>{t("mistakes_title")}</Text>
            <Text style={s.dSub}>{t("mistakes_cta_sub", { n: pendingMistakes, c: conquered })}</Text>
          </View>
          <Text style={{ color: pendingMistakes > 0 ? colors.redDark : colors.inkSoft, fontSize: 22, fontWeight: "900" }}>›</Text>
        </Card>

        <Card onPress={() => go("review")} style={s.review}>
          <Panda size={66} mood={due ? "think" : "happy"} />
          <View style={{ flex: 1 }}>
            <Text style={s.rTitle}>{t("review_due")}</Text>
            <Text style={s.rSub}>{due ? t("review_sub", { n: due }) : t("review_none")}</Text>
          </View>
        </Card>

        <Quests />
        <MasteryPanel />

        <Text style={s.section}>{t("drills")}</Text>
        {drills.map((d) => (
          <Card key={d.id} onPress={() => go(`drill:${d.id}`)} style={s.drill}>
            <Text style={{ fontSize: 28 }}>{d.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.dTitle}>{t(d.key)}</Text>
              <Text style={s.dSub}>{t(d.sub)}</Text>
            </View>
            <Text style={{ color: colors.inkSoft, fontSize: 20 }}>›</Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  examHero: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.goldSoft, borderColor: colors.gold },
  pocketHero: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFE6DB", borderColor: colors.peachDark },
  mistakesCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.redSoft, borderColor: colors.red },
  mistakesCardClean: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.white, borderColor: colors.line },
  heroTitle: { fontSize: 17.5, fontWeight: "900", color: colors.ink },
  heroSub: { fontSize: 13, color: colors.inkSoft, lineHeight: 18 },
  immersionBar: { alignSelf: "flex-start", backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  immersionOn: { backgroundColor: colors.peachDark, borderColor: colors.peachDark },
  immersionText: { fontSize: 13, fontWeight: "900", color: colors.ink },
  review: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.skySoft, borderColor: colors.sky },
  rTitle: { fontSize: 19, fontWeight: "900", color: colors.ink },
  rSub: { color: colors.inkSoft, fontSize: 13.5, marginTop: 2 },
  section: { fontSize: 14, fontWeight: "900", color: colors.inkSoft, textTransform: "uppercase", letterSpacing: 1, marginTop: 6 },
  drill: { flexDirection: "row", alignItems: "center", gap: 14 },
  dTitle: { fontSize: 17, fontWeight: "900", color: colors.ink },
  dSub: { fontSize: 13.5, color: colors.inkSoft },
});
