import type { Question } from "../types/questions";
import type { RandomSource } from "../utils/random";
import { shuffled } from "../utils/random";

export interface SessionQuestion extends Omit<Question, "choices"> {
  choices: [string, string, string, string];
}

export function selectQuestions(
  bank: readonly Question[],
  count: number,
  random: RandomSource = Math.random,
): SessionQuestion[] {
  if (count > bank.length) throw new Error("Question count exceeds bank size");
  return shuffled(bank, random)
    .slice(0, count)
    .map((question) => ({
      ...question,
      choices: shuffled(question.choices, random) as [string, string, string, string],
    }));
}

export function evaluateAnswer(question: Question, answer: string): boolean {
  return question.correctAnswer === answer;
}
