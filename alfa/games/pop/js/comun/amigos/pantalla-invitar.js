// Fans of Pop · EL BOTE Y LA PANTALLA INVITAR (adaptador; tarea 756, ADR 377, boceto A de Pepins del 09-12-2026). Todo tras ppAmigosBote()
// (js/comun/partida/entorno.js). Las reglas están en js/comun/amigos/bote-reglas.js e invitar-reglas.js; el servidor, en invitar-servidor.js.
// · ppBoteTarjeta(): la tarjeta «Tu bote» de Amigos, con su cifra (ppBotePastilla), el tarro y Lola (js/comun/amigos/pantalla-amigos-ventana.js).
// · ppInvitarAbre(): la pantalla Invitar (compartir el enlace, copiar el código y tus invitados con «Nivel N de 10» o «¡Premio dado!»).
// · ppInvitarApunta(codigo): al haceros amigos por el enlace ?amigo=, quedas apuntado como invitado (pantalla-amigos-regalos.js).
// · ppInvitarPide() y ppInvitarVigila(): piden cómo va y cobran los premios (3 corazones al bote y 50 monedas cada uno); el invitado solo
//   pregunta al llegar a la portada o al camino cuando ha ganado niveles nuevos, hasta el 10 (pantalla-amigos.js).
'use strict';
const PP_INV_SRV = PP_INVITAR_SRV.crea({ cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null, enLinea: () => navigator.onLine !== false, reglas: PP_INVITAR });
const PP_INV = { estado: null, va: null };
const ppInvGanados = () => ppPrimeros().nivel;
const ppInvAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-inv');
// Lola con su globo, dentro de una ventana
function ppInvLola(texto) {
  const fila = ppAmEl('div', 'pp-inv-lola');
  fila.append(ppCompMini('lola', 76), ppAmEl('p', 'pp-inv-globo', texto));
  return fila;
}
/* ---------- el bote ---------- */
function ppBotePastilla() {
  const b = ppAmEl('span', 'pp-bote-pastilla');
  b.innerHTML = ppIcono('i-vida', 26, '#ff4a6a');
  b.appendChild(ppAmEl('b', '', `${ppBote()}/${PP_BOTE.MAX}`));
  return b;
}
// el tarro, dibujado aquí: tapa dorada, cristal y tantos corazones como haya en el bote (hasta 20, en filas de 4 desde abajo)
function ppBoteTarro(n) {
  const cor = (x, y) => `<path d="M${x} ${y + 7}l-8-8a5 5 0 0 1 8-5.5 5 5 0 0 1 8 5.5z" fill="#ff5fa2" stroke="#7a2a5a" stroke-width="1.5"/>`;
  let dentro = '';
  for (let i = 0; i < n; i++) dentro += cor(32 + (i % 4) * 12 + (Math.floor(i / 4) % 2) * 4, 92 - Math.floor(i / 4) * 15);
  return `<svg class="pp-bote-tarro" viewBox="0 0 100 110" aria-hidden="true"><rect x="32" y="6" width="36" height="12" rx="5" fill="#ffc21a" stroke="#3a1a3a" stroke-width="3"/>`
    + `<rect x="18" y="16" width="64" height="88" rx="14" fill="#e9fbff" stroke="#3a1a3a" stroke-width="4"/>${dentro}</svg>`;
}
function ppBoteTarjeta() {
  const caja = ppAmEl('section', 'pp-am-bloque pp-bote'), n = ppBote(), cab = ppAmEl('h3', 'pp-am-sec pp-bote-titulo', tr('Tu bote'));
  cab.appendChild(ppBotePastilla());
  caja.appendChild(cab);
  const cuerpo = ppAmEl('div', 'pp-bote-cuerpo');
  cuerpo.innerHTML = ppBoteTarro(n);
  const juegaConBote = n > 0 && !ppInfinitas() && ppVidas() === 0;
  cuerpo.appendChild(ppAmEl('p', 'pp-bote-texto', juegaConBote ? tr('Te quedan 0 de los tuyos: juegas con el bote.') : tr('Tienes {n} de {max} guardados.', { n, max: PP_BOTE.MAX })));
  caja.append(cuerpo, ppInvLola(tr('¡Tus amigos te mandan corazones! Se guardan en tu bote. Si te quedas sin, juegas con ellos.')));
  return caja;
}
/* ---------- los premios ---------- */
// nunca encima de un nivel: espera a estar en la portada o en el camino sin otra ventana abierta
async function ppInvEsperaSitio() {
  const libre = () => (PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa') && $pp('#pp-modal').hidden;
  while (!libre()) await new Promise(ok => setTimeout(ok, PP_CORAZON_HUECO));   // el mismo paso que el enlace de corazón (pantalla-corazones-enlace.js)
}
// suma n premios (los corazones que quepan en el bote y las monedas) y lo enseña cuando no haya otra ventana (salvo Amigos o Invitar, que se repintan después)
async function ppInvitarCobra(n) {
  const c = PP_INVITAR.cobro(n), entran = ppSumaBote(c.corazones);
  SAVE.monedas += c.monedas; ppGuarda();
  const vuelta = ppInvAbierta() ? ppVentanaInvitar : ppAmAbierta() ? ppVentanaAmigos : ppCierra;
  if (vuelta === ppCierra) await ppInvEsperaSitio();
  ppAmFiesta();
  const t = ppAbre(`<h2>${tr('¡Premio por invitar!')}</h2>`);
  t.classList.add('pp-am');
  t.appendChild(ppCompMini('lola', 110));
  t.appendChild(ppAmEl('p', 'pp-premio', tr('+{n} corazones al bote', { n: entran })));
  t.insertAdjacentHTML('beforeend', `<p class="pp-premio">${ppMonedasHtml(c.monedas, 30)}</p>`);
  if (entran < c.corazones) t.appendChild(ppAmEl('p', 'pp-sub', tr('Tu bote ya estaba casi lleno.')));
  ppBotonVolver(t, vuelta, { tema: 'amigos' });
}
// pide cómo va (uno a la vez); cobra lo que toque y repinta Invitar si está abierta
function ppInvitarPide() {
  if (PP_INV.va) return PP_INV.va;
  PP_INV.va = PP_INV_SRV.estado(ppInvGanados()).then(async r => {
    PP_INV.estado = r;
    if (r.ok && r.cobrar > 0) await ppInvitarCobra(r.cobrar);
    else if (ppInvAbierta()) ppVentanaInvitar();
    return r;
  }).finally(() => { PP_INV.va = null; });
  return PP_INV.va;
}
// al hacerte amigo por un enlace: te apunta como invitado (si aún no has ganado el nivel 10) y recuerda hasta qué nivel lo has dicho
async function ppInvitarApunta(codigo) {
  const r = await PP_INV_SRV.apunta(codigo, ppInvGanados());
  if (r.ok && r.apuntado) { SAVE.invita = { nivel: ppInvGanados() }; ppGuarda(); }
  return r;
}
// el invitado dice por dónde va solo cuando ha ganado niveles nuevos, hasta el 10 (al llegar, cobra su premio y deja de preguntar)
// (si ya iba una pregunta, con el nivel de antes, espera a que acabe y pregunta otra vez con el de ahora)
async function ppInvitarVigila() {
  const v = SAVE.invita, ganados = Math.min(ppInvGanados(), PP_INVITAR.NIVEL);
  if (!v || v.hecho || ganados <= (v.nivel || 0)) return;
  if (PP_INV.va) await PP_INV.va;
  const r = await ppInvitarPide();
  if (r.ok) { SAVE.invita = { nivel: ganados, hecho: ganados >= PP_INVITAR.NIVEL }; ppGuarda(); }
}
/* ---------- la pantalla Invitar ---------- */
function ppInvFila(i) {
  const fila = ppAmEl('div', 'pp-am-fila'), nom = ppAmEl('span', 'pp-am-nom'), ro = PP_INVITAR.rotulo(i);
  nom.appendChild(ppAmEl('b', '', ppAmNombre(i)));
  const quien = ppAmEl('span', 'pp-am-quien');
  quien.append(ppAmCara(i.perfil, 64), nom);
  const lado = ro.tipo === 'premio' ? ppAmEl('span', 'pp-inv-dado', tr('¡Premio dado!')) : ppAmEl('span', 'pp-inv-nivel', tr('Nivel {n} de {de}', { n: ro.nivel, de: ro.de }));
  fila.append(quien, lado);
  return fila;
}
function ppInvLista() {
  const caja = ppAmEl('section', 'pp-am-bloque'), e = PP_INV.estado;
  caja.appendChild(ppAmEl('h3', 'pp-am-sec', tr('Tus invitados')));
  if (!e) caja.appendChild(ppAmEl('p', 'pp-am-vacio', tr('Cargando…')));
  else if (!e.ok) caja.appendChild(ppAmEl('p', 'pp-am-aviso', ppAmAviso(e.motivo)));
  else if (!e.invitados.length) caja.appendChild(ppAmEl('p', 'pp-am-vacio', tr('Aún no has invitado a nadie.')));
  else for (const i of e.invitados) caja.appendChild(ppInvFila(i));
  caja.appendChild(ppAmEl('p', 'pp-am-tope', tr('Premio hasta {n} invitados', { n: PP_INVITAR.MAX })));
  return caja;
}
// COPIAR CÓDIGO: el código de amigo que trae el latido (js/comun/amigos/pantalla-amigos.js)
function ppInvCopiaCodigo(boton) {
  const l = ppAmLatidoBueno(), cod = l && l.codigo;
  if (!cod) { ppAmEstado(boton, tr('Cargando…')); return; }
  if (!navigator.clipboard || !navigator.clipboard.writeText) { ppPedirMuestra(boton, cod); return; }
  navigator.clipboard.writeText(cod).then(() => ppAmEstado(boton, tr('¡Código copiado: {c}!', { c: cod })), () => ppPedirMuestra(boton, cod));
}
function ppInvCabeza() {
  const caja = ppAmEl('section', 'pp-am-bloque pp-inv-caja');
  caja.append(ppAmEl('h3', 'pp-am-sec', tr('Invita a tus amigos')),
    ppAmEl('p', 'pp-inv-premio', tr('Cuando tu amigo gane el nivel {n}, los dos ganáis {c} corazones para el bote y {m} monedas.',
      { n: PP_INVITAR.NIVEL, c: PP_INVITAR.PREMIO.corazones, m: PP_INVITAR.PREMIO.monedas })));
  const pie = ppAmEl('div', 'pp-am-pie pp-am-pie-suelto pp-am-columna');
  const comparte = ppBoton(tr('COMPARTIR MI ENLACE'), 'pp-btn2 pp-azul', () => ppAmInvita(comparte));
  const copia = ppBoton(tr('COPIAR CÓDIGO'), 'pp-btn2 pp-oro', () => ppInvCopiaCodigo(copia));
  pie.append(comparte, copia, ppAmEl('p', 'pp-am-estado'));
  caja.appendChild(pie);
  return caja;
}
function ppVentanaInvitar() {
  const t = ppAbre('', true);
  t.classList.add('pp-am', 'pp-inv');
  t.append(ppInvCabeza(), ppInvLista(), ppInvLola(tr('¡Trae a tus amigos! Cuando lleguen al nivel 10, premio para los dos.')));
  ppBotonVolver(t, ppVentanaAmigos, { titulo: tr('Invitar'), tema: 'amigos' });
}
function ppInvitarAbre() {
  ppVentanaInvitar();
  ppInvitarPide();
  ppAmEnlacePrepara();
}
