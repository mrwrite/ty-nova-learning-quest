import type { CharacterConfig, CharacterId } from "../../types/game";

const animationKeys = (id: CharacterId): CharacterConfig["animations"] => ({
  idle: `${id}-idle`,
  run: `${id}-run`,
  jumpRise: `${id}-jumpRise`,
  fall: `${id}-fall`,
  hurt: `${id}-hurt`,
  celebrate: `${id}-celebrate`,
});

export const characters: Record<CharacterId, CharacterConfig> = {
  nova: {
    id: "nova",
    displayName: "Nova",
    age: 6,
    grade: 1,
    spriteKey: "nova",
    questionBankId: "nova",
    movementSpeed: 235,
    acceleration: 1050,
    drag: 1250,
    jumpVelocity: -535,
    maxAirJumps: 1,
    coyoteTimeMs: 180,
    jumpBufferMs: 180,
    body: { width: 92, height: 180, offsetX: 146, offsetY: 267 },
    display: { width: 144, height: 192 },
    animations: animationKeys("nova"),
  },
  ty: {
    id: "ty",
    displayName: "Ty",
    age: 10,
    grade: 5,
    spriteKey: "ty",
    questionBankId: "ty",
    movementSpeed: 255,
    acceleration: 1150,
    drag: 1300,
    jumpVelocity: -545,
    maxAirJumps: 1,
    coyoteTimeMs: 130,
    jumpBufferMs: 130,
    body: { width: 88, height: 184, offsetX: 148, offsetY: 266 },
    display: { width: 144, height: 192 },
    animations: animationKeys("ty"),
  },
};

export function getCharacter(id: CharacterId): CharacterConfig {
  return characters[id];
}
