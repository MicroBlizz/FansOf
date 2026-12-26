// Fans of Pop · LA ENTRADA DE ESTRELLA DE LOS MÍSTICOS (adaptador de pantalla; tarea 839 del tablero; boceto C elegido por Pepins): al usar un místico listo, antes de la explosión, la pantalla
// se oscurece con un degradado, giran los rayos dorados, el místico sale GRANDE con un rebote y grita su explosión; luego vuela a la burbuja elegida y, al llegar, cae una lluvia de monedas y estrellas
// doradas con destello y temblor. El mítico, más larga y con su cartel «¡VICTORIA MÍTICA!» al ganar. Es HTML y CSS encima del lienzo (css/misticos.css; un solo nodo con pocos hijos, sin un lienzo por
// elemento): mientras dura, la capa tapa el tablero y no se puede tocar. Las cuentas, en misticos-escena-reglas.js. Con «reducir movimiento» no gira ni rebota ni vuela.
// · juega({ id, tipo, destino, alLlegar }) · cartel(texto, alAcabar) · llega(T, id, i, tipo) · activa() · cancela()
'use strict';
const PP_MIS_ESCENA = (() => {
  const R = PP_MIS_ESC_R, DORADAS = ['#ffd84a', '#fff3a0', '#ffb800', '#fff'];
  const estado = { capa: null, reloj: null, lluvia: null };
  const quieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const activa = () => !!estado.capa;
  // quita la escena sin dejar nada (alLlegar no se llama): lo usa quien se va del nivel
  function cancela() {
    clearTimeout(estado.reloj); estado.reloj = null;
    if (estado.capa) estado.capa.remove();
    estado.capa = null;
  }
  const monta = (clase, html) => {
    cancela();
    const capa = document.createElement('div');
    capa.id = 'pp-mis-escena'; capa.className = clase; capa.style.setProperty('--pp-mis-h', PP_V.H + 'px');
    capa.innerHTML = '<i class="pp-mis-vel"></i><i class="pp-mis-rayos"></i>' + html;
    $pp('#pp-ui').appendChild(capa); estado.capa = capa;
    return capa;
  };
  // seis dibujitos que flotan alrededor (las piezas doradas que ya existen: img-liso/fx-*.png)
  const ADORNOS = ['moneda', 'estrella', 'luz', 'moneda', 'estrella', 'estrellita'];
  const adornos = () => ADORNOS.map((p, k) => `<img class="pp-mis-adorno pp-mis-a${k}" src="${ppDibujoRuta('fx-' + p)}" alt="">`).join('');
  // la entrada: ~1,2 s (el mítico, 1,9 s) y el vuelo; `destino` [x, y] en el lienzo lógico; al llegar, `alLlegar()`
  function juega({ id, tipo, destino, alLlegar }) {
    const t = R.tiempos(tipo, quieto()), capa = monta('pp-mis-esc pp-mis-' + tipo, `<img class="pp-mis-grande" src="${ppDibujoRuta('sl-' + id)}" alt=""><b class="pp-mis-grito">${tr(R.grito(tipo))}</b>${adornos()}`);
    play(tipo === 'gana' ? 'mistico-gana' : 'mistico-entra');
    estado.reloj = setTimeout(() => {
      if (estado.capa !== capa) return;
      if (t.vuela) {
        capa.style.setProperty('--pp-mis-dx', Math.round(destino[0] - PP_DISPOSICION.avisos(PP_V).x) + 'px'); capa.style.setProperty('--pp-mis-dy', Math.round(destino[1] - PP_V.H * 0.4) + 'px');
        capa.classList.add('pp-mis-vuela');
      }
      estado.reloj = setTimeout(() => { if (estado.capa !== capa) return; cancela(); alLlegar(); }, t.vuela);
    }, t.entra);
  }
  // el cartel «¡VICTORIA MÍTICA!» (con los mismos rayos), y después `alAcabar()`
  function cartel(texto, alAcabar) {
    const capa = monta('pp-mis-esc pp-mis-cartel', `<b class="pp-mis-grito">${tr(texto)}</b>${adornos()}`);
    play('mistico-gana');
    estado.reloj = setTimeout(() => { if (estado.capa !== capa) return; cancela(); alAcabar(); }, quieto() ? R.CARTEL / 2 : R.CARTEL);
  }
  // al llegar la explosión: el golpe de su ataque dorado (js/comun/ataques/ataques-fx.js), gotitas doradas, el destello, el temblor y la lluvia de monedas y estrellas
  function llega(T, id, i, tipo) {
    const [cx, cy] = ppCentro(ppGeom(T.n), i);
    PP_ATAQUE_FX.golpe(T, i, id);
    for (let k = 0; k < 30; k++) { const a = rand(0, Math.PI * 2), v = rand(160, 560); PP_FX.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180, r: rand(4, 10), t: 0, vida: rand(0.6, 1), col: DORADAS[k % 4] }); }
    PP_FX.temblor = Math.max(PP_FX.temblor, 1.8); ppVibra([50, 30, 80]); play('mistico-explota');
    if (!quieto()) caeLluvia(R.lluvia(tipo));
  }
  // un destello dorado y `n` monedas y estrellas que caen por todo el ancho (una capa con CSS que se quita sola)
  function caeLluvia(n) {
    const paso = (PP_DISPOSICION.avisos(PP_V).ancho - 20) / 100;
    if (estado.lluvia) estado.lluvia.remove();
    const capa = document.createElement('div');
    capa.id = 'pp-mis-lluvia'; capa.innerHTML = '<i class="pp-mis-flash"></i>' + Array.from({ length: n }, (_, k) => `<img style="left:${Math.round(((k * 37) % 100) * paso)}px;animation-delay:${(k % 9) * 60}ms" src="${ppDibujoRuta('fx-' + (k % 3 ? 'moneda' : 'estrella'))}" alt="">`).join('');
    $pp('#pp-ui').appendChild(capa); estado.lluvia = capa;
    setTimeout(() => { capa.remove(); if (estado.lluvia === capa) estado.lluvia = null; }, 1800);
  }
  return Object.freeze({ juega, cartel, llega, activa, cancela });
})();
// pausar o salir del nivel corta la entrada sin gastar nada (la capa iría encima de la ventana de pausa)
hook('pp-ir-a', () => PP_MIS_ESCENA.cancela());
hook('pp-pausa', () => PP_MIS_ESCENA.cancela());
// sus sonidos, por código y con las piezas de los demás de Pop (js/comun/dibujo/sonidos.js): la entrada sube con una fanfarria de campanitas, la del mítico es más larga, y la explosión da un golpe y un tintineo
Object.assign(SFX, {
  'mistico-entra': () => { ppSilbato(392, 1175, 0.3, 0, 0.13); [7, 9, 10, 12].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.3 + k * 0.1, 0.12, 0.4)); },
  'mistico-gana': () => { ppSilbato(262, 1046, 0.5, 0, 0.14, 30); [5, 7, 9, 10, 12, 12].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.5 + k * 0.12, 0.13, 0.5)); },
  'mistico-explota': () => { ppPlop(0.5); ppPlop(0.75, 0.04); [12, 10, 12, 9].forEach((n, k) => ppCampana(PP_NOTAS[n], 0.05 + k * 0.05, 0.12, 0.3)); },
});
