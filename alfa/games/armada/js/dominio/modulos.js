// Fans of Armada · dominio · MÓDULOS: monta en un casco los módulos de sus huecos y devuelve el casco con sus cifras ya cambiadas, más su
// `ritmo` (cadencia de las torres, recarga y espera del escudo, esquiva), que la nave usa al enfriar, al recargar y al recibir (ADR 342). Puro: no toca el
// casco que recibe.
'use strict';
AR.modulos = (() => {
  const MULTIPLICAN = ['blindaje', 'escudo', 'casco', 'velocidad', 'propulsion', 'cadencia', 'recargaEscudo'];
  const SUMAN = ['cargas', 'esperaEscudo', 'esquiva'];
  const numero = v => typeof v === 'number' && Number.isFinite(v);
  // un módulo del catálogo con cifras que valen: multiplicadores mayores que cero, cargas enteras, espera de cero o más y esquiva de 0 a 1
  function valido(m) {
    if (!m || typeof m !== 'object') return false;
    if (MULTIPLICAN.some(k => m[k] !== undefined && !(numero(m[k]) && m[k] > 0))) return false;
    if (m.cargas !== undefined && !(Number.isInteger(m.cargas) && m.cargas >= 0)) return false;
    if (m.esquiva !== undefined && !(numero(m.esquiva) && m.esquiva >= 0 && m.esquiva < 1)) return false;
    return m.esperaEscudo === undefined || (numero(m.esperaEscudo) && m.esperaEscudo >= 0);
  }
  // el efecto de una lista de módulos: los multiplicadores se multiplican y las sumas se suman
  function efecto(lista, catalogo) {
    const total = Object.fromEntries([...MULTIPLICAN.map(k => [k, 1]), ...SUMAN.map(k => [k, 0])]);
    for (const id of lista) {
      for (const k of MULTIPLICAN) total[k] *= catalogo[id][k] ?? 1;
      for (const k of SUMAN) total[k] += catalogo[id][k] ?? 0;
    }
    return total;
  }
  const escala = (motores, k) => Object.fromEntries(Object.entries(motores).map(([m, v]) => [m, v * k]));
  // def = un casco de ARMADA.cascos; lista = ids de ARMADA.modulos (como mucho def.huecos; un id puede repetirse); catalogo = ARMADA.modulos.
  // Resultado: el casco montado, o 'modulos-invalidos' / 'modulo-desconocido' / 'modulo-invalido' / 'sin-antimisiles' (un módulo con cargas
  // en un casco sin defensa puntual)
  function monta(def, lista, catalogo) {
    if (!Array.isArray(lista) || lista.length > (def.huecos ?? 0)) return AR.error('modulos-invalidos', { huecos: def.huecos ?? 0 });
    const desconocido = lista.find(id => typeof id !== 'string' || !catalogo || !Object.hasOwn(catalogo, id));
    if (desconocido !== undefined) return AR.error('modulo-desconocido', { modulo: desconocido });
    const malo = lista.find(id => !valido(catalogo[id]));
    if (malo !== undefined) return AR.error('modulo-invalido', { modulo: malo });
    const e = efecto(lista, catalogo);
    if (e.cargas > 0 && !def.antimisiles) return AR.error('sin-antimisiles');
    if (e.esquiva >= 1) return AR.error('modulo-invalido', { modulo: lista.find(id => catalogo[id].esquiva) });
    return AR.ok({
      ...def, modulos: [...lista],
      blindaje: def.blindaje * e.blindaje, escudo: def.escudo * e.escudo, casco: def.casco * e.casco, velocidad: def.velocidad * e.velocidad,
      propulsion: def.propulsion && escala(def.propulsion, e.propulsion),   // sin motores, que lo diga AR.maniobra al crear la nave
      ...(def.antimisiles && { antimisiles: { ...def.antimisiles, cargas: def.antimisiles.cargas + e.cargas } }),
      ritmo: { cadencia: e.cadencia, recargaEscudo: e.recargaEscudo, esperaEscudo: e.esperaEscudo, esquiva: e.esquiva },
    });
  }
  return { monta, valido };
})();
