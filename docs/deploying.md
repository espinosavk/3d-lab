# Deploying

The whole lab is one Cloudflare Worker, `3d-lab`, that serves static files. There is no Worker code. `wrangler.jsonc` at the repo root names the Worker and points at `dist/`.

- `/` the index of studies
- `/<series>/<nn-name>/` one page per study

## Publish

From the repo root:

```bash
npm run deploy
```

This runs `npm run build`, then uploads `dist/` with Wrangler. The link is `https://3d-lab.<your-subdomain>.workers.dev`.

A push to GitHub does not deploy. Deploys run from the machine, with the Wrangler login already on it. The first time on a new machine, run `npx wrangler login`.

## How the build works

`scripts/build.js` reads `studies.json`. For each study it runs a Vite build with the base path set to the study's page, like `/anicca/01-ink-in-water/`, and writes it to the same folder inside `dist/`. Then it writes the index page and `dist/_headers`.

The base path is why a study must not use addresses that start with `/` for its own files. Run alone, the study is at `/`. In the site it is in a subfolder. `import.meta.env.BASE_URL` is right in both.

## Rules

- No account id in `wrangler.jsonc`. Wrangler reads the account from the login.
- `dist/_headers` sends `X-Robots-Tag: noindex` for every page, and each `index.html` has the matching meta tag. Both stay until the lab launches.
- Phones cannot reach the dev server, because it never listens on the network. Test on a phone with the deployed link.
