// Fans Of · paquete games/merge/paquetes/juego-2.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/merge/paquetes/juego-2.js.lineas.json
// Fans of Merge · PANTALLAS de la Aventura: la lista de niveles (con sus estrellas y los que faltan por abrir), la ficha de cada nivel
// antes de jugarlo (objetivo y turnos) y el final del nivel (estrellas, siguiente, reintentar). También el botón del Modo libre de la portada.
'use strict';
const mgEstrellasHtml = (n, de = 3) => `<span class="mg-estrellas">${Array.from({ length: de }, (_, i) => `<i class="${i < n ? 'si' : ''}"></i>`).join('')}</span>`;
function mgAbreNiveles() {
  const total = MG_NIVELES.reduce((a, N) => a + mgEstrellasDe(N.id), 0);
  const t = mgModal(`<h2>${tr('Aventura')}</h2><p class="mg-sub">${tr('{n} de {t} estrellas', { n: total, t: MG_NIVELES.length * 3 })}</p>
    <div class="mg-niveles">${MG_NIVELES.map(N => { const ab = mgAbierto(N.id), e = mgEstrellasDe(N.id);
      return `<button class="mg-nv ${ab ? '' : 'mg-cerrado'} ${ab && !e ? 'mg-toca' : ''}" type="button" data-id="${N.id}" ${ab ? '' : 'disabled'}><b>${N.id}</b>${mgEstrellasHtml(e)}</button>`; }).join('')}</div>
    <button class="mg-btn2 mg-azul" id="mg-nv-volver" type="button">${tr('PORTADA')}</button>`, 'mg-ancha');
  t.querySelectorAll('.mg-nv:not([disabled])').forEach(b => { b.onclick = () => { play('select'); mgAbreNivel(+b.dataset.id); }; });
  $('#mg-nv-volver').onclick = () => { play('select'); mgIrA('titulo'); };
  $('#mg-titulo').hidden = true; MG_PANT.actual = 'niveles';
}
function mgAbreNivel(id) {
  const N = mgNivel(id);
  const t = mgModal(`<h2>${tr('Nivel {n}', { n: id })}</h2>${N.intro ? `<p class="mg-sub">${mgH(tr(N.intro))}</p>` : ''}
    <div class="mg-objs">${N.obj.map(o => `<div class="mg-obj">${o.crear ? `<span data-mini="${o.crear}"></span>` : ''}<b>${mgH(mgObjTexto(o))}</b></div>`).join('')}</div>
    <p class="mg-turnos">${tr('En {n} turnos', { n: N.movs })}</p>
    <button class="mg-btn mg-enorme" id="mg-nv-jugar" type="button">${tr('JUGAR')}</button>
    <button class="mg-btn2 mg-azul" id="mg-nv-lista" type="button">${tr('NIVELES')}</button>`);
  t.querySelectorAll('[data-mini]').forEach(s => s.append(mgMiniatura(s.dataset.mini, 54)));
  $('#mg-nv-jugar').onclick = () => mgNuevaPartida(id);
  $('#mg-nv-lista').onclick = () => { play('select'); mgAbreNiveles(); };
  $('#mg-titulo').hidden = true; MG_PANT.actual = 'niveles';
}
function mgPantallaNivelFin(gana, estrellas) {
  MG_PANT.pausa = true;
  const N = MG_P.nivel, sig = mgNivel(N.id + 1), libreNuevo = gana && N.id === MG_LIBRE_DESDE;
  const motivo = MG_P.movs <= 0 ? tr('Se acabaron los turnos.') : tr('El tablero se ha llenado.');
  const t = mgModal(gana
    ? `<h2>${tr('¡Nivel superado!')}</h2>${mgEstrellasHtml(estrellas)}<p class="mg-sub">${tr('Puntos: {n}', { n: fmt(MG_P.pts) })}</p>
       ${libreNuevo ? `<p class="mg-premio">${tr('¡Modo libre desbloqueado!')}</p>` : ''}
       ${sig ? `<button class="mg-btn" id="mg-nf-sig" type="button">${tr('SIGUIENTE')}</button>` : `<p class="mg-premio">${tr('¡Has terminado la Aventura!')}</p>`}
       <button class="mg-btn2 mg-verde" id="mg-nf-otra" type="button">${tr('REPETIR')}</button>`
    : `<h2>${tr('¡Casi!')}</h2><p class="mg-sub">${motivo}</p>
       <div class="mg-objs">${N.obj.map(o => { const [a, b] = mgObjValor(o); return `<div class="mg-obj"><b>${mgH(mgObjTexto(o))}: ${o.puntos ? fmt(a) : a} / ${o.puntos ? fmt(b) : b}</b></div>`; }).join('')}</div>
       <button class="mg-btn" id="mg-nf-otra" type="button">${tr('REINTENTAR')}</button>`);
  t.insertAdjacentHTML('beforeend', `<button class="mg-btn2 mg-azul" id="mg-nf-lista" type="button">${tr('NIVELES')}</button>`);
  if (sig && gana) $('#mg-nf-sig').onclick = () => { play('select'); mgAbreNivel(sig.id); };
  $('#mg-nf-otra').onclick = () => { play('select'); mgAbreNivel(N.id); };
  $('#mg-nf-lista').onclick = () => { play('select'); MG_P.estado = 'nada'; mgAbreNiveles(); };
  if (gana) for (let i = 0; i < estrellas; i++) setTimeout(() => play('mgJunta', i + 2), 300 + i * 260);
}
// el botón del Modo libre de la portada: cerrado hasta pasar el nivel MG_LIBRE_DESDE
function mgBotonLibre() {
  const b = $('#mg-libre'); if (!b) return;
  const ab = mgLibreAbierto(); b.classList.toggle('mg-cerrado', !ab);
  b.onclick = () => { if (ab) { MG_PANT.nivelId = null; mgNuevaPartida(); } else { play('mgNoVale'); toast(tr('Pasa el nivel {n} de la Aventura para abrir el Modo libre.', { n: MG_LIBRE_DESDE })); } };
}

;
// Fans of Merge · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.1.12', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.1.11', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.1.10', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.1.9', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.1.8', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.1.7', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.1.6', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.1.5', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.1.4', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.1.3', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.1.2', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.1.1', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.1.0', real: ["<b>FANS OF MERGE</b>, demo nueva: planta brotes en la pradera de CrazyBunny y junta tres iguales para subir de zanahoria a huerto, casita, madriguera, torre, palacio y <b>palacio flotante</b>.", "<b>AVENTURA</b> de 15 niveles con tutorial guiado, turnos y hasta 3 estrellas; al pasar el nivel 3 se abre el <b>MODO LIBRE</b>, a por el récord.", "Zorros que andan y cuervos que saltan, semilla mágica, topo, cofres, <b>reserva</b>, <b>cartas de habilidad</b>, el <b>Rayo zanahoria</b>, rachas, cadenas y eventos de lluvia, tormenta, siesta y regalo."], joke: ["Microblizz ha intentado patentar «juntar tres cosas iguales». La oficina de patentes le ha contestado con tres cartas iguales: las tres decían que no."] },
];

;
// Fans of Merge · PRINCIPAL: el lienzo y su tamaño, los toques (con el dedo: un toque enseña qué pasará y otro planta;
// con el ratón: se ve al pasar por encima y se planta con un clic), el bucle de cada fotograma y el arranque.
'use strict';
const MG_CV = document.getElementById('cv'), MG_CTX = MG_CV.getContext('2d');
const MG_ESCENARIO = document.getElementById('stage'), MG_UI = document.getElementById('mg-ui');

function mgAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600, pad = estrecho ? 0 : 24;
  const LH = estrecho ? clamp(Math.round((540 * bh) / Math.max(1, bw)), 960, 1170) : 960;
  let w = bw - pad * 2, h = (w * LH) / 540;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * 540) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / 540);
  MG_ESCENARIO.style.width = w + 'px'; MG_ESCENARIO.style.height = h + 'px';
  MG_V.H = LH; MG_V.sc = w / 540; MG_V.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  MG_CV.width = Math.round(w * MG_V.dpr); MG_CV.height = Math.round(h * MG_V.dpr);
  MG_UI.style.height = LH + 'px'; MG_UI.style.transform = `scale(${w / 540})`;
  MG_CACHE.clear();
  mgMide();
}
/* ---------- los toques ---------- */
function mgLogico(e) { const r = MG_CV.getBoundingClientRect(); return [(e.clientX - r.left) / MG_V.sc, (e.clientY - r.top) / MG_V.sc]; }
function mgBotonPulsado(id) {
  const P = MG_P;
  if (id === 'pausa') { play('select'); mgAbrePausa(); return; }
  if (P.estado !== 'jugando') return;
  if (id.startsWith('reserva')) { mgReserva(+id.slice(7)); return; }
  if (id === 'rayo') {
    if (P.cargas > 0) { P.modo = P.modo === 'rayo' ? null : 'rayo'; P.sel = null; play('select'); }
    else { play('mgNoVale'); mgFxAviso(tr('Haz {n} fusiones más para cargar el rayo', { n: MG_CFG.cargaHabilidad - P.carga })); }
    return;
  }
  if (id === 'tirachinas' && P.tirachinas > 0) { P.modo = P.modo === 'tirachinas' ? null : 'tirachinas'; P.sel = null; play('select'); }
}
function mgToque(lx, ly, raton) {
  if (MG_PANT.actual !== 'partida' || MG_PANT.pausa) return;
  const b = mgBotonEn(lx, ly); if (b) { mgBotonPulsado(b.id); return; }
  const P = MG_P; if (P.estado !== 'jugando') return;
  const cas = mgCasillaEn(lx, ly); if (!cas) { P.sel = null; P.modo = null; return; }
  const [x, y] = cas;
  if (P.modo) { mgUsaModo(x, y); return; }
  const c = P.B[y][x];
  if (c && c.t === 'cofre' && mgTipoDe(P.actual) !== 'topo') { mgAbreCofre(x, y); return; }
  if (!mgPuedePoner(x, y)) { play('mgNoVale'); P.sel = null; return; }
  if (raton) { mgPon(x, y); return; }
  P.sel = [x, y]; MG_ARRASTRA.activo = true;   // con el dedo: se ve dónde cae mientras lo tienes apoyado y se planta al soltar
}
const MG_ARRASTRA = { activo: false };
function mgArrastra(lx, ly) {
  if (!MG_ARRASTRA.activo || MG_P.estado !== 'jugando') return;
  const cas = mgCasillaEn(lx, ly);
  MG_P.sel = cas && mgPuedePoner(cas[0], cas[1]) ? cas : null;
}
function mgSuelta() {
  if (!MG_ARRASTRA.activo) return; MG_ARRASTRA.activo = false;
  const P = MG_P; if (P.estado !== 'jugando' || MG_PANT.pausa || !P.sel) { P.sel = null; return; }
  const [x, y] = P.sel; P.sel = null; mgPon(x, y);
}
function mgPasa(lx, ly) {   // con el ratón: la previsión sigue al puntero
  if (MG_PANT.actual !== 'partida' || MG_PANT.pausa || MG_P.estado !== 'jugando' || MG_P.modo) return;
  const cas = mgCasillaEn(lx, ly);
  MG_P.sel = cas && mgPuedePoner(cas[0], cas[1]) ? cas : null;
}
MG_CV.addEventListener('pointerdown', e => { e.preventDefault(); try { MG_CV.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ } mgToque(...mgLogico(e), e.pointerType === 'mouse'); });
MG_CV.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mgPasa(...mgLogico(e)); else mgArrastra(...mgLogico(e)); });
MG_CV.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mgSuelta(); });
MG_CV.addEventListener('pointercancel', () => { MG_ARRASTRA.activo = false; MG_P.sel = null; });
MG_CV.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && MG_P.estado === 'jugando') MG_P.sel = null; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && MG_PANT.actual === 'partida') { if (MG_PANT.pausa) { mgCierraModal(); MG_PANT.pausa = false; } else mgAbrePausa(); }
});
/* ---------- el bucle ---------- */
let MG_ULT = 0;
function mgFotograma(ahora) {
  requestAnimationFrame(mgFotograma);
  const dt = Math.min(0.05, (ahora - MG_ULT) / 1000 || 0.016); MG_ULT = ahora;
  const t = ahora / 1000, c = MG_CTX;
  mgMusicaBucle();
  c.setTransform(MG_V.sc * MG_V.dpr, 0, 0, MG_V.sc * MG_V.dpr, 0, 0);
  if (MG_PANT.actual === 'partida' && MG_P.estado !== 'nada') { if (!MG_PANT.pausa) mgFxAvanza(dt); mgPintaPartida(c, t, MG_PANT.pausa ? 0 : dt); }
  else mgPintaPortada(c, t, dt);
}
function mgArranque() {
  mgAjusta();
  window.addEventListener('resize', mgAjusta);
  $('#mg-jugar').onclick = () => { play('select'); if (mgEstrellasDe(1)) mgAbreNiveles(); else mgAbreNivel(1); };   // la primera vez, directo al nivel 1
  $('#mg-col').onclick = () => { play('select'); mgColeccion(); };
  $('#mg-opc').onclick = () => { play('select'); mgAbreOpciones(false); };
  mgIrA('titulo');
  const carga = $('#carga'); if (carga) carga.remove();
  requestAnimationFrame(mgFotograma);
}
mgArranque();
