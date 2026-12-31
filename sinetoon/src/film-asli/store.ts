export type V3 = [number, number, number];
export type CharId = 'fikri' | 'odi' | 'ibu';
export type SetId = 'hall' | 'room' | 'odi' | 'ext';
export type Mood =
  | 'neutral'
  | 'tired'
  | 'shock'
  | 'smile'
  | 'smug'
  | 'angry'
  | 'sad'
  | 'worry'
  | 'grin'
  | 'scream'
  | 'bored'
  | 'cry'
  | 'jealous'
  | 'panic'
  | 'soft'
  | 'laughbig';

export interface CharState {
  p: V3;
  ry: number;
  outfit?: string;
  walk?: number; // 0..1
  mood?: Mood;
  /** [forward raise, outward spread, elbow bend] */
  armL?: V3;
  armR?: V3;
  look?: V3;
  propR?: string;
  propL?: string;
  sit?: number; // 0..1 sit on edge (legs forward)
  lie?: number; // 0..1 lying on back
  lean?: number; // body lean forward (rad)
  bounce?: number;
  hidden?: boolean;
  headTilt?: number;
  scale?: number;
  /** Pose terhitung kendaraan (seat anchor, anti-tembus 2026-12-30) */
  legSpread?: number; // rad, kaki membuka ke samping (motor)
  hipPitch?: number; // rad, ganti sudut paha duduk (motor)
  kneeBend?: number; // rad, ganti tekuk lutut duduk (motor)
  armYawL?: number;
  armYawR?: number;
  kneel?: number; // 0..1 berlutut melamar satu lutut
  shadowY?: number; // lantai kontak bayangan bila root di bawah lantai
  /** Lapisan motion hidup Bang Motion (2026-12-31, anti-kaku) */
  actT?: number; // detik lokal adegan, untuk envelope deterministik
  gesture?: number; // 0..1 denyut gestur bicara/reaksi saat ini
  sway?: number; // -1..1 pindah berat badan (bahu/pinggul, kaki tetap)
  headNod?: number; // rad angguk kepala (pitch), tertunda dari gestur
  handPose?: "relax" | "open" | "fist" | "point" | "grip" | "flat";
}

export interface CatState {
  p: V3;
  ry: number;
  pose?: 'sit' | 'eat' | 'walk' | 'sleep';
  rice?: boolean;
  hidden?: boolean;
}

export interface CamKey {
  u: number;
  pos: V3;
  look: V3;
  fov?: number;
}

export type CharMap = Partial<Record<CharId, CharState>>;

export interface Shot {
  id: string;
  t0: number;
  t1: number;
  set: SetId;
  cam: CamKey[];
  chars: (u: number, t: number) => CharMap;
  cat?: (u: number, t: number) => CatState;
  /** lighting preset */
  light?: 'hall' | 'room_night' | 'room_dawn' | 'odi' | 'ext';
  shake?: number;
}

export interface Caption {
  t0: number;
  t1: number;
  who?: CharId | 'narr';
  label?: string;
  text: string;
}

export interface Frame {
  shot: Shot | null;
  u: number;
  t: number;
  cs: CharMap;
  cat?: CatState;
  caption: Caption | null;
  shotChanged: boolean;
}

export const DURATION = 160;

export const store = {
  time: 0,
  playing: false,
  duration: DURATION,
  seeked: false,
  ended: false,
  frame: {
    shot: null,
    u: 0,
    t: 0,
    cs: {},
    caption: null,
    shotChanged: false,
  } as Frame,
};
