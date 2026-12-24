// The private part of the website lies in vault/ as locked files (AES-256-GCM). The key is never in the repository.
//   GMBETA_KEY=… node tools/vault.mjs lock <dir>=<part> [<dir>=<part> …]   locks folders into vault/ (part: site or source)
//   GMBETA_KEY=… node tools/vault.mjs open <part> <dir>                    opens one part into a folder
// The build opens the part "site" into dist/gmbeta when the key is there; without the key it leaves it out.
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VAULT = join(dirname(fileURLToPath(import.meta.url)), '..', 'vault');
const keys = (secret) => { const k = (use) => Buffer.from(hkdfSync('sha256', Buffer.from(secret, 'base64url'), 'bengin-vault', use, 32)); return { data: k('data'), name: k('name'), nonce: k('nonce') }; };
const seal = (k, nonce, plain) => { const c = createCipheriv('aes-256-gcm', k.data, nonce), body = Buffer.concat([c.update(plain), c.final()]); return Buffer.concat([nonce, c.getAuthTag(), body]); };
const unseal = (k, box) => { const d = createDecipheriv('aes-256-gcm', k.data, box.subarray(0, 12)); d.setAuthTag(box.subarray(12, 28)); return Buffer.concat([d.update(box.subarray(28)), d.final()]); };
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const place = (id) => join(VAULT, id.slice(0, 2), id.slice(2));

/** Locks folders. An unchanged file keeps its locked form, so git stores only what is new. */
export function lock(secret, folders) {
  const k = keys(secret), index = [], keep = new Set();
  for (const [dir, part] of folders) for (const file of walk(dir)) {
    const plain = readFileSync(file), path = relative(dir, file).split('\\').join('/');
    const id = createHmac('sha256', k.name).update(`${part}:${path}`).digest('hex').slice(0, 40);
    const nonce = createHmac('sha256', k.nonce).update(`${part}:${path}:`).update(createHash('sha256').update(plain).digest()).digest().subarray(0, 12);
    mkdirSync(dirname(place(id)), { recursive: true });
    writeFileSync(place(id), seal(k, nonce, plain));
    index.push({ part, path, id }); keep.add(place(id));
  }
  for (const f of existsSync(VAULT) ? walk(VAULT) : []) if (!keep.has(f)) rmSync(f);
  writeFileSync(join(VAULT, 'index'), seal(k, randomBytes(12), Buffer.from(JSON.stringify(index))));
  return index.length;
}

/** Opens one part into a folder and returns the number of files. */
export function open(secret, part, to) {
  const k = keys(secret), root = resolve(to), list = JSON.parse(unseal(k, readFileSync(join(VAULT, 'index')))).filter((e) => e.part === part);
  for (const { path, id } of list) {
    const file = resolve(root, path);
    if (!file.startsWith(root)) throw new Error('unexpected path in the vault');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, unseal(k, readFileSync(place(id))));
  }
  return list.length;
}

/** Called by the build. */
export function unlock(dist) {
  const secret = process.env.GMBETA_KEY;
  if (!secret || !existsSync(join(VAULT, 'index'))) return false;
  return open(secret, 'site', join(dist, 'gmbeta')) > 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , verb, ...rest] = process.argv, secret = process.env.GMBETA_KEY;
  if (!secret) throw new Error('GMBETA_KEY is missing');
  if (verb === 'lock') console.log(lock(secret, rest.map((r) => r.split('='))), 'files locked');
  else if (verb === 'open') console.log(open(secret, rest[0], rest[1]), 'files opened');
  else throw new Error('use lock or open');
}
