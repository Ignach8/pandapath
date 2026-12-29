import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from "react-native-svg";
import type { L } from "@/content/types";
import { useApp } from "@/store/app-store";

export type Mood = "happy" | "cheer" | "sad" | "think" | "sleep";

export type PandaHat = { id: string; icon: string; label: L };

export const PANDA_HATS: PandaHat[] = [
  { id: "glasses", icon: "😎", label: { es: "Gafas de sol", en: "Sunglasses", zh: "墨镜" } },
  { id: "grad", icon: "🎓", label: { es: "Birrete TOEFL", en: "TOEFL Cap", zh: "学士帽" } },
  { id: "headphones", icon: "🎧", label: { es: "Audífonos Pro", en: "Pro Headphones", zh: "专业耳机" } },
  { id: "lantern", icon: "🏮", label: { es: "Farolito de China", en: "China Lantern", zh: "红灯笼" } },
  { id: "crown", icon: "👑", label: { es: "Corona Banda 5+", en: "Band 5+ Crown", zh: "高分皇冠" } },
  { id: "scarf", icon: "🧣", label: { es: "Bufanda de invierno", en: "Winter Scarf", zh: "暖心围巾" } },
];

type Props = { size?: number; mood?: Mood; hat?: string };

const INK = "#1F2A2E";

/** Bambú, la mascota original de PandaPath, con accesorios desbloqueables del Cofre de Bambú. */
export function Panda({ size = 120, mood = "happy", hat }: Props) {
  const storeHat = useApp((s) => s.equippedHat);
  const activeHat = hat !== undefined ? hat : storeHat ?? "";
  const eyeOpen = mood !== "sleep";

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {/* cuerpo */}
      <Ellipse cx={100} cy={160} rx={50} ry={34} fill="#fff" stroke={INK} strokeWidth={0} />
      <Ellipse cx={58} cy={168} rx={18} ry={14} fill={INK} />
      <Ellipse cx={142} cy={168} rx={18} ry={14} fill={INK} />
      {mood === "cheer" && (
        <G>
          <Ellipse cx={46} cy={118} rx={13} ry={24} fill={INK} rotation={-25} origin="46,118" />
          <Ellipse cx={154} cy={118} rx={13} ry={24} fill={INK} rotation={25} origin="154,118" />
        </G>
      )}
      {/* orejas */}
      <Circle cx={52} cy={48} r={22} fill={INK} />
      <Circle cx={148} cy={48} r={22} fill={INK} />
      {/* cabeza */}
      <Ellipse cx={100} cy={92} rx={68} ry={58} fill="#fff" />
      {/* manchas */}
      <Ellipse cx={70} cy={88} rx={19} ry={25} fill={INK} rotation={18} origin="70,88" />
      <Ellipse cx={130} cy={88} rx={19} ry={25} fill={INK} rotation={-18} origin="130,88" />
      {/* ojos */}
      {eyeOpen ? (
        <G>
          <Circle cx={72} cy={86} r={7} fill="#fff" />
          <Circle cx={128} cy={86} r={7} fill="#fff" />
          <Circle cx={mood === "think" ? 75 : 73} cy={mood === "think" ? 83 : 87} r={3.2} fill={INK} />
          <Circle cx={mood === "think" ? 131 : 127} cy={mood === "think" ? 83 : 87} r={3.2} fill={INK} />
        </G>
      ) : (
        <G>
          <Path d="M62 88 q10 8 20 0" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d="M118 88 q10 8 20 0" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </G>
      )}
      {/* nariz y boca */}
      <Ellipse cx={100} cy={106} rx={9} ry={6.5} fill={INK} />
      {mood === "sad" ? (
        <Path d="M88 124 q12 -10 24 0" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      ) : mood === "cheer" ? (
        <Path d="M86 114 q14 22 28 0 z" fill="#FF8A8A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      ) : (
        <Path d="M88 116 q12 10 24 0" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      )}
      {mood === "sad" && <Path d="M58 104 q-3 10 0 16 q4 -6 0 -16" fill="#7CC6F2" />}
      {/* bambú */}
      <Rect x={92} y={140} width={16} height={46} rx={5} fill="#2FA37A" />
      <Rect x={92} y={156} width={16} height={4} fill="#1F7A5A" />
      <Path d="M108 146 q22 -8 30 -26 q-24 2 -30 26z" fill="#4CC594" />

      {/* accesorios desbloqueables */}
      {activeHat === "scarf" && (
        <G>
          <Path d="M56 138 q44 16 88 0 q4 12 -4 16 q-40 14 -80 0 q-8 -4 -4 -16z" fill="#EF5350" stroke="#C73B38" strokeWidth={2.5} />
          <Rect x={118} y={147} width={16} height={32} rx={6} fill="#EF5350" stroke="#C73B38" strokeWidth={2.5} />
          <Line x1={120} y1={168} x2={132} y2={168} stroke="#FFC043" strokeWidth={3.5} />
        </G>
      )}
      {activeHat === "glasses" && (
        <G>
          <Rect x={49} y={76} width={44} height={22} rx={9} fill="#111827" stroke="#FFC043" strokeWidth={2.5} />
          <Rect x={107} y={76} width={44} height={22} rx={9} fill="#111827" stroke="#FFC043" strokeWidth={2.5} />
          <Line x1={93} y1={85} x2={107} y2={85} stroke="#FFC043" strokeWidth={3.5} />
          <Line x1={57} y1={81} x2={68} y2={81} stroke="rgba(255,255,255,0.5)" strokeWidth={2.5} strokeLinecap="round" />
          <Line x1={115} y1={81} x2={126} y2={81} stroke="rgba(255,255,255,0.5)" strokeWidth={2.5} strokeLinecap="round" />
        </G>
      )}
      {activeHat === "headphones" && (
        <G>
          <Path d="M36 86 C36 22 164 22 164 86" fill="none" stroke="#4FB3E8" strokeWidth={10} strokeLinecap="round" />
          <Rect x={24} y={74} width={22} height={38} rx={10} fill="#2B8CC0" stroke="#fff" strokeWidth={2.5} />
          <Rect x={154} y={74} width={22} height={38} rx={10} fill="#2B8CC0" stroke="#fff" strokeWidth={2.5} />
        </G>
      )}
      {activeHat === "grad" && (
        <G>
          <Rect x={70} y={28} width={60} height={18} rx={5} fill="#1F2A2E" />
          <Polygon points="100,10 156,28 100,44 44,28" fill="#2B3A42" stroke="#1F2A2E" strokeWidth={2} />
          <Line x1={144} y1={31} x2={148} y2={58} stroke="#FFC043" strokeWidth={3.5} strokeLinecap="round" />
          <Circle cx={148} cy={60} r={4.5} fill="#FFC043" />
        </G>
      )}
      {activeHat === "crown" && (
        <G>
          <Polygon points="68,42 74,16 90,30 100,10 110,30 126,16 132,42" fill="#FFC043" stroke="#D99A12" strokeWidth={2.5} strokeLinejoin="round" />
          <Circle cx={100} cy={34} r={4} fill="#EF5350" />
          <Circle cx={82} cy={35} r={2.8} fill="#4FB3E8" />
          <Circle cx={118} cy={35} r={2.8} fill="#4FB3E8" />
        </G>
      )}
      {activeHat === "lantern" && (
        <G>
          <Line x1={164} y1={42} x2={164} y2={62} stroke="#D99A12" strokeWidth={3} />
          <Ellipse cx={164} cy={80} rx={16} ry={20} fill="#EF5350" stroke="#C73B38" strokeWidth={2} />
          <Rect x={156} y={59} width={16} height={5} rx={2} fill="#FFC043" />
          <Rect x={156} y={97} width={16} height={5} rx={2} fill="#FFC043" />
          <Line x1={164} y1={102} x2={164} y2={116} stroke="#FFC043" strokeWidth={3} strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
}
