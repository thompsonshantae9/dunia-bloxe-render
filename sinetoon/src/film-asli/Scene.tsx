import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Character } from './Character';
import { Cat } from './Cat';
import { SetHall } from './SetHall';
import { SetRoom, SetOdi } from './SetRoom';
import { SetExt } from './SetExt';
import { store, DURATION } from './store';
import { camAt, captionAt, evalFrame } from './timeline';

const OFFSETS = { hall: 0, room: 40, odi: 80, ext: -40 } as const;

interface Preset {
  bg: string;
  fog?: [string, number, number];
  amb: [string, number];
  dir: [string, number, [number, number, number]];
  hall?: number;
  roomLamp?: number;
  roomWin?: [string, number];
  odiLamp?: number;
  phone?: number;
  extLamp?: number;
  extMart?: number;
}

const PRESETS: Record<string, Preset> = {
  hall: { bg: '#bfe3f4', amb: ['#fff1dc', 1.25], dir: ['#ffffff', 1.5, [2, 8, 6]], hall: 14 },
  room_dawn: {
    bg: '#101828',
    amb: ['#d8e0ff', 1.0],
    dir: ['#ffe9c8', 1.1, [42, 6, 6]],
    roomLamp: 10,
    roomWin: ['#ffd9a0', 8],
  },
  room_night: { bg: '#0a0f1e', amb: ['#7080c8', 0.75], dir: ['#8aa4ee', 0.35, [42, 6, 6]], roomLamp: 0, roomWin: ['#5a86e0', 5] },
  odi: { bg: '#0a0f1e', amb: ['#6677b0', 0.55], dir: ['#8aa4ee', 0.3, [82, 6, 6]], odiLamp: 3, phone: 0.6 },
  ext: {
    bg: '#0b1230',
    fog: ['#0b1230', 35, 120],
    amb: ['#5062a8', 0.95],
    dir: ['#9db4ff', 0.9, [-50, 20, 12]],
    extLamp: 40,
    extMart: 30,
  },
};

function Lights() {
  const amb = useRef<THREE.AmbientLight>(null!);
  const dir = useRef<THREE.DirectionalLight>(null!);
  const h1 = useRef<THREE.PointLight>(null!);
  const h2 = useRef<THREE.PointLight>(null!);
  const rl = useRef<THREE.PointLight>(null!);
  const rw = useRef<THREE.PointLight>(null!);
  const ol = useRef<THREE.PointLight>(null!);
  const ph = useRef<THREE.PointLight>(null!);
  const el = useRef<THREE.PointLight>(null!);
  const em = useRef<THREE.PointLight>(null!);
  const { scene } = useThree();
  useFrame(() => {
    const f = store.frame;
    if (!f.shot) return;
    const p = PRESETS[f.shot.light ?? 'hall'];
    amb.current.color.set(p.amb[0]);
    amb.current.intensity = p.amb[1];
    dir.current.color.set(p.dir[0]);
    dir.current.intensity = p.dir[1];
    dir.current.position.set(...p.dir[2]);
    dir.current.target.position.set(p.dir[2][0] - 3, 0, 0);
    dir.current.target.updateMatrixWorld();
    h1.current.intensity = p.hall ?? 0;
    h2.current.intensity = p.hall ?? 0;
    rl.current.intensity = p.roomLamp ?? 0;
    rw.current.intensity = p.roomWin ? p.roomWin[1] : 0;
    if (p.roomWin) rw.current.color.set(p.roomWin[0]);
    ol.current.intensity = p.odiLamp ?? 0;
    const flick = 0.85 + 0.15 * Math.sin(f.t * 9) * Math.sin(f.t * 3.3);
    ph.current.intensity = (p.phone ?? 0) * flick;
    el.current.intensity = p.extLamp ?? 0;
    em.current.intensity = p.extMart ?? 0;
    (scene.background as THREE.Color).set(p.bg);
    if (p.fog) {
      if (!scene.fog) scene.fog = new THREE.Fog(p.fog[0], p.fog[1], p.fog[2]);
      (scene.fog as THREE.Fog).color.set(p.fog[0]);
      (scene.fog as THREE.Fog).near = p.fog[1];
      (scene.fog as THREE.Fog).far = p.fog[2];
    } else scene.fog = null;
  });
  return (
    <>
      <ambientLight ref={amb} />
      <directionalLight ref={dir} />
      <pointLight ref={h1} position={[-3, 2.5, 0]} distance={11} decay={1.2} color="#fff0d0" />
      <pointLight ref={h2} position={[3.5, 2.5, 0]} distance={11} decay={1.2} color="#fff0d0" />
      <pointLight ref={rl} position={[40, 2.4, 0.5]} distance={9} decay={1.2} color="#ffd9a8" />
      <pointLight ref={rw} position={[39.8, 1.6, -1.2]} distance={7} decay={1.3} color="#ffd9a0" />
      <pointLight ref={ol} position={[80.5, 0.9, -1.7]} distance={6} decay={1.4} color="#ffcf8a" />
      <pointLight ref={ph} position={[79.4, 1.4, -1.0]} distance={3} decay={1.4} color="#b7dcff" />
      <pointLight ref={el} position={[-35.2, 4.0, -1.7]} distance={20} decay={1.3} color="#ffe2a0" />
      <pointLight ref={em} position={[-30, 3.2, -3]} distance={14} decay={1.3} color="#eaf4ff" />
    </>
  );
}

function Director() {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const look = useRef(new THREE.Vector3());
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    if (store.playing) {
      store.time += dt;
      if (store.time >= DURATION) {
        store.time = DURATION - 0.001;
        store.playing = false;
        store.ended = true;
      }
    }
    const t = store.time;
    const { shot, u, cs, cat } = evalFrame(t);
    const f = store.frame;
    f.shotChanged = f.shot?.id !== shot.id || store.seeked;
    store.seeked = false;
    f.shot = shot;
    f.u = u;
    f.t = t;
    f.cs = cs;
    f.cat = cat;
    f.caption = captionAt(t);

    const k = camAt(shot, u);
    const sh = (shot.shake ?? 0.35) * 0.006;
    const nx = Math.sin(t * 1.7) * sh + Math.sin(t * 5.3) * sh * 0.5;
    const ny = Math.sin(t * 1.3 + 1) * sh + Math.sin(t * 6.1) * sh * 0.4;
    cam.position.set(k.pos[0] + nx, k.pos[1] + ny, k.pos[2]);
    look.current.set(k.look[0] + ny * 0.5, k.look[1] + nx * 0.5, k.look[2]);
    cam.lookAt(look.current);
    if (cam.fov !== k.fov) {
      cam.fov = k.fov ?? 45;
      cam.updateProjectionMatrix();
    }
  }, -10);
  return null;
}

function Sets() {
  const g = {
    hall: useRef<THREE.Group>(null!),
    room: useRef<THREE.Group>(null!),
    odi: useRef<THREE.Group>(null!),
    ext: useRef<THREE.Group>(null!),
  };
  useFrame(() => {
    const s = store.frame.shot?.set;
    (Object.keys(g) as (keyof typeof g)[]).forEach((k) => {
      g[k].current.visible = s === k;
    });
  });
  return (
    <>
      <group ref={g.hall} position={[OFFSETS.hall, 0, 0]}>
        <SetHall />
      </group>
      <group ref={g.room} position={[OFFSETS.room, 0, 0]}>
        <SetRoom />
      </group>
      <group ref={g.odi} position={[OFFSETS.odi, 0, 0]}>
        <SetOdi />
      </group>
      <group ref={g.ext} position={[OFFSETS.ext, 0, 0]}>
        <SetExt />
      </group>
    </>
  );
}

export default function FilmCanvas({ onReady }: { onReady?: () => void }) {
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ fov: 45, near: 0.05, far: 300, position: [0, 1.5, 5] }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color('#bfe3f4');
        onReady?.();
      }}
    >
      <Director />
      <Lights />
      <Sets />
      <Character id="fikri" />
      <Character id="odi" />
      <Character id="ibu" />
      <Cat />
    </Canvas>
  );
}
