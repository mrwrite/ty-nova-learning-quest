import type Phaser from "phaser";
import type { CharacterConfig } from "../../types/game";
import type { InputSnapshot } from "../systems/input";

export class PlayerController {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private lastGroundedAt = 0;
  private jumpPressedAt = -Infinity;
  private wasJumpDown = false;
  private airJumpsUsed = 0;
  private hasJumpedSinceGround = false;
  private hurtUntil = 0;
  private celebrating = false;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly config: CharacterConfig,
    x: number,
    y: number,
  ) {
    this.sprite = scene.physics.add.sprite(x, y, config.spriteKey, 0);
    this.sprite
      .setOrigin(0.5, 1)
      .setDisplaySize(config.display.width, config.display.height)
      .setCollideWorldBounds(true)
      .setDragX(config.drag)
      .setMaxVelocity(config.movementSpeed, 900);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(config.body.width, config.body.height);
    body.setOffset(config.body.offsetX, config.body.offsetY);
    this.sprite.play(config.animations.idle);
  }

  update(input: InputSnapshot, now: number): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    if (this.celebrating) {
      this.sprite.setAccelerationX(0).setVelocityX(0);
      this.play("celebrate");
      return;
    }
    const grounded = (body.blocked.down || body.touching.down) && body.velocity.y >= 0;
    if (grounded) {
      this.lastGroundedAt = now;
      this.airJumpsUsed = 0;
      this.hasJumpedSinceGround = false;
    }
    const jumpJustPressed = input.jump && !this.wasJumpDown;
    if (jumpJustPressed) this.jumpPressedAt = now;
    this.wasJumpDown = input.jump;

    if (input.left === input.right) this.sprite.setAccelerationX(0);
    else if (input.left) {
      this.sprite.setAccelerationX(-this.config.acceleration).setFlipX(true);
    } else {
      this.sprite.setAccelerationX(this.config.acceleration).setFlipX(false);
    }

    const canCoyoteJump =
      !this.hasJumpedSinceGround && now - this.lastGroundedAt <= this.config.coyoteTimeMs;
    const bufferedJump = now - this.jumpPressedAt <= this.config.jumpBufferMs;
    if (canCoyoteJump && bufferedJump) {
      this.sprite.setVelocityY(this.config.jumpVelocity);
      this.hasJumpedSinceGround = true;
      this.jumpPressedAt = -Infinity;
    } else if (jumpJustPressed && !grounded && this.airJumpsUsed < this.config.maxAirJumps) {
      this.sprite.setVelocityY(this.config.jumpVelocity);
      this.airJumpsUsed += 1;
      this.hasJumpedSinceGround = true;
      this.jumpPressedAt = -Infinity;
    }
    if (input.jumpReleased && body.velocity.y < -170)
      this.sprite.setVelocityY(body.velocity.y * 0.55);

    if (now < this.hurtUntil) this.play("hurt");
    else if (!grounded && body.velocity.y < -20) this.play("jumpRise");
    else if (!grounded && body.velocity.y >= -20) this.play("fall");
    else if (Math.abs(body.velocity.x) > 22) this.play("run");
    else this.play("idle");
  }

  hurt(now: number, fromX: number): void {
    this.hurtUntil = now + 500;
    const direction = this.sprite.x < fromX ? -1 : 1;
    this.sprite.setVelocity(direction * 230, -260);
    this.play("hurt");
  }

  teleport(x: number, y: number): void {
    this.sprite.setPosition(x, y).setVelocity(0, 0);
  }

  celebrate(): void {
    this.celebrating = true;
    this.play("celebrate");
  }

  private play(state: keyof CharacterConfig["animations"]): void {
    const key = this.config.animations[state];
    if (this.sprite.anims.currentAnim?.key !== key) this.sprite.play(key, true);
  }
}
