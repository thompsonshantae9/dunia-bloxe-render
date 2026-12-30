import { HAIR_STYLES, HAIR_COLORS, hairId } from "./hair";
import { pick, type Rand } from "./rng";

export interface Outfit {
  top: string;
  bottom: string;
  shoe: string;
  hat?: HatType;
  hatColor?: string;
  acc?: string[];
  sleeves?: boolean; // lengan panjang
  shorts?: boolean;
  skirt?: boolean;
}

export type HatType =
  | "none" | "police" | "chef" | "helmet" | "nurse" | "pilot" | "cap" | "fire" | "crown"
  | "grad" | "beret" | "caping" | "peci" | "headset" | "cowboy" | "wig" | "mask" | "goggles" | "astro" | "tophat";

export interface Look {
  gender: "p" | "w";
  body: number; // index BODIES
  skin: string;
  hair: number; // 0..999
  outfit: Outfit;
}

export const SKINS = ["#f6d3b3", "#eabb8f", "#d9a06b", "#c4854f", "#a5683b", "#7d4b2a", "#5a351f", "#ffe0c7"];

export const BODIES = [
  { name: "Dewasa", w: 1, h: 1, head: 1 },
  { name: "Tinggi Atletis", w: 1.02, h: 1.12, head: 0.93 },
  { name: "Kurus", w: 0.85, h: 1.04, head: 0.97 },
  { name: "Gemuk", w: 1.3, h: 0.97, head: 1.02 },
  { name: "Kekar", w: 1.2, h: 1.06, head: 0.95 },
  { name: "Mungil", w: 0.9, h: 0.88, head: 1.05 },
  { name: "Remaja", w: 0.88, h: 0.86, head: 1.02 },
  { name: "Anak-anak", w: 0.74, h: 0.66, head: 1.16 },
  { name: "Lansia", w: 0.98, h: 0.92, head: 1 },
  { name: "Raksasa", w: 1.28, h: 1.2, head: 0.9 },
];

export function randomHair(r: Rand, gender: "p" | "w", elder = false) {
  const options = HAIR_STYLES.map((s, i) => ({ s, i })).filter((x) => x.s.g === gender || x.s.g === "u");
  const style = pick(r, options).i;
  // warna natural lebih sering muncul
  const color = elder ? (r() < 0.6 ? 23 : 21) : r() < 0.92 ? Math.floor(r() * 4) : Math.floor(r() * HAIR_COLORS.length);
  return hairId(style, color);
}

export function randomLook(r: Rand, outfit: Outfit, gender?: "p" | "w", body?: number): Look {
  const g = gender ?? (r() < 0.5 ? "p" : "w");
  const b = body ?? pick(r, [0, 0, 0, 1, 2, 3, 5]);
  return { gender: g, body: b, skin: pick(r, SKINS.slice(0, 6)), hair: randomHair(r, g, b === 8), outfit };
}

const CASUAL = ["#e8554d", "#3f7ae0", "#2faa6a", "#f2a93b", "#9b59d0", "#e86aa0", "#33b5c4", "#f4f1ea", "#3a3f4b", "#c9623a"];
const PANTS = ["#25304d", "#3b3b46", "#6b5138", "#1f4e79", "#4a5a3a", "#111318"];

export function casualOutfit(r: Rand): Outfit {
  return {
    top: pick(r, CASUAL),
    bottom: pick(r, PANTS),
    shoe: pick(r, ["#1c1c22", "#ffffff", "#8a4a2a", "#c23b3b"]),
    sleeves: r() < 0.4,
    shorts: r() < 0.12,
  };
}
