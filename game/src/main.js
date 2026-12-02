// MOONTERRACE main: boot, game loop, screens (title / play / day summary /
// festival win) and the wiring between world, render, input and HUD.

import { newGame, endDay, seasonOf, moonPhaseOf, dayInSeason, fillOrder } from './world.js';
import { render } from './render.js';
import { makeMouse, bindInput } from './input.js';
import { buildTools, refreshAll, refreshTools, showToast, showOverlay, hideOverlay } from './ui.js';
import { playSound } from './audio.js';
import { applyShot } from './shots.js';
import { FESTIVAL_GOAL_COINS, FESTIVAL_GOAL_ORDERS } from './crops.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const state = newGame(20261202);
state.screen = 'title';

const mouse = makeMouse(canvas);
let last = performance.now();

function helpHtml() {
  return `
  <p><b>MOONTERRACE</b> — a terraced garden on a misty mountain. You have <b>12 beds</b>,
  <b>10 crops</b>, <b>4 seasons</b> of 7 days, and one goal: the <b>Harvest Festival</b> —
  reach <b>${FESTIVAL_GOAL_COINS} coins</b> or fill <b>${FESTIVAL_GOAL_ORDERS} orders</b>.</p>
  <ul>
    <li><b>Hoe (1)</b> a wild bed to till it. <b>Trowel (2)</b> plants the selected seed.</li>
    <li><b>Watering Can (3)</b> waters a bed (+35 moisture). Crops only grow when the soil is wet enough.</li>
    <li><b>Bug Net (4)</b> sweeps aphids and snails off a bed — they eat a crop in two days.</li>
    <li><b>Shovel (5)</b> clears a dead crop so the bed can be used again.</li>
    <li>Click a <b>ripe (gold-glowing)</b> crop with any tool to harvest it.</li>
    <li><b>Space / End Day</b> ends the day: RAINCALL weather rolls, crops grow or wilt, pests may come.</li>
    <li><b>ROOTWEB:</b> companion pairs planted side by side grow a stage faster.</li>
    <li><b>MOONPHASE:</b> each crop has a best season and grows twice as fast in it.</li>
    <li>Fill <b>Market Orders</b> from your harvest basket to earn coins. Orders expire — mind the deadline.</li>
    <li>A crop left dry for two days withers; the Field Notes always say why it died and how to stop it next time.</li>
  </ul>`;
}

function titleHtml() {
  return `
  <p>Twelve terraces cut into a misty mountain. Four seasons, one moon, and a
  garden that only grows if you tend it.</p>
  <ul>
    <li><b>12 terraced beds</b> · <b>10 crops</b> on different schedules · <b>4 seasons × 7 days</b></li>
    <li><b>RAINCALL</b> weather — rain waters free, drought drains the soil</li>
    <li><b>ROOTWEB</b> companion planting — good neighbours grow faster</li>
    <li><b>MOONPHASE</b> calendar — every crop has a season it loves</li>
    <li><b>6 market customers</b> with orders · <b>2 pests</b> · <b>Harvest Festival</b> at ${FESTIVAL_GOAL_COINS} coins</li>
  </ul>
  <p>Click <b>Continue</b> or press <b>Enter</b> to start. Mouse + keys 1–5 + Space.</p>`;
}

function showTitle() {
  state.screen = 'title';
  showOverlay('MOONTERRACE — Terraced Garden in the Mist', titleHtml());
}

function showHelp() {
  showOverlay('How to play', helpHtml());
}

function onEndDay() {
  if (state.screen !== 'play') return;
  const log = endDay(state);
  refreshAll(state, hooks);
  playSound(log.some((l) => l.includes('withered') || l.includes('eaten')) ? 'bad' : 'water');
  if (state.won) {
    state.screen = 'won';
    showOverlay('🎉 Harvest Festival!', `
      <p>The terraces are full, the baskets are heavy, and the whole mountain is
      coming to your festival. You reached <b>${state.coins} coins</b> and filled
      <b>${state.ordersDone} orders</b> in Year ${state.year}.</p>
      <p>Planted ${state.stats.planted} · watered ${state.stats.watered} · harvested
      ${state.stats.harvested} · lost ${state.stats.lost} crops to thirst and pests.</p>
      <p>Keep playing if you like — the garden never ends. Press Continue to return to the terraces.</p>`);
    return;
  }
  const season = seasonOf(state);
  showOverlay(`Day ${state.day} — ${season.name} · ${moonPhaseOf(state)}`, `
    <ul>${log.map((l) => `<li>${l}</li>`).join('')}</ul>
    <p>Coins: <b>${state.coins}</b> · Orders filled: <b>${state.ordersDone}</b> · Harvest in basket: <b>${Object.values(state.harvest).reduce((a, b) => a + b, 0)}</b></p>`);
}

const hooks = {
  onAction(result) {
    if (result.msg) showToast(result.msg);
    refreshAll(state, hooks);
  },
  onSound(name) { playSound(name); },
  onToolChange() { refreshTools(state); },
  onEndDay,
  onPause() { showHelp(); },
  onOverlayKey() {
    if (state.screen === 'title') { hideOverlay(); state.screen = 'play'; }
    else if (state.screen === 'won') { hideOverlay(); state.screen = 'play'; }
    else hideOverlay();
  },
  onToast(text) { showToast(text); },
  onFillOrder(orderId) {
    const result = fillOrder(state, orderId);
    if (result.ok && state.won) {
      state.screen = 'won';
      showOverlay('🎉 Harvest Festival!', `<p>The terraces are full and the whole mountain is coming to your festival. You reached <b>${state.coins} coins</b> and filled <b>${state.ordersDone} orders</b>.</p><p>Keep playing — the garden never ends. Press Continue to return to the terraces.</p>`);
    }
    return result;
  },
};

bindInput(state, canvas, mouse, hooks);

document.getElementById('end-day').addEventListener('click', onEndDay);
document.getElementById('help-btn').addEventListener('click', showHelp);
document.getElementById('overlay-close').addEventListener('click', () => {
  if (state.screen === 'title') { hideOverlay(); state.screen = 'play'; }
  else if (state.screen === 'won') { hideOverlay(); state.screen = 'play'; }
  else hideOverlay();
});

buildTools(state, () => refreshTools(state));
refreshAll(state, hooks);

// Screenshot staging: ?shot=cover|summer|harvest|winter jumps straight into
// a finished-looking garden, watering can in hand, for real renders.
if (shotName) {
  applyShot(state, shotName);
  refreshAll(state, hooks);
  state.screen = 'play';
} else {
  showTitle();
}

function loop(now) {
  const t = now;
  render(ctx, state, mouse, t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
