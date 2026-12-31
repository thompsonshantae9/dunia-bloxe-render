"use client";
// === Transportasi bisa dinaiki, posisi terhitung (kimie 2026-12-30) ===
// Akar bug tembus: dudukan digambar lebih tinggi dari jangkauan kaki chibi.
// Proporsi Actor duduk (sit=1): sol sepatu = rootY+0,12; pinggul = rootY+0,46;
// bawah paha = rootY+0,36; puncak kepala = rootY+1,66; punggung = z-0,20;
// lutut = z+0,29. Maka seat anchor WAJIB: rootY = lantai-0,12,
// permukaan dudukan = lantai+0,23 (kontak bawah paha), sandaran depan di
// z-0,21, plafon >= lantai+1,78. Semua kendaraan di bawah memakai rumus ini,
// bukan angka kira-kira per adegan.
import { useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import type { CharState, Mood, V3 } from "@/film-asli/store";
import { casualOutfit, randomLook, type Look } from "@/lib/characters";
import { b, cy, sp, tr, type Prim } from "@/lib/prims";
import { rng } from "@/lib/rng";
import { Actor } from "./Actor";
import { Prims } from "./Prims";

export interface SeatAnchor { x: number; floorY: number; z: number; ry?: number }
export const SEAT_TOP = 0.23; // di atas lantai kaki
export const HEAD_CLEAR = 1.78; // plafon minimum di atas lantai kaki

export function seatedState(a: SeatAnchor, mood: Mood = "neutral", arms: "lap" | "wheel" | "stick" = "lap"): CharState {
  const arm: Record<string, [V3, V3]> = {
    lap: [[0.55, -0.3, 1.1], [0.55, 0.3, 1.1]],
    wheel: [[1.05, -0.38, 0.35], [1.05, 0.38, 0.35]],
    stick: [[0.85, -0.15, 0.7], [0.95, 0.1, 0.55]],
  };
  return {
    p: [a.x, a.floorY - 0.12, a.z], ry: a.ry ?? 0, sit: 1, mood, bounce: 0,
    armL: arm[arms][0], armR: arm[arms][1], shadowY: a.floorY,
    legSpread: 0.06,
  };
}

/** Kursi kendaraan: dudukan tepat SEAT_TOP, sandaran di belakang punggung. */
function seatPrims(x: number, floorY: number, z: number, color: string, w = 0.72, arms: "both" | "L" | "R" | "none" = "both"): Prim[] {
  const top = floorY + SEAT_TOP;
  const out: Prim[] = [
    b(x, top - 0.07, z + 0.03, w, 0.14, 0.56, color), // dudukan
    // sandaran muka z-0,405: belakang kepala chibi z-0,384, rok z-0,31;
    // sandaran lama z-0,205 menembus kepala 0,18
    b(x, top + 0.42, z - 0.47, w, 0.98, 0.13, color),
    b(x, top + 0.98, z - 0.47, w * 0.62, 0.22, 0.12, color), // headrest
    b(x - w / 2 + 0.05, floorY + 0.08, z + 0.18, 0.09, 0.16, 0.09, "#2c313c"),
    b(x + w / 2 - 0.05, floorY + 0.08, z + 0.18, 0.09, 0.16, 0.09, "#2c313c"),
  ];
  // armrest bersama antar kursi tetangga, tidak saling menembus
  if (arms === "both" || arms === "L") out.push(b(x - w / 2 - 0.04, top + 0.22, z + 0.05, 0.07, 0.07, 0.5, "#3a3f4b"));
  if (arms === "both" || arms === "R") out.push(b(x + w / 2 + 0.04, top + 0.22, z + 0.05, 0.07, 0.07, 0.5, "#3a3f4b"));
  return out;
}

const lookAt = (seed: number, uniform?: Look["outfit"]): Look => {
  const r = rng(seed);
  return randomLook(r, uniform ?? casualOutfit(r));
};
function Passenger({ seed, state, uniform }: { seed: number; state: CharState; uniform?: Look["outfit"] }) {
  const look = useMemo(() => lookAt(seed, uniform), [seed, uniform]);
  // snap hanya frame pertama lalu waktu maju: spring settle ke pose
  // lap/setir/grip stang (snap terus = lengan reset istirahat tiap frame)
  const frame = useMemo(() => {
    let n = 0;
    return () => ({ s: state, t: seed * 0.37 + n++ * 0.05, talking: false, snap: n === 1 });
  }, [seed, state]);
  return <Actor look={look} seed={seed} frame={frame} />;
}
const moods: Mood[] = ["neutral", "smile", "soft", "neutral", "grin"];
const glass = (x: number, y: number, z: number, w: number, h: number, d: number, r?: [number, number, number]) => (
  <mesh position={[x, y, z]} rotation={r ?? [0, 0, 0]}>
    <boxGeometry args={[w, h, d]} />
    <meshBasicMaterial color="#9fd4ee" transparent opacity={0.32} depthWrite={false} />
  </mesh>
);
const wheel = (x: number, y: number, z: number, r: number): Prim[] => [
  cy(x, y, z, r * 2, 0.24, "#17171c", [0, 0, Math.PI / 2]),
  cy(x, y, z, r * 1.05, 0.26, "#c9ced8", [0, 0, Math.PI / 2]),
  cy(x, y, z, r * 0.42, 0.28, "#3a3f4b", [0, 0, Math.PI / 2]),
];

/* ================= BUS: kursi 2x2, 30 penumpang + sopir ================= */
export const BUS_ROWS = 8;
export const BUS_SEAT_X = [-1.72, -0.76, 0.76, 1.72]; // 2 | lorong | 2, jarak 0,96 kepala tidak bersentuhan
export const busSeatZ = (row: number) => 2.45 - row * 1.08;
export const BUS_PASSENGERS = 30;

function BusInterior() {
  const prims: Prim[] = [
    b(0, -0.06, -1.2, 4.7, 0.12, 10.6, "#3a3f4b"), // lantai
    b(0, 0.012, -1.2, 0.88, 0.025, 9.6, "#8c1c3a"), // karpet lorong
    b(-2.32, 0.95, -1.2, 0.12, 1.9, 10.6, "#f4f1ea"), // kanan cutaway
    b(-1.2, 1.96, -1.2, 2.4, 0.12, 10.6, "#e8e2d2"), // plafon (clear 1,90 > 1,78)
    b(0, 0.95, -6.45, 4.7, 1.9, 0.12, "#e8e2d2"), // dinding belakang
    b(0, 1.82, -1.2, 0.5, 0.05, 9.4, "#fff0c8", undefined, true), // lampu kabin
    cy(0, 1.68, -1.2, 0.05, 9.4, "#c9ced8", [Math.PI / 2, 0, 0]), // pegangan lorong
    // dashboard + setir sopir kanan + kaca depan besar dua panel
    b(0, 0.78, 4.15, 4.6, 0.55, 0.5, "#2c313c"), b(0, 1.08, 4.1, 4.6, 0.08, 0.6, "#3a3f4b"),
    tr(1.25, 0.92, 3.72, 0.62, "#17171c", [1.15, 0, 0]),
    cy(1.25, 0.78, 3.88, 0.07, 0.4, "#3a3f4b", [Math.PI / 2.6, 0, 0]),
    b(0, 1.98, 4.38, 4.76, 0.22, 0.14, "#1b7a43"),
    b(-2.32, 1.0, 4.38, 0.14, 2.0, 0.14, "#1b7a43"), b(2.32, 1.0, 4.38, 0.14, 2.0, 0.14, "#1b7a43"),
    b(0, 1.45, 4.38, 0.09, 1.05, 0.09, "#1b7a43"),
    // pintu depan kiri terbuka + tangga turun 3 anak tangga
    b(-2.2, 0.95, 3.35, 0.08, 1.9, 0.95, "#14532d"),
    b(-2.45, -0.28, 3.35, 0.55, 0.09, 0.95, "#8d9096"),
    b(-2.75, -0.56, 3.35, 0.55, 0.09, 0.95, "#6e7278"),
    cy(-2.05, 0.95, 2.82, 0.045, 1.9, "#c9ced8"),
  ];
  for (let row = 0; row < BUS_ROWS; row++) {
    const z = busSeatZ(row);
    BUS_SEAT_X.forEach((x, xi) => prims.push(...seatPrims(x, 0, z, row % 2 ? "#2458c9" : "#1b4fa0", 0.72, xi % 2 === 0 ? "L" : "R")));
    // jendela samping tiap baris, sejajar kepala penumpang
    prims.push(b(-2.29, 1.28, z, 0.05, 0.78, 0.92, "#2c313c"));
  }
  prims.push(...seatPrims(1.25, 0, 3.3, "#3a3f4b", 0.78)); // kursi sopir
  const pax: React.ReactNode[] = [];
  let n = 0;
  for (let row = 0; row < BUS_ROWS && n < BUS_PASSENGERS; row++)
    for (const x of BUS_SEAT_X) {
      if (n >= BUS_PASSENGERS) break;
      pax.push(<Passenger key={n} seed={100 + n * 7} state={seatedState({ x, floorY: 0, z: busSeatZ(row) }, moods[n % moods.length])} />);
      n++;
    }
  return (
    <group>
      <Prims list={prims} />
      {glass(-1.16, 1.45, 4.38, 2.25, 1.02, 0.04)}{glass(1.16, 1.45, 4.38, 2.25, 1.02, 0.04)}
      {Array.from({ length: BUS_ROWS }, (_, row) => (
        <group key={row}>{glass(-2.26, 1.28, busSeatZ(row), 0.03, 0.68, 0.82)}</group>
      ))}
      {pax}
      <Passenger seed={999} state={seatedState({ x: 1.25, floorY: 0, z: 3.3 }, "smile", "wheel")}
        uniform={{ top: "#1b7a43", bottom: "#25304d", shoe: "#17171c", sleeves: true, hat: "cap", hatColor: "#14532d" }} />
    </group>
  );
}

function BusExterior() {
  const prims: Prim[] = [
    b(0, 1.55, 0, 4.3, 2.15, 11.4, "#1b7a43"), // badan
    b(0, 0.62, 0, 4.34, 0.5, 11.44, "#14532d"),
    b(0, 2.72, 0, 4.36, 0.22, 11.5, "#f4f1ea"), // atap
    b(0, 1.15, 0, 4.34, 0.34, 11.44, "#f2a93b"), // strip
    b(0, 2.32, 5.72, 3.4, 0.42, 0.06, "#fff6d8"), // papan trayek
    b(0, 0.78, 5.74, 3.9, 0.55, 0.08, "#2c313c"), // grille
    sp(-1.55, 0.95, 5.78, 0.42, "#fff0c8", 0.42, 0.12, true), sp(1.55, 0.95, 5.78, 0.42, "#fff0c8", 0.42, 0.12, true),
    b(-2.5, 2.25, 5.55, 0.1, 0.62, 0.34, "#17171c"), b(2.5, 2.25, 5.55, 0.1, 0.62, 0.34, "#17171c"), // spion
    cy(-2.32, 2.45, 5.55, 0.05, 0.5, "#17171c", [0, 0, Math.PI / 2]), cy(2.32, 2.45, 5.55, 0.05, 0.5, "#17171c", [0, 0, Math.PI / 2]),
    b(-2.17, 1.35, 4.55, 0.05, 1.75, 1.0, "#14532d"), // pintu depan kiri
    b(-2.2, 1.85, 4.55, 0.04, 0.7, 0.84, "#2c313c"),
    ...wheel(-2.05, 0.55, 3.9, 0.55), ...wheel(2.05, 0.55, 3.9, 0.55),
    ...wheel(-2.05, 0.55, -3.9, 0.55), ...wheel(2.05, 0.55, -3.9, 0.55),
  ];
  for (let i = 0; i < 8; i++) {
    const z = 3.4 - i * 1.08;
    prims.push(b(-2.17, 2.05, z, 0.05, 0.82, 0.94, "#2c313c"), b(2.17, 2.05, z, 0.05, 0.82, 0.94, "#2c313c"));
  }
  return (
    <group>
      <Prims list={prims} />
      {glass(-1.04, 1.82, 5.72, 2.0, 1.0, 0.05)}{glass(1.04, 1.82, 5.72, 2.0, 1.0, 0.05)}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i}>{glass(-2.19, 2.05, 3.4 - i * 1.08, 0.03, 0.72, 0.84)}{glass(2.19, 2.05, 3.4 - i * 1.08, 0.03, 0.72, 0.84)}</group>
      ))}
    </group>
  );
}

/* ================= MOBIL ================= */
function MobilInterior() {
  const prims: Prim[] = [
    b(0, -0.05, 0, 2.6, 0.1, 4.6, "#3a3f4b"),
    b(0, 0.72, 1.95, 2.55, 0.5, 0.55, "#2c313c"), b(0, 1.0, 1.9, 2.55, 0.08, 0.65, "#3a3f4b"), // dashboard
    tr(0.72, 0.88, 1.55, 0.58, "#17171c", [1.15, 0, 0]),
    cy(0.72, 0.74, 1.72, 0.06, 0.38, "#3a3f4b", [Math.PI / 2.6, 0, 0]),
    b(0, 0.45, 0.85, 0.5, 0.55, 1.1, "#2c313c"), // konsol tengah
    cy(0, 0.78, 0.95, 0.05, 0.3, "#17171c"), sp(0, 0.95, 0.95, 0.11, "#e8413c"),
    b(-1.28, 0.55, 0, 0.1, 1.1, 4.6, "#c8202a"), // kanan cutaway
    b(-0.65, 1.92, -0.9, 1.35, 0.12, 2.6, "#a31b24"), // atap cutaway
    b(-1.28, 1.45, -2.15, 0.1, 0.95, 0.14, "#a31b24"), b(1.28, 1.45, -2.15, 0.1, 0.95, 0.14, "#a31b24"),
    b(0, 0.95, -2.28, 2.6, 1.9, 0.12, "#a31b24"),
    ...seatPrims(0.68, 0, 0.55, "#5e142c", 0.78, "R"), ...seatPrims(-0.68, 0, 0.55, "#5e142c", 0.78, "L"),
    ...seatPrims(0.68, 0, -1.05, "#7a1f3d", 0.78, "R"), ...seatPrims(-0.68, 0, -1.05, "#7a1f3d", 0.78, "L"),
  ];
  return (
    <group>
      <Prims list={prims} />
      {glass(0, 1.5, 2.18, 2.45, 0.95, 0.04, [-0.32, 0, 0])}
      {glass(-1.3, 1.45, -0.4, 0.03, 0.8, 3.2)}
      <Passenger seed={201} state={seatedState({ x: 0.68, floorY: 0, z: 0.55 }, "smile", "wheel")} />
      <Passenger seed={208} state={seatedState({ x: -0.68, floorY: 0, z: 0.55 }, "soft")} />
      <Passenger seed={215} state={seatedState({ x: 0.68, floorY: 0, z: -1.05 }, "grin")} />
      <Passenger seed={222} state={seatedState({ x: -0.68, floorY: 0, z: -1.05 }, "neutral")} />
    </group>
  );
}
function MobilExterior() {
  const prims: Prim[] = [
    b(0, 0.78, 0, 2.55, 0.85, 5.3, "#c8202a"),
    b(0, 1.48, -0.25, 2.35, 0.72, 3.1, "#a31b24"),
    b(0, 1.9, -0.25, 2.4, 0.12, 3.2, "#8c1620"),
    b(0, 0.62, 2.68, 2.2, 0.4, 0.08, "#2c313c"),
    sp(-0.85, 0.92, 2.68, 0.4, "#fff0c8", 0.3, 0.1, true), sp(0.85, 0.92, 2.68, 0.4, "#fff0c8", 0.3, 0.1, true),
    b(-1.42, 1.35, 1.15, 0.3, 0.22, 0.1, "#17171c"), b(1.42, 1.35, 1.15, 0.3, 0.22, 0.1, "#17171c"),
    b(-1.29, 1.0, 0.55, 0.04, 0.07, 0.4, "#f4f1ea"), b(1.29, 1.0, 0.55, 0.04, 0.07, 0.4, "#f4f1ea"),
    b(-1.29, 1.0, -1.05, 0.04, 0.07, 0.4, "#f4f1ea"), b(1.29, 1.0, -1.05, 0.04, 0.07, 0.4, "#f4f1ea"),
    ...wheel(-1.18, 0.44, 1.75, 0.44), ...wheel(1.18, 0.44, 1.75, 0.44),
    ...wheel(-1.18, 0.44, -1.75, 0.44), ...wheel(1.18, 0.44, -1.75, 0.44),
  ];
  return (
    <group>
      <Prims list={prims} />
      {glass(0, 1.5, 1.42, 2.2, 0.68, 0.05, [-0.35, 0, 0])}
      {glass(-1.19, 1.5, -0.25, 0.03, 0.6, 2.9)}{glass(1.19, 1.5, -0.25, 0.03, 0.6, 2.9)}
      {glass(0, 1.5, -1.85, 2.1, 0.6, 0.05, [0.3, 0, 0])}
    </group>
  );
}

/* ================= MOTOR: tangan stang, kaki pijakan ================= */
// Jok 0,84; pinggul 0,94; lutut (z+0,26,y0,82); pergelangan (z+0,07,y0,60);
// pijakan atas 0,55 di x+-0,34; grip stang x+-0,44,y1,18,z+0,52 dari pinggul.
function motorState(z: number, seatTop: number, mood: Mood, arms: [V3, V3]): CharState {
  return {
    p: [0, seatTop - 0.36, z], ry: 0, sit: 1, mood, bounce: 0,
    hipPitch: 1.15, kneeBend: 1.85, legSpread: 0.38,
    armL: arms[0], armR: arms[1], shadowY: 0.02,
  };
}
function Motor() {
  const prims: Prim[] = [
    ...wheel(0, 0.42, 1.08, 0.42), ...wheel(0, 0.42, -0.98, 0.42),
    cy(-0.09, 0.78, 0.82, 0.055, 0.95, "#c9ced8", [0.5, 0, 0]), cy(0.09, 0.78, 0.82, 0.055, 0.95, "#c9ced8", [0.5, 0, 0]), // fork
    b(0, 0.62, 0.28, 0.2, 0.32, 0.85, "#2458c9"), // tangki ramping di bawah garis paha
    sp(0, 0.72, 0.45, 0.26, "#2f6fe0", 0.24, 0.62),
    b(0, 0.775, 0.02, 0.4, 0.13, 0.95, "#17171c"), // jok pengendara atas 0,84
    b(0, 0.875, -0.85, 0.38, 0.13, 0.72, "#17171c"), // jok boncengan bertingkat atas 0,94
    b(0, 0.5, -0.05, 0.46, 0.5, 0.9, "#3a3f4b"), // mesin
    cy(0.3, 0.38, -0.55, 0.11, 1.0, "#c9ced8", [Math.PI / 2, 0, 0]), // knalpot
    cy(0, 1.18, 0.52, 0.05, 0.95, "#17171c", [0, 0, Math.PI / 2]), // stang
    cy(-0.44, 1.18, 0.52, 0.075, 0.22, "#2c313c", [0, 0, Math.PI / 2]),
    cy(0.44, 1.18, 0.52, 0.075, 0.22, "#2c313c", [0, 0, Math.PI / 2]), // grip
    cy(-0.4, 1.38, 0.5, 0.03, 0.34, "#17171c"), cy(0.4, 1.38, 0.5, 0.03, 0.34, "#17171c"),
    sp(-0.4, 1.58, 0.5, 0.2, "#bfe6f5", 0.26, 0.05), sp(0.4, 1.58, 0.5, 0.2, "#bfe6f5", 0.26, 0.05), // spion
    sp(0, 0.98, 0.78, 0.34, "#fff0c8", 0.34, 0.16, true), // lampu depan
    b(0, 0.72, -1.32, 0.34, 0.3, 0.08, "#e8413c", undefined, true),
    b(-0.34, 0.47, 0.07, 0.22, 0.06, 0.34, "#17171c"), b(0.34, 0.47, 0.07, 0.22, 0.06, 0.34, "#17171c"), // pijakan atas 0,50 = sol
    b(-0.34, 0.58, -0.78, 0.2, 0.06, 0.3, "#17171c"), b(0.34, 0.58, -0.78, 0.2, 0.06, 0.3, "#17171c"), // atas 0,61 = sol boncengan
    cy(0, 0.45, -0.98, 0.06, 0.5, "#3a3f4b", [0, 0, Math.PI / 2]),
  ];
  return (
    <group>
      <Prims list={prims} />
      {glass(0, 1.28, 0.66, 0.62, 0.55, 0.03, [-0.35, 0, 0])}
      <Passenger seed={301} state={motorState(0, 0.84, "smile", [[1.0, -0.25, 0.45], [1.0, 0.25, 0.45]])}
        uniform={{ top: "#2458c9", bottom: "#25304d", shoe: "#17171c", sleeves: true, hat: "helmet", hatColor: "#e8413c" }} />
      <Passenger seed={308} state={motorState(-0.85, 0.94, "soft", [[0.9, -0.42, 0.95], [0.9, 0.42, 0.95]])}
        uniform={{ top: "#ff7ba9", bottom: "#8c1c5a", shoe: "#5a1038", sleeves: true, hat: "helmet", hatColor: "#f2a93b" }} />
    </group>
  );
}

/* ================= PESAWAT ================= */
function PesawatInterior() {
  const xs = [-2.28, -1.5, -0.72, 0.72, 1.5, 2.28]; // 3 | lorong | 3
  const prims: Prim[] = [
    b(0, -0.06, -0.6, 5.7, 0.12, 7.6, "#3a3f4b"),
    b(0, 0.012, -0.6, 0.8, 0.025, 7.2, "#1b2f66"),
    b(-2.82, 1.0, -0.6, 0.12, 2.0, 7.6, "#eef2f7"), // kanan cutaway
    b(-1.45, 2.18, -0.6, 2.9, 0.12, 7.6, "#e8e2d2"),
    b(-1.85, 1.99, -0.6, 1.9, 0.42, 7.2, "#d9e2ee"), // bagasi atas kiri, bawah 1,78 di atas kepala
    b(0, 1.0, 3.15, 5.7, 2.0, 0.14, "#d9e2ee"), // sekat kokpit
    b(0, 0.95, 3.24, 0.85, 1.9, 0.06, "#8aa3bd"), // pintu kokpit
    sp(0.28, 0.95, 3.29, 0.09, "#e3b341"),
  ];
  const pax: React.ReactNode[] = [];
  let n = 0;
  for (let row = 0; row < 4; row++) {
    const z = 1.9 - row * 1.1;
    for (const x of xs) {
      prims.push(...seatPrims(x, 0, z, "#1b4fa0", 0.7, xs.indexOf(x) % 3 === 0 ? "L" : xs.indexOf(x) % 3 === 2 ? "R" : "none"));
      pax.push(<Passenger key={n} seed={400 + n * 6} state={seatedState({ x, floorY: 0, z }, moods[n % moods.length])} />);
      n++;
    }
    prims.push(sp(-2.79, 1.32, z, 0.42, "#2c313c", 0.52, 0.05));
  }
  return (
    <group>
      <Prims list={prims} />
      {Array.from({ length: 4 }, (_, row) => (
        <group key={row}>
          <mesh position={[-2.77, 1.32, 1.9 - row * 1.1]} scale={[0.03, 0.44, 0.34]}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#9fd4ee" /></mesh>
        </group>
      ))}
      {pax}
    </group>
  );
}
function PesawatExterior() {
  const prims: Prim[] = [
    cy(0, 2.3, 0, 3.5, 10.5, "#f4f7fb", [Math.PI / 2, 0, 0]), // badan
    sp(0, 2.3, 5.35, 3.45, "#f4f7fb", 3.45, 2.6), // hidung
    cy(0, 2.55, -5.9, 2.2, 2.6, "#eef2f7", [Math.PI / 2.25, 0, 0]), // ekor meruncing
    b(0, 1.72, 0, 3.54, 0.5, 10.4, "#2458c9"), // strip bawah
    b(0, 4.35, -6.1, 0.22, 2.3, 1.9, "#2458c9", [0.35, 0, 0]), // sirip ekor
    b(0, 3.1, -6.5, 4.6, 0.18, 1.3, "#2458c9"), // sayap ekor
    b(0, 1.85, -0.4, 12.5, 0.2, 2.0, "#d9e2ee", [0, 0, 0.06]), // sayap utama
    cy(-3.1, 1.25, 0.15, 1.15, 1.9, "#3a3f4b", [Math.PI / 2, 0, 0]),
    cy(3.1, 1.25, 0.15, 1.15, 1.9, "#3a3f4b", [Math.PI / 2, 0, 0]), // mesin
    cy(-3.1, 1.25, 1.12, 0.92, 0.08, "#17171c", [Math.PI / 2, 0, 0]),
    cy(3.1, 1.25, 1.12, 0.92, 0.08, "#17171c", [Math.PI / 2, 0, 0]),
    b(-1.78, 2.45, 4.35, 0.06, 1.65, 0.9, "#8aa3bd"), // pintu
    ...wheel(0, 0.34, 4.6, 0.34), ...wheel(-1.15, 0.42, -0.7, 0.42), ...wheel(1.15, 0.42, -0.7, 0.42),
    cy(0, 0.72, 4.6, 0.09, 0.75, "#8d9096"), cy(-1.15, 0.85, -0.7, 0.09, 0.9, "#8d9096"), cy(1.15, 0.85, -0.7, 0.09, 0.9, "#8d9096"),
  ];
  for (let i = 0; i < 10; i++) {
    const z = 3.6 - i * 0.82;
    prims.push(sp(-1.76, 2.72, z, 0.3, "#2c313c", 0.38, 0.34), sp(1.76, 2.72, z, 0.3, "#2c313c", 0.38, 0.34));
  }
  return (
    <group>
      <Prims list={prims} />
      {glass(-0.72, 3.05, 6.28, 1.25, 0.62, 0.06, [-0.3, 0.35, 0])}
      {glass(0.72, 3.05, 6.28, 1.25, 0.62, 0.06, [-0.3, -0.35, 0])}
    </group>
  );
}

/* ================= HELIKOPTER ================= */
function HeliInterior() {
  const prims: Prim[] = [
    b(0, -0.05, 0, 2.7, 0.1, 3.4, "#3a3f4b"),
    b(0, 0.62, 1.55, 2.5, 0.75, 0.45, "#2c313c"), // panel instrumen
    ...[-0.8, -0.4, 0, 0.4, 0.8].map((x) => sp(x, 0.82, 1.8, 0.17, "#5ec1ee", 0.17, 0.04, true)),
    b(-0.7, 1.98, -0.3, 1.4, 0.12, 3.2, "#e8e2d2"),
    b(-1.36, 1.0, -0.9, 0.1, 2.0, 1.7, "#f2a93b"), // kanan cutaway
    b(0, 1.0, -1.72, 2.76, 2.0, 0.12, "#e8a13a"),
    cy(0.68, 0.32, 1.02, 0.045, 0.62, "#17171c", [0.25, 0, 0]), sp(0.68, 0.66, 1.1, 0.11, "#e8413c"), // cyclic pilot
    cy(1.24, 0.3, 0.15, 0.04, 0.7, "#17171c", [Math.PI / 2.3, 0, 0]), // collective
    ...seatPrims(0.68, 0, 0.45, "#3a3f4b", 0.78, "L"), ...seatPrims(-0.68, 0, 0.45, "#3a3f4b", 0.78, "L"),
    ...seatPrims(0.68, 0, -0.95, "#7a4a2b", 0.78, "R"), ...seatPrims(-0.68, 0, -0.95, "#7a4a2b", 0.78, "L"),
  ];
  return (
    <group>
      <Prims list={prims} />
      {glass(-0.68, 1.35, 1.72, 1.3, 1.15, 0.04, [-0.22, 0.18, 0])}
      {glass(0.68, 1.35, 1.72, 1.3, 1.15, 0.04, [-0.22, -0.18, 0])}
      {glass(-1.335, 1.35, 0.45, 0.03, 1.0, 1.5)}
      <Passenger seed={501} state={seatedState({ x: 0.68, floorY: 0, z: 0.45 }, "smile", "stick")}
        uniform={{ top: "#1b2f66", bottom: "#1b2f66", shoe: "#17171c", sleeves: true, hat: "pilot", hatColor: "#1b2f66" }} />
      <Passenger seed={508} state={seatedState({ x: -0.68, floorY: 0, z: 0.45 }, "grin")} />
      <Passenger seed={515} state={seatedState({ x: 0.68, floorY: 0, z: -0.95 }, "soft")} />
      <Passenger seed={522} state={seatedState({ x: -0.68, floorY: 0, z: -0.95 }, "neutral")} />
    </group>
  );
}
function HeliExterior() {
  const prims: Prim[] = [
    sp(0, 1.85, 0.3, 2.9, "#f2a93b", 2.15, 3.9), // kabin
    b(0, 1.05, 0.2, 2.5, 0.5, 3.4, "#d98a1f"),
    cy(0, 2.15, -3.4, 0.62, 4.6, "#e8a13a", [Math.PI / 2.08, 0, 0]), // boom ekor
    b(0, 2.75, -5.55, 0.16, 1.5, 0.85, "#2458c9", [0.3, 0, 0]),
    b(0, 2.35, -5.2, 2.3, 0.14, 0.7, "#2458c9"),
    cy(0, 3.15, 0.2, 0.34, 0.5, "#3a3f4b"), // mast rotor
    b(0, 3.45, 0.2, 8.2, 0.07, 0.42, "#2c313c", [0, 0.5, 0]), // rotor utama
    b(0, 3.45, 0.2, 0.42, 0.07, 8.2, "#2c313c", [0, 0.5, 0]),
    b(0.16, 2.75, -5.62, 0.06, 1.5, 0.24, "#2c313c"), b(0.16, 2.75, -5.62, 0.06, 0.24, 1.5, "#2c313c"), // rotor ekor
    cy(-1.05, 0.32, 0.25, 0.09, 3.6, "#3a3f4b", [Math.PI / 2, 0, 0]),
    cy(1.05, 0.32, 0.25, 0.09, 3.6, "#3a3f4b", [Math.PI / 2, 0, 0]), // skid
    cy(-0.85, 0.72, 1.15, 0.06, 0.95, "#3a3f4b", [0, 0, 0.5]), cy(0.85, 0.72, 1.15, 0.06, 0.95, "#3a3f4b", [0, 0, -0.5]),
    cy(-0.85, 0.72, -0.75, 0.06, 0.95, "#3a3f4b", [0, 0, 0.5]), cy(0.85, 0.72, -0.75, 0.06, 0.95, "#3a3f4b", [0, 0, -0.5]),
    b(-1.47, 1.8, -0.55, 0.05, 1.45, 1.25, "#d98a1f"), b(1.47, 1.8, -0.55, 0.05, 1.45, 1.25, "#d98a1f"), // pintu
    cy(0.75, 2.75, -0.9, 0.3, 0.8, "#3a3f4b", [Math.PI / 2, 0, 0]), // exhaust
  ];
  return (
    <group>
      <Prims list={prims} />
      {glass(-0.7, 2.15, 1.95, 1.3, 1.25, 0.05, [-0.25, 0.22, 0])}
      {glass(0.7, 2.15, 1.95, 1.3, 1.25, 0.05, [-0.25, -0.22, 0])}
      {glass(-1.46, 2.1, 0.65, 0.04, 1.05, 1.5)}{glass(1.46, 2.1, 0.65, 0.04, 1.05, 1.5)}
    </group>
  );
}

/* ================= Panggung test (tanpa menu) ================= */
export const TRANSPORT_SCENES = [
  "bus-dalam", "bus-luar", "mobil-dalam", "mobil-luar", "motor-samping",
  "motor-depan", "pesawat-dalam", "pesawat-luar", "heli-dalam", "heli-luar",
] as const;
const CAMS: { pos: V3; look: V3; fov: number }[] = [
  { pos: [7.6, 2.5, 2.0], look: [0, 0.75, -1.4], fov: 55 },
  { pos: [10.5, 5.8, 18.5], look: [0, 1.3, 0], fov: 52 },
  { pos: [6.6, 2.3, 3.0], look: [0, 0.75, -0.2], fov: 52 },
  { pos: [5.6, 3.0, 7.6], look: [0, 1.0, 0], fov: 50 },
  { pos: [6.4, 1.55, 0.35], look: [0, 1.0, 0], fov: 46 },
  { pos: [2.6, 1.7, 6.2], look: [0, 1.05, 0], fov: 48 },
  { pos: [8.0, 2.6, 1.8], look: [0, 0.8, -0.6], fov: 55 },
  { pos: [12.5, 6.2, 18.5], look: [0, 1.9, -0.5], fov: 54 },
  { pos: [5.0, 1.9, 2.4], look: [0, 0.8, -0.1], fov: 52 },
  { pos: [9.2, 4.8, 14], look: [0, 1.8, -0.8], fov: 54 },
];
function Rig({ i }: { i: number }) {
  const { camera } = useThree();
  const c = CAMS[i];
  camera.position.set(...c.pos);
  camera.lookAt(...c.look);
  const pc = camera as import("three").PerspectiveCamera;
  if (pc.fov !== c.fov) { pc.fov = c.fov; pc.updateProjectionMatrix(); }
  return null;
}
export function TransportTest({ t }: { t: number }) {
  const i = Math.min(TRANSPORT_SCENES.length - 1, Math.max(0, Math.floor(t / 4)));
  const sky = "#87b5d6"; // langit terang semua adegan test, bukan pita hitam
  return (
    <div style={{ position: "fixed", inset: 0, background: sky }}>
      <Canvas flat dpr={[1, 1.6]} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 52, near: 0.1, far: 200, position: [0, 2, 10] }}>
        <Rig i={i} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 7, 6]} intensity={1.4} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, i === 0 ? -0.85 : -0.02, 0]}>
          <planeGeometry args={[70, 70]} />
          <meshBasicMaterial color={i === 7 ? "#6e7278" : i === 9 ? "#3f9a4a" : "#8d9096"} />
        </mesh>
        {i === 0 && <BusInterior />}{i === 1 && <BusExterior />}
        {i === 2 && <MobilInterior />}{i === 3 && <MobilExterior />}
        {(i === 4 || i === 5) && <Motor />}
        {i === 6 && <PesawatInterior />}{i === 7 && <PesawatExterior />}
        {i === 8 && <HeliInterior />}{i === 9 && <HeliExterior />}
      </Canvas>
    </div>
  );
}
