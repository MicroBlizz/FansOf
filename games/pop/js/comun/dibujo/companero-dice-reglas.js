// Fans of Pop · QUÉ DICE EL COMPAÑERO QUE SE ASOMA (dominio puro; tarea 764, Pepins 13-12-2026: «más frases divertidas, pistas,
// consejos y estadísticas»). Mezcla cuatro montones por turnos: la pista de este mundo (dónde hay un compañero que te falta), una frase
// graciosa, un consejo del juego (los mismos de Lola, ya traducidos) y una cifra tuya (estrellas, compañeros, días seguidos). Devuelve
// { t, v }: la frase en español y sus números, para tr(t, v). Sin SAVE, reloj, azar, DOM ni dibujo: el adaptador
// (js/comun/dibujo/tablero-vida.js) le pasa las pistas y las cifras.
'use strict';
const PP_COMP_DICE = (() => {
  const GRACIOSAS = Object.freeze([
    '¡Hoy estás que lo petas!', 'Me encanta el sonido del pop.', '¿Has visto mi otro calcetín?', 'Shh... estoy de incógnito.',
    'Tengo hambre de burbujas.', 'Respira hondo... ¡y pop!', 'Te estaba esperando.', '¡Eres mi persona favorita!',
    'Si fallas, no pasa nada. ¡Yo también!', 'Anoche soñé con burbujas gigantes.', '¿Una siesta? Luego, luego.', '¡Choca esos cinco!',
    '¡Ese combo mola!', '¡Vamos, que tú puedes!', '¡Pop, pop, pop!',
  ]);
  const CONSEJOS = Object.freeze([
    'Abajo tienes ayudas. ¡No gastan toques!', 'Hay más compañeros escondidos en burbujas arcoíris.', 'Gana sin fallar y empiezas con más toques.',
    'La hucha se llena al pasar niveles. ¡Rómpela!', 'Pasa niveles nuevos y sube escalones con premio.', '¡Ven cada día! El regalo del día 7 es el mejor.',
    'Antes de tocar, mira bien todo el tablero.',
  ]);
  // las cifras que se dicen y desde cuánto merece la pena decirlas (con 1 día seguido no hay nada que celebrar)
  const CIFRAS = Object.freeze([
    { k: 'estrellas', t: '¡Ya tienes {n} estrellas!', desde: 1 },
    { k: 'companeros', t: '¡Ya tienes {n} compañeros!', desde: 2 },
    { k: 'dias', t: '¡Llevas {n} días seguidos jugando!', desde: 2 },
  ]);
  const ORDEN = Object.freeze(['pista', 'graciosa', 'consejo', 'cifra']);
  const entero = n => (Number.isInteger(n) && n >= 0 ? n : 0);
  // las frases de cifras que tocan con tus números; las de 0 o casi nada no salen
  function cifras(c) {
    const x = c && typeof c === 'object' ? c : {};
    return CIFRAS.filter(f => entero(x[f.k]) >= f.desde).map(f => Object.freeze({ t: f.t, v: Object.freeze({ n: entero(x[f.k]) }) }));
  }
  const sinV = t => Object.freeze({ t, v: null });
  // la frase número `k` (0, 1, 2...): va por turnos por los montones que tienen algo y, dentro de cada uno, avanza una cada vuelta
  function elige(k, { pistas = [], cifras: c = null } = {}) {
    const montones = {
      pista: (Array.isArray(pistas) ? pistas : []).filter(p => typeof p === 'string' && p).map(sinV),
      graciosa: GRACIOSAS.map(sinV), consejo: CONSEJOS.map(sinV), cifra: cifras(c),
    };
    const llenos = ORDEN.filter(m => montones[m].length > 0);
    const n = entero(k), lista = montones[llenos[n % llenos.length]];
    return lista[Math.floor(n / llenos.length) % lista.length];
  }
  return { GRACIOSAS, CONSEJOS, CIFRAS, ORDEN, cifras, elige };
})();
