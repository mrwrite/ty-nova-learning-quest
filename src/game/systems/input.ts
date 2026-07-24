export interface InputSnapshot {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpReleased: boolean;
}

export class TouchInputState {
  left = false;
  right = false;
  jump = false;
  jumpReleased = false;

  set(action: "left" | "right" | "jump", active: boolean): void {
    if (action === "jump" && !active && this.jump) this.jumpReleased = true;
    this[action] = active;
  }

  consumeRelease(): boolean {
    const released = this.jumpReleased;
    this.jumpReleased = false;
    return released;
  }

  reset(): void {
    this.left = false;
    this.right = false;
    this.jump = false;
    this.jumpReleased = false;
  }
}
