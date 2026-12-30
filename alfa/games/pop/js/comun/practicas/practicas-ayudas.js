// Fans of Pop · LAS PRÁCTICAS DE LAS AYUDAS (datos y reglas puras; tarea 1005): martillo, bomba, +3 toques, pista de Lola y deshacer. Son prácticas guiadas como las de
// practicas-datos.js, pero enseñan un BOTÓN: la ayuda va prestada, un paso puede pedir pulsar su botón y al acabarla por primera vez Lola regala una.
// Las abre js/comun/practicas/practica-juego.js. Sin reloj, azar, SAVE ni dibujo.
// · ayuda: su clave en PP_CFG.ayudas. desde: { mundo, l } el primer nivel del camino en que sale; tipos: 'normal' o 'nim' (los duelos); difs: las dificultades.
// · pasos: { casilla, frase } (la manita en una burbuja) o { boton, frase } (la manita en el botón: la clave de una ayuda, o 'listo' en un duelo).
// · tablero: como en practicas-datos.js; con nim: true es un duelo por filas contra un rival que no falla.
// Cuándo sale (toca): desde su nivel, una sola vez (hasta acabarla o saltarla) y solo una por nivel, para que a quien ya jugaba no le salgan las cinco seguidas.
'use strict';
const PP_PRACTICAS_AYUDAS = (() => {
  const f = Object.freeze;
  const LLENO = lado => f(Array(lado * lado).fill(1));
  const con = (lado, casillas) => f(Array.from({ length: lado * lado }, (_, i) => (casillas.includes(i) ? 1 : 0)));
  const toca = (casilla, frase) => f({ casilla, frase });
  const pulsa = (boton, frase) => f({ boton, frase });
  const desliza = (casillas, frase) => f({ desliza: f(casillas), frase });
  const JEFE_2 = f({ mundo: 1, l: 20 });   // en fácil solo los jefes son duelo, y el del Jardín es su tutorial: las ayudas del duelo, desde el del mundo 2
  const ayuda = (id, titulo, l, tablero, pasos, final, tramo = null) => {
    const nim = !!tablero.nim;
    return f({ id, ayuda: id, titulo, pagina: nim ? 'ayudasDuelo' : 'ayudas', marcas: f([]), desde: f({ mundo: 0, l }), tipos: f([nim ? 'nim' : 'normal']), difs: f(nim ? [0, 1, 2] : [0, 1]),
      ...(nim ? { desdeFacil: JEFE_2 } : {}),
      tablero: f({ esp: null, limite: 12, ...tablero }), pasos: f(pasos), final,
      // la misma, deslizando (sin ¡LISTO!), cuando su nivel se juega así (jefes y sus reglas: js/comun/nim/duelo-cruz.js)
      ...(tramo ? { tramo: f({ tablero: f({ esp: null, limite: 12, ...tablero, regla: 'tramo' }), pasos: f(tramo) }) } : {}) });
  };
  const lista = f([
    ayuda('martillo', 'Práctica: el martillo', 4, { lado: 3, mask: LLENO(3), need: con(3, [1, 3, 4, 5, 7, 8]) }, [
      toca(4, 'Toca la manita: caen las de al lado.'),
      pulsa('martillo', 'Queda una suelta. ¡Pulsa el martillo!'),
      toca(8, 'Ahora toca la burbuja. ¡El martillo no gasta toque!'),
    ], '¡Muy bien! Toma un martillo de regalo.'),
    ayuda('bomba', 'Práctica: la bomba', 6, { lado: 4, mask: LLENO(4), need: con(4, [0, 1, 2, 4, 5, 6, 8, 9, 10, 15]) }, [
      pulsa('bomba', '¡Cuántas juntas! Pulsa la bomba.'),
      toca(5, 'Toca el centro: hace pop en todo el cuadrado.'),
      toca(15, 'Y no ha gastado toque. Acaba con esta.'),
    ], '¡Muy bien! Toma una bomba de regalo.'),
    ayuda('toques3', 'Práctica: +3 toques', 7, { lado: 4, mask: LLENO(4), need: con(4, [0, 3, 15]), limite: 2 }, [
      toca(0, 'Tienes 2 toques y hay 3 burbujas. Toca esta.'),
      pulsa('toques3', 'Queda 1 toque y faltan 2. ¡Pulsa +3 toques!'),
      toca(3, '¡Tres toques más! Sigue con esta.'),
      toca(15, 'Y la última. ¡Te han sobrado toques!'),
    ], '¡Muy bien! Toma +3 toques de regalo.'),
    ayuda('pista', 'Práctica: la pista de Lola', 10, { lado: 3, mask: con(3, [0, 1, 3]), need: con(3, [0, 1, 3]), nim: true }, [
      pulsa('pista', 'Pierde quien toca la última. ¡Pulsa la pista!'),
      toca(0, 'Te marco la jugada buena: toca esta…'),
      toca(1, '…y esta, de la misma fila.'),
      pulsa('listo', 'Pulsa ¡LISTO!: al rival solo le queda la última.'),
    ], '¡Muy bien! Toma una pista de regalo.', [
      pulsa('pista', 'Pierde quien toca la última. ¡Pulsa la pista!'),
      desliza([0, 1], 'Te marco la jugada buena: ¡desliza por estas!'),
    ]),
    ayuda('deshacer', 'Práctica: deshacer', 10, { lado: 3, mask: con(3, [0, 1, 3, 4, 6]), need: con(3, [0, 1, 3, 4, 6]), nim: true }, [
      toca(0, 'Vamos a fallar adrede. Toca esta.'),
      pulsa('listo', 'Ahora pulsa ¡LISTO! y juega el rival.'),
      pulsa('deshacer', '¡Uy, así pierdes! Pulsa Deshacer en tu turno.'),
      toca(6, 'Has vuelto atrás. Esta es la jugada buena.'),
    ], '¡Muy bien! Toma un Deshacer de regalo.', [
      desliza([0, 1], 'Vamos a fallar adrede. Desliza por estas.'),
      pulsa('deshacer', '¡Uy, así pierdes! Pulsa Deshacer en tu turno.'),
      desliza([6], 'Has vuelto atrás. Esta es la jugada buena.'),
    ]),
  ]);
  const porId = id => lista.find(p => p.id === id) || null;
  // desde qué nivel sale en esa dificultad (0 fácil)
  const desdeDe = (p, dif) => (dif === 0 && p.desdeFacil ? p.desdeFacil : p.desde);
  const alcanza = (p, e) => { const d = desdeDe(p, e.dif); return e.mundo > d.mundo || (e.mundo === d.mundo && e.l >= d.l); };
  // ¿qué práctica sale al entrar en `e` (PP_PRACTICAS_R.entradaDe)? ctx: { consejos, hechas: { id: true }, vistas: { id: n }, clave (la del nivel), ultima (la del nivel de la
  // última que salió), pasado(desde) (¿ya ganaste su primer nivel?) }. Devuelve { p, saltar } o null; `saltar`: a quien ya jugaba, o desde la segunda vez
  function tocaEn(e, ctx) {
    if (!e || !ctx.consejos) return null;
    const p = lista.find(x => !ctx.hechas[x.id] && x.tipos.includes(e.tipo) && x.difs.includes(e.dif) && alcanza(x, e));
    if (!p || (ctx.ultima === ctx.clave && !ctx.vistas[p.id])) return null;
    return f({ p, saltar: (ctx.vistas[p.id] || 0) >= 1 || ctx.pasado(desdeDe(p, e.dif)) });
  }
  return f({ lista, porId, desdeDe, toca: tocaEn });
})();
