// Fans of Pop · INFINITOS DE PROBADOR (dominio; tarea 118, ADR 380, decidido por Arkioner): quien canjea un código regalo con `infinitos_probador` (el que se da
// a quienes prueban la app antes de que salga) tiene corazones infinitos MIENTRAS EL CÓDIGO ESTÉ ENCENDIDO en el servidor. Como el móvil no siempre tiene red,
// el servidor se pregunta al arrancar y lo que contesta vale 48 horas sin conexión (SAVE.infinitasProbador = hasta cuándo, en ms). Van aparte de los infinitos
// comprados, que NO se gastan mientras los de probador valen: al empezar se guarda lo que les quedaba (SAVE.infinitasResto, en ms) y al acabar vuelven a contar.
// Funciones puras: sin SAVE, reloj, red ni dibujo (el ahora lo pasa quien llama). La parte con la partida: js/comun/tienda/probador-juego.js y monedero.js.
// Tests en tests/pop/comun/tienda/probador-reglas.test.mjs.
'use strict';
const PP_PROBADOR = Object.freeze((() => {
  const HORAS_SIN_RED = 48;
  const MS_SIN_RED = HORAS_SIN_RED * 3600000;
  const num = n => (Number.isFinite(n) && n > 0 ? n : 0);
  // ¿alguno de los códigos vivos da infinitos de probador? Si sí, hasta cuándo valen sin red; si no, 0
  function hasta(vivos, ahora) {
    const hay = Array.isArray(vivos) && vivos.some(v => !!v && !!v.premio && v.premio.infinitos_probador === true);
    return hay ? num(ahora) + MS_SIN_RED : 0;
  }
  const activo = (marca, ahora) => num(marca) > num(ahora);
  // estado: { infinitas (fin de los comprados, ms), resto (comprados guardados mientras vale el probador, ms), probador (la marca) } → lo que debe quedar
  // { infinitas, resto, cambia }. Al empezar el probador, lo que quedaba de lo comprado se guarda; al acabar, vuelve a contar desde que acabó el probador.
  function concilia(estado, ahora) {
    const e = estado || {}, t = num(ahora), inf = num(e.infinitas), resto = num(e.resto), marca = num(e.probador);
    if (activo(marca, t) && inf > t) return Object.freeze({ infinitas: 0, resto: resto + (inf - t), cambia: true });
    if (!activo(marca, t) && resto > 0) return Object.freeze({ infinitas: Math.max(marca || t, inf) + resto, resto: 0, cambia: true });
    return Object.freeze({ infinitas: inf, resto, cambia: false });
  }
  // suma `min` minutos de infinitos comprados: con el probador vale, se apuntan al resto (no corren); si no, desde ahora o desde donde acaben los que ya hay
  function suma(estado, min, ahora) {
    const c = concilia(estado, ahora), t = num(ahora), ms = num(min) * 60000;
    if (activo(estado && estado.probador, t)) return Object.freeze({ infinitas: c.infinitas, resto: c.resto + ms });
    return Object.freeze({ infinitas: Math.max(t, c.infinitas) + ms, resto: c.resto });
  }
  // los ms de infinitos comprados que corren ahora (con el probador valiendo, ninguno: están guardados)
  const queda = (estado, ahora) => Math.max(0, concilia(estado, ahora).infinitas - num(ahora));
  return { HORAS_SIN_RED, MS_SIN_RED, hasta, activo, concilia, suma, queda };
})());
if (typeof module !== 'undefined') module.exports = PP_PROBADOR;
