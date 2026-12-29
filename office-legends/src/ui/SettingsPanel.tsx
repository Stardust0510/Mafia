import { useEffect, useState } from 'react';
import { game, useUi } from '../app/game';
import { input, useInput } from '../app/input';
import { ACTION_LABEL, ACTIONS, DEFAULT_KEYS, DEFAULTS, keyLabel, type ActionId, type Settings } from '../app/settings';
import { audio } from '../game/audio/audio';
import { Hint, Menu } from './widgets';

const blocks = (v: number) => (
  <span className="num">
    <span className="gold">{'■'.repeat(Math.round(v * 10))}</span>
    <span style={{ opacity: 0.3 }}>{'■'.repeat(10 - Math.round(v * 10))}</span>
  </span>
);

export function SettingsPanel({ z, active = true, onBack }: { z: number; active?: boolean; onBack: () => void }) {
  const { settings: s } = useUi();
  const [keys, setKeys] = useState(false);
  const [listen, setListen] = useState<ActionId | null>(null);
  const [at, setAt] = useState(0);
  useEffect(() => () => void (input.capture = null), []);
  // While waiting for a key nothing else may react.
  useInput(z + 50, !!listen, () => {});

  const cycle = <K extends keyof Settings>(k: K, vals: Settings[K][], by: number) =>
    game.setSettings({ [k]: vals[(vals.indexOf(s[k]) + by + vals.length) % vals.length] } as Partial<Settings>);
  const vol = (k: 'master' | 'music' | 'sfx', by: number) => {
    game.setSettings({ [k]: Math.max(0, Math.min(1, Math.round((s[k] + by * 0.1) * 10) / 10)) });
    audio.sfx('cursor');
  };
  const toggle = (k: 'mute' | 'alwaysRun' | 'calmEffects') => game.setSettings({ [k]: !s[k] });
  const rows: { key: string; label: string; right: React.ReactNode; side: (by: 1 | -1) => void }[] = [
    { key: 'master', label: 'Master volume', right: blocks(s.master), side: (b) => vol('master', b) },
    { key: 'music', label: 'Music', right: blocks(s.music), side: (b) => vol('music', b) },
    { key: 'sfx', label: 'Sound effects', right: blocks(s.sfx), side: (b) => vol('sfx', b) },
    { key: 'mute', label: 'Mute', right: s.mute ? 'On' : 'Off', side: () => toggle('mute') },
    {
      key: 'text',
      label: 'Text speed',
      right: { 30: 'Slow', 60: 'Normal', 0: 'Instant' }[s.textSpeed] ?? 'Normal',
      side: (b) => cycle('textSpeed', [30, 60, 0], b),
    },
    {
      key: 'battle',
      label: 'Battle speed',
      right: { 1: 'Normal', 1.6: 'Fast', 2.4: 'Very fast' }[s.battleSpeed] ?? 'Normal',
      side: (b) => cycle('battleSpeed', [1, 1.6, 2.4], b),
    },
    {
      key: 'run',
      label: 'Always run (Shift walks)',
      right: s.alwaysRun ? 'On' : 'Off',
      side: () => toggle('alwaysRun'),
    },
    {
      key: 'calm',
      label: 'Reduce flashes and shaking',
      right: s.calmEffects ? 'On' : 'Off',
      side: () => toggle('calmEffects'),
    },
  ];

  if (keys) {
    return (
      <>
        <Menu
          key="keys"
          label="Key bindings"
          z={z}
          active={active && !listen}
          options={[
            ...ACTIONS.map((a) => ({
              key: a,
              label: ACTION_LABEL[a],
              right: (
                <>
                  {DEFAULT_KEYS[a].map(keyLabel).join('  ')}
                  {'  '}
                  <span className="gold">
                    {listen === a ? 'Press a key…' : s.extraKeys[a] ? `+ ${keyLabel(s.extraKeys[a])}` : '+ …'}
                  </span>
                </>
              ),
            })),
            { key: 'reset', label: 'Clear extra keys' },
          ]}
          onPick={(i) => {
            const a = ACTIONS[i];
            if (!a) return game.setSettings({ extraKeys: {} });
            setListen(a);
            input.capture = (code) => {
              setListen(null);
              if (Object.values(DEFAULT_KEYS).flat().includes(code)) return audio.sfx('error');
              const others = Object.fromEntries(
                Object.entries(game.get().settings.extraKeys).filter(([k, c]) => c !== code && k !== a),
              );
              game.setSettings({ extraKeys: { ...others, [a]: code } });
              audio.sfx('confirm');
            };
          }}
          onCancel={() => setKeys(false)}
        />
        <Hint>The standard keys always work. Pick an action, then press one more key for it.</Hint>
      </>
    );
  }
  return (
    <>
      <Menu
        label="Settings"
        z={z}
        active={active}
        onMove={setAt}
        options={[
          ...rows,
          { key: 'keys', label: 'Key bindings', right: '…' },
          { key: 'defaults', label: 'Restore defaults' },
        ]}
        onPick={(i) => {
          if (rows[i]) rows[i].side(1);
          else if (i === rows.length) setKeys(true);
          else game.setSettings({ ...DEFAULTS });
        }}
        onSide={(by) => rows[at]?.side(by)}
        onCancel={onBack}
      />
      <Hint>Left and right change a value. Settings are kept on this device.</Hint>
    </>
  );
}
