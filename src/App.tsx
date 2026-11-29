import { useEffect, useRef, useState } from "react";
import {
  BulbOutlined,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export function App() {
  const [kb, setKb] = useState<TarunKnowledgeBase | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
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
    fetch("/kb/tarun-kb.json")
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
            text: `Hi! I'm **${data.profile.name}'s** Knowledge Base assistant — powered by a deterministic **no-LLM** rule engine inspired by his **PyBot** project. Ask me anything about his work experience, AI/ML & systems projects, tech stack, education, or how to reach him!`,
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
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "bot",
        text: `Conversation memory cleared! Ask me anything about **${kb.profile.name}** — projects, experience, skills, or contact details.`,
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

  const profileSidebar = (
    <div className="flex flex-col gap-4 h-full">
      <PixelStage
        state={botState}
        greetTrigger={greetTrigger}
        darkMode={darkMode}
        activeTopic={activeTopic}
      />

      <Card className="shadow-none">
        <CardContent className="pt-5 pb-4 px-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Avatar className="size-14 border">
              <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
              <AvatarFallback>TM</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="text-base font-bold truncate">{kb.profile.name}</h1>
              <p className="text-xs text-muted-foreground truncate">@{kb.profile.handle}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                <EnvironmentOutlined />
                <span>{kb.profile.location}</span>
              </div>
            </div>
          </div>

          <p className="text-xs font-medium text-foreground leading-snug">{kb.profile.headline}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">{kb.profile.bio}</p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {kb.profile.linkedin && (
              <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-xs">
                <a href={kb.profile.linkedin} target="_blank" rel="noreferrer">
                  <LinkedinOutlined className="mr-1" /> LinkedIn
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-xs">
              <a href={kb.profile.github} target="_blank" rel="noreferrer">
                <GithubOutlined className="mr-1" /> GitHub
              </a>
            </Button>
            {kb.profile.companyWebsite && (
              <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-xs">
                <a href={kb.profile.companyWebsite} target="_blank" rel="noreferrer">
                  <GlobalOutlined className="mr-1" /> Eminent AI
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-xs">
              <a href={`mailto:${kb.profile.email}`}>
                <MailOutlined className="mr-1" /> Email
              </a>
            </Button>
            <Button variant="default" size="sm" asChild className="h-7 px-2.5 text-xs">
              <a href={kb.profile.resumeUrl} target="_blank" rel="noreferrer">
                <DownloadOutlined className="mr-1" /> CV 2026
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-semibold flex items-center gap-1.5">
            <BulbOutlined /> Highlights
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3 pt-0 flex flex-col gap-1.5">
          {kb.profile.highlights.map((h, i) => (
            <div key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
              <span className="text-primary mt-0.5">•</span>
              <span>{h}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="shadow-none mt-auto">
        <CardContent className="p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-[11px] font-normal gap-1">
              <ThunderboltOutlined /> No-LLM · PyBot Engine
            </Badge>
            <span className="text-[11px] text-muted-foreground">v{kb.version}</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Deterministic rule + Knowledge Base chatbot. Updated {kb.lastUpdated}.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="w-full h-8 text-xs justify-center"
            onClick={() => setStudioOpen(true)}
          >
            <LockOutlined className="mr-1.5" />
            Owner KB Studio
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  const chatPanel = (
    <Card className="flex flex-col h-full shadow-none overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-card/80">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <RobotOutlined />
          </div>
          <div>
            <div className="text-sm font-semibold flex items-center gap-2">
              Ask Tarun&apos;s Bot
              <Tag color="blue" className="m-0 text-[10px] leading-4">
                Zero-LLM
              </Tag>
            </div>
            <div className="text-[11px] text-muted-foreground">
              {kb.projects.length} projects · {kb.experience.length} roles · {kb.customQA.length} Q&amp;A rules
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <AntTooltip title="Show PyBot module & score trace under replies">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground mr-1">
              <Terminal className="size-3.5" />
              <span>Trace</span>
              <Switch size="small" checked={showTrace} onChange={setShowTrace} />
            </div>
          </AntTooltip>

          <AntTooltip title="Reset conversation memory">
            <Button variant="ghost" size="sm" onClick={handleReset} className="h-8 px-2 text-xs">
              <ClearOutlined className="mr-1" /> Reset
            </Button>
          </AntTooltip>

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

      {/* Chat Messages */}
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
                className={`flex flex-col max-w-[88%] md:max-w-[78%] ${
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
                    <RichBotCards cards={msg.turn.cards} onQuickAsk={(p) => handleSend(p)} />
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
                        ({msg.turn.candidates.length} candidates evaluated)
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

      {/* Chat Composer */}
      <form
        className="p-3 bg-card/60 flex items-center gap-2"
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
          placeholder="Ask about Tarun's projects, AI/ML experience, skills, or contact..."
          className="flex-1 h-10 bg-background"
        />
        <Button type="submit" size="default" disabled={!input.trim()} className="h-10 px-4">
          <SendOutlined className="mr-1.5" />
          Send
        </Button>
      </form>
    </Card>
  );

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      }}
    >
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <div className="max-w-7xl mx-auto p-3 md:p-5 h-screen flex flex-col">
            {/* Mobile Tabs */}
            <div className="lg:hidden flex-1 flex flex-col min-h-0">
              <Tabs defaultValue="chat" className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-2">
                  <TabsList>
                    <TabsTrigger value="chat">Chat Bot</TabsTrigger>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                  </TabsList>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => setStudioOpen(true)}
                  >
                    <LockOutlined className="mr-1" /> KB Studio
                  </Button>
                </div>
                <TabsContent value="chat" className="flex-1 min-h-0 mt-0 flex flex-col gap-2">
                  <div className="shrink-0">
                    <PixelStage
                      state={botState}
                      greetTrigger={greetTrigger}
                      darkMode={darkMode}
                      activeTopic={activeTopic}
                    />
                  </div>
                  <div className="flex-1 min-h-0">{chatPanel}</div>
                </TabsContent>
                <TabsContent value="profile" className="flex-1 overflow-y-auto mt-0">
                  {profileSidebar}
                </TabsContent>
              </Tabs>
            </div>

            {/* Desktop Split View */}
            <div className="hidden lg:grid lg:grid-cols-[320px_1fr] gap-4 flex-1 min-h-0">
              <div className="overflow-y-auto pr-1">{profileSidebar}</div>
              <div className="min-h-0">{chatPanel}</div>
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
