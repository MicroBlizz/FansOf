// Fans of Pop · lo nuevo de Yoshi (Pepins, 28-11-2026; siempre activo, su flag se retiró el 01-12-2026): caminos y plataformas de 7 mundos (tarea 324),
// la Pesadilla del Jardín pintada (425) y bichos sin cara (426).
// Sus dibujos se piden la primera vez que se pintan (sin esperar en la splash) y cada pieza usa lo suyo en cuanto llega. Quien lo usa: js/comun/camino/mapa.js y js/comun/dibujo/pintar.js.
'use strict';
const PP_YOSHI = (() => {
  const caminos = ['heladeria', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio'];
  const bichos = ['mariposa', 'mariquita', 'hoja', 'dango', 'marcianito'];   // su versión sin cara: f-<bicho>-y.png
  // cuánto se aparta el centro de la cara de cada plataforma del centro de su imagen (fracción del lado mayor), medido en los PNG:
  // así el número del nivel cae en medio
  const cara = Object.freeze({
    'bosque-nivel': [-0.02, -0.061], 'bosque-vs': [-0.014, 0.039], 'espacio-nivel': [-0.041, -0.045], 'espacio-vs': [-0.002, 0.009],
    'feria-nivel': [-0.005, -0.057], 'feria-vs': [-0.02, -0.018], 'heladeria-nivel': [-0.02, -0.02], 'heladeria-vs': [-0.018, 0],
    'mar-nivel': [-0.014, -0.018], 'mar-vs': [-0.011, 0.023], 'nubes-nivel': [0.025, -0.059], 'nubes-vs': [0, 0.018],
    'sakura-nivel': [0.009, -0.016], 'sakura-vs': [-0.018, -0.034],
  });
  const imagenes = Object.freeze(['fondo-jardin-pesadilla', ...bichos.map(b => 'f-' + b + '-y'),
    ...caminos.flatMap(w => ['suelo', 'adorno-1', 'adorno-2', 'adorno-3', 'nivel', 'vs'].map(s => 'cm-' + w + '-' + s))]);
  let pedido = false;
  const ruta = src => (typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src);   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
  const carga = k => ppCargaUna(k, ruta('img-liso/' + k + '.png'), () => new Image());
  // pide los dibujos nuevos, una sola vez aunque se llame en cada pintado
  const pide = () => {
    if (pedido) return;
    pedido = true;
    imagenes.forEach(carga);
  };
  // REGIÓN 2 EN PRUEBAS (tarea 152, nodo B7; Pepins, 03-12-2026): el panel DEV pinta el camino que estés viendo con el fondo y las
  // piezas de un mundo nuevo, para ver su arte antes de que el mundo exista. Solo en esta pestaña: no se guarda y nadie más lo pide.
  const enPrueba = Object.freeze(['prado', 'molinos', 'lago', 'huerto', 'girasoles', 'colmena', 'puente', 'mirador', 'lavanda', 'cascada']);   // mundos 11 a 20
  const prueba = { w: null };
  // las cositas que flotan de cada mundo de la región 2 (Pepins, 03-12-2026). Cuando los mundos existan (B2) pasan a PP_FLOTA_MUNDO de
  // js/comun/dibujo/sprites.js; hasta entonces solo las pide y las pinta el panel DEV (js/comun/dibujo/pintar.js las mira si el fondo no tiene las suyas)
  const flotas = Object.freeze({
    prado: ['mariposa', 'mariquita', 'conejito', 'oruga', 'caracol'], molinos: ['harina', 'espiga', 'ratoncito', 'pan', 'molinillo'],
    lago: ['pato', 'ranita', 'nenufar', 'libelula', 'pececito'], huerto: ['fresa', 'zanahoria', 'tomate', 'regadera', 'gusanito'],
    girasoles: ['girasol', 'pipa', 'pollito', 'pajarito', 'mariposa'], colmena: ['abeja', 'tarromiel', 'gotamiel', 'osito', 'florecita'],
    puente: ['barquito', 'koi', 'piedrita', 'farolillo', 'hojanenufar'], mirador: ['globo', 'nube', 'cometa', 'aerostatico', 'estrellita'],
    lavanda: ['lavanda', 'vela', 'luna', 'polilla', 'sombrerito'], cascada: ['arcoiris', 'gota', 'cristal', 'estrellita', 'unicornio'],
  });
  // las de un fondo en pruebas ('fondo-prado' → ['f-mariposa', ...]), o [] si no está en pruebas
  const flotaPrueba = fondo => { const w = String(fondo).replace('fondo-', ''); return w === prueba.w && flotas[w] ? flotas[w].map(n => 'f-' + n) : []; };
  const piezasDe = w => ['fondo-' + w, ...['suelo', 'adorno-1', 'adorno-2', 'adorno-3', 'nivel', 'vs'].map(s => 'cm-' + w + '-' + s)];
  // pone (o quita, con null) el mundo en pruebas y pide sus dibujos; false si no es uno de los de prueba
  const probar = w => {
    if (w !== null && !enPrueba.includes(w)) return false;
    prueba.w = w;
    if (w) [...piezasDe(w), ...flotaPrueba('fondo-' + w)].forEach(carga);   // y sus cositas que flotan
    return true;
  };
  const probando = () => prueba.w;
  // el fondo que pinta el camino: el del mundo, o el del mundo en pruebas
  const fondoMapa = fondo => (prueba.w ? 'fondo-' + prueba.w : fondo);
  // el filo de la carretera de cada camino: un tono oscuro de su suelo (media del PNG, más oscura), en vez del blanco (Pepins, 03-12-2026)
  const filos = Object.freeze({
    heladeria: '#e08a1c', feria: '#df5c3b', nubes: '#7fa8d8', bosque: '#718532', mar: '#d99a22', sakura: '#8b6a5f', espacio: '#4982cd',
    prado: '#637d2e', molinos: '#c07a20', lago: '#2fa0b0', huerto: '#7e683d', girasoles: '#d38717', colmena: '#e0a800',
    puente: '#757263', mirador: '#ad8658', lavanda: '#9278c0', cascada: '#646d8a',
  });
  // el camino de un mundo por su fondo ('fondo-feria' → 'feria'), o null si no tiene
  const camino = fondo => { const w = String(fondo).replace('fondo-', ''); return caminos.includes(w) || (w === prueba.w && w !== null) ? w : null; };
  const filo = fondo => { const w = camino(fondo); return (w && filos[w]) || null; };
  // la clave del dibujo de un flotante: la versión sin cara si toca y ya llegó
  const flotante = (k, img) => (bichos.includes(k.slice(2)) && img[k + '-y'] ? k + '-y' : k);
  // los adornos del camino: 2 de cada 5 huecos, sin repetir el mismo seguido, a un lado y otro y de tamaños distintos
  const adorno = i => {
    if (i % 5 !== 1 && i % 5 !== 3) return null;
    return { n: 1 + (Math.floor(i / 5) * 2 + (i % 5 === 3 ? 1 : 0)) % 3, aparte: 170 + (i % 3) * 12, lado: 78 + (i * 7) % 20, gira: i % 2 === 1 };
  };
  return Object.freeze({ caminos, bichos, cara, imagenes, pide, camino, filo, flotaPrueba, flotante, adorno, enPrueba, piezasDe, probar, probando, fondoMapa });
})();
