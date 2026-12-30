import type { Family } from "@/lib/plots";

type Mood = Family["mood"];
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

const SCORES: Record<Mood, { chords: number[][]; bpm: number; drums: boolean; wave: OscillatorType }> = {
  tegang: { chords: [[45, 52, 57, 60], [44, 51, 56, 59], [41, 48, 53, 57], [43, 50, 55, 58]], bpm: 92, drums: true, wave: "sawtooth" },
  haru: { chords: [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], bpm: 66, drums: false, wave: "triangle" },
  ceria: { chords: [[48, 55, 64, 67], [53, 60, 65, 69], [55, 62, 67, 71], [53, 60, 65, 69]], bpm: 112, drums: true, wave: "triangle" },
  seram: { chords: [[38, 44, 50, 51], [37, 43, 49, 52], [38, 45, 51, 56], [36, 42, 48, 49]], bpm: 54, drums: false, wave: "sawtooth" },
  romantis: { chords: [[53, 60, 64, 69], [52, 59, 62, 67], [50, 57, 60, 65], [48, 55, 59, 64]], bpm: 74, drums: false, wave: "sine" },
  aksi: { chords: [[40, 47, 52, 55], [43, 50, 55, 59], [45, 52, 57, 60], [47, 54, 59, 62]], bpm: 138, drums: true, wave: "sawtooth" },
};

/** Musik latar + efek suara sintetis (WebAudio) dan dialog TTS. */
export class Score {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private noise!: AudioBuffer;
  private beat = -1;
  private scene = -1;
  private line = "";
  stream: MediaStreamAudioDestinationNode | null = null;
  muted = false;
  voice = true;

  init() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(ctx.destination);
    this.stream = ctx.createMediaStreamDestination();
    this.master.connect(this.stream);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  setMuted(v: boolean) {
    this.muted = v;
    if (this.ctx) this.master.gain.value = v ? 0 : 0.8;
    if (v) this.hush();
  }

  private tone(freq: number, dur: number, vol: number, type: OscillatorType, attack = 0.02, endFreq?: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2200;
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + dur);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(lp).connect(g).connect(this.master);
    o.start();
    o.stop(ctx.currentTime + dur + 0.05);
  }

  private hit(freq: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start();
    s.stop(ctx.currentTime + dur);
  }

  hush() {
    this.line = "";
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  update(t: number, playing: boolean, mood: Mood, scene: number, line: { text: string; who: string } | null, female: boolean) {
    if (!this.ctx || !playing) return;
    const sc = SCORES[mood];
    const beat = Math.floor((t * sc.bpm) / 60);
    if (scene !== this.scene) {
      this.scene = scene;
      this.hit(900, 0.6, 0.18);
      this.tone(midi(sc.chords[0][0] - 12), 1.4, 0.3, "sine", 0.01, midi(sc.chords[0][0] - 24));
    }
    if (beat !== this.beat) {
      this.beat = beat;
      const chord = sc.chords[Math.floor(beat / 8) % sc.chords.length];
      const spb = 60 / sc.bpm;
      if (beat % 8 === 0) chord.forEach((n) => this.tone(midi(n), spb * 8, 0.035, sc.wave, 0.5));
      this.tone(midi(chord[[0, 2, 1, 3, 2, 3, 1, 2][beat % 8]] + 12), spb * 0.9, 0.05, "triangle");
      if (sc.drums) {
        if (beat % 2 === 0) this.tone(120, 0.16, 0.22, "sine", 0.005, 42);
        else this.hit(2600, 0.09, 0.09);
      }
      if (mood === "seram" && beat % 6 === 3) this.tone(midi(86), 1.6, 0.03, "sine", 0.4, midi(80));
    }
    const text = line?.text ?? "";
    if (text !== this.line) {
      this.line = text;
      if (text && this.voice && !this.muted && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "id-ID";
        const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith("id"));
        if (v) u.voice = v;
        u.rate = Math.min(1.5, Math.max(1.05, text.length / 55));
        u.pitch = line!.who === "N" ? 0.85 : female ? 1.35 : 0.95;
        window.speechSynthesis.speak(u);
      }
    }
  }
}
