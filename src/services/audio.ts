export type SoundCue =
  "star" | "crystal" | "leaf" | "jump" | "hurt" | "checkpoint" | "correct" | "unlock" | "finish";

const tones: Record<SoundCue, [number, number]> = {
  star: [740, 0.08],
  crystal: [810, 0.1],
  leaf: [700, 0.11],
  jump: [330, 0.06],
  hurt: [150, 0.13],
  checkpoint: [520, 0.14],
  correct: [660, 0.12],
  unlock: [440, 0.25],
  finish: [880, 0.35],
};

export class AudioService {
  private context: AudioContext | null = null;

  constructor(private muted = false) {}

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  play(cue: SoundCue): void {
    if (this.muted || !("AudioContext" in window)) return;
    try {
      this.context ??= new AudioContext();
      const [frequency, duration] = tones[cue];
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.08, this.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
      oscillator.connect(gain).connect(this.context.destination);
      oscillator.start();
      oscillator.stop(this.context.currentTime + duration);
    } catch {
      // Audio is enhancement-only.
    }
  }
}
