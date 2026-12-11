// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA (dominio puro; tarea 823, opción B «barra con un regalo cada 10 páginas» de Pepins, 11-12-2026):
// qué tramos tiene la barra, cuáles están listos para recoger y qué se da al recogerlos. Sin SAVE, reloj, azar ni DOM.
// · tramos(total, cfg): un tramo cada cfg.cada páginas (sus premios van por turnos de cfg.premios) y el cofre al completar la agenda (`k` 'fin').
// · cuenta(vista): las páginas que cuentan, las destapadas menos las saltadas sin abrir (tarea 813): una saltada cuenta al abrirla.
// · barra(total, cuenta, recogidos, cfg): los tramos con `hecho` y `listo`, y la lista de los listos. · ventana(barra, max): los que se ven.
// · recoge(recogidos, ks) · suma(premios).
// `recogidos` es lo guardado ({ '10': true, fin: true }); el cofre se da una sola vez aunque luego se abran capítulos nuevos.
'use strict';
const PP_AGENDA_REGALOS_R = (() => {
  const f = Object.freeze;
  const FIN = 'fin';
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  function tramos(total, cfg) {
    if (!(total > 0) || !(cfg.cada > 0) || !cfg.premios.length) return f([]);
    const lista = [];
    for (let n = cfg.cada; n < total; n += cfg.cada) lista.push(f({ k: String(n), n, premio: cfg.premios[lista.length % cfg.premios.length], cofre: false }));
    lista.push(f({ k: FIN, n: total, premio: cfg.cofre, cofre: true }));
    return f(lista);
  }
  const cuenta = vista => vista.paginas.filter(p => p.sabida && !p.nueva).length;
  function barra(total, n, recogidos, cfg) {
    const r = marcas(recogidos);
    const lista = tramos(total, cfg).map(t => f({ ...t, hecho: !!r[t.k], listo: !r[t.k] && n >= t.n }));
    return f({ total, cuenta: n, tramos: f(lista), listos: f(lista.filter(t => t.listo)) });
  }
  // lo que cabe en la barra del móvil: `max` tramos desde el último recogido (el primero sin recoger, si no hay ninguno) más el cofre, repartidos
  // a lo ancho (`pos`, de 0 a 100) y cuánto se llena (`lleno`, de 0 a 100) según las páginas entre un tramo y el siguiente
  function ventana(B, max = 5) {
    const normales = B.tramos.filter(t => !t.cofre), cofre = B.tramos.filter(t => t.cofre);
    const primero = normales.findIndex(t => !t.hecho), desde = Math.max(0, Math.min((primero < 0 ? normales.length : primero) - 1, normales.length - max));
    const lista = [...normales.slice(desde, desde + max), ...cofre];
    if (!lista.length) return f({ tramos: f([]), lleno: 0 });
    const pos = i => (lista.length > 1 ? 10 + (90 * i) / (lista.length - 1) : 100);
    const tramos = lista.map((t, i) => f({ ...t, pos: pos(i) }));
    const antes = desde > 0 ? normales[desde - 1].n : 0;
    let lleno = B.cuenta >= lista[0].n ? 100 : (pos(0) * Math.max(0, B.cuenta - antes)) / (lista[0].n - antes);
    for (let i = 0; i < lista.length - 1; i++) {
      if (B.cuenta >= lista[i].n && B.cuenta < lista[i + 1].n) lleno = pos(i) + ((pos(i + 1) - pos(i)) * (B.cuenta - lista[i].n)) / (lista[i + 1].n - lista[i].n);
    }
    return f({ tramos: f(tramos), lleno: Math.max(0, Math.min(100, lleno)) });
  }
  const recoge = (recogidos, ks) => f({ ...marcas(recogidos), ...Object.fromEntries(ks.map(k => [k, true])) });
  // varios premios en uno ({ monedas, perlas, infinitas, ayudas }), para entregarlos de golpe
  function suma(premios) {
    const t = { monedas: 0, perlas: 0, infinitas: 0, ayudas: {} };
    for (const p of premios) {
      for (const k of ['monedas', 'perlas', 'infinitas']) t[k] += p[k] || 0;
      for (const a in p.ayudas || {}) t.ayudas[a] = (t.ayudas[a] || 0) + p.ayudas[a];
    }
    return f({ ...t, ayudas: f(t.ayudas) });
  }
  return f({ FIN, tramos, cuenta, barra, ventana, recoge, suma, normaliza: marcas });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_REGALOS_R;
