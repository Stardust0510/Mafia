import type { Command, GameEvent, GameSession } from '../core/session';

/**
 * Networking boundary. Not used by the single-player release: it fixes the contract a future
 * Colyseus or Socket.IO transport must meet, so scenes and UI need no changes.
 *
 * Model: one host runs a LocalSession and is authoritative. Guests send Commands and receive GameEvents;
 * because rules are seeded, a snapshot plus the ordered command log reproduces the same state.
 */
export interface PlayerInfo {
  id: string;
  name: string;
  /** Which party members this player gives orders for. */
  controls: string[];
}

export type NetMessage =
  | { kind: 'join'; player: PlayerInfo }
  | { kind: 'leave'; playerId: string }
  | { kind: 'command'; playerId: string; seq: number; command: Command }
  | { kind: 'events'; seq: number; events: GameEvent[] }
  /** Full JSON state, for joining late or recovering from a disconnect. */
  | { kind: 'snapshot'; seq: number; state: string };

export interface NetworkAdapter {
  readonly role: 'host' | 'guest';
  connect(room: string, me: PlayerInfo): Promise<void>;
  send(msg: NetMessage): void;
  onMessage(fn: (msg: NetMessage) => void): () => void;
  disconnect(): void;
}

export const MAX_PLAYERS = 4;

/** Records commands with sequence numbers: the replay log a host would broadcast. */
export function recordCommands(session: GameSession): {
  log: { seq: number; command: Command }[];
  dispatch: (c: Command) => void;
} {
  const log: { seq: number; command: Command }[] = [];
  return {
    log,
    dispatch(command) {
      log.push({ seq: log.length, command });
      session.dispatch(command);
    },
  };
}
