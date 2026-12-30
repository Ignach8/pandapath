#!/usr/bin/env node
/**
 * Exporta todos los trabajos de síntesis neural offline (TOEFL, China Real, HSK 1 y demos)
 * a scripts/tts-jobs.json para que scripts/generate-tts.py genere los MP3 y audio-map.ts.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();

function loadTs(filePath) {
  const abs = path.resolve(filePath);
  const src = fs.readFileSync(abs, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const mod = { exports: {} };
  new Function("exports", "require", "module", outputText)(
    mod.exports,
    (id) => {
      if (id.startsWith(".")) {
        const base = path.resolve(path.dirname(abs), id);
        if (fs.existsSync(base + ".ts")) return loadTs(base + ".ts");
        if (fs.existsSync(base + ".json")) return JSON.parse(fs.readFileSync(base + ".json", "utf8"));
      }
      return {};
    },
    mod,
  );
  return mod.exports;
}

const norm = (text, lang) =>
  lang === "zh" ? String(text).replace(/\s+/g, "").trim() : String(text).replace(/\s+/g, " ").trim();

const ZH_F = ["zh-CN-XiaoxiaoNeural", "zh-CN-XiaoyiNeural"];
const ZH_M = ["zh-CN-YunxiNeural", "zh-CN-YunyangNeural", "zh-CN-YunjianNeural"];
const EN_F_US = ["en-US-AvaMultilingualNeural", "en-US-EmmaMultilingualNeural"];
const EN_M_US = ["en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural"];
const EN_F_GB = "en-GB-HollieNeural";
const EN_M_GB = "en-GB-OliverNeural";
const EN_F_AU = "en-AU-NatashaNeural";
const EN_M_AU = "en-AU-WilliamMultilingualNeural";
const EN_F_CA = "en-CA-ClaraNeural";
const EN_M_CA = "en-CA-LiamNeural";

const pickEnVoice = (gender, accent = "us", idx = 0) => {
  if (accent === "gb") return gender === "f" ? EN_F_GB : EN_M_GB;
  if (accent === "au") return gender === "f" ? EN_F_AU : EN_M_AU;
  if (accent === "ca") return gender === "f" ? EN_F_CA : EN_M_CA;
  const pool = gender === "f" ? EN_F_US : EN_M_US;
  return pool[Math.abs(idx) % pool.length];
};

const pickZhVoice = (gender, idx = 0) => {
  const pool = gender === "f" ? ZH_F : ZH_M;
  return pool[Math.abs(idx) % pool.length];
};

const jobs = [];
const seenKeys = new Set();

function addJob(key, lang, voice, gender, text, accent = undefined, force = false) {
  const clean = norm(text, lang);
  if (!clean) return;
  if (!force && seenKeys.has(key)) return;
  seenKeys.add(key);
  const entry = { key, lang, voice, gender, text: clean };
  if (accent) entry.accent = accent;
  jobs.push(entry);
}

function addEn(text, gender, accent = "us", idx = 0) {
  const clean = norm(text, "en");
  if (!clean) return;
  const voice = pickEnVoice(gender, accent, idx);
  if (accent && accent !== "us") {
    addJob(`en|${gender}|${accent}|${clean}`, "en", voice, gender, clean, accent);
  }
  addJob(`en|${gender}|${clean}`, "en", voice, gender, clean, accent);
  addJob(`en|${clean}`, "en", voice, gender, clean, accent);
}

function addZh(text, gender, idx = 0, withDefault = true) {
  const clean = norm(text, "zh");
  if (!clean) return;
  const voice = pickZhVoice(gender, idx);
  addJob(`zh|${gender}|${clean}`, "zh", voice, gender, clean);
  if (withDefault) addJob(`zh|${clean}`, "zh", voice, gender, clean);
}

// 1) 6 clips de prueba en Perfil (incluyendo acentos AU y CA)
addJob("demo|zh|f", "zh", "zh-CN-XiaoxiaoNeural", "f", "你好！欢迎来到 PandaPath，今天我们一起练习中文吧！");
addJob("demo|zh|m", "zh", "zh-CN-YunxiNeural", "m", "你好！我是你的中文老师，准备好了吗？我们开始吧！");
addJob("demo|en|f", "en", "en-US-AvaMultilingualNeural", "f", "Welcome to PandaPath! Let's practice clear academic English for your TOEFL goal.", "us");
addJob("demo|en|m", "en", "en-US-AndrewMultilingualNeural", "m", "Hello! Together we will build strong listening and speaking skills for band five.", "us");
addJob("demo|en|au", "en", "en-AU-NatashaNeural", "f", "G'day! In the TOEFL exam, you might hear speakers from Australia as well as North America.", "au");
addJob("demo|en|ca", "en", "en-CA-LiamNeural", "m", "Hi there! Practicing Canadian, British, and Australian accents prepares your ear for test day.", "ca");

// 2) TOEFL (18 unidades) — AMBOS géneros (F y M) para vocab, complete, build y frases
const toefl = loadTs(path.join(ROOT, "src/content/toefl.ts"));
for (const u of toefl.getToeflUnits()) {
  const unitGender = u.index % 2 === 0 ? "f" : "m";
  const unitVoiceIdx = Math.floor(u.index / 2);

  for (const w of u.words) {
    addEn(w.h, "f", "us", unitVoiceIdx);
    addEn(w.h, "m", "us", unitVoiceIdx);
  }
  for (const s of u.sentences) {
    if (s.m?.en) {
      const full = s.h.replace("___", s.m.en);
      addEn(full, "f", "us", unitVoiceIdx);
      addEn(full, "m", "us", unitVoiceIdx);
    }
  }
  for (const ls of u.lessons) {
    for (let i = 0; i < (ls.ex || []).length; i++) {
      const ex = ls.ex[i];
      if (ex.sayOnFeedback?.lang === "en-US") {
        addEn(ex.sayOnFeedback.text, "f", "us", unitVoiceIdx);
        addEn(ex.sayOnFeedback.text, "m", "us", unitVoiceIdx);
      }
      if (ex.t === "mc" && ex.say?.lang === "en-US") {
        if (ex.say.turns?.length) {
          for (let ti = 0; ti < ex.say.turns.length; ti++) {
            const turn = ex.say.turns[ti];
            const g = turn.gender ?? (ti % 2 === 0 ? "f" : "m");
            const acc = turn.accent ?? "us";
            addEn(turn.text, g, acc, unitVoiceIdx);
          }
        } else {
          const g = ex.say.gender ?? (i % 2 === 0 ? unitGender : unitGender === "f" ? "m" : "f");
          const acc = ex.say.accent ?? "us";
          addEn(ex.say.text, g, acc, unitVoiceIdx);
        }
      } else if (ex.t === "speak" && ex.lang === "en-US") {
        const g = ex.gender ?? (i % 2 === 0 ? unitGender : unitGender === "f" ? "m" : "f");
        const acc = ex.accent ?? "us";
        addEn(ex.text, g, acc, unitVoiceIdx + i);
      } else if (ex.t === "essay") {
        const promptG = ex.voiceGender ?? unitGender;
        const modelG = promptG === "f" ? "m" : "f";
        addEn(ex.stem, promptG, "us", unitVoiceIdx);
        addEn(ex.model, modelG, "us", unitVoiceIdx + 1);
      } else if (ex.t === "type" && ex.say?.lang === "en-US") {
        addEn(ex.say.text, "f", ex.say.accent ?? "us", unitVoiceIdx);
        addEn(ex.say.text, "m", ex.say.accent ?? "us", unitVoiceIdx);
      }
    }
  }
}

// 3) China Real (8 unidades prácticas HSK 1–2) — AMBOS géneros (F y M) para palabras y frases
const china = loadTs(path.join(ROOT, "src/content/china.ts"));
for (const u of china.getChinaUnits()) {
  const pandaG = u.index % 2 === 0 ? "f" : "m";
  const userG = pandaG === "f" ? "m" : "f";
  const idx = Math.floor(u.index / 2);

  for (const w of u.words) {
    addZh(w.h, "f", idx, true);
    addZh(w.h, "m", idx, false);
  }
  for (const s of u.sentences) {
    addZh(s.h, "f", idx, true);
    addZh(s.h, "m", idx, false);
  }
  for (const turn of u.dialogue || []) {
    if (turn.who === "panda") {
      addZh(turn.h, pandaG, idx, true);
    } else {
      for (const opt of turn.options) {
        addZh(opt.h, userG, idx, true);
      }
    }
  }
}

// 4) HSK 1 curado (8 unidades) + todas las 294 palabras de HSK 1 — AMBOS géneros (F y M)
const curated = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/generated/curated-hsk1.json"), "utf8"));
const hsk1Words = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/generated/hsk1.json"), "utf8"));

for (let ui = 0; ui < curated.units.length; ui++) {
  const u = curated.units[ui];
  const pandaG = ui % 2 === 0 ? "f" : "m";
  const userG = pandaG === "f" ? "m" : "f";
  const idx = Math.floor(ui / 2);

  for (const w of u.words) {
    addZh(w, "f", idx, true);
    addZh(w, "m", idx, false);
  }
  for (const s of u.sentences || []) {
    addZh(s.h, "f", idx, true);
    addZh(s.h, "m", idx, false);
  }
  for (const turn of u.dialogue || []) {
    if (turn.who === "panda") {
      addZh(turn.h, pandaG, idx, true);
    } else {
      for (const opt of turn.options) {
        addZh(opt.h, userG, idx, true);
      }
    }
  }
}

for (let i = 0; i < hsk1Words.length; i++) {
  const unitIdx = Math.floor(i / 8);
  addZh(hsk1Words[i].h, "f", unitIdx, true);
  addZh(hsk1Words[i].h, "m", unitIdx, false);
}

// 5) Banco ampliado TOEFL 2026–2027 (B1/B2/C1, acentos US/UK/AU/CA + build dual-gender)
const toeflBank = loadTs(path.join(ROOT, "src/content/toefl-bank.ts"));
const bankExs = toeflBank.getToeflBankAllExercises();
for (let i = 0; i < bankExs.length; i++) {
  const ex = bankExs[i];
  const altG = i % 2 === 0 ? "f" : "m";
  if (ex.sayOnFeedback?.lang === "en-US") {
    addEn(ex.sayOnFeedback.text, "f", "us", i);
    addEn(ex.sayOnFeedback.text, "m", "us", i);
  }
  if (ex.t === "mc" && ex.say?.lang === "en-US") {
    if (ex.say.turns?.length) {
      for (let ti = 0; ti < ex.say.turns.length; ti++) {
        const turn = ex.say.turns[ti];
        addEn(turn.text, turn.gender ?? (ti % 2 === 0 ? "f" : "m"), turn.accent ?? "us", i + ti);
      }
    } else {
      addEn(ex.say.text, ex.say.gender ?? altG, ex.say.accent ?? "us", i);
    }
  } else if (ex.t === "speak" && ex.lang === "en-US") {
    addEn(ex.text, ex.gender ?? altG, ex.accent ?? "us", i);
  } else if (ex.t === "essay") {
    const promptG = ex.voiceGender ?? altG;
    const modelG = promptG === "f" ? "m" : "f";
    addEn(ex.stem, promptG, "us", i);
    addEn(ex.model, modelG, "us", i + 1);
  }
}

// 6) Kit de supervivencia China (48 frases bolsillo + 28 números/horas + 12 grupos pares mínimos) — AMBOS géneros
const chinaKit = loadTs(path.join(ROOT, "src/content/china-kit.ts"));
for (let i = 0; i < chinaKit.CHINA_PHRASEBOOK.length; i++) {
  const item = chinaKit.CHINA_PHRASEBOOK[i];
  addZh(item.h, "f", i, true);
  addZh(item.h, "m", i, false);
}
for (let i = 0; i < chinaKit.CHINA_NUMBERS_POOL.length; i++) {
  const item = chinaKit.CHINA_NUMBERS_POOL[i];
  addZh(item.h, "f", i, true);
  addZh(item.h, "m", i, false);
}
for (let gi = 0; gi < chinaKit.CHINA_TONE_PAIRS.length; gi++) {
  const group = chinaKit.CHINA_TONE_PAIRS[gi];
  for (let wi = 0; wi < group.length; wi++) {
    const w = group[wi];
    addZh(w.h, "f", gi + wi, true);
    addZh(w.h, "m", gi + wi, false);
  }
}

// 7) HSK 2 completo (197 palabras) — AMBOS géneros (F y M)
const hsk2Words = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/generated/hsk2.json"), "utf8"));
for (let i = 0; i < hsk2Words.length; i++) {
  const unitIdx = Math.floor(i / 8);
  addZh(hsk2Words[i].h, "f", unitIdx, true);
  addZh(hsk2Words[i].h, "m", unitIdx, false);
}

// 8) TOEFL AWL ampliado (112 nuevas palabras/oraciones) + 28 contrastes fonéticos — AMBOS géneros (F y M)
const toeflAwl = loadTs(path.join(ROOT, "src/content/toefl-awl.ts"));
const awlTexts = toeflAwl.getToeflAwlTtsTexts();
for (let i = 0; i < awlTexts.length; i++) {
  addEn(awlTexts[i], "f", "us", i);
  addEn(awlTexts[i], "m", "us", i);
}

const outPath = path.join(ROOT, "scripts/tts-jobs.json");
fs.writeFileSync(outPath, JSON.stringify(jobs, null, 0), "utf8");
const uniqueAudio = new Set(jobs.map((j) => `${j.voice}|${j.text}`));
console.log(`Exported ${jobs.length} key mappings -> ${uniqueAudio.size} unique voice+text clips in scripts/tts-jobs.json`);
