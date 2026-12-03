// Fans Of · /gestion: BUSCADOR y ORDEN comunes de las pestañas con listas. Solo trabaja con listas y texto; no sabe de datos ni de pantalla.
// GESTION_BUSCAR.filtra(lista, texto, campos) → los elementos cuyo texto (campos(elemento): un texto) contiene todas las palabras de `texto`, sin mayúsculas ni tildes.
// GESTION_BUSCAR.ordena(lista, clave, claves) → copia ordenada: claves = { id: { valor: elemento => número|texto, desc?: true } }; sin clave conocida, el orden de entrada.
// GESTION_BUSCAR.barra(prefijo, orden, esc) → HTML de la caja «Buscar» (#<prefijo>-buscar) y el desplegable «Ordenar» (#<prefijo>-orden); orden = [[id, texto]].
// Estilos: .buscar en gestion.css.
'use strict';
const GESTION_BUSCAR = (() => {
  const limpia = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const filtra = (lista, texto, campos) => {
    const palabras = limpia(texto).split(/\s+/).filter(Boolean);
    return palabras.length ? lista.filter(x => { const t = limpia(campos(x)); return palabras.every(p => t.includes(p)); }) : lista.slice();
  };
  const ordena = (lista, clave, claves) => {
    const c = claves[clave]; if (!c) return lista.slice();
    const dir = c.desc ? -1 : 1;
    return lista.map((x, i) => [x, i, c.valor(x)]).sort((a, b) => {
      const x = a[2], y = b[2];
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'es', { numeric: true });
      return r * dir || a[1] - b[1];
    }).map(a => a[0]);
  };
  const barra = (prefijo, orden, esc) => `<div class="buscar"><input type="search" id="${prefijo}-buscar" placeholder="Buscar" autocomplete="off" aria-label="Buscar">`
    + `<select id="${prefijo}-orden" aria-label="Ordenar">${orden.map(([id, t]) => `<option value="${esc(id)}">${esc(t)}</option>`).join('')}</select></div>`;
  return { limpia, filtra, ordena, barra };
})();
if (typeof module !== 'undefined') module.exports = GESTION_BUSCAR;
