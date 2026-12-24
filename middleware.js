// The door of the private part: everything under /gmbeta, pages and files alike, passes through here first.
// Settings (Vercel, Project, Settings, Environment Variables): GMBETA_PASSWORD, GMBETA_SECRET. Without them the address does not exist.
export const config = { matcher: ['/gmbeta', '/gmbeta/:path*'] };

const COOKIE = 'kapi', DAYS = 30, bytes = new TextEncoder();
const HEAD = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow, noarchive', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" };

async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', bytes.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, bytes.encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// Both sides are signed first: equal length, and the time needed says nothing about the password.
async function same(secret, a, b) {
  const [x, y] = await Promise.all([sign(secret, a), sign(secret, b)]);
  let d = 0;
  for (let i = 0; i < x.length; i += 1) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
const ticket = async (secret, password, until) => `${until}.${await sign(secret, `${until}|${await sign(secret, password)}`)}`;

const page = (to, wrong) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#05090c"><title>Bengin Studios</title><style>
@font-face{font-family:Archivo;src:url(/door/archivo.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box}html{background:#05090c;color:#f3f1ec;font:500 18px/1.4 Archivo,Arial,sans-serif;color-scheme:dark}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:32px 24px}
form{width:min(100%,400px)}svg{width:92px;display:block;margin-bottom:46px}h1{font-size:38px;font-weight:800;font-stretch:125%;letter-spacing:-.028em;line-height:1;margin:0 0 30px}
label{display:block;margin-bottom:8px}input{width:100%;height:60px;padding:0 18px;border:0;background:#f3f1ec;color:#05090c;font:600 20px Archivo,Arial,sans-serif;border-radius:0}
button{width:100%;height:60px;margin-top:12px;border:0;background:#ff5a1f;color:#05090c;font:800 19px Archivo,Arial,sans-serif;font-stretch:115%;cursor:pointer;border-radius:0}button:hover{background:#ece8e1}
:focus-visible{outline:3px solid #ff5a1f;outline-offset:4px}p{color:#ff8a5f;font-weight:700;margin:16px 0 0}</style></head><body>
<form method="post" action="/gmbeta"><svg viewBox="0 0 120 120" fill="#ece8e1" aria-hidden="true"><path d="M0 0H34L27 120H0ZM39.5 0H78A32 32 0 0 1 100.158 55.088A34 34 0 0 1 86 120H47Z"/></svg><h1>Kapalı bölüm</h1>
<input type="hidden" name="to" value="${to}"><label for="s">Şifre</label><input id="s" name="sifre" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required autofocus>
<button>Gir</button>${wrong ? '<p role="alert">Şifre yanlış. Tekrar dene.</p>' : ''}</form></body></html>`;

// Only a plain path inside the private part is accepted as the place to go to.
const inside = (to) => (/^\/gmbeta(\/[\w\-/.]*)?$/.test(to || '') && !to.includes('..') && !to.includes('//') ? to : '/gmbeta');

export default async function middleware(request) {
  const password = process.env.GMBETA_PASSWORD, secret = process.env.GMBETA_SECRET, url = new URL(request.url);
  if (!password || !secret) return new Response('Not found', { status: 404, headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } });
  const go = (to, cookie) => new Response(null, { status: 303, headers: { location: to, 'set-cookie': cookie, 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } });
  const mark = (value, age) => `${COOKIE}=${value}; Path=/gmbeta; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;

  if (request.method === 'POST') {
    if (url.pathname === '/gmbeta/kilit') return go('/gmbeta', mark('', 0));
    const form = new URLSearchParams((await request.text()).slice(0, 2000)), to = inside(form.get('to'));
    if (await same(secret, (form.get('sifre') || '').trim(), password)) return go(to, mark(await ticket(secret, password, Math.floor(Date.now() / 1000) + DAYS * 86400), DAYS * 86400));
    await new Promise((r) => setTimeout(r, 700));
    return new Response(page(to, true), { status: 401, headers: HEAD });
  }

  const has = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) || '', until = Number(has.split('.')[0]);
  if (until > Date.now() / 1000 && (await same(secret, has, await ticket(secret, password, until)))) {
    const file = /\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith('.html');
    return new Response(null, { headers: { 'x-middleware-next': '1', 'cache-control': file ? 'private, no-cache' : 'private, no-store', 'x-robots-tag': 'noindex, nofollow, noarchive', 'referrer-policy': 'no-referrer' } });
  }
  return new Response(page(inside(url.pathname), false), { status: 401, headers: HEAD });
}
