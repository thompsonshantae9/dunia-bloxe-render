import { DURATION, type CamKey, type CatState, type CharMap, type CharState, type Caption, type Shot, type V3 } from './store';

const PI = Math.PI;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (x: number) => x * x * (3 - 2 * x);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const face = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const E = -40; // exterior world offset
const R = 40; // fikri room offset
const O = 80; // odi room offset

const K = (u: number, pos: V3, look: V3, fov = 45): CamKey => ({ u, pos, look, fov });
const C = (p: V3, ry: number, extra: Partial<CharState> = {}): CharState => ({ p, ry, ...extra });

// ---------- prop / event schedules ----------
export function doorAngle(name: 'odi' | 'fikri', t: number) {
  if (name === 'odi') {
    return 1.62 * ease(seg(t, 12.6, 13.3)) * (1 - ease(seg(t, 37.0, 37.7)));
  }
  const jiggle = t > 56.3 && t < 58.5 ? Math.sin(t * 38) * 0.008 : 0;
  return 1.45 * ease(seg(t, 60.6, 62.2)) + jiggle;
}
export function wardrobeAngle(t: number) {
  return 1.7 * ease(seg(t, 65.6, 66.4)) * (1 - ease(seg(t, 68.2, 68.8)));
}
export function nasiState(t: number): 0 | 1 | 2 {
  if (t < 82.2) return 0;
  if (t < 90) return 1;
  return 2;
}
export function speakerOnDesk(t: number) {
  return t < 121.5;
}
export function speakerGlow(t: number) {
  return (t > 108.6 && t < 121.6) || (t > 87.6 && t < 91.5) ? 1 : 0;
}
/** crying sound level (0..1) and whether it is muffled (heard through a wall) */
export function cryLevel(t: number): { v: number; muffled: boolean } {
  if (t > 87.6 && t < 91.8) return { v: 0.45, muffled: true };
  if (t > 108.8 && t < 112) return { v: 0.35, muffled: false };
  if (t >= 112 && t < 121.8) return { v: 0.8, muffled: false };
  if (t > 127.2 && t < 131.6) return { v: 0.3, muffled: true };
  if (t >= 131.6 && t < 135.4) return { v: 0.7, muffled: true };
  return { v: 0, muffled: false };
}

export interface Popup {
  t0: number;
  t1: number;
  kind: 'bt' | 'volume' | 'end';
}
export const POPUPS: Popup[] = [
  { t0: 122.2, t1: 127, kind: 'bt' },
  { t0: 131.8, t1: 134.8, kind: 'volume' },
  { t0: 156.4, t1: 160, kind: 'end' },
];

export type SfxKind = 'knock' | 'rattle' | 'key' | 'creak' | 'wardrobe' | 'meow' | 'chime' | 'thump' | 'gasp' | 'whoosh' | 'sting' | 'pop';
export const SFX: { t: number; k: SfxKind }[] = [
  { t: 0.3, k: 'whoosh' },
  { t: 12.7, k: 'creak' },
  { t: 36.4, k: 'sting' },
  { t: 37.0, k: 'creak' },
  { t: 50.3, k: 'knock' },
  { t: 50.85, k: 'knock' },
  { t: 51.5, k: 'knock' },
  { t: 56.4, k: 'rattle' },
  { t: 56.9, k: 'rattle' },
  { t: 57.5, k: 'rattle' },
  { t: 59.4, k: 'key' },
  { t: 60.6, k: 'creak' },
  { t: 65.6, k: 'wardrobe' },
  { t: 82.3, k: 'pop' },
  { t: 114.2, k: 'sting' },
  { t: 114.6, k: 'thump' },
  { t: 122.2, k: 'chime' },
  { t: 131.7, k: 'pop' },
  { t: 139.9, k: 'gasp' },
  { t: 146.5, k: 'meow' },
  { t: 147.2, k: 'meow' },
  { t: 156.3, k: 'chime' },
];

/** time windows where characters are walking (for footstep sounds) */
export const STEPS: [number, number][] = [
  [1.4, 6.5],
  [7.0, 8.2],
  [40.4, 46.2],
  [86.2, 91.8],
  [143.2, 146.3],
];

// ---------- shots ----------

const odiDoor: V3 = [-4.5, 0, -1.55];
const odiOut: V3 = [-4.15, 0, -0.75];
const fikriHall: V3 = [-2.6, 0, 0.25];

export const SHOTS: Shot[] = [
  // 1 exterior establishing
  {
    id: 'ext1',
    t0: 0,
    t1: 6.5,
    set: 'ext',
    light: 'ext',
    cam: [K(0, [E - 7, 6.5, 14], [E - 3, 3.4, -5], 52), K(1, [E - 0.5, 2.3, 10], [E + 1.4, 1.3, -3], 50)],
    chars: (_u, t) => {
      const w = seg(t, 1.2, 6.5);
      let p: V3;
      let ry = 0;
      if (w < 0.12) {
        p = [E - 4.2, 0.16, lerp(-3.4, -2.6, w / 0.12)];
        ry = 0;
      } else {
        const q = (w - 0.12) / 0.88;
        p = [lerp(E - 4.2, E + 4.8, q), 0.16, -2.6];
        ry = lerp(0, PI / 2, ease(clamp(q * 8)));
      }
      return {
        fikri: C(p, ry, { outfit: 'work', walk: t > 1.2 ? 1 : 0, hidden: t < 1.2, mood: 'tired', look: [p[0] + 3, 1.5, p[2]] }),
      };
    },
  },
  // 2 minimart
  {
    id: 'mart',
    t0: 6.5,
    t1: 13,
    set: 'ext',
    light: 'ext',
    cam: [K(0, [E + 9.2, 1.7, -1.0], [E + 9.7, 1.25, -6.9], 44), K(1, [E + 9.6, 1.6, -3.0], [E + 9.7, 1.3, -6.9], 40)],
    chars: (_u, t) => {
      const yawn = seg(t, 9.2, 9.6) * (1 - seg(t, 11.0, 11.5));
      return {
        fikri: C([E + 9.7, 0.17, -7.15], 0, {
          outfit: 'work',
          mood: yawn > 0.5 ? 'tired' : 'bored',
          armR: yawn > 0.01 ? [lerp(0.1, 1.2, yawn), 0.1, lerp(0.1, 2.2, yawn)] : undefined,
          look: [E + 9.7, 1.5, 0],
        }),
      };
    },
  },
  // 3 odi frontal wide
  {
    id: 'odi1',
    t0: 13,
    t1: 19,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-4.5, 1.15, 1.55], [-4.5, 1.0, -1.7], 58), K(1, [-4.5, 1.2, 0.9], [-4.5, 1.1, -1.7], 50)],
    chars: (u, t) => {
      const point = seg(t, 16.0, 16.4) * (1 - seg(t, 18.4, 18.8));
      return {
        odi: C(odiDoor, 0, {
          mood: 'tired',
          armL: point > 0.01 ? [0.2, lerp(0.1, 1.4, point), 0.1] : undefined,
          look: [-4.5, 1.3, 1.5],
          headTilt: u * 0.08,
        }),
      };
    },
  },
  // 4 fikri reaction
  {
    id: 'fikri_react',
    t0: 19,
    t1: 22.5,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-1.0, 1.45, 1.45], [-2.7, 1.3, 0.2], 48), K(1, [-1.3, 1.45, 1.35], [-2.7, 1.3, 0.2], 42)],
    chars: (u, _t) => ({
      fikri: C([-2.7, 0, 0.2], face([-2.7, 0, 0.2], [-1.0, 0, 1.45]) + 0.4, {
        outfit: 'work',
        mood: u < 0.15 ? 'neutral' : 'shock',
        look: [-1.0, 1.45, 1.45],
        armL: [0.3, 0.2, 0.9],
        armR: [0.3, 0.2, 0.9],
        bounce: u > 0.12 && u < 0.35 ? 0.5 : 0,
      }),
    }),
  },
  // 5 odi close
  {
    id: 'odi2',
    t0: 22.5,
    t1: 29,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-4.5, 1.3, 0.75], [-4.5, 1.2, -1.7], 44), K(1, [-4.5, 1.3, 0.15], [-4.5, 1.25, -1.7], 40)],
    chars: (u, t) => {
      const wag = seg(t, 25.8, 26.1) * (1 - seg(t, 27.0, 27.3));
      return {
        odi: C(odiDoor, 0, {
          mood: t > 27.2 ? 'smug' : 'bored',
          armL: [0.1, 0.1 + wag * 0.0, 0.2],
          armR: wag > 0.01 ? [1.3, 0.1, 1.5] : [0, 0.1, 0.2],
          look: [-4.5, 1.3, 1.5],
          headTilt: Math.sin(u * 6) * 0.05,
        }),
      };
    },
  },
  // 6a fikri argues
  {
    id: 'argueA',
    t0: 29,
    t1: 33.1,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-4.9, 1.4, 1.25], [-2.6, 1.25, 0.25], 46), K(1, [-4.6, 1.4, 1.2], [-2.6, 1.25, 0.25], 42)],
    chars: (_u, t) => ({
      fikri: C(fikriHall, face(fikriHall, [-4.9, 0, 1.25]) - 0.45, {
        outfit: 'work',
        mood: 'angry',
        armL: [0.4 + Math.sin(t * 5) * 0.2, 0.9, 0.7],
        armR: [0.4 + Math.cos(t * 5) * 0.2, 0.9, 0.7],
        look: [-4.9, 1.4, 1.25],
      }),
    }),
  },
  // 6b odi answers
  {
    id: 'argueB',
    t0: 33.1,
    t1: 37,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-2.3, 1.4, 0.75], [-4.15, 1.3, -0.75], 46), K(1, [-2.5, 1.4, 0.7], [-4.15, 1.3, -0.75], 40)],
    chars: (u) => ({
      odi: C(odiOut, face(odiOut, [-2.3, 0, 0.75]) + 0.3, {
        mood: 'angry',
        armL: [0.95, -0.35, 1.9],
        armR: [0.95, -0.35, 1.9],
        look: [-2.3, 1.4, 0.75],
        headTilt: u * 0.1,
      }),
    }),
  },
  // 7 odi yells
  {
    id: 'yell',
    t0: 37,
    t1: 40,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-2.2, 1.45, 1.0], [-4.15, 1.25, -0.75], 48), K(1, [-2.6, 1.45, 0.8], [-4.15, 1.25, -0.75], 42)],
    shake: 1,
    chars: (u) => ({
      odi: C(odiOut, face(odiOut, [-2.2, 0, 1.0]), {
        mood: 'scream',
        armL: [1.5, 0.3, 2.2],
        armR: [1.5, 0.3, 2.2],
        look: [-2.2, 1.45, 1.0],
        lean: 0.12 * Math.sin(u * 3.14),
      }),
    }),
  },
  // 8 ibu arrives
  {
    id: 'ibu_arrive',
    t0: 40,
    t1: 48,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-6.6, 1.2, 0.0], [3, 1.25, 0.0], 50), K(1, [-6.0, 1.2, 0.0], [1, 1.25, 0.0], 48)],
    chars: (u, t) => {
      const w = seg(t, 40.4, 46.4);
      return {
        fikri: C([-3.9, 0, 0.9], PI / 2 - 0.2, { outfit: 'work', mood: 'worry', look: [lerp(7, -0.6, w), 1.5, 0] }),
        odi: C([-3.7, 0, -0.95], PI / 2 + 0.25, {
          mood: t > 42.7 ? 'smug' : 'angry',
          armL: [0.2, 0.2, 0.2],
          armR: t > 44 && t < 45.8 ? [1.3, 0.2, 1.4] : undefined,
          look: [lerp(7, -0.6, w), 1.5, 0],
        }),
        ibu: C([lerp(7.5, -1.2, w), 0, 0.0], -PI / 2 + 0.0, {
          mood: 'angry',
          walk: w > 0 && w < 1 ? 1 : 0,
          armR: [0.9, 0.2, 0.5],
          armL: [Math.sin(t * 8.6) * 0.5, 0.2, 0.4],
          propR: 'stick',
          look: [-4, 1.5, 0],
          bounce: 0,
        }),
      };
      void u;
    },
  },
  // 9 stick poke door (frame0 composition)
  {
    id: 'poke',
    t0: 48,
    t1: 56,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-2.3, 1.1, -0.55], [8, 1.1, -1.4], 80), K(1, [-1.9, 1.1, -0.5], [8, 1.1, -1.4], 76)],
    chars: (_u, t) => {
      const poke = t > 50.2 ? Math.abs(Math.sin((t - 50.2) * 2.3)) : 0;
      const ibuP: V3 = [2.5, 0, 0.0];
      return {
        ibu: C(ibuP, face(ibuP, [0.37, 0, -1.47]), {
          mood: 'angry',
          armR: [1.38 + poke * 0.1, 0.12, 0.1],
          armL: [1.3 + poke * 0.1, 0.35, 0.2],
          propR: 'stick',
          look: [0.37, 1.1, -1.47],
          lean: 0.05,
        }),
        fikri: C([4.5, 0, -0.1], -PI / 2 - 0.1, {
          outfit: 'work',
          mood: t < 53 ? 'shock' : 'worry',
          look: [2.5, 1.5, 0.2],
          armL: [0.1, 0.15, 0.1],
          armR: [0.1, 0.15, 0.1],
        }),
        odi: C([5.2, 0, 0.75], -PI / 2 - 0.3, { mood: 'worry', look: [2.5, 1.5, 0.2], armR: [1.2, 0.2, 2.2] }),
      };
    },
  },
  // 10 jiggle handle + key
  {
    id: 'lock',
    t0: 56,
    t1: 62,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-2.6, 1.3, 0.9], [0.8, 1.1, -0.8], 56), K(1, [-2.2, 1.3, 0.9], [0.8, 1.15, -0.8], 52)],
    chars: (_u, t) => {
      const jig = t > 56.3 && t < 58.5;
      const keyUp = seg(t, 58.6, 59.1) * (1 - seg(t, 60.0, 60.4));
      const push = seg(t, 60.6, 61.6);
      return {
        ibu: C([0.5, 0, lerp(-0.85, -1.0, push)], PI + 0.25, {
          mood: jig ? 'angry' : 'neutral',
          armR: [1.35 + (jig ? Math.sin(t * 38) * 0.05 : 0), 0.05, 0.25],
          armL: [0.2, 0.3, 0.3],
          look: [0.4, 1.3, -1.45],
        }),
        fikri: C([1.6, 0, -0.3], face([1.6, 0, -0.3], [-1.5, 0, 0.75]), {
          outfit: 'work',
          mood: t < 58.5 ? 'bored' : 'smug',
          propR: keyUp > 0.02 || t < 60.4 ? 'key' : undefined,
          armR: keyUp > 0.01 ? [lerp(0.1, 1.0, keyUp), 0.3, lerp(0.1, 1.2, keyUp)] : [0.1, 0.1, 0.1],
          armL: [0.2, 0.2, 0.1],
          look: [-1.5, 1.4, 0.75],
        }),
        odi: C([2.4, 0, 0.3], face([2.4, 0, 0.3], [0.5, 0, -0.9]), { mood: 'worry', look: [0.5, 1.3, -1.0], armR: [1.2, 0.2, 2.0] }),
      };
    },
  },
  // 11 raid inside room
  {
    id: 'raid',
    t0: 62,
    t1: 72,
    set: 'room',
    light: 'room_dawn',
    cam: [
      K(0, [R + 0.8, 1.75, 3.7], [R + 0.2, 1.0, -0.2], 52),
      K(0.45, [R + 1.0, 1.7, 3.4], [R + 0.8, 1.0, 0.0], 50),
      K(1, [R - 0.2, 1.6, 3.3], [R - 0.8, 0.9, -0.2], 50),
    ],
    chars: (_u, t) => {
      const under = seg(t, 67.8, 68.6);
      return {
        ibu: C([R - 0.65, 0, t < 67.8 ? -0.1 : 0.1], t < 67.8 ? face([R - 0.65, 0, -0.1], [R + 1.5, 0, 0.5]) : face([R - 0.65, 0, 0.1], [R - 1.7, 0, -0.8]), {
          mood: 'angry',
          propR: 'phone',
          armR: [1.2, 0.2, 1.0],
          armL: [0.3, 0.3, 0.3],
          lean: lerp(0, 0.95, ease(under)),
          look: t < 67.8 ? [R + 1.5, 1.2, 0.5] : [R - 1.7, 0.1, -0.8],
        }),
        odi: C([R + 1.45, 0, 0.55], PI / 2, {
          mood: 'worry',
          armR: [lerp(0.1, 1.2, seg(t, 65.2, 65.8)), 0.2, 0.5],
          armL: [0.2, 0.2, 0.3],
          look: [R + 2.2, 1.2, 0.55],
          lean: t > 66.4 && t < 68.4 ? 0.2 : 0,
        }),
        fikri: C([R + 0.35, 0, 0.9], 0.2, {
          outfit: 'work',
          mood: 'smug',
          armL: [0.7, -0.3, 1.9],
          armR: [0.7, -0.3, 1.9],
          look: [R - 0.65, 1.3, 0],
        }),
      };
    },
  },
  // 12 fikri smug + ibu
  {
    id: 'smug',
    t0: 72,
    t1: 80,
    set: 'room',
    light: 'room_dawn',
    cam: [K(0, [R - 0.05, 1.3, 2.8], [R - 0.05, 1.15, -1.1], 48), K(1, [R - 0.05, 1.3, 2.3], [R - 0.05, 1.15, -1.1], 44)],
    chars: (u, t) => ({
      fikri: C([R - 0.55, 0, -1.1], 0.05, {
        outfit: 'work',
        mood: t < 76 ? 'smug' : 'neutral',
        armL: [0.2, 0.15, 0.2],
        armR: [0.0, 0.25, 0.2],
        look: [R, 1.4, 3],
        headTilt: -0.05,
      }),
      ibu: C([R + 0.5, 0, -1.1], -0.05, {
        mood: t < 76 ? 'worry' : 'smile',
        armL: [0.9, -0.3, 1.8],
        armR: [0.8, -0.3, 1.8],
        look: [R, 1.4, 3],
        bounce: u > 0.8 ? 0.2 : 0,
      }),
    }),
  },
  // 13 ibu places nasi
  {
    id: 'nasi',
    t0: 80,
    t1: 86,
    set: 'room',
    light: 'room_dawn',
    cam: [K(0, [R + 1.5, 1.7, 2.3], [R + 0.8, 1.0, -1.2], 48), K(1, [R + 1.3, 1.65, 2.0], [R + 0.8, 1.0, -1.2], 44)],
    chars: (_u, t) => {
      const ib: V3 = [R + 0.6, 0, -1.0];
      const place = seg(t, 81.2, 82.2);
      return {
        ibu: C(ib, face(ib, [R + 1.2, 0, -1.45]), {
          mood: 'smile',
          propR: t < 82.2 ? 'nasi' : undefined,
          armR: [lerp(0.5, 1.0, place), 0.15, lerp(0.8, 0.5, place)],
          armL: [0.3, 0.3, 0.4],
          look: [R + 1.2, 0.9, -1.45],
          lean: place * 0.25,
        }),
        fikri: C([R - 0.3, 0, 0.3], face([R - 0.3, 0, 0.3], [R + 1.2, 0, -0.65]), {
          hidden: true,
          outfit: 'work',
          mood: t < 83.5 ? 'worry' : 'tired',
          look: [R + 1.2, 1.3, -0.65],
          armL: [0.1, 0.15, 0.1],
        }),
      };
    },
  },
  // 14 exterior night
  {
    id: 'ext2',
    t0: 86,
    t1: 92,
    set: 'ext',
    light: 'ext',
    cam: [K(0, [E + 6, 1.6, 8], [E - 0.5, 2.6, -3], 56), K(1, [E + 3, 2.0, 7], [E - 0.5, 2.8, -3], 56)],
    chars: (_u, t) => {
      const w = seg(t, 86.2, 91.8);
      return {
        fikri: C([lerp(E - 4.2, E + 4.5, w), 0.16, -2.6], PI / 2, {
          outfit: 'work',
          walk: w > 0 && w < 1 ? 1 : 0,
          mood: 'tired',
          look: [E + 8, 1.4, -2.6],
        }),
      };
    },
  },
  // 15 morning empty wrapper
  {
    id: 'wrapper',
    t0: 92,
    t1: 100,
    set: 'room',
    light: 'room_dawn',
    cam: [K(0, [R + 1.5, 1.5, 1.6], [R + 1.0, 0.9, -1.3], 42), K(0.4, [R + 1.4, 1.5, 1.4], [R + 1.0, 0.9, -1.3], 44), K(0.45, [R + 0.2, 1.55, 3.2], [R + 0.6, 1.0, -0.4], 56), K(1, [R + 0.2, 1.5, 3.0], [R + 0.6, 1.0, -0.4], 54)],
    chars: (_u, t) => ({
      ibu: C([R + 0.75, 0, -1.1], face([R + 0.75, 0, -1.1], [R + 1.2, 0, -1.45]), {
        mood: t < 95.5 ? 'worry' : 'shock',
        armL: [0.9, 0.3, 1.0],
        armR: [0.9, 0.3, 1.0],
        look: [R + 1.2, 0.9, -1.45],
        lean: 0.1,
        bounce: t > 92.5 && t < 93.3 ? 0.5 : 0,
      }),
      odi: C([R + 0.15, 0, 0.0], face([R + 0.15, 0, 0], [R + 1.2, 0, -1.45]), {
        mood: t < 96 ? 'neutral' : 'shock',
        armR: [1.2, 0.3, 2.0],
        look: [R + 1.2, 0.9, -1.45],
      }),
      fikri: C([R - 0.7, 0, 0.3], face([R - 0.7, 0, 0.3], [R + 1.2, 0, -1.45]), {
        outfit: 'work',
        mood: t < 96 ? 'tired' : 'worry',
        look: [R + 1.2, 0.9, -1.45],
        armL: [0.7, -0.3, 1.9],
        armR: [0.7, -0.3, 1.9],
      }),
    }),
  },
  // 16 night stakeout (reference composition)
  {
    id: 'stakeout',
    t0: 100,
    t1: 108,
    set: 'room',
    light: 'room_night',
    cam: [K(0, [R - 0.05, 1.28, 3.1], [R - 0.05, 1.15, -1.1], 50), K(1, [R - 0.05, 1.3, 2.6], [R - 0.05, 1.15, -1.1], 46)],
    chars: (u, t) => ({
      fikri: C([R - 0.55, 0, -1.1], 0.0, {
        outfit: 'home',
        mood: t < 104.6 ? 'grin' : 'smug',
        propR: 'lantern',
        armR: [0.35, 0.3, 0.35],
        armL: [0.1, 0.55, 0.2],
        look: [R, 1.4, 3],
      }),
      ibu: C([R + 0.5, 0, -1.1], -0.05, {
        mood: t < 104.6 ? 'bored' : 'worry',
        propR: 'phone',
        armR: [0.85, 0.2, 1.5],
        armL: [0.4, 0.2, 0.9],
        look: [R, 1.2, 2],
        headTilt: 0.04 * Math.sin(u * 6),
      }),
    }),
  },
  // 17 speaker push-in
  {
    id: 'speaker',
    t0: 108,
    t1: 114,
    set: 'room',
    light: 'room_night',
    cam: [K(0, [R + 1.7, 1.45, 2.2], [R + 0.7, 1.0, -0.9], 56), K(1, [R + 1.2, 1.2, -0.2], [R + 1.45, 1.0, -1.75], 36)],
    shake: 0.7,
    chars: (_u, t) => ({
      fikri: C([R - 0.7, 0, 0.0], face([R - 0.7, 0, 0.0], [R + 1.45, 0, -1.75]), {
        outfit: 'home',
        mood: t < 110 ? 'smug' : 'worry',
        propR: 'lantern',
        armR: [0.35, 0.3, 0.35],
        look: [R + 1.45, 1.0, -1.75],
      }),
      ibu: C([R + 0.0, 0, 0.45], face([R + 0.0, 0, 0.45], [R + 1.45, 0, -1.75]), {
        mood: t < 110 ? 'worry' : 'scream',
        propR: 'phone',
        armR: [0.9, 0.2, 1.6],
        armL: [0.9, -0.2, 1.7],
        look: [R + 1.45, 1.0, -1.75],
        lean: 0.12,
      }),
    }),
  },
  // 18 scream
  {
    id: 'scream',
    t0: 114,
    t1: 120,
    set: 'room',
    light: 'room_night',
    cam: [K(0, [R + 0.1, 1.35, 3.2], [R + 0.1, 1.15, 0.1], 56), K(1, [R + 0.1, 1.3, 2.8], [R + 0.1, 1.2, 0.1], 52)],
    shake: 2.2,
    chars: (_u, t) => {
      const hop = t < 117 ? 1 : 0;
      return {
        fikri: C([R - 0.45, 0, 0.1], 0.1, {
          outfit: 'home',
          mood: 'shock',
          propR: 'lantern',
          armR: [0.5, 0.4, 0.5],
          armL: [0.3, 0.7, 0.4],
          look: [R, 1.3, 3],
          bounce: hop * 0.6,
        }),
        ibu: C([R + 0.6, 0, 0.1], -0.15, {
          mood: 'scream',
          propR: 'phone',
          armR: [1.2, 1.0, 0.6],
          armL: [1.0, 1.2, 0.4],
          look: [R, 1.3, 3],
          bounce: hop * 1.2,
          headTilt: Math.sin(t * 16) * 0.05 * hop,
        }),
      };
    },
  },
  // 19 fikri picks speaker
  {
    id: 'pickup',
    t0: 120,
    t1: 127,
    set: 'room',
    light: 'room_night',
    cam: [K(0, [R + 0.9, 1.5, 1.9], [R + 1.3, 1.15, -0.8], 46), K(1, [R + 1.0, 1.45, 1.6], [R + 1.25, 1.25, -0.7], 40)],
    chars: (_u, t) => {
      const turn = ease(seg(t, 122.5, 123.6));
      const grab = seg(t, 120.6, 121.5);
      return {
        fikri: C([R + 1.25, 0, -0.7], lerp(PI, 0, turn), {
          outfit: 'home',
          mood: t < 122.5 ? 'worry' : 'shock',
          propR: t > 121.4 ? 'speaker' : undefined,
          armR: t < 121.5 ? [lerp(0.2, 1.2, grab), 0.1, 0.3] : [0.85, 0.35, 1.0],
          armL: [0.2, 0.3, 0.3],
          look: t < 122.5 ? [R + 1.45, 1.0, -1.75] : [R + 1.2, 1.3, 3],
        }),
        ibu: C([R + 0.1, 0, 0.5], face([R + 0.1, 0, 0.5], [R + 1.25, 0, -0.7]), {
          mood: t < 124 ? 'worry' : 'neutral',
          propR: 'phone',
          armR: [0.9, 0.2, 1.6],
          look: [R + 1.25, 1.2, -0.7],
        }),
      };
    },
  },
  // 20 odi in bed
  {
    id: 'odi_bed',
    t0: 127,
    t1: 135,
    set: 'odi',
    light: 'odi',
    cam: [K(0, [O - 0.2, 2.3, 0.4], [O - 0.6, 1.0, -1.2], 50), K(1, [O - 0.4, 2.2, 0.0], [O - 0.6, 1.0, -1.2], 44)],
    chars: (_u, t) => {
      const tap = t > 131.2 && t < 131.9;
      return {
        odi: C([O - 0.6, 0.86, 0.2], 0, {
          mood: t < 131 ? 'worry' : t < 133 ? 'bored' : 'tired',
          lie: 1,
          propR: 'phone',
          armR: [1.25 + (tap ? Math.sin(t * 40) * 0.03 : 0), 0.1, 0.9],
          armL: [0.3, 0.2, 0.3],
        }),
      };
    },
  },
  // 21a hall confrontation
  {
    id: 'confront1',
    t0: 135,
    t1: 139.5,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [-0.4, 1.4, 1.3], [1.4, 1.2, -0.2], 50), K(1, [-0.2, 1.4, 1.1], [1.4, 1.25, -0.2], 44)],
    chars: (_u, t) => ({
      odi: C([-0.1, 0, 0.4], PI / 2 - 0.3, { hidden: true, mood: 'tired', propR: 'phone', armR: [0.7, 0.2, 1.3], look: [1.3, 1.4, -0.1] }),
      fikri: C([1.4, 0, -0.2], -PI / 2 + 0.2, {
        outfit: 'home',
        mood: 'grin',
        propR: 'speaker',
        armR: [1.1 + Math.sin(t * 5) * 0.05, 0.15, 1.1],
        armL: [0.5, 0.8, 0.5],
        look: [-0.1, 1.4, 0.4],
      }),
    }),
  },
  // 21b odi shock
  {
    id: 'confront2',
    t0: 139.5,
    t1: 143,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [1.9, 1.4, 1.2], [-0.4, 1.25, 0.2], 52), K(1, [1.5, 1.4, 1.0], [-0.3, 1.25, 0.3], 46)],
    chars: (_u, t) => ({
      odi: C([-0.2, 0, 0.3], PI / 2 + 0.1, {
        mood: t > 139.7 ? 'shock' : 'tired',
        propR: 'phone',
        armR: [0.7, 0.2, 1.3],
        armL: [0.5, 0.5, 0.4],
        look: [2, 1.4, 0.3],
        bounce: t > 139.8 && t < 140.4 ? 0.6 : 0,
      }),
      ibu: C([-1.0, 0, -0.7], PI / 2 + 0.2, { mood: 'shock', armL: [0.9, -0.3, 1.8], armR: [0.8, -0.3, 1.8], look: [2, 1.4, 0.3] }),
      fikri: C([1.5, 0, 0.55], -PI / 2 + 0.3, { hidden: true, outfit: 'home', mood: 'smug', propR: 'speaker', armR: [1.1, 0.15, 1.1], look: [-0.2, 1.4, 0.3] }),
    }),
  },
  // 22 cat
  {
    id: 'cat',
    t0: 143,
    t1: 149,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [2.9, 0.95, 1.5], [0.3, 0.75, -0.1], 62), K(1, [2.5, 0.9, 1.45], [0.3, 0.75, -0.1], 58)],
    chars: (_u, t) => ({
      odi: C([-0.9, 0, 0.55], PI / 2 - 0.2, { mood: 'shock', look: [1.6, 0.4, 0.1], armR: [0.2, 0.2, 0.2] }),
      fikri: C([-0.3, 0, -0.85], PI / 2 - 0.1, { outfit: 'home', mood: t < 146.4 ? 'shock' : 'smug', look: [1.6, 0.4, 0.1], propR: 'speaker', armR: [0.5, 0.2, 0.9] }),
      ibu: C([0.2, 0, 0.2], PI / 2 - 0.1, { mood: t < 146.4 ? 'shock' : 'angry', look: [1.6, 0.4, 0.1], armR: [0.9, 0.2, 1.4], armL: [0.9, -0.2, 1.4] }),
    }),
    cat: (_u, t): CatState => {
      const w = seg(t, 143.2, 146.2);
      return { p: [lerp(6, 1.5, w), 0, 0.15], ry: -PI / 2 + 0.0, pose: w < 1 ? 'walk' : 'sit', rice: true };
    },
  },
  // 23 fine
  {
    id: 'fine',
    t0: 149,
    t1: 156,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [0.0, 1.35, 1.5], [0.0, 1.2, -0.6], 74), K(1, [0.0, 1.35, 1.4], [0.0, 1.2, -0.6], 68)],
    chars: (_u, t) => ({
      ibu: C([0.55, 0, -0.7], face([0.55, 0, -0.7], [-0.55, 0, -0.7]), {
        mood: t < 153 ? 'angry' : 'smile',
        armR: [1.2, 0.2, 0.4],
        armL: [0.3, 0.5, 0.4],
        look: [-0.55, 1.4, -0.7],
      }),
      odi: C([-0.55, 0, -0.7], face([-0.55, 0, -0.7], [0.55, 0, -0.7]), {
        mood: t < 153 ? 'shock' : 'worry',
        armL: [0.8, 0.4, 1.2],
        armR: [0.8, 0.4, 1.2],
        look: [0.55, 1.4, -0.7],
        bounce: t > 153 && t < 154 ? 0.4 : 0,
      }),
    }),
  },
  // 24 outro
  {
    id: 'outro',
    t0: 156,
    t1: 160,
    set: 'hall',
    light: 'hall',
    cam: [K(0, [0.3, 1.4, 1.5], [0.3, 1.2, -0.9], 58), K(1, [0.3, 1.45, 1.2], [0.3, 1.25, -0.9], 48)],
    chars: (_u, t) => ({
      fikri: C([0.3, 0, -0.9], 0, {
        outfit: 'home',
        mood: 'grin',
        propR: 'speaker',
        armR: [1.2, 0.15, 1.4],
        armL: [0.4, 0.7, 0.4],
        look: [0.3, 1.5, 3],
        headTilt: Math.sin(t * 2) * 0.06,
      }),
    }),
  },
];

// ---------- captions ----------
const N = 'narr' as const;
export const CAPTIONS: Caption[] = [
  { t0: 0.6, t1: 3.5, who: N, text: 'Fikri, anak kos yang kerja *shift malam*.' },
  { t0: 3.7, t1: 6.4, who: N, text: 'Berangkat malam, pulang *subuh*.' },
  { t0: 6.9, t1: 9.8, who: N, text: 'Hidupnya tenang… *sampai suatu pagi*.' },
  { t0: 10.1, t1: 12.9, who: N, text: 'Tetangganya sudah *menunggu* di depan kamar.' },
  { t0: 13.4, t1: 18.7, who: 'odi', label: 'ODI', text: 'Fik… tiap malam ada *suara cewek nangis* dari kamar lo!' },
  { t0: 19.2, t1: 21.8, who: 'fikri', label: 'FIKRI', text: 'Hah?! *Cewek*?!' },
  { t0: 22.8, t1: 28.7, who: 'odi', label: 'ODI', text: 'Ini kos putra. *Dilarang bawa cewek.* Bawa cewek bisa *diusir*.' },
  { t0: 29.2, t1: 32.8, who: 'fikri', label: 'FIKRI', text: 'Gue kerja malam, Di! *Mana sempet* bawa cewek?!' },
  { t0: 33.1, t1: 36.8, who: 'odi', label: 'ODI', text: 'Tapi suaranya *jelas banget*, dari kamar lo!' },
  { t0: 37.2, t1: 39.6, who: 'odi', label: 'ODI', text: 'BU KOOOS!!!' },
  { t0: 40.5, t1: 43.6, who: 'ibu', label: 'IBU KOS', text: 'Siapa yang teriak *pagi-pagi*?!' },
  { t0: 43.9, t1: 46.9, who: 'odi', label: 'ODI', text: 'Bu, kamar Fikri ada *cewek nangisnya*!' },
  { t0: 47.1, t1: 48.0, who: 'ibu', label: 'IBU KOS', text: '*APA*?!' },
  { t0: 48.3, t1: 52.3, who: 'ibu', label: 'IBU KOS', text: 'Fikri! *Buka pintunya!* Ibu geledah sekarang!' },
  { t0: 52.8, t1: 55.8, who: 'fikri', label: 'FIKRI', text: 'I-iya, Bu… *sabar* dulu…' },
  { t0: 56.3, t1: 58.5, who: 'ibu', label: 'IBU KOS', text: 'Pintu *dikunci*, nih!' },
  { t0: 58.7, t1: 61.8, who: 'fikri', label: 'FIKRI', text: 'Yaelah, Bu… *nih kuncinya*.' },
  { t0: 62.3, t1: 65.4, who: 'ibu', label: 'IBU KOS', text: 'Mana *ceweknya*?! Keluar kamu!' },
  { t0: 65.9, t1: 68.5, who: 'odi', label: 'ODI', text: 'Lemari… *kosong*.' },
  { t0: 68.9, t1: 71.7, who: 'ibu', label: 'IBU KOS', text: 'Kolong kasur… *kosong juga*?!' },
  { t0: 72.3, t1: 76.0, who: 'fikri', label: 'FIKRI', text: 'Tuh kan, Bu. *Gak ada siapa-siapa*.' },
  { t0: 76.3, t1: 79.8, who: 'ibu', label: 'IBU KOS', text: 'Hmm… mungkin dia *lapar*. Nih, ibu kasih *nasi bungkus*.' },
  { t0: 80.4, t1: 83.4, who: 'ibu', label: 'IBU KOS', text: 'Taruh sini. Biar dia *tenang*.' },
  { t0: 83.8, t1: 85.9, who: 'fikri', label: 'FIKRI', text: 'Bu, ini *beneran*?' },
  { t0: 86.4, t1: 91.6, who: N, text: 'Malam itu Fikri tetap berangkat kerja… dan kamarnya *sunyi*. Katanya.' },
  { t0: 92.4, t1: 95.6, who: 'ibu', label: 'IBU KOS', text: 'Nasinya… *HABIS*!' },
  { t0: 95.9, t1: 99.0, who: 'odi', label: 'ODI', text: 'Berarti dia *beneran ada*, Bu!' },
  { t0: 100.5, t1: 104.5, who: 'fikri', label: 'FIKRI', text: 'Katanya mau *disisain*!' },
  { t0: 104.8, t1: 107.8, who: 'ibu', label: 'IBU KOS', text: 'Husss! Diam… *dia datang*.' },
  { t0: 108.6, t1: 111.6, who: N, text: 'Lalu… dari arah meja… *terdengar*.' },
  { t0: 112.2, t1: 113.9, who: N, text: 'Huhuhu… *huhuhu*…' },
  { t0: 114.3, t1: 116.9, who: 'ibu', label: 'IBU KOS', text: 'HUAAA! *HANTUUU*!!' },
  { t0: 117.4, t1: 119.8, who: 'fikri', label: 'FIKRI', text: 'Tunggu… *tunggu*…' },
  { t0: 120.4, t1: 123.8, who: 'fikri', label: 'FIKRI', text: 'Eh… ini kan *speaker gue*?' },
  { t0: 124.0, t1: 126.9, who: 'fikri', label: 'FIKRI', text: 'Kok *nyambung* ke HP Odi?!' },
  { t0: 127.5, t1: 130.9, who: 'odi', label: 'ODI', text: 'Duh… sinetronnya *sedih banget*.' },
  { t0: 131.1, t1: 134.8, who: 'odi', label: 'ODI', text: 'Kok HP gue *sunyi*? Naikin volume ah…' },
  { t0: 135.3, t1: 139.3, who: 'fikri', label: 'FIKRI', text: 'Di! Speaker gue *nyambung otomatis* ke HP lo!' },
  { t0: 139.7, t1: 142.9, who: 'odi', label: 'ODI', text: 'HAH?! Jadi yang nangis… *sinetron gue*?!' },
  { t0: 143.3, t1: 146.4, who: 'ibu', label: 'IBU KOS', text: 'Terus *nasi bungkusnya* ke mana?' },
  { t0: 146.9, t1: 148.9, who: 'fikri', label: 'FIKRI', text: 'Ya… *si Mimi*.' },
  { t0: 149.3, t1: 152.9, who: 'ibu', label: 'IBU KOS', text: 'Odi! Denda *berisik*, seratus ribu!' },
  { t0: 153.1, t1: 155.9, who: 'odi', label: 'ODI', text: 'Lah… *kok gue*?!' },
  { t0: 156.3, t1: 159.8, who: N, text: 'Cek speaker lo… *jangan-jangan bunyinya di kamar orang*.' },
];

// ---------- lookup ----------
const shotCache: Shot[] = SHOTS;
export function shotAt(t: number): Shot {
  for (const s of shotCache) if (t >= s.t0 && t < s.t1) return s;
  return shotCache[shotCache.length - 1];
}
export function captionAt(t: number): Caption | null {
  for (const c of CAPTIONS) if (t >= c.t0 && t < c.t1) return c;
  return null;
}
export function camAt(shot: Shot, u: number): CamKey {
  const k = shot.cam;
  if (u <= k[0].u) return k[0];
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i];
    const b = k[i + 1];
    if (u <= b.u) {
      const x = b.u === a.u ? 1 : (u - a.u) / (b.u - a.u);
      const e = x;
      return { u, pos: lerp3(a.pos, b.pos, e), look: lerp3(a.look, b.look, e), fov: lerp(a.fov ?? 45, b.fov ?? 45, e) };
    }
  }
  return k[k.length - 1];
}
export function evalFrame(t: number): { shot: Shot; u: number; cs: CharMap; cat?: CatState } {
  const shot = shotAt(t);
  const u = clamp((t - shot.t0) / (shot.t1 - shot.t0));
  return { shot, u, cs: shot.chars(u, t), cat: shot.cat?.(u, t) };
}
export { DURATION };
