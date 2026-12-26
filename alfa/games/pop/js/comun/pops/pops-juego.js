// Fans of Pop · La biblioteca de pops en la partida (tarea 708, ADR 422): lee y guarda SAVE.pops, da los pops de los mundos ganados
// (y el brillante con todas las estrellas del camino), carga bajo demanda los dibujos del pop puesto y dice qué estilo de burbuja lleva el
// tablero. Solo en pruebas (ppEsPruebas: alfa y localhost) mientras se termina. Reglas puras en pops-reglas.js; dibujo en js/comun/dibujo/pintar.js.
'use strict';
const PP_POPS_JUEGO = (() => {
  const R = PP_POPS_R, ESTADOS = ['arriba', 'abajo', 'doble'], pedidos = new Set(), estilos = new Map();
  const TINTA_CLARA = '#ffeef3';   // la del Jardín pulsado: cara clara sobre pop oscuro
  const activo = () => ppEsPruebas();
  const estado = () => (SAVE.pops = R.normaliza(SAVE.pops));

  // Los mundos ganados (su jefe en fácil) y los que tienen las 3 estrellas en todos sus niveles fáciles, por índice de PP_MUNDOS
  function mundosDe(mejor) {
    const ganados = [], completos = [];
    let ini = 0;
    PP_MUNDOS.forEach((M, m) => {
      const fin = ini + M.niveles - 1;
      if (Object.hasOwn(mejor, fin)) ganados.push(m);
      let todas = true;
      for (let g = ini; g <= fin && todas; g++) todas = (mejor[g] || 0) >= 3;
      if (todas) completos.push(m);
      ini += M.niveles;
    });
    return { ganados, completos };
  }

  // Pone la biblioteca al día con lo jugado y guarda si cambió. Devuelve { nuevos, brillantes } (ids)
  function alDia() {
    if (!activo()) return { nuevos: [], brillantes: [] };
    if (typeof ppEventoPopsGuardados === 'function') for (const id of ppEventoPopsGuardados()) da(id);   // lo ganado en el evento con la biblioteca cerrada
    const { ganados, completos } = mundosDe(SAVE.mejor || {});
    const r = R.alDia(estado(), ganados, completos);
    if (r.nuevos.length || r.brillantes.length) { SAVE.pops = r.E; ppGuarda(); }
    return { nuevos: r.nuevos, brillantes: r.brillantes };
  }

  // Pide una vez los dibujos de un pop (están solo en img-liso/pops/; el liso y el botón ya vienen en la carga de siempre). Devuelve una
  // promesa que se cumple cuando han llegado los pedidos ahora (para repintar una miniatura); los ya pedidos antes no se esperan
  function carga(id, estados = ESTADOS) {
    const ahora = [];
    for (const e of estados) {
      const k = R.sprite(id, e);
      if (ppTieneImg(k) || pedidos.has(k)) continue;
      pedidos.add(k);
      ahora.push(ppCargaUna(k, ppDibujoRuta(k), () => new Image()));
    }
    return Promise.all(ahora);
  }

  function pon(id) {
    SAVE.pops = R.pon(estado(), id);
    ppGuarda();
    if (SAVE.pops.puesta) carga(SAVE.pops.puesta);
  }

  // da un pop de evento (R.da): true si es nuevo. Solo en pruebas, como todo
  function da(id) {
    if (!activo()) return false;
    const r = R.da(estado(), id);
    if (r.nuevo) { SAVE.pops = r.E; ppGuarda(); }
    return r.nuevo;
  }

  const puesta = () => (activo() && SAVE.pops ? SAVE.pops.puesta : null);
  const brillante = id => !!(SAVE.pops && SAVE.pops.brillo[id]);

  // El estilo del tablero con el pop puesto: el del mundo (su bandeja no cambia) con la burbuja del pop y caritas al azar en el centro.
  // Sin pop puesto, el del mundo tal cual. Se guarda por pop y mundo para no crear un objeto en cada fotograma.
  // `mundo`: el índice del mundo del tablero (-1 sin mundo). Sin pop puesto (Pepins, 13-12-2026: «las caras del primer camino para el resto
  // del juego, muy variadas y distintas en cada pantalla»): cada mundo lleva caras al azar del tema de su pop; el macaron y el helado, que
  // traían la cara pintada, pasan a su versión sin cara de la biblioteca
  // `forzado`: el pop de ese tablero aunque no sea el puesto (el de la portada al azar, tarea 850)
  function estiloCon(estilo, mundo = -1, forzado = null) {
    if (!activo()) return estilo;
    const id = forzado === false ? null : forzado || puesta();   // false: sin pop, aunque lleves uno (crea tu nivel)
    delTablero = null;
    if (!id) return estiloDelMundo(estilo, mundo);
    const clave = id + '|' + (estilo && estilo.burbuja);
    if (!estilos.has(clave)) {
      carga(id);
      const clara = R.tintaClara(id, PP_POPS);
      estilos.set(clave, Object.freeze({ ...estilo, burbuja: 'pop', pop: id,
        caritas: Object.freeze({ variadas: true, sitio: 'centro', tema: id, tinta: clara ? TINTA_CLARA : null, tintaPulsada: clara ? TINTA_CLARA : null }) }));
    }
    return estilos.get(clave);
  }

  // un toque que revienta `n` burbujas con el pop puesto suma a su maestría (se guarda con lo siguiente que se guarde, no en cada toque,
  // salvo al ganar una estrella).
  // Devuelve la estrella de maestría recién ganada (1 a 3) o null
  function alReventar(n) {
    const id = puesta();
    if (!id || !(n > 0)) return null;
    const r = R.revienta(estado(), id, n, PP_CFG.pops.maestria);
    SAVE.pops = r.E;
    if (r.estrella) ppGuarda();   // una estrella de maestría no se pierde aunque se cierre el juego a mitad de nivel
    return r.estrella;
  }
  const cofres = () => (activo() ? R.cofresPorDar(estado(), PP_CFG.pops.cofreCada) : 0);
  // abre un cofre de pops: su premio (sin perlas: no pasa por el servidor) y uno menos por dar
  function abreCofre() {
    if (!cofres()) return false;
    SAVE.pops = R.daCofre(estado());
    ppDaPremio(PP_CFG.pops.cofre);   // guarda
    return true;
  }
  // el sonido elegido (tarea 863): el tema, si aún lo tienes; null para el del pop
  const temaDe = id => PP_POPS_CARAS.TEMA_DE[id];
  // Se lee tal cual (suena en cada burbuja): solo entra uno que tienes (ponSonido) y los pops no se pierden
  const sonido = () => (activo() && SAVE.pops && typeof SAVE.pops.sonido === 'string' ? SAVE.pops.sonido : null);
  const sonidos = () => R.sonidos(estado(), temaDe);
  function ponSonido(tema) {
    if (!activo()) return;
    const E = estado(), r = R.ponSonido(E, tema, temaDe);
    if (r === E || r.sonido === E.sonido) return;
    SAVE.pops = r;
    ppGuarda();
  }

  // el pop que suena y salpica ahora: el prestado (el del tablero de la portada al azar, tarea 850) o, si no, el puesto
  let prestado = null;
  const presta = id => { prestado = id || null; };
  const prestadoAhora = () => prestado;
  let delTablero = null;   // con «Uno por mundo», la skin del mundo que se está pintando: suena y salpica ella
  const delMomento = () => prestado || puesta() || delTablero;
  function marcaVistos(ids, campo) {
    SAVE.pops = R.visto(estado(), ids, campo);
    ppGuarda();
  }

  const popDelMundo = m => (PP_POPS.find(p => p.tipo === 'mundo' && p.mundo === m) || PP_POPS.find(p => p.mundo === m) || {}).id;
  function estiloDelMundo(estilo, mundo) {
    const suyo = popPropio(estilo, mundo);
    if (suyo) { delTablero = suyo; carga(suyo); }
    const clave = 'mundo|' + mundo + '|' + (estilo && estilo.burbuja);   // el Mundo de Nieve presta el índice de la Heladería pero trae su propio estilo
    if (!estilos.has(clave)) estilos.set(clave, armaDelMundo(estilo || PP_ESTILO_DEFECTO, mundo));
    return estilos.get(clave);
  }
  // la skin de un mundo de PP_MUNDOS (Daniel, 24-12-2026); sin mundo, o en uno de fuera (el de Nieve trae la suya), ninguna
  const popPropio = (estilo, mundo) => (mundo >= 0 && !(estilo && estilo.caritas && estilo.caritas.pop) && popDelMundo(mundo)) || null;
  function conSuPop(estilo, id) {
    const tinta = R.tintaClara(id, PP_POPS) ? TINTA_CLARA : null;
    return Object.freeze({ ...estilo, burbuja: 'pop', pop: id, caritas: Object.freeze({ variadas: true, sitio: 'centro', tema: id, tinta, tintaPulsada: tinta || (estilo.caritas && estilo.caritas.tintaPulsada) || null }) });
  }
  function armaDelMundo(estilo, mundo) {
    const suyo = popPropio(estilo, mundo);
    if (suyo) return conSuPop(estilo, suyo);
    const propia = estilo.caritas && estilo.caritas.propia, sinCara = propia ? estilo.burbuja : null;   // 'macaron' o 'helado'
    const tema = sinCara || (estilo.caritas && estilo.caritas.pop) || (mundo === 0 ? 'boton' : popDelMundo(mundo)) || 'liso';   // `pop`: un mundo fuera de PP_MUNDOS trae las caras de su pop
    if (sinCara) carga(sinCara);
    // pulsada con la cara oscura (Pepins, 13-12-2026: la blanca en un pop claro «es raro»); el mundo que ya traía la suya (el botón), la suya
    const caritas = Object.freeze({ variadas: true, sitio: 'centro', tema, tinta: null, tintaPulsada: (estilo.caritas && estilo.caritas.tintaPulsada) || null });
    return Object.freeze({ ...estilo, ...(sinCara ? { pop: sinCara } : {}), caritas });   // sin cambiar `burbuja`: mientras llega su dibujo, el macaron de siempre
  }

  // El dibujo de la burbuja con el pop puesto: `up` 0 hundida, 1 arriba, 2 o más doble (con nata). Con `fila` (Pepins, 13-12-2026: cada
  // fila de su color), el del color de esa fila: el liso y el botón ya los tienen dibujados; los demás se tiñen por código (pops-tinte.js)
  function sprite(id, up, fila = -1) {
    const k = R.sprite(id, up >= 2 ? 'doble' : up ? 'arriba' : 'abajo');
    if (fila < 0) return k;
    if (!k.startsWith('pops/')) return k.replace('-rosa-', '-' + PP_COLORES[fila % PP_COLORES.length] + '-');
    return PP_POPS_TINTE.de(k, fila);
  }

  return Object.freeze({ activo, estado, mundosDe, alDia, da, carga, pon, puesta, presta, prestadoAhora, delMomento, sonido, sonidos, ponSonido, brillante, estiloCon, popDelMundo, sprite, alReventar, cofres, abreCofre, marcaVistos });
})();
