// MOONTERRACE crop catalogue: 10 crops, each with its own schedule, season and price.
// A crop pays off on its own clock; the choice is always "plant now" vs "wait for its season".

export const CROPS = [
  { id: 'starbean',   name: 'Starbean',    color: '#8fd14f', fruit: '#e8f7a0', days: 2, water: 25, seedPrice: 4,  sellPrice: 10, bestSeason: 'spring', blurb: 'Fast and forgiving. The first crop every terrace keeper learns.' },
  { id: 'dewlettuce', name: 'Dewlettuce',  color: '#7fd08a', fruit: '#c9f2c0', days: 2, water: 30, seedPrice: 3,  sellPrice: 8,  bestSeason: 'spring', blurb: 'Drinks the morning mist. Wilts fast in a drought.' },
  { id: 'cloudrice',  name: 'Cloudrice',   color: '#e8e0b0', fruit: '#fff7d0', days: 3, water: 40, seedPrice: 6,  sellPrice: 14, bestSeason: 'spring', blurb: 'Loves standing water. Rain days are its feast days.' },
  { id: 'moonmelon',  name: 'Moonmelon',   color: '#5ec98a', fruit: '#b8f2c8', days: 4, water: 35, seedPrice: 12, sellPrice: 30, bestSeason: 'summer', blurb: 'Fat pale melons that glow faintly on moonlit nights.' },
  { id: 'sunpepper',  name: 'Sunpepper',   color: '#e07a3f', fruit: '#ff9a4d', days: 3, water: 30, seedPrice: 7,  sellPrice: 18, bestSeason: 'summer', blurb: 'Hot as a noon terrace. Drought only makes it hotter.' },
  { id: 'nighttomato',name: 'Nighttomato', color: '#c94f6d', fruit: '#ff6b8a', days: 3, water: 30, seedPrice: 8,  sellPrice: 22, bestSeason: 'summer', blurb: 'Ripens after dark. Pick it by lantern light.' },
  { id: 'mistberry',  name: 'Mistberry',   color: '#8a6fd0', fruit: '#b79aff', days: 3, water: 35, seedPrice: 8,  sellPrice: 20, bestSeason: 'autumn', blurb: 'Purple berries that only sweeten in autumn fog.' },
  { id: 'embergourd', name: 'Embergourd',  color: '#d08a2e', fruit: '#ffb347', days: 5, water: 30, seedPrice: 10, sellPrice: 28, bestSeason: 'autumn', blurb: 'Slow, heavy, worth the wait. The festival gourd.' },
  { id: 'goldpumpkin',name: 'Goldpumpkin', color: '#e0a52e', fruit: '#ffd24d', days: 5, water: 35, seedPrice: 14, sellPrice: 40, bestSeason: 'autumn', blurb: 'The richest crop on the mountain. Five long days.' },
  { id: 'frostcarrot',name: 'Frostcarrot',  color: '#e08a3f', fruit: '#ffab5e', days: 4, water: 25, seedPrice: 6,  sellPrice: 16, bestSeason: 'winter', blurb: 'Sweetens in the cold. The only crop that loves Frostveil.' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// ROOTWEB companion planting: neighbours from a pair grow one extra stage a day.
// Six pairs, printed on the seed pouch so the player can plan the beds.
export const COMPANIONS = [
  ['starbean', 'moonmelon'],
  ['cloudrice', 'dewlettuce'],
  ['mistberry', 'embergourd'],
  ['sunpepper', 'nighttomato'],
  ['frostcarrot', 'goldpumpkin'],
  ['moonmelon', 'nighttomato'],
];

export function companionOf(cropId) {
  const out = [];
  for (const [a, b] of COMPANIONS) {
    if (a === cropId) out.push(b);
    else if (b === cropId) out.push(a);
  }
  return out;
}

// MOONPHASE calendar: 4 seasons, 7 days each, 28 days a year.
export const SEASONS = [
  { id: 'spring', name: 'Sproutmoon', icon: '🌱', tint: '#8fd14f', note: 'Rain is kind. Everything sprouts fast.' },
  { id: 'summer', name: 'Sunblaze',   icon: '☀️', tint: '#ffd24d', note: 'Drought stalks the terraces. Water every day.' },
  { id: 'autumn', name: 'Emberfall',  icon: '🍂', tint: '#e07a3f', note: 'Fog sweetens the berries. Best harvest season.' },
  { id: 'winter', name: 'Frostveil',  icon: '❄️', tint: '#9fc4e8', note: 'Cold and slow. Only Frostcarrot thrives.' },
];

export const MOON_PHASES = ['New Moon', 'Crescent', 'Half Moon', 'Gibbous', 'Full Moon', 'Gibbous', 'Half Moon', 'Crescent'];

// RAINCALL weather: rolled every morning. Rain waters every bed for free;
// Mist feeds a little; Drought drains moisture fast.
export const WEATHERS = {
  clear:   { name: 'Clear',   icon: '☀️', moisture: 0,   growth: 0 },
  rain:    { name: 'Rain',    icon: '🌧️', moisture: 45,  growth: 0 },
  mist:    { name: 'Mist',    icon: '☁', moisture: 15,  growth: 1 },
  drought: { name: 'Drought', icon: '♨', moisture: -30, growth: 0 },
};

export const CUSTOMERS = [
  { name: 'Mama Linh',   want: 'moonmelon',   quote: 'Moonmelons for my granddaughter’s birthday soup.' },
  { name: 'Old Tam',     want: 'cloudrice',   quote: 'Rice for the temple offering. No hurry, but no delay.' },
  { name: 'Chef Bao',    want: 'nighttomato', quote: 'Night tomatoes, picked dark. My lantern stew needs them.' },
  { name: 'Aunt Hoa',    want: 'mistberry',  quote: 'Mistberries for jam. The foggier the better.' },
  { name: 'Trader Minh', want: 'goldpumpkin', quote: 'Gold pumpkins sell themselves down in the valley.' },
  { name: 'Sister Ngoc', want: 'frostcarrot', quote: 'Frost carrots for the winter festival table.' },
];

export const TOOLS = [
  { id: 'hoe',   name: 'Hoe',          icon: '⛏️', key: '1', hint: 'Till a wild bed so it can be planted' },
  { id: 'trowel',name: 'Trowel',       icon: '🌱', key: '2', hint: 'Plant the selected seed in a tilled bed' },
  { id: 'can',   name: 'Watering Can', icon: '🚿', key: '3', hint: 'Water a bed: +35 moisture. Crops drink every day' },
  { id: 'net',   name: 'Bug Net',      icon: '🕸️', key: '4', hint: 'Sweep aphids and snails off a bed' },
  { id: 'shovel',name: 'Shovel',       icon: '🪏', key: '5', hint: 'Clear a dead crop so the bed can be used again' },
];

export const FESTIVAL_GOAL_COINS = 500;
export const FESTIVAL_GOAL_ORDERS = 12;
export const BED_COUNT = 12;
export const DAYS_PER_SEASON = 7;
export const SEASONS_PER_YEAR = 4;
