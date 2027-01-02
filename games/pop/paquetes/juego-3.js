// Fans Of · paquete games/pop/paquetes/juego-3.js (construir, ADR 276): 30 archivos; la tabla de líneas va en games/pop/paquetes/juego-3.js.lineas.json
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

;
// Fans Of · INSTRUMENTOS hechos por código (ADR 299): cada uno es una lista de parciales [múltiplo de la nota, volumen, duración (s), onda]
// con su `ataque`, `desliza` (la nota empieza un poco fuera de tono y cae a la suya: el golpe del tambor, el pellizco del koto), `vib`
// (vaivén en Hz) y `filtro` (Hz, quita agudos). Solo ondas suaves, salvo el chip (cuadrada mezclada con triangular y muy filtrada, ADR 364). Los usa la melodía de una canción (`lead.inst` en musicStep,
// core/js/sistema/sonido.js) y cualquier juego que quiera tocar notas sueltas. Nacieron en el modo memoria de Fans of Pop (tarea #141)
// y en las canciones de sus mundos (tarea 429). No va en COMUN: lo carga el juego que lo usa, junto con el resto de musica-mundos/.
'use strict';
const INSTRUMENTOS = Object.freeze({
  // Jardín de Pop: la caja de música (la misma mezcla que ppCampana(f, 0, 0.13, 0.55) de Pop)
  cajita: Object.freeze({ nombre: 'Caja de música', ataque: 0.006, parciales: [[1, 1, 0.55, 'sine'], [2, 0.35, 0.31, 'sine'], [3, 0.08, 0.21, 'sine']] }),
  // Pastelería: xilófono, seco y brillante (el 4.º armónico de la madera)
  xilofono: Object.freeze({ nombre: 'Xilófono', ataque: 0.003, parciales: [[1, 1, 0.28, 'sine'], [3.93, 0.3, 0.09, 'sine'], [9.2, 0.06, 0.04, 'sine']] }),
  // Heladería: campanillas, con armónicos de campana (no enteros) que tintinean
  campanillas: Object.freeze({ nombre: 'Campanillas', ataque: 0.004, parciales: [[1, 0.8, 0.7, 'sine'], [2.76, 0.35, 0.4, 'sine'], [5.4, 0.12, 0.2, 'sine']] }),
  // Playa: tambor de acero, que empieza un pelín alto y cae a su nota
  tambor: Object.freeze({ nombre: 'Tambor de acero', ataque: 0.005, desliza: 1.03, parciales: [[1, 1, 0.45, 'triangle'], [2, 0.4, 0.3, 'sine'], [3, 0.18, 0.18, 'sine']] }),
  // Feria: organillo, sostenido y con vaivén
  organillo: Object.freeze({ nombre: 'Organillo', ataque: 0.02, vib: 5, parciales: [[1, 0.8, 0.36, 'sine'], [2, 0.45, 0.36, 'sine'], [3, 0.25, 0.34, 'sine'], [4, 0.12, 0.3, 'sine']] }),
  // Reino de las nubes: arpa, pulsada y larga
  arpa: Object.freeze({ nombre: 'Arpa', ataque: 0.004, filtro: 3200, parciales: [[1, 1, 0.8, 'triangle'], [2, 0.3, 0.45, 'sine']] }),
  // Bosque de hadas: flauta, de entrada suave y con un poco de vibrato
  flauta: Object.freeze({ nombre: 'Flauta', ataque: 0.05, vib: 6, parciales: [[1, 1, 0.42, 'sine'], [2, 0.12, 0.35, 'sine']] }),
  // Fondo del mar: marimba, de madera grave y redonda (una octava más abajo)
  marimba: Object.freeze({ nombre: 'Marimba', ataque: 0.004, parciales: [[0.5, 1, 0.42, 'sine'], [2, 0.2, 0.1, 'sine']] }),
  // Jardín de cerezos: koto, un pellizco de cuerda que sube un poquito al soltar
  koto: Object.freeze({ nombre: 'Koto', ataque: 0.003, desliza: 0.985, filtro: 2600, parciales: [[1, 1, 0.6, 'triangle'], [3, 0.2, 0.2, 'sine']] }),
  // Espacio: sintetizador suave, dos ondas un poco desafinadas
  sinte: Object.freeze({ nombre: 'Sintetizador', ataque: 0.015, filtro: 2200, parciales: [[1, 0.7, 0.45, 'triangle'], [1.006, 0.7, 0.45, 'triangle'], [2, 0.15, 0.3, 'sine']] }),
  // Prado, pizzicato de cuerda que revolotea
  pizzicato: Object.freeze({ nombre: 'Pizzicato', ataque: 0.003, filtro: 2400, parciales: [[1, 1, 0.2, 'triangle'], [2, 0.3, 0.12, 'sine']] }),
  // Colina de los Molinos: ocarina, redonda y con vaivén
  ocarina: Object.freeze({ nombre: 'Ocarina', ataque: 0.04, vib: 5, parciales: [[1, 1, 0.5, 'sine'], [2, 0.06, 0.3, 'sine']] }),
  // Lago de los Nenúfares: kalimba, como gotas de agua
  kalimba: Object.freeze({ nombre: 'Kalimba', ataque: 0.002, parciales: [[1, 1, 0.7, 'sine'], [2.99, 0.14, 0.15, 'sine']] }),
  // Huerto de las Fresas: banjo de granja, seco y saltarín
  banjo: Object.freeze({ nombre: 'Banjo', ataque: 0.002, desliza: 1.01, filtro: 2800, parciales: [[1, 1, 0.26, 'triangle'], [2, 0.45, 0.15, 'triangle'], [3, 0.15, 0.08, 'sine']] }),
  // Campo de Girasoles: guitarra de verano
  guitarra: Object.freeze({ nombre: 'Guitarra', ataque: 0.003, filtro: 2600, parciales: [[1, 1, 0.75, 'triangle'], [2, 0.3, 0.4, 'sine'], [3, 0.1, 0.2, 'sine']] }),
  // Colmena Dorada: clarinete que zumba (solo armónicos impares, como el de verdad)
  clarinete: Object.freeze({ nombre: 'Clarinete', ataque: 0.03, vib: 6, filtro: 2600, parciales: [[1, 1, 0.32, 'sine'], [3, 0.3, 0.28, 'sine'], [5, 0.1, 0.2, 'sine']] }),
  // Puente de Piedra: laúd de cuento antiguo
  laud: Object.freeze({ nombre: 'Laúd', ataque: 0.003, desliza: 1.006, filtro: 2200, parciales: [[1, 1, 0.55, 'triangle'], [2, 0.4, 0.3, 'triangle'], [3, 0.12, 0.15, 'sine']] }),
  // Mirador de los Globos: celesta, campanitas que flotan
  celesta: Object.freeze({ nombre: 'Celesta', ataque: 0.003, parciales: [[1, 1, 0.65, 'sine'], [4, 0.15, 0.18, 'sine']] }),
  // Campo de Lavanda: acordeón de pueblo francés (dos lengüetas un pelín desafinadas)
  acordeon: Object.freeze({ nombre: 'Acordeón', ataque: 0.03, vib: 5.5, filtro: 2400, parciales: [[1, 0.7, 0.42, 'triangle'], [1.004, 0.55, 0.42, 'triangle'], [2, 0.25, 0.36, 'sine']] }),
  // Mundo Píxel de Pop (región 3, tarea 620; ADR 364): chip suave, una cuadrada de videojuego antiguo redondeada con una triangular y filtrada
  chip: Object.freeze({ nombre: 'Chip suave', ataque: 0.006, filtro: 2200, parciales: [[1, 0.5, 0.26, 'square'], [1, 0.5, 0.3, 'triangle']] }),
  // Espacio Profundo de Pop (región 4, tarea 750; ADR 379): cristal de estrellas, campanitas largas con dos ondas un pelín desafinadas que brillan
  cristal: Object.freeze({ nombre: 'Cristal de estrellas', ataque: 0.01, filtro: 3000, parciales: [[1, 0.7, 0.9, 'sine'], [1.004, 0.55, 0.9, 'sine'], [2.01, 0.18, 0.5, 'sine'], [4.02, 0.05, 0.25, 'sine']] }),
});

;
// Fans Of · AMBIENTES (ADR 299): el sonido de un sitio, muy bajito, debajo de su canción (olas, burbujas, pájaros, viento, río, ranas,
// zumbido, cigarras). Cada uno es una función (salida, momento, duración del compás, compás) que el motor llama al empezar cada compás
// (`amb` de la canción, musicStep en core/js/sistema/sonido.js). Las claves son las de las canciones de canciones-1.js y canciones-2.js.
'use strict';
const AMBIENTES = (() => {
  function ruido(out, t, dur, vol, f, tipo, q, sube) {
    const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || 0.7;
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * (sube || 0.45)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
  }
  function pio(out, t, f0, f1, dur, vol, onda) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = onda || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  const pajaro = (out, t, b) => { if (Math.random() < 0.5) return; const x = t + Math.random() * b * 0.8, f = 2200 + Math.random() * 700; for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) pio(out, x + i * 0.09, f, f * 1.25, 0.06, 0.018); };
  return Object.freeze({
    jardin: pajaro, prado: pajaro, girasoles: pajaro, huerto: pajaro,
    puente: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.035, 420, 'lowpass', 0.6, 0.3); },   // el río bajo el puente
    mirador: (out, t, b, bar) => { if (bar % 2 === 1) ruido(out, t, b * 2, 0.03, 380, 'bandpass', 0.8, 0.5); },   // el viento de arriba
    lavanda: (out, t, b) => { if (Math.random() < 0.5) { const x = t + Math.random() * b * 0.6; for (let i = 0; i < 6; i++) pio(out, x + i * 0.05, 2600, 2500, 0.03, 0.008, 'triangle'); } },   // las cigarras del verano
    playa: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.05, 700, 'lowpass', 0.5, 0.4); if (Math.random() < 0.15) { const x = t + b * 0.5; pio(out, x, 1500, 1100, 0.25, 0.015, 'triangle'); pio(out, x + 0.3, 1500, 1050, 0.3, 0.012, 'triangle'); } },
    mar: (out, t, b) => { for (let i = 0; i < 3; i++) if (Math.random() < 0.6) { const x = t + Math.random() * b, f = 300 + Math.random() * 500; pio(out, x, f, f * 2.6, 0.07 + Math.random() * 0.05, 0.03); } },
    nubes: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.03, 500, 'bandpass', 0.8, 0.5); },
    molinos: (out, t, b, bar) => { if (bar % 2 === 1) ruido(out, t, b * 2, 0.03, 450, 'bandpass', 0.9, 0.5); },
    sakura: (out, t, b, bar) => { if (bar % 4 === 2) ruido(out, t, b * 2, 0.025, 600, 'bandpass', 0.8, 0.5); },
    lago: (out, t, b) => { if (Math.random() < 0.4) { const x = t + b * (0.3 + Math.random() * 0.5); pio(out, x, 180, 120, 0.09, 0.05, 'triangle'); pio(out, x + 0.14, 190, 125, 0.08, 0.04, 'triangle'); } },
    cascada: (out, t, b, bar) => { if (bar % 2 === 0) ruido(out, t, b * 2, 0.04, 1100, 'bandpass', 0.4, 0.15); },
    colmena: (out, t, b) => { if (Math.random() < 0.35) { const o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter(), x = t + Math.random() * b * 0.5, d = 0.8; o.type = 'sawtooth'; o.frequency.setValueAtTime(210, x); o.frequency.linearRampToValueAtTime(240 + Math.random() * 40, x + d / 2); o.frequency.linearRampToValueAtTime(200, x + d); fl.type = 'lowpass'; fl.frequency.value = 500; g.gain.setValueAtTime(0.0001, x); g.gain.linearRampToValueAtTime(0.03, x + 0.2); g.gain.linearRampToValueAtTime(0.0001, x + d); o.connect(fl); fl.connect(g); g.connect(out); o.start(x); o.stop(x + d + 0.05); } },
  });
})();

;
// Fans Of · CANCIÓN DE UN SITIO (ADR 299): prepara una canción como las de core/js/serie/canciones.js y le pone su instrumento
// (INSTRUMENTOS) y su ambiente (AMBIENTES). Queda en TRACKS como 'mundo-<clave>'. `gana` sube la canción entera, ambiente incluido,
// para que suene tan fuerte como las demás (medido grabando cada una: unos -29,5 dB de media, como la del menú).
'use strict';
function cancionSitio(clave, d) {
  d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null;
  const g = d.gana || 1, amb = AMBIENTES[clave];
  for (const parte of [d.pad, d.bass, d.arp, d.lead]) if (parte) parte.vol *= g;
  d.dv = (d.dv || 1) * g; d.lead.inst = INSTRUMENTOS[d.inst];
  d.amb = amb ? (out, t, compas, bar) => { const n = AC.createGain(); n.gain.value = g; n.connect(out); amb(n, t, compas, bar); } : null;
  TRACKS['mundo-' + clave] = d;
}

;
// Fans Of · CANCIONES DE SITIOS (1 de 2; nacieron para los mundos de la región 1 de Fans of Pop (mundos 1 a 10, tarea 429, ADR 299): una por sitio, hecha por código.
// Cada una lleva su instrumento (instrumentos.js) y su ambiente (ambientes.js) para que recuerde al sitio; queda en TRACKS como
// 'mundo-<clave>' y cualquier juego la toca con musicSet. Las notas, como en core/js/serie/canciones.js: grados de la escala por pasos de semicorchea.
'use strict';
(() => {
  // 1 JARDÍN: caja de música tranquila (la que eligió Pepins)
  cancionSitio('jardin', { gana: 2.24, inst: 'cajita', bpm: 88, tonic: 53, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.22, lp: 1100, att: 0.4 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . . . f . . . . . . .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 14, seq: [
      '0 . 2 . 4 . 7 - . . 6 . 4 . . .',
      '5 . 4 . 2 . 4 - . . 2 . 0 . . .',
      '3 . 4 . 5 . 7 - . . 5 . 3 . . .',
      '4 . . 2 . . 1 - . . . . . . . .'] } });
  // 2 PASTELERÍA: xilófono saltarín, como un horno que hace ¡ding!
  cancionSitio('pasteleria', { gana: 1.93, inst: 'xilofono', bpm: 112, tonic: 57, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.12, dv: 0.45,
    pad: { wave: 'triangle', vol: 0.14, lp: 1300, att: 0.06 },
    bass: { wave: 'triangle', vol: 0.45, lp: 800, seq: 'r . . . f . . . r . . . f . o .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.26, oct: 7, seq: [
      '4 . 2 . 4 . 7 . 6 . 4 . 2 . . .',
      '3 . 5 . 7 . 5 . 3 . 2 . 3 . . .',
      '4 . 4 5 6 . 4 . 2 . 4 . 6 . . .',
      '7 . 6 . 4 . 2 . 0 . . . . . . .'] } });
  // 3 HELADERÍA: campanillas frescas (la que eligió Pepins)
  cancionSitio('heladeria', { gana: 1.76, inst: 'campanillas', bpm: 104, tonic: 55, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.35,
    pad: { wave: 'sine', vol: 0.24, lp: 1400, att: 0.3 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . r . . . f . . . r . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1800, oct: 7, gate: 0.4, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.18, oct: 14, seq: [
      '7 . 6 . 7 . 9 . 8 - 7 . . . . .',
      '8 . 7 . 6 . 4 . 6 - - . . . . .',
      '5 . 7 . 9 . 7 . 5 - 4 . . . . .',
      '3 . 5 . 7 . 5 . 4 - - . 6 . . .'] } });
  // 4 PLAYA: tambor de acero y ukelele (la Playa 2 que eligió Pepins)
  cancionSitio('playa', { gana: 1.7, inst: 'tambor', bpm: 118, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.08, dv: 0.5,
    pad: { wave: 'triangle', vol: 0.12, lp: 1600, att: 0.08 },
    bass: { wave: 'triangle', vol: 0.5, lp: 900, seq: 'r . . r . . o . r . . r . . f .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 2600, oct: 7, gate: 0.25, seq: '. . 2 . . 1 2 . . . 2 . . 1 2 .' },
    drums: { k: 'x.....x.x.......', t: '............x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '4 . 4 5 . 4 . 2 . 4 . 7 - . . .',
      '5 . 5 7 . 5 . 3 . 5 . 8 - . . .',
      '6 . 6 8 . 6 . 4 . 6 . 9 . 8 . 6',
      '7 . . 4 . . 2 . 4 . . . . . . .'] } });
  // 5 FERIA: organillo de tiovivo, chunda-chunda que da vueltas
  cancionSitio('feria', { gana: 2.11, inst: 'organillo', bpm: 128, tonic: 50, scale: 'maj', prog: [0, 4, 4, 0], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.1, lp: 1200, att: 0.02 },
    bass: { wave: 'triangle', vol: 0.5, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.07, lp: 1600, oct: 0, gate: 0.3, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.17, oct: 7, seq: [
      '4 . . 3 4 . . 3 4 . 6 . 5 . 4 .',
      '3 . . 2 3 . . 2 3 . 5 . 4 . 3 .',
      '1 . . 0 1 . . 0 1 . 3 . 5 . 7 .',
      '6 . 5 . 4 . 3 . 2 . 1 . 0 . . .'] } });
  // 6 REINO DE LAS NUBES: arpa lenta que flota
  cancionSitio('nubes', { gana: 1.68, inst: 'arpa', bpm: 76, tonic: 52, scale: 'maj', prog: [0, 3, 5, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.26, lp: 900, att: 0.7 },
    bass: { wave: 'sine', vol: 0.38, seq: 'r . . . . . . . . . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 1500, oct: 7, gate: 0.6, seq: '0 . 1 . 2 . 3 . 2 . 1 . 0 . 1 .' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - - . 5 . 7 - - - . . 6 . . .',
      '5 - - . 4 . 2 - - - . . . . . .',
      '2 - - . 4 . 5 - - - . . 7 . . .',
      '6 - - . 5 . 4 - - - - - . . . .'] } });
  // 7 BOSQUE DE HADAS: flauta mágica y un poco misteriosa, con chispitas
  cancionSitio('bosque', { gana: 2.16, inst: 'flauta', bpm: 96, tonic: 50, scale: 'dor', prog: [0, 3, 0, 4], swing: 0.14, dv: 0.3,
    pad: { wave: 'triangle', vol: 0.18, lp: 1000, att: 0.5 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . r . f . . . . . . .' },
    arp: { wave: 'sine', vol: 0.04, oct: 14, gate: 0.25, seq: '. . . 2 . . . . . . 3 . . 1 . .' },
    drums: { t: 'x.........x.....' },
    lead: { vol: 0.2, oct: 7, seq: [
      '0 . 2 3 4 - . . 3 . 2 . 4 - . .',
      '5 . 4 3 2 - . . 3 . 4 . 3 - . .',
      '0 . 2 3 4 - . . 6 . 7 . 6 - 4 .',
      '5 . 4 . 3 . 2 . 1 - - . . . . .'] } });
  // 8 FONDO DEL MAR: marimba suave bajo el agua, olas lentas
  cancionSitio('mar', { gana: 1.45, inst: 'marimba', bpm: 84, tonic: 51, scale: 'lid', prog: [0, 1, 0, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.28, lp: 650, att: 0.9 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . . . . . r . . . . . f .' },
    arp: { wave: 'sine', vol: 0.05, lp: 1200, oct: 7, gate: 0.5, seq: '0 . . 2 . . 1 . . 3 . . 2 . . .' },
    drums: { k: 'x.........x.....' },
    lead: { vol: 0.26, oct: 14, seq: [
      '4 . . 3 . . 4 - . . 6 . . 4 . .',
      '3 . . 1 . . 3 - . . . . . . . .',
      '4 . . 6 . . 7 - . . 8 . 7 . 6 .',
      '4 . . 3 . . 1 - - . . . . . . .'] } });
  // 9 JARDÍN DE CEREZOS: koto con escala japonesa y tambor taiko suave
  cancionSitio('sakura', { gana: 2.51, inst: 'koto', bpm: 80, tonic: 52, scale: 'hira', prog: [0, 0, 3, 0], dv: 0.4,
    pad: { wave: 'sine', vol: 0.14, lp: 800, att: 0.6 },
    bass: { wave: 'sine', vol: 0.36, seq: 'r . . . . . . . . . . . . . . .' },
    drums: { t: 'x.......x...x...' },
    lead: { vol: 0.24, oct: 5, seq: [
      '4 . 3 . 4 - . . 5 . . . 4 . 3 .',
      '2 . . 3 2 . 1 . 0 - - . . . . .',
      '3 . 4 . 5 - . . 7 . 6 . 5 . 4 .',
      '3 . . 2 . . 1 . 0 - - - . . . .'] } });
  // 10 ESPACIO: sintetizador suave con arpegio de estrellas
  cancionSitio('espacio', { gana: 1.97, inst: 'sinte', bpm: 100, tonic: 48, scale: 'lid', prog: [0, 1, 5, 4], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.24, lp: 900, att: 0.8 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . . . . . r . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1800, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 14, seq: [
      '4 - - - . . 3 . 4 . 6 - - - . .',
      '5 - - - . . 4 . 3 - - - . . . .',
      '7 - - - . . 6 . 4 . 3 - - - . .',
      '4 - - - - - . . . . . . . . . .'] } });
})();

;
// Fans Of · CANCIONES DE SITIOS (2 de 2; nacieron para los mundos de la región 2 de Fans of Pop (mundos 11 a 20, tarea 429, ADR 299): una por sitio, hecha por código.
// Cada una lleva su instrumento (instrumentos.js) y su ambiente (ambientes.js) para que recuerde al sitio; queda en TRACKS como
// 'mundo-<clave>' y cualquier juego la toca con musicSet. Las notas, como en core/js/serie/canciones.js: grados de la escala por pasos de semicorchea.
'use strict';
(() => {
  // 11 PRADO DE LAS MARIPOSAS: pizzicato que revolotea
  cancionSitio('prado', { gana: 2.09, inst: 'pizzicato', bpm: 120, tonic: 55, scale: 'maj', prog: [0, 4, 3, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.18, lp: 1300, att: 0.3 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . f . r . . . . . f .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.28, oct: 7, seq: [
      '4 5 4 . 2 . 4 5 4 . 7 . . . . .',
      '6 7 6 . 4 . 6 7 6 . 8 . . . . .',
      '5 6 5 . 3 . 5 6 5 . 7 . 9 . 7 .',
      '6 . 4 . 2 . 4 . 2 . 1 . . . . .'] } });
  // 12 COLINA DE LOS MOLINOS: ocarina sobre un molino que gira (el arpegio da vueltas sin parar)
  cancionSitio('molinos', { gana: 2.04, inst: 'ocarina', bpm: 104, tonic: 53, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.14, lp: 1100, att: 0.3 },
    bass: { wave: 'triangle', vol: 0.45, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1600, oct: 0, gate: 0.35, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .' },
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - . 5 6 . 4 . 2 - . . 0 . . .',
      '6 - . 4 5 . 6 . 7 - - . . . . .',
      '7 . 6 . 4 - . . 3 . 4 . 6 - . .',
      '4 . 2 . 1 . 2 . 0 - - . . . . .'] } });
  // 13 LAGO DE LOS NENÚFARES: kalimba como gotas de agua, con ranitas en el bajo
  cancionSitio('lago', { gana: 1.57, inst: 'kalimba', bpm: 84, tonic: 50, scale: 'penta', prog: [0, 3, 1, 4], dv: 0.25,
    pad: { wave: 'sine', vol: 0.24, lp: 800, att: 0.8 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . o . r . . . . . . .' },
    drums: { k: 'x...........x...' },
    lead: { vol: 0.22, oct: 10, seq: [
      '2 . 3 . 4 . . 3 . . 2 . 1 . . .',
      '2 . 4 . 5 . . 4 . . 3 . 2 . . .',
      '4 . 5 . 6 . . 5 . . 4 . 3 . 2 .',
      '1 . . 2 . . 0 - - . . . . . . .'] } });
  // 14 HUERTO DE LAS FRESAS: banjo de granja, alegre
  cancionSitio('huerto', { gana: 2.04, inst: 'banjo', bpm: 126, tonic: 55, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.45,
    pad: { wave: 'triangle', vol: 0.1, lp: 1200, att: 0.05 },
    bass: { wave: 'triangle', vol: 0.5, lp: 700, seq: 'r . . . f . . . r . . . f . . .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '0 2 4 . 4 . 2 4 7 . 4 . 2 . . .',
      '3 5 7 . 7 . 5 7 8 . 7 . 5 . . .',
      '4 . 4 5 4 2 0 . 2 . 4 . 5 . 7 .',
      '6 . 4 . 2 . 1 . 0 . . . . . . .'] } });
  // 15 CAMPO DE GIRASOLES: guitarra de verano, con sol
  cancionSitio('girasoles', { gana: 1.76, inst: 'guitarra', bpm: 108, tonic: 57, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.06, dv: 0.4,
    pad: { wave: 'triangle', vol: 0.14, lp: 1300, att: 0.2 },
    bass: { wave: 'sine', vol: 0.45, seq: 'r . . r . . f . r . . r . . f .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 2200, oct: 7, gate: 0.25, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.....x...x.....' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . . 4 . 5 . 7 - . 5 . 4 . . .',
      '4 . . 4 . 2 . 1 - . . . . . . .',
      '2 . . 2 . 4 . 5 - . 7 . 9 . . .',
      '8 . 7 . 5 . 4 . 3 - - . . . . .'] } });
  // 16 COLMENA DORADA: clarinete que zumba como una abeja juguetona
  cancionSitio('colmena', { gana: 1.72, inst: 'clarinete', bpm: 116, tonic: 53, scale: 'maj', prog: [0, 1, 4, 0], swing: 0.14, dv: 0.4,
    pad: { wave: 'triangle', vol: 0.12, lp: 1100, att: 0.1 },
    bass: { wave: 'triangle', vol: 0.45, lp: 700, seq: 'r . o . f . o . r . o . f . o .' },
    drums: { k: 'x.......x.......', c: '....x.......x...' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 3 4 3 4 . 2 . 4 3 4 3 4 . 7 .',
      '5 4 5 4 5 . 3 . 1 . 3 . 5 . . .',
      '4 3 4 3 4 . 6 . 7 6 7 6 7 . 9 .',
      '8 . 6 . 4 . 2 . 0 . . . . . . .'] } });
  // 17 PUENTE DE PIEDRA: laúd de cuento antiguo, con tambor de castillo
  cancionSitio('puente', { gana: 2.16, inst: 'laud', bpm: 100, tonic: 50, scale: 'dor', prog: [0, 6, 0, 4], dv: 0.4,
    pad: { wave: 'triangle', vol: 0.16, lp: 900, att: 0.3 },
    bass: { wave: 'triangle', vol: 0.4, lp: 600, seq: 'r . . . . . . . f . . . . . . .' },
    drums: { k: 'x.....x.........', t: '........x...x...' },
    lead: { vol: 0.24, oct: 7, seq: [
      '0 . 2 . 3 . 4 . 3 . 2 . 0 - . .',
      '6 . 5 . 4 . 5 . 6 - - . . . . .',
      '7 . 6 . 4 . 3 . 4 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
  // 18 MIRADOR DE LOS GLOBOS: celesta que sube y flota como un globo
  cancionSitio('mirador', { gana: 1.8, inst: 'celesta', bpm: 98, tonic: 55, scale: 'lid', prog: [0, 1, 3, 4], dv: 0.3,
    pad: { wave: 'sine', vol: 0.24, lp: 1100, att: 0.5 },
    bass: { wave: 'sine', vol: 0.4, seq: 'r . . . . . . . f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1600, oct: 7, gate: 0.4, seq: '0 . . 1 . . 2 . . 3 . . 2 . . .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 2 . 4 . 6 . 7 - - . . . . .',
      '6 . 4 . 3 . 4 . 6 - - . . . . .',
      '7 . 8 . 9 . 11 . 10 - - . 9 . . .',
      '7 . 6 . 4 . 2 . 4 - - - . . . .'] } });
  // 19 CAMPO DE LAVANDA: acordeón de pueblo francés, dulce
  cancionSitio('lavanda', { gana: 2.26, inst: 'acordeon', bpm: 112, tonic: 52, scale: 'min', prog: [0, 3, 6, 4], dv: 0.35,
    pad: { wave: 'triangle', vol: 0.1, lp: 1000, att: 0.05 },
    bass: { wave: 'triangle', vol: 0.45, lp: 600, seq: 'r . . . f . . . r . . . f . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1400, oct: 0, gate: 0.3, seq: '. . 1 2 . . 1 2 . . 1 2 . . 1 2' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.18, oct: 7, seq: [
      '4 . 3 4 5 . 4 . 2 - - . . . . .',
      '5 . 4 5 6 . 5 . 3 - - . . . . .',
      '6 . 5 6 7 . 6 . 4 . 2 . 6 - . .',
      '4 . 3 . 1 . 3 . 4 - - - . . . .'] } });
  // 20 CASCADA ARCOÍRIS: arpa en cascada, el gran final de la región
  cancionSitio('cascada', { gana: 1.7, inst: 'arpa', bpm: 104, tonic: 53, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.5,
    pad: { wave: 'triangle', vol: 0.24, lp: 1300, att: 0.4 },
    bass: { wave: 'sine', vol: 0.48, seq: 'r . . . . . . r f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.06, lp: 1900, oct: 7, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 3 2 1 0' },
    drums: { k: 'x.......x.......', t: '..............x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '7 - . 6 4 . 7 . 9 - - . 8 . 7 .',
      '8 - . 7 6 . 4 . 6 - - . . . . .',
      '7 - . 9 11 . 9 . 7 - . . 5 . 4 .',
      '6 - . 7 8 . 9 . 7 - - - . . . .'] } });
})();

;
// Fans Of · CANCIONES DE SITIOS (3; nacieron para los mundos de la región 3 de Fans of Pop, «Mundo Píxel», mundos 21 a 30, tarea 620, ADR 364): una por
// sitio, hecha por código con el instrumento chip suave (instrumentos.js) para que suene a videojuego antiguo sin chirriar. Sin ambiente: el sonido ya
// dice dónde estás. Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet. Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const suave = (vol = 0.13) => ({ wave: 'triangle', vol, lp: 1200, att: 0.2 });
  // 21 CUEVA DE CRISTALES: dórica, con un arpeggio que gotea como los cristales
  cancionSitio('cueva', { gana: 2.0, inst: 'chip', bpm: 116, tonic: 57, scale: 'dor', prog: [0, 5, 3, 4], dv: 0.4, pad: suave(),
    bass: { wave: 'triangle', vol: 0.4, lp: 800, seq: 'r . r . f . r . r . r . f . r .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 2400, oct: 0, gate: 0.3, seq: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1' },
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . 6 . 7 . 6 4 2 - . . 4 . . .',
      '5 . 7 . 9 . 7 5 4 - - . . . . .',
      '7 . 6 . 4 . 2 . 4 . 6 . 7 - . .',
      '9 . 7 . 6 4 2 . 4 - - - . . . .'] } });
  // 22 SELVA DE LOS TUCANES: mixolidia saltarina, con tambores que van y vienen
  cancionSitio('selva', { gana: 1.7, inst: 'chip', bpm: 128, tonic: 55, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.45, pad: suave(0.11),
    bass: { wave: 'triangle', vol: 0.42, lp: 800, seq: 'r . . r . . f . r . . r . . f .' },
    drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 2 4 . 2 4 . 5 4 2 . 0 . . .',
      '4 . 5 6 . 5 4 . 2 - . . 4 . . .',
      '7 . 6 4 . 2 4 . 5 . 4 . 2 . 0 .',
      '2 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 23 OASIS DEL DESIERTO: menor armónica, lenta, como una caravana
  cancionSitio('desierto', { gana: 2.38, inst: 'chip', bpm: 100, tonic: 57, scale: 'hmin', prog: [0, 0, 5, 4], dv: 0.4, pad: suave(0.12),
    bass: { wave: 'triangle', vol: 0.4, lp: 700, seq: 'r . . . . . r . f . . . . . . .' },
    drums: { k: 'x.....x...x.....', t: '........x.......' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 - 5 . 6 . 5 4 3 - . . 4 . . .',
      '2 . 3 4 3 . 2 1 0 - - . . . . .',
      '4 . 6 . 7 - 6 5 4 . 3 . 4 - . .',
      '6 . 5 4 3 . 1 . 0 - - - . . . .'] } });
  // 24 VOLCÁN DE GOMINOLA: menor y con prisa, el bajo burbujea como la lava
  cancionSitio('volcan', { gana: 1.5, inst: 'chip', bpm: 136, tonic: 52, scale: 'min', prog: [0, 5, 6, 4], dv: 0.5, pad: suave(0.1),
    bass: { wave: 'triangle', vol: 0.4, lp: 900, seq: 'r r o r r r o r r r o r f f o f' },
    drums: { k: 'x...x...x...x...', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '7 . . 6 7 . 4 . . . 2 . 4 . . .',
      '5 . . 4 5 . 2 . . . 0 . 2 . . .',
      '7 . 9 . 7 . 6 . 4 . 6 . 7 . . .',
      '4 . 2 . 4 . 6 . 7 - - - . . . .'] } });
  // 25 MONTAÑA DE LA AURORA: lidia y despacio, notas largas que flotan como la aurora
  cancionSitio('aurora', { gana: 3.1, inst: 'chip', bpm: 92, tonic: 60, scale: 'lid', prog: [0, 1, 0, 4], dv: 0.3, pad: suave(0.15),
    bass: { wave: 'triangle', vol: 0.36, lp: 600, seq: 'r . . . . . . . f . . . . . . .' },
    arp: { wave: 'triangle', vol: 0.05, lp: 2000, oct: 7, gate: 0.4, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .' },
    drums: { k: 'x...............' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 - - . 3 - 4 . 7 - - - . . . .',
      '6 - - . 4 - 3 . 4 - - - . . . .',
      '7 - . 8 9 - . 7 6 - 4 - . . . .',
      '3 - 4 - 2 - 0 - - - - - . . . .'] } });
  // 26 ISLA DEL TESORO: mayor y con andares de pirata (corchea con puntillo)
  cancionSitio('tesoro', { gana: 1.9, inst: 'chip', bpm: 120, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.45, pad: suave(0.11),
    bass: { wave: 'triangle', vol: 0.42, lp: 800, seq: 'r . . f . . r . r . . f . . r .' },
    drums: { k: 'x.....x.x.....x.', t: '....x.......x...' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . . 2 4 . . 4 5 . 4 . 2 . . .',
      '4 . . 5 7 . . 7 6 . 5 . 4 . . .',
      '7 . . 6 5 . . 4 2 . . 4 5 . 4 .',
      '2 . . 1 0 . 2 . 0 - - . . . . .'] } });
  // 27 FÁBRICA DE JUGUETES: mayor, alegre y mecánica, como un muñeco de cuerda
  cancionSitio('juguetes', { gana: 1.9, inst: 'chip', bpm: 132, tonic: 60, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.4, pad: suave(0.1),
    bass: { wave: 'triangle', vol: 0.4, lp: 800, seq: 'r . f . r . f . r . f . r . f .' },
    arp: { wave: 'triangle', vol: 0.04, lp: 2600, oct: 7, gate: 0.25, seq: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1' },
    drums: { k: 'x.......x.......', t: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    lead: { vol: 0.2, oct: 7, seq: [
      '4 . 4 . 5 . 7 . 7 . 5 . 4 . 2 .',
      '0 . 0 . 2 . 4 . 4 . . 2 2 - . .',
      '4 . 4 . 5 . 7 . 7 . 5 . 4 . 2 .',
      '0 . 0 . 2 . 4 . 2 . . 0 0 - . .'] } });
  // 28 BIBLIOTECA MÁGICA: dórica y misteriosa, como pasar páginas de un libro de hechizos
  cancionSitio('biblioteca', { gana: 2.65, inst: 'chip', bpm: 92, tonic: 58, scale: 'dor', prog: [0, 3, 0, 4], dv: 0.3, pad: suave(0.15),
    bass: { wave: 'triangle', vol: 0.38, lp: 600, seq: 'r . . . r . . . f . . . r . . .' },
    arp: { wave: 'triangle', vol: 0.045, lp: 1800, oct: 0, gate: 0.4, seq: '0 . 1 . 2 . 3 . 2 . 1 . 0 . 1 .' },
    drums: { k: 'x.......x.......' },
    lead: { vol: 0.2, oct: 7, seq: [
      '2 . 4 . 5 - . 4 2 - . . . . . .',
      '5 . 6 . 7 - . 6 4 - . . . . . .',
      '7 . 6 . 5 . 4 . 5 . 4 . 2 - . .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 29 SALÓN RECREATIVO: pentatónica y a toda velocidad, como una máquina con monedas
  cancionSitio('arcade', { gana: 1.64, inst: 'chip', bpm: 144, tonic: 57, scale: 'penta', prog: [0, 3, 1, 4], dv: 0.5, pad: suave(0.09),
    bass: { wave: 'triangle', vol: 0.4, lp: 1000, seq: 'r . o . r . o . r . o . f . o .' },
    drums: { k: 'x...x...x...x...', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.2, oct: 5, seq: [
      '0 2 4 . 5 . 4 2 3 . 2 . 0 . . .',
      '2 4 5 . 7 . 5 4 5 - . . . . . .',
      '7 . 5 . 4 . 5 . 7 . 8 . 9 - . .',
      '7 5 4 2 4 . 2 . 0 - - - . . . .'] } });
  // 30 CASTILLO PÍXEL: mayor y solemne, una fanfarria para el rey (el jefazo de la región)
  cancionSitio('castillo', { gana: 1.84, inst: 'chip', bpm: 112, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.5, pad: suave(0.13), crash: true,
    bass: { wave: 'triangle', vol: 0.42, lp: 800, seq: 'r . . r r . . . f . . f f . . .' },
    drums: { k: 'x.......x.......', t: '....x.......x.xx' },
    lead: { vol: 0.22, oct: 7, seq: [
      '0 . 0 0 4 - . . 4 . 4 4 7 - . .',
      '5 . 4 . 2 . 4 . 5 - - . . . . .',
      '7 . 7 7 9 - . . 7 . 5 . 4 - . .',
      '2 . 4 . 2 . 1 . 0 - - - . . . .'] } });
})();

;
// Fans Of · CANCIONES DE SITIOS (4; nacieron para los mundos de la región 4 de Fans of Pop, «Espacio Profundo», mundos 31 a 40, tarea 750, ADR 379): una
// por sitio, hecha por código con el instrumento cristal de estrellas (instrumentos.js): campanitas largas que flotan. Sin ambiente: el eco del cristal
// ya suena a espacio. Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet. Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const colchon = (vol = 0.2) => ({ wave: 'triangle', vol, lp: 900, att: 0.9 });
  const bajo = (seq, vol = 0.4) => ({ wave: 'sine', vol, seq });
  const brillo = (seq, vol = 0.05) => ({ wave: 'sine', vol, lp: 2200, oct: 7, gate: 0.5, seq });
  // 31 NEBULOSA DE ALGODÓN: lidia y lenta, como flotar entre nubes de colores (la muestra que eligió Pepins)
  cancionSitio('nebulosa', { gana: 1.72, inst: 'cristal', bpm: 92, tonic: 50, scale: 'lid', prog: [0, 1, 4, 5], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: brillo('0 2 1 2 0 2 1 2 0 2 1 2 0 2 1 2'),
    drums: { k: 'x...............', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '2 - - 4 . 5 - - 4 . 2 - - - . .',
      '1 - - 2 . 4 - - 2 . 1 - 0 - . .',
      '4 - - 5 . 7 - - 6 . 4 - - 2 . .',
      '5 - 4 - 2 - 1 - 2 - - - - - . .'] } });
  // 32 PLANETA DE LOS ANILLOS: mayor, que da vueltas (la melodía gira alrededor de la misma nota)
  cancionSitio('anillos', { gana: 1.55, inst: 'cristal', bpm: 104, tonic: 53, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(0.18),
    bass: bajo('r . . . r . . . f . . . r . . .'), arp: brillo('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 . 5 . 4 . 2 . 4 - - . 7 . . .',
      '6 . 5 . 4 . 5 . 2 - - - . . . .',
      '4 . 5 . 7 . 9 . 7 . 5 . 4 - . .',
      '2 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 33 LLUVIA DE METEORITOS: menor y con prisa, notas que caen de arriba abajo
  cancionSitio('meteoritos', { gana: 1.32, inst: 'cristal', bpm: 124, tonic: 52, scale: 'min', prog: [0, 5, 6, 4], dv: 0.45, pad: colchon(0.16),
    bass: bajo('r . r . f . r . r . r . f . o .', 0.38), arp: brillo('3 2 1 0 3 2 1 0 3 2 1 0 3 2 1 0', 0.045),
    drums: { k: 'x...x...x...x...', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '9 . 7 . 6 . 4 . 2 - . . 4 . . .',
      '7 . 6 . 4 . 2 . 1 - - . . . . .',
      '9 . 8 . 7 . 6 . 4 . 2 . 4 - . .',
      '6 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 34 ESTACIÓN ORBITAL: mixolidia y ordenada, como una máquina que hace bip con calma
  cancionSitio('estacion', { gana: 1.46, inst: 'cristal', bpm: 112, tonic: 48, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4, pad: colchon(0.17),
    bass: bajo('r . . r . . r . f . . f . . r .'), arp: brillo('0 . 2 . 1 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x..x....x..x....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 0 . 4 . 4 . 5 . 4 . 2 - . .',
      '1 . 1 . 2 . 4 . 2 - - . . . . .',
      '7 . 7 . 6 . 4 . 5 . 6 . 7 - . .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 35 COMETA HELADO: dórica fría y lenta, con notas largas como una estela
  cancionSitio('cometa', { gana: 1.61, inst: 'cristal', bpm: 88, tonic: 57, scale: 'dor', prog: [0, 3, 5, 4], dv: 0.38, pad: colchon(0.2),
    bass: bajo('r . . . . . . . r . . . f . . .'), arp: brillo('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1', 0.04),
    drums: { k: 'x...............', t: '............x...' },
    lead: { vol: 0.21, oct: 7, seq: [
      '7 - - - 6 - 4 - 6 - - - . . . .',
      '5 - - - 4 - 2 - 4 - - - . . . .',
      '7 - - - 9 - 7 - 6 - 4 - 2 - . .',
      '3 - - - 2 - 1 - 0 - - - . . . .'] } });
  // 36 ASTEROIDES DE GOMINOLA: mayor y saltarina, rebota como una gominola
  cancionSitio('asteroides', { gana: 1.27, inst: 'cristal', bpm: 132, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.45, pad: colchon(0.15),
    bass: bajo('r . f . r . f . r . f . r . o .', 0.38), arp: brillo('0 2 0 2 1 3 1 3 0 2 0 2 1 3 1 3', 0.045),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 4 . 2 . 4 . 7 . 4 . 2 . . .',
      '3 . 5 . 4 . 5 . 2 - . . . . . .',
      '4 . 7 . 5 . 7 . 9 . 7 . 4 . . .',
      '5 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 37 AGUJEROS GEMELOS: menor armónica y misteriosa; la segunda mitad responde a la primera, como los dos agujeros
  cancionSitio('agujero', { gana: 1.59, inst: 'cristal', bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 0, 4], dv: 0.4, pad: colchon(0.19),
    bass: bajo('r . . . . . r . r . . . . . f .'), arp: brillo('0 . 1 . 2 . 3 . 0 . 1 . 2 . 3 .', 0.045),
    drums: { k: 'x.......x.......', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 - 3 . 4 . 6 - 4 - 3 . 4 . 6 -',
      '2 - 1 . 2 . 4 - 2 - 1 . 0 - . .',
      '7 - 6 . 7 . 9 - 7 - 6 . 7 . 9 -',
      '6 - 4 . 3 . 1 - 0 - - - . . . .'] } });
  // 38 GALAXIA DE PIRULETA: lidia dulce y con giros, como la espiral de una piruleta
  cancionSitio('galaxia', { gana: 1.39, inst: 'cristal', bpm: 116, tonic: 53, scale: 'lid', prog: [0, 1, 5, 4], dv: 0.42, pad: colchon(0.17),
    bass: bajo('r . . r . . f . r . . r . . f .'), arp: brillo('0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3'),
    drums: { k: 'x..x..x.x..x..x.', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 3 . 4 . 6 . 7 - . .',
      '6 . 4 . 3 . 4 . 2 - - . . . . .',
      '7 . 9 . 7 . 6 . 4 . 3 . 4 - . .',
      '3 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 39 JARDÍN DE ESTRELLAS: pentatónica tranquila, como regar flores que brillan
  cancionSitio('jardin-estrellas', { gana: 1.48, inst: 'cristal', bpm: 100, tonic: 55, scale: 'penta', prog: [0, 3, 4, 2], dv: 0.4, pad: colchon(0.19),
    bass: bajo('r . . . f . . . r . . . f . . .'), arp: brillo('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3', 0.045),
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 7, seq: [
      '2 . 3 . 4 - 3 . 2 . 1 . 2 - . .',
      '3 . 4 . 5 - 4 . 3 - - . . . . .',
      '5 . 6 . 7 - 6 . 5 . 4 . 3 - . .',
      '2 . 1 . 2 . 1 . 0 - - - . . . .'] } });
  // 40 PORTAL DE LAS CONSTELACIONES: el final, menor y solemne, que acaba subiendo hacia el portal
  cancionSitio('portal', { gana: 1.45, inst: 'cristal', bpm: 108, tonic: 50, scale: 'min', prog: [0, 5, 3, 4], dv: 0.45, pad: colchon(0.18),
    bass: bajo('r . . r . . r . f . . f . . o .', 0.4), arp: brillo('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x.......x..x....', t: '....x.......x...', h: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - . 2 . 4 - . 2 . 4 . 7 - . .',
      '6 - . 4 . 2 - . 4 - - . . . . .',
      '4 - . 6 . 7 - . 9 . 7 . 6 - . .',
      '7 . 9 . 11 - - . 14 - - - . . . .'] } });
})();

;
// Fans Of · CANCIONES DE SITIOS (5; nacieron para los mundos de la región 5 de Fans of Pop, «Pueblo de las Estaciones», mundos 41 a 50, tarea 951): una por
// sitio, hecha por código con la caja de música (instrumentos.js, `cajita`). Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet.
// Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const colchon = (vol = 0.18) => ({ wave: 'triangle', vol, lp: 900, att: 0.7 });
  const bajo = seq => ({ wave: 'sine', vol: 0.4, seq });
  const arpegio = seq => ({ wave: 'sine', vol: 0.05, lp: 2200, oct: 7, gate: 0.5, seq });
  // 41 VALLE NEVADO: mayor y quieta, como copos que caen
  cancionSitio('nevada', { gana: 1.5, inst: 'cajita', bpm: 90, tonic: 55, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
    drums: { k: 'x...............', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '7 . . 4 . . 2 . 4 - - . . . . .',
      '5 . . 4 . . 2 . 1 - - . . . . .',
      '7 . . 9 . . 7 . 4 . 5 . 4 - . .',
      '2 . 1 . 2 . 4 . 0 - - - . . . .'] } });
  // 42 FÁBRICA DE CHOCOLATE: mixolidia y con vaivén, la máquina que remueve
  cancionSitio('chocolate', { gana: 1.45, inst: 'cajita', bpm: 108, tonic: 50, scale: 'mix', prog: [0, 6, 3, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3'),
    drums: { k: 'x..x....x..x....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 2 . 6 - 4 - 2 . . .',
      '1 . 3 . 5 . 3 . 4 - - . . . . .',
      '4 . 6 . 7 . 6 . 4 . 2 . 4 - . .',
      '6 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 43 TORRE DE LOS RELOJES: tic tac parejo y melodía que da la hora
  cancionSitio('relojes', { gana: 1.45, inst: 'cajita', bpm: 120, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 . 2 . 1 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x.......x.......', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 . 2 . 4 . 2 . 7 - . . . . . .',
      '4 . 2 . 4 . 2 . 6 - . . . . . .',
      '7 . 6 . 5 . 4 . 3 . 2 . 1 . . .',
      '2 . 4 . 2 . 4 . 0 - - - . . . .'] } });
  // 44 PLAZA DEL CARRUSEL: feria dando vueltas, la melodía sube y baja como un caballito
  cancionSitio('carrusel', { gana: 1.3, inst: 'cajita', bpm: 126, tonic: 53, scale: 'lid', prog: [0, 1, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 7 . 4 . 2 . 4 . 2 .',
      '1 . 3 . 5 . 8 . 5 . 3 . 5 . 3 .',
      '4 . 6 . 9 . 11 . 9 . 6 . 4 . . .',
      '7 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 45 JARDÍN DEL TÉ: pentatónica calmada, una taza al sol
  cancionSitio('te', { gana: 1.5, inst: 'cajita', bpm: 86, tonic: 57, scale: 'penta', prog: [0, 3, 4, 2], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
    drums: { k: 'x...............', t: '............x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 - - . 3 . 2 . 3 - - . . . . .',
      '2 - - . 1 . 0 . 1 - - . . . . .',
      '4 - 5 . 7 - 5 . 4 . 3 . 4 - . .',
      '3 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 46 GRANJA AMAPOLA: mayor y campestre, a saltitos
  cancionSitio('granja', { gana: 1.35, inst: 'cajita', bpm: 116, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3'),
    drums: { k: 'x...x...x...x...', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 4 . 0 . 4 . 7 . 4 . 2 - . .',
      '3 . 5 . 3 . 5 . 4 - - . . . . .',
      '4 . 6 . 7 . 9 . 7 . 6 . 4 - . .',
      '5 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 47 BOSQUE DE OTOÑO: dórica cálida, hojas que dan vueltas
  cancionSitio('otono', { gana: 1.5, inst: 'cajita', bpm: 94, tonic: 50, scale: 'dor', prog: [0, 3, 5, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 . 2 . 1 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x.......x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '7 - . 5 . 4 - . 2 . 4 - . . . .',
      '5 - . 4 . 2 - . 1 . 2 - . . . .',
      '4 - . 5 . 7 - . 9 . 7 . 5 - . .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 48 COLINAS DE LA LUNA: nana lenta en menor
  cancionSitio('luna', { gana: 1.6, inst: 'cajita', bpm: 76, tonic: 55, scale: 'min', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 1'),
    drums: { k: 'x...............', t: '........x.......' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 - - - 2 - 4 - 7 - - - . . . .',
      '6 - - - 4 - 2 - 4 - - - . . . .',
      '7 - - - 9 - 7 - 6 - 4 - 2 - . .',
      '3 - - - 2 - 1 - 0 - - - . . . .'] } });
  // 49 PLAYA DE LAS COMETAS: ligera y alegre, con aire
  cancionSitio('cometas', { gana: 1.35, inst: 'cajita', bpm: 112, tonic: 57, scale: 'lid', prog: [0, 4, 1, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
    drums: { k: 'x..x..x.x..x..x.', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '2 . 4 . 7 - 6 . 4 . 6 . 7 - . .',
      '4 . 6 . 9 - 7 . 6 - - . . . . .',
      '7 . 9 . 11 - 9 . 7 . 6 . 4 - . .',
      '6 . 4 . 3 . 4 . 2 - - - . . . .'] } });
  // 50 GRAN ÁRBOL DE LAS ESTACIONES: el final, amplio, pasa por las cuatro estaciones y sube
  cancionSitio('arbol', { gana: 1.4, inst: 'cajita', bpm: 104, tonic: 52, scale: 'mix', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3'),
    drums: { k: 'x.......x..x....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - . 4 . 7 - . 4 . 7 . 9 - . .',
      '8 - . 7 . 5 - . 7 - - . . . . .',
      '4 - . 7 . 9 - . 11 . 9 . 7 - . .',
      '9 . 11 . 12 - - . 14 - - - . . . .'] } });
})();

;
// Fans Of · CANCIONES DE SITIOS (6; nacieron para los mundos 51 a 60 de Fans of Pop, región «Mundo Fans Of», tarea 744): una por sitio, hecha por
// código con la caja de música (instrumentos.js, `cajita`). Quedan en TRACKS como 'mundo-<clave>' y cualquier juego las toca con musicSet.
// Las notas, como en core/js/serie/canciones.js.
'use strict';
(() => {
  const colchon = (vol = 0.18) => ({ wave: 'triangle', vol, lp: 900, att: 0.7 });
  const bajo = seq => ({ wave: 'sine', vol: 0.4, seq });
  const arpegio = seq => ({ wave: 'sine', vol: 0.05, lp: 2200, oct: 7, gate: 0.5, seq });
  // 51 ESTACIÓN DE LOS COLADOS: menor y de puntillas, alguien que se cuela
  cancionSitio('colados', { gana: 1.45, inst: 'cajita', bpm: 96, tonic: 53, scale: 'dor', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 . 1 . 2 . 1 . 0 . 1 . 3 . 1 .'),
    drums: { k: 'x.......x.......', t: '....x.......x.x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . . 2 . . 4 . . 2 . . 0 . . .',
      '3 . . 5 . . 7 . 5 - . . . . . .',
      '4 . 2 . 4 . 6 . 7 - - . . . . .',
      '6 . 4 . 2 . 1 . 0 - - - . . . .'] } });
  // 52 ARCHIVO DEL PAPELEO: mayor y ordenada, uno, dos y tres sellos
  cancionSitio('archivo', { gana: 1.45, inst: 'cajita', bpm: 112, tonic: 55, scale: 'maj', prog: [0, 5, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . . . f . . . . . . .'), arp: arpegio('0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3'),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 1 . 2 - . . 2 . 3 . 4 - . .',
      '5 . 4 . 3 - . . 2 . 1 . 0 - . .',
      '3 . 4 . 5 - . . 5 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
  // 53 CHATARRERÍA ESPACIAL: a saltos y metálica, la grúa que coge y suelta
  cancionSitio('chatarra', { gana: 1.45, inst: 'cajita', bpm: 104, tonic: 50, scale: 'dor', prog: [0, 4, 3, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . f . . r . . . f . . . . .'), arp: arpegio('0 . 2 . 0 . 3 . 0 . 2 . 1 . 3 .'),
    drums: { k: 'x.....x.x.......', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 14, seq: [
      '4 . 0 . 4 . 0 . 5 - 4 . 2 - . .',
      '3 . 0 . 3 . 0 . 4 - 3 . 1 - . .',
      '2 . 4 . 7 - - . 6 . 4 . 2 - . .',
      '1 . 2 . 4 . 2 . 0 - - - . . . .'] } });
  // 54 ALTAR DE LAS RUNAS: marcha menor y solemne, que abre al final
  cancionSitio('altar', { gana: 1.45, inst: 'cajita', bpm: 88, tonic: 52, scale: 'min', prog: [0, 5, 6, 0], dv: 0.4, pad: colchon(0.22),
    bass: bajo('r . . . r . . . f . . . f . . .'), arp: arpegio('0 . . 1 . . 2 . 0 . . 2 . . 3 .'),
    drums: { k: 'x.......x.......', t: '......x.......xx' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - - . 0 . 2 . 4 - - - . . . .',
      '5 - - . 4 . 2 . 3 - - - . . . .',
      '6 - - . 4 . 6 . 7 - - - . . . .',
      '4 . 2 . 3 . 1 . 0 - - - - . . .'] } });
  // 55 CIRCUITO DE LOS KARTS: mayor y a todo gas, con un derrape al final de cada vuelta
  cancionSitio('circuito', { gana: 1.45, inst: 'cajita', bpm: 128, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . f . r . f . r . f . r . f .'), arp: arpegio('0 . 2 . 1 . 2 . 0 . 2 . 1 . 2 .'),
    drums: { k: 'x...x...x...x...', t: '..x...x...x...xx' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 2 . 4 . 4 . 5 . 4 . 2 - . .',
      '3 . 5 . 7 . 7 . 6 . 5 . 3 - . .',
      '4 . 6 . 7 - 6 . 4 . 6 . 7 - . .',
      '4 . 3 . 2 . 1 . 0 - - - . . . .'] } });
  // 56 PRADERA DE LA HORDA: marcha alegre de oficina que va a más, como quien sube de nivel
  cancionSitio('horda', { gana: 1.45, inst: 'cajita', bpm: 108, tonic: 53, scale: 'maj', prog: [0, 4, 5, 3], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . f . . . r . . . f . . .'), arp: arpegio('0 . 1 . 2 . 3 . 0 . 1 . 2 . 3 .'),
    drums: { k: 'x...x...x...x...', t: '....x.......x.x.' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 . 0 . 2 . . . 1 . 1 . 3 . . .',
      '2 . 2 . 4 . . . 3 . 3 . 5 . . .',
      '4 . 4 . 6 . . . 5 . 5 . 7 . . .',
      '7 . 6 . 4 . 2 . 0 - - - . . . .'] } });
  // 57 CIELO DE LAS ISLAS: ligera y flotante; cada frase se contesta a sí misma, como en espejo
  cancionSitio('cielo', { gana: 1.45, inst: 'cajita', bpm: 96, tonic: 60, scale: 'maj', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . . . f . r . . . . . f .'), arp: arpegio('0 . 2 . 3 . 2 . 0 . 2 . 3 . 2 .'),
    drums: { t: '..x...x...x...x.' },
    lead: { vol: 0.21, oct: 7, seq: [
      '4 . 5 . 7 - - . 7 . 5 . 4 - - .',
      '3 . 4 . 5 - - . 5 . 4 . 3 - - .',
      '4 . 5 . 7 - - . 9 . 7 . 5 - - .',
      '4 . 2 . 1 . 2 . 0 - - - . . . .'] } });
  // 58 TABLERO DE LA SERPIENTE: menor con truco de encantador, serpentea sin parar
  cancionSitio('serpiente', { gana: 1.45, inst: 'cajita', bpm: 112, tonic: 57, scale: 'min', prog: [0, 3, 4, 0], dv: 0.4, pad: colchon(),
    bass: bajo('r . . r f . . . r . . r f . . .'), arp: arpegio('0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .'),
    drums: { k: 'x.....x.x.......', t: '....x.......x.x.' },
    lead: { vol: 0.21, oct: 7, seq: [
      '0 1 2 . 4 . 2 . 3 2 1 . 0 - . .',
      '3 4 5 . 7 . 5 . 6 5 4 . 3 - . .',
      '4 5 6 . 7 . 6 . 5 4 3 . 2 - . .',
      '2 . 1 . 2 . 1 . 0 - - - . . . .'] } });
  // 59 LABERINTO DE LAS TORRES: juguetona y dando vueltas, que tuerce en cada esquina
  cancionSitio('laberinto', { gana: 1.45, inst: 'cajita', bpm: 116, tonic: 58, scale: 'dor', prog: [0, 3, 0, 4], dv: 0.4, pad: colchon(),
    bass: bajo('r . . . f . . . r . f . . . . .'), arp: arpegio('0 . 1 . 2 . 1 . 3 . 2 . 1 . 0 .'),
    drums: { k: 'x.......x.x.....', t: '....x.......x...' },
    lead: { vol: 0.21, oct: 7, seq: [
      '0 . 2 . 1 . 3 . 2 . 4 - . . . .',
      '3 . 5 . 4 . 6 . 5 . 7 - . . . .',
      '7 . 5 . 6 . 4 . 5 . 3 - . . . .',
      '4 . 2 . 3 . 1 . 0 - - - . . . .'] } });
  // 60 TORRE DEL JEFAZO: marcha de final de juego, en menor, con redoble y que acaba arriba
  cancionSitio('jefazo', { gana: 1.45, inst: 'cajita', bpm: 120, tonic: 50, scale: 'min', prog: [0, 5, 3, 4], dv: 0.45, pad: colchon(0.22),
    bass: bajo('r . r . f . r . r . r . f . f .'), arp: arpegio('0 1 2 1 0 1 2 1 0 1 3 1 0 1 2 1'),
    drums: { k: 'x...x...x...x...', t: '..x...x...xx..xx' },
    lead: { vol: 0.21, oct: 14, seq: [
      '0 - 0 . 4 - - . 2 . 3 . 4 - . .',
      '5 - 5 . 7 - - . 6 . 5 . 4 - . .',
      '3 - 4 . 5 - - . 7 . 6 . 5 - . .',
      '4 . 5 . 6 . 7 . 7 - - - . . . .'] } });
})();

;
// Fans Of · CANCIONES DE LOS MUNDOS EVENTO (ADR 299): como las de los sitios (canciones-1.js), una por mundo evento, hecha por código.
// Quedan en TRACKS como 'mundo-<clave>', con la clave del fondo del mundo sin «fondo-». Melodías propias, sin copiar ningún villancico.
'use strict';
(() => {
  // MUNDO DE NIEVE (evento de Navidad de Fans of Pop, tarea 857): campanillas de trineo con cascabel a contratiempo
  cancionSitio('nieve', { gana: 0.8, inst: 'campanillas', bpm: 132, tonic: 55, scale: 'maj', prog: [0, 3, 4, 0], swing: 0.1, dv: 0.4,
    pad: { wave: 'sine', vol: 0.22, lp: 1500, att: 0.2 },
    bass: { wave: 'sine', vol: 0.42, seq: 'r . . . f . . . r . . . f . o .' },
    arp: { wave: 'triangle', vol: 0.04, lp: 2000, oct: 14, gate: 0.3, seq: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .' },
    drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
    lead: { vol: 0.22, oct: 7, seq: [
      '4 . 4 . 5 . 7 . 6 . 4 . 2 . . .',
      '3 . 3 . 4 . 6 . 5 - - . . . . .',
      '4 . 5 . 7 . 9 . 8 . 7 . 5 . 7 .',
      '6 . 4 . 5 . 2 . 0 - - - . . . .'] } });
})();

;
// Fans of Pop · MEMORIA, LOS INSTRUMENTOS (tarea #141 fase 1): cada mundo suena con el suyo, hecho por código como la caja de música
// de siempre (js/comun/dibujo/sonidos.js): solo ondas suaves (seno y triángulo) con su envolvente, cortas y bonitas. Cada instrumento es una lista de
// parciales (el formato, en core/js/serie/musica-mundos/instrumentos.js). Qué instrumento tiene cada mundo lo dice PP_CFG.memoria.instrumentos.
'use strict';
const PP_INSTRUMENTOS = INSTRUMENTOS;   // los instrumentos están en core (core/js/serie/musica-mundos/instrumentos.js, ADR 299): cualquier juego puede usarlos
// toca la nota f (Hz) con el instrumento id, al volumen vol
function ppInstrumento(id, f, vol = 0.13) {
  if (!AC || sonidoApagado()) return;
  const I = PP_INSTRUMENTOS[id] || PP_INSTRUMENTOS.cajita, t = AC.currentTime + 0.01;
  let out = ppSalida(1);
  if (I.filtro) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = I.filtro; fl.connect(out); out = fl; }
  for (const [m, v, d, onda] of I.parciales) ppParcial(out, I, f * m, vol * v, d, onda, t);
}
// un parcial: una onda con su ataque, su caída y, si el instrumento lo pide, su deslizamiento y su vibrato
function ppParcial(out, I, f, v, d, onda, t) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = onda;
  o.frequency.setValueAtTime(f * (I.desliza || 1), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  if (I.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = I.vib; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + I.ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
}

;
// Fans of Pop · LA CANCIÓN DE CADA MUNDO (tarea 429, ADR 299): en el camino de un mundo y en sus niveles suena la suya en vez de la del menú.
// Las canciones están en core (core/js/serie/musica-mundos/, 'mundo-<clave>' en TRACKS); la clave es el fondo del mundo sin «fondo-»
// (así no depende del orden de los mundos). Para todos desde el 05-12-2026 (Pepins, tarea 624).
'use strict';
// el nombre de la canción de un fondo ('fondo-nieve' → 'mundo-nieve'), o null si no tiene
function ppCancionDeFondo(fondo) {
  const nombre = fondo ? 'mundo-' + fondo.replace(/^fondo-/, '') : null;
  return nombre && TRACKS[nombre] ? nombre : null;
}
// el nombre de la canción del mundo m (índice de PP_MUNDOS), o null si no tiene
function ppCancionDe(m) {
  const w = m == null ? null : PP_MUNDOS[m];
  return ppCancionDeFondo(w && w.fondo);
}
// lo que debe sonar: donde iba la del menú, la del mundo que está en pantalla (su camino o un nivel suyo; `pantalla` y `mundo` los da
// el bucle de js/principal.js con ppMundoEnPantalla). En el modo memoria no: allí hay que escuchar las notas del juego
// `fondo`: el de un nivel de mundo evento, que trae su canción aunque preste el índice de otro mundo (el Mundo de Nieve, tarea 857)
function ppMusicaDeAqui(quiere, pantalla, mundo, fondo = null) {
  const suya = pantalla === 'mapa' || pantalla === 'sala' || (pantalla === 'crea' && !!fondo);   // en «Crea tu nivel», solo la que se haya elegido
  if (quiere !== 'menu' || !suya) return quiere;
  return ppCancionDeFondo(fondo) || ppCancionDe(mundo) || quiere;
}

;
// Fans of Pop · SINTONÍA DE LA CORTINILLA (ADR 100, tarea #42): la presentación de la cortinilla de los duelos. Suena UNA vez (no es música de combate
// ni va en bucle): dos compases de 8 bits, unos 3 s, que acompañan a la animación; una llamada que sube, el golpe con el «VS» y un remate largo cuando
// sale el botón. Como el resto de la música de la serie es una partitura que toca el motor de core (core/js/serie/canciones.js), no un archivo.
'use strict';
(() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    popCortinilla: mk({
      bpm: 152, tonic: 57, scale: 'min', prog: [0, 4], once: true, dv: 1, crash: true,
      bass: { wave: 'square', vol: 0.36, lp: 700, seq: 'r . r . r . r . r r . r o - - -' },
      drums: { k: 'x...x...x.x.x...', s: '....x.......x...', h: 'x.x.x.x.x.x.....' },
      lead: { wave: 'square', vol: 0.2, lp: 3600, gate: 0.85, min: 0.06, oct: 7, up: 0, seq: [
        '7 7 . 7 9 . 11 . 14 - - - 11 . 14 .',
        '15 - - . 15 15 . 15 16 . 16 . 18 - - -'] } }),
  });
})();

;
// Fans of Pop · FORMAS: los dibujos de tablero de cada tamaño (3x3 a 10x10) (PP_FORMAS) y los propios de cada mundo (PP_FORMAS_MUNDO: conchas y peces
// en la Playa…; los mundos 11 a 20 de la región 2, de 7x7 a 10x10). Solo datos: el generador que los usa está en js/comun/mundos/niveles.js.
'use strict';
// --- formas de tablero ('#' = burbuja, '.' = hueco) ---
const PP_FORMAS = {
  3: [['###', '###', '###'], ['.#.', '###', '.#.'], ['#.#', '###', '#.#'], ['##.', '###', '.##']],
  4: [['####', '####', '####', '####'], ['.##.', '####', '####', '.##.'], ['#..#', '####', '####', '#..#'], ['##.#', '####', '####', '#.##'], ['.##.', '####', '.##.', '.##.']],
  5: [['.#.#.', '#####', '#####', '.###.', '..#..'],   // corazón
      ['..#..', '.###.', '#####', '.###.', '..#..'],   // diamante
      ['.###.', '#####', '#####', '#####', '.###.'],   // flor
      ['..#..', '#####', '.###.', '##.##', '#...#'],   // estrella
      ['#####', '#####', '#####', '#####', '#####'],
      ['#####', '#...#', '#.#.#', '#...#', '#####']],  // marco con centro
  6: [['######', '######', '######', '######', '######', '######'],
      ['.####.', '######', '######', '######', '######', '.####.'],   // cojín
      ['.##.##', '######', '######', '.####.', '..##..', '..##..'],   // corazón grande
      ['..##..', '.####.', '######', '######', '.####.', '..##..'],   // diamante grande
      ['##..##', '######', '.####.', '.####.', '######', '##..##'],   // lazo
      ['######', '#....#', '#.##.#', '#.##.#', '#....#', '######'],   // marco con centro
      ['.#..#.', '######', '######', '######', '.####.', '..##..']],  // gatito
  7: [['#######', '#######', '#######', '#######', '#######', '#######', '#######'],
      ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],   // rombo
      ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'],   // cruz gorda
      ['.#####.', '#######', '#######', '#######', '#######', '#######', '.#####.'],   // esquinas cortadas
      ['.#.#.#.', '#######', '.#####.', '#######', '.#####.', '#######', '.#.#.#.'],   // corona
      ['##...##', '#######', '.#####.', '..###..', '.#####.', '#######', '##...##'],   // pajarita
      ['#######', '#.....#', '#.###.#', '#.###.#', '#.###.#', '#.....#', '#######'],   // marco con centro
      ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#']],   // estrella de rayos
  8: [['########', '########', '########', '########', '########', '########', '########', '########'],   // lleno
      ['.######.', '########', '########', '########', '########', '########', '########', '.######.'],   // esquinas picadas
      ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'],   // esquinas cortadas
      ['...##...', '..####..', '.######.', '########', '########', '.######.', '..####..', '...##...'],   // esquinas muy cortadas
      ['..####..', '..####..', '########', '########', '########', '########', '..####..', '..####..'],   // cruz gorda
      ['########', '#......#', '#......#', '#..##..#', '#..##..#', '#......#', '#......#', '########']],   // marco con centro
  9: [['#########', '#########', '#########', '#########', '#########', '#########', '#########', '#########', '#########'],   // lleno
      ['.#######.', '#########', '#########', '#########', '#########', '#########', '#########', '#########', '.#######.'],   // esquinas picadas
      ['..#####..', '.#######.', '#########', '#########', '#########', '#########', '#########', '.#######.', '..#####..'],   // esquinas cortadas
      ['...###...', '..#####..', '.#######.', '#########', '#########', '#########', '.#######.', '..#####..', '...###...'],   // esquinas muy cortadas
      ['...###...', '...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...', '...###...'],   // cruz gorda
      ['#########', '#.......#', '#.......#', '#..##...#', '#..##...#', '#.......#', '#.......#', '#.......#', '#########']],   // marco con centro
  10: [['##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########'],   // lleno
      ['.########.', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '##########', '.########.'],   // esquinas picadas
      ['..######..', '.########.', '##########', '##########', '##########', '##########', '##########', '##########', '.########.', '..######..'],   // esquinas cortadas
      ['...####...', '..######..', '.########.', '##########', '##########', '##########', '##########', '.########.', '..######..', '...####...'],   // esquinas muy cortadas
      ['...####...', '...####...', '...####...', '##########', '##########', '##########', '##########', '...####...', '...####...', '...####...'],   // cruz gorda
      ['##########', '#........#', '#........#', '#........#', '#...##...#', '#...##...#', '#........#', '#........#', '#........#', '##########']],   // marco con centro
};
// LAS FORMAS DE CADA MUNDO (Daniel, 30-10-2026: «en la playa conchas, peces, pelotas… y así con
// cada mundo»): salen en la mayoría de sus niveles del mismo tamaño, y la primera es la del jefe. La bandeja sigue el borde (bandeja.js).
const PP_FORMAS_MUNDO = [
  { 5: [['.#.#.', '#####', '#####', '.###.', '..#..'],          // corazón
        ['##.##', '#####', '.###.', '#####', '##.##'],          // mariposa
        ['#.#.#', '#####', '#####', '.###.', '..#..'],          // tulipán
        ['.###.', '#####', '#####', '#####', '.###.']] },       // flor
  { 6: [['..##..', '.####.', '######', '######', '.####.', '.####.'],   // magdalena
        ['.####.', '######', '##..##', '##..##', '######', '.####.'],   // donut
        ['..##..', '######', '######', '######', '######', '######'],   // tarta con vela
        ['.#..#.', '######', '######', '######', '.####.', '..##..']] }, // galleta de gatito
  { 5: [['.###.', '#####', '.###.', '..#..', '..#..'],          // cucurucho pequeño
        ['.###.', '.###.', '.###.', '.###.', '..#..']],         // polo
    6: [['.####.', '######', '######', '.####.', '..##..', '..##..'],   // cucurucho de helado
        ['.####.', '.####.', '.####.', '.####.', '..##..', '..##..'],   // polo
        ['######', '######', '.####.', '..##..', '..##..', '.####.'],   // copa de helado
        ['..##..', '.####.', '######', '######', '######', '.####.']] }, // bola de helado
  { 5: [['.###.', '#####', '#####', '.###.', '.###.'],          // concha pequeña
        ['#.##.', '#####', '.####', '#####', '#.##.']],         // pez pequeño
    6: [['#.##.#', '######', '######', '.####.', '.####.', '..##..'],   // concha de vieira (abanico con muescas y punta abajo)
        ['#.###.', '######', '.#####', '.#####', '######', '#.###.'],   // pez
        ['.####.', '######', '######', '######', '######', '.####.'],   // pelota de playa
        ['..##..', '..##..', '######', '.####.', '.####.', '##..##']] }, // estrella de mar
  { 5: [['.###.', '#####', '#####', '.###.', '..#..']],         // globo pequeño
    6: [['.####.', '######', '######', '.####.', '..##..', '...#..'],   // globo
        ['######', '######', '.####.', '..##..', '..##..', '..##..'],   // algodón de azúcar
        ['#.##.#', '######', '######', '######', '######', '.####.'],   // corona del carrusel
        ['.####.', '######', '#.##.#', '######', '#.##.#', '######']] }, // noria
  { 6: [['.##...', '#####.', '######', '######', '######', '.####.'],   // nube
        ['.####.', '######', '##..##', '##..##', '##..##', '##..##'],   // arcoíris
        ['..##..', '..##..', '######', '.####.', '.####.', '##..##'],   // estrella
        ['.###..', '##....', '##....', '##....', '###...', '.####.']] }, // luna,
  { 5: [['.###.', '#####', '#####', '..#..', '.###.']],         // seta pequeña
    6: [['.####.', '######', '######', '..##..', '..##..', '.####.'],   // seta
        ['..##..', '.####.', '######', '######', '.####.', '..##..'],   // hoja
        ['#.##.#', '######', '.####.', '..##..', '.####.', '.#..#.'],   // hada
        ['..##..', '.####.', '######', '######', '..##..', '..##..']] }, // árbol
  { 5: [['#...#', '##.##', '#####', '.###.', '..#..']],         // cola de sirena
    6: [['.####.', '######', '######', '######', '#.##.#', '#.##.#'],   // pulpo
        ['..####', '.#####', '######', '######', '.#####', '..####'],   // ballena
        ['..##..', '######', '..##..', '..##..', '#.##.#', '######'],   // ancla
        ['.####.', '######', '######', '.####.', '.#..#.', '.#..#.']] }, // medusa
  { 5: [['.#.#.', '#####', '.###.', '#####', '.#.#.']],         // flor de cerezo pequeña
    6: [['.#..#.', '######', '.####.', '######', '######', '.#..#.'],   // flor de cerezo
        ['..##..', '######', '######', '######', '######', '..##..'],   // farolillo
        ['######', '######', '.####.', '.####.', '..##..', '..##..'],   // abanico
        ['#....#', '##..##', '######', '######', '######', '.####.']] }, // gatito de la suerte
  { 6: [['..##..', '.####.', '######', '######', '.####.', '..##..'],   // planeta
        ['..##..', '.####.', '.####.', '.####.', '######', '#.##.#'],   // cohete
        ['.###..', '####..', '###...', '###...', '####..', '.####.'],   // luna
        ['#.....', '##..##', '.#####', '..####', '..####', '...##.']] }, // estrella fugaz
  // REGIÓN 2, «Valle Arcoíris» (mundos 11 a 20; tarea 152, B2): cuatro formas por mundo y de su lado; la primera es la del jefe
  // mundo 11, Prado de las Mariposas
  { 7: [['##...##', '###.###', '#######', '.#####.', '..###..', '.##.##.', '##...##'],   // mariposa
        ['.##.##.', '#######', '.#####.', '#######', '.##.##.', '...#...', '..###..'],   // flor
        ['......#', '.....##', '##...##', '#######', '#######', '.#.#.#.', '.......'],   // oruga
        ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#']] },   // sol
  // mundo 12, Colina de los Molinos
  { 7: [['#.....#', '.#...#.', '..###..', '..###..', '.#####.', '.##.##.', '.##.##.'],   // molino
        ['...#...', '..###..', '.#.#.#.', '..###..', '.#.#.#.', '..###..', '...#...'],   // espiga
        ['..#.#..', '...#...', '.#####.', '#######', '#######', '#######', '.#####.'],   // saco de harina
        ['...#...', '..##...', '.####..', '...#...', '#######', '...#...', '..###..']] },   // veleta
  // mundo 13, Lago de los Nenúfares
  { 8: [['..####..', '.######.', '###..###', '###.####', '########', '########', '.######.', '..####..'],   // nenúfar
        ['.##..##.', '.##..##.', '########', '########', '.######.', '..####..', '.##..##.', '##....##'],   // rana
        ['...##...', '##.##.##', '########', '##.##.##', '...##...', '...##...', '...##...', '...##...'],   // libélula
        ['...##...', '...##...', '..####..', '.######.', '.######.', '########', '.######.', '..####..']] },   // gota
  // mundo 14, Huerto de las Fresas
  { 8: [['..#..#..', '...##...', '.######.', '########', '########', '.######.', '..####..', '...##...'],   // fresa
        ['.....###', '...#####', '..######', '.######.', '.#####..', '.####...', '#.##....', '#.......'],   // hoja
        ['..####..', '.#....#.', '#......#', '########', '########', '.######.', '.######.', '..####..'],   // cesta
        ['...##...', '..####..', '.##..##.', '########', '##.##.##', '########', '.######.', '..####..']] },   // mariquita
  // mundo 15, Campo de Girasoles
  { 8: [['.#.##.#.', '########', '.##..##.', '###..###', '.##..##.', '########', '.#.##.#.', '...##...'],   // girasol
        ['.##..##.', '.##..##.', '..####..', '.######.', '########', '.######.', '..####..', '...##...'],   // abeja
        ['...##...', '..####..', '.######.', '.######.', '.######.', '..####..', '..####..', '...##...'],   // semilla
        ['........', '...##...', '..####..', '..####..', '########', '########', '.######.', '........']] },   // sombrero de paja
  // mundo 16, Colmena Dorada
  { 9: [['...###...', '..#####..', '.#######.', '####.####', '###...###', '####.####', '.#######.', '..#####..', '...###...'],   // panal
        ['.#.#.#.#.', '.#######.', '..#####..', '###...###', '####.####', '.#######.', '..#####..', '...###...', '....#....'],   // abeja reina
        ['.#######.', '..#####..', '.#######.', '#########', '###.#.###', '###...###', '#########', '#########', '.#######.'],   // tarro de miel
        ['....#....', '...###...', '..#####..', '.#######.', '#########', '.#######.', '#########', '###...###', '#########']] },   // colmena
  // mundo 17, Puente de Piedra
  { 9: [['#.......#', '##.....##', '#########', '#########', '##..#..##', '#...#...#', '#...#...#', '#...#...#', '#########'],   // puente
        ['...###...', '.#######.', '###...###', '##.....##', '##.....##', '##.....##', '##.....##', '###...###', '###...###'],   // arco
        ['...####..', '.#######.', '#########', '#########', '#########', '.########', '.#######.', '..#####..', '.........'],   // piedra
        ['...####..', '..######.', '#.#######', '##.####.#', '#########', '##.######', '#.#######', '..######.', '...####..']] },   // pez
  // mundo 18, Mirador de los Globos
  { 10: [['...####...', '..######..', '.########.', '##########', '##########', '.########.', '..######..', '...#..#...', '...####...', '...####...'],   // globo
        ['..........', '...###....', '..#####.##', '.#########', '##########', '##########', '.########.', '..........', '....##....', '..#.##.#..'],   // nube
        ['....##....', '...####...', '..######..', '.########.', '##########', '.########.', '..######..', '...####...', '....##....', '.....##...'],   // cometa
        ['##......##', '###....###', '.###..###.', '..######..', '...####...', '..######..', '.########.', '..######..', '...#..#...', '..##..##..']] },   // pájaro
  // mundo 19, Campo de Lavanda
  { 10: [['.#..#..#..', '###.#.###.', '.#.###.#..', '###.#.###.', '.#.###.#..', '..#.#.#...', '...###....', '....#.....', '....#.....', '...###....'],   // lavanda
        ['.##.##.##.', '##########', '.########.', '..######..', '...####...', '....##....', '...####...', '....##....', '...#..#...', '..#....#..'],   // ramo
        ['###....###', '####..####', '##########', '.########.', '..######..', '..######..', '.###..###.', '###....###', '##......##', '#........#'],   // mariposa nocturna
        ['...#####..', '.#####....', '.####.....', '####......', '####......', '####......', '####......', '.####.....', '.#####....', '...#####..']] },   // luna
  // mundo 20, Cascada Arcoíris
  { 10: [['...####...', '.########.', '###....###', '##.####.##', '#.##..##.#', '#.#....#.#', '##..##..##', '#..#..#..#', '#..#..#..#', '#..#..#..#'],   // arcoíris
        ['##########', '##########', '.########.', '.#.####.#.', '.#.####.#.', '.#.####.#.', '.#.####.#.', '.########.', '##########', '.########.'],   // cascada
        ['#...##...#', '#..####..#', '##.####.##', '##########', '##########', '#.##..##.#', '##########', '##########', '.########.', '..........'],   // corona
        ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '##......##']] },   // estrella
];
// --- formas de RESERVA: solo se usan cuando un mundo ya ha gastado todas las demás, para que no repita tablero (ppNivel) ---
const PP_FORMAS_EXTRA = {
  3: [['###', '#.#', '###'], ['.##', '###', '##.'], ['###', '.#.', '###']],
  4: [['####', '#..#', '#..#', '####'], ['.###', '####', '####', '###.'], ['#.#.', '####', '####', '.#.#'], ['####', '.##.', '.##.', '####']],
  5: [['##.##', '#####', '.###.', '#####', '##.##'],   // lazo
      ['#...#', '##.##', '#####', '##.##', '#...#'],   // mariposa
      ['..#..', '.###.', '#####', '#####', '##.##'],   // casita
      ['##.##', '##.##', '#####', '##.##', '##.##'],   // puente
      ['..#..', '.###.', '#####', '#####', '.###.'],   // gota
      ['.###.', '#####', '#####', '.###.', '.#.#.'],   // medusa
      ['###..', '####.', '#####', '.####', '..###']],  // cinta
  6: [['.####.', '######', '##..##', '##..##', '######', '.####.'],   // rosquilla
      ['##..##', '######', '.####.', '.####.', '######', '##..##'],   // lazo grande
      ['..##..', '.####.', '######', '######', '.####.', '..##..'],   // rombo
      ['######', '.####.', '..##..', '..##..', '.####.', '######']],  // reloj de arena
  7: [['#######', '##...##', '#.###.#', '#.###.#', '#.###.#', '##...##', '#######'],   // aro
      ['..###..', '.#####.', '#######', '###.###', '#######', '.#####.', '..###..'],   // ojo
      ['#######', '.#####.', '..###..', '...#...', '..###..', '.#####.', '#######'],   // reloj de arena
      ['#.#.#.#', '#######', '.#####.', '#######', '.#####.', '#######', '#.#.#.#']],   // peineta
};

;
// Fans of Pop · FORMAS de la región 3 «Mundo Píxel» (tarea 614; docs/pop/region-3/formas.md): los 40 dibujos temáticos (cuatro por mundo, la primera es la del jefe),
// guardados una sola vez a 13x13 y encogidos a 11 y 12 tomando la casilla más cercana, y las formas sencillas (círculo, estrella…) calculadas para 11, 12 y 13.
// Rellena PP_FORMAS_MUNDO[20..29] y PP_FORMAS[11..13] al cargar (después de formas.js). Solo datos: el generador que los usa está en js/comun/mundos/niveles.js.
'use strict';
// las formas SENCILLAS por fórmula (u, v de -1 a 1 en el centro de cada casilla), también para la región 4 (formas-region4.js); el orden importa:
// el índice 5 es la estrella (jefe en difícil). ppDibujaFormula hace el dibujo n x n de una fórmula
const PP_SENCILLAS_FORMULAS = [
  (u, v) => u * u + v * v <= 1.05,                                                                      // círculo
  (u, v) => { const r = u * u + v * v; return r <= 1.05 && r >= 0.2; },                                // anillo
  (u, v) => v >= -0.95 && Math.abs(u) <= (v + 1.05) / 2,                                               // triángulo
  (u, v) => Math.abs(u) + Math.abs(v) <= 1.08,                                                         // rombo
  (u, v) => Math.abs(v) <= 0.92 && Math.abs(u) * 0.866 + Math.abs(v) * 0.5 <= 0.92,                    // hexágono
  (u, v) => { const a = Math.atan2(v, u) + Math.PI / 2, r = Math.hypot(u, v); return r <= 0.5 + 0.55 * Math.pow(Math.abs(Math.cos(a * 2.5)), 3) || r <= 0.48; },   // estrella
  (u, v) => { const x = u * 1.15, y = -v * 1.15 + 0.25; return Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y <= 0; },   // corazón
  (u, v) => Math.abs(u) <= 0.36 || Math.abs(v) <= 0.36,                                                // cruz
  (u, v) => !(Math.abs(u) > 0.2 && Math.abs(u) < 0.75 && Math.abs(v) > 0.2 && Math.abs(v) < 0.75),     // ventana
];
const PP_CUADRADO_FORMULA = () => true;   // solo en el 11x11 (al final)
const ppDibujaFormula = (f, n) => Array.from({ length: n }, (_, y) =>
  Array.from({ length: n }, (_, x) => (f((2 * x + 1) / n - 1, (2 * y + 1) / n - 1) ? '#' : '.')).join(''));
(function () {
  // --- los 40 dibujos a 13x13 ('#' = burbuja, '.' = hueco) ---
  const DIBUJOS = {
    'cristal': ['.....#.......', '....###...#..', '....###..###.', '...#####.###.', '...#####.###.', '.#.#####.###.', '###.#####.##.', '###.#####.#..', '.##.#####....', '..#########..', '.###########.', '#############', '#############'],
    'murciélago': ['.............', '.............', '#....#.#....#', '##...###...##', '###.#####.###', '#############', '#############', '.###########.', '..###.#.###..', '..##..#..##..', '...#.....#...', '.............', '.............'],
    'vagoneta': ['...#..#.#....', '..#########..', '#############', '#############', '.###########.', '.###########.', '..#########..', '..#########..', '...##...##...', '..####.####..', '..####.####..', '...##...##...', '#############'],
    'tucán': ['.............', '..####.......', '.######......', '.##.###......', '.###########.', '.############', '.#####.######', '.######......', '..######.....', '..#######....', '...#######...', '....######...', '.....##.##...'],
    'plátano': ['.............', '.............', '..........##.', '.........###.', '........####.', '.......####..', '......#####..', '.....#####...', '...######....', '.#######.....', '#######......', '.####........', '.............'],
    'cactus': ['.....###.....', '....#####....', '.##.#####....', '.##.#####.##.', '.##.#####.##.', '.########.##.', '..#######.##.', '....#######..', '....######...', '....#####....', '....#####....', '..#########..', '.###########.'],
    'palmera': ['.###.....###.', '#####...#####', '##.###.###.##', '#...#####...#', '.....###.....', '......##.....', '......##.....', '.....##......', '.....##......', '.....##......', '....####.....', '..########...', '.###########.'],
    'volcán': ['....#...#....', '...#.#.#.#...', '.....###.....', '.....###.....', '....#####....', '....#####....', '...#######...', '...#######...', '..#########..', '..#########..', '.###########.', '.###########.', '#############'],
    'dinosaurio': ['.......#####.', '......##.####', '......#######', '......####...', '.....#####...', '#...######...', '##.#######...', '.##########..', '..#########..', '...#######...', '....##..##...', '....##..##...', '...###.###...'],
    'montaña': ['.............', '.............', '...#.........', '..###........', '.#####...#...', '.#####..###..', '#######.###..', '#######.####.', '############.', '#############', '#############', '#############', '.............'],
    'iglú': ['.............', '.............', '....#####....', '..#########..', '.###########.', '.###########.', '#############', '#############', '#############', '#####...#####', '#####...#####', '#####...#####', '.............'],
    'cofre': ['.............', '..#########..', '.###########.', '#############', '#############', '#####...#####', '######.######', '#############', '#############', '#############', '#############', '#############', '.............'],
    'loro': ['....####.....', '...######....', '..##.####....', '.#######.....', '.######......', '..#######....', '..########...', '...########..', '...#########.', '....########.', '.....#####...', '......###....', '.....#.#.....'],
    'robot de cuerda': ['......#......', '....#####....', '....#.#.#....', '....#####....', '.....###.....', '.###########.', '##.#######.##', '##.#######.##', '...#######...', '...#######...', '...##...##...', '...##...##...', '..###...###..'],
    'osito': ['.##.......##.', '####.....####', '.###########.', '..#########..', '..##.###.##..', '..#########..', '..####.####..', '...#######...', '.###########.', '#############', '#############', '.####...####.', '.####...####.'],
    'libro': ['.............', '.............', '.####...####.', '######.######', '######.######', '######.######', '######.######', '######.######', '######.######', '######.######', '#############', '.....###.....', '.............'],
    'búho': ['.##.......##.', '.###.....###.', '.###########.', '###.#####.###', '##...###...##', '###.##.##.###', '.#####.#####.', '.###########.', '.###########.', '.###########.', '..#########..', '...#######...', '...##...##...'],
    'mando': ['.............', '.............', '..###...###..', '.###########.', '##.##########', '#...######.##', '##.######.#.#', '#############', '#####...#####', '####.....####', '.##.......##.', '.............', '.............'],
    'máquina recreativa': ['..#########..', '..#########..', '..##.....##..', '..##.....##..', '..##.....##..', '..#########..', '.###########.', '.##.#.#.####.', '.###########.', '..#########..', '..#########..', '..#########..', '..#########..'],
    'castillo': ['.............', '#.#.......#.#', '###..#.#..###', '###.#####.###', '###.#####.###', '#############', '#############', '###.#####.###', '#############', '#############', '#####...#####', '#####...#####', '#####...#####'],
    'dragón': ['.............', '..........##.', '.........####', '#.......####.', '##.....####..', '.##...#####..', '.###.######..', '..#########..', '.##########..', '###########..', '.#########...', '...##..##....', '..###..###...'],
    'pico': ['..#########..', '#############', '#############', '####.###.####', '###..###..###', '##...###...##', '#....###....#', '.....###.....', '.....###.....', '.....###.....', '.....###.....', '.....###.....', '.....###.....'],
    'mono': ['....#####....', '..#########..', '.##.#####.##.', '###.#####.###', '###.##.##.###', '###.#####.###', '.##.#####.##.', '...#######...', '..#########..', '..##.....##..', '...#######...', '....#####....', '.............'],
    'hoja de palmera': ['......#......', '....#.#.#....', '..#..###..#..', '#..#.###.#..#', '.#..#####..#.', '..#.#####.#..', '#..#######..#', '.#.#######.#.', '..#########..', '...#######...', '.....###.....', '......#......', '......#......'],
    'camello': ['.............', '..##.........', '.###...##....', '..##..####...', '..##.######..', '..##########.', '...#########.', '...#########.', '....#######..', '....#.#.#.#..', '....#.#.#.#..', '....#.#.#.#..', '...##.#.##.#.'],
    'pirámide': ['......#......', '.....###.....', '.....###.....', '....#####....', '....##.##....', '...#######...', '...#######...', '..#########..', '..#########..', '.####...####.', '.####...####.', '#############', '#############'],
    'gota de lava': ['......#......', '......#......', '.....###.....', '.....###.....', '....#####....', '...#######...', '..#########..', '.###########.', '.###.#######.', '.###.#######.', '.####.######.', '..#########..', '....#####....'],
    'roca': ['.............', '.............', '.....####....', '...########..', '..##########.', '.###.########', '.##.#########', '#############', '#############', '#############', '.###########.', '..#########..', '.............'],
    'abeto': ['......#......', '.....###.....', '....#####....', '...#######...', '.....###.....', '....#####....', '...#######...', '..#########..', '....#####....', '..#########..', '.###########.', '.....###.....', '.....###.....'],
    'cabra montés': ['..###........', '.#..##.......', '.....##......', '....####.....', '...######....', '..##.####....', '.....#######.', '.....########', '.....########', '.....#######.', '.....#.#..#.#', '.....#.#..#.#', '.....#.#..#.#'],
    'barco pirata': ['......#......', '......####...', '.....#####...', '....######...', '...#######...', '..########...', '......#......', '#############', '#############', '.###########.', '..#########..', '...#######...', '.............'],
    'mapa con X': ['.............', '############.', '#############', '####.###.####', '#####.#.#####', '######.######', '#####.#.#####', '####.###.####', '#############', '#############', '.############', '.............', '.............'],
    'peonza': ['......#......', '......#......', '....#####....', '..#########..', '.###########.', '#############', '#############', '.###########.', '..#########..', '....#####....', '.....###.....', '......#......', '......#......'],
    'tren': ['.............', '.##..........', '.##..######..', '.##..#....#..', '#######...#..', '############.', '#############', '#############', '#############', '.###########.', '.##.##..##.#.', '.##.##..##.#.', '.............'],
    'pluma': ['........####.', '......#######', '.....########', '....########.', '...#########.', '...########..', '..########...', '..#######....', '..######.....', '.######......', '.###.........', '##...........', '#............'],
    'vela': ['......#......', '.....###.....', '....#####....', '.....###.....', '...#######...', '...#######...', '...#######...', '...#######...', '...#######...', '...#######...', '...#######...', '.###########.', '#############'],
    'joystick': ['....####.....', '...######....', '...######....', '....####.....', '.....##......', '.....##......', '.....##......', '..#######.#..', '.###########.', '#############', '#############', '#############', '.###########.'],
    'ficha': ['....#####....', '..#########..', '.###########.', '.###.....###.', '###..###..###', '###.#####.###', '###.#####.###', '###.#####.###', '###..###..###', '.###.....###.', '.###########.', '..#########..', '....#####....'],
    'torre': ['..#.#.#.#.#..', '..#########..', '...#######...', '...###.###...', '...##...##...', '...#######...', '...#######...', '...###.###...', '...#######...', '...#######...', '..#########..', '..###...###..', '..###...###..'],
    'espada': ['......#......', '.....###.....', '....#####....', '....#####....', '....#####....', '....#####....', '....#####....', '....#####....', '.###########.', '.###########.', '.....###.....', '.....###.....', '....#####....']
  };
  // los cuatro de cada mundo (21 a 30), en orden: la primera es la del jefe
  const MUNDOS = [
    ['cristal', 'murciélago', 'vagoneta', 'pico'],
    ['tucán', 'plátano', 'mono', 'hoja de palmera'],
    ['cactus', 'camello', 'palmera', 'pirámide'],
    ['volcán', 'gota de lava', 'dinosaurio', 'roca'],
    ['montaña', 'abeto', 'iglú', 'cabra montés'],
    ['cofre', 'loro', 'barco pirata', 'mapa con X'],
    ['robot de cuerda', 'peonza', 'osito', 'tren'],
    ['libro', 'búho', 'pluma', 'vela'],
    ['mando', 'joystick', 'ficha', 'máquina recreativa'],
    ['castillo', 'torre', 'espada', 'dragón']
  ];
  const LADOS = [11, 12, 13];
  // encoge un dibujo 13x13 a n x n tomando la casilla más cercana
  const encoger = (src, n) => Array.from({ length: n }, (_, y) =>
    Array.from({ length: n }, (_, x) => src[Math.floor((y + 0.5) * src.length / n)][Math.floor((x + 0.5) * src[0].length / n)]).join(''));

  for (let m = 20; m < 30; m++) if (PP_FORMAS_MUNDO[m] !== undefined) throw new Error('formas-region3: PP_FORMAS_MUNDO[' + m + '] ya tiene formas');
  for (const n of LADOS) if (PP_FORMAS[n] !== undefined) throw new Error('formas-region3: PP_FORMAS[' + n + '] ya existe');

  MUNDOS.forEach((nombres, i) => {
    const mundo = {};
    for (const n of LADOS) mundo[n] = nombres.map(nombre => encoger(DIBUJOS[nombre], n));
    PP_FORMAS_MUNDO[20 + i] = mundo;
  });
  for (const n of LADOS) PP_FORMAS[n] = PP_SENCILLAS_FORMULAS.concat(n === 11 ? [PP_CUADRADO_FORMULA] : []).map(f => ppDibujaFormula(f, n));
})();

;
// Fans of Pop · FORMAS de la región 4 «Espacio Profundo» (tarea 745; docs/pop/region-4/formas.md): los 40 dibujos del espacio (cuatro por mundo, la primera
// es la del jefe), guardados una sola vez a 15x15 y encogidos a 13 y 14 tomando la casilla más cercana, y las formas sencillas de 14 y 15 (las de 13 ya las
// pone formas-region3.js, con las mismas fórmulas PP_SENCILLAS_FORMULAS). Rellena PP_FORMAS_MUNDO[30..39] y PP_FORMAS[14..15] al cargar (después de
// formas-region3.js). Solo datos: el generador que los usa está en js/comun/mundos/niveles.js.
'use strict';
(function () {
  // --- los 40 dibujos a 15x15 ('#' = burbuja, '.' = hueco) ---
  const DIBUJOS = {
    'nube': ['...............', '...............', '........#......', '......#####....', '.....#######...', '...#########...', '..###########..', '.#############.', '.##############', '.##############', '.#############.', '.#############.', '...............', '...............', '...............'],
    'nebulosa': ['...............', '.....######....', '...##########..', '...###....####.', '..#########.##.', '..##.######.###', '.######.####.##', '.########.##.##', '..##.####.##.##', '..###.######.##', '...###..###.###', '...########.##.', '.....####.####.', '.........####..', '.........##....'],
    'algodón de azúcar': ['.......#.......', '....#######....', '...#########...', '..###########..', '..###########..', '..###########..', '...#########...', '...#########...', '...#########...', '....#######....', '......###......', '......###......', '......###......', '......###......', '......###......'],
    'luna': ['...............', '.....##........', '...###.........', '..####.........', '..###..........', '.####..........', '.####..........', '.#####.........', '.#####.........', '.######........', '..#######...#..', '..###########..', '...#########...', '.....#####.....', '...............'],
    'planeta con anillo': ['...............', '......###......', '....#######....', '...#########...', '..###########..', '#.###########.#', '##...........##', '###############', '.##.........##.', '..###########..', '..###########..', '...#########...', '....#######....', '......###......', '...............'],
    'luna con cráteres': ['...............', '.....#####.....', '...#########...', '..###########..', '..##.#####.##..', '.##...########.', '.###.#########.', '.#############.', '.#######...###.', '.#######...###.', '..###.##...##..', '..###########..', '...#########...', '.....#####.....', '...............'],
    'satélite': ['...............', '......###......', '.......#.......', '......###......', '.....#####.....', '####.#####.####', '####.#####.####', '###############', '####.#####.####', '####.#####.####', '.....#####.....', '......###......', '.......#.......', '...............', '...............'],
    'sol': ['......###......', '......###......', '..##..###..##..', '..###..#..###..', '...#########...', '....#######....', '###.#######.###', '###############', '###.#######.###', '....#######....', '...#########...', '..###..#..###..', '..##..###..##..', '......###......', '......###......'],
    'meteorito': ['###.##.........', '######.........', '#######........', '.#######.......', '#########......', '##########.....', '..########.....', '...##########..', '....##########.', '.....#########.', '.......#######.', '.......#######.', '.......#######.', '........#####..', '...............'],
    'paraguas': ['.......#.......', '....#######....', '...#########...', '..###########..', '.#############.', '.#############.', '.#############.', '###############', '.......#.......', '.......#.......', '.......#.......', '.......#.......', '.....#.#.......', '.....###.......', '...............'],
    'roca espacial': ['...............', '...............', '.....######....', '....########...', '..###########..', '..###.########.', '.###...#######.', '.####.########.', '##########.###.', '.########...##.', '.#########.###.', '..#####.######.', '..###########..', '.....######....', '...............'],
    'estrella fugaz': ['..........#....', '.........###...', '......#########', '.......#######.', '........#####..', '.......###.###.', '......###...##.', '.....###.......', '....###..###...', '...###..###....', '..###..###.....', '.###..###......', '###..###.......', '##..###........', '#..............'],
    'estación': ['.......#.......', '.......#.......', '.......#.......', '.......#.......', '.....#####.....', '##.#########.##', '##.#########.##', '##.#########.##', '##.#########.##', '##.#########.##', '.....#####.....', '.....#####.....', '.....#####.....', '.....#####.....', '...............'],
    'casco de astronauta': ['...............', '.....#####.....', '....#######....', '...#########...', '..###.....###..', '..##.......##..', '..##.......##..', '..##.......##..', '..###.....###..', '...#########...', '....#######....', '...#########...', '...##.....##...', '...#########...', '...#########...'],
    'nave': ['...............', '.......#.......', '......###......', '......###......', '.....#####.....', '....###.##.....', '....##...#.....', '....###.##.....', '....######.....', '....######.....', '....######.....', '....######.....', '...###...##....', '..####...###...', '...............'],
    'antena': ['...........#...', '....#.....###..', '...#.....###...', '..##....###....', '.###...###.....', '.###..###......', '.###..##.......', '.####..........', '.#####.....#...', '..#########....', '...#######.....', '....#####......', '.....###.......', '...#######.....', '...#######.....'],
    'cometa': ['...............', '..........###..', '.........#####.', '........#######', '......#########', '.....##########', '...###########.', '..###########..', '############...', '##.########....', '..########.....', '.########......', '####.###.......', '##..###........', '....##.........'],
    'copo de nieve': ['...............', '...##.#.#.##...', '...####.####...', '..####...####..', '....###.###....', '.##..##.##..##.', '..##..###..##..', '###############', '..##..###..##..', '.##..##.##..##.', '....###.###....', '..####...####..', '...####.####...', '...##.#.#.##...', '...............'],
    'cristal de hielo': ['...............', '......#.#......', '....###.###....', '...####.####...', '..#####.#####..', '...............', '..###########..', '..###########..', '...#########...', '....#######....', '....#######....', '.....#####.....', '......###......', '......###......', '.......#.......'],
    'pingüino': ['.....#####.....', '....#######....', '...##.###.##...', '...#########...', '...####.####...', '..###########..', '.######.######.', '.#####...#####.', '#####.....#####', '.####.....####.', '.####.....####.', '..####...####..', '...#########...', '...###...###...', '..####...####..'],
    'osito de gominola': ['...............', '...#########...', '...#########...', '....#######....', '....##.#.##....', '....#######....', '.....#####.....', '..###########..', '..###########..', '..###########..', '...#########...', '...#########...', '...#########...', '...#########...', '...#########...'],
    'asteroide': ['...............', '.....######....', '....########...', '...#######.##..', '..##.#########.', '.##...########.', '.###.#########.', '.########...##.', '.########...##.', '.#####.##...##.', '#####...######.', '..####.######..', '...#########...', '....#######....', '...............'],
    'gusanito': ['...............', '...............', '........##.....', '......#####....', '......######...', '.....#######...', '###..########..', '###.####.####..', '########..###..', '.######...####.', '.######....####', '..####.....####', '...##.......##.', '...............', '...............'],
    'pico': ['...............', '...............', '....#########..', '..############.', '#########......', '.###..###......', '......###......', '......###......', '......####.....', '......####.....', '.......###.....', '.......###.....', '.......###.....', '.......###.....', '.......###.....'],
    'agujeros gemelos': ['....#..........', '..#####........', '.#######.......', '.##...##.......', '###...###......', '.##...####.....', '.##########....', '..###########..', '....##########.', '.....####...##.', '......###...###', '.......##...##.', '.......#######.', '........#####..', '..........#....'],
    'reloj de arena': ['.#############.', '.#############.', '..##########...', '...##.....##...', '....#.....#....', '.....#####.....', '......###......', '.......#.......', '......###......', '.....#####.....', '....######.....', '....#######....', '...#########...', '.#############.', '.#############.'],
    'gafas': ['...............', '...............', '...............', '...............', '..####...####..', '.######.######.', '.#############.', '###..#####..###', '.######.######.', '.######.######.', '..####...####..', '...............', '...............', '...............', '...............'],
    'infinito': ['...............', '...............', '...............', '.#####...#####.', '.######.######.', '###############', '###..#####..###', '##....###....##', '###..#####..###', '###############', '.######.######.', '.#####...#####.', '...............', '...............', '...............'],
    'piruleta': ['......###......', '....##...##....', '...##.###..#...', '..##.##..##.#..', '..#.##.##.#.#..', '..#.#.####.#...', '..#.##.#.#.#...', '..##.##.#.##...', '..##..##..#.#..', '...###..###....', '....#####......', '......###......', '......###......', '......###......', '......###......'],
    'galaxia': ['.....######....', '...#######.....', '..###.####.....', '..##.#######...', '.##.###...###..', '.#############.', '.####.#####.##.', '.####.###.####.', '.##.#####.####.', '.#############.', '..###...###.##.', '...#######.##..', '.....####.###..', '.....#######...', '....######.....'],
    'caramelo': ['...............', '...............', '#.............#', '##...#####...##', '###.#######.###', '###.#######.###', '###############', '###############', '###############', '###.#######.###', '###.#######.###', '##...#####...##', '#.............#', '...............', '...............'],
    'varita': ['..........#....', '.........###...', '......#########', '.......#######.', '........#####..', '.......###.###.', '.......##...##.', '......###......', '.....###.......', '....###........', '...###.........', '..###..........', '.###...........', '###............', '##.............'],
    'flor estrella': ['.......#.......', '......###......', '..###########..', '...#########...', '....#######....', '....###.###....', '...###...###...', '......##.......', '......##.......', '..###.##.......', '.#######..###..', '..######.#####.', '....###########', '......###......', '.....#####.....'],
    'regadera': ['...............', '......##....###', '.....####...###', '....######..###', '....##..##..##.', '...########.##.', '...##########..', '...##########..', '...#########...', '...#########...', '...#########...', '...########....', '...########....', '...########....', '...............'],
    'maceta': ['...............', '.......#.......', '.....#####.....', '......###......', '...#..###..#...', '...###.#.###...', '.....#.#.#.....', '..###########..', '..###########..', '....#######....', '....#######....', '....#######....', '....#######....', '....#######....', '...............'],
    'mariposa': ['.....#...#.....', '.####.###.####.', '#####.###.#####', '#####.###.#####', '##.##.###.##.##', '#####.###.#####', '.####.###.####.', '..###.###.###..', '......###......', '..###.###.###..', '.####.###.####.', '.####.###.####.', '..##..###..##..', '.......#.......', '...............'],
    'portal': ['......###......', '....#######....', '..###########..', '..###########..', '.####.....####.', '.###...#...###.', '####...#...####', '####..###..####', '###...###...###', '###.........###', '###.........###', '###.........###', '###.........###', '###############', '###############'],
    'corona': ['.......#.......', '......###......', '##.....#.....##', '##.....#.....##', '##....###....##', '......###......', '.#...#####...#.', '.##..#####..##.', '.#############.', '.#############.', '.#############.', '.#############.', '.#############.', '.#############.', '.#############.'],
    'llave': ['....#..........', '..#####........', '.#######.......', '.###.###.......', '###...###......', '.###.###.......', '.#######.......', '..#######......', '....#..###.....', '........###.##.', '.........#####.', '..........###..', '.........#####.', '.........##.###', '...........###.'],
    'telescopio': ['............##.', '..........#####', '........######.', '......######...', '....######.....', '..######.......', '#######........', '.####.##.......', '......##.......', '.....####......', '....######.....', '...###..###....', '..###....###...', '.###......###..', '###.........###'],
  };
  // los cuatro de cada mundo (31 a 40), en orden: la primera es la del jefe
  const MUNDOS = [
    ['nube', 'nebulosa', 'algodón de azúcar', 'luna'],   // 31 Nebulosa de Algodón
    ['planeta con anillo', 'luna con cráteres', 'satélite', 'sol'],   // 32 Planeta de los Anillos
    ['meteorito', 'paraguas', 'roca espacial', 'estrella fugaz'],   // 33 Lluvia de Meteoritos
    ['estación', 'casco de astronauta', 'nave', 'antena'],   // 34 Estación Orbital
    ['cometa', 'copo de nieve', 'cristal de hielo', 'pingüino'],   // 35 Cometa Helado
    ['osito de gominola', 'asteroide', 'gusanito', 'pico'],   // 36 Asteroides de Gominola
    ['agujeros gemelos', 'reloj de arena', 'gafas', 'infinito'],   // 37 Agujeros Gemelos
    ['piruleta', 'galaxia', 'caramelo', 'varita'],   // 38 Galaxia de Piruleta
    ['flor estrella', 'regadera', 'maceta', 'mariposa'],   // 39 Jardín de Estrellas
    ['portal', 'corona', 'llave', 'telescopio'],   // 40 Portal de las Constelaciones
  ];
  const LADOS = [13, 14, 15];
  // encoge un dibujo 15x15 a n x n tomando la casilla más cercana
  const encoger = (src, n) => Array.from({ length: n }, (_, y) =>
    Array.from({ length: n }, (_, x) => src[Math.floor((y + 0.5) * src.length / n)][Math.floor((x + 0.5) * src[0].length / n)]).join(''));

  for (let m = 30; m < 40; m++) if (PP_FORMAS_MUNDO[m] !== undefined) throw new Error('formas-region4: PP_FORMAS_MUNDO[' + m + '] ya tiene formas');
  for (const n of [14, 15]) if (PP_FORMAS[n] !== undefined) throw new Error('formas-region4: PP_FORMAS[' + n + '] ya existe');

  MUNDOS.forEach((nombres, i) => {
    const mundo = {};
    for (const n of LADOS) mundo[n] = nombres.map(nombre => encoger(DIBUJOS[nombre], n));
    PP_FORMAS_MUNDO[30 + i] = mundo;
  });
  for (const n of [14, 15]) PP_FORMAS[n] = PP_SENCILLAS_FORMULAS.map(f => ppDibujaFormula(f, n));
})();

;
// Fans of Pop · FORMAS de la región 5 «Pueblo de las Estaciones» (tarea 949): 40 dibujos, cuatro por mundo (41 a 50, el primero el del jefe), guardados una
// sola vez a 15x15 y encogidos a 14 tomando la casilla más cercana. Rellena PP_FORMAS_MUNDO[40..49] al cargar (después de formas-region4.js, que ya pone
// las formas sencillas de 14 y 15). Solo datos.
'use strict';
(function () {
  // --- los 40 dibujos a 15x15 ('#' = burbuja, '.' = hueco) ---
  const DIBUJOS = {
    'muñeco de nieve': ['....#######....', '.....#####.....', '....#######....', '....#######....', '....#######....', '.....#####.....', '...#########...', '...#########...', '..###########..', '..###########..', '..###########..', '..###########..', '...#########...', '...#########...', '.....#####.....'],
    'manopla': ['.......##......', '.....######....', '....########...', '....########...', '..###########..', '.############..', '.############..', '.############..', '.############..', '..###########..', '...##########..', '....########...', '....########...', '....########...', '....########...'],
    'gorro de lana': ['......###......', '......###......', '......###......', '......###......', '....######.....', '...########....', '...#########...', '...#########...', '..###########..', '..###########..', '...............', '.#############.', '.#############.', '.#############.', '.#############.'],
    'iglú': ['...............', '...............', '...............', '....######.....', '...########....', '..##########...', '.############..', '.############..', '##############.', '##############.', '###########..##', '###########..##', '###########..##', '###########..##', '...............'],
    'tableta': ['...............', '.####.###.####.', '.####.###.####.', '.####.###.####.', '.####.###.####.', '...............', '.####.###.####.', '.####.###.####.', '.####.###.####.', '...............', '.####.###.####.', '.####.###.####.', '.####.###.####.', '.####.###.####.', '...............'],
    'taza de cacao': ['...##....##....', '...##.##.##....', '...##.##.##....', '...##.##.##....', '...#..##.#.....', '...............', '..###########..', '..############.', '..########..###', '..########..###', '..############.', '..###########..', '..#########....', '..#########....', '....#####......'],
    'bombón': ['...............', '...............', '...............', '.....#####.....', '#...#######...#', '##.#########.##', '###############', '###############', '###############', '##.#########.##', '#...#######...#', '.....#####.....', '...............', '...............', '...............'],
    'corazón de chocolate': ['...............', '..#####.#####..', '.#############.', '###..##########', '###..##########', '###############', '###############', '.#############.', '..###########..', '...#########...', '....#######....', '.....#####.....', '......###......', '......###......', '.......#.......'],
    'despertador': ['..##.......##..', '.####..#..####.', '.#####.#.#####.', '.#############.', '..###########..', '..#####.#####..', '..#####.#####..', '..#####.#####..', '.######....###.', '..###########..', '..###########..', '..###########..', '...#########...', '...#########...', '.......#.......'],
    'reloj de cuco': ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '...###...###...', '...##.....##...', '...##.....##...', '...###...###...', '...#########...', '...#########...', '....##...##....', '....##...##....', '....##...##....'],
    'reloj de bolsillo': ['......###......', '......###......', '.....#####.....', '...#########...', '..###########..', '..###.....###..', '.###...#...###.', '.###...#...###.', '.###...###.###.', '.###.......###.', '.###.......###.', '..###.....###..', '..###########..', '...#########...', '.....#####.....'],
    'engranaje': ['......###......', '......###......', '..##..###.##...', '..###########..', '..##########...', '...#########...', '######...######', '######...######', '######...######', '...#########...', '..##########...', '..###########..', '..##..###.##...', '......###......', '......###......'],
    'carpa de tiovivo': ['.......#.......', '.......#.......', '......###......', '....#######....', '..###########..', '.#############.', '###############', '..#...#.#...#..', '..#...#.#...#..', '..#...#.#...#..', '..#...#.#...#..', '..#...#.#...#..', '.#############.', '.#############.', '.#############.'],
    'caballito': ['.......#.......', '.......#...#...', '.......#..###..', '.......#..####.', '.......#..####.', '.#....######...', '.##.########...', '############...', '############...', '###.########...', '.##.########...', '....##.#..##...', '....##.#..##...', '..###########..', '.......#.......'],
    'globo aerostático': ['.....#####.....', '....#######....', '...#########...', '..###########..', '..###########..', '..###########..', '..###########..', '..###########..', '...#########...', '....#######....', '.....#####.....', '.....#####.....', '.....#####.....', '.....#####.....', '.....#####.....'],
    'noria': ['.....#####.....', '...#########...', '..###..#..###..', '..##...#...##..', '.##....#....##.', '.##....#....##.', '.#############.', '.##....#....##.', '.##...###...##.', '..##..###..##..', '..###########..', '...#########...', '....#######....', '....#.....#....', '...##.....##...'],
    'tetera': ['.......#.......', '......###......', '.....#####.....', '.#...#####.....', '###..#####.....', '.##########.#..', '..############.', '..##########.##', '..#########..##', '..##########.##', '...###########.', '...##########..', '....#######....', '....#######....', '....#######....'],
    'taza y plato': ['.....#..#......', '.....#..#......', '.....#..#......', '...............', '..############.', '..#############', '...########..##', '...############', '...###########.', '....######.....', '....######.....', '...............', '###############', '###############', '..###########..'],
    'magdalena': ['......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '.#############.', '..###########..', '...#########...', '...#########...', '...##.###.##...', '...##.###.##...', '...##.###.##...', '....#.###.#....', '....#.###.#....'],
    'macaron': ['...............', '....#######....', '..###########..', '.#############.', '###############', '.#############.', '..###########..', '...##.###.##...', '..###########..', '.#############.', '.#############.', '###############', '.#############.', '..###########..', '.....#####.....'],
    'gallina': ['.........###...', '.........####..', '........#####..', '........#####..', '.#....########.', '.##############', '..###########..', '..##########...', '.############..', '.############..', '..##########...', '..##########...', '...########....', '.....###.#.....', '.....#...#.....'],
    'granero': ['.......#.......', '.....#####.....', '...#########...', '..#####.#####..', '..#####.#####..', '.#############.', '.#############.', '.#############.', '.#############.', '.#####.#.#####.', '.#####.#.#####.', '.#####.#.#####.', '.#####.#.#####.', '.#####.#.#####.', '.#####.#.#####.'],
    'manzana': ['.......#..##...', '.......#######.', '.......#######.', '.......#..##...', '....#.....#....', '..#####.#####..', '.#############.', '.#############.', '###############', '###############', '###############', '.#############.', '.#############.', '..###########..', '....#.....#....'],
    'tractor': ['...............', '...............', '...........#...', '..######...#...', '..#....#...#...', '..#....#...#...', '..######...#...', '..###########..', '.############..', '#############..', '###..###..####.', '###..###.######', '########.######', '.######...####.', '..####.....##..'],
    'hoja': ['.......#.......', '.......#.......', '......###......', '..##..###..##..', '..###########..', '...#########...', '...#########...', '##############.', '..###########..', '...#########...', '...#########...', '...##..#..##...', '.......#.......', '.......#.......', '.......#.......'],
    'seta': ['.......#.......', '....#######....', '..########.##..', '.##..####...##.', '.##..#####.###.', '#######..######', '#######..######', '.#############.', '.....#####.....', '.....#####.....', '.....#####.....', '.....#####.....', '.....#####.....', '....#######....', '....#######....'],
    'calabaza': ['.......##......', '.......##.#....', '.......#####...', '......###.#....', '..###########..', '.#############.', '.#############.', '###############', '###############', '###############', '###############', '.#############.', '.#############.', '..###########..', '.......#.......'],
    'bellota': ['.......#.......', '......###......', '...#########...', '..###########..', '..###########..', '.#############.', '..###########..', '...#########...', '...#########...', '...#########...', '...#########...', '....#######....', '.....#####.....', '......###......', '.......#.......'],
    'búho': ['..#.........#..', '..##.......##..', '..###########..', '..###########..', '..##..###..##..', '....##.#.##....', '..#.##.#.##.#..', '..##..###..##..', '..#####.#####..', '..###########..', '..###########..', '...#########...', '...#########...', '....#######....', '......###......'],
    'farol': ['......###......', '......#.#......', '......#.#......', '....######.....', '...########....', '...#########...', '...#########...', '...###.#.###...', '...###.#.###...', '...###.#.###...', '...#########...', '...#########...', '..###########..', '...#########...', '....#######....'],
    'almohada': ['...............', '...............', '#.............#', '###...###...###', '.#############.', '.#############.', '.#############.', '.#############.', '.#############.', '.#####...#####.', '.#############.', '###...###...###', '#.............#', '...............', '...............'],
    'estrella dormilona': ['...............', '.......#.......', '......###......', '......###......', '.....#####.....', '.#############.', '.#############.', '..###.###.###..', '...#########...', '...#########...', '...#########...', '...#########...', '...#########...', '...##.....##...', '...............'],
    'cometa al viento': ['........#......', '......#####....', '.....#######...', '....####.####..', '...###########.', '...###########.', '....#########..', '.....#######...', '......#####....', '.......###.....', '.#.....##......', '.###.###.......', '.#..##.#.......', '....#..###.....', '.......#.......'],
    'nube': ['...............', '...............', '......####.....', '.....######....', '....########...', '..###########..', '.#############.', '###############', '###############', '###############', '###############', '###############', '.#############.', '...............', '...............'],
    'gaviota': ['...............', '...............', '...#.......#...', '.####.....####.', '.#############.', '...#########...', '....#######....', '.....#####.....', '.....#####.....', '......###......', '......###......', '......###......', '......###......', '...............', '...............'],
    'molinete': ['...............', '.......##......', '.......####....', '...##..#####...', '..###..#####...', '..####.###.....', '.########......', '.#############.', '......########.', '.....###.####..', '...#####..###..', '...#####..##...', '....####.......', '......##.......', '.......#.......'],
    'gran árbol': ['.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '###############', '###############', '###############', '.#############.', '..###.###.###..', '......###......', '......###......', '.....####......', '....######.....', '...########....'],
    'casita del árbol': ['.......#.......', '......###......', '.....#####.....', '....#######....', '....#######....', '.##.#######.##.', '#######.#######', '#######.#######', '.##.###.###.##.', '.#############.', '.#############.', '.###..###..###.', '.###..###..###.', '.###..###..###.', '......###......'],
    'flor': ['......###......', '.....#####.....', '.....#####.....', '..##.#####.##..', '.#############.', '###############', '#######.#######', '######...######', '.######.######.', '...#########...', '..###########..', '..###########..', '..###########..', '...####.####...', '...............'],
    'nido': ['...............', '......###......', '....#######....', '...#########...', '...#########...', '...#########...', '...#########...', '....##...##....', '###############', '.#############.', '.#...........#.', '..###########..', '...#########...', '....#######....', '......###......'],
  };
  const MUNDOS = [
    ['muñeco de nieve', 'manopla', 'gorro de lana', 'iglú'],   // 41
    ['tableta', 'taza de cacao', 'bombón', 'corazón de chocolate'],   // 42
    ['despertador', 'reloj de cuco', 'reloj de bolsillo', 'engranaje'],   // 43
    ['carpa de tiovivo', 'caballito', 'globo aerostático', 'noria'],   // 44
    ['tetera', 'taza y plato', 'magdalena', 'macaron'],   // 45
    ['gallina', 'granero', 'manzana', 'tractor'],   // 46
    ['hoja', 'seta', 'calabaza', 'bellota'],   // 47
    ['búho', 'farol', 'almohada', 'estrella dormilona'],   // 48
    ['cometa al viento', 'nube', 'gaviota', 'molinete'],   // 49
    ['gran árbol', 'casita del árbol', 'flor', 'nido'],   // 50
  ];
  const LADOS = [14, 15];
  const encoger = (src, n) => Array.from({ length: n }, (_, y) =>
    Array.from({ length: n }, (_, x) => src[Math.floor((y + 0.5) * src.length / n)][Math.floor((x + 0.5) * src[0].length / n)]).join(''));

  for (let m = 40; m < 50; m++) if (PP_FORMAS_MUNDO[m] !== undefined) throw new Error('formas-region5: PP_FORMAS_MUNDO[' + m + '] ya tiene formas');
  MUNDOS.forEach((nombres, i) => {
    const mundo = {};
    for (const n of LADOS) mundo[n] = nombres.map(nombre => encoger(DIBUJOS[nombre], n));
    PP_FORMAS_MUNDO[40 + i] = mundo;
  });
})();

;
// Fans of Pop · FORMAS de la región 6 «Mundo Fans Of» (tarea 744): cuatro dibujos de 16x16 por mundo (51, 52, 59 y 60; el primero, el del jefe). Rellena
// PP_FORMAS_MUNDO[50, 51, 58 y 59] y PP_FORMAS[16] al cargar (después de formas-region5.js; las sencillas, con las mismas fórmulas PP_SENCILLAS_FORMULAS). Solo datos.
'use strict';
(function () {
  // '#' = burbuja, '.' = hueco
  const DIBUJOS = {
'linterna': ['.##############.', '..############..', '..############..', '...##########...', '....########....', '................', '....########....', '....########....', '.....######.....', '.....######.....', '.....##..##.....', '.....##..##.....', '.....######.....', '.....######.....', '.....######.....', '.....######.....'],
    'estación': ['.......##.......', '......####......', '.....######.....', '...##########...', '..############..', '.##############.', '.##############.', '.##############.', '.##..######..##.', '.##..######..##.', '.##############.', '.#####....#####.', '.#####....#####.', '.#####....#####.', '.#####....#####.', '.#####....#####.'],
    'sobre': ['................', '................', '..############..', '#..##########..#', '##..########..##', '###..######..###', '####..####..####', '#####..##..#####', '######....######', '################', '################', '################', '################', '################', '................', '................'],
    'galleta': ['.....######.....', '...########.....', '..#########.....', '.###########....', '.###.########...', '################', '################', '################', '#########.######', '################', '####.###########', '.##############.', '.##########.###.', '..############..', '...##########...', '.....######.....'],
    'archivador': ['..############..', '..############..', '..####....####..', '..############..', '..############..', '................', '..############..', '..####....####..', '..############..', '..############..', '................', '..############..', '..####....####..', '..############..', '..############..', '..############..'],
    'sello': ['......####......', '.....######.....', '....########....', '....########....', '....########....', '.....######.....', '......####......', '......####......', '......####......', '.##############.', '.##############.', '.##############.', '.##############.', '................', '################', '################'],
    'hoja': ['.#########......', '.#########.#....', '.#########.##...', '.#########.###..', '.#########.###..', '.#########......', '.##############.', '.##############.', '.###........###.', '.##############.', '.##############.', '.###........###.', '.##############.', '.###........###.', '.##############.', '.##############.'],
    'carpeta': ['................', '................', '#######.........', '#######.........', '################', '################', '................', '################', '################', '################', '################', '################', '################', '################', '################', '................'],
    'laberinto': ['################', '################', '################', '##...........###', '##...........###', '################', '################', '################', '###...........##', '###...........##', '################', '################', '################', '##...........###', '################', '################'],
    'seto': ['################', '################', '###..######..###', '###..######..###', '###..##..##..###', '###..##..##..###', '###..##..##..###', '###..##..##..###', '###..##..##..###', '###..##..##..###', '###..##..##..###', '###..##..##..###', '#######..#######', '#######..#######', '################', '################'],
    'espiral': ['################', '################', '##............##', '#############.##', '#############.##', '##.........##.##', '##.#######.##.##', '##.#######.##.##', '##.#######.##.##', '##.#######.##.##', '##.##......##.##', '##.##########.##', '##.##########.##', '##............##', '################', '################'],
    'cruce': ['#######..#######', '#######..#######', '#######..#######', '#######..#######', '#######..#######', '################', '################', '.....######.....', '.....######.....', '################', '################', '#######..#######', '#######..#######', '#######..#######', '#######..#######', '#######..#######'],
    'corona': ['................', '.##....##....##.', '.##...####...##.', '.###..####..###.', '.####.####.####.', '.##############.', '.##############.', '.##############.', '.##############.', '.##############.', '................', '.##############.', '.##############.', '.##############.', '................', '................'],
    'rascacielos': ['.......##.......', '......####......', '....########....', '....########....', '....##.##.##....', '..############..', '..############..', '..##.######.##..', '..############..', '################', '###.##.##.##.###', '################', '###.##.##.##.###', '################', '#####......#####', '#####......#####'],
    'naipe': ['..############..', '.##############.', '################', '#######..#######', '######....######', '#####......#####', '####........####', '###..........###', '####........####', '#####......#####', '######....######', '#######..#######', '################', '################', '.##############.', '..############..'],
    'trono': ['##............##', '####........####', '####.######.####', '####.######.####', '####.######.####', '####.######.####', '####........####', '################', '################', '################', '################', '###..........###', '###..........###', '###..........###', '###..........###', '###..........###'],
  };
  // índice del mundo → sus cuatro dibujos (del 53 al 58, las formas sencillas o los tableros de su mecánica)
  const MUNDOS = {
    50: ['linterna', 'estación', 'sobre', 'galleta'],   // 51
    51: ['archivador', 'sello', 'hoja', 'carpeta'],   // 52
    58: ['laberinto', 'seto', 'espiral', 'cruce'],   // 59
    59: ['corona', 'rascacielos', 'naipe', 'trono'],   // 60
  };

  Object.entries(MUNDOS).forEach(([m, nombres]) => {
    if (PP_FORMAS_MUNDO[m] !== undefined) throw new Error('formas-region6: PP_FORMAS_MUNDO[' + m + '] ya tiene formas');
    PP_FORMAS_MUNDO[m] = { 16: nombres.map(nombre => DIBUJOS[nombre]) };
  });
  if (PP_FORMAS[16] !== undefined) throw new Error('formas-region6: PP_FORMAS[16] ya existe');
  PP_FORMAS[16] = PP_SENCILLAS_FORMULAS.map(f => ppDibujaFormula(f, 16));
})();

;
// Fans of Pop · REGLAS DE LOS DUELOS (dominio puro; tarea 486): Nim «misère» en un tablero n×n (`mask[i]`=1 si hay burbuja en la forma, `up[i]`=1 si
// sigue arriba; i = y*n + x). Pierde quien revienta la última. Tres reglas: 'filas' (las que quieras de UNA fila), 'tramo' (seguidas de una fila o
// de una columna) y 'cruz' (las que quieras de una fila o de una columna). `crea(regla, n, mask)` devuelve el motor: jugadas, legal, encamino,
// gana, distancia, ganadora, ganadoraCon y elige. Sin SAVE, reloj, azar propio, DOM ni localStorage: el azar se inyecta (`azar()` en [0,1)).
// 'tramo' y 'cruz' (forma de 16 burbujas como mucho) se resuelven una vez con todos los subconjuntos en bits; 'filas' con la cuenta de Nim.
'use strict';
const PP_DUELO_REGLAS = Object.freeze((() => {
  const TOPE_BITS = 16;

  // ---- utilidades pequeñas ----
  const pick = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  function extremo(lista, f, mayor) {
    let m = null;
    for (const x of lista) if (m === null || (mayor ? f(x) > f(m) : f(x) < f(m))) m = x;
    return m;
  }
  const filaDe = (n, i) => Math.floor(i / n);
  const colDe = (n, i) => i % n;
  const unica = (n, celdas, f) => celdas.every(i => f(n, i) === f(n, celdas[0]));
  const seguidas = (orden, paso) => orden.every((v, k) => k === 0 || v - orden[k - 1] === paso);
  const ascendente = celdas => celdas.slice().sort((a, b) => a - b);

  // ---- ¿es una selección válida y legal? ----
  function validas(n, mask, up, celdas) {
    if (!Array.isArray(celdas) || !celdas.length || new Set(celdas).size !== celdas.length) return false;
    return celdas.every(i => Number.isInteger(i) && i >= 0 && i < n * n && mask[i] && up[i]);
  }
  function cumple(regla, n, celdas) {
    const fila = unica(n, celdas, filaDe), col = unica(n, celdas, colDe);
    if (regla === 'filas') return fila;
    if (regla === 'cruz') return fila || col;
    const orden = ascendente(celdas);
    return (fila && seguidas(orden, 1)) || (col && seguidas(orden, n));
  }

  // ---- las jugadas posibles sobre la forma entera (tramo y cruz) ----
  function lineas(n, mask) {
    const out = [];
    for (let y = 0; y < n; y++) {
      const l = []; for (let x = 0; x < n; x++) if (mask[y * n + x]) l.push(y * n + x);
      if (l.length) out.push({ celdas: l, paso: 1 });
    }
    for (let x = 0; x < n; x++) {
      const l = []; for (let y = 0; y < n; y++) if (mask[y * n + x]) l.push(y * n + x);
      if (l.length) out.push({ celdas: l, paso: n });
    }
    return out;
  }
  function trozos(celdas, paso) {
    const out = []; let cur = [];
    for (const i of celdas) {
      if (cur.length && i - cur[cur.length - 1] !== paso) { out.push(cur); cur = []; }
      cur.push(i);
    }
    if (cur.length) out.push(cur);
    return out;
  }
  const subconjuntos = celdas => {
    const out = [];
    for (let s = 1; s < (1 << celdas.length); s++) out.push(celdas.filter((_, j) => (s >> j) & 1));
    return out;
  };
  function segmentos(trozo) {
    const out = [];
    for (let a = 0; a < trozo.length; a++) for (let b = a; b < trozo.length; b++) out.push(trozo.slice(a, b + 1));
    return out;
  }
  function candidatas(regla, n, mask) {
    const vistas = new Map();
    for (const l of lineas(n, mask)) {
      const grupos = regla === 'cruz' ? [l.celdas] : trozos(l.celdas, l.paso);
      for (const g of grupos) for (const c of (regla === 'cruz' ? subconjuntos(g) : segmentos(g))) vistas.set(c.join(','), c);
    }
    return [...vistas.values()];
  }

  // ---- motor compacto (tramo y cruz): gana y distancia de cada subconjunto de la forma ----
  function resuelveEstado(s, bits, G, D) {
    let gana = 0, menor = 255, mayor = 0;
    for (let j = 0; j < bits.length; j++) {
      const b = bits[j];
      if ((b & s) !== b) continue;
      const c = s ^ b;
      if (!G[c]) { gana = 1; if (D[c] < menor) menor = D[c]; }
      if (D[c] > mayor) mayor = D[c];
    }
    G[s] = gana; D[s] = 1 + (gana ? menor : mayor);
  }
  function crearCompacto(regla, n, mask) {
    const forma = []; for (let i = 0; i < n * n; i++) if (mask[i]) forma.push(i);
    if (forma.length > TOPE_BITS) throw new Error('duelo-reglas: la forma de «' + regla + '» tiene ' + forma.length + ' burbujas (máximo ' + TOPE_BITS + ')');
    const pos = new Int16Array(n * n).fill(-1); forma.forEach((i, b) => { pos[i] = b; });
    const movs = candidatas(regla, n, mask).map(c => ({ celdas: c, bits: c.reduce((a, i) => a | (1 << pos[i]), 0) }));
    const bits = Int32Array.from(movs.map(m => m.bits));
    let G = null, D = null;
    function resuelve() {
      if (G) return;
      G = new Uint8Array(1 << forma.length); D = new Uint8Array(1 << forma.length); G[0] = 1;
      for (let s = 1; s < G.length; s++) resuelveEstado(s, bits, G, D);
    }
    const estado = up => { let s = 0; for (let b = 0; b < forma.length; b++) if (up[forma[b]]) s |= 1 << b; return s; };
    return {
      gana: up => { resuelve(); return !!G[estado(up)]; },
      distancia: up => { resuelve(); return D[estado(up)]; },
      movs(up) {
        resuelve(); const s = estado(up), out = [];
        for (const m of movs) if ((m.bits & s) === m.bits) { const c = s ^ m.bits; out.push({ celdas: m.celdas, fuente: m.celdas, k: m.celdas.length, g: !!G[c], d: D[c] }); }
        return out;
      },
    };
  }

  // ---- motor de 'filas': Nim misère por las cuentas de cada fila ----
  function ganaCuentas(c) {
    const v = c.filter(h => h > 0);
    if (!v.length) return true;
    if (!v.some(h => h > 1)) return v.length % 2 === 0;
    return v.reduce((a, h) => a ^ h, 0) !== 0;
  }
  function hijosCuentas(c) {
    const out = [], vistos = new Set();
    c.forEach((h, i) => {
      if (!h || vistos.has(h)) return;
      vistos.add(h);
      for (let k = 1; k <= h; k++) { const hijo = c.slice(); hijo[i] -= k; out.push(hijo); }
    });
    return out;
  }
  function crearFilas(n, mask) {
    const memo = new Map();
    function distCuentas(c) {
      const clave = c.filter(h => h > 0).sort((a, b) => a - b).join(',');
      if (memo.has(clave)) return memo.get(clave);
      let d = 0;
      if (clave) {
        const hijos = hijosCuentas(c).map(h => ({ g: ganaCuentas(h), d: distCuentas(h) }));
        const elegibles = ganaCuentas(c) ? hijos.filter(h => !h.g) : hijos;
        d = 1 + Math[ganaCuentas(c) ? 'min' : 'max'](...elegibles.map(h => h.d));
      }
      memo.set(clave, d);
      return d;
    }
    const arriba = (up, y) => { const l = []; for (let x = 0; x < n; x++) if (mask[y * n + x] && up[y * n + x]) l.push(y * n + x); return l; };
    const cuentas = up => Array.from({ length: n }, (_, y) => arriba(up, y).length);
    return {
      gana: up => ganaCuentas(cuentas(up)),
      distancia: up => distCuentas(cuentas(up)),
      movs(up) {
        const c = cuentas(up), out = [];
        for (let y = 0; y < n; y++) {
          const fuente = arriba(up, y);
          for (let k = 1; k <= fuente.length; k++) {
            const hijo = c.slice(); hijo[y] -= k;
            out.push({ celdas: fuente.slice(0, k), fuente, k, g: ganaCuentas(hijo), d: distCuentas(hijo) });
          }
        }
        return out;
      },
    };
  }

  // ---- lo común a todas las reglas, sobre `movs(up)` ----
  function muestra(fuente, k, azar) {
    const a = fuente.slice();
    for (let j = 0; j < k; j++) {
      const r = Math.min(a.length - 1, j + Math.floor(azar() * (a.length - j)));
      [a[j], a[r]] = [a[r], a[j]];
    }
    return ascendente(a.slice(0, k));
  }
  const materializa = (m, azar) => (m.k < m.fuente.length ? muestra(m.fuente, m.k, azar) : m.celdas.slice());
  function ganadoraDe(ms) {
    const m = extremo(ms.filter(x => !x.g), x => x.d, false);
    return m ? m.celdas.slice() : null;
  }
  function ganadoraCon(ms, celdas) {
    if (!Array.isArray(celdas) || new Set(celdas).size !== celdas.length) return null;
    const m = extremo(ms.filter(x => !x.g && celdas.length <= x.k && celdas.every(c => x.fuente.includes(c))), x => x.d, false);
    return m ? m.fuente.filter(c => !celdas.includes(c)).slice(0, m.k - celdas.length) : null;
  }
  function eligeDe(ms, vista, azar) {
    if (!ms.length) return null;
    const ve = m => 1 + m.d <= vista;
    const ganan = ms.filter(m => !m.g && ve(m));
    let m;
    if (ganan.length) {
      const mejor = Math.min(...ganan.map(x => x.d));
      m = pick(ganan.filter(x => x.d === mejor), azar);
    } else {
      const resto = ms.filter(x => !(x.g && ve(x)));
      m = resto.length ? pick(resto, azar) : extremo(ms, x => x.d, true);
    }
    return materializa(m, azar);
  }

  function crea(regla, n, mask) {
    if (regla !== 'filas' && regla !== 'tramo' && regla !== 'cruz') throw new Error('duelo-reglas: regla desconocida «' + regla + '»');
    const core = regla === 'filas' ? crearFilas(n, mask) : crearCompacto(regla, n, mask);
    const legal = (up, celdas) => validas(n, mask, up, celdas) && cumple(regla, n, celdas);
    return Object.freeze({
      jugadas: up => core.movs(up).map(m => m.celdas.slice()),
      legal,
      encamino: (up, celdas) => (Array.isArray(celdas) && !celdas.length) || legal(up, celdas),
      gana: up => core.gana(up),
      distancia: up => core.distancia(up),
      ganadora: up => ganadoraDe(core.movs(up)),
      ganadoraCon: (up, celdas) => ganadoraCon(core.movs(up), celdas),
      elige: (up, vista, azar) => eligeDe(core.movs(up), vista, azar),
    });
  }
  return { crea };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_REGLAS;

;
// Fans of Pop · EL PRIMER JEFE ES EL TUTORIAL DEL DUELO, reglas (dominio puro; tarea 1046 del tablero). En el camino fácil el primer duelo es el jefe
// del mundo 1 (tramo): mientras no se haya ganado, se juega guiado. Aquí: cuándo es guiado, qué turno toca, qué jugada se enseña, si vale la
// soltada, qué dice Lola y por dónde va la manita. Sin SAVE, reloj, azar, DOM ni dibujo. Lo conecta js/comun/nim/primer-jefe.js.
'use strict';
const PP_PRIMER_JEFE_R = Object.freeze((() => {
  const TURNOS = 2;   // los turnos tuyos que van guiados
  const FRASES = Object.freeze([
    'Pierde quien toca la última. ¡Desliza por estas!',
    '¡Muy bien! Ahora desliza por estas.',
    '¡Ahora tú! Deja la última al rival.',
  ]);
  const AVISO = '¡Desliza por las marcadas!';
  // ¿es el nivel del tutorial? El jefe del mundo 1 en fácil, del camino
  const esElJefe = d => !!d && !!d.jefe && d.mundo === 0 && !d.dif && !d.practica && !d.evento && !d.esc && !!d.nim && d.nim.regla === 'tramo';
  // guiado: ese jefe mientras no tenga récord (`mejor`, SAVE.mejor: en fácil la clave es el número global del nivel)
  const esGuiado = (d, mejor) => esElJefe(d) && !((mejor || {})[d.g] !== undefined);
  // `turno`: el tuyo que se está jugando, desde 1
  const guiaEn = turno => turno >= 1 && turno <= TURNOS;
  const frase = turno => (turno >= 1 && turno <= FRASES.length ? FRASES[turno - 1] : null);
  const sin = (up, celdas) => { const u = Array.from(up); for (const i of celdas) u[i] = 0; return u; };
  // la jugada que se enseña: de las que ganan, la más larga (para aprender a deslizar); a igualdad, la primera del motor. null si no hay
  function jugada(motor, up) {
    let mejor = null;
    for (const j of motor.jugadas(up)) if ((!mejor || j.length > mejor.length) && !motor.gana(sin(up, j))) mejor = j;
    return mejor;
  }
  const mismas = (a, b) => a.length === b.length && a.every(i => b.includes(i));
  // ¿vale soltar `celdas`? En el primer intento, solo la enseñada; después, cualquiera
  const vale = (ensenada, celdas, primero) => !primero || !ensenada || mismas(ensenada, celdas);
  // la manita en bucle: de 0 (primera burbuja) a 1 (última), con una pausa en cada punta
  const CICLO = 1.8, ESPERA = 0.15, VIAJE = 0.65;
  const recorrido = t => Math.min(1, Math.max(0, ((t % CICLO) / CICLO - ESPERA) / VIAJE));
  // el punto de la manita entre los centros de las burbujas (en línea recta: de la primera a la última)
  function punto(centros, t) {
    const [x0, y0] = centros[0], [x1, y1] = centros[centros.length - 1], k = recorrido(t);
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  }
  return { TURNOS, FRASES, AVISO, esElJefe, esGuiado, guiaEn, frase, jugada, vale, recorrido, punto };
})());
if (typeof module !== 'undefined') module.exports = PP_PRIMER_JEFE_R;

;
// Fans of Pop · BARRA DE 3 ESTRELLAS DE UN DUELO (dominio puro; tarea 486): se vacía sola durante tus turnos, cada error le quita un trozo de golpe
// y ganando nunca bajas de 1. Estado inmutable { gastado, errores, seg, trozo }: `seg` = segundos de tu turno que cuesta vaciar UNA estrella,
// `trozo` = estrellas que quita un error. Cada función devuelve un estado nuevo; ninguna muta. Sin reloj: el tiempo entra como `dt` en segundos.
'use strict';
const PP_DUELO_ESTRELLAS = Object.freeze((() => {
  const MAX = 3, MIN = 1;
  const recorta = v => Math.min(MAX, Math.max(MIN, v));
  function crea({ seg, trozo } = {}) {
    if (!(seg > 0)) throw new Error('duelo-estrellas: seg debe ser mayor que 0');
    return Object.freeze({ gastado: 0, errores: 0, seg, trozo: trozo === undefined ? 1 : trozo });
  }
  // dt negativo, NaN o 0 no cambian nada (se devuelve el mismo estado)
  const avanza = (e, dt) => (dt > 0 ? Object.freeze({ ...e, gastado: e.gastado + dt }) : e);
  const error = e => Object.freeze({ ...e, errores: e.errores + 1 });
  const valor = e => recorta(MAX - e.gastado / e.seg - e.errores * e.trozo);
  const estrellas = e => Math.min(MAX, Math.max(MIN, Math.ceil(valor(e))));
  // segundos de tu turno que quedan antes de perder la estrella que está en juego (null con 1: esa no se pierde nunca)
  const queda = e => { const v = valor(e); return v <= MIN ? null : (v - (Math.ceil(v) - 1)) * e.seg; };
  // para el Deshacer: vuelve a los errores de la foto
  const quita = (e, errores) => Object.freeze({ ...e, errores: Math.max(0, errores) });
  const segPorEstrella = (burbujas, cfg) => Math.max(1, Math.round(cfg.base + cfg.porBurbuja * burbujas));
  return { crea, avanza, error, valor, estrellas, queda, quita, segPorEstrella };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_ESTRELLAS;

;
// Fans of Pop · LA MESA DEL DUELO (dominio puro; tarea 152, B3b): lo que cambian los compañeros de Duelos de la región 2 en el Nim de filas contra la máquina.
// Una «fila» del duelo es un GRUPO de celdas (`grupo[i]`: su número, -1 fuera de la forma); de salida, cada fila del tablero es un grupo. El Cañonazo parte un
// grupo en dos (el trozo de la derecha toma un número nuevo), el Regalito vuelve a subir una burbuja ya reventada (así el largo de la fila nunca pasa de su forma),
// Prohibido el paso cierra un grupo al rival por un turno (el Escudo ya no es de aquí: para la barra; tarea 798). Sin SAVE, reloj, azar propio ni DOM: el azar y la regla del Nim
// (`gana(filas)`, ppNimGana en js/comun/nim/nimnivel.js) entran por parámetro. Cada función devuelve un resultado nuevo, nunca muta lo recibido.
'use strict';
const PP_DUELO_MESA = Object.freeze((() => {
  const ok = datos => Object.freeze({ ok: true, ...datos });
  const error = e => Object.freeze({ ok: false, error: e });
  // los grupos de salida: una fila del tablero cada uno
  const base = (n, mask) => Array.from(mask, (m, i) => (m ? Math.floor(i / n) : -1));
  // cuántas burbujas arriba hay en cada grupo (índice = número de grupo; con la forma de siempre, una entrada por fila)
  function cuentas(mask, up, grupo) {
    const f = new Array(Math.max(0, ...grupo) + 1).fill(0);
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) f[grupo[i]]++;
    return f;
  }
  // las burbujas arriba de un grupo, en orden
  const celdas = (mask, up, grupo, g) => Array.from(up, (v, i) => i).filter(i => mask[i] && up[i] && grupo[i] === g);
  // dónde cae el grupo en el tablero: su fila y de qué columna a cuál (para marcarlo)
  function tramo(n, grupo, g) {
    const dentro = Array.from(grupo, (v, i) => i).filter(i => grupo[i] === g);
    if (!dentro.length) return null;
    const xs = dentro.map(i => i % n);
    return Object.freeze({ fila: Math.floor(dentro[0] / n), x0: Math.min(...xs), x1: Math.max(...xs) });
  }
  /* ---------- Cañonazo y Regalito ---------- */
  // parte el grupo de la burbuja i (arriba) en dos: i y lo de su izquierda se quedan; lo de su derecha pasa a un grupo nuevo. Hace falta una burbuja arriba a cada lado
  function parte(mask, up, grupo, i) {
    if (!mask[i] || !up[i]) return error('celda_no_valida');
    const g = grupo[i], resto = Array.from(up, (v, k) => k).filter(k => k > i && grupo[k] === g);
    if (!resto.some(k => mask[k] && up[k])) return error('sin_resto');
    const nuevo = Math.max(...grupo) + 1, siguiente = grupo.slice();
    for (const k of resto) siguiente[k] = nuevo;
    return ok({ grupo: siguiente, nuevo });
  }
  // vuelve a subir la burbuja i, que estaba reventada y es de la forma: su grupo gana una (nunca más que las que tuvo)
  function revive(mask, up, i) {
    if (!mask[i]) return error('fuera_de_la_forma');
    if (up[i]) return error('ya_esta_arriba');
    const siguiente = Uint8Array.from(up); siguiente[i] = 1;
    return ok({ up: siguiente });
  }
  /* ---------- Prohibido el paso ---------- */
  // ¿vale cerrar el grupo g? Tiene burbujas y queda otro con ellas (si no, el rival se quedaría sin jugada)
  const cierreValido = (filas, g) => filas[g] > 0 && filas.some((h, j) => j !== g && h > 0);
  // las jugadas [grupo, cuántas] del rival con el grupo `cerrado` (null: ninguno) vedado. Si no le dejara ninguna, el cierre se levanta
  function jugadas(filas, cerrado) {
    const de = veto => filas.flatMap((h, g) => (g === veto ? [] : Array.from({ length: h }, (v, k) => [g, k + 1])));
    const j = de(cerrado);
    return j.length ? j : de(null);
  }
  const deja = (filas, [g, k]) => filas.map((h, j) => (j === g ? h - k : h));
  // ¿gana el rival (el que mueve) con el cierre puesto? Solo cuentan sus jugadas permitidas
  const ganaSin = (filas, cerrado, gana) => jugadas(filas, cerrado).some(j => !gana(deja(filas, j)));
  // la jugada del rival con el cierre puesto: perfecta (deja al otro en posición perdedora si puede) y, con probabilidad `fallo`, una floja de a 1 a 3
  function jugadaRival(filas, cerrado, gana, fallo, azar) {
    const todas = jugadas(filas, cerrado), pick = l => l[Math.min(l.length - 1, Math.floor(azar() * l.length))];
    if (azar() < fallo) return pick(todas.filter(([, k]) => k <= 3));
    const buenas = todas.filter(j => !gana(deja(filas, j)));
    if (buenas.length) return pick(buenas);
    return todas.reduce((a, b) => (filas[b[0]] > filas[a[0]] ? b : a));   // va perdiendo: la más pequeña de la fila más larga, y espera un fallo
  }
  return { base, cuentas, celdas, tramo, parte, revive, cierreValido, jugadas, ganaSin, jugadaRival };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_MESA;

;
// Fans of Pop · LA MESA DEL DUELO, REGIÓN 3 (dominio puro; tarea 723): lo que cambian los compañeros de Duelos del Mundo Píxel en el Nim de filas contra
// la máquina. Teletransporte (pasa una burbuja de un grupo a otro: baja una de arriba y sube un hueco de otra fila), Encoger (cada grupo con 3 o más arriba pierde
// su última burbuja), Lag (el rival tiene que reventar al menos 2 en su turno) y Doble fila (en un turno vales en dos grupos). Un «grupo» es una fila del duelo,
// como en js/comun/nim/duelo-mesa.js (PP_DUELO_MESA, del que se usan las jugadas con fila cerrada). Sin SAVE, reloj, azar propio ni DOM: el azar y la regla
// del Nim (`gana(filas)`) entran por parámetro. Cada función devuelve un resultado nuevo, nunca muta lo recibido.
'use strict';
const PP_DUELO_R3 = Object.freeze((() => {
  const ok = datos => Object.freeze({ ok: true, ...datos });
  const error = e => Object.freeze({ ok: false, error: e });
  /* ---------- Teletransporte ---------- */
  // ¿vale `desde` como burbuja de salida? (arriba y de la forma)
  const salidaValida = (mask, up, desde) => !!mask[desde] && !!up[desde];
  // la burbuja `desde` (arriba) baja y el hueco `hasta` (de la forma, ya reventado y de OTRO grupo) sube: la otra fila gana la que pierde la primera
  function teletransporta(mask, up, grupo, desde, hasta) {
    if (!salidaValida(mask, up, desde)) return error('salida_no_valida');
    if (!mask[hasta] || up[hasta]) return error('llegada_no_valida');
    if (grupo[desde] === grupo[hasta]) return error('misma_fila');
    const siguiente = Uint8Array.from(up); siguiente[desde] = 0; siguiente[hasta] = 1;
    return ok({ up: siguiente });
  }
  /* ---------- Encoger ---------- */
  // cada grupo con 3 o más burbujas arriba pierde su última (la de más a la derecha); si ninguno tiene 3, no hace nada
  function encoge(mask, up, grupo) {
    const ultima = new Map(), cuenta = new Map();
    for (let i = 0; i < up.length; i++) if (mask[i] && up[i]) { cuenta.set(grupo[i], (cuenta.get(grupo[i]) || 0) + 1); ultima.set(grupo[i], i); }
    const quitadas = [...cuenta].filter(([, n]) => n >= 3).map(([g]) => ultima.get(g)).sort((a, b) => a - b);
    if (!quitadas.length) return error('nada_que_encoger');
    const siguiente = Uint8Array.from(up); for (const i of quitadas) siguiente[i] = 0;
    return ok({ up: siguiente, quitadas: Object.freeze(quitadas) });
  }
  /* ---------- Lag ---------- */
  // las jugadas [grupo, cuántas] del rival con la fila `cerrado` vedada (null: ninguna) que revientan al menos `minimo`; si no queda ninguna así, todas
  function jugadas(filas, cerrado, minimo) {
    const todas = PP_DUELO_MESA.jugadas(filas, cerrado), largas = todas.filter(([, k]) => k >= minimo);
    return largas.length ? largas : todas;
  }
  const deja = (filas, [g, k]) => filas.map((h, j) => (j === g ? h - k : h));
  // ¿gana el rival (el que mueve) con el Lag puesto? Solo cuentan sus jugadas permitidas
  const ganaSin = (filas, cerrado, minimo, gana) => jugadas(filas, cerrado, minimo).some(j => !gana(deja(filas, j)));
  // la jugada del rival con el Lag (y el cierre, si lo hay): perfecta si puede y, con probabilidad `fallo`, una floja de las más cortas permitidas
  function jugadaRival(filas, cerrado, minimo, gana, fallo, azar) {
    const todas = jugadas(filas, cerrado, minimo), pick = l => l[Math.min(l.length - 1, Math.floor(azar() * l.length))];
    if (azar() < fallo) { const tope = Math.min(...todas.map(([, k]) => k)) + 2; return pick(todas.filter(([, k]) => k <= tope)); }
    const buenas = todas.filter(j => !gana(deja(filas, j)));
    if (buenas.length) return pick(buenas);
    return todas.reduce((a, b) => (filas[b[0]] > filas[a[0]] ? b : a));   // va perdiendo: de la fila más larga, y espera un fallo
  }
  /* ---------- Doble fila ---------- */
  // ¿vale tocar en el grupo g en este turno? `usados`: los grupos ya tocados en él, en orden; con la Doble fila armada caben dos, sin ella uno
  const filaVale = (usados, g, armada) => usados.includes(g) || usados.length < (armada ? 2 : 1);
  return Object.freeze({ salidaValida, teletransporta, encoge, jugadas, ganaSin, jugadaRival, filaVale });
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_R3;

;
// Fans of Pop · ESCALERA DE LOS DUELOS (dominio puro; tarea 486): qué regla y qué tablero lleva cada duelo y cuántas medias jugadas ve el rival.
// Un dibujo de tablero es un array de strings con '#' (burbuja) y '.' (hueco). El azar se inyecta (`azar()` en [0,1)); sin SAVE ni reloj.
'use strict';
const PP_DUELO_ESCALERA = Object.freeze((() => {
  const MIN_BURBUJAS = 12;
  const POR_DEFECTO = ['####', '####', '####', '####'];
  const regla = ({ jefe, ultimoDeRegion }) => (!jefe ? 'filas' : ultimoDeRegion ? 'cruz' : 'tramo');
  const burbujas = dibujo => dibujo.reduce((a, fila) => a + (fila.match(/#/g) || []).length, 0);
  function forma(candidatas, preferidas, tope, azar) {
    const vale = d => { const b = burbujas(d); return b >= MIN_BURBUJAS && b <= tope; };
    const pref = (preferidas || []).find(vale);
    if (pref) return pref;
    const cand = (candidatas || []).filter(vale);
    if (cand.length) return cand[Math.min(cand.length - 1, Math.floor(azar() * cand.length))];
    return POR_DEFECTO.slice();
  }
  function vista({ rival, mundo, dif }, cfg) {
    const base = cfg.vista[rival] === undefined ? cfg.vista.defecto : cfg.vista[rival];
    const tope = cfg.topeInicial + cfg.topePorMundo * mundo;
    if (base === Infinity && tope >= cfg.perfectoDesde) return Infinity;
    const extra = dif === 2 ? cfg.pesadilla : dif ? cfg.dificil : 0;
    return Math.max(1, Math.min(base, tope) + extra);
  }
  return { regla, forma, burbujas, vista };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_ESCALERA;

;
// Fans of Pop · DUELOS NUEVOS EN EL GENERADOR DE NIVELES (tarea 486, ADR 266): qué regla lleva cada duelo
// contra la máquina, el tablero de hasta 16 burbujas de los jefes y cuántas jugadas ve el rival. Lo usa ppNivelNim (js/comun/mundos/niveles.js);
// las reglas puras, js/comun/nim/duelo-escalera.js; el juego, js/comun/nim/duelo-cruz.js.
'use strict';
/* ---------- el nivel (lo llama ppNivelNim, js/comun/mundos/niveles.js) ---------- */
// la regla del duelo del mundo m
function ppDcRegla(m, jefe) {
  const r = ppRegionDeMundo(m);
  return PP_DUELO_ESCALERA.regla({ jefe, ultimoDeRegion: !!(r && r.ultimo) });
}
// el dibujo del tablero de un jefe con tramo o cruz: hasta 16 burbujas, a ser posible una forma de su mundo
function ppDcForma(m, az, tope = PP_CFG.dueloCruz.tope) {
  const propias = (PP_FORMAS_MUNDO[m] || {})[5] || [];
  const todas = [...PP_FORMAS[5], ...PP_FORMAS[4], ...(PP_FORMAS_EXTRA[5] || []), ...(PP_FORMAS_EXTRA[4] || [])];
  return PP_DUELO_ESCALERA.forma(todas, propias, tope, az);
}
// los jefes disfrazados (PP_JEFES) ven como el CEO: la clave 'jefe' de PP_CFG.dueloCruz.vista
const ppDcVista = (rival, m, dif) => PP_DUELO_ESCALERA.vista({ rival: PP_JEFES.de(rival) ? 'jefe' : rival, mundo: m, dif }, PP_CFG.dueloCruz);

;
// Fans of Pop · EXPANSIÓN DE LAS MANÍAS DEL ESPACIO (dominio puro; tarea 748, nodo N1): qué burbujas caen ADEMÁS de las elegidas en una jugada del
// duelo con manías 'planeta' (el anillo de celdas a distancia de Chebyshev exacta 2 de la celda planeta), 'gemelas' (la pareja de cada gemela) o
// 'planetagemelas' (las dos, hasta punto fijo). Trabaja con bits de la forma (la burbuja b de la forma = bit b), sin reloj, azar, DOM ni SAVE.
// Solo se propaga a través de burbujas que siguen arriba: una pareja ya caída no arrastra su anillo ni su propia pareja.
'use strict';
const PP_DM_EXPANDE = Object.freeze((() => {
  const NUEVAS = Object.freeze(['planeta', 'gemelas', 'planetagemelas']);
  const llevaPlaneta = mania => mania === 'planeta' || mania === 'planetagemelas';
  const llevaGemelas = mania => mania === 'gemelas' || mania === 'planetagemelas';

  // celdas de la forma a distancia de Chebyshev EXACTAMENTE 2 de la celda t (i = y*n + x); mismo criterio que ppEfectoPlaneta
  function anillo(n, mask, t) {
    const x0 = t % n, y0 = (t - x0) / n, out = [];
    for (let y = Math.max(0, y0 - 2); y <= Math.min(n - 1, y0 + 2); y++) {
      for (let x = Math.max(0, x0 - 2); x <= Math.min(n - 1, x0 + 2); x++) {
        if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) === 2 && mask[y * n + x]) out.push(y * n + x);
      }
    }
    return out;
  }

  // ---- validación (falla(txt) lanza el error del motor) ----
  const enForma = (v, pos) => Number.isInteger(v) && v >= 0 && v < pos.length && pos[v] >= 0;
  function validaPlaneta(p, pos, falla) {
    const hay = p.planeta !== undefined && p.planeta !== null;
    if (llevaPlaneta(p.mania) && !hay) falla('falta la celda «planeta» de la manía ' + p.mania);
    if (!llevaPlaneta(p.mania) && hay) falla('«planeta» solo va con la manía planeta o planetagemelas');
    if (hay && !enForma(p.planeta, pos)) falla('«planeta» tiene una celda fuera de la forma (' + p.planeta + ')');
  }
  function validaPareja(par, pos, vistas, falla) {
    if (!Array.isArray(par) || par.length !== 2) falla('cada pareja de «gemelas» lleva dos celdas');
    for (const c of par) {
      if (!enForma(c, pos)) falla('«gemelas» tiene una celda fuera de la forma (' + c + ')');
      if (vistas.has(c)) falla('«gemelas» repite la celda ' + c);
      vistas.add(c);
    }
  }
  function validaGemelas(p, pos, falla) {
    const hay = Array.isArray(p.gemelas) && p.gemelas.length > 0;
    if (llevaGemelas(p.mania) && !hay) falla('faltan las parejas «gemelas» de la manía ' + p.mania);
    if (!llevaGemelas(p.mania) && p.gemelas !== undefined && p.gemelas !== null) falla('«gemelas» solo va con la manía gemelas o planetagemelas');
    const vistas = new Set();
    if (hay) for (const par of p.gemelas) validaPareja(par, pos, vistas, falla);
  }
  const valida = (p, pos, falla) => { validaPlaneta(p, pos, falla); validaGemelas(p, pos, falla); };

  // ---- cálculo: por cada burbuja, las que arrastra al caer (desde la jugada) ----
  const bitDe = (c, pos) => 1 << pos[c];
  function arrastres(p, pos, K) {
    const adj = new Int32Array(K);
    if (llevaPlaneta(p.mania)) adj[pos[p.planeta]] |= anillo(p.n, p.mask, p.planeta).reduce((a, c) => a | bitDe(c, pos), 0);
    if (llevaGemelas(p.mania)) {
      for (const [a, b] of p.gemelas) { adj[pos[a]] |= bitDe(b, pos); adj[pos[b]] |= bitDe(a, pos); }
    }
    return adj;
  }
  // tablas por byte: UNION[k][v] = unión de los arrastres de las burbujas del byte k (8 a 15) cuyo bit está en v
  function tablasPorByte(adj, K) {
    const out = [];
    for (let k = 0; k * 8 < K; k++) {
      const t = new Int32Array(256);
      for (let v = 1; v < 256; v++) {
        const b = 31 - Math.clz32(v & -v), bajo = v & (v - 1);
        t[v] = t[bajo] | (k * 8 + b < K ? adj[k * 8 + b] : 0);
      }
      out.push(t);
    }
    return out;
  }

  // crea la expansión de una forma: `cae(s, bits)` = lo que cae al jugar `bits` con `s` arriba (siempre incluye `bits`, nunca lo que ya estaba caído)
  function crea(p, pos, K) {
    const tabla = tablasPorByte(arrastres(p, pos, K), K);
    const alcanza = r => ((tabla[0][r & 255] | (tabla[1] ? tabla[1][(r >> 8) & 255] : 0)) | r);
    function cae(s, bits) {
      let r = bits, nuevo = alcanza(r) & s | bits;
      while (nuevo !== r) { r = nuevo; nuevo = alcanza(r) & s | bits; }
      return r;
    }
    return Object.freeze({ cae });
  }

  // ---- vista previa (el motor sigue mandando): las celdas que caerían ADEMÁS de las elegidas ----
  // p = { n, mask, mania, planeta, gemelas }; `up` (opcional) = el tablero de antes de jugar (solo arrastra lo que sigue arriba; sin él, toda la forma)
  function vecinas(p, c) {
    const out = [];
    if (llevaPlaneta(p.mania) && c === p.planeta) out.push(...anillo(p.n, p.mask, p.planeta));
    if (llevaGemelas(p.mania)) for (const [a, b] of p.gemelas || []) { if (c === a) out.push(b); else if (c === b) out.push(a); }
    return out;
  }
  function extras(p, celdas, up) {
    const cae = new Set(celdas), cola = Array.from(celdas), out = [];
    while (cola.length) {
      for (const v of vecinas(p, cola.pop())) {
        if (cae.has(v) || (up ? !up[v] : !p.mask[v])) continue;
        cae.add(v); out.push(v); cola.push(v);
      }
    }
    return out.sort((a, b) => a - b);
  }

  return { NUEVAS, anillo, valida, crea, extras };
})());
if (typeof module !== 'undefined') module.exports = PP_DM_EXPANDE;

;
// Fans of Pop · DUELOS CON MANÍAS (dominio puro; tarea 152, nodo A10b): el motor de los duelos de jefe en un tablero n×n (`mask[i]`=1 si hay burbuja en
// la forma, `up[i]`=1 si sigue arriba; i = y*n + x). Regla base 'tramo' (seguidas de una línea) o 'cruz' (las que quieras de una línea); con
// `diagonal` las diagonales en las dos direcciones también son líneas. Pierde quien revienta la última (misère), salvo la manía 'alreves'.
// Manías: nada, tope3, minimo2, candado, dorada, dosfilas, alreves, duras, rebrote y, del Espacio, planeta, gemelas, planetagemelas (su expansión: duelo-manias-expande.js). Sin SAVE, reloj, azar
// propio, DOM ni localStorage: el azar se inyecta (`azar()` en [0,1)). Lo resuelve una vez (memo exacto) para forma de 16 burbujas como mucho.
// Decisiones: una burbuja suelta cuenta como jugada de su FILA (para el candado); si una manía dejara sin jugadas, valen las de la regla base.
'use strict';
const PP_DUELO_MANIAS = Object.freeze((() => {
  const TOPE_BITS = 16, BROTES = 2, LIMITE_TABLA = 8e6;
  const MANIAS = ['nada', 'tope3', 'minimo2', 'candado', 'dorada', 'dosfilas', 'alreves', 'duras', 'rebrote'];
  const ESPACIO = ['planeta', 'gemelas', 'planetagemelas'], VALIDAS = MANIAS.concat(ESPACIO);
  const POP = new Uint8Array(1 << TOPE_BITS);
  for (let i = 1; i < POP.length; i++) POP[i] = POP[i >> 1] + (i & 1);

  // ---- utilidades pequeñas ----
  const pick = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  const minimoPor = (lista, f) => lista.reduce((m, x) => (m === null || f(x) < f(m) ? x : m), null);
  const maximoPor = (lista, f) => lista.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
  const falla = txt => { throw new Error('duelo-manias: ' + txt); };

  // ---- geometría: líneas y selecciones sobre la forma entera ----
  function lineasDe(n, mask, diagonal) {
    const tipos = [['f', (x, y) => y, 1], ['c', (x, y) => x, n]];
    if (diagonal) tipos.push(['d', (x, y) => x - y + n - 1, n + 1], ['a', (x, y) => x + y, n - 1]);
    const out = [];
    for (const [pref, clave, paso] of tipos) {
      const g = new Map();
      for (let i = 0; i < n * n; i++) {
        if (!mask[i]) continue;
        const k = clave(i % n, Math.floor(i / n));
        if (!g.has(k)) g.set(k, []);
        g.get(k).push(i);
      }
      for (const k of [...g.keys()].sort((a, b) => a - b)) out.push({ nombre: pref + k, celdas: g.get(k), paso });
    }
    return out;
  }
  function trozos(celdas, paso) {
    const out = []; let cur = [];
    for (const i of celdas) {
      if (cur.length && i - cur[cur.length - 1] !== paso) { out.push(cur); cur = []; }
      cur.push(i);
    }
    if (cur.length) out.push(cur);
    return out;
  }
  function segmentos(trozo) {
    const out = [];
    for (let a = 0; a < trozo.length; a++) for (let b = a; b < trozo.length; b++) out.push(trozo.slice(a, b + 1));
    return out;
  }
  function subconjuntos(celdas) {
    const out = [];
    for (let s = 1; s < (1 << celdas.length); s++) out.push(celdas.filter((_, j) => (s >> j) & 1));
    return out;
  }
  const seleccionesDe = (regla, l) => (regla === 'cruz' ? subconjuntos(l.celdas) : trozos(l.celdas, l.paso).flatMap(segmentos));
  const bitsDe = (celdas, pos) => celdas.reduce((a, i) => a | (1 << pos[i]), 0);

  // `unicas`: una selección por conjunto de burbujas (la suelta, en su fila); `todas`: una por (línea, conjunto), para 'dosfilas'
  function construyeSel(regla, lineas, pos) {
    const unicas = new Map(), todas = [];
    lineas.forEach((l, li) => {
      for (const c of seleccionesDe(regla, l)) {
        const e = { bits: bitsDe(c, pos), linea: li, n: c.length, celdas: c, lbs: null };
        if (!unicas.has(e.bits)) unicas.set(e.bits, e);
        // una burbuja suelta puede ir en cualquiera de sus líneas (siempre tiene dos): comodín (-1) y una sola vez
        if (c.length > 1) todas.push({ bits: e.bits, linea: -1, lineaReal: li });
        else if (!todas.some(x => x.bits === e.bits)) todas.push({ bits: e.bits, linea: -1, lineaReal: -1 });
      }
    });
    return { unicas: [...unicas.values()], todas };
  }

  // ---- validación de lo que pide `crea` ----
  function celdaDeForma(v, pos, nombre) {
    if (!Number.isInteger(v) || pos[v] === undefined || pos[v] < 0) falla('«' + nombre + '» tiene una celda fuera de la forma (' + v + ')');
    return v;
  }
  function validaForma(p, forma) {
    if (!p || !['tramo', 'cruz'].includes(p.regla)) falla('regla desconocida «' + (p && p.regla) + '» (solo tramo y cruz)');
    if (!VALIDAS.includes(p.mania)) falla('manía desconocida «' + p.mania + '»');
    if (!Number.isInteger(p.n) || p.n < 1 || !Array.isArray(p.mask) || p.mask.length !== p.n * p.n) falla('n y mask no encajan');
    if (forma.length > TOPE_BITS) falla('la forma tiene ' + forma.length + ' burbujas (máximo ' + TOPE_BITS + ')');
  }
  function validaDuras(p) {
    const hay = Array.isArray(p.duras) && p.duras.length > 0;
    if (p.mania === 'duras' && !hay) falla('faltan las celdas «duras» de la manía duras');
    if (p.mania !== 'duras' && hay) falla('«duras» solo va con la manía duras');
  }
  function validaDorada(p) {
    const hay = p.dorada !== undefined && p.dorada !== null;
    if (p.mania === 'dorada' && !hay) falla('falta la celda «dorada» de la manía dorada');
    if (p.mania !== 'dorada' && hay) falla('«dorada» solo va con la manía dorada');
  }
  const extrasDe = (p, pos) => ({
    duras: (p.duras || []).map(c => celdaDeForma(c, pos, 'duras')),
    dorada: p.mania === 'dorada' ? celdaDeForma(p.dorada, pos, 'dorada') : null,
  });
  const formaDe = mask => (Array.isArray(mask) ? mask.map((m, i) => (m ? i : -1)).filter(i => i >= 0) : []);
  const bitDe = (celda, pos) => (celda === null ? 0 : 1 << pos[celda]);

  // ---- el motor ----
  function crea(p) {
    const forma = formaDe(p && p.mask);
    validaForma(p, forma); validaDuras(p); validaDorada(p);
    const { regla, n, mask, mania } = p, diagonal = !!p.diagonal, K = forma.length;
    const pos = new Int16Array(n * n).fill(-1); forma.forEach((i, b) => { pos[i] = b; });
    const lineas = lineasDe(n, mask, diagonal);
    const lineaBits = lineas.map(l => bitsDe(l.celdas, pos));
    const sel = construyeSel(regla, lineas, pos);
    // (para «Mínimo 2», una suelta vale si está sola en una línea de dos celdas o más: las esquinas de una diagonal de una celda no cuentan)
    for (const m of sel.unicas) if (m.n === 1) m.lbs = lineaBits.filter(lb => (lb & m.bits) !== 0 && POP[lb] >= 2);
    const MISERE = mania !== 'alreves', CANDADO = mania === 'candado', REBROTE = mania === 'rebrote', DOSFILAS = mania === 'dosfilas';
    const { duras, dorada: doradaCelda } = extrasDe(p, pos);
    const ESP = ESPACIO.includes(mania);
    if (ESP && typeof PP_DM_EXPANDE === 'undefined') falla('falta cargar duelo-manias-expande.js');
    if (ESP || p.planeta != null || p.gemelas != null) PP_DM_EXPANDE.valida(p, pos, falla);
    const EXP = ESP ? PP_DM_EXPANDE.crea(p, pos, K) : null; // lo que cae además de lo elegido (null = nada: las manías de siempre)
    const durasBit = duras.map(c => bitDe(c, pos)), DURAS = durasBit.reduce((a, b) => a | b, 0), DORADA = bitDe(doradaCelda, pos);
    const nombresLinea = lineas.map(l => l.nombre);
    const filaBits = Array.from({ length: n }, (_, y) => forma.filter(i => Math.floor(i / n) === y).reduce((a, i) => a | (1 << pos[i]), 0));

    // ---- conversiones entre el estado público y los números del motor ----
    const celdasDe = bits => forma.filter((_, b) => (bits >> b) & 1);
    const upABits = up => forma.reduce((a, i, b) => (up[i] ? a | (1 << b) : a), 0);
    const compacta = gp => durasBit.reduce((a, b, j) => ((gp & b) ? a | (1 << j) : a), 0);
    function construye(s, gp, cand, br, t) {
      const up = new Array(n * n).fill(0);
      forma.forEach((i, b) => { if ((s >> b) & 1) up[i] = 1; });
      return Object.freeze({
        up: Object.freeze(up), golpes: Object.freeze(celdasDe(gp)), cand: cand < 0 ? null : nombresLinea[cand], brotes: br,
        dorada: (s & DORADA) ? doradaCelda : null, turno: t ? 'rival' : 'yo',
      });
    }
    function lineaCerrada(e, s) {
      if (!CANDADO || e.cand == null) return -1;
      const cand = nombresLinea.indexOf(e.cand);
      if (cand < 0) falla('línea cerrada desconocida «' + e.cand + '»');
      return (lineaBits[cand] & s) ? cand : -1;
    }
    const golpesDe = e => bitsDe((e.golpes || []).filter(c => pos[c] >= 0 && (DURAS & (1 << pos[c]))), pos);
    function interno(e) {
      if (!e || !Array.isArray(e.up) || e.up.length !== n * n) falla('estado inválido');
      const s = upABits(e.up);
      return { s, gp: golpesDe(e), cand: lineaCerrada(e, s), br: REBROTE ? e.brotes | 0 : 0, t: e.turno === 'rival' ? 1 : 0 };
    }
    function aBits(s, celdas) {
      if (!Array.isArray(celdas) || !celdas.length || new Set(celdas).size !== celdas.length) return null;
      let b = 0;
      for (const i of celdas) {
        if (!Number.isInteger(i) || i < 0 || i >= n * n || pos[i] < 0 || !((s >> pos[i]) & 1)) return null;
        b |= 1 << pos[i];
      }
      return b;
    }

    // ---- las jugadas legales de un estado (números): `{ bits, linea }` ----
    const cabe = (m, s) => (m.bits & s) === m.bits;
    const sola = (m, s) => m.lbs.some(lb => POP[lb & s] === 1);
    const FILTRO = {
      tope3: m => m.n <= 3,
      minimo2: (m, s) => m.n >= 2 || sola(m, s),
      candado: (m, s, cand) => m.linea !== cand,
    };
    // Las jugadas de un estado se escriben en buffers por nivel de recursión (sin reservar memoria en el cálculo): `BB` bits y `BL` línea
    const unicas = sel.unicas, todasS = sel.todas;
    const NIVELES = K + duras.length + BROTES + 3, NIVEL_PUB = NIVELES - 1;
    const maxJug = unicas.length + (DOSFILAS ? (todasS.length * (todasS.length - 1)) / 2 : 0);
    let BB = null, BL = null, LB = null, LL = null;
    function buffers() {
      if (BB) return;
      BB = Array.from({ length: NIVELES }, () => new Int32Array(maxJug)); BL = Array.from({ length: NIVELES }, () => new Int32Array(DOSFILAS ? 1 : maxJug));
      LB = new Int32Array(todasS.length); LL = new Int32Array(todasS.length);
    }
    function llenaBase(s, cand, niv, f) {
      buffers();
      const bits = BB[niv], lin = BL[niv];
      let c = 0;
      for (let i = 0; i < unicas.length; i++) {
        const m = unicas[i];
        if ((m.bits & s) === m.bits && (!f || f(m, s, cand))) { bits[c] = m.bits; lin[c++] = m.linea; }
      }
      return c;
    }
    function llenaParejas(s, niv) {
      const bits = BB[niv];
      let c = llenaBase(s, -1, niv, null), l = 0;
      for (const m of todasS) if ((m.bits & s) === m.bits) { LB[l] = m.bits; LL[l++] = m.lineaReal; }
      for (let a = 0; a < l; a++) {
        for (let b = a + 1; b < l; b++) if ((LB[a] & LB[b]) === 0 && (LL[a] !== LL[b] || LL[a] < 0)) bits[c++] = LB[a] | LB[b];
      }
      return c;
    }
    function llena(s, cand, niv) {
      buffers();
      if (DOSFILAS) return llenaParejas(s, niv);
      const f = FILTRO[mania], c = llenaBase(s, cand, niv, f);
      return c === 0 && f ? llenaBase(s, cand, niv, null) : c;
    }
    // jugadas de un estado como objetos `{ bits, linea }`, sin repetidas (para la API; el cálculo usa los buffers)
    function genera(s, cand) {
      const c = llena(s, cand, NIVEL_PUB), vistos = new Set(), out = [];
      for (let j = 0; j < c; j++) {
        const bits = BB[NIVEL_PUB][j];
        if (!vistos.has(bits)) { vistos.add(bits); out.push({ bits, linea: DOSFILAS ? -1 : BL[NIVEL_PUB][j] }); }
      }
      return out;
    }

    // ---- una jugada aplicada: el estado siguiente queda en T (se lee en seguida, antes de recursar) ----
    const T = { s: 0, gp: 0, cand: -1, br: 0, t: 0, repite: false, brote: -1 };
    function brota(s) {
      const filas = [];
      for (let y = 0; y < n; y++) { const c = POP[s & filaBits[y]]; if (c > 0) filas.push([c, y]); }
      filas.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [, y] of filas) {
        const huecos = filaBits[y] & ~s;
        if (huecos) return 31 - Math.clz32(huecos & -huecos);
      }
      return -1;
    }
    function transita(s, gp, br, t, m) {
      const fresca = m.bits & DURAS & ~gp;
      let s2 = s & ~(EXP ? EXP.cae(s, m.bits) : m.bits & ~fresca);
      const repite = s2 !== 0 && (m.bits & DORADA & s) !== 0;
      let brote = -1, br2 = br;
      if (s2 !== 0 && br > 0 && t === 0) {
        brote = brota(s2);
        if (brote >= 0) { s2 |= 1 << brote; br2 = br - 1; }
      }
      T.s = s2; T.gp = gp | fresca; T.cand = CANDADO && (lineaBits[m.linea] & s2) ? m.linea : -1; T.br = br2; T.t = repite ? t : 1 - t; T.repite = repite; T.brote = brote;
    }

    // ---- resolución exacta con memo: valor = distancia*2 + (gana quien mueve ? 1 : 0) ----
    const G = 1 << duras.length, C = CANDADO ? lineas.length + 1 : 1, BRM = REBROTE ? BROTES + 1 : 1, TM = REBROTE ? 2 : 1;
    const filasTabla = (1 << K) * G * C * BRM * TM;
    const tabla = filasTabla <= LIMITE_TABLA ? null : new Map(); // Map solo si la tabla en memoria sería enorme
    let memo = null;
    const clave = (s, gp, cand, br, t) => (((s * G + (G === 1 ? 0 : compacta(gp))) * C + cand + 1) * BRM + br) * TM + (REBROTE ? t : 0);
    const VALOR_FIN = MISERE ? 1 : 0, m1 = { bits: 0, linea: -1 };
    // Candado: de cada estado se calcula una vez, por línea, la mejor distancia ganadora y la peor; así vale para cualquier línea cerrada
    const NL = lineas.length;
    let aMenor = null, aMayor = null, aHecho = null;
    function agrega(s, niv) {
      if (!aMenor) { aMenor = new Int16Array((1 << K) * NL); aMayor = new Int16Array((1 << K) * NL); aHecho = new Uint8Array(1 << K); }
      if (aHecho[s]) return;
      const o = s * NL;
      for (let li = 0; li < NL; li++) { aMenor[o + li] = 255; aMayor[o + li] = -1; }
      const c = llenaBase(s, -1, niv, null), bits = BB[niv], lin = BL[niv];
      for (let j = 0; j < c; j++) {
        m1.bits = bits[j]; m1.linea = lin[j];
        transita(s, 0, 0, 0, m1);
        const h = valor(T.s, 0, T.cand, 0, 0, niv + 1), d = h >> 1, li = o + lin[j];
        if (!(h & 1) && d < aMenor[li]) aMenor[li] = d;
        if (d > aMayor[li]) aMayor[li] = d;
      }
      aHecho[s] = 1;
    }
    function valorCandado(s, cand, niv) {
      agrega(s, niv);
      const o = s * NL;
      let menor = 255, mayor = -1;
      for (let li = 0; li < NL; li++) {
        if (li === cand) continue;
        if (aMenor[o + li] < menor) menor = aMenor[o + li];
        if (aMayor[o + li] > mayor) mayor = aMayor[o + li];
      }
      if (mayor < 0) for (let li = 0; li < NL; li++) { menor = Math.min(menor, aMenor[o + li]); mayor = Math.max(mayor, aMayor[o + li]); }
      return ((menor < 255 ? 1 + menor : 1 + mayor) << 1) | (menor < 255 ? 1 : 0);
    }
    function valor(s, gp, cand, br, t, niv) {
      if (s === 0) return VALOR_FIN;
      const k = clave(s, gp, cand, br, t), previo = tabla ? tabla.get(k) : memo[k];
      if (previo !== undefined && previo >= 0) return previo;
      const v = CANDADO ? valorCandado(s, cand, niv) : (SIMPLE ? valorSimple(s, niv) : valorGeneral(s, gp, cand, br, t, niv));
      if (tabla) tabla.set(k, v); else memo[k] = v;
      return v;
    }
    // Manías sin estado extra (el estado es solo qué burbujas siguen arriba): camino corto, sin `transita`
    const SIMPLE = !CANDADO && !REBROTE && !DORADA && duras.length === 0;
    function valorSimple(s, niv) {
      const c = llena(s, -1, niv), bits = BB[niv];
      let hayG = false, menor = 255, mayor = 0;
      for (let j = 0; j < c; j++) {
        const s2 = s & ~(EXP ? EXP.cae(s, bits[j]) : bits[j]), h = s2 === 0 ? VALOR_FIN : (memo && memo[s2] >= 0 ? memo[s2] : valor(s2, 0, -1, 0, 0, niv + 1)), d = h >> 1;
        if (!(h & 1)) { hayG = true; if (d < menor) menor = d; }
        if (d > mayor) mayor = d;
      }
      return ((hayG ? 1 + menor : 1 + mayor) << 1) | (hayG ? 1 : 0);
    }
    function valorGeneral(s, gp, cand, br, t, niv) {
      const c = llena(s, cand, niv), bits = BB[niv], lin = BL[niv];
      let hayG = false, menor = 255, mayor = 0;
      for (let j = 0; j < c; j++) {
        m1.bits = bits[j]; m1.linea = DOSFILAS ? -1 : lin[j];
        transita(s, gp, br, t, m1);
        const rep = T.repite, h = valor(T.s, T.gp, T.cand, T.br, T.t, niv + 1), d = h >> 1;
        if (rep ? (h & 1) : !(h & 1)) { hayG = true; if (d < menor) menor = d; }
        if (d > mayor) mayor = d;
      }
      return ((hayG ? 1 + menor : 1 + mayor) << 1) | (hayG ? 1 : 0);
    }
    const resuelve = e => {
      if (!tabla && !memo) memo = new Int16Array(filasTabla).fill(-1);
      const x = interno(e);
      return valor(x.s, x.gp, x.cand, x.br, x.t, 0);
    };

    // ---- jugadas evaluadas ----
    function evalua(e) {
      const x = interno(e), out = [];
      if (!tabla && !memo) memo = new Int16Array(filasTabla).fill(-1);
      if (x.s === 0) return out;
      for (const m of genera(x.s, x.cand)) {
        transita(x.s, x.gp, x.br, x.t, m);
        const rep = T.repite, h = valor(T.s, T.gp, T.cand, T.br, T.t, 0);
        out.push({ bits: m.bits, linea: m.linea, celdas: celdasDe(m.bits), win: rep ? !!(h & 1) : !(h & 1), d: h >> 1 });
      }
      return out;
    }
    const mejorGanadora = ms => minimoPor(ms.filter(m => m.win), m => m.d);

    // ---- API ----
    function aplica(e, celdas) {
      const x = interno(e), bits = aBits(x.s, celdas);
      const m = bits === null ? null : genera(x.s, x.cand).find(j => j.bits === bits);
      if (!m) falla('jugada ilegal (' + JSON.stringify(celdas) + ')');
      transita(x.s, x.gp, x.br, x.t, m);
      const fin = T.s === 0 ? ((MISERE === (x.t === 1)) ? 'yo' : 'rival') : null;
      return Object.freeze({ estado: construye(T.s, T.gp, T.cand, T.br, T.t), repite: T.repite, brote: T.brote >= 0 ? forma[T.brote] : null, fin });
    }
    function legal(e, celdas) {
      const x = interno(e), bits = aBits(x.s, celdas);
      return bits !== null && genera(x.s, x.cand).some(j => j.bits === bits);
    }
    function encamino(e, celdas) {
      if (Array.isArray(celdas) && !celdas.length) return true;
      const x = interno(e), bits = aBits(x.s, celdas);
      return bits !== null && genera(x.s, x.cand).some(j => (j.bits & bits) === bits);
    }
    function ganadoraCon(e, celdas) {
      if (!Array.isArray(celdas) || new Set(celdas).size !== celdas.length) return null;
      const x = interno(e), bits = celdas.length ? aBits(x.s, celdas) : 0;
      if (bits === null) return null;
      const m = mejorGanadora(evalua(e).filter(j => (j.bits & bits) === bits));
      return m ? m.celdas.filter(c => !celdas.includes(c)) : null;
    }
    function elige(e, vista, azar) {
      const ms = evalua(e);
      if (!ms.length) return null;
      const ve = m => 1 + m.d <= vista, ganan = ms.filter(m => m.win && ve(m));
      if (ganan.length) {
        const mejor = Math.min(...ganan.map(m => m.d));
        return pick(ganan.filter(m => m.d === mejor), azar).celdas.slice();
      }
      const resto = ms.filter(m => !(!m.win && ve(m)));
      return (resto.length ? pick(resto, azar) : maximoPor(ms, m => m.d)).celdas.slice();
    }
    return Object.freeze({
      inicio: up => {
        if (!Array.isArray(up) || up.length !== n * n) falla('up no encaja con la forma');
        const s = upABits(up);
        return construye(s, 0, -1, REBROTE ? BROTES : 0, 0);
      },
      jugadas: e => { const x = interno(e); return x.s === 0 ? [] : genera(x.s, x.cand).map(m => celdasDe(m.bits)); },
      legal,
      encamino,
      aplica,
      gana: e => (resuelve(e) & 1) === 1,
      distancia: e => resuelve(e) >> 1,
      ganadora: e => { const m = mejorGanadora(evalua(e)); return m ? m.celdas.slice() : null; },
      ganadoraCon,
      elige,
    });
  }
  return { crea, MANIAS: Object.freeze(MANIAS.slice()), MANIAS_ESPACIO: Object.freeze(ESPACIO.slice()) };
})());
if (typeof module !== 'undefined') module.exports = PP_DUELO_MANIAS;

;
// Fans of Pop · LAS MANÍAS EN EL GENERADOR DE NIVELES (tarea 152, nodo A10b): qué manía, qué tablero y qué burbujas especiales lleva el duelo de cada
// jefe disfrazado (js/comun/mundos/regiones/jefes.js), y el segundo asalto del jefazo. Lo llama ppNivelNim (js/comun/mundos/niveles.js) al final.
// Pepins eligió el 04-12-2026 las manías SOBRE el duelo de hoy (deslizar en fila o columna los jefes, cualquiera de una línea el jefazo) y, en las
// regiones con `diagonal`, también en diagonal. El motor, js/comun/nim/duelo-manias.js; el juego, js/comun/nim/duelo-manias-juego.js.
'use strict';
const PP_DM_NIVEL = Object.freeze((() => {
  // burbujas como mucho por manía: las que llevan más estado tardan más en resolverse (medido en node, cruz con diagonal en 16: de 70 a 900 ms)
  const TOPE = Object.freeze({ candado: 14, dosfilas: 14, duras: 14, rebrote: 14, planeta: 14, gemelas: 14, planetagemelas: 12 });
  const DURAS = 3;
  // las manías en las que importa quién abre (el tablero puede salir imposible): se busca otro, hasta INTENTOS veces
  const ASIMETRICAS = Object.freeze(['rebrote']), INTENTOS = 12;
  const tope = (mania, general) => Math.min(general, TOPE[mania] || general);
  const celdasDe = mask => { const out = []; for (let i = 0; i < mask.length; i++) if (mask[i]) out.push(i); return out; };
  function escoge(celdas, k, azar) {
    const a = celdas.slice(), out = [];
    while (out.length < k && a.length) out.push(a.splice(Math.min(a.length - 1, Math.floor(azar() * a.length)), 1)[0]);
    return out.sort((x, y) => x - y);
  }
  const lado = mask => Math.round(Math.sqrt(mask.length));
  // la celda planeta: entre las de la forma cuyo anillo (distancia de Chebyshev 2) lleva 2 burbujas o más; si ninguna, las de más burbujas en su anillo
  function elegirPlaneta(mask, azar, quita) {
    const n = lado(mask), cuenta = c => PP_DM_EXPANDE.anillo(n, mask, c).length;
    const cs = celdasDe(mask).filter(c => c !== quita), mejor = Math.max(1, ...cs.map(cuenta));
    const buenas = cs.filter(c => cuenta(c) >= 2), vale = buenas.length ? buenas : cs.filter(c => cuenta(c) === mejor);
    return escoge(vale.length ? vale : cs, 1, azar)[0];
  }
  // una pareja de gemelas: una celda al azar y la compañera de otra fila y otra columna, lo más lejos posible (empates, al azar)
  function pareja(cs, n, azar) {
    const [a] = escoge(cs, 1, azar), x = c => c % n, y = c => Math.floor(c / n);
    const puntos = c => Math.max(Math.abs(x(c) - x(a)), Math.abs(y(c) - y(a))) + (x(c) !== x(a) && y(c) !== y(a) ? 100 : 0);
    const otras = cs.filter(c => c !== a), mejor = Math.max(...otras.map(puntos));
    return [a, escoge(otras.filter(c => puntos(c) === mejor), 1, azar)[0]].sort((p, q) => p - q);
  }
  // las gemelas: 2 parejas (1 si la forma tiene menos de 5 burbujas) sin tocar la celda del planeta
  function elegirGemelas(mask, azar, quita) {
    const n = lado(mask), out = [];
    let cs = celdasDe(mask).filter(c => c !== quita);
    for (let k = celdasDe(mask).length < 5 ? 1 : 2; k > 0 && cs.length >= 2; k--) {
      const par = pareja(cs, n, azar);
      out.push(par);
      cs = cs.filter(c => !par.includes(c));
    }
    return out;
  }
  // lo que la manía añade al tablero: las duras, la dorada, el planeta o las gemelas, elegidas con el azar del nivel
  function especiales(mania, mask, azar) {
    if (mania === 'duras') return { duras: escoge(celdasDe(mask), DURAS, azar) };
    if (mania === 'dorada') return { dorada: escoge(celdasDe(mask), 1, azar)[0] };
    const out = {};
    if (mania === 'planeta' || mania === 'planetagemelas') out.planeta = elegirPlaneta(mask, azar, -1);
    if (mania === 'gemelas' || mania === 'planetagemelas') out.gemelas = elegirGemelas(mask, azar, out.planeta);
    return out;
  }
  // las manías de un jefe: la suya, una por asalto (el jefazo) o ninguna
  const maniasDe = j => (j ? (j.manias || (j.mania ? [j.mania] : [])) : []);
  return { tope, especiales, maniasDe, DURAS, ASIMETRICAS, INTENTOS };
})());
// el tablero de un asalto: forma, burbujas y manía, con el tope de burbujas de su manía. «Dos filas» se juega tocando y con ¡LISTO! ('cruz'):
// deslizando, cada gesto es una sola línea
function ppDmAsalto(m, mania, diagonal, regla, az) {
  for (let intento = 1; ; intento++) {
    const a = ppDmTablero(m, mania, diagonal, regla, az);
    if (!PP_DM_NIVEL.ASIMETRICAS.includes(mania) || intento >= PP_DM_NIVEL.INTENTOS || ppDmSeGana(a)) return a;
  }
}
// ¿lo puedes ganar? Abres tú si la posición es buena para quien abre; si no, abre el jefe (ppNimEmpieza): hace falta que para él sea mala.
// Con Rebrote no es lo mismo abrir tú que abrir él (solo brota tras TU turno), así que un tablero puede ser imposible.
function ppDmSeGana(a) {
  const m = PP_DUELO_MANIAS.crea({ regla: a.regla, n: a.lado, mask: Array.from(a.mask), diagonal: a.diagonal, mania: a.mania, duras: a.duras, dorada: a.dorada, planeta: a.planeta, gemelas: a.gemelas });
  const e = m.inicio(Array.from(a.need));
  return m.gana({ ...e, turno: 'yo' }) || !m.gana({ ...e, turno: 'rival' });
}
// un tablero cualquiera para esa manía (con el azar del nivel)
function ppDmTablero(m, mania, diagonal, regla, az) {
  const dibujo = ppDcForma(m, az, PP_DM_NIVEL.tope(mania, PP_CFG.dueloCruz.tope)), n = dibujo.length, mask = new Uint8Array(n * n);
  dibujo.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === '#') mask[y * n + x] = 1; }));
  return { lado: n, mask, need: Array.from(mask), mania, diagonal, regla: mania === 'dosfilas' ? 'cruz' : regla, ...PP_DM_NIVEL.especiales(mania, mask, az) };
}
// el nivel `d` de un jefe con su manía (o tal cual si su jefe no tiene ni manía ni diagonal, o el duelo es el de siempre por filas)
function ppDmNivel(d, m, az) {
  if (!d.jefe || !d.nim || !d.nim.regla || d.nim.regla === 'filas') return d;
  const r = ppRegionDeMundo(m), diagonal = !!(r && r.region.diagonal), manias = PP_DM_NIVEL.maniasDe(PP_JEFES.de(d.nim.rival));
  if (!manias.length && !diagonal) return d;
  const [primero, segundo] = (manias.length ? manias : ['nada']).map(k => ppDmAsalto(m, k, diagonal, d.nim.regla, az));
  const { lado, mask, need, ...resto } = primero;
  return { ...d, lado, mask, need, nim: { ...d.nim, ...resto, asalto: 1, segundo: segundo || null } };
}

;
// Fans of Pop · REGIONES: los 100 mundos del juego van en 10 regiones de 10 mundos. Aquí está la lista de regiones (nombre, truco
// propio, rival del jefazo) y la función con la que el archivo de cada región (js/regiones/rNN-*.js) rellena sus mundos; los datos
// de cada mundo viven en esos archivos. Lógica pura: sin pantalla, sin azar, sin reloj y sin guardado.
// Se carga antes de js/comun/mundos/niveles.js, que arma PP_MUNDOS con ppMundosAbiertos().
'use strict';
const PP_MUNDOS_POR_REGION = 10;
// n: número de región (1-10) · truco: la regla nueva de la región (null = las burbujas de siempre) · jefazo: rival del jefe del
// último mundo de la región (null = el CEO de siempre) · mundos: los datos de sus mundos, que rellena ppRegistraRegion
const PP_REGIONES = [
  { n: 1, nombre: 'Dulce Hogar', truco: null, jefazo: 'ceoespacial', mundos: [] },
  { n: 2, nombre: 'Valle Arcoíris', truco: 'aspa', jefazo: null, diagonal: true, mundos: [] },   // diagonal: en los duelos de jefe, también en diagonal (A10b)
  { n: 3, nombre: 'Mundo Píxel', truco: 'tunel', jefazo: null, mundos: [] },   // tarea 614: ocupa el hueco de la Granja Feliz (setos), que queda como idea
  { n: 4, nombre: 'Espacio Profundo', truco: 'gemelos', jefazo: null, mundos: [] },
  { n: 5, nombre: 'Pueblo de las Estaciones', truco: 'gigante', jefazo: null, mundos: [] },
  { n: 6, nombre: 'Mundo Fans Of', truco: 'fans', jefazo: null, mundos: [] },
  { n: 7, nombre: 'Reino de los Cuentos', truco: 'espejo', jefazo: null, mundos: [] },
  { n: 8, nombre: 'Mercado del Mundo', truco: 'color', jefazo: null, mundos: [] },
  { n: 9, nombre: 'Parque de los Sueños', truco: 'saltarina', jefazo: null, mundos: [] },
  { n: 10, nombre: 'Galaxia de Caramelo', truco: 'mezcla', jefazo: null, mundos: [] },
];
// El archivo de una región le da sus mundos: los 10 a la vez y en orden de región (la 2 después de la 1…), para que cada mundo tenga
// siempre el mismo número (el nivel global y las partidas guardadas dependen de él) y el jefazo caiga en el mundo 10 de la región.
// Un fallo aquí es de programación (región que no existe, repetida, fuera de orden, incompleta o tarde): lanza.
// `aMedias`: la región que se está construyendo puede llevar menos de 10; detrás de ella no entra ninguna (sus niveles cambiarían de número).
let ppRegionesCerradas = false;
function ppRegistraRegion(n, mundos, { aMedias = false } = {}) {
  const r = PP_REGIONES[n - 1];
  if (ppRegionesCerradas) throw new Error('ppRegistraRegion: la región ' + n + ' llega tarde (PP_MUNDOS ya está hecho: cárgala antes de js/comun/mundos/niveles.js)');
  if (!r || r.n !== n) throw new Error('ppRegistraRegion: no existe la región ' + n);
  if (r.mundos.length) throw new Error('ppRegistraRegion: la región ' + n + ' ya tiene sus mundos');
  if (n > 1 && PP_REGIONES[n - 2].mundos.length !== PP_MUNDOS_POR_REGION) throw new Error('ppRegistraRegion: la región ' + n + ' va después de la ' + (n - 1));
  const cabe = Array.isArray(mundos) && (mundos.length === PP_MUNDOS_POR_REGION || (aMedias && mundos.length > 0 && mundos.length < PP_MUNDOS_POR_REGION));
  if (!cabe) throw new Error('ppRegistraRegion: la región ' + n + ' lleva ' + PP_MUNDOS_POR_REGION + ' mundos justos');
  r.mundos.push(...mundos);
}
// Los mundos de las regiones que ya tienen datos, en orden (la lista plana que usa el juego)
function ppMundosAbiertos() { return PP_REGIONES.flatMap(r => r.mundos); }
// js/comun/mundos/niveles.js arma PP_MUNDOS con esto: desde aquí ya no entra ninguna región (llegaría tarde y PP_MUNDOS no la tendría)
function ppCierraRegiones() { ppRegionesCerradas = true; return ppMundosAbiertos(); }
// Los 100 huecos del selector: n (1-100), su región (1-10), los datos del mundo (o null) y si está abierto (tiene datos)
function ppHuecosMundo() {
  const huecos = [];
  for (const r of PP_REGIONES) {
    for (let i = 0; i < PP_MUNDOS_POR_REGION; i++) {
      const mundo = r.mundos[i] || null;
      huecos.push({ n: (r.n - 1) * PP_MUNDOS_POR_REGION + i + 1, region: r.n, mundo, abierto: !!mundo });
    }
  }
  return huecos;
}
// Región de un mundo dado por su índice (0 = el primero de PP_MUNDOS) y si es el último de ella. Fuera de rango: null.
function ppRegionDeMundo(m) {
  if (!Number.isInteger(m) || m < 0) return null;
  const r = PP_REGIONES[Math.floor(m / PP_MUNDOS_POR_REGION)];
  return r && r.mundos.length ? { region: r, ultimo: m % PP_MUNDOS_POR_REGION === PP_MUNDOS_POR_REGION - 1 } : null;
}
// El número de región de un mundo de PP_MUNDOS; si no tiene, es un fallo de programación (PP_MUNDOS y PP_REGIONES no casan): lanza.
function ppNumeroDeRegion(m) {
  const r = ppRegionDeMundo(m);
  if (!r) throw new Error('ppNumeroDeRegion: el mundo ' + m + ' no está en ninguna región con datos');
  return r.region.n;
}
