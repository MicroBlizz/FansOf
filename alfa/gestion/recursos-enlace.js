// Fans Of · /gestion, pestaña RECURSOS: el ENLACE DIRECTO (tarea #338, ADR 211; dominio, sin página ni red). La dirección lleva la rama (&rrama=, ADR 438), el juego (&rjuego=) y una
// &ver= por cada salida abierta para comparar; un enlace así elige esa rama y ese juego y, ya leída la rama, abre esas salidas con su ficha. Un enlace de antes, con juego o
// salidas pero sin rama, abre la rama antigua (RECURSOS_RAMAS.ANTIGUA): los ya compartidos siguen funcionando. Lo usa recursos.js con
// lo que lee GESTION_ENLACE (enlace.js) de `location.search`. Guía: docs/guia/herramientas/galeria.md
'use strict';
const RECURSOS_ENLACE = (() => {
  const R = typeof RECURSOS_RAMAS !== 'undefined' ? RECURSOS_RAMAS : require('./recursos-ramas.js');
  const TOPE = 12;                          // salidas que abre un enlace como mucho
  const JUEGO = /^[a-z0-9]{1,40}$/;         // como los juegos de la lista (RECURSOS_DATOS.juegos)
  const NOMBRE_RAMA = /^[a-z0-9-]{1,60}$/;   // como los nombres de RECURSOS_RAMAS
  const SALIDA = /^salida\/[^\0]{1,300}$/;  // solo rutas de salida/: lo demás no está en la lista
  // Solo las ramas con trabajo se piden por enlace (no la de estado ni las papeleras)
  const rama = r => { const l = NOMBRE_RAMA.test(r) && R.leer(r); return l && ['tarea', 'sueltos', 'antigua'].includes(l.tipo) ? r : ''; };
  // Lo que pide el enlace ({ rama, juego, ver }), o null si no es de Recursos. p: lo que da GESTION_ENLACE.lee. Lo raro se queda fuera; sin repetir. Sin rama pero con
  // juego o salidas (un enlace de antes), la rama antigua; un enlace sin nada no elige rama
  function pedido(p) {
    if (!p || p.seccion !== 'recursos' || p.juego) return null;
    const juego = p.valores('rjuego').find(j => JUEGO.test(j)) || '';
    const ver = [...new Set(p.valores('ver').filter(s => SALIDA.test(s)))].slice(0, TOPE);
    const elegida = p.valores('rrama').map(rama).find(Boolean) || (juego || ver.length ? R.ANTIGUA : '');
    return Object.freeze({ rama: elegida, juego, ver: Object.freeze(ver) });
  }
  // Lo abierto después de aplicar el pedido: las salidas que pide que siguen en la rama, cada una con la primera ficha que la tiene, detrás de lo que ya
  // estaba abierto y sin repetir. Si el pedido es de otro juego (el suyo ya no está), no abre nada. salidasDe(f): las salidas de una ficha
  function abre(pide, juego, fichas, abiertos, salidasDe) {
    if (!pide || (pide.juego && pide.juego !== juego)) return abiertos;
    const nuevos = [...abiertos];
    for (const salida of pide.ver) {
      const ficha = fichas.find(f => salidasDe(f).includes(salida));
      if (ficha && !nuevos.some(a => a.salida === salida)) nuevos.push({ salida, ficha });
    }
    return nuevos;
  }
  // Lo que va en la dirección ([clave, valor]): lo pedido mientras no se ha abierto, y después la rama, el juego y lo abierto. Sin rama elegida no va rrama
  function parametros(pide, juego, abiertos, ramaElegida = '') {
    const r = pide ? pide.rama || ramaElegida : ramaElegida, delRama = r ? [['rrama', r]] : [];
    if (pide) return [...delRama, ['rjuego', pide.juego || juego], ...pide.ver.map(s => ['ver', s])];
    return [...delRama, ['rjuego', juego], ...abiertos.map(a => ['ver', a.salida])];
  }
  return Object.freeze({ TOPE, pedido, abre, parametros });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_ENLACE;   // en node (tests/gestion/recursos-enlace.test.mjs) solo se carga
