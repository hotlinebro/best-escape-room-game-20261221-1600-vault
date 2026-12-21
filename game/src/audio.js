// Synthesized WebAudio: ticks, rattles, dial clicks, the cuckoo, unlock clunks.
// No audio files, no network. Created lazily on the first user gesture.
let ctx = null;
let master = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, vol, freq, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filter); filter.connect(g); g.connect(master); src.start(t0);
}
export function playEvent(name, muted) {
  if (muted || !ctx) return;
  switch (name) {
    case 'tick': tone(1900, 0.04, 'square', 0.05); break;
    case 'beep': tone(880, 0.09, 'sine', 0.12); break;
    case 'dial': tone(1400, 0.03, 'square', 0.06); noise(0.03, 0.05, 3000); break;
    case 'rattle': noise(0.16, 0.22, 700); tone(180, 0.14, 'triangle', 0.12, 120); break;
    case 'pickup': tone(660, 0.12, 'sine', 0.14); tone(990, 0.16, 'sine', 0.12, null, 0.08); break;
    case 'drawer': noise(0.4, 0.16, 420); tone(140, 0.35, 'triangle', 0.1, 90); break;
    case 'creak': tone(220, 0.5, 'sawtooth', 0.045, 330); noise(0.4, 0.05, 900); break;
    case 'page': noise(0.22, 0.12, 2400); break;
    case 'clunk': tone(120, 0.22, 'triangle', 0.3, 60); noise(0.1, 0.18, 500); break;
    case 'screw': tone(1500, 0.3, 'square', 0.04, 900); noise(0.3, 0.07, 4000); break;
    case 'lever': noise(0.35, 0.2, 600); tone(90, 0.4, 'triangle', 0.3, 55, 0.12); break;
    case 'unlock': tone(520, 0.1, 'square', 0.1); tone(780, 0.14, 'square', 0.1, null, 0.1);
      tone(1040, 0.3, 'sine', 0.16, null, 0.2); noise(0.12, 0.14, 1800, 0.05); break;
    case 'buzz': tone(140, 0.32, 'square', 0.14); tone(138, 0.32, 'square', 0.1); break;
    case 'cuckoo': tone(740, 0.16, 'sine', 0.2); tone(587, 0.24, 'sine', 0.2, null, 0.18);
      tone(740, 0.16, 'sine', 0.18, null, 0.5); tone(587, 0.3, 'sine', 0.18, null, 0.68); break;
    case 'safeOpen': noise(0.5, 0.18, 380); tone(98, 0.5, 'triangle', 0.28, 65, 0.15);
      tone(1318, 0.4, 'sine', 0.1, null, 0.35); break;
    case 'hint': tone(1175, 0.35, 'sine', 0.1); tone(1568, 0.4, 'sine', 0.08, null, 0.12); break;
    case 'escape': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.18, null, i * 0.16));
      noise(1.2, 0.1, 500, 0.1); break;
    default: break;
  }
}
