import type { CamKey, CharState, Mood, V3 } from "@/film-asli/store";
import type { Role } from "@/lib/stories";

export const MARKS: Record<Role, { p: V3; ry: number }> = {
  H: { p: [-0.95, 0, 0.6], ry: 0.3 },
  P: { p: [1.0, 0, 0.45], ry: -0.3 },
  T: { p: [0.15, 0, -0.95], ry: 0 },
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/**
 * Lapisan motion hidup (Bang Motion kartun lentur, 2026-12-31).
 * Akar kaku lama: pose per shot konstan, hanya goyangan sin kecil, semua
 * bagian mulai/berhenti bersamaan. Sekarang tiap pose diberi:
 * ancang-ancang (mundur sebentar) -> aksi overshoot -> settle berosilasi,
 * gestur bicara berdenyut, reaksi lawan tertunda, napas berlapis dengan
 * fase beda mata/kepala/badan/tangan. Murni fungsi lt: deterministik
 * untuk render frame per frame di runner mana pun.
 */
const ENV_KEYS: [number, number][] = [
  [0, 0.42], [0.16, 0.26], [0.4, 1.15], [0.64, 0.965], [0.92, 1.03], [1.35, 1],
];
function envelope(lt: number): number {
  if (lt >= 1.35) return 1;
  for (let i = 1; i < ENV_KEYS.length; i++) {
    const [t1, v1] = ENV_KEYS[i];
    if (lt <= t1) {
      const [t0, v0] = ENV_KEYS[i - 1];
      return lerp(v0, v1, ease(clamp((lt - t0) / (t1 - t0))));
    }
  }
  return 1;
}
/** denyut gestur: puncak tajam, jeda di antaranya, tidak metronom persis */
const beat = (lt: number, rate: number, ph: number) =>
  Math.pow(Math.max(0, Math.sin(lt * rate + ph) * 0.72 + Math.sin(lt * rate * 0.37 + ph * 2.1) * 0.28), 3);

function hidup(s: CharState, verb: string, role: Role, c: ActCtx): CharState {
  if (s.hidden || s.lie) return s;
  const { lt, talking } = c;
  const side = role === "P" ? 1 : -1;
  const ph = role === "H" ? 0 : role === "P" ? 2.2 : 4.1;
  const env = envelope(lt);
  const rest: V3 = [0.15, 0.15, 0.3];
  const scaleArm = (a?: V3): V3 | undefined =>
    a ? [rest[0] + (a[0] - rest[0]) * env, rest[1] + (a[1] - rest[1]) * env, rest[2] + (a[2] - rest[2]) * env] : a;
  s.armL = scaleArm(s.armL);
  s.armR = scaleArm(s.armR);
  s.lean = (s.lean ?? 0) * env;
  s.headTilt = (s.headTilt ?? 0) * env;

  // napas berlapis: badan dulu, kepala menyusul, tangan terakhir
  const breath = Math.sin(lt * 1.85 + ph);
  s.lean += breath * 0.016;
  s.headTilt += Math.sin(lt * 1.85 + ph - 0.85) * 0.02;
  const armBreath = Math.sin(lt * 1.85 + ph - 1.7) * 0.028;
  if (s.armL) s.armL = [s.armL[0] + armBreath, s.armL[1], s.armL[2]];
  if (s.armR) s.armR = [s.armR[0] - armBreath, s.armR[1], s.armR[2]];

  // pindah berat badan pelan (bahu/pinggul), kaki tidak bergeser
  const seated = (s.sit ?? 0) > 0.5 || (s.kneel ?? 0) > 0.5;
  s.sway = Math.sin(lt * 0.85 + ph) * (seated ? 0.35 : 1);

  // gestur bicara vs reaksi lawan: lawan mengangguk tertunda, lebih kecil
  const g = talking ? beat(lt, 4.6, ph) : beat(lt, 2.3, ph + 1.4) * 0.45;
  s.gesture = g;
  const gDelay = talking ? beat(Math.max(0, lt - 0.14), 4.6, ph) : beat(Math.max(0, lt - 0.3), 2.3, ph + 1.4) * 0.45;
  s.headNod = gDelay * (talking ? 0.075 : 0.06);
  s.lean += gDelay * (talking ? 0.035 : 0.015);
  if (!s.walk) {
    // tangan bebas ikut bicara; tangan memegang prop hanya mengayun halus
    // supaya prop tidak lepas dari genggaman / menembus badan
    const free = talking ? 0.24 : 0.07;
    if (s.armR) s.armR = [s.armR[0] + g * (s.propR ? free * 0.3 : free), s.armR[1] + g * 0.05, s.armR[2] - g * (s.propR ? 0.04 : 0.16)];
    const gL = talking ? beat(Math.max(0, lt - 0.22), 4.6, ph + 0.9) : g * 0.6;
    if (s.armL) s.armL = [s.armL[0] + gL * (s.propL ? free * 0.3 : free * 0.75), s.armL[1] + gL * 0.04, s.armL[2] - gL * (s.propL ? 0.04 : 0.12)];
  }

  // sekunder per emosi: isak, tawa, tremor marah, goyang manja
  const mood = s.mood ?? "neutral";
  if (mood === "cry") {
    const sob = Math.pow(Math.max(0, Math.sin(lt * 5.6 + ph)), 2);
    s.lean += sob * 0.05;
    s.headNod = (s.headNod ?? 0) + sob * 0.09;
    if (s.armL) s.armL = [s.armL[0] + sob * 0.06, s.armL[1], s.armL[2]];
    if (s.armR) s.armR = [s.armR[0] + sob * 0.06, s.armR[1], s.armR[2]];
  } else if (mood === "laughbig" || mood === "grin") {
    const ha = Math.pow(Math.max(0, Math.sin(lt * 7.4 + ph)), 2);
    s.lean -= ha * 0.035;
    s.headNod = (s.headNod ?? 0) - ha * 0.06;
  } else if (mood === "angry" || mood === "jealous") {
    const tremor = Math.sin(lt * 17 + ph) * 0.012;
    if (s.armR) s.armR = [s.armR[0] + tremor, s.armR[1], s.armR[2] + tremor];
    s.headTilt += tremor * 0.7;
  } else if (mood === "soft") {
    s.sway = Math.sin(lt * 1.7 + ph) * (seated ? 0.55 : 1);
    s.headTilt += Math.sin(lt * 1.7 + ph - 0.7) * 0.035;
  } else if (mood === "panic" || mood === "shock") {
    const jolt = Math.exp(-lt * 3.2) * Math.sin(lt * 16) * 0.05;
    s.lean += jolt;
    if (s.armL) s.armL = [s.armL[0] + jolt, s.armL[1], s.armL[2]];
    if (s.armR) s.armR = [s.armR[0] + jolt, s.armR[1], s.armR[2]];
  }

  // sol berdiri/jalan = root-0,06: angkat root supaya sepatu tepat di
  // permukaan (duduk/berlutut/turun sudah terhitung sendiri)
  if ((s.sit ?? 0) <= 0.5 && (s.kneel ?? 0) <= 0.5 && verb !== "akTurun" && verb !== "ghost") s.p = [s.p[0], s.p[1] + 0.06, s.p[2]];

  // pose tangan lima jari
  s.handPose =
    s.propR || s.propL ? "grip"
    : verb.includes("clap") || verb.includes("Clap") ? "flat"
    : verb.includes("point") || verb.includes("Tantang") || verb.includes("Marah") && talking ? "point"
    : mood === "angry" ? "fist"
    : talking ? "open"
    : "relax";
  s.actT = lt;
  return s;
}

export interface ActCtx {
  /** progres adegan 0..1 */
  u: number;
  /** detik lokal adegan 0..11 */
  lt: number;
  talking: boolean;
  handProp: string;
  sellProp: string;
  giveProp: string;
}

export function act(verb: string, role: Role, c: ActCtx): CharState {
  const mark = MARKS[role];
  const side = role === "P" ? 1 : -1;
  const [x, , z] = mark.p;
  const { u, lt, talking } = c;
  const wav = Math.sin(lt * 7 + side);
  const slow = Math.sin(lt * 2.4 + side);
  const s: CharState = { p: [x, 0, z], ry: mark.ry, mood: "neutral" };
  const set = (mood: Mood, armL?: V3, armR?: V3) => {
    s.mood = mood;
    if (armL) s.armL = armL;
    if (armR) s.armR = armR;
  };
  /** masuk dari sisi layar ke posisi */
  const enter = (dur: number, speed = 1) => {
    const q = clamp(lt / dur);
    s.p = [lerp(x + side * 4, x, q), 0, z];
    if (q < 1) {
      s.ry = -side * (Math.PI / 2);
      s.walk = speed;
    }
  };

  switch (verb) {
    case "hidden":
      s.hidden = true;
      break;
    case "walk":
      enter(4);
      break;
    case "push": {
      const q = clamp(lt / 9);
      s.p = [lerp(-3.4, 0.4, q), 0, 0.7];
      s.ry = Math.PI / 2;
      s.walk = q < 1 ? 0.7 : 0;
      set("smile", [1.15, 0.05, 0.2], [1.15, 0.05, 0.2]);
      break;
    }
    case "run": {
      const lead = role === "P" ? 1.7 : role === "H" ? -0.2 : -1.7;
      s.p = [lerp(-4.5, 2.6, clamp(lt / 10)) + lead, 0, role === "T" ? -0.3 : 0.6];
      s.ry = Math.PI / 2;
      s.walk = 1.6;
      s.lean = 0.22;
      set(role === "P" ? "worry" : "angry");
      break;
    }
    case "talk":
      enter(1.6);
      if (talking) set("smile", [0.2, 0.25, 0.4], [0.7 + wav * 0.25, 0.2, 1.1 + wav * 0.3]);
      break;
    case "point":
      set("angry", [0.1, 0.3, 0.3], [1.5 + wav * 0.05, 0.05, 0.05]);
      s.lean = 0.1;
      break;
    case "angry":
      set("angry", [0.2, 0.75, 1.9], [0.2, 0.75, 1.9]);
      if (talking) s.armR = [1 + wav * 0.5, 0.3, 1.2];
      s.lean = 0.12;
      break;
    case "shock":
      set(lt < 6 ? "shock" : "worry", [0.9, 0.55, 1.7], [0.9, 0.55, 1.7]);
      s.p = [x + side * ease(clamp(lt / 0.5)) * 0.25, Math.max(0, Math.sin(clamp(lt / 0.5) * Math.PI) * 0.18), z];
      s.lean = -0.1;
      break;
    case "handsup":
      set("worry", [2.75, 0.45, 0.35], [2.75, 0.45, 0.35]);
      break;
    case "sad":
      set("sad", [0.15, 0.05, 0.15], [0.15, 0.05, 0.15]);
      s.headTilt = 0.12;
      s.lean = 0.16;
      break;
    case "cry":
      set("sad", [1.5, -0.25, 2.1], [1.5, -0.25, 2.1]);
      s.bounce = 0.25;
      s.lean = 0.15;
      break;
    case "sitcry":
      set("sad", [1.35, -0.2, 2.05], [1.35, -0.2, 2.05]);
      s.sit = 1;
      s.p = [x, -0.12, z]; s.shadowY = 0; // seat anchor: kaki kontak lantai
      s.lean = 0.24;
      s.bounce = 0.12;
      break;
    case "sit":
      set(talking ? "smile" : "neutral", [0.55, -0.3, 1.1], talking ? [0.9 + wav * 0.2, 0.15, 1.2] : [0.55, 0.3, 1.1]);
      s.sit = 1;
      s.p = [x, -0.12, z]; s.shadowY = 0;
      break;
    case "think":
      set("worry", [0.3, -0.15, 1.6], [0.75, -0.3, 2.25]);
      s.headTilt = 0.18;
      break;
    case "cheer":
      set("grin", [2.6 + wav * 0.2, 0.6, 0.3], [2.6 - wav * 0.2, 0.6, 0.3]);
      s.bounce = 1;
      break;
    case "laugh":
      set("grin", [0.5, 0.4, 1.8], [1.2, 0.1, 0.4]);
      s.bounce = 0.4;
      s.lean = -0.06 + wav * 0.05;
      break;
    // Gerakan ekspresi ala Shorts drama: tubuh ikut bicara, hold terbaca.
    case "menangisBesar":
      set("cry", [1.35, -0.2, 2.2], [1.35, -0.2, 2.2]);
      s.bounce = 0.35; s.lean = 0.18; s.headTilt = slow * 0.06;
      break;
    case "cemburu":
      set("jealous", [0.25, -0.5, 2.0], [0.25, -0.5, 2.0]);
      s.lean = 0.06; s.headTilt = 0.1;
      break;
    case "panik":
      set("panic", [2.4 + wav * 0.35, 0.7, 0.5], [2.4 - wav * 0.35, 0.7, 0.5]);
      s.bounce = 0.8; s.lean = -0.08;
      break;
    case "lembut":
      set("soft", [0.55, -0.25, 1.7], [0.55, -0.25, 1.7]);
      s.headTilt = 0.16; s.lean = 0.08;
      break;
    case "tertawaBesar":
      set("laughbig", [0.45, 0.55, 1.9], [1.3, 0.15, 0.5]);
      s.bounce = 0.7; s.lean = -0.1 + wav * 0.06;
      break;
    case "marahBesar":
      set("angry", [0.2, 0.8, 1.95], [0.2 + Math.max(0, wav) * 0.9, 0.35, 1.95 - Math.max(0, wav) * 1.5]);
      s.lean = 0.24; s.bounce = 0.35;
      break;
    case "kagetBesar":
      set("shock", [1.1, 0.8, 1.6], [1.1, 0.8, 1.6]);
      s.lean = -0.14; s.bounce = 0.5;
      break;
    case "sedihBesar":
      set("sad", [0.2, 0.05, 0.2], [0.2, 0.05, 0.2]);
      s.headTilt = 0.2; s.lean = 0.22;
      break;
    case "manja":
      set("soft", [0.85, -0.3, 1.15], [1.15 + slow * 0.12, -0.15, 0.55]);
      s.headTilt = 0.22; s.lean = 0.1; s.bounce = 0.18;
      break;
    case "manjaMohon":
      set("soft", [1.05, -0.28, 1.7], [1.05, 0.28, 1.7]);
      s.headTilt = 0.18; s.lean = 0.14; s.bounce = 0.3;
      break;
    case "cemburuMarah":
      set("jealous", [0.25, -0.5, 2.0], [1.55 + wav * 0.12, 0.05, 0.1]);
      s.lean = 0.16; s.bounce = 0.25;
      break;
    case "senyumPenumpang":
      set("grin", [0.2, 0.2, 0.4], [0.35, 2.2 + wav * 0.25, 0.4]);
      s.headTilt = 0.12; s.bounce = 0.2;
      break;
    case "hpPanik":
      set("panic", [2.2 + wav * 0.3, 0.7, 0.5], [1.3, -0.05, 0.45]);
      s.bounce = 0.85; s.lean = -0.08; s.propR = "hpBapak";
      break;
    case "hpIbuPanik":
      set("panic", [2.2 + wav * 0.3, 0.7, 0.5], [1.3, -0.05, 0.45]);
      s.bounce = 0.85; s.lean = -0.08; s.propR = "hpIbu";
      break;
    case "gugupLamar":
      set("worry", [0.55, -0.1, 0.7], [1.25, -0.05, 0.45]);
      s.p = [x, -0.18, z]; s.kneel = 1; s.lean = 0.12; s.bounce = 0.22;
      s.propR = "kotakCincin";
      break;
    case "restuLembut":
      set("soft", [1.15, -0.35, 0.9], [1.3, 0.1, 0.55]);
      s.headTilt = 0.14; s.lean = 0.08; s.bounce = 0.15;
      break;
    case "smug":
      set("smug", [0.75, -0.45, 2.0], [0.7, -0.45, 1.9]);
      s.lean = -0.07;
      break;
    case "shy":
      set("smile", [0.3, -0.1, 0.6], [1.6, 0.1, 2.2]);
      s.headTilt = slow * 0.14;
      break;
    case "wave":
      set("smile", [0.1, 0.15, 0.2], [0.3, 2.5 + wav * 0.3, 0.35]);
      break;
    case "salute":
      set("smile", [0, 0.1, 0.1], [1.25, 0.65, 2.15]);
      break;
    case "bow":
      set("sad", [0.2, 0.05, 0.2], [0.2, 0.05, 0.2]);
      s.lean = 0.48 + 0.14 * Math.sin(lt * 2.2); s.headTilt = 0.1;
      break;
    case "kneel":
      set("sad", [1.2, 0, 0.6], [1.2, 0, 0.6]);
      s.p = [x, -0.18, z];
      s.kneel = 1;
      s.lean = 0.12;
      break;
    case "shake":
      set("smile", [0.1, 0.1, 0.2], [1.05 + wav * 0.18, -0.25, 0.45]);
      s.p = [x * 0.62, 0, z];
      s.ry = -side * 1.15;
      break;
    case "give": {
      const q = ease(clamp(lt / 2));
      set("smile", [0.1, 0.1, 0.2], [1.2 * q, -0.05, 0.35]);
      s.p = [lerp(x, x * 0.65, q), 0, z];
      s.ry = -side * 1.0;
      s.propR = c.giveProp;
      break;
    }
    case "work":
      set(talking ? "smile" : "neutral", [0.9 + wav * 0.15, -0.1, 0.9], [1.0 + Math.sin(lt * 9) * 0.45, -0.1, 0.9]);
      s.lean = 0.2;
      s.propR = c.handProp;
      break;
    case "sell":
      set("grin", [0.3, 0.3, 0.6], [1.15 + slow * 0.12, 0.1, 0.55]);
      s.propR = c.sellProp;
      break;
    case "eat":
      set("grin", [0.9, -0.2, 1.3], [1.0 + Math.max(0, wav) * 0.4, -0.2, 1.6]);
      s.propL = "mangkuk";
      break;
    case "teach":
      s.p = [x * 1.25, 0, -1.6];
      s.ry = -side * 0.25;
      set("smile", [0.3, 0.3, 0.7], [1.6 + slow * 0.35, 0.55, 0.15]);
      s.propR = "kapur";
      break;
    case "write":
      s.sit = 1;
      s.p = [x, -0.12, z]; s.shadowY = 0;
      set("neutral", [0.95, -0.1, 0.9], [1.05 + Math.sin(lt * 12) * 0.07, -0.15, 1.0]);
      s.propL = "buku";
      s.lean = 0.2;
      break;
    case "phone":
      set("smile", [0.1, 0.1, 0.2], [0.95, -0.2, 1.75]);
      s.propR = "phone";
      s.headTilt = 0.1;
      break;
    case "trophy":
      set("grin", [2.3, 0.2, 0.5], [2.75 + slow * 0.1, 0.15, 0.3]);
      s.propR = "piala";
      s.bounce = 0.5;
      break;
    case "dance":
      set("grin", [1.3 + Math.sin(lt * 6), 1.2, 1.0], [1.3 - Math.sin(lt * 6), 1.2, 1.0]);
      s.ry = mark.ry + Math.sin(lt * 3) * 0.7;
      s.bounce = 0.8;
      break;
    case "sneak":
      s.p = [x + side * 2.4 * (1 - clamp(lt / 7)), 0, z];
      if (lt < 7) {
        s.walk = 0.45;
        s.ry = -side * 1.3;
      }
      s.lean = 0.38;
      set("worry", [0.8, 0.3, 1.4], [0.8, 0.3, 1.4]);
      break;
    case "fight": {
      const punch = Math.max(0, Math.sin(lt * 6 + (role === "P" ? Math.PI : 0)));
      s.p = [side * (0.95 - punch * 0.3) + Math.sin(lt * 1.2) * 0.4, 0, z];
      s.ry = -side * 1.4;
      s.bounce = 0.35;
      s.lean = 0.1 + punch * 0.12;
      set("angry", [0.9, 0.2, 1.9], [0.9 + punch * 0.75, 0.05, 1.9 - punch * 1.8]);
      break;
    }
    case "arrest":
      enter(2.2, 1.4);
      if (lt > 2.2) set("angry", [0.2, 0.3, 0.4], [1.45, -0.1, 0.2]);
      s.propR = "borgol";
      break;
    case "arrested":
      set("sad", [-0.55, -0.15, 0.55], [-0.55, -0.15, 0.55]);
      s.headTilt = 0.15;
      s.lean = 0.2;
      break;
    case "lie":
      s.p = [1.15, 0.55, 0.55];
      s.ry = 0;
      s.lie = 1;
      set(talking ? "smile" : "tired", [0.15, 0.2, 0.2], [0.15, 0.2, 0.2]);
      break;
    case "ghost":
      s.p = [lerp(x + 2.5, x - 0.2, clamp(u * 1.4)), 0.35 + Math.sin(lt * 2) * 0.14, z - 0.4];
      s.ry = -0.6;
      set("scream", [1.55 + slow * 0.15, 0.15, 0.1], [1.55 - slow * 0.15, 0.15, 0.1]);
      if (!talking) s.mood = "neutral";
      break;
    case "clap": {
      const o = Math.abs(Math.sin(lt * 6)) * 0.34;
      set("grin", [1.0, -0.42 - o, 0.85], [1.0, -0.42 - o, 0.85]);
      s.bounce = 0.35;
      break;
    }
    case "hug":
      set("grin", [1.25, -0.55, 0.85], [1.25, 0.55, 0.85]);
      s.p = [x * 0.5, 0, z + 0.15];
      s.ry = -side * 0.6;
      s.lean = 0.14;
      s.bounce = 0.2;
      break;
    case "lamar":
      set("smile", [0.55, -0.1, 0.7], [1.25, -0.05, 0.45]);
      s.p = [x, -0.18, z];
      s.kneel = 1;
      s.lean = 0.1;
      s.propR = "kotakCincin";
      break;
    case "pegangKotak":
      set(talking ? "smile" : "neutral", [0.2, 0.15, 0.3], [1.15, -0.05, 0.5]);
      s.propR = "kotakCincin";
      break;
    case "pegangFoto":
      set("angry", [1.5, 0.05, 0.05], [1.15, -0.1, 0.55]);
      s.lean = 0.1;
      s.propR = "foto";
      break;
    case "pegangMap":
      set("smile", [0.85, -0.35, 1.15], [0.85, 0.35, 1.15]);
      s.propR = "map";
      break;
    case "pegangTas":
      set(talking ? "smile" : "worry", [0.55, -0.25, 0.8], [0.95, -0.1, 0.55]);
      s.headTilt = 0.08;
      s.propR = "tasNenek";
      break;
    case "angkatKartu":
      set(talking ? "smile" : "neutral", [0.3, 0.2, 0.4], [1.35, -0.05, 0.45]);
      s.lean = 0.06;
      s.propR = "kartuEmas";
      break;
    case "waveKartu":
      set("grin", [0.5, 0.4, 1.7], [1.3, -0.05, 0.45]);
      s.bounce = 0.3;
      s.propR = "kartuEmas";
      break;
    case "waveKartuTengah":
      set("grin", [0.5, 0.4, 1.7], [1.25, -0.05, 0.45]);
      s.p = [0, 0, 0.55];
      s.ry = 0;
      s.bounce = 0.3;
      s.propR = "kartuEmas";
      break;
    case "pointAmplop":
      set("angry", [0.1, 0.3, 0.3], [1.45 + wav * 0.05, 0.05, 0.1]);
      s.lean = 0.1;
      s.propR = "amplop";
      break;
    case "pegangAmplop":
      set(talking ? "smile" : "neutral", [0.55, -0.2, 0.75], [1.05, -0.1, 0.55]);
      s.propR = "amplop";
      break;
    case "pegangAmplopEmas":
      set("shock", [0.7, -0.3, 0.9], [1.2, -0.1, 0.5]);
      s.propR = "amplopEmas";
      break;
    case "sodorAmplop": {
      const q = ease(clamp(lt / 2.2));
      set("neutral", [0.1, 0.1, 0.2], [0.55 + 0.85 * q, -0.05, 0.35]);
      s.p = [lerp(x, x * 0.6, q), 0, z];
      s.ry = -side * 0.9;
      s.propR = "amplop";
      break;
    }
    case "terimaAmplop": {
      const q = ease(clamp(lt / 2.2));
      set("worry", [0.55 + 0.5 * q, -0.3, 0.8], [0.55 + 0.6 * q, 0.15, 0.65]);
      s.p = [lerp(x, x * 0.68, q), 0, z];
      s.ry = -side * 0.85;
      s.propR = "amplop";
      s.bounce = 0.12;
      break;
    }
    case "amplopSedih":
      set("sad", [0.5, -0.15, 0.7], [0.95, -0.05, 0.55]);
      s.headTilt = 0.16;
      s.lean = 0.2;
      s.propR = "amplop";
      break;
    case "hugAmplop":
      set("smile", [1.25, -0.55, 0.85], [1.3, 0.4, 0.8]);
      s.p = [x * 0.52, 0, z + 0.15];
      s.ry = -side * 0.6;
      s.lean = 0.14;
      s.propR = "amplop";
      break;
    case "hugSedih":
      set("sad", [1.25, -0.55, 0.85], [1.25, 0.55, 0.85]);
      s.p = [x * 0.5, 0, z + 0.15];
      s.ry = -side * 0.6;
      s.lean = 0.16;
      s.headTilt = 0.12;
      break;
    case "whisper":
      set("smile", [0.3, -0.1, 0.6], [0.95, -0.35, 2.05]);
      s.p = [x * 0.55, 0, z + 0.35];
      s.ry = -side * 0.95;
      s.lean = 0.22;
      s.headTilt = 0.12;
      break;
    case "laughAmplop":
      set("grin", [0.5, 0.4, 1.8], [1.15, -0.05, 0.45]);
      s.bounce = 0.4;
      s.lean = -0.06 + wav * 0.05;
      s.propR = "amplop";
      break;
    case "bukaSurat":
      set("shock", [0.85, -0.35, 1.0], [1.2, -0.1, 0.5]);
      s.propR = "surat";
      s.bounce = 0.15;
      break;
    case "pegangSurat":
      set("grin", [0.95, -0.45, 0.95], [1.25, -0.05, 0.45]);
      s.propR = "surat";
      s.bounce = 0.3;
      break;
    case "pasangTag": {
      const q = ease(clamp(lt / 2.4));
      set("smile", [0.2, 0.15, 0.35], [0.7 + 0.7 * q, -0.35, 0.15]);
      s.p = [lerp(x, x * 0.58, q), 0, z + 0.1];
      s.ry = -side * 0.9;
      s.lean = 0.12;
      s.propR = "nametag";
      break;
    }
    case "terimaTag":
      set("grin", [0.25, 0.2, 0.35], [0.25, -0.2, 0.35]);
      s.lean = -0.05;
      s.bounce = 0.2;
      break;
    case "sodorKunci": {
      const q = ease(clamp(lt / 2.2));
      set("smile", [0.15, 0.1, 0.25], [0.6 + 0.8 * q, -0.05, 0.4]);
      s.p = [lerp(x, x * 0.62, q), 0, z];
      s.ry = -side * 0.9;
      s.propR = "kunciBesar";
      break;
    }
    case "waveKunci":
      set("grin", [0.1, 0.15, 0.2], [0.35, 2.5 + wav * 0.3, 0.35]);
      s.propR = "kunciBesar";
      s.bounce = 0.3;
      break;
    // === BAPAK GALAK DI ANGKOT revisi kamera (kimie 2026-12-30) ===
    // Duduk rapi sebangku di dalam angkot, jarak antarpenumpang tetap,
    // TANPA bounce/loncat: ekspresi dari wajah + tangan + lean halus.
    case "akDudukManja":
    case "akDudukLembut":
    case "akDudukCemburu":
    case "akDudukSenyum":
    case "akDudukPanik":
    case "akDudukKaget":
    case "akDudukSedih":
    case "akDudukMenangis":
    case "akDudukMohon":
    case "akDudukClap":
    case "akHpPanik": {
      const seatX = role === "H" ? -1.55 : role === "P" ? -0.55 : 0.45;
      s.p = [seatX, -0.085, -1.88]; s.shadowY = 0.035;
      s.ry = 0;
      s.sit = 1;
      if (verb === "akDudukManja") { set("soft", [0.7, -0.35, 1.2], [1.1 + slow * 0.1, -0.1, 0.6]); s.headTilt = 0.22; s.lean = 0.08; }
      else if (verb === "akDudukLembut") { set("soft", [0.55, -0.3, 1.1], [0.55, 0.3, 1.1]); s.headTilt = 0.14; }
      else if (verb === "akDudukCemburu") { set("jealous", [0.25, -0.5, 1.9], [1.5 + wav * 0.1, 0.05, 0.15]); s.lean = 0.14; }
      else if (verb === "akDudukSenyum") { set("grin", [0.3, 0.3, 0.7], [0.4, 2.1 + wav * 0.2, 0.4]); s.headTilt = 0.12; }
      else if (verb === "akDudukPanik") { set("panic", [2.1 + wav * 0.25, 0.7, 0.5], [2.1 - wav * 0.25, 0.7, 0.5]); s.lean = -0.06; }
      else if (verb === "akDudukKaget") { set("shock", [1.05, 0.75, 1.5], [1.05, 0.75, 1.5]); s.lean = -0.1; }
      else if (verb === "akDudukSedih") { set("sad", [0.25, 0.05, 0.3], [0.25, 0.05, 0.3]); s.headTilt = 0.18; s.lean = 0.3; }
      else if (verb === "akDudukMenangis") { set("cry", [1.35, -0.2, 2.15], [1.35, -0.2, 2.15]); s.lean = 0.16; s.headTilt = slow * 0.05; }
      else if (verb === "akDudukMohon") { set("soft", [1.05, -0.28, 1.65], [1.05, 0.28, 1.65]); s.headTilt = 0.18; s.lean = 0.12; }
      else if (verb === "akDudukClap") { const o = Math.abs(Math.sin(lt * 5)) * 0.3; set("grin", [1.0, -0.42 - o, 0.85], [1.0, -0.42 - o, 0.85]); }
      else { set("panic", [2.0 + wav * 0.25, 0.7, 0.5], [1.3, -0.05, 0.45]); s.lean = -0.06; s.propR = "hpBapak"; }
      break;
    }
    // Berdiri di lorong depan bangku, full body utuh, tanpa loncat.
    case "akBerdiriMarah":
      s.p = [0.45, 0.035, -0.5]; s.ry = 0;
      set("angry", [0.2, 0.8, 1.95], [0.2 + Math.max(0, wav) * 0.8, 0.35, 1.95 - Math.max(0, wav) * 1.4]);
      s.lean = 0.2;
      break;
    case "akBerdiriTantang":
      s.p = [0.45, 0.035, -0.5]; s.ry = 0;
      set("angry", [0.15, 0.3, 0.35], [1.5 + wav * 0.05, 0.05, 0.1]);
      s.lean = 0.14;
      break;
    case "akBerdiriTertawa":
      s.p = [0.45, 0.035, -0.5]; s.ry = 0;
      set("laughbig", [0.45, 0.55, 1.85], [1.25, 0.15, 0.5]);
      s.lean = -0.08 + wav * 0.04;
      break;
    case "akBerdiriRestu":
      s.p = [0.45, 0.035, -0.5]; s.ry = 0;
      set("soft", [1.15, -0.4, 0.9], [1.15, 0.4, 0.9]);
      s.headTilt = 0.12; s.lean = 0.06;
      break;
    case "akBerdiriMenunduk":
      s.p = [-0.55, 0.035, -0.5]; s.ry = 0;
      set("sad", [0.2, 0.05, 0.25], [0.2, 0.05, 0.25]);
      s.lean = 0.42 + 0.08 * Math.sin(lt * 1.8); s.headTilt = 0.1;
      break;
    case "akLamar":
      // berlutut satu lutut di karpet lorong, MENGHADAP Sari di kanan,
      // kotak cincin terangkat ke arah Sari, lembut merona, tanpa loncat
      s.p = [-1.0, -0.1, -0.45]; s.ry = 1.18; s.kneel = 1; s.shadowY = 0.068; // lutut+sol tepat karpet 0,068
      set("soft", [0.55, -0.25, 1.0], [1.3, -0.05, 0.4]);
      s.lean = 0.08; s.headTilt = 0.1; s.propR = "kotakCincin";
      break;
    case "akDilamarKaget":
    case "akDilamarLembut":
      // Sari berdiri menghadap Rian yang berlutut, tangan di dada
      s.p = [0.05, 0.068, -0.45]; s.ry = -1.18;
      if (verb === "akDilamarKaget") set("shock", [1.05, -0.35, 1.9], [1.05, 0.35, 1.9]);
      else set("soft", [0.95, -0.3, 1.85], [0.95, 0.3, 1.85]);
      s.headTilt = 0.16; s.lean = 0.05;
      break;
    // Berdua depan angkot sebelum naik (shot drone pembuka).
    case "akNaikManja":
      s.p = [-0.85, 0, 0.55]; s.ry = 0.12;
      set("soft", [0.7, -0.35, 1.2], [1.1 + slow * 0.1, -0.1, 0.6]);
      s.headTilt = 0.2; s.lean = 0.06;
      break;
    case "akNaikLembut":
      s.p = [0.15, 0, 0.55]; s.ry = -0.12;
      set("soft", [0.55, -0.3, 1.1], [0.55, 0.3, 1.1]);
      s.headTilt = 0.12;
      break;
    // Turun angkot berurutan rapi: pintu -> anak tangga -> tanah -> jalan
    // ke titik akhir, kaki menyentuh tiap pijakan, tanpa loncat.
    case "akTurun": {
      const t0 = role === "H" ? 0 : role === "P" ? 0.75 : 1.55;
      const dur = 1.85;
      const q = clamp((lt - t0) / dur);
      const e = ease(q);
      const finX = role === "H" ? -1.35 : role === "P" ? -0.35 : 0.7;
      // jalur: dalam pintu (1.7,0.66,-1.8) -> tangga1 (1.7,0.44,-1.15)
      // -> tangga2 (1.7,0.22,-0.75) -> tanah (1.55,0,-0.25) -> akhir
      const pts: V3[] = [[1.7, 0.765, -1.8], [1.7, 0.545, -1.15], [1.7, 0.325, -0.75], [1.55, 0.05, -0.25], [finX, 0.05, 0.4]]; // root = permukaan+0,06
      const seg = Math.min(3, Math.floor(e * 4));
      const sq = ease(clamp(e * 4 - seg));
      const a = pts[seg], b2 = pts[seg + 1];
      s.p = [lerp(a[0], b2[0], sq), lerp(a[1], b2[1], sq), lerp(a[2], b2[2], sq)];
      const moving = q > 0 && q < 1;
      s.walk = moving ? 0.85 : 0;
      s.ry = q >= 1 ? 0 : seg < 3 ? 0.15 : -Math.PI / 2 + 0.35 * sq;
      if (role === "T") { set("panic", [2.0 + wav * 0.25, 0.7, 0.5], [1.3, -0.05, 0.45]); s.propR = "hpIbu"; }
      else if (role === "H") set(q >= 1 ? "soft" : "smile", [0.55, -0.3, 1.1], [0.55, 0.3, 1.1]);
      else set(q >= 1 ? "soft" : "smile", [0.55, -0.3, 1.1], [0.55, 0.3, 1.1]);
      if (moving && role !== "T") { s.armL = undefined; s.armR = undefined; }
      break;
    }

    // === MU MENANG TAHUN BARU MERAH (kimie 2026-12-31) Bang Motion:
    // overlapping mata-kepala-badan (fase sin beda), TANPA bounce/loncat.
    case "muDudukSorak":
    case "muDudukManja":
    case "muDudukMarah":
    case "muDudukPanik":
    case "muDudukMenangis":
    case "muDudukLembut":
    case "muDudukTertawa":
    case "muDudukKaget": {
      const seatX = role === "H" ? -1.72 : role === "P" ? -0.76 : 0.76; // jarak 0,96 kepala tidak bersentuhan
      s.p = [seatX, -0.12, -1.55]; s.shadowY = 0; s.ry = 0; s.sit = 1;
      const ov = Math.sin(lt * 2.1 + side) * 0.05, ov2 = Math.sin(lt * 2.1 + side - 0.9) * 0.07;
      if (verb === "muDudukSorak") { set("grin", [2.55 + ov2, 0.55, 0.35], [2.55 - ov2, 0.55, 0.35]); s.lean = -0.06 + ov; s.headTilt = ov2; }
      else if (verb === "muDudukManja") { set("soft", [0.7, -0.35, 1.2], [1.12 + ov2, -0.08, 0.58]); s.headTilt = 0.24 + ov; s.lean = 0.09 + ov2 * 0.5; }
      else if (verb === "muDudukMarah") { set("jealous", [0.25, -0.5, 1.95], [1.55 + wav * 0.1, 0.05, 0.12]); s.lean = 0.16 + ov; s.headTilt = ov2; }
      else if (verb === "muDudukPanik") { set("panic", [2.05 + wav * 0.22, 0.7, 0.5], [2.05 - wav * 0.22, 0.7, 0.5]); s.lean = -0.07 + ov; }
      else if (verb === "muDudukMenangis") { set("cry", [1.35, -0.2, 2.15], [1.35, -0.2, 2.15]); s.lean = 0.17 + ov; s.headTilt = ov2; }
      else if (verb === "muDudukLembut") { set("soft", [0.55, -0.3, 1.15], [0.55, 0.3, 1.15]); s.headTilt = 0.15 + ov; s.lean = 0.05; }
      else if (verb === "muDudukTertawa") { set("laughbig", [0.45, 0.55, 1.85], [1.25, 0.15, 0.5]); s.lean = -0.08 + ov; s.headTilt = ov2; }
      else { set("shock", [1.05, 0.75, 1.5], [1.05, 0.75, 1.5]); s.lean = -0.1 + ov; }
      break;
    }
    case "muBerdiriKaget":
    case "muBerdiriLembut":
    case "muBerdiriTertawa":
    case "muBerdiriClap":
    case "muBerdiriSorak":
    case "muHpBapak": {
      s.p = role === "H" ? [-0.95, 0, 0.45] : [0.55, 0, 0.45]; s.ry = role === "H" ? 0.18 : -0.18;
      const ov = Math.sin(lt * 2.1 + side) * 0.05, ov2 = Math.sin(lt * 2.1 + side - 0.9) * 0.07;
      if (verb === "muBerdiriKaget") { set("shock", [1.05, -0.35, 1.9], [1.05, 0.35, 1.9]); s.headTilt = 0.14 + ov; }
      else if (verb === "muBerdiriLembut") { set("soft", [0.95, -0.3, 1.85], [0.95, 0.3, 1.85]); s.headTilt = 0.17 + ov; s.lean = 0.05; }
      else if (verb === "muBerdiriTertawa") { set("laughbig", [0.45, 0.55, 1.85], [1.3, 0.15, 0.5]); s.lean = -0.08 + ov; s.headTilt = ov2; }
      else if (verb === "muBerdiriClap") { const o = Math.abs(Math.sin(lt * 5)) * 0.3; set("grin", [1.0, -0.42 - o, 0.85], [1.0, -0.42 - o, 0.85]); s.headTilt = ov; }
      else if (verb === "muBerdiriSorak") { set("grin", [2.55 + ov2, 0.55, 0.35], [2.55 - ov2, 0.55, 0.35]); s.lean = -0.05 + ov; }
      else { set("shock", [0.55, -0.3, 1.1], [1.3, -0.05, 0.45]); s.propR = "hpBapak"; s.headTilt = ov; }
      break;
    }
    case "muLamar":
      s.p = [0.42, -0.18, 0.45]; s.ry = -1.18; s.kneel = 1; s.shadowY = 0; // lutut+sol tepat tanah
      set("soft", [0.55, -0.25, 1.0], [1.3, -0.05, 0.4]);
      s.lean = 0.08; s.headTilt = 0.1 + Math.sin(lt * 2.1) * 0.04; s.propR = "kotakCincin";
      break;
    case "muDilamarKaget":
    case "muDilamarLembut":
      s.p = [-0.62, 0, 0.45]; s.ry = 1.18;
      if (verb === "muDilamarKaget") set("shock", [1.05, -0.35, 1.9], [1.05, 0.35, 1.9]);
      else set("soft", [0.95, -0.3, 1.85], [0.95, 0.3, 1.85]);
      s.headTilt = 0.16 + Math.sin(lt * 2.1) * 0.04; s.lean = 0.05;
      break;
    default:
      if (talking) set("smile", [0.2, 0.2, 0.4], [0.75 + wav * 0.25, 0.2, 1.1]);
  }
  return hidup(s, verb, role, c);
}

const K = (u: number, pos: V3, look: V3, fov = 40): CamKey => ({ u, pos, look, fov });

export function camera(kind: string, u: number, hx: number): { pos: V3; look: V3; fov: number } {
  // smootherstep: kecepatan + akselerasi nol di ujung, kamera dracin pelan
  // halus tanpa sentakan mulai/berhenti, ganti pas ganti bicara
  const q = clamp(u);
  const e = q * q * q * (q * (q * 6 - 15) + 10);
  const mix = (a: CamKey, b: CamKey) => ({
    pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)) as V3,
    look: a.look.map((v, i) => lerp(v, b.look[i], e)) as V3,
    fov: lerp(a.fov!, b.fov!, e),
  });
  switch (kind) {
    case "establish":
      return mix(K(0, [-5, 4.6, 13], [0, 2.2, -4], 46), K(1, [0.8, 1.9, 7.2], [0, 1.2, -1.5], 42));
    case "two":
      return mix(K(0, [0.3, 1.72, 5.5], [0, 1.34, 0], 38), K(1, [-0.2, 1.68, 5.1], [0, 1.36, 0], 38));
    case "hero":
      return mix(K(0, [0.5, 1.6, 4.2], [-0.8, 1.15, 0.4], 36), K(1, [0, 1.5, 3.4], [-0.9, 1.2, 0.5], 34));
    case "partner":
      return mix(K(0, [-0.6, 1.6, 4.3], [0.8, 1.15, 0.3], 36), K(1, [0, 1.55, 3.5], [0.9, 1.2, 0.4], 34));
    case "third":
      return mix(K(0, [0.7, 1.65, 4.4], [0.15, 1.15, -0.9], 36), K(1, [0.1, 1.55, 3.6], [0.15, 1.2, -0.9], 34));
    case "dracinWide":
      return mix(K(0, [0.8, 1.95, 8.6], [0, 1.28, -0.2], 40), K(1, [-0.45, 1.82, 7.7], [0, 1.3, -0.1], 39));
    case "dracinH":
      return mix(K(0, [-0.15, 1.72, 5.6], [-0.9, 1.22, 0.45], 38), K(1, [-0.55, 1.64, 4.7], [-0.92, 1.24, 0.5], 37));
    case "dracinP":
      return mix(K(0, [0.25, 1.72, 5.6], [0.95, 1.22, 0.35], 38), K(1, [0.6, 1.64, 4.7], [0.97, 1.24, 0.4], 37));
    case "dracinT":
      return mix(K(0, [0.75, 1.75, 5.4], [0.15, 1.22, -0.9], 38), K(1, [0.45, 1.66, 4.6], [0.15, 1.24, -0.9], 37));
    case "dracinCloseH":
      return mix(K(0, [-0.35, 1.78, 3.9], [-0.92, 1.32, 0.5], 37), K(1, [-0.66, 1.72, 2.72], [-0.94, 1.36, 0.52], 36));
    case "dracinCloseP":
      return mix(K(0, [0.45, 1.78, 3.9], [0.97, 1.32, 0.4], 37), K(1, [0.72, 1.72, 2.72], [0.99, 1.36, 0.42], 36));
    case "dracinCloseT":
      return mix(K(0, [0.55, 1.8, 3.7], [0.15, 1.32, -0.9], 37), K(1, [0.36, 1.74, 2.55], [0.15, 1.36, -0.9], 36));
    case "dracinPasangan":
      return mix(K(0, [0.35, 1.85, 6.6], [0, 1.24, 0.25], 40), K(1, [-0.25, 1.76, 5.7], [0, 1.26, 0.3], 39));
    case "dracinOrbit": {
      const a = lerp(-0.34, 0.34, e);
      return { pos: [Math.sin(a) * 8.0, 2.0, Math.cos(a) * 8.0], look: [0, 1.22, -0.2], fov: 40 };
    }
    case "dracinTengah":
      return mix(K(0, [0.55, 1.72, 5.8], [0, 1.22, 0.4], 38), K(1, [0.1, 1.64, 4.9], [0, 1.24, 0.45], 37));
    case "low":
      return mix(K(0, [1.3, 0.45, 4.6], [0, 1.25, 0], 46), K(1, [-0.5, 0.65, 4.0], [0, 1.3, 0], 42));
    case "orbit": {
      const a = lerp(-0.62, 0.62, e);
      return { pos: [Math.sin(a) * 5.4, 2.1, Math.cos(a) * 5.4], look: [0, 1, -0.1], fov: 40 };
    }
    case "track":
      return mix(K(0, [-3, 1.5, 5.3], [-0.9, 1.1, 0]), K(1, [2.2, 1.7, 5.0], [0.4, 1.1, 0]));
    case "chase":
      return { pos: [hx + 2.6 - u, 1.2, 5.4], look: [hx + 0.6, 1.05, 0], fov: 44 };
    case "crane":
      return mix(K(0, [0, 1.5, 5], [0, 1.1, 0]), K(1, [1.5, 6.2, 11.5], [0, 1, -2], 46));
    // === Kamera revisi kimie 2026-12-30: depan full body / close emosi,
    // berdua berdampingan full body, samping sebentar, drone zoom turun,
    // tracking jalan depan->samping, gerak pelan halus tanpa kejut. ===
    case "akDrone":
      return mix(K(0, [0, 10.5, 14.5], [0, 0.8, -1.6], 44), K(1, [-0.35, 1.9, 5.2], [-0.35, 1.0, 0.2], 40));
    case "akBerdua":
      return mix(K(0, [-0.75, 1.62, 3.1], [-1.05, 1.0, -1.3], 39), K(1, [-0.95, 1.58, 2.75], [-1.05, 1.02, -1.35], 38));
    case "akBerduaLamar":
      return mix(K(0, [-0.7, 1.55, 3.3], [-1.0, 0.92, -0.9], 39), K(1, [-0.9, 1.5, 2.95], [-1.0, 0.95, -0.95], 38));
    case "akBertiga":
      return mix(K(0, [0.15, 1.72, 4.95], [-0.4, 1.0, -1.1], 40), K(1, [-0.1, 1.68, 4.6], [-0.4, 1.02, -1.15], 39));
    case "akDepanH":
      return mix(K(0, [-1.35, 1.55, 2.5], [-1.55, 0.98, -1.55], 38), K(1, [-1.48, 1.52, 2.2], [-1.55, 1.0, -1.6], 37));
    case "akDepanP":
      return mix(K(0, [-0.35, 1.55, 2.5], [-0.55, 0.98, -1.55], 38), K(1, [-0.48, 1.52, 2.2], [-0.55, 1.0, -1.6], 37));
    case "akDepanT":
      return mix(K(0, [0.65, 1.6, 3.1], [0.45, 1.0, -0.55], 38), K(1, [0.52, 1.56, 2.8], [0.45, 1.02, -0.55], 37));
    case "akCloseH":
      return mix(K(0, [-1.3, 1.62, 1.15], [-1.55, 1.28, -1.6], 37), K(1, [-1.42, 1.6, 0.85], [-1.55, 1.3, -1.62], 36));
    case "akCloseP":
      return mix(K(0, [-0.3, 1.62, 1.15], [-0.55, 1.28, -1.6], 37), K(1, [-0.42, 1.6, 0.85], [-0.55, 1.3, -1.62], 36));
    case "akLamarP":
      return mix(K(0, [-0.5, 1.52, 3.4], [-0.5, 0.95, -0.45], 39), K(1, [-0.68, 1.44, 2.7], [-0.66, 0.92, -0.45], 38));
    case "akLamarH":
      return mix(K(0, [-0.42, 1.55, 3.4], [-0.42, 1.0, -0.45], 39), K(1, [-0.18, 1.5, 2.7], [-0.16, 1.05, -0.45], 38));
    case "akSamping":
      return mix(K(0, [3.6, 1.65, 1.4], [-0.55, 1.02, -1.3], 40), K(1, [2.3, 1.62, 3.2], [-0.55, 1.04, -1.3], 39));
    case "akTrackingTurun":
      return mix(K(0, [2.6, 1.8, 6.6], [0.85, 1.0, -0.8], 40), K(1, [0.1, 1.64, 7.0], [-0.3, 0.95, 0.05], 39));

    case "muBerdua":
      return mix(K(0, [-0.9, 1.66, 2.6], [-1.24, 1.02, -1.35], 40), K(1, [-1.08, 1.62, 2.25], [-1.24, 1.04, -1.4], 39));
    case "muBertiga":
      return mix(K(0, [-0.2, 1.68, 6.15], [-0.48, 1.02, -1.2], 42), K(1, [-0.35, 1.64, 5.85], [-0.48, 1.04, -1.25], 41));
    case "muDepanH":
      return mix(K(0, [-1.45, 1.58, 1.35], [-1.72, 1.0, -1.35], 38), K(1, [-1.58, 1.55, 1.05], [-1.72, 1.02, -1.4], 37));
    case "muDepanP":
      return mix(K(0, [-0.48, 1.58, 1.35], [-0.76, 1.0, -1.35], 38), K(1, [-0.61, 1.55, 1.05], [-0.76, 1.02, -1.4], 37));
    case "muCloseH":
      return mix(K(0, [-1.46, 1.64, 1.0], [-1.72, 1.26, -1.42], 37), K(1, [-1.57, 1.62, 0.72], [-1.72, 1.28, -1.44], 36));
    case "muCloseP":
      return mix(K(0, [-0.5, 1.64, 1.0], [-0.76, 1.26, -1.42], 37), K(1, [-0.61, 1.62, 0.72], [-0.76, 1.28, -1.44], 36));
    case "muDrone":
      return mix(K(0, [0, 9.5, 13.5], [0, 1.2, -2.2], 44), K(1, [-0.2, 1.95, 5.6], [-0.2, 1.05, 0.1], 40));
    case "muApi":
      return mix(K(0, [0.4, 3.1, 9.8], [0, 2.9, -2.4], 43), K(1, [-0.3, 2.8, 8.6], [0, 2.75, -2.2], 42));
    case "muPasangan":
      return mix(K(0, [0.15, 1.8, 5.4], [-0.2, 1.12, 0.2], 40), K(1, [-0.15, 1.74, 4.8], [-0.2, 1.14, 0.25], 39));
    case "muLamarP":
      return mix(K(0, [-0.05, 1.6, 5.1], [-0.12, 0.98, 0.45], 40), K(1, [0.05, 1.54, 4.55], [-0.02, 0.95, 0.45], 39));
    case "muLamarH":
      return mix(K(0, [-0.1, 1.62, 5.1], [-0.14, 1.04, 0.45], 40), K(1, [-0.28, 1.56, 4.55], [-0.26, 1.07, 0.45], 39));
    case "muDepanBerdiriH":
      return mix(K(0, [-0.7, 1.66, 4.1], [-0.95, 1.12, 0.4], 38), K(1, [-0.84, 1.62, 3.6], [-0.95, 1.14, 0.42], 37));
    case "muDepanBerdiriP":
      return mix(K(0, [0.8, 1.66, 4.1], [0.55, 1.12, 0.4], 38), K(1, [0.66, 1.62, 3.6], [0.55, 1.14, 0.42], 37));
    default:
      return mix(K(0, [1.8, 2.3, 7.4], [0, 1.1, -0.6], 42), K(1, [-0.8, 1.9, 6.2], [0, 1.1, -0.4], 40));
  }
}
