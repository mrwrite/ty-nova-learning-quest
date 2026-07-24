import { describe, expect, it } from "vitest";
import { isLevelUnlocked, levels, orderedLevels } from "../../src/game/config/levels";
import { defaultProgress } from "../../src/storage/progress";

describe("level configuration and unlocks", () => {
  it("orders five levels and exposes three implemented scenes", () => {
    expect(orderedLevels.map(({ id }) => id)).toEqual([
      "sunny-trail",
      "number-caverns",
      "wordwood-forest",
      "science-station",
      "castle-of-knowledge",
    ]);
    expect(orderedLevels.filter(({ availability }) => availability === "available")).toHaveLength(
      3,
    );
    expect(levels["number-caverns"]).toMatchObject({
      sceneKey: "NumberCavernsScene",
      collectibleName: "Crystals",
      collectibleTarget: 18,
      unlockPrerequisite: "sunny-trail",
    });
    expect(levels["wordwood-forest"]).toMatchObject({
      sceneKey: "WordwoodForestScene",
      collectibleName: "Word Leaves",
      collectibleTarget: 18,
      unlockPrerequisite: "number-caverns",
      availability: "available",
    });
  });

  it("unlocks Number Caverns independently by character progress", () => {
    const progress = defaultProgress();
    progress.characters.nova.levels["sunny-trail"].complete = true;
    expect(isLevelUnlocked("number-caverns", progress.characters.nova)).toBe(true);
    expect(isLevelUnlocked("number-caverns", progress.characters.ty)).toBe(false);
    expect(isLevelUnlocked("sunny-trail", progress.characters.ty)).toBe(true);
  });

  it("unlocks Wordwood independently after Number Caverns", () => {
    const progress = defaultProgress();
    progress.characters.ty.levels["number-caverns"].complete = true;
    expect(isLevelUnlocked("wordwood-forest", progress.characters.ty)).toBe(true);
    expect(isLevelUnlocked("wordwood-forest", progress.characters.nova)).toBe(false);
  });

  it("never enables Coming Soon levels even with a development override", () => {
    expect(isLevelUnlocked("science-station", defaultProgress().characters.ty, true)).toBe(false);
    expect(isLevelUnlocked("castle-of-knowledge", defaultProgress().characters.ty, true)).toBe(
      false,
    );
  });
});
