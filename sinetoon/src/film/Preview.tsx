"use client";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Look } from "@/lib/characters";
import { buildSet, PLACES, TIMES } from "@/lib/places";
import { at, cy, type Prim } from "@/lib/prims";
import { PROPS } from "@/lib/props";
import { Actor } from "./Actor";
import { Prims } from "./Prims";

/** Seret untuk memutar. */
function useDrag() {
  const angle = useRef({ y: 0, dragging: false, x: 0, touched: false });
  return {
    angle,
    handlers: {
      onPointerDown: (e: React.PointerEvent) => Object.assign(angle.current, { dragging: true, touched: true, x: e.clientX }),
      onPointerUp: () => (angle.current.dragging = false),
      onPointerLeave: () => (angle.current.dragging = false),
      onPointerMove: (e: React.PointerEvent) => {
        const a = angle.current;
        if (!a.dragging) return;
        a.y += (e.clientX - a.x) * 0.01;
        a.x = e.clientX;
      },
    },
  };
}

function Figure({ look, hand, angle }: { look: Look; hand?: string; angle: ReturnType<typeof useDrag>["angle"] }) {
  const time = useRef(0);
  useFrame((_, dt) => {
    time.current += dt;
  });
  const frame = useCallback(() => {
    const t = time.current;
    const ry = angle.current.touched ? angle.current.y : Math.sin(t * 0.6) * 0.6;
    const wave = t % 7 > 5;
    return {
      s: { p: [0, 0, 0] as [number, number, number], ry, mood: "smile" as const, propR: hand, armR: wave ? ([0.3, 2.5 + Math.sin(t * 9) * 0.3, 0.35] as [number, number, number]) : hand ? ([0.9, 0.2, 0.8] as [number, number, number]) : undefined },
      t,
      talking: false,
      snap: false,
    };
  }, [hand, angle]);
  const held = useMemo(() => (hand ? [hand] : []), [hand]);
  return <Actor key={JSON.stringify(look) + hand} look={look} frame={frame} held={held} />;
}

function Cam({ pos, look }: { pos: [number, number, number]; look: [number, number, number] }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const k = aspect < 1.3 ? 1 + (1.3 - aspect) * 0.7 : 1;
    camera.position.set(look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k);
    camera.lookAt(...look);
  });
  return null;
}

export function CharacterPreview({ look, hand, objects = [] }: { look: Look; hand?: string; objects?: string[] }) {
  const { angle, handlers } = useDrag();
  const set = useMemo(() => {
    const spots: [number, number, number][] = [[-1.9, -1.2, 0.4], [1.9, -1.2, -0.4], [0, -2.6, 0]];
    const out: Prim[] = [cy(0, -0.06, 0, 2, 0.1, "#334155"), cy(0, -0.075, 0, 2.2, 0.08, "#f59e0b")];
    objects.forEach((o, i) => PROPS[o] && out.push(...at(PROPS[o].make(), spots[i % 3][0], 0, spots[i % 3][1], spots[i % 3][2], o === "pesawat" || o === "roket" ? 0.4 : 0.72)));
    return out;
  }, [objects]);
  return (
    <div className="h-full w-full cursor-grab touch-pan-y" {...handlers}>
      <Canvas flat dpr={[1, 1.6]} camera={{ fov: 36 }}>
        <Cam pos={objects.length ? [0, 2.1, 6.2] : [0, 1.5, 4.4]} look={[0, 1, 0]} />
        <ambientLight intensity={1.4} />
        <directionalLight position={[3, 5, 6]} intensity={1.4} />
        <Prims list={set} />
        <Figure look={look} hand={hand} angle={angle} />
      </Canvas>
    </div>
  );
}

function Turn({ angle, children }: { angle: ReturnType<typeof useDrag>["angle"]; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    ref.current.rotation.y = angle.current.touched ? Math.max(-0.9, Math.min(0.9, angle.current.y * 0.4)) : Math.sin(clock.elapsedTime * 0.3) * 0.22;
  });
  return <group ref={ref}>{children}</group>;
}

export function SetPreview({ place, style, time, interior }: { place: number; style: number; time: number; interior: boolean }) {
  const { angle, handlers } = useDrag();
  const list = useMemo(() => buildSet(place, style, interior), [place, style, interior]);
  const tm = TIMES[time];
  const horror = style === 1;
  return (
    <div className="h-full w-full cursor-grab touch-pan-y" {...handlers} aria-label={PLACES[place].name}>
      <Canvas flat dpr={[1, 1.6]} camera={{ fov: 46, far: 200 }}>
        <color attach="background" args={[interior ? "#0d0d12" : tm.sky]} />
        <Cam pos={interior ? [0, 3.3, 9] : [3, 4.2, 12]} look={interior ? [0, 1.5, -1.5] : [0, 2.2, -4]} />
        <ambientLight color={interior ? (horror ? "#9a8ad0" : "#fff4e6") : tm.amb[0]} intensity={interior ? (horror ? 0.9 : 1.35) : tm.amb[1]} />
        <directionalLight color={interior ? "#fff0d8" : tm.sun[0]} intensity={interior ? (horror ? 0.6 : 1.1) : tm.sun[1]} position={interior ? [2, 6, 7] : tm.sun[2]} />
        {(interior || tm.night) && <pointLight position={[-3, 2.8, 0]} distance={14} decay={1.2} intensity={6} color={horror ? "#69ff8f" : "#ffd9a0"} />}
        {(interior || tm.night) && <pointLight position={[3, 2.8, 0]} distance={14} decay={1.2} intensity={5} color={horror ? "#b050ff" : "#fff0d8"} />}
        <Turn angle={angle}>
          <Prims list={list} />
        </Turn>
      </Canvas>
    </div>
  );
}
