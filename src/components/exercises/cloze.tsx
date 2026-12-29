import { Fragment, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { Ex } from "@/content/types";
import { useT } from "@/i18n";
import { normEn } from "@/lib/pinyin";
import { colors } from "@/theme";
import { Tr, TrFold } from "../tr-text";
import type { ExProps } from "./types";

type CL = Extract<Ex, { t: "cloze" }>;

/**
 * Ejercicio real TOEFL 2026–2027 "Complete the Words" en párrafo completo.
 * Muestra la primera oración intacta y múltiples huecos con el prefijo dado.
 */
export function Cloze({ ex, locked, bind, examMode }: ExProps<CL>) {
  const { ti, t } = useT();
  const blanks = useMemo(
    () =>
      ex.segments
        .map((seg, segIdx) => (typeof seg === "string" ? null : { segIdx, prefix: seg.prefix, ans: seg.ans }))
        .filter((x): x is { segIdx: number; prefix: string; ans: string } => x !== null),
    [ex],
  );

  const [vals, setVals] = useState<string[]>(() => blanks.map(() => ""));
  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);

  const fullParagraph = useMemo(
    () => ex.segments.map((seg) => (typeof seg === "string" ? seg : seg.prefix + seg.ans)).join(""),
    [ex],
  );

  useEffect(() => {
    const allFilled = blanks.length > 0 && vals.every((v) => v.trim().length > 0);
    bind(
      allFilled
        ? () => {
            let right = 0;
            blanks.forEach((b, i) => {
              if (normEn(vals[i] ?? "") === normEn(b.ans)) right += 1;
            });
            const score = blanks.length ? right / blanks.length : 1;
            return {
              ok: score >= 0.7,
              score,
              correct: fullParagraph,
              note: `${right}/${blanks.length}${ex.why ? ` · ${ex.why}` : ""}`,
            };
          }
        : null,
    );
  }, [vals, blanks, fullParagraph, ex.why, bind]);

  let blankCursor = 0;

  return (
    <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <Text style={s.prompt}>{ti(ex.stem)}</Text>
      {!examMode ? <Tr en={ex.stem} /> : null}
      <View style={s.card}>
        {ex.title ? <Text style={s.title}>{ex.title}</Text> : null}
        <View style={s.para}>
          {ex.segments.map((seg, idx) => {
            if (typeof seg === "string") {
              return (
                <Text key={`t-${idx}`} style={s.txt}>
                  {seg}
                </Text>
              );
            }
            const bi = blankCursor++;
            const val = vals[bi] ?? "";
            const isRight = locked && normEn(val) === normEn(seg.ans);
            const isWrong = locked && !isRight;
            const widthPx = Math.max(46, seg.ans.length * 12 + 16);
            return (
              <Fragment key={`b-${idx}`}>
                <View style={s.blankWrap}>
                  <Text style={s.prefix}>{seg.prefix}</Text>
                  <TextInput
                    ref={(el) => {
                      inputRefs.current[bi] = el;
                    }}
                    value={val}
                    editable={!locked}
                    onChangeText={(next) =>
                      setVals((prev) => {
                        const copy = [...prev];
                        copy[bi] = next.replace(/\s+/g, "");
                        return copy;
                      })
                    }
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={seg.ans.length + 3}
                    returnKeyType={bi < blanks.length - 1 ? "next" : "done"}
                    onSubmitEditing={() => {
                      if (bi < blanks.length - 1) inputRefs.current[bi + 1]?.focus();
                    }}
                    placeholder={"_".repeat(Math.min(seg.ans.length, 6))}
                    placeholderTextColor={colors.lockedDark}
                    accessibilityLabel={`${seg.prefix} (${seg.ans.length})`}
                    style={[
                      s.input,
                      { width: widthPx },
                      isRight && s.inputOk,
                      isWrong && s.inputBad,
                    ]}
                  />
                  {isWrong ? <Text style={s.fix}>({seg.ans})</Text> : null}
                </View>
              </Fragment>
            );
          })}
        </View>
        <Text style={s.counter}>
          {vals.filter((v) => v.trim().length > 0).length} / {blanks.length} {t("cloze_filled")}
        </Text>
        {(!examMode || locked) ? <TrFold en={fullParagraph} /> : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 14, paddingBottom: 28 },
  prompt: { fontSize: 19, fontWeight: "800", color: colors.ink },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    padding: 16,
    gap: 12,
  },
  title: {
    fontWeight: "900",
    color: colors.skyDark,
    fontSize: 12.5,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  para: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    rowGap: 6,
  },
  txt: {
    fontSize: 16,
    lineHeight: 26,
    color: colors.ink,
  },
  blankWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 1,
  },
  prefix: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.ink,
  },
  input: {
    fontSize: 15.5,
    fontWeight: "800",
    color: colors.skyDark,
    borderBottomWidth: 2.5,
    borderBottomColor: colors.sky,
    backgroundColor: colors.skySoft,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1,
    textAlign: "left",
  },
  inputOk: {
    color: colors.bambooDark,
    borderBottomColor: colors.bamboo,
    backgroundColor: colors.bambooSoft,
  },
  inputBad: {
    color: colors.redDark,
    borderBottomColor: colors.red,
    backgroundColor: colors.redSoft,
  },
  fix: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.bambooDark,
    marginLeft: 3,
  },
  counter: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.inkSoft,
  },
});
