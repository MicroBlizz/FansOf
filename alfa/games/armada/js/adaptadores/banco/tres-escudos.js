// Fans of Armada · adaptador · los ESCUDOS del banco en Three.js: un elipsoide por nave (la pompa, tenue siempre; los sectores, solo donde les dan). Cada golpe (de
// AR.efectos.golpes) enciende un brillo en el punto, una onda que se abre sobre la superficie y un trama de celdas; en «pompa» se enciende
// el borde entero, en «sectores» solo el panel del lado tocado (proa, estribor, popa o babor). La forma la da banco.barrera(nave).
'use strict';
AR.tresEscudos = raiz => {
  const MAX = 8;   // golpes por nave que pinta el sombreador
  const COLOR = AR.coloresBanco.ESCUDO;
  const SOMBREADO = {
    vertexShader: `varying vec3 vL; varying float vBorde;
      void main() {
        vL = position;
        vec3 n = normalize(normalMatrix * normal);
        vBorde = 1.0 - abs(n.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform vec4 golpes[${MAX}]; uniform float edades[${MAX}]; uniform float sectores; uniform vec3 color; uniform vec4 carga;
      varying vec3 vL; varying float vBorde;
      float angulo(vec2 a, vec2 b) { return abs(atan(a.x * b.y - a.y * b.x, dot(a, b))); }
      void main() {
        vec3 p = normalize(vL);
        float celdas = 0.65 + 0.35 * step(0.25, abs(sin(p.x * 26.0) * sin(p.y * 26.0) * sin(p.z * 26.0 + 1.3)));
        // la carga del sector de este punto (proa, estribor, popa, babor): un sector caído no se ve
        float ang = degrees(atan(p.y, p.x));
        float c = abs(ang) <= 45.0 ? carga.x : abs(ang) >= 135.0 ? carga.z : ang > 0.0 ? carga.y : carga.w;
        if (c <= 0.0) discard;
        float a = (1.0 - sectores) * (0.06 + 0.25 * pow(vBorde, 3.0)) * celdas * (0.35 + 0.65 * c);   // la pompa se intuye siempre, tenue
        for (int i = 0; i < ${MAX}; i++) {
          float f = golpes[i].w;
          if (f <= 0.0) continue;
          vec3 g = normalize(golpes[i].xyz);
          float e = edades[i];
          float d = acos(clamp(dot(p, g), -1.0, 1.0));
          float lado = length(g.xy) < 0.05 ? 1.0 : mix(1.0, smoothstep(0.95, 0.7, angulo(p.xy, g.xy)), sectores);   // desde arriba, todo el panel
          float onda = exp(-pow((d - e * 1.4) * 9.0, 2.0)) * (1.0 - e);
          float brillo = exp(-d * d * 30.0) * (1.0 - e) * 1.6;
          float borde = pow(vBorde, 3.0) * (1.0 - e) * 0.5;
          a += (onda * celdas + brillo + borde * celdas) * f * lado;
        }
        gl_FragColor = vec4(color, clamp(a, 0.0, 1.0));
      }`,
  };
  const GEO = new THREE.SphereGeometry(1, 40, 24);
  const mallas = new Map();
  function malla(id) {
    if (mallas.has(id)) return mallas.get(id);
    const uniforms = {
      golpes: { value: Array.from({ length: MAX }, () => new THREE.Vector4()) },
      edades: { value: new Array(MAX).fill(0) },
      sectores: { value: 0 },
      color: { value: new THREE.Color(...COLOR) },
      carga: { value: new THREE.Vector4(1, 1, 1, 1) },
    };
    const m = new THREE.Mesh(GEO, new THREE.ShaderMaterial({ ...SOMBREADO, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    m.renderOrder = 5;
    raiz.add(m);
    mallas.set(id, m);
    return m;
  }
  // los golpes más recientes de una nave, en los uniformes
  function cargaGolpes(u, golpes) {
    const ultimos = golpes.slice(-MAX);
    for (let i = 0; i < MAX; i++) {
      const g = ultimos[i];
      u.golpes.value[i].set(...(g ? g.local : [0, 0, 1]), g ? g.fuerza : 0);
      u.edades.value[i] = g ? 1 - g.vida / g.max : 0;
    }
  }
  function pinta(banco) {
    for (const n of banco.naves) {
      const m = malla(n.id);
      const b = banco.barrera(n);
      m.visible = Boolean(b);
      if (!b) continue;
      m.position.set(...b.c);
      m.rotation.set(0, 0, b.rumbo * Math.PI / 180);
      m.scale.set(...b.semi);
      m.material.uniforms.sectores.value = b.tipo === 'sectores' ? 1 : 0;
      const c = b.carga || { proa: 1, estribor: 1, popa: 1, babor: 1 };
      m.material.uniforms.carga.value.set(c.proa, c.estribor, c.popa, c.babor);
      cargaGolpes(m.material.uniforms, banco.efectos.golpes.filter(g => g.nave === n.id));
    }
  }
  return { pinta };
};
