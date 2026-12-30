import { BODIES } from "./characters";
import { hairById } from "./hair";
import { PLACES, STYLES, TIMES } from "./places";
import { HANDHELD, PROPS } from "./props";
import { SCENE_LEN, type Role, type Story } from "./stories";

export function productionInfo(story: Story, style: number | null, time: number | null) {
  const styleName = STYLES[style ?? story.style].name;
  const timeName = TIMES[time ?? story.time].name;
  const cast = (["H", "P", "T"] as Role[]).map((r) => {
    const l = story.looks[r];
    return {
      name: story.names[r],
      role: r === "H" ? `Tokoh utama (${story.roles[r]})` : story.roles[r],
      detail: `${l.gender === "p" ? "Pria" : "Wanita"}, ${BODIES[l.body].name}, rambut ${hairById(l.hair).name}`,
    };
  });
  const locations = Array.from(new Set(story.scenes.map((s) => `${PLACES[s.place].name} — ${s.interior ? `Interior (${PLACES[s.place].intName})` : "Eksterior"}`)));
  const props = Array.from(new Set([HANDHELD[story.prof.hand]?.name, ...story.prof.objects.map((o) => PROPS[o]?.name)].filter(Boolean))) as string[];
  return { styleName, timeName, cast, locations, props };
}

const tc = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function productionScript(story: Story, style: number | null, time: number | null) {
  const info = productionInfo(story, style, time);
  const camNames: Record<string, string> = { establish: "Establishing crane", wide: "Wide dolly", two: "Two shot push-in", hero: "Close-up tokoh utama", partner: "Close-up lawan main", orbit: "Orbit 70°", low: "Low angle", track: "Tracking samping", chase: "Kamera kejar", crane: "Crane naik (penutup)" };
  return [
    `NASKAH & LEMBAR PRODUKSI — CERITA #${story.id + 1}`,
    story.title.toUpperCase(),
    `Genre: ${story.genre} | Durasi: 88 detik | Gaya: ${info.styleName} | Waktu: ${info.timeName}`,
    "",
    "PEMAIN",
    ...info.cast.map((c) => `- ${c.name} — ${c.role}: ${c.detail}`),
    "",
    "LOKASI",
    ...info.locations.map((l) => `- ${l}`),
    "",
    "PROPERTI",
    ...info.props.map((p) => `- ${p}`),
    "",
    "NASKAH",
    ...story.scenes.flatMap((s, i) => [
      "",
      `ADEGAN ${i + 1} [${tc(i * SCENE_LEN)}–${tc((i + 1) * SCENE_LEN)}] ${s.interior ? "INT." : "EXT."} ${PLACES[s.place].name}`,
      `Kamera: ${camNames[s.cam] ?? s.cam}`,
      ...s.lines.map((l) => `  ${l.name.toUpperCase()}: ${l.text}`),
    ]),
    "",
  ].join("\n");
}
