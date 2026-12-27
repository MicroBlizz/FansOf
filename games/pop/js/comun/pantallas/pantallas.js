// Fans of Pop · PANTALLAS: qué se ve ahora (portada, camino o nivel), las ventanas en HTML (amigo rescatado, nivel superado,
// descanso, sin corazones, final, cómo se juega) y el TUTORIAL DE LOLA: su bocadillo abajo, que explica los primeros niveles
// paso a paso (Daniel, 30-10-2026: «no tengo ni idea de jugar»). El lienzo pinta detrás; todo esto va en la capa #pp-ui.
'use strict';
const PP_PANT = { actual: 'titulo', pausa: false };
const $pp = s => document.querySelector(s);
// repinta lo que depende del dinero y de las ayudas (la barra de ayudas, el lateral del camino y la portada), tras un cambio que no pasa por una partida
function ppRefrescaTodo() { ppBarraAyudas(); ppPintaLateral(); if (PP_PANT.actual === 'titulo') ppIrA('titulo'); }
function ppIrA(p) {
  const antes = PP_PANT.actual;
  fire('pp-ir-a', p);   // antes de cambiar: un modo abierto se cierra si te vas a otra pantalla (la raid, js/modos/raid/adaptadores/puerto.js)
  PP_PANT.actual = p; PP_PANT.pausa = false;   // cambiar de pantalla acaba con la pausa (reporte 28: si no, el nivel se quedaba congelado)
  fire('pp-cambia-pantalla', p);   // antes de colocar nada: la forma del lienzo (apaisada o de pie) sigue a la pantalla (js/comun/dibujo/apaisado.js, tarea 939)
  if (p !== 'sala' && p !== 'duelo') ppCortCancela();   // salir del nivel durante la cortinilla de un jefe la apaga
  if (p === 'titulo') ppMusica('menu'); else ppMusicaRuta();
  $pp('#pp-titulo').hidden = p !== 'titulo';
  if (p !== 'sala' && p !== 'duelo' && p !== 'memoria' && p !== 'relax' && p !== 'diario' && p !== 'pareja') ppLolaCierra();
  if (p !== 'crea') { $pp('#pp-crea').hidden = true; $pp('#pp-crea-huecos').hidden = true; }
  if (p !== 'duelo' && p !== 'sala') $pp('#pp-listo').hidden = true;
  if (p !== 'mapa') $pp('#pp-presenta').hidden = true;   // la presentación de un mundo es solo del camino (js/comun/mundos/mundo-presenta-juego.js)
  $pp('#pp-pausa').hidden = p === 'titulo' || p === 'mapa' || p === 'raid' || p === 'relax' || p === 'diario' || p === 'crea' || p === 'pareja';   // Relax y el tablero del día traen su X   // en el camino sobra: abajo ya están INICIO y TIENDA (tarea #272)
  $pp('#pp-pausa').classList.toggle('pp-pausa-baja', ppBarraPausaBaja(p));   // en un nivel, bajo la barra (tarea #373, js/comun/pantallas/barra-recursos.js)
  ppBarraAyudas(); fire('pp-pantalla', p); ppPintaLateral(); ppPintaCamino();   // la barra de ayudas en los niveles (y los botones de cada modo, como la pista de Memoria); en el camino, los botones de los lados y la barra de abajo (js/comun/camino/camino-barra.js)
  if (p === 'mapa') { PP_FICHA.alCamino(); setTimeout(ppAlLlegarAlCamino, 400); }   // el camino vuelve a tu nivel (js/comun/mundos/ficha-nivel.js, tarea 447); luego, regalo diario, pack de bienvenida…
  if (p !== 'titulo') PP_POPS_JUEGO.presta(null);   // fuera de la portada, suena el pop puesto
  if (p === 'titulo') {
    if (antes !== 'titulo' || !PP_PORTADA_AZAR.flota()) PP_PORTADA_AZAR.abre();   // otras cositas cada vez que se abre (tarea 850)
    const hay = ppHayCamino();
    // el lema va bajo el logo (js/comun/dibujo/pintar.js); la cajita solo dice por dónde vas, si ya has jugado (tarea 689)
    const rec = $pp('#pp-record');
    rec.textContent = hay ? tr('Vas por el nivel {n}', { n: ppNivelPortada() }) : SAVE.estrellas ? tr('Récord: {n} estrellas', { n: SAVE.estrellas }) : '';
    rec.hidden = !rec.textContent;
    $pp('#pp-seguir').hidden = !hay;
    $pp('#pp-jugar').hidden = hay;   // con partida empezada solo sale SEGUIR; EMPEZAR DE NUEVO está en Opciones (Daniel, 02-11-2026)
    $pp('#pp-jugar').textContent = tr('JUGAR');
    ppBarraRotulos();   // la barra de iconos y la fila de Memoria y Ranking (js/comun/pantallas/portada-barra.js, tarea #143)
    ppPerfilBoton();   // PERFIL (js/comun/coleccion/pantalla-perfil.js)
    ppPrimerosPortada();   // #140
    ppCompanerosBoton();   // COMPAÑEROS (js/comun/coleccion/pantalla-album.js)
    ppAmigosBoton();   // AMIGOS (js/comun/amigos/pantalla-amigos.js)
    ppRedesPortada();   // ¡VISÍTANOS! (js/comun/redes/redes-juego.js, tarea 953)
  }
}
// abre una ventana en la caja de siempre (#pp-tarjeta). Tarea 848 (ADR 422): si es otra ventana (PP_VENTANA, js/comun/pantallas/ventana-regla.js),
// empieza arriba del todo y, si sustituye a una abierta, repite su entrada para que el móvil la pinte entera. Repintar la misma ventana no
// la mueve ni la hace botar. Se mira al acabar quien la abre (queueMicrotask, antes de pintar): su título y sus clases se ponen después de ppAbre.
function ppAbre(html, ancha = false) {
  const m = $pp('#pp-modal'), t = $pp('#pp-tarjeta'), abierta = !m.hidden, antes = ppVentanaFirma(t);
  t.className = 'pp-tarjeta' + (ancha ? ' pp-ancha' : ''); t.innerHTML = html; m.hidden = false;
  queueMicrotask(() => {
    const ahora = ppVentanaFirma(t);
    if (PP_VENTANA.arriba(abierta, antes, ahora)) t.scrollTop = 0;
    if (PP_VENTANA.rehace(abierta, antes, ahora)) ppVentanaEntra(t);
  });
  return t;
}
// cómo se reconoce una ventana: sus clases y su título (el del texto o el de la franja de arriba, ppBotonVolver)
function ppVentanaFirma(t) { const h = t.querySelector(':scope > .pp-cab h2, :scope > h2'); return PP_VENTANA.firma(t.className, h ? h.textContent : ''); }
// la entrada de la ventana otra vez: se quita la animación, se mide (el navegador lo apunta) y se devuelve la de su CSS
function ppVentanaEntra(t) { t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
// la pausa dura lo que su ventana: se cierre por donde se cierre, el juego sigue (reporte 28, Daniel 19-11-2026)
// al volver tras cerrar el juego a medias: el corazón se pierde igual (si no, recargar sería un reintento gratis), pero se dice (tarea #185)
function ppVentanaSalioAMedias() {
  const t = ppAbre(`<h2>${tr('¡Saliste a medias!')}</h2><p class="pp-sub">${tr('Saliste a mitad de nivel: pierdes un corazón.')}</p>`);
  t.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn', ppCierra));
}
function ppCierra() { $pp('#pp-modal').hidden = true; PP_PANT.pausa = false; }
function ppBoton(texto, clase, f) { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.textContent = texto; b.onclick = () => { play('select'); f(); }; return b; }
const ppAlCamino = () => { ppCierra(); ppIrA('mapa'); };
// cerrar o volver, igual en todas las pantallas (tarea 386; antes la flecha de la 346, que flotaba y pisaba títulos, pestañas y
// listas): una franja fija arriba de la ventana `t`, con su fondo, el título en el centro (el <h2> de la ventana, o `op.titulo`) y una
// burbuja con una X a la derecha, que se hunde y hace pop al pulsarla. Lo demás empieza debajo y, al bajar, se esconde bajo la franja
// (css/pop.css, .pp-cab). En una ventana que viene de otra, `f` vuelve un paso atrás. Las preguntas de sí o no (NO, VOLVER) siguen
// con sus botones: son una respuesta.
// `op`: { titulo, izquierda (algo para la izquierda de la franja en vez del dibujo del tema: en Amigos, tus corazones),
//         tema: el de lo que enseña la ventana (PP_CABECERA.temas, js/comun/pantallas/cabecera-temas.js; su dibujo, en css/cabeceras.css) }
function ppBotonVolver(t, f, op = {}) {
  const clases = PP_CABECERA.clases(op.tema);
  const cab = document.createElement('div'); cab.className = clases.cab;
  let h = t.querySelector(':scope > h2');
  if (!h) h = document.createElement('h2');
  if (!h.textContent) h.textContent = op.titulo || '';
  const b = document.createElement('button'); b.type = 'button';
  b.className = clases.cerrar;
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 13 35 35M35 13 13 35"/></svg>';
  b.setAttribute('aria-label', tr('VOLVER'));
  b.onclick = () => { play('ppPop', 0); f(); };   // suena como una burbuja del tablero
  let izq = op.izquierda;
  if (izq) izq.classList.add('pp-cab-izq');
  else { izq = document.createElement('span'); izq.className = 'pp-cab-cara'; }
  cab.append(izq, h, b);
  t.classList.add('pp-con-cab');
  t.prepend(cab);
  return b;
}
// un botón turquesa que despliega y pliega una caja con lo menos usado (tarea #246). Se mete en la caja y luego se ponen los dos
function ppPlegado(texto) {
  const caja = document.createElement('div'); caja.className = 'pp-plegado'; caja.hidden = true;
  const boton = ppBoton(texto, 'pp-btn2 pp-sec pp-mas', () => { caja.hidden = !caja.hidden; boton.classList.toggle('pp-abierto', !caja.hidden); });
  return { boton, caja };
}
// las estrellas del nivel en HTML (dibujo de Yoshi si está; si no, una estrella recortada con CSS)
function ppEstrellasHtml(n, total = 3) {
  let h = '<div class="pp-estrellas">';
  for (let k = 0; k < total; k++) h += `<span class="pp-est${k < n ? ' pp-on' : ''}" style="animation-delay:${0.15 + k * 0.18}s">${PP_IMG['i-estrella'] ? `<img src="${ppDibujoRuta('i-estrella')}" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>` : ''}</span>`;
  return h + '</div>';
}
// un icono de Yoshi en HTML (moneda, cofre…); si aún no está, una bolita de color
function ppIcono(k, px, col = '#ffd64a') {
  return PP_IMG[k] ? `<img class="pp-ico" data-i="${k}" src="${ppDibujoRuta(k)}" alt="" style="width:${px}px;height:${px}px${PP_LISO ? ';image-rendering:auto' : ''}">`
    : `<span class="pp-ico" data-i="${k}" style="width:${px}px;height:${px}px;background:${col}"></span>`;
}
const ppMonedasHtml = (n, px = 30) => `<span class="pp-precio">${ppIcono('i-moneda', px)}${n}</span>`;
// lo ganado en el nivel: monedas y, si toca, un cofre
function ppPremioHtml(p) {
  if (!p || !(p.monedas || p.cofre)) return '';
  let h = p.monedas ? `<p class="pp-premio">+${ppMonedasHtml(p.monedas)}</p>` : '';
  if (p.cofre) h += `<div class="pp-cofre">${ppIcono('i-cofre', 92, '#ff9ccf')}<p class="pp-sub"><b>${tr('¡Cofre!')}</b> +${ppMonedasHtml(p.cofre)}${p.perlas ? ' +' + ppPerlasHtml(p.perlas) : ''}</p></div>`;
  return h;
}
// un botón con precio en monedas: si no llegan, apagado y con lo que falta
function ppBotonPrecio(texto, precio, clase, f) {
  const b = ppBoton('', clase, () => { if (SAVE.monedas >= precio) f(); });
  b.innerHTML = `${texto} · ${ppMonedasHtml(precio, 28)}`;
  if (SAVE.monedas < precio) { b.disabled = true; b.title = tr('Te faltan {n} monedas', { n: precio - SAVE.monedas }); }
  return b;
}
// la tarjeta de un amigo (dibujo + nombre + lo que hace)
function ppFichaSlime(id, nuevo = false) {
  const d = ppSlimeDe(id), el = document.createElement('div'); el.className = 'pp-slime' + (nuevo ? ' pp-nuevo' : '');
  el.appendChild(ppMiniatura('sl-' + id, 84));
  el.insertAdjacentHTML('beforeend', `<b>${tr(d.nombre)}</b><i>${tr(d.pasiva)}</i><span>${tr(d.texto)}</span>`);
  return el;
}
/* ---------- rescate: elige qué amigo se une ---------- */
function ppVentanaRescate(presos) {
  const t = ppAbreVictoria(`<p class="pp-sub">${presos.length > 1 ? tr('Has rescatado a estos amigos. Elige quién viene contigo:') : tr('¡Has rescatado a un amigo! ¿Viene contigo?')}</p>`, true, undefined, { vuelta: () => ppVentanaRescate(presos) });   // js/comun/victoria/pantalla-victoria.js
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const id of presos) { const f = ppFichaSlime(id, true); f.onclick = () => { play('select'); ppEligeRescate(id); }; fila.appendChild(f); }
  t.appendChild(fila);
  if (presos.length === 1) t.appendChild(ppBoton(tr('¡QUE VENGA!'), 'pp-btn', () => ppEligeRescate(presos[0])));
  else t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Toca una ficha para elegir.')}</p>`);
  t.appendChild(ppBoton(tr('Seguir sin nadie'), 'pp-btn2 pp-volver', ppAlCamino));
}
function ppEligeRescate(id) {
  if (PP_P.equipo.length < ppHuecos()) { ppRecluta(id); ppVentanaBienvenida(id); return; }
  // el equipo está lleno: hay que dejar a uno… o comprar un hueco más con monedas (Daniel, 30-10-2026)
  const precio = ppPrecioHueco();
  const t = ppAbre(`<h2>${tr('Equipo lleno')}</h2><p class="pp-sub">${tr('¿Quién se queda descansando para que venga {n}?', { n: tr(ppSlimeDe(id).nombre) })}</p>`, true);
  ppTutorial('equipoLleno');
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const k of PP_P.equipo) { const f = ppFichaSlime(k); f.onclick = () => { play('select'); ppRecluta(id, k); ppVentanaBienvenida(id); }; fila.appendChild(f); }
  t.appendChild(fila);
  if (precio !== null) {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('O hazle sitio: un hueco más en el equipo, para siempre.')} ${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
    t.appendChild(ppBotonPrecio(tr('HUECO MÁS'), precio, 'pp-btn', () => { if (ppCompraHueco()) { play('ppPremio'); ppRecluta(id); ppVentanaBienvenida(id); } }));
    t.appendChild(ppBotonPerlas(tr('HUECO MÁS'), PP_CFG.perlas.hueco[SAVE.huecos || 0], 'pp-btn2 pp-pago', () => { SAVE.huecos = (SAVE.huecos || 0) + 1; ppGuarda(); play('ppPremio'); ppRecluta(id); ppVentanaBienvenida(id); }, () => ppEligeRescate(id), 'hueco'));
  }
  t.appendChild(ppBoton(tr('Mejor no'), 'pp-btn2 pp-volver', ppAlCamino));
}
function ppVentanaBienvenida(id) {
  const d = ppSlimeDe(id);
  const t = ppAbre(`<h2>${tr('¡{n} viene contigo!', { n: tr(d.nombre) })}</h2>`);
  t.appendChild(ppFichaSlime(id, true));
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', ppAlCamino));
}
function ppVentanaSalaHecha() {
  const t = ppAbreVictoria('', false, undefined, { vuelta: ppVentanaSalaHecha, otraVez: true });   // «a por 3 estrellas», dentro del panel   // estrellas, nota, datos del nivel y monedas (js/comun/victoria/pantalla-victoria.js)
  t.appendChild(ppBoton(tr('¡SIGUIENTE!'), 'pp-btn', PP_P.T.d.evento ? ppEventoSiguiente : ppPrimerosSiguiente));   // #140; un nivel del Mundo de Nieve sigue por su camino (js/comun/evento/evento-entrega.js)
}
// sin toques: se ha perdido un corazón (partida.js) y se repite el nivel o se vuelve al camino
function ppVentanaSinToques() {
  const t = ppAbreDerrota(PP_INFINITAS.frase());   // ¡Casi! y cuánto faltaba (js/comun/victoria/pantalla-victoria.js); con infinitos, «no pierdes ninguno» (js/comun/mundos/infinitas.js, tarea 410)
  PP_CONSEJO_VISTA.pon(t);   // Lola aconseja el compañero que mejor va con ese nivel (js/comun/coleccion/consejo-lola.js, tarea 547)
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
}
// el avance por dificultad (tarea 809): el jefe que abre un mundo nuevo (`abre`, de ppAvanceGana) lo anuncia en cualquier dificultad; ¡VAMOS! lleva a él
// `abre` null: no abre nada; si el siguiente ya estaba abierto (lo abrió otra dificultad), «ya te esperaba» y ¡VAMOS! lleva a él (tarea 902);
// en el último mundo, «Pronto llegan más». Qué caso es lo dice PP_MUNDO_ABRE_R (js/comun/pantallas/mundo-abre-regla.js)
function ppVentanaMundoAbre(abre, dif) {
  const a = PP_MUNDO_ABRE_R.aviso(abre, PP_P.T.d.mundo, PP_MUNDOS.length), dice = a.m === null ? {} : { n: a.m + 1, nombre: tr(PP_MUNDOS[a.m].nombre) };
  const txt = a.k === 'abre' ? tr('Se abre el mundo {n}: {nombre}.', dice) : a.k === 'espera' ? tr('El mundo {n}, {nombre}, ya te esperaba.', dice) : tr('¡Pronto llegan más mundos!');
  const t = ppAbreVictoria(`<p class="pp-sub">${txt}</p>${ppHistoriaFinal(dif)}`, false, tr('¡Mundo superado!'), { vuelta: () => ppVentanaMundoAbre(abre, dif) });
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { if (a.m !== null) ppMapaVer(a.m, 0); ppAlCamino(); }));
}
// sin corazones: el reloj del siguiente, o llenarlos con monedas o perlas, o un anuncio (js/comun/tienda/tienda.js)
// `vuelta`: adónde se va al llenarlos o al salir (el camino; en el duelo por un compañero escondido, su ventana de reintentar)
function ppVentanaSinCorazones(vuelta = null) {
  const sal = () => { clearInterval(tic); (vuelta || ppAlCamino)(); };
  const t = ppAbre(`<h2>${tr('¡Uy! Sin corazones')}</h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div><p class="pp-sub" id="pp-reloj"></p><p class="pp-sub">${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 26)}</p>`);
  ppTutorial('sinCorazones');
  const reloj = () => { const el = $pp('#pp-reloj'); if (!el) { clearInterval(tic); return; }
    el.textContent = ppHayCorazon() ? tr('¡Ya puedes jugar!') : tr('El siguiente corazón llega en {t}', { t: ppReloj(ppFaltaVida()) }); };
  const tic = setInterval(reloj, 1000); reloj();
  // tarea #246 y 368: el rosa de monedas, el anuncio, el dorado de perlas y lo demás plegado en «Más opciones»
  const mas = ppPlegado(tr('Más opciones'));
  ppBotonesSinCorazones(t, () => { play('ppPremio'); sal(); }, () => { clearInterval(tic); ppVentanaSinCorazones(vuelta); });
  ppBotonInfinitas(mas.caja, sal);   // corazones infinitos por tiempo (js/comun/tienda/ofertas.js)
  ppBotonPedirCorazones(mas.caja);   // js/comun/amigos/pantalla-corazones.js
  t.append(mas.boton, mas.caja);
  t.appendChild(ppBoton(vuelta ? tr('Volver') : tr('Al camino'), 'pp-btn2 pp-volver', sal));
}
function ppVentanaFin() {
  const P = PP_P;
  const t = ppAbre(`<h2>${tr('¡VICTORIA!')}</h2><p class="pp-sub">${tr('¡Plop! Has ganado todos los mundos. ¡Pronto habrá más!')}</p><p class="pp-sub"><b>${tr('Estrellas: {n}', { n: P.estrellas })}</b>${P.estrellas >= (SAVE.estrellas || 0) && P.estrellas ? ' · ' + tr('¡Nuevo récord!') : ' · ' + tr('Récord: {n}', { n: SAVE.estrellas || 0 })}</p>`, true);
  if (P.rescatados.length) { t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Rescatados')}</b></p>`); const fila = document.createElement('div'); fila.className = 'pp-fila-slimes pp-mini'; for (const id of P.rescatados) fila.appendChild(ppFichaSlime(id)); t.appendChild(fila); }
  t.appendChild(ppBoton(tr('JUGAR OTRA VEZ'), 'pp-btn', () => { ppCierra(); ppNuevaRuta(); ppIrA('mapa'); }));
  t.appendChild(ppBoton(tr('Portada'), 'pp-btn2 pp-volver', () => { ppCierra(); PP_P = null; ppIrA('titulo'); }));
}
function ppAyuda(alAcabar = ppCierra) {   // alAcabar: adónde se va con ¡ENTENDIDO! (cerrar; desde Opciones vuelve a Opciones)
  const t = ppAbre(`<h2>${tr('Cómo se juega')}</h2>
    <p class="pp-sub">${tr('Toca una burbuja: ella y sus vecinas hacen pop y se hunden.')}</p>
    <p class="pp-sub">${tr('Haz pop en TODAS antes de quedarte sin toques.')}</p>
    <p class="pp-sub">${tr('Las burbujas con nata son dobles: necesitan dos golpes.')}</p>
    <p class="pp-sub">${tr('Más adelante: la cereza pide tres golpes. El hielo, solo si lo tocas. La concha hace pop sin sus vecinas.')}</p>
    <p class="pp-sub">${tr('Y luego: el cohete, al hacer pop, levanta las hundidas de su fila (quítalo pronto). La burbujeante, un cuadrado de 3x3. El pétalo, su columna.')}</p>
    <p class="pp-sub">${tr('Dentro de algunas burbujas hay amigos atrapados: rescátalos y te ayudarán.')}</p>
    <p class="pp-sub">${tr('Fallar cuesta un corazón; vuelve uno cada 30 minutos. Gana al jefe y se abre el difícil.')}</p>${fire('pp-como-se-juega')}`, true);   // lo que añade cada modo (la raid, si ya la tienes)
  t.appendChild(ppBoton(tr('¡ENTENDIDO!'), 'pp-btn', () => { alAcabar(); SAVE.ayuda = true; ppGuarda(); }));
}
// las dos barras de volumen de core (OPCIONES.sonido): efectos y música por separado, en Opciones y en la pausa
const ppParVolumen = campo => [() => SAVE[campo], v => { SAVE[campo] = v; ppGuarda(); applyVolume(); }];   // leer y guardar un volumen de SAVE (vol o mus)
const ppBarrasSonido = () => OPCIONES.sonido({ efectos: ppParVolumen('vol'), musica: ppParVolumen('mus') });   // también en Opciones por bloques (js/comun/pantallas/opciones-pantalla.js)
function ppFilasSonido() {
  const l = document.createElement('div'); l.className = 'opt-list';
  l.append(ppBarrasSonido());
  return l;
}
// OPCIONES (Daniel, 31-10-2026; por bloques desde la tarea 430, ADR 240): ppOpciones está en js/comun/pantallas/opciones-pantalla.js
// empezar de nuevo borra el camino: se pregunta antes (las monedas, perlas, ayudas y récords no se pierden)
function ppConfirmaDeNuevo() {
  const t = ppAbre(`<h2>${tr('¿Empezar de nuevo?')}</h2><p class="pp-sub">${tr('Vuelves al nivel 1, sin camino ni equipo. Guardas monedas, perlas y ayudas.')}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SÍ, DE NUEVO'), 'pp-btn2 pp-sec', () => { ppCierra(); ppEmpieza(false); }));
  col.appendChild(ppBoton(tr('NO, VOLVER'), 'pp-btn', ppOpciones));
}
/* ---------- la pausa ----------
   En un nivel: seguir, salir del nivel (vuelves al camino; si ya has tocado, cuesta un corazón y el nivel se repite entero) o ir
   al menú principal (el camino queda guardado y la portada ofrece SEGUIR). En el camino: seguir o menú principal. Y el sonido. */
// el aviso de salir a medias (ppSalNivel, js/comun/partida/partida.js): con corazones infinitos no se pierde ninguno, y se dice (Pepins, tarea 250)
function ppPausaAviso(T) {
  const companero = ppEsDueloEscondido(T);
  if (ppInfinitas()) return companero ? tr('Tienes corazones infinitos: si sales, solo pierdes al compañero.') : tr('Tienes corazones infinitos: si sales, no pierdes ninguno.');
  return companero ? tr('Si sales, pierdes un corazón y al compañero.') : tr('Si sales ahora pierdes un corazón.');
}
// ¿salir del nivel T cuesta algo? Ya has tocado (SAVE.dentro: los niveles gratis no lo marcan) y pierdes un corazón o al compañero
const ppSalirCuesta = T => !!T && !!SAVE.dentro && (!ppInfinitas() || !!ppEsDueloEscondido(T));
// doble confirmación al salir (Pepins, tarea 250): si cuesta algo, se pregunta con el aviso; si es gratis, se sale directo
function ppConfirmaSalir(T, salir) {
  if (!ppSalirCuesta(T)) { salir(); return; }
  const t = ppAbre(`<h2>${tr('¿Salir del nivel?')}</h2><p class="pp-sub">${ppPausaAviso(T)}</p>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppQuitaPausa));
  col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', salir));
}
function ppPausa() {
  if (!$pp('#pp-modal').hidden) return;
  const enNivel = PP_PANT.actual === 'sala';
  PP_PANT.pausa = true; fire('pp-pausa');   // lo que corre encima del nivel se corta (la entrada de un místico, js/comun/misticos/misticos-escena.js)
  const t = ppAbre(`<h2>${tr('Pausa')}</h2>`);
  const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
  col.appendChild(ppBoton(tr('SEGUIR'), 'pp-btn', ppQuitaPausa));
  const modo = PP_PANT.actual;   // Memoria y el duelo dan su botón de salir (js/comun/pantallas/modos.js)
  if (PP_MODOS.tiene(modo, 'salir')) col.appendChild(ppBoton(PP_MODOS.pide(modo, 'textoSalir'), 'pp-btn2 pp-volver', () => { ppQuitaPausa(); PP_MODOS.pide(modo, 'salir'); }));
  if (!enNivel) col.appendChild(ppBoton(tr('Tienda'), 'pp-btn2 pp-pago', () => { PP_PANT.pausa = false; ppTienda(null, 'ofertas'); }));
  const T = enNivel && PP_P ? PP_P.T : null;   // los dos botones de salir piden confirmación si cuesta (ppConfirmaSalir)
  if (enNivel) PP_PAUSA_REINICIAR.pon(col, T);   // REINICIAR NIVEL, entre SEGUIR y salir (tarea 859)
  // salir a medias, si ya has tocado, cuesta un corazón (como en Candy Crush): se avisa en el texto
  if (enNivel && SAVE.dentro) col.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppPausaAviso(PP_P.T)}</p>`);
  if (enNivel) col.appendChild(ppBoton(tr('Salir del nivel'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); ppSalNivel(); PP_P.T = null; ppAlCamino(); })));
  col.appendChild(ppBoton(tr('Menú principal'), 'pp-btn2 pp-volver', () => ppConfirmaSalir(T, () => { ppQuitaPausa(); if (PP_P && PP_P.T) ppSalNivel(); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); })));
  col.appendChild(ppFilasSonido());
}
function ppQuitaPausa() { ppCierra(); }   // cerrar la ventana ya acaba con la pausa (ppCierra)
/* ---------- el tutorial de Lola: en js/comun/pantallas/lola.js ---------- */
