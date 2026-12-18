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

Open **Controls** in the top right corner of the page. Every slider and toggle says what it does.

- Turn off **Bend 1**. The big tendrils go.
- Turn off **Bend 2** as well. The ink is a plain circle: the shape before any warping. The streaks are still there, because they come from a separate noise value.
- Turn off **Streaks** and **Fade** too. What is left is the bare idea: a soft circle that grows.
- Set **Lifetime** to 8 to watch a whole life quickly.
- Push **Flow speed** to 0.3. The ink wanders, but nothing carries it in one direction.
- **Pause** freezes a drop so you can change a value on a still picture. **New drop** starts the next one.

Two things the panel cannot change, because they are built into the shader when the page loads. Edit them in `src/ink-material.js`:

- The power in `fade` (1.25). Higher and the ink thins sooner.
- The octave counts in `fbm` (3 and 4). Set them to 1 and watch the detail vanish.

## Run

From the repo root: `npm run dev:ink`, then open http://localhost:4330.

- Add `?webgl` to test the WebGL 2 path.
- Add `?fallback` to see the still image shown when a browser has no 3D.

On the lab site it lives at `/anicca/01-ink-in-water/`.
