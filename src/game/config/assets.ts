import type Phaser from "phaser";
import type { CharacterId } from "../../types/game";

const ids: CharacterId[] = ["ty", "nova"];
const definitions = {
  idle: { frames: [0], frameRate: 1, repeat: -1 },
  run: { frames: [1, 2, 3, 2], frameRate: 10, repeat: -1 },
  jumpRise: { frames: [4], frameRate: 1, repeat: 0 },
  fall: { frames: [5], frameRate: 1, repeat: 0 },
  hurt: { frames: [6], frameRate: 1, repeat: 0 },
  celebrate: { frames: [7], frameRate: 1, repeat: 0 },
} as const;

export function preloadCharacters(scene: Phaser.Scene): void {
  for (const id of ids) {
    scene.load.spritesheet(id, `assets/characters/${id}-spritesheet.png`, {
      frameWidth: 384,
      frameHeight: 512,
    });
  }
}

export function createCharacterAnimations(scene: Phaser.Scene): void {
  for (const id of ids) {
    for (const [name, definition] of Object.entries(definitions)) {
      const key = `${id}-${name}`;
      if (scene.anims.exists(key)) continue;
      scene.anims.create({
        key,
        frames: definition.frames.map((frame) => ({ key: id, frame })),
        frameRate: definition.frameRate,
        repeat: definition.repeat,
      });
    }
  }
}
