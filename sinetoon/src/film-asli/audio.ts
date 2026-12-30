import { CAPTIONS, SFX, STEPS, cryLevel, shotAt, type SfxKind } from './timeline';

const PENTA = [0, 2, 4, 7, 9];
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

export class FilmAudio {
  ctx: AudioContext | null = null;
  master!: GainNode;
  muted = false;
  voiceOn = true;
  private noiseBuf!: AudioBuffer;
  private amb!: { night: GainNode; room: GainNode };
  private cry!: { g: GainNode; o1: OscillatorNode; o2: OscillatorNode; lp: BiquadFilterNode; vib: GainNode };
  private last = 0;
  private lastBeat = -1;
  private lastStep = -1;
  private voices: SpeechSynthesisVoice[] = [];
  hasVoice = false;

  init() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(ctx.destination);

    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // ambience: crickets (night) + room tone
    const mkNoise = () => {
      const s = ctx.createBufferSource();
      s.buffer = this.noiseBuf;
      s.loop = true;
      s.start();
      return s;
    };
    const night = ctx.createGain();
    night.gain.value = 0;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 4800;
    bp.Q.value = 12;
    const am = ctx.createGain();
    am.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 14;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.5;
    lfo.connect(lfoG).connect(am.gain);
    lfo.start();
    mkNoise().connect(bp).connect(am).connect(night).connect(this.master);
    const room = ctx.createGain();
    room.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    mkNoise().connect(lp).connect(room).connect(this.master);
    this.amb = { night, room };

    // crying voice
    const g = ctx.createGain();
    g.gain.value = 0;
    const o1 = ctx.createOscillator();
    o1.type = 'sawtooth';
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    const vib = ctx.createGain();
    vib.gain.value = 9;
    const vibo = ctx.createOscillator();
    vibo.frequency.value = 6.2;
    vibo.connect(vib);
    vib.connect(o1.frequency);
    vib.connect(o2.frequency);
    vibo.start();
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 850;
    f1.Q.value = 3;
    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 2300;
    f2.Q.value = 4;
    const clp = ctx.createBiquadFilter();
    clp.type = 'lowpass';
    clp.frequency.value = 4000;
    const mix = ctx.createGain();
    o1.connect(f1);
    o2.connect(f1);
    o1.connect(f2);
    f1.connect(mix);
    f2.connect(mix);
    mix.gain.value = 1.2;
    mix.connect(clp).connect(g).connect(this.master);
    o1.start();
    o2.start();
    this.cry = { g, o1, o2, lp: clp, vib };

    if ('speechSynthesis' in window) {
      const load = () => {
        this.voices = window.speechSynthesis.getVoices();
        this.hasVoice = this.voices.some((v) => /^(id|in|ms)/i.test(v.lang));
      };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.master.gain.value = m ? 0 : 0.9;
    if (m) window.speechSynthesis?.cancel();
  }

  private noise(dur: number, freq: number, q: number, vol: number, type: BiquadFilterType = 'bandpass', when = 0, sweepTo?: number) {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t0);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t0, Math.random());
    s.stop(t0 + dur + 0.05);
  }

  private tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', when = 0, glideTo?: number, filt?: [number, number]) {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node: AudioNode = o;
    if (filt) {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = filt[0];
      f.Q.value = filt[1];
      o.connect(f);
      node = f;
    }
    node.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  sfx(k: SfxKind) {
    if (!this.ctx) return;
    switch (k) {
      case 'knock':
        this.tone(150, 0.14, 0.5, 'sine', 0, 70);
        this.noise(0.07, 900, 1, 0.35, 'lowpass');
        break;
      case 'rattle':
        for (let i = 0; i < 4; i++) this.noise(0.05, 2200, 3, 0.18, 'bandpass', i * 0.07);
        break;
      case 'key':
        this.tone(3200, 0.25, 0.12, 'sine');
        this.tone(4100, 0.22, 0.1, 'sine', 0.07);
        this.tone(2800, 0.2, 0.08, 'sine', 0.14);
        break;
      case 'creak':
        this.tone(95, 1.0, 0.16, 'sawtooth', 0, 190, [420, 6]);
        this.tone(130, 0.9, 0.08, 'sawtooth', 0.05, 240, [700, 8]);
        break;
      case 'wardrobe':
        this.tone(70, 0.9, 0.18, 'sawtooth', 0, 140, [300, 6]);
        break;
      case 'meow':
        this.tone(620, 0.55, 0.2, 'sawtooth', 0, 380, [1100, 3]);
        this.tone(900, 0.25, 0.12, 'sawtooth', 0, 700, [1800, 4]);
        break;
      case 'chime':
        this.tone(1318, 0.5, 0.16, 'sine');
        this.tone(1760, 0.7, 0.14, 'sine', 0.14);
        break;
      case 'thump':
        this.tone(90, 0.3, 0.6, 'sine', 0, 40);
        this.noise(0.12, 500, 1, 0.3, 'lowpass');
        break;
      case 'gasp':
        this.noise(0.35, 800, 1.5, 0.25, 'bandpass', 0, 2600);
        break;
      case 'whoosh':
        this.noise(0.9, 300, 1, 0.12, 'bandpass', 0, 2400);
        break;
      case 'sting':
        this.tone(880, 0.7, 0.14, 'sawtooth', 0, 870, [1800, 2]);
        this.tone(932, 0.7, 0.12, 'sawtooth', 0, 920, [2200, 2]);
        this.tone(330, 0.7, 0.1, 'triangle');
        break;
      case 'pop':
        this.tone(420, 0.12, 0.25, 'sine', 0, 900);
        break;
    }
  }

  private step() {
    if (!this.ctx) return;
    this.noise(0.08, 260, 1, 0.22, 'lowpass');
    this.tone(95 + Math.random() * 20, 0.08, 0.12, 'sine', 0, 60);
  }

  private speak(text: string, who: string | undefined) {
    if (!this.voiceOn || this.muted || !('speechSynthesis' in window)) return;
    const clean = text.replace(/\*/g, '');
    const u = new SpeechSynthesisUtterance(clean);
    const v = this.voices.find((x) => /^id/i.test(x.lang)) ?? this.voices.find((x) => /^(in|ms)/i.test(x.lang));
    if (!v) return;
    u.voice = v;
    u.lang = v.lang;
    const pitch: Record<string, number> = { fikri: 1.0, odi: 0.7, ibu: 1.6, narr: 0.85 };
    u.pitch = pitch[who ?? 'narr'] ?? 1;
    u.rate = who === 'narr' ? 1.05 : 1.12;
    u.volume = 1;
    window.speechSynthesis.speak(u);
  }

  private beat(n: number, set: string, light: string | undefined) {
    const night = light === 'room_night' || light === 'odi' || set === 'ext';
    const bpm2 = n; // eighth-note index at 2 per second
    if (night) {
      if (bpm2 % 8 === 0) this.tone(midi(40 + (Math.floor(bpm2 / 8) % 2) * 3), 3.8, 0.07, 'triangle');
      if (bpm2 % 8 === 4) this.tone(midi(64 + PENTA[(bpm2 * 3) % 5]), 1.2, 0.025, 'sine');
    } else {
      const bass = [0, 0, 5, 7][Math.floor(bpm2 / 4) % 4];
      if (bpm2 % 2 === 0) this.tone(midi(40 + bass), 0.28, 0.1, 'triangle');
      const idx = (bpm2 * 7 + Math.floor(bpm2 / 8)) % 5;
      if (bpm2 % 4 === 1 || bpm2 % 4 === 3) this.tone(midi(72 + PENTA[idx]), 0.22, 0.045, 'square', 0, undefined, [midi(72 + PENTA[idx]) * 1.5, 1]);
    }
  }

  update(t: number, playing: boolean) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (!playing) {
      this.amb.night.gain.setTargetAtTime(0, now, 0.05);
      this.amb.room.gain.setTargetAtTime(0, now, 0.05);
      this.cry.g.gain.setTargetAtTime(0, now, 0.05);
      this.last = t;
      return;
    }
    const jumped = Math.abs(t - this.last) > 0.5 || t < this.last;
    if (jumped) {
      window.speechSynthesis?.cancel();
      this.lastBeat = Math.floor(t * 2);
      this.lastStep = -1;
    } else {
      for (const e of SFX) if (e.t > this.last && e.t <= t) this.sfx(e.k);
      for (const c of CAPTIONS) if (c.t0 > this.last && c.t0 <= t) this.speak(c.text, c.who);
    }
    // footsteps
    for (const [a, b] of STEPS) {
      if (t >= a && t < b) {
        const i = Math.floor((t - a) / 0.34) + Math.floor(a * 100);
        if (i !== this.lastStep) {
          if (!jumped) this.step();
          this.lastStep = i;
        }
      }
    }
    // music
    const beat = Math.floor(t * 2);
    if (beat !== this.lastBeat) {
      this.lastBeat = beat;
      if (!jumped) {
        const sh = shotAt(t);
        this.beat(beat, sh.set, sh.light);
      }
    }
    // ambience
    const sh = shotAt(t);
    const isNight = sh.set === 'ext' || sh.light === 'room_night' || sh.light === 'odi';
    this.amb.night.gain.setTargetAtTime(isNight ? 0.05 : 0, now, 0.3);
    this.amb.room.gain.setTargetAtTime(isNight ? 0.02 : 0.05, now, 0.3);
    // crying
    const c = cryLevel(t);
    const sob = Math.pow(0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 0.62), 1.6);
    const pitch = 470 + 70 * Math.sin((t * Math.PI * 2) / 1.9) - 60 * ((t * 1.6) % 1);
    this.cry.o1.frequency.setTargetAtTime(pitch, now, 0.03);
    this.cry.o2.frequency.setTargetAtTime(pitch * 2.01, now, 0.03);
    this.cry.lp.frequency.setTargetAtTime(c.muffled ? 700 : 4200, now, 0.05);
    this.cry.g.gain.setTargetAtTime(c.v * (c.muffled ? 0.12 : 0.2) * (0.25 + 0.75 * sob), now, 0.03);
    this.last = t;
  }

  pause() {
    window.speechSynthesis?.cancel();
  }
}

export const audio = new FilmAudio();
