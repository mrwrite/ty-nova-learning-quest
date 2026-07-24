import { describe, expect, it } from "vitest";
import { characters } from "../../src/game/config/characters";

describe("character configuration", () => {
  it("keeps differences subtle and Nova's timing more forgiving", () => {
    expect(characters.ty.grade).toBe(5);
    expect(characters.nova.grade).toBe(1);
    expect(characters.ty.movementSpeed).toBeGreaterThan(characters.nova.movementSpeed);
    expect(characters.ty.movementSpeed - characters.nova.movementSpeed).toBeLessThanOrEqual(25);
    expect(characters.nova.coyoteTimeMs).toBeGreaterThan(characters.ty.coyoteTimeMs);
    expect(characters.nova.jumpBufferMs).toBeGreaterThan(characters.ty.jumpBufferMs);
    expect(characters.nova.maxAirJumps).toBe(1);
    expect(characters.ty.maxAirJumps).toBe(1);
  });

  it.each(["ty", "nova"] as const)(
    "defines all animations and independent body sizing for %s",
    (id) => {
      const character = characters[id];
      expect(Object.keys(character.animations)).toEqual([
        "idle",
        "run",
        "jumpRise",
        "fall",
        "hurt",
        "celebrate",
      ]);
      expect(character.body.width).toBeLessThan(384);
      expect(character.body.height).toBeLessThan(512);
      expect(character.display.width / character.display.height).toBeCloseTo(384 / 512);
      expect(character.body.offsetY + character.body.height).toBeGreaterThanOrEqual(447);
      expect(character.body.offsetY + character.body.height).toBeLessThanOrEqual(450);
    },
  );
});
