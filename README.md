# Mothlight — a moth's night shift

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/pumagin/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/pumagin/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

You are a little luna moth on the night shift in a moonflower garden.
Sip the glowing moonflowers to score, chain sips into a combo, dodge
the bats, mind the spider webs — and survive as many nights as you can.

## How to play

- **Move:** arrow keys / WASD / mouse (the moth steers toward the pointer)
- **Sip:** fly through a glowing moonflower — +10 × your combo
- **Bats:** touching one costs a wing and breaks your combo; 3 wings, then the light fades
- **Webs** (from Night 2): flying through one slows you to half speed
- **Dewdrops** mend a lost wing · **Moonpetals** grant 8 seconds of moonshield (bats bounce off)
- **Nights:** each night lasts 45 seconds; surviving one pays a dawn bonus and the next night brings more, faster bats
- **P** pause · **M** mute · **R** restart after game over

## The game

- `game/index.html` — the page; `game/src/main.js` — loop and state machine
- `game/src/moth.js` — the player · `game/src/flowers.js` — moonflowers
- `game/src/bats.js` — the hunters · `game/src/webs.js` — spider webs
- `game/src/pickups.js` — dewdrops and moonpetals · `game/src/particles.js` — sparks and score popups
- `game/src/audio.js` — WebAudio chimes (no audio files) · `game/src/hud.js` — score, wings, night
- `game/src/input.js` — keyboard and mouse · `game/src/rng.js` — seeded RNG

Static files only — no build step, no network requests. Serve `game/`
with any static server and open `index.html` in desktop Chrome.
`?shot=start|play|night3|end&seed=1` stages a fixed scene for screenshots.

## Entry

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=z9221bm1&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
