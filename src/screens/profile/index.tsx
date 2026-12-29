import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MasteryPanel } from "@/components/mastery-panel";
import { PANDA_HATS, Panda } from "@/components/panda";
import { Button, Card, H1 } from "@/components/ui";
import type { Lang } from "@/content/types";
import { K, useT } from "@/i18n";
import { buzz, sfxCombo, speak } from "@/lib/audio";
import { useApp, type SensoryLevel, type VoiceMode } from "@/store/app-store";
import { colors } from "@/theme";

const LANGS: { id: Lang; label: string }[] = [
  { id: "es", label: "🇪🇸 Español" },
  { id: "en", label: "🇬🇧 English" },
  { id: "zh", label: "🇨🇳 中文" },
];

const VOICE_MODES: { id: VoiceMode; key: K }[] = [
  { id: "mixed", key: "voice_mixed" },
  { id: "female", key: "voice_female" },
  { id: "male", key: "voice_male" },
];

const SENSORY_MODES: { id: SensoryLevel; key: K }[] = [
  { id: "soft", key: "sensory_soft" },
  { id: "intense", key: "sensory_intense" },
];

const DEMOS: { audioKey: string; lang: "zh-CN" | "en-US"; gender: "f" | "m"; accent?: "us" | "au" | "ca"; label: string }[] = [
  { audioKey: "demo|zh|f", lang: "zh-CN", gender: "f", label: "🇨🇳 👩 Xiaoxiao" },
  { audioKey: "demo|zh|m", lang: "zh-CN", gender: "m", label: "🇨🇳 👨 Yunxi" },
  { audioKey: "demo|en|f", lang: "en-US", gender: "f", accent: "us", label: "🇺🇸 👩 Ava" },
  { audioKey: "demo|en|m", lang: "en-US", gender: "m", accent: "us", label: "🇺🇸 👨 Andrew" },
  { audioKey: "demo|en|au", lang: "en-US", gender: "f", accent: "au", label: "🇦🇺 👩 Natasha" },
  { audioKey: "demo|en|ca", lang: "en-US", gender: "m", accent: "ca", label: "🇨🇦 👨 Liam" },
];

export function Profile() {
  const { t, l } = useT();
  const app = useApp();
  const [confirm, setConfirm] = useState(false);
  const seen = Object.keys(app.srs).length;
  const mockHistory = Array.isArray(app.mockHistory) ? app.mockHistory : [];
  const unlockedHats = Array.isArray(app.unlockedHats) ? app.unlockedHats : [];
  const sensory = app.sensoryLevel ?? "intense";
  const bestCombo = app.bestCombo ?? 0;

  const bestMock = mockHistory.reduce<{ band: number; score120: number } | null>(
    (acc, it) => (!acc || it.score120 > acc.score120 ? { band: it.band, score120: it.score120 } : acc),
    null,
  );
  const badges: { icon: string; key: K; on: boolean }[] = [
    { icon: "🌱", key: "badge_first", on: Object.keys(app.done).length > 0 },
    { icon: "🔥", key: "badge_streak3", on: app.streak >= 3 },
    { icon: "💯", key: "badge_xp100", on: app.xp >= 100 },
    { icon: "📚", key: "badge_words50", on: seen >= 50 },
    { icon: "🏅", key: "badge_perfect", on: app.perfect > 0 },
  ];

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.head}>
          <Panda size={96} />
          <View style={{ flex: 1 }}>
            <H1>{t("profile_title")}</H1>
            <Text style={s.sub}>
              🔥 {app.streak} {t("days")}
              {bestCombo >= 2 ? ` · ⚡ ${t("combo_best")}: ×${bestCombo}` : ""}
            </Text>
            {bestMock ? (
              <Text style={{ color: colors.skyDark, fontWeight: "800", fontSize: 13.5, marginTop: 2 }}>
                🏆 TOEFL: {bestMock.band.toFixed(1)} (~{bestMock.score120}/120)
              </Text>
            ) : null}
          </View>
        </View>

        <View style={s.grid}>
          <Stat icon="⚡" label={t("total_xp")} value={app.xp} />
          <Stat icon="💎" label={t("gems")} value={app.gems} />
          <Stat icon="📖" label={t("words_seen")} value={seen} />
        </View>

        <MasteryPanel />

        <Text style={s.section}>{t("hats_title")} ({unlockedHats.length}/{PANDA_HATS.length})</Text>
        <Card style={{ gap: 10 }}>
          {unlockedHats.length === 0 ? (
            <Text style={{ color: colors.inkSoft, fontSize: 13.5 }}>{t("hats_none")}</Text>
          ) : (
            <View style={s.row}>
              <Pressable
                onPress={() => {
                  buzz("tile");
                  app.equipHat("");
                }}
                style={[s.pill, !app.equippedHat && s.pillOn]}
                accessibilityRole="button"
              >
                <Text style={[s.pillText, !app.equippedHat && { color: colors.white }]}>🐼 Base</Text>
              </Pressable>
              {PANDA_HATS.map((hat) => {
                const owned = unlockedHats.includes(hat.id);
                const on = app.equippedHat === hat.id;
                return (
                  <Pressable
                    key={hat.id}
                    disabled={!owned}
                    onPress={() => {
                      sfxCombo(2);
                      buzz("ok", 2);
                      app.equipHat(hat.id);
                    }}
                    style={[s.pill, on && s.pillOn, !owned && { opacity: 0.4 }]}
                    accessibilityRole="button"
                  >
                    <Text style={[s.pillText, on && { color: colors.white }]}>
                      {owned ? hat.icon : "🔒"} {l(hat.label)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Card>

        <Text style={s.section}>{t("badges")}</Text>
        <View style={s.badges}>
          {badges.map((b) => (
            <View key={b.key} style={[s.badge, !b.on && { opacity: 0.35 }]}>
              <Text style={{ fontSize: 30 }}>{b.icon}</Text>
              <Text style={s.badgeText}>{t(b.key)}</Text>
            </View>
          ))}
        </View>

        <Text style={s.section}>{t("settings")}</Text>
        <Card style={{ gap: 14 }}>
          <Text style={s.label}>{t("ui_language")}</Text>
          <View style={s.row}>
            {LANGS.map((lg) => (
              <Pressable key={lg.id} onPress={() => app.setLang(lg.id)} style={[s.pill, app.uiLang === lg.id && s.pillOn]} accessibilityRole="button">
                <Text style={[s.pillText, app.uiLang === lg.id && { color: colors.white }]}>{lg.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>{t("sensory_level")}</Text>
          <View style={s.row}>
            {SENSORY_MODES.map((m) => (
              <Pressable
                key={m.id}
                onPress={() => {
                  app.set({ sensoryLevel: m.id });
                  sfxCombo(m.id === "intense" ? 4 : 2);
                  buzz("ok", m.id === "intense" ? 4 : 1);
                }}
                style={[s.pill, sensory === m.id && s.pillOn]}
                accessibilityRole="button"
              >
                <Text style={[s.pillText, sensory === m.id && { color: colors.white }]}>{t(m.key)}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>{t("daily_goal")}</Text>
          <View style={s.row}>
            {[10, 20, 30, 50].map((g) => (
              <Pressable key={g} onPress={() => app.set({ dailyGoal: g })} style={[s.pill, app.dailyGoal === g && s.pillOn]} accessibilityRole="button">
                <Text style={[s.pillText, app.dailyGoal === g && { color: colors.white }]}>{g}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>{t("voice_mode")}</Text>
          <View style={s.row}>
            {VOICE_MODES.map((m) => (
              <Pressable key={m.id} onPress={() => { buzz("tap"); app.set({ voiceMode: m.id }); }} style={[s.pill, app.voiceMode === m.id && s.pillOn]} accessibilityRole="button">
                <Text style={[s.pillText, app.voiceMode === m.id && { color: colors.white }]}>{t(m.key)}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>{t("voice_test")}</Text>
          <View style={s.row}>
            {DEMOS.map((d) => (
              <Pressable
                key={d.audioKey}
                onPress={() => {
                  buzz("tap");
                  speak("", d.lang, { audioKey: d.audioKey, gender: d.gender, accent: d.accent });
                }}
                style={s.demoPill}
                accessibilityRole="button"
              >
                <Text style={s.demoText}>▶ {d.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>{t("tts_speed")}</Text>
          <View style={s.row}>
            {[false, true].map((slow) => (
              <Pressable key={String(slow)} onPress={() => app.set({ slowTts: slow })} style={[s.pill, app.slowTts === slow && s.pillOn]} accessibilityRole="button">
                <Text style={[s.pillText, app.slowTts === slow && { color: colors.white }]}>{slow ? "🐢 " + t("speed_slow") : t("speed_normal")}</Text>
              </Pressable>
            ))}
          </View>

          <Toggle label={t("exam_mode_default")} value={Boolean(app.examModeDefault)} onChange={(v) => app.set({ examModeDefault: v })} />
          <Toggle label={t("show_pinyin")} value={app.showPinyin} onChange={(v) => app.set({ showPinyin: v })} />
          <Toggle label={t("show_translation")} value={app.showTranslation} onChange={(v) => app.set({ showTranslation: v })} />
          <Toggle label={t("sound_fx")} value={app.sound} onChange={(v) => app.set({ sound: v })} />
          <Toggle label={t("haptics")} value={app.haptics} onChange={(v) => app.set({ haptics: v })} />
        </Card>

        <Button tone="secondary" label={`🗺️ ${t("courses_title")}`} onPress={() => router.push("/courses")} />
        <Button tone="ghost" label={t("reset")} onPress={() => setConfirm(true)} />

        <Text style={s.credits}>
          {t("hsk_note")}{"\n"}
          Vocabulario: complete-hsk-vocabulary (MIT) · CC-CEDICT (CC BY-SA 4.0) · Trazos: hanzi-writer + Make Me a Hanzi (Arphic PL){"\n"}
          {t("toefl_note")} TOEFL® is a registered trademark of ETS; PandaPath is not affiliated with or endorsed by ETS.
        </Text>
      </ScrollView>

      <Modal transparent animationType="fade" visible={confirm} onRequestClose={() => setConfirm(false)}>
        <View style={s.scrim}>
          <View style={s.dialog}>
            <Text style={s.dTitle}>{t("reset")}</Text>
            <Text style={s.dText}>{t("reset_confirm")}</Text>
            <Button tone="danger" label={t("reset")} onPress={() => { app.reset(); setConfirm(false); router.replace("/onboarding"); }} style={{ alignSelf: "stretch" }} />
            <Button tone="ghost" label={t("cancel")} onPress={() => setConfirm(false)} style={{ alignSelf: "stretch" }} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <View style={s.stat}>
      <Text style={{ fontSize: 22 }}>{icon}</Text>
      <Text style={s.statV}>{value}</Text>
      <Text style={s.statL}>{label}</Text>
    </View>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={s.toggle}>
      <Text style={s.label}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.bamboo, false: colors.locked }} accessibilityLabel={label} />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  sub: { color: colors.peachDark, fontWeight: "800", fontSize: 15.5 },
  grid: { flexDirection: "row", gap: 10 },
  stat: { flex: 1, backgroundColor: colors.white, borderRadius: 16, borderWidth: 2, borderColor: colors.line, borderBottomWidth: 4, padding: 12, alignItems: "center" },
  statV: { fontSize: 22, fontWeight: "900", color: colors.ink },
  statL: { fontSize: 11, fontWeight: "800", color: colors.inkSoft, textTransform: "uppercase", textAlign: "center" },
  section: { fontSize: 14, fontWeight: "900", color: colors.inkSoft, textTransform: "uppercase", letterSpacing: 1 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badge: { width: 96, alignItems: "center", gap: 4, backgroundColor: colors.white, borderRadius: 16, padding: 10, borderWidth: 2, borderColor: colors.line },
  badgeText: { fontSize: 11.5, fontWeight: "800", color: colors.ink, textAlign: "center" },
  label: { fontWeight: "800", color: colors.ink, fontSize: 15 },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  pill: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white },
  pillOn: { backgroundColor: colors.bamboo, borderColor: colors.bambooDark },
  pillText: { fontWeight: "800", color: colors.ink },
  demoPill: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 2, borderColor: colors.sky, backgroundColor: colors.skySoft },
  demoText: { fontWeight: "800", color: colors.skyDark, fontSize: 13 },
  toggle: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  credits: { color: colors.inkSoft, fontSize: 12, lineHeight: 18, marginTop: 8 },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 24 },
  dialog: { backgroundColor: colors.cream, borderRadius: 24, padding: 22, alignItems: "center", gap: 10 },
  dTitle: { fontSize: 22, fontWeight: "900", color: colors.ink },
  dText: { color: colors.inkSoft, textAlign: "center", fontSize: 15 },
});
