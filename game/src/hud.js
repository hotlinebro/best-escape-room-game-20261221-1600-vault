// The frame around the room: title card, objective and lock tracker, timer,
// message line, inventory bar with selectable items, hint and mute buttons.
import { PALETTE as P, ITEMS } from './config.js';
import { formatTime, grade, hintReady, locksOpen } from './state.js';
import { drawGear, drawKey } from './room.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'center', font = 'Georgia, serif', weight = '') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

export function drawItemIcon(ctx, item, x, y, t) {
  if (item === 'smallKey') drawKey(ctx, x, y, 0.85, -0.3);
  else if (item === 'brassKey') drawKey(ctx, x, y, 1.05, -0.3);
  else if (item === 'gear') drawGear(ctx, x, y, 17, t * 0.3);
  else if (item === 'screwdriver') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6);
    ctx.fillStyle = P.crimson; rr(ctx, -26, -7, 30, 14, 6); ctx.fill();
    ctx.fillStyle = '#c8d2d8'; ctx.fillRect(4, -3, 26, 6);
    ctx.fillStyle = '#8a979e'; ctx.fillRect(26, -4, 6, 8);
    ctx.restore();
  }
}

export function drawHud(ctx, state, t) {
  const buttons = [];
  // top bar: objective left, locks centre, timer right
  ctx.fillStyle = 'rgba(10,15,20,0.82)'; ctx.fillRect(0, 0, 1280, 64);
  ctx.strokeStyle = 'rgba(201,151,63,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(1280, 64); ctx.stroke();
  text(ctx, "THE CLOCKMAKER'S VAULT", 24, 24, 20, P.brassLight, 'left', 'Georgia, serif', 'bold');
  text(ctx, 'Search the room. Chain the clues. Open all three locks.', 24, 47, 13.5, P.parchmentDim, 'left', 'Georgia, serif', 'italic');
  const f = state.flags;
  const locks = [['KEY', f.lockKey], ['CODE', f.lockKeypad], ['LEVER', f.lockLever]];
  locks.forEach(([label, open], i) => {
    const x = 556 + i * 92;
    ctx.fillStyle = open ? '#274a2e' : '#232e36'; rr(ctx, x, 12, 80, 40, 8); ctx.fill();
    ctx.strokeStyle = open ? P.good : 'rgba(201,151,63,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, (open ? '✓ ' : '🔒 '.replace('🔒', '✕')) + ' ' + label, x + 40, 33, 14,
      open ? P.good : P.parchmentDim, 'center', 'Georgia, serif', 'bold');
  });
  text(ctx, formatTime(state.elapsed), 1180, 26, 28, P.parchment, 'center', 'monospace', 'bold');
  text(ctx, locksOpen(state) + ' / 3 locks', 1180, 50, 13, P.parchmentDim);
  // hint + mute
  const ready = hintReady(state);
  ctx.fillStyle = ready ? '#5a4a1e' : '#232e36'; rr(ctx, 1004, 12, 76, 40, 8); ctx.fill();
  ctx.strokeStyle = ready ? P.brassLight : 'rgba(201,151,63,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, ready ? 'HINT!' : 'hint', 1042, 33, 15, ready ? P.brassLight : P.parchmentDim, 'center', 'Georgia, serif', 'bold');
  buttons.push({ id: 'hint', x: 1004, y: 12, w: 76, h: 40 });
  ctx.fillStyle = '#232e36'; rr(ctx, 1092, 12, 44, 40, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.4)'; ctx.stroke();
  text(ctx, state.muted ? '✕♪' : '♪', 1114, 33, 18, P.parchment);
  buttons.push({ id: 'mute', x: 1092, y: 12, w: 44, h: 40 });

  // message line above the inventory
  if (state.message && state.elapsed - state.messageAt < 9) {
    ctx.font = 'italic 18px Georgia, serif';
    const w = Math.min(1120, ctx.measureText(state.message).width + 44);
    ctx.fillStyle = 'rgba(10,15,20,0.88)'; rr(ctx, 640 - w / 2, 640, w, 40, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(201,151,63,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, state.message, 640, 661, 18, P.parchment, 'center', 'Georgia, serif', 'italic');
  }

  // inventory bar
  ctx.fillStyle = gradBar(ctx); ctx.fillRect(0, 692, 1280, 108);
  ctx.strokeStyle = 'rgba(201,151,63,0.5)';
  ctx.beginPath(); ctx.moveTo(0, 692); ctx.lineTo(1280, 692); ctx.stroke();
  text(ctx, 'INVENTORY', 24, 716, 14, P.brassLight, 'left', 'Georgia, serif', 'bold');
  text(ctx, state.selected ? 'selected: ' + ITEMS[state.selected].name + ' — now click where it belongs'
    : 'click an item to hold it, then click the room', 24, 742, 13.5, P.parchmentDim, 'left', 'Georgia, serif', 'italic');
  const slotW = 150;
  const startX = 640 - (4 * slotW) / 2;
  for (let i = 0; i < 4; i++) {
    const x = startX + i * slotW;
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    ctx.fillStyle = selected ? '#3a3220' : 'rgba(255,255,255,0.04)';
    rr(ctx, x + 6, 704, slotW - 12, 84, 10); ctx.fill();
    ctx.strokeStyle = selected ? P.brassLight : 'rgba(201,151,63,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + slotW / 2, 736, t);
      text(ctx, ITEMS[item].name, x + slotW / 2, 772, 14.5, selected ? P.brassLight : P.parchment, 'center', 'Georgia, serif', 'bold');
      buttons.push({ id: 'item:' + item, x: x + 6, y: 704, w: slotW - 12, h: 84 });
    } else {
      text(ctx, '·', x + slotW / 2, 746, 26, 'rgba(184,166,126,0.35)');
    }
  }
  return buttons;
}
function gradBar(ctx) {
  const g = ctx.createLinearGradient(0, 692, 0, 800);
  g.addColorStop(0, '#18222a'); g.addColorStop(1, '#0c1218');
  return g;
}

export function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(6,9,13,0.55)'; ctx.fillRect(0, 0, 1280, 692);
  const g = ctx.createRadialGradient(640, 330, 60, 640, 330, 560);
  g.addColorStop(0, 'rgba(255,196,110,0.20)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 692);
  text(ctx, 'THE CLOCKMAKER\'S', 640, 238, 64, P.parchment, 'center', 'Georgia, serif', 'bold');
  text(ctx, 'V A U L T', 640, 312, 76, P.brassLight, 'center', 'Georgia, serif', 'bold');
  text(ctx, 'One room. Three locks. Every clue already in plain sight.', 640, 372, 21, P.parchment, 'center', 'Georgia, serif', 'italic');
  text(ctx, 'Click to search · hold an item, then click where it belongs · Esc closes a close-up', 640, 408, 16, P.parchmentDim);
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.6);
  ctx.save(); ctx.globalAlpha = pulse;
  ctx.fillStyle = '#3a2c14'; rr(ctx, 520, 448, 240, 58, 12); ctx.fill();
  ctx.strokeStyle = P.brassLight; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'BEGIN', 640, 478, 26, P.brassLight, 'center', 'Georgia, serif', 'bold');
  ctx.restore();
  void state;
}

export function drawEscape(ctx, state, t) {
  if (state.doorSwing < 0.55) return;
  const a = Math.min(1, (state.doorSwing - 0.55) * 2.2);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,12,6,0.45)'; ctx.fillRect(0, 64, 1280, 628);
  text(ctx, 'YOU ESCAPED', 640, 252, 72, '#ffe9b0', 'center', 'Georgia, serif', 'bold');
  text(ctx, 'The vault gives up its morning.', 640, 312, 22, P.parchment, 'center', 'Georgia, serif', 'italic');
  const stats = [
    ['time', formatTime(state.escapeAt)],
    ['clicks', String(state.clicks)],
    ['hints', String(state.hintsUsed)],
    ['wrong tries', String(state.wrongTries)],
  ];
  stats.forEach(([k, v], i) => {
    const x = 400 + i * 160;
    ctx.fillStyle = 'rgba(10,15,20,0.8)'; rr(ctx, x - 68, 356, 136, 84, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(240,200,119,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, v, x, 388, 30, P.parchment, 'center', 'monospace', 'bold');
    text(ctx, k, x, 420, 14, P.parchmentDim);
  });
  ctx.fillStyle = '#3a2c14'; ctx.beginPath(); ctx.arc(640, 512, 46, 0, 7); ctx.fill();
  ctx.strokeStyle = P.brassLight; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, grade(state), 640, 514, 52, P.brassLight, 'center', 'Georgia, serif', 'bold');
  text(ctx, 'click to play again', 640, 596, 17, P.parchmentDim, 'center', 'Georgia, serif', 'italic');
  ctx.restore();
  void t;
}
