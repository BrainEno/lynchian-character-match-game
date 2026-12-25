/* 完全由 Web Audio 实时合成的林奇式配乐：
   慢速的暗黑爵士和弦、颤音吉他、罗德斯电钢琴、低频嗡鸣、风声与偶发的电流。 */

interface Chord {
  bass: number;
  pad: number[];
  mel: number[];
}
export interface TrackDef {
  name: string;
  sub: string;
  root: number; // MIDI
  bpm: number;
  beatsPerChord: number;
  chords: Chord[];
  swing: boolean;
  brush: boolean;
  walk: boolean;
  guitar: number;
  rhodes: number;
  padAttack: number;
  clang: boolean;
  swell: boolean;
}

export const TRACKS: TrackDef[] = [
  {
    name: '黑暗森林',
    sub: 'Dark Woods',
    root: 52,
    bpm: 52,
    beatsPerChord: 8,
    chords: [
      { bass: -12, pad: [0, 3, 7, 10, 14], mel: [7, 10, 12, 14, 15, 19] },
      { bass: -16, pad: [-4, 0, 3, 7, 14], mel: [3, 7, 12, 14, 19] },
      { bass: -19, pad: [-7, -4, 0, 3, 7], mel: [0, 3, 7, 12, 15] },
      { bass: -17, pad: [-5, -2, 2, 5, 9], mel: [2, 5, 9, 12, 14] },
    ],
    swing: false,
    brush: false,
    walk: false,
    guitar: 0.34,
    rhodes: 0.22,
    padAttack: 2.4,
    clang: false,
    swell: false,
  },
  {
    name: '红房间',
    sub: 'The Red Room',
    root: 50,
    bpm: 40,
    beatsPerChord: 8,
    chords: [
      { bass: -12, pad: [0, 3, 7, 10, 14], mel: [7, 10, 14, 15, 19] },
      { bass: -16, pad: [-4, 0, 3, 7], mel: [3, 7, 10, 14, 19] },
      { bass: -19, pad: [-7, -4, 0, 3], mel: [0, 3, 7, 12, 15] },
      { bass: -17, pad: [-5, -1, 2, 5], mel: [2, 5, 9, 14, 17] },
    ],
    swing: false,
    brush: false,
    walk: false,
    guitar: 0.2,
    rhodes: 0.3,
    padAttack: 3.6,
    clang: false,
    swell: true,
  },
  {
    name: '路边酒吧',
    sub: 'Roadhouse',
    root: 57,
    bpm: 62,
    beatsPerChord: 8,
    chords: [
      { bass: -12, pad: [0, 3, 7, 10], mel: [3, 7, 10, 12, 15, 17] },
      { bass: -7, pad: [5, 9, 12, 15, 19], mel: [9, 12, 15, 17, 19] },
      { bass: -12, pad: [0, 3, 7, 10], mel: [0, 3, 7, 10, 12] },
      { bass: -5, pad: [7, 11, 14, 17], mel: [11, 14, 17, 19, 23] },
    ],
    swing: true,
    brush: true,
    walk: true,
    guitar: 0.5,
    rhodes: 0.28,
    padAttack: 1.4,
    clang: false,
    swell: false,
  },
  {
    name: '工厂的呼吸',
    sub: 'Industrial Breath',
    root: 48,
    bpm: 36,
    beatsPerChord: 8,
    chords: [
      { bass: -12, pad: [0, 3, 6, 13], mel: [6, 12, 13, 15] },
      { bass: -13, pad: [-1, 2, 6, 11], mel: [2, 6, 11, 14] },
      { bass: -12, pad: [0, 1, 7, 13], mel: [1, 7, 12, 13] },
      { bass: -18, pad: [-6, 0, 3, 6], mel: [0, 3, 6, 12] },
    ],
    swing: false,
    brush: false,
    walk: false,
    guitar: 0.08,
    rhodes: 0.16,
    padAttack: 4.2,
    clang: true,
    swell: true,
  },
];

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private revIn!: GainNode;
  private delayIn!: GainNode;
  private noiseBuf!: AudioBuffer;
  private ambGain!: GainNode;
  private droneOscs: OscillatorNode[] = [];
  private timer: number | null = null;
  private nextTime = 0;
  private beat = 0;
  private trackIdx = 0;
  private musicVol = 0.6;
  private sfxVol = 0.7;
  musicOn = false;

  private init() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(comp).connect(ctx.destination);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0;
    this.musicBus.connect(this.master);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = this.sfxVol;
    this.sfxBus.connect(this.master);

    // 混响
    const len = Math.floor(ctx.sampleRate * 4);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const v = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        prev = prev * 0.45 + v * 0.55;
        d[i] = prev;
      }
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = ir;
    const revOut = ctx.createGain();
    revOut.gain.value = 0.9;
    this.reverb.connect(revOut).connect(this.master);
    this.revIn = ctx.createGain();
    this.revIn.gain.value = 1;
    this.revIn.connect(this.reverb);

    // 回声
    const dly = ctx.createDelay(2);
    dly.delayTime.value = 0.46;
    const fb = ctx.createGain();
    fb.gain.value = 0.38;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1900;
    this.delayIn = ctx.createGain();
    this.delayIn.connect(dly);
    dly.connect(lp).connect(fb).connect(dly);
    const dOut = ctx.createGain();
    dOut.gain.value = 0.5;
    lp.connect(dOut);
    dOut.connect(this.master);
    dOut.connect(this.revIn);

    // 噪声
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    this.startAmbience();
  }

  private noiseSrc(loop = false) {
    const s = this.ctx!.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = loop;
    return s;
  }

  private startAmbience() {
    const ctx = this.ctx!;
    this.ambGain = ctx.createGain();
    this.ambGain.gain.value = 1;
    this.ambGain.connect(this.musicBus);
    // 风
    const wind = this.noiseSrc(true);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 520;
    bp.Q.value = 0.8;
    const wg = ctx.createGain();
    wg.gain.value = 0.035;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lg = ctx.createGain();
    lg.gain.value = 260;
    lfo.connect(lg).connect(bp.frequency);
    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.09;
    const lg2 = ctx.createGain();
    lg2.gain.value = 0.02;
    lfo2.connect(lg2).connect(wg.gain);
    wind.connect(bp).connect(wg).connect(this.ambGain);
    wg.connect(this.revIn);
    wind.start();
    lfo.start();
    lfo2.start();
    // 低频嗡鸣
    const hum = ctx.createOscillator();
    hum.frequency.value = 60;
    const hum2 = ctx.createOscillator();
    hum2.frequency.value = 120.4;
    const hg = ctx.createGain();
    hg.gain.value = 0.012;
    hum.connect(hg);
    hum2.connect(hg);
    hg.connect(this.ambGain);
    hum.start();
    hum2.start();
    // 次低音
    const t = TRACKS[this.trackIdx];
    for (const detune of [-5, 5]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = mtof(t.root - 24);
      o.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = 0.06;
      o.connect(g).connect(this.ambGain);
      o.start();
      this.droneOscs.push(o);
    }
  }

  private out(node: AudioNode, wet = 0.4, dly = 0, bus: GainNode = this.musicBus) {
    const ctx = this.ctx!;
    node.connect(bus);
    if (wet > 0) {
      const g = ctx.createGain();
      g.gain.value = wet;
      node.connect(g).connect(this.revIn);
    }
    if (dly > 0) {
      const g = ctx.createGain();
      g.gain.value = dly;
      node.connect(g).connect(this.delayIn);
    }
  }

  /* ---------------- 乐器 ---------------- */
  private pad(freqs: number[], t: number, dur: number, vol: number, attack: number) {
    const ctx = this.ctx!;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(500, t);
    lp.frequency.linearRampToValueAtTime(1100, t + dur * 0.5);
    lp.frequency.linearRampToValueAtTime(420, t + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + attack);
    env.gain.setTargetAtTime(0.0001, t + dur - 0.2, 1.4);
    lp.connect(env);
    freqs.forEach((f) => {
      for (const dt of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = f;
        o.detune.value = dt;
        const vib = ctx.createOscillator();
        vib.frequency.value = rnd(3.5, 5);
        const vg = ctx.createGain();
        vg.gain.value = 3;
        vib.connect(vg).connect(o.detune);
        const g = ctx.createGain();
        g.gain.value = 1 / freqs.length;
        o.connect(g).connect(lp);
        o.start(t);
        vib.start(t);
        o.stop(t + dur + 6);
        vib.stop(t + dur + 6);
      }
    });
    this.out(env, 0.7, 0.1);
  }

  private bass(f: number, t: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = f * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.06);
    env.gain.exponentialRampToValueAtTime(vol * 0.55, t + dur * 0.5);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(env);
    o2.connect(g2).connect(env);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.1);
    o2.stop(t + dur + 0.1);
    this.out(env, 0.15, 0);
  }

  private rhodes(f: number, t: number, vol: number) {
    const ctx = this.ctx!;
    const car = ctx.createOscillator();
    car.frequency.value = f;
    const mod = ctx.createOscillator();
    mod.frequency.value = f * 4;
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(f * 1.4, t);
    mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.7);
    mod.connect(mg).connect(car.frequency);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    const trem = ctx.createOscillator();
    trem.frequency.value = 4.2;
    const tg = ctx.createGain();
    tg.gain.value = vol * 0.25;
    trem.connect(tg).connect(env.gain);
    car.connect(env);
    car.start(t);
    mod.start(t);
    trem.start(t);
    car.stop(t + 3.4);
    mod.stop(t + 3.4);
    trem.stop(t + 3.4);
    this.out(env, 0.65, 0.35);
  }

  private guitar(f: number, t: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.965, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.14);
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.2;
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(11, t + dur * 0.6);
    vib.connect(vg).connect(o.detune);
    const bp = ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.value = 1500;
    bp.Q.value = 2.4;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.05);
    env.gain.setTargetAtTime(vol * 0.6, t + 0.2, 0.8);
    env.gain.setTargetAtTime(0.0001, t + dur, 0.9);
    // 吉他颤音（音量震荡）
    const trem = ctx.createOscillator();
    trem.frequency.value = 6.2;
    const tg = ctx.createGain();
    tg.gain.value = vol * 0.3;
    trem.connect(tg).connect(env.gain);
    o.connect(bp).connect(env);
    o.start(t);
    vib.start(t);
    trem.start(t);
    o.stop(t + dur + 5);
    vib.stop(t + dur + 5);
    trem.stop(t + dur + 5);
    this.out(env, 0.8, 0.7);
  }

  private brush(t: number, vol: number) {
    const ctx = this.ctx!;
    const s = this.noiseSrc();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    s.connect(hp).connect(g);
    s.start(t, rnd(0, 1.5), 0.4);
    this.out(g, 0.2, 0);
  }

  private clang(t: number) {
    const ctx = this.ctx!;
    const base = mtof(rnd(36, 48));
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.05, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    [1, 2.76, 5.4, 8.93].forEach((r, i) => {
      const o = ctx.createOscillator();
      o.frequency.value = base * r;
      const g = ctx.createGain();
      g.gain.value = 1 / (i + 1.5);
      o.connect(g).connect(env);
      o.start(t);
      o.stop(t + 5.2);
    });
    this.out(env, 0.9, 0.2);
  }

  private swell(t: number, dur: number) {
    const ctx = this.ctx!;
    const s = this.noiseSrc(true);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3;
    bp.frequency.setValueAtTime(200, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
    s.connect(bp).connect(g);
    s.start(t);
    s.stop(t + dur + 0.4);
    this.out(g, 0.8, 0);
  }

  private buzz(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = pick([60, 120, 180]);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = rnd(300, 900);
    bp.Q.value = 6;
    const g = ctx.createGain();
    const d = rnd(0.15, 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.025, t + 0.02);
    g.gain.setValueAtTime(0.0001, t + 0.07);
    g.gain.linearRampToValueAtTime(0.02, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(bp).connect(g);
    o.start(t);
    o.stop(t + d + 0.1);
    this.out(g, 0.4, 0);
  }

  /* ---------------- 调度 ---------------- */
  private schedBeat(beat: number, t: number) {
    const T = TRACKS[this.trackIdx];
    const spb = 60 / T.bpm;
    const cb = beat % T.beatsPerChord;
    const chord = T.chords[Math.floor(beat / T.beatsPerChord) % T.chords.length];
    const chordDur = spb * T.beatsPerChord;
    if (cb === 0) {
      this.pad(
        chord.pad.map((p) => mtof(T.root + p)),
        t,
        chordDur + 1.5,
        0.1,
        T.padAttack,
      );
      this.bass(mtof(T.root + chord.bass), t, spb * 6, 0.2);
      if (this.droneOscs.length)
        this.droneOscs.forEach((o) => o.frequency.setTargetAtTime(mtof(T.root + chord.bass - 12), t, 2));
    }
    if (T.walk && cb % 2 === 0 && cb !== 0) {
      const walkNotes = [0, 7, 12, 10, 7, 3, 5, 7];
      this.bass(mtof(T.root + chord.bass + walkNotes[cb]), t, spb * 1.6, 0.13);
    }
    if (T.brush && cb % 2 === 1) {
      this.brush(t, 0.09);
      if (T.swing) this.brush(t + spb * 0.66, 0.03);
    } else if (T.brush && cb % 2 === 0) {
      this.brush(t + spb * 0.66, 0.025);
    }
    if (T.swell && cb === T.beatsPerChord - 3) this.swell(t, spb * 2.6);
    if (Math.random() < T.rhodes) {
      const m = T.root + 12 + pick(chord.mel);
      this.rhodes(mtof(m), t + rnd(0, spb * 0.5) + (T.swing ? spb * 0.2 : 0), rnd(0.05, 0.1));
      if (Math.random() < 0.25) this.rhodes(mtof(m + 7), t + spb * 0.5, 0.04);
    }
    if (cb % 2 === 0 && Math.random() < T.guitar) {
      const m = T.root + 24 + pick(chord.mel) - (Math.random() < 0.3 ? 12 : 0);
      this.guitar(mtof(m), t + rnd(0.1, spb * 0.6), rnd(spb * 2, spb * 4.2), 0.045);
    }
    if (T.clang && Math.random() < 0.14) this.clang(t + rnd(0, spb));
    if (Math.random() < 0.05) this.buzz(t + rnd(0, spb));
  }

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || !this.musicOn) return;
    const T = TRACKS[this.trackIdx];
    const spb = 60 / T.bpm;
    while (this.nextTime < ctx.currentTime + 1.0) {
      this.schedBeat(this.beat, this.nextTime);
      this.nextTime += spb;
      this.beat++;
    }
  };

  /* ---------------- 控制 ---------------- */
  async start() {
    this.init();
    const ctx = this.ctx!;
    if (ctx.state === 'suspended') await ctx.resume();
    this.musicOn = true;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(this.musicVol, ctx.currentTime, 1.2);
    if (this.timer === null) {
      this.nextTime = ctx.currentTime + 0.15;
      this.beat = 0;
      this.timer = window.setInterval(this.tick, 250);
      this.tick();
    }
  }

  stop() {
    this.musicOn = false;
    if (this.ctx) {
      this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
    }
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  setTrack(i: number) {
    this.trackIdx = i;
    this.beat = 0;
    if (this.ctx) this.nextTime = this.ctx.currentTime + 0.3;
  }

  setMusicVol(v: number) {
    this.musicVol = v;
    if (this.ctx && this.musicOn) this.musicBus.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1);
  }

  setSfxVol(v: number) {
    this.sfxVol = v;
    if (this.ctx) this.sfxBus.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  unlock() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  /* ---------------- 音效 ---------------- */
  private tone(type: OscillatorType, f: number, t: number, dur: number, vol: number, wet = 0.5, f2?: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
    this.out(g, wet, 0, this.sfxBus);
  }

  select() {
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone('sine', 740, t, 0.25, 0.14, 0.5);
    this.tone('triangle', 1480, t, 0.15, 0.04, 0.6);
  }

  /** 菜单与 UI 按钮轻触音效：短促的机械继电器咔哒 + 柔和低中频余韵 */
  uiClick() {
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone('triangle', 420, t, 0.06, 0.09, 0.25, 210);
    this.tone('sine', 1120, t + 0.008, 0.075, 0.045, 0.35, 840);
  }

  match(combo: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const base = 330 * Math.pow(2, (Math.min(combo, 8) * 2) / 12);
    this.tone('sine', base, t, 1.1, 0.16, 0.8);
    this.tone('sine', base * 1.5, t + 0.06, 1.0, 0.12, 0.8);
    this.tone('triangle', base * 3, t + 0.12, 0.8, 0.05, 0.8);
    const s = this.noiseSrc();
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 4;
    bp.frequency.setValueAtTime(3000, t);
    bp.frequency.exponentialRampToValueAtTime(300, t + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    s.connect(bp).connect(g);
    s.start(t, rnd(0, 1.5), 0.3);
    this.out(g, 0.3, 0, this.sfxBus);
  }

  fail() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone('sawtooth', 95, t, 0.3, 0.12, 0.3, 70);
    this.tone('square', 47, t, 0.3, 0.08, 0.2);
  }

  shuffle() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const s = this.noiseSrc();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, t);
    lp.frequency.exponentialRampToValueAtTime(4000, t + 0.7);
    lp.frequency.exponentialRampToValueAtTime(200, t + 1.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    s.connect(lp).connect(g);
    s.start(t, 0, 1.3);
    this.out(g, 0.7, 0, this.sfxBus);
  }

  warn() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) this.tone('square', i % 2 ? 330 : 220, t + i * 0.12, 0.1, 0.035, 0.3);
  }

  coffee() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523, 659, 784].forEach((f, i) => this.tone('sine', f, t + i * 0.1, 1.2, 0.1, 0.8));
  }

  hint() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone('sine', 988, t, 0.7, 0.1, 0.9);
    this.tone('sine', 1319, t + 0.14, 0.9, 0.08, 0.9);
  }

  win() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [164.8, 196, 246.9, 293.7, 370, 494, 587.3, 740].forEach((f, i) => this.tone('triangle', f, t + i * 0.22, 3, 0.1, 0.9));
  }

  lose() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone('sawtooth', 220, t, 2.2, 0.1, 0.8, 50);
    this.tone('sine', 110, t, 2.4, 0.16, 0.8, 38);
  }
}

export const audio = new AudioEngine();
