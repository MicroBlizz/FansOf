// Fans of Pop · CARRERA DE GLOBOS (rivales de relleno; tarea 125): los empleados del CEO que corren contra ti sin servidor. Cada uno tiene un
// ritmo (pasos medios por cada nivel que cuenta el jugador) y a veces se para con una excusa. Dominio puro: el azar llega como azar() en [0,1).
// Garantías de cada vuelta: nunca se paran todos los que siguen en carrera y nunca pasan a ir todos por delante de ti. Depende de PP_CARRERA
// (carrera-reglas.js) y PP_CARRERA_DATOS (carrera-datos.js), que se cargan antes. Todo va congelado.
'use strict';
const PP_CARRERA_RIVALES = (() => {
  const f = Object.freeze;
  const RITMOS = f([1.5, 1.35, 1.25, 1.1, 1.0, 0.9, 0.8, 0.65, 0.5]);
  const PAUSA = 0.15;
  const R = PP_CARRERA, D = PP_CARRERA_DATOS;

  const mezcla = (lista, azar) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(azar() * (i + 1)));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const redondea = x => Math.round(x * 100) / 100;

  // 9 empleados distintos con un ritmo cada uno (los ritmos repartidos al azar, con hasta 0.1 de ruido)
  const elige = azar => {
    const ids = mezcla(D.EMPLEADOS.map(e => e.id), azar).slice(0, R.REGLAS.jugadores - 1);
    const ritmos = mezcla(RITMOS, azar);
    return f(ids.map((id, i) => f({ id, ritmo: redondea(ritmos[i] + (azar() * 2 - 1) * 0.1) })));
  };

  // lo que hace un rival en esta vuelta: se para con una excusa o avanza lo que dé su ritmo
  const decide = (r, azar) => (azar() < PAUSA
    ? { id: r.id, ritmo: r.ritmo, pasos: 0, excusa: Math.floor(azar() * D.EXCUSAS.length) }
    : { id: r.id, ritmo: r.ritmo, pasos: Math.floor(r.ritmo + azar()), excusa: null });

  // si todos se paran, el de mayor ritmo (salvo `excluido`) avanza 1 y pierde la excusa
  const refuerzo = (decs, excluido) => {
    if (!decs.every(d => d.pasos === 0)) return decs;
    const mejor = decs.filter(d => d.id !== excluido).reduce((m, d) => (d.ritmo > m.ritmo ? d : m), { id: null, ritmo: -1 });
    return decs.map(d => (d.id === mejor.id ? { ...d, pasos: 1, excusa: null } : d));
  };

  // si tras la vuelta todos irían delante de ti y antes no, el que menos puntos tiene se queda quieto (y otro cubre la pausa)
  const noTodosDelante = (e, decs) => {
    const paso = Object.fromEntries(decs.map(d => [d.id, d.pasos])), tu = e.puntos.tu;
    const despues = id => Math.min(R.REGLAS.meta, e.puntos[id] + (paso[id] || 0));
    if (e.ids.every(id => e.puntos[id] > tu) || !e.ids.every(id => despues(id) > tu)) return decs;
    const quieto = e.ids.reduce((m, id) => (e.puntos[id] < e.puntos[m] ? id : m));
    return refuerzo(decs.map(d => (d.id === quieto ? { ...d, pasos: 0, excusa: null } : d)), quieto);
  };

  // aplica los pasos con las reglas; si la carrera termina a mitad de vuelta, los que quedan no se mueven
  const aplica = (estado, decs) => decs.reduce((acc, d) => {
    const r = R.avanza(acc.estado, d.id, d.pasos);
    return r.ok
      ? { estado: r.estado, sucesos: [...acc.sucesos, f({ id: d.id, pasos: r.pasos, excusa: d.excusa, llego: r.llego })] }
      : { estado: acc.estado, sucesos: [...acc.sucesos, f({ id: d.id, pasos: 0, excusa: null, llego: false })] };
  }, { estado, sucesos: [] });

  // una vuelta: el jugador ha ganado un nivel que cuenta y cada rival en carrera juega la suya
  const vuelta = (estado, rivales, azar) => {
    if (R.terminada(estado)) return f({ ok: false, error: 'terminada' });
    const enCarrera = rivales.filter(r => estado.puntos[r.id] < R.REGLAS.meta);
    const decs = noTodosDelante(estado, refuerzo(enCarrera.map(r => decide(r, azar)), null));
    const r = aplica(estado, decs);
    return f({ ok: true, estado: r.estado, sucesos: f(r.sucesos) });
  };

  return f({ RITMOS, PAUSA, elige, vuelta });
})();
if (typeof module !== 'undefined') module.exports = PP_CARRERA_RIVALES;
