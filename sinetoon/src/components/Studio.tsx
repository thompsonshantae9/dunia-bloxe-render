"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Production } from "@/db/schema";
import { STYLES, TIMES } from "@/lib/places";
import { PROFESSIONS } from "@/lib/professions";
import { productionInfo, productionScript } from "@/lib/sheet";
import { makeStory, PLOTS, STORY_TOTAL, storyIdOf, storyMeta, type HeroOverride } from "@/lib/stories";
import FilmPlayer from "./FilmPlayer";
import { CharacterStudio, LatarGallery, ProfessionGallery, StoryBrowser } from "./Galleries";

const FilmAsli = dynamic(() => import("@/film-asli/FilmAsli"), { ssr: false, loading: () => <p className="text-center">Memuat film asli…</p> });

const TABS = [
  ["film", "🎬 Studio Film"],
  ["cerita", "📚 10.000 Cerita"],
  ["profesi", "👷 100 Profesi"],
  ["karakter", "💇 Karakter & Rambut"],
  ["latar", "🏙️ 1000 Latar"],
  ["proyek", "💾 Proyek Saya"],
  ["asli", "🎞️ Film Asli (Model Baru)"],
] as const;
type Tab = (typeof TABS)[number][0];

export default function Studio() {
  const [tab, setTab] = useState<Tab>("film");
  const [storyId, setStoryId] = useState(0);
  const [hero, setHero] = useState<HeroOverride>({});
  const [look, setLook] = useState<{ style: number | null; time: number | null }>({ style: null, time: null });
  const [saved, setSaved] = useState<Production[] | null>(null);
  const [notice, setNotice] = useState("");

  const story = useMemo(() => makeStory(storyId, hero), [storyId, hero]);
  const info = productionInfo(story, look.style, look.time);
  const plotId = storyId % PLOTS.length;

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/productions");
      if (!res.ok) throw new Error();
      setSaved(await res.json());
    } catch {
      setSaved([]);
      setNotice("Gagal memuat proyek tersimpan.");
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(id);
  }, [notice]);

  const go = (t: Tab) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };
  const pickStory = (id: number) => {
    setStoryId(id);
    go("film");
  };

  const save = async () => {
    const res = await fetch("/api/productions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storyId, title: story.title, hero, look }) });
    setNotice(res.ok ? "Proyek film tersimpan ✔" : "Gagal menyimpan proyek.");
    if (res.ok) void load();
  };
  const remove = async (id: number) => {
    const res = await fetch(`/api/productions?id=${id}`, { method: "DELETE" });
    setNotice(res.ok ? "Proyek dihapus." : "Gagal menghapus proyek.");
    void load();
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([productionScript(story, look.style, look.time)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `naskah-cerita-${storyId + 1}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0d17]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
          <h1 className="text-lg font-extrabold tracking-tight">
            <span className="text-amber-400">SineToon</span> Studio 3D
          </h1>
          <nav className="flex gap-1 overflow-x-auto">
            {TABS.map(([k, label]) => (
              <button key={k} onClick={() => go(k)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-amber-400 text-black" : "text-slate-300 hover:bg-white/10"}`}>
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4">
        {tab === "film" && (
          <div className="grid gap-4 lg:grid-cols-[1fr_330px]">
            <div className="min-w-0 space-y-3">
              <FilmPlayer story={story} look={look} />
            </div>
            <aside className="space-y-3">
              <div className="panel space-y-2">
                <h2 className="text-sm font-bold uppercase tracking-wide text-amber-400">Cerita #{storyId + 1} dari {STORY_TOTAL.toLocaleString("id-ID")}</h2>
                <label className="label">
                  Alur cerita (100)
                  <select className="input" value={plotId} onChange={(e) => setStoryId(storyIdOf(+e.target.value, story.prof.id))}>
                    {PLOTS.map((p) => (
                      <option key={p.id} value={p.id}>{p.fam.icon} {p.title}</option>
                    ))}
                  </select>
                </label>
                <label className="label">
                  Profesi tokoh utama (100)
                  <select className="input" value={story.prof.id} onChange={(e) => setStoryId(storyIdOf(plotId, +e.target.value))}>
                    {PROFESSIONS.map((p) => (
                      <option key={p.id} value={p.id}>{p.icon} {p.name}</option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="label">
                    Gaya latar
                    <select className="input" value={look.style ?? -1} onChange={(e) => setLook({ ...look, style: +e.target.value < 0 ? null : +e.target.value })}>
                      <option value={-1}>Sesuai cerita</option>
                      {STYLES.map((s, i) => (
                        <option key={s.name} value={i}>{s.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="label">
                    Suasana
                    <select className="input" value={look.time ?? -1} onChange={(e) => setLook({ ...look, time: +e.target.value < 0 ? null : +e.target.value })}>
                      <option value={-1}>Sesuai cerita</option>
                      {TIMES.map((s, i) => (
                        <option key={s.name} value={i}>{s.name}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button className="btn" onClick={() => setStoryId(Math.floor(Math.random() * STORY_TOTAL))}>🎲 Acak cerita</button>
                  <button className="btn" onClick={() => go("karakter")}>💇 Ubah tokoh</button>
                  <button className="btn" onClick={download}>📄 Unduh naskah</button>
                  <button className="btn btn-primary" onClick={save}>💾 Simpan</button>
                </div>
                {Object.keys(hero).length > 0 && (
                  <button className="text-xs text-slate-400 underline" onClick={() => setHero({})}>Kembalikan tokoh bawaan cerita</button>
                )}
              </div>
              <div className="panel space-y-3 text-sm">
                <h2 className="text-sm font-bold uppercase tracking-wide text-amber-400">Lembar Produksi</h2>
                <ul className="space-y-1.5">
                  {info.cast.map((c) => (
                    <li key={c.name}>
                      <b>{c.name}</b> <span className="text-slate-400">— {c.role}</span>
                      <div className="text-xs text-slate-400">{c.detail}</div>
                    </li>
                  ))}
                </ul>
                <div>
                  <h3 className="font-bold">Lokasi · {info.styleName} · {info.timeName}</h3>
                  <ul className="list-inside list-disc text-xs text-slate-300">
                    {info.locations.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold">Properti</h3>
                  <p className="text-xs text-slate-300">{info.props.join(" · ")}</p>
                </div>
              </div>
            </aside>
          </div>
        )}
        {tab === "cerita" && <StoryBrowser current={storyId} onPick={pickStory} />}
        {tab === "profesi" && <ProfessionGallery onUse={(prof) => pickStory(storyIdOf(plotId, prof))} />}
        {tab === "karakter" && (
          <CharacterStudio
            hero={hero}
            onApply={(h) => {
              setHero(h);
              go("film");
            }}
          />
        )}
        {tab === "latar" && (
          <LatarGallery
            onUse={(style, time) => {
              setLook({ style, time });
              go("film");
            }}
          />
        )}
        {tab === "proyek" && (
          <div className="mx-auto max-w-3xl space-y-2">
            {saved === null && <p className="text-slate-400">Memuat…</p>}
            {saved?.length === 0 && (
              <div className="panel text-center">
                <p className="mb-3 text-slate-300">Belum ada proyek. Simpan film pertamamu dari Studio Film.</p>
                <button className="btn btn-primary" onClick={() => go("film")}>Ke Studio Film</button>
              </div>
            )}
            {saved?.map((p) => (
              <div key={p.id} className="panel flex flex-wrap items-center gap-3">
                <span className="text-3xl">{storyMeta(p.storyId).icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{p.title}</div>
                  <div className="text-xs text-slate-400">
                    #{p.storyId + 1} · disimpan {new Date(p.createdAt).toLocaleString("id-ID")}
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setHero(p.hero);
                    setLook(p.look);
                    pickStory(p.storyId);
                  }}
                >
                  ▶ Buka
                </button>
                <button className="btn" onClick={() => remove(p.id)}>🗑 Hapus</button>
              </div>
            ))}
          </div>
        )}
        {tab === "asli" && (
          <div className="space-y-2">
            <p className="text-center text-sm text-slate-400">Film “Dituduh Nyembunyiin Cewek di Kamar Kos” (2:40) dari berkas Anda, dengan model karakter baru.</p>
            <FilmAsli />
          </div>
        )}
      </main>
      {notice && <div role="status" className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-bold text-black shadow-lg">{notice}</div>}
    </div>
  );
}
