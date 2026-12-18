// Fans of Armada · adaptador · MODELOS EN EL MAPA: pinta en un lienzo WebGL los cascos que tienen modelo 3D de Yoshi (AR.fichasModelo,
// cargados con AR.tresModelos), vistos desde arriba con la misma escala que el mapa. Va en capas, una encima de otra y del mismo tamaño:
// el fondo (2D, se repinta solo cuando se mueve la cámara), los modelos (este lienzo) y el lienzo del juguete, transparente, donde AR.pintar sigue dibujando lo
// demás (escudos, torres, barras, órdenes, proyectiles); el casco plano solo lo salta en las naves que salen aquí. Copiar el lienzo 3D al
// 2D cada cuadro obligaba a leerlo de la GPU (50 ms por cuadro en la CPU de un móvil de gama media). Sin WebGL (o con ?vista=plano) no
// se crea y el juguete se ve como siempre.
'use strict';
AR.modelosMapa = (() => {
  const RAD = Math.PI / 180;
  // la facción de cada nave para elegir su modelo: la que traiga su foto (la de su pieza en el laboratorio; null, la del casco) o, si no,
  // la del bando, y en una lista se reparte por orden entre las naves de ese bando
  function faccion(aspecto, n, indice) {
    if (n.faccion !== undefined) return n.faccion;
    const f = aspecto[n.bando];
    return Array.isArray(f) ? f[indice % f.length] : f || null;
  }
  // dónde y cómo va el modelo de una nave en el mundo 3D: el mapa tiene la y hacia abajo y el mundo hacia arriba, así que la y cambia de
  // signo, el rumbo gira al revés y el modelo se refleja en su eje y (estribor queda a la derecha de la proa, como en el mapa)
  // `ajuste` agranda o encoge el modelo sobre el largo de la nave
  function colocacion(n, largoModelo, ajuste = 1) {
    return { x: n.x, y: -n.y, giro: -n.orientacion * RAD, escala: n.largo / largoModelo * ajuste };
  }
  // cuánto se escala un modelo (largo y ancho en sus unidades) para que su caja vista desde arriba llegue, del centro a la esquina, a
  // `relleno` × el largo de la nave: así el tamaño sale de la clase (un modelo ancho no parece mayor que uno largo de la misma clase) y,
  // con `relleno` menor que el radio del escudo, el casco siempre queda dentro de su escudo
  const ajuste = (largo, ancho, relleno) => 2 * relleno * largo / Math.hypot(largo, ancho);

  // las torres de una ficha en fracción del largo de la nave, por anclaje (como `pos` en ARMADA.cascos: x a proa, y a estribor), con el
  // modelo escalado por `k`
  const anclajes = (ficha, k = 1) => Object.fromEntries(ficha.anclajes.map(a => [a.id, [a.pos[0] / ficha.largo * k, a.pos[1] / ficha.largo * k]]));

  function capa(mapa, delante) {
    const l = document.createElement('canvas');
    l.width = mapa.ancho;
    l.height = mapa.alto;
    l.className = 'ar-capa';
    delante.parentNode.insertBefore(l, delante);
    return l;
  }
  // mapa = { ancho, alto }; aspecto = ARMADA.aspecto; lienzo = el del juguete (las capas van debajo de él, en un contenedor .ar-capas);
  // alCargar: avisa cuando llega un modelo (para volver a pintar). null si no hay WebGL
  function crea(mapa, aspecto, lienzo, alCargar) {
    const prueba = document.createElement('canvas');
    if (!prueba.getContext('webgl')) return null;   // sin WebGL: el juguete sigue con el dibujo plano
    const capas = document.createElement('div');
    capas.className = 'ar-capas';
    lienzo.parentNode.insertBefore(capas, lienzo);
    capas.appendChild(lienzo);
    const fondo = capa(mapa, lienzo).getContext('2d');
    let encuadrado = null;   // la clave del encuadre con que se pintó el fondo: solo se repinta si la cámara se mueve
    const render = new THREE.WebGLRenderer({ canvas: capa(mapa, lienzo), alpha: true, antialias: true });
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
        const modelo = modelos.de(n.casco, n.faccion);
        espejo.add(modelo);
        grupo.add(espejo);
        escena.add(grupo);
        p = { archivo: ficha.archivo, grupo, ajuste: ajuste(ficha.largo, modelo.userData.ancho, aspecto.relleno) };
        puestas.set(n.id, p);
      }
      const k = colocacion(n, ficha.largo, p.ajuste);
      p.grupo.position.set(k.x, k.y, 0);
      p.grupo.rotation.z = k.giro;
      p.grupo.scale.setScalar(k.escala);
      p.grupo.visible = true;
      return p.ajuste;
    }
    // el fondo y la cámara ortográfica con el encuadre de AR.camara ({ matriz, ventana }; sin él, el mapa entero)
    function encuadra(encuadre) {
      const clave = encuadre ? encuadre.matriz.join() : '';
      if (clave === encuadrado) return;
      encuadrado = clave;
      fondo.setTransform(...(encuadre ? encuadre.matriz : [1, 0, 0, 1, 0, 0]));
      AR.pintar.fondo(fondo, mapa);
      const w = encuadre ? encuadre.ventana : { izq: 0, der: mapa.ancho, arriba: 0, abajo: mapa.alto };
      Object.assign(camara, { left: w.izq, right: w.der, top: -w.arriba, bottom: -w.abajo });
      camara.updateProjectionMatrix();
    }
    // naves: las fotos de AR.pintar ({ id, bando, casco, x, y, orientacion, largo, viva }); encuadre: el de la cámara. Devuelve las pintadas con modelo: id ->
    // { anclajes, ajuste } (sus torres en el modelo y su escala sobre el largo, para que AR.pintar ponga ahí los puntos y el contorno)
    function dibuja(naves, encuadre) {
      encuadra(encuadre);
      const cuenta = {};
      const pintadas = new Map();
      for (const p of puestas.values()) p.grupo.visible = false;   // la que no salga ahora (hundida) no se ve
      for (const n of naves) {
        const indice = cuenta[n.bando] = (cuenta[n.bando] ?? -1) + 1;
        const conFaccion = { ...n, faccion: faccion(aspecto, n, indice) };
        if (!n.viva || !modelos.listo(n.casco, conFaccion.faccion)) continue;
        const ficha = modelos.ficha(n.casco, conFaccion.faccion);
        const k = pon(conFaccion, ficha);
        pintadas.set(n.id, { anclajes: anclajes(ficha, k), ajuste: k });
      }
      render.render(escena, camara);
      return pintadas;
    }
    return { dibuja };
  }
  return { crea, colocacion, faccion, anclajes, ajuste };
})();
