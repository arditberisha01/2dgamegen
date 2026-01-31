import Phaser from "phaser";
import { OakWoodsScene } from "./scene";

export function createOakWoodsGame(parent: HTMLElement) {
  const config: Phaser.Types.Core.GameConfig = {
    // Prefer Canvas + setTimeout-based stepping for deterministic headless testing.
    type: Phaser.CANVAS,
    parent,
    width: 960,
    height: 540,
    backgroundColor: "#0d0f16",
    pixelArt: true,
    // Playwright/headless runs often look like “blurred” tabs; don’t pause the loop.
    pauseOnBlur: false,
    fps: {
      target: 60,
      forceSetTimeOut: true
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 1200 },
        debug: false
      }
    },
    scene: [OakWoodsScene]
  };

  const game = new Phaser.Game(config);

  // Let Playwright assert that the app is alive (in addition to canvas).
  queueMicrotask(() => {
    const ready = document.querySelector('[data-testid="ready"]') as HTMLElement | null;
    if (ready) ready.style.opacity = "1";
  });

  return game;
}

