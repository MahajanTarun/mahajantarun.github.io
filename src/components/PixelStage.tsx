import { useEffect, useRef, useState } from "react";
import { Segmented } from "antd";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export type PixelBotState = "idle" | "listening" | "thinking" | "speaking";
export type PixelScene = "skyline" | "mountains" | "studio";
export type PixelPersona = "tarun" | "pybot";

interface PixelStageProps {
  state: PixelBotState;
  greetTrigger?: number;
  darkMode: boolean;
  activeTopic?: string;
}

const COLS = 96;
const ROWS = 64;
const FRAME_MS = 50; // 20 fps max, client-side only
const CX = 45;
const FLOOR = 59;

const HEAD = [
  "kkkkkkkk",
  "kkksssssssskkk",
  "kksssssssssssskk",
  "kssssssssssssssssk",
  "kssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssssk",
  "kssssssssssssssssssk",
  "kSssssssssssssssssSk",
  "kkSssssssssssssSkk",
  "kkkSSSSSSSSkkk",
  "kSSSSSSk",
];

const TORSO = "lccccccccccccccC";
const BODY = [
  "kkkkkccwSSSSwcckkkkk",
  "kkcccccccwwwwwwccccccckk",
  "kcclc" + TORSO + "cCcck",
  ...Array(8).fill("....k" + TORSO + "k...."),
  "....k" + "CCCCCCCCCCCCCCCC" + "k....",
  "....." + "kkkkkkkkkkkkkkkk" + ".....",
];
const LEGS = [
  "kddddddddddddddk",
  "kddddddkkddddddk",
  ...Array(5).fill("kdddddk..kddddDk"),
  "kkbbbbbk..kbbbbbkk",
  "kbbbbbbk..kbbbbbbk",
  "kkkkkkkk..kkkkkkkk",
];

const HEAD_TOP = FLOOR + 1 - LEGS.length - BODY.length - HEAD.length;
const BODY_TOP = HEAD_TOP + HEAD.length;
const LEGS_TOP = BODY_TOP + BODY.length;
const HEAD_LEFT = CX - 11;
const BODY_LEFT = CX - 13;
const SHOULDER: [number, number] = [CX + 10, BODY_TOP + 3];
const mirror = (x: number) => 2 * CX - 1 - x;

type ArmPoseName = "rest" | "open" | "explain" | "lift" | "clasp" | "chin" | "wave";
const POSES: Record<ArmPoseName, [[number, number], [number, number]]> = {
  rest: [[0, 4], [0, 7]],
  open: [[2, 4], [5, 6]],
  explain: [[1, 6], [-4, 3]],
  lift: [[3, 5], [5, 0]],
  clasp: [[1, 5], [-5, 6]],
  chin: [[1, 6], [-6, -3]],
  wave: [[4, 1], [5, -9]],
};

const GESTURES: Array<[ArmPoseName, ArmPoseName]> = [
  ["rest", "open"],
  ["open", "rest"],
  ["rest", "explain"],
  ["explain", "open"],
  ["lift", "rest"],
  ["explain", "explain"],
];

const FONT: Record<string, string> = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  K: "101101110101101",
  L: "100100100100111",
  N: "101111111101101",
  O: "010101101101010",
  P: "110101110100100",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  Y: "101101010010010",
  " ": "000000000000000",
};

const STATE_WORDS: Record<PixelBotState, string> = {
  idle: "ONLINE",
  listening: "LISTENING",
  thinking: "THINKING",
  speaking: "SPEAKING",
};

const PROPS = {
  laptop: {
    busy: ["thinking", "speaking"],
    frames: [0, 1, 2, 3].map((lines) => [
      "kkkkkkkkkkkk",
      ...[0, 1, 2]
        .flatMap((i) => [
          "kwwwwwwwwwwk",
          i < lines
            ? i % 2
              ? "kwaaaaaawwwk"
              : "kwaaaawwwwwk"
            : "kwwwwwwwwwwk",
        ])
        .slice(0, 5),
      "kkkkkkkkkkkk",
      "....kkkk....",
      "..kkkkkkkk..",
      "kkkkkkkkkkkk",
    ]),
  },
  chai: {
    busy: ["idle", "listening", "thinking", "speaking"],
    frames: [
      [
        "..a..a...",
        ".a..a....",
        "..a..a...",
        "kkkkkkk..",
        "kwwwwwkkk",
        "kwaaawk.k",
        "kwwwwwkkk",
        ".kwwwk...",
        "kkkkkkkkk",
      ],
      [
        ".a..a....",
        "..a..a...",
        ".a..a....",
        "kkkkkkk..",
        "kwwwwwkkk",
        "kwaaawk.k",
        "kwwwwwkkk",
        ".kwwwk...",
        "kkkkkkkkk",
      ],
    ],
  },
  bulb: {
    busy: ["thinking", "speaking"],
    frames: [
      [
        "....kkk....",
        "...kwwwk...",
        "..kwwwwwk..",
        "..kwwwwwk..",
        "..kwwwwwk..",
        "...kwwwk...",
        "....kak....",
        "....kkk....",
        "....kak....",
        "....kkk....",
      ],
      [
        "a...kkk...a",
        ".a.kaaak.a.",
        "..kaaaaak..",
        "aakaaaaakaa",
        "..kaaaaak..",
        ".a.kaaak.a.",
        "....kak....",
        "....kkk....",
        "....kak....",
        "....kkk....",
      ],
    ],
  },
};

export function PixelStage({ state, greetTrigger = 0, darkMode, activeTopic }: PixelStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scene, setScene] = useState<PixelScene>("skyline");
  const [persona, setPersona] = useState<PixelPersona>("tarun");

  // Mutable animation refs so RAF never restarts on state/prop changes
  const stateRef = useRef<PixelBotState>(state);
  const darkRef = useRef<boolean>(darkMode);
  const sceneRef = useRef<PixelScene>(scene);
  const personaRef = useRef<PixelPersona>(persona);
  const topicRef = useRef<string | undefined>(activeTopic);
  const bannerUntilRef = useRef<number>(performance.now() + 2000);
  const stateSinceRef = useRef<number>(performance.now());

  useEffect(() => {
    if (stateRef.current !== state) {
      stateRef.current = state;
      stateSinceRef.current = performance.now();
    }
  }, [state]);

  useEffect(() => {
    darkRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  useEffect(() => {
    personaRef.current = persona;
  }, [persona]);

  useEffect(() => {
    topicRef.current = activeTopic;
  }, [activeTopic]);

  useEffect(() => {
    if (greetTrigger > 0) {
      bannerUntilRef.current = performance.now() + 1800;
    }
  }, [greetTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    let running = true;
    let rafId = 0;
    let lastDraw = 0;
    let lastPicture = "";

    const arms = {
      left: POSES.rest.map(([x, y]) => [x, y]) as [[number, number], [number, number]],
      right: POSES.rest.map(([x, y]) => [x, y]) as [[number, number], [number, number]],
    };

    const act = {
      blinkUntil: 0,
      nextBlink: performance.now() + 2500,
      glanceUntil: 0,
      nextGlance: performance.now() + 3800,
      glanceDir: 1,
      gestureIdx: 0,
      nextGesture: 0,
      lean: 0,
      mouth: "closed" as "closed" | "small" | "round" | "wide" | "open",
      nextMouth: 0,
      updated: performance.now(),
    };

    const drawDot = (x: number, y: number, color: string, cell: number) => {
      ctx.fillStyle = color;
      const r = cell * 0.42;
      ctx.beginPath();
      ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = (now: number) => {
      if (!running) return;
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastDraw < FRAME_MS) return;
      lastDraw = now;

      const move = !reducedMotion;
      const curState = stateRef.current;
      const dark = darkRef.current;
      const curScene = sceneRef.current;
      const isRobot = personaRef.current === "pybot";
      const time = now / 1000;
      const greeting = now < bannerUntilRef.current;

      // Update animation timers
      if (move) {
        if (now >= act.nextBlink) {
          act.blinkUntil = now + 130;
          act.nextBlink = now + 2400 + Math.random() * 3400;
        }
        if (now >= act.nextGlance) {
          act.glanceUntil = now + 900;
          act.glanceDir = Math.random() > 0.5 ? 1 : -1;
          act.nextGlance = now + 3500 + Math.random() * 4500;
        }
        if (curState === "speaking") {
          if (now >= act.nextMouth) {
            const shapes: Array<typeof act.mouth> = ["small", "open", "wide", "round", "small", "open"];
            act.mouth = shapes[Math.floor(Math.random() * shapes.length)];
            act.nextMouth = now + 95 + Math.random() * 75;
          }
          if (now >= act.nextGesture) {
            act.gestureIdx = (act.gestureIdx + 1) % GESTURES.length;
            act.nextGesture = now + 900 + Math.random() * 600;
          }
        } else {
          act.mouth = "closed";
        }

        // Smooth arm gliding
        let targetLeft: ArmPoseName = "rest";
        let targetRight: ArmPoseName = "rest";
        if (greeting) {
          targetLeft = "rest";
          targetRight = "wave";
        } else if (curState === "speaking") {
          [targetLeft, targetRight] = GESTURES[act.gestureIdx];
        } else if (curState === "listening") {
          targetLeft = "clasp";
          targetRight = "clasp";
        } else if (curState === "thinking") {
          targetLeft = "rest";
          targetRight = "chin";
        }

        const dt = Math.min(0.1, (now - act.updated) / 1000);
        const glide = 1 - Math.exp(-9 * dt);
        const beat = curState === "speaking" ? Math.round(Math.sin(time * 8)) : 0;
        const sway = greeting ? Math.round(Math.sin(time * 9) * 2) : 0;
        act.updated = now;

        for (const [side, pose] of [
          ["left", targetLeft],
          ["right", targetRight],
        ] as const) {
          const target = POSES[pose];
          const lifts = pose !== "rest" && pose !== "clasp";
          arms[side].forEach((joint, i) => {
            const [tx, ty] = target[i];
            const dx = i === 1 && pose === "wave" ? sway : 0;
            const dy = i === 1 && lifts ? beat : 0;
            joint[0] += (tx + dx - joint[0]) * glide;
            joint[1] += (ty + dy - joint[1]) * glide;
          });
        }
      }

      const ink = dark ? "#e4e4e7" : "#18181b";
      const clothes = isRobot ? "#4f46e5" : "#2563eb";
      const accent = curState === "thinking" ? "#f59e0b" : curState === "listening" ? "#10b981" : "#38bdf8";

      const colors: Record<string, string> = {
        k: ink,
        s: isRobot ? "#cbd5e1" : "#e0a878",
        S: isRobot ? "#94a3b8" : "#c18a5c",
        h: "#1c1917",
        H: "#44403c",
        c: clothes,
        l: "#60a5fa",
        C: "#1e3a8a",
        d: dark ? "#52525b" : "#3f3f46",
        D: dark ? "#3f3f46" : "#27272a",
        b: ink,
        w: "#ffffff",
        p: "#18181b",
        m: "#9f1d35",
        o: "#6b1220",
        a: accent,
        A: "#0284c7",
        r: "#f4a3ad",
      };

      const lit = new Map<string, string>();
      const put = (x: number, y: number, letter: string) => {
        if (x < 0 || x >= COLS || y < 0 || y >= ROWS || letter === ".") return;
        lit.set(`${x},${y}`, colors[letter] || letter);
      };
      const row = (x: number, y: number, letters: string) => {
        [...letters].forEach((l, i) => put(x + i, y, l));
      };
      const centered = (rows: string[], top: number, shift = 0) => {
        rows.forEach((letters, i) => row(CX - Math.floor(letters.length / 2), top + i + shift, letters));
      };

      // 1. Scenic background pixels (stars, skyline, clouds, mountains, floor)
      const skyDot = dark ? "rgba(148,163,184,0.28)" : "rgba(100,116,139,0.22)";
      const hillFar = dark ? "rgba(51,65,85,0.55)" : "rgba(148,163,184,0.35)";
      const hillNear = dark ? "rgba(30,41,59,0.75)" : "rgba(100,116,139,0.25)";

      // Floor line
      for (let x = 2; x < COLS - 2; x++) {
        put(x, FLOOR + 1, dark ? "rgba(148,163,184,0.35)" : "rgba(71,85,105,0.30)");
      }

      if (curScene === "skyline") {
        // Twinkling stars
        const stars: Array<[number, number]> = [
          [8, 6], [16, 11], [24, 5], [72, 7], [82, 12], [88, 5], [64, 9],
        ];
        stars.forEach(([sx, sy], idx) => {
          const twinkle = move && Math.sin(time * 2.5 + idx * 1.7) > 0.35;
          put(sx, sy, twinkle ? accent : skyDot);
        });
        // Distant buildings on left and right edges
        const buildings = [
          [3, 14, 7], [11, 19, 6], [18, 11, 5],
          [75, 16, 6], [82, 22, 7], [90, 13, 5],
        ];
        buildings.forEach(([bx, bh, bw]) => {
          for (let y = FLOOR - bh; y <= FLOOR; y++) {
            for (let x = bx; x < bx + bw; x++) {
              const isWin = x % 2 === 1 && y % 3 === 1 && y > FLOOR - bh + 2;
              put(x, y, isWin ? (dark ? "rgba(250,204,21,0.45)" : "rgba(56,189,248,0.45)") : hillFar);
            }
          }
        });
      } else if (curScene === "mountains") {
        // Drifting clouds
        const drift = move ? Math.floor(time * 1.4) % COLS : 0;
        [[10, 8], [58, 6]].forEach(([cx0, cy0]) => {
          const cx = (cx0 + drift) % (COLS - 12);
          row(cx, cy0, "....aaaa....".replace(/a/g, skyDot));
          for (let i = 0; i < 6; i++) put(cx + 2 + i, cy0, skyDot);
          for (let i = 0; i < 8; i++) put(cx + 1 + i, cy0 + 1, skyDot);
        });
        // Sun / Moon orb
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 5) put(82 + dx, 12 + dy, dark ? "#fde047" : "#fb923c");
          }
        }
        // Mountain peaks
        for (let x = 2; x < COLS - 2; x++) {
          const h1 = Math.max(0, 14 - Math.abs(x - 16));
          const h2 = Math.max(0, 18 - Math.abs(x - 78));
          const h = Math.max(h1, h2);
          for (let y = FLOOR - h; y <= FLOOR; y++) {
            put(x, y, y < FLOOR - h + 3 ? skyDot : hillNear);
          }
        }
      } else {
        // Studio / Lab: floating subtle data sparks
        for (let i = 0; i < 10; i++) {
          const sx = (i * 11 + 5) % (COLS - 4);
          const sy = move ? (FLOOR - 6 - ((Math.floor(time * 2 + i * 5)) % 38)) : 20 + i * 2;
          if (sx < 26 || sx > 68) put(sx, sy, i % 2 === 0 ? skyDot : "rgba(56,189,248,0.35)");
        }
      }

      // 2. Status word at top center
      const word = greeting ? "HELLO" : STATE_WORDS[curState];
      const wordCols = word.length * 4 - 1;
      const wordLeft = Math.floor((COLS - wordCols) / 2);
      [...word].forEach((letter, index) => {
        const glyph = FONT[letter] || FONT[" "];
        [...glyph].forEach((bit, i) => {
          if (bit !== "1") return;
          put(wordLeft + index * 4 + (i % 3), 2 + Math.floor(i / 3), accent);
        });
      });

      // 3. Character body & head
      const breathing = move && Math.sin(time * 1.8) > 0.3;
      const drop = breathing ? 1 : 0;
      const nod = curState === "speaking" && move && Math.sin(time * 6) > 0.7 ? 1 : 0;
      const headDrop = drop + nod;
      const lean = curState === "listening" ? 1 : curState === "thinking" ? -1 : 0;
      const blinking = move && now < act.blinkUntil;
      const glancing = move && now < act.glanceUntil && (curState === "idle" || curState === "listening");

      centered(LEGS, LEGS_TOP);
      centered(BODY, BODY_TOP, drop);

      // Suit / tie or collar detail
      const suitRows: Array<[number, number, string]> = [
        [5, 0, "wwwwww"],
        [6, 1, "waaw"],
        [6, 2, "waaw"],
        [7, 3, "aa"],
        [7, 4, "aa"],
        [7, 5, "aa"],
      ];
      suitRows.forEach(([x, y, letters]) => row(BODY_LEFT + 5 + x, BODY_TOP + 2 + y + drop, letters));

      // Head + sidepart hair
      const headRows = HEAD.map((letters, y) => {
        const left = 11 - Math.floor(letters.length / 2);
        return [...letters]
          .map((letter, i) => {
            const x = left + i;
            if (letter !== "s" || isRobot) return letter;
            if (x === 6 && y >= 2 && y <= 4) return "S";
            if (y >= 1 && y <= 4) return "h";
            if (y >= 5 && y <= 8 && (x <= 1 || x >= 20)) return "h";
            if (y === 5 && x >= 7 && x <= 19) return "h";
            return letter;
          })
          .join("");
      });

      const hx = (x: number) => HEAD_LEFT + x + lean;
      const hy = (y: number) => HEAD_TOP + y + headDrop;
      headRows.forEach((letters, y) => row(hx(11 - Math.floor(letters.length / 2)), hy(y), letters));

      // Eyebrows & Eyes
      const raised = greeting || curState === "listening";
      for (const x0 of [4, 14]) {
        if (!isRobot) {
          row(hx(x0), hy(raised ? 5 : 6), "kkkk");
        }
        if (blinking) {
          row(hx(x0), hy(10), "kkkk");
          continue;
        }
        if (isRobot) {
          for (let y = 8; y <= 11; y++) {
            row(hx(x0), hy(y), curState === "thinking" && Math.floor(time * 4) % 2 ? "awwa" : "aaaa");
          }
        } else {
          for (let y = 8; y <= 11; y++) row(hx(x0), hy(y), "wwww");
          let px = 1;
          let py = 8;
          if (curState === "thinking") {
            px = 2;
            py = 8;
          } else if (glancing) {
            px = act.glanceDir < 0 ? 0 : 2;
          }
          for (let y = py; y < py + 3; y++) row(hx(x0 + px), hy(y), "pp");
          put(hx(x0 + px), hy(py), "w");
        }
      }

      if (!isRobot) {
        put(hx(10), hy(12), "S");
        put(hx(11), hy(12), "S");
      }

      // Glasses for Tarun
      if (!isRobot) {
        row(hx(3), hy(7), "kkkkkk");
        row(hx(13), hy(7), "kkkkkk");
        row(hx(3), hy(12), "kkkkkk");
        row(hx(13), hy(12), "kkkkkk");
        [8, 9, 10, 11].forEach((y) => {
          put(hx(3), hy(y), "k");
          put(hx(8), hy(y), "k");
          put(hx(13), hy(y), "k");
          put(hx(18), hy(y), "k");
        });
        row(hx(9), hy(9), "kkkk");
      }

      // Mouth
      if (isRobot) {
        const level = curState === "speaking" ? 2 + Math.floor(Math.abs(Math.sin(time * 14)) * 6) : 2;
        row(hx(6), hy(14), "kkkkkkkkkk");
        row(hx(6), hy(15), "k" + "a".repeat(level).padEnd(8, "S") + "k");
        row(hx(6), hy(16), "kkkkkkkkkk");
      } else {
        switch (act.mouth) {
          case "small":
            row(hx(8), hy(14), "oooooo");
            row(hx(9), hy(15), "mmmm");
            break;
          case "round":
            row(hx(9), hy(14), "oooo");
            row(hx(9), hy(15), "ommo");
            row(hx(9), hy(16), "oooo");
            break;
          case "wide":
            row(hx(7), hy(14), "owwwwwwo");
            row(hx(7), hy(15), "oooooooo");
            break;
          case "open":
            row(hx(8), hy(14), "owwwwo");
            row(hx(8), hy(15), "oooooo");
            row(hx(8), hy(16), "ommmmo");
            break;
          default:
            put(hx(7), hy(14), "m");
            put(hx(14), hy(14), "m");
            row(hx(8), hy(15), "mmmmmm");
        }
      }

      // 4. Jointed Arms
      const stamp = (x: number, y: number, radius: number, letter: string) => {
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            if (radius > 1 && Math.abs(dx) === radius && Math.abs(dy) === radius) continue;
            put(x + dx, y + dy, letter);
          }
        }
      };
      const line = (a: [number, number], b: [number, number]): Array<[number, number]> => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        return Array.from({ length: n + 1 }, (_, i) => [
          Math.round(a[0] + ((b[0] - a[0]) * i) / n),
          Math.round(a[1] + ((b[1] - a[1]) * i) / n),
        ]);
      };

      for (const side of ["left", "right"] as const) {
        const flip = side === "left" ? mirror : (x: number) => x;
        const shoulder: [number, number] = [SHOULDER[0], SHOULDER[1] + drop];
        const point = ([dx, dy]: [number, number]): [number, number] => [
          flip(Math.round(shoulder[0] + dx)),
          Math.round(shoulder[1] + dy),
        ];
        const [elbow, hand] = arms[side].map(point) as [[number, number], [number, number]];
        const s: [number, number] = [flip(shoulder[0]), shoulder[1]];
        const sleeve = [...line(s, elbow), ...line(elbow, hand)];
        sleeve.forEach(([x, y]) => stamp(x, y, 2, "k"));
        stamp(hand[0], hand[1], 2, "k");
        sleeve.forEach(([x, y]) => stamp(x, y, 1, "c"));
        stamp(hand[0], hand[1], 1, "s");
      }

      // 5. Prop on the right (laptop / chai / bulb)
      const propKey = isRobot
        ? "bulb"
        : topicRef.current === "projects" || topicRef.current === "skills"
        ? "laptop"
        : "chai";
      const prop = PROPS[propKey];
      const propActive = move && prop.busy.includes(curState);
      const propRows =
        prop.frames[propActive ? Math.floor(time * 2.5) % prop.frames.length : 0];
      const propX = 70;
      propRows.forEach((letters, y) => {
        [...letters].forEach((letter, x) => {
          if (letter !== ".") {
            put(propX + x, FLOOR + 1 - propRows.length + y, letter === "w" ? (dark ? "#3f3f46" : "#ffffff") : letter);
          }
        });
      });

      // 6. Listening equalizer bars on the left / Thinking bubbles
      if (curState === "listening") {
        for (let i = 0; i < 4; i++) {
          const barH = Math.max(2, Math.round((0.45 + 0.5 * Math.sin(time * 10 + i * 1.4)) * 18));
          for (let h = 0; h < barH; h++) {
            row(6 + i * 3, FLOOR - h, "aa");
          }
        }
      } else if (curState === "thinking") {
        const count = move ? Math.floor(time * 3.5) % 3 : 2;
        [
          [60, 26, 2],
          [64, 21, 3],
          [69, 15, 4],
        ].forEach(([x, y, size], i) => {
          if (i <= count) {
            for (let dy = 0; dy < size; dy++) row(x, y + dy, "a".repeat(size));
          }
        });
      }

      // Dirty-frame check to save CPU/GPU on user's device
      const picture = Array.from(lit.entries())
        .map(([k, v]) => `${k}:${v}`)
        .join("|");
      if (picture === lastPicture) return;
      lastPicture = picture;

      const cell = canvas.width / COLS;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const [key, color] of lit) {
        const [x, y] = key.split(",").map(Number);
        drawDot(x, y, color, cell);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <Card className="shadow-none overflow-hidden border-border/70">
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/40">
        <div className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-amber-500" />
          <span className="text-[11px] font-semibold">Live Pixel Stage</span>
          <Badge variant="outline" className="text-[10px] h-4 px-1.5 font-mono uppercase">
            {state}
          </Badge>
        </div>
        <Segmented
          size="small"
          value={persona}
          onChange={(v) => setPersona(v as PixelPersona)}
          options={[
            { label: "Tarun", value: "tarun" },
            { label: "PyBot", value: "pybot" },
          ]}
        />
      </div>

      <CardContent className="p-2.5 flex flex-col gap-2 bg-gradient-to-b from-background to-muted/30">
        <div className="rounded-lg border bg-card/90 p-1.5 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={384}
            height={256}
            className="w-full max-w-[300px] aspect-[3/2] block"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] text-muted-foreground">Scene</span>
          <Segmented
            size="small"
            value={scene}
            onChange={(v) => setScene(v as PixelScene)}
            options={[
              { label: "Skyline", value: "skyline" },
              { label: "Mountains", value: "mountains" },
              { label: "Lab", value: "studio" },
            ]}
          />
        </div>
      </CardContent>
    </Card>
  );
}
