"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Stage, { lineAt, type Clock, type Look3D } from "@/film/Stage";
import { Score } from "@/film/score";
import { PLACES } from "@/lib/places";
import { FILM_LEN, SCENE_COUNT, SCENE_LEN, type Story } from "@/lib/stories";

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function wrap(c: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? line + " " + word : word;
    if (c.measureText(next).width > max && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

export default function FilmPlayer({ story, look }: { story: Story; look: Look3D }) {
  const clock = useRef<Clock>({ time: 0, playing: false, seeked: true }).current;
  const score = useMemo(() => new Score(), []);
  const gl = useRef<HTMLCanvasElement | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const recCanvas = useRef<HTMLCanvasElement | null>(null);
  const [ui, setUi] = useState({ time: 0, playing: false });
  const [portrait, setPortrait] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voice, setVoice] = useState(true);
  const [recording, setRecording] = useState(false);
  const [started, setStarted] = useState(false);
  const storyRef = useRef(story);
  storyRef.current = story;

  // cerita baru → ulang dari awal
  useEffect(() => {
    clock.time = 0;
    clock.playing = false;
    score.hush();
    recorder.current?.stop();
    setStarted(false);
  }, [story.id, clock, score]);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (ts: number) => {
      const s = storyRef.current;
      const { scene, line } = lineAt(s, clock.time);
      const female = line && line.who !== "N" ? s.looks[line.who].gender === "w" : false;
      score.update(clock.time, clock.playing, s.mood, scene, line, female);
      if (recorder.current?.state === "recording") {
        composite();
        if (!clock.playing && clock.time >= FILM_LEN - 0.01) recorder.current.stop();
      }
      if (ts - last > 66) {
        last = ts;
        setUi((p) => (p.time === clock.time && p.playing === clock.playing ? p : { time: clock.time, playing: clock.playing }));
      }
      raf = requestAnimationFrame(loop);
    };
    const composite = () => {
      const src = gl.current;
      const dst = recCanvas.current;
      if (!src || !dst) return;
      const c = dst.getContext("2d")!;
      const { width: w, height: h } = dst;
      c.drawImage(src, 0, 0, w, h);
      const bar = w > h ? h * 0.08 : 0;
      c.fillStyle = "#000";
      c.fillRect(0, 0, w, bar);
      c.fillRect(0, h - bar, w, bar);
      const s = storyRef.current;
      const { line } = lineAt(s, clock.time);
      const fs = Math.round(Math.min(w, h) * 0.045);
      c.textAlign = "center";
      c.lineJoin = "round";
      c.font = `800 ${fs}px sans-serif`;
      const draw = (text: string, y: number, color = "#fff") => {
        c.lineWidth = fs * 0.22;
        c.strokeStyle = "#000";
        c.strokeText(text, w / 2, y);
        c.fillStyle = color;
        c.fillText(text, w / 2, y);
      };
      if (line) {
        const rows = wrap(c, line.text, w * 0.88);
        const y0 = h - bar - fs * 1.3 * rows.length;
        draw(line.name.toUpperCase(), y0 - fs * 0.2, "#ffc53d");
        rows.forEach((r, i) => draw(r, y0 + fs * 1.2 * (i + 1) - fs * 0.1));
      }
      if (clock.time < 3) wrap(c, s.title, w * 0.85).forEach((r, i) => draw(r, h * 0.2 + i * fs * 1.3, "#ffe9a8"));
      if (clock.time > FILM_LEN - 2) draw("— TAMAT —", h * 0.25, "#ffe9a8");
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clock.playing = false;
      score.hush();
      recorder.current?.stop();
    };
  }, [clock, score]);

  const play = () => {
    score.init();
    if (clock.time >= FILM_LEN - 0.05) clock.time = 0;
    clock.playing = true;
    setStarted(true);
  };
  const pause = () => {
    clock.playing = false;
    score.hush();
  };
  const seek = (t: number) => {
    clock.time = Math.max(0, Math.min(FILM_LEN - 0.01, t));
    score.hush();
    setStarted(true);
  };

  const record = () => {
    if (recording) {
      recorder.current?.stop();
      pause();
      return;
    }
    const src = gl.current;
    if (!src || typeof MediaRecorder === "undefined") return alert("Browser ini belum mendukung perekaman video.");
    score.init();
    const dst = document.createElement("canvas");
    const k = Math.min(1, 1280 / Math.max(src.width, src.height));
    dst.width = Math.round(src.width * k);
    dst.height = Math.round(src.height * k);
    recCanvas.current = dst;
    const stream = dst.captureStream(30);
    score.stream?.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      setRecording(false);
      const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `film-88-detik-${story.id + 1}.${rec.mimeType.includes("mp4") ? "mp4" : "webm"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    };
    recorder.current = rec;
    clock.time = 0;
    rec.start(500);
    setRecording(true);
    play();
  };

  const { scene, line } = lineAt(story, ui.time);
  const sc = story.scenes[scene];
  const ended = ui.time >= FILM_LEN - 0.05;

  return (
    <div className="space-y-3">
      <div ref={box} className="flex items-center justify-center rounded-2xl bg-black">
        <div className={`film-frame ${portrait ? "portrait" : "landscape"}`} onClick={() => (ui.playing ? pause() : play())}>
          <Stage story={story} clock={clock} look={look} onCanvas={(c) => (gl.current = c)} />
          {!portrait && (
            <>
              <div className="bar top-0" />
              <div className="bar bottom-0" />
            </>
          )}
          <div className="pointer-events-none absolute left-[2.5cqw] top-[8%] rounded-full bg-black/60 px-[2cqw] py-[0.6cqw] text-[max(10px,1.8cqmin)] font-semibold text-white">
            Adegan {scene + 1}/{SCENE_COUNT} · {PLACES[sc.place].name} · {sc.interior ? "Interior" : "Eksterior"}
          </div>
          {started && line && (
            <div className="subtitle" key={line.text}>
              <span>{line.name}</span>
              <p>{line.text}</p>
            </div>
          )}
          {started && ui.time < 3 && <div className="title-card">{story.title}</div>}
          {ended && <div className="title-card">— TAMAT —</div>}
          {!started && (
            <div className="absolute inset-0 grid place-items-center bg-gradient-to-t from-black/85 via-black/40 to-black/20 p-4 text-center text-white">
              <div className="flex flex-col items-center gap-[2cqmin]">
                <span className="rounded-full bg-amber-400 px-3 py-1 text-[max(10px,2.6cqmin)] font-bold text-black">
                  {story.icon} {story.genre} · 88 DETIK · 8 ADEGAN
                </span>
                <h2 className="max-w-[85cqw] text-[max(17px,5.5cqmin)] font-extrabold leading-tight drop-shadow">{story.title}</h2>
                <button className="rounded-full border-2 border-white bg-red-600 px-6 py-2 text-[max(14px,3.5cqmin)] font-bold hover:bg-red-500">▶ Putar Film</button>
              </div>
            </div>
          )}
          {recording && <div className="absolute right-[2.5cqw] top-[2.5cqw] animate-pulse rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">● REKAM</div>}
        </div>
      </div>

      <div className="panel space-y-2">
        <input type="range" min={0} max={FILM_LEN} step={0.1} value={ui.time} onChange={(e) => seek(+e.target.value)} className="w-full accent-amber-400" aria-label="Posisi film" />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button className="btn btn-primary" onClick={() => (ui.playing ? pause() : play())}>
            {ui.playing ? "⏸ Jeda" : "▶ Putar"}
          </button>
          <button className="btn" onClick={() => (seek(0), play())}>↺ Ulang</button>
          <span className="tabular-nums text-slate-300">
            {fmt(ui.time)} / {fmt(FILM_LEN)}
          </span>
          <span className="flex-1" />
          <button
            className="btn"
            onClick={() => {
              score.setMuted(!muted);
              setMuted(!muted);
            }}
          >
            {muted ? "🔇 Bisu" : "🔊 Suara"}
          </button>
          <button
            className="btn"
            onClick={() => {
              score.voice = !voice;
              score.hush();
              setVoice(!voice);
            }}
          >
            🗣 Dialog {voice ? "ON" : "OFF"}
          </button>
          <button className="btn" disabled={recording} onClick={() => setPortrait(!portrait)}>
            {portrait ? "📱 9:16" : "🖥 16:9"}
          </button>
          <button className="btn" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())}>⛶</button>
          <button className={`btn ${recording ? "!bg-red-600" : ""}`} onClick={record}>
            {recording ? "■ Stop & Simpan" : "⏺ Rekam Video"}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-8">
          {story.scenes.map((s, i) => (
            <button key={i} onClick={() => seek(i * SCENE_LEN + 0.05)} className={`rounded-lg px-1 py-1.5 text-left text-[11px] leading-tight ${i === scene ? "bg-amber-400 text-black" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}>
              <b>#{i + 1}</b> {PLACES[s.place].icon}
              <br />
              {s.interior ? "Interior" : "Eksterior"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
