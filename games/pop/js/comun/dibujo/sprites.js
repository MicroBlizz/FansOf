// Fans of Pop · SPRITES: carga los dibujos lisos de Yoshi (img-liso/*.png, preparados con herramientas/comfyui/pop/preparar_liso.py)
// y lo dibuja a escala entera y sin suavizar. Si un dibujo aún no está, el juego pinta su versión de repuesto (ver pintar.js):
// los slimes se pintan como gelatinas de su color con ojos, así el prototipo se puede probar sin esperar a Yoshi.
'use strict';
const PP_IMG = {};
// ESTILO: todo liso (Daniel, 02-11-2026: el pixel art, sacado del liso reducido, «parecía un filtro borroso»). Ya no hay opción
// PIXEL ART ni carpeta img/: los dibujos salen de img-liso/ en grande y se pintan suaves. PP_LISO se queda siempre a true.
const PP_LISO = true;
const PP_FLOTANTES = ['unicornio', 'arcoiris', 'capibara', 'gatito', 'conejito', 'osito', 'pato', 'piruleta', 'caramelo', 'cupcake', 'donut', 'nube', 'corazon', 'helado'].map(k => 'f-' + k);
// las de cada mundo (Daniel, 02-11-2026: «cada mundo tiene que tener las suyas»), por su fondo; mientras Yoshi no las pinta
// salen solo las que ya hay, y si no hay ninguna, la mezcla de siempre (la portada, el mapa y los duelos también la usan)
const PP_FLOTA_MUNDO = {
  'fondo-jardin': ['mariposa', 'mariquita', 'girasol', 'conejito', 'pato'],
  'fondo-pasteleria': ['cupcake', 'donut', 'macaron', 'cruasan', 'piruleta'],
  'fondo-heladeria': ['helado', 'polo', 'batido', 'pinguino', 'cucurucho'],
  'fondo-playa': ['cangrejo', 'estrellamar', 'sandia', 'flotador', 'pelota'],
  'fondo-feria': ['algodon', 'globo', 'palomitas', 'caballito', 'osito'],
  'fondo-nubes': ['nube', 'arcoiris', 'unicornio', 'pegaso', 'estrellita'],
  'fondo-bosque': ['seta', 'luciernaga', 'zorrito', 'hoja', 'bellota'],
  'fondo-mar': ['pezglobo', 'caballitomar', 'tortuga', 'pulpito', 'conchita'],
  'fondo-sakura': ['farolillo', 'dango', 'gatito', 'abanico', 'sakura'],
  // el del Mundo de Nieve: sus cositas flocadas (preparar_evento_mundo.py); solo en la alfa y en desarrollo, como el evento (fuera no se piden)
  'fondo-nieve': ['ev-baston', 'ev-galleta', 'ev-campana', 'ev-regalito'],
  'fondo-espacio': ['planeta', 'fugaz', 'cohetito', 'marcianito', 'luna'],
};
for (const k in PP_FLOTA_MUNDO) PP_FLOTA_MUNDO[k] = PP_FLOTA_MUNDO[k].map(n => 'f-' + n);
const PP_FLOTA_NUEVOS = [...new Set(Object.values(PP_FLOTA_MUNDO).flat())].filter(k => !PP_FLOTANTES.includes(k));
// los Animales del álbum que ya tienen dibujo de Yoshi (tarea #142, Pepins 22-11-2026; herramientas/comfyui/pop/pedidos_animales.py).
// La suricata, el pez globo, la mariposa y el caballito de mar (sin boca, 25-11-2026), con la versión repetida que se eligió: los 20.
// Salen con los compañeros
const PP_ANIMALES_CON_DIBUJO = Object.freeze(['ardilla', 'castor', 'capibara', 'pinguino', 'pato', 'cangrejo', 'osito', 'mariquita', 'zorro', 'suricata', 'mapache', 'pulpito', 'mariposa', 'luciernaga', 'erizo', 'huron', 'pezglobo', 'caballito', 'panda', 'mechavaca', ...(typeof PP_COMP === 'undefined' ? [] : [...PP_COMP.R2, ...PP_COMP.R3, ...PP_COMP.R4, ...PP_COMP.R5, ...PP_COMP.R6, ...PP_COMP.MIS])]);   // y los de las regiones 2 a 5 y los místicos (tarea 835), solo donde existen (PP_COMP.R3, R4 y R5 van vacías fuera de pruebas)
// el arte del perfil de jugador: adornos de los marcos, pegatinas y entradas (tarea #41, js/comun/coleccion/perfil-catalogo.js); va en la primera tanda (js/comun/partida/carga-dibujos.js)
// las imágenes de las ofertas de apoyo que se encargaron a Yoshi (of-*, tarea 415) y las que ya ha entregado y están en img-liso/: mientras una no esté entregada no se pide
// (la carga de dibujos fallaría por un archivo que no existe) y el juego pinta su repuesto por código (js/comun/dibujo/apoyo-dibujos.js). Al entregarlas, se apuntan en HECHAS
const PP_IMG_APOYO = Object.freeze(['of-fundador', 'of-sin-anuncios', 'of-cafe', 'of-churros']), PP_IMG_APOYO_HECHAS = Object.freeze(['of-fundador', 'of-sin-anuncios', 'of-cafe', 'of-churros']);
const PP_IMG_PERFIL = Object.freeze(['marco', 'pegatina', 'entrada'].flatMap(t => PP_PERFIL_CAT[t].map(d => d.img).filter(Boolean)).filter(k => !PP_IMG_APOYO.includes(k) || PP_IMG_APOYO_HECHAS.includes(k)));
// las postales del pasaporte de las regiones que aún están solo en pruebas (la del Espacio Profundo, tarea 753): fuera de ellas no se descargan
const PP_POSTALES_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? ['postal-espacio-profundo', 'postal-estaciones'] : [];
// el arte del Mundo de Nieve (tarea 857, Yoshi; herramientas/comfyui/pop/preparar_evento_nieve.py): solo en pruebas, como el evento. fondo-nieve es el de sus 12 niveles
// (js/comun/dibujo/fondo.js, ppFondoDeNivel); sl-muneco, el compañero; el copo y el gorro salen en js/comun/evento/evento-dibujos.js (sin ellos, su dibujo por código).
// pg-duende y pf-acebo van con el perfil (PP_IMG_PERFIL) y ev-fondo es el cielo de la ventana y los ev-regalo-*, ev-cofre, ev-plato, ev-guirnalda y ev-fondo-flocado su arte flocado (preparar_evento_flocado.py; css/evento.css, con su degradado de repuesto)
const PP_IMG_EVENTO = ['fondo-nieve', 'ev-ceo-navidad', 'sl-muneco', 'ev-copo', 'ev-gorro', 'ev-fondo', 'ev-fondo-flocado', 'ev-regalo-rojo', 'ev-regalo-verde', 'ev-regalo-azul', 'ev-regalo-oro', 'ev-regalo-abierto', 'ev-cofre', 'ev-plato', 'ev-guirnalda', 'ev-guirnalda2', 'ev-guirnalda3', 'tablero-nieve', 'ev-nodo-rojo', 'ev-nodo-verde', 'ev-nodo-oro', 'ev-nodo-rosa', 'ev-nodo-jefe', 'ev-jefe-pinguino', 'ev-barra-marco', 'ev-barra-relleno', 'ev-borde',
  ...['rojo', 'verde', 'blanco'].flatMap(c => ['arriba', 'abajo', 'doble'].map(e => `bm-navidad-${c}-${e}`))];
const PP_TABLEROS_MARCO = ['tablero-jardin', 'tablero-pasteleria', 'tablero-heladeria', 'tablero-playa', 'tablero-feria', 'tablero-nubes', 'tablero-bosque', 'tablero-mar', 'tablero-sakura', 'tablero-espacio', 'tablero-prado', 'tablero-molinos', 'tablero-lago', 'tablero-huerto', 'tablero-girasoles', 'tablero-colmena', 'tablero-puente', 'tablero-mirador', 'tablero-lavanda', 'tablero-cascada', 'tablero-cueva', 'tablero-selva', 'tablero-desierto', 'tablero-volcan', 'tablero-aurora', 'tablero-tesoro', 'tablero-juguetes', 'tablero-biblioteca', 'tablero-arcade', 'tablero-castillo', 'tablero-nebulosa', 'tablero-anillos', 'tablero-meteoritos', 'tablero-estacion', 'tablero-cometa', 'tablero-asteroides', 'tablero-agujero', 'tablero-galaxia', 'tablero-jardin-estrellas', 'tablero-portal', 'tablero-nevada', 'tablero-chocolate', 'tablero-relojes', 'tablero-carrusel', 'tablero-te', 'tablero-granja', 'tablero-otono', 'tablero-luna', 'tablero-cometas', 'tablero-arbol'];   // el material del marco de cada mundo (= `marco.img` de js/comun/mundos/estilo-mundo.js; lo vigila tests/pop/comun/dibujo/bandeja-marco.test.mjs)
const PP_TABLEROS_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? PP_TABLEROS_MARCO : [];   // el material del marco de los tableros (tarea 854): solo en la alfa y en localhost
const PP_GIGANTES_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? ['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bg-' + k + '-arriba', 'bg-' + k + '-abajo']) : [];   // la burbuja gigante de la región 5 (tarea 948): mientras esté cerrada, solo en la alfa y en localhost
const PP_MEC_PRUEBAS = (typeof ppEsPruebas === 'function' && ppEsPruebas()) ? ['mec-bola', 'mec-tetera', 'casilla-horda', 'casilla-cielo', 'casilla-serpiente', 'casilla-laberinto', 'casilla-jefazo'] : [];   // la bola de nieve y la tetera de la región 5 (tarea 1012) y los marcadores de los mundos 56 a 59 y el dorso de las cartas del 60 (tarea 744)
const PP_LISTA_IMG = [...PP_MEC_PRUEBAS, ...PP_GIGANTES_PRUEBAS, ...PP_TABLEROS_PRUEBAS, ...PP_FLOTANTES, ...PP_FLOTA_NUEVOS, ...Object.keys(PP_SLIMES).map(k => 'sl-' + k), ...PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), 'fondo-jardin', 'fondo-pasteleria', 'fondo-heladeria', 'fondo-playa', 'fondo-feria', 'fondo-nubes', 'fondo-bosque', 'fondo-mar', 'fondo-sakura', 'fondo-espacio', 'postal-dulce-hogar', ...PP_POSTALES_PRUEBAS, ...PP_IMG_EVENTO, 'i-cohete', 'i-burbujas', 'i-petalo', 'i-planeta', 'i-aspa', 'i-aspa-grande', 'i-aspa-larga', 'i-aspa-hielo', 'i-camaleon', 'i-agujero-rosa', 'i-agujero-menta', 'fondo-jefe', 'jefe-maletin', 'jefe-factura', 'tablero', 'i-copo', 'i-concha', 'i-cereza', 'i-martillo', 'i-bomba', 'i-superbomba', 'i-feria', 'fe-fondo', 'fe-globo-rosa', 'fe-globo-menta', 'fe-globo-amarillo', 'fe-globo-celeste', 'fe-globo-naranja', 'fe-ticket', 'to-torre', 'i-toques3', 'i-deshacer', 'i-pista', 'i-red', 'i-hucha', 'i-infinito', 'i-pase', 'i-racha', 'i-regalo', 'i-vida', 'i-mano', 'i-estrella', 'i-moneda', 'i-cofre', 'i-perla', 'i-perlas', 'logo-pop', 'ab-corazon',
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['b-' + k + '-arriba', 'b-' + k + '-abajo', 'b-' + k + '-doble']),
  // las burbujas de macaron de la Pastelería (tarea #110; herramientas/comfyui/pop/macaron.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-macaron-' + k + '-arriba', 'bm-macaron-' + k + '-abajo']),
  // las bolas de helado de la Heladería (tarea #110 fase 2; herramientas/comfyui/pop/macaron.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-helado-' + k + '-arriba', 'bm-helado-' + k + '-abajo']),
  // el botón de silicona del Jardín, la muestra de las caritas variadas (tarea #110; herramientas/comfyui/pop/boton.py)
  ...['rosa', 'melocoton', 'amarillo', 'menta', 'cielo', 'azul'].flatMap(k => ['bm-boton-' + k + '-arriba', 'bm-boton-' + k + '-abajo']),
  // el arte del perfil de jugador y las imágenes de las ofertas de apoyo que ya existen
  ...PP_IMG_PERFIL, ...PP_IMG_APOYO_HECHAS];
// devuelve una promesa que se cumple cuando han llegado todos los de `lista` (por defecto, todos), con la lista de los que no llegaron ni al
// segundo intento (vacía si todo fue bien). Quien la espera es js/comun/partida/carga-dibujos.js: la splash de core no se va hasta que llega la primera
// tanda (NUCLEO.listo en principal.js), sin tope de tiempo, así no se ven los dibujos de repuesto del primer boceto (Daniel, 31-10-2026;
// tarea #130). `nueva` crea cada imagen (los tests pasan una de mentira).
function ppCargaImagenes(nueva = () => new Image(), lista = PP_LISTA_IMG) {
  const una = k => ppCargaUna(k, ppDibujoRuta(k), nueva);
  return Promise.all(lista.map(una)).then(llegados => lista.filter((k, i) => !llegados[i]));
}
// un dibujo: si falla se pide una vez más al cabo de 1 s (en el móvil a veces se corta la red un momento) y se cumple con true si llegó, false si no
// La dirección de un dibujo o sonido del juego: con su huella si lo publicado la trae (NUCLEO.ruta, ADR 276: al actualizar solo se baja
// lo que cambió) y, si no (el repo, los tests), con el ?v= de la versión como siempre.
function ppRuta(src) {
  if (typeof NUCLEO !== 'undefined' && NUCLEO.ruta) return NUCLEO.ruta(src);
  return src + '?v=' + (typeof VERSION !== 'undefined' ? VERSION : '0');
}
// La dirección de UN dibujo de Pop (con su huella, como ppRuta): la única forma de pedirlo, para que cada dibujo tenga una sola URL y el
// navegador no lo baje dos veces. Los dibujos están siempre en img-liso/ (PP_LISO es true; img/ solo guarda los iconos de la app). `ext` para los .webp/.svg.
// Fondos PRESTADOS: un mundo cuyo fondo aún no está dibujado usa el de otro. Al llegar el suyo (con su ancho en img-ancho/), se borra aquí su línea.
const PP_FONDOS_PRESTADOS = Object.freeze({});
const ppDibujoRuta = (k, ext = '.png') => ppRuta('img-liso/' + (PP_FONDOS_PRESTADOS[k] || k) + ext);
function ppCargaUna(k, src, nueva, intento = 1) {
  return new Promise(ok => {
    const im = nueva();
    im.onload = () => { PP_IMG[k] = /^b-.*-abajo$/.test(k) && !PP_LISO ? ppHundida(im) : im; ok(true); };   // las lisas ya vienen hundidas (preparar_liso.py)
    im.onerror = () => (intento < 2 ? setTimeout(() => ok(ppCargaUna(k, src + '&otra=' + intento, nueva, intento + 1)), 1000) : ok(false));
    im.src = src;
  });
}
// la burbuja reventada tiene que verse HUNDIDA de un vistazo (si no, un niño no distingue cuáles faltan): se oscurece entera
// y lleva una sombra por dentro arriba a la izquierda y luz abajo a la derecha, como un hueco en la silicona
function ppHundida(im) {
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
  const c = cv.getContext('2d'), w = im.width, h = im.height; c.imageSmoothingEnabled = false;
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(90, 30, 90, 0.28)'; c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(60, 10, 60, 0.55)'); g.addColorStop(0.55, 'rgba(60, 10, 60, 0)'); g.addColorStop(1, 'rgba(255, 255, 255, 0.35)');
  c.fillStyle = g; c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); c.fill();
  return cv;
}
const ppTieneImg = k => !!PP_IMG[k];
// dibuja un sprite con su esquina (x, y) a escala entera s. Devuelve [ancho, alto] dibujados, o null si no está.
function ppDibuja(c, k, x, y, s = 4) {
  const im = PP_IMG[k]; if (!im) return null;
  const w = im.width * s, h = im.height * s;
  const liso = PP_LISO && !(typeof PP_YOSHI !== 'undefined' && PP_YOSHI.esPixel(k));   // los de un mundo píxel, sin suavizado (yoshi-nuevo.js)
  c.imageSmoothingEnabled = liso; if (liso) c.imageSmoothingQuality = 'high';
  c.drawImage(im, Math.round(x), Math.round(y), w, h);
  return [w, h];
}
// centrado en (cx, cy), ajustado a que quepa en `lado` píxeles (escala entera si es posible)
function ppDibujaEn(c, k, cx, cy, lado, exacto = false) {
  const im = PP_IMG[k]; if (!im) return null;
  let s = lado / Math.max(im.width, im.height); if (s >= 2 && !exacto && !PP_LISO) s = Math.floor(s);   // entero si cabe x2 o más; si no, el tamaño que toque
  return ppDibuja(c, k, cx - im.width * s / 2, cy - im.height * s / 2, s);
}
// un sprite en un lienzo pequeño (para las ventanas en HTML)
function ppMiniatura(k, lado = 72) {
  const cv = document.createElement('canvas');
  cv.width = lado; cv.height = lado; cv.style.width = lado + 'px'; cv.style.height = lado + 'px'; cv.style.imageRendering = PP_LISO ? 'auto' : 'pixelated';
  const c = cv.getContext('2d');
  if (!ppDibujaEn(c, k, lado / 2, lado / 2, lado) && k.startsWith('sl-')) ppSlimeRepuesto(c, k.slice(3), lado / 2, lado / 2, lado * 0.42, 0, 1);
  return cv;
}
