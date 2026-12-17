// 01 · Ink in water
// A single ink drop lands in clear water, spreads, and dissipates.
// Then another. It never settles.

import { Mesh, PlaneGeometry } from 'three/webgpu';
import { createBaseScene } from '@3d-lab/kit';
import { createInkMaterial } from './ink-material.js';

const PAPER = '#f2eee6';

// Add ?webgl to the address to test the WebGL 2 fallback that many phones use.
const forceWebGL = new URLSearchParams(location.search).has('webgl');

const { scene, start } = await createBaseScene({
  container: document.querySelector('#app'),
  background: PAPER,
  distance: 3,
  forceWebGL,
  // A small swing only. The ink is flat, so a wide orbit would show it edge-on.
  orbit: { maxTilt: Math.PI / 9, maxTurn: Math.PI / 9, minDistance: 2, maxDistance: 4.5 },
});

// The ink is painted on one flat plane facing the camera. The plane is much
// bigger than the screen and its clear parts match the background colour,
// so its edges are never seen.
const { material } = createInkMaterial({ paper: PAPER });
const water = new Mesh(new PlaneGeometry(16, 16), material);
scene.add(water);

// Nothing to update by hand each frame: the shader reads the time itself.
start();
