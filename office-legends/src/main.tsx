import '@fontsource/jersey-15/400.css';
import '@fontsource/pixelify-sans/cyrillic-400.css';
import '@fontsource/press-start-2p/400.css';
import { createRoot } from 'react-dom/client';
import { game } from './app/game';
import { App } from './ui/App';
import './ui/style.css';

void game.init();
createRoot(document.getElementById('root')!).render(<App />);
