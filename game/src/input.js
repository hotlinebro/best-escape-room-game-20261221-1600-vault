// Pointer and keyboard input, mapped from screen pixels into the 1280x800 stage.
import { STAGE } from './config.js';
import { HOTSPOTS } from './room.js';

export function stageTransform(canvas) {
  const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  return {
    scale,
    ox: (canvas.width - STAGE.width * scale) / 2,
    oy: (canvas.height - STAGE.height * scale) / 2,
  };
}
export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  const { scale, ox, oy } = stageTransform(canvas);
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}
export function hitButton(buttons, x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}
export function hitHotspot(x, y) {
  // smallest containing hotspot wins, so the keyhole beats the door behind it
  let best = null;
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best ? best.id : null;
}
