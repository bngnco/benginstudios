# benginstudios.com

The website of Bengin Studios: a static site with no build step, made for Vercel's free plan.

## Pages
- `index.html`: home (hero, projects, studio, craft, call to action)
- `press.html`: press kit (fact sheet, quotable descriptions, logos, colours)
- `contact.html`: contact channels and a form that opens the visitor's own email app
- `privacy.html`, `404.html`
- `assets/`: styles, scripts, self-hosted fonts (Inter, Inter Tight, Instrument Serif, Geist Mono; SIL Open Font License) and images
- `vercel.json`: clean URLs (`/press`, `/contact`) and security headers

The header and footer are repeated in every page: change them in all five files.

## Preview on your own machine
```
npx serve .
```

## Publish on Vercel
1. Vercel → Add New → Project → import this repository.
2. Framework preset: **Other**. Leave the build command and the output directory empty.
3. Deploy, then add `benginstudios.com` under Settings → Domains and follow the DNS steps shown there.

## Things to confirm before going live
- The email addresses `hello@benginstudios.com` and `press@benginstudios.com` are used throughout: create the mailboxes or replace the addresses.
- "Est. 2023" and "since 2023" appear on the home page, the press kit and the footer.
- The game is shown only under the working title **Project Hadal**; its real title, logo and art are deliberately absent.
- After changing `assets/css/site.css` or `assets/js/site.js`, raise the `?v=` number in the pages so browsers fetch the new file.
