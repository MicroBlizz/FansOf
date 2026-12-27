// Fans of Pop · LA AGENDA DE LOLA en el juego (aplicación; tarea 588, Pepins 05-12-2026): lo guardado en
// SAVE.agenda ({ saltadas, leidas }: js/comun/agenda/agenda-reglas.js), el librito de arriba a la derecha del camino con su aviso (número de páginas nuevas y saltito, tarea 819),
// y qué pasa cuando Lola se calla porque el jugador apagó sus consejos (el aviso 'pp-lola-callada' de js/comun/pantallas/lola.js):
// esa página se destapa igual y queda como NUEVA hasta que se abre. La ventana del diario es de js/comun/agenda/agenda-vista.js.
// · vista() · hayNueva() · lee(k) · botonMapa(c, x, y, {lado, etiqueta}): lo pinta y apunta su toque en PP_BOTONES_MAPA (js/comun/camino/mapa.js).
'use strict';
const PP_AGENDA = (() => {
  const R = PP_AGENDA_R;
  const estado = () => R.normaliza(SAVE.agenda);
  // los capítulos que van tras un interruptor (entorno.js): Amigos (bote e invitar) hasta que se abra la tarea 756, y el Espacio Profundo solo en pruebas hasta la tarea 755
  const ABIERTO = Object.freeze({ bote: () => ppAmigosBote(), espacio: () => ppEsPruebas(), pueblo: () => ppEsPruebas(), fans: () => ppEsPruebas(), pops: () => PP_POPS_JUEGO.activo() });
  // y las páginas sueltas de lo que aún es solo de pruebas: el modo Relax (tarea 964), el nivel dorado (966) el tablero del día (963) las excursiones (960) los gorros (965) y la casita (959)
  const PRUEBAS = Object.freeze(['relax', 'crea', 'creaCohete', 'pareja', 'dorado', 'diario', 'excursion', 'traje', 'casita', 'logros']);
  const sinPruebas = c => (ppEsPruebas() || !c.paginas.some(g => PRUEBAS.includes(g.k)) ? c : { ...c, paginas: c.paginas.filter(g => !PRUEBAS.includes(g.k)) });
  const datos = () => PP_AGENDA_DATOS.filter(c => !c.solo || (ABIERTO[c.solo] ? ABIERTO[c.solo]() : false)).map(sinPruebas);
  const vista = () => R.vista(datos(), SAVE.tuto, estado());
  const algunaNueva = () => R.nuevas(datos(), SAVE.tuto, estado()).length > 0;
  const hayNueva = algunaNueva;
  const guarda = e => { SAVE.agenda = { saltadas: { ...e.saltadas }, leidas: { ...e.leidas } }; ppGuarda(); };
  // abrir una página nueva la apaga
  function lee(k) {
    const e = estado();
    if (e.saltadas[k] && !e.leidas[k]) guarda(R.lee(e, k));
  }
  // Lola iba a explicar `k` con los consejos apagados: si la página no estaba sabida, se apunta como nueva
  function alCallarLola(k) {
    const pag = PP_AGENDA_DATOS.flatMap(c => c.paginas).find(p => p.k === k || p.tambien.includes(k));
    if (!pag || R.sabida(pag, SAVE.tuto, estado())) return;
    guarda(R.apuntaSaltada(estado(), pag.k));
  }
  hook('pp-lola-callada', alCallarLola);

  // el librito del camino: el dibujo de Yoshi (ag-boton, tarea 592, la A que eligió Pepins el 05-12-2026; herramientas/comfyui/pop/preparar_agenda.py),
  // que se pide la primera vez que se pinta; hasta que llega, el librito rosa por código de la tarea 588. Se balancea un poco
  let pedido = false;
  function libroYoshi() {
    if (!pedido) { pedido = true; ppCargaUna('ag-boton', ppDibujoRuta('ag-boton'), () => new Image()).then(ok => { if (!ok) pedido = false; }); }   // si no llegó, se pide en el siguiente pintado
    return PP_IMG['ag-boton'];
  }
  function pintaLibroCodigo(c) {
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-14, -24, 34, 48, 6); c.fill();   // las hojas, asomando por la derecha
    c.fillStyle = '#ff4f9a'; c.beginPath(); c.roundRect(-24, -27, 40, 54, 8); c.fill();   // el lomo
    c.fillStyle = '#ff9cc8'; c.beginPath(); c.roundRect(-19, -27, 37, 54, 8); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#b8236a'; c.stroke();
    c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(-14, -22, 27, 44, 5); c.stroke(); c.setLineDash([]);   // la costura
    c.fillStyle = '#ffe36e'; c.fillRect(-3, -27, 7, 54);   // la cinta
    c.fillStyle = '#ff4f6e'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -14, 0, -7); c.bezierCurveTo(8, -14, 14, -4, 0, 6); c.fill();
  }
  function pintaLibro(c, x, y, t, lado) {
    const im = libroYoshi();
    c.save(); c.translate(x, y); c.rotate(0.06 * Math.sin(t / 700));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';   // los caminos píxel lo dejan apagado
    if (im) { const h = lado, w = h * im.width / im.height; c.drawImage(im, -w / 2, -h / 2, w, h); } else { c.scale(lado / 54, lado / 54); pintaLibroCodigo(c); }   // el de código mide 54 de alto
    c.restore();
  }
  // lo pinta en (x, y) y apunta su toque; lado = alto del dibujo; etiqueta = false para no escribir «Agenda» debajo
  // con páginas nuevas: círculo rojo con cuántas son, y el librito salta (tarea 819, opción B de Pepins 11-12-2026); los regalos listos de la barra suman (tarea 823)
  const SALTO_PX = 14;
  function pintaAviso(c, x, y, n) {
    c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, n, x, y + 1, n.length > 1 ? 14 : 18, '#fff', 'center', '#c4161c');
  }
  function botonMapa(c, x, y, { lado = 60, etiqueta = true } = {}) {
    const t = performance.now();
    const n = R.numeroAviso(R.nuevas(datos(), SAVE.tuto, estado()).length + PP_AGENDA_REGALOS.listos()), dy = n ? -SALTO_PX * R.salto(t) : 0;
    pintaLibro(c, x, y + dy, t, lado);
    if (n) pintaAviso(c, x + lado * 0.38, y - lado * 0.42 + dy, n);
    if (etiqueta) ppTexto(c, tr('Agenda'), x, y + lado / 2 + 8, 16, '#b8236a', 'center', '#fff');
    PP_BOTONES_MAPA.push({ x, y, r: Math.max(28, lado / 2), f: () => PP_AGENDA_VISTA.abre() });
  }
  return Object.freeze({ vista, hayNueva, lee, alCallarLola, botonMapa });
})();
