import type { CharacterId } from "../../types/game";
import type { ImplementedLevelId } from "../../types/levels";
import type { Question } from "../../types/questions";
import { novaNumberCavernsQuestions } from "./numberCaverns/nova";
import { tyNumberCavernsQuestions } from "./numberCaverns/ty";
import { novaQuestions } from "./nova";
import { tyQuestions } from "./ty";
import { novaWordwoodQuestions } from "./wordwoodForest/nova";
import { tyWordwoodQuestions } from "./wordwoodForest/ty";

export const questionBanks: Record<ImplementedLevelId, Record<CharacterId, Question[]>> = {
  "sunny-trail": { nova: novaQuestions, ty: tyQuestions },
  "number-caverns": { nova: novaNumberCavernsQuestions, ty: tyNumberCavernsQuestions },
  "wordwood-forest": { nova: novaWordwoodQuestions, ty: tyWordwoodQuestions },
};

export const allQuestions = Object.values(questionBanks).flatMap((level) =>
  Object.values(level).flat(),
);

export function validateQuestionBank(questions: readonly Question[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const question of questions) {
    if (!question.id || ids.has(question.id))
      errors.push(`Duplicate or missing id: ${question.id}`);
    ids.add(question.id);
    if (question.choices.length !== 4) errors.push(`${question.id}: must have four choices`);
    if (new Set(question.choices).size !== 4) errors.push(`${question.id}: choices must be unique`);
    if (!question.choices.includes(question.correctAnswer))
      errors.push(`${question.id}: correct answer is not a choice`);
    if (!question.skill || !question.prompt || !question.explanation)
      errors.push(`${question.id}: required text is missing`);
    if (
      question.levelId !== "sunny-trail" &&
      question.levelId !== "number-caverns" &&
      question.levelId !== "wordwood-forest"
    )
      errors.push(`${question.id}: unsupported level`);
    if (
      (question.levelId === "wordwood-forest" && question.subject !== "language-arts") ||
      (question.levelId !== "wordwood-forest" && question.subject !== "mathematics")
    )
      errors.push(`${question.id}: level/subject mismatch`);
    if (
      (question.characterId === "nova" && question.grade !== 1) ||
      (question.characterId === "ty" && question.grade !== 5)
    )
      errors.push(`${question.id}: character/grade mismatch`);
  }
  return errors;
}
