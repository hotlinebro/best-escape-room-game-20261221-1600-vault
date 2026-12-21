// Puzzle state and rules: the clue chain, the three locks, inventory, hints, grading.
// The room answers itself in order — plant, drawer, clock, painting, books, safe, door —
// but nothing here forces that order; every action checks only what it truly needs.
import { ANSWERS, HINT_STALL_SECONDS, HINT_TIME_COST } from './config.js';

export function createState() {
  return {
    started: false, escaped: false, escapeAt: 0,
    elapsed: 0, clicks: 0, hintsUsed: 0, wrongTries: 0,
    inventory: [], selected: null,
    flags: {
      plantSearched: false, drawerOpen: false, noteRead: false,
      paintingStraight: false, clockSolved: false, gearDropped: false,
      gearInstalled: false, safeOpen: false, safeNoteRead: false,
      panelOff: false, leverPulled: false,
      lockKey: false, lockKeypad: false, lockLever: false,
    },
    clock: { hour: 11, minute: 47 },
    dial: { current: 0, entered: [] },
    keypad: { entered: '' },
    panel: null,            // 'clock' | 'books' | 'safe' | 'keypad' | 'note' | 'safenote' | null
    message: '', messageAt: -99,
    lastProgressAt: 0,
    doorSwing: 0, cuckooAt: -99, shakeAt: -99, flashAt: -99,
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
}

function progress(state) { state.lastProgressAt = state.elapsed; }
export function has(state, item) { return state.inventory.includes(item); }
export function give(state, item) { if (!has(state, item)) state.inventory.push(item); }
export function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}
export function locksOpen(state) {
  const f = state.flags;
  return (f.lockKey ? 1 : 0) + (f.lockKeypad ? 1 : 0) + (f.lockLever ? 1 : 0);
}

function checkEscape(state, events) {
  if (!state.escaped && locksOpen(state) === 3) {
    state.escaped = true;
    state.escapeAt = state.elapsed;
    state.panel = null;
    events.push('escape');
    say(state, 'Three locks. One breath. The vault door swings into morning.');
  }
}

// --- Room hotspots ---------------------------------------------------------
export function clickHotspot(state, id, events) {
  const f = state.flags;
  state.clicks += 1;
  switch (id) {
    case 'plant':
      if (!f.plantSearched) {
        f.plantSearched = true; give(state, 'smallKey'); progress(state);
        events.push('pickup');
        say(state, 'Buried in the plant soil: a small iron key.');
      } else say(state, 'Only soil and a patient fern now.');
      break;
    case 'drawer':
      if (f.drawerOpen) { state.panel = 'note'; f.noteRead = true; }
      else if (state.selected === 'smallKey') {
        f.drawerOpen = true; take(state, 'smallKey'); give(state, 'screwdriver');
        f.noteRead = true; state.panel = 'note'; progress(state);
        events.push('drawer');
        say(state, 'The drawer sighs open. A screwdriver — and a note in careful ink.');
      } else { events.push('rattle'); say(state, 'Locked. A small keyhole, worn bright at the edges.'); }
      break;
    case 'painting':
      if (!f.paintingStraight) {
        f.paintingStraight = true; progress(state); events.push('creak');
        say(state, 'You straighten the portrait. Scratched into the wall behind it: "crimson, gold, teal — in that order they lean."');
      } else say(state, 'The clockmaker, unsmiling. Plaque: SEALED ' + ANSWERS.plaqueYear + '.');
      break;
    case 'books': state.panel = 'books'; events.push('page'); break;
    case 'clock':
      if (f.gearDropped && !has(state, 'gear') && !f.gearInstalled) {
        give(state, 'gear'); progress(state); events.push('pickup');
        say(state, 'You take the brass gear from the cuckoo\'s perch.');
      } else { state.panel = 'clock'; events.push('tick'); }
      break;
    case 'safe':
      if (state.selected === 'gear' && !f.gearInstalled) {
        f.gearInstalled = true; take(state, 'gear'); progress(state);
        events.push('clunk');
        say(state, 'The gear seats into the safe dial with a deep, satisfied clunk.');
      }
      state.panel = 'safe';
      break;
    case 'keypad': state.panel = 'keypad'; events.push('beep'); break;
    case 'doorKey':
      if (f.lockKey) say(state, 'The vault key sits turned. One lock down.');
      else if (state.selected === 'brassKey') {
        f.lockKey = true; progress(state); events.push('unlock');
        say(state, 'The vault key turns like a clock hand finding noon. Lock one: open.');
        checkEscape(state, events);
      } else { events.push('rattle'); say(state, 'A keyhole cut like a clock hand. It wants its own key.'); }
      break;
    case 'leverPanel':
      if (!f.panelOff) {
        if (state.selected === 'screwdriver') {
          f.panelOff = true; progress(state); events.push('screw');
          say(state, 'Four screws, one held breath. Behind the panel: a brass lever.');
        } else { events.push('rattle'); say(state, 'A screwed-down panel beside the door. Something heavy waits behind it.'); }
      } else if (!f.leverPulled) {
        f.leverPulled = true; f.lockLever = true; progress(state); events.push('lever');
        say(state, 'The lever falls. Somewhere inside the door, a bar slides home — open.');
        checkEscape(state, events);
      } else say(state, 'The lever rests down. That lock is done.');
      break;
    case 'door':
      if (state.escaped) say(state, 'Morning. You are already out.');
      else {
        events.push('rattle');
        say(state, 'Sealed by three locks: a key, a keypad, and whatever hides behind that panel. (' + locksOpen(state) + '/3 open)');
      }
      break;
    case 'lamp': events.push('tick'); say(state, 'The lamp burns steady. The room is in no hurry. You should be.'); break;
    case 'window': say(state, 'Moonlight, bars, and a city asleep. The door is the only way out.'); break;
    case 'rug': say(state, 'A rug worn in a circle, as if someone paced here for years. Nothing under it.'); break;
    default: break;
  }
}

// --- Zoom panels -----------------------------------------------------------
export function clockAdjust(state, part, delta, events) {
  if (state.flags.clockSolved) return;
  if (part === 'hour') state.clock.hour = ((state.clock.hour - 1 + delta + 12) % 12) + 1;
  else state.clock.minute = (state.clock.minute + delta + 60) % 60;
  events.push('tick');
  if (state.clock.hour === ANSWERS.clockHour && state.clock.minute === ANSWERS.clockMinute) {
    state.flags.clockSolved = true; state.flags.gearDropped = true;
    state.cuckooAt = state.elapsed; progress(state);
    events.push('cuckoo');
    say(state, 'Seven twenty-five. The cuckoo bursts out — carrying a brass gear.');
  }
}

export function dialTurn(state, delta, events) {
  if (state.flags.safeOpen) return;
  if (!state.flags.gearInstalled) { events.push('rattle'); say(state, 'The dial spins free. Its gear is missing.'); return; }
  state.dial.current = (state.dial.current + delta + 10) % 10;
  events.push('dial');
}
export function dialCommit(state, events) {
  if (state.flags.safeOpen) return;
  if (!state.flags.gearInstalled) { events.push('rattle'); return; }
  state.dial.entered.push(state.dial.current);
  events.push('clunk');
  const want = ANSWERS.safeDial;
  const got = state.dial.entered;
  if (got.length === want.length) {
    if (got.every((n, i) => n === want[i])) {
      state.flags.safeOpen = true; give(state, 'brassKey'); progress(state);
      state.flags.safeNoteRead = true;
      events.push('safeOpen');
      say(state, 'Crimson, gold, teal. The safe opens: the vault key, and a second note.');
    } else {
      state.wrongTries += 1; state.shakeAt = state.elapsed; events.push('buzz');
      say(state, 'The dial resets with a buzz. The books remember the order — do you?');
    }
    state.dial.entered = [];
  }
}

export function keypadPress(state, key, events) {
  if (state.flags.lockKeypad) return;
  if (key === 'C') { state.keypad.entered = ''; events.push('beep'); return; }
  if (key === 'E') {
    if (state.keypad.entered === ANSWERS.keypadCode) {
      state.flags.lockKeypad = true; progress(state); events.push('unlock');
      state.panel = null;
      say(state, 'The keypad sighs green. The sealing year, backwards. Lock two: open.');
      checkEscape(state, events);
    } else {
      state.wrongTries += 1; state.shakeAt = state.elapsed; events.push('buzz');
      state.keypad.entered = '';
      say(state, 'Red. The door code is something this room already told you.');
    }
    return;
  }
  if (state.keypad.entered.length < 4) { state.keypad.entered += key; events.push('beep'); }
}

// --- Hints: only once the room has stalled ---------------------------------
export function hintReady(state) {
  return !state.escaped && state.elapsed - state.lastProgressAt >= HINT_STALL_SECONDS;
}
export function useHint(state, events) {
  if (!hintReady(state)) {
    const wait = Math.ceil(HINT_STALL_SECONDS - (state.elapsed - state.lastProgressAt));
    say(state, 'The room waits with you. A hint stirs in ' + wait + 's if nothing moves.');
    return;
  }
  const f = state.flags;
  state.hintsUsed += 1; state.elapsed += HINT_TIME_COST; state.lastProgressAt = state.elapsed;
  events.push('hint');
  if (!f.plantSearched) say(state, 'Hint: the fern has been watered around something hard.');
  else if (!f.drawerOpen) say(state, 'Hint: select the small key, then try the desk drawer.');
  else if (!f.clockSolved) say(state, 'Hint: the drawer note names an hour. Set the clock to it.');
  else if (!has(state, 'gear') && !f.gearInstalled) say(state, 'Hint: take the gear from the cuckoo\'s perch.');
  else if (!f.paintingStraight) say(state, 'Hint: the portrait hangs crooked. Straighten it.');
  else if (!f.gearInstalled) say(state, 'Hint: select the gear, then click the safe.');
  else if (!f.safeOpen) say(state, 'Hint: book spines carry numbers; the wall names their order.');
  else if (!f.lockKey) say(state, 'Hint: select the vault key, then click the door\'s keyhole.');
  else if (!f.panelOff) say(state, 'Hint: the screwdriver fits the panel beside the door.');
  else if (!f.lockLever) say(state, 'Hint: pull the lever behind the panel.');
  else if (!f.lockKeypad) say(state, 'Hint: the safe note and the plaque agree on four digits.');
  else say(state, 'Hint: you are nearly out.');
}

export function grade(state) {
  const t = state.escapeAt || state.elapsed;
  if (t <= 240 && state.hintsUsed === 0) return 'S';
  if (t <= 420) return 'A';
  if (t <= 720) return 'B';
  return 'C';
}
export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
