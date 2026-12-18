// 01 · Ink in water
// A single ink drop lands in clear water, spreads, and dissipates.
// Then another. It never settles.

import { Mesh, PlaneGeometry } from 'three/webgpu';
import { canRender3D, createBaseScene, showFallback } from '@3d-lab/kit';
import { createInkMaterial } from './ink-material.js';

const PAPER = '#f2eee6';
const container = document.querySelector('#app');
const params = new URLSearchParams(location.search);

// Add ?webgl to the address to test the WebGL 2 fallback that many phones use.
const forceWebGL = params.has('webgl');
// Add ?fallback to see what a browser with no 3D at all gets.
const forceFallback = params.has('fallback');

async function run() {
  const { scene, start } = await createBaseScene({
    container,
    background: PAPER,
    distance: 3,
    forceWebGL,
    // A small swing only. The ink is flat, so a wide orbit would show it edge-on.
    orbit: { maxTilt: Math.PI / 9, maxTurn: Math.PI / 9, minDistance: 2, maxDistance: 4.5 },
  });

  // The ink is painted on one flat plane facing the camera. The plane is much
  // bigger than the screen and its clear parts match the background colour,
  // so its edges are never seen.
  const { material, uniforms } = createInkMaterial({ paper: PAPER });
  const water = new Mesh(new PlaneGeometry(16, 16), material);
  scene.add(water);

  // Each frame, move the shader's clock forward by the time that frame took.
  // The clock starts at 0, so the first drop lands at age 0. The cap means
  // one slow frame cannot make the ink jump ahead.
  start(({ delta }) => {
    uniforms.clock.value += Math.min(delta, 0.1);
  });
}

function fallback() {
  showFallback({
    container,
    // BASE_URL is the folder this study is served from: / when run alone,
    // /anicca/01-ink-in-water/ inside the lab site.
    image: `${import.meta.env.BASE_URL}still.jpg`,
    alt: 'A drop of dark ink spreading into wisps in clear water.',
  });
}

if (forceFallback || !(await canRender3D())) {
  fallback();
} else {
  try {
    await run();
  } catch (error) {
    // The check passed but the graphics card still refused. Show the still.
    console.warn('3D could not start:', error);
    fallback();
  }
}
