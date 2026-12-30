'use client';
import './film-asli.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import FilmCanvas from './Scene';
import { store, DURATION } from './store';
import { CAPTIONS, POPUPS, captionAt } from './timeline';
import { audio } from './audio';

const fmt = (t: number) => {
  const s = Math.floor(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const Ic = ({ d, fill = false }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" width="55%" height="55%" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const I = {
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  replay: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
  vol: 'M4 9v6h4l5 4V5L8 9H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12',
  mute: 'M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6',
  talk: 'M4 5h16v11H9l-5 4V5z',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  bt: 'M7 7l10 10-5 4V3l5 4L7 17',
};

const LABEL_COLORS: Record<string, string> = {
  fikri: '#2f66c4',
  odi: '#2f9a6c',
  ibu: '#e0508a',
};

function Highlighted({ text }: { text: string }) {
  const parts = text.split('*');
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i} className="hl">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export default function FilmAsli() {
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voice, setVoice] = useState(true);
  const [ready, setReady] = useState(false);
  const [showUi, setShowUi] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number>(0);

  useEffect(() => {
    let raf = 0;
    let lastUi = 0;
    const loop = (ts: number) => {
      audio.update(store.time, store.playing);
      if (ts - lastUi > 33) {
        lastUi = ts;
        setTime(store.time);
        setPlaying(store.playing);
        setEnded(store.ended);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      store.playing = false;
      store.time = 0;
      audio.pause();
    };
  }, []);

  const poke = useCallback(() => {
    setShowUi(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShowUi(false), 2600);
  }, []);

  const play = useCallback(() => {
    audio.init();
    if (store.ended || store.time >= DURATION - 0.05) {
      store.time = 0;
      store.seeked = true;
      store.ended = false;
    }
    store.playing = true;
    setStarted(true);
    poke();
  }, [poke]);

  const pause = useCallback(() => {
    store.playing = false;
    audio.pause();
  }, []);

  const toggle = useCallback(() => (store.playing ? pause() : play()), [pause, play]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (started) toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, toggle]);

  const seek = (v: number) => {
    store.time = v;
    store.seeked = true;
    store.ended = false;
    audio.pause();
    setTime(v);
  };

  const cap = captionAt(time);
  const popups = POPUPS.filter((p) => time >= p.t0 && time < p.t1);
  const bt = popups.find((p) => p.kind === 'bt');
  const vol = popups.find((p) => p.kind === 'volume');
  const endCard = popups.find((p) => p.kind === 'end');
  const capIdx = cap ? CAPTIONS.indexOf(cap) : -1;

  return (
    <div className="fa-stage" onMouseMove={poke} onTouchStart={poke}>
      <div className="phone" ref={box} onClick={() => started && toggle()}>
        <FilmCanvas onReady={() => setReady(true)} />

        {/* captions */}
        {cap && started && (
          <div className="cap-wrap" key={capIdx}>
            {cap.label && (
              <div className="chip" style={{ background: LABEL_COLORS[cap.who as string] ?? '#333' }}>
                {cap.label}
              </div>
            )}
            <div className="cap">
              <Highlighted text={cap.text} />
            </div>
          </div>
        )}

        {/* popups */}
        {bt && (
          <div className="toast">
            <div className="toast-ic"><Ic d={I.bt} /></div>
            <div>
              <div className="toast-t">Bluetooth • Terhubung otomatis</div>
              <div className="toast-s">Speaker Fikri → “HP Odi”</div>
            </div>
          </div>
        )}
        {vol && (
          <div className="vol">
            <div className="vol-bar">
              <div className="vol-fill" style={{ height: `${Math.min(100, 30 + (time - vol.t0) * 40)}%` }} />
            </div>
            <div className="vol-ic" style={{ width: '6cqw', height: '6cqw', color: '#fff' }}><Ic d={I.vol} /></div>
          </div>
        )}
        {endCard && (
          <div className="endcard">
            <div className="end-q">Hapé siapa yang pernah nyambung ke speaker orang lain?</div>
            <div className="end-s">Cerita di komentar!</div>
            <div className="end-tags">#dituduh #anakkos #ceritalucu #faktaunik</div>
          </div>
        )}

        {/* controls */}
        {started && (
          <div className={`controls ${showUi || !playing ? 'show' : ''}`} onClick={(e) => e.stopPropagation()}>
            <input
              className="seek"
              type="range"
              min={0}
              max={DURATION}
              step={0.05}
              value={time}
              onChange={(e) => seek(parseFloat(e.target.value))}
              style={{ ['--p' as string]: `${(time / DURATION) * 100}%` }}
            />
            <div className="row">
              <button onClick={toggle} aria-label="play/pause">
                <Ic d={playing ? I.pause : I.play} fill />
              </button>
              <button
                onClick={() => {
                  seek(0);
                  play();
                }}
                aria-label="ulang"
              >
                <Ic d={I.replay} />
              </button>
              <span className="time">
                {fmt(time)} / {fmt(DURATION)}
              </span>
              <span className="sp" />
              <button
                className={voice ? '' : 'off'}
                title="Suara dialog (TTS)"
                onClick={() => {
                  audio.voiceOn = !voice;
                  if (voice) audio.pause();
                  setVoice(!voice);
                }}
              >
                <Ic d={I.talk} />
              </button>
              <button
                title="Suara"
                onClick={() => {
                  audio.setMuted(!muted);
                  setMuted(!muted);
                }}
              >
                <Ic d={muted ? I.mute : I.vol} />
              </button>
              <button
                title="Layar penuh"
                onClick={() => {
                  if (document.fullscreenElement) void document.exitFullscreen();
                  else void box.current?.requestFullscreen?.();
                }}
              >
                <Ic d={I.full} />
              </button>
            </div>
          </div>
        )}

        {/* start / end overlay */}
        {(!started || (ended && !playing)) && (
          <div className="overlay" onClick={(e) => e.stopPropagation()}>
            <div className="ov-card">
              <div className="ov-badge">FILM ANIMASI 3D • 2:40</div>
              <h1>Dituduh Nyembunyiin Cewek di Kamar Kos!?</h1>
              <p>Padahal kamarnya kosong… lalu siapa yang nangis tiap malam?</p>
              <button className="big" disabled={!ready} onClick={play}>
                {ready ? (ended ? '↺ Putar Ulang' : '▶ Putar Film') : 'Memuat 3D…'}
              </button>
              <small>Nyalakan suara untuk efek &amp; dialog (suara dialog memakai TTS bahasa Indonesia bila tersedia di perangkatmu). Spasi = putar/jeda.</small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
