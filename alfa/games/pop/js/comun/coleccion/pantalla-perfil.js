// Fans of Pop · PANTALLA «MI PERFIL» (tarea #41, ADR 130; Pepins, 17-11-2026): el botón PERFIL del menú abre esta ventana. Arriba, el
// panel tal cual lo verá el rival en el VS (js/comun/coleccion/pintar-perfil.js); debajo, ocho pestañas (personaje, marco, frase, título, pegatinas,
// efecto de pop, fondo y entrada) con todo el catálogo. Tocar algo que ya es tuyo te lo pone; tocar algo que no, pregunta si lo compras
// con perlas (precio fijo, sin azar). Las reglas y el servidor están en PP_MI (js/comun/coleccion/perfil-juego.js): aquí solo se pinta y se pregunta.
'use strict';
const PP_PF = { tab: 'personaje', ocupado: false, aviso: '', compra: null, reloj: 0 };
const PP_PF_TABS = [['personaje', 'Personaje'], ['marco', 'Marco'], ['frase', 'Frase'], ['titulo', 'Título'], ['pegatina', 'Pegatinas'], ['efecto', 'Efecto'], ['fondo', 'Fondo'], ['entrada', 'Entrada']];
const PP_PF_ERRORES = {
  faltan_perlas: 'Te faltan perlas', pegatinas_llenas: 'Solo caben 4 pegatinas: quita una primero', sin_red: 'Sin conexión: prueba otra vez en un rato',
  sin_cuenta: 'Para comprar hace falta conexión y tu cuenta', tienda_cerrada: 'La tienda del perfil está cerrada ahora mismo', no_lo_tienes: 'Eso todavía no es tuyo',
};
const ppPfError = e => tr(PP_PF_ERRORES[e] || 'No se ha podido. Prueba otra vez.');
const ppPfNombre = (tipo, d) => (tipo === 'personaje' ? tr(ppSlimeDe(d.id).nombre) : d.texto ? tr(d.texto) : d.nombre ? tr(d.nombre) : '');
const ppPfEl = (etiqueta, clase, html = '') => { const e = document.createElement(etiqueta); e.className = clase; e.innerHTML = html; return e; };
const ppPfAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-perfil');
// el botón del menú
function ppPerfilBoton() {
  const b = $pp('#pp-perfil'); if (!b) return;
  b.hidden = false; ppBarraBoton('#pp-perfil', 'perfil', tr('PERFIL'));   // en la barra de la portada (js/comun/pantallas/portada-barra.js)
  const n = PP_LOGROS.porCobrar();   // medallas por cobrar (tarea #1013)
  if (n) b.insertAdjacentHTML('beforeend', `<em class="pp-am-globo">${n}</em>`);
}
/* ---------- el panel de arriba, animado mientras la ventana está abierta ---------- */
function ppPfPanel() {
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1), W = 206, H = 272;
  cv.className = 'pp-pf-panel'; cv.width = W * px; cv.height = H * px; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), turno = ++PP_PF.reloj;
  const pinta = t => {
    if (turno !== PP_PF.reloj || !cv.isConnected) return;   // otra ventana o un repintado: este lienzo ya no se usa
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H);
    ppPerfilPanel(c, PP_MI.perfil(), PP_MI.cat, PP_MI.nombre, 13, 13, W - 26, H - 26, t / 1000);
    requestAnimationFrame(pinta);
  };
  requestAnimationFrame(() => requestAnimationFrame(pinta));   // cuando ya está en la página
  return cv;
}
// las perlas que valen para el perfil (las del servidor, PP_MI.yo().perlas), no el saldo del juego, que suma las de prueba (Pepins,
// 18-11-2026: veía 5.000 y solo podía gastar 10). Si hay de prueba, un aviso pequeño de que aquí no valen
const ppPfAvisoPrueba = () => ((SAVE.perlas || 0) > PP_MI.yo().perlas ? `<small class="pp-pf-nota">${tr('Las perlas de prueba no valen aquí')}</small>` : '');
function ppPfSaldo(tam) { const aviso = ppPfAvisoPrueba(); return ppPerlasHtml(PP_MI.yo().perlas, tam) + (aviso && '<br>' + aviso); }
function ppPfResumen() {
  const r = ppPfEl('div', 'pp-pf-resumen', `<p class="pp-pf-saldo">${tr('Tienes:')} ${ppPerlasHtml(PP_MI.yo().perlas, 28)}</p>`);
  if (PP_LOGROS.activo()) {   // MIS LOGROS (tarea #1013, js/comun/logros/logros-vista.js)
    const n = PP_LOGROS.porCobrar(), l = ppBoton(tr('MIS LOGROS'), 'pp-btn2 pp-oro pp-pf-mas pp-pf-logros', () => ppVentanaLogros());
    if (n) l.insertAdjacentHTML('beforeend', `<em class="pp-pf-logros-n">${n}</em>`);
    r.appendChild(l);
  }
  if (PP_POPS_JUEGO.activo()) r.appendChild(PP_POPS_VISTA.botonPerfil(() => ppVentanaPerfil()));   // la biblioteca de pops (tarea 708)
  return r;
}
// debajo de la tarjeta, a lo ancho: el nombre y las perlas y, si hacen falta, los avisos (tarea 1085: así lo de elegir queda más arriba)
function ppPfBotones() {
  const f = ppPfEl('div', 'pp-pf-botones');
  f.appendChild(ppBoton(tr('CAMBIAR NOMBRE'), 'pp-btn2 pp-pf-mas', ppVentanaNombre));   // js/comun/coleccion/pantalla-nombre.js (tarea 782)
  const b = ppBoton('', 'pp-btn2 pp-oro pp-pf-mas', () => ppTienda(() => ppVentanaPerfil(), 'perlas'));
  b.innerHTML = `${ppIcono('i-perlas', 26, '#ffd1ec')}${tr('MÁS PERLAS')}`; f.appendChild(b);
  f.insertAdjacentHTML('beforeend', ppPfAvisoPrueba());
  if (!PP_SRV.puedeComprar()) f.insertAdjacentHTML('beforeend', `<p class="pp-pf-nota">${tr('Para comprar hace falta conexión y tu cuenta')}</p>`);
  return f;
}
/* ---------- una cosa del catálogo ---------- */
function ppPfEstado(tipo, id) {
  if (PP_MI.puesto(tipo, id)) return `<b class="pp-pf-puesto">${tr('Puesto')}</b>`;
  if (PP_MI.loTengo(tipo, id)) return `<b class="pp-pf-tuyo">${tr(tipo === 'pegatina' ? 'Añadir' : 'Ponerlo')}</b>`;
  if (PP_MI.dato(tipo, id).evento) return `<b class="pp-pf-tuyo">${tr('Mundo de Nieve')}</b>`;   // premio del evento de Navidad (tarea 857)
  if (PP_MI.dato(tipo, id).agenda) return `<b class="pp-pf-tuyo">${tr('Agenda')}</b>`;   // el cofre de la agenda de Lola (tarea 823)
  if (PP_MI.dato(tipo, id).mundo) return `<b class="pp-pf-tuyo">${tr('Mundo {n}', { n: PP_MI.dato(tipo, id).mundo })}</b>`;   // premio de un mundo de la región 6 (premios-mundo.js)
  if (PP_MI.dato(tipo, id).pasaporte) return `<b class="pp-pf-tuyo">${tr('Pasaporte')}</b>`;   // premio del pasaporte de una región (tarea #152, js/comun/retos/)
  if (PP_MI.dato(tipo, id).logro) return `<b class="pp-pf-tuyo">${tr('Con un logro')}</b>`;   // no se vende (tarea 396)
  if (PP_MI.dato(tipo, id).pref || PP_MI.dato(tipo, id).premio) return `<b class="pp-pf-tuyo">${tr('En la raid')}</b>`;   // tampoco: premio de la raid (tareas 448 y 626)
  return ppPerlasPrecioHtml(PP_MI.precio(tipo, id), 22);
}
function ppPfCosa(tipo, d) {
  const b = document.createElement('button'), muestra = ppPerfilMuestra(tipo, d, 76), nombre = ppPfNombre(tipo, d), id = PP_MI.idDe(tipo, d);
  b.type = 'button'; b.className = 'pp-pf-cosa' + (PP_MI.puesto(tipo, id) ? ' pp-on' : '') + (muestra ? '' : ' pp-pf-texto') + (PP_MI.loTengo(tipo, id) ? '' : ' pp-pf-venta');
  if (muestra) b.appendChild(muestra);
  if (nombre) b.insertAdjacentHTML('beforeend', `<span>${ppEsc(nombre)}</span>`);
  b.insertAdjacentHTML('beforeend', ppPfEstado(tipo, id));
  b.onclick = () => { play('select'); ppPerfilToca(tipo, id); };
  return b;
}
// cómo se gana el premio de un mundo: el marco, con su jefe en pesadilla; el fondo y el título, al pasarlo
const ppPfAvisoMundo = d => tr(d.logro.startsWith('pes-') ? 'Se gana al vencer al jefe del mundo {n} en pesadilla.' : 'Se gana al pasar el mundo {n}.', { n: d.mundo });
function ppPerfilToca(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.aviso = '';
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).evento) { PP_PF.aviso = tr('Es un premio del Mundo de Nieve: llega a su tramo de copos.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).agenda) { PP_PF.aviso = tr('Es el premio de la agenda de Lola: complétala entera.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).mundo) { PP_PF.aviso = ppPfAvisoMundo(PP_MI.dato(tipo, id)); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pasaporte) { PP_PF.aviso = tr('Es el premio del pasaporte: consigue los 10 sellos de su región.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).logro) { PP_PF.aviso = PP_LOGROS.activo() ? tr('Se consigue con un logro: míralos en Mis logros.') : tr('Se consigue con un logro de combo: míralos en el Pase.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pref) { PP_PF.aviso = tr('Es el premio de la raid: haz {n} pops en una semana y es tuyo.', { n: PP_BARRA_REGLAS.cifra((PP_CFG.raid.escalones.find(e => e.marco) || { desde: 0 }).desde) }); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).premio) { PP_PF.aviso = tr('Sale en las burbujas sorpresa de la raid. ¡Muy pocas veces!'); ppVentanaPerfil(); return; }   // tarea 626
  if (!PP_MI.loTengo(tipo, id)) { ppPerfilConfirma(tipo, id); return; }
  if (tipo !== 'pegatina' && PP_MI.puesto(tipo, id)) return;
  PP_PF.ocupado = true;
  PP_MI.pon(tipo, id).then(r => {
    PP_PF.ocupado = false;
    if (!r.ok && !(r.error === 'no_lo_tienes' && ppCompraDePrueba())) PP_PF.aviso = ppPfError(r.error);   // una cosa de prueba no existe en el servidor: se lleva solo en este móvil
    if (ppPfAbierta()) ppVentanaPerfil();
  });
}
/* ---------- la ventana ---------- */
// ¿se enseña lo que aún es solo de la alfa? En la alfa y en desarrollo (antes PP_PERFIL_PASAPORTE, que se borró con la tarea 624 y dejaba
// la ventana sin lista ni X: tarea 481)
const ppPfVeAlfa = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
// los fondos que pinta la ventana: el que llevas puesto en el panel y, en la pestaña Fondo, todos los del catálogo (cada uno con su muestra)
function ppPfFondosPide(tab) {
  return PP_CARGA.deFondos(tab === 'fondo' ? PP_PERFIL.fondosDeCatalogo(PP_MI.cat) : [PP_PERFIL.fondoDe(PP_MI.perfil(), PP_MI.cat)]);
}
function ppVentanaPerfil(tab) {
  if (PP_CARGA.espera(ppPfFondosPide(tab || PP_PF.tab), () => ppVentanaPerfil(tab))) return;   // sus fondos, no los de todos los mundos (js/comun/partida/carga-dibujos.js)
  if (tab) { PP_PF.tab = tab; PP_PF.aviso = ''; }
  const antes = ppPfAbierta() && $pp('.pp-pf-fijo') ? $pp('#pp-tarjeta').scrollTop : 0;
  PP_PF.compra = null; PP_MI.pideNombre();
  const t = ppAbre(`<h2>${tr('Mi perfil')}</h2>`, true);
  t.classList.add('pp-perfil', 'pp-pf-grande');   // grande, con su marco (tarea 797): solo la lista; comprar y el nombre siguen pequeñas
  const arriba = ppPfEl('div', 'pp-pf-arriba'); arriba.append(ppPfPanel(), ppPfResumen()); t.append(arriba, ppPfBotones());
  const fijo = ppPfEl('div', 'pp-pf-fijo');   // lo que se queda arriba al deslizar: el aviso, si lo hay, y las pestañas
  if (PP_PF.aviso) fijo.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  const tabs = ppPfEl('div', 'pp-tabs pp-pf-tabs');
  for (const [k, txt] of PP_PF_TABS) {
    const b = ppPfEl('button', 'pp-tab' + (PP_PF.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaPerfil(k); }; tabs.appendChild(b);
  }
  fijo.appendChild(tabs); t.appendChild(fijo);
  const lista = ppPfEl('div', 'pp-pf-lista' + (PP_PF.tab === 'frase' || PP_PF.tab === 'titulo' ? ' pp-pf-ancha' : ''));
  // los del álbum, solo si los tienes (tarea #142); los de logro de combo, siempre (tarea 396); los aún solo de la alfa, en la alfa o si ya los tienes (perfil.js visible)
  const sale = d => PP_PERFIL.visible(d, PP_MI.loTengo(PP_PF.tab, d.id), ppPfVeAlfa());
  for (const d of PP_MI.cat[PP_PF.tab]) if (sale(d)) lista.appendChild(ppPfCosa(PP_PF.tab, d));
  t.appendChild(lista);
  if (PP_PF.tab === 'pegatina') t.appendChild(ppPfEl('p', 'pp-sub', `<small>${tr('Llevas {n} de {t} pegatinas para lanzar en el duelo.', { n: PP_MI.perfil().pegatinas.length, t: PP_PERFIL.PEGATINAS })}</small>`));
  ppBotonVolver(t, ppCierra, { tema: 'perfil' });
  ppPfColoca(t, fijo, lista, antes, !!tab);
}
// toda la ventana se desliza: la tarjeta y los botones de arriba se esconden y `fijo` se queda debajo de la franja del título (Pepins,
// 27-12-2026, reporte de prueba 127). Al cambiar de pestaña no se baja más allá de donde empieza la lista.
function ppPfColoca(t, fijo, lista, antes, otraPestana) {
  t.scrollTop = 0;   // `fijo` se mide en su sitio, no pegado arriba
  const franja = t.querySelector(':scope > .pp-cab').offsetHeight;
  fijo.style.top = franja - parseFloat(getComputedStyle(t).paddingTop) + 'px';   // el sticky se mide desde dentro del relleno
  const empieza = fijo.offsetTop - franja;
  lista.style.minHeight = t.clientHeight - franja - fijo.offsetHeight + 'px';   // una pestaña con pocas cosas también deja esconder lo de arriba
  t.scrollTop = otraPestana ? Math.min(antes, empieza) : antes;
}
// lo llama el libro de perlas cuando cambia algo (el saldo que llega del servidor, una compra): repinta si la ventana está a la vista
function ppPerfilRepinta() {
  if (!ppPfAbierta() || PP_PF.ocupado) return;
  if (PP_PF.compra) ppPerfilConfirma(PP_PF.compra.tipo, PP_PF.compra.id); else ppVentanaPerfil();
}
/* ---------- comprar ---------- */
function ppPerfilCompra(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.ocupado = true; PP_PF.aviso = '';
  PP_MI.compra(tipo, id).then(r => {
    PP_PF.ocupado = false;
    if (r.ok) { play('ppPremio'); ppVibra([20, 30, 20]); PP_PF.aviso = tr('¡Ya es tuyo!'); ppVentanaPerfil(); return; }
    PP_PF.aviso = ppPfError(r.error); ppPerfilConfirma(tipo, id);
  });
}
function ppPerfilConfirma(tipo, id) {
  const d = PP_MI.dato(tipo, id), precio = PP_MI.precio(tipo, id), tengo = PP_MI.yo().perlas, muestra = ppPerfilMuestra(tipo, d, 120), nombre = ppPfNombre(tipo, d);
  if (PP_MI.loTengo(tipo, id)) { ppVentanaPerfil(); return; }
  PP_PF.compra = { tipo, id };
  const t = ppAbre(`<h2>${tr('¿Lo quieres?')}</h2>`);
  t.classList.add('pp-perfil');
  if (muestra) t.appendChild(muestra);
  if (nombre) t.appendChild(ppPfEl('p', muestra ? 'pp-sub' : 'pp-pf-cita', `<b>${ppEsc(nombre)}</b>`));
  t.appendChild(ppPfEl('p', 'pp-premio', ppPerlasPrecioHtml(precio, 36)));
  t.appendChild(ppPfEl('p', 'pp-sub', `${tr('Tienes:')} ${ppPfSaldo(24)}<br><small>${tr('Precio fijo y sin azar: te llevas justo esto.')}</small>`));
  if (PP_PF.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  if (!PP_SRV.puedeComprar()) t.appendChild(ppPfEl('p', 'pp-pf-nota', tr('Para comprar hace falta conexión y tu cuenta')));
  else if (tengo < precio) t.appendChild(ppBoton(tr('CONSEGUIR PERLAS'), 'pp-btn', () => ppTienda(() => ppPerfilConfirma(tipo, id), 'perlas')));
  else t.appendChild(ppBoton(tr('COMPRAR'), 'pp-btn', () => ppPerfilCompra(tipo, id)));
  ppBotonVolver(t, () => { PP_PF.aviso = ''; ppVentanaPerfil(); }, { tema: 'perfil' });
}
