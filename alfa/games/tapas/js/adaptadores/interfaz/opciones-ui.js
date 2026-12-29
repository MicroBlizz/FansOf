// Fans Of Tapas · adaptador · OPCIONES: volumen de la música y de los efectos, la vibración, dónde va la barra del ritmo, el retraso del
// sonido y repetir la práctica. Se guarda en este móvil.
'use strict';
FT.BARRAS = Object.freeze([['abajo', 'Abajo'], ['arriba', 'Arriba'], ['izquierda', 'Izquierda'], ['derecha', 'Derecha']]);
// estilos(): las barras del ritmo, con las que faltan por ganar; null si no toca elegirlas
FT.creaOpciones = (raiz, { almacen, sonido, estilos = () => null, campo = 'estilo' }) => {
  const $ = id => raiz.querySelector('#ft-' + id), PASO = 25;
  const crea = (etiqueta, texto, clase = '') => Object.assign(document.createElement(etiqueta), { textContent: texto, className: clase });
  const boton = (texto, alPulsar, clase) => { const b = crea('button', texto, clase); b.type = 'button'; b.onclick = alPulsar; return b; };
  const fila = (nombre, ...mandos) => { const d = crea('div', '', 'ft-ajuste'); d.append(crea('span', nombre), ...mandos); return d; };
  let volver = null;

  // la barra a un lado aparta de su sitio la cuenta y el botón de saltar
  function aplica() {
    const d = almacen.datos;
    for (const [id] of FT.BARRAS) raiz.classList.toggle('ft-barra-' + id, d.barra === id);
    sonido.ajusta(d);
  }
  function pon(cambios) { almacen.guarda(cambios); aplica(); pinta(); }
  function volumen(campo, nombre, menos, mas) {
    const v = almacen.datos[campo], mueve = n => pon({ [campo]: FT.cl(v + n, 0, 100) });
    const a = boton('−', () => mueve(-PASO)), b = boton('+', () => mueve(PASO));
    a.setAttribute('aria-label', menos); b.setAttribute('aria-label', mas);
    return fila(nombre, a, crea('b', v + ' %'), b);
  }
  function filaEstilos() {
    const lista = estilos(), puesto = almacen.datos[campo];
    if (!lista) return [];
    return [fila(tr('Estilo'), ...lista.map(e => {
      const b = boton(e.abierto ? tr(e.nombre) : tr(e.nombre) + ' · ' + tr('supera {nivel}', { nivel: tr(e.pide) }), () => pon({ [campo]: e.id }), e.abierto && puesto === e.id ? 'ft-puesto' : '');
      b.disabled = !e.abierto;
      return b;
    }))];
  }
  function pinta() {
    const d = almacen.datos;
    $('mandos').replaceChildren(
      volumen('musica', tr('Música'), tr('Menos música'), tr('Más música')),
      volumen('efectos', tr('Efectos'), tr('Menos efectos'), tr('Más efectos')),
      fila(tr('Vibración'), boton(d.vibra ? tr('Sí') : tr('No'), () => pon({ vibra: !d.vibra }), d.vibra ? 'ft-puesto' : '')),
      fila(tr('Barra del ritmo'), ...FT.BARRAS.map(([id, nombre]) => boton(tr(nombre), () => pon({ barra: id }), d.barra === id ? 'ft-puesto' : ''))),
      ...filaEstilos(),
    );
  }
  const abre = aVolver => { volver = aVolver; pinta(); $('opciones').hidden = false; };
  const cierra = () => { $('opciones').hidden = true; };
  // el ajuste de «te llega tarde» vive aquí cuando hay Opciones
  $('retraso-sitio').append(raiz.querySelector('.ft-ajuste.ft-retraso'));
  $('opciones-cerrar').onclick = () => { cierra(); if (volver) volver.hidden = false; };
  for (const [id, panel] of [['abre-opciones', 'menu'], ['abre-opciones2', 'niveles']]) {
    $(id).hidden = false;
    $(id).onclick = () => { $(panel).hidden = true; abre($(panel)); };
  }
  aplica();
  return { abre, cierra };
};
