import type {
  CertificationEntry,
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

const CHAT_SPEAK: Record<string, string> = {
  "what's": "what is",
  "whats": "what is",
  "who's": "who is",
  "whos": "who is",
  "he's": "he is",
  "hes": "he is",
  "i'm": "i am",
  "im": "i am",
  "ur": "your",
  "u": "you",
  "abt": "about",
  "exp": "experience",
  "experiance": "experience",
  "proj": "project",
  "projs": "projects",
  "projets": "projects",
  "projct": "project",
  "edu": "education",
  "eduation": "education",
  "pls": "please",
  "plz": "please",
  "thx": "thanks",
  "ty": "thank you",
  "repo": "repository",
  "repos": "repositories",
  "dl": "deep learning",
  "pytoch": "pytorch",
  "pytrch": "pytorch",
  "databrcks": "databricks",
  "databrick": "databricks",
  "eminet": "eminent",
  "forecsting": "forecasting",
  "forecsts": "forecasting",
  "certifcate": "certificate",
  "certifcates": "certificates",
  "resme": "resume",
  "resum": "resume",
  "contct": "contact",
  "conatct": "contact",
  "tel": "tell",
  "skils": "skills",
  "skil": "skill",
  "technolgy": "technology",
  "technolgies": "technologies",
  "docment": "document",
  "pharma": "pharmaceutical",
};

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "of", "to", "in", "for", "on", "with", "at", "by",
  "from", "is", "am", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "what", "which", "who", "whom", "where", "when", "why", "how",
  "you", "your", "me", "my", "i", "he", "she", "it", "we", "they", "this", "that", "these", "those"
]);

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  if (Math.abs(a.length - b.length) > 2) return 99;

  const row: number[] = [];
  for (let i = 0; i <= b.length; i++) row[i] = i;

  for (let i = 1; i <= a.length; i++) {
    let prev = i;
    for (let j = 1; j <= b.length; j++) {
      let val: number;
      if (a[i - 1] === b[j - 1]) {
        val = row[j - 1];
      } else {
        val = Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      }
      row[j - 1] = prev;
      prev = val;
    }
    row[b.length] = prev;
  }
  return row[b.length];
}

export function fuzzyMatchToken(token: string, target: string): boolean {
  if (token === target) return true;
  if (target.length <= 4) return false;
  const dist = levenshtein(token, target);
  return dist <= 1 || (target.length >= 7 && dist <= 2);
}

export function normalizeText(raw: string): string {
  const lower = raw.toLowerCase().trim();
  const cleaned = lower
    .replace(/['’]/g, "'")
    .replace(/[^a-z0-9\s'._+-/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned
    .split(" ")
    .map((tok) => CHAT_SPEAK[tok] ?? tok)
    .join(" ");
}

export function tokenize(normalized: string): string[] {
  return normalized
    .split(/[^a-z0-9.+_-]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function countKeywordHits(normalized: string, tokens: string[], keywords: string[]): number {
  let hits = 0;
  for (const kw of keywords) {
    const k = kw.toLowerCase().trim();
    if (!k) continue;
    if (k.includes(" ")) {
      if (normalized.includes(k)) hits += 2;
    } else {
      if (tokens.includes(k)) {
        hits += 1;
      } else {
        // Direct regex or fuzzy match
        const regex = new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        if (regex.test(normalized)) {
          hits += 1;
        } else if (tokens.some((t) => fuzzyMatchToken(t, k))) {
          hits += 1;
        }
      }
    }
  }
  return hits;
}

function hasFollowUpPronoun(normalized: string): boolean {
  return /\b(it|that|this|them|more|details|link|url|tech|stack|github|repo|repository|tell me more|what else)\b/.test(
    normalized
  );
}

/**
 * Phase 1: Observe — updates memory (e.g., user's name) without replying.
 */
function observe(raw: string, normalized: string, memory: BotMemory): void {
  const nameMatch = raw.match(
    /(?:^|\b)(?:my name is|i am|i'm|call me)\s+([A-Z]?[a-z]{2,20})\b/i
  );
  if (nameMatch && !["asking", "looking", "curious", "trying", "here", "tarun"].includes(nameMatch[1].toLowerCase())) {
    const candidateName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
    memory.userName = candidateName;
  }

  if (normalized.includes("reset") || normalized.includes("clear memory") || normalized === "/reset") {
    memory.activeEntity = undefined;
    memory.activeTopic = undefined;
  }
}

/**
 * Phase 2: Candidate modules propose replies.
 */
function runModules(
  normalized: string,
  tokens: string[],
  memory: BotMemory,
  kb: TarunKnowledgeBase
): BotCandidate[] {
  const candidates: BotCandidate[] = [];
  const syn = kb.synonyms ?? {};
  const meaningfulTokens = tokens.filter((t) => !STOP_WORDS.has(t));

  // -------------------------------------------------------------
  // 0. Slash Commands & Quick Discovery Helpers
  // -------------------------------------------------------------
  if (/^(\/help|help|\/menu|what can i ask|what can you do)\b/.test(normalized)) {
    candidates.push({
      module: "help",
      priority: 99,
      score: 1.0,
      reply: `I'm **PyBot**, Tarun Mahajan's Knowledge Base assistant! Everything runs **100% locally in your browser** with zero LLMs.\n\nHere are the areas you can explore:\n• **💼 Experience**: Eminent AI Labs, Molecular Connections, Infomize – HubBroker, Geeky Bee, HUPP\n• **🚀 Projects**: PyBot, RDP-Link, Splandesk Canvas, Orbit Habit Tracker, Voice-Bot-App, 3D Printer\n• **⚡ Skills**: Generative AI & RAG, Databricks, PyTorch, PySpark, MLOps, Computer Vision, FastAPI\n• **🎓 Academics**: GTU B.E. (CGPA 7.8), Andrew Ng Deep Learning Specialization, Stanford ML\n• **📬 Contact**: Email, Phone, Location, LinkedIn, GitHub, and Resume PDF download\n• **💡 Deep Dives**: RAG evaluation, Databricks MLOps, PDF 3.0, Compound Image Analysis, PyBot vs LLM`,
      followUps: [
        "Who is Tarun Mahajan?",
        "Tell me about Eminent AI Labs",
        "Show featured projects",
        "What is his work experience?",
      ],
    });
  }

  if (/^(\/random|random|tell me a fact|fun fact|random fact)\b/.test(normalized)) {
    const facts = [
      `Outside of production AI/ML, Tarun built a **3D printer and robotic arm** from scratch using Autodesk Fusion 360, RepRap, and Marlin firmware!`,
      `Tarun created a modern **macOS 2026 CUPS driver** to keep classic HP LaserJet 1020 printers printing on newer Apple Silicon and Intel macOS systems!`,
      `Tarun was awarded **Top Performer in JAVA Technologies** by TOPS Inc. and built a fully interactive 3D Rubik's Cube game in JavaFX!`,
      `Tarun developed an Android app for **real-time exercise posture correction** using MobileNet V2-CPM via TensorFlow Lite with live audio spoken guidance!`,
      `Tarun has **48+ public repositories on GitHub** spanning AI agents, self-hosted remote desktop systems, and offline utility tools.`,
    ];
    const pickedFact = facts[Math.floor(Math.random() * facts.length)];
    candidates.push({
      module: "random_fact",
      priority: 95,
      score: 0.98,
      reply: `💡 **Engineering Fact:**\n\n${pickedFact}`,
      followUps: ["Tell me another fact", "Show featured projects", "Who is Tarun?"],
    });
  }

  // -------------------------------------------------------------
  // 1. Direct High-Precision Contact Handlers
  // -------------------------------------------------------------
  const asksPhone = /\b(phone|mobile|cell|call|whatsapp|contact number|telephone)\b/.test(normalized);
  const asksEmail = /\b(email|mail|e-mail|email address|gmail)\b/.test(normalized);
  const asksLocation = /\b(where (are you|do you|is tarun)|location|based in|city|live|living|country)\b/.test(normalized);
  const asksLinkedIn = /\b(linkedin|linked in)\b/.test(normalized);
  const asksGitHub = /\b(github|git hub|repo url|github profile|repositories)\b/.test(normalized) &&
    !/\b(pybot|rdp|splandesk|orbit|voice|hp|pdf|rubik|cv mini)\b/.test(normalized);
  const asksResume = /\b(cv|resume|pdf download|download cv|download resume|curriculum vitae)\b/.test(normalized) &&
    !/\b(computer vision|opencv|cv2|mini projects|cv projects)\b/.test(normalized);
  const asksWebsite = /\b(personal website|portfolio website|official website|site link)\b/.test(normalized);
  const asksContactGeneral = /\b(how can i contact|get in touch|reach tarun|contact details|contact tarun|how to contact|\/contact)\b/.test(normalized) ||
    normalized === "contact" || normalized === "/contact";

  if (asksPhone) {
    candidates.push({
      module: "contact_phone",
      priority: 96,
      score: 0.99,
      reply: `Tarun's contact phone number is **${kb.profile.phone}**. You can also reach him via email at **${kb.profile.email}** or connect on LinkedIn.`,
      cards: [{
        type: "contact",
        email: kb.profile.email,
        phone: kb.profile.phone,
        linkedin: kb.profile.linkedin,
        github: kb.profile.github,
        website: kb.profile.website,
        resumeUrl: kb.profile.resumeUrl,
        location: kb.profile.location,
      }],
      followUps: ["What is your email address?", "Where are you based?", "Download CV"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  if (asksEmail) {
    candidates.push({
      module: "contact_email",
      priority: 96,
      score: 0.99,
      reply: `Tarun's primary email address is **${kb.profile.email}**. He is open to AI/ML consulting, architecture leadership, and engineering collaborations.`,
      cards: [{
        type: "contact",
        email: kb.profile.email,
        phone: kb.profile.phone,
        linkedin: kb.profile.linkedin,
        github: kb.profile.github,
        website: kb.profile.website,
        resumeUrl: kb.profile.resumeUrl,
        location: kb.profile.location,
      }],
      followUps: ["What is your phone number?", "Where are you based?", "Can I hire Tarun?"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  if (asksLocation) {
    candidates.push({
      module: "contact_location",
      priority: 96,
      score: 0.99,
      reply: `Tarun is based in **${kb.profile.location}** (India - Bengaluru / Ahmedabad), and collaborates remotely with clients and engineering teams worldwide.`,
      cards: [{
        type: "contact",
        email: kb.profile.email,
        phone: kb.profile.phone,
        linkedin: kb.profile.linkedin,
        github: kb.profile.github,
        website: kb.profile.website,
        resumeUrl: kb.profile.resumeUrl,
        location: kb.profile.location,
      }],
      followUps: ["How can I contact Tarun?", "Can I hire Tarun?", "What is your work experience?"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  if (asksLinkedIn) {
    candidates.push({
      module: "contact_linkedin",
      priority: 96,
      score: 0.99,
      reply: `You can connect with Tarun on LinkedIn at: **${kb.profile.linkedin}** and follow Eminent AI Labs at **${kb.profile.companyLinkedin}**.`,
      followUps: ["What is your GitHub profile?", "What is your email address?", "Show work experience"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  if (asksGitHub) {
    candidates.push({
      module: "contact_github",
      priority: 96,
      score: 0.99,
      reply: `You can explore Tarun's GitHub profile and 48+ public repositories at: **${kb.profile.github}** (handle: **${kb.profile.handle}**).`,
      followUps: ["Show featured projects", "Tell me about PyBot", "Tell me about RDP-Link"],
      memoryPatch: { activeTopic: "projects" },
    });
  }

  if (asksResume) {
    candidates.push({
      module: "contact_resume",
      priority: 96,
      score: 0.99,
      reply: `You can download Tarun's complete 2026 CV / resume here: **[Download CV (PDF)](${kb.profile.resumeUrl})**.\n\n*${kb.profile.headline}*`,
      cards: [{
        type: "contact",
        email: kb.profile.email,
        phone: kb.profile.phone,
        linkedin: kb.profile.linkedin,
        github: kb.profile.github,
        website: kb.profile.website,
        resumeUrl: kb.profile.resumeUrl,
        location: kb.profile.location,
      }],
      followUps: ["What is your work experience?", "What skills do you have?", "Show featured projects"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  if (asksWebsite) {
    candidates.push({
      module: "contact_website",
      priority: 96,
      score: 0.99,
      reply: `Tarun's official profile website is: **${kb.profile.website}** and Eminent AI Labs is at **${kb.profile.companyWebsite}**.`,
      followUps: ["Tell me about Eminent AI Labs", "What projects have you built?", "Contact Tarun"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  if (asksContactGeneral) {
    candidates.push({
      module: "contact_general",
      priority: 95,
      score: 0.98,
      reply: `You can reach **${kb.profile.name}** at:\n• **Email:** ${kb.profile.email}\n• **Phone:** ${kb.profile.phone}\n• **Location:** ${kb.profile.location}\n• **LinkedIn:** ${kb.profile.linkedin}\n• **GitHub:** ${kb.profile.github}\n\n*${kb.profile.availability}*`,
      cards: [{
        type: "contact",
        email: kb.profile.email,
        phone: kb.profile.phone,
        linkedin: kb.profile.linkedin,
        github: kb.profile.github,
        website: kb.profile.website,
        resumeUrl: kb.profile.resumeUrl,
        location: kb.profile.location,
      }],
      followUps: ["Download resume PDF", "Who is Tarun?", "Show featured projects"],
      memoryPatch: { activeTopic: "contact" },
    });
  }

  // -------------------------------------------------------------
  // 2. Greetings, Small Talk & Conversation Memory
  // -------------------------------------------------------------
  if (/^(hi|hello|hey|hola|namaste|yo|good morning|good afternoon|good evening)\b/.test(normalized) && tokens.length <= 6) {
    const greeting = memory.userName
      ? `Hey ${memory.userName}! Good to see you again. Ask me anything about **${kb.profile.name}** — his projects, AI/ML experience, skills, or Eminent AI Labs.`
      : `Hi there! I'm **${kb.profile.name}'s** Knowledge Base assistant (powered by a PyBot-style rule engine — zero LLMs). Ask me about Tarun's projects, work experience, tech stack, education, or how to reach him!`;
    candidates.push({
      module: "greetings",
      priority: 92,
      score: 0.96,
      reply: greeting,
      followUps: kb.suggestedPrompts.slice(0, 4),
    });
  }

  if (/\b(what is my name|who am i|remember my name)\b/.test(normalized)) {
    candidates.push({
      module: "memory",
      priority: 95,
      score: 0.98,
      reply: memory.userName
        ? `You're **${memory.userName}**! I keep track of our conversation in local turn memory.`
        : `You haven't told me your name yet! Say "My name is <your name>" and I'll remember it for this session.`,
    });
  }

  if (/^(thanks|thank you|thx|cool|awesome|nice|great|bye|goodbye)\b/.test(normalized) && tokens.length <= 5) {
    const bye = /\b(bye|goodbye)\b/.test(normalized);
    candidates.push({
      module: "smalltalk",
      priority: 88,
      score: 0.90,
      reply: bye
        ? `Bye${memory.userName ? `, ${memory.userName}` : ""}! Feel free to reach out to Tarun at **${kb.profile.email}** or on GitHub anytime.`
        : `You're welcome${memory.userName ? `, ${memory.userName}` : ""}! Let me know if you want to explore Tarun's projects, experience, or skills next.`,
      followUps: ["Show featured projects", "Contact Tarun"],
    });
  }

  // -------------------------------------------------------------
  // 3. Custom Q&A Module (Curated queries with stopword filtering)
  // -------------------------------------------------------------
  for (const qa of kb.customQA) {
    let score = 0;
    const nQuestions = qa.questions.map((q) => normalizeText(q));

    for (const nq of nQuestions) {
      if (normalized === nq) {
        score = Math.max(score, 1.0);
      } else if (normalized.includes(nq) || nq.includes(normalized)) {
        score = Math.max(score, 0.94);
      } else {
        const qTokens = tokenize(nq).filter((t) => !STOP_WORDS.has(t));
        if (qTokens.length > 0 && meaningfulTokens.length > 0) {
          const commonTokens = qTokens.filter((t) =>
            meaningfulTokens.some((mt) => mt === t || fuzzyMatchToken(mt, t))
          );
          const tokenRatio = commonTokens.length / qTokens.length;
          if (tokenRatio >= 0.8 && (commonTokens.length >= 2 || (commonTokens.length === 1 && qTokens.length === 1))) {
            score = Math.max(score, 0.92);
          } else if (tokenRatio >= 0.66 && commonTokens.length >= 2) {
            score = Math.max(score, 0.80);
          }
        }
      }
    }

    const kwHits = countKeywordHits(normalized, tokens, qa.keywords);
    if (kwHits > 0) {
      score = Math.max(score, Math.min(0.96, 0.60 + kwHits * 0.18));
    }

    if (score >= 0.65) {
      candidates.push({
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
  // 4. Specific Project & Follow-up module
  // -------------------------------------------------------------
  {
    const isAskingAboutBotEngine = /\b(this bot|chatbot running|how does pybot|are you using an llm|chatgpt|vs llm|pybot vs)\b/.test(normalized);
    const isComparison = /\b(vs|versus|difference between)\b/.test(normalized);

    const scoredProjects = kb.projects
      .map((proj) => {
        if (isComparison) return { proj, score: 0 };
        let s = 0;
        const nameLower = proj.name.toLowerCase();
        if (normalized.includes(nameLower)) s += 0.95;
        for (const alias of proj.aliases) {
          const a = alias.toLowerCase();
          if (a === "chatbot" && isAskingAboutBotEngine) {
            continue;
          }
          if (a.includes(" ")) {
            if (normalized.includes(a)) s += 0.90;
          } else if (tokens.includes(a) || tokens.some((t) => fuzzyMatchToken(t, a))) {
            s += 0.88;
          }
        }
        for (const t of proj.tech) {
          const tl = t.toLowerCase();
          if (tl.includes(" ")) {
            if (normalized.includes(tl)) s += 0.20;
          } else if (tokens.includes(tl) || tokens.some((tok) => fuzzyMatchToken(tok, tl))) {
            s += 0.20;
          }
        }
        if (normalized.includes(proj.year)) s += 0.25;
        return { proj, score: Math.min(1, s) };
      })
      .filter((x) => x.score >= 0.65)
      .sort((a, b) => b.score - a.score);

    if (scoredProjects.length > 0) {
      const top = scoredProjects[0];
      const matchedList = scoredProjects.slice(0, 3).map((x) => x.proj);
      const isSingle = top.score >= 0.85 || matchedList.length === 1;

      if (isSingle) {
        const p = top.proj;
        const detailsText = p.details.length > 0 ? ` ${p.details.join(" ")}` : "";
        const repoText = p.repoUrl ? `\n\n**GitHub:** ${p.repoUrl}` : (p.demoUrl ? `\n\n**Website:** ${p.demoUrl}` : "");
        candidates.push({
          module: "project_detail",
          priority: 95,
          score: Math.max(top.score, 0.95),
          reply: `**${p.name}** (${p.year} · ${p.category}): ${p.summary}${detailsText}${repoText}`,
          cards: [{ type: "projects", items: [p] }],
          followUps: [
            `What tech stack does ${p.name} use?`,
            "Show all featured projects",
            "What is Tarun's work experience?",
          ],
          memoryPatch: {
            activeTopic: "projects",
            activeEntity: { type: "project", id: p.id, label: p.name },
          },
        });
      } else {
        candidates.push({
          module: "projects_match",
          priority: 85,
          score: top.score,
          reply: `Here are the projects matching your query:`,
          cards: [{ type: "projects", items: matchedList }],
          followUps: matchedList.map((p) => `Tell me about ${p.name}`),
          memoryPatch: { activeTopic: "projects" },
        });
      }
    } else if (
      memory.activeEntity?.type === "project" &&
      hasFollowUpPronoun(normalized) &&
      tokens.length <= 10
    ) {
      const activeProj = kb.projects.find((p) => p.id === memory.activeEntity?.id);
      if (activeProj) {
        const asksTech = /\b(tech|stack|built|language|framework|use|used)\b/.test(normalized);
        const asksLink = /\b(link|url|github|repo|repository|where)\b/.test(normalized);
        let reply = `More on **${activeProj.name}**: ${activeProj.summary} ${activeProj.details.join(" ")}`;
        if (asksTech) {
          reply = `**${activeProj.name}** uses: ${activeProj.tech.join(", ")}.`;
        } else if (asksLink) {
          reply = activeProj.repoUrl
            ? `You can check out **${activeProj.name}** on GitHub: ${activeProj.repoUrl}`
            : (activeProj.demoUrl ? `Website: ${activeProj.demoUrl}` : `**${activeProj.name}** is part of Tarun's portfolio (${activeProj.year}).`);
        }
        candidates.push({
          module: "project_followup",
          priority: 88,
          score: 0.90,
          reply,
          cards: [{ type: "projects", items: [activeProj] }],
          followUps: ["Show all featured projects", "What are Tarun's skills?"],
        });
      }
    }
  }

  // -------------------------------------------------------------
  // 5. General Projects Overview module
  // -------------------------------------------------------------
  {
    const projKeywords = [
      ...(syn.projects ?? []),
      "featured",
      "recent",
      "latest",
      "portfolio",
    ];
    const hits = countKeywordHits(normalized, tokens, projKeywords);
    const hasSpecificProject = candidates.some((c) => c.module === "project_detail");
    const isGeneralProjectsDirect = !hasSpecificProject && (
      /^(\/projects|projects|featured projects|recent projects|2026 projects|what have you built|what did you build|show projects|list projects|portfolio)\b/.test(normalized) ||
      /\b(show all projects|list all projects|browse projects|what are your projects|tell me about your projects|all projects|open source repositories|public repositories|github repos)\b/.test(normalized)
    );

    if ((hits > 0 || isGeneralProjectsDirect) && !hasSpecificProject) {
      const wantsRecent = /\b(2026|2025|recent|latest|new)\b/.test(normalized);
      const items = wantsRecent
        ? kb.projects.filter((p) => p.year.includes("2026") || p.year.includes("2025"))
        : kb.projects.filter((p) => p.featured);
      const list = items.length > 0 ? items : kb.projects.slice(0, 5);

      const introText = wantsRecent
        ? `Here are Tarun's recent **2025–2026 projects**:\n• **PyBot** (2026 · AI & Agents) — pure Python rule engine with zero weights/LLMs\n• **RDP-Link** (2026 · Systems) — self-hosted cross-platform remote desktop\n• **Splandesk Canvas** (2026 · AI) — shared canvas for spatial AI reasoning\n• **Orbit Habit Tracker** (2026) — offline-first daily habit PWA\n• **Voice-Bot-App** (2026) — conversational voice bot for lead qualification\n\nTarun has **48+ public repositories** on GitHub at **${kb.profile.github}**!`
        : `Here are Tarun's **featured projects**:\n• **PyBot** (AI & Agents) — zero-LLM browser chatbot engine inspired by his Python repo\n• **RDP-Link** (Systems & Tools) — lightweight self-hosted cross-platform remote desktop\n• **Splandesk Canvas** (AI & Agents) — think with AI beyond the chat box\n• **Orbit Habit & Task Tracker** (Web & Mobile) — modern offline-capable PWA\n• **Voice-Bot-App** (Voice AI) — loan eligibility & lead qualification voice assistant\n• **3D Printer & Robotic Arm** (Hardware) — custom hardware fabricated with Fusion 360, RepRap & Marlin\n\nExplore all 48+ public repositories on GitHub: **${kb.profile.github}**!`;

      candidates.push({
        module: "projects_overview",
        priority: isGeneralProjectsDirect ? 91 : 76,
        score: isGeneralProjectsDirect ? 0.98 : Math.min(0.92, 0.65 + hits * 0.12),
        reply: introText,
        cards: [{ type: "projects", items: list }],
        followUps: [
          "Tell me about PyBot",
          "Tell me about RDP-Link",
          "Tell me about Splandesk Canvas",
          "What is your work experience?",
        ],
        memoryPatch: { activeTopic: "projects" },
      });
    }
  }

  // -------------------------------------------------------------
  // 6. Work Experience & Career History module
  // -------------------------------------------------------------
  {
    const expKeywords = [
      ...(syn.experience ?? []),
      "work",
      "job",
      "career",
      "history",
      "molecular",
      "infomize",
      "hubbroker",
      "geeky",
      "hupp",
      "company",
      "companies",
    ];
    const hits = countKeywordHits(normalized, tokens, expKeywords);

    let specificCompany: ExperienceEntry | undefined;
    if (normalized.includes("molecular")) {
      specificCompany = kb.experience.find((e) => e.id === "molecular-connections");
    } else if (normalized.includes("infomize") || normalized.includes("hubbroker")) {
      specificCompany = kb.experience.find((e) => e.id === "infomize-hubbroker");
    } else if (normalized.includes("geeky") || normalized.includes("geeky bee")) {
      specificCompany = kb.experience.find((e) => e.id === "geeky-bee-ai");
    } else if (normalized.includes("hupp")) {
      specificCompany = kb.experience.find((e) => e.id === "hupp-technologies");
    } else if (normalized.includes("eminent") && (normalized.includes("work") || normalized.includes("experience") || normalized.includes("role") || normalized.includes("career"))) {
      specificCompany = kb.experience.find((e) => e.id === "eminent-ai-labs");
    }

    if (specificCompany) {
      const hText = specificCompany.highlights.map((h) => `• ${h}`).join("\n");
      candidates.push({
        module: "experience_company",
        priority: 91,
        score: 0.96,
        reply: `At **${specificCompany.company}** (${specificCompany.period}, ${specificCompany.location}), Tarun worked as **${specificCompany.role}**:\n\n${specificCompany.summary}\n\n**Key Highlights:**\n${hText}\n\n**Tech Stack:** ${specificCompany.tech.join(", ")}`,
        cards: [{ type: "experience", items: [specificCompany] }],
        followUps: ["What skills does Tarun have?", "Show featured projects", "Download CV"],
        memoryPatch: {
          activeTopic: "experience",
          activeEntity: { type: "experience", id: specificCompany.id, label: specificCompany.company },
        },
      });
    } else if (hits > 0 || /\b(work experience|career history|where have you worked|companies worked|employment history)\b/.test(normalized)) {
      const summaryText = `Tarun has **6+ years** of hands-on professional experience across AI/ML engineering, computer vision, and systems architecture:\n\n1. **Eminent AI Labs Private Limited** (Founder & CTO, Present)\n   Leading AI/ML architecture, RAG systems, and agentic solutions.\n2. **Molecular Connections PVT LTD** (Machine Learning Engineer, 2021–Present)\n   End-to-end RAG LLM apps, Databricks PySpark demand forecasting, semantic search, and MLOps.\n3. **Infomize Technologies – HubBroker ApS** (ML Engineer & Team Leader, 2019–2021)\n   Digital document automation (PDF 3.0), PySpark forecasting, MMDetection object detection, and cloud MLDevOps.\n4. **Geeky Bee AI PVT LTD** (Software Developer - ML, 2018–2019)\n   Computer vision, MobileNet SSD, TensorFlow Lite on Android, and license plate OCR.\n5. **HUPP Technologies** (Jr. JavaScript Developer, 2017)\n   Full-stack web and mobile apps with JavaScript, Angular 4, Node.js, and Firebase.`;

      candidates.push({
        module: "experience",
        priority: 78,
        score: Math.min(0.92, 0.65 + hits * 0.12),
        reply: summaryText,
        cards: [{ type: "experience", items: kb.experience }],
        followUps: [
          "What did you do at Molecular Connections?",
          "What did you do at Infomize / HubBroker?",
          "What skills do you have?",
          "Download resume PDF",
        ],
        memoryPatch: { activeTopic: "experience" },
      });
    }
  }

  // -------------------------------------------------------------
  // 7. Skills & Specific Technology Matching (with Fuzzy Matching)
  // -------------------------------------------------------------
  {
    interface TechProfile {
      names: string[];
      response: string;
      category: string;
    }

    const TECH_PROFILES: TechProfile[] = [
      {
        names: ["python"],
        response: `Yes! **Python** is Tarun's primary programming language with 6+ years of daily production use across AI/ML, PySpark, PyTorch, TensorFlow, FastAPI, Flask, and rule-based bots (like PyBot).`,
        category: "Languages",
      },
      {
        names: ["databricks"],
        response: `Yes! Tarun has deep production expertise in **Databricks**. At Molecular Connections and Infomize, he architected RAG LLM applications, distributed demand forecasting pipelines, semantic search engines, and automated MLOps using **PySpark, MLflow, and Delta Lake**.`,
        category: "Big Data & Cloud",
      },
      {
        names: ["pyspark", "spark"],
        response: `Yes! Tarun has extensive experience with **PySpark** on Databricks, building distributed data ingestion pipelines, large-scale time-series demand and supply forecasting, and transformer vector indexing across millions of documents.`,
        category: "Big Data & Cloud",
      },
      {
        names: ["mlflow"],
        response: `Yes! Tarun uses **MLflow** for experiment tracking, model registry, artifact management, and automated deployment pipelines within Databricks and cloud MLOps environments.`,
        category: "MLOps",
      },
      {
        names: ["delta lake"],
        response: `Yes! Tarun utilizes **Delta Lake** on Databricks for reliable ACID transactions, time-travel, and scalable lakehouse storage feeding ML training and forecasting models.`,
        category: "Big Data",
      },
      {
        names: ["pytorch"],
        response: `Yes! Tarun has extensive deep learning experience with **PyTorch**, including **MMDetection** (FasterRCNN, RetinaNet, CascadedRCNN) on 30,000+ document images at Infomize/HubBroker, and custom neural architectures.`,
        category: "Deep Learning",
      },
      {
        names: ["tensorflow", "tflite", "tensorflow lite"],
        response: `Yes! Tarun has used **TensorFlow** and **TensorFlow Lite** extensively, including mobile on-device object detection with MobileNet SSD and pose estimation (MobileNet V2-CPM) with audio guidance at Geeky Bee AI.`,
        category: "Deep Learning",
      },
      {
        names: ["opencv", "cv2"],
        response: `Yes! Tarun has deep expertise in **OpenCV** across computer vision projects: real-time license plate detection and OCR, document compound image splitting, pose estimation, and camera mouse gesture tracking.`,
        category: "Computer Vision",
      },
      {
        names: ["scikit-learn", "sklearn"],
        response: `Yes! Tarun uses **Scikit-Learn** for classical machine learning, feature engineering, classification, clustering, regression, and model evaluation metrics.`,
        category: "Machine Learning",
      },
      {
        names: ["docker"],
        response: `Yes! Tarun uses **Docker** containerization for deploying ML services, FastAPI/Flask applications, and reproducible MLOps environments.`,
        category: "Cloud & DevOps",
      },
      {
        names: ["aws"],
        response: `Yes! Tarun has architected and deployed ML solutions and CT/CI/CD pipelines on **AWS**, managing containerized model serving and data workflows.`,
        category: "Cloud",
      },
      {
        names: ["azure", "azureml"],
        response: `Yes! Tarun has deployed production ML models and configured end-to-end MLDevOps pipelines on **Azure** and **AzureML** using Delta Lake and automated CI/CD.`,
        category: "Cloud",
      },
      {
        names: ["fastapi", "backend frameworks", "backend"],
        response: `Yes! Tarun uses **FastAPI**, **Flask**, and **Node.js** with Nginx, Gunicorn, and Uvicorn to build high-performance production AI microservices, RAG backends, and REST APIs.`,
        category: "Backend",
      },
      {
        names: ["flask"],
        response: `Yes! Tarun has built and deployed backend web services and API endpoints using **Flask** and **FastAPI** for document processing and ML serving.`,
        category: "Backend",
      },
      {
        names: ["react"],
        response: `Yes! Tarun has full-stack proficiency with **React** and modern frontend tooling — including this very profile web application and dynamic UI components.`,
        category: "Frontend",
      },
      {
        names: ["angular"],
        response: `Yes! Tarun worked with **Angular** (JS/2/4) at HUPP Technologies, building full-stack web and hybrid mobile applications integrated with Node.js and Firebase.`,
        category: "Frontend",
      },
      {
        names: ["java"],
        response: `Yes! Tarun is proficient in **Java** — he was awarded **Top Performer in JAVA Technologies** by TOPS Inc., and developed an interactive 3D Rubik's Cube game in JavaFX.`,
        category: "Languages",
      },
      {
        names: ["c++", "cpp"],
        response: `Yes! Tarun knows **C++** for systems programming, hardware/embedded control (Arduino/IoT), and high-performance computation.`,
        category: "Languages",
      },
      {
        names: ["sql"],
        response: `Yes! Tarun writes advanced **SQL** for relational database querying, PySpark SparkSQL data transformations, and data lake pipelines.`,
        category: "Languages & Data",
      },
      {
        names: ["spacy", "nlp", "transformers", "nltk"],
        response: `Yes! Tarun specializes in **NLP**: using **SpaCy**, **Transformers**, and **NLTK** for custom NER, span categorization on pharmaceutical/clinical terms, semantic search, and document classification.`,
        category: "NLP",
      },
      {
        names: ["computer vision", "mmdetection", "mediapipe", "ocr"],
        response: `Yes! Tarun has extensive **Computer Vision** experience: MMDetection (FasterRCNN, RetinaNet, CascadedRCNN), MediaPipe pose estimation, OpenCV image processing, and real-time OCR.`,
        category: "Computer Vision",
      },
      {
        names: ["vector databases", "vector db", "embeddings"],
        response: `Yes! Tarun designs semantic search and RAG architectures utilizing **vector databases** and transformer embeddings indexed across millions of documents.`,
        category: "Vector Search",
      },
      {
        names: ["mlops", "ci/cd", "zenml"],
        response: `Yes! Tarun implements comprehensive **MLOps**: experiment tracking with **MLflow**, automated workflows via **Databricks Jobs**, **CI/CD** (CT/CD), **ZenML**, and containerized model serving with **Docker**.`,
        category: "MLOps",
      },
    ];

    const matchedProfile = TECH_PROFILES.find((tp) =>
      tp.names.some((n) => {
        if (n.includes(" ")) {
          return normalized.includes(n);
        }
        return tokens.includes(n) || tokens.some((t) => fuzzyMatchToken(t, n)) || normalized.includes(n);
      })
    );

    const isAskingBroadSkills = /\b(skills|skill|tech stack|technologies|tools|languages|frameworks|what do you know|expertise|what skills|\/skills)\b/.test(normalized);

    if (matchedProfile && (!isAskingBroadSkills || matchedProfile.names.some((n: string) => normalized.includes(n)))) {
      candidates.push({
        module: `skills_tech_${matchedProfile.names[0].replace(/[^a-z0-9]/g, "_")}`,
        priority: 90,
        score: 0.95,
        reply: matchedProfile.response,
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Show all technical skills", "Show featured projects", "What is your work experience?"],
        memoryPatch: { activeTopic: "skills" },
      });
    } else if (isAskingBroadSkills || countKeywordHits(normalized, tokens, syn.skills ?? []) > 0) {
      const skillsSummary = `Tarun is a polyglot AI/ML engineer and full-stack systems builder with 6+ years of experience:\n\n• **Generative AI & LLMs**: RAG Applications on Databricks, Agentic AI Systems, Prompt Engineering, Rule-based assistants (PyBot)\n• **Machine Learning & Forecasting**: Scikit-Learn, PyTorch, TensorFlow, PySpark, ARIMA, Prophet, XGBoost, LSTM\n• **NLP & Computer Vision**: SpaCy, Transformers, Vector DBs, Semantic Search, OpenCV, MMDetection (FasterRCNN, RetinaNet), MediaPipe\n• **Databricks, Cloud & MLOps**: Databricks (PySpark, MLflow, Delta Lake), AzureML, AWS, Docker, CI/CD, ZenML\n• **Languages & Full-Stack**: Python, SQL, JavaScript, TypeScript, Java, C++, FastAPI, Flask, React, Angular, Node.js\n• **Hardware & IoT**: Arduino, ESP8266, Raspberry Pi, RepRap/Marlin 3D printing, macOS CUPS drivers`;

      candidates.push({
        module: "skills",
        priority: 77,
        score: 0.90,
        reply: skillsSummary,
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Show AI & Agent projects", "What is his work experience?", "Tell me about Databricks"],
        memoryPatch: { activeTopic: "skills" },
      });
    }
  }

  // -------------------------------------------------------------
  // 8. Education & Academics module
  // -------------------------------------------------------------
  {
    const eduKeywords = [
      ...(syn.education ?? []),
      "education",
      "study",
      "studied",
      "college",
      "university",
      "degree",
      "gtu",
      "cgpa",
      "grade",
      "graduation",
      "graduate",
      "school",
      "academics",
    ];
    const hits = countKeywordHits(normalized, tokens, eduKeywords);
    if (hits > 0 || /\b(education|where did you study|which college|what degree|cgpa|when did you graduate)\b/.test(normalized)) {
      const ed = kb.education[0];
      candidates.push({
        module: "education",
        priority: 88,
        score: Math.min(0.96, 0.70 + hits * 0.12),
        reply: `Tarun completed his **${ed.degree}** at **${ed.institution}** (${ed.period}, ${ed.location}) with **${ed.score ?? "strong academic standing"}**.\n\nHe actively participated in tech and robotics events by the GTU Innovation Council and CIC3.`,
        cards: [{ type: "education", items: kb.education }],
        followUps: ["Show certifications & awards", "What is his work experience?", "What skills does he have?"],
        memoryPatch: { activeTopic: "education" },
      });
    }
  }

  // -------------------------------------------------------------
  // 9. Certifications & Honors module
  // -------------------------------------------------------------
  {
    const certKeywords = [
      ...(syn.certifications ?? []),
      "certification",
      "certifications",
      "cert",
      "certs",
      "certificate",
      "certificates",
      "coursera",
      "stanford",
      "award",
      "awards",
      "andrew ng",
      "deeplearning.ai",
      "honors",
    ];
    const hits = countKeywordHits(normalized, tokens, certKeywords);
    if (hits > 0 || /\b(certifications|certificates|andrew ng|stanford cert|deep learning specialization|what awards)\b/.test(normalized)) {
      const certSummary = `Tarun holds multiple prestigious certifications and competitive honors:\n\n1. **Deep Learning Specialization** — Coursera (deeplearning.ai) by **Andrew Ng** (Feb 2018 – Jul 2019)\n2. **Machine Learning Certification** — Stanford Online by **Andrew Ng** (Sep 2018 – Jan 2019)\n3. **Top Performer in JAVA Technologies** — Awarded by TOPS Inc. (2016–2018)\n4. **TCS CodeVita Participant** — Three-member team competitive coding by Tata Consultancy Services`;

      candidates.push({
        module: "certifications",
        priority: 86,
        score: Math.min(0.96, 0.70 + hits * 0.12),
        reply: certSummary,
        cards: [{ type: "certifications", items: kb.certifications }],
        followUps: ["What skills does Tarun have?", "Show featured projects", "What is his education?"],
        memoryPatch: { activeTopic: "certifications" },
      });
    }
  }

  // -------------------------------------------------------------
  // 10. Bio / Who is Tarun module
  // -------------------------------------------------------------
  {
    const bioKeywords = [
      ...(syn.bio ?? []),
      "who is",
      "tell me about yourself",
      "introduce",
      "background",
      "summary",
      "profile",
    ];
    const hits = countKeywordHits(normalized, tokens, bioKeywords);
    const asksBioDirect = /\b(who is tarun|tell me about yourself|introduce yourself|who are you|about tarun|profile summary|what is your background)\b/.test(normalized);

    if (hits > 0 || asksBioDirect) {
      const bioText = `I'm the Knowledge Base assistant for **${kb.profile.name}** — Founder & CTO at **Eminent AI Labs Private Limited** and an AI/ML Consultant & Machine Learning Engineer with **6+ years** of hands-on experience.\n\nHe specializes in building and deploying end-to-end production solutions across **Generative AI & RAG, NLP, Computer Vision, Demand Forecasting, Semantic Search, and Cloud MLOps** on Databricks, Azure, and AWS.\n\n**Tagline:** "${kb.profile.tagline}"`;

      candidates.push({
        module: "bio",
        priority: 84,
        score: Math.min(0.96, 0.70 + hits * 0.12),
        reply: bioText,
        followUps: [
          "Tell me about Eminent AI Labs",
          "Show me his 2025–2026 projects",
          "What is his work experience?",
          "What tech stack & skills does he have?",
        ],
        memoryPatch: { activeTopic: "bio" },
      });
    }
  }

  return candidates;
}

/**
 * Phase 3: Arbiter — chooses the highest-scoring candidate (tie-broken by priority).
 */
export function runBotTurn(
  rawInput: string,
  memory: BotMemory,
  kb: TarunKnowledgeBase
): BotTurnResult {
  const normalized = normalizeText(rawInput);
  const tokens = tokenize(normalized);

  observe(rawInput, normalized, memory);

  const candidates = runModules(normalized, tokens, memory, kb).sort((a, b) => {
    if (Math.abs(b.score - a.score) > 0.03) return b.score - a.score;
    return b.priority - a.priority;
  });

  if (candidates.length > 0) {
    const winner = candidates[0];
    if (winner.memoryPatch) {
      if ("activeTopic" in winner.memoryPatch) {
        memory.activeTopic = winner.memoryPatch.activeTopic;
      }
      if ("activeEntity" in winner.memoryPatch) {
        memory.activeEntity = winner.memoryPatch.activeEntity;
      }
    }
    memory.turns.push({ user: rawInput, bot: winner.reply, module: winner.module });
    return {
      reply: winner.reply,
      module: winner.module,
      score: winner.score,
      cards: winner.cards,
      followUps: winner.followUps,
      candidates: candidates.map((c) => ({
        module: c.module,
        priority: c.priority,
        score: Number(c.score.toFixed(2)),
      })),
    };
  }

  const fallbackReply = `I didn't find a direct rule or KB match for "${rawInput}" (remember, I run 100% locally without an LLM!). Try asking about Tarun's **projects** (like PyBot, RDP-Link, Splandesk Canvas), **work experience** (Eminent AI Labs, Molecular Connections), **skills**, **education**, or type **/help** to see all options.`;
  memory.turns.push({ user: rawInput, bot: fallbackReply, module: "fallback" });

  return {
    reply: fallbackReply,
    module: "fallback",
    score: 0,
    followUps: kb.suggestedPrompts.slice(0, 4),
    candidates: [],
  };
}
