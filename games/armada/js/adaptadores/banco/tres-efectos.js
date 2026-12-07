// Fans of Armada · adaptador · los EFECTOS del banco en Three.js: partículas (humo, estela, fogonazo, chispas, propulsión, explosión),
// proyectiles, haces de láser y trazadoras de la defensa puntual, leídos del estado de AR.efectos. Dos nubes de puntos: la que tapa (humo y estela) y la que brilla (lo
// demás, sumado). El tamaño va en píxeles de pantalla para que coincida con el de las lonchas.
'use strict';
AR.tresEfectos = (raiz, escena) => {
  const COL = AR.coloresBanco;
  const TOPE = AR.efectos.TOPE + 200;
  const SOMBREADO = {
    vertexShader: `attribute float tam; attribute vec4 rgba; uniform float escala; varying vec4 vRgba;
      void main() { vRgba = rgba; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = max(1.0, tam * escala); }`,
    fragmentShader: `varying vec4 vRgba;
      void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d); if (r > 0.25) discard; gl_FragColor = vec4(vRgba.rgb, vRgba.a * (1.0 - r * 2.0)); }`,
  };
  function nube(aditiva) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TOPE * 3), 3));
    g.setAttribute('rgba', new THREE.BufferAttribute(new Float32Array(TOPE * 4), 4));
    g.setAttribute('tam', new THREE.BufferAttribute(new Float32Array(TOPE), 1));
    const m = new THREE.ShaderMaterial({ ...SOMBREADO, uniforms: { escala: { value: 1 } }, transparent: true, depthWrite: false, blending: aditiva ? THREE.AdditiveBlending : THREE.NormalBlending });
    const puntos = new THREE.Points(g, m);
    puntos.frustumCulled = false;
    puntos.renderOrder = aditiva ? 3 : 2;
    raiz.add(puntos);
    return { puntos, n: 0 };
  }
  const tapa = nube(false);
  const brilla = nube(true);
  function pon(nb, pos, rgba, tam) {
    if (nb.n >= TOPE) return;
    const g = nb.puntos.geometry;
    g.attributes.position.array.set(pos, nb.n * 3);
    g.attributes.rgba.array.set(rgba, nb.n * 4);
    g.attributes.tam.array[nb.n] = tam;
    nb.n++;
  }
  function cierra(nb, escala) {
    const g = nb.puntos.geometry;
    for (const a of ['position', 'rgba', 'tam']) g.attributes[a].needsUpdate = true;
    g.setDrawRange(0, nb.n);
    nb.puntos.material.uniforms.escala.value = escala;
  }

  // los haces: cilindros finos estirados de la boca al blanco, de una reserva que crece si hace falta. Cuelgan de la escena (no de la
  // raíz espejada, con la que lookAt no se entiende): sus puntos pasan a Y hacia arriba a mano
  const HAZ_GEO = new THREE.CylinderGeometry(1, 1, 1, 6);
  HAZ_GEO.rotateX(Math.PI / 2);
  const hazMat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const haces = [];
  const fin = new THREE.Vector3();
  // estilo: { color, ancho }, uno por tipo de haz (COL.HAZ) y el de la trazadora de la defensa puntual
  const ESTILOS = Object.fromEntries(Object.entries(COL.HAZ).map(([k, v]) => [k, { color: new THREE.Color(...v.rgb), ancho: v.ancho }]));
  const TRAZADORA = { color: new THREE.Color(...COL.TRAZA), ancho: COL.HAZ.laser.ancho * 0.5 };
  function haz(i, desde, hasta, fuerza, estilo) {
    if (!haces[i]) { haces[i] = new THREE.Mesh(HAZ_GEO, hazMat.clone()); haces[i].renderOrder = 4; escena.add(haces[i]); }
    const m = haces[i];
    m.visible = true;
    m.position.set((desde[0] + hasta[0]) / 2, -(desde[1] + hasta[1]) / 2, (desde[2] + hasta[2]) / 2);
    m.lookAt(fin.set(hasta[0], -hasta[1], hasta[2]));
    const largo = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1], hasta[2] - desde[2]);
    const ancho = estilo.ancho * fuerza;
    m.scale.set(ancho, ancho, largo);
    m.material.color.copy(estilo.color);
    m.material.opacity = 0.35 + 0.65 * fuerza;
  }
  function pintaHaces(banco) {
    let i = 0;
    for (const h of banco.efectos.haces) {
      const desde = banco.bocaDeTorre(h.torre);
      const hasta = banco.finDeHaz(h);
      if (!desde || !hasta) continue;
      haz(i++, desde, hasta, h.vida / h.max, ESTILOS[h.tipo] || ESTILOS.laser);
    }
    for (const t of banco.efectos.trazas) haz(i++, t.desde, t.hasta, t.vida / t.max, TRAZADORA);   // la defensa puntual
    for (; i < haces.length; i++) haces[i].visible = false;
  }

  // escala: píxeles de pantalla por unidad de mundo
  function pinta(banco, escala) {
    tapa.n = 0;
    brilla.n = 0;
    for (const p of banco.efectos.particulas) pon(COL.EFECTOS[p.tipo].aditiva ? brilla : tapa, [p.x, p.y, p.z], COL.deParticula(p), p.tam);
    for (const q of banco.efectos.proyectiles) pon(brilla, q.pos, [...COL.PROYECTILES[q.tipo].rgb, 1], COL.PROYECTILES[q.tipo].tam);
    cierra(tapa, escala);
    cierra(brilla, escala);
    pintaHaces(banco);
  }
  return { pinta };
};
