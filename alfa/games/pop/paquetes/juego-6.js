// Fans Of · paquete games/pop/paquetes/juego-6.js (construir, ADR 276): 32 archivos; la tabla de líneas va en games/pop/paquetes/juego-6.js.lineas.json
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
  if (p !== 'sala' && p !== 'duelo') ppCortCancela();   // salir del nivel durante la cortinilla de un jefe la apaga
  if (p === 'titulo') ppMusica('menu'); else ppMusicaRuta();
  $pp('#pp-titulo').hidden = p !== 'titulo';
  if (p !== 'sala' && p !== 'duelo' && p !== 'memoria' && p !== 'relax' && p !== 'diario') ppLolaCierra();
  if (p !== 'crea') $pp('#pp-crea').hidden = true;
  if (p !== 'duelo' && p !== 'sala') $pp('#pp-listo').hidden = true;
  if (p !== 'mapa') $pp('#pp-presenta').hidden = true;   // la presentación de un mundo es solo del camino (js/comun/mundos/mundo-presenta-juego.js)
  $pp('#pp-pausa').hidden = p === 'titulo' || p === 'mapa' || p === 'raid' || p === 'relax' || p === 'diario' || p === 'crea';   // Relax y el tablero del día traen su X   // en el camino sobra: abajo ya están INICIO y TIENDA (tarea #272)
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

;
// Fans of Pop · OPCIONES POR BLOQUES (tarea 430, boceto B de Pepins; «codigo» = CÓDIGO REGALO, tarea 118): qué bloques lleva la ventana de Opciones, con qué filas y en qué orden.
// Solo datos y reglas, sin DOM ni SAVE: la ventana la pinta js/comun/pantallas/opciones-pantalla.js. «empezar» (EMPEZAR DE NUEVO) solo sale con un camino
// empezado, como en la columna de siempre; un bloque que se queda sin filas no sale.
'use strict';
const PP_OPC_BLOQUES = (() => {
  const BLOQUES = Object.freeze([
    { titulo: 'SONIDO', filas: ['sonido', 'vibracion'] },
    { titulo: 'JUEGO', filas: ['idioma', 'ahorro', 'inclinar', 'consejos'] },
    { titulo: 'CUENTA', filas: ['cuenta', 'codigo'] },
    { titulo: 'AYUDA Y MÁS', filas: ['ayuda', 'legal', 'empezar'] },
  ]);
  // estado: { caminoEmpezado } → [{ titulo, filas: [id…] }]
  function bloques(estado) {
    const sale = id => id !== 'empezar' || !!(estado && estado.caminoEmpezado);
    return BLOQUES.map(b => ({ titulo: b.titulo, filas: b.filas.filter(sale) })).filter(b => b.filas.length > 0);
  }
  return { bloques };
})();

;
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
// las páginas legales y los créditos; en la app, y solo donde la ley lo pide (Europa), también ANUNCIOS para cambiar la respuesta al mensaje de
// consentimiento de Google (ANUNCIOS.privacidadRequerida de core, ADR 409). Se añade cuando Google responde, sin hacer esperar a la ventana.
function ppOpcLegal() {
  const fila = ppOpcBotones(ppOpcBoton(tr('PRIVACIDAD'), () => ppOpcWeb('privacidad')), ppOpcBoton(tr('CONDICIONES'), () => ppOpcWeb('condiciones')), ppOpcBoton(tr('CRÉDITOS'), ppOpcCreditos));
  if (typeof ANUNCIOS !== 'undefined') ANUNCIOS.privacidadRequerida().then(si => { if (si) fila.append(ppOpcBoton(tr('ANUNCIOS'), () => ANUNCIOS.abrePrivacidad())); });
  return fila;
}
const PP_OPC_FILAS = {
  sonido: () => ppBarrasSonido(),
  vibracion: () => OPCIONES.interruptor(tr('Vibración'), tr('El móvil tiembla un poco al hacer pop.'), () => !SAVE.sinVibrar, v => { SAVE.sinVibrar = !v; ppGuarda(); }),
  idioma: () => OPCIONES.idioma(),
  ahorro: () => AHORRO.fila(),
  inclinar: () => (typeof INCLINACION !== 'undefined' ? INCLINACION.fila() : null),   // las cositas del fondo como en agua (tarea 655)
  consejos: () => OPCIONES.interruptor(tr('Consejos de Lola'), tr('Lola te explica lo nuevo cuando sale.'), () => !SAVE.sinConsejos, v => { SAVE.sinConsejos = !v; ppGuarda(); }),
  cuenta: ppOpcCuenta,
  codigo: () => ppOpcBotones(ppOpcBoton(tr('CÓDIGO REGALO'), ppCodigoAbre)),   // la ventana de js/comun/tienda/codigos-pantalla.js (tarea 118)
  ayuda: () => ppOpcBotones(ppOpcComoSeJuega(), ppOpcBoton(tr('NOVEDADES'), ppOpcNovedades)),
  legal: ppOpcLegal,
  empezar: () => ppOpcBotones(ppOpcBoton(tr('EMPEZAR DE NUEVO'), ppConfirmaDeNuevo, 'pp-op-azul')),
};
// la agenda de Lola (tarea 588, Pepins 05-12-2026) ocupa el sitio de «Cómo se juega» y al cerrarla se vuelve aquí
const ppOpcComoSeJuega = () => ppOpcBoton(tr('AGENDA DE LOLA'), () => PP_AGENDA_VISTA.abre(null, ppOpciones));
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

;
// Fans of Pop · las reglas de «hay más abajo» (tarea 436, boceto A de Pepins): si una ventana que se desliza aún tiene algo por debajo
// de lo que se ve, y dónde va la flechita de una lista de dentro. Solo números, sin DOM: el aviso que las usa está en js/comun/pantallas/hay-mas.js.
'use strict';
const PP_HAY_MAS = {
  // arriba: lo ya bajado (scrollTop); alto: lo que se ve; total: lo que mide todo; margen: los píxeles del final que no cuentan
  // (el navegador redondea y una ventana que «sobra» por 2 px no se desliza de verdad)
  queda(arriba, alto, total, margen = 6) {
    return total - alto - arriba > margen;
  },
  // la flechita de una lista: centrada en su fondo, en medidas del juego (escala = pantalla / juego; el escenario va escalado).
  // lista, zona y caja: { left, top, right, bottom } en pantalla. zona = lo visible de la ventana (bajo su franja de título);
  // caja = donde se cuelga la flecha. La flecha ocupa los `alto` px del juego de encima del fondo: si no caben enteros dentro de la
  // zona (la ventana está bajada y el fondo queda bajo el título, o subida y queda debajo), no se ve.
  flecha(lista, zona, caja, escala = 1, alto = 42) {
    const e = escala > 0 ? escala : 1;
    return {
      x: ((lista.left + lista.right) / 2 - caja.left) / e,
      y: (lista.bottom - caja.top) / e,
      ve: lista.bottom <= zona.bottom + 1 && lista.bottom - alto * e >= zona.top,
    };
  },
};

;
// Fans of Pop · el aviso de «hay más abajo» en las ventanas que se deslizan (tarea 436, boceto A de Pepins): sin barras de
// desplazamiento (css/barras.css) no se notaba que una ventana seguía. Abajo sale un difuminado con una flechita tenue que bota:
// - en la ventana (#pp-tarjeta), un aviso pegado al fondo, como la franja del título se pega arriba, con el marco repintado encima;
// - en las listas que se deslizan por dentro (tienda, pase, ranking, perfil…), el difuminado en la propia lista y la flechita suelta
//   encima, en su fondo.
// Se va al llegar al final y no sale en lo que no se desliza. Las cuentas: PP_HAY_MAS (js/comun/pantallas/hay-mas-regla.js). El dibujo: css/hay-mas.css.
'use strict';
const PP_HAY_MAS_VISTA = {
  // las listas con desplazamiento propio dentro de una ventana (las de overflow auto de css/pop.css, tienda.css, pase.css, duelo.css, perfil.css, amigos.css y memoria.css)
  LISTAS: '.pp-packs, .pp-pase, .pp-ranking, .pp-pf-lista, .pp-cz-lista, .pp-mem-mundos',
  // los pies de algunas ventanas (Amigos, pase): si están pegados abajo (sticky), el aviso va justo encima de ellos
  PIES: ['.pp-am-pie', '.pp-pase-pie', '.pp-pase-cajon'].map(s => ':scope > ' + s).join(', '),
  pedido: false,      // ya hay una mirada pedida para el siguiente fotograma
  tamanos: null,      // vigila el tamaño de lo de dentro de la ventana (imágenes que cargan, el cajón del pase que se abre)

  // se desliza de verdad (overflow auto o scroll; Memoria a pantalla completa es hidden) y queda algo debajo
  queda(c) {
    const o = getComputedStyle(c).overflowY;
    return (o === 'auto' || o === 'scroll') && PP_HAY_MAS.queda(c.scrollTop, c.clientHeight, c.scrollHeight);
  },
  flechaNueva() {
    const f = document.createElement('span'); f.className = 'pp-hay-mas-flecha'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
    return f;
  },
  // el aviso de la ventana `t`: se crea la primera vez (encima del pie, si lo hay) y se coloca en el fondo de lo que se ve
  aviso(t) {
    let a = t.querySelector(':scope > .pp-hay-mas');
    const pie = [...t.querySelectorAll(this.PIES)].find(p => getComputedStyle(p).position === 'sticky') || null;
    if (!a) { a = document.createElement('div'); a.className = 'pp-hay-mas'; a.setAttribute('aria-hidden', 'true'); a.append(this.flechaNueva()); }
    // siempre lo último (o justo antes del pie): si una ventana añade algo después, el aviso baja; si no, se quedaría a media lista
    if (a.parentNode !== t || a.nextElementSibling !== (pie || null)) t.insertBefore(a, pie);
    const est = getComputedStyle(t);
    a.style.marginTop = -(a.offsetHeight + (parseFloat(est.rowGap) || 0)) + 'px';   // no ocupa sitio: se pinta sobre lo de abajo
    // el sticky se mide desde dentro del relleno (como la franja del título, css/pop.css): para llegar al borde, el relleno en negativo
    a.style.bottom = (pie ? pie.offsetHeight : -(parseFloat(est.paddingBottom) || 0)) + 'px';
    a.classList.toggle('pp-hay-mas-pie', !!pie);
    return a;
  },
  // la flechita de cada lista de `listas`, suelta en #pp-modal y puesta en el fondo de su lista (PP_HAY_MAS.flecha)
  flechas(m, t, listas) {
    const sueltas = [...m.querySelectorAll(':scope > .pp-hay-mas-suelta')];
    const rm = m.getBoundingClientRect(), rt = t.getBoundingClientRect(), cab = t.querySelector(':scope > .pp-cab');
    const zona = { top: cab ? cab.getBoundingClientRect().bottom : rt.top, bottom: rt.bottom };
    const escala = rm.width / m.offsetWidth;
    listas.forEach((l, i) => {
      let f = sueltas[i];
      if (!f) { f = this.flechaNueva(); f.classList.add('pp-hay-mas-suelta'); m.append(f); }
      const p = PP_HAY_MAS.flecha(l.getBoundingClientRect(), zona, rm, escala);
      f.hidden = !p.ve;
      f.style.left = p.x + 'px'; f.style.top = p.y + 'px';
    });
    for (const f of sueltas.slice(listas.length)) f.remove();
  },
  // lo de dentro de la ventana, vigilado por tamaño. Solo se cambia lo vigilado si cambian las piezas (otra ventana): empezar a vigilar
  // avisa una vez, y hacerlo en cada mirada no pararía nunca
  vigilados: [],
  vigila(t) {
    const hijos = [...t.children].filter(h => !h.classList.contains('pp-hay-mas'));
    if (hijos.length === this.vigilados.length && hijos.every((h, i) => h === this.vigilados[i])) return;
    this.tamanos.disconnect();
    for (const h of hijos) this.tamanos.observe(h);
    this.vigilados = hijos;
  },
  mira() {
    const m = document.querySelector('#pp-modal'), t = document.querySelector('#pp-tarjeta');
    if (!m || !t) return;
    // cerrada, o la victoria y la derrota (caben siempre, ppVicEncaja, y no llevan fondo de ventana): sin avisos
    const nada = m.hidden || t.classList.contains('pp-gana');
    const queda = !nada && this.queda(t);
    if (queda || t.querySelector(':scope > .pp-hay-mas')) this.aviso(t).classList.toggle('pp-hay-mas-si', queda);
    const listas = [];
    for (const l of t.querySelectorAll(this.LISTAS)) {
      const q = !nada && this.queda(l);
      l.classList.toggle('pp-hay-mas-lista', q);
      if (q) listas.push(l);
    }
    this.flechas(m, t, listas);
    if (this.tamanos && !nada) this.vigila(t);
  },
  // se mira al cambiar lo de dentro, su tamaño o la clase de la ventana, al deslizar y al girar el móvil; una vez por fotograma
  pide() {
    if (this.pedido) return;
    this.pedido = true;
    requestAnimationFrame(() => { this.pedido = false; this.mira(); });
  },
  empieza() {
    const m = document.querySelector('#pp-modal'), t = document.querySelector('#pp-tarjeta');
    if (!m || !t) return;
    const pide = () => this.pide();
    new MutationObserver(pide).observe(t, { childList: true, subtree: true });
    new MutationObserver(pide).observe(t, { attributes: true, attributeFilter: ['class'] });   // p. ej. el cajón del pase
    new MutationObserver(pide).observe(m, { attributes: true, attributeFilter: ['hidden'] });
    if (typeof ResizeObserver === 'function') this.tamanos = new ResizeObserver(pide);
    m.addEventListener('scroll', pide, { capture: true, passive: true });   // el scroll no sube: se coge al bajar
    addEventListener('resize', pide);
    this.pide();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_HAY_MAS_VISTA.empieza());
else PP_HAY_MAS_VISTA.empieza();

;
// Fans of Pop · qué clases de estilo lleva la pantalla según lo que hay en ella (tarea 693, ADR 355). Los estilos preguntaban con
// :has() («la ventana que lleva dentro la victoria», «la pantalla con una ventana abierta»), y un navegador anterior a Chrome 105
// tira esas reglas enteras: la victoria salía sin su fondo y Lola tapaba los botones. Ahora la pregunta la contesta el código y el
// estilo solo mira una clase. Aquí van las cuentas, sin DOM; quien mira la pantalla y pone las clases: js/comun/pantallas/clases-pantalla.js.
'use strict';
const PP_CLASES_PANTALLA = {
  // lo que lleva dentro la ventana (#pp-modal) → las clases que se le ponen a ella. pp-m-barra: enseña la barra de monedas de arriba
  DENTRO: {
    'pp-gana': ['pp-m-gana', 'pp-m-barra'],
    'pp-pase-ventana': ['pp-m-barra'],
    'pp-rg-toma': ['pp-m-barra'],
    'pp-tienda': ['pp-m-tienda'],
    'pp-agenda': ['pp-m-agenda'],
    'pp-mem-pantalla': ['pp-m-memoria'],
  },
  VENTANA: ['pp-m-gana', 'pp-m-barra', 'pp-m-tienda', 'pp-m-agenda', 'pp-m-memoria'],
  // las de la pantalla entera (#pp-ui): hay una ventana abierta, está el cartel de «¡Toques extra!», Lola tapa todo hasta ¡VALE!
  UI: ['pp-con-ventana', 'pp-con-fiesta', 'pp-lola-tapa'],
  BARRA_LLENA: 6,     // botones a la vista con los que la barra de abajo encoge letras y dibujos
  AYUDAS_MUCHAS: 4,   // botones de ayuda con los que la barra de ayudas se aprieta (Pesadilla: hasta 5)
  // marcas: las claves de DENTRO que hay ahora dentro de la ventana
  ventana(marcas) {
    return this.VENTANA.filter(c => marcas.some(m => (this.DENTRO[m] || []).includes(c)));
  },
  // foto: { ventana, fiesta, lolaTapa }, cada uno verdadero o falso
  ui(foto) {
    const si = { 'pp-con-ventana': foto.ventana, 'pp-con-fiesta': foto.fiesta, 'pp-lola-tapa': foto.lolaTapa };
    return this.UI.filter(c => !!si[c]);
  },
  barraLlena(visibles) { return visibles >= this.BARRA_LLENA; },
  ayudasMuchas(botones) { return botones >= this.AYUDAS_MUCHAS; },
  // de las clases `propias`, cuáles hay que poner y cuáles quitar para pasar de `tiene` a `debe` (las demás clases no se tocan)
  cambios(propias, tiene, debe) {
    return {
      pon: propias.filter(c => debe.includes(c) && !tiene.includes(c)),
      quita: propias.filter(c => !debe.includes(c) && tiene.includes(c)),
    };
  },
};

;
// Fans of Pop · pone en la pantalla las clases de estilo que dicen qué hay en ella (tarea 693, ADR 355): ventana abierta, qué
// ventana es, Lola tapando, barra de abajo con seis botones y barra de ayudas con cuatro o más. Mira la pantalla cada vez que
// cambia (como el aviso de «hay más abajo», js/comun/pantallas/hay-mas.js) y antes de que se pinte, así que ninguna pantalla tiene
// que acordarse de avisar. Qué clase toca en cada caso: PP_CLASES_PANTALLA (js/comun/pantallas/clases-pantalla-regla.js).
// Los estilos que las usan: css/victoria.css, victoria-panel.css, lola.css, pop.css, tienda.css, duelo.css, agenda.css, memoria.css, amigos.css, ayudas.css y companeros.css.
'use strict';
const PP_CLASES_PANTALLA_VISTA = {
  // deja en `el`, de las clases `propias`, justo las de `debe`; si ya está bien no escribe nada (escribir despertaría otra vez al vigilante)
  deja(el, propias, debe) {
    const c = PP_CLASES_PANTALLA.cambios(propias, Array.from(el.classList), debe);
    if (c.pon.length) el.classList.add(...c.pon);
    if (c.quita.length) el.classList.remove(...c.quita);
  },
  mira() {
    const R = PP_CLASES_PANTALLA, ui = document.querySelector('#pp-ui'), m = document.querySelector('#pp-modal');
    if (!ui || !m) return;
    this.deja(m, R.VENTANA, R.ventana(Object.keys(R.DENTRO).filter(k => m.querySelector('.' + k))));
    this.deja(ui, R.UI, R.ui({
      ventana: !m.hidden,
      fiesta: !!ui.querySelector('.pp-fiesta-toques'),
      lolaTapa: !!ui.querySelector('#pp-lola.pp-bloquea:not([hidden])'),
    }));
    for (const b of ui.querySelectorAll('.pp-barra')) {
      const visibles = Array.from(b.children).filter(h => !h.hidden).length;
      this.deja(b, ['pp-barra-llena'], R.barraLlena(visibles) ? ['pp-barra-llena'] : []);
    }
    const a = ui.querySelector('#pp-ayudas');
    if (a) this.deja(a, ['pp-ayudas-muchas'], R.ayudasMuchas(a.children.length) ? ['pp-ayudas-muchas'] : []);
  },
  empieza() {
    const ui = document.querySelector('#pp-ui');
    if (!ui) return;
    // lo que entra y sale, lo que se esconde (hidden) y las clases; el aviso llega antes de pintar, con todos los cambios juntos
    new MutationObserver(() => this.mira()).observe(ui, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    this.mira();
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => PP_CLASES_PANTALLA_VISTA.empieza());
else PP_CLASES_PANTALLA_VISTA.empieza();

;
// Fans of Pop · LA BARRA DE LA PORTADA (tarea #143, ADR 176; Pepins, 20-11-2026: «barra abajo con iconos»): cada botón de la barra
// lleva su dibujo (el que pintó Yoshi o, si no carga, uno hecho con código, contorno grueso, sin emojis) y su nombre debajo. Los botones siguen siendo los de index.html
// (#pp-tienda, #pp-amigos, #pp-companeros, #pp-perfil, #pp-duelo, #pp-opciones); aquí solo se les pone el dibujo y el texto en su idioma.
'use strict';
// los dibujos, en un cuadro de 48: relleno blanco y contorno del color del botón (currentColor, que pone css/portada.css)
const PP_BARRA_ICONOS = Object.freeze({
  // AMIGOS (tarea #145): dos caritas sonrientes y un corazón rosa encima
  amigos: '<circle cx="14" cy="31" r="11"/><circle cx="34" cy="31" r="11"/><circle cx="10.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="17.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="30.5" cy="29" r="1.7" class="pp-ojo"/><circle cx="37.5" cy="29" r="1.7" class="pp-ojo"/><path d="M10 34q4 4 8 0M30 34q4 4 8 0" fill="none" stroke-width="2.6" stroke-linecap="round"/><path d="M24 22 16.5 14.5a4.6 4.6 0 0 1 7.5-5.3 4.6 4.6 0 0 1 7.5 5.3z" class="pp-cor"/>',
  companeros: '<circle cx="17" cy="27" r="11"/><circle cx="32" cy="22" r="11"/><circle cx="29" cy="21" r="1.6" class="pp-ojo"/><circle cx="35" cy="21" r="1.6" class="pp-ojo"/><circle cx="14" cy="26" r="1.6" class="pp-ojo"/><circle cx="20" cy="26" r="1.6" class="pp-ojo"/>',
  inicio: '<path d="M24 6 4 23h6v19h11V31h6v11h11V23h6z"/>',   // la casa de INICIO, en la barra del camino (js/comun/camino/camino-barra.js)
  perfil: '<circle cx="24" cy="17" r="10"/><path d="M8 42c1-10 8-14 16-14s15 4 16 14z"/>',
  duelo: '<path d="M27 4 11 27h11l-4 17 19-25H26z"/>',
  opciones: '<circle cx="24" cy="24" r="14" fill="none" stroke-width="9" stroke-dasharray="5.5 5.5" class="pp-dientes"/><circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="4.5" class="pp-ojo"/>',
});
// los dibujos pintados por Yoshi (tarea #357, Pepins 25-11-2026): img-liso/bi-<clave>.png
// la tienda no: Pepins prefiere el estuche de perlas de siempre a la bolsa de Yoshi (reporte 57, tarea 632, 05-12-2026)
const PP_BARRA_PINTADOS = Object.freeze(['amigos', 'companeros', 'duelo', 'inicio', 'opciones', 'perfil']);
// el dibujo de código de un botón (el de siempre, y el respaldo del pintado): SVG o, la tienda, la imagen de perlas
function ppBarraRespaldo(clave) {
  if (clave === 'torre') return `<img class="pp-barra-ico" src="${ppDibujoRuta('to-torre')}" alt="" style="image-rendering:auto">`;   // la Torre del CEO de Yoshi (tarea 619)
  if (clave === 'tienda') return `<img class="pp-barra-ico" src="${ppDibujoRuta('i-perlas')}" alt=""${PP_LISO ? ' style="image-rendering:auto"' : ''}>`;
  return `<svg class="pp-barra-ico" viewBox="0 0 48 48" aria-hidden="true">${PP_BARRA_ICONOS[clave] || ''}</svg>`;
}
// el dibujo de un botón: el pintado (marcado con data-respaldo para volver al de código si no carga)
function ppBarraIcono(clave) {
  if (!PP_BARRA_PINTADOS.includes(clave)) return ppBarraRespaldo(clave);
  return `<img class="pp-barra-ico" src="${ppDibujoRuta('bi-' + clave)}" alt="" data-respaldo="${clave}" style="image-rendering:auto">`;
}
// pone dibujo y nombre a un botón de la barra (el candado de primeros pasos se añade después, en ppPrimerosPortada); si el dibujo
// pintado no carga, en su sitio va el de código
// un nombre largo (COMPAÑEROS) no cabe en su botón cuando la barra lleva 6: va con letra más pequeña (css/portada.css, .pp-largo;
// reporte 101, tarea 479)
const PP_BARRA_LARGO = 8;
const ppBarraLargo = texto => [...texto].length > PP_BARRA_LARGO;
function ppBarraBoton(sel, clave, texto) {
  const b = $pp(sel); if (!b) return null;
  b.innerHTML = `${ppBarraIcono(clave)}<b${ppBarraLargo(texto) ? ' class="pp-largo"' : ''}>${texto}</b>`;
  const img = b.querySelector('img[data-respaldo]');
  if (img) img.onerror = () => { img.outerHTML = ppBarraRespaldo(clave); };
  return b;
}
// los nombres de la barra y de la fila de Memoria y Ranking, en el idioma de cada uno (lo llama ppIrA('titulo'))
function ppBarraRotulos() {
  ppBarraBoton('#pp-tienda', 'tienda', tr('TIENDA'));
  ppBarraBoton('#pp-duelo', 'duelo', tr('DUELOS'));
  ppBarraBoton('#pp-opciones', 'opciones', tr('OPCIONES'));
  $pp('#pp-memoria').textContent = tr('MEMORIA');
  $pp('#pp-ranking').textContent = tr('RANKING');
  $pp('#pp-relax').textContent = tr('RELAX');
  PP_MODOS.pide('diario', 'boton');   // el tablero del día (js/modos/diario/diario.js)
  $pp('#pp-relax').hidden = !ppEsPruebas();
  $pp('#pp-relax').parentElement.classList.toggle('pp-fila-tres', ppEsPruebas());   // el modo relax, de momento solo en la alfa (tarea 964)
}

;
// Fans of Pop · VISÍTANOS (dominio; tarea 953, ADR 452): el premio por visitar nuestras redes, una sola vez por cada una. Se premia la VISITA:
// el juego no sabe si luego se les sigue. Puro: sin SAVE, reloj, DOM ni textos.
// Lo guardado: { cobradas: { id: true }, salio: id | '' }. `salio` es la red a la que se ha salido y cuyo premio aún no se ha dado
// (así llega aunque el móvil cierre el juego mientras se mira la red). Los errores son resultados con nombre: no_existe, ya_cobrada, sin_visita.
'use strict';
const PP_REDES = Object.freeze((() => {
  const MINUTOS = 30;   // corazones sin fin por cada red
  const LISTA = Object.freeze([
    Object.freeze({ id: 'tiktok', nombre: 'TikTok', url: 'https://www.tiktok.com/@fansof.games' }),
    Object.freeze({ id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/fansof.pop/' }),
  ]);
  const existe = id => LISTA.some(r => r.id === id);
  const error = e => Object.freeze({ ok: false, error: e });
  // lo guardado, limpio (vale con null o con basura)
  function limpio(g) {
    const c = (g && g.cobradas) || {}, cobradas = {};
    for (const r of LISTA) if (c[r.id]) cobradas[r.id] = true;
    const salio = g && existe(g.salio) && !cobradas[g.salio] ? g.salio : '';
    return { cobradas, salio };
  }
  const pendientes = g => { const c = limpio(g).cobradas; return LISTA.filter(r => !c[r.id]); };
  // qué botones salen: los pendientes de cobrar, y nunca a quien el juego sabe que es menor
  const visibles = ({ edad, guardado }) => (edad !== 'menor' ? pendientes(guardado) : []);
  // el juego se ha ido a la red `id`
  function sale(g, id) {
    if (!existe(id)) return error('no_existe');
    const s = limpio(g);
    if (s.cobradas[id]) return error('ya_cobrada');
    return Object.freeze({ ok: true, guardado: { cobradas: s.cobradas, salio: id } });
  }
  // el juego ha vuelto: el premio de la red a la que se salió
  function vuelve(g) {
    const s = limpio(g), id = s.salio;
    if (!id) return error('sin_visita');
    return Object.freeze({ ok: true, id, minutos: MINUTOS, guardado: { cobradas: { ...s.cobradas, [id]: true }, salio: '' } });
  }
  return { MINUTOS, LISTA, pendientes, visibles, sale, vuelve };
})());
if (typeof module !== 'undefined') module.exports = PP_REDES;

;
// Fans of Pop · VISÍTANOS (adaptador; tarea 953): el botón de la portada, abrir la red y dar el premio al volver. Las reglas, en
// js/comun/redes/redes-reglas.js (PP_REDES). Estilo: css/redes.css. «Volver» es que la página se haya ocultado y se vea otra vez
// (o que, si el móvil cerró el juego, se vuelva a abrir la portada).
'use strict';
const PP_REDES_ICONOS = Object.freeze({
  tiktok: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="14" fill="#111" stroke="#fff" stroke-width="3"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M25 11v19a7 7 0 1 1-7-7" stroke="#25f4ee" transform="translate(-1.6 -1)"/><path d="M25 11v19a7 7 0 1 1-7-7" stroke="#fe2c55" transform="translate(1.6 1)"/><path d="M25 11v19a7 7 0 1 1-7-7M25 11q2 9 11 9" stroke="#fff"/></g></svg>',
  instagram: '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="pp-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffc93c"/><stop offset=".5" stop-color="#ff6a2b"/><stop offset="1" stop-color="#ee2a6b"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="14" fill="url(#pp-ig)" stroke="#fff" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="3.6"><rect x="11" y="11" width="26" height="26" rx="8"/><circle cx="24" cy="24" r="6.5"/></g><circle cx="32" cy="16" r="2.4" fill="#fff"/></svg>',
});
let ppRedesAbierta = '', ppRedesCaduca = 0;   // la red que se acaba de pulsar: solo cuenta como visita si la página se oculta enseguida
const PP_REDES_ESPERA = 5000;

// en la app se abre fuera del juego (como core/js/sistema/promo-juegos.js); en la web, en otra pestaña
function ppRedesAbre(red) {
  play('select');
  ppRedesAbierta = red.id;
  clearTimeout(ppRedesCaduca);   // si no se abre (bloqueado, sin app), que ocultar el juego más tarde no cuente como visita
  ppRedesCaduca = setTimeout(() => { ppRedesAbierta = ''; }, PP_REDES_ESPERA);
  const C = window.Capacitor, app = !!(C && C.isNativePlatform && C.isNativePlatform()), Br = app && C.Plugins && C.Plugins.Browser;
  if (Br && Br.open) Br.open({ url: red.url }).catch(e => { ppRedesAbierta = ''; console.warn('Pop: no se ha podido abrir ' + red.nombre, e); });
  else window.open(red.url, app ? '_system' : '_blank', 'noopener');
}

// pinta la franja sobre JUGAR / SEGUIR con las redes que aún tienen premio; sin ninguna, no hay franja
function ppRedesPinta() {
  const hay = PP_REDES.visibles({ edad: SAVE.edad, guardado: SAVE.redes });
  let caja = $pp('#pp-redes');
  if (!hay.length) { if (caja) caja.remove(); return; }
  if (!caja) {
    caja = document.createElement('div'); caja.id = 'pp-redes';
    $pp('#pp-seguir').before(caja);
  }
  caja.innerHTML = `<b>${tr('¡VISÍTANOS!')}</b>`;
  for (const red of hay) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', red.nombre);
    b.innerHTML = PP_REDES_ICONOS[red.id]; b.onclick = () => ppRedesAbre(red);
    caja.appendChild(b);
  }
}

// al volver (o al abrir la portada con una visita sin cobrar): el premio se da ya y la ventana solo lo enseña
function ppRedesCobra() {
  const r = PP_REDES.vuelve(SAVE.redes);
  if (!r.ok) return;
  SAVE.redes = r.guardado;
  ppDaInfinitas(r.minutos);   // guarda la partida
  ppRedesPinta();
  const t = ppAbre(`<h2>${tr('¡Gracias por la visita!')}</h2><div class="pp-redes-red">${PP_REDES_ICONOS[r.id]}</div><div class="pp-redes-premio"><img src="${ppDibujoRuta('i-infinito')}" alt=""></div><p class="pp-sub"><b>${tr('{n} min de corazones sin fin', { n: r.minutos })}</b></p>`);
  t.appendChild(ppBoton(tr('RECOGER'), 'pp-btn', ppCierra));
}

function ppRedesPortada() {
  if (PP_REDES.visibles({ edad: SAVE.edad, guardado: SAVE.redes }).length) ppRedesCobra();
  ppRedesPinta();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    const r = ppRedesAbierta && PP_REDES.sale(SAVE.redes, ppRedesAbierta);
    ppRedesAbierta = '';
    if (r && r.ok) { SAVE.redes = r.guardado; ppGuarda(); }
  } else if (PP_PANT.actual === 'titulo') ppRedesCobra();
});

;
// Fans of Pop · LAS AYUDAS DEL CAMINO (dominio puro; tarea #267, boceto B + C de Pepins, 20-11-2026): qué ayudas se enseñan en la
// columna de la izquierda del camino y qué lleva cada una en su insignia (cuántas tienes o, si no te queda ninguna, su precio en perlas).
// Sin DOM, sin SAVE y sin reloj: lo pinta js/comun/camino/camino-barra.js.
'use strict';
const PP_CAMINO = Object.freeze((() => {
  // el orden del boceto: primero las de los niveles, luego las de los duelos (la lupa de Lola antes que deshacer)
  const DE_NIVELES = Object.freeze(['martillo', 'bomba', 'toques3']), DE_DUELOS = Object.freeze(['pista', 'deshacer']);
  // las que se ven: las de los niveles desde que sale su barra; las de los duelos desde que se abren los duelos
  const ayudas = (verNiveles, verDuelos) => Object.freeze([...(verNiveles ? DE_NIVELES : []), ...(verDuelos ? DE_DUELOS : [])]);
  const cuenta = n => (Number.isInteger(n) && n > 0 ? n : 0);
  // la insignia: { tipo: 'cuantas', n } si te queda alguna; si no, { tipo: 'precio', n: perlas }
  const insignia = (tengo, precio) => Object.freeze(cuenta(tengo) ? { tipo: 'cuantas', n: cuenta(tengo) } : { tipo: 'precio', n: cuenta(precio) });
  return { ayudas, insignia };
})());
if (typeof module !== 'undefined') module.exports = PP_CAMINO;

;
// Fans of Pop · LOS BOTONES HTML DEL CAMINO (tarea #267; Pepins, 20-11-2026: «no sé cuántas herramientas tengo… ni tengo un botón para
// ir al menú principal»; eligió la mezcla B + C de los bocetos):
// · a la izquierda, la columna de AYUDAS (#pp-camino-ayudas) con cuántas tienes de cada una o, si no te queda, su precio en perlas;
//   tocar una abre la tienda en «Ayudas». Qué se enseña lo dice js/comun/camino/camino-ayudas.js.
// · abajo y fija, la barra (#pp-camino-barra) como la de la portada y con sus mismos dibujos (ppBarraIcono, js/comun/pantallas/portada-barra.js,
//   también los de Yoshi): INICIO (azul, a la portada), EQUIPO (turquesa, solo con el flag
//   de compañeros), TORRE (naranja, la Torre del CEO; tarea 619) y TIENDA (dorada). La barra de corazones y monedas del lienzo va justo encima (ppPintaMapa).
// La pinta ppIrA al cambiar de pantalla; la columna se repasa cada segundo con el lateral (js/principal.js) por si cambian tus ayudas.
'use strict';
// el nombre corto de cada ayuda bajo su icono (la pista de Lola es la lupa)
const PP_CAMINO_NOMBRES = Object.freeze({ martillo: 'Martillo', bomba: 'Bomba', toques3: '+3 toques', pista: 'Lupa', deshacer: 'Deshacer' });
let PP_CAMINO_VISTO = '';   // lo último pintado en la columna: si no cambia, no se rehace (se repasa cada segundo)
const ppEnCamino = () => PP_PANT.actual === 'mapa';
// las ayudas que tocan ahora, según los primeros pasos (js/comun/pantallas/primeros-pasos-juego.js)
function ppCaminoListaAyudas() {
  const p = ppPrimeros();
  return PP_CAMINO.ayudas(PP_PRIMEROS.verAyudas(PP_CFG.primeros, p, p.nivel, false), ppPrimerosVe('duelos'));
}
function ppCaminoBotonAyuda(k) {
  const ins = PP_CAMINO.insignia(ppTengo(k), PP_CFG.ayudas[k].perlas), b = document.createElement('button');
  b.type = 'button'; b.className = 'pp-cam-ayuda';
  b.setAttribute('aria-label', tr(PP_CFG.ayudas[k].nombre));
  const marca = ins.tipo === 'cuantas' ? `<i class="pp-cam-n">${ins.n}</i>` : `<i class="pp-cam-n pp-cam-precio">${ppPerlasHtml(ins.n, 18)}</i>`;
  b.innerHTML = `<span class="pp-cam-bola">${ppIcono('i-' + k, 50, '#ffd1ec')}${k === 'toques3' ? '<em>+3</em>' : ''}${marca}</span><b>${tr(PP_CAMINO_NOMBRES[k])}</b>`;
  b.onclick = () => { play('select'); ppTienda(null, 'ayudas'); };
  return b;
}
// la columna de la izquierda (solo se rehace si cambia algo)
function ppPintaCaminoAyudas() {
  const col = $pp('#pp-camino-ayudas'); if (!col) return;
  const lista = ppEnCamino() ? ppCaminoListaAyudas() : [];
  col.hidden = !lista.length;
  const visto = lista.map(k => k + ppTengo(k)).join();
  if (col.hidden || visto === PP_CAMINO_VISTO) return;
  PP_CAMINO_VISTO = visto;
  col.replaceChildren(...lista.map(ppCaminoBotonAyuda));
}
// la barra de abajo: dibujo y nombre de cada botón, y qué hace
function ppPintaCaminoBarra() {
  const nav = $pp('#pp-camino-barra'); if (!nav) return;
  nav.hidden = !ppEnCamino(); if (nav.hidden) return;
  ppBarraBoton('#pp-camino-inicio', 'inicio', tr('INICIO')).onclick = () => { play('select'); ppGuardaCamino(); PP_P = null; ppIrA('titulo'); };
  ppBarraBoton('#pp-camino-torre', 'torre', tr('TORRE')).onclick = () => { play('select'); ppHistoriaTorre(); };   // la Torre del CEO, un piso por región (js/comun/mundos/historia-juego.js; Pepins, 09-12-2026, opción A)
  ppBarraBoton('#pp-camino-tienda', 'tienda', tr('TIENDA')).onclick = () => { play('select'); ppTienda(null, 'ofertas'); };
  const eq = ppBarraBoton('#pp-camino-equipo', 'companeros', tr('EQUIPO'));
  eq.hidden = false;
  eq.onclick = () => ppVentanaCompaneros('equipo');
  ppPrimerosLado(eq, 'equipo');   // en una partida nueva, con candado hasta su nivel
}
function ppPintaCamino() { PP_CAMINO_VISTO = ''; ppPintaCaminoAyudas(); ppPintaCaminoBarra(); }

;
// Fans of Pop · LOS TEXTOS DE LA TORRE DEL CEO: un piso por región (tareas 514 y 619). En cada uno, lo que cuenta Lola al abrir cada mundo
// de la región y el final al vencer a su último jefe. Región 1 (Dulce Hogar): guion aprobado por Pepins el 02-12-2026. Región 2 (Valle
// Arcoíris) y la entrada de la Torre Interdimensional: aprobadas el 09-12-2026. Región 3 (Mundo Píxel): guion aprobado tal cual el 08-12-2026. Solo datos: qué toca y cuándo, en
// js/comun/mundos/historia.js.
// El inglés de cada frase está en idioma/en-historia.js (se busca por la frase en español, como todo el juego).
'use strict';
const PP_HISTORIA_TEXTOS = Object.freeze({
  // lo que cuenta Lola arriba de los pisos: la Torre es interdimensional (ideas 1 y 2 de Pepins, 09-12-2026)
  entrada: "El CEO metió todos los mundos bonitos en una fotocopiadora cuántica para venderlos como DLC. La máquina explotó y rajó el espacio. Ahora cada piso es una puerta a un mundo copiado, y en cada uno manda un CEO distinto. Vamos a cerrar las grietas, piso a piso.",
  regiones: Object.freeze([
  Object.freeze({
    capitulos: Object.freeze([
      "Me llamo Lola y hasta ayer trabajaba en Microblizz. Me despidieron por email, con una diapositiva. Voy a subir a la Torre a pedirle cuentas al CEO, y tú me vas a ayudar a abrirme paso.",
      "Aquí huele a nata y a contrato. Los becarios hornean gratis y el CEO se queda con las tartas.",
      "El CEO congeló la sala de descanso para ahorrar luz. El hielo cuesta dos golpes, como cualquier presupuesto suyo.",
      "La playa de la empresa. Solo se podía venir con tres firmas y un permiso. Las conchas aguantan mucho, pero tú más.",
      "El CEO repartía tickets y jamás había premio. Aquí las cerezas piden tres golpes. Paciencia, que a él le falta.",
      "Dicen que los datos de la empresa están en la nube. Spoiler: están aquí arriba.",
      "Las hadas del departamento de ideas trabajaban de noche y no cobraban las horas extra.",
      "Aquí abajo hunden los informes que no les gustan. Reviéntalas con cariño.",
      "Los pétalos caen como cartas de despido, pero hoy son bonitos. Ya se ve la Torre.",
      "Última parada. El CEO se fue al espacio para no oír quejas. Hoy se acaba la reunión."]),
    final: "El CEO se queda sin diapositivas. Los amigos vuelven a casa y yo recupero mi silla, aunque ya no la quiero. Dicen que la Torre sigue subiendo, más allá del Valle Arcoíris. ¿Vienes?",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Subimos un piso y, ¡zas!, otro mundo. Este Valle es una copia: las mariposas parpadean como un vídeo con mala conexión.",
      "Los molinos de la copia giran al revés. Dicen que así hay más \"engagement\".",
      "En el lago de verdad las ranas cantaban. Aquí solo dicen \"descargando\".",
      "Las fresas de la copia vienen en cajas sorpresa. Nunca sabes si te toca fresa o factura.",
      "Estos girasoles miran a la pantalla, no al sol. El CEO dice que es más rentable.",
      "Las abejas trabajan sin vacaciones. Me recuerdan a mi antiguo equipo.",
      "La grieta está justo debajo de este puente. No mires abajo: hay un mundo cargando.",
      "Desde aquí se ven otras copias del Valle, flotando como pestañas abiertas.",
      "Huele tan bien que Microblizz quiso cobrar por respirar. Casi lo consigue.",
      "Aquí espera el CEO arcoíris, otra copia del jefe. Dice que hasta el arcoíris es suyo. Vamos a devolvérselo al cielo."]),
    final: "La grieta del Valle se cierra con un clic. El CEO arcoíris se borra como un píxel suelto. Pero la Torre sigue subiendo... y huele a 8 bits.",
  }),
  Object.freeze({
    capitulos: Object.freeze([
      "Microblizz ha comprado el Mundo Píxel. Quiere \"remasterizarlo\": más brillos, más anuncios y menos alma. Vamos a salvarlo cuadradito a cuadradito.",
      "Los tucanes no quieren gráficos nuevos. Dicen que con ocho colores se vive muy bien.",
      "El CEO quiere poner aquí un oasis de pago. De momento, el agua sigue siendo gratis.",
      "Este volcán echa gominolas, no lava. Microblizz quiere venderlas en sobres sorpresa.",
      "Estas luces del cielo van a 8 bits y son preciosas. No necesitan un parche de 40 gigas.",
      "En este mapa no hay cofres de botín: hay monedas de verdad. Rarísimo, viniendo de esta empresa.",
      "Aquí se hacían juguetes que duraban años. Microblizz los quiere con una pila que no se puede cambiar.",
      "Estos libros mágicos se leen sin suscripción. Por eso Microblizz los quiere \"digitalizar\".",
      "Una moneda, una partida. Sin pases de temporada. Así eran las cosas antes.",
      "El CEO se ha coronado rey del Mundo Píxel. Este castillo es su remaster. Vamos a devolverle los píxeles a todo el mundo."]),
    final: "El rey se queda sin corona y sin remaster. El Mundo Píxel sigue igual de cuadrado y de bonito. ¿Quedan más pisos? Yo diría que sí.",
  }),
]) });

;
// Fans of Pop · LA HISTORIA DE LA TORRE DEL CEO (dominio puro; tareas 514 y 619): la Torre tiene UN PISO POR REGIÓN (Pepins, 09-12-2026).
// Aquí: qué capítulo de Lola toca en cada mundo, qué pisos se ven y qué final sale al acabar una región. Sin DOM, sin SAVE y sin reloj:
// lo enseña js/comun/mundos/historia-juego.js. Los textos, en js/comun/mundos/historia-datos.js.
'use strict';
const PP_HISTORIA = Object.freeze((() => {
  const POR = 10;   // mundos por región: el mismo PP_MUNDOS_POR_REGION de js/comun/mundos/regiones/regiones.js (lo fija su test)
  const entero = n => Number.isInteger(n) && n >= 0;
  const region = (r, textos) => (entero(r) && textos && textos.regiones[r]) || null;   // r: 0 = la primera región
  // el capítulo del mundo m (0 = el primero) o '' si ese mundo aún no tiene historia
  const capitulo = (m, textos) => { const t = entero(m) ? region(Math.floor(m / POR), textos) : null; return (t && t.capitulos[m % POR]) || ''; };
  // el final de la región r o '' si no tiene
  const final = (r, textos) => { const t = region(r, textos); return (t && t.final) || ''; };
  // los finales ya contados (números de región, 1 = la primera). `fin` es lo que se guardaba antes (solo la región 1) y `fines` lo de ahora
  const vistos = (fin, fines) => { const v = Array.isArray(fines) ? fines.filter(entero) : []; return fin && !v.includes(1) ? [1, ...v] : v; };
  // al vencer por primera vez al jefe del mundo m en el camino normal (no en difícil ni pesadilla): el final pendiente de la región más baja ya
  // acabada que lo tenga. Así quien ya había pasado el mundo 10 sin verlo lo ve al superar su siguiente mundo. -1 si no toca ninguno.
  const finalToca = (m, dif, visto, textos) => {
    if (!entero(m) || dif) return -1;
    for (let r = 0; r < Math.floor((m + 1) / POR); r++) if (final(r, textos) && !visto.includes(r + 1)) return r;
    return -1;
  };
  // los pisos de la Torre, uno por región, de arriba abajo, con su estado según el mundo en el que estás (`actual`) y sus mundos
  const pisos = (regiones, actual) => {
    const a = entero(actual) ? actual : 0, aqui = Math.floor(a / POR);
    return Object.freeze(Array.from({ length: regiones }, (_, k) => regiones - 1 - k).map(r => Object.freeze({
      r, n: r + 1, estado: r < aqui ? 'hecho' : r === aqui ? 'aqui' : 'cerrado',
      desde: r * POR, hasta: r < aqui ? r * POR + POR - 1 : r === aqui ? a : -1 })));   // los mundos con capítulo ya abierto (hasta -1: ninguno)
  };
  return { POR, capitulo, final, vistos, finalToca, pisos };
})());
if (typeof module !== 'undefined') module.exports = PP_HISTORIA;

;
// Fans of Pop · LA TORRE DEL CEO en pantalla (tarea 514; Pepins, 02-12-2026; un piso por región desde la tarea 619, 09-12-2026). Va así:
// · la viñeta de Lola con el capítulo del mundo, dentro de la presentación del mundo (js/comun/mundos/mundo-presenta-juego.js);
// · la ventana «La Torre» con un piso por región, dónde estás y los capítulos ya abiertos (se abre desde esa presentación);
// · el final de cada región, una sola vez, al vencer a su último jefe (js/comun/pantallas/pantallas.js, ppVentanaMundoAbre).
// Lo guardado: SAVE.historiaFines (los finales ya contados, por número de región; SAVE.historiaFin es el de antes, solo la región 1).
// Qué toca: js/comun/mundos/historia.js; los textos: js/comun/mundos/historia-datos.js.
'use strict';
// el capítulo del mundo y, si su piso tiene guardián disfrazado con frase (js/comun/mundos/regiones/r01-jefes.js), Lola lo presenta detrás
const ppHistoriaGuardian = m => { const j = typeof PP_JEFES !== 'undefined' && PP_MUNDOS[m] ? PP_JEFES.delFondo(PP_MUNDOS[m].fondo) : null; return j && j.lola ? ' ' + tr(j.lola) : ''; };
const ppHistoriaCapitulo = m => { const c = PP_HISTORIA.capitulo(m, PP_HISTORIA_TEXTOS); return c ? tr(c) + ppHistoriaGuardian(m) : ''; };
// la viñeta de Lola al lado de su dibujo (vacía si no hay capítulo)
function ppHistoriaVineta(m) {
  const c = ppHistoriaCapitulo(m);
  if (!c) return '';
  return `<div class="pp-his-vineta"><b>${tr('LOLA CUENTA')}</b><p>${c}</p><button type="button" class="pp-his-torre">${tr('LA TORRE')}</button></div>`;
}
// los finales ya contados (con el de antes, que solo era de la región 1)
const ppHistoriaVistos = () => PP_HISTORIA.vistos(SAVE.historiaFin, SAVE.historiaFines);
// un piso: el nombre de su región y, si ya has llegado, los capítulos abiertos con el nombre de su mundo y el final si ya salió
function ppHistoriaPiso(p, arriba, vistos) {
  const caps = [];
  for (let m = p.desde; m <= p.hasta && m < PP_MUNDOS.length; m++) { const c = ppHistoriaCapitulo(m); if (c) caps.push(`<span><u>${tr(PP_MUNDOS[m].nombre)}</u> ${c}</span>`); }
  const fin = vistos.includes(p.n) ? PP_HISTORIA.final(p.r, PP_HISTORIA_TEXTOS) : '';
  if (fin) caps.push(`<span class="pp-his-fin">${tr(fin)}</span>`);
  const marca = p.estado === 'aqui' ? tr('Aquí estás') : p.estado === 'cerrado' ? tr('Todavía cerrado') : '';
  const jefe = arriba ? ppIcono('sl-ceo', 44, '#8a8aa8') : '';   // arriba del todo espera el CEO
  return `<li class="pp-his-piso pp-his-${p.estado}"><i>${p.n}</i>${jefe}<div><b>${tr(PP_REGIONES[p.r].nombre)}</b>${marca ? `<em>${marca}</em>` : ''}${caps.join('')}</div></li>`;
}
// la ventana con los pisos, uno por región abierta: arriba el último
function ppHistoriaTorre(alCerrar = () => {}) {
  const regiones = Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR), vistos = ppHistoriaVistos();
  const filas = PP_HISTORIA.pisos(regiones, ppMundoActual()).map(p => ppHistoriaPiso(p, p.r === regiones - 1, vistos)).join('');
  const dibujo = ppTieneImg('to-torre') ? `<img class="pp-his-dibujo" src="${PP_IMG['to-torre'].src}" alt="">` : '';   // el de Yoshi (preparar_liso.py)
  const t = ppAbre(`<div class="pp-his-cab">${dibujo}<h2>${tr('La Torre Interdimensional')}</h2></div><p class="pp-his-entrada">${tr(PP_HISTORIA_TEXTOS.entrada)}</p><ul class="pp-his-lista">${filas}</ul>`, true);
  t.appendChild(ppBoton(tr('Seguir'), 'pp-btn', () => { ppCierra(); alCerrar(); }));
  const aqui = t.querySelector('.pp-his-aqui'); if (aqui) aqui.scrollIntoView({ block: 'center' });   // la lista se abre donde estás
}
// el enlace a La Torre de la viñeta: aparta la presentación, abre la ventana y al seguir vuelve a ella (un toque en el resto de la viñeta la cierra, tarea 973)
function ppHistoriaEnlaza(el) {
  const b = el.querySelector('.pp-his-torre');
  if (b) b.onclick = e => { e.stopPropagation(); play('select'); el.hidden = true; ppHistoriaTorre(() => { el.hidden = false; }); };
  ppHistoriaCabeYa(el);
}
// la viñeta no puede pisar las tarjetas de debajo (LO NUEVO, AL FINAL): las tarjetas van justo debajo de ella (Pepins, 05-12-2026, reporte 117:
// boceto B, letra grande como la de las tarjetas). Solo si así taparan el botón ¡JUGAR!, su letra baja de punto en punto hasta que quepa,
// sin pasar de PP_HIS_LETRA_MIN. Medidas en la capa de 540 x 960 (offsetTop/offsetHeight: no les afecta la escala de la pantalla)
const PP_HIS_LETRA_MIN = 15, PP_HIS_HUECO = 16;
function ppHistoriaCabe(el) {
  const p = el.querySelector('.pp-his-vineta p'), lola = el.querySelector('.pp-pre-lola'), tarjetas = el.querySelector('.pp-pre-tarjetas');
  if (!p || !lola || !tarjetas || !lola.offsetHeight) return;   // sin pintar (oculta) no se mide: se queda el sitio del CSS
  const toca = el.querySelector('.pp-pre-toca');
  const coloca = () => { tarjetas.style.top = (lola.offsetTop + lola.offsetHeight + PP_HIS_HUECO) + 'px'; };
  const tapa = () => !!toca && tarjetas.offsetTop + tarjetas.offsetHeight > toca.offsetTop;
  coloca();
  for (let px = parseFloat(getComputedStyle(p).fontSize); tapa() && px > PP_HIS_LETRA_MIN; px--) { p.style.fontSize = (px - 1) + 'px'; coloca(); }
  if (tapa()) tarjetas.style.top = (toca.offsetTop - tarjetas.offsetHeight - PP_HIS_HUECO) + 'px';   // ni a 15 cabe: las tarjetas, siempre enteras
}
// al abrir la presentación y otra vez cuando acaba de cargar la letra (con otra letra la viñeta mide distinto)
function ppHistoriaCabeYa(el) {
  ppHistoriaCabe(el);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!el.hidden) ppHistoriaCabe(el); });
}
// el final de una región, una sola vez: lo que se añade a la ventana de «¡Mundo superado!». Devuelve el HTML (o '' si no toca).
function ppHistoriaFinal(dif) {
  const T = PP_P.T;
  if (T.hisFinal === undefined) {   // se decide una vez por partida: al volver de la tienda la ventana se rehace y el final tiene que seguir ahí
    const vistos = ppHistoriaVistos(), r = PP_HISTORIA.finalToca(T.d.mundo, dif, vistos, PP_HISTORIA_TEXTOS);
    T.hisFinal = r < 0 ? '' : `<div class="pp-his-final"><b>${tr('Fin del piso {n}: {nombre}', { n: r + 1, nombre: tr(PP_REGIONES[r].nombre) })}</b><p>${tr(PP_HISTORIA.final(r, PP_HISTORIA_TEXTOS))}</p></div>`;
    if (r >= 0) { SAVE.historiaFines = [...vistos, r + 1]; ppGuarda(); }
  }
  return T.hisFinal;
}

;
// Fans of Pop · LA PRESENTACIÓN DE UN MUNDO NUEVO (dominio puro; tarea #272, boceto A de Pepins, 20-11-2026: «He pasado de mundo, falta
// una introducción o explicación de por dónde vamos»): qué mundos ya se han presentado, si toca presentar uno y la fila de bolitas
// de mundos («vas por el 3 de 10»). Sin DOM, sin SAVE y sin reloj: lo pinta js/comun/mundos/mundo-presenta-juego.js.
'use strict';
const PP_PRESENTA = Object.freeze((() => {
  const entero = n => Number.isInteger(n) && n >= 0;
  // los mundos ya presentados. Una partida de antes de la tarea (sin lista, `null`) da por vistos los que ya ha dejado atrás: solo se le
  // presenta el mundo en el que está. El mundo 1 nunca se presenta (lo abren los primeros pasos de Lola).
  const vistos = (guardados, actual) => Object.freeze(Array.isArray(guardados) ? guardados.filter(entero)
    : Array.from({ length: entero(actual) ? actual : 0 }, (_, k) => k));
  // ¿toca presentar el mundo m al llegar al camino? Solo si ya está abierto (m <= actual), no es el primero y no se ha presentado
  const toca = (m, actual, lista) => entero(m) && entero(actual) && m > 0 && m <= actual && !lista.includes(m);
  // la lista después de presentar m (sin repetir)
  const marca = (lista, m) => Object.freeze(lista.includes(m) ? [...lista] : [...lista, m]);
  // la fila de bolitas: 'hecho' los mundos de antes (salvo un jefe pendiente, tarea #95), 'aqui' el que se presenta y 'falta' el resto
  const tira = (m, total, pendientes = []) => Object.freeze(Array.from({ length: total },
    (_, k) => (k === m ? 'aqui' : k < m && !pendientes.includes(k) ? 'hecho' : 'falta')));
  return { vistos, toca, marca, tira };
})());
if (typeof module !== 'undefined') module.exports = PP_PRESENTA;

;
// Fans of Pop · LA PRESENTACIÓN DE UN MUNDO NUEVO en pantalla (tarea #272, boceto A de Pepins, 20-11-2026): la primera vez que llegas
// al camino de un mundo, un cartel a pantalla completa con su fondo, «MUNDO 3», su nombre grande, la fila de bolitas de los 10 mundos
// («Vas por el mundo 3 de 10»), Lola y dos tarjetas: LO NUEVO (la frase de Lola de su nivel 1) y AL FINAL (su jefe). Abajo, el botón
// grande ¡JUGAR! (tarea 973: la gente no leía «Toca para empezar» y pulsaba LA TORRE, que volvía aquí). Un toque en cualquier sitio la cierra y el camino sigue con lo suyo (regalo diario, packs…: ppAlLlegarAlCamino, js/comun/pase/pase.js).
// · ppMiraPresentacion(): al llegar al camino, la saca si toca (y entonces devuelve true).
// · ppPresentaMundo(m, alCerrar): la saca siempre; también al tocar el título del mundo en el camino (js/comun/camino/mapa.js).
// Qué toca y la fila de bolitas: js/comun/mundos/mundo-presenta.js (dominio puro). El dibujo de LO NUEVO: `icono` de PP_MUNDOS (datos en js/regiones/).
// Lo guardado: SAVE.mundos (los ya presentados).
'use strict';
const ppPresentaVistos = () => PP_PRESENTA.vistos(SAVE.mundos, ppMundoActual());
// «Vas por el mundo 3 de 10». Con el selector de regiones: «Región 2 · mundo 3 de 10» y, en el primer mundo de una región con truco, el truco
function ppPresentaVa(m) {
  const k = PP_SELECTOR.cartel(PP_REGIONES, m);
  if (!k) return tr('Vas por el mundo {n} de {total}', { n: m + 1, total: PP_MUNDOS.length });
  const truco = k.truco && PP_TRUCOS[k.truco] ? `<br><span class="pp-pre-truco">${tr('Truco de la región: {truco}', { truco: tr(PP_TRUCOS[k.truco].nombre) })}</span>` : '';
  return tr('Región {r} · mundo {n} de {total}', { r: k.region, n: k.indice, total: k.de }) + truco;
}
// la frase de Lola del nivel 1 del mundo (la misma que dirá al empezarlo)
function ppPresentaNuevo(m) {
  const tuto = PP_TUTO['w' + (m + 1) + 'n1'];
  return tuto ? tr(tuto[0].t) : '';
}
// el jefe del último nivel del mundo: su dibujo y su nombre
function ppPresentaJefe(m) {
  const M = PP_MUNDOS[m], d = ppNivel(ppInicioMundo(m) + M.niveles - 1, false), id = d.nim ? d.nim.rival : 'ceo', s = ppSlimeDe(id);
  return `<div class="pp-pre-tarjeta pp-pre-jefe">${ppIcono('sl-' + id, 52, '#8a8aa8')}<div><b>${tr('AL FINAL')}</b><span>${tr('{quien} te espera en el nivel {n}.', { n: M.niveles, quien: tr(s ? s.nombre : 'El CEO') })}</span></div></div>`;
}
function ppPresentaTira(m) {
  const pend = (PP_P && PP_P.pendientes) || [];
  const fila = PP_PRESENTA.tira(m, PP_MUNDOS.length, pend);
  return PP_SELECTOR.deRegion(fila, m).map(e => `<span class="pp-pre-${e}"></span>`).join('');
}
function ppPresentaHtml(m) {
  const M = PP_MUNDOS[m], nuevo = ppPresentaNuevo(m), fondo = PP_IMG[M.fondo], vineta = ppHistoriaVineta(m);
  const nombre = tr({ la: 'La {mundo}', los: 'Los {mundo}' }[M.art] || 'El {mundo}', { mundo: tr(M.nombre) });
  return `${fondo ? `<div class="pp-pre-fondo" style="background-image:url('${fondo.src}')"></div>` : ''}
    <div class="pp-pre-cab"><p class="pp-pre-n">${tr('MUNDO {n}', { n: m + 1 })}</p><h2>${nombre}</h2>
    <div class="pp-pre-tira">${ppPresentaTira(m)}</div><p class="pp-pre-va">${ppPresentaVa(m)}</p></div>
    <div class="pp-pre-lola${vineta ? ' pp-con-historia' : ''}">${ppIcono('sl-lola', 120, '#ff9ad0')}${vineta}</div>
    <div class="pp-pre-tarjetas">${nuevo ? `<div class="pp-pre-tarjeta">${ppIcono(M.icono || 'i-estrella', 60)}<div><b>${tr('LO NUEVO')}</b><span>${nuevo}</span></div></div>` : ''}${ppPresentaJefe(m)}</div>
    <button type="button" class="pp-pre-toca">${tr('¡JUGAR!')}</button>`;
}
// saca el cartel del mundo m; al tocarlo se cierra y llama a `alCerrar`
function ppPresentaMundo(m, alCerrar = () => {}) {
  const el = $pp('#pp-presenta'); if (!el) { alCerrar(); return; }
  if (PP_CARGA.espera(PP_CARGA.deMundo(m), () => ppPresentaMundo(m, alCerrar), alCerrar)) return;   // el cartel lleva el fondo del mundo (js/comun/partida/carga-dibujos.js)
  el.innerHTML = ppPresentaHtml(m); el.setAttribute('aria-label', tr('Mundo nuevo'));
  el.hidden = false; el.classList.remove('pp-entra'); void el.offsetWidth; el.classList.add('pp-entra');
  el.onclick = () => { play('select'); el.hidden = true; el.onclick = null; alCerrar(); };
  ppHistoriaEnlaza(el);   // el botón de La Torre (js/comun/mundos/historia-juego.js, tarea 514)
}
const ppPresentaAbierta = () => { const el = $pp('#pp-presenta'); return !!el && !el.hidden; };
// al llegar al camino: el mundo que se ve, si es nuevo para ti. Se apunta como visto al sacarlo (no al cerrarlo: así no vuelve a salir
// aunque cierres el juego con el cartel delante)
function ppMiraPresentacion() {
  if (ppPresentaAbierta()) return true;
  const m = PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m, lista = ppPresentaVistos();
  if (!PP_PRESENTA.toca(m, ppMundoActual(), lista)) return false;
  SAVE.mundos = [...PP_PRESENTA.marca(lista, m)]; ppGuarda();
  ppPresentaMundo(m, ppAlLlegarAlCamino);
  return true;
}

;
// Fans of Pop · LOLA SE VA SOLA, las reglas (tarea 813, idea de Pepins del 11-12-2026): qué globos de Lola se quitan solos, sin ¡VALE!, y
// cuánto tiempo se quedan. El tiempo sale de lo largo de la frase: 8,5 letras por segundo más dos segundos para verla aparecer, entre 6 y 16
// segundos (una frase normal, unos 7). Es el doble que antes (tarea 957, Pepins 24-12-2026: no daba tiempo a leerla; ADR 404).
// Sin reloj ni página: el reloj y la barrita, en lola-sola.js.
'use strict';
const PP_LOLA_SOLA = (() => {
  const LETRAS_POR_SEGUNDO = 8.5, VER_MS = 2000, MINIMO_MS = 6000, MAXIMO_MS = 16000;
  // milisegundos que se queda en pantalla una frase
  const ms = texto => Math.min(MAXIMO_MS, Math.max(MINIMO_MS, Math.round(VER_MS + (String(texto || '').length / LETRAS_POR_SEGUNDO) * 1000)));
  // ¿se va sola? No: la manita (`toque`, espera a que toques la burbuja), lo que se lee antes de tocar (`bloquea`: la tienda, la versión
  // importante), lo que trae su propio botón (`vale`: ¡Estrenar!) y los avisos que piden respuesta (`boton`: sin espacio para guardar).
  const seVaSola = f => !!f && !f.toque && !f.bloquea && !f.vale && !f.boton;
  // ¿se va ya porque se acabó el nivel en el que salió? Sí el consejo del nivel; no lo que explica una ventana (`encima`: victoria, mapa,
  // tienda, pase…), que sigue su tiempo (Pepins 11-12-2026). nivel: el nivel que se jugaba al salir el globo (null si no había ninguno).
  const acabaConElNivel = (f, nivel) => seVaSola(f) && !f.encima && !!nivel && !!nivel.hecho;
  return Object.freeze({ ms, seVaSola, acabaConElNivel, LETRAS_POR_SEGUNDO, MINIMO_MS, MAXIMO_MS });
})();
if (typeof module !== 'undefined') module.exports = PP_LOLA_SOLA;

;
// Fans of Pop · LOLA, la que explica el juego: sus consejos (PP_TUTO), su bocadillo abajo y cuándo habla. Reglas (Pepins, 19-11-2026, tras
// el informe de 5 probadores, tarea #140):
// · Un globo corto por momento (unas 8 palabras, sin palabras difíciles): cada consejo es UNA frase.
// · Nunca habla mientras juegas, y un globo por momento: lo que sale a mitad de un nivel (un combo…) o con Lola ocupada espera al
//   principio del nivel siguiente, antes del primer toque (así cada consejo sale donde tiene sentido).
// · Se va sola (tarea 813, Pepins 11-12-2026): sin ¡VALE! ni «Saltar», se queda unos segundos según lo larga que sea y se quita (reglas
//   en lola-sola-reglas.js, reloj en lola-sola.js); se puede seguir jugando y tocarla la quita antes. Los consejos se apagan en Opciones
//   y se repasan en la agenda. Las frases `toque` (la manita del nivel 1) esperan a que toques la burbuja. Solo lo que pide respuesta
//   (tienda, versión nueva, sin espacio) lleva botón: no se puede tocar nada más hasta pulsarlo (lo de detrás se oscurece, css/lola.css).
// · Los estrenos de los primeros pasos (ppLolaDice, js/comun/pantallas/primeros-pasos-juego.js) salen igual: traen un regalo.
// Los `encima` salen aunque haya una ventana abierta (tienda, pase…); con una ventana abierta, el globo va arriba para no tapar sus botones.
'use strict';
const PP_TUTO = {
  w1n1: [{ t: '¡Hola, soy Lola! Toca donde señala la manita.', toque: true }],
  w1n2: [{ t: '¡Haz pop! Caen también las de al lado.', toque: true }],   // por qué se hunden las demás (tarea #182)
  w1n3: [{ t: 'Arriba ves los toques que te quedan.' }],
  amigo: [{ t: '¡Un compañero! Te ayuda al llenar su barrita.' }],
  combo: [{ t: '¡Combo! Haz pop en 3 o más de golpe.' }],
  // la explicación entera (tarea 396), al empezar un nivel desde el 4 del Jardín (antes del primer combo); antes, la corta de arriba
  combos: [{ t: '¡Combos seguidos! Desde el x3, ganas monedas.' }],
  dificil: [{ t: 'Nivel difícil: muy pocos toques. ¡Piensa bien!' }],
  jefe: [{ t: '¡Nivel jefe! El CEO casi nunca falla.' }],
  nimNivel: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  monedas: [{ t: '¡Monedas! Las ganas al pasar niveles nuevos.' }],
  diario: [{ t: 'Uno al día, igual para todos. ¡Solo un intento!' }],
  dorado: [{ t: '¡Un nivel dorado! Gánalo hoy y te doy el doble.' }],
  excursion: [{ t: '¡Manda a un amigo de paseo! Vuelve con un regalo.', encima: true }],
  casita: [{ t: '¡Esta es la casita de tus amigos! Con estrellas ganas muebles.', encima: true }],
  traje: [{ t: '¡Has ganado gorros! Toca un amigo y pónselo.', encima: true }],
  zoom: [{ t: 'Tablero grande: pellizca para hacer zoom.' }],   // tarea 571: tableros de 7x7 o más
  modoPesadilla: [{ t: '¡Pesadilla! Tocar hunde, pero también levanta.' }],
  modoDificil: [{ t: 'Difícil: menos toques, doble de monedas.' }],
  duelo: [{ t: 'Por turnos en una fila. ¡La última pierde!' }],
  // los duelos nuevos (tarea 486, js/comun/nim/duelo-cruz.js): la regla de cada jefe y la barra de estrellas, la primera vez
  dueloTramo: [{ t: '¡Jefe! Desliza por burbujas seguidas, en fila o columna.' }],
  dueloCruz: [{ t: '¡Jefe final! Pop en las que quieras de una fila o columna.' }],
  dueloBarra: [{ t: 'Tus estrellas bajan mientras piensas. ¡No tardes!' }],
  // los jefes del Valle Arcoíris (tarea 152, Pepins 04-12-2026): la diagonal la primera vez y la manía de cada jefe (js/comun/nim/duelo-manias.js)
  diagonal: [{ t: '¡En el Valle también vale en diagonal!' }],
  mania_tope3: [{ t: 'Manía del jefe: como mucho 3 por turno.' }],
  mania_minimo2: [{ t: 'Manía del jefe: 2 o más por turno, si quedan.' }],
  mania_candado: [{ t: 'Manía del jefe: no repitas su línea.' }],
  mania_dorada: [{ t: 'Quien haga pop en la dorada repite turno.' }],
  mania_dosfilas: [{ t: 'Manía del jefe: puedes jugar en dos líneas.' }],
  mania_duras: [{ t: 'Las de nata del jefe aguantan un pop.' }],
  mania_rebrote: [{ t: 'Ojo: tras tu turno brota una burbuja.' }],
  mania_alreves: [{ t: '¡Al revés! Hoy gana quien haga la última.' }],
  // las manías del Espacio Profundo (tarea 748; js/comun/nim/duelo-manias-expande.js)
  mania_planeta: [{ t: 'Si haces pop en el planeta, cae también su anillo.' }],
  mania_gemelas: [{ t: 'Las gemelas caen juntas: quita una y cae su pareja.' }],
  mania_planetagemelas: [{ t: 'Planeta y gemelas a la vez. ¡Mira qué cae contigo!' }],
  // los retos del mundo y el pasaporte (tarea 152, A12; Pepins, 04-12-2026: «que Lola explique todo fácil siempre»; js/comun/retos/retos-vista.js)
  retosMapa: [{ t: '¡Mira arriba! Cada mundo tiene 3 retos.' }],
  retos: [{ t: 'Cada reto da monedas. ¡Con los 3, un sello!', encima: true }],
  pasaporte: [{ t: 'Un sello por mundo. ¡Con los 10, un premio!', encima: true }],
  retosTunel: [{ t: '¡Reto nuevo! Cuenta los pops que cruzan el túnel.', encima: true }],   // Mundo Píxel (tarea 717)
  retosAgujero: [{ t: '¡Reto nuevo! Cuenta los pops que salen por un agujero.', encima: true }],   // Espacio Profundo (tarea 753)
  memoria: [{ t: 'Mira en qué orden se hunden y repítelo.' }],
  relax: [{ t: 'Aquí no se pierde. Haz pop a tu aire.' }],
  crea: [{ t: 'Pinta burbujas con el dedo. ¡Luego pásalo tú!' }],
  memoriaDificil: [{ t: 'Difícil: no se hunden. ¡Repite la melodía!' }],   // tarea 423: solo se oye, a propósito
  w2n1: [{ t: 'Las de nata necesitan dos golpes.' }],
  w3n1: [{ t: 'Las heladas solo hacen pop si las tocas.' }],
  w4n1: [{ t: 'Si tocas una concha, solo hace pop ella.' }],
  w5n1: [{ t: 'Las de cereza necesitan tres golpes.' }],
  w6n1: [{ t: '¡Aquí está todo mezclado! Piensa cada toque.' }],
  w7n1: [{ t: 'El cohete levanta su fila. ¡Quítalo pronto!' }],
  w8n1: [{ t: 'Las burbujeantes hacen pop en todo su alrededor.' }],
  w9n1: [{ t: 'Un pétalo hace pop en toda su columna.' }],
  w10n1: [{ t: '¡El Espacio! Al final te espera el CEO espacial.' }],
  // el Valle Arcoíris (región 2, tarea 902): las aspas nuevas, la primera vez de su mundo (y su página de la agenda)
  w13n1: [{ t: 'El aspa de hielo solo se rompe si la tocas.' }],
  w15n1: [{ t: 'El aspa larga llega hasta el final de sus diagonales.' }],
  w16n1: [{ t: 'El camaleón cambia: de aspa a cruz y vuelta.' }],
  // el Mundo Píxel (región 3, tarea 614; frases de docs/pop/region-3/reglas.md): el túnel y la moneda, la primera vez de cada mundo
  w21n1: [{ t: 'Esta fila da la vuelta por los lados.' }],
  w22n1: [{ t: 'Ahora todas las filas dan la vuelta.' }],
  w23n1: [{ t: 'Lo de arriba sale por abajo.' }],
  w24n1: [{ t: '¡Ningún borde! Todo da la vuelta.' }],
  w25n1: [{ t: '¡Moneda! Te regala un toque.' }],
  w26n1: [{ t: 'El tesoro sale al segundo golpe.' }],
  w27n1: [{ t: 'El aspa también cruza el borde.' }],
  w28n1: [{ t: '¡Más cohetes y pétalos que nunca!' }],
  // las piezas de los compañeros antes de su mundo (tarea 730, `pocas` de mundos/regiones/r03-mundo-pixel.js), la primera vez que salen
  pocas_aspa: [{ t: '¡Aspas! Hacen pop en las esquinas.' }],
  pocas_petalo: [{ t: '¡Vuelven los pétalos! Hacen pop en su columna.' }],
  pocas_cohete: [{ t: '¡Vuelven los cohetes! Levantan su fila.' }],
  pocas_aspaGrande: [{ t: '¡Aspa grande! Llega más lejos.' }],
  w29n1: [{ t: '¡Todo a la vez! Piensa cada toque.' }],
  w30n1: [{ t: '¡El rey te espera al final!' }],
  // el Espacio Profundo (región 4, tarea 745; js/comun/mundos/regiones/espacio.js): el planeta y los agujeros gemelos, la primera vez de cada mundo
  w31n1: [{ t: '¡Planeta! Tócalo, o su hueco: su anillo hace pop.' }],   // «su hueco»: el planeta fantasma (tarea 804)
  w32n1: [{ t: 'Más planetas. Busca dónde pillan más burbujas.' }],
  w33n1: [{ t: 'Ojo: algunas aguantan tres golpes.' }],
  w34n1: [{ t: '¡Agujeros gemelos! Entras por uno, sales por otro.' }],
  w35n1: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],
  w36n1: [{ t: 'Gominolas duras: tres golpes cada una.' }],
  w37n1: [{ t: 'Solo agujeros. Piensa por dónde sale la cruz.' }],
  w38n1: [{ t: '¡Todo mezclado! Planetas, agujeros, cohetes y pétalos.' }],
  w39n1: [{ t: 'Cada toque cuenta. Busca los planetas primero.' }],
  r4_planeta: [{ t: '¡Tu compañero salta a los planetas!' }],   // la primera vez que llevas a uno de los de planetas (ppTutorialesCompanerosR4, js/comun/mundos/habilidades-niveles.js; tarea 747)
  r4_agujero: [{ t: '¡Tu compañero salta junto a un agujero!' }],
  w40n1: [{ t: '¡El CEO de esta dimensión te espera al final!' }],
  // la regla de la Pesadilla del Valle Arcoíris (tarea 574, js/comun/mundos/pesadilla-lola.js): la primera vez de cada una; la manita señala una burbuja y brillan las que cambian
  pes_aspa: [{ t: '¡Aspa! Cambian las esquinas, no los lados.', toque: true }],
  pes_grande: [{ t: '¡Aspa grande! Llega a 2 casillas.', toque: true }],
  pes_larga: [{ t: '¡Aspa larga! Cambia toda la diagonal.', toque: true }],
  pes_damero: [{ t: 'Cada una es distinta: X es aspa, + es cruz.', toque: true }],
  pes_ocho: [{ t: '¡Aspa y cruz! Cambian las 8 de alrededor.', toque: true }],
  // alrededor del tablero (tarea 724, js/comun/dibujo/tablero-vida.js): las cositas y el compañero en todos los mundos; la tubería, en los píxel
  cositas: [{ t: '¡Toca las cositas del fondo! A veces dan monedas.' }],
  pixelTubo: [{ t: 'Tuberías: entra por una, sale por la otra.' }],
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723): la primera vez que entras con uno en el equipo (ppTutorialesEquipoR3, js/comun/mundos/habilidades-niveles.js)
  r3_teletransporte: [{ t: 'Con su botón, pasas una burbuja a otra fila.' }],
  r3_lag: [{ t: 'Su botón: el rival debe hacer 2 o más.' }],
  r3_encoger: [{ t: 'Su botón quita una burbuja a las filas largas.' }],
  r3_doblefila: [{ t: 'Su botón: este turno juegas en dos filas.' }],
  r3_pausa: [{ t: 'Su botón para la barra de estrellas un turno.' }],
  r3_fotosol: [{ t: 'Con su botón, ves la solución dos segundos.' }],
  r3_arranque: [{ t: 'Los toques buenos de la primera fila te salen gratis.' }],
  r3_guardar: [{ t: 'Su botón guarda. Púlsalo otra vez para volver.' }],
  r3_filasverdes: [{ t: 'Las filas verdes ya están bien.' }],
  r3_calorfrio: [{ t: 'Su barrita sube si vas bien y baja si no.' }],
  companeroAnima: [{ t: 'Tu compañero te da pistas. ¡Tócalo!' }],
  // el camino con vida del Mundo Píxel (tareas 718 a 721, js/comun/camino/camino-vida.js): al abrir un camino píxel la primera vez, al ver la moneda escondida o el compañero, y el premio de las 10 monedas
  caminoPixel: [{ t: '¡Este camino tiene secretos! Toca lo que flota.' }],
  caminoMoneda: [{ t: 'Cada mundo esconde una moneda. ¡Busca las 10!' }],
  caminoComp: [{ t: 'Tu compañero te espera junto al nivel 7.' }],
  monedasPixel: [{ t: '¡Las 10 monedas escondidas! Toma 100 monedas.' }],
  ayudas: [{ t: 'Abajo tienes ayudas. ¡No gastan toques!' }],
  ayudasDuelo: [{ t: 'Deshacer: vuelve atrás. Lupa: la jugada buena.' }],
  arcoiris: [{ t: '¡Un compañero en la burbuja arcoíris! Tócala primero.' }],   // tarea #354: dice que lleva un compañero dentro; tarea 420: «antes que las demás»
  escondidos: [{ t: 'Hay más compañeros escondidos en burbujas arcoíris.', encima: true, tira: true }],   // el primer rescate (Jardín 3), tarea #354
  trucoNim: [{ t: 'Truco: deja al rival filas iguales, por parejas.' }],
  despedidos: [{ t: 'En pesadilla tus compañeros no ayudan. ¡Solo tú!' }],
  popNuevo: [{ t: '¡Cada mundo que ganas te da su pop!', encima: true }],   // la biblioteca de pops (tarea 708, js/comun/pops/pops-ventanas.js)
  popsBiblioteca: [{ t: 'Haz pop con uno puesto: gana estrellas.', encima: true }],
  tienda: [{ t: 'Las perlas cuestan dinero de verdad. Si eres menor, pide permiso.', encima: true, abajo: true, bloquea: true }],   // precios honestos (tarea #177): este sí se lee antes de tocar
  sinCorazones: [{ t: 'Vuelve un corazón cada 30 minutos. ¡O llénalos aquí!', encima: true, abajo: true }],
  bote: [{ t: 'Los corazones de amigos esperan en el bote.', encima: true }],   // tarea 756
  invitar: [{ t: '¡Trae amigos! Nivel 10: premio para los dos.', encima: true }],   // tarea 756
  saltosGrande: [{ t: 'Tablero grande: tus compañeros tardan más en saltar.' }],   // tarea 699
  llenarDia: [{ t: 'Con monedas, solo una vez al día.', encima: true }],   // tarea 699
  regalo: [{ t: '¡Un regalo cada día! El del domingo es el mejor.', encima: true }],
  regaloSeguidos: [{ t: '¡Ven cada día! El día 7, regalo gordo.', encima: true }],   // días seguidos (tarea #383); el de arriba se va al quitar el regalo por día de la semana
  pase: [{ t: 'Pasa niveles nuevos y sube escalones con premio.', encima: true }],
  hucha: [{ t: 'La hucha se llena al pasar niveles. ¡Rómpela!', encima: true }],
  racha: [{ t: 'Gana sin fallar y empiezas con más toques.', encima: true }],
  equipoLleno: [{ t: 'Equipo lleno: elige quién descansa o compra un hueco.', encima: true }],
  // la raid entre todos (tarea 448; Pepins 28-11-2026: «Lola tendrá que hacer un tutorial»): un globo en cada momento, la primera vez
  raid: [{ t: '¡La RAID! Un tablero gigante que vaciamos entre todos.' }],   // al entrar (js/modos/raid/adaptadores/pantalla.js)
  raidCerca: [{ t: 'Haz pop aquí. Tus toques vuelven solos.' }],                 // al acercarte
  raidSinToques: [{ t: '¡Sin toques! Espera o pide ayuda a tus amigos.' }],      // al quedarte sin toques (js/modos/raid/adaptadores/sucesos.js)
  raidJefe: [{ t: '¡Baja el jefe CEO! Tócale para pegarle.' }],                  // cuando el CEO baja a pelear
  // las reglas 2 de la raid (tarea 626): cada cosa nueva la primera vez (js/modos/raid/aplicacion/consejos.js y adaptadores/sorpresa-vista.js)
  raidDeposito: [{ t: 'Caben 100 toques. Se llenan en una hora.' }],
  raidCaramelo: [{ t: 'El caramelo es duro: necesita 3 pops.' }],
  raidPinchos: [{ t: 'Pinchos: 2 toques con el dedo, gratis con ayuda.' }],
  raidCristal: [{ t: 'El cristal solo se rompe con tu dedo.' }],
  raidSorpresa: [{ t: '¡Una burbuja sorpresa! Siempre trae un regalito.' }],     // al cerrar la ventana de su premio
  raidHielo: [{ t: 'El hielo solo se rompe si lo tocas a él.' }],                // reglas 3 (tarea 656): la primera vez que se ve cada cosa
  raidBurbujeante: [{ t: '¡Perlas del mar! Hacen pop en todo su alrededor.' }],
  raidPetalo: [{ t: '¡Un pétalo! Hace pop hacia arriba y hacia abajo.' }],
  raidMolinillo: [{ t: '¡Un molinillo! Hace pop en diagonal.' }],
  raidCohete: [{ t: '¡Un cohete! Despega hacia los lados.' }],
  raidConcha: [{ t: '¡Una concha! Tiene una perlita: te da 1 toque.' }],
  // la carrera de globos (tarea 125; Pepins: «Lola lo explica todo»), al abrir su ventana la primera vez (js/comun/carrera/carrera-vista.js); lo demás lo narra dentro (carrera-narra.js)
  carrera: [{ t: '¡Carrera de globos! Los 5 primeros ganan premio.', encima: true }],
};
// ¿este globo deja la pantalla oscura y sin responder hasta pulsar su botón? (tarea #248). Desde la tarea 813 solo lo que pide respuesta
// (la tienda, que habla de dinero; la versión nueva; sin espacio): lo que se va solo deja jugar, y la manita espera el toque sin oscurecer.
const ppLolaBloquea = f => !f.toque && !PP_LOLA_SOLA.seVaSola(f);
// un toque en lo oscuro (no responde nada): el ¡VALE! salta para que se vea qué hay que pulsar (tarea #248)
function ppLolaSacude() {
  const caja = $pp('#pp-lola'), vale = $pp('#pp-lola-vale');
  if (!PP_LOLA.actual || caja.hidden || !ppLolaBloquea(PP_LOLA.actual)) return false;
  vale.classList.remove('pp-sacude'); void vale.offsetWidth; vale.classList.add('pp-sacude');
  return true;
}
// cola: lo que dice ahora y después; espera: consejos que salieron a mitad de un nivel o con Lola ocupada (se dicen en el siguiente momento libre)
const PP_LOLA = { cola: [], actual: null, espera: [] };
// ¿se está jugando un nivel ya empezado? (desde el primer toque hasta que acaba)
const ppLolaEnJuego = () => !!(PP_P && PP_P.T && !PP_P.T.hecho && PP_P.T.tocado && (PP_PANT.actual === 'sala' || PP_PANT.actual === 'duelo'));
function ppTutorial(k) {
  // ppPrimerosEspera: tarea #140. ppPrimerosDespues (tarea 684): en los niveles 1 a 3 de una partida nueva, un globo por nivel; lo demás no
  // se dice ni se guarda: lo vuelve a pedir su motivo más adelante (cada victoria, cada nivel, cada vez que se abre el camino)
  if (!PP_TUTO[k] || SAVE.tuto[k] || ppPrimerosEspera(k) || ppPrimerosDespues(k)) return;
  if (SAVE.sinConsejos) { fire('pp-lola-callada', k); return; }   // con los consejos apagados, la agenda de Lola lo apunta como página nueva (js/comun/agenda/agenda-juego.js, tarea 588)
  // un globo por momento. Los `encima` explican la ventana que se acaba de abrir: si Lola está ocupada, salen la próxima vez que se abra
  const ventana = !!PP_TUTO[k][0].encima, ocupada = !!PP_LOLA.actual || PP_LOLA.cola.length > 0;
  if (ventana ? ocupada : ocupada || ppLolaEnJuego()) { if (!ventana && !PP_LOLA.espera.includes(k)) PP_LOLA.espera.push(k); return; }
  SAVE.tuto[k] = true; ppGuarda();
  PP_LOLA.cola.push(...PP_TUTO[k]);
  if (!ppCortActiva()) ppLolaSiguiente();   // con la cortinilla del jefe puesta, Lola espera a que acabe (ppEmpiezaNivel)
}
// el principio de un nivel (lo llama ppEmpiezaNivel): Lola dice el ÚLTIMO consejo que esperaba, si no está hablando, y olvida los demás.
// Un consejo espera como mucho hasta el principio del nivel siguiente (tarea 813, Pepins 11-12-2026: jugando rápido se acumulaban y
// llegaban mundos después): el olvidado no se apunta como visto, así que vuelve cuando vuelva a pasar lo que explica, y la agenda lo
// apunta como página nueva (el aviso 'pp-lola-callada', js/comun/agenda/agenda-juego.js).
function ppLolaMomento() {
  const olvida = PP_LOLA.espera, k = olvida.pop(); PP_LOLA.espera = [];
  const libre = !ppLolaEnJuego() && !PP_LOLA.actual && !PP_LOLA.cola.length;
  if (k && !libre) olvida.push(k);
  for (const o of olvida) fire('pp-lola-callada', o);
  if (k && libre) ppTutorial(k);
}
// la cortinilla de duelo tapa la pantalla: lo que Lola estuviera diciendo se guarda para después (Pepins, 16-11-2026, tarea #71)
function ppLolaAparca() {
  if (!PP_LOLA.actual) return;
  PP_LOLA.cola.unshift(PP_LOLA.actual); PP_LOLA.actual = null; $pp('#pp-lola').hidden = true; PP_LOLA_RELOJ.para();
}
function ppLolaSiguiente() {
  const caja = $pp('#pp-lola'), f = PP_LOLA.cola.shift();
  PP_LOLA.actual = f || null;
  if (!f) { caja.hidden = true; PP_LOLA_RELOJ.para(); return; }
  const sola = PP_LOLA_SOLA.seVaSola(f);   // se quita sola: sin ¡VALE! ni «Saltar» (tarea 813)
  const cara = $pp('#pp-lola-cara'); cara.innerHTML = ''; cara.appendChild(ppMiniatura('sl-lola', f.centro ? 140 : 92));
  ppEventoGorroLola(cara);   // en Navidad, con gorro (js/comun/evento/evento-pantalla.js)
  $pp('#pp-lola-texto').textContent = f.ya ? f.t : tr(f.t);   // ya: llega traducido (ppLolaDice)
  $pp('#pp-lola-vale').textContent = tr(f.vale || '¡VALE!'); $pp('#pp-lola-vale').hidden = !!f.toque || sola;   // vale: otro botón (¡Estrenar!, tarea 729)
  $pp('#pp-lola-vale').classList.toggle('pp-lola-rosa', !!f.vale);   // ese otro botón, rosa (Pepins 09-12-2026)
  // los estrenos traen regalo: no se saltan. luego: en vez de «Saltar», un botón que solo cierra este globo (tarea 729)
  const saltar = $pp('#pp-lola-saltar'); saltar.textContent = tr(f.luego || 'Saltar'); saltar.hidden = sola || (!!f.ya && !f.luego);
  // con botón no se puede tocar nada más hasta pulsarlo (Pepins, 19-11-2026: así sabes que lo has leído); sale encima de las ventanas
  caja.classList.toggle('pp-encima', !!f.encima || !f.toque); caja.classList.toggle('pp-bloquea', ppLolaBloquea(f)); caja.classList.toggle('pp-sola', sola);
  // centro: ventana grande en el medio con título en vez de «Lola» (la versión importante, tarea 777: Pepins 14-12-2026, opción A)
  caja.classList.toggle('pp-centro', !!f.centro); $pp('#pp-lola-nombre').textContent = f.titulo || tr('Lola');
  caja.classList.toggle('pp-abajo', !!f.abajo); caja.classList.toggle('pp-tira', !!f.tira);   // dónde va sobre una ventana: abajo (la tienda) o en una tira fina arriba (la victoria); tarea 477: que no tape títulos ni la X
  caja.hidden = false; caja.classList.remove('pp-entra'); void caja.offsetWidth; caja.classList.add('pp-entra');
  play('ppPista');
  caja.onclick = PP_LOLA_RELOJ.toca; PP_LOLA_RELOJ.empieza(sola ? f : null);   // tocar el globo lo quita antes
}
// la frase que espera a que toques una burbuja
function ppLolaToque() { if (PP_LOLA.actual && PP_LOLA.actual.toque) ppLolaSiguiente(); }
function ppLolaCierra() { PP_LOLA.cola = []; PP_LOLA.actual = null; PP_LOLA_RELOJ.para(); const c = $pp('#pp-lola'); if (c) c.hidden = true; }
// «Saltar»: Lola se calla y no da más consejos (se encienden otra vez en Opciones). Lo que quedaba por decir se olvida.
function ppLolaSalta() {
  SAVE.sinConsejos = true; ppGuarda();
  PP_LOLA.espera = []; PP_LOLA.cola = PP_LOLA.cola.filter(f => f.ya);   // los estrenos que esperaban, sí
  ppLolaSiguiente();
}

;
// Fans of Pop · LOLA SE VA SOLA, el reloj (tarea 813; reglas en lola-sola-reglas.js): el globo que no pide respuesta se queda su tiempo
// y se va solo, sin que se vea cuánto le queda (Pepins 11-12-2026: el tiempo es secreto, sin barrita). Tocarlo lo quita antes, y el consejo de un nivel se va en cuanto el nivel se acaba.
// El tiempo solo corre mientras se ve: con una ventana encima (Lola espera escondida, css/lola.css) o con la app en segundo plano, se para.
'use strict';
const PP_LOLA_RELOJ = (() => {
  const PASO_MS = 100, SALIDA_MS = 250;
  let f = null, nivel = null, queda = 0, id = 0, antes = 0;
  const caja = () => $pp('#pp-lola');
  const jugando = () => (PP_P && PP_P.T && !PP_P.T.hecho ? PP_P.T : null);   // el nivel que se está jugando, si hay uno
  const seVe = c => !c.hidden && !document.hidden && getComputedStyle(c).visibility === 'visible';
  function para() { clearInterval(id); id = 0; f = null; }
  // se va: baja con su animación y entra lo siguiente que tenga que decir Lola
  function vete() {
    const era = f, c = caja(); para();
    if (!era || PP_LOLA.actual !== era) return;
    c.classList.add('pp-lola-sale');
    setTimeout(() => { c.classList.remove('pp-lola-sale'); if (PP_LOLA.actual === era) ppLolaSiguiente(); }, SALIDA_MS);
  }
  function tic() {
    const ahora = performance.now(), paso = ahora - antes; antes = ahora;
    if (PP_LOLA.actual !== f) { para(); return; }
    nivel = nivel || jugando();   // el nivel puede empezar con el globo ya fuera (el de los corazones amarillos sale antes)
    if (PP_LOLA_SOLA.acabaConElNivel(f, nivel)) { vete(); return; }
    if (!seVe(caja())) return;
    queda -= paso;
    if (queda <= 0) vete();
  }
  // frase: el globo que acaba de salir; null si no se va solo (para el reloj)
  function empieza(frase) {
    para();
    if (!frase) return;
    f = frase; nivel = jugando(); queda = PP_LOLA_SOLA.ms($pp('#pp-lola-texto').textContent); antes = performance.now();
    id = setInterval(tic, PASO_MS);
  }
  // tocar el globo lo quita antes (solo los que se van solos)
  function toca() { if (f && PP_LOLA.actual === f) vete(); }
  return Object.freeze({ empieza, para, toca });
})();

;
// Fans of Pop · Lola cuenta que la versión nueva de la app ya está bajada (tarea 729, ADR 372, opción C que eligió Pepins el 09-12-2026):
// «¡Ya tengo la versión nueva! Toca para estrenarla.» con ¡Estrenar! (reinicia en la nueva, ACTUALIZAR.instalar de core) y Luego (lo vuelve a
// contar la próxima vez que se abra la app). Lo avisa core (core/js/sistema/actualizar.js) con el hook 'actualizacion-lista'.
// VERSIÓN IMPORTANTE (tarea 777, ADR 391): hook 'actualizacion-obligatoria'. Lola dice que hay que actualizar, sin «Luego» y con un solo botón, ¡Actualizar ya!, que
// abre la pantalla de Google (ACTUALIZAR.actualizarYa). Mientras sea obligatoria no se da nunca por dicha: si el globo se cierra (atrás, otra pantalla) o el
// jugador cierra la pantalla de Google, Lola lo vuelve a pedir en la portada o el camino. Si Google no puede, se suelta y se juega.
// Solo en la portada o en el camino, nunca jugando (sala, duelo, memoria, raid): espera hasta que se vuelva a uno de los dos. Si otra pantalla
// vacía la cola de Lola antes de que lo diga (ppLolaCierra), lo vuelve a poner.
'use strict';
const PP_ACTUALIZA = {
  CALMA: ['titulo', 'mapa'],
  espera: null, frase: null, dicha: false, obligar: false, abriendo: false,
  // ¿qué toca ahora? 'dicha' (ya se enseñó), 'esperar' (Lola en cola, o jugando) o 'decir'
  paso: (pantalla, frase, actual, cola) => {
    if (frase && actual === frase) return 'dicha';
    if (frase && cola.includes(frase)) return 'esperar';
    return PP_ACTUALIZA.CALMA.includes(pantalla) ? 'decir' : 'esperar';
  },
};
// sin «luego»: no se puede saltar. Mientras se abre la pantalla de Google no se vuelve a poner el globo.
// En una ventana grande en el centro con título (centro, Pepins 14-12-2026: el globo de abajo se quedaba pequeño para algo que bloquea).
PP_ACTUALIZA.fraseObligar = () => ({ titulo: tr('¡Versión nueva importante!'), t: tr('Actualiza para seguir jugando.'), centro: true, ya: true, encima: true, bloquea: true,
  vale: '¡Actualizar ya!', alVale: () => { PP_ACTUALIZA.abriendo = true; return ACTUALIZAR.actualizarYa().then(PP_ACTUALIZA.tras); } });
// lo que dijo Google: 'aceptada' (se reinicia sola: no se vuelve a pedir), 'cerrada' (se vuelve a pedir) o 'fallo' (se suelta y se juega)
PP_ACTUALIZA.tras = res => {
  if (res === 'aceptada') return;
  PP_ACTUALIZA.abriendo = false; PP_ACTUALIZA.frase = null;
  if (res === 'fallo') { PP_ACTUALIZA.obligar = false; PP_ACTUALIZA.dicha = true; clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; }
};
function ppLolaActualizaMira() {
  if (PP_ACTUALIZA.abriendo) return;
  const paso = PP_ACTUALIZA.paso(PP_PANT.actual, PP_ACTUALIZA.frase, PP_LOLA.actual, PP_LOLA.cola);
  if (paso === 'dicha') {   // la obligatoria nunca se da por dicha: sigue mirando por si se cierra el globo
    if (!PP_ACTUALIZA.obligar) { clearInterval(PP_ACTUALIZA.espera); PP_ACTUALIZA.espera = null; PP_ACTUALIZA.dicha = true; }
    return;
  }
  if (paso !== 'decir') return;
  PP_ACTUALIZA.frase = PP_ACTUALIZA.obligar ? PP_ACTUALIZA.fraseObligar() : { t: tr('¡Ya tengo la versión nueva! Toca para estrenarla.'), ya: true, encima: true,
    bloquea: true, vale: '¡Estrenar!', luego: 'Luego', alVale: () => ACTUALIZAR.instalar() };
  PP_LOLA.cola.push(PP_ACTUALIZA.frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
}
function ppLolaActualiza() {
  if (PP_ACTUALIZA.espera || PP_ACTUALIZA.dicha) return;
  ppLolaActualizaMira();
  PP_ACTUALIZA.espera = setInterval(ppLolaActualizaMira, 1000);
}
if (typeof hook === 'function') hook('actualizacion-obligatoria', () => { PP_ACTUALIZA.obligar = true; PP_ACTUALIZA.dicha = false; ppLolaActualiza(); return 'lola'; });
if (typeof hook === 'function') hook('actualizacion-lista', () => { ppLolaActualiza(); return 'lola'; });   // devolver texto le dice a core que el juego lo cuenta (sin hook: los tests)
if (typeof module !== 'undefined') module.exports = PP_ACTUALIZA;

;
// Fans of Pop · QUÉ HACE CADA COMPAÑERO DE «TU EQUIPO» (tarea #142, ADR 157; Pepins, 19-11-2026, opción A del boceto
// https://claude.ai/artifact/APbjnsgcVXYWqkoNjWjFmD): en un nivel, tocar un hueco del panel de abajo abre un bocadillo encima con su
// nombre, sus estrellas, su habilidad, qué hace y cuándo actúa (qué llena su barra). No para el nivel: se quita al tocarlo otra vez, al
// tocar el tablero (ese toque cuenta) o solo a los 5 segundos. La primera vez que se ve el equipo, Lola avisa de que se puede tocar.
// PP_EXPLICA (la frase de «cuándo actúa») es pura; lo demás, la pantalla.
'use strict';
const PP_EXPLICA = Object.freeze({
  // `fx`: lo que hace (ppFxDe); `c`: { lo (pesadilla), usado (ya no le quedan ayudas en esta pesadilla), veces (las que ayuda en cada
  // nivel: 2 con Linterna, Marcha atrás o Volteo a 5 estrellas), carga (pops acumulados) }.
  // Devuelve { texto (clave de tr), datos (para tr), barra: 'rosa' | 'azul' | null }
  cuando(fx, c) {
    if (c.lo && c.usado) return { texto: 'Ya te ha ayudado en este nivel.', datos: {}, barra: null };
    if (c.lo) return { texto: c.veces > 1 ? 'Te ayuda {n} veces en cada nivel de Pesadilla.' : 'Te ayuda una vez en cada nivel de Pesadilla.', datos: { n: c.veces }, barra: null };
    if (fx.salta) return { texto: 'La barra rosa se llena con cada pop. Faltan {n} para saltar.', datos: { n: Math.max(1, fx.salta - (c.carga || 0)) }, barra: 'rosa' };
    if (fx.combo) return { texto: 'La barra azul sube con 3 pops o más. Actúa con COMBO x{n}.', datos: { n: fx.combo }, barra: 'azul' };
    return { texto: 'Sin barra: actúa solo cuando le toca.', datos: {}, barra: null };
  },
});
const PP_EXP = { k: -1, reloj: null };
// ¿se puede tocar el panel ahora? En un nivel, en pesadilla o en un duelo del camino (tarea 343), con el panel a la vista y sin ganar aún:
// ganado, el cartel de «¡Toques extra!» tapa los toques y el bocadillo no se podría cerrar (reporte de Pepins, 05-12-2026)
const ppExplicaVale = () => PP_PANT.actual === 'sala' && !!PP_P && !!PP_P.T && !PP_P.T.hecho;
// el hueco del equipo que hay en (lx, ly) del lienzo lógico, o -1
function ppExplicaHuecoEn(lx, ly) {
  const T = PP_P.T, eq = ppEquipoNivel(T.d), m = 48 * ppEscalaEquipo();
  for (let k = 0; k < eq.length; k++) {
    const [x, y] = ppHuecoEquipo(k, T.n);
    if (Math.abs(lx - x) <= m && Math.abs(ly - y) <= m + 20) return k;   // +20: el nombre de debajo también cuenta
  }
  return -1;
}
// lo llama el toque del lienzo (js/principal.js). true si el toque era para el panel; si no, cierra el bocadillo y sigue el juego
function ppExplicaToque(lx, ly) {
  if (!ppExplicaVale()) { ppExplicaCierra(); return false; }
  const k = ppExplicaHuecoEn(lx, ly);
  if (k < 0) { ppExplicaCierra(); return false; }
  if (ppPulsarToca(ppEquipoNivel(PP_P.T.d)[k], k)) { ppExplicaCierra(); play('select'); return true; }   // nueva dificultad: uno listo se activa
  if (k === PP_EXP.k) ppExplicaCierra(); else ppExplicaAbre(k);
  play('select');
  return true;
}
function ppExplicaCierra() {
  clearTimeout(PP_EXP.reloj); PP_EXP.k = -1;
  const b = $pp('#pp-explica'); if (b) b.remove();
}
function ppExplicaAbre(k) {
  ppExplicaCierra();
  const T = PP_P.T, id = ppEquipoNivel(T.d)[k], d = ppSlimeDe(id), [x, y] = ppHuecoEquipo(k, T.n);
  const est = (ppCole().tiene[id] || { est: 1 }).est;
  const c = ppPulsarAyuda(id, T) || PP_EXPLICA.cuando(ppFxNivel(id), { lo: T.lo, usado: !!T.habP && !ppHabLeQueda(T, id), veces: PP_HAB.usosDe(ppFxDe(id), PP_HAB_USOS_LO), carga: PP_P.carga[id] });
  const b = document.createElement('div');
  b.id = 'pp-explica'; b.style.top = Math.round(y - 50 * ppEscalaEquipo()) + 'px'; b.style.setProperty('--pp-flecha', Math.round(x) + 'px');
  b.innerHTML = `<h3>${tr(d.pasiva)} <span class="pp-explica-modo">${tr(T.lo ? 'Pesadilla' : T.nim ? 'Duelos' : 'Niveles')}</span></h3>
    <p><b>${tr(d.nombre)}</b> <span class="pp-explica-est">${'★'.repeat(est)}<i>${'★'.repeat(5 - est)}</i></span></p>
    <p>${c.hace ? tr(c.hace.texto, c.hace.datos) : tr(d.texto)}</p>
    <p class="pp-explica-cuando">${c.barra ? `<span class="pp-explica-barra pp-${c.barra}"></span>` : ''}${tr(c.texto, c.datos)}</p>
    <small>${tr('Toca otra vez para cerrar')}</small>`;
  $pp('#pp-ui').appendChild(b);
  PP_EXP.k = k; PP_EXP.reloj = setTimeout(ppExplicaCierra, 5000);
}
// el aviso de Lola, la primera vez que se ve el equipo en un nivel (lo pide ppTutorialesNivel, js/comun/partida/partida.js)
PP_TUTO.equipoToca = [{ t: '¡Toca a tus compañeros para ver qué hacen!' }];
function ppExplicaTutorial(d) { if (!d.nim && ppEquipoNivel(d).length) ppTutorial('equipoToca'); }

;
// Fans of Pop · PANTALLA DE VICTORIA, las reglas sin dibujo (Pepins, 19-11-2026: «he visto esta y es mucho mejor que la nuestra»):
// la nota según las estrellas, las casillas de datos del nivel (toques, mínimo, tiempo, intento), la frase de debajo y la cuenta de
// las monedas que suben. Sin reloj, azar, SAVE ni DOM: todo entra por parámetro. La pantalla está en js/comun/victoria/pantalla-victoria.js.
'use strict';
// Los fondos de cada nota: arriba (c1), abajo (c2), el panel y si va en degradado de arriba abajo (lineal) o en círculo
const pvFondo = (nombre, c1, c2, panel, lineal = false, tinta = null) => Object.freeze({ nombre, c1, c2, panel, lineal, tinta });
const PP_VIC_FONDOS = Object.freeze([
  // sin toques: tonos fríos (Pepins, 19-11-2026, boceto de la 2.ª vuelta: «derrota en tonos fríos»; antes melocotón, casi naranja)
  Object.freeze([pvFondo('hielo', '#e3f3ff', '#6fa6dc', 'rgba(30, 80, 150, 0.36)'), pvFondo('turquesa-frio', '#dcfaf6', '#5fb8c8', 'rgba(15, 90, 110, 0.36)')]),
  Object.freeze([pvFondo('cielo-suave', '#d6f0ff', '#7cbdf0', 'rgba(20, 80, 160, 0.34)'), pvFondo('menta-suave', '#d9fbe9', '#7fd6b4', 'rgba(10, 110, 90, 0.34)'),
    pvFondo('crema-rosa', '#fff4dc', '#ffb8d8', 'rgba(180, 60, 110, 0.32)', true)]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff7cbc', 'rgba(196, 40, 120, 0.38)'), pvFondo('cielo', '#b8e6ff', '#4b9fe6', 'rgba(15, 70, 160, 0.38)'),
    pvFondo('menta', '#c8fae1', '#3dbf98', 'rgba(10, 110, 90, 0.38)')]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff6eb5', 'rgba(196, 40, 120, 0.38)'), pvFondo('azul-cielo', '#8cd7ff', '#1e64c8', 'rgba(10, 60, 150, 0.40)'),
    pvFondo('rosa-azul', '#ffbee1', '#78beff', 'rgba(255, 255, 255, 0.36)', true), pvFondo('menta', '#c8fae1', '#28b48c', 'rgba(10, 110, 90, 0.38)')]),
]);
// El fondo propio de un mundo (por su PP_MUNDOS[m].fondo), que manda sobre el del azar al ganar: el Espacio, un cielo de noche a juego
// con su marco azul oscuro (tarea 467, Pepins 30-11-2026: «el marquito espacial no concuerda con nada y todo rosa el fondo»)
// Los demás mundos (tarea 475, Pepins 30-11-2026: los marcos «no combinan con nada»): un fondo claro que acaba en el color de su marco
// (PP_VIC_MARCOS, js/comun/victoria/victoria-marco.js), el panel blanco translúcido y, como sobre él no se lee el blanco, la `tinta` oscura del mundo
// para la frase y las monedas. Ni naranja ni lila.
const PP_VIC_PANEL_CLARO = 'rgba(255, 255, 255, 0.55)';
const pvFondoMundo = (nombre, c1, c2, tinta) => pvFondo(nombre, c1, c2, PP_VIC_PANEL_CLARO, false, tinta);
const PP_VIC_FONDO_MUNDO = Object.freeze({
  'fondo-jardin': pvFondoMundo('jardin', '#f1ffe6', '#7bd88f', '#2f7a43'),
  'fondo-pasteleria': pvFondoMundo('pasteleria', '#fff3f8', '#ff8fc0', '#b03a78'),
  'fondo-heladeria': pvFondoMundo('heladeria', '#f0fffc', '#8fe3d8', '#23796e'),
  'fondo-playa': pvFondoMundo('playa', '#f0fdff', '#4fd1e8', '#14708a'),
  'fondo-feria': pvFondoMundo('feria', '#fffbe6', '#ffd04d', '#8a5f00'),
  'fondo-nubes': pvFondoMundo('nubes', '#f5fbff', '#9fd4ff', '#2c6aa8'),
  'fondo-bosque': pvFondoMundo('bosque', '#f3ffe6', '#8ccf6a', '#3a6e22'),
  'fondo-mar': pvFondoMundo('mar', '#eef9ff', '#4fb8f0', '#17558f'),
  'fondo-sakura': pvFondoMundo('sakura', '#fff3f8', '#ffb0cf', '#a8436e'),
  'fondo-espacio': pvFondo('noche', '#6f9bff', '#16236e', 'rgba(15, 25, 90, 0.42)'),
});
const PP_VICTORIA = Object.freeze({
  // la palabra grande de arriba: 3 estrellas, perfecto; 2, genial; 1, superado
  nota(estrellas) { return estrellas >= 3 ? 'perfecto' : estrellas === 2 ? 'genial' : 'superado'; },
  // segundos como 0:08 o 12:40 (nunca negativo ni con decimales)
  reloj(seg) {
    const s = Math.max(0, Math.floor(Number(seg) || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  // Las casillas de datos. `r` = { duelo, toques, minimo, piensa, porEstrella, seg, intento }. En un duelo no hay toques ni mínimo: sale lo que has
  // pensado en tus turnos (`piensa`, lo que ha bajado la barra de estrellas; tarea 798).
  datos(r) {
    const propias = r.duelo ? [['piensa', PP_VICTORIA.reloj(r.piensa)]] : [['toques', String(r.toques)], ['minimo', String(r.minimo)]];
    const todas = propias.concat([['tiempo', PP_VICTORIA.reloj(r.seg)], ['intento', String(Math.max(1, r.intento || 1))]]);
    return Object.freeze(todas.map(([clave, valor]) => Object.freeze({ clave, valor })));
  },
  // La frase de debajo de las casillas: el piropo si lo has bordado, o qué hace falta para las 3 estrellas
  frase(r) {
    if (r.duelo) return Object.freeze((r.piensa || 0) < r.porEstrella ? { clave: 'rapido' } : { clave: 'enMenos', t: PP_VICTORIA.reloj(r.porEstrella) });
    return Object.freeze(r.toques <= r.minimo ? { clave: 'minimo' } : { clave: 'faltan', n: r.minimo });
  },
  // Cuánta fiesta lleva cada nota: trocitos de confeti y destellos alrededor de las estrellas (Pepins, 19-11-2026: «que sea una
  // fiesta conseguir 3 estrellas»; «más fiesta», 19-11). `oleadas`: cuántas tandas de confeti caen. Con 0 estrellas (sin toques) no hay fiesta: solo unas burbujitas tranquilas.
  fiesta(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return Object.freeze([{ confeti: 0, oleadas: 0, brillos: 0, burbujas: 6 }, { confeti: 0, oleadas: 0, brillos: 3, burbujas: 6 }, { confeti: 24, oleadas: 1, brillos: 6, burbujas: 0 },
      { confeti: 70, oleadas: 3, brillos: 16, burbujas: 0 }][n]);
  },
  // Lo que llevas hecho al quedarte sin toques: burbujas explotadas de las que había (para la barra de «¡Casi!»)
  progreso(quedan, total) {
    const t = Math.max(0, Math.floor(total || 0)), q = Math.min(t, Math.max(0, Math.floor(quedan || 0)));
    return Object.freeze({ hechas: t - q, total: t, pct: t ? Math.round((t - q) * 100 / t) : 0 });
  },
  // Las estrellas en texto para compartir el resultado: ★ ganadas y ☆ las que faltan
  estrellasTexto(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return '★'.repeat(n) + '☆'.repeat(3 - n);
  },
  // El fondo de la pantalla: al azar entre los colores de su nota (Pepins, 19-11-2026: «al azar, pero distinto por nota»; nada de
  // naranja ni lila). `azar` es un número de 0 a 1 que pone la pantalla; aquí no se tira ningún dado. `mundo`: el fondo del mundo del
  // nivel (PP_MUNDOS[m].fondo); si tiene fondo propio (PP_VIC_FONDO_MUNDO) y se ha ganado, ese. Sin toques, siempre los fríos.
  // `pintados`: si se ven los marcos pintados (siempre en el juego); los fondos claros (con tinta) se hicieron para ellos y sin ellos no salen.
  fondo(estrellas, azar, mundo, pintados = true) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0))), lista = PP_VIC_FONDOS[n];
    const propio = n > 0 && Object.hasOwn(PP_VIC_FONDO_MUNDO, mundo) ? PP_VIC_FONDO_MUNDO[mundo] : null;
    if (propio && (pintados || !propio.tinta)) return propio;
    const k = Math.min(lista.length - 1, Math.max(0, Math.floor((Number(azar) || 0) * lista.length)));
    return lista[k];
  },
  // La fiesta de toques sobrantes (Pepins, 19-11-2026, como el «Sugar Crush»): cuántos toques te sobran y cuántas monedas dan.
  // `cfg` = { porToque, tope } (PP_CFG.sobrantes, js/comun/partida/ajustes.js). Las monedas no pasan del tope, pero la fiesta hace pop con todos.
  sobrantes(limite, toques, cfg) {
    const n = Math.max(0, Math.floor(Number(limite) || 0) - Math.max(0, Math.floor(Number(toques) || 0)));
    const por = Math.max(0, Math.floor(Number(cfg && cfg.porToque) || 0)), tope = Math.max(0, Math.floor(Number(cfg && cfg.tope) || 0));
    return Object.freeze({ toques: n, monedas: Math.min(tope, n * por) });
  },
  // Las monedas que suben de 0 a `total`: lo que se ve con `k` de 0 (empieza) a 1 (acaba); frena al final y siempre acaba en el total
  cuenta(total, k) {
    const f = Math.min(1, Math.max(0, k));
    return Math.round(total * (1 - (1 - f) * (1 - f) * (1 - f)));
  },
});

;
// Fans of Pop · PANTALLA DE VICTORIA, el dibujo (Pepins, 19-11-2026: «más grande, más cozy, más destellos, que sea una fiesta
// conseguir 3 estrellas, y para 1, 2 o 0 también hay que hacer algo»). La cabecera que comparten «nivel superado», el rescate y
// «mundo superado» (js/comun/pantallas/pantallas.js): rayos, destellos, las tres estrellas que caen con su campanita, la nota (¡Perfecto!, ¡Genial!,
// ¡Superado!) sobre el fondo y, debajo, un panel con las casillas de datos, la frase y las monedas que suben contando (Pepins,
// 19-11-2026: «lo quiero como la captura»). Los botones grandes van fuera del panel. Con 0 estrellas (sin
// toques), la misma pantalla en tranquilo: «¡Casi!» y cuánto te faltaba. Los botones y la fiesta, en js/comun/victoria/victoria-botones.js.
// Las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_NOTA = { perfecto: '¡Perfecto!', genial: '¡Genial!', superado: '¡Superado!' };
const PP_VIC_ROTULO = { toques: 'Toques', minimo: 'Mejor marca', piensa: 'Tu tiempo', tiempo: 'Tiempo', intento: 'Vez' };
const PP_VIC_CUENTA = 0.8;   // segundos que tardan las monedas en subir
// el reloj del nivel: solo corre mientras se puede jugar (ni con la cortinilla, ni con Lola hablando, ni con una ventana, ni en pausa)
function ppVictoriaReloj(T, dt) {
  if (T.hecho || T.parado || ppCortActiva() || PP_LOLA.actual || !$pp('#pp-modal').hidden) return;
  T.seg = (T.seg || 0) + dt;
}
// ¿tapa el tablero la ventana de victoria o de «sin toques»? Su velo es opaco y lo cubre todo (css/victoria.css), así que el bucle
// (ppFotograma, js/principal.js) no pinta el tablero mientras tanto (tarea 473). Con otra ventana encima (la Tienda), se vuelve a ver
function ppVictoriaTapa() {
  return !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-gana');
}
// lo que la pantalla necesita saber del nivel recién ganado
function ppVictoriaResumen(T) {
  const b = T.nim && T.nim.barra;   // la barra de estrellas del duelo (js/comun/nim/duelo-estrellas.js)
  return { duelo: !!T.nim, toques: T.toques, minimo: T.minimo, piensa: b ? b.gastado : 0, porEstrella: b ? b.seg : 60, seg: T.seg || 0, intento: T.intento || 1 };
}
function ppVictoriaFrase(r) {
  const f = PP_VICTORIA.frase(r);
  if (f.clave === 'minimo') return tr('¡Con los toques justos!');
  if (f.clave === 'rapido') return tr('¡Rapidísimo!');
  if (f.clave === 'enMenos') return tr('Las 3 estrellas: en menos de {t}', { t: f.t });
  return f.n === 1 ? tr('Las 3 estrellas: en 1 toque') : tr('Las 3 estrellas: en {n} toques', { n: f.n });
}
function ppVictoriaDatos(r) {
  return '<div class="pp-vic-datos">' + PP_VICTORIA.datos(r).map(d => `<div class="pp-vic-dato"><small>${tr(PP_VIC_ROTULO[d.clave])}</small><b>${d.valor}</b></div>`).join('') + '</div>';
}
// las monedas del nivel (suben contando) con el compañero celebrando al lado y el hueco del botón de doblarlas; debajo, de dónde
// salen (nivel y toques de sobra); y, si toca, el cofre de siempre (2.ª vuelta, tarea #157)
// `corta`: sin el desglose (tarea 684)
function ppVictoriaPremio(T, corta = false) {
  const p = T.premio;
  if (!p) return '';
  const monedas = p.monedas ? `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, true)}<p class="pp-premio pp-vic-premio">+<span class="pp-precio">${ppIcono('i-moneda', 40)}<span class="pp-vic-cuenta" data-total="${p.monedas}">0</span></span></p><span class="pp-vic-doble-hueco"></span></div>`
    + (corta ? '' : `<div class="pp-vic-premio-fila pp-vic-fila-baja">${ppVicDesglose(p)}</div>`) : '';
  return monedas + ppPremioHtml({ monedas: 0, cofre: p.cofre, perlas: p.perlas });
}
// la parte de arriba: rayos, destellos, estrellas, el nivel y la palabra grande
function ppVictoriaCabeza(clase, estrellas, nivel, palabra) {
  return `<div class="pp-vic pp-vic-${clase}"><div class="pp-vic-rayos"></div><div class="pp-vic-brillos"></div>${ppEstrellasHtml(estrellas)}`
    + `<p class="pp-vic-nivel">${nivel || ''}</p><h2>${palabra}</h2></div>`;
}
// La ventana entera de victoria. `titulo`: si no se pasa, la nota según las estrellas.
// En los niveles 1 y 2 de una partida nueva, la CORTA (tarea 684): estrellas, datos y monedas, sin vídeo, racha, pase, compartir ni tienda.
function ppVictoriaHtml(T, titulo) {
  const r = ppVictoriaResumen(T), nota = PP_VICTORIA.nota(T.estrellas), cabeza = ppVictoriaCabeza(nota, T.estrellas, T.titulo, titulo || tr(PP_VIC_NOTA[nota]));
  if (ppVictoriaEsCorta(T)) return cabeza + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}${ppVictoriaPremio(T, true)}</div>`;
  return cabeza
    + `<div class="pp-vic-panel">${ppVictoriaDatos(r)}<p class="pp-vic-frase">${ppVictoriaFrase(r)}</p>${ppVictoriaPremio(T)}${ppVicExtras(T)}${ppFeriaLinea(T)}${ppEventoLinea(T)}${PP_CARRERA_JUEGO.linea(T)}${ppPaseLinea(T)}${ppComboLinea(T)}</div>`;
}
// ¿victoria corta? (ppPrimerosCorta, js/comun/pantallas/primeros-pasos-juego.js; las reglas, en primeros-pasos.js)
const ppVictoriaEsCorta = T => ppPrimerosCorta(T);
// un número que sube de `desde` a `hasta` en `seg` segundos, esperando `retraso` ms; frena al final
function ppVicCuenta(el, desde, hasta, seg = PP_VIC_CUENTA, retraso = 500) {
  if (!el) return;
  const t0 = performance.now() + retraso;
  const paso = ahora => {
    if (!el.isConnected) return;
    const k = (ahora - t0) / (seg * 1000);
    el.textContent = PP_BARRA_REGLAS.cifra(desde + PP_VICTORIA.cuenta(hasta - desde, k));   // con los puntos de los miles, como la barra (tarea #373)
    if (k < 1) requestAnimationFrame(paso);
  };
  el.textContent = PP_BARRA_REGLAS.cifra(desde); requestAnimationFrame(paso);
}
// Al volver de la Tienda (u Opciones o pausa) la ventana se dibuja otra vez: lo de entrada se salta hasta el final y lo que se repite (el
// compañero que brinca, el botón que late, los destellos) sigue a su ritmo de siempre, sin esperar su retraso (tarea #261: acortar la
// duración con CSS lo aceleraba 100 veces)
function ppVictoriaQuieta(t) {
  void t.offsetWidth;   // que las animaciones ya existan
  for (const a of t.getAnimations({ subtree: true })) {
    const c = a.effect.getComputedTiming();
    if (c.iterations === Infinity) a.currentTime = c.delay; else a.finish();
  }
}
// Lo que se mueve al abrir la ventana `t`: una campanita por estrella, la fiesta y las monedas subiendo.
// Al volver de la tienda (`T.vicVista`) ya no se repite: se ve todo como quedó.
function ppVictoriaAnima(t, T) {
  t.classList.add('pp-gana', 'pp-gana-' + Math.max(0, Math.min(3, T.estrellas || 0)));
  const palabra = t.querySelector('.pp-vic h2');
  if (palabra) palabra.dataset.brillo = palabra.textContent;   // la copia que hace de resplandor con 3 estrellas (css/victoria.css, tarea 473)
  const cuenta = t.querySelector('.pp-vic-cuenta');
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (T.vicVista) { ppVictoriaQuieta(t); if (cuenta) cuenta.textContent = ganado; return; }
  T.vicVista = true;
  play('ppEstrellas', T.estrellas);
  if (T.estrellas >= 3) setTimeout(() => play('ppVictoria'), 1250);
  ppVictoriaFiesta(t, T.estrellas);
  ppVicCuenta(cuenta, 0, ganado);
  ppVicVuela(t, SAVE.monedas - ganado, ganado);   // y vuelan a la barra de arriba (js/comun/victoria/victoria-panel.js)
}
// abre una ventana de victoria con la cabecera y `extra` debajo (el texto del rescate o del mundo nuevo).
// `opc.vuelta`: la función que vuelve a abrir esta ventana al salir de la tienda; `opc.mapa`: si lleva el botón de ir al mapa.
function ppAbreVictoria(extra = '', ancha = false, titulo, opc = {}) {
  const T = PP_P.T, t = ppAbre(ppVictoriaHtml(T, titulo) + extra, ancha);
  const ganado = T.premio ? (T.premio.monedas || 0) * (T.doblado ? 2 : 1) : 0;
  if (!T.vicVista) T.vicFondo = ppVicFondo(T.estrellas, ppVicMundoFondo(T));   // el mismo fondo al volver de la tienda
  else ppVicFondoPon(T.vicFondo);
  ppVicBarra(T.vicVista ? SAVE.monedas : SAVE.monedas - ganado);   // la barra de arriba, nítida (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);   // el marco del mundo (js/comun/victoria/victoria-marco.js)
  ppVictoriaAnima(t, T);
  ppVictoriaBotones(t, T, opc);
  ppVicEncaja(t);   // que quepa sin la barra de desplazamiento (js/comun/victoria/victoria-panel.js)
  return t;
}
/* ---------- 0 estrellas: sin toques ---------- */
// cuántas burbujas quedaban y cuántas había en el tablero del nivel
function ppVictoriaQuedan(T) {
  if (!T || !T.up || !T.mask) return { quedan: 0, total: 0 };
  let quedan = 0, total = 0;
  T.up.forEach((v, i) => { if (T.mask[i]) { total++; if (v > 0) quedan++; } });
  return { quedan, total };
}
function ppDerrotaBarra(T) {
  const { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  if (!p.total) return '';
  return `<div class="pp-vic-barra"><span style="width:${p.pct}%"></span></div>`
    + `<p class="pp-vic-frase">${tr('Has explotado {a} de {b} burbujas', { a: p.hechas, b: p.total })}</p>`;
}
// La ventana de «sin toques» con el mismo aire que la de victoria, pero en tranquilo. `texto`: lo de los corazones.
function ppAbreDerrota(texto) {
  const T = PP_P.T, { quedan, total } = ppVictoriaQuedan(T), p = PP_VICTORIA.progreso(quedan, total);
  const palabra = p.pct >= 70 ? tr('¡Casi!') : tr('¡Sin toques!');
  const frase = p.pct >= 70 ? tr('¡Te faltaba poquito! A la próxima sale.') : tr('¡Ánimo! Prueba a empezar por otra burbuja.');
  const t = ppAbre(ppVictoriaCabeza('casi', 0, T && T.titulo, palabra)
    + `<div class="pp-vic-panel"><p class="pp-vic-frase">${frase}</p>${ppDerrotaBarra(T)}`
    + `<div class="pp-vic-premio-fila">${ppVicSlimeHtml(T, false)}<p class="pp-sub">${texto}</p></div>${ppVicRachaPerdida(T)}</div>`);
  ppVicFondo(0); ppVicBarra(SAVE.monedas);   // tonos fríos y la barra de arriba (js/comun/victoria/victoria-panel.js)
  ppVicMarcoPon(t.querySelector('.pp-vic-panel'), T);
  t.classList.add('pp-gana', 'pp-gana-0');
  ppVictoriaFiesta(t, 0);
  ppVicEncaja(t);
  return t;
}

;
// Fans of Pop · REGLAS DEL CONFETI de la victoria (tarea 458): dominio puro, sin pantalla, sin azar propio y sin reloj. Dice cómo
// cae cada trocito (la curva cubic-bezier(.25,.6,.5,1) de antes, en código) y dónde está cuando han pasado t segundos.
// Lo pinta en un solo lienzo js/comun/victoria/confeti-lienzo.js.
'use strict';
const PP_CONFETI_R = (() => {
  const X1 = 0.25, Y1 = 0.6, X2 = 0.5, Y2 = 1;   // la curva de la caída
  const CAIDA = 1.05;       // cae 105 % del alto de la pantalla
  const DESVANECE = 0.85;   // desde aquí del tiempo se va apagando
  const bez = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  const dbez = (t, a, b) => 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  // t de la curva cuya x vale p: Newton y, si se atasca, bisección
  function resuelve(p) {
    let t = p;
    for (let i = 0; i < 8; i++) {
      const e = bez(t, X1, X2) - p, d = dbez(t, X1, X2);
      if (Math.abs(e) < 1e-7) return t;
      if (d < 1e-6) break;
      t -= e / d;
    }
    let a = 0, b = 1; t = p;
    for (let i = 0; i < 40; i++) {
      t = (a + b) / 2;
      if (bez(t, X1, X2) < p) a = t; else b = t;
    }
    return t;
  }
  // la curva evaluada en p (0 a 1)
  const curva = p => {
    if (!(p > 0)) return 0;
    if (p >= 1) return 1;
    return bez(resuelve(p), Y1, Y2);
  };
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const mezcla = (a, b, u) => a + u * (b - a);
  // n piezas con su sitio, tamaño, color, recorrido, giro, cuándo salen (desde, en s) y cuánto duran (dura, en s)
  function piezas(n, colores, retraso, azar) {
    if (!Number.isInteger(n) || n <= 0 || !Array.isArray(colores) || !colores.length || typeof azar !== 'function') return Object.freeze([]);
    const r = num(retraso, 0), lista = [];
    for (let k = 0; k < n; k++) {
      const l = mezcla(0, 100, azar()), giro = mezcla(-540, 540, azar()), dx = mezcla(-60, 60, azar());
      const desde = r + mezcla(0.8, 1.8, azar()), dura = mezcla(2.2, 3.6, azar()), tam = mezcla(8, 16, azar());
      lista.push(Object.freeze({ l, tam, color: colores[k % colores.length], dx, giro, desde, dura }));
    }
    return Object.freeze(lista);
  }
  // dónde está la pieza a los t segundos de lanzar la tanda; null si aún no sale o ya acabó. giro en radianes
  function en(pieza, t, alto) {
    const local = t - pieza.desde;
    if (!(local >= 0) || local >= pieza.dura) return null;
    const p = local / pieza.dura, c = curva(p);
    const alfa = p <= DESVANECE ? 1 : 1 - curva((p - DESVANECE) / (1 - DESVANECE));
    return { dx: c * pieza.dx, dy: c * CAIDA * num(alto, 0), giro: c * pieza.giro * Math.PI / 180, alfa };
  }
  const acabada = (lista, t) => lista.every(p => t - p.desde >= p.dura);
  return Object.freeze({ curva, piezas, en, acabada });
})();

;
// Fans of Pop · EL CONFETI DE LA VICTORIA EN UN LIENZO (tarea 458): antes eran hasta 210 <i> animados con CSS, que daban tirones en
// el móvil; ahora un solo <canvas> con requestAnimationFrame, con las cuentas de js/comun/victoria/confeti-reglas.js. Se ve igual que antes.
'use strict';
const PP_CONFETI_LIENZO = (() => {
  let est = null;   // lo que hay vivo: { capa, lienzo, ctx, piezas, t0 }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // el lienzo, del tamaño de la capa por la densidad de la pantalla
  function ajusta(e) {
    const dpr = window.devicePixelRatio || 1, w = e.capa.clientWidth, h = e.capa.clientHeight;
    if (e.lienzo.width !== Math.round(w * dpr) || e.lienzo.height !== Math.round(h * dpr)) {
      e.lienzo.width = Math.round(w * dpr); e.lienzo.height = Math.round(h * dpr);
    }
    e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }
  function trozo(ctx, p, d, w) {
    const alto = p.tam * 0.55;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, d.alfa));
    ctx.translate(p.l / 100 * w + p.tam / 2 + d.dx, -20 + alto / 2 + d.dy);
    ctx.rotate(d.giro);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-p.tam / 2, -alto / 2, p.tam, alto, 3); else ctx.rect(-p.tam / 2, -alto / 2, p.tam, alto);
    ctx.fill();
    ctx.restore();
  }
  function fin(e) {
    if (est === e) est = null;
    e.capa.remove();
  }
  function cuadro(e) {
    if (est !== e) return;
    if (!e.capa.isConnected) { est = null; return; }
    const t = (performance.now() - e.t0) / 1000;
    if (PP_CONFETI_R.acabada(e.piezas, t)) { fin(e); return; }
    const { w, h } = ajusta(e);
    e.ctx.clearRect(0, 0, w, h);
    for (const p of e.piezas) {
      const d = PP_CONFETI_R.en(p, t, window.innerHeight);
      if (d) trozo(e.ctx, p, d, w);
    }
    requestAnimationFrame(() => cuadro(e));
  }
  function crea() {
    const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
    const lienzo = document.createElement('canvas'); lienzo.className = 'pp-vic-confeti-lienzo';
    capa.appendChild(lienzo);
    $pp('#pp-modal').appendChild(capa);
    return { capa, lienzo, ctx: lienzo.getContext('2d'), piezas: [], t0: performance.now() };
  }
  // lanza n trocitos de confeti (tras `retraso` s); si ya hay un lienzo vivo, se suman a él
  function lanza(n, colores, retraso = 0) {
    if (!n) return;
    const nuevas = PP_CONFETI_R.piezas(n, colores, retraso, Math.random);   // el azar es solo adorno
    if (!nuevas.length) return;
    const nuevo = !(est && est.capa.isConnected);
    if (nuevo) est = crea();
    const e = est, atraso = (performance.now() - e.t0) / 1000;
    e.piezas = e.piezas.concat(nuevas.map(p => Object.freeze({ ...p, desde: p.desde + atraso })));
    if (nuevo && sinMovimiento()) return;   // el CSS esconde la capa; sin bucle
    if (nuevo) requestAnimationFrame(() => cuadro(e));
  }
  // quita lo que haya (para dejar sitio a otra victoria)
  function para() {
    if (est) fin(est);
  }
  return Object.freeze({ lanza, para });
})();

;
// Fans of Pop · LA FOTO DE VICTORIA, las reglas sin dibujo (tarea 961, Pepins, 24-12-2026: eligió el boceto «Marco del mundo»): las medidas de la
// foto, dónde caen las estrellas, cuánto se encoge un texto que no cabe y qué dibujo de fondo toca. Sin DOM, canvas ni SAVE: todo entra por
// parámetro. La foto se pinta y se comparte en js/comun/victoria/foto-juego.js.
'use strict';
const PP_FOTO_REGLAS = (() => {
  // las medidas en unidades de dibujo; la imagen sale a `escala` veces (1080×1350, la proporción 4:5 de las redes)
  const MEDIDAS = Object.freeze({ ancho: 360, alto: 450, escala: 3 });
  const LADO_ESTRELLA = 74;
  // las tres estrellas, la de en medio un poco más grande y más alta; `on` dice si está ganada
  function estrellas(n) {
    const s = LADO_ESTRELLA, medio = MEDIDAS.ancho / 2;
    return Object.freeze([0, 1, 2].map(k => {
      const lado = k === 1 ? s * 1.1 : s;
      return Object.freeze({ x: medio - s * 1.55 + k * s * 1.05, y: 62 - (k === 1 ? 10 : 0), lado, on: k < n });
    }));
  }
  // el tamaño de letra para que un texto que a `tam` mide `ancho` quepa en `max` (nunca crece)
  const encaja = (ancho, max, tam) => (ancho > max ? Math.floor(tam * max / ancho) : tam);
  // los nombres de los dibujos de fondo, del mejor al de reserva: difícil y pesadilla tienen el suyo
  function fondos(base, dif) {
    const sufijo = dif === 1 ? '-dificil' : dif === 2 ? '-pesadilla' : '';
    return Object.freeze(sufijo ? [base + sufijo, base] : [base]);
  }
  return Object.freeze({ MEDIDAS, estrellas, encaja, fondos });
})();
if (typeof module !== 'undefined') module.exports = PP_FOTO_REGLAS;

;
// Fans of Pop · LA FOTO DE VICTORIA (tarea 961, ADR 454): al abrirse la victoria de un nivel de un mundo se pinta una imagen con el fondo y el
// marco de ese mundo, las estrellas, el nivel y el compañero equipado, y COMPARTIR la manda por el móvil. Se prepara antes del toque porque el
// navegador solo deja compartir justo después de tocar. Las medidas, en js/comun/victoria/foto-reglas.js.
// En la web va por navigator.share y en la app de Android por su plugin Compartir (core/js/sistema/compartir.js).
'use strict';
const ppFotoCarga = src => new Promise((ok, mal) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => mal(new Error('no carga ' + src));
  im.src = src;
});
// la primera imagen de la lista que cargue
const ppFotoPrimera = ([nombre, ...resto]) => ppFotoCarga(ppDibujoRuta(nombre)).catch(e => (resto.length ? ppFotoPrimera(resto) : Promise.reject(e)));
// el compañero: su dibujo pintado o, si es de los dibujados por código, su SVG como imagen
function ppFotoCompanero(id) {
  if (ppTieneImg('sl-' + id) || !PP_COMP.NUEVOS[id]) return ppFotoCarga(ppDibujoRuta('sl-' + id));
  const svg = ppCompSvg(id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" ');
  return ppFotoCarga('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// un texto centrado en `y`, encogido si no cabe, con borde blanco si se pide
function ppFotoTexto(c, texto, y, tam, color, borde = 0) {
  const pon = t => { c.font = `700 ${t}px ${PP_FUENTE}`; };
  pon(tam); pon(PP_FOTO_REGLAS.encaja(c.measureText(texto).width, 270, tam));
  const x = PP_FOTO_REGLAS.MEDIDAS.ancho / 2;
  if (borde) { c.lineJoin = 'round'; c.lineWidth = borde; c.strokeStyle = '#fff'; c.strokeText(texto, x, y); }
  c.fillStyle = color; c.fillText(texto, x, y);
}
// el fondo del mundo, cubriendo la foto, y encima la tarjeta clara donde va todo
function ppFotoFondo(c, im, pixel) {
  const { ancho, alto } = PP_FOTO_REGLAS.MEDIDAS, k = Math.max(ancho / im.naturalWidth, alto / im.naturalHeight);
  const w = im.naturalWidth * k, h = im.naturalHeight * k;
  c.imageSmoothingEnabled = !pixel;   // los fondos del Mundo Píxel, sin suavizar, como en el juego
  c.drawImage(im, (ancho - w) / 2, (alto - h) / 2, w, h);
  c.imageSmoothingEnabled = true;
  c.fillStyle = 'rgba(255, 255, 255, 0.66)';
  c.beginPath(); c.roundRect(26, 26, ancho - 52, alto - 52, 30); c.fill();
}
function ppFotoEstrellas(c, im, n) {
  for (const e of PP_FOTO_REGLAS.estrellas(n)) {
    c.globalAlpha = e.on ? 1 : 0.28;
    c.drawImage(im, e.x, e.y, e.lado, e.lado * im.naturalHeight / im.naturalWidth);
  }
  c.globalAlpha = 1;
}
// el marco pintado del mundo, montado como el del panel de victoria (js/comun/victoria/victoria-marco.js)
function ppFotoMarco(c, im, nombre) {
  const { ancho, alto, escala } = PP_FOTO_REGLAS.MEDIDAS, marco = document.createElement('canvas');
  ppVicMarcoDibuja(marco, im, nombre, ancho, alto, escala);
  c.drawImage(marco, 0, 0, ancho, alto);
}
// la imagen entera del nivel `T`, como fichero PNG
async function ppFotoPinta(T) {
  const { ancho, alto, escala } = PP_FOTO_REGLAS.MEDIDAS, mundo = ppVicMundoFondo(T), marco = ppVicMarcoImg(T);
  const [fondo, estrella, compa, borde] = await Promise.all([ppFotoPrimera(PP_FOTO_REGLAS.fondos(mundo, T.d.dif)),
    ppFotoCarga(ppDibujoRuta('i-estrella')), ppFotoCompanero(ppVicCompanero(T)), ppFotoCarga(marco), document.fonts.ready]);
  const lienzo = document.createElement('canvas'); lienzo.width = ancho * escala; lienzo.height = alto * escala;
  const c = lienzo.getContext('2d'); c.scale(escala, escala); c.textAlign = 'center';
  const tinta = (PP_VIC_FONDO_MUNDO[mundo] || {}).tinta || '#7a2f52';
  ppFotoFondo(c, fondo, PP_YOSHI.esPixel(mundo));
  ppFotoEstrellas(c, estrella, T.estrellas);
  ppFotoTexto(c, T.titulo || 'Fans of Pop', 164, 20, tinta);
  ppFotoTexto(c, tr(PP_VIC_NOTA[PP_VICTORIA.nota(T.estrellas)]), 208, 46, '#ff4f9e', 8);
  const w = 120, h = Math.min(122, w * compa.naturalHeight / compa.naturalWidth);
  c.drawImage(compa, (ancho - h * compa.naturalWidth / compa.naturalHeight) / 2, 220, h * compa.naturalWidth / compa.naturalHeight, h);
  ppFotoTexto(c, 'Fans of Pop', 364, 23, '#b03a78', 5);
  ppFotoTexto(c, 'fansof.games', 384, 14, tinta, 4);
  ppFotoMarco(c, borde, ppVicMarcoNombre(marco));
  const png = await new Promise(ok => lienzo.toBlob(ok, 'image/png'));
  if (!png) throw new Error('el lienzo no da imagen');
  return new File([png], 'fans-of-pop.png', { type: 'image/png' });
}
// ¿este móvil sabe mandar una imagen? (la app, con su plugin; el navegador, con canShare)
const ppFotoSeManda = () => appPuedeCompartir() || !!navigator.canShare;
// se llama al pintar el botón COMPARTIR: deja la foto lista en T.foto (nada si no toca o el móvil no comparte ficheros)
function ppFotoPrepara(T) {
  if (T.fotoPedida || !ppFotoSeManda() || !ppVicMarcoImg(T)) return;
  T.fotoPedida = true;
  ppFotoPinta(T).then(f => { T.foto = f; }, e => console.warn('foto de victoria: no sale, se comparte el texto', e));
}
// comparte la foto con el texto; devuelve false si no hay foto que mandar. `siFalla`: qué hacer si el móvil la rechaza
function ppFotoComparte(T, texto, siFalla) {
  if (!T.foto) return false;
  if (appPuedeCompartir()) {
    appCompartir(texto, '', T.foto, T.foto.name).then(abierto => { if (!abierto) siFalla(); });
    return true;
  }
  if (!navigator.canShare || !navigator.canShare({ files: [T.foto] })) return false;
  navigator.share({ files: [T.foto], title: 'Fans of Pop', text: texto }).catch(e => {
    if (e && e.name === 'AbortError') return;   // la persona ha cerrado el menú de compartir
    console.warn('foto de victoria: el móvil no la deja compartir', e);
    siFalla();
  });
  return true;
}

;
// Fans of Pop · PANTALLA DE VICTORIA, los botones y la fiesta (Pepins, 19-11-2026: «más opciones, lo de compartir y tal, más
// destellos, que sea una fiesta»). La tienda, doblar las monedas viendo un anuncio,
// compartir el resultado e ir al mapa; y el confeti, los destellos y las burbujitas, que salen según las estrellas
// (PP_VICTORIA.fiesta, js/comun/victoria/victoria.js). La ventana, en js/comun/victoria/pantalla-victoria.js.
'use strict';
const PP_VIC_WEB = 'https://fansof.games/games/pop/';
const PP_VIC_CONFETI = ['#ffd64a', '#ff6eb5', '#6ad1ff', '#7be08a', '#ffa64d', '#fff3a8'];
// lo que pone «Doblar» (tarea #187): x2, la palabra y lo que ganas de más con su moneda, más la luz que lo cruza (css/victoria.css)
const ppVictoriaDobleHtml = m => `<i class="pp-vic-doble-halo" aria-hidden="true"></i><i class="pp-vic-doble-luz" aria-hidden="true"></i><span class="pp-vic-x2">x2</span>`
  + `<span class="pp-vic-doble-txt">${tr('Doble con vídeo')}</span><span class="pp-vic-doble-mas">+${ppMonedasHtml(m, 26)}</span>`;
// lo que dobla el anuncio: las monedas del nivel y, si toca, las del cofre de estrellas (tarea 368, Pepins 12-12-2026)
const ppVictoriaDoblable = T => (T.premio ? (T.premio.monedas || 0) + (T.premio.cofre || 0) : 0);
// doblar las monedas del nivel viendo un anuncio (una vez por nivel ganado); grande y a lo ancho del panel
function ppVictoriaDoble(t, T) {
  const hueco = t.querySelector('.pp-vic-doble-hueco'), m = ppVictoriaDoblable(T);
  if (!hueco || !m || !ppHayAnuncios()) return;
  if (T.doblado) { hueco.innerHTML = `<span class="pp-vic-doblado">${tr('¡Doblado!')}</span>`; return; }
  // se apaga al primer toque: un doble toque no abre dos anuncios (tarea #180); si no se ve entero, vuelve a encenderse
  const b = ppBoton('', 'pp-btn2 pp-pago pp-vic-doble', () => {   // dorado: es un premio de más (tarea #143)
    if (b.disabled) return;
    b.disabled = true;
    ppVerAnuncio('pop-doblar', () => ppVictoriaDobla(t, T), () => { b.disabled = false; });
  });
  b.innerHTML = ppVictoriaDobleHtml(m);
  hueco.appendChild(b);
}
function ppVictoriaDobla(t, T) {
  if (T.doblado) return;
  const m = ppVictoriaDoblable(T), n = T.premio.monedas || 0, cofre = T.premio.cofre || 0;
  T.doblado = true; SAVE.monedas += m; ppGuarda(); play('ppPremio');
  ppVicCuenta(t.querySelector('.pp-vic-cuenta'), n, n * 2, 0.6, 0);
  const lineaCofre = t.querySelector('.pp-cofre .pp-sub');   // el cofre, también doblado
  if (cofre && lineaCofre) lineaCofre.innerHTML = `<b>${tr('¡Cofre!')}</b> +${ppMonedasHtml(cofre * 2)}${T.premio.perlas ? ' +' + ppPerlasHtml(T.premio.perlas) : ''}`;
  ppVicVuela(t, SAVE.monedas - m, m, 300);   // las del anuncio también vuelan a la barra (js/comun/victoria/victoria-panel.js)
  ppVictoriaDoble(t, T);   // el botón deja sitio a «¡Doblado!»
  ppVictoriaFiesta(t, 2);   // al doblar, otra tanda de confeti
}
// el texto para compartir: el nivel, las estrellas y cómo lo hiciste
function ppVictoriaTextoCompartir(T) {
  const r = ppVictoriaResumen(T), est = PP_VICTORIA.estrellasTexto(T.estrellas), t = PP_VICTORIA.reloj(r.seg), nivel = T.titulo || 'Fans of Pop';
  if (r.duelo) return tr('{nivel} de Fans of Pop: {est} con {e} errores en {t}. ¿Me superas?', { nivel, est, e: r.errores, t });
  return tr('{nivel} de Fans of Pop: {est} en {n} toques ({t}). ¿Me superas?', { nivel, est, n: r.toques, t });
}
// compartir la foto del mundo (js/comun/victoria/foto-juego.js) y, si no hay, solo el texto. Si el móvil rechaza la foto se copia: el toque ya
// está gastado y el navegador no dejaría abrir otra vez el menú de compartir
function ppVictoriaCompartir(T, b) {
  const texto = ppVictoriaTextoCompartir(T);
  play('select');
  if (ppFotoComparte(T, texto + ' ' + PP_VIC_WEB, () => ppVictoriaCopia(texto, b))) return;
  ppCompartirTexto(texto, b);
}
// compartir un texto (sin foto) con el enlace del juego; si no se puede, se copia
function ppCompartirTexto(texto, b) {
  if (appPuedeCompartir()) {   // en la app, sin foto: el texto, con el menú de Android
    appCompartir(texto, PP_VIC_WEB).then(abierto => { if (!abierto) ppVictoriaCopia(texto, b); });
    return;
  }
  if (!navigator.share) { ppVictoriaCopia(texto, b); return; }
  navigator.share({ title: 'Fans of Pop', text: texto, url: PP_VIC_WEB }).catch(e => {
    if (!e || e.name !== 'AbortError') ppVictoriaCopia(texto, b);   // AbortError: la persona ha cerrado el menú
  });
}
// se copia y se avisa en el mismo botón
function ppVictoriaCopia(texto, b) {
  const avisa = msg => { const antes = b.innerHTML; b.textContent = msg; setTimeout(() => { if (b.isConnected) b.innerHTML = antes; }, 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(texto + ' ' + PP_VIC_WEB).then(() => avisa(tr('¡Copiado!')), () => avisa(PP_VIC_WEB));
  else avisa(PP_VIC_WEB);
}
// el pie, debajo de ¡SIGUIENTE! y separado de él (tarea #143, Pepins 20-11-2026): una fila con COMPARTIR (secundario, con su
// dibujito) y TIENDA (pago, dorado; abre las bandejas, lo que se compra con monedas). ¡SIGUIENTE! queda solo y es el que manda
const PP_VIC_ICONO_COMPARTIR = '<svg class="pp-vic-comp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">'
  + '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
function ppVictoriaPie(t, T, opc) {
  const fila = document.createElement('div'); fila.className = 'pp-vic-pie';
  const comp = ppBoton('', 'pp-btn2 pp-sec pp-vic-compartir', () => ppVictoriaCompartir(T, comp));
  comp.innerHTML = PP_VIC_ICONO_COMPARTIR + `<span>${tr('COMPARTIR')}</span>`;
  ppFotoPrepara(T);
  fila.append(comp, ppBoton(tr('TIENDA'), 'pp-btn2 pp-pago', () => ppTienda(opc.vuelta || null, 'bandejas')));
  t.appendChild(fila);
}
// «A por 3 estrellas»: un botoncito junto a la frase, dentro del panel, si te ha faltado alguna
function ppVictoriaOtraVez(t, T, opc) {
  const frase = t.querySelector('.pp-vic-panel .pp-vic-frase');
  if (!opc.otraVez || !frase || T.estrellas >= 3) return;
  frase.insertAdjacentElement('afterend', ppBoton(tr('A por 3 estrellas') + ' ›', 'pp-vic-otra', ppOtraVez));
}
function ppVictoriaBotones(t, T, opc) {
  if (ppVictoriaEsCorta(T)) return;   // la corta, solo con SIGUIENTE (tarea 684)
  ppVictoriaDoble(t, T);
  ppVictoriaOtraVez(t, T, opc);
  if (typeof ppVideoBoton === 'function') ppVideoBoton(t, T);   // el vídeo de la mejor jugada (js/comun/victoria/video-vista.js, tarea 962)
  ppVictoriaPie(t, T, opc);
}
/* ---------- la fiesta ---------- */
const ppVicAzar = (a, b) => a + Math.random() * (b - a);   // solo para el adorno: dónde cae cada trocito
// los destellos que parpadean alrededor de las estrellas
function ppVictoriaBrillos(t, n) {
  const caja = t.querySelector('.pp-vic-brillos'); if (!caja) return;
  for (let k = 0; k < n; k++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${ppVicAzar(4, 92)}%;top:${ppVicAzar(0, 70)}%;--tam:${ppVicAzar(12, 26)}px;animation-delay:${ppVicAzar(0.9, 2.6)}s,${ppVicAzar(0.9, 2.6)}s`;
    caja.appendChild(s);
  }
}
// burbujitas que suben (0 o 1 estrella); se quitan solas. El confeti va en un lienzo: js/comun/victoria/confeti-lienzo.js
function ppVictoriaLluvia(n, clase, colores, retraso = 0) {
  if (!n) return;
  const capa = document.createElement('div'); capa.className = 'pp-vic-fiesta';
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i'); p.className = clase;
    p.style.cssText = `left:${ppVicAzar(0, 100)}%;background:${colores[k % colores.length]};--giro:${ppVicAzar(-540, 540)}deg;--dx:${ppVicAzar(-60, 60)}px;`
      + `animation-delay:${retraso + ppVicAzar(0.8, 1.8)}s;animation-duration:${ppVicAzar(2.2, 3.6)}s;--tam:${ppVicAzar(8, 16)}px`;
    capa.appendChild(p);
  }
  $pp('#pp-modal').appendChild(capa);
  setTimeout(() => capa.remove(), 6500 + retraso * 1000);
}
function ppVictoriaFiesta(t, estrellas) {
  PP_CONFETI_LIENZO.para();
  $pp('#pp-modal').querySelectorAll('.pp-vic-fiesta').forEach(c => c.remove());
  if (estrellas >= 3) setTimeout(() => ppVibra([20, 40, 20, 40, 60]), 950);   // el móvil vibra al caer la tercera (y la ventana tiembla, CSS)
  const f = PP_VICTORIA.fiesta(estrellas);
  ppVictoriaBrillos(t, f.brillos);
  for (let k = 0; k < (f.oleadas || 0); k++) PP_CONFETI_LIENZO.lanza(f.confeti, PP_VIC_CONFETI, k * 1.3);   // una tanda tras otra
  ppVictoriaLluvia(f.burbujas, 'pp-vic-burbuja', ['rgba(255,255,255,0.55)']);
}

;
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), las reglas: qué jugada del nivel merece vídeo y cuándo pasa cada cosa al
// repetirla. Una jugada es un toque tuyo y los saltos de amigos que le siguen. Dominio puro: sin reloj, DOM ni partida guardada.
'use strict';
const PP_VIDEO_REGLAS = (() => {
  // burbujas reventadas o resquebrajadas a partir de las cuales hay vídeo; y los tiempos del clip (ms)
  const MINIMO = 5, ANTES = 1500, DESPUES = 2500;
  // la jugada que empieza con tu toque en la burbuja `i`; `tablero`: copia de cómo estaba justo antes
  const empieza = (tablero, i, golpes, ms) => ({ tablero, inicio: ms, puntos: golpes, eventos: [{ ms: 0, i, salto: null }] });
  // un amigo cae en la burbuja `i`: `salto` = { id, hueco, dur } (dur: segundos de vuelo)
  function salto(jugada, i, golpes, ms, datos) {
    jugada.puntos += golpes;
    jugada.eventos.push({ ms: ms - jugada.inicio, i, salto: datos });
    return jugada;
  }
  // ¿el tablero (`arriba`: sus burbujas) sigue como lo dejó la jugada? Si no, lo ha cambiado algo que no se repite (martillo, bomba, místico…)
  const sigue = (jugada, arriba) => !!jugada && jugada.arriba === String(arriba);
  const mejor = (actual, nueva) => (nueva && nueva.puntos >= MINIMO && (!actual || nueva.puntos > actual.puntos) ? nueva : actual);
  // cuándo pasa cada cosa dentro del clip: el vuelo de un amigo sale `dur` antes de caer (nunca antes del primer toque)
  function guion(jugada) {
    const pasos = [];
    for (const e of jugada.eventos) {
      const cae = ANTES + e.ms;
      if (e.salto) pasos.push({ ms: Math.max(ANTES, cae - e.salto.dur * 1000), tipo: 'vuelo', evento: e });
      pasos.push({ ms: cae, tipo: 'toque', evento: e });
    }
    pasos.sort((a, b) => a.ms - b.ms);
    return { pasos, dura: pasos[pasos.length - 1].ms + DESPUES };
  }
  // de los formatos que se comparten mejor a los que peor; `admite` es MediaRecorder.isTypeSupported
  const FORMATOS = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const formato = admite => FORMATOS.find(f => admite(f)) || '';
  const nombre = tipo => 'fans-of-pop.' + (tipo.startsWith('video/mp4') ? 'mp4' : 'webm');
  return { MINIMO, ANTES, DESPUES, empieza, salto, sigue, mejor, guion, formato, nombre };
})();
if (typeof module !== 'undefined') module.exports = PP_VIDEO_REGLAS;

;
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la parte del juego: apunta cada jugada mientras se juega (solo datos, no se
// graba nada) y luego la repite en el mismo lienzo para grabarla (js/comun/victoria/video-graba.js). La repetición usa ppToca y los efectos,
// nunca ppToque ni ppTrasToque: no toca la partida guardada, los retos ni los corazones. De momento solo en la alfa y en localhost.
'use strict';
const PP_VIDEO = (() => {
  const R = PP_VIDEO_REGLAS;
  let enRepeticion = null;   // { jugada, desde } mientras se repite
  const activo = () => ppEsPruebas() && !appPuedeCompartir();   // en la app falta que su plugin sepa mandar vídeo
  const copia = T => ({ ...T, jugada: null, mejorJugada: null, up: T.up.slice(), esp: PP_CAMALEON.copia(T.esp), slimes: { ...T.slimes }, sol: new Set(T.sol), miel: new Set(T.miel), trampas: new Set(T.trampas) });
  const golpes = r => r.pops.length + r.grietas.length;
  // el tablero justo antes de un toque tuyo (null si no hay vídeo)
  const antes = T => (activo() ? copia(T) : null);
  function toque(T, foto, i, r) {
    if (!foto) return;
    T.jugada = R.empieza(foto, i, golpes(r), performance.now());
    T.jugada.arriba = String(T.up);
    T.mejorJugada = R.mejor(T.mejorJugada, T.jugada);
  }
  // antes de que caiga un amigo: si entretanto otra cosa ha cambiado el tablero, la jugada se cierra como estaba
  function mira(T) { if (!R.sigue(T.jugada, T.up)) T.jugada = null; }
  function salto(T, i, r, datos) {
    if (!T.jugada) return;
    R.salto(T.jugada, i, golpes(r), performance.now(), datos);
    T.jugada.arriba = String(T.up);
    T.mejorJugada = R.mejor(T.mejorJugada, T.jugada);
  }
  function limpiaFx() {
    Object.assign(PP_FX, { celdas: {}, pulsada: -1, parts: [], temblor: 0, dano: 0, saltos: [], textos: [], vuelos: [], brilla: {}, combo: null, comboCola: [], ondas: [], pista: 0, bote: Infinity });
  }
  function paso(T, p) {
    const e = p.evento, s = e.salto;
    if (p.tipo === 'vuelo') { PP_FX.brilla[s.id] = 1; PP_ATAQUE_FX.suena(s.id); ppFxVuelo(s.id, s.hueco, e.i, T.n, s.dur); return; }
    const r = ppToca(T, e.i, !!s); if (!r) return;
    ppFxToque(T, e.i, r);
    if (s) PP_ATAQUE_FX.golpe(T, e.i, s.id);
    if (golpes(r) >= 3 && T.combo >= 2) ppFxCombo(T.combo, e.i);
  }
  // repite la jugada en el lienzo; resuelve al acabar. `cancela` (una promesa) la corta antes. Deja la pantalla como estaba
  async function repite(T, jugada, cancela) {
    const partida = PP_P, original = partida.T, escena = copia(jugada.tablero), guion = R.guion(jugada), relojes = [];
    partida.T = escena; escena.pista = null; escena.mano = false; PP_ZOOM.empieza(escena); limpiaFx();
    enRepeticion = { jugada, escena, desde: performance.now() };
    try {
      await Promise.race([cancela, new Promise(ok => {
        guion.pasos.forEach(p => relojes.push(setTimeout(() => paso(escena, p), p.ms)));
        relojes.push(setTimeout(ok, guion.dura));
      })]);
    } finally {
      relojes.forEach(clearTimeout); enRepeticion = null; limpiaFx();
      if (partida.T === escena) partida.T = original;   // si mientras se ha abierto otro nivel, se queda el nuevo
    }
  }
  // lo que se pinta encima del tablero mientras se repite: el título, el dedo antes del toque y de dónde es el vídeo
  function pinta(c) {
    if (!enRepeticion) return;
    const { jugada, escena, desde } = enRepeticion, ms = performance.now() - desde;
    // tarjetas lisas: la de arriba tapa el marcador, que en un vídeo no pinta nada
    const tarjeta = (y, alto, lineas) => {
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(14, y, 512, alto, 36); c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle';
      lineas.forEach(([texto, dy, tam, color]) => { c.fillStyle = color; c.font = `700 ${tam}px ${PP_FUENTE}`; c.fillText(texto, 270, y + dy, 490); });
    };
    tarjeta(10, 192, [[tr('¡{n} burbujas!', { n: jugada.puntos }), 72, 64, '#e0357f'], [tr('de una sola jugada'), 138, 32, '#7a2f52']]);
    tarjeta(PP_V.H - 76, 62, [['Fans of Pop · fansof.games', 32, 26, '#c2560a']]);
    if (ms >= R.ANTES) return;
    const [x, y] = ppCentro(ppGeom(escena.n), jugada.eventos[0].i), k = 1 - ms / R.ANTES;
    c.lineWidth = 7; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, 24 + 46 * k, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255, 79, 154, 0.55)'; c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.fill();
  }
  return { activo, antes, toque, mira, salto, repite, pinta, hay: T => activo() && !!T.mejorJugada };
})();

;
// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la grabación: el lienzo y el sonido del juego a un fichero con MediaRecorder.
'use strict';
const PP_VIDEO_GRABA = (() => {
  const ANCHO = 720;   // de sobra para TikTok y ligero de grabar
  const tipo = () => (window.MediaRecorder && PP_CV.captureStream ? PP_VIDEO_REGLAS.formato(f => MediaRecorder.isTypeSupported(f)) : '');
  // el lienzo, más pequeño mientras se graba; ppAjusta lo devuelve a su tamaño
  function encoge() {
    const w = parseFloat(PP_ESCENARIO.style.width), h = parseFloat(PP_ESCENARIO.style.height);
    PP_V.dpr = Math.min(PP_V.dpr, ANCHO / w);
    PP_CV.width = Math.round(w * PP_V.dpr / 2) * 2; PP_CV.height = Math.round(h * PP_V.dpr / 2) * 2;
  }
  // la pista de sonido del juego (null si no hay audio: el vídeo sale mudo)
  function sonido() {
    audioInit();
    if (!AC || !master || !AC.createMediaStreamDestination) return null;
    const destino = AC.createMediaStreamDestination(); master.connect(destino);
    return destino;
  }
  // graba lo que pase mientras dura `escena()` y devuelve el fichero
  async function graba(escena) {
    const formato = tipo(); if (!formato) throw new Error('este móvil no graba vídeo del juego');
    let video = null, destino = null;
    try {
      encoge();
      video = PP_CV.captureStream(30); destino = sonido();
      if (destino) destino.stream.getAudioTracks().forEach(p => video.addTrack(p));
      const grabadora = new MediaRecorder(video, { mimeType: formato, videoBitsPerSecond: 5e6 }), trozos = [];
      grabadora.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
      const fin = new Promise((ok, mal) => { grabadora.onstop = ok; grabadora.onerror = e => mal(e.error || new Error('falla la grabación')); });
      grabadora.start(500);
      try { await escena(); } finally { if (grabadora.state !== 'inactive') grabadora.stop(); }
      await fin;
      if (!trozos.length) throw new Error('la grabación ha salido vacía');
      const limpio = formato.split(';')[0];
      return new File(trozos, PP_VIDEO_REGLAS.nombre(limpio), { type: limpio });
    } finally {
      if (destino) master.disconnect(destino);
      if (video) video.getVideoTracks().forEach(p => p.stop());
      ppAjusta();
    }
  }
  return { puede: () => !!tipo(), graba };
})();
