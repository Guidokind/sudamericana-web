(() => {
  'use strict';
  // Planos de la flota: al entrar en pantalla, cada vista se "escanea" y aparecen las cotas.
  const sheets = document.querySelectorAll('[data-bp]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = (sheet) => {
    if (sheet.dataset.done) return;
    sheet.dataset.done = '1';
    sheet.classList.add('is-on');
    sheet.querySelectorAll('svg').forEach((svg, i) => {
      if (reduce) { svg.classList.add('bp-static'); return; }
      setTimeout(() => svg.querySelectorAll('animate').forEach((a) => { try { a.beginElement(); } catch (e) { svg.classList.add('bp-static'); } }), i * 350);
    });
  };
  if (reduce || !('IntersectionObserver' in window)) { sheets.forEach(show); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: .2 });
  sheets.forEach((s) => io.observe(s));
})();
