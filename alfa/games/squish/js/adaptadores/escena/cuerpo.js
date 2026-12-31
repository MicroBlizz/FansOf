// Fans of Squish · adaptador · CUERPO: un animal en 3D con una espalda de huesos de largo fijo: se dobla, pero nunca se estira. Aquí se monta
// y se mueve la espalda; cómo la siguen la cabeza, las patas y las orejas, en huesos.js.
'use strict';
SQ.Cuerpo = class {
  constructor(taller, modelo, w, h) {
    this.modelo = modelo; this.w = w; this.h = h; this.J = modelo.j; this.n = modelo.j.length - 1;
    this.g = new THREE.Group(); this.som = [];
    taller.sc.add(this.g);
    this.rx = modelo.j.map(j => [j[0] - w / 2, j[1] - h / 2]);            // las articulaciones, desde el centro
    this.pp = new Float64Array((this.n + 1) * 2); this.vv = new Float64Array((this.n + 1) * 2);   // dónde están y a qué velocidad van
    this.fc = [modelo.cara[0] - w / 2, modelo.cara[1] - h / 2]; this.inc = [0, 0];
    this.largos(modelo.j);
    const rest = this.esqueleto(modelo);
    this.r0 = rest[0];
    this.lienzo();
    this.mt = taller.pinturas();
    for (const m of modelo.m) this.viste(m, modelo.cara);
    SQ.preparaTapaojos(this, modelo, rest);
  }
  largos(J) {
    const lado = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.L = J.slice(1).map((b, i) => lado(J[i], b));
    this.L2 = J.slice(2).map((b, i) => lado(J[i], b));
    this.ang0 = J.slice(1).map((b, i) => Math.atan2(b[1] - J[i][1], b[0] - J[i][0]));
  }
  // un hueso por tramo de espalda y otro por cada pieza que cuelga (cabeza, orejas, brazos...). Devuelve dónde está cada uno en reposo
  esqueleto(modelo) {
    const nuevo = (x, y, z, padre) => { const b = new THREE.Bone(); b.position.set(x, y, z); padre.add(b); this.hu.push(b); return b; };
    this.hu = [];
    this.med = this.L.map((_, i) => [(this.J[i][0] + this.J[i + 1][0]) / 2, 0, (this.J[i][1] + this.J[i + 1][1]) / 2]);
    for (const [x, , z] of this.med) nuevo(x, 0, z, this.g);
    const rest = this.med.map(m => [...m]);
    this.ex = modelo.x.map(([p, x, y, z, t]) => {
      const r = rest[p], b = nuevo(x - r[0], y - r[1], z - r[2], this.hu[p]);
      rest.push([x, y, z]);
      return { b, t, a: 0, v: 0, c: 0, vc: 0, wx: 0, wz: 0, px: null, pz: null };
    });
    this.sk = new THREE.Skeleton(this.hu, rest.map(r => new THREE.Matrix4().makeTranslation(-r[0], -r[1], -r[2])));
    return rest;
  }
  // la cara se pinta en un lienzo y se pega sobre la cabeza
  lienzo() {
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 384;
    this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4;
  }
  malla(geo, material, sombra) {
    const s = new THREE.SkinnedMesh(geo, material);
    s.frustumCulled = false; s.bind(this.sk, new THREE.Matrix4()); s.castShadow = s.receiveShadow = sombra;
    if (sombra) this.som.push(s);
    this.g.add(s);
    return s;
  }
  viste(m, cara) {
    this.malla(m.geo, m.pulido ? this.mt.pulido : this.mt.piel, true);
    this.malla(m.geo, this.mt.linea, false);
    if (!m.cara) return;
    const pegada = new THREE.MeshBasicMaterial({ map: this.tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    this.malla(SQ.trozoDeCara(m.geo, cara), pegada, false).renderOrder = 3;
  }
  // rojo y hollín de 0 a 1; nitidez 1 se ve, 0 solo queda la cara
  pinta({ rojo = 0, hollin = 0, nitidez = 1 } = {}) {
    const sello = rojo + '|' + hollin + '|' + nitidez;
    if (sello === this.pk) return;
    this.pk = sello;
    for (const m of [this.mt.piel, this.mt.pulido]) {
      m.color.setRGB(1 - hollin * 0.80, (1 - rojo * 0.72) * (1 - hollin * 0.83), (1 - rojo * 0.78) * (1 - hollin * 0.83));
      m.emissive.setRGB(rojo * 0.42, 0, 0);
    }
    const seVeAtraves = nitidez < 0.995;
    for (const m of Object.values(this.mt)) {
      if (m.transparent !== seVeAtraves) { m.transparent = seVeAtraves; m.needsUpdate = true; }
      m.opacity = nitidez; m.visible = nitidez > 0.03;
    }
    for (const q of this.som) q.castShadow = nitidez > 0.5;
  }
  ve(si) { this.g.visible = si; }
  // lo deja quieto en un sitio, sin inercia
  pon(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    this.rx.forEach((r, j) => { this.pp[j * 2] = x + r[0] * c - r[1] * s; this.pp[j * 2 + 1] = y + r[0] * s + r[1] * c; });
    this.vv.fill(0);
  }
  // un paso de la espalda hacia (x, y); `coge`: por dónde lo tiene el dedo, en medidas del cuerpo en reposo
  paso(dt, x, y, a, coge) {
    const c = Math.cos(a), s = Math.sin(a), { pp: p, vv: v, n } = this, antes = p.slice();
    for (let j = 0; j <= n; j++) {
      const r = this.rx[j], gx = x + r[0] * c - r[1] * s, gy = y + r[0] * s + r[1] * c;
      let K = 300, C = 24;
      if (coge) { const q = Math.exp(-((r[0] - coge.x) ** 2 + (r[1] - coge.y) ** 2) / 0.75); K = 38 + 1100 * q; C = 7.5 + 48 * q; }
      v[j * 2] += ((gx - p[j * 2]) * K - v[j * 2] * C) * dt; v[j * 2 + 1] += ((gy - p[j * 2 + 1]) * K - v[j * 2 + 1] * C) * dt;
      p[j * 2] += v[j * 2] * dt; p[j * 2 + 1] += v[j * 2 + 1] * dt;
    }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i + 2 <= n; i++) this.une(i, i + 2, this.L2[i], i ? 0.80 : 0.945, 1.17);
      for (let i = 0; i < n; i++) this.une(i, i + 1, this.L[i], 1, 1);
    }
    for (let j = 0; j < p.length; j++) v[j] = (p[j] - antes[j]) / dt;
  }
  // la cuerda: entre dos articulaciones siempre hay la misma distancia, con un poco de manga
  une(i, j, L, minimo, maximo) {
    const p = this.pp, dx = p[j * 2] - p[i * 2], dy = p[j * 2 + 1] - p[i * 2 + 1], d = Math.hypot(dx, dy) || 1e-6;
    const e = (d - Math.max(L * minimo, Math.min(L * maximo, d))) / d / 2;
    p[i * 2] += dx * e; p[i * 2 + 1] += dy * e; p[j * 2] -= dx * e; p[j * 2 + 1] -= dy * e;
  }
  golpe(cx, cy, fuerza) {
    for (let j = 0; j <= this.n; j++) {
      const dx = this.pp[j * 2] - cx, dy = this.pp[j * 2 + 1] - cy, l = Math.hypot(dx, dy) + 0.25, q = fuerza / (1 + l * l);
      this.vv[j * 2] += dx / l * q; this.vv[j * 2 + 1] += dy / l * q;
    }
    for (const e of this.ex) { e.v += (Math.random() - 0.5) * fuerza * 1.6; e.vc += fuerza * 0.5; }
  }
  huesos(o) { SQ.mueveHuesos(this, o); }
  // dónde queda la cara ahora
  donde() {
    const p = this.pp, d = Math.atan2(p[3] - p[1], p[2] - p[0]) - this.ang0[0];
    const x = this.fc[0] - (this.rx[0][0] + this.rx[1][0]) / 2, y = this.fc[1] - (this.rx[0][1] + this.rx[1][1]) / 2;
    return [(p[0] + p[2]) / 2 + x * Math.cos(d) - y * Math.sin(d), (p[1] + p[3]) / 2 + x * Math.sin(d) + y * Math.cos(d)];
  }
};
// el trozo de cabeza que mira arriba y cae dentro del cuadro de la cara, con el dibujo plano encima
SQ.trozoDeCara = (geo, [cx, cz, lado]) => {
  const q = geo.clone(), p = q.attributes.position, no = q.attributes.normal, u = new Float32Array(p.count * 2), ix = geo.index.array, li = [];
  for (let i = 0; i < p.count; i++) { u[i * 2] = (p.getX(i) - cx) / lado + 0.5; u[i * 2 + 1] = 1 - ((p.getZ(i) - cz) / lado + 0.5); }
  const dentro = k => k >= 0 && k <= 1, vale = v => no.getY(v) >= 0.02 && p.getY(v) >= 0.5 && dentro(u[v * 2]) && dentro(u[v * 2 + 1]);
  for (let i = 0; i < ix.length; i += 3) if (vale(ix[i]) && vale(ix[i + 1]) && vale(ix[i + 2])) li.push(ix[i], ix[i + 1], ix[i + 2]);
  q.setAttribute('uv', new THREE.BufferAttribute(u, 2)); q.setIndex(li);
  return q;
};
