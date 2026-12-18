// Builds the whole lab into one dist/ folder at the repo root.
//
//   dist/index.html                        the list of studies
//   dist/anicca/01-ink-in-water/index.html one folder per study
//   dist/_headers                          noindex for every page
//
// The list of studies comes from studies.json. Each study is built by Vite
// with its own base path, so its script and image addresses start with
// /anicca/01-ink-in-water/ and not with /.

import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const studies = JSON.parse(await readFile(resolve(root, 'studies.json'), 'utf8'));

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const study of studies) {
  const folder = resolve(root, 'experiments', study.path);
  if (!existsSync(resolve(folder, 'index.html'))) {
    throw new Error(`studies.json lists "${study.path}", but experiments/${study.path}/index.html is missing.`);
  }
  await build({
    root: folder, // also picks up the study's own vite.config.js
    base: `/${study.path}/`,
    logLevel: 'warn',
    build: { outDir: resolve(dist, study.path), emptyOutDir: true },
  });
  console.log(`built  /${study.path}/`);
}

// --- The index page ----------------------------------------------------------
// Plain on purpose. Kat designs it later.

const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const rows = studies
  .map(
    (study) => `      <li>
        <a href="/${escapeHtml(study.path)}/">${escapeHtml(study.series)} ${escapeHtml(study.number)} · ${escapeHtml(study.title)}</a>
        <time datetime="${escapeHtml(study.date)}">${formatDate(study.date)}</time>
      </li>`,
  )
  .join('\n');

const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>3d-lab</title>
    <style>
      body {
        margin: 0;
        padding: 2rem 1.25rem;
        max-width: 36rem;
        font: 1rem/1.5 system-ui, sans-serif;
        color: #111;
        background: #fff;
      }
      h1 {
        font-size: 1rem;
        margin: 0 0 0.25rem;
      }
      p {
        margin: 0 0 2rem;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 0 1rem;
        padding: 0.75rem 0;
        border-top: 1px solid #ddd;
      }
      a {
        color: inherit;
      }
      time {
        color: #555;
      }
    </style>
  </head>
  <body>
    <h1>3d-lab</h1>
    <p>Studies in interactive 3D for the web.</p>
    <ul>
${rows}
    </ul>
  </body>
</html>
`;

await writeFile(resolve(dist, 'index.html'), indexHtml);

// Cloudflare reads _headers from the top of the site. This one line keeps
// every page, the index included, out of search engines.
await writeFile(resolve(dist, '_headers'), '/*\n  X-Robots-Tag: noindex\n');

console.log(`built  /  (${studies.length} ${studies.length === 1 ? 'study' : 'studies'})`);
