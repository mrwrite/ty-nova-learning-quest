import Phaser from "phaser";
import { createCharacterAnimations, preloadCharacters } from "../config/assets";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload(): void {
    preloadCharacters(this);
  }

  create(): void {
    createCharacterAnimations(this);
    this.game.events.emit("assets-ready");
    this.scene.stop();
  }
}
