// Fans of Pop · PANTALLA DE REGIONES: el selector de mundos (tarea #152, nodo A8; opción A del boceto aprobado por Pepins, 02-12-2026).
// Una ventana con la fila de pestañas de las 10 regiones (y la 101 «Próximamente»), deslizable, y debajo los 10 mundos de la región
// que miras: tocar uno abierto te lleva a su camino; uno cerrado o de una región sin datos se explica. Se abre desde el botón de
// cuadrícula del camino (js/comun/camino/mapa.js) para todos desde el 05-12-2026 (tarea 624).
// Las reglas (qué pestaña, qué mundo está abierto) son de js/comun/mundos/regiones/selector.js; aquí solo se pinta y se pregunta.
'use strict';
const PP_REG = { vista: 1, aviso: '' };
// las estrellas ganadas en un mundo: la suma de las de sus niveles en los tres modos (como el contador del camino, PP_P.estrellas)
function ppRegEstrellasMundo(m) {
  const ini = ppInicioMundo(m);
  let s = 0;
  for (const dif of [0, 1, 2]) { const est = ppEstDe(dif); for (let k = 0; k < PP_MUNDOS[m].niveles; k++) s += est[ini + k] || 0; }
  return s;
}
// la burbuja de Pop de un mundo, con su estilo si lo tiene (macaron, helado…) y de su color: `estado` 'arriba' (la de las casillas) o 'abajo' (explotada). Ruta completa por la variable CSS
// La ruta de un dibujo de img-liso/ para una variable CSS: completa y con su huella (ppRuta, ADR 276); el navegador lo baja solo si aún no está
const ppRegUrl = k => `url(${new URL(ppDibujoRuta(k), document.baseURI).href})`;
const ppRegBurbuja = (estilo, color, estado) => ppRegUrl(ppSpriteDeEstilo(estilo, color, estado));
const ppRegColor = i => PP_COLORES[i % PP_COLORES.length];
function ppRegPestanas(t) {
  const fila = ppPfEl('div', 'pp-reg-tabs');
  for (const p of PP_SELECTOR.pestanas(PP_REGIONES, PP_REG.vista)) {
    const b = ppPfEl('button', 'pp-reg-tab' + (p.vista ? ' pp-on' : '') + (p.estado === 'abierta' ? '' : ' pp-cerrada'), String(p.id)); b.type = 'button';
    b.style.setProperty('--burb', ppRegBurbuja(null, ppRegColor(p.id - 1), 'arriba'));   // la elegida lleva su brillo (css/regiones.css)
    b.setAttribute('aria-label', p.nombre ? tr('Región {n} · {nombre}', { n: p.id, nombre: tr(p.nombre) }) : tr('Próximamente'));
    b.onclick = () => { play('select'); PP_REG.vista = p.id; PP_REG.aviso = ''; ppVentanaRegiones(true); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
// el título de la región que se mira y su truco
function ppRegCabeza(t) {
  if (PP_REG.vista === PP_SELECTOR.PESTANA_PROXIMA) { t.appendChild(ppPfEl('h3', 'pp-reg-nombre', tr('Mundo {n}', { n: 101 }))); return; }
  const r = PP_REGIONES[PP_REG.vista - 1], truco = r.truco && PP_TRUCOS[r.truco];
  t.insertAdjacentHTML('beforeend', `<h3 class="pp-reg-nombre">${ppEsc(tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }))}</h3>
    <p class="pp-sub">${ppEsc(truco ? tr('Truco de la región: {truco}', { truco: tr(truco.nombre) }) : tr('Los mundos de siempre'))}</p>`);
}
// la burbuja del número: el pop propio del mundo (tarea 954; la biblioteca de pops, de momento solo en pruebas). Sin él, la de su estilo y color,
// el jefe en amarillo como en el camino. Siempre sin explotar: la explotada es oscura y pesa en una casilla
function ppRegBurbujaDeMundo(x) {
  const pop = PP_POPS_JUEGO.activo() && PP_POPS_JUEGO.popDelMundo(x.m);
  return pop ? ppRegUrl(PP_POPS_R.sprite(pop, 'arriba')) : ppRegBurbuja(ppEstiloDe(x.m), x.jefazo ? 'amarillo' : ppRegColor(x.m), 'arriba');
}
// el marco de victoria del mundo alrededor de su tarjeta (tarea 954): el mismo dibujo y montaje que la victoria (js/comun/victoria/victoria-marco.js),
// al doble de medida y encogido por el CSS para que las esquinas salgan a la mitad. Si la imagen no llega, la tarjeta se queda con su borde de siempre
function ppRegMarco(b, fondo) {
  if (!PP_VIC_MARCOS[fondo]) return;
  const src = ppDibujoRuta(fondo.replace(/^fondo-/, 'vm-')), im = new Image();
  im.onload = () => {
    if (!b.isConnected) return;
    const lienzo = ppPfEl('canvas', 'pp-reg-marco');
    b.appendChild(lienzo); b.classList.add('pp-con-marco');
    ppVicMarcoDibuja(lienzo, im, ppVicMarcoNombre(src), (b.clientWidth + 20) * 2, (b.clientHeight + 20) * 2, 1);
  };
  im.src = src;
}
function ppRegMundo(x) {
  const abierto = x.estado === 'jugable';
  const b = ppPfEl('button', 'pp-reg-mundo' + (x.jefazo ? ' pp-jefazo' : '') + (x.aqui ? ' pp-aqui' : '') + (abierto ? '' : ' pp-cerrado'));
  b.type = 'button';
  const fondo = x.estado === 'proximamente' ? null : PP_MUNDOS[x.m].fondo;   // el dibujo de fondo del propio mundo (img-liso/, el mismo del camino); con la ruta completa, porque en una variable CSS un url() relativo se lee desde css/, no desde la página
  if (fondo) { b.classList.add('pp-con-fondo'); b.style.setProperty('--fondo', ppRegUrl(fondo)); ppRegMarco(b, fondo); }
  const nombre = x.nombre ? ppEsc(tr(x.nombre)) : '';
  const pie = abierto ? `${ppIcono('i-estrella', 20)}<span>${x.estrellas}</span>` : `<span>${ppEsc(tr(x.estado === 'cerrado' ? 'Cerrado' : 'Próximamente'))}</span>`;
  b.style.setProperty('--burb', ppRegBurbujaDeMundo(x));
  b.innerHTML = `<b class="pp-reg-burb">${x.n}</b><span class="pp-reg-nom">${nombre}</span><span class="pp-reg-pie">${pie}</span>`;
  b.onclick = () => {
    if (!abierto) { play('select'); const aMedias = !!PP_REGIONES[PP_REG.vista - 1].mundos.length;
      PP_REG.aviso = x.estado === 'cerrado' ? tr('Aún no has llegado a este mundo.') : tr(aMedias ? 'Este mundo llega en una próxima actualización.' : 'Esta región llega en una próxima actualización.'); ppVentanaRegiones(true); return; }
    play('select'); ppCierra();
    PP_CARGA.cuando(PP_CARGA.deMundo(x.m), () => ppMapaVer(x.m, false));   // con los dibujos de ese mundo (js/comun/partida/carga-dibujos.js)
  };
  return b;
}
function ppRegMundos(t) {
  if (PP_REG.vista === PP_SELECTOR.PESTANA_PROXIMA) { t.appendChild(ppPfEl('div', 'pp-reg-pronto', `<h3>${ppEsc(tr('Próximamente'))}</h3><p>${ppEsc(tr('Más mundos, más reglas. ¡A por las estrellas!'))}</p>`)); return; }
  const r = PP_REGIONES[PP_REG.vista - 1];
  if (!r.mundos.length) { t.appendChild(ppPfEl('div', 'pp-reg-pronto', `<h3>${ppEsc(tr('Próximamente'))}</h3><p>${ppEsc(tr('{nombre} llega en una próxima actualización.', { nombre: tr(r.nombre) }))}</p>`)); return; }
  const rejilla = ppPfEl('div', 'pp-reg-mundos');
  for (const x of PP_SELECTOR.mundos(PP_REGIONES, PP_REG.vista, ppMundoActual(), ppRegEstrellasMundo)) rejilla.appendChild(ppRegMundo(x));
  t.appendChild(rejilla);
}
// los grupos de carga de los fondos que enseña la región que se mira (sus mundos con datos; la 101, ninguno)
function ppRegFondos() {
  const xs = PP_SELECTOR.mundos(PP_REGIONES, PP_REG.vista, ppMundoActual(), () => 0);
  return PP_CARGA.deFondos(xs.filter(x => x.estado !== 'proximamente').map(x => PP_MUNDOS[x.m].fondo));
}
// abre la ventana; `sigue` = redibujar la que ya está (al cambiar de pestaña), si no, empieza en la región de tu mundo.
// Antes, los fondos de sus mundos: si aún bajan en la segunda tanda, el aviso corto y se abre al llegar (nunca una tarjeta vacía; tarea 687)
function ppVentanaRegiones(sigue) {
  if (!sigue) { PP_REG.vista = PP_SELECTOR.regionInicial(PP_REGIONES, ppMundoActual()); PP_REG.aviso = ''; }
  if (PP_CARGA.espera(ppRegFondos(), () => ppVentanaRegiones(true))) return;
  const t = ppAbre(`<h2>${tr('Mundos')}</h2>`, true);
  t.classList.add('pp-regiones');
  ppRegPestanas(t); ppRegCabeza(t);
  if (PP_REG.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_REG.aviso)));
  ppRegMundos(t);
  if (PP_RETOS_DATOS.PREMIOS[PP_REG.vista] && PP_REGIONES[PP_REG.vista - 1].mundos.length) t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(PP_REG.vista)));   // el pasaporte de la región (js/comun/retos/retos-vista.js)
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });   // la franja con su toldo, como la Tienda y la Feria (js/comun/pantallas/cabecera-temas.js)
  const on = t.querySelector('.pp-reg-tab.pp-on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });   // la pestaña a la vista, aunque sea la 8
}
