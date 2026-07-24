import { describe, expect, it } from "vitest";
import { CollectibleTracker } from "../../src/game/systems/collectibles";

describe("collectible tracking", () => {
  it("counts each level collectible exactly once and resets for replay", () => {
    const tracker = new CollectibleTracker(18);
    expect(tracker.collect("crystal-1")).toBe(true);
    expect(tracker.collect("crystal-1")).toBe(false);
    expect(tracker.collect("crystal-2")).toBe(true);
    expect(tracker.count).toBe(2);
    expect(tracker.total).toBe(18);
    tracker.reset();
    expect(tracker.count).toBe(0);
    expect(tracker.collect("crystal-1")).toBe(true);
    tracker.reset();
    expect(tracker.collect("word-leaf-1")).toBe(true);
  });
});
