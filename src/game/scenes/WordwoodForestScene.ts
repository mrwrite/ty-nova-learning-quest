import Phaser from "phaser";
import {
  bloomPlatformDefinitions,
  fallingAcornDefinitions,
  forestPatrolRanges,
  forestPlatforms,
  LIBRARY_EXIT_X,
  mudPositions,
  swayingBranchDefinitions,
  thornPositions,
  TOTAL_WORD_LEAVES,
  WORD_GATE_X,
  WORDWOOD_CHECKPOINT_X,
  WORDWOOD_HEIGHT,
  WORDWOOD_WIDTH,
  wordLeafPositions,
} from "../../content/levels/wordwoodForest";
import { audioService, eventBus, touchInput } from "../../services/runtime";
import type { CharacterId, QuestionAttempt } from "../../types/game";
import { getCharacter } from "../config/characters";
import { PlayerController } from "../entities/PlayerController";
import { CollectibleTracker } from "../systems/collectibles";
import { CheckpointState, createHealth, takeDamage } from "../systems/health";
import { BloomPlatformState, reverseAtBounds } from "../systems/platformBehaviors";

interface SceneData {
  characterId: CharacterId;
}

interface BloomRuntime {
  image: Phaser.Physics.Arcade.Image;
  state: BloomPlatformState;
  appliedPhase: string;
  dormantY: number;
  readyY: number;
}

export class WordwoodForestScene extends Phaser.Scene {
  private characterId: CharacterId = "nova";
  private player!: PlayerController;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<"left" | "right" | "jump", Phaser.Input.Keyboard.Key>;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private swayingBranches!: Phaser.Physics.Arcade.Group;
  private bloomPlatforms!: Phaser.Physics.Arcade.Group;
  private blooms: BloomRuntime[] = [];
  private hazards!: Phaser.Physics.Arcade.Group;
  private leaves!: Phaser.Physics.Arcade.StaticGroup;
  private gate!: Phaser.Physics.Arcade.Image;
  private exit!: Phaser.Physics.Arcade.Image;
  private checkpoint = new CheckpointState();
  private health = createHealth();
  private leafTracker = new CollectibleTracker(TOTAL_WORD_LEAVES);
  private gateOpen = false;
  private gateOverlayOpen = false;
  private runComplete = false;
  private gateAttempts: QuestionAttempt[] = [];
  private unsubscribeGate: (() => void) | null = null;
  private reducedMotion = false;

  constructor() {
    super("WordwoodForestScene");
  }

  init(data: SceneData): void {
    this.characterId = data.characterId;
    this.checkpoint = new CheckpointState();
    this.health = createHealth();
    this.leafTracker = new CollectibleTracker(TOTAL_WORD_LEAVES);
    this.gateOpen = false;
    this.gateOverlayOpen = false;
    this.runComplete = false;
    this.gateAttempts = [];
    this.blooms = [];
    this.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  create(): void {
    this.createTextures();
    this.drawForest();
    this.physics.world.setBounds(0, 0, WORDWOOD_WIDTH, WORDWOOD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORDWOOD_WIDTH, WORDWOOD_HEIGHT);

    this.platforms = this.physics.add.staticGroup();
    for (const definition of forestPlatforms) {
      const platform = this.platforms
        .create(
          definition.x + definition.width / 2,
          definition.y + definition.height / 2,
          "forest-root",
        )
        .setDisplaySize(definition.width, definition.height)
        .refreshBody();
      platform.setTint(definition.height > 30 ? 0x345f43 : 0x7eae58);
    }

    this.createSwayingBranches();
    this.createBloomPlatforms();
    this.createLeaves();
    this.createHazards();
    this.createGateAndExit();
    this.decorateRoute();

    this.player = new PlayerController(this, getCharacter(this.characterId), 180, 710);
    this.physics.add.collider(this.player.sprite, this.platforms);
    this.physics.add.collider(this.player.sprite, this.swayingBranches);
    this.physics.add.collider(this.player.sprite, this.bloomPlatforms);
    this.physics.add.collider(this.player.sprite, this.gate);
    this.physics.add.overlap(this.player.sprite, this.leaves, (_player, leaf) => {
      this.collectLeaf(leaf as Phaser.Physics.Arcade.Image);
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

    this.updateSwayingBranches();
    this.updateBlooms(time);
    this.updateHazards(time);
    if (this.player.sprite.y > 875) this.damage(undefined, true);
    if (!this.gateOpen && !this.gateOverlayOpen && this.player.sprite.x > WORD_GATE_X - 250) {
      this.openWordGate();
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
      this.player.teleport(WORD_GATE_X - 280, 670);
      this.openWordGate();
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
    if (this.textures.exists("forest-root")) return;
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xffffff).fillRect(0, 0, 64, 64).generateTexture("forest-root", 64, 64);
    graphics
      .clear()
      .fillStyle(0xf5d34f)
      .fillEllipse(32, 24, 54, 34)
      .lineStyle(3, 0xfff4a8)
      .strokeEllipse(32, 24, 54, 34)
      .generateTexture("word-leaf", 64, 48);
    graphics
      .clear()
      .fillStyle(0x79502f)
      .fillRoundedRect(0, 0, 180, 24, 10)
      .lineStyle(4, 0xbfe374)
      .strokeRoundedRect(0, 0, 180, 24, 10)
      .generateTexture("swaying-branch", 180, 24);
    graphics
      .clear()
      .fillStyle(0x73c957)
      .fillEllipse(80, 16, 160, 32)
      .lineStyle(4, 0xffdf6e)
      .strokeEllipse(80, 16, 160, 32)
      .generateTexture("bloom-platform", 160, 32);
    graphics
      .clear()
      .fillStyle(0x6c472b)
      .fillCircle(24, 24, 22)
      .lineStyle(3, 0xc89555)
      .strokeCircle(24, 24, 22)
      .generateTexture("seed-pod", 48, 48);
    graphics
      .clear()
      .fillStyle(0x7a4b34)
      .fillEllipse(48, 16, 96, 32)
      .lineStyle(3, 0xd09b62)
      .strokeEllipse(48, 16, 96, 32)
      .generateTexture("forest-mud", 96, 32);
    graphics
      .clear()
      .fillStyle(0xb74b78)
      .fillTriangle(24, 0, 48, 52, 0, 52)
      .generateTexture("thorn-vine", 48, 52);
    graphics
      .clear()
      .fillStyle(0xb57935)
      .fillCircle(20, 22, 18)
      .fillStyle(0x4b772f)
      .fillRect(17, 0, 6, 10)
      .generateTexture("falling-acorn", 40, 42);
    graphics
      .clear()
      .fillStyle(0x3f7650)
      .fillRect(0, 0, 70, 220)
      .lineStyle(5, 0xffdd73)
      .strokeRect(0, 0, 70, 220)
      .generateTexture("word-gate", 70, 220);
    graphics
      .clear()
      .fillStyle(0xdba95f)
      .fillRoundedRect(0, 0, 112, 200, 42)
      .lineStyle(6, 0xfff0a8)
      .strokeRoundedRect(0, 0, 112, 200, 42)
      .generateTexture("library-exit", 112, 200);
    graphics
      .clear()
      .fillStyle(0xf4ce55)
      .fillRect(0, 0, 22, 160)
      .generateTexture("forest-checkpoint", 22, 160);
    graphics.destroy();
  }

  private drawForest(): void {
    this.cameras.main.setBackgroundColor("#83c59b");
    const background = this.add.graphics().setScrollFactor(0);
    background.fillGradientStyle(0x327b68, 0x327b68, 0xa8d6a2, 0xa8d6a2).fillRect(0, 0, 1280, 720);
    background.fillStyle(0xffe58d, 0.72).fillCircle(1030, 105, 88);
    background.fillStyle(0x245a4f, 0.44);
    for (let x = -80; x < 1380; x += 180) {
      background.fillRect(x, 210, 58, 510);
      background.fillCircle(x + 30, 190, 115);
    }
    const middle = this.add.graphics().setScrollFactor(0.35);
    middle.fillStyle(0x3d8058, 0.55);
    for (let x = 0; x < 1800; x += 240) middle.fillCircle(x, 520, 170);
    this.add
      .text(70, 510, "Wordwood Forest  →", {
        fontFamily: "system-ui",
        fontSize: "34px",
        color: "#173f35",
        backgroundColor: "#ffe287",
        padding: { x: 16, y: 10 },
      })
      .setScrollFactor(1);
  }

  private createSwayingBranches(): void {
    this.swayingBranches = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const definition of swayingBranchDefinitions) {
      const platform = this.swayingBranches
        .create(definition.x, definition.y, "swaying-branch")
        .setDisplaySize(definition.width, definition.height)
        .setImmovable(true)
        .setPushable(false)
        .setData("id", definition.id)
        .setData("min", this.reducedMotion ? definition.x - 45 : definition.min)
        .setData("max", this.reducedMotion ? definition.x + 45 : definition.max);
      (platform.body as Phaser.Physics.Arcade.Body)
        .setAllowGravity(false)
        .setVelocityX(this.reducedMotion ? 30 : definition.speed);
    }
  }

  private createBloomPlatforms(): void {
    this.bloomPlatforms = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const definition of bloomPlatformDefinitions) {
      const image = this.bloomPlatforms
        .create(definition.x, definition.dormantY, "bloom-platform")
        .setDisplaySize(definition.width, definition.height)
        .setImmovable(true)
        .setPushable(false)
        .setAlpha(0.28);
      const body = image.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.enable = false;
      this.blooms.push({
        image,
        state: new BloomPlatformState({
          openingMs: this.reducedMotion ? 1000 : 700,
          readyMs: 6500,
          resettingMs: 700,
        }),
        appliedPhase: "dormant",
        dormantY: definition.dormantY,
        readyY: definition.readyY,
      });
    }
  }

  private updateSwayingBranches(): void {
    for (const object of this.swayingBranches.getChildren()) {
      const branch = object as Phaser.Physics.Arcade.Image;
      const body = branch.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(
        reverseAtBounds(
          branch.x,
          body.velocity.x,
          Number(branch.getData("min")),
          Number(branch.getData("max")),
        ),
      );
    }
  }

  private updateBlooms(now: number): void {
    for (const bloom of this.blooms) {
      if (Math.abs(this.player.sprite.x - bloom.image.x) < 260) bloom.state.trigger(now);
      const phase = bloom.state.update(now);
      if (phase === bloom.appliedPhase) continue;
      bloom.appliedPhase = phase;
      const body = bloom.image.body as Phaser.Physics.Arcade.Body;
      if (phase === "opening") {
        body.enable = true;
        bloom.image.setVisible(true).setAlpha(0.58);
        this.tweens.add({
          targets: bloom.image,
          y: bloom.readyY,
          duration: this.reducedMotion ? 1000 : 700,
        });
        eventBus.emit("toast", { message: "The bloom is opening into a safe platform!" });
      } else if (phase === "ready") {
        bloom.image.setPosition(bloom.image.x, bloom.readyY).setAlpha(1);
        body.updateFromGameObject();
      } else if (phase === "resetting") {
        bloom.image.setAlpha(0.55);
        this.tweens.add({ targets: bloom.image, y: bloom.dormantY, duration: 650 });
      } else {
        bloom.image.setPosition(bloom.image.x, bloom.dormantY).setAlpha(0.28);
        body.updateFromGameObject();
        body.enable = false;
      }
    }
  }

  private createLeaves(): void {
    this.leaves = this.physics.add.staticGroup();
    wordLeafPositions.forEach(([x, y, word], index) => {
      const leaf = this.leaves.create(x, y, "word-leaf") as Phaser.Physics.Arcade.Image;
      leaf.setData("collectibleId", `word-leaf-${index + 1}`).setData("word", word);
      this.add
        .text(x, y, word, {
          fontFamily: "system-ui",
          fontSize: word.length > 1 ? "12px" : "19px",
          fontStyle: "bold",
          color: "#24442f",
        })
        .setOrigin(0.5)
        .setData("leafLabel", leaf);
      if (!this.reducedMotion)
        this.tweens.add({ targets: leaf, y: y - 7, yoyo: true, repeat: -1, duration: 1200 });
    });
  }

  private createHazards(): void {
    this.hazards = this.physics.add.group({ allowGravity: false, immovable: true });
    for (const x of mudPositions) this.hazards.create(x, 704, "forest-mud").setImmovable(true);
    for (const x of thornPositions) this.hazards.create(x, 680, "thorn-vine").setImmovable(true);
    for (const patrol of forestPatrolRanges) {
      const pod = this.hazards
        .create(patrol.x, 668, "seed-pod")
        .setVelocityX(55)
        .setData("patrol", true)
        .setData("min", patrol.min)
        .setData("max", patrol.max);
      (pod.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
    for (const definition of fallingAcornDefinitions) {
      const acorn = this.hazards
        .create(definition.x, definition.warningY, "falling-acorn")
        .setData("falling", true)
        .setData("warningY", definition.warningY)
        .setData("landingY", definition.landingY)
        .setData("nextDrop", 0);
      (acorn.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    }
  }

  private updateHazards(now: number): void {
    for (const object of this.hazards.getChildren()) {
      const hazard = object as Phaser.Physics.Arcade.Image;
      const body = hazard.body as Phaser.Physics.Arcade.Body;
      if (hazard.getData("patrol") === true) {
        body.setVelocityX(
          reverseAtBounds(
            hazard.x,
            body.velocity.x,
            Number(hazard.getData("min")),
            Number(hazard.getData("max")),
          ),
        );
      }
      if (hazard.getData("falling") === true) {
        const nextDrop = Number(hazard.getData("nextDrop"));
        if (now >= nextDrop && body.velocity.y === 0) {
          hazard.setTint(0xffdd66).setAlpha(1);
          body.setVelocityY(this.reducedMotion ? 90 : 125);
        }
        if (hazard.y >= Number(hazard.getData("landingY"))) {
          body.setVelocityY(0);
          hazard
            .setPosition(hazard.x, Number(hazard.getData("warningY")))
            .setAlpha(0.48)
            .clearTint()
            .setData("nextDrop", now + 1700);
          body.updateFromGameObject();
        }
      }
    }
  }

  private createCheckpoint(): void {
    const marker = this.physics.add.staticImage(WORDWOOD_CHECKPOINT_X, 640, "forest-checkpoint");
    const zone = this.add.zone(WORDWOOD_CHECKPOINT_X, 630, 110, 190);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player.sprite, zone, () => {
      if (this.checkpoint.activate("wordwood-midpoint", WORDWOOD_CHECKPOINT_X + 90, 680)) {
        marker.setTint(0xfff09a);
        audioService.play("checkpoint");
        eventBus.emit("toast", {
          message: "Wordwood checkpoint reached! This is your safe return.",
        });
        this.emitHud();
      }
    });
  }

  private createGateAndExit(): void {
    this.gate = this.physics.add.staticImage(WORD_GATE_X, 600, "word-gate");
    this.gate.setDisplaySize(76, 220).refreshBody();
    this.add.text(WORD_GATE_X - 70, 430, "WORD\nGATE", {
      align: "center",
      fontFamily: "system-ui",
      fontSize: "23px",
      color: "#173f35",
      backgroundColor: "#ffe287",
      padding: { x: 10, y: 8 },
    });
    this.exit = this.physics.add
      .staticImage(LIBRARY_EXIT_X, 610, "library-exit")
      .setAlpha(0.42)
      .disableBody();
    this.add.text(LIBRARY_EXIT_X - 93, 470, "LIBRARY-TREE EXIT", {
      fontFamily: "system-ui",
      fontSize: "18px",
      color: "#fff2a8",
      backgroundColor: "#285443",
      padding: { x: 8, y: 5 },
    });
  }

  private decorateRoute(): void {
    const graphics = this.add.graphics();
    graphics.lineStyle(7, 0x8b633c);
    for (let x = 2430; x < 2940; x += 65) graphics.lineBetween(x, 650, x, 715);
    graphics.lineBetween(2410, 685, 2950, 685);
    graphics.fillStyle(0x70472f, 0.9).fillRoundedRect(3160, 330, 560, 390, 120);
    graphics.fillStyle(0x9bc982, 0.9).fillRoundedRect(3260, 500, 360, 220, 90);
    this.add.text(3290, 555, "HOLLOW TREE\nPASSAGE", {
      align: "center",
      fontFamily: "system-ui",
      fontSize: "22px",
      color: "#183c30",
    });
    const labels = [
      [680, 575, "Swaying branch ahead"],
      [1680, 575, "Approach the bloom"],
      [2240, 575, "Wooden bridge →"],
      [3390, 575, "Checkpoint nearby"],
      [4430, 430, "Branch and bloom path"],
      [5900, 575, "Word Gate →"],
    ] as const;
    for (const [x, y, text] of labels) {
      this.add.text(x, y, text, {
        fontFamily: "system-ui",
        fontSize: "19px",
        color: "#173f35",
        backgroundColor: "#ffe287",
        padding: { x: 9, y: 6 },
      });
    }
  }

  private collectLeaf(leaf: Phaser.Physics.Arcade.Image): void {
    if (!this.leafTracker.collect(String(leaf.getData("collectibleId")))) return;
    leaf.disableBody(true, true);
    for (const child of this.children.list) {
      if (child.getData("leafLabel") === leaf) (child as Phaser.GameObjects.Text).setVisible(false);
    }
    audioService.play("leaf");
    eventBus.emit("toast", { message: `Word Leaf “${leaf.getData("word")}” collected!` });
    this.emitHud();
  }

  private damage(hazard?: Phaser.Physics.Arcade.Image, fall = false): void {
    const now = this.time.now;
    const finalHeart = this.health.hearts === 1;
    if (!takeDamage(this.health, now)) return;
    audioService.play("hurt");
    this.player.hurt(now, hazard?.x ?? this.player.sprite.x);
    this.cameras.main.flash(130, 226, 235, 190);
    eventBus.emit("toast", { message: "You’re safe! Take a breath and try the next step." });
    this.emitHud();
    if (fall || finalHeart) {
      const point = this.checkpoint.get();
      this.resetForestMechanics();
      this.time.delayedCall(180, () => this.player.teleport(point.x, point.y));
    }
  }

  private resetForestMechanics(): void {
    for (const [index, definition] of swayingBranchDefinitions.entries()) {
      const branch = this.swayingBranches.getChildren()[index] as Phaser.Physics.Arcade.Image;
      branch.setPosition(definition.x, definition.y);
      (branch.body as Phaser.Physics.Arcade.Body).setVelocityX(
        this.reducedMotion ? 30 : definition.speed,
      );
    }
    for (const bloom of this.blooms) {
      this.tweens.killTweensOf(bloom.image);
      bloom.state.reset();
      bloom.appliedPhase = "dormant";
      bloom.image.setPosition(bloom.image.x, bloom.dormantY).setAlpha(0.28);
      const body = bloom.image.body as Phaser.Physics.Arcade.Body;
      body.updateFromGameObject();
      body.enable = false;
    }
  }

  private openWordGate(): void {
    this.gateOverlayOpen = true;
    this.physics.pause();
    eventBus.emit("gate:open", { characterId: this.characterId, levelId: "wordwood-forest" });
  }

  private unlockGate(): void {
    if (this.gateOpen) return;
    this.gateOpen = true;
    this.gateOverlayOpen = false;
    this.gate.disableBody(true, true);
    this.exit.enableBody(false, LIBRARY_EXIT_X, 610, true, true).setAlpha(1);
    this.physics.resume();
    audioService.play("unlock");
    eventBus.emit("toast", { message: "The Word Gate is opening! The library-tree is ahead." });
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
        levelId: "wordwood-forest",
        collectibles: this.leafTracker.count,
        totalCollectibles: TOTAL_WORD_LEAVES,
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
      collectibles: this.leafTracker.count,
      totalCollectibles: TOTAL_WORD_LEAVES,
      collectibleName: "Word Leaves",
      checkpoint: this.checkpoint.get().id === "wordwood-midpoint",
    });
  }
}
