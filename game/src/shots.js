// Screenshot scenes behind ?shot=room|keypad|safe|escape. Each stages a real
// mid-game state through the same flags the puzzles set, so every frame is the
// game itself at a moment a player genuinely reaches.
import { give } from './state.js';

export function stageShot(name, state) {
  state.started = true;
  const f = state.flags;
  // shared progress: fern searched, drawer open, portrait straight, clock solved
  f.plantSearched = true; f.drawerOpen = true; f.noteRead = true;
  f.paintingStraight = true; f.clockSolved = true; f.gearDropped = true;
  state.clock = { hour: 7, minute: 25 };
  give(state, 'screwdriver');
  state.elapsed = 214; state.clicks = 23; state.lastProgressAt = 200;
  if (name === 'room') {
    give(state, 'gear');
    state.selected = 'gear';
    state.message = 'The cuckoo kept a brass gear. The safe dial is missing one.';
    state.messageAt = state.elapsed;
  } else if (name === 'keypad') {
    f.gearInstalled = true; f.safeOpen = true; f.safeNoteRead = true;
    f.lockKey = true; f.panelOff = true;
    give(state, 'brassKey');
    state.panel = 'keypad';
    state.keypad.entered = '98';
    state.elapsed = 386; state.clicks = 41;
    state.message = 'Lock one open. The keypad wants the sealing year, backwards.';
    state.messageAt = state.elapsed;
  } else if (name === 'safe') {
    f.gearInstalled = true; f.safeOpen = true; f.safeNoteRead = true;
    give(state, 'brassKey');
    state.panel = 'safe';
    state.elapsed = 302; state.clicks = 34;
    state.message = 'Crimson, gold, teal. The safe opens: the vault key.';
    state.messageAt = state.elapsed;
  } else if (name === 'escape') {
    f.gearInstalled = true; f.safeOpen = true; f.safeNoteRead = true;
    f.lockKey = true; f.lockKeypad = true; f.panelOff = true;
    f.leverPulled = true; f.lockLever = true;
    give(state, 'brassKey');
    state.escaped = true; state.escapeAt = 431; state.elapsed = 431;
    state.doorSwing = 1; state.clicks = 52;
    state.message = 'Three locks. One breath. The vault door swings into morning.';
    state.messageAt = state.elapsed;
  }
  return state;
}
