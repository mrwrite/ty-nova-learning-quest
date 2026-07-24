import Phaser from "phaser";
import { characters } from "../config/characters";

export class DiagnosticScene extends Phaser.Scene {
  constructor() {
    super("DiagnosticScene");
  }

  create(): void {
    if (!import.meta.env.DEV) {
      this.scene.stop();
      return;
    }
    this.cameras.main.setBackgroundColor("#daf3ff");
    this.add.text(24, 20, "Development diagnostic · frames 0–7 · click a character to flip", {
      color: "#18324a",
      fontFamily: "system-ui",
      fontSize: "20px",
    });
    (["nova", "ty"] as const).forEach((id, row) => {
      const config = characters[id];
      const groundY = 335 + row * 280;
      this.add.text(24, 115 + row * 280, config.displayName, {
        color: "#18324a",
        fontFamily: "system-ui",
        fontSize: "28px",
      });
      for (let frame = 0; frame < 8; frame += 1) {
        const x = 120 + frame * 130;
        const renderedWidth = config.display.width * 0.72;
        const renderedHeight = config.display.height * 0.72;
        const sourceScale = renderedHeight / 512;
        const bodyBottom = (config.body.offsetY + config.body.height) * sourceScale;
        const y = groundY + renderedHeight - bodyBottom;
        const spriteTop = y - renderedHeight;
        const spriteLeft = x - renderedWidth / 2;
        const bodyX = spriteLeft + config.body.offsetX * sourceScale;
        const bodyY = spriteTop + config.body.offsetY * sourceScale;
        const sprite = this.add
          .sprite(x, y, id, frame)
          .setOrigin(0.5, 1)
          .setDisplaySize(renderedWidth, renderedHeight)
          .setInteractive()
          .on("pointerdown", () => sprite.toggleFlipX());
        this.add
          .rectangle(
            bodyX + (config.body.width * sourceScale) / 2,
            bodyY + (config.body.height * sourceScale) / 2,
            config.body.width * sourceScale,
            config.body.height * sourceScale,
          )
          .setStrokeStyle(2, 0xe64a4a);
        this.add.text(x - 8, y + 8, String(frame), { color: "#18324a", fontSize: "15px" });
      }
      this.add.line(0, 0, 20, groundY, 1120, groundY, 0x2f7d32).setOrigin(0);
    });
  }
}
