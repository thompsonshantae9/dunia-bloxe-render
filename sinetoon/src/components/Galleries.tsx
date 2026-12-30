"use client";
import { useMemo, useState } from "react";
import { CharacterPreview, SetPreview } from "@/film/Preview";
import { BODIES, casualOutfit, SKINS, type Look } from "@/lib/characters";
import { HAIR_COLORS, HAIR_STYLES, HAIR_TOTAL, hairById, hairId } from "@/lib/hair";
import { LATAR_TOTAL, latarById, latarId, PLACE_INDEX, PLACES, STYLES, TIMES } from "@/lib/places";
import { PROFESSIONS } from "@/lib/professions";
import { HANDHELD, PROPS } from "@/lib/props";
import { rng } from "@/lib/rng";
import { PLOTS, STORY_TOTAL, storyIdOf, storyMeta, type HeroOverride } from "@/lib/stories";
import { FAMILIES } from "@/lib/plots";
import { HairAvatar } from "./HairAvatar";

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  return (
    <div className="flex items-center justify-center gap-2 text-sm">
      <button className="btn" disabled={page <= 0} onClick={() => onPage(0)}>⏮</button>
      <button className="btn" disabled={page <= 0} onClick={() => onPage(page - 1)}>← Sebelumnya</button>
      <span className="tabular-nums text-slate-300">
        {page + 1} / {pages}
      </span>
      <button className="btn" disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>Berikutnya →</button>
      <button className="btn" disabled={page >= pages - 1} onClick={() => onPage(pages - 1)}>⏭</button>
    </div>
  );
}

/* ---------------- Profesi ---------------- */
export function ProfessionGallery({ onUse }: { onUse: (prof: number) => void }) {
  const [sel, setSel] = useState(0);
  const [q, setQ] = useState("");
  const [gender, setGender] = useState<"p" | "w">("p");
  const p = PROFESSIONS[sel];
  const place = PLACE_INDEX[p.place];
  const list = PROFESSIONS.filter((x) => `${x.name} ${PLACES[PLACE_INDEX[x.place]].name}`.toLowerCase().includes(q.toLowerCase()));
  const look: Look = useMemo(() => ({ gender, body: p.name === "Murid SD" ? 7 : 0, skin: SKINS[2], hair: hairId(gender === "p" ? 1 : 23, 2), outfit: p.outfit }), [p, gender]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_minmax(340px,440px)]">
      <div className="order-2 space-y-3 lg:order-1">
        <input className="input" placeholder="Cari 100 profesi atau tempat kerja…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {list.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} className={`card ${x.id === sel ? "card-on" : ""}`}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{x.icon}</span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{x.name}</div>
                  <div className="truncate text-xs text-slate-400">{PLACES[PLACE_INDEX[x.place]].name}</div>
                </div>
              </div>
              <div className="mt-2 flex gap-1" aria-label="warna seragam">
                <span className="h-2 flex-1 rounded-full" style={{ background: x.outfit.top }} />
                <span className="h-2 flex-1 rounded-full" style={{ background: x.outfit.bottom }} />
              </div>
            </button>
          ))}
          {!list.length && <p className="col-span-full text-slate-400">Tidak ada profesi yang cocok.</p>}
        </div>
      </div>
      <aside className="panel order-1 h-fit space-y-3 lg:sticky lg:top-20 lg:order-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-extrabold">{p.icon} {p.name}</h3>
          <button className="btn" onClick={() => setGender(gender === "p" ? "w" : "p")}>{gender === "p" ? "♂ Pria" : "♀ Wanita"}</button>
        </div>
        <div className="h-72 overflow-hidden rounded-xl bg-gradient-to-b from-slate-700 to-slate-900">
          <CharacterPreview look={look} hand={p.hand} objects={p.objects} />
        </div>
        <p className="text-sm text-slate-300">Aktivitas: {p.activity}.</p>
        <dl className="space-y-1 text-sm">
          <div><dt className="inline text-slate-400">Properti genggam: </dt><dd className="inline">{HANDHELD[p.hand]?.name}</dd></div>
          <div><dt className="inline text-slate-400">Properti lokasi: </dt><dd className="inline">{p.objects.map((o) => PROPS[o]?.name).join(", ")}</dd></div>
          <div><dt className="inline text-slate-400">Latar kerja: </dt><dd className="inline">{PLACES[place].name}</dd></div>
        </dl>
        <div className="grid grid-cols-2 gap-2">
          {[false, true].map((interior) => (
            <figure key={String(interior)} className="space-y-1">
              <div className="h-32 overflow-hidden rounded-lg">
                <SetPreview place={place} style={2} time={0} interior={interior} />
              </div>
              <figcaption className="text-center text-xs text-slate-400">{interior ? `Interior · ${PLACES[place].intName}` : "Eksterior"}</figcaption>
            </figure>
          ))}
        </div>
        <button className="btn btn-primary w-full" onClick={() => onUse(sel)}>🎬 Buat film dengan profesi ini</button>
      </aside>
    </div>
  );
}

/* ---------------- Karakter & 1000 rambut ---------------- */
export function CharacterStudio({ hero, onApply }: { hero: HeroOverride; onApply: (h: HeroOverride) => void }) {
  const [draft, setDraft] = useState<HeroOverride>({ gender: "p", body: 0, skin: SKINS[2], hair: 4, name: "", ...hero });
  const [style, setStyle] = useState(-1);
  const [color, setColor] = useState(-1);
  const [page, setPage] = useState(0);
  const [seed, setSeed] = useState(3);
  const set = (p: HeroOverride) => setDraft((d) => ({ ...d, ...p }));
  const outfit = useMemo(() => casualOutfit(rng(seed)), [seed]);
  const look: Look = { gender: draft.gender!, body: draft.body!, skin: draft.skin!, hair: draft.hair!, outfit };
  const ids = useMemo(() => Array.from({ length: HAIR_TOTAL }, (_, i) => i).filter((i) => (style < 0 || i % HAIR_STYLES.length === style) && (color < 0 || Math.floor(i / HAIR_STYLES.length) === color)), [style, color]);
  const per = 40;
  const pages = Math.max(1, Math.ceil(ids.length / per));
  const cur = Math.min(page, pages - 1);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(320px,400px)_1fr]">
      <aside className="panel h-fit space-y-3 lg:sticky lg:top-20">
        <div className="h-80 overflow-hidden rounded-xl bg-gradient-to-b from-indigo-900 to-slate-900">
          <CharacterPreview look={look} />
        </div>
        <p className="text-center text-sm font-bold text-amber-300">#{draft.hair! + 1} · {hairById(draft.hair!).name}</p>
        <input className="input" maxLength={24} placeholder="Nama karakter (opsional)" value={draft.name ?? ""} onChange={(e) => set({ name: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <select className="input" value={draft.gender} onChange={(e) => set({ gender: e.target.value as "p" | "w" })} aria-label="Jenis kelamin">
            <option value="p">Pria</option>
            <option value="w">Wanita</option>
          </select>
          <select className="input" value={draft.body} onChange={(e) => set({ body: +e.target.value })} aria-label="Bentuk tubuh">
            {BODIES.map((x, i) => (
              <option key={x.name} value={i}>{x.name}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {SKINS.map((s) => (
            <button key={s} aria-label={`warna kulit ${s}`} onClick={() => set({ skin: s })} className={`h-8 w-8 rounded-full border-2 ${draft.skin === s ? "border-amber-400" : "border-transparent"}`} style={{ background: s }} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn" onClick={() => (set({ hair: Math.floor(Math.random() * HAIR_TOTAL), body: Math.floor(Math.random() * BODIES.length), skin: SKINS[Math.floor(Math.random() * SKINS.length)] }), setSeed(Math.floor(Math.random() * 9999)))}>🎲 Acak</button>
          <button className="btn btn-primary" onClick={() => onApply(draft)}>✔ Jadikan tokoh utama</button>
        </div>
      </aside>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <select className="input !w-auto" value={style} onChange={(e) => (setStyle(+e.target.value), setPage(0))} aria-label="Model rambut">
            <option value={-1}>Semua {HAIR_STYLES.length} model</option>
            {HAIR_STYLES.map((s, i) => (
              <option key={s.name} value={i}>{s.name}</option>
            ))}
          </select>
          <select className="input !w-auto" value={color} onChange={(e) => (setColor(+e.target.value), setPage(0))} aria-label="Warna rambut">
            <option value={-1}>Semua {HAIR_COLORS.length} warna</option>
            {HAIR_COLORS.map(([n], i) => (
              <option key={n} value={i}>{n}</option>
            ))}
          </select>
          <span className="text-sm text-slate-400">{ids.length} variasi rambut</span>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-8">
          {ids.slice(cur * per, (cur + 1) * per).map((i) => (
            <button key={i} onClick={() => set({ hair: i })} className={`card !p-1.5 ${draft.hair === i ? "card-on" : ""}`} title={hairById(i).name}>
              <div className="aspect-[10/11] rounded-lg bg-slate-200">
                <HairAvatar id={i} skin={draft.skin} />
              </div>
              <div className="truncate pt-1 text-[10px] text-slate-300">{hairById(i).name}</div>
            </button>
          ))}
        </div>
        <Pager page={cur} pages={pages} onPage={setPage} />
      </div>
    </div>
  );
}

/* ---------------- 1000 latar ---------------- */
export function LatarGallery({ onUse }: { onUse: (style: number, time: number) => void }) {
  const [sel, setSel] = useState(latarId(1, 0, 3));
  const [place, setPlace] = useState(-1);
  const [style, setStyle] = useState(-1);
  const [time, setTime] = useState(-1);
  const [page, setPage] = useState(0);
  const cur = latarById(sel);
  const ids = useMemo(
    () =>
      Array.from({ length: LATAR_TOTAL }, (_, i) => i).filter((i) => {
        const l = latarById(i);
        return (place < 0 || l.place === place) && (style < 0 || l.style === style) && (time < 0 || l.time === time);
      }),
    [place, style, time],
  );
  const per = 30;
  const pages = Math.max(1, Math.ceil(ids.length / per));
  const pg = Math.min(page, pages - 1);
  const filter = (label: string, value: number, set: (n: number) => void, names: string[]) => (
    <select className="input !w-auto" value={value} aria-label={label} onChange={(e) => (set(+e.target.value), setPage(0))}>
      <option value={-1}>Semua {label}</option>
      {names.map((n, i) => (
        <option key={n} value={i}>{n}</option>
      ))}
    </select>
  );
  return (
    <div className="space-y-4">
      <div className="panel space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold">#{cur.id + 1} · {cur.name}</h3>
          <button className="btn btn-primary" onClick={() => onUse(cur.style, cur.time)}>Pakai gaya &amp; suasana ini di film</button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[false, true].map((interior) => (
            <figure key={String(interior)} className="space-y-1">
              <div className="h-64 overflow-hidden rounded-xl lg:h-80">
                <SetPreview place={cur.place} style={cur.style} time={cur.time} interior={interior} />
              </div>
              <figcaption className="text-center text-sm text-slate-400">{interior ? `Interior — ${PLACES[cur.place].intName}` : "Eksterior"}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {filter("lokasi", place, setPlace, PLACES.map((p) => p.name))}
        {filter("gaya", style, setStyle, STYLES.map((s) => s.name))}
        {filter("waktu", time, setTime, TIMES.map((t) => t.name))}
        <span className="text-sm text-slate-400">{ids.length} latar</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {ids.slice(pg * per, (pg + 1) * per).map((i) => {
          const l = latarById(i);
          const s = STYLES[l.style];
          return (
            <button key={i} onClick={() => (setSel(i), window.scrollTo({ top: 0, behavior: "smooth" }))} className={`card ${sel === i ? "card-on" : ""}`}>
              <div className="relative mb-2 flex h-16 items-end justify-center overflow-hidden rounded-lg text-3xl" style={{ background: `linear-gradient(${TIMES[l.time].sky} 60%, ${s.ground} 60%)` }}>
                <span className="pb-1">{PLACES[l.place].icon}</span>
                <span className="absolute left-0 top-0 h-full w-2" style={{ background: s.walls[0] }} />
                <span className="absolute right-0 top-0 h-full w-2" style={{ background: s.accent }} />
              </div>
              <div className="text-xs font-bold leading-tight">{PLACES[l.place].name}</div>
              <div className="text-[11px] text-slate-400">{s.name} · {TIMES[l.time].name}</div>
            </button>
          );
        })}
      </div>
      <Pager page={pg} pages={pages} onPage={setPage} />
    </div>
  );
}

/* ---------------- 10.000 cerita ---------------- */
export function StoryBrowser({ current, onPick }: { current: number; onPick: (id: number) => void }) {
  const [q, setQ] = useState("");
  const [fam, setFam] = useState(-1);
  const [prof, setProf] = useState(-1);
  const [page, setPage] = useState(0);
  const ids = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const plots = PLOTS.filter((p) => fam < 0 || Math.floor(p.id / 5) === fam);
    const out: number[] = [];
    for (let j = 0; j < PROFESSIONS.length; j++) {
      if (prof >= 0 && j !== prof) continue;
      for (const p of plots) {
        const text = `${p.title} ${p.fam.genre} ${PROFESSIONS[j].name}`.toLowerCase();
        if (words.every((w) => text.includes(w))) out.push(storyIdOf(p.id, j));
      }
    }
    return out;
  }, [q, fam, prof]);
  const per = 24;
  const pages = Math.max(1, Math.ceil(ids.length / per));
  const pg = Math.min(page, pages - 1);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-sm" placeholder="Cari: bakso, selingkuh, polisi…" value={q} onChange={(e) => (setQ(e.target.value), setPage(0))} />
        <select className="input !w-auto" value={fam} onChange={(e) => (setFam(+e.target.value), setPage(0))} aria-label="Tema">
          <option value={-1}>Semua tema</option>
          {FAMILIES.map((f, i) => (
            <option key={f.key} value={i}>{f.icon} {f.genre}</option>
          ))}
        </select>
        <select className="input !w-auto" value={prof} onChange={(e) => (setProf(+e.target.value), setPage(0))} aria-label="Profesi">
          <option value={-1}>Semua profesi</option>
          {PROFESSIONS.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <button className="btn" onClick={() => onPick(Math.floor(Math.random() * STORY_TOTAL))}>🎲 Cerita acak</button>
      </div>
      <p className="text-sm text-slate-400">{ids.length.toLocaleString("id-ID")} cerita ditemukan</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ids.slice(pg * per, (pg + 1) * per).map((id) => {
          const m = storyMeta(id);
          return (
            <button key={id} onClick={() => onPick(id)} className={`card flex items-center gap-3 ${id === current ? "card-on" : ""}`}>
              <span className="text-3xl">{m.icon}</span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-snug">{m.title}</span>
                <span className="text-xs text-slate-400">#{id + 1} · {m.genre} · {m.prof.icon} 88 detik</span>
              </span>
            </button>
          );
        })}
      </div>
      <Pager page={pg} pages={pages} onPage={setPage} />
    </div>
  );
}
