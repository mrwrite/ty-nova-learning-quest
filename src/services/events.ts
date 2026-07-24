import type { CharacterId, QuestionAttempt, RunSummary } from "../types/game";
import type { ImplementedLevelId } from "../types/levels";

export interface GameEvents {
  "hud:update": {
    hearts: number;
    collectibles: number;
    totalCollectibles: number;
    collectibleName: string;
    checkpoint: boolean;
  };
  "gate:open": { characterId: CharacterId; levelId: ImplementedLevelId };
  "gate:complete": { attempts: QuestionAttempt[] };
  "level:complete": RunSummary;
  "pause:open": undefined;
  toast: { message: string };
}

type Listener<T> = (payload: T) => void;

export class EventBus {
  private listeners = new Map<keyof GameEvents, Set<Listener<never>>>();

  on<K extends keyof GameEvents>(event: K, listener: Listener<GameEvents[K]>): () => void {
    const listeners = this.listeners.get(event) ?? new Set();
    listeners.add(listener as Listener<never>);
    this.listeners.set(event, listeners);
    return () => listeners.delete(listener as Listener<never>);
  }

  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void {
    this.listeners.get(event)?.forEach((listener) => listener(payload as never));
  }
}
