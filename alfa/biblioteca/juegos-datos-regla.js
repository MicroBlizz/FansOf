// Fans Of · LA WEB · los juegos como datos (tarea 925): del catálogo (biblioteca/juegos.json) y los cambios de /gestion → Juegos (ADR 203) a lo que pintan la portada, el Archivo
// y Mi cuenta. Regla pura: sin pantalla, red ni almacenamiento. Usa PORTADA_JUEGOS_REGLA (portada-juegos-regla.js); la ruta de cada archivo se la dan (ruta-web.js).
'use strict';
const JUEGOS_DATOS_REGLA = (() => {
  const repoDe = j => ({ id: j.id, tipo: j.estado === 'archivo' ? 'Archivo' : 'Prototipo', favorito: j.favorito, archivo: j.archivo || '', alfa: j.estado === 'alfa' });
  // un juego listo para pintar: seccion es 'favoritos', 'prototipos' o 'archivo'; cartel, su dibujo o su primera captura
  function juegoDe(j, p, ruta) {
    const captura = ruta('biblioteca/capturas/' + j.capturas[0]);
    return Object.freeze({ id: j.id, tarjeta: 'g-' + j.id, nombre: j.nombre, color: j.color, etiqueta: j.etiqueta, seccion: p.seccion, archivo: p.archivo,
      jugar: ruta(`games/${j.id}/`), ficha: ruta('juegos/#juego-' + j.id), captura, cartel: j.cartel ? ruta(`biblioteca/anuncios/${j.id}.jpg`) : captura });
  }
  // los que se ven, en el orden del catálogo: fuera los que /gestion quita y, en la web pública, los que solo existen en la alfa
  function visibles(catalogo, filas, plataforma, ruta) {
    const juegos = catalogo.juegos.filter(j => j.estado !== 'alfa' || plataforma === 'alfa');
    const plan = PORTADA_JUEGOS_REGLA.plan(juegos.map(repoDe), filas, plataforma);
    return juegos.map((j, i) => (plan[i].oculta ? null : juegoDe(j, plan[i], ruta))).filter(Boolean);
  }
  return Object.freeze({ visibles });
})();
