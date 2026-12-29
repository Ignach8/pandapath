import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { L } from "@/content/types";
import { useT } from "@/i18n";
import { buzz, sfx } from "@/lib/audio";
import { useApp } from "@/store/app-store";
import { colors } from "@/theme";
import { PANDA_HATS } from "./panda";
import { Button } from "./ui";

const CHINA_SECRETS: L[] = [
  { es: "En China, el número 1 se lee «yāo» (幺) en teléfonos, habitaciones y códigos Didi.", en: "In China, digit 1 is read 'yāo' (幺) for phone numbers, rooms, and Didi codes.", zh: "报手机号、房号和滴滴尾号时，“1”常读作 yāo。" },
  { es: "Al pedir agua en un restaurante, suele llegar tibia o caliente; si quieres fría di 加冰.", en: "Restaurant water defaults to warm/hot; say 加冰 if you want ice.", zh: "国内餐厅默认提供温水，想要冰水可以说“加冰”。" },
  { es: "En el tren rápido 高铁, los asientos A y F siempre van junto a la ventanilla.", en: "On China's high-speed rail, seats A and F are always window seats.", zh: "高铁车厢里 A、F 靠窗，C、D 靠过道。" },
  { es: "En mercados locales regatear es común (太贵了，便宜一点); en malls el precio es fijo.", en: "Bargaining fits street markets, not malls or supermarkets.", zh: "集市小摊可适当砍价，商场超市明码标价。" },
  { es: "Con pasaporte extranjero en estaciones, busca siempre el carril 人工通道 (con personal).", en: "With a foreign passport at stations, head to the 人工通道 manual lane.", zh: "持外籍护照进站通常需要走人工通道。" },
  { es: "Para recoger compras online en campus usa el código SMS en 菜鸟驿站.", en: "Campus parcel pickups use SMS codes at Cainiao (菜鸟驿站) stations.", zh: "校园快递去菜鸟驿站出示取件码即可领取。" },
  { es: "En China las fechas van de mayor a menor: Año → Mes → Día (2027年6月15日).", en: "Chinese dates go big-to-small: Year → Month → Day.", zh: "中文日期按“年-月-日”从大到小排列。" },
  { es: "Di 完全不辣 (cero picante) si no comes ají; 微辣 todavía puede picar.", en: "Say 完全不辣 for zero spice; 微辣 can still pack a kick!", zh: "完全不吃辣请说“完全不辣”或“免辣”。" },
  { es: "WeChat (微信) funciona como mensajería, pagos QR, reservas de museos y grupos de clase.", en: "WeChat handles chat, QR payments, museum bookings, and class groups.", zh: "微信集聊天、扫码支付、预约和班级群于一体。" },
  { es: "La palabra 谢谢 es amable, pero entre amigos chinos se suele decir 谢啦 o 不用客气.", en: "Among friends, 谢啦 sounds warm and casual compared to formal 谢谢.", zh: "朋友间说“谢啦”和“不用客气”更亲切自然。" },
  { es: "El metro suele cerrar cerca de las 22:30–23:30: revisa siempre la última hora (末班车).", en: "Chinese metros typically close around 22:30–23:30; check 末班车.", zh: "出行较晚时记得提前查好地铁“末班车”时间。" },
  { es: "En hospitales, el número de ambulancia es 120 y el de policía es 110.", en: "Emergency ambulance in China is 120; police is 110.", zh: "中国急救电话是 120，报警电话是 110。" },
];

const TOEFL_SECRETS: L[] = [
  { es: "Banda 4.5 en TOEFL 2026–2027 equivale a 86–94 en la escala 0–120.", en: "Band 4.5 on the 2026–2027 TOEFL scale equals 86–94 on 0–120.", zh: "2026–2027 托福 4.5 分档对应旧制 86–94 分。" },
  { es: "En Complete the Words, revisa primero plural (-s), pasado (-ed) y tercera persona.", en: "In Complete the Words, check grammar endings (-s, -ed) before guessing letters.", zh: "补全单词时先判断单复数、时态等语法词尾。" },
  { es: "En Write an Email, abrir con una pregunta indirecta («Could you let me know whether…») sube puntaje.", en: "Indirect questions ('Could you let me know whether…') lift Email scores.", zh: "邮件写作使用间接疑问句会让语气更礼貌得分更高。" },
  { es: "Evita «people is»: en inglés people siempre concuerda en plural (people are / have).", en: "'People' is always plural in English: use 'people are / have'.", zh: "people 是复数名词，务必搭配 are / have。" },
  { es: "En Take an Interview (45 s), usa la fórmula: Postura → 2 razones → 1 ejemplo concreto.", en: "For 45s Interview: Stance → 2 reasons → 1 concrete example.", zh: "45 秒面试建议套用：观点 → 两个理由 → 一个具体例子。" },
  { es: "En Academic Discussion, evita copiar frases textuales de Student A/B: parafrasea.", en: "In Academic Discussion, paraphrase Student A/B instead of copying verbatim.", zh: "学术讨论中尽量同义改写两位同学的观点。" },
  { es: "Usar 2–3 conectores precisos (however, therefore, whereas) vale más que palabras rebuscadas.", en: "2–3 precise connectors beat overly rare vocabulary.", zh: "准确使用 2–3 个逻辑连接词比生僻词更提分。" },
  { es: "En Reading, las respuestas correctas suelen parafrasear: reduce harm → mitigate.", en: "Reading answers usually paraphrase: 'reduce harm' → 'mitigate'.", zh: "阅读正确选项常使用同义替换：reduce harm → mitigate。" },
  { es: "No omitas el sujeto en inglés: escribe «It is important», nunca solo «Is important».", en: "Always keep the dummy subject 'it': 'It is important'.", zh: "切记不要省略形式主语 It：It is important。" },
  { es: "En Listening, anota flechas y contrastes (but / however / actually) en vez de oraciones.", en: "Take note of contrast markers (but / however / actually) instead of full sentences.", zh: "听力笔记多记转折词（but / however）与箭头，少写整句。" },
  { es: "En Build a Sentence, detecta trampas de orden en preguntas indirectas («when it starts», no «when does it start»).", en: "Watch indirect question word order: 'when it starts', not 'when does it start'.", zh: "注意间接疑问句使用陈述语序：when it starts。" },
  { es: "Reserva los últimos 60 s en Writing para revisar a/the, concordancia y puntuación.", en: "Save the last 60s of Writing to check articles, agreement, and punctuation.", zh: "写作最后 60 秒用来检查冠词、主谓一致和标点。" },
];

type Reward = {
  gems: number;
  hatId?: string;
  hatLabel?: L;
  hatIcon?: string;
  secret: L;
  rare: boolean;
};

export function BambooChest({
  isToefl,
  onOpen,
}: {
  isToefl: boolean;
  onOpen?: () => void;
}) {
  const { t, l } = useT();
  const [taps, setTaps] = useState(0);
  const [reward, setReward] = useState<Reward | null>(null);
  const [equippedNow, setEquippedNow] = useState(false);

  const rot = useSharedValue(0);
  const sc = useSharedValue(1);

  useEffect(() => {
    if (taps === 0) return;
    if (taps < 3) {
      rot.value = withSequence(
        withTiming(-11, { duration: 55 }),
        withTiming(11, { duration: 65 }),
        withTiming(-7, { duration: 55 }),
        withTiming(0, { duration: 60 }),
      );
      sc.value = withSequence(withSpring(1.12, { damping: 8, stiffness: 320 }), withSpring(1, { damping: 12 }));
    } else {
      sc.value = withSequence(withSpring(1.25, { damping: 7, stiffness: 320 }), withSpring(1, { damping: 10 }));
    }
  }, [taps, rot, sc]);

  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sc.value }, { rotate: `${rot.value}deg` }],
  }));

  const handleTap = () => {
    if (reward) return;
    const next = taps + 1;
    setTaps(next);

    if (next < 3) {
      sfx("chest_shake");
      buzz("chest_shake");
      return;
    }

    // Tap 3 — abrir cofre con recompensa variable
    sfx("chest_open");
    buzz("chest_roll");

    const st = useApp.getState();
    const owned = Array.isArray(st.unlockedHats) ? st.unlockedHats : [];
    const lockedHats = PANDA_HATS.filter((h) => !owned.includes(h.id));
    const pool = isToefl ? TOEFL_SECRETS : CHINA_SECRETS;
    const secret = pool[Math.floor(Math.random() * pool.length)];

    const roll = Math.random();
    let r: Reward;
    // Alta probabilidad inicial de desbloquear accesorio si quedan disponibles
    if (lockedHats.length > 0 && ((st.chestsOpened ?? 0) === 0 || roll < 0.38)) {
      const hat = lockedHats[Math.floor(Math.random() * lockedHats.length)];
      r = { gems: 10, hatId: hat.id, hatLabel: hat.label, hatIcon: hat.icon, secret, rare: true };
    } else if (roll < 0.55) {
      r = { gems: 8, secret, rare: false };
    } else if (roll < 0.88) {
      r = { gems: 15, secret, rare: false };
    } else {
      r = { gems: 25, secret, rare: true };
    }

    st.claimChestReward({ gems: r.gems, hatId: r.hatId });
    setReward(r);
    onOpen?.();
  };

  if (reward) {
    return (
      <View style={[s.card, reward.rare && s.cardRare]}>
        <Text style={s.kicker}>
          {reward.rare ? "✨ " : "🎁 "}
          {t("chest_open_label")}
        </Text>
        <Text style={s.gemPrize}>+{reward.gems} 💎</Text>
        {reward.hatId && reward.hatLabel && (
          <View style={s.hatBox}>
            <Text style={{ fontSize: 32 }}>{reward.hatIcon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.hatTitle}>{l(reward.hatLabel)}</Text>
            </View>
            <Button
              small
              tone={equippedNow ? "secondary" : "gold"}
              label={equippedNow ? `✓ ${t("chest_equipped")}` : t("chest_equip")}
              onPress={() => {
                if (!reward.hatId) return;
                useApp.getState().equipHat(reward.hatId);
                buzz("ok", 2);
                setEquippedNow(true);
              }}
            />
          </View>
        )}
        <View style={s.secretBox}>
          <Text style={s.secretText}>💡 {l(reward.secret)}</Text>
        </View>
      </View>
    );
  }

  return (
    <Pressable onPress={handleTap} accessibilityRole="button" style={s.card}>
      <Text style={s.kicker}>{t("chest_title")}</Text>
      <Animated.View style={chestStyle}>
        <Text style={{ fontSize: 56 }}>🎁</Text>
      </Animated.View>
      <View style={s.dots}>
        {[1, 2, 3].map((n) => (
          <View key={n} style={[s.dot, taps >= n && s.dotOn]} />
        ))}
      </View>
      <Text style={s.tapText}>{t("chest_tap", { n: 3 - taps })}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    alignSelf: "stretch",
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.gold,
    borderBottomWidth: 5,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  cardRare: {
    backgroundColor: colors.goldSoft,
    borderColor: colors.goldDark,
  },
  kicker: { fontSize: 13, fontWeight: "900", color: colors.goldDark, textTransform: "uppercase", letterSpacing: 0.8 },
  dots: { flexDirection: "row", gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.gold },
  tapText: { fontSize: 13.5, fontWeight: "800", color: colors.inkSoft },
  gemPrize: { fontSize: 28, fontWeight: "900", color: colors.skyDark },
  hatBox: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.cream,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  hatTitle: { fontSize: 15, fontWeight: "900", color: colors.ink },
  secretBox: {
    alignSelf: "stretch",
    backgroundColor: colors.bambooSoft,
    borderRadius: 12,
    padding: 10,
  },
  secretText: { fontSize: 13, fontWeight: "700", color: colors.bambooDark, lineHeight: 19 },
});
