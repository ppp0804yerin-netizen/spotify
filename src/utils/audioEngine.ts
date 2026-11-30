import { EqPreset, QualityMode, Track } from '../types';

class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private trebleFilter: BiquadFilterNode | null = null;
  private abFilter: BiquadFilterNode | null = null;

  private isPlaying = false;
  private currentTrack: Track | null = null;
  private timerId: number | null = null;
  private startTime = 0;
  private duration = 30; // 30s procedural synth demo
  private volume = 0.8;
  private eqPreset: EqPreset = 'flat';
  private qualityMode: QualityMode = 'lossless';

  private onTickCallback: ((time: number, duration: number) => void) | null = null;
  private onEndCallback: (() => void) | null = null;

  private activeNodes: (AudioNode | OscillatorNode)[] = [];

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;

      // 3-band real-time EQ chain
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = 'lowshelf';
      this.bassFilter.frequency.setValueAtTime(120, this.ctx.currentTime);

      this.midFilter = this.ctx.createBiquadFilter();
      this.midFilter.type = 'peaking';
      this.midFilter.frequency.setValueAtTime(1800, this.ctx.currentTime);
      this.midFilter.Q.setValueAtTime(1.1, this.ctx.currentTime);

      this.trebleFilter = this.ctx.createBiquadFilter();
      this.trebleFilter.type = 'highshelf';
      this.trebleFilter.frequency.setValueAtTime(7500, this.ctx.currentTime);

      this.abFilter = this.ctx.createBiquadFilter();
      this.abFilter.type = 'lowpass';
      this.abFilter.frequency.setValueAtTime(20000, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.bassFilter.connect(this.midFilter);
      this.midFilter.connect(this.trebleFilter);
      this.trebleFilter.connect(this.abFilter);
      this.abFilter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.applyEqToFilters(this.eqPreset);
      this.applyQualityMode(this.qualityMode);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private getEqInputNode(): AudioNode | null {
    return this.bassFilter || this.masterGain;
  }

  private clearActiveNodes() {
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node) {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // node already stopped or disconnected
      }
    });
    this.activeNodes = [];
  }

  private applyEqToFilters(preset: EqPreset) {
    if (!this.ctx || !this.bassFilter || !this.midFilter || !this.trebleFilter) return;
    const now = this.ctx.currentTime;

    let bassGain = 0;
    let midGain = 0;
    let trebleGain = 0;

    switch (preset) {
      case 'bass':
        bassGain = 7.5;
        midGain = -1.5;
        trebleGain = 2;
        break;
      case 'vocal':
        bassGain = -2.5;
        midGain = 6.5;
        trebleGain = 3.5;
        break;
      case 'spatial':
        bassGain = 4.5;
        midGain = -2.5;
        trebleGain = 6.5;
        break;
      case 'flat':
      default:
        bassGain = 0;
        midGain = 0;
        trebleGain = 0;
        break;
    }

    this.bassFilter.gain.linearRampToValueAtTime(bassGain, now + 0.12);
    this.midFilter.gain.linearRampToValueAtTime(midGain, now + 0.12);
    this.trebleFilter.gain.linearRampToValueAtTime(trebleGain, now + 0.12);
  }

  public setEqPreset(preset: EqPreset) {
    this.eqPreset = preset;
    this.applyEqToFilters(preset);
  }

  public getEqPreset(): EqPreset {
    return this.eqPreset;
  }

  private applyQualityMode(mode: QualityMode) {
    if (!this.ctx || !this.abFilter || !this.masterGain) return;
    const now = this.ctx.currentTime;
    if (mode === 'standard') {
      // Simulate compressed narrowband 128kbps stream roll-off
      this.abFilter.frequency.linearRampToValueAtTime(4800, now + 0.12);
      this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.82, now + 0.12);
    } else {
      // Full-range crisp lossless synth playback
      this.abFilter.frequency.linearRampToValueAtTime(20000, now + 0.12);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.12);
    }
  }

  public setQualityMode(mode: QualityMode) {
    this.qualityMode = mode;
    this.applyQualityMode(mode);
  }

  public getQualityMode(): QualityMode {
    return this.qualityMode;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.ctx && this.masterGain) {
      const scaled = this.qualityMode === 'standard' ? this.volume * 0.82 : this.volume;
      this.masterGain.gain.linearRampToValueAtTime(scaled, this.ctx.currentTime + 0.05);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public seek(seconds: number) {
    if (!this.ctx) return;
    const clamped = Math.max(0, Math.min(this.duration, seconds));
    this.startTime = this.ctx.currentTime - clamped;

    if (this.isPlaying && this.currentTrack) {
      this.clearActiveNodes();
      this.scheduleMusic(this.currentTrack, clamped);
    }

    if (this.onTickCallback) {
      this.onTickCallback(clamped, this.duration);
    }
  }

  public seekAndPlay(
    track: Track,
    seconds: number,
    onTick?: (time: number, duration: number) => void,
    onEnd?: () => void
  ) {
    if (this.isPlaying && this.currentTrack?.rank === track.rank) {
      this.seek(seconds);
      return;
    }
    this.play(track, onTick, onEnd, seconds);
  }

  public getAnalyserData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(16);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public getNormalizedEnergy(): number {
    if (!this.analyser || !this.isPlaying) return 0;
    const data = this.getAnalyserData();
    if (!data.length) return 0;
    let sum = 0;
    const bins = Math.min(12, data.length);
    for (let i = 0; i < bins; i++) {
      sum += data[i];
    }
    return sum / (bins * 255);
  }

  public play(
    track: Track,
    onTick?: (time: number, duration: number) => void,
    onEnd?: () => void,
    initialSeek = 0
  ) {
    this.stopInternal(false);
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const safeInitialSeek = Math.max(0, Math.min(this.duration - 0.5, initialSeek));
    this.currentTrack = track;
    this.isPlaying = true;
    this.startTime = this.ctx.currentTime - safeInitialSeek;
    this.onTickCallback = onTick || null;
    this.onEndCallback = onEnd || null;

    // Play copyright-free procedural Web Audio synth demo keyed to track BPM & scale
    this.scheduleMusic(track, safeInitialSeek);

    this.timerId = window.setInterval(() => {
      if (!this.ctx || !this.isPlaying) return;
      const elapsed = this.ctx.currentTime - this.startTime;
      if (this.onTickCallback) {
        this.onTickCallback(Math.min(elapsed, this.duration), this.duration);
      }
      if (elapsed >= this.duration) {
        const cb = this.onEndCallback;
        this.stop();
        if (cb) cb();
      }
    }, 100);
  }

  private scheduleMusic(track: Track, seekOffset = 0) {
    const inputNode = this.getEqInputNode();
    if (!this.ctx || !inputNode) return;

    const now = this.ctx.currentTime;
    const remaining = Math.max(0.2, this.duration - seekOffset);
    const endTime = now + remaining;
    const bpm = track.bpm || 115;
    const beatSec = 60 / bpm;

    const baseFreqs = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const root = baseFreqs[track.rank % baseFreqs.length];

    const padGain = this.ctx.createGain();
    padGain.gain.setValueAtTime(0.001, now);
    padGain.gain.exponentialRampToValueAtTime(0.18, now + Math.min(0.8, remaining * 0.5));
    padGain.connect(inputNode);
    this.activeNodes.push(padGain);

    const chordNotes = [root, root * 1.25, root * 1.5, root * 1.875];
    chordNotes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      osc.detune.setValueAtTime((idx - 1.5) * 8, now);
      osc.connect(padGain);
      osc.start(now);
      osc.stop(endTime + 0.05);
      this.activeNodes.push(osc);
    });

    const bassGain = this.ctx.createGain();
    bassGain.gain.setValueAtTime(0.22, now);
    bassGain.connect(inputNode);
    this.activeNodes.push(bassGain);

    const bassOsc = this.ctx.createOscillator();
    bassOsc.type = 'sawtooth';
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    bassOsc.connect(filter);
    filter.connect(bassGain);
    bassOsc.start(now);
    bassOsc.stop(endTime + 0.05);
    this.activeNodes.push(bassOsc, filter);

    const barSec = beatSec * 4;
    const startBar = Math.max(0, Math.floor(seekOffset / barSec));
    const totalBars = Math.ceil(this.duration / barSec);

    for (let bar = startBar; bar < totalBars; bar++) {
      const barTime = now + bar * barSec - seekOffset;
      const barRoots = [root * 0.25, root * 0.33, root * 0.28, root * 0.375];
      const curRoot = barRoots[bar % barRoots.length];

      if (barTime >= now - 0.01 && barTime < endTime) {
        bassOsc.frequency.setValueAtTime(curRoot, Math.max(now, barTime));
      } else if (bar === startBar) {
        bassOsc.frequency.setValueAtTime(curRoot, now);
      }

      const halfBarTime = barTime + beatSec * 2;
      if (halfBarTime >= now && halfBarTime < endTime) {
        bassOsc.frequency.setValueAtTime(curRoot * 1.12, halfBarTime);
      }

      for (let beat = 0; beat < 4; beat++) {
        const beatTime = barTime + beat * beatSec;
        if (beatTime >= now - 0.01 && beatTime < endTime) {
          this.triggerPercussion(Math.max(now, beatTime), beat % 2 === 0 ? 'kick' : 'hat', inputNode);
        }
      }

      for (let eighth = 0; eighth < 8; eighth++) {
        const arpTime = barTime + eighth * (beatSec / 2);
        if (arpTime >= now - 0.01 && arpTime < endTime) {
          const arpPitch = chordNotes[(eighth * 2 + bar) % chordNotes.length] * 2;
          this.triggerArp(Math.max(now, arpTime), arpPitch, inputNode);
        }
      }
    }
  }

  private triggerPercussion(time: number, type: 'kick' | 'hat', target: AudioNode) {
    if (!this.ctx) return;

    if (type === 'kick') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(35, time + 0.12);
      gain.gain.setValueAtTime(0.32, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      osc.connect(gain);
      gain.connect(target);
      osc.start(time);
      osc.stop(time + 0.15);
      this.activeNodes.push(osc, gain);
    } else {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(4800, time);
      gain.gain.setValueAtTime(0.04, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
      osc.connect(gain);
      gain.connect(target);
      osc.start(time);
      osc.stop(time + 0.05);
      this.activeNodes.push(osc, gain);
    }
  }

  private triggerArp(time: number, freq: number, target: AudioNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    osc.connect(gain);
    gain.connect(target);
    osc.start(time);
    osc.stop(time + 0.2);
    this.activeNodes.push(osc, gain);
  }

  private stopInternal(clearTrack: boolean) {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.clearActiveNodes();
    this.isPlaying = false;
    if (clearTrack) {
      this.currentTrack = null;
    }
    this.startTime = 0;
  }

  public stop() {
    this.stopInternal(true);
  }

  public togglePlay(
    track: Track,
    onTick?: (time: number, duration: number) => void,
    onEnd?: () => void
  ) {
    if (this.isPlaying && this.currentTrack?.rank === track.rank) {
      this.stop();
      return false;
    } else {
      this.play(track, onTick, onEnd);
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrack(): Track | null {
    return this.currentTrack;
  }
}

export const audioEngine = new WebAudioEngine();
