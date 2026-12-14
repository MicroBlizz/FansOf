// Fans Of · paquete games/pop/paquetes/juego-8.js (construir, ADR 276): 10 archivos; la tabla de líneas va en games/pop/paquetes/juego-8.js.lineas.json
// Fans of Pop · RAID, el DIBUJO DE CERCA de los pops salpicados de las reglas 3 (adaptador de pantalla, tarea 656, nodo n5; docs/pop/tarea-656/diseno.md):
// encima de la burbuja va el mismo icono que lleva esa burbuja en los niveles (los de Yoshi, i-burbujas, i-petalo, i-cohete e i-concha, con ppIconoEsp),
// y el molinillo es la equis del aspa de la región 2 (ppDibujaAspa, por código). Los códigos son los de PP_RAID_POPS (1 burbujeante, 2 pétalo,
// 3 molinillo, 4 cohete, 5 concha). Lo llama PP_RAID_CERCA_TIPOS.pinta cuando la variante lleva pop. Lee de Pop: PP_IMG, ppIconoEsp y ppDibujaAspa.
'use strict';
const PP_RAID_CERCA_POPS = (() => {
  // código del pop → [icono de Yoshi, color de repuesto si el icono aún no ha cargado]; el 3 (molinillo) va por código
  const ICONO = Object.freeze({ 1: ['i-burbujas', '#bfe9ff'], 2: ['i-petalo', '#ffc4e6'], 4: ['i-cohete', '#ff9ccf'], 5: ['i-concha', '#ffc9a8'] });
  const MOLINILLO = 3;
  // el icono del pop `pop` sobre la burbuja de centro (m, m) y radio r
  function encima(c, m, r, pop) {
    if (pop === MOLINILLO) { ppDibujaAspa(c, m, m, r); return; }
    const ic = ICONO[pop];
    if (ic) ppIconoEsp(c, ic[0], m, m, r * 2, ic[1]);
  }
  // ¿ya se puede guardar en la caché el dibujo de ese pop? (su icono de Yoshi ha cargado; si no, el de repuesto no se guarda y se vuelve a pintar)
  const listo = pop => pop === MOLINILLO || !ICONO[pop] || !!PP_IMG[ICONO[pop][0]];
  return Object.freeze({ encima, listo });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CERCA_POPS;

;
// Fans of Pop · RAID, la FIESTA de la superbomba (tarea 460; Pepins, 29-11-2026: «para ver el alcance», «nada violento, algo kawaii y cozy»,
// «con mucho arcoíris, más grande y más largo», «las tres, al azar»). Tres dibujos de FIESTA.dura segundos, uno al azar cada vez:
// · 'burbuja': una burbuja gigante tornasolada del tamaño del alcance que se infla con carita feliz, tiembla y hace pop soltando corazones,
//   estrellas y brillos;
// · 'arcoiris': un arcoíris que crece de lado a lado del alcance, con una nube con carita en cada pie, y una lluvia suave de corazones y estrellas;
// · 'flor': una flor enorme con pétalos de los colores del arcoíris que se abre desde el centro, con carita, y al final suelta los pétalos.
// Las tres empiezan con el ARO de arcoíris que marca el alcance. Usan los dibujos del juego (f-nube, i-vida, fx-estrellita, fx-estrella); si uno
// no ha llegado, una bolita pastel de su color. pinta(c, f, px, py, radio, imagen): `f` = { tipo, t } (t en segundos); (px, py) = la casilla en
// pantalla; `radio` = el del alcance en píxeles. Sin estado, reloj ni azar: el tipo lo elige efectos.js.
'use strict';
const PP_RAID_SUPERFX = (() => {
  const TAU = Math.PI * 2;
  const FIESTA = Object.freeze({ dura: 3, tipos: Object.freeze(['burbuja', 'arcoiris', 'flor']) });
  const ARCOIRIS = Object.freeze(['#ff8fb1', '#ffb36b', '#ffe36e', '#9be58a', '#8fd4ff', '#c9a8ff']);
  const LLUVIA = Object.freeze(['i-vida', 'fx-estrellita', 'fx-estrella', 'i-vida', 'fx-estrellita']);
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const suave = k => 1 - Math.pow(1 - k, 3);
  const rebote = k => (k <= 0 ? 0 : k >= 1 ? 1 : suave(k) * (1 + 0.15 * Math.sin(k * Math.PI)));   // crece pasándose un poco, como un globo

  // un dibujo del juego centrado en (x, y) con lado `tam`; si no ha llegado, una bolita de su color con brillo
  function pieza(c, imagen, k, x, y, tam, col) {
    if (tam <= 0) return;
    const im = imagen(k);
    if (im) { c.drawImage(im, x - tam / 2, y - tam / 2, tam, tam); return; }
    c.fillStyle = col; c.beginPath(); c.arc(x, y, tam / 2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.beginPath(); c.arc(x - tam * 0.15, y - tam * 0.15, tam * 0.14, 0, TAU); c.fill();
  }
  // una carita kawaii (ojos, mofletes y sonrisa) de tamaño `s` centrada en (x, y)
  function carita(c, x, y, s) {
    c.fillStyle = '#5a3a4a';
    for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * 0.32, y - s * 0.05, s * 0.09, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255, 130, 170, 0.6)';
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * s * 0.5, y + s * 0.14, s * 0.13, s * 0.08, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#5a3a4a'; c.lineWidth = Math.max(2, s * 0.06); c.lineCap = 'round';
    c.beginPath(); c.arc(x, y + s * 0.06, s * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  // el anillo de arcoíris en el borde del alcance: seis tramos de colores que giran
  function aro(c, px, py, r, t, ancho) {
    if (r <= 0) return;
    c.lineWidth = ancho; c.lineCap = 'round';
    ARCOIRIS.forEach((col, i) => {
      const a = t * 0.8 + (i / ARCOIRIS.length) * TAU;
      c.strokeStyle = col; c.beginPath(); c.arc(px, py, r, a, a + TAU / ARCOIRIS.length - 0.08); c.stroke();
    });
  }
  // corazones y estrellas que salen del centro hacia fuera al ritmo `k` (0 a 1) y se apagan
  function brillos(c, imagen, px, py, radio, k, n) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.globalAlpha *= 1 - k;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + i * 0.37, d = radio * (0.2 + 1.1 * suave(k)) * (0.8 + (i % 3) * 0.15);
      pieza(c, imagen, LLUVIA[i % LLUVIA.length], px + Math.cos(a) * d, py + Math.sin(a) * d, radio * 0.3, ARCOIRIS[i % ARCOIRIS.length]);
    }
    c.restore();
  }

  /* ---------- la burbuja gigante: se infla, tiembla y hace pop ---------- */
  function burbuja(c, imagen, px, py, radio, t) {
    const infla = rebote(tramo(t, 0.1, 1.1)), tiembla = Math.sin(t * 18) * 0.04 * tramo(t, 1.1, 1.3) * (1 - tramo(t, 1.9, 2.1));
    if (t < 2.1 && infla > 0) {
      const r = radio * 0.95 * infla, a0 = c.globalAlpha;   // a0: el desvanecido de toda la fiesta, que se respeta
      c.save(); c.translate(px, py); c.scale(1 + tiembla, 1 - tiembla);
      // relleno rosa crema tornasolado (unos aros pastel de dentro afuera) y el borde de arcoíris, grueso, alrededor de toda la burbuja
      ARCOIRIS.forEach((col, i) => { c.globalAlpha = a0 * 0.16; c.fillStyle = col; c.beginPath(); c.arc(-r * 0.05 * i / 6, -r * 0.05 * i / 6, r * (1 - i * 0.12), 0, TAU); c.fill(); });
      c.globalAlpha = a0 * 0.4; c.fillStyle = '#fff0f8'; c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); c.fill();
      c.globalAlpha = a0;
      ARCOIRIS.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = Math.max(4, r * 0.07); c.beginPath(); c.arc(0, 0, r, (i / 6) * TAU + t, ((i + 1) / 6) * TAU + t); c.stroke(); });
      c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, TAU); c.fill();
      carita(c, 0, r * 0.05, r * 0.55);
      c.restore();
    }
    // el POP: un aro blanco que se abre de golpe y una lluvia de corazones y estrellas hacia fuera
    const pop = tramo(t, 2.1, 2.45);
    if (pop > 0 && pop < 1) { c.save(); c.globalAlpha *= 1 - pop; c.strokeStyle = '#ffffff'; c.lineWidth = radio * 0.08 * (1 - pop) + 2; c.beginPath(); c.arc(px, py, radio * (0.95 + 0.4 * pop), 0, TAU); c.stroke(); c.restore(); }
    brillos(c, imagen, px, py, radio, tramo(t, 2.1, FIESTA.dura), 24);
  }

  /* ---------- el arcoíris con dos nubes y lluvia de corazones ---------- */
  function arcoiris(c, imagen, px, py, radio, t) {
    const crece = suave(tramo(t, 0.15, 1.1)), base = py + radio * 0.35, ancho = radio * 0.1;
    ARCOIRIS.forEach((col, i) => {
      c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = 'round';
      c.beginPath(); c.arc(px, base, radio * 1.05 - i * ancho, Math.PI, Math.PI + Math.PI * crece); c.stroke();
    });
    const nube = suave(tramo(t, 0.05, 0.5)) * radio * 0.6;
    for (const d of [-1, 1]) {
      const x = px + d * (radio * 1.05 - ancho * 2.5);
      pieza(c, imagen, 'f-nube', x, base, nube, '#fff6fb');
      if (!imagen('f-nube') && nube > 0) carita(c, x, base, nube * 0.6);
    }
    const llueve = tramo(t, 0.9, 1.2) * (1 - tramo(t, FIESTA.dura - 0.4, FIESTA.dura));
    if (llueve <= 0) return;
    c.save(); c.globalAlpha *= llueve;
    for (let i = 0; i < 16; i++) {
      const x = px + ((i + 0.5) / 16 * 2 - 1) * radio * 0.9, cae = (t * radio * 0.5 + i * radio * 0.29) % (radio * 1.3);
      pieza(c, imagen, LLUVIA[i % LLUVIA.length], x + Math.sin(t * 3 + i) * radio * 0.04, base - radio * 0.95 + cae, radio * 0.18, ARCOIRIS[i % ARCOIRIS.length]);
    }
    c.restore();
  }

  /* ---------- la flor gigante: se abre, gira despacio y suelta los pétalos ---------- */
  function flor(c, imagen, px, py, radio, t) {
    const abre = rebote(tramo(t, 0.1, 1.1)), suelta = suave(tramo(t, 2.1, FIESTA.dura)), n = 8;
    c.save();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t * 0.4, d = radio * 0.45 * abre + radio * 0.9 * suelta;
      c.save(); c.globalAlpha *= 1 - suelta; c.translate(px + Math.cos(a) * d, py + Math.sin(a) * d); c.rotate(a + suelta * 3);
      c.fillStyle = ARCOIRIS[i % ARCOIRIS.length]; c.beginPath(); c.ellipse(0, 0, radio * 0.42 * abre, radio * 0.24 * abre, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.45)'; c.beginPath(); c.ellipse(-radio * 0.08 * abre, -radio * 0.06 * abre, radio * 0.16 * abre, radio * 0.07 * abre, 0, 0, TAU); c.fill();
      c.restore();
    }
    const centro = radio * 0.32 * abre * (1 - suelta);
    if (centro > 0) {
      c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(px, py, centro, 0, TAU); c.fill();
      c.fillStyle = '#ffd03a'; c.beginPath(); c.arc(px, py + centro * 0.1, centro * 0.85, 0, Math.PI); c.fill();
      carita(c, px, py, centro);
    }
    c.restore();
    brillos(c, imagen, px, py, radio, tramo(t, 2.1, FIESTA.dura), 12);
  }

  const DIBUJA = Object.freeze({ burbuja, arcoiris, flor });
  function pinta(c, f, px, py, radio, imagen) {
    c.save();
    c.globalAlpha = 1 - tramo(f.t, FIESTA.dura - 0.35, FIESTA.dura);
    aro(c, px, py, radio * suave(tramo(f.t, 0, 0.4)), f.t, Math.max(4, radio * 0.06));
    (DIBUJA[f.tipo] || burbuja)(c, imagen, px, py, radio, f.t);
    c.restore();
  }
  return Object.freeze({ FIESTA, pinta });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SUPERFX;

;
// Fans of Pop · RAID, los efectos (adaptador de pantalla, tarea 448, nodo n4; Pepins: «reventar con zumo», «ver jugar al otro», «cofres con lluvia
// de monedas»): lo que se mueve encima del tablero. Guarda y pinta:
// · los POPS: cada burbuja reventada suelta un aro que crece (blanco y rosa las tuyas, AZUL las de otro jugador) y unas chispas (PP_CHISPAS);
// · los COFRES que esperan la confirmación del servidor (bailan en su casilla hasta que llega, tarde lo que tarde) y la LLUVIA DE MONEDAS;
// · los TEXTOS que flotan (+5, +45 monedas), el letrero de la RACHA (el kawaii de los combos) y el TEMBLOR de la pantalla.
// Los pops y los cofres van en casillas del tablero (siguen a la cámara); lo demás, en píxeles de diseño. Sin reloj: avanza(dt) lo mueve.
// · crea({ azar, chispas, imagen, combo, comboChico, colorDe }) → objeto; `chispas(x, y)` da las partículas de un pop (PP_CHISPAS.chispas con su azar);
//   `combo` pinta el letrero de combos junto al toque (ppComboJunto) y `comboChico` en un sitio fijo y a escala (ppComboEn); `colorDe(x, y)` = el color de la burbuja de esa casilla (gotitas y aplastado).
//   Depende de PP_RAID_CAMARA y PP_RAID_SUPERFX.
'use strict';
const PP_RAID_FX = (() => {
  const POP_DUR = 0.34, TOPE_POPS = 140, TOPE_PARTS = 420;
  const MIA = Object.freeze({ aro: '#ffffff', relleno: 'rgba(255, 110, 199, 0.55)' });
  const AJENA = Object.freeze({ aro: '#6fb8ff', relleno: 'rgba(143, 212, 255, 0.6)' });
  // el estallido de la superbomba: los dibujitos que suelta (img-liso/; si uno no ha llegado, un círculo de su color) y lo que dura el destello
  const ESTALLIDO = Object.freeze({
    cuantas: 40, onda: 0.6,
    dibujos: Object.freeze(['fx-estrella', 'fx-flor', 'i-vida', 'fx-polvo-hada', 'fx-burbuja-rosa', 'fx-estrellita', 'i-petalo', 'fx-perla', 'i-cereza']),
    colores: Object.freeze(['#ffe36e', '#ffb3d9', '#ff7ab8', '#e4f8b0', '#ffc6e6', '#fff0a0', '#ffd0e0', '#fff6fb', '#ff8a9a']),
  });

  function crea({ azar, chispas, imagen = () => null, combo = null, comboChico = null, colorDe = () => '#ff9ccf' }) {
    const e = { pops: [], parts: [], textos: [], cofres: [], ondas: [], dibujitos: [], fiestas: [], temblor: 0, racha: { n: 0, t: 9 }, hito: null };
    const entre = (a, b) => a + azar() * (b - a);

    // una burbuja reventada en la casilla (x, y); `ajena` = la reventó otro jugador
    // `tocada`: una burbuja doble que se queda con su primer pop (sigue viva): solo el aro, sin gotitas ni aplastado
    function pop(x, y, ajena = false, tocada = false) {
      if (e.pops.length >= TOPE_POPS) e.pops.shift();
      e.pops.push({ x, y, t: 0, ajena, tocada, hechas: false });
    }
    function flota(s, x, y, col = '#fff', tam = 30) { e.textos.push({ s, x, y, col, tam, t: 0 }); }
    function cofreEspera(x, y, monedas) { e.cofres.push({ x, y, monedas, t: 0 }); }
    // el cofre de (x, y) se abre: deja de esperar; devuelve si estaba
    function cofreQuita(x, y) {
      const antes = e.cofres.length;
      e.cofres = e.cofres.filter(k => k.x !== x || k.y !== y);
      return e.cofres.length < antes;
    }
    // lluvia de monedas: un surtidor desde (px, py) y otras que caen desde arriba a lo ancho de la ventana
    function lluvia(px, py, vista, cuantas) {
      for (let k = 0; k < cuantas; k++) {
        const arriba = k % 2 === 0;
        e.parts.push(arriba
          ? { x: entre(vista.x + 20, vista.x + vista.w - 20), y: vista.y - entre(10, 160), vx: entre(-40, 40), vy: entre(120, 260), g: 520, r: entre(7, 11), t: 0, vida: entre(1.3, 2.1), moneda: true, giro: entre(0, 6) }
          : { x: px, y: py, vx: entre(-230, 230), vy: entre(-520, -220), g: 900, r: entre(6, 10), t: 0, vida: entre(0.9, 1.5), moneda: true, giro: entre(0, 6) });
      }
    }
    // deja solo los cofres que cumplen sigue(x, y)
    function cofresSolo(sigue) { e.cofres = e.cofres.filter(k => sigue(k.x, k.y)); }
    function confeti(lista) { e.parts.push(...lista); }
    // el ESTALLIDO kawaii de la superbomba (tarea 460; Pepins: «una explosión de cosas bonitas») en (px, py), píxeles de diseño: un destello
    // pastel que crece y un anillo de dibujitos del juego (estrellas, flores, corazones, polvo de hada, burbujas rosas…) que salen girando
    function estallido(px, py) {
      e.ondas.push({ x: px, y: py, t: 0 });
      for (let k = 0; k < ESTALLIDO.cuantas; k++) {
        const a = (k / ESTALLIDO.cuantas) * Math.PI * 2 + entre(-0.15, 0.15), v = entre(170, 420);
        e.dibujitos.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, r: entre(18, 30), t: 0, vida: entre(1.1, 1.7),
                       img: ESTALLIDO.dibujos[k % ESTALLIDO.dibujos.length], giro: entre(0, 6), vgiro: entre(-5, 5), col: ESTALLIDO.colores[k % ESTALLIDO.colores.length] });
      }
    }
    // la FIESTA de la superbomba en la casilla (bx, by) del tablero (sigue a la cámara mientras se aleja): una de las de
    // js/modos/raid/adaptadores/superbomba-fx.js al azar (burbuja gigante, arcoíris o flor)
    function fiesta(bx, by) {
      const tipos = PP_RAID_SUPERFX.FIESTA.tipos;
      e.fiestas.push({ x: bx + 0.5, y: by + 0.5, t: 0, tipo: tipos[Math.min(tipos.length - 1, Math.floor(azar() * tipos.length))] });
    }
    function tiembla(fuerza) { e.temblor = Math.max(e.temblor, fuerza); }
    // la racha sube a n; `hito` = merece fiesta (PP_RAID_ZUMO.esHito): solo entonces sale el letrero grande junto al dedo (x, y), en píxeles de
    // diseño (Pepins, 29-11-2026: tapaba las burbujas al salir en cada toque); los demás, chico en la esquina
    function racha(n, x, y, hito = false) {
      e.racha = { n, t: 0 };
      if (hito) e.hito = { n, t: 0, x, y }; else if (n < 2) e.hito = null;   // la racha se rompió: fuera también el grande
    }

    function avanza(dt) {
      for (const p of e.pops) p.t += dt;
      e.pops = e.pops.filter(p => p.t < POP_DUR);
      for (const p of e.parts) { p.t += dt; p.vy += (p.g === undefined ? 0 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (const p of e.dibujitos) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vgiro * dt; }
      e.dibujitos = e.dibujitos.filter(p => p.t < p.vida);
      for (const h of e.fiestas) h.t += dt;
      e.fiestas = e.fiestas.filter(h => h.t < PP_RAID_SUPERFX.FIESTA.dura);
      for (const o of e.ondas) o.t += dt;
      e.ondas = e.ondas.filter(o => o.t < ESTALLIDO.onda);
      e.parts = e.parts.filter(p => p.t < p.vida).slice(-TOPE_PARTS);
      for (const x of e.textos) { x.t += dt; x.y -= 70 * dt; }
      e.textos = e.textos.filter(x => x.t < 1);
      for (const k of e.cofres) k.t += dt;
      e.temblor = Math.max(0, e.temblor - dt * 3);
      e.racha.t += dt;
      if (e.hito && (e.hito.t += dt) > 2) e.hito = null;   // el grande ya se apagó (dura 1,1 s)
    }

    // las gotitas del color de la burbuja que saltan y caen, como al hacer pop en un nivel (ppFxToque, js/comun/dibujo/efectos.js)
    function gotitas(px, py, col, n) {
      for (let k = 0; k < n; k++) {
        const a = entre(0, Math.PI * 2), v = entre(80, 200);
        e.parts.push({ x: px, y: py - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, g: 700, r: entre(3, 6), t: 0, vida: entre(0.35, 0.6), col });
      }
    }
    // la burbuja se aplasta antes de hundirse: un óvalo de su color que se ensancha y baja (solo las tuyas y de cerca, la primera mitad del pop)
    function aplasta(c, px, py, r, col, k) {
      if (k > 0.5) return;
      const q = k / 0.5;
      c.globalAlpha = 1;
      c.fillStyle = col; c.beginPath(); c.ellipse(px, py + r * 0.3 * q, r * (0.9 + 0.35 * q), r * (0.9 - 0.65 * q), 0, 0, Math.PI * 2); c.fill();
    }
    function pintaPops(c, cam, vista) {
      for (const p of e.pops) {
        const [px, py] = PP_RAID_CAMARA.aPantalla(cam, vista, p.x + 0.5, p.y + 0.5);
        const k = p.t / POP_DUR, est = p.ajena ? AJENA : MIA, r = Math.max(5, cam.z * 0.5) * (0.5 + k * 0.9);
        if (!p.hechas && cam.z >= 12) { p.hechas = true; e.parts.push(...chispas(px, py).slice(0, p.ajena ? 3 : 8)); if (!p.ajena && !p.tocada) gotitas(px, py, colorDe(p.x, p.y), 5); }
        if (!p.ajena && !p.tocada && cam.z >= 12) aplasta(c, px, py, cam.z * 0.42, colorDe(p.x, p.y), k);
        c.globalAlpha = 1 - k;
        c.fillStyle = est.relleno; c.beginPath(); c.arc(px, py, r * 0.8, 0, Math.PI * 2); c.fill();
        c.lineWidth = Math.max(2, cam.z * 0.09); c.strokeStyle = est.aro; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
    }
    // el cofre de Pop (i-cofre) bailando, centrado en (px, py); si su dibujo no está cargado, uno pintado por código
    function cofre(c, px, py, tam, t) {
      const im = imagen('i-cofre');
      c.save(); c.translate(px, py); c.rotate(Math.sin(t * 22) * 0.16);
      if (im) { c.drawImage(im, -tam * 0.65, -tam * 0.65, tam * 1.3, tam * 1.3); c.restore(); return; }
      c.scale(tam / 40, tam / 40);
      c.fillStyle = '#7a4a00'; c.fillRect(-17, -12, 34, 27);
      c.fillStyle = '#ffb800'; c.fillRect(-14, -9, 28, 21);
      c.fillStyle = '#c27a00'; c.fillRect(-17, -2, 34, 5);
      c.fillStyle = '#fff3a0'; c.fillRect(-4, -4, 8, 9);
      c.restore();
    }
    function pintaCofres(c, cam, vista) {
      for (const k of e.cofres) {
        const [px, py] = PP_RAID_CAMARA.aPantalla(cam, vista, k.x + 0.5, k.y + 0.5);
        cofre(c, px, py - Math.abs(Math.sin(k.t * 9)) * cam.z * 0.25, Math.max(16, cam.z * 0.95), k.t);
      }
    }
    // las fiestas de la superbomba, en su casilla y con el radio de su alcance (`radio` casillas) a la escala de la cámara
    function pintaFiestas(c, cam, vista, radio) {
      for (const h of e.fiestas) {
        const [px, py] = PP_RAID_CAMARA.aPantalla(cam, vista, h.x, h.y);
        PP_RAID_SUPERFX.pinta(c, h, px, py, (radio + 0.5) * cam.z, imagen);
      }
    }
    // el destello del estallido: un círculo rosa crema que crece y se apaga, con un aro blanco
    function pintaOndas(c) {
      for (const o of e.ondas) {
        const k = o.t / ESTALLIDO.onda, r = 30 + k * 210;
        c.globalAlpha = (1 - k) * 0.55; c.fillStyle = '#fff0f8'; c.beginPath(); c.arc(o.x, o.y, r, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1 - k; c.lineWidth = 10 * (1 - k) + 2; c.strokeStyle = '#ffb3d9'; c.beginPath(); c.arc(o.x, o.y, r, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
    }
    // un dibujito del estallido, girando y creciendo al salir; si su dibujo no ha llegado, un círculo de su color
    function dibujito(c, p, k) {
      const im = imagen(p.img), tam = p.r * Math.min(1, p.t * 6) * (0.6 + 0.4 * k) * 2;
      c.globalAlpha = Math.min(1, k * 2.5);
      if (!im) { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, tam / 2, 0, Math.PI * 2); c.fill(); return; }
      c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.drawImage(im, -tam / 2, -tam / 2, tam, tam); c.restore();
    }
    // `paso`: se pinta una de cada `paso` (el «Ahorro de batería» del juego da 2: PP_AHORRO.pasoParticulas). El estallido de la superbomba va
    // aparte y encima: con cientos de pops a la vez, las chispas llenan su tope y no deben echarlo ni taparlo
    function pintaParts(c, paso = 1) {
      monedasYChispas(c, paso);
      pintaOndas(c);
      for (const p of e.dibujitos) dibujito(c, p, 1 - p.t / p.vida);
      c.globalAlpha = 1;
    }
    function monedasYChispas(c, paso) {
      for (let i = 0; i < e.parts.length; i += paso) {
        const p = e.parts[i];
        const k = 1 - p.t / p.vida;
        if (!p.moneda) { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r * k, 0, Math.PI * 2); c.fill(); continue; }
        const ancho = Math.abs(Math.cos(p.giro + p.t * 9)) * p.r + 1.5;
        c.globalAlpha = Math.min(1, k * 3);
        const im = imagen('i-moneda');   // la moneda de Pop, girando (se estrecha y se ensancha)
        if (im) { c.drawImage(im, p.x - ancho * 1.5, p.y - p.r * 1.5, ancho * 3, p.r * 3); continue; }
        c.fillStyle = '#c27a00'; c.beginPath(); c.ellipse(p.x, p.y + 1.5, ancho, p.r, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(p.x, p.y, ancho, p.r, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff3a0'; c.beginPath(); c.ellipse(p.x - ancho * 0.25, p.y - p.r * 0.3, ancho * 0.3, p.r * 0.3, 0, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
    }
    // `texto(c, s, x, y, tam, col, borde)` es el de Pop (ppTexto): letra gordita con borde
    function pintaTextos(c, texto) {
      for (const x of e.textos) {
        c.globalAlpha = Math.min(1, (1 - x.t) * 2.5);
        texto(c, x.s, x.x, x.y, x.tam * (1 + Math.max(0, 0.18 - x.t) * 2.5), x.col, '#7a2a5a');
      }
      c.globalAlpha = 1;
    }
    // el letrero de la RACHA: el mismo letrero kawaii de los combos de los niveles (js/comun/combos/combo-letrero.js). Chico y fijo en `esquina` = { x, y, s }
    // (`comboChico` = ppComboEn) en cada toque; en los hitos, además, el grande junto al toque y dentro de `caja` = { arriba, abajo } (`combo` =
    // ppComboJunto). Saltan al subir y se apagan solos si no sigues
    function pintaRacha(c, caja, esquina) {
      if (comboChico && esquina && e.racha.n >= 2) comboChico(c, e.racha.n, e.racha.t, esquina.x, esquina.y, esquina.s);
      if (combo && e.hito) combo(c, e.hito.n, e.hito.t, e.hito.x, e.hito.y, caja);
    }
    // el desplazamiento del temblor en este fotograma
    const sacudida = () => (e.temblor > 0 ? [entre(-1, 1) * e.temblor * 9, entre(-1, 1) * e.temblor * 9] : [0, 0]);
    const hayCofre = (x, y) => e.cofres.some(k => k.x === x && k.y === y);

    return Object.freeze({
      pop, flota, cofreEspera, cofreQuita, cofresSolo, hayCofre, lluvia, confeti, estallido, fiesta, tiembla, racha, avanza, sacudida,
      pintaPops, pintaCofres, pintaFiestas, pintaParts, pintaTextos, pintaRacha,
      cuenta: () => ({ pops: e.pops.length, parts: e.parts.length, cofres: e.cofres.length, ondas: e.ondas.length, dibujitos: e.dibujitos.length, fiestas: e.fiestas.length }),
    });
  }
  return Object.freeze({ crea });
})();

;
// Fans of Pop · RAID, el jefe CEO en pantalla (adaptador de pantalla, tarea 448, nodo n4; Pepins 28-11-2026: «tenemos una imagen del CEO slime»):
// pinta el dibujo del CEO slime de Pop (sl-ceo) y le pone el humor por encima (PP_RAID_CEO), al estilo del juego: se mece, se aplasta cuando le
// dan, tiembla y saca venitas de enfado, suda gotitas si está nervioso y le dan vueltas las estrellas cuando pierde.
// · pinta(c, { x, y, tam, humor, t, golpe, imagen }): centrado en (x, y), `tam` = lado en píxeles de diseño, `t` en segundos, `golpe` de 1 (le
//   acaban de dar) a 0, `imagen(k)` da un dibujo de Pop o null. · caja({ x, y, tam }) → { x, y, w, h }: dónde tocarle.
'use strict';
const PP_RAID_CEO_PINTA = (() => {
  // lo que lleva encima cada humor: venitas de enfado, gotas de sudor, temblor y estrellas de mareo
  const GESTOS = Object.freeze({
    chulo: {}, gana: { brillo: true }, molesto: { venas: 1 }, nervioso: { sudor: true, temblor: 0.5 },
    furioso: { venas: 2, temblor: 1 }, pelea: { venas: 2, temblor: 1 }, vencido: { mareo: true, caido: true },
  });
  // una venita de enfado (la cruz roja de los dibujos), que late
  function vena(c, x, y, r, t) {
    const k = 1 + Math.sin(t * 9) * 0.15;
    c.save(); c.translate(x, y); c.scale(k, k);
    c.strokeStyle = '#ff4a6a'; c.lineWidth = r * 0.34; c.lineCap = 'round';
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.beginPath(); c.arc(sx * r, sy * r, r * 0.72, Math.atan2(-sy, -sx) - 0.75, Math.atan2(-sy, -sx) + 0.75); c.stroke(); }
    c.restore();
  }
  function gota(c, x, y, r) {
    c.fillStyle = '#8fd4ff'; c.strokeStyle = '#fff'; c.lineWidth = r * 0.3;
    c.beginPath(); c.moveTo(x, y - r * 1.5); c.quadraticCurveTo(x + r * 1.2, y + r * 0.4, x, y + r); c.quadraticCurveTo(x - r * 1.2, y + r * 0.4, x, y - r * 1.5); c.fill(); c.stroke();
  }
  function adornos(c, g, tam, t, imagen) {
    const u = tam / 100;
    if (g.venas) vena(c, 30 * u, -34 * u, 7 * u, t);
    if (g.venas > 1) vena(c, -34 * u, -22 * u, 5.5 * u, t + 0.4);
    if (g.sudor) for (const [sx, d] of [[-40, 0], [40, 0.5]]) gota(c, sx * u, (-22 + ((t + d) % 1) * 26) * u, 5 * u);
    const estrella = imagen('fx-estrellita') || imagen('i-estrella');
    if (g.mareo && estrella) for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; c.drawImage(estrella, Math.cos(a) * 30 * u - 8 * u, -46 * u + Math.sin(a) * 7 * u - 8 * u, 16 * u, 16 * u); }
    if (g.brillo && estrella) c.drawImage(estrella, 30 * u, -44 * u + Math.sin(t * 4) * 3 * u, 14 * u, 14 * u);
  }
  // sin dibujo cargado: un slime liso con sus mofletes, para no dejar el hueco
  function repuesto(c, tam) {
    c.fillStyle = '#5a5f73'; c.beginPath(); c.arc(0, 0, tam * 0.42, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffb3d9'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * tam * 0.24, tam * 0.08, tam * 0.07, 0, Math.PI * 2); c.fill(); }
  }

  function pinta(c, { x, y, tam, humor, t, golpe = 0, imagen }) {
    const g = GESTOS[humor] || GESTOS.chulo, im = imagen('sl-ceo');
    const tiembla = (g.temblor || 0) * Math.sin(t * 34) * tam * 0.018 + (golpe ? Math.sin(t * 70) * tam * 0.05 * golpe : 0);
    const respira = Math.sin(t * 2.4) * 0.03;
    c.save();
    c.fillStyle = 'rgba(196, 58, 132, 0.22)';
    c.beginPath(); c.ellipse(x, y + tam * 0.46, tam * 0.36, tam * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.translate(x + tiembla, y + tam * 0.5);   // se aplasta y se estira desde los pies
    c.rotate(g.caido ? 0.22 : Math.sin(t * 1.6) * 0.03);
    c.scale(1 + respira + golpe * 0.14, 1 - respira - golpe * 0.14);
    c.translate(0, -tam * 0.5);
    c.imageSmoothingEnabled = true;
    if (im) c.drawImage(im, -tam / 2, -tam / 2, tam, tam); else repuesto(c, tam);
    adornos(c, g, tam, t, imagen);
    c.restore();
  }
  const caja = ({ x, y, tam }) => ({ x: x - tam * 0.42, y: y - tam * 0.45, w: tam * 0.84, h: tam * 0.95 });

  return Object.freeze({ GESTOS, pinta, caja });
})();

;
// Fans of Pop · RAID, los ATAQUES del jefe CEO en la pelea a pantalla completa (adaptador de pantalla, tarea 488, nodo n5; Pepins 30-11-2026).
// Cuándo ataca y con qué lo dice el dominio (PP_RAID_PELEA.ataque, con la hora del servidor: todos los móviles ven el mismo a la vez):
// · maletín: se tapa con su maletín; tus golpes rebotan («¡PLONK!») y no se mandan.
// · facturas: le caen encima unas facturas (las mismas para todos); tócalas para romperlas; el toque en una factura no es golpe.
// · grito: tiembla todo y suelta una frase en grande.
// · avanza(r, ms, fase, p) cada fotograma · pinta(c, r, ms, fase, p) · bloquea(r, px, py, ms, fase, p) → true si el toque se lo queda el ataque.
// `p` = { x, y, tam } del CEO grande; `imagen(k)` da los dibujos de Yoshi (jefe-maletin, jefe-factura) si ya están.
// Con vida (tarea 525): el maletín se tambalea y suelta chispas al rebotar un golpe, y cada factura rota se deshace en trocitos de papel.
'use strict';
const PP_RAID_PELEA_ATAQUES = (() => {
  const estados = new WeakMap();   // por raid: { desde (el ataque en marcha), facturas: [{ x, y, giro }], rebote: { ms, x, y }, trozos: [] }
  const REBOTE_MS = 450, TROZOS_MS = 700, TROZOS = 6, CHISPAS = 8;
  const cfg = () => PP_CFG.raid.pelea;
  const de = r => estados.get(r) || (estados.set(r, { desde: null, facturas: [], rebote: null, trozos: [] }), estados.get(r));
  // un número de 0 a 1 que sale igual en todos los móviles para el mismo ataque y la misma factura
  const mezcla = (n, k) => { const s = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };

  function empieza(r, a, p) {
    const s = de(r);
    if (a.tipo === 'facturas') {
      s.facturas = Array.from({ length: cfg().ataques.facturas }, (_, k) => ({
        x: p.x + (mezcla(a.desdeMs, k) - 0.5) * p.tam * 0.8, y: p.y + (mezcla(a.desdeMs, k + 9) - 0.5) * p.tam * 0.7, giro: (mezcla(a.desdeMs, k + 17) - 0.5) * 0.8,
      }));
      ppBoing(0.7);
    } else if (a.tipo === 'grito') {
      r.fx.tiembla(1.6);
      r.fx.flota(tr('¡GRRR!'), p.x, p.y - p.tam * 0.55, '#ff4a6a', 70);
      play('wail');
      r.voces.ceo('furioso', true);
      ppVibra(60);
    } else { play('clank'); ppBoing(0.5); }
  }
  function avanza(r, ms, fase, p) {
    const s = de(r), a = PP_RAID_PELEA.ataque(ms, fase, cfg());
    if (a && a.desdeMs !== s.desde) { s.desde = a.desdeMs; empieza(r, a, p); }
    if (!a || a.tipo !== 'facturas') s.facturas = [];   // al acabar el ataque se las lleva el viento
  }

  // el maletín, de Yoshi si está; si no, uno dibujado, delante de la barriga
  // cuánto se tambalea el maletín tras un rebote (radianes): un vaivén que se apaga en REBOTE_MS
  function tambaleo(s, ms) {
    const t = s.rebote ? ms - s.rebote.ms : Infinity;
    return t < REBOTE_MS ? Math.sin(t / 35) * 0.35 * (1 - t / REBOTE_MS) : 0;
  }
  function maletin(c, p, a, imagen, giro) {
    const sube = Math.min(1, a.progreso * 8, (1 - a.progreso) * 8), w = p.tam * 0.62, h = w * 0.72;
    const y = p.y + p.tam * 0.38 - h * sube, cy = y + h / 2;
    c.save(); c.translate(p.x, cy); c.rotate(giro); c.translate(-p.x, -cy);
    dibujaMaletin(c, p.x - w / 2, y, w, h, imagen('jefe-maletin'));
    c.restore();
  }
  function dibujaMaletin(c, x, y, w, h, im) {
    if (im) { c.drawImage(im, x - w * 0.1, y - h * 0.2, w * 1.2, h * 1.4); return; }
    c.fillStyle = '#8a5230'; c.strokeStyle = '#3a1f10'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.stroke();
    c.fillStyle = '#ffc93a'; c.fillRect(x + w / 2 - w * 0.12, y - 16, w * 0.24, 18);
    c.fillRect(x + w * 0.15, y + h * 0.15, 18, 14); c.fillRect(x + w * 0.85 - 18, y + h * 0.15, 18, 14);
  }
  // las chispas del rebote: CHISPAS rayitas doradas que salen en círculo desde donde pegaste
  function chispas(c, s, ms) {
    const t = s.rebote ? (ms - s.rebote.ms) / REBOTE_MS : 1;
    if (t >= 1) return;
    c.save(); c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = 1 - t;
    for (let k = 0; k < CHISPAS; k++) {
      const ang = (k / CHISPAS) * Math.PI * 2, r0 = 20 + t * 90, r1 = r0 + 22;
      c.beginPath(); c.moveTo(s.rebote.x + Math.cos(ang) * r0, s.rebote.y + Math.sin(ang) * r0);
      c.lineTo(s.rebote.x + Math.cos(ang) * r1, s.rebote.y + Math.sin(ang) * r1); c.stroke();
    }
    c.restore();
  }
  // los trocitos de una factura rota: salen despedidos, giran y caen; se van solos al pasar TROZOS_MS
  function rompe(s, f, ms) {
    for (let k = 0; k < TROZOS; k++) {
      const ang = (k / TROZOS) * Math.PI * 2 + f.giro;
      s.trozos.push({ x: f.x, y: f.y, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260 - 180, giro: ang, desde: ms, rosa: k % 3 === 0 });
    }
  }
  function trozos(c, s, ms, tam) {
    s.trozos = s.trozos.filter(t => ms - t.desde < TROZOS_MS);
    const lado = tam * 0.06;
    for (const t of s.trozos) {
      const seg = (ms - t.desde) / 1000;
      c.save(); c.globalAlpha = 1 - (ms - t.desde) / TROZOS_MS;
      c.translate(t.x + t.vx * seg, t.y + t.vy * seg + 700 * seg * seg); c.rotate(t.giro + seg * 9);
      c.fillStyle = t.rosa ? '#ff9ccf' : '#fffbe8'; c.fillRect(-lado / 2, -lado / 3, lado, lado * 0.66);
      c.restore();
    }
  }
  function factura(c, f, tam, imagen) {
    const w = tam * 0.2, h = w * 1.3, im = imagen('jefe-factura');
    c.save(); c.translate(f.x, f.y); c.rotate(f.giro);
    if (im) c.drawImage(im, -w * 0.7, -h * 0.6, w * 1.4, h * 1.2);
    else {
      c.fillStyle = '#fffbe8'; c.strokeStyle = '#c9b49a'; c.lineWidth = 3;
      c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
      c.fillStyle = '#ff5fa2'; c.fillRect(-w / 2, -h / 2, w, h * 0.16);
      c.fillStyle = '#d8c8b8'; for (let k = 0; k < 4; k++) c.fillRect(-w * 0.35, -h * 0.15 + k * h * 0.14, w * 0.7, 3);
    }
    c.restore();
  }
  function pinta(c, r, ms, fase, p, imagen) {
    const a = PP_RAID_PELEA.ataque(ms, fase, cfg());
    const s = de(r);
    if (a && a.tipo === 'maletin') { maletin(c, p, a, imagen, tambaleo(s, ms)); chispas(c, s, ms); }
    for (const f of s.facturas) factura(c, f, p.tam, imagen);
    trozos(c, s, ms, p.tam);
  }

  const tocaFactura = (f, px, py, tam) => Math.abs(px - f.x) < tam * 0.13 && Math.abs(py - f.y) < tam * 0.16;
  function bloquea(r, px, py, ms, fase, p) {
    const s = de(r), k = s.facturas.findIndex(f => tocaFactura(f, px, py, p.tam));
    if (k >= 0) {
      rompe(s, s.facturas.splice(k, 1)[0], ms);
      r.fx.flota(tr('¡RAS!'), px, py - 30, '#fff', 34);
      ppPlop(1.4); ppVibra(10);
      return true;
    }
    if (!PP_RAID_PELEA.escudo(ms, fase, cfg())) return false;
    r.fx.flota(tr('¡PLONK!'), px, py - 40, '#9fe8ff', 40);
    s.rebote = { ms, x: px, y: py };
    ppBoing(1.6);
    return true;
  }

  return Object.freeze({ avanza, pinta, bloquea, tambaleo: (r, ms) => tambaleo(de(r), ms), trozos: r => de(r).trozos.length });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_ATAQUES;

;
// Fans of Pop · RAID, la PELEA contra el jefe CEO a pantalla completa (adaptador de pantalla, tarea 488, nodo n4; opción C del boceto que
// eligió Pepins el 30-11-2026). Cuando el CEO baja a pelear, el tablero se oscurece y el CEO ocupa casi toda la
// ventana; entra cayendo con foco, temblor y el rótulo «¡EL CEO BAJA EN PERSONA!»; cambia en sus 3 fases (PP_RAID_PELEA.fase), cada golpe
// saca un número grande y monedas, los golpes de los demás jugadores llegan desde los lados y al vencerle cae K.O. con lluvia de monedas.
// · enPelea(r): ¿se pinta la pelea? · sitio(r, v) → { x, y, tam } del CEO grande (o null) · pinta(c, r, v, dt, imagen)
// · golpe(r, px, py, dano): lo llama PP_RAID_SUCESOS tras un golpe tuyo que ha valido. Las poses de Yoshi (sl-ceo-<pose>) se cargan aquí;
//   mientras no estén, sale el CEO de siempre con el color de su fase.
// · Tarea 525: al subir de fase, destello, temblor, rótulo, sonido y frase del CEO; en la pelea suena la canción del CEO de Rumble
//   ('boss6'), más deprisa en la fase 3, y al acabar vuelve la de la raid (sinPelea, lo llama la pantalla).
'use strict';
const PP_RAID_PELEA_VISTA = (() => {
  const ANCHO = 540, CAE_S = 0.9, ROTULO = [0.55, 2.5], FOCO_S = 2.6, KO_S = 0.8;
  const POSES = Object.freeze(['sl-ceo-pelea', 'sl-ceo-sinchaqueta', 'sl-ceo-llora', 'sl-ceo-ko']);
  const BRILLO = Object.freeze([null, 'rgba(255, 122, 42, 0.55)', 'rgba(255, 42, 80, 0.7)']);   // el aura de cada fase
  const ROTULO_FASE = Object.freeze({ 2: '¡SE QUITA LA CHAQUETA!', 3: '¡ESTÁ LLORANDO!' }), DESTELLO_S = 0.35;
  const MUSICA = 'boss6', PRISA = 1.18;   // la canción del CEO en Rumble; la prisa, la de Rumble en la fase 2 de sus jefes
  const estados = new WeakMap();   // por raid abierta: { t, ko, vistos, mios }
  const poses = {};

  const enPelea = r => !!r && (r.humor === 'pelea' || r.humor === 'vencido');
  function cargaPoses() {
    for (const k of POSES) {
      if (k in poses) continue;
      poses[k] = null;
      const im = new Image();
      im.onload = () => { poses[k] = im; };
      const src = 'img-liso/' + k + '.png';
      im.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
    }
  }
  function de(r) {
    let s = estados.get(r);
    if (!s) { s = { t: 0, ko: null, vistos: r.resumen ? r.resumen.jefe.golpes : 0, mios: 0 }; estados.set(r, s); cargaPoses(); }
    return s;
  }
  const sitio = (r, v) => (enPelea(r) ? { x: v.x + v.w / 2, y: v.y + v.h * 0.5, tam: Math.min(v.w * 0.8, v.h * 0.62) } : null);
  const faseDe = r => (r.resumen ? PP_RAID_PELEA.fase(r.resumen.jefe.vida, r.resumen.jefe.golpes, PP_CFG.raid.pelea) : 1);
  // la hora del servidor ahora mismo (ms), con el desfase que se ve en cada estado que llega: los ataques y el punto débil van con ella
  function horaSrv(r, s) {
    if (r.resumen && r.resumen.ahora !== s.ahoraVisto) { s.ahoraVisto = r.resumen.ahora; s.desfase = r.resumen.ahora - Date.now(); }
    return Date.now() + (s.desfase || 0);
  }
  const sale = (t, d) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t / d)), 3);   // de 0 a 1, frenando al final

  // un golpe tuyo que ha valido: número grande, monedas que saltan y un temblor más fuerte que el de antes
  function golpe(r, px, py, dano = 1) {
    if (!enPelea(r)) return false;
    const s = de(r);
    s.mios += dano;
    r.fx.flota('-' + dano, px + (Math.random() - 0.5) * 60, py - 50, dano > 1 ? '#ffd84a' : '#fff', dano > 1 ? 64 : 46);
    r.fx.lluvia(px, py, r.vista(), dano > 1 ? 8 : 2);
    r.fx.tiembla(dano > 1 ? 1 : 0.6);
    if (dano > 1) play('slam');   // el punto débil: un golpe pesado
    return true;
  }
  // un toque en el CEO antes de pegarle: si lo para un ataque (el maletín, una factura) se lo queda el ataque y no hay golpe
  // (devuelve 'bloquea'); si brilla el punto débil y le das en la corbata, 'debil' (vale por cfg.debil.vale); si no, null: un golpe normal
  function toca(r, px, py) {
    if (!enPelea(r) || r.humor !== 'pelea') return null;
    const s = de(r), ms = horaSrv(r, s), fase = faseDe(r), p = sitio(r, r.vista());
    if (PP_RAID_PELEA_ATAQUES.bloquea(r, px, py, ms, fase, p)) return 'bloquea';
    return PP_RAID_PELEA.debil(ms, PP_CFG.raid.pelea).activo && enDebil(p, px, py) ? 'debil' : null;
  }
  // el punto débil: la corbata del CEO
  const debilDe = p => ({ x: p.x, y: p.y + p.tam * 0.17, r: p.tam * 0.12 });
  const enDebil = (p, px, py) => { const d = debilDe(p); return Math.hypot(px - d.x, py - d.y) <= d.r * 1.25; };
  function pintaDebil(c, p, ms, fase) {
    const d = debilDe(p), t = performance.now() / 1000;
    if (!PP_RAID_PELEA.debil(ms, PP_CFG.raid.pelea).activo || PP_RAID_PELEA.escudo(ms, fase, PP_CFG.raid.pelea)) return;
    c.save();
    c.strokeStyle = '#ffd84a'; c.lineWidth = 7; c.shadowColor = '#ffd84a'; c.shadowBlur = 18;
    c.beginPath(); c.arc(d.x, d.y, d.r * (1 + Math.sin(t * 10) * 0.12), 0, Math.PI * 2); c.stroke();
    c.restore();
    ppTexto(c, tr('¡PUNTO DÉBIL!'), d.x, d.y + d.r + 30, 26, '#ffd84a', 'center', '#7a1030');
  }
  // la barra del GOLPE DE EQUIPO (la carga la lleva el servidor: golpes de todos en la ventana) y su estallido cuando sube `veces`
  function pintaEquipo(c, r, p, ms) {
    const e = r.resumen && r.resumen.jefe.equipo;
    if (!e) return;
    const k = PP_RAID_PELEA.cargaVisible({ carga: e.carga, desdeMs: e.desde }, ms, PP_CFG.raid.pelea);
    const w = 300, x = p.x - w / 2, y = p.y + p.tam * 0.55;
    c.fillStyle = '#3a1030'; c.beginPath(); c.roundRect(x, y, w, 30, 15); c.fill();
    if (k > 0) { c.fillStyle = '#22d6b4'; c.beginPath(); c.roundRect(x + 4, y + 4, (w - 8) * k, 22, 11); c.fill(); }
    ppTexto(c, tr('GOLPE DE EQUIPO'), p.x, y + 22, 18, '#fff', 'center', '#3a1030');
  }
  function miraEquipo(r, s, p) {
    const e = r.resumen && r.resumen.jefe.equipo;
    if (!e) return;
    if (s.veces === undefined) { s.veces = e.veces; return; }
    if (e.veces <= s.veces) return;
    s.veces = e.veces;
    const dano = Math.min(PP_CFG.raid.pelea.equipo.dano, Math.max(0, r.resumen.jefe.golpes - s.vistos - s.mios));   // lo que quitó de verdad
    s.mios += dano;   // esa vida no la cuenta como golpes de otros
    r.fx.flota(tr('¡GOLPE DE EQUIPO!'), p.x, p.y - p.tam * 0.45, '#4ff0cf', 54);
    r.fx.flota('-' + dano, p.x, p.y, '#ffd84a', 90);
    r.fx.lluvia(p.x, p.y, r.vista(), 40);
    r.fx.tiembla(1.8);
    play('boom');
    ppVibra(80);
  }
  // vida que le has quitado tú sin golpe (el martillo o la superbomba contra el jefe): que no salga como de otros
  function tuyo(r, n) { if (enPelea(r)) de(r).mios += n; }
  // los golpes de los demás (lo que ha bajado su vida y no has hecho tú): un número que entra por un lado
  function ajenos(r, s, v) {
    const ahora = r.resumen.jefe.golpes, otros = ahora - s.vistos - s.mios;
    s.vistos = ahora; s.mios = 0;
    if (otros <= 0 || s.ko !== null) return;
    const izq = Math.random() < 0.5;
    r.fx.flota(tr('Equipo') + ' -' + otros, izq ? v.x + 70 : v.x + v.w - 70, v.y + v.h * (0.3 + Math.random() * 0.4), '#4ff0cf', 30);
  }

  function telon(c, v, s) {
    c.fillStyle = `rgba(28, 6, 30, ${0.8 * sale(s.t, 0.6)})`;
    c.fillRect(0, 0, ANCHO, PP_V.H);
    if (s.t >= FOCO_S) return;
    const a = 1 - Math.max(0, s.t - FOCO_S + 0.6) / 0.6;
    const g = c.createRadialGradient(v.x + v.w / 2, v.y + v.h * 0.5, 20, v.x + v.w / 2, v.y + v.h * 0.5, v.w * 0.6);
    g.addColorStop(0, `rgba(255, 240, 190, ${0.5 * a})`); g.addColorStop(1, 'rgba(255, 240, 190, 0)');
    c.fillStyle = g; c.fillRect(0, 0, ANCHO, PP_V.H);
  }
  // el aura de enfado de las fases 2 y 3, que late detrás del CEO
  function aura(c, tam, color, t) {
    const r = tam * (0.62 + Math.sin(t * 8) * 0.04), g = c.createRadialGradient(0, 0, tam * 0.2, 0, 0, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255, 42, 80, 0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  }
  // el CEO: su pose de Yoshi si ya está, si no el de siempre con el aura de su fase; se aplasta al pegarle y cae de lado al perder
  function ceo(c, r, s, p, fase, imagen) {
    const ko = s.ko !== null, t = performance.now() / 1000;
    const im = poses[POSES[ko ? 3 : fase - 1]] || imagen('sl-ceo');
    const cae = sale(s.t, CAE_S), y = p.y - (1 - cae) * (p.y + p.tam);
    const aplasta = (r.golpe || 0) * 0.16, respira = Math.sin(t * 2.4) * 0.03;
    c.save();
    c.fillStyle = 'rgba(0, 0, 0, 0.3)'; c.beginPath(); c.ellipse(p.x, p.y + p.tam * 0.47, p.tam * 0.36 * cae, p.tam * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.translate(p.x + (r.golpe ? Math.sin(t * 70) * p.tam * 0.03 * r.golpe : 0), y + p.tam * 0.5);
    c.rotate(ko ? Math.min(1.3, (s.t - s.ko) * 2.4) : Math.sin(t * 1.6) * 0.04);
    c.scale(1 + respira + aplasta, 1 - respira - aplasta);
    c.translate(0, -p.tam * 0.5);
    if (!ko && BRILLO[fase - 1]) aura(c, p.tam, BRILLO[fase - 1], t);
    if (im) c.drawImage(im, -p.tam / 2, -p.tam / 2, p.tam, p.tam);
    c.restore();
  }
  function rotulo(c, v, s) {
    if (s.t < ROTULO[0] || s.t > ROTULO[1] || s.ko !== null) return;
    const k = sale(s.t - ROTULO[0], 0.25);
    c.save(); c.translate(v.x + v.w / 2, v.y + v.h * 0.84); c.scale(k, k); c.rotate(-0.06);
    c.fillStyle = '#ff2a5a'; c.beginPath(); c.roundRect(-230, -52, 460, 104, 22); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
    ppTexto(c, tr('¡EL CEO BAJA'), 0, -12, 38, '#fff', 'center', '#7a1030');
    ppTexto(c, tr('EN PERSONA!'), 0, 32, 38, '#fff', 'center', '#7a1030');
    c.restore();
  }
  function knockout(c, r, v, s, p) {
    if (s.ko === null) return;
    const k = sale(s.t - s.ko - KO_S * 0.5, 0.3);
    if (k <= 0) return;
    c.save(); c.translate(v.x + v.w / 2, p.y - p.tam * 0.55); c.scale(k, k);
    ppTexto(c, tr('¡K.O.!'), 0, 0, 96, '#ffd84a', 'center', '#7a1030');
    c.restore();
  }
  // cuando le vencen: una vez, lluvia de monedas grande y temblor
  // al subir de fase (no al entrar a media pelea): destello, temblor, rótulo, sonido y la frase de esa fase
  function miraFase(r, s, p, fase) {
    if (s.fase === undefined || s.ko !== null) { s.fase = fase; return; }
    if (fase <= s.fase) return;
    s.fase = fase; s.destello = s.t;
    r.fx.tiembla(1.6);
    r.fx.flota(tr(ROTULO_FASE[fase]), p.x, p.y - p.tam * 0.55, '#ffd84a', 60);
    play('summon');
    r.voces.ceo('fase' + fase, true);
    ppVibra(70);
  }
  function destello(c, v, s) {
    const a = s.destello === undefined ? 0 : 1 - (s.t - s.destello) / DESTELLO_S;
    if (a <= 0) return;
    c.save(); c.globalAlpha = a * 0.8; c.fillStyle = '#fff'; c.fillRect(v.x, v.y, v.w, v.h); c.restore();
  }
  function musica(s, fase) { ppMusica(s.ko === null ? MUSICA : 'boss', s.ko === null && fase === 3 ? PRISA : 1); }
  // fuera de la pelea, la música de la raid de siempre (si aún sonaba la del CEO)
  function sinPelea() { if (PP_MUS.quiere === MUSICA) ppMusica('boss'); }
  function miraKo(r, s, v, p) {
    if (s.ko !== null || r.humor !== 'vencido') return;
    s.ko = s.t;
    play('win');
    r.fx.lluvia(p.x, p.y, v, 60);
    r.fx.tiembla(1.4);
  }

  function pinta(c, r, v, dt, imagen) {
    const s = de(r), p = sitio(r, v), fase = faseDe(r);
    s.t += dt;
    miraEquipo(r, s, p);
    if (r.resumen) ajenos(r, s, v);
    miraKo(r, s, v, p);
    if (s.t > CAE_S) miraFase(r, s, p, fase);
    musica(s, fase);
    telon(c, v, s);
    ceo(c, r, s, p, fase, imagen);
    if (!s.entro && s.t > CAE_S) { s.entro = true; play('horn'); }   // aterriza el CEO
    if (s.ko === null && s.t > CAE_S) {
      const ms = horaSrv(r, s);
      PP_RAID_PELEA_ATAQUES.avanza(r, ms, fase, p);
      PP_RAID_PELEA_ATAQUES.pinta(c, r, ms, fase, p, imagen);
      pintaDebil(c, p, ms, fase);
      pintaEquipo(c, r, p, ms);
    }
    rotulo(c, v, s);
    knockout(c, r, v, s, p);
    destello(c, v, s);
  }

  return Object.freeze({ enPelea, sitio, pinta, golpe, toca, tuyo, sinPelea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_VISTA;

;
// Fans of Pop · RAID, el MAPA PEQUEÑO de cuando se está cerca (adaptador de pantalla). Pepins, 01-12-2026: encima del tablero tapaba las
// burbujas de la esquina. Ahora vive en la CABECERA como una moneda con el tablero en miniatura (el botón lo pone PP_RAID_HUD); al tocarla se
// despliega el mapa grande bajo la cabecera, y al tocar un sitio la cámara va allí y se vuelve a guardar.
// · toca(v, zona, px, py) → null si el toque cae fuera del mapa abierto; si no, el punto del tablero adonde ir { x, y }
// · pinta(c, v, { lienzo, zona, vis }): el mapa abierto · moneda(lienzo de la moneda, { lienzo, zona }): la miniatura del botón
'use strict';
const PP_RAID_MINIMAPA = (() => {
  const LADO = 200;
  // bajo la cabecera, en medio, debajo de la moneda
  const caja = v => ({ x: v.x + v.w / 2 - LADO / 2, y: v.y + 6, w: LADO, h: LADO });
  const dentro = (m, px, py) => px >= m.x && py >= m.y && px < m.x + m.w && py < m.y + m.h;

  function toca(v, zona, px, py) {
    const m = caja(v);
    if (!dentro(m, px, py)) return null;
    const k = zona.lado / LADO;
    return { x: zona.x + (px - m.x) * k, y: zona.y + (py - m.y) * k };
  }

  // abierto: la zona entera y un marco con lo que se ve
  function pinta(c, v, { lienzo, zona, vis }) {
    const { x, y } = caja(v), k = LADO / zona.lado;
    c.fillStyle = 'rgba(196, 58, 132, 0.3)'; c.beginPath(); c.roundRect(x - 9, y - 1, LADO + 18, LADO + 18, 20); c.fill();
    c.fillStyle = '#ff9ccf'; c.beginPath(); c.roundRect(x - 9, y - 9, LADO + 18, LADO + 18, 20); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 4, y - 4, LADO + 8, LADO + 8, 14); c.fill();
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, LADO, LADO);
    c.imageSmoothingEnabled = zona.lado > LADO;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, x, y, LADO, LADO);
    c.lineWidth = 4; c.strokeStyle = '#ff4f9a';
    c.strokeRect(x + (vis.x0 - zona.x) * k, y + (vis.y0 - zona.y) * k, Math.max(6, (vis.x1 - vis.x0) * k), Math.max(6, (vis.y1 - vis.y0) * k));
  }
  // la moneda: un círculo con filo blanco y el tablero en miniatura dentro
  function moneda(cv, { lienzo, zona }) {
    const c = cv.getContext('2d'), w = cv.width, r = w / 2;
    c.clearRect(0, 0, w, w);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r, r, r * 0.86, 0, Math.PI * 2); c.fill();
    c.save();
    c.beginPath(); c.arc(r, r, r * 0.74, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, w);
    c.imageSmoothingEnabled = true;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, r * 0.26, r * 0.26, r * 1.48, r * 1.48);
    c.restore();
  }

  return Object.freeze({ caja, toca, pinta, moneda });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_MINIMAPA;

;
// Fans of Pop · RAID, los rótulos de la pantalla (adaptador de pantalla, tarea 448, nodo n4): todo lo que es texto y botón, en HTML encima del
// lienzo (css/raid.css): la cabecera (título, lo que queda de semana, cerrar y la BARRA DE VIDA del tablero o del jefe), el bocadillo del CEO, el
// chat falso, los botones de acercar y alejar, el aviso grande (sin cuenta, sin red, raid acabada) y el pie (la BARRA DE OBJETOS, el DEPÓSITO DE
// TOQUES y los premios: la barra con una parada por escalón; ella y «Ver premios» llaman a alPremios, tarea 489).
// · crea({ raiz, tr, icono, alCerrar, alZoom, alPedir, alOpciones, alPremios, objetos, alObjeto, alAnuncio }) → { muestra(si), estado(s, o), objetos(lista), di(frase), chat(m), copiado(texto), aviso(texto),
//   sacudeDeposito(), zoom(cerca) }. `objetos` = [{ k, icono, nombre }] (los botones de la barra; al tocar uno, alObjeto(k), y al tocar su marca de anuncio, alAnuncio(k)) y objetos(lista) los
//   pone al día con [{ k, n (cuántos quedan), elegido }].
//   `icono(k, px)` da el HTML de un dibujito de Pop (ppIcono). `tr` traduce; los números los escribe con puntos de millar. No sabe nada de la red ni del tablero: solo pinta lo que le dan.
'use strict';
const PP_RAID_HUD = (() => {
  // la cabecera, más alta (Pepins 01-12-2026: los botones tocaban la barra de burbujas), y el pie con el cajón de premios cerrado o abierto
  const ALTO = Object.freeze({ cabecera: 150, pie: 240, pieAbierto: 326 });
  let premiosAbierto = false;   // el cajón de premios del pie; empieza cerrado para dejar más tablero, y se queda como lo dejes
  const CHAT_LINEAS = 4, CHAT_LINEAS_PELEA = 1, CHAT_MS = 6500, BOCADILLO_MS = 3800, COPIADO_MS = 2800;
  const PARADAS = 5;   // las paradas de premio que caben en el pie del móvil: el tramo con la siguiente (PP_RAID_PREMIOS.tramo, tarea 489)
  const miles = n => String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  // las ayudas de un escalón (tarea 497): el dibujito de cada una con su cantidad (icono = ppIcono; las de la raid no tienen icono propio en PP_CFG.ayudas)
  // las ayudas de un premio: su dibujo y «xN»; con `monton` (ppMonton, js/comun/dibujo/monton.js; la ventana de premios, tarea 532), el dibujo en un montoncito
  const ayudas = (a, icono, px, monton = null) => Object.keys(a || {}).map(k => (monton ? monton(icono('i-' + k, px), a[k], px) : icono('i-' + k, px)) + 'x' + a[k]).join(' ');
  const dos = n => String(n).padStart(2, '0');
  const HTML = `
    <div class="pp-raid-cab">
      <b class="pp-raid-titulo"></b><span class="pp-raid-queda"></span><button type="button" class="pp-raid-mapa" hidden><canvas width="132" height="132"></canvas></button><button type="button" class="pp-raid-ceo" hidden><canvas width="160" height="160"></canvas></button><button type="button" class="pp-raid-op"></button><button type="button" class="pp-raid-x" aria-label="X"></button>
      <div class="pp-raid-barra pp-raid-vida"><i></i><span class="pp-raid-ico" data-k="i-burbujas" data-px="34"></span><b></b></div>
    </div>
    <p class="pp-raid-bocadillo" hidden></p>
    <p class="pp-raid-copiado" hidden></p>
    <div class="pp-raid-pedir" hidden><button type="button" class="pp-btn2 pp-social"></button></div>
    <div class="pp-raid-chat"></div>
    <div class="pp-raid-zoom"><button type="button" class="pp-raid-mas">+</button><button type="button" class="pp-raid-menos">&minus;</button></div>
    <p class="pp-raid-aviso" hidden></p>
    <div class="pp-raid-pie">
      <div class="pp-raid-objetos"></div>
      <div class="pp-raid-fila"><span class="pp-raid-junto"><span class="pp-raid-ico" data-k="i-mano" data-px="40"></span><b class="pp-raid-toques"></b></span><span class="pp-raid-recarga"></span></div>
      <div class="pp-raid-barra pp-raid-deposito"><i></i></div>
      <div class="pp-raid-fila pp-raid-fila-llevas"><button type="button" class="pp-raid-asa"><span class="pp-raid-llevas"></span><svg class="pp-raid-flecha" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="pp-raid-ver"></button></div>
      <div class="pp-raid-paradas"><div class="pp-raid-pista"><i></i></div></div>
    </div>`;

  function crea({ raiz, tr, icono, alCerrar, alZoom, alPedir, alOpciones, alPremios = () => {}, objetos: botones = [], alObjeto = () => {}, alAnuncio = () => {}, alMapa = () => {}, alCeo = () => {} }) {
    const caja = document.createElement('div');
    caja.id = 'pp-raid'; caja.hidden = true; caja.innerHTML = HTML;
    raiz.appendChild(caja);
    const $ = s => caja.querySelector(s);
    const relojes = { bocadillo: null, copiado: null };
    for (const hueco of caja.querySelectorAll('.pp-raid-ico')) hueco.innerHTML = icono(hueco.dataset.k, Number(hueco.dataset.px));   // los dibujitos de Pop
    for (const o of botones) $('.pp-raid-objetos').appendChild(botonObjeto(o));
    $('.pp-raid-x').onclick = alCerrar;
    $('.pp-raid-op').innerHTML = '<img src="img-liso/bi-opciones.png" alt="" style="width:48px;height:48px">';   // el de OPCIONES de la portada: aquí no hay pausa
    $('.pp-raid-op').setAttribute('aria-label', tr('Opciones'));
    $('.pp-raid-op').onclick = () => alOpciones && alOpciones();
    $('.pp-raid-pedir button').textContent = tr('PEDIR AYUDA');
    $('.pp-raid-pedir button').onclick = e => alPedir(e.currentTarget);
    $('.pp-raid-mas').onclick = () => alZoom(1);
    $('.pp-raid-menos').onclick = () => alZoom(-1);
    $('.pp-raid-mas').setAttribute('aria-label', tr('Acercar'));
    $('.pp-raid-menos').setAttribute('aria-label', tr('Alejar'));
    $('.pp-raid-x').setAttribute('aria-label', tr('Cerrar'));
    $('.pp-raid-ver').textContent = tr('Ver premios');
    $('.pp-raid-ver').onclick = alPremios;
    $('.pp-raid-paradas').onclick = alPremios;   // atajo con el dedo; con teclado, el botón «Ver premios»
    // el mapa (moneda) y el CEO asomado van en la cabecera, fuera del tablero (Pepins 01-12-2026: tapaban las burbujas de las esquinas)
    $('.pp-raid-mapa').setAttribute('aria-label', tr('Mapa'));
    $('.pp-raid-mapa').onclick = alMapa;
    $('.pp-raid-ceo').setAttribute('aria-label', 'CEO');
    $('.pp-raid-ceo').onclick = alCeo;
    // el cajón de los premios, como el de MISIONES Y LOGROS del pase: al tocar «Llevas N burbujas» se abre o se cierra la barra de paradas
    const ponPremios = () => { caja.classList.toggle('pp-raid-premios-abierto', premiosAbierto); $('.pp-raid-asa').setAttribute('aria-expanded', String(premiosAbierto)); };
    $('.pp-raid-asa').onclick = () => { premiosAbierto = !premiosAbierto; ponPremios(); };
    ponPremios();

    // un botón de la barra de objetos: su dibujo de Pop y cuántos quedan
    function botonObjeto(o) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pp-raid-obj'; b.dataset.k = o.k;
      b.setAttribute('aria-label', tr(o.nombre));
      b.innerHTML = icono(o.icono, 52) + '<b></b><span class="pp-raid-regalo" hidden>+1</span>';   // 52: los cuatro caben en el móvil (tarea 472)
      // la marca de anuncio (tarea 532): tocarla abre el anuncio que regala 1; el resto del botón, el objeto
      b.onclick = ev => (ev && ev.target && ev.target.closest && ev.target.closest('.pp-raid-regalo') ? alAnuncio(o.k) : alObjeto(o.k));
      return b;
    }
    // el contador de la semana de cada objeto (la superbomba, tarea 470; todos, tarea 495): «4/5», pegado abajo del botón
    function semana(b, o) {
      let s = b.querySelector('small');
      if (!o.tope) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('small'); s.className = 'pp-raid-semana'; b.appendChild(s); }
      s.textContent = o.queda + '/' + o.tope;
    }
    // lista = [{ k, n, elegido, tope?, queda?, anuncio? }]: cuántos quedan de cada objeto, cuál está elegido para el siguiente toque y, con tope propio,
    // cuántos quedan de él esta semana
    function objetos(lista) {
      for (const o of lista) {
        const b = $('.pp-raid-obj[data-k="' + o.k + '"]');
        if (!b) continue;
        b.querySelector('b').textContent = 'x' + o.n;
        semana(b, o);
        const marca = b.querySelector('.pp-raid-regalo');
        if (marca) marca.hidden = !o.anuncio;
        b.classList.toggle('pp-raid-elegido', !!o.elegido);
        b.classList.toggle('pp-raid-sin', o.n < 1);
        b.setAttribute('aria-pressed', o.elegido ? 'true' : 'false');
      }
    }
    const ancho = (sel, parte) => { $(sel + ' i').style.width = Math.max(0, Math.min(100, parte * 100)).toFixed(1) + '%'; };
    // «Quedan 3 d 4 h», «Quedan 4 h 12 min» o «Quedan 3:05»
    function queda(p) {
      if (p.dias) return tr('Quedan {d} d {h} h', { d: p.dias, h: p.horas });
      if (p.horas) return tr('Quedan {h} h {m} min', { h: p.horas, m: p.minutos });
      return tr('Quedan {t}', { t: p.minutos + ':' + dos(p.segundos) });
    }
    // con la pelea a pantalla completa (tarea 488) la barra dice también en qué fase está
    function vidaJefe(j) {
      const d = { a: miles(j.vida - j.golpes), b: miles(j.vida) };
      return tr('Jefe CEO · fase {f}: {a} de {b}', { ...d, f: PP_RAID_PELEA.fase(j.vida, j.golpes, PP_CFG.raid.pelea) });
    }
    function vida(s) {
      const jefe = s.jefe.activo;
      $('.pp-raid-vida').classList.toggle('pp-raid-jefe', jefe);
      if (jefe) { ancho('.pp-raid-vida', 1 - s.jefe.golpes / s.jefe.vida); $('.pp-raid-vida b').textContent = vidaJefe(s.jefe); return; }
      ancho('.pp-raid-vida', s.total ? s.vivas / s.total : 0);
      $('.pp-raid-vida b').textContent = tr('Burbujas: {a} de {b}', { a: miles(s.vivas), b: miles(s.total) });
    }
    function deposito(d) {
      $('.pp-raid-toques').textContent = tr('Toques: {a} de {b}', { a: d.toques, b: d.capacidad });
      const s = Math.ceil(d.faltaMs / 1000);
      $('.pp-raid-recarga').textContent = d.toques >= d.capacidad ? tr('Depósito lleno') : tr('+1 en {t}', { t: Math.floor(s / 60) + ':' + dos(s % 60) });
      ancho('.pp-raid-deposito', d.toques / d.capacidad);
      $('.pp-raid-pie').classList.toggle('pp-raid-vacio', d.toques === 0);
      $('.pp-raid-pedir').hidden = d.toques > 0 || !alPedir;   // sin toques: pasar el enlace de la raid a los amigos
    }
    // o = { partes (lo que queda, PP_RAID_SEMANA.partes), paradas (PP_RAID_PREMIOS.paradas), cuenta (burbujas + golpes) }
    function premio(o) {
      $('.pp-raid-llevas').textContent = o.cuenta === 1 ? tr('Llevas 1 burbuja.') : tr('Llevas {n} burbujas.', { n: miles(o.cuenta) });
      const caj = $('.pp-raid-paradas'), t = PP_RAID_PREMIOS.tramo(o.paradas, PARADAS), lista = t.lista, clave = lista.map(e => e.nivel).join();
      if (caj.dataset.clave !== clave) { paradas(caj, lista); caj.dataset.clave = clave; }
      lista.forEach((e, i) => { caj.querySelectorAll('.pp-raid-parada')[i].dataset.estado = e.estado; });
      ancho('.pp-raid-pista', t.relleno);
    }
    // una parada por escalón, a la misma distancia: un cofre (o la marca de hecho) y debajo sus monedas y, si las da, sus perlas, sus ayudas y el marco
    function paradas(caj, lista) {
      for (const d of caj.querySelectorAll('.pp-raid-parada, .pp-raid-pre')) d.remove();
      lista.forEach((e, i) => {
        const x = lista.length > 1 ? i / (lista.length - 1) : 1;
        const p = document.createElement('span'); p.className = 'pp-raid-parada'; p.style.setProperty('--x', x);
        p.innerHTML = icono('i-cofre', 24) + '<b></b>';
        const t = document.createElement('small'); t.className = 'pp-raid-pre'; t.style.setProperty('--x', x);
        const ay = ayudas(e.ayudas, icono, 14);
        t.innerHTML = icono('i-moneda', 16) + miles(e.monedas) + (e.perlas || ay || e.marcoNuevo ? '<br>' : '') + (e.perlas ? icono('i-perla', 16) + e.perlas + ' ' : '') + ay + (e.marcoNuevo ? ' ' + tr('+ marco') : '');
        caj.append(p, t);
      });
    }
    function estado(s, o) {
      $('.pp-raid-titulo').textContent = tr('Raid entre todos');
      $('.pp-raid-queda').textContent = s.acabada || s.vaciada ? tr('Terminada') : queda(o.partes);
      vida(s); deposito(s.deposito); premio(o);
    }
    // el CEO dice algo: el bocadillo sale y se va solo
    function di(frase) {
      const b = $('.pp-raid-bocadillo');
      b.textContent = frase; b.hidden = false;
      b.classList.remove('pp-raid-entra'); void b.offsetWidth; b.classList.add('pp-raid-entra');
      clearTimeout(relojes.bocadillo);
      relojes.bocadillo = setTimeout(() => { b.hidden = true; }, BOCADILLO_MS);
    }
    // una línea del chat falso: { nombre, color, texto } (el texto, ya traducido)
    function chat(m) {
      const caj = $('.pp-raid-chat'), d = document.createElement('div');
      const quien = document.createElement('b'); quien.textContent = m.nombre; quien.style.color = m.color;
      d.append(quien, ': ' + m.texto + ' ');
      const cola = document.createElement('span'); cola.className = 'pp-raid-adornos'; cola.innerHTML = (m.iconos || []).map(k => icono(k, 24)).join('');
      d.append(cola);
      caj.appendChild(d);
      const tope = caj.classList.contains('pp-raid-mini') ? CHAT_LINEAS_PELEA : CHAT_LINEAS;
      while (caj.children.length > tope) caj.removeChild(caj.firstChild);
      setTimeout(() => { d.classList.add('pp-raid-fuera'); setTimeout(() => d.remove(), 650); }, CHAT_MS);
    }
    // el letrero verde de «enlace copiado» al pedir ayuda (PEDIR AYUDA, js/modos/raid/adaptadores/camino.js): sale y se va solo
    function copiado(texto) {
      const c = $('.pp-raid-copiado');
      c.textContent = texto; c.hidden = false;
      clearTimeout(relojes.copiado);
      relojes.copiado = setTimeout(() => { c.hidden = true; }, COPIADO_MS);
    }
    function aviso(texto) { const a = $('.pp-raid-aviso'); a.hidden = !texto; a.textContent = texto || ''; }
    function sacudeDeposito() { const p = $('.pp-raid-pie'); p.classList.remove('pp-raid-sacude'); void p.offsetWidth; p.classList.add('pp-raid-sacude'); }
    // de cerca sobra «+» si ya no se puede acercar más, y al revés
    function zoom(alMaximo, alMinimo) { $('.pp-raid-mas').disabled = alMaximo; $('.pp-raid-menos').disabled = alMinimo; }
    // en la pelea contra el CEO el chat se queda en una línea pequeña y medio transparente para no tapar al CEO, y no salen + y − (tarea 525)
    function enPelea(si) {
      const caj = $('.pp-raid-chat');
      if (caj.classList.contains('pp-raid-mini') === si) return;
      caj.classList.toggle('pp-raid-mini', si);
      $('.pp-raid-zoom').hidden = si;   // en la pelea no se acerca ni se aleja: el CEO ocupa la pantalla
      while (si && caj.children.length > CHAT_LINEAS_PELEA) caj.removeChild(caj.firstChild);
    }
    function muestra(si) {
      caja.hidden = !si;
      if (!si) { $('.pp-raid-chat').innerHTML = ''; $('.pp-raid-bocadillo').hidden = true; aviso(''); clearTimeout(relojes.bocadillo); $('.pp-raid-copiado').hidden = true; clearTimeout(relojes.copiado); }
    }
    // los dos lienzos de la cabecera (los pinta la pantalla cada fotograma) y si se ven
    const cabecera = () => ({ mapa: $('.pp-raid-mapa canvas'), ceo: $('.pp-raid-ceo canvas') });
    function enCabecera(mapa, ceo) { $('.pp-raid-mapa').hidden = !mapa; $('.pp-raid-ceo').hidden = !ceo; }
    return Object.freeze({ muestra, estado, objetos, di, chat, copiado, aviso, sacudeDeposito, zoom, cabecera, enCabecera, enPelea });
  }
  // lo que ocupan la cabecera y el pie ahora (el pie, según esté abierto el cajón de premios)
  const alto = () => ({ cabecera: ALTO.cabecera, pie: premiosAbierto ? ALTO.pieAbierto : ALTO.pie });
  return Object.freeze({ ALTO, alto, crea, miles, ayudas });
})();

;
// Fans of Pop · RAID, la ventana de PREMIOS Y RANKING (adaptador de pantalla, tarea 489, Pepins 30-11-2026): se abre con «Ver premios» o tocando
// la barra de paradas del pie (js/modos/raid/adaptadores/hud.js). Tres pestañas: PREMIOS (todos los escalones con lo que llevas: los que ya tienes en
// verde, el siguiente con su medidor y el extra si entre todos se vacía el tablero), MÁS POPS y MÁS DAÑO AL JEFE (servidor/216, por la red;
// se piden una vez cada vez que se abre la ventana).
// · abre({ cuenta, raid, red }): la abre con tu cuenta (burbujas + golpes), la raid (null = la de la semana) y la red (PP_RAID_RED).
// · filas(paradas, cuenta, ctx) y filasRanking(d, unidad, ctx): el HTML (sin DOM, para los tests); ctx = { tr, icono, miles, ayudas, monton, esc } (ayudas = PP_RAID_HUD.ayudas; monton = ppMonton, tarea 532).
// Lee de Pop: ppAbre, ppCierra, ppBoton, ppIcono, ppEsc, ppMonton, play, PP_CFG, PP_RAID_PREMIOS, PP_RAID_HUD, tr.
'use strict';
const PP_RAID_VENTANA = (() => {
  // lo de debajo del nombre de un escalón: hecho, el medidor del siguiente o nada
  function debajo(e, cuenta, { tr, miles }) {
    if (e.estado === 'ok') return `<small>${tr('¡Conseguido!')}</small>`;
    if (e.estado !== 'siguiente') return '';
    return `<small>${tr('Llevas {a} de {b}', { a: miles(cuenta), b: miles(e.desde) })}</small>`
      + `<span class="pp-raid-mini"><i style="width:${(e.parte * 100).toFixed(1)}%"></i></span>`;
  }
  // una fila por escalón: la marca (hecho o su número), qué pide y lo que da. En ESCALERA (Pepins, 01-12-2026): el premio más alto arriba y se
  // sube desde abajo
  function filas(paradas, cuenta, ctx) {
    const { tr, icono, miles, ayudas = () => '', monton = null } = ctx;
    return paradas.lista.slice().reverse().map(e => {
      const marca = e.estado === 'ok' ? '<b class="pp-raid-hecho"></b>' : `<b class="pp-raid-num">${e.nivel}</b>`;
      const pide = e.desde <= 1 ? tr('Por jugar') : tr('{n} burbujas', { n: miles(e.desde) });
      const ay = ayudas(e.ayudas, icono, 20, monton);
      const da = icono('i-moneda', 22) + ' ' + miles(e.monedas) + (e.perlas ? ' ' + icono('i-perla', 22) + ' ' + e.perlas : '') + (ay ? ' ' + ay : '')
        + (e.marcoNuevo ? `<small>${tr('+ marco')}</small>` : '');
      return `<div class="pp-raid-escalon" data-estado="${e.estado}">${marca}<span><b>${pide}</b>${debajo(e, cuenta, ctx)}</span><span>${da}</span></div>`;
    }).join('');
  }
  // un ranking ({ lista, yo, total }): los primeros, tu fila al final si quedas fuera, y cuántos hay y en qué se cuenta
  function filasRanking(d, unidad, { tr, miles, esc }) {
    if (!d.lista.length) return `<p class="pp-sub">${tr('Todavía no hay nadie: ¡abre tú el ranking!')}</p>`;
    const fila = f => `<div class="pp-rfila${f.yo ? ' pp-yo' : ''}"><i class="pp-p${Math.min(4, f.puesto)}">${f.puesto}</i><span>${esc(f.nombre || '')}</span><b>${miles(f.puntos)}</b></div>`;
    const fuera = d.yo && !d.lista.some(f => f.yo) ? `<div class="pp-rpuntos">…</div>${fila(d.yo)}` : '';
    return d.lista.map(fila).join('') + fuera
      + `<p class="pp-sub"><small>${d.yo ? '' : tr('Juega para salir aquí.') + ' '}${tr('{n} participantes · en {u}', { n: d.total, u: unidad })}</small></p>`;
  }
  const PESTANAS = [['premios', 'Premios'], ['pops', 'Más pops'], ['dano', 'Más daño al jefe']];
  const UNIDAD = { pops: 'pops hechos', dano: 'vida quitada al jefe' };
  function abre({ cuenta, raid = null, red }) {
    const ctx = { tr, icono: ppIcono, miles: PP_RAID_HUD.miles, ayudas: PP_RAID_HUD.ayudas, monton: ppMonton, esc: ppEsc };
    let pide = null;   // el ranking, una vez por ventana abierta
    const t = ppAbre(`<h2>${tr('Raid entre todos')}</h2>`, true);
    t.classList.add('pp-raid-premios');
    const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
    const caja = document.createElement('div');
    t.append(tabs, caja, ppBoton(tr('¡A POR ELLOS!'), 'pp-btn', ppCierra));
    function premios() {
      const extra = Math.round(PP_CFG.raid.extraVaciada * 100);
      caja.className = '';
      caja.innerHTML = `<p class="pp-sub">${tr('Cada pop que haces y cada golpe al jefe suman.')}</p>
        <div class="pp-raid-tabla">${filas(PP_RAID_PREMIOS.paradas(cuenta, PP_CFG.raid), cuenta, ctx)}</div>
        <p class="pp-sub"><small>${tr('Si entre todos vaciáis el tablero: +{n} % de monedas', { n: extra })}</small></p>`;
      aTuSitio(caja.querySelector('.pp-raid-tabla'));
    }
    // la escalera se abre por donde vas: el escalón siguiente (o el más alto, si ya los tienes todos) en el centro
    function aTuSitio(tabla) {
      const f = tabla.querySelector('[data-estado="siguiente"]') || tabla.firstElementChild;
      if (f) tabla.scrollTop = Math.max(0, f.offsetTop - (tabla.clientHeight - f.offsetHeight) / 2);   // la tabla es el offsetParent de sus filas
    }
    async function ranking(k) {
      caja.className = 'pp-ranking';
      caja.innerHTML = `<p class="pp-sub">${tr('Cargando…')}</p>`;
      pide = pide || red.ranking(raid);
      const r = await pide;
      if (!caja.isConnected || tabs.dataset.k !== k) return;
      if (!r.ok || !r.datos || !r.datos[k]) { pide = null; caja.innerHTML = `<p class="pp-sub">${tr(r.error === 'sin_cuenta' ? 'El ranking necesita conexión.' : 'No se ha podido cargar. Prueba otra vez en un rato.')}</p>`; return; }
      caja.innerHTML = filasRanking(r.datos[k], tr(UNIDAD[k]), ctx);
    }
    function elige(k) {
      tabs.dataset.k = k;
      for (const b of tabs.children) b.classList.toggle('pp-on', b.dataset.k === k);
      if (k === 'premios') premios(); else ranking(k);
    }
    for (const [k, txt] of PESTANAS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab'; b.dataset.k = k; b.textContent = tr(txt);
      b.onclick = () => { play('select'); elige(k); };
      tabs.appendChild(b);
    }
    elige('premios');
  }
  return Object.freeze({ abre, filas, filasRanking });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_VENTANA;

;
// Fans of Pop · RAID, EL COBRO DE LAS BURBUJAS SORPRESA (adaptador, tarea 626, nodo n6; lo llama sucesos.js al aviso 'sorpresas' de la sincronía). Paga en el
// móvil lo que el servidor ha confirmado que ganaste, UNA vez por sorpresa: la libreta de la raid (SAVE.raid, por firma, como los cofres) apunta cada clave.
// Qué se paga lo decide PP_RAID_SORPRESA_PAGO. Monedas e inventario de ayudas: ppDaPremio. Toques y perlas los paga el SERVIDOR en su tanda: aquí solo se
// apuntan. La pegatina 'arcoiris-raid' también la da el servidor en su tanda (el reclamo 'fijo:perfil:pegatina:arcoiris-raid', servidor/253): aquí se
// pide el saldo y los reclamos (PP_SRV.arranca, como el marco al cobrar la raid) para que el perfil la vea tuya, y lo mismo tras unas perlas (el monedero). Con el servidor de mentira no hay reclamos.
// Después de pagar avisa a la ventana de premio (PP_RAID_SORPRESA_VISTA.premio(indice, x, y)), si existe. Lee de Pop: PP_CFG, ppDaPremio, PP_SRV, PP_RAID_PANTALLA.
'use strict';
const PP_RAID_SORPRESA_COBRO = (() => {
  const premios = () => PP_CFG.raid.reglas2.sorpresa.premios;
  // lo que entra en el inventario o el monedero del móvil; el resto (servidor, perfil) no mueve nada aquí
  function paga(p) {
    if (p.donde === 'monedero') ppDaPremio({ monedas: p.n });
    else if (p.donde === 'ayudas') ppDaPremio({ ayudas: { [p.tipo]: p.n } });
  }
  // la pegatina (perfil) y las perlas (monedero) las mete el servidor: se pide el saldo y los reclamos UNA vez por tanda (como premio.js alCobrar)
  const pideServidor = p => p.donde === 'perfil' || p.tipo === 'perlas';
  const avisa = p => { if (typeof PP_RAID_SORPRESA_VISTA !== 'undefined' && PP_RAID_SORPRESA_VISTA.premio) PP_RAID_SORPRESA_VISTA.premio(p.indice, p.x, p.y); };
  // `libreta` = la lista de claves ya cobradas de esta raid (se rellena); `guarda` = ppGuarda
  function cobra(lista, libreta, guarda = ppGuarda) {
    const pagos = PP_RAID_SORPRESA_PAGO.plan(lista, libreta, premios());
    for (const p of pagos) { libreta.push(p.clave); paga(p); }   // apuntar antes de pagar: un fallo a medias no puede pagar dos veces
    if (pagos.length) guarda();
    if (pagos.some(pideServidor) && !PP_RAID_PANTALLA.local()) PP_SRV.arranca();
    pagos.forEach(avisa);
    return pagos;
  }
  return Object.freeze({ cobra });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA_COBRO;
