// Fans of Pop · CORAZONES INFINITOS QUE SE ENTIENDEN (tarea 410, boceto aprobado por Pepins el 30-11-2026, reportes 62 y 91):
// la ventanita que explica qué son y cuánto les queda (al tocar los corazones o la etiqueta del camino, o el botón del lateral),
// la pastilla rosa con su tiempo y la frase al perder un nivel, que con infinitos ya no dice «te quedan 5». Cuándo los hay y
// cuánto duran lo dice js/comun/tienda/monedero.js (ppInfinitas, ppInfinitasQueda; ppInfinitasProbador: los de un código regalo, sin cuenta atrás, «hasta el lanzamiento»); la etiqueta de la barra, js/comun/pantallas/barra-recursos.js.
// Tests en tests/pop/comun/mundos/infinitas.test.mjs.
'use strict';
const PP_INFINITAS = Object.freeze((() => {
  const queda = () => ppInfinitasReloj();   // el reloj de los comprados o «hasta el lanzamiento» con los de probador (monedero.js)
  // la pastilla rosa con el corazón infinito y el tiempo que queda (HTML)
  const chip = () => `<span class="pp-inf-chip">${ppIcono('i-infinito', 30, '#ff4a6a')}<b>${queda()}</b></span>`;
  // la frase de la ventana de perder: con infinitos no se pierde ningún corazón (js/comun/tienda/monedero.js, ppPierdeVida)
  const frase = () => (ppInfinitas()
    ? `${tr('Tienes corazones infinitos: no pierdes ninguno.')} ${chip()}`
    : ppQuedanTexto());   // los tuyos o, sin tuyos, el bote de amigos (js/comun/tienda/monedero.js)
  // la ventanita: qué son, cuánto queda (contando cada segundo) y ¡A JUGAR!. La cuenta para al cerrarla o al abrirse otra
  // ventana encima; si los infinitos se acaban con ella abierta, se cierra sola
  function ventana() {
    if (!ppInfinitas()) return;
    const t = ppAbre(`<h2>${tr('Corazones infinitos')}</h2><div class="pp-cofre">${ppIcono('i-infinito', 96, '#ff4a6a')}</div>`
      + `<p class="pp-sub">${tr('Juega todo lo que quieras: si pierdes un nivel, no gastas ningún corazón.')}</p>`
      + (ppInfinitasProbador()
        ? `<p class="pp-inf-queda">${tr('Gracias por probar Fans of Pop: tienes corazones infinitos hasta el lanzamiento.')}</p><p class="pp-inf-queda">${chip()}</p>`
        : `<p class="pp-inf-queda">${tr('Te quedan')} ${chip()}</p>`
          + `<p class="pp-am-tope">${tr('Cuando se acaben, vuelves a tus corazones de siempre.')}</p>`));
    t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn', ppCierra));
    ppBotonVolver(t, ppCierra, { tema: 'amigos' });
    const cifra = t.querySelector('.pp-inf-queda b');   // la cuenta atrás de los comprados; con los de probador no cambia
    const tic = setInterval(() => {
      if (!cifra.isConnected || $pp('#pp-modal').hidden) { clearInterval(tic); return; }
      if (!ppInfinitas()) { clearInterval(tic); ppCierra(); return; }
      if (!ppInfinitasProbador()) cifra.textContent = queda();
    }, 1000);
  }
  // en el camino, con infinitos: los sitios que abren la ventanita, cada corazón y la etiqueta (S: lo que devuelve ppBarraRecursos)
  function botones(S) {
    if (!ppInfinitas()) return [];
    const b = S.corazones.map(k => ({ x: k.x, y: k.y, r: k.r, f: ventana }));
    if (S.reloj && S.reloj.w) b.push({ caja: [S.reloj.x, S.reloj.y - S.reloj.h / 2, S.reloj.w, S.reloj.h], f: ventana });
    return b;
  }
  return { chip, frase, ventana, botones };
})());
