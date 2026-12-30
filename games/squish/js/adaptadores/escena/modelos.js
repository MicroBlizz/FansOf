// Fans of Squish · adaptador · MODELOS: trae y abre las mallas de modelos/<nombre>.bin (comprimidas con gzip). Dentro: 4 bytes con lo que ocupa
// la ficha, la ficha en JSON (j: articulaciones, x: piezas que cuelgan, cara, m: mallas con el [inicio, bytes] de cada lista) y las listas.
'use strict';
SQ.creaModelos = ruta => {
  const abiertos = {};
  async function trae(k) {
    if (typeof DecompressionStream === 'undefined') throw new Error('sin_gzip');
    const r = await fetch(ruta(k));
    if (!r.ok) throw new Error(`modelo ${k}: ${r.status}`);
    return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const lineal = v => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));   // de color de pantalla a color de luz
  function malla(datos, desde, m) {
    const lista = (campo, Tipo) => new Tipo(datos, desde + m[campo][0], m[campo][1] / Tipo.BYTES_PER_ELEMENT);
    const g = new THREE.BufferGeometry(), pon = (nombre, valores, n, normal) => g.setAttribute(nombre, new THREE.BufferAttribute(valores, n, normal));
    pon('position', Float32Array.from(lista('p', Int16Array), v => v / 4000), 3);
    pon('normal', lista('q', Int8Array), 3, true);
    pon('color', Float32Array.from(lista('c', Uint8Array), v => lineal(v / 255)), 3);
    if (m.si) { pon('skinIndex', lista('si', Uint8Array), 4); pon('skinWeight', lista('sw', Uint8Array), 4, true); }
    g.setIndex(new THREE.BufferAttribute(lista('i', Uint16Array), 1));
    return { geo: g, pulido: !!m.mat, cara: !!m.cara };
  }
  function abre(datos) {
    const largo = new DataView(datos).getUint32(0, true), ficha = JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 4, largo)));
    return { ...ficha, m: ficha.m.map(m => malla(datos, 4 + largo, m)) };
  }
  return {
    de: k => abiertos[k],
    async carga(k) { abiertos[k] = abiertos[k] || abre(await trae(k)); return abiertos[k]; },
  };
};
