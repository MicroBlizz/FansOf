// Fans of Pop · LOLA SE VA SOLA, el reloj (tarea 813; reglas en lola-sola-reglas.js): el globo que no pide respuesta se queda su tiempo
// con una barrita rosa que se vacía y se va solo. Tocarlo lo quita antes, y el consejo de un nivel se va en cuanto el nivel se acaba.
// El tiempo solo corre mientras se ve: con una ventana encima (Lola espera escondida, css/lola.css) o con la app en segundo plano, se para.
'use strict';
const PP_LOLA_RELOJ = (() => {
  const PASO_MS = 100, SALIDA_MS = 250;
  let f = null, nivel = null, queda = 0, total = 0, id = 0, antes = 0;
  const caja = () => $pp('#pp-lola');
  const barra = () => $pp('#pp-lola-barra');
  const jugando = () => (PP_P && PP_P.T && !PP_P.T.hecho ? PP_P.T : null);   // el nivel que se está jugando, si hay uno
  const seVe = c => !c.hidden && !document.hidden && getComputedStyle(c).visibility === 'visible';
  function para() { clearInterval(id); id = 0; f = null; }
  // se va: baja con su animación y entra lo siguiente que tenga que decir Lola
  function vete() {
    const era = f, c = caja(); para();
    if (!era || PP_LOLA.actual !== era) return;
    c.classList.add('pp-lola-sale');
    setTimeout(() => { c.classList.remove('pp-lola-sale'); if (PP_LOLA.actual === era) ppLolaSiguiente(); }, SALIDA_MS);
  }
  function tic() {
    const ahora = performance.now(), paso = ahora - antes; antes = ahora;
    if (PP_LOLA.actual !== f) { para(); return; }
    nivel = nivel || jugando();   // el nivel puede empezar con el globo ya fuera (el de los corazones amarillos sale antes)
    if (PP_LOLA_SOLA.acabaConElNivel(f, nivel)) { vete(); return; }
    if (!seVe(caja())) return;
    queda -= paso;
    barra().firstElementChild.style.transform = `scaleX(${Math.max(0, queda / total)})`;
    if (queda <= 0) vete();
  }
  // frase: el globo que acaba de salir; null si no se va solo (para el reloj y esconde la barrita)
  function empieza(frase) {
    para();
    const b = barra(); b.hidden = !frase;
    if (!frase) return;
    f = frase; nivel = jugando(); total = queda = PP_LOLA_SOLA.ms($pp('#pp-lola-texto').textContent); antes = performance.now();
    b.firstElementChild.style.transform = 'scaleX(1)';
    id = setInterval(tic, PASO_MS);
  }
  // tocar el globo lo quita antes (solo los que se van solos)
  function toca() { if (f && PP_LOLA.actual === f) vete(); }
  return Object.freeze({ empieza, para, toca });
})();
