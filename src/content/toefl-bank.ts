import type { ClozeSegment, Ex, ExamLevel, ExamSection, Say, SayTurn, VoiceAccent, VoiceGender } from "./types";

const EN = "en-US" as const;

const sayHidden = (
  text: string,
  opts?: { gender?: VoiceGender; accent?: VoiceAccent; allowNotes?: boolean; maxPlays?: number },
): Say => ({
  text,
  lang: EN,
  hideText: true,
  auto: true,
  gender: opts?.gender,
  accent: opts?.accent,
  allowNotes: opts?.allowNotes,
  maxPlays: opts?.maxPlays,
});

const sayConvo = (turns: SayTurn[], allowNotes = true): Say => ({
  text: turns.map((t) => t.text).join(" "),
  lang: EN,
  hideText: true,
  auto: true,
  turns,
  allowNotes,
});

const mc = (
  level: ExamLevel,
  section: ExamSection,
  stem: string,
  opts: string[],
  ans: number,
  why: string,
  extra: Partial<Extract<Ex, { t: "mc" }>> = {},
): Ex => ({
  t: "mc",
  level,
  section,
  stem,
  opts: opts.map((label) => ({ label })),
  ans,
  why,
  ...extra,
});

const respond = (
  level: ExamLevel,
  prompt: string,
  right: string,
  wrong: string[],
  gender: VoiceGender,
  accent: VoiceAccent,
): Ex => ({
  t: "mc",
  level,
  section: "listening",
  stem: "Choose the best response.",
  say: sayHidden(prompt, { gender, accent }),
  opts: [right, ...wrong].map((label) => ({ label })),
  ans: 0,
  why: `"${prompt}" → "${right}"`,
});

const clozeP = (
  level: ExamLevel,
  title: string,
  segments: ClozeSegment[],
  why: string,
): Ex => ({
  t: "cloze",
  level,
  section: "reading",
  title,
  stem: "Complete the missing letters in the paragraph.",
  segments,
  why,
});

const build = (
  level: ExamLevel,
  context: string,
  words: string[],
  extra: string[],
  sentence: string,
): Ex => ({
  t: "bank",
  level,
  section: "writing",
  stem: context,
  sayOnFeedback: { text: sentence, lang: EN },
  tokens: [...words, ...extra],
  ans: words,
  join: " ",
  lang: EN,
  hint: sentence,
});

const repeat = (
  level: ExamLevel,
  text: string,
  gender: VoiceGender,
  accent: VoiceAccent,
): Ex => ({
  t: "speak",
  level,
  section: "speaking",
  text,
  lang: EN,
  gender,
  accent,
});

const shuffleArr = <T,>(arr: T[]): T[] => {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const pickN = <T,>(arr: T[], n: number): T[] => shuffleArr(arr).slice(0, Math.min(n, arr.length));

// =========================================================================
// 1) READING — PARAGRAPH COMPLETE THE WORDS (9 párrafos, 3 por nivel)
// =========================================================================
const CLOZE_B1: Ex[] = [
  clozeP(
    "b1",
    "Campus Recycling Program",
    [
      "Last month, our university launched a new recycling program across all student buildings. Students can now ",
      { prefix: "sep", ans: "arate" },
      " paper, plastic, and glass into clearly labeled bins. Every floor has a ",
      { prefix: "pos", ans: "ter" },
      " that explains which items belong in each container. Since the project ",
      { prefix: "beg", ans: "an" },
      ", the amount of campus waste sent to landfills has ",
      { prefix: "drop", ans: "ped" },
      " noticeably. Volunteers also host weekly workshops to teach ",
      { prefix: "sim", ans: "ple" },
      " habits that save energy and protect the local ",
      { prefix: "envir", ans: "onment" },
      ".",
    ],
    "Check verbs (separate, began, dropped) and nouns (poster, simple, environment).",
  ),
  clozeP(
    "b1",
    "Library Quiet Zones",
    [
      "Many students depend on the main library to finish essays and prepare for midterm exams. To help everyone ",
      { prefix: "concen", ans: "trate" },
      ", the third floor is reserved as a strict quiet zone. Visitors must keep their phones on ",
      { prefix: "sil", ans: "ent" },
      " mode and speak only inside the hallway. Students who prefer group ",
      { prefix: "dis", ans: "cussion" },
      " can reserve small glass rooms on the first floor. These clear rules make the building ",
      { prefix: "comf", ans: "ortable" },
      " for learners with different study ",
      { prefix: "sty", ans: "les" },
      " and tight ",
      { prefix: "dead", ans: "lines" },
      ".",
    ],
    "Look for academic collocations: concentrate, silent mode, group discussion, study styles, deadlines.",
  ),
  clozeP(
    "b1",
    "Bilingual Brain Basics",
    [
      "Speaking two languages regularly offers more benefits than just easier travel. Research shows that bilingual people often ",
      { prefix: "swi", ans: "tch" },
      " between tasks more smoothly than people who know one language. Learning a new tongue also builds ",
      { prefix: "con", ans: "fidence" },
      " when meeting people from different cultures. Although memorizing new words takes ",
      { prefix: "pat", ans: "ience" },
      ", short daily practice is usually more ",
      { prefix: "eff", ans: "ective" },
      " than studying for hours once a week. Over time, regular listening helps the brain ",
      { prefix: "rec", ans: "ognize" },
      " natural rhythm and ",
      { prefix: "mean", ans: "ing" },
      " automatically.",
    ],
    "Notice collocations: switch between tasks, builds confidence, takes patience, effective, recognize meaning.",
  ),
];

const CLOZE_B2: Ex[] = [
  clozeP(
    "b2",
    "Urban Pollinator Corridors",
    [
      "As cities expand outward, wildflower meadows are frequently replaced by asphalt and concrete. To counter this loss, urban planners are designing pollinator corridors along bike paths and railway edges. By planting native flowers that ",
      { prefix: "bl", ans: "oom" },
      " in different seasons, cities provide bees and butterflies with a ",
      { prefix: "ste", ans: "ady" },
      " supply of nectar. These narrow strips also act as green ",
      { prefix: "bri", ans: "dges" },
      " connecting isolated city parks. Ecologists have ",
      { prefix: "obs", ans: "erved" },
      " that neighborhoods with connected gardens experience higher ",
      { prefix: "biodi", ans: "versity" },
      " and cooler summer temperatures. Even modest balconies can ",
      { prefix: "cont", ans: "ribute" },
      " meaningfully to this regional ",
      { prefix: "net", ans: "work" },
      ".",
    ],
    "Focus on context: bloom, steady supply, green bridges, observed, biodiversity, contribute, network.",
  ),
  clozeP(
    "b2",
    "Ancient Roman Concrete",
    [
      "Several Roman harbors and aqueducts have survived nearly two thousand years despite constant wave action. Modern scientists have long wondered why ancient concrete often outperforms newer ",
      { prefix: "mat", ans: "erials" },
      ". Chemical analysis reveals that Roman builders mixed volcanic ash with quicklime and seawater to ",
      { prefix: "pro", ans: "duce" },
      " unusually durable minerals. Even more remarkably, tiny white mineral ",
      { prefix: "pock", ans: "ets" },
      " allowed small cracks to seal ",
      { prefix: "them", ans: "selves" },
      " whenever rainwater entered the wall. Today, engineers are ",
      { prefix: "ada", ans: "pting" },
      " these historical recipes to reduce carbon ",
      { prefix: "emis", ans: "sions" },
      " in modern ",
      { prefix: "constr", ans: "uction" },
      ".",
    ],
    "Notice grammar endings: plural materials/pockets/emissions, reflexive themselves, -ing adapting.",
  ),
  clozeP(
    "b2",
    "The Spacing Effect in Memory",
    [
      "Students preparing for standardized exams often rely on last-minute cramming sessions. However, decades of cognitive psychology experiments demonstrate that ",
      { prefix: "dis", ans: "tributed" },
      " practice produces far stronger long-term recall. When learners review a concept right as they are about to forget it, the brain must ",
      { prefix: "ret", ans: "rieve" },
      " the memory actively rather than merely recognizing it. That extra mental effort ",
      { prefix: "streng", ans: "thens" },
      " neural pathways and lowers test anxiety. Consequently, studying twenty minutes a day across two weeks generally ",
      { prefix: "outp", ans: "erforms" },
      " a single five-hour ",
      { prefix: "mara", ans: "thon" },
      " immediately before the ",
      { prefix: "ex", ans: "am" },
      ".",
    ],
    "Pay attention to third-person -s (strengthens, outperforms) and past participle (distributed).",
  ),
];

const CLOZE_C1: Ex[] = [
  clozeP(
    "c1",
    "Permafrost Thaw and Carbon Feedback",
    [
      "Across the Arctic, permanently frozen ground known as permafrost stores roughly twice as much carbon as the entire atmosphere. As global temperatures climb, microbial activity resumes in newly thawed soil layers, releasing both carbon dioxide and methane. Because methane traps heat far more ",
      { prefix: "pot", ans: "ently" },
      " in the short term, even localized thawing can ",
      { prefix: "amp", ans: "lify" },
      " regional warming trends. Climate modelers refer to this self-reinforcing cycle as a positive ",
      { prefix: "feed", ans: "back" },
      " loop. Unfortunately, field measurements remain ",
      { prefix: "sp", ans: "arse" },
      " across remote tundra regions, making precise ",
      { prefix: "proj", ans: "ections" },
      " difficult. Expanding automated sensor networks is therefore ",
      { prefix: "piv", ans: "otal" },
      " for narrowing scientific ",
      { prefix: "uncer", ans: "tainty" },
      ".",
    ],
    "C1 precision: adverb potently, verbs amplify, nouns feedback/projections/uncertainty, adjectives sparse/pivotal.",
  ),
  clozeP(
    "c1",
    "Mycorrhizal Forest Networks",
    [
      "Beneath the forest floor, vast filaments of microscopic fungi interlock with the roots of neighboring trees. Through this symbiotic ",
      { prefix: "exc", ans: "hange" },
      ", trees supply the fungi with sugars produced via photosynthesis, while fungi ",
      { prefix: "ext", ans: "ract" },
      " phosphorus and nitrogen from rocky soil. Although popular books sometimes describe these networks as altruistic, many ecologists warn against ",
      { prefix: "over", ans: "stating" },
      " cooperation among species. Nutrient transfers may instead ",
      { prefix: "ref", ans: "lect" },
      " reciprocal trade driven by each organism's survival. Rigorous field trials are still needed to ",
      { prefix: "iso", ans: "late" },
      " fungal pathways from ordinary root ",
      { prefix: "comp", ans: "etition" },
      " and local soil ",
      { prefix: "chem", ans: "istry" },
      ".",
    ],
    "Academic register: exchange, extract, overstating (gerund after against), reflect, isolate, competition, chemistry.",
  ),
  clozeP(
    "c1",
    "Algorithmic Framing in Digital Media",
    [
      "Digital news platforms rarely display articles in strictly chronological order. Instead, recommendation algorithms continuously rank posts based on predicted ",
      { prefix: "enga", ans: "gement" },
      ", rewarding headlines that provoke strong emotional reactions. While personalization can ",
      { prefix: "stre", ans: "amline" },
      " information discovery, researchers caution that it may also ",
      { prefix: "nar", ans: "row" },
      " the diversity of viewpoints a reader encounters. Over time, repeated exposure to confirming opinions reinforces ",
      { prefix: "cog", ans: "nitive" },
      " bias and reduces tolerance for nuance. Teaching media ",
      { prefix: "lit", ans: "eracy" },
      " alongside transparent platform ",
      { prefix: "gov", ans: "ernance" },
      " offers a practical way to ",
      { prefix: "safe", ans: "guard" },
      " public discourse.",
    ],
    "Focus on C1 academic nouns/verbs: engagement, streamline, narrow, cognitive, literacy, governance, safeguard.",
  ),
];

// =========================================================================
// 2) READING — 12 PASSAGES (4 per level × 3–4 questions)
// =========================================================================
const P_CLINIC = `University Health Clinic — Walk-in appointments for mild flu symptoms, vaccinations, and travel prescriptions are available Monday through Friday from 8:30 a.m. to 4:00 p.m. in Building E. Students traveling abroad for exchange programs should book a travel-health consultation at least four weeks before departure, since several required vaccines need two doses. Bring your student ID and insurance card to every visit. After-hours nurse advice is available by phone at no charge.`;

const P_INTERN_EMAIL = `From: Leo Navarro\nTo: Dr. Hannah Brooks\nSubject: Summer Research Internship Inquiry\n\nDear Dr. Brooks,\nI am a second-year environmental engineering student who attended your guest lecture on urban stormwater systems last Tuesday. Your team's permeable pavement trials closely match my coursework interests. I would love to apply for a volunteer or paid summer assistant position in your lab. I have attached my resume and a brief sample of my Python data analysis from last semester. Would you have ten minutes next week to discuss possible openings?\nSincerely,\nLeo`;

const P_CORAL = `Coral reefs support roughly one quarter of all marine species, even though they cover less than one percent of the ocean floor. Reefs depend on a delicate partnership between coral animals and microscopic algae living inside their tissues. The algae use sunlight to produce food for the coral while giving reefs their bright colors. When ocean temperatures rise unusually high for several weeks, corals become stressed and expel the algae, turning stark white—a process known as bleaching. Bleached corals are not immediately dead, but without algae they starve quickly if water stays warm. Protecting reefs requires cutting heat-trapping emissions as well as limiting local runoff and overfishing.`;

const P_PRESS = `Before Johannes Gutenberg introduced his movable-type printing press in Europe around 1450, books were copied slowly by hand. Because each manuscript demanded months of skilled labor, only wealthy rulers, universities, and monasteries could afford libraries. Gutenberg's press used reusable metal letters that could be rearranged quickly to print hundreds of identical pages. Within fifty years, printing shops had opened in more than two hundred European cities, sharply lowering book prices. Historians note that printing did not merely spread old texts; it accelerated scientific discovery by allowing scholars in distant cities to compare identical diagrams, tables, and experimental reports.`;

const P_AI_CLASS = `Since generative AI writing assistants became widely available, university departments have debated whether to ban them or teach students to use them responsibly. Critics argue that relying on automated drafts weakens critical thinking and makes it harder for instructors to evaluate original mastery. Supporters counter that future workplaces will expect graduates to edit, verify, and fact-check AI-assisted material just as they already use spreadsheets or grammar checkers. In response, several universities have adopted transparent guidelines: students may brainstorm outlines or review clarity with digital tools, provided they disclose every prompt used and submit oral reflections defending their final arguments.`;

const P_MAYA = `Classical Maya cities such as Tikal flourished for centuries in tropical lowlands despite lacking permanent rivers and enduring an annual five-month dry season. Archaeological excavations reveal that Maya engineers turned entire urban plazas into rainwater collection basins. They sealed paved courtyards with lime plaster and sloped the surfaces toward deep reservoirs carved out of limestone. In addition, aquatic plants such as water lilies and sand filters helped keep stored water clean enough for drinking during prolonged droughts. Researchers suggest that this sophisticated water infrastructure supported tens of thousands of residents—and that severe multi-year droughts eventually overwhelmed even these resilient systems.`;

const P_MICROPLASTICS = `Microplastics—plastic fragments smaller than five millimeters—have been detected everywhere from coastal beaches to Arctic sea ice and deep-sea trenches. Some originate as microbeads or synthetic clothing fibers washed into drains, while others form when larger bottles break down under sunlight and waves. Because microplastics resemble plankton in size, tiny marine filter feeders frequently ingest them. As larger fish consume those organisms, chemical additives attached to the plastics accumulate up the food web. Scientists emphasize that measuring human health impacts remains complex, yet reducing single-use packaging and upgrading wastewater filters represent immediate steps to curb further leakage.`;

const P_TRANSIT_ECON = `The rise of hybrid and remote work since 2020 has reshaped urban transit economics in unexpected ways. Historically, subway and commuter-rail systems depended heavily on weekday rush-hour fares paid by office workers traveling downtown. With many professionals commuting only two or three days per week, peak-hour ticket revenue dropped substantially, leaving agencies with large budget gaps even as maintenance costs stayed fixed. Rather than simply cutting service frequency—which risks driving riders permanently toward private cars—economists advise cities to pair flexible off-peak passes with denser housing near stations. Spreading ridership more evenly across the day may help transit remain financially viable.`;

const P_EXOPLANET = `When astronomers search for life beyond the solar system, they rarely look for direct photographs of distant continents; instead, they analyze starlight filtering through a planet's atmosphere. As an exoplanet passes in front of its host star, atmospheric gases absorb distinct wavelengths of light, producing a spectral fingerprint. Molecules such as oxygen, methane, and water vapor are considered candidate biosignatures because living processes replenish them continuously. Yet scientists caution against premature conclusions: ultraviolet radiation or volcanic outgassing can generate false positives resembling biological activity. Consequently, researchers insist on detecting multiple gases out of chemical equilibrium before claiming compelling evidence of life.`;

const P_VENTS = `For much of the twentieth century, biologists assumed that virtually all ecosystems ultimately relied on sunlight through photosynthesis. That paradigm collapsed in 1977 when submersibles discovered thriving communities clustered around deep-sea hydrothermal vents miles beneath the ocean surface. Superheated water erupting through cracks in the seafloor carries hydrogen sulfide and dissolved metals into freezing darkness. Rather than using light, specialized bacteria harvest chemical energy from those compounds—a process called chemosynthesis—forming the foundation for giant tube worms, clams, and blind shrimp. These oases now inform astrobiology models, hinting that life could persist in subsurface oceans on icy moons like Europa.`;

const P_ACOUSTICS = `The ancient Greek theater of Epidaurus, constructed in the fourth century BCE, amazes modern visitors because a whisper or dropped coin on the central stone stage can be heard clearly from the uppermost row fifty meters away. Early historians attributed this clarity solely to favorable wind patterns and the theater's hillside slope. Acoustical modeling published in 2007 revealed a far subtler mechanism: the tiered limestone seats act as an acoustic filter. Their corrugated geometry selectively suppresses low-frequency background noises—such as wind rustling or crowd murmurs—while preserving higher frequencies characteristic of human speech, allowing actors to project naturally without amplification.`;

const P_BATTERIES = `Expanding wind and solar power rapidly lowers electricity emissions, yet both sources fluctuate with weather and daylight. To maintain a stable power grid without relying heavily on fossil-fuel backup plants, utilities are investing in grid-scale energy storage. Lithium-ion batteries excel at responding within milliseconds to short-term peaks over two to four hours, making them ideal for evening demand spikes. However, storing renewable energy across cloudy weeks or winter seasons requires alternative technologies, such as pumped-hydro reservoirs, flow batteries, or compressed air stored in underground caverns. Energy analysts conclude that no single chemistry will dominate; resilient grids will blend complementary storage durations.`;

const READING_PASSAGES: Record<ExamLevel, Ex[][]> = {
  b1: [
    [
      mc("b1", "reading", "Who should book a clinic visit four weeks ahead?", ["Students with a mild cold", "Students planning an exchange program abroad", "Students needing after-hours phone advice", "Students renewing their ID card"], 1, "Required travel vaccines may need two doses, so exchange students should book four weeks early.", { passage: { title: "Health Clinic Notice", text: P_CLINIC } }),
      mc("b1", "reading", "What must students bring to every visit?", ["Passport and flight ticket", "Only cash", "Student ID and insurance card", "A note from a professor"], 2, "The notice explicitly requires a student ID and insurance card.", { passage: { title: "Health Clinic Notice", text: P_CLINIC } }),
      mc("b1", "reading", "Which of the following is NOT true according to the notice?", ["Walk-in visits run on weekdays", "The clinic is in Building E", "After-hours phone advice costs $20", "Vaccinations are offered at the clinic"], 2, "The notice states after-hours nurse advice is available at no charge.", { passage: { title: "Health Clinic Notice", text: P_CLINIC } }),
    ],
    [
      mc("b1", "reading", "Why is Leo writing to Dr. Brooks?", ["To complain about his grade", "To ask about a summer lab assistant position", "To cancel a Tuesday lecture", "To request a recommendation letter"], 1, "Leo wants to apply for a volunteer or paid summer assistant role in her lab.", { passage: { title: "Email", text: P_INTERN_EMAIL } }),
      mc("b1", "reading", "What documents did Leo attach?", ["His passport and transcript", "His resume and a Python data sample", "Two essays on solar energy", "A letter from his advisor"], 1, "He attached his resume and a brief Python data analysis sample.", { passage: { title: "Email", text: P_INTERN_EMAIL } }),
      mc("b1", "reading", "How did Leo learn about Dr. Brooks's work?", ["From a campus poster", "From her guest lecture last Tuesday", "From a television program", "From a classmate in China"], 1, "He attended her guest lecture on urban stormwater systems last Tuesday.", { passage: { title: "Email", text: P_INTERN_EMAIL } }),
    ],
    [
      mc("b1", "reading", "What do the microscopic algae give to coral?", ["Warm water during winter", "Food and bright color", "Protection from deep-sea sharks", "Extra limestone shells"], 1, "Algae use sunlight to produce food and give corals their bright color.", { passage: { title: "Coral Reef Bleaching", text: P_CORAL } }),
      mc("b1", "reading", "Why does coral bleaching happen?", ["Water gets unusually warm for weeks", "Too many fish sleep on the reef", "Storms bring extra sunlight", "Corals grow too fast"], 0, "Heat stress causes corals to expel the algae, turning them white.", { passage: { title: "Coral Reef Bleaching", text: P_CORAL } }),
      mc("b1", "reading", "The word 'starve' in the passage is closest in meaning to:", ["Swim away quickly", "Die or suffer from lack of food", "Change into rock", "Produce more oxygen"], 1, "Without the algae producing food, bleached corals cannot eat.", { passage: { title: "Coral Reef Bleaching", text: P_CORAL } }),
    ],
    [
      mc("b1", "reading", "Why were books expensive before Gutenberg's press?", ["Paper was illegal", "Every book was copied slowly by hand", "Universities banned reading", "Metal ink was very rare"], 1, "Hand-copying each manuscript demanded months of skilled labor.", { passage: { title: "The Printing Press", text: P_PRESS } }),
      mc("b1", "reading", "What advantage did movable metal letters provide?", ["Books needed no ink", "Letters could be rearranged quickly to print many copies", "Monasteries closed overnight", "Manuscripts became waterproof"], 1, "Reusable letters made printing hundreds of identical pages fast.", { passage: { title: "The Printing Press", text: P_PRESS } }),
      mc("b1", "reading", "How did printing help scientists?", ["It stopped scholars from traveling", "It let researchers compare identical diagrams and reports", "It translated every book automatically", "It replaced laboratory experiments"], 1, "Scholars in distant cities could inspect identical diagrams, tables, and reports.", { passage: { title: "The Printing Press", text: P_PRESS } }),
    ],
  ],
  b2: [
    [
      mc("b2", "reading", "What is the main concern raised by critics of AI writing tools?", ["They are too expensive for libraries", "Relying on automated drafts may weaken critical thinking", "They cannot check grammar", "They slow down online courses"], 1, "Critics worry automated drafts reduce critical thinking and obscure original mastery.", { passage: { title: "AI in Universities", text: P_AI_CLASS } }),
      mc("b2", "reading", "What does the word 'disclose' most nearly mean?", ["Hide completely", "Reveal openly", "Delete quickly", "Memorize carefully"], 1, "Students must openly reveal/report which AI prompts they used.", { passage: { title: "AI in Universities", text: P_AI_CLASS } }),
      mc("b2", "reading", "How do supporters justify allowing AI tools with rules?", ["Workplaces will expect editing and fact-checking of AI material", "Teachers will no longer assign essays", "AI always produces perfect facts", "Exams will be eliminated"], 0, "Supporters compare AI literacy to spreadsheets and grammar checkers in future jobs.", { passage: { title: "AI in Universities", text: P_AI_CLASS } }),
    ],
    [
      mc("b2", "reading", "Why was water management a challenge for Tikal?", ["Its rivers flooded every week", "It lacked permanent rivers and had a long dry season", "It sat directly on seawater", "Snow blocked all canals"], 1, "Tikal sat in tropical lowlands with no permanent rivers and a five-month dry season.", { passage: { title: "Maya Reservoirs", text: P_MAYA } }),
      mc("b2", "reading", "How did the Maya collect rainwater?", ["By building steel pipes", "By sloping plastered urban plazas toward carved reservoirs", "By carrying buckets from distant mountains", "By freezing rain underground"], 1, "Paved courtyards sealed with lime plaster funneled rain into limestone reservoirs.", { passage: { title: "Maya Reservoirs", text: P_MAYA } }),
      mc("b2", "reading", "What can be inferred about the water lilies?", ["They blocked sunlight so algae died", "They helped purify drinking water alongside sand filters", "They caused the dry season", "They were only decorative"], 1, "The passage links aquatic plants and sand filters to keeping stored water drinkable.", { passage: { title: "Maya Reservoirs", text: P_MAYA } }),
    ],
    [
      mc("b2", "reading", "Which of the following is NOT mentioned as a source of microplastics?", ["Synthetic clothing fibers", "Microbeads washed down drains", "Larger bottles breaking down", "Dissolved sea salt crystals"], 3, "Sea salt crystals are not a source of plastic fragments.", { passage: { title: "Ocean Microplastics", text: P_MICROPLASTICS } }),
      mc("b2", "reading", "Why do tiny marine animals eat microplastics?", ["They float faster than algae", "They are similar in size to plankton", "They glow in deep trenches", "They contain extra vitamins"], 1, "Microplastics resemble plankton in size, confusing filter feeders.", { passage: { title: "Ocean Microplastics", text: P_MICROPLASTICS } }),
      mc("b2", "reading", "What does the author imply about human health effects?", ["Zero danger exists", "Study results are still complex and not fully settled", "Microplastics disappear inside fish", "Only Arctic residents are affected"], 1, "Scientists note measuring human health impacts remains complex.", { passage: { title: "Ocean Microplastics", text: P_MICROPLASTICS } }),
    ],
    [
      mc("b2", "reading", "Why did transit budgets drop after 2020?", ["Maintenance costs became free", "Fewer daily commuters reduced rush-hour ticket revenue", "Buses replaced all trains", "Tourists stopped walking"], 1, "Peak-hour ticket revenue fell while fixed maintenance costs remained.", { passage: { title: "Transit Economics", text: P_TRANSIT_ECON } }),
      mc("b2", "reading", "Why do economists warn against simply cutting train frequency?", ["Trains would move too fast", "Fewer trains could push riders permanently to private cars", "Tickets would become illegal", "Stations would get too crowded at midnight"], 1, "Cutting service risks driving commuters permanently to cars.", { passage: { title: "Transit Economics", text: P_TRANSIT_ECON } }),
      mc("b2", "reading", "What policy combination do economists recommend?", ["Higher rush-hour fines only", "Flexible off-peak passes and denser housing near stations", "Closing downtown lines", "Free parking near offices"], 1, "Both off-peak passes and station-area housing spread ridership more evenly.", { passage: { title: "Transit Economics", text: P_TRANSIT_ECON } }),
    ],
  ],
  c1: [
    [
      mc("c1", "reading", "How do astronomers detect gases on distant exoplanets?", ["By landing small drones on them", "By measuring which light wavelengths are absorbed during a transit", "By photographing oceans directly", "By bouncing radio signals off moons"], 1, "Atmospheric gases leave spectral absorption fingerprints in filtered starlight.", { passage: { title: "Exoplanet Biosignatures", text: P_EXOPLANET } }),
      mc("c1", "reading", "Why is detecting oxygen alone insufficient proof of life?", ["Oxygen destroys water vapor", "Non-biological processes can create false positives", "Oxygen cannot absorb starlight", "Only methane indicates life"], 1, "Ultraviolet light or volcanoes can mimic biological gas signatures.", { passage: { title: "Exoplanet Biosignatures", text: P_EXOPLANET } }),
      mc("c1", "reading", "The word 'compelling' in the passage is closest in meaning to:", ["Fragile", "Persuasive and strong", "Outdated", "Accidental"], 1, "Researchers demand multiple disequilibrium gases before calling evidence compelling.", { passage: { title: "Exoplanet Biosignatures", text: P_EXOPLANET } }),
    ],
    [
      mc("c1", "reading", "What paradigm did the 1977 discovery challenge?", ["That the ocean floor is flat", "That all ecosystems ultimately depend on sunlight", "That bacteria live only on land", "That volcanic water is always cold"], 1, "Hydrothermal vent ecosystems thrive in total darkness without photosynthesis.", { passage: { title: "Hydrothermal Vents", text: P_VENTS } }),
      mc("c1", "reading", "How do vent bacteria obtain energy?", ["From glowing shrimp", "Through chemosynthesis using hydrogen sulfide", "By absorbing surface moonlight", "By digesting sunken wood"], 1, "Specialized bacteria convert chemical energy from hydrogen sulfide.", { passage: { title: "Hydrothermal Vents", text: P_VENTS } }),
      mc("c1", "reading", "Why does the author mention Europa?", ["To explain where tube worms came from", "To illustrate how vent biology guides searches for extraterrestrial life", "To prove humans will colonize moons soon", "To contrast ice sheets with tropical reefs"], 1, "Europa's subsurface ocean could host life analogous to Earth's vents.", { passage: { title: "Hydrothermal Vents", text: P_VENTS } }),
    ],
    [
      mc("c1", "reading", "What surprising property makes Epidaurus famous?", ["Zero echoes anywhere on Earth", "Even faint sounds on stage reach the top row clearly", "Actors stand behind glass walls", "Water flows beneath every row"], 1, "A whisper or dropped coin carries clearly fifty meters to the uppermost row.", { passage: { title: "Greek Theater Acoustics", text: P_ACOUSTICS } }),
      mc("c1", "reading", "According to the 2007 study, how do the limestone seats function?", ["They bounce wind away completely", "They act as a filter reducing low-frequency noise while keeping speech frequencies", "They amplify crowd murmurs", "They absorb all human speech"], 1, "Their corrugated geometry suppresses low-frequency murmurs while preserving speech.", { passage: { title: "Greek Theater Acoustics", text: P_ACOUSTICS } }),
      mc("c1", "reading", "What does the author contrast early historians with?", ["Modern actors in Athens", "The 2007 acoustical modeling findings", "Roman road builders", "Contemporary concert singers"], 1, "Earlier explanations credited only wind and slope, before modeling uncovered seat filtering.", { passage: { title: "Greek Theater Acoustics", text: P_ACOUSTICS } }),
    ],
    [
      mc("c1", "reading", "Why are lithium-ion batteries best suited for short-term spikes?", ["They store winter energy cheaply", "They respond within milliseconds over two to four hours", "They require underground caverns", "They never lose capacity"], 1, "Fast millisecond response over 2–4 hours matches evening demand peaks.", { passage: { title: "Grid-Scale Storage", text: P_BATTERIES } }),
      mc("c1", "reading", "Which challenge requires alternative technologies like flow batteries?", ["Afternoon smartphone charging", "Storing energy across cloudy weeks or whole seasons", "Lowering solar panel weight", "Building smaller home inverters"], 1, "Multi-day and seasonal gaps exceed economical lithium-ion duration.", { passage: { title: "Grid-Scale Storage", text: P_BATTERIES } }),
      mc("c1", "reading", "Which sentence best summarizes the analysts' conclusion?", ["One battery design will replace all others", "Grids will rely solely on fossil backup", "Resilient grids will combine several complementary storage technologies", "Wind power is unsuitable for cities"], 2, "No single chemistry will dominate; blending durations creates resilience.", { passage: { title: "Grid-Scale Storage", text: P_BATTERIES } }),
    ],
  ],
};

// =========================================================================
// 3) LISTENING — 4 ACENTOS (US / UK / AU / CA) + NOTAS
// =========================================================================
const RESPOND_POOL: Record<ExamLevel, Ex[]> = {
  b1: [
    respond("b1", "Excuse me, is this seat taken?", "No, go ahead. Nobody is sitting there.", ["Yes, I bought a ticket yesterday.", "The seat is near the window.", "I like sitting outside."], "f", "us"),
    respond("b1", "Could you turn down the volume a little bit?", "Sure, sorry about that. Is this better?", ["I listened to that song twice.", "The speaker is on the desk.", "No, it is not Tuesday."], "m", "gb"),
    respond("b1", "How long does the bus take to reach the train station?", "Usually about twenty minutes, unless traffic is heavy.", ["I took the bus last Friday.", "The station has four platforms.", "Yes, I have a transit card."], "f", "au"),
    respond("b1", "I forgot to print my essay before class.", "There's a printer right across from the café.", ["The essay was very interesting.", "I printed mine on blue paper.", "Class finishes at eleven."], "m", "ca"),
    respond("b1", "Would you like to grab lunch after the seminar?", "Sounds great! Where should we go?", ["I ate breakfast at seven.", "The seminar room is cold.", "No, I don't own a laptop."], "f", "gb"),
    respond("b1", "Do we need to bring calculators to the quiz?", "Yes, but only basic ones—not smartphones.", ["The quiz was easy last week.", "I bought a new pencil.", "It is on the third floor."], "m", "us"),
    respond("b1", "Thanks for lending me your umbrella yesterday.", "No problem at all. Did it rain much on your way home?", ["The umbrella is dark blue.", "I walked to the park.", "Yes, yesterday was Monday."], "f", "ca"),
    respond("b1", "When is the registrar's office open today?", "Until five o'clock, except during lunch from twelve to one.", ["I registered for biology.", "The office has a nice view.", "No, he isn't here."], "m", "au"),
  ],
  b2: [
    respond("b2", "I'm not sure our survey sample is large enough to be reliable.", "Maybe we should distribute it to two more classes before Friday.", ["Yes, surveys take paper.", "I sampled the coffee earlier.", "The library closes early."], "f", "au"),
    respond("b2", "Have you heard back about the research fellowship yet?", "Not yet, they said decisions would be emailed by the end of the month.", ["I heard a loud noise outside.", "Yes, my backpack is heavy.", "The fellowship started in 2010."], "m", "gb"),
    respond("b2", "I'm struggling to narrow down my topic for the policy paper.", "Try picking one city as a case study so your argument stays focused.", ["The paper should be double-spaced.", "I forgot my student number.", "Policy is always boring."], "f", "ca"),
    respond("b2", "Would you mind reviewing the slides for my section tonight?", "Happy to, just send me the link before eight o'clock.", ["My presentation is about history.", "The slides are colorful.", "Yes, I drove here."], "m", "us"),
    respond("b2", "It looks like the chemistry building elevator is out of order again.", "Great, I guess we're taking the stairs to the fourth floor.", ["The elevator was built in 1995.", "Chemistry requires goggles.", "No, I prefer tea."], "f", "us"),
    respond("b2", "Should we ask the professor for an extension given the lab outage?", "That makes sense—it affected the whole class, not just us.", ["The lab costs a lot of money.", "Yes, I extended my arms.", "We met on Wednesday."], "m", "au"),
    respond("b2", "Did you catch the subtle point she made about urban zoning?", "Not entirely. Could we compare our notes over coffee?", ["I caught the early train.", "The zone is near the river.", "Yes, she wears glasses."], "f", "gb"),
    respond("b2", "The peer reviewer recommended adding a counterargument.", "That's fair. Addressing an opposing view will make our thesis stronger.", ["The reviewer lives downtown.", "I printed three copies.", "No, we don't have a dog."], "m", "ca"),
  ],
  c1: [
    respond("c1", "I worry that the correlation we found might actually reflect a confounding variable.", "Good point—we ought to run a regression controlling for income and age.", ["Yes, the table has blue borders.", "I worried about the weather too.", "We met after the conference."], "m", "us"),
    respond("c1", "Should we postpone the launch until the pilot data are fully audited?", "Reluctantly, yes. Publishing premature figures would undermine our credibility.", ["The launch pad is outdoors.", "I enjoy reading audits on weekends.", "No, I wasn't invited to dinner."], "f", "gb"),
    respond("c1", "The dean seemed receptive to our proposal, albeit cautious about the budget.", "Then let's draft a phased rollout plan that spreads the cost over two years.", ["The dean owns a red car.", "Our proposal is ten pages long.", "Yes, budgets contain numbers."], "m", "au"),
    respond("c1", "Isn't there a risk that simplifying the model strips away too much nuance?", "There is, so we should explicitly flag those limitations in the discussion section.", ["The model sits on shelf four.", "Nuance is hard to spell.", "Yes, I ran three miles."], "f", "ca"),
    respond("c1", "The two studies draw seemingly contradictory conclusions.", "True, though they used substantially different baselines to measure recovery.", ["Studies are written in English.", "I concluded the email with regards.", "No, both libraries stay open."], "m", "gb"),
    respond("c1", "I'd rather not rely exclusively on self-reported survey data.", "Fair enough—pairing it with objective transaction logs would strengthen validity.", ["Reports are saved as PDFs.", "I surveyed the whole building.", "Yes, data starts with D."], "f", "us"),
    respond("c1", "Have we accounted for potential attrition in the longitudinal cohort?", "We built in a fifteen-percent buffer, though we should still monitor monthly dropouts.", ["The cohort met in room twelve.", "Yes, I prefer short novels.", "Attrition sounds complicated."], "m", "ca"),
    respond("c1", "Your keynote ran a touch long—should we trim the Q&A block?", "No, audience engagement is crucial; I'll tighten my middle examples instead.", ["Keynotes happen in auditoriums.", "I trimmed the plants yesterday.", "Yes, clocks are round."], "f", "au"),
  ],
};

const ANNOUNCE_POOL: Record<ExamLevel, Ex[][]> = {
  b1: [
    [
      mc("b1", "listening", "Where will Thursday's guest lecture move?", ["Hall A", "Room 305 in the Arts Building", "The student cafeteria", "The outdoor plaza"], 1, "It moved to Room 305 in the Arts Building.", { say: sayHidden("Good afternoon, students. Please note that Thursday's guest lecture on photography has been moved from Hall A to Room 305 in the Arts Building because the projector is being repaired. The start time remains two thirty p.m. Free seating begins twenty minutes before the talk, and attendance counts toward your workshop credit.", { gender: "f", accent: "au", allowNotes: true }) }),
      mc("b1", "listening", "Why was the location changed?", ["Too many students signed up", "The projector is being repaired", "Hall A is flooded", "The speaker arrived late"], 1, "The projector in Hall A is being repaired.", { say: sayHidden("Good afternoon, students. Please note that Thursday's guest lecture on photography has been moved from Hall A to Room 305 in the Arts Building because the projector is being repaired. The start time remains two thirty p.m. Free seating begins twenty minutes before the talk, and attendance counts toward your workshop credit.", { gender: "f", accent: "au", allowNotes: true }) }),
    ],
    [
      mc("b1", "listening", "What should bicycle owners do before Friday?", ["Paint their bikes green", "Register their bicycles at the security desk", "Park bikes inside classrooms", "Buy a new helmet"], 1, "Unregistered bikes will be moved to the storage lot.", { say: sayHidden("Attention, campus residents. Beginning next Monday, all bicycles parked behind the dormitories must display a current university registration sticker. Stickers are free at the campus security desk all week. Any bike left without a sticker after Friday afternoon will be moved to the storage lot near the south gate.", { gender: "m", accent: "ca", allowNotes: true }) }),
      mc("b1", "listening", "How much does the registration sticker cost?", ["Nothing, it is free", "Five dollars", "Ten dollars", "Twenty dollars"], 0, "The announcement says stickers are free at the security desk.", { say: sayHidden("Attention, campus residents. Beginning next Monday, all bicycles parked behind the dormitories must display a current university registration sticker. Stickers are free at the campus security desk all week. Any bike left without a sticker after Friday afternoon will be moved to the storage lot near the south gate.", { gender: "m", accent: "ca", allowNotes: true }) }),
    ],
  ],
  b2: [
    [
      mc("b2", "listening", "Why will the online course portal be unavailable?", ["Hackers deleted student profiles", "Scheduled server upgrades", "A campus-wide power outage", "Holiday office closures"], 1, "IT is performing scheduled server upgrades overnight.", { say: sayHidden("Important notice from IT Services. This Saturday night between eleven p.m. and five a.m. Sunday, the online course portal will be offline for scheduled server upgrades. Assignments due Sunday evening are not affected, but students planning late-night submissions should download reading materials in advance. Email and campus Wi-Fi will continue operating normally during this window.", { gender: "m", accent: "gb", allowNotes: true }) }),
      mc("b2", "listening", "Which services will keep working normally?", ["Only grade uploads", "Email and campus Wi-Fi", "Only library room booking", "None of the campus systems"], 1, "Email and campus Wi-Fi will continue operating normally.", { say: sayHidden("Important notice from IT Services. This Saturday night between eleven p.m. and five a.m. Sunday, the online course portal will be offline for scheduled server upgrades. Assignments due Sunday evening are not affected, but students planning late-night submissions should download reading materials in advance. Email and campus Wi-Fi will continue operating normally during this window.", { gender: "m", accent: "gb", allowNotes: true }) }),
    ],
    [
      mc("b2", "listening", "Who is eligible for the peer-mentoring stipend?", ["Only first-year undergraduates", "Returning students who attended at least one orientation workshop", "Students from other universities", "Graduating seniors leaving campus"], 1, "Returning students who completed an orientation workshop qualify.", { say: sayHidden("Hello from the Student Leadership Office. Applications for next semester's paid peer-mentoring program close next Wednesday. Returning students with a good academic record who attended at least one orientation workshop are eligible to apply. Mentors lead small welcome groups for new international arrivals and receive a stipend along with priority housing selection.", { gender: "f", accent: "us", allowNotes: true }) }),
      mc("b2", "listening", "Besides a stipend, what benefit do mentors receive?", ["Free international flights", "Priority housing selection", "Automatic honors grades", "A private parking garage"], 1, "Mentors also get priority housing selection.", { say: sayHidden("Hello from the Student Leadership Office. Applications for next semester's paid peer-mentoring program close next Wednesday. Returning students with a good academic record who attended at least one orientation workshop are eligible to apply. Mentors lead small welcome groups for new international arrivals and receive a stipend along with priority housing selection.", { gender: "f", accent: "us", allowNotes: true }) }),
    ],
  ],
  c1: [
    [
      mc("c1", "listening", "What change is the research ethics board implementing?", ["Eliminating consent forms", "Requiring pre-registration of hypotheses and data protocols", "Stopping all undergraduate projects", "Releasing anonymous raw interviews publicly"], 1, "Investigators must submit pre-registration documents before recruiting participants.", { say: sayHidden("Attention, faculty investigators and graduate researchers. Starting next quarter, the university ethics board will introduce a streamlined pre-registration requirement for studies involving human participants. Teams must upload finalized hypotheses, anonymization protocols, and consent scripts at least three weeks prior to recruitment. While this adds brief planning time upfront, pilot testing showed it cut revision delays during final approval by nearly forty percent.", { gender: "f", accent: "ca", allowNotes: true }) }),
      mc("c1", "listening", "Why does the board view this policy favorably?", ["It eliminates all paperwork", "It significantly reduced revision delays during approval", "It lets teams skip anonymization", "It replaces peer review"], 1, "Pilot testing cut final approval revision delays by nearly 40 percent.", { say: sayHidden("Attention, faculty investigators and graduate researchers. Starting next quarter, the university ethics board will introduce a streamlined pre-registration requirement for studies involving human participants. Teams must upload finalized hypotheses, anonymization protocols, and consent scripts at least three weeks prior to recruitment. While this adds brief planning time upfront, pilot testing showed it cut revision delays during final approval by nearly forty percent.", { gender: "f", accent: "ca", allowNotes: true }) }),
    ],
    [
      mc("c1", "listening", "What is the main purpose of the symposium?", ["To sell new lab microscopes", "To connect climate modelers with urban policy makers", "To recruit first-year literature students", "To announce higher tuition fees"], 1, "It pairs climate modelers with city planners to bridge research and policy.", { say: sayHidden("Welcome to the annual Interdisciplinary Sustainability Symposium. This year's agenda explicitly pairs climate modelers with municipal policy makers to address the persistent gap between academic forecasts and actionable city budgets. Morning panels examine flood-risk projections, followed by afternoon working groups where attendees draft grant-ready pilot proposals. Please collect printed evaluation forms at the foyer before Friday's closing plenary.", { gender: "m", accent: "au", allowNotes: true }) }),
      mc("c1", "listening", "What happens during the afternoon sessions?", ["Guided tours of the museum", "Working groups drafting pilot proposals", "Silent library reading", "Student comedy performances"], 1, "Attendees collaborate in working groups on grant-ready pilot proposals.", { say: sayHidden("Welcome to the annual Interdisciplinary Sustainability Symposium. This year's agenda explicitly pairs climate modelers with municipal policy makers to address the persistent gap between academic forecasts and actionable city budgets. Morning panels examine flood-risk projections, followed by afternoon working groups where attendees draft grant-ready pilot proposals. Please collect printed evaluation forms at the foyer before Friday's closing plenary.", { gender: "m", accent: "au", allowNotes: true }) }),
    ],
  ],
};

const CONVOS: Record<ExamLevel, { turns: SayTurn[]; qs: [string, string[], number, string][] }[]> = {
  b1: [
    {
      turns: [
        { speaker: "Student", gender: "m", accent: "us", text: "Hi, the heating in my dorm room stopped working last night." },
        { speaker: "Staff", gender: "f", accent: "au", text: "I'm sorry to hear that. Which building and room number are you in?" },
        { speaker: "Student", gender: "m", accent: "us", text: "Oak Hall, room 214. It got pretty cold by morning." },
        { speaker: "Staff", gender: "f", accent: "au", text: "I'll send a technician right after lunch. Do you give permission to enter if you're in class?" },
        { speaker: "Student", gender: "m", accent: "us", text: "Yes, please go ahead. I'll leave my desk clear." },
      ],
      qs: [
        ["Why is the student contacting the housing office?", ["To change roommates", "To report broken heating in his room", "To pay rent", "To pick up a lost key"], 1, "The heating in Oak Hall room 214 stopped working."],
        ["When will the technician visit?", ["Immediately at dawn", "Right after lunch", "Next Monday", "In two weeks"], 1, "Staff says a technician will go right after lunch."],
        ["What does the student agree to?", ["Waiting outside in the rain", "Allowing entry while he is in class", "Repairing the heater himself", "Moving to another city"], 1, "He gives permission for the technician to enter if he is away."],
      ],
    },
    {
      turns: [
        { speaker: "Student", gender: "f", accent: "gb", text: "Excuse me, could I renew these two history books for another week?" },
        { speaker: "Librarian", gender: "m", accent: "ca", text: "Let me scan them. The first one is fine, no problem." },
        { speaker: "Student", gender: "f", accent: "gb", text: "Great! What about the second one?" },
        { speaker: "Librarian", gender: "m", accent: "ca", text: "Another student has placed a hold on it, so it's due back by Friday." },
        { speaker: "Student", gender: "f", accent: "gb", text: "Okay, I'll finish taking my notes tonight and return it tomorrow." },
      ],
      qs: [
        ["What does the student want to do?", ["Sell two old books", "Renew two history books", "Print a map", "Pay a late fee"], 1, "She asks to renew two history books for another week."],
        ["Why can't she renew the second book?", ["It is damaged", "Another student placed a hold on it", "It is missing pages", "The library is closing permanently"], 1, "Another student has reserved/placed a hold on it."],
        ["What will she do next?", ["Buy a copy online", "Finish her notes tonight and return it tomorrow", "Keep it for a month", "Lend it to her professor"], 1, "She plans to finish notes tonight and return it tomorrow."],
      ],
    },
  ],
  b2: [
    {
      turns: [
        { speaker: "Student", gender: "f", accent: "ca", text: "Hello, I noticed the deadline for the merit scholarship is next Friday, right?" },
        { speaker: "Advisor", gender: "m", accent: "us", text: "Actually, the portal closes next Thursday at midnight so our staff can verify transcripts on Friday." },
        { speaker: "Student", gender: "f", accent: "ca", text: "Oh, good thing I checked! Do I need an official paper transcript?" },
        { speaker: "Advisor", gender: "m", accent: "us", text: "No, an unofficial PDF download is enough for the initial round, plus your two-page personal statement." },
        { speaker: "Student", gender: "f", accent: "ca", text: "Perfect, I'll have a tutor review my statement tomorrow and submit early." },
      ],
      qs: [
        ["What mistake does the advisor correct?", ["The scholarship amount", "The exact closing day of the portal", "The student's major", "The office building"], 1, "The portal closes Thursday at midnight, not Friday."],
        ["What documents are needed for the initial round?", ["Two paper letters only", "An unofficial PDF transcript and a two-page statement", "Passport photos", "Final exam scores"], 1, "An unofficial PDF transcript plus a two-page personal statement."],
        ["How does the student plan to prepare?", ["Skip the application", "Ask a tutor to review her statement tomorrow", "Wait until Friday afternoon", "Mail a paper letter"], 1, "She will get a tutor review tomorrow and submit early."],
      ],
    },
    {
      turns: [
        { speaker: "Student", gender: "m", accent: "au", text: "Hi, I'm transferring back from my semester abroad in Madrid, and two economics credits aren't showing up." },
        { speaker: "Staff", gender: "f", accent: "gb", text: "Let me look at your folder. We received your transcript, but the syllabi for those two courses are missing." },
        { speaker: "Student", gender: "m", accent: "au", text: "Ah, do they need the full syllabus or just the course description?" },
        { speaker: "Staff", gender: "f", accent: "gb", text: "The department chair needs the weekly reading list and grading breakdown to verify equivalence." },
        { speaker: "Student", gender: "m", accent: "au", text: "Got it, I saved both PDFs on my laptop—I'll email them to you right after this meeting." },
      ],
      qs: [
        ["Why haven't the two economics credits appeared?", ["The student failed them", "Course syllabi are missing from the folder", "Madrid never sent any record", "The courses were free workshops"], 1, "The transcript arrived, but the syllabi are missing."],
        ["What specifically does the department chair need to see?", ["Photos of the lecture hall", "The weekly reading list and grading breakdown", "The student's flight receipts", "Only the professor's email"], 1, "The chair verifies equivalence via weekly readings and grading breakdown."],
        ["What does the student realize?", ["He must retake the classes immediately", "He already has the required PDFs on his laptop", "He lost his passport", "He forgot to register"], 1, "He saved both PDFs on his laptop and will email them."],
      ],
    },
  ],
  c1: [
    {
      turns: [
        { speaker: "Student", gender: "f", accent: "us", text: "Dr. Chen, the mass spectrometer kept giving drifting baseline readings during our morning runs." },
        { speaker: "Supervisor", gender: "m", accent: "au", text: "Hmm, did you swap the inlet septum before calibrating?" },
        { speaker: "Student", gender: "f", accent: "us", text: "I did, and I purged the line with helium for twenty minutes, yet the drift persisted." },
        { speaker: "Supervisor", gender: "m", accent: "au", text: "Then it's likely a vacuum leak rather than sample contamination. Lock down afternoon runs and submit an urgent ticket to engineering—we can't risk compromising your control samples." },
        { speaker: "Student", gender: "f", accent: "us", text: "Understood. While they inspect it, I'll finish auditing last week's clean datasets instead." },
      ],
      qs: [
        ["What problem did the student encounter?", ["A broken computer monitor", "Drifting baseline readings on the spectrometer", "Missing chemical labels", "No helium left in storage"], 1, "The mass spectrometer produced drifting baseline readings."],
        ["Why does the supervisor suspect a vacuum leak?", ["The student skipped helium purging", "Swapping parts and purging didn't stop the drift", "The room lost electricity", "He spilled water on the machine"], 1, "Maintenance steps failed, pointing toward a vacuum leak instead of contamination."],
        ["What is the student's fallback plan?", ["Run more samples anyway", "Audit last week's clean datasets", "Cancel the entire semester", "Buy a new spectrometer"], 1, "She will analyze previously collected clean datasets."],
      ],
    },
    {
      turns: [
        { speaker: "Researcher", gender: "m", accent: "ca", text: "We're short about twelve hundred dollars on our undergraduate field-research grant for the coastal bird survey." },
        { speaker: "Director", gender: "f", accent: "gb", text: "Have you considered cutting the rented boat days from six down to four?" },
        { speaker: "Researcher", gender: "m", accent: "ca", text: "We looked at that, but losing two days would weaken our statistical power during peak migration." },
        { speaker: "Director", gender: "f", accent: "gb", text: "Fair point. Keep the six days, and let's co-sponsor the boat fuel with the marine biology department's outreach fund." },
        { speaker: "Researcher", gender: "m", accent: "ca", text: "That keeps our dataset intact—I'll draft the brief partnership memo before noon." },
      ],
      qs: [
        ["Why does the researcher push back against reducing boat days?", ["He dislikes working indoors", "It would reduce statistical power during peak migration", "The boat rental forbids four-day trips", "He wants extra vacation time"], 1, "Cutting two survey days hurts sample strength during peak migration."],
        ["How do they resolve the budget gap?", ["By canceling the survey", "By co-sponsoring fuel costs with another department's fund", "By paying out of pocket", "By doubling student tuition"], 1, "They partner with the marine biology outreach fund."],
        ["What does the researcher offer to do immediately?", ["Book flights abroad", "Draft a short partnership memo before noon", "Change the research topic", "Buy a boat"], 1, "He will send the partnership memo before noon."],
      ],
    },
  ],
};

const LECTURES: Record<ExamLevel, { text: string; gender: VoiceGender; accent: VoiceAccent; qs: [string, string[], number, string][] }[]> = {
  b1: [
    {
      text: "Every autumn, millions of small songbirds fly thousands of miles south without getting lost. How do they navigate so accurately? Scientists discovered that birds combine several clues at the same time. During the day, they use the position of the sun as a compass. At night, they follow patterns of bright stars around the North Star. Amazingly, many species can also sense Earth's magnetic field, almost like having a built-in GPS inside their eyes or beaks. When heavy clouds hide the sky, that magnetic sense helps them stay on course until the weather clears.",
      gender: "f",
      accent: "us",
      qs: [
        ["What is the main topic of the lecture?", ["What songbirds eat in winter", "How migratory birds navigate long distances", "Why birds build nests in cities", "How clouds form during autumn"], 1, "The lecture explains the clues birds use to navigate."],
        ["How do birds navigate at night?", ["By smelling flowers", "By following star patterns around the North Star", "By listening to ocean waves", "By following airplanes"], 1, "At night they use patterns of stars around the North Star."],
        ["Why is Earth's magnetic field especially useful?", ["It warms up their feathers", "It guides them when clouds hide the sky", "It speeds up their wings", "It helps them catch insects"], 1, "Magnetic sensing keeps them on track during cloudy weather."],
      ],
    },
    {
      text: "Long before paper money appeared in Europe, merchants in Song Dynasty China created the world's first government-backed banknotes over a thousand years ago. At first, traders used heavy strings of iron coins to pay for silk and tea. Carrying hundreds of coins across long mountain roads was slow and dangerous. So local merchants started leaving their coins with trusted shops and carrying light paper receipts instead. Soon, people realized the receipts themselves could be traded like money. Eventually, the Song government took control of printing the notes to keep their value stable and prevent fake copies.",
      gender: "m",
      accent: "ca",
      qs: [
        ["Why did Song Dynasty traders stop carrying iron coins everywhere?", ["Coins were illegal in cities", "Coins were heavy, slow, and risky to transport", "Tea sellers rejected metal", "Mountains had no roads"], 1, "Heavy strings of iron coins were hard and dangerous to carry."],
        ["What were the first paper notes originally?", ["Royal invitations", "Receipts for coins left at trusted shops", "Paintings of silk", "Tax fines"], 1, "They started as paper receipts issued by deposit shops."],
        ["Why did the government later manage printing?", ["To make coins heavier", "To keep note values stable and prevent fakes", "To stop all trade", "To sell paper abroad"], 1, "Central printing protected stability and prevented counterfeiting."],
      ],
    },
  ],
  b2: [
    {
      text: "Many students believe they save time by answering text messages while reading dense textbooks. Cognitive psychologists call this belief a myth. Our brains do not truly run two attention-heavy tasks simultaneously; instead, they switch rapidly back and forth. Every switch carries what researchers call a 'switching cost'—a brief moment when working memory has to dump one set of instructions and reload the next. Over an hour, those tiny delays can eat up twenty to forty percent of your productive time and reduce comprehension sharply. Working in uninterrupted twenty-five-minute blocks, with notifications silenced, consistently yields higher recall and fewer careless mistakes.",
      gender: "f",
      accent: "au",
      qs: [
        ["What is the professor's main point about multitasking?", ["It makes studying twice as fast", "Rapid task-switching wastes time and lowers comprehension", "Only young people can multitask safely", "Texting improves memory"], 1, "Switching costs consume 20–40% of productive time and hurt comprehension."],
        ["What happens during a 'switching cost'?", ["The brain sleeps for five minutes", "Working memory resets from one task to another", "The eyes stop blinking", "Phones drain battery faster"], 1, "Working memory must unload one task's context and reload another's."],
        ["What practical habit does the speaker recommend?", ["Studying with two screens on", "Uninterrupted 25-minute blocks with silent notifications", "Reading only late at night", "Checking messages every five minutes"], 1, "Focused 25-minute blocks boost recall and cut errors."],
      ],
    },
    {
      text: "If you visit Reykjavik in midwinter, you might notice that sidewalks stay free of ice even without heavy snowplows. The secret lies deep beneath the island. Iceland sits directly on a boundary where two tectonic plates are pulling apart, pushing magma unusually close to the surface. Engineers tap into naturally heated underground water and pipe it directly through city buildings for home heating—and even underneath pavements to melt snow. Today, roughly ninety percent of Icelandic homes rely on geothermal heat, slashing imported fossil-fuel bills and providing reliable energy regardless of Arctic wind or winter darkness.",
      gender: "m",
      accent: "gb",
      qs: [
        ["Why is underground heat easily accessible in Iceland?", ["Massive forests trap warmth", "Two tectonic plates pull apart, bringing magma closer to the surface", "The ocean around Iceland boils", "Solar panels heat the soil"], 1, "Iceland sits on a divergent plate boundary with shallow magma."],
        ["What example shows geothermal heat used outdoors?", ["Heating swimming beaches all year", "Piping warm water underneath sidewalks to melt snow", "Drying wheat fields", "Warming airport airplanes"], 1, "Heated pipes beneath sidewalks keep them ice-free."],
        ["Why is this energy especially valuable in winter?", ["It needs no wind or sunlight", "It lowers ocean tides", "It produces free plastic", "It eliminates rain"], 0, "Unlike wind or solar, geothermal heat is steady in Arctic winter darkness."],
      ],
    },
  ],
  c1: [
    {
      text: "Traditional economics once modeled humans as cool-headed calculators who weigh gains and losses identically. Behavioral economists overturned that assumption with the concept of loss aversion. Experiments show that losing one hundred dollars hurts roughly twice as much psychologically as gaining one hundred dollars feels good. This asymmetry explains why investors cling to falling stocks far too long—selling locks in the pain of a loss—and why free-trial subscriptions work so effectively. Once customers hold a service for thirty days, canceling feels like losing something they already own, rather than simply choosing not to buy it. Understanding loss aversion helps both policy makers and consumers spot subtle nudges in everyday contracts.",
      gender: "m",
      accent: "us",
      qs: [
        ["What is 'loss aversion'?", ["Preferring stocks over cash always", "The tendency to feel losses roughly twice as intensely as equal gains", "Forgetting how much money was spent", "Saving exclusively for retirement"], 1, "A $100 loss feels roughly twice as painful as a $100 gain feels pleasant."],
        ["Why does the professor discuss free-trial subscriptions?", ["To advertise a video service", "To show how canceling feels like a psychological loss", "To prove consumers dislike free items", "To explain banking law"], 1, "Free trials exploit loss aversion by creating a sense of ownership."],
        ["What broader implication does the professor draw?", ["Economics is impossible to study", "Recognizing the bias helps people notice subtle nudges in contracts", "Governments should ban trials", "Investors never read reports"], 1, "Awareness helps policy makers and consumers recognize behavioral nudges."],
      ],
    },
    {
      text: "In Harare, Zimbabwe, an office complex called Eastgate Centre maintains comfortable indoor temperatures all year without conventional air conditioning, cutting energy consumption by nearly ninety percent compared with similar buildings. Architect Mick Pearce drew inspiration from an unlikely engineer: local termite mounds. Termites cultivate delicate fungi inside their mounds that require constant temperature and humidity despite scorching desert days and chilly nights. They achieve this by building tall chimneys and porous walls that draw cool night air inside and vent warm air upward as temperatures rise. By mimicking that passive airflow—using masonry that stores night coolness and releasing it slowly during the day—Eastgate demonstrates how biomimicry can curb urban cooling emissions.",
      gender: "m",
      accent: "au",
      qs: [
        ["What remarkable result did Eastgate Centre achieve?", ["Zero construction costs", "Nearly 90% lower energy use without conventional A/C", "Indoor rainfall every afternoon", "Twice the height of nearby towers"], 1, "It cuts energy use by nearly 90% relative to conventional buildings."],
        ["Why do termites regulate temperature inside their mounds?", ["To attract predators", "To protect the delicate fungi they farm inside", "To melt sand into brick", "To store rainwater"], 1, "Their farmed fungi demand steady temperature and humidity."],
        ["How does the building copy the termite mound?", ["With underground electric fans", "By storing cool night air in masonry and passively venting warm air upward", "By spraying water on glass roofs", "By shutting windows permanently"], 1, "Passive chimneys and thermal mass mirror the mound's natural airflow."],
      ],
    },
  ],
};

// =========================================================================
// 4) SPEAKING — LISTEN & REPEAT (24) + TAKE AN INTERVIEW (3 sets × 4 = 12)
// =========================================================================
const REPEAT_POOL: Record<ExamLevel, Ex[]> = {
  b1: [
    repeat("b1", "The shuttle leaves every fifteen minutes.", "f", "us"),
    repeat("b1", "Please leave your jacket near the door.", "m", "gb"),
    repeat("b1", "Can I pay by card or phone?", "f", "au"),
    repeat("b1", "The exam room is on the fourth floor.", "m", "ca"),
    repeat("b1", "I need more time to finish this chapter.", "f", "gb"),
    repeat("b1", "Students should arrive ten minutes before the test.", "m", "us"),
    repeat("b1", "Let's meet outside the main library at noon.", "f", "ca"),
    repeat("b1", "This quiet room helps me focus much better.", "m", "au"),
  ],
  b2: [
    repeat("b2", "Please double-check the deadline on the course portal.", "m", "us"),
    repeat("b2", "Group projects work best when roles are clearly assigned.", "f", "au"),
    repeat("b2", "The professor recommended citing two peer-reviewed articles.", "m", "gb"),
    repeat("b2", "Public transit becomes more reliable during peak revision week.", "f", "ca"),
    repeat("b2", "Comparing two cities reveals clearer evidence than guessing.", "m", "au"),
    repeat("b2", "Our survey data indicate a steady shift toward hybrid study.", "f", "us"),
    repeat("b2", "Make sure every slide summarizes one clear takeaway.", "m", "ca"),
    repeat("b2", "Regular review sessions prevent stress before final exams.", "f", "gb"),
  ],
  c1: [
    repeat("c1", "Although the pilot sample was small, the findings remain statistically significant.", "f", "gb"),
    repeat("c1", "Researchers must control for confounding variables before claiming causation.", "m", "us"),
    repeat("c1", "Expanding urban tree canopies substantially mitigates extreme summer heat.", "f", "au"),
    repeat("c1", "Transparent disclosure builds credibility whenever digital tools assist writing.", "m", "ca"),
    repeat("c1", "Grid-scale storage complements wind and solar by bridging cloudy weeks.", "f", "us"),
    repeat("c1", "Corrugated limestone seating suppresses low-frequency noise across the theater.", "m", "gb"),
    repeat("c1", "Pilot testing cut final ethics approval delays by nearly forty percent.", "f", "ca"),
    repeat("c1", "Balancing heritage preservation with dense housing requires nuanced city policy.", "m", "au"),
  ],
};

const INTERVIEW_SETS: Record<ExamLevel, Ex[]> = {
  b1: [
    {
      t: "essay", level: "b1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "f", minWords: 45,
      stem: "Where do you usually like to study, and why does that place work well for you?",
      context: "Take an Interview (1/4) · 45 s · No preparation time.",
      targetTip: "Give the place + 2 clear reasons + 1 brief example.",
      checks: [
        { label: "Names a study place", re: "\\b(library|home|room|cafe|desk|quiet)\\b" },
        { label: "Gives a reason", re: "\\b(because|since|so|helps?|focus|quiet|concentrate)\\b" },
        { label: "Uses a concrete detail", re: "\\b(for example|usually|every day|desk|headphones|morning|night)\\b" },
      ],
      model: "I usually study at my desk in a quiet corner of the library. It works well for me because there are fewer distractions than at home, and everyone around me is also focused. For example, when I turn off my phone and wear headphones, I can finish my reading notes much faster.",
    },
    {
      t: "essay", level: "b1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "m", minWords: 45,
      stem: "Do you prefer studying alone or in a small group? Explain your preference.",
      context: "Take an Interview (2/4) · 45 s · No preparation time.",
      targetTip: "Pick one side clearly and mention one situation where the other helps.",
      checks: [
        { label: "Clear preference", re: "\\b(prefer|like|rather|alone|group)\\b" },
        { label: "Connector", re: "\\b(however|although|because|for example|also|while)\\b" },
        { label: "Specific benefit", re: "\\b(pace|questions|focus|ideas|explain|review)\\b" },
      ],
      model: "I prefer studying alone first because I can move at my own pace and repeat difficult vocabulary until it sticks. However, reviewing in a small group before an exam is also useful, because explaining an idea to a friend helps me see whether I really understand it.",
    },
    {
      t: "essay", level: "b1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "f", minWords: 45,
      stem: "What is one daily habit that helps you stay organized during a busy week?",
      context: "Take an Interview (3/4) · 45 s · No preparation time.",
      targetTip: "Describe the habit, when you do it, and the result.",
      checks: [
        { label: "Names a habit", re: "\\b(list|plan|calendar|note|schedule|alarm|morning|night)\\b" },
        { label: "Explains result", re: "\\b(help|avoid|stress|remember|finish|time|ready)\\b" },
        { label: "Time marker", re: "\\b(every|morning|evening|before|after|week|day)\\b" },
      ],
      model: "Every evening, I spend five minutes writing my top three tasks for the next day on a small list. This simple habit keeps me calm because I know exactly where to start in the morning. As a result, I rarely forget deadlines even during very busy weeks.",
    },
    {
      t: "essay", level: "b1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "m", minWords: 45,
      stem: "If you could learn any new practical skill this year, what would you choose?",
      context: "Take an Interview (4/4) · 45 s · No preparation time.",
      targetTip: "State the skill, why it matters now, and how you would practice.",
      checks: [
        { label: "Uses conditional", re: "\\b(would|could|choose|learn)\\b" },
        { label: "Gives a reason", re: "\\b(because|useful|help|future|work|travel)\\b" },
        { label: "Practice plan", re: "\\b(practice|daily|course|video|class|week)\\b" },
      ],
      model: "If I could choose one skill, I would learn to speak Mandarin Chinese more confidently. It is very useful because I plan to travel and study in China, where ordering food and taking the metro require daily communication. I would practice twenty minutes every morning with audio dialogues.",
    },
  ],
  b2: [
    {
      t: "essay", level: "b2", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "f", minWords: 55,
      stem: "How has technology changed the way students learn languages compared to ten years ago?",
      context: "Take an Interview (1/4) · 45 s · Target Band 4.5+.",
      targetTip: "Contrast past vs. present clearly with a concrete example.",
      checks: [
        { label: "Contrast word", re: "\\b(while|whereas|however|compared|used to|before|now|today)\\b" },
        { label: "Concrete tool", re: "\\b(app|audio|phone|video|ai|online|podcast|flashcard)\\b" },
        { label: "Balanced point", re: "\\b(still|important|practice|real|speak|however|although)\\b" },
      ],
      model: "Technology has made language practice far more accessible and interactive than it was a decade ago. Whereas students previously depended mainly on textbooks and fixed classes, learners today can listen to natural accents on their phones and record themselves speaking immediately. Still, real-life conversations remain essential for building true confidence.",
    },
    {
      t: "essay", level: "b2", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "m", minWords: 55,
      stem: "Should universities teach students how to use AI tools critically rather than banning them?",
      context: "Take an Interview (2/4) · 45 s · Target Band 4.5+.",
      targetTip: "Acknowledge the risk, then defend guided use with a workplace link.",
      checks: [
        { label: "Clear stance", re: "\\b(think|believe|agree|should|teach|ban)\\b" },
        { label: "Risk or counterpoint", re: "\\b(although|however|risk|cheat|lazy|depend|critical)\\b" },
        { label: "Future / workplace link", re: "\\b(job|work|career|future|edit|verify|skill)\\b" },
      ],
      model: "I believe universities should teach critical AI use rather than enforce blanket bans. Although over-reliance can weaken writing habits, future workplaces will expect graduates to verify and improve automated drafts. Therefore, guiding students to disclose prompts and defend their own reasoning prepares them much better for real careers.",
    },
    {
      t: "essay", level: "b2", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "f", minWords: 55,
      stem: "What challenge do students face most often when moving to a new country, and how can they adapt?",
      context: "Take an Interview (3/4) · 45 s · Target Band 4.5+.",
      targetTip: "Name 1 specific challenge + 2 practical solutions.",
      checks: [
        { label: "Names challenge", re: "\\b(language|culture|lonely|homesick|money|transport|barrier|adapt)\\b" },
        { label: "Practical advice", re: "\\b(club|routine|ask|neighbor|local|practice|join|explore)\\b" },
        { label: "Connector", re: "\\b(for example|therefore|however|first|also|because)\\b" },
      ],
      model: "The biggest challenge is often navigating everyday routines in an unfamiliar language, such as banking, transit, or visiting a clinic. To adapt smoothly, newcomers should prepare key phrases beforehand and join campus clubs to meet local friends. For example, practicing daily errands with classmates builds confidence within just a few weeks.",
    },
    {
      t: "essay", level: "b2", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "m", minWords: 55,
      stem: "Do you think standardized exams measure real-world communication accurately? Why or why not?",
      context: "Take an Interview (4/4) · 45 s · Target Band 4.5+.",
      targetTip: "Give a nuanced view: what exams capture well vs. what they miss.",
      checks: [
        { label: "Balanced stance", re: "\\b(partly|however|although|while|both|fair|limited)\\b" },
        { label: "Exam strength", re: "\\b(consistent|measure|compare|structure|vocab|listen|time)\\b" },
        { label: "Limitation", re: "\\b(stress|nervous|real|spontaneous|culture|pressure|perfect)\\b" },
      ],
      model: "Standardized exams are partly accurate because they give universities a consistent way to compare reading, listening, and structured speaking under pressure. However, a strict timer cannot capture every aspect of real-world communication, such as building rapport over time. Combining test scores with practical interviews usually gives the fairest picture.",
    },
  ],
  c1: [
    {
      t: "essay", level: "c1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "f", minWords: 60,
      stem: "When cities face both rising heat and housing shortages, which urban project should take priority?",
      context: "Take an Interview (1/4) · 45 s · Target Band 5.0–5.5.",
      targetTip: "Frame a synthesis instead of a false either/or choice.",
      checks: [
        { label: "Evaluates trade-off", re: "\\b(both|trade-?off|although|while|balance|priority|however)\\b" },
        { label: "Concrete urban feature", re: "\\b(green roof|tree|transit|density|shade|apartment|cooling)\\b" },
        { label: "Cohesive ending", re: "\\b(therefore|ultimately|consequently|long-?term|sustainable)\\b" },
      ],
      model: "Rather than treating heat mitigation and housing as mutually exclusive, cities should prioritize dense apartments built with passive cooling and green roofs near transit hubs. Building upward lowers land pressure, while street trees and reflective surfaces curb energy demand. Ultimately, integrating both goals delivers stronger long-term resilience.",
    },
    {
      t: "essay", level: "c1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "m", minWords: 60,
      stem: "Has remote work strengthened or weakened creativity inside global teams?",
      context: "Take an Interview (2/4) · 45 s · Target Band 5.0–5.5.",
      targetTip: "Distinguish deep individual focus from spontaneous collaboration.",
      checks: [
        { label: "Nuanced distinction", re: "\\b(depends?|individual|spontaneous|focus|hybrid|both|while)\\b" },
        { label: "Concrete mechanism", re: "\\b(brainstorm|meeting|time zone|async|quiet|diverse|talent)\\b" },
        { label: "Connector", re: "\\b(however|furthermore|consequently|for instance|nevertheless)\\b" },
      ],
      model: "Remote work has reshaped creativity rather than simply weakening it. On one hand, hiring across borders introduces diverse perspectives and gives specialists uninterrupted time for deep thinking. Nevertheless, spontaneous brainstorming often suffers on video calls. Consequently, hybrid schedules that reserve in-person retreats for early ideation work remarkably well.",
    },
    {
      t: "essay", level: "c1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "f", minWords: 60,
      stem: "What responsibility do scientists have to communicate uncertainty honestly to the public?",
      context: "Take an Interview (3/4) · 45 s · Target Band 5.0–5.5.",
      targetTip: "Explain why transparency builds lasting trust.",
      checks: [
        { label: "Addresses trust", re: "\\b(trust|credib|public|honest|transparen)\\b" },
        { label: "Contrasts risk", re: "\\b(however|although|overstat|confus|panic|false|exaggerat)\\b" },
        { label: "Clear closing", re: "\\b(therefore|ultimately|long-?term|policy|decision)\\b" },
      ],
      model: "Scientists have an essential duty to state uncertainty clearly, even when audiences prefer simple answers. Overstating early findings may gain short-term attention, yet subsequent revisions erode public trust. Explaining confidence ranges honestly enables policy makers and citizens to make informed decisions and view science as genuinely credible.",
    },
    {
      t: "essay", level: "c1", section: "speaking", kind: "interview", voice: true, timeLimitSec: 45, voiceGender: "m", minWords: 60,
      stem: "Should public funding favor immediate practical technology or long-term basic research?",
      context: "Take an Interview (4/4) · 45 s · Target Band 5.0–5.5.",
      targetTip: "Use a historical or scientific link showing basic research feeds practical tools.",
      checks: [
        { label: "Addresses both types", re: "\\b(basic|applied|practical|immediate|long-?term|both)\\b" },
        { label: "Cohesive connector", re: "\\b(however|moreover|therefore|for example|without|while)\\b" },
        { label: "Historical/tech link", re: "\\b(breakthrough|battery|medicine|internet|private|industry|discover)\\b" },
      ],
      model: "While applied technology solves urgent problems quickly, public budgets must safeguard long-term basic research. Private companies rarely invest in discoveries with uncertain payoffs decades away, yet breakthroughs like modern batteries and medical imaging grew directly out of fundamental physics. Therefore, funding a balanced portfolio protects future innovation.",
    },
  ],
};

// =========================================================================
// 5) WRITING — BUILD A SENTENCE (24) + EMAIL (6) + DISCUSSION (6)
// =========================================================================
const BUILD_POOL: Record<ExamLevel, Ex[]> = {
  b1: [
    build("b1", "What time did the store close?", ["It", "closed", "at", "eight", "last", "night"], ["closes"], "It closed at eight last night"),
    build("b1", "Where is the bus stop?", ["It", "is", "right", "across", "from", "the", "bank"], ["between"], "It is right across from the bank"),
    build("b1", "Why did you buy that jacket?", ["Because", "winter", "gets", "very", "cold", "here"], ["got"], "Because winter gets very cold here"),
    build("b1", "Have you eaten lunch yet?", ["No,", "I", "haven't", "had", "time", "yet"], ["didn't"], "No, I haven't had time yet"),
    build("b1", "Who helped you fix the laptop?", ["My", "brother", "fixed", "it", "for", "me"], ["to"], "My brother fixed it for me"),
    build("b1", "Are you ready for the trip?", ["Almost,", "I", "just", "need", "to", "pack"], ["packing"], "Almost, I just need to pack"),
    build("b1", "How often do you practice speaking?", ["I", "practice", "for", "twenty", "minutes", "daily"], ["during"], "I practice for twenty minutes daily"),
    build("b1", "Which train should we take?", ["We", "should", "take", "the", "express", "line"], ["to take"], "We should take the express line"),
  ],
  b2: [
    build("b2", "What did Maya ask the librarian?", ["She", "asked", "whether", "the", "book", "was", "available"], ["is"], "She asked whether the book was available"),
    build("b2", "Why was the field trip canceled?", ["It", "was", "canceled", "due", "to", "heavy", "rain"], ["because"], "It was canceled due to heavy rain"),
    build("b2", "How can I save electricity?", ["Turning", "off", "unused", "lights", "saves", "energy"], ["save"], "Turning off unused lights saves energy"),
    build("b2", "When will the repairs finish?", ["They", "are", "expected", "to", "finish", "by", "Friday"], ["finishing"], "They are expected to finish by Friday"),
    build("b2", "What should we do before submitting?", ["We", "had", "better", "check", "every", "source"], ["to check"], "We had better check every source"),
    build("b2", "Why did scores improve?", ["Students", "who", "slept", "well", "recalled", "more"], ["which"], "Students who slept well recalled more"),
    build("b2", "Would you accept that offer?", ["I", "would", "accept", "if", "salary", "were", "fair"], ["is"], "I would accept if salary were fair"),
    build("b2", "What did the article highlight?", ["It", "highlighted", "how", "important", "early", "planning", "is"], ["is planning"], "It highlighted how important early planning is"),
  ],
  c1: [
    build("c1", "How did the panel respond?", ["Seldom", "have", "we", "seen", "such", "thorough", "evidence"], ["we have"], "Seldom have we seen such thorough evidence"),
    build("c1", "Why did researchers pause the trial?", ["Had", "they", "continued,", "results", "would", "be", "skewed"], ["if"], "Had they continued, results would be skewed"),
    build("c1", "What explains the sudden decline?", ["Little", "did", "planners", "anticipate", "shifting", "commute", "habits"], ["planners did"], "Little did planners anticipate shifting commute habits"),
    build("c1", "How do green roofs help?", ["By", "absorbing", "sunlight,", "they", "keep", "rooms", "cooler"], ["absorb"], "By absorbing sunlight, they keep rooms cooler"),
    build("c1", "What did the reviewer urge?", ["She", "recommended", "that", "we", "broaden", "our", "sample"], ["broadened"], "She recommended that we broaden our sample"),
    build("c1", "Why was the building praised?", ["Designed", "around", "airflow,", "it", "needs", "no", "chillers"], ["designing"], "Designed around airflow, it needs no chillers"),
    build("c1", "What makes the study convincing?", ["Not", "until", "replicated", "was", "the", "effect", "accepted"], ["the effect was"], "Not until replicated was the effect accepted"),
    build("c1", "How should policy balance costs?", ["Rather", "than", "cutting", "service,", "agencies", "adjusted", "fares"], ["to cut"], "Rather than cutting service, agencies adjusted fares"),
  ],
};

const EMAIL_POOL: Record<ExamLevel, Ex[]> = {
  b1: [
    {
      t: "essay", level: "b1", section: "writing", kind: "email", timeLimitSec: 420, voiceGender: "f", minWords: 70,
      stem: "Write an email to your dormitory office asking to change rooms because your current room is too noisy at night.",
      context: "Include: greeting, reason, polite request, and closing. · 7 minutes.",
      targetTip: "Keep the tone polite ('Would it be possible to...'). Aim for 70–100 clear words.",
      checks: [
        { label: "Greeting", re: "\\b(dear|hello|hi)\\b" },
        { label: "Explains noise problem", re: "\\b(noisy|noise|loud|sleep|study|night)\\b" },
        { label: "Polite request", re: "\\b(could|would|possible|change|move|another room)\\b" },
        { label: "Closing", re: "\\b(thank|best|regards|sincerely)\\b" },
      ],
      model: "Dear Housing Office,\nI am writing from Oak Hall, room 302. For the past two weeks, loud music from the hallway has made it very difficult for me to sleep and prepare for my morning classes. I have tried using earplugs, but the noise still wakes me up. Would it be possible to move to a quieter room on an upper floor if one opens up?\nThank you for your help.\nBest regards,\nDaniel",
    },
    {
      t: "essay", level: "b1", section: "writing", kind: "email", timeLimitSec: 420, voiceGender: "m", minWords: 70,
      stem: "Write an email to a classmate asking to borrow notes from a lecture you missed because of a medical appointment.",
      context: "Include: greeting, brief explanation, offer to return the favor, and closing. · 7 minutes.",
      targetTip: "Mention the exact class/day so your classmate knows which notes to send.",
      checks: [
        { label: "Greeting", re: "\\b(hi|hello|dear)\\b" },
        { label: "Reason for absence", re: "\\b(missed|absent|doctor|appointment|clinic|sick)\\b" },
        { label: "Asks for notes", re: "\\b(notes|slides|photo|share|borrow|send)\\b" },
        { label: "Closing & thanks", re: "\\b(thank|thanks|best|see you)\\b" },
      ],
      model: "Hi Sofia,\nI hope your week is going well. I had to miss our Tuesday history lecture because I had a morning dental appointment that I could not move. Could you please share photos of your notes when you have a free moment? I would be happy to buy you coffee or send you my study guide before the midterm.\nThanks so much,\nDaniel",
    },
  ],
  b2: [
    {
      t: "essay", level: "b2", section: "writing", kind: "email", timeLimitSec: 420, voiceGender: "m", minWords: 90,
      stem: "Write an email to a museum coordinator proposing a student volunteer visit for your campus photography club.",
      context: "Explain who you are, propose dates, ask about group guidelines, and close formally. · 7 minutes.",
      targetTip: "Use clear paragraph breaks and polite indirect questions ('Could you let us know whether...').",
      checks: [
        { label: "Formal greeting", re: "\\b(dear|hello)\\b" },
        { label: "Group purpose", re: "\\b(club|photography|volunteer|visit|students|group)\\b" },
        { label: "Proposes date/time", re: "\\b(next|saturday|friday|week|date|month|april|may|march)\\b" },
        { label: "Asks logistics", re: "\\b(camera|rule|guideline|fee|cost|permit|confirm|whether)\\b" },
      ],
      model: "Dear Ms. Carter,\nI am the coordinator of the University Photography Club, a group of twenty students interested in architectural documentation. We would love to arrange a guided volunteer visit next Saturday morning to help photograph your upcoming community exhibition for social media. Could you let us know whether tripods and flash photography are permitted inside the galleries, and whether a small booking form is required? Please feel free to suggest an alternative date if needed.\nThank you for your time and consideration.\nBest regards,\nDaniel",
    },
    {
      t: "essay", level: "b2", section: "writing", kind: "email", timeLimitSec: 420, voiceGender: "f", minWords: 90,
      stem: "Write an email to a conference organizer requesting to switch your accepted poster presentation to a short online talk.",
      context: "Explain the unexpected travel issue, reassure them you will prepare carefully, and thank them. · 7 minutes.",
      targetTip: "Sound professional, concise, and solution-oriented.",
      checks: [
        { label: "Formal opening", re: "\\b(dear|hello)\\b" },
        { label: "States conflict", re: "\\b(visa|flight|travel|delay|cancel|unexpected|unable)\\b" },
        { label: "Proposes alternative", re: "\\b(online|remote|virtual|video|record|switch|talk)\\b" },
        { label: "Professional closing", re: "\\b(sincerely|regards|thank|appreciate)\\b" },
      ],
      model: "Dear Conference Committee,\nThank you again for accepting my poster on urban cooling strategies. Unfortunately, an unexpected visa processing delay means I will be unable to travel internationally in time for the event. Would it be possible to switch my contribution to a five-minute online presentation or submit a pre-recorded video instead? I am fully prepared to join the live Q&A session remotely so attendees can still discuss my findings.\nThank you for considering this accommodation.\nSincerely,\nDaniel",
    },
  ],
  c1: [
    {
      t: "essay", level: "c1", section: "writing", kind: "email", timeLimitSec: 420, voiceGender: "f", minWords: 105,
      stem: "Write an email to a journal editor politely questioning two conflicting comments from peer reviewers and proposing a constructive revision.",
      context: "Acknowledge the feedback, identify the contradiction clearly, and offer a clear plan. · 7 minutes.",
      targetTip: "C1 tone: diplomatic, precise, zero defensiveness ('While we appreciate...').",
      checks: [
        { label: "Diplomatic gratitude", re: "\\b(appreciate|grateful|thank|constructive|thoughtful)\\b" },
        { label: "Identifies contradiction", re: "\\b(conflict|contradict|however|whereas|on one hand|reviewer)\\b" },
        { label: "Proposes concrete revision", re: "\\b(propose|plan|revise|supplement|appendix|clarify|option)\\b" },
        { label: "Formal closing", re: "\\b(sincerely|best regards|look forward)\\b" },
      ],
      model: "Dear Dr. Ramirez,\nWe sincerely appreciate the reviewers' thoughtful evaluation of our manuscript on coastal wetland buffering. As we prepare our revision, we noticed a minor tension between two recommendations: Reviewer 1 asked us to shorten the methodology significantly, whereas Reviewer 2 requested additional statistical detail regarding sampling baselines. To satisfy both priorities, we propose keeping a concise overview in the main text while placing the full validation formulas in an online supplementary appendix. Could you confirm whether this approach aligns with the journal's formatting guidelines?\nWe look forward to your guidance.\nSincerely,\nDaniel",
    },
    {
      t: "essay", level: "c1", section: "writing", kind: "email", timeLimitSec: 420, voiceGender: "m", minWords: 105,
      stem: "Write an email to your city council representative urging a pilot expansion of protected bicycle lanes based on safety and economic evidence.",
      context: "Cite evidence, acknowledge merchant concerns, and suggest a measurable pilot. · 7 minutes.",
      targetTip: "Balance persuasion with empathy for local shopkeepers.",
      checks: [
        { label: "Formal address", re: "\\b(dear|council|representative)\\b" },
        { label: "Evidence / benefit", re: "\\b(safety|traffic|emission|data|evidence|study|foot traffic|sales)\\b" },
        { label: "Addresses concerns", re: "\\b(merchant|business|parking|shop|however|although|concern)\\b" },
        { label: "Pilot suggestion", re: "\\b(pilot|trial|six-?month|measure|evaluate|collect)\\b" },
      ],
      model: "Dear Councilor Patel,\nI am writing as a daily commuter to encourage the council to approve the proposed protected bike lane along River Street. Evidence from comparable districts indicates that safer corridors reduce collision rates sharply while maintaining steady foot traffic for local shops. Although some merchants worry about losing curbside parking, loading zones on cross streets can offset that impact effectively. Launching a measurable six-month pilot would allow the city to evaluate safety trends and retail revenue transparently before making permanent changes.\nThank you for your leadership on sustainable transit.\nSincerely,\nDaniel",
    },
  ],
};

const DISCUSSION_POOL: Record<ExamLevel, Ex[]> = {
  b1: [
    {
      t: "essay", level: "b1", section: "writing", kind: "discussion", timeLimitSec: 600, voiceGender: "f", minWords: 80,
      stem: "Professor: Should high schools require students to do 20 hours of community service before graduating?",
      context: "Student A: Yes. Volunteering teaches teamwork and helps local neighborhoods.\nStudent B: No. Many students already work part-time jobs after school.\n\nWrite at least 80 words in 10 minutes.",
      targetTip: "State your opinion clearly, respond to Student A or B, and add one concrete example.",
      checks: [
        { label: "Clear opinion", re: "\\b(i (think|believe|agree|disagree)|in my opinion|my view)\\b" },
        { label: "Gives a reason", re: "\\b(because|since|therefore|so|helps?|teach)\\b" },
        { label: "Example", re: "\\b(for example|for instance|such as|park|library|hospital|job)\\b" },
        { label: "Acknowledges other view", re: "\\b(although|however|while|student [ab]|some students)\\b" },
      ],
      model: "I think high schools should encourage community service, although twenty hours should be flexible. As Student A says, volunteering teaches teamwork and helps students care about their city. For example, cleaning a local park or reading to children helps teenagers learn responsibility. However, Student B makes a good point about busy schedules and part-time jobs. Schools could let students finish those hours during weekends or summer breaks so everyone can participate without extra stress.",
    },
    {
      t: "essay", level: "b1", section: "writing", kind: "discussion", timeLimitSec: 600, voiceGender: "m", minWords: 80,
      stem: "Professor: Should smartphones be completely banned inside university classrooms?",
      context: "Student A: Yes. Phones distract students and lower exam scores.\nStudent B: No. Phones are useful for quick dictionaries and polling apps.\n\nWrite at least 80 words in 10 minutes.",
      targetTip: "Use at least two connectors (although, however, for example).",
      checks: [
        { label: "Clear opinion", re: "\\b(i (think|believe|agree|disagree)|in my opinion)\\b" },
        { label: "Mentions distraction or tool", re: "\\b(distract|focus|dictionary|poll|learn|note|score)\\b" },
        { label: "Connector", re: "\\b(however|although|while|because|for example|therefore)\\b" },
        { label: "Closing thought", re: "\\b(overall|therefore|balance|best|rule|result)\\b" },
      ],
      model: "In my opinion, phones should be put away during most lectures, though a total ban is too strict. I agree with Student A that social media notifications break concentration and hurt memory. However, phones can genuinely help learning when professors allow them for short quizzes or translation dictionaries. Therefore, the best rule is keeping phones silent inside bags except during approved class activities.",
    },
  ],
  b2: [
    {
      t: "essay", level: "b2", section: "writing", kind: "discussion", timeLimitSec: 600, voiceGender: "m", minWords: 100,
      stem: "Professor: Would adopting a four-day workweek benefit society more than it costs?",
      context: "Student A: Yes. Rested employees are more productive and suffer less burnout.\nStudent B: No. Hospitals, schools, and small shops cannot easily cut operating days.\n\nWrite at least 100 words in 10 minutes.",
      targetTip: "For Band 4.5+, distinguish office sectors from essential public services.",
      checks: [
        { label: "Clear thesis", re: "\\b(i (believe|think|argue)|in my view|overall)\\b" },
        { label: "Discusses productivity/burnout", re: "\\b(productiv|burnout|stress|rest|focus|efficiency|balance)\\b" },
        { label: "Addresses essential services", re: "\\b(hospital|school|shop|small|service|schedule|shift|rotate)\\b" },
        { label: "Academic connectors", re: "\\b(however|although|furthermore|therefore|whereas|for instance)\\b" },
      ],
      model: "I believe a four-day workweek offers substantial long-term benefits, provided organizations adapt schedules flexibly by sector. As Student A points out, pilot trials suggest that well-rested workers concentrate better and take fewer sick days, which lowers burnout and turnover costs. However, Student B raises a valid operational concern: hospitals, transit lines, and small retailers cannot simply close on Fridays. Rather than forcing every workplace into one fixed calendar, employers in essential services can rotate shifts so operations run continuously while staff still enjoy three-day weekends. Overall, flexible adoption maximizes well-being without hurting service quality.",
    },
    {
      t: "essay", level: "b2", section: "writing", kind: "discussion", timeLimitSec: 600, voiceGender: "f", minWords: 100,
      stem: "Professor: To cut urban emissions, should governments subsidize electric cars or invest primarily in public transit?",
      context: "Student A: Electric cars help families in rural areas where buses rarely run.\nStudent B: Trains and buses move far more people with less traffic and material waste.\n\nWrite at least 100 words in 10 minutes.",
      targetTip: "Compare cost-per-passenger and geography rather than repeating Student A/B.",
      checks: [
        { label: "Clear priority", re: "\\b(i (believe|think|argue)|priorit|in my view)\\b" },
        { label: "Mentions transit benefit", re: "\\b(transit|bus|train|congestion|traffic|equity|afford|passengers?)\\b" },
        { label: "Acknowledges rural/EV case", re: "\\b(rural|electric|car|ev|suburb|charge|battery)\\b" },
        { label: "Academic connectors", re: "\\b(however|although|whereas|therefore|consequently|for example)\\b" },
      ],
      model: "In my view, governments should direct the majority of climate funding toward public transit while preserving targeted electric-vehicle support for rural households. As Student B implies, expanding electric buses and rail lines moves far more passengers per dollar, reduces traffic congestion, and lowers demand for battery minerals. Moreover, transit serves lower-income commuters who cannot afford new cars even with subsidies. Nevertheless, Student A rightly notes that rural drivers lack frequent bus service. Therefore, pairing dense urban rail investment with modest rural EV incentives achieves both fairness and deeper emissions cuts.",
    },
  ],
  c1: [
    {
      t: "essay", level: "c1", section: "writing", kind: "discussion", timeLimitSec: 600, voiceGender: "f", minWords: 115,
      stem: "Professor: Should universities allow automated AI systems to grade undergraduate essays?",
      context: "Student A: Yes. Instant feedback lets large classes revise drafts multiple times.\nStudent B: No. Algorithms miss original arguments, irony, and personal voice.\n\nWrite at least 115 words in 10 minutes.",
      targetTip: "Aim for Band 5.0–5.5: separate formative feedback from final summative grading.",
      checks: [
        { label: "Nuanced stance", re: "\\b(formative|draft|final|hybrid|distinguish|however|whereas|while)\\b" },
        { label: "Addresses feedback benefit", re: "\\b(feedback|instant|grammar|revision|scale|large|workload)\\b" },
        { label: "Addresses human judgment", re: "\\b(nuance|bias|original|voice|creativity|fair|human|rubric)\\b" },
        { label: "Academic conclusion", re: "\\b(therefore|consequently|ultimately|oversight|accountab)\\b" },
      ],
      model: "Automated systems can accelerate formative feedback on undergraduate writing, yet they should never replace human judgment for final grades. In large introductory courses, instant diagnostics on structure, citation accuracy, and clarity help students revise drafts iteratively before submission—a genuine benefit highlighted by Student A. Nevertheless, final evaluations must reward nuance, original synthesis, and risky arguments that algorithms frequently penalize as atypical. Worse, opaque scoring models risk embedding stylistic bias against multilingual writers. Ultimately, reserving AI tools for low-stakes coaching while keeping instructors accountable for summative grading preserves both efficiency and academic fairness.",
    },
    {
      t: "essay", level: "c1", section: "writing", kind: "discussion", timeLimitSec: 600, voiceGender: "m", minWords: 115,
      stem: "Professor: When housing prices soar, should cities relax historic preservation rules to build denser apartments?",
      context: "Student A: Yes. Housing affordability matters more than protecting old facades.\nStudent B: No. Historic districts sustain cultural identity and local tourism.\n\nWrite at least 115 words in 10 minutes.",
      targetTip: "Weigh equity, culture, and smart adaptive reuse.",
      checks: [
        { label: "Balanced thesis", re: "\\b(balance|selective|adaptive|compromise|while|although|however)\\b" },
        { label: "Affordability point", re: "\\b(affordab|rent|supply|housing|young|worker|density)\\b" },
        { label: "Heritage point", re: "\\b(historic|heritage|identity|tourism|culture|facade|landmark)\\b" },
        { label: "Cohesive conclusion", re: "\\b(therefore|consequently|ultimately|sustainable|vibrant)\\b" },
      ],
      model: "Cities facing severe affordability crises should selectively reform preservation rules rather than freeze entire neighborhoods in time. While genuine landmarks clearly anchor civic identity and attract tourism, overly broad heritage designations often shield low-density blocks near transit hubs from modest apartment infill. Consequently, younger workers are pushed into long suburban commutes, driving up both rents and emissions. A pragmatic compromise is adaptive reuse: preserving truly historic street-level facades while permitting mid-rise apartments behind or above them. Ultimately, vibrant cities protect shared memory without pricing out the next generation of residents.",
    },
  ],
};

// =========================================================================
// EXPORTS: DRILLS, TTS ENUMERATION, Y ARMADOR DE SIMULACROS
// =========================================================================
export const getToeflBankDrillAdditions = () => ({
  listen: [...RESPOND_POOL.b1, ...RESPOND_POOL.b2, ...RESPOND_POOL.c1],
  speak: [...REPEAT_POOL.b1, ...REPEAT_POOL.b2, ...REPEAT_POOL.c1],
  build: [...BUILD_POOL.b1, ...BUILD_POOL.b2, ...BUILD_POOL.c1],
  cloze: [...CLOZE_B1, ...CLOZE_B2, ...CLOZE_C1],
});

export const getToeflBankAllExercises = (): Ex[] => [
  ...CLOZE_B1,
  ...CLOZE_B2,
  ...CLOZE_C1,
  ...READING_PASSAGES.b1.flat(),
  ...READING_PASSAGES.b2.flat(),
  ...READING_PASSAGES.c1.flat(),
  ...RESPOND_POOL.b1,
  ...RESPOND_POOL.b2,
  ...RESPOND_POOL.c1,
  ...ANNOUNCE_POOL.b1.flat(),
  ...ANNOUNCE_POOL.b2.flat(),
  ...ANNOUNCE_POOL.c1.flat(),
  ...(["b1", "b2", "c1"] as ExamLevel[]).flatMap((lvl) =>
    CONVOS[lvl].flatMap((c) =>
      c.qs.map(([stem, opts, ans, why]) => mc(lvl, "listening", stem, opts, ans, why, { say: sayConvo(c.turns, true) })),
    ),
  ),
  ...(["b1", "b2", "c1"] as ExamLevel[]).flatMap((lvl) =>
    LECTURES[lvl].flatMap((lec) =>
      lec.qs.map(([stem, opts, ans, why]) =>
        mc(lvl, "listening", stem, opts, ans, why, {
          say: sayHidden(lec.text, { gender: lec.gender, accent: lec.accent, allowNotes: true }),
        }),
      ),
    ),
  ),
  ...REPEAT_POOL.b1,
  ...REPEAT_POOL.b2,
  ...REPEAT_POOL.c1,
  ...INTERVIEW_SETS.b1,
  ...INTERVIEW_SETS.b2,
  ...INTERVIEW_SETS.c1,
  ...BUILD_POOL.b1,
  ...BUILD_POOL.b2,
  ...BUILD_POOL.c1,
  ...EMAIL_POOL.b1,
  ...EMAIL_POOL.b2,
  ...EMAIL_POOL.c1,
  ...DISCUSSION_POOL.b1,
  ...DISCUSSION_POOL.b2,
  ...DISCUSSION_POOL.c1,
];

const clozeByLevel = (level: ExamLevel) => (level === "b1" ? CLOZE_B1 : level === "b2" ? CLOZE_B2 : CLOZE_C1);

const convoToEx = (level: ExamLevel, c: { turns: SayTurn[]; qs: [string, string[], number, string][] }): Ex[] =>
  c.qs.map(([stem, opts, ans, why]) =>
    mc(level, "listening", stem, opts, ans, why, { say: sayConvo(c.turns, true) }),
  );

const lectureToEx = (
  level: ExamLevel,
  lec: { text: string; gender: VoiceGender; accent: VoiceAccent; qs: [string, string[], number, string][] },
): Ex[] =>
  lec.qs.map(([stem, opts, ans, why]) =>
    mc(level, "listening", stem, opts, ans, why, {
      say: sayHidden(lec.text, { gender: lec.gender, accent: lec.accent, allowNotes: true }),
    }),
  );

const shuffleMcOpts = (ex: Ex): Ex => {
  if (ex.t !== "mc") return ex;
  const order = shuffleArr(ex.opts.map((_, i) => i));
  return { ...ex, opts: order.map((i) => ex.opts[i]), ans: order.indexOf(ex.ans) };
};

export type AdaptiveStage =
  | "reading_m1"
  | "reading_m2_upper"
  | "reading_m2_lower"
  | "listening_m1"
  | "listening_m2_upper"
  | "listening_m2_lower"
  | "writing_upper"
  | "writing_lower"
  | "speaking_upper"
  | "speaking_lower";

export const exSignature = (ex: Ex): string => {
  if (ex.t === "cloze") return `cloze:${ex.title ?? ex.stem}`;
  if (ex.t === "mc") return `mc:${ex.passage?.title ?? ""}|${ex.say?.text?.slice(0, 48) ?? ""}|${ex.stem.slice(0, 64)}`;
  if (ex.t === "bank") return `bank:${ex.stem.slice(0, 64)}|${ex.ans.join(" ")}`;
  if (ex.t === "speak") return `speak:${ex.text.slice(0, 64)}`;
  if (ex.t === "essay") return `essay:${ex.kind}|${ex.stem.slice(0, 64)}`;
  if (ex.t === "type") return `type:${ex.before ?? ""}|${ex.ans.join(",")}`;
  return ex.t;
};

const pickFresh = <T,>(items: T[], n: number, exclude: Set<string>, keyOf: (item: T) => string): T[] => {
  const fresh = items.filter((it) => !exclude.has(keyOf(it)));
  const pool = fresh.length >= n ? fresh : items;
  return pickN(pool, n);
};

const pickFreshGroups = (groups: Ex[][], n: number, exclude: Set<string>): Ex[] => {
  const fresh = groups.filter((g) => g.length > 0 && !exclude.has(exSignature(g[0])));
  const pool = fresh.length >= n ? fresh : groups;
  return pickN(pool, n).flat();
};

/**
 * Construye una etapa del simulacro adaptativo real ETS 2026–2027:
 * Módulo 1 (Routing mixto B1/B2) -> si >=70 % desbloquea Módulo 2 Alto (techo Banda 6.0);
 * si <70 % enruta a Módulo 2 Refuerzo (techo Banda 4.0).
 */
export const buildAdaptiveStage = (stage: AdaptiveStage, excludeKeys: Set<string>): Ex[] => {
  let out: Ex[] = [];
  switch (stage) {
    case "reading_m1":
      out = [
        ...pickFresh(CLOZE_B1, 1, excludeKeys, exSignature),
        ...pickFreshGroups(READING_PASSAGES.b1, 1, excludeKeys),
        ...pickFreshGroups(READING_PASSAGES.b2, 1, excludeKeys),
      ];
      break;
    case "reading_m2_upper":
      out = [
        ...pickFresh(CLOZE_C1, 1, excludeKeys, exSignature),
        ...pickFreshGroups(READING_PASSAGES.b2, 1, excludeKeys),
        ...pickFreshGroups(READING_PASSAGES.c1, 1, excludeKeys),
      ];
      break;
    case "reading_m2_lower":
      out = [
        ...pickFresh(CLOZE_B1, 1, excludeKeys, exSignature),
        ...pickFreshGroups(READING_PASSAGES.b1, 1, excludeKeys),
        ...pickFresh(CLOZE_B2, 1, excludeKeys, exSignature),
      ];
      break;
    case "listening_m1": {
      const r1 = pickFresh(RESPOND_POOL.b1, 1, excludeKeys, exSignature);
      const r2 = pickFresh(RESPOND_POOL.b2, 2, excludeKeys, exSignature);
      const ann = pickFreshGroups(ANNOUNCE_POOL.b2, 1, excludeKeys);
      const convo = pickFresh(
        CONVOS.b2.map((c) => convoToEx("b2", c)),
        1,
        excludeKeys,
        (g) => exSignature(g[0]),
      ).flat();
      out = [...r1, ...r2, ...ann, ...convo];
      break;
    }
    case "listening_m2_upper": {
      const r = pickFresh(RESPOND_POOL.c1, 2, excludeKeys, exSignature);
      const ann = pickFreshGroups(ANNOUNCE_POOL.c1, 1, excludeKeys);
      const lec = pickFresh(
        LECTURES.c1.map((l) => lectureToEx("c1", l)),
        1,
        excludeKeys,
        (g) => exSignature(g[0]),
      ).flat();
      out = [...r, ...ann, ...lec];
      break;
    }
    case "listening_m2_lower": {
      const r = pickFresh(RESPOND_POOL.b1, 2, excludeKeys, exSignature);
      const ann = pickFreshGroups(ANNOUNCE_POOL.b1, 1, excludeKeys);
      const lec = pickFresh(
        LECTURES.b1.map((l) => lectureToEx("b1", l)),
        1,
        excludeKeys,
        (g) => exSignature(g[0]),
      ).flat();
      out = [...r, ...ann, ...lec];
      break;
    }
    case "writing_upper":
      out = [
        ...pickN(BUILD_POOL.b2, 2),
        ...pickN(BUILD_POOL.c1, 2),
        ...pickN(EMAIL_POOL.b2, 1),
        ...pickN(DISCUSSION_POOL.c1, 1),
      ];
      break;
    case "writing_lower":
      out = [
        ...pickN(BUILD_POOL.b1, 3),
        ...pickN(BUILD_POOL.b2, 1),
        ...pickN(EMAIL_POOL.b1, 1),
        ...pickN(DISCUSSION_POOL.b1, 1),
      ];
      break;
    case "speaking_upper":
      out = [
        ...pickN(REPEAT_POOL.b2, 2),
        ...pickN(REPEAT_POOL.c1, 2),
        ...pickN(INTERVIEW_SETS.b2, 1),
        ...pickN(INTERVIEW_SETS.c1, 1),
      ];
      break;
    case "speaking_lower":
      out = [
        ...pickN(REPEAT_POOL.b1, 3),
        ...pickN(REPEAT_POOL.b2, 1),
        ...pickN(INTERVIEW_SETS.b1, 2),
      ];
      break;
  }
  const finalized = out.map(shuffleMcOpts);
  for (const item of finalized) excludeKeys.add(exSignature(item));
  return finalized;
};

export const buildToeflMockExercises = (level: ExamLevel, mode: "full" | ExamSection): Ex[] => {
  const reading = () => [
    ...pickN(clozeByLevel(level), mode === "full" ? 1 : 2),
    ...pickN(READING_PASSAGES[level], mode === "full" ? 2 : 3).flat(),
  ];

  const listening = () => {
    const resps = pickN(RESPOND_POOL[level], mode === "full" ? 3 : 4);
    const ann = pickN(ANNOUNCE_POOL[level], 1).flat();
    const convos = pickN(CONVOS[level], mode === "full" ? 1 : 2).flatMap((c) => convoToEx(level, c));
    const lecs = pickN(LECTURES[level], mode === "full" ? 1 : 2).flatMap((l) => lectureToEx(level, l));
    return [...resps, ...ann, ...convos, ...lecs];
  };

  const writing = () => [
    ...pickN(BUILD_POOL[level], mode === "full" ? 4 : 6),
    ...pickN(EMAIL_POOL[level], 1),
    ...pickN(DISCUSSION_POOL[level], 1),
  ];

  const speaking = () => [
    ...pickN(REPEAT_POOL[level], mode === "full" ? 4 : 6),
    ...(mode === "full" ? pickN(INTERVIEW_SETS[level], 2) : INTERVIEW_SETS[level]),
  ];

  let out: Ex[];
  if (mode === "reading") out = reading();
  else if (mode === "listening") out = listening();
  else if (mode === "writing") out = writing();
  else if (mode === "speaking") out = speaking();
  else out = [...reading(), ...listening(), ...writing(), ...speaking()];

  return out.map(shuffleMcOpts);
};
