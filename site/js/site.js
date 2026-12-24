// benginstudios.com: films, header, menu, the lamp, the chapters. No libraries.
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* the opening can be skipped with any key, click or scroll */
const ident = $('.ident');
if (ident && root.classList.contains('opening')) {
  const end = () => { root.classList.remove('opening'); ident.remove(); ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((n) => removeEventListener(n, end)); };
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((n) => addEventListener(n, end, { passive: true }));
  setTimeout(end, 2150);
}

/* things that rise into place when they are seen */
const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
const start = () => { $$('[data-in]').forEach((e) => seen.observe(e)); $$('.ln:first-child').forEach((e) => seen.observe(e.parentElement)); };
if (root.classList.contains('opening')) setTimeout(start, 1250); else start();

/* the film over the hero picture: the file fits the screen, and it rests when it is out of sight */
const film = $('[data-film]'), hold = $('[data-hold]');
if (film && !calm.matches && !navigator.connection?.saveData) {
  const v = document.createElement('video'), tall = matchMedia('(max-aspect-ratio: 4/5)');
  let held = false, near = true;
  const pick = () => (tall.matches ? film.dataset.tall : innerWidth * Math.min(devicePixelRatio, 2) > 2100 ? film.dataset.big : film.dataset.wide);
  const run = () => { if (held || !near || document.hidden) v.pause(); else v.play().catch(() => {}); };
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
  v.addEventListener('playing', () => { v.classList.add('is-on'); hold.hidden = false; });
  const load = () => { v.classList.remove('is-on'); v.src = pick(); if (!v.isConnected) film.append(v); run(); };
  if (document.readyState === 'complete') load(); else addEventListener('load', load, { once: true });
  tall.addEventListener('change', load);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }).observe(film);
  document.addEventListener('visibilitychange', run);
  hold.addEventListener('click', () => { held = !held; hold.classList.toggle('is-held', held); hold.setAttribute('aria-label', held ? hold.dataset.play : hold.dataset.pause); run(); });
}

/* header: takes the colour of the ground beneath it, leaves on the way down, returns on the way up */
const bar = $('[data-top]'), grounds = $$('main [data-ground], .foot'), burger = $('.burger'), menu = $('#menu');
let last = scrollY, open = false;
const head = () => {
  const y = scrollY, under = grounds.filter((g) => { const r = g.getBoundingClientRect(); return r.top <= 38 && r.bottom > 38; }).pop(), ground = open ? 'dark' : under?.dataset.ground || 'dark';
  bar.classList.toggle('is-paper', ground === 'paper'); bar.classList.toggle('is-orange', ground === 'orange');
  if (Math.abs(y - last) > 6) { bar.classList.toggle('is-away', y > last && y > 140 && !open); last = y; }
  bar.classList.toggle('is-solid', y > innerHeight * 0.5 && !open);
};

/* phone menu */
if (menu) {
  const rest = [$('#main'), $('.foot')], label = $('.burger-t');
  $$('nav a', menu).forEach((a, i) => a.style.setProperty('--n', i));
  const set = (on) => {
    if (on === open) return; open = on; burger.setAttribute('aria-expanded', on); label.textContent = on ? burger.dataset.close : burger.dataset.open; rest.forEach((e) => { e.inert = on; }); document.body.style.overflow = on ? 'hidden' : '';
    if (on) { menu.hidden = false; menu.getBoundingClientRect(); menu.classList.add('is-open'); } else { menu.classList.remove('is-open'); setTimeout(() => { if (!open) menu.hidden = true; }, calm.matches ? 0 : 700); }
    head();
  };
  burger.addEventListener('click', () => set(!open));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); burger.focus(); } });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  matchMedia('(min-width: 1021px)').addEventListener('change', () => set(false));
}

/* scroll: drifting pictures and the chapters that slide over one another */
const drift = $$('[data-drift]'), chapters = $$('[data-chapter]');
let queued = false;
const scroll = () => {
  queued = false; head();
  if (calm.matches) return;
  for (const e of drift) { const r = e.parentElement.getBoundingClientRect(); if (r.top < innerHeight * 1.4 && r.bottom > 0) e.style.transform = `translateY(${(r.top - innerHeight * 0.45) * -e.dataset.drift}px)`; }
  chapters.forEach((c, i) => { const next = chapters[i + 1]; if (next) c.style.setProperty('--p', clamp(1 - next.getBoundingClientRect().top / innerHeight).toFixed(3)); });
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(scroll); } }, { passive: true });
addEventListener('resize', scroll); scroll();

/* the lamp: a small submersible explores an animal that is too large to be seen whole */
const world = $('[data-lamp]');
if (world) {
  const lamp = $('.lamp', world), inner = $('.lamp-in', world), sub = $('.lamp-sub', world), hull = $('img', sub);
  let w = 0, h = 0, wide = true, L = 0, sw = 0, x = 0, y = 0, tx = 0, ty = 0, dir = -1, side = -1, steered = -9e9, on = false, frame = 0, before = 0;
  const size = () => { w = world.clientWidth; h = world.clientHeight; wide = matchMedia('(min-aspect-ratio: 4/5)').matches; L = lamp.offsetWidth; sw = sub.offsetWidth; inner.style.width = `${w}px`; inner.style.height = `${h}px`; };
  const draw = () => {
    lamp.style.transform = `translate3d(${x}px,${y}px,0)`; inner.style.transform = `translate3d(${L / 2 - x}px,${L / 2 - y}px,0)`;
    const bob = calm.matches ? 0 : Math.sin(before / 900) * 5;
    sub.style.transform = `translate3d(${clamp(x - side * L * 0.21, sw * 0.6, w - sw * 0.6) - sw / 2}px,${y + L * 0.05 + bob}px,0)`; hull.style.transform = `scaleX(${dir}) rotate(${clamp((ty - y) * 0.05, -9, 9)}deg)`;
  };
  const step = (now) => {
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016); before = now;
    if (now - steered > 4200) { const t = now / 1000; tx = w * (wide ? 0.66 + 0.12 * Math.sin(t * 0.31) : 0.46 + 0.16 * Math.sin(t * 0.31)); ty = h * ((wide ? 0.4 : 0.25) + 0.09 * Math.sin(t * 0.47)); dir = -1; }
    const k = 1 - Math.exp(-dt * (now - steered > 4200 ? 1.2 : 5)); x += (tx - x) * k; y += (ty - y) * k; side += (dir - side) * (1 - Math.exp(-dt * 3.2));
    if (now - steered < 4200 && Math.abs(tx - x) > 40) dir = tx > x ? 1 : -1;
    draw(); if (on) frame = requestAnimationFrame(step);
  };
  const aim = (e) => { const r = world.getBoundingClientRect(); tx = clamp(e.clientX - r.left, 0, w); ty = clamp(e.clientY - r.top, 0, h); steered = performance.now(); world.classList.add('is-steered'); if (calm.matches) { x = tx; y = ty; draw(); } };
  size(); x = tx = w * (wide ? 0.63 : 0.5); y = ty = h * (wide ? 0.44 : 0.27); draw();
  addEventListener('resize', () => { size(); draw(); });
  world.addEventListener('pointermove', aim); world.addEventListener('pointerdown', aim);
  if (!calm.matches) new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(frame); if (on) { size(); frame = requestAnimationFrame(step); } }).observe(world);
}

/* press page: copy buttons */
for (const b of $$('.copy')) {
  const t = $('.copy-t', b) || b, was = t.textContent;
  b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); t.textContent = b.dataset.done; setTimeout(() => { t.textContent = was; }, 1600); } catch { /* the text can still be selected by hand */ } });
}

/* the logo film on its own page */
const splash = $('[data-splash]');
if (splash) {
  const sound = $('[data-sound]'), again = () => { splash.currentTime = 0; splash.play().catch(() => {}); };
  $('[data-again]').addEventListener('click', again);
  sound.addEventListener('click', () => { splash.muted = !splash.muted; sound.textContent = splash.muted ? sound.dataset.off : sound.dataset.on; if (!splash.muted) again(); });
}
