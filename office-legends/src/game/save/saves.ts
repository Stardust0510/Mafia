import { CLASSES } from '../data/classes/classes';
import { ITEMS } from '../data/items/items';
import { MAPS } from '../data/maps';
import { STATE_VERSION } from '../core/state';
import type { GameState } from '../core/types';

export const SLOTS = ['auto', 'slot1', 'slot2', 'slot3'] as const;
export type SlotId = (typeof SLOTS)[number];

/** Minimal key-value store, so the same save logic runs on IndexedDB, localStorage or memory. */
export interface KeyValue {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  del(key: string): Promise<void>;
}

export interface SaveFile {
  version: number;
  savedAt: number;
  checksum: number;
  state: GameState;
}

export type SlotInfo =
  | { slot: SlotId; status: 'empty' }
  | { slot: SlotId; status: 'corrupt'; reason: string }
  | { slot: SlotId; status: 'ok'; savedAt: number; state: GameState; recovered: boolean };

export function checksum(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Upgrades from version N to N+1 go here, keyed by N. */
export const MIGRATIONS: Record<number, (s: Record<string, unknown>) => Record<string, unknown>> = {};

export function encode(state: GameState, now = Date.now()): string {
  const body = JSON.stringify(state);
  return JSON.stringify({ version: STATE_VERSION, savedAt: now, checksum: checksum(body), state } satisfies SaveFile);
}

/** Parse and verify. Throws with a readable reason when the save cannot be trusted. */
export function decode(raw: string): SaveFile {
  let f: SaveFile;
  try {
    f = JSON.parse(raw) as SaveFile;
  } catch {
    throw new Error('The save is not readable');
  }
  if (!f?.state || typeof f.version !== 'number') throw new Error('The save is incomplete');
  if (checksum(JSON.stringify(f.state)) !== f.checksum) throw new Error('The save is damaged');
  if (f.version > STATE_VERSION) throw new Error('The save is from a newer version of the game');
  let state = f.state as unknown as Record<string, unknown>;
  for (let v = f.version; v < STATE_VERSION; v++) {
    if (!MIGRATIONS[v]) throw new Error('The save is from an unsupported version');
    state = MIGRATIONS[v](state);
  }
  const s = state as unknown as GameState;
  if (!MAPS[s.map] || !s.chars?.hero || !s.party?.length || Object.values(s.chars).some((c) => !CLASSES[c.classId])) {
    throw new Error('The save refers to content that no longer exists');
  }
  // Items removed from the game are dropped instead of blocking the load.
  for (const id of Object.keys(s.inventory)) if (!ITEMS[id]) delete s.inventory[id];
  return { ...f, version: STATE_VERSION, state: s };
}

export class SaveManager {
  constructor(private kv: KeyValue) {}

  /**
   * The previous save becomes the backup only after it is confirmed readable, and the new one is read back
   * before the call succeeds. A failed write therefore never costs existing progress.
   */
  async save(slot: SlotId, state: GameState): Promise<void> {
    const old = await this.kv.get(slot);
    if (old) {
      try {
        decode(old);
        await this.kv.set(`${slot}.bak`, old);
      } catch {
        // Damaged: keep whatever backup already exists.
      }
    }
    const raw = encode(state);
    await this.kv.set(slot, raw);
    if ((await this.kv.get(slot)) !== raw) throw new Error('The save could not be verified');
  }

  async info(slot: SlotId): Promise<SlotInfo> {
    const raw = await this.kv.get(slot);
    const bak = await this.kv.get(`${slot}.bak`);
    if (!raw && !bak) return { slot, status: 'empty' };
    let reason = 'The save is missing';
    for (const [text, recovered] of [
      [raw, false],
      [bak, true],
    ] as const) {
      if (!text) continue;
      try {
        const f = decode(text);
        return { slot, status: 'ok', savedAt: f.savedAt, state: f.state, recovered };
      } catch (e) {
        if (!recovered) reason = (e as Error).message;
      }
    }
    return { slot, status: 'corrupt', reason };
  }

  list = () => Promise.all(SLOTS.map((s) => this.info(s)));

  async remove(slot: SlotId) {
    await this.kv.del(slot);
    await this.kv.del(`${slot}.bak`);
  }
}

export function memoryStore(): KeyValue & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    get: async (k) => data.get(k) ?? null,
    set: async (k, v) => void data.set(k, v),
    del: async (k) => void data.delete(k),
  };
}

function indexedDbStore(db: IDBDatabase): KeyValue {
  const run = <T>(mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest<T>) =>
    new Promise<T>((ok, fail) => {
      const tx = db.transaction('saves', mode);
      const req = op(tx.objectStore('saves'));
      tx.oncomplete = () => ok(req.result);
      tx.onerror = tx.onabort = () => fail(tx.error ?? new Error('Storage failed'));
    });
  return {
    get: async (k) => (await run<string | undefined>('readonly', (s) => s.get(k))) ?? null,
    set: async (k, v) => void (await run('readwrite', (s) => s.put(v, k))),
    del: async (k) => void (await run('readwrite', (s) => s.delete(k))),
  };
}

/** Best available storage. `persistent` is false when the browser allows none, so the UI can say so. */
export async function openStore(): Promise<{ kv: KeyValue; persistent: boolean }> {
  try {
    const db = await new Promise<IDBDatabase>((ok, fail) => {
      const r = indexedDB.open('office-legends', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('saves');
      r.onsuccess = () => ok(r.result);
      r.onerror = r.onblocked = () => fail(r.error ?? new Error('blocked'));
    });
    return { kv: indexedDbStore(db), persistent: true };
  } catch {
    try {
      const p = 'office-legends:';
      localStorage.setItem(`${p}test`, '1');
      return {
        persistent: true,
        kv: {
          get: async (k) => localStorage.getItem(p + k),
          set: async (k, v) => localStorage.setItem(p + k, v),
          del: async (k) => localStorage.removeItem(p + k),
        },
      };
    } catch {
      return { kv: memoryStore(), persistent: false };
    }
  }
}
