export type PixelScene =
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
  detail: string;
  dark: string;
  light: string;
}

export const SCENE_META: Record<PixelScene, SceneMeta> = {
  kedarnath: {
    label: "Kedarnath Temple · India",
    detail: "3,583m · Garhwal Himalayas · Jyotirlinga Shrine",
    dark: "bg-gradient-to-b from-slate-950 via-sky-950/60 to-slate-900",
    light: "bg-gradient-to-b from-sky-100 via-slate-50 to-indigo-50",
  },
  ram_mandir: {
    label: "Ram Mandir · Ayodhya",
    detail: "Nagara Architecture · Pink Sandstone · Sarayu River",
    dark: "bg-gradient-to-b from-slate-950 via-orange-950/45 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/60 to-rose-50",
  },
  kashi: {
    label: "Kashi Ghats · Varanasi",
    detail: "Dashashwamedh Ghat · Ganga Aarti & Floating Diyas",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-orange-50 via-amber-50/60 to-sky-50",
  },
  somnath: {
    label: "Somnath Temple · Gujarat",
    detail: "First Jyotirlinga · Shore of the Arabian Sea",
    dark: "bg-gradient-to-b from-slate-950 via-blue-950/55 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-amber-50/50 to-blue-50",
  },
  konark: {
    label: "Konark Sun Temple · Odisha",
    detail: "13th-Century Surya Chariot · 24 Carved Stone Wheels",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/45 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-stone-100 to-orange-50",
  },
  meenakshi: {
    label: "Meenakshi Temple · Madurai",
    detail: "Dravidian Gopurams · Vaigai River · Tamil Nadu",
    dark: "bg-gradient-to-b from-slate-950 via-fuchsia-950/45 to-slate-900",
    light: "bg-gradient-to-b from-pink-50 via-amber-50/50 to-sky-50",
  },
  brihadeeswarar: {
    label: "Brihadeeswarar · Thanjavur",
    detail: "Chola Dynasty · 66m Granite Vimana · UNESCO Heritage",
    dark: "bg-gradient-to-b from-slate-950 via-stone-900 to-slate-950",
    light: "bg-gradient-to-b from-amber-50 via-stone-100 to-sky-50",
  },
  akshardham: {
    label: "Akshardham · India",
    detail: "Carved Pink Sandstone · Yagnapurush Kund Reflections",
    dark: "bg-gradient-to-b from-slate-950 via-rose-950/40 to-slate-900",
    light: "bg-gradient-to-b from-rose-50 via-amber-50/50 to-sky-50",
  },
  golden_temple: {
    label: "Harmandir Sahib · Amritsar",
    detail: "Gold-Plated Sanctum · Amrit Sarovar Reflections",
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/55 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-sky-50 to-blue-50",
  },
  hawa_mahal: {
    label: "Hawa Mahal · Jaipur",
    detail: "Palace of Winds · 953 Honeycomb Jharokha Windows",
    dark: "bg-gradient-to-b from-slate-950 via-rose-950/50 to-slate-900",
    light: "bg-gradient-to-b from-rose-50 via-pink-50/60 to-amber-50",
  },
  india_gate: {
    label: "India Gate · New Delhi",
    detail: "Kartavya Path · Eternal Amar Jawan Jyoti Flame",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/35 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-sky-50 to-slate-100",
  },
  gateway: {
    label: "Gateway of India · Mumbai",
    detail: "Apollo Bunder Waterfront · Basalt Triumphal Arch",
    dark: "bg-gradient-to-b from-slate-950 via-blue-950/60 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-blue-50/60 to-amber-50",
  },
  statue_unity: {
    label: "Statue of Unity · Gujarat",
    detail: "182m · Sardar Sarovar Dam & Satpura Hills",
    dark: "bg-gradient-to-b from-slate-950 via-teal-950/45 to-slate-900",
    light: "bg-gradient-to-b from-teal-50 via-sky-50 to-emerald-50",
  },
  hampi: {
    label: "Hampi Ruins · Karnataka",
    detail: "Vijayanagara Empire · Virupaksha Gopuram & Boulders",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/50 to-stone-100",
  },
  rishikesh: {
    label: "Rishikesh Ganga · Uttarakhand",
    detail: "Lakshman Jhula · Himalayan Foothills & Evening Aarti",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/45 to-slate-900",
    light: "bg-gradient-to-b from-emerald-50 via-sky-50 to-cyan-50",
  },
  skyline: {
    label: "City Skyline",
    detail: "Metro Transit · High-Rise Towers & Night Flight",
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-indigo-50/70 to-slate-100",
  },
  paris: {
    label: "Eiffel Tower · Paris",
    detail: "Champ de Mars · Wrought-Iron Lattice & Beacon",
    dark: "bg-gradient-to-b from-slate-950 via-violet-950/65 to-slate-900",
    light: "bg-gradient-to-b from-indigo-50 via-violet-50/60 to-slate-100",
  },
  desert: {
    label: "Giza Pyramids · Egypt",
    detail: "Ancient Wonders · Golden Dunes & Hot-Air Balloon",
    dark: "bg-gradient-to-b from-slate-950 via-amber-950/40 to-slate-900",
    light: "bg-gradient-to-b from-amber-50 via-orange-50/60 to-yellow-50",
  },
  mountains: {
    label: "Peaks & Torii · Japan",
    detail: "Snow-Capped Mt. Fuji · Crimson Torii & Pine Mist",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/35 to-slate-900",
    light: "bg-gradient-to-b from-sky-100 via-emerald-50/50 to-slate-100",
  },
  liberty: {
    label: "Statue of Liberty · NYC",
    detail: "Liberty Island · Copper Torch & New York Harbor",
    dark: "bg-gradient-to-b from-slate-950 via-teal-950/50 to-slate-900",
    light: "bg-gradient-to-b from-sky-50 via-teal-50/60 to-blue-50",
  },
  big_ben: {
    label: "Big Ben · London",
    detail: "Elizabeth Tower · Westminster & River Thames",
    dark: "bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/60",
    light: "bg-gradient-to-b from-slate-100 via-sky-50 to-indigo-50",
  },
  aurora: {
    label: "Northern Lights · Iceland",
    detail: "Aurora Borealis · Arctic Fjords & Starry Sky",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/55 to-indigo-950",
    light: "bg-gradient-to-b from-teal-50 via-indigo-50 to-slate-100",
  },
  office: {
    label: "IT Office · Tech Space",
    detail: "AI & MLOps Studio · Dual Monitors & Live Server Rack",
    dark: "bg-gradient-to-b from-slate-950 via-slate-900 to-blue-950/50",
    light: "bg-gradient-to-b from-slate-50 via-blue-50/50 to-indigo-50",
  },
  party: {
    label: "Rooftop Party · Music",
    detail: "Live DJ Equalizer · Laser Beams & String Lights",
    dark: "bg-gradient-to-b from-slate-950 via-fuchsia-950/60 to-violet-950",
    light: "bg-gradient-to-b from-fuchsia-50 via-purple-50 to-amber-50",
  },
  trekking: {
    label: "Trekking & Nature Trails",
    detail: "Alpine Waterfall · Pine Woods & Mountain Trail",
    dark: "bg-gradient-to-b from-slate-950 via-emerald-950/50 to-slate-900",
    light: "bg-gradient-to-b from-emerald-50 via-sky-50 to-amber-50",
  },
  camping: {
    label: "Tenting Under the Stars",
    detail: "Night Campfire · Glowing Tent & Rising Embers",
    dark: "bg-gradient-to-b from-slate-950 via-indigo-950/70 to-amber-950/25",
    light: "bg-gradient-to-b from-indigo-50 via-amber-50/50 to-emerald-50",
  },
  safari: {
    label: "Jungle & Wildlife Safari",
    detail: "Sanctuary Canopy · Grazing Giraffe & Fireflies",
    dark: "bg-gradient-to-b from-slate-950 via-green-950/55 to-slate-900",
    light: "bg-gradient-to-b from-lime-50 via-emerald-50 to-amber-50",
  },
  beach: {
    label: "Coastal Sunset · Palms",
    detail: "Swaying Palms · Ocean Ripples & Sunset Glow",
    dark: "bg-gradient-to-b from-slate-950 via-rose-950/45 to-blue-950",
    light: "bg-gradient-to-b from-orange-50 via-rose-50/60 to-cyan-50",
  },
  studio: {
    label: "AI Lab Orbit",
    detail: "Orbiting Satellite · Telemetry Sparks & PyBot Core",
    dark: "bg-gradient-to-b from-slate-950 via-cyan-950/45 to-slate-900",
    light: "bg-gradient-to-b from-cyan-50 via-slate-50 to-indigo-50",
  },
};

export const SCENE_ORDER = Object.keys(SCENE_META) as PixelScene[];

interface SceneContext {
  cols: number;
  rows?: number;
  FLOOR: number;
  cx?: number;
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
  const rows = ctx.rows ?? Math.round(FLOOR + 18);
  const skyDot = dark ? "rgba(148,163,184,0.32)" : "rgba(100,116,139,0.24)";
  const hillFar = dark ? "rgba(30,41,59,0.72)" : "rgba(148,163,184,0.34)";
  const hillNear = dark ? "rgba(15,23,42,0.88)" : "rgba(100,116,139,0.26)";
  const sandstone = dark ? "rgba(217,119,6,0.62)" : "rgba(180,83,9,0.54)";
  const sandstoneLight = dark ? "rgba(245,158,11,0.44)" : "rgba(217,119,6,0.40)";
  const marble = dark ? "rgba(226,232,240,0.65)" : "rgba(255,255,255,0.92)";
  const saffron = "#f97316";
  const gold = "#fbbf24";
  const green = "#16a34a";

  // Central monument positioning — centered horizontally on screen
  const cx = ctx.cx ?? Math.floor(cols / 2);

  // Horizon floor & ground texture extending across full width & down to bottom
  for (let x = 0; x < cols; x++) {
    put(x, FLOOR + 1, dark ? "rgba(148,163,184,0.40)" : "rgba(71,85,105,0.35)");
    put(x, FLOOR + 2, dark ? "rgba(148,163,184,0.22)" : "rgba(71,85,105,0.20)");
  }
  for (let y = FLOOR + 3; y < rows; y += 3) {
    const step = ((y - FLOOR) % 6 === 0) ? 3 : 5;
    for (let x = (y % 2 === 0 ? 0 : 2); x < cols; x += step) {
      put(x, y, skyDot);
    }
  }

  const drawStars = (count = 22) => {
    for (let i = 0; i < count; i++) {
      const sx = (i * 23 + 7) % cols;
      const sy = 5 + ((i * 13) % Math.max(14, FLOOR - 36));
      put(sx, sy, move && Math.sin(time * 2.2 + i * 1.3) > 0.45 ? accent : skyDot);
    }
    // Occasional shooting star
    if (move && Math.floor(time / 4) % 3 === 0) {
      const phase = (time % 4) * 14;
      const sx = Math.floor(cx - 20 + phase);
      const sy = Math.floor(8 + phase * 0.35);
      if (sx < cols && sy < FLOOR - 20) {
        put(sx, sy, "#fde047");
        put(sx - 1, sy - 1, accent);
      }
    }
  };

  const drawMoonOrSun = (ox: number, oy: number, isSun = false) => {
    const core = isSun ? "#fb923c" : dark ? "#fde047" : "#f59e0b";
    const halo = isSun ? "rgba(251,146,60,0.24)" : "rgba(253,224,71,0.2)";
    const targetY = oy < FLOOR - 24 ? oy : Math.max(6, FLOOR - 36);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= 7) put(ox + dx, targetY + dy, core);
        else if (d2 <= 16) put(ox + dx, targetY + dy, halo);
      }
    }
  };

  const drawClouds = () => {
    const drift = move ? Math.floor(time * 1.3) % cols : 0;
    const baseCloudY = Math.max(8, FLOOR - 38);
    [
      [cx - 26, baseCloudY + 2],
      [cx + 10, baseCloudY - 2],
      [cx + 34, baseCloudY + 4],
    ].forEach(([cx0, cy0]) => {
      const x0 = (cx0 + drift + cols) % cols;
      for (let i = 0; i < 11; i++) put((x0 + i) % cols, cy0, skyDot);
      for (let i = 2; i < 9; i++) put((x0 + i) % cols, cy0 - 1, skyDot);
      for (let i = 4; i < 7; i++) put((x0 + i) % cols, cy0 - 2, skyDot);
    });
  };

  const drawBirds = () => {
    const bx0 = move ? Math.floor(time * 3.2) % cols : cx;
    const flap = move && Math.floor(time * 4) % 2 === 0 ? -1 : 1;
    const birdY = Math.max(10, FLOOR - 34);
    [
      [bx0, birdY],
      [(bx0 + 7) % cols, birdY + 3],
      [(bx0 + 13) % cols, birdY - 1],
    ].forEach(([bx, by]) => {
      put(bx, by, ink);
      put((bx + 1) % cols, by + flap, ink);
      put((bx + 2) % cols, by, ink);
    });
  };

  const drawWater = (rowsUp = 5) => {
    for (let y = FLOOR - rowsUp; y <= FLOOR; y++) {
      for (let x = 0; x < cols; x++) {
        const shimmer = move && Math.sin(time * 3 + x * 0.4 + y) > 0.6;
        put(x, y, shimmer ? accent : "rgba(14, 165, 233, 0.25)");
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
      for (let y = FLOOR - 4; y <= FLOOR; y++) put(tx, y, sandstone);
      for (let dy = -4; dy <= 0; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) put(tx + dx, FLOOR - 5 + dy, green);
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
    put(sx, baseY - height - 1, gold);
    if (flag) {
      put(sx, baseY - height - 2, ink);
      put(sx, baseY - height - 3, ink);
      const wave = move && Math.floor(time * 4) % 2 === 0 ? 1 : 0;
      put(sx + 1, baseY - height - 3, saffron);
      put(sx + 2, baseY - height - 3 + wave, saffron);
      put(sx + 3, baseY - height - 3 + wave, saffron);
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

  const drawPillars = (x0: number, x1: number, step: number, yTop: number, yBot: number, col: string) => {
    for (let x = x0; x <= x1; x += step) {
      for (let y = yTop; y <= yBot; y++) put(x, y, col);
    }
  };

  switch (scene) {
    case "kedarnath": {
      drawMoonOrSun(cx + 24, 12, false);
      drawClouds();
      for (let x = Math.max(0, cx - 38); x < Math.min(cols, cx + 38); x++) {
        const h = Math.max(
          Math.max(0, 34 - Math.abs(x - (cx - 15))),
          Math.max(0, 30 - Math.abs(x - (cx + 15)))
        );
        for (let y = FLOOR - h; y <= FLOOR; y++) {
          put(x, y, y < FLOOR - h + 7 ? marble : hillFar);
        }
      }
      for (let i = 0; i < 28; i++) {
        const sx = (cx - 34 + ((i * 19 + 3) % 68) + cols) % cols;
        const sy = move ? Math.floor(time * 4 + i * 7) % (FLOOR - 4) : (i * 5) % FLOOR;
        put(sx, sy, marble);
      }
      // Temple mandapam + steps + glowing sanctum doorway
      for (let y = FLOOR - 10; y <= FLOOR; y++) {
        for (let x = cx - 12; x <= cx + 12; x++) {
          const isDoor = Math.abs(x - cx) <= 2 && y >= FLOOR - 6;
          put(x, y, isDoor ? "#fde047" : hillNear);
        }
      }
      drawPillars(cx - 10, cx + 10, 4, FLOOR - 9, FLOOR - 1, sandstoneLight);
      drawShikhar(cx, FLOOR - 10, 18, 6, sandstone, true);
      drawDiyas(cx - 10, cx + 10, FLOOR);
      break;
    }

    case "ram_mandir": {
      drawStars(20);
      drawMoonOrSun(cx - 26, 13, false);
      drawClouds();
      drawTrees([cx - 29, cx + 29]);
      for (let x = cx - 26; x <= cx + 26; x++) {
        put(x, FLOOR, sandstone);
        put(x, FLOOR - 1, sandstoneLight);
        put(x, FLOOR - 2, sandstone);
        put(x, FLOOR - 3, sandstoneLight);
      }
      drawPillars(cx - 22, cx + 22, 4, FLOOR - 9, FLOOR - 4, sandstone);
      drawShikhar(cx - 15, FLOOR - 4, 15, 5, sandstone, true);
      drawShikhar(cx, FLOOR - 4, 27, 7, sandstone, true);
      drawShikhar(cx + 15, FLOOR - 4, 17, 5, sandstone, true);
      drawDiyas(cx - 24, cx + 24, FLOOR - 1);
      break;
    }

    case "kashi": {
      drawStars(16);
      drawMoonOrSun(cx - 24, 13, false);
      drawWater(6);
      for (let step = 0; step < 6; step++) {
        for (let x = cx - 28; x <= cx + 28; x++) {
          put(x, FLOOR - 6 - step, step % 2 === 0 ? sandstone : sandstoneLight);
        }
      }
      drawShikhar(cx - 12, FLOOR - 12, 16, 5, sandstone, true);
      drawShikhar(cx + 7, FLOOR - 12, 22, 6, gold, true);
      drawDiyas(cx - 26, cx + 26, FLOOR - 7);
      // Two boats with glowing diyas on the Ganga
      [cx - 14, cx + 8].forEach((b0, idx) => {
        const bx = b0 + (move ? Math.round(Math.sin(time * 0.8 + idx * 2) * 6) : 0);
        for (let dx = 0; dx < 8; dx++) put(bx + dx, FLOOR - 2, sandstone);
        put(bx + 3, FLOOR - 3, "#fde047");
      });
      break;
    }

    case "somnath": {
      drawClouds();
      drawBirds();
      drawMoonOrSun(cx + 24, 14, true);
      drawWater(5);
      for (let x = cx - 20; x <= cx + 20; x++) {
        for (let y = FLOOR - 11; y <= FLOOR - 5; y++) put(x, y, sandstone);
      }
      drawPillars(cx - 16, cx + 16, 4, FLOOR - 10, FLOOR - 6, sandstoneLight);
      drawShikhar(cx, FLOOR - 12, 23, 7, sandstone, true);
      drawShikhar(cx - 12, FLOOR - 12, 13, 4, sandstoneLight, false);
      drawShikhar(cx + 12, FLOOR - 12, 11, 3, sandstoneLight, false);
      break;
    }

    case "konark": {
      drawMoonOrSun(cx + 24, 14, true);
      drawClouds();
      drawBirds();
      drawTrees([cx - 26, cx + 26]);
      for (let y = FLOOR - 12; y <= FLOOR; y++) {
        for (let x = cx - 20; x <= cx + 20; x++) put(x, y, sandstone);
      }
      drawShikhar(cx - 4, FLOOR - 13, 22, 7, sandstone, true);
      [-14, -4, 6, 15].forEach((dx) => {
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
      drawStars(16);
      drawClouds();
      drawTrees([cx - 26, cx + 26]);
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
      drawGopuram(cx - 15, 22, 6);
      drawGopuram(cx + 7, 29, 8);
      drawDiyas(cx - 22, cx + 22, FLOOR);
      break;
    }

    case "brihadeeswarar": {
      drawStars(16);
      drawMoonOrSun(cx - 25, 14, false);
      drawClouds();
      drawTrees([cx - 26, cx + 26]);
      for (let x = cx - 22; x <= cx + 22; x++) {
        for (let y = FLOOR - 8; y <= FLOOR; y++) put(x, y, sandstone);
      }
      drawPillars(cx - 18, cx + 18, 4, FLOOR - 7, FLOOR - 1, sandstoneLight);
      for (let y = 0; y < 26; y++) {
        const w = Math.max(2, Math.round(11 * (1 - (y / 26) * 0.78)));
        for (let dx = -w; dx <= w; dx++) {
          put(cx + dx, FLOOR - 9 - y, y % 2 === 0 ? sandstone : sandstoneLight);
        }
      }
      put(cx, FLOOR - 36, gold);
      put(cx, FLOOR - 37, gold);
      break;
    }

    case "akshardham": {
      drawClouds();
      drawBirds();
      drawWater(3);
      drawTrees([cx - 27, cx + 27]);
      for (let y = FLOOR - 11; y <= FLOOR - 3; y++) {
        for (let x = cx - 22; x <= cx + 22; x++) put(x, y, sandstone);
      }
      drawPillars(cx - 18, cx + 18, 4, FLOOR - 10, FLOOR - 4, marble);
      drawShikhar(cx - 13, FLOOR - 12, 13, 4, marble, false);
      drawShikhar(cx, FLOOR - 12, 22, 7, sandstone, true);
      drawShikhar(cx + 13, FLOOR - 12, 13, 4, marble, false);
      break;
    }

    case "golden_temple": {
      drawStars(18);
      drawMoonOrSun(cx - 24, 13, false);
      drawWater(6);
      // Causeway bridge
      for (let x = cx - 24; x < cx - 13; x++) put(x, FLOOR - 5, marble);
      for (let y = FLOOR - 16; y <= FLOOR - 5; y++) {
        for (let x = cx - 13; x <= cx + 13; x++) {
          put(x, y, y < FLOOR - 11 ? gold : marble);
        }
      }
      for (let dy = 0; dy <= 7; dy++) {
        const w = Math.max(1, 7 - dy);
        for (let dx = -w; dx <= w; dx++) put(cx + dx, FLOOR - 17 - dy, gold);
      }
      put(cx, FLOOR - 25, "#fde047");
      drawDiyas(cx - 22, cx + 22, FLOOR - 6);
      break;
    }

    case "hawa_mahal": {
      drawClouds();
      drawBirds();
      drawTrees([cx - 22, cx + 22]);
      const pink = "rgba(244, 63, 94, 0.62)";
      const pinkShade = "rgba(225, 29, 72, 0.45)";
      for (let story = 0; story < 6; story++) {
        const w = 17 - story * 2;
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
      drawStars(16);
      drawMoonOrSun(cx - 24, 13, false);
      drawClouds();
      drawTrees([cx - 25, cx - 18, cx + 18, cx + 25]);
      for (let y = FLOOR - 25; y <= FLOOR; y++) {
        for (let dx = -12; dx <= 12; dx++) {
          const isArch = Math.abs(dx) <= 4 && y >= FLOOR - 15;
          if (!isArch) put(cx + dx, y, y === FLOOR - 21 ? sandstoneLight : sandstone);
        }
      }
      const flicker = move && Math.floor(time * 5) % 2 === 0;
      put(cx, FLOOR - 1, saffron);
      put(cx, FLOOR - 2, flicker ? "#fde047" : saffron);
      drawDiyas(cx - 16, cx + 16, FLOOR);
      break;
    }

    case "gateway": {
      drawClouds();
      drawBirds();
      drawWater(5);
      for (let y = FLOOR - 21; y <= FLOOR - 5; y++) {
        for (let dx = -15; dx <= 15; dx++) {
          const isArch = Math.abs(dx) <= 4 && y >= FLOOR - 15;
          if (!isArch) put(cx + dx, y, sandstone);
        }
      }
      [-11, 11].forEach((dx) => {
        for (let x = cx + dx - 2; x <= cx + dx + 2; x++) put(x, FLOOR - 22, sandstone);
        put(cx + dx, FLOOR - 23, gold);
      });
      const ferryX = cx - 18 + (move ? Math.round(Math.sin(time * 0.7) * 10) : 0);
      for (let dx = 0; dx < 9; dx++) put(ferryX + dx, FLOOR - 2, accent);
      put(ferryX + 4, FLOOR - 3, "#fde047");
      break;
    }

    case "statue_unity": {
      drawClouds();
      drawBirds();
      drawWater(4);
      drawDistantHills(cx - 14, 15);
      drawDistantHills(cx + 16, 13);
      for (let y = FLOOR - 11; y <= FLOOR - 4; y++) {
        for (let dx = -7; dx <= 7; dx++) put(cx + dx, y, hillNear);
      }
      for (let y = FLOOR - 33; y < FLOOR - 11; y++) {
        const w = y < FLOOR - 27 ? 2 : 4;
        for (let dx = -w; dx <= w; dx++) put(cx + dx, y, sandstone);
      }
      break;
    }

    case "hampi": {
      drawMoonOrSun(cx - 22, 14, true);
      drawClouds();
      drawBirds();
      [
        [cx - 22, 8],
        [cx + 19, 9],
        [cx + 27, 6],
      ].forEach(([bx, r]) => {
        for (let dy = -r; dy <= 0; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r) put(bx + dx, FLOOR + dy, hillFar);
          }
        }
      });
      drawShikhar(cx, FLOOR, 25, 7, sandstone, true);
      break;
    }

    case "rishikesh": {
      drawClouds();
      drawBirds();
      drawDistantHills(cx - 16, 18);
      drawDistantHills(cx + 18, 20);
      drawWater(5);
      [-21, 21].forEach((dx) => {
        for (let y = FLOOR - 21; y <= FLOOR - 5; y++) put(cx + dx, y, sandstone);
      });
      for (let dx = -27; dx <= 27; dx++) {
        put(cx + dx, FLOOR - 10, ink);
        const sag = Math.round((dx * dx) / 78);
        put(cx + dx, FLOOR - 21 + Math.min(10, sag), accent);
      }
      drawDiyas(cx - 18, cx + 18, FLOOR - 6);
      break;
    }

    case "skyline": {
      drawStars(22);
      drawMoonOrSun(cx - 26, 12, false);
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
        const bh = 15 + ((idx * 11) % 25);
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
      drawClouds();
      drawTrees([cx - 23, cx + 23]);
      const towerColor = dark ? "rgba(251,191,36,0.52)" : "rgba(71,85,105,0.62)";
      for (let h = 0; h <= 37; h++) {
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
        put(cx, FLOOR - 38, "#fde047");
        put(cx - 2, FLOOR - 38, accent);
        put(cx + 2, FLOOR - 38, accent);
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
        [cx - 14, 18],
        [cx + 2, 24],
        [cx + 16, 15],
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
      drawMoonOrSun(cx - 24, 13, true);
      for (let x = 0; x < cols; x++) {
        const h = Math.max(
          Math.max(0, 22 - Math.abs(x - Math.floor(cols * 0.12))),
          Math.max(0, 31 - Math.abs(x - cx)),
          Math.max(0, 23 - Math.abs(x - (cx + 20)))
        );
        for (let y = FLOOR - h; y <= FLOOR; y++) {
          put(x, y, y < FLOOR - h + 6 ? marble : hillNear);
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

    case "liberty": {
      drawStars(16);
      drawClouds();
      drawWater(5);
      const teal = "#14b8a6";
      for (let y = FLOOR - 12; y <= FLOOR - 5; y++) {
        for (let dx = -7; dx <= 7; dx++) put(cx + dx, y, hillNear);
      }
      for (let y = FLOOR - 27; y < FLOOR - 12; y++) {
        for (let dx = -3; dx <= 3; dx++) put(cx + dx, y, teal);
      }
      for (let y = FLOOR - 33; y <= FLOOR - 21; y++) put(cx + 5, y, teal);
      const flicker = move && Math.floor(time * 5) % 2 === 0;
      put(cx + 5, FLOOR - 34, flicker ? "#fde047" : saffron);
      put(cx + 5, FLOOR - 35, saffron);
      break;
    }

    case "big_ben": {
      drawStars(16);
      drawMoonOrSun(cx - 24, 13, false);
      drawClouds();
      drawWater(3);
      for (let y = FLOOR - 33; y <= FLOOR - 3; y++) {
        for (let dx = -5; dx <= 5; dx++) put(cx + dx, y, sandstone);
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) put(cx + dx, FLOOR - 26 + dy, "#fef08a");
      }
      for (let y = 0; y < 7; y++) {
        const w = Math.max(1, 4 - Math.floor(y / 2));
        for (let dx = -w; dx <= w; dx++) put(cx + dx, FLOOR - 34 - y, hillNear);
      }
      break;
    }

    case "aurora": {
      drawStars(24);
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
      drawMoonOrSun(cx - 24, 13, true);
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
      drawBirds();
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
      drawStars(16);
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
