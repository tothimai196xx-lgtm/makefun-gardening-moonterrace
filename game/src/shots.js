// MOONTERRACE screenshot staging: ?shot=cover|summer|harvest|winter builds a
// fixed, deterministic garden state so each screenshot shows the game at its
// best — beds at several growth stages, the watering can in hand, seed and
// harvest inventories, and the MOONPHASE season calendar on screen.

import { CROP_BY_ID } from './crops.js';
import { addOrder } from './world.js';

function setBed(state, index, cropId, stage, moisture = 70) {
  const bed = state.beds[index];
  bed.tilled = true;
  bed.moisture = moisture;
  bed.cropId = cropId;
  bed.stage = stage;
  bed.growth = 0;
  bed.wiltDays = 0;
  bed.pest = null;
  bed.pestDays = 0;
  bed.dead = null;
}

function clearAll(state) {
  for (const bed of state.beds) {
    bed.tilled = false; bed.moisture = 30; bed.cropId = null; bed.stage = 0;
    bed.growth = 0; bed.wiltDays = 0; bed.pest = null; bed.pestDays = 0; bed.dead = null;
  }
  state.orders = [];
  state.notes = [];
}

export function applyShot(state, name) {
  clearAll(state);
  state.selectedTool = 'can';
  state.screen = 'play';
  if (name === 'cover') {
    // Spring, day 3: beds at seed, sprout, young, growing and ripe stages.
    state.day = 3; state.year = 1; state.seasonIndex = 0; state.weather = 'rain';
    state.coins = 86; state.ordersDone = 2; state.reputation = 2;
    state.seeds = { starbean: 4, dewlettuce: 3, cloudrice: 2, moonmelon: 1, sunpepper: 2, nighttomato: 1, mistberry: 2, embergourd: 1, goldpumpkin: 0, frostcarrot: 2 };
    state.harvest = { starbean: 3, dewlettuce: 2, cloudrice: 0, moonmelon: 0, sunpepper: 1, nighttomato: 0, mistberry: 0, embergourd: 0, goldpumpkin: 0, frostcarrot: 0 };
    setBed(state, 0, 'starbean', 5, 80);      // ripe, glowing
    setBed(state, 1, 'cloudrice', 3, 75);
    setBed(state, 2, 'dewlettuce', 1, 65);
    setBed(state, 3, 'moonmelon', 0, 70);
    setBed(state, 4, 'starbean', 2, 60);
    setBed(state, 5, 'cloudrice', 4, 85);
    setBed(state, 6, 'dewlettuce', 5, 78);
    setBed(state, 7, 'moonmelon', 2, 55);
    state.beds[8].tilled = true; state.beds[8].moisture = 40;
    state.beds[9].tilled = true; state.beds[9].moisture = 30;
    state.beds[10].tilled = true; state.beds[10].moisture = 45;
    setBed(state, 11, 'starbean', 4, 72);
    state.beds[5].pest = 'aphids';
    state.notes = [
      { day: 3, text: 'Bed 6: aphids on the Cloudrice. Sweep them off before they eat it.', kind: 'bad' },
      { day: 3, text: 'Rain today — every bed drank for free. RAINCALL is kind in spring.', kind: 'info' },
      { day: 2, text: 'Starbean + Moonmelon side by side: ROOTWEB is feeding them both.', kind: 'info' },
    ];
    addOrder(state); addOrder(state); addOrder(state);
  } else if (name === 'summer') {
    // Summer, day 12: sun-loving crops ripe, one wilting in the drought.
    state.day = 12; state.year = 1; state.seasonIndex = 1; state.weather = 'drought';
    state.coins = 214; state.ordersDone = 5; state.reputation = 5;
    state.seeds = { starbean: 2, dewlettuce: 1, cloudrice: 2, moonmelon: 3, sunpepper: 4, nighttomato: 3, mistberry: 1, embergourd: 2, goldpumpkin: 1, frostcarrot: 0 };
    state.harvest = { starbean: 2, dewlettuce: 0, cloudrice: 4, moonmelon: 2, sunpepper: 5, nighttomato: 3, mistberry: 0, embergourd: 0, goldpumpkin: 0, frostcarrot: 0 };
    setBed(state, 0, 'moonmelon', 5, 62);
    setBed(state, 1, 'sunpepper', 5, 58);
    setBed(state, 2, 'nighttomato', 5, 60);
    setBed(state, 3, 'moonmelon', 4, 55);
    setBed(state, 4, 'sunpepper', 3, 48);
    setBed(state, 5, 'nighttomato', 4, 52);
    setBed(state, 6, 'moonmelon', 2, 40);
    setBed(state, 7, 'sunpepper', 5, 66);
    setBed(state, 8, 'dewlettuce', 1, 22);
    state.beds[8].wiltDays = 1;
    setBed(state, 9, 'starbean', 5, 70);
    setBed(state, 10, 'cloudrice', 3, 50);
    setBed(state, 11, 'nighttomato', 2, 45);
    state.notes = [
      { day: 12, text: 'Bed 9: Dewlettuce is wilting (moisture 22%). Water it!', kind: 'bad' },
      { day: 11, text: 'Sunblaze drought: moisture drains fast. Water every day.', kind: 'info' },
      { day: 11, text: 'Order filled for Chef Bao: +34 coins.', kind: 'info' },
    ];
    addOrder(state); addOrder(state); addOrder(state);
  } else if (name === 'harvest') {
    // Autumn, day 20: festival crops heavy, basket full, orders nearly done.
    state.day = 20; state.year = 1; state.seasonIndex = 2; state.weather = 'mist';
    state.coins = 412; state.ordersDone = 10; state.reputation = 10;
    state.seeds = { starbean: 1, dewlettuce: 0, cloudrice: 1, moonmelon: 1, sunpepper: 1, nighttomato: 1, mistberry: 4, embergourd: 3, goldpumpkin: 2, frostcarrot: 1 };
    state.harvest = { starbean: 1, dewlettuce: 0, cloudrice: 3, moonmelon: 4, sunpepper: 2, nighttomato: 2, mistberry: 6, embergourd: 3, goldpumpkin: 2, frostcarrot: 0 };
    setBed(state, 0, 'goldpumpkin', 5, 74);
    setBed(state, 1, 'embergourd', 5, 70);
    setBed(state, 2, 'mistberry', 5, 78);
    setBed(state, 3, 'goldpumpkin', 4, 66);
    setBed(state, 4, 'embergourd', 3, 62);
    setBed(state, 5, 'mistberry', 4, 72);
    setBed(state, 6, 'goldpumpkin', 2, 58);
    setBed(state, 7, 'mistberry', 5, 76);
    setBed(state, 8, 'embergourd', 5, 70);
    setBed(state, 9, 'mistberry', 3, 64);
    setBed(state, 10, 'goldpumpkin', 5, 72);
    setBed(state, 11, 'mistberry', 2, 60);
    state.notes = [
      { day: 20, text: 'Emberfall fog is sweetening the Mistberries. Best harvest season.', kind: 'info' },
      { day: 19, text: 'Order filled for Trader Minh: +46 coins. Two orders to the festival!', kind: 'info' },
      { day: 18, text: 'ROOTWEB: Mistberry + Embergourd pairs are a stage ahead.', kind: 'info' },
    ];
    addOrder(state); addOrder(state); addOrder(state);
  } else if (name === 'winter') {
    // Winter, day 26: frost, full moon, only Frostcarrot thrives; a dead bed shows the cost.
    state.day = 26; state.year = 1; state.seasonIndex = 3; state.weather = 'mist';
    state.coins = 468; state.ordersDone = 11; state.reputation = 11;
    state.seeds = { starbean: 0, dewlettuce: 0, cloudrice: 0, moonmelon: 0, sunpepper: 0, nighttomato: 0, mistberry: 1, embergourd: 1, goldpumpkin: 0, frostcarrot: 5 };
    state.harvest = { starbean: 0, dewlettuce: 0, cloudrice: 0, moonmelon: 1, sunpepper: 0, nighttomato: 0, mistberry: 2, embergourd: 1, goldpumpkin: 1, frostcarrot: 4 };
    setBed(state, 0, 'frostcarrot', 5, 68);
    setBed(state, 1, 'frostcarrot', 4, 62);
    setBed(state, 2, 'frostcarrot', 3, 58);
    setBed(state, 3, 'frostcarrot', 5, 70);
    setBed(state, 4, 'frostcarrot', 2, 55);
    setBed(state, 5, 'frostcarrot', 4, 64);
    setBed(state, 6, 'frostcarrot', 1, 50);
    setBed(state, 7, 'frostcarrot', 5, 66);
    state.beds[8].tilled = true; state.beds[8].moisture = 30;
    state.beds[8].dead = 'Sunpepper';
    state.beds[9].tilled = true; state.beds[9].moisture = 35;
    setBed(state, 10, 'mistberry', 4, 60);
    setBed(state, 11, 'frostcarrot', 3, 57);
    state.notes = [
      { day: 26, text: 'Bed 9: Sunpepper withered — the soil stayed dry for two days. Water every day, or plant thirsty crops in rainy seasons.', kind: 'bad' },
      { day: 25, text: 'Frostveil: cold and slow. Only Frostcarrot thrives.', kind: 'info' },
      { day: 24, text: 'Full Moon tonight. One order to the Harvest Festival!', kind: 'info' },
    ];
    addOrder(state); addOrder(state); addOrder(state);
  }
  return state;
}

export const SHOT_NAMES = ['cover', 'summer', 'harvest', 'winter'];
