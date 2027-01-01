// Fans of Squish · PRINCIPAL: la composición. Trae los modelos y los dibujos, une las piezas y enseña el inicio. Es el único archivo que las
// conoce todas. Prototipo abierto a todos (tarea 1071).
'use strict';
// lo guardado se lee nada más cargar, antes de cualquier espera: core lee SAVE para subirlo a la cuenta (core/js/sistema/ligero.js)
SQ.puertos.almacen = SQ.creaAlmacenLocal(AJUSTES.guardado, () => localStorage, (progreso, nuevo) => {
  window.SAVE = progreso;
  if (nuevo) CUENTA.cambio();
});
SQ.E.guarda = SQ.puertos.almacen.lee();
// para que no empache (tarea 1066): cambia algunos puzles por otros fáciles tras los rojos
SQ.PUZLES = SQ.congela(SQ.PUZLES.map((l, i) => SQ.FACILES[i] || l));
if (NUCLEO.alfa || NUCLEO.desarrollo) SQ.PUZLES = SQ.congela(SQ.PUZLES.map((l, i) => SQ.FACILES_PRUEBAS[i] || l));

(() => {
  const imagen = nombre => new Promise((bien, mal) => {
    const i = new Image();
    i.onload = () => bien(i); i.onerror = () => mal(new Error('no carga ' + nombre));
    i.src = NUCLEO.ruta('./img/' + nombre);
  });
  const cede = ms => new Promise(r => setTimeout(r, ms));
  const todos = Object.keys(SQ.ANIMALES), nombres = todos.filter(k => !SQ.ANIMALES[k].huerto);

  async function trae(escena, pantalla) {
    const modelos = [...new Set([...nombres.map(k => SQ.ANIMALES[k].modelo || k), ...SQ.TRASTOS])];
    let listos = 0;
    const titulo = [...SQ.INICIO.letras, SQ.INICIO.lema, SQ.INICIO.cabeza].flatMap(q => [q.img, q.cierra]).filter(Boolean);
    const [fondo, caras, ...fotos] = await Promise.all([imagen('suelo.webp'), imagen('caras.webp'), ...titulo.map(n => imagen(`inicio/${n}.webp`)), document.fonts.load('700 20px Fredoka'), ...modelos.map(async k => { await escena.modelos.carga(k); pantalla.carga(8 + ++listos / modelos.length * 52); })]);
    for (const k of nombres) { await cede(0); SQ.E.todos.push(new SQ.Animal(k, { escena, caras })); pantalla.carga(60 + SQ.E.todos.length / nombres.length * 40); }
    return { fondo, caras, letras: Object.fromEntries(titulo.map((n, i) => [n, fotos[i]])) };
  }
  function retrataAnimales(escena, R, cuales) {
    for (const a of cuales) {
      const w = a.w + 0.5, h = a.h + 0.75;
      a.b.prenda('');   // los bocadillos salen sin el traje de la tienda
      a.x = 3; a.y = 5; a.b.pon(3, 5, 0); a.mira = [0, 0]; a.pintaCara();
      a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
      R[a.k] = escena.retrato([a.b.g], [3 - w / 2, 5 - h / 2 - 0.17, w, h], 220);
      a.b.ve(false); a.ponTraje();
    }
    return R;
  }
  // el retrato de cada animal y el de la zanahoria, para los bocadillos
  function retrata(escena) {
    const R = retrataAnimales(escena, {}, SQ.E.todos), z = escena.trasto('zana');
    z.position.set(3, 0, 5); z.rotation.y = -0.3;
    R.zana = escena.retrato([z], [2.45, 4.38, 1.1, 1.2], 220);
    z.visible = false;
    return R;
  }
  // las otras posturas llegan con el juego ya abierto; si no cargan, se juega con las de siempre
  async function traePosturas(escena) {
    for (const a of SQ.E.todos) for (const m of SQ.ANIMALES[a.k].gestos || []) {
      try { await escena.modelos.carga(m); } catch (e) { console.warn('Squish: no llega una postura; sale la de siempre', e); continue; }
      await cede(60);
      if (!a.cuerpos[m]) a.prepara(m).ve(false);
    }
  }
  // el huerto: sus animales, sus trastos y el topo
  async function traeHuerto(escena, caras, fondos, retratos) {
    const suyos = todos.filter(k => SQ.ANIMALES[k].huerto), modelos = [...new Set([...suyos.map(k => SQ.ANIMALES[k].modelo || k), ...SQ.DEL_HUERTO])];
    const [fondo, topo] = await Promise.all([imagen('suelo-huerto.webp'), imagen('topo.webp'), ...modelos.map(k => escena.modelos.carga(k))]);
    const nuevos = [];
    for (const k of suyos) { await cede(0); const a = new SQ.Animal(k, { escena, caras }); a.b.ve(false); nuevos.push(a); }   // que no se vean mientras llegan los demás
    retrataAnimales(escena, retratos, nuevos);
    fondos.huerto = fondo; escena.abreHuerto(topo); SQ.E.todos.push(...nuevos);
  }
  // si se pide un puzle del huerto antes de que llegue, se abre en cuanto esté; si falla, se vuelve a intentar al pedir otro
  function puertoHuerto(trae, pantalla) {
    const q = { listo: false, espera: null, viene: null };
    const falla = e => { console.warn('Squish: no llega el huerto', e); q.viene = null; if (q.espera !== null) pantalla.aviso(tr('Ahora no hay conexión. Prueba luego.')); q.espera = null; };
    q.trae = () => { q.viene = q.viene || trae().then(() => { q.listo = true; const sigue = q.espera; q.espera = null; if (sigue && SQ.E.escena === 'inicio') sigue(); }).catch(falla); return q.viene; };
    q.pide = sigue => { q.espera = sigue; pantalla.aviso(tr('Un momento...')); q.trae(); };
    return q;
  }
  // en la alfa se entra al huerto sin juntar las estrellas y salen los rankings nuevos y la liga (tarea 1068)
  const enPruebas = NUCLEO.alfa || NUCLEO.desarrollo;   // también la tienda, el pase y los anuncios de mentira (tarea 1070)
  const AVISOS = { sin_gzip: () => tr('Tu navegador es antiguo. Prueba con otro.'), sin_3d: () => tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro.') };

  async function monta(pantalla) {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('sin_3d');
    const { $, E } = SQ, escena = SQ.creaEscena($('gl'), k => NUCLEO.ruta(`./modelos/${k}.bin`)), voz = SQ.creaVoz(), musica = SQ.creaMusica((sala, i) => NUCLEO.ruta(`./audio/${sala === 'huerto' ? 'huerto' : 'pista'}${i}.mp3`));
    const ranking = SQ.creaRanking(CUENTA, () => E.guarda), suena = () => { voz.arranca(); musica.arranca(voz.ctx()); };
    Object.assign(SQ.puertos, { escena, voz, musica, pantalla, ranking, azar: () => Math.random(), ahora: () => performance.now(), todoAbierto: enPruebas, huerto: null, descanso: true, porTramos: enPruebas, amigos: true, liga: enPruebas, dinero: enPruebas, album: enPruebas, hora: () => Date.now() });
    pantalla.foto = SQ.creaFoto(escena, voz);
    const { fondo, caras, letras } = await trae(escena, pantalla), retratos = retrata(escena), fondos = { cocina: fondo };
    SQ.puertos.huerto = puertoHuerto(() => traeHuerto(escena, caras, fondos, retratos), pantalla);
    const lienzo = SQ.creaLienzo({ escena, fondos, retratos, madriguera: SQ.creaMadriguera({ escena, voz, suena, letras }) });
    SQ.puertos.descansoUi = SQ.creaDescansoUi({ voz, retratos, escena });
    document.addEventListener('visibilitychange', () => { if (document.hidden) SQ.guardaReloj(); else if (E.escena === 'inicio') SQ.despierta(); });
    addEventListener('pagehide', SQ.guardaReloj);
    SQ.ponDedo($('caja'), $('aire'), suena);
    if (SQ.puertos.album) {
      SQ.albumDeAntes(E.guarda.album, E.guarda.estrellas, SQ.PUZLES);
      SQ.puertos.albumUi = SQ.creaAlbumUi({ retratos: SQ.creaAlbumRetratos(escena, retratos), pantalla, voz });
    }
    const rankingUi = SQ.creaRankingUi(ranking, () => E.guarda, SQ.salva);
    if (SQ.puertos.dinero) SQ.puertos.tiendaUi = SQ.creaTiendaUi({ escena, pantalla, voz, suena });
    const amigos = SQ.puertos.retoAmigo = SQ.creaRetoAmigoUi({ pantalla, rankingUi, lista: AMIGOS.crea({ cuenta: CUENTA, juego: AJUSTES.id }), ranking });
    SQ.ponBotones({ voz, musica, pantalla, suena, amigos, rankingUi });
    document.addEventListener('visibilitychange', () => { const c = voz.ctx(); if (c) { if (document.hidden) c.suspend(); else c.resume(); } });
    window.enPartida = () => E.escena !== 'inicio';   // core pregunta con este nombre si se está jugando
    $('carga').remove();
    SQ.alInicio();
    amigos.recibe();
    lienzo.arranca();
    const posturas = traePosturas(escena).then(() => SQ.puertos.huerto && SQ.puertos.huerto.trae()).then(lienzo.cargado);
    if (NUCLEO.desarrollo) SQ.dev = { posturas, avanza(dt, veces = 1) { for (let i = 0; i < veces; i++) SQ.mueve(dt); lienzo.pinta(dt); } };   // solo en local: para las pruebas
  }
  (async () => {
    const pantalla = SQ.creaPantalla();
    pantalla.carga(4);
    NUCLEO.listo();   // la splash de core espera a esto para irse: desde aquí se ve la carga del juego
    try { await monta(pantalla); } catch (e) {
      console.error(e);
      pantalla.carga(0, (AVISOS[e.message] || (() => tr('No se ha podido abrir. Recarga la página.')))());
    }
  })();
})();
