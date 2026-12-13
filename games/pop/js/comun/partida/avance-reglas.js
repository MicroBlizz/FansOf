// Fans of Pop · AVANCE POR DIFICULTAD (dominio, tarea 809 del tablero, ADR 402): hasta dónde ha llegado la jugadora en cada mundo y en
// cada dificultad (0 fácil, 1 difícil, 2 pesadilla), qué mundos tiene abiertos y qué dificultades puede elegir. El camino fácil del Jardín
// (`tramo` niveles) va primero; al acabarlo se eligen las tres. El número global `nivel` de las versiones anteriores se sigue moviendo con
// el fácil para que esas versiones entiendan la partida. Funciones puras: todo entra por parámetros (`cfg`, el estado `e`), sin SAVE, reloj,
// azar ni dibujo, y nunca se muta la entrada: se devuelven copias. La engancha avance-juego.js.
// cfg = { niveles: [niveles de cada mundo], tramo }; e = { nivel, fac: {m: n}, dif: {m: n}, pes: {m: n}, abierto, pendientes: [m] }.
'use strict';
const PP_AVANCE = (() => {
  const CAMPOS = ['fac', 'dif', 'pes'];               // el campo del estado de cada dificultad (0, 1, 2)
  const num = v => v || 0;
  const mayor = (a, b) => Math.max(num(a), num(b));
  const inicio = (cfg, m) => cfg.niveles.slice(0, m).reduce((a, b) => a + b, 0);
  const ultimo = cfg => Math.max(0, cfg.niveles.length - 1);
  const vaPor = (e, m, dif) => num((e[CAMPOS[dif]] || {})[m]);
  const abierto = e => num(e.abierto);
  const pendientes = e => e.pendientes || [];
  const tramoHecho = (e, cfg) => vaPor(e, 0, 0) >= cfg.tramo;

  // las dificultades que puede elegir en el mundo m: ninguna si no está abierto, solo la fácil hasta acabar el tramo del Jardín
  function dificultades(e, cfg, m) {
    if (m > abierto(e)) return [];
    return tramoHecho(e, cfg) ? [0, 1, 2] : [0];
  }
  function sePuedeJugar(e, cfg, m, dif, l) {
    if (!dificultades(e, cfg, m).includes(dif)) return false;
    return l >= 1 && l <= vaPor(e, m, dif) + 1 && l <= cfg.niveles[m];
  }

  // ¿es la primera vez de ese nivel? (amigos atrapados): solo el siguiente del fácil de su mundo; repetir o jugar difícil y pesadilla, no
  const primeraVez = (e, m, dif, l) => dif === 0 && l === vaPor(e, m, 0) + 1;

  // copia del estado con `n` niveles ganados en ese mundo y dificultad
  function conVaPor(e, m, dif, n) {
    const campo = CAMPOS[dif];
    return { ...e, [campo]: { ...(e[campo] || {}), [m]: n } };
  }
  // el global legado sube solo con el fácil, en el orden de siempre
  function conLegado(e, cfg, m, dif, l) {
    return dif === 0 && inicio(cfg, m) + l - 1 === e.nivel ? { ...e, nivel: e.nivel + 1 } : e;
  }
  // abre el mundo siguiente al ganar el jefe, si existe y no estaba abierto
  function abreSiguiente(e, cfg, m) {
    const sig = m + 1;
    if (sig >= cfg.niveles.length || sig <= abierto(e)) return { e, abre: null };
    return { e: { ...e, abierto: sig }, abre: sig };
  }
  const sinPendiente = (e, m) => ({ ...e, pendientes: pendientes(e).filter(p => p !== m) });

  function gana(e, cfg, m, dif, l) {
    if (!sePuedeJugar(e, cfg, m, dif, l)) return { e, nuevo: false, abre: null, saltado: false };
    const jefe = l === cfg.niveles[m];
    const saltado = jefe && dif === 0 && pendientes(e).includes(m);
    const nuevo = saltado || l === vaPor(e, m, dif) + 1;
    if (!nuevo) return { e: conLegado(e, cfg, m, dif, l), nuevo: false, abre: null, saltado: false };
    let sig = conLegado(conVaPor(e, m, dif, l), cfg, m, dif, l);
    if (saltado) sig = sinPendiente(sig, m);
    const { e: fin, abre } = jefe ? abreSiguiente(sig, cfg, m) : { e: sig, abre: null };
    return { e: fin, nuevo: true, abre, saltado };
  }

  // el jefe del mundo m saltado con perlas (solo en fácil, con todo el mundo ganado menos el jefe)
  function saltaJefe(e, cfg, m) {
    const jefe = cfg.niveles[m];
    if (!(jefe > 0) || vaPor(e, m, 0) !== jefe - 1) return { e, abre: null };
    const hay = m + 1 < cfg.niveles.length;
    let sig = { ...e, pendientes: [...new Set([...pendientes(e), m])] };
    if (hay) sig.abierto = mayor(e.abierto, m + 1);
    if (e.nivel === inicio(cfg, m) + jefe - 1) sig = { ...sig, nivel: inicio(cfg, m + 1) };
    return { e: sig, abre: hay ? m + 1 : null };
  }

  // ¿se puede ofrecer abrir el mundo m+1 con perlas? Estás en el jefe fácil de m (todo ganado menos él), hay mundo siguiente y aún está cerrado
  const ofrecible = (e, cfg, m) => cfg.niveles[m] > 0 && vaPor(e, m, 0) === cfg.niveles[m] - 1 && m + 1 < cfg.niveles.length && abierto(e) < m + 1;

  // el mundo donde cae el global legado `nivel` (el último si ya lo pasó todo)
  function mundoDeNivel(cfg, nivel) {
    const m = cfg.niveles.findIndex((_, i) => nivel < inicio(cfg, i + 1));
    return m < 0 ? ultimo(cfg) : m;
  }
  // el mundo siguiente a cada uno con alguna dificultad completa
  const completos = (e, cfg) => cfg.niveles.map((n, m) => m + 1)
    .filter((_, m) => CAMPOS.some((_c, d) => vaPor(e, m, d) >= cfg.niveles[m]));

  // pone al día un estado guardado: nunca baja nada y se puede repetir sin cambios
  function migra(e, cfg) {
    const fac = { ...(e.fac || {}) };
    cfg.niveles.forEach((n, m) => {
      const legado = Math.min(Math.max(num(e.nivel) - inicio(cfg, m), 0), n);
      if (legado > num(fac[m])) fac[m] = legado;
    });
    const sigPend = pendientes(e).map(m => m + 1);
    const cand = [abierto(e), mundoDeNivel(cfg, num(e.nivel)), ...completos({ ...e, fac }, cfg), ...sigPend];
    return { ...e, fac, abierto: Math.min(Math.max(...cand), ultimo(cfg)) };
  }

  const masLejos = (e, cfg) => {
    const mundo = abierto(e);
    return { mundo, nivel: Math.max(...CAMPOS.map((_, d) => vaPor(e, mundo, d))) };
  };
  const ganados = e => CAMPOS.reduce((a, c) => a + Object.values(e[c] || {}).reduce((s, n) => s + num(n), 0), 0);

  return Object.freeze({ inicio, vaPor, tramoHecho, abierto, dificultades, sePuedeJugar, primeraVez, gana, saltaJefe, ofrecible, migra, masLejos, ganados });
})();
