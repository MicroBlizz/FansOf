// Fans Of · /gestion, pestaña COLA: cómo se escriben duraciones, horas, fechas, tokens y tamaños (cola.js, y el semáforo de Yoshi a través de cola.js).
// Solo formato, sin estado: la hora y la fecha son las del navegador.
'use strict';
const COLA_FORMATO = (() => {
  const fmt = s => { s = Math.round(s); if (s < 60) return s + ' s'; const m = Math.floor(s / 60); if (m < 60) return m + ' min' + (s % 60 && m < 20 ? ' ' + (s % 60) + ' s' : ''); return Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
  const hora = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const ktok = t => t >= 1000 ? (t / 1000).toFixed(t >= 10000 ? 0 : 1) + 'k' : String(t);
  const tam = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const fecha = ms => { const d = new Date(ms); return 'las ' + hora(ms) + ' del ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  // «Artefactos de GitHub: X de 500 MB» (tarea 877): rojo pasado el 70 % del tope del plan gratis. Sin dato (el token no los lee): nada.
  const TOPE_ARTEFACTOS = 500 * 1048576;
  const artefactos = bytes => {
    if (typeof bytes !== 'number') return '';
    const texto = 'Artefactos de GitHub: ' + (bytes / 1048576).toFixed(0) + ' de 500 MB';
    return bytes > TOPE_ARTEFACTOS * 0.7 ? `<p class="aviso">${texto}. Casi lleno: guía docs/guia/herramientas/artefactos.md</p>` : `<div class="meta">${texto}</div>`;
  };
  // «Repo: X GB» (tarea 877): rojo pasado lo que aconseja GitHub (5 GB); `kb` es el campo size de la API. Sin dato: nada.
  const REPO_AVISO_GB = 5;
  const repo = kb => {
    if (typeof kb !== 'number') return '';
    const gb = kb / 1048576, texto = 'Repo: ' + gb.toFixed(1) + ' GB';
    return gb > REPO_AVISO_GB ? `<p class="aviso">${texto}, más de los ${REPO_AVISO_GB} GB que aconseja GitHub (tarea 879 del tablero)</p>` : `<div class="meta">${texto}</div>`;
  };
  return { fmt, hora, ktok, tam, fecha, artefactos, repo };
})();
