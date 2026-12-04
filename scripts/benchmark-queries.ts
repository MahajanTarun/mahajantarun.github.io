import initialKbData from "../public/kb/tarun-kb.json";
import { runBotTurn, type BotMemory } from "../src/engine/pybotEngine";
import type { TarunKnowledgeBase } from "../src/types/kb";

const kb = initialKbData as unknown as TarunKnowledgeBase;

interface TestCase {
  id: number;
  category: string;
  query: string;
  expectedKeywords: string[];
  undesiredKeywords?: string[];
}

const testCases: TestCase[] = [
  // 1. Identity & Bio
  { id: 1, category: "Bio", query: "Who is Tarun Mahajan?", expectedKeywords: ["Founder", "CTO", "Eminent AI Labs"] },
  { id: 2, category: "Bio", query: "Tell me about yourself", expectedKeywords: ["Tarun", "AI/ML", "Eminent AI Labs"] },
  { id: 3, category: "Bio", query: "Who are you?", expectedKeywords: ["Tarun", "Knowledge Base", "Eminent AI"] },
  { id: 4, category: "Bio", query: "Introduce yourself", expectedKeywords: ["Tarun", "Founder", "CTO"] },
  { id: 5, category: "Bio", query: "What is your background?", expectedKeywords: ["AI/ML", "experience", "Eminent AI"] },
  { id: 6, category: "Bio", query: "What is your headline / tagline?", expectedKeywords: ["challenges", "technologies"] },
  { id: 7, category: "Bio", query: "Where are you based?", expectedKeywords: ["India", "Bengaluru", "Ahmedabad"] },
  { id: 8, category: "Bio", query: "Where do you live?", expectedKeywords: ["India", "Bengaluru", "Ahmedabad"] },
  { id: 9, category: "Bio", query: "What is your location?", expectedKeywords: ["India", "Bengaluru", "Ahmedabad"] },
  { id: 10, category: "Bio", query: "What is your current role?", expectedKeywords: ["Founder", "CTO", "Eminent AI Labs"] },
  { id: 11, category: "Bio", query: "What is your current company?", expectedKeywords: ["Eminent AI Labs"] },
  { id: 12, category: "Bio", query: "How many years of experience do you have?", expectedKeywords: ["6+ years"] },
  { id: 13, category: "Bio", query: "Summary of your profile", expectedKeywords: ["Eminent AI Labs", "AI/ML"] },
  { id: 14, category: "Bio", query: "Why should someone hire Tarun?", expectedKeywords: ["Databricks", "RAG", "MLOps"] },
  { id: 15, category: "Bio", query: "What are your core strengths?", expectedKeywords: ["production AI", "RAG", "MLOps"] },

  // 2. Eminent AI Labs
  { id: 16, category: "Eminent AI", query: "What is Eminent AI Labs?", expectedKeywords: ["Eminent AI Labs", "eminentailabs.com"] },
  { id: 17, category: "Eminent AI", query: "Tell me about Eminent AI", expectedKeywords: ["Eminent AI Labs", "Founder & CTO"] },
  { id: 18, category: "Eminent AI", query: "Is Tarun a founder?", expectedKeywords: ["Founder & CTO", "Eminent AI Labs"] },
  { id: 19, category: "Eminent AI", query: "Is Tarun the CTO of Eminent AI Labs?", expectedKeywords: ["CTO", "Eminent AI Labs"] },
  { id: 20, category: "Eminent AI", query: "What does Eminent AI Labs do?", expectedKeywords: ["AI", "RAG", "applied AI"] },
  { id: 21, category: "Eminent AI", query: "What is the website for Eminent AI Labs?", expectedKeywords: ["eminentailabs.com"] },
  { id: 22, category: "Eminent AI", query: "Eminent AI LinkedIn", expectedKeywords: ["linkedin.com/company/eminent-ai-labs"] },

  // 3. Work Experience
  { id: 23, category: "Experience", query: "What is your work experience?", expectedKeywords: ["Molecular Connections", "Infomize", "Geeky Bee", "HUPP"] },
  { id: 24, category: "Experience", query: "Show me your career history", expectedKeywords: ["Molecular Connections", "Eminent AI Labs"] },
  { id: 25, category: "Experience", query: "What did you do at Molecular Connections?", expectedKeywords: ["Molecular Connections", "RAG", "Databricks"] },
  { id: 26, category: "Experience", query: "Tell me about Molecular Connections PVT LTD", expectedKeywords: ["Molecular Connections", "Machine Learning Engineer"] },
  { id: 27, category: "Experience", query: "What was your role at Infomize Technologies?", expectedKeywords: ["Infomize", "HubBroker", "ML Engineer", "Team Leader"] },
  { id: 28, category: "Experience", query: "What did you do at HubBroker?", expectedKeywords: ["HubBroker", "PDF", "Databricks"] },
  { id: 29, category: "Experience", query: "What did you do at Geeky Bee AI?", expectedKeywords: ["Geeky Bee", "Computer Vision", "MobileNet", "TensorFlow Lite"] },
  { id: 30, category: "Experience", query: "Tell me about your time at HUPP Technologies", expectedKeywords: ["HUPP", "JavaScript", "Angular", "Full Stack"] },
  { id: 31, category: "Experience", query: "Have you led a team before?", expectedKeywords: ["Team Leader", "mentored"] },
  { id: 32, category: "Experience", query: "What life sciences experience do you have?", expectedKeywords: ["Molecular Connections", "pharmaceutical", "clinical"] },
  { id: 33, category: "Experience", query: "What experience do you have with demand forecasting?", expectedKeywords: ["Demand Forecasting", "ARIMA", "Prophet", "XGBoost", "LSTM"] },

  // 4. Projects
  { id: 34, category: "Projects", query: "Show me your projects", expectedKeywords: ["PyBot", "RDP-Link", "Splandesk"], undesiredKeywords: ["penecho"] },
  { id: 35, category: "Projects", query: "What projects have you built?", expectedKeywords: ["PyBot", "RDP-Link"] },
  { id: 36, category: "Projects", query: "What are your recent 2026 projects?", expectedKeywords: ["2026", "PyBot", "RDP-Link"] },
  { id: 37, category: "Projects", query: "Tell me about PyBot", expectedKeywords: ["PyBot", "Python", "no weights", "rule"] },
  { id: 38, category: "Projects", query: "What is PyBot repo?", expectedKeywords: ["github.com/MahajanTarun/pybot"] },
  { id: 39, category: "Projects", query: "Tell me about RDP-Link", expectedKeywords: ["RDP-Link", "remote desktop", "cross-platform"] },
  { id: 40, category: "Projects", query: "What is RDP Link?", expectedKeywords: ["RDP-Link", "remote desktop"] },
  { id: 41, category: "Projects", query: "What is SplitTrack AI?", expectedKeywords: ["SplitTrack AI", "Demucs", "lyrics"] },
  { id: 42, category: "Projects", query: "Tell me about Orbit Habit Tracker", expectedKeywords: ["Orbit", "habit", "task tracker"] },
  { id: 43, category: "Projects", query: "What is Voice-Bot-App?", expectedKeywords: ["Voice-Bot-App", "Lead Qualifier", "Loan"] },
  { id: 44, category: "Projects", query: "Tell me about the HP 1020 Mac project", expectedKeywords: ["HP LaserJet 1020", "CUPS", "macOS"] },
  { id: 45, category: "Projects", query: "What is PDF Unlocker?", expectedKeywords: ["PDF Unlocker", "passwords", "offline"] },
  { id: 46, category: "Projects", query: "What is No_2_Hinglish?", expectedKeywords: ["No_2_Hinglish", "Hinglish", "numbers"] },
  { id: 47, category: "Projects", query: "Tell me about the 3D Printer & Robotic Arm", expectedKeywords: ["3D Printer", "Robotic Arm", "RepRap", "Marlin", "Fusion 360"] },
  { id: 48, category: "Projects", query: "Tell me about SMART HOUSE IoT project", expectedKeywords: ["SMART HOUSE", "Arduino", "NodeMCU", "ESP8266"] },
  { id: 49, category: "Projects", query: "What is the 3D Rubik's Cube JavaFX project?", expectedKeywords: ["Rubik", "JavaFX", "3D"] },
  { id: 50, category: "Projects", query: "Tell me about your computer vision projects", expectedKeywords: ["Tokyo", "MediaPipe", "Face-Swap", "DragGAN"] },
  { id: 51, category: "Projects", query: "Do you have open source repositories on GitHub?", expectedKeywords: ["55+", "github.com/MahajanTarun"] },

  // 5. Technical Skills
  { id: 52, category: "Skills", query: "What skills do you have?", expectedKeywords: ["Generative AI", "Databricks", "Python", "PyTorch"] },
  { id: 53, category: "Skills", query: "What is your tech stack?", expectedKeywords: ["Python", "Databricks", "PyTorch"] },
  { id: 54, category: "Skills", query: "Do you know Python?", expectedKeywords: ["Python", "Yes"] },
  { id: 55, category: "Skills", query: "Do you know Databricks?", expectedKeywords: ["Databricks", "PySpark", "MLflow"] },
  { id: 56, category: "Skills", query: "What experience do you have with PySpark?", expectedKeywords: ["PySpark", "Databricks"] },
  { id: 57, category: "Skills", query: "Do you know PyTorch?", expectedKeywords: ["PyTorch", "MMDetection"] },
  { id: 58, category: "Skills", query: "Do you know TensorFlow?", expectedKeywords: ["TensorFlow", "TensorFlow Lite"] },
  { id: 59, category: "Skills", query: "What experience do you have with OpenCV?", expectedKeywords: ["OpenCV", "Computer Vision"] },
  { id: 60, category: "Skills", query: "Do you know Scikit-Learn?", expectedKeywords: ["Scikit-Learn"] },
  { id: 61, category: "Skills", query: "Have you worked with MLflow?", expectedKeywords: ["MLflow", "tracking"] },
  { id: 62, category: "Skills", query: "What experience do you have with Delta Lake?", expectedKeywords: ["Delta Lake"] },
  { id: 63, category: "Skills", query: "Do you know Docker?", expectedKeywords: ["Docker"] },
  { id: 64, category: "Skills", query: "Do you know AWS?", expectedKeywords: ["AWS"] },
  { id: 65, category: "Skills", query: "Do you know Azure?", expectedKeywords: ["Azure", "AzureML"] },
  { id: 66, category: "Skills", query: "What backend frameworks do you use?", expectedKeywords: ["FastAPI", "Flask", "Node.js"] },
  { id: 67, category: "Skills", query: "Do you know FastAPI?", expectedKeywords: ["FastAPI"] },
  { id: 68, category: "Skills", query: "Do you know React?", expectedKeywords: ["React"] },
  { id: 69, category: "Skills", query: "Do you know Angular?", expectedKeywords: ["Angular"] },
  { id: 70, category: "Skills", query: "Can you code in Java?", expectedKeywords: ["Java"] },
  { id: 71, category: "Skills", query: "Can you code in C++?", expectedKeywords: ["C++"] },
  { id: 72, category: "Skills", query: "Do you know SQL?", expectedKeywords: ["SQL"] },
  { id: 73, category: "Skills", query: "What NLP libraries do you know?", expectedKeywords: ["SpaCy", "Transformers", "NLTK"] },
  { id: 74, category: "Skills", query: "What Computer Vision libraries do you know?", expectedKeywords: ["OpenCV", "MMDetection", "MediaPipe"] },
  { id: 75, category: "Skills", query: "What vector databases have you used?", expectedKeywords: ["Vector Databases", "embeddings"] },
  { id: 76, category: "Skills", query: "What MLOps tools do you use?", expectedKeywords: ["MLflow", "Databricks", "CI/CD", "ZenML", "Docker"] },

  // 6. GenAI & RAG Specifics (where bot previously gave wrong reply about itself)
  { id: 77, category: "GenAI", query: "What is your experience in GenAI?", expectedKeywords: ["RAG", "LLMs", "agentic"], undesiredKeywords: ["Zero LLMs, zero API keys"] },
  { id: 78, category: "GenAI", query: "What LLM models and tools do you use?", expectedKeywords: ["LLM", "RAG", "transformers"], undesiredKeywords: ["Zero LLMs, zero API keys"] },
  { id: 79, category: "GenAI", query: "Tell me about your RAG applications", expectedKeywords: ["RAG", "Databricks", "pharmaceutical"] },
  { id: 80, category: "GenAI", query: "Have you built Agentic AI systems?", expectedKeywords: ["Agentic AI", "Eminent AI Labs"] },
  { id: 81, category: "GenAI", query: "What is your approach to prompt engineering?", expectedKeywords: ["Prompt Engineering", "evaluation"] },

  // 7. Education & Academics
  { id: 82, category: "Education", query: "What is your education?", expectedKeywords: ["Gujarat Technological University", "GTU", "B.E."] },
  { id: 83, category: "Education", query: "Where did you study?", expectedKeywords: ["Gujarat Technological University", "GTU"] },
  { id: 84, category: "Education", query: "Which college did you go to?", expectedKeywords: ["Gujarat Technological University", "GTU"] },
  { id: 85, category: "Education", query: "What degree do you have?", expectedKeywords: ["B.E. in Computer Science", "Engineering"] },
  { id: 86, category: "Education", query: "What was your CGPA / grade?", expectedKeywords: ["7.8"] },
  { id: 87, category: "Education", query: "When did you graduate?", expectedKeywords: ["2018"] },

  // 8. Certifications & Awards
  { id: 88, category: "Certifications", query: "What certifications do you have?", expectedKeywords: ["Deep Learning Specialization", "Stanford", "Andrew Ng"] },
  { id: 89, category: "Certifications", query: "Did you complete Andrew Ng's courses?", expectedKeywords: ["Coursera", "Stanford", "deeplearning.ai"] },
  { id: 90, category: "Certifications", query: "Tell me about your Deep Learning certificate", expectedKeywords: ["Coursera", "deeplearning.ai", "Andrew Ng"] },
  { id: 91, category: "Certifications", query: "Tell me about your Stanford ML certificate", expectedKeywords: ["Stanford Online", "Andrew Ng"] },
  { id: 92, category: "Certifications", query: "What awards have you received?", expectedKeywords: ["TOPS", "JAVA", "CodeVita"] },

  // 9. Contact & Socials
  { id: 93, category: "Contact", query: "What is your email address?", expectedKeywords: ["tarunm201412@gmail.com"] },
  { id: 94, category: "Contact", query: "What is your phone number?", expectedKeywords: ["+91 9601151703"] },
  { id: 95, category: "Contact", query: "What is your LinkedIn profile?", expectedKeywords: ["linkedin.com/in/tarunmahajan2017"] },
  { id: 96, category: "Contact", query: "What is your GitHub profile?", expectedKeywords: ["github.com/MahajanTarun"] },
  { id: 97, category: "Contact", query: "How can I contact Tarun?", expectedKeywords: ["tarunm201412@gmail.com", "LinkedIn"] },
  { id: 98, category: "Contact", query: "Can I download your CV / resume?", expectedKeywords: ["Tarun_Mahajan_CV_2026.pdf", "CV"] },
  { id: 99, category: "Contact", query: "What is your personal website?", expectedKeywords: ["mahajantarun.github.io"] },

  // 10. Hiring / Freelance / Consulting
  { id: 100, category: "Hiring", query: "Can I hire Tarun?", expectedKeywords: ["consulting", "collaborations", "Eminent AI Labs"] },
  { id: 101, category: "Hiring", query: "Are you available for consulting or freelance?", expectedKeywords: ["Open to AI/ML consulting", "availability"] },
  { id: 102, category: "Hiring", query: "How can we collaborate with Eminent AI Labs?", expectedKeywords: ["tarunm201412@gmail.com", "eminentailabs.com"] },

  // 11. Hobbies & Hardware
  { id: 103, category: "Hobbies", query: "What are your hobbies?", expectedKeywords: ["half programmer, half hobbyist", "3D printers", "IoT"] },
  { id: 104, category: "Hobbies", query: "What do you do outside work?", expectedKeywords: ["hobbyist", "hardware", "IoT"] },
  { id: 105, category: "Hobbies", query: "Do you build hardware or DIY electronics?", expectedKeywords: ["Arduino", "3D printers", "ESP8266"] },

  // 12. Bot Architecture (Asking about the bot itself)
  { id: 106, category: "Bot Meta", query: "How does this bot work?", expectedKeywords: ["Zero LLMs", "PyBot", "rule"] },
  { id: 107, category: "Bot Meta", query: "Are you ChatGPT?", expectedKeywords: ["Zero LLMs", "locally in your browser", "PyBot"] },
  { id: 108, category: "Bot Meta", query: "Is this chatbot running an LLM?", expectedKeywords: ["Zero LLMs", "rule", "deterministic"] },

  // 13. Conversational / Small Talk / Memory
  { id: 109, category: "Chat", query: "Hello there!", expectedKeywords: ["Hi", "Knowledge Base"] },
  { id: 110, category: "Chat", query: "Good morning", expectedKeywords: ["Hi", "Tarun"] },
  { id: 111, category: "Chat", query: "Thank you so much!", expectedKeywords: ["welcome"] },
  { id: 112, category: "Chat", query: "Bye bye", expectedKeywords: ["Bye"] },

  // 14. Curated Technical Deep Dives
  { id: 113, category: "Deep Dive", query: "How do you evaluate RAG applications?", expectedKeywords: ["MRR", "NDCG", "faithfulness", "ground-truth"] },
  { id: 114, category: "Deep Dive", query: "How do you do MLOps on Databricks?", expectedKeywords: ["Delta Lake", "MLflow", "Databricks Jobs", "CI/CD"] },
  { id: 115, category: "Deep Dive", query: "Tell me about PDF 3.0", expectedKeywords: ["PDF 3.0", "MMDetection", "SpaCy", "30,000+"] },
  { id: 116, category: "Deep Dive", query: "How does compound image analysis work?", expectedKeywords: ["Compound Image Analysis", "OpenCV", "molecular structures", "caption"] },
  { id: 117, category: "Deep Dive", query: "What is your demand forecasting methodology?", expectedKeywords: ["ARIMA", "Prophet", "XGBoost", "LSTM", "RMSE", "MAPE"] },
  { id: 118, category: "Deep Dive", query: "Tell me about AI generated text detection", expectedKeywords: ["perplexity", "burstiness", "transformer"] },
  { id: 119, category: "Deep Dive", query: "Tell me about sentence conversion", expectedKeywords: ["active", "passive", "SpaCy", "rule-based"] },
  { id: 120, category: "Deep Dive", query: "How do you analyze patents with AI?", expectedKeywords: ["infringement", "prior-art", "masking"] },
  { id: 121, category: "Deep Dive", query: "Tell me about vehicle license plate detection", expectedKeywords: ["license plates", "OpenCV", "OCR", "Geeky Bee"] },
  { id: 122, category: "Deep Dive", query: "Tell me about pose estimation with audio guidance", expectedKeywords: ["MobileNet V2-CPM", "TensorFlow Lite", "posture correction", "audio"] },
  { id: 123, category: "Deep Dive", query: "How does RDP-Link work under the hood?", expectedKeywords: ["RDP-Link", "self-hosted relay", "remote desktop", "LAN"] },
  { id: 124, category: "Deep Dive", query: "What is Splandesk Canvas?", expectedKeywords: ["Splandesk Canvas", "shared infinite canvas", "equations", "diagrams"], undesiredKeywords: ["penecho", "fork"] },
  { id: 125, category: "Deep Dive", query: "Tell me about HP 1020 Mac driver", expectedKeywords: ["HP LaserJet 1020", "CUPS", "macOS"] },
  { id: 126, category: "Deep Dive", query: "Tell me about PDF Unlocker", expectedKeywords: ["PDF Unlocker App", "offline", "decrypt"] },
  { id: 127, category: "Deep Dive", query: "Tell me about No 2 Hinglish", expectedKeywords: ["No_2_Hinglish", "Hinglish", "Arabic numerals"] },
  { id: 128, category: "Deep Dive", query: "PyBot vs LLM", expectedKeywords: ["Zero Cost", "Zero Latency", "Zero Hallucinations", "100% Privacy"] },
  { id: 129, category: "Deep Dive", query: "PyTorch vs TensorFlow", expectedKeywords: ["PyTorch", "MMDetection", "TensorFlow Lite"] },
  { id: 130, category: "Deep Dive", query: "Why Databricks for ML?", expectedKeywords: ["unified lakehouse", "PySpark", "Delta Lake", "MLflow"] },
  { id: 131, category: "Deep Dive", query: "What are your consulting engagement models?", expectedKeywords: ["Eminent AI Labs", "AI Architecture", "Fractional CTO"] },
  { id: 132, category: "Deep Dive", query: "Can Tarun be our fractional CTO?", expectedKeywords: ["Fractional CTO", "Eminent AI Labs", "AI roadmap"] },
  { id: 133, category: "Deep Dive", query: "Where can I see your code?", expectedKeywords: ["github.com/MahajanTarun", "55+ public repositories"] },
  { id: 134, category: "Deep Dive", query: "What is your engineering philosophy?", expectedKeywords: ["Addicted to challenges", "simplest", "rigorous evaluation"] },

  // 15. Typo Tolerance & Chat-speak
  { id: 135, category: "Typo Tolerance", query: "tell me abt pytoch", expectedKeywords: ["PyTorch", "MMDetection"] },
  { id: 136, category: "Typo Tolerance", query: "do u know databrcks", expectedKeywords: ["Databricks", "PySpark", "MLflow"] },
  { id: 137, category: "Typo Tolerance", query: "tell me about eminet ai labs", expectedKeywords: ["Eminent AI Labs", "Founder & CTO"] },
  { id: 138, category: "Typo Tolerance", query: "how to contct tarun", expectedKeywords: ["tarunm201412@gmail.com", "+91 9601151703"] },
  { id: 139, category: "Typo Tolerance", query: "can i see ur resme", expectedKeywords: ["Tarun_Mahajan_CV_2026.pdf"] },
  { id: 140, category: "Typo Tolerance", query: "what are his skils", expectedKeywords: ["Generative AI", "Databricks", "Python"] },

  // 16. Slash Commands & Quick Helpers
  { id: 141, category: "Commands", query: "/help", expectedKeywords: ["PyBot", "Experience", "Projects", "Skills", "Academics", "Contact"] },
  { id: 142, category: "Commands", query: "what can i ask", expectedKeywords: ["PyBot", "Experience", "Projects", "Skills"] },
  { id: 143, category: "Commands", query: "/random", expectedKeywords: ["Engineering Fact"] },
  { id: 144, category: "Commands", query: "/projects", expectedKeywords: ["featured projects", "PyBot", "RDP-Link"] },
  { id: 145, category: "Commands", query: "/contact", expectedKeywords: ["tarunm201412@gmail.com", "+91 9601151703"] }
];

console.log(`Running benchmark on ${testCases.length} queries...`);

let passed = 0;
let failed = 0;
const failures: Array<{ test: TestCase; actualReply: string; module: string; reason: string }> = [];

for (const tc of testCases) {
  const mem: BotMemory = { turns: [] };
  const res = runBotTurn(tc.query, mem, kb);
  const replyLower = res.reply.toLowerCase();

  let ok = true;
  let reason = "";

  for (const kw of tc.expectedKeywords) {
    if (!replyLower.includes(kw.toLowerCase())) {
      ok = false;
      reason += `Missing keyword: "${kw}". `;
    }
  }

  if (tc.undesiredKeywords) {
    for (const ukw of tc.undesiredKeywords) {
      if (replyLower.includes(ukw.toLowerCase())) {
        ok = false;
        reason += `Contains undesired keyword: "${ukw}". `;
      }
    }
  }

  if (ok) {
    passed++;
  } else {
    failed++;
    failures.push({
      test: tc,
      actualReply: res.reply,
      module: res.module,
      reason: reason.trim(),
    });
  }
}

console.log(`\n========================================`);
console.log(`BENCHMARK RESULTS:`);
console.log(`Total: ${testCases.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Pass Rate: ${((passed / testCases.length) * 100).toFixed(1)}%`);
console.log(`========================================\n`);

console.log(`Top Failures (${Math.min(failures.length, 25)}):`);
failures.slice(0, 25).forEach((f) => {
  console.log(`[#${f.test.id}] Q: "${f.test.query}"`);
  console.log(`   Module: ${f.module} | Reason: ${f.reason}`);
  console.log(`   Reply preview: "${f.actualReply.slice(0, 100)}..."`);
});
