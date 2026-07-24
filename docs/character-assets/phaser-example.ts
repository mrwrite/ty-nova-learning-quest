import Phaser from "phaser";
import manifest from "./manifest.json";

export type CharacterId = keyof typeof manifest.characters;

const animationNames = ["idle", "run", "jumpRise", "fall", "hurt", "celebrate"] as const;

export function preloadCharacters(scene: Phaser.Scene): void {
  for (const [id, character] of Object.entries(manifest.characters)) {
    scene.load.spritesheet(id, character.image, {
      frameWidth: character.frameWidth,
      frameHeight: character.frameHeight
    });
  }
}

export function createCharacterAnimations(scene: Phaser.Scene): void {
  for (const id of Object.keys(manifest.characters) as CharacterId[]) {
    for (const animationName of animationNames) {
      const definition = manifest.animations[animationName];
      const key = `${id}-${animationName}`;

      if (scene.anims.exists(key)) {
        continue;
      }

      scene.anims.create({
        key,
        frames: definition.frames.map((frame) => ({ key: id, frame })),
        frameRate: definition.frameRate,
        repeat: definition.repeat
      });
    }
  }
}

export function createCharacter(
  scene: Phaser.Scene,
  id: CharacterId,
  x: number,
  y: number
): Phaser.Physics.Arcade.Sprite {
  const sprite = scene.physics.add.sprite(x, y, id, manifest.characters[id].frames.idle);
  sprite.setOrigin(0.5, 1);
  sprite.setDisplaySize(192, 256);
  sprite.play(`${id}-idle`);
  return sprite;
}

export function faceDirection(
  sprite: Phaser.GameObjects.Sprite,
  direction: "left" | "right"
): void {
  sprite.setFlipX(direction === "left");
}
