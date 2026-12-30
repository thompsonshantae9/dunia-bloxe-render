import { useMemo } from "react";
import * as THREE from "three";
import { Part, outlineMat } from "@/film-asli/toon";
import { rng } from "@/lib/rng";
import type { HairStyle } from "@/lib/hair";

type V = [number, number, number];

function Cap({ m, tilt, len, r = 0.418 }: { m: THREE.Material; tilt: number; len: number; r?: number }) {
  return (
    <group position={[0, 0, -0.015]} rotation={[-tilt, 0, 0]} scale={[1.04, 0.97, 0.97]}>
      <mesh material={m}>
        <sphereGeometry args={[r, 28, 16, 0, Math.PI * 2, 0, len]} />
      </mesh>
      <mesh material={outlineMat}>
        <sphereGeometry args={[r + 0.012, 28, 16, 0, Math.PI * 2, 0, len]} />
      </mesh>
    </group>
  );
}

export function Hair({ style, m }: { style: HairStyle; m: THREE.Material }) {
  const S = (p: V, r: number, scale?: V, rot?: V, key?: string | number) => <Part key={key} shape="sphere" a={[r, 14, 10]} m={m} t={0.008} pos={p} scale={scale} rot={rot} />;
  const C = (p: V, r: number, h: number, rot?: V, key?: string | number) => <Part key={key} shape="cone" a={[r, h, 8]} m={m} t={0.008} pos={p} rot={rot} />;
  const L = (p: V, r: number, h: number, rot?: V, scale?: V, key?: string | number) => <Part key={key} shape="capsule" a={[r, h]} m={m} t={0.01} pos={p} rot={rot} scale={scale} />;

  const curls = useMemo(() => {
    if (!style.curl && !style.afro) return [] as V[];
    const r = rng(7);
    const rad = style.afro ? 0.5 : 0.43;
    const out: V[] = [];
    for (let i = 0; i < 260 && out.length < (style.afro ? 60 : 36); i++) {
      const u = r() * 2 - 1;
      const a = r() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      const x = q * Math.cos(a) * rad;
      const y = u * rad;
      const z = q * Math.sin(a) * rad;
      if (y < -0.12) continue;
      if (z > 0.17 && y < 0.27) continue; // wajah tetap terlihat
      out.push([x, y + (style.afro ? 0.05 : 0), z - 0.02]);
    }
    return out;
  }, [style]);

  const sideLen = style.side ?? 0;
  const backLen = style.back ?? 0;
  const cap = style.cap ?? 1;

  if (style.hijab) {
    return (
      <group>
        <Cap m={m} tilt={1.05} len={2.2} r={0.445} />
        <group position={[0, 0.0, 0.2]}>
          <mesh material={m} scale={[1.02, 1.04, 1]}>
            <torusGeometry args={[0.37, 0.07, 10, 36]} />
          </mesh>
        </group>
        <Part shape="cyl" a={[0.22, 0.42, 0.34, 24]} m={m} pos={[0, -0.4, -0.05]} scale={[1, 1, 0.85]} t={0.012} />
        {backLen > 1 && L([0.26, -0.55, 0.1], 0.09, 0.42, [0, 0, 0.16], [1, 1, 0.6])}
      </group>
    );
  }

  return (
    <group>
      {cap > 0 && <Cap m={m} tilt={0.85} len={1.72} r={cap < 0.5 ? 0.406 : 0.42} />}
      {style.fringe === "flat" && [-0.24, -0.12, 0, 0.12, 0.24].map((x) => S([x, 0.265 - Math.abs(x) * 0.2, 0.31 - Math.abs(x) * 0.28], 0.085, [1, 0.9, 0.62], undefined, x))}
      {style.fringe === "side" && [-0.22, -0.08, 0.07, 0.22].map((x, i) => S([x, 0.3 - i * 0.024 - Math.abs(x) * 0.12, 0.3 - Math.abs(x) * 0.28], 0.1, [1.2, 0.65, 0.68], [0, 0, -0.35], x))}
      {style.fringe === "spiky" && [-0.24, -0.12, 0, 0.12, 0.24].map((x) => C([x, 0.28 - Math.abs(x) * 0.25, 0.32 - Math.abs(x) * 0.3], 0.065, 0.13, [Math.PI - 0.35, 0, x * 0.8], x))}
      {style.fringe === "curtain" && [-1, 1].map((d) => S([d * 0.19, 0.22, 0.28], 0.12, [1.25, 0.75, 0.65], [0, 0, -d * 0.75], d))}
      {style.fringe === "swoop" && (
        <>
          {S([-0.07, 0.3, 0.27], 0.17, [1.55, 0.6, 0.75], [0, 0, 0.28])}
          {S([0.24, 0.19, 0.23], 0.1, [0.8, 1.1, 0.7], [0, 0, 0.5])}
        </>
      )}
      {sideLen > 0 && [-1, 1].map((d) => L([d * 0.385, -0.06 - sideLen * 0.14, -0.05], 0.085, 0.12 + sideLen * 0.34, [0, 0, d * 0.07], [0.9, 1, 1.35], d))}
      {backLen > 0 && L([0, -0.03 - backLen * 0.19, -0.25], 0.22, 0.08 + backLen * 0.3, [0.06, 0, 0], [1.55, 1, 0.55])}
      {style.top === "spike" &&
        [[0, 0.45, 0.08, -0.1], [-0.2, 0.4, 0.1, 0.55], [0.2, 0.4, 0.1, -0.55], [0.07, 0.45, -0.14, -0.2], [-0.12, 0.44, -0.12, 0.35], [0.33, 0.27, -0.08, -1.1], [-0.33, 0.27, -0.08, 1.1]].map((p, i) =>
          C([p[0], p[1], p[2]], 0.095, 0.3, [p[2] * 1.5, 0, p[3]], i),
        )}
      {style.top === "quiff" && (
        <>
          {S([0, 0.41, 0.17], 0.2, [1.25, 0.85, 1])}
          {S([0.04, 0.47, 0.03], 0.15, [1.2, 0.8, 1.2])}
        </>
      )}
      {style.top === "mohawk" && [0.22, 0.11, 0, -0.11, -0.22].map((z, i) => C([0, 0.47 - Math.abs(z) * 0.45, z], 0.07, 0.3 - Math.abs(z) * 0.3, [z * 2.2, 0, 0], i))}
      {style.top === "flattop" && <Part shape="cyl" a={[0.27, 0.25, 0.14, 20]} m={m} pos={[0, 0.39, 0]} scale={[1.1, 1, 0.9]} t={0.01} />}
      {style.top === "messy" && (
        <>
          {C([0.1, 0.43, -0.03], 0.075, 0.2, [0.2, 0, -0.5])}
          {C([-0.09, 0.44, -0.07], 0.075, 0.22, [0.1, 0, 0.45])}
          {S([-0.14, 0.34, 0.2], 0.12, [1.1, 0.8, 0.9])}
          {S([0.16, 0.34, 0.16], 0.11, [1.1, 0.8, 0.9])}
        </>
      )}
      {style.bun === 1 && S([0, 0.45, -0.12], 0.17)}
      {style.bun === 2 && [-1, 1].map((d) => S([d * 0.29, 0.36, -0.05], 0.13, undefined, undefined, d))}
      {style.tail === "back" && L([0, -0.18, -0.49], 0.1, 0.36, [0.32, 0, 0])}
      {style.tail === "high" && (
        <>
          {S([0, 0.33, -0.34], 0.1)}
          {L([0, 0.08, -0.54], 0.095, 0.42, [0.42, 0, 0])}
        </>
      )}
      {style.tail === "twin" && [-1, 1].map((d) => L([d * 0.52, -0.12, -0.08], 0.095, 0.34, [0, 0, d * 0.35], undefined, d))}
      {style.tail === "side" && L([0.43, -0.27, 0.06], 0.11, 0.36, [0, 0, 0.14])}
      {style.tail === "braid" && [0, 1, 2, 3, 4].map((i) => S([(i % 2 ? 0.02 : -0.02), -0.16 - i * 0.12, -0.4 - i * 0.015], 0.1 - i * 0.009, [1, 1.1, 0.8], undefined, i))}
      {style.tail === "twinbraid" && [-1, 1].flatMap((d) => [0, 1, 2, 3].map((i) => S([d * (0.37 + i * 0.012), -0.15 - i * 0.12, 0.03], 0.09 - i * 0.008, [1, 1.15, 1], undefined, d + "-" + i)))}
      {curls.map((p, i) => S(p, style.afro ? 0.115 : 0.068, undefined, undefined, "c" + i))}
    </group>
  );
}
