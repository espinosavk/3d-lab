// 01 · Ink in water
// A single ink drop lands in clear water, spreads, and dissipates.
// Then another. It never settles.

import { Mesh, PlaneGeometry } from 'three/webgpu';
import { canRender3D, createBaseScene, createControls, showFallback } from '@3d-lab/kit';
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
  let paused = false;
  start(({ delta }) => {
    if (!paused) uniforms.clock.value += Math.min(delta, 0.1);
  });

  // --- Live controls --------------------------------------------------------
  // A panel for learning what each value does. In order, it follows the
  // shader: the drop, the water, the two bends, then how the ink thins.
  const controls = createControls({ title: 'Controls' });

  controls.addSlider({
    label: 'Lifetime',
    hint: 'Seconds from a drop landing to clear water.',
    target: uniforms.lifetime,
    min: 5,
    max: 80,
    step: 1,
  });
  controls.addSlider({
    label: 'Size',
    hint: 'How wide the ink is when it vanishes.',
    target: uniforms.size,
    min: 0.3,
    max: 1.6,
    step: 0.05,
  });
  controls.addSlider({
    label: 'Flow speed',
    hint: 'How fast the water itself moves. The ink has no current, it only wanders.',
    target: uniforms.flowSpeed,
    min: 0,
    max: 0.3,
    step: 0.005,
  });
  controls.addToggle({
    label: 'Bend 1: large currents',
    hint: 'Off, the big tendrils go and the drop holds together.',
    onChange: (on) => (uniforms.bendOne.value = on ? 1 : 0),
  });
  controls.addSlider({
    label: 'Swirl',
    hint: 'How far the large currents push the ink.',
    target: uniforms.swirl,
    min: 0,
    max: 1.2,
    step: 0.02,
  });
  controls.addToggle({
    label: 'Bend 2: small eddies',
    hint: 'Off, the outline stops wobbling. With both bends off it is a circle.',
    onChange: (on) => (uniforms.bendTwo.value = on ? 1 : 0),
  });
  controls.addSlider({
    label: 'Curl',
    hint: 'How far the small eddies push the ink.',
    target: uniforms.curl,
    min: 0,
    max: 0.6,
    step: 0.01,
  });
  controls.addToggle({
    label: 'Streaks',
    hint: 'A third noise value that tears the ink into wisps as it spreads.',
    onChange: (on) => (uniforms.streaksOn.value = on ? 1 : 0),
  });
  controls.addToggle({
    label: 'Fade',
    hint: 'The ink thinning with age. Off, the drop stays dark until it resets.',
    onChange: (on) => (uniforms.fadeOn.value = on ? 1 : 0),
  });
  controls.addToggle({
    label: 'Pause',
    hint: 'Stops the clock so you can change a value on a frozen drop.',
    value: false,
    onChange: (on) => (paused = on),
  });
  controls.addButton({
    label: 'New drop',
    // Jump the clock to the start of the next drop. Each drop has its own
    // number, so this also gives a different shape every time.
    onClick: () => {
      const lifetime = uniforms.lifetime.value;
      uniforms.clock.value = (Math.floor(uniforms.clock.value / lifetime) + 1) * lifetime;
    },
  });
  controls.addButton({ label: 'Reset', onClick: controls.reset });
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
