import Phaser from "phaser";
import { questionBanks } from "./content/questions";
import { gameConfig } from "./game/config/game";
import {
  isLevelUnlocked,
  levels,
  orderedLevels,
  sceneForLevel,
  unlockDescription,
} from "./game/config/levels";
import type { NumberCavernsScene } from "./game/scenes/NumberCavernsScene";
import type { SunnyTrailScene } from "./game/scenes/SunnyTrailScene";
import type { WordwoodForestScene } from "./game/scenes/WordwoodForestScene";
import {
  audioService,
  eventBus,
  game,
  progressStorage,
  setGame,
  touchInput,
} from "./services/runtime";
import { evaluateAnswer, selectQuestions } from "./services/questionService";
import { completedLevelCount, correctPercentage } from "./storage/progress";
import type { CharacterId, QuestionAttempt, RunSummary } from "./types/game";
import type { ImplementedLevelId } from "./types/levels";
import { seededRandom } from "./utils/random";
import "./style.css";

type View = "loading" | "menu" | "select" | "levels" | "help" | "progress" | "playing" | "complete";
type PlayableScene = SunnyTrailScene | NumberCavernsScene | WordwoodForestScene;

const ui = document.querySelector<HTMLDivElement>("#app-ui")!;
const gameRoot = document.querySelector<HTMLDivElement>("#game")!;
let view: View = "loading";
let selectedCharacter: CharacterId = progressStorage.get().lastSelectedCharacter ?? "nova";
let selectedLevel: ImplementedLevelId = "sunny-trail";
let latestSummary: RunSummary | null = null;
let hud = {
  hearts: 3,
  collectibles: 0,
  totalCollectibles: 18,
  collectibleName: "Stars",
  checkpoint: false,
};
let toastTimer = 0;
let previousFocus: HTMLElement | null = null;
let developmentUnlock =
  (import.meta.env.DEV || import.meta.env.MODE === "test") &&
  new URLSearchParams(location.search).get("unlock") === "all";

const phaser = new Phaser.Game(gameConfig);
setGame(phaser);
phaser.events.once("assets-ready", handleAssetsReady);

function setView(next: View): void {
  view = next;
  gameRoot.classList.toggle("is-hidden", next !== "playing");
  render();
}

function button(label: string, action: string, className = ""): string {
  return `<button class="${className}" type="button" data-action="${action}">${label}</button>`;
}

function shell(title: string, content: string, className = ""): string {
  return `<section class="panel ${className}" aria-labelledby="view-title">
    <div class="sun-mark" aria-hidden="true">☀</div>
    <h1 id="view-title">${title}</h1>${content}</section>`;
}

function render(): void {
  ui.className = `view-${view}`;
  if (view === "loading") {
    ui.innerHTML = shell(
      "Ty & Nova’s Learning Quest",
      '<p class="lead">Preparing the next adventure…</p><div class="loader" aria-label="Loading"></div>',
    );
  } else if (view === "menu") {
    ui.innerHTML = shell(
      "Ty & Nova’s Learning Quest",
      `<p class="eyebrow">Three adventures await</p>
       <p class="lead">Run, jump, collect treasures, and unlock learning adventures!</p>
       <div class="menu-stack">
         ${button("Choose an Adventure", "select", "primary")}
         ${button("How to Play", "help")}
         ${button("Parent Progress", "progress")}
       </div>
       <div class="corner-actions">
         ${button(audioService.isMuted() ? "Sound off" : "Sound on", "mute", "small")}
         ${button("Fullscreen", "fullscreen", "small")}
       </div>
       <p class="privacy-note">No account needed. Progress stays in this browser.</p>`,
      "title-panel",
    );
  } else if (view === "select") {
    ui.innerHTML = shell(
      "Choose your explorer",
      `<p class="lead">Each explorer keeps their own level progress.</p>
       <div class="character-grid">
         ${characterCard("nova", "Grade 1 practice · extra-forgiving jumps")}
         ${characterCard("ty", "Grade 5 practice · a little more speed")}
       </div>
       ${button("Back", "menu", "secondary")}`,
    );
  } else if (view === "levels") {
    const name = selectedCharacter === "nova" ? "Nova" : "Ty";
    ui.innerHTML = shell(
      `${name}’s adventures`,
      `<p class="lead">Pick a level. Completed adventures can be replayed anytime.</p>
       <div class="level-grid">${orderedLevels.map(levelCard).join("")}</div>
       <div class="button-row">${button("Change Character", "select")}${button("Main Menu", "menu", "secondary")}</div>`,
      "wide",
    );
  } else if (view === "help") {
    ui.innerHTML = shell(
      "How to Play",
      `<div class="help-grid">
        <article><h2>Move and jump</h2><p><strong>Desktop:</strong> A/D or arrows move. W, Up, or Space jumps. Press again in the air to double jump. Escape pauses.</p><p><strong>Touch:</strong> Hold ◀ or ▶ and tap Jump. Tap Jump again in the air for a double jump.</p></article>
        <article><h2>Explore each level</h2><p>Sunny Trail has stars. Number Caverns has crystals. Wordwood Forest has Word Leaves, swaying branches, and opening blooms. Follow the labeled signs toward each gate.</p></article>
        <article><h2>Friendly recovery</h2><p>Keep your three hearts and activate the midpoint checkpoint. Hazards cost one heart; falls and the final heart return you to your latest safe point.</p></article>
       </div>${button("Back to Menu", "menu", "primary")}`,
    );
  } else if (view === "progress") {
    ui.innerHTML = shell("Parent Progress", parentProgressMarkup(), "wide");
  } else if (view === "playing") {
    ui.innerHTML = gameplayMarkup();
  } else if (view === "complete" && latestSummary) {
    const name = latestSummary.characterId === "nova" ? "Nova" : "Ty";
    const level = levels[latestSummary.levelId];
    ui.innerHTML = shell(
      `${level.displayName} complete!`,
      `<p class="celebration">Great work, ${name}! 🎉</p>
       <div class="summary-card">
         <strong>${latestSummary.collectibles} / ${latestSummary.totalCollectibles}</strong>
         <span>${level.collectibleName.toLowerCase()} collected</span>
         <strong>3</strong><span>${level.gate.label} questions solved</span>
       </div>
       <div class="button-row">
         ${button(`Replay ${level.displayName}`, "replay", "primary")}
         ${button("Level Select", "level-select")}
         ${button("Main Menu", "menu")}
       </div>`,
    );
  }
  bindActions();
}

function characterCard(id: CharacterId, detail: string): string {
  const selected = selectedCharacter === id ? " selected" : "";
  const name = id === "nova" ? "Nova" : "Ty";
  return `<button type="button" class="character-card${selected}" data-character="${id}" aria-label="Choose ${name}">
    <img src="./assets/characters/${id}-spritesheet.png" alt="${name}, approved illustrated game character" />
    <span class="character-name">${name}</span><span>${detail}</span>
  </button>`;
}

function levelCard(level: (typeof orderedLevels)[number]): string {
  const character = progressStorage.get().characters[selectedCharacter];
  const available = level.availability === "available";
  const implementedId = available ? (level.id as ImplementedLevelId) : null;
  const progress = implementedId ? character.levels[implementedId] : null;
  const unlocked = available && isLevelUnlocked(level.id, character, developmentUnlock);
  const status = !available
    ? "Coming Soon"
    : progress?.complete
      ? "Complete"
      : progress?.lastPlayed
        ? "In progress"
        : "Not started";
  const collectible =
    available && progress
      ? `<span class="level-best">Best ${level.collectibleName}: ${progress.bestCollectibles}/${level.collectibleTarget}</span>`
      : "";
  const action =
    available && unlocked && implementedId
      ? `<button type="button" class="level-play ${progress?.complete ? "" : "primary"}" data-level="${implementedId}">${progress?.complete ? "Replay" : "Play"}</button>`
      : available
        ? `<p class="level-lock">🔒 ${unlockDescription(level.id, selectedCharacter)}</p>`
        : '<span class="coming-soon" aria-label="Coming Soon">Coming Soon</span>';
  return `<article class="level-card ${unlocked ? "unlocked" : "locked"} ${available ? "" : "future"}" data-testid="level-${level.id}">
    <span class="level-number">Level ${level.order}</span>
    <h2>${level.displayName}</h2>
    <p>${level.description}</p>
    <div class="level-meta"><strong>${status}</strong>${collectible}</div>
    ${action}
  </article>`;
}

function gameplayMarkup(): string {
  const icon =
    selectedLevel === "number-caverns" ? "◆" : selectedLevel === "wordwood-forest" ? "🍃" : "★";
  return `<div class="hud" aria-live="polite">
      <div class="hud-pill" aria-label="${hud.hearts} hearts"><span aria-hidden="true">${"♥".repeat(hud.hearts)}${"♡".repeat(3 - hud.hearts)}</span><span>Hearts</span></div>
      <div class="hud-pill"><span aria-hidden="true">${icon}</span><strong data-testid="collectible-count">${hud.collectibles}/${hud.totalCollectibles}</strong><span>${hud.collectibleName}</span></div>
      <div class="hud-pill checkpoint ${hud.checkpoint ? "active" : ""}">${hud.checkpoint ? "Checkpoint ✓" : "Find checkpoint"}</div>
      ${button("Pause", "pause", "hud-button")}
    </div>
    <div class="touch-controls" aria-label="Touch game controls">
      <div class="touch-directions">
        <button type="button" data-touch="left" aria-label="Move left">◀</button>
        <button type="button" data-touch="right" aria-label="Move right">▶</button>
      </div>
      <button type="button" class="jump-button" data-touch="jump">Jump</button>
    </div>
    <div id="toast" role="status" aria-live="polite"></div>`;
}

function parentProgressMarkup(): string {
  const progress = progressStorage.get();
  const card = (id: CharacterId): string => {
    const name = id === "nova" ? "Nova" : "Ty";
    const character = progress.characters[id];
    const levelRows = (["sunny-trail", "number-caverns", "wordwood-forest"] as const)
      .map((levelId) => {
        const level = levels[levelId];
        const record = character.levels[levelId];
        const percentage = correctPercentage(record);
        const skills = Object.entries(record.skills)
          .map(
            ([skill, result]) =>
              `<li>${friendlySkill(skill)}: ${result.correct}/${result.attempted} correct</li>`,
          )
          .join("");
        return `<section class="progress-level" data-testid="progress-${id}-${levelId}">
          <h3>${level.displayName}</h3>
          <dl>
            <div><dt>Status</dt><dd>${record.complete ? "Complete" : record.lastPlayed ? "In progress" : "Not started"}</dd></div>
            <div><dt>Best ${level.collectibleName.toLowerCase()}</dt><dd>${record.bestCollectibles} / ${level.collectibleTarget}</dd></div>
            <div><dt>Learning sessions</dt><dd>${record.learningSessions}</dd></div>
            <div><dt>Questions</dt><dd>${record.totalAttempted} attempted${percentage === null ? "" : ` · ${percentage}% correct`}</dd></div>
          </dl>
          <h4>Skills practiced</h4>
          ${skills ? `<ul>${skills}</ul>` : "<p>No skills recorded yet.</p>"}
        </section>`;
      })
      .join("");
    const recentLevel = character.lastPlayedLevel
      ? levels[character.lastPlayedLevel].displayName
      : "No level yet";
    return `<article class="progress-card" data-testid="progress-${id}">
      <h2>${name}</h2>
      <p><strong>${completedLevelCount(character)} of 3 levels complete</strong></p>
      <p>Recent activity: ${recentLevel}${character.lastPlayed ? ` · ${new Date(character.lastPlayed).toLocaleDateString()}` : ""}</p>
      ${levelRows}
    </article>`;
  };
  return `<p class="lead">Progress is stored only in this browser. It is practice information, not a grade or formal curriculum report.</p>
    <div class="progress-grid">${card("nova")}${card("ty")}</div>
    <div class="button-row">${button("Back to Menu", "menu", "primary")}</div>
    <div class="danger-zone"><h2>Reset progress</h2><p>This permanently clears both children’s saved level progress from this browser.</p>${button("Reset Progress…", "reset-confirm", "danger")}</div>`;
}

function friendlySkill(skill: string): string {
  return skill.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function bindActions(): void {
  ui.querySelectorAll<HTMLElement>("[data-action]").forEach((element) => {
    element.addEventListener("click", () => handleAction(element.dataset.action ?? ""));
  });
  ui.querySelectorAll<HTMLButtonElement>("[data-character]").forEach((element) => {
    element.addEventListener("click", () =>
      chooseCharacter(element.dataset.character as CharacterId),
    );
  });
  ui.querySelectorAll<HTMLButtonElement>("[data-level]").forEach((element) => {
    element.addEventListener("click", () =>
      startLevel(selectedCharacter, element.dataset.level as ImplementedLevelId),
    );
  });
  bindTouchControls();
}

function handleAction(action: string): void {
  if (action === "menu") returnMainMenu();
  if (action === "select") setView("select");
  if (action === "level-select") returnLevelSelect();
  if (action === "help") setView("help");
  if (action === "progress") setView("progress");
  if (action === "pause") openPause();
  if (action === "resume") resumeLevel();
  if (action === "restart") restartLevel();
  if (action === "replay")
    startLevel(
      latestSummary?.characterId ?? selectedCharacter,
      latestSummary?.levelId ?? selectedLevel,
    );
  if (action === "mute") toggleMute();
  if (action === "fullscreen") void toggleFullscreen();
  if (action === "reset-confirm") openResetConfirmation();
  if (action === "reset-cancel") closeModal();
  if (action === "reset-yes") {
    progressStorage.reset();
    audioService.setMuted(false);
    closeModal();
    setView("progress");
  }
}

function chooseCharacter(characterId: CharacterId): void {
  selectedCharacter = characterId;
  progressStorage.setSelected(characterId);
  setView("levels");
}

function startLevel(characterId: CharacterId, levelId: ImplementedLevelId): void {
  selectedCharacter = characterId;
  selectedLevel = levelId;
  progressStorage.setSelected(characterId);
  progressStorage.setLevelStarted(characterId, levelId);
  latestSummary = null;
  const level = levels[levelId];
  hud = {
    hearts: 3,
    collectibles: 0,
    totalCollectibles: level.collectibleTarget,
    collectibleName: level.collectibleName,
    checkpoint: false,
  };
  touchInput.reset();
  stopPlayableScenes();
  game().scene.stop("DiagnosticScene");
  game().scene.start(sceneForLevel(levelId), { characterId });
  setView("playing");
}

function currentScene(): PlayableScene | null {
  const scene = game().scene.getScene(sceneForLevel(selectedLevel)) as PlayableScene;
  return scene.scene.isActive() || scene.scene.isPaused() ? scene : null;
}

function stopPlayableScenes(): void {
  game().scene.stop("SunnyTrailScene");
  game().scene.stop("NumberCavernsScene");
  game().scene.stop("WordwoodForestScene");
}

function returnMainMenu(): void {
  stopPlayableScenes();
  touchInput.reset();
  closeModal();
  setView("menu");
}

function returnLevelSelect(): void {
  stopPlayableScenes();
  touchInput.reset();
  closeModal();
  setView("levels");
}

function openPause(): void {
  currentScene()?.scene.pause();
  const levelName = levels[selectedLevel].displayName;
  openModal(
    "Game paused",
    `<p>Take your time. ${levelName} is waiting safely.</p>
     <div class="menu-stack">
       ${button("Resume", "resume", "primary")}
       ${button("Restart Level", "restart")}
       ${button(audioService.isMuted() ? "Unmute" : "Mute", "mute")}
       ${button("Level Select", "level-select")}
       ${button("Return to Main Menu", "menu", "secondary")}
     </div>`,
  );
}

function resumeLevel(): void {
  closeModal();
  currentScene()?.resumeFromMenu();
}

function restartLevel(): void {
  closeModal();
  startLevel(selectedCharacter, selectedLevel);
}

function toggleMute(): void {
  const muted = !audioService.isMuted();
  audioService.setMuted(muted);
  progressStorage.setMuted(muted);
  const modal = document.querySelector<HTMLDialogElement>("#modal");
  if (modal?.open) openPause();
  else render();
}

async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    showToast("Fullscreen is not available in this browser.");
  }
}

function bindTouchControls(): void {
  ui.querySelectorAll<HTMLButtonElement>("[data-touch]").forEach((element) => {
    const action = element.dataset.touch as "left" | "right" | "jump";
    const activate = (event: PointerEvent) => {
      event.preventDefault();
      element.setPointerCapture(event.pointerId);
      touchInput.set(action, true);
    };
    const release = (event: PointerEvent) => {
      event.preventDefault();
      touchInput.set(action, false);
    };
    element.addEventListener("pointerdown", activate);
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);
    element.addEventListener("lostpointercapture", release);
  });
}

function openLearningGate(characterId: CharacterId, levelId: ImplementedLevelId): void {
  const isE2E = import.meta.env.MODE === "test" && new URLSearchParams(location.search).has("e2e");
  const seedOffset = levelId === "number-caverns" ? 100 : levelId === "wordwood-forest" ? 200 : 0;
  const random = isE2E
    ? seededRandom((characterId === "nova" ? 11 : 25) + seedOffset)
    : Math.random;
  const questions = selectQuestions(questionBanks[levelId][characterId], 3, random);
  const level = levels[levelId];
  let index = 0;
  let correct = 0;
  const attempts: QuestionAttempt[] = [];

  const renderQuestion = (feedback = "") => {
    const question = questions[index]!;
    const name = characterId === "nova" ? "Nova" : "Ty";
    const answers = question.choices
      .map(
        (choice) =>
          `<button type="button" class="answer-button" data-answer="${choice.replaceAll('"', "&quot;")}">${choice}</button>`,
      )
      .join("");
    openModal(
      level.gate.label,
      `<p class="gate-progress">${name} · Grade ${question.grade} ${question.subject === "language-arts" ? "language arts" : "math"} · ${correct} of 3 complete</p>
       <p class="question-skill">${friendlySkill(question.skill)}</p>
       ${question.passage ? `<blockquote class="question-passage" data-testid="question-passage">${question.passage}</blockquote>` : ""}
       <p class="question-prompt" data-testid="question-prompt">${question.prompt}</p>
       <div class="answer-grid">${answers}</div>
       <p class="feedback" role="status">${feedback}</p>`,
      false,
    );
    document.querySelectorAll<HTMLButtonElement>("[data-answer]").forEach((answer) => {
      answer.addEventListener("click", () => {
        const isCorrect = evaluateAnswer(question, answer.dataset.answer ?? "");
        attempts.push({ questionId: question.id, skill: question.skill, correct: isCorrect });
        if (!isCorrect) {
          audioService.play("hurt");
          renderQuestion(
            `${
              levelId === "number-caverns"
                ? "Nice try—let’s work through it."
                : levelId === "wordwood-forest"
                  ? "Nice try—look at the word or sentence again."
                  : "Nice try—let’s look at it another way."
            } ${question.explanation}`,
          );
          return;
        }
        audioService.play("correct");
        correct += 1;
        if (correct === 3) {
          progressStorage.recordGateSession(characterId, levelId, attempts);
          openModal(
            level.gate.successMessage,
            `<p class="celebration">Great thinking! Three questions complete.</p>${button("Keep Going", "gate-continue", "primary")}`,
            false,
          );
          document.querySelector('[data-action="gate-continue"]')?.addEventListener("click", () => {
            closeModal();
            eventBus.emit("gate:complete", { attempts });
          });
        } else {
          index += 1;
          renderQuestion("Great thinking! Here comes the next step.");
        }
      });
    });
  };
  renderQuestion();
}

function openResetConfirmation(): void {
  openModal(
    "Reset all progress?",
    `<p>This erases Ty and Nova’s saved results for all three levels from this browser. This cannot be undone.</p>
     <div class="button-row">${button("Keep Progress", "reset-cancel", "primary")}${button("Yes, Reset", "reset-yes", "danger")}</div>`,
  );
}

function openModal(title: string, content: string, dismissible = true): void {
  closeModal();
  previousFocus = document.activeElement as HTMLElement | null;
  const dialog = document.createElement("dialog");
  dialog.id = "modal";
  dialog.className = "modal";
  dialog.setAttribute("aria-labelledby", "modal-title");
  dialog.innerHTML = `<div class="modal-card"><h2 id="modal-title">${title}</h2>${content}</div>`;
  if (!dismissible) dialog.addEventListener("cancel", (event) => event.preventDefault());
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector<HTMLElement>("button")?.focus();
  dialog.querySelectorAll<HTMLElement>("[data-action]").forEach((element) => {
    element.addEventListener("click", () => handleAction(element.dataset.action ?? ""));
  });
}

function closeModal(): void {
  const modal = document.querySelector<HTMLDialogElement>("#modal");
  if (modal) {
    modal.close();
    modal.remove();
    previousFocus?.focus();
  }
}

function showToast(message: string): void {
  const toast = document.querySelector<HTMLElement>("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

eventBus.on("hud:update", (update) => {
  hud = update;
  if (view === "playing" && !document.querySelector("#modal")) render();
});
eventBus.on("toast", ({ message }) => showToast(message));
eventBus.on("gate:open", ({ characterId, levelId }) => openLearningGate(characterId, levelId));
eventBus.on("pause:open", () => openPause());
eventBus.on("level:complete", (summary) => {
  latestSummary = summary;
  progressStorage.recordCompletion(summary);
  closeModal();
  setView("complete");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && view === "playing" && !document.querySelector("#modal")) openPause();
});

function handleAssetsReady(): void {
  const diagnostic = import.meta.env.DEV && new URLSearchParams(location.search).has("diagnostic");
  if (diagnostic) {
    gameRoot.classList.remove("is-hidden");
    ui.innerHTML = '<a class="diagnostic-back" href="./">Exit diagnostic</a>';
    phaser.scene.start("DiagnosticScene");
  } else {
    setView("menu");
  }
}

if (import.meta.env.MODE === "test") {
  window.__TY_NOVA_TEST__ = {
    start: (characterId, levelId = "sunny-trail") => startLevel(characterId, levelId),
    reachGate: () => currentScene()?.testReachGate(),
    completeLevel: () => currentScene()?.testComplete(),
    teleport: (x) => currentScene()?.testTeleport(x),
    unlockNumberCaverns: () => {
      developmentUnlock = true;
      if (view === "levels") render();
    },
    unlockAllLevels: () => {
      developmentUnlock = true;
      if (view === "levels") render();
    },
    reset: () => progressStorage.reset(),
  };
}
