// Fans Of · LA PÁGINA DE JUEGOS (/juegos/) · pinta el podio de «Tú decides cuál evoluciona» con los votos que ya trae votos.js (AGRUPAR.alVotos).
'use strict';
AGRUPAR.alVotos(votos => JUEGOS_DATOS.lista().then(juegos => PUERTA_CARGA.alCodigo(() => PODIO.pinta(document.getElementById('ev-podio'), juegos, votos)))
  .catch(e => console.warn('juegos: sin catálogo no hay podio', e)));
