# 3d-lab

Kat's lab for learning interactive 3D for the web, built in public. Public repo: `espinosavk/3d-lab`.

## Rules

- Every experiment starts from `kit/`.
- When something is reusable, move it into `kit/` and import it from there. Never copy it.
- Each experiment is small, works on phones, and has its own page on the lab site.
- Keep code readable. Comment the 3D ideas, because Kat is learning them.
- Never configure `server.host` or run the dev server with `--host`.
- No `.env` files or secrets in this repo.

## Teaching mode

For every experiment. Kat is here to learn, so the build is a lesson, not a delivery.

1. **Before building,** ask Kat for her one-line prediction of how it works. Wait for it. Do not build first.
2. **Build in small steps.** Explain each idea in plain words as it appears, one idea per step. Stop at a point where something new is on screen.
3. **When it runs,** give Kat three values to change, one at a time. Before each, ask what she expects. Wait for her answer, then let her try it.
4. **At the end,** ask Kat to explain how it works. Correct what she got wrong. Do not explain it for her first.

Never skip a question to save time, and never answer one for her.

Every experiment gets a controls panel from the kit (`createControls`) for its main values, with a plain-words hint on each. The three values in step 3 are tried there, not by editing code.

## Layout

```
kit/                          reusable pieces, the local package @3d-lab/kit
  scene/                      base scene, fallback
experiments/
  <series>/<nn-name>/         one experiment: its own package and Vite app
studies.json                  the list of studies. The site is built from it
scripts/build.js              builds every study and the index into dist/
wrangler.jsonc                the one Worker, 3d-lab
docs/                         notes on how the lab works
```

The site is one Cloudflare Worker, `3d-lab`. `/` is the index of studies. Each study is a page at `/<series>/<nn-name>/`.

`kit/README.md` lists what is in the kit and where new pieces go.

## Stack

- Vite 8, version pinned. `.npmrc` has `save-exact=true`, so every install pins.
- npm workspaces. `kit/` is `@3d-lab/kit`. Experiments match `experiments/*/*`.
- Three.js with `WebGPURenderer` and TSL for shaders. Import from `three/webgpu` and `three/tsl`, never bare `three`, so there is one copy of the library.
- The whole lab is one static site on one Cloudflare Worker (static assets, not Pages). Each experiment is a page on it.

## Commands

Run from the repo root.

- `npm install` once after cloning, then `git config core.hooksPath .githooks`.
- `npm run dev:ink` dev server for 01-ink-in-water alone, at http://localhost:4330.
- `npm run build` builds every study and the index into `dist/`.
- `npm run preview` serves the built `dist/` at http://localhost:4300, to check the whole site.
- `npm run deploy` builds the whole site and publishes the `3d-lab` Worker.

Any experiment also runs alone with `npm run dev -w @3d-lab/<nn-name>`.

## A new experiment

Adding a folder and one line. No new Worker.

1. Copy the newest experiment's folder to `experiments/<series>/<nn-name>/`. In its `package.json` change `name`. In its `vite.config.js` pick the next free port.
2. Add one line to `studies.json`: `path`, `series`, `number`, `title`, `date`. The build and the index read it.

Then `npm install` once so the workspace sees the new package. A `dev:<name>` shortcut in the root `package.json` is optional.

Inside an experiment:

- Never write an address that starts with `/` for its own files. Inside the site the study lives in a subfolder. Use `import.meta.env.BASE_URL`, or put the file in `src/` and import it.
- Keep the `noindex` meta tag in `index.html`.
- Use the kit fallback (`canRender3D`, `showFallback`) with a `public/still.jpg`, as 01 does.

## Checks before calling an experiment done

- Loads with no console errors on both paths: WebGPU, and the WebGL 2 fallback (add `?webgl` to the address).
- `?fallback` shows the still image and the message.
- Works inside the built site, not only alone: `npm run build`, then `npm run preview`.
- Fits a phone in portrait, 375 wide. Pixel ratio stays capped at 2.
- Phones cannot reach the dev server, by design. Test on a real phone with the deployed link.

## Git and deploys

- Personal repo on `espinosavk`. Commit email is the GitHub noreply default.
- `main` is public. Work on `dev`. Nothing goes to `main` until Kat says so.
- The gitleaks pre-commit hook lives in `.githooks/`. It blocks a commit that holds a secret.
- Deploys run from this machine with `npm run deploy`. A push does not deploy.
- Never put a Cloudflare account id in `wrangler.jsonc`. The repo is public.
- `noindex` stays on every page, the index included, until Kat says it is launching. The build writes `dist/_headers` for the whole site, and each `index.html` has the meta tag.
