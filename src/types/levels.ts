export type LevelId =
  "sunny-trail" | "number-caverns" | "wordwood-forest" | "science-station" | "castle-of-knowledge";

export type ImplementedLevelId = "sunny-trail" | "number-caverns" | "wordwood-forest";

export interface LevelConfig {
  id: LevelId;
  displayName: string;
  description: string;
  sceneKey: string | null;
  order: number;
  subject: string;
  collectibleName: string;
  collectibleTarget: number;
  questionBankId: ImplementedLevelId | null;
  unlockPrerequisite: ImplementedLevelId | null;
  availability: "available" | "coming-soon";
  environmentTheme: string;
  checkpoint: { label: string };
  gate: { label: string; successMessage: string };
  exit: { label: string };
}
