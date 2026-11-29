import { useEffect, useRef, useState } from "react";
import {
  ClearOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  GithubOutlined,
  GlobalOutlined,
  LinkedinOutlined,
  LockOutlined,
  MailOutlined,
  RobotOutlined,
  SendOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { ConfigProvider, Spin, Switch, Tag, Tooltip as AntTooltip, theme as antTheme } from "antd";
import { Moon, Sparkles, Sun, Terminal, User } from "lucide-react";
import { OwnerKbStudio } from "@/components/OwnerKbStudio";
import { type PixelBotState, PixelStage } from "@/components/PixelStage";
import { RichBotCards } from "@/components/RichBotCards";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { type BotMemory, type BotTurnResult, runBotTurn } from "@/engine/pybotEngine";
import type { TarunKnowledgeBase } from "@/types/kb";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  turn?: BotTurnResult;
  timestamp: string;
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

const QUICK_TOPICS = [
  { label: "About Tarun", prompt: "Who is Tarun Mahajan?" },
  { label: "Eminent AI Labs", prompt: "Tell me about Eminent AI Labs" },
  { label: "Experience", prompt: "What is his work experience?" },
  { label: "2026 Projects", prompt: "Show me his 2025–2026 projects" },
  { label: "Skills", prompt: "What tech stack & skills does he have?" },
  { label: "Contact", prompt: "How can I contact Tarun?" },
];

export function App() {
  const [kb, setKb] = useState<TarunKnowledgeBase | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
  });
  const [showTrace, setShowTrace] = useState<boolean>(true);
  const [studioOpen, setStudioOpen] = useState<boolean>(() => window.location.hash === "#admin");

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [botState, setBotState] = useState<PixelBotState>("idle");
  const [greetTrigger, setGreetTrigger] = useState<number>(0);
  const [activeTopic, setActiveTopic] = useState<string | undefined>(undefined);

  const memoryRef = useRef<BotMemory>({ turns: [] });
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    fetch(`/kb/tarun-kb.json?v=${Date.now()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load Knowledge Base (${res.status})`);
        return res.json() as Promise<TarunKnowledgeBase>;
      })
      .then((data) => {
        setKb(data);
        setMessages([
          {
            id: "welcome",
            role: "bot",
            text: `Hi! I'm **${data.profile.name}** (${data.profile.headline}).\n\nThis interactive profile runs on a **100% client-side, zero-LLM** rule & Knowledge Base engine inspired by my **PyBot** repo. Watch the Live Pixel Stage react as we chat — ask me about **Eminent AI Labs**, my **6+ years in AI/ML**, **projects**, or **contact details**!`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            turn: {
              reply: "",
              module: "welcome",
              score: 1,
              followUps: data.suggestedPrompts,
              candidates: [],
            },
          },
        ]);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load Knowledge Base.");
      });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (overrideText?: string) => {
    const query = (overrideText ?? input).trim();
    if (!query || !kb) return;

    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setInput("");
    setBotState("thinking");

    window.setTimeout(() => {
      const result = runBotTurn(query, memoryRef.current, kb);
      const botMsg: ChatMessage = {
        id: `b-${Date.now() + 1}`,
        role: "bot",
        text: result.reply,
        turn: result,
        timestamp: now,
      };

      setMessages((prev) => [...prev, botMsg]);
      setActiveTopic(memoryRef.current.activeTopic);
      if (result.module === "greetings") {
        setGreetTrigger((g) => g + 1);
      }

      setBotState("speaking");
      const speakMs = Math.min(3600, Math.max(1400, result.reply.length * 14));
      speakTimerRef.current = window.setTimeout(() => {
        setBotState("idle");
      }, speakMs);
    }, 240);
  };

  const handleReset = () => {
    if (!kb) return;
    memoryRef.current = { turns: [] };
    setBotState("idle");
    setActiveTopic(undefined);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "bot",
        text: `Conversation memory cleared! Ask me anything about **${kb.profile.name}** — Eminent AI Labs, projects, experience, skills, or contact details.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        turn: {
          reply: "",
          module: "reset",
          score: 1,
          followUps: kb.suggestedPrompts,
          candidates: [],
        },
      },
    ]);
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-destructive">Knowledge Base Load Error</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">{loadError}</CardContent>
        </Card>
      </div>
    );
  }

  if (!kb) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <Spin size="large" />
        <p className="text-sm text-muted-foreground">Loading Tarun&apos;s Knowledge Base...</p>
      </div>
    );
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      }}
    >
      <TooltipProvider>
        <div className="min-h-screen lg:h-screen flex flex-col bg-background text-foreground">
          {/* Top Living Header Bar */}
          <header className="border-b bg-card/70 backdrop-blur-sm sticky top-0 z-20 shrink-0">
            <div className="max-w-7xl mx-auto px-3 md:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="size-9 border shrink-0">
                  <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
                  <AvatarFallback>TM</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm truncate">{kb.profile.name}</span>
                    <Tag color="green" className="m-0 text-[10px] leading-4 hidden sm:inline-flex">
                      LIVE · NO-LLM
                    </Tag>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">
                    Founder &amp; CTO · Eminent AI Labs · {kb.profile.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {kb.profile.linkedin && (
                  <Button variant="ghost" size="sm" asChild className="h-8 px-2 text-xs hidden sm:inline-flex">
                    <a href={kb.profile.linkedin} target="_blank" rel="noreferrer">
                      <LinkedinOutlined className="mr-1" /> LinkedIn
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="sm" asChild className="h-8 px-2 text-xs hidden sm:inline-flex">
                  <a href={kb.profile.github} target="_blank" rel="noreferrer">
                    <GithubOutlined className="mr-1" /> GitHub
                  </a>
                </Button>
                {kb.profile.companyWebsite && (
                  <Button variant="ghost" size="sm" asChild className="h-8 px-2 text-xs hidden md:inline-flex">
                    <a href={kb.profile.companyWebsite} target="_blank" rel="noreferrer">
                      <GlobalOutlined className="mr-1" /> Eminent AI
                    </a>
                  </Button>
                )}
                <Button variant="outline" size="sm" asChild className="h-8 px-2.5 text-xs">
                  <a href={kb.profile.resumeUrl} target="_blank" rel="noreferrer">
                    <DownloadOutlined className="mr-1" /> CV 2026
                  </a>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setStudioOpen(true)}
                >
                  <LockOutlined className="mr-1" /> KB Studio
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => setDarkMode((d) => !d)}
                  aria-label="Toggle theme"
                >
                  {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </Button>
              </div>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 min-h-0 max-w-7xl w-full mx-auto p-3 md:p-4 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4">
            {/* Left Column: Pixel Animator + Quick Topics + Bio */}
            <aside className="flex flex-col gap-3 lg:overflow-y-auto lg:pr-1">
              <PixelStage
                state={botState}
                greetTrigger={greetTrigger}
                darkMode={darkMode}
                activeTopic={activeTopic}
              />

              {/* Quick Topic Pills */}
              <Card className="shadow-none">
                <CardContent className="p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Quick Ask
                    </span>
                    <Badge variant="secondary" className="text-[10px] font-normal gap-1">
                      <ThunderboltOutlined /> PyBot Rules
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TOPICS.map((t) => (
                      <Button
                        key={t.label}
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs rounded-full"
                        onClick={() => handleSend(t.prompt)}
                      >
                        {t.label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* About & Contact Summary (Desktop) */}
              <Card className="shadow-none hidden lg:block">
                <CardContent className="p-3.5 flex flex-col gap-2.5">
                  <p className="text-xs text-muted-foreground leading-relaxed">{kb.profile.bio}</p>
                  <Separator />
                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <EnvironmentOutlined /> {kb.profile.location}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MailOutlined />{" "}
                      <a href={`mailto:${kb.profile.email}`} className="hover:underline">
                        {kb.profile.email}
                      </a>
                    </div>
                  </div>
                  <div className="text-[11px] text-muted-foreground pt-1">
                    KB v{kb.version} · Updated {kb.lastUpdated}
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* Right Column: Interactive Chat Stream */}
            <section className="flex flex-col min-h-[520px] lg:min-h-0">
              <Card className="flex-1 flex flex-col min-h-0 shadow-none overflow-hidden">
                {/* Chat Subheader */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b bg-muted/30 shrink-0">
                  <div className="flex items-center gap-2">
                    <RobotOutlined className="text-primary" />
                    <span className="text-xs font-semibold">Interactive Knowledge Base Chat</span>
                    <span className="text-[11px] text-muted-foreground hidden sm:inline">
                      · {kb.projects.length} projects · {kb.experience.length} roles
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AntTooltip title="Show PyBot rule module & score under replies">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Terminal className="size-3.5" />
                        <span className="hidden sm:inline">Trace</span>
                        <Switch size="small" checked={showTrace} onChange={setShowTrace} />
                      </div>
                    </AntTooltip>
                    <Button variant="ghost" size="sm" onClick={handleReset} className="h-7 px-2 text-xs">
                      <ClearOutlined className="mr-1" /> Reset
                    </Button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
                  {messages.map((msg, idx) => {
                    const isUser = msg.role === "user";
                    const isLatestBot = !isUser && idx === messages.length - 1;

                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                      >
                        {!isUser && (
                          <Avatar className="size-7 mt-0.5 shrink-0 border">
                            <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
                            <AvatarFallback>TM</AvatarFallback>
                          </Avatar>
                        )}

                        <div
                          className={`flex flex-col max-w-[90%] md:max-w-[80%] ${
                            isUser ? "items-end" : "items-start"
                          }`}
                        >
                          <div
                            className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                              isUser
                                ? "bg-primary text-primary-foreground rounded-tr-sm"
                                : "bg-muted/70 text-foreground rounded-tl-sm border border-border/50"
                            }`}
                          >
                            {isUser ? msg.text : renderFormattedText(msg.text)}
                          </div>

                          {!isUser && msg.turn?.cards && msg.turn.cards.length > 0 && (
                            <div className="w-full">
                              <RichBotCards
                                cards={msg.turn.cards}
                                onQuickAsk={(p) => handleSend(p)}
                              />
                            </div>
                          )}

                          {!isUser && showTrace && msg.turn && msg.turn.module !== "welcome" && (
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px] text-muted-foreground">
                              <Badge variant="outline" className="text-[10px] py-0 h-5 font-mono">
                                module: {msg.turn.module}
                              </Badge>
                              <Badge variant="outline" className="text-[10px] py-0 h-5 font-mono">
                                score: {msg.turn.score.toFixed(2)}
                              </Badge>
                              {msg.turn.candidates.length > 1 && (
                                <span className="text-[10px]">
                                  ({msg.turn.candidates.length} candidates)
                                </span>
                              )}
                            </div>
                          )}

                          {isLatestBot && msg.turn?.followUps && msg.turn.followUps.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              {msg.turn.followUps.map((prompt) => (
                                <Button
                                  key={prompt}
                                  variant="outline"
                                  size="sm"
                                  className="h-7 px-2.5 text-xs rounded-full bg-background hover:bg-accent"
                                  onClick={() => handleSend(prompt)}
                                >
                                  <Sparkles className="size-3 mr-1 text-amber-500" />
                                  {prompt}
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>

                        {isUser && (
                          <div className="size-7 mt-0.5 shrink-0 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
                            <User className="size-3.5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                <Separator />

                {/* Composer */}
                <form
                  className="p-3 bg-card/60 flex items-center gap-2 shrink-0"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                >
                  <Input
                    value={input}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInput(val);
                      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
                      if (val.trim().length > 0) {
                        setBotState("listening");
                        typingTimerRef.current = window.setTimeout(() => {
                          setBotState((cur) => (cur === "listening" ? "idle" : cur));
                        }, 1500);
                      } else {
                        setBotState("idle");
                      }
                    }}
                    placeholder="Ask anything about Tarun, Eminent AI Labs, projects, or skills..."
                    className="flex-1 h-10 bg-background"
                  />
                  <Button type="submit" size="default" disabled={!input.trim()} className="h-10 px-4">
                    <SendOutlined className="mr-1.5" />
                    Send
                  </Button>
                </form>
              </Card>
            </section>
          </main>

          <OwnerKbStudio
            open={studioOpen}
            onClose={() => setStudioOpen(false)}
            kb={kb}
            onApplyKb={(nextKb) => setKb(nextKb)}
          />
        </div>
      </TooltipProvider>
    </ConfigProvider>
  );
}

export default App;
