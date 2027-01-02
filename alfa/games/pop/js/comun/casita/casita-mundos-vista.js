// Fans of Pop · LA CASITA POR MUNDOS en pantalla (tarea 987, ADR 469): el dibujo de cada mueble, los mundos con su regalo, su versión
// dorada y su pack, la compra con perlas y el aviso de mueble nuevo al ganar. Aquí solo se pinta y se pregunta.
'use strict';
// mundos cuyos muebles ya tienen dibujo propio (img-liso/cs-<hueco>-m<mundo>.png); el resto usa uno de estrellas teñido
const PP_CASITA_DIBUJADOS = Object.freeze(['jardin', 'pasteleria', 'heladeria', 'playa', 'feria', 'nubes', 'bosque', 'mar', 'sakura', 'espacio',
  'colados', 'archivo', 'chatarra', 'altar', 'circuito', 'horda', 'cielo', 'serpiente', 'laberinto', 'jefazo']);
const PP_CASITA_M = { mundo: 'jardin' };
const PP_CASITA_ERRORES = Object.freeze({ no_existe: 'Aún no está a la venta.', no_se_vende: 'Aún no está a la venta.' });
// el dibujo de un mueble; la pared y el suelo, que no son dibujos, salen como una muestra de sus dos colores
function ppCasitaDibujo(hueco, estilo) {
  const oro = estilo[0] === 'o', m = PP_CASITA_MUNDOS_R.porId(estilo.slice(1));
  if (!m) return `<img src="${ppDibujoRuta(`cs-${hueco}-${estilo}`)}" alt="">`;
  if (hueco === 'pared' || hueco === 'suelo') return `<i class="pp-casa-muestra" style="${ppCasitaFranjas(m[hueco])}"></i>`;
  const propio = PP_CASITA_DIBUJADOS.includes(m.id);
  const ruta = ppDibujoRuta(`cs-${hueco}-${propio ? 'm' + m.id : m.base}`);
  if (oro) return `<img class="pp-casa-oro" src="${ruta}" alt="">`;
  return `<img src="${ruta}" alt=""${propio ? '' : ` style="filter:hue-rotate(${m.giro}deg)"`}>`;
}
const ppCasitaFranjas = ([a, b]) => `background:repeating-linear-gradient(90deg,${a} 0 34px,${b} 34px 68px)`;
// la pared o el suelo de un mundo, por detrás de los muebles
function ppCasitaPinta(cuarto, hueco, estilo) {
  const m = estilo && PP_CASITA_MUNDOS_R.porId(estilo.slice(1));
  if (m) cuarto.appendChild(ppPfEl('div', `pp-casa-fondo-${hueco}`)).style.cssText = ppCasitaFranjas(m[hueco]);
}
function ppCasitaNombreEstilo(estilo) {
  if (PP_CASITA_ESTILOS[estilo]) return tr(PP_CASITA_ESTILOS[estilo]);
  const nombre = tr(PP_CASITA_MUNDOS_R.porId(estilo.slice(1)).nombre);
  return estilo[0] === 'o' ? tr('Dorado') + ' · ' + nombre : tr('Mundo {m}', { m: nombre });   // «Playa» a secas ya es el estilo de las estrellas
}
function ppCasitaPonTodo(m) {
  for (const id of PP_CASITA_MUNDOS_R.PIEZAS_PACK(m)) PP_CASITA.pon(id.slice(0, id.indexOf('-')), 'm' + m.id);
}
// pagar con perlas: pregunta antes (js/comun/tienda/perlas-confirma.js) y, si no llegan, ofrece el pack que las da
function ppCasitaCompra(tipo, m) {
  const precio = PP_CASITA_MUNDOS_R.PRECIOS[tipo], volver = () => ppVentanaCompaneros('casita');
  const paga = async () => {
    if ((SAVE.perlas || 0) < precio) { ppFaltanPerlas(precio, paga, volver); return; }
    const r = await PP_CASITA.compra(tipo, m.id);
    volver();
    if (r.ok) play('ppPremio');
    else { PP_ALB.aviso = tr(PP_CASITA_ERRORES[r.error] || PP_ALB_ERRORES[r.error] || 'No se ha podido. Prueba otra vez.'); ppVentanaCompaneros(); }
  };
  const que = tipo === 'oro' ? tr('Mueble dorado de {m}', { m: tr(m.nombre) }) : tr('Pack de {m}', { m: tr(m.nombre) });
  ppConfirmaPerlas(precio, ppEsc(que), paga, volver);
}
function ppCasitaBotonPerlas(tipo, m, texto) {
  const b = ppBoton('', 'pp-btn2 pp-pago pp-casa-compra', () => ppCasitaCompra(tipo, m));
  b.innerHTML = `${ppEsc(tr(texto))} · ${ppPerlasPrecioHtml(PP_CASITA_MUNDOS_R.PRECIOS[tipo], 26)}`;
  return b;
}
// un premio: su dibujo, su nombre y lo que toca (ponerlo, comprarlo o cómo se gana)
function ppCasitaPremio(titulo, dibujos, accion) {
  const caja = ppPfEl('div', 'pp-casa-premio', `<b>${ppEsc(tr(titulo))}</b><span>${dibujos}</span>`);
  caja.appendChild(accion);
  return caja;
}
const ppCasitaPista = (texto, datos) => ppPfEl('p', 'pp-casa-pista', ppEsc(tr(texto, datos)));
function ppCasitaBotonPon(texto, alPulsar) {
  return ppBoton(tr(texto), 'pp-btn2 pp-casa-pon', () => { play('ppPremio'); alPulsar(); ppVentanaCompaneros(); });
}
function ppCasitaDeMundo(t, m, tiene) {
  const nombre = tr(m.nombre), pon = estilo => () => PP_CASITA.pon(m.regalo, estilo);
  t.appendChild(ppCasitaPremio('Regalo', ppCasitaDibujo(m.regalo, 'm' + m.id),
    tiene.regalo ? ppCasitaBotonPon('PONER', pon('m' + m.id)) : ppCasitaPista('Gratis al superar {m}.', { m: nombre })));
  const oro = ppCasitaPremio('Versión dorada', ppCasitaDibujo(m.regalo, 'o' + m.id),
    tiene.oro ? ppCasitaBotonPon('PONER', pon('o' + m.id)) : ppCasitaBotonPerlas('oro', m, 'DORADO'));
  if (!tiene.oro) oro.appendChild(ppCasitaPista('O gratis con todas las estrellas de {m}.', { m: nombre }));
  t.appendChild(oro);
  const piezas = PP_CASITA_MUNDOS_R.PIEZAS_PACK(m).map(id => ppCasitaDibujo(id.slice(0, id.indexOf('-')), 'm' + m.id)).join('');
  t.appendChild(ppCasitaPremio('Pack de la habitación', piezas,
    tiene.pack ? ppCasitaBotonPon('PONER TODO', () => ppCasitaPonTodo(m)) : ppCasitaBotonPerlas('pack', m, 'PACK')));
}
// con veinte mundos la fila no cabe: al repintar se queda a la vista el elegido
function ppCasitaCentra(fila) {
  requestAnimationFrame(() => {   // un cuadro después, cuando la fila ya tiene medidas
    const b = fila.querySelector('.pp-on');
    if (b) fila.scrollLeft = b.offsetLeft - fila.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2;   // sin getBoundingClientRect: la ventana entra agrandándose
  });
}
function ppCasitaMundos(t) {
  const estado = PP_CASITA.mundos();
  t.appendChild(ppPfEl('h3', 'pp-casa-titulo', ppEsc(tr('Muebles de cada mundo'))));
  const fila = ppPfEl('div', 'pp-casa-mundos');
  for (const m of PP_CASITA_MUNDOS_R.MUNDOS) {
    const listo = estado.superados.includes(m.id);
    const b = ppPfEl('button', 'pp-casa-mundo' + (PP_CASITA_M.mundo === m.id ? ' pp-on' : '') + (listo ? ' pp-casa-hecho' : ''), ppEsc(tr(m.nombre)));
    b.type = 'button';
    b.onclick = () => { play('select'); PP_CASITA_M.mundo = m.id; ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
  ppCasitaCentra(fila);
  const m = PP_CASITA_MUNDOS_R.porId(PP_CASITA_M.mundo);
  ppCasitaDeMundo(t, m, PP_CASITA_MUNDOS_R.de(estado, m.id));
}
// en la victoria: si un mundo te ha dado un mueble que aún no has visto, un botón para ir a ponerlo
function ppCasitaVictoria(t) {
  const [id] = PP_CASITA.regalosNuevos();
  if (!id) return;
  PP_CASITA_M.mundo = id.slice(id.indexOf('-') + 2);
  t.appendChild(ppBoton(tr('VER TU MUEBLE NUEVO'), 'pp-btn2 pp-casa-pon', () => ppVentanaCompaneros('casita')));
}
