// Fans of Pop · RATÓN Y TECLADO (adaptador, tarea 939): solo en la forma apaisada y con puntero fino. Cursor de mano y un realce suave sobre
// lo que se pulsa en el lienzo, la rueda y las flechas recorren el camino y Escape cierra lo de arriba o abre la pausa. Las reglas, en
// js/comun/entrada/teclas-regla.js. En el móvil y la app no hace nada.
'use strict';
const PP_RATON = (() => {
  const R = PP_TECLAS_REGLA, FINO = window.matchMedia('(pointer: fine)');
  let raton = null;   // dónde está el ratón sobre el lienzo, en sus coordenadas
  const activo = () => PP_V.forma === 'apaisada' && FINO.matches;
  const ventana = () => !$pp('#pp-modal').hidden;
  const enCamino = () => PP_PANT.actual === 'mapa' && PP_MAPA.m !== null;

  // qué se pulsaría en (x, y): { x, y, r } o { caja }, o null
  function sobreMapa(x, y) {
    const en = ppMapaEn(x, y);
    if (!en) return null;
    if (en.boton) return en.boton;
    return { x: en.nodo.x, y: en.nodo.y, r: en.nodo.r - 18 };
  }
  function sobreSala(x, y) {
    const T = PP_P && PP_P.T;
    if (!T || PP_PANT.pausa || !ppExplicaVale() || ppCortActiva() || (T.nim && T.nim.arrastre)) return null;
    const k = ppHayPanelEquipo(PP_P, !!T.nim) ? ppExplicaHuecoEn(x, y) : -1;
    if (k >= 0) { const [hx, hy] = ppHuecoEquipo(k, T.n); return { x: hx, y: hy, r: 40 * ppEscalaEquipo() }; }
    const g = ppGeom(T.n), i = ppCeldaEn(g, x, y);
    if (i < 0 || (T.mask && !T.mask[i]) || !R.seToca(T.nim, !!T.up[i]) || ppCeldaEn(ppGeomBase(T.n), x, y) < 0) return null;
    const [cx, cy] = ppCentro(g, i);
    return { x: cx, y: cy, r: g.celda * 0.48 };
  }
  // en la portada, las burbujas del pop-it de muestra
  function sobrePortada(x, y) { const i = ppPortadaCelda(x, y); return i >= 0 ? ppPortadaCentro(i) : null; }
  function sobre() {
    if (!raton || !activo() || ventana() || ppPresentaAbierta()) return null;
    if (PP_PANT.actual === 'sala') return sobreSala(...raton);
    if (PP_PANT.actual === 'titulo') return sobrePortada(...raton);
    return enCamino() && !(PP_MAPA.toque && PP_MAPA.toque.movido) ? sobreMapa(...raton) : null;
  }
  function brillo(c, s) {
    c.save();
    if (s.caja) { c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.roundRect(...s.caja, 18); c.fill(); }
    else {
      const g = c.createRadialGradient(s.x, s.y, s.r * 0.3, s.x, s.y, s.r * 1.1);
      g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.8, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r * 1.1, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  // arrastrando: el camino o, en un duelo de tramo, el dedo por las burbujas (js/comun/nim/duelo-cruz.js)
  const arrastra = () => (PP_PANT.actual === 'mapa' && !!PP_MAPA.toque && PP_MAPA.toque.movido)
    || (PP_PANT.actual === 'sala' && !!(PP_P && PP_P.T && PP_P.T.nim && PP_P.T.nim.arrastre));
  const cursor = s => (activo() && arrastra() ? 'grabbing' : s ? 'pointer' : '');
  // al final de cada fotograma (js/principal.js): el realce encima de lo pintado y el cursor que toca
  function pinta(c) {
    const s = sobre(), k = cursor(s);
    if (PP_CV.style.cursor !== k) PP_CV.style.cursor = k;
    if (s) brillo(c, s);
  }

  // corre el camino `niveles` (la rueda, con decimales; las flechas, de uno en uno)
  function corre(niveles) {
    PP_MAPA.obj = clamp(PP_MAPA.obj + niveles, 0, PP_MUNDOS[PP_MAPA.m].niveles - 1);
  }
  const HACE = {
    atras: () => { const globo = $pp('#pp-lateral-globo'); if (globo && !ventana()) PP_LATERAL.cierra(); else PP_ATRAS.pulsa(); },
    cierra: () => ppCierra(),
    antes: () => { PP_MAPA.obj = Math.round(PP_MAPA.obj); corre(-1); },
    despues: () => { PP_MAPA.obj = Math.round(PP_MAPA.obj); corre(1); },
  };
  const escribe = el => !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
  function tecla(e) {
    if (e.key === 'Escape' && e.repeat) return;
    const que = R.que({
      tecla: e.key, activo: activo(), escribiendo: escribe(e.target), combinada: e.ctrlKey || e.altKey || e.metaKey,
      pantalla: PP_PANT.actual, ventana: ventana(), ficha: $pp('#pp-tarjeta').classList.contains('pp-ficha'), presenta: ppPresentaAbierta(), globo: !!$pp('#pp-lateral-globo'),
    });
    if (!que || ((que === 'antes' || que === 'despues') && !enCamino())) return;
    e.preventDefault(); HACE[que]();
  }
  function rueda(e) {
    if (e.ctrlKey || e.metaKey) return;   // Ctrl + rueda y el pellizco del panel táctil son el zoom del navegador
    if (!activo() || !enCamino() || ventana() || ppPresentaAbierta()) return;
    e.preventDefault();
    corre(R.rueda(e.deltaX, e.deltaY, e.deltaMode === 1, PP_PASO));
  }

  PP_CV.addEventListener('pointermove', e => { raton = e.pointerType === 'mouse' ? ppLogico(e) : null; });
  PP_CV.addEventListener('pointerleave', () => { raton = null; });
  // con el ratón, el arrastre del camino sigue aunque el puntero salga del lienzo o pase por encima de un botón
  PP_CV.addEventListener('pointerdown', e => { if (activo() && enCamino() && e.pointerType === 'mouse') PP_CV.setPointerCapture(e.pointerId); });
  PP_CV.addEventListener('wheel', rueda, { passive: false });
  document.addEventListener('keydown', tecla);
  return Object.freeze({ activo, pinta });
})();
