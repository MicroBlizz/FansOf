// Fans of Pop · la ventana de OPCIONES por bloques (tarea 430, boceto B de Pepins): Sonido, Juego, Cuenta y «Ayuda y más», con las filas
// comunes de core (OPCIONES de core/js/sistema/opciones-comunes.js, AHORRO y la fila de Cuenta, que trae dentro «Datos de partida anónimos»)
// y el estilo de Pop (css/opciones.css). Qué filas y en qué orden: PP_OPC_BLOQUES (js/comun/pantallas/opciones-bloques.js).
// Es la única ventana de Opciones desde que Pepins la dio por buena (27-11-2026): la columna de botones de antes y su flag «opciones-bloques» ya no están.
// También las dos ventanas que se abren desde aquí: NOVEDADES (la lista NEWS de js/novedades.js) y CRÉDITOS. Las dos vuelven a Opciones.
'use strict';
function ppOpcBotones(...botones) { const d = document.createElement('div'); d.className = 'pp-op-botones'; d.append(...botones); return d; }
const ppOpcBoton = (texto, f, clase = 'pp-sec') => ppBoton(texto, 'pp-btn2 ' + clase, f);
// las páginas legales de la web (privacidad/ y condiciones/), en una pestaña aparte y en el idioma del juego, como las enlaza la fila de Cuenta de core
function ppOpcWeb(pagina) {
  const base = location.pathname.replace(/games\/[^/]*\/.*$/, '');
  window.open(base + pagina + '/?idioma=' + encodeURIComponent(IDIOMA.actual), '_blank', 'noopener');
}
// la fila de Cuenta de core (con «Datos de partida anónimos» dentro); si core no la ha puesto, al menos el interruptor de los datos
function ppOpcCuenta() {
  return OPCIONES.cuenta() || OPCIONES.interruptor(tr('Datos de partida anónimos'), '', () => DATOS.activo(), v => DATOS.poner(v));
}
// «Ayuda y más» es una lista blanca, no botones (tarea 1022): cada fila, un punto de su color y la flecha
function ppOpcFila(texto, punto, f) { const b = ppBoton(texto, 'pp-op-fila', f); b.style.setProperty('--punto', punto); return b; }
function ppOpcLista(cual, ...filas) { const d = document.createElement('div'); d.className = 'pp-op-lista ' + cual; d.append(...filas); return d; }
// las páginas legales y los créditos; en la app, y solo donde la ley lo pide (Europa), también ANUNCIOS para cambiar la respuesta al mensaje de
// consentimiento de Google (ANUNCIOS.privacidadRequerida de core, ADR 409). Se añade cuando Google responde, sin hacer esperar a la ventana.
function ppOpcLegal() {
  const lista = ppOpcLista('pp-op-abajo', ppOpcFila(tr('Privacidad'), '#4fc25a', () => ppOpcWeb('privacidad')), ppOpcFila(tr('Condiciones'), '#22b8b0', () => ppOpcWeb('condiciones')), ppOpcFila(tr('Créditos'), '#ffb800', ppOpcCreditos));
  if (typeof ANUNCIOS !== 'undefined') ANUNCIOS.privacidadRequerida().then(si => { if (si) lista.append(ppOpcFila(tr('Anuncios'), '#3f8ff0', () => ANUNCIOS.abrePrivacidad())); });
  return lista;
}
const PP_OPC_FILAS = {
  sonido: () => ppBarrasSonido(),
  vibracion: () => OPCIONES.interruptor(tr('Vibración'), tr('El móvil tiembla un poco al hacer pop.'), () => !SAVE.sinVibrar, v => { SAVE.sinVibrar = !v; ppGuarda(); }),
  idioma: () => OPCIONES.idioma(),
  ahorro: () => AHORRO.fila(),
  inclinar: () => (typeof INCLINACION !== 'undefined' ? INCLINACION.fila() : null),   // las cositas del fondo como en agua (tarea 655)
  consejos: () => OPCIONES.interruptor(tr('Consejos de Lola'), tr('Lola te explica lo nuevo cuando sale.'), () => !SAVE.sinConsejos, v => { SAVE.sinConsejos = !v; ppGuarda(); }),
  directo: () => (typeof DIRECTO !== 'undefined' ? DIRECTO.fila() : null),   // solo a quien ve cosas de pruebas (core/js/sistema/directo.js)
  cuenta: ppOpcCuenta,
  codigo: () => ppOpcBotones(ppOpcBoton(tr('CÓDIGO REGALO'), ppCodigoAbre, 'pp-cobrar')),   // la ventana de js/comun/tienda/codigos-pantalla.js (tarea 118)
  ayuda: () => ppOpcLista('pp-op-arriba', ppOpcComoSeJuega(), ppOpcFila(tr('Novedades'), '#ff8a2a', ppOpcNovedades)),
  legal: ppOpcLegal,
  empezar: () => ppOpcBotones(ppOpcBoton(tr('EMPEZAR DE NUEVO'), ppConfirmaDeNuevo, 'pp-op-azul')),
};
// la agenda de Lola (tarea 588, Pepins 05-12-2026) ocupa el sitio de «Cómo se juega» y al cerrarla se vuelve aquí
const ppOpcComoSeJuega = () => ppOpcFila(tr('Agenda de Lola'), '#ff5c8f', () => PP_AGENDA_VISTA.abre(null, ppOpciones));
function ppOpciones() {
  const t = ppAbre(`<h2>${tr('Opciones')}</h2>`);
  const caja = document.createElement('div'); caja.className = 'pp-op'; t.appendChild(caja);
  for (const b of PP_OPC_BLOQUES.bloques({ caminoEmpezado: ppHayCamino() })) {
    const h = document.createElement('h3'); h.className = 'pp-op-grupo'; h.textContent = tr(b.titulo);
    const l = document.createElement('div'); l.className = 'opt-list';
    for (const id of b.filas) { const f = PP_OPC_FILAS[id](); if (f) l.append(f); }
    caja.append(h, l);
  }
  caja.append(OPCIONES.versionTexto(tr('Fans of Pop · versión {v}', { v: VERSION }), 'opt-ver pp-op-ver'));
  ppBotonVolver(t, ppCierra, { tema: 'opciones' });
}
// las novedades del juego, la más nueva primero (los mismos textos que la tarjeta de la librería; su inglés, idioma/en-novedades.js).
// Las notas de broma solo de la versión más nueva, con su título; las de antes, solo lo real
function ppOpcNovedades() {
  const lista = l => (l && l.length ? `<ul>${l.map(x => `<li>${tr(x)}</li>`).join('')}</ul>` : '');
  const broma = n => (n.joke && n.joke.length ? '<h4>' + tr('NOTAS DE MICROBLIZZ Y PHONY') + '</h4>' + lista(n.joke) : '');
  const cuerpo = NEWS.map((n, i) => `<h4>${i ? tr('VERSIÓN') + ' ' + n.v : tr('LO NUEVO')}</h4>${lista(n.real)}${i ? '' : broma(n)}`).join('');
  const t = ppAbre(`<h2>${tr('NOVEDADES')}</h2><div class="pp-op-texto">${cuerpo}</div>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
}
function ppOpcCreditos() {
  const t = ppAbre(`<h2>${tr('CRÉDITOS')}</h2><div class="pp-op-texto pp-op-creditos">
    <p><b>Fans of Pop</b></p><p>${tr('Un juego de Fans Of, hecho por Arkioner y Pepins.')}</p>
    <p>${tr('Fans of Pop · versión {v}', { v: VERSION })}</p></div>`);
  ppBotonVolver(t, ppOpciones, { tema: 'opciones' });
}
