// Builds the website into dist/. No packages needed: `node tools/build.mjs`
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'site'), DIST = join(ROOT, 'dist');
rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });

// Every asset gets the fingerprint of its content in its name, so browsers may keep it for a year.
const urls = new Map();
const put = (name, data) => {
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 10);
  const file = name.replace(/.*\//, '').replace(/(\.[a-z0-9]+)$/, `.${hash}$1`);
  writeFileSync(join(DIST, 'assets', file), data);
  return `/assets/${file}`;
};
export const asset = (path) => {
  if (!urls.has(path)) urls.set(path, put(path, readFileSync(join(SITE, path))));
  return urls.get(path);
};
export const text = (path) => readFileSync(join(SITE, path), 'utf8');
export const has = (path) => existsSync(join(SITE, path));

const css = text('css/site.css').replace(/url\("?\.\.\/([^")]+)"?\)/g, (_, p) => `url("${asset(p)}")`);
urls.set('css/site.css', put('css/site.css', css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').replace(/\n+/g, '\n')));

const { pages } = await import('../site/pages.mjs');
const words = { en: JSON.parse(text('i18n/en.json')), tr: JSON.parse(text('i18n/tr.json')) };
let count = 0;
for (const { path, html } of pages({ asset, text, has, words, year: 2026 })) {
  const file = join(DIST, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  count += 1;
}
// Files with a fixed address: icons, robots, the press kit
cpSync(join(SITE, 'static'), DIST, { recursive: true });
if (existsSync(join(SITE, 'kit'))) cpSync(join(SITE, 'kit'), join(DIST, 'kit'), { recursive: true });

const { unlock } = await import('./vault.mjs');
const opened = unlock(DIST);

const size = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(d, e.name)) : statSync(join(d, e.name)).size), 0);
console.log(`dist: ${count} pages, ${urls.size} assets, ${(size(DIST) / 1e6).toFixed(1)} MB${opened ? ', private part included' : ''}`);
