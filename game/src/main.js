// The Clockmaker's Vault — boot, game loop, and click routing between the room,
// its zoom panels, and the inventory. Everything renders on one canvas.
import { STAGE } from './config.js';
import {
  createState, clickHotspot, clockAdjust, dialTurn, dialCommit,
  keypadPress, useHint, say,
} from './state.js';
import { drawRoom } from './room.js';
import { drawPanel } from './panels.js';
import { drawHud, drawTitle, drawEscape } from './hud.js';
import { hitButton, hitHotspot, stageTransform, toStage } from './input.js';
import { ensureAudio, playEvent } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = createState();
state.muted = false;
let hoverId = null;
let panelButtons = [];
let hudButtons = [];
let lastNow = performance.now();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
addEventListener('resize', resize);
resize();

function runEvents(events) {
  for (const e of events) playEvent(e, state.muted);
  if (state.message) status.textContent = state.message;
}

function handleButton(id) {
  const events = [];
  if (id === 'close') state.panel = null;
  else if (id === 'mute') state.muted = !state.muted;
  else if (id === 'hint') useHint(state, events);
  else if (id === 'hour-') clockAdjust(state, 'hour', -1, events);
  else if (id === 'hour+') clockAdjust(state, 'hour', 1, events);
  else if (id === 'min-') clockAdjust(state, 'minute', -1, events);
  else if (id === 'min+') clockAdjust(state, 'minute', 1, events);
  else if (id === 'dial-') dialTurn(state, -1, events);
  else if (id === 'dial+') dialTurn(state, 1, events);
  else if (id === 'dialCommit') dialCommit(state, events);
  else if (id === 'safenote') state.panel = 'safenote';
  else if (id.startsWith('key:')) keypadPress(state, id.slice(4), events);
  else if (id.startsWith('item:')) {
    const item = id.slice(5);
    state.selected = state.selected === item ? null : item;
    events.push('tick');
    if (state.selected) say(state, 'Holding it. Now click where it belongs.');
  }
  runEvents(events);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toStage(canvas, e.clientX, e.clientY);
  hoverId = state.panel ? null : hitHotspot(p.x, p.y);
});
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = toStage(canvas, e.clientX, e.clientY);
  if (!state.started) {
    state.started = true;
    say(state, 'Sealed in at midnight. Three locks on the door — and a room full of answers.');
    playEvent('creak', state.muted);
    return;
  }
  if (state.escaped && state.doorSwing > 0.9) {
    const muted = state.muted;
    state = createState(); state.muted = muted; state.started = true;
    say(state, 'Sealed in again. The room remembers; do you?');
    return;
  }
  const hudHit = hitButton(hudButtons, p.x, p.y);
  if (hudHit) { handleButton(hudHit); return; }
  if (state.panel) {
    const hit = hitButton(panelButtons, p.x, p.y);
    if (hit) handleButton(hit);
    else if (p.x < 340 || p.x > 940 || p.y < 110 || p.y > 580) state.panel = null;
    return;
  }
  const hotspot = hitHotspot(p.x, p.y);
  if (hotspot) {
    const events = [];
    clickHotspot(state, hotspot, events);
    runEvents(events);
  }
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') state.panel = null;
  else if (state.panel === 'keypad' && /^[0-9]$/.test(e.key)) handleButton('key:' + e.key);
  else if (state.panel === 'keypad' && e.key === 'Enter') handleButton('key:E');
  else if (state.panel === 'keypad' && e.key === 'Backspace') handleButton('key:C');
  else if (e.key === 'h' || e.key === 'H') handleButton('hint');
  else if (e.key === 'm' || e.key === 'M') handleButton('mute');
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  const t = now / 1000;
  if (state.started && !state.escaped && !shot) state.elapsed += dt;
  if (state.escaped && state.doorSwing < 1) state.doorSwing = Math.min(1, state.doorSwing + dt * 0.55);

  ctx.fillStyle = '#0a0e12'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const { scale, ox, oy } = stageTransform(canvas);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);
  ctx.beginPath(); ctx.rect(0, 0, STAGE.width, STAGE.height); ctx.clip();
  drawRoom(ctx, state, t, hoverId);
  hudButtons = drawHud(ctx, state, t);
  panelButtons = drawPanel(ctx, state, t);
  if (!state.started) drawTitle(ctx, state, t);
  if (state.escaped) drawEscape(ctx, state, t);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
