// Fans Of · LA PORTADA (tarea 925): la fila SIGUE JUGANDO, con los últimos juegos que abriste desde la web (sin ninguno no sale), y el podio de los más votados.
// Lo demás de la portada es HTML fijo de index.html. Datos: JUEGOS_DATOS, APUNTA_JUGADOS y el servidor de votos.
'use strict';
(() => {
  const MAX_JUGADOS = 6;
  function tarjeta(j) {
    const a = document.createElement('a'), im = document.createElement('img'), n = document.createElement('b');
    a.href = j.jugar; n.textContent = j.nombre; n.translate = false;
    im.alt = ''; im.width = 1280; im.height = 720; im.src = j.cartel;
    a.append(im, n);
    return a;
  }
  function pintaJugados(juegos) {
    const ids = JUGADOS.ultimos(APUNTA_JUGADOS.lee(), juegos.map(j => j.id), MAX_JUGADOS);
    document.getElementById('sg-juegos').replaceChildren(...ids.map(id => tarjeta(juegos.find(j => j.id === id))));
    document.getElementById('sigue').hidden = !ids.length;
  }
  let juegos = [], votos = null;
  function pinta() {
    pintaJugados(juegos);
    if (votos) PODIO.pinta(document.getElementById('ev-podio'), juegos, votos);
  }
  const lee = () => JUEGOS_DATOS.lista().then(l => { juegos = l; pinta(); });
  lee().then(() => {
    addEventListener('pageshow', pinta);   // al volver de un juego con «atrás», la página puede venir de la caché tal cual
    JUEGOS_PORTADA_DATOS.alCambiar(lee);   // los cambios de /gestion → Juegos pueden llegar después del catálogo
    SERVIDOR_PUBLICO.pide('votos_destacados', v => PUERTA_CARGA.alCodigo(() => { votos = v; pinta(); }));   // el podio lleva texto: espera al diccionario
  }).catch(e => console.warn('portada: no ha llegado el catálogo de juegos; sale sin SIGUE JUGANDO ni podio', e));
})();
