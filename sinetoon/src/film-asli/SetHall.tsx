import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, canvasTex, mat } from './toon';
import { store } from './store';
import { doorAngle } from './timeline';

const DOOR_W = 1.0;
const DOOR_H = 2.2;
const WALL_H = 2.9;
const WAIN = 1.1;

function WallRun({ x0, x1, m }: { x0: number; x1: number; m: { teal: THREE.Material; cream: THREE.Material; trim: THREE.Material; base: THREE.Material } }) {
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  return (
    <group>
      <Box size={[w, WAIN, 0.14]} m={m.teal} pos={[cx, WAIN / 2, -1.57]} />
      <Box size={[w, WALL_H - WAIN, 0.14]} m={m.cream} pos={[cx, WAIN + (WALL_H - WAIN) / 2, -1.57]} />
      <Box size={[w, 0.05, 0.17]} m={m.trim} pos={[cx, WAIN, -1.55]} />
      <Box size={[w, 0.14, 0.17]} m={m.base} pos={[cx, 0.07, -1.55]} />
    </group>
  );
}

function Door({ x, name, matName }: { x: number; name: 'odi' | 'fikri'; matName: string }) {
  const hinge = useRef<THREE.Group>(null!);
  const m = useMemo(
    () => ({
      leaf: mat('#8a4b22'),
      panel: mat('#b36a35'),
      frame: mat('#5b2f17'),
      knob: mat('#e3b341', { metalness: 0.5, roughness: 0.35 }),
      mat: mat(matName),
    }),
    [matName],
  );
  useFrame(() => {
    hinge.current.rotation.y = doorAngle(name, store.frame.t);
  });
  return (
    <group position={[x, 0, 0]}>
      {/* frame */}
      <Box size={[0.12, DOOR_H + 0.1, 0.22]} m={m.frame} pos={[-DOOR_W / 2 - 0.06, DOOR_H / 2, -1.52]} />
      <Box size={[0.12, DOOR_H + 0.1, 0.22]} m={m.frame} pos={[DOOR_W / 2 + 0.06, DOOR_H / 2, -1.52]} />
      <Box size={[DOOR_W + 0.24, 0.14, 0.22]} m={m.frame} pos={[0, DOOR_H + 0.07, -1.52]} />
      <group ref={hinge} position={[-DOOR_W / 2 + 0.01, 0, -1.56]}>
        <Box size={[DOOR_W - 0.02, DOOR_H, 0.07]} m={m.leaf} pos={[DOOR_W / 2 - 0.01, DOOR_H / 2, 0]} />
        <Box size={[0.36, 0.8, 0.02]} m={m.panel} pos={[0.26, 1.62, 0.04]} />
        <Box size={[0.36, 0.8, 0.02]} m={m.panel} pos={[0.7, 1.62, 0.04]} />
        <Box size={[0.36, 0.8, 0.02]} m={m.panel} pos={[0.26, 0.6, 0.04]} />
        <Box size={[0.36, 0.8, 0.02]} m={m.panel} pos={[0.7, 0.6, 0.04]} />
        <mesh position={[0.86, 1.05, 0.09]} material={m.knob}>
          <sphereGeometry args={[0.055, 14, 10]} />
        </mesh>
        <mesh position={[0.86, 1.05, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={m.knob}>
          <cylinderGeometry args={[0.025, 0.025, 0.08, 8]} />
        </mesh>
        <mesh position={[0.86, 1.05, -0.06]} material={m.knob}>
          <sphereGeometry args={[0.05, 14, 10]} />
        </mesh>
      </group>
      {/* mat */}
      <Box size={[1.15, 0.025, 0.7]} m={m.mat} pos={[0, 0.013, -0.85]} />
    </group>
  );
}

export function SetHall() {
  const m = useMemo(
    () => ({
      teal: mat('#1f8584'),
      cream: mat('#f3e2b1'),
      trim: mat('#f8efd0'),
      base: mat('#6b3d22'),
      ceil: mat('#f7efd9'),
      beam: mat('#5a3320'),
      floor: mat('#ffffff', {
        map: canvasTex(
          256,
          256,
          (c) => {
            const cols = ['#f7dcc0', '#f0cba5', '#f4d4b2', '#ebbd93'];
            for (let i = 0; i < 4; i++) {
              c.fillStyle = cols[i];
              c.fillRect((i % 2) * 128, Math.floor(i / 2) * 128, 128, 128);
            }
            c.strokeStyle = '#d4a67e';
            c.lineWidth = 4;
            c.strokeRect(0, 0, 256, 256);
            c.beginPath();
            c.moveTo(128, 0);
            c.lineTo(128, 256);
            c.moveTo(0, 128);
            c.lineTo(256, 128);
            c.stroke();
          },
          [8, 2],
        ),
        roughness: 0.55,
      }),
      glass: new THREE.MeshBasicMaterial({ color: '#cfe8f4' }),
      lamp: new THREE.MeshBasicMaterial({ color: '#fff4cf' }),
      red: new THREE.MeshBasicMaterial({ color: '#ff3b30' }),
      white: mat('#f5f5f0'),
      frame: mat('#6b3d22'),
      green: mat('#3c9a52'),
      pot: mat('#b5532e'),
      shoe: mat('#2a3a70'),
      bedG: mat('#3a9b6d'),
      bedW: mat('#f1ead2'),
      room2: mat('#f0e0b0'),
      room2b: mat('#2f8b84'),
      dark: mat('#44546f'),
      tile2: mat('#d9d3c4'),
    }),
    [],
  );
  const signTex = useMemo(
    () =>
      canvasTex(256, 340, (c) => {
        c.fillStyle = '#fbfbf6';
        c.fillRect(0, 0, 256, 340);
        c.strokeStyle = '#d3261f';
        c.lineWidth = 14;
        c.strokeRect(10, 10, 236, 320);
        c.fillStyle = '#d3261f';
        c.textAlign = 'center';
        c.font = '900 50px Arial Black, Impact, sans-serif';
        c.fillText('DILARANG', 128, 90);
        c.fillText('BAWA', 128, 165);
        c.fillText('CEWEK', 128, 240);
        c.fillStyle = '#d3261f';
        c.fillRect(60, 268, 136, 6);
      }),
    [],
  );
  const priceTex = useMemo(
    () =>
      canvasTex(256, 128, (c) => {
        c.fillStyle = '#f6efd8';
        c.fillRect(0, 0, 256, 128);
        c.fillStyle = '#c4382a';
        c.font = 'bold 34px Arial';
        c.textAlign = 'center';
        c.fillText('KAMAR KOSONG', 128, 50);
        c.fillText('800 RB', 128, 95);
      }),
    [],
  );

  const xs = [-4.5, 0];
  const runs: [number, number][] = [];
  let start = -10.5;
  for (const x of xs) {
    runs.push([start, x - DOOR_W / 2 - 0.12]);
    start = x + DOOR_W / 2 + 0.12;
  }
  runs.push([start, 10.5]);

  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.floor}>
        <planeGeometry args={[21, 3.2]} />
      </mesh>
      {/* ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, 0]} material={m.ceil}>
        <planeGeometry args={[21, 3.2]} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <Box key={i} size={[0.3, 0.24, 3.2]} m={m.beam} pos={[-10 + i * 2.5, WALL_H - 0.12, 0]} />
      ))}
      {/* door wall */}
      {runs.map((r, i) => (
        <WallRun key={i} x0={r[0]} x1={r[1]} m={{ teal: m.teal, cream: m.cream, trim: m.trim, base: m.base }} />
      ))}
      {xs.map((x) => (
        <group key={x}>
          <Box size={[DOOR_W + 0.24, WALL_H - DOOR_H, 0.14]} m={m.cream} pos={[x, DOOR_H + (WALL_H - DOOR_H) / 2, -1.57]} />
        </group>
      ))}
      <Door x={-4.5} name="odi" matName="#3a7a3c" />
      <Door x={0} name="fikri" matName="#c25a35" />
      {/* extra doors (closed) */}
      {[4.6, 9].map((x) => (
        <group key={x}>
          <Box size={[1.0, 2.2, 0.08]} m={m.frame} pos={[x, 1.1, -1.48]} />
          <Box size={[0.36, 0.8, 0.02]} m={m.cream} pos={[x - 0.22, 1.6, -1.43]} />
          <Box size={[0.36, 0.8, 0.02]} m={m.cream} pos={[x + 0.22, 1.6, -1.43]} />
        </group>
      ))}
      <Box size={[1.0, 2.2, 0.08]} m={m.frame} pos={[-8.8, 1.1, -1.48]} />
      {/* sign */}
      <mesh position={[2.3, 1.6, -1.485]}>
        <planeGeometry args={[0.8, 1.06]} />
        <meshStandardMaterial map={signTex} roughness={0.6} />
      </mesh>
      <mesh position={[3.05, 1.45, -1.485]}>
        <planeGeometry args={[0.55, 0.28]} />
        <meshStandardMaterial map={priceTex} roughness={0.7} />
      </mesh>
      {/* alarm light */}
      <mesh position={[-1.2, 2.35, -1.48]} material={m.red}>
        <sphereGeometry args={[0.07, 10, 8]} />
      </mesh>
      {/* ceiling lamps */}
      {[-7, -4.5, -1.5, 1.5, 4.5, 7.5].map((x) => (
        <mesh key={x} position={[x, WALL_H - 0.04, -0.2]} material={m.lamp}>
          <cylinderGeometry args={[0.2, 0.2, 0.06, 20]} />
        </mesh>
      ))}
      {/* far wall */}
      <Box size={[0.2, WALL_H, 3.2]} m={m.cream} pos={[-10.6, WALL_H / 2, 0]} />
      <Box size={[0.2, WALL_H, 3.2]} m={m.cream} pos={[10.6, WALL_H / 2, 0]} />
      {/* opposite wall with windows */}
      <Box size={[21, 0.95, 0.14]} m={m.teal} pos={[0, 0.475, 1.6]} />
      <Box size={[21, 0.5, 0.14]} m={m.cream} pos={[0, WALL_H - 0.25, 1.6]} />
      <Box size={[21, 0.06, 0.18]} m={m.trim} pos={[0, 0.95, 1.6]} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Box key={i} size={[0.3, 2, 0.14]} m={m.cream} pos={[-9.4 + i * 2.7, 1.95, 1.6]} />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[-8.05 + i * 2.7, 1.95, 1.62]} material={m.glass}>
          <planeGeometry args={[2.4, 2]} />
        </mesh>
      ))}
      {/* plants & shoes */}
      <group position={[-7.4, 0, -1.1]}>
        <mesh position={[0, 0.25, 0]} material={m.pot}>
          <cylinderGeometry args={[0.28, 0.2, 0.5, 14]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.3) * 0.15, 0.75, Math.sin(i * 1.3) * 0.15]} rotation={[Math.sin(i) * 0.4, 0, Math.cos(i * 1.3) * 0.5]} material={m.green}>
            <coneGeometry args={[0.1, 0.7, 6]} />
          </mesh>
        ))}
      </group>
      <Box size={[0.5, 0.14, 0.22]} m={m.shoe} pos={[0.95, 0.07, -1.25]} />
      <Box size={[0.5, 0.14, 0.22]} m={m.white} pos={[-5.7, 0.07, -1.25]} />

      {/* ROOM BEHIND ODI DOOR */}
      <group position={[-4.5, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -3.4]} material={m.tile2}>
          <planeGeometry args={[3.8, 3.6]} />
        </mesh>
        <Box size={[3.8, 1.1, 0.1]} m={m.room2b} pos={[0, 0.55, -5.2]} />
        <Box size={[3.8, 1.8, 0.1]} m={m.room2} pos={[0, 2.0, -5.2]} />
        <Box size={[0.1, 1.1, 3.6]} m={m.room2b} pos={[-1.9, 0.55, -3.4]} />
        <Box size={[0.1, 1.8, 3.6]} m={m.room2} pos={[-1.9, 2.0, -3.4]} />
        <Box size={[0.1, 1.1, 3.6]} m={m.room2b} pos={[1.9, 0.55, -3.4]} />
        <Box size={[0.1, 1.8, 3.6]} m={m.room2} pos={[1.9, 2.0, -3.4]} />
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, -3.4]} material={m.ceil}>
          <planeGeometry args={[3.8, 3.6]} />
        </mesh>
        {/* bed */}
        <Box size={[1.3, 0.4, 2.1]} m={m.frame} pos={[0.45, 0.2, -4.0]} />
        <Box size={[1.2, 0.2, 2.0]} m={m.bedG} pos={[0.45, 0.5, -4.0]} />
        <Box size={[0.9, 0.12, 0.4]} m={m.bedW} pos={[0.45, 0.65, -4.85]} />
        <pointLight position={[0, 2.4, -3.2]} color="#fff0c8" intensity={6} distance={6} decay={1.5} />
      </group>
      {/* ROOM BEHIND FIKRI DOOR (peek) */}
      <group position={[0, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -3.5]} material={m.tile2}>
          <planeGeometry args={[4, 3.8]} />
        </mesh>
        <Box size={[4, 2.9, 0.1]} m={m.dark} pos={[0, 1.45, -5.4]} />
        <Box size={[0.1, 2.9, 3.8]} m={m.dark} pos={[-2, 1.45, -3.5]} />
        <Box size={[0.1, 2.9, 3.8]} m={m.dark} pos={[2, 1.45, -3.5]} />
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, -3.5]} material={m.ceil}>
          <planeGeometry args={[4, 3.8]} />
        </mesh>
        <mesh position={[0, 1.6, -5.34]} material={m.glass}>
          <planeGeometry args={[1.2, 1.1]} />
        </mesh>
        <pointLight position={[0, 2.3, -3.5]} color="#ffe2b8" intensity={3} distance={5} decay={1.5} />
      </group>
    </group>
  );
}
