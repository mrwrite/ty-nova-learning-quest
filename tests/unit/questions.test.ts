import { describe, expect, it } from "vitest";
import { allQuestions, questionBanks, validateQuestionBank } from "../../src/content/questions";
import { evaluateAnswer, selectQuestions } from "../../src/services/questionService";
import { seededRandom } from "../../src/utils/random";

describe("question banks", () => {
  it("contain 20 valid unique questions per character and level", () => {
    expect(questionBanks["sunny-trail"].nova).toHaveLength(20);
    expect(questionBanks["sunny-trail"].ty).toHaveLength(20);
    expect(questionBanks["number-caverns"].nova).toHaveLength(20);
    expect(questionBanks["number-caverns"].ty).toHaveLength(20);
    expect(questionBanks["wordwood-forest"].nova).toHaveLength(20);
    expect(questionBanks["wordwood-forest"].ty).toHaveLength(20);
    expect(validateQuestionBank(allQuestions)).toEqual([]);
    expect(new Set(allQuestions.map(({ id }) => id)).size).toBe(120);
  });

  it.each([
    ["sunny-trail", "nova", 1],
    ["sunny-trail", "ty", 5],
    ["number-caverns", "nova", 1],
    ["number-caverns", "ty", 5],
    ["wordwood-forest", "nova", 1],
    ["wordwood-forest", "ty", 5],
  ] as const)(
    "assigns %s %s content to the correct level and grade",
    (levelId, characterId, grade) => {
      const bank = questionBanks[levelId][characterId];
      expect(bank.every((question) => question.levelId === levelId)).toBe(true);
      expect(bank.every((question) => question.characterId === characterId)).toBe(true);
      expect(bank.every((question) => question.grade === grade)).toBe(true);
      expect(bank.every((question) => Boolean(question.skill && question.difficulty))).toBe(true);
      expect(new Set(bank.map(({ skill }) => skill)).size).toBeGreaterThanOrEqual(5);
    },
  );

  it("keeps Wordwood language content separate and supports original passages", () => {
    const wordwood = [
      ...questionBanks["wordwood-forest"].nova,
      ...questionBanks["wordwood-forest"].ty,
    ];
    expect(wordwood.every(({ subject }) => subject === "language-arts")).toBe(true);
    expect(wordwood.filter(({ passage }) => passage).length).toBeGreaterThanOrEqual(6);
    expect(
      allQuestions
        .filter(({ levelId }) => levelId !== "wordwood-forest")
        .every(({ subject }) => subject === "mathematics"),
    ).toBe(true);
  });

  it("selects level-specific questions without duplicates and repeats deterministically", () => {
    const bank = questionBanks["number-caverns"].nova;
    const first = selectQuestions(bank, 3, seededRandom(42));
    const second = selectQuestions(bank, 3, seededRandom(42));
    expect(first).toEqual(second);
    expect(new Set(first.map(({ id }) => id)).size).toBe(3);
    expect(first.every(({ levelId }) => levelId === "number-caverns")).toBe(true);
  });

  it("selects deterministic Wordwood questions without duplicates", () => {
    const first = selectQuestions(questionBanks["wordwood-forest"].ty, 3, seededRandom(99));
    const second = selectQuestions(questionBanks["wordwood-forest"].ty, 3, seededRandom(99));
    expect(first).toEqual(second);
    expect(new Set(first.map(({ id }) => id)).size).toBe(3);
    expect(first.every(({ levelId }) => levelId === "wordwood-forest")).toBe(true);
  });

  it("shuffles ordering and evaluates only the declared answer", () => {
    const [question] = selectQuestions(questionBanks["number-caverns"].ty, 1, seededRandom(7));
    expect(question).toBeDefined();
    expect(evaluateAnswer(question!, question!.correctAnswer)).toBe(true);
    const incorrect = question!.choices.find((choice) => choice !== question!.correctAnswer)!;
    expect(evaluateAnswer(question!, incorrect)).toBe(false);
  });
});
