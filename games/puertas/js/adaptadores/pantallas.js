// Puertas Giratorias · adaptador · PANTALLAS: la portada (cómo se juega con dibujos, no con texto: la gente no lee), el marcador de
// la partida (puntos, combo, prestigio, la norma de la institución y el tiempo que le queda), el cartel de cada institución nueva y la
// portada del periódico del final (El Boletín del Portero) con jugar otra, compartir la mejor patada y el enlace a fansof.games.
'use strict';
PG.creaPantallas = ({ raiz, web }) => {
  const $ = s => raiz.querySelector(s);
  const hud = $('#pg-hud'), menu = $('#pg-menu'), cartel = $('#pg-cartel');
  const crea = (etiqueta, props = {}, ...hijos) => { const n = Object.assign(document.createElement(etiqueta), props); n.append(...hijos); return n; };
  const boton = (texto, clase, accion) => {
    const b = crea('button', { type: 'button', className: 'pg-boton ' + clase, textContent: texto });
    b.addEventListener('click', () => { PG.sonido.toca('boton'); accion(); });
    return b;
  };
  const enlaceWeb = () => crea('a', { className: 'pg-boton pg-rojo', href: web, target: '_blank', rel: 'noopener', textContent: tr('MÁS JUEGOS EN FANSOF.GAMES') });
  // un ejemplo dibujado: el papel verde pasa, el jeta se lleva la patada
  const ejemplo = (clase, icono, texto) => crea('div', { className: 'pg-ejemplo ' + clase }, crea('i', { className: icono }), crea('b', { textContent: texto }));

  function inicio(record, empieza) {
    hud.hidden = true; cartel.hidden = true; menu.hidden = false;
    menu.replaceChildren(
      crea('h1', { className: 'pg-titulo' }, crea('span', { textContent: tr('PUERTAS') }), crea('span', { textContent: tr('GIRATORIAS') })),
      crea('p', { className: 'pg-sub', textContent: tr('El Gran Relevo') }),
      crea('div', { className: 'pg-ejemplos' },
        ejemplo('pg-verde', 'pg-papel', tr('ABRIR')),
        ejemplo('pg-rojo', 'pg-bota', tr('PATADA')),
        ejemplo('pg-amarillo', 'pg-barra', tr('BLOQUEAR'))),
      record ? crea('p', { className: 'pg-record', textContent: tr('Récord: {n}', { n: record }) }) : '',
      boton(tr('JUGAR'), 'pg-verde pg-grande', empieza),
      enlaceWeb());
  }

  const fija = (sel, texto) => { const n = $(sel); if (n.textContent !== texto) n.textContent = texto; };
  function empiezaHud(partida) { menu.hidden = true; hud.hidden = false; norma(partida); }
  function norma(partida) { fija('#pg-norma', tr(partida.fase.norma)); }
  function pintaHud(partida, R, pista) {
    const s = partida.estado;
    fija('#pg-puntos', String(s.puntos)); fija('#pg-multiplo', 'x' + partida.multiplo);
    $('#pg-prestigio-barra').style.width = (s.prestigio / R.prestigio.maximo * 100).toFixed(1) + '%';
    $('#pg-prestigio').classList.toggle('pg-peligro', s.prestigio < 30);
    $('#pg-tiempo-barra').style.width = ((1 - s.tiempoFase / R.duracionFase) * 100).toFixed(1) + '%';
    for (const b of hud.querySelectorAll('[data-accion]')) b.classList.toggle('pg-pista', b.dataset.accion === pista);
  }
  function anunciaFase(partida, idx) {
    const inst = partida.fase;
    norma(partida);
    cartel.replaceChildren(
      crea('span', { className: 'pg-cartel-num', textContent: tr('INSTITUCIÓN {n} DE {total}', { n: idx + 1, total: PG.INSTITUCIONES.length }) }),
      crea('b', { textContent: tr(inst.nombre) }),
      crea('em', { textContent: tr(inst.lema) }),
      crea('p', {}, crea('i', { className: 'pg-papel' }), crea('span', { textContent: tr(inst.norma) })));
    cartel.hidden = false;
    clearTimeout(anunciaFase.t); anunciaFase.t = setTimeout(() => { cartel.hidden = true; }, 2600);
  }

  // una barrita por color de traje, tan alta como las patadas que se ha llevado
  function barrasColores(colores) {
    const max = Math.max(1, ...colores);
    return crea('div', { className: 'pg-barras' }, ...colores.map((n, i) => {
      const b = crea('i', { title: tr(PG.NOMBRES_TRAJE[i]) + ': ' + n });
      b.style.height = (8 + 52 * n / max) + 'px'; b.style.background = PG.TRAJES[i];
      return b;
    }));
  }

  // resumen: { puntos, motivo, record, nuevoRecord, stats, mejorPatada, foto }
  function fin(resumen, acciones) {
    hud.hidden = true; cartel.hidden = true; menu.hidden = false;
    const rango = PG.rangoDe(resumen.puntos).nombre, st = resumen.stats;
    const foto = resumen.foto ? Object.assign(resumen.foto, { className: 'pg-foto' }) : '';
    menu.replaceChildren(
      crea('div', { className: 'pg-periodico' },
        crea('p', { className: 'pg-cabecera', textContent: tr('EL BOLETÍN DEL PORTERO') }),
        crea('h2', { textContent: tr(PG.TITULARES[resumen.motivo]) }),
        foto,
        crea('p', { className: 'pg-rango', textContent: tr(rango) }),
        crea('p', { className: 'pg-puntos', textContent: tr('{n} puntos', { n: resumen.puntos }) + (resumen.nuevoRecord ? ' · ' + tr('¡RÉCORD!') : '') }),
        crea('p', { className: 'pg-stats', textContent: tr('Patadas: {p} · Por los aires: {d} · Rebotes: {r} · Colados: {c}', { p: st.patadas, d: st.patadas + st.derribados, r: st.rebotan, c: st.colados }) }),
        barrasColores(st.colores),
        crea('p', { className: 'pg-colores', textContent: PG.fraseColores(st.colores) })),
      boton(tr('JUGAR OTRA'), 'pg-verde pg-grande', acciones.otra),
      resumen.mejorPatada ? boton(tr('COMPARTIR MI MEJOR PATADA'), 'pg-amarillo', acciones.compartir) : '',
      enlaceWeb());
  }

  return { inicio, empiezaHud, pintaHud, anunciaFase, fin };
};
