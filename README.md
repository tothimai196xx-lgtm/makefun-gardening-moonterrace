# MOONTERRACE — 12 beds, 10 crops, 4 seasons, 1 misty mountain

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/tothimai196xx-lgtm/makefun-gardening-moonterrace/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/tothimai196xx-lgtm/makefun-gardening-moonterrace/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game on a misty mountain, built for the
[make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).
You are the keeper of **Moonterrace** — twelve terraces cut into a mountain
that never quite clears of fog. Plant, water, harvest, fill market orders,
and reach the **Harvest Festival** before the year runs out.

## The garden

Three named systems run the mountain:

- **RAINCALL weather** — every morning rolls Clear, Rain, Mist or Drought.
  Rain waters every bed for free; drought drains moisture fast. Summer
  leans to drought, spring to rain, autumn to mist.
- **MOONPHASE calendar** — 4 seasons × 7 days = a 28-day year, with 8 moon
  phases. Every crop has a best season and grows twice as fast in it.
- **ROOTWEB companion planting** — 6 companion pairs planted side by side
  grow one stage faster a day. The pairs are printed on the seed pouch so
  you can plan the beds.

## Numbers

- **12 terraced beds** (3 tiers × 4), each with its own soil moisture
- **10 crops** — Starbean, Dewlettuce, Cloudrice, Moonmelon, Sunpepper,
  Nighttomato, Mistberry, Embergourd, Goldpumpkin, Frostcarrot — each with
  its own days-to-ripe (2–5), water need, seed price and sell price
- **6 growth stages** — Seed, Sprout, Young, Growing, Mature, Ripe — every
  stage drawn differently, ripe crops glowing gold
- **6 market customers** with orders (2–4 crops each, 2–4 day deadlines);
  3 orders active at a time
- **5 tools** — Hoe, Trowel, Watering Can, Bug Net, Shovel
- **2 pests** — aphids and snails; they eat a crop in two days if you do
  not sweep them off
- **Festival goal:** 500 coins or 12 filled orders

## Failure has a reason

A crop left dry for two days withers; a pest left alone eats its crop.
Every death is written into the **Field Notes** with the cause and one
honest tip for next time — "withered, the soil stayed dry for two days:
water every day, or plant thirsty crops in rainy seasons."

## How to play

| Key / mouse | Action |
| --- | --- |
| 1 / Hoe | Till a wild bed so it can be planted |
| 2 / Trowel | Plant the selected seed in a tilled bed |
| 3 / Watering Can | Water a bed (+35 moisture); crops only grow when wet enough |
| 4 / Bug Net | Sweep aphids and snails off a bed |
| 5 / Shovel | Clear a dead crop so the bed can be used again |
| Click a ripe crop | Harvest it into your basket (any tool) |
| Click a seed + Buy | Buy seeds from the seed pouch |
| Deliver button | Fill a market order from your harvest basket |
| Space / End Day | End the day: weather rolls, crops grow or wilt |
| ? | Help |

## Run it

```sh
node serve.ts
# open http://localhost:8080
# screenshot staging: http://localhost:8080/?shot=cover (also summer, harvest, winter)
```

Static files only — `game/index.html` plus ES modules under `game/src/`,
no build step, no network request. Sound is synthesized live with
WebAudio; all art is drawn on canvas. Original work: no copied names,
characters, art or music.

## Layout

```
game/
  index.html          page + DOM HUD (calendar, seed pouch, basket, orders, notes)
  styles.css          dusk-mist palette
  src/
    main.js           boot, loop, screens, screenshot staging
    crops.js          10 crops, ROOTWEB pairs, seasons, weather, customers, tools
    world.js          terraces, MOONPHASE calendar, RAINCALL, growth, pests, orders
    render.js         mountain, moon, mist, beds, plants at 6 stages, watering can
    input.js          mouse clicks, keyboard shortcuts
    ui.js             seed pouch, harvest basket, orders, field notes, toasts
    audio.js          synthesized WebAudio sounds
    shots.js          deterministic ?shot= states for the screenshots
main.ts               hands game/ + screenshots/ to the grader
serve.ts              local static server
vendor/makefun-game.ts  make.fun dossier library (kit copy, unchanged)
```

## Screenshots

`1-cover.jpg` is the cover (spring, beds at five growth stages, watering
can in hand), then `2-summer.jpg` (drought, ripe sun crops, one wilting
bed), `3-harvest.jpg` (autumn festival crops, full basket) and
`4-winter.jpg` (frost, full moon, a dead bed and the reason why). All four
are real renders of the game's own code, staged with `?shot=`.

## License

MIT — see `LICENSE`.
