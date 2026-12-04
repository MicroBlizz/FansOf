// Fans Of · paquete games/pop/paquetes/juego-7.js (construir, ADR 276): 8 archivos; la tabla de líneas va en games/pop/paquetes/juego-7.js.lineas.json
// Fans of Pop · FICHA DEL AMIGO, la tarjeta (tarea 522, reporte 113; boceto «tarjeta de jugador» elegido por Pepins): al tocar a un amigo y pulsar PERFIL se abre
// su tarjeta: su cara, su apodo, chips de estrellas y días seguidos, barras de mundos y de compañeros, y CORAZÓN y RETAR como en su hoja. Los datos los pide
// PP_AMIGOS_SRV.ficha (pop_amigo_ficha_ver); las mías se mandan solas con el latido (ppAmFichaSube).
// Reglas en js/comun/amigos/amigos-ficha-reglas.js; aquí solo se pinta.
'use strict';
const PP_AM_FICHA = { subida: '', pedido: 0 };
// mis cifras al servidor, solo si han cambiado desde la última vez (un latido cada 45 s no repite lo mismo)
function ppAmFichaSube() {
  const c = PP_AMIGO_FICHA.cifrasPropias({ mejor: SAVE.mejor, diasSeguidos: SAVE.diasSeguidos, cole: ppCole() }), clave = (CUENTA.usuario || '') + JSON.stringify(c);   // con el usuario: otra cuenta en el mismo móvil sube lo suyo
  if (clave === PP_AM_FICHA.subida) return;
  PP_AMIGOS_SRV.guardaFicha(c).then(r => { if (r.ok) PP_AM_FICHA.subida = clave; });
}
function ppAmFichaBarra(titulo, n, total) {
  const b = ppAmEl('div', 'pp-amf-caja');
  b.append(ppAmEl('small', 'pp-amf-rotulo', tr('{t} {n} / {total}', { t: titulo, n, total })));
  const barra = ppAmEl('div', 'pp-amf-barra'), relleno = ppAmEl('i', '');
  relleno.style.width = PP_AMIGO_FICHA.porcentaje(n, total) + '%';
  barra.appendChild(relleno); b.appendChild(barra);
  return b;
}
function ppAmFichaPinta(t, f, a) {
  t.appendChild(ppAmCara(f.perfil, 96));
  t.appendChild(ppAmEl('p', 'pp-amf-nombre', f.nombre || tr('Alguien')));
  if (!f.cifras) { t.appendChild(ppAmEl('p', 'pp-sub', tr('Todavía no ha subido sus cifras. Le saldrán cuando juegue con la última versión.'))); if (a) t.appendChild(ppAmHojaBotones(a, true)); return; }
  const chips = ppAmEl('div', 'pp-amf-chips');
  chips.append(ppAmEl('span', 'pp-amf-chip', tr('{n} estrellas', { n: f.estrellas })), ppAmEl('span', 'pp-amf-chip', tr('{n} días seguidos', { n: f.dias })));
  t.appendChild(chips);
  t.append(ppAmFichaBarra(tr('Mundos'), Math.min(PP_MUNDOS.length, f.mundo + 1), PP_MUNDOS.length),
    ppAmFichaBarra(tr('Compañeros'), f.companeros, PP_SLIME_IDS.length));
  if (a) t.appendChild(ppAmHojaBotones(a, true));
}
// abre la tarjeta del amigo de ese código; mientras llega, un «un momento»; si falla, su frase amable
function ppAmFichaAbre(a) {
  const t = ppAbre(`<h2>${tr('Perfil')}</h2>`);
  t.classList.add('pp-am', 'pp-amf');
  t.appendChild(ppAmEl('p', 'pp-sub', tr('Un momento…')));
  ppBotonVolver(t, ppVentanaAmigos, { tema: 'amigos' });
  const mio = ++PP_AM_FICHA.pedido;   // si se cierra o se abre otra ventana antes de que llegue, la respuesta no pinta nada
  PP_AMIGOS_SRV.ficha(a.codigo).then(r => {
    const espera = t.querySelector('.pp-sub');
    if (mio !== PP_AM_FICHA.pedido || !espera || !t.isConnected) return;
    espera.remove();
    if (!r.ok) { t.appendChild(ppAmEl('p', 'pp-am-aviso', ppAmAviso(r.motivo))); return; }
    ppAmFichaPinta(t, r, ppAmAmigoDe(a.codigo));
  });
}

;
// Fans of Pop · «TE HA ADELANTADO UN AMIGO», el cartel del camino (adaptador; tarea 384, ADR 224; forma A elegida por Pepins).
// · ppAdelantoActivo(): mientras se prueba, solo en la alfa o en desarrollo.
// · ppAdelantoRevisa(latido): lo llama ppAmigosLatido con cada latido bueno. Compara con la foto guardada (SAVE.amigosFoto) usando las reglas
//   (js/comun/amigos/amigos-adelanta.js). Sin adelanto, guarda la foto nueva. Con uno, lo deja esperando hasta que se vea en el camino; desde ese momento y
//   hasta cerrar Pop la foto ya no cambia, así que los adelantos de después salen la próxima vez que se abra (uno por sesión).
// · ppPintaAdelanto(c, t): lo llama ppPintaMapa al final de cada fotograma. En el modo fácil del camino baja el cartel arriba (cara del amigo,
//   «Ana te ha adelantado», por dónde va y JUGAR), se queda 6 s y se va solo; tocarlo lo cierra y JUGAR abre tu nivel. Al salir guarda la foto.
'use strict';
const PP_ADELANTO_CFG = Object.freeze({ dura: 6, baja: 0.35, x: 20, y: 18, w: 500, h: 96, cara: 64 });
// pendiente: { amigo, foto } esperando al camino; visto: ya salió en esta sesión; desde: t del primer fotograma en pantalla
const PP_ADELANTO = { pendiente: null, visto: false, desde: null, cerrado: false };
const ppAdelantoActivo = () => typeof NUCLEO !== 'undefined' && !!(NUCLEO.alfa || NUCLEO.desarrollo);
function ppAdelantoRevisa(latido) {
  const A = PP_ADELANTO;
  if (!latido || !latido.ok || A.pendiente || A.visto || !ppAdelantoActivo()) return;
  const r = PP_ADELANTA.revisa(SAVE.amigosFoto, latido.amigos, ppAmigosPosicion());
  if (r.adelanto) { A.pendiente = { amigo: r.adelanto, foto: r.foto }; return; }
  if (r.foto && JSON.stringify(r.foto) !== JSON.stringify(SAVE.amigosFoto || null)) { SAVE.amigosFoto = r.foto; ppGuarda(); }
}
// al verse, la foto de ese momento queda guardada: el mismo adelanto no vuelve a salir
function ppAdelantoVisto(t) {
  const A = PP_ADELANTO;
  A.visto = true; A.desde = t;
  SAVE.amigosFoto = A.pendiente.foto; ppGuarda();
}
// 0 escondido arriba, 1 del todo abajo: baja, se queda y sube
function ppAdelantoBajada(pasado) {
  const K = PP_ADELANTO_CFG;
  if (pasado < 0 || pasado > K.dura) return 0;
  return Math.min(1, pasado / K.baja, (K.dura - pasado) / K.baja);
}
function ppAdelantoDibuja(c, a, y) {
  const K = PP_ADELANTO_CFG, cy = y + K.h / 2;
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(K.x, y, K.w, K.h, 26); c.fill();
  c.lineWidth = 5; c.strokeStyle = '#ff5fa8'; c.stroke();
  c.drawImage(ppAmigosMapaCara(ppAmigosMapaPersonaje(a)), K.x + 14, cy - K.cara / 2, K.cara, K.cara);
  const r = PP_AMIGOS_REGLAS.rotuloNivel(a), ancho = 260, tx = K.x + 14 + K.cara + 12 + ancho / 2;
  ppTextoCabe(c, tr('{nombre} te ha adelantado', { nombre: a.nombre || tr('Un amigo') }), tx, cy - 16, 26, ancho, '#c43a84', '#fff');
  ppTextoCabe(c, tr('Va por el mundo {m} · nivel {n}', { m: r.mundo, n: r.nivel }), tx, cy + 18, 20, ancho, '#7a1f4f', '#fff');
  const bx = K.x + K.w - 72;
  c.fillStyle = '#ff3d8b'; c.beginPath(); c.roundRect(bx - 56, cy - 26, 112, 52, 26); c.fill();
  ppTexto(c, tr('JUGAR'), bx, cy + 1, 24, '#fff', 'center', '#b0145a');
  return { x: bx, y: cy };
}
// panel DEV: el primer amigo del latido (o una Ana de prueba) te adelanta un nivel; el cartel sale al volver al camino. La foto guardada no cambia
function ppAdelantoDev() {
  const l = PP_AMIGOS_SRV.ultimo(), yo = ppAmigosPosicion();
  const a = (l && l.amigos && l.amigos[0]) || { codigo: 'DEVPRUEB', nombre: 'Ana', perfil: null };
  const fin = yo.nivel + 1 >= PP_MUNDOS[yo.mundo].niveles, pos = fin ? { mundo: yo.mundo + 1, nivel: 0 } : { mundo: yo.mundo, nivel: yo.nivel + 1 };
  Object.assign(PP_ADELANTO, { pendiente: { amigo: { ...a, ...pos }, foto: SAVE.amigosFoto || null }, visto: false, desde: null, cerrado: false });
  return ppAdelantoActivo() ? 'Vuelve al camino' : 'Solo en la alfa o en desarrollo';
}
function ppPintaAdelanto(c, t) {
  const A = PP_ADELANTO, K = PP_ADELANTO_CFG;
  if (!A.pendiente || A.cerrado || PP_MAPA.dif || !ppAdelantoActivo()) return;
  // con una ventana encima (Amigos, tienda, presentación del mundo) espera: si no, se gastaría sin verse
  if (!A.visto && (!$pp('#pp-modal').hidden || ppPresentaAbierta())) return;
  if (!A.visto) ppAdelantoVisto(t);
  const pasado = t - A.desde;
  if (pasado >= K.dura) { A.cerrado = true; return; }
  const b = ppAdelantoBajada(pasado);
  const y = K.y - (1 - b) * (K.y + K.h + 10);
  const jugar = ppAdelantoDibuja(c, A.pendiente.amigo, y);
  // van delante de los del mapa: el primero que toca el dedo gana (ppMapaArriba)
  PP_BOTONES_MAPA.unshift(
    { caja: [jugar.x - 56, jugar.y - 26, 112, 52], f: () => { A.cerrado = true; ppEntra(); } },
    { caja: [K.x, y, K.w, K.h], f: () => { A.cerrado = true; } });
}

;
// Fans of Pop · COLA DE RETOS DE AMIGOS, lo puro (tarea #145, ADR 189): los retos que llegan en el latido y no se pueden enseñar todavía (estás
// jugando o con otra ventana abierta) esperan aquí. Un reto vale 5 minutos desde que LLEGA (el servidor ya descarta los suyos a los 5 minutos, así
// que de verdad caduca antes): pasado ese tiempo no se enseña. Sin reloj ni DOM: el reloj (ms) lo pasa quien llama. La cola es un array
// congelado de { ok, codigo, nombre, sala, llego } y nunca se modifica: cada función devuelve una nueva. La pantalla está en js/comun/amigos/amigos-reto.js.
'use strict';
const PP_AMIGOS_RETO_COLA = (() => {
  const CADUCA_MS = 5 * 60 * 1000;
  const vacia = () => Object.freeze([]);
  const vivo = (r, ahora) => ahora - r.llego < CADUCA_MS;
  // quita los caducados
  const vigentes = (cola, ahora) => Object.freeze(cola.filter(r => vivo(r, ahora)));
  // suma los retos buenos ({ ok:true, codigo, nombre, sala }) con su hora de llegada; el mismo amigo y sala no se repite
  function anade(cola, retos, ahora) {
    const nueva = [...vigentes(cola, ahora)];
    for (const r of Array.isArray(retos) ? retos : []) {
      if (!r || !r.ok || nueva.some(x => x.codigo === r.codigo && x.sala === r.sala)) continue;
      nueva.push(Object.freeze({ ok: true, codigo: r.codigo, nombre: r.nombre, sala: r.sala, llego: ahora }));
    }
    return Object.freeze(nueva);
  }
  // el siguiente que se puede enseñar (el más antiguo vivo) y lo que queda; sin ninguno, reto null
  function siguiente(cola, ahora) {
    const v = vigentes(cola, ahora);
    return Object.freeze({ reto: v.length ? v[0] : null, resto: Object.freeze(v.slice(1)) });
  }
  return Object.freeze({ CADUCA_MS, vacia, vigentes, anade, siguiente });
})();
if (typeof module !== 'undefined') module.exports = PP_AMIGOS_RETO_COLA;

;
// Fans of Pop · RETAR A UN AMIGO y RETOS RECIBIDOS (tarea #145, ADR 189), sobre los duelos contra gente de js/modos/duelo/pvp.js:
// · ppAmigosRetar(codigo, nombre): desde la hoja de un amigo. Abre una sala (ppPvpAbreSala), le avisa por el servidor (PP_AMIGOS_SRV.retar) y espera
//   con el código y COMPARTIR ENLACE por si el aviso no le llega. Si el aviso falla, la sala sigue abierta y se dice por qué.
// · ppAmigosRetos(lista): los retos que trae el latido (una sola vez cada uno). En la portada o el camino sin ventana abierta sale «¡X te reta!»
//   con ACEPTAR (entra en su sala) y AHORA NO; si no, esperan en la cola (js/comun/amigos/amigos-reto-cola.js, 5 minutos) y salen al volver. Uno a la vez.
// · ppAmigosConocido(s): al empezar un duelo contra gente, apunta a los de la sala como sugeridos (amigos_conocido, con el id numérico de la sala).
'use strict';
const PP_AMR = { cola: PP_AMIGOS_RETO_COLA.vacia(), mira: null, conocida: null };
const PP_AMR_MIRA_MS = 1500;
/* ---------- retar ---------- */
function ppAmigosRetar(codigo, nombre) {
  ppPvpAbreSala(s => {
    const t = ppAbre(`<h2>${tr('Reta a un amigo')}</h2><p class="pp-sub" id="pp-amr-quien"></p><p class="pp-codigo">${s.codigo}</p>
      <p class="pp-sub" id="pp-pvp-estado">${tr('Esperando a que entre')}</p>`);
    $pp('#pp-amr-quien').textContent = tr('Retando a {nombre}…', { nombre });
    t.appendChild(ppBoton(tr('COMPARTIR ENLACE'), 'pp-btn', () => ppPvpComparte(s)));
    t.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-azul', ppAmRetoCancela));
    PP_AMIGOS_SRV.retar(codigo, s.codigo).then(r => {
      const el = $pp('#pp-pvp-estado');
      if (!r.ok && el && PP_PVP.sala === s) el.textContent = AMIGOS.motivoTexto(r.motivo) + ' ' + tr('Pásale el enlace tú.');
    });
  });
}
function ppAmRetoCancela() {
  ppPvpLimpia();
  if (typeof ppVentanaAmigos === 'function') ppVentanaAmigos(); else ppCierra();
}
/* ---------- recibir ---------- */
const ppAmRetoAhora = () => (PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa') && $pp('#pp-modal').hidden;
function ppAmigosRetos(lista) {
  if (!Array.isArray(lista) || !lista.length) return;
  PP_AMR.cola = PP_AMIGOS_RETO_COLA.anade(PP_AMR.cola, lista, Date.now());
  ppAmRetoMira();
}
// enseña el siguiente si se puede; si no, vuelve a mirar en un rato mientras haya alguno en la cola
function ppAmRetoMira() {
  clearTimeout(PP_AMR.mira); PP_AMR.mira = null;
  const { reto, resto } = PP_AMIGOS_RETO_COLA.siguiente(PP_AMR.cola, Date.now());
  if (!reto) { PP_AMR.cola = resto; return; }
  if (ppAmRetoAhora()) { PP_AMR.cola = resto; ppAmRetoVentana(reto); return; }
  PP_AMR.mira = setTimeout(ppAmRetoMira, PP_AMR_MIRA_MS);
}
function ppAmRetoVentana(r) {
  const t = ppAbre(`<h2 id="pp-amr-titulo"></h2><p class="pp-sub">${tr('Entra en su sala y empezáis el duelo.')}</p>`);
  $pp('#pp-amr-titulo').textContent = tr('¡{nombre} te reta a un duelo!', { nombre: r.nombre });
  t.appendChild(ppBoton(tr('ACEPTAR'), 'pp-btn', () => { ppCierra(); ppPvpEntraCodigo(r.sala); }));
  t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', () => { ppCierra(); ppAmRetoMira(); }));
}
/* ---------- sugeridos tras el duelo ---------- */
// una sola vez por sala; el servidor apunta a los demás de la sala como sugeridos (nunca lanza)
function ppAmigosConocido(s) {
  if (!s || !Number.isSafeInteger(s.sala) || PP_AMR.conocida === s.sala) return;
  PP_AMR.conocida = s.sala;
  PP_AMIGOS_SRV.conocido(s.sala);
}

;
// Fans of Pop · PRIMEROS PASOS en el juego (composición; tarea #140): junta las reglas (js/comun/pantallas/primeros-pasos.js) con la partida, la portada,
// el lateral del camino y Lola. Siempre activo y solo en partidas NUEVAS: SAVE.primeros vale 'nueva' en una partida creada desde que
// existe esto y 'vieja' en las de antes (js/comun/partida/guardado.js).
// · ppPrimerosVe(cosa): si se ve ya (duelos, memoria, pase, hucha…). Lo cerrado se pinta apagado, con candado y «Nivel N».
// · ppPrimerosEstreno(): al llegar al camino, Lola estrena lo que se acaba de abrir y da su regalito (una sola cosa cada vez).
'use strict';
// la situación de la partida para las reglas
function ppPrimeros() {
  const nivel = PP_P ? PP_P.nivel : SAVE.run && SAVE.run.v === 2 ? SAVE.run.nivel : 0;
  return { nueva: SAVE.primeros === 'nueva', nivel };
}
// lo ya estrenado sigue abierto aunque se empiece de nuevo (EMPEZAR DE NUEVO vuelve el camino al nivel 1)
const ppPrimerosVe = cosa => PP_PRIMEROS.abierto(PP_CFG.primeros, cosa, ppPrimeros()) || !!(SAVE.estrenos || {})[cosa];
// el nivel g que se está jugando en el camino normal (null fuera de un nivel)
const ppPrimerosG = () => (PP_P && PP_P.T && PP_P.T.d && !PP_P.T.d.dif ? PP_P.T.d.g : null);
// el nivel que se está jugando: ¿quedarse sin toques (o salir a medias) es gratis? (niveles 1 a 3, aún sin ganar: tarea 406)
const ppPrimerosGratis = () => { const d = PP_P && PP_P.T && PP_P.T.d; return !!d && PP_PRIMEROS.sinCorazon(PP_CFG.primeros, ppPrimeros(), d.g, d.dif); };
// ¿la barra de ayudas sale en el nivel T? (los duelos, siempre)
const ppPrimerosAyudas = T => !T.d || PP_PRIMEROS.verAyudas(PP_CFG.primeros, ppPrimeros(), T.d.dif ? null : T.d.g, !!T.nim);
// ¿la explicación k de Lola espera a un nivel más adelante?
const ppPrimerosEspera = k => PP_PRIMEROS.tutoEspera(PP_CFG.primeros, ppPrimeros(), k, ppPrimerosG());
// sin toques en los niveles gratis: se repite sin perder corazón (lo llama ppSinToques)
function ppVentanaSinToquesGratis() {
  const t = ppAbreDerrota(tr('¡Tranquilidad! En los primeros niveles no pierdes corazones.'));   // js/comun/victoria/pantalla-victoria.js
  t.appendChild(ppBoton(tr('¡OTRA VEZ!'), 'pp-btn', ppOtraVez));
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
}
// el botón SIGUIENTE de «¡Nivel superado!»: en los niveles 1 y 2 de una partida nueva, directo al siguiente; si no, al camino (con la
// ficha del siguiente abierta)
function ppPrimerosSiguiente() {
  const d = PP_P && PP_P.T && PP_P.T.d;
  if (d && PP_PRIMEROS.seguido(PP_CFG.primeros, ppPrimeros(), d.g, d.dif)) { ppCierra(); ppEntra(); } else PP_FICHA.siguiente();   // al camino con la ficha del siguiente (js/comun/mundos/ficha-nivel.js, tarea 447)
}
// lo que existe en esta copia del juego: la raid va con su propio flag
const PP_PRIMEROS_HAY = { raid: () => PP_RAID_CAMINO.activa() };
const ppPrimerosHay = cosa => (PP_PRIMEROS_HAY[cosa] ? PP_PRIMEROS_HAY[cosa]() : true);

/* ---------- lo cerrado: apagado, con candado y «Nivel N» ---------- */
const PP_PRIMEROS_PORTADA = { duelos: '#pp-duelo', memoria: '#pp-memoria', ranking: '#pp-ranking', perfil: '#pp-perfil' };
function ppPrimerosCandado(b, cosa) {
  const n = PP_PRIMEROS.nivelDe(PP_CFG.primeros, cosa), cerrado = !ppPrimerosVe(cosa);
  b.classList.toggle('pp-cerrado', cerrado);
  b.classList.toggle('pp-nuevo', !cerrado && (SAVE.estrenos || {})[cosa] === 1);   // estrenado y aún sin tocar: con la manita
  b.querySelectorAll('.pp-candado').forEach(e => e.remove());
  if (cerrado) b.insertAdjacentHTML('beforeend', `<span class="pp-candado"><i></i>${tr('Nivel {n}', { n })}</span>`);
  return cerrado;
}
// la portada: lo que aún no toca, apagado (lo llama ppIrA('titulo'))
function ppPrimerosPortada() {
  for (const [cosa, sel] of Object.entries(PP_PRIMEROS_PORTADA)) { const b = $pp(sel); if (b) ppPrimerosCandado(b, cosa); }
}
// al tocar algo cerrado, Lola dice cuándo se abre; al tocar algo recién estrenado, se le quita la manita. Devuelve si se puede usar.
function ppPrimerosToca(cosa) {
  if (!ppPrimerosVe(cosa)) {
    ppLolaDice(tr('¡Eso se abre al pasar el nivel {n}! Sigue jugando.', { n: PP_PRIMEROS.nivelDe(PP_CFG.primeros, cosa) }));
    return false;
  }
  if ((SAVE.estrenos || {})[cosa] === 1) { SAVE.estrenos[cosa] = 2; ppGuarda(); }
  return true;
}
// un botón del lateral del camino: abierto, como siempre; cerrado, apagado con candado y su nivel
function ppPrimerosLado(b, cosa) {
  const abre = b.onclick;
  b.onclick = ppPrimerosCandado(b, cosa) ? () => { play('select'); ppPrimerosToca(cosa); } : () => { if (ppPrimerosToca(cosa)) { b.classList.remove('pp-nuevo'); if (abre) abre(); } };
  return b;
}

/* ---------- el estreno ---------- */
// Lola dice algo ya traducido, por encima de lo que haya
function ppLolaDice(texto) {
  const frase = { t: texto, ya: true, encima: true };
  PP_LOLA.cola.push(frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
  return frase;
}
// al llegar al camino: estrena lo que toque (una sola cosa). Devuelve true si ya ha salido algo (y no debe salir otra ventana).
function ppPrimerosEstreno() {
  const p = ppPrimeros(), cfg = PP_CFG.primeros;
  SAVE.estrenos = SAVE.estrenos || {};
  let cosa, r = null;
  // lo que se estrena con su propia ventana (regalo, oferta) o con el rescate (equipo) se apunta sin más
  while (!r && (cosa = PP_PRIMEROS.estreno(cfg, p, SAVE.estrenos, ppPrimerosHay))) {
    r = PP_PRIMEROS.regalito(cfg, cosa);
    SAVE.estrenos[cosa] = r ? 1 : 2;   // 1: estrenado y sin tocar (lleva la manita); 2: ya visto
  }
  ppGuarda();
  if (!r) return false;
  const dice = ppLolaDice(tr(r.texto));
  ppPrimerosTrasVale(dice, () => ppPrimerosVuela(r.premio));   // al pulsar ¡VALE!: así se ve la barra de abajo, que Lola tapa
  return true;
}
// espera a que Lola deje de decir `frase` (se pulsó ¡VALE! o se cerró) y entonces llama a `f`
function ppPrimerosTrasVale(frase, f) {
  const mira = setInterval(() => {
    const sigue = PP_LOLA.actual === frase || PP_LOLA.cola.includes(frase);   // aún la dice o le toca después
    if (!sigue) { clearInterval(mira); f(); }
  }, 200);
}
/* ---------- el regalito vuela desde Lola hasta su sitio (Pepins, 19-11-2026) ---------- */
// un punto del lienzo (coordenadas lógicas) como rectángulo de pantalla de `lado`
function ppPrimerosRect(x, y, lado) { const r = PP_CV.getBoundingClientRect(), s = PP_V.sc; return { left: r.left + (x - lado / 2) * s, top: r.top + (y - lado / 2) * s, width: lado * s, height: lado * s }; }
// las monedas van a su contador del mapa (y se suman al llegar); una ayuda, a la barra de abajo, con «+1» y su dibujo
function ppPrimerosVuela(premio) {
  const cuenta = (PP_MAPA.cuentas || [])[1];
  if (!cuenta || PP_PANT.actual !== 'mapa') { ppPrimerosSuma(premio); return; }
  const desde = ppPrimerosRect(80, PP_V.H - 110, 56);   // de donde estaba Lola (abajo a la izquierda): al pulsar ¡VALE! ya se ha ido
  const ayuda = Object.keys(premio.ayudas || {})[0], hasta = ayuda ? ppPrimerosRect(270, PP_V.H - 130, 60) : ppPrimerosRect(cuenta.x, cuenta.y, 34);
  const n = ayuda ? 1 : 6;
  let llegadas = 0;
  const llega = () => { if (llegadas++ === 0) { ppPrimerosSuma(premio); if (ayuda) ppPrimerosMasUno(hasta, ayuda); } play('ppPop', llegadas); };
  for (let k = 0; k < n; k++) ppVicMoneda(desde, hasta, k * 90, llega, ayuda ? 'i-' + ayuda : 'i-moneda');
}
function ppPrimerosSuma(premio) { ppDaPremio(premio); play('ppPremio'); ppPintaLateral(); }
// el «+1» con el dibujo de la ayuda, que sube y se va
function ppPrimerosMasUno(r, ayuda) {
  const e = document.createElement('div'); e.className = 'pp-regalo-mas';
  e.innerHTML = `<b>+1</b>${ppIcono('i-' + ayuda, Math.round(r.width), '#ffd1ec')}`;
  e.style.left = r.left + 'px'; e.style.top = r.top + 'px';
  document.body.appendChild(e); setTimeout(() => e.remove(), 1600);
}

;
// Fans of Pop · INVITAR A CREAR CUENTA en el juego (composición; tarea #155): junta las reglas (js/comun/amigos/cuenta-invitacion.js) con la partida, Lola y la
// ventana de cuenta de core (window.pedirCuenta). Todo va tras el flag 'cuenta-en-pop' (abierto solo en la alfa).
// · ppCuentaAlEstrenar(): al llegar al camino tras un estreno de Lola, espera a que Lola acabe y, si toca, enseña la invitación.
// · ppCuentaAlLlegar(): al llegar al camino sin estreno, enseña la invitación si toca.
// · hook 'compra-exige-cuenta' (core, MONEDAS.compraReal): un invitado no compra hasta tener cuenta. Al volver de Google o del email se retoma.
'use strict';
const ppCuentaActiva = () => NUCLEO.flag('cuenta-en-pop', 'Pop: invitar a crear cuenta en el nivel 5 y pedirla para comprar (tarea #155)', false);
// la situación para las reglas
function ppCuenta() {
  const hay = typeof CUENTA !== 'undefined';
  return { activo: ppCuentaActiva() && hay && !!CUENTA.activa, invitado: hay && !!CUENTA.invitado, nivel: ppPrimeros().nivel, visto: SAVE.cuentaInv || 0 };
}
const PP_CUENTA_TEXTO = {
  primera: '¡Ya llevas 5 niveles! Crea una cuenta y no pierdas nada.',
  recuerdo: '¡Ya vas por el nivel 10! Con una cuenta no pierdes nada. ¿La creamos?',
};
// guardar el progreso: la ventana de cuenta de core (Google o email); al volver con la cuenta lista, un aviso
function ppCuentaGuardar() {
  ppCierra();
  if (typeof window.pedirCuenta === 'function') window.pedirCuenta('Guarda tu partida y juega en otro móvil.', 'pop-cuenta', { titulo: 'GUARDA TU PROGRESO', cancelar: 'MÁS TARDE' });
}
// la invitación: Lola con su globo y dos botones. Se enseña una sola vez cada una (se apunta al abrirla)
function ppCuentaVentana(motivo) {
  SAVE.cuentaInv = PP_CUENTA.trasVer(motivo); ppGuarda();
  const t = ppAbre(`<h2>${tr('¡Guarda tu progreso!')}</h2>`);
  const cara = document.createElement('div'); cara.style.cssText = 'display:flex;justify-content:center'; cara.appendChild(ppMiniatura('sl-lola', 92)); t.appendChild(cara);
  const p = document.createElement('p'); p.textContent = tr(PP_CUENTA_TEXTO[motivo]); t.appendChild(p);
  t.appendChild(ppBoton(tr('GUARDAR MI PROGRESO'), 'pp-btn', ppCuentaGuardar));
  t.appendChild(ppBoton(tr('MÁS TARDE'), 'pp-btn2', ppCierra));
}
// al llegar al camino: si toca, la invitación. Devuelve true si ha salido (y no debe salir otra ventana)
function ppCuentaAlLlegar() {
  const motivo = PP_CUENTA.invita(PP_CFG.cuenta, ppCuenta());
  if (!motivo || PP_PANT.actual !== 'mapa' || !$pp('#pp-modal').hidden || PP_LOLA.actual) return false;
  ppCuentaVentana(motivo);
  return true;
}
// tras un estreno de Lola (que se lleva la llegada al camino): espera a que Lola acabe y a que el regalito llegue, y entonces la invitación
let ppCuentaMirando = false;   // un solo vigilante a la vez
function ppCuentaAlEstrenar() {
  if (ppCuentaMirando || !PP_CUENTA.invita(PP_CFG.cuenta, ppCuenta())) return;
  ppCuentaMirando = true;
  const mira = setInterval(() => {
    if (PP_PANT.actual !== 'mapa') { clearInterval(mira); ppCuentaMirando = false; return; }   // se fue del camino: saldrá la próxima vez
    if (PP_LOLA.actual || PP_LOLA.cola.length) return;
    clearInterval(mira); ppCuentaMirando = false;
    setTimeout(() => ppCuentaAlLlegar(), 1800);
  }, 300);
}
// comprar con dinero real sin cuenta: core pide cuenta antes de nada (devuelve el motivo; vacío = no exige)
hook('compra-exige-cuenta', () => (PP_CUENTA.exigeParaComprar(ppCuenta()) ? 'Para comprar necesitas una cuenta. Así tus compras son tuyas para siempre. Tardas un minuto y no pierdes nada.' : ''));
// al volver con la cuenta lista (el enlace del email o Google recargan la página)
hook('cuenta-vuelta', d => {
  if (d === 'pop-cuenta') toast(tr('¡Cuenta lista! Tu progreso está a salvo.'), true);
  if (d === 'compra') setTimeout(() => { toast(tr('¡Cuenta lista! Ya puedes comprar.'), true); if (typeof ppTienda === 'function') ppTienda(null, 'perlas'); }, 1500);   /* con Pop ya pintado */
});

;
// Fans of Pop · LOS ADORNOS DEL DUELO (dibujo y botones; tarea #41, ADR 130, nodo n8): en la pantalla del duelo (contra el CEO o contra
// gente), la fila de tus pegatinas para lanzar, las pegatinas que vuelan (las tuyas desde abajo y las del rival desde su lado) y el efecto de
// pop de quien revienta (el tuyo y, contra gente, el de tu rival). Las reglas están en js/modos/duelo/adornos-duelo.js (PP_ADORNOS); el perfil, en PP_MI.
'use strict';
const PP_ADN = { vuelan: [], cositas: [], ultimoYo: null, ultimoRival: null, reloj: 0, barra: null };
const PP_ADN_FORMA = Object.freeze({ corazones: 'corazon', estrellas: 'estrella', confeti: 'punto', burbujitas: 'perla' });
const PP_ADN_CONFETI = ['#7ec8ff', '#ffd166', '#ff8cc6', '#7be0a0'];
const ppAdnVisible = () => PP_PANT.actual === 'duelo' && !PP_PANT.pausa && !!PP_DUELO && !PP_DUELO.fin && !ppCortActiva();
/* ---------- la fila de pegatinas (DOM) ---------- */
function ppAdnBarra() {
  if (PP_ADN.barra) return PP_ADN.barra;
  const b = document.createElement('div'); b.id = 'pp-pegatinas'; b.hidden = true;
  $pp('#pp-ui').appendChild(b); PP_ADN.barra = b;
  return b;
}
function ppAdnLlena() {
  const b = ppAdnBarra(); b.textContent = '';
  for (const id of PP_MI.perfil().pegatinas) {
    const d = PP_MI.dato('pegatina', id), m = d && ppPerfilMuestra('pegatina', d, 50); if (!m) continue;
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pp-pegatina'; bt.setAttribute('aria-label', tr('Lanzar pegatina'));
    bt.appendChild(m); bt.onclick = () => ppAdnLanza(id); b.appendChild(bt);
  }
}
// cada fotograma: la fila sale solo en el duelo, en juego y sin la cortinilla delante
function ppAdnMira() {
  if (!PP_ADN.barra) return;
  const ver = ppAdnVisible() && PP_ADN.barra.childElementCount > 0;
  if (PP_ADN.barra.hidden === ver) PP_ADN.barra.hidden = !ver;
}
/* ---------- empezar, lanzar y recibir ---------- */
// al empezar un duelo (contra el CEO o contra gente)
function ppAdnEmpieza() {
  Object.assign(PP_ADN, { vuelan: [], cositas: [], ultimoYo: null, ultimoRival: null });
  ppAdnLlena();
}
function ppAdnLanza(id) {
  if (!ppAdnVisible()) return;
  const r = PP_ADORNOS.lanzar(PP_MI.perfil(), id, PP_ADN.ultimoYo, PP_ADN.reloj);
  if (!r.ok) { if (r.error === 'espera') play('ppDano'); return; }
  PP_ADN.ultimoYo = PP_ADN.reloj; ppAdnVuela(id, -1); play('select'); ppVibra(12);
  const D = PP_DUELO; if (D.pvp && D.pvp.canal) D.pvp.canal.enviar(r.mensaje);
}
// la pegatina que lanza tu rival (js/modos/duelo/pvp.js): solo una de las que lleva de verdad; mientras ves la cortinilla, no se enseña
function ppAdnRecibe(m) {
  const D = PP_DUELO; if (!D || !D.pvp || D.fin || ppCortActiva()) return;
  const r = PP_ADORNOS.recibir(D.pvp.perfil, m, PP_ADN.ultimoRival, PP_ADN.reloj);
  if (!r.ok) return;
  PP_ADN.ultimoRival = PP_ADN.reloj; ppAdnVuela(r.id, 1); ppBoing(0.4);
}
function ppAdnVuela(id, lado) { const d = PP_MI.dato('pegatina', id); if (d) PP_ADN.vuelan.push({ img: d.img, lado, t: 0 }); }
/* ---------- el efecto de pop ---------- */
// `quien` revienta la burbuja `i`: 'yo', 'rival' (persona) o 'ceo'. Con el efecto normal no se añade nada (las gotitas de siempre)
function ppAdnPop(T, i, quien) {
  const D = PP_DUELO, ef = PP_ADORNOS.efectoDe(quien, PP_MI.perfil(), D && D.pvp && D.pvp.perfil), forma = PP_ADN_FORMA[ef];
  if (!forma) return;
  const d = PP_MI.dato('efecto', ef) || {}, [cx, cy] = ppCentro(ppGeom(T.n), i);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + rand(-0.3, 0.3), v = rand(120, 230);
    PP_ADN.cositas.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, t: 0, vida: rand(0.75, 1.05), forma, col: ef === 'confeti' ? PP_ADN_CONFETI[k % 4] : d.color || '#ff8cc6', giro: rand(-4, 4) });
  }
}
/* ---------- avanzar y pintar ---------- */
const PP_ADN_VUELO = 1.8;   // segundos que dura una pegatina en pantalla
function ppAdnAvanza(dt) {
  PP_ADN.reloj += dt;
  for (const v of PP_ADN.vuelan) v.t += dt;
  PP_ADN.vuelan = PP_ADN.vuelan.filter(v => v.t < PP_ADN_VUELO);
  for (const p of PP_ADN.cositas) { p.t += dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  PP_ADN.cositas = PP_ADN.cositas.filter(p => p.t < p.vida);
}
// la pegatina sale de su lado (la tuya desde tu fila, la del rival desde su cara), llega al centro grande, tiembla un poco y se va
function ppAdnPintaVuelo(c, v) {
  const k = Math.min(1, v.t / 0.35), fuera = Math.max(0, (v.t - 1.4) / 0.4), H = PP_V.H;
  const x0 = v.lado < 0 ? 270 : 400, y0 = v.lado < 0 ? H - 70 : 88, x1 = v.lado < 0 ? 200 : 340, y1 = H * 0.36;
  c.save(); c.globalAlpha = 1 - fuera;
  c.translate(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 70);
  c.rotate(v.lado * 0.2 * (1 - k) + Math.sin(v.t * 9) * 0.06 * (1 - fuera));
  ppDibujaEn(c, v.img, 0, 0, 56 + 104 * k + 20 * fuera, true);
  c.restore();
}
function ppAdnPinta(c) {
  for (const p of PP_ADN.cositas) {
    c.save(); c.globalAlpha = 1 - p.t / p.vida; c.translate(p.x, p.y); c.rotate(p.giro * p.t);
    ppPfAdorno(c, p.forma, 0, 0, 32, p.col); c.restore();
  }
  for (const v of PP_ADN.vuelan) ppAdnPintaVuelo(c, v);
}

;
// Fans of Pop · Novedades: lo publicado de esta demo, la versión más nueva primero. La Biblioteca de la raíz lo enseña en su tarjeta
// y en la ventana NOVEDADES. Al publicar un cambio que se note, añade arriba una entrada con su versión (y su inglés en idioma/en-novedades.js).
'use strict';
const NEWS = [
  { v: '0.6.16', real: ["<b>LA TORRE DEL CEO</b>: Lola te cuenta la historia de Microblizz con un capítulo al abrir cada mundo y un final al vencer al CEO.", "<b>COMPAÑEROS CON ATAQUE PROPIO</b>: cada compañero ataca a su manera, con su estela y su golpe.", "<b>PERFIL DE LOS AMIGOS</b>: en la hoja de un amigo, el botón PERFIL enseña sus estrellas, sus días seguidos, sus mundos y sus compañeros."], joke: ["Lola ha empezado a contar la historia y Phony ya ha preguntado tres veces si sale él."] },
  { v: '0.6.15', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.6.14', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.6.13', real: ["<b>MEJORAS POR DENTRO</b>: SIGUIENTE en los primeros niveles solo entra directo la primera vez, y retoques para que Pop vaya más fino."], joke: ["Microblizz ha puesto un letrero de «un momento» y Phony se lo ha leído tres veces seguidas."] },
  { v: '0.6.12', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.6.11', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.6.10', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.6.9', real: ["<b>MEJORAS POR DENTRO</b>: pequeños retoques por dentro para que Pop vaya más fino."], joke: ["Microblizz ha engrasado las burbujas y Phony se ha resbalado en una."] },
  { v: '0.6.8', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.6.7', real: ["<b>MEJORAS POR DENTRO</b>: Pop va más fluido en el móvil: la victoria sin desenfoque y menos efectos a la vez en los duelos."], joke: ["Microblizz ha puesto a dieta a las chispas y Phony ha pedido ración doble."] },
  { v: '0.6.6', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.6.5', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.6.4', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.6.3', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.6.2', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.6.1', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.6.0', real: ["<b>FERIA DEL FINDE</b>: de viernes a domingo, cada nivel que ganes te da tickets (más con tres estrellas o un jefe). Llévalos por el camino de feria con Lola y gana monedas, ayudas, corazones infinitos y dos cofres."], joke: ["Microblizz ha montado una feria en la oficina. Phony lleva desde el viernes en la noria y dice que el lunes ya baja."] },
  { v: '0.5.2', real: ["<b>NIVELES SIN REPETIR</b>: en un mismo mundo ya no salen dos tableros iguales (en el Jardín, el 1 era igual al 3).", "<b>MENÚS MÁS PULIDOS</b>: el botón de pausa pasa arriba a la derecha y no tapa nada, las monedas y las perlas ya no se montan, y las barras de volumen y el Pase estrenan colores de Pop."], joke: ["Phony ha encontrado a la tortuga que faltaba en el Fondo del mar. Llevaba dos semanas llegando."] },
  { v: '0.5.1', real: ["<b>PRESENTACIÓN DE LOS DUELOS</b>: antes de cada jefe y de cada duelo sale una tarjeta muy mona sobre el fondo del mundo, con Lola contra su rival, una sintonía propia y «Así se gana» paso a paso. Empiezas cuando pulsas ¡A JUGAR!", "Ahora se dice <b>«haz pop»</b> en todo el juego."], joke: ["Microblizz ha prohibido decir «revienta» en la oficina y Phony se ha pasado la mañana diciendo «haz pop» a la grapadora."] },
  { v: '0.5.0', real: ["<b>CUATRO MUNDOS MÁS</b>: el Bosque de hadas, el Fondo del mar, el Jardín de cerezos y el Espacio, con burbujas cohete, burbujeantes y pétalos, cuatro amigos nuevos y el CEO espacial de jefe final.", "Modo <b>PESADILLA</b> en cada mundo, con el fondo rojo: cada toque le da la vuelta a las burbujas y las hundidas vuelven a subir."], joke: ["Microblizz ha llevado las burbujas al Espacio. Phony ha preguntado si allí se oye el ¡pop!"] },
  { v: '0.4.0', real: ["<b>DUELOS EN EL CAMINO</b>: los niveles difíciles y los jefes son ahora duelos por turnos contra el rival de cada mundo. ¡Pierde quien haga pop en la última burbuja!", "<b>DUELOS CONTRA GENTE</b>: busca un rival al azar o reta a un amigo con un código. Y un <b>RANKING MUNDIAL</b> de estrellas, modo difícil, Memoria y duelos.", "<b>AYUDAS Y TIENDA</b>: martillo, bomba, +3 toques, deshacer y la pista de Lola; regalo diario, Pase de Pop, hucha de perlas, racha de victorias, cuatro amigos nuevos y bandejas de colores.", "<b>CUATRO MUNDOS MÁS</b>: el Bosque de hadas, el Fondo del mar, el Jardín de cerezos y el Espacio, con burbujas cohete, burbujeantes y pétalos, cuatro amigos nuevos y el CEO espacial de jefe final.", "Modo <b>PESADILLA</b> en cada mundo, con el fondo rojo: cada toque le da la vuelta a las burbujas y las hundidas vuelven a subir.", "Botón <b>OPCIONES</b> en la portada (sonido, vibración y pixel art) y un tablero de portada que cambia de forma."], joke: ["El CEO ha puesto una hucha en Fans of Pop. Dice que es para que ahorres. Las perlas, eso sí, se las queda él hasta que pagues por romperla."] },
  { v: '0.3.0', real: ["<b>CUATRO MUNDOS NUEVOS</b>: la Heladería (burbujas de hielo), la Playa (conchas), la Feria (triples con cereza) y el Reino de las nubes, cada uno con sus formas de burbujas (concha, pez, pelota, cucurucho, nube…) y tableros de hasta 6x6.", "<b>MODO MEMORIA</b> nuevo, nuevo logo «POP» en la portada, y la dificultad sube mundo a mundo: cada vez tienes menos toques de margen. Ganar al último jefe ya no borra tu camino."], joke: ["Microblizz ha abierto una Heladería en Fans of Pop. Phony ha preguntado si al helado se le puede hacer pop. Se puede."] },
  { v: '0.2.0', real: ["<b>MUNDOS</b>: el Jardín y la Pastelería, 20 niveles cada uno con un <b>jefe</b> al final. Los niveles van de fácil a difícil y uno de cada cinco es un reto.", "<b>Burbujas de verdad</b>: lo que haces pop se queda hundido. Haz pop en todas antes de que se acaben los toques; las <b>burbujas con nata</b> necesitan dos golpes.", "<b>Corazones, monedas y cofres</b>: si fallas pierdes un corazón y vuelve uno cada 30 minutos. Las monedas llenan los corazones o compran un <b>hueco más</b> en el equipo. Y al ganar a un jefe, su mundo se abre en <b>difícil</b>, de noche.", "<b>Duelo contra el CEO</b>: el duelo de verdad por turnos; pierde quien haga pop en la última burbuja. Y si te quedas sin toques, puedes seguir con un anuncio o con <b>perlas</b>."], joke: ["El CEO ha cambiado las reglas de las burbujas: ahora lo que hace pop se queda hundido. Dice que es «para ahorrar en burbujas»."] },
  { v: '0.1.0', real: ["<b>FANS OF POP</b>, demo nueva: haz pop en las burbujas de un tablero gigante para <b>rescatar a los amigos</b> atrapados dentro.", "Un <b>camino de 15 niveles</b> hasta el CEO, <b>Lola te enseña a jugar</b>, amigos que te echan una mano, combos, tres estrellas por nivel y opción de <b>pixel art</b> o dibujos lisos."], joke: ["Microblizz quiso patentar el «pop». Phony patentó el «plop» un segundo antes."] },
];
