import { describe, expect, it } from "vitest";
import {
  BloomPlatformState,
  CrumblingPlatformState,
  reverseAtBounds,
} from "../../src/game/systems/platformBehaviors";

describe("cavern platform behavior", () => {
  it("cycles a crumbling platform through warning, fall, reset, and stable", () => {
    const state = new CrumblingPlatformState({ warningMs: 100, fallenMs: 200, resetMs: 50 });
    expect(state.trigger(0)).toBe(true);
    expect(state.phase).toBe("warning");
    expect(state.trigger(10)).toBe(false);
    expect(state.update(100)).toBe("fallen");
    expect(state.update(300)).toBe("resetting");
    expect(state.update(350)).toBe("stable");
  });

  it("resets a crumbling platform immediately for respawn", () => {
    const state = new CrumblingPlatformState({ warningMs: 100, fallenMs: 200, resetMs: 50 });
    state.trigger(0);
    state.update(100);
    state.reset();
    expect(state.phase).toBe("stable");
  });

  it("reverses moving-platform velocity at predictable bounds", () => {
    expect(reverseAtBounds(10, -50, 10, 100)).toBe(50);
    expect(reverseAtBounds(100, 50, 10, 100)).toBe(-50);
    expect(reverseAtBounds(50, 50, 10, 100)).toBe(50);
  });
});

describe("forest platform behavior", () => {
  it("cycles a bloom through opening, ready, reset, and dormant", () => {
    const state = new BloomPlatformState({ openingMs: 100, readyMs: 300, resettingMs: 50 });
    expect(state.trigger(0)).toBe(true);
    expect(state.trigger(10)).toBe(false);
    expect(state.update(100)).toBe("ready");
    expect(state.update(400)).toBe("resetting");
    expect(state.update(450)).toBe("dormant");
  });

  it("returns a bloom to its safe dormant state on respawn", () => {
    const state = new BloomPlatformState({ openingMs: 100, readyMs: 300, resettingMs: 50 });
    state.trigger(0);
    state.update(100);
    state.reset();
    expect(state.phase).toBe("dormant");
  });
});
