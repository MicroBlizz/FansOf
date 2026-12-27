// Fans of Pop · LOS LOGROS, reglas (dominio puro; tarea #1013, ADR 474 y siguientes). 20 logros con medalla de bronce, plata y oro.
// Sin SAVE, DOM, reloj ni azar. El estado es { max: { id: valor }, cob: { id: n }, vis: { id: n } }: lo más alto que se ha visto (una medalla
// no se pierde aunque el valor baje), las medallas ya cobradas y las ya enseñadas en el aviso (las dos como bits: bronce 1, plata 2, oro 4).
'use strict';
const PP_LOGROS_R = (() => {
  const f = Object.freeze;
  const PREMIOS = f([50, 150, 300]);   // monedas de la medalla de bronce, plata y oro (Pepins, 27-12-2026: sin perlas)
  const L = (id, cat, nombre, texto, metas, img) => f({ id, cat, nombre, texto, metas: f(metas), img });
  const CATEGORIAS = f([f({ id: 'camino', nombre: 'Camino' }), f({ id: 'amigos', nombre: 'Amigos' }), f({ id: 'pops', nombre: 'Pops' }), f({ id: 'retos', nombre: 'Retos' })]);
  const LISTA = f([
    L('nivel', 'camino', 'Trotamundos', 'Llega al nivel {n}', [50, 200, 500], 'f-mariposa-y'),
    L('estrellas', 'camino', 'Lluvia de estrellas', 'Consigue {n} estrellas', [100, 500, 1500], 'f-cupcake'),
    L('jefes', 'camino', 'Terror de jefes', 'Gana a {n} jefes', [3, 15, 40], 'f-helado'),
    L('dificil', 'camino', 'Sin miedo', 'Gana {n} niveles en difícil', [10, 50, 200], 'f-seta'),
    L('pesadilla', 'camino', 'Dulces sueños', 'Gana {n} niveles en pesadilla', [5, 25, 100], 'f-planeta'),
    L('amigos', 'amigos', 'Coleccionista', 'Ten {n} compañeros', [10, 30, 60], 'f-tortuga'),
    L('mejoras', 'amigos', 'Todo un equipo', 'Sube {n} estrellas a tus compañeros', [5, 25, 60], 'f-unicornio'),
    L('paginas', 'amigos', 'Álbum de fotos', 'Completa {n} páginas del álbum', [2, 4, 6], 'f-farolillo'),
    L('casita', 'amigos', 'Hogar dulce hogar', 'Pon {n} muebles en la casita', [2, 4, 6], 'f-cupcake'),
    L('gorros', 'amigos', 'Con estilo', 'Pon gorro a {n} compañeros', [2, 5, 8], 'f-algodon'),
    L('combo', 'pops', 'Combo estrella', 'Haz un COMBO x{n}', [5, 8, 10], 'f-estrellamar'),
    L('combos', 'pops', 'Sin parar', 'Haz {n} combos', [100, 300, 1000], 'f-algodon'),
    L('combopes', 'pops', 'Combo de miedo', 'Haz un COMBO x{n} en pesadilla', [3, 5, 8], 'f-planeta'),
    L('pops', 'pops', 'Arcoíris de pops', 'Ten {n} pops distintos', [3, 12, 30], 'f-gema'),
    L('brillo', 'pops', 'Todo brilla', 'Haz brillar {n} pops', [3, 10, 20], 'f-gema'),
    L('sellos', 'retos', 'Alma viajera', 'Consigue {n} sellos del pasaporte', [3, 10, 30], 'f-tucan'),
    L('duelos', 'retos', 'Corona del duelo', 'Gana {n} duelos', [5, 25, 100], 'f-estrellamar'),
    L('dias', 'retos', 'Cada día un pop', 'Juega {n} días seguidos', [3, 14, 60], 'f-mariposa-y'),
    L('memoria', 'retos', 'Buena memoria', 'Llega a la ronda {n} en Memoria', [5, 10, 20], 'f-seta'),
    L('victorias', 'retos', 'No me rindo', 'Gana {n} partidas', [50, 300, 1000], 'f-unicornio'),
  ]);
  const num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const BITS = m => (1 << m) - 1;   // las m primeras medallas, como bits
  const cuantas = bits => [1, 2, 4].filter(b => bits & b).length;
  const ganadasDe = (l, v) => l.metas.filter(m => v >= m).length;
  const mapa = o => (o && typeof o === 'object' ? o : {});
  function normaliza(e) {
    const g = mapa(e), limpia = (o, tope) => Object.fromEntries(LISTA.map(l => [l.id, Math.min(tope, num(mapa(o)[l.id]))]).filter(x => x[1]));
    return { max: limpia(g.max, 1e9), cob: limpia(g.cob, 7), vis: limpia(g.vis, 7) };
  }
  // apunta los valores de ahora: cada uno se queda con el más alto
  function sube(estado, valores) {
    const e = normaliza(estado);
    for (const l of LISTA) { const v = Math.max(e.max[l.id] || 0, num(valores[l.id])); if (v) e.max[l.id] = v; }
    return e;
  }
  // lo que enseña la pantalla
  function fila(l, e) {
    const v = e.max[l.id] || 0, ganadas = ganadasDe(l, v), cob = e.cob[l.id] || 0, pendientes = [0, 1, 2].filter(i => i < ganadas && !(cob & (1 << i)));
    const meta = l.metas[Math.min(ganadas, 2)];
    // la meta que se enseña es la de la medalla que toca; con medallas por cobrar, la última ganada
    const objetivo = pendientes.length ? l.metas[ganadas - 1] : meta;
    return { ...l, v: Math.min(v, objetivo), meta: objetivo, ganadas, cobradas: cuantas(cob), listo: pendientes.length > 0, monedas: pendientes.reduce((s, i) => s + PREMIOS[i], 0), premio: PREMIOS[Math.min(ganadas, 2)], hecho: ganadas === 3 && !pendientes.length };
  }
  const lista = estado => { const e = normaliza(estado); return LISTA.map(l => fila(l, e)); };
  // cobra todas las medallas pendientes de un logro
  function cobra(estado, id) {
    const e = normaliza(estado), l = LISTA.find(x => x.id === id);
    if (!l) return { ok: false, error: 'no_existe' };
    const r = fila(l, e);
    if (!r.listo) return { ok: false, error: 'nada_que_cobrar' };
    e.cob[id] = (e.cob[id] || 0) | BITS(r.ganadas);
    return { ok: true, estado: e, monedas: r.monedas };
  }
  // marca como ya cobradas las medallas que se pagaron antes en otro sitio (los logros de combo del Pase)
  function yaCobradas(estado, id, medallas) {
    const e = normaliza(estado);
    e.cob[id] = (e.cob[id] || 0) | BITS(medallas);
    return e;
  }
  // las medallas ganadas que aún no se han enseñado, de la mejor a la peor
  function nuevas(estado) {
    const e = normaliza(estado);
    return LISTA.flatMap(l => [0, 1, 2].filter(i => i < ganadasDe(l, e.max[l.id] || 0) && !((e.vis[l.id] || 0) & (1 << i))).map(i => ({ id: l.id, medalla: i, nombre: l.nombre, img: l.img, monedas: PREMIOS[i] }))).sort((a, b) => b.medalla - a.medalla);
  }
  function vistas(estado) {
    const e = normaliza(estado);
    for (const l of LISTA) { const n = ganadasDe(l, e.max[l.id] || 0); if (n) e.vis[l.id] = BITS(n); }
    return e;
  }
  const medallas = estado => lista(estado).reduce((s, r) => s + r.ganadas, 0);
  const TOTAL = LISTA.length * 3;
  // los premios de perfil: el título de cada logro con oro que lo tiene y el marco de las 60 medallas
  function perfil(estado) {
    const out = {};
    for (const r of lista(estado)) if (r.ganadas === 3) out['medalla-' + r.id] = true;
    if (medallas(estado) === TOTAL) out['medalla-todas'] = true;
    return out;
  }
  return f({ PREMIOS, CATEGORIAS, LISTA, TOTAL, normaliza, sube, lista, cobra, yaCobradas, nuevas, vistas, medallas, perfil });
})();
