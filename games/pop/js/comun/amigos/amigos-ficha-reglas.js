// Fans of Pop · FICHA DEL AMIGO, reglas (dominio puro; tarea 522, reporte 113): tus cifras para mandarlas al servidor (cifrasPropias), la ficha limpia que
// devuelve pop_amigo_ficha_ver (normaliza) y el trozo de barra que se pinta (porcentaje). Sin reloj, azar, SAVE, red ni dibujo: lo de la partida entra como argumento.
// Los fallos son resultados con nombre: ficha_mala (la respuesta no es una ficha).
'use strict';
const PP_AMIGO_FICHA = Object.freeze((() => {
  const TOPE = Object.freeze({ estrellas: 100000, dias: 99999, companeros: 1000 });
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const entero = (n, max) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(0, Math.trunc(n))) : 0);
  const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // tus estrellas son la suma de tu récord por nivel (SAVE.mejor) sin el difícil ni la pesadilla, igual que el ranking (js/comun/amigos/ranking.js);
  // los días seguidos, SAVE.diasSeguidos.total; los compañeros, los que tienes en la colección
  function cifrasPropias({ mejor, diasSeguidos, cole }) {
    let est = 0;
    for (const k of Object.keys(objeto(mejor))) if (k[0] !== 'd' && k[0] !== 'p') est += entero(mejor[k], TOPE.estrellas);
    return Object.freeze({
      estrellas: entero(est, TOPE.estrellas), dias: entero(objeto(diasSeguidos).total, TOPE.dias),
      companeros: entero(Object.keys(objeto(objeto(cole).tiene)).length, TOPE.companeros),
    });
  }
  const nombreDe = n => (typeof n === 'string' ? Array.from(n.trim()).slice(0, 14).join('') : '');
  function normaliza(r) {
    const x = objeto(r);
    if (x.ok !== true || typeof x.codigo !== 'string') return error('ficha_mala');
    const perfil = x.perfil && typeof x.perfil === 'object' && !Array.isArray(x.perfil) ? Object.freeze({ ...x.perfil }) : null;
    return ok({
      codigo: x.codigo, nombre: nombreDe(x.nombre), perfil, cifras: x.cifras === true, mundo: entero(x.mundo, 100), nivel: entero(x.nivel, 10000),
      estrellas: entero(x.estrellas, TOPE.estrellas), dias: entero(x.dias, TOPE.dias), companeros: entero(x.companeros, TOPE.companeros),
      puntos: entero(x.puntos, TOPE.estrellas),   // el global con pesos de su ranking (servidor/307-pop-ranking-por-dificultad.sql); con una base de antes, 0
    });
  }
  // el trozo (0 a 100) de una barra de «n de total»; sin total, vacía
  const porcentaje = (n, total) => (total > 0 ? Math.min(100, Math.max(0, Math.round((n / total) * 100))) : 0);
  return { TOPE, cifrasPropias, normaliza, porcentaje };
})());
if (typeof module !== 'undefined') module.exports = PP_AMIGO_FICHA;
