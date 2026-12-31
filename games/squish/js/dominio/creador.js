// Fans of Squish · dominio · CREADOR: puzles nuevos para el Reto sin fin. El azar llega de fuera (`azar()`, de 0 a 1): con la misma semilla
// sale el mismo puzle.
'use strict';
(() => {
  const PEGAZANA = ['bunny', 'conejoC', 'conejoQ'];
  const medidas = k => [Math.max(...SQ.ANIMALES[k].casillas.map(q => q[1])) + 1, Math.max(...SQ.ANIMALES[k].casillas.map(q => q[0])) + 1];
  // cuánto se pisan dos nubes de casillas
  const pisa = (suyas, puestas) => {
    let coste = 0;
    for (const [u, v] of suyas) for (const [s, q] of puestas) coste += Math.max(0, 1.04 - Math.abs(u - s)) * Math.max(0, 1.04 - Math.abs(v - q));
    return coste;
  };
  // un sitio en el suelo para `k`: de catorce al azar, el que menos pisa a los que ya hay
  function hueco(k, puestas, { y0, y1, z }, azar) {
    const [w, h] = medidas(k), oreja = [-0.35, SQ.ANIMALES[k].casillas[0][1]];
    let mejor = null, menos = 1e9;
    for (let i = 0; i < 14; i++) {
      const x = 3 - 3 * z + w / 2 + 0.06 + azar() * (6 * z - 0.12 - w), y = y0 + 0.3 + h / 2 + azar() * Math.max(0, y1 - y0 - 0.3 - h);
      const suyas = [...SQ.ANIMALES[k].casillas, oreja].map(([r, c]) => [y - h / 2 + r + 0.5, x - w / 2 + c + 0.5]), coste = pisa(suyas, puestas);
      if (coste < menos) { menos = coste; mejor = { x, y, suyas }; }
    }
    return { ...mejor, coste: menos };
  }
  // dónde esperan en el suelo, lo más separados que se pueda y sin pisar las casillas `ocupado` (donde duerme el topo)
  SQ.espera = (ks, { R, C }, azar, ocupado = []) => {
    const { z, OY, suelo } = SQ.encuadre({ R, C }), sitio = { y0: OY + R + 0.62, y1: suelo, z }, orden = [...ks].sort((a, b) => SQ.tamano(b) - SQ.tamano(a));
    let mejor = null, menos = 1e9;
    for (let t = 0; t < 500 && menos > 0.02; t++) {
      const sitios = {}, puestas = [...ocupado];
      let coste = 0;
      for (const k of orden) {
        const q = hueco(k, puestas, sitio, azar);
        coste += q.coste; sitios[k] = [+q.x.toFixed(2), +q.y.toFixed(2)]; puestas.push(...q.suyas);
      }
      if (coste < menos) { menos = coste; mejor = sitios; }
    }
    return mejor;
  };
  function barajadas(R, C, azar) {
    const cs = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cs.push([r, c]);
    for (let i = cs.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [cs[i], cs[j]] = [cs[j], cs[i]]; }
    return cs;
  }
  // un puzle con estas piezas, `libres` casillas de sobra y entre 1 y `maximo` maneras de tenerlos a todos contentos
  SQ.creaPuzle = ({ ks, R, C, libres, maximo, intentos }, azar) => {
    const zana = ks.some(k => PEGAZANA.includes(k)), tapas = R * C - ks.reduce((s, k) => s + SQ.tamano(k), 0) - (zana ? 1 : 0) - libres;
    if (tapas < 0) return null;
    let facil = null;
    const acaba = l => ({ ...l, ks: SQ.espera(ks, { R, C }, azar) });
    for (let t = 0; t < intentos; t++) {
      const cs = barajadas(R, C, azar), l = { R, C, tapa: cs.slice(0, tapas), zana: zana ? cs[tapas] : null, ks: Object.fromEntries(ks.map(k => [k, [3, 9]])) };
      const n = SQ.soluciones(l, maximo + 1).length;
      if (n >= 1 && n <= maximo) return acaba(l);
      if (n > maximo && !facil) facil = l;
    }
    return facil && acaba(facil);
  };
  // lo que pide cada ronda: más piezas, menos casillas libres y menos maneras de colocarlas
  function encargo(i, escalon, ks) {
    const n = ks.reduce((s, k) => s + SQ.tamano(k), 0) + 1, R = n > 15 ? 5 : 4, C = n > 11 ? 5 : 4;
    const ariscos = ks.some(k => ['beaver', 'coon', 'perro'].includes(SQ.especie(k)));   // con estos hace falta sitio de más
    const libres = Math.max(1, (escalon < 2 ? 4 : 3) - Math.floor(i / 9) + (ariscos ? 2 : 0));
    return { ks, R, C, libres: Math.min(libres, R * C - n), maximo: [14, 9, 6, 4][escalon], intentos: 60 };
  }
  // la ronda i (la primera es la 0); `antes` es el puzle que se acaba de jugar, para no repetir los mismos animales
  SQ.ronda = (i, antes, azar) => {
    const escalon = Math.min(3, Math.floor(i / 4)), grupos = SQ.GRUPOS[i >= 20 ? 2 + Math.floor(azar() * 2) : escalon];
    for (let t = 0; t < 12; t++) {
      const ks = grupos[Math.floor(azar() * grupos.length)];
      if (antes && String(Object.keys(antes.ks)) === String(ks) && t < 8) continue;
      const l = SQ.creaPuzle(encargo(i, escalon, ks), azar);
      if (l) return l;
    }
    return SQ.PUZLES[0];
  };
})();
