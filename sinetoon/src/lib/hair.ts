/** 40 model rambut × 25 warna = 1000 variasi unik. */
export interface HairStyle {
  name: string;
  g: "p" | "w" | "u"; // pria, wanita, unisex
  cap?: number; // ketebalan dasar (0 = botak)
  fringe?: "flat" | "side" | "spiky" | "curtain" | "swoop" | "none";
  side?: number; // panjang samping 0..1
  back?: number; // panjang belakang 0..2
  top?: "spike" | "quiff" | "mohawk" | "flattop" | "messy";
  bun?: 0 | 1 | 2;
  tail?: "back" | "high" | "twin" | "side" | "braid" | "twinbraid";
  curl?: boolean;
  afro?: boolean;
  hijab?: boolean;
}

const S = (name: string, g: HairStyle["g"], o: Omit<HairStyle, "name" | "g"> = {}): HairStyle => ({
  name,
  g,
  cap: 1,
  fringe: "none",
  side: 0,
  back: 0,
  bun: 0,
  ...o,
});

export const HAIR_STYLES: HairStyle[] = [
  S("Cepak Rapi", "p", { fringe: "flat" }),
  S("Belah Samping", "p", { fringe: "side" }),
  S("Acak-acakan", "u", { fringe: "spiky", top: "messy" }),
  S("Spike Anime", "p", { top: "spike", fringe: "spiky" }),
  S("Quiff Hollywood", "p", { top: "quiff" }),
  S("Mohawk", "p", { cap: 0.35, top: "mohawk" }),
  S("Flat Top", "p", { top: "flattop" }),
  S("Botak Licin", "p", { cap: 0 }),
  S("Plontos Tipis", "p", { cap: 0.35 }),
  S("Undercut Swoop", "p", { fringe: "swoop", top: "quiff" }),
  S("Gondrong Rocker", "p", { fringe: "curtain", side: 0.8, back: 1.1 }),
  S("Curtain 90an", "p", { fringe: "curtain", side: 0.25 }),
  S("Keriting Pendek", "u", { curl: true }),
  S("Kribo Disko", "u", { afro: true }),
  S("Man Bun", "p", { bun: 1 }),
  S("Kuncir Pendekar", "p", { tail: "high", fringe: "side" }),
  S("Bob Pendek", "w", { fringe: "flat", side: 0.55, back: 0.45 }),
  S("Bob Belah Samping", "w", { fringe: "swoop", side: 0.6, back: 0.55 }),
  S("Lurus Panjang", "w", { fringe: "curtain", side: 1, back: 1.6 }),
  S("Panjang Berponi", "w", { fringe: "flat", side: 1, back: 1.5 }),
  S("Sebahu Layer", "w", { fringe: "side", side: 0.75, back: 0.9 }),
  S("Ikal Gelombang", "w", { fringe: "swoop", side: 0.9, back: 1.3, curl: true }),
  S("Keriting Mengembang", "w", { side: 0.6, back: 0.8, curl: true, afro: true }),
  S("Kuncir Kuda", "w", { fringe: "side", tail: "back" }),
  S("Kuncir Tinggi", "w", { fringe: "curtain", tail: "high" }),
  S("Kuncir Dua", "w", { fringe: "flat", tail: "twin" }),
  S("Kuncir Samping", "w", { fringe: "swoop", tail: "side" }),
  S("Kepang Satu", "w", { fringe: "side", tail: "braid" }),
  S("Kepang Dua", "w", { fringe: "flat", tail: "twinbraid" }),
  S("Sanggul Ibu", "w", { fringe: "side", bun: 1 }),
  S("Cepol Dua", "w", { fringe: "flat", bun: 2 }),
  S("Sanggul Pesta", "w", { fringe: "swoop", bun: 1, side: 0.6 }),
  S("Pixie Cut", "w", { fringe: "swoop", top: "messy" }),
  S("Shaggy Wolf", "u", { fringe: "spiky", side: 0.5, back: 0.8, top: "messy" }),
  S("Mullet Retro", "u", { fringe: "spiky", back: 1.1 }),
  S("Hime Cut", "w", { fringe: "flat", side: 0.65, back: 1.8 }),
  S("Hijab Santun", "w", { hijab: true, cap: 0 }),
  S("Hijab Pashmina", "w", { hijab: true, cap: 0, back: 1.4 }),
  S("Top Knot", "u", { bun: 1, fringe: "curtain", side: 0.3 }),
  S("Sisir Klimis", "p", { fringe: "swoop", top: "flattop" }),
];

export const HAIR_COLORS: [string, string][] = [
  ["Hitam Pekat", "#141011"],
  ["Hitam Kebiruan", "#141a2e"],
  ["Cokelat Tua", "#3a2417"],
  ["Cokelat", "#6b4226"],
  ["Cokelat Madu", "#a8712f"],
  ["Karamel", "#c68a4a"],
  ["Pirang Emas", "#e8b84b"],
  ["Pirang Platinum", "#f1e3b8"],
  ["Tembaga", "#b4532a"],
  ["Merah Api", "#d0301f"],
  ["Burgundy", "#6e1630"],
  ["Pink Sakura", "#f28bb4"],
  ["Magenta", "#c7278f"],
  ["Ungu Anggur", "#6b3fa0"],
  ["Lavender", "#b39ad9"],
  ["Biru Laut", "#2458c9"],
  ["Biru Langit", "#5ec1ee"],
  ["Tosca", "#14a39a"],
  ["Hijau Zamrud", "#1f8f4e"],
  ["Hijau Neon", "#8be04e"],
  ["Oranye Senja", "#f07a24"],
  ["Abu Perak", "#aeb4bd"],
  ["Putih Salju", "#f2f2f0"],
  ["Abu Uban", "#777470"],
  ["Rose Gold", "#d99a8b"],
];

export const HAIR_TOTAL = HAIR_STYLES.length * HAIR_COLORS.length;

export function hairById(id: number) {
  const i = ((Math.floor(id) % HAIR_TOTAL) + HAIR_TOTAL) % HAIR_TOTAL;
  const styleIdx = i % HAIR_STYLES.length;
  const colorIdx = Math.floor(i / HAIR_STYLES.length);
  const style = HAIR_STYLES[styleIdx];
  const [colorName, color] = HAIR_COLORS[colorIdx];
  return { id: i, styleIdx, colorIdx, style, color, colorName, name: `${style.name} · ${colorName}` };
}

export const hairId = (styleIdx: number, colorIdx: number) => colorIdx * HAIR_STYLES.length + styleIdx;
