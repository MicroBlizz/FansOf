// Fans of Pop · LA CARGA DE LOS DIBUJOS EN DOS TANDAS (tarea 153, ADR 262). Se ejecuta nada más tener los mundos (js/comun/mundos/niveles.js) y el
// guardado, mucho antes que principal.js, y pide ya los dibujos de img-liso/ mientras el resto del código aún baja:
//  · la PRIMERA tanda es lo de la portada, el camino, los compañeros y Animales y jugar el mundo del jugador y el siguiente: la splash de core espera solo a esta
//    (ppArranque, ADR 091 y tarea #130: nunca se ven dibujos de repuesto);
//  · la SEGUNDA va por detrás, al acabar la primera: los fondos, flotantes y burbujas de estilo de los demás mundos, el arte del perfil
//    y la Feria.
// Quien abre algo que usa dibujos de la segunda (un nivel de otro mundo, los fondos del perfil o de la Memoria…) pregunta antes con
// PP_CARGA.espera(grupos, siga): si aún no han llegado, sale un aviso corto y `siga` corre cuando lleguen; si alguno no llegó ni al
// segundo intento, el aviso de fallo con REINTENTAR (como la splash). El reparto es puro: js/comun/partida/carga-reparto.js.
'use strict';
const PP_CARGA = (() => {
  const R = PP_CARGA_REPARTO, falladas = new Set();
  let ctx = null, primera = null, todas = null, fallo = false;
  const pend = new Set();   // las esperas vivas: { grupos, siga, descarta, pantalla }

  // las listas que el reparto necesita, juntadas de lo que ya hay cargado (PP_ESTILO_MUNDO: qué burbujas de estilo lleva cada mundo)
  function contexto() {
    if (ctx) return ctx;
    const estilos = {};
    for (const i of Object.keys(PP_ESTILO_MUNDO)) if (PP_ESTILO_MUNDO[i].burbuja) estilos[i] = PP_ESTILO_MUNDO[i].burbuja;
    const fondos = PP_MUNDOS.map(M => M.fondo);
    ctx = { fondos, flotantes: PP_FLOTANTES, flotaMundo: PP_FLOTA_MUNDO, estilos, animales: PP_ANIMALES_CON_DIBUJO.map(k => 'sl-' + k), perfil: PP_IMG_PERFIL,
      propias: R.propiasDe(fondos, piezasDe, PP_LISTA_IMG) };
    return ctx;
  }
  // los dibujos propios de un mundo por su fondo: su jefe disfrazado si lo tiene (js/comun/mundos/regiones/jefes.js; regiones 1 y 2) y, en
  // la región 2, también su fondo y su camino y sus cositas que flotan (js/comun/dibujo/yoshi-nuevo.js). Sin PP_YOSHI (los tests de la carga sola), ninguno
  function piezasDe(fondo) {
    if (typeof PP_YOSHI === 'undefined') return [];
    const w = String(fondo).replace('fondo-', ''), jefe = PP_JEFES.delFondo(fondo), suyo = jefe ? ['sl-' + jefe.id] : [];
    if (!PP_YOSHI.nuevos.includes(w)) return suyo;
    return [...PP_YOSHI.piezasDe(w), ...PP_YOSHI.flotasDe(fondo), ...suyo];
  }
  // la lista entera que se reparte: la de siempre (PP_LISTA_IMG) más los fondos y los dibujos propios de los mundos de la región 2 que haya
  let entera = null;
  const listaEntera = () => entera || (entera = [...new Set([...PP_LISTA_IMG, ...contexto().fondos.flatMap(piezasDe)])]);
  const anota = faltan => { faltan.forEach(k => falladas.add(k)); return faltan; };

  // pide la primera tanda ya y, al acabar, la segunda. Devuelve la promesa de la primera (los que no llegaron; vacía si todo fue bien).
  // Solo arranca una vez: ppArranque la vuelve a pedir y recibe la misma, ya en marcha. `nueva` crea cada imagen (los tests, una de mentira)
  function arranca(nueva = () => new Image(), mundo = null) {
    if (primera) return primera;
    const m = mundo === null ? R.mundoDeRun(SAVE.run, ppMundoDe, PP_TOTAL_NIVELES) : mundo;
    const tandas = R.reparte(listaEntera(), contexto(), m);
    primera = ppCargaImagenes(nueva, tandas.primera).then(anota);
    todas = primera.then(f1 => ppCargaImagenes(nueva, tandas.segunda).then(anota).then(f2 => [...f1, ...f2]));
    return primera;
  }

  /* ---------- el aviso de espera (css/espera.css) ---------- */
  const aviso = () => document.getElementById('pp-espera');   // la capa de index.html, encima de las ventanas
  function muestraEspera() {
    if (fallo) return;   // el fallo es pegajoso: nada lo tapa hasta recargar
    const el = aviso();
    el.className = 'pp-espera';
    el.innerHTML = `<span class="pp-espera-bolas"><i></i><i></i><i></i></span><p>${tr('Cargando dibujos…')}</p>`;
    el.hidden = false;
  }
  // el fallo, como el de la splash: nada de dibujos de repuesto; la página se recarga para pedirlos otra vez. Una vez puesto, ya no se
  // quita ni se repinta (ni lo oculta una espera que acaba, ni lo cancela «atrás»)
  function muestraFalla() {
    if (fallo) return;
    fallo = true;
    const el = aviso();
    el.className = 'pp-espera pp-espera-falla';
    el.innerHTML = `<p>${tr('No se han podido cargar los dibujos')}</p>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-btn2 pp-rosa'; b.textContent = tr('REINTENTAR');
    b.onclick = () => location.reload();
    el.appendChild(b); el.hidden = false;
  }
  const quitaAviso = () => { if (!pend.size && !fallo) aviso().hidden = true; };

  /* ---------- los puntos de entrada ---------- */
  const claves = grupos => R.clavesDe(listaEntera(), contexto(), grupos);
  const estado = grupos => R.estado(claves(grupos), ppTieneImg, falladas);
  // al llegar la segunda tanda: si están, se sigue con lo que se iba a abrir, salvo que el jugador ya esté en otra pantalla (o haya cancelado
  // con «atrás»); si no están, el fallo
  function alLlegar(e) {
    if (!pend.has(e)) return;   // cancelada
    pend.delete(e);
    if (estado(e.grupos) !== 'lista') { muestraFalla(); e.descarta(); return; }
    quitaAviso();
    if (PP_PANT.actual === e.pantalla) e.siga(); else e.descarta();
  }
  // ¿faltan dibujos de estos grupos? Si no, false y se sigue. Si sí, true: ya hay aviso y `siga` correrá cuando lleguen (el llamante
  // hace `if (PP_CARGA.espera(...)) return;` y deja que `siga` repita la apertura). `descarta` corre si `siga` no llega a correr (fallo,
  // otra pantalla o cancelada)
  function espera(grupos, siga, descarta = () => {}) {
    const est = estado(grupos);
    if (est === 'lista') return false;
    arranca();
    if (est === 'falla') { muestraFalla(); descarta(); return true; }
    const e = { grupos, siga, descarta, pantalla: PP_PANT.actual };
    pend.add(e); muestraEspera();
    todas.then(() => alLlegar(e));
    return true;
  }
  // lo mismo para quien no tiene nada que repetir: `siga` corre ya si los dibujos están o, si no, cuando lleguen
  function cuando(grupos, siga) { if (!espera(grupos, siga)) siga(); }
  // «atrás» con el aviso puesto: se quita y lo que esperaba no se abre
  function cancela() {
    const vivas = [...pend]; pend.clear();
    vivas.forEach(e => e.descarta());
    quitaAviso();
  }
  // lo que necesita jugar un nivel, Memoria o ver el camino de un mundo
  const deMundo = m => [R.grupoMundo(m)];
  // la red de abajo: por si algo entró en un mundo sin preguntar, ppArranque mira cada poco el mundo de la pantalla y, si sus dibujos
  // no están, pone el aviso encima hasta que lleguen. Solo hay una espera a la vez
  let vigilando = false;
  function vigila(mundo) {
    if (vigilando || fallo || mundo === null) return;
    const grupos = deMundo(mundo);
    if (estado(grupos) === 'lista') return;
    vigilando = true;
    const libre = () => { vigilando = false; };
    espera(grupos, libre, libre);
  }
  return Object.freeze({ arranca, espera, cuando, cancela, vigila, deMundo });
})();
if (typeof Image === 'function') PP_CARGA.arranca();   // en el navegador, ya: los dibujos empiezan a bajar con el código
