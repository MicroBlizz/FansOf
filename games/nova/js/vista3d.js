// Fans of Nova · VISTA DE LA PARTIDA (modo 3D, flag nova-3d, ADR 255): qué vista se dibuja (d2, fija o cola), cómo se cambia y cómo gira la cámara y la entrada.
// Adaptador: guarda la vista en S.vista y el giro del mundo en S.cam.rot, y lo demás son cuentas de NV.Proyeccion (dominio/proyeccion.js).
// Sin el flag, o con S.vista = 'd2', la partida se dibuja y se mueve como siempre. Opciones (graficos-ui.js) fijan la vista de salida y el botón CÁMARA (boton-camara.js) llama a nvCambiaVista; ?vista=fija|cola (solo en desarrollo) manda sobre la preferencia.
'use strict';
// La vista de la dirección (?vista=fija|cola), solo en desarrollo (localhost, ?dev=1 o alfa con NUCLEO.desarrollo): si no, 'd2'
function nvVistaDeUrl() {
  const dev = typeof NUCLEO !== 'undefined' && NUCLEO.desarrollo, m = /[?&]vista=(\w+)/.exec(typeof location !== 'undefined' ? location.search : '');
  return dev && m ? NV.Proyeccion.valida(m[1]) : 'd2';
}
// Al empezar la partida: la de ?vista= (desarrollo) o la que dice la preferencia de Gráficos (graficos.js), y solo si el flag está abierto
function nvIniciaVista(S) {
  S.vista = nvGrafVistaInicial();
  S.cam.rot = 0;
}
// La vista con la que se dibuja ahora: 'd2' si no hay flag, o la de S.vista
function nvModoVista(S) { return S.vista && S.vista !== 'd2' && nvModo3d() ? NV.Proyeccion.valida(S.vista) : 'd2'; }
// Cambia de vista en plena misión ('d2', 'fija' o 'cola'); sin el flag no hace nada. Devuelve la vista que queda.
function nvCambiaVista(S, v) {
  S.vista = nvModo3d() ? NV.Proyeccion.valida(v) : 'd2';
  if (S.vista === 'd2') S.cam.rot = 0;   // la 2D no gira: sin esperar a que se suavice
  return S.vista;
}
// Un paso de la cámara: el mundo gira hacia donde pide la vista (la de cola, para que la proa mire arriba), suavizado
function nvCamaraPaso(S, dt) {
  const v = nvModoVista(S);
  S.cam.rot = NV.Proyeccion.suavizaRot(S.cam.rot || 0, NV.Proyeccion.rotObjetivo(v, S.nave.ang), dt * 5);
}
// La entrada del jugador (pantalla: arriba = -y) pasada al mundo con el giro y la inclinación de la vista
function nvEntradaMundo(S, ix, iy) { const v = nvModoVista(S); return v === 'd2' ? [ix, iy] : NV.Proyeccion.direccionAMundo(v, S.cam.rot || 0, ix, iy); }

// ---------- píxel medio: el lienzo pequeño donde se pintan las lonchas, ampliado entero a la pantalla ----------
// Ancho del lienzo pequeño: el de la pantalla (en píxeles CSS, no los del dispositivo) entre NOVA_PILAS.presupuesto.pixel. Así no cambia con la densidad ni con la calidad adaptable.
function nvAnchoBuffer() {
  const cv = typeof document !== 'undefined' && document.getElementById('nv-canvas'), ancho = cv ? (cv.clientWidth || cv.width) : 0;
  return Math.max(120, Math.round((ancho || 412) / NOVA_PILAS.presupuesto.pixel));
}
// Ancho de la vista de dibujo (unidades de mundo) con la nave como si fuera de rango R: la de referencia, o más si la nave pasa del tope de su ancho (NV.Camara.vista)
function nvVistaRango(S, R) { return NV.Camara.vista(560 * Math.pow(nvFactor(R), 0.9), nvRAncho(S.casco, R) * 2 * nvEscalaRango(R), NV.Camara.topeClase(nvTopeBase(S), nvClase(R, S.casco))); }   // el tope de la clase de ESE rango
// Píxeles del lienzo pequeño por unidad de mundo con la nave de rango R (la actual si no se dice)
function nvPixelesMundo(S, R) { return nvAnchoBuffer() / nvVistaRango(S, R || S.nave.rango); }
