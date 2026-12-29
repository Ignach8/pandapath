import type { DialogueTurn, GuideBlock, L, LessonDef, LessonKind, Sentence, Unit, Word } from "./types";

const w = (h: string, p: string, es: string, en: string, zh: string, pos?: string): Word => ({
  id: h,
  h,
  p,
  m: { es, en, zh },
  pos,
  level: 1,
});

const s = (h: string, p: string, es: string, en: string): Sentence => ({
  h,
  p,
  m: { es, en },
});

const panda = (h: string, p: string, es: string, en: string): DialogueTurn => ({
  who: "panda",
  h,
  p,
  m: { es, en },
});

const you = (options: { h: string; p: string; es: string; en: string; ok: boolean }[]): DialogueTurn => ({
  who: "you",
  options: options.map((o) => ({ h: o.h, p: o.p, m: { es: o.es, en: o.en }, ok: o.ok })),
});

const KIND_TITLES: Record<LessonKind, L> = {
  learn: { es: "Palabras nuevas", en: "New words", zh: "新单词" },
  listen: { es: "Escucha y tonos", en: "Listening & tones", zh: "听力与声调" },
  write: { es: "Escritura", en: "Writing", zh: "书写" },
  speak: { es: "Pronunciación", en: "Pronunciation", zh: "发音" },
  talk: { es: "Conversación", en: "Conversation", zh: "会话" },
  test: { es: "Repaso de unidad", en: "Unit review", zh: "单元复习" },
  reading: { es: "Lectura", en: "Reading", zh: "阅读" },
  listening: { es: "Escucha", en: "Listening", zh: "听力" },
  writing: { es: "Escritura", en: "Writing", zh: "写作" },
  speaking: { es: "Habla", en: "Speaking", zh: "口语" },
  vocab: { es: "Vocabulario", en: "Vocabulary", zh: "词汇" },
};

const KINDS: LessonKind[] = ["learn", "listen", "write", "speak", "talk", "test"];

const makeUnit = (
  n: number,
  icon: string,
  title: L,
  words: Word[],
  sentences: Sentence[],
  dialogue: DialogueTurn[],
  guide: GuideBlock[],
): Unit => {
  const id = `china-u${n}`;
  const lessons: LessonDef[] = KINDS.map((kind) => ({
    id: `${id}-${kind}`,
    kind,
    title: KIND_TITLES[kind],
  }));
  return {
    id,
    courseId: "china",
    index: n - 1,
    icon,
    title,
    subtitle: words.slice(0, 4).map((x) => x.h).join(" · "),
    colorIdx: (n - 1) % 5,
    words,
    sentences,
    dialogue,
    guide,
    lessons,
  };
};

let cached: Unit[] | null = null;

export const getChinaUnits = (): Unit[] => {
  if (cached) return cached;
  cached = [
    makeUnit(
      1,
      "✈️",
      { es: "Aeropuerto e inmigración", en: "Airport & immigration", zh: "机场与入境" },
      [
        w("护照", "hùzhào", "pasaporte", "passport", "旅行证件", "n"),
        w("签证", "qiānzhèng", "visa", "visa", "入境许可", "n"),
        w("行李", "xíngli", "equipaje", "luggage", "随身或托运行李", "n"),
        w("机场", "jīchǎng", "aeropuerto", "airport", "飞机场", "n"),
        w("海关", "hǎiguān", "aduana", "customs", "出入境检查", "n"),
        w("电话卡", "diànhuàkǎ", "tarjeta SIM", "SIM card", "手机 SIM 卡", "n"),
        w("换钱", "huànqián", "cambiar dinero", "exchange money", "兑换货币", "v"),
        w("出口", "chūkǒu", "salida", "exit", "出去的门", "n"),
      ],
      [
        s("这 是 我 的 护照 。", "Zhè shì wǒ de hùzhào.", "Este es mi pasaporte.", "This is my passport."),
        s("我 的 签证 在 这儿 。", "Wǒ de qiānzhèng zài zhèr.", "Mi visa está aquí.", "My visa is here."),
        s("请问 出口 在 哪儿 ？", "Qǐngwèn chūkǒu zài nǎr?", "Disculpa, ¿dónde está la salida?", "Excuse me, where is the exit?"),
        s("我 想 买 电话卡 。", "Wǒ xiǎng mǎi diànhuàkǎ.", "Quiero comprar una tarjeta SIM.", "I want to buy a SIM card."),
        s("机场 在 哪儿 换钱 ？", "Jīchǎng zài nǎr huànqián?", "¿Dónde se cambia dinero en el aeropuerto?", "Where can I exchange money at the airport?"),
      ],
      [
        panda("你 好 ！ 请 给 我 看 护照 和 签证 。", "Nǐ hǎo! Qǐng gěi wǒ kàn hùzhào hé qiānzhèng.", "¡Hola! Muéstrame tu pasaporte y visa, por favor.", "Hello! Please show me your passport and visa."),
        you([
          { h: "好 的 ， 这 是 我 的 护照 。", p: "Hǎo de, zhè shì wǒ de hùzhào.", es: "Claro, este es mi pasaporte.", en: "Sure, here is my passport.", ok: true },
          { h: "我 想 吃 米饭 。", p: "Wǒ xiǎng chī mǐfàn.", es: "Quiero comer arroz.", en: "I want to eat rice.", ok: false },
          { h: "谢谢 ， 不 辣 。", p: "Xièxie, bù là.", es: "Gracias, sin picante.", en: "Thanks, not spicy.", ok: false },
        ]),
        panda("你 有 几 件 行李 ？", "Nǐ yǒu jǐ jiàn xíngli?", "¿Cuántas piezas de equipaje llevas?", "How many pieces of luggage do you have?"),
        you([
          { h: "我 有 两 个 行李 。", p: "Wǒ yǒu liǎng gè xíngli.", es: "Llevo dos maletas.", en: "I have two pieces of luggage.", ok: true },
          { h: "出口 在 机场 。", p: "Chūkǒu zài jīchǎng.", es: "La salida está en el aeropuerto.", en: "The exit is at the airport.", ok: false },
          { h: "太 贵 了 。", p: "Tài guì le.", es: "Demasiado caro.", en: "Too expensive.", ok: false },
        ]),
        panda("没问题 ， 前面 就 是 海关 和 出口 。", "Méi wèntí, qiánmiàn jiù shì hǎiguān hé chūkǒu.", "Perfecto, adelante están la aduana y la salida.", "No problem, customs and the exit are straight ahead."),
        you([
          { h: "谢谢 ！ 请问 在 哪儿 买 电话卡 ？", p: "Xièxie! Qǐngwèn zài nǎr mǎi diànhuàkǎ?", es: "¡Gracias! ¿Dónde puedo comprar una tarjeta SIM?", en: "Thanks! Where can I buy a SIM card?", ok: true },
          { h: "我 不 认识 他 。", p: "Wǒ bù rènshi tā.", es: "No lo conozco.", en: "I don't know him.", ok: false },
          { h: "我 叫 熊猫 。", p: "Wǒ jiào Xióngmāo.", es: "Me llamo Panda.", en: "My name is Panda.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Tarjeta SIM y eSIM antes de salir", en: "SIM card & eSIM on arrival", zh: "入境后办电话卡" },
          body: {
            es: "Lleva tu pasaporte (护照) al mostrador de China Mobile o China Unicom en llegadas. Sin número chino es difícil registrarse en algunas apps locales.",
            en: "Bring your passport (护照) to the China Mobile or Unicom counter in arrivals. A local number helps with delivery, taxi and campus apps.",
            zh: "办理电话卡（SIM卡）需要出示护照。有中国手机号更容易使用打车、外卖和校园应用。",
          },
        },
        {
          title: { es: "Tarjeta de llegada y huellas", en: "Arrival card & fingerprints", zh: "入境卡与指纹" },
          body: {
            es: "Antes de pasar por inmigración (海关), ten anotado el nombre y dirección de tu hotel o residencia en chino, más tu vuelo de entrada.",
            en: "Before customs (海关), keep your hotel or dorm address in Chinese handy along with your arrival flight details.",
            zh: "过关前请准备好酒店或宿舍的中文地址以及航班信息。",
          },
        },
      ],
    ),
    makeUnit(
      2,
      "📱",
      { es: "WeChat Pay, Alipay y QR", en: "WeChat Pay, Alipay & QR", zh: "微信、支付宝与扫码" },
      [
        w("微信", "wēixìn", "WeChat", "WeChat", "聊天与支付应用", "n"),
        w("支付宝", "zhīfùbǎo", "Alipay", "Alipay", "移动支付应用", "n"),
        w("二维码", "èrwéimǎ", "código QR", "QR code", "扫描用的方码", "n"),
        w("扫码", "sǎomǎ", "escanear el código", "scan QR code", "扫描二维码", "v"),
        w("付款", "fùkuǎn", "pagar", "pay", "付钱", "v"),
        w("现金", "xiànjīn", "efectivo", "cash", "纸币和硬币", "n"),
        w("网络", "wǎngluò", "internet / red", "internet / network", "无线或移动网络", "n"),
        w("密码", "mìmǎ", "contraseña / PIN", "password / PIN", "安全数字口令", "n"),
      ],
      [
        s("我 用 支付宝 付款 。", "Wǒ yòng Zhīfùbǎo fùkuǎn.", "Pago con Alipay.", "I pay with Alipay."),
        s("请 扫 这 个 二维码 。", "Qǐng sǎo zhège èrwéimǎ.", "Escanea este código QR, por favor.", "Please scan this QR code."),
        s("可以 用 微信 吗 ？", "Kěyǐ yòng Wēixìn ma?", "¿Se puede usar WeChat?", "Can I use WeChat?"),
        s("我 没有 现金 。", "Wǒ méiyǒu xiànjīn.", "No tengo efectivo.", "I don't have cash."),
        s("这儿 有 网络 吗 ？", "Zhèr yǒu wǎngluò ma?", "¿Hay internet aquí?", "Is there Wi-Fi / signal here?"),
      ],
      [
        panda("你 好 ， 一共 二十五 块 。 请 扫码 付款 。", "Nǐ hǎo, yīgòng èrshíwǔ kuài. Qǐng sǎomǎ fùkuǎn.", "Hola, son 25 yuanes en total. Escanea para pagar.", "Hello, 25 yuan in total. Please scan to pay."),
        you([
          { h: "好 的 ， 我 用 支付宝 。", p: "Hǎo de, wǒ yòng Zhīfùbǎo.", es: "Claro, pago con Alipay.", en: "Sure, I'll use Alipay.", ok: true },
          { h: "我 去 机场 。", p: "Wǒ qù jīchǎng.", es: "Voy al aeropuerto.", en: "I'm going to the airport.", ok: false },
          { h: "我 肚子疼 。", p: "Wǒ dùzi téng.", es: "Me duele el estómago.", en: "My stomach hurts.", ok: false },
        ]),
        panda("不好意思 ， 你 的 网络 好 吗 ？", "Bù hǎoyìsi, nǐ de wǎngluò hǎo ma?", "Disculpa, ¿tienes buena señal?", "Excuse me, is your network working?"),
        you([
          { h: "不好意思 ， 我 没有 现金 。", p: "Bù hǎoyìsi, wǒ méiyǒu xiànjīn.", es: "Lo siento, no tengo efectivo.", en: "Sorry, I don't have cash.", ok: true },
          { h: "我 是 星期 一 。", p: "Wǒ shì xīngqī yī.", es: "Soy lunes.", en: "I am Monday.", ok: false },
          { h: "这儿 有 大号 。", p: "Zhèr yǒu dàhào.", es: "Aquí hay talla grande.", en: "There is a large size here.", ok: false },
        ]),
        panda("没关系 ， 用 微信 的 二维码 也 可以 。", "Méi guānxi, yòng Wēixìn de èrwéimǎ yě kěyǐ.", "No pasa nada, también sirve el código QR de WeChat.", "No worries, WeChat's QR code works too."),
        you([
          { h: "太 好 了 ， 付款 好 了 ！", p: "Tài hǎo le, fùkuǎn hǎo le!", es: "¡Genial, ya pagué!", en: "Great, payment is done!", ok: true },
          { h: "我 要 退房 。", p: "Wǒ yào tuìfáng.", es: "Quiero hacer check-out.", en: "I want to check out.", ok: false },
          { h: "密码 是 医生 。", p: "Mìmǎ shì yīshēng.", es: "La contraseña es doctor.", en: "The password is doctor.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Vincula tu tarjeta antes de viajar", en: "Link your card before flying", zh: "出发前绑定银行卡" },
          body: {
            es: "Tanto Alipay (支付宝) como WeChat Pay (微信) aceptan Visa y Mastercard internacionales. Verifica tu identidad con pasaporte antes del viaje y activa roaming o eSIM para no quedarte sin señal (网络).",
            en: "Both Alipay (支付宝) and WeChat Pay (微信) accept foreign Visa/Mastercard. Complete passport verification before departure and keep roaming/eSIM ready.",
            zh: "支付宝和微信都可以绑定境外 Visa 或 Mastercard。建议出发前用护照完成实名认证。",
          },
        },
        {
          title: { es: "Escanear vs. mostrar tu QR", en: "Scanning vs. showing your QR", zh: "主扫与被扫" },
          body: {
            es: "En tiendas pequeñas tú escaneas su código (扫一扫). En supermercados y metro ellos escanean tu código de pago (付款码) con un lector.",
            en: "At small shops you scan their code (扫一扫). At supermarkets and chains, show your payment code (付款码) so they can scan you.",
            zh: "小店通常需要你扫对方二维码；超市和连锁店一般出示付款码给店员扫。",
          },
        },
      ],
    ),
    makeUnit(
      3,
      "🚇",
      { es: "Metro, Didi y tren rápido", en: "Metro, Didi & high-speed train", zh: "地铁、打车与高铁" },
      [
        w("地铁", "dìtiě", "metro / subterráneo", "subway / metro", "城市地下铁路", "n"),
        w("高铁", "gāotiě", "tren de alta velocidad", "high-speed train", "高速铁路", "n"),
        w("车票", "chēpiào", "boleto / billete", "ticket", "乘车凭证", "n"),
        w("站", "zhàn", "estación / parada", "station / stop", "地铁站或火车站", "n"),
        w("换乘", "huànchéng", "hacer transbordo", "transfer (lines)", "换线路", "v"),
        w("打车", "dǎchē", "pedir taxi / Didi", "hail a taxi / ride-share", "叫出租车或网约车", "v"),
        w("地址", "dìzhǐ", "dirección", "address", "具体位置", "n"),
        w("下车", "xiàchē", "bajarse (del auto/tren)", "get off (vehicle)", "离开交通工具", "v"),
      ],
      [
        s("地铁 站 在 哪儿 ？", "Dìtiězhàn zài nǎr?", "¿Dónde está la estación de metro?", "Where is the subway station?"),
        s("我 要 买 高铁 车票 。", "Wǒ yào mǎi gāotiě chēpiào.", "Quiero comprar un boleto de tren rápido.", "I want to buy a high-speed train ticket."),
        s("在 下 一 站 换乘 。", "Zài xià yī zhàn huànchéng.", "Haz transbordo en la siguiente estación.", "Transfer at the next station."),
        s("我 想 打车 去 酒店 。", "Wǒ xiǎng dǎchē qù jiǔdiàn.", "Quiero pedir un Didi/taxi al hotel.", "I want to take a cab to the hotel."),
        s("请 在 这儿 下车 。", "Qǐng zài zhèr xiàchē.", "Me bajo aquí, por favor.", "Please drop me off here."),
      ],
      [
        panda("你 好 ， 请问 你 去 哪 个 地址 ？", "Nǐ hǎo, qǐngwèn nǐ qù nǎge dìzhǐ?", "Hola, ¿a qué dirección vas?", "Hello, which address are you going to?"),
        you([
          { h: "我 去 高铁 站 。", p: "Wǒ qù gāotiězhàn.", es: "Voy a la estación del tren rápido.", en: "I'm going to the high-speed rail station.", ok: true },
          { h: "这 个 菜 很 辣 。", p: "Zhège cài hěn là.", es: "Este plato es muy picante.", en: "This dish is very spicy.", ok: false },
          { h: "我 想 退房 。", p: "Wǒ xiǎng tuìfáng.", es: "Quiero dejar la habitación.", en: "I want to check out.", ok: false },
        ]),
        panda("好 的 ， 地铁 现在 人 很 多 ， 打车 更 快 。", "Hǎo de, dìtiě xiànzài rén hěn duō, dǎchē gèng kuài.", "Bien, ahora el metro está muy lleno; en taxi es más rápido.", "Got it, the subway is crowded now, so taking a cab is faster."),
        you([
          { h: "好 ， 请 在 北门 下车 。", p: "Hǎo, qǐng zài Běimén xiàchē.", es: "Bien, déjame en la puerta norte.", en: "Okay, please drop me off at the North Gate.", ok: true },
          { h: "我 没有 过敏 。", p: "Wǒ méiyǒu guòmǐn.", es: "No tengo alergias.", en: "I have no allergies.", ok: false },
          { h: "我 想 吃 药 。", p: "Wǒ xiǎng chī yào.", es: "Quiero tomar medicina.", en: "I want to take medicine.", ok: false },
        ]),
        panda("到 了 ， 记得 拿 好 你 的 行李 和 车票 ！", "Dào le, jìde ná hǎo nǐ de xíngli hé chēpiào!", "Llegamos, ¡recuerda llevar tu equipaje y boleto!", "We're here, remember your luggage and ticket!"),
        you([
          { h: "谢谢 师傅 ！ 再见 。", p: "Xièxie shīfu! Zàijiàn.", es: "¡Gracias, conductor! Adiós.", en: "Thanks, driver! Goodbye.", ok: true },
          { h: "微辣 就 好 。", p: "Wēilà jiù hǎo.", es: "Poco picante está bien.", en: "Mildly spicy is fine.", ok: false },
          { h: "请 扫 我 。", p: "Qǐng sǎo wǒ.", es: "Escanéame.", en: "Scan me.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Tren rápido (高铁): tu pasaporte es tu boleto", en: "High-speed rail: passport = ticket", zh: "高铁刷护照进站" },
          body: {
            es: "Compra boletos en Trip.com o Railway 12306. En la estación no siempre imprimen papel: ve al carril manual con tu pasaporte (护照) y revisa la puerta de embarque.",
            en: "Book via Railway 12306 or Trip.com. At the gate, use the staffed lane with your passport (护照) — tickets are digital and linked to it.",
            zh: "在 12306 或 Trip.com 购票后，无需取纸质票，进站时持护照走人工通道即可。",
          },
        },
        {
          title: { es: "Didi dentro de Alipay y mapas", en: "Didi inside Alipay & local maps", zh: "打车与导航" },
          body: {
            es: "Usa Didi como mini-app dentro de Alipay (en inglés) y Amap / Apple Maps en lugar de Google Maps, porque en China las calles tienen mejor precisión ahí.",
            en: "Open Didi as a mini-program inside Alipay (English UI). Use Amap (高德地图) or Apple Maps instead of Google Maps for accurate routes.",
            zh: "可以在支付宝里直接使用英文版滴滴打车；导航推荐使用高德地图或苹果地图。",
          },
        },
      ],
    ),
    makeUnit(
      4,
      "🍜",
      { es: "Restaurantes y comida", en: "Restaurants & food", zh: "餐厅与点餐" },
      [
        w("点餐", "diǎncān", "pedir comida", "order food", "选择菜品", "v"),
        w("菜单", "càidān", "menú / carta", "menu", "菜品清单", "n"),
        w("辣", "là", "picante", "spicy", "辛辣味道", "adj"),
        w("微辣", "wēilà", "poco picante", "mildly spicy", "有一点辣", "n"),
        w("不辣", "bù là", "sin picante", "not spicy", "不要辣", "phr"),
        w("过敏", "guòmǐn", "alergia / alérgico", "allergy / allergic", "食物或药物过敏", "v"),
        w("热水", "rèshuǐ", "agua caliente", "hot water", "温度高的水", "n"),
        w("买单", "mǎidān", "pedir la cuenta", "pay the bill", "结账付款", "v"),
      ],
      [
        s("请问 可以 看 菜单 吗 ？", "Qǐngwèn kěyǐ kàn càidān ma?", "Disculpa, ¿puedo ver el menú?", "Excuse me, may I see the menu?"),
        s("我 不 太 能 吃 辣 。", "Wǒ bù tài néng chī là.", "No tolero bien el picante.", "I can't handle spicy food very well."),
        s("请 给 我 做 微辣 。", "Qǐng gěi wǒ zuò wēilà.", "Prepáramelo poco picante, por favor.", "Please make it mildly spicy for me."),
        s("我 对 花生 过敏 。", "Wǒ duì huāshēng guòmǐn.", "Soy alérgico al maní/cacahuate.", "I am allergic to peanuts."),
        s("服务员 ， 买单 ！", "Fúwùyuán, mǎidān!", "¡Mesero, la cuenta por favor!", "Waiter, check please!"),
      ],
      [
        panda("你 好 ， 欢迎 光临 ！ 请 扫 桌上 的 二维码 点餐 。", "Nǐ hǎo, huānyíng guānglín! Qǐng sǎo zhuō shàng de èrwéimǎ diǎncān.", "¡Hola, bienvenido! Escanea el QR de la mesa para pedir.", "Hello, welcome! Please scan the QR code on the table to order."),
        you([
          { h: "好 的 ， 这 个 菜 辣 吗 ？", p: "Hǎo de, zhège cài là ma?", es: "Claro, ¿este plato es picante?", en: "Okay, is this dish spicy?", ok: true },
          { h: "我 要 退房 。", p: "Wǒ yào tuìfáng.", es: "Quiero hacer check-out.", en: "I want to check out.", ok: false },
          { h: "请问 出口 在 哪儿 ？", p: "Qǐngwèn chūkǒu zài nǎr?", es: "¿Dónde está la salida?", en: "Where is the exit?", ok: false },
        ]),
        panda("有一点 辣 ， 你 想 要 微辣 还是 不辣 ？", "Yǒu yīdiǎn là, nǐ xiǎng yào wēilà háishi bù là?", "Es un poco picante, ¿lo prefieres poco picante o sin picante?", "It's a bit spicy. Would you like mildly spicy or not spicy?"),
        you([
          { h: "请 做 不辣 的 ， 谢谢 ！", p: "Qǐng zuò bù là de, xièxie!", es: "Sin picante por favor, ¡gracias!", en: "Not spicy please, thanks!", ok: true },
          { h: "我 去 换乘 。", p: "Wǒ qù huànchéng.", es: "Voy a hacer transbordo.", en: "I'm going to transfer.", ok: false },
          { h: "这儿 是 药店 。", p: "Zhèr shì yàodiàn.", es: "Aquí es la farmacia.", en: "This is the pharmacy.", ok: false },
        ]),
        panda("还 需要 别 的 吗 ？", "Hái xūyào bié de ma?", "¿Necesitas algo más?", "Do you need anything else?"),
        you([
          { h: "请 给 我 一 杯 热水 ， 谢谢 。", p: "Qǐng gěi wǒ yī bēi rèshuǐ, xièxie.", es: "Dame un vaso de agua caliente, por favor.", en: "A cup of hot water, please.", ok: true },
          { h: "我 的 房卡 坏 了 。", p: "Wǒ de fángkǎ huài le.", es: "Mi llave del cuarto se rompió.", en: "My room card is broken.", ok: false },
          { h: "大号 多少 钱 ？", p: "Dàhào duōshao qián?", es: "¿Cuánto cuesta la talla grande?", en: "How much is the large size?", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Pedir por QR y traducir fotos", en: "QR ordering & translating menus", zh: "扫码点餐" },
          body: {
            es: "En la mayoría de los restaurantes escaneas el QR de la mesa desde WeChat o Alipay. Si no tienes menú en inglés, usa el traductor integrado de WeChat (长按翻译) o la cámara de Alipay.",
            en: "Most restaurants use table QR codes via WeChat/Alipay. Both apps include built-in image translation so you can read the menu instantly.",
            zh: "大多数餐厅通过微信或支付宝扫码点餐。支付宝和微信自带拍照翻译功能，方便查看菜单。",
          },
        },
        {
          title: { es: "Agua caliente y alergias", en: "Hot water & allergies", zh: "喝热水与过敏提醒" },
          body: {
            es: "En China es común servir agua tibia o caliente (热水). Si tienes alergias, di «我对…过敏» o muéstralo escrito al mesero antes de pedir.",
            en: "Restaurants usually serve warm or hot water (热水) by default. For allergies, say 我对…过敏 or show the written note before ordering.",
            zh: "中国餐厅常默认提供热水或温水。如有过敏，请提前说“我对……过敏”或展示文字提示。",
          },
        },
      ],
    ),
    makeUnit(
      5,
      "🏨",
      { es: "Hotel y alojamiento", en: "Hotel & accommodation", zh: "酒店与住宿" },
      [
        w("酒店", "jiǔdiàn", "hotel", "hotel", "住宿的地方", "n"),
        w("入住", "rùzhù", "hacer check-in", "check in", "办理入住手续", "v"),
        w("房间", "fángjiān", "habitación", "room", "客房", "n"),
        w("房卡", "fángkǎ", "tarjeta / llave", "room key card", "开门卡片", "n"),
        w("空调", "kōngtiáo", "aire acondicionado", "air conditioning", "制冷制热设备", "n"),
        w("退房", "tuìfáng", "hacer check-out", "check out", "离开酒店结账", "v"),
        w("登记", "dēngjì", "registrarse", "register", "填写信息备案", "v"),
        w("电梯", "diàntī", "ascensor", "elevator", "上下楼设备", "n"),
      ],
      [
        s("我 要 办理 入住 。", "Wǒ yào bànlǐ rùzhù.", "Quiero hacer check-in.", "I would like to check in."),
        s("房间 的 空调 不 冷 。", "Fángjiān de kōngtiáo bù lěng.", "El aire de la habitación no enfría.", "The AC in my room isn't cool."),
        s("请问 电梯 在 哪儿 ？", "Qǐngwèn diàntī zài nǎr?", "Disculpa, ¿dónde está el ascensor?", "Excuse me, where is the elevator?"),
        s("我 明天 早上 退房 。", "Wǒ míngtiān zǎoshang tuìfáng.", "Hago check-out mañana en la mañana.", "I'll check out tomorrow morning."),
        s("房卡 放 在 桌子 上 。", "Fángkǎ fàng zài zhuōzi shàng.", "La tarjeta del cuarto está en la mesa.", "The room card is on the table."),
      ],
      [
        panda("你 好 ， 欢迎 来 我们 酒店 ！ 请 出示 护照 登记 。", "Nǐ hǎo, huānyíng lái wǒmen jiǔdiàn! Qǐng chūshì hùzhào dēngjì.", "Hola, ¡bienvenido al hotel! Muestra tu pasaporte para el registro.", "Hello, welcome to our hotel! Please show your passport to register."),
        you([
          { h: "好 的 ， 我 预订 了 房间 。", p: "Hǎo de, wǒ yùdìng le fángjiān.", es: "Claro, reservé una habitación.", en: "Sure, I reserved a room.", ok: true },
          { h: "我 要 买 快递 。", p: "Wǒ yào mǎi kuàidì.", es: "Quiero comprar un paquete.", en: "I want to buy a parcel.", ok: false },
          { h: "我 感冒 了 。", p: "Wǒ gǎnmào le.", es: "Estoy resfriado.", en: "I have a cold.", ok: false },
        ]),
        panda("给 您 房卡 ， 电梯 在 右边 。 十二 点 前 退房 。", "Gěi nín fángkǎ, diàntī zài yòubiān. Shí'èr diǎn qián tuìfáng.", "Aquí tienes la tarjeta; el ascensor está a la derecha. Check-out antes de las 12.", "Here is your key card; the elevator is on the right. Check-out is before noon."),
        you([
          { h: "谢谢 ！ 请问 空调 怎么 开 ？", p: "Xièxie! Qǐngwèn kōngtiáo zěnme kāi?", es: "¡Gracias! ¿Cómo se enciende el aire acondicionado?", en: "Thanks! How do I turn on the AC?", ok: true },
          { h: "我 要 微辣 。", p: "Wǒ yào wēilà.", es: "Quiero poco picante.", en: "I want mildly spicy.", ok: false },
          { h: "我 不 认识 菜单 。", p: "Wǒ bù rènshi càidān.", es: "No conozco el menú.", en: "I don't know the menu.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Registro policial obligatorio (24 h)", en: "24-hour police registration", zh: "24 小时住宿登记" },
          body: {
            es: "Si te quedas en hotel, la recepción hace tu registro (登记) automáticamente con tu pasaporte. Si alquilas un depto o te quedas donde amigos, debes registrarte en la comisaría local o en la app municipal dentro de las primeras 24 horas.",
            en: "Hotels complete your registration (登记) automatically. If staying in an apartment or with friends, register at the local police station within 24 hours.",
            zh: "入住酒店时前台会自动办理登记。若住在公寓或朋友家，须在 24 小时内到当地派出所或线上平台登记。",
          },
        },
        {
          title: { es: "Hoteles que aceptan extranjeros", en: "Foreigner-friendly hotels", zh: "外宾入住确认" },
          body: {
            es: "Al reservar, confirma que el alojamiento reciba huéspedes extranjeros. Las apps como Trip.com filtran automáticamente los que cumplen la norma.",
            en: "Always verify the property accepts foreign passports; platforms like Trip.com filter eligible hotels clearly.",
            zh: "预订前请确认酒店可以接待外宾。使用 Trip.com 等平台通常会自动筛选。",
          },
        },
      ],
    ),
    makeUnit(
      6,
      "🏥",
      { es: "Farmacia y salud", en: "Pharmacy & health", zh: "药店与健康" },
      [
        w("药店", "yàodiàn", "farmacia", "pharmacy", "买药的商店", "n"),
        w("感冒", "gǎnmào", "resfriado", "catch a cold", "着凉生病", "v"),
        w("发烧", "fāshāo", "fiebre", "have a fever", "体温升高", "v"),
        w("头疼", "tóuténg", "dolor de cabeza", "headache", "头部疼痛", "v"),
        w("肚子疼", "dùzi téng", "dolor de estómago", "stomachache", "腹部疼痛", "phr"),
        w("吃药", "chī yào", "tomar medicina", "take medicine", "服药", "v"),
        w("医生", "yīshēng", "médico / doctor", "doctor", "看病的人", "n"),
        w("帮助", "bāngzhù", "ayuda / ayudar", "help", "给予协助", "v"),
      ],
      [
        s("请问 附近 有 药店 吗 ？", "Qǐngwèn fùjìn yǒu yàodiàn ma?", "Disculpa, ¿hay una farmacia cerca?", "Excuse me, is there a pharmacy nearby?"),
        s("我 感冒 了 ， 有点 发烧 。", "Wǒ gǎnmào le, yǒudiǎn fāshāo.", "Estoy resfriado y tengo un poco de fiebre.", "I have a cold and a slight fever."),
        s("我 头疼 ， 想 买 药 。", "Wǒ tóuténg, xiǎng mǎi yào.", "Me duele la cabeza, quiero comprar medicina.", "I have a headache and want medicine."),
        s("这 个 药 怎么 吃 ？", "Zhège yào zěnme chī?", "¿Cómo se toma esta medicina?", "How should I take this medicine?"),
        s("我 需要 看 医生 。", "Wǒ xūyào kàn yīshēng.", "Necesito ver a un médico.", "I need to see a doctor."),
      ],
      [
        panda("你 好 ， 你 哪里 不 舒服 ？", "Nǐ hǎo, nǐ nǎlǐ bù shūfu?", "Hola, ¿qué te molesta / dónde te duele?", "Hello, what seems to be the problem?"),
        you([
          { h: "我 头疼 ， 还有 点 发烧 。", p: "Wǒ tóuténg, hái yǒudiǎn fāshāo.", es: "Me duele la cabeza y tengo algo de fiebre.", en: "I have a headache and a slight fever.", ok: true },
          { h: "我 想 扫 二维码 。", p: "Wǒ xiǎng sǎo èrwéimǎ.", es: "Quiero escanear el código QR.", en: "I want to scan the QR code.", ok: false },
          { h: "请 在 这儿 下车 。", p: "Qǐng zài zhèr xiàchē.", es: "Déjame aquí.", en: "Drop me off here.", ok: false },
        ]),
        panda("这 个 药 一 天 吃 三 次 ， 饭 后 吃 。", "Zhège yào yī tiān chī sān cì, fàn hòu chī.", "Toma esta medicina tres veces al día, después de comer.", "Take this medicine three times a day after meals."),
        you([
          { h: "好 的 ， 谢谢 你 的 帮助 ！", p: "Hǎo de, xièxie nǐ de bāngzhù!", es: "Gracias por tu ayuda.", en: "Thanks for your help!", ok: true },
          { h: "我 退房 了 。", p: "Wǒ tuìfáng le.", es: "Ya hice check-out.", en: "I already checked out.", ok: false },
          { h: "这儿 是 图书馆 。", p: "Zhèr shì túshūguǎn.", es: "Aquí es la biblioteca.", en: "This is the library.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Emergencias en China", en: "Emergency numbers in China", zh: "中国常用急救电话" },
          body: {
            es: "Ambulancia: 120 · Policía: 110 · Bomberos: 119. Guarda siempre la dirección de tu casa/hotel en caracteres chinos para poder leerla o mostrarla.",
            en: "Ambulance: 120 · Police: 110 · Fire: 119. Keep your address saved in Chinese characters so anyone can read it immediately.",
            zh: "急救 120 · 报警 110 · 火警 119。建议手机里随时保存住处的中文地址。",
          },
        },
        {
          title: { es: "Cómo leer dosis en farmacias", en: "Understanding medicine doses", zh: "看懂用药说明" },
          body: {
            es: "Busca 一日三次 (3 veces al día), 每次两片 (2 tabletas cada vez), 饭前 (antes de comer) o 饭后 (después de comer).",
            en: "Look for 一日三次 (3 times/day), 每次两片 (2 tablets/dose), 饭前 (before meals), and 饭后 (after meals).",
            zh: "常见说明：一日三次、每次两片、饭前服用或饭后服用。",
          },
        },
      ],
    ),
    makeUnit(
      7,
      "🛍️",
      { es: "Compras, tallas y envíos", en: "Shopping, sizes & delivery", zh: "购物、尺码与快递" },
      [
        w("便宜一点", "piányi yīdiǎn", "un poco más barato", "a bit cheaper", "稍微降价", "phr"),
        w("试一下", "shì yīxià", "probarse", "try it on", "试穿或试用", "phr"),
        w("大号", "dàhào", "talla grande (L)", "large size", "较大的尺码", "n"),
        w("小号", "xiǎohào", "talla chica (S)", "small size", "较小的尺码", "n"),
        w("快递", "kuàidì", "encomienda / envío", "express delivery", "寄送包裹", "n"),
        w("外卖", "wàimài", "delivery de comida", "food delivery", "线上订餐配送", "n"),
        w("超市", "chāoshì", "supermercado", "supermarket", "大型自选商店", "n"),
        w("收据", "shōujù", "recibo / boleta", "receipt", "付款凭证", "n"),
      ],
      [
        s("我 可以 试一下 吗 ？", "Wǒ kěyǐ shì yīxià ma?", "¿Me lo puedo probar?", "Can I try it on?"),
        s("有 没有 大号 ？", "Yǒu méiyǒu dàhào?", "¿Tienes talla grande?", "Do you have a large size?"),
        s("可以 便宜一点 吗 ？", "Kěyǐ piányi yīdiǎn ma?", "¿Puede dejarlo un poco más barato?", "Can you make it a bit cheaper?"),
        s("我 的 快递 到 了 。", "Wǒ de kuàidì dào le.", "Llegó mi paquete.", "My parcel has arrived."),
        s("请 给 我 收据 。", "Qǐng gěi wǒ shōujù.", "Dame la boleta / recibo, por favor.", "Please give me the receipt."),
      ],
      [
        panda("你 好 ！ 这 件 衣服 很 好看 ， 需要 试一下 吗 ？", "Nǐ hǎo! Zhè jiàn yīfu hěn hǎokàn, xūyào shì yīxià ma?", "¡Hola! Esta prenda queda muy bien, ¿quieres probártela?", "Hello! That piece looks great — want to try it on?"),
        you([
          { h: "好 啊 ， 请 拿 一 件 大号 。", p: "Hǎo a, qǐng ná yī jiàn dàhào.", es: "Sí, por favor tráeme una talla grande.", en: "Yes, please bring me a large.", ok: true },
          { h: "我 要 看 医生 。", p: "Wǒ yào kàn yīshēng.", es: "Necesito ver al médico.", en: "I need to see a doctor.", ok: false },
          { h: "地铁 站 关门 了 。", p: "Dìtiězhàn guānmén le.", es: "El metro cerró.", en: "The subway closed.", ok: false },
        ]),
        panda("没问题 ， 一共 一百 八十 块 。", "Méi wèntí, yīgòng yībǎi bāshí kuài.", "Claro, son 180 yuanes en total.", "Sure, that's 180 yuan in total."),
        you([
          { h: "可以 便宜一点 吗 ？ 我 还 要 收据 。", p: "Kěyǐ piányi yīdiǎn ma? Wǒ hái yào shōujù.", es: "¿Puede bajar un poco? También necesito recibo.", en: "Can it be a bit cheaper? I'd also like a receipt.", ok: true },
          { h: "我 对 警察 过敏 。", p: "Wǒ duì jǐngchá guòmǐn.", es: "Soy alérgico a la policía.", en: "I'm allergic to police.", ok: false },
          { h: "我 在 迷路 。", p: "Wǒ zài mílù.", es: "Me estoy perdiendo.", en: "I'm getting lost.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "Dónde regatear y dónde no", en: "Where to bargain", zh: "砍价场合" },
          body: {
            es: "En supermercados (超市), tiendas de centro comercial y apps nunca se regatea. «便宜一点» úsalo solo en mercados callejeros o puestos pequeños.",
            en: "Prices are fixed in supermarkets (超市), malls and apps. Save 便宜一点 for street markets and small independent stalls.",
            zh: "超市和商场价格固定，不能砍价。“便宜一点”通常只适用于街边小店或市场。",
          },
        },
        {
          title: { es: "外卖 (delivery) y 快递 (paquetes)", en: "Waimai & Kuaidi essentials", zh: "外卖与快递" },
          body: {
            es: "El delivery de comida (Meituan / Ele.me) llega a casilleros en la entrada del edificio o campus. Los paquetes (快递) de Taobao/JD se retiran con un código en el punto Cainiao (菜鸟驿站).",
            en: "Food delivery (外卖) drops at your gate locker. Online parcels (快递) are picked up with a pickup code at Cainiao stations.",
            zh: "外卖通常放在门口或外卖柜；网购快递一般凭取件码在菜鸟驿站领取。",
          },
        },
      ],
    ),
    makeUnit(
      8,
      "🤝",
      { es: "Socializar, campus y emergencias", en: "Socializing, campus & help", zh: "社交、校园与求助" },
      [
        w("加微信", "jiā wēixìn", "agregar en WeChat", "add on WeChat", "互相添加微信好友", "phr"),
        w("慢一点", "màn yīdiǎn", "más despacio, por favor", "a bit slower", "放慢语速", "phr"),
        w("听不懂", "tīng bù dǒng", "no entiendo (al escuchar)", "don't understand", "听不明白", "phr"),
        w("留学生", "liúxuéshēng", "estudiante internacional", "international student", "在国外学习的大学生", "n"),
        w("图书馆", "túshūguǎn", "biblioteca", "library", "借书与自习的地方", "n"),
        w("警察", "jǐngchá", "policía", "police officer", "治安维护人员", "n"),
        w("迷路", "mílù", "perderse", "get lost", "找不到路", "v"),
        w("没问题", "méi wèntí", "no hay problema", "no problem", "可以，行", "phr"),
      ],
      [
        s("不好意思 ， 我 听不懂 。", "Bù hǎoyìsi, wǒ tīng bù dǒng.", "Disculpa, no entendí.", "Sorry, I didn't understand."),
        s("请 说 慢一点 。", "Qǐng shuō màn yīdiǎn.", "Habla un poco más despacio, por favor.", "Please speak a bit slower."),
        s("可以 加微信 吗 ？", "Kěyǐ jiā wēixìn ma?", "¿Te puedo agregar en WeChat?", "Can I add you on WeChat?"),
        s("我 是 留学生 。", "Wǒ shì liúxuéshēng.", "Soy estudiante internacional.", "I am an international student."),
        s("我 迷路 了 ， 图书馆 在 哪儿 ？", "Wǒ mílù le, túshūguǎn zài nǎr?", "Me perdí, ¿dónde está la biblioteca?", "I'm lost — where is the library?"),
      ],
      [
        panda("你 好 ！ 你 也 是 这 个 学校 的 留学生 吗 ？", "Nǐ hǎo! Nǐ yě shì zhège xuéxiào de liúxuéshēng ma?", "¡Hola! ¿Tú también eres estudiante internacional en esta universidad?", "Hi! Are you also an international student at this university?"),
        you([
          { h: "是 啊 ！ 我 有点 迷路 了 。", p: "Shì a! Wǒ yǒudiǎn mílù le.", es: "¡Sí! Estoy un poco perdido.", en: "Yes! I'm a little lost.", ok: true },
          { h: "我 要 过敏 。", p: "Wǒ yào guòmǐn.", es: "Quiero alergia.", en: "I want allergy.", ok: false },
          { h: "请 买单 。", p: "Qǐng mǎidān.", es: "La cuenta por favor.", en: "Check please.", ok: false },
        ]),
        panda("没问题 ， 我 带 你 去 图书馆 吧 ！", "Méi wèntí, wǒ dài nǐ qù túshūguǎn ba!", "¡No hay problema, te acompaño a la biblioteca!", "No problem, I'll walk you to the library!"),
        you([
          { h: "太 感谢 了 ！ 我们 可以 加微信 吗 ？", p: "Tài gǎnxiè le! Wǒmen kěyǐ jiā wēixìn ma?", es: "¡Muchas gracias! ¿Nos agregamos en WeChat?", en: "Thank you so much! Can we add each other on WeChat?", ok: true },
          { h: "我 发烧 了 ， 请 吃 药 。", p: "Wǒ fāshāo le, qǐng chī yào.", es: "Tengo fiebre, toma medicina.", en: "I have a fever, take medicine.", ok: false },
          { h: "大号 太 贵 了 。", p: "Dàhào tài guì le.", es: "La talla grande es cara.", en: "Large size is too expensive.", ok: false },
        ]),
        panda("当然 可以 ！ 扫 我 的 二维码 吧 。", "Dāngrán kěyǐ! Sǎo wǒ de èrwéimǎ ba.", "¡Claro que sí! Escanea mi código QR.", "Of course! Scan my QR code."),
        you([
          { h: "好 的 ， 以后 见 ！", p: "Hǎo de, yǐhòu jiàn!", es: "¡Genial, nos vemos!", en: "Great, see you around!", ok: true },
          { h: "请 办理 入住 。", p: "Qǐng bànlǐ rùzhù.", es: "Haz check-in.", en: "Please check in.", ok: false },
          { h: "海关 在 左边 。", p: "Hǎiguān zài zuǒbiān.", es: "La aduana está a la izquierda.", en: "Customs is on the left.", ok: false },
        ]),
      ],
      [
        {
          title: { es: "WeChat reemplaza al correo y al WhatsApp", en: "WeChat is your social hub", zh: "加微信是日常礼仪" },
          body: {
            es: "Compañeros, profesores y grupos de clase se coordinan por WeChat (微信). Decir «可以加微信吗？» es la forma más natural de hacer amigos y pedir apuntes.",
            en: "Classmates, professors and campus clubs coordinate on WeChat. Asking 可以加微信吗？ is the natural way to stay in touch.",
            zh: "在中国，同学和老师大多通过微信联系。“可以加微信吗？”是最常用的交友开场。",
          },
        },
        {
          title: { es: "Tu frase salvavidas", en: "Your survival phrase", zh: "沟通小技巧" },
          body: {
            es: "No te frustres si hablan rápido: sonríe y di «不好意思，我听不懂，可以说慢一点吗？» (Disculpa, no entendí, ¿puedes hablar más despacio?). La mayoría te ayudará con gusto.",
            en: "If someone speaks quickly, smile and say 不好意思，我听不懂，可以说慢一点吗？ People are almost always happy to slow down.",
            zh: "遇到语速太快时，别紧张，可以说“不好意思，我听不懂，可以说慢一点吗？”",
          },
        },
      ],
    ),
  ];
  return cached;
};

export const getChinaWords = (): Word[] => getChinaUnits().flatMap((u) => u.words);
