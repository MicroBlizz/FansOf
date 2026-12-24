// Fans of Pop · EL COMPAÑERO QUE SE ASOMA por el borde izquierdo del tablero (adaptador; tarea 764, idea de Pepins del 11-12-2026): se
// apoya en el borde, saluda y dice una pista corta en su bocadillo (dónde hay más compañeros o qué hacer), sin manita. Si lo tocas, pone
// cara de fastidio, mona, y se aparta para no taparte el tablero. La animación sale de dos vídeos de Yoshi por compañero, hechos hoja:
// img-liso/an-<id>-saluda.webp y an-<id>-fastidio.webp (FOTOS fotogramas en fila; herramientas/comfyui/pop/fotogramas_asoma.py). Sin sus
// hojas no sale y el compañero pequeño de siempre (js/comun/dibujo/tablero-vida.js) hace lo de antes. Lo llaman tablero-vida.js
// (empieza, habla, toca) y pintar.js (pinta, encima del marcador).
'use strict';
const PP_ASOMA = (() => {
  const FOTOS = 12, FPS = 10, ALTO = 210, ENTRA = 0.45, SALE = 0.3, QUEDA = 6, ASOMA = 0.65, LETRAS = 28, VIDA = 1.5, MAXLINEA = 280, ANCHO = 540;   // ASOMA: qué parte de su ancho se ve · LETRAS por segundo del bocadillo · MAXLINEA: ancho de una línea del bocadillo · ANCHO del lienzo · VIDA de una cosita
  const COSITAS = ['f-arcoiris', 'f-corazon', 'f-estrellita'];   // las que suelta al salir (dibujos de Yoshi de los fondos); al fastidiarse, f-gota
  const est = { id: null, fase: 'fuera', t0: 0, txt: '', dichas: 0, cositas: [], puf: -Infinity };
  const hoja = anim => est.id && PP_IMG['an-' + est.id + '-' + anim];
  const listo = () => !!(hoja('saluda') && hoja('fastidio'));
  // al empezar un tablero con compañero: pide sus dos hojas (si no han llegado) y lo deja fuera
  function empieza(id) {
    Object.assign(est, { id, fase: 'fuera', t0: 0, txt: '', dichas: 0, cositas: [], puf: -Infinity });
    if (!id) return;
    for (const k of ['f-arcoiris', 'f-corazon', 'f-estrellita', 'f-gota', 'as-bocadillo', 'as-puf']) if (!PP_IMG[k]) ppCargaUna(k, ppDibujoRuta(k), () => new Image());
    for (const a of ['saluda', 'fastidio']) if (!PP_IMG['an-' + id + '-' + a]) ppCargaUna('an-' + id + '-' + a, ppDibujoRuta('an-' + id + '-' + a, '.webp'), () => new Image());
  }
  // sale a decir `txt` (ya traducido); si ya está fuera saludando, cambia la frase
  function habla(txt, t) {
    if (!listo()) return false;
    est.txt = txt; est.dichas = 0;
    if (est.fase === 'fuera' || est.fase === 'sale') { est.fase = 'entra'; est.t0 = t; play('ppAsomaSale'); } else if (est.fase === 'saluda') est.t0 = t;   // si ya estaba asomado, la frase nueva empieza de cero
    return true;
  }
  // la fase según el reloj: entra -> saluda (QUEDA s) -> sale -> fuera; fastidio -> sale al acabar su animación
  function avanza(t) {
    const pasa = t - est.t0;
    if (est.fase === 'entra' && pasa >= ENTRA) { est.fase = 'saluda'; est.t0 = t; suelta(COSITAS, 6, t); }
    else if (est.fase === 'saluda' && pasa >= QUEDA) { est.fase = 'sale'; est.t0 = t; }
    else if (est.fase === 'fastidio' && pasa >= FOTOS / FPS) { est.fase = 'sale'; est.t0 = t; est.puf = t; }
    else if (est.fase === 'sale' && pasa >= SALE) est.fase = 'fuera';
  }
  // n cositas de `lista` que salen de su cabeza, suben flotando y se apagan (en caja() del momento t)
  function suelta(lista, n, t) {
    for (let k = 0; k < n; k++) est.cositas.push({ k: lista[k % lista.length], t0: t + k * 0.06, a: -0.5 + k / n * 1.4, v: 70 + (k % 3) * 25, gira: (k % 2 ? 1 : -1) * 0.8 });
  }
  function pintaCositas(c, a, t) {
    est.cositas = est.cositas.filter(o => t - o.t0 < VIDA);
    for (const o of est.cositas) {
      const pasa = t - o.t0, im = PP_IMG[o.k]; if (pasa < 0 || !im) continue;
      const x = a.x + a.w * 0.75 + Math.cos(o.a) * o.v * pasa, y = a.y + a.h * 0.25 - Math.sin(o.a + 0.6) * o.v * pasa - 30 * pasa;
      const lado = 48 * (0.6 + Math.min(1, pasa * 4) * 0.4), s = lado / Math.max(im.width, im.height);
      c.save(); c.globalAlpha = Math.max(0, 1 - pasa / VIDA); c.translate(x, y); c.rotate(Math.sin(pasa * 6) * 0.15 + o.gira * pasa * 0.3);
      c.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); c.restore();
    }
  }
  // la nubecita de «puf» (Yoshi, 13-12) donde estaba su cabeza cuando se va fastidiado: crece y se deshace
  function pintaPuf(c, T, t) {
    const im = PP_IMG['as-puf'], k = (t - est.puf) / 0.6;
    if (!im || !(k >= 0 && k < 1)) return;
    const lado = 120 * (0.7 + 0.5 * k), s = lado / im.width;
    c.save(); c.globalAlpha = 1 - k * k;
    c.drawImage(im, 8 - lado * 0.2, PP_V.H - ALTO * 0.75 - im.height * s / 2, lado, im.height * s); c.restore();
  }
  // la caja { x, y, w, h } del dibujo en el lienzo: la esquina de abajo a la izquierda, asomando ASOMA de su ancho
  function caja(T, t) {
    const im = hoja(est.fase === 'fastidio' ? 'fastidio' : 'saluda');
    const w = im.width / FOTOS * ALTO / im.height, pasa = t - est.t0;
    const suave = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
    const dentro = est.fase === 'entra' ? suave(pasa / ENTRA) : est.fase === 'sale' ? 1 - suave(pasa / SALE) : 1;
    return { x: -w + w * ASOMA * dentro, y: PP_V.H - ALTO + 16, w, h: ALTO };   // en la esquina de abajo a la izquierda (Pepins, 13-12): ahí no hay burbujas que tapar
  }
  function pinta(c, T, t) {
    if (!est.id || !listo()) return;
    avanza(t);
    pintaPuf(c, T, t);
    if (est.fase === 'fuera') { est.cositas = []; return; }
    const anim = est.fase === 'fastidio' ? 'fastidio' : 'saluda', im = hoja(anim), a = caja(T, t);
    const k = Math.min(FOTOS - 1, Math.floor(Math.max(0, t - est.t0 - (anim === 'fastidio' ? 0 : ENTRA * 0)) * FPS));   // se ve una vez y se queda en el último fotograma
    const fw = im.width / FOTOS, tiembla = anim === 'fastidio' ? Math.sin(t * 60) * 3 : 0;
    c.drawImage(im, k * fw, 0, fw, im.height, a.x + tiembla, a.y, a.w, a.h);
    pintaCositas(c, a, t);
    if (est.fase === 'saluda' && est.txt) bocadillo(c, a, t);
  }
  // corta `txt` en líneas que no pasen de `max` píxeles (con la letra ya puesta en c); una palabra sola demasiado larga va entera
  function parte(c, txt, max) {
    const lineas = [];
    for (const p of txt.split(' ')) {
      const ult = lineas[lineas.length - 1];
      if (ult !== undefined && c.measureText(ult + ' ' + p).width <= max) lineas[lineas.length - 1] = ult + ' ' + p; else lineas.push(p);
    }
    return lineas;
  }
  // el bocadillo blanco de borde rosa (como el de Lola) a la derecha de su cara, con la colita hacia él
  function bocadillo(c, a, t) {
    const n = Math.min(est.txt.length, Math.floor((t - est.t0) * LETRAS));
    for (; est.dichas < n; est.dichas++) play('ppVoz', ppVozTono(est.id), est.txt[est.dichas]);   // el «bli bli» de cada letra nueva
    c.save();
    c.font = `700 ${Math.round(22 * PP_LETRA)}px ${PP_FUENTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const lineas = parte(c, est.txt, MAXLINEA), tw = Math.max(...lineas.map(l => c.measureText(l).width)), alto = 26 * PP_LETRA, nube = PP_IMG['as-bocadillo'];
    // escribe las `n` primeras letras repartidas por las líneas, centradas en (cx, cy)
    const escribe = (cx, cy, izq) => {
      let quedan = n;
      lineas.forEach((l, i) => { const y = cy + (i - (lineas.length - 1) / 2) * alto; c.fillText(l.slice(0, Math.max(0, quedan)), izq ?? cx - c.measureText(l).width / 2, y); quedan -= l.length + 1; });
    };
    const extra = (lineas.length - 1) * alto;
    if (nube) {   // la nube blandita de Yoshi (elegida por Pepins el 13-12), estirada al tamaño de la frase; su colita, abajo a la izquierda, mira al compañero
      const x = a.x + a.w - 6, w = Math.min(470, tw + 76, ANCHO - 4 - x), h = 84 + extra * 1.3, y = a.y + a.h * 0.55 - h * 0.62;
      c.drawImage(nube, x, y, w, h);
      c.fillStyle = '#5a2a4a'; escribe(x + w / 2, y + h * 0.49);   // el centro entre el borde rosa de arriba y el de abajo, sin la colita (medido sobre la captura de Pepins del 16-12; tarea 901)
    } else {
      const w = Math.min(400, tw + 32), h = 46 + extra, x = a.x + a.w + 10, y = a.y + a.h * 0.62 - h / 2;
      c.fillStyle = '#fff'; c.strokeStyle = '#ff7ac0'; c.lineWidth = 4; c.lineJoin = 'round';
      c.beginPath(); c.roundRect(x, y, w, h, 16); c.moveTo(x, y + h * 0.5 - 8); c.lineTo(x - 12, y + h * 0.5); c.lineTo(x, y + h * 0.5 + 8); c.fill(); c.stroke();
      c.fillStyle = '#5a2a4a'; escribe(0, y + h / 2 + 1, x + 16);
    }
    c.restore();
  }
  // un toque en (x, y): si le da a él mientras está fuera, se fastidia y se aparta. true si era para él
  function toca(T, x, y, t) {
    if (!listo() || est.fase === 'fuera' || est.fase === 'fastidio' || est.fase === 'sale') return false;
    const a = caja(T, t);
    if (x < 0 || x > a.x + a.w || y < a.y || y > a.y + a.h) return false;
    est.fase = 'fastidio'; est.t0 = t; play('ppAsomaNe');
    suelta(['f-gota'], 2, t);   // dos gotitas de sudor
    return true;
  }
  const fuera = () => est.fase === 'fuera';
  return Object.freeze({ empieza, habla, pinta, toca, listo, fuera });
})();
