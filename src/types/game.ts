export type CharacterId = "ty" | "nova";
export type AnimationState = "idle" | "run" | "jumpRise" | "fall" | "hurt" | "celebrate";
import type { ImplementedLevelId } from "./levels";

export interface CharacterConfig {
  id: CharacterId;
  displayName: string;
  age: number;
  grade: 1 | 5;
  spriteKey: CharacterId;
  questionBankId: CharacterId;
  movementSpeed: number;
  acceleration: number;
  drag: number;
  jumpVelocity: number;
  maxAirJumps: number;
  coyoteTimeMs: number;
  jumpBufferMs: number;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  display: { width: number; height: number };
  animations: Record<AnimationState, string>;
}

export interface RunSummary {
  characterId: CharacterId;
  levelId: ImplementedLevelId;
  collectibles: number;
  totalCollectibles: number;
  attempts: QuestionAttempt[];
}

export interface QuestionAttempt {
  questionId: string;
  skill: string;
  correct: boolean;
}
