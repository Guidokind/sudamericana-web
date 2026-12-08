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


  // Medición de clics en WhatsApp y llamada (Google Tag Manager).
  document.querySelectorAll('[data-track]').forEach((link) => {
    link.addEventListener('click', () => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'contact_click', channel: link.dataset.track });
    });
  });
})();
