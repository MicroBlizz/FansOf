// Fans of Armada · PRINCIPAL del banco de aspecto (banco.html): la composición. Crea la escena con las piezas y las cifras de
// ARMADA.banco, los mandos y las tres vistas (3D sencillo, lonchas y cubos), y las pinta en cada fotograma con la misma cámara.
// Solo en modo desarrollo (localhost o ?dev=1). Se ve una técnica cada vez, a todo el ancho, elegida en la lista «Técnica» (o todas a
// la vez); solo se pinta la que se ve, así sus fps son los suyos. Prueba de rendimiento: ?flota=40 (naves en dos bandos);
// ?solo=liso|lonchas|cubos|modelo deja solo esa. Cada panel dice lo que tarda en pintar y los fotogramas por segundo de la página.
'use strict';
NUCLEO.alCargar(() => {
  const raiz = document.getElementById('banco');
  const C = ARMADA.banco;
  function quitaCarga() {
    const carga = document.getElementById('carga');
    if (carga) carga.remove();
    NUCLEO.listo();
  }
  if (!NUCLEO.desarrollo) {
    AR.mandosBanco.cerrado(raiz, AR.TEXTOS_BANCO.soloDesarrollo);
    quitaCarga();
    return;
  }
  const pide = new URLSearchParams(location.search);
  const flota = Math.max(0, Math.min(80, parseInt(pide.get('flota'), 10) || 0));
  const TECNICAS = ['liso', 'lonchas', 'cubos', 'modelo'];
  const tecnicas = TECNICAS.includes(pide.get('solo')) ? [pide.get('solo')] : TECNICAS;
  const banco = AR.creaBanco(AR.piezas, C, Math.random, { flota });
  const estado = { nave: 'acorazado', tecnica: tecnicas.includes('modelo') ? 'modelo' : tecnicas[0], cerca: false, pausa: false, arcos: false, escudo: banco.escudo() };
  const elegibles = banco.naves.filter(n => n.id === n.casco.id);
  const mandos = AR.mandosBanco.monta(raiz, elegibles, tecnicas, {
    nave: id => { estado.nave = id; alDia(); },
    tecnica: id => { estado.tecnica = id; alDia(); },
    camara: id => { estado.cerca = id === 'cerca'; alDia(); },
    escudo: id => { if (banco.ponEscudo(id === 'apagado' ? null : id).ok) estado.escudo = banco.escudo(); alDia(); },
    arcos: id => { estado.arcos = id === 'si'; for (const v of Object.values(vistas)) if (v.arcos) v.arcos(estado.arcos); alDia(); },
    pausa: () => { estado.pausa = !estado.pausa; alDia(); },
    hueco: (id, pieza) => { if (banco.cambia(estado.nave, id, pieza).ok) alDia(); },
  }, { pieza: AR.tresMiniaturas(AR.piezas.catalogo).de });
  function alDia() {
    mandos.barraAlDia(estado);
    mandos.huecosAlDia(banco.nave(estado.nave), banco.CICLO);
  }
  // los modelos 3D de Yoshi de las fichas (de momento, el acorazado)
  const modelos = AR.tresModelos();
  const FABRICA = {
    liso: l => AR.vistaTres(l, 'liso'),
    lonchas: l => AR.vistaLonchas(l),
    cubos: l => AR.vistaTres(l, 'cubos'),
    modelo: l => AR.vistaTres(l, 'modelo', modelos),
  };
  const vistas = Object.fromEntries(tecnicas.map(id => [id, FABRICA[id](mandos.lienzos[id])]));
  // la cámara de un panel: un número entero de píxeles por unidad (lo pide la nitidez de las lonchas) y el mismo encuadre en las tres
  function camara(lienzo) {
    const dpr = window.devicePixelRatio || 1;
    const w = lienzo.clientWidth * dpr, h = lienzo.clientHeight * dpr;
    const n = estado.cerca ? banco.nave(estado.nave).pos : { x: 0, y: 0 };
    const ancho = flota ? C.flota.ancho : C.vista.ancho;
    const deseado = estado.cerca ? C.vista.ancho / C.vista.cerca : ancho;
    const escala = Math.max(1, Math.round(w / deseado));
    return { cx: n.x, cy: n.y, escala, ancho: Math.ceil(w / escala), alto: Math.ceil(h / escala) };
  }
  // la medida de cada panel y de la página: medias del último segundo (escena = lo que tarda el paso de la escena)
  const medida = { cuadros: 0, desde: performance.now(), ms: {}, fps: 0 };
  function mide(ahora) {
    medida.cuadros++;
    if (ahora - medida.desde < 1000) return;
    medida.fps = Math.round(medida.cuadros * 1000 / (ahora - medida.desde));
    medida.ultimo = Object.fromEntries(Object.entries(medida.ms).map(([id, t]) => [id, +(t / medida.cuadros).toFixed(2)]));
    for (const id of Object.keys(medida.ultimo).filter(id => vistas[id])) mandos.ms[id].textContent = `${medida.ultimo[id]} ms · escena ${medida.ultimo.escena} ms · ${medida.fps} fps`;
    Object.assign(medida, { cuadros: 0, desde: ahora, ms: {} });
  }
  let antes = performance.now();
  function fotograma(ahora) {
    const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000));
    antes = ahora;
    const t = performance.now();
    if (!estado.pausa) banco.paso(dt);
    medida.ms.escena = (medida.ms.escena || 0) + performance.now() - t;
    for (const id of Object.keys(vistas).filter(id => AR.mandosBanco.seVe(estado.tecnica, id))) {
      const t0 = performance.now();
      vistas[id].pinta(banco, camara(mandos.lienzos[id]));
      medida.ms[id] = (medida.ms[id] || 0) + performance.now() - t0;
    }
    // con el «Modelo 3D» a la vista, propulsión y disparos salen de las toberas y torres del modelo; si no, de las del casco de piezas
    for (const n of banco.naves) banco.usaModelo(n.id, estado.tecnica === 'modelo' && vistas.modelo ? vistas.modelo.anclas(n) : null);
    mide(ahora);
    requestAnimationFrame(fotograma);
  }
  alDia();
  quitaCarga();
  requestAnimationFrame(fotograma);
});
