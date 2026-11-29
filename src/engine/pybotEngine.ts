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
  "proj": "project",
  "projs": "projects",
  "edu": "education",
  "pls": "please",
  "plz": "please",
  "thx": "thanks",
  "ty": "thank you",
  "repo": "repository",
  "repos": "repositories",
  "cv": "resume",
  "ml": "machine learning",
  "dl": "deep learning",
  "cv2": "computer vision",
  "ai": "artificial intelligence",
};

export function normalizeText(raw: string): string {
  const lower = raw.toLowerCase().trim();
  const cleaned = lower
    .replace(/['’]/g, "'")
    .replace(/[^\w\s'.-]/g, " ")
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
    const k = kw.toLowerCase();
    if (k.includes(" ")) {
      if (normalized.includes(k)) hits += 2;
    } else if (tokens.includes(k) || normalized.includes(k)) {
      hits += 1;
    }
  }
  return hits;
}

function hasFollowUpPronoun(normalized: string): boolean {
  return /\b(it|that|this|them|more|details|link|url|tech|stack|github|repo|repository)\b/.test(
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
  if (nameMatch && !["asking", "looking", "curious", "trying", "here"].includes(nameMatch[1].toLowerCase())) {
    const candidateName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
    memory.userName = candidateName;
  }

  // Remember if user explicitly mentions a project
  if (normalized.includes("reset")) {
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

  // 1. Memory & Greetings module
  {
    if (/^(hi|hello|hey|hola|namaste|yo|good morning|good afternoon|good evening)\b/.test(normalized) && tokens.length <= 6) {
      const greeting = memory.userName
        ? `Hey ${memory.userName}! Good to see you again. Ask me anything about ${kb.profile.name} — his projects, AI/ML experience, skills, or how this no-LLM bot works.`
        : `Hi there! I'm Tarun's Knowledge Base assistant (powered by a PyBot-style rule engine — no LLMs). Ask me about Tarun's projects, work experience, tech stack, education, or how to reach him!`;
      candidates.push({
        module: "greetings",
        priority: 90,
        score: 0.92,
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
          ? `You're ${memory.userName}! I keep track of our conversation in local turn memory.`
          : `You haven't told me your name yet! Say "I'm <your name>" and I'll remember it for this session.`,
      });
    }

    if (/^(thanks|thank you|thx|cool|awesome|nice|great|bye|goodbye)\b/.test(normalized) && tokens.length <= 5) {
      const bye = /\b(bye|goodbye)\b/.test(normalized);
      candidates.push({
        module: "smalltalk",
        priority: 85,
        score: 0.88,
        reply: bye
          ? `Bye${memory.userName ? `, ${memory.userName}` : ""}! Feel free to reach out to Tarun at ${kb.profile.email} or on GitHub anytime.`
          : `You're welcome${memory.userName ? `, ${memory.userName}` : ""}! Let me know if you want to explore Tarun's projects, experience, or skills next.`,
        followUps: ["Show featured projects", "Contact Tarun"],
      });
    }
  }

  // 2. Custom Q&A module
  for (const qa of kb.customQA) {
    let score = 0;
    for (const q of qa.questions) {
      const nq = normalizeText(q);
      if (normalized === nq) score = Math.max(score, 1.0);
      else if (normalized.includes(nq) || nq.includes(normalized)) score = Math.max(score, 0.85);
    }
    const kwHits = countKeywordHits(normalized, tokens, qa.keywords);
    if (kwHits > 0) {
      score = Math.max(score, Math.min(0.92, 0.45 + kwHits * 0.2));
    }
    if (score >= 0.55) {
      candidates.push({
        module: `custom_qa:${qa.id}`,
        priority: 82,
        score,
        reply: qa.answer,
        followUps: qa.followUps,
        memoryPatch: { activeTopic: qa.topic },
      });
    }
  }

  // 3. Specific Project & Follow-up module
  {
    const scoredProjects = kb.projects
      .map((proj) => {
        let s = 0;
        const nameLower = proj.name.toLowerCase();
        if (normalized.includes(nameLower)) s += 0.95;
        for (const alias of proj.aliases) {
          if (normalized.includes(alias.toLowerCase())) s += 0.85;
        }
        for (const t of proj.tech) {
          if (tokens.includes(t.toLowerCase()) || normalized.includes(t.toLowerCase())) s += 0.25;
        }
        if (normalized.includes(proj.year)) s += 0.35;
        return { proj, score: Math.min(1, s) };
      })
      .filter((x) => x.score >= 0.45)
      .sort((a, b) => b.score - a.score);

    if (scoredProjects.length > 0) {
      const top = scoredProjects[0];
      const matchedList = scoredProjects.slice(0, 3).map((x) => x.proj);
      const isSingle = top.score >= 0.8 || matchedList.length === 1;

      if (isSingle) {
        const p = top.proj;
        const detailsText = p.details.length > 0 ? ` ${p.details.join(" ")}` : "";
        candidates.push({
          module: "project_detail",
          priority: 88,
          score: top.score,
          reply: `**${p.name}** (${p.year} · ${p.category}): ${p.summary}${detailsText}`,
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
          priority: 76,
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
            : `**${activeProj.name}** is part of Tarun's portfolio (${activeProj.year}).`;
        }
        candidates.push({
          module: "project_followup",
          priority: 84,
          score: 0.86,
          reply,
          cards: [{ type: "projects", items: [activeProj] }],
          followUps: ["Show all featured projects", "What are Tarun's skills?"],
        });
      }
    }
  }

  // 4. General Projects Overview module
  {
    const projKeywords = [...(syn.projects ?? []), "featured", "2026", "2025", "recent", "latest"];
    const hits = countKeywordHits(normalized, tokens, projKeywords);
    if (hits > 0) {
      const wantsRecent = /\b(2026|2025|recent|latest|new)\b/.test(normalized);
      const items = wantsRecent
        ? kb.projects.filter((p) => p.year.includes("2026") || p.year.includes("2025"))
        : kb.projects.filter((p) => p.featured);
      const list = items.length > 0 ? items : kb.projects.slice(0, 5);
      candidates.push({
        module: "projects_overview",
        priority: 72,
        score: Math.min(0.88, 0.5 + hits * 0.15),
        reply: wantsRecent
          ? `Here are Tarun's recent 2025–2026 projects across AI agents, systems tools, and web apps:`
          : `Here are Tarun's featured projects (he has 48+ public repos on GitHub):`,
        cards: [{ type: "projects", items: list }],
        followUps: [
          "Tell me about PyBot",
          "Tell me about RDP-Link",
          "Tell me about Splandesk Canvas",
        ],
        memoryPatch: { activeTopic: "projects" },
      });
    }
  }

  // 5. Work Experience module
  {
    const expKeywords = [
      ...(syn.experience ?? []),
      "eminent",
      "molecular",
      "infomize",
      "hubbroker",
      "geeky bee",
      "techno samarthyam",
      "hupp",
      "software developer",
    ];
    const hits = countKeywordHits(normalized, tokens, expKeywords);
    if (hits > 0) {
      const specific = kb.experience.find((e) =>
        normalized.includes(e.company.toLowerCase().split(" ")[0])
      );
      const items = specific ? [specific] : kb.experience;
      candidates.push({
        module: "experience",
        priority: 75,
        score: specific ? 0.9 : Math.min(0.88, 0.5 + hits * 0.16),
        reply: specific
          ? `At **${specific.company}** (${specific.period}), Tarun worked as **${specific.role}**: ${specific.summary}`
          : `Tarun's documented work experience spans ML/Computer Vision engineering and full-stack development:`,
        cards: [{ type: "experience", items }],
        followUps: ["What skills does Tarun have?", "Show featured projects", "Download resume PDF"],
        memoryPatch: {
          activeTopic: "experience",
          activeEntity: specific
            ? { type: "experience", id: specific.id, label: specific.company }
            : undefined,
        },
      });
    }
  }

  // 6. Skills & Tech Stack module
  {
    const skillKeywords = [...(syn.skills ?? []), "python", "tensorflow", "pytorch", "opencv", "react", "angular", "java", "node", "iot", "arduino", "docker"];
    const hits = countKeywordHits(normalized, tokens, skillKeywords);
    if (hits > 0) {
      const matchedTech = kb.skills.flatMap((g) =>
        g.items.filter((item) => normalized.includes(item.toLowerCase()))
      );
      candidates.push({
        module: "skills",
        priority: 74,
        score: Math.min(0.88, 0.48 + hits * 0.16),
        reply:
          matchedTech.length > 0
            ? `Yes! Tarun works with **${matchedTech.join(", ")}**. Here is his full technical skill breakdown:`
            : `Tarun is a polyglot engineer spanning AI/Computer Vision, Full-Stack Web/Mobile, and Systems/IoT:`,
        cards: [{ type: "skills", items: kb.skills }],
        followUps: ["Show AI & Agent projects", "What is his work experience?"],
        memoryPatch: { activeTopic: "skills" },
      });
    }
  }

  // 7. Education module
  {
    const eduHits = countKeywordHits(normalized, tokens, syn.education ?? ["education", "college", "degree", "gtu"]);
    if (eduHits > 0) {
      const ed = kb.education[0];
      candidates.push({
        module: "education",
        priority: 74,
        score: Math.min(0.9, 0.55 + eduHits * 0.18),
        reply: ed
          ? `Tarun completed his **${ed.degree}** at **${ed.institution}** (${ed.period}, ${ed.location}) with **${ed.score ?? "strong academic standing"}**.`
          : `Education details are available in Tarun's Knowledge Base.`,
        cards: [{ type: "education", items: kb.education }],
        followUps: ["Show certifications & awards", "What is his work experience?"],
        memoryPatch: { activeTopic: "education" },
      });
    }
  }

  // 8. Certifications & Awards module
  {
    const certHits = countKeywordHits(normalized, tokens, syn.certifications ?? ["certifications", "awards", "coursera", "stanford"]);
    if (certHits > 0) {
      candidates.push({
        module: "certifications",
        priority: 73,
        score: Math.min(0.88, 0.52 + certHits * 0.18),
        reply: `Here are Tarun's certifications and competition highlights:`,
        cards: [{ type: "certifications", items: kb.certifications }],
        followUps: ["Show skills", "Show projects"],
        memoryPatch: { activeTopic: "certifications" },
      });
    }
  }

  // 9. Contact & Resume module
  {
    const contactHits = countKeywordHits(normalized, tokens, [
      ...(syn.contact ?? []),
      "resume",
      "cv",
      "pdf",
      "location",
      "where",
    ]);
    if (contactHits > 0) {
      candidates.push({
        module: "contact",
        priority: 78,
        score: Math.min(0.92, 0.52 + contactHits * 0.18),
        reply: `You can reach **${kb.profile.name}** at **${kb.profile.email}** or connect on GitHub (**${kb.profile.handle}**). ${kb.profile.availability}`,
        cards: [
          {
            type: "contact",
            email: kb.profile.email,
            phone: kb.profile.phone,
            linkedin: kb.profile.linkedin,
            github: kb.profile.github,
            website: kb.profile.website,
            resumeUrl: kb.profile.resumeUrl,
            location: kb.profile.location,
          },
        ],
        followUps: ["Who is Tarun?", "Show featured projects"],
        memoryPatch: { activeTopic: "contact" },
      });
    }
  }

  // 10. Bio / Who is Tarun module
  {
    const bioHits = countKeywordHits(normalized, tokens, [
      ...(syn.bio ?? []),
      "tell me about",
      "introduce",
      "background",
    ]);
    if (bioHits > 0) {
      candidates.push({
        module: "bio",
        priority: 70,
        score: Math.min(0.86, 0.45 + bioHits * 0.15),
        reply: `${kb.profile.bio}\n\n**Tagline:** "${kb.profile.tagline}"`,
        followUps: [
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

  const fallbackReply = `I didn't find a direct rule or KB match for "${rawInput}" (remember, I run 100% locally without an LLM!). Try asking about Tarun's **projects** (like PyBot, RDP-Link, Splandesk Canvas), **work experience**, **skills**, **education**, or **contact info**.`;
  memory.turns.push({ user: rawInput, bot: fallbackReply, module: "fallback" });

  return {
    reply: fallbackReply,
    module: "fallback",
    score: 0,
    followUps: kb.suggestedPrompts.slice(0, 4),
    candidates: [],
  };
}
