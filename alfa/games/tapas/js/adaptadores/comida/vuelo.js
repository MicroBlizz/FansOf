// Fans Of Tapas · adaptador · TAPAS EN EL AIRE: saltan desde abajo, giran y caen; al cortarlas salen dos trozos volando. Salen en bolsa
// barajada: hasta que no han salido todas no se repite ninguna.
'use strict';
FT.creaVuelo = (sc, ingredientes) => {
  const azar = () => Math.random() - 0.5;
  let enteras = [], trozos = [], bolsa = [];
  function tira(o) { sc.remove(o.m); for (const m of o.m.children) if (m.userData.propia) m.geometry.dispose(); }
  function cae(lista, dt) {
    for (const o of lista) {
      o.vy -= o.g * dt;
      o.m.position.x += o.vx * dt; o.m.position.y += o.vy * dt;
      o.m.rotation.x += o.w[0] * dt; o.m.rotation.y += o.w[1] * dt; o.m.rotation.z += o.w[2] * dt;
    }
    const quedan = lista.filter(o => o.m.position.y >= -6);
    lista.filter(o => o.m.position.y < -6).forEach(tira);
    return quedan;
  }
  return {
    get enteras() { return enteras; },
    lanza(alCentro) {
      if (!bolsa.length) bolsa = ingredientes.menu.map(t => [Math.random(), t]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
      const t = bolsa.pop(), m = ingredientes.monta(t), x = alCentro ? 0 : azar() * 8, g = 2 * (5.4 + Math.random() * 1.4);   // sube esa altura en un segundo
      m.position.set(x, -5.4, 2.3); m.rotation.set(azar() * 1.4, azar() * 1.2, Math.random() * 6); sc.add(m);
      enteras.push({ m, t, vx: alCentro ? 0 : -x * 0.12 + azar(), vy: g, g, w: [azar() * 2.6, azar() * 2, azar() * 4], r: t.r });
    },
    // la parte por la línea del dedo (dx, dy en la mesa)
    corta(o, dx, dy) {
      const n = new THREE.Vector3(-dy, dx, 0).normalize(), local = n.clone().applyQuaternion(o.m.quaternion.clone().invert());
      sc.remove(o.m); enteras.splice(enteras.indexOf(o), 1);
      ingredientes.parte(o.t, local, azar() * 0.12).forEach((m, l) => {
        const s = l ? -1 : 1;
        m.position.copy(o.m.position); m.quaternion.copy(o.m.quaternion); sc.add(m);
        trozos.push({ m, vx: o.vx + n.x * 2.4 * s, vy: Math.max(1, o.vy * 0.4) + n.y * 2.4 * s, g: 11, w: [2 * s + Math.random() * 2, 3 * s, 2.5 * s] });
      });
    },
    paso(dt) { enteras = cae(enteras, dt); trozos = cae(trozos, dt); },
    limpia() { enteras.concat(trozos).forEach(tira); enteras = []; trozos = []; },
  };
};
