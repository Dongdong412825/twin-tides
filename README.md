# twin-tides

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Dongdong412825/twin-tides/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Dongdong412825/twin-tides/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twin Tides** — an original underwater spot-the-difference game. Six hand-drawn
inline-SVG reefs (Coral Garden, Sunken Galleon, Kelp Cathedral, Turtle Bay,
Abyss Lanterns, Moonlit Lagoon), each drawn twice with nine quiet changes:
54 differences in all. Click either picture to mark a find, chain quick finds
for a combo multiplier up to ×5, spend hints on a golden ring, zoom in to pan
around the details, and finish fast with no mistakes for three stars.
Keyboard aiming, pause, restart, mutable WebAudio chimes and saved star
progress are all built in. One static file, no network, no libraries.

## Run it

```sh
# play: open game/index.html in a desktop browser
# hand in: build the dossier (Node 22.18+)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory, writes
`dossier.json` with the vendored make.fun library, and runs a self-check
(offline single file, 6 levels × 9 differences, screenshot format and size
caps, vendor file present) before reporting PASS/FAIL counts.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
