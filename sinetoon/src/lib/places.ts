import { at, b, cn, cy, sp, tr, type Prim } from "./prims";
import { PROPS } from "./props";
import { rng, pick, type Rand } from "./rng";

/* ------------------------------------------------------------------ */
/* 25 lokasi × 8 gaya × 5 waktu = 1000 latar (masing-masing ext + int) */
/* ------------------------------------------------------------------ */

export interface Style {
  name: string;
  walls: string[];
  trim: string;
  floor: [string, string];
  roof: string;
  accent: string;
  ground: string;
  flavor?: "lux" | "horror" | "future" | "trad" | "cheer";
}

export const STYLES: Style[] = [
  { name: "Emas Elegan", walls: ["#f4ead6", "#ece3cf", "#3a2f4a"], trim: "#d9a62e", floor: ["#f1ece0", "#d8cfbd"], roof: "#3b3550", accent: "#8c1c3a", ground: "#b9b2a4", flavor: "lux" },
  { name: "Seram Gotik", walls: ["#35303f", "#2b3530", "#3b2b30"], trim: "#171419", floor: ["#2a2320", "#1e1917"], roof: "#14111a", accent: "#5d1f2a", ground: "#26281f", flavor: "horror" },
  { name: "Modern Minimalis", walls: ["#e9ebee", "#cfd6de", "#f6f3ee"], trim: "#2c313c", floor: ["#c9b18e", "#bda380"], roof: "#4a505c", accent: "#2a9d8f", ground: "#9aa0a6" },
  { name: "Tradisional Nusantara", walls: ["#b9824f", "#d6a86b", "#9d6a3f"], trim: "#4a2c17", floor: ["#8a5a35", "#7d5030"], roof: "#8e3b22", accent: "#d9a62e", ground: "#a58a5c", flavor: "trad" },
  { name: "Sederhana Kampung", walls: ["#a9d6c4", "#f2dfa0", "#bcd3ee"], trim: "#f7f3e6", floor: ["#c2bbae", "#b3ac9f"], roof: "#b4503a", accent: "#3f7ae0", ground: "#9b8a6a" },
  { name: "Kolonial Klasik", walls: ["#f6f1e4", "#e7dcc3", "#d9e0d2"], trim: "#3f5a46", floor: ["#9b3f34", "#e9dfc8"], roof: "#7a3b2c", accent: "#27496d", ground: "#8d9b6a" },
  { name: "Futuristik Neon", walls: ["#1c2340", "#232a52", "#10172e"], trim: "#27e0ff", floor: ["#2b3158", "#232849"], roof: "#111530", accent: "#ff3fd0", ground: "#1b1f36", flavor: "future" },
  { name: "Ceria Warna-warni", walls: ["#ffd3e0", "#c7efff", "#fff2a8"], trim: "#ff7b54", floor: ["#f6d5a8", "#efc993"], roof: "#6a5acd", accent: "#20bf8f", ground: "#8fc46b", flavor: "cheer" },
];

export interface TimeOfDay {
  name: string;
  sky: string;
  amb: [string, number];
  sun: [string, number, [number, number, number]];
  night?: boolean;
  rain?: boolean;
}

export const TIMES: TimeOfDay[] = [
  { name: "Pagi Cerah", sky: "#bfe6ff", amb: ["#fff3e0", 1.35], sun: ["#fff0d0", 1.5, [5, 7, 8]] },
  { name: "Siang Terik", sky: "#79c3f5", amb: ["#ffffff", 1.4], sun: ["#ffffff", 1.8, [2, 10, 5]] },
  { name: "Senja Keemasan", sky: "#f59a62", amb: ["#ffd0b0", 1.1], sun: ["#ffab57", 1.9, [-8, 4, 6]] },
  { name: "Malam Sinematik", sky: "#0b1230", amb: ["#8092d8", 0.95], sun: ["#a9bcff", 0.9, [-6, 8, 6]], night: true },
  { name: "Badai Hujan", sky: "#3d4757", amb: ["#aab8cc", 0.95], sun: ["#c4d4ee", 0.8, [3, 8, 4]], night: true, rain: true },
];

const prop = (id: string, x: number, z: number, ry = 0, y = 0, k = 1) => at(PROPS[id].make(), x, y, z, ry, k);

/* ---------- potongan bangunan ---------- */
function ground(c: string): Prim[] {
  return [b(0, -0.1, 0, 60, 0.2, 40, c)];
}
function road(): Prim[] {
  return [b(0, 0.005, 3.6, 60, 0.02, 2.6, "#4a4d55"), ...Array.from({ length: 16 }, (_, i) => b(-22 + i * 3, 0.025, 3.6, 1.2, 0.01, 0.1, "#f2e9c0")), b(0, 0.04, 2.15, 60, 0.08, 0.25, "#c9c6bd")];
}
function windowPane(x: number, y: number, z: number, w: number, h: number, s: Style, lit: boolean): Prim[] {
  const glass = s.flavor === "horror" ? (lit ? "#b8ff9a" : "#141a22") : lit ? "#ffe3a0" : "#8cc8ee";
  return [b(x, y, z, w + 0.1, h + 0.1, 0.05, s.trim), b(x, y, z + 0.035, w, h, 0.02, glass, undefined, lit), b(x, y, z + 0.055, 0.05, h, 0.01, s.trim), b(x, y, z + 0.055, w, 0.05, 0.01, s.trim)];
}
interface BuildOpt {
  w: number;
  h: number;
  floors: number;
  cols: number;
  roof: "gable" | "flat" | "dome" | "tower" | "tiered";
  z?: number;
  x?: number;
  wall?: string;
}
function building(s: Style, r: Rand, o: BuildOpt): Prim[] {
  const { w, h, floors, cols, roof } = o;
  const x = o.x ?? 0;
  const z = o.z ?? -6;
  const wall = o.wall ?? pick(r, s.walls);
  const d = 3;
  const front = z + d / 2;
  const out: Prim[] = [b(x, h / 2, z, w, h, d, wall), b(x, 0.15, front + 0.05, w + 0.1, 0.3, 0.1, s.trim)];
  const fh = h / floors;
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const cx = x - w / 2 + ((c + 0.5) * w) / cols;
      if (f === 0 && Math.abs(cx - x) < w / cols / 1.6) continue;
      out.push(...windowPane(cx, f * fh + fh * 0.55, front + 0.02, Math.min(0.9, (w / cols) * 0.55), Math.min(1.1, fh * 0.5), s, r() < 0.45));
    }
    if (f > 0) out.push(b(x, f * fh, front + 0.06, w + 0.15, 0.09, 0.14, s.trim));
  }
  // pintu utama
  out.push(b(x, 0.95, front + 0.04, 1.15, 1.9, 0.06, s.trim), b(x, 0.9, front + 0.085, 0.95, 1.75, 0.03, s.accent), sp(x + 0.3, 0.9, front + 0.13, 0.08, "#e3b341"), b(x, 0.05, front + 0.45, 1.7, 0.1, 0.8, "#c9c4b8"));
  if (roof === "gable") {
    out.push(b(x - w / 4, h + 0.55, z, w / 2 + 0.55, 0.18, d + 0.5, s.roof, [0, 0, 0.42]), b(x + w / 4, h + 0.55, z, w / 2 + 0.55, 0.18, d + 0.5, s.roof, [0, 0, -0.42]), b(x, h + 0.2, z, w * 0.66, 0.4, d - 0.1, wall), b(x, h + 0.55, z, w * 0.33, 0.35, d - 0.12, wall));
  } else if (roof === "flat") {
    out.push(b(x, h + 0.15, z, w + 0.35, 0.3, d + 0.3, s.roof), b(x - w / 4, h + 0.55, z, 0.9, 0.5, 0.9, s.trim));
  } else if (roof === "dome") {
    out.push(b(x, h + 0.12, z, w + 0.3, 0.24, d + 0.3, s.trim), sp(x, h + 0.2, z, Math.min(3, w * 0.45), s.roof, 2.4, Math.min(2.6, d)), cy(x, h + 1.55, z, 0.06, 0.5, "#e3b341"), sp(x, h + 1.85, z, 0.22, "#e3b341"));
  } else if (roof === "tower") {
    out.push(b(x, h + 0.12, z, w + 0.3, 0.24, d + 0.3, s.roof));
    for (const i of [-1, 1]) out.push(cy(x + (i * w) / 2, (h + 1.2) / 2, front - 0.3, 1.1, h + 1.2, wall), cn(x + (i * w) / 2, h + 2.1, front - 0.3, 1.45, 1.8, s.roof), ...windowPane(x + (i * w) / 2, h + 0.4, front + 0.27, 0.3, 0.5, s, true));
  } else {
    for (let i = 0; i < 3; i++) out.push(b(x, h + 0.14 + i * 0.5, z, w + 0.7 - i * 1.8, 0.2, d + 0.7 - i * 0.7, s.roof), b(x, h + 0.38 + i * 0.5, z, w - 0.6 - i * 1.8, 0.3, d - i * 0.8, wall));
    out.push(cn(x, h + 1.85, z, 0.5, 0.8, "#e3b341"));
  }
  if (s.flavor === "lux") for (const i of [-1.6, -0.9, 0.9, 1.6]) out.push(cy(x + i, Math.min(h, 3) / 2, front + 0.55, 0.22, Math.min(h, 3), "#fbf7ec"), b(x + i, Math.min(h, 3), front + 0.55, 0.36, 0.12, 0.36, "#e3b341"), b(x + i, 0.06, front + 0.55, 0.36, 0.12, 0.36, "#e3b341"));
  return out;
}

function scenery(s: Style, r: Rand): Prim[] {
  const out: Prim[] = [];
  if (s.flavor === "horror") {
    for (let i = 0; i < 6; i++) out.push(...prop("pohonMati", (i < 3 ? -1 : 1) * (5.5 + r() * 6), -7 + r() * 7, r() * 6, 0, 0.9 + r() * 0.7));
    for (let i = 0; i < 4; i++) out.push(...prop("nisan", (i < 2 ? -1 : 1) * (3.2 + r() * 1.8), -2 - r() * 1.5, r() - 0.5));
    out.push(sp(7, 8, -18, 2.6, "#f4f0c8", 2.6, 2.6, true));
  } else if (s.flavor === "future") {
    for (let i = 0; i < 9; i++) {
      const x = -20 + i * 5 + r() * 2;
      const h = 5 + r() * 9;
      out.push(b(x, h / 2, -15, 2.6, h, 2, "#151b36"));
      for (let y = 1; y < h - 0.5; y += 1.1) out.push(b(x, y, -13.98, 2.2, 0.12, 0.02, pick(r, ["#27e0ff", "#ff3fd0", "#b8ff5a"]), undefined, true));
    }
  } else {
    for (let i = 0; i < 7; i++) out.push(...prop(r() < 0.3 ? "palem" : "pohon", (i % 2 ? 1 : -1) * (5.2 + r() * 8), -8 + r() * 6, r() * 6, 0, 0.85 + r() * 0.5));
    for (let i = 0; i < 5; i++) out.push(sp(-18 + i * 9, -1, -22 - r() * 4, 13, "#5d8f62", 6 + r() * 5, 6));
  }
  out.push(...prop("lampuJalan", -4.6, 1.4), ...prop("lampuJalan", 4.6, 1.4, Math.PI));
  if (s.flavor === "lux") out.push(...prop("mobilMewah", 6, 3.5, Math.PI), ...prop("tanaman", -2.6, -2.8, 0, 0, 1.4), ...prop("tanaman", 2.6, -2.8, 0, 0, 1.4));
  if (s.flavor === "cheer") for (let i = 0; i < 22; i++) out.push(b(-5.2 + i * 0.5, 3.9 - Math.sin((i / 21) * Math.PI) * 0.4, -1.5, 0.2, 0.25, 0.02, pick(r, ["#ff5b77", "#ffd23f", "#5ec1ee", "#6fdc6f"])));
  return out;
}

/** Ruangan: dinding belakang + samping, lantai kotak-kotak. */
function room(s: Style, r: Rand, wallColor?: string, floorColor?: [string, string]): Prim[] {
  const wall = wallColor ?? pick(r, s.walls);
  const [f1, f2] = floorColor ?? s.floor;
  const out: Prim[] = [b(0, -0.12, 0, 40, 0.2, 30, "#14141a")];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 12; j++) out.push(b(-4.95 + i * 1.1, -0.02, -3.9 + j * 1.1, 1.08, 0.04, 1.08, (i + j) % 2 ? f1 : f2));
  out.push(b(0, 2.3, -4.4, 11.4, 4.6, 0.2, wall), b(-5.65, 2.3, -1.7, 0.2, 4.6, 5.6, wall), b(5.65, 2.3, -1.7, 0.2, 4.6, 5.6, wall));
  out.push(b(0, 0.1, -4.27, 11.2, 0.2, 0.08, s.trim), b(0, 1.05, -4.27, 11.2, 0.07, 0.06, s.trim), b(0, 4.1, -4.27, 11.2, 0.14, 0.1, s.trim));
  if (s.flavor === "lux") {
    for (const x of [-4.6, -2.7, 2.7, 4.6]) out.push(cy(x, 2.1, -4.0, 0.34, 4.2, "#fbf7ec"), cy(x, 4.0, -4.0, 0.5, 0.18, "#e3b341"), cy(x, 0.1, -4.0, 0.5, 0.2, "#e3b341"));
    out.push(...prop("chandelier", 0, -1.6, 0, 3.3), b(0, 0.012, 0, 4.4, 0.01, 3, "#8c1c3a"), b(0, 0.018, 0, 3.9, 0.01, 2.5, "#b4314f"));
  }
  if (s.flavor === "horror") {
    for (let i = 0; i < 9; i++) out.push(b(-5 + i * 0.16, 3.7 - i * 0.07, -4.2, 0.012, 1.4 - i * 0.12, 0.01, "#b9bcc4", [0, 0, 0.8 - i * 0.08]), b(5 - i * 0.16, 3.7 - i * 0.07, -4.2, 0.012, 1.4 - i * 0.12, 0.01, "#b9bcc4", [0, 0, -0.8 + i * 0.08]));
    out.push(...prop("lilin", -4.2, -3.2), ...prop("lilin", 4.2, -3.2), b(1.9, 2.4, -4.26, 0.05, 1.6, 0.02, "#0c0a0e", [0, 0, 0.5]), b(2.2, 2.0, -4.26, 0.04, 0.9, 0.02, "#0c0a0e", [0, 0, -0.6]), b(-1.2, 0.02, 0.4, 0.7, 0.01, 0.4, "#4a0f14", [0, 0.6, 0]));
    out.push(sp(-3.1, 2.7, -4.25, 0.09, "#ff3020", 0.05, 0.05, true), sp(-2.85, 2.7, -4.25, 0.09, "#ff3020", 0.05, 0.05, true));
  }
  if (s.flavor === "future") out.push(b(0, 2.9, -4.26, 11, 0.06, 0.03, "#27e0ff", undefined, true), b(0, 0.3, -4.22, 11, 0.04, 0.03, "#ff3fd0", undefined, true), b(-5.52, 2.2, -1, 0.03, 0.06, 6, "#27e0ff", undefined, true), b(5.52, 2.2, -1, 0.03, 0.06, 6, "#ff3fd0", undefined, true));
  if (s.flavor === "trad") for (const x of [-5, -2.5, 2.5, 5]) out.push(b(x, 2.2, -4.2, 0.22, 4.4, 0.16, "#4a2c17"));
  if (s.flavor === "cheer") for (let i = 0; i < 20; i++) out.push(cn(-4.75 + i * 0.5, 3.85, -4.15, 0.24, 0.34, pick(r, ["#ff5b77", "#ffd23f", "#5ec1ee", "#6fdc6f"]), [Math.PI, 0, 0]));
  return out;
}
const winIn = (s: Style, x: number, y = 2.3, lit = false) => windowPane(x, y, -4.26, 1.4, 1.2, s, lit);
const signBoard = (x: number, y: number, z: number, w: number, c: string): Prim[] => [b(x, y, z, w, 0.6, 0.12, c)];

export interface Place {
  id: string;
  name: string;
  icon: string;
  sign: string;
  intName: string;
  ext: (s: Style, r: Rand) => Prim[];
  int: (s: Style, r: Rand) => Prim[];
}

const P = (id: string, name: string, icon: string, sign: string, intName: string, ext: Place["ext"], int: Place["int"]): Place => ({ id, name, icon, sign, intName, ext, int });
const base = (s: Style, r: Rand, o: BuildOpt) => [...ground(s.ground), ...road(), ...building(s, r, o), ...scenery(s, r)];


// === Bus merah Manchester (MU MENANG, kimie 2026-12-31): kursi 2x2 per
// baris anti-tembus seat anchor (dudukan top 0,23, sandaran z-0,27),
// penumpang baris belakang duduk hadap depan, kaca malam kota. ===
const busSeat=(x:number,z:number,c:string):Prim[]=>[
  b(x,0.16,z,0.72,0.14,0.56,c), b(x,0.65,z-0.27,0.72,0.98,0.13,c),
  b(x,1.2,z-0.27,0.45,0.2,0.12,c),
  b(x-0.31,0.08,z+0.18,0.09,0.16,0.09,"#2c313c"), b(x+0.31,0.08,z+0.18,0.09,0.16,0.09,"#2c313c"),
];
const busPax=(x:number,z:number,skin:string,top:string,hair:string):Prim[]=>[
  b(x,0.52,z-0.05,0.52,0.62,0.34,top), sp(x,1.12,z-0.02,0.62,skin,0.66,0.58),
  sp(x,1.3,z-0.08,0.64,hair,0.42,0.6),
  b(x-0.14,0.28,z+0.24,0.17,0.14,0.42,"#25304d"), b(x+0.14,0.28,z+0.24,0.17,0.14,0.42,"#25304d"),
  b(x-0.14,0.05,z+0.42,0.17,0.1,0.24,"#17171c"), b(x+0.14,0.05,z+0.42,0.17,0.1,0.24,"#17171c"),
  sp(x-0.11,1.14,z+0.27,0.07,"#17171c"), sp(x+0.11,1.14,z+0.27,0.07,"#17171c"),
];
function busMuInt():Prim[]{
  const out:Prim[]=[
    b(0,-0.12,0,40,0.2,30,"#14141a"),
    b(0,-0.03,-1.6,5.2,0.06,7.6,"#3a3d44"), // lantai bus
    b(0,0.012,-1.4,0.88,0.025,6.8,"#8c1c3a"), // karpet lorong tengah
    b(0,1.7,-4.75,5.4,3.6,0.18,"#a31621"), // dinding belakang merah
    b(-2.62,1.35,-1.6,0.16,2.9,7.4,"#a31621"), b(2.62,1.35,-1.6,0.16,2.9,7.4,"#a31621"),
    b(0,2.86,-1.6,5.4,0.16,7.6,"#f4ead6"), // plafon
    b(0,2.74,-1.6,0.55,0.06,6.6,"#fff0c8",undefined,true),
    cy(0,2.42,-1.4,0.045,6.4,"#c9ced8",[Math.PI/2,0,0]),
    b(0,2.42,-4.62,3.6,0.52,0.05,"#fff6d8"),
  ];
  const skins=["#eabb8f","#c4854f","#8a5a35","#d9a06b"],tops=["#2458c9","#f2a93b","#1f7a8c","#c7278f","#e8413c","#3f7a3a"],hairs=["#17171c","#4a3220","#8a8f98","#e8c873"];
  let n=0;
  for(const z of [-1.55,-2.68,-3.81]) for(const x of [-1.62,-0.8,0.8,1.62]){
    out.push(...busSeat(x,z,z===-1.55?"#b91c2e":"#8c1c3a"));
    if(z!==-1.55){ out.push(...busPax(x,z,skins[n%4],tops[n%6],hairs[n%4])); n++; }
  }
  // jendela samping malam Manchester sejajar tiap baris + lampu kota
  for(const z of [-1.55,-2.68,-3.81]) for(const sx of [-2.52,2.52]){
    out.push(b(sx,1.72,z,0.05,1.05,0.95,"#2c313c"),b(sx*0.995,1.72,z,0.03,0.92,0.82,"#27496d",undefined,true));
    out.push(sp(sx*0.99,1.95,z-0.22,0.09,"#ffd23f",0.09,0.09,true),sp(sx*0.99,1.5,z+0.25,0.07,"#ff5b77",0.07,0.07,true));
  }
  for(const x of [-1.7,0,1.7]) out.push(b(x,1.78,-4.63,1.35,1.0,0.04,"#27496d",undefined,true),b(x,1.78,-4.6,0.05,1.0,0.02,"#2c313c"));
  // gantungan tangan rapi
  for(const z of [-0.9,-1.9,-2.9]) out.push(b(0,2.28,z,0.05,0.26,0.05,"#2c313c"),tr(0,2.08,z,0.17,"#e8413c"));
  return out;
}
function busMuExt():Prim[]{
  const out:Prim[]=[b(0,-0.1,0,60,0.2,40,"#2b2f38"),b(0,0.01,1.8,60,0.03,3.4,"#3a3d44"),
    ...Array.from({length:14},(_,i)=>b(-20+i*3,0.035,1.8,1.2,0.01,0.12,"#f2e9c0"))];
  // gedung bata Manchester + jendela menyala
  const r=rng(41);
  for(const [x,w,h,c] of [[-7.5,5,7,"#6e3b2e"],[-2.5,4.4,5.6,"#7a4433"],[2.2,4.6,6.4,"#5e3428"],[7.6,5,8,"#6e3b2e"]] as [number,number,number,string][]){
    out.push(b(x,h/2,-8.5,w,h,1.2,c));
    for(let fy=0;fy<Math.floor(h/1.3);fy++)for(let fx=0;fx<Math.floor(w/1.1);fx++)
      out.push(b(x-w/2+0.65+fx*1.1,0.9+fy*1.3,-7.86,0.55,0.75,0.04,r()<0.55?"#ffd98a":"#27496d",undefined,r()<0.55));
  }
  // menara jam kota kanan
  out.push(b(5.1,3.6,-7.2,1.5,7.2,1.5,"#8a6a4a"),cn(5.1,7.9,-7.2,1.9,1.6,"#2c313c"),
    cy(5.1,6.35,-6.42,1.05,0.08,"#fff6d8",[Math.PI/2,0,0],true),
    b(5.1,6.62,-6.36,0.07,0.5,0.03,"#17171c"),b(5.32,6.35,-6.36,0.42,0.07,0.03,"#17171c"));
  // bus tingkat merah sisi kamera (belakang aktor)
  out.push(b(-0.7,1.85,-3.55,7.6,3.1,0.7,"#c1121f"),b(-0.7,3.52,-3.55,7.7,0.28,0.76,"#8c0f18"),
    b(-0.7,0.48,-3.16,7.6,0.34,0.06,"#f4f1ea"),b(-0.7,2.02,-3.16,7.6,0.16,0.06,"#f4f1ea"));
  for(const y of [1.35,2.72]) for(let i=0;i<6;i++)
    out.push(b(-3.85+i*1.24,y,-3.17,1.0,0.82,0.05,"#2c313c"),b(-3.85+i*1.24,y,-3.14,0.88,0.7,0.03,"#bfe6f5",undefined,true));
  out.push(b(2.55,1.15,-3.14,1.05,1.9,0.05,"#7a0d16"),b(2.55,1.62,-3.11,0.85,0.8,0.03,"#bfe6f5",undefined,true),
    cy(-4.28,0.95,-3.13,0.34,0.07,"#fff0c8",[Math.PI/2,0,0],true));
  for(const x of [-3.2,1.9]) out.push(cy(x,0.52,-3.1,1.04,0.24,"#17171c",[Math.PI/2,0,0]),cy(x,0.52,-2.96,0.5,0.05,"#c9ced8",[Math.PI/2,0,0]));
  // lampu jalan + bendera merah kecil
  for(const x of [-4.9,4.9]) out.push(cy(x,1.9,-1.4,0.07,3.8,"#2c313c"),sp(x,3.95,-1.4,0.34,"#ffd98a",0.34,0.34,true),
    b(x+(x<0?0.42:-0.42),3.35,-1.4,0.8,0.5,0.03,"#e8413c"));
  return out;
}

export const PLACES: Place[] = [
  P("rumah", "Rumah Sederhana", "🏠", "RUMAH KELUARGA", "Ruang Tamu",
    (s, r) => [...base(s, r, { w: 5.5, h: 2.8, floors: 1, cols: 3, roof: "gable" }), ...prop("tanaman", -2.2, -3.8), ...prop("tanaman", 2.2, -3.8), ...prop("bangku", -3.4, -2.6, 0.3)],
    (s, r) => [...room(s, r), ...winIn(s, -2.4), ...prop("sofa", -2.9, -3.4), ...prop("tv", 2.8, -3.8), ...prop("lukisan", 0.3, -4.25), ...prop("tanaman", 4.7, -3.4), ...prop("lampuDinding", -4.8, -3.4)]),
  P("mansion", "Rumah Mewah", "🏰", "ISTANA GRIYA", "Aula Mewah",
    (s, r) => [...base(s, r, { w: 9, h: 4.4, floors: 2, cols: 5, roof: r() < 0.5 ? "tower" : "dome", z: -7 }), ...prop("mobilMewah", -5, -1.8, 0.4), cy(5, 0.2, -2, 2, 0.4, "#d9d4c8"), cy(5, 0.42, -2, 1.7, 0.08, "#5ec1ee"), cy(5, 0.9, -2, 0.25, 1, "#d9d4c8"), sp(5, 1.55, -2, 0.55, "#9fdcff", 0.35, 0.55), ...Array.from({ length: 14 }, (_, i) => b(-7 + i * 1.08, 0.5, 2, 0.08, 1, 0.08, "#2c2c33")).filter((q) => Math.abs(q.p[0]) > 2)],
    (s, r) => [...room(s, r), ...winIn(s, -3.6, 2.6, true), ...winIn(s, 3.6, 2.6, true), ...prop("sofaMewah", -3, -3.1, 0.15), ...prop("sofaMewah", 3, -3.1, -0.15), ...prop("lukisan", 0, -4.25, 0, 0.4, 1.3), ...prop("chandelier", 0, -2.4, 0, 3.0, 1.4), ...Array.from({ length: 8 }, (_, i) => b(-1.2, 0.08 + i * 0.16, -2.6 - i * 0.22, 1.5, 0.16, 0.3, "#f1ece0")), ...prop("tanaman", 4.9, -1.8, 0, 0, 1.3), ...prop("lampuDinding", -5, -2)]),
  P("ruko", "Ruko Pertokoan", "🏬", "RUKO MAKMUR", "Toko",
    (s, r) => [...ground(s.ground), ...road(), ...[-4.4, 0, 4.4].flatMap((x, i) => [...building(s, r, { w: 4.2, h: 4.6, floors: 2, cols: 2, roof: "flat", x, wall: s.walls[i % 3] }), b(x, 2.25, -4.2, 3.9, 0.12, 0.9, ["#e8413c", s.accent, "#2458c9"][i], [0.25, 0, 0])]), ...scenery(s, r), ...prop("motor", -3.4, -2.6, 0.2), ...prop("etalase", 3.4, -3.6)],
    (s, r) => [...room(s, r), ...[-4, -2.4, 2.4, 4].flatMap((x) => at(PROPS.rakBuku.make(), x, 0, -3.9).map((q, i) => (i % 2 ? { ...q, c: pick(r, ["#e8413c", "#ffd23f", "#57b547", "#5ec1ee"]) } : q))), ...prop("etalase", -3.3, -1.6, 0.3), ...prop("mesinKasir", 3.4, -1.8, -0.3), ...signBoard(0, 3.3, -4.2, 3, s.accent)]),
  P("sekolah", "Sekolah", "🏫", "SD NEGERI HARAPAN BANGSA", "Ruang Kelas",
    (s, r) => [...base(s, r, { w: 10, h: 3.8, floors: 2, cols: 7, roof: "gable", z: -7 }), ...prop("bendera", -3.6, -1.8), ...prop("bangku", 3.8, -3, -0.2)],
    (s, r) => [...room(s, r), ...prop("papanTulis", 0, -4.05, 0, 0.35, 1.35), ...prop("lukisan", -3.4, -4.25, 0, 0.5, 0.7), ...prop("globe", 4.3, -3.4), ...prop("rakBuku", -4.6, -3.8), ...[-3.6, -1.9, 1.9, 3.6].flatMap((x) => [...prop("mejaSiswa", x, -1.5, Math.PI), ...(Math.abs(x) > 3 ? prop("mejaSiswa", x, 0.4, Math.PI) : [])])]),
  P("kantor", "Gedung Perkantoran", "🏢", "MENARA SENTOSA", "Ruang Kantor",
    (s, r) => [...base(s, r, { w: 7, h: 8, floors: 5, cols: 5, roof: "flat", z: -7 }), ...prop("mobil", -5, -2.5, 0.1), ...prop("tanaman", -1.4, -4.6), ...prop("tanaman", 1.4, -4.6)],
    (s, r) => [...room(s, r), ...winIn(s, -2.6, 2.5), ...winIn(s, 0, 2.5), ...winIn(s, 2.6, 2.5), ...prop("mejaKerja", -3.2, -2.8, 0.25), ...prop("mejaKerja", 3.2, -2.8, -0.25), ...prop("kursi", -3.2, -2), ...prop("lemariArsip", 4.8, -3.8), ...prop("tanaman", -4.8, -3.6)]),
  P("rumahsakit", "Rumah Sakit", "🏥", "RS KASIH SEHAT", "Ruang Perawatan",
    (s, r) => [...base(s, r, { w: 9, h: 5, floors: 3, cols: 6, roof: "flat", z: -7 }), b(0, 4.55, -5.4, 0.9, 0.3, 0.08, "#e8413c"), b(0, 4.55, -5.4, 0.3, 0.9, 0.08, "#e8413c"), ...prop("ambulans", -4.8, -2.4, 0.15)],
    (s, r) => [...room(s, r), ...winIn(s, 0, 2.5), ...prop("ranjangRS", -3, -2.8), ...prop("ranjangRS", 3, -2.8), ...prop("infus", -1.7, -3.2), ...prop("monitorJantung", 1.6, -3.3), ...prop("lemariObat", 4.8, -3.9)]),
  P("kantorpolisi", "Kantor Polisi", "🚓", "KANTOR POLISI SEKTOR", "Ruang Penyidikan",
    (s, r) => [...base(s, r, { w: 8, h: 3.6, floors: 2, cols: 5, roof: "flat", wall: "#d8c8a0" }), b(0, 3.35, -4.4, 4.2, 0.35, 0.1, "#1b2f66"), ...prop("mobilPolisi", -4.6, -1.6, 0.25), ...prop("mobilPolisi", 4.6, -1.6, -0.25), ...prop("bendera", 2.6, -3.4)],
    (s, r) => [...room(s, r, "#c9ced8"), ...prop("sel", -3.6, -3.4), ...prop("mejaKerja", 2.8, -2.6, -0.2), ...prop("lemariArsip", 4.8, -3.8), ...prop("bendera", 0.8, -3.9), ...signBoard(2.8, 3.3, -4.25, 2.2, "#1b2f66")]),
  P("penjara", "Penjara", "⛓️", "LEMBAGA PEMASYARAKATAN", "Blok Sel",
    (s, r) => [...base(s, r, { w: 10, h: 3.4, floors: 1, cols: 6, roof: "flat", wall: "#8d8f96", z: -6.5 }), ...prop("garisPolisi", -4, -1), ...[-6, 6].flatMap((x) => [b(x, 2.5, -5, 1.4, 5, 1.4, "#6b6e76"), b(x, 5.3, -5, 2, 0.8, 2, "#3b3e46")])],
    (s, r) => [...room(s, r, "#6b6e76", ["#54565e", "#4a4c54"]), ...prop("sel", -3.9, -2.6), ...prop("sel", 0, -3.2), ...prop("sel", 3.9, -2.6), ...prop("ranjang", -3.9, -3.8, Math.PI / 2, 0, 0.7)]),
  P("pengadilan", "Pengadilan", "⚖️", "PENGADILAN NEGERI", "Ruang Sidang",
    (s, r) => [...base(s, r, { w: 8, h: 4, floors: 1, cols: 4, roof: "dome", wall: "#efe8d8", z: -7 }), ...[-3, -1.8, 1.8, 3].flatMap((x) => [cy(x, 2, -5, 0.45, 4, "#fbf7ec")]), b(0, 4.1, -5, 7.4, 0.35, 0.8, "#e9e0c8")],
    (s, r) => [...room(s, r, "#7a5a3c"), ...prop("mejaHakim", 0, -3.4), ...prop("bendera", -2.4, -3.9), ...prop("podium", 3.6, -2.2, -0.4), ...prop("bangku", -4, -1.2, 1.2), ...prop("bangku", 4.4, 0.4, -1.3), ...prop("lukisan", 0, -4.25, 0, 1.2)]),
  P("pasar", "Pasar Tradisional", "🧺", "PASAR INDUK SEJAHTERA", "Los Pasar",
    (s, r) => [...ground(s.ground), ...road(), ...building(s, r, { w: 11, h: 2.6, floors: 1, cols: 5, roof: "gable", z: -8 }), ...[-4.5, -1.6, 1.6, 4.5].flatMap((x, i) => [...prop("mejaDagang", x, -3.8), b(x, 2.2, -3.8, 2, 0.1, 1.2, ["#e8413c", "#2458c9", "#57b547", "#f2a93b"][i], [0.2, 0, 0]), cy(x - 0.9, 1.1, -4.3, 0.06, 2.2, "#6b4226"), cy(x + 0.9, 1.1, -4.3, 0.06, 2.2, "#6b4226")]), ...scenery(s, r)],
    (s, r) => [...room(s, r, undefined, ["#8d857a", "#7e766b"]), ...[-3.8, -1.3, 1.3, 3.8].flatMap((x) => [...prop("mejaDagang", x, -3.3), ...prop("lampuDinding", x, -4.1, 0, 0.9)]), ...prop("gerobakSayur", -4.3, -0.8, 0.5)]),
  P("warung", "Warung & Pinggir Jalan", "🍜", "WARUNG BERKAH", "Dalam Warung",
    (s, r) => [...base(s, r, { w: 4.5, h: 2.6, floors: 1, cols: 2, roof: "gable", x: -3.2, z: -6 }), ...building(s, r, { w: 3.6, h: 3.4, floors: 2, cols: 2, roof: "flat", x: 3.6, z: -7 }), b(-3.2, 2.1, -4, 4.4, 0.08, 1, s.accent, [0.25, 0, 0]), ...prop("meja", -3.4, -3, 0), ...prop("bangku", -3.4, -2.2), ...prop("gerobakBakso", 3.6, -2.8, -0.2)],
    (s, r) => [...room(s, r), ...prop("kompor", -3.8, -3.8), ...prop("rakBuku", 3.8, -3.9), ...prop("meja", -3, -1.6), ...prop("meja", 3, -1.6), ...prop("bangku", -3, -2.4), ...prop("bangku", 3, -2.4), ...signBoard(0, 3.2, -4.2, 3.4, s.accent)]),
  P("restoran", "Restoran & Kafe", "🍽️", "RESTO SINAR RASA", "Ruang Makan",
    (s, r) => [...base(s, r, { w: 8, h: 3.4, floors: 1, cols: 5, roof: "flat" }), b(0, 2.6, -4, 7.6, 0.1, 1.1, s.accent, [0.22, 0, 0]), ...[-3.5, 3.5].flatMap((x) => [...prop("meja", x, -2.6, 0, 0, 0.8), cy(x, 1.3, -2.6, 0.06, 2, "#8a5a35"), cn(x, 2.45, -2.6, 2, 0.5, "#e8413c")])],
    (s, r) => [...room(s, r), ...winIn(s, -3.2), ...winIn(s, 3.2), ...[-3.4, 3.4].flatMap((x) => [...prop("meja", x, -2.2), ...prop("kursi", x, -2.9), ...prop("lilin", x, -2.2, 0, 0.55, 0.4)]), ...prop("kompor", 0, -3.9), ...prop("chandelier", 0, -2, 0, 3.4)]),
  P("bengkel", "Bengkel", "🔧", "BENGKEL JAYA MOTOR", "Area Servis",
    (s, r) => [...base(s, r, { w: 7, h: 3.2, floors: 1, cols: 3, roof: "flat" }), b(0, 2.75, -4.3, 5.4, 0.5, 0.12, "#e8413c"), ...prop("motor", -3.2, -2.6, 0.4), ...prop("dongkrak", 3.4, -2.8), ...prop("mobil", 6.2, -2, -0.5)],
    (s, r) => [...room(s, r, "#aeb4bd", ["#77797f", "#6b6d73"]), ...prop("rakAlat", -4.2, -3.9), ...prop("rakAlat", -2.6, -3.9), ...prop("mobil", 2.8, -2.8, -0.15), ...prop("motor", -3.2, -1.6, 0.4), ...prop("dongkrak", 4.6, -0.8)]),
  P("desa", "Desa & Sawah", "🌾", "DESA SUKAMAJU", "Pendopo Desa",
    (s, r) => [...ground("#7fae48"), ...[-7, -5, 5, 7].flatMap((x) => [...prop("sawahPadi", x, -2), ...prop("sawahPadi", x, -4), ...prop("sawahPadi", x, 0)]), ...building(s, r, { w: 4, h: 2.4, floors: 1, cols: 2, roof: "gable", z: -7 }), ...scenery(s, r), sp(-12, -2, -24, 22, "#4f7d5a", 16, 8), sp(10, -2, -26, 26, "#5d8f68", 20, 8), ...prop("kuda", 3.6, -3, -0.4)],
    (s, r) => [...room(s, r, "#d6a86b"), ...winIn(s, -2.6), ...winIn(s, 2.6), ...prop("meja", -3.4, -3), ...prop("bangku", -3.4, -3.6), ...prop("bangku", 3.4, -3.4), ...prop("bendera", 4.6, -3.8), ...prop("tanaman", -4.9, -3.4)]),
  P("hutan", "Hutan", "🌲", "HUTAN LARANGAN", "Gubuk di Hutan",
    (s, r) => [...ground(s.flavor === "horror" ? "#1f2a1c" : "#4e7a36"), ...Array.from({ length: 34 }, (_, i) => prop(s.flavor === "horror" && i % 2 ? "pohonMati" : "pohon", (r() < 0.5 ? -1 : 1) * (3.4 + r() * 12) * (i % 5 ? 1 : 0.2), i % 5 ? -10 + r() * 10 : -9 - r() * 5, r() * 6, 0, 1 + r())).flat(), ...scenery(s, r).filter(() => s.flavor === "horror")],
    (s, r) => [...room(s, r, "#5e4330", ["#4a3524", "#54402c"]), ...winIn(s, 2.4), ...prop("ranjang", -3.9, -2.9), ...prop("meja", 3, -3.2), ...prop("lilin", 3, -3.2, 0, 0.7, 0.5), ...prop("lemari", 4.7, -3.8)]),
  P("hantu", "Rumah Angker / Kastil", "👻", "PUSAKA KELUARGA 1897", "Lorong Berhantu",
    (s, r) => [...ground("#242620"), ...building(STYLES[s.flavor === "lux" ? 0 : 1], r, { w: 8, h: 4.6, floors: 2, cols: 4, roof: "tower", z: -7 }), ...scenery(STYLES[1], r), ...[-6, -5.4, -4.8, -4.2, -3.6, 3.6, 4.2, 4.8, 5.4, 6].map((x) => cy(x, 0.6, -1, 0.07, 1.2, "#14111a"))],
    (s, r) => [...room(STYLES[1], r), ...winIn(STYLES[1], -2.2, 2.4, true), ...prop("lukisan", 0.4, -4.25, 0, 0.3, 1.2), ...prop("lemari", -4.5, -3.8), ...prop("sofa", 3.2, -3.3, -0.2), ...prop("chandelier", -1, -2.4, 0, 3.2), ...(s.flavor === "horror" ? [] : prop("lilin", 1.6, -3.6))]),
  P("kos", "Kos-kosan", "🚪", "KOS PUTRA BAHAGIA", "Kamar Kos",
    (s, r) => [...base(s, r, { w: 9, h: 4.4, floors: 2, cols: 6, roof: "flat" }), ...[-3.6, -2.2, 2.2, 3.6].map((x) => b(x, 0.8, -4.42, 0.7, 1.6, 0.08, s.accent)), ...prop("motor", -3.4, -2.8), ...prop("motor", 3.4, -2.8, 3)],
    (s, r) => [...room(s, r), ...winIn(s, 0, 2.4), ...prop("ranjang", -3.8, -2.8), ...prop("lemari", 4.4, -3.8), ...prop("mejaKerja", 2.4, -3.5), ...prop("lukisan", -2, -4.25, 0, 0.4, 0.7)]),
  P("hotel", "Hotel", "🛎️", "GRAND HOTEL PERMATA", "Lobi Hotel",
    (s, r) => [...base(s, r, { w: 8.5, h: 9, floors: 6, cols: 6, roof: "dome", z: -8 }), b(0, 2.3, -5.6, 4, 0.2, 2, s.accent), cy(-1.8, 1.15, -4.8, 0.12, 2.3, "#e3b341"), cy(1.8, 1.15, -4.8, 0.12, 2.3, "#e3b341"), b(0, 0.02, -3.2, 1.6, 0.02, 4, "#b4314f"), ...prop("mobilMewah", -5, -2, 0.2)],
    (s, r) => [...room(s, r), ...prop("chandelier", 0, -2.2, 0, 3.1, 1.5), b(0, 0.6, -3.4, 2.8, 1.2, 0.6, "#5e3b22"), b(0, 1.23, -3.4, 3, 0.08, 0.7, "#e3b341"), ...prop("sofaMewah", -3.8, -2.6, 0.5), ...prop("sofaMewah", 3.8, -2.6, -0.5), ...prop("tanaman", -2.1, -3.8, 0, 0, 1.4), ...prop("tanaman", 2.1, -3.8, 0, 0, 1.4)]),
  P("mall", "Mall", "🛍️", "PLAZA NUSANTARA", "Butik Mall",
    (s, r) => [...base(s, r, { w: 12, h: 5.4, floors: 3, cols: 8, roof: "flat", z: -8 }), ...prop("mobil", -5, -2.4), ...prop("mobil", 5.4, -2.4, 3.14)],
    (s, r) => [...room(s, r), ...[-3.6, 0, 3.6].flatMap((x) => [b(x, 1.7, -4.22, 3, 2.8, 0.06, "#cdeefc"), cy(x, 1.1, -3.9, 0.45, 1.1, pick(r, ["#e8413c", "#9b59d0", "#20bf8f", "#f2a93b"])), sp(x, 1.9, -3.9, 0.35, "#e9d9c5")]), ...prop("bangku", -3.8, -1.2, 0.5), ...prop("mesinKasir", 4, -1.4, -0.4)]),
  P("bandara", "Bandara", "✈️", "BANDARA INTERNASIONAL", "Terminal / Kokpit",
    (s, r) => [...ground("#8d9096"), b(0, 0.01, 1, 60, 0.02, 0.2, "#ffd800"), ...building(s, r, { w: 10, h: 3, floors: 1, cols: 8, roof: "flat", x: -7, z: -9 }), ...prop("pesawat", 3.5, -5, 0.35, 0, 1.6), cy(9, 3, -10, 1.2, 6, "#d7dce4"), b(9, 6.4, -10, 2.4, 1.1, 2, "#5ec1ee"), ...prop("cone", -2.5, -2), ...prop("cone", 6, -1.5), ...scenery(s, r).slice(-60)],
    (s, r) => [...room(s, r, "#cfd6de"), ...winIn(s, -3.4, 2.4), ...winIn(s, 0, 2.4), ...winIn(s, 3.4, 2.4), ...at(PROPS.pesawat.make(), 0, 0.7, -6, 0, 1.4), ...prop("bangku", -3.6, -2.8), ...prop("bangku", 3.6, -2.8), ...prop("mejaKerja", 4.4, -0.8, -1)]),
  P("pelabuhan", "Pantai & Pelabuhan", "⚓", "DERMAGA SAMUDRA", "Ruang Nahkoda",
    (s, r) => [...ground("#e3cd92"), b(0, 0.02, -12, 60, 0.04, 14, s.flavor === "horror" ? "#14303a" : "#1f8fd0"), ...prop("perahu", -5, -7, 0.2, 0, 1.6), ...prop("perahu", 5.5, -9, -0.4, 0, 2), ...[-2.5, 0, 2.5].map((x) => b(x, 0.12, -4.6, 2.4, 0.16, 1.6, "#8a5a35")), ...prop("palem", -6, -2), ...prop("palem", 6.4, -3, 1), ...prop("palem", -8, -4, 2), sp(8, 6, -24, 3, "#ffd36b", 3, 3, true), ...scenery(s, r).slice(-30)],
    (s, r) => [...room(s, r, "#5e7d96"), ...winIn(s, -1.8, 2.3), ...winIn(s, 0, 2.3), ...winIn(s, 1.8, 2.3), tr(0, 1.1, -3.6, 1.1, "#8a5a35"), cy(0, 0.55, -3.7, 0.15, 1.1, "#5e3b22"), ...prop("meja", -3.8, -2.8), ...prop("globe", 3.6, -3.2), ...prop("lemari", 4.8, -3.8)]),
  P("lab", "Laboratorium", "🔬", "PUSAT RISET SAINS", "Ruang Lab",
    (s, r) => [...base(s, r, { w: 8, h: 3.6, floors: 2, cols: 5, roof: "dome", z: -7 }), ...prop("teleskop", -4.4, -2.6, 0.3), ...prop("roket", 6.5, -6, 0, 0, 1.3)],
    (s, r) => [...room(s, r, "#dfe6ee"), ...prop("whiteboard", 0, -4.1, 0, 0.4), ...prop("mejaLab", -3.4, -2.8, 0.2), ...prop("mejaLab", 3.4, -2.8, -0.2), ...prop("lemariObat", 4.8, -3.9), ...prop("mejaKerja", -4.6, -1, 1.1)]),
  P("stadion", "Stadion & Gelanggang", "🏟️", "GELORA JUARA", "Arena Latihan",
    (s, r) => [...ground("#3f9a4a"), ...Array.from({ length: 5 }, (_, i) => b(0, 0.4 + i * 0.55, -8 - i * 0.8, 24, 0.55, 0.8, i % 2 ? s.accent : "#c9ced8")), ...Array.from({ length: 60 }, (_, i) => sp(-11 + (i % 20) * 1.16, 1.1 + Math.floor(i / 20) * 1.1, -8 - Math.floor(i / 20) * 1.6, 0.34, pick(r, ["#e8413c", "#ffd23f", "#5ec1ee", "#ffffff", "#c4854f"]))), ...prop("gawang", 0, -4.5, 0, 0, 1.4), ...[-9, 9].flatMap((x) => [cy(x, 3.5, -7, 0.2, 7, "#a9b0bb"), b(x, 7.1, -7, 1.6, 0.8, 0.3, "#fffbe8", undefined, true)])],
    (s, r) => [...room(s, r, undefined, ["#c9873f", "#bd7c36"]), ...prop("ring", 0, -2.8, 0, 0, 0.9), ...prop("bangku", -4.4, -2.4, 1.2), ...prop("rakAlat", 4.6, -3.9), ...signBoard(0, 3.4, -4.2, 3.4, s.accent)]),
  P("pabrik", "Pabrik & Proyek", "🏗️", "PT KARYA BAJA", "Lantai Produksi",
    (s, r) => [...base(s, r, { w: 8, h: 3.8, floors: 1, cols: 4, roof: "flat", x: -3, z: -8 }), ...[2.6, 3.6, 4.6].map((x, i) => cy(x, 3.5 + i * 0.4, -9, 0.7, 7 + i * 0.8, "#b4503a")), ...prop("bahanBangunan", 3, -3), cy(7, 3.5, -5, 0.3, 7, "#ffcc00"), b(5, 7, -5, 6, 0.3, 0.3, "#ffcc00"), cy(3, 6, -5, 0.03, 2, "#22242c"), b(3, 4.9, -5, 0.6, 0.4, 0.6, "#8a5a35")],
    (s, r) => [...room(s, r, "#9aa3ad", ["#6f737a", "#65696f"]), ...prop("mesinPabrik", -3.2, -3.2), ...prop("mesinPabrik", 3.2, -3.2), ...prop("bahanBangunan", -4.4, -0.8, 1), ...prop("cone", 4.6, -0.6), b(0, 0.02, -1.6, 9, 0.01, 0.12, "#ffd800")]),
  P("studio", "Studio Seni & Film", "🎬", "STUDIO BINTANG", "Panggung Studio",
    (s, r) => [...base(s, r, { w: 9, h: 4.2, floors: 1, cols: 4, roof: "flat", z: -7 }), ...prop("kamera", -3.6, -2.6, 1), ...prop("softbox", 3.6, -2.8, -0.4)],
    (s, r) => [...room(s, r, "#2b2140"), ...prop("panggung", 0, -3.2), ...prop("kamera", -4.2, -1, 1.2), ...prop("softbox", 4.4, -1.4, -0.7), ...prop("softbox", -4.8, -3, 0.5)]),
  P("taman", "Taman Kota", "🌳", "TAMAN KOTA", "Taman Kota",
    (s, r) => [...ground("#6fae4e"), b(0, 0.02, 0.6, 3.2, 0.04, 14, "#e3d3a8"), b(0, 0.03, -2.6, 14, 0.04, 2.2, "#e3d3a8"),
      ...[-4.6, -3.2, 3.4, 4.8, -6, 6.2].flatMap((x, i) => prop("pohon", x, -3.4 - (i % 3), i, 0, 1.05 + (i % 3) * 0.22)),
      ...prop("bangku", -2.9, -1.9, 0.25), ...prop("bangku", 3.0, -1.9, -0.25),
      ...prop("lampuJalan", -2.2, -3.2), ...prop("lampuJalan", 2.3, -3.2, Math.PI),
      ...Array.from({ length: 26 }, (_, i) => sp(-5 + (i % 13) * 0.85, 0.16, i < 13 ? 1.9 : -4.3, 0.17, ["#ff5b77", "#ffd23f", "#ff8fb0", "#ffffff"][i % 4])),
      ...Array.from({ length: 10 }, (_, i) => sp(-4.5 + i, 0.3, -5.2, 0.55, i % 2 ? "#2f8f46" : "#3fae58")),
      cy(0, 0.25, -6.4, 2.4, 0.5, "#d9d4c8"), cy(0, 0.52, -6.4, 2.05, 0.08, "#5ec1ee"), cy(0, 1.0, -6.4, 0.28, 1, "#d9d4c8"), sp(0, 1.75, -6.4, 0.6, "#9fdcff", 0.4, 0.6),
      ...scenery(s, r).slice(-14)],
    (s, r) => [...room(s, r), ...prop("bangku", 0, -3)]),
  P("angkot", "Angkot & Terminal", "🚐", "TERMINAL ANGKOT", "Dalam Angkot",
    (s, r) => [...ground("#8d9096"), ...road(), b(-6.5, 1.6, -7.5, 4.5, 3.2, 0.6, "#e8dfc8"), b(6.8, 2.0, -8, 5, 4, 0.6, "#d9e2ee"), b(0, 2.6, -9.5, 7, 1.0, 0.5, "#1b7a43"), ...scenery(s, r).slice(-8)],
    (s, r) => [
      // === Dalam angkot RAPI (revisi kimie 2026-12-30): bangku panjang
      // belakang menghadap kamera, penumpang duduk sebangku berjarak tetap,
      // lorong bersih, pintu geser kanan terbuka + anak tangga turun. ===
      b(0, -0.12, 0, 40, 0.2, 30, "#3a3d44"),
      b(0, 0.01, -0.7, 8.6, 0.05, 5.8, "#4a4e57"),
      b(-0.55, 0.045, 0.35, 1.7, 0.03, 3.4, "#8c1c3a"),
      b(-0.55, 0.06, 0.35, 1.5, 0.015, 3.2, "#a52a4e"),
      // dinding belakang + jendela rapi sejajar di atas bangku
      b(0, 2.0, -3.3, 8.8, 4.0, 0.18, "#f2a93b"),
      b(0, 3.62, -3.18, 8.8, 0.5, 0.06, "#2458c9"),
      b(0, 1.32, -3.2, 8.8, 0.14, 0.05, "#2458c9"),
      ...[-2.55, -0.85, 0.85].flatMap((x) => [b(x, 2.62, -3.18, 1.5, 1.0, 0.05, "#2c313c"), b(x, 2.62, -3.14, 1.38, 0.88, 0.03, "#bfe6f5", undefined, true), b(x, 2.62, -3.11, 0.05, 0.88, 0.02, "#2c313c")]),
      // papan trayek di atas jendela
      b(-0.85, 3.62, -3.12, 3.4, 0.4, 0.04, "#fff6d8"),
      b(-3.7, 1.9, -3.16, 0.7, 0.5, 0.04, "#e8413c"), b(-3.7, 1.96, -3.13, 0.48, 0.09, 0.02, "#ffffff"),
      // bangku panjang vinyl: dudukan + sandaran + sekat kursi rapi
      b(-0.55, 0.185, -1.89, 4.5, 0.16, 0.6, "#7a1f3d"),
      b(-0.55, 0.275, -1.89, 4.54, 0.03, 0.64, "#a52a4e"),
      b(-0.55, 0.72, -2.24, 4.5, 0.92, 0.16, "#7a1f3d"),
      b(-0.55, 1.14, -2.24, 4.54, 0.1, 0.18, "#a52a4e"),
      ...[-2.05, -1.05, -0.05, 0.95].map((x) => b(x, 0.295, -1.89, 0.045, 0.02, 0.58, "#5e142c")),
      ...[-2.05, -1.05, -0.05, 0.95].map((x) => b(x, 0.72, -2.15, 0.045, 0.86, 0.02, "#5e142c")),
      ...[-2.5, -0.55, 1.4].map((x) => b(x, 0.07, -1.78, 0.16, 0.14, 0.7, "#2c313c")),
      // bangku samping kiri pendek + partisi sopir
      b(-3.55, 0.185, -0.7, 0.8, 0.16, 1.9, "#7a1f3d"), b(-3.55, 0.275, -0.7, 0.84, 0.03, 1.94, "#a52a4e"),
      b(-3.98, 0.72, -0.7, 0.14, 0.92, 1.9, "#7a1f3d"),
      b(-3.55, 0.07, -0.7, 0.6, 0.14, 0.16, "#2c313c"),
      // pintu geser kanan TERBUKA: lubang gelap, daun pintu tergeser,
      // pegangan tangan dua sisi, anak tangga turun rapi
      b(2.85, 1.72, -3.16, 1.5, 3.1, 0.06, "#1c2431"),
      b(2.85, 2.62, -3.13, 1.3, 0.95, 0.03, "#9fd4ee", undefined, true),
      b(2.08, 1.72, -3.08, 0.1, 3.2, 0.1, "#2458c9"), b(3.62, 1.72, -3.08, 0.1, 3.2, 0.1, "#2458c9"),
      b(2.85, 3.32, -3.08, 1.64, 0.12, 0.1, "#2458c9"),
      b(3.95, 1.72, -3.0, 0.55, 3.1, 0.08, "#2458c9"),
      b(3.95, 2.62, -2.95, 0.42, 0.95, 0.03, "#bfe6f5", undefined, true),
      cy(2.2, 1.55, -2.85, 0.04, 2.9, "#c9ced8"), cy(3.5, 1.55, -2.85, 0.04, 2.9, "#c9ced8"),
      b(2.85, 0.42, -2.72, 1.35, 0.1, 0.55, "#8d9096"),
      b(2.85, 0.2, -2.25, 1.35, 0.1, 0.5, "#6e7278"),
      b(2.85, 0.05, -1.82, 1.35, 0.06, 0.45, "#555a63"),
      // tiang + gantungan tangan sejajar rapi + plafon + lampu kabin
      cy(-2.35, 1.9, -0.55, 0.045, 3.8, "#c9ced8"), cy(1.75, 1.9, -0.55, 0.045, 3.8, "#c9ced8"),
      cy(-0.3, 3.55, -0.55, 0.04, 7.6, "#c9ced8", [0, 0, Math.PI/2]),
      ...[-2.6, -1.55, -0.55, 0.45, 1.45].flatMap((x) => [b(x, 3.36, -0.55, 0.05, 0.34, 0.05, "#2c313c"), tr(x, 3.13, -0.55, 0.16, "#e8413c")]),
      b(0, 3.92, -0.9, 8.8, 0.16, 5.6, "#e8e2d2"),
      b(-0.55, 3.82, -1.4, 2.2, 0.06, 0.5, "#fff0c8", undefined, true),
        ]),
  P("busmu", "Bus Merah Manchester", "🚌", "MANCHESTER", "Dalam Bus Merah",
    () => busMuExt(), () => busMuInt()),
];

export const PLACE_INDEX: Record<string, number> = Object.fromEntries(PLACES.map((p, i) => [p.id, i]));
export const LATAR_TOTAL = PLACES.length * STYLES.length * TIMES.length;

export function latarById(id: number) {
  const i = ((Math.floor(id) % LATAR_TOTAL) + LATAR_TOTAL) % LATAR_TOTAL;
  const place = i % PLACES.length;
  const style = Math.floor(i / PLACES.length) % STYLES.length;
  const time = Math.floor(i / (PLACES.length * STYLES.length));
  return { id: i, place, style, time, name: `${PLACES[place].name} ${STYLES[style].name} — ${TIMES[time].name}` };
}
export const latarId = (place: number, style: number, time: number) => place + style * PLACES.length + time * PLACES.length * STYLES.length;

export function buildSet(place: number, style: number, interior: boolean): Prim[] {
  const p = PLACES[place];
  const r = rng(place * 977 + style * 131 + (interior ? 7 : 1));
  return (interior ? p.int : p.ext)(STYLES[style], r);
}
