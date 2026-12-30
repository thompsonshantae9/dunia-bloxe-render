import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, canvasTex, mat } from './toon';
import { store } from './store';
import { nasiState, speakerGlow, speakerOnDesk, wardrobeAngle } from './timeline';

export function SetRoom() {
  const m = useMemo(
    () => ({
      wallU: mat('#8aa0cc'),
      wallL: mat('#6a4636'),
      trim: mat('#e9dcc0'),
      floor: mat('#b98a62'),
      ceil: mat('#9fb0d0'),
      rug: mat('#e5896a'),
      rug2: mat('#f0b08e'),
      wood: mat('#8a5a35'),
      woodD: mat('#5e3b22'),
      curtain: mat('#eba03a'),
      curtain2: mat('#d98a24'),
      glass: new THREE.MeshBasicMaterial({ color: '#27427a' }),
      moon: new THREE.MeshBasicMaterial({ color: '#fff3c4' }),
      mattress: mat('#f3ecd8'),
      blanket: mat('#6f8ee0'),
      blanketW: mat('#dbe5ff'),
      pillow: mat('#ffffff'),
      white: mat('#f5f5f0'),
      black: mat('#1b1d25', { roughness: 0.5 }),
      paper: mat('#c9924f'),
      paperD: mat('#a8763a'),
      rice: mat('#ffffff'),
      knob: mat('#e3b341', { metalness: 0.5 }),
      cup: mat('#d8d8e8'),
      poster: mat('#e66a52'),
      poster2: mat('#4a90d9'),
      ledBlue: new THREE.MeshBasicMaterial({ color: '#3da8ff' }),
    }),
    [],
  );
  const ring = useRef<THREE.Mesh>(null!);
  const led = useRef<THREE.Mesh>(null!);
  const glowLight = useRef<THREE.PointLight>(null!);
  const spk = useRef<THREE.Group>(null!);
  const nasiClosed = useRef<THREE.Group>(null!);
  const nasiOpen = useRef<THREE.Group>(null!);
  const wardL = useRef<THREE.Group>(null!);
  const clockTex = useMemo(
    () =>
      canvasTex(128, 128, (c) => {
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(64, 64, 60, 0, 7);
        c.fill();
        c.strokeStyle = '#222';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(64, 64, 58, 0, 7);
        c.stroke();
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(64, 64);
        c.lineTo(64, 28);
        c.moveTo(64, 64);
        c.lineTo(88, 74);
        c.stroke();
      }),
    [],
  );

  useFrame(() => {
    const t = store.frame.t;
    const g = speakerGlow(t);
    const flick = g > 0 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 7)) : 0;
    (ring.current.material as THREE.MeshBasicMaterial).color.set(g > 0 ? new THREE.Color('#3da8ff').multiplyScalar(0.5 + flick * 0.8) : '#1a3a66');
    (led.current.material as THREE.MeshBasicMaterial).color.set(g > 0 ? '#9fe3ff' : '#2a4d7a');
    glowLight.current.intensity = g * (1.6 + flick * 1.4);
    spk.current.visible = speakerOnDesk(t);
    const n = nasiState(t);
    nasiClosed.current.visible = n === 1;
    nasiOpen.current.visible = n === 2;
    wardL.current.rotation.y = -wardrobeAngle(t);
  });

  return (
    <group>
      {/* floor, ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor}>
        <planeGeometry args={[5.2, 4.4]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.75, 0]} material={m.ceil}>
        <planeGeometry args={[5.2, 4.4]} />
      </mesh>
      {/* walls */}
      <Box size={[5.2, 1.0, 0.1]} m={m.wallL} pos={[0, 0.5, -2.2]} />
      <Box size={[5.2, 1.75, 0.1]} m={m.wallU} pos={[0, 1.875, -2.2]} />
      <Box size={[0.1, 1.0, 4.4]} m={m.wallL} pos={[-2.6, 0.5, 0]} />
      <Box size={[0.1, 1.75, 4.4]} m={m.wallU} pos={[-2.6, 1.875, 0]} />
      <Box size={[0.1, 1.0, 4.4]} m={m.wallL} pos={[2.6, 0.5, 0]} />
      <Box size={[0.1, 1.75, 4.4]} m={m.wallU} pos={[2.6, 1.875, 0]} />
      <Box size={[5.2, 0.05, 0.14]} m={m.trim} pos={[0, 1.0, -2.13]} />
      <Box size={[5.2, 0.12, 0.14]} m={m.trim} pos={[0, 0.06, -2.13]} />
      {/* window */}
      <group position={[-0.2, 1.65, -2.14]}>
        <Box size={[1.5, 1.3, 0.04]} m={m.trim} pos={[0, 0, 0]} />
        <mesh position={[0, 0, 0.03]} material={m.glass}>
          <planeGeometry args={[1.35, 1.15]} />
        </mesh>
        <mesh position={[0.3, 0.2, 0.035]} material={m.moon}>
          <circleGeometry args={[0.13, 20]} />
        </mesh>
        <Box size={[0.05, 1.15, 0.05]} m={m.trim} pos={[0, 0, 0.05]} />
        <Box size={[1.35, 0.05, 0.05]} m={m.trim} pos={[0, 0, 0.05]} />
        <Box size={[1.7, 0.06, 0.1]} m={m.woodD} pos={[0, -0.7, 0.1]} />
        {/* curtains */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.95, 0.0, 0.14]}>
            {[0, 1, 2, 3].map((i) => (
              <Box key={i} size={[0.13, 1.75, 0.1]} m={i % 2 ? m.curtain2 : m.curtain} pos={[(i - 1.5) * 0.12 * 1, 0, i % 2 ? 0.02 : 0]} />
            ))}
          </group>
        ))}
        <Box size={[2.8, 0.04, 0.04]} m={m.woodD} pos={[0, 0.93, 0.15]} />
      </group>
      {/* clock */}
      <mesh position={[-1.5, 2.15, -2.14]}>
        <circleGeometry args={[0.2, 24]} />
        <meshStandardMaterial map={clockTex} />
      </mesh>
      {/* posters */}
      <Box size={[0.5, 0.7, 0.03]} m={m.poster} pos={[1.65, 1.95, -2.14]} />
      <Box size={[0.4, 0.55, 0.03]} m={m.poster2} pos={[0.9, 2.0, -2.14]} />
      {/* rug */}
      <mesh position={[0, 0.012, 0.35]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]} material={m.rug}>
        <circleGeometry args={[1.6, 40]} />
      </mesh>
      <mesh position={[0, 0.014, 0.35]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]} material={m.rug2}>
        <ringGeometry args={[1.0, 1.15, 40]} />
      </mesh>
      {/* bed */}
      <Box size={[1.4, 0.34, 2.25]} m={m.woodD} pos={[-1.8, 0.17, -1.0]} />
      <Box size={[1.3, 0.2, 2.15]} m={m.mattress} pos={[-1.8, 0.44, -1.0]} />
      <Box size={[1.34, 0.12, 1.3]} m={m.blanket} pos={[-1.8, 0.58, -0.45]} />
      <Box size={[1.36, 0.125, 0.12]} m={m.blanketW} pos={[-1.8, 0.58, -1.12]} />
      <Box size={[0.9, 0.13, 0.42]} m={m.pillow} pos={[-1.8, 0.62, -1.85]} />
      <Box size={[1.4, 0.8, 0.08]} m={m.woodD} pos={[-1.8, 0.7, -2.1]} />
      {/* desk */}
      <Box size={[1.5, 0.06, 0.8]} m={m.wood} pos={[1.7, 0.78, -1.75]} />
      {[
        [1.05, -1.45],
        [2.35, -1.45],
        [1.05, -2.05],
        [2.35, -2.05],
      ].map((p, i) => (
        <Box key={i} size={[0.06, 0.78, 0.06]} m={m.woodD} pos={[p[0], 0.39, p[1]]} />
      ))}
      <Box size={[0.5, 0.15, 0.3]} m={m.white} pos={[2.1, 0.88, -2.0]} />
      <mesh position={[1.1, 0.87, -1.9]} material={m.cup}>
        <cylinderGeometry args={[0.05, 0.04, 0.1, 12]} />
      </mesh>
      {/* speaker on desk */}
      <group ref={spk} position={[1.45, 0.81, -1.75]}>
        <mesh position={[0, 0.14, 0]} material={m.black}>
          <cylinderGeometry args={[0.11, 0.11, 0.28, 20]} />
        </mesh>
        <mesh ref={ring} position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.113, 0.113, 0.03, 20]} />
          <meshBasicMaterial color="#1a3a66" />
        </mesh>
        <mesh ref={led} position={[0, 0.29, 0.05]}>
          <sphereGeometry args={[0.014, 8, 6]} />
          <meshBasicMaterial color="#2a4d7a" />
        </mesh>
        <pointLight ref={glowLight} position={[0, 0.3, 0.15]} color="#59b6ff" intensity={0} distance={3.2} decay={1.4} />
      </group>
      {/* nasi bungkus */}
      <group ref={nasiClosed} position={[1.2, 0.81, -1.45]} visible={false}>
        <Box size={[0.22, 0.09, 0.16]} m={m.paper} pos={[0, 0.045, 0]} />
        <Box size={[0.2, 0.05, 0.14]} m={m.paperD} pos={[0, 0.1, 0]} rot={[0, 0.1, 0]} />
      </group>
      <group ref={nasiOpen} position={[1.2, 0.81, -1.45]} visible={false}>
        <Box size={[0.3, 0.012, 0.24]} m={m.paper} pos={[0, 0.006, 0]} rot={[0, 0.3, 0]} />
        <Box size={[0.12, 0.012, 0.1]} m={m.paperD} pos={[-0.12, 0.02, 0.08]} rot={[0.2, 0.5, 0.3]} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2) * 0.07, 0.016, Math.sin(i * 2) * 0.05]} scale={[1, 0.5, 0.6]} material={m.rice} rotation={[0, i, 0]}>
            <sphereGeometry args={[0.012, 6, 5]} />
          </mesh>
        ))}
      </group>
      {/* wardrobe */}
      <group position={[2.27, 0, 0.55]}>
        <Box size={[0.6, 2.15, 1.5]} m={m.wood} pos={[0, 1.075, 0]} />
        <Box size={[0.04, 2.0, 0.02]} m={m.woodD} pos={[-0.31, 1.075, 0.01]} />
        <group ref={wardL} position={[-0.31, 0, 0.74]}>
          <Box size={[0.04, 2.0, 0.72]} m={m.woodD} pos={[0, 1.075, -0.36]} />
          <mesh position={[-0.04, 1.1, -0.64]} material={m.knob}>
            <sphereGeometry args={[0.035, 8, 6]} />
          </mesh>
        </group>
        <Box size={[0.04, 2.0, 0.72]} m={m.woodD} pos={[-0.31, 1.075, 0.38]} />
        <mesh position={[-0.35, 1.1, 0.06]} material={m.knob}>
          <sphereGeometry args={[0.035, 8, 6]} />
        </mesh>
        <Box size={[0.5, 1.9, 1.3]} m={m.black} pos={[0.02, 1.075, 0]} />
      </group>
    </group>
  );
}

export function SetOdi() {
  const m = useMemo(
    () => ({
      wallU: mat('#f0e2b4'),
      wallL: mat('#2f8b84'),
      floor: mat('#d9d3c4'),
      ceil: mat('#f7efd9'),
      bed: mat('#3a9b6d'),
      frame: mat('#6b3d22'),
      white: mat('#f1ead2'),
      glass: new THREE.MeshBasicMaterial({ color: '#27427a' }),
      lamp: new THREE.MeshBasicMaterial({ color: '#ffd9a0' }),
      trim: mat('#fff7dc'),
      rug: mat('#58a67b'),
      stool: mat('#8a5a35'),
    }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor}>
        <planeGeometry args={[4.4, 4.4]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.7, 0]} material={m.ceil}>
        <planeGeometry args={[4.4, 4.4]} />
      </mesh>
      <Box size={[4.4, 1.05, 0.1]} m={m.wallL} pos={[0, 0.525, -2.2]} />
      <Box size={[4.4, 1.65, 0.1]} m={m.wallU} pos={[0, 1.875, -2.2]} />
      <Box size={[0.1, 1.05, 4.4]} m={m.wallL} pos={[-2.2, 0.525, 0]} />
      <Box size={[0.1, 1.65, 4.4]} m={m.wallU} pos={[-2.2, 1.875, 0]} />
      <Box size={[0.1, 1.05, 4.4]} m={m.wallL} pos={[2.2, 0.525, 0]} />
      <Box size={[0.1, 1.65, 4.4]} m={m.wallU} pos={[2.2, 1.875, 0]} />
      <Box size={[4.4, 0.05, 0.14]} m={m.trim} pos={[0, 1.05, -2.13]} />
      {/* window */}
      <group position={[1.0, 1.7, -2.14]}>
        <Box size={[1.1, 1.1, 0.04]} m={m.trim} />
        <mesh position={[0, 0, 0.03]} material={m.glass}>
          <planeGeometry args={[0.95, 0.95]} />
        </mesh>
      </group>
      <mesh position={[0, 0.012, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]} material={m.rug}>
        <circleGeometry args={[1.2, 30]} />
      </mesh>
      {/* bed */}
      <Box size={[1.5, 0.36, 2.3]} m={m.frame} pos={[-0.6, 0.18, -0.9]} />
      <Box size={[1.4, 0.2, 2.2]} m={m.white} pos={[-0.6, 0.46, -0.9]} />
      <Box size={[1.42, 0.1, 1.2]} m={m.bed} pos={[-0.6, 0.6, -0.35]} />
      <Box size={[0.9, 0.14, 0.45]} m={m.white} pos={[-0.6, 0.64, -1.75]} />
      <Box size={[1.5, 0.9, 0.08]} m={m.frame} pos={[-0.6, 0.75, -2.0]} />
      {/* bedside */}
      <Box size={[0.5, 0.5, 0.5]} m={m.stool} pos={[0.5, 0.25, -1.9]} />
      <mesh position={[0.5, 0.65, -1.9]} material={m.lamp}>
        <sphereGeometry args={[0.14, 12, 10]} />
      </mesh>
    </group>
  );
}
