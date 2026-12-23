// Fans of Armada · dominio · REGISTRO: resume los sucesos de un turno ya ejecutado en filas para pintar el registro de golpes. Puro: no
// toca las naves ni los sucesos. Agrupa los golpes ('impacto', 'haz' y 'apoyo') por quién, con qué torre, a quién y por qué sector, y
// suma lo que quitaron a cada capa; cada pareja de naves que choca, y los derribos de una torre contra un mismo proyectil de otra.
'use strict';
AR.registro = (() => {
const CAPAS_VACIAS = () => ({ escudo: 0, blindaje: 0, casco: 0 });
const suma = (a, b) => {
  for (const c of AR.CAPAS) a[c] += (b && b[c]) || 0;
};
return {
  // un golpe nuevo en el grupo (o el primero): fila { clase: 'golpe', t, de, a, arma, tipo, sector, golpes, quitado, emp, cae }
  // (el nombre del arma sale de la torre `torre` de la nave `de`; un 'apoyo' o una torre desconocida, null)
  _golpe(s, armas) {
    return { clase: 'golpe', t: s.t, de: s.de, a: s.a, arma: armas(s.de, s.torre), tipo: s.tipo, sector: s.sector, golpes: 0, quitado: CAPAS_VACIAS(), emp: false, cae: false };
  },
  // el nombre del arma de una torre de una nave, a partir de las fotos de las naves, o null
  _arma(naves, id, torre) {
    const n = naves.find(x => x.id === id);
    return (n && n.torres && n.torres[torre] && n.torres[torre].arma && n.torres[torre].arma.nombre) || null;
  },
  // un choque: fila { clase: 'choque', t, naves: [idA, idB], golpes, quitado: { [idNave]: { escudo, blindaje, casco } } (lo que el suceso
  // trae a cada nave, sumado), caen: [ids de las naves que cayeron en el choque] }
  _choque(s) {
    return { clase: 'choque', t: s.t, naves: [...s.naves], golpes: 0, quitado: {}, caen: [] };
  },
  _derribo(s, armas) {
    return { clase: 'derribo', t: s.t, de: s.de, por: s.por, arma: armas(s.de, s.torre), golpes: 0 };
  },
  // suma un suceso a su fila (la crea si no existe) y devuelve la fila
  _acumula(grupos, clave, crea, orden) {
    if (!grupos.has(clave)) {
      const fila = crea();
      grupos.set(clave, fila);
      orden.push(fila);
    }
    const fila = grupos.get(clave);
    fila.golpes += 1;
    return fila;
  },
  // una fila de golpe con un suceso más
  _sumaGolpe(fila, s) {
    suma(fila.quitado, s.quitado);
    if (s.emp > 0) fila.emp = true;
  },
  // una fila de choque con un suceso más
  _sumaChoque(fila, s) {
    for (const id of Object.keys(s.quitado || {})) {
      fila.quitado[id] = fila.quitado[id] || CAPAS_VACIAS();
      suma(fila.quitado[id], s.quitado[id]);
    }
  },
  // marca la caída de una nave en la última fila que la tocó (golpe o choque), que va justo antes en la lista de sucesos
  _cae(ultima, id) {
    const fila = ultima.get(id);
    if (!fila) return;
    if (fila.clase === 'choque') fila.caen.push(id);
    else fila.cae = true;
  },

  // sucesos = los de un turno (AR.Combate#ejecuta), naves = las fotos de las naves (un cuadro del turno), hasta = el tiempo hasta el que se
  // cuenta (los sucesos con t <= hasta). Devuelve las filas, por t del primer suceso y, a igualdad, en el orden en que aparecen
  de(sucesos, naves, hasta = Infinity) {
    const armas = (id, torre) => AR.registro._arma(naves, id, torre);
    const grupos = new Map();
    const orden = [];
    const ultima = new Map();   // id de nave -> la última fila que la golpeó o chocó con ella
    for (const s of sucesos.filter(x => x.t <= hasta)) AR.registro._suceso(s, { grupos, orden, ultima, armas });
    return orden.map((f, i) => ({ f, i })).sort((a, b) => a.f.t - b.f.t || a.i - b.i).map(x => x.f);
  },
  // aplica un suceso al registro: lo que no es golpe, choque, derribo ni caída no cuenta
  _suceso(s, ctx) {
    const { grupos, orden, ultima, armas } = ctx;
    const R = AR.registro;
    if (s.suceso === 'impacto' || s.suceso === 'haz' || s.suceso === 'apoyo') {
      const fila = R._acumula(grupos, ['g', s.de, s.torre, s.a, s.sector].join('|'), () => R._golpe(s, armas), orden);
      R._sumaGolpe(fila, s);
      ultima.set(s.a, fila);
    } else if (s.suceso === 'choque') {
      const fila = R._acumula(grupos, ['c', ...[...s.naves].sort()].join('|'), () => R._choque(s), orden);
      R._sumaChoque(fila, s);
      for (const id of s.naves) ultima.set(id, fila);
    } else if (s.suceso === 'derribado') {
      R._acumula(grupos, ['d', s.de, s.torre, s.por].join('|'), () => R._derribo(s, armas), orden);
    } else if (s.suceso === 'destruida') {
      R._cae(ultima, s.nave);
    }
  },
};
})();
