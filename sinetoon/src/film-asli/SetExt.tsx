import { useMemo } from 'react';
import * as THREE from 'three';
import { Box, canvasTex, mat } from './toon';

function textSign(w: number, h: number, bg: string, fg: string, text: string, font: string, border?: string) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
    }
    c.fillStyle = fg;
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2 + 3);
  });
}

export function SetExt() {
  const m = useMemo(
    () => ({
      ground: mat('#262a36', { roughness: 1 }),
      walk: mat('#8a8f9c'),
      curb: mat('#b9bcc6'),
      line: mat('#e8e0b0'),
      wall: mat('#e7d5a4'),
      base: mat('#1d7d7c'),
      roof: mat('#5a4e56'),
      door: mat('#7d4220'),
      winOn: new THREE.MeshBasicMaterial({ color: '#ffd98a' }),
      winOff: new THREE.MeshBasicMaterial({ color: '#33476e' }),
      frame: mat('#f4efe0'),
      pole: mat('#2e3340'),
      bulb: new THREE.MeshBasicMaterial({ color: '#fff0b8' }),
      moon: new THREE.MeshBasicMaterial({ color: '#fff6d0' }),
      mart: mat('#f4f6f8'),
      martRed: mat('#e03a34'),
      martBlue: mat('#2a64c8'),
      inner: mat('#eef2f4'),
      floor: mat('#d8dde2'),
      counter: mat('#2a64c8'),
      counterTop: mat('#f4f4f4'),
      shelf: mat('#7a8796'),
      light: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    }),
    [],
  );
  const kosSign = useMemo(() => textSign(512, 128, '#1f6d4a', '#fff7d6', 'KOS PUTRA BU SARI', 'bold 50px Arial', '#f4efe0'), []);
  const martSign = useMemo(() => textSign(640, 140, '#ffffff', '#1d4fb8', 'MINIMART 24 JAM', '900 70px Arial Black, Arial', '#e03a34'), []);
  const stars = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 500; i++) {
      const a = Math.random() * Math.PI * 2;
      const e = 0.18 + Math.random() * 1.2;
      const r = 90;
      pts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r - 30);
    }
    return new Float32Array(pts);
  }, []);
  const shelfColors = ['#e8553a', '#f2c230', '#3aa86a', '#4a88d9', '#e87fb0', '#8d6ad6'];

  return (
    <group>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.ground}>
        <planeGeometry args={[160, 120]} />
      </mesh>
      <Box size={[160, 0.16, 2.6]} m={m.walk} pos={[0, 0.08, -2.7]} />
      <Box size={[160, 0.2, 0.12]} m={m.curb} pos={[0, 0.1, -1.38]} />
      {Array.from({ length: 24 }).map((_, i) => (
        <Box key={i} size={[1.2, 0.01, 0.15]} m={m.line} pos={[-30 + i * 2.6, 0.011, 4.5]} />
      ))}
      {/* kos building */}
      <group position={[-3, 0, -7]}>
        <Box size={[9, 6.8, 6]} m={m.wall} pos={[0, 3.4, 0]} />
        <Box size={[9.1, 0.9, 6.1]} m={m.base} pos={[0, 0.45, 0]} />
        <Box size={[9.4, 0.3, 6.4]} m={m.roof} pos={[0, 6.95, 0]} />
        <Box size={[9.2, 0.18, 0.2]} m={m.frame} pos={[0, 3.55, 3.05]} />
        {/* windows */}
        {[-3.3, 0.5, 3.3].map((x) =>
          [1.9, 4.7].map((y) => (
            <group key={`${x}${y}`} position={[x, y, 3.02]}>
              <Box size={[1.3, 1.5, 0.08]} m={m.frame} />
              <mesh position={[0, 0, 0.05]} material={x === 0.5 && y === 4.7 ? m.winOff : m.winOn}>
                <planeGeometry args={[1.1, 1.3]} />
              </mesh>
              <Box size={[0.06, 1.3, 0.06]} m={m.frame} pos={[0, 0, 0.07]} />
            </group>
          )),
        )}
        {[-1.5, 2.0].map((x) => (
          <group key={x} position={[x, 4.7, 3.02]}>
            <Box size={[1.3, 1.5, 0.08]} m={m.frame} />
            <mesh position={[0, 0, 0.05]} material={m.winOn}>
              <planeGeometry args={[1.1, 1.3]} />
            </mesh>
          </group>
        ))}
        {/* door */}
        <Box size={[1.7, 2.4, 0.2]} m={m.frame} pos={[-1.2, 1.2, 3.02]} />
        <Box size={[1.4, 2.2, 0.1]} m={m.door} pos={[-1.2, 1.1, 3.1]} />
        <Box size={[2.2, 0.12, 0.9]} m={m.roof} pos={[-1.2, 2.7, 3.4]} />
        <mesh position={[-1.2, 3.15, 3.13]}>
          <planeGeometry args={[3.2, 0.8]} />
          <meshBasicMaterial map={kosSign} />
        </mesh>
        <mesh position={[-1.2, 2.55, 3.45]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshBasicMaterial color="#fff0b8" />
        </mesh>
        {/* water tank */}
        <mesh position={[2.5, 7.8, -1]} material={m.pole}>
          <cylinderGeometry args={[0.8, 0.8, 1.4, 16]} />
        </mesh>
      </group>
      {/* minimart (open front diorama) */}
      <group position={[10, 0, -6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.17, 0]} material={m.floor}>
          <planeGeometry args={[8, 5]} />
        </mesh>
        <Box size={[8, 3.8, 0.12]} m={m.inner} pos={[0, 1.9, -2.5]} />
        <Box size={[0.12, 3.8, 5]} m={m.inner} pos={[-4, 1.9, 0]} />
        <Box size={[0.12, 3.8, 5]} m={m.inner} pos={[4, 1.9, 0]} />
        <Box size={[8.2, 0.25, 5.2]} m={m.mart} pos={[0, 3.85, 0]} />
        <Box size={[8.2, 0.9, 0.25]} m={m.martBlue} pos={[0, 3.35, 2.55]} />
        <mesh position={[0, 3.35, 2.69]}>
          <planeGeometry args={[7, 0.8]} />
          <meshBasicMaterial map={martSign} />
        </mesh>
        <Box size={[8.2, 0.12, 0.28]} m={m.martRed} pos={[0, 2.85, 2.55]} />
        <Box size={[0.2, 3.0, 0.2]} m={m.mart} pos={[-4, 1.5, 2.5]} />
        <Box size={[0.2, 3.0, 0.2]} m={m.mart} pos={[4, 1.5, 2.5]} />
        {/* back shelves */}
        {[0, 1, 2].map((r) => (
          <group key={r}>
            <Box size={[6.6, 0.06, 0.6]} m={m.shelf} pos={[0, 0.7 + r * 0.7, -2.1]} />
            {Array.from({ length: 14 }).map((_, i) => (
              <Box key={i} size={[0.3, 0.38, 0.3]} m={mat(shelfColors[(i + r * 2) % shelfColors.length])} pos={[-3 + i * 0.46, 0.93 + r * 0.7, -2.1]} />
            ))}
          </group>
        ))}
        {/* counter */}
        <Box size={[2.4, 0.78, 0.7]} m={m.counter} pos={[-0.3, 0.56, -0.3]} />
        <Box size={[2.5, 0.06, 0.8]} m={m.counterTop} pos={[-0.3, 0.97, -0.3]} />
        <Box size={[0.3, 0.2, 0.25]} m={m.shelf} pos={[0.5, 1.1, -0.3]} />
        {[-2, 0, 2].map((x) => (
          <mesh key={x} position={[x, 3.7, 0]} material={m.light}>
            <boxGeometry args={[1.4, 0.04, 0.5]} />
          </mesh>
        ))}
      </group>
      {/* street lamp */}
      <group position={[3.6, 0, -1.7]}>
        <mesh position={[0, 2.1, 0]} material={m.pole}>
          <cylinderGeometry args={[0.06, 0.09, 4.2, 8]} />
        </mesh>
        <Box size={[0.9, 0.06, 0.06]} m={m.pole} pos={[0.4, 4.2, 0]} />
        <mesh position={[0.8, 4.1, 0]} material={m.bulb}>
          <sphereGeometry args={[0.2, 12, 10]} />
        </mesh>
      </group>
      {/* sky */}
      <mesh position={[-26, 40, -80]} material={m.moon}>
        <sphereGeometry args={[4.2, 24, 18]} />
      </mesh>
      <mesh position={[-26, 40, -79]}>
        <circleGeometry args={[9, 32]} />
        <meshBasicMaterial color="#fff2c0" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={0.9} sizeAttenuation fog={false} />
      </points>
    </group>
  );
}
