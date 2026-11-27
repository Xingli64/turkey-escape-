[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![entry rank](https://make.fun/badge/turkey-run-game-01/Xingli64/turkey-escape-/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![entry reward](https://make.fun/badge/turkey-run-game-01/Xingli64/turkey-escape-/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble Run — The Great Turkey Escape

A side-scrolling escape runner for make.fun's
[Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01)
bounty. One self-contained HTML file, vanilla JavaScript and Canvas 2D —
no build step, no assets, no network. Open `game/index.html` in a desktop
browser and run.

## The game

It is Thanksgiving eve. The oven is lit, the farmer is coming, and Gus the
turkey has other plans. Sprint **1,500 metres** from the barnyard, through
the cornfield and past the farmhouse kitchen to the Freedom Forest — while
the farmer gains on you from behind the whole way.

- **Jump and double-jump** fences, hay bales, mud puddles, farm dogs,
  farmhands and the flaming ROAST-O-MATIC oven.
- **Duck** under the swinging carving knives.
- **Grab corn** (+25, golden corn +100) to push the farmer back; every
  clean jump buys a little distance too. Mud costs momentum instead of a
  heart — and lets him close in.
- **Three hearts.** Lose them all, or let the farmer's hands reach you,
  and it is gravy: a caught screen with your score, distance, corn and
  time. Reach the forest for the escaped screen and a 1–3 star rating.
- The run speeds up as you go, the scenery and the dangers change with
  each of the three zones, and your best score and distance are kept in
  `localStorage`.

## Controls

| Input | Action |
| --- | --- |
| Space / W / ↑ / click | Jump (press again mid-air for a double jump) |
| ↓ / S | Duck — and fast-fall while airborne |
| P | Pause |
| M | Mute the WebAudio bleeps |
| Enter / buttons | Start and restart |

## Screenshots

![Title screen](screenshots/1-title.jpg)
![Mid-run in the cornfield](screenshots/2-run.jpg)
![The kitchen yard: knife, oven and the farmer close behind](screenshots/3-danger.jpg)
![Caught — the end screen](screenshots/4-caught.jpg)

## Running it locally

```sh
node serve.ts            # serves game/ at http://localhost:8080
node main.ts             # validates the entry and writes out/dossier.json
                         # (MAKEFUN_OUTPUT_DIR overrides the output dir)
```

`main.ts` is the hand-in program: it checks the entry against the
competition's gate caps, copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with `vendor/makefun-game.ts` (copied
from the bounty kit unchanged).

## License

MIT © 2026 Xingli64 — see [LICENSE](LICENSE).
