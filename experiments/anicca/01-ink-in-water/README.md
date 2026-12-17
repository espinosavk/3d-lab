# 01 · Ink in water

A single ink drop spreading through clear water, never settling. Dark ink on a light ground, calm and slow.

First study in the anicca series. Anicca is the Pali word for impermanence.

## How it works

Nothing is simulated. There is no fluid and no memory of the last frame. One flat plane faces the camera, and a shader decides the colour of each of its pixels from two inputs: where the pixel is, and what time it is.

1. **Noise.** A function that turns a position into a smooth random value. Close positions give close values, so it looks like soft hills.
2. **FBM.** Several layers of noise added together, each twice as fine and half as strong. Big shapes with small detail on top.
3. **Domain warping.** The main idea. Before measuring how far a pixel is from the centre, push its position around with noise. A circle drawn through bent space comes out as folds and tendrils. Do it twice and the folds get folds.
4. **Time as a third dimension.** The noise is 3D. The picture is a 2D slice moving slowly through it, so the shapes change in place and never repeat or drift.
5. **Distance to ink.** `smoothstep` turns the bent distance into density: 1 in the core, 0 in clear water, soft between.
6. **Colour.** Thin ink takes a cool wash colour, thick ink goes near black, and density blends that over the paper.

The drop spreads fast at first and slower after, then breathes forever.

## Files

- `src/main.js` sets up the scene from the kit and adds the plane.
- `src/ink-material.js` the shader, written in TSL, with the ideas commented line by line.

## Things to try

In `src/ink-material.js`, change a uniform and save. The page reloads.

- `flowSpeed` 0.035. Try 0.15 to see the motion plainly.
- `swirl` 0.6. Set it to 0 and the tendrils go. Set `curl` to 0 too and you get a plain soft circle: the shape before any warping.
- `size` 0.85. The radius of the spread drop.
- In `fbm`, change the octave counts (3 and 4) to 1 and watch the detail vanish.

## Run

From the repo root: `npm run dev:ink`, then open http://localhost:4330. Add `?webgl` to test the WebGL 2 fallback.
