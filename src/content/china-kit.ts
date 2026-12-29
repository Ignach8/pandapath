import type { Ex, L, Lang } from "./types";

export type PhraseCat = "taxi" | "food" | "transit" | "hotel" | "medical" | "pay" | "shop" | "campus";

export type PhraseItem = {
  id: string;
  cat: PhraseCat;
  h: string;
  p: string;
  es: string;
  en: string;
  tip: L;
};

export const PHRASE_CATS: { id: PhraseCat; icon: string; label: L }[] = [
  { id: "taxi", icon: "🚕", label: { es: "Taxi / Didi", en: "Taxi / Didi", zh: "打车" } },
  { id: "food", icon: "🍜", label: { es: "Comida", en: "Food", zh: "点餐" } },
  { id: "transit", icon: "🚄", label: { es: "Metro / Tren", en: "Metro / Train", zh: "地铁高铁" } },
  { id: "hotel", icon: "🏨", label: { es: "Hotel", en: "Hotel", zh: "酒店" } },
  { id: "medical", icon: "🏥", label: { es: "Salud", en: "Medical", zh: "看病买药" } },
  { id: "pay", icon: "📱", label: { es: "Pagos / QR", en: "Payments", zh: "扫码支付" } },
  { id: "shop", icon: "🛍️", label: { es: "Compras / 快递", en: "Shopping", zh: "购物快递" } },
  { id: "campus", icon: "🎓", label: { es: "Campus", en: "Campus", zh: "校园" } },
];

export const CHINA_PHRASEBOOK: PhraseItem[] = [
  // Taxi / Didi
  { id: "tx1", cat: "taxi", h: "请送我去这个地址。", p: "Qǐng sòng wǒ qù zhège dìzhǐ.", es: "Por favor lléveme a esta dirección.", en: "Please take me to this address.", tip: { es: "Muestra el mapa chino (Amap/Gaode) o la pantalla del teléfono.", en: "Show Amap/Gaode map screen.", zh: "可同时出示高德地图或地址截图。" } },
  { id: "tx2", cat: "taxi", h: "我是滴滴乘客，尾号八三二一。", p: "Wǒ shì Dīdī chéngkè, wěihào bā sān èr yāo.", es: "Soy el pasajero de Didi, últimos dígitos 8321.", en: "I'm your Didi rider; last four phone digits are 8321.", tip: { es: "El conductor siempre pide los últimos 4 dígitos del teléfono (1 se lee yāo).", en: "Drivers verify the last 4 phone digits (1 = yāo).", zh: "核对手机尾号时“1”常读作 yāo。" } },
  { id: "tx3", cat: "taxi", h: "请在这里停一下，谢谢。", p: "Qǐng zài zhèlǐ tíng yíxià, xièxie.", es: "Por favor pare aquí, gracias.", en: "Please stop right here, thank you.", tip: { es: "Útil cuando el tráfico impide llegar exacto a la entrada.", en: "Handy in heavy traffic near entrances.", zh: "靠近路口或门口想下车时使用。" } },
  { id: "tx4", cat: "taxi", h: "请问去机场大概要多久？", p: "Qǐngwèn qù jīchǎng dàgài yào duōjiǔ?", es: "Disculpe, ¿cuánto tarda ir al aeropuerto?", en: "About how long does it take to get to the airport?", tip: { es: "Combínalo con 不堵车 (si no hay tráfico).", en: "Useful before catching a flight.", zh: "赶飞机时询问预计车程。" } },
  { id: "tx5", cat: "taxi", h: "请打表，不要走绕路。", p: "Qǐng dǎbiǎo, bú yào zǒu ràolù.", es: "Por favor use el taxímetro y no dé vueltas.", en: "Please use the meter and avoid detours.", tip: { es: "En taxis oficiales siempre exige el taxímetro (打表).", en: "Always ask official taxis to run the meter.", zh: "乘坐出租车时礼貌提醒打表。" } },
  { id: "tx6", cat: "taxi", h: "我的行李在后备箱。", p: "Wǒ de xíngli zài hòubèixiāng.", es: "Mi equipaje está en el maletero.", en: "My luggage is in the trunk.", tip: { es: "Dilo antes de bajarte para que el conductor abra la cajuela.", en: "Say this before exiting so the driver pops the trunk.", zh: "下车前提醒司机开后备箱。" } },

  // Food
  { id: "fd1", cat: "food", h: "请问怎么扫码点餐？", p: "Qǐngwèn zěnme sǎomǎ diǎncān?", es: "Disculpe, ¿cómo escaneo el QR para pedir?", en: "How do I scan the QR code to order?", tip: { es: "Casi todos los restaurantes piden escanear con WeChat/Alipay en la mesa.", en: "Most restaurants use table QR ordering.", zh: "中国大部分餐厅支持微信或支付宝扫码点餐。" } },
  { id: "fd2", cat: "food", h: "不要辣，谢谢！", p: "Bú yào là, xièxie!", es: "Sin picante, ¡gracias!", en: "Not spicy, please!", tip: { es: "微辣 = poco picante; 免辣/完全不辣 = cero picante.", en: "微辣 = mildly spicy; 完全不辣 = zero spice.", zh: "微辣表示一点点辣，不吃辣说“完全不辣”。" } },
  { id: "fd3", cat: "food", h: "我对花生过敏，请不要放花生。", p: "Wǒ duì huāshēng guòmǐn, qǐng bú yào fàng huāshēng.", es: "Soy alérgico al maní, por favor no le ponga.", en: "I'm allergic to peanuts; please don't add any.", tip: { es: "Reemplaza 花生 por 海鲜 (mariscos) o 牛奶 (leche) según necesites.", en: "Swap 花生 with 海鲜 (seafood) or 牛奶 (milk).", zh: "可替换过敏原：海鲜、牛奶、鸡蛋等。" } },
  { id: "fd4", cat: "food", h: "请给我一杯温水，不要冰。", p: "Qǐng gěi wǒ yì bēi wēnshuǐ, bú yào bīng.", es: "Por favor deme un vaso de agua tibia, sin hielo.", en: "A glass of warm water, no ice, please.", tip: { es: "En China lo común es servir agua tibia o caliente.", en: "Warm or hot water is standard in China.", zh: "国内餐厅通常默认提供温水或热水。" } },
  { id: "fd5", cat: "food", h: "我要打包带走。", p: "Wǒ yào dǎbāo dàizǒu.", es: "Lo quiero para llevar.", en: "I'd like to take this to go.", tip: { es: "Sirve tanto al pedir como para llevar sobras al terminar.", en: "Works both when ordering and for leftovers.", zh: "点餐外带或吃不完打包都用“打包”。" } },
  { id: "fd6", cat: "food", h: "买单，请问多少钱？", p: "Mǎidān, qǐngwèn duōshao qián?", es: "La cuenta, por favor, ¿cuánto es?", en: "Check please, how much is it?", tip: { es: "También puedes decir 结账 (jiézhàng).", en: "You can also say 结账 (jiézhàng).", zh: "结账和买单都可以表达付款。" } },

  // Metro / Train
  { id: "tr1", cat: "transit", h: "请问地铁站往哪边走？", p: "Qǐngwèn dìtiězhàn wǎng nǎ biān zǒu?", es: "Disculpe, ¿hacia dónde está la estación de metro?", en: "Which way is the subway station?", tip: { es: "Pregunta siempre por la línea y salida (几号线 / 几号口).", en: "Follow up with line and exit number.", zh: "配合“几号线”“几号出口”更清楚。" } },
  { id: "tr2", cat: "transit", h: "坐二号线要换乘吗？", p: "Zuò èr hào xiàn yào huànchéng ma?", es: "¿Debo hacer transbordo para la línea 2?", en: "Do I need to transfer for Line 2?", tip: { es: "换乘 = cambiar de línea; 直达 = directo.", en: "换乘 = transfer; 直达 = direct.", zh: "直达表示不用换乘。" } },
  { id: "tr3", cat: "transit", h: "请问几号检票口上车？", p: "Qǐngwèn jǐ hào jiǎnpiàokǒu shàngchē?", es: "Disculpe, ¿en qué puerta abordo el tren?", en: "Which boarding gate is my train at?", tip: { es: "En trenes de alta velocidad (高铁) busca tu número de tren en la pantalla gigante.", en: "Check the big board for your G/D train gate.", zh: "高铁站进站后先看大屏幕找检票口。" } },
  { id: "tr4", cat: "transit", h: "我要改签下一班高铁。", p: "Wǒ yào gǎiqiān xià yì bān gāotiě.", es: "Necesito cambiar mi boleto al siguiente tren rápido.", en: "I need to reschedule to the next high-speed train.", tip: { es: "Se puede hacer gratis una vez dentro de la app Railway 12306 o en ventanilla.", en: "Also available directly in the 12306 app.", zh: "也可在铁路 12306 App 内直接改签。" } },
  { id: "tr5", cat: "transit", h: "请问这里是我的座位吗？", p: "Qǐngwèn zhèlǐ shì wǒ de zuòwèi ma?", es: "Disculpe, ¿este es mi asiento?", en: "Excuse me, is this my seat?", tip: { es: "A y F van junto a la ventanilla; C y D junto al pasillo.", en: "A/F are window seats; C/D are aisle seats.", zh: "高铁 A/F 靠窗，C/D 靠过道。" } },
  { id: "tr6", cat: "transit", h: "请帮我叫人工通道，我只有护照。", p: "Qǐng bāng wǒ jiào réngōng tōngdào, wǒ zhǐyǒu hùzhào.", es: "Por favor indíqueme el carril manual, solo tengo pasaporte.", en: "Please direct me to the manual lane; I only have a passport.", tip: { es: "Los pasaportes extranjeros usan el carril con personal (人工通道).", en: "Foreign passports usually use staffed lanes.", zh: "外籍护照进出站常需走人工通道。" } },

  // Hotel
  { id: "ht1", cat: "hotel", h: "你好，我预订了房间，这是我的护照。", p: "Nǐ hǎo, wǒ yùdìngle fángjiān, zhè shì wǒ de hùzhào.", es: "Hola, tengo una reserva; aquí está mi pasaporte.", en: "Hello, I have a reservation; here is my passport.", tip: { es: "El hotel registra tu pasaporte automáticamente ante la policía.", en: "Hotels handle local registration for you.", zh: "酒店前台会协助完成入住登记。" } },
  { id: "ht2", cat: "hotel", h: "请问这里有免费无线网吗？密码是多少？", p: "Qǐngwèn zhèlǐ yǒu miǎnfèi wúxiànwǎng ma? Mìmǎ shì duōshao?", es: "¿Hay Wi-Fi gratis aquí? ¿Cuál es la contraseña?", en: "Is there free Wi-Fi here? What is the password?", tip: { es: "También se dice Wi-Fi 密码 directamente.", en: "Locals also understand 'Wi-Fi mìmǎ'.", zh: "口语中也常直接说“Wi-Fi 密码”。" } },
  { id: "ht3", cat: "hotel", h: "我想寄存行李到下午五点。", p: "Wǒ xiǎng jìcún xíngli dào xiàwǔ wǔ diǎn.", es: "Quisiera guardar mi equipaje hasta las 5 p.m.", en: "I'd like to store my luggage until 5 p.m.", tip: { es: "Gratis en la mayoría de hoteles antes del check-in o tras el check-out.", en: "Free at most hotels before check-in/after check-out.", zh: "大部分酒店支持免费行李寄存。" } },
  { id: "ht4", cat: "hotel", h: "房间的空调不太凉，可以看看吗？", p: "Fángjiān de kōngtiáo bú tài liáng, kěyǐ kànkan ma?", es: "El aire acondicionado no enfría bien, ¿pueden revisarlo?", en: "The air conditioning isn't cooling well; could you check it?", tip: { es: "Reemplaza 空调 por 热水 (agua caliente) si falla la ducha.", en: "Swap 空调 with 热水 (hot water) if needed.", zh: "有问题也可以说“没有热水”。" } },
  { id: "ht5", cat: "hotel", h: "请问几点吃早饭？几点退房？", p: "Qǐngwèn jǐ diǎn chī zǎofàn? Jǐ diǎn tuìfáng?", es: "¿A qué hora es el desayuno? ¿A qué hora es el check-out?", en: "What time is breakfast, and when is check-out?", tip: { es: "El check-out suele ser a las 12:00 o 14:00.", en: "Standard check-out is usually 12 p.m. or 2 p.m.", zh: "退房时间通常为中午 12 点或下午 2 点。" } },
  { id: "ht6", cat: "hotel", h: "我需要发票报销。", p: "Wǒ xūyào fāpiào bàoxiāo.", es: "Necesito factura oficial para reembolso.", en: "I need an official invoice (fāpiào) for reimbursement.", tip: { es: "Ten a mano el nombre fiscal y código si viajas por estudio o trabajo.", en: "Have your org's tax details ready.", zh: "如需报销请提前准备好抬头税号。" } },

  // Medical
  { id: "md1", cat: "medical", h: "我发烧了，也有点感冒。", p: "Wǒ fāshāo le, yě yǒudiǎn gǎnmào.", es: "Tengo fiebre y un poco de resfrío.", en: "I have a fever and a mild cold.", tip: { es: "En farmacia (药店) puedes mostrar esta frase directo.", en: "Show this right at any 药店 (pharmacy).", zh: "在药店直接出示即可快速配药。" } },
  { id: "md2", cat: "medical", h: "我肚子疼，请帮我拿点药。", p: "Wǒ dùzi téng, qǐng bāng wǒ ná diǎn yào.", es: "Me duele el estómago, por favor deme medicina.", en: "My stomach hurts; please give me some medicine.", tip: { es: "Cambia 肚子 por 头 (cabeza) o 嗓子 (garganta).", en: "Swap 肚子 for 头 (head) or 嗓子 (throat).", zh: "可替换部位：头疼、嗓子疼、牙疼。" } },
  { id: "md3", cat: "medical", h: "请问最近的药店在哪里？", p: "Qǐngwèn zuìjìn de yàodiàn zài nǎlǐ?", es: "¿Dónde está la farmacia más cercana?", en: "Where is the nearest pharmacy?", tip: { es: "Busca letreros verdes con la palabra 药店 o 大药房.", en: "Look for green signs labeled 药店.", zh: "留意绿色十字或“大药房”招牌。" } },
  { id: "md4", cat: "medical", h: "我需要去医院看急诊。", p: "Wǒ xūyào qù yīyuàn kàn jízhěn.", es: "Necesito ir a urgencias en el hospital.", en: "I need to go to the hospital emergency room.", tip: { es: "Emergencia médica en China: 120. Policía: 110.", en: "Ambulance: 120. Police: 110.", zh: "急救电话 120，报警电话 110。" } },
  { id: "md5", cat: "medical", h: "这个药一天吃几次？饭前还是饭后？", p: "Zhège yào yì tiān chī jǐ cì? Fànqián háishì fànhòu?", es: "¿Cuántas veces al día se toma? ¿Antes o después de comer?", en: "How many times a day should I take this? Before or after meals?", tip: { es: "饭前 = antes de comer; 饭后 = después de comer.", en: "饭前 = before meals; 饭后 = after meals.", zh: "注意确认用量与饭前饭后。" } },
  { id: "md6", cat: "medical", h: "我对青霉素过敏。", p: "Wǒ duì qīngméisù guòmǐn.", es: "Soy alérgico a la penicilina.", en: "I'm allergic to penicillin.", tip: { es: "Guarda tus alergias reales en notas para mostrar siempre al médico.", en: "Always keep your true drug allergies ready to show.", zh: "就诊前务必告知药物过敏史。" } },

  // Payments / QR
  { id: "py1", cat: "pay", h: "请问可以用支付宝或者微信支付吗？", p: "Qǐngwèn kěyǐ yòng Zhīfùbǎo huòzhě Wēixìn zhīfù ma?", es: "¿Puedo pagar con Alipay o WeChat Pay?", en: "Can I pay with Alipay or WeChat Pay?", tip: { es: "Vincula tu tarjeta internacional en ambas apps antes de volar.", en: "Link your foreign card in both apps before flying.", zh: "行前建议提前绑定海外银行卡。" } },
  { id: "py2", cat: "pay", h: "是我扫你，还是你扫我？", p: "Shì wǒ sǎo nǐ, háishì nǐ sǎo wǒ?", es: "¿Escaneo tu código o escaneas el mío?", en: "Do I scan your code, or do you scan mine?", tip: { es: "Tiendas grandes escanean tu código (付款码); puestos pequeños te dan el suyo.", en: "Big stores scan your code; stalls show theirs.", zh: "超市多扫你的付款码，小店多你扫商家二维码。" } },
  { id: "py3", cat: "pay", h: "不好意思，我的网络有点慢，请等一下。", p: "Bù hǎoyìsi, wǒ de wǎngluò yǒudiǎn màn, qǐng děng yíxià.", es: "Disculpe, mi internet está un poco lento, un momento.", en: "Sorry, my connection is a bit slow; one moment please.", tip: { es: "Mantén datos móviles o eSIM activa para evitar retrasos al pagar.", en: "Keep mobile data/eSIM active at checkout.", zh: "排队结账时网络卡顿非常实用。" } },
  { id: "py4", cat: "pay", h: "我没有零钱，可以收现金吗？", p: "Wǒ méiyǒu língqián, kěyǐ shōu xiànjīn ma?", es: "No tengo cambio, ¿aceptan efectivo?", en: "I don't have small change; do you accept cash?", tip: { es: "Por ley los comercios aceptan yuanes, aunque suelen preferir QR.", en: "Cash is legal tender, though QR is preferred.", zh: "商户依法可收现金，但可能找零不便。" } },
  { id: "py5", cat: "pay", h: "付款成功了，你看。", p: "Fùkuǎn chénggōng le, nǐ kàn.", es: "El pago fue exitoso, mire.", en: "Payment went through—take a look.", tip: { es: "Muestra la pantalla verde/azul si el local no tiene altavoz automático.", en: "Show the confirmation screen at busy stalls.", zh: "无语音播报时给店员看支付成功页面。" } },
  { id: "py6", cat: "pay", h: "请问可以帮我办一张手机电话卡吗？", p: "Qǐngwèn kěyǐ bāng wǒ bàn yì zhāng shǒujī diànhuàkǎ ma?", es: "¿Me puede ayudar a sacar una tarjeta SIM local?", en: "Can you help me get a local SIM card?", tip: { es: "Lleva tu pasaporte; pide un número chino para Didi, Meituan y bancos.", en: "Bring your passport for a local number.", zh: "办理国内电话卡需携带护照原件。" } },

  // Shopping / Packages
  { id: "sh1", cat: "shop", h: "太贵了，能便宜一点吗？", p: "Tài guì le, néng piányi yìdiǎn ma?", es: "Está muy caro, ¿puede bajarlo un poco?", en: "It's too expensive; can you lower the price a little?", tip: { es: "Solo funciona en mercados locales, no en malls ni supermercados.", en: "Works at street markets, not supermarkets.", zh: "仅适用于集市或小摊，商场明码标价。" } },
  { id: "sh2", cat: "shop", h: "可以试一下大一号的吗？", p: "Kěyǐ shì yíxià dà yí hào de ma?", es: "¿Puedo probar una talla más grande?", en: "Can I try one size larger?", tip: { es: "小一号 = una talla más chica; 大一号 = una talla más grande.", en: "小一号 = one size smaller.", zh: "试衣时“大一号”“小一号”最常用。" } },
  { id: "sh3", cat: "shop", h: "你好，我来取快递，这是取件码。", p: "Nǐ hǎo, wǒ lái qǔ kuàidì, zhè shì qǔjiànmǎ.", es: "Hola, vengo a recoger un paquete; aquí está el código.", en: "Hi, I'm picking up a parcel; here's my pickup code.", tip: { es: "Los paquetes en campus/residencias usan 菜鸟驿站 y un código SMS.", en: "Campus pickups use Cainiao stations and SMS codes.", zh: "去菜鸟驿站出示取件码即可。" } },
  { id: "sh4", cat: "shop", h: "请帮我装一个袋子，谢谢。", p: "Qǐng bāng wǒ zhuāng yí gè dàizi, xièxie.", es: "Por favor póngalo en una bolsa, gracias.", en: "Please put it in a bag, thank you.", tip: { es: "En supermercados la bolsa cuesta 0.2–1 RMB.", en: "Bags usually cost 0.2–1 RMB at supermarkets.", zh: "超市塑料袋通常需要另付几毛钱。" } },
  { id: "sh5", cat: "shop", h: "请问这个可以退货吗？", p: "Qǐngwèn zhège kěyǐ tuìhuò ma?", es: "Disculpe, ¿esto se puede devolver?", en: "Can I return this item?", tip: { es: "Guarda el ticket (小票) o el recibo digital.", en: "Keep your receipt (小票).", zh: "退换货请保留小票或电子订单。" } },
  { id: "sh6", cat: "shop", h: "有保质期吗？什么时候过期？", p: "Yǒu bǎozhìqī ma? Shénme shíhou guòqī?", es: "¿Tiene fecha de vencimiento? ¿Cuándo vence?", en: "Does it have an expiration date? When does it expire?", tip: { es: "En China los envases suelen imprimir la fecha de producción (生产日期) + duración.", en: "Packages often show production date + shelf life.", zh: "包装多标“生产日期 + 保质期”。" } },

  // Campus / Social
  { id: "cp1", cat: "campus", h: "你好，我是新来的留学生，请多关照。", p: "Nǐ hǎo, wǒ shì xīn lái de liúxuéshēng, qǐng duō guānzhào.", es: "Hola, soy estudiante internacional nuevo, mucho gusto.", en: "Hi, I'm a new international student—nice to meet you.", tip: { es: "Frase natural y educada al conocer compañeros o profesores.", en: "Warm, polite opener for classmates.", zh: "结识新同学或老师时非常得体。" } },
  { id: "cp2", cat: "campus", h: "请问留学生办公室在几楼？", p: "Qǐngwèn liúxuéshēng bàngōngshì zài jǐ lóu?", es: "¿En qué piso está la oficina de estudiantes internacionales?", en: "Which floor is the international student office on?", tip: { es: "También la llaman 国际处 (Guójìchù).", en: "Often called 国际处 for short.", zh: "也可简称“国际处”。" } },
  { id: "cp3", cat: "campus", h: "不好意思，你可以说慢一点吗？", p: "Bù hǎoyìsi, nǐ kěyǐ shuō màn yìdiǎn ma?", es: "Disculpe, ¿puede hablar un poco más lento?", en: "Sorry, could you speak a bit more slowly?", tip: { es: "¡La frase #1 más útil durante tus primeros meses en China!", en: "Your #1 survival phrase in your first months!", zh: "刚到中国听不清时最救命的一句话。" } },
  { id: "cp4", cat: "campus", h: "我们可以加个微信吗？", p: "Wǒmen kěyǐ jiā ge Wēixìn ma?", es: "¿Podemos agregarnos en WeChat?", en: "Can we add each other on WeChat?", tip: { es: "En China WeChat reemplaza WhatsApp, correo informal y tarjetas de contacto.", en: "WeChat is the main social and study app.", zh: "在校园里加微信最为方便。" } },
  { id: "cp5", cat: "campus", h: "这个字怎么读？你可以写下来吗？", p: "Zhège zì zěnme dú? Nǐ kěyǐ xiě xiàlái ma?", es: "¿Cómo se lee este carácter? ¿Puedes escribirlo?", en: "How do you pronounce this character? Could you write it down?", tip: { es: "Así conviertes cada conversación real en aprendizaje activo.", en: "Turns every real interaction into practice.", zh: "边生活边学汉字的好办法。" } },
  { id: "cp6", cat: "campus", h: "请问图书馆需要预约吗？", p: "Qǐngwèn túshūguǎn xūyào yùyuē ma?", es: "¿La biblioteca requiere reserva previa?", en: "Do I need a reservation for the library?", tip: { es: "En muchas universidades y museos de China se reserva por mini-programa WeChat.", en: "Many libraries/museums require WeChat booking.", zh: "不少高校图书馆和博物馆需提前预约。" } },
];

export type NumberItem = {
  h: string;
  p: string;
  tag: "price" | "time" | "date" | "place";
  answer: L;
  distractors: L[];
};

export const CHINA_NUMBERS_POOL: NumberItem[] = [
  // Precios RMB (8)
  { h: "九块九", p: "jiǔ kuài jiǔ", tag: "price", answer: { es: "¥9.90", en: "¥9.90", zh: "¥9.90" }, distractors: [{ es: "¥19.90", en: "¥19.90", zh: "¥19.90" }, { es: "¥9.09", en: "¥9.09", zh: "¥9.09" }, { es: "¥99.00", en: "¥99.00", zh: "¥99.00" }] },
  { h: "二十八块五", p: "èrshíbā kuài wǔ", tag: "price", answer: { es: "¥28.50", en: "¥28.50", zh: "¥28.50" }, distractors: [{ es: "¥25.80", en: "¥25.80", zh: "¥25.80" }, { es: "¥38.50", en: "¥38.50", zh: "¥38.50" }, { es: "¥18.50", en: "¥18.50", zh: "¥18.50" }] },
  { h: "六十五块八", p: "liùshíwǔ kuài bā", tag: "price", answer: { es: "¥65.80", en: "¥65.80", zh: "¥65.80" }, distractors: [{ es: "¥56.80", en: "¥56.80", zh: "¥56.80" }, { es: "¥65.08", en: "¥65.08", zh: "¥65.08" }, { es: "¥75.80", en: "¥75.80", zh: "¥75.80" }] },
  { h: "一百三十五块", p: "yìbǎi sānshíwǔ kuài", tag: "price", answer: { es: "¥135", en: "¥135", zh: "¥135" }, distractors: [{ es: "¥153", en: "¥153", zh: "¥153" }, { es: "¥235", en: "¥235", zh: "¥235" }, { es: "¥125", en: "¥125", zh: "¥125" }] },
  { h: "四百二十块", p: "sìbǎi èrshí kuài", tag: "price", answer: { es: "¥420", en: "¥420", zh: "¥420" }, distractors: [{ es: "¥240", en: "¥240", zh: "¥240" }, { es: "¥402", en: "¥402", zh: "¥402" }, { es: "¥412", en: "¥412", zh: "¥412" }] },
  { h: "十五块", p: "shíwǔ kuài", tag: "price", answer: { es: "¥15", en: "¥15", zh: "¥15" }, distractors: [{ es: "¥50", en: "¥50", zh: "¥50" }, { es: "¥45", en: "¥45", zh: "¥45" }, { es: "¥14", en: "¥14", zh: "¥14" }] },
  { h: "三百零八块", p: "sānbǎi líng bā kuài", tag: "price", answer: { es: "¥308", en: "¥308", zh: "¥308" }, distractors: [{ es: "¥380", en: "¥380", zh: "¥380" }, { es: "¥318", en: "¥318", zh: "¥318" }, { es: "¥208", en: "¥208", zh: "¥208" }] },
  { h: "两千五百块", p: "liǎngqiān wǔbǎi kuài", tag: "price", answer: { es: "¥2,500", en: "¥2,500", zh: "¥2,500" }, distractors: [{ es: "¥250", en: "¥250", zh: "¥250" }, { es: "¥5,200", en: "¥5,200", zh: "¥5,200" }, { es: "¥2,050", en: "¥2,050", zh: "¥2,050" }] },

  // Horas (7)
  { h: "八点半", p: "bā diǎn bàn", tag: "time", answer: { es: "08:30", en: "08:30", zh: "08:30" }, distractors: [{ es: "08:15", en: "08:15", zh: "08:15" }, { es: "07:30", en: "07:30", zh: "07:30" }, { es: "08:45", en: "08:45", zh: "08:45" }] },
  { h: "差一刻十点", p: "chà yí kè shí diǎn", tag: "time", answer: { es: "09:45", en: "09:45", zh: "09:45" }, distractors: [{ es: "10:15", en: "10:15", zh: "10:15" }, { es: "10:45", en: "10:45", zh: "10:45" }, { es: "09:15", en: "09:15", zh: "09:15" }] },
  { h: "下午三点二十", p: "xiàwǔ sān diǎn èrshí", tag: "time", answer: { es: "15:20", en: "3:20 p.m.", zh: "15:20" }, distractors: [{ es: "15:02", en: "3:02 p.m.", zh: "15:02" }, { es: "14:20", en: "2:20 p.m.", zh: "14:20" }, { es: "03:20", en: "3:20 a.m.", zh: "03:20" }] },
  { h: "晚上十一点零五", p: "wǎnshang shíyī diǎn líng wǔ", tag: "time", answer: { es: "23:05", en: "11:05 p.m.", zh: "23:05" }, distractors: [{ es: "23:15", en: "11:15 p.m.", zh: "23:15" }, { es: "23:50", en: "11:50 p.m.", zh: "23:50" }, { es: "22:05", en: "10:05 p.m.", zh: "22:05" }] },
  { h: "早上六点一刻", p: "zǎoshang liù diǎn yí kè", tag: "time", answer: { es: "06:15", en: "6:15 a.m.", zh: "06:15" }, distractors: [{ es: "05:45", en: "5:45 a.m.", zh: "05:45" }, { es: "06:30", en: "6:30 a.m.", zh: "06:30" }, { es: "18:15", en: "6:15 p.m.", zh: "18:15" }] },
  { h: "中午十二点四十", p: "zhōngwǔ shí'èr diǎn sìshí", tag: "time", answer: { es: "12:40", en: "12:40 p.m.", zh: "12:40" }, distractors: [{ es: "12:14", en: "12:14 p.m.", zh: "12:14" }, { es: "12:20", en: "12:20 p.m.", zh: "12:20" }, { es: "11:40", en: "11:40 a.m.", zh: "11:40" }] },
  { h: "差五分九点", p: "chà wǔ fēn jiǔ diǎn", tag: "time", answer: { es: "08:55", en: "08:55", zh: "08:55" }, distractors: [{ es: "09:05", en: "09:05", zh: "09:05" }, { es: "09:55", en: "09:55", zh: "09:55" }, { es: "08:45", en: "08:45", zh: "08:45" }] },

  // Fechas (6)
  { h: "五月十五号", p: "wǔ yuè shíwǔ hào", tag: "date", answer: { es: "15 de mayo", en: "May 15", zh: "5月15日" }, distractors: [{ es: "5 de mayo", en: "May 5", zh: "5月5日" }, { es: "15 de abril", en: "April 15", zh: "4月15日" }, { es: "25 de mayo", en: "May 25", zh: "5月25日" }] },
  { h: "星期四上午十点", p: "xīngqīsì shàngwǔ shí diǎn", tag: "date", answer: { es: "Jueves 10:00 a.m.", en: "Thursday 10:00 a.m.", zh: "周四上午10点" }, distractors: [{ es: "Martes 10:00 a.m.", en: "Tuesday 10:00 a.m.", zh: "周二上午10点" }, { es: "Jueves 4:00 p.m.", en: "Thursday 4:00 p.m.", zh: "周四下午4点" }, { es: "Miércoles 10:00 a.m.", en: "Wednesday 10:00 a.m.", zh: "周三上午10点" }] },
  { h: "十月一日", p: "shí yuè yī rì", tag: "date", answer: { es: "1 de octubre", en: "October 1", zh: "10月1日" }, distractors: [{ es: "10 de enero", en: "January 10", zh: "1月10日" }, { es: "11 de octubre", en: "October 11", zh: "10月11日" }, { es: "1 de noviembre", en: "November 1", zh: "11月1日" }] },
  { h: "十二月二十九号", p: "shí'èr yuè èrshíjiǔ hào", tag: "date", answer: { es: "29 de diciembre", en: "December 29", zh: "12月29日" }, distractors: [{ es: "19 de diciembre", en: "December 19", zh: "12月19日" }, { es: "29 de febrero", en: "February 29", zh: "2月29日" }, { es: "20 de diciembre", en: "December 20", zh: "12月20日" }] },
  { h: "下星期二", p: "xià xīngqī'èr", tag: "date", answer: { es: "Próximo martes", en: "Next Tuesday", zh: "下周二" }, distractors: [{ es: "Este martes", en: "This Tuesday", zh: "本周二" }, { es: "Próximo jueves", en: "Next Thursday", zh: "下周四" }, { es: "Martes pasado", en: "Last Tuesday", zh: "上周二" }] },
  { h: "七月八号", p: "qī yuè bā hào", tag: "date", answer: { es: "8 de julio", en: "July 8", zh: "7月8日" }, distractors: [{ es: "7 de agosto", en: "August 7", zh: "8月7日" }, { es: "18 de julio", en: "July 18", zh: "7月18日" }, { es: "8 de junio", en: "June 8", zh: "6月8日" }] },

  // Metro, salidas, puertas y teléfono (7)
  { h: "二号线", p: "èr hào xiàn", tag: "place", answer: { es: "Línea 2", en: "Line 2", zh: "2号线" }, distractors: [{ es: "Línea 12", en: "Line 12", zh: "12号线" }, { es: "Salida 2", en: "Exit 2", zh: "2号出口" }, { es: "Línea 4", en: "Line 4", zh: "4号线" }] },
  { h: "三号出口", p: "sān hào chūkǒu", tag: "place", answer: { es: "Salida 3", en: "Exit 3", zh: "3号出口" }, distractors: [{ es: "Línea 3", en: "Line 3", zh: "3号线" }, { es: "Entrada 3", en: "Entrance 3", zh: "3号入口" }, { es: "Puerta 13", en: "Gate 13", zh: "13号门" }] },
  { h: "八楼八零二房间", p: "bā lóu bā líng èr fángjiān", tag: "place", answer: { es: "Piso 8, hab. 802", en: "Floor 8, room 802", zh: "8楼802房" }, distractors: [{ es: "Piso 8, hab. 820", en: "Floor 8, room 820", zh: "8楼820房" }, { es: "Piso 2, hab. 208", en: "Floor 2, room 208", zh: "2楼208房" }, { es: "Piso 6, hab. 602", en: "Floor 6, room 602", zh: "6楼602房" }] },
  { h: "七号检票口", p: "qī hào jiǎnpiàokǒu", tag: "place", answer: { es: "Puerta de embarque 7", en: "Boarding gate 7", zh: "7号检票口" }, distractors: [{ es: "Puerta 17", en: "Gate 17", zh: "17号检票口" }, { es: "Andén 7", en: "Platform 7", zh: "7号站台" }, { es: "Asiento 7", en: "Seat 7", zh: "7号座位" }] },
  { h: "十号线换乘四号线", p: "shí hào xiàn huànchéng sì hào xiàn", tag: "place", answer: { es: "Línea 10 → transbordo Línea 4", en: "Line 10 → transfer to Line 4", zh: "10号线换乘4号线" }, distractors: [{ es: "Línea 4 → transbordo Línea 10", en: "Line 4 → transfer to Line 10", zh: "4号线换乘10号线" }, { es: "Línea 14 directa", en: "Line 14 direct", zh: "14号线直达" }, { es: "Salida 10 y salida 4", en: "Exit 10 and Exit 4", zh: "10号与4号出口" }] },
  { h: "一三八零零一三八零零零", p: "yāo sān bā líng líng yāo sān bā líng líng líng", tag: "place", answer: { es: "138-0013-8000", en: "138-0013-8000", zh: "138-0013-8000" }, distractors: [{ es: "138-0103-8000", en: "138-0103-8000", zh: "138-0103-8000" }, { es: "183-0013-8000", en: "183-0013-8000", zh: "183-0013-8000" }, { es: "138-0013-0800", en: "138-0013-0800", zh: "138-0013-0800" }] },
  { h: "十二车厢五F", p: "shí'èr chēxiāng wǔ F", tag: "place", answer: { es: "Vagón 12, asiento 5F", en: "Car 12, seat 5F", zh: "12车厢5F" }, distractors: [{ es: "Vagón 2, asiento 5F", en: "Car 2, seat 5F", zh: "2车厢5F" }, { es: "Vagón 12, asiento 5A", en: "Car 12, seat 5A", zh: "12车厢5A" }, { es: "Vagón 15, asiento 2F", en: "Car 15, seat 2F", zh: "15车厢2F" }] },
];

export type ToneWord = { h: string; p: string; es: string; en: string; zh: string };
export const CHINA_TONE_PAIRS: ToneWord[][] = [
  [{ h: "妈", p: "mā", es: "mamá", en: "mother", zh: "母亲" }, { h: "麻", p: "má", es: "sésamo / entumecido", en: "hemp / numb", zh: "麻木/芝麻" }, { h: "马", p: "mǎ", es: "caballo", en: "horse", zh: "动物马" }, { h: "骂", p: "mà", es: "regañar", en: "scold", zh: "责骂" }],
  [{ h: "买", p: "mǎi", es: "comprar", en: "to buy", zh: "购买" }, { h: "卖", p: "mài", es: "vender", en: "to sell", zh: "出售" }],
  [{ h: "师", p: "shī", es: "maestro", en: "teacher/master", zh: "老师" }, { h: "十", p: "shí", es: "diez", en: "ten", zh: "数字10" }, { h: "史", p: "shǐ", es: "historia", en: "history", zh: "历史" }, { h: "是", p: "shì", es: "ser", en: "to be", zh: "肯定词" }],
  [{ h: "书", p: "shū", es: "libro", en: "book", zh: "书籍" }, { h: "熟", p: "shú", es: "cocido / familiar", en: "ripe / familiar", zh: "熟悉/煮熟" }, { h: "数", p: "shǔ", es: "contar", en: "to count", zh: "数数" }, { h: "树", p: "shù", es: "árbol", en: "tree", zh: "树木" }],
  [{ h: "八", p: "bā", es: "ocho", en: "eight", zh: "数字8" }, { h: "拔", p: "bá", es: "sacar / arrancar", en: "pull out", zh: "拔起" }, { h: "把", p: "bǎ", es: "partícula / agarrar", en: "hold / particle", zh: "介词把" }, { h: "爸", p: "bà", es: "papá", en: "dad", zh: "父亲" }],
  [{ h: "汤", p: "tāng", es: "sopa", en: "soup", zh: "汤水" }, { h: "糖", p: "táng", es: "azúcar / dulce", en: "sugar / candy", zh: "糖果" }],
  [{ h: "问", p: "wèn", es: "preguntar", en: "to ask", zh: "询问" }, { h: "吻", p: "wěn", es: "besar", en: "to kiss", zh: "亲吻" }],
  [{ h: "一", p: "yī", es: "uno", en: "one", zh: "数字1" }, { h: "姨", p: "yí", es: "tía", en: "aunt", zh: "阿姨" }, { h: "椅", p: "yǐ", es: "silla", en: "chair", zh: "椅子" }, { h: "亿", p: "yì", es: "cien millones", en: "100 million", zh: "数量亿" }],
  [{ h: "轻", p: "qīng", es: "liviano", en: "lightweight", zh: "重量轻" }, { h: "晴", p: "qíng", es: "soleado", en: "sunny", zh: "晴天" }, { h: "请", p: "qǐng", es: "por favor / invitar", en: "please / invite", zh: "礼貌用语" }, { h: "庆", p: "qìng", es: "celebrar", en: "celebrate", zh: "庆祝" }],
  [{ h: "星期", p: "xīngqī", es: "semana", en: "week", zh: "一周" }, { h: "兴趣", p: "xìngqù", es: "interés", en: "interest", zh: "爱好兴趣" }],
  [{ h: "上课", p: "shàngkè", es: "tener clase", en: "attend class", zh: "去教室上课" }, { h: "伤口", p: "shāngkǒu", es: "herida", en: "wound", zh: "受伤处" }],
  [{ h: "睡觉", p: "shuìjiào", es: "dormir", en: "to sleep", zh: "休息睡觉" }, { h: "水饺", p: "shuǐjiǎo", es: "empanadillas hervidas", en: "boiled dumplings", zh: "食物水饺" }],
];

const shuffleLocal = <T,>(arr: T[]): T[] => {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const pickLoc = (l: L, lang: Lang) => (lang === "zh" ? l.zh ?? l.en : l[lang] ?? l.en);

export const buildChinaNumbersDrill = (lang: Lang): Ex[] => {
  const items = shuffleLocal(CHINA_NUMBERS_POOL).slice(0, 10);
  return items.map((item, i): Ex => {
    const opts = shuffleLocal([item.answer, ...item.distractors]);
    const ans = opts.indexOf(item.answer);
    const stem =
      lang === "es"
        ? "Escucha y elige el precio, hora o número exacto"
        : lang === "zh"
          ? "听录音，选择正确的价格、时间或号码"
          : "Listen and pick the exact price, time, or number";
    return {
      t: "mc",
      stem,
      say: {
        text: item.h,
        lang: "zh-CN",
        auto: true,
        hideText: true,
        gender: i % 2 === 0 ? "f" : "m",
      },
      opts: opts.map((o) => ({ label: pickLoc(o, lang) })),
      ans,
      why: `${item.h} · ${item.p} = ${pickLoc(item.answer, lang)}`,
    };
  });
};

export const buildTonePairsDrill = (lang: Lang): Ex[] => {
  const allTargets: { target: ToneWord; group: ToneWord[] }[] = [];
  for (const g of CHINA_TONE_PAIRS) {
    for (const w of g) allTargets.push({ target: w, group: g });
  }
  const chosen = shuffleLocal(allTargets).slice(0, 10);
  return chosen.map(({ target, group }, i): Ex => {
    const stem =
      lang === "es"
        ? "Pares mínimos: escucha el tono exacto"
        : lang === "zh"
          ? "最小对立声调：听音辨字"
          : "Minimal pairs: listen for the exact tone";
    const shuffled = shuffleLocal(group);
    return {
      t: "mc",
      stem,
      say: {
        text: target.h,
        lang: "zh-CN",
        auto: true,
        hideText: true,
        gender: i % 2 === 0 ? "f" : "m",
      },
      opts: shuffled.map((w) => ({
        label: w.h,
        sub: `${w.p} · ${lang === "zh" ? w.zh : lang === "es" ? w.es : w.en}`,
      })),
      ans: shuffled.indexOf(target),
      why: `${target.h} · ${target.p} (${lang === "zh" ? target.zh : lang === "es" ? target.es : target.en})`,
    };
  });
};
