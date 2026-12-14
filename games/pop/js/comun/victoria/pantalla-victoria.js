// Fans of Pop · PANTALLA DE VICTORIA, el dibujo (Pepins, 19-11-2026: «más grande, más cozy, más destellos, que sea una fiesta
// conseguir 3 estrellas, y para 1, 2 o 0 también hay que hacer algo»). La cabecera que comparten «nivel superado», el rescate y
// «mundo superado» (js/comun/pantallas/pantallas.js): rayos, destellos, las tres estrellas que caen con su campanita, la nota (¡Perfecto!, ¡Genial!,
// ¡Superado!) sobre el fondo y, debajo, un panel con las casillas de datos, la frase y las monedas que suben contando (Pepins,
// 19-11-2026: «lo quiero como la captura»). Los botones grandes van fuera del panel. Con 0 estrellas (sin
// toques), la misma pantalla en tranquilo: «¡Casi!» y cuánto te faltaba. Los botones y la fiesta, en js/comun/victoria/victoria-botones.js.
// Las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_NOTA = { perfecto: '¡Perfecto!', genial: '¡Genial!', superado: '¡Superado!' };
const PP_VIC_ROTULO = { toques: 'Toques', minimo: 'Mejor marca', piensa: 'Tu tiempo', tiempo: 'Tiempo', intento: 'Vez' };
const PP_VIC_CUENTA = 0.8;   // segundos que tardan las monedas en subir
// el reloj del nivel: solo corre mientras se puede jugar (ni con la cortinilla, ni con Lola hablando, ni con una ventana, ni en pausa)
function ppVictoriaReloj(T, dt) {
  if (T.hecho || T.parado || ppCortActiva() || PP_LOLA.actual || !$pp('#pp-modal').hidden) return;
  T.seg = (T.seg || 0) + dt;
}
// ¿tapa el tablero la ventana de victoria o de «sin toques»? Su velo es opaco y lo cubre todo (css/victoria.css), así que el bucle
// (ppFotograma, js/principal.js) no pinta el tablero mientras tanto (tarea 473). Con otra ventana encima (la Tienda), se vuelve a ver
function ppVictoriaTapa() {
  return !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-gana');
}
// lo que la pantalla necesita saber del nivel recién ganado
function ppVictoriaResumen(T) {
  const b = T.nim && T.nim.barra;   // la barra de estrellas del duelo (js/comun/nim/duelo-estrellas.js)
  return { duelo: !!T.nim, toques: T.toques, minimo: T.minimo, piensa: b ? b.gastado : 0, porEstrella: b ? b.seg : 60, seg: T.seg || 0, intento: T.intento || 1 };
}
function ppVictoriaFrase(r) {
  const f = PP_VICTORIA.frase(r);
  if (f.clave === 'minimo') return tr('¡Con los toques justos!');
  if (f.clave === 'rapido') return tr('¡Rapidísimo!');
  if (f.clave === 'enMenos') return tr('Las 3 estrellas: en menos de {t}', { t: f.t });
  return f.n === 1 ? tr('Las 3 estrellas: en 1 toque') : tr('Las 3 estrellas: en {n} toques', { n: f.n });
}
function ppVictoriaDatos(r) {
  return '<div class="pp-vic-datos">' + PP_VICTORIA.datos(r).map(d => `<div class="pp-vic-dato"><small>${tr(PP_VIC_ROTULO[d.clave])}</small><b>${d.valor}</b></div>`).join('') + '</div>';
}
// las monedas del nivel (suben contando) con el compañero celebrando al lado y el hueco del botón de doblarlas; debajo, de dónde
// salen (nivel y toques de sobra); y, si toca, el cofre de siempre (2.ª vuelta, tarea #157)
// `corta`: sin el desglose (tarea 684)
function ppVictoriaPremio(T, corta = false) {
  const p = T.premio;
  if (!p) return '';
  const monedas = p.monedas ? `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, true)}<p class="pp-premio pp-vic-premio">+<span class="pp-precio">${ppIcono('i-moneda', 40)}<span class="pp-vic-cuenta" data-total="${p.monedas}">0</span></span></p><span class="pp-vic-doble-hueco"></span></div>`
    + (corta ? '' : `<div class="pp-vic-premio-fila pp-vic-fila-baja">${ppVicDesglose(p)}</div>`) : '';
  return monedas + ppPremioHtml({ monedas: 0, cofre: p.cofre, perlas: p.perlas });
}
// la parte de arriba: rayos, destellos, estrellas, el nivel y la palabra grande
function ppVictoriaCabeza(clase, estrellas, nivel, palabra) {
  return `<div class="pp-vic pp-vic-${clase}"><div class="pp-vic-rayos"></div><div class="pp-vic-brillos"></div>${ppEstrellasHtml(estrellas)}`
    + `<p class="pp-vic-nivel">${nivel || ''}</p><h2>${palabra}</h2></div>`;
}
// La ventana entera de victoria. `titulo`: si no se pasa, la nota según las estrellas.
// En los niveles 1 y 2 de una partida nueva, la CORTA (tarea 684): estrellas, datos y monedas, sin vídeo, racha, pase, compartir ni tienda.
function ppVictoriaHtml(T, titulo) {
  const r = ppVictoriaResumen(T), nota = PP_VICTORIA.nota(T.estrellas), cabeza = ppVictoriaCabeza(nota, T.estrellas, T.titulo, titulo || tr(PP_VIC_NOTA[nota]));
  if (ppVictoriaEsCorta(T)) return cabeza + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}${ppVictoriaPremio(T, true)}</div>`;
  return cabeza
    + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}<p class="pp-vic-frase">${ppVictoriaFrase(r)}</p>${ppVictoriaPremio(T)}${ppVicExtras(T)}${ppFeriaLinea(T)}${ppEventoLinea(T)}${PP_CARRERA_JUEGO.linea(T)}${ppPaseLinea(T)}${ppComboLinea(T)}</div>`;
}
// ¿victoria corta? (ppPrimerosCorta, js/comun/pantallas/primeros-pasos-juego.js; las reglas, en primeros-pasos.js)
const ppVictoriaEsCorta = T => ppPrimerosCorta(T);
// un número que sube de `desde` a `hasta` en `seg` segundos, esperando `retraso` ms; frena al final
function ppVicCuenta(el, desde, hasta, seg = PP_VIC_CUENTA, retraso = 500) {
  if (!el) return;
  const t0 = performance.now() + retraso;
  const paso = ahora => {
    if (!el.isConnected) return;
    const k = (ahora - t0) / (seg * 1000);
    el.textContent = PP_BARRA_REGLAS.cifra(desde + PP_VICTORIA.cuenta(hasta - desde, k));   // con los puntos de los miles, como la barra (tarea #373)
    if (k < 1) requestAnimationFrame(paso);
  };
  el.textContent = PP_BARRA_REGLAS.cifra(desde); requestAnimationFrame(paso);
}
// Al volver de la Tienda (u Opciones o pausa) la ventana se dibuja otra vez: lo de entrada se salta hasta el final y lo que se repite (el
// compañero que brinca, el botón que late, los destellos) sigue a su ritmo de siempre, sin esperar su retraso (tarea #261: acortar la
// duración con CSS lo aceleraba 100 veces)
function ppVictoriaQuieta(t) {
  void t.offsetWidth;   // que las animaciones ya existan
  for (const a of t.getAnimations({ subtree: true })) {
    const c = a.effect.getComputedTiming();
    if (c.iterations === Infinity) a.currentTime = c.delay; else a.finish();
  }
}
// Lo que se mueve al abrir la ventana `t`: una campanita por estrella, la fiesta y las monedas subiendo.
// Al volver de la tienda (`T.vicVista`) ya no se repite: se ve todo como quedó.
function ppVictoriaAnima(t, T) {
  t.classList.add('pp-gana', 'pp-gana-' + Math.max(0, Math.min(3, T.estrellas || 0)));
  const palabra = t.querySelector('.pp-vic h2');
  if (palabra) palabra.dataset.brillo = palabra.textContent;   // la copia que hace de resplandor con 3 estrellas (css/victoria.css, tarea 473)
  const cuenta = t.querySelector('.pp-vic-cuenta');
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (T.vicVista) { ppVictoriaQuieta(t); if (cuenta) cuenta.textContent = ganado; return; }
  T.vicVista = true;
  play('ppEstrellas', T.estrellas);
  if (T.estrellas >= 3) setTimeout(() => play('ppVictoria'), 1250);
  ppVictoriaFiesta(t, T.estrellas);
  ppVicCuenta(cuenta, 0, ganado);
  ppVicVuela(t, SAVE.monedas - ganado, ganado);   // y vuelan a la barra de arriba (js/comun/victoria/victoria-panel.js)
}
// abre una ventana de victoria con la cabecera y `extra` debajo (el texto del rescate o del mundo nuevo).
// `opc.vuelta`: la función que vuelve a abrir esta ventana al salir de la tienda; `opc.mapa`: si lleva el botón de ir al mapa.
function ppAbreVictoria(extra = '', ancha = false, titulo, opc = {}) {
  const T = PP_P.T, t = ppAbre(ppVictoriaHtml(T, titulo) + extra, ancha);
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (!T.vicVista) T.vicFondo = ppVicFondo(T.estrellas, ppVicMundoFondo(T));   // el mismo fondo al volver de la tienda
  else ppVicFondoPon(T.vicFondo);
  ppVicBarra(T.vicVista ? SAVE.monedas : SAVE.monedas - ganado);   // la barra de arriba, nítida (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);   // el marco del mundo (js/comun/victoria/victoria-marco.js)
  ppVictoriaAnima(t, T);
  ppVictoriaBotones(t, T, opc);
  ppVicEncaja(t);   // que quepa sin la barra de desplazamiento (js/comun/victoria/victoria-panel.js)
  return t;
}
/* ---------- 0 estrellas: sin toques ---------- */
// cuántas burbujas quedaban y cuántas había en el tablero del nivel
function ppVictoriaQuedan(T) {
  if (!T || !T.up || !T.mask) return { quedan: 0, total: 0 };
  let quedan = 0, total = 0;
  T.up.forEach((v, i) => { if (T.mask[i]) { total++; if (v > 0) quedan++; } });
  return { quedan, total };
}
function ppDerrotaBarra(T) {
  const { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  if (!p.total) return '';
  return `<div class="pp-vic-barra"><span style="width:${p.pct}%"></span></div>`
    + `<p class="pp-vic-frase">${tr('Has explotado {a} de {b} burbujas', { a: p.hechas, b: p.total })}</p>`;
}
// La ventana de «sin toques» con el mismo aire que la de victoria, pero en tranquilo. `texto`: lo de los corazones.
function ppAbreDerrota(texto) {
  const T = PP_P.T, { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  const palabra = p.pct >= 70 ? tr('¡Casi!') : tr('¡Sin toques!');
  const frase = p.pct >= 70 ? tr('¡Te faltaba poquito! A la próxima sale.') : tr('¡Ánimo! Prueba a empezar por otra burbuja.');
  const t = ppAbre(ppVictoriaCabeza('casi', 0, T && T.titulo, palabra)
    + `<div class="pp-vic-panel"><p class="pp-vic-frase">${frase}</p>${ppDerrotaBarra(T)}`
    + `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, false)}<p class="pp-sub">${texto}</p></div>${ppVicRachaPerdida(T)}</div>`);
  ppVicFondo(0); ppVicBarra(SAVE.monedas);   // tonos fríos y la barra de arriba (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);
  t.classList.add('pp-gana', 'pp-gana-0');
  ppVictoriaFiesta(t, 0);
  ppVicEncaja(t);
  return t;
}
