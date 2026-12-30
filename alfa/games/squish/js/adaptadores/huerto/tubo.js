// Fans of Squish · adaptador · huerto · TUBO: la pared del túnel en espiral, visto desde dentro. Un tubo que baja hacia el fondo, con tres
// surcos que giran; el color, la luz y el dibujo los pone la tarjeta gráfica (shader). `radio(s)`: lo ancho que es a `s` de la boca.
'use strict';
SQ.TUBO = SQ.congela({ largo: 44, boca: 14 });
SQ.radioTubo = s => { const { largo, boca } = SQ.TUBO, y = boca - s; return y > 0 ? 3.25 + y * 0.05 : 0.42 + 2.83 * Math.pow(Math.max(0, 1 + y / (largo - boca)), 1.35); };
SQ.creaTubo = () => {
  const { largo, boca } = SQ.TUBO, VUELTA = 72, HONDO = 150, puntos = [], caras = [];
  for (let j = 0; j <= HONDO; j++) for (let i = 0; i <= VUELTA; i++) puntos.push(i / VUELTA * SQ.TAU, j / HONDO * largo, 0);
  for (let j = 0; j < HONDO; j++) for (let i = 0; i < VUELTA; i++) { const a = j * (VUELTA + 1) + i, c = a + VUELTA + 1; caras.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3)); g.setIndex(caras);
  const u = { t: { value: 0 }, av: { value: 0 }, disco: { value: 0 }, brillo: { value: 1 }, liso: { value: 0 } };
  for (const c of ['c0', 'c1', 'c2', 'luz']) u[c] = { value: new THREE.Color() };
  const vertexShader = `uniform float t, av; varying float vS, vA, vF, vH;
    float rad(float s) { float y = ${boca}. - s; return y > 0. ? 3.25 + y * .05 : .42 + 2.83 * pow(max(0., 1. + y / ${largo - boca}.), 1.35); }
    void main() {
      float a = position.x, s = position.y, f = a * 3. + (s + av) * .62, h = 1. - pow(1. - (sin(f) * .5 + .5), 1.6);
      float r = rad(s) * (1.06 - .17 * h), hon = max(0., s - ${boca}.) / ${largo - boca}.;
      vec2 cen = vec2(sin(t * 1.3 + s * .11), cos(t * 1.05 + s * .13)) * 1.5 * hon * hon;
      vS = s; vA = a; vF = f; vH = h;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(cos(a) * r + cen.x, ${boca}. - s, sin(a) * r + cen.y, 1.);
    }`;
  const fragmentShader = `uniform vec3 c0, c1, c2, luz; uniform float av, liso, disco, brillo; varying float vS, vA, vF, vH;
    void main() {
      float k = vF / 6.28318, b = fract(k), id = mod(floor(k), 3.), hon = max(0., vS - ${boca}.) / ${largo - boca}.;
      vec3 c = mix(c0, c1, smoothstep(.0, .55, vH));
      if (disco > .5) { c = id < .5 ? c0 : id < 1.5 ? c1 : c2; c *= .62 + .38 * vH; }
      float canto = smoothstep(.30, .36, b) * (1. - smoothstep(.40, .47, b));
      c = mix(c, c2, canto * (disco > .5 ? .0 : .55)); c += canto * .16;
      float an = fwidth(k) * 1.1 + .018;
      c = mix(vec3(.10, .035, .04), c, smoothstep(an * .55, an * 1.5, abs(b - .75)));   // la tinta del surco
      float lunar = smoothstep(.30, .24, length(vec2(fract(vA * 3.82 + floor((vS + av) * .8) * .37) - .5, (fract((vS + av) * .8) - .5) * .8))) * step(.16, b) * step(b, .6);
      c = mix(c, c2, lunar * .28 * (1. - disco) * (1. - liso));
      float l = mix(1.12, .10, smoothstep(.0, .92, hon)) * mix(1., .55, smoothstep(8., 0., vS));
      c = c * l + luz * .20 * (1. - smoothstep(.0, .35, abs(vS - ${boca}.) / 16.)) * vH;
      gl_FragColor = vec4(c * brillo, 1.);
      #include <colorspace_fragment>
    }`;
  const malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, depthTest: false, depthWrite: false, vertexShader, fragmentShader }));
  malla.frustumCulled = false; malla.renderOrder = -5; malla.visible = false;
  return { malla, u };
};
