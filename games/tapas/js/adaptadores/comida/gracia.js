// Fans Of Tapas · adaptador · TOQUE DE GRACIA: al acabar la canción el boquerón se deja cortar a tu gusto. Con el primer tajo se queda tieso
// (ojos en X y lengua fuera) y se cambia por una copia quieta de su malla, que se parte como los adornos (trozos.js). Al final los trozos,
// tal como han quedado, se van al plato, con su guarnición según los jamones.
'use strict';
FT.creaGracia = ({ sc, mesh, M, cv }, pez, trozos, guarnicion, anatomico) => {
  const { cl, lerp, sm, PI } = FT, { defs, bodyM, jawM, piezas, pups, lids, lengua } = pez;
  const LENTO = 1.3, AL_PLATO = 0.7, TAMANO = 0.68;   // segundos a cámara lenta y volando al plato; a cuánto se quedan los trozos en él
  const negro = new THREE.MeshBasicMaterial({ color: '#16181c' });
  const piel = bodyM.material.clone(); piel.vertexColors = false; piel.side = THREE.FrontSide;
  // la carne de un boquerón limpio: blanca, con sus vetas y la espina en medio
  const carne = anatomico ? FT.creaAnatomia({ M, cv }) : M('#fff', 0.6, 0, { map: cv(256, 256, (g, w) => {
    g.fillStyle = '#fbd9cc'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#ef9c88'; g.lineWidth = 7;   // las vetas en V de la carne
    for (let x = -60; x < w; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 52, w / 2); g.lineTo(x, w); g.stroke(); }
    g.fillStyle = '#b8352a'; g.fillRect(0, w / 2 - 5, w, 10);
    g.fillStyle = '#fff6ee'; for (let x = 6; x < w; x += 16) g.fillRect(x, w / 2 - 3, 8, 6);   // la espina
  }) });
  carne.emissive.set(anatomico ? '#4a3a34' : '#6a4a40'); carne.emissiveMap = carne.map;   // la cara volcada recibe poca luz: que no se vea gris
  const perfil = [[0, 0], [1.75, 0], [2.15, 0.12], [2.75, 0.3], [2.8, 0.36], [2.7, 0.36], [2.1, 0.19], [1.7, 0.09], [0, 0.09]].map(p => new THREE.Vector2(...p));
  const plato = new THREE.Group(), loza = mesh(new THREE.LatheGeometry(perfil, 64), M('#fdfbf4', 0.18, 0, { side: 2 }), plato), filo = mesh(new THREE.TorusGeometry(2.45, 0.045, 8, 72), M('#1f6fb0', 0.25), plato, 0);
  loza.rotation.x = PI / 2; filo.position.z = 0.27; plato.visible = false; sc.add(plato);
  const equis = pups.map(([pupila]) => {
    const x = new THREE.Group();
    for (const a of [PI / 4, -PI / 4]) mesh(new THREE.BoxGeometry(0.29, 0.06, 0.05), negro, x, 0).rotation.z = a;
    x.position.z = 0.125; x.visible = false; pupila.parent.add(x);
    return x;
  });
  const delPez = [...defs.map(([g]) => sc.children.find(m => m.geometry === g)), ...piezas, lengua], foco = new THREE.Vector3();
  let escondidos = [], tieso = false, lento = 0, zoom = 0, vuelo = null, mohosos = [];

  function ojosEnX(si) { equis.forEach((x, i) => { x.visible = si; pups[i][0].visible = !si; lids[i].forEach(q => { q.visible = !si; }); }); }
  function copiaMalla(m) {
    const cuerpo = m === bodyM || m === jawM, q = new THREE.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld), cuerpo ? piel : m.material);
    if (cuerpo) { q.interior = carne; q.userData.mandibula = m === jawM; }
    q.castShadow = q.receiveShadow = true;
    return q;
  }
  // la malla del pez tal como está ahora, quieta
  function copia() {
    const G = new THREE.Group(), baja = m => { if (!m.visible) return; if (m.isMesh) G.add(copiaMalla(m)); m.children.forEach(baja); };
    for (const o of delPez) { o.updateMatrixWorld(true); baja(o); }
    return G;
  }
  function primerTajo(linea) {
    ojosEnX(true);
    const G = copia(), p = trozos.toca(trozos.mide(G), linea), partido = !!p && trozos.parte(G, p, linea, null, 0);
    trozos.suelta(G);
    if (!partido) { ojosEnX(false); return 0; }
    escondidos = delPez.filter(o => o.visible); escondidos.forEach(o => { o.visible = false; });
    tieso = true; foco.copy(p);
    return 1;
  }
  // el del plato podrido: cada pintura, en verde (una copia, que las del pez son de todos)
  function enmohece(ejes) {
    const verdes = new Map(), verde = m => {
      if (!verdes.has(m)) { const q = m.clone(); q.color.multiply(new THREE.Color('#8fae3e')); verdes.set(m, q); }
      return verdes.get(m);
    };
    for (const e of ejes) e.traverse(m => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(verde) : verde(m.material); });
    mohosos = [...verdes.values()];
  }
  // anatómico: bien colocado se inclina para que se le vea el corte (la cabeza, el de detrás; los demás, el de delante), sin clavarse en el plato
  const caja = new THREE.Box3(), HUNDE = 0.5;
  function ensenaElCorte(e, giro) {
    caja.setFromObject(e);
    const largo = ((caja.max.x - caja.min.x) / 2) * TAMANO, primero = !trozos.ejes.some(o => o.position.x < e.position.x);
    giro.y += (primero ? -1 : 1) * Math.min(1, Math.asin(Math.min(1, HUNDE / largo)) * 1.25);
  }
  // adónde va cada trozo: con 3 jamones, bien colocado, tal como lo has cortado; si no, de cualquier manera
  function sitio(e, medio, bien) {
    const a = e.position.clone().sub(medio).multiplyScalar(TAMANO), giro = e.rotation.clone(), al = n => (Math.random() - 0.5) * n;
    if (!bien) { a.multiplyScalar(0.8); a.x += al(0.7); a.y += al(1.3); giro.set(al(1), al(1.2), giro.z + al(2.4)); }
    if (bien && anatomico) { ensenaElCorte(e, giro); a.x *= 1.12; }
    const r = Math.hypot(a.x, a.y);
    if (r > 1.7) a.multiplyScalar(1.7 / r);
    return { eje: e, de: e.position.clone(), a: a.setZ(bien ? (anatomico ? 0.8 : 0.45) : 0.55 + Math.random() * 0.25), giraDe: e.rotation.clone(), giro };
  }
  function vuelaAlPlato(dt) {
    vuelo.t += dt;
    const k = sm(cl(vuelo.t / AL_PLATO)), alto = Math.sin(k * PI) * 1.6;
    plato.scale.setScalar(Math.max(0.001, FT.atras(cl(vuelo.t / 0.35))));
    guarnicion.paso(vuelo.t);
    for (const { eje, de, a, giraDe, giro } of vuelo.trozos) { eje.rotation.set(lerp(giraDe.x, giro.x, k), lerp(giraDe.y, giro.y, k), lerp(giraDe.z, giro.z, k)); eje.position.lerpVectors(de, a, k); eje.position.z += alto; eje.scale.setScalar(lerp(1, TAMANO, k)); }
  }
  return {
    foco,
    get tieso() { return tieso; },
    get zoom() { return zoom; },
    get cuantos() { return trozos.ejes.length; },
    // P, compas y t: cómo está el pez ahora. Devuelve cuántas cosas ha partido la línea del dedo
    corta(P, compas, t, mueve, ...dedo) {
      const final = dedo[dedo.length - 1], linea = final && final.recto !== undefined ? trozos.golpe(final.recto) : trozos.linea(...dedo);
      if (tieso) return trozos.corta(linea).length;
      bodyM.geometry.computeBoundingBox();   // la malla cambia en cada imagen y three guarda la caja de la primera vez
      if (!trozos.toca(trozos.mide(bodyM), linea)) return 0;
      mueve.paso(0, { ...P, mouth: 0.75, beat: 0, tong: 1, smile: 0, arch: 0.1 }, compas, t);
      return primerTajo(linea);
    },
    // el primer tajo de una partida bordada: cámara lenta y de cerca
    lentamente() { lento = LENTO; },
    get servido() { return vuelo ? vuelo.t : 0; },   // segundos desde que se sirvió
    alPlato(premio) {
      const ejes = trozos.ejes, medio = ejes.reduce((s, e) => s.add(e.position), new THREE.Vector3()).multiplyScalar(1 / ejes.length);
      vuelo = { t: 0, trozos: ejes.map(e => sitio(e, medio, premio === 3)) };
      if (premio === 1) enmohece(ejes);
      guarnicion.pon(plato, premio); plato.visible = true;
    },
    paso(dt) {
      lento = Math.max(0, lento - dt);
      zoom += ((lento > 0 ? 0.5 : 0) - zoom) * Math.min(1, dt * 7);
      if (vuelo) vuelaAlPlato(dt); else trozos.paso(lento > 0 ? dt * 0.16 : dt);
    },
    limpia() {
      if (!tieso) return;
      trozos.limpia(); ojosEnX(false); escondidos.forEach(o => { o.visible = true; });
      tieso = false; vuelo = null; lento = zoom = 0; plato.visible = false; guarnicion.quita(); mohosos.forEach(m => m.dispose()); mohosos = [];
    },
  };
};
