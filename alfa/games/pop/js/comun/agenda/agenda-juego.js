// Fans of Pop · LA AGENDA DE LOLA en el juego (aplicación; tarea 588, Pepins 05-12-2026): el interruptor 'agenda-lola', lo guardado en
// SAVE.agenda ({ saltadas, leidas }: js/comun/agenda/agenda-reglas.js), el librito de arriba a la derecha del camino con su punto rojo,
// y qué pasa cuando Lola se calla porque el jugador apagó sus consejos (el aviso 'pp-lola-callada' de js/comun/pantallas/lola.js):
// esa página se destapa igual y queda como NUEVA hasta que se abre. La ventana del diario es de js/comun/agenda/agenda-vista.js.
// · activa() · vista() · hayNueva() · lee(k) · botonMapa(c, x, y): lo pinta y apunta su toque en PP_BOTONES_MAPA (js/comun/camino/mapa.js).
'use strict';
const PP_AGENDA = (() => {
  const R = PP_AGENDA_R;
  const activa = () => NUCLEO.flag('agenda-lola', 'Pop: agenda de Lola, el diario con todo lo que Lola explica (tarea 588)', false);
  const estado = () => R.normaliza(SAVE.agenda);
  const vista = () => R.vista(PP_AGENDA_DATOS, SAVE.tuto, estado());
  const algunaNueva = () => R.nuevas(PP_AGENDA_DATOS, SAVE.tuto, estado()).length > 0;
  const hayNueva = () => activa() && algunaNueva();
  const guarda = e => { SAVE.agenda = { saltadas: { ...e.saltadas }, leidas: { ...e.leidas } }; ppGuarda(); };
  // abrir una página nueva la apaga
  function lee(k) {
    const e = estado();
    if (e.saltadas[k] && !e.leidas[k]) guarda(R.lee(e, k));
  }
  // Lola iba a explicar `k` con los consejos apagados: si la página no estaba sabida, se apunta como nueva
  function alCallarLola(k) {
    const pag = PP_AGENDA_DATOS.flatMap(c => c.paginas).find(p => p.k === k || p.tambien.includes(k));
    if (!activa() || !pag || R.sabida(pag, SAVE.tuto, estado())) return;
    guarda(R.apuntaSaltada(estado(), pag.k));
  }
  hook('pp-lola-callada', alCallarLola);

  // el librito de tela rosa (boceto elegido por Pepins el 05-12-2026: arriba a la derecha del camino), con un corazón y el punto rojo si hay página nueva
  function pintaLibro(c, x, y, t) {
    c.save(); c.translate(x, y); c.rotate(0.06 * Math.sin(t / 700));
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-14, -24, 34, 48, 6); c.fill();   // las hojas, asomando por la derecha
    c.fillStyle = '#ff4f9a'; c.beginPath(); c.roundRect(-24, -27, 40, 54, 8); c.fill();   // el lomo
    c.fillStyle = '#ff9cc8'; c.beginPath(); c.roundRect(-19, -27, 37, 54, 8); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#b8236a'; c.stroke();
    c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(-14, -22, 27, 44, 5); c.stroke(); c.setLineDash([]);   // la costura
    c.fillStyle = '#ffe36e'; c.fillRect(-3, -27, 7, 54);   // la cinta
    c.fillStyle = '#ff4f6e'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -14, 0, -7); c.bezierCurveTo(8, -14, 14, -4, 0, 6); c.fill();
    c.restore();
  }
  function botonMapa(c, x, y) {
    if (!activa()) return;
    const t = performance.now();
    pintaLibro(c, x, y, t);
    if (algunaNueva()) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x + 20, y - 26, 9, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
    ppTexto(c, tr('Agenda'), x, y + 38, 16, '#b8236a', 'center', '#fff');
    PP_BOTONES_MAPA.push({ x, y, r: 28, f: () => PP_AGENDA_VISTA.abre() });
  }
  return Object.freeze({ activa, vista, hayNueva, lee, alCallarLola, botonMapa });
})();
