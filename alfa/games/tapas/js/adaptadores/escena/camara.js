// Fans Of Tapas · adaptador · CÁMARA: el tamaño de la pantalla (el juego va siempre tumbado: con el móvil de pie se gira el escenario), el
// paso de un punto del dedo a la mesa y al revés, el temblor de cada tajo y el acercamiento a la cara. Si el móvil va justo, baja la
// resolución y, si aún no basta, quita las sombras.
'use strict';
FT.creaCamara = ({ R, sc, cam, sol }, { raiz, capa, grande = false }) => {
  const { PI, lerp } = FT, aux = new THREE.Vector3(), ray = new THREE.Raycaster(), mesa = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.5);
  const PLATO = { y: 0.15, baja: 4.6, lejos: 10.4 };   // y al plato final
  const PORTADA = { x: -2.45, y: 0.15, lejos: 6.1 };   // adónde mira la cámara en la portada y desde qué altura
  const hc = capa.getContext('2d'), t = { ancho: 0, alto: 0, girado: false, escala: 1 };   // escala: lo que se agrandan los menús y la barra en una pantalla grande
  let nitidez = Math.min(devicePixelRatio || 1, 1.75), retrato = 0, tiembla = 0, cuadros = 0, lentos = 0;

  function mide() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    t.girado = h > w * 1.05; t.ancho = t.girado ? h : w; t.alto = t.girado ? w : h;
    Object.assign(raiz.style, { width: t.ancho + 'px', height: t.alto + 'px', transform: t.girado ? `translateX(${w}px) rotate(90deg)` : 'none' });
    if (grande) { t.escala = FT.escalaPantalla(t.ancho, t.alto); raiz.style.setProperty('--ft-escala', t.escala); }
    R.setPixelRatio(nitidez); R.setSize(t.ancho, t.alto, false);
    capa.width = t.ancho * d; capa.height = t.alto * d; hc.setTransform(d, 0, 0, d, 0, 0);
    cam.aspect = t.ancho / t.alto;
    cam.fov = cam.aspect > 1.72 ? 33 : (2 * Math.atan((Math.tan((33 * PI) / 360) * 1.72) / cam.aspect) * 180) / PI;
    cam.updateProjectionMatrix();
  }
  function quitaSombras() {
    sol.castShadow = false; R.shadowMap.enabled = false;
    sc.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
  }
  addEventListener('resize', mide);
  mide();
  return {
    hc, tam: t,
    dedo: e => (t.girado ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]),
    aPantalla(p) { aux.copy(p).project(cam); return [((aux.x + 1) * t.ancho) / 2, ((1 - aux.y) * t.alto) / 2]; },
    aMesa(x, y) {
      ray.setFromCamera({ x: (x / t.ancho) * 2 - 1, y: 1 - (y / t.alto) * 2 }, cam);
      return ray.ray.intersectPlane(mesa, new THREE.Vector3());
    },
    pixelesPorMetro: () => t.alto / (2 * Math.tan((cam.fov * PI) / 360) * 14.6),
    golpe() { tiembla = 1; },
    // cara: el punto al que se acerca; zoom de 0 a 1; enPortada: de cerca, con el pez a la derecha y sitio para el título
    mueve(dt, cara, zoom, enPortada = false) {
      retrato = lerp(retrato, enPortada ? 1 : 0, Math.min(1, dt * 6));
      const x = lerp(0, cara.x * 0.92, zoom), y = lerp(-0.05, cara.y * 0.92, zoom);
      tiembla = Math.max(0, tiembla - dt * 6);
      const salto = () => (Math.random() - 0.5) * 0.07 * tiembla;
      const px = lerp(x, PORTADA.x, retrato), py = lerp(y, PORTADA.y, retrato);
      cam.position.set(px + salto(), py - lerp(lerp(2.65, 1, zoom), 1.95, retrato) + salto(), lerp(lerp(14.6, 5.6, zoom), PORTADA.lejos, retrato));
      cam.lookAt(px, py, lerp(0.2 * zoom, 0.3, retrato));
    },
    miraPlato(k) {   // de 0 a 1: se acerca al plato final
      cam.position.set(0, lerp(-2.7, -PLATO.baja, k), lerp(14.6, PLATO.lejos, k)); cam.lookAt(0, lerp(-0.05, PLATO.y, k), 0.2 * k);
    },
    // cada 90 imágenes mira cuántas han tardado de más (en milisegundos)
    vigila(ms) {
      cuadros++; if (ms > 21) lentos++;
      if (cuadros < 90) return;
      if (lentos > 40 && nitidez > 0.9) { nitidez = Math.max(0.85, nitidez - 0.25); mide(); }
      else if (lentos > 60 && R.shadowMap.enabled) quitaSombras();
      cuadros = lentos = 0;
    },
    pinta: () => R.render(sc, cam),
  };
};
