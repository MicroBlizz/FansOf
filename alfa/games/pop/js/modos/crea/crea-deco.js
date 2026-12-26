// Fans of Pop · CREA TU NIVEL, la decoración (tarea 993): el segundo paso, donde se elige fondo, pops, figuras que flotan y música.
// Solo lo desbloqueado (Pepins, 26-12-2026): lo de cada mundo al que se ha llegado y los pops ganados. Cómo se guarda y viaja en el
// enlace, en js/modos/crea/crea-reglas.js. Quien recibe un reto ve lo que eligió quien lo creó, lo tenga o no.
'use strict';
const PP_CREA_CATS = Object.freeze([['f', 'Fondo'], ['p', 'Pops'], ['l', 'Flotan'], ['m', 'Música']]);
const ppCreaClave = mundo => PP_MUNDOS[mundo].fondo.replace(/^fondo-/, '');
// el fondo de una clave elegida; si no existe (o no hay), el del primer mundo
const ppCreaFondoDe = clave => (PP_MUNDOS.find(m => m.fondo === 'fondo-' + clave) || PP_MUNDOS[0]).fondo;
const ppCreaFlotasDe = fondo => PP_FLOTA_MUNDO[fondo] || PP_YOSHI.flotasDe(fondo);
// el tablero va arriba, debajo de los huecos, y encoge en los móviles cortos para que el panel de abajo quepa entero
function ppCreaCaja(n) {
  const alto = PP_V.H < 1080 ? 360 : 410, arriba = 204;
  const lado = Math.min(n > 7 ? 500 : ppLadoTablero(n), PP_V.H - arriba - alto - 24);   // los grandes, casi a todo lo ancho
  return { n, x: (540 - lado) / 2, y: arriba, lado, celda: lado / n };
}
const ppCreaGeom = n => PP_CREA_ZOOM.geom(ppCreaCaja(n));   // con lo acercado (js/modos/crea/crea-zoom.js)
// lo que se pinta detrás del tablero
function ppCreaEscena() {
  const { f, l } = PP_CREA.deco, fondo = ppCreaFondoDe(f);
  if (!l) return { fondo, flota: null };
  const suyo = ppCreaFondoDe(l);
  PP_YOSHI.pide(suyo);   // sus figuras, si aún no han llegado
  return { fondo, flota: { lista: ppCreaFlotasDe(suyo), n: 12 } };
}
// el pop con el que se ve el nivel: el elegido aquí o, en uno tuyo, el que lleves puesto. false: las burbujas de siempre;
// null: un reto de antes, que no lo dice (se ve con el de quien lo juega)
function ppCreaSkin() {
  const p = PP_CREA.deco.p || (PP_CREA.reto ? '' : PP_POPS_JUEGO.puesta() || 'ninguno');
  if (p === 'ninguno') return false;
  return p && PP_POPS_R.conArte(p) ? p : null;
}
// el fondo cuya canción suena, o null (la del juego). La lee js/principal.js
const ppCreaCancion = () => (PP_CREA.deco.m ? ppCreaFondoDe(PP_CREA.deco.m) : null);
function ppCreaPaso(paso) { PP_CREA.paso = paso; ppCreaPanel(); }
function ppCreaPasos() {
  const fila = document.createElement('div'); fila.className = 'pp-crea-pasos';
  for (const [paso, texto] of [['pinta', 'PINTAR'], ['decora', 'DECORAR']]) {
    const b = ppBoton(`${fila.children.length + 1} ${tr(texto)}`, PP_CREA.paso === paso ? 'pp-puesto' : '', () => ppCreaPaso(paso));
    b.disabled = paso === 'decora' && PP_CREA.minimo === null;
    fila.appendChild(b);
  }
  return fila;
}
function ppCreaElige(campo, clave) {
  PP_CREA.deco = { ...PP_CREA.deco, [campo]: clave };
  ppCreaGuarda(PP_CREA_R.guardaDeco(SAVE.crea, PP_CREA.deco));
  ppCreaRehaz(); ppCreaPanel();
}
function ppCreaOpcion({ clave, img, foto, texto }, campo, puesta) {
  const b = ppBoton('', 'pp-crea-opcion' + (clave === puesta ? ' pp-puesto' : ''), () => ppCreaElige(campo, clave));
  b.dataset.clave = clave;
  b.innerHTML = `<img alt="" loading="lazy"${foto ? ' class="pp-crea-foto"' : ''} src="${img}"><span>${ppEsc(texto)}</span>`;
  return b;
}
function ppCreaCerrada(texto) {
  const b = document.createElement('div'); b.className = 'pp-crea-opcion pp-cerrada';
  b.innerHTML = `${PP_CREA_CANDADO}<span>${ppEsc(texto)}</span>`;
  return b;
}
// las opciones de un apartado, todas desbloqueadas
function ppCreaOpciones(campo) {
  if (campo === 'p') {
    const tiene = Object.keys(PP_POPS_JUEGO.estado().tiene).filter(id => PP_POPS_R.conArte(id));
    const normal = { clave: 'ninguno', img: ppDibujoRuta('b-cielo-arriba'), texto: tr('Normal') };
    return [normal, ...tiene.map(id => ({ clave: id, img: ppDibujoRuta(PP_POPS_R.sprite(id, 'arriba')), texto: PP_POPS_VISTA.nombre(id) }))];
  }
  const mundos = PP_MUNDOS.map((m, i) => i).filter(ppMundoAlcanzado);
  const lista = mundos.map(i => {
    const fondo = PP_MUNDOS[i].fondo, clave = ppCreaClave(i), texto = tr(PP_MUNDOS[i].nombre);
    if (campo === 'l') return { clave, img: ppDibujoRuta(ppCreaFlotasDe(fondo)[0]), texto };
    return { clave, img: ppDibujoRuta(fondo), foto: true, texto: campo === 'm' ? '♪ ' + texto : texto };
  });
  if (campo === 'm') lista.unshift({ clave: '', img: ppDibujoRuta(PP_MUNDOS[0].fondo), foto: true, texto: tr('La del juego') });
  return lista;
}
// lo marcado: lo elegido o, si no se ha elegido nada, lo que se está viendo
function ppCreaPuesta(campo) {
  const v = PP_CREA.deco[campo];
  if (campo === 'p') return ppCreaSkin() || 'ninguno';
  return v || (campo === 'm' ? '' : ppCreaClave(0));
}
function ppCreaPanelDeco() {
  const campo = PP_CREA.cat, cats = document.createElement('div'), fila = document.createElement('div');
  cats.className = 'pp-crea-cats'; fila.className = 'pp-crea-opciones';
  cats.append(...PP_CREA_CATS.map(([k, texto]) => ppBoton(tr(texto), k === campo ? 'pp-puesto' : '', () => { PP_CREA.cat = k; ppCreaPanel(); })));
  const puesta = ppCreaPuesta(campo);
  fila.append(...ppCreaOpciones(campo).map(o => ppCreaOpcion(o, campo, puesta)));
  const falta = PP_MUNDOS.find((m, i) => !ppMundoAlcanzado(i));
  if (falta) fila.appendChild(ppCreaCerrada(campo === 'p' ? tr('Gana mundos') : tr('Llega a {mundo}', { mundo: tr(falta.nombre) })));
  queueMicrotask(() => { const b = fila.querySelector('.pp-puesto'); if (b) fila.scrollLeft = b.offsetLeft - fila.offsetLeft - 120; });
  const sigue = ppBoton(tr('PROBAR Y RETAR'), 'pp-btn', () => ppCreaJuega());
  sigue.disabled = PP_CREA.minimo === null;
  return [cats, fila, sigue];
}
