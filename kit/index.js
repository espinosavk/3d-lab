// The kit's front door. Experiments import from '@3d-lab/kit' only.
// When a new reusable piece moves into kit/, export it here.

export { createBaseScene } from './scene/base-scene.js';
export { canRender3D, showFallback } from './scene/fallback.js';
export { createControls } from './interactions/controls.js';
