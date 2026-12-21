// The Clockmaker's Vault — shared constants: stage size, palette, puzzle answers, item catalogue.
export const STAGE = { width: 1280, height: 800 };

export const PALETTE = {
  ink: '#10151c', wallTop: '#22343a', wallLow: '#16242a', wainscot: '#0f1c20',
  brass: '#c9973f', brassLight: '#f0c877', copper: '#a86a3c',
  parchment: '#e8d9b0', parchmentDim: '#b8a67e',
  crimson: '#9e2b35', teal: '#2a7f7a', gold: '#d9a441', violet: '#5d4a8a',
  moon: '#dfe9e4', glow: '#ffd98a', danger: '#e05545', good: '#7fc97f',
};

// The room's answers. Each one is earned from a clue somewhere else in the room:
// the note in the drawer names the tea hour, the painting names the book order,
// the safe note turns the sealing year on the plaque backwards for the keypad.
export const ANSWERS = {
  clockHour: 7, clockMinute: 25,          // "Tea at seven twenty-five" — drawer note
  safeDial: [3, 1, 4],                     // crimson, gold, teal book spines, in painting order
  keypadCode: '9881',                      // plaque reads SEALED 1889; the safe note says backwards
  plaqueYear: '1889',
};

export const ITEMS = {
  smallKey:    { name: 'Small iron key',  blurb: 'Cold from the plant soil. A drawer key, surely.' },
  screwdriver: { name: 'Screwdriver',     blurb: 'Flat head, well used. Panels fear it.' },
  gear:        { name: 'Brass gear',      blurb: 'The cuckoo was keeping it. Something is missing one.' },
  brassKey:    { name: 'Vault key',       blurb: 'Heavy, warm, cut like a clock hand.' },
};

export const HINT_STALL_SECONDS = 40; // a hint only once the room has stalled
export const HINT_TIME_COST = 30;
