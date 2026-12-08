(() => {
  'use strict';

  // Franja de clima de la portada: Villa Ángela, datos de Open-Meteo.
  const strip = document.querySelector('[data-wx-strip]');
  if (strip) {
    const set = (key, value) => {
      const el = strip.querySelector(`[data-wx="${key}"]`);
      if (el) el.textContent = value;
    };
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    const toDir = (deg) => dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', '-27.57');
    url.searchParams.set('longitude', '-60.72');
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m');
    url.searchParams.set('wind_speed_unit', 'kmh');
    url.searchParams.set('timezone', 'America/Argentina/Cordoba');

    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(({ current: c }) => {
        set('temp', `${Math.round(c.temperature_2m)}°`);
        set('wind', `${Math.round(c.wind_speed_10m)} km/h ${toDir(c.wind_direction_10m)}`);
        set('gust', `${Math.round(c.wind_gusts_10m)}`);
        set('hum', `${Math.round(c.relative_humidity_2m)}%`);
      })
      .catch(() => {
        strip.classList.add('is-off');
        const title = strip.querySelector('[data-wx-title]');
        if (title) title.textContent = 'Clima y pronóstico de Villa Ángela';
      });
  }


  // Lote trabajado en patrón hipódromo (medio campo): pasadas, virajes y regreso a base.
  const field = document.querySelector('[data-field]');
  if (field) {
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      if (parent) parent.appendChild(el);
      return el;
    };
    const GREEN = '#426f45', GREEN_DARK = '#2f5733', RED = '#dd1838', INK = '#17120f';
    const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const PLANE = 'M0 -10 L1.6 -7 L1.6 -2.5 L11 -0.5 L11 1.8 L1.6 1.8 L1.1 7 L4.5 8.2 L4.5 9.8 L0 9.3 L-4.5 9.8 L-4.5 8.2 L-1.1 7 L-1.6 1.8 L-11 1.8 L-11 -0.5 L-1.6 -2.5 L-1.6 -7 Z';
    const W = 200, H = 220, S = 20, N = 10, E = 8, SPEED = 290;
    const ORDER = [9, 4, 8, 3, 7, 2, 6, 1, 5, 0];
    const X = (i) => S / 2 + i * S;

    ['M0 420 C50 320 160 300 205 210 S290 70 360 50',
     'M70 420 C120 350 216 336 261 254 S330 125 360 120',
     'M140 420 C188 380 270 372 312 300 S350 200 360 195']
      .forEach((d) => mk('path', { d, fill: 'none', stroke: GREEN, 'stroke-width': 1, opacity: .16 }, field));
    const hud = mk('text', { class: 'fld-txt', x: 14, y: 22, 'font-family': MONO, 'font-size': 11, fill: GREEN_DARK, 'letter-spacing': 1 }, field);

    const g = mk('g', { transform: 'translate(100 105) rotate(-10)' }, field);
    mk('rect', { x: 0, y: 0, width: W, height: H, fill: '#efe9dc', stroke: GREEN, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g);
    mk('line', { x1: W / 2, y1: -4, x2: W / 2, y2: H + 4, stroke: RED, 'stroke-width': .7, 'stroke-dasharray': '1 3', opacity: .6 }, g);
    const bands = [];
    for (let i = 0; i < N; i++) bands[i] = mk('rect', { x: X(i) - S / 2, y: 0, width: S, height: 0, fill: GREEN, opacity: .28 }, g);
    for (let i = 0; i < N; i++) mk('line', { x1: X(i), y1: 0, x2: X(i), y2: H, stroke: GREEN, 'stroke-width': .6, 'stroke-dasharray': '3 4', opacity: .55 }, g);
    const tracks = mk('g', {}, g);

    const segs = [{ d: `M${X(9)} ${H + 170} L${X(9)} ${H}`, k: 'in' }];
    ORDER.forEach((c, j) => {
      const up = j % 2 === 0;
      segs.push({ d: up ? `M${X(c)} ${H} L${X(c)} 0` : `M${X(c)} 0 L${X(c)} ${H}`, k: 'pass', c, up, j });
      if (j < N - 1) {
        const n = ORDER[j + 1], r = Math.abs(X(c) - X(n)) / 2;
        segs.push({ k: 'turn', d: up
          ? `M${X(c)} 0 L${X(c)} ${-E} A${r} ${r} 0 0 0 ${X(n)} ${-E} L${X(n)} 0`
          : `M${X(c)} ${H} L${X(c)} ${H + E} A${r} ${r} 0 0 0 ${X(n)} ${H + E} L${X(n)} ${H}` });
      }
    });
    segs.push({ d: `M${X(0)} ${H} L${X(0)} ${H + 22} C${X(0)} ${H + 100} ${W} ${H + 120} ${W + 330} ${H + 90}`, k: 'out' });

    let total = 0;
    segs.forEach((s) => {
      s.el = mk('path', { d: s.d, fill: 'none', stroke: 'none' }, g);
      s.len = s.el.getTotalLength();
      s.a = total;
      total += s.len;
      if (s.k === 'turn') s.tr = mk('path', { d: s.d, fill: 'none', stroke: GREEN_DARK, 'stroke-width': .9, opacity: .6, 'stroke-dasharray': `0 ${s.len * 2}` }, tracks);
    });
    const plane = mk('g', { opacity: 0 }, g);
    mk('path', { d: PLANE, fill: INK }, plane);

    const draw = (d) => {
      const prog = (z) => (d >= z.a + z.len ? 1 : d <= z.a ? 0 : (d - z.a) / z.len);
      segs.forEach((z) => {
        const f = prog(z);
        if (z.k === 'pass') {
          const h = f * H;
          bands[z.c].setAttribute('height', h);
          bands[z.c].setAttribute('y', z.up ? H - h : 0);
        }
        if (z.tr) z.tr.setAttribute('stroke-dasharray', `${f * z.len} ${z.len * 2}`);
      });
      const pct = Math.round(segs.filter((z) => z.k === 'pass').reduce((a, z) => a + prog(z), 0) / N * 100);
      if (d >= total) {
        plane.setAttribute('opacity', 0);
        hud.textContent = 'LOTE 01 · TRABAJO COMPLETO';
        return false;
      }
      const s = segs.find((z) => d < z.a + z.len), l = d - s.a;
      const p = s.el.getPointAtLength(l);
      const a = s.el.getPointAtLength(Math.max(0, l - 1.5)), b = s.el.getPointAtLength(Math.min(s.len, l + 1.5));
      plane.setAttribute('opacity', 1);
      plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90})`);
      hud.textContent = s.k === 'pass' ? `HIPÓDROMO · PASADA ${s.j + 1}/${N} · ${pct}%`
        : s.k === 'turn' ? `HIPÓDROMO · VIRAJE · ${pct}%`
        : s.k === 'in' ? 'LOTE 01 · INGRESO' : 'COMPLETO · REGRESO A BASE';
      return true;
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(total);
    } else {
      const t0 = performance.now() + 600;
      const tick = (now) => {
        if (draw(Math.max(0, now - t0) / 1000 * SPEED)) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // Medición de clics en WhatsApp y llamada (Google Tag Manager).
  document.querySelectorAll('[data-track]').forEach((link) => {
    link.addEventListener('click', () => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'contact_click', channel: link.dataset.track });
    });
  });
})();
