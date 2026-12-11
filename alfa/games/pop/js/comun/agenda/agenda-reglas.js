// Fans of Pop · LA AGENDA DE LOLA (dominio puro; tarea 588): qué páginas están destapadas y cuáles son nuevas. Sin SAVE, reloj, azar ni DOM.
// El estado guardado es { saltadas, leidas }: `saltadas[k]` = Lola habría explicado k pero el jugador tenía los consejos apagados;
// `leidas[k]` = esa página nueva ya se abrió. Lo que Lola ya dijo (SAVE.tuto, los `vistos`) está sabido pero no es «nuevo».
// Los datos (capítulos y páginas) son de js/comun/agenda/agenda-datos.js. Todo lo devuelto va congelado.
'use strict';
const PP_AGENDA_R = (() => {
  const f = Object.freeze;
  const marcas = o => f(Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => v === true)));
  const estadoVacio = () => f({ saltadas: f({}), leidas: f({}) });
  // estado válido a partir de lo guardado (puede faltar, venir sin claves o con tipos raros)
  const normaliza = e => (e && typeof e === 'object' ? f({ saltadas: marcas(e.saltadas), leidas: marcas(e.leidas) }) : estadoVacio());
  const sabida = (pagina, vistos, estado) => {
    const v = vistos || {};
    return !!(v[pagina.k] || (pagina.tambien || []).some(x => v[x]) || (estado && estado.saltadas && estado.saltadas[pagina.k]));
  };
  const con = (estado, lista, k) => {
    const e = normaliza(estado);
    return e[lista][k] ? e : f({ ...e, [lista]: f({ ...e[lista], [k]: true }) });
  };
  const apuntaSaltada = (estado, k) => con(estado, 'saltadas', k);
  const lee = (estado, k) => con(estado, 'leidas', k);
  const esNueva = (k, estado) => !!(estado.saltadas[k] && !estado.leidas[k]);
  const paginasDe = datos => datos.flatMap(c => c.paginas);
  const nuevas = (datos, vistos, estado) => {
    const e = normaliza(estado);
    return f(paginasDe(datos).filter(p => esNueva(p.k, e)).map(p => p.k));
  };
  const capitulo = (c, vistos, e, primera) => {
    const sabidas = c.paginas.filter(p => sabida(p, vistos, e)).length;
    return f({
      id: c.id, titulo: c.titulo, icono: c.icono, color: c.color, total: c.paginas.length, sabidas,
      nuevas: c.paginas.filter(p => esNueva(p.k, e)).length, tapado: sabidas === 0, primera,
    });
  };
  const pagina = (c, p, vistos, e, n) => f({
    k: p.k, cap: c.id, capTitulo: c.titulo, titulo: p.titulo, icono: p.icono, color: c.color,
    sabida: sabida(p, vistos, e), nueva: esNueva(p.k, e), n,
  });
  const vista = (datos, vistos, estado) => {
    const e = normaliza(estado), paginas = [];
    const capitulos = datos.map(c => {
      const primera = paginas.length;   // índice 0-based, en `paginas` de la vista, de la primera página del capítulo
      c.paginas.forEach(p => paginas.push(pagina(c, p, vistos, e, paginas.length + 1)));
      return capitulo(c, vistos, e, primera);
    });
    return f({ total: paginas.length, sabidas: paginas.filter(p => p.sabida).length, capitulos: f(capitulos), paginas: f(paginas) });
  };
  // el aviso del librito del mapa cuando hay páginas nuevas (tarea 819, opción B de Pepins 11-12-2026): el número que lleva
  // su círculo rojo ('' sin nuevas; más de 9 se queda en '9+') y su saltito, cada SALTO_CADA_MS: cuánto sube, de 0 a 1, en el instante `ms`
  const SALTO_CADA_MS = 2000, SALTO_DURA = 0.3;
  const numeroAviso = n => (n > 9 ? '9+' : n > 0 ? String(n) : '');
  const salto = ms => {
    const k = (((ms % SALTO_CADA_MS) + SALTO_CADA_MS) % SALTO_CADA_MS) / SALTO_CADA_MS;
    return k < SALTO_DURA ? Math.sin((k / SALTO_DURA) * Math.PI) : 0;
  };
  const claves = datos => f(paginasDe(datos).flatMap(p => [p.k, ...(p.tambien || [])]));
  return f({ estadoVacio, normaliza, sabida, apuntaSaltada, lee, nuevas, vista, claves, numeroAviso, salto });
})();
if (typeof module !== 'undefined') module.exports = PP_AGENDA_R;
