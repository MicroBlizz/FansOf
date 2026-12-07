// Fans of Armada · adaptador · MODELOS EN EL MAPA: pinta en un lienzo WebGL aparte (fuera del DOM) los cascos que tienen modelo 3D de Yoshi
// (AR.fichasModelo, cargados con AR.tresModelos), vistos desde arriba con la misma escala que el mapa. AR.pintar copia ese lienzo justo
// encima del fondo y sigue dibujando lo demás (escudos, torres, barras, órdenes, proyectiles); el casco plano solo lo salta en las naves que
// salen aquí. Sin WebGL (o con ?vista=plano) no se crea y el juguete se ve como siempre.
'use strict';
AR.modelosMapa = (() => {
  const RAD = Math.PI / 180;
  // la facción de cada nave para elegir su modelo: la del bando, y en una lista se reparte por orden entre las naves de ese bando
  function faccion(aspecto, n, indice) {
    const f = aspecto[n.bando];
    return Array.isArray(f) ? f[indice % f.length] : f || null;
  }
  // dónde y cómo va el modelo de una nave en el mundo 3D: el mapa tiene la y hacia abajo y el mundo hacia arriba, así que la y cambia de
  // signo, el rumbo gira al revés y el modelo se refleja en su eje y (estribor queda a la derecha de la proa, como en el mapa)
  function colocacion(n, largoModelo) {
    return { x: n.x, y: -n.y, giro: -n.orientacion * RAD, escala: n.largo / largoModelo };
  }

  // las torres de una ficha en fracción del largo del modelo, por anclaje (como `pos` en ARMADA.cascos: x a proa, y a estribor)
  const anclajes = ficha => Object.fromEntries(ficha.anclajes.map(a => [a.id, [a.pos[0] / ficha.largo, a.pos[1] / ficha.largo]]));

  // mapa = { ancho, alto }; aspecto = ARMADA.aspecto; alCargar: avisa cuando llega un modelo (para volver a pintar). null si no hay WebGL
  function crea(mapa, aspecto, alCargar) {
    const lienzo = document.createElement('canvas');
    lienzo.width = mapa.ancho;
    lienzo.height = mapa.alto;
    if (!lienzo.getContext('webgl')) return null;   // sin WebGL: el juguete sigue con el dibujo plano
    const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
    render.setClearColor(0x000000, 0);
    const escena = new THREE.Scene();
    escena.add(new THREE.HemisphereLight(0xe4ecff, 0x2a3242, 0.7));
    const sol = new THREE.DirectionalLight(0xffffff, 0.8);
    sol.position.set(-0.4, 0.5, 1);
    escena.add(sol);
    const camara = new THREE.OrthographicCamera(0, mapa.ancho, 0, -mapa.alto, -500, 500);
    camara.position.set(0, 0, 200);
    const modelos = AR.tresModelos(alCargar);
    const puestas = new Map();   // id de nave -> { archivo, grupo }

    function pon(n, ficha) {
      let p = puestas.get(n.id);
      if (!p || p.archivo !== ficha.archivo) {
        if (p) escena.remove(p.grupo);
        const grupo = new THREE.Group();
        const espejo = new THREE.Group();
        espejo.scale.set(1, -1, 1);
        espejo.add(modelos.de(n.casco, n.faccion));
        grupo.add(espejo);
        escena.add(grupo);
        p = { archivo: ficha.archivo, grupo };
        puestas.set(n.id, p);
      }
      const k = colocacion(n, ficha.largo);
      p.grupo.position.set(k.x, k.y, 0);
      p.grupo.rotation.z = k.giro;
      p.grupo.scale.setScalar(k.escala);
      p.grupo.visible = true;
      return n.id;
    }
    // naves: las fotos de AR.pintar ({ id, bando, casco, x, y, orientacion, largo, viva }). Devuelve las pintadas con modelo: id ->
    // { anclajes } (sus torres en el modelo, para que AR.pintar ponga ahí los puntos)
    function dibuja(naves) {
      const cuenta = {};
      const puestas = new Map();
      for (const p of puestas.values()) p.grupo.visible = false;
      for (const n of naves) {
        const indice = cuenta[n.bando] = (cuenta[n.bando] ?? -1) + 1;
        const conFaccion = { ...n, faccion: faccion(aspecto, n, indice) };
        if (!n.viva || !modelos.listo(n.casco, conFaccion.faccion)) continue;
        const ficha = modelos.ficha(n.casco, conFaccion.faccion);
        puestas.set(pon(conFaccion, ficha), { anclajes: anclajes(ficha) });
      }
      render.render(escena, camara);
      return puestas;
    }
    return { lienzo, dibuja };
  }
  return { crea, colocacion, faccion, anclajes };
})();
