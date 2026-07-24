export class CollectibleTracker {
  private collected = new Set<string>();

  constructor(readonly total: number) {}

  collect(id: string): boolean {
    if (this.collected.has(id)) return false;
    this.collected.add(id);
    return true;
  }

  get count(): number {
    return this.collected.size;
  }

  reset(): void {
    this.collected.clear();
  }
}
