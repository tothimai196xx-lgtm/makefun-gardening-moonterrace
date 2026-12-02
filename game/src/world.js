// MOONTERRACE world: the terraces, the MOONPHASE calendar, RAINCALL weather,
// growth, pests, withering and the market. One clear job: the rules of the garden.

import {
  CROPS, CROP_BY_ID, COMPANIONS, SEASONS, MOON_PHASES, WEATHERS, CUSTOMERS,
  BED_COUNT, DAYS_PER_SEASON, SEASONS_PER_YEAR, FESTIVAL_GOAL_COINS, FESTIVAL_GOAL_ORDERS,
} from './crops.js';

// Small seeded RNG so ?shot= staging and replays are deterministic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Growing', 'Mature', 'Ripe'];
export const MAX_STAGE = 5;

export function newBed(index) {
  return {
    index, tilled: false, moisture: 30, cropId: null,
    stage: 0, growth: 0, wiltDays: 0, pest: null, pestDays: 0, dead: null,
  };
}

export function newGame(seed = 20261202) {
  const rng = mulberry32(seed);
  const state = {
    seed, rng,
    day: 1, year: 1,
    seasonIndex: 0,
    weather: 'clear',
    coins: 40,
    ordersDone: 0,
    reputation: 0,
    beds: Array.from({ length: BED_COUNT }, (_, i) => newBed(i)),
    seeds: { starbean: 3, dewlettuce: 3, cloudrice: 2 },
    harvest: {},
    orders: [],
    notes: [],
    selectedSeed: 'starbean',
    selectedTool: 'can',
    hoverBed: -1,
    won: false, over: false,
    dayLog: [],
    stats: { planted: 0, watered: 0, harvested: 0, lost: 0, ordersFilled: 0 },
  };
  for (const c of CROPS) {
    if (!(c.id in state.seeds)) state.seeds[c.id] = 0;
    if (!(c.id in state.harvest)) state.harvest[c.id] = 0;
  }
  // Start with three beds already tilled so the first plant is one click away.
  state.beds[0].tilled = true;
  state.beds[1].tilled = true;
  state.beds[4].tilled = true;
  addOrder(state);
  addOrder(state);
  addNote(state, 'Welcome to Moonterrace. Till a bed, plant a seed, water it — and mind the season.', 'info');
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function moonPhaseOf(state) {
  return MOON_PHASES[(state.day - 1) % MOON_PHASES.length];
}

export function addNote(state, text, kind = 'info') {
  state.notes.unshift({ day: state.day, text, kind });
  if (state.notes.length > 14) state.notes.length = 14;
}

export function addOrder(state) {
  if (state.orders.length >= 3) return null;
  // No two active orders for the same crop: the board stays varied.
  const taken = new Set(state.orders.map((o) => o.cropId));
  let customer = null;
  for (let tries = 0; tries < 12; tries++) {
    const pick = CUSTOMERS[Math.floor(state.rng() * CUSTOMERS.length)];
    if (!taken.has(pick.want)) { customer = pick; break; }
  }
  if (!customer) return null;
  const crop = CROP_BY_ID[customer.want];
  const qty = 2 + Math.floor(state.rng() * 3);
  const order = {
    id: state.day * 100 + Math.floor(state.rng() * 90) + 10,
    customer: customer.name, quote: customer.quote,
    cropId: crop.id, qty, reward: qty * crop.sellPrice + 6 + Math.floor(state.rng() * 8),
    deadline: 2 + Math.floor(state.rng() * 3),
  };
  state.orders.push(order);
  return order;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop || state.coins < crop.seedPrice) return false;
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  return true;
}

// Neighbour beds on the terrace grid: 3 tiers x 4 beds. Neighbours are left/right
// on the same tier, plus the bed directly above/below.
export function neighboursOf(index) {
  const row = Math.floor(index / 4), col = index % 4;
  const out = [];
  if (col > 0) out.push(index - 1);
  if (col < 3) out.push(index + 1);
  if (row > 0) out.push(index - 4);
  if (row < 2) out.push(index + 4);
  return out;
}

export function companionBonus(state, bed) {
  if (!bed.cropId) return false;
  const friends = [];
  for (const [a, b] of COMPANIONS) {
    if (a === bed.cropId) friends.push(b);
    else if (b === bed.cropId) friends.push(a);
  }
  return neighboursOf(bed.index).some((n) => {
    const nb = state.beds[n];
    return nb.cropId && friends.includes(nb.cropId);
  });
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.tilled || bed.cropId || bed.dead) return { ok: false, msg: 'That bed cannot be planted yet.' };
  const cropId = state.selectedSeed;
  if (!cropId || (state.seeds[cropId] ?? 0) <= 0) return { ok: false, msg: 'No seeds of that kind. Buy some from the seed pouch.' };
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.stage = 0; bed.growth = 0; bed.wiltDays = 0; bed.pest = null; bed.pestDays = 0;
  state.stats.planted += 1;
  const crop = CROP_BY_ID[cropId];
  return { ok: true, msg: `Planted ${crop.name}. ${crop.days} days to ripe — sooner in ${crop.bestSeason}.` };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.tilled) return { ok: false, msg: 'Till the bed first, then water it.' };
  if (bed.dead) return { ok: false, msg: 'That crop is dead. Clear it with the shovel.' };
  bed.moisture = Math.min(100, bed.moisture + 35);
  state.stats.watered += 1;
  return { ok: true, msg: `Watered bed ${bedIndex + 1}. Moisture ${Math.round(bed.moisture)}%.` };
}

export function tillBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return { ok: false, msg: '' };
  if (bed.tilled) return { ok: false, msg: 'Already tilled.' };
  if (bed.cropId || bed.dead) return { ok: false, msg: 'Clear the bed first.' };
  bed.tilled = true;
  bed.moisture = 30;
  return { ok: true, msg: `Bed ${bedIndex + 1} tilled and ready.` };
}

export function clearBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.dead) return { ok: false, msg: 'Nothing dead to clear here.' };
  const name = bed.dead;
  bed.cropId = null; bed.dead = null; bed.stage = 0; bed.growth = 0;
  bed.wiltDays = 0; bed.pest = null; bed.pestDays = 0; bed.moisture = 30;
  return { ok: true, msg: `Cleared the dead ${name}. The bed is ready again.` };
}

export function sweepPests(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.pest) return { ok: false, msg: 'No pests on this bed.' };
  const pest = bed.pest;
  bed.pest = null; bed.pestDays = 0;
  return { ok: true, msg: `Swept the ${pest} off bed ${bedIndex + 1}.` };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.cropId || bed.stage < MAX_STAGE) return { ok: false, msg: 'Not ripe yet — wait for the fruit to show.' };
  const crop = CROP_BY_ID[bed.cropId];
  state.harvest[bed.cropId] += 1;
  state.stats.harvested += 1;
  const name = crop.name;
  bed.cropId = null; bed.stage = 0; bed.growth = 0; bed.wiltDays = 0; bed.pest = null; bed.pestDays = 0;
  bed.moisture = Math.max(20, bed.moisture - 10);
  return { ok: true, msg: `Harvested a ${name}! It is in your basket.` };
}

export function fillOrder(state, orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, msg: '' };
  if ((state.harvest[order.cropId] ?? 0) < order.qty) {
    return { ok: false, msg: `Need ${order.qty} ${CROP_BY_ID[order.cropId].name} — you have ${state.harvest[order.cropId] ?? 0}.` };
  }
  state.harvest[order.cropId] -= order.qty;
  state.coins += order.reward;
  state.ordersDone += 1;
  state.reputation += 1;
  state.stats.ordersFilled += 1;
  state.orders = state.orders.filter((o) => o.id !== orderId);
  const msg = `Order filled for ${order.customer}: +${order.reward} coins.`;
  addNote(state, msg, 'info');
  if (state.ordersDone >= FESTIVAL_GOAL_ORDERS || state.coins >= FESTIVAL_GOAL_COINS) {
    state.won = true;
  }
  return { ok: true, msg };
}

function rollWeather(state) {
  const r = state.rng();
  const season = seasonOf(state);
  // Summer leans to drought, spring to rain, autumn to mist.
  if (season.id === 'summer') {
    state.weather = r < 0.28 ? 'drought' : r < 0.5 ? 'clear' : r < 0.72 ? 'rain' : 'mist';
  } else if (season.id === 'spring') {
    state.weather = r < 0.42 ? 'rain' : r < 0.72 ? 'clear' : r < 0.88 ? 'mist' : 'drought';
  } else if (season.id === 'autumn') {
    state.weather = r < 0.32 ? 'mist' : r < 0.62 ? 'clear' : r < 0.82 ? 'rain' : 'drought';
  } else {
    state.weather = r < 0.36 ? 'mist' : r < 0.62 ? 'clear' : r < 0.82 ? 'rain' : 'drought';
  }
}

function killCrop(state, bed, reason, tip) {
  const crop = CROP_BY_ID[bed.cropId];
  bed.dead = crop.name;
  bed.cropId = null;
  bed.stage = 0; bed.growth = 0; bed.wiltDays = 0; bed.pest = null; bed.pestDays = 0;
  state.stats.lost += 1;
  addNote(state, `Bed ${bed.index + 1}: ${crop.name} ${reason} ${tip}`, 'bad');
}

// End the day: weather rolls, every crop drinks and grows (or wilts),
// pests arrive or bite, orders age. Returns the day's summary lines.
export function endDay(state) {
  state.dayLog = [];
  state.day += 1;
  if ((state.day - 1) % DAYS_PER_SEASON === 0) {
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS_PER_YEAR;
    if (state.seasonIndex === 0) state.year += 1;
    const s = seasonOf(state);
    state.dayLog.push(`A new season: ${s.name}. ${s.note}`);
    addNote(state, `Season changed to ${s.name} (${s.note})`, 'info');
  }
  rollWeather(state);
  const w = WEATHERS[state.weather];
  state.dayLog.push(`${w.icon} ${w.name} today. Moon: ${moonPhaseOf(state)}.`);

  for (const bed of state.beds) {
    if (!bed.tilled) continue;
    bed.moisture = Math.max(0, Math.min(100, bed.moisture + w.moisture - 12));
    if (bed.dead || !bed.cropId) continue;
    const crop = CROP_BY_ID[bed.cropId];
    const thirsty = bed.moisture < crop.water;
    // Pests: a new infestation, or an old one bites.
    if (!bed.pest && state.rng() < 0.12) {
      bed.pest = state.rng() < 0.6 ? 'aphids' : 'snails';
      bed.pestDays = 0;
      state.dayLog.push(`Bed ${bed.index + 1}: ${bed.pest} moved onto the ${crop.name}! Sweep them with the Bug Net.`);
      addNote(state, `Bed ${bed.index + 1}: ${bed.pest} on the ${crop.name}. Sweep them off before they eat it.`, 'bad');
    }
    if (bed.pest) {
      bed.pestDays += 1;
      if (bed.pestDays >= 2) {
        killCrop(state, bed, `was eaten by ${bed.pest}.`, 'Sweep pests the day they appear.');
        continue;
      }
    }
    if (thirsty) {
      bed.wiltDays += 1;
      if (bed.wiltDays >= 2) {
        killCrop(state, bed, `withered — the soil stayed dry for two days.`, 'Water every day, or plant thirsty crops in rainy seasons.');
        continue;
      }
      state.dayLog.push(`Bed ${bed.index + 1}: ${crop.name} is wilting (moisture ${Math.round(bed.moisture)}%). Water it!`);
    } else {
      bed.wiltDays = 0;
    }
    // Growth: one stage per day when watered; faster in its best season or
    // with a ROOTWEB companion beside it; mist helps a little.
    let gain = thirsty ? 0 : 1;
    if (gain > 0) {
      if (crop.bestSeason === seasonOf(state).id) gain += 1;
      if (companionBonus(state, bed)) gain += 1;
      if (state.weather === 'mist') gain += 0;
    }
    if (gain > 0) {
      bed.growth += gain;
      const need = Math.max(1, Math.round(crop.days / 1.2));
      const steps = Math.floor(bed.growth / need);
      if (steps > 0) {
        bed.growth = bed.growth % need;
        const before = bed.stage;
        bed.stage = Math.min(MAX_STAGE, bed.stage + steps);
        if (bed.stage === MAX_STAGE && before < MAX_STAGE) {
          state.dayLog.push(`Bed ${bed.index + 1}: ${crop.name} is RIPE — harvest it!`);
        }
      }
    }
  }

  // Orders age; an expired one leaves and a new one may arrive.
  for (const order of [...state.orders]) {
    order.deadline -= 1;
    if (order.deadline <= 0) {
      state.orders = state.orders.filter((o) => o.id !== order.id);
      addNote(state, `${order.customer}'s order expired — they bought elsewhere.`, 'bad');
    }
  }
  if (state.orders.length < 3 && state.rng() < 0.8) addOrder(state);

  if (state.day > DAYS_PER_SEASON * SEASONS_PER_YEAR) {
    state.day = 1;
    state.dayLog.push(`Year ${state.year} begins on the mountain.`);
  }
  return state.dayLog;
}

export function sellHarvest(state, cropId, qty = 1) {
  const have = state.harvest[cropId] ?? 0;
  if (have < qty) return false;
  state.harvest[cropId] -= qty;
  state.coins += CROP_BY_ID[cropId].sellPrice * qty;
  return true;
}
