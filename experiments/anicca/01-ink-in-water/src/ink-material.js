// The ink: a material whose colour is computed per pixel by a shader.
//
// THE BIG IDEA
// Nothing is simulated here. No fluid, no particles, no memory of the last
// frame. For every pixel, on every frame, the shader answers one question:
// "how much ink is at this spot, at this moment?" It answers with maths
// alone. The picture moves because time is one of the inputs.
//
// WHAT TSL IS
// TSL (Three Shading Language) is JavaScript that describes a shader.
// A line like `a.mul(b)` does not multiply anything now. It adds a
// "multiply" node to a graph. Three.js later turns that graph into real
// shader code (WGSL for WebGPU, GLSL for WebGL) and the graphics card runs
// it for every pixel. So this file runs once. The shader it builds runs
// millions of times a second.

import { MeshBasicNodeMaterial } from 'three/webgpu';
import {
  color,
  float,
  floor,
  fract,
  length,
  mix,
  mx_noise_vec3,
  positionLocal,
  smoothstep,
  sqrt,
  uniform,
  vec3,
} from 'three/tsl';

// --- Noise, and fbm ---------------------------------------------------------
//
// NOISE is a function that takes a position and returns a smooth random
// value. Close positions give close values, so it looks like hills, not
// static. `mx_noise_vec3` is Perlin noise. It returns three unrelated values
// at once (x, y, z), each roughly between -1 and 1.
//
// One layer of noise looks like soft blobs. Real smoke and ink have big
// shapes AND small detail. FBM (fractal Brownian motion) gets there by
// adding layers, called octaves. Each octave is twice as fine (frequency x2)
// and half as strong (amplitude x0.5).
//
// The `for` loop below is plain JavaScript. It runs once, while the shader
// is being built, and leaves `octaves` noise nodes chained in the graph.
function fbm(position, octaves) {
  let sum = vec3(0);
  let frequency = 1;
  let amplitude = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum = sum.add(mx_noise_vec3(position.mul(frequency)).mul(amplitude));
    frequency *= 2;
    amplitude *= 0.5;
  }
  return sum;
}

/**
 * @param {object} [options]
 * @param {string} [options.paper] Colour of the clear water.
 * @param {string} [options.ink]   Colour of the ink where it is thickest.
 * @param {string} [options.wash]  Colour of the ink where it is thin.
 */
export function createInkMaterial({
  paper = '#f2eee6',
  ink = '#14161d',
  wash = '#3b4a63',
} = {}) {
  // UNIFORMS are values JavaScript can change while the shader runs,
  // without rebuilding it. Change `.value` on any of these to tune the look.
  const uniforms = {
    clock: uniform(0), // seconds since the first frame. main.js advances it.
    lifetime: uniform(40), // seconds from a drop landing to clear water
    flowSpeed: uniform(0.035), // how fast the water moves. Small = calm.
    swirl: uniform(0.6), // how far the large currents push the ink
    curl: uniform(0.26), // how far the small currents push it
    size: uniform(1.15), // radius the ink reaches just as it vanishes

    // Switches for the controls panel. 1 is on, 0 is off. A shader has no
    // "if this is switched off, skip it". Instead we multiply by the switch,
    // or blend with `mix`, so 0 cancels the effect and 1 leaves it whole.
    bendOne: uniform(1), // the large currents
    bendTwo: uniform(1), // the small eddies
    streaksOn: uniform(1), // streaks tearing the ink into wisps
    fadeOn: uniform(1), // the ink thinning as it ages
  };

  // `positionLocal` is the pixel's position on the plane, before the plane
  // is moved or the camera looks at it. The plane's centre is (0, 0).
  // Because it is tied to the plane, the ink stays put when you orbit.
  const p = positionLocal.xy;

  // --- The life of one drop -------------------------------------------------
  // `clock` is seconds since the first frame was drawn. TSL has a built-in
  // `time`, but it starts counting before the page is ready, so the first
  // drop would already be partly spread when it appears. Our own clock
  // starts at exactly 0, so the first drop lands as you arrive.
  const time = uniforms.clock;

  // Dividing by the lifetime counts drops: 0.5 is halfway through the first
  // drop, 2.25 is a quarter of the way through the third.
  const drops = time.div(uniforms.lifetime);

  // `fract` keeps only the part after the decimal point. So `age` runs from
  // 0 (the drop lands) to 1 (the drop is gone), then snaps back to 0 and
  // the next drop lands. The ink is fully clear at that moment, so the snap
  // is never seen.
  const age = fract(drops);

  // `floor` keeps the whole number: which drop this is. We use it to move
  // each drop to a different part of the noise, so no two drops look alike.
  const seed = floor(drops).mul(17.3);

  // Real ink spreads by diffusion: fast at first, then slower and slower.
  // A square root has exactly that shape.
  const spread = sqrt(age);

  // The water's own slow motion. It is the third coordinate of the noise:
  // imagine a block of noise, and the picture is a slice moving slowly
  // through it. The noise itself never scrolls in one direction. The ink can
  // still wander, because the push at its centre keeps changing.
  const t = time.mul(uniforms.flowSpeed).add(seed);

  // --- Domain warping -------------------------------------------------------
  // The heart of the effect. A plain circle is boring. So before we ask
  // "how far is this pixel from the centre?", we push the pixel's position
  // around with noise. The circle is drawn through bent space, and comes out
  // as tendrils and folds. Bend the result again and the folds get folds.

  // First bend: large, lazy currents. A fresh drop is still tight and round,
  // so the bend starts weak and strengthens as the drop spreads.
  const current = fbm(vec3(p.mul(1.3), t), 3);
  const bentOnce = p.add(current.xy.mul(uniforms.swirl).mul(uniforms.bendOne).mul(spread.add(0.1)));

  // Second bend: smaller, slightly quicker eddies, sampled at the
  // already-bent position. The added 7.3 just moves us to another part of
  // the noise, so the two bends do not line up.
  const eddies = fbm(vec3(bentOnce.mul(2.6).add(7.3), t.mul(1.4)), 4);
  const bentTwice = bentOnce.add(eddies.xy.mul(uniforms.curl).mul(uniforms.bendTwo).mul(spread.add(0.1)));

  // --- From distance to ink -------------------------------------------------
  // Distance from the centre, measured in the bent space.
  const distance = length(bentTwice);

  // The drop lands small and widens for its whole life.
  const radius = mix(0.06, uniforms.size, spread);

  // `smoothstep(a, b, x)` is 0 below a, 1 above b, and a soft ramp between.
  // Flipped (1 minus), it gives 1 in the thick core and 0 in clear water.
  const body = float(1).sub(smoothstep(radius.mul(0.3), radius, distance));

  // The third noise value, unused until now, tears the ink into streaks.
  // Noise sits around 0, so we stretch it and shift it up, then clamp it
  // into 0 to 1. A fresh drop is solid. As it spreads the streaks cut
  // deeper, and the ink breaks into wisps.
  const streaks = eddies.z.mul(1.6).add(0.5).clamp(0, 1);
  const wisps = mix(1, mix(mix(1, 0.2, spread), 1, streaks), uniforms.streaksOn);

  // DISSIPATING. The same ink is covering more and more water, so it must
  // get thinner everywhere. `fade` falls from 1 to 0 over the drop's life.
  // The power makes it drop quickly at first, then linger as a faint haze.
  const fade = mix(1, float(1).sub(age).pow(1.25), uniforms.fadeOn);

  // The drop arrives over the first moment instead of popping in.
  const arrive = smoothstep(0, 0.012, age);

  // The 1.3 makes a fresh drop fully black. clamp keeps density in 0 to 1.
  const density = body.mul(wisps).mul(fade).mul(arrive).mul(1.3).clamp(0, 1);

  // --- Colour ---------------------------------------------------------------
  // Thin ink is not grey. It shows a cooler tint, like a wash on paper.
  // So the ink's own colour shifts from wash to ink as it thickens, and
  // then density decides how much of it covers the paper.
  const inkColor = mix(color(wash), color(ink), density);
  const finalColor = mix(color(paper), inkColor, density);

  // MeshBasicNodeMaterial ignores lights: what we compute is what shows.
  const material = new MeshBasicNodeMaterial();
  material.colorNode = finalColor;

  return { material, uniforms };
}
