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
