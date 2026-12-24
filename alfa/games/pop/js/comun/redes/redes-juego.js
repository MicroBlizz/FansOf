// Fans of Pop · VISÍTANOS (adaptador; tarea 953): el botón de la portada, abrir la red y dar el premio al volver. Las reglas, en
// js/comun/redes/redes-reglas.js (PP_REDES). Estilo: css/redes.css. «Volver» es que la página se haya ocultado y se vea otra vez
// (o que, si el móvil cerró el juego, se vuelva a abrir la portada).
'use strict';
const PP_REDES_ICONOS = Object.freeze({
  tiktok: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="14" fill="#111" stroke="#fff" stroke-width="3"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M25 11v19a7 7 0 1 1-7-7" stroke="#25f4ee" transform="translate(-1.6 -1)"/><path d="M25 11v19a7 7 0 1 1-7-7" stroke="#fe2c55" transform="translate(1.6 1)"/><path d="M25 11v19a7 7 0 1 1-7-7M25 11q2 9 11 9" stroke="#fff"/></g></svg>',
  instagram: '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="pp-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffc93c"/><stop offset=".5" stop-color="#ff6a2b"/><stop offset="1" stop-color="#ee2a6b"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="14" fill="url(#pp-ig)" stroke="#fff" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="3.6"><rect x="11" y="11" width="26" height="26" rx="8"/><circle cx="24" cy="24" r="6.5"/></g><circle cx="32" cy="16" r="2.4" fill="#fff"/></svg>',
});
let ppRedesAbierta = '', ppRedesCaduca = 0;   // la red que se acaba de pulsar: solo cuenta como visita si la página se oculta enseguida
const PP_REDES_ESPERA = 5000;

// en la app se abre fuera del juego (como core/js/sistema/promo-juegos.js); en la web, en otra pestaña
function ppRedesAbre(red) {
  play('select');
  ppRedesAbierta = red.id;
  clearTimeout(ppRedesCaduca);   // si no se abre (bloqueado, sin app), que ocultar el juego más tarde no cuente como visita
  ppRedesCaduca = setTimeout(() => { ppRedesAbierta = ''; }, PP_REDES_ESPERA);
  const C = window.Capacitor, app = !!(C && C.isNativePlatform && C.isNativePlatform()), Br = app && C.Plugins && C.Plugins.Browser;
  if (Br && Br.open) Br.open({ url: red.url }).catch(e => { ppRedesAbierta = ''; console.warn('Pop: no se ha podido abrir ' + red.nombre, e); });
  else window.open(red.url, app ? '_system' : '_blank', 'noopener');
}

// pinta la franja sobre JUGAR / SEGUIR con las redes que aún tienen premio; sin ninguna, no hay franja
function ppRedesPinta() {
  const hay = PP_REDES.visibles({ pruebas: ppEsPruebas(), edad: SAVE.edad, guardado: SAVE.redes });
  let caja = $pp('#pp-redes');
  if (!hay.length) { if (caja) caja.remove(); return; }
  if (!caja) {
    caja = document.createElement('div'); caja.id = 'pp-redes';
    $pp('#pp-seguir').before(caja);
  }
  caja.innerHTML = `<b>${tr('¡VISÍTANOS!')}</b>`;
  for (const red of hay) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', red.nombre);
    b.innerHTML = PP_REDES_ICONOS[red.id]; b.onclick = () => ppRedesAbre(red);
    caja.appendChild(b);
  }
}

// al volver (o al abrir la portada con una visita sin cobrar): el premio se da ya y la ventana solo lo enseña
function ppRedesCobra() {
  const r = PP_REDES.vuelve(SAVE.redes);
  if (!r.ok || !ppEsPruebas()) return;
  SAVE.redes = r.guardado;
  ppDaInfinitas(r.minutos);   // guarda la partida
  ppRedesPinta();
  const t = ppAbre(`<h2>${tr('¡Gracias por la visita!')}</h2><div class="pp-redes-red">${PP_REDES_ICONOS[r.id]}</div><div class="pp-redes-premio"><img src="${ppDibujoRuta('i-infinito')}" alt=""></div><p class="pp-sub"><b>${tr('{n} min de corazones sin fin', { n: r.minutos })}</b></p>`);
  t.appendChild(ppBoton(tr('RECOGER'), 'pp-btn', ppCierra));
}

function ppRedesPortada() {
  if (PP_REDES.visibles({ pruebas: ppEsPruebas(), edad: SAVE.edad, guardado: SAVE.redes }).length) ppRedesCobra();
  ppRedesPinta();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    const r = ppRedesAbierta && PP_REDES.sale(SAVE.redes, ppRedesAbierta);
    ppRedesAbierta = '';
    if (r && r.ok) { SAVE.redes = r.guardado; ppGuarda(); }
  } else if (PP_PANT.actual === 'titulo') ppRedesCobra();
});
