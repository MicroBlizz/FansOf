// Fans of Armada · dominio · VÓXELES: pasa las instancias del banco a una rejilla de celdas con color (una celda por paso) y saca la
// superficie visible. La rejilla es un Uint8Array con índice x + an*(y + fo*z); 0 es vacío e i+1 es paleta[i]. Funciones puras.
'use strict';
AR.voxeles = {
  voxeliza(instancias, paso) {
    const { min, max } = AR.formas.caja(instancias);
    const origen = min.map(n => Math.floor(n / paso) * paso);
    const [an, fo, al] = max.map((n, i) => Math.max(1, Math.ceil((n - origen[i]) / paso)));
    const paleta = [];
    const celdas = new Uint8Array(an * fo * al);
    for (let i = 0; i < celdas.length; i++) {
      const x = i % an;
      const y = Math.floor(i / an) % fo;
      const z = Math.floor(i / (an * fo));
      const c = AR.formas.colorEn(instancias, origen[0] + (x + 0.5) * paso, origen[1] + (y + 0.5) * paso, origen[2] + (z + 0.5) * paso);
      if (c === null) continue;
      if (!paleta.includes(c)) paleta.push(c);
      celdas[i] = paleta.indexOf(c) + 1;
    }
    return { paso, origen, an, fo, al, paleta, celdas };
  },
  // el índice de color de una celda, o 0 fuera de la rejilla
  en(vox, x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= vox.an || y >= vox.fo || z >= vox.al) return 0;
    return vox.celdas[x + vox.an * (y + vox.fo * z)];
  },
  _VECINAS: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
  // las celdas llenas con alguna vecina en cruz vacía; arriba = la de encima está vacía
  superficie(vox) {
    const r = [];
    for (let z = 0; z < vox.al; z++) {
      for (let y = 0; y < vox.fo; y++) {
        for (let x = 0; x < vox.an; x++) {
          const c = AR.voxeles.en(vox, x, y, z);
          if (c && AR.voxeles._VECINAS.some(v => !AR.voxeles.en(vox, x + v[0], y + v[1], z + v[2]))) {
            r.push({ x, y, z, color: vox.paleta[c - 1], arriba: !AR.voxeles.en(vox, x, y, z + 1) });
          }
        }
      }
    }
    return r;
  },
};
