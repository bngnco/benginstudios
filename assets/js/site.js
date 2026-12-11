// Bengin Studios — site behaviour. No dependencies, no network calls.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header turns solid once the page has moved, and the phone menu opens and closes.
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const solid = () => header && header.classList.toggle('is-solid', scrollY > 24 || document.body.classList.contains('nav-open'));
  addEventListener('scroll', solid, { passive: true });
  const setNav = (open) => {
    document.body.classList.toggle('nav-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    solid();
  };
  if (toggle) toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setNav(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  solid();

  document.querySelectorAll('[data-year]').forEach((n) => { n.textContent = String(new Date().getFullYear()); });

  // Sections rise into place the first time they are seen.
  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) items.forEach((n) => n.classList.add('in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach((n) => io.observe(n));
  }

  // Drifting light in the water: small motes rising, a few slow lures. Drawn only while on screen.
  function drift(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const deep = canvas.dataset.drift === 'deep';
    const tints = deep ? ['98,228,255', '25,199,179', '190,235,255', '244,215,168'] : ['190,225,255', '98,228,255', '244,215,168'];
    let w = 0, h = 0, motes = [], lures = [], raf = 0, seen = false, last = 0;
    const rand = (a, b) => a + Math.random() * (b - a);
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, (w * h) / (deep ? 5200 : 9000)));
      motes = Array.from({ length: count }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(0.5, deep ? 2.1 : 1.7), v: rand(4, 16), s: rand(0, 6.28), a: rand(0.15, 0.8), t: tints[Math.floor(rand(0, tints.length))] }));
      lures = Array.from({ length: deep ? 5 : 3 }, () => ({ x: rand(0, w), y: rand(h * 0.25, h), r: rand(40, 110), vx: rand(-7, 7), vy: rand(-4, 4), s: rand(0, 6.28), t: tints[Math.floor(rand(0, 2))] }));
    };
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      ctx.clearRect(0, 0, w, h);
      for (const l of lures) {
        l.x += l.vx * dt; l.y += l.vy * dt; l.s += dt * 0.5;
        if (l.x < -l.r) l.x = w + l.r; if (l.x > w + l.r) l.x = -l.r;
        if (l.y < h * 0.15 || l.y > h + l.r) l.vy = -l.vy;
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        const a = (deep ? 0.16 : 0.09) * (0.6 + 0.4 * Math.sin(l.s));
        g.addColorStop(0, `rgba(${l.t},${a})`); g.addColorStop(1, `rgba(${l.t},0)`);
        ctx.fillStyle = g; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
      for (const m of motes) {
        m.y -= m.v * dt; m.s += dt; m.x += Math.sin(m.s * 0.7) * 6 * dt;
        if (m.y < -4) { m.y = h + 4; m.x = rand(0, w); }
        const a = m.a * (0.55 + 0.45 * Math.sin(m.s * 1.3));
        ctx.fillStyle = `rgba(${m.t},${a * 0.22})`; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 3.2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = `rgba(${m.t},${a})`; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.2832); ctx.fill();
      }
      if (seen && !reduce && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); };
    size();
    addEventListener('resize', () => { size(); if (reduce) frame(performance.now()); });
    if (reduce || !('IntersectionObserver' in window)) { seen = true; frame(performance.now()); return; }
    new IntersectionObserver((entries) => { seen = entries[0].isIntersecting; if (seen) start(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (seen && !document.hidden) start(); });
  }
  document.querySelectorAll('canvas[data-drift]').forEach(drift);

  // Press page: copy a block of text.
  document.querySelectorAll('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    const source = document.querySelector(button.dataset.copy);
    if (!source) return;
    const label = button.textContent;
    try { await navigator.clipboard.writeText(source.innerText.trim()); button.textContent = 'Copied'; }
    catch { button.textContent = 'Select and copy'; }
    setTimeout(() => { button.textContent = label; }, 1800);
  }));

  // Contact page: the form writes an email in the visitor's own mail app. Nothing is sent to a server.
  const form = document.querySelector('form[data-mailto]');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const topic = String(data.get('topic') || 'General');
    const to = topic === 'Press' ? form.dataset.press : form.dataset.mailto;
    const subject = `[${topic}] ${String(data.get('subject') || 'Hello from benginstudios.com')}`;
    const body = `${String(data.get('message') || '')}\n\n— ${String(data.get('name') || '')}${data.get('org') ? `, ${String(data.get('org'))}` : ''}`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
