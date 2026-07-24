import Phaser from "phaser";
import { BootScene } from "../scenes/BootScene";
import { DiagnosticScene } from "../scenes/DiagnosticScene";
import { NumberCavernsScene } from "../scenes/NumberCavernsScene";
import { SunnyTrailScene } from "../scenes/SunnyTrailScene";
import { WordwoodForestScene } from "../scenes/WordwoodForestScene";

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "game",
  width: 1280,
  height: 720,
  backgroundColor: "#82d8f5",
  pixelArt: false,
  antialias: true,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 1250 },
      debug: import.meta.env.DEV && new URLSearchParams(location.search).has("diagnostic"),
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
  },
  scene: [BootScene, SunnyTrailScene, NumberCavernsScene, WordwoodForestScene, DiagnosticScene],
  input: { activePointers: 4 },
  render: { transparent: false },
};
