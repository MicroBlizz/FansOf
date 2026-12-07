// Fans of Armada · PRINCIPAL del banco de aspecto (banco.html): la composición. Crea la escena con las piezas y las cifras de
// ARMADA.banco, los mandos y las tres vistas (3D sencillo, lonchas y cubos), y las pinta en cada fotograma con la misma cámara.
// Solo en modo desarrollo (localhost o ?dev=1).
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
  const banco = AR.creaBanco(AR.piezas, C, Math.random);
  const estado = { nave: 'acorazado', cerca: false, pausa: false, escudo: banco.escudo() };
  const mandos = AR.mandosBanco.monta(raiz, banco.naves, {
    nave: id => { estado.nave = id; alDia(); },
    camara: () => { estado.cerca = !estado.cerca; alDia(); },
    escudo: () => { estado.escudo = banco.cambiaEscudo(); alDia(); },
    pausa: () => { estado.pausa = !estado.pausa; alDia(); },
    hueco: id => { if (banco.cambia(estado.nave, id).ok) alDia(); },
  });
  function alDia() {
    mandos.barraAlDia(estado);
    mandos.huecosAlDia(banco.nave(estado.nave));
  }
  const vistas = {
    liso: AR.vistaTres(mandos.lienzos.liso, 'liso'),
    lonchas: AR.vistaLonchas(mandos.lienzos.lonchas),
    cubos: AR.vistaTres(mandos.lienzos.cubos, 'cubos'),
  };
  // la cámara de un panel: un número entero de píxeles por unidad (lo pide la nitidez de las lonchas) y el mismo encuadre en las tres
  function camara(lienzo) {
    const dpr = window.devicePixelRatio || 1;
    const w = lienzo.clientWidth * dpr, h = lienzo.clientHeight * dpr;
    const n = estado.cerca ? banco.nave(estado.nave).pos : { x: 0, y: 0 };
    const deseado = estado.cerca ? C.vista.ancho / C.vista.cerca : C.vista.ancho;
    const escala = Math.max(1, Math.round(w / deseado));
    return { cx: n.x, cy: n.y, escala, ancho: Math.ceil(w / escala), alto: Math.ceil(h / escala) };
  }
  let antes = performance.now();
  function fotograma(ahora) {
    const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000));
    antes = ahora;
    if (!estado.pausa) banco.paso(dt);
    for (const id of Object.keys(vistas)) {
      const t0 = performance.now();
      vistas[id].pinta(banco, camara(mandos.lienzos[id]));
      mandos.ms[id].textContent = `${(performance.now() - t0).toFixed(1)} ms`;
    }
    requestAnimationFrame(fotograma);
  }
  alDia();
  quitaCarga();
  requestAnimationFrame(fotograma);
});
