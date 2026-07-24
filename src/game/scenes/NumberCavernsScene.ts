import Phaser from "phaser";
import {
  CAVERN_CHECKPOINT_X,
  CAVERN_EXIT_X,
  cavePatrolRanges,
  cavernPlatforms,
  CRUMBLE_X,
  crystalPositions,
  movingPlatformDefinitions,
  NUMBER_CAVERNS_HEIGHT,
  NUMBER_CAVERNS_WIDTH,
  NUMBER_GATE_X,
  poolPositions,
  TOTAL_CRYSTALS,
  ventPositions,
} from "../../content/levels/numberCaverns";
import { audioService, eventBus, touchInput } from "../../services/runtime";
import type { CharacterId, QuestionAttempt } from "../../types/game";
import { getCharacter } from "../config/characters";
import { PlayerController } from "../entities/PlayerController";
import { CollectibleTracker } from "../systems/collectibles";
import { CheckpointState, createHealth, takeDamage } from "../systems/health";
import { CrumblingPlatformState, reverseAtBounds } from "../systems/platformBehaviors";

interface SceneData {
  characterId: CharacterId;
}

export class NumberCavernsScene extends Phaser.Scene {
  private characterId: CharacterId = "nova";
  private player!: PlayerController;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<"left" | "right" | "jump", Phaser.Input.Keyboard.Key>;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private movingPlatforms!: Phaser.Physics.Arcade.Group;
  private hazards!: Phaser.Physics.Arcade.Group;
  private crystalGroup!: Phaser.Physics.Arcade.StaticGroup;
  private gate!: Phaser.Physics.Arcade.Image;
  private exit!: Phaser.Physics.Arcade.Image;
  private crumble!: Phaser.Physics.Arcade.Image;
  private crumbleState!: CrumblingPlatformState;
  private crumbleAppliedPhase = "";
  private checkpoint = new CheckpointState();
  private health = createHealth();
  private crystalTracker = new CollectibleTracker(TOTAL_CRYSTALS);
  private gateOpen = false;
  private gateOverlayOpen = false;
  private runComplete = false;
  private gateAttempts: QuestionAttempt[] = [];
  private unsubscribeGate: (() => void) | null = null;

  constructor() {
    super("NumberCavernsScene");
  }

  init(data: SceneData): void {
    this.characterId = data.characterId;
    this.checkpoint = new CheckpointState();
    this.health = createHealth();
    this.crystalTracker = new CollectibleTracker(TOTAL_CRYSTALS);
    this.gateOpen = false;
    this.gateOverlayOpen = false;
    this.runComplete = false;
    this.gateAttempts = [];
    this.crumbleAppliedPhase = "";
  }

  create(): void {
    this.createTextures();
    this.drawCavern();
    this.physics.world.setBounds(0, 0, NUMBER_CAVERNS_WIDTH, NUMBER_CAVERNS_HEIGHT);
    this.cameras.main.setBounds(0, 0, NUMBER_CAVERNS_WIDTH, NUMBER_CAVERNS_HEIGHT);

    this.platforms = this.physics.add.staticGroup();
    for (const definition of cavernPlatforms) {
      const platform = this.platforms
        .create(
          definition.x + definition.width / 2,
          definition.y + definition.height / 2,
          "cave-stone",
        )
        .setDisplaySize(definition.width, definition.height)
        .refreshBody();
      platform.setTint(definition.height > 30 ? 0x59618c : 0x8894c6);
    }

    this.createMovingPlatforms();
    this.createCrumblingPlatform();
    this.createCrystals();
    this.createHazards();
    this.createGateAndExit();
    this.decorateRoute();

    this.player = new PlayerController(this, getCharacter(this.characterId), 180, 710);
    this.physics.add.collider(this.player.sprite, this.platforms);
    this.physics.add.collider(this.player.sprite, this.movingPlatforms);
    this.physics.add.collider(this.player.sprite, this.gate);
    this.physics.add.collider(this.player.sprite, this.crumble, () => {
      const body = this.player.sprite.body as Phaser.Physics.Arcade.Body;
      if (body.velocity.y >= 0) this.crumbleState.trigger(this.time.now);
    });
    this.physics.add.overlap(this.player.sprite, this.crystalGroup, (_player, crystal) => {
      this.collectCrystal(crystal as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.overlap(this.player.sprite, this.hazards, (_player, hazard) => {
      this.damage(hazard as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.overlap(this.player.sprite, this.exit, () => this.finish());
    this.createCheckpoint();

    this.cameras.main.startFollow(this.player.sprite, true, 0.09, 0.09, -140, 90);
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

    for (const platformObject of this.movingPlatforms.getChildren()) {
      const platform = platformObject as Phaser.Physics.Arcade.Image;
      const body = platform.body as Phaser.Physics.Arcade.Body;
      const axis = platform.getData("axis") as "x" | "y";
      const position = axis === "x" ? platform.x : platform.y;
      const velocity = axis === "x" ? body.velocity.x : body.velocity.y;
      const nextVelocity = reverseAtBounds(
        position,
        velocity,
        Number(platform.getData("min")),
        Number(platform.getData("max")),
      );
      if (axis === "x") body.setVelocityX(nextVelocity);
      else body.setVelocityY(nextVelocity);
    }

    this.updateCrumble(time);
    for (const hazard of this.hazards.getChildren()) {
      const image = hazard as Phaser.Physics.Arcade.Image;
      const body = image.body as Phaser.Physics.Arcade.Body;
      if (image.getData("patrol") === true) {
        body.setVelocityX(
          reverseAtBounds(
            image.x,
            body.velocity.x,
            Number(image.getData("min")),
            Number(image.getData("max")),
          ),
        );
      }
    }
    if (this.player.sprite.y > 875) this.damage(undefined, true);
    if (!this.gateOpen && !this.gateOverlayOpen && this.player.sprite.x > NUMBER_GATE_X - 250) {
      this.openNumberGate();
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
      this.player.teleport(NUMBER_GATE_X - 280, 670);
      this.openNumberGate();
    }
  }

  testComplete(): void {
    if (import.meta.env.MODE === "test" && this.gateOpen) this.finish();
  }

  testTeleport(x: number): void {
    if (import.meta.env.MODE === "test") {
      this.player.teleport(x, 650);
      this.cameras.main.centerOn(x, 520);
    }
  }

  private createTextures(): void {
    if (this.textures.exists("cave-stone")) return;
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xffffff).fillRect(0, 0, 64, 64).generateTexture("cave-stone", 64, 64);
    graphics
      .clear()
      .fillStyle(0x58e6ef)
      .fillTriangle(22, 0, 42, 46, 2, 46)
      .lineStyle(3, 0xe9feff)
      .strokeTriangle(22, 0, 42, 46, 2, 46)
      .generateTexture("number-crystal", 44, 48);
    graphics
      .clear()
      .fillStyle(0x323b6d)
      .fillRoundedRect(0, 0, 160, 28, 6)
      .lineStyle(3, 0xaab8ee)
      .strokeRoundedRect(0, 0, 160, 28, 6)
      .generateTexture("moving-stone", 160, 28);
    graphics
      .clear()
      .fillStyle(0x9a744b)
      .fillRoundedRect(0, 0, 150, 26, 5)
      .lineStyle(3, 0xf0c681)
      .strokeRoundedRect(0, 0, 150, 26, 5)
      .generateTexture("crumble-stone", 150, 26);
    graphics
      .clear()
      .fillStyle(0x263e83)
      .fillEllipse(48, 16, 96, 32)
      .lineStyle(3, 0x67d9ff)
      .strokeEllipse(48, 16, 96, 32)
      .generateTexture("cave-pool", 96, 32);
    graphics
      .clear()
      .fillStyle(0xf0d55f)
      .fillCircle(22, 22, 19)
      .lineStyle(3, 0xffffff)
      .strokeCircle(22, 22, 19)
      .generateTexture("glow-bug", 44, 44);
    graphics
      .clear()
      .fillStyle(0xb75a7f)
      .fillTriangle(24, 0, 48, 52, 0, 52)
      .generateTexture("crystal-vent", 48, 52);
    graphics
      .clear()
      .fillStyle(0x79589f)
      .fillRect(0, 0, 64, 220)
      .lineStyle(5, 0xf2c061)
      .strokeRect(0, 0, 64, 220)
      .generateTexture("number-gate", 64, 220);
    graphics
      .clear()
      .fillStyle(0xf8d77a)
      .fillRoundedRect(0, 0, 100, 190, 18)
      .lineStyle(5, 0xffffff)
      .strokeRoundedRect(0, 0, 100, 190, 18)
      .generateTexture("cavern-exit", 100, 190);
    graphics
      .clear()
      .fillStyle(0x66e5d4)
      .fillRect(0, 0, 20, 160)
      .generateTexture("cavern-checkpoint", 20, 160);
    graphics.destroy();
  }

  private drawCavern(): void {
    this.cameras.main.setBackgroundColor("#17183f");
    const far = this.add.graphics().setScrollFactor(0.15);
    far.fillStyle(0x29265f).fillRect(0, 0, 2000, 720);
    far.fillStyle(0x3e397b);
    for (let x = -100; x < 2200; x += 230) {
      far.fillTriangle(x, 720, x + 115, 260 + ((x / 230) % 3) * 55, x + 240, 720);
    }
    const near = this.add.graphics().setScrollFactor(0.35);
    near.fillStyle(0x493f82);
    for (let x = 0; x < 2200; x += 310) {
      near.fillTriangle(x, 0, x + 100, 150, x + 210, 0);
    }
    this.add
      .text(70, 530, "Number Caverns  →", {
        fontFamily: "system-ui",
        fontSize: "34px",
        color: "#1d214a",
        backgroundColor: "#f4d579",
        padding: { x: 16, y: 10 },
      })
      .setScrollFactor(1);
  }

  private createMovingPlatforms(): void {
    this.movingPlatforms = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const definition of movingPlatformDefinitions) {
      const platform = this.movingPlatforms
        .create(definition.x, definition.y, "moving-stone")
        .setDisplaySize(definition.width, definition.height)
        .setImmovable(true)
        .setPushable(false)
        .setData("id", definition.id)
        .setData("axis", definition.axis)
        .setData("min", definition.min)
        .setData("max", definition.max);
      const body = platform.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      if (definition.axis === "x") body.setVelocityX(definition.speed);
      else body.setVelocityY(definition.speed);
    }
  }

  private createCrumblingPlatform(): void {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.crumbleState = new CrumblingPlatformState({
      warningMs: reducedMotion ? 1500 : 1100,
      fallenMs: 1800,
      resetMs: 250,
    });
    this.crumble = this.physics.add
      .image(CRUMBLE_X, 625, "crumble-stone")
      .setImmovable(true)
      .setDisplaySize(150, 26);
    (this.crumble.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
  }

  private updateCrumble(now: number): void {
    const phase = this.crumbleState.update(now);
    if (phase === this.crumbleAppliedPhase) return;
    this.crumbleAppliedPhase = phase;
    if (phase === "stable") {
      this.crumble.enableBody(false, CRUMBLE_X, 625, true, true).setAlpha(1).clearTint();
    } else if (phase === "warning") {
      this.crumble.setTint(0xffc857).setAlpha(1);
      eventBus.emit("toast", { message: "This stone is wobbling—keep moving!" });
    } else if (phase === "fallen") {
      this.crumble.disableBody(false, false).setAlpha(0.18);
    } else {
      this.crumble.setPosition(CRUMBLE_X, 625).setAlpha(0.5).setTint(0x8ad8df);
    }
  }

  private createCrystals(): void {
    this.crystalGroup = this.physics.add.staticGroup();
    crystalPositions.forEach(([x, y], index) => {
      const crystal = this.crystalGroup.create(
        x,
        y,
        "number-crystal",
      ) as Phaser.Physics.Arcade.Image;
      crystal.setData("collectibleId", `crystal-${index + 1}`).setData("number", (index % 9) + 1);
      this.add
        .text(x, y + 2, String((index % 9) + 1), {
          fontFamily: "system-ui",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#17204a",
        })
        .setOrigin(0.5)
        .setData("crystalLabel", crystal);
      this.tweens.add({ targets: crystal, y: y - 8, yoyo: true, repeat: -1, duration: 1050 });
    });
  }

  private createHazards(): void {
    this.hazards = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const x of poolPositions) this.hazards.create(x, 708, "cave-pool").setImmovable(true);
    for (const x of ventPositions) this.hazards.create(x, 680, "crystal-vent").setImmovable(true);
    for (const patrol of cavePatrolRanges) {
      const bug = this.hazards
        .create(patrol.x, 650, "glow-bug")
        .setVelocityX(65)
        .setData("patrol", true)
        .setData("min", patrol.min)
        .setData("max", patrol.max);
      (bug.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
  }

  private createCheckpoint(): void {
    const marker = this.physics.add.staticImage(CAVERN_CHECKPOINT_X, 640, "cavern-checkpoint");
    const zone = this.add.zone(CAVERN_CHECKPOINT_X, 630, 110, 190);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player.sprite, zone, () => {
      if (this.checkpoint.activate("cavern-midpoint", CAVERN_CHECKPOINT_X + 85, 680)) {
        marker.setTint(0xffdc68);
        audioService.play("checkpoint");
        eventBus.emit("toast", {
          message: "Crystal checkpoint reached! This is your safe return.",
        });
        this.emitHud();
      }
    });
  }

  private createGateAndExit(): void {
    this.gate = this.physics.add.staticImage(NUMBER_GATE_X, 600, "number-gate");
    this.gate.setDisplaySize(74, 220).refreshBody();
    this.add.text(NUMBER_GATE_X - 86, 430, "NUMBER\nGATE", {
      align: "center",
      fontFamily: "system-ui",
      fontSize: "23px",
      color: "#20224e",
      backgroundColor: "#f4d579",
      padding: { x: 10, y: 8 },
    });
    this.exit = this.physics.add
      .staticImage(CAVERN_EXIT_X, 615, "cavern-exit")
      .setAlpha(0.42)
      .disableBody();
    this.add.text(CAVERN_EXIT_X - 64, 475, "BRIGHT EXIT", {
      fontFamily: "system-ui",
      fontSize: "18px",
      color: "#fff4bd",
    });
  }

  private decorateRoute(): void {
    const graphics = this.add.graphics();
    graphics.lineStyle(7, 0xa67847);
    for (let x = 2320; x < 2800; x += 65) graphics.lineBetween(x, 650, x, 715);
    graphics.lineBetween(2300, 685, 2820, 685);
    for (let x = 420; x < NUMBER_CAVERNS_WIDTH; x += 720) {
      graphics.fillStyle(0xf4b953).fillCircle(x, 350, 14);
      graphics.lineStyle(4, 0x8d633c).lineBetween(x, 364, x, 405);
    }
    const labels = [
      [710, "Moving stone ahead"],
      [2190, "Bridge →"],
      [3290, "Checkpoint nearby"],
      [4190, "Wobbling stone"],
      [5720, "Number Gate →"],
    ] as const;
    for (const [x, text] of labels) {
      this.add.text(x, 580, text, {
        fontFamily: "system-ui",
        fontSize: "19px",
        color: "#20224e",
        backgroundColor: "#f4d579",
        padding: { x: 9, y: 6 },
      });
    }
  }

  private collectCrystal(crystal: Phaser.Physics.Arcade.Image): void {
    if (!this.crystalTracker.collect(String(crystal.getData("collectibleId")))) return;
    crystal.disableBody(true, true);
    for (const text of this.children.list) {
      if (text.getData("crystalLabel") === crystal)
        (text as Phaser.GameObjects.Text).setVisible(false);
    }
    audioService.play("crystal");
    eventBus.emit("toast", { message: `Number crystal ${crystal.getData("number")} collected!` });
    this.emitHud();
  }

  private damage(hazard?: Phaser.Physics.Arcade.Image, fall = false): void {
    const now = this.time.now;
    const finalHeart = this.health.hearts === 1;
    if (!takeDamage(this.health, now)) return;
    audioService.play("hurt");
    this.player.hurt(now, hazard?.x ?? this.player.sprite.x);
    this.cameras.main.flash(130, 220, 200, 255);
    eventBus.emit("toast", { message: "You’re safe! Try the next step when you’re ready." });
    this.emitHud();
    if (fall || finalHeart) {
      const point = this.checkpoint.get();
      this.crumbleState.reset();
      this.crumbleAppliedPhase = "";
      this.resetMovingPlatforms();
      this.time.delayedCall(180, () => this.player.teleport(point.x, point.y));
    }
  }

  private openNumberGate(): void {
    this.gateOverlayOpen = true;
    this.physics.pause();
    eventBus.emit("gate:open", { characterId: this.characterId, levelId: "number-caverns" });
  }

  private unlockGate(): void {
    if (this.gateOpen) return;
    this.gateOpen = true;
    this.gateOverlayOpen = false;
    this.gate.disableBody(true, true);
    this.exit.enableBody(false, CAVERN_EXIT_X, 615, true, true).setAlpha(1);
    this.physics.resume();
    audioService.play("unlock");
    eventBus.emit("toast", { message: "The Number Gate is opening! The bright exit is ahead." });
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
        levelId: "number-caverns",
        collectibles: this.crystalTracker.count,
        totalCollectibles: TOTAL_CRYSTALS,
        attempts: this.gateAttempts,
      });
    });
  }

  private pauseForMenu(): void {
    this.scene.pause();
    eventBus.emit("pause:open", undefined);
  }

  private resetMovingPlatforms(): void {
    for (const definition of movingPlatformDefinitions) {
      const platform = this.movingPlatforms
        .getChildren()
        .find((item) => item.getData("id") === definition.id) as
        Phaser.Physics.Arcade.Image | undefined;
      if (!platform) continue;
      platform.setPosition(definition.x, definition.y);
      const body = platform.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(
        definition.axis === "x" ? definition.speed : 0,
        definition.axis === "y" ? definition.speed : 0,
      );
    }
  }

  private emitHud(): void {
    eventBus.emit("hud:update", {
      hearts: this.health.hearts,
      collectibles: this.crystalTracker.count,
      totalCollectibles: TOTAL_CRYSTALS,
      collectibleName: "Crystals",
      checkpoint: this.checkpoint.get().id === "cavern-midpoint",
    });
  }
}
