import type { HatType, Outfit } from "@/lib/characters";
import { b, cn, cy, sp, tr, type Prim } from "@/lib/prims";

const GOLD = "#e3b341";
const DARK = "#17171c";

/** Topi (koordinat relatif pusat kepala, radius kepala ±0.4). */
export function hatPrims(hat: HatType | undefined, color = DARK): Prim[] {
  switch (hat) {
    case "police":
      return [cy(0, 0.37, 0, 0.62, 0.14, color), cy(0, 0.47, 0, 0.72, 0.09, color), b(0, 0.32, 0.34, 0.46, 0.04, 0.2, DARK), sp(0, 0.42, 0.33, 0.11, GOLD, 0.11, 0.06)];
    case "pilot":
      return [cy(0, 0.37, 0, 0.62, 0.13, "#f4f4ef"), cy(0, 0.46, 0, 0.72, 0.08, color), b(0, 0.32, 0.34, 0.46, 0.04, 0.2, DARK), b(0, 0.4, 0.33, 0.24, 0.06, 0.03, GOLD)];
    case "chef":
      return [cy(0, 0.45, 0, 0.55, 0.22, color), sp(0, 0.66, 0, 0.66, color, 0.36, 0.66), sp(-0.18, 0.64, 0.05, 0.32, color), sp(0.18, 0.64, -0.02, 0.32, color)];
    case "helmet":
      return [sp(0, 0.27, 0, 0.88, color, 0.52, 0.88), cy(0, 0.25, 0.04, 0.97, 0.045, color), b(0, 0.52, 0, 0.1, 0.07, 0.55, color)];
    case "fire":
      return [sp(0, 0.29, 0, 0.9, color, 0.6, 0.9), cy(0, 0.25, -0.04, 1.02, 0.05, color), b(0, 0.6, 0, 0.09, 0.1, 0.6, GOLD), b(0, 0.39, 0.42, 0.18, 0.2, 0.05, GOLD)];
    case "nurse":
      return [b(0, 0.43, 0.1, 0.42, 0.18, 0.2, color), b(0, 0.44, 0.205, 0.12, 0.04, 0.01, "#e8413c"), b(0, 0.44, 0.205, 0.04, 0.12, 0.01, "#e8413c")];
    case "cap":
      return [sp(0, 0.31, -0.02, 0.8, color, 0.42, 0.8), b(0, 0.3, 0.44, 0.4, 0.035, 0.26, color), sp(0, 0.52, -0.02, 0.07, color)];
    case "crown":
      return [cy(0, 0.43, 0, 0.44, 0.12, GOLD), ...[0, 1, 2, 3, 4, 5].map((i) => cn(Math.sin(i * 1.047) * 0.2, 0.55, Math.cos(i * 1.047) * 0.2, 0.1, 0.14, GOLD))];
    case "grad":
      return [cy(0, 0.39, 0, 0.55, 0.14, DARK), b(0, 0.48, 0, 0.75, 0.04, 0.75, DARK, [0, 0.78, 0]), b(0.3, 0.38, 0.2, 0.025, 0.2, 0.025, GOLD)];
    case "beret":
      return [sp(0.06, 0.39, -0.02, 0.76, color, 0.24, 0.72), sp(0.06, 0.52, -0.02, 0.07, color)];
    case "caping":
      return [cn(0, 0.47, 0, 1.3, 0.38, color), sp(0, 0.66, 0, 0.08, "#8a5a35")];
    case "peci":
      return [cy(0, 0.41, -0.02, 0.56, 0.2, color), sp(0, 0.5, -0.02, 0.54, color, 0.08, 0.54)];
    case "headset":
      return [tr(0, 0.06, -0.02, 0.94, color), sp(-0.43, 0, 0, 0.16, color, 0.24, 0.2), sp(0.43, 0, 0, 0.16, color, 0.24, 0.2), b(0.28, -0.17, 0.33, 0.03, 0.03, 0.22, color, [0, -0.7, 0])];
    case "cowboy":
      return [cy(0, 0.33, 0, 1.12, 0.04, color), cy(0, 0.47, 0, 0.55, 0.25, color), cy(0, 0.39, 0, 0.57, 0.06, DARK)];
    case "tophat":
      return [cy(0, 0.36, 0, 0.8, 0.04, color), cy(0, 0.6, 0, 0.5, 0.46, color), cy(0, 0.43, 0, 0.52, 0.08, "#c8362e")];
    case "wig":
      return [sp(0, 0.34, -0.03, 0.88, color, 0.34, 0.86), ...[-1, 1].flatMap((d) => [0, 1, 2].map((i) => sp(d * 0.41, 0.06 - i * 0.14, -0.03, 0.2, color, 0.16, 0.22)))];
    case "mask":
      return [b(0, -0.17, 0.375, 0.34, 0.17, 0.07, color), b(0, -0.14, 0.2, 0.82, 0.025, 0.025, color)];
    case "goggles":
      return [b(0, 0.25, 0.34, 0.62, 0.05, 0.05, DARK, [-0.4, 0, 0]), tr(-0.13, 0.26, 0.38, 0.2, color, [-0.45, 0, 0]), tr(0.13, 0.26, 0.38, 0.2, color, [-0.45, 0, 0])];
    case "astro":
      return [tr(0, 0.02, 0.2, 1.08, color), tr(0, -0.38, 0, 0.8, color, [Math.PI / 2, 0, 0]), sp(0, 0.3, -0.12, 0.96, color, 0.7, 0.8), sp(-0.47, 0, 0, 0.2, "#e8413c"), sp(0.47, 0, 0, 0.2, "#e8413c")];
    default:
      return [];
  }
}

/** Aksesori badan (koordinat relatif badan; dada di y≈0.85, depan z≈0.2). */
export function accPrims(o: Outfit): Prim[] {
  const out: Prim[] = [];
  const acc = o.acc ?? [];
  const has = (a: string) => acc.includes(a);
  if (has("coat")) out.push(cy(0, 0.62, -0.005, 0.54, 0.34, o.top), b(0, 0.76, 0.232, 0.025, 0.55, 0.01, "#9aa0ab"), b(-0.09, 0.93, 0.22, 0.07, 0.2, 0.02, o.top, [0, 0, 0.45]), b(0.09, 0.93, 0.22, 0.07, 0.2, 0.02, o.top, [0, 0, -0.45]), sp(0.02, 0.68, 0.245, 0.035, DARK));
  if (has("vest")) out.push(b(-0.13, 0.82, 0.19, 0.17, 0.4, 0.05, "#d6f23a"), b(0.13, 0.82, 0.19, 0.17, 0.4, 0.05, "#d6f23a"), b(0, 0.73, 0.222, 0.44, 0.05, 0.01, "#e4e8ee"));
  if (has("apron")) out.push(b(0, 0.68, 0.235, 0.36, 0.48, 0.03, o.top === "#f4f4ef" || o.top === "#ffffff" ? "#2a9d8f" : "#f2efe6"), b(0, 0.66, 0.255, 0.2, 0.1, 0.01, "#c9a56a"), b(0, 0.96, 0.21, 0.03, 0.14, 0.02, "#f2efe6"));
  if (has("tie")) out.push(b(0, 0.88, 0.245, 0.06, 0.26, 0.02, "#c8202a"), b(0, 1.0, 0.235, 0.08, 0.05, 0.03, "#c8202a"));
  if (has("stethoscope")) out.push(tr(0, 0.96, 0.18, 0.28, "#333a48", [-0.3, 0, 0]), b(0.09, 0.79, 0.245, 0.02, 0.18, 0.02, "#333a48"), sp(0.09, 0.69, 0.255, 0.07, "#c8ced8", 0.07, 0.03));
  if (has("badge")) out.push(sp(-0.11, 0.9, 0.235, 0.075, GOLD, 0.085, 0.03), b(0.11, 0.9, 0.228, 0.12, 0.045, 0.02, "#f4f4ef"));
  if (has("epaulettes")) out.push(b(-0.22, 1.02, 0, 0.14, 0.04, 0.2, GOLD), b(0.22, 1.02, 0, 0.14, 0.04, 0.2, GOLD));
  if (has("belt")) out.push(cy(0, 0.6, 0, 0.49, 0.07, "#201a14"), b(0, 0.6, 0.225, 0.11, 0.075, 0.04, GOLD));
  if (has("backpack")) out.push(b(0, 0.83, -0.29, 0.38, 0.42, 0.2, "#c23b3b"), b(0, 0.73, -0.41, 0.26, 0.17, 0.05, "#e8664f"), b(-0.15, 0.9, 0.19, 0.045, 0.3, 0.03, DARK), b(0.15, 0.9, 0.19, 0.045, 0.3, 0.03, DARK));
  if (has("sash")) out.push(b(0, 0.82, 0.235, 0.08, 0.62, 0.02, GOLD, [0, 0, 0.62]));
  if (has("cape")) out.push(b(0, 0.66, -0.27, 0.6, 0.85, 0.04, "#8c1c3a", [0.14, 0, 0]), b(0, 1.05, -0.19, 0.46, 0.08, 0.1, "#8c1c3a"));
  return out;
}
