// Fans of Pop · LA CARGA DE LOS DIBUJOS EN DOS TANDAS (tarea 153, ADR 262). Se ejecuta nada más tener los mundos (js/comun/mundos/niveles.js) y el
// guardado, mucho antes que principal.js, y pide ya los dibujos de img-liso/ mientras el resto del código aún baja:
//  · la PRIMERA tanda es lo de la portada, el camino, los compañeros y Animales y jugar el mundo del jugador y el siguiente: la splash de core espera solo a esta
//    (ppArranque, ADR 091 y tarea #130: nunca se ven dibujos de repuesto);
//  · la SEGUNDA va por detrás, cuando la portada ya está pintada (trasPortada) y en reposo, en trozos pequeños: los fondos, flotantes y burbujas de estilo de los demás mundos, el arte del perfil
//    y la Feria.
// Quien abre algo que usa dibujos de la segunda (un nivel de otro mundo, los fondos del perfil o de la Memoria…) pregunta antes con
// PP_CARGA.espera(grupos, siga): si aún no han llegado, se piden ya solo sus claves y sale un aviso corto; `siga` corre cuando lleguen ellas; si alguno no llegó ni al
// segundo intento, el aviso de fallo con REINTENTAR (como la splash). El reparto es puro: js/comun/partida/carga-reparto.js.
'use strict';
const PP_CARGA = (() => {
  const R = PP_CARGA_REPARTO, falladas = new Set();
  let ctx = null, primera = null, fallo = false;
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
  // los dibujos propios de un mundo por su fondo: su jefe disfrazado si lo tiene (js/comun/mundos/regiones/jefes.js; regiones 1 y 2) y lo suyo de
  // Yoshi (PP_YOSHI.delMundo en js/comun/dibujo/yoshi-nuevo.js): el camino de la región 1 y las cositas que flotan de las
  // regiones 2 a 4 (tarea 687; la Pesadilla del Jardín y los bichos sin cara son opcionales y van aparte: `opcionales`). Sin PP_YOSHI (los tests de la carga sola), ninguno
  function piezasDe(fondo) {
    if (typeof PP_YOSHI === 'undefined') return [];
    const jefe = PP_JEFES.delFondo(fondo), suyo = jefe ? ['sl-' + jefe.id] : [];
    return [...PP_YOSHI.delMundo(fondo, PP_FLOTA_MUNDO[fondo] || []), ...suyo];
  }
  // la lista entera que se reparte: la de siempre (PP_LISTA_IMG) más los fondos y los dibujos propios de los mundos de la región 2 que haya
  let entera = null;
  const listaEntera = () => entera || (entera = [...new Set([...PP_LISTA_IMG, ...contexto().fondos.flatMap(piezasDe)])]);
  // los OPCIONALES de todos los mundos (PP_YOSHI.opcionalesDe): la Pesadilla pintada y los bichos sin cara. El juego va sin ellos, así que no están en
  // ningún grupo que se espere: se bajan al final de la cola en reposo y su fallo no se apunta ni se enseña (tarea 687)
  const opcionalesTodos = () => {
    if (typeof PP_YOSHI === 'undefined') return [];
    const ya = new Set(listaEntera());
    return [...new Set(contexto().fondos.flatMap(f => PP_YOSHI.opcionalesDe(f, PP_FLOTA_MUNDO[f] || [])))].filter(k => !ya.has(k));
  };
  const anota = faltan => { faltan.forEach(k => falladas.add(k)); return faltan; };

  /* ---------- pedir dibujos: sin repetir y sin estorbar ---------- */
  const vuelo = new Map();   // las claves que ahora mismo bajan → su promesa (true si llegó): una clave en vuelo no se vuelve a pedir
  let crea = () => new Image(), cola = null, colaOpcional = [], bajada = null;
  // TROZO 20 (tarea 869): con la portada en marcha el navegador casi nunca está en reposo y cada trozo espera el tope de `cede` (1 s); medido
  // emulado (CPU x6, 4G lenta), la tanda baja de ~55 s con trozos de 10 a ~30 s con 20, sin tareas largas mayores (con 30 asomó una de 284 ms)
  const TROZO = 20, SEGURA_MS = 10000;
  const una = k => {
    if (ppTieneImg(k)) return Promise.resolve(true);
    if (vuelo.has(k)) return vuelo.get(k);
    const p = ppCargaUna(k, ppDibujoRuta(k), crea).then(ok => { vuelo.delete(k); return ok; });
    vuelo.set(k, p);
    return p;
  };
  // los que no llegaron ni al segundo intento (vacía si todo fue bien)
  const pide = lista => Promise.all(lista.map(una)).then(llegados => lista.filter((k, i) => !llegados[i]));
  // ceder el hilo: el navegador avisa cuando está en reposo (requestIdleCallback; el WebView de Android lo trae) y, si no, un respiro corto
  const cede = () => new Promise(ok => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => ok(), { timeout: 1000 }) : setTimeout(ok, 50)));
  // la segunda tanda, en reposo: trozos de TROZO dibujos uno tras otro, saltando lo que ya llegó o ya está en vuelo, cediendo entre trozo y trozo.
  // Devuelve los que no llegaron (los apunta en `falladas`); con `obligatoria` false (los opcionales) no apunta ni devuelve nada
  async function bajaEnReposo(lista, obligatoria = true) {
    const fallos = [];
    for (let i = 0; i < lista.length; i += TROZO) {
      const trozo = lista.slice(i, i + TROZO).filter(k => !ppTieneImg(k) && !vuelo.has(k));
      if (trozo.length) { const faltan = await pide(trozo); if (obligatoria) fallos.push(...anota(faltan)); }
      await cede();
    }
    return fallos;
  }

  // pide la primera tanda ya (la segunda espera a trasPortada). Devuelve la promesa de la primera (los que no llegaron; vacía si todo fue bien).
  // Solo arranca una vez: ppArranque la vuelve a pedir y recibe la misma, ya en marcha. `nueva` crea cada imagen (los tests, una de mentira)
  function arranca(nueva = () => new Image(), mundo = null) {
    if (primera) return primera;
    crea = nueva;
    const m = mundo === null ? R.mundoDeRun(SAVE.run, run => PP_AVANCE.abierto(ppAvanceEstado(run))) : mundo;
    const tandas = R.reparte(listaEntera(), contexto(), m);
    cola = tandas.segunda; colaOpcional = opcionalesTodos();
    primera = pide(tandas.primera).then(anota);
    // la red segura: si nadie avisa de la portada (tests, otros arranques) la segunda sale sola a los SEGURA_MS; el juego tiene que poder seguir sin red
    const seguro = setTimeout(trasPortada, SEGURA_MS);
    if (seguro && seguro.unref) seguro.unref();
    return primera;
  }
  // la portada ya está pintada (js/principal.js): empieza la segunda tanda, en reposo. Una sola vez; devuelve la promesa de que acabe (los tests la esperan)
  function trasPortada() {
    if (!bajada && cola) bajada = bajaEnReposo(cola).then(async fallos => { await bajaEnReposo(colaOpcional, false); return fallos; });
    return bajada || Promise.resolve([]);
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
    pide(claves(grupos)).then(anota).then(() => alLlegar(e));   // ya y solo lo suyo, por delante de la cola en reposo
    return true;
  }
  // pedir sin avisar: para lo que no es de lo que se está haciendo (el fondo del panel del rival en un duelo en vivo). Ni capa de espera ni
  // fallo: `alLlegar` corre si llegan todos los dibujos de los grupos y, si no llegan, no pasa nada (quien lo pide se queda con lo de por defecto)
  function pideCallado(grupos, alLlegar = () => {}) {
    arranca();
    if (estado(grupos) === 'lista') { alLlegar(); return; }
    pide(claves(grupos)).then(faltan => { if (!faltan.length) alLlegar(); });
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
  // lo que necesita pintar esos fondos (por el nombre del dibujo, 'fondo-mar') sin abrir su mundo: el panel de perfil, la muestra de Memoria. Sin nombre, nada
  const deFondos = claves => [...new Set(claves.filter(Boolean))].map(R.grupoFondo);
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
  return Object.freeze({ arranca, trasPortada, espera, cuando, pideCallado, cancela, vigila, deMundo, deFondos, una });   // `una`: pedir un dibujo sin repetir lo que ya baja (PP_YOSHI)
})();
if (typeof Image === 'function') PP_CARGA.arranca();   // en el navegador, ya: los dibujos empiezan a bajar con el código
