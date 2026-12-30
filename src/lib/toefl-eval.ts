import { AWL_ALL_FORMS } from "@/content/toefl-awl";
import type { ExamLevel, ExamSection, L } from "@/content/types";

export const PACING_TARGETS_SEC: Record<ExamSection, number> = {
  reading: 55,
  listening: 40,
  writing: 180,
  speaking: 45,
};

/** Redondea al medio punto (0.5) oficial de la escala TOEFL 2026–2027 (1.0–6.0). */
export const roundHalf = (n: number): number => {
  const clamped = Math.max(1.0, Math.min(6.0, n));
  return Math.round(clamped * 2) / 2;
};

/**
 * Estima la banda 1.0–6.0 ajustada por dificultad del simulacro:
 * - B1: 1.5 + pct * 3.0 (tope 4.5)
 * - B2: 2.0 + pct * 3.5 (tope 5.5 — ideal para medir meta >85 / Banda 4.5+)
 * - C1: 2.5 + pct * 3.5 (tope 6.0)
 * - Adaptive: upper hasta 6.0; lower con techo ETS 4.0 (~79 pts)
 */
export const estimateBand = (pct: number, level: ExamLevel | "adaptive"): number => {
  const p = Math.max(0, Math.min(1, pct));
  if (level === "b1") return roundHalf(1.5 + p * 3.0);
  if (level === "c1") return roundHalf(2.5 + p * 3.5);
  if (level === "adaptive") return roundHalf(2.0 + p * 4.0);
  return roundHalf(2.0 + p * 3.5);
};

const BAND_TABLE: [number, number][] = [
  [1.0, 18],
  [1.5, 28],
  [2.0, 38],
  [2.5, 48],
  [3.0, 58],
  [3.5, 68],
  [4.0, 79],
  [4.5, 90],
  [5.0, 100],
  [5.5, 110],
  [6.0, 118],
];

/** Concordancia oficial ETS 2026–2028 entre banda 1–6 y puntaje comparable 0–120. */
export const bandToScore120 = (band: number): number => {
  const b = Math.max(1.0, Math.min(6.0, band));
  for (let i = 0; i < BAND_TABLE.length - 1; i++) {
    const [b0, s0] = BAND_TABLE[i];
    const [b1, s1] = BAND_TABLE[i + 1];
    if (b >= b0 && b <= b1) {
      const t = (b - b0) / (b1 - b0);
      return Math.round(s0 + t * (s1 - s0));
    }
  }
  return b <= 1.0 ? 18 : 118;
};

export type MockScoreSummary = {
  band: number;
  score120: number;
  sections: Partial<Record<ExamSection, { pct: number; band: number }>>;
  routing?: Partial<Record<"reading" | "listening", "upper" | "lower">>;
  pacing?: Partial<Record<ExamSection, { avgSec: number; targetSec: number }>>;
};

export const computeMockScore = (
  sectionScores: Partial<Record<ExamSection, number[]>>,
  level: ExamLevel | "adaptive",
  opts?: {
    routing?: Partial<Record<"reading" | "listening", "upper" | "lower">>;
    pacing?: Partial<Record<ExamSection, number[]>>;
  },
): MockScoreSummary => {
  const sections: Partial<Record<ExamSection, { pct: number; band: number }>> = {};
  const pacing: Partial<Record<ExamSection, { avgSec: number; targetSec: number }>> = {};
  const bands: number[] = [];

  for (const sec of ["reading", "listening", "speaking", "writing"] as ExamSection[]) {
    const arr = sectionScores[sec];
    if (arr && arr.length) {
      const pct = arr.reduce((a, b) => a + b, 0) / arr.length;
      let b: number;
      if (level === "adaptive" && (sec === "reading" || sec === "listening")) {
        const route = opts?.routing?.[sec];
        if (route === "upper") b = roundHalf(3.0 + pct * 3.0);
        else if (route === "lower") b = Math.min(4.0, roundHalf(1.5 + pct * 2.5));
        else b = estimateBand(pct, level);
      } else {
        b = estimateBand(pct, level);
      }
      sections[sec] = { pct, band: b };
      bands.push(b);
    }

    const times = opts?.pacing?.[sec];
    if (times && times.length) {
      const avgSec = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      pacing[sec] = { avgSec, targetSec: PACING_TARGETS_SEC[sec] };
    }
  }

  if (!bands.length) {
    const fallback = estimateBand(0, level);
    return { band: fallback, score120: bandToScore120(fallback), sections, routing: opts?.routing, pacing };
  }
  const avg = bands.reduce((a, b) => a + b, 0) / bands.length;
  const band = roundHalf(avg);
  return { band, score120: bandToScore120(band), sections, routing: opts?.routing, pacing };
};

export type SpanishTrap = {
  id: string;
  re: RegExp;
  tip: L;
};

const SPANISH_TRAPS: SpanishTrap[] = [
  {
    id: "people_sg",
    re: /\bpeople\s+(is|was|has)\b/i,
    tip: {
      es: "«People» siempre es plural en inglés: usa «people are / were / have».",
      en: '"People" is plural in English: use "people are / were / have".',
      zh: "people 是复数名词，需搭配 are / were / have。",
    },
  },
  {
    id: "uncountable",
    re: /\b(informations|advices|researches|equipments|homeworks|knowledges)\b/i,
    tip: {
      es: "Sustantivo incontable: no lleva «-s» (information, advice, research, equipment, homework, knowledge).",
      en: "Uncountable noun: drop the final -s (information, advice, research, equipment, homework, knowledge).",
      zh: "不可数名词不要加 -s（information, advice, research, equipment 等）。",
    },
  },
  {
    id: "depend_of",
    re: /\bdepend(?:s|ed|ing)?\s+of\b/i,
    tip: {
      es: "Se dice «depend on», nunca «depend of».",
      en: 'Use "depend on", never "depend of".',
      zh: "固定搭配是 depend on，不是 depend of。",
    },
  },
  {
    id: "explain_me",
    re: /\bexplain(?:s|ed)?\s+(me|him|her|us|them)\b/i,
    tip: {
      es: "Usa «to» con explain: «explain this to me» (no «explain me»).",
      en: 'Use "to" after explain: "explain this to me".',
      zh: "explain 后接人需加 to：explain this to me。",
    },
  },
  {
    id: "make_question",
    re: /\bmake(?:s|ing)?\s+a\s+question\b/i,
    tip: {
      es: "En inglés se dice «ask a question», no «make a question».",
      en: 'Use "ask a question", not "make a question".',
      zh: "“提问”说 ask a question，不说 make a question。",
    },
  },
  {
    id: "do_mistake",
    re: /\bdo(?:es|ing|id)?\s+(?:a|an|the|many|some)?\s*(mistake|mistakes|decision|decisions|effort|efforts)\b/i,
    tip: {
      es: "Colocación correcta: «make a mistake / decision / effort» (con make, no do).",
      en: 'Use "make" (not "do") with mistake, decision, or effort.',
      zh: "搭配应使用 make：make a mistake / decision / effort。",
    },
  },
  {
    id: "in_other_hand",
    re: /\bin\s+the\s+other\s+hand\b/i,
    tip: {
      es: "Se dice «on the other hand», no «in the other hand».",
      en: 'Use "on the other hand", not "in the other hand".',
      zh: "正确表达是 on the other hand，不是 in the other hand。",
    },
  },
  {
    id: "have_years",
    re: /\b(?:have|has|had)\s+\d{1,2}\s+years?\b/i,
    tip: {
      es: "Para la edad usa el verbo «to be»: «I am 22 years old» (no «I have 22 years»).",
      en: 'Use "to be" for age: "I am 22 years old".',
      zh: "表达年龄用 be 动词：I am 22 years old。",
    },
  },
  {
    id: "missing_it",
    re: /(?:^|[.!?]\s+)is\s+(important|necessary|better|true|clear|hard|easy|possible)\b/i,
    tip: {
      es: "En inglés siempre falta sujeto explícito: «It is important / necessary / clear…».",
      en: 'Include the dummy subject "it": "It is important / necessary / clear…".',
      zh: "英语句首不能省略形式主语 It：It is important / necessary…",
    },
  },
  {
    id: "double_comp",
    re: /\bmore\s+(better|easier|faster|harder|worse|bigger|cheaper)\b/i,
    tip: {
      es: "Evita doble comparativo: usa solo «better / easier / faster / worse…» sin «more».",
      en: 'Avoid double comparatives: drop "more" before better/easier/faster/worse.',
      zh: "不要双重比较：直接用 better / easier / faster，不要加 more。",
    },
  },
  {
    id: "discuss_about",
    re: /\bdiscuss(?:es|ed|ing)?\s+about\b/i,
    tip: {
      es: "«Discuss» ya incluye «sobre»: usa «discuss the topic», sin «about».",
      en: '"Discuss" does not take "about": say "discuss the topic".',
      zh: "discuss 是及物动词，直接接宾语，不要加 about。",
    },
  },
  {
    id: "modal_to",
    re: /\b(can|could|should|must|will|would)\s+to\s+[a-z]+\b/i,
    tip: {
      es: "Los verbos modales van sin «to»: «can help / should study / must submit».",
      en: 'Modal verbs take a bare infinitive (no "to"): "can help / should study".',
      zh: "情态动词后直接接动词原形，不要加 to。",
    },
  },
  {
    id: "for_inf",
    re: /\bfor\s+(improve|learn|study|reduce|help|make|avoid|get)\b/i,
    tip: {
      es: "Para expresar propósito usa «to + verbo» («to improve») o «for + -ing» («for improving»).",
      en: 'For purpose use "to + verb" ("to improve") or "for + -ing" ("for improving").',
      zh: "表目的时用 to do（to improve）或 for doing（for improving）。",
    },
  },
  {
    id: "actually_ff",
    re: /\bactually\b/i,
    tip: {
      es: "Ojo con el falso amigo: «actually» significa «en realidad», no «actualmente» (= currently).",
      en: 'Check usage: "actually" means "in fact", not "currently".',
      zh: "注意：actually 意为“实际上”，并非“目前”（currently）。",
    },
  },
  {
    id: "make_research",
    re: /\bmake(?:s|ing)?\s+(?:a\s+)?research\b/i,
    tip: {
      es: "Se dice «do research» o «conduct research», nunca «make research».",
      en: 'Use "do/conduct research", not "make research".',
      zh: "搭配应使用 do/conduct research，不说 make research。",
    },
  },
  {
    id: "according_with",
    re: /\baccording\s+with\b/i,
    tip: {
      es: "Se dice «according to», nunca «according with».",
      en: 'Use "according to", never "according with".',
      zh: "固定短语是 according to，不是 according with。",
    },
  },
  {
    id: "the_most_of",
    re: /\bthe\s+most\s+of\b/i,
    tip: {
      es: "Di «most of the students» o «most students», sin «the» antes de «most of».",
      en: 'Say "most of the…" or "most + noun", without "the" before "most of".',
      zh: "表达“大多数”用 most of the… 或 most + 名词，不要加 the。",
    },
  },
  {
    id: "am_agree",
    re: /\b(?:am|is|are|was|were)\s+agree\b/i,
    tip: {
      es: "«Agree» es verbo, no adjetivo: di «I agree», nunca «I am agree».",
      en: '"Agree" is a verb, not an adjective: say "I agree".',
      zh: "agree 是动词，直接说 I agree，不要加 be 动词。",
    },
  },
  {
    id: "recommend_me_to",
    re: /\brecommend(?:s|ed)?\s+(me|him|her|us|them)\s+to\b/i,
    tip: {
      es: "Usa «recommend that I + verbo» o «recommend + -ing» (no «recommend me to»).",
      en: 'Use "recommend that someone do" or "recommend doing".',
      zh: "recommend 后接 that 从句或动名词，不说 recommend me to。",
    },
  },
  {
    id: "have_feeling",
    re: /\b(?:have|has)\s+reason\b/i,
    tip: {
      es: "No traduzcas literal «tener razón»: en inglés se dice «be right» («You are right»).",
      en: 'Say "be right" instead of "have reason".',
      zh: "表达“有道理/说得对”用 be right，不用 have reason。",
    },
  },
];

const CONNECTORS = [
  "however",
  "although",
  "furthermore",
  "moreover",
  "therefore",
  "consequently",
  "nevertheless",
  "for example",
  "for instance",
  "in contrast",
  "whereas",
  "on the other hand",
  "as a result",
  "despite",
  "while",
  "in addition",
  "overall",
  "specifically",
  "first",
  "second",
  "finally",
];

const SUBORDINATE_RE =
  /\b(although|even though|whereas|while|because|since|unless|provided that|despite|in spite of|not only|which|who|whose)\b/gi;
const FILLER_RE = /\b(um|uh|er|you know|very good|very bad|a lot of things|good things|bad things|stuff)\b/gi;

export type ResponseEval = {
  wordCount: number;
  sentenceCount: number;
  avgSentenceLen: number;
  wpm: number | null;
  lexicalDiversity: number;
  connectorsFound: string[];
  subordinateCount: number;
  awlHits: number;
  fillersFound: string[];
  checksPassed: number;
  checksTotal: number;
  checkResults: { label: string; ok: boolean }[];
  traps: { id: string; match: string; tip: L }[];
  normalizedScore: number;
  estimatedBand: number;
  strengths: L[];
  improvements: L[];
};

export const evaluateResponse = (
  text: string,
  opts: {
    kind: "email" | "discussion" | "interview";
    minWords: number;
    checks: { label: string; re: string }[];
    elapsedSec?: number;
  },
): ResponseEval => {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = clean
    ? clean
        .split(/[.!?]+/)
        .map((x) => x.trim())
        .filter((x) => x.length > 0)
    : [];
  const sentenceCount = Math.max(wordCount > 0 ? 1 : 0, sentences.length);
  const avgSentenceLen = sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;

  const wpm = opts.elapsedSec && opts.elapsedSec >= 5 && wordCount >= 5 ? Math.round((wordCount / opts.elapsedSec) * 60) : null;

  const contentWords = words.map((w) => w.toLowerCase().replace(/[^a-z']/g, "")).filter((w) => w.length >= 4);
  const uniqueContent = new Set(contentWords);
  const lexicalDiversity = contentWords.length > 0 ? uniqueContent.size / contentWords.length : 0;

  const lower = clean.toLowerCase();
  const connectorsFound = CONNECTORS.filter((c) => new RegExp(`\\b${c}\\b`, "i").test(lower));

  const subMatches = clean.match(SUBORDINATE_RE) ?? [];
  const condMatch = /\bif\b[^.!?]{2,60}\b(would|could|might)\b/i.test(clean) ? 1 : 0;
  const subordinateCount = subMatches.length + condMatch;

  const awlUnique = new Set<string>();
  for (const w of uniqueContent) {
    if (AWL_ALL_FORMS.has(w)) awlUnique.add(w);
  }
  const awlHits = awlUnique.size;

  const fillersFound = Array.from(new Set((clean.match(FILLER_RE) ?? []).map((f) => f.toLowerCase())));

  const checkResults = opts.checks.map((c) => ({ label: c.label, ok: new RegExp(c.re, "im").test(clean) }));
  const checksPassed = checkResults.filter((c) => c.ok).length;
  const checksTotal = checkResults.length;

  const traps: { id: string; match: string; tip: L }[] = [];
  for (const trap of SPANISH_TRAPS) {
    const m = clean.match(trap.re);
    if (m) traps.push({ id: trap.id, match: m[0].trim(), tip: trap.tip });
  }
  const hardTraps = traps.filter((t) => t.id !== "actually_ff").length;

  // Ponderación rúbrica TOEFL 2026: extensión + checklist + conectores + léxico + complejidad + AWL - penalizaciones
  const lenRatio = Math.min(1, wordCount / Math.max(1, opts.minWords));
  const checkRatio = checksTotal > 0 ? checksPassed / checksTotal : 1;
  const connRatio = Math.min(1, connectorsFound.length / (opts.kind === "interview" ? 2 : 3));
  const lexRatio = Math.min(1, lexicalDiversity / 0.72);
  const complexRatio = Math.min(1, subordinateCount / (opts.kind === "interview" ? 2 : 3));
  const awlRatio = Math.min(1, awlHits / (opts.kind === "interview" ? 2 : 4));
  const trapPenalty = Math.min(0.28, hardTraps * 0.08);
  const fillerPenalty = Math.min(0.12, fillersFound.length * 0.03);

  const raw = Math.max(
    0.05,
    Math.min(
      1,
      lenRatio * 0.25 +
        checkRatio * 0.33 +
        connRatio * 0.14 +
        lexRatio * 0.10 +
        complexRatio * 0.10 +
        awlRatio * 0.08 -
        trapPenalty -
        fillerPenalty,
    ),
  );
  const estimatedBand = roundHalf(1.5 + raw * 4.5);

  const strengths: L[] = [];
  const improvements: L[] = [];

  if (wordCount >= opts.minWords) {
    strengths.push({
      es: `Cumpliste la extensión mínima (${wordCount} palabras).`,
      en: `You met the target length (${wordCount} words).`,
      zh: `达到了目标字数（${wordCount} 词）。`,
    });
  } else {
    improvements.push({
      es: `Agrega ~${opts.minWords - wordCount} palabras más con un ejemplo concreto.`,
      en: `Add about ${opts.minWords - wordCount} more words with a concrete example.`,
      zh: `建议补充约 ${opts.minWords - wordCount} 词及具体例子。`,
    });
  }

  if (connectorsFound.length >= 2) {
    strengths.push({
      es: `Buen uso de conectores (${connectorsFound.slice(0, 4).join(", ")}).`,
      en: `Good discourse connectors (${connectorsFound.slice(0, 4).join(", ")}).`,
      zh: `连接词运用自然（${connectorsFound.slice(0, 4).join(", ")}）。`,
    });
  } else {
    improvements.push({
      es: "Usa al menos 2 conectores académicos (however, for example, therefore, although).",
      en: "Use at least 2 academic connectors (however, for example, therefore, although).",
      zh: "请至少使用 2 个学术连接词（however, for example, therefore, although）。",
    });
  }

  if (subordinateCount >= 2) {
    strengths.push({
      es: `Buena complejidad sintáctica (${subordinateCount} cláusulas subordinadas).`,
      en: `Strong syntactic complexity (${subordinateCount} subordinate clauses).`,
      zh: `句式复杂度良好（${subordinateCount} 处从句/复杂结构）。`,
    });
  } else if (wordCount >= 20) {
    improvements.push({
      es: "Agrega al menos 2 subordinadas (although, whereas, which, because) para subir a Banda 4.5+.",
      en: "Include at least 2 subordinate clauses (although, whereas, which, because) for Band 4.5+.",
      zh: "建议加入 2 处从句（although, whereas, which, because）以冲刺 4.5+ 分档。",
    });
  }

  if (awlHits >= 2) {
    strengths.push({
      es: `Vocabulario académico AWL detectado (${awlHits} términos).`,
      en: `Academic AWL vocabulary detected (${awlHits} terms).`,
      zh: `检测到学术高频词 AWL（${awlHits} 个）。`,
    });
  } else if (wordCount >= 25) {
    improvements.push({
      es: "Incluye 2–3 palabras académicas (significant, evidence, mitigate, alternative, evaluate).",
      en: "Weave in 2–3 AWL terms (significant, evidence, mitigate, alternative, evaluate).",
      zh: "建议融入 2–3 个学术词汇（significant, evidence, mitigate 等）。",
    });
  }

  if (lexicalDiversity >= 0.65 && wordCount >= 20) {
    strengths.push({
      es: `Buena variedad de vocabulario (${Math.round(lexicalDiversity * 100)}%).`,
      en: `Strong lexical variety (${Math.round(lexicalDiversity * 100)}%).`,
      zh: `词汇多样性良好（${Math.round(lexicalDiversity * 100)}%）。`,
    });
  } else if (wordCount >= 20) {
    improvements.push({
      es: "Evita repetir la misma palabra: usa sinónimos o paráfrasis.",
      en: "Avoid repeating the same words: use synonyms or paraphrasing.",
      zh: "注意避免重复用词，多使用同义替换。",
    });
  }

  if (fillersFound.length > 0) {
    improvements.push({
      es: `Evita muletillas o expresiones vagas: ${fillersFound.join(", ")}.`,
      en: `Replace vague/filler phrases: ${fillersFound.join(", ")}.`,
      zh: `建议替换口语填充词/泛词：${fillersFound.join(", ")}。`,
    });
  }

  if (hardTraps === 0 && wordCount >= 15) {
    strengths.push({
      es: "Sin errores típicos de hispanohablante B1 detectados.",
      en: "No common B1 Spanish-transfer errors detected.",
      zh: "未检测到常见 B1 语法迁移错误。",
    });
  } else if (hardTraps > 0) {
    improvements.push({
      es: `Revisa ${hardTraps} alerta(s) gramatical(es) marcada(s) abajo.`,
      en: `Review the ${hardTraps} grammar alert(s) highlighted below.`,
      zh: `请查看下方标出的 ${hardTraps} 处语法提醒。`,
    });
  }

  return {
    wordCount,
    sentenceCount,
    avgSentenceLen,
    wpm,
    lexicalDiversity,
    connectorsFound,
    subordinateCount,
    awlHits,
    fillersFound,
    checksPassed,
    checksTotal,
    checkResults,
    traps,
    normalizedScore: raw,
    estimatedBand,
    strengths,
    improvements,
  };
};
