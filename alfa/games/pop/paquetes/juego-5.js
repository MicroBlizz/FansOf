// Fans Of · paquete games/pop/paquetes/juego-5.js (construir, ADR 276): 69 archivos; la tabla de líneas va en games/pop/paquetes/juego-5.js.lineas.json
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
// congelado de { ok, codigo, nombre, sala, llego } y nunca se modifica: cada función devuelve una nueva. La pantalla está en js/modos/duelo/amigos-reto.js.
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
//   con ACEPTAR (entra en su sala) y AHORA NO; si no, esperan en la cola (js/modos/duelo/amigos-reto-cola.js, 5 minutos) y salen al volver. Uno a la vez.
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
// lo que existe en esta copia del juego: un modo con su propio flag (la raid) lo dice con su `activa` (js/comun/pantallas/modos.js); lo demás, siempre
const ppPrimerosHay = cosa => (PP_MODOS.tiene(cosa, 'activa') ? !!PP_MODOS.pide(cosa, 'activa') : true);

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
// pop de quien revienta (el tuyo y, contra gente, el de tu rival). Las reglas están en js/comun/nim/adornos-duelo.js (PP_ADORNOS); el perfil, en PP_MI.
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
  { v: '0.6.17', real: ["<b>MEJORAS POR DENTRO</b>: Pop tiene su código mejor ordenado por dentro para que siga yendo fino."], joke: ["Microblizz ha ordenado los cajones de Pop y Phony ha encontrado tres burbujas perdidas."] },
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

;
// Fans of Pop · utilidades del panel DEV (31-10-2026, Daniel: «dinero ficticio para comprar las cosas del juego y probar los packs»).
// El panel DEV de core (core/js/sistema/desarrollo.js) solo existe en la alfa y en localhost, nunca en la web publicada: lo que se
// toca aquí es solo para probar. Incluye las COMPRAS DE PRUEBA: con ellas encendidas, los packs con euros (ofertas, perlas, hucha y
// pase) se dan sin cobrar nada (el interruptor SAVE.devCompras; lo leen ppCompraDePrueba, en js/comun/partida/entorno.js, la tienda y las ofertas).
// Las PERLAS de los botones «+100» y «+1000» (tarea #120, ADR 146): con cuenta de probador (rol alfa) y el monedero de Pop abierto las suma
// el servidor (PP_SRV.regala → PROBADOR.regalo) y son de verdad, las mismas que da el bloque «Probador» de core; sin cuenta, sin rol, sin
// monedero son de prueba, solo de este navegador. Si el servidor falla, se avisa y no se suma nada.
'use strict';
// Los botones van en grupos (tarea 503): cada utilidad es un grupo plegable de la pestaña «Este juego» del panel DEV, con su `resumen` y sus `atajos`
// (la fila fija de arriba). ppDevHaz envuelve cada acción: la hace, guarda y refresca el juego, y devuelve el aviso. Los textos de los botones
// siguen en español (es una herramienta de desarrollo); los títulos de grupo y los atajos nuevos llevan su inglés (idioma/en-dev.js), que traduce el panel al pintarlos.
const ppDevHaz = f => async () => { const aviso = await f(); ppGuarda(); ppRefrescaTodo(); return aviso; };
const ppDevAtajo = (texto, f) => ({ texto, hazlo: ppDevHaz(f) });
const ppDevAcc = {   // las acciones que usan un botón y, a veces, un atajo
  perlas: n => async () => ppDevPerlas(await PP_SRV.regala(n), n),
  corazones: () => { SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); },
  paseMas: () => ppPaseSuma(30),   // el pase lleva sus puntos aparte (SAVE.pase.p2)
  mundos: () => { if (!PP_P && !ppSigueCamino()) ppNuevaRuta(); PP_P.nivel = PP_TOTAL_NIVELES; PP_P.pendientes = []; ppGuardaCamino(); },
  companeros: () => ppColeGuarda(PP_COLE.todosAlMaximo(ppCole())),   // 5 estrellas y casillas al tope (Pepins, 25-11-2026)
};
// pinta botones en filas de `caja`: cada fila es una lista de [texto, accion]; el estado (si lo hay) se pone al día tras cada pulsación
function ppDevBotones(caja, filas, alTocar) {
  for (const fila of filas) {
    const d = document.createElement('div'); d.className = 'fila'; caja.append(d);
    for (const [txt, f] of fila) d.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: async () => { const aviso = await ppDevHaz(f)(); if (alTocar) alTocar(aviso); } }));
  }
}
const UTILIDADES_JUEGO = [{ titulo: 'Dinero y vidas', resumen: () => `${tr('Perlas')} ${SAVE.perlas || 0} · ${tr('Monedas')} ${SAVE.monedas} · ${tr('Corazones')} ${ppVidas()}`,
  atajos: [ppDevAtajo('+1000 perlas', ppDevAcc.perlas(1000)), ppDevAtajo('Llenar corazones', ppDevAcc.corazones)],
  pinta(caja) {
    const estado = Object.assign(document.createElement('p'), { textContent: ppDevEstado(), style: 'margin:4px 0;color:#9fd4e6' });
    caja.append(estado);
    const perlas = n => async () => { estado.textContent = tr('Pidiendo las perlas…'); return ppDevPerlas(await PP_SRV.regala(n), n); };
    ppDevBotones(caja, [
      [['+100 perlas', perlas(100)], ['+1000 perlas', perlas(1000)], ['+1000 monedas', () => { SAVE.monedas += 1000; }], ['+10000 monedas', () => { SAVE.monedas += 10000; }]],
      [['+5 de cada ayuda', () => { for (const k in PP_CFG.ayudas) ppDaAyuda(k, 5); }], ['Llenar corazones', ppDevAcc.corazones],
        ['Quitar corazones', () => { SAVE.vidas = 0; SAVE.vidaT = Date.now(); SAVE.infinitas = 0; }], ['Infinitos 1 h', () => ppDaInfinitas(60)]],
    ], aviso => { estado.textContent = (aviso ? aviso + ' · ' : '') + ppDevEstado(); });
    caja.append(Object.assign(document.createElement('p'), { textContent: tr('Perlas: con cuenta de probador y el monedero de Pop abierto las suma el servidor y son de verdad (como las del bloque «Probador»); si no, son de prueba y solo valen en este navegador.'), style: 'margin:4px 0;color:#9fd4e6' }));
  } }, { titulo: 'Tienda y ofertas', resumen: () => tr('Compras de prueba:') + ' ' + (SAVE.devCompras ? tr('SÍ') : tr('NO')),
  pinta(caja) {
    const pinta = () => {
      caja.innerHTML = '';
      ppDevBotones(caja, [[[(SAVE.devCompras ? '● ' : '') + tr('Compras con euros DE PRUEBA'), () => { SAVE.devCompras = !SAVE.devCompras; }],
        ['Volver a ver las ofertas', () => { SAVE.compras = {}; SAVE.vistoBienvenida = false; SAVE.atascoDia = ''; SAVE.regaloDia = ''; if (typeof PP_PASE_VISTO !== 'undefined') PP_PASE_VISTO.regalo = false; }],
        ['Hucha llena', () => { SAVE.hucha = PP_CFG.hucha.max; }]]], () => pinta());
    };
    pinta();
  } }, { titulo: 'Pase y regalos', resumen: () => tr('Pase premium:') + ' ' + (SAVE.pase && SAVE.pase.premium ? tr('SÍ') : tr('NO')),
  atajos: [ppDevAtajo('Pase +30', ppDevAcc.paseMas)],
  pinta(caja) {
    ppDevBotones(caja, [
      [['Pase: +30 puntos', ppDevAcc.paseMas], ['Pase premium sí/no', () => { const P = ppPaseAlDia(); P.premium = !P.premium; }],
        ['Todas las bandejas', () => { SAVE.bandejas = {}; for (const B of PP_BANDEJAS) SAVE.bandejas[B.id] = true; }], ['Racha al tope', () => { SAVE.racha = PP_CFG.racha.max; }]],
      [['Regalo: pasa 1 día', () => ppDevRegalo(1)], ['Regalo: falto 1 día', () => ppDevRegalo(2)], ['Regalo: falto 2 días', () => ppDevRegalo(3)],
        ['Regalo: de cero', () => { SAVE.diasSeguidos = null; SAVE.regaloDia = ''; PP_PASE_VISTO.regalo = false; }], ['Amigos: te adelanta uno', ppAdelantoDev]],
    ]);
  } }, { titulo: 'Mundos y compañeros', resumen: () => (SAVE.devCopiaCamino ? tr('Hay copia del camino guardada') : ''),
  atajos: [ppDevAtajo('Abrir todos los mundos', ppDevAcc.mundos), ppDevAtajo('Compañeros al máximo', ppDevAcc.companeros)],
  pinta(caja) {
    const pinta = () => {
      caja.innerHTML = '';
      ppDevBotones(caja, [
        [['Abrir todos los mundos', ppDevAcc.mundos], ['Abrir todas las pesadillas', ppDevPesadillas]],   // Pepins, 26-11-2026
        [[(SAVE.devCopiaCamino ? '● ' : '') + tr('Ponerme en el jefe del Jardín'), ppDevAlJefe], ['Devolver mi partida', ppDevDevuelve]],
        [['Burbuja arcoíris: compañero nuevo', () => ppDevBurbuja(true)], ['Burbuja arcoíris: repetido', () => ppDevBurbuja(false)]],   // tarea #329: para probar el duelo por un escondido
        [['Todos los compañeros al máximo', ppDevAcc.companeros]],
        [[(PP_YOSHI.probando() ? '● ' : '') + tr('Ver el camino de la región 2 (prueba)'), ppDevCaminoPrueba]],   // tarea 152, B7: el arte de Yoshi de la región 2
      ], () => pinta());
    };
    pinta();
  } }, { titulo: 'Feria del finde', pinta(caja) {
  // finge el día moviendo solo la hora que lee la pantalla (ppFeriaAhora en js/comun/feria/feria-pantalla.js); el dominio no se toca
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#9fd4e6' });
  const pinta = () => { estado.textContent = `${tr('Hora de la feria:')} ${ppFeriaAhora().toLocaleString()} · ${tr('tickets')} ${SAVE.feria && SAVE.feria.estado ? SAVE.feria.estado.tickets : '-'}`; };
  const d = document.createElement('div'); d.className = 'fila';
  const boton = (txt, f) => d.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: () => { f(); ppGuarda(); ppRefrescaTodo(); pinta(); if (PP_PANT.actual === 'mapa') ppFeriaAlLlegar(); } }));
  boton('Viernes', () => ppFeriaDevDia(0, 10));
  boton('Domingo 22:00', () => ppFeriaDevDia(2, 22));
  boton('Lunes', () => ppFeriaDevDia(3, 10));
  boton('Hora real', () => { SAVE.devFeria = 0; });
  boton('+10 tickets', () => { const r = SAVE.feria && SAVE.feria.estado && PP_FERIA.suma(SAVE.feria.estado, 10); if (r && r.ok) SAVE.feria.estado = r.estado; });
  boton('Borrar la feria', () => { SAVE.feria = null; });
  caja.append(estado, d); pinta();
} }];
// pinta el camino que estés viendo con el arte de la región 2, solo en esta pestaña (js/comun/dibujo/yoshi-nuevo.js): cada toque pasa al siguiente mundo de la región 2 (11, 12... 20) y, tras el 20, vuelve al camino de siempre
function ppDevCaminoPrueba() {
  const lista = PP_YOSHI.enPrueba, i = lista.indexOf(PP_YOSHI.probando());
  PP_YOSHI.probar(i + 1 < lista.length ? lista[i + 1] : null);
  const n = lista.indexOf(PP_YOSHI.probando());
  return n < 0 ? tr('Camino de siempre') : tr('Ve al camino: sale con el arte del mundo') + ' ' + (11 + n);
}
// la burbuja arcoíris sale en el próximo nivel normal con un compañero escondido que falta (o con un repetido); js/comun/coleccion/escondidos-juego.js
function ppDevBurbuja(nuevo) {
  const tiene = ppCole().tiene, id = nuevo ? PP_ESC.ids().find(x => !(x in tiene)) : Object.keys(tiene)[0];
  if (!id) return tr('Ya tienes todos los escondidos');
  ppEscGuardado().pend = { sale: true, az: [0, 0.5, 0.5], dev: id };
  return `${tr('En el próximo nivel normal (no tutorial ni duelo) sale')} ${id}`;
}
// pone la hora de la feria en el día `dias` tras el viernes de este finde (o del siguiente, de lunes a jueves) a las `hora`:00
function ppFeriaDevDia(dias, hora) {
  const hoy = new Date(), desdeViernes = (hoy.getDay() + 2) % 7, alViernes = desdeViernes < 3 ? -desdeViernes : 7 - desdeViernes;
  SAVE.devFeria = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + alViernes + dias, hora) - hoy;
}
// lo que dice el panel tras pedir perlas: de dónde han salido, o por qué no han llegado
const ppDevPerlas = (r, n) => (!r.ok ? PROBADOR.texto(r.error) : `+${n} ${tr('perlas')} ${r.prueba ? tr('de prueba (solo en este navegador)') : tr('de verdad (servidor)')}`);
// los botones «Regalo: …» del panel: mueven el día apuntado, cierran el panel y abren ya el regalo de hoy, para ver al momento qué toca
// (Pepins, 25-11-2026, tarea 383: antes había que volver al camino o tocar el botón Regalo, y parecía que no hacía nada)
function ppDevRegalo(n) {
  ppRegaloDevPasan(n); PP_PASE_VISTO.regalo = true;   // ya se enseña aquí: al volver al camino no sale otra vez
  const panel = document.getElementById('dev-panel');   // el panel de core (como en Pets): se cierra para que se vea la ventana
  if (panel) panel.hidden = true;
  ppVentanaRegalo();
}
const ppDevEstado = () => `${tr('Perlas')} ${SAVE.perlas || 0} · ${tr('Monedas')} ${SAVE.monedas} · ${tr('Corazones')} ${ppVidas()} · ${tr('Compras de prueba:')} ${SAVE.devCompras ? tr('SÍ') : tr('NO')}`;
// probar «ABRIR MUNDO 2» (tarea #95) sin perder el camino: guarda una copia (solo la primera vez) y deja el camino en el jefe del Jardín, sin fallos
function ppDevAlJefe() {
  if (PP_P && PP_P.T) return tr('Sal antes del nivel');
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();
  if (!SAVE.devCopiaCamino) { const { T, ...resto } = PP_P; SAVE.devCopiaCamino = JSON.parse(JSON.stringify(resto)); }
  const g = ppInicioMundo(1) - 1;
  PP_P.nivel = g; PP_P.pendientes = [];
  if (SAVE.fallos) delete SAVE.fallos[ppPrefijo(0) + g];
  ppGuardaCamino();
  return tr('Camino en el jefe del Jardín (copia guardada)');
}
// todos los niveles de pesadilla de todos los mundos, para jugar el que quieras (Pepins, 26-11-2026): la pesadilla se abre al ganar el
// difícil entero (ppPesAbierta en js/comun/partida/partida.js), así que se dan por pasados el camino, los difíciles y las pesadillas. Lo ya avanzado
// no baja
function ppDevPesadillas() {
  if (PP_P && PP_P.T) return tr('Sal antes del nivel');
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();
  PP_P.nivel = PP_TOTAL_NIVELES; PP_P.pendientes = []; PP_P.pes = PP_P.pes || {};
  PP_MUNDOS.forEach((M, m) => { PP_P.dif[m] = Math.max(PP_P.dif[m] || 0, M.niveles); PP_P.pes[m] = Math.max(PP_P.pes[m] || 0, M.niveles); });
  ppGuardaCamino();
  return tr('Todas las pesadillas abiertas');
}
// vuelve el camino de la copia; las perlas y lo demás no se tocan
function ppDevDevuelve() {
  if (PP_P && PP_P.T) return tr('Sal antes del nivel');
  if (!SAVE.devCopiaCamino) return tr('No hay copia guardada');
  SAVE.run = SAVE.devCopiaCamino; SAVE.devCopiaCamino = null;
  PP_P = null; ppSigueCamino();
  return tr('Partida devuelta');
}

;
// Fans of Pop · RAID, el tablero compartido (dominio puro, tarea 448): 512x512 burbujas guardadas en bits (1 = viva), partidas en 256 trozos
// de 32x32. Aquí solo las reglas: crear lleno, ¿viva?, reventar, el toque en cruz (la burbuja y sus 4 vecinas), trozos para la red,
// conteos, aplicar una lista de cambios del servidor y la fase final. Sin reloj, azar, SAVE, DOM ni lectura de PP_CFG (las cifras entran por parámetro).
//
// FORMATO (el servidor lo copia tal cual): el tablero es un Uint8Array de 32768 bytes. Los bits van ORDENADOS POR TROZO, para que cada trozo
// sea una tira de 128 bytes seguidos: trozo = (y>>5)*16 + (x>>5); bit = trozo*1024 + (y&31)*32 + (x&31); byte = bit>>3, máscara = 1<<(bit&7)
// (el bit 0 de cada byte es el de menor índice). Un trozo = bytes [trozo*128, trozo*128+128). Por la red un trozo viaja como base64 estándar
// con relleno «=» (172 caracteres) o como Uint8Array de 128 bytes. Un cambio es un par [x, y] de burbuja reventada.
'use strict';
const PP_RAID_TABLERO = (() => {
  const LADO = 512;
  const TROZO = 32;                          // lado de un trozo
  const TROZOS_LADO = LADO / TROZO;          // 16
  const TROZOS = TROZOS_LADO * TROZOS_LADO;  // 256
  const BITS_TROZO = TROZO * TROZO;          // 1024
  const BYTES_TROZO = BITS_TROZO / 8;        // 128
  const BYTES = TROZOS * BYTES_TROZO;        // 32768
  const TOTAL = LADO * LADO;                 // 262144
  const CRUZ = Object.freeze([[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]);   // el toque: la casilla, arriba, abajo, izquierda y derecha
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const BITS_A_1 = (() => { const t = new Uint8Array(256); for (let i = 1; i < 256; i++) t[i] = t[i >> 1] + (i & 1); return t; })();

  const dentro = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < LADO && y < LADO;
  const trozoDe = (x, y) => (y >> 5) * TROZOS_LADO + (x >> 5);
  const bitDe = (x, y) => trozoDe(x, y) * BITS_TROZO + (y & 31) * TROZO + (x & 31);
  const trozoValido = n => Number.isInteger(n) && n >= 0 && n < TROZOS;

  function crear() { return new Uint8Array(BYTES).fill(0xFF); }
  function viva(t, x, y) {
    if (!dentro(x, y)) return false;
    const b = bitDe(x, y);
    return (t[b >> 3] & (1 << (b & 7))) !== 0;
  }
  // revienta una casilla; true si estaba viva (y ya no), false si estaba vacía o fuera
  function reventar(t, x, y) {
    if (!viva(t, x, y)) return false;
    const b = bitDe(x, y);
    t[b >> 3] &= ~(1 << (b & 7));
    return true;
  }
  // el toque en (x,y): revienta la casilla y sus 4 vecinas que sigan vivas y dentro; devuelve las que reventó de verdad (0 a 5)
  function toque(t, x, y) {
    const reventadas = [];
    if (!dentro(x, y)) return { reventadas, valor: 0 };
    for (const [dx, dy] of CRUZ) if (reventar(t, x + dx, y + dy)) reventadas.push([x + dx, y + dy]);
    return { reventadas, valor: reventadas.length };
  }
  // los cambios que llegan del servidor: [[x, y], ...] reventadas; devuelve cuántas cambiaron aquí de verdad
  function aplicar(t, cambios) {
    let n = 0;
    for (const c of cambios) if (Array.isArray(c) && reventar(t, c[0], c[1])) n++;
    return n;
  }

  function contarBytes(t, desde, hasta) {
    let n = 0;
    for (let i = desde; i < hasta; i++) n += BITS_A_1[t[i]];
    return n;
  }
  function contarTrozo(t, n) { return trozoValido(n) ? contarBytes(t, n * BYTES_TROZO, (n + 1) * BYTES_TROZO) : 0; }
  function contarVivas(t) { return contarBytes(t, 0, BYTES); }
  function vivasPorTrozo(t) { return Array.from({ length: TROZOS }, (_, n) => contarTrozo(t, n)); }

  // «quedan pocas»: vivas <= umbral del total (quien llama pasa PP_CFG.raid.faseFinal); ahí sale el jefe CEO
  function faseFinal(vivas, total, umbral) { return total > 0 && vivas <= total * umbral; }

  // ---- trozos para la red ----
  function bytesTrozo(t, n) { return trozoValido(n) ? t.slice(n * BYTES_TROZO, (n + 1) * BYTES_TROZO) : null; }
  function ponerTrozo(t, n, bytes) {
    if (!trozoValido(n)) return { ok: false, motivo: 'trozo_invalido' };
    if (!bytes || bytes.length !== BYTES_TROZO) return { ok: false, motivo: 'bytes_invalidos' };
    t.set(bytes, n * BYTES_TROZO);
    return { ok: true };
  }
  function aBase64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const v = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
      const quedan = bytes.length - i;
      s += ABC[v >> 18] + ABC[(v >> 12) & 63] + (quedan > 1 ? ABC[(v >> 6) & 63] : '=') + (quedan > 2 ? ABC[v & 63] : '=');
    }
    return s;
  }
  // base64 a bytes; null si no es base64 válido con relleno
  function deBase64(txt) {
    if (typeof txt !== 'string' || txt.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(txt)) return null;
    const relleno = txt.endsWith('==') ? 2 : txt.endsWith('=') ? 1 : 0;
    const out = new Uint8Array(txt.length / 4 * 3 - relleno);
    let k = 0;
    for (let i = 0; i < txt.length; i += 4) {
      const v = [0, 1, 2, 3].reduce((a, j) => (a << 6) | Math.max(0, ABC.indexOf(txt[i + j])), 0);
      for (let j = 0; j < 3 && k < out.length; j++) out[k++] = (v >> (16 - 8 * j)) & 255;
    }
    return out;
  }
  function trozoABase64(t, n) { const b = bytesTrozo(t, n); return b ? aBase64(b) : null; }
  function ponerTrozoBase64(t, n, txt) {
    const b = deBase64(txt);
    return b ? ponerTrozo(t, n, b) : { ok: false, motivo: 'base64_invalido' };
  }

  return Object.freeze({
    LADO, TROZO, TROZOS_LADO, TROZOS, BYTES_TROZO, BYTES, TOTAL,
    crear, dentro, viva, reventar, toque, aplicar, trozoDe, bitDe,
    contarVivas, contarTrozo, vivasPorTrozo, faseFinal,
    bytesTrozo, ponerTrozo, aBase64, deBase64, trozoABase64, ponerTrozoBase64,
  });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_TABLERO;

;
// Fans of Pop · RAID, el depósito de toques que se recarga (dominio puro, tarea 448). Estado { toques, desde }: `toques` son los que había
// en el instante `desde` (ms); cada `cadaMs` gana uno más hasta `capacidad` (con meter() puede pasar de ahí: entonces no se recarga). Todas las funciones reciben `ahora` en ms: nada lee el reloj.
// cfg = { capacidad, cadaMs } (las cifras viven en PP_CFG.raid.deposito y entran por parámetro).
'use strict';
const PP_RAID_DEPOSITO = (() => {
  const nuevo = (cfg, ahora) => ({ toques: cfg.capacidad, desde: ahora });   // un jugador nuevo empieza con el depósito lleno
  const ganados = (e, ahora, cfg) => Math.floor(Math.max(0, ahora - e.desde) / cfg.cadaMs);

  // cuántos toques tiene en `ahora` (la recarga tiene tope en la capacidad; meter() puede dejarlo por encima)
  function toquesAhora(e, ahora, cfg) {
    if (e.toques >= cfg.capacidad) return e.toques;   // lleno, o por encima con los «+3 toques»: no se recarga hasta bajar de la capacidad
    return Math.min(cfg.capacidad, e.toques + ganados(e, ahora, cfg));
  }
  // gasta n toques: { ok:true, estado } o { ok:false, motivo, toques }. Si estaba lleno, el reloj de recarga arranca ahora;
  // si no, se conserva el trozo de espera que ya llevaba.
  function gastar(e, n, ahora, cfg) {
    if (!Number.isInteger(n) || n < 1) return { ok: false, motivo: 'cantidad_invalida', toques: toquesAhora(e, ahora, cfg) };
    const hay = toquesAhora(e, ahora, cfg);
    if (n > hay) return { ok: false, motivo: 'sin_toques', toques: hay };
    const desde = hay >= cfg.capacidad ? ahora : e.desde + (hay - e.toques) * cfg.cadaMs;
    return { ok: true, estado: { toques: hay - n, desde } };
  }
  // ms que faltan para el siguiente toque; 0 si está lleno
  function faltaMs(e, ahora, cfg) {
    if (toquesAhora(e, ahora, cfg) >= cfg.capacidad) return 0;
    const espera = Math.max(0, ahora - e.desde) % cfg.cadaMs;
    return cfg.cadaMs - espera;
  }
  // mete n toques de golpe (el objeto «+3 toques»), aunque pase de la capacidad: { ok:true, estado } o { ok:false, motivo, toques }.
  // Si queda por debajo de la capacidad conserva la espera que llevaba; si no, el reloj de recarga arrancará al volver a bajar.
  function meter(e, n, ahora, cfg) {
    const hay = toquesAhora(e, ahora, cfg);
    if (!Number.isInteger(n) || n < 1) return { ok: false, motivo: 'cantidad_invalida', toques: hay };
    const desde = hay + n >= cfg.capacidad ? ahora : e.desde + (hay - e.toques) * cfg.cadaMs;
    return { ok: true, estado: { toques: hay + n, desde } };
  }
  return Object.freeze({ nuevo, toquesAhora, gastar, meter, faltaMs });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_DEPOSITO;

;
// Fans of Pop · RAID, los premios (dominio puro, tarea 448): el escalón de un jugador según su CUENTA y su premio final, con un extra si la raid se
// vació. La CUENTA es lo que cobra el servidor: burbujas reventadas + golpes al jefe (cada golpe cuenta como una burbuja). cfg = { escalones:
// [{ desde, monedas, perlas, marco, ayudas? }, ...] de menor a mayor (ayudas = { martillo: 2, ... }, tarea 497), extraVaciada: fracción de monedas extra }. El jefe CEO y su premio son de otro nodo.
// Cobrarlo (perlas por el monedero del servidor, idempotente) es del servidor; cuándo hay algo que cobrar lo dice porCobrar.
'use strict';
const PP_RAID_PREMIOS = (() => {
  // el escalón más alto que alcanza con `cuenta`: { nivel (1 = el primero), desde, monedas, perlas, marco }, o null si la cuenta no llega al primero
  function escalon(cuenta, cfg) {
    let nivel = 0;
    cfg.escalones.forEach((e, i) => { if (cuenta >= e.desde) nivel = i + 1; });
    return nivel ? { nivel, ...cfg.escalones[nivel - 1] } : null;
  }
  // premio final: su escalón; si la raid se vació, además las monedas extra (monedas del escalón * extraVaciada, hacia abajo)
  function premioFinal(cuenta, vaciada, cfg) {
    const e = escalon(cuenta, cfg);
    if (!e) return { nivel: 0, monedasBase: 0, extra: 0, monedas: 0, perlas: 0, marco: false, ayudas: {} };
    const extra = vaciada ? Math.floor(e.monedas * cfg.extraVaciada) : 0;
    return { nivel: e.nivel, monedasBase: e.monedas, extra, monedas: e.monedas + extra, perlas: e.perlas, marco: !!e.marco, ayudas: { ...(e.ayudas || {}) } };
  }
  // el siguiente escalón que aún no alcanza: { desde, monedas, perlas, marco, faltan, parte } (parte = de 0 a 1, lo andado desde el escalón
  // anterior), o null si ya está en el más alto
  function siguiente(cuenta, cfg) {
    const i = cfg.escalones.findIndex(e => cuenta < e.desde);
    if (i < 0) return null;
    const e = cfg.escalones[i], antes = i ? cfg.escalones[i - 1].desde : 0;
    return { ...e, faltan: e.desde - cuenta, parte: Math.max(0, Math.min(1, (cuenta - antes) / (e.desde - antes))) };
  }
  // LA BARRA DE PARADAS y la tabla de premios (tarea 489, Pepins 30-11-2026): cada escalón con su estado ('ok' si ya lo tienes, 'siguiente' el
  // que toca, con faltan y parte, y 'falta' los demás) y `relleno` (de 0 a 1): lo pintado de una barra con las paradas a la misma distancia (la
  // primera al principio y la última al final), no a escala, para que 1 y 5.000 quepan juntos. Sin el primero, 0; con todos, 1. `pos`: por dónde
  // vas contando paradas (0 = en la primera, 1,5 = a mitad entre la segunda y la tercera; antes de la primera, negativo).
  function paradas(cuenta, cfg) {
    const n = cfg.escalones.length, sig = siguiente(cuenta, cfg), nivel = sig ? cfg.escalones.findIndex(e => cuenta < e.desde) : n;
    const estadoDe = i => i < nivel ? { estado: 'ok' } : i === nivel ? { estado: 'siguiente', faltan: sig.faltan, parte: sig.parte } : { estado: 'falta' };
    // marcoNuevo: el primer escalón que da el marco (los de después lo repiten: el marco es uno solo y no se dice en cada uno)
    const lista = cfg.escalones.map((e, i) => ({ nivel: i + 1, ...e, marcoNuevo: !!e.marco && !(i && cfg.escalones[i - 1].marco), ...estadoDe(i) }));
    const pos = nivel - 1 + (sig ? sig.parte : 0);
    const relleno = !nivel ? 0 : n < 2 || !sig ? 1 : pos / (n - 1);
    return { lista, relleno, pos };
  }
  // el TRAMO de la barra del pie (tarea 489, Pepins 01-12-2026: con unos 20 escalones no caben todos): `n` paradas seguidas, con la siguiente
  // en la segunda o tercera (al principio y al final, las primeras o las últimas), y lo pintado dentro de ese tramo. Con n o menos, todas.
  function tramo(p, n) {
    const largo = p.lista.length;
    if (largo <= n) return { lista: p.lista, relleno: p.relleno };
    const i = p.lista.findIndex(e => e.estado === 'siguiente'), donde = i < 0 ? largo : i;
    const desde = Math.max(0, Math.min(largo - n, donde - 2));
    return { lista: p.lista.slice(desde, desde + n), relleno: Math.max(0, Math.min(1, (p.pos - desde) / (n - 1))) };
  }
  // ¿tiene esta raid un premio que cobrar? `s` = su estado: acabada (se venció al jefe o pasó la semana) y con algo en la cuenta del jugador
  const porCobrar = s => !!s && !!(s.acabada || s.vaciada) && !!s.yo && s.yo.burbujas + s.yo.golpes > 0;
  // LA SUPERBOMBA como premio (tarea 460, Pepins 29-11-2026; todo en el móvil, el servidor no interviene): 1 de cada `cadaCofres` cofres de la
  // raid (por su índice en la semilla), una al llegar a cada cifra de `escalones` y otra en cada racha de `rachas`. cfg = PP_CFG.raid.superbomba
  // índice de cada cofre en su semilla: Map de clave (y * lado + x) a su número (0, 1, 2...). `lista` es la de PP_RAID_COFRES.generar
  const indicesCofres = (lista, lado) => new Map(lista.map((c, i) => [c.y * lado + c.x, i]));
  // ¿este cofre (su índice en la semilla) da además una superbomba? Uno de cada `cadaCofres`: el primero, el noveno...
  const cofreDaSuperbomba = (indice, cfg) => Number.isInteger(indice) && indice >= 0 && indice % cfg.cadaCofres === 0;
  // los hitos de `lista` alcanzados con `valor` que aún no se han dado (`dados`: los ya dados en esta raid), de menor a mayor
  const hitosNuevos = (valor, dados, lista) => lista.filter(h => valor >= h && !dados.includes(h));
  const escalonesSuperbomba = (cuenta, dados, cfg) => hitosNuevos(cuenta, dados, cfg.escalones);   // cuenta = burbujas + golpes
  const rachasSuperbomba = (racha, dados, cfg) => hitosNuevos(racha, dados, cfg.rachas);
  return Object.freeze({ escalon, premioFinal, siguiente, paradas, tramo, porCobrar, indicesCofres, cofreDaSuperbomba, escalonesSuperbomba, rachasSuperbomba });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PREMIOS;

;
// Fans of Pop · RAID, los cofres escondidos (dominio puro, tarea 448): sus posiciones y monedas salen de una SEMILLA entera que guarda el servidor
// y reparte a todos los clientes. El servidor NO repite este algoritmo: solo guarda la semilla; el móvil pinta los cofres y los paga (las monedas de
// Pop viven solo en el móvil). cfg = { cantidad, min, max, lado, zona? }; `zona` = { x, y, lado } limita el reparto a un cuadrado del tablero (la
// raid de prueba de la alfa); sin zona, todo el tablero. Una cfg mal formada lanza Error (fallo de programación). ALGORITMO EXACTO:
//  1) generador mulberry32 sobre enteros de 32 bits: a = semilla|0; cada paso: a = (a + 0x6D2B79F5)|0; t = imul(a ^ (a>>>15), 1|a);
//     t = (t + imul(t ^ (t>>>7), 61|t)) ^ t; devuelve (t ^ (t>>>14))>>>0 (un entero sin signo de 32 bits);
//  2) por cada cofre, en orden: se sacan dos números, x = zona.x + n1 mod zona.lado, y = zona.y + n2 mod zona.lado; si esa casilla ya tiene cofre
//     se repite el par (todo el par) hasta que sea nueva; luego se saca un tercero y monedas = min + (n3 mod (max - min + 1)).
'use strict';
const PP_RAID_COFRES = (() => {
  function mulberry32(semilla) {
    let a = semilla | 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return (t ^ (t >>> 14)) >>> 0;
    };
  }
  const clave = (x, y, lado) => y * lado + x;
  const ent = Number.isInteger;

  // la zona de reparto (por defecto, todo el tablero); lanza Error si cfg no vale
  function zonaDe(cfg) {
    const { cantidad, min, max, lado } = cfg;
    if (![cantidad, min, max, lado].every(ent)) throw new Error('cofres: cantidad, min, max y lado deben ser enteros');
    if (cantidad < 0 || lado < 1 || min > max) throw new Error('cofres: cantidad, lado o rango de monedas imposibles');
    const z = cfg.zona || { x: 0, y: 0, lado };
    comprobarZona(z, lado);
    if (cantidad > z.lado * z.lado) throw new Error('cofres: la zona tiene menos casillas que cofres');
    return z;
  }
  function comprobarZona(z, lado) {
    if (![z.x, z.y, z.lado].every(ent) || z.x < 0 || z.y < 0 || z.lado < 1) throw new Error('cofres: la zona debe ser { x, y, lado } enteros');
    if (z.x + z.lado > lado || z.y + z.lado > lado) throw new Error('cofres: la zona no cabe en el tablero');
  }

  // la lista [{ x, y, monedas }, ...] de una semilla
  function generar(semilla, cfg) {
    const z = zonaDe(cfg);
    const sig = mulberry32(semilla);
    const vistas = new Set();
    const lista = [];
    while (lista.length < cfg.cantidad) {
      const x = z.x + sig() % z.lado, y = z.y + sig() % z.lado;
      if (vistas.has(clave(x, y, cfg.lado))) continue;
      vistas.add(clave(x, y, cfg.lado));
      lista.push({ x, y, monedas: cfg.min + (sig() % (cfg.max - cfg.min + 1)) });
    }
    return lista;
  }
  // el índice de consulta rápida de una lista
  function indexar(lista, lado) { return new Map(lista.map(c => [clave(c.x, c.y, lado), c.monedas])); }
  const hayCofre = (indice, x, y, lado) => indice.has(clave(x, y, lado));
  const monedasEn = (indice, x, y, lado) => indice.get(clave(x, y, lado)) || 0;
  return Object.freeze({ mulberry32, generar, indexar, hayCofre, monedasEn });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_COFRES;

;
// Fans of Pop · RAID, las BURBUJAS DOBLES (dominio puro, tarea 448, nodo n8; Pepins 28-11-2026: «más difícil»): en algunas zonas del tablero las
// burbujas necesitan DOS pops: el primero las deja «tocadas» y el segundo hace pop de verdad. Sin reloj, azar, SAVE ni DOM.
// · QUÉ ZONAS: cada trozo de 32x32 es doble o no según la SEMILLA de la raid, con el mismo generador de los cofres (mulberry32). ALGORITMO EXACTO
//   (el servidor lo repite en _pop_raid_doble, servidor/208-pop-raid-objetos.sql): se sacan 256 números seguidos de mulberry32(semilla), uno por
//   trozo en orden (0 a 255); el trozo es doble si su número mod `cada` es 0 (`cada` = PP_CFG.raid.dobles.cada: uno de cada 3).
// · LAS TOCADAS van en otro tablero de bits con el MISMO formato que PP_RAID_TABLERO (1 = ya recibió su primer pop), así que un trozo de tocadas
//   viaja igual que uno de vivas (128 bytes, base64). El bit se queda puesto aunque la burbuja ya no esté.
// · pop(): UN pop sobre una casilla. Vale igual para un toque, una bomba o un martillo: cada uno cuenta como un pop en cada burbuja que alcanza.
// Depende de PP_RAID_TABLERO y PP_RAID_COFRES (se cargan antes).
'use strict';
const PP_RAID_DOBLES = (() => {
  const T = PP_RAID_TABLERO;

  // qué trozos son zona doble: un Uint8Array de 256 (1 = doble). Una `cada` que no vale lanza Error (fallo de programación).
  function zonas(semilla, cada) {
    if (!Number.isInteger(cada) || cada < 1) throw new Error('dobles: `cada` debe ser un entero de 1 o más');
    const sig = PP_RAID_COFRES.mulberry32(semilla);
    return Uint8Array.from({ length: T.TROZOS }, () => (sig() % cada === 0 ? 1 : 0));
  }
  const sinZonas = () => new Uint8Array(T.TROZOS);
  const esZona = (z, x, y) => T.dentro(x, y) && z[T.trozoDe(x, y)] === 1;

  const crear = () => new Uint8Array(T.BYTES);        // el tablero de tocadas, vacío
  const tocada = (toc, x, y) => T.viva(toc, x, y);    // mismo formato de bits que las vivas
  function marcar(toc, x, y) {
    const b = T.bitDe(x, y);
    toc[b >> 3] |= 1 << (b & 7);
  }
  // cuántos pops aguanta aún la casilla: 0 (no hay burbuja), 1 (normal, o doble ya tocada) o 2 (doble entera)
  function aguante(tab, toc, z, x, y) {
    if (!T.viva(tab, x, y)) return 0;
    return esZona(z, x, y) && !tocada(toc, x, y) ? 2 : 1;
  }
  // un pop en (x, y): 'reventada' (ya no está), 'tocada' (era doble entera: le queda uno) o 'nada'
  function pop(tab, toc, z, x, y) {
    const a = aguante(tab, toc, z, x, y);
    if (a === 2) { marcar(toc, x, y); return 'tocada'; }
    if (a === 1) { T.reventar(tab, x, y); return 'reventada'; }
    return 'nada';
  }
  // un pop por cada casilla de la lista [[x, y], ...] (si una sale dos veces, recibe dos): { reventadas, tocadas }. `tocadas` = las que se
  // quedan tocadas al final (una doble con dos pops en la misma lista ha hecho pop: va solo en `reventadas`, no en las dos)
  function aplica(tab, toc, z, celdas) {
    const reventadas = [], tocadas = [];
    for (const [x, y] of celdas) {
      const q = pop(tab, toc, z, x, y);
      if (q === 'reventada') reventadas.push([x, y]);
      else if (q === 'tocada') tocadas.push([x, y]);
    }
    const hecho = new Set(reventadas.map(p => p.join()));
    return { reventadas, tocadas: tocadas.filter(p => !hecho.has(p.join())) };
  }
  return Object.freeze({ zonas, sinZonas, esZona, crear, tocada, marcar, aguante, pop, aplica });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_DOBLES;

;
// Fans of Pop · RAID, los OBJETOS (dominio puro, tarea 448, nodo n8; Pepins 28-11-2026; la superbomba, tarea 460, Pepins 29-11-2026): las ayudas
// que valen en la raid y qué casillas alcanza cada cosa que se hace en el tablero. Sin reloj, azar, SAVE ni DOM; las cifras entran por parámetro
// (cfg = PP_CFG.raid.objetos).
// · 'toques3': mete cfg.toques3 toques en el depósito (PP_RAID_DEPOSITO.meter), aunque esté lleno.
// · 'bomba': un pop en cada burbuja de un cuadrado de cfg.bomba de lado centrado en la casilla; no gasta toque.
// · 'martillo': un pop en cada burbuja de una fila de cfg.martillo de ancho centrada en la casilla; no gasta toque. Contra el jefe CEO (sin
//   casilla) le quita cfg.martilloJefe de vida.
// · 'superbomba' (solo raid): un pop en cada burbuja de un CÍRCULO de radio cfg.superbomba alrededor de la casilla (dx² + dy² <= radio²; con
//   radio 10 son 317 casillas); no gasta toque, y da cfg.superbombaPops pops en cada una: las burbujas dobles hacen pop del todo, sin dejar la
//   crema (Pepins, 29-11-2026). Contra el jefe CEO le quita cfg.superbombaJefe de vida.
// · El TOPE: el servidor no sabe cuántos objetos tiene el jugador (el inventario vive en el móvil), así que cada jugador puede usar como mucho
//   un tope de cada tipo por raid: cfg.tope para todos, salvo los que tengan el suyo en cfg.topes (la superbomba). topes(cfg, vistos) da la tabla.
//   ANUNCIOS (tarea 495, Pepins 01-12-2026): cada anuncio visto (vistos = { bomba: n, ... }) sube el tope de ese tipo en huecosDe(cfg, k) (cfg.huecos[k],
//   si no cfg.hueco), hasta cfg.anuncios[k] anuncios por raid, y desde la tarea 532 regala regaloDe(cfg, k) objetos (cfg.regalo; la superbomba, ninguno); anunciosQuedan(cfg, vistos, k) dice cuántos le faltan por ver. Lo que sube es solo el tope: lo usado sigue contándose aparte.
//   Pasarse es un resultado con nombre ('tope_objetos'), no un error, y solo se salta ese objeto (admite).
// · POR LA RED un objeto viaja como lista: ['toques3'], ['bomba', x, y], ['martillo', x, y], ['superbomba', x, y], o ['martillo'] y
//   ['superbomba'] (al jefe).
// Depende de PP_RAID_TABLERO (se carga antes).
'use strict';
const PP_RAID_OBJETOS = (() => {
  const T = PP_RAID_TABLERO;
  const TIPOS = Object.freeze(['toques3', 'bomba', 'martillo', 'superbomba']);
  const AL_JEFE = Object.freeze({ martillo: 'martilloJefe', superbomba: 'superbombaJefe' });   // los que valen contra el jefe y su cifra
  const CRUZ = Object.freeze([[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]);   // el toque de siempre: la casilla y sus 4 vecinas
  const dentro = lista => lista.filter(([x, y]) => T.dentro(x, y));
  const desde = (centro, largo) => centro - Math.floor((largo - 1) / 2);

  const cruz = (x, y) => dentro(CRUZ.map(([dx, dy]) => [x + dx, y + dy]));
  function cuadrado(x, y, lado) {
    const lista = [];
    for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) lista.push([desde(x, lado) + i, desde(y, lado) + j]);
    return dentro(lista);
  }
  const fila = (x, y, ancho) => dentro(Array.from({ length: ancho }, (_, i) => [desde(x, ancho) + i, y]));
  function circulo(x, y, radio) {
    const lista = [];
    for (let dy = -radio; dy <= radio; dy++) for (let dx = -radio; dx <= radio; dx++) if (dx * dx + dy * dy <= radio * radio) lista.push([x + dx, y + dy]);
    return dentro(lista);
  }
  // las casillas que alcanza una acción { k: 'toque' | 'bomba' | 'martillo' | 'superbomba', x, y } (las que caen dentro del tablero)
  function celdas(a, cfg) {
    if (!T.dentro(a.x, a.y)) return [];
    if (a.k === 'bomba') return cuadrado(a.x, a.y, cfg.bomba);
    if (a.k === 'martillo') return fila(a.x, a.y, cfg.martillo);
    if (a.k === 'superbomba') return circulo(a.x, a.y, cfg.superbomba);
    return cruz(a.x, a.y);
  }

  // los pops que da una acción: una lista de casillas en la que cada casilla sale tantas veces como pops recibe (PP_RAID_DOBLES.aplica los
  // cuenta). Todo da uno, salvo la superbomba, que da cfg.superbombaPops
  function golpes(a, cfg) {
    const c = celdas(a, cfg), n = a.k === 'superbomba' ? cfg.superbombaPops : 1;
    if (!Number.isInteger(n) || n < 1) throw new Error('superbombaPops tiene que ser un entero de 1 o más');   // fallo de programación (cfg mal hecha)
    return n === 1 ? c : c.flatMap(p => Array(n).fill(p));
  }

  const cero = () => Object.fromEntries(TIPOS.map(k => [k, 0]));
  // cuántos hay de cada tipo en una lista de tipos (lo que no es un objeto no cuenta)
  function cuenta(tipos) {
    const c = cero();
    for (const k of tipos) if (TIPOS.includes(k)) c[k]++;
    return c;
  }
  // la suma tipo a tipo; lo que falte en a o en b cuenta 0 (un estado de un servidor de antes no trae la superbomba)
  const suma = (a, b) => Object.fromEntries(TIPOS.map(k => [k, (a[k] || 0) + (b[k] || 0)]));
  const hay = c => TIPOS.some(k => (c[k] || 0) > 0);
  // el tope de cada tipo: cfg.tope, salvo los que tienen el suyo en cfg.topes
  // más los anuncios vistos (`vistos`, como mucho cfg.anuncios[k] de cada tipo)
  const maxAnuncios = (cfg, k) => (cfg.anuncios || {})[k] || 0;
  // los huecos que da cada anuncio visto de ese tipo: cfg.huecos[k], si no cfg.hueco, si no 1
  const huecosDe = (cfg, k) => (cfg.huecos || {})[k] ?? cfg.hueco ?? 1;
  const topes = (cfg, vistos = {}) => Object.fromEntries(TIPOS.map(k =>
    [k, ((cfg.topes && cfg.topes[k]) ?? cfg.tope) + Math.min((vistos || {})[k] || 0, maxAnuncios(cfg, k)) * huecosDe(cfg, k)]));
  // los objetos de ese tipo que regala cada anuncio (tarea 532, Pepins 03-12-2026): cfg.regalo[k], si no 0 (la superbomba no se regala)
  const regaloDe = (cfg, k) => (cfg.regalo || {})[k] || 0;
  // los anuncios que aún puede ver el jugador para ese tipo
  const anunciosQuedan = (cfg, vistos, k) => Math.max(0, maxAnuncios(cfg, k) - ((vistos || {})[k] || 0));
  // `tope` es la tabla de topes(cfg) o un número que vale para todos
  const topeDe = (tope, k) => (typeof tope === 'number' ? tope : tope[k]);
  // ¿caben `nuevos` encima de los `usados` sin pasar del tope de cada tipo?
  function cabe(usados, nuevos, tope) {
    return TIPOS.every(k => (usados[k] || 0) + (nuevos[k] || 0) <= topeDe(tope, k)) ? { ok: true } : { ok: false, motivo: 'tope_objetos' };
  }
  // qué objetos de la lista entran, en orden, sin pasar del tope de cada tipo encima de los `usados`: { si: [...], no: [[objeto, 'tope_objetos'], ...] }.
  // Lo que no entra se salta solo: el resto de la tanda vale igual (servidor/208, PP_RAID_SERVIDOR_LOCAL)
  function admite(usados, objetos, tope) {
    const c = { ...cero(), ...usados }, si = [], no = [];
    for (const o of objetos) {
      if (c[o[0]] + 1 > topeDe(tope, o[0])) { no.push([o, 'tope_objetos']); continue; }
      c[o[0]]++;
      si.push(o);
    }
    return { si, no };
  }
  // ¿es un objeto bien formado tal y como viaja por la red?
  function valido(o) {
    if (!Array.isArray(o) || !TIPOS.includes(o[0])) return false;
    if (o.length === 1) return o[0] === 'toques3' || o[0] in AL_JEFE;
    return o.length === 3 && o[0] !== 'toques3' && T.dentro(o[1], o[2]);
  }
  const alJefe = o => o.length === 1 && o[0] in AL_JEFE;
  // la vida que quita al jefe un objeto lanzado contra él (0 si no es de los que valen contra el jefe)
  const danoJefe = (o, cfg) => (alJefe(o) ? cfg[AL_JEFE[o[0]]] : 0);

  return Object.freeze({ TIPOS, celdas, golpes, cero, cuenta, suma, hay, topes, huecosDe, regaloDe, anunciosQuedan, cabe, admite, valido, alJefe, danoJefe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_OBJETOS;

;
// Fans of Pop · RAID, la semana (dominio puro, tarea 448): la raid dura de lunes a domingo en hora de España (Europe/Madrid), como el ranking
// de combos (ADR 234), y su id es la fecha de su lunes 'AAAA-MM-DD'. Quien llama calcula el día de hoy en Madrid y lo pasa; aquí no hay
// reloj ni zonas horarias. El instante exacto del fin lo da el servidor (finMs); el dominio solo calcula lo que queda.
// `lunes` repite la lógica de PP_COMBOS_R.lunes (js/comun/combos/combo-reglas.js) porque los archivos de la raid se pueden cargar sin combo-reglas; el test comprueba que dan lo mismo.
'use strict';
const PP_RAID_SEMANA = (() => {
  const DIA = /^\d{4}-\d{2}-\d{2}$/;
  const diaValido = d => typeof d === 'string' && DIA.test(d) && !Number.isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().startsWith(d);

  // el lunes de la semana de un día; `atras` semanas antes. null si el día no es válido.
  function lunes(dia, atras = 0) {
    if (!diaValido(dia)) return null;
    const d = new Date(dia + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) - 7 * atras);
    return d.toISOString().slice(0, 10);
  }
  // el id de la semana de un día = su lunes
  const id = dia => lunes(dia);
  // ¿es la raid de esta semana? (el día cae en la semana de ese id)
  const esDeLaSemana = (idRaid, dia) => idRaid !== null && lunes(dia) === idRaid;
  // ms que quedan hasta el fin (que da el servidor); nunca negativo
  const queda = (finMs, ahoraMs) => Math.max(0, finMs - ahoraMs);
  // unos ms partidos en { dias, horas, minutos, segundos } (hacia arriba al segundo), para escribir «Quedan 3 d 4 h»
  function partes(ms) {
    const s = Math.ceil(Math.max(0, ms) / 1000);
    return { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24, minutos: Math.floor(s / 60) % 60, segundos: s % 60 };
  }
  return Object.freeze({ diaValido, lunes, id, esDeLaSemana, queda, partes });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SEMANA;

;
// Fans of Pop · RAID, la cámara (dominio puro, tarea 448, nodo n4): las cuentas para mirar un tablero de 512x512 burbujas por una ventana del móvil.
// · cámara = { x, y, z }: (x, y) es el punto del tablero (en burbujas, con decimales) que queda en el centro de la ventana; z = píxeles por burbuja.
// · vista  = { x, y, w, h }: la ventana en píxeles de diseño. · zona = { x, y, lado }: el trozo del tablero que se puede mirar (todo, o el bloque
//   de la raid de prueba). Nada se cambia en el sitio: cada función devuelve una cámara nueva. Sin reloj, azar, DOM ni PP_CFG.
'use strict';
const PP_RAID_CAMARA = (() => {
  const TROZO = 32, TROZOS_LADO = 16, LADO = 512;
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));

  // el zoom más lejano: la zona entera cabe a lo ancho y a lo alto
  const zMin = (vista, zona) => Math.min(vista.w, vista.h) / zona.lado;
  // centra un eje: si la ventana ve más que la zona, al centro de la zona; si no, sin salirse
  function eje(c, medio, desde, lado) {
    if (medio * 2 >= lado) return desde + lado / 2;
    return entre(c, desde + medio, desde + lado - medio);
  }
  // deja la cámara dentro de lo permitido: zoom entre el más lejano y zMax, y sin enseñar nada de fuera de la zona si se puede evitar
  function limita(cam, vista, zona, zMax) {
    const z = entre(cam.z, zMin(vista, zona), Math.max(zMax, zMin(vista, zona)));
    return Object.freeze({
      x: eje(cam.x, vista.w / z / 2, zona.x, zona.lado),
      y: eje(cam.y, vista.h / z / 2, zona.y, zona.lado),
      z,
    });
  }
  // la cámara que enseña la zona entera
  const entera = (vista, zona) => Object.freeze({ x: zona.x + zona.lado / 2, y: zona.y + zona.lado / 2, z: zMin(vista, zona) });
  // arrastrar: el dedo se mueve (dx, dy) píxeles y el tablero le sigue
  const mueve = (cam, dx, dy) => Object.freeze({ x: cam.x - dx / cam.z, y: cam.y - dy / cam.z, z: cam.z });
  // del píxel (px, py) de la pantalla al punto del tablero (con decimales)
  function aTablero(cam, vista, px, py) {
    return [cam.x + (px - vista.x - vista.w / 2) / cam.z, cam.y + (py - vista.y - vista.h / 2) / cam.z];
  }
  // del punto del tablero al píxel de la pantalla
  function aPantalla(cam, vista, bx, by) {
    return [vista.x + vista.w / 2 + (bx - cam.x) * cam.z, vista.y + vista.h / 2 + (by - cam.y) * cam.z];
  }
  // la burbuja que hay bajo el píxel: [x, y] enteros, o null si cae fuera de la zona o de la ventana
  function celdaEn(cam, vista, zona, px, py) {
    if (px < vista.x || py < vista.y || px >= vista.x + vista.w || py >= vista.y + vista.h) return null;
    const [bx, by] = aTablero(cam, vista, px, py);
    const x = Math.floor(bx), y = Math.floor(by);
    if (x < zona.x || y < zona.y || x >= zona.x + zona.lado || y >= zona.y + zona.lado) return null;
    return [x, y];
  }
  // cambia el zoom a `z` dejando quieto el punto del tablero que hay bajo el píxel (px, py): acercar donde se toca o se pellizca
  function zoomEn(cam, vista, px, py, z) {
    const [bx, by] = aTablero(cam, vista, px, py);
    return Object.freeze({ x: bx - (px - vista.x - vista.w / 2) / z, y: by - (py - vista.y - vista.h / 2) / z, z });
  }
  // las burbujas a la vista, recortadas a la zona: { x0, y0, x1, y1 } con x1 e y1 sin incluir
  function visibles(cam, vista, zona) {
    const mw = vista.w / cam.z / 2, mh = vista.h / cam.z / 2;
    return Object.freeze({
      x0: entre(Math.floor(cam.x - mw), zona.x, zona.x + zona.lado),
      y0: entre(Math.floor(cam.y - mh), zona.y, zona.y + zona.lado),
      x1: entre(Math.ceil(cam.x + mw), zona.x, zona.x + zona.lado),
      y1: entre(Math.ceil(cam.y + mh), zona.y, zona.y + zona.lado),
    });
  }
  // los trozos de 32x32 que pisa un rectángulo de burbujas, de menor a mayor
  function trozos(r) {
    const ids = [];
    if (r.x1 <= r.x0 || r.y1 <= r.y0) return ids;
    for (let ty = r.y0 >> 5; ty <= (r.y1 - 1) >> 5; ty++) for (let tx = r.x0 >> 5; tx <= (r.x1 - 1) >> 5; tx++) ids.push(ty * TROZOS_LADO + tx);
    return ids;
  }
  // los trozos de una zona entera
  const trozosDeZona = zona => trozos({ x0: zona.x, y0: zona.y, x1: zona.x + zona.lado, y1: zona.y + zona.lado });
  // un paso de una cámara a otra (k de 0 a 1), para los acercamientos animados
  const mezcla = (a, b, k) => Object.freeze({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z * Math.pow(b.z / a.z, k) });
  // el VISTAZO de la superbomba (tarea 460): adónde vuelve la cámara cuando acabe. Si ya había uno, al mismo sitio que ese (una segunda
  // superbomba no cambia la vuelta); si la cámara iba camino de algún sitio (`anim`), a ese destino, no a un fotograma a medias
  const vuelveA = (cam, anim, previo) => (previo ? previo.vuelve : anim ? anim.a : cam);
  // pasa `dt` segundos del vistazo `v` = { vuelve, queda } (la cuenta solo corre con la cámara quieta, `quieta`): { vistazo, vuelta } con
  // `vuelta` = la cámara a la que volver ya (o null) y `vistazo` = lo que queda (null si se acabó)
  function cuentaVistazo(v, quieta, dt) {
    if (!v || !quieta) return { vistazo: v, vuelta: null };
    const queda = v.queda - dt;
    return queda > 0 ? { vistazo: { vuelve: v.vuelve, queda }, vuelta: null } : { vistazo: null, vuelta: v.vuelve };
  }

  return Object.freeze({ TROZO, LADO, zMin, limita, entera, mueve, aTablero, aPantalla, celdaEn, zoomEn, visibles, trozos, trozosDeZona, mezcla, vuelveA, cuentaVistazo });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CAMARA;

;
// Fans of Pop · RAID, el «zumo» de reventar (dominio puro, tarea 448, nodo n4): la RACHA de toques seguidos y lo que suena y se ve con ella.
// Una racha = toques buenos con menos de `ventanaMs` entre uno y el siguiente. Estado = { n, t } (cuántos lleva y cuándo fue el último, en ms).
// El reloj entra por parámetro. Nada de PP_CFG ni DOM.
'use strict';
const PP_RAID_ZUMO = (() => {
  const VENTANA_MS = 1400;
  // la escala del plop: cada toque de la racha sube un escalón (pentatónica, dos octavas) y luego se queda arriba
  const ESCALA = Object.freeze([1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3, 3.333, 4]);
  const HITOS = Object.freeze([5, 10, 20, 30, 50, 75, 100]);
  const nueva = () => Object.freeze({ n: 0, t: -Infinity });

  // un toque bueno a la hora `ahora`: la racha sigue si llega a tiempo; si no, empieza en 1
  function toque(e, ahora, ventanaMs = VENTANA_MS) {
    return Object.freeze({ n: ahora - e.t <= ventanaMs ? e.n + 1 : 1, t: ahora });
  }
  // cuánto lleva la racha AHORA (0 si ya se pasó el tiempo)
  const viva = (e, ahora, ventanaMs = VENTANA_MS) => (ahora - e.t <= ventanaMs ? e.n : 0);
  // lo que le queda de vida, de 1 (recién tocada) a 0 (se acabó): para la barrita del letrero
  const resto = (e, ahora, ventanaMs = VENTANA_MS) => Math.max(0, Math.min(1, 1 - (ahora - e.t) / ventanaMs));
  // la nota del plop del toque número n de la racha (multiplica la frecuencia base)
  const nota = n => ESCALA[Math.min(ESCALA.length - 1, Math.max(0, n - 1))];
  // ¿este número de racha merece fiesta (chat, CEO, letrero grande)?
  const esHito = n => HITOS.includes(n);

  return Object.freeze({ VENTANA_MS, nueva, toque, viva, resto, nota, esHito });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ZUMO;

;
// Fans of Pop · RAID, el jefe CEO con carácter (dominio puro, tarea 448, nodo n4; Pepins 28-11-2026: «asomado toda la semana»). Dice de qué HUMOR
// está según cómo va la raid y qué FRASE suelta en cada momento. Los textos van en español (la pantalla los pasa por tr()); su inglés, en
// idioma/en-raid.js. El azar entra por parámetro (una función que da un número de 0 a 1).
'use strict';
const PP_RAID_CEO = (() => {
  // de más tranquilo a peor: chulo → molesto → nervioso → furioso → pelea (baja a pelear, con su barra de vida) → vencido; `gana` = se acabó el
  // tiempo sin vaciar el tablero
  const HUMORES = Object.freeze(['chulo', 'molesto', 'nervioso', 'furioso', 'pelea', 'vencido', 'gana']);
  const FRASES = Object.freeze({
    chulo: ['Esas burbujas son de la empresa.', 'Tocad, tocad. Tengo más de doscientas mil.', 'Ni entre todos me hacéis cosquillas.', 'Cada burbuja lleva mi firma. Y mi factura.'],
    molesto: ['¿Quién os ha dado permiso para hacer pop ahí?', 'Eso que suena es mi presupuesto.', 'Voy a convocar una reunión sobre esto.', 'Os estoy apuntando en una hoja de cálculo.'],
    nervioso: ['¡Parad! ¡Que eso cuenta como activo!', 'A ver, hablemos. ¿Queréis una pegatina?', '¡Seguridad! ¿Dónde está seguridad?', 'Esto no estaba en la previsión del trimestre.'],
    furioso: ['¡MIS BURBUJAS!', '¡Os pienso descontar cada plop de la nómina!', '¡Como quede una sola, es mía!', '¡Que alguien apague los móviles de esta gente!'],
    pelea: ['¡Ahora bajo yo en persona!', '¡A mí no se me hace pop!', '¡Tengo un traje antigolpes carísimo!', '¡Venid de uno en uno, que así sale más barato!'],
    fase2: ['¡Me quito la chaqueta, que esto va en serio!', '¡Esta corbata vale más que vuestra casa!', '¡Ahora sin traje, a lo bestia!'],
    fase3: ['¡No es justo! ¡Me voy a quejar a recursos humanos!', '¡Snif! ¡Mis burbujitas!', '¡Llamad a mi mamá! ¡Y a mi abogado!'],
    vencido: ['Vale. Me tomo el resto de la semana.', 'Esto lo pongo como «pérdidas imprevistas».', 'Habéis ganado. No se lo digáis a los accionistas.'],
    gana: ['Se acabó el tiempo. El tiempo es mío, como todo.', 'Casi. «Casi» no cotiza en bolsa.', 'Gracias por participar. Las burbujas se quedan aquí.'],
    cofre: ['¡Eh! ¡Ese cofre era de la caja B!', '¡Mis ahorros para el yate!', '¡Eso no sale en las cuentas, devuélvelo!'],
    racha: ['¡Más despacio, que no me da tiempo a contar!', '¡Tanto dedo no puede ser legal!', '¡Eso es abuso de pantalla táctil!'],
    toque: ['¡No me toques el traje!', '¿Tienes cita? Pues pide cita.', 'Las quejas, por triplicado.', 'Cuidado, que este peinado cuesta un sueldo.'],
    golpe: ['¡Ay!', '¡Mi corbata!', '¡Eso duele en la cuenta de resultados!', '¡Llamaré a mis abogados!'],
    sinToques: ['¿Sin toques? Qué lástima. Qué grandísima lástima.', 'Descansa, descansa. Yo mientras hincho más.', 'El depósito vacío. Como mi corazón.'],
    ajenas: ['¡¿Otro más?! ¡Esto es una plaga!', '¡Encima venís en grupo!', '¡Trabajo en equipo! Con lo que me costó prohibirlo.'],
  });

  // el humor según el resumen de la raid (el de PP_RAID_SINCRONIA.estado()) y los umbrales de vivas (por defecto 75, 50 y 25 %)
  function humor(s, umbrales = [0.75, 0.5, 0.25]) {
    if (!s) return 'chulo';
    if (s.vaciada) return 'vencido';
    if (s.acabada) return 'gana';
    if (s.jefe && s.jefe.activo) return 'pelea';
    const parte = s.total > 0 ? s.vivas / s.total : 1;
    return ['chulo', 'molesto', 'nervioso'][umbrales.findIndex(u => parte > u)] || 'furioso';
  }
  // una frase de un momento (un humor o un suceso), distinta de la última que dijo si hay más de una
  function frase(momento, azar, ultima = null) {
    const lista = FRASES[momento];
    if (!lista) return null;
    const otras = lista.length > 1 ? lista.filter(f => f !== ultima) : lista;
    return otras[Math.min(otras.length - 1, Math.floor(azar() * otras.length))];
  }
  // cuánto enfado enseña la cara, de 0 (tranquilo) a 1 (rojo del todo)
  const enfado = h => ({ chulo: 0, molesto: 0.3, nervioso: 0.55, furioso: 1, pelea: 0.85, vencido: 0, gana: 0 })[h] || 0;

  return Object.freeze({ HUMORES, FRASES, humor, frase, enfado });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CEO;

;
// Fans of Pop · RAID, la pelea contra el jefe CEO (dominio puro, tarea 488, nodo n2): en qué fase va, qué ataque suelta y cuándo, cuándo enseña el
// punto débil y cómo se carga el golpe de equipo. Sin reloj ni azar: la hora (ms del servidor, desde epoch) y las cifras (PP_CFG.raid.pelea) entran
// por parámetro, así todos los móviles ven lo mismo a la vez. `valeDebil` y `equipo` son las reglas que copia el servidor (SQL) y el de mentira.
'use strict';
const PP_RAID_PELEA = (() => {
  // 1, 2 o 3 según la vida que le queda tras los golpes (vida 0 o menos = fase 3)
  function fase(vida, golpes, cfg) {
    if (!(vida > 0)) return 3;
    const queda = (vida - golpes) / vida;
    if (queda > cfg.fases[0]) return 1;
    return queda > cfg.fases[1] ? 2 : 3;
  }
  // el ataque en marcha a esa hora o null: cada ciclo suelta uno, a la mitad del ciclo, y los tipos van rotando
  function ataque(ms, f, cfg) {
    const a = cfg.ataques;
    const cada = a.cadaMs[f - 1];
    const n = Math.floor(ms / cada);
    const tipo = a.tipos[n % a.tipos.length];
    const desdeMs = n * cada + Math.floor(cada / 2);
    const hastaMs = desdeMs + a.duraMs[tipo];
    if (ms < desdeMs || ms >= hastaMs) return null;
    return { tipo, desdeMs, hastaMs, progreso: (ms - desdeMs) / a.duraMs[tipo] };
  }
  // el punto débil: ¿está a la vista y cuánto le queda?
  function debil(ms, cfg) {
    const d = cfg.debil;
    const t = ms % d.cadaMs;
    return t < d.duraMs ? { activo: true, restaMs: d.duraMs - t } : { activo: false, restaMs: 0 };
  }
  // ¿vale un golpe al punto débil a esa hora? (con margen, por los que llegan algo tarde en la tanda)
  function valeDebil(ms, cfg) {
    const d = cfg.debil;
    return ms % d.cadaMs < d.duraMs + d.margenMs;
  }
  // mientras el jefe saca el maletín se protege: los golpes no cuentan
  function escudo(ms, f, cfg) {
    const a = ataque(ms, f, cfg);
    return !!a && a.tipo === 'maletin';
  }
  // el golpe de equipo: estado { carga, desdeMs } → nuevo estado { carga, desdeMs, estalla } (no muta); la ventana se reabre al pasarse de ventanaMs
  function equipo(estado, ms, golpes, cfg) {
    const e = cfg.equipo;
    if (golpes <= 0) return { carga: estado.carga, desdeMs: estado.desdeMs, estalla: false };
    const caducada = estado.desdeMs === null || ms - estado.desdeMs > e.ventanaMs;
    const carga = (caducada ? 0 : estado.carga) + golpes;
    const desdeMs = caducada ? ms : estado.desdeMs;
    return carga >= e.umbral ? { carga: 0, desdeMs: null, estalla: true } : { carga, desdeMs, estalla: false };
  }
  // 0..1 para pintar la barra de carga del equipo
  function cargaVisible(estado, ms, cfg) {
    const e = cfg.equipo;
    if (estado.desdeMs === null || ms - estado.desdeMs > e.ventanaMs) return 0;
    return Math.min(1, estado.carga / e.umbral);
  }
  const danoDebil = (n, cfg) => n * cfg.debil.vale;

  return Object.freeze({ fase, ataque, debil, valeDebil, escudo, equipo, cargaVisible, danoDebil });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA;

;
// Fans of Pop · RAID, el chat falso en directo (dominio puro, tarea 448, nodo n4; Pepins 28-11-2026: «el chat de Twitch falso de Rumble, pero que
// los usuarios falsos digan cosas monas y guays»). La idea viene del chat de Rumble (games/rumble/js/09a-chat-y-campana.js), pero con gente y
// frases propias de Pop: aquí nadie se mete con nadie. Elige QUIÉN escribe y QUÉ dice según lo que pasa en la raid. Los textos van en español
// (la pantalla los pasa por tr()); su inglés, en idioma/en-raid.js. Los nombres no se traducen. El azar entra por parámetro.
'use strict';
const PP_RAID_CHAT = (() => {
  // nombre y color (nada de lila ni de gris)
  const USUARIOS = Object.freeze([
    ['BurbuFan', '#ff8a2a'], ['Mochi_chan', '#ff5fa8'], ['PlopPlop99', '#2a9df4'], ['NubeDeFresa', '#ff6b7a'], ['GatitoPop', '#12a89d'],
    ['SlimeLover', '#3fae4a'], ['Chuche_7', '#e0a000'], ['LaAbuDelPlop', '#d9567b'], ['Pompita', '#1f8fd6'], ['TeamMenta', '#1aa67a'],
    ['Lola_fan_1', '#ff7a1a'], ['DedoVeloz', '#e8554e'],
  ]);
  const LINEAS = Object.freeze({
    hola: ['¡holaaa, a hacer pop!', 'qué bonito está el tablero hoy', 'buenas, vengo con el dedo descansado', 'hoy cae el CEO, lo noto', 'traigo galletas para todos'],
    ocio: ['qué gustito da cada plop', 'os quiero, equipo', 'este sonido me relaja un montón', 'mi gato también quiere tocar', 'poquito a poco lo vaciamos', 'se va viendo el dibujo de debajo', 'un plop al día alegra la vida', 'qué buen rollo hay aquí', 'yo vengo por las burbujas rosas', 'vamos, que ya queda menos'],
    racha: ['¡qué racha! sigue, sigue', 'ese dedo va con turbo', '¡madre mía qué velocidad!', 'no pares, que estás en racha', 'eso ha sonado a canción'],
    cofre: ['¡COFREEE! qué suerte', 'ooooh, lluvia de monedas', '¡enhorabuena por el cofre!', 'yo quiero uno así', 'el CEO llorando en 3, 2, 1'],
    ajenas: ['¡mirad, hay más gente haciendo pop!', 'no estás solo, equipo', '¡hola al que acaba de llegar!', 'así da gusto, todos a una', 'se oye plop por todas partes'],
    sinToques: ['descansa el dedo, ahora vuelven', 'respira, que el depósito se llena solo', 'momento perfecto para un vasito de agua', 'te guardamos el sitio'],
    premio: ['¡premio nuevo, bravo!', 'te lo has ganado a pulso', '¡qué crack! a por el siguiente', 'aplausos para ese dedo'],
    ceo: ['pobrecito CEO, casi me da pena. Casi', 'CEO, tómate una tila', 'jefe, que solo son burbujas', 'le queda bien el enfado, la verdad'],
    pelea: ['¡ha bajado el CEO! ¡todos a por él!', '¡dadle con cariño!', 'un toquecito de mi parte', '¡ya casi lo tenemos!', 'ánimo, que es el último empujón'],
    vencido: ['¡LO HEMOS CONSEGUIDO!', 'qué equipazo somos', 'abrazo de grupo', 'hasta la raid que viene, os quiero', 'la mejor semana de mi vida'],
  });

  // un mensaje de un tipo: { nombre, color, texto }, o null si el tipo no existe. `recientes` = los últimos textos que salieron (no se repiten
  // si hay otros)
  function elige(tipo, azar, recientes = []) {
    const lista = LINEAS[tipo];
    if (!lista) return null;
    const libres = lista.filter(t => !recientes.includes(t));
    const de = libres.length ? libres : lista;
    const [nombre, color] = USUARIOS[Math.min(USUARIOS.length - 1, Math.floor(azar() * USUARIOS.length))];
    return Object.freeze({ nombre, color, texto: de[Math.min(de.length - 1, Math.floor(azar() * de.length))] });
  }
  // los adornos de un mensaje: de 1 a 3 dibujitos de Pop (sobre todo corazones) que van detrás del texto, como emoticonos
  const ADORNOS = Object.freeze(['i-vida', 'i-vida', 'i-vida', 'i-vida', 'fx-estrellita', 'i-estrella', 'i-cereza', 'i-petalo', 'i-burbujas', 'i-perla']);
  function adornos(azar) {
    const n = 1 + Math.min(2, Math.floor(azar() * 3));
    return Array.from({ length: n }, () => ADORNOS[Math.min(ADORNOS.length - 1, Math.floor(azar() * ADORNOS.length))]);
  }
  // apunta un texto en los recientes (como mucho `tope`) y devuelve la lista nueva
  const recuerda = (recientes, texto, tope = 8) => [...recientes, texto].slice(-tope);
  // cada cuánto habla el chat cuando no pasa nada: de 5 a 10 s
  const esperaOcio = azar => 5 + azar() * 5;

  return Object.freeze({ USUARIOS, LINEAS, ADORNOS, elige, adornos, recuerda, esperaOcio });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CHAT;

;
// Fans of Pop · RAID, el enlace para compartir (dominio puro, tarea 448, nodo n5): al quedarse sin toques se pasa a los amigos la dirección
// del juego con `?raid=1`, y quien la abre entra directo a la raid de la semana. `?raid=local` es otra cosa (el servidor de mentira de las
// pruebas, js/modos/raid/adaptadores/pantalla.js) y no cuenta como enlace. Aquí no hay navegador: quien llama pasa `location.search` y la dirección base.
// · pide(search): ¿la dirección trae el enlace de la raid? · url(base): la dirección para compartir. · limpia(search): la misma búsqueda sin
//   `raid`, para quitarlo de la barra una vez abierta. · nueva(vista, lunes): ¿hay una raid que este jugador aún no ha abierto esta semana?
'use strict';
const PP_RAID_ENLACE = (() => {
  const valor = search => new URLSearchParams(search || '').get('raid');
  const pide = search => { const v = valor(search); return v !== null && v !== 'local'; };
  const url = base => String(base).split(/[?#]/)[0] + '?raid=1';
  function limpia(search) {
    const q = new URLSearchParams(search || '');
    if (q.get('raid') !== 'local') q.delete('raid');
    const s = q.toString();
    return s ? '?' + s : '';
  }
  const nueva = (vista, lunes) => !!lunes && vista !== lunes;
  return Object.freeze({ pide, url, limpia, nueva });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ENLACE;

;
// Fans of Pop · RAID, el RANKING (dominio puro, tarea 489, Pepins 30-11-2026): quién ha hecho más pops y quién más daño al jefe en una raid.
// Las mismas reglas que servidor/216-pop-raid-ranking.sql (lo usa el servidor de mentira, js/modos/raid/adaptadores/servidor-local.js): salen los que
// tienen más de 0, de más a menos; a igualdad, por su id (un orden fijo). Los `tope` primeros, tu fila y cuántos hay.
// · ordena(jugadores, yo, tope) → { lista: [{ puesto, nombre, puntos, yo }], yo (tu fila o null), total }. jugadores = [{ usuario, nombre,
//   puntos }].
'use strict';
const PP_RAID_RANKING = (() => {
  const antes = (a, b) => b.puntos - a.puntos || (a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0);
  function ordena(jugadores, yo, tope = 50) {
    const filas = jugadores.filter(j => j.puntos > 0).sort(antes)
      .map((j, i) => ({ puesto: i + 1, nombre: j.nombre, puntos: j.puntos, yo: j.usuario === yo }));
    return { lista: filas.slice(0, tope), yo: filas.find(f => f.yo) || null, total: filas.length };
  }
  return Object.freeze({ ordena });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_RANKING;

;
// Fans of Pop · RAID, la red (adaptador, tarea 448, ADR 243): habla con las funciones del servidor (servidor/205-pop-raid.sql y 208-pop-raid-objetos.sql) por puertos, sin
// globales ni DOM ni reloj. Cada función devuelve SIEMPRE un resultado, nunca lanza: { ok: true, datos } o { ok: false, error } con
//   'sin_cuenta' (no hay sesión: ni se llama al servidor), un motivo que el servidor da (raid_acabada, sin_toques, toques_no_valen, nada_que_cobrar...)
//   o 'sin_red' (cualquier otro fallo: se puede reintentar).
// · estado(raid, trozos, versiones): la raid y los trozos pedidos cuya versión no es la tuya (versiones: 0 si aún no tienes ese trozo).
// · tocar(raid, toques, golpes, trozos, versiones): una tanda de toques [[x, y], ...] y de golpes al jefe; devuelve además las reventadas.
// · jugar(raid, toques, golpes, objetos, trozos, versiones): lo mismo con OBJETOS (['bomba', x, y], ['martillo', x, y], ['martillo'] al jefe,
//   ['toques3']). Si el servidor no los admite (tope_objetos, sin_jefe) NO es un error de red: llega en datos.motivo y no ha cambiado nada.
// · pelear(raid, toques, golpes, debiles, objetos, trozos, versiones): lo mismo que jugar más los golpes al PUNTO DÉBIL del jefe CEO (cada uno gasta un
//   toque; valen 5 de vida si el servidor lo ve a tiempo, si no 1) y el golpe de equipo (servidor/217-pop-raid-pelea.sql, tarea 488).
// · cobrar(raid): el premio de una raid acabada (una sola vez). · prueba(): rehace la raid 'prueba' (solo cuentas con rol alfa).
// · ranking(raid): los dos rankings, { raid, pops, dano } (servidor/216, tarea 489).
// · reinicia(raid): pone a cero mis objetos usados en esa raid, para seguir probando (solo rol alfa; servidor/212, tarea 460).
// · anuncioObjeto(raid, tipo): ver un anuncio da huecos más de ese objeto en esa raid (como mucho 2 anuncios por objeto; servidor/223, tarea 495). Bien:
//   datos { ok: true, tipo, anuncios }; si no, datos { ok: false, motivo: 'tipo_no_vale' | 'raid_acabada' | 'sin_anuncios' } (no es un error de red).
// `raid` null = la de esta semana. Puertos: rpc(nombre, args) (como CUENTA.rpc) y hay() (¿hay cuenta?).
'use strict';
const PP_RAID_RED = (() => {
  const MOTIVOS = ['sin_sesion', 'sin_rol_alfa', 'raid_no_existe', 'raid_acabada', 'raid_sin_acabar', 'toques_no_valen', 'sin_toques',
    'trozos_no_valen', 'nada_que_cobrar', 'sin_monedero', 'cobro_caducado', 'almacen_lleno'];
  const CONOCIDOS = new RegExp(MOTIVOS.join('|'));
  const error = motivo => Object.freeze({ ok: false, error: motivo });
  function motivoDe(e) {
    const m = String(e && (e.message || e)).match(CONOCIDOS);
    if (!m) return 'sin_red';
    return m[0] === 'sin_sesion' ? 'sin_cuenta' : m[0];
  }
  const versionesDe = v => (v || []).map(x => x || 0);

  function crea({ rpc, hay }) {
    async function llama(nombre, args) {
      if (!hay()) return error('sin_cuenta');
      try {
        return Object.freeze({ ok: true, datos: (await rpc(nombre, args)) || {} });
      } catch (e) { return error(motivoDe(e)); }
    }
    const estado = (raid, trozos, versiones) =>
      llama('pop_raid_estado', { p_raid: raid ?? null, p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    const tocar = (raid, toques, golpes, trozos, versiones) =>
      llama('pop_raid_tocar', { p_raid: raid ?? null, p_toques: toques || [], p_golpes: golpes || 0, p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    const jugar = (raid, toques, golpes, objetos, trozos, versiones) =>
      llama('pop_raid_jugar', { p_raid: raid ?? null, p_toques: toques || [], p_golpes: golpes || 0, p_objetos: objetos || [], p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    const pelear = (raid, toques, golpes, debiles, objetos, trozos, versiones) =>
      llama('pop_raid_pelear', { p_raid: raid ?? null, p_toques: toques || [], p_golpes: golpes || 0, p_debiles: debiles || 0, p_objetos: objetos || [], p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    const cobrar = raid => llama('pop_raid_cobrar', { p_raid: raid ?? null });
    const prueba = () => llama('pop_raid_prueba', {});
    const reinicia = raid => llama('pop_raid_reinicia_objetos', { p_raid: raid ?? null });
    const anuncioObjeto = (raid, tipo) => llama('pop_raid_anuncio_objeto', { p_raid: raid ?? null, p_tipo: tipo });
    const ranking = raid => llama('pop_raid_ranking', { p_raid: raid ?? null });
    return Object.freeze({ estado, tocar, jugar, pelear, cobrar, prueba, reinicia, anuncioObjeto, ranking });
  }
  return Object.freeze({ crea, motivoDe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_RED;

;
// Fans of Pop · RAID, el servidor de mentira (adaptador, tarea 448, ADR 243): cumple el MISMO contrato que servidor/205-pop-raid.sql y
// servidor/208-pop-raid-objetos.sql (sus funciones, el ranking del 216 incluido, los mismos motivos de error y la misma forma de respuesta: versión por trozo, depósito,
// jefe con barra de vida al 5 %, cobro una sola vez, BURBUJAS DOBLES y OBJETOS con su tope), pero EN MEMORIA y hecho con el dominio (tablero,
// dobles, objetos, depósito, premios). Sirve para el modo `?raid=local` y para los tests. Cambios a propósito respecto al SQL real: no hay
// monedero (el cobro devuelve las perlas del escalón sin moverlas), la semana se cuenta con el lunes de Madrid pero su inicio se toma en UTC, las
// raids viejas no se borran y la semilla de la raid de prueba no es al azar (la primera, desde la dada, que mezcla zonas dobles y normales).
// La PELEA (servidor/217-pop-raid-pelea.sql, tarea 488): pop_raid_pelear = pop_raid_jugar + p_debiles (golpes al punto débil, 5 de vida si
// PP_RAID_PELEA.valeDebil a esa hora, si no 1) y el GOLPE DE EQUIPO (PP_RAID_PELEA.equipo sobre los golpes físicos admitidos; al estallar quita
// cfg.pelea.equipo.dano más al jefe, sin sumarse a nadie); pop_raid_jugar y pop_raid_tocar pasan por la misma lógica con 0 débiles; la foto lleva
// jefe.equipo { carga, desde, veces, umbral, ventana }.
// Si el SQL cambia de contrato, este archivo cambia con él.
// · crea({ reloj, cfg, semilla, alfa, jefeVida }) → { rpc, llama, exporta, importa }. reloj() en ms; cfg = PP_CFG.raid; semilla de los cofres y de
//   las zonas dobles; alfa(usuario) dice quién tiene rol alfa (todos, por defecto); jefeVida (por defecto cfg.jefe.vida, como el SQL).
// · rpc(nombre, args, usuario): async, igual que CUENTA.rpc pero diciendo quién llama (sin usuario: sin_sesion). Los fallos LANZAN Error(motivo),
//   como el servidor; un objeto que pasa del tope, o un martillazo a un jefe que no está, NO lanza: se salta solo ese objeto, va en `rechazados`
//   ({ objeto, motivo }) y el resto de la tanda vale.
//   Además, solo aquí, pop_raid_dev_jefe (rol alfa): la raid de prueba con casi todo reventado y el jefe ya fuera (botón DEV «Ver el jefe final», tarea 487).
//   `llama` es lo mismo pero síncrono (lo usa servidor-local-pestanas.js). exporta()/importa(obj): el estado como JSON.
// Depende de PP_RAID_TABLERO, PP_RAID_DEPOSITO, PP_RAID_PREMIOS, PP_RAID_SEMANA, PP_RAID_COFRES, PP_RAID_DOBLES, PP_RAID_OBJETOS, PP_RAID_PELEA y PP_RAID_RANKING.
'use strict';
const PP_RAID_SERVIDOR_LOCAL = (() => {
  const T = PP_RAID_TABLERO;
  const D = PP_RAID_DEPOSITO;
  const DOB = PP_RAID_DOBLES;
  const O = PP_RAID_OBJETOS;
  const P = PP_RAID_PELEA;
  const DIA_MS = 86400000;
  const falla = motivo => { throw new Error(motivo); };
  const suma = a => a.reduce((x, y) => x + y, 0);

  // el lunes (AAAA-MM-DD) de la semana de un instante, en hora de Madrid
  function lunesDe(ms) {
    const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
    return PP_RAID_SEMANA.lunes(dia);
  }
  // un toque válido: [x, y] enteros dentro del tablero
  const toqueValido = t => Array.isArray(t) && t.length === 2 && t.every(n => Number.isInteger(n) && n >= 0 && n < T.LADO);
  // los trozos de las cuatro esquinas de una zona cuadrada
  const trozosDeZona = z => [...new Set([[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => T.trozoDe(z.x + i * (z.lado - 1), z.y + j * (z.lado - 1))))];

  const sinEquipo = () => ({ carga: 0, desdeMs: null, veces: 0 });

  function crea({ reloj, cfg, semilla = 1, alfa = () => true, jefeVida = cfg.jefe.vida }) {
    let estado = { version: 0, raids: {} };

    const sigVersion = () => ++estado.version;
    function nuevaRaid(id, ahora, o) {
      const tab = T.crear();
      if (o.zona) {
        for (let y = 0; y < T.LADO; y++) for (let x = 0; x < T.LADO; x++) {
          if (x < o.zona.x || y < o.zona.y || x >= o.zona.x + o.zona.lado || y >= o.zona.y + o.zona.lado) T.reventar(tab, x, y);
        }
      }
      const v = sigVersion();
      return {
        id, inicio: o.inicio, fin: o.fin, semilla: o.semilla, total: T.contarVivas(tab), capacidad: o.capacidad, cadaMs: o.cadaMs, jefeVida: o.jefeVida,
        jefeGolpes: 0, equipo: sinEquipo(), vaciada: null, creada: ahora, tablero: tab, tocadas: DOB.crear(), vivas: T.vivasPorTrozo(tab),
        versiones: new Array(T.TROZOS).fill(v), jugadores: {},
      };
    }
    function creaSemanal(id) {
      const inicio = Date.parse(id + 'T00:00:00Z');
      return nuevaRaid(id, reloj(), { inicio, fin: inicio + 7 * DIA_MS, semilla, capacidad: cfg.deposito.capacidad, cadaMs: cfg.deposito.cadaMs, jefeVida });
    }
    // la primera semilla, desde la dada, que deja en esos trozos alguna zona doble y alguna normal (para probar las dos cosas)
    function semillaMixta(trozos) {
      for (let s = semilla; ; s++) {
        const z = DOB.zonas(s, cfg.dobles.cada), n = trozos.filter(t => z[t]).length;
        if (n > 0 && n < trozos.length) return s;
      }
    }
    // la raid 'prueba' (como pop_raid_prueba): el bloque vivo de cfg.prueba, depósito de 200 con 1 cada 2 s, jefe de cfg.jefe.vidaPrueba y 3 días
    function creaPrueba() {
      const z = cfg.prueba?.cofres?.zona || { x: 232, y: 232, lado: 48 };
      const trozos = trozosDeZona(z);
      const s = trozos.length > 1 && cfg.dobles.cada > 1 ? semillaMixta(trozos) : semilla;
      return nuevaRaid('prueba', reloj(), { inicio: reloj(), fin: reloj() + 3 * DIA_MS, semilla: s, capacidad: 200, cadaMs: 2000, jefeVida: cfg.jefe.vidaPrueba, zona: z });
    }
    function de(usuario, pRaid) {
      if (!usuario) falla('sin_sesion');
      const lunes = lunesDe(reloj());
      const id = pRaid ?? lunes;
      if (id === 'prueba' && !alfa(usuario)) falla('sin_rol_alfa');
      if (id === lunes && !estado.raids[id]) estado.raids[id] = creaSemanal(id);
      return estado.raids[id] || falla('raid_no_existe');
    }
    function jugador(r, u) {
      if (!r.jugadores[u]) r.jugadores[u] = { burbujas: 0, golpes: 0, toques: r.capacidad, desde: reloj(), cobrado: null, objetos: O.cero(), anuncios: O.cero() };
      return r.jugadores[u];
    }
    const depCfg = r => ({ capacidad: r.capacidad, cadaMs: r.cadaMs });
    const vivasDe = r => (r.vaciada === null ? suma(r.vivas) : 0);
    const acabada = r => r.vaciada !== null || reloj() >= r.fin;
    const jefeActivo = (r, vivas) => r.vaciada === null && reloj() < r.fin && T.faseFinal(vivas, r.total, cfg.faseFinal) && r.jefeGolpes < r.jefeVida;
    const toquesDe = (j, r) => D.toquesAhora({ toques: j.toques, desde: j.desde }, reloj(), depCfg(r));

    // un trozo como viaja: sus vivas y, solo si alguna burbuja doble ya recibió su primer pop, sus tocadas
    function trozoPara(r, t) {
      const tocadas = T.bytesTrozo(r.tocadas, t.n);
      return { n: t.n, v: t.v, bits: T.trozoABase64(r.tablero, t.n), ...(tocadas.some(b => b) ? { tocadas: T.aBase64(tocadas) } : {}) };
    }
    // los trozos pedidos cuya versión no es la del móvil (ordenados; ninguno si la raid ya está vaciada)
    function trozosNuevos(r, ids, vers) {
      if (!Array.isArray(ids) || !Array.isArray(vers) || ids.length > T.TROZOS || ids.length !== vers.length) falla('trozos_no_valen');
      if (r.vaciada !== null) return [];
      const salen = ids.map((n, i) => ({ n, v: r.versiones[n], p: vers[i] })).filter(t => t.v !== undefined && t.v !== t.p);
      return salen.sort((a, b) => a.n - b.n).map(t => trozoPara(r, t));
    }
    // la barra del golpe de equipo como viaja (las cifras, las de PP_CFG.raid.pelea)
    const equipoDe = r => ({ carga: r.equipo.carga, desde: r.equipo.desdeMs, veces: r.equipo.veces, umbral: cfg.pelea.equipo.umbral, ventana: cfg.pelea.equipo.ventanaMs });
    function foto(r, j, ids, vers) {
      const vivas = vivasDe(r);
      const trozos = trozosNuevos(r, ids, vers);
      return {
        id: r.id, inicio: r.inicio, fin: r.fin, ahora: reloj(), semilla: r.semilla, total: r.total, vivas,
        deposito: { capacidad: r.capacidad, cadaMs: r.cadaMs },
        jefe: { activo: jefeActivo(r, vivas), vida: r.jefeVida, golpes: r.jefeGolpes, equipo: equipoDe(r) },
        vaciada: r.vaciada !== null, acabada: acabada(r),
        yo: { burbujas: j.burbujas, golpes: j.golpes, toques: toquesDe(j, r), desde: j.desde, cobrado: j.cobrado !== null, objetos: { ...j.objetos }, anuncios: { ...O.cero(), ...j.anuncios } }, trozos,
      };
    }
    const lista = v => (v === undefined || v === null ? [] : v);

    function estadoRpc(u, a) {
      const r = de(u, a.p_raid);
      return foto(r, jugador(r, u), lista(a.p_trozos), lista(a.p_versiones));
    }
    // una tanda bien formada: toques [[x, y], ...], golpes y objetos, sin pasar de la capacidad
    function validaTanda(r, toques, golpes, debiles, objetos) {
      if (!Array.isArray(toques) || !toques.every(toqueValido) || !Number.isInteger(golpes) || !Number.isInteger(debiles)) falla('toques_no_valen');
      if (!Array.isArray(objetos) || !objetos.every(O.valido) || objetos.length > r.capacidad) falla('toques_no_valen');
      if (toques.length > r.capacidad || golpes < 0 || golpes > r.capacidad || debiles < 0 || debiles > r.capacidad) falla('toques_no_valen');
      if (toques.length + golpes + debiles + objetos.length === 0) falla('toques_no_valen');
    }
    // ¿llegan los toques para la tanda? Se mira ANTES de cambiar nada, con todos los golpes que pide (los que el jefe no acepte no se cobrarán)
    function cabenToques(j, r, extra, pedidos) {
      if (pedidos > toquesDe(j, r) + extra) falla('sin_toques');
    }
    // el depósito tras meter `extra` toques y gastar `gastados` (como el SQL: aunque no gaste, deja apuntado lo que llevaba recargado)
    function depositoTras(j, r, extra, gastados) {
      const c = depCfg(r), ahora = reloj();
      const hay = toquesDe(j, r);
      let dep = { toques: hay, desde: hay >= r.capacidad ? ahora : j.desde + (hay - j.toques) * r.cadaMs };
      if (extra > 0) dep = D.meter(dep, extra, ahora, c).estado;
      return gastados > 0 ? D.gastar(dep, gastados, ahora, c).estado : dep;
    }
    // un pop en cada casilla de la lista; los trozos que cambian (reventadas o tocadas) toman la versión nueva. Devuelve las reventadas de verdad.
    function revienta(r, celdas) {
      const v = sigVersion();
      const res = DOB.aplica(r.tablero, r.tocadas, DOB.zonas(r.semilla, cfg.dobles.cada), celdas);
      for (const n of new Set([...res.reventadas, ...res.tocadas].map(([x, y]) => T.trozoDe(x, y)))) { r.versiones[n] = v; r.vivas[n] = T.contarTrozo(r.tablero, n); }
      return res.reventadas;
    }
    // el jefe, YA con los pops de la tanda hechos (un toque que lo hace bajar y un martillazo en la misma tanda valen): los objetos contra él que
    // entren en el tope (cada uno quita su vida, O.danoJefe), luego los golpes (1 cada uno) y luego los débiles (lo que vale el punto débil a esta
    // hora, o 1), sin pasar de la vida que le queda. `usa` cuenta los objetos que entraron por tipo; `nd` los débiles que se cobran (los que hicieron
    // daño) y `danoD` su vida. Sin jefe, esos objetos se saltan con 'sin_jefe' y ni golpes ni débiles cuentan.
    function alJefe(r, usados, contraJefe, golpes, debiles, anuncios) {
      if (!jefeActivo(r, suma(r.vivas))) return { ng: 0, nd: 0, danoD: 0, mazazos: 0, usa: O.cero(), no: contraJefe.map(o => [o, 'sin_jefe']) };
      const ad = O.admite(usados, contraJefe, O.topes(cfg.objetos, anuncios));
      const queda = r.jefeVida - r.jefeGolpes;
      const mazazos = Math.min(queda, ad.si.reduce((a, o) => a + O.danoJefe(o, cfg.objetos), 0));
      const ng = Math.min(golpes, queda - mazazos);
      const vale = P.valeDebil(reloj(), cfg.pelea) ? P.danoDebil(1, cfg.pelea) : 1;
      const danoD = Math.min(debiles * vale, queda - mazazos - ng);
      return { ng, nd: Math.ceil(danoD / vale), danoD, mazazos, usa: O.cuenta(ad.si.map(o => o[0])), no: ad.no };
    }
    // el golpe de equipo (PP_RAID_PELEA.equipo): los golpes físicos admitidos cargan la barra de la raid; si estalla, devuelve la vida extra que quita
    // al jefe (sin pasar de la que le queda tras `danno`); esa vida no es de ningún jugador
    function equipoTras(r, fisicos, danno) {
      const nuevo = P.equipo({ carga: r.equipo.carga, desdeMs: r.equipo.desdeMs }, reloj(), fisicos, cfg.pelea);
      r.equipo = { carga: nuevo.carga, desdeMs: nuevo.desdeMs, veces: r.equipo.veces + (nuevo.estalla ? 1 : 0) };
      return nuevo.estalla ? Math.min(cfg.pelea.equipo.dano, r.jefeVida - r.jefeGolpes - danno) : 0;
    }
    // un objeto que no entra (tope, o martillazo sin jefe) se salta solo y va en `rechazados`; el resto de la tanda vale igual
    function peleaRpc(u, a, conEquipo = true) {
      const r = de(u, a.p_raid);
      const golpes = a.p_golpes ?? 0, debiles = a.p_debiles ?? 0, objetos = lista(a.p_objetos);
      if (acabada(r)) falla('raid_acabada');
      validaTanda(r, a.p_toques, golpes, debiles, objetos);
      const j = jugador(r, u);
      const tab = O.admite(j.objetos, objetos.filter(o => !O.alJefe(o)), O.topes(cfg.objetos, j.anuncios));
      const usa = O.cuenta(tab.si.map(o => o[0])), extra = usa.toques3 * cfg.objetos.toques3;
      cabenToques(j, r, extra, a.p_toques.length + golpes + debiles);
      const acciones = [...a.p_toques.map(([x, y]) => ({ k: 'toque', x, y })), ...tab.si.filter(o => o.length === 3).map(([k, x, y]) => ({ k, x, y }))];
      const rotas = revienta(r, acciones.flatMap(q => O.golpes(q, cfg.objetos)));   // la superbomba da dos pops en cada casilla
      const jefe = alJefe(r, O.suma(j.objetos, usa), objetos.filter(O.alJefe), golpes, debiles, j.anuncios);
      const danno = jefe.ng + jefe.danoD + jefe.mazazos;
      const dep = depositoTras(j, r, extra, a.p_toques.length + jefe.ng + jefe.nd);
      r.jefeGolpes += danno + (conEquipo ? equipoTras(r, jefe.ng + jefe.nd, danno) : 0);
      if (danno > 0 && r.jefeGolpes >= r.jefeVida) r.vaciada = reloj();
      Object.assign(j, dep, { burbujas: j.burbujas + rotas.length, golpes: j.golpes + danno, objetos: O.suma(O.suma(j.objetos, usa), jefe.usa) });
      const no = [...tab.no, ...jefe.no].map(([objeto, motivo]) => ({ objeto, motivo }));
      return { ...foto(r, j, lista(a.p_trozos), lista(a.p_versiones)), reventadas: rotas, golpes: danno, ...(no.length ? { rechazados: no } : {}) };
    }
    const jugarRpc = (u, a) => peleaRpc(u, { ...a, p_debiles: 0 }, false);   // la de antes de la pelea: la misma, sin débiles ni barra de equipo
    const tocarRpc = (u, a) => jugarRpc(u, { ...a, p_objetos: [] });   // la de antes de los objetos: la misma, sin ellos
    function cobrarRpc(u, a) {
      if (!u) falla('sin_sesion');
      if (a.p_raid === null || a.p_raid === undefined) falla('raid_no_existe');
      const r = de(u, a.p_raid);
      if (!acabada(r)) falla('raid_sin_acabar');
      if (reloj() >= r.fin + 7 * DIA_MS) falla('cobro_caducado');
      const j = r.jugadores[u];
      if (!j || j.burbujas + j.golpes === 0) falla('nada_que_cobrar');
      const premio = PP_RAID_PREMIOS.premioFinal(j.burbujas + j.golpes, r.vaciada !== null, cfg);
      const ya = j.cobrado !== null;
      if (!ya) j.cobrado = reloj();
      return { raid: r.id, ya, premio };
    }
    function pruebaRpc(u) {
      if (!u) falla('sin_sesion');
      if (!alfa(u)) falla('sin_rol_alfa');
      estado.raids.prueba = creaPrueba();
      return estadoRpc(u, { p_raid: 'prueba' });
    }
    // SOLO de este servidor de mentira (no existe en el SQL): el botón DEV «Ver el jefe final» rehace la raid de prueba y le deja vivo solo un
    // cuadrado de 8x8 en el centro de su zona (por debajo del 5 % de cfg.faseFinal), así el jefe CEO ya está fuera para pelear
    function jefeRpc(u) {
      pruebaRpc(u);
      const r = estado.raids.prueba, z = cfg.prueba?.cofres?.zona || { x: 232, y: 232, lado: 48 }, c = z.lado / 2 - 4;
      const queda = (x, y) => x >= z.x + c && x < z.x + c + 8 && y >= z.y + c && y < z.y + c + 8;
      for (let y = z.y; y < z.y + z.lado; y++) for (let x = z.x; x < z.x + z.lado; x++) if (!queda(x, y)) T.reventar(r.tablero, x, y);
      const v = sigVersion();
      r.versiones.fill(v);
      r.vivas = T.vivasPorTrozo(r.tablero);
      return estadoRpc(u, { p_raid: 'prueba' });
    }
    // como pop_raid_reinicia_objetos (servidor/212): mis objetos usados en esa raid, a cero (solo rol alfa)
    function reiniciaRpc(u, a) {
      if (!u) falla('sin_sesion');
      if (!alfa(u)) falla('sin_rol_alfa');
      const r = de(u, a.p_raid);
      Object.assign(jugador(r, u), { objetos: O.cero(), anuncios: O.cero() });
      return estadoRpc(u, { p_raid: a.p_raid });
    }
    // como pop_raid_anuncio_objeto (servidor/223, tarea 495): un anuncio visto da huecos más de ese objeto, como mucho cfg.objetos.anuncios[tipo] por raid
    function anuncioObjetoRpc(u, a) {
      if (!u) falla('sin_sesion');
      if (!O.TIPOS.includes(a.p_tipo)) return { ok: false, motivo: 'tipo_no_vale' };
      const r = de(u, a.p_raid);
      if (acabada(r)) return { ok: false, motivo: 'raid_acabada' };
      const j = jugador(r, u);
      if (O.anunciosQuedan(cfg.objetos, j.anuncios, a.p_tipo) < 1) return { ok: false, motivo: 'sin_anuncios' };
      j.anuncios[a.p_tipo]++;
      return { ok: true, tipo: a.p_tipo, anuncios: j.anuncios[a.p_tipo] };
    }
    // como pop_raid_anuncio_superbomba (el juego de antes): la misma con 'superbomba' y sin 'tipo'
    function anuncioRpc(u, a) {
      const { tipo, ...res } = anuncioObjetoRpc(u, { ...a, p_tipo: 'superbomba' });
      return res;
    }
    // como pop_raid_ranking (servidor/216, tarea 489): los dos rankings de la raid; aquí el nombre es el id del jugador (no hay perfiles)
    function rankingRpc(u, a) {
      const r = de(u, a.p_raid), js = Object.entries(r.jugadores);
      const de1 = k => PP_RAID_RANKING.ordena(js.map(([id, j]) => ({ usuario: id, nombre: id, puntos: j[k] })), u);
      return { raid: r.id, pops: de1('burbujas'), dano: de1('golpes') };
    }
    const FUNCIONES = { pop_raid_estado: estadoRpc, pop_raid_tocar: tocarRpc, pop_raid_jugar: jugarRpc, pop_raid_pelear: peleaRpc, pop_raid_cobrar: cobrarRpc, pop_raid_prueba: pruebaRpc, pop_raid_reinicia_objetos: reiniciaRpc, pop_raid_anuncio_superbomba: anuncioRpc, pop_raid_anuncio_objeto: anuncioObjetoRpc,
      pop_raid_dev_jefe: jefeRpc, pop_raid_ranking: rankingRpc };

    function llama(nombre, args, usuario) {
      const f = FUNCIONES[nombre] || falla('rpc_desconocida');
      return f(usuario, args || {});
    }
    async function rpc(nombre, args, usuario) { return llama(nombre, args, usuario); }

    // ---- guardar y recuperar el estado (para compartirlo entre pestañas) ----
    function exporta() {
      const raids = {};
      for (const [id, r] of Object.entries(estado.raids)) raids[id] = { ...r, tablero: T.aBase64(r.tablero), tocadas: T.aBase64(r.tocadas) };
      return { version: estado.version, raids };
    }
    // una raid guardada, de vuelta a la memoria (lo guardado antes de las dobles y los objetos no los trae: nacen vacíos)
    function raidDe(r) {
      const jugadores = {};
      for (const [u, j] of Object.entries(r.jugadores)) jugadores[u] = { ...j, objetos: O.suma(O.cero(), j.objetos || {}), anuncios: O.suma(O.cero(), j.anuncios || {}) };
      return { ...r, equipo: r.equipo || sinEquipo(), tablero: T.deBase64(r.tablero), tocadas: r.tocadas ? T.deBase64(r.tocadas) : DOB.crear(), jugadores };
    }
    function importa(obj) {
      const raids = {};
      for (const [id, r] of Object.entries(obj.raids)) raids[id] = raidDe(r);
      estado = { version: obj.version, raids };
    }
    return Object.freeze({ rpc, llama, exporta, importa });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL;

;
// Fans of Pop · RAID, el servidor de mentira compartido entre pestañas (adaptador, tarea 448): para `?raid=local` con dos pestañas del mismo
// navegador. Envuelve PP_RAID_SERVIDOR_LOCAL: antes de cada llamada lee el estado que dejó la última pestaña en el almacén y después lo guarda
// (cada llamada es síncrona de principio a fin, así dos pestañas no se pisan a mitad). Sin BroadcastChannel: las pestañas se enteran al sondear.
// · crea({ reloj, cfg, semilla, alfa, jefeVida, almacen, clave }) → { rpc, llama }. `almacen` = { getItem(clave), setItem(clave, texto) } (localStorage
//   en el navegador; un objeto de mentira en los tests); `clave` por defecto 'pp_raid_local'. Cuenta con unos 60 KB por la raid de la semana.
// · Si lo guardado no se puede leer (texto roto o con otra forma), se descarta y se empieza vacío. Si el almacén no deja guardar (lleno), la
//   llamada falla con Error('almacen_lleno'); si la llamada ya fallaba por su motivo, ese motivo manda.
// Depende de PP_RAID_SERVIDOR_LOCAL.
'use strict';
const PP_RAID_SERVIDOR_LOCAL_PESTANAS = (() => {
  const VACIO = Object.freeze({ version: 0, raids: {} });
  function crea({ almacen, clave = 'pp_raid_local', ...resto }) {
    const srv = PP_RAID_SERVIDOR_LOCAL.crea(resto);
    function recupera(texto) {
      if (!texto) return;
      try {
        srv.importa(JSON.parse(texto));
      } catch (e) {
        srv.importa({ ...VACIO, raids: {} });   // lo guardado no se lee: se descarta y se empieza vacío
      }
    }
    function guarda(antes) {
      const ahora = JSON.stringify(srv.exporta());
      if (ahora === antes) return null;
      try {
        almacen.setItem(clave, ahora);
        return null;
      } catch (e) {
        return new Error('almacen_lleno');
      }
    }
    function llama(nombre, args, usuario) {
      const antes = almacen.getItem(clave);
      recupera(antes);
      let resultado, fallo = null;
      try {
        resultado = srv.llama(nombre, args, usuario);
      } catch (e) {
        fallo = e;
      }
      const sinGuardar = guarda(antes);
      if (fallo || sinGuardar) throw fallo || sinGuardar;
      return resultado;
    }
    async function rpc(nombre, args, usuario) { return llama(nombre, args, usuario); }
    return Object.freeze({ rpc, llama });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL_PESTANAS;

;
// Fans of Pop · RAID, la sincronía (aplicación, tarea 448, ADR 243): lo que une el tablero compartido del servidor con la pantalla de este móvil.
// Guarda una COPIA LOCAL del tablero (PP_RAID_TABLERO), de las burbujas dobles ya tocadas (PP_RAID_DOBLES) y la versión de cada trozo, y hace:
//  · SONDEO: cada `cfg.red.sondeoMs` pregunta al servidor SOLO por los trozos que la pantalla tiene a la vista (mirar) y aplica los que cambiaron.
//    Si la pantalla no se ve (visible() falso) no pregunta; si la raid acabó, se para. Sin Realtime (plan gratis). Cada arranca() abre un bucle
//    nuevo (contador de generación): un sondeo que vuelve después de para() o de un arranca() nuevo ya no reprograma nada.
//  · TOQUES: tocar(x, y) y golpe() se aplican YA en la copia local (para que se vea al momento) si quedan toques en el depósito local, y se juntan
//    en una TANDA DE TOQUES que sale a los `tandaMs` o al juntar `tandaMax` (toques y golpes JUNTOS, nunca más que la capacidad del depósito).
//    Solo hay una petición en vuelo; el resto espera. Manda el servidor: al volver la respuesta, sus trozos y su depósito sustituyen a lo local
//    (lo aún no enviado se vuelve a aplicar encima, descontando lo que otro ya había reventado).
//  · OBJETOS (nodo n8): usar(k, x, y) con k = 'toques3' (mete toques en el depósito), 'bomba' o 'martillo' (un pop en su cuadrado o su fila, sin
//    gastar toque; el martillo sin casilla va contra el jefe). También se ven YA en local y viajan en la misma tanda. Aquí no se sabe cuántos
//    tiene el jugador (eso es del móvil: lo mira quien llama); solo se respeta el tope por raid. Cada estado del servidor (tanda o sondeo) avisa
//    con 'objetos' de cuántos ha contado EN TOTAL en esta raid, y quien escucha descuenta del inventario lo que aún no había descontado: así una
//    respuesta perdida no regala objetos. Los de una tanda que falló sin respuesta cuentan como pendientes hasta el siguiente estado.
//  · ANUNCIOS (tarea 495): anuncio(k) pide a la red huecos más de ese objeto (ver un anuncio) y lo anota en yo.anuncios; el tope de usar() lo cuenta.
//    Un servidor de antes no manda yo.anuncios: vale como ninguno.
//  · Un objeto que el servidor no admite (tope, martillazo sin jefe) se salta solo: la respuesta lo trae en 'rechazados', se avisa con 'error'
//    y se vuelve a pedir el estado de los trozos de los objetos de esa tanda.
//  · SI UNA TANDA FALLA (sin_toques, sin_red, toques_no_valen, raid_acabada...) NO se reenvía a ciegas: el servidor pudo
//    haberla aplicado y se cobraría dos veces. En su lugar se pide de nuevo el estado de los trozos que tocaba (forzado, con versión 0) y del
//    depósito, y lo local se corrige con lo que diga el servidor.
//  · PELEA (tarea 488): golpeDebil() es un golpe al punto débil del jefe CEO. Se apunta aparte (viaja como `debiles`) y en local quita 5 de vida si
//    PP_RAID_PELEA.valeDebil a la hora del servidor estimada, si no 1. Solo con el flag (`pelea()`, por parámetro) va por pop_raid_pelear; sin él es un
//    golpe() más y todo sigue por las funciones de antes. El estado del jefe lleva `equipo` (la barra del golpe de equipo) si el servidor la manda.
//  · AVISOS: escucha(fn) con fn(nombre, datos): 'estado' (resumen: vivas, jefe, depósito, acabada, 'ahora' = la hora del servidor...), 'ajenas' (lista [[x, y], ...] de burbujas que
//    llegan reventadas en un trozo del servidor y que aquí seguían vivas: la pantalla las hace explotar), 'propias' (lista de las que el servidor
//    confirmó de esta tanda), 'objetos' ({ toques3, bomba, martillo, superbomba } que el servidor cuenta en total en esta raid), 'yo' ({ burbujas, golpes }
//    tuyos que el servidor ya ha contado) y 'error' (el motivo).
// Puertos (nada de Date.now ni setTimeout aquí): red (PP_RAID_RED), reloj() en ms, programa(fn, ms) → una función que lo cancela (o un objeto con
// cancel()), visible(). `raid` null = la de esta semana (se fija en la primera respuesta). `cfg` = PP_CFG.raid (red, deposito, faseFinal, objetos, dobles, pelea). `pelea()` dice si el flag 'raid-jefe' está abierto (se pregunta en el momento; por defecto cerrado).
// Depende de PP_RAID_TABLERO, PP_RAID_DEPOSITO, PP_RAID_DOBLES, PP_RAID_OBJETOS y PP_RAID_PELEA (se cargan antes).
'use strict';
const PP_RAID_SINCRONIA = (() => {
  const T = PP_RAID_TABLERO;
  const D = PP_RAID_DEPOSITO;
  const DOB = PP_RAID_DOBLES;
  const O = PP_RAID_OBJETOS;
  const P = PP_RAID_PELEA;
  const cancela = h => { if (typeof h === 'function') h(); else if (h && h.cancel) h.cancel(); };
  const repite = (o, n) => Array.from({ length: n }, () => o);

  // las burbujas que estaban vivas en `viejo` y no en `nuevo` (dos versiones de los 128 bytes del trozo n): [[x, y], ...]
  function muertas(viejo, nuevo, n) {
    const salen = [];
    const bx = (n % T.TROZOS_LADO) * T.TROZO, by = Math.floor(n / T.TROZOS_LADO) * T.TROZO;
    for (let j = 0; j < T.BYTES_TROZO; j++) {
      const m = viejo[j] & ~nuevo[j] & 255;
      if (m) for (let k = 0; k < 8; k++) if (m & (1 << k)) salen.push([bx + ((j * 8 + k) & 31), by + ((j * 8 + k) >> 5)]);
    }
    return salen;
  }
  // una tanda tal y como viaja: los toques [[x, y], ...] y los objetos (los del tablero y los sueltos)
  function aRed(t) {
    return {
      toques: t.acciones.filter(q => q.k === 'toque').map(q => [q.x, q.y]),
      objetos: [...t.acciones.filter(q => q.k !== 'toque').map(q => [q.k, q.x, q.y]), ...repite(['toques3'], t.sueltos.toques3), ...repite(['martillo'], t.sueltos.martillo), ...repite(['superbomba'], t.sueltos.superbomba)],
    };
  }
  // cuántos objetos de cada tipo lleva una tanda
  const objetosDe = t => O.suma(O.cuenta(t.acciones.map(q => q.k)), t.sueltos);

  function crea({ red, raid = null, cfg, reloj, programa, visible, pelea = () => false }) {
    const tablero = T.crear();
    const tocadas = DOB.crear();
    const versiones = new Array(T.TROZOS).fill(0);
    const oyentes = new Set();
    // lote: lo hecho en el tablero y aún sin enviar { k: 'toque' | 'bomba' | 'martillo', x, y, celdas } (celdas = las [x, y] que reventó de verdad
    // en local); sueltos: los objetos sin casilla aún sin enviar (toques3 y martillazos al jefe)
    const e = {
      id: raid, s: null, dep: null, cfgDep: cfg.deposito, desfase: 0, semilla: null, zonas: DOB.sinZonas(),
      vista: new Set(), forzar: new Set(),
      lote: [], pendG: 0, debiles: [], sueltos: O.cero(), dudosos: O.cero(), enviando: null, vuelo: false, promesa: Promise.resolve(), quiereEnviar: false, sondeoPend: false, ultimoError: null,
      timerTanda: null, timerSondeo: null, corre: false, gen: 0, acabada: false, anunciosVistos: O.cero(),
    };
    const ahoraSrv = () => reloj() + e.desfase;
    const forma = q => O.golpes(q, cfg.objetos);   // los pops de cada acción (la superbomba, dos en cada casilla)
    const pendB = () => e.lote.reduce((a, t) => a + t.celdas.length, 0);
    const pendToques = () => e.lote.filter(q => q.k === 'toque').length;
    const pendMazazos = () => e.sueltos.martillo * cfg.objetos.martilloJefe + e.sueltos.superbomba * cfg.objetos.superbombaJefe;
    const pendDanoDebil = () => e.debiles.reduce((a, d) => a + d, 0);   // la vida que ya quitamos en local con golpes al punto débil aún sin enviar
    const hayPendiente = () => e.lote.length > 0 || e.pendG > 0 || e.debiles.length > 0 || O.hay(e.sueltos);
    const sinEnviar = () => objetosDe({ acciones: e.lote, sueltos: e.sueltos });
    const maxTanda = () => Math.min(cfg.red.tandaMax, e.cfgDep.capacidad);
    const emit = (nombre, datos) => { for (const f of [...oyentes]) f(nombre, datos); };
    const jefeActivo = () => !e.acabada && !e.s.vaciada && e.s.jefe.golpes < e.s.jefe.vida && T.faseFinal(e.s.vivas, e.s.total, cfg.faseFinal);
    const paraSondeo = () => { cancela(e.timerSondeo); e.timerSondeo = null; };

    function resumen() {
      if (!e.s) return null;
      const ahora = ahoraSrv();
      const deposito = { toques: D.toquesAhora(e.dep, ahora, e.cfgDep), capacidad: e.cfgDep.capacidad, cadaMs: e.cfgDep.cadaMs, faltaMs: D.faltaMs(e.dep, ahora, e.cfgDep) };
      return {
        id: e.id, ahora, inicio: e.s.inicio, fin: e.s.fin, semilla: e.s.semilla, total: e.s.total, vivas: e.s.vivas, vaciada: e.s.vaciada, acabada: e.acabada,
        jefe: { activo: jefeActivo(), vida: e.s.jefe.vida, golpes: e.s.jefe.golpes, ...(e.s.jefe.equipo ? { equipo: { ...e.s.jefe.equipo } } : {}) }, deposito, yo: { ...e.s.yo, objetos: { ...e.s.yo.objetos }, anuncios: { ...e.s.yo.anuncios } },
      };
    }

    // ---- lo que llega del servidor ----
    // vuelve a hacer en local lo aún sin enviar, sobre los trozos que acaban de llegar: cada acción da otra vez sus pops ahí, así que lo que otro
    // ya había reventado (el servidor ya lo descuenta de sus vivas y no será nuestro) no se cuenta dos veces
    function reponPendiente(puestos) {
      const aqui = ([x, y]) => puestos.has(T.trozoDe(x, y));
      for (const q of e.lote) {
        const fuera = q.celdas.filter(c => !aqui(c));
        q.celdas = [...fuera, ...DOB.aplica(tablero, tocadas, e.zonas, forma(q).filter(aqui)).reventadas];
      }
    }
    // pone un trozo del servidor (vivas y tocadas); devuelve las burbujas que han reventado otros (nada en la primera carga), o null si no vale
    function ponTrozo(t) {
      const bytes = T.deBase64(t.bits);
      if (!bytes || bytes.length !== T.BYTES_TROZO) return null;
      const ajenas = versiones[t.n] > 0 ? muertas(T.bytesTrozo(tablero, t.n), bytes, t.n) : [];
      const toc = t.tocadas ? T.deBase64(t.tocadas) : null;
      T.ponerTrozo(tablero, t.n, bytes);
      T.ponerTrozo(tocadas, t.n, toc && toc.length === T.BYTES_TROZO ? toc : new Uint8Array(T.BYTES_TROZO));
      versiones[t.n] = t.v;
      return ajenas;
    }
    function aplicaTrozos(lista) {
      const ajenas = [];
      const puestos = new Set();
      for (const t of lista) {
        const suyas = ponTrozo(t);
        if (!suyas) continue;
        ajenas.push(...suyas);
        puestos.add(t.n);
      }
      reponPendiente(puestos);
      return ajenas;
    }
    // el depósito local desde el del servidor: lo que ya ganó, más los «+3 toques» y menos los toques y golpes que aún no hemos enviado
    function depositoDe(r) {
      const resto = r.yo.toques >= r.deposito.capacidad ? 0 : (r.ahora - r.yo.desde) % r.deposito.cadaMs;
      let dep = { toques: r.yo.toques, desde: r.ahora - resto };
      const extra = e.sueltos.toques3 * cfg.objetos.toques3, pend = pendToques() + e.pendG + e.debiles.length;
      if (extra) dep = D.meter(dep, extra, r.ahora, r.deposito).estado;
      if (!pend) return dep;
      const g = D.gastar(dep, pend, r.ahora, r.deposito);
      return g.ok ? g.estado : { toques: 0, desde: dep.desde };
    }
    // los anuncios vistos: los del servidor, sin bajar de los que ya apuntó anuncio() en esta sincronía (una respuesta que salió antes del anuncio
    // y llega después no puede quitar el hueco; el botón DEV de reiniciar abre una sincronía nueva)
    function anunciosDe(r) {
      const a = { ...O.cero(), ...(r.yo.anuncios || {}) };
      return Object.fromEntries(O.TIPOS.map(k => [k, Math.max(a[k], e.anunciosVistos[k])]));
    }
    function estadoDe(r) {
      const pb = pendB(), golpes = e.pendG + pendDanoDebil() + pendMazazos();
      return {
        inicio: r.inicio, fin: r.fin, semilla: r.semilla, total: r.total, vivas: Math.max(0, r.vivas - pb), vaciada: r.vaciada,
        jefe: { vida: r.jefe.vida, golpes: Math.min(r.jefe.vida, r.jefe.golpes + golpes), ...(r.jefe.equipo ? { equipo: r.jefe.equipo } : {}) },
        yo: { burbujas: r.yo.burbujas + pb, golpes: r.yo.golpes + Math.min(golpes, Math.max(0, r.jefe.vida - r.jefe.golpes)), cobrado: r.yo.cobrado, objetos: O.suma({ ...O.cero(), ...r.yo.objetos }, sinEnviar()), anuncios: anunciosDe(r) },
      };
    }
    function recibe(r) {
      if (Number.isFinite(r.ahora)) e.desfase = r.ahora - reloj();
      if (e.id === null) e.id = r.id;
      if (r.semilla !== e.semilla) { e.semilla = r.semilla; e.zonas = DOB.zonas(r.semilla, cfg.dobles.cada); }   // las zonas dobles salen de la semilla
      const ajenas = aplicaTrozos(r.trozos || []);
      e.cfgDep = r.deposito;
      e.dep = depositoDe(r);
      e.s = estadoDe(r);
      if (r.acabada) { e.acabada = true; paraSondeo(); }
      e.dudosos = O.cero();   // este estado ya cuenta lo que hiciera una tanda sin respuesta
      if (ajenas.length) emit('ajenas', ajenas);
      emit('estado', resumen());
      if (r.yo.objetos) emit('objetos', { ...O.cero(), ...r.yo.objetos });   // lo que el servidor cuenta en total: quien escucha descuenta lo que falte
      emit('yo', { burbujas: r.yo.burbujas, golpes: r.yo.golpes });   // lo tuyo que el servidor ya ha contado (sin lo que va de camino): los premios del juego
    }

    // ---- sondeo ----
    function pideTrozos() {
      const ids = [...new Set([...e.vista, ...e.forzar])].sort((a, b) => a - b);
      return [ids, ids.map(n => (e.forzar.has(n) ? 0 : versiones[n]))];
    }
    function siguiente() {
      if (e.sondeoPend) { e.sondeoPend = false; return sondea(); }
      if (e.quiereEnviar) { e.quiereEnviar = false; return envia(); }
      if (hayPendiente()) programaTanda();
      return Promise.resolve();
    }
    async function pregunta() {
      const [ids, vers] = pideTrozos();
      const r = await red.estado(e.id, ids, vers);
      e.vuelo = false;
      if (r.ok) { e.forzar.clear(); recibe(r.datos); } else emit('error', r.error);
      await siguiente();
    }
    function sondea() {
      if (e.vuelo) { e.sondeoPend = true; return Promise.resolve(); }
      if (e.acabada && !e.forzar.size) return Promise.resolve();
      e.vuelo = true;
      e.promesa = pregunta();
      return e.promesa;
    }
    async function tick(gen) {
      if (gen !== e.gen) return;
      e.timerSondeo = null;
      if (!e.corre || e.acabada) { e.corre = false; return; }
      if (visible()) await sondea();
      if (gen === e.gen && e.corre && !e.acabada) e.timerSondeo = programa(() => tick(gen), cfg.red.sondeoMs);
    }
    function arranca() {
      if (e.corre) return Promise.resolve();
      e.corre = true;
      e.gen++;
      return tick(e.gen);
    }
    function para() { e.corre = false; e.gen++; paraSondeo(); }
    function mirar(trozos) {
      e.vista = new Set((trozos || []).filter(n => Number.isInteger(n) && n >= 0 && n < T.TROZOS));
      const faltan = [...e.vista].some(n => versiones[n] === 0);
      return faltan && e.corre ? sondea() : Promise.resolve();
    }

    // ---- las tandas ----
    function programaTanda() {
      if (e.lote.length + e.pendG + e.debiles.length >= maxTanda()) { envia(); return; }
      if (!e.timerTanda) e.timerTanda = programa(() => { e.timerTanda = null; return envia(); }, cfg.red.tandaMs);
    }
    // los objetos sueltos que caben en esta tanda (el servidor no admite más objetos que la capacidad); el resto espera a la siguiente
    function tomaSueltos(cupo) {
      const toques3 = Math.min(e.sueltos.toques3, cupo), martillo = Math.min(e.sueltos.martillo, cupo - toques3);
      const superbomba = Math.min(e.sueltos.superbomba, cupo - toques3 - martillo);
      e.sueltos = { ...e.sueltos, toques3: e.sueltos.toques3 - toques3, martillo: e.sueltos.martillo - martillo, superbomba: e.sueltos.superbomba - superbomba };
      return { ...O.cero(), toques3, martillo, superbomba };
    }
    // lo del tablero (toques y objetos), los golpes y los golpes al punto débil JUNTOS, como mucho maxTanda(); y los objetos sueltos que quepan
    function tomaTanda() {
      const max = maxTanda();
      const acciones = e.lote.splice(0, max);
      const golpes = Math.min(e.pendG, max - acciones.length);
      e.pendG -= golpes;
      const debiles = e.debiles.splice(0, max - acciones.length - golpes).length;
      const sueltos = tomaSueltos(max - acciones.filter(q => q.k !== 'toque').length);
      return acciones.length || golpes || debiles || O.hay(sueltos) ? { acciones, golpes, debiles, sueltos } : null;
    }
    function envia() {
      cancela(e.timerTanda);
      e.timerTanda = null;
      if (e.vuelo) { e.quiereEnviar = true; return Promise.resolve(); }
      const t = tomaTanda();
      if (!t) return Promise.resolve();
      e.vuelo = true;
      e.enviando = t;
      e.promesa = manda(t);
      return e.promesa;
    }
    // con golpes al punto débil (y el flag) va por pop_raid_pelear; sin objetos, por la función de siempre (pop_raid_tocar); con ellos, por pop_raid_jugar
    function llamaRed(t, toques, objetos, ids, vers) {
      if (pelea()) return red.pelear(e.id, toques, t.golpes, t.debiles || 0, objetos, ids, vers);   // con la pelea, todo por ella: así cargan la barra de equipo
      const golpes = t.golpes + (t.debiles || 0);   // sin flag no se llega aquí con débiles (golpeDebil hace golpe()); por si acaso, valen como golpes
      return objetos.length ? red.jugar(e.id, toques, golpes, objetos, ids, vers) : red.tocar(e.id, toques, golpes, ids, vers);
    }
    async function manda(t) {
      const [ids, vers] = pideTrozos();
      const { toques, objetos } = aRed(t);
      const r = await llamaRed(t, toques, objetos, ids, vers);
      e.vuelo = false;
      e.enviando = null;
      resuelve(r, t);
      await siguiente();
    }
    // vuelve a pedir el estado de los trozos de esas acciones (forzado, con versión 0)
    function fuerza(acciones) {
      for (const q of acciones) for (const [x, y] of forma(q)) e.forzar.add(T.trozoDe(x, y));
      e.sondeoPend = true;
    }
    // qué hacer con la respuesta de una tanda: si falla, por el motivo que sea, no se reenvía; se vuelve a pedir lo que tocaba. Sus objetos
    // quedan como dudosos (el servidor pudo haberlos contado) hasta el siguiente estado, que dirá cuántos cuenta de verdad
    function resuelve(r, t) {
      if (r.ok) { confirma(r.datos, t); return; }
      e.ultimoError = r.error;
      e.dudosos = O.suma(e.dudosos, objetosDe(t));
      emit('error', r.error);
      fuerza(t.acciones);
      if (r.error === 'raid_acabada') { e.acabada = true; paraSondeo(); emit('estado', resumen()); }
    }
    // la tanda valió; si el servidor se saltó algún objeto (tope, martillazo sin jefe), se avisa y se piden de nuevo los trozos de sus objetos
    function confirma(datos, t) {
      recibe(datos);
      if ((datos.reventadas || []).length) emit('propias', datos.reventadas);
      const no = datos.rechazados || [];
      if (!no.length) return;
      emit('error', no[0].motivo);
      fuerza(t.acciones.filter(q => q.k !== 'toque'));
    }

    // ---- toques, golpes y objetos ----
    const noPuede = () => (!e.s || !e.dep ? 'sin_estado' : e.acabada ? 'acabada' : null);
    // gasta un toque del depósito local; true si lo había
    function gasta() {
      const g = D.gastar(e.dep, 1, ahoraSrv(), e.cfgDep);
      if (g.ok) e.dep = g.estado;
      return g.ok;
    }
    // hace en local una acción del tablero y la apunta en el lote; devuelve lo que reventó y lo que dejó tocado
    function hace(k, x, y) {
      const q = { k, x, y, celdas: [] };
      const res = DOB.aplica(tablero, tocadas, e.zonas, forma(q));
      q.celdas = res.reventadas;
      e.lote.push(q);
      e.s.vivas = Math.max(0, e.s.vivas - res.reventadas.length);
      e.s.yo.burbujas += res.reventadas.length;
      return { ok: true, reventadas: res.reventadas, tocadas: res.tocadas };
    }
    function tocar(x, y) {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!T.dentro(x, y)) return { ok: false, motivo: 'fuera' };
      if (!gasta()) return { ok: false, motivo: 'sin_toques' };
      const res = hace('toque', x, y);
      programaTanda();
      emit('estado', resumen());
      return res;
    }
    function golpe() {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!jefeActivo()) return { ok: false, motivo: 'sin_jefe' };
      if (!gasta()) return { ok: false, motivo: 'sin_toques' };
      e.pendG++;
      e.s.jefe.golpes++;
      e.s.yo.golpes++;
      programaTanda();
      emit('estado', resumen());
      return { ok: true };
    }
    // un golpe al punto débil: como golpe(), pero se apunta aparte; en local quita lo que vale a la hora del servidor estimada (sin pasar de la vida que le queda)
    function golpeDebil() {
      if (!pelea()) return golpe();
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!jefeActivo()) return { ok: false, motivo: 'sin_jefe' };
      if (!gasta()) return { ok: false, motivo: 'sin_toques' };
      const vale = cfg.pelea && P.valeDebil(ahoraSrv(), cfg.pelea);
      const dano = Math.min(vale ? P.danoDebil(1, cfg.pelea) : 1, e.s.jefe.vida - e.s.jefe.golpes);
      e.debiles.push(dano);
      e.s.jefe.golpes += dano;
      e.s.yo.golpes += dano;
      envia();   // sale ya: el servidor mira la hora a la que llega, y la ventana es corta
      emit('estado', resumen());
      return { ok: true, vale: !!vale, dano };
    }
    // «+3 toques»: entran ya en el depósito local
    function usaToques3() {
      e.sueltos.toques3++;
      e.dep = D.meter(e.dep, cfg.objetos.toques3, ahoraSrv(), e.cfgDep).estado;
      return { ok: true, toques: cfg.objetos.toques3 };
    }
    // el martillo o la superbomba contra el jefe: le quitan su vida (sin pasar de la que le queda)
    function mazazo(k) {
      if (!jefeActivo()) return { ok: false, motivo: 'sin_jefe' };
      const golpes = Math.min(O.danoJefe([k], cfg.objetos), e.s.jefe.vida - e.s.jefe.golpes);
      e.sueltos[k]++;
      e.s.jefe.golpes += golpes;
      e.s.yo.golpes += golpes;
      return { ok: true, golpes };
    }
    // el objeto k donde toca: los toques3 no llevan casilla; la bomba, siempre; el martillo y la superbomba sin casilla van contra el jefe
    function usaDonde(k, x, y) {
      if (k === 'toques3') return usaToques3();
      if (O.alJefe([k]) && x === undefined) return mazazo(k);
      return T.dentro(x, y) ? hace(k, x, y) : { ok: false, motivo: 'fuera' };
    }
    // usa un objeto (no mira el inventario: eso es del móvil); { ok: true, ... } o { ok: false, motivo } ('tope_objetos', 'sin_jefe', 'fuera'...)
    function usar(k, x, y) {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!O.TIPOS.includes(k)) return { ok: false, motivo: 'objeto_desconocido' };
      const cabe = O.cabe(e.s.yo.objetos, O.cuenta([k]), O.topes(cfg.objetos, e.s.yo.anuncios));
      if (!cabe.ok) return cabe;
      const res = usaDonde(k, x, y);
      if (!res.ok) return res;
      e.s.yo.objetos[k]++;
      programaTanda();
      emit('estado', resumen());
      return res;
    }
    // los objetos usados que el servidor aún no ha contado (sin enviar, en vuelo y los de una tanda sin respuesta): aún no se han descontado del inventario
    const pendientes = () => O.suma(O.suma(sinEnviar(), e.dudosos), e.enviando ? objetosDe(e.enviando) : O.cero());
    // para el sondeo y manda tandas seguidas hasta que no queda nada pendiente ni en vuelo; { ok: true } o { ok: false, error } si una falla
    async function cierra() {
      para();
      e.ultimoError = null;
      while (e.vuelo || hayPendiente()) {
        if (e.vuelo) await e.promesa; else await envia();
        if (e.ultimoError) return { ok: false, error: e.ultimoError };
      }
      return { ok: true };
    }
    // ver un anuncio del objeto k da huecos más de ese objeto (servidor/223, tarea 495): { ok: true, tipo, anuncios } (ya anotado en el estado local: el tope
    // de usar() sube solo) o { ok: false, motivo } ('tipo_no_vale' sin llamar, 'sin_anuncios', 'raid_acabada', 'sin_estado', 'sin_cuenta', 'sin_red'...)
    async function anuncio(k) {
      if (!O.TIPOS.includes(k)) return { ok: false, motivo: 'tipo_no_vale' };
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      const r = await red.anuncioObjeto(e.id, k);
      if (!r.ok) return { ok: false, motivo: r.error };
      if (!r.datos.ok) return { ok: false, motivo: r.datos.motivo || 'sin_red' };
      e.anunciosVistos[k] = Math.max(e.anunciosVistos[k], r.datos.anuncios);
      if (e.s) e.s.yo.anuncios = { ...e.s.yo.anuncios, [k]: e.anunciosVistos[k] };
      emit('estado', resumen());
      return { ok: true, tipo: k, anuncios: r.datos.anuncios };
    }
    function escucha(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

    return Object.freeze({
      escucha, arranca, para, cierra, mirar, sondea, envia, tocar, golpe, golpeDebil, usar, anuncio, pendientes,
      estado: resumen, tablero: () => tablero, viva: (x, y) => T.viva(tablero, x, y), version: n => versiones[n],
      aguante: (x, y) => DOB.aguante(tablero, tocadas, e.zonas, x, y),
    });
  }
  return Object.freeze({ crea, muertas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA;

;
// Fans of Pop · RAID, los gestos (aplicación, tarea 448, nodo n4): convierte los dedos sobre el tablero en tres cosas: TOCAR (un dedo que baja y
// sube sin moverse apenas y pronto), ARRASTRAR (un dedo que se mueve) y PELLIZCAR (dos dedos que se juntan o se separan; el tablero sigue además
// al punto medio). Sin DOM ni reloj: la pantalla le pasa cada dedo con su número, su sitio en píxeles de diseño y la hora en ms.
// · crea({ alTocar(x, y), alArrastrar(dx, dy), alPellizcar(x, y, factor) }, { holgura, toqueMs }) → { abajo(id, x, y, t), mueve(id, x, y),
//   arriba(id, t), suelta(), dedos() }.
'use strict';
const PP_RAID_GESTOS = (() => {
  function crea({ alTocar, alArrastrar, alPellizcar }, { holgura = 12, toqueMs = 450 } = {}) {
    const dedos = new Map();   // id → { x, y }
    let gesto = null;          // el toque en curso: { id, x0, y0, t0, movido }
    const separa = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
    let antes = null;          // con dos dedos: la separación y el punto medio de la última vez

    function abajo(id, x, y, t) {
      dedos.set(id, { x, y });
      if (dedos.size === 1) gesto = { id, x0: x, y0: y, t0: t, movido: false };
      else { if (gesto) gesto.movido = true; antes = dedos.size === 2 ? separa() : null; }   // con el segundo dedo ya no es un toque
    }
    function unDedo(d, x, y) {
      const dx = x - d.x, dy = y - d.y;
      if (gesto && !gesto.movido && Math.hypot(x - gesto.x0, y - gesto.y0) > holgura) gesto.movido = true;
      if (!gesto || gesto.movido) alArrastrar(dx, dy);   // sin gesto: el dedo que queda tras un pellizco sigue arrastrando
      return !gesto || gesto.movido;   // mientras no se ha movido de verdad, el dedo no «gasta» su sitio (el arrastre empieza suave)
    }
    function dosDedos() {
      const ahora = separa();
      if (antes && antes.d > 0 && ahora.d > 0) { alArrastrar(ahora.mx - antes.mx, ahora.my - antes.my); alPellizcar(ahora.mx, ahora.my, ahora.d / antes.d); }
      antes = ahora;
    }
    function mueve(id, x, y) {
      const d = dedos.get(id);
      if (!d) return;
      if (dedos.size === 1) { if (unDedo(d, x, y)) { d.x = x; d.y = y; } return; }
      d.x = x; d.y = y;
      if (dedos.size === 2) dosDedos();
    }
    function arriba(id, t) {
      const estaba = dedos.delete(id);
      antes = null;
      if (!estaba || !gesto || gesto.id !== id) { if (!dedos.size) gesto = null; return; }
      const g = gesto;
      gesto = null;
      if (!g.movido && t - g.t0 <= toqueMs) alTocar(g.x0, g.y0);
    }
    function suelta() { dedos.clear(); gesto = null; antes = null; }
    return Object.freeze({ abajo, mueve, arriba, suelta, dedos: () => dedos.size });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_GESTOS;

;
// Fans of Pop · RAID, las voces (aplicación, tarea 448, nodo n4): CUÁNDO habla el chat falso y cuándo el jefe CEO, para que acompañen sin agobiar.
// · El chat comenta lo que pasa (con su probabilidad) y, si no pasa nada, suelta algo cada 5 a 10 s; nunca dos líneas en menos de `pausaChat` s.
// · El CEO dice algo de su humor cada 9 a 14 s y reacciona a los sucesos; entre dos frases suyas pasan al menos `pausaCeo` s, salvo las forzadas
//   (cambia de humor, le tocas).
// Sin reloj: avanza(dt) cuenta el tiempo. Puertos: azar(), tr(texto), di(frase) y escribe({ nombre, color, texto, iconos }) (los del HUD).
// Depende de PP_RAID_CHAT y PP_RAID_CEO.
'use strict';
const PP_RAID_VOCES = (() => {
  function crea({ azar, tr, di, escribe }, { pausaChat = 1.4, pausaCeo = 4.5 } = {}) {
    const e = { chatT: 1.5, chatFrio: 0, recientes: [], ceoT: 3, ceoFrio: 0, ultima: null };

    // una línea del chat de un tipo, con probabilidad `prob`; devuelve si salió
    function chat(tipo, prob = 1) {
      if (e.chatFrio > 0 || azar() > prob) return false;
      const m = PP_RAID_CHAT.elige(tipo, azar, e.recientes);
      if (!m) return false;
      e.recientes = PP_RAID_CHAT.recuerda(e.recientes, m.texto);
      e.chatFrio = pausaChat;
      e.chatT = PP_RAID_CHAT.esperaOcio(azar);
      escribe({ nombre: m.nombre, color: m.color, texto: tr(m.texto), iconos: PP_RAID_CHAT.adornos(azar) });
      return true;
    }
    // el CEO dice algo de un momento (un humor o un suceso); `forzar` se salta la pausa y la probabilidad
    function ceo(momento, forzar = false, prob = 1) {
      if (!forzar && (e.ceoFrio > 0 || azar() > prob)) return false;
      const f = PP_RAID_CEO.frase(momento, azar, e.ultima);
      if (!f) return false;
      e.ultima = f;
      e.ceoFrio = pausaCeo;
      e.ceoT = 9 + azar() * 5;
      di(tr(f));
      return true;
    }
    // pasa el tiempo: si toca, el chat suelta algo y el CEO dice una de su humor
    function avanza(dt, humor) {
      e.chatFrio = Math.max(0, e.chatFrio - dt);
      e.ceoFrio = Math.max(0, e.ceoFrio - dt);
      e.chatT -= dt;
      e.ceoT -= dt;
      if (e.chatT <= 0) chat(azar() < 0.25 ? 'ceo' : 'ocio');
      if (e.ceoT <= 0) ceo(humor);
    }
    return Object.freeze({ chat, ceo, avanza });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_VOCES;

;
// Fans of Pop · RAID, el cobro del premio (aplicación, tarea 448, nodo n6, ADR 243): junta la red de la raid con la partida del móvil para
// cobrar UNA vez el premio de una raid acabada. Las perlas y el marco los da el servidor (pop_raid_cobrar, servidor/205-pop-raid.sql, que no
// paga dos veces); las MONEDAS y las AYUDAS viven en el móvil y las suma él, apuntando la raid por su firma para no sumarlas dos veces.
// Sin globales, DOM ni reloj: todo entra por puertos. crea({ red (PP_RAID_RED), cuenta(firma) (la libreta de esa raid en la partida: se le
// apunta `cobrado`), cobrada(firma) (¿lo tiene ya apuntado?, sin crear nada), paga(monedas, ayudas) (las ayudas del escalón, tarea 497: también
// viven en el móvil), tipos (las ayudas que se aceptan del servidor), guarda(), alCobrar(premio) (el servidor ha movido perlas o marco: toca pedirle el saldo) }).
// · mira(raid): ¿qué hay de esa raid? { que: 'pendiente', raid, firma } (acabada, con algo tuyo y sin cobrar en este móvil), 'jugando' (aún no
//   ha acabado), 'nada' (no existe, no jugaste o ya está cobrada aquí) o 'fallo' (sin red o sin cuenta: se puede volver a mirar).
// · cobra(raid, firma): { ok: true, premio, repetido } (repetido = este móvil ya la tenía cobrada: no suma nada) o { ok: false, error, fin }
//   (fin = no tiene arreglo: nada que cobrar, plazo pasado o la raid ya no existe; queda apuntada para no insistir).
// Si el servidor dice que ya estaba cobrada pero este móvil no lo tiene apuntado (se cortó la respuesta, o se cobró en otro móvil), las monedas y ayudas
// se suman aquí: son de cada móvil, y perder el premio por un corte de red sería peor.
'use strict';
const PP_RAID_COBRO = (() => {
  const SIN_ARREGLO = Object.freeze(['nada_que_cobrar', 'cobro_caducado', 'raid_no_existe']);
  const entero = n => (Number.isInteger(n) && n > 0 ? n : 0);
  // las ayudas (tarea 497): solo las de `tipos` y en cantidad entera positiva; un servidor viejo no las manda y quedan en {}
  const ayudasDe = (a, tipos) => Object.freeze(Object.fromEntries(tipos.filter(k => a && entero(a[k])).map(k => [k, entero(a[k])])));
  const limpio = (p, tipos) => Object.freeze({ nivel: entero(p && p.nivel), monedasBase: entero(p && p.monedasBase), extra: entero(p && p.extra), monedas: entero(p && p.monedas),
    perlas: entero(p && p.perlas), marco: !!(p && p.marco), ayudas: ayudasDe(p && p.ayudas, tipos) });

  function crea({ red, cuenta, cobrada, paga, guarda, alCobrar = () => {}, tipos = [] }) {
    const enCurso = new Map();   // una sola llamada a la vez por raid: dos pulsaciones no cobran dos veces
    async function mira(raid) {
      const r = await red.estado(raid, [], []);
      if (!r.ok) return Object.freeze({ que: r.error === 'raid_no_existe' ? 'nada' : 'fallo', error: r.error });
      const s = r.datos, firma = s.id + ':' + s.inicio;
      if (!PP_RAID_PREMIOS.porCobrar(s)) return Object.freeze({ que: s.acabada || s.vaciada ? 'nada' : 'jugando' });
      return Object.freeze(cobrada(firma) ? { que: 'nada' } : { que: 'pendiente', raid: s.id, firma });
    }
    async function pide(raid, firma) {
      const r = await red.cobrar(raid);
      const c = cuenta(firma);
      if (!r.ok) {
        const fin = SIN_ARREGLO.includes(r.error);
        if (fin && !c.cobrado) { c.cobrado = true; guarda(); }
        return Object.freeze({ ok: false, error: r.error, fin });
      }
      const premio = limpio(r.datos.premio, tipos);
      if (c.cobrado) return Object.freeze({ ok: true, premio, repetido: true });
      c.cobrado = true;
      paga(premio.monedas, premio.ayudas);
      guarda();
      alCobrar(premio);
      return Object.freeze({ ok: true, premio, repetido: false });
    }
    function cobra(raid, firma) {
      if (!enCurso.has(firma)) enCurso.set(firma, pide(raid, firma).finally(() => enCurso.delete(firma)));
      return enCurso.get(firma);
    }
    return Object.freeze({ mira, cobra });
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_COBRO;

;
// Fans of Pop · RAID, el dibujo escondido (adaptador de pantalla, tarea 448, nodo n4; Pepins 28-11-2026: «un dibujo escondido» y «los gráficos
// tienen que ser como los del juego»): el dibujo que van formando las burbujas al hundirse (cada una se queda del color de su punto). Es el salón del jefe hecho con los dibujos de Pop:
// el fondo de los jefes (fondo-jefe), el CEO slime (sl-ceo) sentado en su sillón, y cofres y monedas a sus pies. Se pinta en un lienzo de 512x512
// (un píxel por burbuja) dentro de la zona de la raid: en la de la semana ocupa todo el tablero; en la de prueba, su bloque de 48x48.
// · crea(zona, creaLienzo, imagen) → { lienzo, pixeles } (pixeles = el color de cada burbuja hundida); 'imagen(k)' da el dibujo ya cargado de Pop o null (entonces queda el color crema).
'use strict';
const PP_RAID_DIBUJO = (() => {
  const LADO = 512;
  // dónde va cada cosa, en medidas de 0 a 100: [dibujo, x, y, lado]
  const COSAS = Object.freeze([
    ['sl-ceo', 27, 25, 46], ['i-cofre', 3, 66, 24], ['i-cofre', 73, 66, 24],
    ['i-moneda', 30, 82, 11], ['i-moneda', 44, 86, 11], ['i-moneda', 58, 82, 11], ['i-moneda', 16, 88, 9], ['i-moneda', 76, 89, 9],
    ['i-estrella', 6, 6, 13], ['i-estrella', 81, 6, 13],
  ]);

  // pinta el salón en un lienzo, en medidas de 0 a 100 escaladas a `lado` píxeles desde (x, y)
  function salon(c, x, y, lado, imagen) {
    c.save();
    c.translate(x, y);
    c.scale(lado / 100, lado / 100);
    c.beginPath(); c.rect(0, 0, 100, 100); c.clip();
    c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 100, 100);
    const fondo = imagen('fondo-jefe');
    if (fondo) c.drawImage(fondo, 0, fondo.height * 0.16, fondo.width, fondo.width, 0, 0, 100, 100);   // el cuadrado del sillón
    for (const [k, cx, cy, l] of COSAS) { const im = imagen(k); if (im) c.drawImage(im, cx, cy, l, l); }
    c.restore();
  }

  function crea(zona, creaLienzo, imagen) {
    const lienzo = creaLienzo(LADO, LADO);
    const c = lienzo.getContext('2d', { willReadFrequently: true });
    salon(c, zona.x, zona.y, zona.lado, imagen);
    return Object.freeze({ lienzo, pixeles: new Uint32Array(c.getImageData(0, 0, LADO, LADO).data.buffer) });
  }
  return Object.freeze({ LADO, crea });
})();

;
// Fans of Pop · RAID, la imagen de puntos (adaptador de pantalla, tarea 448, nodo n4): el tablero entero como una imagen de 512x512, un píxel por
// burbuja. Burbuja viva = su color; reventada = el píxel del dibujo escondido; fuera de la zona de la raid = transparente. Se repinta solo lo que
// cambia (un trozo de 32x32 o una burbuja) y se vuelca al lienzo el rectángulo sucio, una vez por fotograma como mucho.
// · crea({ lienzo, dibujo, colores, zona }) → { lienzo, trozo(tablero, n), celda(tablero, x, y), todo(tablero), vuelca() }.
//   `dibujo` = Uint32Array de 512x512 (PP_RAID_DIBUJO); `colores` = lista de [r, g, b] de las burbujas. Depende de PP_RAID_TABLERO.
'use strict';
const PP_RAID_LEJOS = (() => {
  const LADO = 512, TROZO = 32;
  // el color de una burbuja según su sitio: bloques de 16x16 en diagonal, uno de cada color
  const indiceColor = (x, y, cuantos) => ((x >> 4) + (y >> 4)) % cuantos;
  // un [r, g, b] como entero de 32 bits tal y como lo guarda ImageData (alfa, azul, verde, rojo), aclarado u oscurecido
  const entero = ([r, g, b], k) => {
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return (255 << 24 | f(b) << 16 | f(g) << 8 | f(r)) >>> 0;
  };

  // de [tono 0-360, saturación %, luz %] (como PP_FILAS, los colores de las burbujas de Pop) a [r, g, b]
  function hslARgb([h, s, l]) {
    const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
    const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return [f(0), f(8), f(4)];
  }

  function crea({ lienzo, dibujo, colores, zona }) {
    const T = PP_RAID_TABLERO;
    const c = lienzo.getContext('2d');
    const img = c.createImageData(LADO, LADO);
    const px = new Uint32Array(img.data.buffer);
    // dos tonos por color, en filas alternas de bloques: de lejos el mosaico tiene relieve sin hacer aguas
    const claros = colores.map(col => entero(col, 1)), oscuros = colores.map(col => entero(col, 0.94));
    let sucio = null;
    const enZona = (x, y) => x >= zona.x && y >= zona.y && x < zona.x + zona.lado && y < zona.y + zona.lado;
    const ensucia = (x0, y0, x1, y1) => {
      sucio = sucio ? { x0: Math.min(sucio.x0, x0), y0: Math.min(sucio.y0, y0), x1: Math.max(sucio.x1, x1), y1: Math.max(sucio.y1, y1) } : { x0, y0, x1, y1 };
    };
    function pon(tablero, x, y) {
      const i = y * LADO + x;
      if (!enZona(x, y)) { px[i] = 0; return; }
      if (!T.viva(tablero, x, y)) { px[i] = dibujo[i]; return; }
      const k = indiceColor(x, y, colores.length);
      px[i] = (y >> 4) & 1 ? oscuros[k] : claros[k];
    }
    function celda(tablero, x, y) { pon(tablero, x, y); ensucia(x, y, x + 1, y + 1); }
    function trozo(tablero, n) {
      const bx = (n % 16) * TROZO, by = (n >> 4) * TROZO;
      for (let y = by; y < by + TROZO; y++) for (let x = bx; x < bx + TROZO; x++) pon(tablero, x, y);
      ensucia(bx, by, bx + TROZO, by + TROZO);
    }
    function todo(tablero) { for (let n = 0; n < 256; n++) trozo(tablero, n); }
    // pasa al lienzo lo que haya cambiado desde la última vez
    function vuelca() {
      if (!sucio) return;
      c.putImageData(img, 0, 0, sucio.x0, sucio.y0, sucio.x1 - sucio.x0, sucio.y1 - sucio.y0);
      sucio = null;
    }
    return Object.freeze({ lienzo, celda, trozo, todo, vuelca });
  }
  return Object.freeze({ crea, indiceColor, hslARgb });
})();

;
// Fans of Pop · RAID, pintar el tablero (adaptador de pantalla, tarea 448, nodo n4): lo que se ve por la ventana según el zoom.
// · LEJOS (menos de Z_BURBUJAS píxeles por burbuja): la imagen de puntos (PP_RAID_LEJOS) estirada.
// · CERCA: una bandeja de pop-it como las del juego (Pepins, 28-11-2026: «las bolitas no pueden estar en el aire» y «se tendrían que hundir e
//   ir formando el dibujo»). La burbuja viva es un botón del primer mundo de Pop, con su carita y su sombra (hay `caras` distintas, repartidas
//   por casilla). Al reventarla NO desaparece: se HUNDE y se queda del color que le toca del dibujo escondido, así que entre todas las hundidas
//   van formando el dibujo, como un mosaico. Solo se pintan las casillas que caben en la ventana; cada botón vivo se guarda ya reducido, con su
//   cara, en un lienzo pequeño, y el relieve de la hundida también (se repiten cientos de veces por fotograma).
// · Las BURBUJAS DOBLES (nodo n8: necesitan dos pops) se pintan con el dibujo de la burbuja doble de Pop, la de la nata encima; al primer pop
//   pierden la nata y quedan como las demás. De lejos no cambian: la imagen de puntos sigue igual.
// · crea({ creaLienzo, imagen, doble, colores, caras, cara }) → { pinta(c, o), limpia() }; `imagen(k)` da el dibujo del botón de color k o null (entonces,
//   una burbuja por código); `doble(k)`, el de la burbuja doble de ese color (o null: se pinta como las demás); `cara(c, cx, cy, r, v)` pinta la carita número v (de 0 a caras - 1); `colores` = lista de [r, g, b].
//   Depende de PP_RAID_TABLERO, PP_RAID_CAMARA y PP_RAID_LEJOS.
'use strict';
const PP_RAID_CERCA = (() => {
  const Z_BURBUJAS = 18;   // desde aquí se pintan burbujas de verdad y se puede reventar
  const TOPE_CACHE = 320;
  const HUNDIDA = -1;      // la «burbuja» de la caché que es el relieve de una hundida
  const BANDEJA = '#ffe3f1';
  // qué carita le toca a una casilla (siempre la misma)
  const caraDe = (x, y, caras) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % caras;
  // un píxel del dibujo (entero de ImageData: alfa, azul, verde, rojo) como color de lienzo
  const colorCss = p => `rgb(${p & 255}, ${(p >> 8) & 255}, ${(p >> 16) & 255})`;

  // una burbuja por código (si el dibujo de Pop no está cargado): cuerpo, sombra abajo y brillo arriba a la izquierda
  function burbujaCodigo(c, tam, [r, g, b]) {
    const m = tam / 2, rad = tam * 0.42;
    c.fillStyle = `rgb(${Math.round(r * 0.72)}, ${Math.round(g * 0.72)}, ${Math.round(b * 0.72)})`;
    c.beginPath(); c.arc(m, m + tam * 0.03, rad, 0, Math.PI * 2); c.fill();
    c.fillStyle = `rgb(${r}, ${g}, ${b})`;
    c.beginPath(); c.arc(m, m - tam * 0.02, rad * 0.94, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.75)';
    c.beginPath(); c.ellipse(m - rad * 0.36, m - rad * 0.42, rad * 0.26, rad * 0.16, -0.6, 0, Math.PI * 2); c.fill();
  }
  // el relieve de una burbuja hundida (va encima de su disco de color): borde oscuro, sombra por dentro arriba y la luz al revés, abajo
  function hundida(c, tam) {
    const m = tam / 2, rad = tam * 0.43;
    const gr = c.createRadialGradient(m, m + rad * 0.35, rad * 0.35, m, m, rad);
    gr.addColorStop(0, 'rgba(90, 30, 70, 0)'); gr.addColorStop(1, 'rgba(90, 30, 70, 0.34)');
    c.fillStyle = gr; c.beginPath(); c.arc(m, m, rad, 0, Math.PI * 2); c.fill();
    c.lineWidth = Math.max(1, tam * 0.05);
    c.strokeStyle = 'rgba(90, 30, 70, 0.5)'; c.beginPath(); c.arc(m, m, rad, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.45)';
    c.beginPath(); c.ellipse(m + rad * 0.3, m + rad * 0.48, rad * 0.26, rad * 0.12, -0.5, 0, Math.PI * 2); c.fill();
  }
  // la burbuja viva: su sombra en la bandeja, el botón y su carita (`baja`: la carita un poco más abajo, para dejar sitio a la nata de la doble)
  function viva(c, tam, im, color, pintaCara, baja = false) {
    const m = tam / 2;
    c.fillStyle = 'rgba(150, 60, 110, 0.3)';
    c.beginPath(); c.ellipse(m, m + tam * 0.36, tam * 0.36, tam * 0.11, 0, 0, Math.PI * 2); c.fill();
    if (im) c.drawImage(im, tam * 0.02, 0, tam * 0.96, tam * 0.96); else burbujaCodigo(c, tam, color);
    if (baja) pintaCara(c, m, m * 1.16, tam * 0.25); else pintaCara(c, m, m * 0.98, tam * 0.3);
  }

  function crea({ creaLienzo, imagen, doble = () => null, colores, caras = 1, cara = () => {} }) {
    const cache = new Map();
    // el lienzo pequeño de la burbuja de color k con la carita v (o del relieve de la hundida) a `tam` píxeles de pantalla; `entera` = doble sin tocar
    function sprite(k, v, tam, entera = false) {
      const clave = (entera ? 50000000 : 0) + (k + 1) * 100000 + v * 1000 + tam;
      let s = cache.get(clave);
      if (s) return s;
      if (cache.size >= TOPE_CACHE) cache.clear();
      s = creaLienzo(tam, tam);
      const c = s.getContext('2d');
      const nata = entera ? doble(k) : null;
      if (k === HUNDIDA) hundida(c, tam); else viva(c, tam, nata || imagen(k), colores[k], (cc, cx, cy, r) => cara(cc, cx, cy, r, v), !!nata);
      cache.set(clave, s);
      return s;
    }
    // el trozo del lienzo de 512x512 `origen` que cae en la ventana, estirado a su sitio
    function estira(c, origen, cam, vista) {
      const [bx, by] = PP_RAID_CAMARA.aTablero(cam, vista, vista.x, vista.y);
      c.imageSmoothingEnabled = cam.z < 2;   // muy de lejos, suave; al acercar, cada burbuja un cuadradito
      c.drawImage(origen, bx, by, vista.w / cam.z, vista.h / cam.z, vista.x, vista.y, vista.w, vista.h);
    }
    function casillas(c, { cam, vista, zona, tablero, escala, dibujo, entera = () => false }) {
      const T = PP_RAID_TABLERO, r = PP_RAID_CAMARA.visibles(cam, vista, zona);
      const tam = Math.max(4, Math.round(cam.z * escala / 2) * 2), paso = cam.z;   // de dos en dos píxeles: menos tamaños que guardar al pellizcar
      const [ox, oy] = PP_RAID_CAMARA.aPantalla(cam, vista, r.x0, r.y0), relieve = sprite(HUNDIDA, 0, tam);
      c.imageSmoothingEnabled = true;
      for (let y = r.y0; y < r.y1; y++) {
        for (let x = r.x0; x < r.x1; x++) {
          const px = ox + (x - r.x0) * paso, py = oy + (y - r.y0) * paso;
          if (T.viva(tablero, x, y)) { c.drawImage(sprite(PP_RAID_LEJOS.indiceColor(x, y, colores.length), caraDe(x, y, caras), tam, entera(x, y)), px, py, paso, paso); continue; }
          c.fillStyle = colorCss(dibujo.pixeles[y * 512 + x]);   // hundida: del color que le toca del dibujo
          c.beginPath(); c.arc(px + paso / 2, py + paso / 2, paso * 0.43, 0, Math.PI * 2); c.fill();
          c.drawImage(relieve, px, py, paso, paso);
        }
      }
    }
    // (quien llama ya ha recortado el lienzo a la bandeja) o = { cam, vista, zona, tablero, lejos (lienzo de puntos), dibujo (el dibujo escondido,
    // PP_RAID_DIBUJO: se usan sus `pixeles`), escala (píxeles reales por píxel de diseño), entera(x, y) (¿es una burbuja doble sin tocar?) }
    function pinta(c, o) {
      c.save();
      c.fillStyle = BANDEJA; c.fillRect(o.vista.x, o.vista.y, o.vista.w, o.vista.h);
      if (o.cam.z < Z_BURBUJAS) estira(c, o.lejos, o.cam, o.vista); else casillas(c, o);
      c.restore();
    }
    return Object.freeze({ pinta, limpia: () => cache.clear() });
  }
  return Object.freeze({ Z_BURBUJAS, crea, caraDe });
})();

;
// Fans of Pop · RAID, la FIESTA de la superbomba (tarea 460; Pepins, 29-11-2026: «para ver el alcance», «nada violento, algo kawaii y cozy»,
// «con mucho arcoíris, más grande y más largo», «las tres, al azar»). Tres dibujos de FIESTA.dura segundos, uno al azar cada vez:
// · 'burbuja': una burbuja gigante tornasolada del tamaño del alcance que se infla con carita feliz, tiembla y hace pop soltando corazones,
//   estrellas y brillos;
// · 'arcoiris': un arcoíris que crece de lado a lado del alcance, con una nube con carita en cada pie, y una lluvia suave de corazones y estrellas;
// · 'flor': una flor enorme con pétalos de los colores del arcoíris que se abre desde el centro, con carita, y al final suelta los pétalos.
// Las tres empiezan con el ARO de arcoíris que marca el alcance. Usan los dibujos del juego (f-nube, i-vida, fx-estrellita, fx-estrella); si uno
// no ha llegado, una bolita pastel de su color. pinta(c, f, px, py, radio, imagen): `f` = { tipo, t } (t en segundos); (px, py) = la casilla en
// pantalla; `radio` = el del alcance en píxeles. Sin estado, reloj ni azar: el tipo lo elige efectos.js.
'use strict';
const PP_RAID_SUPERFX = (() => {
  const TAU = Math.PI * 2;
  const FIESTA = Object.freeze({ dura: 3, tipos: Object.freeze(['burbuja', 'arcoiris', 'flor']) });
  const ARCOIRIS = Object.freeze(['#ff8fb1', '#ffb36b', '#ffe36e', '#9be58a', '#8fd4ff', '#c9a8ff']);
  const LLUVIA = Object.freeze(['i-vida', 'fx-estrellita', 'fx-estrella', 'i-vida', 'fx-estrellita']);
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const suave = k => 1 - Math.pow(1 - k, 3);
  const rebote = k => (k <= 0 ? 0 : k >= 1 ? 1 : suave(k) * (1 + 0.15 * Math.sin(k * Math.PI)));   // crece pasándose un poco, como un globo

  // un dibujo del juego centrado en (x, y) con lado `tam`; si no ha llegado, una bolita de su color con brillo
  function pieza(c, imagen, k, x, y, tam, col) {
    if (tam <= 0) return;
    const im = imagen(k);
    if (im) { c.drawImage(im, x - tam / 2, y - tam / 2, tam, tam); return; }
    c.fillStyle = col; c.beginPath(); c.arc(x, y, tam / 2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.beginPath(); c.arc(x - tam * 0.15, y - tam * 0.15, tam * 0.14, 0, TAU); c.fill();
  }
  // una carita kawaii (ojos, mofletes y sonrisa) de tamaño `s` centrada en (x, y)
  function carita(c, x, y, s) {
    c.fillStyle = '#5a3a4a';
    for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * 0.32, y - s * 0.05, s * 0.09, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255, 130, 170, 0.6)';
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * s * 0.5, y + s * 0.14, s * 0.13, s * 0.08, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#5a3a4a'; c.lineWidth = Math.max(2, s * 0.06); c.lineCap = 'round';
    c.beginPath(); c.arc(x, y + s * 0.06, s * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  // el anillo de arcoíris en el borde del alcance: seis tramos de colores que giran
  function aro(c, px, py, r, t, ancho) {
    if (r <= 0) return;
    c.lineWidth = ancho; c.lineCap = 'round';
    ARCOIRIS.forEach((col, i) => {
      const a = t * 0.8 + (i / ARCOIRIS.length) * TAU;
      c.strokeStyle = col; c.beginPath(); c.arc(px, py, r, a, a + TAU / ARCOIRIS.length - 0.08); c.stroke();
    });
  }
  // corazones y estrellas que salen del centro hacia fuera al ritmo `k` (0 a 1) y se apagan
  function brillos(c, imagen, px, py, radio, k, n) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.globalAlpha *= 1 - k;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + i * 0.37, d = radio * (0.2 + 1.1 * suave(k)) * (0.8 + (i % 3) * 0.15);
      pieza(c, imagen, LLUVIA[i % LLUVIA.length], px + Math.cos(a) * d, py + Math.sin(a) * d, radio * 0.3, ARCOIRIS[i % ARCOIRIS.length]);
    }
    c.restore();
  }

  /* ---------- la burbuja gigante: se infla, tiembla y hace pop ---------- */
  function burbuja(c, imagen, px, py, radio, t) {
    const infla = rebote(tramo(t, 0.1, 1.1)), tiembla = Math.sin(t * 18) * 0.04 * tramo(t, 1.1, 1.3) * (1 - tramo(t, 1.9, 2.1));
    if (t < 2.1 && infla > 0) {
      const r = radio * 0.95 * infla, a0 = c.globalAlpha;   // a0: el desvanecido de toda la fiesta, que se respeta
      c.save(); c.translate(px, py); c.scale(1 + tiembla, 1 - tiembla);
      // relleno rosa crema tornasolado (unos aros pastel de dentro afuera) y el borde de arcoíris, grueso, alrededor de toda la burbuja
      ARCOIRIS.forEach((col, i) => { c.globalAlpha = a0 * 0.16; c.fillStyle = col; c.beginPath(); c.arc(-r * 0.05 * i / 6, -r * 0.05 * i / 6, r * (1 - i * 0.12), 0, TAU); c.fill(); });
      c.globalAlpha = a0 * 0.4; c.fillStyle = '#fff0f8'; c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); c.fill();
      c.globalAlpha = a0;
      ARCOIRIS.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = Math.max(4, r * 0.07); c.beginPath(); c.arc(0, 0, r, (i / 6) * TAU + t, ((i + 1) / 6) * TAU + t); c.stroke(); });
      c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, TAU); c.fill();
      carita(c, 0, r * 0.05, r * 0.55);
      c.restore();
    }
    // el POP: un aro blanco que se abre de golpe y una lluvia de corazones y estrellas hacia fuera
    const pop = tramo(t, 2.1, 2.45);
    if (pop > 0 && pop < 1) { c.save(); c.globalAlpha *= 1 - pop; c.strokeStyle = '#ffffff'; c.lineWidth = radio * 0.08 * (1 - pop) + 2; c.beginPath(); c.arc(px, py, radio * (0.95 + 0.4 * pop), 0, TAU); c.stroke(); c.restore(); }
    brillos(c, imagen, px, py, radio, tramo(t, 2.1, FIESTA.dura), 24);
  }

  /* ---------- el arcoíris con dos nubes y lluvia de corazones ---------- */
  function arcoiris(c, imagen, px, py, radio, t) {
    const crece = suave(tramo(t, 0.15, 1.1)), base = py + radio * 0.35, ancho = radio * 0.1;
    ARCOIRIS.forEach((col, i) => {
      c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = 'round';
      c.beginPath(); c.arc(px, base, radio * 1.05 - i * ancho, Math.PI, Math.PI + Math.PI * crece); c.stroke();
    });
    const nube = suave(tramo(t, 0.05, 0.5)) * radio * 0.6;
    for (const d of [-1, 1]) {
      const x = px + d * (radio * 1.05 - ancho * 2.5);
      pieza(c, imagen, 'f-nube', x, base, nube, '#fff6fb');
      if (!imagen('f-nube') && nube > 0) carita(c, x, base, nube * 0.6);
    }
    const llueve = tramo(t, 0.9, 1.2) * (1 - tramo(t, FIESTA.dura - 0.4, FIESTA.dura));
    if (llueve <= 0) return;
    c.save(); c.globalAlpha *= llueve;
    for (let i = 0; i < 16; i++) {
      const x = px + ((i + 0.5) / 16 * 2 - 1) * radio * 0.9, cae = (t * radio * 0.5 + i * radio * 0.29) % (radio * 1.3);
      pieza(c, imagen, LLUVIA[i % LLUVIA.length], x + Math.sin(t * 3 + i) * radio * 0.04, base - radio * 0.95 + cae, radio * 0.18, ARCOIRIS[i % ARCOIRIS.length]);
    }
    c.restore();
  }

  /* ---------- la flor gigante: se abre, gira despacio y suelta los pétalos ---------- */
  function flor(c, imagen, px, py, radio, t) {
    const abre = rebote(tramo(t, 0.1, 1.1)), suelta = suave(tramo(t, 2.1, FIESTA.dura)), n = 8;
    c.save();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t * 0.4, d = radio * 0.45 * abre + radio * 0.9 * suelta;
      c.save(); c.globalAlpha *= 1 - suelta; c.translate(px + Math.cos(a) * d, py + Math.sin(a) * d); c.rotate(a + suelta * 3);
      c.fillStyle = ARCOIRIS[i % ARCOIRIS.length]; c.beginPath(); c.ellipse(0, 0, radio * 0.42 * abre, radio * 0.24 * abre, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.45)'; c.beginPath(); c.ellipse(-radio * 0.08 * abre, -radio * 0.06 * abre, radio * 0.16 * abre, radio * 0.07 * abre, 0, 0, TAU); c.fill();
      c.restore();
    }
    const centro = radio * 0.32 * abre * (1 - suelta);
    if (centro > 0) {
      c.fillStyle = '#ffe36e'; c.beginPath(); c.arc(px, py, centro, 0, TAU); c.fill();
      c.fillStyle = '#ffd03a'; c.beginPath(); c.arc(px, py + centro * 0.1, centro * 0.85, 0, Math.PI); c.fill();
      carita(c, px, py, centro);
    }
    c.restore();
    brillos(c, imagen, px, py, radio, tramo(t, 2.1, FIESTA.dura), 12);
  }

  const DIBUJA = Object.freeze({ burbuja, arcoiris, flor });
  function pinta(c, f, px, py, radio, imagen) {
    c.save();
    c.globalAlpha = 1 - tramo(f.t, FIESTA.dura - 0.35, FIESTA.dura);
    aro(c, px, py, radio * suave(tramo(f.t, 0, 0.4)), f.t, Math.max(4, radio * 0.06));
    (DIBUJA[f.tipo] || burbuja)(c, imagen, px, py, radio, f.t);
    c.restore();
  }
  return Object.freeze({ FIESTA, pinta });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SUPERFX;

;
// Fans of Pop · RAID, los efectos (adaptador de pantalla, tarea 448, nodo n4; Pepins: «reventar con zumo», «ver jugar al otro», «cofres con lluvia
// de monedas»): lo que se mueve encima del tablero. Guarda y pinta:
// · los POPS: cada burbuja reventada suelta un aro que crece (blanco y rosa las tuyas, AZUL las de otro jugador) y unas chispas (PP_CHISPAS);
// · los COFRES que esperan la confirmación del servidor (bailan en su casilla hasta que llega, tarde lo que tarde) y la LLUVIA DE MONEDAS;
// · los TEXTOS que flotan (+5, +45 monedas), el letrero de la RACHA (el kawaii de los combos) y el TEMBLOR de la pantalla.
// Los pops y los cofres van en casillas del tablero (siguen a la cámara); lo demás, en píxeles de diseño. Sin reloj: avanza(dt) lo mueve.
// · crea({ azar, chispas, imagen, combo, comboChico, colorDe }) → objeto; `chispas(x, y)` da las partículas de un pop (PP_CHISPAS.chispas con su azar);
//   `combo` pinta el letrero de combos junto al toque (ppComboJunto) y `comboChico` en un sitio fijo y a escala (ppComboEn); `colorDe(x, y)` = el color de la burbuja de esa casilla (gotitas y aplastado).
//   Depende de PP_RAID_CAMARA y PP_RAID_SUPERFX.
'use strict';
const PP_RAID_FX = (() => {
  const POP_DUR = 0.34, TOPE_POPS = 140, TOPE_PARTS = 420;
  const MIA = Object.freeze({ aro: '#ffffff', relleno: 'rgba(255, 110, 199, 0.55)' });
  const AJENA = Object.freeze({ aro: '#6fb8ff', relleno: 'rgba(143, 212, 255, 0.6)' });
  // el estallido de la superbomba: los dibujitos que suelta (img-liso/; si uno no ha llegado, un círculo de su color) y lo que dura el destello
  const ESTALLIDO = Object.freeze({
    cuantas: 40, onda: 0.6,
    dibujos: Object.freeze(['fx-estrella', 'fx-flor', 'i-vida', 'fx-polvo-hada', 'fx-burbuja-rosa', 'fx-estrellita', 'i-petalo', 'fx-perla', 'i-cereza']),
    colores: Object.freeze(['#ffe36e', '#ffb3d9', '#ff7ab8', '#e4f8b0', '#ffc6e6', '#fff0a0', '#ffd0e0', '#fff6fb', '#ff8a9a']),
  });

  function crea({ azar, chispas, imagen = () => null, combo = null, comboChico = null, colorDe = () => '#ff9ccf' }) {
    const e = { pops: [], parts: [], textos: [], cofres: [], ondas: [], dibujitos: [], fiestas: [], temblor: 0, racha: { n: 0, t: 9 }, hito: null };
    const entre = (a, b) => a + azar() * (b - a);

    // una burbuja reventada en la casilla (x, y); `ajena` = la reventó otro jugador
    // `tocada`: una burbuja doble que se queda con su primer pop (sigue viva): solo el aro, sin gotitas ni aplastado
    function pop(x, y, ajena = false, tocada = false) {
      if (e.pops.length >= TOPE_POPS) e.pops.shift();
      e.pops.push({ x, y, t: 0, ajena, tocada, hechas: false });
    }
    function flota(s, x, y, col = '#fff', tam = 30) { e.textos.push({ s, x, y, col, tam, t: 0 }); }
    function cofreEspera(x, y, monedas) { e.cofres.push({ x, y, monedas, t: 0 }); }
    // el cofre de (x, y) se abre: deja de esperar; devuelve si estaba
    function cofreQuita(x, y) {
      const antes = e.cofres.length;
      e.cofres = e.cofres.filter(k => k.x !== x || k.y !== y);
      return e.cofres.length < antes;
    }
    // lluvia de monedas: un surtidor desde (px, py) y otras que caen desde arriba a lo ancho de la ventana
    function lluvia(px, py, vista, cuantas) {
      for (let k = 0; k < cuantas; k++) {
        const arriba = k % 2 === 0;
        e.parts.push(arriba
          ? { x: entre(vista.x + 20, vista.x + vista.w - 20), y: vista.y - entre(10, 160), vx: entre(-40, 40), vy: entre(120, 260), g: 520, r: entre(7, 11), t: 0, vida: entre(1.3, 2.1), moneda: true, giro: entre(0, 6) }
          : { x: px, y: py, vx: entre(-230, 230), vy: entre(-520, -220), g: 900, r: entre(6, 10), t: 0, vida: entre(0.9, 1.5), moneda: true, giro: entre(0, 6) });
      }
    }
    // deja solo los cofres que cumplen sigue(x, y)
    function cofresSolo(sigue) { e.cofres = e.cofres.filter(k => sigue(k.x, k.y)); }
    function confeti(lista) { e.parts.push(...lista); }
    // el ESTALLIDO kawaii de la superbomba (tarea 460; Pepins: «una explosión de cosas bonitas») en (px, py), píxeles de diseño: un destello
    // pastel que crece y un anillo de dibujitos del juego (estrellas, flores, corazones, polvo de hada, burbujas rosas…) que salen girando
    function estallido(px, py) {
      e.ondas.push({ x: px, y: py, t: 0 });
      for (let k = 0; k < ESTALLIDO.cuantas; k++) {
        const a = (k / ESTALLIDO.cuantas) * Math.PI * 2 + entre(-0.15, 0.15), v = entre(170, 420);
        e.dibujitos.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, r: entre(18, 30), t: 0, vida: entre(1.1, 1.7),
                       img: ESTALLIDO.dibujos[k % ESTALLIDO.dibujos.length], giro: entre(0, 6), vgiro: entre(-5, 5), col: ESTALLIDO.colores[k % ESTALLIDO.colores.length] });
      }
    }
    // la FIESTA de la superbomba en la casilla (bx, by) del tablero (sigue a la cámara mientras se aleja): una de las de
    // js/modos/raid/adaptadores/superbomba-fx.js al azar (burbuja gigante, arcoíris o flor)
    function fiesta(bx, by) {
      const tipos = PP_RAID_SUPERFX.FIESTA.tipos;
      e.fiestas.push({ x: bx + 0.5, y: by + 0.5, t: 0, tipo: tipos[Math.min(tipos.length - 1, Math.floor(azar() * tipos.length))] });
    }
    function tiembla(fuerza) { e.temblor = Math.max(e.temblor, fuerza); }
    // la racha sube a n; `hito` = merece fiesta (PP_RAID_ZUMO.esHito): solo entonces sale el letrero grande junto al dedo (x, y), en píxeles de
    // diseño (Pepins, 29-11-2026: tapaba las burbujas al salir en cada toque); los demás, chico en la esquina
    function racha(n, x, y, hito = false) {
      e.racha = { n, t: 0 };
      if (hito) e.hito = { n, t: 0, x, y }; else if (n < 2) e.hito = null;   // la racha se rompió: fuera también el grande
    }

    function avanza(dt) {
      for (const p of e.pops) p.t += dt;
      e.pops = e.pops.filter(p => p.t < POP_DUR);
      for (const p of e.parts) { p.t += dt; p.vy += (p.g === undefined ? 0 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (const p of e.dibujitos) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vgiro * dt; }
      e.dibujitos = e.dibujitos.filter(p => p.t < p.vida);
      for (const h of e.fiestas) h.t += dt;
      e.fiestas = e.fiestas.filter(h => h.t < PP_RAID_SUPERFX.FIESTA.dura);
      for (const o of e.ondas) o.t += dt;
      e.ondas = e.ondas.filter(o => o.t < ESTALLIDO.onda);
      e.parts = e.parts.filter(p => p.t < p.vida).slice(-TOPE_PARTS);
      for (const x of e.textos) { x.t += dt; x.y -= 70 * dt; }
      e.textos = e.textos.filter(x => x.t < 1);
      for (const k of e.cofres) k.t += dt;
      e.temblor = Math.max(0, e.temblor - dt * 3);
      e.racha.t += dt;
      if (e.hito && (e.hito.t += dt) > 2) e.hito = null;   // el grande ya se apagó (dura 1,1 s)
    }

    // las gotitas del color de la burbuja que saltan y caen, como al hacer pop en un nivel (ppFxToque, js/comun/dibujo/efectos.js)
    function gotitas(px, py, col, n) {
      for (let k = 0; k < n; k++) {
        const a = entre(0, Math.PI * 2), v = entre(80, 200);
        e.parts.push({ x: px, y: py - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, g: 700, r: entre(3, 6), t: 0, vida: entre(0.35, 0.6), col });
      }
    }
    // la burbuja se aplasta antes de hundirse: un óvalo de su color que se ensancha y baja (solo las tuyas y de cerca, la primera mitad del pop)
    function aplasta(c, px, py, r, col, k) {
      if (k > 0.5) return;
      const q = k / 0.5;
      c.globalAlpha = 1;
      c.fillStyle = col; c.beginPath(); c.ellipse(px, py + r * 0.3 * q, r * (0.9 + 0.35 * q), r * (0.9 - 0.65 * q), 0, 0, Math.PI * 2); c.fill();
    }
    function pintaPops(c, cam, vista) {
      for (const p of e.pops) {
        const [px, py] = PP_RAID_CAMARA.aPantalla(cam, vista, p.x + 0.5, p.y + 0.5);
        const k = p.t / POP_DUR, est = p.ajena ? AJENA : MIA, r = Math.max(5, cam.z * 0.5) * (0.5 + k * 0.9);
        if (!p.hechas && cam.z >= 12) { p.hechas = true; e.parts.push(...chispas(px, py).slice(0, p.ajena ? 3 : 8)); if (!p.ajena && !p.tocada) gotitas(px, py, colorDe(p.x, p.y), 5); }
        if (!p.ajena && !p.tocada && cam.z >= 12) aplasta(c, px, py, cam.z * 0.42, colorDe(p.x, p.y), k);
        c.globalAlpha = 1 - k;
        c.fillStyle = est.relleno; c.beginPath(); c.arc(px, py, r * 0.8, 0, Math.PI * 2); c.fill();
        c.lineWidth = Math.max(2, cam.z * 0.09); c.strokeStyle = est.aro; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
    }
    // el cofre de Pop (i-cofre) bailando, centrado en (px, py); si su dibujo no está cargado, uno pintado por código
    function cofre(c, px, py, tam, t) {
      const im = imagen('i-cofre');
      c.save(); c.translate(px, py); c.rotate(Math.sin(t * 22) * 0.16);
      if (im) { c.drawImage(im, -tam * 0.65, -tam * 0.65, tam * 1.3, tam * 1.3); c.restore(); return; }
      c.scale(tam / 40, tam / 40);
      c.fillStyle = '#7a4a00'; c.fillRect(-17, -12, 34, 27);
      c.fillStyle = '#ffb800'; c.fillRect(-14, -9, 28, 21);
      c.fillStyle = '#c27a00'; c.fillRect(-17, -2, 34, 5);
      c.fillStyle = '#fff3a0'; c.fillRect(-4, -4, 8, 9);
      c.restore();
    }
    function pintaCofres(c, cam, vista) {
      for (const k of e.cofres) {
        const [px, py] = PP_RAID_CAMARA.aPantalla(cam, vista, k.x + 0.5, k.y + 0.5);
        cofre(c, px, py - Math.abs(Math.sin(k.t * 9)) * cam.z * 0.25, Math.max(16, cam.z * 0.95), k.t);
      }
    }
    // las fiestas de la superbomba, en su casilla y con el radio de su alcance (`radio` casillas) a la escala de la cámara
    function pintaFiestas(c, cam, vista, radio) {
      for (const h of e.fiestas) {
        const [px, py] = PP_RAID_CAMARA.aPantalla(cam, vista, h.x, h.y);
        PP_RAID_SUPERFX.pinta(c, h, px, py, (radio + 0.5) * cam.z, imagen);
      }
    }
    // el destello del estallido: un círculo rosa crema que crece y se apaga, con un aro blanco
    function pintaOndas(c) {
      for (const o of e.ondas) {
        const k = o.t / ESTALLIDO.onda, r = 30 + k * 210;
        c.globalAlpha = (1 - k) * 0.55; c.fillStyle = '#fff0f8'; c.beginPath(); c.arc(o.x, o.y, r, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1 - k; c.lineWidth = 10 * (1 - k) + 2; c.strokeStyle = '#ffb3d9'; c.beginPath(); c.arc(o.x, o.y, r, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
    }
    // un dibujito del estallido, girando y creciendo al salir; si su dibujo no ha llegado, un círculo de su color
    function dibujito(c, p, k) {
      const im = imagen(p.img), tam = p.r * Math.min(1, p.t * 6) * (0.6 + 0.4 * k) * 2;
      c.globalAlpha = Math.min(1, k * 2.5);
      if (!im) { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, tam / 2, 0, Math.PI * 2); c.fill(); return; }
      c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.drawImage(im, -tam / 2, -tam / 2, tam, tam); c.restore();
    }
    // `paso`: se pinta una de cada `paso` (el «Ahorro de batería» del juego da 2: PP_AHORRO.pasoParticulas). El estallido de la superbomba va
    // aparte y encima: con cientos de pops a la vez, las chispas llenan su tope y no deben echarlo ni taparlo
    function pintaParts(c, paso = 1) {
      monedasYChispas(c, paso);
      pintaOndas(c);
      for (const p of e.dibujitos) dibujito(c, p, 1 - p.t / p.vida);
      c.globalAlpha = 1;
    }
    function monedasYChispas(c, paso) {
      for (let i = 0; i < e.parts.length; i += paso) {
        const p = e.parts[i];
        const k = 1 - p.t / p.vida;
        if (!p.moneda) { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r * k, 0, Math.PI * 2); c.fill(); continue; }
        const ancho = Math.abs(Math.cos(p.giro + p.t * 9)) * p.r + 1.5;
        c.globalAlpha = Math.min(1, k * 3);
        const im = imagen('i-moneda');   // la moneda de Pop, girando (se estrecha y se ensancha)
        if (im) { c.drawImage(im, p.x - ancho * 1.5, p.y - p.r * 1.5, ancho * 3, p.r * 3); continue; }
        c.fillStyle = '#c27a00'; c.beginPath(); c.ellipse(p.x, p.y + 1.5, ancho, p.r, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(p.x, p.y, ancho, p.r, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff3a0'; c.beginPath(); c.ellipse(p.x - ancho * 0.25, p.y - p.r * 0.3, ancho * 0.3, p.r * 0.3, 0, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
    }
    // `texto(c, s, x, y, tam, col, borde)` es el de Pop (ppTexto): letra gordita con borde
    function pintaTextos(c, texto) {
      for (const x of e.textos) {
        c.globalAlpha = Math.min(1, (1 - x.t) * 2.5);
        texto(c, x.s, x.x, x.y, x.tam * (1 + Math.max(0, 0.18 - x.t) * 2.5), x.col, '#7a2a5a');
      }
      c.globalAlpha = 1;
    }
    // el letrero de la RACHA: el mismo letrero kawaii de los combos de los niveles (js/comun/combos/combo-letrero.js). Chico y fijo en `esquina` = { x, y, s }
    // (`comboChico` = ppComboEn) en cada toque; en los hitos, además, el grande junto al toque y dentro de `caja` = { arriba, abajo } (`combo` =
    // ppComboJunto). Saltan al subir y se apagan solos si no sigues
    function pintaRacha(c, caja, esquina) {
      if (comboChico && esquina && e.racha.n >= 2) comboChico(c, e.racha.n, e.racha.t, esquina.x, esquina.y, esquina.s);
      if (combo && e.hito) combo(c, e.hito.n, e.hito.t, e.hito.x, e.hito.y, caja);
    }
    // el desplazamiento del temblor en este fotograma
    const sacudida = () => (e.temblor > 0 ? [entre(-1, 1) * e.temblor * 9, entre(-1, 1) * e.temblor * 9] : [0, 0]);
    const hayCofre = (x, y) => e.cofres.some(k => k.x === x && k.y === y);

    return Object.freeze({
      pop, flota, cofreEspera, cofreQuita, cofresSolo, hayCofre, lluvia, confeti, estallido, fiesta, tiembla, racha, avanza, sacudida,
      pintaPops, pintaCofres, pintaFiestas, pintaParts, pintaTextos, pintaRacha,
      cuenta: () => ({ pops: e.pops.length, parts: e.parts.length, cofres: e.cofres.length, ondas: e.ondas.length, dibujitos: e.dibujitos.length, fiestas: e.fiestas.length }),
    });
  }
  return Object.freeze({ crea });
})();

;
// Fans of Pop · RAID, el jefe CEO en pantalla (adaptador de pantalla, tarea 448, nodo n4; Pepins 28-11-2026: «tenemos una imagen del CEO slime»):
// pinta el dibujo del CEO slime de Pop (sl-ceo) y le pone el humor por encima (PP_RAID_CEO), al estilo del juego: se mece, se aplasta cuando le
// dan, tiembla y saca venitas de enfado, suda gotitas si está nervioso y le dan vueltas las estrellas cuando pierde.
// · pinta(c, { x, y, tam, humor, t, golpe, imagen }): centrado en (x, y), `tam` = lado en píxeles de diseño, `t` en segundos, `golpe` de 1 (le
//   acaban de dar) a 0, `imagen(k)` da un dibujo de Pop o null. · caja({ x, y, tam }) → { x, y, w, h }: dónde tocarle.
'use strict';
const PP_RAID_CEO_PINTA = (() => {
  // lo que lleva encima cada humor: venitas de enfado, gotas de sudor, temblor y estrellas de mareo
  const GESTOS = Object.freeze({
    chulo: {}, gana: { brillo: true }, molesto: { venas: 1 }, nervioso: { sudor: true, temblor: 0.5 },
    furioso: { venas: 2, temblor: 1 }, pelea: { venas: 2, temblor: 1 }, vencido: { mareo: true, caido: true },
  });
  // una venita de enfado (la cruz roja de los dibujos), que late
  function vena(c, x, y, r, t) {
    const k = 1 + Math.sin(t * 9) * 0.15;
    c.save(); c.translate(x, y); c.scale(k, k);
    c.strokeStyle = '#ff4a6a'; c.lineWidth = r * 0.34; c.lineCap = 'round';
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.beginPath(); c.arc(sx * r, sy * r, r * 0.72, Math.atan2(-sy, -sx) - 0.75, Math.atan2(-sy, -sx) + 0.75); c.stroke(); }
    c.restore();
  }
  function gota(c, x, y, r) {
    c.fillStyle = '#8fd4ff'; c.strokeStyle = '#fff'; c.lineWidth = r * 0.3;
    c.beginPath(); c.moveTo(x, y - r * 1.5); c.quadraticCurveTo(x + r * 1.2, y + r * 0.4, x, y + r); c.quadraticCurveTo(x - r * 1.2, y + r * 0.4, x, y - r * 1.5); c.fill(); c.stroke();
  }
  function adornos(c, g, tam, t, imagen) {
    const u = tam / 100;
    if (g.venas) vena(c, 30 * u, -34 * u, 7 * u, t);
    if (g.venas > 1) vena(c, -34 * u, -22 * u, 5.5 * u, t + 0.4);
    if (g.sudor) for (const [sx, d] of [[-40, 0], [40, 0.5]]) gota(c, sx * u, (-22 + ((t + d) % 1) * 26) * u, 5 * u);
    const estrella = imagen('fx-estrellita') || imagen('i-estrella');
    if (g.mareo && estrella) for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; c.drawImage(estrella, Math.cos(a) * 30 * u - 8 * u, -46 * u + Math.sin(a) * 7 * u - 8 * u, 16 * u, 16 * u); }
    if (g.brillo && estrella) c.drawImage(estrella, 30 * u, -44 * u + Math.sin(t * 4) * 3 * u, 14 * u, 14 * u);
  }
  // sin dibujo cargado: un slime liso con sus mofletes, para no dejar el hueco
  function repuesto(c, tam) {
    c.fillStyle = '#5a5f73'; c.beginPath(); c.arc(0, 0, tam * 0.42, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffb3d9'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * tam * 0.24, tam * 0.08, tam * 0.07, 0, Math.PI * 2); c.fill(); }
  }

  function pinta(c, { x, y, tam, humor, t, golpe = 0, imagen }) {
    const g = GESTOS[humor] || GESTOS.chulo, im = imagen('sl-ceo');
    const tiembla = (g.temblor || 0) * Math.sin(t * 34) * tam * 0.018 + (golpe ? Math.sin(t * 70) * tam * 0.05 * golpe : 0);
    const respira = Math.sin(t * 2.4) * 0.03;
    c.save();
    c.fillStyle = 'rgba(196, 58, 132, 0.22)';
    c.beginPath(); c.ellipse(x, y + tam * 0.46, tam * 0.36, tam * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.translate(x + tiembla, y + tam * 0.5);   // se aplasta y se estira desde los pies
    c.rotate(g.caido ? 0.22 : Math.sin(t * 1.6) * 0.03);
    c.scale(1 + respira + golpe * 0.14, 1 - respira - golpe * 0.14);
    c.translate(0, -tam * 0.5);
    c.imageSmoothingEnabled = true;
    if (im) c.drawImage(im, -tam / 2, -tam / 2, tam, tam); else repuesto(c, tam);
    adornos(c, g, tam, t, imagen);
    c.restore();
  }
  const caja = ({ x, y, tam }) => ({ x: x - tam * 0.42, y: y - tam * 0.45, w: tam * 0.84, h: tam * 0.95 });

  return Object.freeze({ GESTOS, pinta, caja });
})();

;
// Fans of Pop · RAID, los ATAQUES del jefe CEO en la pelea a pantalla completa (adaptador de pantalla, tarea 488, nodo n5; Pepins 30-11-2026).
// Cuándo ataca y con qué lo dice el dominio (PP_RAID_PELEA.ataque, con la hora del servidor: todos los móviles ven el mismo a la vez):
// · maletín: se tapa con su maletín; tus golpes rebotan («¡PLONK!») y no se mandan.
// · facturas: le caen encima unas facturas (las mismas para todos); tócalas para romperlas; el toque en una factura no es golpe.
// · grito: tiembla todo y suelta una frase en grande.
// · avanza(r, ms, fase, p) cada fotograma · pinta(c, r, ms, fase, p) · bloquea(r, px, py, ms, fase, p) → true si el toque se lo queda el ataque.
// `p` = { x, y, tam } del CEO grande; `imagen(k)` da los dibujos de Yoshi (jefe-maletin, jefe-factura) si ya están.
// Con vida (tarea 525): el maletín se tambalea y suelta chispas al rebotar un golpe, y cada factura rota se deshace en trocitos de papel.
'use strict';
const PP_RAID_PELEA_ATAQUES = (() => {
  const estados = new WeakMap();   // por raid: { desde (el ataque en marcha), facturas: [{ x, y, giro }], rebote: { ms, x, y }, trozos: [] }
  const REBOTE_MS = 450, TROZOS_MS = 700, TROZOS = 6, CHISPAS = 8;
  const cfg = () => PP_CFG.raid.pelea;
  const de = r => estados.get(r) || (estados.set(r, { desde: null, facturas: [], rebote: null, trozos: [] }), estados.get(r));
  // un número de 0 a 1 que sale igual en todos los móviles para el mismo ataque y la misma factura
  const mezcla = (n, k) => { const s = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };

  function empieza(r, a, p) {
    const s = de(r);
    if (a.tipo === 'facturas') {
      s.facturas = Array.from({ length: cfg().ataques.facturas }, (_, k) => ({
        x: p.x + (mezcla(a.desdeMs, k) - 0.5) * p.tam * 0.8, y: p.y + (mezcla(a.desdeMs, k + 9) - 0.5) * p.tam * 0.7, giro: (mezcla(a.desdeMs, k + 17) - 0.5) * 0.8,
      }));
      ppBoing(0.7);
    } else if (a.tipo === 'grito') {
      r.fx.tiembla(1.6);
      r.fx.flota(tr('¡GRRR!'), p.x, p.y - p.tam * 0.55, '#ff4a6a', 70);
      play('wail');
      r.voces.ceo('furioso', true);
      ppVibra(60);
    } else { play('clank'); ppBoing(0.5); }
  }
  function avanza(r, ms, fase, p) {
    const s = de(r), a = PP_RAID_PELEA.ataque(ms, fase, cfg());
    if (a && a.desdeMs !== s.desde) { s.desde = a.desdeMs; empieza(r, a, p); }
    if (!a || a.tipo !== 'facturas') s.facturas = [];   // al acabar el ataque se las lleva el viento
  }

  // el maletín, de Yoshi si está; si no, uno dibujado, delante de la barriga
  // cuánto se tambalea el maletín tras un rebote (radianes): un vaivén que se apaga en REBOTE_MS
  function tambaleo(s, ms) {
    const t = s.rebote ? ms - s.rebote.ms : Infinity;
    return t < REBOTE_MS ? Math.sin(t / 35) * 0.35 * (1 - t / REBOTE_MS) : 0;
  }
  function maletin(c, p, a, imagen, giro) {
    const sube = Math.min(1, a.progreso * 8, (1 - a.progreso) * 8), w = p.tam * 0.62, h = w * 0.72;
    const y = p.y + p.tam * 0.38 - h * sube, cy = y + h / 2;
    c.save(); c.translate(p.x, cy); c.rotate(giro); c.translate(-p.x, -cy);
    dibujaMaletin(c, p.x - w / 2, y, w, h, imagen('jefe-maletin'));
    c.restore();
  }
  function dibujaMaletin(c, x, y, w, h, im) {
    if (im) { c.drawImage(im, x - w * 0.1, y - h * 0.2, w * 1.2, h * 1.4); return; }
    c.fillStyle = '#8a5230'; c.strokeStyle = '#3a1f10'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.stroke();
    c.fillStyle = '#ffc93a'; c.fillRect(x + w / 2 - w * 0.12, y - 16, w * 0.24, 18);
    c.fillRect(x + w * 0.15, y + h * 0.15, 18, 14); c.fillRect(x + w * 0.85 - 18, y + h * 0.15, 18, 14);
  }
  // las chispas del rebote: CHISPAS rayitas doradas que salen en círculo desde donde pegaste
  function chispas(c, s, ms) {
    const t = s.rebote ? (ms - s.rebote.ms) / REBOTE_MS : 1;
    if (t >= 1) return;
    c.save(); c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = 1 - t;
    for (let k = 0; k < CHISPAS; k++) {
      const ang = (k / CHISPAS) * Math.PI * 2, r0 = 20 + t * 90, r1 = r0 + 22;
      c.beginPath(); c.moveTo(s.rebote.x + Math.cos(ang) * r0, s.rebote.y + Math.sin(ang) * r0);
      c.lineTo(s.rebote.x + Math.cos(ang) * r1, s.rebote.y + Math.sin(ang) * r1); c.stroke();
    }
    c.restore();
  }
  // los trocitos de una factura rota: salen despedidos, giran y caen; se van solos al pasar TROZOS_MS
  function rompe(s, f, ms) {
    for (let k = 0; k < TROZOS; k++) {
      const ang = (k / TROZOS) * Math.PI * 2 + f.giro;
      s.trozos.push({ x: f.x, y: f.y, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260 - 180, giro: ang, desde: ms, rosa: k % 3 === 0 });
    }
  }
  function trozos(c, s, ms, tam) {
    s.trozos = s.trozos.filter(t => ms - t.desde < TROZOS_MS);
    const lado = tam * 0.06;
    for (const t of s.trozos) {
      const seg = (ms - t.desde) / 1000;
      c.save(); c.globalAlpha = 1 - (ms - t.desde) / TROZOS_MS;
      c.translate(t.x + t.vx * seg, t.y + t.vy * seg + 700 * seg * seg); c.rotate(t.giro + seg * 9);
      c.fillStyle = t.rosa ? '#ff9ccf' : '#fffbe8'; c.fillRect(-lado / 2, -lado / 3, lado, lado * 0.66);
      c.restore();
    }
  }
  function factura(c, f, tam, imagen) {
    const w = tam * 0.2, h = w * 1.3, im = imagen('jefe-factura');
    c.save(); c.translate(f.x, f.y); c.rotate(f.giro);
    if (im) c.drawImage(im, -w * 0.7, -h * 0.6, w * 1.4, h * 1.2);
    else {
      c.fillStyle = '#fffbe8'; c.strokeStyle = '#c9b49a'; c.lineWidth = 3;
      c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
      c.fillStyle = '#ff5fa2'; c.fillRect(-w / 2, -h / 2, w, h * 0.16);
      c.fillStyle = '#d8c8b8'; for (let k = 0; k < 4; k++) c.fillRect(-w * 0.35, -h * 0.15 + k * h * 0.14, w * 0.7, 3);
    }
    c.restore();
  }
  function pinta(c, r, ms, fase, p, imagen) {
    const a = PP_RAID_PELEA.ataque(ms, fase, cfg());
    const s = de(r);
    if (a && a.tipo === 'maletin') { maletin(c, p, a, imagen, tambaleo(s, ms)); chispas(c, s, ms); }
    for (const f of s.facturas) factura(c, f, p.tam, imagen);
    trozos(c, s, ms, p.tam);
  }

  const tocaFactura = (f, px, py, tam) => Math.abs(px - f.x) < tam * 0.13 && Math.abs(py - f.y) < tam * 0.16;
  function bloquea(r, px, py, ms, fase, p) {
    const s = de(r), k = s.facturas.findIndex(f => tocaFactura(f, px, py, p.tam));
    if (k >= 0) {
      rompe(s, s.facturas.splice(k, 1)[0], ms);
      r.fx.flota(tr('¡RAS!'), px, py - 30, '#fff', 34);
      ppPlop(1.4); ppVibra(10);
      return true;
    }
    if (!PP_RAID_PELEA.escudo(ms, fase, cfg())) return false;
    r.fx.flota(tr('¡PLONK!'), px, py - 40, '#9fe8ff', 40);
    s.rebote = { ms, x: px, y: py };
    ppBoing(1.6);
    return true;
  }

  return Object.freeze({ avanza, pinta, bloquea, tambaleo: (r, ms) => tambaleo(de(r), ms), trozos: r => de(r).trozos.length });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_ATAQUES;

;
// Fans of Pop · RAID, la PELEA contra el jefe CEO a pantalla completa (adaptador de pantalla, tarea 488, nodo n4; opción C del boceto que
// eligió Pepins el 30-11-2026). Tras el flag 'raid-jefe': cuando el CEO baja a pelear, el tablero se oscurece y el CEO ocupa casi toda la
// ventana; entra cayendo con foco, temblor y el rótulo «¡EL CEO BAJA EN PERSONA!»; cambia en sus 3 fases (PP_RAID_PELEA.fase), cada golpe
// saca un número grande y monedas, los golpes de los demás jugadores llegan desde los lados y al vencerle cae K.O. con lluvia de monedas.
// · enPelea(r): ¿se pinta la pelea? · sitio(r, v) → { x, y, tam } del CEO grande (o null) · pinta(c, r, v, dt, imagen)
// · golpe(r, px, py, dano): lo llama PP_RAID_SUCESOS tras un golpe tuyo que ha valido. Las poses de Yoshi (sl-ceo-<pose>) se cargan aquí;
//   mientras no estén, sale el CEO de siempre con el color de su fase.
// · Tarea 525: al subir de fase, destello, temblor, rótulo, sonido y frase del CEO; en la pelea suena la canción del CEO de Rumble
//   ('boss6'), más deprisa en la fase 3, y al acabar vuelve la de la raid (sinPelea, lo llama la pantalla).
'use strict';
const PP_RAID_PELEA_VISTA = (() => {
  const ANCHO = 540, CAE_S = 0.9, ROTULO = [0.55, 2.5], FOCO_S = 2.6, KO_S = 0.8;
  const POSES = Object.freeze(['sl-ceo-pelea', 'sl-ceo-sinchaqueta', 'sl-ceo-llora', 'sl-ceo-ko']);
  const BRILLO = Object.freeze([null, 'rgba(255, 122, 42, 0.55)', 'rgba(255, 42, 80, 0.7)']);   // el aura de cada fase
  const ROTULO_FASE = Object.freeze({ 2: '¡SE QUITA LA CHAQUETA!', 3: '¡ESTÁ LLORANDO!' }), DESTELLO_S = 0.35;
  const MUSICA = 'boss6', PRISA = 1.18;   // la canción del CEO en Rumble; la prisa, la de Rumble en la fase 2 de sus jefes
  const estados = new WeakMap();   // por raid abierta: { t, ko, vistos, mios }
  const poses = {};

  const activa = () => NUCLEO.flag('raid-jefe', 'Pop: pelea contra el jefe CEO de la raid a pantalla completa, con ataques, punto débil y golpe de equipo (tarea 488)', false);
  const enPelea = r => !!r && (r.humor === 'pelea' || r.humor === 'vencido') && activa();
  function cargaPoses() {
    for (const k of POSES) {
      if (k in poses) continue;
      poses[k] = null;
      const im = new Image();
      im.onload = () => { poses[k] = im; };
      const src = 'img-liso/' + k + '.png';
      im.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
    }
  }
  function de(r) {
    let s = estados.get(r);
    if (!s) { s = { t: 0, ko: null, vistos: r.resumen ? r.resumen.jefe.golpes : 0, mios: 0 }; estados.set(r, s); cargaPoses(); }
    return s;
  }
  const sitio = (r, v) => (enPelea(r) ? { x: v.x + v.w / 2, y: v.y + v.h * 0.5, tam: Math.min(v.w * 0.8, v.h * 0.62) } : null);
  const faseDe = r => (r.resumen ? PP_RAID_PELEA.fase(r.resumen.jefe.vida, r.resumen.jefe.golpes, PP_CFG.raid.pelea) : 1);
  // la hora del servidor ahora mismo (ms), con el desfase que se ve en cada estado que llega: los ataques y el punto débil van con ella
  function horaSrv(r, s) {
    if (r.resumen && r.resumen.ahora !== s.ahoraVisto) { s.ahoraVisto = r.resumen.ahora; s.desfase = r.resumen.ahora - Date.now(); }
    return Date.now() + (s.desfase || 0);
  }
  const sale = (t, d) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t / d)), 3);   // de 0 a 1, frenando al final

  // un golpe tuyo que ha valido: número grande, monedas que saltan y un temblor más fuerte que el de antes
  function golpe(r, px, py, dano = 1) {
    if (!enPelea(r)) return false;
    const s = de(r);
    s.mios += dano;
    r.fx.flota('-' + dano, px + (Math.random() - 0.5) * 60, py - 50, dano > 1 ? '#ffd84a' : '#fff', dano > 1 ? 64 : 46);
    r.fx.lluvia(px, py, r.vista(), dano > 1 ? 8 : 2);
    r.fx.tiembla(dano > 1 ? 1 : 0.6);
    if (dano > 1) play('slam');   // el punto débil: un golpe pesado
    return true;
  }
  // un toque en el CEO antes de pegarle: si lo para un ataque (el maletín, una factura) se lo queda el ataque y no hay golpe
  // (devuelve 'bloquea'); si brilla el punto débil y le das en la corbata, 'debil' (vale por cfg.debil.vale); si no, null: un golpe normal
  function toca(r, px, py) {
    if (!enPelea(r) || r.humor !== 'pelea') return null;
    const s = de(r), ms = horaSrv(r, s), fase = faseDe(r), p = sitio(r, r.vista());
    if (PP_RAID_PELEA_ATAQUES.bloquea(r, px, py, ms, fase, p)) return 'bloquea';
    return PP_RAID_PELEA.debil(ms, PP_CFG.raid.pelea).activo && enDebil(p, px, py) ? 'debil' : null;
  }
  // el punto débil: la corbata del CEO
  const debilDe = p => ({ x: p.x, y: p.y + p.tam * 0.17, r: p.tam * 0.12 });
  const enDebil = (p, px, py) => { const d = debilDe(p); return Math.hypot(px - d.x, py - d.y) <= d.r * 1.25; };
  function pintaDebil(c, p, ms, fase) {
    const d = debilDe(p), t = performance.now() / 1000;
    if (!PP_RAID_PELEA.debil(ms, PP_CFG.raid.pelea).activo || PP_RAID_PELEA.escudo(ms, fase, PP_CFG.raid.pelea)) return;
    c.save();
    c.strokeStyle = '#ffd84a'; c.lineWidth = 7; c.shadowColor = '#ffd84a'; c.shadowBlur = 18;
    c.beginPath(); c.arc(d.x, d.y, d.r * (1 + Math.sin(t * 10) * 0.12), 0, Math.PI * 2); c.stroke();
    c.restore();
    ppTexto(c, tr('¡PUNTO DÉBIL!'), d.x, d.y + d.r + 30, 26, '#ffd84a', 'center', '#7a1030');
  }
  // la barra del GOLPE DE EQUIPO (la carga la lleva el servidor: golpes de todos en la ventana) y su estallido cuando sube `veces`
  function pintaEquipo(c, r, p, ms) {
    const e = r.resumen && r.resumen.jefe.equipo;
    if (!e) return;
    const k = PP_RAID_PELEA.cargaVisible({ carga: e.carga, desdeMs: e.desde }, ms, PP_CFG.raid.pelea);
    const w = 300, x = p.x - w / 2, y = p.y + p.tam * 0.55;
    c.fillStyle = '#3a1030'; c.beginPath(); c.roundRect(x, y, w, 30, 15); c.fill();
    if (k > 0) { c.fillStyle = '#22d6b4'; c.beginPath(); c.roundRect(x + 4, y + 4, (w - 8) * k, 22, 11); c.fill(); }
    ppTexto(c, tr('GOLPE DE EQUIPO'), p.x, y + 22, 18, '#fff', 'center', '#3a1030');
  }
  function miraEquipo(r, s, p) {
    const e = r.resumen && r.resumen.jefe.equipo;
    if (!e) return;
    if (s.veces === undefined) { s.veces = e.veces; return; }
    if (e.veces <= s.veces) return;
    s.veces = e.veces;
    const dano = Math.min(PP_CFG.raid.pelea.equipo.dano, Math.max(0, r.resumen.jefe.golpes - s.vistos - s.mios));   // lo que quitó de verdad
    s.mios += dano;   // esa vida no la cuenta como golpes de otros
    r.fx.flota(tr('¡GOLPE DE EQUIPO!'), p.x, p.y - p.tam * 0.45, '#4ff0cf', 54);
    r.fx.flota('-' + dano, p.x, p.y, '#ffd84a', 90);
    r.fx.lluvia(p.x, p.y, r.vista(), 40);
    r.fx.tiembla(1.8);
    play('boom');
    ppVibra(80);
  }
  // vida que le has quitado tú sin golpe (el martillo o la superbomba contra el jefe): que no salga como de otros
  function tuyo(r, n) { if (enPelea(r)) de(r).mios += n; }
  // los golpes de los demás (lo que ha bajado su vida y no has hecho tú): un número que entra por un lado
  function ajenos(r, s, v) {
    const ahora = r.resumen.jefe.golpes, otros = ahora - s.vistos - s.mios;
    s.vistos = ahora; s.mios = 0;
    if (otros <= 0 || s.ko !== null) return;
    const izq = Math.random() < 0.5;
    r.fx.flota(tr('Equipo') + ' -' + otros, izq ? v.x + 70 : v.x + v.w - 70, v.y + v.h * (0.3 + Math.random() * 0.4), '#4ff0cf', 30);
  }

  function telon(c, v, s) {
    c.fillStyle = `rgba(28, 6, 30, ${0.8 * sale(s.t, 0.6)})`;
    c.fillRect(0, 0, ANCHO, PP_V.H);
    if (s.t >= FOCO_S) return;
    const a = 1 - Math.max(0, s.t - FOCO_S + 0.6) / 0.6;
    const g = c.createRadialGradient(v.x + v.w / 2, v.y + v.h * 0.5, 20, v.x + v.w / 2, v.y + v.h * 0.5, v.w * 0.6);
    g.addColorStop(0, `rgba(255, 240, 190, ${0.5 * a})`); g.addColorStop(1, 'rgba(255, 240, 190, 0)');
    c.fillStyle = g; c.fillRect(0, 0, ANCHO, PP_V.H);
  }
  // el aura de enfado de las fases 2 y 3, que late detrás del CEO
  function aura(c, tam, color, t) {
    const r = tam * (0.62 + Math.sin(t * 8) * 0.04), g = c.createRadialGradient(0, 0, tam * 0.2, 0, 0, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255, 42, 80, 0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  }
  // el CEO: su pose de Yoshi si ya está, si no el de siempre con el aura de su fase; se aplasta al pegarle y cae de lado al perder
  function ceo(c, r, s, p, fase, imagen) {
    const ko = s.ko !== null, t = performance.now() / 1000;
    const im = poses[POSES[ko ? 3 : fase - 1]] || imagen('sl-ceo');
    const cae = sale(s.t, CAE_S), y = p.y - (1 - cae) * (p.y + p.tam);
    const aplasta = (r.golpe || 0) * 0.16, respira = Math.sin(t * 2.4) * 0.03;
    c.save();
    c.fillStyle = 'rgba(0, 0, 0, 0.3)'; c.beginPath(); c.ellipse(p.x, p.y + p.tam * 0.47, p.tam * 0.36 * cae, p.tam * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.translate(p.x + (r.golpe ? Math.sin(t * 70) * p.tam * 0.03 * r.golpe : 0), y + p.tam * 0.5);
    c.rotate(ko ? Math.min(1.3, (s.t - s.ko) * 2.4) : Math.sin(t * 1.6) * 0.04);
    c.scale(1 + respira + aplasta, 1 - respira - aplasta);
    c.translate(0, -p.tam * 0.5);
    if (!ko && BRILLO[fase - 1]) aura(c, p.tam, BRILLO[fase - 1], t);
    if (im) c.drawImage(im, -p.tam / 2, -p.tam / 2, p.tam, p.tam);
    c.restore();
  }
  function rotulo(c, v, s) {
    if (s.t < ROTULO[0] || s.t > ROTULO[1] || s.ko !== null) return;
    const k = sale(s.t - ROTULO[0], 0.25);
    c.save(); c.translate(v.x + v.w / 2, v.y + v.h * 0.84); c.scale(k, k); c.rotate(-0.06);
    c.fillStyle = '#ff2a5a'; c.beginPath(); c.roundRect(-230, -52, 460, 104, 22); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
    ppTexto(c, tr('¡EL CEO BAJA'), 0, -12, 38, '#fff', 'center', '#7a1030');
    ppTexto(c, tr('EN PERSONA!'), 0, 32, 38, '#fff', 'center', '#7a1030');
    c.restore();
  }
  function knockout(c, r, v, s, p) {
    if (s.ko === null) return;
    const k = sale(s.t - s.ko - KO_S * 0.5, 0.3);
    if (k <= 0) return;
    c.save(); c.translate(v.x + v.w / 2, p.y - p.tam * 0.55); c.scale(k, k);
    ppTexto(c, tr('¡K.O.!'), 0, 0, 96, '#ffd84a', 'center', '#7a1030');
    c.restore();
  }
  // cuando le vencen: una vez, lluvia de monedas grande y temblor
  // al subir de fase (no al entrar a media pelea): destello, temblor, rótulo, sonido y la frase de esa fase
  function miraFase(r, s, p, fase) {
    if (s.fase === undefined || s.ko !== null) { s.fase = fase; return; }
    if (fase <= s.fase) return;
    s.fase = fase; s.destello = s.t;
    r.fx.tiembla(1.6);
    r.fx.flota(tr(ROTULO_FASE[fase]), p.x, p.y - p.tam * 0.55, '#ffd84a', 60);
    play('summon');
    r.voces.ceo('fase' + fase, true);
    ppVibra(70);
  }
  function destello(c, v, s) {
    const a = s.destello === undefined ? 0 : 1 - (s.t - s.destello) / DESTELLO_S;
    if (a <= 0) return;
    c.save(); c.globalAlpha = a * 0.8; c.fillStyle = '#fff'; c.fillRect(v.x, v.y, v.w, v.h); c.restore();
  }
  function musica(s, fase) { ppMusica(s.ko === null ? MUSICA : 'boss', s.ko === null && fase === 3 ? PRISA : 1); }
  // fuera de la pelea, la música de la raid de siempre (si aún sonaba la del CEO)
  function sinPelea() { if (PP_MUS.quiere === MUSICA) ppMusica('boss'); }
  function miraKo(r, s, v, p) {
    if (s.ko !== null || r.humor !== 'vencido') return;
    s.ko = s.t;
    play('win');
    r.fx.lluvia(p.x, p.y, v, 60);
    r.fx.tiembla(1.4);
  }

  function pinta(c, r, v, dt, imagen) {
    const s = de(r), p = sitio(r, v), fase = faseDe(r);
    s.t += dt;
    miraEquipo(r, s, p);
    if (r.resumen) ajenos(r, s, v);
    miraKo(r, s, v, p);
    if (s.t > CAE_S) miraFase(r, s, p, fase);
    musica(s, fase);
    telon(c, v, s);
    ceo(c, r, s, p, fase, imagen);
    if (!s.entro && s.t > CAE_S) { s.entro = true; play('horn'); }   // aterriza el CEO
    if (s.ko === null && s.t > CAE_S) {
      const ms = horaSrv(r, s);
      PP_RAID_PELEA_ATAQUES.avanza(r, ms, fase, p);
      PP_RAID_PELEA_ATAQUES.pinta(c, r, ms, fase, p, imagen);
      pintaDebil(c, p, ms, fase);
      pintaEquipo(c, r, p, ms);
    }
    rotulo(c, v, s);
    knockout(c, r, v, s, p);
    destello(c, v, s);
  }

  return Object.freeze({ enPelea, sitio, pinta, golpe, toca, tuyo, activa, sinPelea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA_VISTA;

;
// Fans of Pop · RAID, el MAPA PEQUEÑO de cuando se está cerca (adaptador de pantalla). Pepins, 01-12-2026: encima del tablero tapaba las
// burbujas de la esquina. Ahora vive en la CABECERA como una moneda con el tablero en miniatura (el botón lo pone PP_RAID_HUD); al tocarla se
// despliega el mapa grande bajo la cabecera, y al tocar un sitio la cámara va allí y se vuelve a guardar.
// · toca(v, zona, px, py) → null si el toque cae fuera del mapa abierto; si no, el punto del tablero adonde ir { x, y }
// · pinta(c, v, { lienzo, zona, vis }): el mapa abierto · moneda(lienzo de la moneda, { lienzo, zona }): la miniatura del botón
'use strict';
const PP_RAID_MINIMAPA = (() => {
  const LADO = 200;
  // bajo la cabecera, en medio, debajo de la moneda
  const caja = v => ({ x: v.x + v.w / 2 - LADO / 2, y: v.y + 6, w: LADO, h: LADO });
  const dentro = (m, px, py) => px >= m.x && py >= m.y && px < m.x + m.w && py < m.y + m.h;

  function toca(v, zona, px, py) {
    const m = caja(v);
    if (!dentro(m, px, py)) return null;
    const k = zona.lado / LADO;
    return { x: zona.x + (px - m.x) * k, y: zona.y + (py - m.y) * k };
  }

  // abierto: la zona entera y un marco con lo que se ve
  function pinta(c, v, { lienzo, zona, vis }) {
    const { x, y } = caja(v), k = LADO / zona.lado;
    c.fillStyle = 'rgba(196, 58, 132, 0.3)'; c.beginPath(); c.roundRect(x - 9, y - 1, LADO + 18, LADO + 18, 20); c.fill();
    c.fillStyle = '#ff9ccf'; c.beginPath(); c.roundRect(x - 9, y - 9, LADO + 18, LADO + 18, 20); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 4, y - 4, LADO + 8, LADO + 8, 14); c.fill();
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, LADO, LADO);
    c.imageSmoothingEnabled = zona.lado > LADO;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, x, y, LADO, LADO);
    c.lineWidth = 4; c.strokeStyle = '#ff4f9a';
    c.strokeRect(x + (vis.x0 - zona.x) * k, y + (vis.y0 - zona.y) * k, Math.max(6, (vis.x1 - vis.x0) * k), Math.max(6, (vis.y1 - vis.y0) * k));
  }
  // la moneda: un círculo con filo blanco y el tablero en miniatura dentro
  function moneda(cv, { lienzo, zona }) {
    const c = cv.getContext('2d'), w = cv.width, r = w / 2;
    c.clearRect(0, 0, w, w);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r, r, r * 0.86, 0, Math.PI * 2); c.fill();
    c.save();
    c.beginPath(); c.arc(r, r, r * 0.74, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, w);
    c.imageSmoothingEnabled = true;
    c.drawImage(lienzo, zona.x, zona.y, zona.lado, zona.lado, r * 0.26, r * 0.26, r * 1.48, r * 1.48);
    c.restore();
  }

  return Object.freeze({ caja, toca, pinta, moneda });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_MINIMAPA;

;
// Fans of Pop · RAID, los rótulos de la pantalla (adaptador de pantalla, tarea 448, nodo n4): todo lo que es texto y botón, en HTML encima del
// lienzo (css/raid.css): la cabecera (título, lo que queda de semana, cerrar y la BARRA DE VIDA del tablero o del jefe), el bocadillo del CEO, el
// chat falso, los botones de acercar y alejar, el aviso grande (sin cuenta, sin red, raid acabada) y el pie (la BARRA DE OBJETOS, el DEPÓSITO DE
// TOQUES y los premios: la barra con una parada por escalón; ella y «Ver premios» llaman a alPremios, tarea 489).
// · crea({ raiz, tr, icono, alCerrar, alZoom, alPedir, alOpciones, alPremios, objetos, alObjeto, alAnuncio }) → { muestra(si), estado(s, o), objetos(lista), di(frase), chat(m), aviso(texto),
//   sacudeDeposito(), zoom(cerca) }. `objetos` = [{ k, icono, nombre }] (los botones de la barra; al tocar uno, alObjeto(k), y al tocar su marca de anuncio, alAnuncio(k)) y objetos(lista) los
//   pone al día con [{ k, n (cuántos quedan), elegido }].
//   `icono(k, px)` da el HTML de un dibujito de Pop (ppIcono). `tr` traduce; los números los escribe con puntos de millar. No sabe nada de la red ni del tablero: solo pinta lo que le dan.
'use strict';
const PP_RAID_HUD = (() => {
  // la cabecera, más alta (Pepins 01-12-2026: los botones tocaban la barra de burbujas), y el pie con el cajón de premios cerrado o abierto
  const ALTO = Object.freeze({ cabecera: 150, pie: 240, pieAbierto: 326 });
  let premiosAbierto = false;   // el cajón de premios del pie; empieza cerrado para dejar más tablero, y se queda como lo dejes
  const CHAT_LINEAS = 4, CHAT_LINEAS_PELEA = 1, CHAT_MS = 6500, BOCADILLO_MS = 3800;
  const PARADAS = 5;   // las paradas de premio que caben en el pie del móvil: el tramo con la siguiente (PP_RAID_PREMIOS.tramo, tarea 489)
  const miles = n => String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  // las ayudas de un escalón (tarea 497): el dibujito de cada una con su cantidad (icono = ppIcono; las de la raid no tienen icono propio en PP_CFG.ayudas)
  // las ayudas de un premio: su dibujo y «xN»; con `monton` (ppMonton, js/comun/dibujo/monton.js; la ventana de premios, tarea 532), el dibujo en un montoncito
  const ayudas = (a, icono, px, monton = null) => Object.keys(a || {}).map(k => (monton ? monton(icono('i-' + k, px), a[k], px) : icono('i-' + k, px)) + 'x' + a[k]).join(' ');
  const dos = n => String(n).padStart(2, '0');
  const HTML = `
    <div class="pp-raid-cab">
      <b class="pp-raid-titulo"></b><span class="pp-raid-queda"></span><button type="button" class="pp-raid-mapa" hidden><canvas width="132" height="132"></canvas></button><button type="button" class="pp-raid-ceo" hidden><canvas width="160" height="160"></canvas></button><button type="button" class="pp-raid-op"></button><button type="button" class="pp-raid-x" aria-label="X"></button>
      <div class="pp-raid-barra pp-raid-vida"><i></i><span class="pp-raid-ico" data-k="i-burbujas" data-px="34"></span><b></b></div>
    </div>
    <p class="pp-raid-bocadillo" hidden></p>
    <div class="pp-raid-pedir" hidden><button type="button" class="pp-btn2 pp-verde"></button></div>
    <div class="pp-raid-chat"></div>
    <div class="pp-raid-zoom"><button type="button" class="pp-raid-mas">+</button><button type="button" class="pp-raid-menos">&minus;</button></div>
    <p class="pp-raid-aviso" hidden></p>
    <div class="pp-raid-pie">
      <div class="pp-raid-objetos"></div>
      <div class="pp-raid-fila"><span class="pp-raid-junto"><span class="pp-raid-ico" data-k="i-mano" data-px="40"></span><b class="pp-raid-toques"></b></span><span class="pp-raid-recarga"></span></div>
      <div class="pp-raid-barra pp-raid-deposito"><i></i></div>
      <div class="pp-raid-fila pp-raid-fila-llevas"><button type="button" class="pp-raid-asa"><span class="pp-raid-llevas"></span><svg class="pp-raid-flecha" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="pp-raid-ver"></button></div>
      <div class="pp-raid-paradas"><div class="pp-raid-pista"><i></i></div></div>
    </div>`;

  function crea({ raiz, tr, icono, alCerrar, alZoom, alPedir, alOpciones, alPremios = () => {}, objetos: botones = [], alObjeto = () => {}, alAnuncio = () => {}, alMapa = () => {}, alCeo = () => {} }) {
    const caja = document.createElement('div');
    caja.id = 'pp-raid'; caja.hidden = true; caja.innerHTML = HTML;
    raiz.appendChild(caja);
    const $ = s => caja.querySelector(s);
    const relojes = { bocadillo: null };
    for (const hueco of caja.querySelectorAll('.pp-raid-ico')) hueco.innerHTML = icono(hueco.dataset.k, Number(hueco.dataset.px));   // los dibujitos de Pop
    for (const o of botones) $('.pp-raid-objetos').appendChild(botonObjeto(o));
    $('.pp-raid-x').onclick = alCerrar;
    $('.pp-raid-op').innerHTML = '<img src="img-liso/bi-opciones.png" alt="" style="width:48px;height:48px">';   // el de OPCIONES de la portada: aquí no hay pausa
    $('.pp-raid-op').setAttribute('aria-label', tr('Opciones'));
    $('.pp-raid-op').onclick = () => alOpciones && alOpciones();
    $('.pp-raid-pedir button').textContent = tr('PEDIR AYUDA');
    $('.pp-raid-pedir button').onclick = e => alPedir(e.currentTarget);
    $('.pp-raid-mas').onclick = () => alZoom(1);
    $('.pp-raid-menos').onclick = () => alZoom(-1);
    $('.pp-raid-mas').setAttribute('aria-label', tr('Acercar'));
    $('.pp-raid-menos').setAttribute('aria-label', tr('Alejar'));
    $('.pp-raid-x').setAttribute('aria-label', tr('Cerrar'));
    $('.pp-raid-ver').textContent = tr('Ver premios');
    $('.pp-raid-ver').onclick = alPremios;
    $('.pp-raid-paradas').onclick = alPremios;   // atajo con el dedo; con teclado, el botón «Ver premios»
    // el mapa (moneda) y el CEO asomado van en la cabecera, fuera del tablero (Pepins 01-12-2026: tapaban las burbujas de las esquinas)
    $('.pp-raid-mapa').setAttribute('aria-label', tr('Mapa'));
    $('.pp-raid-mapa').onclick = alMapa;
    $('.pp-raid-ceo').setAttribute('aria-label', 'CEO');
    $('.pp-raid-ceo').onclick = alCeo;
    // el cajón de los premios, como el de MISIONES Y LOGROS del pase: al tocar «Llevas N burbujas» se abre o se cierra la barra de paradas
    const ponPremios = () => { caja.classList.toggle('pp-raid-premios-abierto', premiosAbierto); $('.pp-raid-asa').setAttribute('aria-expanded', String(premiosAbierto)); };
    $('.pp-raid-asa').onclick = () => { premiosAbierto = !premiosAbierto; ponPremios(); };
    ponPremios();

    // un botón de la barra de objetos: su dibujo de Pop y cuántos quedan
    function botonObjeto(o) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pp-raid-obj'; b.dataset.k = o.k;
      b.setAttribute('aria-label', tr(o.nombre));
      b.innerHTML = icono(o.icono, 52) + '<b></b><span class="pp-raid-regalo" hidden>+1</span>';   // 52: los cuatro caben en el móvil (tarea 472)
      // la marca de anuncio (tarea 532): tocarla abre el anuncio que regala 1; el resto del botón, el objeto
      b.onclick = ev => (ev && ev.target && ev.target.closest && ev.target.closest('.pp-raid-regalo') ? alAnuncio(o.k) : alObjeto(o.k));
      return b;
    }
    // el contador de la semana de cada objeto (la superbomba, tarea 470; todos, tarea 495): «4/5», pegado abajo del botón
    function semana(b, o) {
      let s = b.querySelector('small');
      if (!o.tope) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('small'); s.className = 'pp-raid-semana'; b.appendChild(s); }
      s.textContent = o.queda + '/' + o.tope;
    }
    // lista = [{ k, n, elegido, tope?, queda?, anuncio? }]: cuántos quedan de cada objeto, cuál está elegido para el siguiente toque y, con tope propio,
    // cuántos quedan de él esta semana
    function objetos(lista) {
      for (const o of lista) {
        const b = $('.pp-raid-obj[data-k="' + o.k + '"]');
        if (!b) continue;
        b.querySelector('b').textContent = 'x' + o.n;
        semana(b, o);
        const marca = b.querySelector('.pp-raid-regalo');
        if (marca) marca.hidden = !o.anuncio;
        b.classList.toggle('pp-raid-elegido', !!o.elegido);
        b.classList.toggle('pp-raid-sin', o.n < 1);
        b.setAttribute('aria-pressed', o.elegido ? 'true' : 'false');
      }
    }
    const ancho = (sel, parte) => { $(sel + ' i').style.width = Math.max(0, Math.min(100, parte * 100)).toFixed(1) + '%'; };
    // «Quedan 3 d 4 h», «Quedan 4 h 12 min» o «Quedan 3:05»
    function queda(p) {
      if (p.dias) return tr('Quedan {d} d {h} h', { d: p.dias, h: p.horas });
      if (p.horas) return tr('Quedan {h} h {m} min', { h: p.horas, m: p.minutos });
      return tr('Quedan {t}', { t: p.minutos + ':' + dos(p.segundos) });
    }
    // con la pelea a pantalla completa (flag 'raid-jefe', tarea 488) la barra dice también en qué fase está
    function vidaJefe(j) {
      const d = { a: miles(j.vida - j.golpes), b: miles(j.vida) };
      if (!PP_RAID_PELEA_VISTA.activa()) return tr('Jefe CEO: {a} de {b}', d);
      return tr('Jefe CEO · fase {f}: {a} de {b}', { ...d, f: PP_RAID_PELEA.fase(j.vida, j.golpes, PP_CFG.raid.pelea) });
    }
    function vida(s) {
      const jefe = s.jefe.activo;
      $('.pp-raid-vida').classList.toggle('pp-raid-jefe', jefe);
      if (jefe) { ancho('.pp-raid-vida', 1 - s.jefe.golpes / s.jefe.vida); $('.pp-raid-vida b').textContent = vidaJefe(s.jefe); return; }
      ancho('.pp-raid-vida', s.total ? s.vivas / s.total : 0);
      $('.pp-raid-vida b').textContent = tr('Burbujas: {a} de {b}', { a: miles(s.vivas), b: miles(s.total) });
    }
    function deposito(d) {
      $('.pp-raid-toques').textContent = tr('Toques: {a} de {b}', { a: d.toques, b: d.capacidad });
      const s = Math.ceil(d.faltaMs / 1000);
      $('.pp-raid-recarga').textContent = d.toques >= d.capacidad ? tr('Depósito lleno') : tr('+1 en {t}', { t: Math.floor(s / 60) + ':' + dos(s % 60) });
      ancho('.pp-raid-deposito', d.toques / d.capacidad);
      $('.pp-raid-pie').classList.toggle('pp-raid-vacio', d.toques === 0);
      $('.pp-raid-pedir').hidden = d.toques > 0 || !alPedir;   // sin toques: pasar el enlace de la raid a los amigos
    }
    // o = { partes (lo que queda, PP_RAID_SEMANA.partes), paradas (PP_RAID_PREMIOS.paradas), cuenta (burbujas + golpes) }
    function premio(o) {
      $('.pp-raid-llevas').textContent = o.cuenta === 1 ? tr('Llevas 1 burbuja.') : tr('Llevas {n} burbujas.', { n: miles(o.cuenta) });
      const caj = $('.pp-raid-paradas'), t = PP_RAID_PREMIOS.tramo(o.paradas, PARADAS), lista = t.lista, clave = lista.map(e => e.nivel).join();
      if (caj.dataset.clave !== clave) { paradas(caj, lista); caj.dataset.clave = clave; }
      lista.forEach((e, i) => { caj.querySelectorAll('.pp-raid-parada')[i].dataset.estado = e.estado; });
      ancho('.pp-raid-pista', t.relleno);
    }
    // una parada por escalón, a la misma distancia: un cofre (o la marca de hecho) y debajo sus monedas y, si las da, sus perlas, sus ayudas y el marco
    function paradas(caj, lista) {
      for (const d of caj.querySelectorAll('.pp-raid-parada, .pp-raid-pre')) d.remove();
      lista.forEach((e, i) => {
        const x = lista.length > 1 ? i / (lista.length - 1) : 1;
        const p = document.createElement('span'); p.className = 'pp-raid-parada'; p.style.setProperty('--x', x);
        p.innerHTML = icono('i-cofre', 24) + '<b></b>';
        const t = document.createElement('small'); t.className = 'pp-raid-pre'; t.style.setProperty('--x', x);
        const ay = ayudas(e.ayudas, icono, 14);
        t.innerHTML = icono('i-moneda', 16) + miles(e.monedas) + (e.perlas || ay || e.marcoNuevo ? '<br>' : '') + (e.perlas ? icono('i-perla', 16) + e.perlas + ' ' : '') + ay + (e.marcoNuevo ? ' ' + tr('+ marco') : '');
        caj.append(p, t);
      });
    }
    function estado(s, o) {
      $('.pp-raid-titulo').textContent = tr('Raid entre todos');
      $('.pp-raid-queda').textContent = s.acabada || s.vaciada ? tr('Terminada') : queda(o.partes);
      vida(s); deposito(s.deposito); premio(o);
    }
    // el CEO dice algo: el bocadillo sale y se va solo
    function di(frase) {
      const b = $('.pp-raid-bocadillo');
      b.textContent = frase; b.hidden = false;
      b.classList.remove('pp-raid-entra'); void b.offsetWidth; b.classList.add('pp-raid-entra');
      clearTimeout(relojes.bocadillo);
      relojes.bocadillo = setTimeout(() => { b.hidden = true; }, BOCADILLO_MS);
    }
    // una línea del chat falso: { nombre, color, texto } (el texto, ya traducido)
    function chat(m) {
      const caj = $('.pp-raid-chat'), d = document.createElement('div');
      const quien = document.createElement('b'); quien.textContent = m.nombre; quien.style.color = m.color;
      d.append(quien, ': ' + m.texto + ' ');
      const cola = document.createElement('span'); cola.className = 'pp-raid-adornos'; cola.innerHTML = (m.iconos || []).map(k => icono(k, 24)).join('');
      d.append(cola);
      caj.appendChild(d);
      const tope = caj.classList.contains('pp-raid-mini') ? CHAT_LINEAS_PELEA : CHAT_LINEAS;
      while (caj.children.length > tope) caj.removeChild(caj.firstChild);
      setTimeout(() => { d.classList.add('pp-raid-fuera'); setTimeout(() => d.remove(), 650); }, CHAT_MS);
    }
    function aviso(texto) { const a = $('.pp-raid-aviso'); a.hidden = !texto; a.textContent = texto || ''; }
    function sacudeDeposito() { const p = $('.pp-raid-pie'); p.classList.remove('pp-raid-sacude'); void p.offsetWidth; p.classList.add('pp-raid-sacude'); }
    // de cerca sobra «+» si ya no se puede acercar más, y al revés
    function zoom(alMaximo, alMinimo) { $('.pp-raid-mas').disabled = alMaximo; $('.pp-raid-menos').disabled = alMinimo; }
    // en la pelea contra el CEO el chat se queda en una línea pequeña y medio transparente para no tapar al CEO, y no salen + y − (tarea 525)
    function enPelea(si) {
      const caj = $('.pp-raid-chat');
      if (caj.classList.contains('pp-raid-mini') === si) return;
      caj.classList.toggle('pp-raid-mini', si);
      $('.pp-raid-zoom').hidden = si;   // en la pelea no se acerca ni se aleja: el CEO ocupa la pantalla
      while (si && caj.children.length > CHAT_LINEAS_PELEA) caj.removeChild(caj.firstChild);
    }
    function muestra(si) {
      caja.hidden = !si;
      if (!si) { $('.pp-raid-chat').innerHTML = ''; $('.pp-raid-bocadillo').hidden = true; aviso(''); clearTimeout(relojes.bocadillo); }
    }
    // los dos lienzos de la cabecera (los pinta la pantalla cada fotograma) y si se ven
    const cabecera = () => ({ mapa: $('.pp-raid-mapa canvas'), ceo: $('.pp-raid-ceo canvas') });
    function enCabecera(mapa, ceo) { $('.pp-raid-mapa').hidden = !mapa; $('.pp-raid-ceo').hidden = !ceo; }
    return Object.freeze({ muestra, estado, objetos, di, chat, aviso, sacudeDeposito, zoom, cabecera, enCabecera, enPelea });
  }
  // lo que ocupan la cabecera y el pie ahora (el pie, según esté abierto el cajón de premios)
  const alto = () => ({ cabecera: ALTO.cabecera, pie: premiosAbierto ? ALTO.pieAbierto : ALTO.pie });
  return Object.freeze({ ALTO, alto, crea, miles, ayudas });
})();

;
// Fans of Pop · RAID, la ventana de PREMIOS Y RANKING (adaptador de pantalla, tarea 489, Pepins 30-11-2026): se abre con «Ver premios» o tocando
// la barra de paradas del pie (js/modos/raid/adaptadores/hud.js). Tres pestañas: PREMIOS (todos los escalones con lo que llevas: los que ya tienes en
// verde, el siguiente con su medidor y el extra si entre todos se vacía el tablero), MÁS POPS y MÁS DAÑO AL JEFE (servidor/216, por la red;
// se piden una vez cada vez que se abre la ventana).
// · abre({ cuenta, raid, red }): la abre con tu cuenta (burbujas + golpes), la raid (null = la de la semana) y la red (PP_RAID_RED).
// · filas(paradas, cuenta, ctx) y filasRanking(d, unidad, ctx): el HTML (sin DOM, para los tests); ctx = { tr, icono, miles, ayudas, monton, esc } (ayudas = PP_RAID_HUD.ayudas; monton = ppMonton, tarea 532).
// Lee de Pop: ppAbre, ppCierra, ppBoton, ppIcono, ppEsc, ppMonton, play, PP_CFG, PP_RAID_PREMIOS, PP_RAID_HUD, tr.
'use strict';
const PP_RAID_VENTANA = (() => {
  // lo de debajo del nombre de un escalón: hecho, el medidor del siguiente o nada
  function debajo(e, cuenta, { tr, miles }) {
    if (e.estado === 'ok') return `<small>${tr('¡Conseguido!')}</small>`;
    if (e.estado !== 'siguiente') return '';
    return `<small>${tr('Llevas {a} de {b}', { a: miles(cuenta), b: miles(e.desde) })}</small>`
      + `<span class="pp-raid-mini"><i style="width:${(e.parte * 100).toFixed(1)}%"></i></span>`;
  }
  // una fila por escalón: la marca (hecho o su número), qué pide y lo que da. En ESCALERA (Pepins, 01-12-2026): el premio más alto arriba y se
  // sube desde abajo
  function filas(paradas, cuenta, ctx) {
    const { tr, icono, miles, ayudas = () => '', monton = null } = ctx;
    return paradas.lista.slice().reverse().map(e => {
      const marca = e.estado === 'ok' ? '<b class="pp-raid-hecho"></b>' : `<b class="pp-raid-num">${e.nivel}</b>`;
      const pide = e.desde <= 1 ? tr('Por jugar') : tr('{n} burbujas', { n: miles(e.desde) });
      const ay = ayudas(e.ayudas, icono, 20, monton);
      const da = icono('i-moneda', 22) + ' ' + miles(e.monedas) + (e.perlas ? ' ' + icono('i-perla', 22) + ' ' + e.perlas : '') + (ay ? ' ' + ay : '')
        + (e.marcoNuevo ? `<small>${tr('+ marco')}</small>` : '');
      return `<div class="pp-raid-escalon" data-estado="${e.estado}">${marca}<span><b>${pide}</b>${debajo(e, cuenta, ctx)}</span><span>${da}</span></div>`;
    }).join('');
  }
  // un ranking ({ lista, yo, total }): los primeros, tu fila al final si quedas fuera, y cuántos hay y en qué se cuenta
  function filasRanking(d, unidad, { tr, miles, esc }) {
    if (!d.lista.length) return `<p class="pp-sub">${tr('Todavía no hay nadie: ¡abre tú el ranking!')}</p>`;
    const fila = f => `<div class="pp-rfila${f.yo ? ' pp-yo' : ''}"><i class="pp-p${Math.min(4, f.puesto)}">${f.puesto}</i><span>${esc(f.nombre || '')}</span><b>${miles(f.puntos)}</b></div>`;
    const fuera = d.yo && !d.lista.some(f => f.yo) ? `<div class="pp-rpuntos">…</div>${fila(d.yo)}` : '';
    return d.lista.map(fila).join('') + fuera
      + `<p class="pp-sub"><small>${d.yo ? '' : tr('Juega para salir aquí.') + ' '}${tr('{n} participantes · en {u}', { n: d.total, u: unidad })}</small></p>`;
  }
  const PESTANAS = [['premios', 'Premios'], ['pops', 'Más pops'], ['dano', 'Más daño al jefe']];
  const UNIDAD = { pops: 'pops hechos', dano: 'vida quitada al jefe' };
  function abre({ cuenta, raid = null, red }) {
    const ctx = { tr, icono: ppIcono, miles: PP_RAID_HUD.miles, ayudas: PP_RAID_HUD.ayudas, monton: ppMonton, esc: ppEsc };
    let pide = null;   // el ranking, una vez por ventana abierta
    const t = ppAbre(`<h2>${tr('Raid entre todos')}</h2>`, true);
    t.classList.add('pp-raid-premios');
    const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
    const caja = document.createElement('div');
    t.append(tabs, caja, ppBoton(tr('¡A POR ELLOS!'), 'pp-btn', ppCierra));
    function premios() {
      const extra = Math.round(PP_CFG.raid.extraVaciada * 100);
      caja.className = '';
      caja.innerHTML = `<p class="pp-sub">${tr('Cada pop que haces y cada golpe al jefe suman.')}</p>
        <div class="pp-raid-tabla">${filas(PP_RAID_PREMIOS.paradas(cuenta, PP_CFG.raid), cuenta, ctx)}</div>
        <p class="pp-sub"><small>${tr('Si entre todos vaciáis el tablero: +{n} % de monedas', { n: extra })}</small></p>`;
      aTuSitio(caja.querySelector('.pp-raid-tabla'));
    }
    // la escalera se abre por donde vas: el escalón siguiente (o el más alto, si ya los tienes todos) en el centro
    function aTuSitio(tabla) {
      const f = tabla.querySelector('[data-estado="siguiente"]') || tabla.firstElementChild;
      if (f) tabla.scrollTop = Math.max(0, f.offsetTop - (tabla.clientHeight - f.offsetHeight) / 2);   // la tabla es el offsetParent de sus filas
    }
    async function ranking(k) {
      caja.className = 'pp-ranking';
      caja.innerHTML = `<p class="pp-sub">${tr('Cargando…')}</p>`;
      pide = pide || red.ranking(raid);
      const r = await pide;
      if (!caja.isConnected || tabs.dataset.k !== k) return;
      if (!r.ok || !r.datos || !r.datos[k]) { pide = null; caja.innerHTML = `<p class="pp-sub">${tr(r.error === 'sin_cuenta' ? 'El ranking necesita conexión.' : 'No se ha podido cargar. Prueba otra vez en un rato.')}</p>`; return; }
      caja.innerHTML = filasRanking(r.datos[k], tr(UNIDAD[k]), ctx);
    }
    function elige(k) {
      tabs.dataset.k = k;
      for (const b of tabs.children) b.classList.toggle('pp-on', b.dataset.k === k);
      if (k === 'premios') premios(); else ranking(k);
    }
    for (const [k, txt] of PESTANAS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab'; b.dataset.k = k; b.textContent = tr(txt);
      b.onclick = () => { play('select'); elige(k); };
      tabs.appendChild(b);
    }
    elige('premios');
  }
  return Object.freeze({ abre, filas, filasRanking });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_VENTANA;

;
// Fans of Pop · RAID, lo que pasa en la pantalla (adaptador de pantalla, tarea 448, nodo n4): qué se ve, suena y se dice con cada suceso de la raid
// abierta `r` (la crea js/modos/raid/adaptadores/pantalla.js): un toque tuyo (reventar «con zumo»: aro, chispas, plop que sube con la racha, vibración,
// +N y temblor), las burbujas que revientan OTROS (aro azul y plop bajito), los COFRES (bailan hasta que el servidor confirma que la burbuja fue
// tuya; entonces lluvia de monedas y se pagan, una sola vez: SAVE.raid), las burbujas DOBLES (el primer pop las deja tocadas), los golpes al JEFE CEO, quedarse sin toques, subir de escalón de premio y
// los cambios de humor del CEO; al terminar la raid avisa a PP_RAID_PREMIO, que cobra el premio. Lee de Pop: SAVE, ppGuarda, ppPlop, ppBoing, ppArpegio, ppVibra, PP_CHISPAS, tr.
'use strict';
const PP_RAID_SUCESOS = (() => {
  const CRUZ = Object.freeze([[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]);
  const TOPE_AJENAS = 40;
  const centro = (r, x, y) => PP_RAID_CAMARA.aPantalla(r.cam, r.vista(), x + 0.5, y + 0.5);

  // lo que ya se ha contado de CADA raid (por su firma; se guardan las 4 últimas): objetos descontados del inventario (js/raid/adaptadores/
  // usa-objetos.js) y el escalón ya pagado en puntos del Pase. Por firma, para que ir y volver entre la raid de prueba y la de la semana no
  // vuelva a descontar ni a pagar nada
  // y si su premio final ya se cobró en este móvil (`cobrado`, js/modos/raid/adaptadores/premio.js). Al pasar de 4 se olvida primero una de prueba
  function cuentaDe(firma) {
    const C = SAVE.raidCuentas || (SAVE.raidCuentas = {});
    if (!C[firma]) {
      C[firma] = { gastados: PP_RAID_OBJETOS.cero(), pase: 0, cobrado: false };
      for (let v = Object.keys(C); v.length > 4; v = Object.keys(C)) delete C[v.find(f => f !== firma && f.startsWith('prueba:')) || v[0]];
    }
    // un tipo que la cuenta no trae (una guardada antes de la superbomba) cuenta 0: sin esto, lo descontado sale NaN y vacía el inventario
    const g = C[firma].gastados;
    for (const k of PP_RAID_OBJETOS.TIPOS) g[k] = g[k] || 0;
    return C[firma];
  }
  const cuenta = r => cuentaDe(r.firma);
  /* ---------- la superbomba como premio (tarea 460; reglas en js/modos/raid/dominio/premios.js) ---------- */
  // lo ya dado de esta raid (`c` = su cuenta): los escalones y rachas de PP_CFG.raid.superbomba, para no darlos dos veces; las cuentas guardadas antes no lo traen
  const dadas = c => c.superbomba || (c.superbomba = { escalones: [], rachas: [] });
  // 1 superbomba al inventario con su aviso en la raid; `texto` dice por qué (con su {n} si lleva; se pasa por tr() aquí)
  function daSuperbomba(r, texto, datos) {
    ppDaPremio({ ayudas: { superbomba: 1 } });
    if (!r.abierta()) return;
    r.fx.flota(tr(texto, datos), 270, r.vista().y + 200, '#ffb12a', 40);
    play('ppPremio');
  }
  // una superbomba por cada hito nuevo de `lista` (los escalones de burbujas o las rachas), apuntándolos en `dadasLista`
  function daPorHitos(r, lista, dadasLista, texto) {
    for (const h of lista) { dadasLista.push(h); daSuperbomba(r, texto, { n: h }); }
  }
  const rachaSuperbomba = (r, n) => { const d = dadas(cuenta(r)).rachas; daPorHitos(r, PP_RAID_PREMIOS.rachasSuperbomba(n, d, PP_CFG.raid.superbomba), d, '¡Racha {n}: una superbomba!'); };
  // ¿está ya cobrado en este móvil el premio de esa raid? (sin apuntar nada)
  const cobrada = firma => !!(SAVE.raidCuentas && SAVE.raidCuentas[firma] && SAVE.raidCuentas[firma].cobrado);
  /* ---------- los cofres ---------- */
  // la libreta de cofres cobrados de ESTA raid (otra raid, o la de prueba rehecha, empieza de cero)
  function libreta(r) {
    if (!SAVE.raid || SAVE.raid.firma !== r.firma) SAVE.raid = { firma: r.firma, cofres: [] };
    return SAVE.raid.cofres;
  }
  const claveCofre = (x, y) => y * 512 + x;
  const esCofre = (r, x, y) => !!r.cofres && PP_RAID_COFRES.hayCofre(r.cofres, x, y, 512) && !libreta(r).includes(claveCofre(x, y));
  // el servidor confirma que la burbuja del cofre fue tuya: se paga y llueven monedas
  function pagaCofre(r, x, y) {
    if (!esCofre(r, x, y)) return;
    const monedas = PP_RAID_COFRES.monedasEn(r.cofres, x, y, 512);
    libreta(r).push(claveCofre(x, y));
    SAVE.monedas += monedas;
    if (PP_RAID_PREMIOS.cofreDaSuperbomba(r.cofreIdx.get(claveCofre(x, y)), PP_CFG.raid.superbomba)) daSuperbomba(r, '¡El cofre trae una superbomba!');   // 1 de cada 8 cofres
    const tk = ppFeriaSuma(PP_CFG.raid.juego.ticketsCofre);   // y tickets de la Feria del finde, si está abierta (js/comun/feria/feria-pantalla.js)
    ppGuarda();
    if (!r.abierta()) return;
    const [px, py] = centro(r, x, y);
    r.fx.lluvia(px, py, r.vista(), 46);
    r.fx.flota(tr('+{n} monedas', { n: monedas }), 270, Math.max(r.vista().y + 90, py - 50), '#ffe36e', 44);
    if (tk) r.fx.flota(tk.n === 1 ? tr('+1 ticket de la Feria') : tr('+{n} tickets de la Feria', { n: tk.n }), 270, Math.max(r.vista().y + 140, py), '#ffd64a', 32);
    r.fx.tiembla(0.5);
    ppArpegio(0, 6, 0.07, 0.12); ppVibra(40);
    r.voces.chat('cofre'); r.voces.ceo('cofre', true);
  }
  // se paga por lo que confirma el servidor, esté o no el cofre aún bailando en pantalla (la respuesta puede tardar)
  function propias(r, lista) { for (const [x, y] of lista) { r.fx.cofreQuita(x, y); pagaCofre(r, x, y); } }

  /* ---------- tus toques ---------- */
  const hayViva = (r, x, y) => CRUZ.some(([dx, dy]) => r.sinc.viva(x + dx, y + dy));
  function sinToques(r) {
    r.hud.sacudeDeposito();
    ppBoing(0.6);
    r.voces.ceo('sinToques', false, 0.7); r.voces.chat('sinToques', 0.6);
    PP_RAID_CAMINO.consejo('raidSinToques');   // la primera vez, Lola dice que vuelven solos y que se puede pedir ayuda (js/comun/pantallas/lola.js)
  }
  // la racha sube un toque: su nota, su letrero (el kawaii de los combos, chico en la esquina; en los hitos, grande junto al dedo en (px, py))
  // con el sonido del combo y, en los hitos, fiesta
  function subeRacha(r, px, py) {
    r.racha = PP_RAID_ZUMO.toque(r.racha, Date.now());
    const n = r.racha.n;
    if (PP_RAID_ZUMO.esHito(n) && r.firma) rachaSuperbomba(r, n);   // las rachas 50 y 100 dan una superbomba, una vez por raid
    r.fx.racha(n, px, py, PP_RAID_ZUMO.esHito(n));   // el letrero grande, solo en los hitos (efectos.js)
    if (n >= 2) play('ppCombo', n);
    if (PP_RAID_ZUMO.esHito(n)) { r.fx.tiembla(0.55); r.voces.chat('racha'); r.voces.ceo('racha', true); }
    return n;
  }
  // lo que se ve y suena al hacer pop: `celdas` = las que ya no están; `tocadas` = las dobles que se quedan con su primer pop (nodo n8)
  function revienta(r, celdas, px, py, tocadas = []) {
    const tablero = r.sinc.tablero();
    for (const [x, y] of tocadas) r.fx.pop(x, y, false, true);   // la doble sigue viva: aro, sin gotitas ni aplastado
    for (const [x, y] of celdas) {
      r.fx.pop(x, y);
      r.lejos.celda(tablero, x, y);
      if (esCofre(r, x, y) && !r.fx.hayCofre(x, y)) r.fx.cofreEspera(x, y, 0);
    }
    ppPlop(PP_RAID_ZUMO.nota(subeRacha(r, px, py)));
    ppVibra(celdas.length >= 5 ? 14 : 8);
    if (celdas.length >= 5) r.fx.tiembla(0.22);
    if (celdas.length) r.fx.flota('+' + celdas.length, px, py - 26, '#fff', Math.min(60, 26 + celdas.length * 2));
  }
  // un toque en la burbuja (x, y) (el dedo, en (px, py)); no gasta toque si ahí ya no queda nada que reventar
  function toque(r, x, y, px, py) {
    if (!hayViva(r, x, y)) { ppBoing(0.75); return; }
    const res = r.sinc.tocar(x, y);
    if (res.ok) revienta(r, res.reventadas, px, py, res.tocadas);
    else if (res.motivo === 'sin_toques') sinToques(r);
  }
  // un toque al CEO: si ha bajado a pelear, un golpe (gasta un toque); si no, se queja
  function tocaCeo(r, px, py) {
    if (!r.resumen || !r.resumen.jefe.activo) { r.golpe = 0.6; ppBoing(1.2); r.voces.ceo('toque', true); return; }
    const pelea = PP_RAID_PELEA_VISTA.toca(r, px, py);   // tarea 488: el maletín o una factura se quedan el toque; en la corbata, punto débil
    if (pelea === 'bloquea') return;
    const res = pelea === 'debil' ? r.sinc.golpeDebil() : r.sinc.golpe();
    if (!res.ok) { if (res.motivo === 'sin_toques') sinToques(r); return; }
    r.golpe = 1;
    if (res.dano === 0) return;   // el jefe ya no tenía vida: nada que pintar
    if (!PP_RAID_PELEA_VISTA.golpe(r, px, py, res.dano ?? 1)) { r.fx.tiembla(0.4); r.fx.flota('-1', px, py - 40, '#ff8f8a', 40); }   // tarea 488: el golpe grande de la pelea
    ppPlop(0.5 + PP_RAID_ZUMO.nota(subeRacha(r, px, py)) * 0.25); ppVibra(18);
    r.voces.ceo('golpe', false, 0.5);
  }

  /* ---------- lo que llega del servidor ---------- */
  function ajenas(r, lista) {
    if (!r.abierta()) return;
    lista.slice(0, TOPE_AJENAS).forEach(([x, y]) => r.fx.pop(x, y, true));
    for (let k = 0; k < Math.min(3, lista.length); k++) ppPlop(0.62 + k * 0.08, k * 0.09);
    r.voces.chat('ajenas', 0.6); r.voces.ceo('ajenas', false, 0.35);
  }
  // repinta en la imagen de puntos los trozos cuya versión ha cambiado
  function repinta(r) {
    const tablero = r.sinc.tablero();
    for (const n of r.trozosZona) {
      const v = r.sinc.version(n);
      if (v !== r.pintadas[n]) { r.lejos.trozo(tablero, n); r.pintadas[n] = v; }
    }
  }
  // al llegar el primer estado: los cofres de la semilla y la firma de esta raid
  function prepara(r, s) {
    const cfg = r.id === 'prueba' ? PP_CFG.raid.prueba.cofres : PP_CFG.raid.cofres;
    const lista = PP_RAID_COFRES.generar(s.semilla, cfg);
    r.cofres = PP_RAID_COFRES.indexar(lista, 512);
    r.cofreIdx = PP_RAID_PREMIOS.indicesCofres(lista, 512);   // el número de cada cofre en la semilla: uno de cada 8 trae una superbomba
    r.firma = s.id + ':' + s.inicio;
    r.voces.chat('hola');
  }
  // cada escalón de premio alcanzado en esta raid da puntos del Pase, una sola vez, con lo que ya ha CONTADO el servidor (aviso 'yo' de la
  // sincronía: sin lo que aún va de camino, que podría no valer); también si llega con la raid cerrada
  function yo(r, d) {
    if (!r.firma || !d) return;
    const e = PP_RAID_PREMIOS.escalon(d.burbujas + d.golpes, PP_CFG.raid);
    const nivel = e ? e.nivel : 0, c = cuenta(r), sb = dadas(c).escalones;
    daPorHitos(r, PP_RAID_PREMIOS.escalonesSuperbomba(d.burbujas + d.golpes, sb, PP_CFG.raid.superbomba), sb, '¡{n} burbujas: una superbomba!');   // los escalones 1.000 y 5.000, una vez por raid
    if (nivel <= c.pase) return;
    const antes = c.pase;
    c.pase = nivel;
    if (typeof ppPaseSumaJugando === 'function') ppPaseSumaJugando((nivel - antes) * PP_CFG.raid.juego.puntosEscalon);
    ppGuarda();
  }
  function premioNuevo(r, s) {
    const e = PP_RAID_PREMIOS.escalon(s.yo.burbujas + s.yo.golpes, PP_CFG.raid);
    const nivel = e ? e.nivel : 0;
    if (r.nivel !== null && nivel > r.nivel && r.abierta()) {
      r.fx.flota(tr('¡Ya tienes el premio de {n} monedas!', { n: PP_RAID_HUD.miles(e.monedas) }), 270, r.vista().y + 150, '#ffe36e', 40);
      ppArpegio(2, 5, 0.08, 0.12);
      r.voces.chat('premio');
    }
    r.nivel = nivel;
  }
  const AVISOS = Object.freeze({ vencido: '¡Tablero vacío! El CEO se ha quedado sin burbujas.', gana: 'La raid ha terminado. ¡Hasta la próxima!' });
  function humorNuevo(r, s) {
    const h = PP_RAID_CEO.humor(s);
    if (h === r.humor) return;
    const primero = r.humor === null;
    r.humor = h;
    if (!r.abierta()) return;
    r.voces.ceo(h, true);
    if (h === 'pelea') { r.voces.chat('pelea'); r.fx.tiembla(0.8); PP_RAID_CAMINO.consejo('raidJefe'); }
    if (h === 'vencido' && !primero) { play('ppVictoria'); ppVibra(60); r.fx.confeti(PP_CHISPAS.confeti(540, Math.random)); r.fx.confeti(PP_CHISPAS.confeti(540, Math.random)); }   // la fiesta de ganar un nivel
    if (h === 'vencido') r.voces.chat('vencido');
    r.hud.aviso(AVISOS[h] ? tr(AVISOS[h]) : '');
  }
  function estado(r, s) {
    if (!s) return;
    if (!r.cofres) prepara(r, s);
    r.resumen = s;
    r.fx.cofresSolo((x, y) => !r.sinc.viva(x, y));   // un cofre cuya burbuja vuelve a estar viva (la tanda falló) deja de esperar
    repinta(r);
    premioNuevo(r, s);
    humorNuevo(r, s);
    PP_RAID_PREMIO.alEstado(r, s);   // si ha terminado y hay premio, se cobra y sale su ventana (js/modos/raid/adaptadores/premio.js)
    if (r.avisoRed) { r.avisoRed = false; r.hud.aviso(AVISOS[r.humor] ? tr(AVISOS[r.humor]) : ''); }
  }
  const ERRORES = Object.freeze({
    sin_cuenta: 'Entra con tu cuenta para jugar la raid.', sin_rol_alfa: 'La raid de prueba es solo para probadores.',
    sin_red: 'Sin conexión. Reintentando…', raid_no_existe: 'Esta raid ya no existe.',
  });
  function error(r, motivo) {
    r.pintadas.fill(-1);   // lo local pudo quedarse por delante: al siguiente estado se repinta todo
    if (!r.abierta() || !ERRORES[motivo]) return;
    r.avisoRed = motivo === 'sin_red';
    r.hud.aviso(tr(ERRORES[motivo]));
  }
  const MANEJA = Object.freeze({ estado, ajenas, propias, error, yo });
  const recibe = (r, nombre, datos) => { if (MANEJA[nombre]) MANEJA[nombre](r, datos); };

  return Object.freeze({ recibe, toque, tocaCeo, revienta, cuenta, cuentaDe, cobrada });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SUCESOS;

;
// Fans of Pop · RAID, el ANUNCIO para usar más objetos (adaptador de pantalla, tarea 495, Pepins, 01-12-2026): quien llega al tope de la semana
// de un objeto (PP_CFG.raid.objetos: topes y anuncios, 2 por objeto) y aún tiene alguno en la mochila ve una ventana «Ya has usado las/los N» con
// VER ANUNCIO: +N HUECOS. Visto entero, el servidor apunta el anuncio (servidor/223) y el tope de ese objeto sube (3; la superbomba, 1): el
// objeto sale de su mochila, no se regala. Sin anuncios en este móvil (ppHayAnuncios: hoy solo alfa y desarrollo) o sin anuncios que
// queden, el aviso de siempre (lo decide quien llama con ofrece).
// · REGALO (tarea 532, Pepins 03-12-2026): el anuncio del +3 toques, la bomba y el martillo da además 1 objeto de ese tipo
//   (PP_CFG.raid.objetos.regalo) y se ofrece siempre, aunque no tengas ninguno ni hayas llegado al tope: la barra lo enseña con una marca en
//   el botón (regala). Cuenta en los mismos 2 anuncios por objeto que ya apunta el servidor. La superbomba no se regala.
// · ofrece(r, k, tiene): ¿toca la ventana para el objeto k en la raid abierta r, con `tiene` de k en la mochila?
// · regala(r, k): ¿se puede ver ya un anuncio que da 1 objeto k? (la marca del botón)
// · boton(r, k, avisa): el botón VER ANUNCIO: +1 de un objeto que se regala, para ponerlo en otra ventana (la de comprar).
// · abre(r, k, avisa): la abre; `avisa(texto, color)` saca un letrero en la raid (el de PP_RAID_USA).
// Lee de Pop: SAVE, ppTengo, ppGuarda, ppAbre, ppCierra, ppBoton, ppIcono, ppHayAnuncios, ppVerAnuncio, ppBoing, play, tr, PP_CFG. Depende de PP_RAID_OBJETOS.
'use strict';
const PP_RAID_ANUNCIO = (() => {
  const cifras = () => PP_CFG.raid.objetos;
  const vistos = r => { const s = r.sinc.estado(); return (s && s.yo.anuncios) || {}; };
  const quedan = (r, k) => PP_RAID_OBJETOS.anunciosQuedan(cifras(), vistos(r), k);
  // los textos de cada objeto (en masculino o femenino, como su nombre)
  const TITULO = Object.freeze({ superbomba: 'Ya has usado las {n}', bomba: 'Ya has usado las {n}', martillo: 'Ya has usado los {n}', toques3: 'Ya has usado los {n}' });
  const TEXTO = Object.freeze({
    superbomba: 'Mira un anuncio y podrás usar 1 superbomba más esta semana.', bomba: 'Mira un anuncio y podrás usar {n} bombas más esta semana.',
    martillo: 'Mira un anuncio y podrás usar {n} martillos más esta semana.', toques3: 'Mira un anuncio y podrás usar {n} «+3 toques» más esta semana.',
  });
  // el regalo (tarea 532): título, texto, botón y letrero de cada objeto que se regala
  const REGALO = Object.freeze({
    toques3: { titulo: 'Un «+3 toques» más', texto: 'Mira un anuncio y llévate 1 «+3 toques».', boton: 'VER ANUNCIO: +1 «+3 TOQUES»', letrero: '+1 «+3 toques»' },
    bomba: { titulo: 'Una bomba más', texto: 'Mira un anuncio y llévate 1 bomba.', boton: 'VER ANUNCIO: +1 BOMBA', letrero: '+1 bomba' },
    martillo: { titulo: 'Un martillo más', texto: 'Mira un anuncio y llévate 1 martillo.', boton: 'VER ANUNCIO: +1 MARTILLO', letrero: '+1 martillo' },
  });
  const huecos = k => PP_RAID_OBJETOS.huecosDe(cifras(), k);
  const regalo = k => (k in REGALO ? PP_RAID_OBJETOS.regaloDe(cifras(), k) : 0);
  const MOTIVOS = Object.freeze({ sin_anuncios: 'Ya no quedan anuncios esta semana.', raid_acabada: 'La raid ya ha terminado.' });

  const puede = (r, k) => !!r.sinc.estado() && ppHayAnuncios() && quedan(r, k) > 0;
  // sin ninguno en la mochila solo vale el anuncio que regala: un hueco solo no serviría
  const ofrece = (r, k, tiene) => k in TEXTO && (tiene > 0 || regalo(k) > 0) && puede(r, k);
  const regala = (r, k) => regalo(k) > 0 && puede(r, k);
  // el regalo entra en la mochila del juego (SAVE.ayudas, como lo que se compra en la tienda)
  function mete(k, n) {
    SAVE.ayudas = SAVE.ayudas || {};
    SAVE.ayudas[k] = ppTengo(k) + n;
    ppGuarda();
  }

  // el anuncio se ha visto entero: el servidor apunta el hueco y la barra se repinta con el tope nuevo
  async function visto(r, k, avisa) {
    const res = await r.sinc.anuncio(k), h = huecos(k);
    r.hudT = 0;
    if (res.ok && regalo(k) > 0) { mete(k, regalo(k)); play('ppPremio'); avisa(tr(REGALO[k].letrero), '#b8ffb0'); return; }
    if (res.ok) { play('ppPremio'); avisa(h === 1 ? tr('+1 hueco esta semana') : tr('+{n} huecos esta semana', { n: h }), '#b8ffb0'); return; }
    ppBoing(0.7);
    avisa(tr(MOTIVOS[res.motivo] || 'No se ha podido apuntar. Prueba otra vez en un rato.'));
  }
  // los textos de la ventana: los del regalo o los de los huecos
  function textos(r, k) {
    if (regalo(k) > 0) return { titulo: tr(REGALO[k].titulo), texto: tr(REGALO[k].texto), boton: tr(REGALO[k].boton) };
    const tope = PP_RAID_OBJETOS.topes(cifras(), vistos(r))[k], h = huecos(k);
    return { titulo: tr(TITULO[k], { n: tope }), texto: tr(TEXTO[k], { n: h }), boton: h === 1 ? tr('VER ANUNCIO: +1 HUECO') : tr('VER ANUNCIO: +{n} HUECOS', { n: h }) };
  }
  // el botón verde que cierra la ventana abierta y pone el anuncio de k; visto entero, visto()
  const botonVer = (r, k, avisa, texto) => ppBoton(texto, 'pp-btn2 pp-verde', () => { ppCierra(); ppVerAnuncio('pop-raid-' + k, () => visto(r, k, avisa)); });
  // el botón del anuncio que regala 1 de k, para otra ventana (la de comprar al quedarte sin ninguno, tarea 532)
  const boton = (r, k, avisa) => botonVer(r, k, avisa, tr(REGALO[k].boton));
  function abre(r, k, avisa) {
    const n = quedan(r, k), A = PP_CFG.ayudas[k], { titulo, texto, boton: rotulo } = textos(r, k);
    const t = ppAbre(`<h2>${titulo}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}<p class="pp-sub">${texto}</p>`);
    t.classList.add('pp-raid-anuncio');
    const ver = botonVer(r, k, avisa, rotulo);
    const resto = document.createElement('p'); resto.className = 'pp-sub';
    resto.innerHTML = `<small>${n === 1 ? tr('Queda 1 anuncio esta semana') : tr('Quedan {n} anuncios esta semana', { n })}</small>`;
    t.append(ver, resto, ppBoton(tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
  }

  return Object.freeze({ ofrece, regala, abre, boton });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO;

;
// Fans of Pop · RAID, los objetos en la pantalla (adaptador de pantalla, tarea 448, nodo n8; Pepins 28-11-2026): qué pasa al tocar un botón de la
// barra de objetos de la raid abierta `r` (la crea js/modos/raid/adaptadores/pantalla.js) y al usarlo en el tablero o contra el jefe CEO.
// · Salen del inventario del juego (SAVE.ayudas, js/comun/tienda/potenciadores.js): «+3 toques» actúa al tocar su botón; la BOMBA y el MARTILLO se eligen (el
//   botón queda marcado) y los usa el siguiente toque en el tablero; el martillo, además, contra el CEO cuando ha bajado a pelear.
// · Se DESCUENTAN del inventario solo cuando el servidor los cuenta (aviso 'objetos' de la sincronía con el total de la raid, guardado en
//   SAVE.raidCuentas por firma, PP_RAID_SUCESOS.cuenta): una respuesta perdida no regala ninguno y, sin red o con un
//   fallo, no se pierde ninguno. Mientras van de camino no se pueden volver a usar (cuenta lo pendiente).
// · Hay un tope por raid de cada tipo (PP_RAID_OBJETOS.topes(PP_CFG.raid.objetos, anuncios vistos), los mismos del servidor). Al llegar al de cualquiera
//   con alguno en la mochila, la ventana del anuncio para más huecos (PP_RAID_ANUNCIO, tarea 495) en vez del aviso.
// · El anuncio que regala 1 objeto (+3 toques, bomba y martillo; tarea 532): su marca va en el botón (lista: anuncio) y la ventana sale al tocarla,
//   y también al tocar un objeto que ya llegó al tope (anuncio(r, k)).
// · Sin ninguno en la mochila y sin llegar al tope (tarea 532, Pepins 03-12-2026): «Te has quedado sin bombas», la ventanita de comprar de los
//   niveles (ppVentanaComprarAyuda, js/comun/tienda/ayuda-compra.js) sin salir de la raid, con el botón del anuncio encima si aún regala.
// Lee de Pop: SAVE, ppVentanaComprarAyuda, ppTengo, ppGuarda, ppBoing, ppPlop, ppArpegio, ppVibra, play, tr. Depende de PP_RAID_OBJETOS, PP_RAID_SUCESOS y PP_RAID_ANUNCIO.
'use strict';
const PP_RAID_USA = (() => {
  // los botones de la barra, con el dibujo y el nombre que ya tienen en el juego (PP_CFG.ayudas)
  // el icono, el de PP_CFG.ayudas[k].icono si lo trae (la superbomba, de momento el de la bomba: tarea 460) o 'i-' + k
  const BOTONES = Object.freeze(['toques3', 'bomba', 'martillo', 'superbomba'].map(k => Object.freeze({ k, icono: PP_CFG.ayudas[k].icono || 'i-' + k, nombre: PP_CFG.ayudas[k].nombre })));
  const MOTIVOS = Object.freeze({ tope_objetos: 'Ya has usado todos los de esta raid.', sin_objeto: 'No te quedan. Consigue más en la tienda.', sin_jefe: 'El jefe CEO aún no ha bajado.' });
  const ELIGE = Object.freeze({ bomba: 'Toca dónde va la bomba', martillo: 'Toca dónde va el martillo', superbomba: 'Toca dónde va la superbomba' });
  const cifras = () => PP_CFG.raid.objetos;

  // los de k que tiene en el inventario y no van ya de camino al servidor
  const mios = (r, k) => Math.max(0, ppTengo(k) - r.sinc.pendientes()[k]);
  // el tope de k en esta raid, con los huecos de los anuncios vistos (tarea 495)
  const topeDe = (s, k) => PP_RAID_OBJETOS.topes(cifras(), s.yo.anuncios || {})[k];
  // cuántos puede usar aún: los suyos, sin pasar del tope de la raid
  function quedan(r, k) {
    const s = r.sinc.estado();
    return s ? Math.min(mios(r, k), Math.max(0, topeDe(s, k) - s.yo.objetos[k])) : 0;
  }
  // el tope de k esta semana, con los anuncios vistos (sin estado aún, el de base). Desde la tarea 495 (topes de 20, 15, 15 y 5) todos llevan contador
  function topeSemana(r, k) {
    const s = r.sinc.estado();
    return s ? topeDe(s, k) : PP_RAID_OBJETOS.topes(cifras())[k];
  }
  // cuántos le quedan esta semana (lo que enseña el botón: «4/5»; con un anuncio visto de la superbomba, «1/6»)
  function quedaSemana(r, k) {
    const s = r.sinc.estado();
    return Math.max(0, topeSemana(r, k) - ((s && s.yo.objetos[k]) || 0));
  }
  // lo que enseña la barra: cuántos quedan de cada uno, cuál está elegido y lo que queda de él esta semana
  const lista = r => BOTONES.map(b => ({ k: b.k, n: quedan(r, b.k), elegido: r.elegido === b.k, tope: topeSemana(r, b.k), queda: quedaSemana(r, b.k), anuncio: PP_RAID_ANUNCIO.regala(r, b.k) }));
  // texto: una línea o una lista de líneas (una debajo de otra, más pequeñas para que quepan)
  function letrero(r, texto, color = '#fff') {
    const v = r.vista(), lineas = [].concat(texto), tam = lineas.length > 1 ? 26 : 30;
    lineas.forEach((s, i) => r.fx.flota(s, 270, v.y + v.h - 150 + (i - lineas.length + 1) * tam * 1.2, color, tam));
  }
  function suelta(r) { r.elegido = null; r.hudT = 0; }   // hudT a cero: la barra se repinta en el siguiente fotograma
  // lo que se dice al rechazar k: llegado al tope, en la raid de la semana, cuántos son y cuándo vuelven, en dos líneas (tarea 470), con «las» o
  // «los» según el objeto; la raid de prueba de la alfa no va por semanas: ahí, el aviso de siempre
  const USADOS = Object.freeze({ superbomba: 'Ya has usado las {n} de esta semana.', bomba: 'Ya has usado las {n} de esta semana.',
    martillo: 'Ya has usado los {n} de esta semana.', toques3: 'Ya has usado los {n} de esta semana.' });
  const textoRechazo = (r, motivo, k) => (motivo === 'tope_objetos' && USADOS[k] && r.id !== 'prueba'
    ? [tr(USADOS[k], { n: topeSemana(r, k) }), tr('La raid nueva empieza el lunes.')]
    : MOTIVOS[motivo] && tr(MOTIVOS[motivo]));
  const ANUNCIO_EN = Object.freeze({ tope_objetos: true, sin_objeto: true });   // los rechazos en los que se ofrece el anuncio
  // la ventana del anuncio de k (al tocar la marca del botón, o en vez del aviso al no poder usarlo)
  function anuncio(r, k) {
    suelta(r);
    PP_RAID_ANUNCIO.abre(r, k, (t, c) => letrero(r, t, c));
  }
  // sin ninguno y con sitio esta semana: comprar ahí mismo (y, si aún regala, el anuncio encima); llegado al tope, comprar no serviría
  const SIN = Object.freeze({ toques3: 'Te has quedado sin «+3 toques»', bomba: 'Te has quedado sin bombas', martillo: 'Te has quedado sin martillos',
    superbomba: 'Te has quedado sin superbombas' });
  const puedeComprar = (r, motivo, k) => motivo === 'sin_objeto' && SIN[k] && !!r.sinc.estado() && quedaSemana(r, k) > 0;
  function compra(r, k) {
    suelta(r);
    const avisa = (t, c) => letrero(r, t, c);
    ppVentanaComprarAyuda(k, { titulo: tr(SIN[k]), pausa: false, arriba: PP_RAID_ANUNCIO.regala(r, k) ? [PP_RAID_ANUNCIO.boton(r, k, avisa)] : [],
      alComprar: n => { r.hudT = 0; avisa('+' + n, '#b8ffb0'); } });
  }
  function rechazo(r, motivo, k) {
    ppBoing(0.7);
    if (puedeComprar(r, motivo, k)) { compra(r, k); return; }
    if (ANUNCIO_EN[motivo] && PP_RAID_ANUNCIO.ofrece(r, k, mios(r, k))) { anuncio(r, k); return; }
    const texto = textoRechazo(r, motivo, k);
    if (texto) letrero(r, texto);
  }
  // sin ninguno que usar: o no tiene, o ya llegó al tope de esta raid; sin estado de la raid aún no se sabe: solo el «boing»
  function sinNinguno(r, k) {
    if (!r.sinc.estado()) { ppBoing(0.7); return; }
    rechazo(r, mios(r, k) > 0 ? 'tope_objetos' : 'sin_objeto', k);
  }

  function masToques(r) {
    const res = r.sinc.usar('toques3');
    if (!res.ok) { rechazo(r, res.motivo, 'toques3'); return; }
    letrero(r, tr('+{n} toques', { n: res.toques }), '#b8ffb0');
    ppArpegio(1, 4, 0.07, 0.12); ppVibra(20);
  }
  // se toca el botón del objeto k
  function pulsa(r, k) {
    const estaba = r.elegido === k;
    suelta(r);
    if (estaba) { play('select'); return; }   // tocarlo otra vez lo suelta
    if (quedan(r, k) < 1) { sinNinguno(r, k); return; }
    if (k === 'toques3') { masToques(r); return; }
    r.elegido = k;
    play('select');
    letrero(r, tr(ELIGE[k]));
  }
  // la superbomba en (x, y): la cámara se aleja para ver su alcance y vuelve sola, y salen su fiesta kawaii en la casilla y su explosión de
  // cosas bonitas donde quedará la casilla en pantalla; devuelve ese sitio, para que el «+N» salga ahí y no donde estaba el dedo
  function superbomba(r, x, y) {
    const sitio = r.verAlcance(x, y);
    r.fx.fiesta(x, y);
    r.fx.estallido(sitio[0], sitio[1]);
    return sitio;
  }
  // un toque en la burbuja (x, y) con un objeto elegido; true si se lo ha quedado el objeto (ya no es un toque normal)
  function enTablero(r, x, y, px, py) {
    const k = r.elegido;
    if (!k) return false;
    if (quedan(r, k) < 1) { suelta(r); sinNinguno(r, k); return true; }   // ya no quedan: se dice, y el toque no se gasta como uno normal
    const alcanza = PP_RAID_OBJETOS.celdas({ k, x, y }, cifras());
    if (!alcanza.some(([a, b]) => r.sinc.viva(a, b))) { ppBoing(0.75); return true; }   // ahí no queda nada: no se gasta y sigue elegido
    const res = r.sinc.usar(k, x, y);
    suelta(r);
    if (!res.ok) { rechazo(r, res.motivo, k); return true; }
    const [qx, qy] = k === 'superbomba' ? superbomba(r, x, y) : [px, py];
    PP_RAID_SUCESOS.revienta(r, res.reventadas, qx, qy, res.tocadas);
    const fuerte = k !== 'martillo';   // la bomba y la superbomba sacuden más que el martillo
    r.fx.tiembla(k === 'superbomba' ? 1 : fuerte ? 0.7 : 0.45);
    ppArpegio(fuerte ? 0 : 3, 4, 0.05, 0.14); ppVibra(k === 'superbomba' ? 70 : fuerte ? 40 : 25);
    return true;
  }
  // un toque al CEO con el martillo o la superbomba elegidos y el jefe peleando: un martillazo; true si lo ha sido
  function enCeo(r, px, py) {
    const k = r.elegido;
    if (!PP_RAID_OBJETOS.alJefe([k]) || !r.resumen || !r.resumen.jefe.activo || quedan(r, k) < 1) return false;
    const res = r.sinc.usar(k);
    suelta(r);
    if (!res.ok) { rechazo(r, res.motivo, k); return true; }
    r.golpe = 1;
    PP_RAID_PELEA_VISTA.tuyo(r, res.golpes);   // en la pelea (tarea 488) esa vida es tuya, no de otros jugadores
    r.fx.tiembla(k === 'superbomba' ? 1 : 0.75);
    if (k === 'superbomba') r.fx.estallido(px, py);
    r.fx.flota('-' + res.golpes, px, py - 40, '#ff8f8a', 56);
    ppPlop(0.45); ppVibra(40);
    r.voces.ceo('golpe', true);
    return true;
  }

  // lo ya descontado del inventario en ESTA raid (por su firma: PP_RAID_SUCESOS.cuenta)
  const descontados = r => PP_RAID_SUCESOS.cuenta(r).gastados;
  // el servidor cuenta `total` = { toques3, bomba, martillo, superbomba } usados en esta raid: sale del inventario lo que aún no se había descontado.
  // Así una respuesta que se pierde no regala objetos (el siguiente estado los cuenta) y nada se descuenta dos veces
  function confirmados(r, total) {
    if (!r.firma) return;
    const ya = descontados(r);
    let cambia = false;
    SAVE.ayudas = SAVE.ayudas || {};
    for (const k of PP_RAID_OBJETOS.TIPOS) {
      const falta = (total[k] || 0) - ya[k];
      if (falta <= 0) continue;
      SAVE.ayudas[k] = Math.max(0, ppTengo(k) - falta);
      ya[k] += falta;
      cambia = true;
    }
    if (!cambia) return;
    ppGuarda();
    r.hudT = 0;
  }
  // la tanda con objetos no ha valido: no se ha gastado ninguno; si el motivo se entiende, se dice
  function error(r, motivo) {
    r.hudT = 0;
    if (r.abierta() && MOTIVOS[motivo]) letrero(r, tr(MOTIVOS[motivo]));
  }
  const MANEJA = Object.freeze({ objetos: confirmados, error });
  const recibe = (r, nombre, datos) => { if (MANEJA[nombre]) MANEJA[nombre](r, datos); };

  return Object.freeze({ BOTONES, lista, quedan, pulsa, anuncio, enTablero, enCeo, recibe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_USA;

;
// Fans of Pop · RAID, la pantalla (adaptador de pantalla, tarea 448, nodo n4, ADR 243): abre y cierra la raid, mueve la cámara con los dedos y
// pinta cada fotograma. Junta las piezas: la sincronía con el servidor (PP_RAID_SINCRONIA sobre PP_RAID_RED), la imagen de puntos de LEJOS y
// las burbujas de CERCA, los efectos, el CEO, los rótulos (PP_RAID_HUD), lo que pasa con cada suceso (PP_RAID_SUCESOS) y los objetos (PP_RAID_USA).
// · abre(id): `null` = la raid de la semana; 'prueba' = la raid de prueba de la alfa. Solo desde la portada o el camino.
// · jefe(): solo con ?raid=local, la raid de prueba de este navegador casi vacía y con el jefe fuera (botón DEV).
// · prueba(): rehace la raid de prueba en el servidor (rol alfa) y la abre. · cierra(): manda lo pendiente y vuelve a donde estaba.
// · pinta(c, t, dt): la llama el bucle de js/principal.js cuando la pantalla es 'raid'. · red(): la red de la raid (también sin abrirla) y local(): ¿es el servidor de mentira?
// Con `?raid=local` en la dirección no hay servidor: uno de mentira en este navegador, compartido entre pestañas (servidor-local-pestanas.js).
// Se entra por el botón del camino o el enlace ?raid=1 (flag 'raid', js/modos/raid/adaptadores/camino.js) y desde el panel DEV. Lee de Pop: PP_CV, PP_V, PP_PANT, ppIrA,
// ppLogico, PP_IMG, PP_COLORES, PP_FILAS, ppTexto, PP_CHISPAS, CUENTA, tr.
'use strict';
const PP_RAID_PANTALLA = (() => {
  const Z_MAX = 60, Z_TOQUE = 50, ANIM_S = 0.35, HUD_CADA = 0.25;
  const VISTAZO_S = 3;   // la superbomba: lo que se queda la cámara alejada (lo que dura su fiesta) para ver su alcance antes de volver sola (Pepins, 29-11-2026)
  const CAM = PP_RAID_CAMARA;
  let R = null;          // la raid abierta: su estado de pantalla
  let piezas = null;     // lo que se monta una sola vez: la red, los rótulos y los gestos
  let abriendo = false;  // mientras el servidor rehace la raid de prueba (para que dos pulsaciones no la rehagan dos veces)
  let cerrando = false;  // mientras la raid que se cierra manda lo que le quedaba (sus objetos aún no están descontados: no se abre otra)
  const creaLienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // la ventana del tablero: entre la cabecera y el pie, con un margen para el marco de la bandeja (512 de ancho: de lejos, un píxel por burbuja)
  // el sitio del tablero entre la cabecera y el pie (el pie cambia de alto al abrir o cerrar el cajón de premios)
  const vista = () => { const a = PP_RAID_HUD.alto(); return { x: 14, y: a.cabecera + 18, w: 512, h: PP_V.H - a.cabecera - a.pie - 36 }; };
  // los dibujitos de efectos (img-liso/fx-*) que usa la raid no están en PP_LISTA_IMG: se piden al abrirla la primera vez (cargaFx)
  const FX = Object.freeze(['fx-estrella', 'fx-estrellita', 'fx-flor', 'fx-polvo-hada', 'fx-burbuja-rosa', 'fx-perla']);
  const fx = {};
  function cargaFx() {
    for (const k of FX) {
      if (k in fx) continue;
      fx[k] = null;
      const im = new Image();
      im.onload = () => { fx[k] = im; };
      const src = 'img-liso/' + k + '.png';
      im.src = typeof NUCLEO !== 'undefined' && NUCLEO.ruta ? NUCLEO.ruta(src) : src;   // con su huella o su ?v= (ADR 276); en los tests, sin core, tal cual
    }
  }
  const imagen = k => PP_IMG[k] || fx[k] || null;   // un dibujo de Pop ya cargado
  const rgb = ([r, g, b]) => `rgb(${r}, ${g}, ${b})`;
  const activa = () => !!R && PP_PANT.actual === 'raid';
  // un texto que flota: partido en líneas como los del juego (ppPartirLineas) y sin salirse por los lados (el inglés suele ser más largo)
  const ANCHO_TEXTO = 470;
  function texto(c, s, x, y, tam, col, borde) {
    c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
    const lineas = ppPartirLineas(s, ANCHO_TEXTO, t => c.measureText(t).width), alto = tam * PP_LETRA * 1.15;
    const medio = Math.max(...lineas.map(l => c.measureText(l).width)) / 2;
    const cx = Math.min(540 - 14 - medio, Math.max(14 + medio, x));
    lineas.forEach((l, j) => ppTexto(c, l, cx, y + (j - (lineas.length - 1) / 2) * alto, tam, col, 'center', borde));
  }
  // el servidor de mentira (?raid=local) solo en la alfa y en localhost: paga monedas, tickets y puntos que no pasan por el servidor
  const modoLocal = () => new URLSearchParams(location.search).get('raid') === 'local' && ppEsPruebas();

  /* ---------- la red ---------- */
  // en local cada pestaña es un jugador distinto (su nombre se guarda mientras dure la pestaña)
  function usuarioLocal() {
    let u = sessionStorage.getItem('pp_raid_yo');
    if (!u) { u = 'local-' + Math.random().toString(36).slice(2, 8); sessionStorage.setItem('pp_raid_yo', u); }
    return u;
  }
  let srvLocal = null;   // el servidor de mentira, solo con ?raid=local (lo usa jefe(), el botón DEV)
  let laRed = null;   // la red se crea una vez: la usa la pantalla y, antes de abrirla, el cobro del premio (js/modos/raid/adaptadores/premio.js)
  const red = () => laRed || (laRed = creaRed());
  function creaRed() {
    if (!modoLocal()) return PP_RAID_RED.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => typeof CUENTA !== 'undefined' && !!CUENTA.usuario });
    const srv = srvLocal = PP_RAID_SERVIDOR_LOCAL_PESTANAS.crea({ reloj: Date.now, cfg: PP_CFG.raid, semilla: 448, almacen: localStorage });
    const yo = usuarioLocal();
    return PP_RAID_RED.crea({ rpc: (n, a) => srv.rpc(n, a, yo), hay: () => true });
  }

  /* ---------- la cámara ---------- */
  const pon = cam => { R.cam = CAM.limita(cam, vista(), R.zona, Z_MAX); };
  function arrastra(dx, dy) { if (activa()) { R.anim = null; R.vistazo = null; pon(CAM.mueve(R.cam, dx, dy)); } }
  // la cámara con el zoom `z` (ya dentro de sus topes: si no, el tablero se correría sin cambiar de tamaño) y el punto (px, py) quieto
  function conZoom(px, py, z) {
    const v = vista(), zBien = Math.min(Z_MAX, Math.max(CAM.zMin(v, R.zona), z));
    return CAM.limita(CAM.zoomEn(R.cam, v, px, py, zBien), v, R.zona, Z_MAX);
  }
  function pellizca(px, py, factor) { if (activa()) { R.anim = null; R.vistazo = null; R.cam = conZoom(px, py, R.cam.z * factor); } }
  // va hasta el zoom `z` con el punto (px, py) quieto, en un momento
  function animaA(px, py, z) { R.anim = { de: R.cam, a: conZoom(px, py, z), t: 0 }; }
  // dónde va el letrero chico de la racha: arriba a la izquierda del tablero, para no tapar las burbujas que se tocan
  const esquinaRacha = v => ({ x: v.x + 64, y: v.y + 116, s: 0.42 });
  // la moneda del mapa de la cabecera (solo de cerca): abre o guarda el mapa grande
  function botonMapa() { if (activa()) { play('select'); R.mapaAbierto = !R.mapaAbierto; } }
  // con el mapa abierto: un toque en él lleva la cámara allí y lo guarda (true); uno fuera solo lo guarda y sigue al tablero (false)
  function tocaMapa(px, py) {
    if (!R.mapaAbierto) return false;
    const v = vista(), destino = PP_RAID_MINIMAPA.toca(v, R.zona, px, py);
    R.mapaAbierto = false;
    if (!destino) return false;
    play('select');
    R.vistazo = null;
    R.anim = { de: R.cam, a: CAM.limita({ ...destino, z: R.cam.z }, v, R.zona, Z_MAX), t: 0 };
    return true;
  }
  // los botones + y −: de la imagen de puntos a las burbujas y vuelta, por el centro de la ventana
  function botonZoom(dir) {
    if (!activa()) return;
    const v = vista(), lejos = R.cam.z < PP_RAID_CERCA.Z_BURBUJAS;
    R.vistazo = null;
    play('select');
    animaA(v.x + v.w / 2, v.y + v.h / 2, dir > 0 ? (lejos ? Z_TOQUE : Z_MAX) : (R.cam.z > Z_TOQUE * 0.6 ? PP_RAID_CERCA.Z_BURBUJAS * 1.3 : 0));
  }
  // la SUPERBOMBA en la casilla (bx, by): la cámara se aleja lo justo para ver todo su círculo (sin pasar del zoom en el que aún se ven las
  // burbujas), se queda VISTAZO_S y vuelve sola a donde estabas. Si mueves la cámara mientras, se queda donde la dejes
  // Devuelve dónde quedará la casilla en pantalla cuando la cámara llegue (para que el «+N» salga junto a la fiesta)
  function vistazo(bx, by) {
    const v = vista(), z = Math.max(CAM.zMin(v, R.zona), Math.min(R.cam.z, PP_RAID_CERCA.Z_BURBUJAS));
    const a = CAM.limita({ x: bx + 0.5, y: by + 0.5, z }, v, R.zona, Z_MAX);
    R.vistazo = { vuelve: CAM.vuelveA(R.cam, R.anim, R.vistazo), queda: VISTAZO_S };
    R.anim = { de: R.cam, a, t: 0 };
    return CAM.aPantalla(a, v, bx + 0.5, by + 0.5);
  }
  function avanzaCamara(dt) {
    const paso = CAM.cuentaVistazo(R.vistazo, !R.anim, dt);
    R.vistazo = paso.vistazo;
    if (paso.vuelta) R.anim = { de: R.cam, a: paso.vuelta, t: 0 };
    if (!R.anim) return;
    R.anim.t = Math.min(1, R.anim.t + dt / ANIM_S);
    const k = 1 - Math.pow(1 - R.anim.t, 3);
    R.cam = CAM.mezcla(R.anim.de, R.anim.a, k);
    if (R.anim.t >= 1) R.anim = null;
  }
  // dice a la sincronía qué trozos se ven: de lejos, todos los de la zona; de cerca, solo los de la ventana
  function mira() {
    const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS;
    if (cerca) PP_RAID_CAMINO.consejo('raidCerca');   // la primera vez que te acercas, Lola (js/comun/pantallas/lola.js); luego no hace nada
    const ids = cerca ? CAM.trozos(CAM.visibles(R.cam, vista(), R.zona)) : R.trozosZona;
    const clave = ids.join();
    if (clave === R.mirando) return;
    R.mirando = clave;
    R.sinc.mirar(ids);
  }

  // la bandeja: el trozo de la ventana que ocupa el tablero (de lejos, un cuadrado en medio; de cerca, la ventana entera)
  function bandeja(v) {
    const [x0, y0] = CAM.aPantalla(R.cam, v, R.zona.x, R.zona.y), [x1, y1] = CAM.aPantalla(R.cam, v, R.zona.x + R.zona.lado, R.zona.y + R.zona.lado);
    const x = Math.max(v.x, x0), y = Math.max(v.y, y0);
    return { x, y, w: Math.min(v.x + v.w, x1) - x, h: Math.min(v.y + v.h, y1) - y };
  }

  /* ---------- el CEO ---------- */
  // asomado en la CABECERA toda la semana (Pepins 01-12-2026: en el tablero tapaba la esquina); cuando baja a pelear (o ya ha perdido), grande y
  // en medio del tablero
  const ceoGrande = () => PP_RAID_PELEA_VISTA.enPelea(R) || R.humor === 'pelea' || R.humor === 'vencido';
  function sitioCeo() {
    const v = vista(), pelea = PP_RAID_PELEA_VISTA.sitio(R, v);   // con el flag 'raid-jefe', a pantalla completa (tarea 488)
    return pelea || { x: 270, y: v.y + 190, tam: 230 };
  }
  // el CEO de la cabecera: tocarlo le hace quejarse (sin jefe fuera no es un golpe)
  function botonCeo() { if (activa() && R.resumen && !R.resumen.jefe.activo && !ceoGrande()) PP_RAID_SUCESOS.tocaCeo(R, 0, 0); }
  // los dos lienzos de la cabecera: el CEO cada fotograma (se mueve y cambia de humor); la moneda del mapa, con los rótulos
  function cabecera(cerca) {
    const chico = !ceoGrande(), l = R.hud.cabecera();
    R.hud.enCabecera(cerca, chico);
    if (!chico) return;
    const c = l.ceo.getContext('2d');
    c.clearRect(0, 0, l.ceo.width, l.ceo.height);
    PP_RAID_CEO_PINTA.pinta(c, { x: 80, y: 86, tam: 150, humor: R.humor || 'chulo', t: performance.now() / 1000, golpe: R.golpe, imagen });
  }
  const dentro = (c, px, py) => px >= c.x && py >= c.y && px < c.x + c.w && py < c.y + c.h;

  /* ---------- los toques ---------- */
  function toca(px, py) {
    if (!activa() || !R.resumen) return;
    // el CEO del tablero solo está cuando se le puede pegar (Pepins 01-12-2026: el resto de la semana va en la cabecera)
    if (R.resumen.jefe.activo && ceoGrande() && dentro(PP_RAID_CEO_PINTA.caja(sitioCeo()), px, py)) { if (!PP_RAID_USA.enCeo(R, px, py)) PP_RAID_SUCESOS.tocaCeo(R, px, py); return; }
    if (PP_RAID_PELEA_VISTA.enPelea(R)) return;   // en la pelea a pantalla completa el tablero queda detrás, a oscuras
    if (R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS && tocaMapa(px, py)) return;
    const celda = CAM.celdaEn(R.cam, vista(), R.zona, px, py);
    if (!celda) return;
    if (R.cam.z < PP_RAID_CERCA.Z_BURBUJAS) { play('select'); animaA(px, py, Z_TOQUE); return; }   // de lejos, tocar acerca a ese sitio
    if (!PP_RAID_USA.enTablero(R, celda[0], celda[1], px, py)) PP_RAID_SUCESOS.toque(R, celda[0], celda[1], px, py);   // con un objeto elegido, lo usa él
  }
  const conDedo = f => e => { if (!activa() || !$pp('#pp-modal').hidden) return; const [x, y] = ppLogico(e); f(e, x, y); };
  function escucha(gestos) {
    PP_CV.addEventListener('pointerdown', conDedo((e, x, y) => gestos.abajo(e.pointerId, x, y, e.timeStamp)));
    PP_CV.addEventListener('pointermove', conDedo((e, x, y) => gestos.mueve(e.pointerId, x, y)));
    const fin = e => { if (R) gestos.arriba(e.pointerId, e.timeStamp); else gestos.suelta(); };
    window.addEventListener('pointerup', fin);   // en la ventana: el dedo puede soltarse encima de un rótulo
    window.addEventListener('pointercancel', () => gestos.suelta());
    PP_CV.addEventListener('wheel', conDedo((e, x, y) => { e.preventDefault(); pellizca(x, y, e.deltaY < 0 ? 1.18 : 1 / 1.18); }), { passive: false });
  }
  // tu cuenta en la raid abierta (burbujas + golpes al jefe): la de la ventana de premios (tarea 489); sin estado aún, 0
  const miCuenta = () => { const s = R && R.sinc.estado(); return s ? s.yo.burbujas + s.yo.golpes : 0; };
  function monta() {
    if (piezas) return piezas;
    const hud = PP_RAID_HUD.crea({ raiz: PP_UI, tr, icono: ppIcono, alCerrar: () => { play('select'); cierra(); }, alZoom: botonZoom, alPedir: b => { play('select'); PP_RAID_CAMINO.comparte(b); }, alOpciones: () => { play('select'); ppOpciones(); },
      alPremios: () => { play('select'); PP_RAID_VENTANA.abre({ cuenta: miCuenta(), raid: R ? R.id : null, red: red() }); },
      objetos: PP_RAID_USA.BOTONES, alObjeto: k => { if (activa()) PP_RAID_USA.pulsa(R, k); }, alAnuncio: k => { if (activa()) PP_RAID_USA.anuncio(R, k); }, alMapa: botonMapa, alCeo: botonCeo });
    const gestos = PP_RAID_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca });
    escucha(gestos);
    piezas = { red: red(), hud, gestos };
    return piezas;
  }

  /* ---------- abrir y cerrar ---------- */
  function nueva(id, { red, hud }) {
    const zona = id === 'prueba' ? { ...PP_CFG.raid.prueba.cofres.zona } : { x: 0, y: 0, lado: CAM.LADO };
    const colores = PP_FILAS.map(([h, s, l]) => PP_RAID_LEJOS.hslARgb([h, s, Math.min(80, l + 6)]));   // un punto más pastel que la burbuja: de lejos se ve su brillo, no su borde
    const dibujo = PP_RAID_DIBUJO.crea(zona, creaLienzo, imagen);
    cargaFx();   // los dibujitos del estallido de la superbomba y las estrellitas del CEO
    const programa = (fn, ms) => { const h = setTimeout(fn, ms); return () => clearTimeout(h); };
    const r = {
      id, zona, hud, dibujo, trozosZona: CAM.trozosDeZona(zona), antes: PP_PANT.actual,
      sinc: PP_RAID_SINCRONIA.crea({ red, raid: id, cfg: PP_CFG.raid, reloj: Date.now, programa, pelea: PP_RAID_PELEA_VISTA.activa, visible: () => R === r && PP_PANT.actual === 'raid' && !document.hidden }),
      lejos: PP_RAID_LEJOS.crea({ lienzo: creaLienzo(CAM.LADO, CAM.LADO), dibujo: dibujo.pixeles, colores, zona }),
      // los botones del primer mundo de Pop (bm-boton; si no están, la burbuja de siempre), cada uno con una de sus caritas variadas
      cerca: PP_RAID_CERCA.crea({
        creaLienzo, colores, caras: PP_CARAS.despierta.length,
        imagen: k => imagen('bm-boton-' + PP_COLORES[k] + '-arriba') || imagen('b-' + PP_COLORES[k] + '-arriba'),
        doble: k => imagen('b-' + PP_COLORES[k] + '-doble'),   // la burbuja doble de Pop (la de la nata): necesita dos pops
        cara: (c, cx, cy, r, v) => ppPintaCaraVariada(c, cx, cy, r, PP_CARAS.despierta[v], 1, 0, v),
      }),
      fx: PP_RAID_FX.crea({ azar: Math.random, chispas: (x, y) => PP_CHISPAS.chispas(x, y, Math.random), imagen, combo: ppComboJunto, comboChico: ppComboEn, colorDe: (x, y) => rgb(colores[PP_RAID_LEJOS.indiceColor(x, y, colores.length)]) }),
      voces: PP_RAID_VOCES.crea({ azar: Math.random, tr, di: f => hud.di(f), escribe: m => hud.chat(m) }),
      cam: CAM.entera(vista(), zona), anim: null, vistazo: null, verAlcance: vistazo, mirando: null, pintadas: new Array(256).fill(-1),
      racha: PP_RAID_ZUMO.nueva(), elegido: null, cofres: null, firma: null, nivel: null, humor: null, golpe: 0, resumen: null, avisoRed: false, hudT: 0, mapaAbierto: false,
      vista, abierta: () => R === r,
    };
    return r;
  }
  // por qué no se puede abrir ahora (texto), o '' si se puede
  function pega() {
    if (R || abriendo || cerrando) return 'La raid ya está abierta';
    if (!PP_RAID_CAMINO.activa() && !ppEsPruebas()) return 'La raid aún no está abierta';   // el flag 'raid' (camino.js) o, para el panel DEV, alfa y localhost
    if (PP_PANT.actual !== 'titulo' && PP_PANT.actual !== 'mapa') return 'Abre la raid desde la portada o desde el camino';
    return '';
  }
  // abre la raid; devuelve un aviso (texto) si no se puede
  function abre(id = null) {
    const pero = pega();
    if (pero) return pero;
    const p = monta();
    const r = nueva(id, p);
    R = r;
    r.lejos.todo(r.sinc.tablero());
    r.quita = r.sinc.escucha((nombre, datos) => { PP_RAID_SUCESOS.recibe(r, nombre, datos); PP_RAID_USA.recibe(r, nombre, datos); });
    ppIrA('raid');
    p.hud.muestra(true);
    PP_RAID_CAMINO.consejo('raid');   // la primera vez, el primero de los 4 globos de Lola (los demás, al acercarte, sin toques y con el jefe: js/comun/pantallas/lola.js)
    mira();
    r.sinc.arranca();
    return '';
  }
  // cierra la raid; `vuelve` = volver a la pantalla de antes (falso cuando ya se ha ido a otra: fuera())
  async function cierra(vuelve = true) {
    const r = R;
    if (!r) return;
    R = null;
    piezas.hud.muestra(false);
    piezas.gestos.suelta();
    if (vuelve) ppIrA(r.antes);
    PP_RAID_PREMIO.repasa();   // el camino vuelve a mirar si hay premio por cobrar (js/modos/raid/adaptadores/premio.js)
    cerrando = true;
    try { await r.sinc.cierra(); } finally { cerrando = false; }   // manda la tanda de toques que quedara (los cofres y objetos confirmados aún se cuentan)
    r.quita();
  }
  // el juego cambia de pantalla por su cuenta con la raid abierta (lo avisa ppIrA): se cierra sin volver a ningún sitio
  function fuera() { if (R) cierra(false); }
  // rehace la raid de prueba (solo rol alfa) y la abre; devuelve un aviso si falla. Primero mira si se puede abrir: rehacerla borra la anterior
  async function prueba() {
    const pero = pega();
    if (pero) return pero;
    abriendo = true;
    const res = await monta().red.prueba();
    abriendo = false;
    if (!res.ok) return 'No se pudo: ' + res.error;
    return abre('prueba');
  }
  // solo para probar (panel DEV, rol alfa; tarea 460): pone a cero mis objetos usados en la raid de la semana (servidor/212) y la abre. Lo
  // descontado del inventario en esa raid (la libreta de PP_RAID_SUCESOS) vuelve también a cero: si no, el siguiente estado descontaría mal
  async function reinicia() {
    if (R) await cierra();   // primero se cierra la que esté abierta (si no, pega() diría «La raid ya está abierta»)
    const pero = pega();
    if (pero) return pero;
    const res = await monta().red.reinicia(null);
    if (!res.ok) return 'No se pudo: ' + res.error;
    const cuenta = PP_RAID_SUCESOS.cuentaDe(res.datos.id + ':' + res.datos.inicio);
    cuenta.gastados = PP_RAID_OBJETOS.cero();
    ppGuarda();
    return abre(null);
  }

  // solo para probar (panel DEV, tarea 487) y solo con ?raid=local: la raid de prueba DE ESTE NAVEGADOR casi vacía y con el jefe CEO ya fuera
  // (pop_raid_dev_jefe, que solo tiene el servidor de mentira). La raid de verdad y la de prueba del servidor no se tocan
  async function jefe() {
    if (!modoLocal()) return 'Solo con ?raid=local en la dirección';
    if (R) await cierra();
    const pero = pega();
    if (pero) return pero;
    red();
    try {
      srvLocal.llama('pop_raid_dev_jefe', {}, usuarioLocal());
    } catch (e) { return 'No se pudo: ' + e.message; }
    return abre('prueba');
  }

  /* ---------- cada fotograma ---------- */
  function rotulos(dt) {
    R.hudT -= dt;
    if (R.hudT > 0) return;
    R.hudT = HUD_CADA;
    const s = R.sinc.estado(), v = vista();
    if (!s) return;
    const cuenta = s.yo.burbujas + s.yo.golpes;
    R.hud.estado(s, { cuenta, partes: PP_RAID_SEMANA.partes(PP_RAID_SEMANA.queda(s.fin, s.ahora)), paradas: PP_RAID_PREMIOS.paradas(cuenta, PP_CFG.raid) });
    R.hud.objetos(PP_RAID_USA.lista(R));
    R.hud.zoom(R.cam.z >= Z_MAX - 0.01, R.cam.z <= CAM.zMin(v, R.zona) + 0.001);
    PP_RAID_MINIMAPA.moneda(R.hud.cabecera().mapa, { lienzo: R.lejos.lienzo, zona: R.zona });
  }
  // el color del marco: el de la bandeja que tengas puesta (Tienda → bandejas, js/comun/dibujo/bandeja.js); con la arcoíris, el rosa de las ventanas de Pop
  function colorMarco() {
    const B = ppBandejaActual();
    if (!B.filas) return '#ff9ccf';
    const [h, s, l] = B.filas[0];
    return `hsl(${h} ${s}% ${Math.min(84, l)}%)`;
  }
  // el marco de la bandeja, como el de las ventanas de Pop: sombra rosa, borde del color de tu bandeja, filo blanco
  function marco(c, b) {
    const caja = (col, m, dy, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(b.x - m, b.y - m + dy, b.w + m * 2, b.h + m * 2, r); c.fill(); };
    caja('rgba(196, 58, 132, 0.3)', 12, 9, 30);
    caja(colorMarco(), 12, 0, 30);
    caja('#fff', 6, 0, 24);
  }
  function tablero(c, v, dt) {
    const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS, b = bandeja(v);
    marco(c, b);
    c.save();
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 18); c.clip();
    R.cerca.pinta(c, { cam: R.cam, vista: v, zona: R.zona, tablero: R.sinc.tablero(), lejos: R.lejos.lienzo, dibujo: R.dibujo, escala: PP_V.sc * PP_V.dpr, entera: (x, y) => R.sinc.aguante(x, y) === 2 });
    R.fx.pintaPops(c, R.cam, v);
    R.fx.pintaCofres(c, R.cam, v);
    R.fx.pintaFiestas(c, R.cam, v, PP_CFG.raid.objetos.superbomba);   // la fiesta de la superbomba, del tamaño de su alcance, dentro del marco
    c.restore();
    if (!cerca) R.mapaAbierto = false;
    if (R.mapaAbierto) PP_RAID_MINIMAPA.pinta(c, v, { lienzo: R.lejos.lienzo, zona: R.zona, vis: CAM.visibles(R.cam, v, R.zona) });
    cabecera(cerca);
    const pelea = PP_RAID_PELEA_VISTA.enPelea(R);
    R.hud.enPelea(pelea);   // el chat, en pequeño mientras pelea el CEO
    if (pelea) PP_RAID_PELEA_VISTA.pinta(c, R, v, dt, imagen);
    else PP_RAID_PELEA_VISTA.sinPelea();
    if (!pelea && ceoGrande()) PP_RAID_CEO_PINTA.pinta(c, { ...sitioCeo(), humor: R.humor || 'chulo', t: performance.now() / 1000, golpe: R.golpe, imagen });
  }
  function pinta(c, t, dt) {
    ppPintaFondo(c, 'fondo-jefe', t);   // el salón de los jefes, como en los duelos
    if (!R) return;
    const v = vista();
    avanzaCamara(dt);
    pon(R.cam);   // por si la ventana ha cambiado de tamaño
    R.fx.avanza(dt);
    R.voces.avanza(dt, R.humor || 'chulo');
    R.golpe = Math.max(0, R.golpe - dt * 3);
    mira();
    R.lejos.vuelca();
    const [sx, sy] = R.fx.sacudida();
    c.save(); c.translate(sx, sy);
    tablero(c, v, dt);
    R.fx.pintaParts(c, PP_AHORRO.pasoParticulas());   // con «Ahorro de batería», la mitad (js/comun/partida/ahorro-juego.js)
    R.fx.pintaTextos(c, texto);
    R.fx.pintaRacha(c, { arriba: v.y + 10, abajo: v.y + v.h - 90 }, esquinaRacha(v));   // el letrero de combos de los niveles: chico en la esquina; en los hitos, grande junto al toque
    c.restore();
    rotulos(dt);
  }

  return Object.freeze({ abre, cierra, fuera, prueba, reinicia, jefe, pinta, red, local: modoLocal, abierta: () => !!R, estado: () => (R ? { cam: R.cam, resumen: R.sinc.estado(), fx: R.fx.cuenta(), humor: R.humor } : null) });
})();

;
// Fans of Pop · RAID, el premio final (adaptador de pantalla, tarea 448, nodo n6, ADR 243): cuándo se cobra el premio de una raid y su ventana,
// con las de Pop (ppAbre, ppPremioCandyHtml) y el jefe CEO del juego. El cobro en sí es de PP_RAID_COBRO (js/modos/raid/aplicacion/cobro.js).
// · alEstado(r, s): lo llama la raid abierta con cada estado (js/modos/raid/adaptadores/sucesos.js). Si ha terminado (jefe vencido o semana pasada)
//   y hay algo tuyo sin cobrar, deja ver un momento la fiesta, cobra y enseña la ventana; sin red, lo vuelve a intentar mientras siga abierta.
// · alCamino(): lo llama el botón del camino cada vez que se pinta; pregunta UNA vez por sesión si quedó sin cobrar la raid de la semana pasada
//   (el servidor la guarda 7 días; resuelta, se apunta en SAVE.raidAnterior y no se pregunta más) y, si jugaste la de esta semana, si ya acabó.
//   Se repasa cada 10 minutos y al cerrar la raid (repasa()), por si la de esta semana acaba con el juego abierto.
// · hay(): ¿queda un premio por cobrar? (el punto rojo del botón del camino). · anterior(luego): si lo hay de la raid pasada, lo cobra, enseña
//   su ventana y al cerrarla llama a `luego` (abrir la raid de esta semana); devuelve false si no había nada que hacer.
// Lee de Pop: SAVE, ppGuarda, ppDaAyuda, PP_SRV, PP_MI, ppPerfilMuestra, ppAbre, ppCierra, ppBoton, ppIcono, ppPremioCandyHtml, ppFlota, ppVibra, play,
// PP_PANT, PP_CFG, $pp, tr.
'use strict';
const PP_RAID_PREMIO = (() => {
  const FIESTA_MS = 1800, FIESTA_KO_MS = 3800, REINTENTO_MS = 8000, REINTENTOS = 5, HUECO_MS = 600, HUECOS = 300, OTRA_VEZ_MS = 60000, REPASO_MS = 600000;
  const SITIOS = Object.freeze(['raid', 'mapa', 'titulo']);   // donde puede salir la ventana (nunca en mitad de un nivel)
  const pend = [];        // premios por cobrar que se conocen: { raid, firma, anterior }
  let C = null, proxima = 0, ocupado = false;
  const cobro = () => C || (C = PP_RAID_COBRO.crea({
    red: PP_RAID_PANTALLA.red(), cuenta: PP_RAID_SUCESOS.cuentaDe, cobrada: PP_RAID_SUCESOS.cobrada, guarda: () => ppGuarda(),
    paga: (n, ayudas) => { SAVE.monedas += n; for (const k in ayudas) ppDaAyuda(k, ayudas[k]); },
    tipos: Object.keys(PP_CFG.ayudas).filter(k => !PP_CFG.ayudas[k].nim && !PP_CFG.ayudas[k].esc),   // las ayudas que puede dar un escalón (tarea 497)
    alCobrar: () => { if (!local()) PP_SRV.arranca(); },   // las perlas y el marco ya están en el servidor: se pide el saldo
  }));
  const apunta = (raid, firma, anterior) => { if (!pend.some(p => p.firma === firma)) pend.push({ raid, firma, anterior }); };
  const hay = () => pend.some(p => !PP_RAID_SUCESOS.cobrada(p.firma));
  const local = () => PP_RAID_PANTALLA.local();
  // cobra y devuelve SIEMPRE un resultado. Si el servidor dice que falta el monedero de perlas (aún sin abrir), lo abre y prueba otra vez
  async function cobra(raid, firma) {
    try {
      let res = await cobro().cobra(raid, firma);
      if (!res.ok && res.error === 'sin_monedero' && !local() && await PP_SRV.arranca()) res = await cobro().cobra(raid, firma);
      return res;
    } catch (e) {
      console.warn('Pop: el cobro de la raid ha fallado', e);
      return { ok: false, error: 'fallo', fin: false };
    }
  }

  /* ---------- la ventana ---------- */
  function marco() {
    const d = document.createElement('div'); d.className = 'pp-raid-cobro-marco';
    const m = ppPerfilMuestra('marco', PP_MI.dato('marco', 'raid'), 84);
    if (m) d.appendChild(m);
    d.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('¡Marco de la raid!')}</b><br><small>${tr('Póntelo en Mi perfil.')}</small></p>`);
    return d;
  }
  function ventana(p, anterior, alCerrar) {
    play('ppVictoria'); ppVibra([20, 30, 20]);
    const vencido = p.extra > 0;   // el extra solo se da si se vació el tablero
    const t = ppAbre(`<h2>${tr(anterior ? 'Premio de la raid pasada' : '¡Premio de la raid!')}</h2>
      <div class="pp-cofre">${ppIcono('sl-ceo', 104, '#ffd64a')}</div>
      <p class="pp-sub">${tr(vencido ? '¡Vaciamos el tablero entre todos y vencimos al CEO!' : 'Se acabó la semana y quedaron burbujas. ¡La próxima lo vaciamos!')}</p>
      <p class="pp-sub"><b>${tr('Has llegado al premio {n} de {t}', { n: p.nivel, t: PP_CFG.raid.escalones.length })}</b></p>
      ${ppPremioCandyHtml({ monedas: p.monedas, perlas: p.perlas, ayudas: p.ayudas }, 40)}
      ${p.extra ? `<p class="pp-sub"><small>${tr('Con {n} monedas de regalo por vaciar el tablero', { n: p.extra })}</small></p>` : ''}`);
    t.classList.add('pp-raid-cobro');
    if (p.marco) t.appendChild(marco());
    t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); if (alCerrar) alCerrar(); }));
  }
  // la enseña cuando haya sitio: sin otra ventana delante y en la raid o el camino. El premio ya está dado; si tarda demasiado, se deja
  function ensena(p, anterior, alCerrar, quedan = HUECOS) {
    if ($pp('#pp-modal').hidden && SITIOS.includes(PP_PANT.actual)) { ventana(p, anterior, alCerrar); return; }
    if (quedan > 0) setTimeout(() => ensena(p, anterior, alCerrar, quedan - 1), HUECO_MS);
  }

  /* ---------- dentro de la raid ---------- */
  // si la raid se cierra antes, se deja: el punto rojo del camino lo recuerda y al volver a entrar se cobra
  async function cobraAbierta(r, raid, quedan = REINTENTOS) {
    if (!r.abierta()) return;
    const res = await cobra(raid, r.firma);
    if (res.ok) { if (!res.repetido) ensena(res.premio, false, null); return; }
    if (!res.fin && quedan > 0) setTimeout(() => cobraAbierta(r, raid, quedan - 1), REINTENTO_MS);
  }
  function alEstado(r, s) {
    if (r.premio || !r.firma || !PP_RAID_PREMIOS.porCobrar(s) || PP_RAID_SUCESOS.cobrada(r.firma)) return;
    r.premio = true;
    apunta(s.id, r.firma, false);
    setTimeout(() => cobraAbierta(r, s.id), PP_RAID_PELEA_VISTA.enPelea(r) ? FIESTA_KO_MS : FIESTA_MS);   // con la pelea, deja ver el K.O. (tarea 488)
  }

  /* ---------- desde el camino ---------- */
  const jugada = lunes => Object.keys(SAVE.raidCuentas || {}).some(f => f.startsWith(lunes + ':') && !PP_RAID_SUCESOS.cobrada(f));
  // la raid pasada ya está resuelta (cobrada o sin nada): no se pregunta más. Con el servidor de mentira (?raid=local) no se apunta: la
  // partida guardada es la de verdad
  const resuelta = lunes => { if (!local() && SAVE.raidAnterior !== lunes) { SAVE.raidAnterior = lunes; ppGuarda(); } };
  // true si todo quedó mirado; false si algo hay que volver a mirarlo pronto (sin red, sin cuenta aún, o el servidor aún la da por abierta)
  async function mira() {
    const ant = PP_RAID_CAMINO.lunes(1), hoy = PP_RAID_CAMINO.lunes(0);
    let bien = true;
    if (ant && SAVE.raidAnterior !== ant) {
      const m = await cobro().mira(ant);
      if (m.que === 'pendiente') apunta(m.raid, m.firma, true);
      else if (m.que === 'nada') resuelta(ant);
      else bien = false;
    }
    if (hoy && jugada(hoy)) {
      const m = await cobro().mira(hoy);
      if (m.que === 'pendiente') apunta(m.raid, m.firma, false);
      else if (m.que === 'fallo') bien = false;
    }
    return bien;
  }
  // se repasa de vez en cuando (la raid de esta semana puede acabar con el juego abierto) y antes si algo falló
  function alCamino() {
    if (Date.now() < proxima) return;
    proxima = Infinity;
    const luego = bien => { proxima = Date.now() + (bien ? REPASO_MS : OTRA_VEZ_MS); };
    mira().then(luego, e => { console.warn('Pop: no se pudo mirar el premio de la raid', e); luego(false); });
  }
  const repasa = () => { if (proxima !== Infinity) proxima = 0; };   // al cerrar la raid: el camino vuelve a mirar ya
  const enCamino = () => $pp('#pp-modal').hidden && (PP_PANT.actual === 'mapa' || PP_PANT.actual === 'titulo');
  function anterior(luego) {
    if (ocupado) return true;
    const p = pend.find(x => x.anterior && !PP_RAID_SUCESOS.cobrada(x.firma));
    if (!p) return false;
    ocupado = true;
    cobra(p.raid, p.firma).then(res => {
      ocupado = false;
      if (res.ok || res.fin) resuelta(p.raid);
      // la raid se abre después solo si el jugador sigue donde tocó el botón: si ya se ha ido a otra cosa, no se le abre por sorpresa
      if (res.ok && !res.repetido) { if (enCamino()) ventana(res.premio, true, luego); else ensena(res.premio, true, null); return; }
      if (!enCamino()) return;
      if (!res.ok && !res.fin) ppFlota(tr(res.error === 'sin_red' ? 'Sin conexión: el premio de la raid pasada te espera.' : 'El premio de la raid pasada no se ha podido cobrar ahora. Te espera.'), 270, 300, '#ff8a2a');
      luego();
    }).catch(e => console.warn('Pop: el premio de la raid pasada no se pudo enseñar', e));
    return true;
  }
  return Object.freeze({ alEstado, alCamino, repasa, hay, anterior, ventana });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PREMIO;

;
// Fans of Pop · RAID, la entrada desde el camino (adaptador de pantalla, tarea 448, nodo n5, ADR 243): el botón del lateral del camino, el
// enlace `?raid=1` que abre la raid al llegar y el botón de compartir de cuando te quedas sin toques. Todo tras el flag 'raid' (abierto primero
// en la alfa, servidor/207); con el flag cerrado no sale nada y el enlace se ignora.
// · activa(): ¿está abierta la raid para este jugador? · disponible(): activa y con su nivel ganado (también para vender la superbomba en la tienda). · boton(L): pinta el botón en el lateral (lo llama ppPintaLateral, js/comun/tienda/ofertas.js); lleva
//   punto rojo mientras no hayas abierto la raid de esta semana o quede un premio de raid por cobrar; en una partida nueva se abre al ganar el nivel 13 y Lola la estrena con una bomba. · entra(): abre la raid de la semana y apunta la visita (antes, el premio sin cobrar de la raid pasada). · lunes(atras): el id de la raid de esta semana o de `atras` semanas antes.
// · enlaceArranca(): lo llama el arranque (js/principal.js). · comparte(boton): el toque de PEDIR AYUDA (comparte, copia o enseña el enlace).
// · ayuda(): el párrafo de la raid para «Cómo se juega» ('' si aún no la tienes). · consejo(k): un globo de Lola de la raid, si está libre.
// Lee de Pop: ppPrimerosLado, ppPrimerosVe, ppPrimerosToca, SAVE, ppGuarda, ppIcono, ppPintaLateral, ppPedirComparte, ppFlota, PP_PANT, $pp, play, tr.
'use strict';
const PP_RAID_CAMINO = (() => {
  const ESPERA_MS = 500, INTENTOS = 120, FLAGS_MS = 2600;   // los flags se leen al arrancar: el enlace espera como los botones de la portada (js/principal.js)
  const activa = () => NUCLEO.flag('raid', 'Pop: raid entre todos, con su botón en el camino y el enlace ?raid (tarea 448, ADR 243)', false);
  // ¿tiene este jugador la raid a mano? El flag abierto y, en una partida nueva, ya ganado su nivel (lo mismo que decide si sale el botón del camino)
  const disponible = () => activa() && ppPrimerosVe('raid');
  const hoy = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const lunes = (atras = 0) => PP_RAID_SEMANA.lunes(hoy(), atras);
  const texto = () => tr('¡Me he quedado sin toques en la raid de Fans of Pop! Ven a hacer pop conmigo.');

  // abre la raid de la semana; si no se puede, lo dice
  function abreRaid() {
    const pero = PP_RAID_PANTALLA.abre(null);
    if (pero) { ppFlota(tr(pero), 270, 300, '#ff8a2a'); return false; }
    if (SAVE.raidVista !== lunes()) { SAVE.raidVista = lunes(); ppGuarda(); }
    return true;
  }
  // el botón del camino: si quedó sin cobrar el premio de la raid pasada, primero su ventana y al cerrarla, la raid de esta semana
  const entra = () => PP_RAID_PREMIO.anterior(abreRaid) || abreRaid();
  function boton(L) {
    if (!activa()) return;
    PP_RAID_PREMIO.alCamino();   // una vez por sesión: ¿hay un premio de raid por cobrar? (js/modos/raid/adaptadores/premio.js)
    const aviso = ppPrimerosVe('raid') && (PP_RAID_ENLACE.nueva(SAVE.raidVista, lunes()) || PP_RAID_PREMIO.hay());
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-lado pp-lado-raid' + (aviso ? ' pp-aviso' : '');
    b.innerHTML = `<span class="pp-lado-raid-luz"></span>${ppIcono('sl-ceo', 70, '#ffd64a')}<b>${tr('Raid')}</b>`;
    b.style.setProperty('--fase', -(Date.now() % 18000) / 1000 + 's');   // el lateral se repinta cada segundo: las animaciones siguen donde iban (css/raid.css)
    b.onclick = () => { play('select'); entra(); };
    L.appendChild(ppPrimerosLado(b, 'raid'));   // en una partida nueva, cerrada con candado hasta ganar su nivel (PP_CFG.primeros, js/comun/pantallas/primeros-pasos-juego.js)
  }
  const enCamino = () => PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa';
  const libre = () => enCamino() && $pp('#pp-modal').hidden;
  // con ?raid=1 en la dirección: cuando la portada o el camino estén libres (sin otra ventana), se abre la raid y se quita de la barra
  async function enlaceArranca() {
    if (!PP_RAID_ENLACE.pide(location.search)) return;
    await new Promise(ok => setTimeout(ok, FLAGS_MS));
    if (!activa()) return;
    // si hay otra ventana delante se espera un poco; si el jugador se va a jugar (o tarda), el enlace se da por perdido: no se le abre luego por sorpresa
    for (let k = 0; k < INTENTOS && enCamino() && !libre(); k++) await new Promise(ok => setTimeout(ok, ESPERA_MS));
    history.replaceState(null, '', location.pathname + PP_RAID_ENLACE.limpia(location.search) + location.hash);
    if (libre() && ppPrimerosToca('raid')) entra();   // aún con candado: Lola dice a qué nivel se abre
  }
  const comparte = b => ppPedirComparte(b, PP_RAID_ENLACE.url(location.origin + location.pathname), texto());
  // el párrafo de la raid en «Cómo se juega» (ppAyuda, js/comun/pantallas/pantallas.js): solo si ya la tienes abierta
  const ayuda = () => (activa() && ppPrimerosVe('raid') ? `<p class="pp-sub">${tr('La RAID: un tablero enorme que vaciamos entre todos en una semana. Gasta tus toques (se recargan solos), abre cofres, usa tus ayudas y vence al jefe CEO. Cuantas más burbujas hagas pop, mejor premio.')}</p>` : '');
  // un consejo de Lola de la raid (js/comun/pantallas/lola.js), solo si Lola está libre: si no, se deja para otra vez (sin apuntarlo como visto) en vez de
  // ponerlo en su cola, que solo se vacía al empezar un nivel y lo soltaría allí, fuera de sitio
  const consejo = k => { if (!PP_LOLA.actual && !PP_LOLA.cola.length) ppTutorial(k); };
  return Object.freeze({ activa, disponible, lunes, boton, entra, enlaceArranca, comparte, ayuda, consejo });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CAMINO;

;
// Fans of Pop · RAID, su puerto (adaptador; ADR 285): lo que común le puede pedir a la raid (js/comun/pantallas/modos.js) y los avisos que escucha.
// · activa(): el flag 'raid' (los primeros pasos no ponen candado a lo que no existe) · disponible(): abierta y con su nivel ganado (el pase dorado
//   y la tienda, para la superbomba) · botonLateral(L): su botón en el lateral del camino (js/comun/tienda/ofertas.js) · atras(): el botón atrás
//   con la raid delante cierra la raid, como su X (js/comun/pantallas/atras.js).
// Escucha 'pp-ir-a' (irse a otra pantalla con la raid abierta la cierra) y 'pp-como-se-juega' (su párrafo de «Cómo se juega», si ya la tienes).
// Todo lo hace js/modos/raid/adaptadores/camino.js (PP_RAID_CAMINO) y js/modos/raid/adaptadores/pantalla.js (PP_RAID_PANTALLA).
'use strict';
PP_MODOS.apunta('raid', {
  activa: () => PP_RAID_CAMINO.activa(),
  disponible: () => PP_RAID_CAMINO.disponible(),
  botonLateral: L => PP_RAID_CAMINO.boton(L),
  atras: () => PP_RAID_PANTALLA.cierra(),
});
hook('pp-ir-a', p => { if (p !== 'raid') PP_RAID_PANTALLA.fuera(); });
hook('pp-como-se-juega', () => PP_RAID_CAMINO.ayuda());

;
// Fans of Pop · RAID, los botones del panel DEV (tarea 448, nodo n4; solo alfa y localhost): «Raid de prueba» rehace en el servidor la raid
// pequeña de pruebas (48x48 burbujas, depósito de 200 toques y jefe de 200; pide rol alfa) y la abre, y «Ver la raid de la semana» abre la de
// verdad, «Ver el jefe final» (tarea 487) deja la raid de prueba de ESTE navegador (?raid=local) casi vacía y con el jefe CEO fuera, y
// «Reiniciar mis objetos de la semana» pone a cero los objetos que has usado en ella (superbombas incluidas) para seguir probando. Se apuntan
// en UTILIDADES_JUEGO (js/dev/dev.js), que el panel DEV de core pinta detrás de «Este juego».
'use strict';
UTILIDADES_JUEGO.push({ titulo: 'Raid entre todos', atajos: [{ texto: 'Raid de prueba', hazlo: () => PP_RAID_PANTALLA.prueba() }], pinta(caja) {
  const estado = Object.assign(document.createElement('p'), { textContent: tr('Ábrela desde la portada o desde el camino. La de prueba se rehace cada vez (48x48 burbujas, 200 toques, jefe de 200).'), style: 'margin:4px 0;color:#9fd4e6' });
  const fila = document.createElement('div'); fila.className = 'fila';
  const boton = (txt, f) => fila.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: async () => {
    estado.textContent = tr('Abriendo…');
    const aviso = await f();
    estado.textContent = aviso || tr('Abierta: cierra este panel para verla.');
  } }));
  // «Ver el jefe final» necesita el servidor de mentira (?raid=local): si no está, recarga la página con él y hay que volver a pulsarlo
  const verJefe = () => {
    if (PP_RAID_PANTALLA.local()) return PP_RAID_PANTALLA.jefe();
    const u = new URL(location.href);
    u.searchParams.set('raid', 'local');
    location.href = u.href;
    return tr('Recargando en modo local (solo este navegador): abre otra vez el panel DEV y pulsa «Ver el jefe final».');
  };
  boton('Raid de prueba', () => PP_RAID_PANTALLA.prueba());
  boton('Ver la raid de la semana', () => PP_RAID_PANTALLA.abre(null));
  boton('Ver el jefe final', verJefe);   // tarea 487: solo en este navegador (?raid=local); la raid de todos no se toca
  boton('Reiniciar mis objetos de la semana', () => PP_RAID_PANTALLA.reinicia());   // vuelven las 5 superbombas y demás (servidor/212, tarea 460; tope de 5 desde la 470)
  caja.append(estado, fila);
} });

;
// Fans of Pop · la utilidad «Medidor por partes» del panel DEV (alfa y desarrollo): enciende el medidor (js/comun/dibujo/medidor-partes.js), enseña
// los ms de JS que se lleva cada parte del dibujo de un nivel y deja quitar partes para ver en el
// contador de fps cuál hace caer los fps en ese aparato. Lo quitado vuelve al apagar el medidor o al recargar.
'use strict';
const PP_MEDIDOR_NOMBRES = Object.freeze({ fondo: 'Fondo y flotantes', bandeja: 'Bandeja', burbujas: 'Burbujas y caritas', arcoiris: 'Burbuja arcoíris', marcador: 'Marcador y equipo', efectos: 'Partículas y ataques', cortinilla: 'Cortinilla de jefe' });
UTILIDADES_JUEGO.push({ titulo: 'Medidor por partes', pinta(caja) {
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props), M = PP_MEDIDOR;
  caja.append(el('p', { textContent: tr('Juega el nivel, el duelo o la memoria que va mal con el medidor encendido. Los ms son lo que tarda el JS de cada parte; lo que cuesta en la gráfica no sale ahí: quita partes y mira cuánto suben los fps en el contador.'), style: 'margin:4px 0;color:#9fd4e6' }));
  const fila = el('div', { className: 'fila' }), tabla = el('div', { style: 'font:12px/1.5 monospace' });
  const enciende = el('button', { onclick: () => { M.poner(!M.activo); if (!M.activo) { M.PARTES.forEach(p => M.quita(p, false)); } pinta(); } });
  fila.append(enciende); caja.append(fila, tabla);
  function linea(r) {
    const b = el('button', { textContent: r.quitada ? tr('Volver a pintar') : tr('Quitar'), onclick: () => { M.quita(r.parte, !r.quitada); pinta(); }, disabled: !M.activo });
    const d = el('div', { className: 'fila' }); d.append(el('span', { textContent: `${tr(PP_MEDIDOR_NOMBRES[r.parte])}: ${r.quitada ? tr('quitada') : r.ms.toFixed(2) + ' ms'}`, style: 'min-width:16em;display:inline-block' }), b);
    return d;
  }
  function pinta() {
    enciende.textContent = M.activo ? tr('Apagar el medidor (vuelve todo)') : tr('Encender el medidor');
    const filas = M.lee(), total = filas.reduce((s, r) => s + r.ms, 0);
    tabla.replaceChildren(...(M.activo ? [...filas.map(linea), el('div', { textContent: `${tr('Total JS:')} ${total.toFixed(2)} ms · fps: ${typeof RENDIMIENTO !== 'undefined' && RENDIMIENTO.fps ? Math.round(RENDIMIENTO.fps) : '—'}` })] : []));
  }
  pinta();
  const reloj = setInterval(() => { if (!caja.isConnected) { clearInterval(reloj); return; } pinta(); }, 1000);
} });

;
// Fans of Pop · ESCENARIOS, las reglas (dominio puro, tareas 404 y 400, ADR 247): qué escenarios juegan solas las pruebas (rendimiento,
// smoke y comparador), en qué modos, cuándo se da por acabado cada uno y en qué ronda falla la memoria. Sin reloj, azar, DOM ni partida:
// el adaptador lee la pantalla y le pasa una `vista` plana.
'use strict';
const PP_ESCENARIOS_R = (() => {
  // los equipos que se ponen en un escenario (modo Niveles, todos a 5 estrellas): el «explosivo» junta a los que más pops hacen solos
  // (Lluvia: astro, ceo y algodón; Saltito: bunny; Buen comienzo: ardilla), para medir el nivel con muchas explosiones y combos
  const EQUIPOS = Object.freeze({ explosivo: Object.freeze(['astro', 'ceo', 'algodon', 'bunny', 'ardilla']) });
  // qué se juega: tres tableros de nivel (por lado), el de lado 5 con el equipo explosivo, las dos pantallas del final (la victoria dos veces:
  // ya abierta y al abrirse), el duelo y la memoria
  const ESCENARIOS = Object.freeze([
    Object.freeze({ id: 'lado4', tipo: 'nivel', lado: 4 }),
    Object.freeze({ id: 'lado5', tipo: 'nivel', lado: 5 }),
    Object.freeze({ id: 'lado6', tipo: 'nivel', lado: 6 }),
    Object.freeze({ id: 'equipo', tipo: 'nivel', lado: 5, equipo: 'explosivo' }),
    Object.freeze({ id: 'victoria', tipo: 'victoria', lado: 5 }),
    Object.freeze({ id: 'derrota', tipo: 'derrota', lado: 5 }),
    Object.freeze({ id: 'duelo', tipo: 'duelo', lado: 0 }),
    Object.freeze({ id: 'memoria', tipo: 'memoria', lado: 0 }),
    Object.freeze({ id: 'entrada', tipo: 'entrada', lado: 5 }),   // como la victoria, pero se mide justo cuando se abre su ventana (tarea 458); la última, para no cambiar lo que juegan las demás en el comparador
  ]);
  // 'sigue': nunca acaba (la prueba de rendimiento mide sin parar); 'final': se juega hasta la pantalla de fin (smoke y comparador)
  const MODOS = Object.freeze({ sigue: 'sigue', final: 'final' });
  // la memoria que se juega: mundo y dificultad fijos y la ronda en que falla a propósito en modo 'final' (en 'sigue' no falla)
  const MEMORIA = Object.freeze({ mundo: 0, dif: 'facil', fallaEn: 3 });
  const fallaEn = modo => (modo === MODOS.final ? MEMORIA.fallaEn : null);
  // cuándo ha llegado un escenario a su fin, según lo que se ve (`vista`): { panelVictoria, modalAbierto, dueloFin (null | 'gana' | 'pierde'),
  // memoriaFase }. Solo en modo 'final'; en 'sigue' nunca (el que mueve la prueba reentra o reinicia).
  // · nivel y victoria: el panel de victoria. Un nivel que se gana lo abre; el bot lo juega resolviendo.
  // · derrota: la ventana de derrota abierta.
  // · duelo: ppDueloFin deja `fin` y abre la ventana del resultado: las dos cosas.
  // · memoria: con `limpio` no sale la ventana de seguir sino la del resultado (ppMemResultado): fase 'fin' y ventana abierta.
  const FINES = Object.freeze({
    nivel: v => v.panelVictoria,
    victoria: v => v.panelVictoria,
    entrada: v => v.panelVictoria,
    derrota: v => v.modalAbierto,
    duelo: v => v.dueloFin != null && v.modalAbierto,
    memoria: v => v.memoriaFase === 'fin' && v.modalAbierto,
  });
  const acabado = (tipo, modo, vista) => modo === MODOS.final && !!FINES[tipo] && !!FINES[tipo](vista);
  // ms entre toques del bot en cada tipo: el nivel y el duelo, tranquilos; victoria y derrota, deprisa para llegar al final; la memoria
  // toca algo más rápido que lo que dura una luz (0,34 a 0,62 s, PP_CFG.memoria) para que el reloj de la melodía no se pare esperando
  // la entrada toca cada 40 ms para ver la ventana de victoria casi en cuanto sale (su parón está en los primeros fotogramas)
  const RITMO = Object.freeze({ nivel: 400, victoria: 120, entrada: 40, derrota: 100, duelo: 400, memoria: 300 });
  const ritmo = tipo => RITMO[tipo] || RITMO.nivel;
  const de = id => ESCENARIOS.find(e => e.id === id) || null;
  return Object.freeze({ ESCENARIOS, EQUIPOS, MODOS, MEMORIA, fallaEn, RITMO, ritmo, acabado, de });
})();
if (typeof module !== 'undefined') module.exports = PP_ESCENARIOS_R;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, las reglas (dominio puro, tarea 404): qué escenarios juega sola la prueba, qué variantes mide
// en cada uno (todo, con ahorro y quitando una parte del dibujo cada vez), el plan de pasos, el resumen de fps de un paso y cómo se leen
// dos tandas: qué parte cuesta más en cada escenario y qué ha empeorado de una tanda a otra. Un escenario ruidoso (el duelo) repite
// sus variantes y se queda con la mediana; los fotogramas de más de 1 s son pausas (pantalla apagada, cambio de app) y se cuentan aparte. Sin reloj, azar, DOM ni partida:
// lo mueve js/dev/banco-juego.js y lo usa también el guion de Chrome (herramientas/pruebas/pop/banco.mjs).
'use strict';
const PP_BANCO_REGLAS = (() => {
  const ER = typeof module !== 'undefined' ? require('./escenarios-reglas.js') : PP_ESCENARIOS_R;   // los escenarios, compartidos con las demás pruebas
  // las partes del medidor (js/comun/dibujo/medidor-partes.js) que tiene sentido quitar en cada tipo de escenario. La victoria ya no mide «sin desenfoque»:
  // su panel no lleva backdrop-filter desde la tarea 450 (css/victoria.css)
  const PARTES = Object.freeze({
    nivel: Object.freeze(['fondo', 'bandeja', 'burbujas', 'marcador', 'efectos']),
    victoria: Object.freeze(['fondo', 'efectos']),
    entrada: Object.freeze(['rayos', 'sombras', 'texto', 'confeti', 'marco', 'animaciones', 'sombra-estrellas', 'sombra-brillos', 'mueve-titulo', 'mueve-estrellas', 'mueve-brillos', 'mueve-panel', 'mueve-tarjeta']),   // adornos del HTML de la victoria, no del lienzo (js/dev/banco-adornos.js)
    derrota: Object.freeze(['fondo']),
    duelo: Object.freeze(['fondo', 'marcador', 'efectos']),
    memoria: Object.freeze(['fondo', 'marcador', 'efectos']),
  });
  // qué se mide de cada escenario de PP_ESCENARIOS_R (js/dev/escenarios-reglas.js): `toca`: el bot va tocando mientras se mide; `mide`: ms de medida si no son los de TIEMPOS; `tope`: tras `mide`, el bot para y se sigue midiendo hasta que la escena se queda quieta, como mucho hasta `tope` ms; `calienta`: ms de asentar si no son los de TIEMPOS; `repite`: cuántas vueltas se mide cada variante (por defecto 1), alternando variantes en cada vuelta
  const MEDIDA = Object.freeze({
    lado4: Object.freeze({ toca: true }),
    lado5: Object.freeze({ toca: true }),
    lado6: Object.freeze({ toca: true }),
    equipo: Object.freeze({ toca: true, mide: 8000, tope: 20000 }),   // los ataques de los compañeros llegan tarde y duran: se sigue midiendo hasta que acaban
    victoria: Object.freeze({ toca: false }),
    entrada: Object.freeze({ toca: false, calienta: 0 }),   // sin asentar: lo que se busca es el parón al abrirse la ventana (tarea 458)
    derrota: Object.freeze({ toca: false }),
    duelo: Object.freeze({ toca: true, mide: 8000, repite: 3 }),   // por turnos: en 3 s unas variantes caían en el turno del rival y otras no (tarea 453)
    memoria: Object.freeze({ toca: true, mide: 8000 }),   // se mide jugando (ADR 247): en 3 s no pasaba de la 2.ª ronda; en 8 s llega a la 3.ª
  });
  const ESCENARIOS = Object.freeze(ER.ESCENARIOS.map(e => Object.freeze(Object.assign({}, e, MEDIDA[e.id]))));
  const EQUIPOS = ER.EQUIPOS;
  const TIEMPOS = Object.freeze({ calienta: 800, mide: 3000 });   // ms de cada paso: se deja asentar y luego se mide
  const UMBRAL = Object.freeze({ fps: 50, p1: 30, peor: 0.1 });   // «va bien» desde 50 fps de media y 30 en el 1 % peor; «empeora» si baja más de un 10 %
  const PAUSA_MS = 1000;   // un fotograma más largo no es un tirón: el navegador ha dejado de pintar (pantalla apagada, otra app)

  // las variantes de un escenario: todo pintado, con ahorro, y sin cada una de sus partes (la corta, solo todo y ahorro)
  function variantes(esc, corta = false) {
    const base = [{ id: 'todo', quita: [], ahorro: false }, { id: 'ahorro', quita: [], ahorro: true }];
    return corta ? base : base.concat(PARTES[esc.tipo].map(p => ({ id: 'sin-' + p, quita: [p], ahorro: false })));
  }
  const paso = (esc, v, vuelta) => ({ escenario: esc.id, tipo: esc.tipo, lado: esc.lado, toca: esc.toca, equipo: esc.equipo || null, variante: v.id, quita: v.quita, ahorro: v.ahorro, calienta: esc.calienta == null ? TIEMPOS.calienta : esc.calienta, mide: esc.mide || TIEMPOS.mide, tope: esc.tope || null, vuelta });
  // el plan: un paso por escenario, vuelta y variante, en orden; las vueltas alternan las variantes (todo, ahorro…, todo, ahorro…) para que
  // lo que cambie con el rato (el móvil que se calienta) les toque a todas por igual
  function plan({ corta = false, solo = null } = {}) {
    const pasos = [];
    for (const esc of ESCENARIOS) {
      if (solo && !solo.includes(esc.id)) continue;
      for (let vuelta = 1; vuelta <= (esc.repite || 1); vuelta++) for (const v of variantes(esc, corta)) pasos.push(paso(esc, v, vuelta));
    }
    return pasos;
  }
  const duracion = pasos => pasos.reduce((s, p) => s + p.calienta + p.mide, 0);
  const r1 = x => Math.round(x * 10) / 10;
  // el resumen de un paso, de los ms de cada fotograma medido: fps medio, fps del 1 % peor, el peor fotograma y cuántas pausas (fotogramas de
  // más de PAUSA_MS, que no cuentan en lo demás). Sin fotogramas que contar, null
  function resumen(ms) {
    const validos = ms.filter(x => x > 0 && isFinite(x)), cuentan = validos.filter(x => x <= PAUSA_MS);
    if (!cuentan.length) return null;
    const orden = [...cuentan].sort((a, b) => a - b), suma = cuentan.reduce((s, x) => s + x, 0);
    const p99 = orden[Math.min(orden.length - 1, Math.floor(orden.length * 0.99))];
    return { fps: r1(cuentan.length * 1000 / suma), p1: r1(1000 / p99), peor: r1(1000 / orden[orden.length - 1]), fotogramas: cuentan.length, pausas: validos.length - cuentan.length };
  }
  const vale = m => !!(m && m.fps);
  // una variante medida en varias vueltas: la vuelta de fps mediano (con número par, la más baja de las dos del medio) y el fps de cada vuelta
  function mediana(buenas) {
    const orden = [...buenas].sort((a, b) => a.fps - b.fps);
    return Object.assign({}, orden[Math.floor((orden.length - 1) / 2)], { vueltas: buenas.map(m => m.fps) });
  }
  // lo que queda de una variante: su medida, la mediana de sus vueltas o, si ninguna se pudo medir, el primer fallo con su motivo
  function junta(medidas) {
    const buenas = medidas.filter(vale);
    if (!buenas.length) return { fallo: (medidas.find(m => m && m.fallo) || { fallo: 'sin-medida' }).fallo };
    return medidas.length > 1 ? mediana(buenas) : buenas[0];
  }
  // la tanda: una fila por escenario y variante, en el orden del plan, con su resumen (las que no se pudieron medir llevan `fallo`)
  function tanda(pasos, medidas) {
    const grupos = new Map();
    pasos.forEach((p, i) => {
      const k = p.escenario + '|' + p.variante;
      if (!grupos.has(k)) grupos.set(k, { escenario: p.escenario, variante: p.variante, medidas: [] });
      grupos.get(k).medidas.push(medidas[i]);
    });
    return { v: 1, pasos: [...grupos.values()].map(g => Object.assign({ escenario: g.escenario, variante: g.variante }, junta(g.medidas))) };
  }
  const medidos = t => t.pasos.filter(p => !p.fallo);
  const de = (t, escenario, variante) => medidos(t).find(p => p.escenario === escenario && p.variante === variante) || null;
  const vaBien = p => p.fps >= UMBRAL.fps && p.p1 >= UMBRAL.p1;
  // cómo se lee una tanda: por escenario, cómo va con todo pintado y cuántos fps se ganan con cada variante, de más a menos
  function lectura(t) {
    const ids = [...new Set(t.pasos.map(p => p.escenario))];
    return ids.map(id => {
      const todo = de(t, id, 'todo');
      const ganan = !todo ? [] : medidos(t).filter(p => p.escenario === id && p.variante !== 'todo')
        .map(p => ({ variante: p.variante, fps: p.fps, gana: r1(p.fps - todo.fps) })).sort((a, b) => b.gana - a.gana);
      return { escenario: id, todo, bien: !!todo && vaBien(todo), ganan };
    });
  }
  // qué ha empeorado de la tanda `antes` a `ahora`: los pasos medidos en las dos cuyo fps medio baja más que el umbral
  function empeora(antes, ahora, umbral = UMBRAL.peor) {
    const peores = [];
    for (const p of medidos(ahora)) {
      const a = de(antes, p.escenario, p.variante);
      if (a && p.fps < a.fps * (1 - umbral)) peores.push({ escenario: p.escenario, variante: p.variante, antes: a.fps, ahora: p.fps, baja: r1((1 - p.fps / a.fps) * 100) });
    }
    return peores.sort((x, y) => y.baja - x.baja);
  }
  return Object.freeze({ PARTES, EQUIPOS, ESCENARIOS, TIEMPOS, UMBRAL, PAUSA_MS, variantes, plan, duracion, resumen, tanda, lectura, empeora });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_REGLAS;

;
// Fans of Pop · ESCENARIOS, el jugador automático (dominio puro, tareas 404 y 400, ADR 247): dado el estado de un tablero o de la memoria,
// qué burbuja toca el bot. Sin azar, reloj ni DOM. Lo mueven las pruebas (js/dev/banco-juego.js y las demás).
'use strict';
const PP_ESCENARIOS_BOT = (() => {
  const levantadas = (e, fila) => {
    const r = [];
    for (let i = 0; i < e.up.length; i++) if (e.mask[i] && e.up[i] && (fila === null || Math.floor(i / e.n) === fila)) r.push(i);
    return r;
  };
  // e = { n, mask, up, sol (los toques que lo resuelven), turnos (duelo o nivel por turnos: una sola fila), fila (la del turno, o null), pierde }
  // · normal: el primer toque de la solución, en su orden; `pierde`: uno de fuera, para gastar los toques sin resolver (si no hay, cualquiera).
  // · por turnos: la primera levantada de la fila del turno (o de la primera fila con alguna).
  // Devuelve el índice o -1 si no hay nada que tocar.
  function eligeToque(e) {
    const hay = levantadas(e, e.turnos ? e.fila : null);
    if (!hay.length) return -1;
    if (e.turnos) return hay[0];
    const sol = new Set(e.sol || []);
    if (e.pierde) return hay.find(i => !sol.has(i)) ?? hay[0];
    // el orden de la solución importa (cada toque cambia el tablero; con cohetes hay que tocar una hundida para levantar su fila): la
    // primera de `sol`, en su orden, aunque ya no esté levantada, y no la levantada de menor índice
    const primera = (e.sol || []).find(i => e.mask[i]);
    return primera ?? hay[0];
  }
  // ¿se puede seguir tocando un nivel normal sin resolverlo? Si solo queda el último toque, hay que volver a entrar
  const sinUltimo = sol => (sol ? sol.length : 0) > 1;
  // la memoria (js/modos/memoria/memoria.js, ppMemToque): e = { fase, sec (la melodía), paso (cuántas lleva), mask, fallaEn }. Repite la melodía; si `fallaEn`
  // es la ronda en que falla a propósito (null: nunca), cuando la melodía ya tiene esa longitud toca otra burbuja válida (la primera
  // que no es la que toca). Fuera de la fase 'toca' no hay nada que tocar. -1 si no hay burbuja que tocar
  function toqueMemoria(e) {
    if (e.fase !== 'toca') return -1;
    const bien = e.sec[e.paso];
    if (!e.fallaEn || e.sec.length < e.fallaEn) return bien;
    const i = e.mask.findIndex((v, k) => v && k !== bien);
    return i;
  }
  return Object.freeze({ eligeToque, sinUltimo, toqueMemoria });
})();
if (typeof module !== 'undefined') module.exports = PP_ESCENARIOS_BOT;

;
// Fans of Pop · ESCENARIOS, el adaptador (tareas 404 y 400, ADR 247): entrar en un escenario de js/dev/escenarios-reglas.js, dar un toque del
// bot (js/dev/escenarios-bot.js) y decir si ya acabó, leyendo la pantalla. Lo usan la prueba de rendimiento, el smoke y el comparador.
// No crea temporizadores: el ritmo lo pone quien lo mueve (`juega` recibe la `espera` de quien lo llama). Un fallo sube a quien llama.
'use strict';
const PP_ESCENARIOS = (() => {
  const R = PP_ESCENARIOS_R, B = PP_ESCENARIOS_BOT;
  const NIVEL_DE_LADO = Object.freeze({ 4: 5, 5: 10, 6: 30 });   // el nivel global que se juega para cada lado de tablero (ninguno es de duelo: el nivel 5 es el primero de 4 por 4 normal)
  let coleAntes = null, dentro = false;   // `dentro`: hay un escenario en curso (entra → sal)
  const tablero = () => PP_P && PP_P.T;
  const nivelDe = e => NIVEL_DE_LADO[e.lado];

  // el equipo de un escenario (PP_ESCENARIOS_R.EQUIPOS): todos al máximo y ese equipo en Niveles; `sal` devuelve la colección de antes
  function ponEquipo(nombre) {
    if (!nombre) return;
    coleAntes = ppCole();
    const e = PP_COLE.todosAlMaximo(coleAntes);
    e.eq.N = [...R.EQUIPOS[nombre]];
    ppColeGuarda(e);
  }
  function quitaEquipo() { if (coleAntes) { ppColeGuarda(coleAntes); coleAntes = null; } }

  function entraNivel(e) {
    const g = nivelDe(e);
    if (!PP_P) ppNuevaRuta();
    PP_P.nivel = g; ppEntra(g);
    if (PP_PANT.actual !== 'sala' || !tablero()) throw new Error('sin-nivel');
  }
  // entra en el escenario `id` y lo deja listo para tocar; lanza Error con el motivo si no puede
  function entra(id) {
    const e = R.de(id);
    if (!e) throw new Error('sin-escenario-' + id);
    dentro = true; PP_AUTOMATICO.pon(true);   // mientras juega, el juego no saca compañeros escondidos (js/comun/partida/entorno.js)
    empieza(e);
    // si nada más entrar ya se ve el final (un panel o una ventana del escenario anterior), jugarlo daría un verde falso
    if (acabado(id, R.MODOS.final)) throw new Error('sigue-el-final-anterior');
  }
  function empieza(e) {
    if (e.tipo === 'duelo') { PP_P = null; ppNuevoDuelo(); return; }
    if (e.tipo === 'memoria') { PP_P = null; ppNuevaMemoria(R.MEMORIA.mundo, R.MEMORIA.dif, { limpio: true }); return; }
    ponEquipo(e.equipo);
    entraNivel(e);
  }

  const estado = (T, extra) => Object.assign({ n: T.n, mask: T.mask, up: T.up, sol: [...T.sol], turnos: false, fila: null, pierde: false }, extra);
  // un toque del bot en un nivel; `resuelve`: juega hasta ganar; si no, con el último toque a mano vuelve a entrar para no ganarlo.
  // Devuelve true si dio un toque de verdad (volver a entrar no cuenta)
  function tocaNivel(e, resuelve, extra) {
    const T = tablero();
    if (!T || T.hecho || PP_PANT.actual !== 'sala') { if (!resuelve) { ppCierra(); ppEntra(nivelDe(e)); } return false; }
    if (!resuelve && !B.sinUltimo([...T.sol])) { ppCierra(); ppEntra(nivelDe(e)); return false; }
    if (extra && extra.pierde && T.parado) return false;
    const i = B.eligeToque(estado(T, extra));
    if (i < 0) return false;
    ppToque(i);
    return true;
  }
  // el duelo es por turnos: un toque en su fila y, al siguiente latido, ¡LISTO!
  function tocaDuelo(modo) {
    const D = PP_DUELO;
    if (!D || D.fin) { if (modo === R.MODOS.sigue) { PP_P = null; ppNuevoDuelo(); } return false; }
    if (D.turno !== 'yo') return false;
    if (D.esta.length) { ppDueloListo(); return true; }
    const i = B.eligeToque({ n: D.T.n, mask: D.T.mask, up: D.T.up, sol: [], turnos: true, fila: D.fila, pierde: false });
    if (i < 0) return false;
    ppDueloToque(i);
    return true;
  }
  function tocaMemoria(modo) {
    const M = PP_MEM;
    if (!M) return false;
    if (M.fase === 'fin' && modo === R.MODOS.sigue) { PP_P = null; ppNuevaMemoria(R.MEMORIA.mundo, R.MEMORIA.dif, { limpio: true }); return false; }
    const i = B.toqueMemoria({ fase: M.fase, sec: M.sec, paso: M.paso, mask: M.T.mask, fallaEn: R.fallaEn(modo) });
    if (i < 0) return false;
    ppMemToque(i);
    return true;
  }
  // un toque del bot (o pulsar la cortinilla si está activa); true si tocó de verdad una burbuja (o el ¡LISTO! del duelo)
  function toca(id, modo) {
    const e = R.de(id);
    if (!e) throw new Error('sin-escenario-' + id);
    if (ppCortActiva()) { ppCortPulsa(); return false; }
    if (e.tipo === 'nivel') return tocaNivel(e, modo === R.MODOS.final);
    if (e.tipo === 'victoria' || e.tipo === 'entrada') return tocaNivel(e, true);
    if (e.tipo === 'derrota') return tocaNivel(e, true, { pierde: true });
    if (e.tipo === 'duelo') return tocaDuelo(modo);
    return tocaMemoria(modo);
  }
  // lo que se ve, plano, para PP_ESCENARIOS_R.acabado
  const vista = () => ({
    panelVictoria: !!document.querySelector('.pp-vic-panel'),
    modalAbierto: !$pp('#pp-modal').hidden,
    dueloFin: (PP_DUELO && PP_DUELO.fin) || null,
    memoriaFase: (PP_MEM && PP_MEM.fase) || null,
  });
  const acabado = (id, modo) => R.acabado(R.de(id).tipo, modo, vista());
  const ritmo = id => R.ritmo(R.de(id).tipo);
  // toca a su ritmo hasta que acaba o se pasan `tope` ms; `espera(ms)` (promesa) la pone quien llama. Da los ms y los `toques` de verdad
  async function juega(id, modo, { espera, tope }) {
    let ms = 0, toques = 0;
    while (!acabado(id, modo) && ms < tope) {
      if (toca(id, modo)) toques++;
      const t = ritmo(id);
      await espera(t); ms += t;
    }
    return { acabado: acabado(id, modo), ms, toques };
  }
  // todo como si nada: el equipo de antes, sin ventana ni panel de fin (se vacía la tarjeta: cerrada, el panel seguía en el DOM) y en la portada
  function sal() { dentro = false; PP_AUTOMATICO.pon(false); quitaEquipo(); ppCierra(); $pp('#pp-tarjeta').innerHTML = ''; ppIrA('titulo'); }
  return Object.freeze({ NIVEL_DE_LADO, entra, toca, vista, acabado, ritmo, juega, sal, enCurso: () => dentro });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, los fotogramas lentos (dominio puro, tarea 456 del tablero, ADR 246): de lo que apuntó js/dev/banco-traza.js
// en cada fotograma de un paso, elige los tirones (de LENTO_MS a PAUSA_MS) más largos y los deja cortos para el servidor: cuánto duró, cuándo,
// qué parte del dibujo tardó más, qué scripts y cuánto render dice el navegador (Long Animation Frames), si se liberó memoria de golpe, qué
// efectos había y cuáles salieron justo entonces, y una pista de la causa. Sin reloj, azar, DOM ni partida.
'use strict';
const PP_BANCO_LENTOS = (() => {
  const LENTO_MS = 100;        // desde aquí un fotograma es un tirón (a 60 fps son 6 fotogramas perdidos de golpe)
  const PAUSA_MS = 1000;       // lo mismo que PP_BANCO_REGLAS.PAUSA_MS: más largo no es un tirón, es que el navegador dejó de pintar
  const MAX = 2;               // tirones apuntados por paso (los más largos): con 55 pasos, la tanda sigue cabiendo en el servidor
  const MEMORIA_MB = 1;        // una bajada de la memoria de JS de al menos esto en el tirón: indicio de que el recolector (GC) liberó de golpe
  const MITAD = 0.5;           // una causa explica el tirón si se lleva al menos esta parte de su duración
  const r1 = x => Math.round(x * 10) / 10;
  const suma = lista => lista.reduce((s, x) => s + x, 0);

  // ¿es un tirón? (los de más de PAUSA_MS son pausas y van aparte en el resumen)
  const esTiron = ms => ms >= LENTO_MS && ms <= PAUSA_MS;
  // lo que hay de más en `ahora` frente a `antes`: los efectos que salieron en ese fotograma (solo los que suben)
  function nuevas(antes, ahora) {
    const r = {};
    for (const k of Object.keys(ahora || {})) { const d = ahora[k] - ((antes && antes[k]) || 0); if (d > 0) r[k] = d; }
    return r;
  }
  const sinCeros = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v > 0));
  // las partes del dibujo de más a menos ms, solo las que llegan a 1 ms y como mucho 3
  const partes = p => Object.entries(p || {}).filter(([, ms]) => ms >= 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([parte, ms]) => ({ parte, ms: r1(ms) }));
  // de dónde viene un script del navegador: archivo (sin carpetas ni ?v=) y función, y qué lo lanzó (un fotograma, un temporizador, un toque…)
  const nombreArchivo = url => String(url || '').split('?')[0].split('/').pop() || '?';
  const script = s => ({ de: nombreArchivo(s.archivo) + (s.funcion ? ':' + s.funcion : ''), por: String(s.lanza || '').slice(0, 40), ms: r1(s.ms) });
  // lo que dice el navegador de los fotogramas largos que caen dentro del tirón: ms de scripts, de render (estilos, maquetación y pintado) y los 3 scripts más largos
  function navegador(largos) {
    if (!largos || !largos.length) return null;
    const scripts = largos.flatMap(l => l.scripts || []).sort((a, b) => b.ms - a.ms);
    return { js: r1(suma(scripts.map(s => s.ms))), render: r1(suma(largos.map(l => l.render || 0))), scripts: scripts.slice(0, 3).map(script) };
  }
  // la pista: qué se lleva al menos la mitad del tirón; si nada, «memoria» con indicio de GC y, si no, «fuera» (fuera del JS que se ve: GPU, el sistema)
  function pista(ms, dibujo, nav, liberaMb) {
    const tope = ms * MITAD;
    if (dibujo.length && dibujo[0].ms >= tope) return 'dibujo:' + dibujo[0].parte;
    if (nav && nav.js >= tope) return 'script';
    if (nav && nav.render >= tope) return 'render';
    if (liberaMb >= MEMORIA_MB) return 'memoria';
    return nav ? 'fuera' : 'sin-datos';
  }
  // un tirón apuntado, corto: { ms, en (ms desde que empezó a medir), pista, dibujo, nav, libera (MB), fx, nuevas }
  function anota(f) {
    const dibujo = partes(f.partes), nav = navegador(f.largos);
    const libera = typeof f.memoriaAntes === 'number' && typeof f.memoriaDespues === 'number' ? r1(Math.max(0, f.memoriaAntes - f.memoriaDespues)) : null;
    return { ms: r1(f.ms), en: Math.round(f.en), pista: pista(f.ms, dibujo, nav, libera || 0), dibujo, nav, libera, fx: sinCeros(f.fx), nuevas: nuevas(f.fxAntes, f.fx) };
  }
  // de todos los fotogramas apuntados de un paso: cuántos tirones hubo y los MAX más largos, anotados y en el orden en que pasaron
  function elige(fotogramas, max = MAX) {
    const tirones = (fotogramas || []).filter(f => f && esTiron(f.ms));
    const largos = [...tirones].sort((a, b) => b.ms - a.ms).slice(0, max).sort((a, b) => a.en - b.en);
    return { tirones: tirones.length, lentos: largos.map(anota) };
  }
  return Object.freeze({ LENTO_MS, PAUSA_MS, MAX, MEMORIA_MB, esTiron, nuevas, anota, elige });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_LENTOS;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, qué pasaba en cada fotograma lento (adaptador, tarea 456 del tablero, ADR 246): mientras js/dev/banco-juego.js
// mide un paso, apunta de cada fotograma de LENTO_MS o más (un tirón) los ms de cada parte del dibujo (el medidor por partes,
// js/comun/dibujo/medidor-partes.js), los efectos que había y los que salieron (PP_FX y PP_ATAQUE_FX), la memoria de JS (performance.memory, solo Chrome) y
// lo que cuenta el navegador de sus fotogramas largos (PerformanceObserver de 'long-animation-frame': scripts, quién los lanzó y render; Chrome
// 123 o más; si no lo hay, el tirón va sin esa parte). Al acabar el paso, js/dev/banco-lentos.js elige y deja cortos los tirones más largos.
// Solo lee: no cambia nada del juego. El medidor se enciende mientras mide y se deja como estaba.
'use strict';
const PP_BANCO_TRAZA = (() => {
  const L = PP_BANCO_LENTOS;
  let fotos = [], largos = [], obs = null, inicio = 0, medidorAntes = false, midiendo = false;
  let partesAntes = {}, fxAntes = {}, memoriaAntes = null;

  const conLargos = () => typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame');
  const memoria = () => (performance.memory && performance.memory.usedJSHeapSize ? performance.memory.usedJSHeapSize / 1048576 : null);
  // cuántos efectos hay ahora mismo en pantalla, por clase
  function fx() {
    const a = PP_ATAQUE_FX.estado;
    return { vuelos: PP_FX.vuelos.length, chispas: PP_FX.parts.length, ondas: PP_FX.ondas.length, textos: PP_FX.textos.length, saltos: PP_FX.saltos.length,
      combos: PP_FX.comboCola.length + (PP_FX.combo ? 1 : 0), cositas: a.parts.length, puntos: a.puntos.length, golpes: a.golpes.length, brillos: a.brillos.length };
  }
  // los ms de cada parte del dibujo desde la lectura anterior
  const partes = () => Object.fromEntries(PP_MEDIDOR.lee().map(p => [p.parte, p.ms]));
  // el orden de las llamadas de un fotograma (el juego antes o después que la prueba) no se sabe: de cada parte, lo más que tardó en los dos de alrededor del tirón
  const mayor = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] || 0, b[k] || 0)]));
  // un fotograma largo del navegador, con lo que usa js/dev/banco-lentos.js
  function largo(e) {
    const fin = e.startTime + e.duration;
    // render: desde que empiezan estilos y maquetación hasta el final (pintado incluido); lo de renderStart a styleAndLayoutStart son las
    // llamadas de requestAnimationFrame, que ya salen en los scripts
    return { desde: e.startTime, hasta: fin, render: e.styleAndLayoutStart ? fin - e.styleAndLayoutStart : 0,
      scripts: (e.scripts || []).map(s => ({ archivo: s.sourceURL, funcion: s.sourceFunctionName, lanza: s.invoker, ms: s.duration })) };
  }

  // al empezar a medir un paso
  function empieza() {
    para();
    fotos = []; largos = []; inicio = performance.now(); midiendo = true;
    medidorAntes = PP_MEDIDOR.activo; PP_MEDIDOR.poner(true);
    partesAntes = {}; fxAntes = fx(); memoriaAntes = memoria();
    if (!conLargos()) return;
    obs = new PerformanceObserver(lista => { largos.push(...lista.getEntries().map(largo)); });
    obs.observe({ type: 'long-animation-frame', buffered: false });
  }
  // en cada fotograma medido, con su principio y su final (marcas de requestAnimationFrame)
  function fotograma(antes, ahora) {
    if (!midiendo) return;
    const p = partes(), f = fx(), m = memoria(), ms = ahora - antes;
    if (L.esTiron(ms)) fotos.push({ ms, en: antes - inicio, desde: antes, hasta: ahora, partes: mayor(partesAntes, p), fx: f, fxAntes, memoriaAntes, memoriaDespues: m });
    partesAntes = p; fxAntes = f; memoriaAntes = m;
  }
  // al acabar el paso: { tirones, lentos } (js/dev/banco-lentos.js), con los fotogramas largos del navegador que caen dentro de cada tirón
  function termina() {
    if (obs) largos.push(...obs.takeRecords().map(largo));
    const conSusLargos = fotos.map(f => Object.assign({}, f, { largos: largos.filter(l => l.desde < f.hasta && l.hasta > f.desde) }));
    para();
    return L.elige(conSusLargos);
  }
  // deja de apuntar y devuelve el medidor a como estaba (también si el paso falla a medias)
  function para() {
    if (obs) { obs.disconnect(); obs = null; }
    if (midiendo) { PP_MEDIDOR.poner(medidorAntes); midiendo = false; }
  }
  return Object.freeze({ empieza, fotograma, termina, para });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, los adornos de la ventana de victoria que se pueden quitar (tarea 458 del tablero): como el medidor
// por partes (js/comun/dibujo/medidor-partes.js) quita partes del lienzo, esto quita partes del HTML de la victoria con una hoja de estilo propia, para
// medir en el móvil cuál congela la pantalla al abrirse. Solo lo usa js/dev/banco-juego.js mientras mide; al acabar cada paso se quita todo.
// `css` (qué reglas lleva una lista de adornos quitados) no toca el DOM; `quita` y `limpia`, sí.
'use strict';
const PP_BANCO_ADORNOS = (() => {
  const G = '.pp-tarjeta.pp-gana';
  // cada adorno y la regla que lo quita: rayos que giran, sombras difuminadas (filter), sombras de texto, confeti, marco del mundo y animaciones
  const REGLAS = Object.freeze({
    rayos: '.pp-vic-rayos { display: none !important; }',
    sombras: `${G} *, .pp-vic-fiesta * { filter: none !important; }`,
    texto: `${G} *, .pp-fiesta-toques * { text-shadow: none !important; }`,
    confeti: '.pp-vic-fiesta { display: none !important; }',
    marco: '.pp-vic-marco-img, .pp-vic-adorno { display: none !important; }',
    animaciones: `${G}, ${G} *, .pp-vic-fiesta *, .pp-fiesta-toques * { animation: none !important; }`,
    // las mismas sombras y animaciones, pieza a pieza (tarea 458, 1-12-2026): en el móvil pesan «sombras» y «animaciones», y en la nube
    // no se reproduce (allí el lienzo es por CPU y pesa el confeti); así se ve en el móvil qué pieza es
    'sombra-estrellas': '.pp-vic .pp-est, .pp-vic .pp-est img { filter: none !important; }',
    'sombra-brillos': '.pp-vic-brillos i, .pp-vic-slime i { filter: none !important; }',
    'mueve-titulo': `${G} .pp-vic h2, ${G} .pp-vic h2::after { animation: none !important; }`,
    'mueve-estrellas': '.pp-vic .pp-est, .pp-vic .pp-est img { animation: none !important; }',
    'mueve-brillos': '.pp-vic-brillos i { animation: none !important; }',
    'mueve-panel': `${G} .pp-vic-panel, ${G} .pp-vic-panel *, ${G} .pp-vic-datos, ${G} .pp-vic-datos * { animation: none !important; }`,
    'mueve-tarjeta': `${G} { animation: none !important; }`,
  });
  const PARTES = Object.freeze(Object.keys(REGLAS));
  const quitados = new Set();
  let hoja = null;
  // las reglas de una lista de adornos quitados, en el orden de PARTES (los que no existen no cuentan)
  const css = lista => PARTES.filter(p => lista.includes(p)).map(p => REGLAS[p]).join('\n');
  function pinta() {
    if (!hoja) { hoja = document.createElement('style'); hoja.id = 'pp-banco-adornos'; document.head.append(hoja); }
    hoja.textContent = css([...quitados]);
  }
  // quita (o vuelve a poner) un adorno; false si no es un adorno de aquí
  function quita(parte, si) {
    if (!PARTES.includes(parte)) return false;
    if (si) quitados.add(parte); else quitados.delete(parte);
    pinta();
    return true;
  }
  function limpia() { quitados.clear(); if (hoja) hoja.textContent = ''; }
  return Object.freeze({ PARTES, css, quita, limpia });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_ADORNOS;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, el juego solo (tarea 404; aplicación y adaptador): con ?banco=1&nube=0 Pop recorre el plan de
// js/dev/banco-reglas.js: para cada paso entra en su escenario (js/dev/escenarios-reglas.js) (un nivel de cada lado, la victoria, la derrota, el duelo o la memoria), aplica
// la variante (quita partes del dibujo o enciende el ahorro), espera a que se asiente y mide los ms de cada
// fotograma. Un bot va tocando mientras se mide: entrar y tocar lo hace PP_ESCENARIOS (js/dev/escenarios-juego.js, ADR 247). Al acabar guarda la tanda con los datos del aparato y vuelve a la
// dirección normal de Pop, donde js/dev/banco-vista.js la enseña. La partida es de usar y tirar (js/dev/banco-url.js): la real no se toca.
// Lo único de fuera que se cambia es «Ahorro de batería» (AHORRO, de core): se devuelve a como estaba al acabar o al cerrar la página.
// El envío al servidor lo hace js/dev/banco-envio.js con hook('pop-banco') (lo dispara PP_BANCO_VISTA.alVolver, js/dev/banco-vista.js).
'use strict';
const PP_BANCO = (() => {
  const P = PP_BANCO_URL.parametros(location.search), K = PP_BANCO_URL.CLAVES;
  const ESPERA_MAX = 20000;   // lo más que se espera a que salga el panel de victoria o la ventana de derrota
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let bot = null, ahorroInicial = false, rotulo = null;

  // el rótulo pequeño de arriba: no tapa el juego y no recibe toques
  function pintaRotulo(n, total) {
    if (!rotulo) {
      rotulo = document.createElement('div');
      rotulo.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99999;padding:2px 8px;border-radius:10px;background:rgba(20,10,40,.72);color:#fff;font:11px/1.4 sans-serif;pointer-events:none';
      document.body.append(rotulo);
    }
    rotulo.textContent = tr('Prueba de rendimiento · paso {n} de {N}', { n, N: total });
  }
  // todo como si nada: partes pintadas, sin ventanas, sin ahorro y sin bot
  function limpia() {
    paraBot();
    PP_ESCENARIOS.sal();
    PP_MEDIDOR.PARTES.forEach(p => PP_MEDIDOR.quita(p, false));
    PP_BANCO_ADORNOS.limpia();
    AHORRO.poner(false);
  }
  function aplica(paso) {
    for (const parte of paso.quita) if (!PP_BANCO_ADORNOS.quita(parte, true)) PP_MEDIDOR.quita(parte, true);   // un adorno de la victoria o una parte del lienzo
    AHORRO.poner(paso.ahorro);
  }
  const paraBot = () => { if (bot) { clearInterval(bot); bot = null; } };
  const arrancaBot = (f, ms) => { paraBot(); bot = setInterval(() => { try { f(); } catch (e) { paraBot(); console.error('banco: el bot ha fallado', e); } }, ms); };
  // entra en el escenario del paso; si lleva bot (`toca`) lo arranca, y victoria y derrota se juegan hasta su pantalla de fin
  async function entra(paso) {
    PP_ESCENARIOS.entra(paso.escenario);
    if (paso.tipo === 'victoria' || paso.tipo === 'entrada' || paso.tipo === 'derrota') {
      const r = await PP_ESCENARIOS.juega(paso.escenario, PP_ESCENARIOS_R.MODOS.final, { espera, tope: ESPERA_MAX });
      if (!r.acabado) throw new Error('sin-' + paso.tipo);
    } else if (paso.toca) arrancaBot(() => PP_ESCENARIOS.toca(paso.escenario, PP_ESCENARIOS_R.MODOS.sigue), PP_ESCENARIOS.ritmo(paso.escenario));
  }

  // --- medir ---
  // los ms de cada fotograma mientras sigue(ms desde el principio) diga que sí, y lo que pasaba en los tirones (js/dev/banco-traza.js):
  // { medidas, tirones, lentos }
  function mideFotogramas(sigue) {
    return new Promise(listo => {
      const medidas = []; let antes = null; const inicio = performance.now();
      PP_BANCO_TRAZA.empieza();
      const paso = ahora => {
        if (antes !== null) { medidas.push(ahora - antes); PP_BANCO_TRAZA.fotograma(antes, ahora); }
        antes = ahora;
        if (sigue(ahora - inicio)) requestAnimationFrame(paso); else listo(Object.assign({ medidas }, PP_BANCO_TRAZA.termina()));
      };
      requestAnimationFrame(paso);
    });
  }
  // ¿queda algo moviéndose? vuelos y ataques de los compañeros, chispas, ondas y letreros de combo
  function escenaQuieta() {
    const a = PP_ATAQUE_FX.estado;
    return !PP_FX.vuelos.length && !PP_FX.parts.length && !PP_FX.ondas.length && !PP_FX.combo && !PP_FX.comboCola.length
      && !a.parts.length && !a.golpes.length && !a.brillos.length;
  }
  const QUIETA_MS = 600;   // tan quieta durante este rato: los compañeros que actúan con retraso aún llegan
  // un paso sin tope mide `mide` ms; con tope, al llegar a `mide` el bot para y se sigue hasta que la escena lleva QUIETA_MS quieta (o hasta el tope)
  function mideDe(paso) {
    if (!paso.tope) return mideFotogramas(t => t < paso.mide);
    let quietaDesde = null;
    return mideFotogramas(t => {
      if (t < paso.mide) return true;
      paraBot();
      if (!escenaQuieta()) quietaDesde = null; else if (quietaDesde === null) quietaDesde = t;
      return t < paso.tope && (quietaDesde === null || t - quietaDesde < QUIETA_MS);
    });
  }
  // un paso entero: entra, aplica la variante, espera y mide; si algo falla, lo apunta con su motivo y sigue. Con tirones, el resumen lleva
  // cuántos hubo y los más largos con lo que pasaba (`tirones` y `lentos`, js/dev/banco-lentos.js)
  async function medida(paso) {
    try {
      limpia();
      aplica(paso);   // antes de entrar: en la entrada de la victoria, el adorno ya está quitado cuando se abre la ventana
      await entra(paso);
      await espera(paso.calienta);
      const { medidas, tirones, lentos } = await mideDe(paso);
      const r = PP_BANCO_REGLAS.resumen(medidas);
      return !r ? { fallo: 'sin-fotogramas' } : tirones ? Object.assign(r, { tirones, lentos }) : r;
    } catch (e) {
      return { fallo: String((e && e.message) || e) };
    } finally {
      paraBot();
      PP_BANCO_TRAZA.para();
    }
  }
  const aparato = corta => ({
    ancho: innerWidth, alto: innerHeight, dpr: window.devicePixelRatio || 1, nucleos: navigator.hardwareConcurrency || 0,
    memoria: navigator.deviceMemory || 0, version: typeof VERSION !== 'undefined' ? String(VERSION) : '0', corta: !!corta, origen: P.origen, cpu: P.cpu,
  });
  // guarda la tanda; devuelve null si cabe o, si no, el motivo
  function guarda(tanda) {
    const texto = JSON.stringify(tanda);
    try { localStorage.setItem(K.resultado, texto); return null; } catch (e) { console.error('banco: no se pudo guardar el resultado', e); }
    // sin sitio: la partida de usar y tirar ya no hace falta, se quita y se prueba otra vez
    try { localStorage.removeItem(K.partida); localStorage.setItem(K.resultado, texto); return null; } catch (e) { return `${(e && e.name) || 'Error'}: ${(e && e.message) || e} · ${ocupado()}`; }
  }
  // cuánto ocupa el almacenamiento de la web (lo comparten todos los juegos) y sus 3 claves más grandes, para saber quién lo llena
  function ocupado() {
    try {
      const claves = Object.keys(localStorage).map(k => [k, (localStorage.getItem(k) || '').length]).sort((a, b) => b[1] - a[1]);
      const kb = n => Math.round(n / 1024) + ' KB';
      return kb(claves.reduce((s, c) => s + c[1], 0)) + ' (' + claves.slice(0, 3).map(c => c[0] + ' ' + kb(c[1])).join(', ') + ')';
    } catch (e) { return 'sin leer el almacén'; }
  }
  const restauraAhorro = () => { try { AHORRO.poner(ahorroInicial); } catch (e) { console.error('banco: no se pudo devolver el ahorro', e); } };

  async function ejecuta() {
    const pasos = PP_BANCO_REGLAS.plan({ corta: P.corta, solo: P.solo }), medidas = [];
    ahorroInicial = AHORRO.activo();
    window.addEventListener('pagehide', restauraAhorro);   // si se cierra a medias, el ahorro vuelve a como lo tenía la persona
    ppLolaSalta();   // sin consejos de Lola: la partida es de usar y tirar
    for (let i = 0; i < pasos.length; i++) { pintaRotulo(i + 1, pasos.length); medidas.push(await medida(pasos[i])); }
    limpia(); restauraAhorro();
    const tanda = Object.assign(PP_BANCO_REGLAS.tanda(pasos, medidas), { aparato: aparato(P.corta), fecha: Date.now() });
    const noGuarda = guarda(tanda);
    if (noGuarda) apuntaFallo('no se pudo guardar el resultado: ' + noGuarda);
    location.replace(PP_BANCO_URL.urlNormal(location.href));
  }
  // si la prueba se rompe entera: se apunta y se vuelve a la dirección normal (la partida real sigue intacta)
  // por qué no hay tanda: lo enseña y lo apunta js/dev/banco-vista.js al volver (aquí la cuenta está apagada y no se puede apuntar en ERRORES)
  function apuntaFallo(motivo) { try { localStorage.setItem(K.fallo, JSON.stringify({ motivo: String(motivo).slice(0, 200), fecha: Date.now() })); } catch (e) { console.error('banco: no se pudo apuntar el fallo', e); } }
  function vuelve(e) { console.error('banco: la prueba ha fallado', e); apuntaFallo((e && (e.stack || e.message)) || e); restauraAhorro(); location.replace(PP_BANCO_URL.urlNormal(location.href)); }
  // lo llama js/principal.js al arrancar: en modo banco, empieza cuando la portada ya se ve; si no, enseña el resultado pendiente
  function arranca() {
    if (!P.activo || !ppEsPruebas()) { PP_BANCO_VISTA.alLlegar(); return; }   // en la release, ?banco=1 no hace nada (solo alfa y desarrollo, como el resto de lo nuevo de Pop)
    const mira = () => { if (PP_ESCENARIO.style.visibility === '') ejecuta().catch(vuelve); else setTimeout(mira, 200); };
    mira();
  }
  return Object.freeze({ arranca, activo: P.activo });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, lo que se ve al volver (tarea 404; adaptador): si hay una tanda guardada por js/dev/banco-juego.js,
// enseña una ventana cerrable con la lectura (js/dev/banco-reglas.js): por escenario, fps medio y del 1 % peor con todo, si va bien y qué
// variante gana más fps; y, si había una tanda anterior, qué ha empeorado. Luego avisa a quien quiera
// enviarla: PP_BANCO_VISTA.alVolver(tanda) dispara hook('pop-banco', tanda) (el envío al servidor se engancha ahí, nunca aquí) y quien envía
// cuenta en la ventana qué pasó con PP_BANCO_VISTA.envio(texto) y, con un final, PP_BANCO_VISTA.termina(tanda) la guarda como «anterior».
// Si la ventana falla, la tanda se envía igual.
'use strict';
const PP_BANCO_VISTA = (() => {
  const K = PP_BANCO_URL.CLAVES;
  const leer = clave => { try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { console.error('banco: no se pudo leer ' + clave, e); return null; } };
  const quitar = clave => { try { localStorage.removeItem(clave); } catch (e) { console.error('banco: no se pudo borrar ' + clave, e); } };
  const poner = (clave, v) => { try { localStorage.setItem(clave, JSON.stringify(v)); } catch (e) { console.error('banco: no se pudo guardar ' + clave, e); } };
  const valida = t => !!t && t.v === 1 && Array.isArray(t.pasos);
  // los nombres que se leen: cada frase entera, para que lleve su inglés
  const ESCENARIOS = () => ({ lado4: tr('Nivel de 4'), lado5: tr('Nivel de 5'), lado6: tr('Nivel de 6'), equipo: tr('Equipo explosivo'), victoria: tr('Victoria'), derrota: tr('Derrota'), duelo: tr('Duelo'), memoria: tr('Memoria') });
  const VARIANTES = () => ({
    ahorro: tr('Ahorro de batería'), 'sin-fondo': tr('Sin fondo'), 'sin-bandeja': tr('Sin bandeja'), 'sin-burbujas': tr('Sin burbujas'),
    'sin-marcador': tr('Sin marcador'), 'sin-efectos': tr('Sin efectos'),
    'sin-desenfoque': tr('Sin desenfoque'),   // solo sale en tandas de antes de la tarea 450, cuando el panel de victoria llevaba desenfoque
  });
  const nombre = (tabla, id) => tabla[id] || id;
  const celda = (tag, texto, estilo = '') => { const c = document.createElement(tag); c.textContent = texto; c.style.cssText = 'padding:3px 6px;text-align:left;' + estilo; return c; };
  const fila = celdas => { const f = document.createElement('tr'); f.append(...celdas); return f; };
  function filaLectura(l, esc, vars) {
    if (!l.todo) return fila([celda('td', nombre(esc, l.escenario)), celda('td', tr('Sin medida'), 'color:#f88;'), celda('td', ''), celda('td', ''), celda('td', '')]);
    const g = l.ganan[0], mejor = g && g.gana > 0 ? `${nombre(vars, g.variante)} +${g.gana} fps` : '—';
    return fila([celda('td', nombre(esc, l.escenario)), celda('td', String(l.todo.fps)), celda('td', String(l.todo.p1)),
      celda('td', l.bien ? tr('Sí') : tr('No'), l.bien ? 'color:#7ddc8b;' : 'color:#f88;'), celda('td', mejor)]);
  }
  function tabla(lectura) {
    const esc = ESCENARIOS(), vars = VARIANTES(), t = document.createElement('table');
    t.style.cssText = 'border-collapse:collapse;font:12px/1.4 sans-serif;width:100%';
    t.append(fila([tr('Escenario'), tr('fps medio'), tr('fps 1 % peor'), tr('Va bien'), tr('Lo que más gana')].map(x => celda('th', x))));
    lectura.forEach(l => t.append(filaLectura(l, esc, vars)));
    return t;
  }
  function textoEmpeora(peores) {
    const esc = ESCENARIOS(), vars = VARIANTES(), p = document.createElement('p');
    p.style.cssText = 'font:12px/1.5 sans-serif;margin:8px 0 0';
    if (!peores) { p.textContent = tr('Sin tanda anterior con la que comparar.'); return p; }
    if (!peores.length) { p.textContent = tr('Nada ha empeorado respecto a la tanda anterior.'); return p; }
    p.textContent = tr('Ha empeorado respecto a la tanda anterior:') + ' ' + peores.slice(0, 5).map(x => `${nombre(esc, x.escenario)} · ${x.variante === 'todo' ? tr('Todo') : nombre(vars, x.variante)} ${x.antes} → ${x.ahora} fps`).join('; ');
    return p;
  }
  // la línea que dice qué pasó con el envío: la rellena quien envía (js/dev/banco-envio.js) con PP_BANCO_VISTA.envio(texto)
  const estado = document.createElement('p');
  const envio = texto => { estado.textContent = tr('Envío al servidor:') + ' ' + texto; };
  // qué ha empeorado; una «anterior» que no se puede comparar (de otra versión) cuenta como que no hay anterior
  function comparaCon(anterior, tanda) {
    if (!valida(anterior)) return null;
    try { return PP_BANCO_REGLAS.empeora(anterior, tanda); } catch (e) { console.error('banco: la tanda anterior no se puede comparar', e); return null; }
  }
  // la ventana: una capa por encima de todo con su título, lo que se le pase y su botón de cerrar
  function capaCon(...partes) {
    const capa = document.createElement('div'), caja = document.createElement('div'), titulo = document.createElement('h2'), cerrar = document.createElement('button');
    capa.style.cssText = 'position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;background:rgba(10,5,25,.6);padding:12px';
    caja.style.cssText = 'max-width:560px;width:100%;max-height:90vh;overflow:auto;background:#241446;color:#fff;border-radius:14px;padding:14px;box-sizing:border-box';
    titulo.textContent = tr('Prueba de rendimiento'); titulo.style.cssText = 'font:bold 16px sans-serif;margin:0 0 8px';
    cerrar.textContent = tr('Cerrar'); cerrar.style.cssText = 'margin-top:10px;padding:6px 14px;font:bold 13px sans-serif;border-radius:10px;border:0;background:#ff6ec7;color:#fff';
    cerrar.onclick = () => capa.remove();
    caja.append(titulo, ...partes, cerrar);
    capa.append(caja); document.body.append(capa);
    return capa;
  }
  function muestra(tanda, anterior) {
    const peores = comparaCon(anterior, tanda);
    estado.textContent = tr('Envío al servidor: no se ha intentado'); estado.style.cssText = 'font:12px/1.5 sans-serif;margin:8px 0 0;opacity:.85';
    return capaCon(tabla(PP_BANCO_REGLAS.lectura(tanda)), textoEmpeora(peores), estado);
  }
  // la prueba se rompió entera: el aviso con el motivo (corto) para poder contarlo
  function muestraFallo(motivo) {
    const p = document.createElement('p'), m = document.createElement('p');
    p.textContent = tr('La prueba de rendimiento ha fallado y no hay tanda.'); p.style.cssText = 'font:13px/1.5 sans-serif;margin:0';
    m.textContent = motivo.split('\n')[0].slice(0, 160); m.style.cssText = 'font:11px/1.4 monospace;margin:8px 0 0;opacity:.8;word-break:break-word';
    return capaCon(p, m);
  }
  // el punto donde se engancha el envío de la tanda al servidor (el nodo que lo haga: hook('pop-banco', fn))
  const alVolver = tanda => { if (typeof fire === 'function') fire('pop-banco', tanda); };
  // la tanda ya tiene su final (enviada, o un no que no cambia al reintentar): pasa a ser la «anterior» y deja de estar pendiente. Lo llama quien envía;
  // hasta entonces sigue guardada, y si la página se va antes (p. ej. core recarga para traer la partida de la nube), se enseña y se envía al volver
  function termina(tanda) { poner(K.anterior, tanda); quitar(K.resultado); }
  // la prueba se rompió entera (js/dev/banco-juego.js apunta el motivo): se dice y se apunta en ERRORES para encontrarlo después
  function miraFallo() {
    const f = leer(K.fallo);
    if (!f) return;
    quitar(K.fallo);
    const motivo = String(f.motivo || '?');
    if (typeof ERRORES !== 'undefined') ERRORES.registrar('js', 'banco/prueba', motivo);
    muestraFallo(motivo);
  }
  // al llegar a la dirección normal: si hay tanda guardada, se enseña y se avisa a quien la envía
  function mira() {
    miraFallo();
    const tanda = leer(K.resultado);
    if (!valida(tanda)) { if (tanda) quitar(K.resultado); return; }
    const anterior = leer(K.anterior);
    // si la ventana falla (p. ej. una «anterior» de otra versión), se apunta y la tanda se envía igual
    try { muestra(tanda, anterior); } catch (e) { console.error('banco: no se pudo enseñar la tanda', e); if (typeof ERRORES !== 'undefined') ERRORES.registrar('js', 'banco/muestra', e && e.message); }
    alVolver(tanda);
  }
  // la portada tarda en salir (splash de core): se espera a verla
  function alLlegar() { const m = () => { if (PP_ESCENARIO.style.visibility === '') mira(); else setTimeout(m, 300); }; m(); }
  return Object.freeze({ alLlegar, alVolver, muestra, envio, termina });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, lo que se manda al servidor (tarea 404; dominio puro): de una tanda guardada por js/dev/banco-juego.js monta
// el p_datos de enviar_rendimiento_tanda (servidor/203-rendimiento-tandas.sql): recorta los pasos a lo que cabe (primero lo apuntado de los tirones), deja en null lo que se sale de rango
// (el servidor rechaza la tanda entera por un solo dato fuera de rango) y elige origen. Sin DOM, reloj ni red: la plataforma y alfa se las da js/dev/banco-envio.js.
'use strict';
const PP_BANCO_ENVIO_DATOS = (() => {
  const MAX_PASOS = 30000;   // caracteres de los pasos como texto (lo que admite el servidor)
  const enRango = (v, min, max) => (typeof v === 'number' && isFinite(v) && v >= min && v <= max ? v : null);
  const cabe = lista => JSON.stringify(lista).length <= MAX_PASOS;
  // los pasos que caben: primero se quita lo apuntado de los tirones (`lentos`, js/dev/banco-lentos.js) empezando por los últimos pasos (se queda
  // cuántos hubo), y si aún no entra, se quitan los últimos pasos
  function recorta(pasos) {
    const lista = Array.isArray(pasos) ? pasos.slice() : [];
    for (let i = lista.length - 1; i >= 0 && !cabe(lista); i--) {
      if (lista[i] && lista[i].lentos) { const { lentos, ...resto } = lista[i]; lista[i] = resto; }
    }
    while (lista.length && !cabe(lista)) lista.pop();
    return lista;
  }
  const entero = (v, min, max) => { const n = enRango(v, min, max); return n === null ? null : Math.round(n); };
  // { juego:'pop', version, alfa, origen, corta, plataforma, ancho, alto, dpr, nucleos, memoria, cpu_frenada, pasos } o null si la tanda no vale
  function datos(tanda, { alfa, plataforma }) {
    if (!tanda || tanda.v !== 1 || !Array.isArray(tanda.pasos) || !tanda.pasos.length) return null;
    const a = tanda.aparato || {}, pasos = recorta(tanda.pasos);
    if (!pasos.length) return null;
    return {
      juego: 'pop', version: String(a.version == null ? '' : a.version).slice(0, 24), alfa: !!alfa, origen: a.origen === 'guion' ? 'guion' : 'panel',
      corta: !!a.corta, plataforma: plataforma === 'movil' ? 'movil' : 'pc',
      ancho: entero(a.ancho, 100, 10000), alto: entero(a.alto, 100, 10000), dpr: enRango(a.dpr, 0.5, 10),
      nucleos: entero(a.nucleos, 1, 256), memoria: enRango(a.memoria, 0, 999.99), cpu_frenada: entero(a.cpu, 1, 20), pasos,
    };
  }
  return Object.freeze({ MAX_PASOS, recorta, datos });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_ENVIO_DATOS;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, el envío al servidor (tarea 404; adaptador): cuando js/dev/banco-vista.js avisa con hook('pop-banco'), manda la
// tanda a enviar_rendimiento_tanda por el mismo camino que core usa para el rendimiento normal (CUENTA.rpc, core/js/sistema/rendimiento.js).
// Solo en alfa y desarrollo (como el resto de lo nuevo de Pop, ppEsPruebas) y solo con «Datos de partida anónimos» encendido (DATOS.activo()).
// Las del guion de Chrome (origen 'guion') no se mandan: el guion corta la red y guarda en local (docs/guia/herramientas/pop-banco.md).
// Sin conexión, la tanda sigue pendiente y se reintenta al volver a abrir el juego; con cualquier otro final, no. Lo que pase (enviada, o por qué no) se cuenta en la ventana de la tanda y, si falla, se apunta en ERRORES. Lo que se monta está en js/dev/banco-envio-datos.js.
'use strict';
const PP_BANCO_ENVIO = (() => {
  // la misma regla de plataforma que core/js/sistema/rendimiento.js
  const plataforma = () => (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'movil' : 'pc');
  // por qué no se envía (null: se puede). Cada motivo es una frase entera para que lleve su inglés.
  function impide(tanda) {
    if (!ppEsPruebas()) return tr('no, solo en la alfa');
    if (typeof CUENTA === 'undefined' || !CUENTA.activa) return tr('no, sin cuenta en esta dirección');
    if (typeof DATOS === 'undefined' || !DATOS.activo()) return tr('no, «Datos de partida anónimos» está apagado');
    if (tanda && tanda.aparato && tanda.aparato.origen === 'guion') return tr('no, las del guion se guardan en local');
    return null;
  }
  const cuenta = texto => { if (typeof PP_BANCO_VISTA !== 'undefined') PP_BANCO_VISTA.envio(texto); };
  // un final: la tanda deja de estar pendiente. Sin conexión no es un final: se reintenta la próxima vez que se abra el juego
  const termina = tanda => { if (typeof PP_BANCO_VISTA !== 'undefined') PP_BANCO_VISTA.termina(tanda); };
  const falla = (texto, detalle) => { console.error('banco: ' + texto, detalle); if (typeof ERRORES !== 'undefined') ERRORES.registrar('js', 'banco/envio', texto + ' ' + (detalle || '')); cuenta(texto); return false; };
  async function envia(tanda) {
    const no = impide(tanda);
    if (no) { cuenta(no); termina(tanda); return false; }
    const d = PP_BANCO_ENVIO_DATOS.datos(tanda, { alfa: !!NUCLEO.alfa, plataforma: plataforma() });
    if (!d) { termina(tanda); return falla(tr('no, la tanda no es válida')); }
    cuenta(tr('enviando…'));
    try {
      const r = await CUENTA.rpc('enviar_rendimiento_tanda', { p_datos: d });
      termina(tanda);
      if (!r || r.ok !== true) return falla(tr('no, el servidor no la ha aceptado'), r && r.motivo);
      cuenta(tr('enviada'));
      return true;
    } catch (e) { return falla(tr('no, no se pudo conectar; se reintenta al volver a abrir el juego'), e && e.message); }
  }
  hook('pop-banco', tanda => { envia(tanda); });
  return Object.freeze({ envia });
})();

;
// Fans of Pop · la utilidad «Prueba de rendimiento» del panel DEV (tarea 404; alfa y desarrollo): lanza la prueba que juega Pop solo
// (js/dev/banco-juego.js) navegando a ?banco=1&nube=0, completa o corta (&corta=1). Al acabar vuelve y enseña la tabla (js/dev/banco-vista.js).
'use strict';
UTILIDADES_JUEGO.push({ titulo: 'Prueba de rendimiento', pinta(caja) {
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const lanza = corta => { location.href = PP_BANCO_URL.urlBanco(location.href, corta); };
  caja.append(el('p', { textContent: tr('Pop se juega solo y mide los fps de cada escenario (niveles, victoria, derrota, duelo y memoria), con todo, con ahorro y quitando una parte cada vez. La completa dura unos 7 minutos; la corta, unos 50 segundos. Usa una partida de usar y tirar con la cuenta apagada: la tuya no se toca.'), style: 'margin:4px 0;color:#9fd4e6' }));
  const fila = el('div', { className: 'fila' });
  fila.append(el('button', { textContent: tr('Prueba completa'), onclick: () => lanza(false) }), el('button', { textContent: tr('Prueba corta'), onclick: () => lanza(true) }));
  caja.append(fila);
} });

;
// Fans of Pop · RENDIMIENTO, las reglas (dominio puro, tarea #339): qué cuenta como «estar jugando» para medir los fps y qué hacer
// con el medidor de core al cambiar de pantalla, de tablero o de momento. Un resumen por cada momento de cada nivel, duelo o memoria
// (sin empezar, jugando, victoria, derrota o fin), para ver si la bajada es del tablero o de la pantalla del final; fuera de ellos no se mide.
'use strict';
const PP_REND_REGLAS = (() => {
  const PANTALLAS = Object.freeze(['sala', 'duelo', 'memoria']);
  const FINES = Object.freeze(['gana', 'pierde', 'fin']);
  // el momento de la partida: `fin` ('gana', 'pierde' o 'fin', la memoria, que no se gana ni se pierde) o, sin él, si ya se ha tocado
  const momento = ({ fin, empezado }) => (FINES.includes(fin) ? fin : empezado ? 'juega' : 'espera');
  // lo que se está jugando: la pantalla, su tablero (otro tablero es otra partida) y el momento; null en portada, camino o sin tablero
  const enJuego = (pantalla, tablero, cuando = 'juega') => (PANTALLAS.includes(pantalla) && tablero ? { pantalla, tablero, momento: cuando } : null);
  const misma = (a, b) => a.pantalla === b.pantalla && a.tablero === b.tablero && a.momento === b.momento;
  // qué hacer al pasar de `antes` a `ahora`: 'sigue', 'empieza', 'para' o 'cambia' (parar el resumen de antes y empezar otro)
  function paso(antes, ahora) {
    if (!antes) return ahora ? 'empieza' : 'sigue';
    if (!ahora) return 'para';
    return misma(antes, ahora) ? 'sigue' : 'cambia';
  }
  return { PANTALLAS, FINES, momento, enJuego, paso };
})();

;
// Fans of Pop · RENDIMIENTO de la partida (tarea #339): avisa al medidor de core (RENDIMIENTO, core/js/sistema/rendimiento.js) de cuándo
// empieza y acaba cada momento de cada nivel, duelo o memoria (sin empezar, jugando, victoria, derrota o fin) y le da lo que ayuda a leer
// una bajada de fps: pantalla, momento, nivel jugado con su mundo y su modo, tablero, efectos, cortinilla y qué compañeros han actuado.
// Core mide y manda el resumen solo si el jugador deja encendido «Datos de partida anónimos» (DATOS.activo()); aquí no se envía nada.
// El contador de fps solo se ve en la alfa y en desarrollo. Lo llama el bucle (ppFotograma, js/principal.js) en cada fotograma.
'use strict';
const PP_RENDIMIENTO = (() => {
  let actual = null, ultimoDato = 0, actuan = {};
  // el de un nivel; el del duelo del menú y el de Memoria los da su modo (js/comun/pantallas/modos.js); otra pantalla, ninguno
  const tableroDe = p => (p === 'sala' ? PP_P && PP_P.T : PP_MODOS.pide(p, 'tablero') || null);
  // cómo va la partida de cada pantalla, para PP_REND_REGLAS.momento: el nivel acaba ganado con el tablero limpio (o el duelo del nivel
  // ganado) y perdido si acaba sin limpiarlo; el duelo del menú, con su D.fin; la memoria no se gana ni se pierde: acaba
  function finSala(T) {
    if (T.nim) return T.nim.fin || null;
    return ppResuelto(T) ? 'gana' : T.hecho ? 'pierde' : null;
  }
  function estadoDe(p, T) {
    if (p === 'sala') return { fin: finSala(T), empezado: !!T.tocado };
    return PP_MODOS.pide(p, 'estado', T);   // el duelo del menú, con su fin; la memoria no se gana ni se pierde: acaba
  }
  // el nivel que de verdad se juega (no por el que se va), su mundo y su modo: difícil (dif 1) o pesadilla (dif 2), duelo del nivel, duelo sorpresa
  function describeNivel(T) {
    const d = T.d || {};
    RENDIMIENTO.dato('nivel_jugado', (d.g || 0) + 1); RENDIMIENTO.dato('mundo', (d.mundo || 0) + 1); RENDIMIENTO.dato('dif', d.dif || 0);
    RENDIMIENTO.dato('jefe', T.tipo === 'jefe' ? 1 : 0); RENDIMIENTO.dato('nim', T.nim ? 1 : 0); RENDIMIENTO.dato('sorpresa', d.esc ? 1 : 0);
  }
  // en qué se juega: pantalla y momento (extra.sala y extra.juega = 1, por ejemplo), lado del tablero, densidad del lienzo y, en los niveles, cuál
  function describe(j) {
    RENDIMIENTO.dato(j.pantalla, 1);
    RENDIMIENTO.dato(j.momento, 1);
    RENDIMIENTO.dato('lado', j.tablero.n);
    RENDIMIENTO.dato('lienzo', PP_V.dpr * 100);   // la densidad con la que pinta el lienzo (x100): la del aparato o la del ahorro (js/comun/partida/ahorro-juego.js)
    if (j.pantalla === 'sala') describeNivel(j.tablero);
    for (const id in actuan) RENDIMIENTO.dato('comp_' + id, actuan[id]);   // cuántas veces ha actuado cada compañero en este resumen
  }
  // una vez por segundo: qué se juega (otra vez, porque core empieza otro resumen al cambiar el ahorro, ADR 218) y los máximos de lo que más pinta
  function apunta(j, ahora) {
    if (ahora - ultimoDato < 1000) return;
    ultimoDato = ahora;
    describe(j);
    RENDIMIENTO.dato('particulas', PP_FX.parts.length);
    RENDIMIENTO.dato('efectos', PP_FX.saltos.length + PP_FX.textos.length + PP_FX.vuelos.length + PP_FX.ondas.length);
    RENDIMIENTO.dato('cortinilla', ppCortActiva() ? 1 : 0);
  }
  function mira(ahora) {
    const p = PP_PANT.actual, T = tableroDe(p), R = PP_REND_REGLAS;
    const j = R.enJuego(p, T, T ? R.momento(estadoDe(p, T)) : undefined), que = R.paso(actual, j);
    if (que === 'para' || que === 'cambia') RENDIMIENTO.parar();
    if (que === 'empieza' || que === 'cambia') { RENDIMIENTO.activar({ mostrar: !!(NUCLEO.alfa || NUCLEO.desarrollo) }); ultimoDato = -Infinity; actuan = {}; }
    actual = j;
    if (actual) apunta(actual, ahora);
  }
  // un compañero actúa (ppFxHabilidad, js/comun/dibujo/efectos.js): se cuenta en el resumen que se está midiendo
  function actua(id) { if (actual && id) actuan[id] = (actuan[id] || 0) + 1; }
  if (typeof hook === 'function') {
    hook('ahorro', () => { ultimoDato = -Infinity; actuan = {}; });   // el resumen nuevo que empieza core al cambiar el ahorro, ya descrito en el fotograma siguiente
    hook('pp-companero', actua);
  }
  return { mira, actua };
})();

;
// Fans of Pop · ATRÁS, la regla: qué hace el botón atrás del móvil según lo que hay en pantalla (tarea 446, Pepins 27-11-2026; ADR 242).
// Ventana abierta: la pausa (o su «¿Salir del nivel?») sigue jugando, nuestra pregunta de salir se cierra, una con X hace lo de su X
// y una sin X no hace nada (nunca acepta nada por ti). Sin ventana: en un nivel, duelo o Memoria, la pausa de siempre; en el camino,
// a la portada; en la raid, la cierra como su X; en la portada, «¿Salir de Fans of Pop?». Con la presentación de un mundo, la cortinilla de un jefe o el nivel ya
// acabado (ganado o sin toques, mientras llega su ventana), nada.
// Dominio puro: recibe una foto de la pantalla y devuelve el nombre de lo que toca. Lo conecta js/comun/pantallas/atras.js.
'use strict';
const PP_ATRAS_REGLA = (() => {
  const JUGANDO = new Set(['sala', 'duelo', 'memoria']);
  // e: { pantalla, ventana, pausa, pregunta (nuestra «¿Salir?»), conX, encima (presentación o cortinilla), fin (nivel acabado) }
  function que(e) {
    if (e.ventana) {
      if (e.pregunta) return 'cierra';
      if (e.pausa) return 'sigue';
      return e.conX ? 'x' : 'nada';
    }
    if (e.encima || e.fin) return 'nada';
    if (JUGANDO.has(e.pantalla)) return 'pausa';
    if (e.pantalla === 'mapa') return 'portada';
    if (e.pantalla === 'raid') return 'raid';
    if (e.pantalla === 'titulo') return 'pregunta';
    return 'nada';
  }
  return Object.freeze({ que });
})();
if (typeof module !== 'undefined') module.exports = PP_ATRAS_REGLA;

;
// Fans of Pop · ATRÁS: engancha Pop al botón atrás de core (core/js/sistema/atras.js, hook 'atras'; tarea 446, ADR 242).
// Saca la foto de la pantalla, pregunta a la regla (js/comun/pantallas/atras-regla.js) y hace lo que toca: cerrar, pulsar la X, la pausa, la portada
// o preguntar si salir. Así atrás ya no te saca del juego a mitad de nivel ni cuesta un corazón al volver.
'use strict';
const PP_ATRAS = (() => {
  const CLASE = 'pp-atras-salir';
  const tarjeta = () => $pp('#pp-tarjeta');
  // el aviso «Cargando dibujos…» puesto (no el de fallo, que se quita recargando; js/comun/partida/carga-dibujos.js)
  const ppEsperaVisible = () => { const e = $pp('#pp-espera'); return !!e && !e.hidden && !e.classList.contains('pp-espera-falla'); };
  function foto() {
    const t = tarjeta(), T = PP_P && PP_P.T;
    return {
      pantalla: PP_PANT.actual, ventana: !$pp('#pp-modal').hidden, pausa: PP_PANT.pausa,
      pregunta: !!t && t.classList.contains(CLASE),
      conX: !!(t && t.querySelector(':scope > .pp-cab .pp-cerrar')),
      encima: ppPresentaAbierta() || ppCortActiva(),
      fin: !!(T && (T.hecho || T.parado)),   // nivel ganado (su fiesta) o sin toques: en un momento sale su ventana
    };
  }
  // en la portada: ¿salir de verdad? NO te deja en Pop; SÍ sale (core: a la página de antes o, en la app, la cierra)
  function pregunta() {
    const t = ppAbre(`<h2>${tr('¿Salir de Fans of Pop?')}</h2>`);
    t.classList.add(CLASE);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppCierra));
    col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', () => { ppCierra(); ATRAS.sal(); }));
  }
  const hace = {
    cierra: () => ppCierra(),
    sigue: () => ppQuitaPausa(),
    x: () => tarjeta().querySelector(':scope > .pp-cab .pp-cerrar').click(),
    pausa: () => ppPausa(),
    portada: () => { ppGuardaCamino(); PP_P = null; ppIrA('titulo'); },
    raid: () => { PP_MODOS.pide('raid', 'atras'); },   // como la X de la raid (js/modos/raid/adaptadores/puerto.js)   // como INICIO en la barra del camino (js/comun/camino/camino-barra.js)
    pregunta,
    nada: () => {},
  };
  // con el aviso de espera puesto, atrás lo quita y cancela lo que se iba a abrir, antes que cualquier otra cosa
  function pulsa() {
    if (ppEsperaVisible()) { PP_CARGA.cancela(); return 'cancela'; }
    const que = PP_ATRAS_REGLA.que(foto()); hace[que](); return que;
  }
  return Object.freeze({ foto, pulsa, CLASE });
})();
hook('atras', () => { PP_ATRAS.pulsa(); });

;
// Fans of Pop · EL LIENZO: el <canvas> del juego (PP_CV y su contexto PP_CTX), el escenario que lo contiene (PP_ESCENARIO), la capa HTML de
// encima (PP_UI) y cómo se pasa un toque de la pantalla a coordenadas del juego (ppLogico: 540 de ancho). El tamaño lo pone ppAjusta (js/principal.js).
'use strict';
const PP_CV = document.getElementById('cv'), PP_CTX = PP_CV.getContext('2d');
const PP_ESCENARIO = document.getElementById('stage'), PP_UI = document.getElementById('pp-ui');
function ppLogico(e) { const r = PP_CV.getBoundingClientRect(); return [(e.clientX - r.left) / PP_V.sc, (e.clientY - r.top) / PP_V.sc]; }

;
// Fans of Pop · EMPEZAR: JUGAR y SEGUIR de la portada (y el enlace de corazones): limpia lo pintado, sigue el camino guardado o empieza uno
// nuevo y va al camino; en una partida nueva entra directo en el nivel 1 (tarea #140).
'use strict';
function ppEmpieza(seguir) {
  ppCargaSonidos(); play('select');
  PP_PORTADA.T = null; PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_MAPA.m = null;
  if (!(seguir && ppSigueCamino())) ppNuevaRuta();
  if (PP_PRIMEROS.directo(ppPrimeros()) && ppVidas() > 0) { ppEntra(); return; }   // partida nueva: JUGAR entra directo en el nivel 1 (tarea #140)
  ppIrA('mapa');
}

;
// Fans of Pop · PRINCIPAL (la composición): el tamaño del lienzo (el lienzo es de js/comun/dibujo/lienzo.js), los toques (una burbuja en la sala, el duelo o Memoria, un nodo en el mapa), el teclado,
// el bucle de cada fotograma y el arranque.
'use strict';

function ppAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600, pad = estrecho ? 0 : 24;
  const LH = estrecho ? clamp(Math.round((540 * bh) / Math.max(1, bw)), 960, 1170) : 960;
  let w = bw - pad * 2, h = (w * LH) / 540;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * 540) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / 540);
  PP_ESCENARIO.style.width = w + 'px'; PP_ESCENARIO.style.height = h + 'px';
  PP_V.H = LH; PP_V.sc = w / 540; PP_V.dpr = PP_AHORRO.densidad(Math.min(window.devicePixelRatio || 1, 3));   // con «Ahorro de batería», 1,5 como mucho (js/comun/partida/ahorro-juego.js)
  PP_CV.width = Math.round(w * PP_V.dpr); PP_CV.height = Math.round(h * PP_V.dpr);
  PP_UI.style.height = LH + 'px'; PP_UI.style.transform = `scale(${w / 540})`;
  const g = ppGeom(3); PP_UI.style.setProperty('--pp-bajo-tablero', g.y + g.lado + 'px');   // el borde de abajo del tablero, para las ayudas (tareas #129 y #269)
  PP_UI.style.setProperty('--pp-bajo-tarjeta', ppCortTarjetaY(LH) + PP_CORT_TARJETA_ALTO + 24 + 'px');   // ¡A JUGAR!, pegado bajo «Así se gana» (tarea #269)
}
/* ---------- los toques ---------- */
PP_CV.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!$pp('#pp-modal').hidden) return;
  ppCargaSonidos();
  const [lx, ly] = ppLogico(e);
  if (ppExplicaToque(lx, ly)) return;   // un compañero de «Tu equipo»: su bocadillo (js/comun/coleccion/equipo-explica.js); si no, lo cierra
  if (PP_PANT.actual === 'titulo') { ppPortadaToque(lx, ly); return; }
  if (ppCortActiva()) { ppCortCompleta(); return; }   // la cortinilla de duelo solo se quita con su botón (ADR 100); un toque la completa (#181)
  if (PP_PANT.actual === 'duelo' && PP_DUELO) { ppDueloToque(ppCeldaEn(ppGeom(PP_DUELO.T.n), lx, ly)); return; }
  if (PP_PANT.actual === 'memoria' && PP_MEM) { ppMemToque(ppCeldaEn(ppGeom(PP_MEM.T.n), lx, ly)); return; }
  if (!PP_P) return;
  if (PP_PANT.actual === 'sala' && PP_P.T) {
    const i = ppCeldaEn(ppGeom(PP_P.T.n), lx, ly);
    if (i >= 0) ppToque(i);
  } else if (PP_PANT.actual === 'mapa') ppMapaAbajo(lx, ly);
});
// el mapa se arrastra para ver los niveles pasados; se elige al soltar sin haber arrastrado
// en el jefe con 'tramo' (js/comun/nim/duelo-cruz.js) se desliza el dedo por burbujas seguidas y la jugada sale al soltar
const ppTramoT = () => (PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim && PP_P.T.nim.arrastre ? PP_P.T : null);
PP_CV.addEventListener('pointermove', e => {
  const [lx, ly] = ppLogico(e), T = ppTramoT();
  if (T) ppDcArrastra(T, ppCeldaEn(ppGeom(T.n), lx, ly)); else if (PP_PANT.actual === 'mapa') ppMapaMueve(lx, ly);
});
// si el navegador cancela el gesto (llamada, gesto del sistema), el tramo a medias se descarta sin reventar nada
window.addEventListener('pointercancel', () => { const T = ppTramoT(); if (T) ppDcCancela(T); });
window.addEventListener('pointerup', () => {
  const T = ppTramoT(); if (T) { ppDcSuelta(T); return; }
  if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) ppMapaArriba(); else PP_MAPA.toque = null;
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa' || PP_PANT.actual === 'raid') return;   // en el camino no hay pausa (tarea #272)
  if (PP_PANT.pausa) ppQuitaPausa(); else ppPausa();   // Esc abre y cierra la pausa (las demás ventanas se cierran con sus botones)
});
/* ---------- el bucle ---------- */
let PP_ULT = 0;
function ppFotograma(ahora) {
  requestAnimationFrame(ppFotograma);
  const real = (ahora - PP_ULT) / 1000 || 0.016, dt = Math.min(0.05, real); PP_ULT = ahora;   // la cortinilla va por reloj (`real`, tarea #181)
  const t = ahora / 1000, c = PP_CTX;
  ppMusicaBucle(); ppAdnMira(); PP_RENDIMIENTO.mira(ahora);   // la fila de pegatinas del duelo (js/modos/duelo/duelo-adornos.js) y los fps de cada nivel, duelo o memoria (js/comun/partida/rendimiento-partida.js)
  c.setTransform(PP_V.sc * PP_V.dpr, 0, 0, PP_V.sc * PP_V.dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  PP_MEDIDOR.empieza();   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js): cada fotograma empieza a contar aquí, pinte la pantalla que pinte
  if (PP_PANT.actual === 'sala' && PP_P && PP_P.T) { if (ppFotogramaSala(c, t, dt, real)) return; }
  else if (PP_PANT.actual === 'mapa' && PP_P) ppPintaMapa(c, t);
  else if (PP_PANT.actual === 'duelo' && PP_DUELO) ppFotogramaDuelo(c, t, dt, real);
  else if (PP_PANT.actual === 'memoria' && PP_MEM) { if (!PP_PANT.pausa) { ppFxAvanza(dt); if (!PP_LOLA.actual) ppMemAvanza(dt); } ppPintaMemoria(c, t); }   // la melodía espera a que Lola acabe de explicar
  else if (PP_PANT.actual === 'raid') PP_RAID_PANTALLA.pinta(c, t, dt);   // la raid entre todos (js/modos/raid/adaptadores/pantalla.js, tarea 448)
  else ppPintaPortada(c, t, dt);
}
// un fotograma de la sala de un nivel: avanza (si no hay pausa) y pinta; la cortinilla de jefe va encima (js/comun/dibujo/pintar-cortinilla.js) y el
// medidor DEV cuenta su parte (js/comun/dibujo/medidor-partes.js). true si la tapa de la victoria se queda con el fotograma
function ppFotogramaSala(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppVictoriaReloj(PP_P.T, dt); ppDcReloj(PP_P.T, dt); }   // la barra de estrellas del duelo (js/comun/nim/duelo-cruz.js)
  if (ppVictoriaTapa()) return true;
  ppPintaSala(c, t);
  if (PP_MEDIDOR.pinta('cortinilla')) ppPintaCortinilla(c, t);
  PP_MEDIDOR.marca('cortinilla');
  return false;
}
// un fotograma del duelo contra el CEO de la portada (js/modos/duelo/duelo.js), con su cortinilla encima
function ppFotogramaDuelo(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppAdnAvanza(dt); }
  ppPintaDuelo(c, t);
  if (PP_MEDIDOR.pinta('cortinilla')) ppPintaCortinilla(c, t);
  PP_MEDIDOR.marca('cortinilla');
}
// el mundo cuyos dibujos pinta la pantalla de ahora (null si no es de un mundo): lo que mira PP_CARGA.vigila
function ppMundoEnPantalla() {
  const p = PP_PANT.actual;
  if (p === 'sala' && PP_P && PP_P.T && PP_P.T.d) return PP_P.T.d.mundo;
  if (p === 'mapa') return PP_MAPA.m;
  return p === 'memoria' && PP_MEM ? PP_MEM.mundo : null;
}
function ppArranque() {
  const salio = ppRevisaDentro();   // si se cerró el juego a media partida (después de tocar), se pierde ese corazón
  const imagenes = PP_CARGA.arranca();   // la primera tanda de dibujos, que ya va en marcha desde js/comun/partida/carga-dibujos.js; la segunda sigue por detrás (tarea 153)
  ppAjusta();
  window.addEventListener('resize', ppAjusta);
  if (typeof hook === 'function') hook('ahorro', ppAjusta);   // «Ahorro de batería» en caliente: el lienzo se rehace con su densidad
  $pp('#pp-jugar').onclick = () => ppEmpieza(false);
  $pp('#pp-seguir').onclick = () => ppEmpieza(true);
  $pp('#pp-duelo').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('duelos')) return; PP_P = null; ppVentanaDuelos(); };   // CEO, amigo o al azar (js/modos/duelo/pvp.js)
  $pp('#pp-memoria').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('memoria')) return; PP_P = null; ppEligeMemoria(); };   // antes de jugar, el mundo y la dificultad (js/modos/memoria/memoria-elige.js, tarea #141)
  $pp('#pp-cort-jugar').onclick = ppCortPulsa;
  $pp('#pp-listo').onclick = () => { if (ppCortActiva()) return; play('select'); if (PP_PANT.actual === 'sala') ppNimListo(); else ppDueloListo(); };
  $pp('#pp-lola-vale').onclick = () => { play('select'); ppLolaSiguiente(); };
  $pp('#pp-lola-saltar').onclick = () => { play('select'); ppLolaSalta(); };   // «Saltar»: sin consejos (js/comun/pantallas/lola.js)
  PP_UI.addEventListener('pointerdown', e => { if (e.target === PP_UI) ppLolaSacude(); });   // un toque en lo oscuro (la capa de css/lola.css): ¡VALE! salta (tarea #248)
  $pp('#pp-pausa').onclick = () => { play('select'); ppPausa(); };
  $pp('#pp-tienda').onclick = () => { ppCargaSonidos(); play('select'); ppTienda(null, 'ofertas'); };
  $pp('#pp-opciones').onclick = () => { ppCargaSonidos(); play('select'); ppOpciones(); };
  $pp('#pp-ranking').onclick = () => { ppCargaSonidos(); play('select'); if (ppPrimerosToca('ranking')) ppVentanaRanking(); };   // js/comun/amigos/ranking.js
  $pp('#pp-perfil').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('perfil')) return; PP_SRV.arranca(); ppVentanaPerfil(); };   // js/comun/coleccion/pantalla-perfil.js
  $pp('#pp-amigos').onclick = () => { ppCargaSonidos(); play('select'); ppAmigosAbre(); };   // js/comun/amigos/pantalla-amigos-ventana.js (tarea #145)
  $pp('#pp-companeros').onclick = () => { ppCargaSonidos(); play('select'); ppVentanaCompaneros('album'); };   // js/comun/coleccion/pantalla-album.js (tarea #142)
  setTimeout(() => { ppPerfilBoton(); ppCompanerosBoton(); ppAmigosBoton(); if (PP_PANT.actual === 'titulo') ppPrimerosPortada(); PP_SRV.arranca(); }, 2500);   // con los flags ya leídos: los botones PERFIL, COMPAÑEROS y AMIGOS y el monedero de perlas del servidor (tareas #41 y #142)
  setTimeout(ppSubeMarcas, 3000);   // lo que aún no esté en el ranking mundial
  if (typeof SALAS !== 'undefined' && SALAS.codigoUrl()) setTimeout(() => ppPvpEntraCodigo(SALAS.codigoUrl()), 1500);   // un enlace de reto de un amigo
  ppCorazonEnlaceArranca();   // un enlace de corazón de un amigo (?corazon=, js/comun/amigos/pantalla-corazones-enlace.js)
  ppAmigosEnlaceArranca();   // un enlace de amigo (?amigo=, js/comun/amigos/pantalla-amigos-regalos.js)
  PP_RAID_CAMINO.enlaceArranca();   // un enlace de la raid (?raid=1, js/modos/raid/adaptadores/camino.js)
  ppIrA('titulo');
  // la portada sale cuando ha llegado la primera tanda de dibujos (portada, camino y el mundo del jugador), sin tope de tiempo: hasta entonces
  // la tapa la splash de core (esperaListo en index.html, ADR 091), y así no asoman los de repuesto del primer boceto. Si alguno no llega ni
  // al segundo intento, la splash se queda con «No se ha podido cargar» y su botón «Reintentar» (tarea #130). El resto de dibujos llega por
  // detrás y quien los necesita espera con su aviso (ADR 262)
  PP_ESCENARIO.style.visibility = 'hidden';
  imagenes.then(faltan => {
    PP_ESCENARIO.style.visibility = ''; const carga = $pp('#carga'); if (carga) carga.remove();
    if (!faltan.length) NUCLEO.listo();
    if (salio) ppVentanaSalioAMedias();   // y se dice por qué falta un corazón (tarea #185)
    else if (faltan.length && typeof SPLASH !== 'undefined') SPLASH.falla('pop/img-liso/' + faltan[0] + '.png');
  });
  requestAnimationFrame(ppFotograma);
  setInterval(() => PP_CARGA.vigila(ppMundoEnPantalla()), 200);   // la red de js/comun/partida/carga-dibujos.js: un mundo sin sus dibujos no se enseña
  setInterval(() => { if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) { ppPintaLateral(); ppPintaCaminoAyudas(); } }, 1000);   // los relojes de las ofertas y cuántas ayudas tienes
  setInterval(ppBuzonVigila, 5000);   // el buzón de corazones de los amigos: al llegar al camino y cada minuto (js/comun/amigos/pantalla-buzon.js)
  setInterval(ppAmigosVigila, 5000);   // la pestaña Amigos: en la portada o el camino, al llegar y cada 45 s (js/comun/amigos/pantalla-amigos.js)
}
ppArranque();
PP_BANCO.arranca();   // la prueba de rendimiento (?banco=1&nube=0) o su resultado pendiente (js/dev/banco-juego.js, tarea 404)
