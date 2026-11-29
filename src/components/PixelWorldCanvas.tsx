import { useEffect, useRef } from "react";

export type PixelBotState = "idle" | "listening" | "thinking" | "speaking";
export type PixelScene = "skyline" | "mountains" | "harbor" | "desert" | "studio";
export type PixelPersona = "tarun" | "pybot";

interface PixelWorldCanvasProps {
  state: PixelBotState;
  scene: PixelScene;
  persona: PixelPersona;
  darkMode: boolean;
  greetTrigger?: number;
  activeTopic?: string;
}

const FRAME_MS = 50; // 20 fps max, 100% client-side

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
    busy: ["thinking", "speaking", "idle"],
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
  gear: {
    busy: ["thinking", "speaking", "idle"],
    frames: [
      [
        "...aaa...",
        ".a.aaa.a.",
        ".aaaaaaa.",
        "aaa...aaa",
        "aaa...aaa",
        "aaa...aaa",
        ".aaaaaaa.",
        ".a.aaa.a.",
        "...aaa...",
      ],
      [
        "..a...a..",
        ".aaa.aaa.",
        "aaaaaaaaa",
        ".aa...aa.",
        "..a...a..",
        ".aa...aa.",
        "aaaaaaaaa",
        ".aaa.aaa.",
        "..a...a..",
      ],
    ],
  },
};

export function PixelWorldCanvas({
  state,
  scene,
  persona,
  darkMode,
  greetTrigger = 0,
  activeTopic,
}: PixelWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef<PixelBotState>(state);
  const darkRef = useRef<boolean>(darkMode);
  const sceneRef = useRef<PixelScene>(scene);
  const personaRef = useRef<PixelPersona>(persona);
  const topicRef = useRef<string | undefined>(activeTopic);
  const bannerUntilRef = useRef<number>(performance.now() + 2000);

  useEffect(() => {
    stateRef.current = state;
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

    let cols = 160;
    let rows = 92;
    let cell = 8;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      rows = w < 768 ? 88 : 92;
      cell = canvas.height / rows;
      cols = Math.max(80, Math.ceil(canvas.width / cell));
      lastPicture = "";
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const arms = {
      left: POSES.rest.map(([x, y]) => [x, y]) as [[number, number], [number, number]],
      right: POSES.rest.map(([x, y]) => [x, y]) as [[number, number], [number, number]],
    };

    const act = {
      blinkUntil: 0,
      nextBlink: performance.now() + 2400,
      glanceUntil: 0,
      nextGlance: performance.now() + 3600,
      glanceDir: 1,
      gestureIdx: 0,
      nextGesture: 0,
      mouth: "closed" as "closed" | "small" | "round" | "wide" | "open",
      nextMouth: 0,
      updated: performance.now(),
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

      if (move) {
        if (now >= act.nextBlink) {
          act.blinkUntil = now + 130;
          act.nextBlink = now + 2400 + Math.random() * 3200;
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

      const isNarrow = cols < 110;
      const CX = isNarrow ? Math.floor(cols * 0.28) : Math.floor(cols * 0.22);
      const FLOOR = rows - 12;
      const HEAD_TOP = FLOOR + 1 - LEGS.length - BODY.length - HEAD.length;
      const BODY_TOP = HEAD_TOP + HEAD.length;
      const LEGS_TOP = BODY_TOP + BODY.length;
      const HEAD_LEFT = CX - 11;
      const BODY_LEFT = CX - 13;
      const SHOULDER: [number, number] = [CX + 10, BODY_TOP + 3];
      const mirror = (x: number) => 2 * CX - 1 - x;

      const ink = dark ? "#e4e4e7" : "#18181b";
      // Tarun's dark charcoal blazer + blush/light-pink shirt from photo 2
      const clothes = isRobot ? "#4f46e5" : "#1e293b";
      const accent =
        curState === "thinking"
          ? "#f59e0b"
          : curState === "listening"
          ? "#10b981"
          : "#38bdf8";

      const colors: Record<string, string> = {
        k: ink,
        s: isRobot ? "#cbd5e1" : "#c68654", // Tarun's warm medium-brown skin tone
        S: isRobot ? "#94a3b8" : "#a96d42",
        h: "#141212", // Short black hair & beard
        H: "#332e2e",
        c: clothes,
        l: isRobot ? "#818cf8" : "#334155",
        C: "#0f172a",
        d: dark ? "#3f3f46" : "#27272a",
        D: dark ? "#27272a" : "#18181b",
        b: ink,
        w: "#ffffff",
        P: "#f3d5de", // Blush light-pink collared shirt (from Tarun's photo)
        p: "#18181b",
        m: "#9f1d35",
        o: "#6b1220",
        a: accent,
        A: "#0284c7",
        g: "rgba(96, 165, 250, 0.28)", // Subtle blue anti-reflective lens glint
      };

      const lit = new Map<string, string>();
      const put = (x: number, y: number, letter: string) => {
        if (x < 0 || x >= cols || y < 0 || y >= rows || letter === ".") return;
        lit.set(`${x},${y}`, colors[letter] || letter);
      };
      const row = (x: number, y: number, letters: string) => {
        [...letters].forEach((l, i) => put(x + i, y, l));
      };
      const centered = (rArr: string[], top: number, shift = 0) => {
        rArr.forEach((letters, i) => row(CX - Math.floor(letters.length / 2), top + i + shift, letters));
      };

      // 1. Live Dynamic Global Landscapes & Activities
      const skyDot = dark ? "rgba(148,163,184,0.28)" : "rgba(100,116,139,0.22)";
      const hillFar = dark ? "rgba(30,41,59,0.72)" : "rgba(148,163,184,0.32)";
      const hillNear = dark ? "rgba(15,23,42,0.85)" : "rgba(100,116,139,0.22)";

      // Horizon / floor line
      for (let x = 0; x < cols; x++) {
        put(x, FLOOR + 1, dark ? "rgba(148,163,184,0.3)" : "rgba(71,85,105,0.28)");
        if (x % 4 === 0) put(x, FLOOR + 4, skyDot);
      }

      if (curScene === "skyline") {
        // Twinkling stars
        for (let i = 0; i < 24; i++) {
          const sx = (i * 19 + 7) % cols;
          const sy = 6 + ((i * 13) % Math.max(12, FLOOR - 34));
          const twinkle = move && Math.sin(time * 2.2 + i * 1.3) > 0.45;
          put(sx, sy, twinkle ? accent : skyDot);
        }
        // Moving airplane across upper sky
        const planeX = move ? Math.floor(time * 5.5) % (cols + 20) : 40;
        if (planeX < cols) {
          row(planeX, 11, "a..a");
          row(planeX - 1, 12, "kkkkka");
          if (Math.floor(time * 4) % 2 === 0) put(planeX + 3, 10, "#ef4444");
        }
        // Skyline towers
        const bWidths = [7, 6, 9, 5, 8, 7, 10, 6, 8, 7, 9, 6, 8, 7, 9];
        let bx = 0;
        bWidths.forEach((bw, idx) => {
          const bh = 12 + ((idx * 11) % 24);
          for (let y = FLOOR - bh; y <= FLOOR; y++) {
            for (let x = bx; x < Math.min(cols, bx + bw); x++) {
              const isWin = x % 2 === 1 && y % 3 === 1 && y > FLOOR - bh + 2;
              put(x, y, isWin ? (dark ? "rgba(250,204,21,0.42)" : "rgba(56,189,248,0.4)") : hillFar);
            }
          }
          bx += bw + 2;
        });
        // Zipping pixel metro train along the horizon
        const trainX = move ? Math.floor(time * 14) % (cols + 30) : 20;
        for (let c = 0; c < 14; c++) {
          const tx = (trainX - c + cols) % cols;
          put(tx, FLOOR - 2, c % 3 === 0 ? "#fde047" : accent);
          put(tx, FLOOR - 1, hillNear);
        }
      } else if (curScene === "mountains") {
        // Drifting clouds
        const drift = move ? Math.floor(time * 1.5) % cols : 0;
        [[12, 12], [62, 9], [115, 14]].forEach(([cx0, cy0]) => {
          const cx = (cx0 + drift) % cols;
          for (let i = 0; i < 9; i++) put((cx + i) % cols, cy0, skyDot);
          for (let i = 2; i < 7; i++) put((cx + i) % cols, cy0 - 1, skyDot);
        });
        // Sun / Moon
        const sunX = Math.floor(cols * 0.14);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 10) put(sunX + dx, 14 + dy, dark ? "#fde047" : "#fb923c");
          }
        }
        // Flapping pixel birds
        const birdX = move ? Math.floor(time * 3.5) % cols : 70;
        const flap = move && Math.floor(time * 4) % 2 === 0 ? -1 : 1;
        [[birdX, 18], [(birdX + 8) % cols, 21]].forEach(([bx, by]) => {
          put(bx, by, ink);
          put((bx + 1) % cols, by + flap, ink);
          put((bx + 2) % cols, by, ink);
        });
        // Mountain peaks with snow caps
        for (let x = 0; x < cols; x++) {
          const h1 = Math.max(0, 22 - Math.abs(x - Math.floor(cols * 0.15)));
          const h2 = Math.max(0, 28 - Math.abs(x - Math.floor(cols * 0.48)));
          const h3 = Math.max(0, 20 - Math.abs(x - Math.floor(cols * 0.82)));
          const h = Math.max(h1, h2, h3);
          for (let y = FLOOR - h; y <= FLOOR; y++) {
            put(x, y, y < FLOOR - h + 4 ? (dark ? "rgba(226,232,240,0.55)" : "rgba(255,255,255,0.7)") : hillNear);
          }
        }
      } else if (curScene === "harbor") {
        // Shimmering harbor water
        for (let y = FLOOR - 5; y <= FLOOR; y++) {
          for (let x = 0; x < cols; x++) {
            const shimmer = move && Math.sin(time * 3 + x * 0.4 + y) > 0.65;
            put(x, y, shimmer ? accent : "rgba(14, 165, 233, 0.22)");
          }
        }
        // Sailing boat gliding across the water
        const boatX = move ? (Math.floor(time * 2.5) % (cols - 16)) + 4 : 60;
        const bob = move && Math.sin(time * 3) > 0 ? 0 : 1;
        row(boatX, FLOOR - 6 + bob, "aaaaaaaa");
        row(boatX + 1, FLOOR - 5 + bob, "kkkkkk");
        for (let sy = 1; sy <= 6; sy++) {
          put(boatX + 3, FLOOR - 6 - sy + bob, ink);
          for (let sx = 4; sx <= 4 + (6 - sy); sx++) {
            put(boatX + sx, FLOOR - 6 - sy + bob, "rgba(255,255,255,0.65)");
          }
        }
        // Lighthouse on far right
        const lx = cols - 12;
        for (let y = FLOOR - 18; y <= FLOOR - 5; y++) row(lx, y, "kkk");
        put(lx + 1, FLOOR - 19, "#fde047");
        if (move && Math.floor(time * 2) % 2 === 0) {
          row(lx - 4, FLOOR - 19, "aaaa");
        }
      } else if (curScene === "desert") {
        // Warm sun/moon
        const sunX = Math.floor(cols * 0.78);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 10) put(sunX + dx, 15 + dy, "#fb923c");
          }
        }
        // Floating hot-air balloon
        const balX = move ? (Math.floor(time * 1.4) % (cols - 16)) + 8 : 55;
        const balY = 18 + (move ? Math.round(Math.sin(time * 1.5) * 2) : 0);
        row(balX + 1, balY, "aaaa");
        row(balX, balY + 1, "aAAaaa");
        row(balX, balY + 2, "aAAaaa");
        row(balX + 1, balY + 3, "aaaa");
        put(balX + 2, balY + 5, ink);
        put(balX + 3, balY + 5, ink);
        // Rolling dunes
        for (let x = 0; x < cols; x++) {
          const dh = Math.round(8 + 6 * Math.sin(x * 0.06) + 4 * Math.cos(x * 0.11));
          for (let y = FLOOR - dh; y <= FLOOR; y++) {
            put(x, y, y === FLOOR - dh ? "rgba(251,191,36,0.45)" : "rgba(180,83,9,0.22)");
          }
        }
      } else {
        // AI Lab / Orbit: floating data sparks & orbiting satellite
        for (let i = 0; i < 28; i++) {
          const sx = (i * 17 + 5) % cols;
          const sy = move ? FLOOR - 4 - (Math.floor(time * 2.4 + i * 7) % (FLOOR - 10)) : 18 + ((i * 3) % 40);
          put(sx, sy, i % 3 === 0 ? accent : skyDot);
        }
        const satX = move ? Math.floor(time * 4) % cols : 65;
        const satY = 14 + (move ? Math.round(Math.sin(time * 2) * 3) : 0);
        row(satX, satY, "aa.kk.aa");
        row(satX, satY + 1, "aa.kk.aa");
      }

      // 2. Status word above character
      const word = greeting ? "HELLO" : STATE_WORDS[curState];
      const wordCols = word.length * 4 - 1;
      const wordLeft = Math.max(2, CX - Math.floor(wordCols / 2));
      const wordTop = Math.max(10, HEAD_TOP - 9);
      [...word].forEach((letter, index) => {
        const glyph = FONT[letter] || FONT[" "];
        [...glyph].forEach((bit, i) => {
          if (bit !== "1") return;
          put(wordLeft + index * 4 + (i % 3), wordTop + Math.floor(i / 3), accent);
        });
      });

      // 3. Full-body Character (Customized to Tarun's photos)
      const breathing = move && Math.sin(time * 1.8) > 0.3;
      const drop = breathing ? 1 : 0;
      const nod = curState === "speaking" && move && Math.sin(time * 6) > 0.7 ? 1 : 0;
      const headDrop = drop + nod;
      const lean = curState === "listening" ? 1 : curState === "thinking" ? -1 : 0;
      const blinking = move && now < act.blinkUntil;
      const glancing = move && now < act.glanceUntil && (curState === "idle" || curState === "listening");

      centered(LEGS, LEGS_TOP);
      centered(BODY, BODY_TOP, drop);

      // Blush/light-pink open-collar shirt inside dark blazer
      const shirtRows: Array<[number, number, string]> = isRobot
        ? [
            [5, 0, "wwwwww"],
            [6, 1, "waaw"],
            [6, 2, "waaw"],
            [7, 3, "aa"],
          ]
        : [
            [5, 0, "PPPPPP"],
            [6, 1, "PPPP"],
            [6, 2, "PPPP"],
            [7, 3, "PP"],
            [7, 4, "PP"],
          ];
      shirtRows.forEach(([x, y, letters]) => row(BODY_LEFT + 5 + x, BODY_TOP + 2 + y + drop, letters));

      // Head + neat side-swept black hair
      const headRows = HEAD.map((letters, y) => {
        const left = 11 - Math.floor(letters.length / 2);
        return [...letters]
          .map((letter, i) => {
            const x = left + i;
            if (letter !== "s" || isRobot) return letter;
            if (x === 6 && y >= 2 && y <= 4) return "H";
            if (y >= 1 && y <= 4) return "h";
            if (y >= 5 && y <= 9 && (x <= 1 || x >= 20)) return "h";
            if (y === 5 && x >= 7 && x <= 19) return "h";
            return letter;
          })
          .join("");
      });

      const hx = (x: number) => HEAD_LEFT + x + lean;
      const hy = (y: number) => HEAD_TOP + y + headDrop;
      headRows.forEach((letters, y) => row(hx(11 - Math.floor(letters.length / 2)), hy(y), letters));

      const raised = greeting || curState === "listening";
      for (const x0 of [4, 14]) {
        if (!isRobot) row(hx(x0), hy(raised ? 5 : 6), "kkkk");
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
        // Nose
        put(hx(10), hy(12), "S");
        put(hx(11), hy(12), "S");

        // Rimless rectangular glasses with thin dark top bar & bridge + blue glint
        row(hx(3), hy(8), "kkkkkk");
        row(hx(13), hy(8), "kkkkkk");
        row(hx(9), hy(9), "kkkk");
        put(hx(2), hy(9), "k");
        put(hx(19), hy(9), "k");
        put(hx(4), hy(9), "g");
        put(hx(14), hy(9), "g");

        // Trimmed mustache & chin goatee (matching Tarun's photos)
        row(hx(8), hy(13), "hhhhhh");
        row(hx(9), hy(17), "hhhh");
        row(hx(9), hy(18), "hhhh");
      }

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

      // 5. Topic-reactive prop
      const propKey = isRobot
        ? "bulb"
        : topicRef.current === "projects" || topicRef.current === "experience"
        ? "laptop"
        : topicRef.current === "skills" || topicRef.current === "education"
        ? "gear"
        : "chai";
      const prop = PROPS[propKey];
      const propActive = move && prop.busy.includes(curState);
      const propRows = prop.frames[propActive ? Math.floor(time * 2.5) % prop.frames.length : 0];
      const propX = CX + 19;
      propRows.forEach((letters, y) => {
        [...letters].forEach((letter, x) => {
          if (letter !== ".") {
            put(
              propX + x,
              FLOOR + 1 - propRows.length + y,
              letter === "w" ? (dark ? "#3f3f46" : "#ffffff") : letter
            );
          }
        });
      });

      // 6. Listening bars / Thinking bubbles
      if (curState === "listening") {
        const barBaseX = Math.max(2, CX - 26);
        for (let i = 0; i < 4; i++) {
          const barH = Math.max(2, Math.round((0.45 + 0.5 * Math.sin(time * 10 + i * 1.4)) * 18));
          for (let h = 0; h < barH; h++) row(barBaseX + i * 3, FLOOR - h, "aa");
        }
      } else if (curState === "thinking") {
        const count = move ? Math.floor(time * 3.5) % 3 : 2;
        [
          [CX + 14, HEAD_TOP - 2, 2],
          [CX + 18, HEAD_TOP - 7, 3],
          [CX + 23, HEAD_TOP - 13, 4],
        ].forEach(([x, y, size], i) => {
          if (i <= count) {
            for (let dy = 0; dy < size; dy++) row(x, y + dy, "a".repeat(size));
          }
        });
      }

      const picture = Array.from(lit.entries())
        .map(([k, v]) => `${k}:${v}`)
        .join("|");
      if (picture === lastPicture) return;
      lastPicture = picture;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const r = cell * 0.42;
      for (const [key, color] of lit) {
        const [x, y] = key.split(",").map(Number);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none select-none z-0"
      aria-hidden="true"
    />
  );
}
