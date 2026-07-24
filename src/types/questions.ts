import type { CharacterId } from "./game";
import type { ImplementedLevelId } from "./levels";

export type Difficulty = "intro" | "practice" | "challenge";

export interface Question {
  id: string;
  levelId: ImplementedLevelId;
  characterId: CharacterId;
  grade: 1 | 5;
  subject: "mathematics" | "language-arts";
  skill: string;
  passage?: string;
  prompt: string;
  choices: readonly [string, string, string, string];
  correctAnswer: string;
  explanation: string;
  difficulty: Difficulty;
  standardsReference?: string;
}
