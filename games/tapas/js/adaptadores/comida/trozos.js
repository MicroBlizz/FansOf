// Fans Of Tapas · adaptador · TROZOS: partir de verdad algo que está en la mesa (un adorno o el boquerón) por donde pasa el dedo, y sus trozos
// otra vez, hasta `veces` cortes cada uno. Los trozos se separan, caen y se quedan quietos; a los `espera` segundos encogen y se van.
'use strict';
// `ensena`: cuántos radianes se vuelca cada mitad para que se le vea por dentro (0, se queda derecha)
FT.creaTrozos = ({ sc, camara, ingredientes }, { veces: VECES, espera: ESPERA, empuje, tope = Infinity, ensena = 0 }) => {
  const VUELCA = 0.22, ARRIBA = new THREE.Vector3(0, 0, 1), giro = new THREE.Quaternion();   // segundos que tarda en volcarse
  const SE_VA = 0.45, MIGA = 0.14, MUESTRAS = 7, FILO = 0.03;   // segundos encogiendo; el radio del que ya no se corta; puntos de la línea del dedo que se miran
  let trozos = [];
  const mide = o => { const b = new THREE.Box3().setFromObject(o); return { caja: b, centro: b.getCenter(new THREE.Vector3()), radio: Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 }; };
  function suelta(o) { sc.remove(o); o.traverse(m => m.geometry && m.geometry.dispose()); }
  // la forma de una malla ya puesta en su sitio del mundo
  function enElMundo(m) {
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld), lisa = g.index ? g.toNonIndexed() : g;
    if (!Array.isArray(m.material)) lisa.clearGroups();   // los trozos ya cortados llevan dos: piel e interior
    return lisa;
  }
  function parteMalla(m, n, d, grupos) {
    const g = enElMundo(m), [piel, dentro] = [].concat(m.material);
    const pon = (q, l, material) => { const x = new THREE.Mesh(q, material); x.userData.mandibula = m.userData.mandibula; x.castShadow = x.receiveShadow = true; grupos[l].add(x); };
    g.computeBoundingSphere();
    const { center: centro, radius: radio } = g.boundingSphere, lejos = Math.abs(centro.dot(n) - d) > radio;   // ni la roza: se queda entera
    const partes = !lejos && FT.partir(g, n, d, piel.side === THREE.DoubleSide);
    if (partes) { const interior = dentro || m.interior || (m.tapa ? ingredientes.interior(m.tapa) : piel); if (interior.anatomia) partes.forEach(q => interior.anatomia(q, m)); partes.forEach((q, l) => pon(q, l, [piel, interior])); return; }
    pon(g, centro.dot(n) >= d ? 0 : 1, m.material);
  }
  // Parte `o` por el plano de la línea del dedo (que pasa por p). Devuelve si de verdad ha quedado algo a los dos lados
  function parte(o, p, linea, dato, hechos) {
    const n = new THREE.Vector3(-linea.dy, linea.dx, 0).normalize(), d = n.dot(p), grupos = [new THREE.Group(), new THREE.Group()];
    o.updateMatrixWorld(true);
    let entero = o;
    if (o.userData.sueltas) { entero = o.userData.sueltas(); o.matrixWorld.decompose(entero.position, entero.quaternion, entero.scale); entero.updateMatrixWorld(true); }   // los adornos nuevos, pieza a pieza
    (function baja(m) { if (!m.visible) return; if (m.isMesh) parteMalla(m, n, d, grupos); m.children.forEach(baja); })(entero);
    if (grupos.some(g => !g.children.length)) { grupos.forEach(suelta); return false; }
    grupos.forEach((g, l) => {
      const s = l ? -1 : 1, eje = new THREE.Group(), { centro } = mide(g), fuerza = empuje * (hechos ? 0.6 : 1);
      eje.position.copy(centro); g.position.copy(centro).negate(); eje.add(g); sc.add(eje);
      trozos.push({ eje, ...vuelco(eje, n.clone().multiplyScalar(-s), centro.z), dato, hechos: hechos + 1, trazo: linea.trazo, vx: n.x * s * fuerza, vy: n.y * s * fuerza, vz: 1.7 * fuerza, w: s * (0.4 + Math.random() * 0.5) * fuerza, t: 0 });
    });
    return true;
  }
  // La cara del corte mira a la otra mitad (`cara`): se vuelca hasta enseñarla y sube lo que haga falta para no hundirse en la tabla
  function vuelco(eje, cara, z) {
    if (!ensena) return { suelo: z };
    const eje3 = cara.cross(ARRIBA).normalize(), antes = mide(eje).caja.min.z, derecho = eje.quaternion.clone();
    eje.quaternion.premultiply(giro.setFromAxisAngle(eje3, ensena));
    const hundido = antes - mide(eje).caja.min.z;
    eje.quaternion.copy(derecho);
    return { suelo: z + Math.max(0, hundido), vuelca: eje3, quedan: ensena };
  }
  // salta, cae a la mesa y se queda quieto
  function resbala(q, dt) {
    const p = q.eje.position, f = Math.exp(-dt * 2.2);
    q.vx *= f; q.vy *= f; q.vz -= 12 * dt;
    p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt;
    if (p.z < q.suelo) { p.z = q.suelo; q.vz = Math.abs(q.vz) * 0.3; q.w *= 0.5; }
    q.eje.quaternion.premultiply(giro.setFromAxisAngle(ARRIBA, q.w * dt));
    if (q.quedan > 0) {
      const a = Math.min(q.quedan, (ensena * dt) / VUELCA);
      q.eje.quaternion.premultiply(giro.setFromAxisAngle(q.vuelca, a));
      q.quedan -= a;
    }
  }
  function mueve(q, dt) {
    q.t += dt;
    if (q.t < 1.4) resbala(q, dt);
    if (q.t > ESPERA) q.eje.scale.setScalar(Math.max(0.001, 1 - (q.t - ESPERA) / SE_VA));
    if (q.t <= ESPERA + SE_VA) return true;
    suelta(q.eje);
    return false;
  }
  return {
    mide, parte, suelta,
    dura: ESPERA + SE_VA,
    get ejes() { return trozos.map(q => q.eje); },
    // La línea del dedo, de un punto a otro de la pantalla. `trazo` es esta pasada del dedo: lo que nace de un corte espera a la siguiente,
    // para que un solo gesto no lo haga migas
    linea(x0, y0, x1, y1, dx, dy, trazo) {
      const puntos = Array.from({ length: MUESTRAS }, (_, i) => { const k = i / (MUESTRAS - 1), p = camara.aMesa(FT.lerp(x0, x1, k), FT.lerp(y0, y1, k)); p.z = 0.3; return p; });
      return { puntos, dx, dy, trazo };
    },
    // el golpe de cuchillo: de arriba abajo por esa x, coja lo que coja
    golpe: recto => ({ recto, dx: 0, dy: 1 }),
    // el primer punto de la línea que cae encima de lo medido; undefined si no lo toca
    toca: ({ caja: { min, max }, centro }, linea) => (linea.recto !== undefined ? (linea.recto > min.x + FILO && linea.recto < max.x - FILO ? centro.clone().setX(linea.recto) : undefined) : linea.puntos.find(p => p.x > min.x && p.x < max.x && p.y > min.y - 0.1 && p.y < max.y + 0.1)),
    // corta los trozos que pille; devuelve los `dato` de los cortados
    corta(linea) {
      const cortados = [];
      for (const q of trozos.slice()) {
        if ((q.trazo && q.trazo === linea.trazo) || q.hechos >= VECES || q.t > ESPERA || trozos.length >= tope) continue;
        const m = mide(q.eje), p = m.radio > MIGA && this.toca(m, linea);
        if (p && parte(q.eje, p, linea, q.dato, q.hechos)) { trozos.splice(trozos.indexOf(q), 1); suelta(q.eje); cortados.push(q.dato); }
      }
      return cortados;
    },
    paso(dt) { trozos = trozos.filter(q => mueve(q, dt)); },
    limpia() { trozos.forEach(q => suelta(q.eje)); trozos = []; },
  };
};
