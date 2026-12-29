/** Seeded generator (mulberry32). All rules use this, so a seed plus a command list replays exactly. */
export class Rng {
  constructor(public seed: number) {}

  next(): number {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = this.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max]. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  chance(p: number): boolean {
    return this.next() < p;
  }

  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.next() * list.length)];
  }

  weighted<T>(list: readonly T[], weight: (t: T) => number): T {
    let roll = this.next() * list.reduce((s, t) => s + weight(t), 0);
    for (const t of list) if ((roll -= weight(t)) < 0) return t;
    return list[list.length - 1];
  }
}
