// Fans of Squish · adaptador · huerto · ESPIRAL en 3D: los seis túneles del topo. Cada uno tiene sus colores y lo que cuelga de la pared; todo
// gira y viene hacia aquí, y los animales (aplicacion/espiral.js) se quedan en medio.
'use strict';
// c: colores de la pared; o: lo que cuelga; n: cuántos; k: tamaño; luz: la de la bombilla
SQ.TUNELES = SQ.congela([
  { c: ['#7d4a2e', '#b87848', '#e0a56c'], o: ['raiz', 'gusano', 'raiz', 'hueso', 'gusano'], n: 15, luz: '#ffd890' },
  { c: ['#e8364f', '#ffb52e', '#2fc4e0'], o: ['bombR', 'bombA', 'bombV', 'bombC'], n: 26, luz: '#fff2c0', disco: 1 },
  { c: ['#22708a', '#3fa6b8', '#ffd060'], o: ['moneda', 'gema', 'hueso', 'cofre', 'moneda', 'moneda'], n: 22, luz: '#fff0b0' },
  { c: ['#3f9a3a', '#7fd04c', '#ffd9a0'], o: ['zana'], n: 17, k: 2.3, luz: '#fff0c0' },
  { c: ['#140c18', '#251826', '#3a2638'], o: ['ojos'], n: 22, luz: '#ffb850', negro: 1 },
  { c: ['#50301f', '#74452b', '#9a6040'], o: ['barro', 'barro', 'gusano'], n: 16, k: 1.3, luz: '#ffd890', barro: 1 },
]);
SQ.creaEspiral3d = (sc, trasto) => {
  const { largo, boca } = SQ.TUBO, { malla, u } = SQ.creaTubo(), g = new THREE.Group();
  let v = null, cosas = [], cual = -1;
  g.add(malla); sc.add(g); g.visible = false;
  function viste(i) {
    cual = i; v = SQ.TUNELES[i];
    for (const q of cosas) g.remove(q.m);
    ['c0', 'c1', 'c2'].forEach((c, j) => u[c].value.set(v.c[j])); u.luz.value.set(v.luz);
    u.liso.value = v.negro || 0; u.disco.value = v.disco || 0;
    cosas = Array.from({ length: v.n }, (_, k) => {
      const m = trasto(v.o[k % v.o.length]);
      m.traverse(q => { q.castShadow = q.receiveShadow = false; });
      g.add(m);
      return { m, s: (k + 0.5) / v.n * largo, a: k * 2.399, k: (v.k || 1.75) * (0.85 + 0.3 * ((k * 7) % 5) / 5), g: k * 1.7 };
    });
  }
  function cuelga(q, t, av) {
    const s = ((q.s - av) % largo + largo) % largo, y = boca - s, r = SQ.radioTubo(s) * 0.86, h = Math.max(0, s - boca) / (largo - boca);
    q.m.visible = y < 9;
    q.m.position.set(Math.cos(q.a) * r + Math.sin(t * 1.3 + s * 0.11) * 1.5 * h * h, y, Math.sin(q.a) * r + Math.cos(t * 1.05 + s * 0.13) * 1.5 * h * h);
    q.m.scale.setScalar(Math.max(0.001, q.k * Math.min(1, 0.30 + SQ.radioTubo(s) / 3.25 * 0.7) * (s < boca ? 1 : 1 - h * 0.6)));
    q.m.rotation.y = v.negro ? -g.rotation.y : -q.a + q.g * 0.2 + Math.sin(t * 3 + q.g) * 0.25;   // los ojos siempre del derecho
  }
  return {
    // tun: el de la partida, o null. Devuelve la fuerza de la bombilla (en el oscuro, parpadea)
    pinta(tun) {
      const va = !!tun && !!tun.espiral && !!tun.fase;
      g.visible = malla.visible = va;
      if (!va) return 1;
      if (cual !== tun.variante) viste(tun.variante);
      const t = tun.reloj + 0.6, av = t * 15, luz = v.negro && Math.sin(t * 31) * Math.sin(t * 13 + 1) > 0.45 ? 0.35 : 1;
      u.t.value = t; u.av.value = av; u.brillo.value = luz * (v.negro ? 1.5 : 1);
      g.position.set(3, 0, 6.3); g.rotation.y = -t * 2.3;
      for (const q of cosas) cuelga(q, t, av);
      return luz;
    },
  };
};
