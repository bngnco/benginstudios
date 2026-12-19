(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');
  const onScroll = () => nav && nav.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Sections rise into place as they enter the view.
  const rise = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.rv').forEach((el) => rise.observe(el));

  // Films load when they are near the view and only play while they are in it.
  if (!reduce) {
    const films = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('is-on'), { once: true }); }
          v.play().catch(() => {});
        } else if (v.src) v.pause();
      }
    }, { rootMargin: '300px 0px' });
    document.querySelectorAll('video[data-src]').forEach((v) => films.observe(v));
  }

  // The glass over the unannounced project: the pointer thins the mist where it passes, never clears it.
  const veil = document.getElementById('project');
  if (veil) {
    const glass = veil.querySelector('.veil__glass');
    veil.addEventListener('pointermove', (e) => {
      const r = veil.getBoundingClientRect();
      glass.style.setProperty('--mx', `${e.clientX - r.left}px`);
      glass.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  // Cards are lit from where the pointer is; a soft light follows it down the page.
  document.querySelectorAll('[data-spot]').forEach((grid) => {
    grid.addEventListener('pointermove', (e) => {
      for (const card of grid.children) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx', `${e.clientX - r.left}px`);
        card.style.setProperty('--sy', `${e.clientY - r.top}px`);
      }
    }, { passive: true });
  });
  const glow = document.getElementById('glow');
  if (glow && matchMedia('(hover: hover)').matches && !reduce) {
    addEventListener('pointermove', (e) => {
      glow.classList.add('is-on');
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }, { passive: true });
  }

  // Motes drifting up through the light of the opening.
  const canvas = document.getElementById('motes');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, motes = [], seen = true, px = 0.5;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(Math.min(150, (w * h) / 9000));
      motes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, z: 0.25 + Math.random() * 0.75, p: Math.random() * 6.28 }));
    };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', (e) => { px = e.clientX / innerWidth; }, { passive: true });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) requestAnimationFrame(frame); }).observe(canvas);
    let last = performance.now();
    function frame(now) {
      if (!seen) return;
      const dt = Math.min(50, now - last) / 1000; last = now;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.p += dt * 0.6;
        m.y -= dt * (6 + 16 * m.z);
        m.x += dt * (Math.sin(m.p) * 5 + (px - 0.5) * 14 * m.z);
        if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; }
        if (m.x < -4) m.x = w + 4; else if (m.x > w + 4) m.x = -4;
        // brightest inside the shaft of light, at the top centre
        const lit = Math.max(0, 1 - Math.hypot((m.x - w * 0.5) / (w * 0.34), m.y / (h * 0.8)));
        const a = (0.1 + 0.55 * lit) * m.z * (0.7 + 0.3 * Math.sin(m.p * 2));
        ctx.fillStyle = `rgba(200,255,244,${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(m.x, m.y, 0.5 + 1.3 * m.z, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();
