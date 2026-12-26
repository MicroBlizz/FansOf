// Fans of Pop · CREA TU NIVEL, el reto (tarea 958): la ventana al pasar un nivel, el envío del enlace y lo que pasa al abrir un enlace
// de otra persona (?nivel=). El tablero y el dibujo, en js/modos/crea/crea.js; el formato del enlace, en js/modos/crea/crea-reglas.js.
'use strict';
// en la app la página es local: el enlace tiene que apuntar a la web
const ppCreaBase = () => (appPuedeCompartir() ? PP_VIC_WEB : location.href);
function ppCreaFin() {
  if (PP_CREA.reto) ppCreaFinReto(); else ppCreaFinMio();
}
function ppCreaFinMio() {
  const n = PP_CREA.T.toques;
  const t = ppAbre(`<h2>${tr('¡Nivel listo!')}</h2><p class="pp-sub">${tr('Lo has pasado en {n} toques.', { n })}</p><p class="pp-sub">${tr('A ver quién lo iguala.')}</p>`);
  const enviar = ppBoton(tr('ENVIAR RETO'), 'pp-btn', () => { play('select'); ppCreaEnvia(n, enviar); });
  t.append(enviar,
    ppBoton(tr('MEJORAR MI MARCA'), 'pp-btn2 pp-azul', () => ppCreaJuega()),
    ppBoton(tr('CAMBIAR EL DIBUJO'), 'pp-btn2 pp-azul', () => { ppCierra(); ppCreaPinta(); }));
}
// comparte el enlace con el menú del móvil; sin él, lo copia
function ppCreaEnvia(toques, boton) {
  const url = PP_CREA_R.enlace(ppCreaBase(), PP_CREA.dibujo, toques, PP_MI.nombreCuenta(), { ...PP_CREA.deco, p: ppCreaSkin() || 'ninguno' });
  const texto = tr('He inventado un nivel en Fans of Pop y lo paso en {n} toques. ¿Lo igualas?', { n: toques });
  const copia = () => ppCreaCopia(texto + ' ' + url, boton);
  if (appPuedeCompartir()) { appCompartir(texto, url).then(abierto => { if (abierto) ppCreaGastaPase(); else copia(); }); return; }
  if (!navigator.share) { copia(); return; }
  navigator.share({ title: 'Fans of Pop', text: texto, url }).then(ppCreaGastaPase, e => { if (!e || e.name !== 'AbortError') copia(); });
}
// sin menú de compartir: se copia el mensaje con su enlace; si tampoco deja copiar, se enseña el enlace
function ppCreaCopia(mensaje, boton) {
  const falla = e => {
    console.warn('[crea] no se ha podido copiar el reto', e);
    const p = ppCreaTexto(mensaje); p.classList.add('pp-crea-copia'); boton.after(p);
  };
  if (!navigator.clipboard) { falla(new Error('sin portapapeles')); return; }
  navigator.clipboard.writeText(mensaje).then(() => { boton.textContent = tr('¡Copiado!'); ppCreaGastaPase(); }, falla);
}
function ppCreaFinReto() {
  const { reto, T } = PP_CREA, que = PP_CREA_R.resultado(T.toques, reto.toques);
  const titulo = { mejor: '¡Has ganado!', igual: '¡Lo has igualado!', peor: '¡Casi!' }[que];
  const t = ppAbre(`<h2>${tr(titulo)}</h2><p class="pp-sub">${tr('Lo has pasado en {n} toques.', { n: T.toques })}</p><p class="pp-sub">${tr('Había que igualar {m}.', { m: reto.toques })}</p>`);
  t.append(ppBoton(tr(que === 'peor' ? 'REPETIR' : 'JUGAR OTRA VEZ'), 'pp-btn', () => ppCreaJuega(reto)),
    ppBoton(tr('CREAR EL MÍO'), 'pp-btn2 pp-azul', ppCreaAbre),
    ppBoton(tr('Portada'), 'pp-btn2 pp-volver', ppCreaSal));
}
// abre el reto de un enlace: la presentación y, al pulsar JUGAR, el tablero
function ppCreaAbreReto(reto) {
  if (PP_CARGA.espera(PP_CARGA.deMundo(0), () => ppCreaAbreReto(reto))) return;
  PP_CREA = { fase: 'juega', paso: 'pinta', cat: 'f', dibujo: reto.dibujo, deco: PP_CREA_R.decoLee(reto.deco), herramienta: 'normal', T: null, minimo: null, reto, pintando: false, vuelos: [] };
  ppCreaRehaz(); ppCierra(); ppIrA('crea'); ppCreaPanel();
  const t = ppAbre(`<h2 id="pp-crea-quien"></h2><p class="pp-sub">${tr('Ha inventado este nivel para ti.')}</p><p class="pp-sub">${tr('Pásalo en {n} toques o menos.', { n: reto.toques })}</p>`);
  $pp('#pp-crea-quien').textContent = tr('¡{nombre} te reta!', { nombre: reto.de || tr('Alguien') });   // el nombre viene del enlace: como texto, nunca como HTML
  t.appendChild(ppBoton(tr('JUGAR'), 'pp-btn', () => ppCreaJuega(reto)));
}
function ppCreaEnlaceArranca() {
  const reto = PP_CREA_R.deUrl(location.search);
  if (!reto || !ppEsPruebas()) return;
  const u = new URL(location.href); u.searchParams.delete('nivel'); u.searchParams.delete('de');
  history.replaceState(null, '', u.toString());   // al recargar no se vuelve a abrir
  setTimeout(() => {
    if (!reto.roto) { ppCreaAbreReto(reto); return; }
    const t = ppAbre(`<h2>${tr('Este enlace no funciona')}</h2><p class="pp-sub">${tr('Pide que te lo manden otra vez.')}</p>`);
    t.appendChild(ppBoton(tr('VALE'), 'pp-btn', ppCierra));
  }, 1500);
}
