# 3d-lab

A lab for learning interactive 3D for the web, built in public. Small studies, each on its own link, each one teaching me something I then keep.

## Experiments

| Series | Study | Link | What it studies |
| --- | --- | --- | --- |
| anicca | [01 · Ink in water](experiments/anicca/01-ink-in-water/) | https://anicca-01-ink-in-water.kat-cf4.workers.dev | A TSL shader: noise, fbm and domain warping. |

## How it is put together

- `kit/` holds the reusable pieces. Every experiment starts from it. See [kit/README.md](kit/README.md).
- `experiments/<series>/<nn-name>/` holds one study each.
- Three.js with the WebGPU renderer, and TSL for shaders. Browsers without WebGPU fall back to WebGL 2.
- Vite 8 and npm workspaces. Each study deploys as a static site on Cloudflare Workers.

## Run it

Needs Node 22.19 or newer.

```bash
npm install
```

```bash
npm run dev:ink
```

Then open http://localhost:4330.

If you plan to commit, turn on the secret check once. It needs [gitleaks](https://github.com/gitleaks/gitleaks).

```bash
git config core.hooksPath .githooks
```

More in [docs/](docs/).
