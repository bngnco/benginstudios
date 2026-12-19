# benginstudios.com

The website of Bengin Studios: a static site with no build step, made for Vercel's free plan.

## What is here
- `index.html`: the landing (opening film with the logo, the studio, the unannounced project behind glass, how we work, contact)
- `privacy.html`, `404.html`
- `splash.html`: the logo film on its own, for a game's opening screen or a recording
- `assets/brand/`: the wordmark and the emblem as SVG (hand-drawn letters; the "I" is a shaft of light)
- `assets/media/`: the two background films and their stills
- `assets/fonts/`: Geist and Geist Mono (SIL Open Font License), served from this domain
- `vercel.json`: clean URLs and security headers

The header and the footer are repeated in every page: change them in all of them.

## The unannounced game
It is shown only as "Project" with its title withheld, behind mist. `assets/media/veil.mp4` is blurred in the file itself, so no clear frame can be taken from it, and it is not the game's own art.

## Generated media
`hero.*` and `veil.*` were made with fal.ai on 19 December 2026: stills with `fal-ai/nano-banana-pro` (16:9, 2K), motion with `fal-ai/kling-video/v2.5-turbo/pro/image-to-video` (10 s), then cropped, looped forward and back and encoded with ffmpeg. The prompts named no studio, game or person.

## Preview on your own machine
```
npx serve .
```

## Publish on Vercel
1. Vercel → Add New → Project → import this repository.
2. Framework preset: **Other**. Leave the build command and the output directory empty.
3. Deploy, then add `benginstudios.com` under Settings → Domains and follow the DNS steps shown there.

## Marks
Platform and social marks are from Simple Icons (CC0); the Windows mark and the card drawings are our own. They are the property of their owners and are used only to name the platform or the network.

## To confirm before going live
- The five social links in the footer and under Contact point at the handle `benginstudios` on X, Instagram, YouTube, TikTok and Discord: replace each with the real address, or remove the ones that do not exist, in `index.html`, `privacy.html` and `404.html` (and in the `sameAs` list in the head of `index.html`).
- The platforms shown for the unannounced project: iOS, Steam, Windows.
- The addresses `hello@benginstudios.com` and `press@benginstudios.com`: create the mailboxes or replace them.
- "Est. 2023" on the landing and in the footer.
- After changing `assets/css/site.css` or `assets/js/site.js`, raise the `?v=` number in the pages.
