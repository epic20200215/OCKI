/**
 * Lightweight async mutex for sequences that touch both Zustand persist (AsyncStorage)
 * and SQLite — avoids overlapping writes from rapid taps (product note: not a full 2PC).
 */
export class CrossStoreMutex {
  private chain: Promise<void> = Promise.resolve();

  runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.chain.then(fn, fn);
    this.chain = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }
}

export const gemSqliteMutex = new CrossStoreMutex();
