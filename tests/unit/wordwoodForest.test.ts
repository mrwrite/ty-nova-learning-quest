import { describe, expect, it } from "vitest";
import {
  bloomPlatformDefinitions,
  fallingAcornDefinitions,
  forestPlatforms,
  swayingBranchDefinitions,
  TOTAL_WORD_LEAVES,
  wordLeafPositions,
} from "../../src/content/levels/wordwoodForest";

describe("Wordwood Forest level data", () => {
  it("contains 18 unique Word Leaves and two kinds of forest platforms", () => {
    expect(TOTAL_WORD_LEAVES).toBe(18);
    expect(wordLeafPositions).toHaveLength(18);
    expect(new Set(wordLeafPositions.map(([x, y]) => `${x}:${y}`)).size).toBe(18);
    expect(swayingBranchDefinitions).toHaveLength(2);
    expect(bloomPlatformDefinitions).toHaveLength(2);
    expect(forestPlatforms.length).toBeGreaterThan(12);
  });

  it("uses slow branch speeds and deterministic acorn positions", () => {
    expect(swayingBranchDefinitions.every(({ speed }) => speed >= 40 && speed <= 55)).toBe(true);
    expect(fallingAcornDefinitions).toHaveLength(2);
    expect(new Set(fallingAcornDefinitions.map(({ x }) => x)).size).toBe(2);
  });
});
