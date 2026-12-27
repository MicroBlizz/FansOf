// Fans of Pop · EL FONDO de los mundos (antes en pintar.js): el dibujo de Yoshi a pantalla entera, de noche o en rojo según la dificultad,
// y lo que flota por delante (figuras y burbujitas). Desde la tarea 655 (ADR 320) lo que flota se mueve como en agua al inclinar el móvil
// (INCLINACION de core y las reglas de js/comun/dibujo/agua-reglas.js); el dibujo de fondo no se mueve nunca (Pepins: «me marea»).
// Con «Ahorro de batería» no hay figuras ni burbujitas, y entonces tampoco se lee el sensor.
'use strict';
// el agua de las cositas que flotan: un solo estado para todas las pantallas que pintan un fondo (camino, nivel, portada, duelos…),
// que avanza cada vez que se pinta un fondo con la inclinación de ahora (cero si core no la trae o está apagada)
const PP_FONDO_AGUA = (() => {
  const R = PP_AGUA_REGLAS;
  const e = { figuras: R.quietas(12), burbujitas: R.quietas(10), t: null };
  function avanza(t) {
    const inc = typeof INCLINACION !== 'undefined' ? INCLINACION.valor() : { x: 0, y: 0 };
    const dt = e.t === null ? 0 : t - e.t; e.t = t;
    e.figuras = R.avanza(e.figuras, R.pesoFigura, inc, dt);
    e.burbujitas = R.avanza(e.burbujitas, () => R.PESO_BURBUJITA, inc, dt);
    return { figuras: e.figuras, burbujitas: e.burbujitas };
  }
  const reinicia = () => { e.figuras = R.quietas(12); e.burbujitas = R.quietas(10); e.t = null; };
  return Object.freeze({ avanza, reinicia, ultimoT: () => e.t, figuras: () => e.figuras });
})();
// el fondo de un nivel: el de su ficha (`d.fondo`, el Mundo de Nieve: js/comun/evento/evento-niveles.js) si su dibujo ya llegó y, si no, el de su mundo
const ppFondoDeNivel = d => (d.fondo && ppTieneImg(d.fondo) ? d.fondo : PP_MUNDOS[d.mundo].fondo);
// `noche`: el modo difícil (el mismo fondo, oscurecido: ppNoche en mapa.js)
// `flota` ({ lista, n }): otras cositas y cuántas (la portada al azar, js/comun/pantallas/portada-azar.js); sin él, las del mundo
function ppPintaFondo(c, k, t, noche = false, flota = null) {
  PP_YOSHI.pide(k);   // y, si es de la región 2, sus dibujos
  if (noche) PP_YOSHI.pideNoche(k, noche);   // el de noche o de pesadilla de Yoshi, solo si se juega en esa dificultad (tarea 851)
  // el fondo de noche (difícil) o de Pesadilla pintado por Yoshi, si ya llegó (js/comun/dibujo/yoshi-nuevo.js: nocheDe): el mismo dibujo con cosas añadidas
  const deNoche = k + (noche === 2 ? '-pesadilla' : '-dificil'), nocheImg = noche ? PP_IMG[deNoche] : null;
  const im = PP_FONDO_ENCUADRE.de(k, nocheImg || PP_IMG[k]);   // algunos mundos, recolocados para que el camino no tape el dibujo (tarea 761)
  if (im) ppPintaDibujoFondo(c, im, k, nocheImg ? deNoche : k);
  else {
    const gr = c.createLinearGradient(0, 0, 0, PP_V.H); gr.addColorStop(0, k === 'fondo-jefe' ? '#ffe3a8' : '#ffd1ec'); gr.addColorStop(1, k === 'fondo-jefe' ? '#ffb8d0' : '#c8f0ff');
    c.fillStyle = gr; c.fillRect(0, 0, PP_V.W, PP_V.H);
  }
  if (!nocheImg) { if (noche === 2) ppRojo(c, t); else if (noche) ppNoche(c, t); }   // sin dibujo de Yoshi: difícil, de noche por código · pesadilla, en rojo
  if (!PP_AHORRO.flotantes()) return;   // «Ahorro de batería»: el fondo, solo con su dibujo (js/comun/partida/ahorro-juego.js)
  ppPintaFlotantes(c, k, t, PP_FONDO_AGUA.avanza(t), flota);
}
// el dibujo del mundo `k` a lienzo entero o, apaisado, compuesto con sus lados (js/comun/dibujo/fondo-apaisado.js): los pintados de
// `dibujo` (el fondo que se ve: el de siempre o el de su dificultad) si ya llegaron y, mientras, él mismo difuminado
function ppPintaDibujoFondo(c, im, k, dibujo) {
  const liso = PP_LISO && !PP_YOSHI.esPixel(k);   // un mundo píxel, sin suavizado
  if (PP_V.forma === 'apaisada') {
    const ancho = PP_FONDO_ENCUADRE.de(k, PP_FONDO_ANCHO.de(dibujo));
    PP_FONDO_APAISADO.pinta(c, { im, ancho, liso, ...PP_DISPOSICION.fondo(PP_V, im.width, im.height, ancho) });
    return;
  }
  c.imageSmoothingEnabled = liso; c.drawImage(im, 0, 0, PP_V.W, PP_V.H);
}
// dónde está la figura `k2` a la hora `t` y su tamaño (`o`: lo que la mueve el agua); también lo usa el toque de js/comun/dibujo/tablero-vida.js
function ppFlotantePos(k2, t, o) {
  const vel = 14 + (k2 * 7) % 17, alto = PP_V.H + 160, y = alto - 80 - ((t * vel + k2 * 211) % alto) + o.dy;
  const x = ((k2 * 131) % (PP_V.W - 40)) + 20 + Math.sin(t * 0.6 + k2 * 1.7) * 26 + o.dx;
  return { x, y, tam: 64 + (k2 % 3) * 22 };
}
// lo que flota por el fondo: unicornios, arcoíris, capibaras, animalitos y chuches (Yoshi) subiendo despacio y balanceándose,
// y burbujitas entre medias. Cada uno con su velocidad, tamaño y vaivén, que salen de t; el agua (`a`) les suma lo que las mueve el móvil.
function ppPintaFlotantes(c, k, t, a, flota = null) {
  const suyas = (flota ? flota.lista : PP_FLOTA_MUNDO[k] || PP_YOSHI.flotasDe(k)).filter(k2 => PP_IMG[k2]);   // las del mundo (js/comun/dibujo/sprites.js); si aún no hay, la mezcla
  const hay = suyas.length >= 3 ? suyas : PP_FLOTANTES.filter(k2 => PP_IMG[k2]);
  for (let k2 = 0, n = flota ? flota.n : 12; k2 < n; k2++) {
    const o = a.figuras[k2 % a.figuras.length], { x, y, tam } = ppFlotantePos(k2, t, o);   // pasadas las 12 del agua, comparten su vaivén
    if (!PP_TABLERO_VIDA.seVe(k2, t) || !PP_CAMINO_VIDA.seVe(k2, t)) continue;   // la que acabas de reventar tarda un poco en volver (tareas 724 y 718)
    if (hay.length) {
      const k3 = hay[k2 % hay.length], sp = PP_YOSHI.flotante(k3, PP_IMG);
      if (flota) c.imageSmoothingEnabled = PP_LISO && !PP_YOSHI.esPixel(k3);   // en la portada se mezclan las píxel con las lisas
      c.save(); c.globalAlpha = 0.85; c.translate(x, y); c.rotate(Math.sin(t * 0.9 + k2) * 0.18 + o.vx * 0.0015);   // se ladea un poco al deslizarse
      ppDibujaEn(c, sp, 0, 0, tam, true); c.restore();
    } else { c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, 8 + (k2 % 4) * 5, 0, Math.PI * 2); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.restore(); }
  }
  c.save(); c.globalAlpha = 0.55;
  for (let k2 = 0; k2 < 10; k2++) {
    const o = a.burbujitas[k2], y = (PP_V.H + 40 - ((t * (24 + k2 * 5) + k2 * 173) % (PP_V.H + 80))) + o.dy, x = ((k2 * 97 + Math.sin(t + k2) * 20) % PP_V.W) + o.dx;
    c.beginPath(); c.arc(x, y, 5 + (k2 % 4) * 3, 0, Math.PI * 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  }
  c.restore();
}
