// Fans of Pop · LA AGENDA DE LOLA, la ventana (adaptador de pantalla; tarea 588, estilo A «diario de tela» elegido por Pepins el 05-12-2026:
// /mnt/project-files/tarea-588/bocetos-estilos.png). Un diario rosa a pantalla completa: el índice con los 7 capítulos y una pestaña de color por
// capítulo en el borde y, arriba, la barra de regalos (tarea 823: js/comun/agenda/agenda-regalos.js); cada página, el dibujo y la frase de Lola (la misma de PP_TUTO); lo que aún no has descubierto, en un sobre cerrado.
// Tapa, cinta washi y sobre son el arte de Yoshi (ag-*, tarea 592, herramientas/comfyui/pop/preparar_agenda.py).
// Se pasa de página con las flechas o deslizando. Qué está destapado lo dice PP_AGENDA (js/comun/agenda/agenda-juego.js); el estilo, css/agenda.css.
// · abre(i, volver): i = número de página (0 = la primera) o null para el índice; volver = adónde va la X (ppCierra, u Opciones).
'use strict';
const PP_AGENDA_VISTA = (() => {
  const S = { i: null, volver: null };
  const img = (k, clase) => `<img class="${clase}" src="${PP_LISO ? 'img-liso' : 'img'}/${k}.png" alt="">`;
  const lola = texto => `<div class="pp-ag-lola">${img('sl-lola', 'pp-ag-lola-cara')}<p class="pp-ag-bocadillo">${texto}</p></div>`;
  const frase = k => tr(PP_TUTO[k][0].t);
  const pista = k => (PP_AGENDA_PISTAS[k] ? `<b>${tr('Pista:')}</b> ${tr(PP_AGENDA_PISTAS[k])}` : tr('¡Aún no te lo he contado!'));   // la pista de una página tapada (tarea 652)

  // la primera fila del índice: la Torre del CEO, con un piso por región (tarea 619; Pepins, 09-12-2026)
  const torre = () => `<button type="button" class="pp-ag-cap pp-ag-torre"><img class="pp-ag-cap-ico" src="img-liso/to-torre.png" alt="">
        <span>${tr('La Torre Interdimensional')}</span><b>${tr('{n} pisos', { n: Math.ceil(PP_MUNDOS.length / PP_HISTORIA.POR) })}</b></button>`;
  function indice(V) {
    const fila = (c, n) => {
      const nombre = c.tapado ? '¿¿¿ ??? ???' : tr(c.titulo), cuenta = c.tapado ? tr('tapado') : `${c.sabidas}/${c.total}`;
      return `<button type="button" class="pp-ag-cap${c.tapado ? ' pp-ag-tapado' : ''}${c.nuevas ? ' pp-ag-nueva' : ''}" data-cap="${n}">
        ${img(c.tapado ? 'i-cofre' : c.icono, 'pp-ag-cap-ico')}<span>${nombre}</span><b>${cuenta}</b></button>`;
    };
    const regalos = PP_AGENDA_REGALOS.html();   // la barra de regalos (tarea 823), que ya lleva la cuenta de páginas
    return `<div class="pp-ag-titulo">${tr('La agenda de Lola')}</div><p class="pp-ag-sub">${tr('Todo lo que te he enseñado')}</p>${regalos}
      <div class="pp-ag-lista">${torre()}${V.capitulos.map(fila).join('')}</div>
      ${regalos ? '' : `<p class="pp-ag-cuenta">${tr('Has descubierto {n} de {t} páginas', { n: V.sabidas, t: V.total })}</p>`}`;
  }
  function pagina(p) {
    const cabeza = `<div class="pp-ag-capnom" style="--c:${p.color}">${tr(p.capTitulo)}</div>`;
    if (!p.sabida) {
      return `${cabeza}<div class="pp-ag-pagtit">¿¿¿ ??? ???</div>
        <div class="pp-ag-sobre">${img('ag-sobre', 'pp-ag-sobre-img')}<b>${tr('Página secreta')}</b></div>
        <p class="pp-ag-pista">${tr('Sigue jugando para descubrirla.')}</p>${lola(pista(p.k))}`;
    }
    return `${cabeza}<div class="pp-ag-pagtit">${tr(p.titulo)}${p.nueva ? `<span class="pp-ag-nuevo">${tr('¡NUEVA!')}</span>` : ''}</div>
      <div class="pp-ag-dibujo">${img(p.icono, 'pp-ag-pegatina')}</div>${lola(frase(p.k))}`;
  }
  function pie(V) {
    if (S.i === null) return '';
    return `<div class="pp-ag-pie"><button type="button" class="pp-ag-flecha" data-ir="-1" aria-label="${tr('Anterior')}">&lt;</button>
      <div class="pp-ag-centro"><span>${tr('página {n} de {t}', { n: S.i + 1, t: V.total })}</span>
      <button type="button" class="pp-ag-indice">${tr('ÍNDICE')}</button></div>
      <button type="button" class="pp-ag-flecha" data-ir="1" aria-label="${tr('Siguiente')}">&gt;</button></div>`;
  }
  // las pestañas se reparten en el alto del libro, así caben todas aunque haya más capítulos (tarea 778: con 10 se salían por abajo)
  const pestanas = (V, actual) => `<div class="pp-ag-pests">${V.capitulos.map((c, n) =>
    `<button type="button" class="pp-ag-pest${c.id === actual ? ' pp-ag-pest-on' : ''}${c.nuevas ? ' pp-ag-pest-nueva' : ''}" data-cap="${n}" style="--c:${c.color}" aria-label="${c.tapado ? '' : tr(c.titulo)}"></button>`).join('')}</div>`;

  function ve(i) { play('select'); S.i = i; pinta(); }
  function engancha(t, V) {
    t.querySelectorAll('[data-cap]').forEach(b => { b.onclick = () => ve(V.capitulos[+b.dataset.cap].primera); });
    t.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => ve((S.i + +b.dataset.ir + V.total) % V.total); });
    const ind = t.querySelector('.pp-ag-indice'); if (ind) ind.onclick = () => ve(null);
    PP_AGENDA_REGALOS.engancha(t, pinta);
    const tor = t.querySelector('.pp-ag-torre'); if (tor) tor.onclick = () => { play('select'); const v = S.volver; ppHistoriaTorre(() => abre(null, v)); };   // al seguir, vuelve al índice
    const libro = t.querySelector('.pp-ag-libro'); let x0 = null;   // deslizar el dedo pasa de página
    libro.onpointerdown = e => { x0 = e.clientX; };
    libro.onpointerup = e => { if (x0 === null || S.i === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) ve((S.i + (dx < 0 ? 1 : -1) + V.total) % V.total); };
  }
  function pinta() {
    const V = PP_AGENDA.vista(), p = S.i === null ? null : V.paginas[S.i];
    const pest = pestanas(V, p ? p.cap : null);
    const t = ppAbre(`<div class="pp-ag-tapa"></div><div class="pp-ag-libro">${img('ag-washi', 'pp-ag-washi')}${img('ag-washi', 'pp-ag-washi pp-ag-washi2')}${pest}
      <div class="pp-ag-hoja">${p ? pagina(p) : indice(V)}</div></div>${S.i === null ? img('pg-unicornio', 'pp-ag-adorno pp-ag-adorno1') + img('pg-cupcake', 'pp-ag-adorno pp-ag-adorno2') : ''}${pie(V)}`);
    t.classList.add('pp-agenda');
    ppBotonVolver(t, () => { const f = S.volver || ppCierra; S.volver = null; f(); }, { tema: 'tienda', titulo: tr('La agenda de Lola') });
    engancha(t, V);
    if (p && p.nueva) PP_AGENDA.lee(p.k);
  }
  function abre(i = null, volver = ppCierra) { S.i = i; S.volver = volver; pinta(); }
  return Object.freeze({ abre });
})();
