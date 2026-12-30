import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Part, mat } from './toon';
import { store } from './store';

export function Cat() {
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const tail = useRef<THREE.Group>(null!);
  const legs = useRef<(THREE.Group | null)[]>([]);
  const rice = useRef<THREE.Group>(null!);
  const m = useMemo(
    () => ({
      fur: mat('#ec9a3c'),
      belly: mat('#fff0dc'),
      pink: mat('#f2a0a8'),
      black: new THREE.MeshBasicMaterial({ color: '#150b08' }),
      rice: mat('#ffffff'),
      shadow: new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25, depthWrite: false }),
    }),
    [],
  );
  const shadow = useRef<THREE.Mesh>(null!);
  useFrame(() => {
    const f = store.frame;
    const s = f.cat;
    if (!s || s.hidden) {
      root.current.visible = false;
      shadow.current.visible = false;
      return;
    }
    root.current.visible = true;
    shadow.current.visible = true;
    const t = f.t;
    root.current.position.set(...s.p);
    root.current.rotation.y = s.ry;
    shadow.current.position.set(s.p[0], 0.013, s.p[2]);
    const pose = s.pose ?? 'sit';
    const ph = t * 12;
    let pitch = 0;
    let headDown = 0;
    if (pose === 'sit') pitch = 0.9;
    if (pose === 'eat') headDown = 0.7 + Math.sin(t * 9) * 0.12;
    if (pose === 'sleep') headDown = 0.5;
    body.current.rotation.x = -pitch;
    body.current.position.y = 0.24 + pitch * 0.06;
    head.current.rotation.x = headDown;
    head.current.position.y = 0.06 + pitch * 0.04;
    legs.current.forEach((l, i) => {
      if (!l) return;
      l.rotation.x = pose === 'walk' ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 1.5 : 0)) * 0.6 : 0;
    });
    tail.current.rotation.z = Math.sin(t * 3.4) * 0.5;
    tail.current.rotation.x = -0.9 + pitch * 0.5;
    rice.current.visible = !!s.rice;
  });
  return (
    <>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow} scale={[0.7, 0.45, 1]}>
        <circleGeometry args={[0.5, 20]} />
      </mesh>
      <group ref={root}>
        <group ref={body} position={[0, 0.24, 0]}>
          <Part shape="capsule" a={[0.14, 0.22]} m={m.fur} rot={[Math.PI / 2, 0, 0]} t={0.012} />
          <group ref={head} position={[0, 0.06, 0.3]}>
            <Part shape="sphere" a={[0.14, 20, 14]} m={m.fur} scale={[1.1, 0.95, 1]} t={0.013} />
            <Part shape="cone" a={[0.05, 0.1, 8]} m={m.fur} pos={[0.09, 0.14, 0]} rot={[0, 0, -0.3]} t={0.008} />
            <Part shape="cone" a={[0.05, 0.1, 8]} m={m.fur} pos={[-0.09, 0.14, 0]} rot={[0, 0, 0.3]} t={0.008} />
            <mesh position={[0.06, 0.03, 0.125]} material={m.black} scale={[1, 1.3, 0.5]}>
              <sphereGeometry args={[0.02, 8, 6]} />
            </mesh>
            <mesh position={[-0.06, 0.03, 0.125]} material={m.black} scale={[1, 1.3, 0.5]}>
              <sphereGeometry args={[0.02, 8, 6]} />
            </mesh>
            <mesh position={[0, -0.02, 0.14]} material={m.pink}>
              <sphereGeometry args={[0.02, 8, 6]} />
            </mesh>
            <mesh position={[0, -0.07, 0.115]} material={m.belly} scale={[1.4, 0.7, 0.8]}>
              <sphereGeometry args={[0.05, 8, 6]} />
            </mesh>
            <group ref={rice} visible={false}>
              {[0, 1, 2, 3, 4].map((i) => (
                <mesh key={i} position={[(i - 2) * 0.035, -0.06 + (i % 2) * 0.04, 0.135]} material={m.rice} scale={[1, 0.5, 0.6]} rotation={[0, 0, i]}>
                  <sphereGeometry args={[0.014, 6, 5]} />
                </mesh>
              ))}
            </group>
          </group>
          {[
            [0.08, 0.18],
            [-0.08, 0.18],
            [0.08, -0.18],
            [-0.08, -0.18],
          ].map((p, i) => (
            <group key={i} ref={(el) => void (legs.current[i] = el)} position={[p[0], -0.08, p[1]]}>
              <Part shape="capsule" a={[0.04, 0.12]} m={m.fur} pos={[0, -0.1, 0]} t={0.008} />
            </group>
          ))}
          <group ref={tail} position={[0, 0.04, -0.34]}>
            <Part shape="capsule" a={[0.03, 0.26]} m={m.fur} pos={[0, 0.14, -0.05]} rot={[0.5, 0, 0]} t={0.008} />
          </group>
        </group>
      </group>
    </>
  );
}
