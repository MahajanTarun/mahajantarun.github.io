# PyBot validation and optimisation report (2026-12-04)

## Scope
- Reviewed the live site (https://mahajantarun.github.io/), the PyBot engine (`src/engine/pybotEngine.ts`), the KB (`public/kb/tarun-kb.json`), the CV PDF and all 56 public GitHub repos.
- Tested with **772 queries** in three suites:
  - `scripts/benchmark-queries.ts`: the original 145.
  - `scripts/stress-queries.ts`: 368 new ones covering unseen phrasings, typos, honesty probes, adversarial input and 8 multi-turn conversations.
  - `scripts/holdout-queries.ts`: 259 written blind by a separate agent that saw only the KB, never the engine.
- Run everything with `npm test`.

## Results

| Suite | Before | After |
|---|---|---|
| Original benchmark (145) | 145/145 | 145/145 |
| Stress suite (368) | 203/368 (55.2%) | 368/368 (100%) |
| Blind held-out (259), first run | 159/259 (61.4%) | **234/259 (90.3%)** |
| Held-out after fixing its failures | — | 259/259 |
| Avg latency per query | 0.40–0.53 ms | 0.32 ms |

The **90.3%** first-run held-out score is the honest measure of how well PyBot handles questions nobody tuned for. The 100% figures were reached after tuning on those same queries.

In both suites, a query that is on topic but lands on the fallback reply now counts as a failure. The fallback text mentions "Tarun", so the old checks wrongly passed some of these.

## Bugs found on the live site (all fixed)
1. **Dishonest skill claims.** "Does he know Kafka / Kubernetes / Go / Snowflake…" got a confident "Yes! Tarun has extensive experience with PySpark…" reply. It now says the tech isn't listed and names the closest real experience (60+ unlisted technologies covered).
2. **Over-loose fuzzy matching caused wrong answers:**
   - "how to reach him" → React
   - "learn music with ai" → scikit-learn
   - "map finder" → Eminent ("finder" read as "founder")
   - "what does he do for a living" → location ("living")
   - "javascript" → Java
   - "react native" → React
   - "mobile development" → phone number
3. **Reversed substring scoring:** a one-word query such as "experience" matched any longer curated question that contained it, at 0.94.
4. **Keyword double counting** ("experience" and "experiences" both scored), which pushed the generic experience reply over specific answers.
5. **The word "tarun" triggered the bio reply**, so "I want to talk to Tarun" and "book a meeting with Tarun" got a bio instead of contact details.
6. **"who's" / "what's" were broken**: the possessive step removed the "'s" before the contraction was expanded.
7. **Follow-ups**: "github link?" after a project gave the profile URL instead of the project's repo. Company follow-ups ("what tech did he use there?", "how long was he there?") didn't work.
8. **UI**: the CV link `[Download CV (PDF)](…)` and URLs showed as raw text. URLs, markdown links and emails are now clickable.
9. **The fallback echoed raw input** (up to 2,000 characters, including `<script>`). It is now cleaned and cut to 60 characters. React escaping already prevented XSS.
10. **Stale facts**: the bot said "48+" repos (the real count is 56), "since graduating in 2018" (his first job was 2017), and "Senior AI/ML Consultant" (the CV says AI/ML Consultant).

## Engine changes
- **Spell correction**: typos are corrected against a vocabulary built from the KB, and handle swapped letters (pyhton, molecualr, linkdin, contcat, githb, availble…). A token is never "corrected" if it is a known English word, appears in the KB, or is an inflected form of a known word. This replaces the old loose fuzzy matching.
- **Whole-word / whole-phrase matching** for all tech and alias terms.
- **New modules**:
  - honesty answers for unlisted tech
  - programming languages
  - skill proficiency
  - experience by city ("roles in Ahmedabad")
  - first job / internship
  - career path
  - company follow-ups
  - projects by category, year or tech
  - description search ("the app that splits songs into instruments" → SplitTrack AI)
  - two-question messages answered in one reply
  - two named projects compared side by side
  - name introduction, how-are-you, acknowledgements, jokes, bye
  - extra slash commands: /skills, /experience, /education, /about, /certs, /hire, /resume
- **Bot-meta detection**: questions about the chatbot itself ("are you ChatGPT", "does this bot need an API key") no longer get the "Tarun's LLM skills" answer.
- **Speed**: curated questions are normalized once per KB, cached, and reused.
- **Memory**: the active project or company is cleared when the topic changes, so "it" and "there" no longer attach to the wrong thing.

## Knowledge base additions (v2.0.0 → v2.1.0)
All facts come from the CV or the README/description of each repo.

- **12 projects added** (25 total):
  - **SplitTrack AI / LearnMusicWithAI** (featured): Demucs, Whisper, IndicConformer, Next.js 16, PostgreSQL
  - CodeWriter
  - Map Finder
  - Slicer Algorithm for 3D Printing
  - Hindi→English Seq2Seq Transliteration
  - Android Face Filter
  - Pose Estimation Android App
  - Ionic OpenCV Plugin
  - Pedestrian Detection
  - Siamese Face Recognition
  - Savvy & Car-Savvy
  - eazyPal
- **New skills**:
  - an "Audio, Speech & Music AI" skill group
  - Pandas, NumPy, Next.js, PostgreSQL, Tailwind and Firebase
- **13 new Q&As**:
  - spoken languages (answers honestly that the KB doesn't list them)
  - timezone
  - remote work / relocation
  - rates / salary / notice period (points to email)
  - "can he build X for us"
  - LangChain (honest answer)
  - "are you Tarun?"
  - how this website was built
  - the pixel-art scenes
  - human activity recognition
  - facial landmarks
  - social media
  - personal questions (politely declined)
- **Wider keyword coverage** on about 25 existing Q&As (hiring, life sciences, RAG evaluation, document AI, ANPR, AI-text detection…).
- **Not added, to avoid guessing**: spoken languages, relocation preference, rates. Also skipped: BadaBuilder and StarterBusinessApp (no README content) and forked repos, which aren't presented as his own work.

## Remaining limits / suggestions
- The blind score shows roughly 1 in 10 brand-new phrasings can still miss. Logging real visitor queries that hit the fallback (kept local, or opt-in) would be the best source for the next round.

## Follow-up (2026-12-04)
- Splandesk Canvas stays in the KB with no repository link and no fork/penecho reference (a test enforces this).
- Overlap of the two roles is now explained: he is full-time ML Engineer at Molecular Connections and, for now, manages Eminent AI Labs' operations on the side as Founder & CTO (new `dual-role-qa`, updated current-role and Eminent answers).
- **Performance**: antd is no longer loaded on first visit. The first page used Tag, Progress, Timeline, Space, Popover, Select, Switch and @ant-design/icons; these are replaced by small Tailwind components (`src/components/lite.tsx`), a Radix popover, a native select and lucide/inline-SVG icons. antd now loads only when the owner opens KB Studio. First-load JS went from ~1,030 kB (331 kB gzipped) to ~516 kB (168 kB gzipped).
