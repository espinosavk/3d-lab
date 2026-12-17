# Deploying

Each experiment is its own Cloudflare Worker that serves static files. There is no Worker code. `wrangler.jsonc` in the experiment's folder names the Worker and points at `dist/`.

## Publish one experiment

From the repo root:

```bash
npm run deploy:ink
```

This builds with Vite, then uploads `dist/` with Wrangler. The link is `https://<worker-name>.<your-subdomain>.workers.dev`.

A push to GitHub does not deploy. Deploys run from the machine, with the Wrangler login already on it. The first time on a new machine, run `npx wrangler login`.

## Rules

- No account id in `wrangler.jsonc`. Wrangler reads the account from the login.
- `public/_headers` sends `X-Robots-Tag: noindex`, and `index.html` has the matching meta tag. Both stay until the experiment launches.
- Phones cannot reach the dev server, because it never listens on the network. Test on a phone with the deployed link.
