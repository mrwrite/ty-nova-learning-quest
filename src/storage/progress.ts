import type { CharacterId, QuestionAttempt, RunSummary } from "../types/game";
import type { ImplementedLevelId } from "../types/levels";

export const STORAGE_KEY = "ty-nova-learning-quest.progress";
export const STORAGE_VERSION = 3;

export interface SkillProgress {
  attempted: number;
  correct: number;
}

export interface LevelProgress {
  complete: boolean;
  bestCollectibles: number;
  learningSessions: number;
  totalAttempted: number;
  totalCorrect: number;
  skills: Record<string, SkillProgress>;
  lastPlayed: string | null;
}

export interface CharacterProgress {
  levels: Record<ImplementedLevelId, LevelProgress>;
  lastPlayedLevel: ImplementedLevelId | null;
  lastPlayed: string | null;
}

export interface ProgressData {
  version: 3;
  lastSelectedCharacter: CharacterId | null;
  muted: boolean;
  characters: Record<CharacterId, CharacterProgress>;
}

const levelDefaults = (): LevelProgress => ({
  complete: false,
  bestCollectibles: 0,
  learningSessions: 0,
  totalAttempted: 0,
  totalCorrect: 0,
  skills: {},
  lastPlayed: null,
});

const characterDefaults = (): CharacterProgress => ({
  levels: {
    "sunny-trail": levelDefaults(),
    "number-caverns": levelDefaults(),
    "wordwood-forest": levelDefaults(),
  },
  lastPlayedLevel: null,
  lastPlayed: null,
});

export const defaultProgress = (): ProgressData => ({
  version: STORAGE_VERSION,
  lastSelectedCharacter: null,
  muted: false,
  characters: { ty: characterDefaults(), nova: characterDefaults() },
});

const finiteNonNegative = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;

const validDate = (value: unknown): string | null =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;

function parseSkills(value: unknown): Record<string, SkillProgress> {
  const skills: Record<string, SkillProgress> = {};
  if (!value || typeof value !== "object") return skills;
  for (const [skill, result] of Object.entries(value as Record<string, unknown>)) {
    if (!result || typeof result !== "object") continue;
    const record = result as Record<string, unknown>;
    skills[skill] = {
      attempted: finiteNonNegative(record.attempted),
      correct: finiteNonNegative(record.correct),
    };
  }
  return skills;
}

function parseLevel(value: unknown): LevelProgress {
  if (!value || typeof value !== "object") return levelDefaults();
  const raw = value as Record<string, unknown>;
  return {
    complete: raw.complete === true,
    bestCollectibles: Math.min(99, finiteNonNegative(raw.bestCollectibles)),
    learningSessions: finiteNonNegative(raw.learningSessions),
    totalAttempted: finiteNonNegative(raw.totalAttempted),
    totalCorrect: finiteNonNegative(raw.totalCorrect),
    skills: parseSkills(raw.skills),
    lastPlayed: validDate(raw.lastPlayed),
  };
}

function parseV3Character(value: unknown): CharacterProgress {
  if (!value || typeof value !== "object") return characterDefaults();
  const raw = value as Record<string, unknown>;
  const levelValues =
    raw.levels && typeof raw.levels === "object" ? (raw.levels as Record<string, unknown>) : {};
  return {
    levels: {
      "sunny-trail": parseLevel(levelValues["sunny-trail"]),
      "number-caverns": parseLevel(levelValues["number-caverns"]),
      "wordwood-forest": parseLevel(levelValues["wordwood-forest"]),
    },
    lastPlayedLevel:
      raw.lastPlayedLevel === "sunny-trail" ||
      raw.lastPlayedLevel === "number-caverns" ||
      raw.lastPlayedLevel === "wordwood-forest"
        ? raw.lastPlayedLevel
        : null,
    lastPlayed: validDate(raw.lastPlayed),
  };
}

function parseV2Character(value: unknown): CharacterProgress {
  const migrated = parseV3Character(value);
  migrated.levels["wordwood-forest"] = levelDefaults();
  if (migrated.lastPlayedLevel === "wordwood-forest") migrated.lastPlayedLevel = null;
  return migrated;
}

function migrateV1Character(value: unknown): CharacterProgress {
  if (!value || typeof value !== "object") return characterDefaults();
  const raw = value as Record<string, unknown>;
  const lastPlayed = validDate(raw.lastPlayed);
  return {
    levels: {
      "sunny-trail": {
        complete: raw.sunnyTrailComplete === true,
        bestCollectibles: Math.min(99, finiteNonNegative(raw.bestStars)),
        learningSessions: finiteNonNegative(raw.learningSessions),
        totalAttempted: finiteNonNegative(raw.totalAttempted),
        totalCorrect: finiteNonNegative(raw.totalCorrect),
        skills: parseSkills(raw.skills),
        lastPlayed,
      },
      "number-caverns": levelDefaults(),
      "wordwood-forest": levelDefaults(),
    },
    lastPlayedLevel: lastPlayed ? "sunny-trail" : null,
    lastPlayed,
  };
}

export function parseProgress(raw: string | null): ProgressData {
  if (!raw) return defaultProgress();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultProgress();
    const value = parsed as Record<string, unknown>;
    const characters =
      value.characters && typeof value.characters === "object"
        ? (value.characters as Record<string, unknown>)
        : {};
    const parseCharacter =
      value.version === 3
        ? parseV3Character
        : value.version === 2
          ? parseV2Character
          : migrateV1Character;
    return {
      version: STORAGE_VERSION,
      lastSelectedCharacter:
        value.lastSelectedCharacter === "ty" || value.lastSelectedCharacter === "nova"
          ? value.lastSelectedCharacter
          : null,
      muted: value.muted === true,
      characters: {
        ty: parseCharacter(characters.ty),
        nova: parseCharacter(characters.nova),
      },
    };
  } catch {
    return defaultProgress();
  }
}

export function correctPercentage(progress: LevelProgress): number | null {
  return progress.totalAttempted === 0
    ? null
    : Math.round((progress.totalCorrect / progress.totalAttempted) * 100);
}

export function completedLevelCount(progress: CharacterProgress): number {
  return Object.values(progress.levels).filter(({ complete }) => complete).length;
}

export function applyAttempts(
  progress: LevelProgress,
  attempts: readonly QuestionAttempt[],
): LevelProgress {
  const next = structuredClone(progress);
  for (const attempt of attempts) {
    next.totalAttempted += 1;
    if (attempt.correct) next.totalCorrect += 1;
    const skill = next.skills[attempt.skill] ?? { attempted: 0, correct: 0 };
    skill.attempted += 1;
    if (attempt.correct) skill.correct += 1;
    next.skills[attempt.skill] = skill;
  }
  return next;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class ProgressStorage {
  private data: ProgressData;

  constructor(private readonly storage: StorageLike | null = globalThis.localStorage ?? null) {
    try {
      this.data = parseProgress(storage?.getItem(STORAGE_KEY) ?? null);
    } catch {
      this.data = defaultProgress();
    }
  }

  get(): ProgressData {
    return structuredClone(this.data);
  }

  update(mutator: (progress: ProgressData) => void): ProgressData {
    const next = structuredClone(this.data);
    mutator(next);
    next.version = STORAGE_VERSION;
    this.data = next;
    this.persist();
    return this.get();
  }

  setSelected(characterId: CharacterId): void {
    this.update((progress) => {
      progress.lastSelectedCharacter = characterId;
    });
  }

  setLevelStarted(characterId: CharacterId, levelId: ImplementedLevelId, now = new Date()): void {
    this.update((progress) => {
      const record = progress.characters[characterId];
      const timestamp = now.toISOString();
      record.lastPlayedLevel = levelId;
      record.lastPlayed = timestamp;
      record.levels[levelId].lastPlayed = timestamp;
    });
  }

  setMuted(muted: boolean): void {
    this.update((progress) => {
      progress.muted = muted;
    });
  }

  recordGateSession(
    characterId: CharacterId,
    levelId: ImplementedLevelId,
    attempts: readonly QuestionAttempt[],
  ): void {
    this.update((progress) => {
      const character = progress.characters[characterId];
      const next = applyAttempts(character.levels[levelId], attempts);
      next.learningSessions += 1;
      character.levels[levelId] = next;
    });
  }

  recordCompletion(summary: RunSummary, now = new Date()): void {
    this.update((progress) => {
      const character = progress.characters[summary.characterId];
      const record = character.levels[summary.levelId];
      const timestamp = now.toISOString();
      record.complete = true;
      record.bestCollectibles = Math.max(record.bestCollectibles, summary.collectibles);
      record.lastPlayed = timestamp;
      character.lastPlayedLevel = summary.levelId;
      character.lastPlayed = timestamp;
    });
  }

  reset(): void {
    this.data = defaultProgress();
    try {
      this.storage?.removeItem(STORAGE_KEY);
    } catch {
      // The in-memory reset still succeeds when browser storage is blocked.
    }
  }

  private persist(): void {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Keep the session playable with in-memory state.
    }
  }
}
