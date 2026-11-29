export type PixelScene =
  | "taj"
  | "kedarnath"
  | "ram_mandir"
  | "kashi"
  | "somnath"
  | "konark"
  | "meenakshi"
  | "brihadeeswarar"
  | "akshardham"
  | "golden_temple"
  | "hawa_mahal"
  | "india_gate"
  | "gateway"
  | "qutub"
  | "statue_unity"
  | "hampi"
  | "rishikesh"
  | "skyline"
  | "paris"
  | "desert"
  | "mountains"
  | "harbor"
  | "colosseum"
  | "liberty"
  | "big_ben"
  | "aurora"
  | "office"
  | "party"
  | "trekking"
  | "camping"
  | "safari"
  | "beach"
  | "studio";

export interface SceneMeta {
  label: string;
  dark: string;
  light: string;
}

export const SCENE_META: Record<PixelScene, SceneMeta> = {
  taj: {
    label: "Taj Mahal · India",
    dark: "bg-gradient-to-b from-slate-950 via-purple-950/60 to-slate-900",
    light: "bg-gradient-to-b from-rose-50 via-amber-50/60 to-sky-50",
  },
  kedarnath: {
    label: "Kedarnath Temple · India",
    dark: "bg-gradient-to-b from-slate-950 via-sky-950/60 to-slate-900",
    light: "bg-gradient-to-b from-sky-100 via-slate-50 to-indigo-50",
  },
  ram_mandir: {
    label: "Ram Mandir · Ayodhya",
    dark: "bg-gradient-to-b from-slate-950 via-orange-950/45 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/60 to-rose-50",
  },
  kashi: {
    label: "Kashi Ghats · Varanasi",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-orange-50 via-amber-50/60 to-sky-50",
  },
  somnath: {
    label: "Somnath Temple · Gujarat",
    dark: "bg-gradient-to-b from-slate-950 via-blue-950/55 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-amber-50/50 to-blue-50",
  },
  konark: {
    label: "Konark Sun Temple · Odisha",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/45 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-stone-100 to-orange-50",
  },
  meenakshi: {
    label: "Meenakshi Temple · Madurai",
    dark: "bg-gradient-to-b from-slate-950 via-fuchsia-950/45 to-slate-900",
    light: "bg-gradient-to-b from-pink-50 via-amber-50/50 to-sky-50",
  },
  brihadeeswarar: {
    label: "Brihadeeswarar · Thanjavur",
    dark: "bg-gradient-to-b from-slate-950 via-stone-900 to-slate-950",
    light: "bg-gradient-to-b from-amber-50 via-stone-100 to-sky-50",
  },
  akshardham: {
    label: "Akshardham · India",
    dark: "bg-gradient-to-b from-slate-950 via-rose-950/40 to-slate-900",
    light: "bg-gradient-to-b from-rose-50 via-amber-50/50 to-sky-50",
  },
  golden_temple: {
    label: "Harmandir Sahib · Amritsar",
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/55 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-sky-50 to-blue-50",
  },
  hawa_mahal: {
    label: "Hawa Mahal · Jaipur",
    dark: "bg-gradient-to-b from-slate-950 via-rose-950/50 to-slate-900",
    light: "bg-gradient-to-b from-rose-50 via-pink-50/60 to-amber-50",
  },
  india_gate: {
    label: "India Gate · New Delhi",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/35 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-sky-50 to-slate-100",
  },
  gateway: {
    label: "Gateway of India · Mumbai",
    dark: "bg-gradient-to-b from-slate-950 via-blue-950/60 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-blue-50/60 to-amber-50",
  },
  qutub: {
    label: "Qutub Minar · New Delhi",
    dark: "bg-gradient-to-b from-slate-950 via-orange-950/35 to-slate-900",
    light: "bg-gradient-to-b from-orange-50 via-stone-50 to-sky-50",
  },
  statue_unity: {
    label: "Statue of Unity · Gujarat",
    dark: "bg-gradient-to-b from-slate-950 via-teal-950/45 to-slate-900",
    light: "bg-gradient-to-b from-teal-50 via-sky-50 to-emerald-50",
  },
  hampi: {
    label: "Hampi Ruins · Karnataka",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/50 to-stone-100",
  },
  rishikesh: {
    label: "Rishikesh Ganga · Uttarakhand",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/45 to-slate-900",
    light: "bg-gradient-to-b from-emerald-50 via-sky-50 to-cyan-50",
  },
  skyline: {
    label: "City Skyline",
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-indigo-50/70 to-slate-100",
  },
  paris: {
    label: "Eiffel Tower · Paris",
    dark: "bg-gradient-to-b from-slate-950 via-violet-950/65 to-slate-900",
    light: "bg-gradient-to-b from-indigo-50 via-violet-50/60 to-slate-100",
  },
  desert: {
    label: "Giza Pyramids · Egypt",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/60 to-yellow-50",
  },
  mountains: {
    label: "Peaks & Torii · Japan",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/35 to-slate-900",
    light: "bg-gradient-to-b from-sky-100 via-emerald-50/50 to-slate-100",
  },
  harbor: {
    label: "Harbor Opera · Sydney",
    dark: "bg-gradient-to-b from-slate-950 via-blue-950/60 to-slate-900",
    light: "bg-gradient-to-b from-cyan-50 via-sky-100/70 to-blue-50",
  },
  colosseum: {
    label: "Colosseum · Rome",
    dark: "bg-gradient-to-b from-slate-950 via-stone-900 to-slate-950",
    light: "bg-gradient-to-b from-amber-50 via-stone-100 to-sky-50",
  },
  liberty: {
    label: "Statue of Liberty · NYC",
    dark: "bg-gradient-to-b from-slate-950 via-teal-950/50 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-teal-50/60 to-blue-50",
  },
  big_ben: {
    label: "Big Ben · London",
    dark: "bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/60",
    light: "bg-gradient-to-b from-slate-100 via-sky-50 to-indigo-50",
  },
  aurora: {
    label: "Northern Lights · Iceland",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/55 to-indigo-950",
    light: "bg-gradient-to-b from-teal-50 via-indigo-50 to-slate-100",
  },
  office: {
    label: "IT Office · Tech Space",
    dark: "bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950/50",
    light: "bg-gradient-to-b from-slate-50 via-blue-50/50 to-indigo-50",
  },
  party: {
    label: "Rooftop Party · Music",
    dark: "bg-gradient-to-b from-slate-950 via-fuchsia-950/60 to-violet-950",
    light: "bg-gradient-to-b from-fuchsia-50 via-purple-50 to-amber-50",
  },
  trekking: {
    label: "Trekking & Nature Trails",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/50 to-slate-900",
    light: "bg-gradient-to-b from-emerald-50 via-sky-50 to-amber-50",
  },
  camping: {
    label: "Tenting Under the Stars",
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/70 to-amber-950/25",
    light: "bg-gradient-to-b from-indigo-50 via-amber-50/50 to-emerald-50",
  },
  safari: {
    label: "Jungle & Wildlife Safari",
    dark: "bg-gradient-to-b from-slate-950 via-green-950/55 to-slate-900",
    light: "bg-gradient-to-b from-lime-50 via-emerald-50 to-amber-50",
  },
  beach: {
    label: "Coastal Sunset · Palms",
    dark: "bg-gradient-to-b from-slate-950 via-rose-950/45 to-blue-950",
    light: "bg-gradient-to-b from-orange-50 via-rose-50/60 to-cyan-50",
  },
  studio: {
    label: "AI Lab Orbit",
    dark: "bg-gradient-to-b from-slate-950 via-cyan-950/45 to-slate-900",
    light: "bg-gradient-to-b from-cyan-50 via-slate-50 to-indigo-50",
  },
};

export const SCENE_ORDER = Object.keys(SCENE_META) as PixelScene[];

interface SceneContext {
  cols: number;
  FLOOR: number;
  time: number;
  move: boolean;
  dark: boolean;
  ink: string;
  accent: string;
  put: (x: number, y: number, color: string) => void;
  row: (x: number, y: number, letters: string) => void;
}

export function drawGlobalScene(scene: PixelScene, ctx: SceneContext): void {
  const { cols, FLOOR, time, move, dark, ink, accent, put } = ctx;
  const skyDot = dark ? "rgba(148,163,184,0.28)" : "rgba(100,116,139,0.22)";
  const hillFar = dark ? "rgba(30,41,59,0.72)" : "rgba(148,163,184,0.32)";
  const hillNear = dark ? "rgba(15,23,42,0.85)" : "rgba(100,116,139,0.22)";
  const sandstone = dark ? "rgba(217,119,6,0.48)" : "rgba(180,83,9,0.45)";
  const marble = dark ? "rgba(226,232,240,0.52)" : "rgba(255,255,255,0.85)";
  const saffron = "#f97316";
  const gold = "#fbbf24";

  // Horizon floor line
  for (let x = 0; x < cols; x++) {
    put(x, FLOOR + 1, dark ? "rgba(148,163,184,0.3)" : "rgba(71,85,105,0.28)");
    if (x % 4 === 0) put(x, FLOOR + 4, skyDot);
  }

  const drawStars = (count = 18) => {
    for (let i = 0; i < count; i++) {
      const sx = (i * 23 + 7) % cols;
      const sy = 6 + ((i * 13) % Math.max(12, FLOOR - 34));
      put(sx, sy, move && Math.sin(time * 2.2 + i * 1.3) > 0.45 ? accent : skyDot);
    }
  };

  const drawWater = (rowsUp = 5) => {
    for (let y = FLOOR - rowsUp; y <= FLOOR; y++) {
      for (let x = 0; x < cols; x++) {
        const shimmer = move && Math.sin(time * 3 + x * 0.4 + y) > 0.65;
        put(x, y, shimmer ? accent : "rgba(14, 165, 233, 0.22)");
      }
    }
  };

  const drawShikhar = (cx: number, baseY: number, height: number, halfW: number, color: string, flag = true) => {
    for (let y = 0; y < height; y++) {
      const w = Math.max(1, Math.round(halfW * (1 - (y / height) * 0.85)));
      for (let dx = -w; dx <= w; dx++) {
        put(cx + dx, baseY - y, Math.abs(dx) === w ? color : y % 3 === 0 ? gold : color);
      }
    }
    put(cx, baseY - height, gold);
    if (flag) {
      put(cx, baseY - height - 1, ink);
      put(cx, baseY - height - 2, ink);
      const wave = move && Math.floor(time * 4) % 2 === 0 ? 1 : 0;
      put(cx + 1, baseY - height - 2, saffron);
      put(cx + 2, baseY - height - 2 + wave, saffron);
    }
  };

  const drawDiyas = (startX: number, endX: number, y: number) => {
    for (let x = startX; x <= endX; x += 6) {
      put(x, y, sandstone);
      put(x + 1, y, sandstone);
      const flicker = move && Math.floor(time * 5 + x) % 2 === 0;
      put(x, y - 1, flicker ? "#fde047" : saffron);
    }
  };

  const cx = Math.floor(cols * 0.68);

  switch (scene) {
    case "taj": {
      drawStars(14);
      for (let x = cx - 22; x <= cx + 22; x++) {
        put(x, FLOOR, marble);
        put(x, FLOOR - 1, skyDot);
      }
      for (let x = cx - 14; x <= cx + 14; x++) {
        put(x, FLOOR + 2, move && Math.sin(time * 2.5 + x * 0.5) > 0.5 ? accent : "rgba(56,189,248,0.35)");
      }
      [-20, -14, 14, 20].forEach((dx) => {
        const mh = Math.abs(dx) === 20 ? 15 : 13;
        for (let y = FLOOR - mh; y < FLOOR - 1; y++) put(cx + dx, y, marble);
        put(cx + dx, FLOOR - mh - 1, accent);
      });
      for (let y = FLOOR - 11; y < FLOOR - 1; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          put(x, y, Math.abs(x - cx) <= 2 && y >= FLOOR - 8 ? hillNear : marble);
        }
      }
      for (let dy = 0; dy <= 8; dy++) {
        const halfW = dy < 2 ? 2 : dy < 5 ? 5 : dy < 7 ? 4 : 2;
        for (let dx = -halfW; dx <= halfW; dx++) put(cx + dx, FLOOR - 12 - dy, marble);
      }
      put(cx, FLOOR - 21, gold);
      put(cx, FLOOR - 22, gold);
      break;
    }

    case "kedarnath": {
      // Himalayan peaks behind + falling snow
      for (let x = 0; x < cols; x++) {
        const h = Math.max(
          Math.max(0, 26 - Math.abs(x - Math.floor(cols * 0.52))),
          Math.max(0, 22 - Math.abs(x - Math.floor(cols * 0.82)))
        );
        for (let y = FLOOR - h; y <= FLOOR; y++) {
          put(x, y, y < FLOOR - h + 5 ? marble : hillFar);
        }
      }
      for (let i = 0; i < 20; i++) {
        const sx = (i * 19 + 3) % cols;
        const sy = move ? (Math.floor(time * 4 + i * 7) % (FLOOR - 4)) : (i * 5) % FLOOR;
        put(sx, sy, marble);
      }
      // Stone temple
      for (let y = FLOOR - 8; y <= FLOOR; y++) {
        for (let x = cx - 8; x <= cx + 8; x++) put(x, y, hillNear);
      }
      drawShikhar(cx, FLOOR - 8, 14, 5, sandstone, true);
      break;
    }

    case "ram_mandir": {
      drawStars(14);
      // Grand multi-tiered Nagara mandir
      for (let x = cx - 22; x <= cx + 22; x++) {
        put(x, FLOOR, sandstone);
        put(x, FLOOR - 1, sandstone);
      }
      drawShikhar(cx - 12, FLOOR - 2, 12, 4, sandstone, true);
      drawShikhar(cx, FLOOR - 2, 22, 6, sandstone, true);
      drawShikhar(cx + 12, FLOOR - 2, 14, 4, sandstone, true);
      drawDiyas(cx - 20, cx + 20, FLOOR - 1);
      break;
    }

    case "kashi": {
      drawStars(12);
      drawWater(5);
      // Stepped ghats
      for (let step = 0; step < 5; step++) {
        for (let x = cx - 24; x <= cx + 24; x++) {
          put(x, FLOOR - 5 - step, step % 2 === 0 ? sandstone : hillFar);
        }
      }
      drawShikhar(cx - 8, FLOOR - 10, 14, 4, sandstone, true);
      drawShikhar(cx + 8, FLOOR - 10, 17, 5, gold, true);
      drawDiyas(cx - 22, cx + 22, FLOOR - 6);
      break;
    }

    case "somnath": {
      drawWater(4);
      for (let x = cx - 16; x <= cx + 16; x++) {
        for (let y = FLOOR - 9; y <= FLOOR - 4; y++) put(x, y, sandstone);
      }
      drawShikhar(cx, FLOOR - 10, 19, 6, sandstone, true);
      drawShikhar(cx - 10, FLOOR - 10, 10, 3, sandstone, false);
      break;
    }

    case "konark": {
      drawStars(10);
      for (let y = FLOOR - 10; y <= FLOOR; y++) {
        for (let x = cx - 16; x <= cx + 16; x++) put(x, y, sandstone);
      }
      drawShikhar(cx - 4, FLOOR - 11, 18, 6, sandstone, true);
      // Iconic carved chariot wheels
      [-10, 0, 10].forEach((dx) => {
        for (let dy = -3; dy <= 3; dy++) {
          for (let wx = -3; wx <= 3; wx++) {
            const d2 = wx * wx + dy * dy;
            if (d2 >= 5 && d2 <= 10) put(cx + dx + wx, FLOOR - 3 + dy, gold);
          }
        }
        put(cx + dx, FLOOR - 3, gold);
      });
      break;
    }

    case "meenakshi": {
      drawStars(12);
      // Towering colorful stepped Dravidian gopurams
      const drawGopuram = (gx: number, h: number, baseW: number) => {
        for (let y = 0; y < h; y++) {
          const w = Math.max(2, Math.round(baseW * (1 - (y / h) * 0.65)));
          const tierColor = y % 4 === 0 ? "#ec4899" : y % 4 === 1 ? "#f59e0b" : y % 4 === 2 ? "#06b6d4" : sandstone;
          for (let dx = -w; dx <= w; dx++) put(gx + dx, FLOOR - y, tierColor);
        }
        put(gx - 1, FLOOR - h, gold);
        put(gx + 1, FLOOR - h, gold);
      };
      drawGopuram(cx - 12, 18, 6);
      drawGopuram(cx + 8, 24, 7);
      break;
    }

    case "brihadeeswarar": {
      drawStars(12);
      // Grand stepped Chola Vimana
      for (let x = cx - 18; x <= cx + 18; x++) {
        for (let y = FLOOR - 6; y <= FLOOR; y++) put(x, y, sandstone);
      }
      for (let y = 0; y < 22; y++) {
        const w = Math.max(2, Math.round(10 * (1 - (y / 22) * 0.75)));
        for (let dx = -w; dx <= w; dx++) {
          put(cx + dx, FLOOR - 7 - y, y % 2 === 0 ? sandstone : hillFar);
        }
      }
      put(cx, FLOOR - 30, gold);
      put(cx, FLOOR - 31, gold);
      break;
    }

    case "akshardham": {
      drawWater(3);
      for (let y = FLOOR - 9; y <= FLOOR - 3; y++) {
        for (let x = cx - 18; x <= cx + 18; x++) put(x, y, sandstone);
      }
      drawShikhar(cx - 11, FLOOR - 10, 10, 4, marble, false);
      drawShikhar(cx, FLOOR - 10, 17, 6, sandstone, true);
      drawShikhar(cx + 11, FLOOR - 10, 10, 4, marble, false);
      break;
    }

    case "golden_temple": {
      drawStars(16);
      drawWater(6);
      // Golden pavilion in the Amrit Sarovar
      for (let y = FLOOR - 14; y <= FLOOR - 5; y++) {
        for (let x = cx - 11; x <= cx + 11; x++) {
          put(x, y, y < FLOOR - 10 ? gold : marble);
        }
      }
      for (let dy = 0; dy <= 5; dy++) {
        const w = Math.max(1, 5 - dy);
        for (let dx = -w; dx <= w; dx++) put(cx + dx, FLOOR - 15 - dy, gold);
      }
      put(cx, FLOOR - 21, "#fde047");
      break;
    }

    case "hawa_mahal": {
      drawStars(10);
      const pink = "rgba(244, 63, 94, 0.52)";
      // 5-story honeycomb pink facade
      for (let story = 0; story < 5; story++) {
        const w = 14 - story * 2;
        const y0 = FLOOR - story * 4;
        for (let y = y0 - 3; y <= y0; y++) {
          for (let dx = -w; dx <= w; dx++) {
            const isWindow = Math.abs(dx) % 3 === 1 && y === y0 - 1;
            put(cx + dx, y, isWindow ? gold : pink);
          }
        }
      }
      break;
    }

    case "india_gate": {
      drawStars(14);
      // Triumphal arch
      for (let y = FLOOR - 20; y <= FLOOR; y++) {
        for (let dx = -9; dx <= 9; dx++) {
          const isArch = Math.abs(dx) <= 4 && y >= FLOOR - 12;
          if (!isArch) put(cx + dx, y, sandstone);
        }
      }
      // Amar Jawan Jyoti flame
      const flicker = move && Math.floor(time * 5) % 2 === 0;
      put(cx, FLOOR - 1, saffron);
      put(cx, FLOOR - 2, flicker ? "#fde047" : saffron);
      break;
    }

    case "gateway": {
      drawWater(4);
      for (let y = FLOOR - 18; y <= FLOOR - 4; y++) {
        for (let dx = -12; dx <= 12; dx++) {
          const isArch = Math.abs(dx) <= 4 && y >= FLOOR - 13;
          if (!isArch) put(cx + dx, y, sandstone);
        }
      }
      // Side domes
      [-9, 9].forEach((dx) => {
        for (let x = cx + dx - 2; x <= cx + dx + 2; x++) put(x, FLOOR - 19, sandstone);
        put(cx + dx, FLOOR - 20, gold);
      });
      break;
    }

    case "qutub": {
      drawStars(16);
      // Tall tapering fluted victory tower
      for (let y = 0; y < 34; y++) {
        const w = Math.max(1, Math.round(5 - (y / 34) * 3.5));
        for (let dx = -w; dx <= w; dx++) {
          put(cx + dx, FLOOR - y, y % 7 === 0 ? gold : sandstone);
        }
      }
      break;
    }

    case "statue_unity": {
      drawWater(4);
      // Hills behind
      for (let x = 0; x < cols; x++) {
        const h = Math.max(0, 12 - Math.abs(x - cx + 16));
        for (let y = FLOOR - 4 - h; y <= FLOOR - 4; y++) put(x, y, hillFar);
      }
      // Pedestal + colossal statue silhouette
      for (let y = FLOOR - 10; y <= FLOOR - 4; y++) {
        for (let dx = -5; dx <= 5; dx++) put(cx + dx, y, hillNear);
      }
      for (let y = FLOOR - 28; y < FLOOR - 10; y++) {
        const w = y < FLOOR - 23 ? 2 : 3;
        for (let dx = -w; dx <= w; dx++) put(cx + dx, y, sandstone);
      }
      break;
    }

    case "hampi": {
      // Hampi granite boulders + Virupaksha gopuram
      [
        [cx - 18, 6],
        [cx + 16, 7],
        [cx + 24, 5],
      ].forEach(([bx, r]) => {
        for (let dy = -r; dy <= 0; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r) put(bx + dx, FLOOR + dy, hillFar);
          }
        }
      });
      drawShikhar(cx, FLOOR, 20, 6, sandstone, true);
      break;
    }

    case "rishikesh": {
      drawWater(5);
      // Suspension bridge (Lakshman Jhula)
      [-18, 18].forEach((dx) => {
        for (let y = FLOOR - 18; y <= FLOOR - 5; y++) put(cx + dx, y, sandstone);
      });
      for (let dx = -24; dx <= 24; dx++) {
        put(cx + dx, FLOOR - 9, ink);
        const sag = Math.round((dx * dx) / 70);
        put(cx + dx, FLOOR - 18 + Math.min(8, sag), accent);
      }
      drawDiyas(cx - 16, cx + 16, FLOOR - 6);
      break;
    }

    case "skyline": {
      drawStars(22);
      const planeX = move ? Math.floor(time * 5.5) % (cols + 20) : 40;
      if (planeX < cols) {
        put(planeX, 11, accent);
        put(planeX + 3, 11, accent);
        if (Math.floor(time * 4) % 2 === 0) put(planeX + 2, 10, "#ef4444");
      }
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
      const trainX = move ? Math.floor(time * 14) % (cols + 30) : 20;
      for (let c = 0; c < 14; c++) {
        const tx = (trainX - c + cols) % cols;
        put(tx, FLOOR - 2, c % 3 === 0 ? "#fde047" : accent);
        put(tx, FLOOR - 1, hillNear);
      }
      break;
    }

    case "paris": {
      drawStars(20);
      const towerColor = dark ? "rgba(251,191,36,0.45)" : "rgba(71,85,105,0.55)";
      for (let h = 0; h <= 34; h++) {
        const y = FLOOR - h;
        const half =
          h < 10
            ? Math.round(9 - h * 0.4)
            : h < 20
            ? Math.round(5 - (h - 10) * 0.25)
            : Math.max(1, Math.round(2.5 - (h - 20) * 0.14));
        for (let dx = -half; dx <= half; dx++) {
          const isGap = h < 6 && Math.abs(dx) < half - 2;
          const isEdge = Math.abs(dx) >= half - 1 || h === 9 || h === 19;
          if (!isGap && (isEdge || (dx + h) % 2 === 0)) put(cx + dx, y, towerColor);
        }
      }
      if (move && Math.floor(time * 3) % 2 === 0) {
        put(cx, FLOOR - 35, "#fde047");
        put(cx - 2, FLOOR - 35, accent);
        put(cx + 2, FLOOR - 35, accent);
      }
      break;
    }

    case "desert": {
      const sunX = Math.floor(cols * 0.78);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) put(sunX + dx, 15 + dy, "#fb923c");
        }
      }
      const pyColor = dark ? "rgba(217,119,6,0.42)" : "rgba(217,119,6,0.35)";
      [
        [Math.floor(cols * 0.56), 16],
        [Math.floor(cols * 0.72), 21],
        [Math.floor(cols * 0.86), 13],
      ].forEach(([px, ph]) => {
        for (let y = 0; y < ph; y++) {
          const half = ph - y;
          for (let dx = -half; dx <= half; dx++) {
            put(px + dx, FLOOR - 6 - y, dx === 0 ? "rgba(251,191,36,0.45)" : pyColor);
          }
        }
      });
      for (let x = 0; x < cols; x++) {
        const dh = Math.round(7 + 5 * Math.sin(x * 0.06) + 3 * Math.cos(x * 0.11));
        for (let y = FLOOR - dh; y <= FLOOR; y++) {
          put(x, y, y === FLOOR - dh ? "rgba(251,191,36,0.45)" : "rgba(180,83,9,0.22)");
        }
      }
      break;
    }

    case "mountains": {
      const drift = move ? Math.floor(time * 1.5) % cols : 0;
      [[12, 12], [62, 9], [115, 14]].forEach(([cx0, cy0]) => {
        const x0 = (cx0 + drift) % cols;
        for (let i = 0; i < 9; i++) put((x0 + i) % cols, cy0, skyDot);
        for (let i = 2; i < 7; i++) put((x0 + i) % cols, cy0 - 1, skyDot);
      });
      for (let x = 0; x < cols; x++) {
        const h = Math.max(
          Math.max(0, 22 - Math.abs(x - Math.floor(cols * 0.15))),
          Math.max(0, 28 - Math.abs(x - Math.floor(cols * 0.48))),
          Math.max(0, 20 - Math.abs(x - Math.floor(cols * 0.82)))
        );
        for (let y = FLOOR - h; y <= FLOOR; y++) {
          put(x, y, y < FLOOR - h + 4 ? marble : hillNear);
        }
      }
      const gx = Math.floor(cols * 0.72);
      for (let y = FLOOR - 9; y <= FLOOR; y++) {
        put(gx - 3, y, "#ef4444");
        put(gx + 3, y, "#ef4444");
      }
      for (let dx = -5; dx <= 5; dx++) put(gx + dx, FLOOR - 10, "#ef4444");
      for (let dx = -4; dx <= 4; dx++) put(gx + dx, FLOOR - 8, "#dc2626");
      break;
    }

    case "harbor": {
      drawWater(5);
      const ox = Math.floor(cols * 0.68);
      [0, 7, 13].forEach((offset, idx) => {
        const sh = 10 - idx * 2;
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x <= sh - y; x++) put(ox + offset + x, FLOOR - 6 - y, marble);
        }
      });
      const boatX = move ? (Math.floor(time * 2.5) % (cols - 16)) + 4 : 60;
      const bob = move && Math.sin(time * 3) > 0 ? 0 : 1;
      for (let dx = 0; dx < 8; dx++) put(boatX + dx, FLOOR - 6 + bob, accent);
      break;
    }

    case "colosseum": {
      drawStars(12);
      for (let y = FLOOR - 14; y <= FLOOR; y++) {
        for (let dx = -20; dx <= 20; dx++) {
          const isTopCut = dx > 4 && y < FLOOR - 10;
          const isArch = Math.abs(dx) % 4 === 0 && (y === FLOOR - 3 || y === FLOOR - 8);
          if (!isTopCut && !isArch) put(cx + dx, y, sandstone);
        }
      }
      break;
    }

    case "liberty": {
      drawWater(4);
      const teal = "#14b8a6";
      for (let y = FLOOR - 10; y <= FLOOR - 4; y++) {
        for (let dx = -5; dx <= 5; dx++) put(cx + dx, y, hillNear);
      }
      for (let y = FLOOR - 24; y < FLOOR - 10; y++) {
        for (let dx = -2; dx <= 2; dx++) put(cx + dx, y, teal);
      }
      // Raised torch
      for (let y = FLOOR - 29; y <= FLOOR - 20; y++) put(cx + 4, y, teal);
      const flicker = move && Math.floor(time * 5) % 2 === 0;
      put(cx + 4, FLOOR - 30, flicker ? "#fde047" : saffron);
      put(cx + 4, FLOOR - 31, saffron);
      break;
    }

    case "big_ben": {
      drawStars(14);
      drawWater(3);
      for (let y = FLOOR - 30; y <= FLOOR - 3; y++) {
        for (let dx = -4; dx <= 4; dx++) put(cx + dx, y, sandstone);
      }
      // Clock face
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) put(cx + dx, FLOOR - 24 + dy, "#fef08a");
      }
      // Spire
      for (let y = 0; y < 6; y++) {
        for (let dx = -(3 - Math.floor(y / 2)); dx <= 3 - Math.floor(y / 2); dx++) {
          put(cx + dx, FLOOR - 31 - y, hillNear);
        }
      }
      break;
    }

    case "aurora": {
      drawStars(20);
      // Shimmering aurora ribbons
      for (let x = 0; x < cols; x++) {
        const y1 = 12 + Math.round(4 * Math.sin(x * 0.08 + (move ? time * 1.4 : 0)));
        for (let dy = 0; dy < 5; dy++) {
          put(x, y1 + dy, dy < 2 ? "rgba(52,211,153,0.45)" : "rgba(167,139,250,0.35)");
        }
      }
      // Snowy fjords
      for (let x = 0; x < cols; x++) {
        const h = Math.max(0, 14 - Math.abs(x - Math.floor(cols * 0.72)));
        for (let y = FLOOR - h; y <= FLOOR; y++) put(x, y, y < FLOOR - h + 3 ? marble : hillNear);
      }
      break;
    }

    case "office": {
      // Glass office window frame + city lights outside
      for (let x = cx - 22; x <= cx + 22; x++) {
        put(x, FLOOR - 28, hillFar);
        put(x, FLOOR - 10, hillFar);
      }
      for (let y = FLOOR - 28; y <= FLOOR - 10; y++) {
        put(cx - 22, y, hillFar);
        put(cx + 22, y, hillFar);
        put(cx, y, hillFar);
      }
      // Dual-monitor glowing desk
      for (let x = cx - 18; x <= cx + 6; x++) put(x, FLOOR - 5, sandstone);
      put(cx - 16, FLOOR - 4, hillNear);
      put(cx + 4, FLOOR - 4, hillNear);
      for (let y = FLOOR - 11; y <= FLOOR - 6; y++) {
        for (let x = cx - 15; x <= cx - 8; x++) put(x, y, x === cx - 15 || x === cx - 8 ? ink : accent);
        for (let x = cx - 5; x <= cx + 2; x++) put(x, y, x === cx - 5 || x === cx + 2 ? ink : "rgba(99,102,241,0.65)");
      }
      // Server rack with blinking LEDs on the right
      for (let y = FLOOR - 20; y <= FLOOR; y++) {
        for (let x = cx + 12; x <= cx + 19; x++) put(x, y, hillNear);
        if (y % 3 === 0) {
          const blink = move && Math.floor(time * 4 + y) % 2 === 0;
          put(cx + 14, y, blink ? "#10b981" : accent);
          put(cx + 16, y, blink ? "#f59e0b" : "#ef4444");
        }
      }
      break;
    }

    case "party": {
      // Hanging party string lights & pulsing disco beams
      const partyColors = ["#ec4899", "#22d3ee", "#facc15", "#a855f7", "#10b981"];
      for (let x = 4; x < cols - 4; x += 5) {
        const sag = Math.round(3 * Math.sin((x / cols) * Math.PI));
        const c = partyColors[(x + (move ? Math.floor(time * 3) : 0)) % partyColors.length];
        put(x, 8 + sag, c);
      }
      // Laser beams from top center
      if (move) {
        const sweep = Math.sin(time * 2.2) * 14;
        for (let i = 0; i < 24; i++) {
          const lx = Math.round(cx + (i * sweep) / 14);
          const ly = 12 + i * 2;
          if (ly <= FLOOR) put(lx, ly, partyColors[i % partyColors.length]);
        }
      }
      // DJ Booth & bouncing equalizer bars
      for (let x = cx - 14; x <= cx + 14; x++) {
        for (let y = FLOOR - 6; y <= FLOOR; y++) put(x, y, hillNear);
      }
      for (let i = 0; i < 8; i++) {
        const bh = move ? 3 + Math.round(6 * Math.abs(Math.sin(time * 7 + i * 0.9))) : 5;
        for (let h = 0; h < bh; h++) {
          put(cx - 11 + i * 3, FLOOR - 7 - h, partyColors[i % partyColors.length]);
          put(cx - 10 + i * 3, FLOOR - 7 - h, partyColors[i % partyColors.length]);
        }
      }
      break;
    }

    case "trekking": {
      // Winding mountain trail + cascading waterfall + pine trees
      for (let x = 0; x < cols; x++) {
        const h = Math.max(0, 24 - Math.abs(x - cx));
        for (let y = FLOOR - h; y <= FLOOR; y++) put(x, y, hillFar);
      }
      // Waterfall cascading down
      for (let y = FLOOR - 18; y <= FLOOR; y++) {
        const shimmer = move && (y + Math.floor(time * 8)) % 3 === 0;
        put(cx - 6, y, shimmer ? marble : accent);
        put(cx - 5, y, shimmer ? accent : marble);
      }
      // Pine trees
      [cx - 18, cx + 10, cx + 20].forEach((tx) => {
        for (let y = FLOOR - 12; y <= FLOOR - 3; y++) {
          const w = Math.floor((y - (FLOOR - 12)) / 2);
          for (let dx = -w; dx <= w; dx++) put(tx + dx, y, "#15803d");
        }
        for (let y = FLOOR - 2; y <= FLOOR; y++) put(tx, y, sandstone);
      });
      // Trail signpost
      for (let y = FLOOR - 7; y <= FLOOR; y++) put(cx + 3, y, sandstone);
      put(cx + 4, FLOOR - 6, gold);
      put(cx + 5, FLOOR - 6, gold);
      break;
    }

    case "camping": {
      drawStars(26);
      // Pine forest silhouette
      [cx - 22, cx - 15, cx + 18, cx + 25].forEach((tx) => {
        for (let y = FLOOR - 11; y <= FLOOR; y++) {
          const w = Math.floor((y - (FLOOR - 11)) / 3);
          for (let dx = -w; dx <= w; dx++) put(tx + dx, y, "#166534");
        }
      });
      // Glowing pitched tent
      for (let y = 0; y < 11; y++) {
        const half = y;
        for (let dx = -half; dx <= half; dx++) {
          const isDoor = Math.abs(dx) <= 2 && y >= 5;
          put(cx - 4 + dx, FLOOR - 10 + y, isDoor ? "#fde047" : "#0ea5e9");
        }
      }
      // Crackling campfire + rising embers
      put(cx + 9, FLOOR, sandstone);
      put(cx + 10, FLOOR, sandstone);
      put(cx + 11, FLOOR, sandstone);
      const flame = move && Math.floor(time * 6) % 2 === 0;
      put(cx + 10, FLOOR - 1, saffron);
      put(cx + 10, FLOOR - 2, flame ? "#fde047" : saffron);
      if (move) {
        const emberY = FLOOR - 4 - (Math.floor(time * 3) % 8);
        put(cx + 10 + (Math.floor(time * 2) % 2), emberY, "#fde047");
      }
      break;
    }

    case "safari": {
      // Jungle canopy & acacia trees
      const green = "#16a34a";
      const darkGreen = "#14532d";
      for (let y = FLOOR - 16; y <= FLOOR; y++) put(cx - 16, y, sandstone);
      for (let dx = -9; dx <= 9; dx++) {
        put(cx - 16 + dx, FLOOR - 17, green);
        put(cx - 16 + dx, FLOOR - 16, darkGreen);
      }
      // Giraffe silhouette walking/grazing on right
      const gx = cx + 8 + (move ? Math.round(Math.sin(time * 0.8) * 3) : 0);
      for (let y = FLOOR - 6; y <= FLOOR; y++) {
        put(gx - 2, y, gold);
        put(gx + 2, y, gold);
      }
      for (let dx = -2; dx <= 3; dx++) {
        put(gx + dx, FLOOR - 7, gold);
        put(gx + dx, FLOOR - 8, saffron);
      }
      // Long neck & head
      for (let y = FLOOR - 17; y <= FLOOR - 8; y++) put(gx + 3, y, gold);
      put(gx + 4, FLOOR - 17, gold);
      put(gx + 5, FLOOR - 17, gold);
      // Flitting fireflies / butterflies
      for (let i = 0; i < 10; i++) {
        const fx = (cx - 24 + i * 6 + (move ? Math.round(Math.sin(time * 3 + i) * 2) : 0)) % cols;
        const fy = FLOOR - 5 - ((i * 3 + (move ? Math.floor(time * 2) : 0)) % 14);
        put(fx, fy, i % 2 === 0 ? "#fde047" : accent);
      }
      break;
    }

    case "beach": {
      drawWater(5);
      // Setting sun over ocean
      const sunX = Math.floor(cols * 0.56);
      for (let dy = -3; dy <= 1; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) put(sunX + dx, FLOOR - 7 + dy, "#fb923c");
        }
      }
      // Swaying palm tree on the right
      const sway = move && Math.sin(time * 1.8) > 0 ? 1 : 0;
      for (let y = FLOOR - 18; y <= FLOOR; y++) {
        put(cx + 12 + Math.floor((FLOOR - y) / 6), y, sandstone);
      }
      const topX = cx + 15 + sway;
      const topY = FLOOR - 19;
      [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].forEach((dx) => {
        put(topX + dx, topY + Math.floor(Math.abs(dx) / 2), "#22c55e");
      });
      break;
    }

    case "studio":
    default: {
      for (let i = 0; i < 28; i++) {
        const sx = (i * 17 + 5) % cols;
        const sy = move ? FLOOR - 4 - (Math.floor(time * 2.4 + i * 7) % (FLOOR - 10)) : 18 + ((i * 3) % 40);
        put(sx, sy, i % 3 === 0 ? accent : skyDot);
      }
      const satX = move ? Math.floor(time * 4) % cols : 65;
      const satY = 14 + (move ? Math.round(Math.sin(time * 2) * 3) : 0);
      for (let dx = 0; dx < 2; dx++) {
        put((satX + dx) % cols, satY, accent);
        put((satX + 3 + dx) % cols, satY, ink);
        put((satX + 6 + dx) % cols, satY, accent);
      }
      break;
    }
  }
}
