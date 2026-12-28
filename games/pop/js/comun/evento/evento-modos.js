// Fans of Pop · MUNDO DE NIEVE, los modos (tarea 1018): Normal, Difícil y Pesadilla sobre los mismos 12 niveles, y los tres regalos de Difícil y de Pesadilla.
// Dominio puro: sin reloj, azar, SAVE ni DOM. Las estrellas se guardan por clave: 1..12 (normal), 'd1'..'d12' (difícil) y 'p1'..'p12' (pesadilla).
// Los regalos cuentan niveles ganados de ese modo (con 4, 8 y 12); los recogidos se apuntan como 'modo:k'. `munecos`: Muñecos de Nieve repetidos;
// entre los seis suman 16 de los 18 que piden las 5 estrellas (Pepins, 27-12-2026: «casi 5 estrellas»).
'use strict';
const PP_EVENTO_MODOS = Object.freeze((() => {
  const NOMBRES = Object.freeze(['Normal', 'Difícil', 'Pesadilla']);
  const PREFIJO = Object.freeze(['', 'd', 'p']);
  const FASES_JEFE = 3;   // los tableros seguidos que aguanta el CEO Papá Noel
  const regalo = (niveles, premio) => Object.freeze({ niveles, premio: Object.freeze(premio) });
  const REGALOS = Object.freeze({
    1: Object.freeze([regalo(4, { monedas: 60, munecos: 2 }), regalo(8, { ayudas: Object.freeze({ martillo: 1, bomba: 1 }), munecos: 2 }), regalo(12, { cofre: 'pequeno', munecos: 3 })]),
    2: Object.freeze([regalo(4, { monedas: 120, munecos: 2 }), regalo(8, { ayudas: Object.freeze({ martillo: 2, toques3: 2 }), munecos: 3 }),
      regalo(12, { cofre: 'gordo', munecos: 4, exclusivo: Object.freeze({ tipo: 'avatar', id: 'ceonavidad' }) })])
  });
  const clave = (modo, l) => (modo ? PREFIJO[modo] + l : l);
  // las estrellas de un modo como { nivel: n }
  function estrellas(todas, modo) {
    const r = {};
    for (let l = 1; l <= 12; l++) { const n = (todas || {})[clave(modo, l)]; if (n) r[l] = n; }
    return r;
  }
  const ganados = (todas, modo) => Object.keys(estrellas(todas, modo)).length;
  // cada regalo del modo con su estado: 'cogido', 'listo' o 'cerrado'
  function regalos(todas, cogidos, modo) {
    const n = ganados(todas, modo);
    return (REGALOS[modo] || []).map((r, k) => Object.freeze({
      k, niveles: r.niveles, premio: r.premio, exclusivo: r.premio.exclusivo || null,
      estado: (cogidos || []).includes(modo + ':' + k) ? 'cogido' : n >= r.niveles ? 'listo' : 'cerrado'
    }));
  }
  // recoger el regalo k: { ok, premio, cogidos } o { ok: false, error: 'no_existe' | 'no_alcanzado' | 'ya_cogido' }
  function coge(todas, cogidos, modo, k) {
    const r = regalos(todas, cogidos, modo)[k];
    if (!r) return Object.freeze({ ok: false, error: 'no_existe' });
    if (r.estado !== 'listo') return Object.freeze({ ok: false, error: r.estado === 'cogido' ? 'ya_cogido' : 'no_alcanzado' });
    return Object.freeze({ ok: true, premio: r.premio, cogidos: Object.freeze([...(cogidos || []), modo + ':' + k]) });
  }
  // lo alcanzado y sin recoger de los dos modos (al cerrar el evento se entrega solo)
  function liquida(todas, cogidos) {
    let lista = [...(cogidos || [])];
    const premios = [];
    for (const modo of [1, 2]) {
      for (const r of regalos(todas, lista, modo)) if (r.estado === 'listo') { premios.push(r.premio); lista.push(modo + ':' + r.k); }
    }
    return Object.freeze({ premios: Object.freeze(premios), cogidos: Object.freeze(lista) });
  }
  return Object.freeze({ NOMBRES, FASES_JEFE, REGALOS, clave, estrellas, ganados, regalos, coge, liquida });
})());
