import * as THREE from 'three';
import type { ReactNode } from 'react';

export const OUTLINE_COLOR = '#140b09';
export const outlineMat = new THREE.MeshBasicMaterial({ color: OUTLINE_COLOR, side: THREE.BackSide });

export function mat(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const { roughness: _r, metalness: _m, ...rest } = opts as Record<string, unknown>; return new THREE.MeshBasicMaterial({ color, ...(rest as object) });
}

type Shape = 'sphere' | 'capsule' | 'cyl' | 'cone';

function Geo({ shape, a, t }: { shape: Shape; a: number[]; t: number }) {
  switch (shape) {
    case 'sphere':
      return <sphereGeometry args={[a[0] + t, a[1] ?? 20, a[2] ?? 14]} />;
    case 'capsule':
      return <capsuleGeometry args={[a[0] + t, a[1], 6, a[2] ?? 14]} />;
    case 'cyl':
      return <cylinderGeometry args={[a[0] + t, a[1] + t, a[2], a[3] ?? 20]} />;
    case 'cone':
      return <coneGeometry args={[a[0] + t, a[1], a[2] ?? 16]} />;
  }
}

interface PartProps {
  shape: Shape;
  a: number[];
  m: THREE.Material;
  t?: number;
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number] | number;
  children?: ReactNode;
}

/** Mesh with an inverted-hull black outline, like the cartoon look of the reference. */
export function Part({ shape, a, m, t = 0.014, pos, rot, scale, children }: PartProps) {
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh material={m}>
        <Geo shape={shape} a={a} t={0} />
      </mesh>
      {t > 0 && (
        <mesh material={outlineMat}>
          <Geo shape={shape} a={a} t={t} />
        </mesh>
      )}
      {children}
    </group>
  );
}

export function Box({
  size,
  m,
  pos,
  rot,
}: {
  size: [number, number, number];
  m: THREE.Material;
  pos?: [number, number, number];
  rot?: [number, number, number];
}) {
  return (
    <mesh position={pos} rotation={rot} material={m}>
      <boxGeometry args={size} />
    </mesh>
  );
}

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  draw(c);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}
