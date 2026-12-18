# 3d-lab

A lab for learning interactive 3D for the web, built in public. Small studies, each on its own link, each one teaching me something I then keep.

The lab: https://3d-lab.kat-cf4.workers.dev

## Experiments

| Series | Study | Page | What it studies |
| --- | --- | --- | --- |
| anicca | [01 · Ink in water](experiments/anicca/01-ink-in-water/) | [/anicca/01-ink-in-water/](https://3d-lab.kat-cf4.workers.dev/anicca/01-ink-in-water/) | A TSL shader: noise, fbm and domain warping. |

## How it is put together

- `kit/` holds the reusable pieces. Every experiment starts from it. See [kit/README.md](kit/README.md).
- `experiments/<series>/<nn-name>/` holds one study each, as its own package.
- `studies.json` lists the studies. `npm run build` builds each one into a single `dist/`, with an index page at `/`.
- Three.js with the WebGPU renderer, and TSL for shaders. Browsers without WebGPU fall back to WebGL 2. Browsers with neither get a still image.
- Vite 8 and npm workspaces. The whole lab is one static site on one Cloudflare Worker.

## Run it

Needs Node 22.19 or newer.

```bash
npm install
```

One study alone, at http://localhost:4330:

```bash
npm run dev:ink
```

The whole site as it is published, at http://localhost:4300:

```bash
npm run build
```

```bash
npm run preview
```

## Add a study

1. Copy the newest study's folder to `experiments/<series>/<nn-name>/`, and rename it in its `package.json`.
2. Add one line to `studies.json`.

If you plan to commit, turn on the secret check once. It needs [gitleaks](https://github.com/gitleaks/gitleaks).

```bash
git config core.hooksPath .githooks
```

More in [docs/](docs/).
