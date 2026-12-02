// MOONTERRACE input: mouse clicks on beds, keyboard shortcuts for tools,
// Space to end the day. One clear job: turn player gestures into game actions.

import { bedAt } from './render.js';
import {
  plantSeed, waterBed, tillBed, clearBed, sweepPests, harvestBed, endDay,
} from './world.js';
import { MAX_STAGE } from './world.js';

export function makeMouse(canvas) {
  const mouse = { x: 0, y: 0, inside: false };
  function update(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.inside = true;
  }
  canvas.addEventListener('mousemove', update);
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  return mouse;
}

export function bindInput(state, canvas, mouse, hooks) {
  canvas.addEventListener('click', (e) => {
    if (state.screen !== 'play') return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const bedIndex = bedAt(px, py);
    if (bedIndex < 0) return;
    const bed = state.beds[bedIndex];
    let result;
    // A ripe crop is harvested with any tool — harvesting always wins.
    if (bed.cropId && bed.stage >= MAX_STAGE) {
      result = harvestBed(state, bedIndex);
      hooks.onAction(result);
      hooks.onSound('harvest');
      return;
    }
    if (bed.dead && state.selectedTool !== 'shovel') {
      result = { ok: false, msg: 'That crop is dead. Use the Shovel (5) to clear the bed.' };
      hooks.onAction(result);
      return;
    }
    switch (state.selectedTool) {
      case 'hoe': result = tillBed(state, bedIndex); break;
      case 'trowel': result = plantSeed(state, bedIndex); break;
      case 'can': result = waterBed(state, bedIndex); break;
      case 'net': result = sweepPests(state, bedIndex); break;
      case 'shovel': result = clearBed(state, bedIndex); break;
      default: result = { ok: false, msg: '' };
    }
    hooks.onAction(result);
    if (result.ok) hooks.onSound(state.selectedTool === 'can' ? 'water' : 'click');
  });

  window.addEventListener('keydown', (e) => {
    if (state.screen !== 'play') {
      if (e.key === 'Enter' || e.key === ' ') hooks.onOverlayKey();
      return;
    }
    const toolKeys = { 1: 'hoe', 2: 'trowel', 3: 'can', 4: 'net', 5: 'shovel' };
    if (toolKeys[e.key]) {
      state.selectedTool = toolKeys[e.key];
      hooks.onToolChange();
      hooks.onSound('click');
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      hooks.onEndDay();
    } else if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
      hooks.onPause();
    }
  });
}
