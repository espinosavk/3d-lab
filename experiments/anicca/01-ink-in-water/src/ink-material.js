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
  exp,
  float,
  length,
  mix,
  mx_noise_vec3,
  positionLocal,
  sin,
  smoothstep,
  time,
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
    flowSpeed: uniform(0.035), // how fast the water moves. Small = calm.
    swirl: uniform(0.6), // how far the large currents push the ink
    curl: uniform(0.26), // how far the small currents push it
    size: uniform(0.85), // radius of the drop once it has spread
  };

  // `positionLocal` is the pixel's position on the plane, before the plane
  // is moved or the camera looks at it. The plane's centre is (0, 0).
  // Because it is tied to the plane, the ink stays put when you orbit.
  const p = positionLocal.xy;

  // `time` is seconds since the page loaded. It never stops, and neither
  // does the ink. We use it as a third coordinate for the noise: imagine a
  // block of noise, and the picture is a slice moving slowly through it.
  // That makes the pattern change shape in place, with no sideways drift.
  const t = time.mul(uniforms.flowSpeed);

  // The drop starts small and spreads. `spread` goes from 0 toward 1 and
  // never quite arrives: fast at first, then slower and slower.
  const spread = float(1).sub(exp(time.div(-14)));

  // --- Domain warping -------------------------------------------------------
  // The heart of the effect. A plain circle is boring. So before we ask
  // "how far is this pixel from the centre?", we push the pixel's position
  // around with noise. The circle is drawn through bent space, and comes out
  // as tendrils and folds. Bend the result again and the folds get folds.

  // First bend: large, lazy currents.
  const current = fbm(vec3(p.mul(1.3), t), 3);
  const bentOnce = p.add(current.xy.mul(uniforms.swirl).mul(spread.add(0.25)));

  // Second bend: smaller, slightly quicker eddies, sampled at the
  // already-bent position. The added 7.3 just moves us to another part of
  // the noise, so the two bends do not line up.
  const eddies = fbm(vec3(bentOnce.mul(2.6).add(7.3), t.mul(1.4)), 4);
  const bentTwice = bentOnce.add(eddies.xy.mul(uniforms.curl));

  // --- From distance to ink -------------------------------------------------
  // Distance from the centre, measured in the bent space.
  const distance = length(bentTwice);

  // The radius grows with `spread`, and then breathes very slowly forever.
  const breath = sin(time.mul(0.05)).mul(0.04);
  const radius = mix(0.07, uniforms.size, spread).add(breath);

  // `smoothstep(a, b, x)` is 0 below a, 1 above b, and a soft ramp between.
  // Flipped (1 minus), it gives 1 in the thick core and 0 in clear water.
  const body = float(1).sub(smoothstep(radius.mul(0.3), radius, distance));

  // The third noise value, unused until now, thins the ink in streaks.
  // Noise is about -1 to 1, so we remap it to about 0 to 1 first.
  const streaks = eddies.z.mul(1.6).add(0.5).clamp(0, 1);
  // The 1.12 deepens the core a little. clamp keeps the result within 0 to 1.
  const density = body.mul(mix(0.6, 1, streaks)).mul(1.12).clamp(0, 1);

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
