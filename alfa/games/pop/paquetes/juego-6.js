// Fans Of · paquete games/pop/paquetes/juego-6.js (construir, ADR 276): 58 archivos; la tabla de líneas va en games/pop/paquetes/juego-6.js.lineas.json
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
  if (p !== 'duelo' && p !== 'sala') $pp('#pp-listo').hidden = true;
  if (p !== 'mapa') $pp('#pp-presenta').hidden = true;   // la presentación de un mundo es solo del camino (js/comun/mundos/mundo-presenta-juego.js)
  $pp('#pp-pausa').hidden = p === 'titulo' || p === 'mapa' || p === 'raid' || p === 'relax' || p === 'diario';   // Relax y el tablero del día traen su X   // en el camino sobra: abajo ya están INICIO y TIENDA (tarea #272)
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
// Fans of Pop · PANTALLA DE VICTORIA, 2.ª vuelta (tarea #157, boceto aprobado por Pepins el 19-11-2026): la barra de arriba propia
// y nítida (corazones, monedas y perlas, por encima del velo), el fondo al azar entre los colores de la nota, el compañero del
// equipo celebrando (o triste al perder), el desglose de las monedas, la racha y la hucha en el panel, y las monedas que vuelan
// del panel a la barra mientras el número sube contando. La ventana, en js/comun/victoria/pantalla-victoria.js; las reglas, en js/comun/victoria/victoria.js.
'use strict';
const PP_VIC_VUELO = Object.freeze({ monedas: 8, dura: 650, cada: 70, espera: 1500 });   // cuántas monedas vuelan y cuándo (ms)
/* ---------- el fondo ---------- */
// el velo toma los colores de un fondo de la nota, al azar (PP_VICTORIA.fondo); sin toques, tonos fríos
// `mundo`: el fondo del mundo del nivel (PP_MUNDOS[m].fondo), para el que tiene uno propio (el Espacio, tarea 467)
function ppVicFondo(estrellas, mundo) { return ppVicFondoPon(PP_VICTORIA.fondo(estrellas, Math.random(), mundo)); }   // los fondos claros de mundo se hicieron para los marcos pintados (js/comun/victoria/victoria-marco.js)
function ppVicFondoPon(f) {
  const m = $pp('#pp-modal');
  if (!f) return f;
  const forma = f.lineal ? 'linear-gradient(180deg' : 'radial-gradient(circle at 50% 28%';
  m.style.setProperty('--vic-fondo', `${forma}, ${f.c1}, ${f.c2} 85%)`); m.style.setProperty('--vic-panel', f.panel);
  if (f.tinta) m.style.setProperty('--vic-tinta', f.tinta); else m.style.removeProperty('--vic-tinta');   // sobre un panel claro, el texto en el color oscuro del mundo (css/victoria.css, tarea 475)
  return f;
}
/* ---------- la barra de arriba ---------- */
// `monedas`: lo que se ve al abrir (sin lo ganado: lo suben las monedas al llegar volando). La barra es la misma pastilla que en el camino
// y el nivel (tarea #373, js/comun/pantallas/barra-recursos.js); los corazones, como los eligió Pepins en el reporte 53 (tarea #344)
const ppVicBarraHtml = monedas => ppBarraRecursosHtml(monedas);
// la barra va en la ventana (#pp-modal), fuera de la tarjeta, para que no se mueva con ella; se cambia en cada victoria
function ppVicBarra(monedas) {
  const m = $pp('#pp-modal');
  m.querySelectorAll('.pp-vic-arriba').forEach(b => b.remove());
  m.insertAdjacentHTML('afterbegin', ppVicBarraHtml(monedas));
}
/* ---------- el compañero ---------- */
// el primero del equipo de ese modo; si no hay, Lola
function ppVicCompanero(T) {
  const eq = typeof ppEquipoDe === 'function' && T && T.d ? ppEquipoDe(ppModoDeNivel(T.d)) : [];
  return (eq && eq[0]) || 'lola';
}
function ppVicSlimeHtml(T, feliz) {
  const id = ppVicCompanero(T), dibujo = typeof ppViaDibujoHtml === 'function' ? ppViaDibujoHtml(id, 96) : ppIcono('sl-' + id, 96);
  return `<div class="pp-vic-slime ${feliz ? 'pp-feliz' : 'pp-triste'}">${dibujo}${feliz ? '<i></i><i></i><i></i>' : '<b></b>'}</div>`;
}
/* ---------- el desglose, la racha y la hucha ---------- */
function ppVicDesglose(p) {
  if (!p || !p.monedas) return '';
  const base = p.monedas - (p.sobran || 0) - (p.dorado || 0);
  const partes = base ? [tr('Nivel +{n}', { n: base })] : [];   // repetir un nivel sin mejorar no da nada del nivel
  if (p.dorado) partes.push(tr('Nivel dorado +{n}', { n: p.dorado }));
  if (p.sobran) partes.push(tr('Toques extra +{n}', { n: p.sobran }));
  return `<span class="pp-vic-desglose">${partes.join(' · ')}</span>`;
}
function ppVicRacha(a) {
  const max = PP_CFG.racha.max, n = ppRachaToques();
  if (!n && !a.racha) return '';
  let pips = '';
  for (let k = 0; k < max; k++) pips += `<i class="${k < n ? 'pp-on' : ''}${a.nuevo && k === n - 1 && n > a.racha ? ' pp-vic-nueva' : ''}"></i>`;
  const txt = !n ? '' : n === 1 ? tr('+1 toque al empezar') : tr('+{n} toques al empezar', { n });
  return `<div class="pp-vic-extra">${ppIcono('i-racha', 50, '#ff9a4a')}<div><b>${tr('Victorias seguidas')}</b><span class="pp-vic-pips">${pips}</span><small>${txt}</small></div></div>`;
}
function ppVicHucha(a) {
  if (typeof ppPrimerosVe === 'function' && !ppPrimerosVe('hucha')) return '';
  const H = PP_CFG.hucha, n = SAVE.hucha || 0, mas = n - (a.hucha || 0), pct = Math.round(Math.min(1, n / H.max) * 100);
  return `<div class="pp-vic-extra">${ppIcono('i-hucha', 50, '#ffd1ec')}<div><b>${tr('Hucha')}${mas > 0 ? ` <em>+${mas}</em>` : ''}</b>`
    + `<span class="pp-vic-mini"><span style="width:${pct}%"></span></span><small>${tr('{a} / {b} perlas', { a: n, b: H.max })}</small></div></div>`;
}
// la fila de racha y hucha (solo en un nivel del camino, no en duelos sueltos)
function ppVicExtras(T) {
  const a = T && T.antes; if (!a) return '';
  const h = ppVicRacha(a) + ppVicHucha(a);
  return h ? `<div class="pp-vic-extras">${h}</div>` : '';
}
// en «¡Casi!»: si al perder el corazón se ha ido la racha, se dice
function ppVicRachaPerdida(T) {
  const antes = T && T.rachaAntes;
  const ahora = SAVE.racha || 0;
  if (!antes || ahora >= antes) return '';   // sin racha, o a salvo (Racha a salvo): nada que decir
  // la racha baja un escalón (tarea #186): si aún queda, se dice cuánto; si era de 1, se ha ido
  const [titulo, pie] = ahora > 0
    ? [tr('Bajan tus victorias seguidas'), ppTextoRacha(ahora)]
    : [tr('Se acabaron las victorias seguidas'), tr('Gana sin perder corazones para recuperarlas')];
  return `<div class="pp-vic-aviso">${ppIcono('i-racha', 50, '#ff9a4a')}<div><b>${titulo}</b><small>${pie}</small></div></div>`;
}
const ppTextoRacha = n => (n === 1 ? tr('Ahora empiezas los niveles con +1 toque') : tr('Ahora empiezas los niveles con +{n} toques', { n }));
// en la ventana de «¡Sin toques!» (js/comun/tienda/tienda.js): una línea con lo que te da la racha, sin avisar de lo que se pierde (tarea #186)
// sin «Ahora»: aquí no ha cambiado nada, solo se recuerda lo que da la racha (Pepins, 20-11-2026)
function ppVicAvisoRacha() {
  const n = SAVE.racha || 0;
  return `<p class="pp-sub">${n === 1 ? tr('Victorias seguidas: +1 toque por nivel') : tr('Victorias seguidas: +{n} toques por nivel', { n })}</p>`;
}
/* ---------- las monedas que vuelan a la barra ---------- */
// una moneda (u otro dibujo `ico`, p. ej. el regalo de un estreno) que vuela de `a` a `b` (rectángulos de pantalla) en curva; al llegar, `llega()`
function ppVicMoneda(a, b, retraso, llega, ico = 'i-moneda') {
  const img = document.createElement('img');
  img.src = ppDibujoRuta(ico); img.alt = '';
  ppVicVuelaNodo(img, a, b, retraso, llega);
}
// lo mismo con cualquier icono (`nodo`, que se copia si está en la página): también lo usa RECOGER TODO del pase (js/comun/pase/pase.js)
function ppVicVuelaNodo(nodo, a, b, retraso, llega) {
  const img = nodo.isConnected ? nodo.cloneNode(true) : nodo, lado = a.width;
  img.classList.add('pp-vic-vuela');
  Object.assign(img.style, { left: a.left + 'px', top: a.top + 'px', width: lado + 'px', height: lado + 'px', margin: '0' });   // sin pisar su color (bolita)
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + lado / 2), dy = b.top + b.height / 2 - (a.top + lado / 2);
  const anim = img.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.25 - 60}px, ${dy * 0.5}px) scale(1.15)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.75)`, opacity: 0.9 }], { duration: PP_VIC_VUELO.dura, delay: retraso, easing: 'ease-in', fill: 'both' });
  anim.onfinish = () => { img.remove(); llega(); };
}
// todas las monedas de `ganado`; el número de la barra cuenta de `desde` a `desde + ganado` mientras llegan
function ppVicVuela(t, desde, ganado, espera = PP_VIC_VUELO.espera) {
  const ori = t.querySelector('.pp-vic-premio .pp-ico'), barra = $pp('#pp-modal .pp-vic-caja-mon'), num = $pp('#pp-modal .pp-vic-mon');
  if (!ori || !barra || !num || !ganado) return;
  setTimeout(() => {
    if (!ori.isConnected) return;
    const a = ori.getBoundingClientRect(), b = barra.querySelector('.pp-ico').getBoundingClientRect(), n = Math.min(PP_VIC_VUELO.monedas, ganado);
    let llegadas = 0;
    const llega = () => {
      if (llegadas++ === 0) ppVicCuenta(num, desde, desde + ganado, (n * PP_VIC_VUELO.cada + 200) / 1000, 0);
      barra.classList.remove('pp-brilla'); void barra.offsetWidth; barra.classList.add('pp-brilla');
      play('ppPop', llegadas);
    };
    for (let k = 0; k < n; k++) ppVicMoneda(a, b, k * PP_VIC_VUELO.cada, llega);
  }, espera);
}
/* ---------- que quepa sin desplazar ---------- */
// En una pantalla baja la ventana no cabía y salía la barra gris de desplazamiento (Pepins, 19-11-2026, alfa b1314: «es horrible»;
// eligió que quepa siempre). Primero se aprieta (.pp-vic-justa: menos huecos, estrellas y letras algo menores) y, si aún no
// cabe, se encoge entera con zoom (--vic-zoom). Va un fotograma después, cuando ya están los botones que pone cada ventana.
const PP_VIC_ZOOM_MIN = 0.6;   // lo más que se encoge la ventana de victoria para caber de alto
function ppVicEncaja(t) {
  requestAnimationFrame(() => {
    if (!t.isConnected || !t.classList.contains('pp-gana')) return;
    ppVicMide(t);
    ppVicRed(t);
  });
}
// mide con el alto de la ventana y decide: caben, se aprieta, se encoge o se desplaza (la parte vieja de ppVicEncaja)
function ppVicMide(t) {
  const m = t.parentElement, cs = getComputedStyle(m);
  const libre = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  t.style.setProperty('--vic-zoom', '1'); t.classList.remove('pp-vic-rueda');
  if (t.scrollHeight <= libre) return;
  t.classList.add('pp-vic-justa');
  if (t.scrollHeight <= libre) return;
  const zoom = libre / t.scrollHeight;
  t.style.setProperty('--vic-zoom', String(Math.max(PP_VIC_ZOOM_MIN, zoom)));
  t.classList.toggle('pp-vic-rueda', zoom < PP_VIC_ZOOM_MIN);   // ni encogida cabe: que se desplace (css/victoria.css)
}
/* ---------- red de seguridad: SIGUIENTE siempre a la vista (tarea 830) ---------- */
// En un iPad con Safari la victoria del nivel 3 no se podía pasar: el botón SIGUIENTE quedaba fuera de la pantalla. El encogido de arriba mide
// con zoom, que cada navegador cuenta a su manera, y puede dar por bueno lo que no cabe. Esta red no mide nada: mira con IntersectionObserver
// si SIGUIENTE se VE de verdad en la pantalla y, si no, pone la ventana a desplazarse con SIGUIENTE fijo abajo (css/victoria.css).
const PP_VIC_RED_MS = 1600;   // tras la entrada (0,5 s) y el temblor de las 3 estrellas (hasta 1,45 s): antes, el botón aún no está en su sitio
const PP_VIC_RED_VISTO = 0.98;   // fracción del botón que tiene que verse
const ppVicRedPlazo = new WeakMap();
function ppVicRed(t) {
  clearTimeout(ppVicRedPlazo.get(t));
  ppVicRedPlazo.set(t, setTimeout(() => {
    const b = t.isConnected && t.offsetHeight > 0 && t.querySelector(':scope > .pp-btn');   // sin ventana a la vista no hay nada que vigilar
    if (!b || typeof IntersectionObserver !== 'function') return;
    const io = new IntersectionObserver(es => {
      io.disconnect();
      if (t.isConnected && es[es.length - 1].intersectionRatio < PP_VIC_RED_VISTO) t.classList.add('pp-vic-rueda');
    });
    io.observe(b);
  }, PP_VIC_RED_MS));
}

;
// Fans of Pop · CÓMO SE MONTA EL MARCO PINTADO DEL PANEL DE VICTORIA (tarea 475, Pepins, 30-11-2026: «se siguen viendo partidos»).
// Yoshi pintó cada marco como un dibujo cuadrado y el panel es más alto: repetir el trozo central de un lado dejaba un escalón en
// cada unión, porque donde acaba ese trozo no coincide con donde empieza. Aquí el lado se recorre «en vaivén»: se avanza por el
// trozo, se vuelve atrás en espejo y se sigue. Cada unión es un borde contra sí mismo, así que siempre encaja, y el largo sale
// exacto sin estirar nada, sea cual sea el tamaño del panel. Solo cuentas: sin DOM ni canvas (el dibujo, en js/comun/victoria/victoria-marco.js).
'use strict';
const PP_VIC_MONTAJE = (() => {
  // dónde se corta cada dibujo (px de la imagen: arriba, derecha, abajo, izquierda). El de Sakura lleva flores junto a las esquinas
  // y las corta más grandes para que entren enteras (reporte 102). El de Aurora lleva la cabaña y la montaña en el centro de arriba:
  // su corte izquierdo llega hasta pasada la montaña para que no se repitan en el vaivén (tarea 615). El del Mirador corta arriba
  // por debajo de la nube del lado izquierdo (salía tres veces) y el de la Lavanda deja de lado solo el tubo liso entre el lazo y la
  // flor (el vaivén partía flores y lazos por la mitad) (tarea 575)
  const CORTES = Object.freeze({ '': Object.freeze([164, 164, 164, 164]), sakura: Object.freeze([190, 170, 164, 280]),
    aurora: Object.freeze([164, 150, 164, 312]), mirador: Object.freeze([280, 164, 164, 164]),
    lavanda: Object.freeze([274, 164, 212, 164]) });
  const ESCALA = 112 / 164;   // de px de la imagen a px de pantalla: la esquina de 164 se ve a 112
  const cortes = nombre => CORTES[nombre] || CORTES[''];
  const tramo = (de, a, espejo) => Object.freeze({ de, a, espejo });
  // los tramos de un lado de `largo` hechos con un trozo de `pieza` (las dos medidas en lo mismo). Cada tramo dice qué parte del
  // trozo se pinta (de `de` a `a`) y si va en espejo. Si el lado es más corto que el trozo, va el trozo entero y se encoge (`encoge`)
  function tramos(largo, pieza) {
    if (!(largo > 0) || !(pieza > 0)) return Object.freeze({ encoge: 1, tramos: Object.freeze([]) });
    if (largo <= pieza) return Object.freeze({ encoge: largo / pieza, tramos: Object.freeze([tramo(0, pieza, false)]) });
    const sobra = largo - pieza, vueltas = Math.ceil(sobra / (2 * pieza)), paso = sobra / (2 * vueltas);
    const giro = (pieza + paso) / 2;   // el vaivén va centrado: lo que hay junto a las esquinas no se repite
    const lista = [tramo(0, giro, false)];
    for (let v = 0; v < vueltas; v++) lista.push(tramo(giro - paso, giro, true), tramo(giro - paso, giro, false));
    lista.push(tramo(giro, pieza, false));
    return Object.freeze({ encoge: 1, tramos: Object.freeze(lista) });
  }
  // las medidas del marco de la imagen `iw`×`ih` montado en una caja de `ancho`×`alto` px de pantalla
  function plan(nombre, iw, ih, ancho, alto) {
    const [t, r, b, l] = cortes(nombre);
    return Object.freeze({ corte: Object.freeze({ t, r, b, l }), escala: ESCALA,
      horizontal: tramos(ancho / ESCALA - l - r, iw - l - r), vertical: tramos(alto / ESCALA - t - b, ih - t - b) });
  }
  return Object.freeze({ ESCALA, cortes, tramos, plan });
})();

;
// Fans of Pop · EL MARCO DEL PANEL DE VICTORIA DE CADA MUNDO (tarea #168, Pepins, 19-11-2026: «este marquito blanco lo quiero
// personalizado por mundo, así es muy soso»). De momento va por código, como el boceto que vio (sin la costura de puntos, que le
// parecía muy fea): el borde, las casillas y las cajitas del color del mundo, un remate en el borde (hojitas, glaseado, olas…)
// y tres de las cositas que flotan en ese mundo en las esquinas. Encima va el marco que pintó Yoshi para
// ese mundo (img-liso/vm-<mundo>.png, Pepins los dio por buenos el 22-11-2026), montado en un lienzo con los lados en vaivén (tarea 475,
// js/comun/victoria/victoria-marco-montaje.js): si la imagen no carga, se queda el de código. El dibujo, en css/victoria-marco.css; el panel, en js/comun/victoria/pantalla-victoria.js.
'use strict';
const pvMarco = (c1, c2, remate, adornos) => Object.freeze({ c1, c2, remate, adornos: Object.freeze(adornos) });
// por el fondo del mundo (PP_MUNDOS[m].fondo); los adornos son flotantes de ese mundo (PP_FLOTA_MUNDO, js/comun/dibujo/sprites.js)
const PP_VIC_MARCOS = Object.freeze({
  'fondo-jardin': pvMarco('#7bd88f', '#3fae5d', 'hojas', ['f-mariposa', 'f-mariquita', 'f-girasol']),
  'fondo-pasteleria': pvMarco('#ff8fc0', '#e0559a', 'glaseado', ['f-cupcake', 'f-donut', 'f-macaron']),
  'fondo-heladeria': pvMarco('#8fe3d8', '#3fb5a6', 'glaseado', ['f-helado', 'f-polo', 'f-cucurucho']),
  'fondo-playa': pvMarco('#4fd1e8', '#1f9fbf', 'olas', ['f-cangrejo', 'f-estrellamar', 'f-sandia']),
  'fondo-feria': pvMarco('#ffd04d', '#d99a00', 'luces', ['f-algodon', 'f-globo', 'f-palomitas']),
  'fondo-nubes': pvMarco('#9fd4ff', '#4a9be0', 'nubes', ['f-nube', 'f-arcoiris', 'f-unicornio']),
  'fondo-bosque': pvMarco('#8ccf6a', '#4c8f2f', 'hojas', ['f-seta', 'f-zorrito', 'f-bellota']),
  'fondo-mar': pvMarco('#4fb8f0', '#1f74c8', 'olas', ['f-pezglobo', 'f-caballitomar', 'f-conchita']),
  'fondo-sakura': pvMarco('#ffb0cf', '#e06a9a', 'petalos', ['f-farolillo', 'f-sakura', 'f-dango']),
  'fondo-espacio': pvMarco('#6f7cf0', '#3a44b8', 'estrellas', ['f-planeta', 'f-cohetito', 'f-luna']),
  // región 2 «Valle Arcoíris» (tarea 575): los marcos de Yoshi que eligió Pepins (la semilla 7 en los diez); el de código queda por si no cargan
  'fondo-prado': pvMarco('#7bd88f', '#3fae5d', 'hojas', ['f-mariposa', 'f-mariquita', 'f-conejito']),
  'fondo-molinos': pvMarco('#e8d28a', '#c9a23c', 'luces', ['f-harina', 'f-espiga', 'f-ratoncito']),
  'fondo-lago': pvMarco('#6fc8f0', '#2f8fc8', 'olas', ['f-pato', 'f-ranita', 'f-nenufar']),
  'fondo-huerto': pvMarco('#b98a5a', '#7a4f2a', 'hojas', ['f-fresa', 'f-zanahoria', 'f-tomate']),
  'fondo-girasoles': pvMarco('#ffd04d', '#d99a00', 'petalos', ['f-girasol', 'f-pipa', 'f-pollito']),
  'fondo-colmena': pvMarco('#ffd966', '#e0a800', 'glaseado', ['f-abeja', 'f-tarromiel', 'f-gotamiel']),
  'fondo-puente': pvMarco('#d8c8a0', '#a08a5a', 'hojas', ['f-barquito', 'f-koi', 'f-piedrita']),
  'fondo-mirador': pvMarco('#f5e6b8', '#c9a86a', 'nubes', ['f-globo', 'f-nube', 'f-cometa']),
  'fondo-lavanda': pvMarco('#c9a8f0', '#8f6ad0', 'petalos', ['f-lavanda', 'f-vela', 'f-luna']),
  'fondo-cascada': pvMarco('#8fe3f0', '#3fb5d0', 'olas', ['f-arcoiris', 'f-gota', 'f-cristal']),
  // región 3 «Mundo Píxel» (tarea 615): marcos en píxeles de Yoshi que Pepins eligió el 08-12-2026; el de código queda por si no cargan
  'fondo-cueva': pvMarco('#8fd8f5', '#3a8fc8', 'estrellas', ['f-gema', 'f-murcielago', 'f-vagoneta']),
  'fondo-selva': pvMarco('#7be07a', '#2f9e3a', 'hojas', ['f-tucan', 'f-monito', 'f-platano']),
  'fondo-desierto': pvMarco('#f5df8a', '#c9a23c', 'luces', ['f-cactus', 'f-camellito', 'f-palmerita']),
  'fondo-volcan': pvMarco('#b6ec7c', '#5fa83a', 'luces', ['f-dino', 'f-huevodino', 'f-llamita']),
  'fondo-aurora': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-muneco', 'f-foca', 'f-trineo']),
  'fondo-tesoro': pvMarco('#a8e86a', '#4f9a2a', 'olas', ['f-loro', 'f-ancla', 'f-monedita']),
  'fondo-juguetes': pvMarco('#9fe07a', '#e07aa0', 'luces', ['f-ositojuguete', 'f-peonza', 'f-robotin']),
  'fondo-biblioteca': pvMarco('#8fe09a', '#3fa85a', 'estrellas', ['f-buho', 'f-libro', 'f-pocion']),
  'fondo-arcade': pvMarco('#4fd1e8', '#1f9fbf', 'luces', ['f-mando', 'f-joystick', 'f-ficha']),
  'fondo-castillo': pvMarco('#8fdc6a', '#4c9f2f', 'estrellas', ['f-dragoncito', 'f-escudo', 'f-llave']),
  // región 4 «Espacio Profundo» (tarea 746): los marcos de Yoshi que eligió Pepins; el de código queda por si no cargan
  'fondo-nebulosa': pvMarco('#ffc4e1', '#e87fb4', 'nubes', ['f-nebulosa-nube', 'f-nebulosa-estrellita', 'f-nebulosa-planetita']),
  'fondo-anillos': pvMarco('#f7e08a', '#c9a23c', 'estrellas', ['f-anillos-planeta', 'f-anillos-estrella', 'f-anillos-luna']),
  'fondo-meteoritos': pvMarco('#ffd08a', '#d98a2f', 'estrellas', ['f-meteoritos-fugaz', 'f-meteoritos-chispa', 'f-meteoritos-roca']),
  'fondo-estacion': pvMarco('#bfd8f5', '#5f8fc8', 'luces', ['f-estacion-astronauta', 'f-estacion-capsula', 'f-estacion-panel']),
  'fondo-cometa': pvMarco('#bfe4ff', '#5a9fe0', 'nubes', ['f-cometa-cometa', 'f-cometa-copo', 'f-cometa-cristal']),
  'fondo-asteroides': pvMarco('#ffb0cf', '#e06a9a', 'luces', ['f-asteroides-asteroide', 'f-asteroides-cohete', 'f-asteroides-roquita']),
  'fondo-agujero': pvMarco('#7fe8d0', '#2fa890', 'estrellas', ['f-agujero-gemelas', 'f-agujero-remolino', 'f-agujero-portal']),
  'fondo-galaxia': pvMarco('#ff9fc8', '#e0608f', 'estrellas', ['f-galaxia-espiral', 'f-galaxia-estrella', 'f-galaxia-planeta']),
  'fondo-jardin-estrellas': pvMarco('#fff29a', '#d9b61f', 'estrellas', ['f-jardin-estrellas-brote', 'f-jardin-estrellas-florestrella', 'f-jardin-estrellas-luciernaga']),
  'fondo-portal': pvMarco('#ffe08a', '#c9962c', 'estrellas', ['f-portal-estrella', 'f-portal-luna', 'f-portal-portal']),
});
// el fondo del mundo del nivel `T` (PP_MUNDOS[m].fondo; null si no es un nivel de un mundo): con él se elige el fondo de la victoria
function ppVicMundoFondo(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return M ? M.fondo : null;
}
// el marco del nivel `T` (null si no es un nivel de un mundo: entonces el panel lleva el borde blanco de siempre)
function ppVicMarcoDe(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return (M && PP_VIC_MARCOS[M.fondo]) || null;
}
// la imagen del marco pintado del nivel `T` (null si no es de un mundo): el del Jardín es img-liso/vm-jardin.png
function ppVicMarcoImg(T) {
  const M = T && T.d && PP_MUNDOS[T.d.mundo];
  return M && PP_VIC_MARCOS[M.fondo] ? ppDibujoRuta(M.fondo.replace(/^fondo-/, 'vm-')) : null;
}
// el nombre del marco ('sakura' de img-liso/vm-sakura.png): con él se eligen sus cortes (js/comun/victoria/victoria-marco-montaje.js)
const ppVicMarcoNombre = src => (/vm-([a-z]+)\.png(\?|$)/.exec(src) || [])[1] || '';
const PP_VIC_MARCO_FUERA = 20;   // lo que el marco sobresale del panel por cada lado (px; el mismo que en css/victoria-marco.css)
// un tramo de un lado, del derecho o en espejo. `o` dice el lado: dónde está su trozo en la imagen y dónde cae en el lienzo
function ppVicMarcoTrozo(ctx, im, o, x, d, largo) {
  const giro = x.espejo ? -1 : 1, ini = x.espejo ? d + largo : d;
  ctx.save();
  if (o.horizontal) {
    ctx.translate(ini, o.fijoD); ctx.scale(giro, 1);
    ctx.drawImage(im, o.s + x.de, o.fijoS, x.a - x.de, o.gS, 0, 0, largo, o.gD);
  } else {
    ctx.translate(o.fijoD, ini); ctx.scale(1, giro);
    ctx.drawImage(im, o.fijoS, o.s + x.de, o.gS, x.a - x.de, 0, 0, o.gD, largo);
  }
  ctx.restore();
}
// un lado entero, tramo a tramo, de `o.d0` a `o.d0 + o.largo`. Cada unión cae en un píxel entero para que no quede una rayita
function ppVicMarcoLado(ctx, im, lado, o) {
  const total = lado.tramos.reduce((s, x) => s + (x.a - x.de), 0);
  if (!(total > 0) || !(o.largo > 0)) return;
  const f = o.largo / total;
  let pos = 0;
  for (const x of lado.tramos) {
    const d1 = Math.round(o.d0 + pos * f);
    pos += x.a - x.de;
    const d2 = Math.round(o.d0 + pos * f);
    if (d2 > d1) ppVicMarcoTrozo(ctx, im, o, x, d1, d2 - d1);
  }
}
// el marco entero en el lienzo, para una caja de `ancho`×`alto` px de pantalla: las 4 esquinas tal cual y los 4 lados en vaivén
// (PP_VIC_MONTAJE, js/comun/victoria/victoria-marco-montaje.js); el centro no se pinta
function ppVicMarcoDibuja(lienzo, im, nombre, ancho, alto, dpr) {
  const W = Math.round(ancho * dpr), H = Math.round(alto * dpr), iw = im.naturalWidth, ih = im.naturalHeight;
  const p = PP_VIC_MONTAJE.plan(nombre, iw, ih, ancho, alto), c = p.corte, e = p.escala * dpr;
  const l = Math.round(c.l * e), r = Math.round(c.r * e), t = Math.round(c.t * e), b = Math.round(c.b * e);
  lienzo.width = W; lienzo.height = H;
  const ctx = lienzo.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(im, 0, 0, c.l, c.t, 0, 0, l, t);
  ctx.drawImage(im, iw - c.r, 0, c.r, c.t, W - r, 0, r, t);
  ctx.drawImage(im, 0, ih - c.b, c.l, c.b, 0, H - b, l, b);
  ctx.drawImage(im, iw - c.r, ih - c.b, c.r, c.b, W - r, H - b, r, b);
  const horizontal = { horizontal: true, s: c.l, d0: l, largo: W - l - r }, vertical = { horizontal: false, s: c.t, d0: t, largo: H - t - b };
  ppVicMarcoLado(ctx, im, p.horizontal, { ...horizontal, fijoS: 0, gS: c.t, fijoD: 0, gD: t });
  ppVicMarcoLado(ctx, im, p.horizontal, { ...horizontal, fijoS: ih - c.b, gS: c.b, fijoD: H - b, gD: b });
  ppVicMarcoLado(ctx, im, p.vertical, { ...vertical, fijoS: 0, gS: c.l, fijoD: 0, gD: l });
  ppVicMarcoLado(ctx, im, p.vertical, { ...vertical, fijoS: iw - c.r, gS: c.r, fijoD: W - r, gD: r });
}
// el lienzo a la medida del panel de ahora mismo (el panel cambia de alto cuando llegan los botones o la ventana se aprieta)
function ppVicMarcoAjusta(panel, lienzo, im) {
  const ancho = panel.clientWidth + 2 * PP_VIC_MARCO_FUERA, alto = panel.clientHeight + 2 * PP_VIC_MARCO_FUERA;
  if (lienzo.dataset.medida === ancho + 'x' + alto) return;
  lienzo.dataset.medida = ancho + 'x' + alto;
  ppVicMarcoDibuja(lienzo, im, lienzo.dataset.marco, ancho, alto, window.devicePixelRatio || 1);
}
// vuelve a montar el marco cada vez que el panel cambia de tamaño, y deja de mirar cuando la ventana se cierra
function ppVicMarcoSigue(panel, lienzo, im) {
  if (typeof ResizeObserver !== 'function') return;
  const ojo = new ResizeObserver(() => { if (panel.isConnected) ppVicMarcoAjusta(panel, lienzo, im); else ojo.disconnect(); });
  ojo.observe(panel);
}
// el marco pintado sobre el panel, cuando la imagen ya ha cargado (si falla, se queda el de código, que ya está puesto)
function ppVicMarcoPinta(panel, T) {
  const src = ppVicMarcoImg(T);
  if (!src) return;
  const im = new Image();
  im.onload = () => {
    if (!panel.isConnected) return;
    const lienzo = document.createElement('canvas');
    lienzo.className = 'pp-vic-marco-img'; lienzo.dataset.marco = ppVicMarcoNombre(src);
    panel.appendChild(lienzo); panel.classList.add('pp-vic-pintado');
    ppVicMarcoAjusta(panel, lienzo, im); ppVicMarcoSigue(panel, lienzo, im);
    ppVicEncaja(panel.parentElement);   // el panel deja sitio a la banda: que la ventana siga cabiendo (js/comun/victoria/victoria-panel.js)
  };
  im.src = src;
}
// lo que se le pone al panel: la clase, los colores y los tres adornos (y, con el flag, el marco pintado encima)
function ppVicMarcoPon(panel, T) {
  const k = ppVicMarcoDe(T);
  if (!panel || !k) return;
  ppVicMarcoPinta(panel, T);
  panel.classList.add('pp-vic-marco', 'pp-vic-remate-' + k.remate);
  panel.style.setProperty('--marco1', k.c1); panel.style.setProperty('--marco2', k.c2);
  k.adornos.forEach((f, i) => {
    if (!PP_IMG[f]) return;   // sin el dibujo cargado, sin adorno (mejor nada que una bolita)
    const s = document.createElement('span');
    s.className = 'pp-vic-adorno pp-vic-adorno-' + i; s.innerHTML = ppIcono(f, 60);
    panel.appendChild(s);
  });
}

;
// Fans of Pop · FIESTA DE TOQUES SOBRANTES (tarea #157, Pepins, 19-11-2026: como el «Sugar Crush» de Candy Crush). Al ganar un
// nivel nuevo con toques de sobra, antes de la pantalla de victoria, cada toque que sobra sale del contador y hace pop en una
// burbuja del tablero, con su «+1» de moneda (PP_CFG.sobrantes: 1 por toque, como mucho 10). Tocar en cualquier sitio la acelera, no
// la corta (sin letrero que lo diga: Pepins lo quitó, tarea 352): se ven todos los pops y se cobran todas las monedas. Solo la primera vez que pasas el nivel (como el resto de monedas
// del nivel), para que repetir un nivel fácil no sea una mina. En los duelos no hay. Las cuentas, en PP_VICTORIA.sobrantes (js/comun/victoria/victoria.js).
'use strict';
const PP_FIESTA = Object.freeze({ empieza: 350, paso: 300, rapido: 80, final: 500 });   // milisegundos
// cuántos toques sobran y cuántas monedas dan; nada si es un duelo o si el nivel ya estaba pasado
function ppFiestaCuenta(T) {
  const d = T && T.d;
  if (!d || T.nim || (ppPrefijo(d.dif) + d.g) in SAVE.mejor) return PP_VICTORIA.sobrantes(0, 0, PP_CFG.sobrantes);
  return PP_VICTORIA.sobrantes(T.limite, T.toques, PP_CFG.sobrantes);
}
// las burbujas del tablero donde caen los pops, en orden de lectura
function ppFiestaCeldas(T) {
  const res = [];
  for (let i = 0; i < T.up.length; i++) if (T.mask[i]) res.push(i);
  return res;
}
// el cartel de arriba: una capa encima del tablero que recoge los toques (un toque en cualquier sitio acelera)
function ppFiestaCapa(T, s) {
  const capa = document.createElement('div');
  capa.className = 'pp-fiesta-toques';
  const sub = s.monedas ? (s.monedas === 1 ? tr('+1 moneda') : tr('+{n} monedas', { n: s.monedas })) : '';
  capa.innerHTML = `<p class="pp-fiesta-cartel">${tr('¡Toques extra!')}</p>${sub ? `<p class="pp-fiesta-sub">${sub}</p>` : ''}`;
  capa.onpointerdown = () => { if (T.fiesta) T.fiesta.rapido = true; };
  $pp('#pp-ui').appendChild(capa);
  return capa;
}
// un pop de la fiesta: la burbuja salta, chispas doradas y, si aún quedan monedas, su «+1»
function ppFiestaPop(T, j, k, s) {
  const [cx, cy] = ppCentro(ppGeom(T.n), j);
  PP_FX.celdas[j] = { t: 0, dir: 'pop', demora: 0 };
  for (let p = 0; p < 10; p++) {
    const a = p / 10 * Math.PI * 2, v = 140 + (p % 3) * 50;
    PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: 3 + (p % 3), t: 0, vida: 0.55, col: ['#ffd64a', '#fff3a0', '#ffffff'][p % 3] });
  }
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts);
  const por = PP_CFG.sobrantes.porToque;
  if ((k + 1) * por <= s.monedas) ppFlota('+' + por, cx, cy - 34, '#ffb000', false);
  play('ppPop', k);
  ppVibra(8);
}
// La fiesta entera; al acabar (o si no hay), `alAcabar()` abre la victoria. Guarda en T.fiesta las monedas, que cobra ppFiestaAlPremio.
function ppFiestaToques(T, alAcabar) {
  const s = ppFiestaCuenta(T);
  if (!s.toques) { alAcabar(); return; }
  const celdas = ppFiestaCeldas(T);
  T.fiesta = { monedas: s.monedas, rapido: false };
  const capa = ppFiestaCapa(T, s);
  let k = 0;
  const sigue = () => (PP_P && PP_P.T === T && PP_PANT.actual === 'sala');
  const fin = () => { capa.remove(); if (sigue()) alAcabar(); };
  const tic = () => {
    if (!sigue()) { fin(); return; }
    if (k >= s.toques) { setTimeout(fin, PP_FIESTA.final); return; }
    ppFiestaPop(T, celdas[k % celdas.length], k, s);
    k++;
    setTimeout(tic, T.fiesta.rapido ? PP_FIESTA.rapido : PP_FIESTA.paso);
  };
  setTimeout(tic, PP_FIESTA.empieza);
}
// las monedas de la fiesta, al premio del nivel (para el desglose y el x2) y al monedero
function ppFiestaAlPremio(T) {
  const m = T.fiesta ? T.fiesta.monedas : 0;
  if (!m || !T.premio) return;
  T.premio.monedas += m; T.premio.sobran = m;
  SAVE.monedas += m; ppGuarda();
}

;
// Fans of Pop · SALTAR AL JEFE en el juego (tarea #95, ADR 152): lo que se ve y se toca. Las reglas están en js/comun/camino/saltar-jefe.js (PP_SALTO).
// Siempre activo (flag retirado el 01-12-2026).
// · ppBotonSaltarJefe(t, d): el botón rosa «ABRIR MUNDO n · 40 perlas» en la ventana de perder con el jefe (ppNimFin, js/comun/nim/nimnivel.js).
// · Las ventanas: «¿Abrir la Pastelería?» (o «Te faltan N perlas»), y «¡Mundo abierto!» con ¡VAMOS! al mapa del mundo nuevo.
'use strict';
// lo que dice la regla del jefe que se acaba de perder (los fallos ya cuentan este)
const ppSaltoOferta = d => PP_SALTO.ofrece({ jefe: d.jefe, dif: d.dif, toca: PP_AVANCE.ofrecible(ppAvanceEstado(), ppAvanceCfg(), d.mundo), mundo: d.mundo, fallos: (SAVE.fallos || {})[ppClaveNivel(d)] || 0, mundos: PP_MUNDOS.length }, PP_CFG.saltarJefe);
// «la Pastelería» / «el Jardín» / «los Agujeros Gemelos»: cada frase con su artículo, para que se traduzca entera (`los`: la del plural, región 4)
const ppConArt = (m, la, el, los = el) => tr({ la, los }[PP_MUNDOS[m].art] || el, { mundo: tr(PP_MUNDOS[m].nombre) });

function ppBotonSaltarJefe(t, d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) return;
  const b = ppBoton('', 'pp-btn2 pp-rosa', () => ppVentanaAbrirMundo(d));
  b.innerHTML = `${tr('ABRIR MUNDO {n}', { n: r.siguiente + 1 })} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
  t.appendChild(b);
}
// la miniatura del mundo: su fondo recortado en apaisado (sin el dibujo aún, un degradado rosa)
function ppMiniMundo(m) {
  const cv = document.createElement('canvas'), W = 240, H = 135, im = PP_IMG[PP_MUNDOS[m].fondo];
  cv.width = W; cv.height = H; cv.className = 'pp-mini-mundo';
  const c = cv.getContext('2d');
  if (im) { const h = im.width * H / W; c.imageSmoothingEnabled = PP_LISO; c.drawImage(im, 0, (im.height - h) / 2, im.width, h, 0, 0, W, H); }
  else { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd1ec'); gr.addColorStop(1, '#c8f0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
  return cv;
}
// ¿abrir el mundo siguiente? Con las perlas justas o más, ABRIR; si no llegan, cuántas faltan y la tienda (que vuelve aquí)
function ppVentanaAbrirMundo(d) {
  const r = ppSaltoOferta(d);
  if (!r.ok) { ppAlCamino(); return; }
  if (PP_CARGA.espera(PP_CARGA.deMundo(r.siguiente), () => ppVentanaAbrirMundo(d), ppAlCamino)) return;   // la miniatura es el fondo del mundo siguiente (js/comun/partida/carga-dibujos.js)
  const sig = r.siguiente, paga = PP_SALTO.paga(SAVE.perlas || 0, r.perlas);
  const t = ppAbre(`<h2>${ppConArt(sig, '¿Abrir la {mundo}?', '¿Abrir el {mundo}?', '¿Abrir los {mundo}?')}</h2>`);
  t.appendChild(ppMiniMundo(sig));
  const espera = ppConArt(d.mundo, 'Te espera en la {mundo}: vuelve cuando quieras.', 'Te espera en el {mundo}: vuelve cuando quieras.', 'Te espera en los {mundo}: vuelve cuando quieras.');
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Pasas al mundo {n} sin ganar a este jefe.', { n: sig + 1 })} ${espera}</p><p class="pp-sub">${tr('Su modo difícil se abre cuando le ganes.')}</p>`);
  if (paga.ok) {
    const b = ppBoton('', 'pp-btn2 pp-verde', () => ppConfirmaPerlas(r.perlas, ppMiniMundo(sig), () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)));   // tarea 438
    b.innerHTML = `${tr('ABRIR')} · ${ppPerlasPrecioHtml(r.perlas, 26)}`;
    t.appendChild(b);
  } else {
    t.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('Te faltan {n} perlas: tienes {x} y cuesta {p}.', { n: paga.faltan, x: SAVE.perlas || 0, p: r.perlas })}</b></p>`);
    t.appendChild(ppBoton(tr('TIENDA'), 'pp-btn2 pp-oro', () => ppTienda(() => ppVentanaAbrirMundo(d), 'perlas')));
  }
  t.appendChild(ppBoton(tr('Ahora no'), 'pp-btn2 pp-azul', ppAlCamino));
}
// pagar y saltar: el camino pasa al nivel 1 del mundo siguiente y el jefe queda pendiente
function ppSaltaJefe(d, r) {
  const e = ppAvanceSaltaJefe(d.mundo);   // lo decide PP_AVANCE (js/comun/partida/avance-juego.js)
  if (!e) { ppAlCamino(); return; }
  if (!ppPerlas(-r.perlas, 'mundo')) { ppFaltanPerlas(r.perlas, () => ppSaltaJefe(d, r), () => ppVentanaAbrirMundo(d)); return; }   // no llegaban de verdad (lo pendiente con el servidor): a la tienda, que vuelve aquí
  ppAvanceAplica(e);
  ppGuardaCamino(); play('ppVictoria');
  ppVentanaMundoAbierto(r.siguiente);
}
function ppVentanaMundoAbierto(m) {
  const t = ppAbre(`<h2>${tr('¡Mundo abierto!')}</h2>`);
  t.appendChild(ppMiniMundo(m));
  t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Mundo {n}: {nombre}.', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) })}</p>`);
  t.appendChild(ppBoton(tr('¡VAMOS!'), 'pp-btn', () => { ppMapaVer(m, 0); ppAlCamino(); }));
}

;
// Fans of Pop · EL DIBUJO DEL PERFIL DE JUGADOR (tarea #41, ADR 130): el panel que se ve en «Mi perfil», en el VS de los duelos y en la ficha de un amigo (fondo,
// marco, personaje, frase, nombre, título y pegatinas) y las muestras pequeñas de cada cosa del catálogo para la pantalla de elegir.
// Los adornos de los marcos y lo que acompaña a las entradas son dibujos de Yoshi (`img` en js/comun/coleccion/perfil-catalogo.js; si aún no han llegado, el
// repuesto dibujado por código). Los efectos de pop siguen por código hasta la tarea #110.
// Solo dibuja: no sabe de perlas ni de servidor. Recibe un perfil ya limpio (PP_PERFIL.limpia) y el catálogo (PP_MI.cat).
'use strict';
const PP_PF_TINTA = '#7a3a7a';
/* ---------- adornos de los marcos y de los efectos ---------- */
const PP_PF_ADORNOS = {
  flor(c, s, col) { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; c.fillStyle = col; c.beginPath(); c.arc(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, s * 0.22, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(0, 0, s * 0.17, 0, Math.PI * 2); c.fill(); },
  corazon(c, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, s * 0.42); c.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.3, -s * 0.6, 0, -s * 0.22); c.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.7, -s * 0.1, 0, s * 0.42); c.fill(); },
  estrella(c, s, col) { c.fillStyle = col; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.22 : s * 0.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  punto(c, s, col) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, s * 0.3, 0, Math.PI * 2); c.fill(); },
  perla(c, s) { const g = c.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.4); g.addColorStop(0, '#fff'); g.addColorStop(1, '#f3b8e6'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 0.36, 0, Math.PI * 2); c.fill(); },
  // el acebo del Mundo de Nieve (tarea 857): dos hojas verdes con su punta y tres bayas rojas
  acebo(c, s) {
    c.fillStyle = '#2fa24f'; c.strokeStyle = '#1b6e34'; c.lineWidth = s * 0.05;
    for (const a of [-0.9, 0.9]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.34, -s * 0.12, s * 0.46, -s * 0.34); c.quadraticCurveTo(s * 0.1, -s * 0.38, 0, 0); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#e22d4a';
    for (const [x, y] of [[-s * 0.08, s * 0.04], [s * 0.1, s * 0.02], [0, -s * 0.12]]) { c.beginPath(); c.arc(x, y, s * 0.1, 0, Math.PI * 2); c.fill(); }
  },
  arcoiris(c, s) { ['#ff8a8a', '#ffd166', '#7be0a0', '#7ec8ff'].forEach((col, k) => { c.strokeStyle = col; c.lineWidth = s * 0.11; c.beginPath(); c.arc(0, s * 0.2, s * (0.46 - k * 0.11), Math.PI, 0); c.stroke(); }); },
};
function ppPfAdorno(c, tipo, x, y, s, col) {
  const f = PP_PF_ADORNOS[tipo]; if (!f) return;
  c.save(); c.translate(x, y); f(c, s, col); c.restore();
}
/* ---------- el marco ---------- */
// el borde con los colores del marco (de arriba abajo) y sus adornos en las esquinas y a media altura
function ppPfMarco(c, marco, x, y, w, h, r, grosor) {
  const cols = (marco && marco.colores) || ['#ffffff', '#ffd1ec'], g = c.createLinearGradient(x, y, x + w, y + h);
  cols.forEach((col, k) => g.addColorStop(cols.length > 1 ? k / (cols.length - 1) : 0, col));
  c.save();
  c.lineWidth = grosor + 4; c.strokeStyle = '#c43a84'; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  c.lineWidth = grosor; c.strokeStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
  if (marco && marco.sellos) ppPfSellos(c, x, y, w, h, grosor);
  if (marco && marco.adorno) {
    const s = grosor * 2.6, col = cols[cols.length - 1], m = grosor * 0.4;
    for (const [ax, ay] of [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m], [x, y + h / 2], [x + w, y + h / 2]]) {
      if (marco.img && ppDibujaEn(c, marco.img, ax, ay, s * 1.15, true)) continue;   // el adorno de Yoshi
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ax, ay, s * 0.52, 0, Math.PI * 2); c.fill();
      ppPfAdorno(c, marco.adorno, ax, ay, s, col);
    }
  }
  c.restore();
}
// el marco de la agenda de Lola (tarea 823, opción A «medallas redondas» de Pepins, 11-12-2026): el sello del pasaporte de cada mundo abierto
// (PP_RETOS_DATOS.MUNDOS) en una medalla blanca con el aro de su color, repartidas por todo el borde. Los sellos se piden la primera vez;
// hasta que llegan, la medalla va solo con su aro
const ppPfSellos = (() => {
  const pedidos = new Set();   // cada sello se pide una sola vez
  const pide = k => { if (pedidos.has(k)) return; pedidos.add(k); ppCargaUna(k, ppDibujoRuta(k), () => new Image()); };
  return (c, x, y, w, h, grosor) => {
    const mundos = PP_RETOS_DATOS.MUNDOS.slice(0, PP_MUNDOS.length), r = grosor * 1.3, per = 2 * (w + h);
    mundos.forEach((m, i) => {
      let d = ((i + 0.5) * per) / mundos.length, px, py;
      if (d < w) { px = x + d; py = y; } else if ((d -= w) < h) { px = x + w; py = y + d; } else if ((d -= h) < w) { px = x + w - d; py = y + h; } else { px = x; py = y + h - (d - w); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      c.lineWidth = Math.max(1.5, grosor * 0.25); c.strokeStyle = m.color; c.stroke();
      if (!ppDibujaEn(c, m.sello, px, py, r * 1.35, true)) pide(m.sello);
    });
  };
})();
/* ---------- el fondo ---------- */
// la imagen del mundo recortada para llenar la caja (o un degradado rosa si aún no ha llegado)
function ppPfFondo(c, k, x, y, w, h) {
  const im = PP_IMG[k];
  if (!im) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe3f1'); g.addColorStop(1, '#ffb3d9'); c.fillStyle = g; c.fillRect(x, y, w, h); return; }
  const esc = Math.max(w / im.width, h / im.height), sw = w / esc, sh = h / esc;
  c.imageSmoothingEnabled = true;
  c.drawImage(im, (im.width - sw) / 2, (im.height - sh) * 0.62, sw, sh, x, y, w, h);
}
/* ---------- el panel entero ---------- */
function ppPfBocadillo(c, texto, cx, y, ancho, tam) {
  c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  const lineas = ppEnvuelve(c, texto, ancho - 24).slice(0, 2), alto = lineas.length * tam * 0.9 + 16;
  const w = Math.min(ancho, Math.max(...lineas.map(l => c.measureText(l).width)) + 28);
  c.fillStyle = '#fff'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - w / 2, y, w, alto, 14); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 8, y + alto - 1); c.lineTo(cx, y + alto + 10); c.lineTo(cx + 8, y + alto - 1); c.fill();
  lineas.forEach((l, k) => ppTexto(c, l, cx, y + 8 + tam * 0.45 + k * tam * 0.9, tam, PP_PF_TINTA, 'center', '#fff'));
  return alto + 10;
}
// `insignia`: la medalla «Fundador» (tarea 415) a la izquierda del nombre; el nombre se corre y se acorta para dejarle sitio
function ppPfPlaca(c, nombre, titulo, cx, y, ancho, tam, insignia = false) {
  c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = '#ff9ccf'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(cx - ancho / 2, y, ancho, tam * 2.25, 14); c.fill(); c.stroke();
  const m = insignia ? tam * 1.15 : 0;
  let n = String(nombre); c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
  while (n.length > 3 && c.measureText(n).width > ancho - 20 - m) n = n.slice(0, -2) + '…';
  const nx = cx + m / 2;
  ppTexto(c, n, nx, y + tam * 0.7, tam, '#2a1a3a', 'center', '#fff');
  if (insignia) ppApoyoPinta(c, 'of-fundador', nx - c.measureText(n).width / 2 - m * 0.55, y + tam * 0.72, m);
  ppTexto(c, titulo, cx, y + tam * 1.62, tam * 0.72, '#c43a84', 'center', '#fff');
}
// `P`: el perfil (ids), `cat`: el catálogo, `t`: el reloj de la animación. La caja es (x, y, w, h), más alta que ancha.
function ppPerfilPanel(c, P, cat, nombre, x, y, w, h, t = 0) {
  const de = (tipo, id) => PP_PERFIL.busca(cat, tipo, id) || {}, r = 22, g = Math.max(6, Math.round(w * 0.04));
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
  ppPfFondo(c, de('fondo', P.fondo).img, x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, w, h);
  c.restore();
  const cx = x + w / 2, tam = Math.max(16, w * 0.12), alto = ppPfBocadillo(c, tr(de('frase', P.frase).texto || ''), cx, y + g + 8, w - g * 2 - 12, tam);
  const placaY = y + h - g - tam * 2.25 - 8, hueco = placaY - (y + g + 8 + alto), radio = Math.min(w * 0.3, hueco * 0.36);
  const py = y + g + 8 + alto + hueco * 0.46 + Math.sin(t * 2.4) * 3;
  c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(cx, py + radio * 0.98, radio * 0.95, radio * 0.26, 0, 0, Math.PI * 2); c.fill();
  ppSlimeRepuestoOImagen(c, P.personaje, cx, py, radio, t, 1);
  const peg = P.pegatinas || [], lado = Math.min(w * 0.17, 40);
  peg.forEach((id, k) => ppPfPegatina(c, de('pegatina', id), cx + (k - (peg.length - 1) / 2) * (lado + 4), placaY - lado * 0.56, lado));
  ppPfPlaca(c, nombre, tr(de('titulo', P.titulo).texto || ''), cx, placaY, w - g * 2 - 12, tam, !!P.insignia);
  ppPfMarco(c, de('marco', P.marco), x, y, w, h, r, g);
}
/* ---------- las muestras del catálogo (un lienzo cuadrado por cosa) ---------- */
// dónde va el dibujo de cada entrada en su muestra: [x, y, lado] en partes del lienzo (Lola está en 0.56, 0.54)
const PP_PF_ENTRADA_MUESTRA = Object.freeze({ nube: [0.56, 0.8, 0.62], salto: [0.56, 0.8, 0.42], giro: [0.56, 0.54, 0.8] });
// el panel del perfil de otra persona (un amigo o quien te pide un corazón) en su propio lienzo, animado mientras está en pantalla.
// Lo que llega se limpia contra el catálogo (lo que no existe vuelve a lo de serie); sin perfil, Lola de serie. Solo se anima el último que se abrió.
const PP_PF_LIENZO = { reloj: 0 };
function ppPerfilLienzo(perfil, nombre) {
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1), W = 220, H = 290;
  cv.className = 'pp-pf-panel'; cv.width = W * px; cv.height = H * px; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const c = cv.getContext('2d'), turno = ++PP_PF_LIENZO.reloj;
  const P = perfil ? PP_PERFIL.limpia(perfil, PP_MI.cat, null) : PP_PERFIL.inicial(PP_MI.cat);
  const pinta = t => {
    if (turno !== PP_PF_LIENZO.reloj || !cv.isConnected) return;   // otra ventana: este lienzo ya no se usa
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, W, H);
    ppPerfilPanel(c, P, PP_MI.cat, nombre || tr('Alguien'), 13, 13, W - 26, H - 26, t / 1000);
    requestAnimationFrame(pinta);
  };
  requestAnimationFrame(() => requestAnimationFrame(pinta));
  return cv;
}
function ppPfMuestraEntrada(c, d, L) {
  const [x, y, l] = PP_PF_ENTRADA_MUESTRA[d.id] || [0.5, 0.5, 0.5];
  ppDibujaEn(c, d.img, L * x, L * y, L * l, true);
}
// una pegatina centrada en (cx, cy) de `lado`: el dibujo de Yoshi o, si aún no lo tiene (`repuesto`), una por código: la burbuja arcoíris con
// brillitos de la burbuja sorpresa de la raid (PP_RAID_CERCA_TIPOS, tarea 626); o la taza y los churros de las pegatinas del café (tarea 415)
// el repuesto del duende del Mundo de Nieve (tarea 857): cara redonda con el gorro verde y su borla blanca
function ppPfDuende(c, cx, cy, lado) {
  const r = lado * 0.3, y = cy + lado * 0.1;
  c.save(); c.lineJoin = 'round'; c.lineWidth = lado * 0.04; c.strokeStyle = '#1a1030';
  c.fillStyle = '#ffe2c4'; c.beginPath(); c.arc(cx, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#3ba95a'; c.beginPath(); c.moveTo(cx - r * 1.15, y - r * 0.2); c.lineTo(cx, y - r * 2.1); c.lineTo(cx + r * 1.15, y - r * 0.2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, y - r * 2.1, r * 0.28, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#1a1030'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.4, y + r * 0.05, r * 0.1, 0, Math.PI * 2); c.fill(); }
  c.beginPath(); c.arc(cx, y + r * 0.25, r * 0.28, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
}
function ppPfPegatina(c, d, cx, cy, lado) {
  if (d && d.repuesto === 'duende' && !ppDibujaEn(c, d.img, cx, cy, lado, true)) { ppPfDuende(c, cx, cy, lado); return; }
  if (d && (d.repuesto === 'taza' || d.repuesto === 'churros')) { ppApoyoPinta(c, d.img, cx, cy, lado); return; }   // la taza y los churros del café (tarea 415): su imagen o, si no, el repuesto (js/comun/dibujo/apoyo-dibujos.js)
  if (!d || ppDibujaEn(c, d.img, cx, cy, lado, true) || d.repuesto !== 'arcoiris') return;
  const T = PP_RAID_CERCA_TIPOS;
  c.save(); c.translate(cx - lado / 2, cy - lado / 2);
  T.pinta(c, lado, T.SORPRESA, (cc, x, y, r) => ppPintaCaraVariada(cc, x, y, r, PP_CARAS.despierta[1], 1, 0, 1), () => {});
  c.restore();
}
const PP_PF_MUESTRAS = {
  personaje: (c, d, L) => ppSlimeRepuestoOImagen(c, d.id, L / 2, L / 2, L * 0.4, 0, 1),
  pegatina: (c, d, L) => { ppPfPegatina(c, d, L / 2, L / 2, L * 0.86); },
  marco: (c, d, L) => { c.fillStyle = '#fff5fb'; c.beginPath(); c.roundRect(L * 0.14, L * 0.14, L * 0.72, L * 0.72, 10); c.fill(); ppPfMarco(c, d, L * 0.14, L * 0.14, L * 0.72, L * 0.72, 10, L * 0.09); },
  fondo: (c, d, L) => { c.save(); c.beginPath(); c.roundRect(4, 4, L - 8, L - 8, 12); c.clip(); ppPfFondo(c, d.img, 4, 4, L - 8, L - 8); c.restore(); },
  // el efecto de pop: un anillo y las cositas que saltan al hacer pop
  efecto(c, d, L) {
    const col = d.color || '#ff9ccf', forma = { corazones: 'corazon', estrellas: 'estrella', confeti: 'punto', burbujitas: 'perla' }[d.id];
    c.strokeStyle = col; c.lineWidth = L * 0.06; c.beginPath(); c.arc(L / 2, L / 2, L * 0.17, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.3, x = L / 2 + Math.cos(a) * L * 0.34, y = L / 2 + Math.sin(a) * L * 0.34;
      if (forma) ppPfAdorno(c, forma, x, y, L * 0.2, d.id === 'confeti' ? ['#7ec8ff', '#ffd166', '#ff8cc6', '#7be0a0'][k % 4] : col);
      else { c.strokeStyle = col; c.lineWidth = L * 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(L / 2 + Math.cos(a) * L * 0.27, L / 2 + Math.sin(a) * L * 0.27); c.lineTo(x, y); c.stroke(); }
    }
  },
  // la entrada: Lola llegando de esa manera
  entrada(c, d, L) {
    c.strokeStyle = '#ff8cc6'; c.lineWidth = L * 0.05; c.lineCap = 'round'; c.setLineDash([L * 0.02, L * 0.1]);
    c.beginPath();
    if (d.id === 'salto') { c.moveTo(L * 0.1, L * 0.78); c.quadraticCurveTo(L * 0.3, L * 0.02, L * 0.56, L * 0.5); }
    else if (d.id === 'giro') c.arc(L * 0.56, L * 0.54, L * 0.36, Math.PI * 0.9, Math.PI * 2.3);
    else if (d.id !== 'nube') { c.moveTo(L * 0.06, L * 0.6); c.lineTo(L * 0.3, L * 0.6); }
    c.stroke(); c.setLineDash([]);
    if (d.img && PP_IMG[d.img]) ppPfMuestraEntrada(c, d, L);   // el dibujo de Yoshi: la nube debajo, el polvo al caer, las estrellitas al girar
    else if (d.id === 'nube') { c.fillStyle = '#fff'; c.strokeStyle = '#9fdcff'; c.lineWidth = 3; for (const [x, y, r] of [[0.36, 0.8, 0.13], [0.56, 0.84, 0.16], [0.74, 0.8, 0.12]]) { c.beginPath(); c.arc(L * x, L * y, L * r, 0, Math.PI * 2); c.fill(); c.stroke(); } }
    ppSlimeRepuestoOImagen(c, 'lola', L * 0.56, L * 0.54, L * 0.25, 0, 1);
  },
};
// un lienzo con la muestra de una cosa; null si esa cosa es solo texto (frases y títulos)
function ppPerfilMuestra(tipo, d, lado = 84) {
  const f = PP_PF_MUESTRAS[tipo]; if (!f) return null;
  const cv = document.createElement('canvas'), px = Math.min(2, window.devicePixelRatio || 1);
  cv.width = lado * px; cv.height = lado * px; cv.style.width = lado + 'px'; cv.style.height = lado + 'px';
  const c = cv.getContext('2d'); c.scale(px, px);
  f(c, d, lado);
  return cv;
}

;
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
function ppPfSaldo(tam) {
  const valen = PP_MI.yo().perlas, deMas = (SAVE.perlas || 0) > valen;
  return ppPerlasHtml(valen, tam) + (deMas ? `<br><small class="pp-pf-nota">${tr('Las perlas de prueba no valen aquí')}</small>` : '');
}
function ppPfResumen() {
  const P = PP_MI.perfil(), d = (tipo, id) => PP_MI.dato(tipo, id) || {};
  const r = ppPfEl('div', 'pp-pf-resumen', `<p class="pp-sub">${tr('Así te verán en los duelos.')}</p>
    <p class="pp-pf-saldo">${tr('Tienes:')} ${ppPfSaldo(28)}</p>
    <p class="pp-pf-linea"><b>${tr('Efecto')}</b> ${tr(d('efecto', P.efecto).nombre || '')}</p>
    <p class="pp-pf-linea"><b>${tr('Entrada')}</b> ${tr(d('entrada', P.entrada).nombre || '')}</p>`);
  if (PP_POPS_JUEGO.activo()) r.appendChild(PP_POPS_VISTA.botonPerfil(() => ppVentanaPerfil()));   // la biblioteca de pops (tarea 708)
  if (!PP_SRV.puedeComprar()) r.insertAdjacentHTML('beforeend', `<p class="pp-pf-nota">${tr('Para comprar hace falta conexión y tu cuenta')}</p>`);
  r.appendChild(ppBoton(tr('CAMBIAR NOMBRE'), 'pp-btn2 pp-pf-mas', ppVentanaNombre));   // js/comun/coleccion/pantalla-nombre.js (tarea 782)
  const b = ppBoton('', 'pp-btn2 pp-oro pp-pf-mas', () => ppTienda(() => ppVentanaPerfil(), 'perlas'));
  b.innerHTML = `${ppIcono('i-perlas', 26, '#ffd1ec')}${tr('MÁS PERLAS')}`;
  r.appendChild(b);
  return r;
}
/* ---------- una cosa del catálogo ---------- */
function ppPfEstado(tipo, id) {
  if (PP_MI.puesto(tipo, id)) return `<b class="pp-pf-puesto">${tr('Puesto')}</b>`;
  if (PP_MI.loTengo(tipo, id)) return `<b class="pp-pf-tuyo">${tr(tipo === 'pegatina' ? 'Añadir' : 'Ponerlo')}</b>`;
  if (PP_MI.dato(tipo, id).evento) return `<b class="pp-pf-tuyo">${tr('Mundo de Nieve')}</b>`;   // premio del evento de Navidad (tarea 857)
  if (PP_MI.dato(tipo, id).agenda) return `<b class="pp-pf-tuyo">${tr('Agenda')}</b>`;   // el cofre de la agenda de Lola (tarea 823)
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
function ppPerfilToca(tipo, id) {
  if (PP_PF.ocupado) return;
  PP_PF.aviso = '';
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).evento) { PP_PF.aviso = tr('Es un premio del Mundo de Nieve: llega a su tramo de copos.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).agenda) { PP_PF.aviso = tr('Es el premio de la agenda de Lola: complétala entera.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).pasaporte) { PP_PF.aviso = tr('Es el premio del pasaporte: consigue los 10 sellos de su región.'); ppVentanaPerfil(); return; }
  if (!PP_MI.loTengo(tipo, id) && PP_MI.dato(tipo, id).logro) { PP_PF.aviso = tr('Se consigue con un logro de combo: míralos en el Pase.'); ppVentanaPerfil(); return; }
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
  const antes = ppPfAbierta() && !tab && $pp('.pp-pf-lista') ? $pp('.pp-pf-lista').scrollTop : 0;
  PP_PF.compra = null; PP_MI.pideNombre();
  const t = ppAbre(`<h2>${tr('Mi perfil')}</h2>`, true);
  t.classList.add('pp-perfil', 'pp-pf-grande');   // grande, con su marco (tarea 797): solo la lista; comprar y el nombre siguen pequeñas
  const arriba = ppPfEl('div', 'pp-pf-arriba'); arriba.append(ppPfPanel(), ppPfResumen()); t.appendChild(arriba);
  if (PP_PF.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_PF.aviso)));
  const tabs = ppPfEl('div', 'pp-tabs pp-pf-tabs');
  for (const [k, txt] of PP_PF_TABS) {
    const b = ppPfEl('button', 'pp-tab' + (PP_PF.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaPerfil(k); }; tabs.appendChild(b);
  }
  t.appendChild(tabs);
  const lista = ppPfEl('div', 'pp-pf-lista' + (PP_PF.tab === 'frase' || PP_PF.tab === 'titulo' ? ' pp-pf-ancha' : ''));
  // los del álbum, solo si los tienes (tarea #142); los de logro de combo, siempre (tarea 396); los aún solo de la alfa, en la alfa o si ya los tienes (perfil.js visible)
  const sale = d => PP_PERFIL.visible(d, PP_MI.loTengo(PP_PF.tab, d.id), ppPfVeAlfa());
  for (const d of PP_MI.cat[PP_PF.tab]) if (sale(d)) lista.appendChild(ppPfCosa(PP_PF.tab, d));
  t.appendChild(lista);
  if (PP_PF.tab === 'pegatina') t.appendChild(ppPfEl('p', 'pp-sub', `<small>${tr('Llevas {n} de {t} pegatinas para lanzar en el duelo.', { n: PP_MI.perfil().pegatinas.length, t: PP_PERFIL.PEGATINAS })}</small>`));
  ppBotonVolver(t, ppCierra, { tema: 'perfil' });
  lista.scrollTop = antes;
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

;
// Fans of Pop · CAMBIAR TU NOMBRE desde MI PERFIL (tarea 782; Arkioner, 10-12-2026): el botón CAMBIAR NOMBRE del perfil (js/comun/coleccion/pantalla-perfil.js)
// abre esta ventana. El nombre es el de la cuenta, el mismo en todos los juegos y en la web (servidor/36-perfil.sql); se cambia gratis una vez cada 7 días
// (servidor/299): si aún no toca, el servidor dice desde qué día y aquí se enseña. Las reglas, sus avisos y el caso de uso son de core
// (core/js/cuenta/dominio/nombre.js, CUENTA_NOMBRE, y cuenta/aplicacion/nombre-casos.js, CUENTA_NOMBRE_CASOS; tarea 787); el nombre ya cambiado
// se le pasa a PP_MI (js/comun/coleccion/perfil-juego.js) para el panel y el VS.
// · ppNombreCambia(escrito): el caso de uso de core y, si dice que sí, apuntarlo en el perfil; { ok: true, nombre } o { ok: false, motivo, desde }.
// · Un invitado no tiene nombre de cuenta: se le explica y se le lleva a crearla (window.pedirCuenta); al volver se abre otra vez esta ventana.
// Tests en tests/pop/comun/coleccion/pantalla-nombre.test.mjs.
'use strict';
const ppNombreEsInvitado = () => typeof CUENTA !== 'undefined' && !!CUENTA.activa && !!CUENTA.invitado;
const ppNombreAviso = r => tr(CUENTA_NOMBRE.aviso(r.motivo), { f: CUENTA_NOMBRE.cuando(r.desde, typeof IDIOMA !== 'undefined' ? IDIOMA.actual : 'es') });
async function ppNombreCambia(escrito) {
  const r = await CUENTA_NOMBRE_CASOS.sesion.cambiar(escrito);
  if (r.ok) PP_MI.apuntaNombre(r.nombre);
  return r;
}
let ppNombreOcupado = false;
async function ppNombreGuarda(campo, aviso, boton) {
  if (ppNombreOcupado) return;
  ppNombreOcupado = true; boton.disabled = true; aviso.classList.remove('malo'); aviso.textContent = tr('Comprobando…');
  try {
    const r = await ppNombreCambia(campo.value);
    if (!r.ok) { play('deny'); aviso.textContent = ppNombreAviso(r); aviso.classList.add('malo'); return; }
    play('ppPremio'); ppFlota(tr('Ahora te llamas {n}', { n: r.nombre }), 270, 300, '#4fc964');
    if (campo.isConnected) ppVentanaPerfil();   // si mientras contestaba el servidor ya se fue de esta ventana, no se le lleva al perfil
  } finally { ppNombreOcupado = false; boton.disabled = false; }
}
// un invitado: explicación y el camino a crear la cuenta
function ppNombreInvitado(t) {
  const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = tr(CUENTA_NOMBRE.AVISOS.sin_cuenta); t.appendChild(p);
  t.appendChild(ppBoton(tr('CREAR CUENTA'), 'pp-btn', () => { ppCierra(); if (typeof window.pedirCuenta === 'function') window.pedirCuenta(CUENTA_NOMBRE.AVISOS.sin_cuenta, 'pop-nombre'); }));
}
function ppVentanaNombre() {
  const t = ppAbre(`<h2>${tr('Tu nombre')}</h2>`);
  t.classList.add('pp-perfil');
  ppBotonVolver(t, () => ppVentanaPerfil(), { tema: 'perfil' });
  if (ppNombreEsInvitado()) { ppNombreInvitado(t); return t; }
  const sub = document.createElement('p'); sub.className = 'pp-sub';
  sub.textContent = tr('Así te verán en los duelos, el ranking y tus amigos, en todos los juegos. Puedes cambiarlo gratis una vez cada {n} días.', { n: CUENTA_NOMBRE.DIAS });
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-nombre'; campo.maxLength = CUENTA_NOMBRE.MAX; campo.value = PP_MI.nombreCuenta();
  campo.autocomplete = 'nickname'; campo.spellcheck = false; campo.setAttribute('aria-label', tr('Tu nombre'));
  const aviso = document.createElement('p'); aviso.className = 'pp-pf-nombre-aviso'; aviso.setAttribute('role', 'status');
  const boton = ppBoton(tr('GUARDAR'), 'pp-btn', () => ppNombreGuarda(campo, aviso, boton));
  campo.oninput = () => { if (aviso.classList.contains('malo')) { aviso.textContent = ''; aviso.classList.remove('malo'); } };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(sub, campo, aviso, boton);
  return t;
}
// un invitado que crea la cuenta desde aquí vuelve a esta ventana
// (solo si sigue en la portada o el camino y sin otra ventana abierta, como la invitación de amigos; mientras, se pide el nombre de la cuenta nueva para el campo)
hook('cuenta-vuelta', d => {
  if (d !== 'pop-nombre') return;
  PP_MI.pideNombre();
  setTimeout(() => { if ((PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa') && $pp('#pp-modal').hidden) ppVentanaNombre(); }, 1500);
});

;
// Fans of Pop · EL DIBUJO DE UN COMPAÑERO EN EL ÁLBUM (tarea #142, ADR 157): la miniatura de las cartas, la ficha y Mi equipo. Los 13 de
// siempre usan su dibujo de Yoshi (o su repuesto, ppMiniatura de js/comun/dibujo/sprites.js); los Animales con dibujo de Yoshi (PP_ANIMALES_CON_DIBUJO, js/comun/dibujo/sprites.js),
// el suyo; los que no lo tienen (el caballito, que se está repitiendo) van dibujados por código en SVG: cuerpo de gelatina con su color, coloretes y el adorno de cada uno (orejas, pico, pinzas…), como el boceto que
// aprobó Pepins. La silueta «?» es la de los que aún no tienes; la de los escondidos (ADR 199) es su propio dibujo de un solo color
// (ppCompSombra), con su momento dibujado (lunita o solecito, ppCompMomento).
'use strict';
// el adorno de cada Animal (el del boceto) y si va detrás del cuerpo
const PP_COMP_ADORNO = Object.freeze({
  ardilla: 'cola', castor: 'dientes', capibara: 'orejitas', pinguino: 'pico', pato: 'pico', cangrejo: 'pinzas', osito: 'orejitas',
  mariquita: 'antena', zorro: 'orejas', suricata: 'orejitas', mapache: 'antifaz', pulpito: 'tentaculos', mariposa: 'alas',
  luciernaga: 'antena', erizo: 'pinchos', huron: 'antifaz', pezglobo: 'pinchos', caballito: 'cola', panda: 'orejitas', mechavaca: 'cuernos',
  muneco: 'nieve',   // el del Mundo de Nieve (tarea 857, companeros-evento.js)
});
const PP_COMP_DETRAS = Object.freeze(['alas', 'cola', 'pinchos', 'orejas', 'orejitas', 'cuernos', 'antena']);
function ppCompAdornoSvg(tipo, c2) {
  const o = 'stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"';
  const A = {
    orejas: `<path d="M38 38 L32 6 L46 30Z M62 38 L68 6 L54 30Z" fill="${c2}" ${o}/>`,
    orejitas: `<circle cx="30" cy="36" r="9" fill="${c2}" ${o}/><circle cx="70" cy="36" r="9" fill="${c2}" ${o}/>`,
    antena: `<path d="M50 34 L50 16" ${o} fill="none"/><circle cx="50" cy="14" r="5" fill="${c2}" ${o}/>`,
    dientes: `<rect x="44" y="72" width="12" height="8" fill="#fff" ${o}/>`,
    tentaculos: `<path d="M34 92 Q32 100 36 104 M46 94 Q46 102 44 106 M56 94 Q56 102 58 106 M66 92 Q70 100 66 104" fill="none" ${o}/>`,
    alas: `<path d="M22 62 Q4 46 12 70 Q14 80 26 72Z M78 62 Q96 46 88 70 Q86 80 74 72Z" fill="${c2}" ${o}/>`,
    cola: `<path d="M80 80 Q100 70 92 50 Q88 64 76 70Z" fill="${c2}" ${o}/>`,
    pico: `<path d="M44 66 L56 66 L50 74Z" fill="#ffb020" ${o}/>`,
    pinzas: `<path d="M20 64 Q8 56 14 46 Q20 54 24 52Z M80 64 Q92 56 86 46 Q80 54 76 52Z" fill="${c2}" ${o}/>`,
    nieve: '<path d="M30 44 L70 44 L66 24 L34 24Z" fill="#3a3a52" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><rect x="28" y="41" width="44" height="7" rx="3" fill="#d83a4a" stroke="#4a2c2a" stroke-width="2.5"/>'
      + '<path d="M47 67 L53 67 L50 72Z" fill="#ff8a2a" stroke="#4a2c2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 86 Q50 98 78 86 L78 94 Q50 106 22 94Z" fill="#d83a4a" stroke="#4a2c2a" stroke-width="2.5" stroke-linejoin="round"/>',
    antifaz: '<rect x="30" y="56" width="40" height="13" rx="6" fill="#3a2a20"/>',
    pinchos: `<path d="M28 44 L22 30 L36 38 L40 22 L48 36 L56 20 L62 36 L72 26 L72 42" fill="${c2}" ${o}/>`,
    cuernos: `<path d="M34 36 Q26 20 32 16 Q36 26 42 32Z M66 36 Q74 20 68 16 Q64 26 58 32Z" fill="#fff4d0" ${o}/>`,
  };
  return A[tipo] || '';
}
// un Animal dibujado por código (SVG en texto: los colores son datos fijos de js/comun/coleccion/companeros-datos.js)
function ppCompSvg(id) {
  const d = PP_COMP.NUEVOS[id], tipo = PP_COMP_ADORNO[id] || '', ad = ppCompAdornoSvg(tipo, d.color2), detras = PP_COMP_DETRAS.includes(tipo);
  return `<svg viewBox="0 0 100 110" aria-hidden="true">${detras ? ad : ''}
    <path d="M18 92 Q14 44 50 38 Q86 44 82 92 Q50 100 18 92Z" fill="${d.color}" stroke="#4a2c2a" stroke-width="3"/>
    <path d="M26 60 Q30 46 44 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
    <circle cx="40" cy="64" r="5" fill="#4a2c2a"/><circle cx="60" cy="64" r="5" fill="#4a2c2a"/>
    <circle cx="41.5" cy="62.5" r="1.6" fill="#fff"/><circle cx="61.5" cy="62.5" r="1.6" fill="#fff"/>
    <circle cx="32" cy="72" r="4" fill="#ff8aa8" opacity=".55"/><circle cx="68" cy="72" r="4" fill="#ff8aa8" opacity=".55"/>
    <path d="M46 72 Q50 76 54 72" stroke="#4a2c2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>${detras ? '' : ad}</svg>`;
}
const PP_COMP_SILUETA = '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M18 92 Q14 44 50 38 Q86 44 82 92Z" fill="#e9cfc0"/><text x="50" y="80" text-anchor="middle" font-size="34" font-weight="700" fill="#c9a48f">?</text></svg>';
const ppCompCaja = lado => { const caja = document.createElement('span'); caja.className = 'pp-cm-dibujo'; caja.style.width = lado + 'px'; caja.style.height = lado + 'px'; return caja; };
// ¿va dibujado por código? (un Animal que Yoshi aún no ha pintado)
const ppCompEsSvg = id => !!PP_COMP.NUEVOS[id] && !ppTieneImg('sl-' + id);
// la miniatura de un compañero (elemento): su dibujo de Yoshi si ya está; si no, el repuesto (los 13) o el SVG (los Animales)
function ppCompMini(id, lado, falta = false) {
  const caja = ppCompCaja(lado);
  if (falta) caja.innerHTML = PP_COMP_SILUETA;
  else if (ppCompEsSvg(id)) caja.innerHTML = ppCompSvg(id);
  else caja.appendChild(ppMiniatura('sl-' + id, lado));
  return caja;
}
// la miniatura con sus lienzos ya pintados cambiados por imágenes fijas: el móvil pone cada lienzo en una capa aparte y, con las 80 cartas del
// álbum, al hacer scroll no llegaba a pintar las cintas ni las estrellas de algunas (tarea 833). Si el navegador no deja leer el lienzo
// (un dibujo de otro origen), se queda el lienzo: se ve igual, solo pesa más
function ppCompFijo(caja) {
  for (const cv of caja.querySelectorAll('canvas')) {
    let src;
    try { src = cv.toDataURL(); } catch (e) { if (e && e.name === 'SecurityError') continue; throw e; }
    const im = document.createElement('img');
    im.src = src; im.alt = ''; im.draggable = false; im.style.cssText = cv.style.cssText;
    cv.replaceWith(im);
  }
  return caja;
}
// el color de la silueta de un escondido que falta: un tono suave del papel del álbum
const PP_COMP_SOMBRA = '#d9b3a0';
// el dibujo de Yoshi (o su repuesto) relleno de un solo color: se pinta y se tiñe todo lo opaco
function ppCompSombraLienzo(id, lado) {
  const cv = ppMiniatura('sl-' + id, lado), c = cv.getContext('2d');
  c.globalCompositeOperation = 'source-in'; c.fillStyle = PP_COMP_SOMBRA; c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
// la silueta DE VERDAD de un escondido que te falta (ADR 199): su propio dibujo de un solo color, sin detalles, y una «?» pequeña.
// El SVG de los Animales se tiñe con CSS (.pp-cm-sombra en css/companeros.css); el dibujo de Yoshi, en el lienzo
function ppCompSombra(id, lado) {
  const caja = ppCompCaja(lado);
  caja.classList.add('pp-cm-sombra');
  if (ppCompEsSvg(id)) caja.innerHTML = ppCompSvg(id);
  else caja.appendChild(ppCompSombraLienzo(id, lado));
  caja.insertAdjacentHTML('beforeend', '<b class="pp-cm-sombra-q">?</b>');
  return caja;
}
// el momento de un escondido, dibujado: lunita (de noche, modo Difícil) o solecito (de día, camino normal)
const PP_COMP_MOMENTO = Object.freeze({
  noche: '<path d="M15.5 3.5 A9 9 0 1 0 20.5 16 A7 7 0 0 1 15.5 3.5Z" fill="#ffe68a" stroke="#4a6fc0" stroke-width="2.2" stroke-linejoin="round"/><circle cx="19" cy="6" r="1.3" fill="#4a6fc0"/>',
  dia: '<path d="M12 1.8 V4.6 M12 19.4 V22.2 M1.8 12 H4.6 M19.4 12 H22.2 M4.8 4.8 L6.8 6.8 M17.2 17.2 L19.2 19.2 M4.8 19.2 L6.8 17.2 M17.2 6.8 L19.2 4.8" stroke="#ff8a3d" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="5.2" fill="#ffcf3f" stroke="#ff8a3d" stroke-width="2.2"/>',
});
const ppCompMomento = (momento, px) => PP_COMP_MOMENTO[momento] ? `<svg class="pp-cm-momento" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true">${PP_COMP_MOMENTO[momento]}</svg>` : '';
// la estrella dibujada (SVG): llena en oro o vacía en crema
const ppCompEstrella = (llena, px) => `<svg class="pp-cm-est" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6Z" fill="${llena ? '#ffcf3f' : '#f3e2d4'}" stroke="#4a2c2a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
// el candado de una casilla cerrada: el kawaii de todo Pop (img-liso/candado.svg; reporte 116, tarea 632)
const PP_COMP_CANDADO = () => `<img src="${ppDibujoRuta('candado', '.svg')}" width="30" height="30" alt="">`;

;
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
    if (!abierto) { play('select'); PP_REG.aviso = x.estado === 'cerrado' ? tr('Aún no has llegado a este mundo.') : tr('Esta región llega en una próxima actualización.'); ppVentanaRegiones(true); return; }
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

;
// Fans of Pop · LOS RETOS Y EL PASAPORTE EN PANTALLA (adaptador; tarea #152, nodo A12; boceto aprobado por Pepins el 04-12-2026:
// https://claude.ai/artifact/Pe5eo8fskEw6dm1b3evomZ). En el camino, bajo el nombre del mundo, el aviso «Retos 1/3» con 3 bolitas (canvas);
// al tocarlo, la ventana de los 3 retos con su barra y el hueco del sello; desde ella y desde «Mundos», el pasaporte: una página por región
// con un sello por mundo (el dibujo de su mundo que Yoshi ya hizo, en un aro de su color). Lola lo explica la primera vez (PP_TUTO, lola.js).
// Lo que cuenta y paga, en js/comun/retos/retos-juego.js; estilos en css/retos.css.
'use strict';
const PP_RETOS_VISTA = { region: 1 };
// cuántos retos lleva cumplidos el mundo m
const ppRetosCumplidos = m => { const D = ppRetosDe(m), p = ppRetosAvance(m); return D ? D.retos.filter((r, k) => PP_RETOS_R.hecho(r, p[k])).length : 0; };
/* ---------- en el camino (js/comun/camino/mapa.js) ---------- */
// el aviso bajo el nombre del mundo, centrado en (270, y); se toca para abrir la ventana de retos
function ppRetosChipMapa(c, m, y) {
  if (!ppRetosDe(m)) return;
  const n = ppRetosCumplidos(m), sello = !!ppRetosSave().sellos[m], w = 190, h = 44, x0 = 270 - w / 2;
  c.save();
  c.fillStyle = sello ? '#e9fbf3' : '#fff'; c.strokeStyle = sello ? '#22b487' : '#ffc22e'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
  for (let k = 0; k < 3; k++) {
    c.beginPath(); c.arc(x0 + 26 + k * 24, y, 9, 0, Math.PI * 2);
    c.fillStyle = k < n ? '#ffc22e' : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e0a400'; c.stroke();
  }
  ppTexto(c, sello ? tr('¡Sello!') : tr('Retos {n}/3', { n }), x0 + 132, y + 1, 24, sello ? '#1a8a63' : '#7a4a00', 'center', '#fff');
  c.restore();
  PP_BOTONES_MAPA.push({ caja: [x0, y - h / 2 - 6, w, h + 12], f: () => ppVentanaRetos(m) });
}
// al llegar al camino (js/comun/pase/pase.js): un sello recién ganado se estampa en el pasaporte; si no, Lola presenta los retos la primera vez
function ppRetosAlLlegar() {
  const S = ppRetosSave();
  if (S.nuevo !== null && S.nuevo !== undefined && ppRetosDe(S.nuevo)) { const m = S.nuevo; S.nuevo = null; ppGuarda(); ppVentanaPasaporte(ppNumeroDeRegion(m), m); return true; }
  if (ppRetosDe(PP_MAPA.m === null ? ppMundoActual() : PP_MAPA.m)) ppTutorial('retosMapa');
  return false;
}
/* ---------- la ventana de retos ---------- */
function ppRetoFila(r, p) {
  const b = PP_RETOS_R.barra(r, p), ok = PP_RETOS_R.hecho(r, p), pct = Math.round((b.v / b.meta) * 100);
  return `<div class="pp-reto${ok ? ' pp-hecho' : ''}"><div class="pp-reto-txt">${ppEsc(ppRetoTexto(r))}</div>
    <div class="pp-reto-barra"><i style="width:${pct}%"></i></div>
    <div class="pp-reto-pie"><span>${ok ? ppEsc(tr('¡Hecho!')) : `${b.v} / ${b.meta}`}</span><span>${ppIcono('i-moneda', 22)} +${PP_RETOS_DATOS.PAGA.reto.monedas}</span></div></div>`;
}
function ppVentanaRetos(m) {
  const D = ppRetosDe(m); if (!D) return;
  const p = ppRetosAvance(m), sello = !!ppRetosSave().sellos[m];
  const t = ppAbre(`<h2>${tr('Retos del mundo')}</h2>
    <p class="pp-reto-mundo">${ppEsc(tr('Mundo {n} · {nombre}', { n: m + 1, nombre: tr(PP_MUNDOS[m].nombre) }))}</p>
    <div class="pp-retos">${D.retos.map((r, k) => ppRetoFila(r, p[k])).join('')}</div>
    <div class="pp-reto-hueco${sello ? ' pp-hecho' : ''}"><img src="${ppRetosImg(D.sello)}" alt=""><span>${ppEsc(sello ? tr('¡Ya tienes el sello de este mundo!') : tr('Cumple los 3 y te pongo el sello en el pasaporte.'))}</span></div>`);
  t.classList.add('pp-retos-ventana');
  t.appendChild(ppBoton(tr('PASAPORTE'), 'pp-btn', () => ppVentanaPasaporte(ppNumeroDeRegion(m))));
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  // en el Mundo Píxel y en el Espacio Profundo, la segunda vez Lola explica su reto nuevo (la primera, los retos en general)
  const nuevo = SAVE.tuto.retos && D.retos.map(r => PP_RETOS_TUTO_NUEVO[r.tipo]).find(Boolean);
  ppTutorial(nuevo || 'retos');
}
// la explicación de Lola de cada tipo de reto nuevo de una región (PP_TUTO, js/comun/pantallas/lola.js)
const PP_RETOS_TUTO_NUEVO = Object.freeze({ tunel: 'retosTunel', agujero: 'retosAgujero' });
/* ---------- el pasaporte ---------- */
function ppPasaporteSello(m, nuevo) {
  const D = ppRetosDe(m), si = !!ppRetosSave().sellos[m];
  if (!si) return `<div class="pp-sello"><span class="pp-sello-aro"></span><b class="pp-sello-n">${m + 1}</b></div>`;
  return `<div class="pp-sello pp-si${m === nuevo ? ' pp-estampa' : ''}" style="--c:${D.color};--r:${(m % 4) * 3 - 5}deg"><span class="pp-sello-aro"></span><img src="${ppRetosImg(D.sello)}" alt=""><b class="pp-sello-n">${m + 1}</b></div>`;
}
function ppPasaportePestanas(t, n) {
  const fila = document.createElement('div'); fila.className = 'pp-pasa-tabs';
  for (const r of PP_REGIONES) {
    if (!r.mundos.length || !PP_RETOS_DATOS.PREMIOS[r.n]) continue;
    const b = ppBoton(String(r.n), 'pp-pasa-tab' + (r.n === n ? ' pp-on' : ''), () => ppVentanaPasaporte(r.n));
    b.setAttribute('aria-label', tr('Región {n} · {nombre}', { n: r.n, nombre: tr(r.nombre) }));
    fila.appendChild(b);
  }
  if (fila.children.length > 1) t.appendChild(fila);
}
// la página de la región n; `nuevo`: el mundo cuyo sello se acaba de ganar (se estampa con su animación)
function ppVentanaPasaporte(n, nuevo = null) {
  PP_RETOS_VISTA.region = n;
  const R = PP_REGIONES[n - 1], P = ppRetosPasaporte(n), premio = PP_RETOS_DATOS.PREMIOS[n];
  const t = ppAbre(`<h2>${tr('Pasaporte')}</h2>`, true);
  t.classList.add('pp-pasaporte');
  ppPasaportePestanas(t, n);
  t.insertAdjacentHTML('beforeend', `<div class="pp-pasa-libro"><p class="pp-pasa-reg">${ppEsc(tr('Región {n} · {nombre}', { n, nombre: tr(R.nombre) }))} · ${ppEsc(tr('{a} de {b} sellos', { a: P.llevas, b: P.total }))}</p>
    <div class="pp-pasa-sellos">${ppRetosMundosRegion(n).map(m => ppPasaporteSello(m, nuevo)).join('')}</div>
    <div class="pp-pasa-premio${P.completo ? ' pp-hecho' : ''}"><img src="${ppRetosImg(ppRetosFondoPremio(premio, n))}" alt=""><span>${ppEsc(P.completo ? tr('¡Pasaporte completo! Ya tienes su marco y su postal en el perfil.') : tr('Con los 10 sellos: su postal y su marco para el perfil. No se venden.'))}</span></div></div>`);
  ppBotonVolver(t, ppCierra, { tema: 'mundos' });
  if (nuevo !== null) { play('ppPremio'); ppLolaDiceSello(); } else ppTutorial('pasaporte');
}
// el fondo del premio de la región n, del catálogo del perfil; si aún no está en él (el Mundo Píxel, hasta que el servidor lo conozca), el
// fondo de su último mundo, como la postal del Valle
function ppRetosFondoPremio(premio, n) {
  const d = PP_PERFIL_CAT.fondo.find(x => x.id === premio.fondo), M = PP_REGIONES[n - 1].mundos;
  return d ? d.img : (M.length && M[M.length - 1].fondo) || PP_PERFIL_CAT.fondo[0].img;
}
// Lola celebra el sello nuevo: la primera vez explica el pasaporte; después, una frase corta (sin consejos apagados, nada)
function ppLolaDiceSello() { if (!SAVE.tuto.pasaporte) ppTutorial('pasaporte'); else if (!SAVE.sinConsejos) ppLolaDice(tr('¡Sello nuevo! Te lo has ganado tú.')); }

;
// Fans of Pop · LA AGENDA DE LOLA, sus capítulos y páginas (solo datos; tarea 588, estilo «diario de tela» elegido por Pepins el 05-12-2026).
// Cada página es un consejo de Lola: `k` es su clave en PP_TUTO (js/comun/pantallas/lola.js) y la frase que se lee es la de allí, así que
// no se escribe dos veces. `tambien`: otras claves que cuentan como la misma página (la frase corta del combo y la larga, por ejemplo).
// `titulo` va en español y pasa por tr() al pintarse (su inglés, idioma/en-agenda.js). `icono`: un dibujo de img-liso/. `color`: la pestaña.
// Qué está destapado y qué es nuevo lo decide js/comun/agenda/agenda-reglas.js.
'use strict';
const PP_AGENDA_DATOS = (() => {
  const f = Object.freeze;
  const p = (k, titulo, icono, tambien = []) => f({ k, titulo, icono, tambien: f(tambien) });
  const cap = (id, titulo, icono, color, paginas, solo = null) => f({ id, titulo, icono, color, paginas: f(paginas), solo });   // solo: el interruptor sin el que el capítulo no sale ('bote', 'espacio'; agenda-juego.js)
  return f([
    cap('jugar', 'Cómo se juega', 'pg-corazon', '#ffe36e', [
      p('w1n1', 'Hacer pop', 'i-mano'), p('w1n2', 'Caen las de al lado', 'i-burbujas'), p('w1n3', 'Tus toques', 'i-toques3'),
      p('combos', 'Combos', 'i-estrella', ['combo']), p('ayudas', 'Ayudas', 'i-martillo'), p('monedas', 'Monedas', 'i-moneda'),
      p('racha', 'Racha', 'i-racha'), p('dificil', 'Niveles difíciles', 'i-bomba'), p('jefe', 'Nivel jefe', 'sl-ceo'),
      p('cositas', 'Cositas que hacen pop', 'i-moneda'), p('dorado', 'El nivel dorado', 'i-moneda'), p('zoom', 'Tableros grandes: zoom', 'i-mano'),
    ]),
    cap('burbujas', 'Burbujas raras', 'i-cereza', '#ff9cc8', [
      p('w2n1', 'La nata', 'f-cupcake'), p('w3n1', 'La helada', 'i-copo'), p('w4n1', 'La concha', 'i-concha'),
      p('w5n1', 'La cereza', 'i-cereza'), p('w6n1', 'Todo mezclado', 'i-burbujas'), p('w7n1', 'El cohete', 'i-cohete'),
      p('w8n1', 'La burbujeante', 'f-gota'), p('w9n1', 'El pétalo', 'i-petalo'), p('w10n1', 'El Espacio', 'sl-ceoespacial'),
    ]),
    // el Valle Arcoíris (región 2): las aspas que solo enseña su práctica guiada (tarea 902; las aspas y el aspa grande van en el Mundo Píxel, donde las dice Lola)
    cap('valle', 'Valle Arcoíris', 'sl-ceoarcoiris', '#d9b8ff', [
      p('w13n1', 'El aspa de hielo', 'i-copo'), p('w15n1', 'El aspa larga', 'i-estrella'), p('w16n1', 'El camaleón', 'pg-arcoiris'),
    ]),
    // el Mundo Píxel (región 3, tarea 614; abierto a todos con la tarea 621)
    cap('pixel', 'Mundo Píxel', 'i-moneda', '#9fe8b0', [
      p('w21n1', 'El túnel', 'i-burbujas'), p('w22n1', 'Todas las filas', 'i-burbujas'), p('w23n1', 'Arriba y abajo', 'i-petalo'),
      p('w24n1', 'Sin bordes', 'i-estrella'), p('w25n1', 'La moneda píxel', 'i-moneda'), p('w26n1', 'El tesoro escondido', 'i-cofre'),
      p('w27n1', 'El aspa con túnel', 'i-estrella'), p('w28n1', 'Viejos amigos', 'i-cohete'), p('w29n1', 'Todo a la vez', 'i-burbujas'),
      p('w30n1', 'El rey píxel', 'sl-ceo'),
      p('pixelTubo', 'Las tuberías', 'i-burbujas'), p('retosTunel', 'Retos del túnel', 'i-estrella'),
      p('caminoPixel', 'Secretos del camino', 'i-burbujas'), p('caminoMoneda', 'La moneda escondida', 'i-moneda'),
      p('caminoComp', 'Tu compañero te espera', 'sl-minerito'), p('monedasPixel', 'Las 10 monedas', 'i-moneda'),
      // los escondidos de Duelos y Pesadilla (tarea 723)
      p('r3_teletransporte', 'Teletransporte', 'sl-telescopito'), p('r3_lag', 'Lag', 'sl-lagui'), p('r3_encoger', 'Encoger', 'sl-encogidin'),
      p('r3_doblefila', 'Doble fila', 'sl-chipito'), p('r3_pausa', 'Pausa', 'sl-consolita'), p('r3_fotosol', 'Foto de la solución', 'sl-camaritaojo'),
      p('r3_arranque', 'Arranque', 'sl-teletorrecita'), p('r3_guardar', 'Guardar partida', 'sl-cartuchito'), p('r3_filasverdes', 'Filas en verde', 'sl-torrecitargb'),
      p('r3_calorfrio', 'Caliente o frío', 'sl-cargandito'),
      // las piezas de los compañeros antes de su mundo (tarea 730)
      p('pocas_aspa', 'Las aspas', 'i-estrella'), p('pocas_petalo', 'Vuelven los pétalos', 'i-petalo'), p('pocas_cohete', 'Vuelven los cohetes', 'i-cohete'),
      p('pocas_aspaGrande', 'El aspa grande', 'i-estrella'),
    ]),
    // el Espacio Profundo (región 4, tarea 745): solo en pruebas (ppEsPruebas) hasta que la región se abra a todos (tarea 755)
    cap('espacio', 'Espacio Profundo', 'i-planeta', '#ffcf8a', [
      p('w31n1', 'El planeta', 'i-planeta'), p('w32n1', 'Más anillos', 'i-planeta'), p('w33n1', 'Tres golpes', 'i-burbujas'),
      p('w34n1', 'Agujeros gemelos', 'i-agujero-rosa'), p('w35n1', 'Hielo espacial', 'i-copo'), p('w36n1', 'Gominolas duras', 'i-burbujas'),
      p('w37n1', 'Por dónde sale', 'i-agujero-menta'), p('w38n1', 'Todo mezclado', 'i-cohete'), p('w39n1', 'Planetas primero', 'i-planeta'),
      p('w40n1', 'El CEO del espacio', 'sl-ceo'),
      p('r4_planeta', 'Compañeros de planetas', 'sl-nebulin'), p('r4_agujero', 'Compañeros de agujeros', 'sl-cadete'),
      p('retosAgujero', 'Retos del agujero', 'i-agujero-rosa'),
      p('mania_planeta', 'Manía: el planeta', 'i-planeta'), p('mania_gemelas', 'Manía: las gemelas', 'i-agujero-menta'), p('mania_planetagemelas', 'Manía: planeta y gemelas', 'sl-ceo'),
    ], 'espacio'),
    cap('companeros', 'Compañeros', 'pg-gatito', '#8eeee4', [
      p('amigo', 'Tu amigo', 'sl-osito'), p('saltosGrande', 'Tableros grandes', 'sl-bunny'), p('arcoiris', 'La burbuja arcoíris', 'pg-arcoiris'), p('escondidos', 'Compañeros escondidos', 'sl-bunny'),
      p('equipoToca', 'Tu equipo', 'bi-companeros'), p('equipoLleno', 'Equipo lleno', 'sl-panda'), p('companeroAnima', 'Tu compañero te da pistas', 'sl-becario'),
    ]),
    cap('jefes', 'Jefes y manías', 'sl-ceo', '#a6d0ff', [
      p('nimNivel', 'Duelo por turnos', 'bi-duelo', ['duelo']), p('trucoNim', 'Un truco para el duelo', 'i-pista'),
      p('ayudasDuelo', 'Ayudas del duelo', 'i-deshacer'), p('dueloTramo', 'El jefe que desliza', 'sl-ceo-pelea'),
      p('dueloCruz', 'El jefe final', 'sl-ceo-sinchaqueta'), p('dueloBarra', 'La barra de estrellas', 'i-estrella'),
      p('diagonal', 'En diagonal', 'sl-ceoarcoiris'),
      p('mania_tope3', 'Manía: como mucho 3', 'jefe-maletin'), p('mania_minimo2', 'Manía: 2 o más', 'jefe-factura'),
      p('mania_candado', 'Manía: la línea prohibida', 'jefe-maletin'), p('mania_dorada', 'Manía: la dorada', 'jefe-factura'),
      p('mania_dosfilas', 'Manía: dos líneas', 'jefe-maletin'), p('mania_duras', 'Manía: nata dura', 'jefe-factura'),
      p('mania_rebrote', 'Manía: la que brota', 'jefe-maletin'), p('mania_alreves', 'Manía: al revés', 'jefe-factura'),
    ]),
    cap('modos', 'Modos de juego', 'i-feria', '#ffc48a', [
      p('modoDificil', 'Modo difícil', 'i-superbomba'), p('modoPesadilla', 'Pesadilla', 'sl-zombifresa'),
      p('despedidos', 'Solo en pesadilla', 'pg-llanto'),
      p('pes_aspa', 'Pesadilla: aspa', 'i-estrella'), p('pes_grande', 'Pesadilla: aspa grande', 'i-estrella'), p('pes_larga', 'Pesadilla: aspa larga', 'i-estrella'),
      p('pes_damero', 'Pesadilla: damero', 'i-burbujas'), p('pes_ocho', 'Pesadilla: aspa y cruz', 'i-estrella'), p('memoria', 'Memoria', 'sl-relojeterno'),
      p('memoriaDificil', 'Memoria difícil', 'sl-hada'), p('relax', 'Modo relax', 'i-burbujas'), p('diario', 'Tablero del día', 'i-burbujas'), p('excursion', 'Excursiones', 'i-regalo'), p('traje', 'Gorros', 'i-regalo'), p('raid', 'La raid', 'sl-ceo-ko'), p('raidCerca', 'Toques de la raid', 'i-mano'),
      p('raidSinToques', 'Sin toques en la raid', 'pg-susto'), p('raidJefe', 'El jefe de la raid', 'sl-ceo-pelea'),
      p('raidDeposito', 'Los 100 toques de la raid', 'i-mano'), p('raidCaramelo', 'Burbuja de caramelo', 'f-caramelo'), p('raidPinchos', 'Burbuja de pinchos', 'sl-erizo'),
      p('raidCristal', 'Burbuja de cristal', 'f-cristal'), p('raidSorpresa', 'Burbuja sorpresa', 'i-regalo'),
      p('raidHielo', 'Burbuja de hielo', 'i-copo'), p('raidBurbujeante', 'Perlas del mar', 'i-burbujas'), p('raidPetalo', 'Pétalo de la raid', 'i-petalo'),
      p('raidMolinillo', 'Molinillo', 'i-estrella'), p('raidCohete', 'Cohete de la raid', 'i-cohete'), p('raidConcha', 'Concha con perlita', 'i-concha'),
      p('carrera', 'La carrera de globos', 'fe-globo-rosa'),
    ]),
    cap('retos', 'Retos y pasaporte', 'i-estrella', '#b9f5a0', [
      p('retosMapa', 'Retos del mundo', 'i-estrella'), p('retos', 'Premios de los retos', 'i-cofre'), p('pasaporte', 'El pasaporte', 'postal-dulce-hogar'),
    ]),
    cap('amigos', 'Amigos', 'i-vida', '#ffd36e', [
      p('bote', 'El bote de corazones', 'i-vida'), p('invitar', 'Invitar amigos', 'i-regalo'),
    ], 'bote'),
    cap('tienda', 'Tienda y regalos', 'i-regalo', '#ffb3da', [
      p('regaloSeguidos', 'Regalo diario', 'i-regalo', ['regalo']), p('sinCorazones', 'Corazones', 'i-vida'), p('llenarDia', 'Llenar con monedas', 'i-vida'), p('pase', 'El pase', 'i-pase'),
      p('hucha', 'La hucha', 'i-hucha'), p('tienda', 'Las perlas', 'i-perlas'),
    ]),
    // la biblioteca de pops (tarea 708, js/comun/pops/): solo en pruebas mientras se termina
    cap('pops', 'Tus pops', 'i-burbujas', '#ffd1a8', [
      p('popNuevo', 'Un pop por mundo', 'i-burbujas'), p('popsBiblioteca', 'Estrellas de maestría', 'i-estrella'),
    ], 'pops'),
  ]);
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_DATOS;

;
// Fans of Pop · LA AGENDA DE LOLA, las pistas de las páginas tapadas (solo datos; tarea 652, idea de Pepins del 06-12-2026): en una página
// que aún no has descubierto, Lola te dice cómo conseguirla. La clave es la de la página (agenda-datos.js) y el texto va en español: pasa por
// tr() al pintarse (su inglés, idioma/en-agenda-pistas.js). Frases cortas y fáciles, como habla Lola. Dónde sale cada consejo: ppTutorial().
'use strict';
const PP_AGENDA_PISTAS = Object.freeze({
  // Cómo se juega
  w1n1: 'Juega el nivel 1 del Jardín.',
  w1n2: 'Juega el nivel 2 del Jardín.',
  w1n3: 'Juega el nivel 3 del Jardín.',
  combos: 'Haz pop en muchas de un toque, varias veces seguidas.',
  ayudas: 'Llega al nivel 4 y mira abajo.',
  monedas: 'Gana un nivel nuevo y juega otro.',
  racha: 'Gana un nivel que aún no hayas pasado.',
  dificil: 'Cada 5 niveles hay uno más duro. ¡Llega a uno!',
  jefe: 'Llega al último nivel de un mundo.',
  // Burbujas raras: el nivel 1 de cada mundo
  w2n1: 'Llega a la Pastelería.',
  w3n1: 'Llega a la Heladería.',
  w4n1: 'Llega a la Playa.',
  w5n1: 'Llega a la Feria.',
  w6n1: 'Llega al Reino de las nubes.',
  w7n1: 'Llega al Bosque de hadas.',
  w8n1: 'Llega al Fondo del mar.',
  w9n1: 'Llega al Jardín de cerezos.',
  w10n1: 'Llega al Espacio.',
  // la regla de la Pesadilla del Valle (tarea 574)
  pes_aspa: 'Juega la Pesadilla del mundo 11.', pes_grande: 'Juega la Pesadilla del mundo 14.', pes_larga: 'Juega la Pesadilla del mundo 15.',
  pes_damero: 'Juega la Pesadilla del mundo 16.', pes_ocho: 'Juega la Pesadilla del mundo 17.',
  // Mundo Píxel
  w21n1: 'Llega a la Cueva de Cristales.',
  pixelTubo: 'Juega un nivel del Mundo Píxel.', retosTunel: 'Mira los retos de un mundo píxel.',
  caminoPixel: 'Abre el camino de un mundo píxel.', caminoMoneda: 'Busca en el camino de un mundo píxel.', caminoComp: 'Sube por el camino de un mundo píxel.', monedasPixel: 'Busca las 10 monedas escondidas del Mundo Píxel.', cositas: 'Juega un nivel.', companeroAnima: 'Rescata al compañero de un mundo.',
  w22n1: 'Llega a la Selva de los Tucanes.',
  w23n1: 'Llega al Oasis del Desierto.',
  w24n1: 'Llega al Volcán de Gominola.',
  w25n1: 'Llega a la Montaña de la Aurora.',
  w26n1: 'Llega a la Isla del Tesoro.',
  w27n1: 'Llega a la Fábrica de Juguetes.',
  w13n1: 'Llega al Lago de los Nenúfares.', w15n1: 'Llega al Campo de Girasoles.', w16n1: 'Llega a la Colmena Dorada.',   // el Valle Arcoíris (tarea 902)
  w28n1: 'Llega a la Biblioteca Mágica.',
  w29n1: 'Llega al Salón Recreativo.',
  w30n1: 'Llega al Castillo Píxel.',
  // Espacio Profundo
  w31n1: 'Llega a la Nebulosa de Algodón.',
  w32n1: 'Llega al Planeta de los Anillos.',
  w33n1: 'Llega a la Lluvia de Meteoritos.',
  w34n1: 'Llega a la Estación Orbital.',
  w35n1: 'Llega al Cometa Helado.',
  w36n1: 'Llega a los Asteroides de Gominola.',
  w37n1: 'Llega a los Agujeros Gemelos.',
  w38n1: 'Llega a la Galaxia de Piruleta.',
  w39n1: 'Llega al Jardín de Estrellas.',
  w40n1: 'Llega al Portal de las Constelaciones.',
  // los compañeros de rescate del espacio (tarea 747)
  r4_planeta: 'Rescata a Nebulín en la Nebulosa de Algodón.', r4_agujero: 'Rescata al Cadete en la Estación Orbital.',
  retosAgujero: 'Mira los retos de un mundo con agujeros.',
  mania_planeta: 'Pelea con el jefe del Planeta de los Anillos.', mania_gemelas: 'Pelea con el jefe de la Estación Orbital.', mania_planetagemelas: 'Pelea con el CEO del Portal de las Constelaciones.',
  // las piezas de los compañeros antes de su mundo (tarea 730)
  pocas_aspa: 'Llega a la Selva de los Tucanes.', pocas_petalo: 'Llega al Oasis del Desierto.', pocas_cohete: 'Llega al Volcán de Gominola.',
  pocas_aspaGrande: 'Llega a la Fábrica de Juguetes.',
  // los escondidos de Duelos y Pesadilla del Mundo Píxel (tarea 723)
  r3_teletransporte: 'Burbuja arcoíris de día en la Cueva de Cristales.',
  r3_lag: 'Burbuja arcoíris de día en el Oasis del Desierto.',
  r3_encoger: 'Burbuja arcoíris de día en la Montaña de la Aurora.',
  r3_doblefila: 'Burbuja arcoíris de día en la Fábrica de Juguetes.',
  r3_pausa: 'Burbuja arcoíris de día en el Salón Recreativo.',
  r3_fotosol: 'Burbuja arcoíris de noche en la Selva de los Tucanes.',
  r3_arranque: 'Burbuja arcoíris de noche en el Volcán de Gominola.',
  r3_guardar: 'Burbuja arcoíris de noche en la Isla del Tesoro.',
  r3_filasverdes: 'Burbuja arcoíris de noche en la Biblioteca Mágica.',
  r3_calorfrio: 'Burbuja arcoíris de noche en el Castillo Píxel.',
  // Compañeros
  amigo: 'Pasa el nivel 3 y juega con tu equipo.',
  saltosGrande: 'Juega un tablero grande con tu equipo.',
  arcoiris: 'A veces una burbuja brilla. ¡Mira bien!',
  escondidos: 'Rescata a tu primer compañero.',
  equipoToca: 'Juega un nivel con amigos en tu equipo.',
  equipoLleno: 'Rescata a uno más con el equipo lleno.',
  // Jefes y manías
  zoom: 'Llega al Prado de las Mariposas.',
  nimNivel: 'Llega al nivel 5. ¡Hay un duelo!',
  trucoNim: 'Juega un duelo desde el nivel 15.',
  ayudasDuelo: 'Juega un duelo desde el nivel 10.',
  dueloTramo: 'Pelea con el jefe del final de un mundo.',
  dueloCruz: 'Pelea con el jefe del Espacio.',
  dueloBarra: 'Pelea con cualquier jefe.',
  diagonal: 'Pelea con un jefe del Valle Arcoíris.',
  mania_tope3: 'Pelea con el jefe de la Playa.',
  mania_minimo2: 'Pelea con el jefe del Reino de las nubes.',
  mania_candado: 'Pelea con el jefe del Bosque de hadas.',
  mania_dorada: 'Pelea con el jefe de la Feria.',
  mania_dosfilas: 'Pelea con el jefe del Fondo del mar.',
  mania_duras: 'Pelea con el jefe del Jardín de cerezos.',
  mania_rebrote: 'Pelea con el jefe del Mirador de los Globos.',
  mania_alreves: 'Pelea con el jefe del Campo de Lavanda.',
  // Modos de juego
  modoDificil: 'Acaba un mundo y juégalo de noche.',
  modoPesadilla: 'Acaba un mundo de noche, en difícil.',
  despedidos: 'Juega la Pesadilla con tu equipo.',
  memoria: 'Pasa el nivel 8 y juega a Memoria.',
  relax: 'Toca RELAX en la portada.',
  dorado: 'Algunos días, mira el camino.',
  diario: 'Toca TABLERO DEL DÍA en la portada.',
  excursion: 'En Compañeros, toca EXCURSIÓN.',
  traje: 'En Compañeros, toca un amigo.',
  memoriaDificil: 'Juega a Memoria en difícil.',
  raid: 'Pasa el nivel 13 y entra en la raid.',
  raidCerca: 'En la raid, acércate a las burbujas.',
  raidSinToques: 'En la raid, gasta todos tus toques.',
  raidJefe: 'Juega la raid cuando baje el jefe.',
  raidDeposito: 'Entra en la raid de esta semana.',
  raidCaramelo: 'Busca en la raid una burbuja muy dura.',
  raidPinchos: 'Busca en la raid una burbuja que pincha.',
  raidCristal: 'Busca en la raid una burbuja que brilla mucho.',
  raidSorpresa: 'Busca en la raid una burbuja con regalo.',
  raidHielo: 'Busca en la raid una burbuja helada.',
  raidBurbujeante: 'Busca en la raid una burbuja con perlas.',
  raidPetalo: 'Busca en la raid una burbuja con flor.',
  raidMolinillo: 'Busca en la raid una burbuja que da vueltas.',
  raidCohete: 'Busca en la raid una burbuja que sale volando.',
  raidConcha: 'Busca en la raid una burbuja del mar.',
  carrera: 'Pasa el nivel 12 y entra en la carrera.',
  // Retos y pasaporte
  retosMapa: 'Mira arriba en el camino.',
  retos: 'Abre los retos de un mundo.',
  pasaporte: 'Cumple los 3 retos de un mundo.',
  // Tienda y regalos
  regaloSeguidos: 'Pasa el nivel 3 y abre tu regalo.',
  sinCorazones: 'Te lo cuento si te quedas sin corazones.',
  bote: 'Recoge los corazones que te manden tus amigos.',
  invitar: 'Abre Amigos y toca INVITAR.',
  llenarDia: 'Llena con monedas y vuelve a quedarte sin corazones.',
  pase: 'Pasa el nivel 9 y abre el pase.',
  hucha: 'Pasa el nivel 6 y abre la hucha.',
  tienda: 'Abre la tienda.',
  // Tus pops (tarea 708)
  popNuevo: 'Gana el último nivel de un mundo.',
  popsBiblioteca: 'Abre la pestaña Pops de la tienda.',
});
if (typeof module !== 'undefined') module.exports = PP_AGENDA_PISTAS;

;
// Fans of Pop · LA AGENDA DE LOLA (dominio puro; tarea 588): qué páginas están destapadas y cuáles son nuevas. Sin SAVE, reloj, azar ni DOM.
// El estado guardado es { saltadas, leidas }: `saltadas[k]` = Lola habría explicado k pero el jugador tenía los consejos apagados;
// `leidas[k]` = esa página nueva ya se abrió. Lo que Lola ya dijo (SAVE.tuto, los `vistos`) está sabido pero no es «nuevo».
// Los datos (capítulos y páginas) son de js/comun/agenda/agenda-datos.js. Todo lo devuelto va congelado.
'use strict';
const PP_AGENDA_R = (() => {
  const f = Object.freeze;
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  const estadoVacio = () => f({ saltadas: f({}), leidas: f({}) });
  // estado válido a partir de lo guardado (puede faltar, venir sin claves o con tipos raros)
  const normaliza = e => (e && typeof e === 'object' ? f({ saltadas: marcas(e.saltadas), leidas: marcas(e.leidas) }) : estadoVacio());
  const sabida = (pagina, vistos, estado) => {
    const v = vistos || {};
    return !!(v[pagina.k] || (pagina.tambien || []).some(x => v[x]) || (estado && estado.saltadas && estado.saltadas[pagina.k]));
  };
  const con = (estado, lista, k) => {
    const e = normaliza(estado);
    return e[lista][k] ? e : f({ ...e, [lista]: f({ ...e[lista], [k]: true }) });
  };
  const apuntaSaltada = (estado, k) => con(estado, 'saltadas', k);
  const lee = (estado, k) => con(estado, 'leidas', k);
  const esNueva = (k, estado) => !!(estado.saltadas[k] && !estado.leidas[k]);
  const paginasDe = datos => datos.flatMap(c => c.paginas);
  const nuevas = (datos, vistos, estado) => {
    const e = normaliza(estado);
    return f(paginasDe(datos).filter(p => esNueva(p.k, e)).map(p => p.k));
  };
  const capitulo = (c, vistos, e, primera) => {
    const sabidas = c.paginas.filter(p => sabida(p, vistos, e)).length;
    return f({
      id: c.id, titulo: c.titulo, icono: c.icono, color: c.color, total: c.paginas.length, sabidas,
      nuevas: c.paginas.filter(p => esNueva(p.k, e)).length, tapado: sabidas === 0, primera,
    });
  };
  const pagina = (c, p, vistos, e, n) => f({
    k: p.k, cap: c.id, capTitulo: c.titulo, titulo: p.titulo, icono: p.icono, color: c.color,
    sabida: sabida(p, vistos, e), nueva: esNueva(p.k, e), n,
  });
  const vista = (datos, vistos, estado) => {
    const e = normaliza(estado), paginas = [];
    const capitulos = datos.map(c => {
      const primera = paginas.length;   // índice 0-based, en `paginas` de la vista, de la primera página del capítulo
      c.paginas.forEach(p => paginas.push(pagina(c, p, vistos, e, paginas.length + 1)));
      return capitulo(c, vistos, e, primera);
    });
    return f({ total: paginas.length, sabidas: paginas.filter(p => p.sabida).length, capitulos: f(capitulos), paginas: f(paginas) });
  };
  // el aviso del librito del mapa cuando hay páginas nuevas (tarea 819, opción B de Pepins 11-12-2026): el número que lleva
  // su círculo rojo ('' sin nuevas; más de 9 se queda en '9+') y su saltito, cada SALTO_CADA_MS: cuánto sube, de 0 a 1, en el instante `ms`
  const SALTO_CADA_MS = 2000, SALTO_DURA = 0.3;
  const numeroAviso = n => (n > 9 ? '9+' : n > 0 ? String(n) : '');
  const salto = ms => {
    const k = (((ms % SALTO_CADA_MS) + SALTO_CADA_MS) % SALTO_CADA_MS) / SALTO_CADA_MS;
    return k < SALTO_DURA ? Math.sin((k / SALTO_DURA) * Math.PI) : 0;
  };
  const claves = datos => f(paginasDe(datos).flatMap(p => [p.k, ...(p.tambien || [])]));
  return f({ estadoVacio, normaliza, sabida, apuntaSaltada, lee, nuevas, vista, claves, numeroAviso, salto });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_R;

;
// Fans of Pop · LA AGENDA DE LOLA en el juego (aplicación; tarea 588, Pepins 05-12-2026): lo guardado en
// SAVE.agenda ({ saltadas, leidas }: js/comun/agenda/agenda-reglas.js), el librito de arriba a la derecha del camino con su aviso (número de páginas nuevas y saltito, tarea 819),
// y qué pasa cuando Lola se calla porque el jugador apagó sus consejos (el aviso 'pp-lola-callada' de js/comun/pantallas/lola.js):
// esa página se destapa igual y queda como NUEVA hasta que se abre. La ventana del diario es de js/comun/agenda/agenda-vista.js.
// · vista() · hayNueva() · lee(k) · botonMapa(c, x, y, {lado, etiqueta}): lo pinta y apunta su toque en PP_BOTONES_MAPA (js/comun/camino/mapa.js).
'use strict';
const PP_AGENDA = (() => {
  const R = PP_AGENDA_R;
  const estado = () => R.normaliza(SAVE.agenda);
  // los capítulos que van tras un interruptor (entorno.js): Amigos (bote e invitar) hasta que se abra la tarea 756, y el Espacio Profundo solo en pruebas hasta la tarea 755
  const ABIERTO = Object.freeze({ bote: () => ppAmigosBote(), espacio: () => ppEsPruebas(), pops: () => PP_POPS_JUEGO.activo() });
  // y las páginas sueltas de lo que aún es solo de pruebas: el modo Relax (tarea 964), el nivel dorado (966) el tablero del día (963) las excursiones (960) y los gorros (965)
  const PRUEBAS = Object.freeze(['relax', 'dorado', 'diario', 'excursion', 'traje']);
  const sinPruebas = c => (ppEsPruebas() || !c.paginas.some(g => PRUEBAS.includes(g.k)) ? c : { ...c, paginas: c.paginas.filter(g => !PRUEBAS.includes(g.k)) });
  const datos = () => PP_AGENDA_DATOS.filter(c => !c.solo || (ABIERTO[c.solo] ? ABIERTO[c.solo]() : false)).map(sinPruebas);
  const vista = () => R.vista(datos(), SAVE.tuto, estado());
  const algunaNueva = () => R.nuevas(datos(), SAVE.tuto, estado()).length > 0;
  const hayNueva = algunaNueva;
  const guarda = e => { SAVE.agenda = { saltadas: { ...e.saltadas }, leidas: { ...e.leidas } }; ppGuarda(); };
  // abrir una página nueva la apaga
  function lee(k) {
    const e = estado();
    if (e.saltadas[k] && !e.leidas[k]) guarda(R.lee(e, k));
  }
  // Lola iba a explicar `k` con los consejos apagados: si la página no estaba sabida, se apunta como nueva
  function alCallarLola(k) {
    const pag = PP_AGENDA_DATOS.flatMap(c => c.paginas).find(p => p.k === k || p.tambien.includes(k));
    if (!pag || R.sabida(pag, SAVE.tuto, estado())) return;
    guarda(R.apuntaSaltada(estado(), pag.k));
  }
  hook('pp-lola-callada', alCallarLola);

  // el librito del camino: el dibujo de Yoshi (ag-boton, tarea 592, la A que eligió Pepins el 05-12-2026; herramientas/comfyui/pop/preparar_agenda.py),
  // que se pide la primera vez que se pinta; hasta que llega, el librito rosa por código de la tarea 588. Se balancea un poco
  let pedido = false;
  function libroYoshi() {
    if (!pedido) { pedido = true; ppCargaUna('ag-boton', ppDibujoRuta('ag-boton'), () => new Image()).then(ok => { if (!ok) pedido = false; }); }   // si no llegó, se pide en el siguiente pintado
    return PP_IMG['ag-boton'];
  }
  function pintaLibroCodigo(c) {
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-14, -24, 34, 48, 6); c.fill();   // las hojas, asomando por la derecha
    c.fillStyle = '#ff4f9a'; c.beginPath(); c.roundRect(-24, -27, 40, 54, 8); c.fill();   // el lomo
    c.fillStyle = '#ff9cc8'; c.beginPath(); c.roundRect(-19, -27, 37, 54, 8); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#b8236a'; c.stroke();
    c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(-14, -22, 27, 44, 5); c.stroke(); c.setLineDash([]);   // la costura
    c.fillStyle = '#ffe36e'; c.fillRect(-3, -27, 7, 54);   // la cinta
    c.fillStyle = '#ff4f6e'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -14, 0, -7); c.bezierCurveTo(8, -14, 14, -4, 0, 6); c.fill();
  }
  function pintaLibro(c, x, y, t, lado) {
    const im = libroYoshi();
    c.save(); c.translate(x, y); c.rotate(0.06 * Math.sin(t / 700));
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';   // los caminos píxel lo dejan apagado
    if (im) { const h = lado, w = h * im.width / im.height; c.drawImage(im, -w / 2, -h / 2, w, h); } else { c.scale(lado / 54, lado / 54); pintaLibroCodigo(c); }   // el de código mide 54 de alto
    c.restore();
  }
  // lo pinta en (x, y) y apunta su toque; lado = alto del dibujo; etiqueta = false para no escribir «Agenda» debajo
  // con páginas nuevas: círculo rojo con cuántas son, y el librito salta (tarea 819, opción B de Pepins 11-12-2026); los regalos listos de la barra suman (tarea 823)
  const SALTO_PX = 14;
  function pintaAviso(c, x, y, n) {
    c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    ppTexto(c, n, x, y + 1, n.length > 1 ? 14 : 18, '#fff', 'center', '#c4161c');
  }
  function botonMapa(c, x, y, { lado = 60, etiqueta = true } = {}) {
    const t = performance.now();
    const n = R.numeroAviso(R.nuevas(datos(), SAVE.tuto, estado()).length + PP_AGENDA_REGALOS.listos()), dy = n ? -SALTO_PX * R.salto(t) : 0;
    pintaLibro(c, x, y + dy, t, lado);
    if (n) pintaAviso(c, x + lado * 0.38, y - lado * 0.42 + dy, n);
    if (etiqueta) ppTexto(c, tr('Agenda'), x, y + lado / 2 + 8, 16, '#b8236a', 'center', '#fff');
    PP_BOTONES_MAPA.push({ x, y, r: Math.max(28, lado / 2), f: () => PP_AGENDA_VISTA.abre() });
  }
  return Object.freeze({ vista, hayNueva, lee, alCallarLola, botonMapa });
})();

;
// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA (dominio puro; tarea 823, opción B «barra con un regalo cada 10 páginas» de Pepins, 11-12-2026):
// qué tramos tiene la barra, cuáles están listos para recoger y qué se da al recogerlos. Sin SAVE, reloj, azar ni DOM.
// · tramos(total, cfg): un tramo cada cfg.cada páginas (sus premios van por turnos de cfg.premios) y el cofre al completar la agenda (`k` 'fin').
// · cuenta(vista): las páginas que cuentan, las destapadas menos las saltadas sin abrir (tarea 813): una saltada cuenta al abrirla.
// · barra(total, cuenta, recogidos, cfg): los tramos con `hecho` y `listo`, y la lista de los listos. · ventana(barra, max): los que se ven.
// · recoge(recogidos, ks) · suma(premios).
// `recogidos` es lo guardado ({ '10': true, fin: true }); el cofre se da una sola vez aunque luego se abran capítulos nuevos.
'use strict';
const PP_AGENDA_REGALOS_R = (() => {
  const f = Object.freeze;
  const FIN = 'fin';
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  function tramos(total, cfg) {
    if (!(total > 0) || !(cfg.cada > 0) || !cfg.premios.length) return f([]);
    const lista = [];
    for (let n = cfg.cada; n < total; n += cfg.cada) lista.push(f({ k: String(n), n, premio: cfg.premios[lista.length % cfg.premios.length], cofre: false }));
    lista.push(f({ k: FIN, n: total, premio: cfg.cofre, cofre: true }));
    return f(lista);
  }
  const cuenta = vista => vista.paginas.filter(p => p.sabida && !p.nueva).length;
  function barra(total, n, recogidos, cfg) {
    const r = marcas(recogidos);
    const lista = tramos(total, cfg).map(t => f({ ...t, hecho: !!r[t.k], listo: !r[t.k] && n >= t.n }));
    return f({ total, cuenta: n, tramos: f(lista), listos: f(lista.filter(t => t.listo)) });
  }
  // lo que cabe en la barra del móvil: `max` tramos desde el último recogido (el primero sin recoger, si no hay ninguno) más el cofre, repartidos
  // a lo ancho (`pos`, de 0 a 100) y cuánto se llena (`lleno`, de 0 a 100) según las páginas entre un tramo y el siguiente
  function ventana(B, max = 5) {
    const normales = B.tramos.filter(t => !t.cofre), cofre = B.tramos.filter(t => t.cofre);
    const primero = normales.findIndex(t => !t.hecho), desde = Math.max(0, Math.min((primero < 0 ? normales.length : primero) - 1, normales.length - max));
    const lista = [...normales.slice(desde, desde + max), ...cofre];
    if (!lista.length) return f({ tramos: f([]), lleno: 0 });
    const pos = i => (lista.length > 1 ? 10 + (90 * i) / (lista.length - 1) : 100);
    const tramos = lista.map((t, i) => f({ ...t, pos: pos(i) }));
    const antes = desde > 0 ? normales[desde - 1].n : 0;
    let lleno = B.cuenta >= lista[0].n ? 100 : (pos(0) * Math.max(0, B.cuenta - antes)) / (lista[0].n - antes);
    for (let i = 0; i < lista.length - 1; i++) {
      if (B.cuenta >= lista[i].n && B.cuenta < lista[i + 1].n) lleno = pos(i) + ((pos(i + 1) - pos(i)) * (B.cuenta - lista[i].n)) / (lista[i + 1].n - lista[i].n);
    }
    return f({ tramos: f(tramos), lleno: Math.max(0, Math.min(100, lleno)) });
  }
  const recoge = (recogidos, ks) => f({ ...marcas(recogidos), ...Object.fromEntries(ks.map(k => [k, true])) });
  // varios premios en uno ({ monedas, perlas, infinitas, ayudas }), para entregarlos de golpe
  function suma(premios) {
    const t = { monedas: 0, perlas: 0, infinitas: 0, ayudas: {} };
    for (const p of premios) {
      for (const k of ['monedas', 'perlas', 'infinitas']) t[k] += p[k] || 0;
      for (const a in p.ayudas || {}) t.ayudas[a] = (t.ayudas[a] || 0) + p.ayudas[a];
    }
    return f({ ...t, ayudas: f(t.ayudas) });
  }
  return f({ FIN, tramos, cuenta, barra, ventana, recoge, suma, normaliza: marcas });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_REGALOS_R;

;
// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA en el juego (aplicación y su trozo de ventana; tarea 823, opción B de Pepins 11-12-2026,
// boceto /mnt/project-files/pop-agenda-regalos/opciones.png): una barra arriba del índice de la agenda con un regalo cada 10 páginas y un cofre
// al completarla. Un regalo listo lleva su punto rojo (y suma en el aviso del librito del mapa); tocarlo abre un globo con lo que trae y ¡RECOGER!,
// que entrega de golpe todos los listos. Las reglas, js/comun/agenda/agenda-regalos-reglas.js; los premios, PP_CFG.agendaRegalos; lo recogido, SAVE.agendaRegalos.
// Para todos desde el 11-12-2026 (Pepins lo probó en la alfa y eligió «Abrir a todos»; antes, solo en pruebas).
// · barra() · listos() · html() · engancha(t, repinta) · logros()
'use strict';
const PP_AGENDA_REGALOS = (() => {
  const R = PP_AGENDA_REGALOS_R;
  function barra() {
    const V = PP_AGENDA.vista();
    return R.barra(V.total, R.cuenta(V), SAVE.agendaRegalos, PP_CFG.agendaRegalos);
  }
  const listos = () => barra().listos.length;
  const icono = t => {
    if (t.cofre) return 'i-cofre';
    const p = t.premio, ay = Object.keys(p.ayudas || {});
    if (ay.length === 1 && !p.monedas) return (PP_CFG.ayudas[ay[0]] && PP_CFG.ayudas[ay[0]].icono) || 'i-' + ay[0];
    return ay.length ? 'i-regalo' : p.infinitas ? 'i-infinito' : 'i-moneda';
  };
  const img = k => `<img src="${ppDibujoRuta(k)}" alt="">`;
  const paso = t => `<button type="button" class="pp-agr-paso${t.hecho ? ' pp-agr-hecho' : ''}${t.listo ? ' pp-agr-listo' : ''}${t.cofre ? ' pp-agr-cofre' : ''}"
    style="left:${t.pos}%" data-agr="${t.k}" ${t.listo ? '' : 'tabindex="-1"'}>${img(icono(t))}${t.hecho ? '<i>✓</i>' : ''}<span>${t.n}</span></button>`;
  // la barra, con su cuenta encima: los tramos que caben (R.ventana) y el cofre; vacía si no hay páginas
  function html() {
    const B = barra(), W = R.ventana(B);
    if (!W.tramos.length) return '';
    return `<div class="pp-agr"><div class="pp-agr-t">${tr('{n} de {t} páginas', { n: B.cuenta, t: B.total })}</div>
      <div class="pp-agr-pista"><div class="pp-agr-lleno" style="width:${W.lleno}%"></div>${W.tramos.map(paso).join('')}</div></div>`;
  }
  const titulo = L => (L.length > 1 ? tr('¡Tus regalos!') : L[0].cofre ? tr('¡Agenda completa!') : tr('¡{n} páginas!', { n: L[0].n }));
  // entrega todos los listos de golpe; `repinta` vuelve a pintar la agenda
  function recoge(repinta) {
    const L = barra().listos;
    if (!L.length) return;
    for (const t of L) ppDaPremio(t.premio, { motivo: 'agenda', clave: 'agenda:' + t.k });   // uno a uno: cada uno con su clave para el servidor (sus perlas)
    SAVE.agendaRegalos = { ...R.recoge(SAVE.agendaRegalos, L.map(t => t.k)) };
    ppGuarda(); play('ppPremio'); ppVibra([20, 30, 20]);
    repinta();
  }
  function globo(t, repinta) {
    const L = barra().listos;
    if (!L.length || t.querySelector('.pp-agr-globo')) return;
    const g = document.createElement('div'); g.className = 'pp-agr-globo';
    const marco = L.some(x => x.cofre) ? `<p class="pp-agr-marco">${tr('¡Y el marco «Agenda de Lola» para tu perfil!')}</p>` : '';   // el cofre trae además el marco
    g.innerHTML = `<b>${titulo(L)}</b>${ppPremioCandyHtml(R.suma(L.map(x => x.premio)), 34)}${marco}${img('sl-lola').replace('<img', '<img class="pp-agr-lola"')}`;
    g.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => recoge(repinta)));
    t.appendChild(g);
  }
  function engancha(t, repinta) {
    t.querySelectorAll('.pp-agr-listo').forEach(b => { b.onclick = () => { play('select'); globo(t, repinta); }; });
  }
  // el marco «Agenda de Lola» (tarea 823) es de quien recogió el cofre: el logro 'agenda' del perfil (js/comun/coleccion/perfil-juego.js)
  const logros = () => (R.normaliza(SAVE.agendaRegalos)[R.FIN] ? { agenda: true } : {});
  return Object.freeze({ barra, listos, html, engancha, logros });
})();

;
// Fans of Pop · LA AGENDA DE LOLA, la ventana (adaptador de pantalla; tarea 588, estilo A «diario de tela» elegido por Pepins el 05-12-2026:
// /mnt/project-files/tarea-588/bocetos-estilos.png). Un diario rosa a pantalla completa: el índice con los 7 capítulos y una pestaña de color por
// capítulo en el borde y, arriba, la barra de regalos (tarea 823: js/comun/agenda/agenda-regalos.js); cada página, el dibujo y la frase de Lola (la misma de PP_TUTO); lo que aún no has descubierto, en un sobre cerrado.
// Tapa, cinta washi y sobre son el arte de Yoshi (ag-*, tarea 592, herramientas/comfyui/pop/preparar_agenda.py).
// Se pasa de página con las flechas o deslizando. Qué está destapado lo dice PP_AGENDA (js/comun/agenda/agenda-juego.js); el estilo, css/agenda.css.
// · abre(i, volver): i = número de página (0 = la primera) o null para el índice; volver = adónde va la X (ppCierra, u Opciones).
'use strict';
const PP_AGENDA_VISTA = (() => {
  const S = { i: null, volver: null };
  const img = (k, clase) => `<img class="${clase}" src="${ppDibujoRuta(k)}" alt="">`;
  const lola = texto => `<div class="pp-ag-lola">${img('sl-lola', 'pp-ag-lola-cara')}<p class="pp-ag-bocadillo">${texto}</p></div>`;
  const frase = k => tr(PP_TUTO[k][0].t);
  const pista = k => (PP_AGENDA_PISTAS[k] ? `<b>${tr('Pista:')}</b> ${tr(PP_AGENDA_PISTAS[k])}` : tr('¡Aún no te lo he contado!'));   // la pista de una página tapada (tarea 652)

  // la primera fila del índice: la Torre del CEO, con un piso por región (tarea 619; Pepins, 09-12-2026)
  const torre = () => `<button type="button" class="pp-ag-cap pp-ag-torre"><img class="pp-ag-cap-ico" src="${ppDibujoRuta('to-torre')}" alt="">
        <span>${tr('La Torre Interdimensional')}</span><b>${tr('{n} pisos', { n: Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR) })}</b></button>`;
  function indice(V) {
    const fila = (c, n) => {
      const nombre = c.tapado ? '¿¿¿ ??? ???' : tr(c.titulo), cuenta = c.tapado ? tr('tapado') : `${c.sabidas}/${c.total}`;
      return `<button type="button" class="pp-ag-cap${c.tapado ? ' pp-ag-tapado' : ''}${c.nuevas ? ' pp-ag-nueva' : ''}" data-cap="${n}">
        ${img(c.tapado ? 'i-cofre' : c.icono, 'pp-ag-cap-ico')}<span>${nombre}</span><b>${cuenta}</b></button>`;
    };
    const regalos = PP_AGENDA_REGALOS.html();   // la barra de regalos (tarea 823), que ya lleva la cuenta de páginas
    return `<div class="pp-ag-titulo">${tr('La agenda de Lola')}</div><p class="pp-ag-sub">${tr('Todo lo que te he enseñado')}</p>${regalos}
      <div class="pp-ag-lista">${torre()}${V.capitulos.map(fila).join('')}</div>
      ${regalos ? '' : `<p class="pp-ag-cuenta">${tr('Has descubierto {n} de {t} páginas', { n: V.sabidas, t: V.total })}</p>`}`;
  }
  function pagina(p) {
    const cabeza = `<div class="pp-ag-capnom" style="--c:${p.color}">${tr(p.capTitulo)}</div>`;
    if (!p.sabida) {
      return `${cabeza}<div class="pp-ag-pagtit">¿¿¿ ??? ???</div>
        <div class="pp-ag-sobre">${img('ag-sobre', 'pp-ag-sobre-img')}<b>${tr('Página secreta')}</b></div>
        <p class="pp-ag-pista">${tr('Sigue jugando para descubrirla.')}</p>${lola(pista(p.k))}`;
    }
    return `${cabeza}<div class="pp-ag-pagtit">${tr(p.titulo)}${p.nueva ? `<span class="pp-ag-nuevo">${tr('¡NUEVA!')}</span>` : ''}</div>
      <div class="pp-ag-dibujo">${img(p.icono, 'pp-ag-pegatina')}</div>${lola(frase(p.k))}`;
  }
  function pie(V) {
    if (S.i === null) return '';
    return `<div class="pp-ag-pie"><button type="button" class="pp-ag-flecha" data-ir="-1" aria-label="${tr('Anterior')}">&lt;</button>
      <div class="pp-ag-centro"><span>${tr('página {n} de {t}', { n: S.i + 1, t: V.total })}</span>
      <button type="button" class="pp-ag-indice">${tr('ÍNDICE')}</button></div>
      <button type="button" class="pp-ag-flecha" data-ir="1" aria-label="${tr('Siguiente')}">&gt;</button></div>`;
  }
  // las pestañas se reparten en el alto del libro, así caben todas aunque haya más capítulos (tarea 778: con 10 se salían por abajo)
  const pestanas = (V, actual) => `<div class="pp-ag-pests">${V.capitulos.map((c, n) =>
    `<button type="button" class="pp-ag-pest${c.id === actual ? ' pp-ag-pest-on' : ''}${c.nuevas ? ' pp-ag-pest-nueva' : ''}" data-cap="${n}" style="--c:${c.color}" aria-label="${c.tapado ? '' : tr(c.titulo)}"></button>`).join('')}</div>`;

  function ve(i) { play('select'); S.i = i; pinta(); }
  function engancha(t, V) {
    t.querySelectorAll('[data-cap]').forEach(b => { b.onclick = () => ve(V.capitulos[+b.dataset.cap].primera); });
    t.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => ve((S.i + +b.dataset.ir + V.total) % V.total); });
    const ind = t.querySelector('.pp-ag-indice'); if (ind) ind.onclick = () => ve(null);
    PP_AGENDA_REGALOS.engancha(t, pinta);
    const tor = t.querySelector('.pp-ag-torre'); if (tor) tor.onclick = () => { play('select'); const v = S.volver; ppHistoriaTorre(() => abre(null, v)); };   // al seguir, vuelve al índice
    const libro = t.querySelector('.pp-ag-libro'); let x0 = null;   // deslizar el dedo pasa de página
    libro.onpointerdown = e => { x0 = e.clientX; };
    libro.onpointerup = e => { if (x0 === null || S.i === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) ve((S.i + (dx < 0 ? 1 : -1) + V.total) % V.total); };
  }
  function pinta() {
    const V = PP_AGENDA.vista(), p = S.i === null ? null : V.paginas[S.i];
    const pest = pestanas(V, p ? p.cap : null);
    const t = ppAbre(`<div class="pp-ag-tapa"></div><div class="pp-ag-libro">${img('ag-washi', 'pp-ag-washi')}${img('ag-washi', 'pp-ag-washi pp-ag-washi2')}${pest}
      <div class="pp-ag-hoja">${p ? pagina(p) : indice(V)}</div></div>${S.i === null ? img('pg-unicornio', 'pp-ag-adorno pp-ag-adorno1') + img('pg-cupcake', 'pp-ag-adorno pp-ag-adorno2') : ''}${pie(V)}`);
    t.classList.add('pp-agenda');
    ppBotonVolver(t, () => { const f = S.volver || ppCierra; S.volver = null; f(); }, { tema: 'tienda', titulo: tr('La agenda de Lola') });
    engancha(t, V);
    if (p && p.nueva) PP_AGENDA.lee(p.k);
  }
  function abre(i = null, volver = ppCierra) { S.i = i; S.volver = volver; pinta(); }
  return Object.freeze({ abre });
})();

;
// Fans of Pop · CARRERA DE GLOBOS (ventana; tarea 125, ADR 309, boceto B elegido por Pepins el 05-12-2026): el botón del lateral del
// camino y la ventana: arriba el cielo con tu globo y tus 4 vecinos en grande; debajo la clasificación de los 10; pegatinas de ánimo,
// ¡A JUGAR! y Lola narrando. Pantalla completa (tarea 866, opción D de Pepins, 13-12-2026): arriba una tira con los 5 primeros (solo los que
// cobran premio, Pepins 16-12-2026) con su puesto, sus puntos y el premio que se llevarían (Pepins, 14-12-2026), y el cielo con tus vecinos en grande. Al acabar, el podio de galletas y la cesta de picnic con el premio. Estilo: css/carrera.css.
// Dibujos de Yoshi (img-liso/ca-*, elegidos por Pepins el 05-12-2026; herramientas/comfyui/pop/pedidos_carrera.py); los globos son los de la Feria.
'use strict';
const PP_CARRERA_VISTA = (() => {
  const J = () => PP_CARRERA_JUEGO, R = PP_CARRERA;
  const COLORES = ['celeste', 'amarillo', 'menta', 'naranja', 'rosa'];
  // un dibujo de Yoshi de la carrera (img-liso/ca-<k>.png)
  const dibujoCa = (k, clase, px) => `<img class="${clase}" src="${ppDibujoRuta('ca-' + k)}" alt=""${px ? ` style="width:${px}px"` : ''}>`;
  // las pegatinas de ánimo
  const PEGATINAS = Object.freeze(['corazon', 'estrella', 'risa', 'flor']);
  const pegatina = (k, px) => dibujoCa('peg-' + k, 'pp-carrera-peg', px);

  const nombre = id => (id === 'tu' ? tr('Tú') : tr((J().empleado(id) || { nombre: id }).nombre));
  const dibujo = id => (id === 'tu' ? 'sl-' + ((PP_P && PP_P.equipo && PP_P.equipo[0]) || 'bunny') : 'sl-' + ((J().empleado(id) || { dibujo: 'becario' }).dibujo));
  const color = (C, id) => (id === 'tu' ? 'rosa' : COLORES[C.estado.ids.indexOf(id) % 4]);
  const chapa = id => (id === 'tu' ? '' : ` <b class="pp-carrera-ceo">${tr('CEO')}</b>`);

  // un globo del cielo: el globo de la Feria, el compañero colgando y su nombre
  const subida = fila => (1 + (fila.puntos / R.REGLAS.meta) * 50) + '%';
  // `desde` (solo en tu globo): los puntos que tenías la última vez que miraste; el globo sale de ahí y sube hasta su sitio
  function globo(C, fila, k, desde) {
    const el = document.createElement('div');
    el.className = 'pp-carrera-globo' + (fila.id === 'tu' ? ' pp-tu' : '');
    el.style.left = (3 + k * 19.5) + '%';
    el.style.bottom = desde == null ? subida(fila) : subida({ puntos: desde });
    if (desde != null) {
      el.classList.add('pp-sube');
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.bottom = subida(fila); }));
    }
    el.innerHTML = ppFeriaGloboHtml(color(C, fila.id));
    el.appendChild(ppMiniatura(dibujo(fila.id), fila.id === 'tu' ? 84 : 68));
    el.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${nombre(fila.id)}</span>`);
    el.dataset.id = fila.id;
    return el;
  }
  function cielo(C, clasif, desde) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cielo';
    caja.innerHTML = `<div class="pp-carrera-nube">${dibujoCa('nube', 'pp-carrera-nube-img')}<span>${tr('¡Merienda en la nube!')} · ${R.REGLAS.meta}</span></div>`;
    const ver = R.vecinos(clasif);
    ver.forEach((id, k) => caja.appendChild(globo(C, clasif.find(x => x.id === id), k, id === 'tu' ? desde : null)));
    return caja;
  }
  // el premio de un puesto, grande y en columna: las monedas y, justo debajo, el regalo con sus ayudas (salen al azar al cobrar)
  function premioHtml(puesto) {
    const P = R.PREMIOS[puesto - 1];
    if (!P) return '';
    return `<span class="pp-carrera-premio"><span>${ppIcono('i-moneda', 22)}${P.monedas}</span>${P.ayudas ? `<span class="pp-carrera-regalo">${ppIcono('i-regalo', 22)}x${P.ayudas}</span>` : ''}</span>`;
  }
  // qué puede traer el regalo: una ayuda al azar de estas
  function queTrae() {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-trae';
    caja.innerHTML = `<span>${tr('El regalo trae una ayuda al azar:')}</span>` + R.AYUDAS.map(k => ppIconoAyuda(k, 26)).join('');
    return caja;
  }
  // la tira de arriba: solo los 5 primeros (los que cobran premio), con su puesto, sus puntos y su premio; el resto, en la lista del final
  function tira(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-tira';
    for (const x of clasif.slice(0, R.REGLAS.premiados)) {
      const c = document.createElement('div');
      c.className = 'pp-carrera-cara' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      c.innerHTML = `<b>${tr('{p}.º', { p: x.puesto })}</b>`;
      c.appendChild(ppMiniatura(dibujo(x.id), 30));
      c.insertAdjacentHTML('beforeend', `<span>${x.puntos}/${R.REGLAS.meta}</span>${premioHtml(x.puesto)}`);
      caja.appendChild(c);
    }
    return caja;
  }
  // la clasificación de los 10, con la barra de cada uno; los 5 primeros con el número naranja (premio)
  function lista(C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lista';
    for (const x of clasif) {
      const fila = document.createElement('div');
      fila.className = 'pp-carrera-fila' + (x.id === 'tu' ? ' pp-tu' : '') + (x.puesto <= R.REGLAS.premiados ? ' pp-cobra' : '');
      fila.innerHTML = `<span class="pp-carrera-num">${x.puesto}</span>`;
      fila.appendChild(ppMiniatura(dibujo(x.id), 28));
      fila.insertAdjacentHTML('beforeend', `<span class="pp-carrera-quien">${nombre(x.id)}${chapa(x.id)}</span>`
        + `<span class="pp-carrera-barra"><i style="width:${(x.puntos / R.REGLAS.meta) * 100}%"></i></span><span class="pp-carrera-pts">${x.puntos}/${R.REGLAS.meta}</span>`);
      caja.appendChild(fila);
    }
    return caja;
  }
  // el botón del podio (en el cielo, arriba a la izquierda): abre y cierra encima del cielo la clasificación entera
  function botonPodio(cielo, C, clasif) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-podio-btn';
    b.innerHTML = `${dibujoCa('podio', 'pp-carrera-podio-ico')}<span>${tr('Clasificación')}</span>`;
    b.onclick = () => {
      play('select');
      const abierta = cielo.querySelector('.pp-carrera-tabla');
      if (abierta) { abierta.remove(); return; }
      const tabla = document.createElement('div'); tabla.className = 'pp-carrera-tabla';
      tabla.appendChild(lista(C, clasif));
      tabla.appendChild(ppBoton(tr('Cerrar'), 'pp-btn pp-carrera-cerrar', () => { play('select'); tabla.remove(); }));
      cielo.appendChild(tabla);
    };
    return b;
  }
  // Lola, abajo, con su frase
  function lola(texto) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-lola';
    caja.appendChild(ppMiniatura('sl-lola', 60));
    caja.insertAdjacentHTML('beforeend', `<p>${texto}</p>`);
    return caja;
  }
  const frase = (C, clasif) => {
    const r = PP_CARRERA_NARRA.dice({ clasif, ultimos: C.ultimos || [], fin: J().fin(), nombre: id => nombre(id), excusas: PP_CARRERA_DATOS.EXCUSAS.map(e => tr(e)) });
    return tr(r.t, r.v);
  };
  // las pegatinas: al tocar una, vuela hasta un rival de los que se ven y Lola dice que le ha gustado
  function animo(t, C, clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-animo';
    caja.innerHTML = `<span>${tr('Ánimo:')}</span>`;
    for (const k of PEGATINAS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-carrera-pegatina'; b.innerHTML = pegatina(k, 30);
      b.setAttribute('aria-label', tr('Mandar ánimo'));
      b.onclick = () => manda(t, k);
      caja.appendChild(b);
    }
    return caja;
  }
  function manda(t, k) {
    const rivales = [...t.querySelectorAll('.pp-carrera-globo:not(.pp-tu)')];
    if (!rivales.length) return;
    play('ppPop', 0);
    const g = rivales[Math.floor(Math.random() * rivales.length)];
    const p = document.createElement('span'); p.className = 'pp-carrera-vuela'; p.innerHTML = pegatina(k, 34);
    g.appendChild(p); setTimeout(() => p.remove(), 1400);
    const txt = t.querySelector('.pp-carrera-lola p');
    if (txt) txt.textContent = tr('¡A {nombre} le ha encantado!', { nombre: nombre(g.dataset.id) });
  }
  // el final: el podio de galletas de Yoshi con los 3 primeros de la clasificación encima de su montón (el 1.º en medio)
  function podio(clasif) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-podio';
    caja.innerHTML = dibujoCa('podio', 'pp-carrera-podio-img');
    clasif.slice(0, 3).forEach((x, k) => {
      const g = document.createElement('div'); g.className = 'pp-carrera-galleta pp-p' + (k + 1);
      g.appendChild(ppMiniatura(dibujo(x.id), k ? 50 : 62));
      g.insertAdjacentHTML('beforeend', `<span class="pp-carrera-nombre">${tr('{p}.º', { p: k + 1 })} ${nombre(x.id)}</span>`);
      caja.appendChild(g);
    });
    return caja;
  }
  // la cesta de picnic de Yoshi con tu premio dentro
  function cesta(p) {
    const caja = document.createElement('div'); caja.className = 'pp-carrera-cesta';
    const cosas = [p.monedas ? ppMonedasHtml(p.monedas, 26) : ''];
    for (const k in p.ayudas) cosas.push(`<span class="pp-precio">${ppIconoAyuda(k, 26)}${p.ayudas[k]}</span>`);
    caja.innerHTML = `${dibujoCa('cesta', 'pp-carrera-cesta-img')}<div class="pp-carrera-cesta-dentro">${cosas.join(' ')}</div>`;
    return caja;
  }
  function final(t, C, clasif) {
    t.appendChild(podio(clasif));
    const F = J().fin();
    if (F.premio) t.appendChild(cesta(F.premio));
    const texto = F.premio ? tr('¡RECOGER!') : tr('¡OTRA CARRERA!');
    t.appendChild(ppBoton(texto, 'pp-btn pp-carrera-jugar', () => {
      const p = J().recoge();
      if (p) { play('ppVictoria'); PP_FERIA_LIENZO.estallaEn(t.querySelector('.pp-carrera-cesta'), 60); }
      setTimeout(() => { if (!$pp('#pp-modal').hidden) abre(); }, p ? 900 : 0);
      ppPintaLateral(); ppRefrescaTodo();
    }));
  }
  // el saltito con confeti de tu globo si has adelantado puestos desde la última vez
  function saltito(t, C, puesto, puntos) {
    const antes = C.visto && C.visto.puesto;
    if (antes && puesto < antes) {
      const g = t.querySelector('.pp-carrera-globo.pp-tu');
      if (g) { setTimeout(() => { g.classList.add('pp-salta'); PP_FERIA_LIENZO.estallaEn(g, 40); }, 1700); }   // cuando acaba de subir
    }
    J().vio(puesto, puntos);
  }
  function abre() {
    const C = J().alDia(), clasif = R.clasificacion(C.estado), tu = clasif.find(x => x.id === 'tu');
    const t = ppAbre(`<h2>${tr('¡Carrera de globos!')}</h2><p class="pp-carrera-info">${tr('Carrera {n} · premio a los 5 primeros', { n: C.estado.numero })}`
      + ` · ${tr('premios hoy {c}/{t}', { c: J().cobradasHoy(), t: R.REGLAS.topeDia })}</p>`, true);
    t.classList.add('pp-ventana-carrera');
    if (C.fin) { final(t, C, clasif); t.appendChild(lista(C, clasif)); }
    else {
      t.appendChild(tira(clasif));
      t.appendChild(queTrae());
      const antes = C.visto && C.visto.puntos, desde = antes != null && antes < tu.puntos ? antes : null;
      const cie = cielo(C, clasif, desde);
      cie.appendChild(botonPodio(cie, C, clasif));
      t.appendChild(cie);
      t.appendChild(animo(t, C, clasif));
      t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn pp-carrera-jugar', () => { ppCierra(); ppPintaLateral(); ppEntra(); }));
    }
    t.appendChild(lola(frase(C, clasif)));
    PP_FERIA_LIENZO.pon(t);   // el confeti de la Feria: estalla al tocar y en el saltito (js/comun/feria/feria-fiesta-lienzo.js)
    ppBotonVolver(t, () => { ppCierra(); ppPintaLateral(); });
    if (!C.fin) saltito(t, C, tu.puesto, tu.puntos);
    ppTutorial('carrera');   // Lola lo explica la primera vez (js/comun/pantallas/lola.js)
  }
  // el botón del lateral del camino (js/comun/tienda/ofertas.js): tu puesto y aviso si hay premio por recoger
  function botonLateral(L) {
    if (!J().abierta()) return;
    const C = J().alDia(), tu = R.clasificacion(C.estado).find(x => x.id === 'tu');
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-lado pp-lado-carrera' + (C.fin ? ' pp-aviso' : '');
    b.innerHTML = `<span class="pp-carrera-icono">${ppFeriaGloboHtml('rosa')}</span><b>${C.fin ? tr('¡Meta!') : tr('{p}.º', { p: tu.puesto })}</b>`;
    b.onclick = () => { play('select'); abre(); };
    L.appendChild(b);
  }
  return Object.freeze({ abre, botonLateral });
})();

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: EL ÁLBUM (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). El botón COMPAÑEROS del
// menú abre una ventana con dos pestañas: ÁLBUM (aquí) y MI EQUIPO (js/comun/coleccion/pantalla-equipo.js). El álbum
// enseña cada página con su contador y su barra, las cartas de los que tienes (borde de su rareza, estrellas y el modo en el que ayudan)
// y la silueta «?» de los que faltan (la de verdad, con su pista, si es un escondido: ADR 199; marco dorado a las 5 estrellas). Tocar una carta abre su ficha: subir una estrella, comprarlo si es de la tienda o cómo se consigue.
// Las reglas son las de js/comun/coleccion/coleccion.js; lo que hay que enseñar sale de js/comun/coleccion/companeros-vista.js. Aquí solo se pinta y se pregunta.
'use strict';
const PP_ALB = { tab: 'album', modo: 'N', aviso: '', vigia: null };   // vigia: el que mira qué dorados se ven (ppAlbBrilloVisible)
const PP_ALB_MODOS = Object.freeze({ N: 'Niveles', P: 'Pesadilla', D: 'Duelos' });
const PP_ALB_ERRORES = Object.freeze({
  lleno: 'Equipo lleno: quita uno o abre otra casilla.', monedas: 'Te faltan monedas', sin_repetido: 'Te faltan repetidos para subirle una estrella.',
  tope: 'Ya no se puede más', ya_cobrada: 'Ese premio ya lo has recogido', incompleta: 'Aún te faltan compañeros en esta página', no_tiene: 'Eso todavía no es tuyo',
});
const ppAlbError = e => tr(PP_ALB_ERRORES[e] || 'No se ha podido. Prueba otra vez.');
const ppAlbAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-comp');
// la inicial del modo en el idioma de cada uno (N/P/D en español; L/N/D en inglés): sin claves de una sola letra
const ppAlbInicial = m => tr(PP_ALB_MODOS[m]).charAt(0).toUpperCase();
// el botón del menú
function ppCompanerosBoton() {
  const b = $pp('#pp-companeros'); if (!b) return;
  b.hidden = false; ppBarraBoton('#pp-companeros', 'companeros', tr('COMPAÑEROS'));   // en la barra de la portada (js/comun/pantallas/portada-barra.js)
  ppExcGlobo();   // ha vuelto de la excursión (tarea 960)
}
/* ---------- lo de arriba: saldo y pestañas ---------- */
function ppAlbSaldo() {
  return ppPfEl('div', 'pp-cm-saldo', `${ppMonedasHtml(SAVE.monedas, 26)}${ppPerlasHtml(SAVE.perlas || 0, 26)}`);
}
function ppAlbTabs() {
  const tabs = ppPfEl('div', 'pp-tabs pp-cm-tabs');
  for (const [k, txt] of [['album', 'ÁLBUM'], ['equipo', 'MI EQUIPO'], ...(ppEsPruebas() ? [['excursion', 'EXCURSIÓN']] : [])]) {
    const b = ppPfEl('button', 'pp-tab' + (PP_ALB.tab === k ? ' pp-on' : ''), tr(txt)); b.type = 'button';
    b.onclick = () => { play('select'); ppVentanaCompaneros(k); }; tabs.appendChild(b);
  }
  return tabs;
}
/* ---------- una carta ---------- */
// sus clases: rareza y estrellas si lo tienes (dorado a las 5), «falta» si no, su silueta si tiene dibujo y, si es un escondido, también la suya (ADR 199)
function ppAlbCartaClase(c, extra) {
  const base = c.tiene ? `pp-cm-${c.rar} pp-cm-s${c.est}${c.dorado ? ' pp-cm-dorado' : ''}` : `pp-cm-falta${c.silueta ? ' pp-cm-silueta' : ''}${c.escondido ? ' pp-cm-escondido' : ''}${c.premio ? ` pp-cm-${c.rar} pp-cm-premio` : ''}`;
  return `pp-cm-carta ${base} ${extra || ''}`;
}
// lo de debajo del dibujo: su nombre o, si falta, una etiqueta corta de color con de dónde sale (Pepins, tarea 319: antes «???»):
// «Jardín 3», Tienda, Pase, Duelos...; en un escondido, su momento dibujado y su mundo sobre arcoíris. La frase entera va en su ficha
function ppAlbCartaNombre(c, id) {
  if (c.tiene) return `<span class="pp-cm-nom">${ppEsc(tr(ppSlimeDe(id).nombre))}</span>`;
  const et = PP_COMP_VISTA.etiqueta(id);
  if (!et) return '<span class="pp-cm-nom">???</span>';
  const d = et.datos || {}, mundo = 'm' in d ? tr(PP_MUNDOS[d.m].nombre) : '';
  const texto = et.texto === '{m} {n}' ? `${mundo} ${d.n}` : et.texto === '{m}' ? mundo : tr(et.texto);
  return `<span class="pp-cm-nom"><span class="pp-cm-et pp-cm-et-${et.tipo}">${c.escondido ? ppCompMomento(c.momento, 16) : ''}${ppEsc(texto)}</span></span>`;
}
function ppAlbCartaDibujo(c, id, lado) {
  const d = ppCompFijo(c.silueta ? ppCompSombra(id, lado) : ppCompMini(id, lado, !c.tiene && !c.premio));   // imagen fija, no lienzo (tarea 833)
  return c.tiene ? ppTrajeViste(d, id) : d;   // con su gorro (tarea 965)
}
// `extra`: una clase más (en Mi equipo, 'pp-cm-puesto'); `alTocar`: qué hace al tocarla
function ppAlbCarta(e, id, extra, alTocar) {
  const c = PP_COMP_VISTA.carta(e, id), b = document.createElement('button');
  b.type = 'button'; b.className = ppAlbCartaClase(c, extra);
  // los místicos y el mítico no suben de estrellas y juegan en Niveles y Pesadilla: sin estrella ni letra de modo.
  // el oro tapa el color de la rareza: la cinta lo dice (tarea 374); los místicos y el mítico la llevan siempre, roja o arcoíris (tarea 835)
  if (c.tiene || PP_COLE.esMistico(id)) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-cinta pp-cm-${c.rar}">${ppEsc(tr(PP_COMP.RAREZAS[c.rar]))}</span>`);
  if (c.tiene && !PP_COLE.esMistico(id)) b.insertAdjacentHTML('beforeend', `<span class="pp-cm-estrellas">${'★'.repeat(c.est)}</span><span class="pp-cm-modo pp-cm-m${c.modo}">${ppAlbInicial(c.modo)}</span>`);
  b.appendChild(ppAlbCartaDibujo(c, id, 70));
  b.insertAdjacentHTML('beforeend', ppAlbCartaNombre(c, id));
  b.onclick = () => { play('select'); alTocar(id); };
  return b;
}
/* ---------- una página ---------- */
// el premio de completarla (o de mejorarlo): monedas, perla, corazones infinitos, ayudas y los compañeros (el marco aún no existe: no se enseña)
function ppAlbPremioHtml(pr) {
  const trozos = [];
  if (pr.monedas) trozos.push(ppMonedasHtml(pr.monedas, 22));
  if (pr.perlas) trozos.push(ppPerlasHtml(pr.perlas, 22));
  if (pr.infinitas || pr.ayudas) trozos.push(ppPremioCandyHtml({ infinitas: pr.infinitas, ayudas: pr.ayudas }, 22));
  for (const id of [...(pr.companero ? [pr.companero] : []), ...(pr.misticos || [])]) trozos.push(`<b>${ppEsc(tr(ppSlimeDe(id).nombre))}</b>`);
  return trozos.join(' + ');
}
// la línea de debajo de la barra: el premio recogido, su mejora (a quien lo cobró con el premio de antes) o lo que da al completarla
function ppAlbPremioLinea(pr, p) {
  if (pr.mejora) return `${tr('Tu premio ha mejorado:')} ${ppAlbPremioHtml(PP_COLE.premioMejora(p.id))}`;
  return pr.cobrada ? tr('Premio recogido') : `${tr('Al completarla:')} ${ppAlbPremioHtml(PP_COLE.premioDe(p.id))}`;
}
function ppAlbPagina(e, p) {
  const pr = PP_COLE.progreso(e, p.id), caja = ppPfEl('div', 'pp-cm-pagina');
  caja.innerHTML = `<h3>${ppEsc(tr(p.nombre))}<span class="pp-cm-cuenta">${pr.tengo} / ${pr.total}</span></h3>
    <div class="pp-cm-barra"><i style="width:${Math.round((pr.tengo * 100) / pr.total)}%"></i></div>
    <p class="pp-cm-premio">${ppAlbPremioLinea(pr, p)}</p>`;
  if (PP_COMP_VISTA.recoger(e, p.id)) caja.appendChild(ppBoton(tr('RECOGER PREMIO'), 'pp-btn2 pp-oro pp-cm-recoger', () => ppAlbRecoge(p.id)));
  const rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of PP_COLE.idsDe(p.id)) rejilla.appendChild(ppAlbCarta(e, id, '', k => { PP_ALB.aviso = ''; ppVentanaCompanero(k); }));
  caja.appendChild(rejilla);
  return caja;
}
// arriba del álbum, mientras no lo cierres: qué es la burbuja arcoíris y que se puede tocar una silueta (Pepins, tarea 319). Complementa
// el globo de Lola al rescatar al Becario (tarea 354); se cierra con su X y no vuelve (SAVE.tuto.album)
function ppAlbAvisoVias() {
  if (SAVE.tuto.album) return null;
  const a = ppPfEl('div', 'pp-cm-aviso', `<span class="pp-cm-arcoiris"></span><span>${ppEsc(tr('Las burbujas arcoíris esconden compañeros. ¡Tócalas antes que las demás!'))} ${ppEsc(tr('Toca una silueta para ver cómo se consigue.'))}</span>`);
  const x = ppPfEl('button', 'pp-cm-aviso-x', '×'); x.type = 'button'; x.setAttribute('aria-label', tr('Cerrar'));
  x.onclick = () => { play('select'); SAVE.tuto.album = true; ppGuarda(); a.remove(); };
  a.appendChild(x);
  return a;
}
function ppAlbumLlena(t) {
  const e = ppCole(), aviso = ppAlbAvisoVias();
  if (aviso) t.appendChild(aviso);
  for (const p of PP_COMP.PAGINAS) t.appendChild(ppAlbPagina(e, p));
  t.appendChild(ppPfEl('div', 'pp-cm-proximo', tr('Próximamente: más facciones')));
}
// el premio de una página completa (o su mejora): se da con ppDaPremio (monedas, perlas ganadas jugando con su clave para el servidor, corazones infinitos y ayudas),
// una sola vez por página ('pagina:<id>' el primero y 'pagina2:<id>' la mejora); los compañeros ganados (el Panda, los místicos y el mítico) van a la colección
function ppAlbRecoge(pid) {
  const r = PP_COLE.cobraPagina(ppCole(), pid);
  if (!r.ok) { PP_ALB.aviso = ppAlbError(r.error); ppVentanaCompaneros(); return; }
  const { marco, companero, misticos, ...dinero } = r.premio;   // lo que no es dinero no pasa por ppDaPremio
  ppDaPremio(dinero, { motivo: 'pagina', clave: (r.mejora ? 'pagina2:' : 'pagina:') + pid });
  for (const id of r.ganados) SAVE.vistos[id] = true;
  ppColeGuarda(r.ganados.filter(id => PP_COLE.esMistico(id)).reduce(ppColeMete, r.estado));   // los místicos, además, entran solos en su equipo si hay sitio
  PP_MIS.gana(r.ganados.filter(id => PP_COLE.esMistico(id)));   // y empiezan con la barra llena
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Premio recogido!');
  ppVentanaCompaneros();
}
/* ---------- la ventana ---------- */
function ppVentanaCompaneros(tab) {
  if (tab) { PP_ALB.tab = tab; PP_ALB.aviso = ''; }
  if (tab || !ppAlbAbierta()) PP_EXC_V.regalo = null;   // el «Te ha traído» de la excursión aguanta los repintados
  const antes = ppAlbAbierta() && !tab ? $pp('#pp-tarjeta').scrollTop : 0;
  const t = ppAbre(`<h2>${tr({ album: 'Álbum', equipo: 'Mi equipo', excursion: 'Excursión' }[PP_ALB.tab])}</h2>`, true);
  t.classList.add('pp-comp');
  t.append(ppAlbSaldo(), ppAlbTabs());
  if (PP_ALB.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_ALB.aviso)));
  ({ album: ppAlbumLlena, equipo: ppEquipoLlena, excursion: ppExcursionLlena })[PP_ALB.tab](t);
  ppAlbBrilloVisible(t);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; if (PP_ALB.vigia) PP_ALB.vigia.disconnect(); ppCierra(); ppExcGlobo(); }, { tema: 'companeros' });
  t.scrollTop = antes;
  ppTrajeAvisa();
}
// el brillo de los dorados (latido y destello) solo en las cartas que se ven: cada uno es una capa animada y, todas a la vez, el móvil
// dejaba cartas a medio pintar al hacer scroll (tarea 833). Sin IntersectionObserver brillan todas, como antes
function ppAlbBrilloVisible(t) {
  if (PP_ALB.vigia) PP_ALB.vigia.disconnect();
  const dorados = t.querySelectorAll('.pp-cm-carta.pp-cm-dorado');
  if (typeof IntersectionObserver !== 'function') { for (const d of dorados) d.classList.add('pp-cm-ve'); return; }
  PP_ALB.vigia = new IntersectionObserver(es => { for (const x of es) x.target.classList.toggle('pp-cm-ve', x.isIntersecting); }, { root: t });
  for (const d of dorados) PP_ALB.vigia.observe(d);
}
/* ---------- la ficha de un compañero ---------- */
// la cabeza de la ficha: el dibujo (en un aro dorado si tiene las 5 estrellas), su nombre, su rareza y sus estrellas
function ppAlbFichaCabeza(t, id, c) {
  const d = ppSlimeDe(id), s = PP_COMP_VISTA.estrellas(c.est), dibujo = ppCompMini(id, 130);
  if (c.dorado) dibujo.classList.add('pp-cm-aro-oro');
  if (c.tiene) ppTrajeViste(dibujo, id);
  t.appendChild(dibujo);
  t.insertAdjacentHTML('beforeend', `<h2>${ppEsc(tr(d.nombre))}</h2>
    <p class="pp-cm-fila"><span class="pp-cm-rar pp-cm-${c.rar}">${tr(PP_COMP.RAREZAS[c.rar])}</span>
    ${c.dorado ? `<span class="pp-cm-rar pp-cm-oro">${tr('¡Dorado!')}</span>` : ''}
    ${c.tiene ? `<span class="pp-cm-estrellas-f">${ppCompEstrella(true, 24).repeat(s.llenas)}${ppCompEstrella(false, 24).repeat(s.vacias)}</span>` : ''}</p>`);
}
// qué es «de día» y «de noche» en la pista de un escondido
const PP_ALB_MOMENTO = Object.freeze({ dia: 'De día: en los niveles normales de ese mundo.', noche: 'De noche: en los niveles difíciles de ese mundo.' });
// la ficha de uno que falta: su silueta de verdad (o la «?» si no tiene dibujo); la pista de dónde se consigue va debajo (ppVentanaCompanero); si es un
// escondido, además su momento y dónde buscarlo (ADR 199)
function ppAlbFichaFalta(t, id, c) {
  t.append(c.silueta ? ppCompSombra(id, 130) : ppCompMini(id, 130, true), ppPfEl('h2', '', tr('¿Quién será?')));
  if (!c.escondido) return;
  t.appendChild(ppPfEl('p', 'pp-cm-pista-f', `${ppCompMomento(c.momento, 30)}<span>${ppEsc(ppAlbVia(id))}</span>`));
  t.appendChild(ppPfEl('p', 'pp-cm-via', `${ppEsc(tr(PP_ALB_MOMENTO[c.momento]))} ${ppEsc(tr('A veces sale en una burbuja arcoíris. ¡Tócala antes que las demás y gánale un duelo!'))}`));
}
function ppAlbHabilidad(id) {
  const h = ppHabDe(id);
  return ppPfEl('div', 'pp-cm-hab', `<b>${ppEsc(tr(h.nombre))}</b> · <span class="pp-cm-modo-t pp-cm-m${h.modo}">${tr(PP_ALB_MODOS[h.modo])}</span><br>${ppEsc(tr(h.texto))}${h.estrellas ? `<br><small>${ppEsc(tr(h.estrellas))}</small>` : ''}`);
}
// cómo se consigue, ya traducido (el nombre de la página o del mundo va por su lado en tr())
function ppAlbVia(id) {
  const v = PP_COMP_VISTA.via(id);
  if (!v) return '';
  const datos = { ...(v.datos || {}) };
  if (datos.p) datos.p = tr((PP_COMP.PAGINAS.find(p => p.id === datos.p) || { nombre: datos.p }).nombre);
  if ('m' in datos) datos.m = tr(PP_MUNDOS[datos.m].nombre);
  return tr(v.texto, datos);
}
// lo de las estrellas: los repetidos, lo que cuesta la siguiente y su botón
function ppAlbEstrellas(t, id, c) {
  const sig = PP_COMP_VISTA.siguienteEstrella(ppCole(), id);
  t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Repetidos:')}</b> ${c.rep}`));
  if (sig.puede) {
    t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Siguiente estrella:')}</b> ${tr('{n} repetidos y', { n: sig.repetidos })} ${ppMonedasHtml(sig.monedas, 22)}`));
    t.appendChild(ppBotonPrecio(tr('SUBIR ESTRELLA'), sig.monedas, 'pp-btn', () => ppAlbSube(id)));
  } else t.appendChild(ppPfEl('p', 'pp-cm-via', sig.motivo === 'tope' ? tr('¡Tiene todas las estrellas!') : tr('Te faltan repetidos para subirle una estrella: {n}', { n: `${c.rep}/${sig.repetidos}` })));
}
// comprar con perlas (solo los de la tienda que no tienes): la compra la hace ppCompraCompanero (servidor), si existe
function ppAlbBotonCompra(t, id) {
  const v = PP_COMP.INFO[id].via;
  if (v.t !== 'tienda' || typeof ppCompraCompanero !== 'function') return;
  const b = ppBoton('', 'pp-btn pp-cm-comprar', () => ppCompraCompanero(id, () => ppVentanaCompanero(id)));
  b.innerHTML = `${tr('COMPRAR')} · ${ppPerlasPrecioHtml(v.perlas, 28)}`;
  t.appendChild(b);
}
function ppVentanaCompanero(id) {
  const c = PP_COMP_VISTA.carta(ppCole(), id), tienda = PP_COMP.INFO[id].via.t === 'tienda';
  const t = ppAbre('', true);
  t.classList.add('pp-comp', 'pp-cm-ficha');
  if (c.tiene || tienda) { ppAlbFichaCabeza(t, id, c); t.appendChild(ppAlbHabilidad(id)); if (c.tiene) ppTrajeFicha(t, id); }
  else ppAlbFichaFalta(t, id, c);
  if (PP_ALB.aviso) t.appendChild(ppPfEl('p', 'pp-pf-aviso', ppEsc(PP_ALB.aviso)));
  if (!c.escondido) t.appendChild(ppPfEl('p', 'pp-cm-via', `<b>${tr('Cómo se consigue:')}</b> ${ppEsc(ppAlbVia(id))}`));
  if (c.tiene) ppAlbEstrellas(t, id, c);
  else ppAlbBotonCompra(t, id);
  ppBotonVolver(t, () => { PP_ALB.aviso = ''; ppVentanaCompaneros(); }, { tema: 'companeros' });
}
// subir una estrella: sus repetidos (2, 3, 5 u 8) y sus monedas
function ppAlbSube(id) {
  const r = PP_COLE.subeEstrella(ppCole(), id, SAVE.monedas);
  if (!r.ok || !ppCobra(r.gasta)) { PP_ALB.aviso = ppAlbError(r.ok ? 'monedas' : r.error); ppVentanaCompanero(id); return; }
  ppColeGuarda(r.estado);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Una estrella más!');
  ppVentanaCompanero(id);
}

;
// Fans of Pop · PANTALLA DE COMPAÑEROS: MI EQUIPO (tarea #142, ADR 157; boceto aprobado por Pepins, 19-11-2026). La segunda pestaña de la
// ventana de compañeros (js/comun/coleccion/pantalla-album.js): un equipo por modo (Niveles, Pesadilla y Duelos contra la máquina), sus casillas (abiertas,
// la siguiente con candado y precio, las de después cerradas) y abajo tus compañeros de ese modo para ponerlos o quitarlos. Las casillas se
// abren con monedas y, en Niveles, también con perlas (como el hueco de antes, motivo 'hueco'). Reglas en js/comun/coleccion/coleccion.js.
'use strict';
const PP_EQ_EXPLICA = Object.freeze({
  N: 'Ayudan en niveles normales y difíciles. {s} de serie, hasta {t}.',
  P: 'En Pesadilla ayudan una vez por nivel. {s} de serie, hasta {t}.',
  D: 'Solo contra la máquina. {s} de serie, hasta {t}.',
});
function ppEqModos() {
  const fila = ppPfEl('div', 'pp-cm-modos');
  for (const m of PP_COLE.MODOS) {
    const b = ppPfEl('button', `pp-cm-modo-b pp-cm-m${m}` + (PP_ALB.modo === m ? ' pp-on' : ''), tr(PP_ALB_MODOS[m]).toUpperCase()); b.type = 'button';
    b.onclick = () => { play('select'); PP_ALB.modo = m; PP_ALB.aviso = ''; ppVentanaCompaneros(); }; fila.appendChild(b);
  }
  return fila;
}
// una casilla: con su compañero (tocarla lo quita), vacía, la siguiente (candado y precio) o cerrada (solo candado)
function ppEqCasilla(e, m, c) {
  if (c.tipo === 'abierta' && c.id) {
    const b = ppPfEl('button', 'pp-cm-casilla' + (PP_COLE.dorado(e, c.id) ? ' pp-cm-dorado' : '')); b.type = 'button';   // dorado a 5 estrellas (ADR 199)
    b.appendChild(ppTrajeViste(ppCompMini(c.id, 64), c.id));
    b.onclick = () => { play('select'); ppEqToca(m, c.id); };
    return b;
  }
  if (c.tipo === 'abierta') return ppPfEl('div', 'pp-cm-casilla pp-cm-vacia', tr('Vacía'));
  return ppPfEl('div', 'pp-cm-casilla pp-cm-cerrada', PP_COMP_CANDADO() + (c.tipo === 'siguiente' ? ppMonedasHtml(c.monedas, 18) : ''));
}
// los botones para abrir la siguiente casilla (si queda alguna)
function ppEqCompra(t, m, sig) {
  if (!sig) return;
  t.appendChild(ppPfEl('p', 'pp-cm-via', `${tr('Abre otra casilla, para siempre.')} ${tr('Tienes:')} ${ppMonedasHtml(SAVE.monedas, 22)}`));
  const fila = ppPfEl('div', 'pp-fila pp-cm-compra');
  fila.appendChild(ppBotonPrecio(tr('ABRIR'), sig.monedas, 'pp-btn2 pp-oro', () => ppEqAbre(m, true)));
  if (sig.perlas) fila.appendChild(ppBotonPerlas(tr('ABRIR'), sig.perlas, 'pp-btn2 pp-rosa', () => ppEqAbre(m, false), () => ppVentanaCompaneros(), 'hueco'));
  t.appendChild(fila);
}
function ppEqLista(e, m) {
  const caja = ppPfEl('div', 'pp-cm-pagina'), tuyos = PP_COMP_VISTA.tuyosDe(e, m);
  caja.innerHTML = `<h3>${tr('Tus compañeros de {m}', { m: tr(PP_ALB_MODOS[m]) })}</h3>`;
  if (!tuyos.length) { caja.appendChild(ppPfEl('p', 'pp-cm-via', tr('Aún no tienes compañeros de este modo: búscalos en el álbum.'))); return caja; }
  caja.appendChild(ppPfEl('p', 'pp-cm-via', tr('Toca uno para ponerlo o quitarlo.')));
  const rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of tuyos) rejilla.appendChild(ppAlbCarta(e, id, e.eq[m].includes(id) ? 'pp-cm-puesto' : '', k => ppEqToca(m, k)));
  caja.appendChild(rejilla);
  return caja;
}
function ppEquipoLlena(t) {
  const e = ppCole(), m = PP_ALB.modo, p = PP_COMP.PRECIOS.casillas[m], lista = PP_COMP_VISTA.casillas(e, m);
  t.appendChild(ppEqModos());
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr(PP_EQ_EXPLICA[m], { s: p.serie, t: p.tope })));
  const huecos = ppPfEl('div', 'pp-cm-casillas');
  huecos.style.gridTemplateColumns = `repeat(${lista.length}, 1fr)`;
  for (const c of lista) huecos.appendChild(ppEqCasilla(e, m, c));
  t.appendChild(huecos);
  ppEqHabilidades(t, e, m);
  ppEqCompra(t, m, lista.find(c => c.tipo === 'siguiente'));
  t.appendChild(ppEqLista(e, m));
}
// bajo las casillas, qué hace cada compañero puesto: su nombre, su habilidad y su texto (Pepins, tarea 413: no se veía sin ir al álbum)
function ppEqHabilidades(t, e, m) {
  if (!e.eq[m].length) return;
  const caja = ppPfEl('div', 'pp-cm-hab pp-cm-eq-hab', `<b>${ppEsc(tr('Lo que hace tu equipo'))}</b>`);
  for (const id of e.eq[m]) {
    const h = ppHabDe(id);
    caja.appendChild(ppPfEl('p', 'pp-cm-eq-hab-l', `<b>${ppEsc(tr(ppSlimeDe(id).nombre))}</b> · ${ppEsc(tr(h.nombre))}: ${ppEsc(tr(h.texto))}`));
  }
  t.appendChild(caja);
}
// poner o quitar uno del equipo de un modo
function ppEqToca(m, id) {
  const e = ppCole(), r = e.eq[m].includes(id) ? PP_COLE.quita(e, m, id) : PP_COLE.pon(e, m, id);
  PP_ALB.aviso = r.ok ? '' : ppAlbError(r.error);
  if (r.ok) ppColeGuarda(r.estado);
  ppVentanaCompaneros();
}
// abrir la siguiente casilla: con monedas (se cobran aquí) o con perlas (ya las ha cobrado ppBotonPerlas)
function ppEqAbre(m, conMonedas) {
  const r = PP_COLE.abreCasilla(ppCole(), m);
  if (!r.ok || (conMonedas && !ppCobra(r.precio.monedas))) { PP_ALB.aviso = ppAlbError(r.ok ? 'monedas' : r.error); ppVentanaCompaneros(); return; }
  ppColeGuarda(r.estado);
  play('ppPremio'); ppVibra([20, 30, 20]);
  PP_ALB.aviso = tr('¡Casilla abierta!');
  ppVentanaCompaneros();
}

;
// Fans of Pop · LAS EXCURSIONES, las reglas (tareas 960 y 978, ADR 461 y 463): mandas a un compañero a un sitio, vuelve al rato y trae un
// regalo. Una plaza (dos con la tarjeta de 30 días) y tres salidas al día por plaza; un anuncio le quita una hora y otro dobla el regalo.
// El compañero sigue ayudando en su equipo. Dominio puro: el reloj (ms), el día (AAAA-MM-DD), el azar y lo
// guardado entran por parámetro; lo conecta js/comun/excursion/excursion-juego.js.
'use strict';
const PP_EXCURSION_R = (() => {
  const HORA = 3600000;
  const MAX_DIA = 3;   // por plaza
  const ADELANTO = HORA;
  const AYUDAS = Object.freeze(['martillo', 'pista', 'deshacer']);
  const SITIOS = Object.freeze({
    parque: Object.freeze({ ms: HORA, monedas: 25 }),
    playa: Object.freeze({ ms: 4 * HORA, monedas: 15, ayuda: true }),
    montana: Object.freeze({ ms: 8 * HORA, monedas: 30, repetido: true }),
  });
  const MISTICO_EXTRA = 30;   // un místico no tiene repetidos: en su lugar, más monedas
  const ok = v => ({ ok: true, ...v });
  const error = e => ({ ok: false, error: e });
  const existeSitio = s => Object.prototype.hasOwnProperty.call(SITIOS, s);
  const viajeVale = v => !!v && existeSitio(v.sitio) && Number.isFinite(v.vuelve);
  // lo guardado con el contador de hoy: un día nuevo vuelve a cero (un reloj atrasado no da excursiones de más) y los viajes siguen.
  // `viaje` es como se guardaba antes de la segunda plaza
  function delDia(g, hoy) {
    const viajes = ((g && (g.viajes || [g.viaje])) || []).filter(viajeVale);
    if (g && g.dia >= hoy) return { dia: g.dia, hechas: g.hechas || 0, viajes };
    return { dia: hoy, hechas: 0, viajes };
  }
  // los viajes puestos en orden: fuera el de quien ya no tienes y, si el reloj iba adelantado al mandarlo, ninguno tarda más de lo que dura
  function ajusta(e, ahora, tiene) {
    const viajes = e.viajes.filter(v => tiene(v.id)).map(v => {
      const tope = ahora + SITIOS[v.sitio].ms;
      return v.vuelve > tope ? { ...v, vuelve: tope } : v;
    });
    const igual = viajes.length === e.viajes.length && viajes.every((v, i) => v === e.viajes[i]);
    return igual ? e : { ...e, viajes };
  }
  const tope = plazas => MAX_DIA * plazas;
  function sale(e, id, sitio, ahora, plazas = 1) {
    if (!existeSitio(sitio)) return error('sitio');
    if (e.viajes.length >= plazas || e.viajes.some(v => v.id === id)) return error('fuera');
    if (e.hechas >= tope(plazas)) return error('tope');
    return ok({ estado: { ...e, hechas: e.hechas + 1, viajes: [...e.viajes, { id, sitio, vuelve: ahora + SITIOS[sitio].ms }] } });
  }
  // los ms que faltan para que vuelva; nunca más de lo que dura el viaje (si el reloj se atrasa)
  const falta = (viaje, ahora) => Math.min(SITIOS[viaje.sitio].ms, Math.max(0, viaje.vuelve - ahora));
  const listos = (e, ahora) => e.viajes.filter(v => falta(v, ahora) === 0).length;
  const viajeDe = (e, id) => e.viajes.find(v => v.id === id);
  // el anuncio de volver antes: una vez por viaje y solo si aún falta
  const puedeAdelantar = (v, ahora) => !v.antes && falta(v, ahora) > 0;
  function adelanta(e, id, ahora) {
    const v = viajeDe(e, id);
    if (!v || !puedeAdelantar(v, ahora)) return error('no');
    const antes = { ...v, vuelve: ahora + Math.max(0, falta(v, ahora) - ADELANTO), antes: true };
    return ok({ estado: { ...e, viajes: e.viajes.map(x => (x === v ? antes : x)) } });
  }
  // lo que trae; `azar` en [0, 1) elige la ayuda. `mistico`: su repetido se cambia por monedas. `doble`: el anuncio dobla monedas y ayudas
  function regalo(sitio, azar, mistico, doble = false) {
    const s = SITIOS[sitio], extra = s.repetido && mistico ? MISTICO_EXTRA : 0, x = doble ? 2 : 1;
    const r = { monedas: (s.monedas + extra) * x, repetido: !!s.repetido && !mistico };
    if (s.ayuda) r.ayudas = { [AYUDAS[Math.min(AYUDAS.length - 1, Math.floor(azar * AYUDAS.length))]]: x };
    return r;
  }
  function vuelve(e, id, ahora, azar, mistico, doble) {
    const v = viajeDe(e, id);
    if (!v || falta(v, ahora) > 0) return error('aun_no');
    return ok({ estado: { ...e, viajes: e.viajes.filter(x => x !== v) }, id, sitio: v.sitio, regalo: regalo(v.sitio, azar, mistico, doble) });
  }
  // «3 h 12 min» en trozos; al menos 1 minuto mientras falte algo
  function horaMin(ms) {
    const min = Math.ceil(ms / 60000);
    return { h: Math.floor(min / 60), min: min % 60 };
  }
  return Object.freeze({ MAX_DIA, ADELANTO, AYUDAS, SITIOS, delDia, ajusta, tope, sale, falta, listos, puedeAdelantar, adelanta, regalo, vuelve, horaMin });
})();
if (typeof module !== 'undefined') module.exports = PP_EXCURSION_R;

;
// Fans of Pop · LAS EXCURSIONES en el juego (aplicación; tareas 960 y 978, ADR 461 y 463): une las reglas de js/comun/excursion/excursion-reglas.js
// con la partida guardada (SAVE.excursion), el reloj, el azar y los premios. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_EXCURSION = (() => {
  const R = PP_EXCURSION_R;
  function estado() {
    const g = R.delDia(SAVE.excursion, ppHoy()), e = R.ajusta(g, Date.now(), id => !!ppCole().tiene[id]);
    if (e !== g) { SAVE.excursion = e; ppGuarda(); }
    return e;
  }
  // dos plazas con la tarjeta de 30 días en marcha (js/comun/tienda/tarjeta-juego.js); en pruebas, también con el panel DEV
  function conTarjeta() {
    if (ppEsPruebas() && SAVE.devDosPlazas) return true;
    const s = ppTarjetaEstado();
    return !!(s && s.tarjeta && !s.tarjeta.comprable);
  }
  const plazas = () => (conTarjeta() ? 2 : 1);
  function guarda(r) {
    if (r.ok) { SAVE.excursion = r.estado; ppGuarda(); }
    return r;
  }
  function manda(id, sitio) {
    if (!ppCole().tiene[id]) return { ok: false, error: 'no_tiene' };
    return guarda(R.sale(estado(), id, sitio, Date.now(), plazas()));
  }
  const adelanta = id => guarda(R.adelanta(estado(), id, Date.now()));
  // recoger el regalo: el viaje se cierra antes de dar nada, así no se puede cobrar dos veces. `doble`: ya se vio el anuncio
  function recoge(id, doble = false) {
    const r = guarda(R.vuelve(estado(), id, Date.now(), Math.random(), PP_COLE.esMistico(id), doble));
    if (!r.ok) return r;
    ppDaPremio({ monedas: r.regalo.monedas, ayudas: r.regalo.ayudas });
    const rep = r.regalo.repetido ? ppColeGana(r.id) : null;
    return { ...r, sobra: rep && rep.ok ? rep.sobra : 0, repetido: !!(rep && rep.ok && !rep.sobra) };
  }
  const hayRegalo = () => (ppEsPruebas() ? R.listos(estado(), Date.now()) : 0);
  // panel DEV: que los que están fuera vuelvan ya
  function fuerza() {
    const e = estado();
    if (!e.viajes.length) return false;
    SAVE.excursion = { ...e, viajes: e.viajes.map(v => ({ ...v, vuelve: Date.now() })) }; ppGuarda();
    return true;
  }
  // panel DEV: probar la segunda plaza sin comprar la tarjeta
  function fuerzaPlazas() { SAVE.devDosPlazas = !SAVE.devDosPlazas; ppGuarda(); }
  return Object.freeze({ estado, conTarjeta, plazas, manda, adelanta, recoge, hayRegalo, fuerza, fuerzaPlazas });
})();

;
// Fans of Pop · LA PESTAÑA EXCURSIÓN de la ventana de compañeros (tareas 960 y 978, ADR 461 y 463; la llama js/comun/coleccion/pantalla-album.js):
// eliges sitio y quién va; mientras está fuera se ve cuánto falta; al volver, RECOGER REGALO. Con anuncios voluntarios
// para volver antes o doblar el regalo, y dos plazas con la tarjeta de 30 días. Aquí solo se pinta y se pregunta.
'use strict';
const PP_EXCURSION_SITIOS = Object.freeze({
  parque: { nombre: 'Parque', trae: 'Monedas' },
  playa: { nombre: 'Playa', trae: 'Una ayuda' },
  montana: { nombre: 'Montaña', trae: 'Un repetido' },
});
const PP_EXC_V = { sitio: 'parque', regalo: null, reloj: null };
function ppExcDuracion(ms) {
  const { h, min } = PP_EXCURSION_R.horaMin(ms);
  if (!h) return tr('{n} min', { n: min });
  return min ? `${tr('{n} h', { n: h })} ${tr('{n} min', { n: min })}` : tr('{n} h', { n: h });
}
function ppExcSitios() {
  const fila = ppPfEl('div', 'pp-exc-sitios');
  for (const [k, s] of Object.entries(PP_EXCURSION_SITIOS)) {
    const b = ppPfEl('button', `pp-exc-sitio pp-exc-${k}` + (PP_EXC_V.sitio === k ? ' pp-on' : ''),
      `<b>${ppEsc(tr(s.nombre))}</b><span>${ppEsc(ppExcDuracion(PP_EXCURSION_R.SITIOS[k].ms))}</span><small>${ppEsc(tr(s.trae))}</small>`);
    b.type = 'button';
    b.onclick = () => { play('select'); PP_EXC_V.sitio = k; ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  return fila;
}
function ppExcManda(id) {
  const r = PP_EXCURSION.manda(id, PP_EXC_V.sitio);
  if (r.ok) { PP_EXC_V.regalo = null; play('ppPremio'); } else PP_ALB.aviso = ppAlbError(r.error);
  ppVentanaCompaneros();
}
// quién va: tus compañeros que no están ya fuera
function ppExcElegir(t, e, x) {
  const quedan = PP_EXCURSION_R.tope(PP_EXCURSION.plazas()) - x.hechas;
  const libres = PP_COMP.IDS.filter(k => e.tiene[k] && !x.viajes.some(v => v.id === k));
  if (!libres.length) return;
  if (quedan <= 0) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Ya han salido todas las de hoy. ¡Mañana más!'))); return; }
  t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Elige el sitio y toca quién va. Te quedan {n} hoy.', { n: quedan })));
  t.appendChild(ppExcSitios());
  const caja = ppPfEl('div', 'pp-cm-pagina'), rejilla = ppPfEl('div', 'pp-cm-rejilla');
  for (const id of libres) rejilla.appendChild(ppAlbCarta(e, id, '', ppExcManda));
  caja.appendChild(rejilla);
  t.appendChild(caja);
}
// repintar tras un anuncio: solo si la pestaña sigue a la vista
function ppExcRepinta() {
  if (ppAlbAbierta() && PP_ALB.tab === 'excursion') ppVentanaCompaneros();
}
// un botón de anuncio voluntario: se apaga al primer toque (un doble toque no abre dos anuncios) y vuelve si no se ve entero
function ppExcAnuncio(conAnuncio, gratis, sitio, premio, otro = null) {
  // mientras se pide el anuncio tampoco se puede recoger el regalo sencillo (`otro`)
  const apaga = v => { b.disabled = v; if (otro) otro.disabled = v; };
  const b = ppBoton(ppTextoAnuncio(conAnuncio, gratis), 'pp-btn2 pp-anuncio', () => {
    if (b.disabled) return;
    apaga(true);
    ppVerAnuncio(sitio, premio, () => apaga(false));
  });
  return b;
}
function ppExcRecoger(id, doble) {
  const r = PP_EXCURSION.recoge(id, doble);
  if (r.ok) {
    PP_EXC_V.regalo = r; play('ppPremio'); ppVibra([20, 30, 20]);
    ppExcGlobo();
  }
  ppExcRepinta();
}
function ppExcAdelanta(id) {
  if (PP_EXCURSION.adelanta(id).ok) { play('ppPremio'); ppExcGlobo(); }
  ppExcRepinta();
}
// un compañero de viaje: andando con la cuenta atrás, o ya de vuelta
function ppExcViaje(t, v) {
  const falta = PP_EXCURSION_R.falta(v, Date.now()), nombre = tr(ppSlimeDe(v.id).nombre), sitio = tr(PP_EXCURSION_SITIOS[v.sitio].nombre);
  const caja = ppPfEl('div', `pp-exc-viaje pp-exc-${v.sitio}` + (falta ? ' pp-exc-fuera' : ''));
  const dibujo = ppTrajeViste(ppCompMini(v.id, 130), v.id); dibujo.classList.add('pp-exc-anda');
  caja.appendChild(dibujo);
  t.appendChild(caja);
  if (!falta) {
    caja.appendChild(ppPfEl('h3', '', ppEsc(tr('¡{n} ha vuelto!', { n: nombre }))));
    const recoger = ppBoton(tr('RECOGER REGALO'), 'pp-btn pp-exc-recoger', () => ppExcRecoger(v.id, false));
    t.appendChild(recoger);
    if (ppHayAnuncios()) t.appendChild(ppExcAnuncio('VER ANUNCIO: REGALO DOBLE', 'GRATIS: REGALO DOBLE', 'pop-excursion-doble', () => ppExcRecoger(v.id, true), recoger));
    return null;
  }
  caja.appendChild(ppPfEl('h3', '', ppEsc(tr('{n} está en: {s}', { n: nombre, s: sitio }))));
  const cuenta = ppPfEl('p', 'pp-exc-cuenta', ppEsc(tr('Vuelve en {t}', { t: ppExcDuracion(falta) })));
  caja.appendChild(cuenta);
  if (ppHayAnuncios() && PP_EXCURSION_R.puedeAdelantar(v, Date.now())) t.appendChild(ppExcAnuncio('VER ANUNCIO: 1 HORA ANTES', 'GRATIS: 1 HORA ANTES', 'pop-excursion-antes', () => ppExcAdelanta(v.id)));
  return { cuenta, v };
}
// las cuentas atrás: se paran solas al cerrar o repintar la ventana
function ppExcReloj(cuentas) {
  clearInterval(PP_EXC_V.reloj);
  if (!cuentas.length) return;
  PP_EXC_V.reloj = setInterval(() => {
    if (!cuentas[0].cuenta.isConnected || !ppAlbAbierta()) { clearInterval(PP_EXC_V.reloj); return; }
    for (const { cuenta, v } of cuentas) {
      const falta = PP_EXCURSION_R.falta(v, Date.now());
      if (!falta) { clearInterval(PP_EXC_V.reloj); ppVentanaCompaneros(); return; }
      cuenta.textContent = tr('Vuelve en {t}', { t: ppExcDuracion(falta) });
    }
  }, 5000);
}
// sin la tarjeta de 30 días: la segunda plaza, con un botón a la tienda (a un menor no se le vende, tarea #254)
function ppExcSegundaPlaza(t) {
  if (PP_EXCURSION.conTarjeta() || ppTarjetaEnTienda() !== 'comprar') return;   // sin saber aún si la tienes, no se ofrece
  t.appendChild(ppBoton(tr('DOS A LA VEZ: TARJETA DE 30 DÍAS'), 'pp-btn2 pp-oro pp-exc-plaza', () => ppTienda(() => ppVentanaCompaneros('excursion'), 'ofertas')));
}
// lo que acaba de traer
function ppExcRegalo(t, r) {
  const trozos = [ppPremioCandyHtml({ monedas: r.regalo.monedas + r.sobra, ayudas: r.regalo.ayudas }, 34)];
  if (r.repetido) trozos.push(`<b>${ppEsc(tr('+1 repetido de {n}', { n: tr(ppSlimeDe(r.id).nombre) }))}</b>`);
  t.appendChild(ppPfEl('div', 'pp-exc-regalo', `<b>${ppEsc(tr('Te ha traído:'))}</b>${trozos.join('')}`));
}
// el globo del botón COMPAÑEROS cuando alguien ha vuelto
function ppExcGlobo() {
  const b = $pp('#pp-companeros'); if (!b) return;
  const g = b.querySelector('.pp-am-globo'), hay = PP_EXCURSION.hayRegalo();
  if (g) g.remove();
  if (hay) b.insertAdjacentHTML('beforeend', `<em class="pp-am-globo">${hay}</em>`);
}
function ppExcursionLlena(t) {
  const e = ppCole(), x = PP_EXCURSION.estado();
  if (PP_EXC_V.regalo) ppExcRegalo(t, PP_EXC_V.regalo);   // se borra al cambiar de pestaña o al volver a abrir
  ppExcReloj(x.viajes.map(v => ppExcViaje(t, v)).filter(Boolean));
  if (x.viajes.length < PP_EXCURSION.plazas()) ppExcElegir(t, e, x);
  ppExcSegundaPlaza(t);
  ppTarjetaPonAlDia(ppExcRepinta);   // si la tarjeta aún no se sabe, sale la segunda plaza al llegar la respuesta
  ppTutorial('excursion');
}

;
// Fans of Pop · EL DIBUJO DE CADA GORRO (tarea 965, ADR 462): arte de Yoshi en img-liso/gj-<gorro>.png, preparado con
// herramientas/comfyui/pop/preparar_gorros.py. Todos en un lienzo de 200×160 con el centro de la cabeza en x = 100 y apoyados abajo.
'use strict';
const PP_TRAJE_DIBUJO = (() => {
  const IDS = Object.freeze(['flor', 'chef', 'helado', 'paja', 'fiesta', 'aureola', 'corona', 'marinero', 'lazo', 'antenas']);
  const clave = id => (IDS.includes(id) ? 'gj-' + id : '');   // '' si no hay tal gorro
  return Object.freeze({ clave });
})();

;
// Fans of Pop · DÓNDE TIENE LA CABEZA cada compañero (tarea 965, ADR 462): [x, y] del centro de lo alto de su cabeza dentro de su
// cuadro (0 a 1), sacado de su dibujo de img-liso/ (la primera fila con un tramo opaco de al menos un tercio del ancho: se salta orejas
// y antenas). Un compañero nuevo sin apuntar lleva el gorro en el centro, arriba; si queda mal, se apunta aquí.
'use strict';
const PP_TRAJE_ANCLAS = Object.freeze({
  bunny: [0.5, 0.2], becario: [0.5, 0.12], lola: [0.4, 0.05], cofre: [0.51, 0.13], ceo: [0.5, 0.03], copito: [0.41, 0.23],
  medusa: [0.43, 0.19], algodon: [0.49, 0.12], nubecita: [0.52, 0.1], hada: [0.51, 0.22], sirena: [0.47, 0.03],
  maneki: [0.48, 0.11], astro: [0.51, 0.04], ardilla: [0.34, 0.11], castor: [0.5, 0.09], capibara: [0.6, 0.12],
  pinguino: [0.53, 0.09], pato: [0.5, 0.19], cangrejo: [0.51, 0.21], osito: [0.63, 0.08], mariquita: [0.5, 0.19],
  zorro: [0.28, 0.15], suricata: [0.46, 0.03], mapache: [0.46, 0.08], pulpito: [0.62, 0.11], mariposa: [0.5, 0.28],
  luciernaga: [0.52, 0.22], erizo: [0.55, 0.14], huron: [0.57, 0.12], pezglobo: [0.54, 0.13], caballito: [0.52, 0.06],
  panda: [0.68, 0.12], mechavaca: [0.5, 0.09], pulguita: [0.5, 0.09], zorroguadana: [0.6, 0.1], gatitollovido: [0.33, 0.06],
  zombifresa: [0.5, 0.19], foquito: [0.35, 0.09], ambrosia: [0.5, 0.09], templete: [0.5, 0.06], nubeolimpica: [0.45, 0.07],
  pocioncita: [0.47, 0.1], reyconejo: [0.47, 0.19], conejomuralla: [0.52, 0.24], latitaturbo: [0.48, 0.19],
  vigilante: [0.54, 0.03], slimebote: [0.42, 0.04], castorartillero: [0.52, 0.1], suricatavidente: [0.55, 0.12],
  suricatamalojo: [0.52, 0.03], botiquinete: [0.49, 0.11], relojeterno: [0.5, 0.03], satelitin: [0.52, 0.25],
  minerito: [0.49, 0.14], tucanloco: [0.3, 0.12], cactuspinchudo: [0.5, 0.19], dinogominola: [0.43, 0.04],
  bolitanieve: [0.5, 0.1], piratapeque: [0.52, 0.04], juguetecuerda: [0.53, 0.19], aprendizmago: [0.48, 0.21],
  gamerjoystick: [0.5, 0.03], caballerito: [0.51, 0.19], telescopito: [0.41, 0.16], lagui: [0.51, 0.02], encogidin: [0.48, 0.1],
  chipito: [0.5, 0.06], consolita: [0.52, 0.15], camaritaojo: [0.5, 0.18], teletorrecita: [0.5, 0.09], cartuchito: [0.49, 0.03],
  torrecitargb: [0.42, 0.15], cargandito: [0.29, 0.05], nebulin: [0.47, 0.08], anillin: [0.5, 0.18], meteorin: [0.5, 0.1],
  cadete: [0.51, 0.14], cometin: [0.5, 0.18], gominolo: [0.5, 0.18], gemelin: [0.46, 0.07], galaxin: [0.5, 0.03],
  estrellin: [0.31, 0.12], constelin: [0.5, 0.13], progamerdorado: [0.5, 0.03], cupidodorado: [0.5, 0.22],
  truenodorado: [0.54, 0.04], recreativadorada: [0.41, 0.05], marinedorado: [0.51, 0.13], campeondorado: [0.53, 0.04],
  muneco: [0.5, 0.16],
});

;
// Fans of Pop · LOS TRAJES de los compañeros, reglas (dominio puro; tarea 965, ADR 462): qué gorro da cada mundo, cuáles se han
// ganado y cómo se ponen y se quitan. Sin reloj, azar ni guardado. El estado es { puesto: { compañero: gorro } }.
// Los gorros NO se compran ni se guardan como «ganados»: salen de los mundos superados (también los de antes de esta tarea).
'use strict';
const PP_TRAJE_R = (() => {
  // mundo: número del mundo que lo da (0 = Jardín)
  const GORROS = Object.freeze([
    ['flor', 'Margarita', 0], ['chef', 'Gorro de chef', 1], ['helado', 'Bola de helado', 2], ['paja', 'Sombrero de playa', 3],
    ['fiesta', 'Gorro de feria', 4], ['aureola', 'Aureola', 5], ['corona', 'Corona de flores', 6], ['marinero', 'Gorro de marinero', 7],
    ['lazo', 'Lazo de cerezo', 8], ['antenas', 'Antenas de estrellas', 9],
  ].map(([id, nombre, mundo]) => Object.freeze({ id, nombre, mundo })));
  const existe = g => GORROS.some(x => x.id === g);
  const ganados = superado => GORROS.filter(g => superado(g.mundo)).map(g => g.id);
  // lo guardado, limpio: sin gorros que ya no existen
  function lee(crudo) {
    const puesto = {};
    for (const [comp, g] of Object.entries((crudo && crudo.puesto) || {})) if (existe(g)) puesto[comp] = g;
    return { puesto };
  }
  // el gorro que se ve: el puesto, si sigue ganado (tras «empezar de nuevo» vuelve al superar su mundo)
  const de = (estado, comp, lista) => (lista.includes(estado.puesto[comp]) ? estado.puesto[comp] : null);
  // `gorro` null = quitarlo
  function pon(estado, comp, gorro, { tiene, lista }) {
    if (!tiene) return { ok: false, error: 'no_tiene' };
    if (gorro !== null && !lista.includes(gorro)) return { ok: false, error: 'no_ganado' };
    const puesto = { ...estado.puesto };
    if (gorro === null) delete puesto[comp]; else puesto[comp] = gorro;
    return { ok: true, estado: { puesto } };
  }
  return Object.freeze({ GORROS, ganados, lee, de, pon });
})();

;
// Fans of Pop · LOS TRAJES en el juego (aplicación; tarea 965, ADR 462): une las reglas de js/comun/traje/traje-reglas.js con la
// partida guardada (SAVE.traje) y los mundos superados. De momento solo en la alfa y en localhost (ppEsPruebas).
'use strict';
const PP_TRAJE = (() => {
  const R = PP_TRAJE_R;
  // superado: tiene récord su último nivel (se queda aunque «empieces de nuevo») o lo has pasado en el camino de ahora
  function superado(m) {
    if (m >= PP_MUNDOS.length) return false;
    const n = PP_MUNDOS[m].niveles;
    if ((SAVE.mejor || {})[ppInicioMundo(m) + n - 1] !== undefined) return true;
    const camino = ppAvanceFuente();   // en la portada puede no haber ningún camino cargado
    return !!camino && PP_AVANCE.vaPor(ppAvanceEstado(camino), m, 0) >= n;
  }
  const ganados = () => (ppEsPruebas() ? R.ganados(superado) : []);
  const estado = () => R.lee(SAVE.traje);
  const de = id => R.de(estado(), id, ganados());
  function pon(id, gorro) {
    const r = R.pon(estado(), id, gorro, { tiene: !!ppCole().tiene[id], lista: ganados() });
    if (r.ok) { SAVE.traje = r.estado; ppGuarda(); }
    return r;
  }
  return Object.freeze({ superado, ganados, de, pon });
})();

;
// Fans of Pop · LOS TRAJES en pantalla (tarea 965, ADR 462): pone el gorro encima de la miniatura de un compañero TUYO, lo pinta en
// el lienzo (camino y tablero) y la fila de gorros de su ficha. Nunca en las caras de tus amigos: cada pantalla lo pide.
'use strict';
const PP_TRAJE_ANCHO = 0.52, PP_TRAJE_BASE = 70 / 80;   // el gorro mide este trozo del cuadro y se apoya en esa parte de su lienzo
const ppTrajeRuta = gorro => ppDibujoRuta(PP_TRAJE_DIBUJO.clave(gorro));
const ppTrajeHtml = gorro => `<img src="${ppTrajeRuta(gorro)}" alt="">`;
// la caja del gorro dentro de un cuadro de lado 1: { x, y, w, h }
function ppTrajeCaja(id) {
  const [cx, cy] = PP_TRAJE_ANCLAS[id] || [0.5, 0.2], w = PP_TRAJE_ANCHO, h = w * 0.8;
  return { x: cx - w / 2, y: cy + w * 0.08 - h * PP_TRAJE_BASE, w, h };
}
// `caja`: la de ppCompMini. Devuelve la misma, con su gorro si lleva
function ppTrajeViste(caja, id, gorro = PP_TRAJE.de(id)) {
  if (!gorro) return caja;
  const s = document.createElement('span'), c = ppTrajeCaja(id), pct = v => (v * 100).toFixed(1) + '%';
  s.className = 'pp-tj-gorro'; s.innerHTML = ppTrajeHtml(gorro);
  Object.assign(s.style, { left: pct(c.x), top: pct(c.y), width: pct(c.w), height: pct(c.h) });
  caja.classList.add('pp-tj-puesto'); caja.appendChild(s);
  return caja;
}
/* ---------- en un lienzo ---------- */
const PP_TRAJE_IMG = {};   // gorro -> su imagen, pedida una vez
function ppTrajeImagen(gorro) {
  let im = PP_TRAJE_IMG[gorro];
  if (!im) { im = PP_TRAJE_IMG[gorro] = new Image(); im.src = ppTrajeRuta(gorro); }
  return im.complete && im.naturalWidth ? im : null;
}
// el compañero `id` está pintado centrado en (cx, cy) dentro de un cuadro de `lado`
function ppTrajePinta(c, id, cx, cy, lado) {
  const gorro = PP_TRAJE.de(id), im = gorro && ppTrajeImagen(gorro);
  if (!im) return;
  const k = ppTrajeCaja(id);
  c.drawImage(im, cx - lado / 2 + k.x * lado, cy - lado / 2 + k.y * lado, k.w * lado, k.h * lado);
}
/* ---------- la fila de la ficha ---------- */
function ppTrajeBoton(id, gorro, puesto) {
  const info = PP_TRAJE_R.GORROS.find(g => g.id === gorro), nombre = info ? tr(info.nombre) : tr('Sin gorro');
  const b = ppPfEl('button', 'pp-tj-op' + (puesto === gorro ? ' pp-on' : ''), info ? ppTrajeHtml(gorro) : '<i class="pp-tj-nada">×</i>');
  b.type = 'button'; b.setAttribute('aria-label', nombre); b.title = nombre;
  b.onclick = () => { play('select'); PP_TRAJE.pon(id, gorro); ppVentanaCompanero(id); };
  return b;
}
// bajo la habilidad: tus gorros ganados y el candado del siguiente, con el mundo que lo da
function ppTrajeFicha(t, id) {
  if (!ppEsPruebas()) return;
  const lista = PP_TRAJE.ganados(), puesto = PP_TRAJE.de(id), caja = ppPfEl('div', 'pp-tj', `<b>${ppEsc(tr('Gorros'))}</b>`);
  if (lista.length) {
    const fila = ppPfEl('div', 'pp-tj-fila');
    fila.append(ppTrajeBoton(id, null, puesto), ...lista.map(g => ppTrajeBoton(id, g, puesto)));
    caja.appendChild(fila);
  }
  const sig = PP_TRAJE_R.GORROS.find(g => !lista.includes(g.id));
  if (sig) caja.appendChild(ppPfEl('small', '', ppEsc(tr('Supera el mundo {m} y ganas: {g}', { m: tr(PP_MUNDOS[sig.mundo].nombre), g: tr(sig.nombre) }))));
  t.appendChild(caja);
}
// la primera vez que abres Compañeros con un gorro ganado, Lola lo cuenta
function ppTrajeAvisa() { if (PP_TRAJE.ganados().length) ppTutorial('traje'); }
