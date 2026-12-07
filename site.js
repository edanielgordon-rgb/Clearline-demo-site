(() => {
  const root = document.documentElement;
  root.classList.add('js');

  /* ---------- scroll wash ---------- */
  const wash = document.querySelector('[data-wash]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (wash) {
    const car = wash.querySelector('.wash__car');
    const tag = wash.querySelector('[data-wash-tag]');
    const hint = wash.querySelector('[data-wash-hint]');
    const dirtyImg = wash.querySelector('.wash__img--dirty');
    let state = '';
    let ticking = false;

    // No dirty photo yet: fall back to a grime layer over a copy of the clean photo.
    const clean = wash.querySelector('.wash__img--clean');
    const useFallback = () => {
      if (!clean || !clean.naturalWidth) return;
      const copy = clean.cloneNode();
      copy.className = 'wash__img wash__img--fake';
      copy.alt = '';
      copy.style.filter = 'saturate(0.35) brightness(0.82) sepia(0.35) contrast(0.92)';
      wash.querySelector('.wash__dirt').prepend(copy);
    };
    if (dirtyImg) {
      dirtyImg.addEventListener('error', () => { dirtyImg.remove(); if (clean.complete) useFallback(); else clean.addEventListener('load', useFallback, { once: true }); }, { once: true });
    }

    const setState = (s) => {
      if (s === state) return;
      state = s;
      if (s === 'muddy') { tag.textContent = 'Muddy'; tag.classList.remove('tag--in'); hint.textContent = 'Scroll to wash it'; }
      if (s === 'washing') { tag.textContent = 'Washing'; tag.classList.remove('tag--in'); hint.textContent = 'Foam, rinse, dry'; }
      if (s === 'clean') { tag.textContent = 'Clean'; tag.classList.add('tag--in'); hint.textContent = 'Keys back in about 90 minutes'; }
    };

    const update = () => {
      ticking = false;
      const rect = wash.getBoundingClientRect();
      const travel = wash.offsetHeight - window.innerHeight;
      // the wipe runs over the middle 70 percent of the pinned scroll
      const raw = travel > 0 ? -rect.top / travel : 1;
      const p = Math.min(1, Math.max(0, (raw - 0.1) / 0.7));
      car.style.setProperty('--p', p.toFixed(4));
      car.style.setProperty('--foam', p > 0.01 && p < 0.99 ? '1' : '0');
      setState(p < 0.02 ? 'muddy' : p < 0.98 ? 'washing' : 'clean');
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

    const start = () => {
      if (reduce.matches) { setState('clean'); window.removeEventListener('scroll', onScroll); return; }
      setState('muddy');
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      update();
    };
    reduce.addEventListener('change', start);
    start();
  }

  /* ---------- package switcher ---------- */
  document.querySelectorAll('[data-switcher]').forEach((sw) => {
    const tabs = [...sw.querySelectorAll('[role="tab"]')];
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = e.key;
        let n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0];
        if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  // "Book this" buttons preselect the package in the form
  document.querySelectorAll('[data-pick]').forEach((b) => {
    b.addEventListener('click', () => {
      const r = document.querySelector(`input[name="service"][value="${b.dataset.pick}"]`);
      if (r) r.checked = true;
    });
  });

  /* ---------- hours: mark today ---------- */
  const today = new Date().getDay();
  const row = document.querySelector(`.hours tr[data-day="${today}"]`);
  if (row) row.classList.add('is-today');

  /* ---------- booking form (preview stub: sends nothing) ---------- */
  const form = document.querySelector('[data-booking]');
  if (form) {
    const day = form.querySelector('#f-day');
    const t = new Date();
    t.setDate(t.getDate() + 1);
    day.min = t.toISOString().slice(0, 10);

    const checks = [
      ['car', (v) => v.trim().length >= 3],
      ['day', (v) => { if (!v) return false; const d = new Date(v + 'T12:00:00').getDay(); return d >= 2 && d <= 6; }],
      ['name', (v) => v.trim().length >= 1],
      ['phone', (v) => v.replace(/\D/g, '').length >= 10],
    ];

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      checks.forEach(([name, ok]) => {
        const input = form.elements[name];
        const err = document.getElementById('e-' + name);
        const good = ok(input.value);
        input.setAttribute('aria-invalid', String(!good));
        if (!good) input.setAttribute('aria-describedby', 'e-' + name); else input.removeAttribute('aria-describedby');
        err.hidden = good;
        if (!good && !first) first = input;
      });
      if (first) { first.focus(); return; }

      const data = Object.fromEntries(new FormData(form));
      // Preview stub. At delivery this posts to the shop's booking tool or Cal.com / Google Calendar.
      console.info('[preview] booking not sent', data);

      const when = new Date(data.day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      const done = document.querySelector('[data-booked]');
      done.querySelector('[data-booked-name]').textContent = data.name.trim().split(' ')[0];
      done.querySelector('[data-booked-line]').textContent = `${data.service} for your ${data.car.trim()}, ${when}, ${data.time.toLowerCase()}.`;
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
  }
})();
