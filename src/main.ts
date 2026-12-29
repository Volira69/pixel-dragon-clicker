import './styles.css';
import { SoundManager } from './game/audio';
import { GameEngine } from './game/engine';
import { UI } from './ui/ui';

const engine = new GameEngine();
engine.load();
const audio = new SoundManager(engine.state.sound);
const ui = new UI(engine, audio);
ui.start();

// Handy for debugging in the browser console; not used by the game itself.
if (import.meta.env.DEV) {
  (window as typeof window & { __goldenPaw?: { engine: GameEngine; ui: UI } }).__goldenPaw = { engine, ui };
}
