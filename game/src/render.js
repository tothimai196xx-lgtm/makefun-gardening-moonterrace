// MOONTERRACE renderer: draws the mountain terraces, the crops at every
// growth stage, the moon, the drifting mist and the tool in hand — all on canvas.

import { CROP_BY_ID, SEASONS } from './crops.js';
import { MAX_STAGE, STAGE_NAMES, neighboursOf, seasonOf, moonPhaseOf, dayInSeason } from './world.js';

const W = 700, H = 560;
const TIER_Y = [150, 300, 450];
const TIER_H = 108;
const BED_W = 148, BED_H = 84, BED_GAP = 16;
const GRID_X0 = 28;

// Bed rectangles, shared with input.js hit-testing.
export function bedRect(index) {
  const tier = Math.floor(index / 4), col = index % 4;
  const x = GRID_X0 + col * (BED_W + BED_GAP);
  const y = TIER_Y[tier];
  return { x, y, w: BED_W, h: BED_H };
}

export function bedAt(px, py) {
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function skyGradient(ctx, season) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (season.id === 'summer') { g.addColorStop(0, '#2a3350'); g.addColorStop(0.55, '#4a4a68'); g.addColorStop(1, '#1c2436'); }
  else if (season.id === 'autumn') { g.addColorStop(0, '#2e2a44'); g.addColorStop(0.55, '#54404e'); g.addColorStop(1, '#1c2436'); }
  else if (season.id === 'winter') { g.addColorStop(0, '#232c44'); g.addColorStop(0.55, '#3a4a66'); g.addColorStop(1, '#1c2436'); }
  else { g.addColorStop(0, '#24344e'); g.addColorStop(0.55, '#3c5a54'); g.addColorStop(1, '#1c2436'); }
  return g;
}

function drawMoon(ctx, state, t) {
  const phase = moonPhaseOf(state);
  const mx = 610, my = 62, r = 30;
  const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 70);
  glow.addColorStop(0, 'rgba(255, 240, 190, 0.55)');
  glow.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(mx, my, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffeec0';
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  // Shadow by phase: full moon is whole, new moon is mostly dark.
  const shadow = { 'New Moon': 0.92, 'Crescent': 0.7, 'Half Moon': 0.5, 'Gibbous': 0.25, 'Full Moon': 0 }[phase] ?? 0.5;
  if (shadow > 0) {
    ctx.fillStyle = `rgba(36, 52, 78, ${shadow})`;
    ctx.beginPath(); ctx.arc(mx - r * 0.4, my, r * 0.95, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#e8d9a0';
  ctx.beginPath(); ctx.arc(mx - 8, my - 6, 4, 0, Math.PI * 2); ctx.arc(mx + 9, my + 8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cdd6e6';
  ctx.font = '11px Verdana';
  ctx.textAlign = 'center';
  ctx.fillText(phase, mx, my + r + 16);
}

function drawMist(ctx, t) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const x = ((t * 12 + i * 170) % 900) - 100;
    const y = 120 + i * 88;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 120);
    g.addColorStop(0, 'rgba(200, 215, 235, 0.10)');
    g.addColorStop(1, 'rgba(200, 215, 235, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPlant(ctx, bed, cx, cy, t) {
  const crop = CROP_BY_ID[bed.cropId];
  const s = bed.stage;
  const wilt = bed.wiltDays > 0;
  const sway = Math.sin(t / 500 + bed.index) * 2;
  ctx.save();
  ctx.translate(cx + sway, cy);
  const stem = wilt ? '#8a7a4a' : '#4a7a3a';
  const leaf = wilt ? '#a89a5a' : crop.color;
  if (s === 0) {
    // Seed: two tiny leaves poking out.
    ctx.strokeStyle = stem; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3, -7); ctx.moveTo(0, 0); ctx.lineTo(3, -7); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-4, -8, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, -8, 4, 2.5, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (s === 1) {
    ctx.strokeStyle = stem; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.ellipse(dx, -10, 5, 3, dx * 0.06, 0, Math.PI * 2); ctx.fill(); }
  } else if (s === 2) {
    ctx.strokeStyle = stem; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-10, -14, 6], [10, -14, 6], [0, -20, 6]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.6, dx * 0.05, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s === 3) {
    ctx.strokeStyle = stem; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-13, -18, 8], [13, -18, 8], [0, -26, 8], [-6, -10, 6], [6, -10, 6]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.6, dx * 0.04, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(-6, -16, 3.5, 0, Math.PI * 2); ctx.arc(7, -20, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (s === 4) {
    ctx.strokeStyle = stem; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-15, -20, 9], [15, -20, 9], [0, -30, 9], [-8, -12, 7], [8, -12, 7]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.6, dx * 0.04, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(-8, -18, 5, 0, Math.PI * 2); ctx.arc(9, -24, 5, 0, Math.PI * 2); ctx.arc(0, -14, 4.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // Ripe: full bush, heavy with fruit, gentle glow.
    const glow = ctx.createRadialGradient(0, -18, 2, 0, -18, 34);
    glow.addColorStop(0, 'rgba(255, 240, 170, 0.30)');
    glow.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -18, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = stem; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -32); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-16, -22, 10], [16, -22, 10], [0, -32, 10], [-9, -12, 8], [9, -12, 8]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.6, dx * 0.04, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(-11, -20, 6.5, 0, Math.PI * 2); ctx.arc(11, -26, 6.5, 0, Math.PI * 2);
    ctx.arc(0, -16, 6, 0, Math.PI * 2); ctx.arc(-3, -30, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-13, -22, 1.8, 0, Math.PI * 2); ctx.arc(9, -28, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBed(ctx, state, bed, t) {
  const r = bedRect(bed.index);
  const tier = Math.floor(bed.index / 4);
  // Terrace wall under the bed.
  ctx.fillStyle = '#5a5148';
  ctx.fillRect(r.x - 4, r.y + r.h - 6, r.w + 8, 10);
  ctx.fillStyle = '#6e6357';
  ctx.fillRect(r.x - 4, r.y + r.h - 6, r.w + 8, 3);
  // Soil.
  const soil = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  if (!bed.tilled) { soil.addColorStop(0, '#4a5a3a'); soil.addColorStop(1, '#3a4a2e'); }
  else if (bed.moisture > 60) { soil.addColorStop(0, '#4a3220'); soil.addColorStop(1, '#38261a'); }
  else if (bed.moisture > 25) { soil.addColorStop(0, '#6a4a30'); soil.addColorStop(1, '#4e3622'); }
  else { soil.addColorStop(0, '#8a6a48'); soil.addColorStop(1, '#6a4e34'); }
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = bed.index === state.hoverBed ? '#ffd98a' : '#2c2418';
  ctx.lineWidth = bed.index === state.hoverBed ? 3 : 1.5;
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.stroke();
  // Soil rows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + (r.h / 3) * i); ctx.lineTo(r.x + r.w - 6, r.y + (r.h / 3) * i); ctx.stroke();
  }
  // Moisture bar.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 8, r.y + r.h - 10, r.w - 16, 4);
  ctx.fillStyle = bed.moisture > 60 ? '#5aa8e0' : bed.moisture > 25 ? '#7fb4d8' : '#e08a4a';
  ctx.fillRect(r.x + 8, r.y + r.h - 10, (r.w - 16) * (bed.moisture / 100), 4);

  if (bed.dead) {
    // Dead crop: grey stalks and a skull-ish marker.
    ctx.strokeStyle = '#9a8a7a'; ctx.lineWidth = 2.5;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 16); ctx.lineTo(r.x + r.w / 2 + dx + 3, r.y + r.h - 34); ctx.stroke();
    }
    ctx.fillStyle = '#e06a5a';
    ctx.font = 'bold 12px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(`✝ ${bed.dead} died`, r.x + r.w / 2, r.y + 16);
    return;
  }
  if (bed.cropId) {
    const crop = CROP_BY_ID[bed.cropId];
    // Three plants per bed, staggered.
    drawPlant(ctx, bed, r.x + r.w * 0.25, r.y + r.h - 18, t);
    drawPlant(ctx, bed, r.x + r.w * 0.5, r.y + r.h - 14, t + 130);
    drawPlant(ctx, bed, r.x + r.w * 0.75, r.y + r.h - 18, t + 260);
    // Stage label + pest marker.
    ctx.fillStyle = 'rgba(20, 26, 41, 0.72)';
    roundRect(ctx, r.x + 6, r.y + 5, 118, 16, 4); ctx.fill();
    ctx.fillStyle = bed.stage === MAX_STAGE ? '#ffd24d' : '#e8e4d8';
    ctx.font = 'bold 10px Verdana'; ctx.textAlign = 'left';
    ctx.fillText(`${crop.name} · ${STAGE_NAMES[bed.stage]}`, r.x + 10, r.y + 16);
    if (bed.pest) {
      ctx.fillStyle = '#e06a5a';
      ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'right';
      ctx.fillText(`🐛 ${bed.pest}!`, r.x + r.w - 8, r.y + 16);
    }
    if (bed.wiltDays > 0) {
      ctx.fillStyle = '#ffb347';
      ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'right';
      ctx.fillText('💧 wilting!', r.x + r.w - 8, r.y + 32);
    }
  } else if (bed.tilled) {
    ctx.fillStyle = 'rgba(232, 228, 216, 0.55)';
    ctx.font = '11px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('empty · tilled', r.x + r.w / 2, r.y + r.h / 2 - 4);
    ctx.fillText('plant a seed', r.x + r.w / 2, r.y + r.h / 2 + 12);
  } else {
    ctx.fillStyle = 'rgba(232, 228, 216, 0.5)';
    ctx.font = '11px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('wild grass', r.x + r.w / 2, r.y + r.h / 2 - 4);
    ctx.fillText('hoe to till', r.x + r.w / 2, r.y + r.h / 2 + 12);
  }
  // Tier label on the first bed of each tier.
  if (bed.index % 4 === 0) {
    ctx.fillStyle = 'rgba(232, 228, 216, 0.6)';
    ctx.font = 'bold 10px Verdana'; ctx.textAlign = 'left';
    ctx.fillText(`TERRACE ${tier + 1}`, r.x, r.y - 6);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWateringCan(ctx, x, y, t) {
  // The can in hand: drawn at the cursor when the Watering Can tool is selected.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#7fb4d8';
  ctx.strokeStyle = '#3a6a8a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(30, -14); ctx.lineTo(33, -9); ctx.lineTo(16, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-16, -4, 7, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#5aa8e0';
  for (let i = 0; i < 3; i++) {
    const dx = 34 + i * 3, dy = -8 + i * 7 + Math.sin(t / 90 + i) * 1.5;
    ctx.beginPath(); ctx.arc(dx, dy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawToolCursor(ctx, state, mouse, t) {
  if (!mouse.inside || state.screen !== 'play') return;
  const tool = state.selectedTool;
  ctx.save();
  if (tool === 'can') {
    drawWateringCan(ctx, mouse.x, mouse.y - 8, t);
  } else {
    const icons = { hoe: '⛏️', trowel: '🌱', net: '🕸️', shovel: '🪏' };
    ctx.font = '26px serif';
    ctx.textAlign = 'center';
    ctx.fillText(icons[tool] ?? '', mouse.x, mouse.y);
  }
  ctx.restore();
}

export function render(ctx, state, mouse, t) {
  const season = seasonOf(state);
  ctx.fillStyle = skyGradient(ctx, season);
  ctx.fillRect(0, 0, W, H);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 137) % W, sy = (i * 61) % 120;
    ctx.fillRect(sx, sy, 1.6, 1.6);
  }
  // Distant mountain silhouette.
  ctx.fillStyle = '#232c44';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  for (let x = 0; x <= W; x += 70) ctx.lineTo(x, 150 - Math.abs(Math.sin(x * 0.02)) * 46 - 8);
  ctx.lineTo(W, 150); ctx.closePath(); ctx.fill();
  drawMoon(ctx, state, t);
  ctx.fillStyle = '#cdd6e6';
  ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'left';
  ctx.fillText(`${season.icon} ${season.name} — Day ${dayInSeason(state)} of 7 · Year ${state.year}`, 24, 34);
  ctx.font = '12px Verdana';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('MOONTERRACE · 12 terraced beds · RAINCALL weather · ROOTWEB companions', 24, 54);
  // Weather chip.
  const wIcon = { clear: '☀️ Clear', rain: '🌧️ Rain', mist: '☁ Mist', drought: '♨ Drought' }[state.weather];
  ctx.fillStyle = 'rgba(20, 26, 41, 0.7)';
  roundRect(ctx, 470, 18, 120, 26, 6); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center';
  ctx.fillText(wIcon, 530, 36);

  for (const bed of state.beds) drawBed(ctx, state, bed, t);
  drawMist(ctx, t);
  drawToolCursor(ctx, state, mouse, t);

  // Bottom hint line inside the canvas.
  ctx.fillStyle = 'rgba(20, 26, 41, 0.75)';
  ctx.fillRect(0, H - 26, W, 26);
  ctx.fillStyle = '#cdd6e6'; ctx.font = '12px Verdana'; ctx.textAlign = 'center';
  const toolHint = { hoe: 'Hoe: click a wild bed to till it', trowel: 'Trowel: click a tilled bed to plant the selected seed', can: 'Watering Can: click a bed to water it (+35 moisture)', net: 'Bug Net: click a pest-infested bed to sweep it clean', shovel: 'Shovel: click a dead crop to clear the bed' }[state.selectedTool];
  ctx.fillText(`${toolHint}   ·   Click a ripe crop with any tool to harvest it   ·   Space = End Day`, W / 2, H - 9);
}
