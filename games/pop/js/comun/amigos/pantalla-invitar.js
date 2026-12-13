// Fans of Pop · EL BOTE Y LA PANTALLA INVITAR (adaptador; tarea 756, ADR 377, boceto A de Pepins del 09-12-2026). Todo tras ppAmigosBote()
// (js/comun/partida/entorno.js). Las reglas están en js/comun/amigos/bote-reglas.js e invitar-reglas.js; el servidor, en invitar-servidor.js.
// · ppBoteTarjeta(): la tarjeta «Tu bote» de Amigos, con su cifra (ppBotePastilla), el tarro y Lola (js/comun/amigos/pantalla-amigos-ventana.js).
// · ppInvitarAbre(): la pantalla Invitar (compartir el enlace, copiar el código, ESCRIBIR CÓDIGO de otro y tus invitados con «Nivel N de 10» o «¡Premio dado!»).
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
  b.innerHTML = ppBoteImg('ab-corazon', 'pp-bote-ico');
  b.appendChild(ppAmEl('b', '', `${ppBote()}/${PP_BOTE.MAX}`));
  return b;
}
// el tarro de Yoshi (img-liso/ab-tarro.png, vacío), un corazón del bote por cada uno que haya, amontonados desde abajo, unos delante de otros, como caramelos
// (cada hueco con su sitio, tamaño y giro fijos: el mismo bote se ve siempre igual), y por encima la tapa, el lazo y el contorno
// (ab-tarro-encima.png): así se ven dentro del cristal y nunca tapan el lazo (Pepins, 10-12-2026). Medidas en % del dibujo
// (herramientas/comfyui/pop/preparar_amigos.py): [izquierda, abajo, ancho, giro en grados]
const PP_BOTE_HUECOS = Object.freeze([
  [12, 12, 25, -14], [35, 11, 25, 8], [58, 12, 25, -6], [30, 17, 24, 18], [52, 18, 25, -12], [10, 19, 24, 10], [70, 19, 22, 16],
  [20, 24, 25, -8], [44, 25, 24, 12], [64, 25, 25, -16], [6, 27, 22, -20], [32, 31, 25, 6], [54, 31, 24, -10], [74, 31, 20, 18],
  [14, 34, 25, 14], [42, 36, 23, -18], [62, 37, 25, 8], [22, 39, 24, -6], [8, 39, 20, 22], [70, 40, 20, -14]]);
const ppBoteImg = (k, clase, estilo = '') => `<img class="${clase}" src="${ppRuta(`img-liso/${k}.png`)}" alt=""${estilo ? ` style="${estilo}"` : ''}>`;
function ppBoteTarro(n) {
  let dentro = '';
  for (const [izq, abajo, ancho, giro] of PP_BOTE_HUECOS.slice(0, Math.min(n, PP_BOTE.MAX))) {
    dentro += ppBoteImg('ab-corazon', 'pp-bote-cor', `left:${izq}%;bottom:${abajo}%;width:${ancho}%;transform:rotate(${giro}deg)`);
  }
  return `<div class="pp-bote-tarro" aria-hidden="true">${ppBoteImg('ab-tarro', 'pp-bote-cristal')}${dentro}${ppBoteImg('ab-tarro-encima', 'pp-bote-encima')}</div>`;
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
  caja.insertAdjacentHTML('beforeend', ppBoteImg('ab-invitar', 'pp-inv-dibujo'));
  const premio = ppAmEl('div', 'pp-inv-premio');
  premio.insertAdjacentHTML('beforeend', ppBoteImg('ab-premio', 'pp-inv-regalo'));
  caja.append(ppAmEl('h3', 'pp-am-sec', tr('Invita a tus amigos')), premio);
  premio.appendChild(ppAmEl('p', '', tr('Cuando tu amigo gane el nivel {n}, los dos ganáis {c} corazones para el bote y {m} monedas.',
      { n: PP_INVITAR.NIVEL, c: PP_INVITAR.PREMIO.corazones, m: PP_INVITAR.PREMIO.monedas })));
  const pie = ppAmEl('div', 'pp-am-pie pp-am-pie-suelto pp-am-columna');
  const comparte = ppBoton(tr('COMPARTIR MI ENLACE'), 'pp-btn2 pp-azul', () => ppAmInvita(comparte));
  const copia = ppBoton(tr('COPIAR CÓDIGO'), 'pp-btn2 pp-oro', () => ppInvCopiaCodigo(copia));
  const escribe = ppBoton(tr('ESCRIBIR CÓDIGO'), 'pp-btn2 pp-social', ppInvVentanaCodigo);   // añadir a un amigo a mano (Pepins, 10-12-2026)
  pie.append(comparte, copia, escribe, ppAmEl('p', 'pp-am-estado'));
  caja.appendChild(pie);
  return caja;
}
// ESCRIBIR CÓDIGO (Pepins, 10-12-2026, tarea 756): el código de amigo de otro, a mano. Se limpia como el del enlace (AMIGOS.limpiaCodigo,
// js/core/sistema/amigos.js), se pregunta quién es y sale la misma ventana que con el enlace ?amigo= (ppAmEnlaceVentana, pantalla-amigos-regalos.js),
// que lo añade y te apunta como invitado
async function ppInvBuscaCodigo(campo, aviso, boton) {
  const c = AMIGOS.limpiaCodigo(campo.value);
  if (!c.ok) { aviso.textContent = AMIGOS.motivoTexto('codigo'); return; }
  boton.disabled = true; aviso.textContent = tr('Buscando…');
  const q = await PP_AMIGOS_SRV.quien(c.codigo);
  if (q.ok && !q.propio && !q.ya) { ppAmEnlaceVentana(c.codigo, q); return; }
  boton.disabled = false;
  aviso.textContent = ppInvCodigoMal(q.ok ? (q.propio ? 'propio' : 'ya') : q.motivo);
}
// lo que sale debajo del campo cuando no se puede añadir: los textos del enlace hablan de «enlace» y aquí se ha escrito un código
const ppInvCodigoMal = motivo => (motivo === 'no_existe' ? tr('No hay nadie con ese código.') : motivo === 'propio' ? tr('Ese es tu propio código.') : ppAmAviso(motivo));
function ppInvVentanaCodigo() {
  const t = ppAbre(`<h2>${tr('Código de amigo')}</h2>`);
  t.classList.add('pp-am');
  ppBotonVolver(t, ppVentanaInvitar, { tema: 'amigos' });
  const campo = document.createElement('input');
  campo.className = 'pp-entrada pp-entrada-amigo'; campo.maxLength = 12; campo.autocomplete = 'off'; campo.spellcheck = false;
  campo.setAttribute('aria-label', tr('Código de amigo'));
  const aviso = ppAmEl('p', 'pp-am-estado'); aviso.setAttribute('role', 'status');
  const boton = ppBoton(tr('BUSCAR'), 'pp-btn', () => ppInvBuscaCodigo(campo, aviso, boton));
  campo.oninput = () => { aviso.textContent = ''; };
  campo.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } };
  t.append(ppAmEl('p', 'pp-sub', tr('Escribe el código de tu amigo (8 letras y números).')), campo, aviso, boton);
  setTimeout(() => campo.focus(), 50);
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
