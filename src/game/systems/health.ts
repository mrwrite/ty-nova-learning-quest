export interface HealthState {
  hearts: number;
  maxHearts: number;
  invulnerableUntil: number;
}

export function createHealth(maxHearts = 3): HealthState {
  return { hearts: maxHearts, maxHearts, invulnerableUntil: 0 };
}

export function takeDamage(state: HealthState, now: number, immunityMs = 1300): boolean {
  if (now < state.invulnerableUntil) return false;
  state.hearts -= 1;
  state.invulnerableUntil = now + immunityMs;
  if (state.hearts <= 0) state.hearts = state.maxHearts;
  return true;
}

export class CheckpointState {
  private current = { x: 180, y: 590, id: "start" };

  activate(id: string, x: number, y: number): boolean {
    if (this.current.id === id) return false;
    this.current = { id, x, y };
    return true;
  }

  get(): Readonly<{ id: string; x: number; y: number }> {
    return { ...this.current };
  }
}
