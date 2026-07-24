import type { CharacterId } from "../../types/game";
import type { ImplementedLevelId, LevelConfig, LevelId } from "../../types/levels";

export const levels: Record<LevelId, LevelConfig> = {
  "sunny-trail": {
    id: "sunny-trail",
    displayName: "Sunny Trail",
    description: "A bright trail of stars, friendly jumps, and math practice.",
    sceneKey: "SunnyTrailScene",
    order: 1,
    subject: "Mathematics",
    collectibleName: "Stars",
    collectibleTarget: 18,
    questionBankId: "sunny-trail",
    unlockPrerequisite: null,
    availability: "available",
    environmentTheme: "sunny-cartoon-trail",
    checkpoint: { label: "Trail checkpoint" },
    gate: { label: "Learning Gate", successMessage: "You unlocked the gate!" },
    exit: { label: "Sunny Trail finish" },
  },
  "number-caverns": {
    id: "number-caverns",
    displayName: "Number Caverns",
    description: "Explore glowing caves, moving stones, and number crystals.",
    sceneKey: "NumberCavernsScene",
    order: 2,
    subject: "Number sense, fractions, and decimals",
    collectibleName: "Crystals",
    collectibleTarget: 18,
    questionBankId: "number-caverns",
    unlockPrerequisite: "sunny-trail",
    availability: "available",
    environmentTheme: "welcoming-blue-violet-cavern",
    checkpoint: { label: "Crystal checkpoint" },
    gate: { label: "Number Gate", successMessage: "The Number Gate is opening!" },
    exit: { label: "Bright exit chamber" },
  },
  "wordwood-forest": {
    id: "wordwood-forest",
    displayName: "Wordwood Forest",
    description: "Reading and language adventures among the trees.",
    sceneKey: "WordwoodForestScene",
    order: 3,
    subject: "Reading and language arts",
    collectibleName: "Word Leaves",
    collectibleTarget: 18,
    questionBankId: "wordwood-forest",
    unlockPrerequisite: "number-caverns",
    availability: "available",
    environmentTheme: "warm-enchanted-wordwood",
    checkpoint: { label: "Forest checkpoint" },
    gate: { label: "Word Gate", successMessage: "The Word Gate is opening!" },
    exit: { label: "Library-tree exit" },
  },
  "science-station": {
    id: "science-station",
    displayName: "Science Station",
    description: "Experiments and discoveries at a colorful station.",
    sceneKey: null,
    order: 4,
    subject: "Science",
    collectibleName: "Sparks",
    collectibleTarget: 0,
    questionBankId: null,
    unlockPrerequisite: "wordwood-forest",
    availability: "coming-soon",
    environmentTheme: "science-station",
    checkpoint: { label: "Station checkpoint" },
    gate: { label: "Science Gate", successMessage: "The Science Gate is opening!" },
    exit: { label: "Station finish" },
  },
  "castle-of-knowledge": {
    id: "castle-of-knowledge",
    displayName: "Castle of Knowledge",
    description: "A grand mixed-review adventure for the future.",
    sceneKey: null,
    order: 5,
    subject: "Mixed review",
    collectibleName: "Crowns",
    collectibleTarget: 0,
    questionBankId: null,
    unlockPrerequisite: null,
    availability: "coming-soon",
    environmentTheme: "knowledge-castle",
    checkpoint: { label: "Castle checkpoint" },
    gate: { label: "Knowledge Gate", successMessage: "The Knowledge Gate is opening!" },
    exit: { label: "Castle finish" },
  },
};

export const orderedLevels = Object.values(levels).sort((a, b) => a.order - b.order);
export const implementedLevels: ImplementedLevelId[] = [
  "sunny-trail",
  "number-caverns",
  "wordwood-forest",
];

export interface UnlockProgress {
  levels: Record<ImplementedLevelId, { complete: boolean }>;
}

export function isLevelUnlocked(
  levelId: LevelId,
  progress: UnlockProgress,
  developmentOverride = false,
): boolean {
  const level = levels[levelId];
  if (level.availability !== "available") return false;
  if (developmentOverride) return true;
  return level.unlockPrerequisite ? progress.levels[level.unlockPrerequisite].complete : true;
}

export function sceneForLevel(levelId: ImplementedLevelId): string {
  const sceneKey = levels[levelId].sceneKey;
  if (!sceneKey) throw new Error(`No scene configured for ${levelId}`);
  return sceneKey;
}

export function unlockDescription(levelId: LevelId, characterId: CharacterId): string {
  const prerequisite = levels[levelId].unlockPrerequisite;
  if (!prerequisite) return "";
  const name = characterId === "nova" ? "Nova" : "Ty";
  return `Finish ${levels[prerequisite].displayName} with ${name} to open this adventure.`;
}
