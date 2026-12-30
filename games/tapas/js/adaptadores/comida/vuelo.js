// Fans Of Tapas · adaptador · TAPAS EN EL AIRE: saltan desde abajo, giran y caen; al cortarlas salen dos trozos volando. Salen en bolsa
// barajada: hasta que no han salido todas no se repite ninguna.
'use strict';
FT.creaVuelo = (sc, ingredientes) => {
  const azar = () => Math.random() - 0.5;   // para lo que no hace falta que sea igual en todos (el corte)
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
  const pon = o => { enteras.push(o); sc.add(o.m); };
  return {
    get enteras() { return enteras; },
    tapas: ingredientes.menu.length,
    // con `reparto` (FT.repartoDe) sale lo mismo en todos los móviles; sin él, al azar
    // borde: a qué lado (-1 o 1) se aparta, para que no se cruce con las que van a compás
    lanza(alCentro, reparto = null, borde = 0) {
      if (!reparto && !bolsa.length) bolsa = ingredientes.menu.map(t => [Math.random(), t]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
      const dado = reparto ? reparto.dado : Math.random, suyo = () => dado() - 0.5;
      const t = !reparto ? bolsa.pop() : reparto.guindilla ? ingredientes.guindilla : ingredientes.menu[reparto.indice];
      const m = ingredientes.monta(t), x = alCentro ? 0 : borde ? borde * 3.7 : suyo() * 8, g = 2 * (5.4 + dado() * 1.4);   // sube esa altura en un segundo
      m.position.set(x, -5.4, 2.3); m.rotation.set(suyo() * 1.4, suyo() * 1.2, dado() * 6);
      pon({ m, t, vx: alCentro || borde ? 0 : -x * 0.12 + suyo(), vy: g, g, w: [suyo() * 2.6, suyo() * 2, suyo() * 4], r: t.r });
    },
    // la comida de una marca de cortar: llega a su sitio (x, alto) justo en su pulso, según el reloj de la canción
    lanzaMarca(bola, { indice, dado }, { x, alto }) {
      const t = ingredientes.menu[indice], m = ingredientes.monta(t), suyo = () => dado() - 0.5;
      m.position.set(x, -5.4, 2.3); m.rotation.set(suyo(), suyo(), dado() * 6);
      pon({ m, t, bola, x, alto, vx: 0, vy: 0, g: 2 * (alto + 5.4), w: [suyo() * 2.6, suyo() * 2, suyo() * 4], r: t.r });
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
    // desde(bola): segundos que han pasado de su pulso (negativo, los que faltan)
    paso(dt, desde = null) {
      if (desde) for (const o of enteras) if (o.bola) { const s = desde(o.bola); o.vy = -o.g * (s - dt); o.m.position.y = o.alto - (o.g * (s - dt) ** 2) / 2 + (o.g * dt * dt) / 2; }
      enteras = cae(enteras, dt); trozos = cae(trozos, dt);
    },
    limpia() { enteras.concat(trozos).forEach(tira); enteras = []; trozos = []; },
  };
};
