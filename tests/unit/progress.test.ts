import { describe, expect, it } from "vitest";
import {
  completedLevelCount,
  correctPercentage,
  defaultProgress,
  parseProgress,
  ProgressStorage,
  STORAGE_KEY,
  type StorageLike,
} from "../../src/storage/progress";

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
}

const productionV1Fixture = {
  version: 1,
  lastSelectedCharacter: "ty",
  muted: true,
  characters: {
    ty: {
      sunnyTrailComplete: true,
      bestStars: 14,
      learningSessions: 2,
      totalAttempted: 7,
      totalCorrect: 5,
      skills: { fractions: { attempted: 4, correct: 3 } },
      lastPlayed: "2026-06-10T12:00:00.000Z",
    },
    nova: {
      sunnyTrailComplete: false,
      bestStars: 4,
      learningSessions: 1,
      totalAttempted: 3,
      totalCorrect: 3,
      skills: { addition: { attempted: 3, correct: 3 } },
      lastPlayed: "2026-06-09T12:00:00.000Z",
    },
  },
};

const productionV2Fixture = {
  version: 2,
  lastSelectedCharacter: "nova",
  muted: true,
  characters: {
    ty: {
      lastPlayedLevel: "number-caverns",
      lastPlayed: "2026-07-10T14:00:00.000Z",
      levels: {
        "sunny-trail": {
          complete: true,
          bestCollectibles: 17,
          learningSessions: 2,
          totalAttempted: 7,
          totalCorrect: 6,
          skills: { multiplication: { attempted: 2, correct: 2 } },
          lastPlayed: "2026-07-01T14:00:00.000Z",
        },
        "number-caverns": {
          complete: true,
          bestCollectibles: 15,
          learningSessions: 3,
          totalAttempted: 10,
          totalCorrect: 8,
          skills: { decimals: { attempted: 4, correct: 3 } },
          lastPlayed: "2026-07-10T14:00:00.000Z",
        },
      },
    },
    nova: {
      lastPlayedLevel: "sunny-trail",
      lastPlayed: "2026-07-08T14:00:00.000Z",
      levels: {
        "sunny-trail": {
          complete: true,
          bestCollectibles: 12,
          learningSessions: 1,
          totalAttempted: 3,
          totalCorrect: 3,
          skills: { addition: { attempted: 3, correct: 3 } },
          lastPlayed: "2026-07-08T14:00:00.000Z",
        },
        "number-caverns": {
          complete: false,
          bestCollectibles: 5,
          learningSessions: 0,
          totalAttempted: 0,
          totalCorrect: 0,
          skills: {},
          lastPlayed: null,
        },
      },
    },
  },
};

describe("progress storage", () => {
  it("migrates every version-1 Sunny Trail metric without loss", () => {
    const migrated = parseProgress(JSON.stringify(productionV1Fixture));
    const tyTrail = migrated.characters.ty.levels["sunny-trail"];
    expect(migrated.version).toBe(3);
    expect(migrated.lastSelectedCharacter).toBe("ty");
    expect(migrated.muted).toBe(true);
    expect(tyTrail).toMatchObject({
      complete: true,
      bestCollectibles: 14,
      learningSessions: 2,
      totalAttempted: 7,
      totalCorrect: 5,
      skills: { fractions: { attempted: 4, correct: 3 } },
      lastPlayed: "2026-06-10T12:00:00.000Z",
    });
    expect(migrated.characters.ty.lastPlayedLevel).toBe("sunny-trail");
    expect(migrated.characters.ty.levels["number-caverns"]).toEqual(
      defaultProgress().characters.ty.levels["number-caverns"],
    );
    expect(migrated.characters.ty.levels["wordwood-forest"]).toEqual(
      defaultProgress().characters.ty.levels["wordwood-forest"],
    );
  });

  it("migrates version-2 records without losing either existing level", () => {
    const migrated = parseProgress(JSON.stringify(productionV2Fixture));
    expect(migrated.version).toBe(3);
    expect(migrated.lastSelectedCharacter).toBe("nova");
    expect(migrated.muted).toBe(true);
    expect(migrated.characters.ty.lastPlayedLevel).toBe("number-caverns");
    expect(migrated.characters.ty.levels["sunny-trail"]).toMatchObject({
      complete: true,
      bestCollectibles: 17,
      totalCorrect: 6,
    });
    expect(migrated.characters.ty.levels["number-caverns"]).toMatchObject({
      complete: true,
      bestCollectibles: 15,
      totalAttempted: 10,
      skills: { decimals: { attempted: 4, correct: 3 } },
    });
    expect(migrated.characters.ty.levels["wordwood-forest"]).toEqual(
      defaultProgress().characters.ty.levels["wordwood-forest"],
    );
  });

  it("recovers malformed data and sanitizes unsupported values", () => {
    expect(parseProgress("{oops")).toEqual(defaultProgress());
    const parsed = parseProgress(
      JSON.stringify({
        version: 3,
        muted: "yes",
        characters: {
          ty: {
            levels: {
              "sunny-trail": { bestCollectibles: -10 },
              "number-caverns": { bestCollectibles: 8, totalAttempted: "many" },
              "wordwood-forest": { bestCollectibles: 7, totalCorrect: -4 },
            },
          },
        },
      }),
    );
    expect(parsed.muted).toBe(false);
    expect(parsed.characters.ty.levels["sunny-trail"].bestCollectibles).toBe(0);
    expect(parsed.characters.ty.levels["number-caverns"].bestCollectibles).toBe(8);
    expect(parsed.characters.ty.levels["wordwood-forest"].bestCollectibles).toBe(7);
  });

  it("serializes separate levels and separate characters", () => {
    const memory = new MemoryStorage();
    const storage = new ProgressStorage(memory);
    storage.recordGateSession("ty", "number-caverns", [
      { questionId: "t1", skill: "fractions", correct: false },
      { questionId: "t1", skill: "fractions", correct: true },
    ]);
    storage.recordCompletion(
      {
        characterId: "ty",
        levelId: "number-caverns",
        collectibles: 13,
        totalCollectibles: 18,
        attempts: [],
      },
      new Date("2026-01-02"),
    );
    storage.recordCompletion(
      {
        characterId: "ty",
        levelId: "sunny-trail",
        collectibles: 16,
        totalCollectibles: 18,
        attempts: [],
      },
      new Date("2026-01-03"),
    );
    storage.recordGateSession("ty", "wordwood-forest", [
      { questionId: "ww-1", skill: "inference", correct: true },
    ]);
    storage.recordCompletion(
      {
        characterId: "ty",
        levelId: "wordwood-forest",
        collectibles: 11,
        totalCollectibles: 18,
        attempts: [],
      },
      new Date("2026-01-04"),
    );
    const reloaded = new ProgressStorage(memory).get();
    expect(memory.values.has(STORAGE_KEY)).toBe(true);
    expect(reloaded.characters.ty.levels["number-caverns"].bestCollectibles).toBe(13);
    expect(reloaded.characters.ty.levels["sunny-trail"].bestCollectibles).toBe(16);
    expect(reloaded.characters.ty.levels["number-caverns"].totalAttempted).toBe(2);
    expect(reloaded.characters.ty.levels["wordwood-forest"].bestCollectibles).toBe(11);
    expect(reloaded.characters.ty.levels["wordwood-forest"].skills.inference).toEqual({
      attempted: 1,
      correct: 1,
    });
    expect(correctPercentage(reloaded.characters.ty.levels["number-caverns"])).toBe(50);
    expect(completedLevelCount(reloaded.characters.ty)).toBe(3);
    expect(reloaded.characters.nova).toEqual(defaultProgress().characters.nova);
  });

  it("returns no misleading percentage when a level has no attempts", () => {
    expect(
      correctPercentage(defaultProgress().characters.nova.levels["number-caverns"]),
    ).toBeNull();
  });

  it("uses safe in-memory state when browser storage is blocked", () => {
    const blocked: StorageLike = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    const storage = new ProgressStorage(blocked);
    storage.setMuted(true);
    expect(storage.get().muted).toBe(true);
    storage.reset();
    expect(storage.get()).toEqual(defaultProgress());
  });
});
