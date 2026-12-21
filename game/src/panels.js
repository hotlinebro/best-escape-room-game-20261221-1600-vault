// Zoom panels: the clock face you set by hand, the book spines, the safe dial,
// the door keypad, and the two notes. Each panel registers its own buttons.
import { PALETTE as P, ANSWERS } from './config.js';
import { drawGear, drawKey } from './room.js';

export const PANEL = { x: 340, y: 110, w: 600, h: 470 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'center', font = 'Georgia, serif', weight = '') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function button(ctx, buttons, id, x, y, w, h, label, opts = {}) {
  ctx.fillStyle = opts.fill || '#2c3a44'; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = opts.stroke || P.brass; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 22, opts.color || P.parchment,
    'center', opts.font || 'Georgia, serif', 'bold');
  buttons.push({ id, x, y, w, h });
}
function frame(ctx, buttons, title, subtitle) {
  ctx.fillStyle = 'rgba(6,9,13,0.72)'; ctx.fillRect(0, 0, 1280, 692);
  const g = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x, PANEL.y + PANEL.h);
  g.addColorStop(0, '#26343e'); g.addColorStop(1, '#141e26');
  ctx.fillStyle = g; rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, title, 640, PANEL.y + 42, 30, P.brassLight, 'center', 'Georgia, serif', 'bold');
  if (subtitle) text(ctx, subtitle, 640, PANEL.y + 76, 16, P.parchmentDim, 'center', 'Georgia, serif', 'italic');
  button(ctx, buttons, 'close', PANEL.x + PANEL.w - 58, PANEL.y + 16, 42, 42, '×', { size: 26 });
}

function clockPanel(ctx, state, buttons) {
  frame(ctx, buttons, 'The Cuckoo Clock', state.flags.clockSolved
    ? 'Seven twenty-five. Tea time, kept faithfully.' : 'Set the hands. Something in this room remembers an hour.');
  const cx = 640, cy = 330, r = 118;
  ctx.fillStyle = '#f2e6c4'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    text(ctx, String(i), cx + Math.sin(a) * (r - 24), cy - Math.cos(a) * (r - 24), 22, '#3a2c14', 'center', 'Georgia, serif', 'bold');
  }
  const ha = ((state.clock.hour % 12) + state.clock.minute / 60) / 12 * Math.PI * 2;
  const ma = state.clock.minute / 60 * Math.PI * 2;
  ctx.strokeStyle = '#1c1410'; ctx.lineCap = 'round';
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ha) * 62, cy - Math.cos(ha) * 62); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ma) * 92, cy - Math.cos(ma) * 92); ctx.stroke();
  ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
  text(ctx, `${state.clock.hour}:${String(state.clock.minute).padStart(2, '0')}`, cx, cy + 52, 30, '#5a4014', 'center', 'monospace', 'bold');
  button(ctx, buttons, 'hour-', 420, 478, 64, 52, 'H −');
  button(ctx, buttons, 'hour+', 492, 478, 64, 52, 'H +');
  button(ctx, buttons, 'min-', 724, 478, 64, 52, 'M −');
  button(ctx, buttons, 'min+', 796, 478, 64, 52, 'M +');
  text(ctx, 'hour', 488, 462, 14, P.parchmentDim); text(ctx, 'minute', 792, 462, 14, P.parchmentDim);
}

function booksPanel(ctx, state, buttons) {
  frame(ctx, buttons, 'The Bookshelf', 'Three spines are gilt. The rest are only pretending to matter.');
  const books = [
    ['#7a3b2e', ''], ['#2e5a6b', ''], [P.crimson, '3'], ['#3c5a3a', ''],
    [P.gold, '1'], ['#5d4a8a', ''], ['#274156', ''], [P.teal, '4'], ['#6b2e4a', ''],
  ];
  let x = 408;
  for (const [c, n] of books) {
    ctx.fillStyle = c; ctx.fillRect(x, 220, 44, 230);
    ctx.strokeStyle = n ? P.brassLight : 'rgba(0,0,0,0.4)'; ctx.lineWidth = n ? 2.5 : 1;
    ctx.strokeRect(x + 5, 232, 34, 206);
    if (n) text(ctx, n, x + 22, 335, 44, '#f6e3ae', 'center', 'Georgia, serif', 'bold');
    else { ctx.fillStyle = 'rgba(240,220,170,0.4)'; ctx.fillRect(x + 10, 250, 24, 3); ctx.fillRect(x + 10, 410, 24, 3); }
    x += 52;
  }
  ctx.fillStyle = '#4a3520'; ctx.fillRect(392, 450, 496, 14);
  text(ctx, state.flags.paintingStraight
    ? 'Behind the portrait: "crimson, gold, teal — in that order they lean."'
    : 'Crimson, gold, teal stand out. In what order, though?', 640, 512, 18, P.parchment, 'center', 'Georgia, serif', 'italic');
}

function safePanel(ctx, state, buttons, t) {
  const f = state.flags;
  frame(ctx, buttons, 'The Safe', f.safeOpen ? 'Open. The vault key was waiting in the dark.'
    : f.gearInstalled ? 'The dial turns true now. Three numbers, in the order the room taught you.'
    : 'The dial spins free — its gear is missing.');
  if (f.safeOpen) {
    ctx.fillStyle = '#0a0e10'; rr(ctx, 480, 210, 320, 280, 12); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
    const g = ctx.createRadialGradient(640, 350, 10, 640, 350, 190);
    g.addColorStop(0, 'rgba(255,205,120,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(450, 180, 380, 340);
    drawKey(ctx, 640, 320, 2.4, -0.35);
    text(ctx, 'the vault key — taken', 640, 392, 19, P.parchment, 'center', 'Georgia, serif', 'italic');
    button(ctx, buttons, 'safenote', 540, 500, 200, 48, 'Read the note', { size: 18 });
    return;
  }
  const cx = 640, cy = 338, r = 112;
  ctx.fillStyle = '#33414c'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const active = i === state.dial.current;
    if (active) { ctx.fillStyle = 'rgba(240,200,119,0.25)'; ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 84, cy + Math.sin(a) * 84, 21, 0, 7); ctx.fill(); }
    text(ctx, String(i), cx + Math.cos(a) * 84, cy + Math.sin(a) * 84, active ? 34 : 24,
      active ? P.brassLight : '#9fb2ba', 'center', 'Georgia, serif', 'bold');
  }
  ctx.fillStyle = P.brass; ctx.beginPath();
  ctx.moveTo(cx, cy - r - 16); ctx.lineTo(cx - 12, cy - r + 4); ctx.lineTo(cx + 12, cy - r + 4); ctx.fill();
  if (f.gearInstalled) drawGear(ctx, cx, cy, 34, state.dial.current * 0.63 + t * 0.05);
  else {
    ctx.fillStyle = '#141c22'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(240,200,119,0.6)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    text(ctx, '?', cx, cy, 34, P.parchmentDim, 'center', 'Georgia, serif', 'bold');
  }
  const slots = [0, 1, 2].map((i) => state.dial.entered[i] ?? '·').join('  ');
  text(ctx, slots, cx, 482, 30, P.parchment, 'center', 'monospace', 'bold');
  button(ctx, buttons, 'dial-', 420, 502, 76, 52, '◀');
  button(ctx, buttons, 'dialCommit', 588, 502, 104, 52, 'SET', { fill: '#3f5a34' });
  button(ctx, buttons, 'dial+', 784, 502, 76, 52, '▶');
}

function keypadPanel(ctx, state, buttons) {
  const f = state.flags;
  frame(ctx, buttons, 'Door Keypad — Lock Two', f.lockKeypad
    ? 'Green. The sealing year, read backwards.' : 'Four digits. The room has already told you — twice.');
  ctx.fillStyle = f.lockKeypad ? '#1e3a24' : '#0e1a14';
  rr(ctx, 520, 196, 240, 62, 10); ctx.fill();
  ctx.strokeStyle = f.lockKeypad ? P.good : '#2a5a3a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, f.lockKeypad ? 'O P E N' : state.keypad.entered.padEnd(4, '·').split('').join(' '),
    640, 228, 38, f.lockKeypad ? P.good : '#8fe3a8', 'center', 'monospace', 'bold');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  keys.forEach((k, i) => {
    const x = 528 + (i % 3) * 80, y = 282 + Math.floor(i / 3) * 66;
    button(ctx, buttons, 'key:' + k, x, y, 64, 54, k === 'E' ? '⏎' : k, {
      size: 26, font: 'monospace',
      fill: k === 'E' ? '#3f5a34' : k === 'C' ? '#5a3434' : '#2c3a44',
    });
  });
  text(ctx, 'plaque: SEALED ' + ANSWERS.plaqueYear + (f.safeNoteRead ? ' · safe note: "backwards"' : ''),
    640, 556, 16, P.parchmentDim, 'center', 'Georgia, serif', 'italic');
}

function notePanel(ctx, state, buttons, which) {
  frame(ctx, buttons, which === 'note' ? 'The Drawer Note' : 'The Safe Note', 'Careful ink, a steady hand.');
  ctx.save(); ctx.translate(640, 352); ctx.rotate(-0.015);
  ctx.fillStyle = P.parchment; rr(ctx, -230, -140, 460, 280, 4); ctx.fill();
  ctx.strokeStyle = '#a68d55'; ctx.lineWidth = 2; ctx.stroke();
  const lines = which === 'note'
    ? ['Tea at seven twenty-five.', '', 'The cuckoo keeps what', 'the safe has lost.', '', '— E.']
    : ['The door code is the year', 'this room was sealed,', 'read backwards.', '', 'Forgive the locks.', 'They were only ever', 'keeping the morning in.'];
  lines.forEach((line, i) => text(ctx, line, 0, -96 + i * 34, 26, '#3a2c14', 'center', 'Georgia, serif', 'italic'));
  ctx.restore();
  button(ctx, buttons, 'close', 560, 512, 160, 48, 'Put it back', { size: 18 });
}

export function drawPanel(ctx, state, t) {
  const buttons = [];
  if (!state.panel) return buttons;
  const shake = state.elapsed - state.shakeAt < 0.4
    ? Math.sin((state.elapsed - state.shakeAt) * 60) * 6 : 0;
  ctx.save(); ctx.translate(shake, 0);
  if (state.panel === 'clock') clockPanel(ctx, state, buttons);
  else if (state.panel === 'books') booksPanel(ctx, state, buttons);
  else if (state.panel === 'safe') safePanel(ctx, state, buttons, t);
  else if (state.panel === 'keypad') keypadPanel(ctx, state, buttons);
  else if (state.panel === 'note' || state.panel === 'safenote') notePanel(ctx, state, buttons, state.panel);
  ctx.restore();
  for (const b of buttons) b.x += shake;
  return buttons;
}
