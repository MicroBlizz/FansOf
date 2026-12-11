// Fans of Pop · LOS REGALOS DE LA AGENDA DE LOLA en el juego (aplicación y su trozo de ventana; tarea 823, opción B de Pepins 11-12-2026,
// boceto /mnt/project-files/pop-agenda-regalos/opciones.png): una barra arriba del índice de la agenda con un regalo cada 10 páginas y un cofre
// al completarla. Un regalo listo lleva su punto rojo (y suma en el aviso del librito del mapa); tocarlo abre un globo con lo que trae y ¡RECOGER!,
// que entrega de golpe todos los listos. Las reglas, js/comun/agenda/agenda-regalos-reglas.js; los premios, PP_CFG.agendaRegalos; lo recogido, SAVE.agendaRegalos.
// Solo en pruebas (ppEsPruebas: la alfa y localhost) hasta que Pepins la abra a todos.
// · activo() · barra() · listos() · html() · engancha(t, repinta) · logros()
'use strict';
const PP_AGENDA_REGALOS = (() => {
  const R = PP_AGENDA_REGALOS_R;
  const activo = () => ppEsPruebas();
  function barra() {
    const V = PP_AGENDA.vista();
    return R.barra(V.total, R.cuenta(V), SAVE.agendaRegalos, PP_CFG.agendaRegalos);
  }
  const listos = () => (activo() ? barra().listos.length : 0);
  const icono = t => {
    if (t.cofre) return 'i-cofre';
    const p = t.premio, ay = Object.keys(p.ayudas || {});
    if (ay.length === 1 && !p.monedas) return (PP_CFG.ayudas[ay[0]] && PP_CFG.ayudas[ay[0]].icono) || 'i-' + ay[0];
    return ay.length ? 'i-regalo' : p.infinitas ? 'i-infinito' : 'i-moneda';
  };
  const img = k => `<img src="${PP_LISO ? 'img-liso' : 'img'}/${k}.png" alt="">`;
  const paso = t => `<button type="button" class="pp-agr-paso${t.hecho ? ' pp-agr-hecho' : ''}${t.listo ? ' pp-agr-listo' : ''}${t.cofre ? ' pp-agr-cofre' : ''}"
    style="left:${t.pos}%" data-agr="${t.k}" ${t.listo ? '' : 'tabindex="-1"'}>${img(icono(t))}${t.hecho ? '<i>✓</i>' : ''}<span>${t.n}</span></button>`;
  // la barra, con su cuenta encima: los tramos que caben (R.ventana) y el cofre; vacía si no está activa o no hay páginas
  function html() {
    if (!activo()) return '';
    const B = barra(), W = R.ventana(B);
    if (!W.tramos.length) return '';
    return `<div class="pp-agr"><div class="pp-agr-t">${tr('{n} de {t} páginas', { n: B.cuenta, t: B.total })}</div>
      <div class="pp-agr-pista"><div class="pp-agr-lleno" style="width:${W.lleno}%"></div>${W.tramos.map(paso).join('')}</div></div>`;
  }
  const titulo = L => (L.length > 1 ? tr('¡Tus regalos!') : L[0].cofre ? tr('¡Agenda completa!') : tr('¡{n} páginas!', { n: L[0].n }));
  // entrega todos los listos de golpe; `repinta` vuelve a pintar la agenda
  function recoge(repinta) {
    const L = barra().listos;
    if (!L.length) return;
    for (const t of L) ppDaPremio(t.premio, { motivo: 'agenda', clave: 'agenda:' + t.k });   // uno a uno: cada uno con su clave para el servidor (sus perlas)
    SAVE.agendaRegalos = { ...R.recoge(SAVE.agendaRegalos, L.map(t => t.k)) };
    ppGuarda(); play('ppPremio'); ppVibra([20, 30, 20]);
    repinta();
  }
  function globo(t, repinta) {
    const L = barra().listos;
    if (!L.length || t.querySelector('.pp-agr-globo')) return;
    const g = document.createElement('div'); g.className = 'pp-agr-globo';
    const marco = L.some(x => x.cofre) ? `<p class="pp-agr-marco">${tr('¡Y el marco «Agenda de Lola» para tu perfil!')}</p>` : '';   // el cofre trae además el marco
    g.innerHTML = `<b>${titulo(L)}</b>${ppPremioCandyHtml(R.suma(L.map(x => x.premio)), 34)}${marco}${img('sl-lola').replace('<img', '<img class="pp-agr-lola"')}`;
    g.appendChild(ppBoton(tr('¡RECOGER!'), 'pp-btn', () => recoge(repinta)));
    t.appendChild(g);
  }
  function engancha(t, repinta) {
    t.querySelectorAll('.pp-agr-listo').forEach(b => { b.onclick = () => { play('select'); globo(t, repinta); }; });
  }
  // el marco «Agenda de Lola» (tarea 823) es de quien recogió el cofre: el logro 'agenda' del perfil (js/comun/coleccion/perfil-juego.js)
  const logros = () => (R.normaliza(SAVE.agendaRegalos)[R.FIN] ? { agenda: true } : {});
  return Object.freeze({ activo, barra, listos, html, engancha, logros });
})();
