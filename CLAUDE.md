# 3d-lab

Kat's lab for learning interactive 3D for the web, built in public. Public repo: `espinosavk/3d-lab`.

## Rules

- Every experiment starts from `kit/`.
- When something is reusable, move it into `kit/` and import it from there. Never copy it.
- Each experiment is small, works on phones, and deploys to its own link.
- Keep code readable. Comment the 3D ideas, because Kat is learning them.
- Never configure `server.host` or run the dev server with `--host`.
- No `.env` files or secrets in this repo.

## Layout

```
kit/                          reusable pieces, the local package @3d-lab/kit
  scene/                      base scene
experiments/
  <series>/<nn-name>/         one experiment: its own package, Vite app and Worker
docs/                         notes on how the lab works
```

`kit/README.md` lists what is in the kit and where new pieces go.

## Stack

- Vite 8, version pinned. `.npmrc` has `save-exact=true`, so every install pins.
- npm workspaces. `kit/` is `@3d-lab/kit`. Experiments match `experiments/*/*`.
- Three.js with `WebGPURenderer` and TSL for shaders. Import from `three/webgpu` and `three/tsl`, never bare `three`, so there is one copy of the library.
- Each experiment is a static site on Cloudflare Workers (static assets, not Pages), with its own Worker and its own link.

## Commands

Run from the repo root.

- `npm install` once after cloning, then `git config core.hooksPath .githooks`.
- `npm run dev:ink` dev server for 01-ink-in-water, at http://localhost:4330.
- `npm run build:ink` production build into the experiment's `dist/`.
- `npm run deploy:ink` build, then publish that experiment's Worker.

Any experiment also runs with `npm run dev -w @3d-lab/<name>`.

## A new experiment

1. Copy the newest experiment's folder to `experiments/<series>/<nn-name>/`.
2. In `package.json` change `name`. In `wrangler.jsonc` change `name` to `<series>-<nn-name>`. In `vite.config.js` pick the next free port.
3. Keep `public/_headers` and the `noindex` meta tag.
4. Add `dev:`, `build:` and `deploy:` scripts for it in the root `package.json`.
5. Add it to the table in `README.md`, with its link once deployed.

## Checks before calling an experiment done

- Loads with no console errors on both paths: WebGPU, and the WebGL 2 fallback (add `?webgl` to the address).
- Fits a phone in portrait, 375 wide. Pixel ratio stays capped at 2.
- Phones cannot reach the dev server, by design. Test on a real phone with the deployed link.

## Git and deploys

- Personal repo on `espinosavk`. Commit email is the GitHub noreply default.
- `main` is public. Work on `dev`. Nothing goes to `main` until Kat says so.
- The gitleaks pre-commit hook lives in `.githooks/`. It blocks a commit that holds a secret.
- Deploys run from this machine with Wrangler. A push does not deploy.
- Never put a Cloudflare account id in `wrangler.jsonc`. The repo is public.
- `noindex` stays on every experiment until Kat says it is launching.
