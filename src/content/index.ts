import { getChinaUnits, getChinaWords } from "./china";
import { getHskUnits, getLevelWords, levelLabel } from "./hsk";
import { getToeflUnits } from "./toefl";
import type { Course, LessonDef, Unit } from "./types";

export const COURSES: Course[] = [
  {
    id: "china",
    family: "china",
    title: { es: "China Real", en: "Real China", zh: "实用中国" },
    subtitle: {
      es: "Viaje y vida diaria · HSK 1–2 práctico",
      en: "Travel & daily life · Practical HSK 1–2",
      zh: "出行与日常生活 · 实用 HSK 1–2",
    },
    flag: "🏮",
    wordCount: 0,
  },
  ...[1, 2, 3, 4, 5, 6, 7].map(
    (n): Course => ({
      id: `hsk${n}`,
      family: "hsk",
      level: n,
      title: { en: levelLabel(n), zh: levelLabel(n) },
      subtitle: {
        en: ["Beginner", "Elementary", "Upper elementary", "Intermediate", "Upper intermediate", "Advanced", "Proficient (bands 7–9)"][n - 1],
        es: ["Principiante", "Elemental", "Elemental alto", "Intermedio", "Intermedio alto", "Avanzado", "Dominio (bandas 7–9)"][n - 1],
        zh: ["入门", "初级", "初级进阶", "中级", "中高级", "高级", "精通（7–9 级）"][n - 1],
      },
      flag: "🇨🇳",
      wordCount: 0,
    }),
  ),
  {
    id: "toefl",
    family: "toefl",
    title: { en: "TOEFL iBT", zh: "托福 iBT" },
    subtitle: {
      en: "B1 → >85 (Band 4.5–5.0) · 2026–2027 format",
      es: "B1 → >85 (Banda 4.5–5.0) · formato 2026–2027",
      zh: "B1 → >85（4.5–5.0 分档）· 2026–2027 题型",
    },
    flag: "🇺🇸",
    wordCount: 0,
  },
];

export const getCourse = (id: string) => COURSES.find((c) => c.id === id) ?? COURSES[0];

export const courseWordCount = (c: Course) => {
  if (c.family === "hsk") return getLevelWords(c.level ?? 1).length;
  if (c.family === "china") return getChinaWords().length;
  return getToeflUnits().reduce((acc, u) => acc + u.words.length, 0);
};

export const getUnits = (courseId: string): Unit[] => {
  if (courseId === "toefl") return getToeflUnits();
  if (courseId === "china") return getChinaUnits();
  const level = Number(courseId.replace("hsk", "")) || 1;
  return getHskUnits(level);
};

export type FlatLesson = { unit: Unit; lesson: LessonDef; index: number };

const flatCache: Record<string, FlatLesson[]> = {};

export const flatLessons = (courseId: string): FlatLesson[] => {
  flatCache[courseId] ??= getUnits(courseId).flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson, index: 0 }))).map((x, i) => ({ ...x, index: i }));
  return flatCache[courseId];
};

export const courseOfLesson = (lessonId: string) => lessonId.split("-")[0];

export const findLesson = (lessonId: string): FlatLesson | undefined =>
  flatLessons(courseOfLesson(lessonId)).find((x) => x.lesson.id === lessonId);

export const totalLessons = (courseId: string) => flatLessons(courseId).length;
