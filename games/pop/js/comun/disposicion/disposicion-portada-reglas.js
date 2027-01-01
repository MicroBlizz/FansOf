// Fans of Pop · LA DISPOSICIÓN DE LA PORTADA (dominio puro, tarea 939): dónde van el logo y el pop-it de muestra en las dos formas. De pie,
// uno debajo del otro; apaisada (PC y tableta tumbada), el menú en columna a la izquierda, el logo con sus botones en medio y el pop-it a la
// derecha. Los botones son HTML (css/portada-apaisada.css). Se pide por PP_DISPOSICION (disposicion-reglas.js).
'use strict';
// `mira`: qué botones hay que medir para colocar el logo y el pop-it (el de más arriba de cada lista es su tope); los dos reciben ese tope
const PP_PORTADA_MEDIDAS = Object.freeze({
  LOGO: Object.freeze({ medio: 148, ancho: 350, y: 192, x: 270 }),   // el bloque del logo con su lema, como se dibuja de pie: medio alto, ancho y su centro
  POPIT: 260,   // medio alto de la bandeja del pop-it con su marco
  ESC: 0.8, PIE_LOGO: 345,
});

// Regla: dónde va el pop-it de la portada (su centro `cy` en el lienzo) y a qué escala. Va en `defecto` a la escala `base`
// si así no pisa la pastilla de debajo («Vas por el nivel X», que empieza en `tope`); si la pisaría (pantallas anchas, con el lienzo
// más bajo), encoge y se centra en el hueco entre el logo (`arriba`) y la pastilla (tarea #185). `medio`: su medio alto sin escalar.
function ppCajaPortada(base, defecto, medio, arriba, tope) {
  if (!(tope > arriba) || defecto + base * medio <= tope) return { cy: defecto, esc: base };
  const esc = Math.min(base, (tope - arriba) / (2 * medio));
  return { cy: tope - esc * medio, esc };
}

function ppPortadaVertical(W, H) {
  const M = PP_PORTADA_MEDIDAS, x = W / 2;
  return {
    mira: { logo: [], popit: ['record', 'seguir', 'jugar'] },
    logo: () => ({ x, y: M.LOGO.y, esc: 1 }),
    popit: tope => ({ x, ...ppCajaPortada(M.ESC, H * 0.46, M.POPIT, M.PIE_LOGO, tope - 8) }),
    css: null,
  };
}

function ppPortadaApaisada(W, H) {
  const M = PP_PORTADA_MEDIDAS, NAV = 112, AIRE = 12, ESC_MAX = 0.88;
  const margen = Math.round(10 + (W - 960) / 3), ancho = 2 * M.POPIT * ESC_MAX;
  const x = W - margen - ancho / 2, izq = margen + NAV + AIRE, der = x - ancho / 2 - AIRE, cx = (izq + der) / 2;
  // lo que cabe entre el borde de arriba y `tope`, centrado y sin pasar de `maximo`
  const centra = (tope, medio, maximo) => { const esc = Math.min(maximo, (tope - 2 * AIRE) / (2 * medio)); return { y: tope / 2, esc }; };
  return {
    mira: { logo: ['record', 'diario', 'seguir', 'jugar'], popit: ['redes'] },
    logo: tope => ({ x: cx, ...centra(tope || H, M.LOGO.medio, Math.min(1.15, (der - izq) / M.LOGO.ancho)) }),
    popit(tope) { const { y, esc } = centra(tope || H, M.POPIT, ESC_MAX); return { x, cy: y, esc }; },
    css: { '--pp-por-nav-x': margen + 'px', '--pp-por-nav-w': NAV + 'px', '--pp-por-izq': izq + 'px', '--pp-por-der': W - der + 'px', '--pp-por-popit': x + 'px' },
  };
}
