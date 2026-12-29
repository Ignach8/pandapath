import { getToeflBankDrillAdditions } from "./toefl-bank";
import type { Ex, L, LessonDef, LessonKind, Opt, Say, SayTurn, Sentence, Unit, VoiceAccent, VoiceGender, Word } from "./types";

const EN = "en-US" as const;

const mc = (stem: string, opts: string[], ans: number, why?: string, extra: Partial<Extract<Ex, { t: "mc" }>> = {}): Ex => ({
  t: "mc",
  stem,
  opts: opts.map((label): Opt => ({ label })),
  ans,
  why,
  ...extra,
});

const lesson = (id: string, kind: LessonKind, title: L, ex?: Ex[]): LessonDef => ({ id, kind, title, ex });

const ve = (id: string, ipa: string, en: string, es: string, zh: string): Word => ({ id, h: id, p: ipa, m: { en, es, zh }, level: 0 });

const cloze = (word: string, before: string, after: string): Sentence => ({ h: `${before}___${after}`, p: "", m: { en: word } });

// ==================== VOCABULARIO ACADÉMICO (48 palabras AWL) ====================
const VOCAB_1: Word[] = [
  ve("analyze", "/ˈænəlaɪz/", "to examine something carefully in order to understand it", "analizar; examinar con detalle", "分析"),
  ve("approach", "/əˈproʊtʃ/", "a way of dealing with a problem or task", "enfoque; manera de abordar algo", "方法；途径"),
  ve("assume", "/əˈsuːm/", "to accept something as true without proof", "suponer; dar algo por cierto", "假设；假定"),
  ve("concept", "/ˈkɑːnsɛpt/", "an abstract idea", "concepto; idea abstracta", "概念"),
  ve("evidence", "/ˈɛvɪdəns/", "facts or signs that show something is true", "evidencia; pruebas", "证据"),
  ve("factor", "/ˈfæktər/", "one of the things that influence a result", "factor; elemento que influye", "因素"),
  ve("significant", "/sɪɡˈnɪfɪkənt/", "important or large enough to matter", "significativo; importante", "重要的；显著的"),
  ve("sustain", "/səˈsteɪn/", "to keep something going over time", "mantener; sostener", "维持；支撑"),
  ve("assess", "/əˈsɛs/", "to judge the quality, value, or importance of something", "evaluar; valorar", "评估；评定"),
  ve("context", "/ˈkɑːntɛkst/", "the situation or facts surrounding an event or idea", "contexto; situación", "语境；背景"),
  ve("establish", "/ɪˈstæblɪʃ/", "to create, prove, or set up something firmly", "establecer; fundar o demostrar", "建立；确立"),
  ve("method", "/ˈmɛθəd/", "a systematic way of doing something", "método; procedimiento", "方法；办法"),
];

const SENT_1: Sentence[] = [
  cloze("analyze", "Scientists ", " the data to find patterns."),
  cloze("approach", "The team took a new ", " to the problem."),
  cloze("assume", "Don't ", " the answer is correct without checking."),
  cloze("concept", "Gravity is a difficult ", " for young children."),
  cloze("evidence", "There is strong ", " that exercise improves memory."),
  cloze("factor", "Cost was the main ", " in her decision."),
  cloze("significant", "The study found a ", " increase in sales."),
  cloze("sustain", "It is hard to ", " interest in a very long lecture."),
  cloze("assess", "Professors ", " both grammar and organization in essays."),
  cloze("context", "You can guess new words from the surrounding ", "."),
  cloze("establish", "The university plans to ", " a new robotics lab."),
  cloze("method", "This research ", " produced reliable measurements."),
];

const VOCAB_2: Word[] = [
  ve("derive", "/dɪˈraɪv/", "to obtain something from a source", "derivar; obtener de", "获得；源自"),
  ve("estimate", "/ˈɛstɪmeɪt/", "to calculate roughly", "estimar; calcular de forma aproximada", "估计；估算"),
  ve("indicate", "/ˈɪndɪkeɪt/", "to show or point out", "indicar; señalar", "表明；指出"),
  ve("interpret", "/ɪnˈtɜːrprɪt/", "to explain the meaning of something", "interpretar; explicar el significado", "解释；诠释"),
  ve("maintain", "/meɪnˈteɪn/", "to keep in good condition or continue", "mantener; conservar", "维持；保养"),
  ve("require", "/rɪˈkwaɪər/", "to need or demand", "requerir; exigir", "需要；要求"),
  ve("structure", "/ˈstrʌktʃər/", "the way parts are arranged", "estructura; organización", "结构"),
  ve("variable", "/ˈvɛriəbəl/", "a factor that can change in an experiment", "variable; factor que puede cambiar", "变量"),
  ve("data", "/ˈdeɪtə/", "facts or statistics collected for analysis", "datos; información numérica", "数据；资料"),
  ve("distribute", "/dɪˈstrɪbjuːt/", "to share or spread things across a group", "distribuir; repartir", "分配；分发"),
  ve("function", "/ˈfʌŋkʃən/", "the purpose or role of something", "función; propósito", "功能；作用"),
  ve("source", "/sɔːrs/", "a place, person, or text from which something comes", "fuente; origen", "来源；出处"),
];

const SENT_2: Sentence[] = [
  cloze("derive", "Many English words ", " from Latin roots."),
  cloze("estimate", "Engineers ", " that the bridge will take two years to build."),
  cloze("indicate", "The results ", " that the new method works."),
  cloze("interpret", "Historians ", " old documents to understand the past."),
  cloze("maintain", "Regular exercise helps you ", " a healthy weight."),
  cloze("require", "The course will ", " weekly lab reports."),
  cloze("structure", "The ", " of the essay was clear and logical."),
  cloze("variable", "Temperature was the only ", " in the experiment."),
  cloze("data", "The survey collected ", " from over 500 students."),
  cloze("distribute", "Volunteers will ", " maps near the main entrance."),
  cloze("function", "Each cell has a specific ", " inside the body."),
  cloze("source", "Always cite the original ", " in your paper."),
];

const VOCAB_3: Word[] = [
  ve("consequence", "/ˈkɑːnsəkwɛns/", "a result or effect of an action", "consecuencia; resultado", "结果；后果"),
  ve("contrast", "/ˈkɑːntræst/", "to compare in order to show differences", "contrastar; diferenciar", "对比；差异"),
  ve("demonstrate", "/ˈdɛmənstreɪt/", "to show clearly with examples or proof", "demostrar; probar con claridad", "证明；展示"),
  ve("emphasize", "/ˈɛmfəsaɪz/", "to give special importance to something", "enfatizar; destacar", "强调"),
  ve("evaluate", "/ɪˈvæljueɪt/", "to carefully determine the value or accuracy of something", "evaluar; analizar críticamente", "评价；评估"),
  ve("hypothesis", "/haɪˈpɑːθəsɪs/", "a proposed explanation tested by research", "hipótesis; explicación propuesta", "假设；假说"),
  ve("implement", "/ˈɪmpləmɛnt/", "to put a plan or policy into action", "implementar; poner en práctica", "实施；执行"),
  ve("perspective", "/pərˈspɛktɪv/", "a particular point of view", "perspectiva; punto de vista", "视角；观点"),
  ve("alternative", "/ɔːlˈtɜːrnətɪv/", "another option or possibility", "alternativa; otra opción", "替代方案；选择"),
  ve("convince", "/kənˈvɪns/", "to persuade someone to believe or do something", "convencer; persuadir", "说服"),
  ve("justify", "/ˈdʒʌstɪfaɪ/", "to show that an opinion or action is reasonable", "justificar; fundamentar", "证明……合理"),
  ve("relevant", "/ˈrɛləvənt/", "closely connected to the topic being discussed", "relevante; pertinente", "相关的"),
];

const SENT_3: Sentence[] = [
  cloze("consequence", "One major ", " of traffic is higher air pollution."),
  cloze("contrast", "The essay aims to ", " urban and rural lifestyles."),
  cloze("demonstrate", "The figures ", " a steady rise in recycling."),
  cloze("emphasize", "Good speakers ", " their main point clearly."),
  cloze("evaluate", "Reviewers ", " whether the argument is logical."),
  cloze("hypothesis", "The team tested a new ", " about plant growth."),
  cloze("implement", "The city will ", " a wider bike-lane program."),
  cloze("perspective", "Living abroad gives you a broader ", " on culture."),
  cloze("alternative", "Solar energy is a cleaner ", " to coal."),
  cloze("convince", "Clear examples help ", " the reader of your claim."),
  cloze("justify", "You should use evidence to ", " your final answer."),
  cloze("relevant", "Leave out details that are not ", " to the question."),
];

const VOCAB_4: Word[] = [
  ve("allocate", "/ˈæləkeɪt/", "to assign money, time, or resources for a purpose", "asignar; destinar recursos", "分配；拨出"),
  ve("crucial", "/ˈkruːʃəl/", "extremely important or necessary", "crucial; fundamental", "至关重要的"),
  ve("decline", "/dɪˈklaɪn/", "to become smaller, weaker, or fewer", "disminuir; descender", "下降；衰退"),
  ve("emerge", "/ɪˈmɜːrdʒ/", "to appear or become known", "surgir; emerger", "出现；显露"),
  ve("facilitate", "/fəˈsɪlɪteɪt/", "to make a process easier", "facilitar; hacer más sencillo", "促进；使便利"),
  ve("inevitable", "/ɪnˈɛvɪtəbəl/", "certain to happen and impossible to avoid", "inevitable; seguro que ocurrirá", "不可避免的"),
  ve("mitigate", "/ˈmɪtɪɡeɪt/", "to make a problem or harm less severe", "mitigar; reducir un daño", "缓解；减轻"),
  ve("widespread", "/ˈwaɪdsprɛd/", "found or happening over a large area", "generalizado; extendido", "广泛的；普遍的"),
  ve("accelerate", "/əkˈsɛləreɪt/", "to happen or move more quickly", "acelerar; avanzar más rápido", "加速"),
  ve("contribute", "/kənˈtrɪbjuːt/", "to help cause or add to something", "contribuir; aportar", "贡献；促成"),
  ve("shift", "/ʃɪft/", "a change in position, direction, or opinion", "cambio; desplazamiento", "转变；转移"),
  ve("sufficient", "/səˈfɪʃənt/", "enough for a particular purpose", "suficiente; bastante", "足够的"),
];

const SENT_4: Sentence[] = [
  cloze("allocate", "Managers must ", " funds carefully across departments."),
  cloze("crucial", "Sleep plays a ", " role in long-term memory."),
  cloze("decline", "Sales began to ", " after the summer holiday."),
  cloze("emerge", "New industries often ", " around major universities."),
  cloze("facilitate", "Online tools can ", " teamwork across time zones."),
  cloze("inevitable", "With rapid growth, some traffic delays are ", "."),
  cloze("mitigate", "Planting shade trees helps ", " extreme city heat."),
  cloze("widespread", "Smartphone payments are now ", " in major cities."),
  cloze("accelerate", "Warm temperatures ", " the melting of mountain ice."),
  cloze("contribute", "Several small errors can ", " to a larger failure."),
  cloze("shift", "There has been a major ", " toward remote learning."),
  cloze("sufficient", "Make sure you include ", " support for your opinion."),
];

// ==================== HELPERS DE AUDIO Y EJERCICIOS ====================
const sayHidden = (text: string, opts?: { gender?: VoiceGender; accent?: VoiceAccent }): Say => ({
  text,
  lang: EN,
  hideText: true,
  auto: true,
  gender: opts?.gender,
  accent: opts?.accent,
});

const sayConvo = (turns: SayTurn[]): Say => ({
  text: turns.map((t) => t.text).join(" "),
  lang: EN,
  hideText: true,
  auto: true,
  turns,
});

const respond = (prompt: string, right: string, wrong: string[], gender?: VoiceGender, accent?: VoiceAccent): Ex => {
  const opts = [right, ...wrong];
  return {
    t: "mc",
    stem: "Choose the best response.",
    say: sayHidden(prompt, { gender, accent }),
    opts: opts.map((label) => ({ label })),
    ans: 0,
    why: `"${prompt}" → "${right}"`,
  };
};

const buildSentence = (context: string, words: string[], extra: string[], sentence: string): Ex => ({
  t: "bank",
  stem: context,
  sayOnFeedback: { text: sentence, lang: EN },
  tokens: [...words, ...extra],
  ans: words,
  join: " ",
  lang: EN,
  hint: sentence,
});

const completeItem = (before: string, after: string, ans: string): Ex => ({
  t: "type",
  stem: "Complete the word",
  before,
  after,
  ans: [ans],
  sayOnFeedback: { text: `${before}${ans}${after}`, lang: EN },
});

// ==================== COMPLETE THE WORDS (3 niveles + simulacro) ====================
const COMPLETE_1: Ex[] = [
  completeItem("The lib", " closes at nine tonight.", "rary"),
  completeItem("Please sub", " your assignment by Friday.", "mit"),
  completeItem("Many stud", " work part-time near campus.", "ents"),
  completeItem("The exper", " produced surprising results.", "iment"),
  completeItem("Rainfall can af", " how quickly crops grow.", "fect"),
  completeItem("She wants to impr", " her writing skills.", "ove"),
  completeItem("The prof", " answered every question patiently.", "essor"),
  completeItem("Our group will pre", " the project on Monday.", "sent"),
];

const COMPLETE_2: Ex[] = [
  completeItem("The museum offers a guid", " tour every morning.", "ed"),
  completeItem("Clear evid", " supports the researcher's claim.", "ence"),
  completeItem("Solar panels red", " monthly electricity bills.", "uce"),
  completeItem("Students must reg", " for classes online.", "ister"),
  completeItem("The lecture expl", " how glaciers shape valleys.", "ained"),
  completeItem("Public trans", " helps cut urban pollution.", "port"),
  completeItem("Her essay had a log", " and clear conclusion.", "ical"),
  completeItem("They need to ana", " the survey before June.", "lyze"),
];

const COMPLETE_3: Ex[] = [
  completeItem("The policy had a signi", " impact on local shops.", "ficant"),
  completeItem("Researchers eval", " the data across five regions.", "uated"),
  completeItem("Green roofs miti", " heat inside tall buildings.", "gate"),
  completeItem("A flexible sched", " improves student focus.", "ule"),
  completeItem("Historians inter", " old letters with great care.", "pret"),
  completeItem("Their hypo", " was confirmed after three tests.", "thesis"),
  completeItem("The city will imple", " the recycling rule in May.", "ment"),
  completeItem("Accurate meas", " are essential in chemistry.", "urements"),
];

const COMPLETE_MOCK: Ex[] = [
  completeItem("The campus caf", " stays open until ten.", "eteria"),
  completeItem("Please con", " your attendance by email.", "firm"),
  completeItem("Coastal wetlands pro", " towns from strong storms.", "tect"),
  completeItem("He asked for an exten", " on the final paper.", "sion"),
  completeItem("New tech", " allows faster medical tests.", "nology"),
  completeItem("The results indi", " a clear upward trend.", "cate"),
];

// ==================== LECTURAS ====================
const NOTICE = `Riverside Community Center — Free evening classes start Monday, March 3. Choose from beginner cooking, digital photography, or English conversation practice. Classes meet twice a week for six weeks. Registration is open at the front desk until Friday at 5 p.m. A materials fee of $15 is required for cooking and photography. Bring a valid ID when you register. Parking is free behind the building after 6 p.m.`;

const EMAIL_READ = `From: Maya Torres\nTo: Prof. Allen\nSubject: Missing Thursday's lab\n\nDear Professor Allen,\nI'm writing to let you know that I will miss Thursday's lab because I have a dental appointment that I could not reschedule. I have already read the experiment instructions and can complete the data analysis at home. Could I come to your office hours on Friday to collect the lab sheet and ask a few questions?\nThank you for your understanding.\nBest regards,\nMaya`;

const LAB_POLICY = `Chemistry Lab Safety Reminder — All students must wear closed-toe shoes and safety goggles before entering Room 204. Food and drinks, including bottled water, must remain inside the lockers in the hallway. If a glass container breaks, do not pick up the pieces with your hands; report the spill immediately to the teaching assistant. Please return all clean equipment to shelf B ten minutes before the lab ends.`;

const WORKSHOP_NOTICE = `Global Study Skills Workshop — Need help preparing for final exams? Join the Student Success Center this Wednesday from 3:00 to 4:30 p.m. in Hall C. Tutors will cover active note-taking, time management, and practice strategies for oral presentations. The workshop is free for all registered students, and printed handouts are provided. Space is limited to 40 seats, so reserve your spot on the portal before Tuesday noon.`;

const BEES = `Honeybees communicate the location of food through a movement known as the waggle dance. When a forager finds a rich source of nectar, she returns to the hive and moves in a figure-eight pattern on the honeycomb. The angle of the straight middle section shows the direction of the food relative to the sun, while the length of that section shows the distance. Other bees follow the dancer closely, touching her with their antennae to learn the information. Researchers once doubted that insects could share such detailed messages, but experiments in which scientists moved feeding stations confirmed that nestmates arrived at the correct places.`;

const HEAT = `Cities are often several degrees warmer than the surrounding countryside, a phenomenon called the urban heat island effect. Dark surfaces such as asphalt and roofs absorb sunlight and release it slowly as heat after sunset. In addition, buildings block wind, and the lack of vegetation reduces the cooling that normally occurs when plants release water vapor. Planners have responded in several ways. Some cities paint roofs white, others plant trees along streets, and a few are building green roofs covered with soil and plants. Although these measures cost money, studies suggest that they lower energy use for air conditioning, which can offset the expense over time.`;

const VERTICAL_FARM = `As urban populations grow, some cities are experimenting with vertical farming, a method of growing crops inside tall buildings on stacked shelves. Instead of sunlight and soil, plants receive LED light and nutrient-rich water. Supporters point out that vertical farms use up to 90 percent less water than traditional fields and can operate year-round regardless of weather. Because food is grown close to consumers, transportation costs and spoilage also decline. However, critics note that artificial lighting requires a large amount of electricity. For vertical farming to become widespread, operators will need cheaper renewable energy and lower equipment costs.`;

const SILK_ROAD = `For centuries, the Silk Road linked East Asia, Central Asia, the Middle East, and Europe through a network of overland routes. Although the name highlights silk, merchants carried far more than cloth, including spices, paper, glass, and metal goods. Equally significant was the exchange of ideas. Travelers shared knowledge of astronomy, medicine, irrigation, and printing techniques across cultures. Very few merchants traveled the entire route from end to end; instead, goods passed through a chain of regional markets and trading towns. As ocean shipping became faster and cheaper in the sixteenth century, caravan traffic gradually declined, yet the cultural connections remained.`;

const CHOICE_PARADOX = `Most people assume that having more choices always leads to greater satisfaction. However, psychologists studying consumer behavior have observed a different pattern. In one well-known experiment, shoppers who saw 24 varieties of jam stopped to look more often than shoppers who saw only six, yet the smaller display produced far more actual purchases. When faced with too many options, people worry about making the wrong decision and often spend extra energy comparing minor details. Even after buying an item, they may wonder whether another option would have been better. Businesses and educators now try to mitigate this overload by organizing options clearly or recommending a few strong starting points.`;

const DESALINATION = `Regions facing freshwater shortages increasingly turn to desalination, the process of removing salt from seawater. Modern plants typically rely on reverse osmosis, which pushes seawater through extremely thin membranes that trap salt while allowing clean water to pass. Desalination provides a dependable supply of drinking water during severe droughts. Nevertheless, the process poses two major challenges. First, high-pressure pumps consume substantial energy, making desalinated water expensive to produce. Second, plants discharge highly salty liquid called brine back into the sea, which can harm coastal ecosystems if it is not carefully diluted. Engineers are actively testing solar-powered systems and better diffusion methods to address both issues.`;

// ==================== LISTENING (CONVERSACIONES DE 2 VOCES + ANUNCIOS + CHARLAS) ====================
const CONVO_1_TURNS: SayTurn[] = [
  { speaker: "Student", gender: "f", accent: "us", text: "Hi, I'm here about a parking permit for the spring semester." },
  { speaker: "Staff", gender: "m", accent: "us", text: "Sure. Are you a commuter, or do you live on campus?" },
  { speaker: "Student", gender: "f", accent: "us", text: "I commute from about twenty minutes away." },
  { speaker: "Staff", gender: "m", accent: "us", text: "Then you'll need the Zone B permit. It costs one hundred twenty dollars for the semester, and you can pay online." },
  { speaker: "Student", gender: "f", accent: "us", text: "Can I pick it up today?" },
  { speaker: "Staff", gender: "m", accent: "us", text: "The system updates overnight, so you can pick it up tomorrow morning." },
];

const CONVO_2_TURNS: SayTurn[] = [
  { speaker: "Student", gender: "m", accent: "us", text: "Professor Patel, I'd like to ask about my research paper topic. I'm thinking about writing on electric buses." },
  { speaker: "Professor", gender: "f", accent: "us", text: "That's a strong topic, Daniel, though it might be a bit broad for a five-page paper." },
  { speaker: "Student", gender: "m", accent: "us", text: "Should I focus on one specific city instead?" },
  { speaker: "Professor", gender: "f", accent: "us", text: "Yes, comparing bus adoption in two cities of similar size would give you much clearer evidence." },
  { speaker: "Student", gender: "m", accent: "us", text: "Great, I'll check the transit reports this weekend and send you a short outline on Monday." },
];

const CONVO_3_TURNS: SayTurn[] = [
  { speaker: "Advisor", gender: "f", accent: "gb", text: "Good afternoon! I received your application for the autumn exchange programme." },
  { speaker: "Student", gender: "m", accent: "us", text: "Thanks for meeting with me. Is my language certificate missing?" },
  { speaker: "Advisor", gender: "f", accent: "gb", text: "No, that's already on file. However, we still need one signed recommendation letter from a department tutor." },
  { speaker: "Student", gender: "m", accent: "us", text: "Oh, I'll ask my biology professor right away. When is the final deadline?" },
  { speaker: "Advisor", gender: "f", accent: "gb", text: "Please upload it to the portal by next Friday at four o'clock so the committee can review your folder." },
];

const CONVO_MOCK_TURNS: SayTurn[] = [
  { speaker: "Student", gender: "f", accent: "us", text: "Excuse me, I sent my thesis PDF to be printed an hour ago, and I need it for my two o'clock seminar." },
  { speaker: "Staff", gender: "m", accent: "gb", text: "Let me check the queue. Was it the one with colour charts on the last ten pages?" },
  { speaker: "Student", gender: "f", accent: "us", text: "Yes, that's mine! Is it ready?" },
  { speaker: "Staff", gender: "m", accent: "gb", text: "We ran out of thick cover paper, so we paused it. I can bind it with standard blue card stock in ten minutes if that works." },
  { speaker: "Student", gender: "f", accent: "us", text: "Standard blue is completely fine. Thank you for saving my afternoon!" },
];

const ANNOUNCE_1 = `Attention, passengers on the university shuttle. Due to construction on Maple Street, the Route 4 shuttle will use Fifth Avenue until further notice. Please allow an extra ten minutes of travel time. The stop in front of the science building will be temporarily closed. Students can board at the new stop beside the bookstore instead.`;

const ANNOUNCE_2_GB = `Good morning, library visitors. Please note that starting next Monday, the main reading room will remain open until midnight to support final exam revision. Group study rooms on the third floor must be booked online at least two hours in advance. Remember to keep mobile phones on silent and return any reference books to the trolley near the lift before leaving.`;

const ANNOUNCE_3 = `Attention, graduating seniors and master's students. The annual University Career Fair will take place this Thursday from ten a.m. to four p.m. in the indoor sports arena. More than sixty employers from engineering, healthcare, and education will attend. Please bring printed copies of your resume and check the career portal beforehand to schedule brief interviews.`;

const TALK_1 = `Today I'd like to talk about camouflage in animals. Many species avoid predators by blending into their surroundings. The stick insect, for example, looks almost exactly like a twig. But camouflage isn't only about color. The cuttlefish can change both the color and the texture of its skin within a second, matching sand, rock, or seaweed. Scientists believe this ability is controlled directly by the animal's nervous system, not by hormones, which would act too slowly.`;

const TALK_2_GB = `In today's psychology lecture, let's examine how sleep supports memory consolidation. When you study a list of new vocabulary words, your brain stores them temporarily in a fragile form. During deep sleep, neural patterns replay that information and transfer it into more stable long-term networks. In one study, students who revised at night and slept for eight hours recalled significantly more terms the next day than students who stayed awake to keep cramming.`;

const TALK_3 = `Let's look at an idea from behavioral economics known as the default nudge. When people are offered a choice, they often stick with whichever option is pre-selected because changing it requires extra effort. For example, companies that automatically enroll new workers in retirement savings plans see much higher participation rates than those that require workers to sign up manually. The key point is that a default option influences behavior without removing anyone's freedom to opt out.`;

const TALK_MOCK = `Marine biologists have long been fascinated by bioluminescence, the ability of living organisms to produce light through chemical reactions. In the deep ocean, where sunlight never penetrates, more than seventy percent of observed creatures glow. Animals use this light in remarkable ways. Some shrimp release glowing clouds to confuse predators and escape, while the anglerfish dangles a luminous lure near its mouth to attract smaller fish. Unlike household bulbs, bioluminescent reactions waste almost no energy as heat.`;

// ==================== BUILD A SENTENCE (3 niveles + simulacro) ====================
const BUILD_1: Ex[] = [
  buildSentence("Where did you park?", ["I", "parked", "behind", "the", "library"], ["front"], "I parked behind the library"),
  buildSentence("What did the professor say?", ["She", "said", "the", "exam", "is", "on", "Friday"], ["was"], "She said the exam is on Friday"),
  buildSentence("Why were you late?", ["My", "bus", "was", "delayed", "by", "the", "snow"], ["were"], "My bus was delayed by the snow"),
  buildSentence("Can you help me with the assignment?", ["Of", "course", "I", "can", "help", "you", "after", "class"], ["before"], "Of course I can help you after class"),
  buildSentence("What are you studying this term?", ["I", "am", "studying", "environmental", "science"], ["study"], "I am studying environmental science"),
  buildSentence("Do you know where the lab is?", ["I", "think", "it", "is", "on", "the", "second", "floor"], ["in"], "I think it is on the second floor"),
  buildSentence("When does registration close?", ["It", "closes", "at", "five", "on", "Thursday"], ["closed"], "It closes at five on Thursday"),
  buildSentence("How did you travel to Beijing?", ["I", "took", "the", "high-speed", "train", "there"], ["take"], "I took the high-speed train there"),
];

const BUILD_2: Ex[] = [
  buildSentence("Could you ask Maya a question?", ["Do", "you", "know", "when", "the", "meeting", "starts"], ["does"], "Do you know when the meeting starts"),
  buildSentence("Who wrote that report?", ["The", "report", "was", "written", "by", "our", "team"], ["wrote"], "The report was written by our team"),
  buildSentence("Which book did you recommend?", ["The", "book", "that", "I", "borrowed", "was", "useful"], ["who"], "The book that I borrowed was useful"),
  buildSentence("Why didn't you call?", ["I", "would", "have", "called", "if", "I", "had", "time"], ["have"], "I would have called if I had time"),
  buildSentence("What did the advisor suggest?", ["She", "suggested", "taking", "a", "statistics", "course"], ["take"], "She suggested taking a statistics course"),
  buildSentence("Where should we meet?", ["Let's", "meet", "outside", "the", "student", "center"], ["between"], "Let's meet outside the student center"),
  buildSentence("Did everyone read the article?", ["Most", "students", "have", "already", "read", "it"], ["yet"], "Most students have already read it"),
  buildSentence("Why is sleep important?", ["Students", "remember", "more", "after", "sleeping", "well"], ["sleep"], "Students remember more after sleeping well"),
];

const BUILD_3: Ex[] = [
  buildSentence("How was the seminar?", ["Although", "it", "was", "long,", "I", "learned", "a", "lot"], ["but"], "Although it was long, I learned a lot"),
  buildSentence("Should we take the bus?", ["Unless", "it", "rains,", "we", "should", "walk", "together"], ["if"], "Unless it rains, we should walk together"),
  buildSentence("Why was the project delayed?", ["Not", "only", "was", "it", "late,", "it", "cost", "more"], ["did"], "Not only was it late, it cost more"),
  buildSentence("How did they solve it?", ["By", "working", "together,", "they", "finished", "early"], ["work"], "By working together, they finished early"),
  buildSentence("What makes cities cooler?", ["Planting", "more", "trees", "helps", "lower", "summer", "heat"], ["help"], "Planting more trees helps lower summer heat"),
  buildSentence("Can I borrow your notes?", ["I", "wonder", "if", "you", "could", "share", "your", "notes"], ["can"], "I wonder if you could share your notes"),
  buildSentence("Did you pass the quiz?", ["Studying", "every", "day", "made", "a", "big", "difference"], ["did"], "Studying every day made a big difference"),
  buildSentence("Why did he move abroad?", ["He", "moved", "so", "that", "he", "could", "study", "Chinese"], ["because"], "He moved so that he could study Chinese"),
];

const BUILD_MOCK: Ex[] = [
  buildSentence("What did the coach remind you?", ["He", "reminded", "us", "to", "arrive", "ten", "minutes", "early"], ["arriving"], "He reminded us to arrive ten minutes early"),
  buildSentence("When will the results arrive?", ["I", "am", "not", "sure", "when", "they", "will", "arrive"], ["will they"], "I am not sure when they will arrive"),
  buildSentence("Why did you choose that course?", ["It", "is", "the", "course", "which", "matches", "my", "goals"], ["what"], "It is the course which matches my goals"),
  buildSentence("What if we miss the shuttle?", ["We", "can", "always", "take", "the", "next", "one"], ["always can"], "We can always take the next one"),
  buildSentence("How did the study turn out?", ["The", "data", "clearly", "showed", "a", "positive", "effect"], ["show"], "The data clearly showed a positive effect"),
  buildSentence("Where was the notice posted?", ["It", "was", "posted", "on", "the", "main", "board"], ["posting"], "It was posted on the main board"),
];

// ==================== LISTEN AND REPEAT (progresivas de corta a larga) ====================
const makeRepeat = (lines: string[], startGender: VoiceGender = "f", mixGb = false): Ex[] =>
  lines.map((text, i): Ex => ({
    t: "speak",
    text,
    lang: EN,
    gender: (i % 2 === 0 ? startGender : startGender === "f" ? "m" : "f") as VoiceGender,
    accent: mixGb && i % 3 === 2 ? "gb" : "us",
  }));

const REPEAT_1 = makeRepeat([
  "Please bring your student ID card.",
  "The library closes at nine tonight.",
  "I need to submit this essay before Friday.",
  "The shuttle bus stops right beside the bookstore.",
  "I would like to schedule an appointment with my advisor.",
  "Students can borrow up to ten books at a time.",
  "The experiment showed that temperature clearly affects plant growth.",
], "f");

const REPEAT_2 = makeRepeat([
  "Our group meets in room two hundred four.",
  "Check the online portal for updated exam rooms.",
  "Remember to keep your phone silent during the lecture.",
  "Reading aloud every day improves rhythm and pronunciation.",
  "The professor asked us to compare two similar cities.",
  "You should submit a short outline before writing the draft.",
  "Solar energy could make indoor farming much cheaper in the future.",
], "m", true);

const REPEAT_MOCK = makeRepeat([
  "Turn left at the main entrance.",
  "The workshop starts at three o'clock sharp.",
  "Printed handouts are available near the front desk.",
  "Many students prefer quiet rooms when preparing for exams.",
  "The exchange office needs one signed letter from your professor.",
  "Parking permits are free for bicycles near the science building.",
  "Clear examples and good timing make every spoken answer stronger.",
], "f", true);

// ==================== TAKE AN INTERVIEW (4 preguntas × 45 s) ====================
const INTERVIEW_1: Ex[] = [
  {
    t: "essay",
    kind: "interview",
    stem: "Tell me about a place in your hometown that you enjoy visiting. Why do you like it?",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "f",
    targetTip: "Band 4.5+: Start immediately, give 1 clear reason + 1 brief example.",
    checks: [
      { label: "Names a specific place", re: "\\b(park|beach|market|library|cafe|café|museum|river|mountain|square|plaza|garden|hill|center|centre)\\b" },
      { label: "Gives a reason", re: "\\b(because|since|so that|the reason|as)\\b" },
      { label: "Adds a detail or example", re: "\\b(for example|for instance|such as|when i|last|every)\\b" },
    ],
    model: "There is a small park near my house that I visit every weekend. I like it because it is quiet and full of trees, so I can relax after a busy week. For example, last Sunday I read a book there for two hours.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "What do you usually do in the evenings to relax after studying or working?",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "m",
    targetTip: "Speak for 35–45 seconds at a steady pace without long pauses.",
    checks: [
      { label: "Describes an activity", re: "\\b(walk|run|cook|read|watch|listen|music|gym|friends|family|game|exercise|tea)\\b" },
      { label: "Uses time/frequency words", re: "\\b(usually|often|every|after|sometimes|always|before)\\b" },
      { label: "Explains the benefit", re: "\\b(because|helps|relax|stress|energy|better|happy|clear)\\b" },
    ],
    model: "After studying, I usually take a short walk outside and then cook dinner while listening to music. It helps me clear my mind and reduce stress before sleep. Sometimes I also video call a friend to practice speaking English.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "Is there a neighborhood in your city that you would recommend to a visitor? Explain why.",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "f",
    targetTip: "Use linking words like 'first', 'also', and 'for example'.",
    checks: [
      { label: "Recommends an area", re: "\\b(recommend|suggest|should visit|area|district|neighborhood|downtown|old town|coast|street)\\b" },
      { label: "Gives a reason", re: "\\b(because|since|full of|famous|known for|great|easy)\\b" },
      { label: "Mentions what to do there", re: "\\b(food|coffee|shops|walk|art|history|museum|market|view|restaurants)\\b" },
    ],
    model: "I would recommend the historic district near the central square. Visitors enjoy it because the streets are easy to walk around and full of cafés and local markets. For instance, you can try traditional food and visit a small art museum in one afternoon.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "How has your hometown changed over the last five or ten years?",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "m",
    targetTip: "Contrast past and present ('used to' vs. 'now').",
    checks: [
      { label: "Mentions a change", re: "\\b(changed|new|more|bigger|better|built|opened|improved|grown|modern)\\b" },
      { label: "Contrasts past and present", re: "\\b(used to|before|ago|now|today|however|while|compared)\\b" },
      { label: "Gives a concrete example", re: "\\b(train|metro|bus|bike|park|buildings|shops|cafes|traffic|schools)\\b" },
    ],
    model: "My hometown has grown a lot in the last ten years. Before, there were few bike lanes and traffic was slow, but now the city has built new parks and better public buses. For example, many students can easily ride to the library.",
  },
];

const INTERVIEW_2: Ex[] = [
  {
    t: "essay",
    kind: "interview",
    stem: "Do you prefer studying alone or with a group? Explain your choice.",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "m",
    targetTip: "State your choice clearly in the first sentence, then contrast briefly.",
    checks: [
      { label: "States a preference", re: "\\b(i prefer|i like|i usually|i would rather)\\b" },
      { label: "Gives a reason", re: "\\b(because|since|the reason)\\b" },
      { label: "Contrasts with the other option", re: "\\b(however|but|although|while|on the other hand)\\b" },
    ],
    model: "I prefer studying alone because I can concentrate better and move at my own speed. However, I sometimes join a group before an exam, since explaining ideas to friends helps me remember them.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "Describe a skill you would like to learn and explain why.",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "f",
    targetTip: "Connect the skill to a future goal (study, career, or travel).",
    checks: [
      { label: "Names a skill", re: "\\b(learn|skill|play|speak|cook|code|program|draw|swim|dance|chinese|mandarin)\\b" },
      { label: "Gives a reason", re: "\\b(because|since|so that|in order to)\\b" },
      { label: "Mentions a plan", re: "\\b(will|going to|plan|hope|would)\\b" },
    ],
    model: "I would like to improve my Mandarin Chinese because I am planning to travel and live in China. I plan to practice twenty minutes every day with short dialogues, so that I can order food and ask for directions confidently.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "How does technology help you learn faster or stay organized?",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "m",
    targetTip: "Name one specific tool or app and describe how you use it.",
    checks: [
      { label: "Mentions technology/apps", re: "\\b(app|phone|laptop|computer|online|calendar|flashcard|video|podcast|tool|digital)\\b" },
      { label: "Explains the benefit", re: "\\b(because|helps|saves|faster|review|remember|organize|track)\\b" },
      { label: "Adds an example", re: "\\b(for example|for instance|such as|every day|before)\\b" },
    ],
    model: "Technology helps me stay organized with digital calendars and language apps. For example, I review vocabulary flashcards on my phone during short bus rides, which saves time and helps me remember new words every day.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "What advice would you give to a student who is nervous before an important exam?",
    minWords: 30,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "f",
    targetTip: "Give 2 concrete tips using 'first' and 'second'.",
    checks: [
      { label: "Gives advice", re: "\\b(should|recommend|advice|try to|important|best way|suggest)\\b" },
      { label: "Mentions preparation/rest", re: "\\b(sleep|practice|plan|schedule|breathe|breaks|early|review)\\b" },
      { label: "Explains why it helps", re: "\\b(because|so that|reduce|calm|focus|confident|remember)\\b" },
    ],
    model: "First, I would suggest practicing with a real timer a few days before the exam, so the format feels familiar. Second, getting a full night of sleep is crucial because a rested mind remembers vocabulary and ideas much more clearly.",
  },
];

const INTERVIEW_MOCK: Ex[] = [
  {
    t: "essay",
    kind: "interview",
    stem: "Why are you interested in studying or living in another country?",
    minWords: 35,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "f",
    targetTip: "Mock round: no pause longer than 2 seconds. Aim for 3–4 full sentences.",
    checks: [
      { label: "States a goal/reason", re: "\\b(because|want to|goal|experience|culture|career|learn|opportunity)\\b" },
      { label: "Mentions personal growth", re: "\\b(perspective|independent|language|skills|friends|grow|world)\\b" },
      { label: "Includes a specific example", re: "\\b(china|university|class|for example|travel|meet|work)\\b" },
    ],
    model: "I want to live abroad because it pushes me to become more independent and understand new perspectives. For example, studying in China will help me practice Mandarin in daily life while learning how international teams collaborate.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "What challenge do you think is hardest when moving to a new country?",
    minWords: 35,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "m",
    targetTip: "Identify one challenge and immediately explain how to handle it.",
    checks: [
      { label: "Identifies a challenge", re: "\\b(language|food|culture|lonely|friends|system|housing|hard|difficult|challenge)\\b" },
      { label: "Explains impact", re: "\\b(because|when|at first|feel|confusing|miss|barrier)\\b" },
      { label: "Mentions a solution", re: "\\b(however|can|prepare|practice|ask|join|apps|slowly)\\b" },
    ],
    model: "I think the hardest challenge at first is the language barrier during everyday tasks like paying bills or ordering food. However, preparing basic phrases beforehand and joining local student groups can make the adjustment much easier.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "How do you plan to keep in touch with family and friends while abroad?",
    minWords: 35,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "f",
    targetTip: "Use future plans ('I plan to', 'I will') and mention time zones.",
    checks: [
      { label: "Mentions communication method", re: "\\b(call|video|message|wechat|chat|photos|email|voice)\\b" },
      { label: "Mentions routine/schedule", re: "\\b(week|sunday|weekend|morning|evening|time zone|regularly|schedule)\\b" },
      { label: "Uses future structure", re: "\\b(will|plan to|going to|hope to)\\b" },
    ],
    model: "I plan to schedule a weekly video call with my family every weekend, taking the time difference into account. During the week, I will also send short voice messages and photos so they can share my daily routine.",
  },
  {
    t: "essay",
    kind: "interview",
    stem: "In what ways can international experience help your future career?",
    minWords: 35,
    voice: true,
    timeLimitSec: 45,
    voiceGender: "m",
    targetTip: "Use academic vocabulary: 'perspective', 'communicate', 'significant'.",
    checks: [
      { label: "Connects to career", re: "\\b(career|job|work|employers|company|international|global|team)\\b" },
      { label: "Mentions key skills", re: "\\b(adapt|communicate|problem|language|culture|perspective|confidence|skills)\\b" },
      { label: "Supports with reason", re: "\\b(because|since|show|value|for example|especially)\\b" },
    ],
    model: "International experience shows employers that you can adapt quickly and solve problems in unfamiliar environments. Because many companies work with global teams, strong cross-cultural communication and language skills give graduates a significant advantage.",
  },
];

// ==================== WRITE AN EMAIL (7 min) ====================
const EMAIL_TASK_1: Ex = {
  t: "essay",
  kind: "email",
  stem: "Your professor posted a reading list that is too long to finish before the exam. Write an email to your professor. Explain the problem and ask for a suggestion.",
  context: "Write at least 60 words in 7 minutes. Use a greeting, explain the issue clearly, make a polite request, and close professionally.",
  minWords: 60,
  timeLimitSec: 420,
  voiceGender: "f",
  targetTip: "Band 4.5+: Cover every bullet politely with varied sentences (no slang).",
  checks: [
    { label: "Greeting (Dear / Hello)", re: "^\\s*(dear|hello|hi)\\b" },
    { label: "Explains the problem", re: "\\b(too long|not enough time|cannot finish|can't finish|difficult|worried|problem|unable)\\b" },
    { label: "Polite request (could / would / may)", re: "\\b(could|would|may|can)\\b[^.?!]*\\?" },
    { label: "Closing (Sincerely / Best regards / Thank you)", re: "(sincerely|best regards|regards|thank you|thanks)" },
  ],
  model:
    "Dear Professor Lee,\nI am writing about the reading list for the upcoming final exam. I am concerned that it is too long for me to finish carefully in the time remaining, because I also have two other major exams that week. Could you please tell me which chapters are the most important to focus on, or suggest a strategy for reviewing them efficiently?\nThank you very much for your time and guidance.\nSincerely,\nAna Silva",
};

const EMAIL_TASK_2: Ex = {
  t: "essay",
  kind: "email",
  stem: "You read a notice about a research assistant position in the biology department. Write an email expressing your interest, mentioning one relevant skill, and asking about the schedule.",
  context: "Write at least 70 words in 7 minutes. Use formal academic tone.",
  minWords: 70,
  timeLimitSec: 420,
  voiceGender: "m",
  targetTip: "Connect your background directly to the role and end with a clear question.",
  checks: [
    { label: "Formal greeting", re: "^\\s*(dear|hello)\\b" },
    { label: "States interest in position", re: "\\b(interested|apply|position|assistant|opportunity|notice)\\b" },
    { label: "Mentions a skill or experience", re: "\\b(experience|skill|data|lab|course|analyze|research|organized|report)\\b" },
    { label: "Asks about schedule/next steps", re: "\\b(hours|schedule|week|deadline|interview|could|would|when)\\b[^.?!]*\\?" },
    { label: "Polite closing", re: "(sincerely|best regards|regards|thank you)" },
  ],
  model:
    "Dear Dr. Ramirez,\nI recently saw the notice for the undergraduate research assistant position in your biology lab, and I would like to express my strong interest. Last semester, I completed a laboratory methods course where I learned to record measurements accurately and analyze data using spreadsheets. Because I also have classes on weekday mornings, could you let me know how many hours per week the position requires and whether afternoon shifts are available?\nThank you for considering my message.\nBest regards,\nLucas Romero",
};

const EMAIL_MOCK: Ex = {
  t: "essay",
  kind: "email",
  stem: "Your group is scheduled to give a presentation tomorrow, but one teammate is sick. Write an email to your instructor explaining the situation and proposing a solution.",
  context: "Write at least 70 words in 7 minutes. Be concise, polite, and solution-focused.",
  minWords: 70,
  timeLimitSec: 420,
  voiceGender: "f",
  targetTip: "Always propose a concrete plan when asking an instructor for flexibility.",
  checks: [
    { label: "Greeting", re: "^\\s*(dear|hello)\\b" },
    { label: "Explains teammate's illness", re: "\\b(sick|ill|fever|unable|cannot attend|miss|health|unwell)\\b" },
    { label: "Proposes a solution", re: "\\b(reschedule|cover|divide|online|record|present|solution|option)\\b" },
    { label: "Polite question", re: "\\b(would|could|may|is it possible)\\b[^.?!]*\\?" },
    { label: "Closing", re: "(sincerely|best regards|regards|thank you)" },
  ],
  model:
    "Dear Professor Evans,\nI am writing on behalf of Group 3 regarding our presentation scheduled for tomorrow afternoon. Unfortunately, one of our teammates, Maya, came down with a fever today and will not be able to attend class. Our remaining members can still present the core findings tomorrow, or we could reschedule for Thursday when everyone is healthy. Could you let us know which option you would prefer?\nThank you for your understanding.\nSincerely,\nDiego Soto",
};

// ==================== ACADEMIC DISCUSSION (10 min) ====================
const DISCUSSION_1: Ex = {
  t: "essay",
  kind: "discussion",
  stem: "Professor: Should universities require every student to take at least one foreign language course?",
  context:
    "Student A: Yes. Languages build thinking skills and open job opportunities.\nStudent B: No. Required courses add stress. Students should choose what to study.\n\nWrite at least 80 words in 10 minutes. Take a clear stand, respond to one classmate, and give a concrete example.",
  minWords: 80,
  timeLimitSec: 600,
  voiceGender: "m",
  targetTip: "Band 4.5–5.0: Use 3 connectors (Although / For example / Therefore) and 85–110 clear words.",
  checks: [
    { label: "Clear opinion", re: "\\b(i (think|believe|agree|disagree)|in my opinion|my view)\\b" },
    { label: "Reason or example", re: "\\b(because|since|for example|for instance|such as)\\b" },
    { label: "Responds to another view", re: "\\b(however|although|while|on the other hand|but|student)\\b" },
  ],
  model:
    "I believe universities should require one foreign language course. Although Student B makes a fair point that required classes can add stress, learning another language teaches students how to communicate across cultures and solve problems differently. For example, many international employers look for graduates who can collaborate with teams abroad. Universities could reduce stress by letting students choose from several languages and offering flexible beginner levels rather than strict exams.",
};

const DISCUSSION_2: Ex = {
  t: "essay",
  kind: "discussion",
  stem: "Professor: Should universities allow students to use AI tutors when completing homework assignments?",
  context:
    "Student A: Yes. AI tutors give instant feedback and help students practice anytime.\nStudent B: No. Students may copy answers and stop thinking critically.\n\nWrite at least 90 words in 10 minutes.",
  minWords: 90,
  timeLimitSec: 600,
  voiceGender: "f",
  targetTip: "Acknowledge the risk, explain how rules can mitigate it, and support with a realistic example.",
  checks: [
    { label: "Clear position", re: "\\b(i (think|believe|agree|disagree)|in my opinion|in my view)\\b" },
    { label: "Addresses classmate's concern", re: "\\b(student|although|while|however|concern|risk|copy)\\b" },
    { label: "Gives a concrete example", re: "\\b(for example|for instance|such as|when|practice|feedback)\\b" },
    { label: "Uses academic vocabulary", re: "\\b(feedback|policy|mitigate|evaluate|critical|effective|approach|skill|guide)\\b" },
  ],
  model:
    "I think universities should allow AI tutors as long as clear guidelines are in place. While Student B raises a valid concern that some learners might copy answers, completely banning helpful technology would ignore how students study today. For example, an AI tutor can explain a difficult grammar rule step by step or test vocabulary late at night when office hours are closed. To mitigate misuse, professors could require students to explain their reasoning in class or show early drafts.",
};

const DISCUSSION_MOCK: Ex = {
  t: "essay",
  kind: "discussion",
  stem: "Professor: Do remote online classes offer the same educational quality as in-person classes?",
  context:
    "Student A: Yes. Online courses save commuting time and let students replay lectures.\nStudent B: No. In-person classes encourage stronger discussion and real teamwork.\n\nWrite at least 90 words in 10 minutes.",
  minWords: 90,
  timeLimitSec: 600,
  voiceGender: "m",
  targetTip: "Compare both options cleanly and avoid repeating the exact wording of Student A/B.",
  checks: [
    { label: "Clear opinion", re: "\\b(i (think|believe|agree|disagree)|in my opinion|my view)\\b" },
    { label: "Contrasts both formats", re: "\\b(although|while|however|whereas|on the other hand|both)\\b" },
    { label: "Concrete example", re: "\\b(for example|for instance|such as|lab|discussion|commut|schedule)\\b" },
    { label: "Strong closing idea", re: "\\b(therefore|overall|best|hybrid|balance|conclude|result)\\b" },
  ],
  model:
    "In my view, online classes rarely replace the full value of in-person learning, although both formats have clear strengths. As Student A points out, recorded lectures are crucial for students who commute long distances or want to review complex topics carefully. However, face-to-face seminars build real communication skills and keep students more engaged during group projects. For example, laboratory experiments and language conversations are far more effective in person. Therefore, a hybrid approach often gives students the best balance.",
};

// ==================== CONSTRUCCIÓN DE UNIDADES ====================
const u = (
  n: number,
  skill: Unit["skill"],
  icon: string,
  title: L,
  sub: string,
  lessons: LessonDef[],
  extra: Partial<Unit> = {},
): Unit => ({
  id: `toefl-u${n}`,
  courseId: "toefl",
  index: n - 1,
  icon,
  title,
  subtitle: sub,
  colorIdx: (n - 1) % 5,
  words: [],
  sentences: [],
  guide: [],
  lessons,
  skill,
  ...extra,
});

const g = (esTitle: string, enTitle: string, zhTitle: string, esBody: string, enBody: string, zhBody: string) => ({
  title: { es: esTitle, en: enTitle, zh: zhTitle },
  body: { es: esBody, en: enBody, zh: zhBody },
});

let cached: Unit[] | null = null;

export const getToeflUnits = (): Unit[] => {
  if (cached) return cached;
  const vocabLessons = (n: number): LessonDef[] => [
    lesson(`toefl-u${n}-learn`, "learn", { en: "New words", es: "Palabras nuevas", zh: "新单词" }),
    lesson(`toefl-u${n}-listen`, "listen", { en: "Listen", es: "Escucha", zh: "听力" }),
    lesson(`toefl-u${n}-test`, "test", { en: "Review", es: "Repaso", zh: "复习" }),
  ];

  cached = [
    // U1
    u(1, "vocab", "📚", { es: "Vocabulario académico 1", en: "Academic vocabulary 1", zh: "学术词汇 1" }, "analyze · approach · assess · sustain", vocabLessons(1), {
      words: VOCAB_1,
      sentences: SENT_1,
      guide: [
        g(
          "Tu meta: B1 → >85 (Banda 4.5–5.0)",
          "Your goal: B1 → >85 (Band 4.5–5.0)",
          "你的目标：B1 → >85（4.5–5.0 分档）",
          "Desde 2026 el TOEFL iBT califica de 1 a 6 (en pasos de 0.5) y muestra el equivalente 0–120 hasta enero de 2028. Banda 4.0 = 72–85, Banda 4.5 = 86–94 (B2 sólido), Banda 5.0 = 95–106. ¡Con práctica diaria hasta mediados de 2027 el objetivo >85 es muy alcanzable!",
          "Since January 2026 the TOEFL iBT uses a 1–6 band scale (0.5 steps) alongside the comparable 0–120 score until 2028. Band 4.0 = 72–85, Band 4.5 = 86–94 (solid B2), Band 5.0 = 95–106.",
          "自 2026 年 1 月起托福 iBT 采用 1–6 分档（0.5 递增），2028 年前同时提供 0–120 换算分：4.0 = 72–85，4.5 = 86–94，5.0 = 95–106。",
        ),
        g(
          "Aprende palabras con colocaciones",
          "Learn words with collocations",
          "连同搭配一起记词",
          "En Reading y Writing puntúa más saber qué palabras van juntas: analyze data, significant increase, strong evidence, assess performance.",
          "Learn collocations instead of isolated words: analyze data, significant increase, strong evidence, assess performance.",
          "不要孤立背词，记住高频搭配：analyze data、significant increase、strong evidence、assess performance。",
        ),
      ],
    }),
    // U2
    u(2, "reading", "📖", { es: "Lectura 1: palabras y vida diaria", en: "Reading 1: words & daily life", zh: "阅读 1：补全单词与日常文本" }, "Complete the Words · Notice · Email", [
      lesson("toefl-u2-l1", "reading", { en: "Complete the Words", es: "Completar palabras", zh: "补全单词" }, COMPLETE_1),
      lesson("toefl-u2-l2", "reading", { en: "Read in Daily Life: notice", es: "Leer aviso comunitario", zh: "日常阅读：通知" }, [
        mc("What is the main purpose of the notice?", ["To announce new parking rules", "To advertise free evening classes", "To ask for volunteers", "To report a schedule change"], 1, "The notice opens by announcing free evening classes.", { passage: { title: "Notice", text: NOTICE } }),
        mc("What must people do to register?", ["Call the center on Friday", "Pay $15 online", "Go to the front desk and bring ID", "Attend the first class"], 2, "Registration is at the front desk, and a valid ID is required.", { passage: { title: "Notice", text: NOTICE } }),
        mc("Which class does NOT require a materials fee?", ["Beginner cooking", "Digital photography", "English conversation practice", "All of them"], 2, "The $15 fee applies only to cooking and photography.", { passage: { title: "Notice", text: NOTICE } }),
      ]),
      lesson("toefl-u2-l3", "reading", { en: "Read in Daily Life: email", es: "Leer correo a profesor", zh: "日常阅读：邮件" }, [
        mc("Why is Maya writing to the professor?", ["To complain about the lab", "To explain an absence and ask for help", "To change her major", "To ask for a longer deadline"], 1, "She will miss the lab and wants to collect the lab sheet.", { passage: { title: "Email", text: EMAIL_READ } }),
        mc("What does Maya suggest?", ["Doing the lab on Saturday", "Visiting office hours on Friday", "Sending a friend", "Skipping the data analysis"], 1, "She asks to come to office hours on Friday.", { passage: { title: "Email", text: EMAIL_READ } }),
      ]),
    ], {
      guide: [
        g(
          "Estrategia: Complete the Words",
          "Strategy: Complete the Words",
          "补全单词技巧",
          "Mira primero la función gramatical del espacio (sustantivo, verbo, plural -s, pasado -ed). Luego cuenta las letras exactas que faltan.",
          "Check the grammar role first (noun, verb, plural -s, past -ed), then verify spelling accurately.",
          "先判断空格处的词性和语法形式（名词复数、过去式等），再准确拼写。",
        ),
      ],
    }),
    // U3
    u(3, "listening", "🎧", { es: "Escucha 1: respuestas y conversación", en: "Listening 1: responses & conversation", zh: "听力 1：应答与对话" }, "Listen & Respond · 2-Voice Conversation", [
      lesson("toefl-u3-l1", "listening", { en: "Listen and Choose a Response", es: "Escuchar y elegir respuesta", zh: "听后选择应答" }, [
        respond("Excuse me, do you know when the next shuttle to campus leaves?", "It leaves in about ten minutes.", ["I walked to campus yesterday.", "The shuttle is very comfortable.", "Yes, I know the driver."], "f"),
        respond("I can't believe the library is closing early today.", "Me neither. Should we study at the café instead?", ["I borrowed three books.", "It is on the second floor.", "Yes, it opens at nine."], "m"),
        respond("Would you mind if I opened the window?", "Not at all, it's a bit warm in here.", ["I opened it yesterday.", "The window is new.", "Yes, I would like some water."], "f"),
        respond("How did your presentation go?", "Better than I expected, thanks.", ["I presented it on a screen.", "It is about biology.", "At two o'clock."], "m"),
        respond("Have you finished the lab report yet?", "Almost. I just need to write the conclusion.", ["The lab is closed on Sunday.", "I reported it to the office.", "No, I don't like labs."], "f"),
        respond("Could I borrow your notes from Tuesday's lecture?", "Sure, I'll send you a photo after class.", ["Tuesday is my favorite day.", "Yes, the lecture was long.", "No, I left the notebook at the park."], "m"),
      ]),
      lesson("toefl-u3-l2", "listening", { en: "Conversation: parking permit", es: "Conversación: estacionamiento", zh: "对话：停车证" }, [
        mc("Why does the student visit the office?", ["To pay a fine", "To get a parking permit", "To change dorms", "To ask about a bus route"], 1, "She says she is there about a parking permit.", { say: sayConvo(CONVO_1_TURNS) }),
        mc("What is true about the Zone B permit?", ["It is free for commuters", "It costs $120 per semester", "It is only for dorm residents", "It must be paid in person"], 1, "Zone B costs one hundred twenty dollars for the semester, payable online.", { say: sayConvo(CONVO_1_TURNS) }),
        mc("When can the student pick up the permit?", ["Today", "Tomorrow morning", "Next week", "After the semester"], 1, "The system updates overnight.", { say: sayConvo(CONVO_1_TURNS) }),
      ]),
    ], {
      guide: [
        g(
          "Escucha intención, no palabras repetidas",
          "Listen for intent, not repeated words",
          "听意图而非重复词汇",
          "Las respuestas incorrectas en TOEFL suelen repetir una palabra del audio (p. ej. 'shuttle', 'window') sin responder realmente a la intención.",
          "Wrong choices often echo a keyword from the audio without actually answering the speaker's intent.",
          "干扰项常常重复音频里的原词，但并未回应说话人的真正意图。",
        ),
      ],
    }),
    // U4
    u(4, "writing", "✍️", { es: "Escritura 1: oraciones y correo", en: "Writing 1: sentences & email", zh: "写作 1：造句与邮件" }, "Build a Sentence · Write an Email (7 min)", [
      lesson("toefl-u4-l1", "writing", { en: "Build a Sentence 1", es: "Armar oraciones 1", zh: "组句 1" }, BUILD_1),
      lesson("toefl-u4-l2", "writing", { en: "Write an Email 1", es: "Escribir un correo 1", zh: "写电子邮件 1" }, [EMAIL_TASK_1]),
    ], {
      guide: [
        g(
          "Estructura de Email (7 min)",
          "Email structure (7 min)",
          "电子邮件结构（7 分钟）",
          "1) Saludo formal (Dear Professor …). 2) Motivo en 1 frase. 3) Detalle/problema. 4) Petición educada (Could you…?). 5) Despedida (Sincerely / Best regards).",
          "1) Greeting, 2) Purpose in one line, 3) Brief detail, 4) Polite request, 5) Professional closing.",
          "1) 礼貌称呼 2) 一句话说明目的 3) 简述细节 4) 礼貌请求 5) 正式落款。",
        ),
      ],
    }),
    // U5
    u(5, "speaking", "🗣️", { es: "Habla 1: repetir y entrevista", en: "Speaking 1: repeat & interview", zh: "口语 1：跟读与面试" }, "7 Sentences · 4-Question Interview (45 s)", [
      lesson("toefl-u5-l1", "speaking", { en: "Listen and Repeat 1", es: "Escuchar y repetir 1", zh: "听后复述 1" }, REPEAT_1),
      lesson("toefl-u5-l2", "speaking", { en: "Take an Interview 1", es: "Entrevista 1 (45 s)", zh: "模拟面试 1（45 秒）" }, INTERVIEW_1),
    ], {
      guide: [
        g(
          "En el examen real no hay tiempo de preparación",
          "No prep time on Take an Interview",
          "模拟面试无准备时间",
          "Tienes 45 segundos por pregunta inmediatamente tras escucharla. Fórmula B2: Respuesta directa → Razón (because) → Ejemplo breve (for example).",
          "Answer each question right away within 45 s: Direct answer → Reason (because) → Short example (for example).",
          "每题听完立即作答，限时 45 秒。公式：直接观点 → 原因 → 简短例子。",
        ),
      ],
    }),
    // U6
    u(6, "reading", "🔬", { es: "Lectura académica 1", en: "Academic reading 1", zh: "学术阅读 1" }, "Waggle Dance · Urban Heat Islands", [
      lesson("toefl-u6-l1", "reading", { en: "The waggle dance", es: "La danza de las abejas", zh: "蜜蜂的摇摆舞" }, [
        mc("What does the length of the straight section of the dance indicate?", ["The type of flower", "The distance to the food", "The number of bees needed", "The time of day"], 1, "The passage says the length of that section shows the distance.", { passage: { title: "Honeybees", text: BEES } }),
        mc('The word "forager" in the passage is closest in meaning to a bee that', ["builds the honeycomb", "searches for food", "guards the hive", "produces honey"], 1, "A forager finds nectar and returns to the hive.", { passage: { title: "Honeybees", text: BEES } }),
        mc("What can be inferred from the experiments with feeding stations?", ["Bees prefer moving food", "The dance passes on accurate information", "Bees ignore the sun", "Only some bees can dance"], 1, "Nestmates arrived at the correct places after the stations were moved.", { passage: { title: "Honeybees", text: BEES } }),
        mc("What does the angle of the straight middle section show?", ["The depth of the flower", "The direction relative to the sun", "The size of the hive", "The temperature outside"], 1, "The angle shows direction relative to the sun.", { passage: { title: "Honeybees", text: BEES } }),
      ]),
      lesson("toefl-u6-l2", "reading", { en: "Urban heat islands", es: "Islas de calor urbanas", zh: "城市热岛" }, [
        mc("What is the main idea of the passage?", ["Trees are expensive to plant", "Cities are warmer than nearby rural areas for several reasons, and planners can reduce the effect", "Air conditioning should be banned", "Wind always cools cities"], 1, "The passage explains causes and then solutions.", { passage: { title: "Urban heat", text: HEAT } }),
        mc("Why do asphalt surfaces make cities hotter?", ["They block the wind", "They absorb sunlight and release heat slowly", "They reduce plant growth", "They reflect sunlight"], 1, "They absorb sunlight and release it as heat after sunset.", { passage: { title: "Urban heat", text: HEAT } }),
        mc('The word "offset" in the passage is closest in meaning to', ["increase", "balance out", "delay", "measure"], 1, "Savings in energy can balance out the cost.", { passage: { title: "Urban heat", text: HEAT } }),
        mc("Which solution is NOT mentioned in the passage?", ["Painting roofs white", "Planting street trees", "Building green roofs", "Opening underground tunnels"], 3, "Underground tunnels are never mentioned.", { passage: { title: "Urban heat", text: HEAT } }),
      ]),
    ], {
      guide: [
        g(
          "Tipos clásicos de pregunta académica",
          "Classic academic question types",
          "学术阅读常见题型",
          "En B2/Banda 4.5 practica: idea principal (main idea), vocabulario por contexto (closest in meaning), inferencia (inferred) y negación (NOT mentioned).",
          "Focus on main idea, vocabulary in context, inference, and negative factual (NOT mentioned) questions.",
          "重点练习主旨题、语境词义题、推断题和否定事实题（NOT mentioned）。",
        ),
      ],
    }),
    // U7
    u(7, "vocab", "🧠", { es: "Vocabulario académico 2", en: "Academic vocabulary 2", zh: "学术词汇 2" }, "derive · estimate · indicate · source", vocabLessons(7), {
      words: VOCAB_2,
      sentences: SENT_2,
      guide: [
        g(
          "Verbos científicos clave",
          "Key scientific verbs",
          "核心科研动词",
          "Verbos como indicate, estimate, interpret o derive aparecen casi en cada lectura o charla: 'The data indicate that…', 'Experts estimate that…'.",
          "Expect these in science talks and passages: 'The data indicate that…', 'Experts estimate that…'.",
          "常见于科学讲座与阅读：The data indicate that…、Experts estimate that…。",
        ),
      ],
    }),
    // U8
    u(8, "listening", "📢", { es: "Escucha 2: anuncios y charla", en: "Listening 2: announcements & talk", zh: "听力 2：通知与讲座" }, "US + UK Accents · Academic Talk", [
      lesson("toefl-u8-l1", "listening", { en: "Shuttle announcement", es: "Anuncio: bus del campus", zh: "通知：校车改道" }, [
        mc("What is the announcement mainly about?", ["A new shuttle fare", "A change in the shuttle route", "A bookstore sale", "A road race"], 1, "Route 4 will use Fifth Avenue because of construction.", { say: sayHidden(ANNOUNCE_1, { gender: "m" }) }),
        mc("Where should students board instead of the science building stop?", ["In front of the library", "Beside the bookstore", "On Maple Street", "At the main gate"], 1, "The new stop is beside the bookstore.", { say: sayHidden(ANNOUNCE_1, { gender: "m" }) }),
      ]),
      lesson("toefl-u8-l2", "listening", { en: "Library notice (UK accent)", es: "Anuncio biblioteca (acento UK)", zh: "图书馆通知（英音）" }, [
        mc("When will the reading room stay open until midnight?", ["Every weekend", "Starting next Monday", "Only during summer", "On Fridays only"], 1, "Extended hours start next Monday for exam revision.", { say: sayHidden(ANNOUNCE_2_GB, { gender: "f", accent: "gb" }) }),
        mc("How far in advance must group study rooms be booked?", ["Thirty minutes", "One hour", "Two hours", "One day"], 2, "Group rooms must be booked online at least two hours in advance.", { say: sayHidden(ANNOUNCE_2_GB, { gender: "f", accent: "gb" }) }),
      ]),
      lesson("toefl-u8-l3", "listening", { en: "Academic talk: camouflage", es: "Charla: camuflaje animal", zh: "讲座：动物伪装" }, [
        mc("What is the talk mainly about?", ["How animals use camouflage", "How insects communicate", "Why animals migrate", "How skin heals"], 0, "The speaker introduces camouflage in animals.", { say: sayHidden(TALK_1, { gender: "f" }) }),
        mc("Why does the professor mention the stick insect?", ["To show an animal that resembles its surroundings", "To explain a hormone", "To compare it with the cuttlefish's speed", "To describe an endangered species"], 0, "It looks almost exactly like a twig.", { say: sayHidden(TALK_1, { gender: "f" }) }),
        mc("Why do scientists think the cuttlefish's skin changes are controlled by the nervous system?", ["Hormones would work too slowly", "The skin has no color", "Cuttlefish cannot sense light", "It happens only at night"], 0, "The change happens within a second, too fast for hormones.", { say: sayHidden(TALK_1, { gender: "f" }) }),
        mc("Besides color, what else can the cuttlefish change?", ["Its size", "The texture of its skin", "Its body temperature", "Its sound"], 1, "It changes both color and skin texture.", { say: sayHidden(TALK_1, { gender: "f" }) }),
      ]),
    ], {
      guide: [
        g(
          "Acentos internacionales en TOEFL",
          "International accents on TOEFL",
          "托福多口音听力",
          "El TOEFL incluye hablantes de EE. UU., Reino Unido, Canadá y Australia. Acostúmbrate a palabras equivalentes: 'revision' = 'review', 'lift' = 'elevator'.",
          "TOEFL Listening includes US, UK, and international speakers — learn quick equivalents like revision/review and lift/elevator.",
          "托福听力包含美音、英音等多种口音，注意常见对应词：revision/review、lift/elevator。",
        ),
      ],
    }),
    // U9
    u(9, "writing", "💬", { es: "Escritura 2: discusión académica", en: "Writing 2: academic discussion", zh: "写作 2：学术讨论" }, "Build B2 · Discussion (10 min)", [
      lesson("toefl-u9-l1", "writing", { en: "Build a Sentence 2 (B2)", es: "Armar oraciones 2 (B2)", zh: "组句 2（B2）" }, BUILD_2),
      lesson("toefl-u9-l2", "writing", { en: "Academic discussion 1", es: "Discusión académica 1", zh: "学术讨论 1" }, [DISCUSSION_1]),
    ], {
      guide: [
        g(
          "Fórmula para 10 min en Academic Discussion",
          "10-min Academic Discussion blueprint",
          "10 分钟学术讨论模板",
          "Frase 1: postura clara. Frase 2: responde a un estudiante ('Although Student B is right that…'). Frase 3–4: razón + ejemplo propio. Frase 5: solución o cierre breve.",
          "Line 1: clear position. Line 2: engage one student. Lines 3–4: reason + original example. Line 5: brief wrap-up.",
          "第 1 句表明立场；第 2 句回应同学观点；第 3–4 句给出理由和原创例子；第 5 句简短总结。",
        ),
      ],
    }),
    // U10
    u(10, "reading", "🌱", { es: "Lectura 2 (B2): laboratorio y granjas", en: "Reading 2 (B2): lab & vertical farms", zh: "阅读 2（B2）：实验室与垂直农业" }, "Complete 2 · Policy · Academic", [
      lesson("toefl-u10-l1", "reading", { en: "Complete the Words 2", es: "Completar palabras 2", zh: "补全单词 2" }, COMPLETE_2),
      lesson("toefl-u10-l2", "reading", { en: "Daily life: lab safety policy", es: "Normas de laboratorio", zh: "日常阅读：实验室安全" }, [
        mc("Where should students store food and drinks?", ["Under the desk", "Inside hallway lockers", "On shelf B", "By the window"], 1, "Food and drinks must remain inside hallway lockers.", { passage: { title: "Lab Safety Policy", text: LAB_POLICY } }),
        mc("What should a student do if glass breaks?", ["Clean it up right away", "Ignore it until class ends", "Report it to the teaching assistant", "Put it on shelf B"], 2, "Students should not touch it and must tell the teaching assistant.", { passage: { title: "Lab Safety Policy", text: LAB_POLICY } }),
        mc("When must equipment be returned?", ["At the end of the week", "Ten minutes before the lab ends", "After the safety check", "Before entering Room 204"], 1, "Clean equipment goes back to shelf B ten minutes before class ends.", { passage: { title: "Lab Safety Policy", text: LAB_POLICY } }),
      ]),
      lesson("toefl-u10-l3", "reading", { en: "Vertical farming", es: "Granjas verticales", zh: "垂直农业" }, [
        mc("What replaces sunlight in vertical farms?", ["Mirrors", "LED light", "Open glass roofs", "Hot water pipes"], 1, "Plants receive LED light and nutrient-rich water.", { passage: { title: "Vertical Farming", text: VERTICAL_FARM } }),
        mc("What is one advantage mentioned in the passage?", ["They need zero electricity", "They use much less water than traditional farms", "They grow only winter crops", "Equipment is very cheap"], 1, "Vertical farms use up to 90 percent less water.", { passage: { title: "Vertical Farming", text: VERTICAL_FARM } }),
        mc('The word "spoilage" in the passage refers to', ["faster plant growth", "food going bad before being eaten", "higher electricity prices", "lower transport speeds"], 1, "Because food stays close to buyers, less food goes bad in transit.", { passage: { title: "Vertical Farming", text: VERTICAL_FARM } }),
        mc("What do critics say is a major drawback?", ["Heavy water use", "High electricity demand for lighting", "Too much soil", "Lack of shelf space"], 1, "Artificial lighting requires a large amount of electricity.", { passage: { title: "Vertical Farming", text: VERTICAL_FARM } }),
      ]),
    ], {
      guide: [
        g(
          "Maneja el tiempo en Reading",
          "Pacing tip for Reading",
          "阅读时间分配技巧",
          "En el TOEFL adaptativo el primer módulo decide si pasas al módulo difícil. No te estanques más de 60 s en una sola pregunta; descarta 2 opciones obvias y avanza.",
          "Don't stall over 60 seconds on a single item — eliminate two obvious distractors and keep moving.",
          "单题不要卡顿超过 60 秒，先排除两个明显错误项再做判断。",
        ),
      ],
    }),
    // U11
    u(11, "listening", "🎓", { es: "Escucha 3 (B2): tutoría y memoria", en: "Listening 3 (B2): advisor & memory", zh: "听力 3（B2）：导师与记忆" }, "Responses · 2-Voice · UK Talk", [
      lesson("toefl-u11-l1", "listening", { en: "Listen & Respond 2", es: "Escuchar y responder 2", zh: "听后应答 2" }, [
        respond("Do you think we should submit the outline tonight?", "That's a good idea, so we have time to edit tomorrow.", ["The outline is on page four.", "I submitted the exam last year.", "Yes, tonight is very cold."], "f", "gb"),
        respond("I didn't quite catch the deadline for the survey.", "The professor said it's due next Wednesday at noon.", ["I surveyed fifty classmates.", "The deadline was easy.", "Yes, I caught the bus."], "m", "us"),
        respond("Would you rather work on the slides or the script?", "I'll handle the slides if you're okay with the script.", ["The script is about history.", "Yes, I worked yesterday.", "It slides very fast."], "f", "us"),
        respond("Sorry I'm late — the tube was delayed again.", "No worries at all, we just started reading the prompt.", ["Yes, the tube is blue.", "I was late last month.", "Thanks for leaving."], "m", "gb"),
        respond("Is this seat taken?", "No, go right ahead.", ["I took the seat yesterday.", "Yes, I'm sitting here.", "No, the exam is hard."], "f", "us"),
        respond("Shall we take a five-minute break before reviewing part two?", "Sounds great, I could use some water.", ["We reviewed two parts.", "Yes, I broke the pencil.", "At ten o'clock yesterday."], "m", "gb"),
        respond("Have you checked whether the lab is open on Saturday?", "Not yet, I'll look at the department website now.", ["Yes, Saturday is sunny.", "The lab is very clean.", "I checked out two books."], "f", "us"),
      ]),
      lesson("toefl-u11-l2", "listening", { en: "Conversation: research topic", es: "Conversación: tema de ensayo", zh: "对话：论文选题" }, [
        mc("What is the student's proposed paper topic?", ["Electric buses", "Bike lanes", "Airport taxes", "Subway tickets"], 0, "He wants to write about electric buses.", { say: sayConvo(CONVO_2_TURNS) }),
        mc("What concern does Professor Patel raise?", ["The topic is unrelated to the class", "The topic might be too broad", "There are no reports available", "Five pages is too long"], 1, "She says it might be a bit broad for a five-page paper.", { say: sayConvo(CONVO_2_TURNS) }),
        mc("What will the student send on Monday?", ["A finished draft", "A short outline", "A slide deck", "A printed survey"], 1, "He promises to send a short outline on Monday.", { say: sayConvo(CONVO_2_TURNS) }),
      ]),
      lesson("toefl-u11-l3", "listening", { en: "Academic talk: sleep (UK accent)", es: "Charla: sueño y memoria (UK)", zh: "讲座：睡眠与记忆（英音）" }, [
        mc("What is the main topic of the lecture?", ["How dreams predict events", "How sleep helps stabilize memories", "Why students dislike exams", "How coffee affects hearing"], 1, "The lecture focuses on memory consolidation during sleep.", { say: sayHidden(TALK_2_GB, { gender: "m", accent: "gb" }) }),
        mc("What happens during deep sleep according to the speaker?", ["Memories are erased completely", "Information moves into long-term networks", "Brain activity stops", "New words are forgotten"], 1, "Neural patterns replay and transfer information into long-term storage.", { say: sayHidden(TALK_2_GB, { gender: "m", accent: "gb" }) }),
        mc("How did the two student groups differ in the study?", ["One group slept eight hours after revising", "One group studied twice as many words", "One group took an oral test", "One group studied in the morning"], 0, "Students who slept eight hours remembered significantly more terms.", { say: sayHidden(TALK_2_GB, { gender: "m", accent: "gb" }) }),
      ]),
    ], {
      guide: [
        g(
          "Toma notas tipo mapa corto",
          "Short-form note-taking",
          "简短笔记法",
          "En charlas anota solo: Tema → 2 conceptos clave → 1 ejemplo/estudio. Usa flechas (→) y abreviaturas para no perder la siguiente idea.",
          "Jot down only: Topic → 2 key points → 1 study/example. Use arrows (→) instead of full sentences.",
          "只记关键词：主题 → 两个要点 → 一个例子/实验，用箭头代替整句。",
        ),
      ],
    }),
    // U12
    u(12, "speaking", "🎙️", { es: "Habla 2 (B2): hábitos y tecnología", en: "Speaking 2 (B2): study & tech", zh: "口语 2（B2）：学习与科技" }, "7 New Sentences · Interview 2 (45 s)", [
      lesson("toefl-u12-l1", "speaking", { en: "Listen and Repeat 2", es: "Escuchar y repetir 2", zh: "听后复述 2" }, REPEAT_2),
      lesson("toefl-u12-l2", "speaking", { en: "Take an Interview 2", es: "Entrevista 2 (45 s)", zh: "模拟面试 2（45 秒）" }, INTERVIEW_2),
    ], {
      guide: [
        g(
          "Cómo sonar más natural al repetir",
          "Chunking for Listen & Repeat",
          "听后复述：意群记忆法",
          "No memorices palabras sueltas; agrupa cada oración en 2–3 bloques de sentido ('The professor asked us' / 'to compare' / 'two similar cities').",
          "Group sentences into 2–3 meaning chunks rather than single words to stay accurate under pressure.",
          "按意群把句子分成 2–3 个小块来记忆，比死记单个单词更准确。",
        ),
      ],
    }),
    // U13
    u(13, "vocab", "🔗", { es: "Vocabulario académico 3: argumentación", en: "Academic vocabulary 3: arguments", zh: "学术词汇 3：论证" }, "consequence · evaluate · hypothesis", vocabLessons(13), {
      words: VOCAB_3,
      sentences: SENT_3,
      guide: [
        g(
          "Conectores de Banda 4.5–5.0",
          "Band 4.5–5.0 connectors",
          "高分衔接词",
          "Eleva tu Writing y Speaking sustituyendo 'but/so' por contrast, consequence, justify, demonstrate y relevant.",
          "Upgrade plain 'but/so' arguments using words like contrast, consequence, justify, demonstrate, and relevant.",
          "用 contrast、consequence、justify、demonstrate、relevant 等词提升论证质量。",
        ),
      ],
    }),
    // U14
    u(14, "reading", "🏛️", { es: "Lectura 3 (Módulo alto)", en: "Reading 3 (Upper module)", zh: "阅读 3（高分模块）" }, "Complete 3 · Silk Road · Choice", [
      lesson("toefl-u14-l1", "reading", { en: "Complete the Words 3", es: "Completar palabras 3", zh: "补全单词 3" }, COMPLETE_3),
      lesson("toefl-u14-l2", "reading", { en: "The Silk Road", es: "La Ruta de la Seda", zh: "丝绸之路" }, [
        mc("What does the passage emphasize besides silk?", ["Military invasions", "Exchange of goods and ideas across cultures", "Building ocean ships", "Local farming taxes"], 1, "It highlights goods like paper/spices plus knowledge in astronomy, medicine, and printing.", { passage: { title: "The Silk Road", text: SILK_ROAD } }),
        mc("How did most goods move along the route?", ["One merchant carried them all the way", "Through a chain of regional markets", "By airplane and railway", "Only along sea routes"], 1, "Very few merchants traveled the entire route; goods passed between regional markets.", { passage: { title: "The Silk Road", text: SILK_ROAD } }),
        mc("Why did caravan traffic decline in the sixteenth century?", ["Silk stopped being made", "Ocean shipping became faster and cheaper", "Mountains blocked every city", "Merchants stopped trading ideas"], 1, "Faster, cheaper ocean shipping reduced overland caravans.", { passage: { title: "The Silk Road", text: SILK_ROAD } }),
        mc("Which idea exchange is NOT listed?", ["Astronomy", "Medicine", "Printing techniques", "Modern banking"], 3, "Modern banking is not mentioned.", { passage: { title: "The Silk Road", text: SILK_ROAD } }),
      ]),
      lesson("toefl-u14-l3", "reading", { en: "The paradox of choice", es: "La paradoja de elegir", zh: "选择的悖论" }, [
        mc("What happened in the jam experiment?", ["More varieties led to more purchases", "Six varieties led to more actual purchases", "Shoppers refused to look at 24 varieties", "All jams were free"], 1, "Although 24 attracted more looks, the display with six produced more sales.", { passage: { title: "The Paradox of Choice", text: CHOICE_PARADOX } }),
        mc("Why can too many options reduce satisfaction?", ["Prices always rise", "People fear choosing wrongly and over-compare details", "Stores close early", "Products lose quality"], 1, "Too many options trigger worry about making a mistake.", { passage: { title: "The Paradox of Choice", text: CHOICE_PARADOX } }),
        mc('The word "mitigate" in the passage is closest in meaning to', ["ignore", "reduce", "create", "advertise"], 1, "Businesses reduce overload by organizing options clearly.", { passage: { title: "The Paradox of Choice", text: CHOICE_PARADOX } }),
        mc("How do educators apply this finding?", ["By hiding all course descriptions", "By recommending a few strong starting points", "By forcing identical schedules", "By offering 100 electives"], 1, "They organize options clearly or highlight starting points.", { passage: { title: "The Paradox of Choice", text: CHOICE_PARADOX } }),
      ]),
    ], {
      guide: [
        g(
          "Cuidado con los extremos en respuestas",
          "Watch out for extreme words",
          "警惕绝对化选项",
          "Opciones con 'always', 'never', 'zero', 'all' casi siempre son trampas en el módulo alto de Reading.",
          "Choices using 'always', 'never', 'only', or 'completely' are often traps in upper-module Reading.",
          "包含 always、never、only 等绝对词的选项在阅读高分模块中常为干扰项。",
        ),
      ],
    }),
    // U15
    u(15, "listening", "✈️", { es: "Escucha avanzada (Módulo alto)", en: "Listening upper module", zh: "听力高分模块" }, "Exchange · Career Fair · Nudges", [
      lesson("toefl-u15-l1", "listening", { en: "Conversation: exchange program", es: "Conversación: intercambio (UK/US)", zh: "对话：交换项目" }, [
        mc("What is still missing from the student's application?", ["His passport photo", "His language certificate", "A signed recommendation letter", "His transcript"], 2, "The advisor says they still need one signed recommendation letter.", { say: sayConvo(CONVO_3_TURNS) }),
        mc("Who will the student ask for the missing document?", ["His advisor", "His biology professor", "The sports coach", "A classmate"], 1, "He plans to ask his biology professor right away.", { say: sayConvo(CONVO_3_TURNS) }),
        mc("When is the final deadline?", ["Tomorrow morning", "Next Friday at 4 p.m.", "Next Monday at noon", "At the end of autumn"], 1, "It must be uploaded by next Friday at four o'clock.", { say: sayConvo(CONVO_3_TURNS) }),
      ]),
      lesson("toefl-u15-l2", "listening", { en: "Career fair announcement", es: "Anuncio: feria laboral", zh: "通知：招聘会" }, [
        mc("Where is the career fair being held?", ["In the library", "In the indoor sports arena", "Beside the bookstore", "In Hall C"], 1, "It takes place in the indoor sports arena.", { say: sayHidden(ANNOUNCE_3, { gender: "f" }) }),
        mc("What should students do before attending?", ["Mail their diplomas", "Check the portal to schedule brief interviews", "Buy a parking permit", "Email the mayor"], 1, "They are advised to check the portal beforehand to book short interviews.", { say: sayHidden(ANNOUNCE_3, { gender: "f" }) }),
      ]),
      lesson("toefl-u15-l3", "listening", { en: "Academic talk: default nudges", es: "Charla: economía conductual", zh: "讲座：默认助推" }, [
        mc("What is a default nudge?", ["A legal ban", "A pre-selected option that guides decisions", "A cash reward", "A random survey"], 1, "People often stick with a pre-selected option because switching takes effort.", { say: sayHidden(TALK_3, { gender: "f" }) }),
        mc("Why does the speaker mention retirement savings plans?", ["To show how automatic enrollment raises participation", "To complain about salaries", "To argue against saving money", "To explain bank interest rates"], 0, "Auto-enrollment produces much higher participation.", { say: sayHidden(TALK_3, { gender: "f" }) }),
        mc("What is important about default options?", ["They remove freedom to choose", "They still allow people to opt out", "They work only in universities", "They cost nothing to design"], 1, "People keep the freedom to opt out.", { say: sayHidden(TALK_3, { gender: "f" }) }),
      ]),
    ], {
      guide: [
        g(
          "Por qué el ejemplo importa en charlas",
          "Why examples matter in talks",
          "讲座中举例的作用",
          "Cuando un profesor da un ejemplo (p. ej. planes de ahorro), la pregunta casi siempre pregunta *para qué* lo mencionó ('To illustrate…').",
          "When a lecturer introduces an example, expect a 'Why does the speaker mention…?' question.",
          "讲座出现具体例子时，考题常问“教授为什么提到……”。",
        ),
      ],
    }),
    // U16
    u(16, "writing", "🚀", { es: "Escritura avanzada (Banda 4.5–5.0)", en: "Writing advanced (Band 4.5–5.0)", zh: "高级写作（4.5–5.0）" }, "Build 3 · Email 2 · Discussion 2", [
      lesson("toefl-u16-l1", "writing", { en: "Build a Sentence 3", es: "Armar oraciones 3", zh: "组句 3" }, BUILD_3),
      lesson("toefl-u16-l2", "writing", { en: "Write an Email 2", es: "Correo: asistente de lab", zh: "邮件：申请研究助理" }, [EMAIL_TASK_2]),
      lesson("toefl-u16-l3", "writing", { en: "Academic discussion 2", es: "Discusión: tutores de IA", zh: "讨论：AI 辅导工具" }, [DISCUSSION_2]),
    ], {
      guide: [
        g(
          "Revisión rápida de 60 segundos",
          "60-second proofreading check",
          "最后 60 秒自检清单",
          "Reserva el último minuto para revisar: 1) sujeto + verbo concordando, 2) artículos (a/the), 3) signos de puntuación, 4) que no repetiste la misma palabra 4 veces.",
          "Save the last minute to check subject-verb agreement, articles (a/the), punctuation, and word variety.",
          "留出最后一分钟检查：主谓一致、冠词、标点和用词多样性。",
        ),
      ],
    }),
    // U17
    u(17, "vocab", "⚡", { es: "Vocabulario académico 4: causa y cambio", en: "Academic vocabulary 4: change", zh: "学术词汇 4：因果与变化" }, "allocate · crucial · mitigate · shift", vocabLessons(17), {
      words: VOCAB_4,
      sentences: SENT_4,
      guide: [
        g(
          "Parafrasear es la llave del >85",
          "Paraphrasing unlocks >85",
          "同义改写是突破 85 分的关键",
          "En Reading y Listening la respuesta correcta rara vez copia el texto literal: 'reduce harm' → 'mitigate', 'very important' → 'crucial', 'change' → 'shift'.",
          "Correct answers usually paraphrase the source: 'reduce harm' → 'mitigate', 'enough' → 'sufficient', 'spread broadly' → 'widespread'.",
          "正确答案通常使用同义替换：reduce harm → mitigate、enough → sufficient、spread broadly → widespread。",
        ),
      ],
    }),
    // U18 — Simulacro completo (CERO duplicados)
    u(18, "speaking", "🏆", { es: "Simulacro completo TOEFL iBT", en: "Full TOEFL iBT mock test", zh: "托福 iBT 完整模拟" }, "Reading · Listening · Writing · Speaking", [
      lesson("toefl-u18-l1", "reading", { en: "Mock Reading", es: "Simulacro Reading", zh: "模拟阅读" }, [
        ...COMPLETE_MOCK,
        mc("What is the main purpose of the workshop?", ["To hire new tutors", "To teach exam preparation skills", "To sell printed books", "To cancel afternoon classes"], 1, "It helps students prepare for final exams with note-taking, time management, and speaking tips.", { passage: { title: "Workshop Notice", text: WORKSHOP_NOTICE } }),
        mc("How many seats are available?", ["20", "30", "40", "60"], 2, "Space is limited to 40 seats.", { passage: { title: "Workshop Notice", text: WORKSHOP_NOTICE } }),
        mc("How does reverse osmosis remove salt?", ["By boiling ocean water", "By pushing seawater through thin membranes", "By freezing water underground", "By adding sweet chemicals"], 1, "Thin membranes trap salt while letting clean water pass.", { passage: { title: "Desalination", text: DESALINATION } }),
        mc("What is brine?", ["Freshwater from rain", "A solar pump", "Highly salty discharge water", "A coastal fish"], 2, "Brine is highly salty liquid discharged back into the ocean.", { passage: { title: "Desalination", text: DESALINATION } }),
        mc("Why is desalinated water costly?", ["Salt is rare", "High-pressure pumps use a lot of energy", "Membranes are banned", "It requires deep rivers"], 1, "High-pressure pumps consume substantial energy.", { passage: { title: "Desalination", text: DESALINATION } }),
      ]),
      lesson("toefl-u18-l2", "listening", { en: "Mock Listening", es: "Simulacro Listening", zh: "模拟听力" }, [
        respond("Do you know if Professor Lin holds office hours on Wednesdays?", "Yes, from two to four in Room 310.", ["She teaches biology.", "I went to the office yesterday.", "No, I don't like Wednesdays."], "m", "us"),
        respond("I accidentally missed the briefing on safety rules.", "Don't worry, there's a summary posted on the course page.", ["Yes, the rules are safe.", "I missed the train too.", "It's in the hallway."], "f", "gb"),
        mc("Why does the student visit the print shop?", ["To buy ink", "To pick up her thesis before a seminar", "To return a textbook", "To cancel an order"], 1, "She needs her thesis PDF printed for her two o'clock seminar.", { say: sayConvo(CONVO_MOCK_TURNS) }),
        mc("Why was her order paused?", ["The computer broke", "She didn't pay", "They ran out of thick cover paper", "The file was deleted"], 2, "The shop ran out of thick cover paper.", { say: sayConvo(CONVO_MOCK_TURNS) }),
        mc("What solution do they agree on?", ["Wait until next week", "Use standard blue card stock", "Print in black and white only", "Pick up half the pages"], 1, "She accepts standard blue card stock.", { say: sayConvo(CONVO_MOCK_TURNS) }),
        mc("How do deep-sea creatures create bioluminescence?", ["By reflecting moonlight", "Through chemical reactions", "By storing heat from vents", "By eating plastic"], 1, "Living organisms produce light through chemical reactions.", { say: sayHidden(TALK_MOCK, { gender: "m", accent: "us" }) }),
        mc("Why does the anglerfish have a glowing lure?", ["To find its nest", "To attract smaller fish", "To melt ice", "To warn divers"], 1, "It dangles a luminous lure near its mouth to attract prey.", { say: sayHidden(TALK_MOCK, { gender: "m", accent: "us" }) }),
      ]),
      lesson("toefl-u18-l3", "writing", { en: "Mock Writing", es: "Simulacro Writing", zh: "模拟写作" }, [
        ...BUILD_MOCK,
        EMAIL_MOCK,
        DISCUSSION_MOCK,
      ]),
      lesson("toefl-u18-l4", "speaking", { en: "Mock Speaking", es: "Simulacro Speaking", zh: "模拟口语" }, [
        ...REPEAT_MOCK,
        ...INTERVIEW_MOCK,
      ]),
    ], {
      guide: [
        g(
          "Simulacro en condiciones reales",
          "Simulate real test conditions",
          "全真模拟建议",
          "Haz las 4 lecciones seguidas sin usar «Ver traducción». Usa los temporizadores de 7 min (Email), 10 min (Discusión) y 45 s (Entrevista). Si logras >80% en Reading/Listening y completas las listas de Writing/Speaking, estás listo para >85 (Banda 4.5+).",
          "Run all 4 lessons back-to-back with translations hidden and real timers enabled (7 min / 10 min / 45 s).",
          "建议关闭翻译连续完成 4 部分，并使用 7 分钟/10 分钟/45 秒真实计时器。",
        ),
      ],
    }),
  ];

  return cached;
};

/** Pools dinámicos para los entrenamientos libres de TOEFL en Práctica. */
export const getToeflDrillPools = () => {
  const units = getToeflUnits();
  const vocab = units.flatMap((x) => x.words);
  const listen: Ex[] = [];
  const speak: Ex[] = [];
  const build: Ex[] = [];
  for (const unit of units) {
    for (const ls of unit.lessons) {
      for (const ex of ls.ex ?? []) {
        if (ex.t === "mc" && ex.say?.hideText && !ex.say.turns && ex.stem === "Choose the best response.") listen.push(ex);
        if (ex.t === "speak") speak.push(ex);
        if (ex.t === "bank" && ex.lang === EN) build.push(ex);
      }
    }
  }
  const extra = getToeflBankDrillAdditions();
  return {
    vocab,
    listen: [...listen, ...extra.listen],
    speak: [...speak, ...extra.speak],
    build: [...build, ...extra.build],
    cloze: extra.cloze,
  };
};
