import type {
  CertificationEntry,
  CustomQAEntry,
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
  SkillGroup,
  TarunKnowledgeBase,
} from "@/types/kb";

export interface BotMemory {
  userName?: string;
  activeTopic?: string;
  activeEntity?: {
    type: "project" | "experience" | "skill";
    id: string;
    label: string;
  };
  lastFact?: number;
  turns: Array<{
    user: string;
    bot: string;
    module: string;
  }>;
}

export type RichCard =
  | { type: "projects"; items: ProjectEntry[] }
  | { type: "experience"; items: ExperienceEntry[] }
  | { type: "skills"; items: SkillGroup[] }
  | { type: "education"; items: EducationEntry[] }
  | { type: "certifications"; items: CertificationEntry[] }
  | {
      type: "contact";
      email: string;
      phone?: string;
      linkedin?: string;
      github: string;
      website: string;
      resumeUrl: string;
      location: string;
    };

export interface BotCandidate {
  module: string;
  priority: number;
  score: number;
  reply: string;
  cards?: RichCard[];
  followUps?: string[];
  memoryPatch?: Partial<BotMemory>;
}

export interface BotTurnResult {
  reply: string;
  module: string;
  score: number;
  cards?: RichCard[];
  followUps?: string[];
  candidates: Array<{ module: string; priority: number; score: number }>;
}

// =====================================================================
// 1. Understanding: normalization, spell correction, term matching
// =====================================================================

const MAX_INPUT = 400;

const CHAT_SPEAK: Record<string, string> = {
  "what's": "what is", whats: "what is", wat: "what", wht: "what", "who's": "who is", whos: "who is",
  "he's": "he is", hes: "he is", "i'm": "i am", im: "i am", "it's": "it is", "you're": "you are",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "can not", "isn't": "is not",
  r: "are", ur: "your", u: "you", abt: "about", exp: "experience", experiance: "experience",
  experince: "experience", expirience: "experience", proj: "project", projs: "projects", projets: "projects",
  projct: "project", edu: "education", eduation: "education", pls: "please", plz: "please", thx: "thanks",
  ty: "thank you", tq: "thank you", repo: "repository", repos: "repositories", dl: "deep learning",
  ml: "machine learning", ai: "ai", pytoch: "pytorch", pytrch: "pytorch", databrcks: "databricks",
  databrick: "databricks", eminet: "eminent", forecsting: "forecasting", forecsts: "forecasting",
  certifcate: "certificate", certifcates: "certificates", resme: "resume", resum: "resume",
  contct: "contact", conatct: "contact", contcat: "contact", tel: "tell", skils: "skills", skil: "skill",
  skillz: "skills", technolgy: "technology", technolgies: "technologies", docment: "document",
  pharma: "pharmaceutical", rdplink: "rdp-link", nodejs: "node.js", nextjs: "next.js", reactjs: "react",
  geekybee: "geeky bee", k8s: "kubernetes", tf: "tensorflow", sklearn: "scikit-learn", cvs: "cv",
  bangalore: "bengaluru", amdavad: "ahmedabad", hii: "hi", hiii: "hi", helo: "hello", hai: "hi",
  gud: "good", gm: "good morning", wher: "where", whre: "where", hw: "how", abut: "about", bday: "birthday", btw: "", pls_: "",
};

const PHRASE_REWRITES: Array<[RegExp, string]> = [
  [/\bnode ?js\b/g, "node.js"],
  [/\bnext ?js\b/g, "next.js"],
  [/\bhugging ?face\b/g, "huggingface"],
  [/\bscikit ?learn\b/g, "scikit-learn"],
  [/\bpy ?torch\b/g, "pytorch"],
  [/\btensor ?flow ?lite\b/g, "tensorflow lite"],
  [/\bci ?\/ ?cd\b/g, "ci/cd"],
  [/\brdp ?link\b/g, "rdp-link"],
  [/\bpy ?spark\b/g, "pyspark"],
  [/\bgeeky ?bee\b/g, "geeky bee"],
  [/\bhub ?broker\b/g, "hubbroker"],
  [/\bml ?flow\b/g, "mlflow"],
  [/\bfast ?api\b/g, "fastapi"],
  [/\bopen ?cv\b/g, "opencv"],
  [/\bpower ?bi\b/g, "power bi"],
  [/\be-?mail\b/g, "email"],
];

export const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "of", "to", "in", "for", "on", "with", "at", "by", "from", "is", "am", "are",
  "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "what", "which", "who",
  "whom", "where", "when", "why", "how", "you", "your", "me", "my", "i", "he", "she", "it", "we", "they",
  "this", "that", "these", "those", "his", "him", "her", "tarun", "mahajan", "please", "tell", "about",
  "show", "give", "can", "could", "would", "should", "will", "any", "some", "there", "s", "us", "our",
]);

/** Everyday words that must never be "spell-corrected" into a tech term. */
const COMMON_WORDS = new Set(
  (
    "about above after again against also always another answer anyone anything around asked asking " +
    "available away back based basic because become before being believe below best better between big " +
    "bring build builds building built business call called calls came cannot care case cause change check " +
    "class clear close come comes coming company compare could country course create created current daily " +
    "data date days deal define describe design detail details different doing done down during each early " +
    "easy either else ended enough even ever every example explain fact facts family famous feel fine first " +
    "focus follow following found founder friend friends front full fun funny further gave general getting " +
    "given gives giving goes going gone good great group guess guide happy hard having hear hello help here " +
    "high hire hired hiring home hope hour hours house however human idea ideas important include including " +
    "india indian inside instead into issue item items itself join just keep kind knew know knowledge known " +
    "large last later learn learned learning least leave left less level life like line list little live " +
    "lived lives living local long look looking lots love made main make makes making many matter maybe mean " +
    "means meet meeting member mention might mind more most move much must name names near need needs never " +
    "next nice night none normal note nothing number numbers office often okay older once only open other " +
    "others over page part past people perfect person phone place plan play please point possible power " +
    "present pretty price problem process product products program project projects provide question " +
    "questions quick quite rate rather reach read ready real really reason recent recently remember reply " +
    "right role room said same save saying school second seem seen send sense serious service services " +
    "several share short should show shown side simple since single site small some someone something " +
    "sometimes soon sorry sort speak special start started state still stop story strong study stuff such " +
    "sure take taken talk tell than thank thanks that their them then there these thing things think third " +
    "those though thought three through time times today together told took total tried true trying turn " +
    "under until upon used useful user users using usually very view visit wait want wanted wants watch " +
    "water ways week well went were what whatever when where whether which while white whole whose wide " +
    "will wish with within without wonder word words work worked working works world would write wrong " +
    "year years young yours finder finders contract contracts reaching teach react creature weather poem " +
    "movie pasta cook capital meaning joke jokes funny awesome amazing super cool later thanks tells " +
    "salary notice period charge hourly budget cost remote relocate relocation social media twitter " +
    "instagram facebook youtube manage managed people junior juniors mentor senior mentors industry " +
    "industries domain health healthcare guy person brief intro pitch elevator lines living timezone zone " +
    "speak spoken languages language music songs song lyric audio strongest different makes " +
    "personal professional website websites portfolio official"
  ).split(/\s+/)
);

/** Optimal String Alignment distance (Levenshtein + adjacent transpositions), with early cut-off. */
export function levenshtein(a: string, b: string, max = 3): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length;
  const n = b.length;
  let prev2: number[] = new Array(n + 1).fill(0);
  let prev: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

/** Conservative typo match: same first letter, ≥5 chars, 1 edit (2 for long words). */
export function fuzzyMatchToken(token: string, target: string): boolean {
  if (token === target) return true;
  if (token.length < 5 || target.length < 5 || token[0] !== target[0]) return false;
  if (COMMON_WORDS.has(token) || STOP_WORDS.has(token)) return false;
  const limit = target.length >= 8 ? 2 : 1;
  return levenshtein(token, target, limit) <= limit;
}

export function stem(t: string): string {
  if (t.length <= 3) return t;
  if (t.endsWith("ies") && t.length > 4) return t.slice(0, -3) + "y";
  if (t.endsWith("ss") || t.endsWith("us") || t.endsWith("is")) return t;
  if (t.endsWith("s")) return t.slice(0, -1);
  return t;
}

interface Lexicon {
  known: Set<string>; // every word that appears anywhere in the KB (never corrected)
  vocab: string[]; // domain terms that typos are corrected towards
}

const DOMAIN_TERMS = (
  "contact linkedin github email phone resume experience education certifications certification certificate " +
  "certificates projects project skills skill python databricks tensorflow pytorch pyspark mlflow docker " +
  "kubernetes azure azureml opencv mediapipe mmdetection molecular connections infomize hubbroker geeky " +
  "eminent hupp splandesk splittrack pybot orbit hinglish laserjet unlocker robotic printer arduino raspberry " +
  "javascript typescript angular react flask fastapi django scikit-learn keras xgboost lightgbm prophet " +
  "forecasting transformers spacy embeddings semantic search agentic generative computer vision location " +
  "portfolio website achievements awards university college degree graduation hobbies freelance consulting " +
  "founder architecture leadership annotation superannotate firebase android ionic postgresql whisper demucs " +
  "transliteration pedestrian siamese savvy eazypal codewriter slicer gujarat technological andrew stanford " +
  "coursera codevita availability qualification internship mentored pharmaceutical clinical patent " +
  "licence license detection estimation recognition classification segmentation"
).split(/\s+/);

const lexiconCache = new WeakMap<TarunKnowledgeBase, Lexicon>();

function buildLexicon(kb: TarunKnowledgeBase): Lexicon {
  const cached = lexiconCache.get(kb);
  if (cached) return cached;
  const words = (s: string) => s.toLowerCase().split(/[^a-z0-9+#.]+/).map((w) => w.replace(/^\.+|\.+$/g, "")).filter(Boolean);
  const known = new Set<string>([...COMMON_WORDS, ...STOP_WORDS]);
  for (const w of words(JSON.stringify(kb))) known.add(w);
  const vocabSet = new Set<string>(DOMAIN_TERMS);
  const addTerms = (list: string[] | undefined) => list?.forEach((x) => words(x).forEach((w) => w.length >= 4 && /^[a-z]/.test(w) && vocabSet.add(w)));
  for (const p of kb.projects) addTerms([p.name, ...p.aliases, ...p.tech]);
  for (const s of kb.skills) addTerms([s.category, ...s.items]);
  for (const e of kb.experience) addTerms([e.company, e.role, ...e.tech]);
  for (const q of kb.customQA) addTerms(q.keywords);
  for (const list of Object.values(kb.synonyms ?? {})) addTerms(list);
  for (const w of COMMON_WORDS) if (w.length >= 5) vocabSet.add(w);
  const lex = { known, vocab: [...vocabSet].filter((w) => !STOP_WORDS.has(w)) };
  lexiconCache.set(kb, lex);
  return lex;
}

function isAdjacentSwap(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const diff = [...a].map((c, i) => (c !== b[i] ? i : -1)).filter((i) => i >= 0);
  return diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]];
}

function correctToken(tok: string, lex: Lexicon): string {
  if (tok.length < 5 || !/^[a-z]+$/.test(tok) || lex.known.has(tok)) return tok;
  // Inflections of known words ("removes", "worked", "building") are not typos.
  const bases = [stem(tok), tok.replace(/(ed|es|ing|er|ly)$/, ""), tok.replace(/(d|ing)$/, ""), tok.replace(/ing$/, "e")];
  if (bases.some((b) => b.length >= 3 && lex.known.has(b))) return tok;
  let best = tok;
  let bestDist = 99;
  for (const v of lex.vocab) {
    if (v[0] !== tok[0] || Math.abs(v.length - tok.length) > 2) continue;
    // Everyday-word targets only for dropped/doubled letters ("studdy", "availble"), never a swapped letter ("prime" ≠ "price").
    if (COMMON_WORDS.has(v) && v.length === tok.length) continue;
    if (v.length === tok.length && tok.length < 6 && !isAdjacentSwap(tok, v)) continue; // short letter substitutions are usually real words (stock ≠ stack); swaps are typos (emial)
    const limit = Math.min(tok.length, v.length) >= 8 ? 2 : 1;
    const d = levenshtein(tok, v, limit);
    if (d <= limit && d < bestDist) {
      bestDist = d;
      best = v;
    }
  }
  return best;
}

export function normalizeText(raw: string, kb?: TarunKnowledgeBase): string {
  let s = raw.slice(0, MAX_INPUT).toLowerCase().trim();
  s = s
    .replace(/[‘’`]/g, "'")
    .replace(/[^a-z0-9\s'._+\-/#]/g, " ")
    .replace(/\b(what|who|he|she|it|that|there|where|how|here)'s\b/g, "$1 is")
    .replace(/(\w)'s\b/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  const lex = kb ? buildLexicon(kb) : undefined;
  s = s
    .split(" ")
    .map((tok) => tok.replace(/^[._\-/']+|[._\-/']+$/g, ""))
    .filter(Boolean)
    .map((tok) => (tok in CHAT_SPEAK ? CHAT_SPEAK[tok] : tok))
    .filter(Boolean)
    .join(" ");
  for (const [re, rep] of PHRASE_REWRITES) s = s.replace(re, rep);
  if (lex) s = s.split(" ").map((t) => correctToken(t, lex)).join(" ");
  return s.replace(/\s+/g, " ").trim();
}

export function tokenize(normalized: string): string[] {
  return normalized
    .split(/[^a-z0-9.+#_/-]+/)
    .map((t) => t.replace(/^[._\-/]+|[._\-/]+$/g, ""))
    .filter(Boolean);
}

interface Ctx {
  raw: string;
  n: string; // normalized text
  tokens: string[];
  tokenSet: Set<string>;
  stems: Set<string>;
  meaningful: string[]; // stems without stop words
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const termReCache = new Map<string, RegExp>();
/** Whole-word / whole-phrase match (so "java" never matches "javascript"). */
function hasTerm(ctx: Ctx, term: string): boolean {
  const t = term.toLowerCase().trim();
  if (!t) return false;
  if (/^[a-z0-9]+$/.test(t)) return ctx.tokenSet.has(t) || (t.length >= 5 && ctx.stems.has(stem(t)));
  let re = termReCache.get(t);
  if (!re) {
    re = new RegExp(`(?<![a-z0-9])${escapeRe(t)}(?![a-z0-9+])`);
    termReCache.set(t, re);
  }
  return re.test(ctx.n);
}

/** Counts distinct keyword hits (multi-word phrases count double); de-duplicated by stem. */
function countKeywordHits(ctx: Ctx, keywords: string[]): number {
  let hits = 0;
  const seen = new Set<string>();
  for (const kw of keywords) {
    const k = kw.toLowerCase().trim();
    if (!k) continue;
    const key = k.includes(" ") ? k : stem(k);
    if (seen.has(key)) continue;
    if (hasTerm(ctx, k)) {
      seen.add(key);
      hits += k.includes(" ") ? 2 : 1;
    }
  }
  return hits;
}

const test = (ctx: Ctx, re: RegExp) => re.test(ctx.n);

// =====================================================================
// 2. Observe: memory updates
// =====================================================================

const NOT_A_NAME = new Set((
  "asking looking curious trying here tarun a an the not from interested hiring recruiter recruiting " +
  "good fine great ok okay just also working new back sorry happy glad sure student developer engineer " +
  "manager founder interested planning going coming wondering thinking searching from in at on with " +
  "doing well bored confused lost very really so too here there done ready available able impressed " +
  "fan big huge hr ceo cto cofounder visiting reading checking exploring trying impressed excited"
).split(/\s+/));

function extractName(raw: string): string | undefined {
  const strong = raw.match(/\b(?:my name is|my name's|call me|name is)\s+([a-z][a-z'-]{1,20})\b/i);
  const weak = raw.match(/(?:^|[\s,.!])(?:i am|i'm|im|this is)\s+([a-z][a-z'-]{1,20})\b/i);
  const cand = strong?.[1] ?? weak?.[1];
  if (!cand) return undefined;
  const low = cand.toLowerCase();
  if (NOT_A_NAME.has(low) || STOP_WORDS.has(low) || COMMON_WORDS.has(low)) return undefined;
  if (!strong && /^(a|an|the)$/i.test(low)) return undefined;
  return low.charAt(0).toUpperCase() + low.slice(1);
}

function observe(ctx: Ctx, memory: BotMemory): string | undefined {
  const name = extractName(ctx.raw);
  if (name) memory.userName = name;
  if (/^\/?reset$|\bclear memory\b|\bforget (everything|me)\b/.test(ctx.n)) {
    memory.activeEntity = undefined;
    memory.activeTopic = undefined;
    memory.userName = undefined;
  }
  return name;
}

// =====================================================================
// 3. Knowledge helpers
// =====================================================================

function contactCard(kb: TarunKnowledgeBase): RichCard {
  return {
    type: "contact",
    email: kb.profile.email,
    phone: kb.profile.phone,
    linkedin: kb.profile.linkedin,
    github: kb.profile.github,
    website: kb.profile.website,
    resumeUrl: kb.profile.resumeUrl,
    location: kb.profile.location,
  };
}

function projectLine(p: ProjectEntry): string {
  return `• **${p.name}** (${p.year} · ${p.category}): ${p.summary}`;
}

function projectDetailReply(p: ProjectEntry): string {
  const detailsText = p.details.length > 0 ? ` ${p.details.join(" ")}` : "";
  const link = p.repoUrl ? `\n\n**GitHub:** ${p.repoUrl}` : p.demoUrl ? `\n\n**Website:** ${p.demoUrl}` : "";
  return `**${p.name}** (${p.year} · ${p.category}): ${p.summary}${detailsText}\n\n**Tech:** ${p.tech.join(", ")}${link}`;
}

function repoCount(kb: TarunKnowledgeBase): string {
  const m = kb.profile.highlights.join(" ").match(/(\d+\+?) public GitHub repositories/i);
  return m ? m[1] : "50+";
}

interface TechProfile {
  names: string[];
  response: string;
}

const TECH_PROFILES: TechProfile[] = [
  { names: ["python"], response: `Yes! **Python** is Tarun's primary programming language with 6+ years of daily production use across AI/ML, PySpark, PyTorch, TensorFlow, FastAPI, Flask, and rule-based bots (like PyBot). Projects like RDP-Link, PDF Unlocker and the SplitTrack AI worker are written in Python.` },
  { names: ["pandas", "numpy", "matplotlib"], response: `Yes. **Pandas** and **NumPy** are part of Tarun's everyday Python data stack for EDA, feature engineering and model prep, scaling up to **PySpark** on Databricks for large datasets.` },
  { names: ["databricks"], response: `Yes! Tarun has deep production expertise in **Databricks**. At Molecular Connections and Infomize, he architected RAG LLM applications, distributed demand forecasting pipelines, semantic search engines, and automated MLOps using **PySpark, MLflow, and Delta Lake**.` },
  { names: ["pyspark", "spark", "sparksql", "spark sql"], response: `Yes! Tarun has extensive experience with **PySpark** on Databricks, building distributed data ingestion pipelines, large-scale time-series demand and supply forecasting, and transformer vector indexing across millions of documents.` },
  { names: ["mlflow"], response: `Yes! Tarun uses **MLflow** for experiment tracking, model registry, artifact management, and automated deployment pipelines within Databricks and cloud MLOps environments.` },
  { names: ["delta lake", "lakehouse"], response: `Yes! Tarun utilizes **Delta Lake** on Databricks for reliable ACID transactions, time-travel, data versioning, and scalable lakehouse storage feeding ML training and forecasting models.` },
  { names: ["pytorch"], response: `Yes! Tarun has extensive deep learning experience with **PyTorch**, including **MMDetection** (FasterRCNN, RetinaNet, CascadedRCNN) on 30,000+ document images at Infomize/HubBroker, and custom neural architectures.` },
  { names: ["tensorflow", "tflite", "tensorflow lite", "edge ai", "on device", "on-device", "mobilenet"], response: `Yes! Tarun has used **TensorFlow** and **TensorFlow Lite** extensively, including mobile on-device object detection with MobileNet SSD and pose estimation (MobileNet V2-CPM) with audio guidance at Geeky Bee AI, plus open-source projects like pedestrian detection and Hindi→English Seq2Seq transliteration.` },
  { names: ["keras"], response: `Yes. **Keras** is listed in Tarun's deep learning toolkit alongside TensorFlow and PyTorch.` },
  { names: ["deep learning", "neural networks", "neural network", "cnn", "rnn"], response: `Yes! **Deep Learning** is core to Tarun's work: PyTorch/MMDetection object detection, TensorFlow & TensorFlow Lite on-device models, LSTM forecasting, transformer NLP, and Seq2Seq with attention. He also completed Andrew Ng's **Deep Learning Specialization**.` },
  { names: ["machine learning", "classical ml", "data science"], response: `Yes! **Machine Learning** is Tarun's core discipline (6+ years): classical ML with Scikit-Learn (classification, regression, clustering, outlier detection), deep learning with PyTorch/TensorFlow/Keras, forecasting (ARIMA, Prophet, XGBoost, LightGBM, LSTM), NLP and computer vision, all deployed with MLOps.` },
  { names: ["opencv", "cv2"], response: `Yes! Tarun has deep expertise in **OpenCV** across computer vision projects: real-time license plate detection and OCR, compound image splitting, Map Finder (Indian state map detection on Android), an Ionic OpenCV plugin, and pose estimation.` },
  { names: ["scikit-learn", "statistics", "hypothesis testing", "regression", "clustering", "classification", "outlier detection"], response: `Yes! Tarun uses **Scikit-Learn** for classical machine learning: classification, regression, clustering, outlier detection and hypothesis testing, plus feature engineering and model evaluation.` },
  { names: ["xgboost", "lightgbm", "prophet", "arima", "lstm", "time series", "time-series", "forecasting"], response: `Yes! Tarun builds time-series forecasting models with **ARIMA, Prophet, XGBoost, LightGBM and LSTM** on Databricks (PySpark, MLflow, Delta Lake), with backtesting and RMSE / MAPE / WAPE evaluation. He forecast pharmaceutical publication volumes at Molecular Connections and demand & supply at Infomize.` },
  { names: ["eda", "exploratory data analysis", "feature engineering", "data analysis"], response: `Yes. **EDA** and **feature engineering** are a routine part of Tarun's work, from large-scale PySpark EDA at Infomize/HubBroker to dataset preparation for forecasting and NLP models.` },
  { names: ["docker", "containers", "containerization"], response: `Yes! Tarun uses **Docker** containerization for deploying ML services, FastAPI/Flask applications, and reproducible MLOps environments. SplitTrack AI, for example, runs its web app, Python AI worker and PostgreSQL in Docker.` },
  { names: ["aws", "amazon web services"], response: `Yes! Tarun has architected and deployed ML solutions and CT/CI/CD pipelines on **AWS**, managing containerized model serving and data workflows.` },
  { names: ["azure", "azureml", "azure ml"], response: `Yes! Tarun has deployed production ML models and configured end-to-end MLDevOps pipelines on **Azure** and **AzureML** using Delta Lake and automated CI/CD.` },
  { names: ["cloud", "cloud platforms"], response: `Tarun works across **Azure (AzureML)**, **AWS** and **Databricks**: deploying ML models, CT/CI/CD pipelines, Delta Lake data versioning, and containerized model serving with Docker.` },
  { names: ["mlops", "ci/cd", "zenml", "devops", "mldevops", "model serving", "model deployment"], response: `Yes! Tarun implements comprehensive **MLOps**: experiment tracking with **MLflow**, automated workflows via **Databricks Jobs**, **CI/CD** (CT/CD), **ZenML** orchestration, and containerized model serving with **Docker** on Azure and AWS.` },
  { names: ["fastapi", "backend frameworks", "backend", "rest api", "rest apis", "apis", "api"], response: `Yes! Tarun uses **FastAPI**, **Flask**, and **Node.js** with Nginx, Gunicorn, and Uvicorn to build high-performance production AI microservices, RAG backends, and REST APIs.` },
  { names: ["flask"], response: `Yes! Tarun has built and deployed backend web services and API endpoints using **Flask** and **FastAPI** for document processing and ML serving.` },
  { names: ["nginx", "gunicorn", "uvicorn"], response: `Yes. Tarun set up production-grade web servers with **Nginx**, **Gunicorn** and **Uvicorn** in front of FastAPI and Flask backends at Infomize/HubBroker.` },
  { names: ["node.js", "node", "express"], response: `Yes. Tarun has used **Node.js** since his full-stack days at HUPP Technologies (with Angular, Ionic and Firebase) and for backend services alongside FastAPI and Flask.` },
  { names: ["javascript", "typescript", "js"], response: `Yes! Tarun writes **JavaScript** and **TypeScript**: he started as a Jr. JavaScript Developer (Full Stack) at **HUPP Technologies** (Angular 4, Node.js, Ionic, Firebase) and builds React / Next.js apps today, including SplitTrack AI and this website.` },
  { names: ["react", "frontend", "front end", "front-end"], response: `Yes! Tarun has full-stack proficiency with **React** and modern frontend tooling: this website (React 19 + Vite + Tailwind), the Next.js 16 / React 19 SplitTrack AI app, and earlier Angular and Ionic apps.` },
  { names: ["next.js"], response: `Yes. Tarun built **SplitTrack AI** with **Next.js 16** (React 19, Tailwind CSS, shadcn/ui), streaming job progress from a Python AI worker and PostgreSQL.` },
  { names: ["postgresql", "postgres"], response: `Yes. **PostgreSQL 16** powers SplitTrack AI (users, tracks, jobs, practice sessions). Tarun also writes advanced SQL and SparkSQL for data pipelines.` },
  { names: ["tailwind", "tailwind css", "shadcn"], response: `Yes. Tarun uses **Tailwind CSS** (with shadcn/ui) in SplitTrack AI and on this website.` },
  { names: ["react native"], response: `Yes. **React Native** is listed in Tarun's mobile & edge AI toolkit, alongside Android development, Ionic and TensorFlow Lite deployments.` },
  { names: ["ionic"], response: `Yes. Tarun built hybrid mobile apps with **Ionic** (HUPP Technologies, the Savvy & Car-Savvy apps) and published an Ionic Plugin for OpenCV.` },
  { names: ["android", "android development", "mobile development", "mobile apps", "mobile app development"], response: `Yes. Tarun has built **Android** apps with on-device AI: real-time pose estimation with TensorFlow Lite, a face filter app, Map Finder (OpenCV), and MobileNet object detection at Geeky Bee AI, plus hybrid apps with Ionic and React Native.` },
  { names: ["firebase"], response: `Yes. Tarun used **Firebase** with Angular, Node.js and Ionic for web and hybrid mobile apps at HUPP Technologies.` },
  { names: ["angular", "angularjs"], response: `Yes! Tarun worked with **Angular** (JS/2/4) at HUPP Technologies, building full-stack web and hybrid mobile applications integrated with Node.js and Firebase.` },
  { names: ["java", "javafx"], response: `Yes! Tarun is proficient in **Java**: he was awarded **Top Performer in JAVA Technologies** by TOPS Inc., built a 3D Rubik's Cube game in JavaFX, a 3D-printing slicer algorithm, and Android apps.` },
  { names: ["c++", "cpp"], response: `Yes! Tarun knows **C++** for systems programming, hardware/embedded control (Arduino/IoT), and OpenCV-based projects like Map Finder.` },
  { names: ["sql", "mysql", "database", "databases"], response: `Yes! Tarun writes advanced **SQL** for relational database querying, PySpark SparkSQL data transformations, and data lake pipelines, and has used PostgreSQL in production apps.` },
  { names: ["spacy", "nlp", "nltk", "natural language processing", "text classification"], response: `Yes! Tarun specializes in **NLP**: using **SpaCy**, **Transformers**, and **NLTK** for custom NER, span categorization on pharmaceutical/clinical terms, semantic search, and document classification.` },
  { names: ["transformers", "huggingface", "bert"], response: `Yes. Tarun uses **Transformers** (Hugging Face) models for NER and span categorization, semantic search embeddings, LLM-based sentence conversion, and RAG pipelines.` },
  { names: ["ner", "named entity recognition", "span categorization", "entity extraction"], response: `Yes! Tarun built custom **NER** and **span categorization** pipelines with SpaCy and transformer models to extract drug names, chemical compounds, clinical entities and regulatory terms from journals and patents, plus review tools for domain experts.` },
  { names: ["semantic search", "information retrieval"], response: `Yes! Tarun designed **Semantic Search** engines on Databricks using transformer embeddings, vector databases and PySpark indexing pipelines across millions of pharmaceutical and scientific documents.` },
  { names: ["rag", "retrieval augmented generation", "retrieval-augmented generation"], response: `Yes! Tarun built end-to-end **RAG** LLM applications on Databricks for pharmaceutical journals, clinical research papers and patent repositories: intelligent QnA, summarization, agent-based workflows and automated report generation, evaluated with retrieval and faithfulness metrics.` },
  { names: ["llm", "llms", "large language models", "prompt engineering", "chatbots", "chatbot development"], response: `Yes! Tarun works hands-on with **LLMs**: production RAG apps, agent-based workflows, LLM fine-tuning, prompt engineering, LLM evaluation, LLM-based sentence conversion, and apps like CodeWriter (OpenAI-powered web page generator).` },
  { names: ["computer vision", "mmdetection", "mediapipe", "ocr", "object detection", "image processing", "pose estimation"], response: `Yes! Tarun has extensive **Computer Vision** experience: MMDetection (FasterRCNN, RetinaNet, CascadedRCNN) object detection, MediaPipe pose estimation, OpenCV image processing, real-time OCR, and license plate recognition.` },
  { names: ["vector databases", "vector database", "vector db", "vector dbs", "embeddings"], response: `Yes! Tarun designs semantic search and RAG architectures utilizing **vector databases** and transformer embeddings indexed across millions of documents.` },
  { names: ["whisper", "speech to text", "speech recognition", "asr", "demucs", "audio ai", "speech ai", "librosa"], response: `Yes. Tarun built **SplitTrack AI**, which uses **Whisper** (large-v3-turbo) and IndicConformer for multilingual lyric transcription, **Demucs** for instrument stem separation, and librosa / basic-pitch for music analysis. He also built Voice-Bot-App for voice-based lead qualification.` },
  { names: ["arduino", "raspberry pi", "esp8266", "nodemcu", "iot", "embedded", "electronics"], response: `Yes! Tarun builds hardware: the **SMART HOUSE** IoT home automation system (Arduino, NodeMCU-ESP8266, Raspberry Pi 2), a 3D Printer & Robotic Arm (RepRap/Marlin, Fusion 360), and a Raspberry Pi pedestrian detection security module.` },
  { names: ["annotation", "annotation tools", "labelimg", "vott", "superannotate", "data labeling", "labeling"], response: `Yes. Tarun led large-scale annotation efforts with **LabelImg**, **VoTT** and **SuperAnnotate** at Infomize/HubBroker, and built annotation and review tools for domain experts at Molecular Connections.` },
  { names: ["full stack", "full-stack", "fullstack"], response: `Yes. Tarun is a **full-stack** builder: he started as a Full Stack JavaScript Developer at HUPP Technologies, and today ships React/Next.js frontends, FastAPI/Flask/Node.js backends, PostgreSQL, Docker, and the ML behind them.` },
];

/** Technologies that are NOT in Tarun's KB: answer honestly instead of a fake "Yes". */
const UNLISTED_TECH: Array<{ names: string[]; label: string; closest: string }> = [
  { names: ["kafka", "spark streaming", "kinesis"], label: "Kafka / streaming", closest: "large-scale **PySpark batch pipelines** on Databricks" },
  { names: ["kubernetes", "k8s", "helm", "openshift"], label: "Kubernetes", closest: "**Docker**-based deployments, Databricks Jobs, and CI/CD on Azure & AWS" },
  { names: ["rust"], label: "Rust", closest: "**Python**, **C++**, Java and TypeScript" },
  { names: ["golang", "go lang", "go language"], label: "Go", closest: "**Python**, **C++**, Java and TypeScript" },
  { names: ["scala"], label: "Scala", closest: "**PySpark** and SparkSQL on Databricks" },
  { names: ["snowflake", "bigquery", "redshift"], label: "that data warehouse", closest: "**Databricks** lakehouse with Delta Lake and SparkSQL" },
  { names: ["tableau", "power bi", "looker", "qlik"], label: "BI dashboards (Tableau / Power BI)", closest: "**EDA** and business-intelligence insights from PySpark pipelines" },
  { names: ["airflow", "prefect", "dagster", "luigi"], label: "Airflow-style orchestrators", closest: "**Databricks Jobs & Workflows** and **ZenML** pipeline orchestration" },
  { names: ["terraform", "ansible", "pulumi", "cloudformation"], label: "infrastructure-as-code tools", closest: "CI/CD pipelines and Docker deployments on **Azure** and **AWS**" },
  { names: ["gcp", "google cloud", "vertex ai"], label: "Google Cloud (GCP)", closest: "**Azure (AzureML)**, **AWS** and **Databricks**" },
  { names: ["sagemaker"], label: "SageMaker", closest: "ML deployments on **AWS** and **AzureML**, with MLflow on Databricks" },
  { names: ["flutter", "dart", "kotlin", "swift", "swiftui", "ios development", "xamarin"], label: "that mobile stack", closest: "**Android** (Java), **Ionic**, **React Native** and TensorFlow Lite" },
  { names: ["php", "laravel", "wordpress", "ruby", "ruby on rails", "rails"], label: "that web stack", closest: "**FastAPI**, **Flask**, **Node.js**, **React** and **Angular**" },
  { names: ["django"], label: "Django", closest: "**FastAPI** and **Flask** backends with Nginx/Gunicorn/Uvicorn" },
  { names: ["vue", "vue.js", "svelte"], label: "that frontend framework", closest: "**React**, **Next.js** and **Angular**" },
  { names: ["hadoop", "hive", "mapreduce"], label: "Hadoop", closest: "**PySpark** on Databricks" },
  { names: ["dbt"], label: "dbt", closest: "**PySpark / SparkSQL** transformations and Delta Lake on Databricks" },
  { names: ["graphql", "grpc"], label: "GraphQL / gRPC", closest: "**REST APIs** with FastAPI, Flask and Node.js" },
  { names: ["mongodb", "redis", "cassandra", "dynamodb", "elasticsearch", "neo4j"], label: "that database", closest: "**SQL**, **PostgreSQL**, **Delta Lake** and **vector databases**" },
  { names: ["c#", ".net", "dotnet", "asp.net"], label: ".NET / C#", closest: "**Python**, **Java**, **C++** and TypeScript" },
  { names: ["matlab", "sas", "spss"], label: "that analytics tool", closest: "**Python** (Pandas, NumPy, Scikit-Learn) and PySpark" },
  { names: ["unity", "unreal", "game development"], label: "game engines", closest: "a **3D Rubik's Cube game in JavaFX**" },
  { names: ["blockchain", "solidity", "web3", "ethereum"], label: "blockchain", closest: "applied **AI/ML**, MLOps and full-stack engineering" },
  { names: ["jenkins", "gitlab ci", "circleci"], label: "that CI server", closest: "**CI/CD (CT/CD)** pipelines on Azure & AWS and GitHub Actions deployments" },
];

const TECH_DISPLAY: Record<string, string> = {
  "c#": "C#", ".net": ".NET", "asp.net": "ASP.NET", dotnet: ".NET", php: "PHP", dbt: "dbt", mongodb: "MongoDB",
  dynamodb: "DynamoDB", swiftui: "SwiftUI", "ios development": "iOS development", "vue.js": "Vue.js", sas: "SAS", spss: "SPSS",
  matlab: "MATLAB", bigquery: "BigQuery", neo4j: "Neo4j", circleci: "CircleCI", "gitlab ci": "GitLab CI",
};

// =====================================================================
// 4. Responder modules
// =====================================================================

const FACTS = [
  `Outside of production AI/ML, Tarun built a **3D printer and robotic arm** from scratch using Autodesk Fusion 360, RepRap, and Marlin firmware, and even wrote his own slicer algorithm in Java!`,
  `Tarun created a modern **macOS 2026 CUPS driver** to keep classic HP LaserJet 1020 printers printing on newer Apple Silicon and Intel macOS systems!`,
  `Tarun was awarded **Top Performer in JAVA Technologies** by TOPS Inc. and built a fully interactive 3D Rubik's Cube game in JavaFX!`,
  `Tarun developed an Android app for **real-time exercise posture correction** using MobileNet V2-CPM via TensorFlow Lite with live audio spoken guidance!`,
  `Tarun has **55+ public repositories on GitHub** spanning AI agents, self-hosted remote desktop systems, and offline utility tools.`,
  `Tarun's **SplitTrack AI** turns any song or YouTube link into a practice studio: it separates instruments with Demucs and transcribes lyrics in 11 Indian languages plus English!`,
  `Tarun built **Map Finder**, an Android app that recognises the maps of Indian states through the camera using OpenCV pattern detection.`,
];

interface PreparedQA extends CustomQAEntry {
  prepared: Array<{ nq: string; re: RegExp; qTokens: string[] }>;
}
const qaCache = new WeakMap<TarunKnowledgeBase, PreparedQA[]>();
function preparedQA(kb: TarunKnowledgeBase): PreparedQA[] {
  let list = qaCache.get(kb);
  if (!list) {
    list = kb.customQA.map((qa) => ({
      ...qa,
      prepared: qa.questions.map((q) => {
        const nq = normalizeText(q, kb);
        return {
          nq,
          re: new RegExp(`(?<![a-z0-9])${escapeRe(nq)}(?![a-z0-9])`),
          qTokens: tokenize(nq).filter((t) => !STOP_WORDS.has(t)).map(stem),
        };
      }),
    }));
    qaCache.set(kb, list);
  }
  return list;
}

const GENERIC_PROJECT_WORDS = new Set(("project projects app apps application tool tools thing things built build " +
  "make made makes create created one called name named which that work works something software program code " +
  "use uses using used his your tarun he know any have has had did does do what tell about show").split(" ").map(stem));
interface ProjectIndex { bags: Map<string, Set<string>>; idf: Map<string, number>; maxIdf: number }
const projectIndexCache = new WeakMap<TarunKnowledgeBase, ProjectIndex>();
function projectIndex(kb: TarunKnowledgeBase): ProjectIndex {
  let idx = projectIndexCache.get(kb);
  if (!idx) {
    const bags = new Map<string, Set<string>>();
    const df = new Map<string, number>();
    for (const p of kb.projects) {
      const text = [p.name, ...p.aliases, p.summary, ...p.details, ...p.tech, p.category].join(" ");
      const bag = new Set(tokenize(normalizeText(text)).filter((t) => !STOP_WORDS.has(t) && t.length > 2).map(stem));
      bags.set(p.id, bag);
      bag.forEach((t) => df.set(t, (df.get(t) ?? 0) + 1));
    }
    const N = kb.projects.length;
    const idf = new Map<string, number>();
    df.forEach((d, t) => idf.set(t, Math.log(1 + N / d)));
    idx = { bags, idf, maxIdf: Math.log(1 + N) };
    projectIndexCache.set(kb, idx);
  }
  return idx;
}

/** Description search: "the app that splits songs into instruments" → SplitTrack AI. */
function semanticProjectMatch(ctx: Ctx, kb: TarunKnowledgeBase): { proj: ProjectEntry; score: number } | undefined {
  const idx = projectIndex(kb);
  const q = [...new Set(ctx.meaningful.filter((t) => t.length > 2 && !GENERIC_PROJECT_WORDS.has(t)))];
  if (q.length < 2) return undefined;
  const totalW = q.reduce((a, t) => a + (idx.idf.get(t) ?? idx.maxIdf), 0);
  let best: { proj: ProjectEntry; score: number; hits: number } | undefined;
  for (const p of kb.projects) {
    const bag = idx.bags.get(p.id)!;
    const hitsList = q.filter((t) => bag.has(t));
    const w = hitsList.reduce((a, t) => a + (idx.idf.get(t) ?? 0), 0) / totalW;
    if (hitsList.length >= 2 && (!best || w > best.score)) best = { proj: p, score: w, hits: hitsList.length };
  }
  return best && best.score >= 0.5 ? best : undefined;
}

function runModules(ctx: Ctx, memory: BotMemory, kb: TarunKnowledgeBase, introducedName?: string): BotCandidate[] {
  const candidates: BotCandidate[] = [];
  const syn = kb.synonyms ?? {};
  const { n, tokens } = ctx;
  const push = (c: BotCandidate) => candidates.push(c);

  // -------------------------------------------------------------
  // 0. Help, slash commands, random fact
  // -------------------------------------------------------------
  if (/^(\/help|help|\/menu|menu|options|commands|what can i ask|what can you do|what do you know)\b/.test(n) || /\bwhat can (i|you) ask\b/.test(n)) {
    push({
      module: "help",
      priority: 99,
      score: 1.0,
      reply: `I'm **PyBot**, Tarun Mahajan's Knowledge Base assistant! Everything runs **100% locally in your browser** with zero LLMs.\n\nHere are the areas you can explore:\n• **💼 Experience**: Eminent AI Labs, Molecular Connections, Infomize – HubBroker, Geeky Bee, HUPP\n• **🚀 Projects**: SplitTrack AI, PyBot, RDP-Link, Splandesk Canvas, Orbit Habit Tracker, Voice-Bot-App, 3D Printer & more\n• **⚡ Skills**: Generative AI & RAG, Databricks, PyTorch, PySpark, MLOps, Computer Vision, FastAPI, Audio AI\n• **🎓 Academics**: GTU B.E. (CGPA 7.8), Andrew Ng Deep Learning Specialization, Stanford ML\n• **📬 Contact**: Email, Phone, Location, LinkedIn, GitHub, and Resume PDF download\n• **💡 Deep Dives**: RAG evaluation, Databricks MLOps, PDF 3.0, Compound Image Analysis, PyBot vs LLM\n\nShortcuts: **/projects**, **/skills**, **/experience**, **/education**, **/contact**, **/random**, **/reset**`,
      followUps: ["Who is Tarun Mahajan?", "Tell me about Eminent AI Labs", "Show featured projects", "What is his work experience?"],
    });
  }

  if (/^(\/random|random|tell me a fact|fun fact|random fact)\b|\b(another|one more|more) fact\b|\bfun fact\b/.test(n)) {
    let idx = Math.floor(Math.random() * FACTS.length);
    if (idx === memory.lastFact) idx = (idx + 1) % FACTS.length;
    push({
      module: "random_fact",
      priority: 95,
      score: 0.98,
      reply: `💡 **Engineering Fact:**\n\n${FACTS[idx]}`,
      followUps: ["Tell me another fact", "Show featured projects", "Who is Tarun?"],
      memoryPatch: { lastFact: idx },
    });
  }

  // -------------------------------------------------------------
  // 1. Project matching (computed early: contact handlers defer to it)
  // -------------------------------------------------------------
  const isAskingAboutBotEngine = /\b(this bot|this chatbot|chatbot running|how does pybot|are you using an llm|chatgpt|vs llm|pybot vs|are you (a|an) (bot|chatbot|ai))\b/.test(n);
  const isComparison = /\b(vs|versus|difference between)\b/.test(n);
  const scoredProjects = kb.projects
    .map((proj) => {
      if (isComparison) return { proj, score: 0 };
      let s = 0;
      if (hasTerm(ctx, proj.name.toLowerCase())) s = 0.96;
      for (const alias of proj.aliases) {
        const a = alias.toLowerCase();
        if (a === "chatbot" && isAskingAboutBotEngine) continue;
        if (!hasTerm(ctx, a)) continue;
        s = Math.max(s, a.includes(" ") || a.includes("-") || a.includes("_") ? 0.93 : 0.88);
      }
      if (s > 0) {
        for (const t of proj.tech) if (hasTerm(ctx, t.toLowerCase())) s += 0.01;
        if (proj.year && hasTerm(ctx, proj.year)) s += 0.01;
      }
      return { proj, score: Math.min(0.97, s) };
    })
    .filter((x) => x.score >= 0.85)
    .sort((a, b) => b.score - a.score);
  if (scoredProjects.length === 0 && !isComparison && !isAskingAboutBotEngine) {
    const sem = semanticProjectMatch(ctx, kb);
    if (sem) scoredProjects.push({ proj: sem.proj, score: 0.86 });
  }
  const topProject = scoredProjects[0];

  // -------------------------------------------------------------
  // 2. Contact handlers
  // -------------------------------------------------------------
  const activeProject = memory.activeEntity?.type === "project" ? kb.projects.find((p) => p.id === memory.activeEntity?.id) : undefined;
  const asksPhone = test(ctx, /\b(phone|mobile (number|no)|cell ?phone|call (him|tarun|you)|whatsapp|contact number|telephone|(his|your|tarun) (phone |mobile |contact )?number|phone number)\b/) || n === "number" || n === "mobile";
  const asksEmail = test(ctx, /\b(email|mail id|mail him|gmail|email address)\b/) || n === "mail";
  const asksLocation = test(ctx, /\b(where (are you|is he|is tarun) (based|located|from)|where (are you|is he|is tarun)$|where (does he|do you|does tarun) (live|stay)|location|based (in|out of)|which city|what city|lives? in|hometown|where is he from|where is tarun from)\b/) && !/\bwork(ed)? in\b/.test(n);
  const asksLinkedIn = test(ctx, /\b(linkedin|linked in)\b/) && !/\b(headline|tagline)\b/.test(n);
  const asksGitHub = test(ctx, /\b(github|git hub|repo url|github profile)\b/) && !topProject &&
    !(activeProject && !/\b(profile|account|his github|tarun github|your github|all)\b/.test(n));
  const asksResume = test(ctx, /\b(cv|resume|pdf download|download cv|download resume|curriculum vitae|biodata)\b/) &&
    !/\b(computer vision|opencv|cv2|mini projects|cv projects|cv project)\b/.test(n);
  const asksWebsite = test(ctx, /\b(personal website|portfolio website|official website|site link|his website|your website|personal site|portfolio site)\b/);
  const asksContactGeneral =
    test(ctx, /\b(how (can|do|to|should) (i|we)? ?(contact|reach|connect with|get in touch with)|get in touch|reach (him|tarun|out)|contact (details|info|information|him|tarun)|how to contact|talk to (him|tarun)|speak (to|with) (him|tarun)|schedule a (call|meeting)|book a (call|meeting)|set up a (call|meeting)|meeting with (him|tarun)|send (him|tarun) a message|message (him|tarun)|connect with (him|tarun)|\/contact)\b/) ||
    n === "contact" || n === "contacts";
  const contactIntents = [asksPhone, asksEmail, asksLocation, asksLinkedIn, asksGitHub, asksResume, asksWebsite].filter(Boolean).length;

  if (asksContactGeneral || contactIntents >= 2) {
    push({
      module: "contact_general",
      priority: 97,
      score: 0.99,
      reply: `You can reach **${kb.profile.name}** at:\n• **Email:** ${kb.profile.email}\n• **Phone:** ${kb.profile.phone}\n• **Location:** ${kb.profile.location}\n• **LinkedIn:** ${kb.profile.linkedin}\n• **GitHub:** ${kb.profile.github}\n\n*${kb.profile.availability}*`,
      cards: [contactCard(kb)],
      followUps: ["Download resume PDF", "Can I hire Tarun?", "Show featured projects"],
      memoryPatch: { activeTopic: "contact" },
    });
  } else {
    if (asksPhone) {
      push({
        module: "contact_phone", priority: 96, score: 0.99,
        reply: `Tarun's contact phone number is **${kb.profile.phone}**. You can also reach him via email at **${kb.profile.email}** or connect on LinkedIn.`,
        cards: [contactCard(kb)],
        followUps: ["What is your email address?", "Where are you based?", "Download CV"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
    if (asksEmail) {
      push({
        module: "contact_email", priority: 96, score: 0.99,
        reply: `Tarun's primary email address is **${kb.profile.email}**. He is open to AI/ML consulting, architecture leadership, and engineering collaborations.`,
        cards: [contactCard(kb)],
        followUps: ["What is your phone number?", "Where are you based?", "Can I hire Tarun?"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
    if (asksLocation) {
      push({
        module: "contact_location", priority: 96, score: 0.99,
        reply: `Tarun is based in **${kb.profile.location}** and collaborates remotely with clients and engineering teams worldwide (India Standard Time, UTC+5:30).`,
        cards: [contactCard(kb)],
        followUps: ["How can I contact Tarun?", "Can I hire Tarun?", "What is your work experience?"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
    if (asksLinkedIn) {
      push({
        module: "contact_linkedin", priority: 96, score: 0.99,
        reply: `You can connect with Tarun on LinkedIn at: **${kb.profile.linkedin}** and follow Eminent AI Labs at **${kb.profile.companyLinkedin}**.`,
        followUps: ["What is your GitHub profile?", "What is your email address?", "Show work experience"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
    if (asksGitHub) {
      push({
        module: "contact_github", priority: 96, score: 0.99,
        reply: `You can explore Tarun's GitHub profile and ${repoCount(kb)} public repositories at: **${kb.profile.github}** (handle: **${kb.profile.handle}**).`,
        followUps: ["Show featured projects", "Tell me about PyBot", "Tell me about SplitTrack AI"],
        memoryPatch: { activeTopic: "projects" },
      });
    }
    if (asksResume) {
      push({
        module: "contact_resume", priority: 96, score: 0.99,
        reply: `You can download Tarun's complete 2026 CV / resume here: **[Download CV (PDF)](${kb.profile.resumeUrl})**.\n\n*${kb.profile.headline}*`,
        cards: [contactCard(kb)],
        followUps: ["What is your work experience?", "What skills do you have?", "Show featured projects"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
    if (asksWebsite) {
      push({
        module: "contact_website", priority: 96, score: 0.99,
        reply: `Tarun's official profile website is: **${kb.profile.website}** and Eminent AI Labs is at **${kb.profile.companyWebsite}**.`,
        followUps: ["Tell me about Eminent AI Labs", "What projects have you built?", "Contact Tarun"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
  }

  // -------------------------------------------------------------
  // 3. Greetings, small talk & conversation memory
  // -------------------------------------------------------------
  if (/^(hi+|hello+|hey+|hola|namaste|namaskar|yo|greetings|good (morning|afternoon|evening|day))\b/.test(n) && tokens.length <= 6) {
    const greeting = memory.userName
      ? `Hey ${memory.userName}! Good to see you. Ask me anything about **${kb.profile.name}**: his projects, AI/ML experience, skills, or Eminent AI Labs.`
      : `Hi there! I'm **${kb.profile.name}'s** Knowledge Base assistant (powered by a PyBot-style rule engine, zero LLMs). Ask me about Tarun's projects, work experience, tech stack, education, or how to reach him!`;
    push({ module: "greetings", priority: 92, score: 0.96, reply: greeting, followUps: kb.suggestedPrompts.slice(0, 4) });
  }

  if (introducedName && tokens.length <= 7) {
    push({
      module: "introduce_name", priority: 93, score: 0.95,
      reply: `Nice to meet you, **${introducedName}**! I'll remember your name for this session. What would you like to know about Tarun: his projects, experience, skills, or how to reach him?`,
      followUps: kb.suggestedPrompts.slice(0, 4),
    });
  }

  if (/\b(what is my name|who am i|remember my name|do you know my name)\b/.test(n)) {
    push({
      module: "memory", priority: 95, score: 0.98,
      reply: memory.userName
        ? `You're **${memory.userName}**! I keep track of our conversation in local turn memory.`
        : `You haven't told me your name yet! Say "My name is <your name>" and I'll remember it for this session.`,
    });
  }

  if (/\b(how are you|how r you|how is it going|how are things|what is up|whats up|sup|wassup)\b/.test(n) && tokens.length <= 7) {
    push({
      module: "smalltalk_howareyou", priority: 88, score: 0.93,
      reply: `Running smoothly, right here in your browser${memory.userName ? `, ${memory.userName}` : ""}! I'm ready to answer anything about **Tarun**: his projects, experience, skills, or how to reach him.`,
      followUps: kb.suggestedPrompts.slice(0, 4),
    });
  }

  if (/\b(thanks|thank you|thank u|thanku|thankyou|much appreciated|appreciate it)\b/.test(n) && tokens.length <= 7) {
    push({
      module: "smalltalk", priority: 89, score: 0.93,
      reply: `You're welcome${memory.userName ? `, ${memory.userName}` : ""}! Let me know if you want to explore Tarun's projects, experience, or skills next.`,
      followUps: ["Show featured projects", "Contact Tarun"],
    });
  }

  if (/\b(bye+|goodbye|good bye|see you|see ya|cya|later|good night|take care)\b/.test(n) && tokens.length <= 6 && !/\btranslate\b/.test(n)) {
    push({
      module: "smalltalk_bye", priority: 90, score: 0.94,
      reply: `Bye${memory.userName ? `, ${memory.userName}` : ""}! Feel free to reach out to Tarun at **${kb.profile.email}** or on GitHub anytime.`,
      followUps: ["Contact Tarun"],
    });
  }

  if (/^(ok+|okay|k|kk|lol|haha+|hmm+|cool|nice|wow|great|awesome|amazing|interesting|yes|yeah|yep|yup|no|nope|nah|sure|alright|got it|good bot|you are (awesome|great|cool|amazing|smart|good))\b/.test(n) && tokens.length <= 5) {
    push({
      module: "smalltalk_ack", priority: 80, score: 0.86,
      reply: `Glad to help${memory.userName ? `, ${memory.userName}` : ""}! What would you like to know about **Tarun** next? You can ask about his projects, experience, skills, or type **/help** for all options.`,
      followUps: kb.suggestedPrompts.slice(0, 4),
    });
  }

  if (/\b(joke|jokes|make me laugh|something funny)\b/.test(n)) {
    push({
      module: "smalltalk_joke", priority: 85, score: 0.92,
      reply: `Why did the ML engineer break up with the dataset? Too many outliers. 😄\n\nI'm better at facts than jokes, though: ask me about **Tarun's** projects, experience, or skills, or try **/random** for a real engineering fact.`,
      followUps: ["Tell me a fun fact", "Show featured projects"],
    });
  }

  if (/\b(what is (his|your) (full )?name|his full name|tarun full name|what is tarun full name)\b/.test(n)) {
    push({
      module: "bio_name", priority: 90, score: 0.97,
      reply: `His full name is **${kb.profile.name}** (GitHub handle: **${kb.profile.handle}**), Founder & CTO at Eminent AI Labs.`,
      followUps: ["Who is Tarun Mahajan?", "How can I contact Tarun?"],
    });
  }

  const aboutThisBot =
    /\b(are you|r you|this (chat|chatbot|bot|assistant|thing|site|website)|the (chatbot|bot|assistant)|for this (chatbot|bot|site)|replies instantly|api key|api keys)\b/.test(n) &&
    /\b(llm|llms|chatgpt|gpt|openai|model|ai|api key|api keys|work|works|powered|instantly|built|run|running)\b/.test(n) &&
    !/\b(this site|this website|this page)\b.*\b(built|made|stack)\b/.test(n);
  if (aboutThisBot) {
    const qaBot = kb.customQA.find((q) => q.id === "how-bot-works");
    if (qaBot) {
      push({ module: "custom_qa:how-bot-works", priority: 98, score: 0.99, reply: qaBot.answer, followUps: qaBot.followUps, memoryPatch: { activeTopic: qaBot.topic } });
    }
  }

  // -------------------------------------------------------------
  // 4. Custom Q&A module (curated questions + keywords)
  // -------------------------------------------------------------
  const nTokCount = ctx.tokens.length;
  for (const qa of preparedQA(kb)) {
    let score = 0;
    for (const { nq, re, qTokens } of qa.prepared) {
      if (n === nq) {
        score = Math.max(score, 1.0);
        continue;
      }
      if (nq.length > 3 && re.test(n)) {
        score = Math.max(score, 0.94);
        continue;
      }
      if (nTokCount >= 2 && n.length >= nq.length * 0.6 && nq.includes(n)) {
        score = Math.max(score, 0.9);
        continue;
      }
      if (qTokens.length > 0 && ctx.meaningful.length > 0) {
        const common = qTokens.filter((t) => ctx.meaningful.includes(t));
        const ratio = common.length / qTokens.length;
        const queryCoverage = common.length / ctx.meaningful.length;
        if (ratio >= 0.8 && (common.length >= 2 || (qTokens.length === 1 && queryCoverage >= 0.99))) {
          score = Math.max(score, 0.92);
        } else if (ratio >= 0.66 && common.length >= 2) {
          score = Math.max(score, 0.8);
        }
      }
    }
    const kwHits = countKeywordHits(ctx, qa.keywords);
    if (kwHits > 0) score = Math.max(score, Math.min(0.96, 0.6 + kwHits * 0.18));
    if (qa.keywords.filter((k) => hasTerm(ctx, k.toLowerCase())).length >= 3) score = Math.max(score, 0.99); // 3+ distinct curated keywords: very specific

    if (score >= 0.65) {
      push({
        module: `custom_qa:${qa.id}`,
        priority: 87,
        score,
        reply: qa.answer,
        followUps: qa.followUps,
        memoryPatch: { activeTopic: qa.topic },
      });
    }
  }

  // -------------------------------------------------------------
  // 5. Specific project & follow-up module
  // -------------------------------------------------------------
  const asksTechOf = /\b(tech|stack|built with|written in|framework|frameworks|made with|technologies|what (language|languages)|which (language|languages)|does it use|did (he|you) use)\b/.test(n);
  if (topProject) {
    const strongOnes = scoredProjects.filter((x) => x.score >= topProject.score - 0.02);
    const named = scoredProjects.filter((x) => x.score >= 0.88);
    if (named.length >= 2 && /\b(and|&|plus|also|both)\b/.test(n)) {
      const pair = named.slice(0, 2).map((x) => x.proj);
      push({
        module: "project_detail",
        priority: 95,
        score: topProject.score,
        reply: pair.map(projectDetailReply).join("\n\n---\n\n"),
        cards: [{ type: "projects", items: pair }],
        followUps: pair.map((p) => `What tech stack does ${p.name} use?`),
        memoryPatch: { activeTopic: "projects", activeEntity: { type: "project", id: pair[1].id, label: pair[1].name } },
      });
    } else if (strongOnes.length === 1 || topProject.score >= 0.93) {
      const p = topProject.proj;
      const reply = asksTechOf
        ? `**${p.name}** uses: ${p.tech.join(", ")}.\n\n${p.summary}${p.repoUrl ? `\n\n**GitHub:** ${p.repoUrl}` : ""}`
        : projectDetailReply(p);
      push({
        module: "project_detail",
        priority: 95,
        score: topProject.score,
        reply,
        cards: [{ type: "projects", items: [p] }],
        followUps: [`What tech stack does ${p.name} use?`, "Show all featured projects", "What is Tarun's work experience?"],
        memoryPatch: { activeTopic: "projects", activeEntity: { type: "project", id: p.id, label: p.name } },
      });
    } else {
      const list = strongOnes.slice(0, 4).map((x) => x.proj);
      push({
        module: "projects_match",
        priority: 85,
        score: topProject.score,
        reply: `Here are the projects matching your query:\n${list.map(projectLine).join("\n")}`,
        cards: [{ type: "projects", items: list }],
        followUps: list.map((p) => `Tell me about ${p.name}`),
        memoryPatch: { activeTopic: "projects" },
      });
    }
  } else if (activeProject && tokens.length <= 10 &&
    /\b(it|its|that|this|them|more|details|link|url|tech|stack|github|repo|repository|tell me more|what else|which|built|language|demo|source)\b/.test(n)) {
    const asksLink = /\b(link|url|github|repo|repository|where|source|code|demo)\b/.test(n);
    let reply = `More on **${activeProject.name}**: ${activeProject.summary} ${activeProject.details.join(" ")}`;
    let score = 0.9;
    if (asksTechOf) {
      reply = `**${activeProject.name}** uses: ${activeProject.tech.join(", ")}.`;
      score = 0.95;
    } else if (asksLink) {
      reply = activeProject.repoUrl
        ? `You can check out **${activeProject.name}** on GitHub: ${activeProject.repoUrl}`
        : activeProject.demoUrl
          ? `**${activeProject.name}** website: ${activeProject.demoUrl}`
          : `**${activeProject.name}** doesn't have a public repository listed. Browse Tarun's repos at ${kb.profile.github}.`;
      score = 0.995;
    }
    push({
      module: "project_followup",
      priority: 88,
      score,
      reply,
      cards: [{ type: "projects", items: [activeProject] }],
      followUps: ["Show all featured projects", "What are Tarun's skills?"],
    });
  }

  // -------------------------------------------------------------
  // 6. Projects overview (featured / recent / by year / category / tech)
  // -------------------------------------------------------------
  {
    const mentionsProjects = /\bprojects?\b|\bportfolio\b|\bapps\b|\brepositor(y|ies)\b/.test(n);
    const isGeneralProjectsDirect =
      /^(\/projects|projects|featured projects|recent projects|latest projects|2026 projects|what have you built|what did you build|show projects|list projects|portfolio)\b/.test(n) ||
      /\b(show (me )?all projects|list all projects|browse projects|what are (your|his) projects|tell me about (your|his) projects|all projects|open source repositories|public repositories|github repos|show (me )?(his|your) (work|projects)|side projects|personal projects|hobby projects|best projects?|top projects?|notable projects?|favou?rite projects?|what (has|have) (he|you) (built|made|created)|what did (he|you) (build|make|create)|projects? (have|has|did) (you|he) (built|build|made|make|created|done)|his projects|your projects|latest project|newest project|most recent project|recent work)\b/.test(n);
    const mentionsCompany = /\b(molecular|infomize|hubbroker|geeky bee|geeky|hupp)\b/.test(n);
    const hits = mentionsCompany ? 0 : countKeywordHits(ctx, [...(syn.projects ?? []), "featured", "recent", "latest"]);

    const CATEGORY_RULES: Array<[RegExp, ProjectEntry["category"][], string]> = [
      [/\b(hardware|iot|electronics|robotics|embedded|diy)\b/, ["Hardware & IoT"], "hardware & IoT"],
      [/\b(computer vision|cv|vision|image)\b/, ["Computer Vision"], "computer vision"],
      [/\b(ai|agents?|genai|llm|machine learning|nlp|deep learning)\b/, ["AI & Agents", "Computer Vision"], "AI & ML"],
      [/\b(web|mobile|android|pwa)\b/, ["Web & Mobile"], "web & mobile"],
      [/\b(systems?|tools?|utilit(y|ies)|desktop)\b/, ["Systems & Tools"], "systems & tools"],
    ];
    const yearMatch = n.match(/\b(201[4-9]|202[0-9])\b/);
    let items: ProjectEntry[] | undefined;
    let intro = "";
    let filtered = false;

    if (mentionsProjects) {
      const cat = CATEGORY_RULES.find(([re]) => re.test(n));
      if (cat) {
        items = kb.projects.filter((p) => cat[1].includes(p.category) && p.id !== "eminent-ai-labs-venture");
        intro = `Here are Tarun's **${cat[2]} projects**:`;
        filtered = true;
      } else if (yearMatch && !/\b(2025|2026)\b.*\b(2025|2026)\b/.test(n) && !/\brecent|latest\b/.test(n)) {
        items = kb.projects.filter((p) => p.year.includes(yearMatch[1]) || rangeIncludes(p.year, +yearMatch[1]));
        intro = items.length ? `Here are Tarun's projects from **${yearMatch[1]}**:` : "";
        filtered = items.length > 0;
      } else {
        const techProfile = TECH_PROFILES.flatMap((tp) => tp.names).filter((nm) => nm.length > 2 && hasTerm(ctx, nm));
        if (techProfile.length) {
          const byTech = kb.projects.filter((p) => p.tech.some((t) => techProfile.some((nm) => t.toLowerCase() === nm || t.toLowerCase().includes(nm))));
          if (byTech.length) {
            items = byTech;
            intro = `Here are Tarun's projects using **${techProfile[0]}**:`;
            filtered = true;
          }
        }
      }
    }

    if (filtered || ((hits > 0 || (isGeneralProjectsDirect && !mentionsCompany)) && !(topProject && topProject.score >= 0.88))) {
      const wantsRecent = /\b(2026|2025|recent|latest|newest|new)\b/.test(n);
      if (!items) {
        items = wantsRecent
          ? kb.projects.filter((p) => /2025|2026/.test(p.year))
          : kb.projects.filter((p) => p.featured && p.id !== "eminent-ai-labs-venture");
        intro = wantsRecent ? `Here are Tarun's recent **2025–2026 projects** (newest first):` : `Here are Tarun's **featured projects**:`;
      }
      const list = items.length > 0 ? items : kb.projects.slice(0, 5);
      const strong = filtered || isGeneralProjectsDirect;
      push({
        module: "projects_overview",
        priority: strong ? 91 : 76,
        score: strong ? (topProject && topProject.score >= 0.93 ? 0.9 : 0.97) : Math.min(0.9, 0.65 + hits * 0.12),
        reply: `${intro}\n${list.slice(0, 8).map(projectLine).join("\n")}\n\nExplore all ${repoCount(kb)} public repositories on GitHub: **${kb.profile.github}**!`,
        cards: [{ type: "projects", items: list }],
        followUps: list.slice(0, 3).map((p) => `Tell me about ${p.name}`).concat("What is your work experience?"),
        memoryPatch: { activeTopic: "projects" },
      });
    }
  }

  // -------------------------------------------------------------
  // 7. Work experience & career history
  // -------------------------------------------------------------
  {
    const byId = (id: string) => kb.experience.find((e) => e.id === id);
    const hits = countKeywordHits(ctx, [...(syn.experience ?? []), "work", "job", "career", "history", "company", "companies", "employer", "employers"]);
    let specific: ExperienceEntry | undefined;
    let note = "";
    if (hasTerm(ctx, "molecular")) specific = byId("molecular-connections");
    else if (hasTerm(ctx, "infomize") || hasTerm(ctx, "hubbroker")) specific = byId("infomize-hubbroker");
    else if (hasTerm(ctx, "geeky bee") || hasTerm(ctx, "geeky")) specific = byId("geeky-bee-ai");
    else if (hasTerm(ctx, "hupp")) specific = byId("hupp-technologies");
    else if (/\b(career (path|journey|progression|timeline|so far)|roles in order|all (his|your) (jobs|roles|companies))\b/.test(n)) specific = undefined;
    else if (/\b(first (job|company|employer|role|position)|start(ed)? (his|your) career|career start|earliest (job|role))\b/.test(n)) {
      specific = byId("hupp-technologies");
      note = "Tarun's **first professional role** was at HUPP Technologies (2017). ";
    } else if (/\b(internship|intern)\b/.test(n)) {
      specific = byId("hupp-technologies");
      note = "No internship is listed in Tarun's knowledge base. His **first professional role** was a full-time position at HUPP Technologies (2017): ";
    } else if (/\b(javascript|full stack|angular) developer\b/.test(n)) {
      specific = byId("hupp-technologies");
    } else if (/\b(most recent|latest|current|present) (job|role|company|employer|position)\b/.test(n)) {
      specific = byId("eminent-ai-labs");
    } else if (hasTerm(ctx, "eminent") && /\b(work|worked|experience|role|career|position)\b/.test(n)) {
      specific = byId("eminent-ai-labs");
    }

    const cityMatch = n.match(/\b(?:work(?:ed)?|job|jobs|companies|employers?) (?:\w+ ){0,3}in (bengaluru|ahmedabad)\b/);

    if (specific) {
      const hText = specific.highlights.map((h) => `• ${h}`).join("\n");
      push({
        module: "experience_company",
        priority: 91,
        score: 0.96,
        reply: `${note}At **${specific.company}** (${specific.period}, ${specific.location}), Tarun worked as **${specific.role}**:\n\n${specific.summary}\n\n**Key Highlights:**\n${hText}\n\n**Tech Stack:** ${specific.tech.join(", ")}`,
        cards: [{ type: "experience", items: [specific] }],
        followUps: ["What tech did he use there?", "Show featured projects", "Download CV"],
        memoryPatch: { activeTopic: "experience", activeEntity: { type: "experience", id: specific.id, label: specific.company } },
      });
    } else if (cityMatch) {
      const city = cityMatch[1];
      const list = kb.experience.filter((e) => e.location.toLowerCase().includes(city));
      push({
        module: "experience_city",
        priority: 91,
        score: 0.96,
        reply: `Tarun's roles in **${city.charAt(0).toUpperCase() + city.slice(1)}**:\n${list.map((e) => `• **${e.company}**: ${e.role} (${e.period}). ${e.summary}`).join("\n")}`,
        cards: [{ type: "experience", items: list }],
        followUps: list.slice(0, 2).map((e) => `What did he do at ${e.company}?`),
        memoryPatch: { activeTopic: "experience" },
      });
    } else if (memory.activeEntity?.type === "experience" && tokens.length <= 10 &&
      /\b(there|that company|that role|it|tech|stack|how long|when|duration|period|tools|team|more)\b/.test(n)) {
      const e = byId(memory.activeEntity.id);
      if (e) {
        let reply = `More on **${e.company}**: ${e.highlights.join(" ")}`;
        if (/\b(tech|stack|tools|technologies|use|used)\b/.test(n)) reply = `At **${e.company}**, Tarun used: ${e.tech.join(", ")}.`;
        else if (/\b(how long|when|duration|period|dates|years)\b/.test(n)) reply = `Tarun was at **${e.company}** from **${e.period}** as ${e.role} (${e.location}).`;
        push({ module: "experience_followup", priority: 90, score: 0.95, reply, cards: [{ type: "experience", items: [e] }], followUps: ["What is his work experience?", "What skills does Tarun have?"] });
      }
    } else if (hits > 0 || /\b(career (path|journey|progression|timeline)|work experience|career history|where (have you|has he|did he) worked?|companies worked|employment history|previous employers|past employers|employers|work history|professional experience)\b|^\/experience$/.test(n)) {
      const strongDirect = /\b(career (path|journey|progression|timeline)|work experience|career history|where (have you|has he|did he) worked?|employment history|previous employers|past employers|employers|work history|professional experience)\b|^\/experience$/.test(n);
      const lines = kb.experience.map((e, i) => `${i + 1}. **${e.company}** (${e.role}, ${e.period})\n   ${e.summary}`).join("\n");
      push({
        module: "experience",
        priority: 78,
        score: strongDirect ? 0.95 : Math.min(0.9, 0.65 + hits * 0.12),
        reply: `Tarun has **6+ years** of hands-on professional experience across AI/ML engineering, computer vision, and systems architecture:\n\n${lines}`,
        cards: [{ type: "experience", items: kb.experience }],
        followUps: ["What did you do at Molecular Connections?", "What did you do at Infomize / HubBroker?", "What skills do you have?", "Download resume PDF"],
        memoryPatch: { activeTopic: "experience" },
      });
    }
  }

  // -------------------------------------------------------------
  // 8. Skills: specific tech, unlisted tech (honesty), broad summary
  // -------------------------------------------------------------
  {
    const unlisted = UNLISTED_TECH.filter((u) => u.names.some((nm) => hasTerm(ctx, nm)));
    const matched = TECH_PROFILES
      .map((tp) => ({ tp, len: Math.max(0, ...tp.names.filter((nm) => hasTerm(ctx, nm)).map((nm) => nm.length)) }))
      .filter((x) => x.len > 0)
      .sort((a, b) => b.len - a.len);
    // Drop profiles whose matched name is contained in a longer matched name (e.g. "react" inside "react native").
    const chosen: TechProfile[] = [];
    for (const m of matched) {
      const names = m.tp.names.filter((nm) => hasTerm(ctx, nm));
      const shadowed = chosen.some((c) => c.names.some((cn) => hasTerm(ctx, cn) && names.every((nm) => cn !== nm && cn.includes(nm))));
      if (!shadowed && chosen.length < 3) chosen.push(m.tp);
    }

    const asksSpoken = /\b(speak|spoken|mother tongue)\b/.test(n);
    const asksProgLangs = !asksSpoken && /\b((programming|coding) languages?|languages? (does )?(he|tarun|you) (know|knows|code|use|uses|program|write)|which languages|what languages|languages he knows)\b/.test(n);
    const asksProficiency = /\b(proficiency|proficient|skill levels?|rate (his|your) skills|skill ratings?)\b/.test(n);
    const isAskingBroadSkills = asksProficiency || /\b(skills|skill|tech stack|technologies|tools|frameworks|what (does he|do you) know|expertise|what skills|technical skills|\/skills|skillset|skill set)\b/.test(n);

    if (unlisted.length > 0) {
      const u = unlisted[0];
      const hitName = u.names.find((nm) => hasTerm(ctx, nm)) ?? u.names[0];
      const label = u.label.startsWith("that ") ? (TECH_DISPLAY[hitName] ?? hitName.replace(/\b[a-z]/g, (c) => c.toUpperCase())) : u.label;
      const listedPart = chosen.length ? `\n\nWhat **is** listed: ${chosen[0].response.replace(/^Yes[!.]\s*/, "")}` : "";
      push({
        module: "skills_unlisted",
        priority: 91,
        score: 0.97,
        reply: `**${label}** is not listed in Tarun's knowledge base, so I can't confirm hands-on experience with it. The closest listed experience is ${u.closest}. For specifics, ask Tarun directly at **${kb.profile.email}**.${listedPart}`,
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Show all technical skills", "Can I hire Tarun?"],
        memoryPatch: { activeTopic: "skills" },
      });
    } else if (asksProgLangs) {
      push({
        module: "skills_languages", priority: 90, score: 0.96,
        reply: `Tarun's programming languages: **Python** (primary, 6+ years), **SQL**, **JavaScript**, **TypeScript**, **Java** and **C++**.`,
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Do you know Python?", "Show all technical skills"],
        memoryPatch: { activeTopic: "skills" },
      });
    } else if (chosen.length > 0 && !asksProficiency) {
      const skillCue = /\b(know|knows|experience|experienced|use|uses|used|using|worked|work with|familiar|skill|skills|good at|proficient|expertise|expert|tell me about|has he|have you|does he|do you|can he|can you)\b/.test(n) || ctx.meaningful.length <= 2;
      const howQuestion = /^(how|why) (do|does|did|would|is|are|can)\b/.test(n);
      push({
        module: `skills_tech_${chosen[0].names[0].replace(/[^a-z0-9]/g, "_")}`,
        priority: 90,
        score: howQuestion ? 0.86 : skillCue ? 0.95 : 0.9,
        reply: chosen.map((c) => c.response).join("\n\n"),
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Show all technical skills", "Show featured projects", "What is your work experience?"],
        memoryPatch: { activeTopic: "skills" },
      });
    } else if (isAskingBroadSkills || countKeywordHits(ctx, syn.skills ?? []) > 0) {
      const lines = kb.skills
        .map((s) => `• **${s.category}**${asksProficiency && s.proficiency ? ` (${s.proficiency}%)` : ""}: ${s.items.join(", ")}`)
        .join("\n");
      push({
        module: "skills",
        priority: 77,
        score: isAskingBroadSkills ? 0.93 : 0.85,
        reply: `Tarun is a polyglot AI/ML engineer and full-stack systems builder with 6+ years of experience:\n\n${lines}${asksProficiency ? "\n\n*Percentages are Tarun's self-assessed proficiency per area.*" : ""}`,
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Show AI & Agent projects", "What is his work experience?", "Tell me about Databricks"],
        memoryPatch: { activeTopic: "skills" },
      });
    }
  }

  // -------------------------------------------------------------
  // 9. Education
  // -------------------------------------------------------------
  {
    const eduKeywords = [...(syn.education ?? []), "education", "study", "studied", "college", "university", "degree", "gtu", "cgpa", "gpa", "grade", "graduation", "graduate", "school", "academics", "bachelor", "masters", "master", "phd", "doctorate", "marks", "percentage", "qualification", "qualifications"];
    const hits = countKeywordHits(ctx, eduKeywords);
    const direct = /\b(education|where did (you|he) study|which college|which university|what degree|cgpa|gpa|when did (you|he) graduate|is he an? (engineer|graduate)|engineering degree|\/education)\b/.test(n);
    if (hits > 0 || direct) {
      const ed = kb.education[0];
      const higher = /\b(masters?|phd|doctorate|post ?graduat\w*|mba|m\.?tech|ms)\b/.test(n)
        ? `\n\nNo Master's or PhD is listed; his highest listed qualification is the B.E., complemented by Andrew Ng's Deep Learning Specialization and Stanford ML certification.`
        : "";
      push({
        module: "education",
        priority: 88,
        score: direct ? 0.96 : Math.min(0.96, 0.7 + hits * 0.12),
        reply: `Tarun completed his **${ed.degree}** at **${ed.institution}** (${ed.period}, ${ed.location}) with **${ed.score ?? "strong academic standing"}**.\n\nHe actively participated in tech and robotics events by the GTU Innovation Council and CIC3.${higher}`,
        cards: [{ type: "education", items: kb.education }],
        followUps: ["Show certifications & awards", "What is his work experience?", "What skills does he have?"],
        memoryPatch: { activeTopic: "education" },
      });
    }
  }

  // -------------------------------------------------------------
  // 10. Certifications & honours
  // -------------------------------------------------------------
  {
    const certKeywords = [...(syn.certifications ?? []), "certification", "certifications", "cert", "certs", "certificate", "certificates", "certified", "coursera", "stanford", "award", "awards", "andrew ng", "deeplearning.ai", "honors", "honours", "achievement", "achievements", "accomplishments", "courses", "course", "mooc"];
    const hits = countKeywordHits(ctx, certKeywords);
    if (hits > 0 || /\b(certifications|certificates|andrew ng|stanford cert|deep learning specialization|what awards|\/certs)\b/.test(n)) {
      const lines = kb.certifications.map((c, i) => `${i + 1}. **${c.title}**: ${c.issuer} (${c.period})`).join("\n");
      push({
        module: "certifications",
        priority: 86,
        score: /\b(cert|certs|certificate|certificates|certification|certifications|certified|specialization|course|courses)\b/.test(n) ? 0.985 : Math.min(0.96, 0.7 + hits * 0.12),
        reply: `Tarun holds multiple certifications and competitive honors:\n\n${lines}`.replace("Coursera (deeplearning.ai) — Andrew Ng", "Coursera (deeplearning.ai) by **Andrew Ng**").replace("Stanford Online — Andrew Ng", "Stanford Online by **Andrew Ng**"),
        cards: [{ type: "certifications", items: kb.certifications }],
        followUps: ["What skills does Tarun have?", "Show featured projects", "What is his education?"],
        memoryPatch: { activeTopic: "certifications" },
      });
    }
  }

  // -------------------------------------------------------------
  // 11. Bio / who is Tarun
  // -------------------------------------------------------------
  {
    const asksBioDirect =
      /\b(who is (tarun|he|this guy|this person|mahajan)|who are you|tell me about (yourself|tarun( mahajan)?|him)$|about (tarun( mahajan)?|him)$|introduce (yourself|tarun|him)|introduction|quick intro|intro|elevator pitch|describe (tarun|him|yourself)|summar(y|ize|ise) (of )?(his|your|tarun)? ?profile|profile summary|what is (your|his) background|background|\bbio\b|overview of (tarun|him)|\/about)\b/.test(n) ||
      /^(tarun|tarun mahajan|mahajan|who)$/.test(n);
    const hits = countKeywordHits(ctx, ["introduce", "introduction", "background", "summary", "profile", "bio", "yourself", "intro"]);
    if (asksBioDirect || hits > 0) {
      push({
        module: "bio",
        priority: 84,
        score: asksBioDirect ? 0.93 : Math.min(0.88, 0.7 + hits * 0.1),
        reply: `I'm the Knowledge Base assistant for **${kb.profile.name}**, Founder & CTO at **Eminent AI Labs Private Limited** and an AI/ML Consultant, Data Scientist & Machine Learning Engineer with **6+ years** of hands-on experience.\n\nHe specializes in building and deploying end-to-end production solutions across **Generative AI & RAG, NLP, Computer Vision, Demand Forecasting, Semantic Search, and Cloud MLOps** on Databricks, Azure, and AWS, and builds side projects from AI music tools (SplitTrack AI) to remote desktop software and 3D printers.\n\n**Tagline:** "${kb.profile.tagline}"`,
        followUps: ["Tell me about Eminent AI Labs", "Show me his 2025–2026 projects", "What is his work experience?", "What tech stack & skills does he have?"],
        memoryPatch: { activeTopic: "bio" },
      });
    }
  }

  return candidates;
}

function rangeIncludes(period: string, year: number): boolean {
  const m = period.match(/(\d{4})\s*[–-]\s*(\d{4})/);
  return !!m && year >= +m[1] && year <= +m[2];
}

const SLASH_ALIASES: Record<string, string> = {
  "/skills": "what skills do you have",
  "/experience": "what is your work experience",
  "/education": "what is your education",
  "/about": "who is tarun",
  "/certs": "what certifications do you have",
  "/certifications": "what certifications do you have",
  "/hire": "can i hire tarun",
  "/resume": "download resume",
  "/cv": "download resume",
};

function sanitizeEcho(raw: string): string {
  const s = raw.replace(/[<>`*_[\]{}]/g, "").replace(/\s+/g, " ").trim();
  return s.length > 60 ? `${s.slice(0, 57)}...` : s;
}

// =====================================================================
// 5. Arbiter
// =====================================================================

const KEEPS_ENTITY = /^(project_followup|experience_followup|smalltalk|memory|greetings|introduce_name|random_fact|help)/;

export function runBotTurn(rawInput: string, memory: BotMemory, kb: TarunKnowledgeBase): BotTurnResult {
  const trimmed = rawInput.trim();
  const aliased = SLASH_ALIASES[trimmed.toLowerCase()] ?? trimmed;
  const n = normalizeText(aliased, kb);
  const tokens = tokenize(n);
  const ctx: Ctx = {
    raw: aliased.slice(0, MAX_INPUT),
    n,
    tokens,
    tokenSet: new Set(tokens),
    stems: new Set(tokens.map(stem)),
    meaningful: tokens.filter((t) => !STOP_WORDS.has(t)).map(stem),
  };

  const introducedName = observe(ctx, memory);

  const candidates = runModules(ctx, memory, kb, introducedName).sort((a, b) => {
    if (Math.abs(b.score - a.score) > 0.03 + 1e-9) return b.score - a.score;
    return b.priority - a.priority;
  });

  if (candidates.length > 0) {
    let winner = candidates[0];
    const family = (m: string) => (m.startsWith("custom_qa:") ? m : m.split("_")[0]);
    const second = candidates.find((c) => family(c.module) !== family(winner.module));
    if (
      second && second.score >= 0.9 && /\b(and|also|plus)\b|[,;?]\s*\S/.test(ctx.raw.trim().replace(/[?!.\s]+$/, "")) &&
      !/^(bio|smalltalk|greetings|help|introduce|memory|random)/.test(second.module) &&
      !/^(smalltalk|greetings|help|introduce|memory|random)/.test(winner.module) &&
      !(winner.module === "contact_general" && second.module.startsWith("contact")) &&
      !second.reply.includes(winner.reply.slice(0, 40)) && !winner.reply.includes(second.reply.slice(0, 40))
    ) {
      winner = {
        ...winner,
        module: `${winner.module}+${second.module}`,
        reply: `${winner.reply}\n\n---\n\n${second.reply}`,
        cards: [...(winner.cards ?? []), ...(second.cards ?? [])].slice(0, 2),
      };
    }
    const patch = winner.memoryPatch ?? {};
    if ("activeTopic" in patch) memory.activeTopic = patch.activeTopic;
    if ("lastFact" in patch) memory.lastFact = patch.lastFact;
    if ("activeEntity" in patch) {
      memory.activeEntity = patch.activeEntity;
    } else if (!KEEPS_ENTITY.test(winner.module)) {
      // A new topic won: drop the old entity so pronouns don't attach to it.
      memory.activeEntity = undefined;
    }
    memory.turns.push({ user: rawInput, bot: winner.reply, module: winner.module });
    return {
      reply: winner.reply,
      module: winner.module,
      score: winner.score,
      cards: winner.cards,
      followUps: winner.followUps,
      candidates: candidates.map((c) => ({ module: c.module, priority: c.priority, score: Number(c.score.toFixed(2)) })),
    };
  }

  const echo = sanitizeEcho(rawInput);
  const fallbackReply = echo
    ? `I don't have an answer for "${echo}" in Tarun's knowledge base (I run 100% locally, without an LLM, so I only answer from what's in it). Try asking about Tarun's **projects** (SplitTrack AI, PyBot, RDP-Link), **work experience** (Eminent AI Labs, Molecular Connections), **skills**, **education**, or **how to contact him**. Type **/help** to see everything.`
    : `Ask me anything about **Tarun Mahajan**: his projects, work experience, skills, education, or how to reach him. Type **/help** to see everything.`;
  memory.turns.push({ user: rawInput, bot: fallbackReply, module: "fallback" });
  return { reply: fallbackReply, module: "fallback", score: 0, followUps: kb.suggestedPrompts.slice(0, 4), candidates: [] };
}
