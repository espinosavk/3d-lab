# kit

Reusable pieces. Every experiment starts from here and imports from `@3d-lab/kit`.

## What is here

| Piece | File | What it gives you |
| --- | --- | --- |
| Base scene | `scene/base-scene.js` | Renderer (WebGPU, with WebGL 2 fallback), scene, camera, resize, pixel ratio capped at 2 for phones, orbit controls with limits, the frame loop. |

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

## The rule

When something in an experiment turns out to be reusable, move it here, export it from `index.js`, and import it from `@3d-lab/kit`. Never copy it.
