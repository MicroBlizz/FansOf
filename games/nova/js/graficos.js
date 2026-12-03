// Fans of Nova · GRÁFICOS 2D / 3D (adaptador, flag nova-3d, ADR 255): la preferencia del jugador, lo que mide el aparato y la vista con la que empieza la misión. Las reglas están en NV.Grafico (dominio/grafico.js).
// Se guarda en localStorage como el sonido (clave fonova-graficos): { modo: '2d' | '3d', fps: [fps medios de sus últimas partidas en 2D] }. Sin el flag no se mide ni se guarda nada.
'use strict';
const NV_GRAF_CLAVE = 'fonova-graficos';
const NVG = (() => {
  let g = null; try { g = JSON.parse(localStorage.getItem(NV_GRAF_CLAVE) || 'null'); } catch (e) { g = null; }   // sin almacenamiento o roto: 2D y sin datos
  g = g || {};
  return { modo: NV.Grafico.valida(g.modo), fps: NV.Grafico.anotaFps(g.fps), acum: { n: 0, ms: 0 }, primero: { activo: false, t: 0, ms: 0, n: 0, peor: 0, fps: null } };
})();
function nvGrafGuarda() { try { localStorage.setItem(NV_GRAF_CLAVE, JSON.stringify({ modo: NVG.modo, fps: NVG.fps })); } catch (e) { /* sin almacenamiento: vale hasta cerrar la pestaña */ } }
// Lo que sabe este aparato: memoria y núcleos (null si el navegador no lo dice) y los fps de sus últimas partidas en 2D
function nvGrafInfo() {
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  return { memoria: nav.deviceMemory || null, nucleos: nav.hardwareConcurrency || null, fps: NVG.fps };
}
const nvGrafDa3d = () => NV.Grafico.daPara3d(nvGrafInfo());
// ¿Se ofrece el 3D? Solo con el flag abierto
const nvGrafOfrece = () => nvModo3d();
// ¿Se enseña el botón CÁMARA y se puede pasar de vista? Con el flag y si el aparato da
const nvGrafPuedeCamara = () => nvGrafOfrece() && nvGrafDa3d().ok;
function nvGrafPon(modo) { NVG.modo = NV.Grafico.valida(modo); nvGrafGuarda(); if (NVG.modo !== '3d' && NV.Precocina3d) NV.Precocina3d.vacia(); return NVG.modo; }   // en 2D se suelta lo cocinado
// ¿Hay que cocinar las pilas al cargar la misión? Con el flag y si da para 3D (aunque el jugador haya elegido 2D); o si la dirección pide una vista 3D (?vista=, solo en desarrollo)
const nvGrafCocina = S => nvModo3d() && (NV.Grafico.cocina(nvGrafDa3d().ok) || nvModoVista(S) !== 'd2');
// La vista con la que empieza la misión: la de ?vista= (desarrollo) si la hay; si no, la que dice la preferencia
function nvGrafVistaInicial() {
  if (!nvModo3d()) return 'd2';
  const url = nvVistaDeUrl();
  return url !== 'd2' ? url : NV.Grafico.vistaInicial(NVG.modo, nvGrafDa3d().ok);
}

// ---------- lo que se mide ----------
// En cada fotograma de la partida (ms reales entre dos): los fps de la partida en 2D (para saber si el aparato va sobrado o justo) y los del primer segundo tras la carga
function nvGrafMide(S, ms) {
  if (!nvModo3d()) return;
  if (NVG.primero.activo) nvGrafPrimero(ms);
  if (S.estado !== 'juego' || NVP.tuto || nvModoVista(S) !== 'd2' || !(ms > 0) || ms > 200) return;   // pausas, ayuda abierta y la vista 3D no cuentan
  NVG.acum.n++; NVG.acum.ms += ms;
}
// Al acabar o salir de la partida: si fue lo bastante larga en 2D, su fps medio entra en la lista de las últimas
function nvGrafCierra() {
  const fps = NV.Grafico.fpsDe(NVG.acum.n, NVG.acum.ms);
  NVG.acum.n = 0; NVG.acum.ms = 0;
  if (fps === null) return;
  NVG.fps = NV.Grafico.anotaFps(NVG.fps, fps); nvGrafGuarda();
}
// El primer segundo tras cerrar la carga: fotogramas, el peor y los fps (en NVG.primero.fps al acabar)
function nvGrafArranca() { NVG.primero = { activo: true, t: 0, ms: 0, n: 0, peor: 0, fps: null }; }
function nvGrafPrimero(ms) {
  const p = NVG.primero; p.t += ms;
  if (ms > 0 && ms < 200) { p.ms += ms; p.n++; p.peor = Math.max(p.peor, ms); }
  if (p.t >= 1000) { p.activo = false; p.fps = p.ms > 0 ? Math.round(p.n * 1000 / p.ms) : null; }
}
