import { TRACKS, type Track } from './music';

const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "F#5" or "Bb4" to a MIDI number. */
export function midi(n: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  if (!m) throw new Error(`Bad note "${n}"`);
  return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
}
const freq = (m: number) => 440 * 2 ** ((m - 69) / 12);

export function parseLead(bar: string): { m: number | null; len: number }[] {
  return bar.split(' ').map((t) => {
    const [n, len] = t.split('.');
    return { m: n === '-' ? null : midi(n), len: Number(len) };
  });
}
export function chordTones(name: string): number[] {
  const m = /^([A-G][#b]?)(m?)$/.exec(name);
  if (!m) throw new Error(`Bad chord "${name}"`);
  const root = midi(`${m[1]}3`);
  return [root, root + (m[2] ? 3 : 4), root + 7];
}

export interface Volumes {
  master: number;
  music: number;
  sfx: number;
  mute: boolean;
}

/** Synthesises everything with Web Audio. No audio files, so nothing to download or license. */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private noise!: AudioBuffer;
  private pulse!: PeriodicWave;
  private vol: Volumes = { master: 0.8, music: 0.6, sfx: 0.8, mute: false };
  private wanted: string | null = null;
  private playing: { id: string; bus: GainNode; bar: number; at: number } | null = null;
  private timer = 0;
  private wind: GainNode | null = null;

  /** Browsers only allow sound after a user gesture, so this is called from the first key or click. */
  unlock() {
    if (this.ctx) return void this.ctx.resume();
    try {
      this.ctx = new AudioContext();
    } catch {
      return;
    }
    const c = this.ctx;
    this.master = c.createGain();
    const comp = c.createDynamicsCompressor();
    this.master.connect(comp).connect(c.destination);
    this.musicBus = c.createGain();
    this.sfxBus = c.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // 25% pulse wave, the classic console lead
    const n = 24;
    const im = new Float32Array(n);
    for (let i = 1; i < n; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
    this.pulse = c.createPeriodicWave(new Float32Array(n), im);
    this.setVolumes(this.vol);
    this.timer = window.setInterval(() => this.pump(), 60);
    if (this.wanted) this.start(this.wanted);
  }

  setVolumes(v: Volumes) {
    this.vol = v;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(v.mute ? 0 : v.master, t, 0.02);
    this.musicBus.gain.setTargetAtTime(v.music * 0.5, t, 0.02);
    this.sfxBus.gain.setTargetAtTime(v.sfx * 0.7, t, 0.02);
  }

  music(id: string | null) {
    if (id === this.wanted) return;
    this.wanted = id;
    if (this.ctx) this.start(id);
  }

  private start(id: string | null) {
    const c = this.ctx!;
    if (this.playing) {
      const old = this.playing.bus;
      old.gain.setTargetAtTime(0, c.currentTime, 0.15);
      setTimeout(() => old.disconnect(), 1200);
      this.playing = null;
    }
    if (!id || !TRACKS[id]) return;
    const bus = c.createGain();
    bus.connect(this.musicBus);
    this.playing = { id, bus, bar: 0, at: c.currentTime + 0.12 };
    this.pump();
  }

  /** Queue whole bars a little ahead of time. */
  private pump() {
    const c = this.ctx;
    const p = this.playing;
    if (!c || !p) return;
    const tr = TRACKS[p.id];
    const barLen = (60 / tr.bpm) * 4;
    if (p.at < c.currentTime - barLen) p.at = c.currentTime + 0.05; // tab was asleep
    while (p.at < c.currentTime + 0.35) {
      if (tr.once && p.bar >= tr.chords.length) return;
      this.bar(tr, p.bar % tr.chords.length, p.at, barLen / 16, p.bus);
      p.at += barLen;
      p.bar++;
    }
  }

  private bar(tr: Track, i: number, t0: number, s: number, bus: GainNode) {
    const ch = chordTones(tr.chords[i]);
    let at = 0;
    for (const n of parseLead(tr.lead[i])) {
      if (n.m !== null) this.lead(tr.voice, freq(n.m), t0 + at * s, n.len * s, bus);
      at += n.len;
    }
    const low = ch[0] - 12;
    const bass = (step: number, m: number, len: number, g = 0.34) =>
      this.tone('triangle', freq(m), t0 + step * s, len * s, g, bus);
    if (tr.bass === 'root') bass(0, low, 15);
    if (tr.bass === 'drone') {
      bass(0, low, 16, 0.26);
      bass(0, low + 7, 16, 0.12);
    }
    if (tr.bass === 'walk') [0, 7, 12, 7].forEach((o, k) => bass(k * 4, low + o, 3.4));
    if (tr.bass === 'pulse') for (let k = 0; k < 16; k += 4) bass(k, low, 2.4, 0.3);
    if (tr.bass === 'gallop')
      for (let k = 0; k < 16; k += 4) {
        bass(k, low, 1.7);
        bass(k + 2, low, 0.9, 0.26);
        bass(k + 3, low + (k === 12 ? 7 : 0), 0.9, 0.26);
      }
    const arp = (step: number, m: number, len: number, g: number) =>
      this.tone('pulse', freq(m), t0 + step * s, len * s, g, bus);
    if (tr.arp === 'broken') for (let k = 0; k < 16; k += 2) arp(k, ch[[0, 2, 1, 2][(k / 2) % 4]] + 12, 1.6, 0.045);
    if (tr.arp === 'pulse') for (let k = 2; k < 16; k += 4) ch.forEach((m) => arp(k, m + 12, 1.2, 0.032));
    if (tr.arp === 'slow')
      ch.forEach((m, k) => this.tone('sine', freq(m + 12), t0 + k * 4 * s, (16 - k * 4) * s, 0.07, bus));
    const hit = (step: number, kind: 'kick' | 'snare' | 'hat', g = 1) => this.drum(kind, t0 + step * s, g, bus);
    if (tr.drums === 'soft') {
      hit(0, 'kick', 0.5);
      hit(8, 'kick', 0.5);
      [4, 12].forEach((k) => hit(k, 'hat', 0.8));
      hit(14, 'hat', 0.4);
    }
    if (tr.drums === 'heart') {
      hit(0, 'kick', 0.7);
      hit(3, 'kick', 0.4);
    }
    if (tr.drums === 'march') {
      [0, 8].forEach((k) => hit(k, 'kick'));
      [4, 12, 14, 15].forEach((k) => hit(k, 'snare', 0.6));
    }
    if (tr.drums === 'gallop') {
      for (let k = 0; k < 16; k += 4) {
        hit(k, 'kick', 0.8);
        hit(k + 2, 'hat', 0.7);
        hit(k + 3, 'hat', 0.5);
      }
      [4, 12].forEach((k) => hit(k, 'snare', 0.7));
    }
    if (tr.drums === 'drive') {
      [0, 3, 6, 8, 11].forEach((k) => hit(k, 'kick'));
      [4, 12].forEach((k) => hit(k, 'snare'));
      for (let k = 0; k < 16; k += 2) hit(k, 'hat', 0.6);
    }
  }

  private lead(voice: Track['voice'], f: number, t: number, d: number, bus: AudioNode) {
    if (voice === 'square') return this.tone('pulse', f, t, d * 0.9, 0.12, bus, 5);
    if (voice === 'flute') return this.tone('triangle', f, t, d * 0.85, 0.2, bus, 4);
    if (voice === 'bell') {
      this.tone('sine', f, t, Math.max(d, 0.7), 0.17, bus);
      return this.tone('sine', f * 3.01, t, 0.25, 0.04, bus);
    }
    // Bowed string: bright saw through a gentle filter, slow attack, wide vibrato
    const c = this.ctx!;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1500;
    lp.Q.value = 2;
    lp.connect(bus);
    this.tone('sawtooth', f, t, d, 0.13, lp, 9, 0.09);
  }

  private tone(
    type: OscillatorType | 'pulse',
    f: number,
    t: number,
    d: number,
    g: number,
    out: AudioNode,
    vibrato = 0,
    attack = 0.012,
  ) {
    const c = this.ctx!;
    const o = c.createOscillator();
    if (type === 'pulse') o.setPeriodicWave(this.pulse);
    else o.type = type as OscillatorType;
    o.frequency.value = f;
    const a = c.createGain();
    const end = t + Math.max(d, attack + 0.03);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + attack);
    a.gain.setTargetAtTime(g * 0.6, t + attack, d * 0.4);
    a.gain.setTargetAtTime(0, end - 0.03, 0.02);
    o.connect(a).connect(out);
    if (vibrato && d > 0.3) {
      const l = c.createOscillator();
      const lg = c.createGain();
      l.frequency.value = 5.4;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(vibrato * (f / 660), t + Math.min(0.5, d));
      l.connect(lg).connect(o.frequency);
      l.start(t);
      l.stop(end + 0.15);
    }
    o.start(t);
    o.stop(end + 0.15);
  }

  private drum(kind: 'kick' | 'snare' | 'hat', t: number, g: number, bus: AudioNode) {
    if (kind === 'kick') return this.sweep('sine', 130, 42, t, 0.14, 0.5 * g, bus);
    this.burst(
      t,
      kind === 'snare' ? 0.12 : 0.035,
      (kind === 'snare' ? 0.2 : 0.09) * g,
      kind === 'snare' ? 1800 : 7000,
      'highpass',
      bus,
    );
  }

  private sweep(type: OscillatorType, f1: number, f2: number, t: number, d: number, g: number, out: AudioNode) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const a = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(a).connect(out);
    o.start(t);
    o.stop(t + d + 0.02);
  }

  private burst(t: number, d: number, g: number, f: number, type: BiquadFilterType, out: AudioNode) {
    const c = this.ctx!;
    const n = c.createBufferSource();
    n.buffer = this.noise;
    const b = c.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    const a = c.createGain();
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.001, t + d);
    n.connect(b).connect(a).connect(out);
    n.start(t, Math.random() * 0.5, d + 0.02);
  }

  /** Wind outside, a low hum below ground. */
  ambience(level: number) {
    const c = this.ctx;
    if (!c) return;
    if (!this.wind) {
      const n = c.createBufferSource();
      n.buffer = this.noise;
      n.loop = true;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 420;
      f.Q.value = 0.7;
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = 0.13;
      lg.gain.value = 220;
      lfo.connect(lg).connect(f.frequency);
      this.wind = c.createGain();
      this.wind.gain.value = 0;
      n.connect(f).connect(this.wind).connect(this.sfxBus);
      n.start();
      lfo.start();
    }
    this.wind.gain.setTargetAtTime(level, c.currentTime, 0.8);
  }

  sfx(name: Sfx) {
    const c = this.ctx;
    if (!c || this.vol.mute) return;
    const t = c.currentTime;
    const b = this.sfxBus;
    const seq = (ns: string[], step: number, g = 0.16) =>
      ns.forEach((n, i) => this.tone('pulse', freq(midi(n)), t + i * step, step * 1.3, g, b));
    switch (name) {
      case 'cursor':
        return this.tone('pulse', 880, t, 0.03, 0.08, b);
      case 'confirm':
        return seq(['E5', 'A5'], 0.05, 0.12);
      case 'cancel':
        return seq(['A4', 'E4'], 0.05, 0.12);
      case 'error':
        return this.sweep('square', 150, 110, t, 0.14, 0.16, b);
      case 'text':
        return this.tone('triangle', 520 + Math.random() * 60, t, 0.015, 0.06, b);
      case 'step':
        return this.burst(t, 0.03, 0.05, 900, 'lowpass', b);
      case 'door':
        this.burst(t, 0.12, 0.16, 500, 'lowpass', b);
        return this.sweep('triangle', 180, 90, t, 0.12, 0.2, b);
      case 'hit':
        this.burst(t, 0.1, 0.45, 1400, 'lowpass', b);
        return this.sweep('square', 240, 60, t, 0.1, 0.18, b);
      case 'crit':
        this.burst(t, 0.2, 0.6, 2400, 'lowpass', b);
        return this.sweep('sawtooth', 500, 50, t, 0.2, 0.26, b);
      case 'swing':
        return this.burst(t, 0.09, 0.2, 2600, 'bandpass', b);
      case 'miss':
        return this.burst(t, 0.14, 0.1, 3600, 'highpass', b);
      case 'hurt':
        this.sweep('square', 300, 90, t, 0.16, 0.2, b);
        return this.burst(t, 0.08, 0.3, 900, 'lowpass', b);
      case 'heal':
        return ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) =>
          this.tone('sine', freq(midi(n)), t + i * 0.055, 0.2, 0.16, b),
        );
      case 'buff':
        return ['D5', 'A5', 'D6'].forEach((n, i) => this.tone('triangle', freq(midi(n)), t + i * 0.06, 0.18, 0.18, b));
      case 'debuff':
        return ['D5', 'G#4', 'D4'].forEach((n, i) => this.tone('triangle', freq(midi(n)), t + i * 0.07, 0.18, 0.18, b));
      case 'ko':
        return this.sweep('triangle', 320, 40, t, 0.5, 0.3, b);
      case 'item':
        return seq(['G5', 'C6', 'E6'], 0.06);
      case 'level':
        return seq(['C5', 'E5', 'G5', 'C6', 'G5', 'C6'], 0.08);
      case 'quest':
        return seq(['A4', 'D5', 'E5', 'A5'], 0.09, 0.13);
      case 'encounter':
        [0, 0.09, 0.18].forEach((o) => this.sweep('sawtooth', 220 + o * 1800, 700, t + o, 0.09, 0.18, b));
        return;
      case 'rumble':
        this.burst(t, 0.9, 0.7, 120, 'lowpass', b);
        return this.sweep('sine', 70, 32, t, 0.9, 0.5, b);
      case 'chime':
        return ['E5', 'B5', 'E6'].forEach((n, i) => this.tone('sine', freq(midi(n)), t + i * 0.1, 0.7, 0.13, b));
      case 'flash':
        return this.sweep('sine', 300, 1900, t, 0.5, 0.16, b);
      case 'fire':
        this.burst(t, 0.4, 0.5, 700, 'lowpass', b);
        return this.burst(t + 0.05, 0.3, 0.2, 2200, 'bandpass', b);
      case 'ice':
        return ['C7', 'G6', 'E7', 'B6'].forEach((n, i) =>
          this.tone('sine', freq(midi(n)), t + i * 0.045, 0.22, 0.1, b),
        );
      case 'lightning':
        this.burst(t, 0.28, 0.55, 3000, 'highpass', b);
        return this.sweep('sawtooth', 1400, 90, t, 0.18, 0.2, b);
      case 'water':
        this.burst(t, 0.5, 0.35, 900, 'bandpass', b);
        return this.sweep('sine', 220, 520, t, 0.3, 0.14, b);
      case 'wind':
        return this.burst(t, 0.5, 0.4, 1500, 'bandpass', b);
      case 'earth':
        this.burst(t, 0.45, 0.7, 180, 'lowpass', b);
        return this.sweep('square', 90, 35, t, 0.3, 0.2, b);
      case 'light':
        return ['A5', 'C#6', 'E6', 'A6'].forEach((n, i) =>
          this.tone('sine', freq(midi(n)), t + i * 0.04, 0.5, 0.11, b),
        );
      case 'dark':
        this.sweep('sawtooth', 160, 45, t, 0.5, 0.2, b);
        return this.burst(t, 0.4, 0.25, 300, 'lowpass', b);
    }
  }

  dispose() {
    clearInterval(this.timer);
    void this.ctx?.close();
  }
}

export type Sfx =
  | 'cursor'
  | 'confirm'
  | 'cancel'
  | 'error'
  | 'text'
  | 'step'
  | 'door'
  | 'hit'
  | 'crit'
  | 'swing'
  | 'miss'
  | 'hurt'
  | 'heal'
  | 'buff'
  | 'debuff'
  | 'ko'
  | 'item'
  | 'level'
  | 'quest'
  | 'encounter'
  | 'rumble'
  | 'chime'
  | 'flash'
  | 'fire'
  | 'ice'
  | 'lightning'
  | 'water'
  | 'wind'
  | 'earth'
  | 'light'
  | 'dark';

export const audio = new AudioEngine();
