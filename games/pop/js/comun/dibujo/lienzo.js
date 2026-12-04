// Fans of Pop · EL LIENZO: el <canvas> del juego (PP_CV y su contexto PP_CTX), el escenario que lo contiene (PP_ESCENARIO), la capa HTML de
// encima (PP_UI) y cómo se pasa un toque de la pantalla a coordenadas del juego (ppLogico: 540 de ancho). El tamaño lo pone ppAjusta (js/principal.js).
'use strict';
const PP_CV = document.getElementById('cv'), PP_CTX = PP_CV.getContext('2d');
const PP_ESCENARIO = document.getElementById('stage'), PP_UI = document.getElementById('pp-ui');
function ppLogico(e) { const r = PP_CV.getBoundingClientRect(); return [(e.clientX - r.left) / PP_V.sc, (e.clientY - r.top) / PP_V.sc]; }
