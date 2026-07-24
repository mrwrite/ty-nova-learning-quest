import type Phaser from "phaser";
import { AudioService } from "./audio";
import { EventBus } from "./events";
import { ProgressStorage } from "../storage/progress";
import { TouchInputState } from "../game/systems/input";

export const progressStorage = new ProgressStorage();
export const audioService = new AudioService(progressStorage.get().muted);
export const eventBus = new EventBus();
export const touchInput = new TouchInputState();

let gameInstance: Phaser.Game | null = null;

export function setGame(game: Phaser.Game): void {
  gameInstance = game;
}

export function game(): Phaser.Game {
  if (!gameInstance) throw new Error("Game has not been initialized");
  return gameInstance;
}
