import { describe, expect, it } from "vitest";
import { CheckpointState, createHealth, takeDamage } from "../../src/game/systems/health";

describe("health and checkpoint state", () => {
  it("provides invulnerability and recovers hearts after the final hit", () => {
    const health = createHealth();
    expect(takeDamage(health, 100)).toBe(true);
    expect(health.hearts).toBe(2);
    expect(takeDamage(health, 200)).toBe(false);
    expect(takeDamage(health, 1500)).toBe(true);
    expect(takeDamage(health, 3000)).toBe(true);
    expect(health.hearts).toBe(3);
  });

  it("retains the latest checkpoint independently of health", () => {
    const checkpoint = new CheckpointState();
    expect(checkpoint.activate("midpoint", 3230, 650)).toBe(true);
    expect(checkpoint.activate("midpoint", 3230, 650)).toBe(false);
    expect(checkpoint.get()).toEqual({ id: "midpoint", x: 3230, y: 650 });
  });
});
