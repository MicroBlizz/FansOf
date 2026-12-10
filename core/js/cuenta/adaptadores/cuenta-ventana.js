// Fans Of · core · CUENTA_VENTANA (adaptador): las ventanas de la partida en la nube que ve la persona: «¿QUÉ PARTIDA QUIERES?» (dos partidas
// de verdad), el aviso de que el navegador no deja guardar la de la nube y el de que la página no se ha recargado. Las reglas son de
// CUENTA_ELECCION y CUENTA_SINCRONIA y lo que se hace tras elegir lo decide cuenta.js: aquí solo se dibuja y se pregunta.
// Usa lo que ya hay en la página (confirmBox, tr, fmt, play, ERRORES) y, para el resumen de cada partida, resumenPartida(s) si el juego la define.
//   CUENTA_VENTANA.pregunta(aqui, nube, alNube, alAqui)   enseña en qué se diferencian las dos partidas; alNube() o alAqui() según lo elegido
//   CUENTA_VENTANA.noSeUso(error)                         avisa de que no se pudo guardar la de la nube (y lo apunta en los errores)
//   CUENTA_VENTANA.sinRecargar()                          pide recargar a mano si la página no se fue sola
'use strict';
const CUENTA_VENTANA = (() => {
  // lo que se enseña de cada partida: [qué, valor]; el que valga 0 en las dos no sale. Un juego con otra partida (los ligeros)
  // define resumenPartida(s) con sus propias filas [[texto en español, número], …]; si no, valen las de los juegos completos (CUENTA_ELECCION.resumenComun).
  const resumen = s => (typeof resumenPartida === 'function' ? resumenPartida(s || {}) : CUENTA_ELECCION.resumenComun(s || {}));
  const apunta = (donde, e) => { if (typeof ERRORES !== 'undefined') ERRORES.registrar('cuenta', donde, e); };
  function tabla(aqui, nube) {
    const n = v => (typeof fmt === 'function' ? fmt(v) : String(v)), mas = (x, y) => (x > y ? ' ▲' : '');
    const filas = CUENTA_ELECCION.filas(resumen(aqui), resumen(nube.datos || {})), otras = CUENTA_ELECCION.diferencias(aqui, nube.datos);
    const cuando = nube.cambiado ? '<br><small>' + tr('En la nube') + ': ' + new Date(nube.cambiado).toLocaleString(NUCLEO.idioma) + '</small>' : '';
    return '<table style="width:100%;margin-top:8px;font-size:.9em"><tr><th></th><th>' + tr('En este aparato') + '</th><th>' + tr('En la nube') + '</th></tr>' +
      filas.map(f => `<tr><td style="text-align:left">${tr(f[0])}</td><td>${n(f[1])}${mas(f[1], f[2])}</td><td>${n(f[2])}${mas(f[2], f[1])}</td></tr>`).join('') +
      `<tr><td colspan="3"><small>${tr('Apartados de la partida que difieren: {n}', { n: otras })}</small></td></tr></table>` + cuando;
  }
  function pregunta(aqui, nube, alNube, alAqui) {
    confirmBox(tr('¿QUÉ PARTIDA QUIERES?'), tr('Has jugado en este aparato y en otro, y las dos partidas son distintas. Elige con cuál sigues; la otra se pierde. ▲ marca dónde hay más.') + tabla(aqui, nube),
      tr('LA DE LA NUBE'), alNube);
    const no = document.getElementById('cf-no');
    if (!no) return;
    no.textContent = tr('LA DE ESTE APARATO');
    no.onclick = () => {
      if (typeof play === 'function') play('select');
      (typeof cerrarConfirmBox === 'function' ? cerrarConfirmBox : () => { document.getElementById('scr-confirm').hidden = true; })();
      alAqui();
    };
  }
  // el navegador no deja guardar (memoria llena, modo privado): se dice, se apunta para buscar la causa y se sigue con la de aquí, sin subirla
  function noSeUso(e) {
    apunta('usar-nube', (e && (e.name || e.message)) || e);
    if (typeof confirmBox === 'function') confirmBox(tr('NO SE HA PODIDO CAMBIAR'), tr('Este navegador no deja guardar la partida de la nube (puede que tenga la memoria llena). Sigues con la de este aparato y no se sube: la de la nube no se toca. Al volver a abrir el juego se te preguntará otra vez.'), '', null, tr('VALE'));
  }
  // la página ya debería haberse ido; si a los 5 s sigue aquí, se apunta y se pide recargar (mientras, lo que guarde el juego no pisa la de la nube: cuenta.js cambio())
  function sinRecargar() {
    apunta('usar-nube', 'sin recargar');
    if (typeof confirmBox !== 'function') return;
    confirmBox(tr('VUELVE A ABRIR EL JUEGO'), tr('Para seguir con la partida de la nube hay que volver a abrir el juego. Lo que juegues antes no se guarda.'), tr('RECARGAR'), () => location.reload());
    const no = document.getElementById('cf-no'); if (no) no.hidden = true;
  }
  return Object.freeze({ pregunta, noSeUso, sinRecargar });
})();
