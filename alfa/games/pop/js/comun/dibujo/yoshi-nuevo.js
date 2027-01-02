// Fans of Pop · lo nuevo de Yoshi (Pepins, 28-11-2026; siempre activo, su flag se retiró el 01-12-2026): caminos y plataformas de 9 mundos (tarea 324; Pastelería y Playa, 05-12-2026),
// la Pesadilla del Jardín pintada (425) y bichos sin cara (426).
// Sus dibujos se piden la primera vez que se pintan (sin esperar en la splash) y cada pieza usa lo suyo en cuanto llega. Quien lo usa: js/comun/camino/mapa.js y js/comun/dibujo/pintar.js.
'use strict';
const PP_YOSHI = (() => {
  const caminos = ['pasteleria', 'heladeria', 'playa', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio'];
  const bichos = ['mariposa', 'mariquita', 'hoja', 'dango', 'marcianito'];   // su versión sin cara: f-<bicho>-y.png
  // cuánto se aparta el centro de la cara de cada plataforma del centro de su imagen (fracción del lado mayor), medido en los PNG:
  // así el número del nivel cae en medio
  const cara = Object.freeze({
    'bosque-nivel': [-0.02, -0.061], 'bosque-vs': [-0.014, 0.039], 'espacio-nivel': [-0.041, -0.045], 'espacio-vs': [-0.002, 0.009],
    'feria-nivel': [-0.005, -0.057], 'feria-vs': [-0.02, -0.018], 'heladeria-nivel': [-0.02, -0.02], 'heladeria-vs': [-0.018, 0],
    'mar-nivel': [-0.014, -0.018], 'mar-vs': [-0.011, 0.023], 'nubes-nivel': [0.025, -0.059], 'nubes-vs': [0, 0.018], 'pasteleria-nivel': [-0.014, -0.028], 'pasteleria-vs': [0.002, 0.025],
    'playa-nivel': [0.006, 0.015], 'playa-vs': [-0.003, 0.004],
    'sakura-nivel': [0.009, -0.016], 'sakura-vs': [-0.018, -0.034],
    'nebulosa-nivel': [0.008, 0.013], 'nebulosa-vs': [-0.017, -0.056], 'anillos-nivel': [-0.003, -0.009], 'anillos-vs': [-0.006, -0.016],
    'meteoritos-nivel': [-0.001, 0.003], 'meteoritos-vs': [-0.008, -0.015], 'estacion-nivel': [0.01, 0.013], 'estacion-vs': [0.008, 0.005],
    'cometa-nivel': [0.005, 0.02], 'cometa-vs': [-0.006, -0.012], 'asteroides-nivel': [-0.01, -0.003], 'asteroides-vs': [-0.007, 0.022],
    'agujero-nivel': [0, -0.001], 'agujero-vs': [-0.006, -0.016], 'galaxia-nivel': [-0.009, -0.015], 'galaxia-vs': [-0.008, -0.013],
    'jardin-estrellas-nivel': [-0.012, -0.013], 'jardin-estrellas-vs': [-0.04, -0.075], 'portal-nivel': [-0.018, -0.032], 'portal-vs': [0.003, 0.03],
    'nevada-nivel': [0.014, 0.014], 'nevada-vs': [-0.003, 0.038],
    'chocolate-nivel': [-0.005, -0.008], 'chocolate-vs': [-0.013, 0.05],
    'relojes-nivel': [-0.009, -0.016], 'relojes-vs': [-0.002, 0.044],
    'carrusel-nivel': [-0.028, -0.03], 'carrusel-vs': [-0.005, 0.018],
    'te-nivel': [0.009, 0.01], 'te-vs': [-0.002, 0.031],
    'granja-nivel': [-0.012, -0.017], 'granja-vs': [-0.001, 0.035],
    'otono-nivel': [-0.021, 0.025], 'otono-vs': [-0.003, 0.035],
    'luna-nivel': [-0.028, -0.03], 'luna-vs': [-0.017, 0.015],
    'cometas-nivel': [-0.031, -0.033], 'cometas-vs': [0.001, 0.032],
    'arbol-nivel': [-0.012, -0.002], 'arbol-vs': [-0.005, 0.033],
    'colados-nivel': [-0.014, -0.02], 'colados-vs': [-0.009, 0.034],
    'archivo-nivel': [0, 0.005], 'archivo-vs': [-0.007, 0.028],
    'chatarra-nivel': [-0.006, -0.012], 'chatarra-vs': [-0.006, 0.028],
    'altar-nivel': [-0.001, -0.001], 'altar-vs': [0, 0.031],
    'circuito-nivel': [-0.011, -0.011], 'circuito-vs': [-0.002, 0.027],
    'horda-nivel': [-0.005, -0.007], 'horda-vs': [-0.003, 0.029],
    'cielo-nivel': [-0.001, -0.005], 'cielo-vs': [0, 0.043],
    'serpiente-nivel': [-0.012, -0.008], 'serpiente-vs': [-0.012, 0.021],
    'laberinto-nivel': [-0.01, -0.008], 'laberinto-vs': [-0.009, 0.027],
    'jefazo-nivel': [-0.032, -0.04], 'jefazo-vs': [-0.002, 0.032],
  });
  const ruta = src => (typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src);   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
  // lo pide la carga en tandas (PP_CARGA.una: no repite lo que ya llegó ni lo que ya baja); sin ella (los tests de esto solo), directo
  const carga = k => {
    if (typeof PP_CARGA !== 'undefined' && PP_CARGA.una) return PP_CARGA.una(k);
    return typeof PP_IMG !== 'undefined' && PP_IMG[k] ? Promise.resolve(true) : ppCargaUna(k, ppDibujoRuta(k), () => new Image());
  };
  // LA REGIÓN 2 (tarea 152; arte elegido por Pepins el 03-12-2026): fondo, camino y cositas que flotan de los mundos 11 a 20. Solo la alfa
  // tiene esos mundos (js/comun/mundos/regiones/r02-valle-arcoiris.js); donde están, la carga en tandas los pide con su mundo, con su jefe
  // (piezasDe en js/comun/partida/carga-dibujos.js; Pepins, 04-12-2026: nunca el dibujo de repuesto). Aquí queda la red: el primer pintado
  // pide lo que aún no haya llegado
  const nuevos = Object.freeze(['prado', 'molinos', 'lago', 'huerto', 'girasoles', 'colmena', 'puente', 'mirador', 'lavanda', 'cascada']);   // mundos 11 a 20
  const flotas = Object.freeze({
    prado: ['mariposa', 'mariquita', 'conejito', 'oruga', 'caracol'], molinos: ['harina', 'espiga', 'ratoncito', 'pan', 'molinillo'],
    lago: ['pato', 'ranita', 'nenufar', 'libelula', 'pececito'], huerto: ['fresa', 'zanahoria', 'tomate', 'regadera', 'gusanito'],
    girasoles: ['girasol', 'pipa', 'pollito', 'pajarito', 'mariposa'], colmena: ['abeja', 'tarromiel', 'gotamiel', 'osito', 'florecita'],
    puente: ['barquito', 'koi', 'piedrita', 'farolillo', 'hojanenufar'], mirador: ['globo', 'nube', 'cometa', 'aerostatico', 'estrellita'],
    lavanda: ['lavanda', 'vela', 'luna', 'polilla', 'sombrerito'], cascada: ['arcoiris', 'gota', 'cristal', 'estrellita', 'unicornio'],
  });
  // LA REGIÓN 3 «MUNDO PÍXEL» (tareas 584 y 615): fondo, camino y cositas en píxeles de verdad de los mundos 21 a 30
  // (herramientas/comfyui/pop/preparar_pixel.py), pintados sin suavizado (esPixel). La región es para todos desde la tarea 621
  // (js/comun/mundos/regiones/r03-mundo-pixel.js). El botón del panel DEV pone uno de estos caminos en el mundo que estés viendo.
  const pixeles = Object.freeze(['cueva', 'selva', 'desierto', 'volcan', 'aurora', 'tesoro', 'juguetes', 'biblioteca', 'arcade', 'castillo']);   // mundos 21 a 30
  const flotasPixel = Object.freeze({
    cueva: ['gema', 'murcielago', 'pico', 'vagoneta'], selva: ['tucan', 'monito', 'platano', 'coco'], desierto: ['cactus', 'camellito', 'lagartija', 'palmerita'],
    volcan: ['dino', 'huevodino', 'gominola', 'llamita'], aurora: ['muneco', 'foca', 'trineo', 'gorrito'], tesoro: ['ancla', 'loro', 'mapa', 'monedita'], juguetes: ['cubos', 'ositojuguete', 'peonza', 'robotin'], biblioteca: ['buho', 'libro', 'pluma', 'pocion'], arcade: ['cartucho', 'ficha', 'joystick', 'mando'], castillo: ['dragoncito', 'escudo', 'llave', 'bandera'],
  });
  // LA REGIÓN 4 «ESPACIO PROFUNDO» (tarea 746): fondo, camino, cositas y marco de los mundos 31 a 40, los dibujos de Yoshi que eligió Pepins
  // (herramientas/comfyui/pop/preparar_region4.py). Sus cositas se llaman f-<mundo>-<cosa>. Solo existe en pruebas hasta la tarea 755
  // (js/comun/mundos/regiones/r04-espacio-profundo.js)
  const profundos = Object.freeze(['nebulosa', 'anillos', 'meteoritos', 'estacion', 'cometa', 'asteroides', 'agujero', 'galaxia', 'jardin-estrellas', 'portal']);   // mundos 31 a 40
  const flotasProf = Object.freeze({
    nebulosa: ['cometita', 'estrellita', 'nube', 'planetita'], anillos: ['planeta', 'estrella', 'luna', 'satelite'], meteoritos: ['chispa', 'fugaz', 'meteorito', 'roca'],
    estacion: ['antena', 'astronauta', 'capsula', 'panel'], cometa: ['cometa', 'copo', 'cristal', 'muneco'], asteroides: ['asteroide', 'cohete', 'polvo', 'roquita'],
    agujero: ['gemelas', 'polvo', 'portal', 'remolino'], galaxia: ['cumulo', 'espiral', 'estrella', 'planeta'], 'jardin-estrellas': ['brote', 'florestrella', 'hoja', 'luciernaga'],
    portal: ['astronauta', 'luna', 'planetita', 'portal'],   // con el planeta de la Nebulosa y el astronauta de la Estación: sus estrellas no se distinguían del fondo (tarea 817)
  });
  // LA REGIÓN 5 «PUEBLO DE LAS ESTACIONES» (tarea 950): fondo, camino, cositas y marco de los mundos 41 a 50 (herramientas/comfyui/pop/preparar_region5.py).
  // Solo existe en pruebas hasta que se abra a todos (js/comun/mundos/regiones/r05-pueblo-estaciones.js)
  const estaciones = Object.freeze(['nevada', 'chocolate', 'relojes', 'carrusel', 'te', 'granja', 'otono', 'luna', 'cometas', 'arbol']);   // mundos 41 a 50
  const flotasEst = Object.freeze({
    nevada: ['copo', 'guante', 'muneco', 'pino'], chocolate: ['cacao', 'galleta', 'malvavisco', 'taza'],
    relojes: ['engranaje', 'muelle', 'pajaro', 'reloj'], carrusel: ['caballo', 'cinta', 'estrella', 'luz'],
    te: ['hoja', 'taza', 'terron', 'tetera'], granja: ['espiga', 'gallina', 'granero', 'paja'],
    otono: ['bellota', 'calabaza', 'farolillo', 'hoja'], luna: ['farol', 'luna', 'pastel', 'taza'],
    cometas: ['cometa', 'concha', 'gaviota', 'viento'], arbol: ['columpio', 'hoja', 'linterna', 'nido'],
  });
  // LA REGIÓN 6 «MUNDO FANS OF» (tarea 744): camino, cositas y marco de los mundos 51 a 60 (herramientas/comfyui/pop/preparar_region6.py) y su fondo
  // propio (ancho: preparar_fondos_anchos.py). Solo existe en pruebas (js/comun/mundos/regiones/r06-mundo-fans-of.js)
  const fans = Object.freeze(['colados', 'archivo', 'chatarra', 'altar', 'circuito', 'horda', 'cielo', 'serpiente', 'laberinto', 'jefazo']);
  const flotasFans = Object.freeze({ colados: ['brocha', 'carta', 'galleta', 'linterna'], archivo: ['archivador', 'clip', 'hoja', 'sello'],
    chatarra: ['cohete', 'estrella', 'nave', 'tuerca'], altar: ['antorcha', 'escudo', 'espada', 'runa'],
    circuito: ['bandera', 'kart', 'neumatico', 'trofeo'], horda: ['cafe', 'carta', 'conejo', 'corbata'],
    cielo: ['avion', 'isla', 'misil', 'nube'], serpiente: ['cola', 'dorada', 'interrogante', 'manzana'],
    laberinto: ['bala', 'canon', 'robot', 'torre'], jefazo: ['bandera', 'carta', 'corona', 'lider'] });
  const mundos = Object.freeze([...nuevos, ...pixeles, ...profundos, ...estaciones, ...fans]);   // todos los que traen camino propio: regiones 2 a 6
  const prueba = { w: null };
  const mundoDe = fondo => String(fondo).replace('fondo-', '');
  // las cositas que flotan de un fondo de la región 2 o 3 ('fondo-prado' → ['f-mariposa', ...]), o [] si no es de ellas
  const flotasDe = fondo => {
    const w = mundoDe(fondo);
    return flotas[w] || flotasPixel[w] ? (flotas[w] || flotasPixel[w]).map(n => 'f-' + n) : (flotasProf[w] || flotasEst[w] || flotasFans[w] || []).map(n => 'f-' + w + '-' + n);
  };
  const piezasDe = w => ['fondo-' + w, ...['suelo', 'adorno-1', 'adorno-2', 'adorno-3', 'nivel', 'vs'].map(s => 'cm-' + w + '-' + s)];
  // los dibujos de un mundo de la región 1 que no están en la lista de siempre (tarea 687): su camino. Son los que SÍ hacen falta: entran en el
  // grupo de su mundo y la carga en tandas espera por ellos. `flotan`: sus cositas, por si las trae el llamante. Sin repetidos
  const unicos = lista => [...new Set(lista)];
  const delMundo = (fondo, flotan = []) => {
    const w = mundoDe(fondo), suyas = unicos([...flotan, ...flotasDe(fondo)]);
    if (mundos.includes(w)) return unicos([...piezasDe(w), ...suyas]);
    return caminos.includes(w) ? piezasDe(w).filter(k => k.startsWith('cm-')) : [];
  };
  // los OPCIONALES de un mundo: la Pesadilla pintada del Jardín (222 KB, solo en pesadilla) y la versión sin cara de los bichos que flotan en su
  // fondo (f-<bicho>-y). El juego funciona sin ellos (fondo.js y `flotante` los usan solo si ya llegaron): por eso no van en ningún grupo que se espere
  // (ni la splash ni un aviso de espera) y se piden sin bloquear, en la cola en reposo y al pintar el mundo; si fallan, nadie se entera
  const sinCaraDe = flotan => flotan.filter(k => bichos.includes(k.slice(2))).map(k => k + '-y');
  const opcionalesDe = (fondo, flotan = []) => unicos([...(mundoDe(fondo) === 'jardin' ? ['fondo-jardin-pesadilla'] : []), ...sinCaraDe([...flotan, ...flotasDe(fondo)])]);
  // los fondos de DIFÍCIL (de noche) y de PESADILLA pintados por Yoshi (tarea 851, Pepins 14-12-2026): el mismo fondo con cosas añadidas, como el del
  // Jardín, para que al pasar de fácil a pesadilla se vea cómo aparecen. Solo los mundos que ya los tienen (los píxel, a 144x256); el resto sigue oscurecido o
  // teñido por código (fondo.js). La pesadilla del Jardín va en `opcionalesDe`. Opcionales como ellos (el juego va sin ellos)
  const conNoche = Object.freeze({
    dificil: Object.freeze(['jardin', 'pasteleria', 'heladeria', 'playa', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio', 'prado', 'molinos', 'lago', 'huerto', 'girasoles', 'colmena',
      'puente', 'mirador', 'lavanda', 'cascada', 'nebulosa', 'anillos', 'meteoritos', 'estacion', 'cometa', 'asteroides', 'agujero', 'galaxia', 'jardin-estrellas', 'portal', ...pixeles, ...estaciones]),
    pesadilla: Object.freeze(['pasteleria', 'heladeria', 'playa', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio', 'prado', 'molinos', 'lago', 'huerto', 'girasoles', 'colmena',
      'puente', 'mirador', 'lavanda', 'cascada', 'nebulosa', 'anillos', 'meteoritos', 'estacion', 'cometa', 'asteroides', 'agujero', 'galaxia', 'jardin-estrellas', 'portal', ...pixeles, ...estaciones]),
  });
  // el dibujo de noche que toca a un fondo según la dificultad (`noche`: 1 difícil, 2 pesadilla), o [] si el mundo no lo tiene o va aparte
  const nocheDe = (fondo, noche) => {
    const w = mundoDe(fondo);
    if (noche === 2) return conNoche.pesadilla.includes(w) ? [fondo + '-pesadilla'] : [];
    return noche && conNoche.dificil.includes(w) ? [fondo + '-dificil'] : [];
  };
  // se piden solo cuando se pinta el fondo en esa dificultad (ppPintaFondo): quien juega en fácil no baja ninguno. Sin bloquear y una sola vez
  const pedidosNoche = new Set();
  const pideNoche = (fondo, noche) => {
    for (const k of nocheDe(fondo, noche)) if (!pedidosNoche.has(k)) { pedidosNoche.add(k); carga(k); }
  };
  const pedidos = new Set();
  const flotanDe = fondo => (typeof PP_FLOTA_MUNDO !== 'undefined' ? PP_FLOTA_MUNDO[fondo] || [] : []);   // las de los mundos de siempre (js/comun/dibujo/sprites.js)
  // la red de la carga en tandas: la primera vez que se pinta el fondo de un mundo (de cualquier región), pide lo suyo que aún no haya llegado
  // (carga ya salta lo que llegó o ya viene) y su jefe disfrazado, y detrás los opcionales. Nada de otros mundos
  const pide = (fondo = null) => {
    if (!fondo || pedidos.has(fondo)) return;
    pedidos.add(fondo);
    const flotan = flotanDe(fondo);
    delMundo(fondo, flotan).forEach(carga);
    const jefe = typeof PP_JEFES !== 'undefined' && PP_JEFES.delFondo(fondo);   // su jefe disfrazado (js/comun/mundos/regiones/jefes.js; sin él en los tests de esto)
    if (jefe) carga('sl-' + jefe.id);
    opcionalesDe(fondo, flotan).forEach(carga);
  };
  // el filo de la carretera de cada camino: un tono oscuro de su suelo (media del PNG, más oscura), en vez del blanco (Pepins, 03-12-2026)
  const filos = Object.freeze({
    pasteleria: '#de8a1f', heladeria: '#e08a1c', playa: '#de951f', feria: '#df5c3b', nubes: '#7fa8d8', bosque: '#718532', mar: '#d99a22', sakura: '#8b6a5f', espacio: '#4982cd',
    prado: '#637d2e', molinos: '#c07a20', lago: '#2fa0b0', huerto: '#7e683d', girasoles: '#d38717', colmena: '#e0a800',
    puente: '#757263', mirador: '#ad8658', lavanda: '#9278c0', cascada: '#646d8a', cueva: '#797369',
    selva: '#573f1e', desierto: '#919750', volcan: '#834f37', aurora: '#798e8e', tesoro: '#603b21', juguetes: '#6f7056', biblioteca: '#6d211b', arcade: '#5f615e', castillo: '#696969',
    nebulosa: '#938c84', anillos: '#9c9874', meteoritos: '#977d6a', estacion: '#909191', cometa: '#869297', asteroides: '#866968', agujero: '#56867d',
    galaxia: '#988284', 'jardin-estrellas': '#547c67', portal: '#243e5f',
    nevada: '#6395b5', chocolate: '#8c614b', relojes: '#ac903d', carrusel: '#a98c5f', te: '#a49258', granja: '#af883a', otono: '#a76e36', luna: '#aaa562', cometas: '#ae8655', arbol: '#d0903a', colados: '#c98aa8', archivo: '#a89a86', chatarra: '#8a4a48', altar: '#7faf52', circuito: '#d0607a', horda: '#6f9440', cielo: '#6aa8c8', serpiente: '#8aa860', laberinto: '#b0a860', jefazo: '#b85848',
  });
  // el camino de un mundo por su fondo ('fondo-feria' → 'feria'), o null si no tiene
  const camino = fondo => { const w = mundoDe(fondo); return caminos.includes(w) || mundos.includes(w) ? w : null; };
  // pone (o quita, con null) un mundo píxel en pruebas; false si no es uno de ellos
  const probar = w => { if (w !== null && !pixeles.includes(w)) return false; prueba.w = w; return true; };
  const probando = () => prueba.w;
  // el fondo que pinta el camino: el del mundo, o el del mundo píxel en pruebas
  const fondoMapa = fondo => (prueba.w ? 'fondo-' + prueba.w : fondo);
  // si un dibujo es de un mundo píxel: se pinta sin suavizado, cada píxel un cuadradito
  const DE_PIXEL = new Set(pixeles.flatMap(w => [...piezasDe(w), ...flotasPixel[w].map(n => 'f-' + n)]));   // se mira en cada dibujo de cada fotograma
  const esPixel = k => DE_PIXEL.has(k);
  const filo = fondo => { const w = camino(fondo); return (w && filos[w]) || null; };
  // la clave del dibujo de un flotante: la versión sin cara si toca y ya llegó
  const flotante = (k, img) => (bichos.includes(k.slice(2)) && img[k + '-y'] ? k + '-y' : k);
  // los adornos del camino: 2 de cada 5 huecos, sin repetir el mismo seguido, a un lado y otro y de tamaños distintos
  const adorno = i => {
    if (i % 5 !== 1 && i % 5 !== 3) return null;
    return { n: 1 + (Math.floor(i / 5) * 2 + (i % 5 === 3 ? 1 : 0)) % 3, aparte: 170 + (i % 3) * 12, lado: 78 + (i * 7) % 20, gira: i % 2 === 1 };
  };
  return Object.freeze({ caminos, nuevos, profundos, estaciones, fans, mundos, bichos, cara, delMundo, opcionalesDe, nocheDe, pideNoche, pide, camino, filo, flotasDe, flotante, adorno, piezasDe, pixeles, probar, probando, fondoMapa, esPixel });
})();
