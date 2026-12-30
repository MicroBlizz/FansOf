// Fans Of Tapas · adaptador · PANTALLAS: lo que va en HTML encima del juego: la portada (jugar, cómo se juega y el ajuste del sonido), la
// pantalla de las cuatro dificultades, la
// cuenta de papel con los puntos y el combo, el botón de saltar la práctica, la cuenta final del bar y el aviso de fallo.
'use strict';
FT.creaPantallas = (raiz, objetos, logos) => {
  const $ = id => raiz.querySelector('#ft-' + id), numero = n => n.toLocaleString(IDIOMA.actual === 'es' ? 'es-ES' : 'en-US');
  const crea = (etiqueta, texto) => Object.assign(document.createElement(etiqueta), { textContent: texto });
  const linea = ([nombre, valor]) => { const d = document.createElement('div'); d.append(crea('span', nombre), crea('b', valor)); return d; };
  // pone el botón en espera mientras se carga la música, y su pantalla quieta: que no se empiecen dos cosas a la vez
  async function conEspera(boton, accion) {
    const letrero = boton.querySelector('b') || boton, texto = letrero.textContent, panel = boton.closest('.ft-panel');
    $('aviso').hidden = true; panel.inert = true; boton.disabled = true; letrero.textContent = tr('Afilando...');
    try { await accion(); } catch (e) { console.error(e); aviso(tr('No se ha podido cargar la música. Recarga la página.')); }
    panel.inert = false; boton.disabled = false; letrero.textContent = texto;
  }
  const dibujo = (src, clase = '') => Object.assign(document.createElement('img'), { src, alt: '', className: clase });
  const jamones = n => [0, 1, 2].map(i => dibujo(objetos.jamon, i < n ? '' : 'ft-falta'));
  // c: { id, nombre, jamones, abierto, pide } ; `pide`, el nombre del nivel que la abre
  function carta(c, alElegir) {
    const b = document.createElement('button'), premio = crea('span', '');
    b.type = 'button'; b.className = `ft-carta ft-${c.id}`; b.disabled = !c.abierto;
    premio.className = 'ft-jamones'; premio.append(...jamones(c.jamones));
    premio.setAttribute('role', 'img'); premio.setAttribute('aria-label', tr('{n} de 3 jamones', { n: c.jamones }));
    b.append(crea('b', tr(c.nombre)), dibujo(objetos[c.abierto ? c.id : 'candado'], 'ft-dibujo'), ...(c.abierto ? [premio] : [crea('i', tr('Gana 2 jamones en {nivel}', { nivel: tr(c.pide) }))]));
    b.onclick = () => conEspera(b, () => alElegir(c.id));
    return b;
  }
  function aviso(texto) { $('aviso').textContent = texto; $('aviso').hidden = false; }
  return {
    aviso,
    engancha({ jugar, como, otra, cambiar, repetir, verResenas, volver, otroCuchillo, saltar, seguir, retrasa }) {
      $('jugar').onclick = () => conEspera($('jugar'), jugar);
      $('como').onclick = () => conEspera($('como'), como);
      $('otra').onclick = () => conEspera($('otra'), otra);
      $('cambiar').onclick = cambiar;
      $('repetir').onclick = () => conEspera($('repetir'), repetir);
      $('atras').onclick = volver;
      $('ver').onclick = $('ver2').onclick = $('ver3').onclick = verResenas;
      $('cuchillo').onclick = otroCuchillo;
      $('saltar').onclick = saltar;
      // el primer toque despierta el sonido; si no lo consigue, el siguiente recarga
      let aviso2 = 0;
      $('sigue').addEventListener('cambia', () => clearTimeout(aviso2));
      $('sigue').onclick = async () => {
        if ($('sigue').dataset.intentos++ > 0) return location.reload();
        try { await seguir(); } catch (e) { console.warn('Tapas: el sonido no despierta', e); }
        aviso2 = setTimeout(() => { $('sigue-texto').textContent = tr('No arranca el sonido. Toca para recargar.'); }, 1200);
      };
      $('menos').onclick = () => { $('retraso').textContent = retrasa(-1); };
      $('mas').onclick = () => { $('retraso').textContent = retrasa(1); };
      $('retraso').textContent = retrasa(0);
    },
    juega({ practica }) { for (const p of ['menu', 'niveles', 'fin', 'resenas', 'opciones']) $(p).hidden = true; $('saltar').hidden = !practica; $('marca').hidden = practica; },
    pintaPuntos(puntos, combo, multiplo, ritmo) {   // ritmo: el % a compás, o null si no se enseña
      $('ritmo').hidden = ritmo === null;
      if (ritmo !== null) $('ritmo').textContent = tr('Ritmo {n} %', { n: ritmo });
      $('puntos').textContent = numero(puntos);
      $('combo').textContent = combo > 1 ? tr('Combo {n}', { n: combo }) + ' · x' + multiplo : 'x' + multiplo;
    },
    portada() { for (const p of ['niveles', 'fin', 'marca', 'saltar']) $(p).hidden = true; $('menu').hidden = false; },
    niveles(cartas, alElegir) {
      $('cartas').replaceChildren(...cartas.map(c => carta(c, alElegir)));
      $('menu').hidden = $('fin').hidden = $('marca').hidden = true; $('niveles').hidden = false;
    },
    // el cuchillo puesto, y cuántos más hay ganados para cambiar
    cuchillo(nombre, cuantos) { $('cuchillo').textContent = tr(nombre) + (cuantos > 1 ? ' ▸' : ''); $('cuchillo').disabled = cuantos < 2; },
    // el cartel de «el sonido se ha parado»
    sigue(si) {
      const b = $('sigue');
      if (b.hidden !== si) return;
      b.hidden = !si; b.dataset.intentos = 0; b.dispatchEvent(new Event('cambia')); $('sigue-texto').textContent = tr('Toca para seguir');
    },
    celebra() { $('caja').animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 350); },
    // la cabecera de la cuenta lleva el logo y el nombre de tu bar
    titulo(bar) {
      $('titulo').textContent = bar ? tr('{bar} · La cuenta', { bar: bar.nombre }) : tr('Bar El Boquerón · La cuenta');
      $('sello').hidden = !bar;
      if (bar) logos.listo.then(() => { $('sello').src = logos.de(bar.logo); });
    },
    // aPrueba: esta partida no va al ranking, y se dice
    cuenta(s, record, esNuevo, premio, cuchilloNuevo, bar, aPrueba = false) {
      this.titulo(bar);
      $('nuevo').hidden = !cuchilloNuevo;
      if (cuchilloNuevo) $('nuevo').textContent = tr('¡Cuchillo nuevo: {nombre}!', { nombre: tr(cuchilloNuevo.nombre) });
      $('premio').replaceChildren(...jamones(premio));
      $('apodo').textContent = tr(FT.apodoDe(s.puntos));
      $('total').textContent = numero(s.puntos);
      $('lineas').replaceChildren(...[[tr('Tapas cortadas'), s.tapas], [tr('Olés clavados'), s.oles], [tr('Mejor combo'), s.mejor], [tr('Fallos'), s.fallos], ...($('ritmo').hidden ? [] : [[tr('A ritmo'), FT.ritmoDe(s, AJUSTES.reglas) + ' %']]),
        [tr('Boquerón pillado'), s.pillado ? tr('¡Sí!') : tr('Hoy no')], [tr('Récord'), numero(record) + (esNuevo ? ' ' + tr('(nuevo)') : '')], ...(aPrueba ? [[tr('Ranking'), tr('A prueba, no cuenta')]] : [])].map(linea));
      $('fin').hidden = false; $('marca').hidden = true;
    },
  };
};
