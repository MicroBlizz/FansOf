// Fans of Pop · LAS MANÍAS EN EL GENERADOR DE NIVELES (tarea 152, nodo A10b): qué manía, qué tablero y qué burbujas especiales lleva el duelo de cada
// jefe disfrazado (js/comun/mundos/regiones/jefes.js), y el segundo asalto del jefazo. Lo llama ppNivelNim (js/comun/mundos/niveles.js) al final.
// Pepins eligió el 04-12-2026 las manías SOBRE el duelo de hoy (deslizar en fila o columna los jefes, cualquiera de una línea el jefazo) y, en las
// regiones con `diagonal`, también en diagonal. El motor, js/comun/nim/duelo-manias.js; el juego, js/comun/nim/duelo-manias-juego.js.
'use strict';
const PP_DM_NIVEL = Object.freeze((() => {
  // burbujas como mucho por manía: las que llevan más estado tardan más en resolverse (medido en node, cruz con diagonal en 16: de 70 a 900 ms)
  const TOPE = Object.freeze({ candado: 14, dosfilas: 14, duras: 14, rebrote: 14 });
  const DURAS = 3;
  // las manías en las que importa quién abre (el tablero puede salir imposible): se busca otro, hasta INTENTOS veces
  const ASIMETRICAS = Object.freeze(['rebrote']), INTENTOS = 12;
  const tope = (mania, general) => Math.min(general, TOPE[mania] || general);
  const celdasDe = mask => { const out = []; for (let i = 0; i < mask.length; i++) if (mask[i]) out.push(i); return out; };
  function escoge(celdas, k, azar) {
    const a = celdas.slice(), out = [];
    while (out.length < k && a.length) out.push(a.splice(Math.min(a.length - 1, Math.floor(azar() * a.length)), 1)[0]);
    return out.sort((x, y) => x - y);
  }
  // lo que la manía añade al tablero: las duras o la dorada, elegidas con el azar del nivel
  function especiales(mania, mask, azar) {
    if (mania === 'duras') return { duras: escoge(celdasDe(mask), DURAS, azar) };
    if (mania === 'dorada') return { dorada: escoge(celdasDe(mask), 1, azar)[0] };
    return {};
  }
  // las manías de un jefe: la suya, una por asalto (el jefazo) o ninguna
  const maniasDe = j => (j ? (j.manias || (j.mania ? [j.mania] : [])) : []);
  return { tope, especiales, maniasDe, DURAS, ASIMETRICAS, INTENTOS };
})());
// el tablero de un asalto: forma, burbujas y manía, con el tope de burbujas de su manía. «Dos filas» se juega tocando y con ¡LISTO! ('cruz'):
// deslizando, cada gesto es una sola línea
function ppDmAsalto(m, mania, diagonal, regla, az) {
  for (let intento = 1; ; intento++) {
    const a = ppDmTablero(m, mania, diagonal, regla, az);
    if (!PP_DM_NIVEL.ASIMETRICAS.includes(mania) || intento >= PP_DM_NIVEL.INTENTOS || ppDmSeGana(a)) return a;
  }
}
// ¿lo puedes ganar? Abres tú si la posición es buena para quien abre; si no, abre el jefe (ppNimEmpieza): hace falta que para él sea mala.
// Con Rebrote no es lo mismo abrir tú que abrir él (solo brota tras TU turno), así que un tablero puede ser imposible.
function ppDmSeGana(a) {
  const m = PP_DUELO_MANIAS.crea({ regla: a.regla, n: a.lado, mask: Array.from(a.mask), diagonal: a.diagonal, mania: a.mania, duras: a.duras, dorada: a.dorada });
  const e = m.inicio(Array.from(a.need));
  return m.gana({ ...e, turno: 'yo' }) || !m.gana({ ...e, turno: 'rival' });
}
// un tablero cualquiera para esa manía (con el azar del nivel)
function ppDmTablero(m, mania, diagonal, regla, az) {
  const dibujo = ppDcForma(m, az, PP_DM_NIVEL.tope(mania, PP_CFG.dueloCruz.tope)), n = dibujo.length, mask = new Uint8Array(n * n);
  dibujo.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') mask[y * n + x] = 1; }));
  return { lado: n, mask, need: Array.from(mask), mania, diagonal, regla: mania === 'dosfilas' ? 'cruz' : regla, ...PP_DM_NIVEL.especiales(mania, mask, az) };
}
// el nivel `d` de un jefe con su manía (o tal cual si su jefe no tiene ni manía ni diagonal, o el duelo es el de siempre por filas)
function ppDmNivel(d, m, az) {
  if (!d.jefe || !d.nim || !d.nim.regla || d.nim.regla === 'filas') return d;
  const r = ppRegionDeMundo(m), diagonal = !!(r && r.region.diagonal), manias = PP_DM_NIVEL.maniasDe(PP_JEFES.de(d.nim.rival));
  if (!manias.length && !diagonal) return d;
  const [primero, segundo] = (manias.length ? manias : ['nada']).map(k => ppDmAsalto(m, k, diagonal, d.nim.regla, az));
  const { lado, mask, need, ...resto } = primero;
  return { ...d, lado, mask, need, nim: { ...d.nim, ...resto, asalto: 1, segundo: segundo || null } };
}
