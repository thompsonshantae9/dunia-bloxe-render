"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CharState } from "@/film-asli/store";
import { canvasTex } from "@/film-asli/toon";
import { buildSet, PLACES, STYLES, TIMES } from "@/lib/places";
import { at, b, cy, type Prim } from "@/lib/prims";
import { PROPS } from "@/lib/props";
import { FILM_LEN, SCENE_COUNT, SCENE_LEN, type Role, type Story } from "@/lib/stories";
import { rng } from "@/lib/rng";
import { Actor, type ActorFrame } from "./Actor";
import { act, camera, MARKS } from "./choreo";
import { Prims } from "./Prims";

export interface Clock {
  time: number;
  playing: boolean;
  seeked: boolean;
}

export interface Look3D {
  style: number | null; // null = bawaan cerita
  time: number | null;
}

export const sceneLenOf = (story: Story) => story.sceneLen ?? SCENE_LEN;
export const lineAt = (story: Story, t: number) => {
  const sl = sceneLenOf(story);
  const i = Math.min(story.scenes.length - 1, Math.max(0, Math.floor(t / sl)));
  const lt = t - i * sl;
  let idx = -1;
  if (story.scenes[i].lineAtSec) {
    // detik mulai baris persis dari timing audio: wajah pembicara sinkron suara
    const starts = story.scenes[i].lineAtSec!;
    for (let k = 0; k < starts.length; k++) if (lt >= starts[k] - 0.15) idx = k;
  } else if (story.sceneLen) {
    // slot baris sebanding panjang teks (sinkron slot audio film custom)
    const lines = story.scenes[i].lines;
    const w = lines.map((l) => l.text.length + 8);
    const tot = w.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let k = 0; k < lines.length; k++) {
      const end = ((acc + w[k]) / tot) * sl;
      if (lt >= (acc / tot) * sl + 0.05 && lt < end - 0.03) idx = k;
      acc += w[k];
    }
  } else {
    idx = lt >= 0.5 && lt < 5.4 ? 0 : lt >= 5.6 && lt < 10.7 ? 1 : -1;
  }
  return { scene: i, lt, idx, line: idx >= 0 ? story.scenes[i].lines[idx] : null };
};

const sellProp = (key: string) => (key === "es" ? "esCone" : key === "bakso" ? "mangkuk" : "uangLembar");
const giveProp = (key: string) => (key === "cinta" ? "bunga" : key === "bakso" ? "mangkuk" : key === "es" ? "esCone" : "uangLembar");

function Sign({ text }: { text: string }) {
  const tex = useMemo(
    () =>
      canvasTex(1024, 192, (c) => {
        c.fillStyle = "#14233f";
        c.fillRect(0, 0, 1024, 192);
        c.strokeStyle = "#e3b341";
        c.lineWidth = 14;
        c.strokeRect(10, 10, 1004, 172);
        c.fillStyle = "#fff6d8";
        c.textAlign = "center";
        c.textBaseline = "middle";
        let size = 90;
        do c.font = `800 ${size--}px sans-serif`;
        while (c.measureText(text).width > 940 && size > 20);
        c.fillText(text, 512, 100);
      }),
    [text],
  );
  return (
    <group position={[-3.3, 0, -1.7]} rotation={[0, 0.22, 0]}>
      <mesh position={[0, 2.05, 0]}>
        <planeGeometry args={[2.7, 0.5]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <Prims list={[cy(-1.2, 0.9, -0.02, 0.07, 1.8, "#3a3f4b"), cy(1.2, 0.9, -0.02, 0.07, 1.8, "#3a3f4b"), b(0, 2.05, -0.03, 2.8, 0.58, 0.04, "#3a3f4b")]} />
    </group>
  );
}

/** Tekstur rumput + jalan paving + bayangan kontak untuk taman (render tajam). */
function TamanDetail() {
  const grass = useMemo(
    () =>
      canvasTex(512, 512, (c) => {
        c.fillStyle = "#6fae4e";
        c.fillRect(0, 0, 512, 512);
        const r = rng(77);
        for (let i = 0; i < 5200; i++) {
          c.fillStyle = ["#5d9c40", "#7fbc5c", "#679f47", "#8ac96e"][i % 4];
          const x = r() * 512, y = r() * 512;
          c.fillRect(x, y, 2, 5 + r() * 6);
        }
        for (let i = 0; i < 260; i++) {
          c.fillStyle = i % 3 ? "#5a9440" : "#93d177";
          c.beginPath(); c.arc(r() * 512, r() * 512, 3 + r() * 9, 0, 7); c.fill();
        }
      }, [10, 8]),
    [],
  );
  const paving = useMemo(
    () =>
      canvasTex(512, 512, (c) => {
        c.fillStyle = "#e2d2a4";
        c.fillRect(0, 0, 512, 512);
        const r = rng(31);
        for (let i = 0; i < 2400; i++) {
          c.fillStyle = ["#dcc794", "#efe0ba", "#d3ba84"][i % 3];
          c.fillRect(r() * 512, r() * 512, 3, 3);
        }
        c.strokeStyle = "#bfa873";
        c.lineWidth = 5;
        for (let i = 0; i <= 4; i++) {
          c.beginPath(); c.moveTo((i * 512) / 4, 0); c.lineTo((i * 512) / 4, 512); c.stroke();
          c.beginPath(); c.moveTo(0, (i * 512) / 4); c.lineTo(512, (i * 512) / 4); c.stroke();
        }
      }, [4, 16]),
    [],
  );
  const pavingCross = useMemo(() => { const t = paving.clone(); t.repeat.set(16, 3); t.needsUpdate = true; return t; }, [paving]);
  const blob = useMemo(
    () =>
      canvasTex(256, 256, (c) => {
        const g = c.createRadialGradient(128, 128, 8, 128, 128, 126);
        g.addColorStop(0, "rgba(20,35,15,0.55)");
        g.addColorStop(0.62, "rgba(20,35,15,0.32)");
        g.addColorStop(1, "rgba(20,35,15,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
      }),
    [],
  );
  return (
    <>
      <mesh position={[0, 0.006, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshBasicMaterial map={grass} />
      </mesh>
      <mesh position={[0, 0.045, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 14]} />
        <meshBasicMaterial map={paving} />
      </mesh>
      <mesh position={[0, 0.055, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 2.2]} />
        <meshBasicMaterial map={pavingCross} />
      </mesh>
      {([[-0.95, 0.6], [1.0, 0.45], [0.15, -0.95]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.065, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.25, 0.72]} />
          <meshBasicMaterial map={blob} transparent depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/** Detail lobi hotel: papan nama, panel dinding, meja resepsionis, karpet, troli koper. */
function HotelDetail() {
  const sign = useMemo(
    () =>
      canvasTex(1024, 160, (c) => {
        c.fillStyle = "#14233f"; c.fillRect(0, 0, 1024, 160);
        c.strokeStyle = "#e3b341"; c.lineWidth = 10; c.strokeRect(8, 8, 1008, 144);
        c.fillStyle = "#fff6d8"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "800 72px sans-serif";
        c.fillText("GRAND HOTEL PERMATA", 512, 84);
      }),
    [],
  );
  const carpet = useMemo(
    () =>
      canvasTex(512, 512, (c) => {
        c.fillStyle = "#8c1c3a"; c.fillRect(0, 0, 512, 512);
        c.strokeStyle = "#e3b341"; c.lineWidth = 6;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          c.save(); c.translate(64 + i * 128, 64 + j * 128); c.rotate(Math.PI / 4);
          c.strokeRect(-34, -34, 68, 68); c.restore();
        }
        c.strokeStyle = "#6e142c"; c.lineWidth = 18; c.strokeRect(0, 0, 512, 512);
      }, [2, 3]),
    [],
  );
  const prims: Prim[] = [
    b(0, 3.6, -4.38, 11.6, 7.4, 0.08, "#f4ead6"),
    // panel dinding + lis emas
    b(-3.4, 2.2, -4.24, 2.2, 3.2, 0.05, "#f6efdd"), b(3.4, 2.2, -4.24, 2.2, 3.2, 0.05, "#f6efdd"),
    b(-3.4, 3.72, -4.2, 2.3, 0.09, 0.06, "#d9a62e"), b(3.4, 3.72, -4.2, 2.3, 0.09, 0.06, "#d9a62e"),
    b(-3.4, 0.72, -4.2, 2.3, 0.09, 0.06, "#d9a62e"), b(3.4, 0.72, -4.2, 2.3, 0.09, 0.06, "#d9a62e"),
    // jendela lengkung terang senja
    b(-3.4, 2.35, -4.2, 1.5, 2.5, 0.04, "#f7c873", undefined, true), b(3.4, 2.35, -4.2, 1.5, 2.5, 0.04, "#f7c873", undefined, true),
    b(-3.4, 2.35, -4.16, 0.07, 2.5, 0.03, "#8a6a2a"), b(3.4, 2.35, -4.16, 0.07, 2.5, 0.03, "#8a6a2a"),
    b(-3.4, 2.35, -4.16, 1.5, 0.07, 0.03, "#8a6a2a"), b(3.4, 2.35, -4.16, 1.5, 0.07, 0.03, "#8a6a2a"),
    // meja resepsionis kanan-belakang + lampu + bel
    b(2.9, 0.55, -3.1, 2.6, 1.1, 0.7, "#5e3b22"), b(2.9, 1.14, -3.1, 2.8, 0.09, 0.85, "#e3b341"),
    b(2.9, 0.55, -2.72, 2.2, 0.75, 0.04, "#7a4a2b"),
    cy(2.15, 1.35, -3.15, 0.05, 0.35, "#3a3f4b"), cy(2.15, 1.58, -3.15, 0.2, 0.16, "#fff0c8", undefined, true),
    cy(3.45, 1.22, -2.95, 0.11, 0.07, "#e3b341"),
    // sofa + meja kecil kiri
    b(-3.1, 0.42, -2.9, 2.0, 0.55, 0.8, "#27496d"), b(-3.1, 0.85, -3.22, 2.0, 0.65, 0.25, "#1f3a59"),
    b(-4.02, 0.62, -2.9, 0.24, 0.75, 0.8, "#1f3a59"), b(-2.18, 0.62, -2.9, 0.24, 0.75, 0.8, "#1f3a59"),
    b(-3.1, 0.55, -2.95, 0.55, 0.4, 0.12, "#e3b341"), b(-2.45, 0.55, -2.95, 0.5, 0.38, 0.12, "#8c1c3a"),
    // tanaman pot
    cy(-1.85, 0.28, -3.6, 0.3, 0.56, "#8c4a2a"), cy(1.85, 0.28, -3.6, 0.3, 0.56, "#8c4a2a"),
  ];
  const leaves: Prim[] = [];
  for (const px of [-1.85, 1.85]) for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    leaves.push(b(px + Math.cos(a) * 0.22, 0.95 + (i % 3) * 0.16, -3.6 + Math.sin(a) * 0.22, 0.09, 0.62, 0.09, i % 2 ? "#3f7a3a" : "#57a04e", [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5]));
  }
  return (
    <>
      <mesh position={[0, 3.35, -4.22]}>
        <planeGeometry args={[4.4, 0.69]} />
        <meshBasicMaterial map={sign} />
      </mesh>
      <mesh position={[0, 0.03, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 6.4]} />
        <meshBasicMaterial map={carpet} />
      </mesh>
      <Prims list={[...prims, ...leaves]} />
    </>
  );
}

/** Angkot dari luar (terminal): badan besar, pintu geser terbuka kanan,
 *  anak tangga turun ke tanah, papan trayek. Untuk drone pembuka + turun. */
function AngkotLuarDetail() {
  const sign = useMemo(
    () =>
      canvasTex(1024, 160, (c) => {
        c.fillStyle = "#fff6d8"; c.fillRect(0, 0, 1024, 160);
        c.strokeStyle = "#2458c9"; c.lineWidth = 10; c.strokeRect(8, 8, 1008, 144);
        c.fillStyle = "#14233f"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "800 74px sans-serif";
        c.fillText("TERMINAL - PASAR", 512, 84);
      }),
    [],
  );
  const prims: Prim[] = [
    // tanah terminal + garis parkir rapi
    b(0, -0.06, 1.5, 30, 0.1, 16, "#777c85"),
    b(0, 0.005, 1.15, 9.5, 0.02, 0.16, "#f4f1ea"),
    b(-3.4, 0.005, 0.2, 0.16, 0.02, 2.1, "#f4f1ea"), b(3.4, 0.005, 0.2, 0.16, 0.02, 2.1, "#f4f1ea"),
    // badan angkot sisi kamera (depan angkot di kiri)
    b(-0.55, 1.62, -2.15, 6.6, 2.35, 0.5, "#f2a93b"),
    b(-0.55, 2.92, -2.15, 6.7, 0.28, 0.56, "#2458c9"),
    b(-0.55, 0.62, -1.88, 6.6, 0.3, 0.06, "#2458c9"),
    // kaca depan + jendela penumpang sejajar
    b(-3.35, 2.15, -1.87, 0.95, 0.95, 0.05, "#9fd4ee", undefined, true),
    ...[-2.15, -1.05, 0.05].flatMap((x) => [b(x, 2.18, -1.87, 0.92, 0.9, 0.05, "#2c313c"), b(x, 2.18, -1.84, 0.8, 0.78, 0.03, "#bfe6f5", undefined, true)]),
    // lampu depan + bemper + pelat
    cy(-3.72, 1.15, -1.86, 0.17, 0.06, "#fff0c8", [Math.PI / 2, 0, 0], true),
    b(-3.55, 0.55, -1.85, 0.7, 0.3, 0.08, "#2c313c"),
    b(-3.55, 0.88, -1.84, 0.62, 0.2, 0.03, "#17171c"),
    // pintu geser TERBUKA di kanan: lubang gelap + daun tergeser ke belakang
    b(1.7, 1.66, -1.9, 1.25, 2.3, 0.08, "#1c2431"),
    b(1.7, 2.35, -1.86, 1.05, 0.75, 0.03, "#31435c", undefined, true),
    b(1.04, 1.66, -1.84, 0.09, 2.36, 0.08, "#2458c9"), b(2.36, 1.66, -1.84, 0.09, 2.36, 0.08, "#2458c9"),
    b(1.7, 2.86, -1.84, 1.4, 0.1, 0.08, "#2458c9"),
    b(2.95, 1.66, -1.82, 1.05, 2.3, 0.07, "#2458c9"),
    b(2.95, 2.35, -1.78, 0.85, 0.75, 0.03, "#bfe6f5", undefined, true),
    // pegangan + anak tangga turun menyentuh tanah
    cy(1.16, 1.5, -1.68, 0.035, 2.2, "#c9ced8"), cy(2.24, 1.5, -1.68, 0.035, 2.2, "#c9ced8"),
    b(1.7, 0.66, -1.72, 1.15, 0.09, 0.5, "#8d9096"),
    b(1.7, 0.44, -1.18, 1.15, 0.09, 0.5, "#7c8087"),
    b(1.7, 0.22, -0.78, 1.15, 0.09, 0.5, "#6e7278"),
    // roda
    cy(-2.55, 0.44, -1.82, 0.44, 0.22, "#17171c", [Math.PI / 2, 0, 0]),
    cy(2.15, 0.44, -1.82, 0.44, 0.22, "#17171c", [Math.PI / 2, 0, 0]),
    cy(-2.55, 0.44, -1.7, 0.2, 0.04, "#c9ced8", [Math.PI / 2, 0, 0]),
    cy(2.15, 0.44, -1.7, 0.2, 0.04, "#c9ced8", [Math.PI / 2, 0, 0]),
    // tiang + papan terminal kiri, pohon kanan
    cy(-4.3, 1.6, -1.6, 0.06, 3.2, "#3a3f4b"),
    b(4.6, 0.7, -2.6, 0.28, 1.4, 0.28, "#5e3b22"),
  ];
  const leaves: Prim[] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    leaves.push(b(4.6 + Math.cos(a) * 0.55, 2.1 + (i % 3) * 0.4, -2.6 + Math.sin(a) * 0.55, 0.85, 0.85, 0.85, i % 2 ? "#3f7a3a" : "#57a04e"));
  }
  return (
    <>
      <mesh position={[-0.55, 3.32, -1.86]}>
        <planeGeometry args={[3.6, 0.56]} />
        <meshBasicMaterial map={sign} />
      </mesh>
      <Prims list={[...prims, ...leaves]} />
    </>
  );
}


/** Manchester Tahun Baru: papan dalam bus + kembang api perisai merah
 *  trisula tulisan MU MENANG (generik, bukan logo resmi) menyala di langit. */
function ManchesterDetail({ interior, t }: { interior: boolean; t: number }) {
  const sign = useMemo(
    () =>
      canvasTex(1024, 150, (c) => {
        c.fillStyle = "#a31621"; c.fillRect(0, 0, 1024, 150);
        c.strokeStyle = "#ffd23f"; c.lineWidth = 8; c.strokeRect(8, 8, 1008, 134);
        c.fillStyle = "#fff6d8"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "800 64px sans-serif";
        c.fillText("MANCHESTER - TAHUN BARU", 512, 78);
      }),
    [],
  );
  const apiTex = useMemo(
    () =>
      canvasTex(1024, 256, (c) => {
        c.clearRect(0, 0, 1024, 256);
        c.fillStyle = "rgba(16,8,24,0.92)"; c.fillRect(6, 6, 1012, 244);
        c.strokeStyle = "#ff2e2e"; c.lineWidth = 10; c.strokeRect(12, 12, 1000, 232);
        c.fillStyle = "#ffd23f"; c.textAlign = "center"; c.textBaseline = "middle";
        c.shadowColor = "#ff3b30"; c.shadowBlur = 34;
        c.font = "900 118px sans-serif";
        c.fillText("MU MENANG!", 512, 128);
      }),
    [],
  );
  // Emblem kembang api BESAR terbaca (revisi kimie 2026-12-31): perisai
  // merah-emas garis manik menyala, trisula emas tiga mata panah, tulisan
  // MU di dalam perisai. Generik, bukan logo resmi. Digambar sebagai
  // tekstur canvas satu bidang supaya bentuknya utuh, bukan titik lepas
  // yang terbaca "III" seperti versi lama.
  const emblemTex = useMemo(
    () =>
      canvasTex(1024, 1024, (c) => {
        c.clearRect(0, 0, 1024, 1024);
        const shield = (inset: number) => {
          const x0 = 122 + inset, x1 = 902 - inset, y0 = 58 + inset * 0.7;
          c.beginPath();
          c.moveTo(x0, y0);
          c.quadraticCurveTo(512, y0 - 34, x1, y0);
          c.bezierCurveTo(x1 - 6, 430, 820 - inset * 1.4, 760, 512, 968 - inset * 1.15);
          c.bezierCurveTo(204 + inset * 1.4, 760, x0 + 6, 430, x0, y0);
          c.closePath();
        };
        const beads = (inset: number, color: string, w: number, glow: string) => {
          shield(inset);
          c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round";
          c.setLineDash([0.1, w * 1.55]);
          c.shadowColor = glow; c.shadowBlur = 26;
          c.stroke(); c.stroke();
          c.setLineDash([]); c.shadowBlur = 0;
        };
        // isi perisai gelap tipis supaya trisula kontras di langit malam
        shield(46);
        c.fillStyle = "rgba(24,8,38,0.55)"; c.fill();
        beads(0, "#ff2e2e", 30, "#ff2e2e"); // manik merah luar
        beads(52, "#ffd23f", 24, "#ffb52e"); // manik emas dalam
        // trisula emas: tiga batang manik + mata panah runcing + palang
        c.shadowColor = "#ffb52e"; c.shadowBlur = 22;
        for (const [x, top] of [[330, 252], [512, 196], [694, 252]] as [number, number][]) {
          c.strokeStyle = "#ffd23f"; c.lineWidth = 26; c.lineCap = "round";
          c.setLineDash([0.1, 40]);
          c.beginPath(); c.moveTo(x, 668); c.lineTo(x, top + 92); c.stroke();
          c.setLineDash([]);
          c.fillStyle = "#ffd23f";
          c.beginPath();
          c.moveTo(x, top); c.lineTo(x - 52, top + 112); c.lineTo(x + 52, top + 112);
          c.closePath(); c.fill();
        }
        c.strokeStyle = "#ffd23f"; c.lineWidth = 24; c.lineCap = "round";
        c.setLineDash([0.1, 38]);
        c.beginPath(); c.moveTo(308, 668); c.lineTo(716, 668); c.stroke();
        c.setLineDash([]);
        // tulisan MU besar di dalam perisai bawah palang trisula
        c.shadowColor = "#ff2e2e"; c.shadowBlur = 30;
        c.fillStyle = "#ffd23f"; c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "900 148px sans-serif";
        c.fillText("MU", 512, 782);
        c.shadowBlur = 0;
        // percik bintang kecil di sudut dalam perisai
        c.fillStyle = "#fff3c4";
        for (const [x, y, r] of [[238, 210, 13], [786, 210, 13], [512, 118, 11], [262, 560, 10], [762, 560, 10]] as [number, number, number][]) {
          c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        }
      }),
    [],
  );
  // titik kembang api: ledakan bintang di sekeliling emblem, menyala bergelombang
  const pts = useMemo(() => {
    const out: { p: [number, number, number]; c: string; ph: number }[] = [];
    const cz = -12;
    const r = rng(123);
    for (const [bx, by, col] of [[-4.6, 9.6, "#ff5b77"], [4.7, 10.0, "#ffd23f"], [-3.6, 7.0, "#ffffff"], [3.9, 6.8, "#ff3b30"]] as [number, number, string][])
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2, d = 0.35 + r() * 0.95;
        out.push({ p: [bx + Math.cos(a) * d, by + Math.sin(a) * d, cz + 0.4], c: col, ph: r() * 6 });
      }
    return out;
  }, []);
  if (interior)
    return (
      <mesh position={[0, 2.42, -4.58]}>
        <planeGeometry args={[3.6, 0.53]} />
        <meshBasicMaterial map={sign} />
      </mesh>
    );
  const glow = 0.72 + 0.28 * Math.sin(t * 5.2);
  const emblemScale = 1 + 0.018 * Math.sin(t * 3.1); // napas menyala halus, tidak loncat
  return (
    <>
      <mesh position={[0, 7.2, -6.4]} scale={[emblemScale, emblemScale, 1]}>
        <planeGeometry args={[4.35, 4.35]} />
        <meshBasicMaterial map={emblemTex} transparent alphaTest={0.35} opacity={0.82 + 0.18 * glow} depthWrite={false} />
      </mesh>
      <mesh position={[0, 4.62, -6.2]}>
        <planeGeometry args={[5.8, 1.45]} />
        <meshBasicMaterial map={apiTex} transparent alphaTest={0.35} opacity={0.65 + 0.35 * glow} depthWrite={false} />
      </mesh>
      {pts.map((q, i) => {
        const k = 0.55 + 0.45 * Math.sin(t * 6 + q.ph);
        return (
          <mesh key={i} position={q.p}>
            <sphereGeometry args={[0.1 + 0.065 * k, 8, 8]} />
            <meshBasicMaterial color={q.c} transparent opacity={0.45 + 0.55 * k} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
}

function Weather({ rain, stars }: { rain: boolean; stars: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  const drops = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 260 }, () => b((r() - 0.5) * 22, r() * 8, (r() - 0.6) * 14, 0.012, 0.32, 0.012, "#bcd4ff", [0, 0, 0.1], true));
  }, []);
  const sky = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 120 }, () => b((r() - 0.5) * 90, 5 + r() * 26, -34, 0.11, 0.11, 0.02, "#ffffff", undefined, true));
  }, []);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = -((clock.elapsedTime * 9) % 4);
  });
  return (
    <>
      {rain && (
        <group ref={ref}>
          <Prims list={drops} />
          <group position={[0, 4, 0]}>
            <Prims list={drops} />
          </group>
        </group>
      )}
      {stars && !rain && <Prims list={sky} />}
    </>
  );
}

const OUTDOOR = new Set(["mobil", "mobilPolisi", "mobilMewah", "ambulans", "damkar", "motor", "gerobakEs", "gerobakBakso", "gerobakSayur", "cone", "lampuLalin", "lampuJalan", "garisPolisi", "pohon", "palem", "bangku", "perahu", "pesawat", "helikopter", "roket", "bahanBangunan", "sawahPadi", "kuda", "bendera", "tongSampah", "gawang"]);

/** Properti tambahan yang mengikuti kebutuhan adegan. */
function dressing(story: Story, idx: number): Prim[] {
  const sc = story.scenes[idx];
  const key = story.roles.P && story.scenes.length ? storyKey(story) : "";
  const out: Prim[] = [];
  const place = PLACES[sc.place];
  if (place.id === story.prof.place && place.id !== "angkot" && place.id !== "busmu") {
    // objek produksi khas profesi
    const spots: [number, number, number][] = sc.interior ? [[-2.5, -1.5, 0.35], [2.6, -1.6, -0.35], [0.2, -2.8, 0]] : [[-2.7, -0.9, 0.35], [2.8, -0.8, -0.35], [0.8, -3, 0]];
    story.prof.objects.forEach((o, i) => {
      if (!PROPS[o] || (!sc.interior && !OUTDOOR.has(o))) return;
      if (o === "chandelier" && place.id === "hotel") return; // lobi sudah punya chandelier sendiri
      const [x, z, ry] = spots[i % 3];
      out.push(...at(PROPS[o].make(), x, o === "chandelier" ? 3 : 0, z, ry, o === "pesawat" || o === "roket" ? 0.55 : 0.9));
    });
  }
  if (!sc.interior && (key === "es" || key === "bakso")) out.push(...(sc.acts.H === "push" ? [] : at(PROPS[key === "es" ? "gerobakEs" : "gerobakBakso"].make(), -2.4, 0, -0.2, 0.25)));
  (["H", "P", "T"] as Role[]).forEach((r) => {
    const v = sc.acts[r];
    const [x, , z] = MARKS[r].p;
    if (v === "sit" || v === "write" || v === "sitcry") out.push(b(x, 0.19, z - 0.12, 0.56, 0.08, 0.5, "#8a5a35"), b(x, 0.55, z - 0.47, 0.56, 0.85, 0.09, "#8a5a35"), cy(x, 0.08, z - 0.12, 0.12, 0.16, "#5e3b22"));
    if (v === "write") out.push(...at([b(0, 0.6, 0, 0.8, 0.05, 0.4, "#c58f55"), b(-0.36, 0.3, 0, 0.05, 0.6, 0.35, "#22242c"), b(0.36, 0.3, 0, 0.05, 0.6, 0.35, "#22242c")], x + Math.sin(MARKS[r].ry) * 0.6, 0, z + Math.cos(MARKS[r].ry) * 0.6, MARKS[r].ry));
    if (v === "lie") out.push(...at(PROPS.ranjangRS.make(), 1.15, -0.25, 0.0, Math.PI / 2));
  });
  return out;
}

const KEYS = ["dituduh", "dipuji", "dibantu", "penjahat", "tangkap", "selingkuh", "murid", "guru", "kepsek", "dagang", "bengkel", "es", "bakso", "selamat", "seram", "sahabat", "kaya", "keluarga", "lomba", "cinta"];
const storyKey = (s: Story) => KEYS[Math.floor((s.id % 100) / 5)];

function Lights({ time, horror, interior }: { time: number; horror: boolean; interior: boolean }) {
  const { scene } = useThree();
  const tm = TIMES[time];
  const flash = useRef<THREE.AmbientLight>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 5.3;
    flash.current.intensity = tm.rain && !interior && (t < 0.08 || (t > 0.18 && t < 0.24)) ? 2.5 : 0;
    scene.background = scene.background instanceof THREE.Color ? scene.background.set(interior ? "#0d0d12" : tm.sky) : new THREE.Color(tm.sky);
    const fog = !interior && (horror || tm.rain);
    if (fog) {
      if (!scene.fog) scene.fog = new THREE.Fog(tm.sky, 12, 48);
      (scene.fog as THREE.Fog).color.set(tm.sky);
    } else scene.fog = null;
  });
  const amb: [string, number] = interior ? (horror ? ["#9a8ad0", 0.85] : tm.night ? ["#ffe4c0", 1.15] : ["#fff4e6", 1.35]) : tm.amb;
  return (
    <>
      <ambientLight color={amb[0]} intensity={amb[1]} />
      <ambientLight ref={flash} color="#dfe8ff" intensity={0} />
      <directionalLight color={interior ? "#fff0d8" : tm.sun[0]} intensity={interior ? (horror ? 0.5 : 1.1) : tm.sun[1]} position={interior ? [2, 6, 7] : tm.sun[2]} />
      <pointLight position={[-3, 2.8, -1]} distance={12} decay={1.2} color={horror ? "#69ff8f" : "#ffd9a0"} intensity={interior ? (horror ? 3 : 5) : tm.night ? 9 : 0} />
      <pointLight position={[3, 2.8, 0.5]} distance={12} decay={1.2} color={horror ? "#b050ff" : "#fff0d8"} intensity={interior ? 4 : tm.night ? 7 : 0} />
    </>
  );
}

function Director({ story, clock, onScene, pullK = 1.25 }: { story: Story; clock: Clock; onScene: (i: number) => void; pullK?: number }) {
  const last = useRef(-1);
  const { camera: cam, size } = useThree();
  useFrame((_, dtRaw) => {
    if (clock.playing) {
      clock.time = Math.min(FILM_LEN - 0.001, clock.time + Math.min(dtRaw, 0.1));
      if (clock.time >= FILM_LEN - 0.002) clock.playing = false;
    }
    const { scene, lt } = lineAt(story, clock.time);
    if (scene !== last.current) {
      last.current = scene;
      onScene(scene);
    }
    const sc = story.scenes[scene];
    const u = lt / sceneLenOf(story);
    const hx = act(sc.acts.H, "H", { u, lt, talking: false, handProp: "", sellProp: "", giveProp: "" }).p[0];
    const line = lineAt(story, clock.time).line;
    // tepuk tangan / menunduk harus masuk frame: pakai two-shot kecuali yang
    // bertepuk sendiri yang sedang bicara (kamera third sudah menengahkan dia).
    const groupAct = Object.values(sc.acts).some((v) => v === "clap" || v === "bow");
    const camKind = sc.cam === "dialog" ? (false && groupAct ? "dracinWide" : line?.who === "H" ? "dracinH" : line?.who === "P" ? "dracinP" : line?.who === "T" ? "dracinT" : "dracinWide") : sc.cam === "dialogClose" ? (line?.who === "H" ? "dracinCloseH" : line?.who === "P" ? "dracinCloseP" : line?.who === "T" ? "dracinCloseT" : "dracinWide") : sc.cam;
    const k = camera(camKind, u, hx);
    const aspect = size.width / size.height;
    const pull = aspect < 1 ? 1 + (1 - aspect) * pullK : 1;
    const t = clock.time;
    const shake = sc.cam.startsWith("ak") || sc.cam.startsWith("mu") ? 0 : sc.cam === "chase" || story.mood === "aksi" ? 0.014 : 0.004;
    cam.position.set(k.look[0] + (k.pos[0] - k.look[0]) * pull + Math.sin(t * 5.3) * shake, k.look[1] + (k.pos[1] - k.look[1]) * pull + Math.sin(t * 6.1) * shake, k.look[2] + (k.pos[2] - k.look[2]) * pull);
    cam.lookAt(k.look[0], k.look[1], k.look[2]);
    const pc = cam as THREE.PerspectiveCamera;
    if (Math.abs(pc.fov - k.fov) > 0.01) {
      pc.fov = k.fov;
      pc.updateProjectionMatrix();
    }
  }, -10);
  return null;
}

function World({ story, clock, look, pullK }: { story: Story; clock: Clock; look: Look3D; pullK?: number }) {
  const [idx, setIdx] = useState(0);
  const sc = story.scenes[Math.min(idx, story.scenes.length - 1)];
  const styleIdx = look.style ?? story.style;
  const timeIdx = look.time ?? story.time;
  const set = useMemo(() => buildSet(sc.place, styleIdx, sc.interior), [sc.place, styleIdx, sc.interior]);
  const extra = useMemo(() => dressing(story, idx), [story, idx]);
  const cart = useRef<THREE.Group>(null!);
  const prevScene = useRef(-1);

  const frameFor = useCallback(
    (role: Role) => (): ActorFrame => {
      const t = clock.time;
      const { scene, lt, line } = lineAt(story, t);
      const scn = story.scenes[scene];
      const key = storyKey(story);
      const talking = line?.who === role;
      const ctx = { u: lt / sceneLenOf(story), lt, talking, handProp: story.prof.hand, sellProp: sellProp(key), giveProp: giveProp(key) };
      const s: CharState = act(scn.acts[role], role, ctx);
      // kamera dialog dracin: close-up pembicara bersih, tokoh lain tidak
      // kepotong separuh / lengan melayang di tepi frame
      if ((scn.cam === "dialog" || scn.cam === "dialogClose" || scn.cam.startsWith("akDepan") || scn.cam.startsWith("akClose") || scn.cam.startsWith("muDepan") || scn.cam.startsWith("muClose")) && line && line.who !== "N" && line.who !== role) s.hidden = true;
      // saling memandang
      const speaker = line && line.who !== "N" && line.who !== role ? (line.who as Role) : role === "H" ? "P" : "H";
      if (!s.walk && !s.lie && scn.acts[speaker] !== "hidden") {
        // menoleh ke posisi lawan bicara SEBENARNYA (kursi bus/angkot,
        // berlutut, berdiri), bukan mark generik; mata mendahului kepala
        const o = act(scn.acts[speaker], speaker, { ...ctx, talking: line?.who === speaker }).p;
        s.look = [o[0] * 0.72 + s.p[0] * 0.28, (o[1] + 1.42) * 0.85 + 0.2, o[2] + 2.3];
      }
      return { s, t, talking, snap: lt < 0.12 };
    },
    [story, clock],
  );
  const frames = useMemo(() => ({ H: frameFor("H"), P: frameFor("P"), T: frameFor("T") }), [frameFor]);
  const held = useMemo(() => Array.from(new Set([story.prof.hand, "phone", "piala", "kapur", "buku", "bunga", "uangLembar", "mangkuk", "esCone", "borgol", "kotakCincin", "foto", "amplop", "amplopEmas", "surat", "kunciBesar", "map", "nametag", "tasNenek", "kartuEmas", "hpBapak", "hpIbu"])), [story]);

  useFrame(() => {
    const { scene, lt } = lineAt(story, clock.time);
    prevScene.current = scene;
    if (!cart.current) return;
    const s = story.scenes[scene];
    const key = storyKey(story);
    const on = s.acts.H === "push" && (key === "es" || key === "bakso");
    cart.current.visible = on;
    if (on) cart.current.position.x = act("push", "H", { u: 0, lt, talking: false, handProp: "", sellProp: "", giveProp: "" }).p[0] + 1.45;
  });

  const horror = STYLES[styleIdx].flavor === "horror";
  const key = storyKey(story);
  return (
    <>
      <Director story={story} clock={clock} onScene={setIdx} pullK={pullK} />
      <Lights time={timeIdx} horror={horror} interior={sc.interior} />
      <Prims list={set} />
      {!sc.interior && PLACES[sc.place].id === "taman" && <TamanDetail />}
      {sc.interior && PLACES[sc.place].id === "hotel" && <HotelDetail />}
      {!sc.interior && PLACES[sc.place].id === "angkot" && <AngkotLuarDetail />}
      {PLACES[sc.place].id === "busmu" && <ManchesterDetail interior={sc.interior} t={clock.time} />}
      <Prims list={extra} />
      {!sc.interior && PLACES[sc.place].id !== "angkot" && PLACES[sc.place].id !== "busmu" && <Sign text={PLACES[sc.place].sign} />}
      {!sc.interior && <Weather rain={!!TIMES[timeIdx].rain} stars={!!TIMES[timeIdx].night} />}
      <group ref={cart} position={[0, 0, 0.7]} visible={false}>
        {(key === "es" || key === "bakso") && <Prims list={PROPS[key === "es" ? "gerobakEs" : "gerobakBakso"].make()} />}
      </group>
      {(["H", "P", "T"] as Role[]).map((r, i) => (
        <Actor key={`${story.id}-${r}-${JSON.stringify(sc.looks?.[r] ?? story.looks[r])}`} look={sc.looks?.[r] ?? story.looks[r]} frame={frames[r]} held={held} seed={i * 2 + 1} />
      ))}
    </>
  );
}

export default function Stage({ story, clock, look, onCanvas, pullK }: { story: Story; clock: Clock; look: Look3D; onCanvas?: (c: HTMLCanvasElement) => void; pullK?: number }) {
  return (
    <Canvas flat dpr={[1, 1.6]} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 42, near: 0.1, far: 200, position: [0, 2, 8] }} onCreated={({ gl }) => onCanvas?.(gl.domElement)}>
      <World key={story.id} story={story} clock={clock} look={look} pullK={pullK} />
    </Canvas>
  );
}
