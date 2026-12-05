# Draw the Cutest Puppy

[![make.fun](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![rank](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/cunong05/draw-cutest-puppy/rank.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/leaderboard)
[![reward](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/cunong05/draw-cutest-puppy/reward.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

A program that draws ONE image of the cutest puppy — entirely in code. No photos, no network, no dependencies: a tiny software rasterizer (2×2 supersampling) paints a big-headed golden puppy with floppy brown ears, huge sparkling eyes, a heart-shaped nose, a happy open smile with its tongue out, blush cheeks, a red bow, floating hearts and paw prints — then a hand-rolled PNG encoder writes the result.

![The cutest puppy](output/entry.png)

## Run it

Requires Node.js 18+ (tested on Node 24). No install step, no network.

```sh
node draw-puppy.mjs
# writes output/entry.png (1024 x 1024)
```

## How it works

- `draw-puppy.mjs` — the whole program: gradient background with sun rays and polka dots, procedural puppy (body, floppy ears, head, muzzle, eyes, nose, mouth, tongue, bow, paws), floating hearts and paw prints, then downsampling and PNG encoding via Node's built-in `zlib`.
- `output/entry.png` — the generated entry image.

## Bounty

[Draw the Cutest Puppy](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8) on make.fun — $2 USDC, judged by an AI judge comparing images in pairs (cuteness first, then craft, originality, theme fit).

Built with [make.fun](https://make.fun/?ref=4w89k05q) — referral `4w89k05q`.
