import { useEffect, useRef, useState } from "react";
import {
  ClearOutlined,
  DownloadOutlined,
  GithubOutlined,
  GlobalOutlined,
  LinkedinOutlined,
  LockOutlined,
  SendOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import {
  ConfigProvider,
  Popover,
  Segmented,
  Spin,
  Switch,
  Tag,
  theme as antTheme,
} from "antd";
import { Moon, Sparkles, Sun, Terminal, User } from "lucide-react";
import { OwnerKbStudio } from "@/components/OwnerKbStudio";
import {
  type PixelBotState,
  type PixelPersona,
  type PixelScene,
  PixelWorldCanvas,
} from "@/components/PixelWorldCanvas";
import { RichBotCards } from "@/components/RichBotCards";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

const SKY_BACKDROPS: Record<PixelScene, { dark: string; light: string; label: string }> = {
  skyline: {
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-indigo-50/70 to-slate-100",
    label: "City Skyline",
  },
  mountains: {
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/35 to-slate-900",
    light: "bg-gradient-to-b from-sky-100 via-emerald-50/50 to-slate-100",
    label: "Himalayan Peaks",
  },
  harbor: {
    dark: "bg-gradient-to-b from-slate-950 via-blue-950/60 to-slate-900",
    light: "bg-gradient-to-b from-cyan-50 via-sky-100/70 to-blue-50",
    label: "Harbor Bay",
  },
  desert: {
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/60 to-yellow-50",
    label: "Golden Dunes",
  },
  studio: {
    dark: "bg-gradient-to-b from-slate-950 via-cyan-950/45 to-slate-900",
    light: "bg-gradient-to-b from-cyan-50 via-slate-50 to-indigo-50",
    label: "AI Lab Orbit",
  },
};

const SCENE_ORDER: PixelScene[] = ["skyline", "mountains", "harbor", "desert", "studio"];

export function App() {
  const [kb, setKb] = useState<TarunKnowledgeBase | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
  });
  const [scene, setScene] = useState<PixelScene>("skyline");
  const [autoScene, setAutoScene] = useState<boolean>(true);
  const [persona, setPersona] = useState<PixelPersona>("tarun");
  const [showTrace, setShowTrace] = useState<boolean>(false);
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
    if (!autoScene) return;
    const timer = window.setInterval(() => {
      setScene((prev) => {
        const idx = SCENE_ORDER.indexOf(prev);
        return SCENE_ORDER[(idx + 1) % SCENE_ORDER.length];
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [autoScene]);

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
            text: `Hi! I'm **${data.profile.name}** — Founder & CTO at **Eminent AI Labs**.\n\nEverything here runs **100% locally in your browser** (zero LLMs) using my **PyBot** rule & Knowledge Base engine. Ask me anything below!`,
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
        text: `Memory cleared! Ask me anything about **${kb.profile.name}** — Eminent AI Labs, projects, experience, skills, or contact info.`,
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

  const skyClass = darkMode ? SKY_BACKDROPS[scene].dark : SKY_BACKDROPS[scene].light;

  const settingsContent = (
    <div className="w-64 flex flex-col gap-3 p-1">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Character</span>
        <Segmented
          block
          size="small"
          value={persona}
          onChange={(v) => setPersona(v as PixelPersona)}
          options={[
            { label: "Tarun", value: "tarun" },
            { label: "PyBot", value: "pybot" },
          ]}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Global Landscape</span>
          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
            Auto <Switch size="small" checked={autoScene} onChange={setAutoScene} />
          </span>
        </div>
        <Segmented
          block
          size="small"
          value={scene}
          onChange={(v) => {
            setAutoScene(false);
            setScene(v as PixelScene);
          }}
          options={[
            { label: "City", value: "skyline" },
            { label: "Peaks", value: "mountains" },
            { label: "Bay", value: "harbor" },
            { label: "Dunes", value: "desert" },
            { label: "Lab", value: "studio" },
          ]}
        />
      </div>

      <Separator />

      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5">
          <Terminal className="size-3.5" /> Engine Trace
        </span>
        <Switch size="small" checked={showTrace} onChange={setShowTrace} />
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5">
          {darkMode ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />} Dark Mode
        </span>
        <Switch size="small" checked={darkMode} onChange={setDarkMode} />
      </div>

      <Separator />

      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" size="sm" onClick={handleReset} className="flex-1 h-7 text-xs">
          <ClearOutlined className="mr-1" /> Reset Chat
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setStudioOpen(true)}
          className="flex-1 h-7 text-xs"
        >
          <LockOutlined className="mr-1" /> KB Studio
        </Button>
      </div>
    </div>
  );

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      }}
    >
      <TooltipProvider>
        <div className={`relative h-screen w-screen overflow-hidden transition-colors duration-1000 ${skyClass} text-foreground`}>
          {/* Full-Screen Pixel World */}
          <PixelWorldCanvas
            state={botState}
            scene={scene}
            persona={persona}
            darkMode={darkMode}
            greetTrigger={greetTrigger}
            activeTopic={activeTopic}
          />

          {/* Floating HUD & Cloud Conversation Layer */}
          <div className="relative z-10 h-full w-full flex flex-col justify-between p-3 md:p-5 pointer-events-none">
            {/* Top Floating HUD */}
            <header className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
              {/* Top-left identity pill */}
              <div className="flex items-center gap-2.5 rounded-full border bg-card/75 backdrop-blur-md px-3 py-1.5 shadow-sm">
                <Avatar className="size-8 border">
                  <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
                  <AvatarFallback>TM</AvatarFallback>
                </Avatar>
                <div className="leading-tight pr-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold">{kb.profile.name}</span>
                    <Tag color="green" className="m-0 text-[9px] leading-3.5 px-1.5 rounded-full">
                      NO-LLM
                    </Tag>
                    <Tag color="blue" className="m-0 text-[9px] leading-3.5 px-1.5 rounded-full hidden md:inline-flex">
                      {SKY_BACKDROPS[scene].label}
                    </Tag>
                  </div>
                  <p className="text-[10px] text-muted-foreground hidden sm:block">
                    Founder &amp; CTO · Eminent AI Labs
                  </p>
                </div>
              </div>

              {/* Top-right floating links & settings */}
              <div className="flex items-center gap-1 rounded-full border bg-card/75 backdrop-blur-md px-2 py-1 shadow-sm">
                {kb.profile.linkedin && (
                  <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full hidden sm:inline-flex">
                    <a href={kb.profile.linkedin} target="_blank" rel="noreferrer">
                      <LinkedinOutlined className="mr-1" /> LinkedIn
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full hidden sm:inline-flex">
                  <a href={kb.profile.github} target="_blank" rel="noreferrer">
                    <GithubOutlined className="mr-1" /> GitHub
                  </a>
                </Button>
                {kb.profile.companyWebsite && (
                  <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full hidden md:inline-flex">
                    <a href={kb.profile.companyWebsite} target="_blank" rel="noreferrer">
                      <GlobalOutlined className="mr-1" /> Eminent AI
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full">
                  <a href={kb.profile.resumeUrl} target="_blank" rel="noreferrer">
                    <DownloadOutlined className="mr-1" /> CV
                  </a>
                </Button>

                <Popover
                  content={settingsContent}
                  title="Stage & Chat Settings"
                  trigger="click"
                  placement="bottomRight"
                >
                  <Button variant="secondary" size="sm" className="h-7 px-2.5 text-xs rounded-full">
                    <SettingOutlined className="mr-1" /> Settings
                  </Button>
                </Popover>
              </div>
            </header>

            {/* Right-aligned Floating Cloud Conversation + Input */}
            <div className="flex-1 min-h-0 flex flex-col justify-end lg:ml-auto lg:w-[56%] xl:w-[54%] w-full pt-3">
              {/* Scrollable Cloud Messages */}
              <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 pointer-events-auto pb-3">
                <div className="mt-auto" />
                {messages.map((msg, idx) => {
                  const isUser = msg.role === "user";
                  const isLatestBot = !isUser && idx === messages.length - 1;

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex flex-col max-w-[92%] md:max-w-[84%] ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        {/* Floating Speech Cloud */}
                        <div
                          className={`rounded-3xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line backdrop-blur-md shadow-sm border ${
                            isUser
                              ? "bg-primary/90 text-primary-foreground border-primary/20 rounded-br-md"
                              : "bg-card/80 text-foreground border-border/70 rounded-bl-md"
                          }`}
                        >
                          {isUser ? msg.text : renderFormattedText(msg.text)}
                        </div>

                        {!isUser && msg.turn?.cards && msg.turn.cards.length > 0 && (
                          <div className="w-full rounded-2xl bg-card/80 backdrop-blur-md p-2 mt-2 border border-border/60 shadow-sm">
                            <RichBotCards
                              cards={msg.turn.cards}
                              onQuickAsk={(p) => handleSend(p)}
                            />
                          </div>
                        )}

                        {!isUser && showTrace && msg.turn && msg.turn.module !== "welcome" && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-full bg-card/70 backdrop-blur-sm border text-[10px] text-muted-foreground">
                            <span className="font-mono">module: {msg.turn.module}</span>
                            <span>·</span>
                            <span className="font-mono">score: {msg.turn.score.toFixed(2)}</span>
                          </div>
                        )}

                        {isLatestBot && msg.turn?.followUps && msg.turn.followUps.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {msg.turn.followUps.map((prompt) => (
                              <Button
                                key={prompt}
                                variant="secondary"
                                size="sm"
                                className="h-7 px-3 text-xs rounded-full bg-card/80 backdrop-blur-md border hover:bg-accent shadow-sm"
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
                        <div className="size-7 mt-1 shrink-0 rounded-full bg-card/80 backdrop-blur-md border flex items-center justify-center text-foreground">
                          <User className="size-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Floating Chat Input Pill */}
              <form
                className="pointer-events-auto rounded-full border bg-card/85 backdrop-blur-md p-1.5 pl-4 flex items-center gap-2 shadow-lg"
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
                  placeholder="Ask Tarun about Eminent AI Labs, projects, AI/ML, or contact..."
                  className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 h-9 px-0 text-sm"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={!input.trim()}
                  className="h-9 px-4 rounded-full"
                >
                  <SendOutlined className="mr-1.5" />
                  Ask
                </Button>
              </form>
            </div>
          </div>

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
