// Fans of Pop · EL LETRERO KAWAII DE LOS COMBOS, LAS CUENTAS (dominio; tarea 396, boceto elegido por Pepins el 26-11-2026). Qué dibujo
// sale en cada paso (gomita, nube y pegatina por turnos), su color, su tamaño (crece hasta x8), cómo entra y se apaga, y DÓNDE sale: junto
// a la burbuja del toque que lo hace, sin salirse de la pantalla (en los niveles, chico y al lado del dedo: alLado). Funciones puras sobre lo que se les pasa: sin reloj, azar, SAVE ni
// dibujo. Lo dibuja js/comun/combos/combo-letrero.js.
'use strict';
const PP_COMBO_LETRERO = (() => {
  const ESTILOS = Object.freeze(['gomita', 'nube', 'pegatina']);
  const COLORES = Object.freeze(['#5be7ff', '#7fe0a8', '#ffd64a', '#ffab5e', '#ff7eb6', '#ff6ec7', '#ff5fa0']);   // x2 … x8 y más
  const ARCOIRIS = 5;   // desde este combo, la nube lleva arcoíris detrás
  const paso = n => Math.max(0, Math.floor(Number.isFinite(n) ? n : 2) - 2);
  const estilo = n => ESTILOS[paso(n) % ESTILOS.length];
  const color = n => COLORES[Math.min(COLORES.length - 1, paso(n))];
  const tamano = n => 0.95 + 0.07 * Math.min(6, paso(n));   // crece hasta x8
  // entra de golpe (pasa de largo un poco y vuelve) y crece con el combo
  function escala(n, t) {
    const e = t < 0.14 ? (t / 0.14) * 1.25 : t < 0.26 ? 1.25 - ((t - 0.14) / 0.12) * 0.33 : 0.92 + Math.min(0.08, (t - 0.26) * 0.4);
    return e * tamano(n);
  }
  const DURA = 1.1, APAGA = 0.3;   // lo que dura el letrero (js/comun/dibujo/efectos.js) y su apagado final
  const alfa = t => (t > DURA - APAGA ? Math.max(0, 1 - (t - (DURA - APAGA)) / APAGA) : 1);
  // EN FILA (Pepins, 26-11-2026, tarea 399: el combo saltaba de x3 a x5 o x8 porque los compañeros lo suben muy seguido y cada letrero
  // tapaba al anterior): ¿el letrero que lleva `t` s deja paso? Con otros esperando (`enCola`), al haberse visto un rato, más corto cuanto
  // más larga es la fila (para no ir muy por detrás del combo de verdad); si no, al acabar
  const VISTO = 0.4, VISTO_MIN = 0.15;
  const visto = enCola => Math.max(VISTO_MIN, VISTO - 0.08 * (enCola - 1));
  const cede = (t, enCola) => (enCola > 0 ? t >= visto(enCola) : t > DURA);
  // ¿el paso `n` sigue la fila (va después del último, `ultimo`) o es de otra cadena (el combo se rompió y empieza otra vez)?
  const sigue = (n, ultimo) => Number.isFinite(ultimo) && n > ultimo;
  // lo más arriba que puede ir el centro, desde la fila de arriba del tablero: más abajo cuanto más grande, para que la palabra COMBO
  // no tape los corazones de arriba
  const bajada = n => 30 + 7 * Math.min(6, paso(n));
  // el radio que se guarda contra los bordes: el del dibujo (y el arcoíris de la nube, que no crece); las partículas que vuelan sí pueden salir
  const radio = n => Math.max(112 * tamano(n), estilo(n) === 'nube' && n >= ARCOIRIS ? 162 : 0);
  // DÓNDE SALE (Pepins, 26-11-2026: «junto al toque»): encima de la burbuja tocada (cx, cy), sin salirse por los lados (ancho), sin subir
  // más de lo que deja `bajada` sobre la fila de arriba (arriba) ni bajar de `abajo` (para no tapar el equipo). Sin burbuja (cx o cy no
  // numéricos), centrado arriba, el sitio de siempre
  function sitio(cx, cy, n, { arriba, abajo = Infinity, ancho = 540 }) {
    const r = radio(n), alto = arriba + bajada(n);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return [ancho / 2, alto];
    return [Math.min(ancho - r, Math.max(r, cx)), Math.max(alto, Math.min(abajo, cy - 70))];
  }
  // AL LADO DEL DEDO (Pepins, 10-12-2026, tarea 800, opción C del boceto: el letrero tapaba el dedo): en los niveles sale a la mitad de
  // tamaño (CHICO), al lado de la burbuja tocada, hacia el centro de la pantalla, sube despacio como un globo (SUBE px por segundo) y se
  // tambalea (giro en radianes). No sale de la pantalla por los lados, ni sube más de lo que deja `bajada`, ni baja de `abajo`.
  // Devuelve [x, y, giro] del centro con `t` s puesto. Sin burbuja, centrado arriba
  const CHICO = 0.48, SUBE = 70, APARTE = 30, TAMBALEO = 0.12;
  const giro = t => Math.sin(t * 7) * TAMBALEO;
  function alLado(cx, cy, n, t, { arriba, abajo = Infinity, ancho = 540 }) {
    const r = radio(n) * CHICO, alto = arriba + bajada(n) * CHICO;
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return [ancho / 2, alto, giro(t)];
    const lado = cx > ancho / 2 ? -1 : 1;
    const x = Math.min(ancho - r, Math.max(r, cx + lado * (r + APARTE)));
    return [x, Math.max(alto, Math.min(abajo, cy - 20 - SUBE * t)), giro(t)];
  }
  return Object.freeze({ ESTILOS, ARCOIRIS, VISTO, VISTO_MIN, DURA, CHICO, TAMBALEO, estilo, color, escala, alfa, visto, cede, sigue, bajada, sitio, alLado });
})();
