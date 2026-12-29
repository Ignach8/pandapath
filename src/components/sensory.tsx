import { useEffect, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { colors } from "@/theme";
import { Panda, type Mood } from "./panda";

export type PandaReact = "idle" | "bounce" | "shake" | "celebrate";

export function AnimatedPanda({
  size = 120,
  mood = "happy",
  react = "idle",
  pulse = 0,
  hat,
}: {
  size?: number;
  mood?: Mood;
  react?: PandaReact;
  pulse?: number;
  hat?: string;
}) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sc = useSharedValue(1);
  const rot = useSharedValue(0);

  useEffect(() => {
    if (react === "bounce") {
      ty.value = withSequence(withSpring(-10, { damping: 9, stiffness: 320 }), withSpring(0, { damping: 10, stiffness: 260 }));
      sc.value = withSequence(withSpring(1.12, { damping: 9, stiffness: 320 }), withSpring(1, { damping: 12, stiffness: 240 }));
    } else if (react === "shake") {
      tx.value = withSequence(
        withTiming(-7, { duration: 45 }),
        withTiming(7, { duration: 55 }),
        withTiming(-5, { duration: 50 }),
        withTiming(4, { duration: 45 }),
        withTiming(0, { duration: 45 }),
      );
      rot.value = withSequence(withTiming(-6, { duration: 60 }), withTiming(6, { duration: 80 }), withTiming(0, { duration: 70 }));
    } else if (react === "celebrate") {
      sc.value = withSequence(withSpring(1.18, { damping: 7, stiffness: 260 }), withSpring(1.0, { damping: 10, stiffness: 220 }));
      ty.value = withSequence(withSpring(-16, { damping: 7, stiffness: 260 }), withSpring(0, { damping: 9, stiffness: 220 }));
      rot.value = withSequence(
        withTiming(-8, { duration: 90 }),
        withTiming(8, { duration: 110 }),
        withTiming(-5, { duration: 90 }),
        withTiming(0, { duration: 90 }),
      );
    }
  }, [react, pulse, tx, ty, sc, rot]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: sc.value },
      { rotate: `${rot.value}deg` },
    ],
  }));

  return (
    <Animated.View style={animStyle}>
      <Panda size={size} mood={mood} hat={hat} />
    </Animated.View>
  );
}

const CONFETTI_COLORS = [colors.bamboo, colors.gold, colors.sky, colors.peach, colors.red, "#9B7EDE"];
const PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 85 + (i % 4) * 38;
  return {
    id: i,
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist - 55,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: i % 3 === 0 ? 11 : 8,
    delay: (i % 5) * 28,
    rot: (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 90),
    round: i % 2 === 0,
  };
});

function Particle({ p, trigger }: { p: (typeof PARTICLES)[number]; trigger: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (trigger <= 0) return;
    progress.value = 0;
    progress.value = withDelay(
      p.delay,
      withTiming(1, { duration: 820, easing: Easing.out(Easing.cubic) }),
    );
  }, [trigger, p.delay, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value === 0 ? 0 : 1 - progress.value,
    transform: [
      { translateX: p.dx * progress.value },
      { translateY: p.dy * progress.value + progress.value * progress.value * 115 },
      { scale: 1 - 0.35 * progress.value },
      { rotate: `${p.rot * progress.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: p.size,
          height: p.round ? p.size : p.size * 0.65,
          borderRadius: p.round ? p.size / 2 : 3,
          backgroundColor: p.color,
        },
        style,
      ]}
    />
  );
}

export function ConfettiBurst({ trigger }: { trigger: number }) {
  if (trigger <= 0) return null;
  return (
    <View pointerEvents="none" style={s.confettiWrap}>
      {PARTICLES.map((p) => (
        <Particle key={p.id} p={p} trigger={trigger} />
      ))}
    </View>
  );
}

export function ComboBadge({ combo }: { combo: number }) {
  const sc = useSharedValue(1);

  useEffect(() => {
    if (combo < 2) return;
    sc.value = withSequence(
      withSpring(1.28, { damping: 7, stiffness: 360 }),
      withSpring(1, { damping: 11, stiffness: 260 }),
    );
  }, [combo, sc]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: sc.value }],
  }));

  if (combo < 2) return null;
  const hot = combo >= 5;
  const legend = combo >= 8;
  const label = legend ? `🌟 ×${combo}` : hot ? `🔥 ×${combo}` : `⚡ ×${combo}`;

  return (
    <Animated.View
      style={[
        s.combo,
        hot && s.comboHot,
        legend && s.comboLegend,
        style,
      ]}
    >
      <Text style={s.comboText}>{label}</Text>
    </Animated.View>
  );
}

export function ShakeBox({
  shakeKey,
  popKey,
  children,
}: {
  shakeKey: number;
  popKey: number;
  children: ReactNode;
}) {
  const tx = useSharedValue(0);
  const sc = useSharedValue(1);

  useEffect(() => {
    if (shakeKey <= 0) return;
    tx.value = withSequence(
      withTiming(-9, { duration: 40 }),
      withTiming(9, { duration: 50 }),
      withTiming(-6, { duration: 45 }),
      withTiming(5, { duration: 45 }),
      withTiming(0, { duration: 45 }),
    );
  }, [shakeKey, tx]);

  useEffect(() => {
    if (popKey <= 0) return;
    sc.value = withSequence(
      withSpring(1.022, { damping: 10, stiffness: 380 }),
      withSpring(1, { damping: 14, stiffness: 260 }),
    );
  }, [popKey, sc]);

  const style = useAnimatedStyle(() => ({
    flex: 1,
    transform: [{ translateX: tx.value }, { scale: sc.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

const s = StyleSheet.create({
  confettiWrap: {
    position: "absolute",
    top: "30%",
    left: "50%",
    width: 0,
    height: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 40,
  },
  combo: {
    backgroundColor: colors.sky,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderBottomWidth: 2,
    borderBottomColor: colors.skyDark,
  },
  comboHot: {
    backgroundColor: colors.peach,
    borderBottomColor: colors.peachDark,
  },
  comboLegend: {
    backgroundColor: colors.gold,
    borderBottomColor: colors.goldDark,
  },
  comboText: {
    color: colors.white,
    fontSize: 12.5,
    fontWeight: "900",
  },
});
