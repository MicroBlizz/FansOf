// Fans of Pop · EL SELECTOR DE REGIONES (tarea #152, nodo A8; opción A del boceto aprobado por Pepins, 02-12-2026: pestañas de región
// arriba y, debajo, los 10 mundos de la región elegida; la pestaña 101 dice «Próximamente»). Dominio puro: recibe las regiones, el mundo en
// el que vas y una función con las estrellas de cada mundo; sin DOM, sin SAVE, sin reloj y sin azar. Lo pinta js/comun/pantallas/pantalla-regiones.js.
// · pestanas: las 10 regiones y la 101, cada una abierta (con datos) o cerrada (sin datos) y cuál está a la vista.
// · mundos: los 10 huecos de una región: jugable (ya llegaste), cerrado (aún no) o próximamente (la región no tiene datos).
// · regionInicial: la región que se ve al abrir (la del mundo en el que vas).
// · cartel: lo que dice el cartel de un mundo nuevo («Región 2 · mundo 3 de 10») y, en el primer mundo de una región, su truco.
// · deRegion: de la fila de bolitas de todos los mundos, las 10 de la región del mundo m.
'use strict';
const PP_SELECTOR = Object.freeze((() => {
  const POR = PP_MUNDOS_POR_REGION, PESTANA_PROXIMA = 101;   // js/comun/mundos/regiones/regiones.js
  const entero = n => Number.isInteger(n) && n >= 0;
  const conDatos = r => !!r && Array.isArray(r.mundos) && r.mundos.length > 0;
  // las 10 regiones y la 101. `vista`: el número de región (1-10) o 101 que se está viendo
  function pestanas(regiones, vista) {
    const lista = regiones.slice(0, POR).map(r => Object.freeze({ id: r.n, nombre: r.nombre, estado: conDatos(r) ? 'abierta' : 'cerrada', vista: r.n === vista }));
    lista.push(Object.freeze({ id: PESTANA_PROXIMA, nombre: null, estado: 'proxima', vista: vista === PESTANA_PROXIMA }));
    return Object.freeze(lista);
  }
  // los 10 mundos de la región n. `actual`: índice (0-9...) del mundo en el que vas; `estrellas(m)`: las estrellas ganadas en el mundo m.
  // Una región que no existe da una lista vacía (la 101 no tiene mundos que enseñar).
  function mundos(regiones, n, actual, estrellas) {
    const r = regiones[n - 1];
    if (!r) return Object.freeze([]);
    return Object.freeze(Array.from({ length: POR }, (_, i) => {
      const m = (n - 1) * POR + i, datos = conDatos(r) ? r.mundos[i] : null;
      const estado = !datos ? 'proximamente' : m <= actual ? 'jugable' : 'cerrado';
      return Object.freeze({ n: m + 1, m, nombre: datos ? datos.nombre : null, estado, jefazo: i === POR - 1, aqui: m === actual, estrellas: estado === 'jugable' ? estrellas(m) : 0 });
    }));
  }
  // la región que se ve al abrir: la de tu mundo, y si no tiene datos (nunca debería), la última que sí
  function regionInicial(regiones, actual) {
    const n = (entero(actual) ? Math.floor(actual / POR) : 0) + 1;
    if (conDatos(regiones[n - 1])) return n;
    const abiertas = regiones.filter(conDatos);
    return abiertas.length ? abiertas[abiertas.length - 1].n : 1;
  }
  // el cartel del mundo m: región, su nombre, el número dentro de ella y, si es el primero de una región con truco, su id
  function cartel(regiones, m) {
    if (!entero(m)) return null;
    const r = regiones[Math.floor(m / POR)];
    if (!conDatos(r)) return null;
    const i = m % POR;
    return Object.freeze({ region: r.n, nombre: r.nombre, indice: i + 1, de: POR, truco: i === 0 && r.truco ? r.truco : null });
  }
  const deRegion = (fila, m) => { const r = Math.floor(m / POR); return fila.slice(r * POR, (r + 1) * POR); };
  return { POR, PESTANA_PROXIMA, pestanas, mundos, regionInicial, cartel, deRegion };
})());
if (typeof module !== 'undefined') module.exports = PP_SELECTOR;
