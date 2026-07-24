export type CrumblePhase = "stable" | "warning" | "fallen" | "resetting";

export interface CrumbleConfig {
  warningMs: number;
  fallenMs: number;
  resetMs: number;
}

export class CrumblingPlatformState {
  phase: CrumblePhase = "stable";
  private transitionAt = Infinity;

  constructor(private readonly config: CrumbleConfig) {}

  trigger(now: number): boolean {
    if (this.phase !== "stable") return false;
    this.phase = "warning";
    this.transitionAt = now + this.config.warningMs;
    return true;
  }

  update(now: number): CrumblePhase {
    if (now < this.transitionAt) return this.phase;
    if (this.phase === "warning") {
      this.phase = "fallen";
      this.transitionAt = now + this.config.fallenMs;
    } else if (this.phase === "fallen") {
      this.phase = "resetting";
      this.transitionAt = now + this.config.resetMs;
    } else if (this.phase === "resetting") {
      this.phase = "stable";
      this.transitionAt = Infinity;
    }
    return this.phase;
  }

  reset(): void {
    this.phase = "stable";
    this.transitionAt = Infinity;
  }
}

export function reverseAtBounds(
  position: number,
  velocity: number,
  min: number,
  max: number,
): number {
  if (position <= min) return Math.abs(velocity);
  if (position >= max) return -Math.abs(velocity);
  return velocity;
}

export type BloomPhase = "dormant" | "opening" | "ready" | "resetting";

export interface BloomConfig {
  openingMs: number;
  readyMs: number;
  resettingMs: number;
}

export class BloomPlatformState {
  phase: BloomPhase = "dormant";
  private transitionAt = Infinity;

  constructor(private readonly config: BloomConfig) {}

  trigger(now: number): boolean {
    if (this.phase !== "dormant") return false;
    this.phase = "opening";
    this.transitionAt = now + this.config.openingMs;
    return true;
  }

  update(now: number): BloomPhase {
    if (now < this.transitionAt) return this.phase;
    if (this.phase === "opening") {
      this.phase = "ready";
      this.transitionAt = now + this.config.readyMs;
    } else if (this.phase === "ready") {
      this.phase = "resetting";
      this.transitionAt = now + this.config.resettingMs;
    } else if (this.phase === "resetting") {
      this.phase = "dormant";
      this.transitionAt = Infinity;
    }
    return this.phase;
  }

  reset(): void {
    this.phase = "dormant";
    this.transitionAt = Infinity;
  }
}
