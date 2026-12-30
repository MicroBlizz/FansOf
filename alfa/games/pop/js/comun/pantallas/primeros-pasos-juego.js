// Fans of Pop · PRIMEROS PASOS en el juego (composición; tarea #140): junta las reglas (js/comun/pantallas/primeros-pasos.js) con la partida, la portada,
// el lateral del camino y Lola. Siempre activo y solo en partidas NUEVAS: SAVE.primeros vale 'nueva' en una partida creada desde que
// existe esto y 'vieja' en las de antes (js/comun/partida/guardado.js).
// · ppPrimerosVe(cosa): si se ve ya (duelos, memoria, pase, hucha…). Lo cerrado se pinta apagado, con candado y «Nivel N» (o el hecho que lo abre).
// · ppPrimerosEstreno(): al llegar al camino, Lola estrena lo que se acaba de abrir y da su regalito (una sola cosa cada vez).
'use strict';
// la situación de la partida para las reglas
function ppPrimeros() {
  const run = PP_P || (SAVE.run && SAVE.run.v === 2 ? SAVE.run : null);
  return { nueva: SAVE.primeros === 'nueva', nivel: ppAvancePrimeros(run ? run.nivel : 0, run), jefeJardin: ppAvanceJardin(run) };   // con el flag, pasado el tramo, los ganados en cualquier dificultad (tarea 809)
}
// lo ya estrenado sigue abierto aunque se empiece de nuevo (EMPEZAR DE NUEVO vuelve el camino al nivel 1)
const ppPrimerosVe = cosa => PP_PRIMEROS.abierto(PP_CFG.primeros, cosa, ppPrimeros()) || !!(SAVE.estrenos || {})[cosa];
// el nivel g que se está jugando en el camino normal (null fuera de un nivel)
const ppPrimerosG = () => (PP_P && PP_P.T && PP_P.T.d && !PP_P.T.d.dif ? PP_P.T.d.g : null);
// el nivel que se está jugando: ¿quedarse sin toques, perder o salir a medias es gratis? (niveles 1 a 3, aún sin ganar: tarea 406; y el
// jefe tutorial del duelo, en cualquier partida: js/comun/nim/primer-jefe.js)
const ppPrimerosGratis = () => { const d = PP_P && PP_P.T && PP_P.T.d; return !!d && (!!d.guiado || PP_PRIMEROS.sinCorazon(PP_CFG.primeros, ppPrimeros(), d.g, d.dif)); };
// ¿la barra de ayudas sale en el nivel T? (los duelos, siempre)
const ppPrimerosAyudas = T => !T.d || PP_PRIMEROS.verAyudas(PP_CFG.primeros, ppPrimeros(), T.d.dif ? null : T.d.g, !!T.nim);
// ¿la explicación k de Lola espera a un nivel más adelante?
const ppPrimerosEspera = k => PP_PRIMEROS.tutoEspera(PP_CFG.primeros, ppPrimeros(), k, ppPrimerosG());
// ¿el consejo k espera a que lleves más niveles ganados? (tarea 684: un globo por nivel en los niveles 1 a 3)
const ppPrimerosDespues = k => PP_PRIMEROS.despues(PP_CFG.primeros, ppPrimeros(), k);
// ¿la victoria del nivel T es la corta? (tarea 684; T.antes.nuevo lo apunta ppSalaHecha: si esta victoria hizo avanzar el camino)
const ppPrimerosCorta = T => !!(T && T.d && T.antes) && PP_PRIMEROS.victoriaCorta(PP_CFG.primeros, ppPrimeros(), T.d.g, T.d.dif, T.antes.nuevo);
// sin toques en los niveles gratis: se repite sin perder corazón (lo llama ppSinToques)
function ppVentanaSinToquesGratis() {
  const t = ppAbreDerrota(tr('¡Tranquilidad! En los primeros niveles no pierdes corazones.'));   // js/comun/victoria/pantalla-victoria.js
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
}
// el botón SIGUIENTE de «¡Nivel superado!»: en los niveles 1 y 2 de una partida nueva, directo al siguiente; si no, al camino (con la
// ficha del siguiente abierta)
function ppPrimerosSiguiente() {
  const d = PP_P && PP_P.T && PP_P.T.d;
  if (d && PP_PRIMEROS.seguido(PP_CFG.primeros, ppPrimeros(), d.g, d.dif)) { ppCierra(); ppEntra(); } else PP_FICHA.siguiente();   // al camino con la ficha del siguiente (js/comun/mundos/ficha-nivel.js, tarea 447)
}
// lo que existe en esta copia del juego: un modo con su propio flag (la raid) lo dice con su `activa` (js/comun/pantallas/modos.js); lo demás, siempre
const ppPrimerosHay = cosa => (PP_MODOS.tiene(cosa, 'activa') ? !!PP_MODOS.pide(cosa, 'activa') : true);

/* ---------- lo cerrado: apagado, con candado y «Nivel N» ---------- */
const PP_PRIMEROS_PORTADA = { duelos: '#pp-duelo', memoria: '#pp-memoria', ranking: '#pp-ranking', perfil: '#pp-perfil' };
// lo que no va por nivel: el rótulo del candado y lo que dice Lola (claves de tr)
const PP_PRIMEROS_TRAS = Object.freeze({ jefeJardin: { rotulo: 'Jefe Jardín', aviso: '¡Eso se abre al ganar al jefe del Jardín! Sigue jugando.' } });
function ppPrimerosCandado(b, cosa) {
  const tras = PP_PRIMEROS_TRAS[PP_PRIMEROS.condicion(PP_CFG.primeros, cosa)], cerrado = !ppPrimerosVe(cosa);
  b.classList.toggle('pp-cerrado', cerrado);
  b.classList.toggle('pp-nuevo', !cerrado && (SAVE.estrenos || {})[cosa] === 1);   // estrenado y aún sin tocar: con la manita
  b.querySelectorAll('.pp-candado').forEach(e => e.remove());
  if (cerrado) b.insertAdjacentHTML('beforeend', `<span class="pp-candado"><i></i>${tras ? tr(tras.rotulo) : tr('Nivel {n}', { n: PP_PRIMEROS.nivelDe(PP_CFG.primeros, cosa) })}</span>`);
  return cerrado;
}
// la portada: lo que aún no toca, apagado (lo llama ppIrA('titulo'))
function ppPrimerosPortada() {
  for (const [cosa, sel] of Object.entries(PP_PRIMEROS_PORTADA)) { const b = $pp(sel); if (b) ppPrimerosCandado(b, cosa); }
}
// al tocar algo cerrado, Lola dice cuándo se abre; al tocar algo recién estrenado, se le quita la manita. Devuelve si se puede usar.
function ppPrimerosToca(cosa) {
  if (!ppPrimerosVe(cosa)) {
    const tras = PP_PRIMEROS_TRAS[PP_PRIMEROS.condicion(PP_CFG.primeros, cosa)];
    ppLolaDice(tras ? tr(tras.aviso) : tr('¡Eso se abre al pasar el nivel {n}! Sigue jugando.', { n: PP_PRIMEROS.nivelDe(PP_CFG.primeros, cosa) }));
    return false;
  }
  if ((SAVE.estrenos || {})[cosa] === 1) { SAVE.estrenos[cosa] = 2; ppGuarda(); }
  return true;
}
// un botón del lateral del camino: abierto, como siempre; cerrado, apagado con candado y su nivel
// lo cerrado que no es lo siguiente se esconde (tarea 686): ppPintaLateral lo quita antes de plegar. Un menor no tiene hucha (tarea #254)
const ppPrimerosEnLado = cosa => ppPrimerosHay(cosa) && !(cosa === 'hucha' && ppVentaCerrada());
function ppPrimerosLado(b, cosa) {
  b.hidden = !PP_PRIMEROS.asoma(PP_CFG.primeros, ppPrimeros(), cosa, SAVE.estrenos, ppPrimerosEnLado);
  const abre = b.onclick;
  b.onclick = ppPrimerosCandado(b, cosa) ? () => { play('select'); ppPrimerosToca(cosa); } : () => { if (ppPrimerosToca(cosa)) { b.classList.remove('pp-nuevo'); if (abre) abre(); } };
  return b;
}

/* ---------- el estreno ---------- */
// Lola dice algo ya traducido, por encima de lo que haya. Se va sola (tarea 813) salvo con `boton`: un aviso que hay que leer (sin espacio)
function ppLolaDice(texto, boton = false) {
  const frase = { t: texto, ya: true, encima: true, boton };
  PP_LOLA.cola.push(frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
  return frase;
}
// al llegar al camino: estrena lo que toque (una sola cosa). Devuelve true si ya ha salido algo (y no debe salir otra ventana).
function ppPrimerosEstreno() {
  const p = ppPrimeros(), cfg = PP_CFG.primeros;
  SAVE.estrenos = SAVE.estrenos || {};
  let cosa, r = null;
  // lo que se estrena con su propia ventana (regalo, oferta) o con la llegada del equipo se apunta sin más
  while (!r && (cosa = PP_PRIMEROS.estreno(cfg, p, SAVE.estrenos, ppPrimerosHay))) {
    r = PP_PRIMEROS.regalito(cfg, cosa);
    SAVE.estrenos[cosa] = r ? 1 : 2;   // 1: estrenado y sin tocar (lleva la manita); 2: ya visto
  }
  ppGuarda();
  if (!r) return false;
  const dice = ppLolaDice(tr(r.texto));
  ppPrimerosTrasVale(dice, () => ppPrimerosVuela(r.premio));   // al pulsar ¡VALE!: así se ve la barra de abajo, que Lola tapa
  return true;
}
// espera a que Lola deje de decir `frase` (se pulsó ¡VALE! o se cerró) y entonces llama a `f`
function ppPrimerosTrasVale(frase, f) {
  const mira = setInterval(() => {
    const sigue = PP_LOLA.actual === frase || PP_LOLA.cola.includes(frase);   // aún la dice o le toca después
    if (!sigue) { clearInterval(mira); f(); }
  }, 200);
}
/* ---------- el regalito vuela desde Lola hasta su sitio (Pepins, 19-11-2026) ---------- */
// un punto del lienzo (coordenadas lógicas) como rectángulo de pantalla de `lado`
function ppPrimerosRect(x, y, lado) { const r = PP_CV.getBoundingClientRect(), s = PP_V.sc; return { left: r.left + (x - lado / 2) * s, top: r.top + (y - lado / 2) * s, width: lado * s, height: lado * s }; }
// las monedas van a su contador del mapa (y se suman al llegar); una ayuda, a la barra de abajo, con «+1» y su dibujo
function ppPrimerosVuela(premio) {
  const cuenta = (PP_MAPA.cuentas || [])[1];
  if (!cuenta || PP_PANT.actual !== 'mapa') { ppPrimerosSuma(premio); return; }
  const desde = ppPrimerosRect(80, PP_V.H - 84 - (parseFloat(PP_UI.style.getPropertyValue('--pp-lola-suelo')) || 26), 56);   // de donde estaba Lola (abajo a la izquierda): al pulsar ¡VALE! ya se ha ido
  const ayuda = Object.keys(premio.ayudas || {})[0], hasta = ayuda ? ppPrimerosRect(ppCamino().premioAyuda.x, ppCamino().premioAyuda.y, 60) : ppPrimerosRect(cuenta.x, cuenta.y, 34);
  const n = ayuda ? 1 : 6;
  let llegadas = 0;
  const llega = () => { if (llegadas++ === 0) { ppPrimerosSuma(premio); if (ayuda) ppPrimerosMasUno(hasta, ayuda); } play('ppPop', llegadas); };
  for (let k = 0; k < n; k++) ppVicMoneda(desde, hasta, k * 90, llega, ayuda ? 'i-' + ayuda : 'i-moneda');
}
function ppPrimerosSuma(premio) { ppDaPremio(premio); play('ppPremio'); ppPintaLateral(); }
// el «+1» con el dibujo de la ayuda, que sube y se va
function ppPrimerosMasUno(r, ayuda) {
  const e = document.createElement('div'); e.className = 'pp-regalo-mas';
  e.innerHTML = `<b>+1</b>${ppIcono('i-' + ayuda, Math.round(r.width), '#ffd1ec')}`;
  e.style.left = r.left + 'px'; e.style.top = r.top + 'px';
  document.body.appendChild(e); setTimeout(() => e.remove(), 1600);
}
