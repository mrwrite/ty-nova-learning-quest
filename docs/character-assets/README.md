# Ty & Nova Codex Character Assets

This package converts the approved character-design sheet into assets that Codex can place directly into a browser game.

## Included files

- `character-reference-sheet.png` — the approved visual reference.
- `ty-spritesheet.png` — transparent 4×2 Ty sprite sheet.
- `nova-spritesheet.png` — transparent 4×2 Nova sprite sheet.
- `frames/ty/*.png` and `frames/nova/*.png` — the same artwork split into individual transparent frames.
- `manifest.json` — machine-readable dimensions, frame indexes, and animation timing.
- `phaser-example.ts` — Phaser 3 loading and animation setup.

## Sprite-sheet layout

Both sheets are 1536×1024 pixels. Each frame is 384×512 pixels.

| Index | Row/column | Meaning |
|---:|---|---|
| 0 | 1 / 1 | Idle |
| 1 | 1 / 2 | Run contact |
| 2 | 1 / 3 | Run passing |
| 3 | 1 / 4 | Run airborne |
| 4 | 2 / 1 | Jump rising |
| 5 | 2 / 2 | Falling |
| 6 | 2 / 3 | Hurt/recoil |
| 7 | 2 / 4 | Celebration |

All movement frames face right. Flip the sprite horizontally in the game when the character moves left.

## Phaser 3 usage

Copy this folder into the game's public asset directory, or adjust the paths during loading:

```ts
this.load.spritesheet("ty", "/assets/characters/ty-spritesheet.png", {
  frameWidth: 384,
  frameHeight: 512
});

this.load.spritesheet("nova", "/assets/characters/nova-spritesheet.png", {
  frameWidth: 384,
  frameHeight: 512
});
```

Create the running animation with frames `[1, 2, 3, 2]` at approximately 10 frames per second. Use single frames for idle, jumping, falling, hurt, and celebration.

## Implementation notes

- Preserve each sprite's aspect ratio.
- Use the bottom center as the sprite origin: `setOrigin(0.5, 1)`.
- Use a smaller Arcade Physics body than the full 384×512 cell and tune it against the character's torso and legs.
- Keep the original PNG files; do not convert them to JPEG because transparency is required.
- The generated artwork is suitable for an MVP. A later production pass can add more in-between frames for smoother animation.
