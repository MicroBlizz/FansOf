// Fans of Pop · EL CONSEJO DE LOLA AL PERDER (adaptador; tarea 547 del tablero, ADR 287): en la ventana de «¡Casi!» / «¡Sin toques!», desde la
// primera derrota, Lola dice qué compañero te ayudaría con ese nivel (Arkioner, 4-12-2026: «información de calidad y rápido»). Si lo tienes,
// el botón PONÉRMELO lo mete en tu equipo de Niveles (en lugar del que menos ayuda ahí); si no, dice dónde se consigue; si ya lo llevas y
// puedes pagarla, que le subas una estrella. La regla (a quién y por qué) es PP_CONSEJO (js/comun/coleccion/consejo-reglas.js); aquí, el flag,
// los textos y los botones. Sale aunque los consejos de Lola estén apagados: no es el tutorial. Sin flag (Arkioner, 4-12-2026). Lo llama ppVentanaSinToques (js/comun/pantallas/pantallas.js) con PP_CONSEJO_VISTA.pon(t).
'use strict';
const PP_CONSEJO_VISTA = (() => {
  // lo que hace cada compañero contra lo que hay en el nivel (`motivo` de PP_CONSEJO: 1 a 13, el tipo de burbuja que prefiere; o tubo y agujero; o su forma de ayudar)
  const HACE = Object.freeze({
    1: 'Rompe el hielo.', 2: 'Abre las conchas.', 3: 'Apaga los cohetes.', 4: 'Hace pop en las burbujeantes.', 13: 'Hace pop en los planetas.', 16: 'Hace pop en la burbuja gigante.', agujero: 'Usa los agujeros gemelos.',
    5: 'Hace pop en los pétalos.', 6: 'Hace pop en las aspas.', 8: 'Hace pop en las aspas grandes.', 9: 'Hace pop en las aspas largas.',
    10: 'Hace pop en los camaleones.', 11: 'Hace pop en los camaleones.', 12: 'Hace pop en las monedas.', tubo: 'Usa las tuberías del túnel.',
    lluvia: 'Hace pop en burbujas por ti.', toques: 'Te da toques de más.', rescate: 'Te salva si te quedas sin toques.',
  });
  const nombre = id => tr(ppSlimeDe(id).nombre);
  // ¿puede subirle ya una estrella? (repetidos de sobra y monedas para pagarla)
  function pasa(e, id) {
    const s = PP_COMP_VISTA.siguienteEstrella(e, id);
    return s.puede && SAVE.monedas >= s.monedas;
  }
  // el consejo para el nivel que se acaba de perder (solo en los de Niveles: en pesadilla y en duelos los compañeros ayudan de otra forma)
  function consejo(T) {
    if (!T || !T.d || ppModoDeNivel(T.d) !== 'N') return null;
    const e = ppCole();
    return PP_CONSEJO.elige({
      e, obst: PP_CONSEJO.obstaculos(T.esp, T.mask),
      fxDe: id => (e.tiene[id] ? ppFxDe(id) : ppSlimeDe(id).fx || {}),
      pasa: id => pasa(e, id),
    });
  }
  // dónde se consigue uno que te falta: un rescate dice su mundo y su nivel; los demás, la frase del álbum (js/comun/coleccion/pantalla-album.js)
  function donde(id) {
    const et = PP_COMP_VISTA.etiqueta(id);
    if (PP_COMP.INFO[id].via.t === 'rescate' && et && et.datos) return tr('Se rescata en {m}, nivel {n}.', { m: tr(PP_MUNDOS[et.datos.m].nombre), n: et.datos.n });
    return tr('Cómo se consigue:') + ' ' + ppAlbVia(id);
  }
  function frase(c) {
    const n = nombre(c.id), hace = tr(HACE[c.motivo] || '');
    if (c.tipo === 'poner') return (c.fuera ? tr('¡Lleva a {n} en lugar de {f}!', { n, f: nombre(c.fuera) }) : tr('¡Lleva a {n}!', { n })) + ' ' + hace;
    if (c.tipo === 'conseguir') return tr('{n} te ayudaría.', { n }) + ' ' + hace;
    return tr('Sube de estrella a {n}: ayudará más.', { n });
  }
  const globo = (caja, texto) => { caja.querySelector('.pp-consejo-globo').innerHTML = `<p>${ppEsc(texto)}</p>`; };
  // PONÉRMELO: lo mete en el equipo de Niveles (quitando antes al que sale); el siguiente ¡OTRA VEZ! ya juega con él
  function ponerlo(c, caja, boton) {
    let r = c.fuera ? PP_COLE.quita(ppCole(), 'N', c.fuera) : { ok: true, estado: ppCole() };
    if (r.ok) r = PP_COLE.pon(r.estado, 'N', c.id);
    boton.remove();
    if (!r.ok) { globo(caja, ppAlbError(r.error)); return; }
    ppColeGuarda(r.estado); play('ppPremio'); ppVibra([20, 30, 20]);
    globo(caja, tr('¡Listo! {n} ya está en tu equipo.', { n: nombre(c.id) }));
  }
  // IR, para uno que te falta (Arkioner, 4-12-2026: «es su siguiente pantalla»): un rescate de un mundo ya abierto lleva a ese mundo del
  // camino; los demás (y un rescate de un mundo que aún no tienes), a su ficha del álbum, con cómo se consigue y su botón de compra si es de la tienda
  function ir(id) {
    const et = PP_COMP_VISTA.etiqueta(id), m = et && et.datos ? et.datos.m : -1;
    if (PP_COMP.INFO[id].via.t === 'rescate' && m >= 0 && PP_P && ppMundoAlcanzado(m)) { ppMapaVer(m, 0); ppAlCamino(); return; }
    ppVentanaCompanero(id);
  }
  // el botón: PONÉRMELO, IR (uno que te falta) o VER (su ficha, para subirle la estrella)
  function boton(c, caja) {
    if (c.tipo === 'poner') { const b = ppBoton(tr('PONÉRMELO'), 'pp-btn pp-consejo-btn', () => ponerlo(c, caja, b)); return b; }
    if (c.tipo === 'conseguir') return ppBoton(tr('IR'), 'pp-btn2 pp-consejo-btn', () => ir(c.id));
    return ppBoton(tr('VER'), 'pp-btn2 pp-consejo-btn', () => ppVentanaCompanero(c.id));
  }
  // lo pone dentro del panel de la ventana de derrota `t`
  function pon(t) {
    const c = consejo(PP_P && PP_P.T), panel = t && t.querySelector('.pp-vic-panel');
    if (!c || !panel || !ppPrimerosVe('equipo')) return;   // con el equipo cerrado no hay a quién llevar
    const caja = document.createElement('div');
    caja.className = 'pp-consejo';
    const sitio = c.tipo === 'conseguir' ? `<p class="pp-consejo-donde">${ppEsc(donde(c.id))}</p>` : '';
    caja.innerHTML = `<div class="pp-consejo-cara">${ppViaDibujoHtml('lola', 48)}</div>`
      + `<div class="pp-consejo-globo"><p>${ppEsc(frase(c))}</p>${sitio}</div>`
      + `<div class="pp-consejo-cara">${ppViaDibujoHtml(c.id, 48)}</div>`;
    caja.appendChild(boton(c, caja));
    panel.appendChild(caja);
    ppVicEncaja(t);
  }
  return Object.freeze({ pon });
})();
