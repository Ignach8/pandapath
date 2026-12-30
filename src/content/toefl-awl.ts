import type { Ex, Lang, Opt } from "./types";

/** Base AWL (48 palabras ya cubiertas en toefl.ts) para evitar duplicados y enriquecer AWL_ALL_FORMS. */
const BASE_AWL_48 = [
  "analyze", "approach", "assume", "concept", "evidence", "factor", "significant", "sustain",
  "assess", "context", "establish", "method", "derive", "estimate", "indicate", "interpret",
  "maintain", "require", "structure", "variable", "data", "distribute", "function", "source",
  "consequence", "contrast", "demonstrate", "emphasize", "evaluate", "hypothesis", "implement", "perspective",
  "alternative", "convince", "justify", "relevant", "allocate", "crucial", "decline", "emerge",
  "facilitate", "inevitable", "mitigate", "widespread", "accelerate", "contribute", "shift", "sufficient",
];

export type AwlEntry = {
  word: string;
  ipa: string;
  es: string;
  en: string;
  family: string[];
  collocation: string;
  collocationEs: string;
  cloze: [string, string];
  targetForm?: string;
};

/** 112 palabras académicas AWL de alta frecuencia TOEFL (sin repetir las 48 base -> 160 totales). */
export const AWL_EXTRA: AwlEntry[] = [
  // ---- Investigación y Evidencia (20) ----
  { word: "valid", ipa: "/ˈvælɪd/", es: "válido; fundamentado", en: "logically sound and well supported", family: ["valid", "validity", "validate", "invalid"], collocation: "valid argument", collocationEs: "argumento válido", cloze: ["The study verified the ", " of the survey results."], targetForm: "validity" },
  { word: "correlate", ipa: "/ˈkɔːrəleɪt/", es: "correlacionar; relacionarse", en: "to show a mutual relationship", family: ["correlate", "correlation", "correlated"], collocation: "strongly correlate with", collocationEs: "correlacionarse fuertemente con", cloze: ["Higher sleep hours strongly ", " with better test recall."] },
  { word: "empirical", ipa: "/ɪmˈpɪrɪkəl/", es: "empírico; basado en datos", en: "based on observation or experiment", family: ["empirical", "empirically"], collocation: "empirical evidence", collocationEs: "evidencia empírica", cloze: ["Their claim needs stronger ", " evidence before publication."] },
  { word: "framework", ipa: "/ˈfreɪmwɜːrk/", es: "marco teórico; estructura", en: "a basic supporting structure of ideas", family: ["framework", "frameworks"], collocation: "theoretical framework", collocationEs: "marco teórico", cloze: ["This paper proposes a clear ", " for analyzing urban growth."] },
  { word: "cite", ipa: "/saɪt/", es: "citar; mencionar como fuente", en: "to refer to as evidence or support", family: ["cite", "citation", "citations"], collocation: "cite a source", collocationEs: "citar una fuente", cloze: ["Always ", " your original source inside academic essays."] },
  { word: "verify", ipa: "/ˈvɛrɪfaɪ/", es: "verificar; comprobar", en: "to confirm that something is true", family: ["verify", "verification", "verified", "verifiable"], collocation: "verify the findings", collocationEs: "verificar los hallazgos", cloze: ["Two independent labs tried to ", " the new measurement."] },
  { word: "bias", ipa: "/ˈbaɪəs/", es: "sesgo; parcialidad", en: "unfair preference affecting judgment", family: ["bias", "biased", "unbiased"], collocation: "reduce bias", collocationEs: "reducir el sesgo", cloze: ["Blind grading helps remove personal ", " from exam scores."] },
  { word: "objective", ipa: "/əbˈdʒɛktɪv/", es: "objetivo; imparcial / meta", en: "neutral and fact-based; or a goal", family: ["objective", "objectivity", "objectively"], collocation: "objective assessment", collocationEs: "evaluación objetiva", cloze: ["Good journalists offer an ", " summary of both sides."] },
  { word: "criterion", ipa: "/kraɪˈtɪriən/", es: "criterio; estándar de juicio", en: "a standard used for judging", family: ["criterion", "criteria"], collocation: "meet the criteria", collocationEs: "cumplir los criterios", cloze: ["Cost was the main ", " used to pick the software."] },
  { word: "discrepancy", ipa: "/dɪˈskrɛpənsi/", es: "discrepancia; diferencia", en: "a lack of agreement between facts", family: ["discrepancy", "discrepancies"], collocation: "major discrepancy", collocationEs: "gran discrepancia", cloze: ["The auditors spotted a ", " between the two budget tables."] },
  { word: "infer", ipa: "/ɪnˈfɜːr/", es: "inferir; deducir", en: "to conclude from evidence and reasoning", family: ["infer", "inference", "inferred"], collocation: "infer from the text", collocationEs: "inferir a partir del texto", cloze: ["Readers can ", " the author's attitude from her word choice."] },
  { word: "preliminary", ipa: "/prɪˈlɪmɪnɛri/", es: "preliminar; inicial", en: "initial, before final confirmation", family: ["preliminary", "preliminarily"], collocation: "preliminary results", collocationEs: "resultados preliminares", cloze: ["Although ", " findings look promising, more trials are needed."] },
  { word: "rigorous", ipa: "/ˈrɪɡərəs/", es: "riguroso; estricto", en: "thorough and strictly accurate", family: ["rigorous", "rigor", "rigorously"], collocation: "rigorous testing", collocationEs: "pruebas rigurosas", cloze: ["Medical devices must pass ", " safety reviews."] },
  { word: "sample", ipa: "/ˈsæmpəl/", es: "muestra; ejemplo representativo", en: "a subset chosen to represent a group", family: ["sample", "sampling", "samples"], collocation: "representative sample", collocationEs: "muestra representativa", cloze: ["The poll surveyed a broad ", " of university students."] },
  { word: "synthesis", ipa: "/ˈsɪnθəsɪs/", es: "síntesis; integración", en: "combining ideas into a coherent whole", family: ["synthesis", "synthesize", "synthetic"], collocation: "careful synthesis", collocationEs: "síntesis cuidadosa", cloze: ["A strong conclusion offers a clear ", " of the key points."] },
  { word: "methodology", ipa: "/ˌmɛθəˈdɑːlədʒi/", es: "metodología", en: "a system of research methods", family: ["methodology", "methodological"], collocation: "research methodology", collocationEs: "metodología de investigación", cloze: ["Reviewers praised the transparency of the team's ", "."] },
  { word: "phenomenon", ipa: "/fəˈnɑːmɪnɑːn/", es: "fenómeno", en: "an observable event or trend", family: ["phenomenon", "phenomena"], collocation: "natural phenomenon", collocationEs: "fenómeno natural", cloze: ["El Niño is a climate ", " studied across continents."] },
  { word: "compile", ipa: "/kəmˈpaɪl/", es: "recopilar; reunir", en: "to collect and organize information", family: ["compile", "compilation", "compiled"], collocation: "compile a report", collocationEs: "recopilar un informe", cloze: ["The committee will ", " attendance data from every campus."] },
  { word: "quantify", ipa: "/ˈkwɑːntɪfaɪ/", es: "cuantificar; medir en números", en: "to express or measure numerically", family: ["quantify", "quantitative", "quantity"], collocation: "quantify the impact", collocationEs: "cuantificar el impacto", cloze: ["Economists tried to ", " the long-term savings of bike lanes."] },
  { word: "replicate", ipa: "/ˈrɛplɪkeɪt/", es: "replicar; reproducir", en: "to repeat an experiment accurately", family: ["replicate", "replication", "replicable"], collocation: "replicate an experiment", collocationEs: "replicar un experimento", cloze: ["Other scientists struggled to ", " the original lab results."] },

  // ---- Causa, Cambio y Sistemas (20) ----
  { word: "adapt", ipa: "/əˈdæpt/", es: "adaptar; ajustarse", en: "to adjust to new conditions", family: ["adapt", "adaptation", "adaptive", "adaptable"], collocation: "adapt to change", collocationEs: "adaptarse al cambio", cloze: ["Desert plants ", " rapidly to periods without rainfall."] },
  { word: "fluctuate", ipa: "/ˈflʌktʃueɪt/", es: "fluctuar; variar", en: "to rise and fall irregularly", family: ["fluctuate", "fluctuation", "fluctuations"], collocation: "fluctuate sharply", collocationEs: "fluctuar bruscamente", cloze: ["Electricity prices often ", " during extreme weather."] },
  { word: "trigger", ipa: "/ˈtrɪɡər/", es: "desencadenar; provocar", en: "to cause something to start happening", family: ["trigger", "triggered", "triggers"], collocation: "trigger a response", collocationEs: "desencadenar una respuesta", cloze: ["A sudden drop in demand can ", " budget cuts."] },
  { word: "reinforce", ipa: "/ˌriːɪnˈfɔːrs/", es: "reforzar; fortalecer", en: "to strengthen an idea or structure", family: ["reinforce", "reinforcement", "reinforced"], collocation: "reinforce the point", collocationEs: "reforzar el argumento", cloze: ["Concrete examples ", " the main claim of your essay."] },
  { word: "undermine", ipa: "/ˌʌndərˈmaɪn/", es: "socavar; debilitar", en: "to gradually weaken or damage", family: ["undermine", "undermined", "undermines"], collocation: "undermine trust", collocationEs: "socavar la confianza", cloze: ["Missing deadlines can ", " credibility with a client."] },
  { word: "erode", ipa: "/ɪˈroʊd/", es: "erosionar; desgastar", en: "to wear away gradually", family: ["erode", "erosion", "eroded"], collocation: "erode the coastline", collocationEs: "erosionar la costa", cloze: ["Heavy storms steadily ", " unprotected sandy beaches."] },
  { word: "stabilize", ipa: "/ˈsteɪbəlaɪz/", es: "estabilizar", en: "to make or become steady", family: ["stabilize", "stability", "stable", "stabilization"], collocation: "stabilize prices", collocationEs: "estabilizar precios", cloze: ["Extra storage batteries help ", " the local power grid."] },
  { word: "transform", ipa: "/trænsˈfɔːrm/", es: "transformar; cambiar por completo", en: "to change markedly in form or nature", family: ["transform", "transformation", "transformative"], collocation: "transform the industry", collocationEs: "transformar la industria", cloze: ["Digital payments helped ", " daily shopping across China."] },
  { word: "diminish", ipa: "/dɪˈmɪnɪʃ/", es: "disminuir; reducirse", en: "to become smaller or less important", family: ["diminish", "diminished", "diminishing"], collocation: "diminish over time", collocationEs: "disminuir con el tiempo", cloze: ["Motivation can ", " when feedback arrives too late."] },
  { word: "intensify", ipa: "/ɪnˈtɛnsɪfaɪ/", es: "intensificar; agravar", en: "to become stronger or more extreme", family: ["intensify", "intensity", "intense", "intensely"], collocation: "intensify efforts", collocationEs: "intensificar esfuerzos", cloze: ["Competition for internships tends to ", " every spring."] },
  { word: "persist", ipa: "/pərˈsɪst/", es: "persistir; continuar", en: "to continue firmly despite obstacles", family: ["persist", "persistent", "persistence"], collocation: "problems persist", collocationEs: "los problemas persisten", cloze: ["Traffic delays will ", " until the new bridge opens."] },
  { word: "revert", ipa: "/rɪˈvɜːrt/", es: "volver; revertir", en: "to return to a previous state", family: ["revert", "reversion", "reverted"], collocation: "revert to old habits", collocationEs: "volver a hábitos anteriores", cloze: ["Without practice, speakers quickly ", " to basic phrases."] },
  { word: "disrupt", ipa: "/dɪsˈrʌpt/", es: "interrumpir; alterar", en: "to interrupt normal activity", family: ["disrupt", "disruption", "disruptive"], collocation: "disrupt the schedule", collocationEs: "alterar el horario", cloze: ["Snowstorms frequently ", " morning commuter trains."] },
  { word: "accumulate", ipa: "/əˈkjuːmjəleɪt/", es: "acumular; reunir poco a poco", en: "to gather or increase gradually", family: ["accumulate", "accumulation", "cumulative"], collocation: "accumulate evidence", collocationEs: "acumular evidencia", cloze: ["Small daily study blocks ", " into strong fluency."] },
  { word: "deplete", ipa: "/dɪˈpliːt/", es: "agotar; consumir en exceso", en: "to use up a supply or resource", family: ["deplete", "depletion", "depleted"], collocation: "deplete natural resources", collocationEs: "agotar recursos naturales", cloze: ["Overfishing can quickly ", " coastal marine stocks."] },
  { word: "absorb", ipa: "/əbˈsɔːrb/", es: "absorber; asimilar", en: "to take in energy, liquid, or ideas", family: ["absorb", "absorption", "absorbing"], collocation: "absorb heat", collocationEs: "absorber calor", cloze: ["Wetlands naturally ", " excess rainwater during floods."] },
  { word: "emit", ipa: "/ɪˈmɪt/", es: "emitir; liberar", en: "to send out gas, light, or sound", family: ["emit", "emission", "emissions"], collocation: "emit carbon", collocationEs: "emitir carbono", cloze: ["Electric buses ", " far fewer local pollutants than diesel ones."] },
  { word: "conserve", ipa: "/kənˈsɜːrv/", es: "conservar; ahorrar recursos", en: "to protect from waste or loss", family: ["conserve", "conservation", "conservative"], collocation: "conserve water", collocationEs: "conservar agua", cloze: ["Smart timers help dormitories ", " energy at night."] },
  { word: "restore", ipa: "/rɪˈstɔːr/", es: "restaurar; recuperar", en: "to bring back to an earlier condition", family: ["restore", "restoration", "restored"], collocation: "restore ecosystems", collocationEs: "restaurar ecosistemas", cloze: ["Volunteers worked all summer to ", " the city park pond."] },
  { word: "expand", ipa: "/ɪkˈspænd/", es: "expandir; ampliar", en: "to grow larger in size or scope", family: ["expand", "expansion", "expansive"], collocation: "expand access", collocationEs: "ampliar el acceso", cloze: ["Scholarships ", " access to higher education."] },

  // ---- Argumento, Lógica y Políticas (20) ----
  { word: "advocate", ipa: "/ˈædvəkeɪt/", es: "defender; abogar por", en: "to publicly support a cause or policy", family: ["advocate", "advocacy", "advocates"], collocation: "advocate for reform", collocationEs: "abogar por reformas", cloze: ["Many urban planners ", " for safer bike corridors."] },
  { word: "refute", ipa: "/rɪˈfjuːt/", es: "refutar; desmentir", en: "to prove a claim to be false", family: ["refute", "refutation", "refuted"], collocation: "refute a claim", collocationEs: "refutar una afirmación", cloze: ["The new fossils ", " the earlier migration timeline."] },
  { word: "contradict", ipa: "/ˌkɑːntrəˈdɪkt/", es: "contradecir", en: "to assert the opposite of", family: ["contradict", "contradiction", "contradictory"], collocation: "contradict earlier findings", collocationEs: "contradecir hallazgos previos", cloze: ["These survey numbers directly ", " last year's forecast."] },
  { word: "assert", ipa: "/əˈsɜːrt/", es: "afirmar con firmeza", en: "to state a fact or belief strongly", family: ["assert", "assertion", "assertive"], collocation: "assert a position", collocationEs: "afirmar una postura", cloze: ["Economists ", " that early education yields high returns."] },
  { word: "imply", ipa: "/ɪmˈplaɪ/", es: "implicar; dar a entender", en: "to suggest indirectly", family: ["imply", "implication", "implications", "implicit"], collocation: "imply that", collocationEs: "dar a entender que", cloze: ["What does the professor ", " by that final remark?"] },
  { word: "concede", ipa: "/kənˈsiːd/", es: "admitir; conceder un punto", en: "to admit something is true after resistance", family: ["concede", "concession", "concessions"], collocation: "concede a point", collocationEs: "admitir un punto", cloze: ["Critics ", " that online labs save substantial travel time."] },
  { word: "warrant", ipa: "/ˈwɔːrənt/", es: "justificar; ameritar", en: "to justify or deserve attention/action", family: ["warrant", "warranted", "unwarranted"], collocation: "warrant further study", collocationEs: "ameritar más estudio", cloze: ["These unexpected trends ", " a closer investigation."] },
  { word: "debate", ipa: "/dɪˈbeɪt/", es: "debate; debatir", en: "a formal discussion of opposing views", family: ["debate", "debatable", "debated"], collocation: "ongoing debate", collocationEs: "debate en curso", cloze: ["There is an active ", " over remote exam grading."] },
  { word: "consensus", ipa: "/kənˈsɛnsəs/", es: "consenso; acuerdo general", en: "general agreement among a group", family: ["consensus"], collocation: "broad consensus", collocationEs: "amplio consenso", cloze: ["Scientists reached a broad ", " on the causes of warming."] },
  { word: "controversy", ipa: "/ˈkɑːntrəvɜːrsi/", es: "controversia; polémica", en: "prolonged public disagreement", family: ["controversy", "controversial"], collocation: "spark controversy", collocationEs: "desatar controversia", cloze: ["The new tuition rule sparked ", " among undergraduates."] },
  { word: "regulate", ipa: "/ˈrɛɡjəleɪt/", es: "regular; controlar con normas", en: "to control by rules or laws", family: ["regulate", "regulation", "regulatory"], collocation: "regulate emissions", collocationEs: "regular las emisiones", cloze: ["Cities must ", " scooter speeds on crowded sidewalks."] },
  { word: "enforce", ipa: "/ɪnˈfɔːrs/", es: "hacer cumplir; aplicar", en: "to compel observance of a law or rule", family: ["enforce", "enforcement", "enforceable"], collocation: "enforce a policy", collocationEs: "hacer cumplir una norma", cloze: ["It is hard to ", " quiet hours without clear reminders."] },
  { word: "subsidize", ipa: "/ˈsʌbsɪdaɪz/", es: "subsidiar; subvencionar", en: "to support financially with public funds", family: ["subsidize", "subsidy", "subsidies"], collocation: "subsidize public transit", collocationEs: "subsidiar el transporte público", cloze: ["Some governments ", " subway fares for low-income riders."] },
  { word: "restrict", ipa: "/rɪˈstrɪkt/", es: "restringir; limitar", en: "to put a limit on", family: ["restrict", "restriction", "restrictive"], collocation: "restrict access", collocationEs: "restringir el acceso", cloze: ["Historic centers often ", " heavy delivery trucks."] },
  { word: "mandate", ipa: "/ˈmændeɪt/", es: "ordenar; exigir por norma", en: "an official order or requirement", family: ["mandate", "mandatory", "mandated"], collocation: "mandatory requirement", collocationEs: "requisito obligatorio", cloze: ["Attendance at the lab safety session is ", ".",], targetForm: "mandatory" },
  { word: "incentive", ipa: "/ɪnˈsɛntɪv/", es: "incentivo; estímulo", en: "something encouraging an action", family: ["incentive", "incentives", "incentivize"], collocation: "financial incentive", collocationEs: "incentivo económico", cloze: ["Tax discounts create a clear ", " to install solar panels."] },
  { word: "reform", ipa: "/rɪˈfɔːrm/", es: "reforma; reformar", en: "to improve a system by making changes", family: ["reform", "reforms", "reformed"], collocation: "education reform", collocationEs: "reforma educativa", cloze: ["The board voted to ", " the scholarship review process."] },
  { word: "priority", ipa: "/praɪˈɔːrəti/", es: "prioridad", en: "something regarded as more important", family: ["priority", "prioritize", "priorities"], collocation: "top priority", collocationEs: "prioridad máxima", cloze: ["Clear audio comprehension should be your top ", "."] },
  { word: "viable", ipa: "/ˈvaɪəbəl/", es: "viable; factible a largo plazo", en: "capable of working successfully", family: ["viable", "viability"], collocation: "viable option", collocationEs: "opción viable", cloze: ["Hydrogen trains may become a ", " option for long routes."] },
  { word: "feasible", ipa: "/ˈfiːzəbəl/", es: "factible; posible de hacer", en: "possible and practical to accomplish", family: ["feasible", "feasibility"], collocation: "economically feasible", collocationEs: "económicamente factible", cloze: ["Engineers checked whether the tunnel plan is ", "."] },

  // ---- Sociedad, Economía y Medio Ambiente (20) ----
  { word: "urbanize", ipa: "/ˈɜːrbənaɪz/", es: "urbanizar", en: "to become more city-like", family: ["urbanize", "urbanization", "urban"], collocation: "rapid urbanization", collocationEs: "urbanización rápida", cloze: ["Rapid ", " reshaped housing demand across East Asia."], targetForm: "urbanization" },
  { word: "demographic", ipa: "/ˌdɛməˈɡræfɪk/", es: "demográfico", en: "relating to population structure", family: ["demographic", "demographics"], collocation: "demographic shift", collocationEs: "cambio demográfico", cloze: ["Planners study ", " trends before building new schools."] },
  { word: "infrastructure", ipa: "/ˈɪnfrəstrʌktʃər/", es: "infraestructura", en: "basic physical systems like roads/power", family: ["infrastructure"], collocation: "modern infrastructure", collocationEs: "infraestructura moderna", cloze: ["Reliable rail ", " connects major Chinese cities seamlessly."] },
  { word: "consumption", ipa: "/kənˈsʌmpʃən/", es: "consumo", en: "the using up of a resource or energy", family: ["consumption", "consume", "consumer"], collocation: "energy consumption", collocationEs: "consumo energético", cloze: ["LED bulbs cut household electricity ", " sharply."] },
  { word: "resilient", ipa: "/rɪˈzɪljənt/", es: "resiliente; capaz de recuperarse", en: "able to recover quickly from hardship", family: ["resilient", "resilience"], collocation: "resilient communities", collocationEs: "comunidades resilientes", cloze: ["Diverse crops make farms more ", " during droughts."] },
  { word: "vulnerable", ipa: "/ˈvʌlnərəbəl/", es: "vulnerable; expuesto", en: "exposed to harm or risk", family: ["vulnerable", "vulnerability"], collocation: "vulnerable to", collocationEs: "vulnerable a", cloze: ["Low-lying coastal towns are ", " to rising sea levels."] },
  { word: "scarce", ipa: "/skɛrs/", es: "escaso; limitado", en: "insufficient for demand", family: ["scarce", "scarcity"], collocation: "scarce resources", collocationEs: "recursos escasos", cloze: ["Clean freshwater becomes ", " during long dry seasons."] },
  { word: "surplus", ipa: "/ˈsɜːrplʌs/", es: "excedente; superávit", en: "an amount left over when needs are met", family: ["surplus"], collocation: "budget surplus", collocationEs: "superávit presupuestario", cloze: ["The solar plant sold its energy ", " back to the city."] },
  { word: "revenue", ipa: "/ˈrɛvənuː/", es: "ingresos (empresa/gobierno)", en: "income generated by sales or taxes", family: ["revenue", "revenues"], collocation: "tax revenue", collocationEs: "ingresos fiscales", cloze: ["Tourism provides vital ", " for many historic towns."] },
  { word: "expenditure", ipa: "/ɪkˈspɛndɪtʃər/", es: "gasto; desembolso", en: "the action of spending funds", family: ["expenditure", "expenditures", "expense"], collocation: "public expenditure", collocationEs: "gasto público", cloze: ["Transit upgrades represent a large public ", "."] },
  { word: "productivity", ipa: "/ˌproʊdʌkˈtɪvəti/", es: "productividad", en: "efficiency in producing output", family: ["productivity", "productive", "produce"], collocation: "boost productivity", collocationEs: "impulsar la productividad", cloze: ["Short breaks can actually boost worker ", "."] },
  { word: "inequality", ipa: "/ˌɪnɪˈkwɑːləti/", es: "desigualdad", en: "unfair difference in status or income", family: ["inequality", "equal", "equality"], collocation: "income inequality", collocationEs: "desigualdad de ingresos", cloze: ["Public libraries help reduce educational ", "."] },
  { word: "migration", ipa: "/maɪˈɡreɪʃən/", es: "migración; desplazamiento", en: "movement of people or animals", family: ["migration", "migrate", "migrant"], collocation: "seasonal migration", collocationEs: "migración estacional", cloze: ["Birds follow fixed routes during autumn ", "."] },
  { word: "commute", ipa: "/kəˈmjuːt/", es: "trayecto diario; desplazarse", en: "to travel regularly between home and work", family: ["commute", "commuter", "commuters"], collocation: "daily commute", collocationEs: "trayecto diario", cloze: ["The high-speed subway cuts my morning ", " in half."] },
  { word: "biodiversity", ipa: "/ˌbaɪoʊdaɪˈvɜːrsəti/", es: "biodiversidad", en: "variety of plant and animal life", family: ["biodiversity"], collocation: "protect biodiversity", collocationEs: "proteger la biodiversidad", cloze: ["Urban parks support surprising levels of local ", "."] },
  { word: "ecosystem", ipa: "/ˈiːkoʊsɪstəm/", es: "ecosistema", en: "a biological community and its environment", family: ["ecosystem", "ecosystems", "ecological"], collocation: "fragile ecosystem", collocationEs: "ecosistema frágil", cloze: ["Coral reefs anchor a highly productive ocean ", "."] },
  { word: "habitat", ipa: "/ˈhæbɪtæt/", es: "hábitat", en: "natural home of an organism", family: ["habitat", "habitats"], collocation: "loss of habitat", collocationEs: "pérdida de hábitat", cloze: ["Wetland protection preserves vital nesting ", "."] },
  { word: "pollutant", ipa: "/pəˈluːtənt/", es: "contaminante", en: "a substance that harms air or water", family: ["pollutant", "pollutants", "pollute", "pollution"], collocation: "air pollutant", collocationEs: "contaminante del aire", cloze: ["Filters trap fine dust ", " inside factory chimneys.",], targetForm: "pollutants" },
  { word: "renewable", ipa: "/rɪˈnuːəbəl/", es: "renovable", en: "naturally replenished energy source", family: ["renewable", "renew", "renewables"], collocation: "renewable energy", collocationEs: "energía renovable", cloze: ["Wind and solar are leading sources of ", " energy."] },
  { word: "threshold", ipa: "/ˈθrɛʃhoʊld/", es: "umbral; límite crítico", en: "a level at which something starts to change", family: ["threshold", "thresholds"], collocation: "critical threshold", collocationEs: "umbral crítico", cloze: ["Scoring 86 crosses the Band 4.5 ", "."] },

  // ---- Estructura Académica y Precisión (19) ----
  { word: "coherent", ipa: "/koʊˈhɪrənt/", es: "coherente; bien hilado", en: "logical and clearly connected", family: ["coherent", "coherence", "coherently"], collocation: "coherent essay", collocationEs: "ensayo coherente", cloze: ["Transition words make an essay far more ", "."] },
  { word: "concise", ipa: "/kənˈsaɪs/", es: "conciso; breve y claro", en: "expressing much in few words", family: ["concise", "concisely", "conciseness"], collocation: "concise summary", collocationEs: "resumen conciso", cloze: ["Keep your opening email paragraph polite and ", "."] },
  { word: "explicit", ipa: "/ɪkˈsplɪsɪt/", es: "explícito; claro y directo", en: "stated clearly and in detail", family: ["explicit", "explicitly"], collocation: "explicit instructions", collocationEs: "instrucciones explícitas", cloze: ["The rubric gives ", " criteria for earning top marks."] },
  { word: "implicit", ipa: "/ɪmˈplɪsɪt/", es: "implícito; sobrentendido", en: "suggested rather than directly stated", family: ["implicit", "implicitly"], collocation: "implicit assumption", collocationEs: "supuesto implícito", cloze: ["Detecting ", " attitudes helps on inference questions."] },
  { word: "ambiguous", ipa: "/æmˈbɪɡjuəs/", es: "ambiguo; poco claro", en: "open to more than one meaning", family: ["ambiguous", "ambiguity", "ambiguously"], collocation: "ambiguous statement", collocationEs: "declaración ambigua", cloze: ["Avoid ", " pronouns like 'it' when two nouns precede them."] },
  { word: "predominant", ipa: "/prɪˈdɑːmɪnənt/", es: "predominante; principal", en: "most common or strongest", family: ["predominant", "predominantly", "predominate"], collocation: "predominant factor", collocationEs: "factor predominante", cloze: ["Cost remained the ", " reason students chose the bus."] },
  { word: "distinct", ipa: "/dɪˈstɪŋkt/", es: "distinto; diferenciado", en: "clearly separate and different", family: ["distinct", "distinction", "distinctive"], collocation: "distinct advantage", collocationEs: "clara ventaja", cloze: ["These two dialects have ", " vowel patterns."] },
  { word: "equivalent", ipa: "/ɪˈkwɪvələnt/", es: "equivalente", en: "equal in value, meaning, or role", family: ["equivalent", "equivalence"], collocation: "roughly equivalent", collocationEs: "aproximadamente equivalente", cloze: ["Band 4.5 is roughly ", " to 86–94 on the older scale."] },
  { word: "analogous", ipa: "/əˈnæləɡəs/", es: "análogo; comparable", en: "comparable in certain respects", family: ["analogous", "analogy"], collocation: "analogous to", collocationEs: "análogo a", cloze: ["A city transit network is ", " to the human bloodstream."] },
  { word: "complementary", ipa: "/ˌkɑːmpləˈmɛntəri/", es: "complementario", en: "combining well to enhance each other", family: ["complementary", "complement"], collocation: "complementary skills", collocationEs: "habilidades complementarias", cloze: ["Reading and listening provide ", " vocabulary exposure."] },
  { word: "subsequent", ipa: "/ˈsʌbsɪkwənt/", es: "posterior; siguiente", en: "coming after something in time", family: ["subsequent", "subsequently"], collocation: "subsequent studies", collocationEs: "estudios posteriores", cloze: ["Several ", " trials confirmed the initial discovery."] },
  { word: "prior", ipa: "/ˈpraɪər/", es: "previo; anterior", en: "existing or occurring before", family: ["prior", "priority"], collocation: "prior knowledge", collocationEs: "conocimiento previo", cloze: ["Connecting new words to ", " knowledge speeds recall."] },
  { word: "simultaneous", ipa: "/ˌsaɪməlˈteɪniəs/", es: "simultáneo", en: "happening at the exact same time", family: ["simultaneous", "simultaneously"], collocation: "simultaneous translation", collocationEs: "traducción simultánea", cloze: ["Two ", " festivals drew crowds across the district."] },
  { word: "gradual", ipa: "/ˈɡrædʒuəl/", es: "gradual; paulatino", en: "happening slowly over time", family: ["gradual", "gradually"], collocation: "gradual increase", collocationEs: "aumento gradual", cloze: ["Fluency develops through ", " daily immersion."] },
  { word: "abrupt", ipa: "/əˈbrʌpt/", es: "brusco; repentino", en: "sudden and unexpected", family: ["abrupt", "abruptly"], collocation: "abrupt change", collocationEs: "cambio brusco", cloze: ["An ", " change in temperature damaged early blossoms."] },
  { word: "moderate", ipa: "/ˈmɑːdərət/", es: "moderado; mesurado", en: "average in amount or intensity", family: ["moderate", "moderately", "moderation"], collocation: "moderate growth", collocationEs: "crecimiento moderado", cloze: ["Even ", " exercise improves sleep quality."] },
  { word: "substantial", ipa: "/səbˈstænʃəl/", es: "sustancial; considerable", en: "large in amount, value, or importance", family: ["substantial", "substantially"], collocation: "substantial improvement", collocationEs: "mejora sustancial", cloze: ["Consistent mock tests led to a ", " score jump."] },
  { word: "negligible", ipa: "/ˈnɛɡlɪdʒəbəl/", es: "insignificante; despreciable", en: "so small as to be ignored", family: ["negligible"], collocation: "negligible effect", collocationEs: "efecto insignificante", cloze: ["The minor typo had a ", " impact on the overall grade."] },
  { word: "comprehensive", ipa: "/ˌkɑːmprɪˈhɛnsɪv/", es: "integral; completo", en: "covering all or nearly all elements", family: ["comprehensive", "comprehensively"], collocation: "comprehensive review", collocationEs: "revisión integral", cloze: ["She prepared a ", " outline before drafting the essay."] },

  // ---- Verbos Académicos Centrales (13) ----
  { word: "plausible", ipa: "/ˈplɔːzəbəl/", es: "plausible; creíble", en: "seeming reasonable or probable", family: ["plausible", "plausibility", "plausibly"], collocation: "plausible explanation", collocationEs: "explicación plausible", cloze: ["The scientist offered a ", " reason for the delay."] },
  { word: "attribute", ipa: "/əˈtrɪbjuːt/", es: "atribuir a", en: "to regard as caused by", family: ["attribute", "attribution", "attributed"], collocation: "attribute success to", collocationEs: "atribuir el éxito a", cloze: ["Coaches ", " the win to disciplined preparation."] },
  { word: "incorporate", ipa: "/ɪnˈkɔːrpəreɪt/", es: "incorporar; integrar", en: "to include as part of a whole", family: ["incorporate", "incorporation", "incorporated"], collocation: "incorporate feedback", collocationEs: "incorporar retroalimentación", cloze: ["Good writers ", " peer feedback into their next draft."] },
  { word: "constitute", ipa: "/ˈkɑːnstɪtuːt/", es: "constituir; conformar", en: "to make up or form a whole", family: ["constitute", "constituent", "constitution"], collocation: "constitute a majority", collocationEs: "constituir una mayoría", cloze: ["International students ", " nearly a third of the lab."] },
  { word: "depict", ipa: "/dɪˈpɪkt/", es: "representar; describir", en: "to show or describe in words or images", family: ["depict", "depiction", "depicted"], collocation: "depict accurately", collocationEs: "representar con precisión", cloze: ["The graph helps ", " seasonal energy shifts clearly."] },
  { word: "enhance", ipa: "/ɪnˈhæns/", es: "mejorar; realzar", en: "to increase quality or value", family: ["enhance", "enhancement", "enhanced"], collocation: "enhance performance", collocationEs: "mejorar el rendimiento", cloze: ["Shadowing aloud can quickly ", " your speaking rhythm."] },
  { word: "generate", ipa: "/ˈdʒɛnəreɪt/", es: "generar; producir", en: "to produce or create", family: ["generate", "generation", "generated"], collocation: "generate electricity", collocationEs: "generar electricidad", cloze: ["Rooftop panels ", " clean power throughout the afternoon."] },
  { word: "minimize", ipa: "/ˈmɪnɪmaɪz/", es: "minimizar; reducir al mínimo", en: "to reduce to the smallest level", family: ["minimize", "minimum", "minimal"], collocation: "minimize risk", collocationEs: "minimizar el riesgo", cloze: ["Double-checking grammar helps ", " careless errors."] },
  { word: "maximize", ipa: "/ˈmæksɪmaɪz/", es: "maximizar; aprovechar al máximo", en: "to make as large or effective as possible", family: ["maximize", "maximum", "maximal"], collocation: "maximize efficiency", collocationEs: "maximizar la eficiencia", cloze: ["Smart pacing helps ", " your final exam score."] },
  { word: "utilize", ipa: "/ˈjuːtəlaɪz/", es: "utilizar; aprovechar", en: "to put to effective practical use", family: ["utilize", "utilization", "utility"], collocation: "utilize resources", collocationEs: "aprovechar recursos", cloze: ["Strong essays ", " precise verbs instead of vague ones."] },
  { word: "retain", ipa: "/rɪˈteɪn/", es: "retener; conservar", en: "to keep possession or memory of", family: ["retain", "retention", "retained"], collocation: "retain information", collocationEs: "retener información", cloze: ["Spaced review helps learners ", " vocabulary for months."] },
  { word: "exceed", ipa: "/ɪkˈsiːd/", es: "superar; exceder", en: "to go beyond a limit or goal", family: ["exceed", "exceeding", "excess"], collocation: "exceed expectations", collocationEs: "superar las expectativas", cloze: ["Her final TOEFL score will easily ", " eighty-five."] },
  { word: "modify", ipa: "/ˈmɑːdɪfaɪ/", es: "modificar; ajustar", en: "to make partial changes to improve", family: ["modify", "modification", "modified"], collocation: "modify the design", collocationEs: "modificar el diseño", cloze: ["Engineers had to ", " the pump after field testing."] },
];

export const AWL_ALL_FORMS: Set<string> = (() => {
  const s = new Set<string>();
  for (const w of BASE_AWL_48) s.add(w.toLowerCase());
  for (const e of AWL_EXTRA) {
    s.add(e.word.toLowerCase());
    for (const f of e.family) s.add(f.toLowerCase());
  }
  return s;
})();

export type PhoneticItem = {
  id: string;
  cat: "vowel" | "ed" | "liquid_s" | "th" | "stress";
  target: string;
  contrast: string;
  ipaTarget: string;
  ipaContrast: string;
  sentence: string;
  tipEs: string;
  tipEn: string;
  edSound?: "/t/" | "/d/" | "/ɪd/";
};

/** 28 contrastes fonéticos clave para hispanohablantes rumbo al TOEFL. */
export const TOEFL_PHONETICS: PhoneticItem[] = [
  // Vocal tensa /iː/ vs relajada /ɪ/ (8)
  { id: "v1", cat: "vowel", target: "sheep", contrast: "ship", ipaTarget: "/ʃiːp/", ipaContrast: "/ʃɪp/", sentence: "The sheep stayed near the old ship.", tipEs: "/iː/ es larga y tensa (sonrisa); /ɪ/ es corta y relajada, entre i y e.", tipEn: "/iː/ is long and tense; /ɪ/ is short and relaxed." },
  { id: "v2", cat: "vowel", target: "leave", contrast: "live", ipaTarget: "/liːv/", ipaContrast: "/lɪv/", sentence: "We leave early to see where they live.", tipEs: "Alarga «leave» (/iː/) para no confundirla con «live» (/ɪ/).", tipEn: "Hold the tense vowel in 'leave' vs short 'live'." },
  { id: "v3", cat: "vowel", target: "sleep", contrast: "slip", ipaTarget: "/sliːp/", ipaContrast: "/slɪp/", sentence: "Good sleep helps avoid a careless slip.", tipEs: "No agregues «e-» al inicio y contrasta /iː/ larga vs /ɪ/ corta.", tipEn: "Avoid initial 'e-' and distinguish long /iː/ vs /ɪ/." },
  { id: "v4", cat: "vowel", target: "seat", contrast: "sit", ipaTarget: "/siːt/", ipaContrast: "/sɪt/", sentence: "Please take a seat and sit quietly.", tipEs: "«seat» es sustantivo (/iː/); «sit» es verbo (/ɪ/).", tipEn: "'seat' is long /iː/; 'sit' is short /ɪ/." },
  { id: "v5", cat: "vowel", target: "reach", contrast: "rich", ipaTarget: "/riːtʃ/", ipaContrast: "/rɪtʃ/", sentence: "They want to reach a rich agreement.", tipEs: "En «reach» estira los labios; en «rich» relájalos rápido.", tipEn: "Spread lips for 'reach'; keep 'rich' brief." },
  { id: "v6", cat: "vowel", target: "heat", contrast: "hit", ipaTarget: "/hiːt/", ipaContrast: "/hɪt/", sentence: "Summer heat hit the city hard.", tipEs: "En «heat» la h es suave y la vocal larga (/iː/).", tipEn: "Keep soft /h/ and contrast /iː/ vs /ɪ/." },
  { id: "v7", cat: "vowel", target: "feel", contrast: "fill", ipaTarget: "/fiːl/", ipaContrast: "/fɪl/", sentence: "I feel ready to fill out the form.", tipEs: "Practica /iː/ + l oscura en «feel» frente a /ɪ/ corta en «fill».", tipEn: "Contrast tense /iː/ in 'feel' with lax /ɪ/ in 'fill'." },
  { id: "v8", cat: "vowel", target: "cheap", contrast: "chip", ipaTarget: "/tʃiːp/", ipaContrast: "/tʃɪp/", sentence: "A cheap computer still needs a fast chip.", tipEs: "Escucha la duración de la vocal: larga (/iː/) vs corta (/ɪ/).", tipEn: "Listen for vowel duration: long /iː/ vs short /ɪ/." },

  // Terminaciones -ed (6)
  { id: "ed1", cat: "ed", target: "worked", contrast: "work", ipaTarget: "/wɜːrkt/", ipaContrast: "/wɜːrk/", sentence: "She worked late to finish the chart.", edSound: "/t/", tipEs: "Tras consonante sorda (/k/), -ed suena /t/ seco: «workt» (no «work-ed»).", tipEn: "After voiceless /k/, -ed is pronounced /t/." },
  { id: "ed2", cat: "ed", target: "stopped", contrast: "stop", ipaTarget: "/stɑːpt/", ipaContrast: "/stɑːp/", sentence: "The shuttle stopped beside the bookstore.", edSound: "/t/", tipEs: "Tras /p/ sorda, -ed suena /t/ en una sola sílaba: «stopt».", tipEn: "After voiceless /p/, -ed is one syllable ending in /t/." },
  { id: "ed3", cat: "ed", target: "played", contrast: "play", ipaTarget: "/pleɪd/", ipaContrast: "/pleɪ/", sentence: "The choir played two classical pieces.", edSound: "/d/", tipEs: "Tras vocal o sonido vibrado, -ed suena /d/ suave sin sílaba extra.", tipEn: "After vowels, -ed sounds like voiced /d/." },
  { id: "ed4", cat: "ed", target: "studied", contrast: "study", ipaTarget: "/ˈstʌdid/", ipaContrast: "/ˈstʌdi/", sentence: "He studied abroad for two semesters.", edSound: "/d/", tipEs: "No digas «e-studi-ed»: empieza en /s/ y termina en /d/ suave.", tipEn: "Drop any extra 'e-' and finish smoothly with /d/." },
  { id: "ed5", cat: "ed", target: "decided", contrast: "decide", ipaTarget: "/dɪˈsaɪdɪd/", ipaContrast: "/dɪˈsaɪd/", sentence: "The panel decided to expand the lab.", edSound: "/ɪd/", tipEs: "Solo tras /t/ o /d/ se agrega sílaba extra /ɪd/.", tipEn: "Only after /t/ or /d/ does -ed add an /ɪd/ syllable." },
  { id: "ed6", cat: "ed", target: "created", contrast: "create", ipaTarget: "/kriˈeɪtɪd/", ipaContrast: "/kriˈeɪt/", sentence: "Students created a clear study schedule.", edSound: "/ɪd/", tipEs: "Como termina en /t/, sí añade /ɪd/: «cre-A-tid».", tipEn: "Because it ends in /t/, -ed adds /ɪd/." },

  // s- líquida inicial (5)
  { id: "s1", cat: "liquid_s", target: "student", contrast: "es-tudent", ipaTarget: "/ˈstuːdənt/", ipaContrast: "✗ /ɛstuː/", sentence: "Every student should bring a valid card.", tipEs: "Empieza directo con ssss-tudent; no pongas una «e» antes de la s.", tipEn: "Hiss directly into /st/ without inserting an 'e'." },
  { id: "s2", cat: "liquid_s", target: "schedule", contrast: "es-chedule", ipaTarget: "/ˈskɛdʒuːl/", ipaContrast: "✗ /ɛskɛ/", sentence: "Our weekly schedule starts on Monday.", tipEs: "Arranca con /sk/ limpio: sss-chedule.", tipEn: "Start smoothly with /sk/ (no leading 'e')." },
  { id: "s3", cat: "liquid_s", target: "specific", contrast: "es-pecific", ipaTarget: "/spəˈsɪfɪk/", ipaContrast: "✗ /ɛspə/", sentence: "Please give one specific example today.", tipEs: "Lanza /sp/ continuo sin vocal inicial: sss-pecific.", tipEn: "Slide cleanly from /s/ to /p/ with no 'e-'." },
  { id: "s4", cat: "liquid_s", target: "structure", contrast: "es-tructure", ipaTarget: "/ˈstrʌktʃər/", ipaContrast: "✗ /ɛstrʌk/", sentence: "Strong structure makes every essay clear.", tipEs: "Enlaza la vocal previa («strong») directo a /str/.", tipEn: "Link the preceding word directly into /str/." },
  { id: "s5", cat: "liquid_s", target: "strategy", contrast: "es-trategy", ipaTarget: "/ˈstrætədʒi/", ipaContrast: "✗ /ɛstræt/", sentence: "Smart strategy saves precious exam time.", tipEs: "Recuerda: «strategy» empieza con /str/, nunca con «e».", tipEn: "Begin cleanly with /str/, never 'es-'." },

  // Contrastes con th (5)
  { id: "th1", cat: "th", target: "think", contrast: "sink", ipaTarget: "/θɪŋk/", ipaContrast: "/sɪŋk/", sentence: "Stop and think before you answer.", tipEs: "En «think» la lengua toca suavemente los dientes (/θ/), no es /s/.", tipEn: "Place the tongue tip lightly between teeth for /θ/." },
  { id: "th2", cat: "th", target: "three", contrast: "tree", ipaTarget: "/θriː/", ipaContrast: "/triː/", sentence: "Three tall oak trees frame the gate.", tipEs: "Sopla aire entre los dientes en «three» para diferenciarla de «tree».", tipEn: "Release air gently for /θ/ in 'three' vs stop /t/ in 'tree'." },
  { id: "th3", cat: "th", target: "thought", contrast: "taught", ipaTarget: "/θɔːt/", ipaContrast: "/tɔːt/", sentence: "I thought the coach taught that rule.", tipEs: "Fricativa /θ/ suave en «thought» vs oclusiva seca /t/ en «taught».", tipEn: "Continuous /θ/ vs stopped /t/." },
  { id: "th4", cat: "th", target: "they", contrast: "day", ipaTarget: "/ðeɪ/", ipaContrast: "/deɪ/", sentence: "They review vocabulary every day.", tipEs: "«they» usa /ð/ vibrado con lengua entre dientes, no /d/ dura.", tipEn: "Voice /ð/ softly between the teeth vs hard /d/." },
  { id: "th5", cat: "th", target: "though", contrast: "dough", ipaTarget: "/ðoʊ/", ipaContrast: "/doʊ/", sentence: "Even though it rained, we still walked.", tipEs: "Suaviza la entrada de «though» con /ð/ vibrado continuo.", tipEn: "Start 'though' with a smooth voiced /ð/." },

  // Acento léxico académico (4)
  { id: "st1", cat: "stress", target: "present", contrast: "PRE-sent vs pre-SENT", ipaTarget: "/prɪˈzɛnt/", ipaContrast: "/ˈprɛzənt/", sentence: "I will present the data at the present meeting.", tipEs: "Verbo: pre-SENT (2.ª sílaba). Sustantivo/adj.: PRE-sent (1.ª sílaba).", tipEn: "Verb: pre-SENT; noun/adj: PRE-sent." },
  { id: "st2", cat: "stress", target: "increase", contrast: "IN-crease vs in-CREASE", ipaTarget: "/ɪnˈkriːs/", ipaContrast: "/ˈɪnkriːs/", sentence: "Sales may increase after the price increase.", tipEs: "Verbo: in-CREASE; sustantivo: IN-crease.", tipEn: "Verb stresses syllable 2; noun stresses syllable 1." },
  { id: "st3", cat: "stress", target: "record", contrast: "RE-cord vs re-CORD", ipaTarget: "/rɪˈkɔːrd/", ipaContrast: "/ˈrɛkərd/", sentence: "Please record your voice for the record.", tipEs: "Verbo: re-CORD; sustantivo: RE-cord.", tipEn: "Verb: re-CORD; noun: RE-cord." },
  { id: "st4", cat: "stress", target: "analysis", contrast: "AN-a-lyze vs a-NAL-y-sis", ipaTarget: "/əˈnæləsɪs/", ipaContrast: "/ˈænəlaɪz/", sentence: "We analyze the facts for a clear analysis.", tipEs: "El acento se mueve: AN-a-lyze → a-NAL-y-sis.", tipEn: "Stress shifts forward: AN-a-lyze → a-NAL-y-sis." },
];

const shuffle = <T,>(arr: T[]): T[] => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pick = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n);

const fullSentence = (e: AwlEntry) => `${e.cloze[0]}${e.targetForm ?? e.word}${e.cloze[1]}`.replace(/\s+/g, " ").trim();

const shuffleOpts = (labels: string[], ansIdx: number): { opts: Opt[]; ans: number } => {
  const order = shuffle(labels.map((_, i) => i));
  return { opts: order.map((i) => ({ label: labels[i] })), ans: order.indexOf(ansIdx) };
};

/** Drill 10 ítems: colocaciones auténticas, familias léxicas y escucha AWL (160+ palabras). */
export const buildAwlCollocationsDrill = (lang: Lang): Ex[] => {
  const pool = pick(AWL_EXTRA, 10);
  const out: Ex[] = [];
  for (let i = 0; i < pool.length; i++) {
    const e = pool[i];
    const target = e.targetForm ?? e.word;
    const sent = fullSentence(e);
    const others = pick(AWL_EXTRA.filter((x) => x.word !== e.word), 3);

    if (i < 3) {
      // Colocación académica
      const blankCol = e.collocation.toLowerCase().includes(e.word.toLowerCase())
        ? e.collocation.replace(new RegExp(e.word, "i"), "___")
        : `___ ${e.collocation.split(" ").slice(1).join(" ")}`;
      const clue = lang === "en" ? e.en : e.collocationEs;
      const { opts, ans } = shuffleOpts([e.word, ...others.map((x) => x.word)], 0);
      out.push({
        t: "mc",
        section: "reading",
        stem: `${blankCol}  (${clue})`,
        sayOnFeedback: { text: sent, lang: "en-US" },
        opts,
        ans,
        why: `${e.collocation} (${e.collocationEs}) — ${sent}`,
        wordId: e.word,
      });
    } else if (i < 6) {
      // Familia léxica en oración
      const fam = Array.from(new Set([target, ...e.family]));
      const distractors: string[] = fam.filter((x) => x.toLowerCase() !== target.toLowerCase());
      for (const o of others) {
        if (distractors.length >= 3) break;
        distractors.push(o.targetForm ?? o.word);
      }
      const { opts, ans } = shuffleOpts([target, ...distractors.slice(0, 3)], 0);
      out.push({
        t: "mc",
        section: "reading",
        stem: `${e.cloze[0]}___${e.cloze[1]}  [${e.word}]`,
        sayOnFeedback: { text: sent, lang: "en-US" },
        opts,
        ans,
        why: `${target} · ${e.family.join(" / ")}`,
        wordId: e.word,
      });
    } else if (i < 8) {
      // Escucha AWL
      const { opts, ans } = shuffleOpts([e.word, ...others.map((x) => x.word)], 0);
      out.push({
        t: "mc",
        section: "listening",
        stem: "Listen and choose the word you hear.",
        say: { text: e.word, lang: "en-US", auto: true, hideText: true },
        sayOnFeedback: { text: sent, lang: "en-US" },
        opts,
        ans,
        why: `${e.word} ${e.ipa} = ${lang === "en" ? e.en : e.es}`,
        wordId: e.word,
      });
    } else {
      // Cloze contextual
      const { opts, ans } = shuffleOpts([target, ...others.map((x) => x.targetForm ?? x.word)], 0);
      out.push({
        t: "mc",
        section: "reading",
        stem: `${e.cloze[0]}___${e.cloze[1]}`,
        sayOnFeedback: { text: sent, lang: "en-US" },
        opts,
        ans,
        why: `${sent} (${lang === "en" ? e.en : e.es})`,
        wordId: e.word,
      });
    }
  }
  return shuffle(out);
};

/** Drill 10 ítems: fonética crítica para hispanohablantes (/iː/ vs /ɪ/, -ed, th, s-, acento). */
export const buildToeflPhoneticsDrill = (lang: Lang): Ex[] => {
  const vowels = pick(TOEFL_PHONETICS.filter((x) => x.cat === "vowel"), 2);
  const ths = pick(TOEFL_PHONETICS.filter((x) => x.cat === "th"), 2);
  const eds = pick(TOEFL_PHONETICS.filter((x) => x.cat === "ed"), 3);
  const shadows = pick(TOEFL_PHONETICS.filter((x) => x.cat === "liquid_s" || x.cat === "stress"), 3);

  const out: Ex[] = [];

  for (const item of [...vowels, ...ths]) {
    const hearTarget = Math.random() < 0.5;
    const spoken = hearTarget ? item.target : item.contrast;
    const { opts, ans } = shuffleOpts(
      [
        `${item.target}  ${item.ipaTarget}`,
        `${item.contrast}  ${item.ipaContrast}`,
      ],
      hearTarget ? 0 : 1,
    );
    out.push({
      t: "mc",
      section: "listening",
      stem: lang === "en" ? "Which word did you hear?" : "¿Qué palabra escuchaste?",
      say: { text: spoken, lang: "en-US", auto: true, hideText: true },
      sayOnFeedback: { text: item.sentence, lang: "en-US" },
      opts,
      ans,
      why: lang === "en" ? item.tipEn : item.tipEs,
    });
  }

  for (const item of eds) {
    const choices =
      lang === "en"
        ? ["/t/ (voiceless, sharp)", "/d/ (voiced, soft)", "/ɪd/ (extra syllable)"]
        : ["/t/ (seco, sin vibrar)", "/d/ (vibrado suave)", "/ɪd/ (sílaba extra)"];
    const ans = item.edSound === "/t/" ? 0 : item.edSound === "/d/" ? 1 : 2;
    out.push({
      t: "mc",
      section: "listening",
      stem: lang === "en" ? "How does the -ed ending sound?" : "¿Cómo suena la terminación -ed?",
      say: { text: item.target, lang: "en-US", auto: true, hideText: true },
      sayOnFeedback: { text: item.sentence, lang: "en-US" },
      opts: choices.map((label) => ({ label })),
      ans,
      why: `${item.target} ${item.ipaTarget} · ${lang === "en" ? item.tipEn : item.tipEs}`,
    });
  }

  for (let i = 0; i < shadows.length; i++) {
    const item = shadows[i];
    out.push({
      t: "speak",
      section: "speaking",
      text: item.sentence,
      lang: "en-US",
      sub: `${item.target} ${item.ipaTarget}`,
      meaning: lang === "en" ? item.tipEn : item.tipEs,
      gender: i % 2 === 0 ? "f" : "m",
    });
  }

  return shuffle(out);
};

/** Textos únicos para síntesis neural offline dual (F y M) en scripts/export-tts-jobs.mjs. */
export const getToeflAwlTtsTexts = (): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (t: string) => {
    const c = t.replace(/\s+/g, " ").trim();
    if (!c || seen.has(c)) return;
    seen.add(c);
    out.push(c);
  };
  for (const e of AWL_EXTRA) {
    push(e.word);
    push(fullSentence(e));
  }
  for (const p of TOEFL_PHONETICS) {
    push(p.target);
    if (p.cat === "vowel" || p.cat === "th" || p.cat === "ed") push(p.contrast);
    push(p.sentence);
  }
  return out;
};
