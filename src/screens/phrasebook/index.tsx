import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SpeakButton } from "@/components/speak-button";
import { Button } from "@/components/ui";
import { CHINA_PHRASEBOOK, PHRASE_CATS, type PhraseCat, type PhraseItem } from "@/content/china-kit";
import { useT } from "@/i18n";
import { buzz, stopSpeaking } from "@/lib/audio";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";

export function PhrasebookScreen() {
  const { t, l, lang } = useT();
  const showPinyin = useApp((s) => s.showPinyin);
  const setApp = useApp((s) => s.set);
  const [cat, setCat] = useState<PhraseCat | "all">("all");
  const [query, setQuery] = useState("");
  const [showing, setShowing] = useState<PhraseItem | null>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHINA_PHRASEBOOK.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (!q) return true;
      return (
        it.h.includes(q) ||
        it.p.toLowerCase().includes(q) ||
        it.es.toLowerCase().includes(q) ||
        it.en.toLowerCase().includes(q)
      );
    });
  }, [cat, query]);

  const meaning = (it: PhraseItem) => (lang === "en" ? it.en : it.es);

  return (
    <SafeAreaView style={s.root} edges={["bottom"]}>
      <View style={s.controls}>
        <View style={s.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("phrase_search")}
            placeholderTextColor={colors.lockedDark}
            style={s.search}
            accessibilityLabel={t("phrase_search")}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              buzz("tap");
              setApp({ showPinyin: !showPinyin });
            }}
            style={[s.pinyinPill, !showPinyin && s.pinyinOff]}
          >
            <Text style={[s.pinyinText, !showPinyin && { color: colors.white }]}>
              {showPinyin ? "拼 ON" : "汉 OFF"}
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.cats}>
          <Pressable
            onPress={() => { buzz("tap"); setCat("all"); }}
            style={[s.catPill, cat === "all" && s.catOn]}
            accessibilityRole="button"
          >
            <Text style={[s.catText, cat === "all" && { color: colors.white }]}>🌐 {t("phrase_all")}</Text>
          </Pressable>
          {PHRASE_CATS.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => { buzz("tap"); setCat(c.id); }}
              style={[s.catPill, cat === c.id && s.catOn]}
              accessibilityRole="button"
            >
              <Text style={[s.catText, cat === c.id && { color: colors.white }]}>
                {c.icon} {l(c.label)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
        <Text style={s.hint}>{t("phrase_sub")}</Text>
        {items.map((it, idx) => (
          <View key={it.id} style={s.card}>
            <View style={{ gap: 4 }}>
              <Text style={s.hanzi}>{it.h}</Text>
              {showPinyin ? <Text style={s.pinyin}>{it.p}</Text> : null}
              <Text style={s.meaning}>{meaning(it)}</Text>
              <Text style={s.tip}>💡 {l(it.tip)}</Text>
            </View>
            <View style={s.actions}>
              <SpeakButton text={it.h} lang="zh-CN" size={44} gender={idx % 2 === 0 ? "f" : "m"} />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  buzz("tap");
                  setShowing(it);
                }}
                style={s.showBtn}
              >
                <Text style={s.showBtnText}>📱 {t("phrase_show")}</Text>
              </Pressable>
            </View>
          </View>
        ))}
        {!items.length && (
          <Text style={s.empty}>{t("phrase_empty")}</Text>
        )}
      </ScrollView>

      <Modal
        visible={!!showing}
        animationType="fade"
        transparent={false}
        onRequestClose={() => {
          stopSpeaking();
          setShowing(null);
        }}
      >
        <SafeAreaView style={s.modalRoot}>
          {showing && (
            <View style={s.modalBody}>
              <Text style={s.modalTag}>{t("phrase_show_hint")}</Text>
              <Text style={s.modalHanzi}>{showing.h}</Text>
              <Text style={s.modalPinyin}>{showing.p}</Text>
              <Text style={s.modalMeaning}>{meaning(showing)}</Text>
              <SpeakButton text={showing.h} lang="zh-CN" size={72} />
              <Button
                tone="secondary"
                label={t("close")}
                onPress={() => {
                  stopSpeaking();
                  setShowing(null);
                }}
                style={{ minWidth: 180, marginTop: 18 }}
              />
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  controls: { gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, backgroundColor: colors.cream },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  search: { flex: 1, backgroundColor: colors.white, borderRadius: 14, borderWidth: 2, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: 9, fontSize: 15, color: colors.ink },
  pinyinPill: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.bamboo, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 },
  pinyinOff: { backgroundColor: colors.peachDark, borderColor: colors.peachDark },
  pinyinText: { fontWeight: "900", fontSize: 13, color: colors.bambooDark },
  cats: { gap: 8, paddingRight: 16 },
  catPill: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  catOn: { backgroundColor: colors.sky, borderColor: colors.skyDark },
  catText: { fontWeight: "800", fontSize: 13, color: colors.ink },
  list: { padding: 16, gap: 12, paddingBottom: 36 },
  hint: { fontSize: 13, color: colors.inkSoft, fontWeight: "700" },
  card: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 4, padding: 14, gap: 10 },
  hanzi: { fontSize: 24, fontWeight: "800", color: colors.ink, lineHeight: 32 },
  pinyin: { fontSize: 14.5, fontWeight: "700", color: colors.bambooDark },
  meaning: { fontSize: 15.5, fontWeight: "600", color: colors.ink },
  tip: { fontSize: 12.5, color: colors.inkSoft, backgroundColor: colors.cream, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, overflow: "hidden", marginTop: 2 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  showBtn: { backgroundColor: colors.goldSoft, borderWidth: 2, borderColor: colors.gold, borderBottomWidth: 4, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9 },
  showBtnText: { fontWeight: "900", color: colors.goldDark, fontSize: 14 },
  empty: { textAlign: "center", color: colors.inkSoft, fontSize: 15, marginTop: 32 },
  modalRoot: { flex: 1, backgroundColor: colors.white },
  modalBody: { flex: 1, justifyContent: "center", alignItems: "center", padding: 28, gap: 20 },
  modalTag: { fontSize: 13, fontWeight: "900", color: colors.inkSoft, textTransform: "uppercase", letterSpacing: 1 },
  modalHanzi: { fontSize: 50, lineHeight: 68, fontWeight: "800", color: colors.ink, textAlign: "center" },
  modalPinyin: { fontSize: 22, fontWeight: "700", color: colors.bambooDark, textAlign: "center" },
  modalMeaning: { fontSize: 18, fontWeight: "600", color: colors.inkSoft, textAlign: "center" },
});
