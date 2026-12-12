// Fans Of · NÚCLEO: carga, en orden, lo común (core/) y el juego.
//
// Cada juego lo pone en la cabecera de su index.html, con su versión:
//     <script src="../../core/js/nucleo.js?v=0.9.6"></script>      (lo primero de la cabecera: pinta la splash)
//     <script>NUCLEO.fuentes('../../core/fuentes/baloo-2.css')</script> <script>NUCLEO.estilos('css/mi-juego.css')</script>
// y, al final de la página, dice qué archivos suyos hay que cargar antes y después de lo común:
//     <script>NUCLEO.juego({ antes: ['js/ajustes.js'], despues: ['js/juego.js'] })</script>
//
// LA VERSIÓN SE ESCRIBE SOLO AHÍ (el ?v= de este archivo). De ella salen:
//   · VERSION, que es lo que enseña el juego en Opciones;
//   · el ?v= de cada estilo y cada archivo, para que el navegador no mezcle copias viejas con nuevas;
//   · el nombre de la copia para jugar sin conexión.
// Hay que cambiarla cada vez que se publica algo, aunque el jugador no vaya a notar nada. Si lo va a notar,
// además se añade el informe en js/novedades.js del juego.
//
// nucleo.js solo ORQUESTA (tarea #28, ADR 095): pide lo primero (la splash y la puerta de carga) y sus piezas de core/js/nucleo/,
// y las monta cuando han llegado, antes de que la página siga. Cada pieza hace una cosa y se prueba sola (tests/core/nucleo-*.test.mjs):
//   listas.js           qué archivos de core carga cada tipo de juego (COMUN, LIGERO), los diccionarios y las hojas comunes
//   compat.js           lo que le falta a un navegador antiguo (Object.hasOwn, roundRect), lo primero de todo (ADR 308 y 349)
//   entorno.js          la alfa, la app de Android y el modo desarrollo
//   panel-dev.js        cuándo sale el panel DEV: siempre en la alfa y en desarrollo, y con el rol «alfa» (CUENTA.roles) en la release y la app (ADR 096)
//   idioma-eleccion.js  qué idioma se usa (con la regla común, sistema/idioma-regla.js: ADR 143), cambiarlo y el velo hasta traducir
//   cargador.js         pedir hojas, fuentes y código por la puerta de carga y contarlos para la splash
//   sin-conexion.js     instalar como app y jugar sin conexión
// Las piezas se apuntan en NUCLEO_PIEZAS (el único global que añaden) y nucleo.js les pasa lo que usan (la página, el almacenamiento…).
// El entorno y el idioma van antes que todo; las demás, después de la splash y la puerta.
// Al publicar, las tres primeras (entorno, elección del idioma y rutas) y las ocho de después pueden llegar cada grupo en un paquete (ADR 276).
'use strict';
const NUCLEO_PIEZAS = {};
const NUCLEO = (() => {
  const yo = document.currentScript, CORE = new URL('..', yo.src).href;      // la dirección de core/
  const version = new URL(yo.src).searchParams.get('v') || '0';
  const conV = u => u + (u.includes('?') ? '&' : '?') + 'v=' + version;
  const HUELLAS_CORE = {"#paquetes":{"paquetes/arranque-1.js":["js/nucleo/entorno.js","js/nucleo/idioma-eleccion.js","js/nucleo/rutas.js"],"paquetes/arranque-2.js":["js/sistema/splash-reglas.js","js/sistema/splash-logo.js","js/sistema/splash.js","js/sistema/puerta.js","js/nucleo/listas.js","js/nucleo/cargador.js","js/nucleo/sin-conexion.js","js/nucleo/panel-dev.js"],"paquetes/comun-1.js":["js/sistema/utiles.js","js/sistema/toque-fantasma.js","js/sistema/flags.js","js/sistema/flotantes-reglas.js","js/sistema/flotantes.js","js/sistema/sonido.js","js/sistema/sonido-archivos.js","js/serie/config.js","js/serie/facciones/animales.js","js/serie/facciones/nomuertos.js","js/serie/facciones/streamers.js","js/serie/facciones/heroes.js","js/serie/facciones/ciber.js","js/serie/facciones/memes.js","js/serie/facciones/gamer.js","js/serie/facciones/olvidados.js","js/serie/facciones/pop.js","js/serie/facciones/microblizz.js","js/serie/facciones/phony.js","js/serie/facciones/cierre.js","js/serie/arte/base.js","js/serie/arte/animales.js","js/serie/arte/nomuertos.js","js/serie/arte/streamers.js","js/serie/arte/heroes.js","js/serie/arte/ciber.js","js/serie/arte/memes.js","js/serie/arte/gamer.js","js/serie/arte/olvidados.js","js/serie/arte/pop.js","js/serie/arte/microblizz.js","js/serie/arte/phony.js","js/serie/arte/sprites.js","js/serie/arte/fondos.js","js/serie/canciones.js","js/serie/frases.js","js/serie/iconos.js","js/serie/catalogo.js","js/serie/miniaturas.js","js/serie/miniaturas-armas.js","js/serie/miniaturas-cabeza-y-accesorios.js","js/sistema/progreso.js","js/sistema/economia.js","js/sistema/puerta-adultos.js","js/sistema/monedas.js","js/sistema/desarrollo-grupos.js"],"paquetes/comun-2.js":["js/sistema/probador.js","js/sistema/probador-partida.js","js/cuenta/invitado-prueba.js","js/cuenta/dominio/eleccion.js","js/cuenta/dominio/sincronia.js","js/cuenta/dominio/nombre.js","js/cuenta/aplicacion/nombre-casos.js","js/cuenta/adaptadores/cuenta-almacen.js","js/cuenta/adaptadores/cuenta-ventana.js","js/cuenta/adaptadores/cuenta-duena.js","js/cuenta/adaptadores/cuenta-sesion.js","js/cuenta/adaptadores/cuenta-entrada.js"],"paquetes/comun-3.js":["js/sistema/cuenta.js","js/cuenta/dominio/roles.js","js/cuenta/aplicacion/roles-casos.js","js/cuenta/adaptadores/roles-servidor.js","js/cuenta/adaptadores/roles-almacen.js","js/cuenta/roles.js","js/cuenta/nombre.js","js/sistema/hora.js","js/sistema/cola.js","js/sistema/pagos.js","js/sistema/pagos-web.js","js/sistema/alfa.js"],"paquetes/comun-4.js":["js/sistema/pantallas.js","js/sistema/coleccion.js","js/sistema/biblioteca.js","js/sistema/inventario.js","js/sistema/gachapon.js","js/sistema/gachapon-gratis.js","js/sistema/gachapon-anim.js","js/sistema/gachapon-clasica.js","js/sistema/gachapon-garra.js","js/sistema/probabilidades.js","js/sistema/tienda.js","js/sistema/horas-extra.js"],"paquetes/comun-5.js":["js/sistema/idioma-banderas.js","js/sistema/opciones.js","js/sistema/volumen.js","js/sistema/horizontal.js","js/sistema/opciones-comunes.js","js/sistema/cuenta-pantalla.js","js/sistema/codigos.js","js/sistema/datos-partida.js"],"paquetes/comun-6.js":["js/sistema/ahorro.js","js/sistema/inclinacion-reglas.js","js/sistema/inclinacion.js","js/sistema/energia.js","js/sistema/etiqueta-prototipo.js","js/sistema/feedback-reglas.js","js/sistema/feedback.js","js/sistema/rendimiento.js","js/sistema/presencia.js","js/sistema/atras.js","js/sistema/actualizar.js","js/sistema/actualizar-dev.js","js/sistema/caja-negra.js","js/sistema/captura-pantalla.js","js/sistema/reporte-prueba.js","js/sistema/telemetria.js","js/sistema/tramos.js","js/sistema/errores.js","js/sistema/cierres.js","js/sistema/juegos-portada.js","js/sistema/juegos-portada-datos.js","js/sistema/promo-reglas.js","js/sistema/promo-juegos.js","js/sistema/anuncios.js","js/sistema/energia-anuncio.js","js/sistema/energia-premio.js","js/sistema/pruebas.js"],"paquetes/idioma-en.js":["idioma/en-serie-1.js","idioma/en-serie-2.js","idioma/en-serie-3.js","idioma/en-pantallas-1.js","idioma/en-pantallas-2.js","idioma/en-pantallas-3.js","idioma/en-pantallas-4.js","idioma/en-pantallas-5.js","idioma/en-plantillas.js","idioma/en-plantillas-2.js","idioma/en-extra.js","idioma/en-cuenta.js","idioma/en-monedas.js","idioma/en-pases.js","idioma/en-salon.js","idioma/en-frases.js","idioma/en-feedback.js","idioma/en-tienda-gemas.js","idioma/en-amigos.js","idioma/en-desarrollo.js"],"paquetes/ligero-1.js":["js/sistema/utiles.js","js/sistema/toque-fantasma.js","js/sistema/flags.js","js/sistema/sonido.js","js/sistema/sonido-archivos.js","js/sistema/flotantes-reglas.js","js/sistema/flotantes.js","js/sistema/ligero.js","js/sistema/puerta-adultos.js","js/sistema/monedas.js","js/sistema/desarrollo-grupos.js"],"paquetes/ligero-2.js":["js/sistema/probador.js","js/cuenta/invitado-prueba.js","js/cuenta/dominio/eleccion.js","js/cuenta/dominio/sincronia.js","js/cuenta/dominio/nombre.js","js/cuenta/aplicacion/nombre-casos.js","js/cuenta/adaptadores/cuenta-almacen.js","js/cuenta/adaptadores/cuenta-ventana.js","js/cuenta/adaptadores/cuenta-duena.js","js/cuenta/adaptadores/cuenta-sesion.js","js/cuenta/adaptadores/cuenta-entrada.js"],"paquetes/ligero-3.js":["js/sistema/cuenta.js","js/cuenta/dominio/roles.js","js/cuenta/aplicacion/roles-casos.js","js/cuenta/adaptadores/roles-servidor.js","js/cuenta/adaptadores/roles-almacen.js","js/cuenta/roles.js","js/cuenta/nombre.js","js/sistema/hora.js","js/sistema/cola.js","js/sistema/pagos.js","js/sistema/pagos-web.js","js/sistema/derechos.js","js/sistema/alfa.js","js/sistema/idioma-banderas.js","js/sistema/volumen.js","js/sistema/horizontal.js","js/sistema/opciones-comunes.js","js/sistema/cuenta-pantalla.js","js/sistema/codigos.js","js/sistema/datos-partida.js"],"paquetes/ligero-4.js":["js/sistema/ahorro.js","js/sistema/inclinacion-reglas.js","js/sistema/inclinacion.js","js/sistema/energia.js","js/sistema/etiqueta-prototipo.js","js/sistema/feedback-reglas.js","js/sistema/feedback.js","js/sistema/rendimiento.js","js/sistema/presencia.js","js/sistema/atras.js","js/sistema/actualizar.js","js/sistema/actualizar-dev.js","js/sistema/caja-negra.js","js/sistema/captura-pantalla.js","js/sistema/reporte-prueba.js","js/sistema/telemetria.js","js/sistema/tramos.js","js/sistema/errores.js","js/sistema/cierres.js","js/sistema/juegos-portada.js","js/sistema/juegos-portada-datos.js","js/sistema/promo-reglas.js","js/sistema/promo-juegos.js","js/sistema/anuncios.js","js/sistema/medidor-anuncios.js","js/sistema/medidor-anuncios-casos.js","js/sistema/medidor-anuncios-pantalla.js","js/sistema/medidor-anuncios-tienda.js","js/sistema/energia-anuncio.js","js/sistema/energia-premio.js"]},"css/base.css":"fdd212fe","css/biblioteca.css":"5fe5c236","css/clasificacion.css":"c26899ec","css/medidor-anuncios.css":"c9d4a266","css/menus-extra.css":"a39243c9","css/menus-pases.css":"ac7f0cbe","css/menus-tienda.css":"aa2ce872","css/menus.css":"54137bf0","css/miniaturas.css":"75fc2b5e","css/tienda-gemas.css":"a95b8c97","fuentes/baloo-2.css":"fe8230c9","fuentes/baloo-2/OFL.txt":"72adb492","fuentes/baloo-2/baloo-2-latin-ext.woff2":"2312b188","fuentes/baloo-2/baloo-2-latin.woff2":"352ede09","fuentes/fredoka.css":"1ebf26b4","fuentes/fredoka/OFL.txt":"791a98de","fuentes/fredoka/fredoka-latin-ext.woff2":"e16cd424","fuentes/fredoka/fredoka-latin.woff2":"8d290e33","fuentes/ibm-plex-mono.css":"a2d52c72","fuentes/ibm-plex-mono/OFL.txt":"01497cc6","fuentes/ibm-plex-mono/ibm-plex-mono-latin-400.woff2":"0804aaff","fuentes/ibm-plex-mono/ibm-plex-mono-latin-600.woff2":"67aeeb01","fuentes/ibm-plex-mono/ibm-plex-mono-latin-ext-400.woff2":"732c64d4","fuentes/ibm-plex-mono/ibm-plex-mono-latin-ext-600.woff2":"c0b57de4","fuentes/jersey-10.css":"5e64c820","fuentes/jersey-10/OFL.txt":"f83e6da6","fuentes/jersey-10/jersey-10-latin-ext.woff2":"43623ab4","fuentes/jersey-10/jersey-10-latin.woff2":"babec4e2","fuentes/jersey-15.css":"9ea82972","fuentes/jersey-15/OFL.txt":"f83e6da6","fuentes/jersey-15/jersey-15-latin-ext.woff2":"1673f6cd","fuentes/jersey-15/jersey-15-latin.woff2":"89afe4c2","fuentes/luckiest-guy.css":"7f92b86e","fuentes/luckiest-guy/LICENSE.txt":"d6456956","fuentes/luckiest-guy/luckiest-guy-latin-ext.woff2":"682eab5e","fuentes/luckiest-guy/luckiest-guy-latin.woff2":"a1c865f3","fuentes/permanent-marker.css":"f2e60ae5","fuentes/permanent-marker/LICENSE.txt":"d6456956","fuentes/permanent-marker/permanent-marker-latin.woff2":"203ccaeb","fuentes/pirata-one.css":"0b00bb1f","fuentes/pirata-one/OFL.txt":"95567022","fuentes/pirata-one/pirata-one-latin-ext.woff2":"4df341cd","fuentes/pirata-one/pirata-one-latin.woff2":"3a3accfb","fuentes/pixelify-sans.css":"52ac3de2","fuentes/pixelify-sans/OFL.txt":"863d73e2","fuentes/pixelify-sans/pixelify-sans-latin-ext.woff2":"1bcb86ab","fuentes/pixelify-sans/pixelify-sans-latin.woff2":"fe867e95","fuentes/press-start-2p.css":"b08aed7c","fuentes/press-start-2p/OFL.txt":"22796dfe","fuentes/press-start-2p/press-start-2p-latin-ext.woff2":"0919c5f6","fuentes/press-start-2p/press-start-2p-latin.woff2":"947a9792","fuentes/russo-one.css":"07e09316","fuentes/russo-one/OFL.txt":"7a9a5009","fuentes/russo-one/russo-one-latin-ext.woff2":"f6e7142d","fuentes/russo-one/russo-one-latin.woff2":"1f5ec021","fuentes/special-elite.css":"eca115a0","fuentes/special-elite/LICENSE.txt":"d6456956","fuentes/special-elite/special-elite-latin-ext.woff2":"1302b125","fuentes/special-elite/special-elite-latin.woff2":"569a27e1","fuentes/vt323.css":"41c623d7","fuentes/vt323/OFL.txt":"bcb092f7","fuentes/vt323/vt323-latin-ext.woff2":"53837193","fuentes/vt323/vt323-latin.woff2":"fd760b5b","idioma/de-ligero.js":"eda448be","idioma/en-amigos.js":"3f1b96b3","idioma/en-cuenta.js":"e79c94ab","idioma/en-desarrollo.js":"fb425744","idioma/en-extra.js":"a23bc9a1","idioma/en-feedback.js":"6ebe6b3b","idioma/en-frases.js":"65bc04d7","idioma/en-monedas.js":"aa733cb2","idioma/en-pantallas-1.js":"037c7ec4","idioma/en-pantallas-2.js":"d7722596","idioma/en-pantallas-3.js":"2b11e37b","idioma/en-pantallas-4.js":"ca1ee30c","idioma/en-pantallas-5.js":"21c5bca1","idioma/en-pases.js":"70cb6c04","idioma/en-plantillas-2.js":"03c6155f","idioma/en-plantillas.js":"c34b75bb","idioma/en-raiz.js":"349b6be4","idioma/en-salon.js":"3bd04e4a","idioma/en-serie-1.js":"aa5783eb","idioma/en-serie-2.js":"c4c61359","idioma/en-serie-3.js":"26cdb98c","idioma/en-tienda-gemas.js":"1c686037","idioma/fr-ligero.js":"77804cd2","idioma/it-ligero.js":"303be65c","idioma/pt-ligero.js":"fe57d40f","img/fog-192.png":"d02e0bb7","img/fog-512.png":"921a2ce7","img/fog-maskable.png":"1f4cde03","img/icon-192.png":"3d9046b7","img/icon-512.png":"f28f36b0","img/icon-maskable.png":"8514dc51","img/logo-fog-invierno.webp":"44a2cbd4","img/logo-fog-otono.webp":"204618f8","img/logo-fog-primavera.webp":"c4d2a1bb","img/logo-fog-verano.webp":"46e5e365","img/logo-fog.webp":"1096bec9","img/og-fansof.png":"1678bd4b","img/og-karts.png":"ae682f84","img/og-rouflage.png":"8d44b744","img/og/air.jpg":"50e4208c","img/og/armada.jpg":"276063d0","img/og/asalto.jpg":"023a2d4d","img/og/auto.jpg":"565976f1","img/og/basement.jpg":"d0487c38","img/og/beams.jpg":"c23512df","img/og/boom.jpg":"a2e64df5","img/og/chef.jpg":"806f058f","img/og/cooking.jpg":"7f038b2a","img/og/crush.jpg":"0f464fe9","img/og/dark.jpg":"bde14ff5","img/og/decks.jpg":"86b87492","img/og/dungeons.jpg":"24871126","img/og/goose.jpg":"3c1afc0f","img/og/island.jpg":"ea2c72f6","img/og/jump.jpg":"c2ed3ebb","img/og/kingdom.jpg":"f3519b32","img/og/merge.jpg":"d9e08c9b","img/og/nova.jpg":"1a4bd85c","img/og/panic.jpg":"6cc3a66e","img/og/paperwork.jpg":"76fc6e23","img/og/pets.jpg":"829f2bf9","img/og/pinball.jpg":"dda8860f","img/og/pop.jpg":"43fc54ba","img/og/rally.jpg":"f47fd172","img/og/ratkov.jpg":"834e83d4","img/og/recruit.jpg":"e4bb4645","img/og/roguelite.jpg":"80fcc930","img/og/rumble-3d.jpg":"562a929f","img/og/rumble-clasico.jpg":"aeb6c993","img/og/rumble-v2.jpg":"57d8d9c1","img/og/rumble.jpg":"090d4187","img/og/shelter.jpg":"17855e8d","img/og/skate.jpg":"4509c836","img/og/snakes.jpg":"93a3803a","img/og/soccer.jpg":"7995a35d","img/og/spy.jpg":"6e6b6c14","img/og/survivors.jpg":"cbcf195c","img/og/swipe.jpg":"46c3f3b3","img/og/tacticas.jpg":"bda3b9dc","img/og/tactics-advance.jpg":"9028276c","img/og/taxi.jpg":"af14f036","img/og/td.jpg":"09e0d7af","img/og/terminal-shock.jpg":"78ea9c7e","img/og/tiny.jpg":"115b9356","img/og/toys.jpg":"8d7950fc","img/og/vikings.jpg":"0ba0c715","img/og/wings.jpg":"0aad2fe6","img/og/zombies.jpg":"f9077985","js/armario.js":"539d4167","js/clasificacion.js":"25304f06","js/cuenta/adaptadores/cuenta-almacen.js":"54ae2e0f","js/cuenta/adaptadores/cuenta-duena.js":"2c4d58f9","js/cuenta/adaptadores/cuenta-entrada.js":"29286dfb","js/cuenta/adaptadores/cuenta-sesion.js":"a1c0afd1","js/cuenta/adaptadores/cuenta-ventana.js":"907694b3","js/cuenta/adaptadores/roles-almacen.js":"c9434e55","js/cuenta/adaptadores/roles-servidor.js":"1e76a8f0","js/cuenta/aplicacion/nombre-casos.js":"859dfe05","js/cuenta/aplicacion/roles-casos.js":"4317eafc","js/cuenta/dominio/eleccion.js":"1a036cc5","js/cuenta/dominio/nombre.js":"92cb4b4f","js/cuenta/dominio/roles.js":"555cf344","js/cuenta/dominio/sincronia.js":"c6842a19","js/cuenta/invitado-prueba.js":"6fc22d4d","js/cuenta/nombre.js":"201f8525","js/cuenta/roles.js":"29361f57","js/cuenta/sesion-renovar.js":"2357468d","js/frases-arte.js":"6ee4ee9d","js/frases.js":"8a98ab4b","js/novedades.js":"38cc2413","js/nucleo/cargador.js":"ae343ba7","js/nucleo/compat.js":"00e17edc","js/nucleo/entorno.js":"f8109730","js/nucleo/idioma-eleccion.js":"c552c7cc","js/nucleo/listas.js":"e40dd2c4","js/nucleo/panel-dev.js":"7d75d4e9","js/nucleo/rutas.js":"86fc4d73","js/nucleo/sin-conexion.js":"81baec9a","js/pases.js":"fdc033da","js/retos-pantallas.js":"3bffe850","js/retos.js":"824b2387","js/serie/arte/animales.js":"e6996582","js/serie/arte/base.js":"0ed16598","js/serie/arte/ciber.js":"4da69664","js/serie/arte/fondos.js":"6be03736","js/serie/arte/gamer.js":"cfc976df","js/serie/arte/heroes.js":"48645b78","js/serie/arte/memes.js":"6d9918ce","js/serie/arte/microblizz.js":"0136cf93","js/serie/arte/nomuertos.js":"747e4b86","js/serie/arte/olvidados.js":"2c2c1ccb","js/serie/arte/phony.js":"531980a7","js/serie/arte/pop.js":"c5031d1d","js/serie/arte/sprites.js":"3b19704d","js/serie/arte/streamers.js":"d0ea6cad","js/serie/canciones.js":"01a30a9d","js/serie/catalogo.js":"9e735807","js/serie/config.js":"9d0f1efb","js/serie/facciones/animales.js":"9992023d","js/serie/facciones/ciber.js":"1839795f","js/serie/facciones/cierre.js":"d5db3d62","js/serie/facciones/gamer.js":"f5433886","js/serie/facciones/heroes.js":"93c27dd2","js/serie/facciones/memes.js":"a1d415a4","js/serie/facciones/microblizz.js":"f55cc250","js/serie/facciones/nomuertos.js":"aa3775fb","js/serie/facciones/olvidados.js":"f71b8b20","js/serie/facciones/phony.js":"98826620","js/serie/facciones/pop.js":"17af8613","js/serie/facciones/streamers.js":"48d75c7b","js/serie/frases.js":"86598ca8","js/serie/iconos.js":"8794a95f","js/serie/miniaturas-armas.js":"587d4b4b","js/serie/miniaturas-cabeza-y-accesorios.js":"d7412ef0","js/serie/miniaturas.js":"3643a347","js/serie/musica-mundos/ambientes.js":"ef2f7d6a","js/serie/musica-mundos/cancion-sitio.js":"3f0583b7","js/serie/musica-mundos/canciones-1.js":"9972655a","js/serie/musica-mundos/canciones-2.js":"37361218","js/serie/musica-mundos/canciones-3.js":"e15bf5ed","js/serie/musica-mundos/canciones-4.js":"2df5a08b","js/serie/musica-mundos/instrumentos.js":"df388cfa","js/sistema/actualizar-dev.js":"5b375c7e","js/sistema/actualizar.js":"d7322719","js/sistema/ahorro.js":"28ade944","js/sistema/alfa.js":"48b92b66","js/sistema/amigos.js":"7c595cdb","js/sistema/analitica.js":"6205efe5","js/sistema/anuncios.js":"3d6fe449","js/sistema/atras.js":"0955d22f","js/sistema/biblioteca.js":"2e9f48b2","js/sistema/caja-negra.js":"54e72928","js/sistema/captura-pantalla.js":"f87dcde5","js/sistema/cierres.js":"765378bb","js/sistema/codigos.js":"236da670","js/sistema/cola.js":"a4f04c19","js/sistema/coleccion.js":"a09d52c9","js/sistema/cuenta-pantalla.js":"e79700a0","js/sistema/cuenta.js":"394d4d02","js/sistema/datos-partida.js":"c06962e2","js/sistema/derechos.js":"d8c1369e","js/sistema/desarrollo-grupos.js":"08232745","js/sistema/desarrollo.js":"3cb3cadf","js/sistema/economia-sombra.js":"9a798195","js/sistema/economia.js":"3709629a","js/sistema/energia-anuncio.js":"41bc76c2","js/sistema/energia-premio.js":"72be2ef6","js/sistema/energia.js":"28799ae7","js/sistema/errores.js":"cb93b419","js/sistema/etiqueta-prototipo.js":"2318d2a4","js/sistema/feedback-reglas.js":"381c1905","js/sistema/feedback.js":"31a21d62","js/sistema/flags.js":"9357f32c","js/sistema/flotantes-reglas.js":"a051ec8f","js/sistema/flotantes.js":"904976f7","js/sistema/frente.js":"c140e426","js/sistema/gachapon-anim.js":"c6344e49","js/sistema/gachapon-clasica.js":"f0cefa7d","js/sistema/gachapon-garra.js":"408e39c1","js/sistema/gachapon-gratis.js":"f140dc49","js/sistema/gachapon.js":"847df995","js/sistema/hora.js":"1316d80a","js/sistema/horas-extra-escena.js":"7a56ab33","js/sistema/horas-extra.js":"8c4d3ae2","js/sistema/horizontal.js":"e07949f7","js/sistema/idioma-banderas.js":"ce301967","js/sistema/idioma-regla.js":"08a84105","js/sistema/idioma.js":"66cf1d32","js/sistema/inclinacion-reglas.js":"ee8c97d3","js/sistema/inclinacion.js":"c980e47d","js/sistema/inventario.js":"238277cb","js/sistema/juegos-portada-datos.js":"93a048a1","js/sistema/juegos-portada.js":"5ebd080a","js/sistema/ligero.js":"91ba71ea","js/sistema/lonchas.js":"ce57b9da","js/sistema/medidor-anuncios-casos.js":"9dbd3760","js/sistema/medidor-anuncios-pantalla.js":"410fe246","js/sistema/medidor-anuncios-tienda.js":"e80cc777","js/sistema/medidor-anuncios.js":"e9754551","js/sistema/medir-carga-reglas.js":"83d3efea","js/sistema/medir-carga.js":"e8b2a3ed","js/sistema/monedas.js":"777cd807","js/sistema/opciones-comunes.js":"55acc404","js/sistema/opciones.js":"def4ee78","js/sistema/pagos-web.js":"e43cf698","js/sistema/pagos.js":"d7338fa5","js/sistema/pantallas.js":"e44df15b","js/sistema/presencia.js":"cea7014b","js/sistema/probabilidades.js":"a65f4590","js/sistema/probador-partida.js":"f505f823","js/sistema/probador.js":"ca84b4c7","js/sistema/progreso.js":"9a2bfcbd","js/sistema/promo-juegos.js":"8073365f","js/sistema/promo-reglas.js":"bd7c48bf","js/sistema/pruebas.js":"a18f14cc","js/sistema/puerta-adultos.js":"c5efb288","js/sistema/puerta.js":"a75f2dca","js/sistema/rendimiento.js":"20268304","js/sistema/reporte-prueba.js":"78b7962d","js/sistema/retos-ligero.js":"73668a53","js/sistema/salas-entrega.js":"e1b8e2aa","js/sistema/salas.js":"e71e3bf1","js/sistema/sonido-archivos.js":"20c00182","js/sistema/sonido.js":"0e864de7","js/sistema/splash-logo.js":"924e7f31","js/sistema/splash-reglas.js":"4631c73c","js/sistema/splash-web-reglas.js":"67369d39","js/sistema/splash-web.js":"7babb0c8","js/sistema/splash.js":"db9efa60","js/sistema/telemetria.js":"fa5ca3a4","js/sistema/tienda-fija-reglas.js":"63d7d793","js/sistema/tienda-fija.js":"15fd99ad","js/sistema/tienda.js":"546877ff","js/sistema/toque-fantasma.js":"5e0f0867","js/sistema/tramos.js":"e850ed70","js/sistema/utiles.js":"43bf611d","js/sistema/volumen.js":"51d0c17a","js/sw-huellas.js":"39fb82bb","js/vendor/LICENSE-modern-screenshot.txt":"c8388827","js/vendor/modern-screenshot.js":"8cdbee9c","paquetes/arranque-1.js":"299292ec","paquetes/arranque-2.js":"a3e4a42a","paquetes/comun-1.js":"b7ac2cf0","paquetes/comun-2.js":"50349e82","paquetes/comun-3.js":"0cad66a0","paquetes/comun-4.js":"373f159d","paquetes/comun-5.js":"67b45dcb","paquetes/comun-6.js":"b20eaf6a","paquetes/idioma-en.js":"7aca2312","paquetes/ligero-1.js":"139ff58e","paquetes/ligero-2.js":"8626de5c","paquetes/ligero-3.js":"a429f20b","paquetes/ligero-4.js":"d394af15"};   // al publicar, construir.py pone aquí la tabla de huellas de core {ruta relativa a core/: huella} (ADR 276); en el repo, null
  // un archivo de core (ruta relativa a core/) con su huella si la tabla la trae, y si no con ?v= (lo de antes)
  const conH = f => (HUELLAS_CORE && HUELLAS_CORE[f]) ? CORE + f + '?h=' + HUELLAS_CORE[f] : conV(CORE + f);
  // LO PRIMERO: dónde corre la página y en qué idioma, para que el ?dev=1 o ?dev=0 quede guardado y la página lleve su idioma en <html lang> desde el principio
  // La regla del idioma puede venir ya cargada por la página (la web la pone antes de su menú, ADR 144): no se carga dos veces
  if (typeof IDIOMA_REGLA !== 'undefined') NUCLEO_PIEZAS.idiomaRegla = IDIOMA_REGLA;
  const REGLA = NUCLEO_PIEZAS.idiomaRegla ? [] : ['js/sistema/idioma-regla.js'];
  // Los paquetes del arranque (ADR 276): si la tabla de core trae en '#paquetes' uno cuyos miembros son exactamente estas piezas, en este orden,
  // se escribe él en lugar de ellas (se busca por su lista, no por su nombre). La regla del idioma, condicional, va primero y suelta.
  const SOLO_PAQUETE = (lista, tabla = HUELLAS_CORE && HUELLAS_CORE['#paquetes']) => {
    const nombre = tabla && Object.keys(tabla).find(n => tabla[n].length === lista.length && tabla[n].every((m, i) => m === lista[i]));
    return nombre ? [nombre] : lista;
  };
  const ANTES = [...REGLA, ...SOLO_PAQUETE(['js/nucleo/entorno.js', 'js/nucleo/idioma-eleccion.js', 'js/nucleo/rutas.js'])].map(conH);
  // Las piezas se escriben en la página (document.write: corren antes de que siga). Una que falla (un 503 suelto de GitHub Pages) se escribe
  // otra vez al momento (aquí no cabe una pausa: la página espera), con otra URL, antes que la siguiente: así el orden no cambia (ADR 260).
  // Si no llega, exige() lo dice. Los mismos reintentos que las hojas y el código (PUERTA_CARGA.PAUSAS_REINTENTO_MS, que aún no ha llegado).
  const REINTENTOS_PIEZA = 2;
  let falloPieza = false;
  const escribe = (src, intento = 0) => document.write('<script src="' + (intento ? src + '&reintento=' + intento : src) + '" onerror="NUCLEO_PIEZAS.falloPieza()"><\/script>' +
    '<script>NUCLEO_PIEZAS.compruebaPieza(' + JSON.stringify(src) + ',' + intento + ')<\/script>');
  NUCLEO_PIEZAS.falloPieza = () => { falloPieza = true; };
  NUCLEO_PIEZAS.compruebaPieza = (src, intento) => { if (!falloPieza) return; falloPieza = false; if (intento < REINTENTOS_PIEZA) escribe(src, intento + 1); };
  // MEDIR LA CARGA (tarea 499, ADR 271): en una pestaña que viene del medidor de /gestion/carga/ (su marca en sessionStorage) lo primero es la
  // pieza que apunta esta carga y lleva a la página siguiente (con sus reglas). No van en COMUN: solo se piden con la marca. Sin la marca no se pide nada; sin sessionStorage (bloqueado), tampoco.
  const midiendo = () => { try { return !!sessionStorage.getItem('fansof-medir-carga'); } catch (e) { return false; } };
  // Antes que nada, lo que le falte a un navegador antiguo (el WebView de un Android sin actualizar, ADR 308): suelta, fuera de los paquetes
  escribe(conH('js/nucleo/compat.js'));
  if (midiendo()) ['js/sistema/medir-carga-reglas.js', 'js/sistema/medir-carga.js'].forEach(f => escribe(conH(f)));
  for (const src of ANTES) escribe(src);
  document.write('<script>NUCLEO_PIEZAS.montarPrimero()<\/script>');
  // LA SPLASH, lo primero (ADR 091): es la pantalla de carga de los juegos. Se pide aquí, antes que cualquier hoja o script, para que tape la página
  // desde el primer pintado; splash.js decide si sale (solo en un juego o una demo, SPLASH_REGLAS.enJuego). Lo que pide el juego se le cuenta.
  // Detrás, la puerta de carga (PUERTA_CARGA, ADR 093): las hojas no bloquean el pintado y el código del juego espera a que hayan llegado ellas y la letra.
  // Y luego las piezas, que corren antes de que la página siga: el montaje (el último script escrito) las junta.
  const PRIMEROS = ['js/sistema/splash-reglas.js', 'js/sistema/splash-logo.js', 'js/sistema/splash.js', 'js/sistema/puerta.js'];
  const PIEZAS = ['js/nucleo/listas.js', 'js/nucleo/cargador.js', 'js/nucleo/sin-conexion.js', 'js/nucleo/panel-dev.js'];
  const escritos = SOLO_PAQUETE(PRIMEROS.concat(PIEZAS)).map(conH);
  for (const src of escritos) escribe(src);
  document.write('<script>NUCLEO_PIEZAS.montar()<\/script>');
  // Si splash.js no hubiera llegado (bloqueado o sin red), el juego carga igual, sin splash: por eso todo pasa por aSplash.
  const aSplash = (orden, ...datos) => { if (typeof SPLASH !== 'undefined') SPLASH[orden](...datos); };

  const PANEL = 'js/sistema/desarrollo.js';   // el panel DEV (ADR 096)
  const nucleo = {};   // lo que se devuelve (NUCLEO): se rellena al montar; el idioma puede cambiar al registrar el juego
  let p = null, en = null, idioma = null, ruta = null;   // las piezas ya montadas, el entorno, la elección del idioma y las direcciones con huella (ADR 276)
  // el almacenamiento puede estar bloqueado (leer localStorage ya falla): las piezas siguen sin él
  const almacen = () => { try { return localStorage; } catch (e) { return null; } };
  // una pieza que no llegó (sin red, bloqueada) para la carga con su nombre y la splash lo dice, en vez de quedarse esperando sin aviso
  function exige(...nombres) {
    const falta = nombres.filter(n => typeof NUCLEO_PIEZAS[n] === 'undefined');
    if (!falta.length) return;
    aSplash('falla', 'core/js/nucleo/ (' + falta.join(', ') + ')');
    throw new Error('Faltan piezas del núcleo: ' + falta.join(', '));
  }
  function montarPrimero() {
    if (en) return;
    exige('entorno', 'idiomaRegla', 'idiomaEleccion', 'rutas');
    const e = NUCLEO_PIEZAS.entorno({ ubicacion: location, almacen: almacen(), capacitor: window.Capacitor });
    idioma = NUCLEO_PIEZAS.idiomaEleccion({ regla: NUCLEO_PIEZAS.idiomaRegla, almacen: almacen(), navegador: navigator, documento: document, recarga: () => location.reload() });
    ruta = NUCLEO_PIEZAS.rutas({ core: CORE, base: document.baseURI, version, huellasCore: HUELLAS_CORE, huellasJuego: NUCLEO_PIEZAS.rutas.leeTabla(document, console) });
    en = e;   // solo con las tres hechas: si una falla, se vuelve a intentar entera
    Object.assign(nucleo, { ruta, nativa: en.nativa, alfa: en.alfa, desarrollo: en.desarrollo, idioma: idioma.idioma, idiomas: idioma.idiomas });
  }
  function montar() {
    if (p) return p;
    montarPrimero(); exige('listas', 'cargador', 'sinConexion', 'panelDev');
    const P = NUCLEO_PIEZAS;
    p = {
      listas: P.listas, entorno: en,
      idioma,
      carga: P.cargador({ documento: document, puerta: PUERTA_CARGA, aSplash, conV: ruta, estilosComunes: P.listas.ESTILOS_COMUNES, consola: console, espera: setTimeout }),
      sinConexion: P.sinConexion({ ventana: window, ubicacion: location, documento: document, navegador: navigator, nativa: en.nativa, alfa: en.alfa }),
    };
    p.panel = P.panelDev({
      entorno: en, roles: () => (typeof CUENTA === 'undefined' ? null : CUENTA.roles),   // CUENTA llega después de montar: se pregunta en el momento
      alCargar: fn => PUERTA_CARGA.alCargar(fn), carga: enCola => (enCola ? p.carga.codigo(CORE + PANEL, true) : p.carga.codigoTardio(CORE + PANEL)),
      recarga: () => location.reload(), espera: setTimeout, consola: console,
    });
    p.carga.pedido.push(...ANTES, ...escritos);
    nucleo.carga = p.carga.carga;
    return p;
  }
  Object.assign(NUCLEO_PIEZAS, { montarPrimero, montar });
  const ajustaIdioma = (dic, pedido) => { p.idioma.ajusta(dic, pedido); Object.assign(nucleo, { idioma: p.idioma.idioma, idiomas: p.idioma.idiomas }); };
  // los diccionarios de lo común y los del juego (dic), si no se juega en español: la lista de lo que hay que pedir
  function diccionarios(dic) {
    const i = p.idioma.idioma; if (i === 'es') return [];
    return [...(p.listas.DICCIONARIOS[i] || []).map(f => CORE + f), ...(dic[i] || [])];
  }
  // la página espera tapada a que se traduzca (si la splash ya tapa, solo se traduce al cargar)
  const veloDeIdioma = () => p.idioma.velo({ tapada: typeof SPLASH !== 'undefined' && SPLASH.visible, alCargar, alCodigo: fn => PUERTA_CARGA.alCodigo(fn), traduce: () => { if (typeof IDIOMA !== 'undefined') IDIOMA.pantalla(); }, espera: setTimeout });
  // lo que antes colgaba del load de la ventana cuelga de aquí: el load puede llegar antes que el código del juego (ADR 093)
  const alCargar = fn => PUERTA_CARGA.alCargar(fn);

  // antes: lo que el juego le dice a lo común (sus ajustes) · despues: el juego en sí
  // idioma: los diccionarios de cada idioma del juego, por ejemplo { en: ['idioma/en.js'] }
  // esperaListo: el juego llamará a NUCLEO.listo() cuando tenga su pantalla preparada, y la splash espera también a eso (no solo al load)
  function juego({ antes = [], despues = [], idioma: dic = {}, ligero = false, esperaListo = false }) {
    montar();
    const codigo = (src, opcional) => p.carga.codigo(src, opcional);
    if (esperaListo) aSplash('esperaListo');
    ajustaIdioma(dic);
    // la secuencia entera, en el orden de siempre, con analitica.js (opcional) en su sitio; p.carga.lote usa los paquetes donde encajan (ADR 276)
    p.carga.lote([CORE + 'js/sistema/idioma.js']);
    codigo(CORE + 'js/sistema/analitica.js', true);   // estadísticas de visitas, solo si el jugador acepta (opcional: un bloqueador no para el juego)
    p.carga.lote([...diccionarios(dic), ...antes, ...(ligero ? p.listas.LIGERO : p.listas.COMUN).map(f => CORE + f), ...despues]);
    p.panel.programa();   // el panel DEV, el último: en la alfa y en desarrollo entre lo pedido; con el rol «alfa», ya con la página cargada
    p.carga.todoPedido();
    if (p.idioma.idioma !== 'es') veloDeIdioma();
    // el service worker del juego se registra siempre con ?v= (nunca ?h=); si no se ofrece, el común de huellas si hay tablas
    if (!p.sinConexion({ nucleoSrc: yo.src, core: CORE, pedido: p.carga.pedido, conV })) registraHuellas();
  }
  // Una página que no es un juego (la portada y Lore) también se traduce: carga idioma.js y los diccionarios de lo común y los que se le den.
  // Como el resto de la web (idioma-web.js), atiende a lo pedido en la dirección (?idioma=, o ?lang=): ADR 144.
  function idiomaSolo(dic = {}) {
    montar(); ajustaIdioma(dic, NUCLEO_PIEZAS.idiomaRegla.pedido(location.search));
    p.carga.lote([CORE + 'js/sistema/idioma.js', ...diccionarios(dic)]);
    p.carga.todoPedido();
    if (p.idioma.idioma !== 'es') veloDeIdioma();
    registraHuellas();
  }
  // El service worker común de huellas (huellas-sw.js, ADR 276): donde no hay modo sin conexión del juego y la página lleva alguna tabla
  const registraHuellas = () => p.sinConexion.huellas({ core: CORE, pedido: p.carga.pedido, hayTablas: ruta.hayTablas });
  // El juego avisa de que su pantalla está preparada (solo cuenta si lo declaró con juego({ esperaListo: true })): la splash ya puede irse
  function listo() { aSplash('listo'); }

  // alEstilos(fn): lo que un juego hace en línea en su HTML y necesita sus estilos y su letra (medir, encajar un título) corre aquí
  Object.assign(nucleo, {
    version, core: CORE,   // core: la dirección de core/ (lo que se sitúa por sí solo la pide aquí: dentro de un paquete su currentScript engaña)
    nativa: false, alfa: false, idioma: 'es', idiomas: ['es', 'en'], desarrollo: false, carga: null,   // los pone el montaje
    elegirIdioma: i => montar().idioma.elegir(i),
    estilos: (...h) => montar().carga.estilos(...h), fuentes: (...h) => montar().carga.fuentes(...h),
    panelDev: () => !!(p && p.panel.sale()),   // ¿sale el panel DEV? Se pregunta en el momento: el rol llega de fondo
    juego, idiomaSolo, listo, alCargar, alEstilos: fn => PUERTA_CARGA.alAbrir(fn),
  });
  return nucleo;
})();
const VERSION = NUCLEO.version;
// Aviso de derechos en la consola del navegador: el código del navegador se puede leer, pero no es libre; lo que vale es la licencia.
try { console.info('%cFans Of™%c © 2026 Arkioner y Pepins (MicroBlizz). Todos los derechos reservados: código, textos, personajes, dibujos y música. Licencia: ' + location.origin + location.pathname.replace(/games\/[^/]*\/.*$/, '') + 'LICENSE · Permisos: fansofmicroblizz@gmail.com', 'font-weight:800;color:#ffb347', ''); } catch (e) { /* sin consola */ }
