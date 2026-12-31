// Fans Of Tapas · adaptador · PANTALLA DE ENTRADA (tarea 1061): con el móvil de pie, una pantalla derecha antes del juego. En Android un toque
// lo tumba (HORIZONTAL de core) y una cortina lisa tapa el giro; en iPhone se pide girarlo, y «Jugar así» entra con el dibujo girado.
// A media partida para la canción. Cuál toca lo decide FT.queEntrada.
'use strict';
FT.creaEntrada = (doc, { enPartida, para, alTitulo }) => {
  const $ = id => doc.querySelector('#ft-entrada' + id), caja = $(''), cortina = doc.querySelector('#ft-cortina');
  const TEXTOS = {
    tumbar: () => [tr('Se juega en horizontal'), tr('Toca y el juego se tumba solo.'), tr('Jugar')],
    girar: () => [tr('Gira el móvil'), tr('Si no cambia, quita el bloqueo de giro.'), tr('Jugar así')],
    'pausa-tumbar': () => [tr('En pausa: gira el móvil'), tr('La canción te espera donde la dejaste.'), tr('Tumbar el juego')],
    'pausa-girar': () => [tr('En pausa: gira el móvil'), tr('La canción te espera donde la dejaste.'), ''],
  };
  const ESPERA = 1500;   // lo que se le da al móvil para girar después de decir que sí
  const TOPE = 2000;     // lo más que dura la cortina, conteste el móvil o no (tarea 1073)
  let asi = false, negado = false, cual = null, conPartida = false;

  function pinta() {
    const dePie = HORIZONTAL.deCanto(), jugando = conPartida = enPartida();
    if (!dePie) asi = negado = false;   // si ha girado de verdad, la próxima vez se vuelve a pedir
    cual = FT.queEntrada({ dePie, tactil: matchMedia('(pointer: coarse)').matches, asi, enPartida: jugando, fija: HORIZONTAL.puedeFijar() && !negado });
    caja.hidden = !cual;
    if (!cual) return;
    if (jugando) para();
    const [titulo, texto, boton] = TEXTOS[cual]();
    $('-titulo').textContent = titulo; $('-texto').textContent = texto; $('-ir').textContent = boton;
    $('-ir').hidden = !boton; $('-ir').classList.toggle('ft-verde', cual.endsWith('tumbar')); $('-salir').hidden = !jugando;
  }
  const tumbada = () => new Promise(sigue => {
    const fin = () => { removeEventListener('resize', mira); clearTimeout(tope); sigue(!HORIZONTAL.deCanto()); };
    const mira = () => { if (!HORIZONTAL.deCanto()) fin(); };
    const tope = setTimeout(fin, ESPERA);
    addEventListener('resize', mira); mira();
  });
  async function tumba() {
    cortina.hidden = false; cortina.classList.remove('ft-abre');
    // hay móviles que no contestan nunca a la pantalla completa o al giro: pasado el tope se sigue igual
    let tope;
    await Promise.race([HORIZONTAL.fijar().then(tumbada), new Promise(sigue => { tope = setTimeout(sigue, TOPE); })]);
    clearTimeout(tope);
    negado = HORIZONTAL.deCanto();   // si no ha girado, se pide a mano
    pinta();
    cortina.classList.add('ft-abre');
    setTimeout(() => { cortina.hidden = true; }, 450);
  }
  $('-ir').onclick = () => { if (cual.endsWith('tumbar')) return tumba(); asi = true; pinta(); };
  $('-salir').onclick = () => { alTitulo(); pinta(); };
  addEventListener('resize', pinta);
  pinta();
  return {
    get abierta() { return !caja.hidden; },
    // en cada imagen: si la partida empieza o acaba debajo (la música tardaba en cargar, el atrás del móvil), se repinta
    vigila() { if (cual && enPartida() !== conPartida) pinta(); },
  };
};
