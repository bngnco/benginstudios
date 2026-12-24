// The pages of benginstudios.com. `pages(kit)` returns every page as { path, html }.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ORIGIN = 'https://benginstudios.com';
const SOCIAL = [['X', 'x', 'https://x.com/benginstudios'], ['Instagram', 'instagram', 'https://www.instagram.com/benginstudios'], ['YouTube', 'youtube', 'https://www.youtube.com/@benginstudios'], ['TikTok', 'tiktok', 'https://www.tiktok.com/@benginstudios'], ['Discord', 'discord', 'https://discord.gg/benginstudios']];

export function pages(k) {
  const marks = JSON.parse(k.text('brand/paths.json'));
  const logo = (name, cls = '', label = '') => `<svg class="${cls}" viewBox="0 0 ${marks[name].w} ${marks[name].h}" fill="currentColor"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}><path d="${marks[name].d}"/></svg>`;
  const icon = (id) => k.text(`brand/icons/${id}.svg`).replace(/<title>.*?<\/title>/, '').replace('<svg role="img"', '<svg aria-hidden="true" fill="currentColor"').trim();
  const at = (t, slug = '') => (t.lang === 'tr' ? `/tr${slug ? `/${slug}` : ''}` : `/${slug}`);
  const set = (name, sizes) => sizes.map((w) => `${k.asset(`img/${name}-${w}.avif`)} ${w}w`).join(', ');
  /** One picture: wide crop for landscape, tall crop for portrait screens. */
  const picture = (name, alt, { eager = false, cls = '', wide = [1280, 1920, 2560], tall = [640, 864], sizes = '100vw' } = {}) => `<picture class="${cls}"><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="${set(`${name}-tall`, tall)}" sizes="${sizes}"><source media="(max-aspect-ratio: 4/5)" srcset="${k.asset(`img/${name}-tall.jpg`)}"><source type="image/avif" srcset="${set(`${name}-wide`, wide)}" sizes="${sizes}"><img src="${k.asset(`img/${name}-wide.jpg`)}" alt="${esc(alt)}" width="1920" height="1072" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}></picture>`;
  const lines = (list, tag, cls) => `<${tag} class="${cls}">${list.map((l) => `<span class="ln"><span>${esc(l)}</span></span>`).join(' ')}</${tag}>`;
  const facts = (list, cls = '') => `<dl class="facts ${cls}">${list.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;

  const doc = (t, { slug = '', title, description, body, cls = '', index = true, ld = '', first = false, preload = '' }) => {
    const url = ORIGIN + (at(t, slug) === '/' ? '/' : at(t, slug)), alt = (l) => ORIGIN + at({ lang: l }, slug), nav = t.nav, h = slug ? at(t) : '';
    const items = [[`${h}#studio`, nav.studio], [`${h}#world`, nav.world], [`${h}#craft`, nav.craft], [at(t, 'press'), nav.press], [`${h}#contact`, nav.contact]];
    const other = `<a class="lang" href="${at({ lang: t.other }, slug === '404' ? '' : slug)}" lang="${t.other}" hreflang="${t.other}" aria-label="${esc(t.otherName)}">${t.otherShort}</a>`;
    return `<!doctype html>
<html lang="${t.lang}" class="${cls}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${index ? `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${alt('en')}">
<link rel="alternate" hreflang="tr" href="${alt('tr')}">
<link rel="alternate" hreflang="x-default" href="${alt('en')}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bengin Studios">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${t.lang === 'tr' ? 'tr_TR' : 'en_US'}">
<meta property="og:image" content="${ORIGIN}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#05090c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="${k.asset('font/archivo-latin.woff2')}" as="font" type="font/woff2" crossorigin>
${t.lang === 'tr' ? `<link rel="preload" href="${k.asset('font/archivo-latin-ext.woff2')}" as="font" type="font/woff2" crossorigin>\n` : ''}${preload}<link rel="stylesheet" href="${k.asset('css/site.css')}">
<script src="${k.asset('js/first.js')}"></script>
<script type="module" src="${k.asset('js/site.js')}"></script>
${ld ? `<script type="application/ld+json">${ld}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
${first ? '<div class="ident" aria-hidden="true"><i class="ident-beam"></i><i class="ident-l"></i><i class="ident-r"></i></div>\n' : ''}<header class="top" data-top>
<a class="top-logo" href="${at(t)}" aria-label="${esc(t.home)}">${logo('line')}</a>
<nav class="top-nav" aria-label="${esc(t.menu)}">${items.map(([a, b]) => `<a href="${a}"${a === at(t, slug) && slug ? ' aria-current="page"' : ''}>${esc(b)}</a>`).join('')}${other}</nav>
<button class="burger" type="button" aria-expanded="false" aria-controls="menu" data-open="${esc(t.menu)}" data-close="${esc(t.close)}"><span class="burger-t">${esc(t.menu)}</span><i></i></button>
</header>
<div class="menu" id="menu" hidden><nav aria-label="${esc(t.menu)}">${items.map(([a, b]) => `<a href="${a}"><span>${esc(b)}</span></a>`).join('')}</nav><div class="menu-foot">${SOCIAL.map(([n, i, u]) => `<a href="${u}" rel="noopener" aria-label="${esc(t.foot.social.replace('{n}', n))}">${icon(i)}</a>`).join('')}<a class="lang" href="${at({ lang: t.other }, slug === '404' ? '' : slug)}" lang="${t.other}" hreflang="${t.other}">${esc(t.otherName)}</a></div></div>
<main id="main">
${body}
</main>
<footer class="foot" data-ground="dark">
<a class="foot-word" href="${at(t)}" aria-label="${esc(t.home)}">${logo('word')}</a>
<div class="foot-row"><nav class="foot-links" aria-label="Bengin Studios"><a href="${at(t, 'press')}">${esc(t.foot.press)}</a><a href="${at(t, 'logo-film')}">${esc(t.foot.film)}</a><a href="${at(t, 'privacy')}">${esc(t.foot.privacy)}</a><a href="${at({ lang: t.other }, slug === '404' ? '' : slug)}" lang="${t.other}" hreflang="${t.other}">${esc(t.otherName)}</a></nav><div class="foot-social">${SOCIAL.map(([n, i, u]) => `<a href="${u}" rel="noopener" aria-label="${esc(t.foot.social.replace('{n}', n))}">${icon(i)}</a>`).join('')}</div></div>
<div class="foot-row foot-small"><p>© ${k.year} Bengin Studios. ${esc(t.foot.rights)}</p><p>${esc(t.foot.art)}</p></div>
</footer>
</body>
</html>
`;
  };

  const home = (t) => {
    const f = { wide: k.asset('film/hero-1080.mp4'), big: k.asset('film/hero-1440.mp4'), tall: k.asset('film/hero-tall.mp4') };
    const mail = (box, subject) => `${box}@benginstudios.com${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
    const body = `<section class="hero" data-ground="dark">
<div class="hero-film" data-film data-wide="${f.wide}" data-big="${f.big}" data-tall="${f.tall}">${picture('hero', t.hero.alt, { eager: true, tall: [640, 1080] })}</div>
<div class="hero-in">${lines(t.hero.lines, 'h1', 'h-giant')}
<p class="hero-sub">${esc(t.hero.sub)}</p></div>
<div class="hero-foot"><a class="go" href="${at(t, 'logo-film')}"><i class="go-play"></i>${esc(t.hero.film)}</a><button class="hold" type="button" data-hold data-pause="${esc(t.hero.pause)}" data-play="${esc(t.hero.play)}" aria-label="${esc(t.hero.pause)}" hidden><i></i></button></div>
<i class="shaft" aria-hidden="true"></i>
</section>

<section class="studio" id="studio" data-ground="paper">
<div class="studio-sub" data-drift="-0.42" aria-hidden="true"><img src="${k.asset('img/submersible.webp')}" alt="" width="1100" height="699" loading="lazy" decoding="async"></div>
<p class="studio-say" data-in>${esc(t.studio.say)}</p>
<div class="studio-row"><p class="studio-text" data-in>${esc(t.studio.text)}</p>${facts(t.studio.facts, 'studio-facts')}</div>
</section>

<section class="world" id="world" data-ground="dark" data-lamp>
<div class="world-dark" role="img" aria-label="${esc(t.world.alt)}">${picture('eye', '')}</div>
<div class="lamp" aria-hidden="true"><div class="lamp-in">${picture('eye', '')}</div></div>
<div class="lamp-sub" aria-hidden="true"><img src="${k.asset('img/submersible-small.webp')}" alt="" width="320" height="203" decoding="async"></div>
<div class="world-in">${lines(t.world.title, 'h2', 'h-giant')}
<div class="world-row"><p>${esc(t.world.text)}</p>${facts(t.world.facts, 'world-facts')}</div></div>
<p class="world-hint" aria-hidden="true">${esc(t.world.hint)}</p>
</section>

<div class="craft" id="craft">
${t.craft.map((c, i) => `<section class="chapter" data-ground="dark" data-chapter style="--i:${i}"><div class="chapter-pic">${picture(['weather', 'shoal', 'giant'][i], c.alt)}</div><div class="chapter-in">${lines(c.title, 'h2', 'h-giant')}<p data-in>${esc(c.text)}</p></div></section>`).join('\n')}
</div>

<section class="pledge" data-ground="orange">
${lines(t.pledge.lines, 'h2', 'h-giant')}
<p data-in>${esc(t.pledge.text)}</p>
</section>

<section class="contact" id="contact" data-ground="paper">
${lines([t.contact.title], 'h2', 'h-big')}
<ul class="mails">${t.contact.rows.map(([a, b, s]) => `<li data-in><span>${esc(a)}</span><a href="mailto:${mail(b, s)}">${b}<wbr>@benginstudios.com</a></li>`).join('')}</ul>
<a class="btn" href="${at(t, 'press')}">${esc(t.contact.kit)}</a>
</section>`;
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${ORIGIN}/#studio`, name: 'Bengin Studios', url: `${ORIGIN}/`, logo: `${ORIGIN}/icon-512.png`, foundingDate: '2023', email: 'hello@benginstudios.com', description: t.description, sameAs: SOCIAL.map((s) => s[2]) }, { '@type': 'WebSite', name: 'Bengin Studios', alternateName: 'Bengin', url: `${ORIGIN}/`, inLanguage: ['en', 'tr'], publisher: { '@id': `${ORIGIN}/#studio` } }] });
    const preload = `<link rel="preload" as="image" type="image/avif" media="(max-aspect-ratio: 4/5)" imagesrcset="${set('hero-tall', [640, 1080])}" imagesizes="100vw">\n<link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 4/5)" imagesrcset="${set('hero-wide', [1280, 1920, 2560])}" imagesizes="100vw">\n`;
    return doc(t, { title: t.title, description: t.description, body, cls: 'p-home', ld, first: true, preload });
  };

  const press = (t) => {
    const p = t.press, dl = (href, label) => `<a class="get" href="${href}" download>${esc(label)}</a>`;
    const tile = (n, ground) => `<figure class="tile tile-${ground}"><div>${logo(n, `tile-${n}`, 'Bengin Studios')}</div><figcaption><span>${esc(p.names[n])}</span>${dl(`/kit/logo/bengin-${{ mark: 'emblem', line: 'logo-horizontal', stack: 'logo-stacked', crest: 'logo-vertical' }[n]}-${ground === 'dark' ? 'paper' : 'ink'}.svg`, 'SVG')}${dl(`/kit/logo/bengin-${{ mark: 'emblem', line: 'logo-horizontal', stack: 'logo-stacked', crest: 'logo-vertical' }[n]}-${ground === 'dark' ? 'paper' : 'ink'}.png`, 'PNG')}</figcaption></figure>`;
    const says = (label, s) => `<div class="says"><h3>${esc(label)}</h3><p>${esc(s)}</p><button class="copy" type="button" data-copy="${esc(s)}" data-done="${esc(p.copied)}">${esc(p.copy)}</button></div>`;
    const body = `<section class="page-head" data-ground="paper"><h1 class="h-giant">${esc(p.h1)}</h1><div class="page-head-row"><p>${esc(p.intro)}</p><div><a class="btn" href="/kit/bengin-studios-press-kit.zip" download>${esc(p.all)}</a><p class="ask">${esc(p.ask)}: <a href="mailto:press@benginstudios.com">press@benginstudios.com</a></p></div></div></section>
<section class="press-part" data-ground="paper"><h2>${esc(p.sheet)}</h2>${facts(p.facts, 'sheet')}</section>
<section class="press-part" data-ground="paper"><h2>${esc(p.about)}</h2><div>${says(p.inOne, p.short)}${says(p.inFull, p.long)}</div></section>
<section class="press-part press-wide" data-ground="paper"><h2>${esc(p.logos)}</h2><p class="press-note">${esc(p.logoText)}</p><div class="tiles">${tile('line', 'dark')}${tile('stack', 'paper')}${tile('crest', 'orange')}${tile('mark', 'dark')}</div></section>
<section class="press-part press-wide" data-ground="paper"><h2>${esc(p.colours)}</h2><div class="inks">${[['#05090C', 'dark'], ['#ECE8E1', 'paper'], ['#FF5A1F', 'orange']].map(([c, g], i) => `<button class="ink ink-${g} copy" type="button" data-copy="${c}" data-done="${esc(p.copied)}"><b>${esc(p.colourNames[i])}</b><span class="copy-t">${c}</span></button>`).join('')}</div><p class="press-note">${esc(p.type)}</p></section>
<section class="press-part press-wide" data-ground="paper"><h2>${esc(p.stills)}</h2><p class="press-note">${esc(p.stillsText)}</p><div class="stills">${['hero', 'eye', 'weather', 'shoal', 'giant'].map((n, i) => `<figure><img src="${k.asset(`img/${n}-wide-1280.avif`)}" alt="${esc([t.hero.alt, t.world.alt, ...t.craft.map((c) => c.alt)][i])}" width="1280" height="714" loading="lazy" decoding="async"><figcaption><span>${esc(p.stillNames[i])}</span>${dl(`/kit/art/bengin-studios-${['cleft', 'eye', 'weather', 'shoal', 'giant'][i]}.jpg`, 'JPG')}</figcaption></figure>`).join('')}</div></section>
<section class="press-film" data-ground="dark"><div><h2>${esc(p.film)}</h2><p>${esc(p.filmText)}</p><a class="btn" href="/kit/film/bengin-logo-film-1440p60.mp4" download>${esc(p.filmGet)}</a></div><video controls playsinline preload="none" poster="${k.asset('img/logo-film.jpg')}" src="${k.asset('film/logo-film.mp4')}"></video></section>`;
    return doc(t, { slug: 'press', title: p.title, description: p.description, body, cls: 'p-press' });
  };

  const privacy = (t) => doc(t, { slug: 'privacy', title: t.privacy.title, description: t.privacy.description, cls: 'p-text', body: `<section class="page-head" data-ground="paper"><h1 class="h-giant">${esc(t.privacy.h1)}</h1></section>
<section class="prose" data-ground="paper">${t.privacy.parts.map(([h, p]) => `<div><h2>${esc(h)}</h2><p>${p.includes('@') ? `<a href="mailto:${p}">${esc(p)}</a>` : esc(p)}</p></div>`).join('')}<p class="date">${esc(t.privacy.date)}</p></section>` });

  const lost = (t) => doc(t, { slug: '404', title: t.lost.title, description: t.lost.text, index: false, cls: 'p-lost', body: `<section class="lost" data-ground="dark"><div class="lost-pic">${picture('weather', '')}</div><div class="lost-in">${lines(t.lost.h1, 'h1', 'h-giant')}<p>${esc(t.lost.text)}</p><a class="btn" href="${at(t)}">${esc(t.lost.back)}</a></div></section>` });

  const film = (t) => doc(t, { slug: 'logo-film', title: t.filmPage.title, description: t.filmPage.description, index: false, cls: 'p-film', body: `<section class="splash" data-ground="dark"><h1 class="vh">${esc(t.foot.film)}</h1><video data-splash muted playsinline autoplay preload="auto" poster="${k.asset('img/logo-film.jpg')}" src="${k.asset('film/logo-film.mp4')}"></video><div class="splash-row"><button class="btn" type="button" data-again>${esc(t.filmPage.again)}</button><button class="btn btn-line" type="button" data-sound data-on="${esc(t.filmPage.mute)}" data-off="${esc(t.filmPage.sound)}">${esc(t.filmPage.sound)}</button></div></section>` });

  const out = [];
  for (const t of [k.words.en, k.words.tr]) {
    const d = t.lang === 'tr' ? 'tr/' : '';
    out.push({ path: `${d}index.html`, html: home(t) }, { path: `${d}press.html`, html: press(t) }, { path: `${d}privacy.html`, html: privacy(t) }, { path: `${d}logo-film.html`, html: film(t) });
    if (t.lang === 'en') out.push({ path: '404.html', html: lost(t) });
  }
  const day = '2026-12-24';
  out.push({ path: 'sitemap.xml', html: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['', 'press', 'privacy'].flatMap((s) => ['en', 'tr'].map((l) => `<url><loc>${ORIGIN}${at({ lang: l }, s)}</loc><lastmod>${day}</lastmod>${['en', 'tr'].map((m) => `<xhtml:link rel="alternate" hreflang="${m}" href="${ORIGIN}${at({ lang: m }, s)}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n` });
  return out;
}
