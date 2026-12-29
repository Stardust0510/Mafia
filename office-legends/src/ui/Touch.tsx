import type { PointerEvent } from 'react';
import { useUi } from '../app/game';
import { input } from '../app/input';
import type { ActionId } from '../app/settings';

const DIRS: [ActionId, string, number, number][] = [
  ['up', '▲', 50, 0],
  ['left', '◀', 0, 50],
  ['right', '▶', 100, 50],
  ['down', '▼', 50, 100],
];

/** On-screen pad for phones and tablets. It feeds the same input layer as the keyboard. */
export function Touch() {
  const ui = useUi();
  if (ui.screen === 'loading') return null;
  const press = (a: ActionId) => ({
    onPointerDown: (e: PointerEvent) => {
      e.preventDefault();
      input.hold(`touch:${a}`, a);
      input.press(a);
    },
    onPointerUp: () => input.hold(`touch:${a}`, null),
    onPointerLeave: () => input.hold(`touch:${a}`, null),
    onPointerCancel: () => input.hold(`touch:${a}`, null),
  });
  return (
    <div className="touch" aria-hidden>
      <div className="pad">
        {DIRS.map(([a, t, left, top]) => (
          <button key={a} tabIndex={-1} style={{ left, top }} {...press(a)}>
            {t}
          </button>
        ))}
      </div>
      <div className="pads-r">
        <button tabIndex={-1} {...press('cancel')}>
          Menu
        </button>
        <button className="a" tabIndex={-1} {...press('confirm')}>
          OK
        </button>
      </div>
    </div>
  );
}
