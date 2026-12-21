// Painting the vault room: one frame, every clue in it. Canvas 2D, gradients and
// lamplight, dust in the moonbeam, a pendulum that never quite settles.
import { PALETTE as P, ANSWERS } from './config.js';
import { has, locksOpen } from './state.js';

export const HOTSPOTS = [
  { id: 'books', x: 52, y: 128, w: 238, h: 438, label: 'Bookshelf' },
  { id: 'plant', x: 306, y: 448, w: 86, h: 150, label: 'Fern' },
  { id: 'painting', x: 404, y: 104, w: 196, h: 238, label: 'Portrait' },
  { id: 'clock', x: 622, y: 96, w: 104, h: 372, label: 'Clock' },
  { id: 'window', x: 752, y: 92, w: 150, h: 238, label: 'Window' },
  { id: 'drawer', x: 402, y: 512, w: 196, h: 86, label: 'Desk drawer' },
  { id: 'lamp', x: 548, y: 408, w: 64, h: 104, label: 'Lamp' },
  { id: 'safe', x: 742, y: 428, w: 168, h: 184, label: 'Safe' },
  { id: 'door', x: 946, y: 108, w: 196, h: 504, label: 'Vault door' },
  { id: 'doorKey', x: 1016, y: 356, w: 56, h: 72, label: 'Keyhole' },
  { id: 'keypad', x: 1156, y: 300, w: 72, h: 118, label: 'Keypad' },
  { id: 'leverPanel', x: 1156, y: 452, w: 72, h: 104, label: 'Panel' },
  { id: 'rug', x: 380, y: 616, w: 420, h: 56, label: 'Rug' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function grad(ctx, x, y, w, h, stops, vertical = true) {
  const g = vertical ? ctx.createLinearGradient(x, y, x, y + h) : ctx.createLinearGradient(x, y, x + w, y);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function text(ctx, s, x, y, size, color, align = 'center', font = 'Georgia, serif', weight = '') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

const BOOK_COLORS = ['#7a3b2e', '#2e5a6b', '#9e2b35', '#3c5a3a', '#d9a441', '#5d4a8a', '#274156', '#8a5a2b', '#2a7f7a', '#6b2e4a'];
function drawBookshelf(ctx, t) {
  ctx.fillStyle = grad(ctx, 52, 128, 238, 438, [[0, '#3a2a1c'], [1, '#241a10']]);
  rr(ctx, 52, 128, 238, 438, 6); ctx.fill();
  ctx.strokeStyle = '#120c06'; ctx.lineWidth = 4; ctx.stroke();
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = 148 + shelf * 106;
    let bx = 66;
    let seed = shelf * 17 + 3;
    while (bx < 268) {
      seed = (seed * 37 + 11) % 97;
      const bw = 14 + (seed % 12), bh = 62 + (seed % 26);
      ctx.fillStyle = BOOK_COLORS[seed % BOOK_COLORS.length];
      const lean = seed % 23 === 0 ? 0.09 : 0;
      ctx.save(); ctx.translate(bx + bw / 2, sy + 84); ctx.rotate(lean);
      ctx.fillRect(-bw / 2, -bh, bw, bh);
      ctx.fillStyle = 'rgba(240,220,170,0.55)'; ctx.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 2);
      ctx.fillRect(-bw / 2 + 2, -14, bw - 4, 2);
      ctx.restore();
      bx += bw + 2;
    }
    ctx.fillStyle = '#4a3520'; ctx.fillRect(58, sy + 84, 226, 9);
  }
  // the three spines that matter, gilt numbers catching the light
  const marked = [[118, P.crimson, '3'], [170, P.gold, '1'], [224, P.teal, '4']];
  for (const [x, c, n] of marked) {
    ctx.fillStyle = c; ctx.fillRect(x, 470, 26, 82);
    ctx.strokeStyle = P.brassLight; ctx.lineWidth = 1.5; ctx.strokeRect(x + 3, 476, 20, 70);
    text(ctx, n, x + 13, 512, 22, '#f6e3ae', 'center', 'Georgia, serif', 'bold');
  }
  glow(ctx, 170, 300, 190, 'rgba(255,190,110,0.5)', 0.10 + 0.015 * Math.sin(t * 2.1));
}

function drawPainting(ctx, state) {
  const tilt = state.flags.paintingStraight ? 0 : -0.045;
  ctx.save(); ctx.translate(502, 216); ctx.rotate(tilt);
  ctx.fillStyle = grad(ctx, -98, -112, 196, 224, [[0, '#8a6a2f'], [0.5, P.brass], [1, '#6b4f1e']]);
  rr(ctx, -98, -112, 196, 224, 4); ctx.fill();
  const sky = grad(ctx, -84, -98, 168, 196, [[0, '#1c2f42'], [0.65, '#3a4a52'], [1, '#7a5a3a']]);
  ctx.fillStyle = sky; ctx.fillRect(-84, -98, 168, 196);
  // the clockmaker, silhouette against a tower of clocks
  ctx.fillStyle = '#e8d9b0'; ctx.beginPath(); ctx.arc(38, -62, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(-6, -34, 24, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-44, 98); ctx.quadraticCurveTo(-38, -6, -6, -12);
  ctx.quadraticCurveTo(28, -6, 34, 98); ctx.closePath(); ctx.fill();
  for (const [cx, cy, r] of [[-58, -66, 15], [58, 6, 19], [-56, 42, 12]]) {
    ctx.fillStyle = '#d9c898'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - r + 3);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + r - 4, cy + 3); ctx.stroke();
  }
  ctx.restore();
  if (state.flags.paintingStraight) {
    text(ctx, 'crimson · gold · teal', 502, 352, 15, 'rgba(232,217,176,0.75)', 'center', 'Georgia, serif', 'italic');
  }
  ctx.fillStyle = '#2c2114'; rr(ctx, 452, 362, 100, 22, 3); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, 'SEALED ' + ANSWERS.plaqueYear, 502, 374, 13, P.brassLight, 'center', 'Georgia, serif', 'bold');
}

function drawClock(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 622, 96, 104, 372, [[0, '#4a3220'], [1, '#2c1d10']]);
  rr(ctx, 622, 96, 104, 372, 10); ctx.fill();
  ctx.strokeStyle = '#160e06'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f2e6c4'; ctx.beginPath(); ctx.arc(674, 158, 40, 0, 7); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(674 + Math.sin(a) * 32, 158 - Math.cos(a) * 32);
    ctx.lineTo(674 + Math.sin(a) * 37, 158 - Math.cos(a) * 37); ctx.stroke();
  }
  const ha = ((state.clock.hour % 12) + state.clock.minute / 60) / 12 * Math.PI * 2;
  const ma = state.clock.minute / 60 * Math.PI * 2;
  ctx.strokeStyle = '#1c1410'; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(674, 158);
  ctx.lineTo(674 + Math.sin(ha) * 22, 158 - Math.cos(ha) * 22); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(674, 158);
  ctx.lineTo(674 + Math.sin(ma) * 33, 158 - Math.cos(ma) * 33); ctx.stroke();
  ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(674, 158, 5, 0, 7); ctx.fill();
  // pendulum behind glass
  ctx.fillStyle = 'rgba(16,26,32,0.85)'; rr(ctx, 646, 222, 56, 196, 26); ctx.fill();
  const swing = Math.sin(t * 2.4) * 0.32;
  const px = 674 + Math.sin(swing) * 120, py = 226 + Math.cos(swing) * 120;
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(674, 226); ctx.lineTo(px, py); ctx.stroke();
  ctx.fillStyle = grad(ctx, px - 16, py - 16, 32, 32, [[0, P.brassLight], [1, P.copper]]);
  ctx.beginPath(); ctx.arc(px, py, 16, 0, 7); ctx.fill();
  // cuckoo door + gear
  const cuckooOut = state.elapsed - state.cuckooAt < 2.6;
  ctx.fillStyle = '#1c1208'; rr(ctx, 656, 100, 36, 20, 10); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 1.5; ctx.stroke();
  if (cuckooOut || (state.flags.gearDropped && !has(state, 'gear') && !state.flags.gearInstalled)) {
    ctx.fillStyle = '#b8433a'; ctx.beginPath(); ctx.arc(674, 108, 8, 0, 7); ctx.fill();
    ctx.fillStyle = P.gold; ctx.beginPath();
    ctx.moveTo(681, 106); ctx.lineTo(690, 109); ctx.lineTo(681, 112); ctx.fill();
    if (!has(state, 'gear') && !state.flags.gearInstalled) drawGear(ctx, 674, 132, 11, t * 0.4);
  }
}

export function drawGear(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = P.brass;
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
    ctx.fillRect(-r * 0.16, -r * 1.25, r * 0.32, r * 0.45); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a4014'; ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, 7); ctx.fill();
  ctx.restore();
}

function drawWindow(ctx, t) {
  ctx.fillStyle = grad(ctx, 752, 92, 150, 238, [[0, '#0d1b2c'], [1, '#233a4a']]);
  rr(ctx, 752, 92, 150, 238, 70); ctx.fill();
  ctx.save(); rr(ctx, 752, 92, 150, 238, 70); ctx.clip();
  ctx.fillStyle = P.moon; ctx.beginPath(); ctx.arc(852, 148, 26, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(160,180,180,0.5)';
  ctx.beginPath(); ctx.arc(842, 140, 5, 0, 7); ctx.arc(860, 158, 4, 0, 7); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const sx = 762 + ((i * 53) % 132), sy = 104 + ((i * 37) % 200);
    ctx.fillStyle = `rgba(230,240,240,${0.35 + 0.4 * Math.abs(Math.sin(t + i))})`;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.fillStyle = 'rgba(10,18,26,0.9)';
  ctx.beginPath(); ctx.moveTo(752, 330); ctx.lineTo(752, 282); ctx.lineTo(800, 258);
  ctx.lineTo(848, 286); ctx.lineTo(902, 266); ctx.lineTo(902, 330); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#0c1418'; ctx.lineWidth = 6; rr(ctx, 752, 92, 150, 238, 70); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(789, 100); ctx.lineTo(789, 330); ctx.moveTo(827, 94); ctx.lineTo(827, 330);
  ctx.moveTo(865, 100); ctx.lineTo(865, 330); ctx.stroke();
  glow(ctx, 827, 210, 210, 'rgba(170,205,220,0.55)', 0.13);
}

function drawDesk(ctx, state, t) {
  // fern
  ctx.fillStyle = '#6b3a24';
  ctx.beginPath(); ctx.moveTo(322, 540); ctx.lineTo(376, 540); ctx.lineTo(366, 598); ctx.lineTo(332, 598); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7d4630'; ctx.fillRect(318, 528, 62, 14);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 0.9 + i) * 0.02;
    const len = 62 + (i % 3) * 16;
    ctx.strokeStyle = i % 2 ? '#2e6b46' : '#3d8a5a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(349, 532);
    ctx.quadraticCurveTo(349 + Math.cos(a) * len * 0.6, 532 + Math.sin(a) * len * 0.8,
      349 + Math.cos(a) * len, 532 + Math.sin(a) * len + 18); ctx.stroke();
  }
  if (!state.flags.plantSearched) glow(ctx, 349, 528, 34, 'rgba(255,217,138,0.8)', 0.35 + 0.15 * Math.sin(t * 3));
  // desk body + drawer
  ctx.fillStyle = grad(ctx, 396, 500, 220, 112, [[0, '#4c3420'], [1, '#2e1e10']]);
  rr(ctx, 396, 500, 220, 112, 5); ctx.fill();
  ctx.fillStyle = '#5d4026'; ctx.fillRect(388, 490, 236, 14);
  const open = state.flags.drawerOpen;
  ctx.fillStyle = open ? '#1c1208' : '#3c2816';
  rr(ctx, 410, 518, 180, 76, 4); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 1.5; ctx.stroke();
  if (open) {
    ctx.fillStyle = '#6b4a2a'; rr(ctx, 402, 566, 196, 30, 3); ctx.fill();
    ctx.fillStyle = P.parchment; ctx.save(); ctx.translate(500, 552); ctx.rotate(-0.06);
    ctx.fillRect(-52, -16, 104, 32); ctx.restore();
    text(ctx, 'the note', 500, 552, 13, '#5a4622', 'center', 'Georgia, serif', 'italic');
  } else {
    ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(500, 548, 7, 0, 7); ctx.fill();
    ctx.fillRect(497, 548, 6, 12);
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(500, 572, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // papers, ink, pocket watch on the desk
  ctx.fillStyle = P.parchment; ctx.save(); ctx.translate(452, 484); ctx.rotate(0.08);
  ctx.fillRect(-34, -8, 68, 16); ctx.restore();
  ctx.fillStyle = '#1c2a3a'; ctx.fillRect(548, 470, 16, 20);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(428, 486, 11, 0, 7); ctx.stroke();
  // lamp
  const flicker = 0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 3.7);
  glow(ctx, 580, 442, 190, 'rgba(255,196,110,0.85)', 0.34 * flicker);
  ctx.fillStyle = '#24303a'; ctx.fillRect(576, 452, 8, 40);
  ctx.fillStyle = grad(ctx, 548, 408, 64, 48, [[0, '#e8a94e'], [1, '#9e5f24']]);
  ctx.beginPath(); ctx.moveTo(560, 408); ctx.lineTo(600, 408); ctx.lineTo(612, 456); ctx.lineTo(548, 456); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,230,170,${0.85 * flicker})`;
  ctx.beginPath(); ctx.ellipse(580, 456, 30, 6, 0, 0, 7); ctx.fill();
}

function drawSafe(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 742, 428, 168, 184, [[0, '#37434c'], [1, '#1e272e']], false);
  rr(ctx, 742, 428, 168, 184, 10); ctx.fill();
  ctx.strokeStyle = '#0d1216'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,151,63,0.6)'; ctx.lineWidth = 2;
  rr(ctx, 756, 442, 140, 156, 8); ctx.stroke();
  for (const [x, y] of [[762, 448], [890, 448], [762, 592], [890, 592]]) {
    ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  }
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#0a0e10'; rr(ctx, 766, 452, 120, 136, 6); ctx.fill();
    glow(ctx, 826, 520, 90, 'rgba(255,205,120,0.8)', 0.4);
    text(ctx, 'open', 826, 496, 17, P.parchmentDim, 'center', 'Georgia, serif', 'italic');
    if (!has(state, 'brassKey') && !state.flags.lockKey) drawKey(ctx, 826, 540, 1.15, -0.5);
    ctx.fillStyle = '#2c363e'; rr(ctx, 884, 448, 26, 144, 6); ctx.fill();
  } else {
    // dial
    ctx.fillStyle = grad(ctx, 776, 462, 100, 100, [[0, '#4c5a64'], [1, '#232e36']]);
    ctx.beginPath(); ctx.arc(826, 512, 50, 0, 7); ctx.fill();
    ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      text(ctx, String(i), 826 + Math.cos(a) * 39, 512 + Math.sin(a) * 39, 13,
        i === state.dial.current ? P.brassLight : '#9fb2ba', 'center', 'Georgia, serif', 'bold');
    }
    ctx.fillStyle = P.brass; ctx.beginPath();
    ctx.moveTo(826, 454); ctx.lineTo(818, 468); ctx.lineTo(834, 468); ctx.fill();
    if (state.flags.gearInstalled) drawGear(ctx, 826, 512, 15, state.dial.current * 0.63);
    else { ctx.fillStyle = '#141c22'; ctx.beginPath(); ctx.arc(826, 512, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(240,200,119,0.5)'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]); }
    text(ctx, state.flags.gearInstalled ? 'turn the dial' : 'a gear is missing', 826, 592, 14,
      'rgba(232,217,176,0.8)', 'center', 'Georgia, serif', 'italic');
  }
}

export function drawKey(ctx, x, y, scale = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.strokeStyle = P.brassLight; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-16, 0, 10, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
  ctx.restore();
}

function drawDoor(ctx, state, t) {
  const f = state.flags;
  // stone arch
  ctx.fillStyle = grad(ctx, 930, 92, 228, 528, [[0, '#3d444a'], [1, '#232a30']]);
  rr(ctx, 930, 92, 228, 528, 90); ctx.fill();
  ctx.strokeStyle = '#10151a'; ctx.lineWidth = 4; ctx.stroke();
  // morning beyond
  const openAmt = state.escaped ? Math.min(1, state.doorSwing) : 0;
  if (openAmt > 0) {
    const g = grad(ctx, 946, 108, 196, 504, [[0, '#ffe9b0'], [0.6, '#ffb45e'], [1, '#e87a3a']]);
    ctx.fillStyle = g; rr(ctx, 946, 108, 196, 504, 80); ctx.fill();
    glow(ctx, 1044, 360, 340, 'rgba(255,190,90,0.9)', 0.55 * openAmt);
    ctx.fillStyle = 'rgba(90,50,20,0.55)';
    ctx.beginPath(); ctx.moveTo(946, 612); ctx.lineTo(990, 470); ctx.lineTo(1044, 612); ctx.closePath(); ctx.fill();
  }
  // the door leaf itself, swinging on its hinge
  ctx.save();
  ctx.translate(946, 0); ctx.scale(1 - openAmt * 0.82, 1); ctx.translate(-946, 0);
  ctx.fillStyle = grad(ctx, 946, 108, 196, 504, [[0, '#5a3d22'], [0.5, '#4a3018'], [1, '#33200e']], false);
  rr(ctx, 946, 108, 196, 504, 80); ctx.fill();
  ctx.strokeStyle = '#1c1006'; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 1; i < 5; i++) {
    ctx.strokeStyle = 'rgba(20,12,4,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(946 + i * 39, 140); ctx.lineTo(946 + i * 39, 600); ctx.stroke();
  }
  for (const y of [210, 360, 510]) {
    ctx.fillStyle = '#2c343c'; ctx.fillRect(946, y, 196, 20);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(966 + i * 32, y + 10, 4, 0, 7); ctx.fill();
    }
  }
  // round window with bars
  ctx.fillStyle = state.escaped ? '#ffe9b0' : '#16222e';
  ctx.beginPath(); ctx.arc(1044, 232, 34, 0, 7); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#0d1216'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1032, 202); ctx.lineTo(1032, 262);
  ctx.moveTo(1056, 202); ctx.lineTo(1056, 262); ctx.stroke();
  // keyhole plate (lock one)
  ctx.fillStyle = f.lockKey ? '#3f6b46' : '#2c343c';
  rr(ctx, 1018, 360, 52, 66, 8); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
  if (f.lockKey || has(state, 'brassKey')) drawKey(ctx, 1044, 392, 0.8, f.lockKey ? 0.9 : -0.4);
  else {
    ctx.fillStyle = '#0a0e10'; ctx.beginPath(); ctx.arc(1044, 386, 8, 0, 7); ctx.fill();
    ctx.fillRect(1040, 386, 8, 18);
  }
  text(ctx, f.lockKey ? 'LOCK 1 OPEN' : 'LOCK 1 · KEY', 1044, 444, 12,
    f.lockKey ? P.good : P.parchmentDim, 'center', 'Georgia, serif', 'bold');
  ctx.restore();
  // keypad (lock two)
  ctx.fillStyle = '#1e272e'; rr(ctx, 1156, 300, 72, 118, 8); ctx.fill();
  ctx.strokeStyle = f.lockKeypad ? P.good : P.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = f.lockKeypad ? '#1e3a24' : '#0e1a14'; rr(ctx, 1166, 312, 52, 24, 4); ctx.fill();
  text(ctx, f.lockKeypad ? 'OPEN' : (state.keypad.entered.padEnd(4, '·')), 1192, 325, 15,
    f.lockKeypad ? P.good : '#8fe3a8', 'center', 'monospace', 'bold');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#33414c'; rr(ctx, 1166 + c * 18, 344 + r * 18, 14, 14, 3); ctx.fill();
    text(ctx, String(r * 3 + c + 1), 1173 + c * 18, 352 + r * 18, 10, '#cfe0e8', 'center', 'monospace');
  }
  text(ctx, f.lockKeypad ? 'LOCK 2 OPEN' : 'LOCK 2 · CODE', 1192, 434, 11,
    f.lockKeypad ? P.good : P.parchmentDim, 'center', 'Georgia, serif', 'bold');
  // lever panel (lock three)
  ctx.fillStyle = '#232e36'; rr(ctx, 1156, 452, 72, 104, 8); ctx.fill();
  ctx.strokeStyle = f.lockLever ? P.good : 'rgba(201,151,63,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  if (!f.panelOff) {
    for (const [x, y] of [[1166, 462], [1218, 462], [1166, 546], [1218, 546]]) {
      ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a4014'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.stroke();
    }
    text(ctx, '?', 1192, 504, 30, 'rgba(232,217,176,0.6)', 'center', 'Georgia, serif', 'bold');
  } else {
    ctx.fillStyle = '#0d1216'; rr(ctx, 1164, 460, 56, 88, 6); ctx.fill();
    const down = f.leverPulled;
    ctx.strokeStyle = P.brass; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1192, 528);
    ctx.lineTo(1192, down ? 540 : 478); ctx.stroke();
    ctx.fillStyle = P.crimson; ctx.beginPath();
    ctx.arc(1192, down ? 542 : 474, 11, 0, 7); ctx.fill();
    ctx.fillStyle = P.brass; ctx.beginPath(); ctx.arc(1192, 528, 8, 0, 7); ctx.fill();
  }
  text(ctx, f.lockLever ? 'LOCK 3 OPEN' : 'LOCK 3 · ? ?', 1192, 572, 11,
    f.lockLever ? P.good : P.parchmentDim, 'center', 'Georgia, serif', 'bold');
}

export function drawRoom(ctx, state, t, hoverId) {
  // wall + floor
  ctx.fillStyle = grad(ctx, 0, 0, 1280, 620, [[0, P.wallTop], [0.72, P.wallLow], [1, P.wainscot]]);
  ctx.fillRect(0, 0, 1280, 620);
  ctx.fillStyle = 'rgba(232,217,176,0.05)';
  for (let x = 30; x < 1280; x += 64) ctx.fillRect(x, 0, 2, 470);
  ctx.fillStyle = '#0c181c'; ctx.fillRect(0, 462, 1280, 8);
  ctx.fillStyle = grad(ctx, 0, 620, 1280, 72, [[0, '#4a3420'], [1, '#2a1c0e']]);
  ctx.fillRect(0, 620, 1280, 72);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.moveTo(i * 130 - 60, 692); ctx.lineTo(i * 110 + 40, 620); ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#5e2430';
  ctx.beginPath(); ctx.moveTo(380, 672); ctx.lineTo(800, 672); ctx.lineTo(762, 618); ctx.lineTo(418, 618); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(404, 664); ctx.lineTo(776, 664); ctx.lineTo(748, 626); ctx.lineTo(432, 626); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(217,164,65,0.5)';
  ctx.beginPath(); ctx.ellipse(590, 645, 90, 15, 0, 0, 7); ctx.stroke();

  drawBookshelf(ctx, t);
  drawPainting(ctx, state);
  drawClock(ctx, state, t);
  drawWindow(ctx, t);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state, t);
  drawDoor(ctx, state, t);

  // moonbeam + dust
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#cfe4ea';
  ctx.beginPath(); ctx.moveTo(770, 330); ctx.lineTo(900, 330); ctx.lineTo(1010, 640); ctx.lineTo(760, 640);
  ctx.closePath(); ctx.fill(); ctx.restore();
  for (let i = 0; i < 40; i++) {
    const dx = (i * 173 + t * (6 + (i % 5))) % 1280;
    const dy = 120 + ((i * 97 + t * 9) % 480);
    ctx.fillStyle = `rgba(240,230,200,${0.10 + 0.10 * Math.sin(t * 1.7 + i * 2.3)})`;
    ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, 7); ctx.fill();
  }
  // vignette
  const v = ctx.createRadialGradient(640, 380, 340, 640, 380, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,6,10,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 692);

  if (hoverId && !state.panel && state.started && !state.escaped) {
    const h = HOTSPOTS.find((s) => s.id === hoverId);
    if (h) {
      ctx.strokeStyle = 'rgba(240,200,119,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      rr(ctx, h.x, h.y, h.w, h.h, 8); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(10,14,18,0.85)';
      const w = ctx.measureText(h.label).width + 34;
      rr(ctx, h.x + h.w / 2 - w / 2, h.y - 34, w, 26, 6); ctx.fill();
      text(ctx, h.label, h.x + h.w / 2, h.y - 20, 15, P.parchment, 'center', 'Georgia, serif', 'bold');
    }
  }
  void locksOpen;
}
