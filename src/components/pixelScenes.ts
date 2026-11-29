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
  const skyDot = dark ? "rgba(148,163,184,0.32)" : "rgba(100,116,139,0.24)";
  const hillFar = dark ? "rgba(30,41,59,0.72)" : "rgba(148,163,184,0.34)";
  const hillNear = dark ? "rgba(15,23,42,0.88)" : "rgba(100,116,139,0.26)";
  const sandstone = dark ? "rgba(217,119,6,0.58)" : "rgba(180,83,9,0.52)";
  const sandstoneLight = dark ? "rgba(245,158,11,0.42)" : "rgba(217,119,6,0.38)";
  const marble = dark ? "rgba(226,232,240,0.62)" : "rgba(255,255,255,0.92)";
  const marbleShade = dark ? "rgba(148,163,184,0.38)" : "rgba(148,163,184,0.48)";
  const saffron = "#f97316";
  const gold = "#fbbf24";
  const green = "#16a34a";

  // Central open stage between character (left) and chat clouds (right)
  const cx = cols < 110 ? Math.floor(cols * 0.62) : Math.floor(cols * 0.43);

  // Horizon floor & ground texture
  for (let x = 0; x < cols; x++) {
    put(x, FLOOR + 1, dark ? "rgba(148,163,184,0.35)" : "rgba(71,85,105,0.3)");
    if (x % 3 === 0) put(x, FLOOR + 3, skyDot);
    if (x % 7 === 0) put(x, FLOOR + 6, skyDot);
  }

  const drawStars = (count = 20) => {
    for (let i = 0; i < count; i++) {
      const sx = (i * 23 + 7) % cols;
      const sy = 5 + ((i * 13) % Math.max(14, FLOOR - 36));
      put(sx, sy, move && Math.sin(time * 2.2 + i * 1.3) > 0.45 ? accent : skyDot);
    }
  };

  const drawMoonOrSun = (ox: number, oy: number, isSun = false) => {
    const core = isSun ? "#fb923c" : dark ? "#fde047" : "#f59e0b";
    const halo = isSun ? "rgba(251,146,60,0.22)" : "rgba(253,224,71,0.18)";
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 7) put(ox + dx, oy + dy, core);
        else if (d2 <= 16) put(ox + dx, oy + dy, halo);
      }
    }
  };

  const drawClouds = () => {
    const drift = move ? Math.floor(time * 1.3) % cols : 0;
    [
      [cx - 24, 14],
      [cx + 12, 11],
      [cx + 36, 16],
    ].forEach(([cx0, cy0]) => {
      const x0 = (cx0 + drift + cols) % cols;
      for (let i = 0; i < 10; i++) put((x0 + i) % cols, cy0, skyDot);
      for (let i = 2; i < 8; i++) put((x0 + i) % cols, cy0 - 1, skyDot);
      for (let i = 4; i < 6; i++) put((x0 + i) % cols, cy0 - 2, skyDot);
    });
  };

  const drawBirds = () => {
    const bx0 = move ? Math.floor(time * 3.2) % cols : cx;
    const flap = move && Math.floor(time * 4) % 2 === 0 ? -1 : 1;
    [
      [bx0, 17],
      [(bx0 + 7) % cols, 20],
      [(bx0 + 13) % cols, 16],
    ].forEach(([bx, by]) => {
      put(bx, by, ink);
      put((bx + 1) % cols, by + flap, ink);
      put((bx + 2) % cols, by, ink);
    });
  };

  const drawWater = (rowsUp = 5) => {
    for (let y = FLOOR - rowsUp; y <= FLOOR; y++) {
      for (let x = 0; x < cols; x++) {
        const shimmer = move && Math.sin(time * 3 + x * 0.4 + y) > 0.62;
        put(x, y, shimmer ? accent : "rgba(14, 165, 233, 0.24)");
      }
    }
  };

  const drawDistantHills = (peakX = cx, maxH = 14) => {
    for (let x = Math.max(0, peakX - 38); x < Math.min(cols, peakX + 38); x++) {
      const h = Math.max(0, Math.round(maxH - Math.abs(x - peakX) * 0.35));
      for (let y = FLOOR - h; y <= FLOOR; y++) put(x, y, hillFar);
    }
  };

  const drawTrees = (positions: number[]) => {
    positions.forEach((tx) => {
      for (let y = FLOOR - 3; y <= FLOOR; y++) put(tx, y, sandstone);
      for (let dy = -3; dy <= 0; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) put(tx + dx, FLOOR - 4 + dy, green);
        }
      }
    });
  };

  const drawShikhar = (
    sx: number,
    baseY: number,
    height: number,
    halfW: number,
    color: string,
    flag = true
  ) => {
    for (let y = 0; y < height; y++) {
      const w = Math.max(1, Math.round(halfW * (1 - (y / height) * 0.85)));
      for (let dx = -w; dx <= w; dx++) {
        put(sx + dx, baseY - y, Math.abs(dx) === w ? color : y % 3 === 0 ? gold : color);
      }
    }
    put(sx, baseY - height, gold);
    if (flag) {
      put(sx, baseY - height - 1, ink);
      put(sx, baseY - height - 2, ink);
      const wave = move && Math.floor(time * 4) % 2 === 0 ? 1 : 0;
      put(sx + 1, baseY - height - 2, saffron);
      put(sx + 2, baseY - height - 2 + wave, saffron);
      put(sx + 3, baseY - height - 2 + wave, saffron);
    }
  };

  const drawDiyas = (startX: number, endX: number, y: number) => {
    for (let x = startX; x <= endX; x += 5) {
      put(x, y, sandstone);
      put(x + 1, y, sandstone);
      const flicker = move && Math.floor(time * 5 + x) % 2 === 0;
      put(x, y - 1, flicker ? "#fde047" : saffron);
    }
  };

  switch (scene) {
    case "taj": {
      drawStars(16);
      drawMoonOrSun(cx - 26, 13, false);
      drawClouds();
      drawTrees([cx - 27, cx + 27]);
      for (let x = cx - 25; x <= cx + 25; x++) {
        put(x, FLOOR, marble);
        put(x, FLOOR - 1, marbleShade);
      }
      // Reflecting pool with symmetry shimmer
      for (let y = FLOOR + 2; y <= FLOOR + 5; y++) {
        for (let x = cx - 14; x <= cx + 14; x++) {
          put(x, y, move && Math.sin(time * 2.5 + x * 0.5 + y) > 0.5 ? accent : "rgba(56,189,248,0.35)");
        }
      }
      // 4 Minarets
      [-23, -16, 16, 23].forEach((dx) => {
        const mh = Math.abs(dx) === 23 ? 19 : 16;
        for (let y = FLOOR - mh; y < FLOOR - 1; y++) {
          put(cx + dx, y, marble);
          put(cx + dx + 1, y, marbleShade);
        }
        put(cx + dx, FLOOR - mh - 1, gold);
      });
      // Main mausoleum + iwan arches
      for (let y = FLOOR - 13; y < FLOOR - 1; y++) {
        for (let x = cx - 12; x <= cx + 12; x++) {
          const isMainArch = Math.abs(x - cx) <= 3 && y >= FLOOR - 10;
          const isSideArch = (Math.abs(x - (cx - 7)) <= 1 || Math.abs(x - (cx + 7)) <= 1) && y >= FLOOR - 8;
          put(x, y, isMainArch || isSideArch ? hillNear : marble);
        }
      }
      // Grand onion dome + finial
      for (let dy = 0; dy <= 10; dy++) {
        const halfW = dy < 2 ? 3 : dy < 6 ? 6 : dy < 8 ? 5 : 2;
        for (let dx = -halfW; dx <= halfW; dx++) put(cx + dx, FLOOR - 14 - dy, marble);
      }
      put(cx, FLOOR - 25, gold);
      put(cx, FLOOR - 26, gold);
      [-8, 8].forEach((dx) => {
        for (let x = cx + dx - 2; x <= cx + dx + 2; x++) {
          put(x, FLOOR - 14, marble);
          put(x, FLOOR - 15, marbleShade);
        }
        put(cx + dx, FLOOR - 16, gold);
      });
      break;
    }

    case "kedarnath": {
      drawMoonOrSun(cx + 22, 13, false);
      for (let x = Math.max(0, cx - 36); x < Math.min(cols, cx + 36); x++) {
        const h = Math.max(
          Math.max(0, 32 - Math.abs(x - (cx - 14))),
          Math.max(0, 28 - Math.abs(x - (cx + 14)))
        );
        for (let y = FLOOR - h; y <= FLOOR; y++) {
          put(x, y, y < FLOOR - h + 6 ? marble : hillFar);
        }
      }
      for (let i = 0; i < 24; i++) {
        const sx = (cx - 32 + ((i * 19 + 3) % 64) + cols) % cols;
        const sy = move ? Math.floor(time * 4 + i * 7) % (FLOOR - 4) : (i * 5) % FLOOR;
        put(sx, sy, marble);
      }
      for (let y = FLOOR - 9; y <= FLOOR; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) put(x, y, hillNear);
      }
      drawShikhar(cx, FLOOR - 9, 17, 6, sandstone, true);
      drawDiyas(cx - 8, cx + 8, FLOOR);
      break;
    }

    case "ram_mandir": {
      drawStars(18);
      drawClouds();
      drawTrees([cx - 28, cx + 28]);
      for (let x = cx - 25; x <= cx + 25; x++) {
        put(x, FLOOR, sandstone);
        put(x, FLOOR - 1, sandstoneLight);
        put(x, FLOOR - 2, sandstone);
      }
      drawShikhar(cx - 14, FLOOR - 3, 14, 5, sandstone, true);
      drawShikhar(cx, FLOOR - 3, 26, 7, sandstone, true);
      drawShikhar(cx + 14, FLOOR - 3, 16, 5, sandstone, true);
      drawDiyas(cx - 22, cx + 22, FLOOR - 1);
      break;
    }

    case "kashi": {
      drawStars(14);
      drawMoonOrSun(cx - 22, 13, false);
      drawWater(6);
      for (let step = 0; step < 6; step++) {
        for (let x = cx - 26; x <= cx + 26; x++) {
          put(x, FLOOR - 6 - step, step % 2 === 0 ? sandstone : sandstoneLight);
        }
      }
      drawShikhar(cx - 11, FLOOR - 12, 15, 5, sandstone, true);
      drawShikhar(cx + 6, FLOOR - 12, 20, 6, gold, true);
      drawDiyas(cx - 24, cx + 24, FLOOR - 7);
      // Floating boat with diya on the Ganga
      const bx = cx - 10 + (move ? Math.round(Math.sin(time * 0.9) * 8) : 0);
      for (let dx = 0; dx < 8; dx++) put(bx + dx, FLOOR - 2, sandstone);
      put(bx + 3, FLOOR - 3, "#fde047");
      break;
    }

    case "somnath": {
      drawClouds();
      drawBirds();
      drawWater(5);
      for (let x = cx - 18; x <= cx + 18; x++) {
        for (let y = FLOOR - 10; y <= FLOOR - 5; y++) put(x, y, sandstone);
      }
      drawShikhar(cx, FLOOR - 11, 22, 7, sandstone, true);
      drawShikhar(cx - 11, FLOOR - 11, 12, 4, sandstoneLight, false);
      drawShikhar(cx + 11, FLOOR - 11, 10, 3, sandstoneLight, false);
      break;
    }

    case "konark": {
      drawMoonOrSun(cx + 24, 14, true);
      drawClouds();
      drawTrees([cx - 24, cx + 24]);
      for (let y = FLOOR - 11; y <= FLOOR; y++) {
        for (let x = cx - 18; x <= cx + 18; x++) put(x, y, sandstone);
      }
      drawShikhar(cx - 4, FLOOR - 12, 21, 7, sandstone, true);
      [-12, -2, 8].forEach((dx) => {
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
      drawStars(14);
      drawClouds();
      const drawGopuram = (gx: number, h: number, baseW: number) => {
        for (let y = 0; y < h; y++) {
          const w = Math.max(2, Math.round(baseW * (1 - (y / h) * 0.65)));
          const tierColor =
            y % 4 === 0 ? "#ec4899" : y % 4 === 1 ? "#f59e0b" : y % 4 === 2 ? "#06b6d4" : sandstone;
          for (let dx = -w; dx <= w; dx++) put(gx + dx, FLOOR - y, tierColor);
        }
        put(gx - 2, FLOOR - h, gold);
        put(gx, FLOOR - h, gold);
        put(gx + 2, FLOOR - h, gold);
      };
      drawGopuram(cx - 14, 21, 6);
      drawGopuram(cx + 6, 28, 8);
      drawDiyas(cx - 22, cx + 22, FLOOR);
      break;
    }

    case "brihadeeswarar": {
      drawStars(14);
      drawClouds();
      drawTrees([cx - 25, cx + 25]);
      for (let x = cx - 20; x <= cx + 20; x++) {
        for (let y = FLOOR - 7; y <= FLOOR; y++) put(x, y, sandstone);
      }
      for (let y = 0; y < 25; y++) {
        const w = Math.max(2, Math.round(11 * (1 - (y / 25) * 0.78)));
        for (let dx = -w; dx <= w; dx++) {
          put(cx + dx, FLOOR - 8 - y, y % 2 === 0 ? sandstone : sandstoneLight);
        }
      }
      put(cx, FLOOR - 34, gold);
      put(cx, FLOOR - 35, gold);
      break;
    }

    case "akshardham": {
      drawClouds();
      drawWater(3);
      drawTrees([cx - 26, cx + 26]);
      for (let y = FLOOR - 10; y <= FLOOR - 3; y++) {
        for (let x = cx - 20; x <= cx + 20; x++) put(x, y, sandstone);
      }
      drawShikhar(cx - 12, FLOOR - 11, 12, 4, marble, false);
      drawShikhar(cx, FLOOR - 11, 20, 7, sandstone, true);
      drawShikhar(cx + 12, FLOOR - 11, 12, 4, marble, false);
      break;
    }

    case "golden_temple": {
      drawStars(18);
      drawMoonOrSun(cx - 24, 13, false);
      drawWater(6);
      for (let y = FLOOR - 15; y <= FLOOR - 5; y++) {
        for (let x = cx - 13; x <= cx + 13; x++) {
          put(x, y, y < FLOOR - 11 ? gold : marble);
        }
      }
      for (let dy = 0; dy <= 6; dy++) {
        const w = Math.max(1, 6 - dy);
        for (let dx = -w; dx <= w; dx++) put(cx + dx, FLOOR - 16 - dy, gold);
      }
      put(cx, FLOOR - 23, "#fde047");
      drawDiyas(cx - 22, cx + 22, FLOOR - 6);
      break;
    }

    case "hawa_mahal": {
      drawClouds();
      drawBirds();
      const pink = "rgba(244, 63, 94, 0.58)";
      const pinkShade = "rgba(225, 29, 72, 0.42)";
      for (let story = 0; story < 6; story++) {
        const w = 16 - story * 2;
        const y0 = FLOOR - story * 4;
        for (let y = y0 - 3; y <= y0; y++) {
          for (let dx = -w; dx <= w; dx++) {
            const isWindow = Math.abs(dx) % 3 === 1 && y === y0 - 1;
            put(cx + dx, y, isWindow ? gold : dx % 2 === 0 ? pink : pinkShade);
          }
        }
      }
      break;
    }

    case "india_gate": {
      drawStars(14);
      drawClouds();
      drawTrees([cx - 24, cx - 18, cx + 18, cx + 24]);
      for (let y = FLOOR - 24; y <= FLOOR; y++) {
        for (let dx = -11; dx <= 11; dx++) {
          const isArch = Math.abs(dx) <= 4 && y >= FLOOR - 14;
          if (!isArch) put(cx + dx, y, y === FLOOR - 20 ? sandstoneLight : sandstone);
        }
      }
      const flicker = move && Math.floor(time * 5) % 2 === 0;
      put(cx, FLOOR - 1, saffron);
      put(cx, FLOOR - 2, flicker ? "#fde047" : saffron);
      break;
    }

    case "gateway": {
      drawClouds();
      drawBirds();
      drawWater(5);
      for (let y = FLOOR - 20; y <= FLOOR - 5; y++) {
        for (let dx = -14; dx <= 14; dx++) {
          const isArch = Math.abs(dx) <= 4 && y >= FLOOR - 14;
          if (!isArch) put(cx + dx, y, sandstone);
        }
      }
      [-10, 10].forEach((dx) => {
        for (let x = cx + dx - 2; x <= cx + dx + 2; x++) put(x, FLOOR - 21, sandstone);
        put(cx + dx, FLOOR - 22, gold);
      });
      const ferryX = cx - 18 + (move ? Math.round(Math.sin(time * 0.7) * 10) : 0);
      for (let dx = 0; dx < 8; dx++) put(ferryX + dx, FLOOR - 2, accent);
      break;
    }

    case "statue_unity": {
      drawClouds();
      drawBirds();
      drawWater(4);
      drawDistantHills(cx - 12, 14);
      drawDistantHills(cx + 16, 12);
      for (let y = FLOOR - 11; y <= FLOOR - 4; y++) {
        for (let dx = -6; dx <= 6; dx++) put(cx + dx, y, hillNear);
      }
      for (let y = FLOOR - 32; y < FLOOR - 11; y++) {
        const w = y < FLOOR - 26 ? 2 : 4;
        for (let dx = -w; dx <= w; dx++) put(cx + dx, y, sandstone);
      }
      break;
    }

    case "hampi": {
      drawMoonOrSun(cx - 22, 14, true);
      drawClouds();
      [
        [cx - 20, 7],
        [cx + 18, 8],
        [cx + 26, 6],
      ].forEach(([bx, r]) => {
        for (let dy = -r; dy <= 0; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r) put(bx + dx, FLOOR + dy, hillFar);
          }
        }
      });
      drawShikhar(cx, FLOOR, 24, 7, sandstone, true);
      break;
    }

    case "rishikesh": {
      drawDistantHills(cx - 16, 16);
      drawDistantHills(cx + 18, 18);
      drawWater(5);
      [-20, 20].forEach((dx) => {
        for (let y = FLOOR - 20; y <= FLOOR - 5; y++) put(cx + dx, y, sandstone);
      });
      for (let dx = -26; dx <= 26; dx++) {
        put(cx + dx, FLOOR - 10, ink);
        const sag = Math.round((dx * dx) / 75);
        put(cx + dx, FLOOR - 20 + Math.min(9, sag), accent);
      }
      drawDiyas(cx - 18, cx + 18, FLOOR - 6);
      break;
    }

    case "skyline": {
      drawStars(22);
      drawClouds();
      const planeX = move ? Math.floor(time * 5.5) % (cols + 20) : 40;
      if (planeX < cols) {
        put(planeX, 11, accent);
        put(planeX + 3, 11, accent);
        if (Math.floor(time * 4) % 2 === 0) put(planeX + 2, 10, "#ef4444");
      }
      const bWidths = [7, 6, 9, 5, 8, 7, 10, 6, 8, 7, 9, 6, 8, 7, 9];
      let bx = 0;
      bWidths.forEach((bw, idx) => {
        const bh = 14 + ((idx * 11) % 24);
        for (let y = FLOOR - bh; y <= FLOOR; y++) {
          for (let x = bx; x < Math.min(cols, bx + bw); x++) {
            const isWin = x % 2 === 1 && y % 3 === 1 && y > FLOOR - bh + 2;
            put(x, y, isWin ? (dark ? "rgba(250,204,21,0.45)" : "rgba(56,189,248,0.45)") : hillFar);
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
      drawMoonOrSun(cx - 24, 14, false);
      drawTrees([cx - 22, cx + 22]);
      const towerColor = dark ? "rgba(251,191,36,0.5)" : "rgba(71,85,105,0.6)";
      for (let h = 0; h <= 36; h++) {
        const y = FLOOR - h;
        const half =
          h < 10
            ? Math.round(10 - h * 0.4)
            : h < 22
            ? Math.round(5 - (h - 10) * 0.22)
            : Math.max(1, Math.round(2.5 - (h - 22) * 0.14));
        for (let dx = -half; dx <= half; dx++) {
          const isGap = h < 6 && Math.abs(dx) < half - 2;
          const isEdge = Math.abs(dx) >= half - 1 || h === 9 || h === 21;
          if (!isGap && (isEdge || (dx + h) % 2 === 0)) put(cx + dx, y, towerColor);
        }
      }
      if (move && Math.floor(time * 3) % 2 === 0) {
        put(cx, FLOOR - 37, "#fde047");
        put(cx - 2, FLOOR - 37, accent);
        put(cx + 2, FLOOR - 37, accent);
      }
      break;
    }

    case "desert": {
      drawMoonOrSun(cx - 22, 14, true);
      drawClouds();
      const balX = cx - 26 + (move ? Math.floor(time * 1.4) % 48 : 20);
      const balY = 17 + (move ? Math.round(Math.sin(time * 1.5) * 2) : 0);
      for (let dx = 1; dx <= 4; dx++) put(balX + dx, balY, saffron);
      for (let dx = 0; dx <= 5; dx++) {
        put(balX + dx, balY + 1, gold);
        put(balX + dx, balY + 2, saffron);
      }
      put(balX + 2, balY + 4, ink);
      [
        [cx - 14, 17],
        [cx + 2, 23],
        [cx + 16, 14],
      ].forEach(([px, ph]) => {
        for (let y = 0; y < ph; y++) {
          const half = ph - y;
          for (let dx = -half; dx <= half; dx++) {
            put(px + dx, FLOOR - 5 - y, dx === 0 ? gold : sandstone);
          }
        }
      });
      for (let x = 0; x < cols; x++) {
        const dh = Math.round(6 + 4 * Math.sin(x * 0.06) + 3 * Math.cos(x * 0.11));
        for (let y = FLOOR - dh; y <= FLOOR; y++) {
          put(x, y, y === FLOOR - dh ? gold : sandstoneLight);
        }
      }
      break;
    }

    case "mountains": {
      drawClouds();
      drawBirds();
      for (let x = 0; x < cols; x++) {
        const h = Math.max(
          Math.max(0, 22 - Math.abs(x - Math.floor(cols * 0.12))),
          Math.max(0, 30 - Math.abs(x - cx)),
          Math.max(0, 22 - Math.abs(x - (cx + 20)))
        );
        for (let y = FLOOR - h; y <= FLOOR; y++) {
          put(x, y, y < FLOOR - h + 5 ? marble : hillNear);
        }
      }
      const gx = cx + 8;
      for (let y = FLOOR - 11; y <= FLOOR; y++) {
        put(gx - 4, y, "#ef4444");
        put(gx + 4, y, "#ef4444");
      }
      for (let dx = -6; dx <= 6; dx++) put(gx + dx, FLOOR - 12, "#ef4444");
      for (let dx = -5; dx <= 5; dx++) put(gx + dx, FLOOR - 10, "#dc2626");
      break;
    }

    case "harbor": {
      drawClouds();
      drawBirds();
      drawWater(6);
      [0, 8, 15].forEach((offset, idx) => {
        const sh = 12 - idx * 2;
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x <= sh - y; x++) put(cx - 8 + offset + x, FLOOR - 6 - y, marble);
        }
      });
      const boatX = cx - 22 + (move ? Math.floor(time * 2.5) % 44 : 10);
      const bob = move && Math.sin(time * 3) > 0 ? 0 : 1;
      for (let dx = 0; dx < 8; dx++) put(boatX + dx, FLOOR - 6 + bob, accent);
      break;
    }

    case "colosseum": {
      drawStars(14);
      drawMoonOrSun(cx - 24, 14, false);
      drawTrees([cx - 25, cx + 25]);
      for (let y = FLOOR - 18; y <= FLOOR; y++) {
        for (let dx = -22; dx <= 22; dx++) {
          const isTopCut = dx > 4 && y < FLOOR - 12;
          const isArch = Math.abs(dx) % 4 === 0 && (y === FLOOR - 3 || y === FLOOR - 9 || y === FLOOR - 14);
          if (!isTopCut && !isArch) put(cx + dx, y, sandstone);
        }
      }
      break;
    }

    case "liberty": {
      drawStars(14);
      drawWater(5);
      const teal = "#14b8a6";
      for (let y = FLOOR - 12; y <= FLOOR - 5; y++) {
        for (let dx = -6; dx <= 6; dx++) put(cx + dx, y, hillNear);
      }
      for (let y = FLOOR - 26; y < FLOOR - 12; y++) {
        for (let dx = -3; dx <= 3; dx++) put(cx + dx, y, teal);
      }
      for (let y = FLOOR - 32; y <= FLOOR - 21; y++) put(cx + 5, y, teal);
      const flicker = move && Math.floor(time * 5) % 2 === 0;
      put(cx + 5, FLOOR - 33, flicker ? "#fde047" : saffron);
      put(cx + 5, FLOOR - 34, saffron);
      break;
    }

    case "big_ben": {
      drawStars(14);
      drawClouds();
      drawWater(3);
      for (let y = FLOOR - 32; y <= FLOOR - 3; y++) {
        for (let dx = -5; dx <= 5; dx++) put(cx + dx, y, sandstone);
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) put(cx + dx, FLOOR - 25 + dy, "#fef08a");
      }
      for (let y = 0; y < 7; y++) {
        const w = Math.max(1, 4 - Math.floor(y / 2));
        for (let dx = -w; dx <= w; dx++) put(cx + dx, FLOOR - 33 - y, hillNear);
      }
      break;
    }

    case "aurora": {
      drawStars(22);
      for (let x = 0; x < cols; x++) {
        const y1 = 12 + Math.round(5 * Math.sin(x * 0.08 + (move ? time * 1.4 : 0)));
        for (let dy = 0; dy < 6; dy++) {
          put(x, y1 + dy, dy < 3 ? "rgba(52,211,153,0.48)" : "rgba(167,139,250,0.38)");
        }
      }
      drawDistantHills(cx - 12, 18);
      drawDistantHills(cx + 12, 22);
      break;
    }

    case "office": {
      drawClouds();
      for (let x = cx - 22; x <= cx + 22; x++) {
        put(x, FLOOR - 30, hillFar);
        put(x, FLOOR - 11, hillFar);
      }
      for (let y = FLOOR - 30; y <= FLOOR - 11; y++) {
        put(cx - 22, y, hillFar);
        put(cx + 22, y, hillFar);
        put(cx, y, hillFar);
      }
      for (let x = cx - 18; x <= cx + 6; x++) put(x, FLOOR - 5, sandstone);
      put(cx - 16, FLOOR - 4, hillNear);
      put(cx + 4, FLOOR - 4, hillNear);
      for (let y = FLOOR - 12; y <= FLOOR - 6; y++) {
        for (let x = cx - 15; x <= cx - 8; x++) put(x, y, x === cx - 15 || x === cx - 8 ? ink : accent);
        for (let x = cx - 5; x <= cx + 2; x++) put(x, y, x === cx - 5 || x === cx + 2 ? ink : "rgba(99,102,241,0.65)");
      }
      for (let y = FLOOR - 22; y <= FLOOR; y++) {
        for (let x = cx + 12; x <= cx + 20; x++) put(x, y, hillNear);
        if (y % 3 === 0) {
          const blink = move && Math.floor(time * 4 + y) % 2 === 0;
          put(cx + 14, y, blink ? "#10b981" : accent);
          put(cx + 17, y, blink ? "#f59e0b" : "#ef4444");
        }
      }
      break;
    }

    case "party": {
      const partyColors = ["#ec4899", "#22d3ee", "#facc15", "#a855f7", "#10b981"];
      for (let x = 4; x < cols - 4; x += 5) {
        const sag = Math.round(3 * Math.sin((x / cols) * Math.PI));
        const c = partyColors[(x + (move ? Math.floor(time * 3) : 0)) % partyColors.length];
        put(x, 8 + sag, c);
      }
      if (move) {
        const sweep = Math.sin(time * 2.2) * 14;
        for (let i = 0; i < 24; i++) {
          const lx = Math.round(cx + (i * sweep) / 14);
          const ly = 12 + i * 2;
          if (ly <= FLOOR) put(lx, ly, partyColors[i % partyColors.length]);
        }
      }
      for (let x = cx - 16; x <= cx + 16; x++) {
        for (let y = FLOOR - 6; y <= FLOOR; y++) put(x, y, hillNear);
      }
      for (let i = 0; i < 9; i++) {
        const bh = move ? 4 + Math.round(8 * Math.abs(Math.sin(time * 7 + i * 0.9))) : 6;
        for (let h = 0; h < bh; h++) {
          put(cx - 13 + i * 3, FLOOR - 7 - h, partyColors[i % partyColors.length]);
          put(cx - 12 + i * 3, FLOOR - 7 - h, partyColors[i % partyColors.length]);
        }
      }
      break;
    }

    case "trekking": {
      drawClouds();
      drawBirds();
      drawDistantHills(cx, 28);
      for (let y = FLOOR - 20; y <= FLOOR; y++) {
        const shimmer = move && (y + Math.floor(time * 8)) % 3 === 0;
        put(cx - 6, y, shimmer ? marble : accent);
        put(cx - 5, y, shimmer ? accent : marble);
      }
      [cx - 18, cx + 10, cx + 20].forEach((tx) => {
        for (let y = FLOOR - 14; y <= FLOOR - 3; y++) {
          const w = Math.floor((y - (FLOOR - 14)) / 2);
          for (let dx = -w; dx <= w; dx++) put(tx + dx, y, "#15803d");
        }
        for (let y = FLOOR - 2; y <= FLOOR; y++) put(tx, y, sandstone);
      });
      for (let y = FLOOR - 7; y <= FLOOR; y++) put(cx + 3, y, sandstone);
      put(cx + 4, FLOOR - 6, gold);
      put(cx + 5, FLOOR - 6, gold);
      break;
    }

    case "camping": {
      drawStars(26);
      drawMoonOrSun(cx - 24, 14, false);
      [cx - 22, cx - 15, cx + 18, cx + 25].forEach((tx) => {
        for (let y = FLOOR - 13; y <= FLOOR; y++) {
          const w = Math.floor((y - (FLOOR - 13)) / 3);
          for (let dx = -w; dx <= w; dx++) put(tx + dx, y, "#166534");
        }
      });
      for (let y = 0; y < 12; y++) {
        const half = y;
        for (let dx = -half; dx <= half; dx++) {
          const isDoor = Math.abs(dx) <= 2 && y >= 6;
          put(cx - 4 + dx, FLOOR - 11 + y, isDoor ? "#fde047" : "#0ea5e9");
        }
      }
      put(cx + 9, FLOOR, sandstone);
      put(cx + 10, FLOOR, sandstone);
      put(cx + 11, FLOOR, sandstone);
      const flame = move && Math.floor(time * 6) % 2 === 0;
      put(cx + 10, FLOOR - 1, saffron);
      put(cx + 10, FLOOR - 2, flame ? "#fde047" : saffron);
      if (move) {
        const emberY = FLOOR - 4 - (Math.floor(time * 3) % 10);
        put(cx + 10 + (Math.floor(time * 2) % 2), emberY, "#fde047");
      }
      break;
    }

    case "safari": {
      drawMoonOrSun(cx + 22, 14, true);
      drawClouds();
      for (let y = FLOOR - 18; y <= FLOOR; y++) put(cx - 16, y, sandstone);
      for (let dx = -10; dx <= 10; dx++) {
        put(cx - 16 + dx, FLOOR - 19, green);
        put(cx - 16 + dx, FLOOR - 18, "#14532d");
      }
      const gx = cx + 6 + (move ? Math.round(Math.sin(time * 0.8) * 4) : 0);
      for (let y = FLOOR - 6; y <= FLOOR; y++) {
        put(gx - 2, y, gold);
        put(gx + 2, y, gold);
      }
      for (let dx = -2; dx <= 3; dx++) {
        put(gx + dx, FLOOR - 7, gold);
        put(gx + dx, FLOOR - 8, saffron);
      }
      for (let y = FLOOR - 18; y <= FLOOR - 8; y++) put(gx + 3, y, gold);
      put(gx + 4, FLOOR - 18, gold);
      put(gx + 5, FLOOR - 18, gold);
      for (let i = 0; i < 12; i++) {
        const fx = (cx - 24 + i * 6 + (move ? Math.round(Math.sin(time * 3 + i) * 2) : 0)) % cols;
        const fy = FLOOR - 5 - ((i * 3 + (move ? Math.floor(time * 2) : 0)) % 16);
        put(fx, fy, i % 2 === 0 ? "#fde047" : accent);
      }
      break;
    }

    case "beach": {
      drawClouds();
      drawBirds();
      drawWater(5);
      drawMoonOrSun(cx - 8, FLOOR - 9, true);
      const sway = move && Math.sin(time * 1.8) > 0 ? 1 : 0;
      for (let y = FLOOR - 20; y <= FLOOR; y++) {
        put(cx + 10 + Math.floor((FLOOR - y) / 6), y, sandstone);
      }
      const topX = cx + 13 + sway;
      const topY = FLOOR - 21;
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
      const satX = move ? Math.floor(time * 4) % cols : cx;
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
