import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Part, canvasTex, mat } from "@/film-asli/toon";
import type { CharState, Mood } from "@/film-asli/store";
import { BODIES, type Look } from "@/lib/characters";
import { hairById } from "@/lib/hair";
import { HANDHELD } from "@/lib/props";
import { b, cy, sp, tr, type Prim } from "@/lib/prims";
import { Hair } from "./Hair";
import { Prims } from "./Prims";
import { accPrims, hatPrims } from "./wardrobe";

export interface ActorFrame {
  s?: CharState;
  t: number;
  talking: boolean;
  snap: boolean;
}

const MOODS: Record<Mood, { lid: number; browY: number; browRot: number; smile: number; open: number; pupil: number; tear?: number; blush?: number; pupilX?: number }> = {
  neutral: { lid: 0.12, browY: 0, browRot: 0, smile: 0.15, open: 0, pupil: 1 },
  tired: { lid: 0.5, browY: -0.01, browRot: 0.06, smile: -0.1, open: 0, pupil: 1 },
  bored: { lid: 0.45, browY: 0, browRot: 0, smile: 0, open: 0, pupil: 1 },
  shock: { lid: -0.15, browY: 0.07, browRot: -0.12, smile: -0.2, open: 0.7, pupil: 0.55 },
  smile: { lid: 0.2, browY: 0.02, browRot: -0.05, smile: 0.85, open: 0.1, pupil: 1.1 },
  smug: { lid: 0.42, browY: 0, browRot: 0.12, smile: 0.65, open: 0.12, pupil: 1 },
  grin: { lid: 0.3, browY: 0.02, browRot: 0.08, smile: 1, open: 0.35, pupil: 1 },
  angry: { lid: 0.32, browY: -0.03, browRot: 0.42, smile: -0.55, open: 0.1, pupil: 0.9 },
  sad: { lid: 0.3, browY: 0.03, browRot: -0.4, smile: -0.7, open: 0.1, pupil: 1.2 },
  worry: { lid: 0.1, browY: 0.04, browRot: -0.32, smile: -0.35, open: 0.15, pupil: 0.8 },
  scream: { lid: 0.05, browY: 0.07, browRot: -0.25, smile: -0.3, open: 1, pupil: 0.6 },
  // Pola ekspresi Shorts drama (riset fM2y8DbE294, 2026-12-30): wajah besar,
  // alis/mata/mulut ekstrem terbaca 1 detik, air mata mengalir, pipi merona.
  cry: { lid: 0.42, browY: 0.05, browRot: -0.5, smile: -0.85, open: 0.45, pupil: 1.25, tear: 1 },
  jealous: { lid: 0.38, browY: -0.02, browRot: 0.3, smile: -0.45, open: 0.08, pupil: 0.85, pupilX: 0.035, blush: 0.5 },
  panic: { lid: -0.18, browY: 0.09, browRot: -0.35, smile: -0.5, open: 0.85, pupil: 0.5 },
  soft: { lid: 0.35, browY: 0.03, browRot: -0.15, smile: 0.55, open: 0.05, pupil: 1.2, blush: 0.75 },
  laughbig: { lid: 0.55, browY: 0.04, browRot: -0.1, smile: 1, open: 0.8, pupil: 1, blush: 0.45 },
};

/** Putar prop +90° sumbu X agar tegak menghadap kamera saat lengan terangkat ke depan. */
const tegak = (prims: Prim[], dx = 0): Prim[] =>
  prims.map((q) => ({ ...q, p: [q.p[0] + dx, -q.p[2], q.p[1]] as Prim["p"], r: [(q.r?.[0] ?? 0) + Math.PI / 2, q.r?.[1] ?? 0, q.r?.[2] ?? 0] as Prim["r"] }));

/** Properti khusus film asli. */
const EXTRA_HELD: Record<string, () => Prim[]> = {
  stick: () => [cy(0, -0.8, 0, 0.045, 2.2, "#d9a441"), sp(0, -1.95, 0, 0.2, "#f4efe4"), sp(0.05, -1.99, 0.04, 0.16, "#f4efe4"), sp(-0.05, -2.02, -0.03, 0.16, "#f4efe4")],
  lantern: () => [cy(0, -0.02, 0, 0.016, 0.2, "#1a1d25"), sp(0, -0.22, 0, 0.3, "#ffd27a", 0.3, 0.3, true), ...Array.from({ length: 10 }, (_, i) => sp(Math.cos(i * 2.4) * 0.13, -0.22 + Math.cos(i * 0.9) * 0.1, Math.sin(i * 2.4) * 0.13, 0.055, "#f4efe4"))],
  speaker: () => [cy(0, -0.15, 0.02, 0.2, 0.26, "#1a1d25"), cy(0, -0.12, 0.02, 0.206, 0.025, "#3da8ff", undefined, true)],
  nasi: () => [b(0, -0.1, 0.06, 0.2, 0.09, 0.15, "#c9924f"), b(0, -0.04, 0.06, 0.18, 0.045, 0.135, "#c9924f", [0, 0, 0.2])],
  key: () => [tr(0, -0.1, 0.03, 0.1, "#e3b341"), b(0, -0.19, 0.03, 0.012, 0.1, 0.012, "#e3b341")],
  kotakCincin: () => tegak([
    b(0, -0.1, 0.14, 0.38, 0.16, 0.34, "#b3122e"), b(0, -0.03, 0.14, 0.34, 0.05, 0.3, "#fff3f6"),
    b(0, 0.12, -0.05, 0.38, 0.34, 0.06, "#b3122e", [-0.5, 0, 0]), b(0, 0.12, -0.015, 0.32, 0.28, 0.02, "#ffd9e2", [-0.5, 0, 0]),
    tr(0, 0.06, 0.16, 0.17, "#e3b341"), sp(0, 0.24, 0.16, 0.11, "#dff6ff", 0.11, 0.11, true),
    sp(-0.16, 0.3, 0.16, 0.05, "#ffffff", 0.05, 0.05, true), sp(0.17, 0.18, 0.16, 0.04, "#ffffff", 0.04, 0.04, true),
  ], 0.2),
  foto: () => tegak([
    b(0, -0.12, 0.12, 0.46, 0.58, 0.03, "#ffffff"), b(0, -0.1, 0.14, 0.38, 0.48, 0.012, "#bfe6f5"),
    sp(0, 0.02, 0.16, 0.2, "#eabb8f", 0.2, 0.04), b(0, 0.13, 0.155, 0.24, 0.14, 0.03, "#3a2415"),
    b(-0.13, -0.05, 0.155, 0.07, 0.34, 0.03, "#3a2415"), b(0.13, -0.05, 0.155, 0.07, 0.34, 0.03, "#3a2415"),
    b(0, -0.28, 0.155, 0.3, 0.24, 0.03, "#f2a93b"), sp(-0.05, 0.03, 0.185, 0.035, "#17171c", 0.035, 0.02), sp(0.05, 0.03, 0.185, 0.035, "#17171c", 0.035, 0.02),
  ]),

  amplop: () => tegak([
    b(0, -0.14, 0.12, 0.56, 0.4, 0.035, "#b07a3f"), b(0, -0.14, 0.142, 0.52, 0.36, 0.012, "#c68d4e"),
    b(-0.14, -0.02, 0.15, 0.36, 0.05, 0.012, "#9a6530", [0, 0, -0.62]), b(0.14, -0.02, 0.15, 0.36, 0.05, 0.012, "#9a6530", [0, 0, 0.62]),
    b(0, -0.3, 0.15, 0.3, 0.045, 0.012, "#8a5a2a"),
  ]),
  amplopEmas: () => tegak([
    b(0, -0.14, 0.12, 0.56, 0.4, 0.035, "#b07a3f"), b(0, -0.14, 0.142, 0.52, 0.36, 0.012, "#c68d4e"),
    b(-0.14, -0.02, 0.15, 0.36, 0.05, 0.012, "#9a6530", [0, 0, -0.62]), b(0.14, -0.02, 0.15, 0.36, 0.05, 0.012, "#9a6530", [0, 0, 0.62]),
    cy(0.18, -0.26, 0.155, 0.13, 0.02, "#e3b341", [Math.PI / 2, 0, 0]), sp(0.18, -0.26, 0.17, 0.07, "#fff3b0", 0.07, 0.03, true),
    b(0, -0.14, 0.152, 0.07, 0.4, 0.01, "#c8202a"), b(0, -0.14, 0.152, 0.56, 0.07, 0.01, "#c8202a"),
    sp(0, -0.02, 0.17, 0.09, "#e8413c"), sp(-0.09, 0.03, 0.16, 0.08, "#c8202a", 0.05, 0.04), sp(0.09, 0.03, 0.16, 0.08, "#c8202a", 0.05, 0.04),
  ]),
  surat: () => tegak([
    b(0, -0.16, 0.12, 0.62, 0.78, 0.03, "#ffffff"), b(0, 0.19, 0.14, 0.62, 0.09, 0.012, "#1b2f66"),
    cy(0.19, -0.42, 0.145, 0.14, 0.02, "#e3b341", [Math.PI / 2, 0, 0]),
  ]),
  kunciBesar: () => tegak([
    tr(0, 0.02, 0.14, 0.26, "#e3b341"), b(0, -0.22, 0.14, 0.06, 0.36, 0.04, "#e3b341"),
    b(0.08, -0.3, 0.14, 0.12, 0.055, 0.04, "#e3b341"), b(0.08, -0.42, 0.14, 0.12, 0.055, 0.04, "#d9a441"),
    sp(0, 0.02, 0.18, 0.07, "#fff3b0", 0.07, 0.03, true),
  ]),
  map: () => tegak([
    b(0, -0.12, 0.12, 0.36, 0.46, 0.04, "#8c1c3a"), b(0, -0.12, 0.145, 0.31, 0.39, 0.012, "#a52a4e"),
    b(0, 0.04, 0.15, 0.24, 0.06, 0.012, "#fff6d8"), b(0, -0.25, 0.15, 0.27, 0.045, 0.012, "#e3b341"),
  ]),
  nametag: () => tegak([
    b(0, -0.1, 0.12, 0.38, 0.14, 0.03, "#e3b341"), b(0, -0.1, 0.14, 0.34, 0.1, 0.012, "#fff6d8"),
  ]),
  tasNenek: () => tegak([
    b(0, -0.2, 0.12, 0.44, 0.36, 0.14, "#7a4a2b"), b(0, -0.09, 0.13, 0.46, 0.12, 0.15, "#8c5a33"),
    b(0, -0.18, 0.2, 0.34, 0.22, 0.012, "#9a6a3d"), b(0, -0.11, 0.21, 0.11, 0.06, 0.012, "#e3b341"),
    tr(-0.13, 0.08, 0.12, 0.13, "#5e3b22"), tr(0.13, 0.08, 0.12, 0.13, "#5e3b22"),
    b(-0.13, -0.02, 0.12, 0.05, 0.16, 0.05, "#5e3b22"), b(0.13, -0.02, 0.12, 0.05, 0.16, 0.05, "#5e3b22"),
  ]),
  kartuEmas: () => tegak([
    b(0, -0.06, 0.12, 0.34, 0.22, 0.025, "#e3b341"), b(0, -0.06, 0.14, 0.31, 0.19, 0.012, "#f2c93b"),
    b(0, 0.015, 0.15, 0.31, 0.045, 0.012, "#1b2f66"), b(-0.08, -0.11, 0.15, 0.14, 0.035, 0.012, "#7a5a10"),
    cy(0.1, -0.11, 0.15, 0.05, 0.015, "#fff3b0", [Math.PI / 2, 0, 0]),
  ]),
  hpBapak: () => tegak([
    b(0, -0.1, 0.12, 0.3, 0.54, 0.04, "#17171c"), b(0, -0.09, 0.145, 0.26, 0.47, 0.015, "#dff6ff", undefined, true),
    b(0, 0.1, 0.16, 0.26, 0.13, 0.012, "#1b7a43"), sp(0, -0.08, 0.16, 0.13, "#a5683b", 0.13, 0.03),
    b(0, -0.24, 0.16, 0.19, 0.15, 0.012, "#3a2f4a"), cy(-0.07, -0.31, 0.17, 0.055, 0.015, "#e8413c", [Math.PI/2,0,0]), cy(0.07, -0.31, 0.17, 0.055, 0.015, "#20bf8f", [Math.PI/2,0,0]),
  ]),
  hpIbu: () => tegak([
    b(0, -0.1, 0.12, 0.3, 0.54, 0.04, "#17171c"), b(0, -0.09, 0.145, 0.26, 0.47, 0.015, "#ffe3f0", undefined, true),
    b(0, 0.1, 0.16, 0.26, 0.13, 0.012, "#c7278f"), sp(0, -0.08, 0.16, 0.13, "#eabb8f", 0.13, 0.03),
    b(0, -0.24, 0.16, 0.19, 0.15, 0.012, "#8c1c5a"), cy(-0.07, -0.31, 0.17, 0.055, 0.015, "#e8413c", [Math.PI/2,0,0]), cy(0.07, -0.31, 0.17, 0.055, 0.015, "#20bf8f", [Math.PI/2,0,0]),
  ]),
};
const heldPrims = (name: string) => EXTRA_HELD[name]?.() ?? HANDHELD[name]?.make() ?? [];

const damp = (cur: number, tgt: number, k: number) => cur + (tgt - cur) * k;


function TextPlane({ w, h, pos, rot, draw }: { w: number; h: number; pos: [number, number, number]; rot?: [number, number, number]; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void }) {
  const tex = useMemo(() => canvasTex(512, Math.round((512 * h) / w), (c) => draw(c, 512, Math.round((512 * h) / w))), [w, h]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <mesh position={pos} rotation={rot ?? [0, 0, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} />
    </mesh>
  );
}

const suratDraw = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#1b2f66"; c.fillRect(0, 0, W, 74);
  c.fillStyle = "#fff6d8"; c.textAlign = "center"; c.font = "800 34px sans-serif";
  c.fillText("SURAT KEPUTUSAN", W / 2, 50);
  c.fillStyle = "#14233f"; c.font = "800 44px sans-serif";
  c.fillText("DIREKSI", W / 2, 140);
  c.fillStyle = "#8a8f98";
  [190, 228, 266].forEach((y, i) => c.fillRect(56, y, W - 112 - i * 60, 14));
  c.fillStyle = "#c8202a"; c.font = "900 56px sans-serif";
  c.fillText("FIKRI", W / 2, 392);
  c.fillStyle = "#14233f"; c.font = "800 40px sans-serif";
  c.fillText("diangkat menjadi", W / 2, 448);
  c.fillStyle = "#b8860b"; c.font = "900 66px sans-serif";
  c.fillText("MANAJER!", W / 2, 522);
  c.beginPath(); c.arc(W - 66, H - 58, 36, 0, 7); c.fillStyle = "#e3b341"; c.fill();
  c.fillStyle = "#7a5a10"; c.font = "900 44px sans-serif"; c.font = "900 32px sans-serif"; c.fillText("★", W - 66, H - 46);
};
const tagDraw = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#e3b341"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff6d8"; c.fillRect(14, 14, W - 28, H - 28);
  c.fillStyle = "#14233f"; c.textAlign = "center"; c.font = "900 70px sans-serif";
  c.fillText("MANAJER", W / 2, H / 2 + 34);
};

export function Actor({ look, frame, held = [], seed = 1, lantern = false, bags = false }: { look: Look; frame: () => ActorFrame; held?: string[]; seed?: number; lantern?: boolean; bags?: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const lieG = useRef<THREE.Group>(null!);
  const bodyG = useRef<THREE.Group>(null!);
  const headG = useRef<THREE.Group>(null!);
  const armLG = useRef<THREE.Group>(null!);
  const armRG = useRef<THREE.Group>(null!);
  const elbLG = useRef<THREE.Group>(null!);
  const elbRG = useRef<THREE.Group>(null!);
  const hipLG = useRef<THREE.Group>(null!);
  const hipRG = useRef<THREE.Group>(null!);
  const kneeLG = useRef<THREE.Group>(null!);
  const kneeRG = useRef<THREE.Group>(null!);
  const lidL = useRef<THREE.Mesh>(null!);
  const lidR = useRef<THREE.Mesh>(null!);
  const pupL = useRef<THREE.Group>(null!);
  const pupR = useRef<THREE.Group>(null!);
  const browL = useRef<THREE.Group>(null!);
  const browR = useRef<THREE.Group>(null!);
  const mouthOpen = useRef<THREE.Mesh>(null!);
  const mouthCurve = useRef<THREE.Mesh>(null!);
  const tearL = useRef<THREE.Mesh>(null!);
  const tearR = useRef<THREE.Mesh>(null!);
  const teeth = useRef<THREE.Mesh>(null!);
  const shadow = useRef<THREE.Mesh>(null!);
  const light = useRef<THREE.PointLight>(null);
  const hands = useRef<Record<string, THREE.Group | null>>({});
  const cur = useRef({ lid: 0.1, browY: 0, browRot: 0, smile: 0, open: 0, pupil: 1, aL: [0, 0.1, 0.1], aR: [0, 0.1, 0.1], yaw: 0, pitch: 0, sit: 0, lie: 0, lean: 0 });

  const o = look.outfit;
  const body = BODIES[look.body] ?? BODIES[0];
  const hair = hairById(look.hair);

  const m = useMemo(
    () => ({
      skin: mat(look.skin),
      skinDark: mat(new THREE.Color(look.skin).multiplyScalar(0.78).getStyle()),
      hair: mat(hair.color, { roughness: 0.6 }),
      brow: mat(hair.style.hijab ? "#2b1b14" : new THREE.Color(hair.color).multiplyScalar(0.8).getStyle()),
      top: mat(o.top),
      fore: mat(o.sleeves || o.acc?.includes("coat") ? o.top : look.skin),
      collar: mat(new THREE.Color(o.top).multiplyScalar(0.82).getStyle()),
      bottom: mat(o.bottom),
      leg: mat(o.shorts || o.skirt ? look.skin : o.bottom),
      shoe: mat(o.shoe),
      sole: mat("#f4f0e8"),
      white: mat("#fbfbf7", { roughness: 0.4 }),
      black: new THREE.MeshBasicMaterial({ color: "#120a08" }),
      mouth: new THREE.MeshBasicMaterial({ color: "#2a0d0c" }),
      lips: new THREE.MeshBasicMaterial({ color: "#9c3346" }),
      blush: new THREE.MeshBasicMaterial({ color: "#ff6b7a", transparent: true, opacity: 0.28 }),
      tear: new THREE.MeshBasicMaterial({ color: "#7fd4ff", transparent: true, opacity: 0.9 }),
      glass: mat("#111111", { roughness: 0.4 }),
      bag: mat("#6b4a5e", { transparent: true, opacity: 0.8 }),
      shadow: new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.3, depthWrite: false }),
    }),
    [look.skin, hair.color, hair.style.hijab, o],
  );

  const hat = useMemo(() => hatPrims(o.hat, o.hatColor), [o.hat, o.hatColor]);
  const acc = useMemo(() => accPrims(o), [o]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const f = frame();
    const s = f.s;
    const g = root.current;
    if (!s || s.hidden) {
      g.visible = false;
      shadow.current.visible = false;
      if (light.current) light.current.intensity = 0;
      return;
    }
    g.visible = true;
    shadow.current.visible = true;
    const t = f.t;
    const k = f.snap ? 1 : 1 - Math.exp(-dt * 13);
    const c = cur.current;

    g.position.set(s.p[0], s.p[1], s.p[2]);
    g.rotation.y = s.ry;
    const sc = s.scale ?? 1;
    g.scale.set(sc * body.w, sc * body.h, sc * body.w);
    shadow.current.position.set(s.p[0], (s.shadowY ?? s.p[1]) + 0.015, s.p[2]);
    shadow.current.scale.setScalar(sc * body.w);

    const walk = s.walk ?? 0;
    const ph = t * (walk > 1 ? 12 : 8.6) + seed;
    c.sit = damp(c.sit, s.sit ?? 0, k);
    c.lie = damp(c.lie, s.lie ?? 0, k);
    c.lean = damp(c.lean, s.lean ?? 0, k);
    lieG.current.rotation.x = -Math.PI * 0.5 * c.lie;
    lieG.current.position.y = c.lie * 0.3;
    bodyG.current.position.y = -c.sit * 0.1 + Math.abs(Math.sin(ph)) * 0.05 * walk + (s.bounce ?? 0) * Math.abs(Math.sin(t * 9 + seed)) * 0.16;
    bodyG.current.rotation.x = c.lean + Math.sin(t * 1.7 + seed) * 0.012;
    bodyG.current.rotation.z = Math.sin(ph) * 0.045 * walk;

    const sw = Math.sin(ph) * 0.7 * walk;
    const kneel = s.kneel ?? 0;
    const hipSit = s.hipPitch ?? Math.PI * 0.5;
    const kneeSit = s.kneeBend ?? Math.PI * 0.5;
    // berlutut melamar: lutut kiri di lantai (paha tegak, betis ke belakang
    // rata lantai), kaki kanan menapak di depan, badan tetap tegak.
    hipLG.current.rotation.x = sw - hipSit * c.sit * (1 - kneel) - 0.12 * kneel;
    hipRG.current.rotation.x = -sw - hipSit * c.sit * (1 - kneel) - 1.35 * kneel;
    kneeLG.current.rotation.x = Math.max(0, -Math.sin(ph + 0.6)) * 0.9 * walk + kneeSit * c.sit * (1 - kneel) + 1.45 * kneel;
    kneeRG.current.rotation.x = Math.max(0, Math.sin(ph + 0.6)) * 0.9 * walk + kneeSit * c.sit * (1 - kneel) + 1.35 * kneel;
    hipLG.current.rotation.z = (s.legSpread ?? 0) + 0.1 * kneel;
    hipRG.current.rotation.z = -(s.legSpread ?? 0) - 0.1 * kneel;

    const aL = s.armL ?? [Math.sin(ph + Math.PI) * 0.65 * walk, 0.12 + Math.sin(t * 1.4 + seed) * 0.03, 0.15 + walk * 0.4];
    const aR = s.armR ?? [Math.sin(ph) * 0.65 * walk, 0.12 + Math.sin(t * 1.4 + seed) * 0.03, 0.15 + walk * 0.4];
    for (let i = 0; i < 3; i++) {
      c.aL[i] = damp(c.aL[i], aL[i], k);
      c.aR[i] = damp(c.aR[i], aR[i], k);
    }
    armLG.current.rotation.set(-c.aL[0], s.armYawL ?? 0, c.aL[1]);
    armRG.current.rotation.set(-c.aR[0], s.armYawR ?? 0, -c.aR[1]);
    elbLG.current.rotation.x = -c.aL[2];
    elbRG.current.rotation.x = -c.aR[2];

    let yaw = 0;
    let pitch = 0;
    if (s.look) {
      const dx = s.look[0] - s.p[0];
      const dy = s.look[1] - (s.p[1] + 1.4 * body.h);
      const dz = s.look[2] - s.p[2];
      const co = Math.cos(s.ry);
      const si = Math.sin(s.ry);
      const lx = co * dx - si * dz;
      const lz = si * dx + co * dz;
      yaw = THREE.MathUtils.clamp(Math.atan2(lx, lz), -1.1, 1.1);
      pitch = THREE.MathUtils.clamp(Math.atan2(dy, Math.hypot(lx, lz)), -0.5, 0.5);
    }
    c.yaw = damp(c.yaw, yaw, k);
    c.pitch = damp(c.pitch, pitch, k);
    headG.current.rotation.set(-c.pitch + Math.sin(t * 1.3 + seed) * 0.015, c.yaw, (s.headTilt ?? 0) + Math.sin(t * 0.9 + seed) * 0.012);

    const mood = MOODS[s.mood ?? "neutral"];
    const talkAmt = f.talking ? (0.18 + 0.8 * Math.abs(Math.sin(t * 12.5) * Math.sin(t * 5.1 + 0.6))) * (1 - Math.abs(mood.smile) * 0.45) : 0;
    const bp = (t + seed * 0.9) % 3.9;
    const blink = bp < 0.16 ? Math.sin((bp / 0.16) * Math.PI) : 0;
    c.lid = damp(c.lid, mood.lid, k);
    c.browY = damp(c.browY, mood.browY, k);
    c.browRot = damp(c.browRot, mood.browRot, k);
    c.smile = damp(c.smile, mood.smile, k);
    c.open = damp(c.open, mood.open, k);
    c.pupil = damp(c.pupil, mood.pupil, k);

    const lid = Math.min(1, Math.max(-0.2, Math.max(c.lid, blink)));
    const lidAng = Math.asin(THREE.MathUtils.clamp(1 - 2 * lid, -1, 1));
    for (const ref of [lidL, lidR]) {
      ref.current.rotation.x = -lidAng;
      ref.current.visible = lid > 0.03;
    }
    for (const p of [pupL.current, pupR.current]) {
      p.scale.setScalar(c.pupil);
      p.position.x = Math.sin(t * 0.8 + seed) * 0.008 + c.yaw * 0.02 + (mood.pupilX ?? 0);
      p.position.y = c.pitch * 0.03;
    }
    const tearAmt = mood.tear ?? 0;
    for (const [tr2, sd] of [[tearL.current, 1], [tearR.current, -1]] as const) {
      if (!tr2) continue;
      const flow = (t * 0.9 + seed + (sd > 0 ? 0 : 0.45)) % 1;
      tr2.visible = tearAmt > 0;
      tr2.scale.set(0.035, 0.05 + flow * 0.16, 0.02);
      tr2.position.set(sd * eyeX, -0.06 - flow * 0.14, 0.36);
    }
    if (m.blush) m.blush.opacity = mood.blush ?? 0.28;
    for (const [br, side] of [[browL.current, 1], [browR.current, -1]] as const) {
      br.position.y = 0.16 + c.browY;
      br.rotation.z = side * c.browRot;
    }
    const openAmt = Math.min(1, Math.max(c.open, talkAmt * 0.85));
    const sm = c.smile;
    const showOpen = openAmt > 0.06;
    mouthOpen.current.visible = showOpen;
    mouthOpen.current.scale.set(0.05 + 0.04 * openAmt + Math.max(0, sm) * 0.04, 0.012 + openAmt * 0.075, 0.02);
    mouthOpen.current.position.y = -0.2 - openAmt * 0.03;
    teeth.current.visible = showOpen && sm > 0.55;
    teeth.current.scale.set(0.074 * (0.8 + sm * 0.3), 0.022, 0.02);
    teeth.current.position.set(0, -0.203 + 0.02 * openAmt, 0.002);
    mouthCurve.current.visible = !showOpen || Math.abs(sm) > 0.1;
    mouthCurve.current.scale.set(1, Math.max(0.02, Math.abs(sm)) * 0.85, 1);
    mouthCurve.current.rotation.z = sm >= 0 ? Math.PI : 0;
    mouthCurve.current.position.y = -0.18 + (sm >= 0 ? 0 : -0.04) - (showOpen ? openAmt * 0.07 : 0);

    for (const [key, gr] of Object.entries(hands.current)) {
      const [side, name] = key.split(":");
      if (gr) gr.visible = (side === "R" ? s.propR : s.propL) === name;
    }
    if (light.current) light.current.intensity = s.propR === "lantern" || s.propL === "lantern" ? 3.5 + Math.sin(t * 9) * 0.25 : 0;
  });

  const eyeX = 0.15;
  const glasses = o.acc?.includes("glasses");

  const arm = (side: 1 | -1) => (
    <group ref={side === 1 ? armLG : armRG} position={[side * 0.29, 0.97, 0]}>
      <Part shape="capsule" a={[0.075, 0.14]} m={m.top} pos={[0, -0.14, 0]} t={0.013} />
      <group ref={side === 1 ? elbLG : elbRG} position={[0, -0.3, 0]}>
        <Part shape="capsule" a={[0.067, 0.12]} m={m.fore} pos={[0, -0.12, 0]} t={0.013} />
        <group position={[0, -0.27, 0]}>
          <Part shape="sphere" a={[0.075, 14, 10]} m={m.skin} t={0.013} />
          {held.map((name) => {
            const id = (side === 1 ? "L:" : "R:") + name;
            return (
              <group key={id} visible={false} ref={(el) => void (hands.current[id] = el)}>
                <Prims list={heldPrims(name)} />
                {name === "surat" && <TextPlane w={0.6} h={0.76} pos={[0, -0.135, -0.16]} rot={[Math.PI / 2, 0, 0]} draw={suratDraw} />}
                {name === "nametag" && <TextPlane w={0.36} h={0.12} pos={[0, -0.135, -0.1]} rot={[Math.PI / 2, 0, 0]} draw={tagDraw} />}
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );

  const leg = (side: 1 | -1) => (
    <group ref={side === 1 ? hipLG : hipRG} position={[side * 0.12, 0.56, 0]}>
      <Part shape="capsule" a={[0.098, 0.12]} m={o.skirt ? m.leg : m.bottom} pos={[0, -0.15, 0]} scale={o.skirt ? [0.8, 1, 0.8] : 1} t={0.013} />
      <group ref={side === 1 ? kneeLG : kneeRG} position={[0, -0.29, 0]}>
        <Part shape="capsule" a={[o.shorts || o.skirt ? 0.075 : 0.09, 0.1]} m={m.leg} pos={[0, -0.13, 0]} t={0.013} />
        <Part shape="sphere" a={[0.115, 16, 10]} m={m.shoe} pos={[0, -0.26, 0.05]} scale={[0.95, 0.62, 1.45]} t={0.013} />
        <mesh position={[0, -0.305, 0.055]} scale={[0.95, 0.22, 1.5]} material={m.sole}>
          <sphereGeometry args={[0.112, 14, 8]} />
        </mesh>
      </group>
    </group>
  );

  return (
    <>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow} visible={false}>
        <circleGeometry args={[0.45, 24]} />
      </mesh>
      <group ref={root} visible={false}>
        <group ref={lieG}>
          <group ref={bodyG}>
            <Part shape="capsule" a={[0.225, 0.14]} m={m.top} pos={[0, 0.78, 0]} scale={[1.05, 1, 0.86]} t={0.014} />
            {o.skirt && <Part shape="cyl" a={[0.22, 0.38, 0.38, 24]} m={m.bottom} pos={[0, 0.47, 0]} scale={[1, 1, 0.9]} t={0.013} />}
            <mesh position={[0, 1.03, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={m.collar}>
              <torusGeometry args={[0.13, 0.038, 8, 20]} />
            </mesh>
            <Prims list={acc} />
            {o.acc?.includes("nametagManajer") && <TextPlane w={0.36} h={0.12} pos={[0.14, 0.9, 0.25]} draw={tagDraw} />}
            {lantern && <pointLight ref={light} position={[-0.35, 0.3, 0.2]} color="#ffcb7a" intensity={0} distance={7} decay={1.6} />}
            {arm(1)}
            {arm(-1)}
            {leg(1)}
            {leg(-1)}
            <group ref={headG} position={[0, 1.38, 0]}>
              <group scale={body.head}>
                <Part shape="sphere" a={[0.4, 32, 22]} m={m.skin} scale={[1.04, 0.96, 0.96]} t={0.016} />
                <Part shape="sphere" a={[0.07, 12, 8]} m={m.skin} pos={[0.41, -0.02, 0]} t={0.01} />
                <Part shape="sphere" a={[0.07, 12, 8]} m={m.skin} pos={[-0.41, -0.02, 0]} t={0.01} />
                <mesh position={[0, -0.06, 0.385]} material={m.skinDark} scale={[1.1, 0.85, 0.8]}>
                  <sphereGeometry args={[0.045, 12, 8]} />
                </mesh>
                {([1, -1] as const).map((sd) => (
                  <group key={sd} position={[sd * eyeX, 0.04, 0.335]}>
                    <mesh material={m.white} scale={[1, 1.08, 0.5]}>
                      <sphereGeometry args={[0.092, 20, 14]} />
                    </mesh>
                    <group ref={sd === 1 ? pupL : pupR} position={[0, 0, 0.03]}>
                      <mesh material={m.black} position={[0, 0, 0.012]} scale={[1, 1.15, 0.4]}>
                        <sphereGeometry args={[0.05, 14, 10]} />
                      </mesh>
                      <mesh material={m.white} position={[0.016, 0.02, 0.03]}>
                        <sphereGeometry args={[0.011, 8, 6]} />
                      </mesh>
                    </group>
                    <group scale={[1.1, 1.19, 1.1]}>
                      <mesh ref={sd === 1 ? lidL : lidR} material={m.skin}>
                        <sphereGeometry args={[0.092, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                      </mesh>
                    </group>
                    {look.gender === "w" && (
                      <mesh material={m.black} position={[sd * 0.078, 0.062, 0.03]} rotation={[0, 0, sd * -0.9]}>
                        <boxGeometry args={[0.012, 0.055, 0.012]} />
                      </mesh>
                    )}
                    {bags && (
                      <mesh material={m.bag} position={[0, -0.1, 0.012]} scale={[0.1, 0.03, 0.02]}>
                        <sphereGeometry args={[1, 12, 8]} />
                      </mesh>
                    )}
                  </group>
                ))}
                {[-1, 1].map((sd) => (
                    <mesh key={sd} position={[sd * 0.24, -0.11, 0.318]} rotation={[0, sd * 0.65, 0]} scale={[1, 0.6, 1]} material={m.blush}>
                      <circleGeometry args={[0.062, 16]} />
                    </mesh>
                  ))}
                {([1, -1] as const).map((sd) => (
                  <group key={sd} ref={sd === 1 ? browL : browR} position={[sd * eyeX, 0.16, 0.36]}>
                    <mesh material={m.brow} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.7]}>
                      <capsuleGeometry args={[look.gender === "w" ? 0.014 : 0.022, 0.085, 4, 8]} />
                    </mesh>
                  </group>
                ))}
                {([1, -1] as const).map((sd) => (
                  <mesh key={"tear" + sd} ref={sd === 1 ? tearL : tearR} visible={false} material={m.tear}>
                    <sphereGeometry args={[1, 10, 8]} />
                  </mesh>
                ))}
                <group position={[0, 0, 0.36]}>
                  <mesh ref={mouthOpen} material={m.mouth}>
                    <sphereGeometry args={[1, 16, 10]} />
                  </mesh>
                  <mesh ref={teeth} material={m.white}>
                    <sphereGeometry args={[1, 12, 8]} />
                  </mesh>
                  <mesh ref={mouthCurve} material={look.gender === "w" ? m.lips : m.mouth}>
                    <torusGeometry args={[0.055, look.gender === "w" ? 0.012 : 0.0075, 6, 20, Math.PI]} />
                  </mesh>
                </group>
                {!(o.hat === "astro") && <Hair style={hair.style} m={m.hair} />}
                <Prims list={hat} />
                {glasses && (
                  <group position={[0, 0.04, 0.4]}>
                    {[1, -1].map((sd) => (
                      <group key={sd}>
                        <mesh position={[sd * eyeX, 0, 0]} material={m.glass}>
                          <torusGeometry args={[0.112, 0.013, 8, 28]} />
                        </mesh>
                        <mesh position={[sd * 0.265, 0, -0.11]} rotation={[Math.PI / 2, 0, 0]} material={m.glass}>
                          <cylinderGeometry args={[0.01, 0.01, 0.22, 6]} />
                        </mesh>
                      </group>
                    ))}
                    <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={m.glass}>
                      <cylinderGeometry args={[0.012, 0.012, 0.09, 6]} />
                    </mesh>
                  </group>
                )}
              </group>
            </group>
          </group>
        </group>
      </group>
    </>
  );
}
