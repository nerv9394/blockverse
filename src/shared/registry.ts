// One way to hold every kind of game data: a table of records, each with an `id`,
// that can be added to, replaced and removed at run time (mods, player-made content later).
// Rules never name a record in code; they read records' fields.

export interface Rec { id: string }

export class Registry<T extends Rec> {
  private readonly map = new Map<string, T>();
  /** Goes up on every add or remove, so lookups built from the records know when to rebuild. */
  version = 0;

  /** Ids given twice in the records it was built from (the later one wins; checkContent reports them). */
  readonly dupes: string[] = [];

  constructor(readonly kind: string, records: readonly T[] = []) {
    for (const r of records) { if (this.map.has(r.id)) this.dupes.push(r.id); this.add(r); }
  }

  /** Add a record, or replace the one with the same id. */
  add(record: T): this {
    if (!record || typeof record.id !== "string" || !record.id) throw new Error(`${this.kind}: record needs an id`);
    this.map.set(record.id, record);
    this.version += 1;
    return this;
  }

  /** Remove a record; true if it was there. */
  remove(id: string): boolean {
    const had = this.map.delete(id);
    if (had) this.version += 1;
    return had;
  }

  get(id: string): T | undefined {
    return this.map.get(id);
  }

  has(id: string): boolean {
    return this.map.has(id);
  }

  /** Every record, in the order added. */
  list(): T[] {
    return [...this.map.values()];
  }

  ids(): string[] {
    return [...this.map.keys()];
  }

  find(pred: (r: T) => boolean): T | undefined {
    for (const r of this.map.values()) if (pred(r)) return r;
    return undefined;
  }

  filter(pred: (r: T) => boolean): T[] {
    return this.list().filter(pred);
  }

  get size(): number {
    return this.map.size;
  }
}
