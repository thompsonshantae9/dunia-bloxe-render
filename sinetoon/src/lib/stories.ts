import { casualOutfit, randomLook, type Look, type Outfit } from "./characters";
import { FAMILIES, type Family } from "./plots";
import { PROFESSIONS, profByName, type Profession } from "./professions";
import { PLACE_INDEX } from "./places";
import { pick, rng } from "./rng";

export const PLOTS = FAMILIES.flatMap((fam, fi) =>
  fam.cases.split("\n").map((line, ci) => {
    const [title, x, y, z] = line.split(";");
    return { id: fi * 5 + ci, fam, title, x, y, z };
  }),
);

export const SCENE_LEN = 11;
export const SCENE_COUNT = 8;
export const FILM_LEN = SCENE_LEN * SCENE_COUNT; // 88 detik

export const STORY_TOTAL = PLOTS.length * PROFESSIONS.length;

export const storyIdOf = (plot: number, prof: number) => prof * PLOTS.length + plot;

export function storyMeta(id: number) {
  const i = ((Math.floor(id) % STORY_TOTAL) + STORY_TOTAL) % STORY_TOTAL;
  const plot = PLOTS[i % PLOTS.length];
  const prof = PROFESSIONS[Math.floor(i / PLOTS.length)];
  return { id: i, plot, prof, title: `${plot.title} — Sang ${prof.name}`, genre: plot.fam.genre, icon: plot.fam.icon };
}

export type Role = "H" | "P" | "T";

export interface Line {
  who: Role | "N";
  name: string;
  text: string;
}

export interface Scene {
  place: number;
  interior: boolean;
  cam: string;
  acts: Record<Role, string>;
  lines: Line[];
  /** override tampilan per adegan (karakter ke-4 dst. memakai posisi role lain) */
  looks?: Partial<Record<Role, Look>>;
  /** detik mulai tiap baris di dalam adegan (sinkron audio film custom) */
  lineAtSec?: number[];
}

export interface Story {
  id: number;
  title: string;
  genre: string;
  icon: string;
  mood: Family["mood"];
  style: number;
  time: number;
  prof: Profession;
  names: Record<Role, string>;
  roles: Record<Role, string>;
  looks: Record<Role, Look>;
  scenes: Scene[];
  /** durasi per adegan khusus film custom (bawaan SCENE_LEN, 8 adegan) */
  sceneLen?: number;
}

const MALE = ["Fikri", "Odi", "Bima", "Raka", "Dimas", "Arjuna", "Bayu", "Galih", "Yoga", "Reza", "Ujang", "Budi"];
const FEMALE = ["Sari", "Dewi", "Ayu", "Rani", "Putri", "Laras", "Intan", "Nabila", "Wulan", "Citra", "Maya", "Tika"];

function roleLook(role: string, seed: number, hero: Look): Look {
  const r = rng(seed);
  const uniform = (name: string) => profByName(name).outfit;
  const make = (outfit: Outfit, g?: "p" | "w", body?: number) => randomLook(r, outfit, g, body);
  switch (role) {
    case "Polisi":
    case "Rekan Polisi":
      return make(uniform("Polisi"));
    case "Guru":
      return make(uniform("Guru"), "w", 0);
    case "Wartawan":
      return make(uniform("Wartawan"));
    case "Anak":
    case "Adik":
    case "Saksi Kecil":
    case "Anak Pembeli":
      return make(casualOutfit(r), undefined, 7);
    case "Murid Nakal":
      return make(uniform("Murid SD"), "p", 7);
    case "Teman Sekelas":
      return make(uniform("Murid SD"), undefined, 7);
    case "Penjaga Tua":
      return make(casualOutfit(r), "p", 8);
    case "Ibu":
      return make({ top: "#e56a9e", bottom: "#b4447a", shoe: "#7a4fb5", skirt: true }, "w", 8);
    case "Sosok Misterius":
      return { ...make({ top: "#e9edf5", bottom: "#e9edf5", shoe: "#cfd6e4", skirt: true, sleeves: true }, "w", 1), skin: "#e4ecf4", hair: 18 };
    case "Penjahat":
      return make({ top: "#1c1c22", bottom: "#2b2b33", shoe: "#111114", hat: "mask", hatColor: "#111114", sleeves: true }, "p", 4);
    case "Bos Geng":
      return make({ top: "#101114", bottom: "#101114", shoe: "#000000", acc: ["coat", "glasses"], sleeves: true }, "p", 9);
    case "Preman":
      return make({ top: "#3a3f4b", bottom: "#4a4028", shoe: "#111114", acc: ["vest"], hat: "cap", hatColor: "#c8362e" }, "p", 4);
    case "Manajer Sombong":
    case "Pejabat Yayasan":
      return make(uniform("Direktur Perusahaan"), "p", 3);
    case "Kritikus Kuliner":
      return make({ ...uniform("Manajer"), acc: ["coat", "glasses", "tie"] }, undefined, 3);
    case "Pasangan":
    case "Si Dia":
      return make({ ...casualOutfit(r), skirt: hero.gender === "p" }, hero.gender === "p" ? "w" : "p", 0);
    case "Orang Ketiga":
      return make({ top: "#d0213c", bottom: "#8c1c3a", shoe: "#d0213c", skirt: hero.gender === "w" ? false : true }, hero.gender, 0);
    case "Pelatih":
      return make(uniform("Pelatih Olahraga"), "p");
    case "Montir Magang":
      return make(uniform("Mekanik Motor"), "p", 6);
    default:
      return make(casualOutfit(r));
  }
}

export interface HeroOverride {
  name?: string;
  gender?: "p" | "w";
  body?: number;
  skin?: string;
  hair?: number;
}

export function makeStory(id: number, hero: HeroOverride = {}): Story {
  const { plot, prof, title, genre, icon, id: sid } = storyMeta(id);
  const fam = plot.fam;
  const r = rng(sid + 99);
  const femaleJobs = ["Bidan", "Pramugari"];
  const gender = hero.gender ?? (femaleJobs.includes(prof.name) ? "w" : r() < 0.5 ? "p" : "w");
  const kid = prof.name === "Murid SD";
  const base = randomLook(r, prof.outfit, gender, kid ? 7 : prof.name === "Siswa SMA" ? 6 : 0);
  const heroLook: Look = {
    ...base,
    body: hero.body ?? base.body,
    skin: hero.skin ?? base.skin,
    hair: hero.hair ?? base.hair,
    outfit: { ...prof.outfit, skirt: gender === "w" && ["Sekretaris", "Pramugari", "Teller Bank", "Presenter TV", "Penyanyi"].includes(prof.name) },
  };
  const partner = roleLook(fam.partner, sid * 3 + 5, heroLook);
  const third = roleLook(fam.third, sid * 7 + 11, heroLook);
  const name = (g: "p" | "w", taken: string[]) => {
    let n = pick(r, g === "p" ? MALE : FEMALE);
    while (taken.includes(n)) n = pick(r, g === "p" ? MALE : FEMALE);
    return n;
  };
  const H = hero.name?.trim() || name(gender, []);
  const P = name(partner.gender, [H]);
  const T = name(third.gender, [H, P]);
  const names = { H, P, T };
  const roles = { H: prof.name, P: fam.partner, T: fam.third };

  const fill = (s: string) => {
    const out = s
      .replace(/\{H\}/g, H)
      .replace(/\{P\}/g, P)
      .replace(/\{T\}/g, T)
      .replace(/\{job\}/g, prof.name)
      .replace(/\{act\}/g, prof.activity)
      .replace(/\{x\}/g, plot.x)
      .replace(/\{y\}/g, plot.y)
      .replace(/\{z\}/g, plot.z)
      .replace(/Bapak Ibu/g, gender === "p" ? "Pak" : "Bu")
      // "Pak Bu Guru" menyapa tokoh utama, "Bu Guru" menyapa lawan main
      .replace(/(Pak )?Bu Guru/g, (_m, hero) => ((hero ? gender : partner.gender) === "p" ? "Pak Guru" : "Bu Guru"))
      .replace(/Bang \{?/g, gender === "p" ? "Bang " : "Mbak ");
    return out.charAt(0).toUpperCase() + out.slice(1);
  };

  const scenes: Scene[] = fam.scenes.split("\n").map((row) => {
    const [loc, cam, acts, l1, l2] = row.split("|");
    const interior = loc.endsWith("+");
    const key = loc.slice(0, -1);
    const place = PLACE_INDEX[key === "W" ? prof.place : key === "H" ? "rumah" : key] ?? 0;
    const [a, bb, c] = acts.split(",");
    const lines = [l1, l2].map((l) => {
      const who = l.slice(0, 1) as Line["who"];
      return { who, name: who === "N" ? "Narator" : names[who], text: fill(l.slice(2)) };
    });
    return { place, interior, cam, acts: { H: a, P: bb, T: c }, lines };
  });

  return { id: sid, title, genre, icon, mood: fam.mood, style: fam.style, time: fam.time, prof, names, roles, looks: { H: heroLook, P: partner, T: third }, scenes };
}
