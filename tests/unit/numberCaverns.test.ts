import { describe, expect, it } from "vitest";
import {
  cavernPlatforms,
  crystalPositions,
  movingPlatformDefinitions,
  TOTAL_CRYSTALS,
} from "../../src/content/levels/numberCaverns";

describe("Number Caverns level data", () => {
  it("contains the required crystals and reusable platform mechanics", () => {
    expect(TOTAL_CRYSTALS).toBe(18);
    expect(crystalPositions).toHaveLength(18);
    expect(new Set(crystalPositions.map(([x, y]) => `${x}:${y}`)).size).toBe(18);
    expect(movingPlatformDefinitions).toHaveLength(2);
    expect(cavernPlatforms.length).toBeGreaterThan(12);
  });

  it("uses slow predictable moving-platform speeds", () => {
    expect(movingPlatformDefinitions.every(({ speed }) => speed >= 40 && speed <= 60)).toBe(true);
    expect(movingPlatformDefinitions.some(({ axis }) => axis === "x")).toBe(true);
    expect(movingPlatformDefinitions.some(({ axis }) => axis === "y")).toBe(true);
  });
});
