// Fans of Pop · el DIBUJO de las mecánicas de los mundos 57 y 58 (tarea 744), con los dibujos de Yoshi: en las ISLAS ESPEJO, las nubes del
// canal, el aro del reflejo y la avioneta que cruza al repetirse el toque; en la SERPIENTE, su recorrido, las flechas de hacia dónde va, el
// cuerpo y la cabeza. Y el marcador redondo de las dos. Las reglas, en mundos/mecanicas/espejo-serpiente.js. Lo llaman mecanicas-dibujo.js y pintar.js.
'use strict';
const PP_MEC_R6C_DIBUJO = (() => {
  const VUELO = 0.4, PASO = 0.25, TINTA = '#2a5a2a', COLA = 4, DELANTE = 5;
  const CABEZA = { x: 0.04, y: 0, w: 0.72, h: 0.46 };   // el trozo de f-serpiente-cola que es la cabeza
  let vuelo = null;   // el último toque repetido: { e, de, a, t0 }
  let paso = null;   // el último paso de la serpiente: { e, t0 }
  const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
  const dibujo = (c, nombre, x, y, ancho) => {
    const im = PP_IMG[nombre]; if (!im) return false;
    const h = ancho * im.height / im.width;
    c.drawImage(im, x - ancho / 2, y - h / 2, ancho, h);
    return true;
  };
  function toque(e, r) {
    if (r.espejo) vuelo = { e, ...r.espejo, t0: null };
    const s = r.serpiente; if (!s) return;
    if (s.golpe) { ppFlota(tr('¡En la cabeza!'), null, 'medio', '#4a9a50'); play('ppPremio'); return; }
    paso = { e, t0: null };
    if (s.infla >= 0 && !e.energia) ppFlota(tr('¡La serpiente se ha cansado!'), null, 'medio', '#4a9a50');
  }
  // --- islas espejo ---
  // el canal de en medio: una raya de puntos con nubes, de arriba abajo del tablero
  function canal(c, g) {
    const x = g.x + g.n * g.celda / 2;
    c.save(); c.lineCap = 'round'; c.setLineDash([g.celda * 0.25, g.celda * 0.45]);
    c.beginPath(); c.moveTo(x, g.y + g.celda); c.lineTo(x, g.y + g.celda * (g.n - 1)); c.lineWidth = g.celda * 0.2; c.strokeStyle = '#fff'; c.stroke();
    c.restore();
    for (const k of [0.16, 0.5, 0.84]) dibujo(c, 'f-cielo-nube', x, g.y + g.n * g.celda * k, g.celda * 1.5);
  }
  function aro(c, g, i, t) {
    const [x, y] = ppCentro(g, PP_MEC_ES.reflejo(g.n, i)), r = g.celda * (0.5 + 0.06 * Math.sin(t * 6));
    c.save(); c.setLineDash([r * 0.5, r * 0.3]); c.lineDashOffset = -t * r;
    circulo(c, x, y, r); c.lineWidth = r * 0.34; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.18; c.strokeStyle = '#3a7ac0'; c.stroke();
    c.restore();
  }
  function avioneta(c, T, g, t) {
    if (!vuelo || vuelo.e !== T.mec) return;
    if (vuelo.t0 === null) vuelo.t0 = t;
    const f = (t - vuelo.t0) / VUELO; if (f >= 1) { vuelo = null; return; }
    const [ax, ay] = ppCentro(g, vuelo.de), [bx, by] = ppCentro(g, vuelo.a);
    dibujo(c, 'f-cielo-avion', ax + (bx - ax) * f, ay + (by - ay) * f - Math.sin(f * Math.PI) * g.celda * 2, g.celda * 2);
  }
  function espejo(c, T, g, t) {
    canal(c, g);
    const i = PP_FX.pulsada >= 0 ? PP_FX.pulsada : T.pista;
    if (!T.mec.suelto && !T.hecho && i !== null && i >= 0) aro(c, g, i, t);
    avioneta(c, T, g, t);
  }
  // --- serpiente ---
  const en = (e, k) => e.ruta[((e.paso + k) % e.ruta.length + e.ruta.length) % e.ruta.length];
  // el recorrido entero, flojo, y las próximas casillas con su flecha: hacia dónde va
  function recorrido(c, T, g, t) {
    const e = T.mec, p = e.ruta.map(i => ppCentro(g, i));
    c.save(); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); p.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    c.setLineDash([g.celda * 0.1, g.celda * 0.4]); c.lineWidth = g.celda * 0.14; c.strokeStyle = 'rgba(40,110,50,0.55)'; c.stroke(); c.setLineDash([]);
    if (e.energia > 0) for (let k = DELANTE; k > 0; k--) {
      const [ax, ay] = ppCentro(g, en(e, k - 1)), [bx, by] = ppCentro(g, en(e, k)), s = g.celda * (0.4 - k * 0.025);
      c.save(); c.globalAlpha = (1 - (k - 1) / (DELANTE + 1)) * (0.8 + 0.2 * Math.sin(t * 6 - k));
      c.translate(bx, by); c.rotate(Math.atan2(by - ay, bx - ax));
      c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.85); c.lineTo(-s * 0.7, s * 0.85); c.closePath();
      c.lineWidth = s * 0.55; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
    c.restore();
  }
  // dónde se pinta el trozo k (0 la cabeza, negativos la cola): se desliza desde la casilla de antes
  function punto(g, e, k, f) {
    const [ax, ay] = ppCentro(g, en(e, k - 1)), [bx, by] = ppCentro(g, en(e, k));
    return [ax + (bx - ax) * f, ay + (by - ay) * f];
  }
  // el cuerpo, de la cola a la cabeza: un tubo seguido que se afina, con sus manchas y su barriga
  function cuerpo(c, g, e, f) {
    const p = [...Array(COLA + 1).keys()].map(k => punto(g, e, k - COLA, f)), ancho = k => g.celda * (0.4 + 0.55 * k / COLA);
    c.save(); c.lineCap = c.lineJoin = 'round';
    for (const [color, mas] of [[TINTA, g.celda * 0.22], ['#a8dc78', 0]]) for (let k = 0; k < COLA; k++) {
      c.beginPath(); c.moveTo(...p[k]); c.lineTo(...p[k + 1]); c.lineWidth = ancho(k) + mas; c.strokeStyle = color; c.stroke();
    }
    for (let k = 1; k < COLA; k++) {
      const [x, y] = p[k], r = ancho(k) / 2;
      circulo(c, x - r * 0.1, y + r * 0.4, r * 0.38); c.fillStyle = '#fff2c0'; c.fill();
      circulo(c, x + r * 0.15, y - r * 0.3, r * 0.34); c.fillStyle = '#6fb356'; c.fill();
    }
    c.restore();
  }
  function cabeza(c, g, e, f, t) {
    const [x, y] = punto(g, e, 0, f), dormida = e.quieta > 0 || !e.energia, im = PP_IMG['f-serpiente-cola'], w = g.celda * 1.9;
    if (im) {
      const h = w * (im.height * CABEZA.h) / (im.width * CABEZA.w), vaiven = dormida ? 0 : Math.sin(t * 5) * g.celda * 0.06;
      c.drawImage(im, im.width * CABEZA.x, im.height * CABEZA.y, im.width * CABEZA.w, im.height * CABEZA.h, x - w / 2, y - h * 0.62 + vaiven, w, h);
    } else { circulo(c, x, y, g.celda * 0.55); c.fillStyle = '#a8dc78'; c.fill(); c.lineWidth = g.celda * 0.1; c.strokeStyle = TINTA; c.stroke(); }
    if (!dormida) return;
    c.save(); c.font = `700 ${Math.round(g.celda * 0.85)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.lineWidth = g.celda * 0.18; c.strokeStyle = '#fff'; c.fillStyle = '#3a7ac0';
    const ty = y - g.celda * (0.9 + 0.1 * Math.sin(t * 3));
    c.strokeText('Zz', x + g.celda * 0.7, ty); c.fillText('Zz', x + g.celda * 0.7, ty); c.restore();
  }
  function serpiente(c, T, g, t) {
    const e = T.mec;
    let f = 1;
    if (paso && paso.e === e) {
      if (paso.t0 === null) paso.t0 = t;
      f = Math.min(1, (t - paso.t0) / PASO);
      if (f >= 1) paso = null;
    }
    recorrido(c, T, g, t); cuerpo(c, g, e, f); cabeza(c, g, e, f, t);
  }
  // --- el botón redondo junto al tablero (el sitio del de la grúa) ---
  function chapa(c, T, imagen, texto, color, lleno) {
    const { x, y, r } = PP_GRUA.sitio(T);
    c.save();
    circulo(c, x, y + 5, r + 3); c.fillStyle = 'rgba(160,60,120,0.35)'; c.fill();
    circulo(c, x, y, r); c.fillStyle = '#fff6e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lleno); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = color; c.stroke();
    dibujo(c, imagen, x, y - r * 0.08, r * 1.25);
    const bx = x + r * 0.72, by = y + r * 0.66;
    circulo(c, bx, by, r * 0.48); c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    c.font = `700 ${Math.round(r * 0.58)}px ${PP_FUENTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(texto, bx, by + 2);
    c.restore();
  }
  // en las islas, solo con el toque suelto; en la serpiente, las burbujas que aún puede volver a inflar
  function marcador(c, T) {
    const e = T && T.mec;
    if (!e || T.nim || T.hecho || T.repite) return;
    if (e.suelto) chapa(c, T, 'casilla-cielo', '1', '#3a7ac0', 1);
    if (e.ruta) chapa(c, T, 'casilla-serpiente', e.quieta ? 'Zz' : String(e.energia), '#4a9a50', e.energia / T.d.mec.energia);
  }
  return Object.freeze({ toque, espejo, serpiente, marcador, chapa });
})();
