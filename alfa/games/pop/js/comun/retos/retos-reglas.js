// Fans of Pop · LOS RETOS DEL MUNDO (dominio puro; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026). Cada mundo trae 3 retos
// (js/comun/retos/retos-datos.js); al cumplir los 3, su sello va al pasaporte. Aquí solo se cuenta: sin SAVE, reloj, azar ni DOM.
// Un reto es { tipo, n, ... } y su avance { v, act, ls }: `v` lo logrado (cuenta o récord), `act` la racha que va, `ls` los niveles ya contados.
// Los sucesos (los manda js/comun/retos/retos-juego.js): toque { pops, grietas, tunel } (los tipos especiales de lo reventado y lo resquebrajado;
// `tunel` = { fila, columna }, cuántos pops han cruzado el túnel de la región 3 por una fila o por una columna; `agujero`, cuántos han salido
// por el agujero gemelo de la región 4),
// combo3, pierde (un corazón perdido) y gana { dif, l, jefe, estrellas, sobra, ayudas, intento, tipos }.
'use strict';
const PP_RETOS_R = (() => {
  const f = Object.freeze;
  const cuenta = (p, k = 1) => f({ ...p, v: p.v + k });
  const nivelNuevo = (p, l) => (p.ls.includes(l) ? p : f({ ...p, v: p.v + 1, ls: f([...p.ls, l]) }));
  const marca = p => f({ ...p, v: 1 });
  const deTipo = (lista, esp) => lista.filter(t => esp.includes(t)).length;
  // los pops que han cruzado el túnel en un toque: los de su `via` ('fila' o 'columna') o, sin ella, todos
  const cruces = (t, via) => (!t ? 0 : via ? t[via] || 0 : (t.fila || 0) + (t.columna || 0));
  const normal = e => e.dif === 0;
  // lo que hace cada tipo de reto con cada suceso; si no le toca, devuelve el avance tal cual
  const TIPOS = f({
    estrellas: (p, e) => (e.k === 'gana' && normal(e) && !e.jefe && e.estrellas === 3 ? nivelNuevo(p, e.l) : p),
    seguidos: (p, e, r) => {
      if (e.k === 'pierde') return f({ ...p, act: 0 });
      if (e.k !== 'gana') return p;
      const act = p.act + 1;
      return f({ ...p, act, v: Math.min(r.n, Math.max(p.v, act)) });
    },
    sobra: (p, e, r) => (e.k === 'gana' && !e.jefe && e.sobra >= r.sobra ? marca(p) : p),
    sinAyudas: (p, e) => (e.k === 'gana' && !e.jefe && !e.ayudas ? cuenta(p) : p),
    combos: (p, e) => (e.k === 'combo3' ? cuenta(p) : p),
    pop: (p, e, r) => (e.k === 'toque' ? cuenta(p, deTipo(e.pops, r.esp)) : p),
    nata: (p, e) => (e.k === 'toque' ? cuenta(p, e.grietas.length) : p),
    tunel: (p, e, r) => (e.k === 'toque' && cruces(e.tunel, r.via) > 0 ? cuenta(p, cruces(e.tunel, r.via)) : p),
    agujero: (p, e) => (e.k === 'toque' && e.agujero > 0 ? cuenta(p, e.agujero) : p),
    distintos: (p, e, r) => (e.k === 'gana' && e.tipos.length >= r.n ? f({ ...p, v: r.n }) : p),
    dificiles: (p, e) => (e.k === 'gana' && e.dif === 1 ? nivelNuevo(p, e.l) : p),
    pesadilla: (p, e) => (e.k === 'gana' && e.dif === 2 ? nivelNuevo(p, e.l) : p),
    difNivel: (p, e, r) => (e.k === 'gana' && e.dif === 1 && e.l === r.l ? marca(p) : p),
    jefe3: (p, e) => (e.k === 'gana' && normal(e) && e.jefe && e.estrellas === 3 ? marca(p) : p),
    jefePrimera: (p, e) => (e.k === 'gana' && normal(e) && e.jefe && e.intento === 1 ? marca(p) : p),
  });
  const TIPOS_SI_NO = f(['sobra', 'difNivel', 'jefe3', 'jefePrimera']);
  // cuánto pide un reto: los de sí o no, 1
  const meta = r => (TIPOS_SI_NO.includes(r.tipo) ? 1 : r.n);
  const vacio = () => f({ v: 0, act: 0, ls: f([]) });
  const hecho = (r, p) => !!p && p.v >= meta(r);
  // ¿el reto existe y está bien escrito? (los datos se comprueban con esto en los tests)
  const valido = r => !!r && typeof TIPOS[r.tipo] === 'function' && (TIPOS_SI_NO.includes(r.tipo) || (Number.isInteger(r.n) && r.n > 0))
    && (r.via === undefined || r.via === 'fila' || r.via === 'columna');
  // un suceso sobre los 3 retos de un mundo: el avance nuevo y los índices de los que se acaban de cumplir
  function aplica(retos, avance, e) {
    const nuevo = [], cumplidos = [];
    retos.forEach((r, k) => {
      const antes = avance[k] || vacio();
      const p = hecho(r, antes) ? antes : TIPOS[r.tipo](antes, e, r);
      if (!hecho(r, antes) && hecho(r, p)) cumplidos.push(k);
      nuevo.push(p);
    });
    return f({ avance: f(nuevo), cumplidos: f(cumplidos) });
  }
  // el sello: los 3 retos cumplidos
  const sello = (retos, avance) => retos.length > 0 && retos.every((r, k) => hecho(r, avance[k]));
  // cuánto lleva un reto, para la barra: { v, meta } con v sin pasarse de la meta
  const barra = (r, p) => f({ v: Math.min(meta(r), p ? p.v : 0), meta: meta(r) });
  // los sellos de una región (sus mundos, por índice) y si está completa
  const pasaporte = (mundos, sellos) => f({ llevas: mundos.filter(m => sellos[m]).length, total: mundos.length, completo: mundos.length > 0 && mundos.every(m => sellos[m]) });
  return f({ TIPOS: f(Object.keys(TIPOS)), aplica, hecho, meta, sello, barra, valido, vacio, pasaporte });
})();
if (typeof module !== 'undefined') module.exports = PP_RETOS_R;
