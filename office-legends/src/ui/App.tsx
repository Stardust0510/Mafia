import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { game, useUi } from '../app/game';
import { createPhaser } from '../game/scenes/phaser';
import { BattleUi } from './BattleUi';
import { Create } from './Create';
import { GameMenu } from './GameMenu';
import { Title } from './Title';
import { Touch } from './Touch';
import { Chapter, Dialogue, Ending, GameOver, Hud, Place, Shop, Toasts } from './World';

const W = 1152;
const H = 648;

function useScale() {
  const fit = () => Math.min(window.innerWidth / W, window.innerHeight / H);
  const [k, setK] = useState(fit);
  useLayoutEffect(() => {
    const f = () => setK(fit());
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return k;
}

function Canvas({ hide }: { hide: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p = createPhaser(ref.current!);
    return () => p.destroy(true);
  }, []);
  return <div ref={ref} className={`canvas ${hide ? 'hide' : ''}`} aria-hidden />;
}

export function App() {
  const ui = useUi();
  const k = useScale();
  const view = ui.screen === 'game' ? game.session?.getView() : undefined;
  const calm = view && !ui.busy;
  return (
    <>
      <main
        className="stage"
        style={{ transform: `scale(${k}) translate(-50%, -50%)` }}
        data-screen={ui.screen}
        data-mode={view?.mode}
        data-busy={ui.busy}
      >
        {ui.screen !== 'loading' && <Canvas hide={ui.screen !== 'game'} />}
        {ui.screen === 'title' && <Title />}
        {ui.screen === 'create' && <Create />}
        {view && (
          <div className="layer">
            {!ui.battle && view.mode !== 'gameover' && <Hud />}
            {ui.place && !ui.battle && <Place key={ui.place.n} name={ui.place.name} />}
            {ui.battle && <BattleUi />}
            <div className={`veil ${ui.black ? 'on' : ''}`} />
            {calm && view.mode === 'dialogue' && view.dialogue && (
              <Dialogue key={`${view.dialogue.name}|${view.dialogue.text}|${ui.rev}`} d={view.dialogue} />
            )}
            {calm && view.mode === 'shop' && <Shop id={view.shop!} />}
            {ui.menu && <GameMenu />}
            {ui.chapter && <Chapter {...ui.chapter} />}
            {calm && view.mode === 'world' && ui.ending && <Ending id={ui.ending} />}
            {calm && view.mode === 'gameover' && <GameOver />}
            <Toasts lift={view.mode === 'dialogue' ? 'up' : ui.battle ? 'battle' : ''} />
          </div>
        )}
      </main>
      <Touch />
    </>
  );
}
