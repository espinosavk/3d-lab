# 01 · Ink in water

A single ink drop lands in clear water, spreads, and dissipates. Then another. Dark ink on a light ground, calm and slow.

First study in the anicca series. Anicca is the Pali word for impermanence.

## How it works

Nothing is simulated. There is no fluid and no memory of the last frame. One flat plane faces the camera, and a shader decides the colour of each of its pixels from two inputs: where the pixel is, and what time it is.

1. **Noise.** A function that turns a position into a smooth random value. Close positions give close values, so it looks like soft hills.
2. **FBM.** Several layers of noise added together, each twice as fine and half as strong. Big shapes with small detail on top.
3. **Domain warping.** The main idea. Before measuring how far a pixel is from the centre, push its position around with noise. A circle drawn through bent space comes out as folds and tendrils. Do it twice and the folds get folds.
4. **Time as a third dimension.** The noise is 3D. The picture is a 2D slice moving slowly through it, so the shapes change in place and never drift.
5. **Distance to ink.** `smoothstep` turns the bent distance into density: 1 in the core, 0 in clear water, soft between.
6. **A lifetime.** A clock starts at 0 on the first frame, so the first drop lands as you arrive. `fract(clock / lifetime)` gives each drop an age from 0 to 1, then starts over. The radius grows with the square root of age, the way diffusion does: fast, then slow.
7. **Dissipating.** The same ink covers more and more water, so it thins. A fade falls from 1 to 0 with age, and the streaks cut deeper until only wisps are left. At age 1 the water is clear, and the next drop lands in a different part of the noise.
8. **Colour.** Thin ink takes a cool wash colour, thick ink goes near black, and density blends that over the paper.

## Files

- `src/main.js` sets up the scene from the kit, adds the plane, and runs the clock.
- `src/ink-material.js` the shader, written in TSL, with the ideas commented line by line.

## Things to try

In `src/ink-material.js`, change a uniform and save. The page reloads.

- `lifetime` 40. Seconds from landing to clear water. Try 8 to watch the whole life quickly.
- `flowSpeed` 0.035. Try 0.15 to see the water's motion plainly.
- `swirl` 0.6. Set it to 0 and the tendrils go. Set `curl` to 0 too and you get a plain soft circle that grows and fades: the shape before any warping.
- `size` 1.15. How wide the ink is when it vanishes.
- The power in `fade` (1.25). Higher and the ink thins sooner. Lower and it stays dark longer.
- In `fbm`, change the octave counts (3 and 4) to 1 and watch the detail vanish.

## Run

From the repo root: `npm run dev:ink`, then open http://localhost:4330.

- Add `?webgl` to test the WebGL 2 path.
- Add `?fallback` to see the still image shown when a browser has no 3D.

On the lab site it lives at `/anicca/01-ink-in-water/`.
