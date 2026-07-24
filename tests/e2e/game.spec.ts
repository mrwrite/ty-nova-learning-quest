import { expect, test, type Page } from "@playwright/test";
import { questionBanks } from "../../src/content/questions";
import type { CharacterId } from "../../src/types/game";
import type { ImplementedLevelId } from "../../src/types/levels";

async function answerCurrent(
  page: Page,
  characterId: CharacterId,
  levelId: ImplementedLevelId,
  correct: boolean,
): Promise<void> {
  const prompt = await page.getByTestId("question-prompt").textContent();
  const question = questionBanks[levelId][characterId].find((item) => item.prompt === prompt);
  expect(question).toBeDefined();
  const answer = correct
    ? question!.correctAnswer
    : question!.choices.find((choice) => choice !== question!.correctAnswer)!;
  await page.locator(`[data-answer="${answer.replaceAll('"', '\\"')}"]`).click();
}

async function openLevelSelect(page: Page, characterId: CharacterId): Promise<void> {
  await page.goto("/?e2e=1");
  await expect(page.getByRole("heading", { name: "Ty & Nova’s Learning Quest" })).toBeVisible();
  await page.getByRole("button", { name: "Choose an Adventure" }).click();
  await page
    .getByRole("button", { name: `Choose ${characterId === "nova" ? "Nova" : "Ty"}` })
    .click();
  await expect(page.getByRole("heading", { name: /’s adventures/ })).toBeVisible();
}

async function openGate(
  page: Page,
  title: "Learning Gate" | "Number Gate" | "Word Gate",
): Promise<void> {
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.evaluate(() => window.__TY_NOVA_TEST__?.reachGate());
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
}

async function solveGate(
  page: Page,
  characterId: CharacterId,
  levelId: ImplementedLevelId,
  retryFirst = false,
): Promise<void> {
  if (retryFirst) {
    await answerCurrent(page, characterId, levelId, false);
    await expect(page.getByText(/Nice try/)).toBeVisible();
  }
  await answerCurrent(page, characterId, levelId, true);
  await answerCurrent(page, characterId, levelId, true);
  await answerCurrent(page, characterId, levelId, true);
  const success = {
    "sunny-trail": "You unlocked the gate!",
    "number-caverns": "The Number Gate is opening!",
    "wordwood-forest": "The Word Gate is opening!",
  }[levelId];
  await expect(page.getByRole("heading", { name: success })).toBeVisible();
  await page.getByRole("button", { name: "Keep Going" }).click();
}

async function finishCurrentLevel(page: Page, levelName: string): Promise<void> {
  await page.evaluate(() => window.__TY_NOVA_TEST__?.completeLevel());
  await expect(page.getByRole("heading", { name: `${levelName} complete!` })).toBeVisible();
}

async function completeLevelAndReturn(
  page: Page,
  characterId: CharacterId,
  levelId: ImplementedLevelId,
  gateTitle: "Learning Gate" | "Number Gate" | "Word Gate",
  levelName: string,
): Promise<void> {
  await page
    .getByTestId(`level-${levelId}`)
    .getByRole("button", { name: /Play|Replay/ })
    .click();
  await openGate(page, gateTitle);
  await solveGate(page, characterId, levelId);
  await finishCurrentLevel(page, levelName);
  await page.getByRole("button", { name: "Level Select" }).click();
}

async function completePrerequisites(page: Page, characterId: CharacterId): Promise<void> {
  await completeLevelAndReturn(page, characterId, "sunny-trail", "Learning Gate", "Sunny Trail");
  await completeLevelAndReturn(
    page,
    characterId,
    "number-caverns",
    "Number Gate",
    "Number Caverns",
  );
}

test("existing levels work and Wordwood unlocks only after Number Caverns", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-landscape", "Desktop progression coverage.");
  await openLevelSelect(page, "nova");
  const wordwood = page.getByTestId("level-wordwood-forest");
  await expect(wordwood).toContainText("Finish Number Caverns with Nova");
  await expect(wordwood.getByRole("button")).toHaveCount(0);
  await expect(page.getByTestId("level-science-station")).toContainText("Coming Soon");
  await expect(page.getByTestId("level-castle-of-knowledge")).toContainText("Coming Soon");

  await completePrerequisites(page, "nova");
  await expect(wordwood.getByRole("button", { name: "Play" })).toBeVisible();

  await page.getByRole("button", { name: "Change Character" }).click();
  await page.getByRole("button", { name: "Choose Ty" }).click();
  await expect(page.getByTestId("level-wordwood-forest")).toContainText(
    "Finish Number Caverns with Ty",
  );
  await expect(page.getByTestId("level-wordwood-forest").getByRole("button")).toHaveCount(0);
});

test("Number Caverns remains playable with persistent level-specific reporting", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-landscape", "Desktop regression coverage.");
  await openLevelSelect(page, "nova");
  await completeLevelAndReturn(page, "nova", "sunny-trail", "Learning Gate", "Sunny Trail");
  await page.getByTestId("level-number-caverns").getByRole("button", { name: "Play" }).click();
  await expect(page.getByText("Crystals")).toBeVisible();
  await openGate(page, "Number Gate");
  await expect(page.getByText("Nova · Grade 1 math")).toBeVisible();
  await solveGate(page, "nova", "number-caverns", true);
  await finishCurrentLevel(page, "Number Caverns");
  await page.getByRole("button", { name: "Main Menu" }).click();
  await page.getByRole("button", { name: "Parent Progress" }).click();
  await expect(page.getByTestId("progress-nova-number-caverns")).toContainText("Complete");
  await expect(page.getByTestId("progress-nova-number-caverns")).toContainText("crystals");
});

test("Nova completes Wordwood with grade 1 language arts and persistent progress", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-landscape", "Desktop Nova completion coverage.");
  await openLevelSelect(page, "nova");
  await completePrerequisites(page, "nova");
  await page.getByTestId("level-wordwood-forest").getByRole("button", { name: "Play" }).click();
  await expect(page.getByText("Word Leaves")).toBeVisible();
  await openGate(page, "Word Gate");
  await expect(page.getByText("Nova · Grade 1 language arts")).toBeVisible();
  await solveGate(page, "nova", "wordwood-forest", true);
  await finishCurrentLevel(page, "Wordwood Forest");
  await expect(page.getByText("word leaves collected")).toBeVisible();
  await page.getByRole("button", { name: "Main Menu" }).click();
  await page.getByRole("button", { name: "Parent Progress" }).click();
  await expect(page.getByTestId("progress-nova-sunny-trail")).toContainText("stars");
  await expect(page.getByTestId("progress-nova-number-caverns")).toContainText("crystals");
  await expect(page.getByTestId("progress-nova-wordwood-forest")).toContainText("word leaves");
  await expect(page.getByTestId("progress-nova-wordwood-forest")).toContainText("Complete");
  await page.reload();
  await page.getByRole("button", { name: "Parent Progress" }).click();
  await expect(page.getByTestId("progress-nova-wordwood-forest")).toContainText("Complete");
});

test("Ty receives grade 5 Wordwood questions while Nova remains separate", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile-landscape", "Desktop Ty completion coverage.");
  await openLevelSelect(page, "ty");
  await completePrerequisites(page, "ty");
  await page.getByTestId("level-wordwood-forest").getByRole("button", { name: "Play" }).click();
  await openGate(page, "Word Gate");
  await expect(page.getByText("Ty · Grade 5 language arts")).toBeVisible();
  await solveGate(page, "ty", "wordwood-forest");
  await finishCurrentLevel(page, "Wordwood Forest");
  await page.getByRole("button", { name: "Main Menu" }).click();
  await page.getByRole("button", { name: "Parent Progress" }).click();
  await expect(page.getByTestId("progress-ty-wordwood-forest")).toContainText("Complete");
  await expect(page.getByTestId("progress-nova-wordwood-forest")).toContainText("Not started");
});

test("touch mobile landscape enters Wordwood and reaches the Word Gate", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-landscape", "Mobile-only touch coverage.");
  await openLevelSelect(page, "nova");
  await page.evaluate(() => window.__TY_NOVA_TEST__?.unlockAllLevels());
  await page.getByTestId("level-wordwood-forest").getByRole("button", { name: "Play" }).click();
  await expect(page.getByRole("button", { name: "Move left" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Move right" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Jump" })).toBeVisible();
  await openGate(page, "Word Gate");
  await expect(page.getByText("Nova · Grade 1 language arts")).toBeVisible();
});
