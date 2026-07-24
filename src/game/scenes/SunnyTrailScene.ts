import Phaser from "phaser";
import {
  CHECKPOINT_X,
  EXIT_X,
  GATE_X,
  logPositions,
  patrolRanges,
  platforms,
  puddlePositions,
  starPositions,
  SUNNY_TRAIL_HEIGHT,
  SUNNY_TRAIL_WIDTH,
  TOTAL_STARS,
} from "../../content/levels/sunnyTrail";
import { audioService, eventBus, touchInput } from "../../services/runtime";
import type { CharacterId, QuestionAttempt } from "../../types/game";
import { getCharacter } from "../config/characters";
import { PlayerController } from "../entities/PlayerController";
import { CheckpointState, createHealth, takeDamage } from "../systems/health";

interface SceneData {
  characterId: CharacterId;
}

export class SunnyTrailScene extends Phaser.Scene {
  private characterId: CharacterId = "nova";
  private player!: PlayerController;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<"left" | "right" | "jump", Phaser.Input.Keyboard.Key>;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private hazards!: Phaser.Physics.Arcade.Group;
  private gate!: Phaser.Physics.Arcade.Image;
  private exit!: Phaser.Physics.Arcade.Image;
  private checkpoint = new CheckpointState();
  private health = createHealth();
  private stars = 0;
  private gateOpen = false;
  private gateOverlayOpen = false;
  private runComplete = false;
  private gateAttempts: QuestionAttempt[] = [];
  private unsubscribeGate: (() => void) | null = null;
  private starGroup!: Phaser.Physics.Arcade.StaticGroup;

  constructor() {
    super("SunnyTrailScene");
  }

  init(data: SceneData): void {
    this.characterId = data.characterId;
    this.checkpoint = new CheckpointState();
    this.health = createHealth();
    this.stars = 0;
    this.gateOpen = false;
    this.gateOverlayOpen = false;
    this.runComplete = false;
    this.gateAttempts = [];
  }

  create(): void {
    this.createTextures();
    this.drawBackground();
    this.physics.world.setBounds(0, 0, SUNNY_TRAIL_WIDTH, SUNNY_TRAIL_HEIGHT);
    this.cameras.main.setBounds(0, 0, SUNNY_TRAIL_WIDTH, SUNNY_TRAIL_HEIGHT);

    this.platforms = this.physics.add.staticGroup();
    for (const definition of platforms) {
      const platform = this.platforms
        .create(definition.x + definition.width / 2, definition.y + definition.height / 2, "ground")
        .setDisplaySize(definition.width, definition.height)
        .refreshBody();
      platform.setTint(definition.height > 30 ? 0x63a842 : 0x8bc34a);
    }

    this.decorateTrail();
    this.createStars();
    this.createHazards();
    this.createGateAndExit();

    this.player = new PlayerController(this, getCharacter(this.characterId), 180, 690);
    this.physics.add.collider(this.player.sprite, this.platforms);
    this.physics.add.collider(this.player.sprite, this.gate);
    this.physics.add.overlap(this.player.sprite, this.starGroup, (_player, star) => {
      this.collectStar(star as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.overlap(this.player.sprite, this.hazards, (_player, hazard) => {
      this.damage(hazard as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.overlap(this.player.sprite, this.exit, () => this.finish());
    this.createCheckpoint();

    this.cameras.main.startFollow(this.player.sprite, true, 0.09, 0.09, -140, 80);
    this.cameras.main.setZoom(1);
    this.input.keyboard?.removeAllKeys(true);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.W,
    }) as typeof this.keys;
    this.input.keyboard!.on("keydown-ESC", () => this.pauseForMenu());

    this.unsubscribeGate = eventBus.on("gate:complete", ({ attempts }) => {
      this.gateAttempts = attempts;
      this.unlockGate();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribeGate?.();
      this.unsubscribeGate = null;
      touchInput.reset();
    });
    this.emitHud();
  }

  override update(time: number): void {
    if (!this.player || this.runComplete || this.scene.isPaused()) return;
    const jumpDown = this.cursors.space.isDown || this.cursors.up.isDown || this.keys.jump.isDown;
    const jumpReleased =
      Phaser.Input.Keyboard.JustUp(this.cursors.space) ||
      Phaser.Input.Keyboard.JustUp(this.cursors.up) ||
      Phaser.Input.Keyboard.JustUp(this.keys.jump) ||
      touchInput.consumeRelease();
    this.player.update(
      {
        left: this.cursors.left.isDown || this.keys.left.isDown || touchInput.left,
        right: this.cursors.right.isDown || this.keys.right.isDown || touchInput.right,
        jump: jumpDown || touchInput.jump,
        jumpReleased,
      },
      time,
    );

    for (const hazard of this.hazards.getChildren()) {
      const body = (hazard as Phaser.Physics.Arcade.Image).body as Phaser.Physics.Arcade.Body;
      if (body.velocity.x !== 0) {
        const min = Number((hazard as Phaser.GameObjects.GameObject).getData("min"));
        const max = Number((hazard as Phaser.GameObjects.GameObject).getData("max"));
        if (body.x <= min) body.setVelocityX(75);
        if (body.x >= max) body.setVelocityX(-75);
      }
    }

    if (this.player.sprite.y > 835) this.damage(undefined, true);
    if (!this.gateOpen && !this.gateOverlayOpen && this.player.sprite.x > GATE_X - 250) {
      this.openLearningGate();
    }
  }

  resumeFromMenu(): void {
    this.scene.resume();
  }

  restartRun(): void {
    this.scene.restart({ characterId: this.characterId });
  }

  testReachGate(): void {
    if (import.meta.env.MODE === "test" && !this.gateOverlayOpen) {
      this.player.teleport(GATE_X - 280, 650);
      this.openLearningGate();
    }
  }

  testComplete(): void {
    if (import.meta.env.MODE === "test" && this.gateOpen) this.finish();
  }

  testTeleport(x: number): void {
    if (import.meta.env.MODE === "test") this.player.teleport(x, 650);
  }

  private createTextures(): void {
    if (this.textures.exists("ground")) return;
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xffffff).fillRect(0, 0, 64, 64).generateTexture("ground", 64, 64);
    graphics.clear().fillStyle(0xffd34e).fillCircle(18, 18, 16).generateTexture("star", 36, 36);
    graphics
      .clear()
      .fillStyle(0x7b4b2a)
      .fillRoundedRect(0, 0, 82, 42, 16)
      .generateTexture("log", 82, 42);
    graphics
      .clear()
      .fillStyle(0x4cb7d8)
      .fillEllipse(45, 15, 90, 30)
      .generateTexture("puddle", 90, 30);
    graphics.clear().fillStyle(0xe76f51).fillCircle(22, 22, 22).generateTexture("critter", 44, 44);
    graphics.clear().fillStyle(0x8b5e3c).fillRect(0, 0, 58, 210).generateTexture("gate", 58, 210);
    graphics
      .clear()
      .fillStyle(0xf6c945)
      .fillRoundedRect(0, 0, 90, 180, 14)
      .generateTexture("exit", 90, 180);
    graphics
      .clear()
      .fillStyle(0x25a45b)
      .fillRect(0, 0, 18, 150)
      .generateTexture("checkpoint", 18, 150);
    graphics.destroy();
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor("#82d8f5");
    const graphics = this.add.graphics().setScrollFactor(0.18);
    graphics.fillStyle(0xffef9f).fillCircle(870, 120, 68);
    graphics.fillStyle(0xb5df82);
    for (let x = -200; x < 2100; x += 340) graphics.fillCircle(x, 690, 280);
    graphics.fillStyle(0x8ccf69);
    for (let x = -100; x < 2200; x += 280) graphics.fillCircle(x, 760, 230);
    this.add
      .text(85, 520, "Sunny Trail  →", {
        fontFamily: "system-ui",
        fontSize: "34px",
        color: "#23492b",
        backgroundColor: "#fff5c7",
        padding: { x: 16, y: 10 },
      })
      .setScrollFactor(1);
  }

  private decorateTrail(): void {
    const labels = [
      [860, "Jump the gap!"],
      [3010, "Checkpoint ahead"],
      [4740, "Learning Gate →"],
    ] as const;
    for (const [x, text] of labels) {
      this.add.text(x, 615, text, {
        fontFamily: "system-ui",
        fontSize: "20px",
        color: "#173b2b",
        backgroundColor: "#fff8cf",
        padding: { x: 10, y: 7 },
      });
    }
  }

  private createStars(): void {
    this.starGroup = this.physics.add.staticGroup();
    for (const [x, y] of starPositions) {
      const star = this.starGroup.create(x, y, "star") as Phaser.Physics.Arcade.Image;
      star.setCircle(16).setData("collected", false);
      this.tweens.add({ targets: star, y: y - 10, yoyo: true, repeat: -1, duration: 900 });
    }
  }

  private createHazards(): void {
    this.hazards = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const x of logPositions) this.hazards.create(x, 678, "log").setImmovable(true);
    for (const x of puddlePositions) this.hazards.create(x, 690, "puddle").setImmovable(true);
    for (const patrol of patrolRanges) {
      const critter = this.hazards
        .create(patrol.x, 650, "critter")
        .setVelocityX(75)
        .setData("min", patrol.min)
        .setData("max", patrol.max);
      (critter.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
  }

  private createCheckpoint(): void {
    const marker = this.physics.add.staticImage(CHECKPOINT_X, 625, "checkpoint");
    this.physics.add.overlap(this.player?.sprite, marker);
    const zone = this.add.zone(CHECKPOINT_X, 610, 100, 180);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player.sprite, zone, () => {
      if (this.checkpoint.activate("midpoint", CHECKPOINT_X + 80, 650)) {
        marker.setTint(0xffdf4f);
        audioService.play("checkpoint");
        eventBus.emit("toast", { message: "Checkpoint reached! You’ll return here safely." });
        this.emitHud();
      }
    });
  }

  private createGateAndExit(): void {
    this.gate = this.physics.add.staticImage(GATE_X, 595, "gate");
    this.gate.setDisplaySize(70, 210).refreshBody();
    this.add.text(GATE_X - 85, 430, "Learning\nGate", {
      align: "center",
      fontFamily: "system-ui",
      fontSize: "24px",
      color: "#173b2b",
      backgroundColor: "#fff8cf",
      padding: { x: 10, y: 8 },
    });
    this.exit = this.physics.add.staticImage(EXIT_X, 610, "exit").setAlpha(0.45).disableBody();
    this.add.text(EXIT_X - 52, 475, "FINISH", {
      fontFamily: "system-ui",
      fontSize: "19px",
      color: "#173b2b",
    });
  }

  private collectStar(star: Phaser.Physics.Arcade.Image): void {
    if (star.getData("collected")) return;
    star.setData("collected", true).disableBody(true, true);
    this.stars += 1;
    audioService.play("star");
    eventBus.emit("toast", { message: "Star collected!" });
    this.emitHud();
  }

  private damage(hazard?: Phaser.Physics.Arcade.Image, fall = false): void {
    const now = this.time.now;
    const finalHeart = this.health.hearts === 1;
    if (!takeDamage(this.health, now)) return;
    audioService.play("hurt");
    this.player.hurt(now, hazard?.x ?? this.player.sprite.x);
    this.cameras.main.flash(130, 255, 230, 180);
    eventBus.emit("toast", { message: "You’re okay! Back to a safe spot." });
    this.emitHud();
    if (fall || finalHeart) {
      const point = this.checkpoint.get();
      this.time.delayedCall(180, () => this.player.teleport(point.x, point.y));
    }
  }

  private openLearningGate(): void {
    this.gateOverlayOpen = true;
    this.physics.pause();
    eventBus.emit("gate:open", { characterId: this.characterId, levelId: "sunny-trail" });
  }

  private unlockGate(): void {
    if (this.gateOpen) return;
    this.gateOpen = true;
    this.gateOverlayOpen = false;
    this.gate.disableBody(true, true);
    this.exit.enableBody(false, EXIT_X, 610, true, true).setAlpha(1);
    this.physics.resume();
    audioService.play("unlock");
    eventBus.emit("toast", { message: "You unlocked the gate! The finish is ahead." });
  }

  private finish(): void {
    if (!this.gateOpen || this.runComplete) return;
    this.runComplete = true;
    this.physics.pause();
    this.player.celebrate();
    audioService.play("finish");
    this.time.delayedCall(750, () => {
      eventBus.emit("level:complete", {
        characterId: this.characterId,
        levelId: "sunny-trail",
        collectibles: this.stars,
        totalCollectibles: TOTAL_STARS,
        attempts: this.gateAttempts,
      });
    });
  }

  private pauseForMenu(): void {
    this.scene.pause();
    eventBus.emit("pause:open", undefined);
  }

  private emitHud(): void {
    eventBus.emit("hud:update", {
      hearts: this.health.hearts,
      collectibles: this.stars,
      totalCollectibles: TOTAL_STARS,
      collectibleName: "Stars",
      checkpoint: this.checkpoint.get().id === "midpoint",
    });
  }
}
