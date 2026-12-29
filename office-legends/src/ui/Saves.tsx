import { useCallback, useEffect, useState } from 'react';
import { game } from '../app/game';
import type { SlotId, SlotInfo } from '../game/save/saves';
import { compileMap } from '../game/world/worldMap';
import { CLASSES } from '../game/data/classes/classes';
import { Hint, Menu, Panel } from './widgets';

export const clock = (ms: number) =>
  `${Math.floor(ms / 3600000)}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}`;
const NAME: Record<SlotId, string> = { auto: 'Autosave', slot1: 'Slot 1', slot2: 'Slot 2', slot3: 'Slot 3' };

export function SaveList({
  mode,
  z,
  slots,
  active = true,
  onBack,
}: {
  mode: 'save' | 'load';
  z: number;
  slots: readonly SlotId[];
  active?: boolean;
  onBack: () => void;
}) {
  const [list, setList] = useState<SlotInfo[]>([]);
  const [ask, setAsk] = useState<SlotId | null>(null);
  const [note, setNote] = useState('');
  const refresh = useCallback(
    () => void game.saves.list().then((l) => setList(l.filter((x) => slots.includes(x.slot)))),
    [slots],
  );
  useEffect(refresh, [refresh]);
  const write = async (slot: SlotId) => {
    setAsk(null);
    if (await game.save(slot)) setNote(`Saved to ${NAME[slot]}.`);
    refresh();
  };
  return (
    <>
      <Menu
        label={mode === 'save' ? 'Save slots' : 'Saved games'}
        z={z}
        active={active && !ask}
        options={list.map((s) => ({
          key: s.slot,
          disabled: mode === 'load' && s.status !== 'ok',
          label: (
            <span>
              <span className="gold">{NAME[s.slot]}</span>
              {'  '}
              {s.status === 'empty' && <span className="dim">Empty</span>}
              {s.status === 'corrupt' && <span className="bad">Damaged and cannot be opened. {s.reason}.</span>}
              {s.status === 'ok' && (
                <>
                  {s.state.hero.name}, Lv {s.state.chars.hero.level} {CLASSES[s.state.chars.hero.classId].name}
                  <br />
                  <span className="dim">
                    Chapter {Math.max(1, s.state.chapter)}, {compileMap(s.state.map).def.name}
                    {s.recovered ? ' (backup)' : ''}
                  </span>
                </>
              )}
            </span>
          ),
          right:
            s.status === 'ok' ? (
              <span style={{ textAlign: 'right', display: 'block' }}>
                {new Date(s.savedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                <br />
                {clock(s.state.playMs)}
              </span>
            ) : undefined,
        }))}
        onPick={(i) => {
          const s = list[i];
          if (mode === 'load') void game.load(s.slot);
          else if (s.status === 'empty') void write(s.slot);
          else setAsk(s.slot);
        }}
        onCancel={onBack}
      />
      <Hint>
        {note || (mode === 'save' ? 'The game also saves by itself each time you enter a new place.' : 'Esc: back')}
      </Hint>
      {ask && (
        <div className="overlay">
          <Panel title={`OVERWRITE ${NAME[ask].toUpperCase()}?`} style={{ width: 420 }}>
            <Menu
              label="Overwrite this save?"
              z={z + 10}
              start={1}
              options={[
                { key: 'yes', label: 'Overwrite' },
                { key: 'no', label: 'Keep it' },
              ]}
              onPick={(i) => (i ? setAsk(null) : void write(ask))}
              onCancel={() => setAsk(null)}
            />
          </Panel>
        </div>
      )}
    </>
  );
}
