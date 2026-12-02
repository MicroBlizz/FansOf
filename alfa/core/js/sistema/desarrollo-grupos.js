// Fans Of · DESARROLLO · la pestaña «Este juego» del panel DEV (core/js/sistema/desarrollo.js) en grupos plegables, con una fila de ATAJOS
// y un buscador de botones (tarea 503 del tablero). Cada utilidad de un juego (UTILIDADES_JUEGO) pasa a ser un grupo: su título, un `resumen()`
// opcional (una línea de estado) y los botones que pinta. Solo uno abierto a la vez. Una utilidad puede declarar además `atajos: [{ texto, hazlo }]`:
// salen juntos arriba, en una fila fija (hazlo() puede devolver un texto, que se enseña como aviso). Es opt-in: sin atajos ni resumen, un juego
// recibe el plegado y el buscador igual. normaliza() y coincide() son puras y se prueban en Node (tests/core/desarrollo-grupos.test.mjs).
'use strict';
const DEV_GRUPOS = (() => {
  const normaliza = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // ¿salen todas las palabras de la consulta en el texto? (sin mayúsculas ni tildes); una consulta vacía lo deja todo
  const coincide = (texto, consulta) => { const t = normaliza(texto); return normaliza(consulta).split(/\s+/).filter(Boolean).every(p => t.includes(p)); };
  const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); for (const h of hijos) e.append(h); return e; };

  const ESTILO = `
    #dev-panel .grupo { background: #1a1f29; border: 1px solid #2c4a5a; border-left: 6px solid #86efac; border-radius: 10px; margin-bottom: 6px; }
    #dev-panel .grupo.abierto { border-color: #86efac; }
    #dev-panel button.grupo-cab { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 8px; text-align: left; background: transparent; border: 0; color: #e6e9f0; padding: 6px 10px; min-height: 46px; font: 600 14px system-ui, sans-serif; }
    #dev-panel .grupo-cab small { display: block; color: #9fb3c0; font-weight: 400; font-size: 12px; }
    #dev-panel .grupo-cuerpo { padding: 0 10px 10px; }
    #dev-panel .buscar { width: 100%; box-sizing: border-box; min-height: 44px; margin-bottom: 8px; padding: 0 10px; font-size: 14px; }
  `;

  // la fila de atajos: un botón por atajo; hazlo() puede devolver un aviso
  function creaAtajos(atajos, tr, aviso) {
    const bloque = el('div', { className: 'sec', hidden: !atajos.length }, el('h3', { textContent: tr('Atajos') })), fila = el('div', { className: 'fila' });
    for (const a of atajos) fila.append(el('button', { textContent: tr(a.texto), onclick: async () => { try { const r = await a.hazlo(); if (r) aviso(r); } catch (e) { console.error('Panel DEV · atajo', e); aviso(tr('Ha fallado: ') + e.message); } } }));
    bloque.append(fila); return bloque;
  }
  // un grupo: el bloque de la utilidad con su título como cabecera que se toca para abrir y el resto dentro
  function creaGrupo({ u, sec, c }) {
    const cab = el('button', { className: 'grupo-cab', type: 'button' }), titulo = el('b'), pie = el('small'), cuerpoGrupo = el('div', { className: 'grupo-cuerpo' });
    cab.append(el('span', {}, titulo, pie), el('span', { textContent: '›' }));
    const h3 = sec.querySelector('h3'); titulo.textContent = h3.textContent; h3.remove();
    cuerpoGrupo.append(...sec.childNodes); sec.className = 'grupo'; sec.append(cab, cuerpoGrupo);
    return { u, sec, c, cab, pie, titulo: titulo.textContent, cuerpoGrupo, botones: () => [...cuerpoGrupo.querySelectorAll('button')] };
  }

  // cuerpo: el div de la pestaña · entradas: [{ u, sec, c }] (la utilidad, su bloque y el div donde pintó) · tr · aviso(texto)
  function convierte({ cuerpo, entradas, tr, aviso }) {
    if (!document.getElementById('dev-grupos-estilo')) document.head.append(el('style', { id: 'dev-grupos-estilo', textContent: ESTILO }));
    const atajos = entradas.flatMap(e => e.u.atajos || []), grupos = entradas.map(creaGrupo);
    const bloqueAtajos = creaAtajos(atajos, tr, aviso), mensaje = el('p', { textContent: tr('Nada coincide con lo buscado.'), hidden: true });
    const buscador = el('input', { type: 'search', className: 'buscar', placeholder: tr('Buscar un botón…') });
    let abierto = grupos.find(g => g.u.propia) || null, q = '';   // el primero de un juego, abierto; los demás, cerrados
    const resumen = g => { try { return g.u.resumen ? g.u.resumen() : ''; } catch (e) { console.error('Panel DEV · resumen', e); return ''; } };
    const cuenta = n => (n === 1 ? tr('1 botón') : tr('{n} botones', { n }));
    const pinta = () => { for (const g of grupos) g.pie.textContent = [resumen(g), cuenta(g.botones().length)].filter(Boolean).join(' · '); };
    // con una búsqueda, solo salen los grupos con algún botón que coincida (o cuyo título coincida, y entonces con todos sus botones), abiertos
    const muestra = () => {
      let alguno = false;
      for (const g of grupos) {
        const titulo = !!q && coincide(g.titulo, q); let n = 0;
        for (const b of g.botones()) { b.hidden = !!q && !titulo && !coincide(b.textContent, q); if (!b.hidden) n++; }
        const sale = !q || titulo || n > 0, si = q ? sale : g === abierto;
        g.sec.hidden = !sale; g.cuerpoGrupo.hidden = !si; g.sec.classList.toggle('abierto', si); g.cab.lastChild.textContent = si ? '⌄' : '›';
        if (sale) alguno = true;
      }
      bloqueAtajos.hidden = !atajos.length || !!q; mensaje.hidden = !q || alguno;
    };
    for (const g of grupos) g.cab.onclick = () => { if (q) return; abierto = abierto === g ? null : g; muestra(); };
    buscador.oninput = () => { q = buscador.value.trim(); muestra(); };
    cuerpo.addEventListener('click', () => { for (const ms of [300, 1500]) setTimeout(() => { pinta(); muestra(); }, ms); });   // tras tocar algo (a veces tarda), el estado de cada grupo y el filtro se ponen al día
    cuerpo.textContent = ''; cuerpo.append(bloqueAtajos, buscador, mensaje, ...grupos.map(g => g.sec));
    pinta(); muestra();
  }
  return { normaliza, coincide, convierte };
})();
if (typeof module !== 'undefined') module.exports = { normaliza: DEV_GRUPOS.normaliza, coincide: DEV_GRUPOS.coincide };
