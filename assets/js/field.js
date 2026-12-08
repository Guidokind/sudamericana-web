(() => {
  'use strict';

  // Lote animado: un avión trabaja el lote en patrón hipódromo (medio campo),
  // deja la franja aplicada y vuelve a base. Se elige un lote al azar en cada carga.
  // Para ver uno en particular: agregar #lote-1 ... #lote-5 a la dirección.

  const svg = document.querySelector('[data-field]');
  if (!svg) return;

  const NS = 'http://www.w3.org/2000/svg';
  const GREEN = '#426f45', GREEN_DARK = '#2f5733', RED = '#dd1838', INK = '#17120f';
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const PLANE = 'M0 -10 L1.6 -7 L1.6 -2.5 L11 -0.5 L11 1.8 L1.6 1.8 L1.1 7 L4.5 8.2 L4.5 9.8 L0 9.3 L-4.5 9.8 L-4.5 8.2 L-1.1 7 L-1.6 1.8 L-11 1.8 L-11 -0.5 L-1.6 -2.5 L-1.6 -7 Z';
  const S = 20;        // ancho de franja (unidades del dibujo)
  const E = 8;         // salida del lote antes de virar
  const SPEED = 290;   // unidades por segundo

  // Cinco lotes con formas de la zona. Las pasadas son verticales en el dibujo;
  // "rot" gira el lote completo. "extra" agrega referencias del terreno.
  const LOTES = [
    { name: 'rectangular', rot: -10, poly: [[0, 0], [200, 0], [200, 220], [0, 220]] },
    { name: 'camino', rot: 8, poly: [[0, 46], [220, 0], [220, 230], [0, 230]],
      extra: (g) => mk('path', { d: 'M-30 52 L250 -6', fill: 'none', stroke: '#8a847d', 'stroke-width': 1.2, 'stroke-dasharray': '6 4', opacity: .7 }, g) },
    { name: 'monte', rot: -14, poly: [[0, 0], [120, 0], [120, 80], [200, 80], [200, 230], [0, 230]],
      extra: (g) => [[138, 22], [160, 40], [182, 20], [150, 62], [178, 60], [196, 44]]
        .forEach(([x, y], i) => mk('circle', { cx: x, cy: y, r: 7 + (i % 3) * 2, fill: 'none', stroke: GREEN_DARK, 'stroke-width': .9, opacity: .55 }, g)) },
    { name: 'canal', rot: 4, poly: [[0, 0], [200, 0], [200, 140], [120, 230], [0, 230]],
      extra: (g) => {
        mk('path', { d: 'M226 130 L126 246', fill: 'none', stroke: GREEN_DARK, 'stroke-width': .9, opacity: .55 }, g);
        mk('path', { d: 'M234 137 L134 253', fill: 'none', stroke: GREEN_DARK, 'stroke-width': .9, opacity: .55 }, g);
      } },
    { name: 'angosto', rot: -22, poly: [[0, 0], [140, 0], [140, 270], [0, 270]] }
  ];

  function mk(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (parent) parent.appendChild(el);
    return el;
  }

  // Extremos (arriba y abajo) del lote sobre la vertical x.
  function span(poly, x) {
    const ys = [];
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
      if (x1 === x2) continue;
      if ((x >= Math.min(x1, x2)) && (x <= Math.max(x1, x2))) ys.push(y1 + (y2 - y1) * (x - x1) / (x2 - x1));
    }
    return [Math.min(...ys), Math.max(...ys)];
  }

  // Orden hipódromo: alterna entre la mitad derecha y la izquierda, siempre virando al mismo lado.
  function raceTrack(n) {
    const h = Math.floor(n / 2), right = [], left = [], out = [];
    for (let i = n - 1; i >= h; i--) right.push(i);
    for (let i = h - 1; i >= 0; i--) left.push(i);
    while (right.length || left.length) {
      if (right.length) out.push(right.shift());
      if (left.length) out.push(left.shift());
    }
    return out;
  }

  const forced = /^#lote-([1-5])$/.exec(location.hash);
  const idx = forced ? Number(forced[1]) - 1 : Math.floor(Math.random() * LOTES.length);
  const lote = LOTES[idx];
  const loteNum = String(forced ? idx + 1 : 1 + Math.floor(Math.random() * 24)).padStart(2, '0');

  const poly = lote.poly;
  const W = Math.max(...poly.map((p) => p[0]));
  const N = Math.round(W / S);
  const X = (i) => S / 2 + i * S;
  const spans = Array.from({ length: N }, (_, i) => span(poly, X(i)));
  const ORDER = raceTrack(N);
  const polyStr = poly.map((p) => p.join(',')).join(' ');

  ['M0 420 C50 320 160 300 205 210 S290 70 360 50',
   'M70 420 C120 350 216 336 261 254 S330 125 360 120',
   'M140 420 C188 380 270 372 312 300 S350 200 360 195']
    .forEach((d) => mk('path', { d, fill: 'none', stroke: GREEN, 'stroke-width': 1, opacity: .16 }, svg));
  const hud = mk('text', { class: 'fld-txt', x: 14, y: 22, 'font-family': MONO, 'font-size': 11, fill: GREEN_DARK, 'letter-spacing': 1 }, svg);

  const fit = mk('g', {}, svg);
  const g = mk('g', { transform: `rotate(${lote.rot})` }, fit);
  const clipId = 'lote-clip-' + idx;
  const defs = mk('defs', {}, svg);
  mk('polygon', { points: polyStr }, mk('clipPath', { id: clipId }, defs));

  if (lote.extra) lote.extra(g);
  mk('polygon', { points: polyStr, fill: '#efe9dc', stroke: GREEN, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g);
  const bandsG = mk('g', { 'clip-path': `url(#${clipId})` }, g);
  const bands = spans.map(([, ]) => mk('rect', { x: 0, y: 0, width: S, height: 0, fill: GREEN, opacity: .28 }, bandsG));
  bands.forEach((b, i) => b.setAttribute('x', X(i) - S / 2));
  spans.forEach(([t, b], i) => mk('line', { x1: X(i), y1: t, x2: X(i), y2: b, stroke: GREEN, 'stroke-width': .6, 'stroke-dasharray': '3 4', opacity: .55 }, g));
  const midX = X(Math.floor(N / 2)) - S / 2;
  const [mt, mb] = span(poly, midX);
  mk('line', { x1: midX, y1: mt - 4, x2: midX, y2: mb + 4, stroke: RED, 'stroke-width': .7, 'stroke-dasharray': '1 3', opacity: .6 }, g);
  const tracks = mk('g', {}, g);

  // Recorrido: pasadas y virajes.
  const segs = [];
  ORDER.forEach((c, j) => {
    const up = j % 2 === 0;
    const [t, b] = spans[c];
    segs.push({ k: 'pass', c, up, j, t, b, d: up ? `M${X(c)} ${b} L${X(c)} ${t}` : `M${X(c)} ${t} L${X(c)} ${b}` });
    if (j < N - 1) {
      const n = ORDER[j + 1], [tn, bn] = spans[n], r = Math.abs(X(c) - X(n)) / 2;
      if (up) {
        const y = Math.min(t, tn) - E, sweep = X(n) < X(c) ? 0 : 1;
        segs.push({ k: 'turn', d: `M${X(c)} ${t} L${X(c)} ${y} A${r} ${r} 0 0 ${sweep} ${X(n)} ${y} L${X(n)} ${tn}` });
      } else {
        const y = Math.max(b, bn) + E, sweep = X(n) > X(c) ? 0 : 1;
        segs.push({ k: 'turn', d: `M${X(c)} ${b} L${X(c)} ${y} A${r} ${r} 0 0 ${sweep} ${X(n)} ${y} L${X(n)} ${bn}` });
      }
    }
  });
  segs.forEach((s) => { if (s.k === 'turn') s.tr = mk('path', { d: s.d, fill: 'none', stroke: GREEN_DARK, 'stroke-width': .9, opacity: .6 }, tracks); });

  // Encuadre automático: el lote y sus virajes ocupan el dibujo, giren como giren.
  const bb = fit.getBBox();
  const box = { x: 16, y: 40, w: 328, h: 360 };
  const k = Math.min(box.w / bb.width, box.h / bb.height);
  fit.setAttribute('transform', `translate(${box.x + (box.w - bb.width * k) / 2 - bb.x * k} ${box.y + (box.h - bb.height * k) / 2 - bb.y * k}) scale(${k})`);

  // Entrada desde la base y salida de regreso (fuera del encuadre).
  const first = segs[0], last = segs[segs.length - 1];
  const maxY = Math.max(...spans.map((s) => s[1]));
  const minY = Math.min(...spans.map((s) => s[0]));
  segs.unshift({ k: 'in', d: `M${X(first.c)} ${maxY + 260} L${X(first.c)} ${first.b}` });
  const lx = X(last.c);
  segs.push({ k: 'out', d: last.up
    ? `M${lx} ${last.t} L${lx} ${last.t - 22} C${lx} ${minY - 110} ${W} ${minY - 130} ${W + 400} ${minY - 110}`
    : `M${lx} ${last.b} L${lx} ${last.b + 22} C${lx} ${maxY + 110} ${W} ${maxY + 130} ${W + 400} ${maxY + 100}` });

  let total = 0;
  segs.forEach((s) => {
    s.el = mk('path', { d: s.d, fill: 'none', stroke: 'none' }, g);
    s.len = s.el.getTotalLength();
    s.a = total;
    total += s.len;
    if (s.tr) s.tr.setAttribute('stroke-dasharray', `0 ${s.len * 2}`);
  });
  const plane = mk('g', { opacity: 0 }, g);
  mk('path', { d: PLANE, fill: INK }, plane);

  const draw = (d) => {
    const prog = (z) => (d >= z.a + z.len ? 1 : d <= z.a ? 0 : (d - z.a) / z.len);
    segs.forEach((z) => {
      const f = prog(z);
      if (z.k === 'pass') {
        const span = z.b - z.t, pos = f * span;
        const y0 = z.up ? z.b - pos : z.t - S, y1 = z.up ? z.b + S : z.t + pos;
        bands[z.c].setAttribute('y', y0);
        bands[z.c].setAttribute('height', f > 0 ? Math.max(0, y1 - y0) : 0);
      }
      if (z.tr) z.tr.setAttribute('stroke-dasharray', `${f * z.len} ${z.len * 2}`);
    });
    const passes = segs.filter((z) => z.k === 'pass');
    const pct = Math.round(passes.reduce((a, z) => a + prog(z), 0) / N * 100);
    if (d >= total) {
      plane.setAttribute('opacity', 0);
      hud.textContent = `LOTE ${loteNum} · TRABAJO COMPLETO`;
      return false;
    }
    const s = segs.find((z) => d < z.a + z.len), l = d - s.a;
    const p = s.el.getPointAtLength(l);
    const a = s.el.getPointAtLength(Math.max(0, l - 1.5)), b = s.el.getPointAtLength(Math.min(s.len, l + 1.5));
    plane.setAttribute('opacity', 1);
    plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90})`);
    hud.textContent = s.k === 'pass' ? `LOTE ${loteNum} · PASADA ${s.j + 1}/${N} · ${pct}%`
      : s.k === 'turn' ? `LOTE ${loteNum} · VIRAJE · ${pct}%`
      : s.k === 'in' ? `LOTE ${loteNum} · INGRESO` : `LOTE ${loteNum} · REGRESO A BASE`;
    return true;
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    draw(total);
  } else {
    const t0 = performance.now() + 600;
    const tick = (now) => { if (draw(Math.max(0, now - t0) / 1000 * SPEED)) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
})();
