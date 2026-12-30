import * as THREE from "three";
import type { Prim } from "@/lib/prims";

const geos = {
  b: new THREE.BoxGeometry(1, 1, 1),
  c: new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
  s: new THREE.SphereGeometry(0.5, 16, 12),
  k: new THREE.ConeGeometry(0.5, 1, 16),
  t: new THREE.TorusGeometry(0.45, 0.06, 8, 24),
};

const cache = new Map<string, THREE.Material>();
function material(c: string, glow?: boolean) {
  const key = c + (glow ? "g" : "");
  let m = cache.get(key);
  if (!m) {
    m = glow ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshBasicMaterial({ color: c });
    cache.set(key, m);
  }
  return m;
}

export function Prims({ list }: { list: Prim[] }) {
  return (
    <>
      {list.map((q, i) => (
        <mesh key={i} geometry={geos[q.s]} material={material(q.c, q.g)} position={q.p} scale={q.z} rotation={q.r ?? [0, 0, 0]} />
      ))}
    </>
  );
}
