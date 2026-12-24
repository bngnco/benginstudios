# benginstudios.com

The website of Bengin Studios, in English (`/`) and Turkish (`/tr`). Plain HTML, CSS and JavaScript, put together by one small build script without any packages, made for Vercel's free plan.

## What is here
- `site/pages.mjs`: every page (landing, press kit, privacy, logo film, 404). `site/i18n/en.json` and `tr.json`: every word on them.
- `site/css`, `site/js`, `site/img`, `site/film`, `site/font`, `site/brand`: what the pages use. The build puts a fingerprint into each file name, so browsers may keep the files for a year and still see every change at once.
- `site/kit/`: the press kit at fixed addresses (`/kit/...`): logos, pictures, social pictures, the logo film in 2560 × 1440 at 60 frames a second.
- `site/static/`: icons, share picture, `robots.txt`.
- `tools/build.mjs`: writes the finished site into `dist/`.
- `middleware.js`: the password in front of the private part. `vault/`: the private part itself, locked (AES-256-GCM); `tools/vault.mjs` locks and opens it. Neither the key nor the password is in this repository.
- `vercel.json`: build command, clean addresses, security headers.

## On your own computer
```
node tools/build.mjs
node tools/serve.mjs
```
Then open http://localhost:3000. The server behaves like Vercel: same headers, same password door.

## On Vercel
Every push to a branch becomes a preview; only `main` becomes the public site. The private part exists only where these three settings exist (Project, Settings, Environment Variables):

| Name | What it is |
|---|---|
| `GMBETA_PASSWORD` | the password you type |
| `GMBETA_SECRET` | signs the pass your browser keeps for 30 days; change it to sign out everywhere |
| `GMBETA_KEY` | opens `vault/` during the build |

## The mark
The emblem is a B cleft by a shaft of light; the same shaft returns as the I in the name. The outlines are in `site/brand/paths.json`. Typeface: Archivo by Omnibus-Type (SIL Open Font License, `site/font/OFL.txt`). Marks of the social networks: Simple Icons (CC0); they belong to their owners.

## How the pictures and films were made
The stills were generated with fal.ai (`fal-ai/nano-banana-pro` and its edit endpoint, 24 December 2026) from our own drawings of the emblem; prompts and costs are in `docs/pictures.json`. The movement in the opening film and in the logo film (light, drifting particles, the floating submersible, the turn into the logo) and the sound were computed from those stills with our own scripts and encoded with ffmpeg. The prompts named no studio, game or person.

## To confirm before going live
- The five social links point at the handle `benginstudios`: replace or remove the ones that do not exist (`SOCIAL` in `site/pages.mjs`).
- The mailboxes `hello@benginstudios.com` and `press@benginstudios.com`.
- "Founded 2023" and "PC and iOS".
