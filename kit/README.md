# kit

Reusable pieces. Every experiment starts from here and imports from `@3d-lab/kit`.

## What is here

| Piece | File | What it gives you |
| --- | --- | --- |
| Base scene | `scene/base-scene.js` | Renderer (WebGPU, with WebGL 2 fallback), scene, camera, resize, pixel ratio capped at 2 for phones, orbit controls with limits, the frame loop. |
| Fallback | `scene/fallback.js` | `canRender3D()` checks for WebGL 2 or WebGPU. `showFallback()` swaps the canvas for a still image and "This study needs a newer browser to run." |

## Where new pieces go

Make the folder when the first piece arrives.

- `scene/` base scene and camera rigs
- `materials/` TSL materials and shader building blocks, like noise helpers
- `interactions/` pointer, touch and scroll helpers
- `lighting/` light setups
- `scripts/` asset scripts: compressing models, converting textures

## Using the base scene

```js
import { createBaseScene } from '@3d-lab/kit';

const { scene, start } = await createBaseScene({
  container: document.querySelector('#app'),
  background: '#f2eee6',
  distance: 3,
});

scene.add(myMesh);
start(({ elapsed }) => {
  // runs before every frame
});
```

Options: `background`, `fov`, `distance`, `maxPixelRatio`, `forceWebGL`, and `orbit` with `minDistance`, `maxDistance`, `maxTilt`, `maxTurn`, `enabled`.

## Using the fallback

```js
import { canRender3D, createBaseScene, showFallback } from '@3d-lab/kit';

if (await canRender3D()) {
  // build the scene
} else {
  showFallback({
    container,
    image: `${import.meta.env.BASE_URL}still.jpg`,
    alt: 'What the still shows.',
  });
}
```

Put `still.jpg` in the experiment's `public/` folder. `experiments/anicca/01-ink-in-water/src/main.js` shows the full pattern, with a `try` around the scene as well.

It covers browsers that load the page but have no WebGL 2 or WebGPU. A browser too old to run modern JavaScript at all never reaches this code and shows the page background only.

## The rule

When something in an experiment turns out to be reusable, move it here, export it from `index.js`, and import it from `@3d-lab/kit`. Never copy it.
