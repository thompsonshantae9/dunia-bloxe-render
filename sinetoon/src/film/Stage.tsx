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
  if (story.sceneLen) {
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
  if (place.id === story.prof.place) {
    // objek produksi khas profesi
    const spots: [number, number, number][] = sc.interior ? [[-2.5, -1.5, 0.35], [2.6, -1.6, -0.35], [0.2, -2.8, 0]] : [[-2.7, -0.9, 0.35], [2.8, -0.8, -0.35], [0.8, -3, 0]];
    story.prof.objects.forEach((o, i) => {
      if (!PROPS[o] || (!sc.interior && !OUTDOOR.has(o))) return;
      const [x, z, ry] = spots[i % 3];
      out.push(...at(PROPS[o].make(), x, o === "chandelier" ? 3 : 0, z, ry, o === "pesawat" || o === "roket" ? 0.55 : 0.9));
    });
  }
  if (!sc.interior && (key === "es" || key === "bakso")) out.push(...(sc.acts.H === "push" ? [] : at(PROPS[key === "es" ? "gerobakEs" : "gerobakBakso"].make(), -2.4, 0, -0.2, 0.25)));
  (["H", "P", "T"] as Role[]).forEach((r) => {
    const v = sc.acts[r];
    const [x, , z] = MARKS[r].p;
    if (v === "sit" || v === "write") out.push(b(x, 0.34, z - 0.12, 0.5, 0.08, 0.45, "#8a5a35"), cy(x, 0.16, z - 0.12, 0.12, 0.32, "#5e3b22"));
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
    const camKind = sc.cam === "dialog" ? (groupAct && line?.who !== "T" ? "two" : line?.who === "H" ? "hero" : line?.who === "P" ? "partner" : line?.who === "T" ? "third" : "two") : sc.cam;
    const k = camera(camKind, u, hx);
    const aspect = size.width / size.height;
    const pull = aspect < 1 ? 1 + (1 - aspect) * pullK : 1;
    const t = clock.time;
    const shake = sc.cam === "chase" || story.mood === "aksi" ? 0.014 : 0.004;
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
      // saling memandang
      const speaker = line && line.who !== "N" && line.who !== role ? (line.who as Role) : role === "H" ? "P" : "H";
      if (!s.walk && !s.lie && scn.acts[speaker] !== "hidden") {
        const o = MARKS[speaker].p;
        // menoleh ke lawan bicara, tetap terlihat kamera
        s.look = [o[0] * 0.7, 1.4, o[2] + 2.4];
      }
      return { s, t, talking, snap: lt < 0.12 };
    },
    [story, clock],
  );
  const frames = useMemo(() => ({ H: frameFor("H"), P: frameFor("P"), T: frameFor("T") }), [frameFor]);
  const held = useMemo(() => Array.from(new Set([story.prof.hand, "phone", "piala", "kapur", "buku", "bunga", "uangLembar", "mangkuk", "esCone", "borgol", "kotakCincin", "foto", "amplop", "amplopEmas", "surat", "kunciBesar", "map", "nametag", "tasNenek", "kartuEmas"])), [story]);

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
      <Prims list={extra} />
      {!sc.interior && <Sign text={PLACES[sc.place].sign} />}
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
