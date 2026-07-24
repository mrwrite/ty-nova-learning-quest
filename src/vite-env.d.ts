/// <reference types="vite/client" />

import type { CharacterId } from "./types/game";
import type { ImplementedLevelId } from "./types/levels";

declare global {
  interface Window {
    __TY_NOVA_TEST__?: {
      start(characterId: CharacterId, levelId?: ImplementedLevelId): void;
      reachGate(): void;
      completeLevel(): void;
      teleport(x: number): void;
      unlockNumberCaverns(): void;
      unlockAllLevels(): void;
      reset(): void;
    };
  }
}

export {};
