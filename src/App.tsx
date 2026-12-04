import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Download as DownloadIcon,
  Eraser as EraserIcon,
  Globe as GlobeIcon,
  Lock as LockIcon,
  Send as SendIcon,
  Settings as SettingsIcon,
} from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { GithubIcon, LinkedinIcon, Switch, Tag } from "@/components/lite";
import {
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Minimize2,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  User,
} from "lucide-react";
const OwnerKbStudio = lazy(() =>
  import("@/components/OwnerKbStudio").then((m) => ({ default: m.OwnerKbStudio }))
);
import {
  type PixelBotState,
  type PixelScene,
  PixelWorldCanvas,
} from "@/components/PixelWorldCanvas";
import { SCENE_META, SCENE_ORDER } from "@/components/pixelScenes";
import { RichBotCards } from "@/components/RichBotCards";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { type BotMemory, type BotTurnResult, runBotTurn } from "@/engine/pybotEngine";
import initialKbData from "../public/kb/tarun-kb.json";
import type { TarunKnowledgeBase } from "@/types/kb";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  turn?: BotTurnResult;
  timestamp: string;
}

const LINK_RE = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|(https?:\/\/[^\s)*,]+[^\s)*,.])|\b([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi;

function linkify(text: string, keyPrefix: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, label, mdUrl, bareUrl, email] = m;
    const href = mdUrl ?? bareUrl ?? `mailto:${email}`;
    const external = /^https?:/.test(href);
    out.push(
      <a
        key={`${keyPrefix}-${m.index}`}
        href={href}
        className="underline underline-offset-2 hover:opacity-80 break-all"
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {label ?? bareUrl ?? email}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {linkify(part.slice(2, -2), `b${i}`)}
        </strong>
      );
    }
    return <span key={i}>{linkify(part, `t${i}`)}</span>;
  });
}

// Scenes imported from @/components/pixelScenes

function shuffleScenes(exclude?: PixelScene): PixelScene[] {
  const pool = [...SCENE_ORDER];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (exclude && pool[0] === exclude && pool.length > 1) {
    [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
  }
  return pool;
}

const DEFAULT_KB = initialKbData as TarunKnowledgeBase;

export function App() {
  const [kb, setKb] = useState<TarunKnowledgeBase>(DEFAULT_KB);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
  });
  const [sceneQueue, setSceneQueue] = useState<PixelScene[]>(() => shuffleScenes());
  const [scene, setScene] = useState<PixelScene>(() => sceneQueue[0]);
  const [autoScene, setAutoScene] = useState<boolean>(true);
  const [showTrace, setShowTrace] = useState<boolean>(false);
  const [studioOpen, setStudioOpen] = useState<boolean>(() => window.location.hash === "#admin");
  // Collapsed by default on mobile, open by default on desktop
  const [chatExpanded, setChatExpanded] = useState<boolean>(() => {
    return typeof window !== "undefined" ? window.innerWidth >= 1024 : false;
  });

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      role: "bot",
      text: `Hi! I'm **${DEFAULT_KB.profile.name}** — Founder & CTO at **Eminent AI Labs**.\n\nEverything here runs **100% locally in your browser** (zero LLMs) using my **PyBot** rule & Knowledge Base engine. Ask me anything below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      turn: {
        reply: "",
        module: "welcome",
        score: 1,
        followUps: DEFAULT_KB.suggestedPrompts,
        candidates: [],
      },
    },
  ]);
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
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setChatExpanded(false);
    }
  }, []);

  useEffect(() => {
    if (!autoScene) return;
    // 22s interval: long enough to enjoy each scene & read replies, dynamic enough to feel alive
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSceneQueue((prevQueue) => {
        const rest = prevQueue.slice(1);
        const nextQueue = rest.length > 0 ? rest : shuffleScenes(prevQueue[0]);
        setScene(nextQueue[0]);
        return nextQueue;
      });
    }, 22000);
    return () => window.clearInterval(timer);
  }, [autoScene]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    };
  }, []);

  useEffect(() => {
    fetch("/kb/tarun-kb.json")
      .then((res) => {
        if (!res.ok) return null;
        return res.json() as Promise<TarunKnowledgeBase>;
      })
      .then((data) => {
        if (data?.profile) setKb(data);
      })
      .catch(() => {
        // Keep bundled DEFAULT_KB if offline
      });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (overrideText?: string) => {
    const query = (overrideText ?? input).trim();
    if (!query || !kb) return;

    // Ensure chat is expanded so user sees the response
    setChatExpanded(true);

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

  const skyClass = darkMode ? SCENE_META[scene].dark : SCENE_META[scene].light;

  const settingsContent = (
    <div className="w-64 flex flex-col gap-3 p-1">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">Global Landscape</span>
          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
            Shuffle <Switch label="Shuffle landscapes" checked={autoScene} onChange={setAutoScene} />
          </span>
        </div>
        <select
          aria-label="Landscape scene"
          className="w-full h-7 rounded-md border bg-background px-2 text-xs"
          value={scene}
          onChange={(e) => {
            setAutoScene(false);
            setScene(e.target.value as PixelScene);
          }}
        >
          {SCENE_ORDER.map((key) => (
            <option key={key} value={key}>
              {SCENE_META[key].label}
            </option>
          ))}
        </select>
      </div>

      <Separator />

      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5">
          <Terminal className="size-3.5" /> Engine Trace
        </span>
        <Switch label="Engine trace" checked={showTrace} onChange={setShowTrace} />
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5">
          {darkMode ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />} Dark Mode
        </span>
        <Switch label="Dark mode" checked={darkMode} onChange={setDarkMode} />
      </div>

      <Separator />

      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" size="sm" onClick={handleReset} className="flex-1 h-7 text-xs">
          <EraserIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> Reset Chat
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setStudioOpen(true)}
          className="flex-1 h-7 text-xs"
        >
          <LockIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> KB Studio
        </Button>
      </div>
    </div>
  );

  return (
      <TooltipProvider>
        <div className={`relative h-screen w-screen overflow-hidden transition-colors duration-1000 ${skyClass} text-foreground`}>
          {/* Full-Screen Pixel World */}
          <PixelWorldCanvas
            state={botState}
            scene={scene}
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
                    <h1 className="text-xs font-bold m-0">{kb.profile.name}</h1>
                    <Tag color="green" className="m-0 text-[9px] leading-3.5 px-1.5 rounded-full">
                      NO-LLM
                    </Tag>
                    <Tag color="blue" className="m-0 text-[9px] leading-3.5 px-1.5 rounded-full hidden md:inline-flex">
                      {SCENE_META[scene].label}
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
                      <LinkedinIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> LinkedIn
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full hidden sm:inline-flex">
                  <a href={kb.profile.github} target="_blank" rel="noreferrer">
                    <GithubIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> GitHub
                  </a>
                </Button>
                {kb.profile.companyWebsite && (
                  <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full hidden md:inline-flex">
                    <a href={kb.profile.companyWebsite} target="_blank" rel="noreferrer">
                      <GlobeIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> Eminent AI
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs rounded-full">
                  <a href={kb.profile.resumeUrl} target="_blank" rel="noreferrer">
                    <DownloadIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> CV
                  </a>
                </Button>

                <PopoverPrimitive.Root>
                  <PopoverPrimitive.Trigger asChild>
                    <Button variant="secondary" size="sm" className="h-7 px-2.5 text-xs rounded-full">
                      <SettingsIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> Settings
                    </Button>
                  </PopoverPrimitive.Trigger>
                  <PopoverPrimitive.Portal>
                    <PopoverPrimitive.Content
                      align="end"
                      sideOffset={8}
                      className="z-50 rounded-xl border bg-popover text-popover-foreground p-3 shadow-lg outline-none"
                    >
                      <div className="text-xs font-semibold mb-2">Stage &amp; Chat Settings</div>
                      {settingsContent}
                    </PopoverPrimitive.Content>
                  </PopoverPrimitive.Portal>
                </PopoverPrimitive.Root>
              </div>
            </header>

            {/* Bottom-left Live Scene Info Caption (Desktop) */}
            <div className="hidden lg:flex fixed bottom-5 left-5 z-10 pointer-events-auto">
              <div className="rounded-2xl border bg-card/75 backdrop-blur-md px-3.5 py-2 shadow-sm max-w-xs">
                <div className="text-xs font-semibold">{SCENE_META[scene].label}</div>
                <div className="text-[11px] text-muted-foreground">{SCENE_META[scene].detail}</div>
              </div>
            </div>

            {/* Mobile Collapsed Bar (when collapsed on mobile) */}
            <div className="lg:hidden pointer-events-auto w-full max-w-lg mx-auto flex flex-col gap-2 pb-1">
              {!chatExpanded && (
                <>
                  {/* Scene quick indicator pill */}
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-card/75 backdrop-blur-md border text-muted-foreground">
                      Scene: {SCENE_META[scene].label}
                    </span>
                    <span className="text-[10px] text-muted-foreground/80">
                      Tap chat to expand
                    </span>
                  </div>

                  {/* Quick Prompts Carousel */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5">
                    {DEFAULT_KB.suggestedPrompts.slice(0, 6).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          setChatExpanded(true);
                          handleSend(prompt);
                        }}
                        className="shrink-0 flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-card/85 backdrop-blur-md border border-border/80 shadow-xs hover:bg-card active:scale-95 transition-all text-foreground"
                      >
                        <Sparkles className="size-3 text-amber-500 shrink-0" />
                        <span className="whitespace-nowrap font-medium">{prompt}</span>
                      </button>
                    ))}
                  </div>

                  {/* Collapsed Chat Floating Pill Bar */}
                  <div
                    onClick={() => setChatExpanded(true)}
                    className="cursor-pointer group rounded-full border border-border/80 bg-card/90 backdrop-blur-md p-1.5 pl-3 pr-2 flex items-center justify-between gap-2.5 shadow-xl hover:bg-card active:scale-[0.99] transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <Avatar className="size-8 border border-border/80">
                          <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
                          <AvatarFallback>TM</AvatarFallback>
                        </Avatar>
                        <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
                      </div>
                      <div className="min-w-0 pr-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold truncate">{kb.profile.name}'s PyBot</span>
                          <Tag color="green" className="m-0 text-[8px] leading-3 px-1 rounded-full">
                            Zero-LLM
                          </Tag>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {messages.length > 1
                            ? messages[messages.length - 1].text.slice(0, 42) + "..."
                            : "Tap to ask about projects, experience & AI"}
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      className="h-8 px-3 rounded-full shrink-0 text-xs gap-1 shadow-sm font-medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        setChatExpanded(true);
                      }}
                    >
                      <MessageSquare className="size-3.5" />
                      <span>Chat</span>
                      <ChevronUp className="size-3.5" />
                    </Button>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Expanded Bottom Sheet (when expanded on mobile) */}
            {chatExpanded && (
              <div className="lg:hidden fixed inset-0 z-30 pointer-events-auto flex flex-col justify-end">
                {/* Backdrop click to minimize */}
                <div
                  className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                  onClick={() => setChatExpanded(false)}
                  title="Tap to minimize chat and view background"
                />

                {/* Bottom Sheet Drawer */}
                <div className="relative z-10 w-full h-[84vh] max-h-[88vh] rounded-t-3xl border-t border-x border-border/80 bg-background/95 backdrop-blur-2xl shadow-2xl flex flex-col p-3 pb-safe transition-transform duration-300 ease-out">
                  {/* Drawer Header */}
                  <div className="flex flex-col gap-1 pb-2 border-b shrink-0">
                    <div
                      className="w-12 h-1 rounded-full bg-muted-foreground/30 mx-auto cursor-pointer mb-1"
                      onClick={() => setChatExpanded(false)}
                      title="Minimize to view background"
                    />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-7 border">
                          <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
                          <AvatarFallback>TM</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold">{kb.profile.name}</span>
                            <Tag color="green" className="m-0 text-[8px] leading-3 px-1 rounded-full">
                              PyBot
                            </Tag>
                          </div>
                          <p className="text-[10px] text-muted-foreground">Zero-LLM Local Engine</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleReset}
                          className="h-7 px-2 text-xs rounded-full text-muted-foreground hover:text-foreground"
                        >
                          <EraserIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> Reset
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setChatExpanded(false)}
                          className="h-7 px-2.5 text-xs rounded-full gap-1 font-medium shadow-xs"
                          title="Minimize chat to view background"
                        >
                          <ChevronDown className="size-3.5" />
                          <span>Minimize</span>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Scrollable Messages */}
                  <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 pointer-events-auto py-3">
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

                  {/* Input Form */}
                  <form
                    className="pointer-events-auto rounded-full border bg-card/85 backdrop-blur-md p-1.5 pl-4 flex items-center gap-2 shadow-lg shrink-0"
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
                      placeholder="Ask Tarun about Eminent AI, projects, skills..."
                      className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 h-9 px-0 text-sm"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!input.trim()}
                      className="h-9 px-4 rounded-full"
                    >
                      <SendIcon className="mr-1.5 size-3.5 inline-block align-[-2px]" />
                      Ask
                    </Button>
                  </form>
                </div>
              </div>
            )}

            {/* Desktop View (lg: screens) */}
            {chatExpanded ? (
              <main className="hidden lg:flex flex-1 min-h-0 flex-col justify-end ml-auto w-[46%] xl:w-[44%] pt-3">
                {/* Desktop Chat Header Controls */}
                <div className="flex items-center justify-between pb-1.5 px-2 pointer-events-auto">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground font-mono">
                      PyBot Rule Engine (100% Local)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleReset}
                      className="h-6 px-2 text-[11px] rounded-full text-muted-foreground hover:text-foreground"
                    >
                      <EraserIcon className="mr-1 size-3.5 inline-block align-[-2px]" /> Reset
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setChatExpanded(false)}
                      className="h-6 px-2 text-[11px] rounded-full text-muted-foreground hover:text-foreground gap-1"
                      title="Collapse chat to view full landscape"
                    >
                      <Minimize2 className="size-3" />
                      <span>Hide Chat</span>
                    </Button>
                  </div>
                </div>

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
                    <SendIcon className="mr-1.5 size-3.5 inline-block align-[-2px]" />
                    Ask
                  </Button>
                </form>
              </main>
            ) : (
              /* Desktop Collapsed Floating Trigger */
              <div className="hidden lg:flex fixed bottom-5 right-5 z-20 pointer-events-auto">
                <Button
                  size="default"
                  onClick={() => setChatExpanded(true)}
                  className="h-10 px-4 rounded-full shadow-xl bg-card/90 backdrop-blur-md border border-border/80 hover:bg-card text-foreground gap-2 font-medium"
                >
                  <Avatar className="size-6 border">
                    <AvatarImage src={kb.profile.avatarUrl} alt={kb.profile.name} />
                    <AvatarFallback>TM</AvatarFallback>
                  </Avatar>
                  <MessageSquare className="size-4 text-primary" />
                  <span>Open PyBot Chat</span>
                  <ChevronUp className="size-4" />
                </Button>
              </div>
            )}
          </div>

          {studioOpen && (
            <Suspense fallback={null}>
              <OwnerKbStudio
                open={studioOpen}
                onClose={() => setStudioOpen(false)}
                kb={kb}
                onApplyKb={(nextKb) => setKb(nextKb)}
                darkMode={darkMode}
              />
            </Suspense>
          )}
        </div>
      </TooltipProvider>
  );
}

export default App;
