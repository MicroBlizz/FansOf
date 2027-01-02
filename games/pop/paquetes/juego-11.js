// Fans Of · paquete games/pop/paquetes/juego-11.js (construir, ADR 276): 47 archivos; la tabla de líneas va en games/pop/paquetes/juego-11.js.lineas.json
// Fans of Pop · FICHA DEL AMIGO, la tarjeta (tarea 522, reporte 113; boceto «tarjeta de jugador» elegido por Pepins): al tocar a un amigo y pulsar PERFIL se abre
// su tarjeta: su panel de perfil como en el VS (marco, postal, personaje y apodo; tarea 576), pastillas de estrellas (o puntos) y días seguidos, barras «gominola» de mundos y de compañeros, y CORAZÓN y RETAR como en su hoja. Los datos los pide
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
// estilo «gominola» (Pepins, 11-12-2026, tarea 576): una pastilla con su icono y su cifra, y una barra gordita a rayas de caramelo
// con el icono a la izquierda y la cifra dentro. `clase` pone los colores (css/amigos.css)
function ppAmFichaPastilla(icono, n, rotulo, clase) {
  const p = ppAmEl('span', 'pp-amf-chip ' + clase);
  p.insertAdjacentHTML('afterbegin', ppIcono(icono, 34));
  p.append(ppAmEl('b', '', String(n)), ppAmEl('small', '', rotulo));
  return p;
}
function ppAmFichaBarra(titulo, n, total, icono, clase) {
  const b = ppAmEl('div', 'pp-amf-caja ' + clase), ico = ppAmEl('span', 'pp-amf-ico'), tubo = ppAmEl('div', 'pp-amf-barra'), relleno = ppAmEl('i', '');
  ico.appendChild(icono);
  relleno.style.width = PP_AMIGO_FICHA.porcentaje(n, total) + '%';
  tubo.append(relleno, ppAmEl('small', 'pp-amf-rotulo', tr('{t} {n} / {total}', { t: titulo, n, total })));
  b.append(ico, tubo);
  return b;
}
function ppAmFichaPinta(t, f, a) {
  t.appendChild(ppPerfilLienzo(f.perfil, f.nombre));   // su tarjeta como en el VS, con su nombre (tarea 576)
  if (!f.cifras) { t.appendChild(ppAmEl('p', 'pp-sub', tr('Todavía no ha subido sus cifras. Le saldrán cuando juegue con la última versión.'))); if (a) t.appendChild(ppAmHojaBotones(a, true)); return; }
  const chips = ppAmEl('div', 'pp-amf-chips');
  chips.append(ppAmFichaPastilla('i-estrella', f.puntos, tr('puntos'), 'pp-amf-oro'),
    ppAmFichaPastilla('i-racha', f.dias, tr('días seguidos'), 'pp-amf-naranja'));
  const planeta = document.createElement('span'); planeta.innerHTML = ppIcono('i-planeta', 36, '#7ec8ff');
  t.appendChild(chips);
  t.append(ppAmFichaBarra(tr('Mundos'), Math.min(PP_MUNDOS.length, f.mundo + 1), PP_MUNDOS.length, planeta.firstElementChild, 'pp-amf-celeste'),
    ppAmFichaBarra(tr('Compañeros'), f.companeros, PP_SLIME_IDS.length, ppCompMini('bunny', 36), 'pp-amf-rosa'));
  if (a) t.appendChild(ppAmHojaBotones(a, true));
  if (a && ppEsPruebas()) t.appendChild(ppBoton(tr('VER SU CASITA'), 'pp-btn2 pp-casa-pon pp-casa-regalito', () => ppCasitaVisita(a)));
}
// abre la tarjeta del amigo de ese código; mientras llega, un «un momento»; si falla, su frase amable
function ppAmFichaAbre(a) {
  const t = ppAbre(`<h2>${tr('Perfil')}</h2>`);
  t.classList.add('pp-am', 'pp-amf');
  t.appendChild(ppAmEl('p', 'pp-sub', tr('Un momento…')));
  ppBotonVolver(t, ppVentanaAmigos, { tema: 'amigos' });
  const mio = ++PP_AM_FICHA.pedido;   // si se cierra o se abre otra ventana antes de que llegue, la respuesta no pinta nada
  const vigente = () => mio === PP_AM_FICHA.pedido && t.isConnected && !!t.querySelector('.pp-sub');
  PP_AMIGOS_SRV.ficha(a.codigo).then(r => {
    if (!vigente()) return;
    if (!r.ok) { t.querySelector('.pp-sub').remove(); t.appendChild(ppAmEl('p', 'pp-am-aviso', ppAmAviso(r.motivo))); return; }
    // su panel de perfil lleva un fondo que solo se sabe ahora: se espera solo por ese (js/comun/partida/carga-dibujos.js)
    PP_CARGA.cuando(PP_CARGA.deFondos([PP_PERFIL.fondoDe(r.perfil, PP_MI.cat)]), () => {
      if (!vigente()) return;
      t.querySelector('.pp-sub').remove();
      ppAmFichaPinta(t, r, ppAmAmigoDe(a.codigo));
    });
  });
}

;
// Fans of Pop · «TE HA ADELANTADO UN AMIGO», el cartel del camino (adaptador; tarea 384, ADR 224; forma A elegida por Pepins).
// · ppAdelantoRevisa(latido): lo llama ppAmigosLatido con cada latido bueno. Compara con la foto guardada (SAVE.amigosFoto) usando las reglas
//   (js/comun/amigos/amigos-adelanta.js). Sin adelanto, guarda la foto nueva. Con uno, lo deja esperando hasta que se vea en el camino; desde ese momento y
//   hasta cerrar Pop la foto ya no cambia, así que los adelantos de después salen la próxima vez que se abra (uno por sesión).
// · ppPintaAdelanto(c, t): lo llama ppPintaMapa al final de cada fotograma. En el modo fácil del camino baja el cartel arriba (cara del amigo,
//   «Ana te ha adelantado», por dónde va y JUGAR), se queda 6 s y se va solo; tocarlo lo cierra y JUGAR abre tu nivel. Al salir guarda la foto.
'use strict';
const PP_ADELANTO_CFG = Object.freeze({ dura: 6, baja: 0.35, cara: 64 });   // su sitio, en el camino (ppCamino().adelanto)
// pendiente: { amigo, foto } esperando al camino; visto: ya salió en esta sesión; desde: t del primer fotograma en pantalla
const PP_ADELANTO = { pendiente: null, visto: false, desde: null, cerrado: false };
function ppAdelantoRevisa(latido) {
  const A = PP_ADELANTO;
  if (!latido || !latido.ok || A.pendiente || A.visto) return;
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
  const K = PP_ADELANTO_CFG, S = ppCamino().adelanto, cy = y + S.h / 2;
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(S.x, y, S.w, S.h, 26); c.fill();
  c.lineWidth = 5; c.strokeStyle = '#ff5fa8'; c.stroke();
  c.drawImage(ppAmigosMapaCara(ppAmigosMapaPersonaje(a)), S.x + 14, cy - K.cara / 2, K.cara, K.cara);
  const r = PP_AMIGOS_REGLAS.rotuloNivel(a), ancho = 260, tx = S.x + 14 + K.cara + 12 + ancho / 2;
  ppTextoCabe(c, tr('{nombre} te ha adelantado', { nombre: a.nombre || tr('Un amigo') }), tx, cy - 16, 26, ancho, '#c43a84', '#fff');
  ppTextoCabe(c, tr('Va por el mundo {m} · nivel {n}', { m: r.mundo, n: r.nivel }), tx, cy + 18, 20, ancho, '#7a1f4f', '#fff');
  const bx = S.x + S.w - 72;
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
  return 'Vuelve al camino';
}
function ppPintaAdelanto(c, t) {
  const A = PP_ADELANTO, K = PP_ADELANTO_CFG;
  if (!A.pendiente || A.cerrado || PP_MAPA.dif) return;
  // con una ventana encima (Amigos, tienda, presentación del mundo) espera: si no, se gastaría sin verse
  if (!A.visto && (!$pp('#pp-modal').hidden || ppPresentaAbierta())) return;
  if (!A.visto) ppAdelantoVisto(t);
  const pasado = t - A.desde;
  if (pasado >= K.dura) { A.cerrado = true; return; }
  const b = ppAdelantoBajada(pasado), S = ppCamino().adelanto;
  const y = S.y - (1 - b) * (S.y + S.h + 10);
  const jugar = ppAdelantoDibuja(c, A.pendiente.amigo, y);
  // van delante de los del mapa: el primero que toca el dedo gana (ppMapaArriba)
  PP_BOTONES_MAPA.unshift(
    { caja: [jugar.x - 56, jugar.y - 26, 112, 52], f: () => { A.cerrado = true; ppEntra(); } },
    { caja: [S.x, y, S.w, S.h], f: () => { A.cerrado = true; } });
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
// · ppPrimerosVe(cosa): si se ve ya (duelos, memoria, pase, hucha…). Lo cerrado se pinta apagado, con candado y «Nivel N» (o el hecho que lo abre).
// · ppPrimerosEstreno(): al llegar al camino, Lola estrena lo que se acaba de abrir y da su regalito (una sola cosa cada vez).
'use strict';
// la situación de la partida para las reglas
function ppPrimeros() {
  const run = PP_P || (SAVE.run && SAVE.run.v === 2 ? SAVE.run : null);
  return { nueva: SAVE.primeros === 'nueva', nivel: ppAvancePrimeros(run ? run.nivel : 0, run), jefeJardin: ppAvanceJardin(run) };   // con el flag, pasado el tramo, los ganados en cualquier dificultad (tarea 809)
}
// lo ya estrenado sigue abierto aunque se empiece de nuevo (EMPEZAR DE NUEVO vuelve el camino al nivel 1)
const ppPrimerosVe = cosa => PP_PRIMEROS.abierto(PP_CFG.primeros, cosa, ppPrimeros()) || !!(SAVE.estrenos || {})[cosa];
// el nivel g que se está jugando en el camino normal (null fuera de un nivel)
const ppPrimerosG = () => (PP_P && PP_P.T && PP_P.T.d && !PP_P.T.d.dif ? PP_P.T.d.g : null);
// el nivel que se está jugando: ¿quedarse sin toques, perder o salir a medias es gratis? (niveles 1 a 3, aún sin ganar: tarea 406; y el
// jefe tutorial del duelo, en cualquier partida: js/comun/nim/primer-jefe.js)
const ppPrimerosGratis = () => { const d = PP_P && PP_P.T && PP_P.T.d; return !!d && (!!d.guiado || PP_PRIMEROS.sinCorazon(PP_CFG.primeros, ppPrimeros(), d.g, d.dif)); };
// ¿la barra de ayudas sale en el nivel T? (los duelos, siempre)
const ppPrimerosAyudas = T => !T.d || PP_PRIMEROS.verAyudas(PP_CFG.primeros, ppPrimeros(), T.d.dif ? null : T.d.g, !!T.nim);
// ¿la explicación k de Lola espera a un nivel más adelante?
const ppPrimerosEspera = k => PP_PRIMEROS.tutoEspera(PP_CFG.primeros, ppPrimeros(), k, ppPrimerosG());
// ¿el consejo k espera a que lleves más niveles ganados? (tarea 684: un globo por nivel en los niveles 1 a 3)
const ppPrimerosDespues = k => PP_PRIMEROS.despues(PP_CFG.primeros, ppPrimeros(), k);
// ¿la victoria del nivel T es la corta? (tarea 684; T.antes.nuevo lo apunta ppSalaHecha: si esta victoria hizo avanzar el camino)
const ppPrimerosCorta = T => !!(T && T.d && T.antes) && PP_PRIMEROS.victoriaCorta(PP_CFG.primeros, ppPrimeros(), T.d.g, T.d.dif, T.antes.nuevo);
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
// lo que no va por nivel: el rótulo del candado y lo que dice Lola (claves de tr)
const PP_PRIMEROS_TRAS = Object.freeze({ jefeJardin: { rotulo: 'Jefe Jardín', aviso: '¡Eso se abre al ganar al jefe del Jardín! Sigue jugando.' } });
function ppPrimerosCandado(b, cosa) {
  const tras = PP_PRIMEROS_TRAS[PP_PRIMEROS.condicion(PP_CFG.primeros, cosa)], cerrado = !ppPrimerosVe(cosa);
  b.classList.toggle('pp-cerrado', cerrado);
  b.classList.toggle('pp-nuevo', !cerrado && (SAVE.estrenos || {})[cosa] === 1);   // estrenado y aún sin tocar: con la manita
  b.querySelectorAll('.pp-candado').forEach(e => e.remove());
  if (cerrado) b.insertAdjacentHTML('beforeend', `<span class="pp-candado"><i></i>${tras ? tr(tras.rotulo) : tr('Nivel {n}', { n: PP_PRIMEROS.nivelDe(PP_CFG.primeros, cosa) })}</span>`);
  return cerrado;
}
// la portada: lo que aún no toca, apagado (lo llama ppIrA('titulo'))
function ppPrimerosPortada() {
  for (const [cosa, sel] of Object.entries(PP_PRIMEROS_PORTADA)) { const b = $pp(sel); if (b) ppPrimerosCandado(b, cosa); }
}
// al tocar algo cerrado, Lola dice cuándo se abre; al tocar algo recién estrenado, se le quita la manita. Devuelve si se puede usar.
function ppPrimerosToca(cosa) {
  if (!ppPrimerosVe(cosa)) {
    const tras = PP_PRIMEROS_TRAS[PP_PRIMEROS.condicion(PP_CFG.primeros, cosa)];
    ppLolaDice(tras ? tr(tras.aviso) : tr('¡Eso se abre al pasar el nivel {n}! Sigue jugando.', { n: PP_PRIMEROS.nivelDe(PP_CFG.primeros, cosa) }));
    return false;
  }
  if ((SAVE.estrenos || {})[cosa] === 1) { SAVE.estrenos[cosa] = 2; ppGuarda(); }
  return true;
}
// un botón del lateral del camino: abierto, como siempre; cerrado, apagado con candado y su nivel
// lo cerrado que no es lo siguiente se esconde (tarea 686): ppPintaLateral lo quita antes de plegar. Un menor no tiene hucha (tarea #254)
const ppPrimerosEnLado = cosa => ppPrimerosHay(cosa) && !(cosa === 'hucha' && ppVentaCerrada());
function ppPrimerosLado(b, cosa) {
  b.hidden = !PP_PRIMEROS.asoma(PP_CFG.primeros, ppPrimeros(), cosa, SAVE.estrenos, ppPrimerosEnLado);
  const abre = b.onclick;
  b.onclick = ppPrimerosCandado(b, cosa) ? () => { play('select'); ppPrimerosToca(cosa); } : () => { if (ppPrimerosToca(cosa)) { b.classList.remove('pp-nuevo'); if (abre) abre(); } };
  return b;
}

/* ---------- el estreno ---------- */
// Lola dice algo ya traducido, por encima de lo que haya. Se va sola (tarea 813) salvo con `boton`: un aviso que hay que leer (sin espacio)
function ppLolaDice(texto, boton = false) {
  const frase = { t: texto, ya: true, encima: true, boton };
  PP_LOLA.cola.push(frase);
  if (!PP_LOLA.actual) ppLolaSiguiente();
  return frase;
}
// al llegar al camino: estrena lo que toque (una sola cosa). Devuelve true si ya ha salido algo (y no debe salir otra ventana).
function ppPrimerosEstreno() {
  const p = ppPrimeros(), cfg = PP_CFG.primeros;
  SAVE.estrenos = SAVE.estrenos || {};
  let cosa, r = null;
  // lo que se estrena con su propia ventana (regalo, oferta) o con la llegada del equipo se apunta sin más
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
  const desde = ppPrimerosRect(80, PP_V.H - 84 - (parseFloat(PP_UI.style.getPropertyValue('--pp-lola-suelo')) || 26), 56);   // de donde estaba Lola (abajo a la izquierda): al pulsar ¡VALE! ya se ha ido
  const ayuda = Object.keys(premio.ayudas || {})[0], hasta = ayuda ? ppPrimerosRect(ppCamino().premioAyuda.x, ppCamino().premioAyuda.y, 60) : ppPrimerosRect(cuenta.x, cuenta.y, 34);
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
// ventana de cuenta de core (window.pedirCuenta). Solo con cuenta de core activa (CUENTA.activa).
// · ppCuentaAlEstrenar(): al llegar al camino tras un estreno de Lola, espera a que Lola acabe y, si toca, enseña la invitación.
// · ppCuentaAlLlegar(): al llegar al camino sin estreno, enseña la invitación si toca.
// · hook 'compra-exige-cuenta' (core, MONEDAS.compraReal): un invitado no compra hasta tener cuenta. Al volver de Google o del email se retoma.
'use strict';
// la situación para las reglas
function ppCuenta() {
  const hay = typeof CUENTA !== 'undefined';
  return { activo: hay && !!CUENTA.activa, invitado: hay && !!CUENTA.invitado, nivel: ppPrimeros().nivel, visto: SAVE.cuentaInv || 0 };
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
// cada pegatina cae en un sitio al azar del lado del rival (PP_ADORNOS.destino; reporte 88)
function ppAdnVuela(id, lado) {
  const d = PP_MI.dato('pegatina', id); if (!d) return;
  PP_ADN.vuelan.push({ d, lado, t: 0, a: PP_ADORNOS.destino(lado, Math.random(), Math.random(), PP_V.H) });
}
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
// la pegatina sale de su lado (la tuya desde tu fila, la del rival desde su cara), llega a su sitio (v.a) grande, tiembla un poco y se va
function ppAdnPintaVuelo(c, v) {
  const k = Math.min(1, v.t / 0.35), fuera = Math.max(0, (v.t - 1.4) / 0.4), H = PP_V.H;
  const x0 = v.lado < 0 ? 270 : 400, y0 = v.lado < 0 ? H - 70 : 88, x1 = v.a.x, y1 = v.a.y;
  c.save(); c.globalAlpha = 1 - fuera;
  c.translate(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 70);
  c.rotate(v.lado * 0.2 * (1 - k) + Math.sin(v.t * 9) * 0.06 * (1 - fuera));
  ppPfPegatina(c, v.d, 0, 0, 56 + 104 * k + 20 * fuera);   // con el dibujo de repuesto si aún no tiene el de Yoshi (js/comun/coleccion/pintar-perfil.js)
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
  { v: '0.6.25', real: ["<b>MENÚ MÁS LIMPIO</b>: los botones del menú van sueltos y bien alineados, sin el marco blanco de detrás."], joke: ["Microblizz ha quitado el marco del menú y Phony lo ha colgado en su despacho con una foto suya."] },
  { v: '0.6.24', real: ["<b>DUELOS MÁS ÁGILES</b>: si ya no te queda otra burbuja que tocar, el turno pasa solo, sin pulsar ¡LISTO!"], joke: ["Microblizz ha quitado un botón que sobraba y Phony ha escondido el suyo por si acaso."] },
  { v: '0.6.23', real: ["<b>MÁS MUNDO DE NIEVE</b>: hasta el 17 de enero, ahora con Difícil y Pesadilla, el CEO Papá Noel y regalos nuevos.", "<b>BOLA DE NIEVE</b>: el Muñeco de Nieve canta, lanza su bola y hace pop en 4 burbujas juntas."], joke: ["Microblizz ha disfrazado al jefe de Papá Noel y Phony le ha pedido un aumento de regalo."] },
  { v: '0.6.22', real: ["<b>UN COMIENZO MÁS TRANQUILO</b>: en Fácil solo hay duelos con los jefes, y Lola te guía en el primero.", "<b>TU EQUIPO</b>: gana al jefe del Jardín y llegan El Becario, CrazyBunny y el Cofre."], joke: ["Microblizz ha dejado un solo jefe por mundo y Phony ha preguntado si se puede hacer lo mismo en la oficina."] },
  { v: '0.6.21', real: ["<b>LA PORTADA, TAMBIÉN A LO ANCHO</b>: en el ordenador y en la tableta tumbada, la portada ya llena la pantalla, con el menú a un lado y el pop-it grande para trastear."], joke: ["Microblizz ha estirado la portada y Phony ha pedido que le estiren también el fin de semana."] },
  { v: '0.6.20', real: ["<b>POP EN PANTALLA GRANDE</b>: en el ordenador y en la tableta tumbada, el camino, los niveles, los duelos y los jefes llenan la pantalla. Con ratón y teclado: la rueda y las flechas recorren el camino y Escape pausa.", "<b>LOLA TE ENSEÑA LAS AYUDAS</b>: una práctica corta con el martillo, la bomba, los toques extra, la pista y deshacer, y te regala una al acabar.", "<b>FOTO DE VICTORIA</b>: al ganar un nivel, comparte tu foto con el marco del mundo."], joke: ["Microblizz ha tumbado la pantalla para que quepa todo y Phony lleva la mañana trabajando de lado."] },
  { v: '0.6.19', real: ["<b>MUNDO DE NIEVE</b>: ha llegado la Navidad hasta el 6 de enero. Toca el copo del camino y juega 12 niveles nevados con sus villancicos al hacer pop.", "<b>PREMIOS DE NAVIDAD</b>: junta copos y gana el Muñeco de Nieve, el marco de acebo y la pegatina de duende."], joke: ["Microblizz ha puesto un muñeco de nieve en la oficina y Phony le ha prestado su bufanda."] },
  { v: '0.6.18', real: ["<b>MUNDO PÍXEL</b>: la tercera región ya está abierta para todos. Al quedarte sin toques sale un «¿CONTINUAR?» de recreativa con cuenta atrás, y al perder Lola te recomienda el compañero que mejor te ayuda.", "<b>ESPACIO PROFUNDO</b>: jefes nuevos con planetas y gemelas, y tableros más llenos. El mundo 32 tiene su planeta con anillos.", "<b>AGENDA DE LOLA</b>: da regalos al completar páginas, y en el perfil de tus amigos ves su marco y su postal.", "<b>MÁS BONITO</b>: la camaleona y el aspa de hielo con dibujo nuevo, y el globo de Lola ya no tapa el título ni la X de la tienda."], joke: ["Phony ha pedido anillos para el planeta del mundo 32 y Microblizz le ha dicho que esos eran de otro mundo."] },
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
  // tarea 835: todos menos los místicos, el mítico y el Panda, con las páginas sin cobrar, para recoger cada premio como un jugador (Pepins, 12-12-2026)
  albumListo: () => ppColeGuarda(PP_COLE.albumParaRecoger(ppCole())),
  misticosLlenos: () => PP_MIS.gana(PP_MIS.tengo()),   // la barra de todos los místicos que tienes, llena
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
  atajos: [ppDevAtajo('Abrir todos los mundos', ppDevAcc.mundos), ppDevAtajo('Compañeros al máximo', ppDevAcc.companeros), ppDevAtajo('Álbum listo para recoger', ppDevAcc.albumListo)],
  pinta(caja) {
    const pinta = () => {
      caja.innerHTML = '';
      ppDevBotones(caja, [
        [['Abrir todos los mundos', ppDevAcc.mundos], ['Abrir todas las pesadillas', ppDevPesadillas]],   // Pepins, 26-11-2026
        [[(SAVE.devCopiaCamino ? '● ' : '') + tr('Ponerme en el jefe del Jardín'), ppDevAlJefe], ['Devolver mi partida', ppDevDevuelve]],
        [['Burbuja arcoíris: compañero nuevo', () => ppDevBurbuja(true)], ['Burbuja arcoíris: repetido', () => ppDevBurbuja(false)]],   // tarea #329: para probar el duelo por un escondido
        [['Todos los compañeros al máximo', ppDevAcc.companeros]],
        [['Nivel dorado hoy', () => PP_DORADO.fuerza()]],   // tarea 966: aunque hoy no tocara
        [['Excursión: que vuelva ya', () => PP_EXCURSION.fuerza()], ['Excursión: segunda plaza (sí o no)', PP_EXCURSION.fuerzaPlazas]],   // tareas 960 y 978
        [['Álbum listo para recoger', ppDevAcc.albumListo], ['Místicos con la barra llena', ppDevAcc.misticosLlenos]],   // tarea 835
        [[(PP_YOSHI.probando() ? '● ' : '') + tr('Ver el camino en píxeles (prueba)'), ppDevCaminoPixel]],   // tarea 584: la región 3 «Mundo Píxel»
      ], () => pinta());
    };
    pinta();
  } }, { titulo: 'Prácticas', resumen: () => `${PP_PRACTICAS_DATOS.lista.length + PP_PRACTICAS_AYUDAS.lista.length} ${tr('prácticas')}`, pinta(caja) {
    // una por botón: la abre ya (sin mirar récords ni el flag) y al acabar entra en su primer nivel enlazado (js/comun/practicas/practica-juego.js)
    const abre = id => () => {
      if (PP_P && PP_P.T) return tr('Sal antes del nivel');
      if (!PP_P && !ppSigueCamino()) ppNuevaRuta();
      const panel = document.getElementById('dev-panel'); if (panel) panel.hidden = true;
      PP_PRACTICA.abre(id); return '';
    };
    ppDevBotones(caja, [...PP_PRACTICAS_DATOS.lista, ...PP_PRACTICAS_AYUDAS.lista].map(p => [[p.titulo, abre(p.id)]]));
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
} }, { titulo: 'Mundo de Nieve (evento)', pinta(caja) {
  // mueve SAVE.evento y la hora del evento (la misma que la de la feria, ppFeriaAhora); el dominio no se toca (js/comun/evento/evento-juego.js, tarea 857)
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#9fd4e6' });
  const pinta = () => { estado.textContent = `${ppFeriaAhora().toLocaleString()} · ${tr('copos')} ${SAVE.evento && SAVE.evento.estado ? SAVE.evento.estado.copos : '-'}`; };
  const d = document.createElement('div'); d.className = 'fila';
  const boton = (txt, f) => d.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: () => { f(); ppGuarda(); ppRefrescaTodo(); pinta(); if (PP_PANT.actual === 'mapa') ppEventoAlLlegar(); } }));
  boton('Evento: +10 copos', ppEventoDevCopos);
  boton('Evento: borrar', () => { SAVE.evento = null; });
  boton('Evento: cerrar hoy', () => ppEventoDevHora(1));
  boton('Hora real', () => { SAVE.devFeria = 0; });
  caja.append(estado, d); pinta();
} }];
// la burbuja arcoíris sale en el próximo nivel normal con un compañero escondido que falta (o con un repetido); js/comun/coleccion/escondidos-juego.js
function ppDevBurbuja(nuevo) {
  const tiene = ppCole().tiene, id = nuevo ? PP_ESC.ids().find(x => !(x in tiene)) : Object.keys(tiene)[0];
  if (!id) return tr('Ya tienes todos los escondidos');
  ppEscGuardado().pend = { sale: true, az: [0, 0.5, 0.5], dev: id };
  const { mundo, l } = PP_ESC.DESDE;
  return `${tr('En el próximo nivel normal desde {m} {n} (no tutorial ni duelo) sale', { m: tr(PP_MUNDOS[mundo].nombre), n: l })} ${id}`;
}
// pone la hora del evento a las 12:00 de su último día más `dias` (0: a punto de cerrar; 1: ya cerrado, para ver la entrega sola) y, con `dias` null, en medio del evento
function ppEventoDevHora(dias) {
  const e = PP_EVENTO.EVENTOS[0], f = e.hasta, hoy = new Date();
  SAVE.devFeria = (dias === null ? new Date(e.desde[0], e.desde[1] - 1, e.desde[2] + 2, 12) : new Date(f[0], f[1] - 1, f[2] + dias, 12)) - hoy;
}
// suma 10 copos; si el evento no está abierto (hoy aún no, o ya cerró), mueve antes la hora al segundo día del evento
function ppEventoDevCopos() {
  if (!ppEventoAlDia().abierta) { ppEventoDevHora(null); ppEventoAlDia(); }
  const r = PP_EVENTO.suma(SAVE.evento.estado, 10);
  if (r.ok) SAVE.evento.estado = r.estado;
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
// pinta el camino que estés viendo con el arte en píxeles de un mundo de la región 3 (js/comun/dibujo/yoshi-nuevo.js); cada toque pasa
// al siguiente mundo píxel y, tras el último, vuelve al camino de siempre
function ppDevCaminoPixel() {
  const lista = PP_YOSHI.pixeles, i = lista.indexOf(PP_YOSHI.probando());
  PP_YOSHI.probar(i + 1 < lista.length ? lista[i + 1] : null);
  return PP_YOSHI.probando() ? tr('Ve al camino: sale con el arte en píxeles') : tr('Camino de siempre');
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
// Fans of Pop · RAID, los TIPOS de trozo (dominio puro, tarea 626, reglas 2; Pepins 05-12-2026; docs/pop/tarea-626/diseno.md): cada trozo de 32x32 es
// normal, nata (la doble de hoy), caramelo (3 pops), pinchos (el toque cuesta 2), cristal (los objetos no le hacen nada) o, con reglas 3 (tarea 656), hielo
// (las vecinas de un toque no lo revientan; las ayudas sí). Sin reloj, azar, SAVE ni DOM.
// Depende de PP_RAID_TABLERO, PP_RAID_COFRES y PP_RAID_DOBLES (se cargan antes). ALGORITMO EXACTO (el servidor lo repite en _pop_raid_tipo):
//  1) códigos: 0 normal, 1 nata, 2 caramelo, 3 pinchos, 4 cristal, 5 hielo;
//  2) la nata sale de PP_RAID_DOBLES.zonas(semilla, cfgRaid.dobles.cada), sin tocar nada. Con reglas < 2 solo hay normal y nata;
//  3) con reglas 2: sig = mulberry32((semilla ^ 0x626) | 0); por cada trozo de 0 a 255 en orden se saca UN número n (también en los de nata);
//     si el trozo NO es nata, m = n mod cfgRaid.reglas2.tipos.cada (9): m 0 caramelo, m 1 pinchos, m 2 cristal, el resto normal
//     (con reglas 3, además m 3 hielo: misma semilla y misma secuencia, así que los demás tipos no se mueven);
//  4) aguante de una casilla viva: nata 2 si no está tocada, si no 1; caramelo 3, luego 2 (tocada) y luego 1 (tocada y con grieta); el resto 1.
//     Las `grietas` son otro tablero de bits con el formato de PP_RAID_TABLERO (1 = segundo pop recibido); las `tocadas`, el de DOBLES.
//  5) pinchos: un toque con la casilla central en pinchos cuesta 2 toques del depósito (coste()); cristal: los pops de objetos no hacen nada;
//  6) hielo: aguanta 1 pop y su toque cuesta 1; cruz() quita de la cruz de un toque las vecinas de hielo (la tocada, si es de hielo, sí revienta);
//  7) con `sal` (PP_RAID_POPS.paraAplica) aplica() añade la CADENA de los pops salpicados (ver aplica).
'use strict';
const PP_RAID_TIPOS = (() => {
  const T = PP_RAID_TABLERO, D = PP_RAID_DOBLES;
  const NORMAL = 0, NATA = 1, CARAMELO = 2, PINCHOS = 3, CRISTAL = 4, HIELO = 5;
  const DESDE_M = [CARAMELO, PINCHOS, CRISTAL, HIELO];
  const CRUZ = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]];   // el toque de siempre: la casilla y sus 4 vecinas

  function zonas(semilla, reglas, cfgRaid) {
    const nata = D.zonas(semilla, cfgRaid.dobles.cada);
    if (!(reglas >= 2)) return nata;
    const cada = cfgRaid.reglas2.tipos.cada;
    if (!Number.isInteger(cada) || cada < 1) throw new Error('tipos: `cada` debe ser un entero de 1 o más');
    const sig = PP_RAID_COFRES.mulberry32((semilla ^ 0x626) | 0);
    const tipos = reglas >= 3 ? 4 : 3;   // con reglas 3, m 3 también es un tipo (el hielo)
    return Uint8Array.from(nata, v => {
      const m = sig() % cada;      // se saca siempre, también en los de nata
      return v === 1 ? NATA : (m < tipos ? DESDE_M[m] : NORMAL);
    });
  }
  // ¿esos trozos son exactamente uno de cada tipo especial? Con reglas < 3: nata, caramelo, pinchos y cristal, en cualquier orden. Con reglas 3: cuatro tipos
  // especiales distintos (de los cinco) que incluyen el hielo. La raid de prueba elige su semilla con esto para tener los tipos a la vista
  // (servidor-local.js y _pop_raid_prueba del SQL usan el mismo criterio)
  function unoDeCada(z, trozos, reglas) {
    const tipos = trozos.map(t => z[t]);
    if (tipos.length !== 4) return false;
    if (reglas >= 3) return new Set(tipos).size === 4 && tipos.includes(HIELO) && tipos.every(v => v >= NATA);
    const orden = [...tipos].sort();
    return [NATA, CARAMELO, PINCHOS, CRISTAL].every((v, i) => orden[i] === v);
  }
  const tipoEn = (z, x, y) => (T.dentro(x, y) ? z[T.trozoDe(x, y)] : NORMAL);
  function poner(t, x, y) {
    const b = T.bitDe(x, y);
    t[b >> 3] |= 1 << (b & 7);
  }
  // la cruz de un toque en (x, y) (las que caen dentro del tablero): la casilla y sus vecinas, menos las vecinas de hielo
  function cruz(z, x, y) {
    if (!T.dentro(x, y)) return [];
    return CRUZ.map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy], i) => T.dentro(cx, cy) && (i === 0 || tipoEn(z, cx, cy) !== HIELO));
  }
  const hay = (t, x, y) => T.viva(t, x, y);    // mismo formato de bits que las vivas

  function aguante(tab, toc, grie, z, x, y) {
    if (!T.viva(tab, x, y)) return 0;
    const tp = tipoEn(z, x, y);
    if (tp === NATA) return hay(toc, x, y) ? 1 : 2;
    if (tp !== CARAMELO) return 1;
    if (!hay(toc, x, y)) return 3;
    return hay(grie, x, y) ? 1 : 2;
  }
  // un pop en (x, y): 'reventada', 'tocada' (le quedan pops) o 'nada'
  function pop(tab, toc, grie, z, x, y) {
    const a = aguante(tab, toc, grie, z, x, y);
    if (a === 0) return 'nada';
    if (a === 1) { T.reventar(tab, x, y); return 'reventada'; }
    poner(tipoEn(z, x, y) === CARAMELO && a === 2 ? grie : toc, x, y);
    return 'tocada';
  }
  const esCristal = (z, [x, y]) => tipoEn(z, x, y) === CRISTAL;

  // la CADENA: cada pop salpicado que ha reventado (los de la acción primero y luego, en anchura, los que revienta la propia cadena) hace pop en las casillas de
  // su efecto, como si fueran de toque (el cristal sí cae); el hielo no recibe nada. Cada uno actúa una vez (una casilla solo revienta una vez).
  // Devuelve las conchas reventadas. `reventadas` crece mientras se recorre
  function cadena(hacer, reventadas, z, sal) {
    const cuenta = c => tipoEn(z, c[0], c[1]) !== HIELO && (!sal.filtro || sal.filtro(c));
    let conchas = 0;
    for (let i = 0; i < reventadas.length; i++) {
      const [x, y] = reventadas[i];
      if (sal.concha(x, y)) conchas++;
      for (const c of sal.efecto(x, y) || []) if (cuenta(c)) hacer(c);
    }
    return conchas;
  }
  // los pops de `deToques` y luego los de `deObjetos` (estos, nada sobre cristal) y, con `sal` = { efecto(x, y) → [[x, y], ...] | null, concha(x, y) → bool,
  // filtro?([x, y]) → bool }, la cadena de los pops salpicados: { reventadas, tocadas } y, con `sal`, `conchas` (cuántas conchas reventó)
  function aplica(tab, toc, grie, z, deToques, deObjetos, sal) {
    const reventadas = [], tocadas = [];
    const hacer = c => {
      const q = pop(tab, toc, grie, z, c[0], c[1]);
      if (q === 'reventada') reventadas.push([c[0], c[1]]);
      else if (q === 'tocada') tocadas.push([c[0], c[1]]);
    };
    deToques.forEach(hacer);
    deObjetos.filter(c => !esCristal(z, c)).forEach(hacer);
    const conchas = sal ? cadena(hacer, reventadas, z, sal) : 0;
    const hecho = new Set(reventadas.map(p => p.join()));
    const vistas = new Set();
    const quedan = tocadas.filter(p => !hecho.has(p.join()) && !vistas.has(p.join()) && vistas.add(p.join()));
    return { reventadas, tocadas: quedan, ...(sal ? { conchas } : {}) };
  }
  const coste = (z, x, y) => (tipoEn(z, x, y) === PINCHOS ? 2 : 1);
  const crearGrietas = () => new Uint8Array(T.BYTES);

  return Object.freeze({ NORMAL, NATA, CARAMELO, PINCHOS, CRISTAL, HIELO, zonas, unoDeCada, tipoEn, cruz, aguante, pop, aplica, coste, crearGrietas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_TIPOS;

;
// Fans of Pop · RAID, las BURBUJAS SORPRESA (dominio puro, tarea 626, reglas 2; Pepins 05-12-2026; docs/pop/tarea-626/diseno.md): casillas escondidas
// cuyo premio sale de una SEMILLA, como los cofres. Sin reloj, azar, SAVE ni DOM. Depende de PP_RAID_COFRES (se carga antes).
// cfg = { cantidad, lado, premios: [{ mil, ... }], zona? } (`zona` = { x, y, lado }, como en los cofres: la raid de prueba). ALGORITMO EXACTO
// (el servidor lo repite en _pop_raid_sorpresas):
//  1) sig = mulberry32((semilla ^ 0x50525) | 0) (el de PP_RAID_COFRES);
//  2) por cada sorpresa, en orden: dos números, x = zona.x + n1 mod zona.lado, y = zona.y + n2 mod zona.lado; si la casilla ya salió se repite el
//     par entero; luego un tercero n3 y el premio es el índice de la tabla `premios` donde cae (n3 mod 1000), con las milésimas acumuladas en orden.
// Una cfg mal formada (milésimas que no suman 1000, cantidad imposible) lanza Error (fallo de programación).
'use strict';
const PP_RAID_SORPRESA = (() => {
  const ent = Number.isInteger;
  const clave = (x, y, lado) => y * lado + x;

  function comprobar(cfg) {
    const { cantidad, lado, premios } = cfg;
    if (!ent(cantidad) || !ent(lado) || cantidad < 0 || lado < 1) throw new Error('sorpresa: cantidad y lado deben ser enteros posibles');
    if (!Array.isArray(premios) || premios.length === 0 || !premios.every(p => ent(p.mil) && p.mil >= 0)) throw new Error('sorpresa: premios mal formados');
    if (premios.reduce((a, p) => a + p.mil, 0) !== 1000) throw new Error('sorpresa: las milésimas de los premios deben sumar 1000');
    const z = cfg.zona || { x: 0, y: 0, lado };
    if (![z.x, z.y, z.lado].every(ent) || z.x < 0 || z.y < 0 || z.lado < 1) throw new Error('sorpresa: la zona debe ser { x, y, lado } enteros');
    if (z.x + z.lado > lado || z.y + z.lado > lado) throw new Error('sorpresa: la zona no cabe en el tablero');
    if (cantidad > z.lado * z.lado) throw new Error('sorpresa: la zona tiene menos casillas que sorpresas');
    return z;
  }
  // de un entero (se toma mod 1000) al índice del premio en la tabla acumulada
  function premioDe(cfg, n) {
    let resto = n % 1000;
    for (let i = 0; i < cfg.premios.length; i++) {
      if (resto < cfg.premios[i].mil) return i;
      resto -= cfg.premios[i].mil;
    }
    throw new Error('sorpresa: las milésimas no suman 1000');
  }
  // la lista [{ x, y, premio }, ...] de una semilla (premio = índice en cfg.premios)
  function generar(semilla, cfg) {
    const z = comprobar(cfg);
    const sig = PP_RAID_COFRES.mulberry32((semilla ^ 0x50525) | 0);
    const vistas = new Set(), lista = [];
    while (lista.length < cfg.cantidad) {
      const x = z.x + sig() % z.lado, y = z.y + sig() % z.lado;
      if (vistas.has(clave(x, y, cfg.lado))) continue;
      vistas.add(clave(x, y, cfg.lado));
      lista.push({ x, y, premio: premioDe(cfg, sig()) });
    }
    return lista;
  }
  const indexar = (lista, lado) => new Map(lista.map(s => [clave(s.x, s.y, lado), s.premio]));
  // el índice del premio de la casilla, o undefined si no hay sorpresa
  const enCasilla = (indice, x, y, lado) => indice.get(clave(x, y, lado));
  return Object.freeze({ generar, premioDe, indexar, enCasilla });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA;

;
// Fans of Pop · RAID, los POPS SALPICADOS (dominio puro, tarea 656, reglas 3; Pepins 06-12-2026; docs/pop/tarea-656/diseno.md): casillas sueltas que, al
// reventar (por toque, ayuda o cadena), reventan otras alrededor o dan un toque. Sin reloj, azar, SAVE ni DOM. Depende de PP_RAID_TABLERO y PP_RAID_COFRES (se cargan antes).
// cfg = { lado, alcance, concha, tipos: [{ tipo, cantidad }], zona? } (PP_CFG.raid.reglas3.pops; `zona` = { x, y, lado }: la raid de prueba).
// Códigos (la posición en `tipos`, desde 1): 1 burbujeante, 2 petalo, 3 molinillo, 4 cohete, 5 concha. ALGORITMO EXACTO (el servidor lo repite):
//  1) sig = mulberry32((semilla ^ 0x656) | 0) (el de PP_RAID_COFRES); por cada tipo, en orden, por cada uno de su `cantidad`: dos números,
//     x = zona.x + n1 mod zona.lado, y = zona.y + n2 mod zona.lado; si esa casilla ya tiene un pop salpicado se repite el par entero. Sin zona, todo el tablero;
//  2) EFECTO de un pop en (x, y), con alcance a, solo las casillas dentro del tablero, en este orden: burbujeante, las 8 de alrededor (filas de arriba a abajo,
//     de izquierda a derecha); pétalo, las a de arriba y luego las a de abajo; molinillo, las a de cada diagonal (arriba-izquierda, arriba-derecha,
//     abajo-izquierda, abajo-derecha); cohete, las a de la izquierda y luego las a de la derecha (siempre de la más cercana a la más lejana); concha, nada.
// Una cfg mal formada (tipo desconocido, más pops que casillas) lanza Error (fallo de programación).
'use strict';
const PP_RAID_POPS = (() => {
  const CODIGOS = Object.freeze({ burbujeante: 1, petalo: 2, molinillo: 3, cohete: 4, concha: 5 });
  const T = PP_RAID_TABLERO;
  const ent = Number.isInteger;
  const clave = (x, y, lado) => y * lado + x;
  const DIAGONALES = [[-1, -1], [1, -1], [-1, 1], [1, 1]], VERTICAL = [[0, -1], [0, 1]], HORIZONTAL = [[-1, 0], [1, 0]];
  const RAYOS = { 2: VERTICAL, 3: DIAGONALES, 4: HORIZONTAL };

  function comprobar(cfg) {
    const { lado, tipos } = cfg;
    if (!ent(lado) || lado < 1 || !ent(cfg.alcance) || cfg.alcance < 1) throw new Error('pops: lado y alcance deben ser enteros posibles');
    if (!Array.isArray(tipos) || !tipos.every(t => CODIGOS[t.tipo] && ent(t.cantidad) && t.cantidad >= 0)) throw new Error('pops: tipos mal formados');
    const z = cfg.zona || { x: 0, y: 0, lado };
    if (![z.x, z.y, z.lado].every(ent) || z.x < 0 || z.y < 0 || z.lado < 1 || z.x + z.lado > lado || z.y + z.lado > lado) throw new Error('pops: zona mal formada');
    if (tipos.reduce((a, t) => a + t.cantidad, 0) > z.lado * z.lado) throw new Error('pops: la zona tiene menos casillas que pops');
    return z;
  }
  // la lista [{ x, y, codigo }, ...] de una semilla (codigo = el del tipo, 1 a 5)
  function generar(semilla, cfg) {
    const z = comprobar(cfg);
    const sig = PP_RAID_COFRES.mulberry32((semilla ^ 0x656) | 0);
    const vistas = new Set(), lista = [];
    for (const { tipo, cantidad } of cfg.tipos) {
      for (let n = 0; n < cantidad; n++) {
        let x, y;
        do { x = z.x + sig() % z.lado; y = z.y + sig() % z.lado; } while (vistas.has(clave(x, y, cfg.lado)));
        vistas.add(clave(x, y, cfg.lado));
        lista.push({ x, y, codigo: CODIGOS[tipo] });
      }
    }
    return lista;
  }
  const indexar = (lista, lado) => new Map(lista.map(p => [clave(p.x, p.y, lado), p.codigo]));
  // el código del pop de la casilla, o undefined si no hay
  const enCasilla = (indice, x, y, lado) => indice.get(clave(x, y, lado));

  function alrededor(x, y) {
    const lista = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) lista.push([x + dx, y + dy]);
    return lista;
  }
  // las casillas que revienta un pop de ese código en (x, y) (null si no hace nada: la concha)
  function efecto(codigo, x, y, alcance) {
    let lista;
    if (codigo === CODIGOS.burbujeante) lista = alrededor(x, y);
    else if (RAYOS[codigo]) lista = RAYOS[codigo].flatMap(([dx, dy]) => Array.from({ length: alcance }, (_, k) => [x + dx * (k + 1), y + dy * (k + 1)]));
    else return null;
    return lista.filter(([cx, cy]) => T.dentro(cx, cy));
  }
  // el `sal` de PP_RAID_TIPOS.aplica: efecto(x, y), concha(x, y) y, si se da, el filtro de las casillas que cuentan
  function paraAplica(indice, cfg, filtro) {
    const codigoDe = (x, y) => enCasilla(indice, x, y, cfg.lado);
    return {
      efecto: (x, y) => { const c = codigoDe(x, y); return c ? efecto(c, x, y, cfg.alcance) : null; },
      concha: (x, y) => codigoDe(x, y) === CODIGOS.concha,
      ...(filtro ? { filtro } : {}),
    };
  }
  return Object.freeze({ CODIGOS, generar, indexar, enCasilla, efecto, paraAplica });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_POPS;

;
// Fans of Pop · RAID, QUÉ SE PAGA de las burbujas sorpresa ganadas (dominio puro, tarea 626, nodo n6; docs/pop/tarea-626/diseno.md). Sin reloj, azar, SAVE ni DOM.
// plan(lista, libreta, premios, lado) = los pagos que faltan de `lista` ([[x, y, indice del premio], ...], lo que avisa la sincronía): los que NO están en
// `libreta` (las claves ya apuntadas de ESTA raid) ni repetidos dentro de la propia lista. Cada pago: { clave, x, y, indice, tipo, n, id, donde }.
// `donde` dice quién lo da: 'monedero' (monedas, del móvil), 'ayudas' (bomba, martillo y superbomba, del inventario del móvil), 'servidor' (toques y
// perlas: ya los metió el servidor en su tanda; aquí solo se apuntan) y 'perfil' (la pegatina). Un índice que la tabla no tiene (un servidor más nuevo) no se paga.
'use strict';
const PP_RAID_SORPRESA_PAGO = (() => {
  const DONDE = Object.freeze({ monedas: 'monedero', bomba: 'ayudas', martillo: 'ayudas', superbomba: 'ayudas', toques: 'servidor', perlas: 'servidor', pegatina: 'perfil' });
  const clave = (x, y, lado) => y * lado + x;
  const pagoDe = (x, y, indice, premio, lado) => Object.freeze({ clave: clave(x, y, lado), x, y, indice, tipo: premio.tipo, n: premio.n, id: premio.id || null, donde: DONDE[premio.tipo] });
  function plan(lista, libreta, premios, lado = 512) {
    const vistas = new Set(libreta), pagos = [];
    for (const [x, y, indice] of lista) {
      const premio = premios[indice], k = clave(x, y, lado);
      if (!premio || !DONDE[premio.tipo] || vistas.has(k)) continue;
      vistas.add(k);
      pagos.push(pagoDe(x, y, indice, premio, lado));
    }
    return pagos;
  }
  return Object.freeze({ plan, DONDE });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA_PAGO;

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
// Las cuentas generales (zoom, arrastre, de píxel a burbuja) viven en js/comun/zoom/camara.js (PP_CAMARA, tarea 152); aquí, lo propio de la raid.
// · cámara = { x, y, z }: (x, y) es el punto del tablero (en burbujas, con decimales) que queda en el centro de la ventana; z = píxeles por burbuja.
// · vista  = { x, y, w, h }: la ventana en píxeles de diseño. · zona = { x, y, lado }: el trozo del tablero que se puede mirar (todo, o el bloque
//   de la raid de prueba). Nada se cambia en el sitio: cada función devuelve una cámara nueva. Sin reloj, azar, DOM ni PP_CFG.
'use strict';
const PP_RAID_CAMARA = (() => {
  const TROZO = 32, TROZOS_LADO = 16, LADO = 512;
  const BASE = PP_CAMARA;   // cargado antes (en Node, con cargar-js); las cuentas de siempre, compartidas con el tablero normal (js/comun/zoom/camara.js)
  // los trozos de 32x32 que pisa un rectángulo de burbujas, de menor a mayor
  function trozos(r) {
    const ids = [];
    if (r.x1 <= r.x0 || r.y1 <= r.y0) return ids;
    for (let ty = r.y0 >> 5; ty <= (r.y1 - 1) >> 5; ty++) for (let tx = r.x0 >> 5; tx <= (r.x1 - 1) >> 5; tx++) ids.push(ty * TROZOS_LADO + tx);
    return ids;
  }
  // los trozos de una zona entera
  const trozosDeZona = zona => trozos({ x0: zona.x, y0: zona.y, x1: zona.x + zona.lado, y1: zona.y + zona.lado });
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

  return Object.freeze({ ...BASE, TROZO, LADO, trozos, trozosDeZona, vuelveA, cuentaVistazo });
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
// Fans of Pop · RAID, las CLAVES de tanda y de anuncio (adaptador, tarea 695, ADR 418): da una clave única de 8 a 64 caracteres [A-Za-z0-9_-], la que pide
// el servidor (pop_raid_pelear_clave, pop_raid_anuncio_clave). Con crypto.randomUUID si existe (Chrome 92 o más) y, si no, con la hora, un contador y el azar.
// · crea({ uuid, azar, ahora }): los puertos son opcionales (por defecto, los del navegador); nueva() da una clave nueva cada vez.
'use strict';
const PP_RAID_CLAVE = (() => {
  const VALE = /^[A-Za-z0-9_-]{8,64}$/;
  function crea({ uuid = typeof crypto !== 'undefined' && crypto.randomUUID ? () => crypto.randomUUID() : null, azar = Math.random, ahora = Date.now } = {}) {
    let n = 0;
    const trozo = () => Math.floor(azar() * 36 ** 6).toString(36).padStart(6, '0');
    function nueva() {
      const u = uuid && uuid();
      if (u && VALE.test(u)) return u;
      return 'c' + ahora().toString(36) + '-' + (++n).toString(36) + '-' + trozo() + trozo();
    }
    return Object.freeze({ nueva });
  }
  return Object.freeze({ crea, VALE });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CLAVE;

;
// Fans of Pop · RAID, la red (adaptador, tarea 448, ADR 243): habla con las funciones del servidor (servidor/205-pop-raid.sql y 208-pop-raid-objetos.sql) por puertos, sin
// globales ni DOM ni reloj. Cada función devuelve SIEMPRE un resultado, nunca lanza: { ok: true, datos } o { ok: false, error } con
//   'sin_cuenta' (no hay sesión: ni se llama al servidor), un motivo que el servidor da (raid_acabada, sin_toques, toques_no_valen, nada_que_cobrar...)
//   'sin_red' (fallo de red de verdad: un error sin `.estado`, el TypeError de fetch o el tope de RED_TOPE; se puede reintentar) o 'fallo_servidor' (el servidor contestó con un
//   error HTTP (`.estado`) que no es ninguno de los motivos conocidos: 500, 503...; NO se reintenta).
// · estado(raid, trozos, versiones): la raid y los trozos pedidos cuya versión no es la tuya (versiones: 0 si aún no tienes ese trozo).
// · tocar(raid, toques, golpes, trozos, versiones): una tanda de toques [[x, y], ...] y de golpes al jefe; devuelve además las reventadas.
// · jugar(raid, toques, golpes, objetos, trozos, versiones): lo mismo con OBJETOS (['bomba', x, y], ['martillo', x, y], ['martillo'] al jefe,
//   ['toques3']). Si el servidor no los admite (tope_objetos, sin_jefe) NO es un error de red: llega en datos.motivo y no ha cambiado nada.
// · pelear(raid, clave, toques, golpes, debiles, objetos, trozos, versiones): lo mismo que jugar más los golpes al PUNTO DÉBIL del jefe CEO (cada uno gasta un
//   toque; valen 5 de vida si el servidor lo ve a tiempo, si no 1) y el golpe de equipo (servidor/217-pop-raid-pelea.sql, tarea 488).
//   CON CLAVE (ADR 418, tarea 695) va por pop_raid_pelear_clave: si el servidor ya aplicó esa clave, no aplica nada y contesta el estado con `repetida: true` (reventadas [], golpes 0),
//   así una tanda que falló por red se puede reintentar sin cobrar dos veces. Una clave que no vale (8 a 64 de [A-Za-z0-9_-]) da 'clave_no_vale'. Sin clave (null/undefined), la de siempre.
// · cobrar(raid): el premio de una raid acabada (una sola vez). · prueba(): rehace la raid 'prueba' (solo cuentas con rol alfa).
// · ranking(raid): los dos rankings, { raid, pops, dano } (servidor/216, tarea 489).
// · reinicia(raid): pone a cero mis objetos usados en esa raid, para seguir probando (solo rol alfa; servidor/212, tarea 460).
// · anuncioObjeto(raid, tipo, clave): ver un anuncio da huecos más de ese objeto en esa raid (como mucho 2 anuncios por objeto; servidor/223, tarea 495). Bien:
//   datos { ok: true, tipo, anuncios } (con clave, por pop_raid_anuncio_clave: repetida → `repetida: true` sin sumar); si no, datos { ok: false, motivo: 'tipo_no_vale' | 'raid_acabada' | 'sin_anuncios' } (no es un error de red).
// Un servidor que aún no tiene la función con clave (PostgREST PGRST202 o 404) se nota como 'sin_funcion' DENTRO de red.js: se recuerda (por instancia) y se repite esa llamada con la
// función de siempre, sin clave (seguro: la que falló no aplicó nada); quien llama nunca ve 'sin_funcion'. Si se cayó a la de siempre estando pedida una clave, el resultado (bueno o
// error) lleva `sinClave: true`: la clave NO llegó al servidor y una tanda o un anuncio que falló por red no se puede reintentar (podría aplicarse dos veces).
// `raid` null = la de esta semana. Puertos: rpc(nombre, args) (como CUENTA.rpc) y hay() (¿hay cuenta?).
'use strict';
const PP_RAID_RED = (() => {
  const MOTIVOS = ['sin_sesion', 'sin_rol_alfa', 'raid_no_existe', 'raid_acabada', 'raid_sin_acabar', 'toques_no_valen', 'sin_toques',
    'trozos_no_valen', 'nada_que_cobrar', 'sin_monedero', 'cobro_caducado', 'almacen_lleno', 'clave_no_vale'];
  const CONOCIDOS = new RegExp(MOTIVOS.join('|'));
  const error = motivo => Object.freeze({ ok: false, error: motivo });
  function motivoDe(e) {
    const m = String(e && (e.message || e)).match(CONOCIDOS);
    if (!m) return e && e.estado != null ? 'fallo_servidor' : 'sin_red';
    return m[0] === 'sin_sesion' ? 'sin_cuenta' : m[0];
  }
  // ¿el servidor no tiene esa función? (PostgREST: código PGRST202 o «Could not find the function»; o un 404)
  const faltaFuncion = e => !!e && (e.estado === 404 || e.status === 404 || /PGRST202|Could not find the function/.test(String(e.code || '') + ' ' + String(e.message || e)));
  const versionesDe = v => (v || []).map(x => x || 0);

  function crea({ rpc, hay }) {
    async function llama(nombre, args, distingue = false) {
      if (!hay()) return error('sin_cuenta');
      try {
        return Object.freeze({ ok: true, datos: (await rpc(nombre, args)) || {} });
      } catch (e) { return error(distingue && faltaFuncion(e) ? 'sin_funcion' : motivoDe(e)); }
    }
    // la función con clave si hay clave y el servidor la tiene; si no, la de siempre (sin clave)
    const sinFuncion = new Set();   // las funciones con clave que el servidor aún no tiene
    async function conClave(clave, nueva, argsNueva, vieja, argsVieja) {
      if (clave && !sinFuncion.has(nueva)) {
        const r = await llama(nueva, { ...argsNueva, p_clave: clave }, true);
        if (r.error !== 'sin_funcion') return r;
        sinFuncion.add(nueva);
      }
      const r = await llama(vieja, argsVieja);
      return clave ? Object.freeze({ ...r, sinClave: true }) : r;
    }
    const estado = (raid, trozos, versiones) =>
      llama('pop_raid_estado', { p_raid: raid ?? null, p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    const tocar = (raid, toques, golpes, trozos, versiones) =>
      llama('pop_raid_tocar', { p_raid: raid ?? null, p_toques: toques || [], p_golpes: golpes || 0, p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    const jugar = (raid, toques, golpes, objetos, trozos, versiones) =>
      llama('pop_raid_jugar', { p_raid: raid ?? null, p_toques: toques || [], p_golpes: golpes || 0, p_objetos: objetos || [], p_trozos: trozos || [], p_versiones: versionesDe(versiones) });
    function pelear(raid, clave, toques, golpes, debiles, objetos, trozos, versiones) {
      const args = { p_raid: raid ?? null, p_toques: toques || [], p_golpes: golpes || 0, p_debiles: debiles || 0, p_objetos: objetos || [], p_trozos: trozos || [], p_versiones: versionesDe(versiones) };
      return conClave(clave, 'pop_raid_pelear_clave', args, 'pop_raid_pelear', args);
    }
    const cobrar = raid => llama('pop_raid_cobrar', { p_raid: raid ?? null });
    const prueba = () => llama('pop_raid_prueba', {});
    const reinicia = raid => llama('pop_raid_reinicia_objetos', { p_raid: raid ?? null });
    function anuncioObjeto(raid, tipo, clave) {
      const args = { p_raid: raid ?? null, p_tipo: tipo };
      return conClave(clave, 'pop_raid_anuncio_clave', args, 'pop_raid_anuncio_objeto', args);
    }
    const ranking = raid => llama('pop_raid_ranking', { p_raid: raid ?? null });
    return Object.freeze({ estado, tocar, jugar, pelear, cobrar, prueba, reinicia, anuncioObjeto, ranking });
  }
  return Object.freeze({ crea, motivoDe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_RED;

;
// Fans of Pop · RAID, las REGLAS 2 del servidor de mentira (adaptador, tarea 626, nodo n3; docs/pop/tarea-626/diseno.md): lo que hace el SQL con los tipos de
// trozo (caramelo, pinchos, cristal) y las burbujas sorpresa, en memoria y con el dominio (PP_RAID_TIPOS y PP_RAID_SORPRESA). Lo usa servidor-local.js.
// Una «raid» aquí es el objeto de servidor-local.js; este archivo solo lee y escribe sus campos `reglas`, `zonas` (tipo de cada trozo), `grietas` y
// `sorpresas` (un Map «x,y» → { premio, usuario, cuando }: gana la primera que la revienta, una sola vez). Con reglas 1 todo queda como antes: zonas de
// nata, sin grietas ni sorpresas. Sin monedero: de una sorpresa de perlas solo se apunta que está ganada (el SQL real sí las paga).
// REGLAS 3 (tarea 656): además hielo (la cruz de un toque, TP.cruz), los pops salpicados (campo `salpicados` = { lado, indice, cfg }, sin viajar: salen de la semilla) con su
// cadena en pops() y los toques de las conchas reventadas (toquesDe, tras gastar los de la tanda).
// Depende de PP_RAID_TABLERO, PP_RAID_TIPOS, PP_RAID_SORPRESA, PP_RAID_POPS y PP_RAID_SINCRONIA_REGLAS (cfg de las sorpresas y los pops de la raid de prueba y de la semanal).
'use strict';
const PP_RAID_SERVIDOR_LOCAL_REGLAS = (() => {
  const T = PP_RAID_TABLERO;
  const TP = PP_RAID_TIPOS;
  const clave = (x, y) => x + ',' + y;

  // los datos de reglas de una raid nueva: { reglas, zonas, grietas, sorpresas, salpicados }
  function nueva(cfg, reglas, id, semilla) {
    const c = PP_RAID_SINCRONIA_REGLAS.cfgSorpresa(reglas, id, cfg);
    const sorpresas = new Map();
    if (c) for (const s of PP_RAID_SORPRESA.generar(semilla, c)) sorpresas.set(clave(s.x, s.y), { premio: s.premio, usuario: null, cuando: null });
    return { reglas, zonas: TP.zonas(semilla, reglas, cfg), grietas: TP.crearGrietas(), sorpresas, salpicados: PP_RAID_SINCRONIA_REGLAS.popsDe(semilla, reglas, id, cfg) };
  }
  // cuántos toques del depósito cuestan estos toques [[x, y], ...] (2 cada uno que cae en pinchos)
  const coste = (r, toques) => toques.reduce((a, [x, y]) => a + TP.coste(r.zonas, x, y), 0);
  // las casillas de un toque en (x, y): la cruz, sin las vecinas de hielo
  const cruz = (r, x, y) => TP.cruz(r.zonas, x, y);
  // los pops de la tanda: los de los toques y los de los objetos por separado (el cristal no aguanta objetos) y la cadena de los pops salpicados:
  // { reventadas, tocadas, conchas? }
  const pops = (r, deToques, deObjetos) => TP.aplica(r.tablero, r.tocadas, r.grietas, r.zonas, deToques, deObjetos, PP_RAID_SINCRONIA_REGLAS.salDe(r.salpicados));

  // las sorpresas que revienta `u` en esta tanda y aún no tenían dueño pasan a ser suyas: [[x, y, premio], ...]
  function gana(r, u, reventadas, ahora) {
    const ganadas = [];
    for (const [x, y] of reventadas) {
      const s = r.sorpresas.get(clave(x, y));
      if (!s || s.usuario !== null) continue;
      s.usuario = u;
      s.cuando = ahora;
      ganadas.push([x, y, s.premio]);
    }
    return ganadas;
  }
  // los toques que dan las sorpresas ganadas (el premio «toques») y las conchas reventadas: se suman al depósito tras gastar los de la tanda
  function toquesDe(cfg, ganadas, conchas = 0) {
    const premios = cfg.reglas2.sorpresa.premios;
    return ganadas.reduce((a, [, , p]) => a + (premios[p].tipo === 'toques' ? premios[p].n : 0), conchas * (conchas ? cfg.reglas3.pops.concha : 0));
  }
  // todas las sorpresas que ha ganado `u` en la raid, por si una respuesta se perdió
  function deJugador(r, u) {
    return [...r.sorpresas].filter(([, s]) => s.usuario === u).map(([k, s]) => [...k.split(',').map(Number), s.premio]);
  }
  // las grietas de un trozo como viajan (base64, solo si alguna hay)
  function grietasDe(r, n) {
    const g = T.bytesTrozo(r.grietas, n);
    return g.some(b => b) ? { grietas: T.aBase64(g) } : {};
  }

  // guardar y recuperar (para compartir entre pestañas): las grietas y las sorpresas viajan como JSON
  const exporta = r => ({ grietas: T.aBase64(r.grietas), sorpresas: [...r.sorpresas], salpicados: undefined });
  // una raid guardada antes de las reglas 2 no las trae: nace con reglas 1
  function importa(cfg, r) {
    const reglas = PP_RAID_SINCRONIA_REGLAS.reglasDe(r);
    const base = nueva(cfg, reglas, r.id, r.semilla);
    return { reglas, zonas: base.zonas, salpicados: base.salpicados, grietas: r.grietas ? T.deBase64(r.grietas) : base.grietas, sorpresas: r.sorpresas ? new Map(r.sorpresas) : base.sorpresas };
  }
  return Object.freeze({ nueva, coste, cruz, pops, gana, toquesDe, deJugador, grietasDe, exporta, importa });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL_REGLAS;

;
// Fans of Pop · RAID, las CLAVES del servidor de mentira (adaptador, ADR 418, tarea 695): pop_raid_pelear_clave y pop_raid_anuncio_clave, que guardan las 8 últimas
// claves de tanda (`clavesTanda`) y de anuncio (`clavesAnuncio`) de cada jugador y raid. Una clave repetida no aplica nada y contesta lo mismo con `repetida: true`;
// una que no vale (8 a 64 caracteres [A-Za-z0-9_-]) lanza 'clave_no_vale'. Todo síncrono: servidor-local-pestanas.js usa `llama`. Lo usa servidor-local.js.
// · crea({ de, jugador, acabada, foto, lista, peleaRpc, anuncioObjetoRpc }) → { pelearClaveRpc, anuncioClaveRpc }: las funciones de la raid en memoria de servidor-local.js.
// Depende de PP_RAID_OBJETOS.
'use strict';
const PP_RAID_SERVIDOR_LOCAL_CLAVES = (() => {
  const O = PP_RAID_OBJETOS;
  const falla = motivo => { throw new Error(motivo); };
  function crea({ de, jugador, acabada, foto, lista, peleaRpc, anuncioObjetoRpc }) {
    // ADR 418 (tarea 695): la clave de tanda y la de anuncio. Una clave vale con 8 a 64 caracteres [A-Za-z0-9_-]; si no, lanza 'clave_no_vale'.
    const claveValida = c => (typeof c === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(c)) || falla('clave_no_vale');
    // como pop_raid_pelear, pero guarda las 8 últimas claves de tanda de cada jugador y raid: si llega una repetida, no aplica nada y contesta el estado con `repetida: true`.
    // Mismo orden que el SQL: la clave, la sesión y la raid, y lo demás (una repetida contesta aunque la raid esté acabada)
    function pelearClaveRpc(u, a) {
      claveValida(a.p_clave);
      if (!u) falla('sin_sesion');
      const r = de(u, a.p_raid), j = acabada(r) ? r.jugadores[u] : jugador(r, u);   // como el SQL 325: con la raid acabada no se crea al jugador
      if (j && j.clavesTanda.includes(a.p_clave)) return { ...foto(r, j, lista(a.p_trozos), lista(a.p_versiones)), reventadas: [], golpes: 0, repetida: true };
      const res = peleaRpc(u, a);
      j.clavesTanda = [...j.clavesTanda, a.p_clave].slice(-8);
      return res;
    }
    // como pop_raid_anuncio_objeto, con las 8 últimas claves de anuncio de cada jugador y raid: una repetida contesta lo mismo sin sumar otro anuncio.
    // Con la raid acabada o un tipo que no vale no se crea al jugador (SQL 325): solo se mira el que hubiera y las de siempre contestan el motivo
    function anuncioClaveRpc(u, a) {
      claveValida(a.p_clave);
      if (!u) falla('sin_sesion');
      const r = de(u, a.p_raid), vale = O.TIPOS.includes(a.p_tipo);
      const j = vale && !acabada(r) ? jugador(r, u) : r.jugadores[u];
      if (vale && j && j.clavesAnuncio.includes(a.p_clave)) return { ok: true, tipo: a.p_tipo, anuncios: j.anuncios[a.p_tipo], repetida: true };
      const res = anuncioObjetoRpc(u, a);
      if (res.ok) j.clavesAnuncio = [...j.clavesAnuncio, a.p_clave].slice(-8);
      return res;
    }
    return { pelearClaveRpc, anuncioClaveRpc };
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SERVIDOR_LOCAL_CLAVES;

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
// REGLAS 3 (tarea 656): la de prueba nace con reglas 3 (hielo, pops salpicados y conchas; `reglasPrueba` = 1 o 2 la deja como antes); su semilla trae hielo entre sus cuatro tipos.
// REGLAS 2 (tarea 626, servidor-local-reglas.js): cada raid lleva `reglas` (la de prueba, 2 con sus sorpresas en el bloque; la semanal, 1 salvo `reglasSemanal`); la foto
// manda `reglas`, los trozos `grietas` y, con reglas 2, `yo.sorpresas`; la tanda manda `sorpresas` (las ganadas en ella), cuesta 2 el toque en pinchos y «+3 toques» mete 10. Con reglas 3 la cadena va en `reventadas` y el toque de las conchas, en el depósito.
// Si el SQL cambia de contrato, este archivo cambia con él.
// · crea({ reloj, cfg, semilla, alfa, jefeVida }) → { rpc, llama, exporta, importa }. reloj() en ms; cfg = PP_CFG.raid; semilla de los cofres y de
//   las zonas dobles; alfa(usuario) dice quién tiene rol alfa (todos, por defecto); jefeVida (por defecto cfg.jefe.vida, como el SQL).
// ADR 418 (tarea 695): también pop_raid_pelear_clave y pop_raid_anuncio_clave (las claves de tanda y de anuncio: viven en servidor-local-claves.js, que recibe de aquí
//   las funciones del jugador, la foto y la pelea). Siguiente corte posible: cómo nace una raid (nuevaRaid y la de prueba), que pediría subcarpeta.
// · rpc(nombre, args, usuario): async, igual que CUENTA.rpc pero diciendo quién llama (sin usuario: sin_sesion). Los fallos LANZAN Error(motivo),
//   como el servidor; un objeto que pasa del tope, o un martillazo a un jefe que no está, NO lanza: se salta solo ese objeto, va en `rechazados`
//   ({ objeto, motivo }) y el resto de la tanda vale.
//   Además, solo aquí, pop_raid_dev_jefe (rol alfa): la raid de prueba con casi todo reventado y el jefe ya fuera (botón DEV «Ver el jefe final», tarea 487).
//   `llama` es lo mismo pero síncrono (lo usa servidor-local-pestanas.js). exporta()/importa(obj): el estado como JSON.
// Depende de PP_RAID_TABLERO, PP_RAID_DEPOSITO, PP_RAID_PREMIOS, PP_RAID_SEMANA, PP_RAID_COFRES, PP_RAID_DOBLES, PP_RAID_OBJETOS, PP_RAID_PELEA, PP_RAID_RANKING, PP_RAID_TIPOS, PP_RAID_SORPRESA, PP_RAID_POPS, PP_RAID_SERVIDOR_LOCAL_REGLAS y PP_RAID_SERVIDOR_LOCAL_CLAVES.
'use strict';
const PP_RAID_SERVIDOR_LOCAL = (() => {
  const T = PP_RAID_TABLERO;
  const D = PP_RAID_DEPOSITO;
  const DOB = PP_RAID_DOBLES, TIPOS = PP_RAID_TIPOS;
  const O = PP_RAID_OBJETOS;
  const P = PP_RAID_PELEA;
  const RG = PP_RAID_SERVIDOR_LOCAL_REGLAS, CL = PP_RAID_SERVIDOR_LOCAL_CLAVES;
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

  function crea({ reloj, cfg, semilla = 1, alfa = () => true, jefeVida = cfg.jefe.vida, reglasSemanal = 1, reglasPrueba = 3 }) {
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
        id, inicio: o.inicio, fin: o.fin, semilla: o.semilla, ...RG.nueva(cfg, o.reglas || 1, id, o.semilla), total: T.contarVivas(tab), capacidad: o.capacidad, cadaMs: o.cadaMs, jefeVida: o.jefeVida,
        jefeGolpes: 0, equipo: sinEquipo(), vaciada: null, creada: ahora, tablero: tab, tocadas: DOB.crear(), vivas: T.vivasPorTrozo(tab),
        versiones: new Array(T.TROZOS).fill(v), jugadores: {},
      };
    }
    function creaSemanal(id) {
      const inicio = Date.parse(id + 'T00:00:00Z');
      const dep = reglasSemanal >= 2 ? cfg.reglas2.deposito : cfg.deposito;   // con reglas 2, el depósito de 100 (la semanal aún nace con reglas 1)
      return nuevaRaid(id, reloj(), { inicio, fin: inicio + 7 * DIA_MS, semilla, capacidad: dep.capacidad, cadaMs: dep.cadaMs, jefeVida, reglas: reglasSemanal });
    }
    // la primera semilla, desde la dada, que deja en esos trozos lo que se quiere probar. Con reglas 2 y 4 trozos: uno de cada tipo especial (nata, caramelo,
    // pinchos y cristal; como _pop_raid_prueba del SQL 253); con reglas 3, cuatro tipos especiales distintos que incluyen el hielo. Si no: alguna zona doble y alguna normal
    function semillaMixta(trozos) {
      const exacta = reglasPrueba >= 2 && trozos.length === 4;
      for (let s = semilla; ; s++) {
        if (exacta) { if (TIPOS.unoDeCada(TIPOS.zonas(s, reglasPrueba, cfg), trozos, reglasPrueba)) return s; continue; }
        const z = DOB.zonas(s, cfg.dobles.cada), n = trozos.filter(t => z[t]).length;
        if (n > 0 && n < trozos.length) return s;
      }
    }
    // la raid 'prueba' (como pop_raid_prueba): el bloque vivo de cfg.prueba, depósito de 200 con 1 cada 2 s, jefe de cfg.jefe.vidaPrueba y 3 días
    function creaPrueba() {
      const z = cfg.prueba?.cofres?.zona || { x: 232, y: 232, lado: 48 };
      const trozos = trozosDeZona(z);
      const s = trozos.length > 1 && cfg.dobles.cada > 1 ? semillaMixta(trozos) : semilla;
      return nuevaRaid('prueba', reloj(), { inicio: reloj(), fin: reloj() + 3 * DIA_MS, semilla: s, capacidad: 200, cadaMs: 2000, jefeVida: cfg.jefe.vidaPrueba, zona: z, reglas: reglasPrueba });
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
      if (!r.jugadores[u]) r.jugadores[u] = { usuario: u, burbujas: 0, golpes: 0, toques: r.capacidad, desde: reloj(), cobrado: null, objetos: O.cero(), anuncios: O.cero(), clavesTanda: [], clavesAnuncio: [] };
      return r.jugadores[u];
    }
    const depCfg = r => ({ capacidad: r.capacidad, cadaMs: r.cadaMs });
    const vivasDe = r => (r.vaciada === null ? suma(r.vivas) : 0);
    const acabada = r => r.vaciada !== null || reloj() >= r.fin;
    const jefeActivo = (r, vivas) => r.vaciada === null && reloj() < r.fin && T.faseFinal(vivas, r.total, cfg.faseFinal) && r.jefeGolpes < r.jefeVida;
    const toquesDe = (j, r) => D.toquesAhora({ toques: j.toques, desde: j.desde }, reloj(), depCfg(r));

    // un trozo como viaja: sus vivas y, solo si alguna burbuja ya recibió un pop, sus tocadas y sus grietas
    function trozoPara(r, t) {
      const tocadas = T.bytesTrozo(r.tocadas, t.n);
      return { n: t.n, v: t.v, bits: T.trozoABase64(r.tablero, t.n), ...(tocadas.some(b => b) ? { tocadas: T.aBase64(tocadas) } : {}), ...RG.grietasDe(r, t.n) };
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
        id: r.id, reglas: r.reglas, inicio: r.inicio, fin: r.fin, ahora: reloj(), semilla: r.semilla, total: r.total, vivas,
        deposito: { capacidad: r.capacidad, cadaMs: r.cadaMs },
        jefe: { activo: jefeActivo(r, vivas), vida: r.jefeVida, golpes: r.jefeGolpes, equipo: equipoDe(r) },
        vaciada: r.vaciada !== null, acabada: acabada(r),
        yo: { burbujas: j.burbujas, golpes: j.golpes, toques: toquesDe(j, r), desde: j.desde, cobrado: j.cobrado !== null, objetos: { ...j.objetos }, anuncios: { ...O.cero(), ...j.anuncios }, ...(r.reglas >= 2 ? { sorpresas: RG.deJugador(r, j.usuario) } : {}) }, trozos,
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
    function depositoTras(j, r, extra, gastados, despues = 0) {
      const c = depCfg(r), ahora = reloj();
      const hay = toquesDe(j, r);
      let dep = { toques: hay, desde: hay >= r.capacidad ? ahora : j.desde + (hay - j.toques) * r.cadaMs };
      if (extra > 0) dep = D.meter(dep, extra, ahora, c).estado;
      if (gastados > 0) dep = D.gastar(dep, gastados, ahora, c).estado;
      return despues > 0 ? D.meter(dep, despues, ahora, c).estado : dep;   // los toques de una sorpresa entran tras gastar los de la tanda
    }
    // un pop en cada casilla de la lista; los trozos que cambian (reventadas o tocadas) toman la versión nueva. Devuelve las reventadas de verdad.
    // (con reglas 3, también las de la cadena de los pops salpicados) Devuelve { reventadas, conchas? }
    function revienta(r, deToques, deObjetos) {
      const v = sigVersion();
      const res = RG.pops(r, deToques, deObjetos);
      for (const n of new Set([...res.reventadas, ...res.tocadas].map(([x, y]) => T.trozoDe(x, y)))) { r.versiones[n] = v; r.vivas[n] = T.contarTrozo(r.tablero, n); }
      return res;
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
      const usa = O.cuenta(tab.si.map(o => o[0])), extra = usa.toques3 * PP_RAID_SINCRONIA_REGLAS.toques3(r.reglas, cfg);
      const gasto = RG.coste(r, a.p_toques);   // el toque sobre pinchos cuesta 2
      cabenToques(j, r, extra, gasto + golpes + debiles);
      const forma = q => O.golpes(q, cfg.objetos);   // la superbomba da dos pops en cada casilla
      const { reventadas: rotas, conchas } = revienta(r, a.p_toques.flatMap(([x, y]) => RG.cruz(r, x, y)), tab.si.filter(o => o.length === 3).flatMap(([k, x, y]) => forma({ k, x, y })));
      const ganadas = RG.gana(r, u, rotas, reloj());
      const jefe = alJefe(r, O.suma(j.objetos, usa), objetos.filter(O.alJefe), golpes, debiles, j.anuncios);
      const danno = jefe.ng + jefe.danoD + jefe.mazazos;
      const dep = depositoTras(j, r, extra, gasto + jefe.ng + jefe.nd, RG.toquesDe(cfg, ganadas, conchas));
      r.jefeGolpes += danno + (conEquipo ? equipoTras(r, jefe.ng + jefe.nd, danno) : 0);
      if (danno > 0 && r.jefeGolpes >= r.jefeVida) r.vaciada = reloj();
      Object.assign(j, dep, { burbujas: j.burbujas + rotas.length, golpes: j.golpes + danno, objetos: O.suma(O.suma(j.objetos, usa), jefe.usa) });
      const no = [...tab.no, ...jefe.no].map(([objeto, motivo]) => ({ objeto, motivo }));
      return { ...foto(r, j, lista(a.p_trozos), lista(a.p_versiones)), reventadas: rotas, golpes: danno, ...(r.reglas >= 2 ? { sorpresas: ganadas } : {}), ...(no.length ? { rechazados: no } : {}) };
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
    const { pelearClaveRpc, anuncioClaveRpc } = CL.crea({ de, jugador, acabada, foto, lista, peleaRpc, anuncioObjetoRpc });   // ADR 418: las claves de tanda y de anuncio
    // como pop_raid_ranking (servidor/216, tarea 489): los dos rankings de la raid; aquí el nombre es el id del jugador (no hay perfiles)
    function rankingRpc(u, a) {
      const r = de(u, a.p_raid), js = Object.entries(r.jugadores);
      const de1 = k => PP_RAID_RANKING.ordena(js.map(([id, j]) => ({ usuario: id, nombre: id, puntos: j[k] })), u);
      return { raid: r.id, pops: de1('burbujas'), dano: de1('golpes') };
    }
    const FUNCIONES = { pop_raid_estado: estadoRpc, pop_raid_tocar: tocarRpc, pop_raid_jugar: jugarRpc, pop_raid_pelear: peleaRpc, pop_raid_pelear_clave: pelearClaveRpc, pop_raid_anuncio_clave: anuncioClaveRpc, pop_raid_cobrar: cobrarRpc, pop_raid_prueba: pruebaRpc, pop_raid_reinicia_objetos: reiniciaRpc, pop_raid_anuncio_superbomba: anuncioRpc, pop_raid_anuncio_objeto: anuncioObjetoRpc,
      pop_raid_dev_jefe: jefeRpc, pop_raid_ranking: rankingRpc };

    function llama(nombre, args, usuario) {
      const f = FUNCIONES[nombre] || falla('rpc_desconocida');
      return f(usuario, args || {});
    }
    async function rpc(nombre, args, usuario) { return llama(nombre, args, usuario); }

    // ---- guardar y recuperar el estado (para compartirlo entre pestañas) ----
    function exporta() {
      const raids = {};
      for (const [id, r] of Object.entries(estado.raids)) raids[id] = { ...r, tablero: T.aBase64(r.tablero), tocadas: T.aBase64(r.tocadas), zonas: undefined, ...RG.exporta(r) };
      return { version: estado.version, raids };
    }
    // una raid guardada, de vuelta a la memoria (lo guardado antes de las dobles y los objetos no los trae: nacen vacíos)
    function raidDe(r) {
      const jugadores = {};
      for (const [u, j] of Object.entries(r.jugadores)) jugadores[u] = { ...j, usuario: u, objetos: O.suma(O.cero(), j.objetos || {}), anuncios: O.suma(O.cero(), j.anuncios || {}), clavesTanda: j.clavesTanda || (j.clave ? [j.clave] : []), clavesAnuncio: j.clavesAnuncio || [] };
      return { ...r, ...RG.importa(cfg, r), equipo: r.equipo || sinEquipo(), tablero: T.deBase64(r.tablero), tocadas: r.tocadas ? T.deBase64(r.tocadas) : DOB.crear(), jugadores };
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
// Fans of Pop · RAID, lo de la sincronía que depende de las REGLAS de la raid (aplicación, tarea 626, nodo n3; docs/pop/tarea-626/diseno.md).
// Piezas puras que usa PP_RAID_SINCRONIA para no crecer: las burbujas que desaparecen entre dos versiones de un trozo (muertas), cuántos toques mete
// el objeto «+3 toques» según las reglas, las sorpresas de una raid (la lista de la semilla y su índice por casilla), el filtro de las ya avisadas y, con
// reglas 3 (tarea 656), los pops salpicados (popsDe, salDe, toquesConchas). Con reglas 1 (o sin `reglas` en el estado) todo vale como antes de la tarea 626.
// Sin reloj, azar, SAVE ni DOM. Depende de PP_RAID_TABLERO, PP_RAID_TIPOS, PP_RAID_SORPRESA y PP_RAID_POPS (se cargan antes).
'use strict';
const PP_RAID_SINCRONIA_REGLAS = (() => {
  const T = PP_RAID_TABLERO;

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
  // las reglas del estado del servidor (1, 2 o 3); sin ellas, un servidor de antes: 1
  const reglasDe = r => (r && r.reglas >= 3 ? 3 : r && r.reglas >= 2 ? 2 : 1);
  // cuántos toques mete el objeto «+3 toques» en la raid: 10 con reglas 2, los de siempre con reglas 1
  const toques3 = (reglas, cfg) => (reglas >= 2 ? cfg.reglas2.objetos.toques3 : cfg.objetos.toques3);
  // la cfg de las sorpresas de esa raid (la de prueba va en su bloque, con menos), o null con reglas 1
  function cfgSorpresa(reglas, id, cfg) {
    if (reglas < 2) return null;
    const r2 = cfg.reglas2;
    return id === 'prueba' ? { ...r2.sorpresa, ...r2.prueba.sorpresa } : r2.sorpresa;
  }
  // { lado, indice } con las sorpresas de la semilla (el índice dice el premio de cada casilla); con reglas 1, ninguna
  function sorpresasDe(semilla, reglas, id, cfg) {
    const c = cfgSorpresa(reglas, id, cfg);
    if (!c || !Number.isInteger(semilla)) return { lado: T.LADO, indice: new Map() };
    return { lado: c.lado, indice: PP_RAID_SORPRESA.indexar(PP_RAID_SORPRESA.generar(semilla, c), c.lado) };
  }
  // la cfg de los pops salpicados de esa raid (la de prueba, en su bloque y con menos), o null con reglas < 3
  function cfgPops(reglas, id, cfg) {
    if (reglas < 3) return null;
    const { pops, prueba } = cfg.reglas3;
    if (id !== 'prueba') return pops;
    return { ...pops, zona: prueba.pops.zona, tipos: pops.tipos.map((t, i) => ({ ...t, cantidad: prueba.pops.cantidades[i] })) };
  }
  // { lado, indice, cfg } con los pops salpicados de la semilla (el índice dice el código de cada casilla); sin ellos, cfg null
  function popsDe(semilla, reglas, id, cfg) {
    const c = cfgPops(reglas, id, cfg);
    if (!c || !Number.isInteger(semilla)) return { lado: T.LADO, indice: new Map(), cfg: null };
    return { lado: c.lado, indice: PP_RAID_POPS.indexar(PP_RAID_POPS.generar(semilla, c), c.lado), cfg: c };
  }
  // el `sal` de PP_RAID_TIPOS.aplica para esos pops (con el filtro de casillas, si se da); sin pops, undefined
  const salDe = (pops, filtro) => (pops.cfg ? PP_RAID_POPS.paraAplica(pops.indice, pops.cfg, filtro) : undefined);
  // al reponer lo pendiente sobre los trozos `aqui`: las casillas de dentro (sin hielo) a las que llega el efecto de los pops salpicados que la acción
  // reventó fuera de ellos, para que su cadena vuelva a caer dentro
  function cadenaDesde(pops, zonas, fuera, aqui) {
    if (!pops.cfg) return [];
    const sal = PP_RAID_POPS.paraAplica(pops.indice, pops.cfg);
    return fuera.flatMap(([x, y]) => sal.efecto(x, y) || []).filter(c => aqui(c) && PP_RAID_TIPOS.tipoEn(zonas, c[0], c[1]) !== PP_RAID_TIPOS.HIELO);
  }
  // los toques que dan las conchas entre esas casillas reventadas [[x, y], ...] (pops.cfg.concha cada una)
  function toquesConchas(pops, celdas) {
    if (!pops.cfg) return 0;
    return pops.cfg.concha * celdas.filter(([x, y]) => PP_RAID_POPS.enCasilla(pops.indice, x, y, pops.lado) === PP_RAID_POPS.CODIGOS.concha).length;
  }
  // de las sorpresas [[x, y, premio], ...] que llegan, las que aún no se habían avisado (apunta las nuevas en `vistas`, un Set de «x,y»)
  function nuevas(vistas, ...listas) {
    const salen = [];
    for (const l of listas) for (const s of Array.isArray(l) ? l : []) {
      const k = s[0] + ',' + s[1];
      if (!vistas.has(k)) { vistas.add(k); salen.push([s[0], s[1], s[2]]); }
    }
    return salen;
  }
  return Object.freeze({ muertas, reglasDe, toques3, cfgSorpresa, sorpresasDe, cfgPops, popsDe, salDe, cadenaDesde, toquesConchas, nuevas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_REGLAS;

;
// Fans of Pop · RAID, cómo viaja una TANDA de la sincronía (aplicación, tarea 626: sale de sincronia.js para que no crezca). Piezas puras: la tanda en la forma
// de la red (aRed), cuántos objetos lleva (objetosDe) y qué objetos sueltos caben en una tanda (tomaSueltos). Sin reloj, azar, SAVE ni DOM.
// Una tanda = { acciones: [{ k, x, y, ... }], sueltos: { toques3, martillo, superbomba } }. Depende de PP_RAID_OBJETOS (se carga antes).
'use strict';
const PP_RAID_SINCRONIA_TANDA = (() => {
  const O = PP_RAID_OBJETOS;
  const repite = (o, n) => Array.from({ length: n }, () => o);

  // una tanda tal y como viaja: los toques [[x, y], ...] y los objetos (los del tablero y los sueltos)
  function aRed(t) {
    return {
      toques: t.acciones.filter(q => q.k === 'toque').map(q => [q.x, q.y]),
      objetos: [...t.acciones.filter(q => q.k !== 'toque').map(q => [q.k, q.x, q.y]), ...repite(['toques3'], t.sueltos.toques3), ...repite(['martillo'], t.sueltos.martillo), ...repite(['superbomba'], t.sueltos.superbomba)],
    };
  }
  // cuántos objetos de cada tipo lleva una tanda
  const objetosDe = t => O.suma(O.cuenta(t.acciones.map(q => q.k)), t.sueltos);
  // los objetos sueltos que caben en una tanda de `cupo` (el servidor no admite más objetos que la capacidad): { tomados, resto }
  function tomaSueltos(sueltos, cupo) {
    const toques3 = Math.min(sueltos.toques3, cupo), martillo = Math.min(sueltos.martillo, cupo - toques3);
    const superbomba = Math.min(sueltos.superbomba, cupo - toques3 - martillo);
    return {
      tomados: { ...O.cero(), toques3, martillo, superbomba },
      resto: { ...sueltos, toques3: sueltos.toques3 - toques3, martillo: sueltos.martillo - martillo, superbomba: sueltos.superbomba - superbomba },
    };
  }
  return Object.freeze({ aRed, objetosDe, tomaSueltos });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_TANDA;

;
// Fans of Pop · RAID, el REINTENTO de una tanda que falló por red (aplicación, tareas 695, ADR 418: sale de sincronia.js para que no crezca). Piezas puras, sin reloj,
// azar, SAVE ni DOM. Depende de PP_RAID_OBJETOS (se carga antes).
// · espera(n): los ms que se espera antes del intento n+1 tras n fallos seguidos: 1, 2, 4 y 8 s, y desde ahí cada 8 s.
// · pendiente(t): lo que una tanda por reintentar aún tiene sin confirmar, con la forma de lo «aún sin enviar» de la sincronía:
//   { acciones, golpes, debiles, danoDebil, sueltos } (todo a cero si no hay tanda). `danoDebil` = la vida que ya quitó en local con sus golpes al punto débil.
// · crea({ e, programa, cancela, emit, envia }): el ciclo de reintento sobre el estado `e` de la sincronía (e.retry = { t, n, listo, timer } o null; e.cerrando):
//   pospone(t) deja la tanda t por reintentar (avisa 'error' 'sin_red' solo la primera vez, y programa el intento si no se está cerrando); para() cancela el temporizador;
//   arranca() lo vuelve a programar si quedó parado.
'use strict';
const PP_RAID_SINCRONIA_REINTENTO = (() => {
  const ESPERAS_MS = Object.freeze([1000, 2000, 4000, 8000]);
  const espera = n => ESPERAS_MS[Math.min(Math.max(n, 1), ESPERAS_MS.length) - 1];
  const pendiente = t => (t
    ? { acciones: t.acciones, golpes: t.golpes, debiles: t.debiles, danoDebil: t.danoDebil || 0, sueltos: t.sueltos }
    : { acciones: [], golpes: 0, debiles: 0, danoDebil: 0, sueltos: PP_RAID_OBJETOS.cero() });
  function crea({ e, programa, cancela, emit, envia }) {
    function programaIntento() {
      const h = e.retry;
      h.timer = programa(() => { h.timer = null; h.listo = true; return envia(); }, espera(h.n));
    }
    function pospone(t) {
      const primera = !e.retry;
      if (primera) e.retry = { t, n: 0, listo: false, timer: null };
      e.retry.n++;
      e.retry.listo = false;
      if (primera) emit('error', 'sin_red');
      if (!e.cerrando) programaIntento();
    }
    function para() { if (e.retry) { cancela(e.retry.timer); e.retry.timer = null; } }
    function arranca() { if (e.retry && !e.retry.timer && !e.retry.listo) programaIntento(); }
    return Object.freeze({ pospone, para, arranca });
  }
  return Object.freeze({ espera, pendiente, crea, ESPERAS_MS });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_REINTENTO;

;
// Fans of Pop · RAID, cómo se pone al día el ESTADO de la sincronía con lo que llega del servidor (aplicación, tarea 626: sale de sincronia.js para que no
// crezca). Piezas puras: el depósito local (depositoDe), los anuncios vistos (anunciosDe) y el estado con lo aún sin enviar sumado (estadoDe). Sin reloj,
// azar, SAVE ni DOM. Depende de PP_RAID_DEPOSITO y PP_RAID_OBJETOS (se cargan antes).
// · depositoDe(r, extra, pend): `r` = la respuesta del servidor; `extra` = los toques de los «+3 toques» aún sin enviar; `pend` = los toques y golpes sin enviar.
// · anunciosDe(r, vistos): los anuncios del servidor sin bajar de los que ya apuntó la sincronía (una respuesta anterior no quita el hueco).
// · resumenDe(e, ahora, activo): el resumen del estado para la pantalla (con el depósito a esa hora).
// · estadoDe(r, { pb, golpes, objetos }): `pb` = burbujas reventadas aún sin enviar, `golpes` = vida del jefe ya quitada en local, `objetos` = los objetos sin enviar.
'use strict';
const PP_RAID_SINCRONIA_ESTADO = (() => {
  const D = PP_RAID_DEPOSITO, O = PP_RAID_OBJETOS;
  // el depósito local desde el del servidor: lo que ya ganó, más los «+3 toques» y menos los toques y golpes que aún no hemos enviado
  function depositoDe(r, extra, pend) {
    const resto = r.yo.toques >= r.deposito.capacidad ? 0 : (r.ahora - r.yo.desde) % r.deposito.cadaMs;
    let dep = { toques: r.yo.toques, desde: r.ahora - resto };
    if (extra) dep = D.meter(dep, extra, r.ahora, r.deposito).estado;
    if (!pend) return dep;
    const g = D.gastar(dep, pend, r.ahora, r.deposito);
    return g.ok ? g.estado : { toques: 0, desde: dep.desde };
  }
  function anunciosDe(r, vistos) {
    const a = { ...O.cero(), ...(r.yo.anuncios || {}) };
    return Object.fromEntries(O.TIPOS.map(k => [k, Math.max(a[k], vistos[k])]));
  }
  function estadoDe(r, { pb, golpes, objetos, vistos }) {
    return {
      inicio: r.inicio, fin: r.fin, semilla: r.semilla, total: r.total, vivas: Math.max(0, r.vivas - pb), vaciada: r.vaciada,
      jefe: { vida: r.jefe.vida, golpes: Math.min(r.jefe.vida, r.jefe.golpes + golpes), ...(r.jefe.equipo ? { equipo: r.jefe.equipo } : {}) },
      yo: { burbujas: r.yo.burbujas + pb, golpes: r.yo.golpes + Math.min(golpes, Math.max(0, r.jefe.vida - r.jefe.golpes)), cobrado: r.yo.cobrado, objetos: O.suma({ ...O.cero(), ...r.yo.objetos }, objetos), anuncios: anunciosDe(r, vistos) },
    };
  }
  // el resumen que ve la pantalla: `e` = el estado de la sincronía (id, s, dep, cfgDep, acabada), `ahora` = la hora del servidor estimada, `activo` = si el jefe está fuera
  function resumenDe(e, ahora, activo) {
    const deposito = { toques: D.toquesAhora(e.dep, ahora, e.cfgDep), capacidad: e.cfgDep.capacidad, cadaMs: e.cfgDep.cadaMs, faltaMs: D.faltaMs(e.dep, ahora, e.cfgDep) };
    return {
      id: e.id, ahora, inicio: e.s.inicio, fin: e.s.fin, semilla: e.s.semilla, total: e.s.total, vivas: e.s.vivas, vaciada: e.s.vaciada, acabada: e.acabada,
      jefe: { activo, vida: e.s.jefe.vida, golpes: e.s.jefe.golpes, ...(e.s.jefe.equipo ? { equipo: { ...e.s.jefe.equipo } } : {}) }, deposito, yo: { ...e.s.yo, objetos: { ...e.s.yo.objetos }, anuncios: { ...e.s.yo.anuncios } },
    };
  }
  return Object.freeze({ depositoDe, anunciosDe, estadoDe, resumenDe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_ESTADO;

;
// Fans of Pop · RAID, el ENVÍO de una tanda y qué hacer con su respuesta (aplicación, tarea 695, ADR 418: sale de sincronia.js para que no crezca). Sin reloj, azar, SAVE ni DOM:
// todo lo del estado de la sincronía entra por `ctx`. Depende de PP_RAID_TABLERO, PP_RAID_OBJETOS y PP_RAID_SINCRONIA_TANDA (se cargan antes).
// · propiasDe(t, forma, viva): las casillas que una tanda REPETIDA (el servidor ya la aplicó y su respuesta se perdió, así que viene con `reventadas: []`) reventó: las de sus acciones
//   (los pops de `forma(q)` y las `celdas` que reventó en local) que, con el estado del servidor ya puesto, están reventadas. Sin repetidos. Puede dar de más si otro jugador
//   reventó esa misma burbuja a la vez o antes (se paga un cofre de más): se acepta, es raro y el cofre solo se paga una vez (libreta de la raid).
// · crea(ctx) → { tomaTanda, manda, llamaRed, resuelve, confirma, fuerza }. ctx = { e (el estado de la sincronía), red, pelea, pideTrozos, forma, recibe, emit, reint (sincronia-reintento.js),
//   paraSondeo, resumen, siguiente, viva(x, y), maxTanda(), clave() }.
//   tomaTanda() saca del lote la próxima tanda (con su clave) o null; manda(t) envía la tanda t y resuelve su respuesta; resuelve(r, t) decide qué hacer con ella; confirma(datos, t) la da por buena; fuerza(acciones) vuelve a pedir sus trozos.
'use strict';
const PP_RAID_SINCRONIA_ENVIO = (() => {
  const T = PP_RAID_TABLERO;
  const O = PP_RAID_OBJETOS;
  const TA = PP_RAID_SINCRONIA_TANDA;

  function propiasDe(t, forma, viva) {
    const vistas = new Set(), fuera = [];
    for (const q of t.acciones) {
      for (const c of [...forma(q), ...q.celdas]) {
        const k = c[1] * T.LADO + c[0];
        if (vistas.has(k)) continue;
        vistas.add(k);
        if (!viva(c[0], c[1])) fuera.push([c[0], c[1]]);
      }
    }
    return fuera;
  }

  function crea({ e, red, pelea, pideTrozos, forma, recibe, emit, reint, paraSondeo, resumen, siguiente, viva, maxTanda, clave }) {
    // los objetos sueltos que caben en esta tanda (el servidor no admite más objetos que la capacidad); el resto espera a la siguiente
    function tomaSueltos(cupo) {
      const t = TA.tomaSueltos(e.sueltos, cupo);
      e.sueltos = t.resto;
      return t.tomados;
    }
    // lo del tablero (toques y objetos), los golpes y los golpes al punto débil JUNTOS, como mucho maxTanda(); y los objetos sueltos que quepan. La clave se fija aquí
    function tomaTanda() {
      const max = maxTanda();
      const acciones = e.lote.splice(0, max);
      const golpes = Math.min(e.pendG, max - acciones.length);
      e.pendG -= golpes;
      const quitados = e.debiles.splice(0, max - acciones.length - golpes), debiles = quitados.length;
      const sueltos = tomaSueltos(max - acciones.filter(q => q.k !== 'toque').length);
      return acciones.length || golpes || debiles || O.hay(sueltos) ? { acciones, golpes, debiles, danoDebil: quitados.reduce((a, d) => a + d, 0), sueltos, clave: pelea() ? clave() : null } : null;
    }
    // con golpes al punto débil (y el flag) va por pop_raid_pelear; sin objetos, por la función de siempre (pop_raid_tocar); con ellos, por pop_raid_jugar
    function llamaRed(t, toques, objetos, ids, vers) {
      if (pelea()) return red.pelear(e.id, t.clave, toques, t.golpes, t.debiles || 0, objetos, ids, vers);   // con la pelea, todo por ella: así cargan la barra de equipo
      const golpes = t.golpes + (t.debiles || 0);   // sin flag no se llega aquí con débiles (golpeDebil hace golpe()); por si acaso, valen como golpes
      return objetos.length ? red.jugar(e.id, toques, golpes, objetos, ids, vers) : red.tocar(e.id, toques, golpes, ids, vers);
    }
    async function manda(t) {
      const [ids, vers] = pideTrozos();
      const { toques, objetos } = TA.aRed(t);
      const r = await llamaRed(t, toques, objetos, ids, vers);
      e.vuelo = false;
      e.enviando = null;
      resuelve(r, t);
      await siguiente();
    }
    // vuelve a pedir el estado de los trozos de esas acciones (forzado, con versión 0)
    function fuerza(acciones) {
      for (const q of acciones) for (const [x, y] of [...forma(q), ...q.celdas]) e.forzar.add(T.trozoDe(x, y));
      e.sondeoPend = true;
    }
    // qué hacer con la respuesta de una tanda: si falla (salvo red con clave), no se reenvía; se vuelve a pedir lo que tocaba. Sus objetos
    // quedan como dudosos (el servidor pudo haberlos contado) hasta el siguiente estado, que dirá cuántos cuenta de verdad
    function resuelve(r, t) {
      if (r.ok) { e.retry = null; confirma(r.datos, t); return; }   // buena o `repetida` (el servidor ya la había aplicado): igual
      e.ultimoError = r.error;
      if (r.error === 'sin_red' && t.clave && !r.sinClave) { reint.pospone(t); return; }
      e.retry = null;
      e.dudosos = O.suma(e.dudosos, TA.objetosDe(t));
      emit('error', r.error);
      fuerza(t.acciones);
      if (r.error === 'raid_acabada') { e.acabada = true; paraSondeo(); emit('estado', resumen()); }
    }
    // la tanda valió; si el servidor se saltó algún objeto (tope, martillazo sin jefe), se avisa y se piden de nuevo los trozos de sus objetos.
    // Una repetida llega sin `reventadas`: sus propias salen de las casillas de la tanda que el estado del servidor ya trae reventadas
    function confirma(datos, t) {
      recibe(datos);
      const propias = datos.repetida ? propiasDe(t, forma, viva) : (datos.reventadas || []);
      if (propias.length) emit('propias', propias);
      const no = datos.rechazados || [];
      if (!no.length) return;
      emit('error', no[0].motivo);
      fuerza(t.acciones.filter(q => q.k !== 'toque'));
    }
    return Object.freeze({ tomaTanda, manda, llamaRed, resuelve, confirma, fuerza });
  }
  return Object.freeze({ crea, propiasDe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA_ENVIO;

;
// Fans of Pop · RAID, la sincronía (aplicación, tarea 448, ADR 243): lo que une el tablero compartido del servidor con la pantalla de este móvil.
// Guarda una COPIA LOCAL del tablero (PP_RAID_TABLERO), de las burbujas dobles ya tocadas (PP_RAID_DOBLES) y la versión de cada trozo, y hace:
//  · SONDEO: cada `cfg.red.sondeoMs` pregunta SOLO por los trozos que la pantalla tiene a la vista (mirar) y aplica los que cambiaron. Oculta no pregunta; acabada la raid, se para.
//    Cada arranca() abre un bucle nuevo (contador de generación): un sondeo que vuelve tras para() o de un arranca() nuevo no reprograma nada.
//  · TOQUES: tocar(x, y) y golpe() se aplican YA en la copia local si quedan toques en el depósito local, y se juntan en una TANDA que sale a los `tandaMs` o al juntar `tandaMax`
//    (toques y golpes JUNTOS, nunca más que la capacidad del depósito). Solo hay una petición en vuelo. Manda el servidor: al volver la respuesta, sus trozos y su depósito
//    sustituyen a lo local (lo aún no enviado se vuelve a aplicar encima, descontando lo que otro ya había reventado).
//  · OBJETOS (nodo n8): usar(k, x, y) con k = 'toques3' (mete toques en el depósito), 'bomba' o 'martillo' (un pop en su cuadrado o su fila, sin gastar toque; el martillo
//    sin casilla va contra el jefe). Se ven YA en local y viajan en la misma tanda; solo se respeta el tope por raid (el inventario es del móvil). Cada estado del servidor avisa
//    con 'objetos' de cuántos ha contado EN TOTAL y quien escucha descuenta lo que falte: una respuesta perdida no regala objetos (los de una tanda sin respuesta, pendientes).
//  · ANUNCIOS (tarea 495): anuncio(k, clave) pide huecos más de ese objeto (con la clave del anuncio si la hay) y lo anota en yo.anuncios (el tope de usar() lo cuenta).
//  · Un objeto que el servidor no admite (tope, martillazo sin jefe) se salta solo: viene en 'rechazados', se avisa con 'error' y se repiden sus trozos.
//  · SI UNA TANDA FALLA POR RED (sin_red; ADR 418, tarea 695) con clave (la de cada tanda, del puerto clave()), NO se da por perdida: queda
//    «por reintentar» (e.retry) y se reintenta con LA MISMA clave tras 1, 2, 4, 8 s y luego cada 8 s (espera de sincronia-reintento.js); el servidor, si ya la aplicó, la
//    contesta `repetida` y no cobra dos veces. Mientras espera, lo suyo cuenta como sin enviar (cada estado que llega lo vuelve a aplicar encima, y sus objetos están en
//    pendientes()) y las tandas nuevas se juntan detrás y salen después, en orden. 'error' 'sin_red' solo en el primer fallo. Una tanda REPETIDA (`repetida: true`, sin `reventadas`) saca sus 'propias' de sus casillas ya reventadas (sincronia-envio.js, `propiasDe`). Sin clave (pelea() falso, o `sinClave`: el servidor no tiene la función con clave) o con otro error
//    (sin_toques, fallo_servidor...) NO se reenvía a ciegas: se pide de nuevo el estado de los trozos que tocaba (forzado, con versión 0) y del depósito, y lo local se
//    corrige con lo que diga el servidor.
//  · PELEA (tarea 488): golpeDebil() es un golpe al punto débil del jefe CEO: viaja aparte (`debiles`) y en local quita 5 de vida si PP_RAID_PELEA.valeDebil a la hora estimada del
//    servidor, si no 1. Con `pelea()` va por pop_raid_pelear; sin él es un golpe() más. El estado del jefe lleva `equipo` (barra del golpe de equipo) si el servidor la manda.
//  · AVISOS: escucha(fn) con fn(nombre, datos): 'estado' (resumen: vivas, jefe, depósito, acabada, 'ahora' = la hora del servidor...), 'ajenas' ([[x, y], ...] reventadas por otros que aquí
//    seguían vivas), 'propias' (las que el servidor confirmó de esta tanda), 'objetos' (total que cuenta el servidor), 'yo' ({ burbujas, golpes } ya contados), 'sorpresas' (tarea 626:
//    [[x, y, premio], ...] las GANADAS aún no avisadas) y 'error' (el motivo).
//  · REGLAS (tareas 626 y 656): el estado trae `reglas` (1 si falta). Con 2 hay trozos caramelo, pinchos y cristal (PP_RAID_TIPOS) y sorpresas; con 3, hielo y pops salpicados
//    (PP_RAID_POPS, su cadena se aplica al momento). Se exponen reglas(), zonas(), tipoEn, sorpresaEn, sorpresas() y popEn(x, y) para pintarlas.
// Puertos (nada de Date.now ni setTimeout aquí): red (PP_RAID_RED), clave() (una clave única de 8 a 64 caracteres [A-Za-z0-9_-] para cada tanda y anuncio; sin él, no hay reintento), reloj() en ms, programa(fn, ms) → una función que lo cancela (o un objeto con
// cancel()), visible(). `raid` null = la de esta semana (se fija en la primera respuesta). `cfg` = PP_CFG.raid (red, deposito, faseFinal, objetos, dobles, pelea). `pelea()` dice si se pelea contra el jefe a la manera nueva (la pantalla pasa siempre `() => true`; por defecto, la manera de antes).
// Depende de PP_RAID_TABLERO, PP_RAID_DEPOSITO, PP_RAID_DOBLES, PP_RAID_TIPOS, PP_RAID_SORPRESA, PP_RAID_POPS, PP_RAID_SINCRONIA_REGLAS, PP_RAID_SINCRONIA_TANDA, PP_RAID_SINCRONIA_REINTENTO, PP_RAID_SINCRONIA_ENVIO, PP_RAID_SINCRONIA_ESTADO, PP_RAID_OBJETOS y PP_RAID_PELEA (se cargan antes).
'use strict';
const PP_RAID_SINCRONIA = (() => {
  const T = PP_RAID_TABLERO;
  const D = PP_RAID_DEPOSITO;
  const DOB = PP_RAID_DOBLES;
  const TP = PP_RAID_TIPOS;
  const R = PP_RAID_SINCRONIA_REGLAS;
  const TA = PP_RAID_SINCRONIA_TANDA;
  const ES = PP_RAID_SINCRONIA_ESTADO;
  const RE = PP_RAID_SINCRONIA_REINTENTO;
  const O = PP_RAID_OBJETOS;
  const P = PP_RAID_PELEA;
  const cancela = h => { if (typeof h === 'function') h(); else if (h && h.cancel) h.cancel(); };

  const muertas = R.muertas;
  const objetosDe = TA.objetosDe;

  function crea({ red, raid = null, cfg, reloj, programa, visible, pelea = () => false, clave = () => null }) {
    const tablero = T.crear();
    const tocadas = DOB.crear();
    const grietas = TP.crearGrietas();
    const versiones = new Array(T.TROZOS).fill(0);
    const oyentes = new Set();
    // lote: lo hecho en el tablero y aún sin enviar { k: 'toque' | 'bomba' | 'martillo', x, y, celdas } (celdas = las [x, y] que reventó de verdad
    // en local); sueltos: los objetos sin casilla aún sin enviar (toques3 y martillazos al jefe)
    const e = {
      id: raid, s: null, dep: null, cfgDep: cfg.deposito, desfase: 0, semilla: null, zonas: DOB.sinZonas(), reglas: 1, sorp: R.sorpresasDe(null, 1, raid, cfg), pops: R.popsDe(null, 1, raid, cfg), sorpAvisadas: new Set(),
      vista: new Set(), forzar: new Set(),
      lote: [], pendG: 0, debiles: [], sueltos: O.cero(), dudosos: O.cero(), enviando: null, vuelo: false, promesa: Promise.resolve(), quiereEnviar: false, sondeoPend: false, ultimoError: null, retry: null, cerrando: false,
      timerTanda: null, timerSondeo: null, corre: false, gen: 0, acabada: false, anunciosVistos: O.cero(),
    };
    const ahoraSrv = () => reloj() + e.desfase;
    const forma = q => (q.k === 'toque' ? TP.cruz(e.zonas, q.x, q.y) : O.golpes(q, cfg.objetos));   // los pops de cada acción (la cruz sin las vecinas de hielo; la superbomba, dos en cada casilla)
    // lo aún sin enviar: el lote y los sueltos, MÁS la tanda que espera su reintento (e.retry): todo cuenta igual para no volver atrás el tablero
    const reint = RE.crea({ e, programa, cancela, emit: (...a) => emit(...a), envia: () => envia() });   // una tanda con clave que falló por red espera su reintento (sincronia-reintento.js)
    // el envío de la tanda y su respuesta (sincronia-envio.js); `siguiente` y `viva` se resuelven al usarse
    const EN = PP_RAID_SINCRONIA_ENVIO.crea({ e, red, pelea, pideTrozos: () => pideTrozos(), forma, recibe: r => recibe(r), emit: (...a) => emit(...a), reint, maxTanda: () => maxTanda(), clave, paraSondeo: () => paraSondeo(), resumen: () => resumen(), siguiente: () => siguiente(), viva: (x, y) => T.viva(tablero, x, y) });
    const rp = () => RE.pendiente(e.retry && e.retry.t);
    const todas = () => (e.retry ? [...rp().acciones, ...e.lote] : e.lote);
    const sueltosTodos = () => O.suma(e.sueltos, rp().sueltos);
    const pendB = () => todas().reduce((a, t) => a + t.celdas.length, 0);
    const pendToques = () => todas().reduce((a, q) => a + (q.k === 'toque' ? q.coste : 0), 0);   // los toques del depósito que cuestan (los pinchos, 2)
    const pendMazazos = () => sueltosTodos().martillo * cfg.objetos.martilloJefe + sueltosTodos().superbomba * cfg.objetos.superbombaJefe;
    const pendDanoDebil = () => e.debiles.reduce((a, d) => a + d, 0) + rp().danoDebil;   // la vida que ya quitamos en local con golpes al punto débil aún sin enviar
    const hayPendiente = () => e.lote.length > 0 || e.pendG > 0 || e.debiles.length > 0 || O.hay(e.sueltos);
    const sinEnviar = () => objetosDe({ acciones: todas(), sueltos: sueltosTodos() });
    const maxTanda = () => Math.min(cfg.red.tandaMax, e.cfgDep.capacidad);
    const emit = (nombre, datos) => { for (const f of [...oyentes]) f(nombre, datos); };
    const jefeActivo = () => !e.acabada && !e.s.vaciada && e.s.jefe.golpes < e.s.jefe.vida && T.faseFinal(e.s.vivas, e.s.total, cfg.faseFinal);
    const paraSondeo = () => { cancela(e.timerSondeo); e.timerSondeo = null; };

    const resumen = () => (e.s ? ES.resumenDe(e, ahoraSrv(), jefeActivo()) : null);   // el estado como lo ve la pantalla (cuentas en sincronia-estado.js)

    // ---- lo que llega del servidor ----
    // vuelve a hacer en local lo aún sin enviar, sobre los trozos que acaban de llegar: cada acción da otra vez sus pops ahí, así que lo que otro
    // ya había reventado (el servidor ya lo descuenta de sus vivas y no será nuestro) no se cuenta dos veces
    // los pops de una acción sobre el tablero local: los del toque y los de un objeto van por separado (el cristal solo aguanta objetos)
    // `aqui` (opcional) limita la cadena de los pops salpicados a esas casillas; `cadena`, pops de cadena que vienen de fuera (cuentan como de toque)
    const pops = (q, celdas, aqui, cadena = []) => {
      const sal = R.salDe(e.pops, aqui), toque = q.k === 'toque';
      return TP.aplica(tablero, tocadas, grietas, e.zonas, toque ? [...celdas, ...cadena] : cadena, toque ? [] : celdas, sal);
    };
    function reponPendiente(puestos) {
      const aqui = ([x, y]) => puestos.has(T.trozoDe(x, y));
      for (const q of todas()) {
        const fuera = q.celdas.filter(c => !aqui(c));
        q.celdas = [...fuera, ...pops(q, forma(q).filter(aqui), aqui, R.cadenaDesde(e.pops, e.zonas, fuera, aqui)).reventadas];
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
      const gri = t.grietas ? T.deBase64(t.grietas) : null;
      T.ponerTrozo(grietas, t.n, gri && gri.length === T.BYTES_TROZO ? gri : new Uint8Array(T.BYTES_TROZO));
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
    // el estado y el depósito de la respuesta con lo aún sin enviar sumado (cuentas puras en sincronia-estado.js)
    const estadoDe = r => ES.estadoDe(r, { pb: pendB(), golpes: e.pendG + rp().golpes + pendDanoDebil() + pendMazazos(), objetos: sinEnviar(), vistos: e.anunciosVistos });
    const depositoDe = r => ES.depositoDe(r, sueltosTodos().toques3 * R.toques3(e.reglas, cfg), pendToques() + e.pendG + rp().golpes + e.debiles.length + rp().debiles);
    function recibe(r) {
      if (Number.isFinite(r.ahora)) e.desfase = r.ahora - reloj();
      if (e.id === null) e.id = r.id;
      const reglas = R.reglasDe(r);
      if (r.semilla !== e.semilla || reglas !== e.reglas) {   // los tipos de trozo y las sorpresas salen de la semilla y de las reglas
        e.semilla = r.semilla;
        e.reglas = reglas;
        e.zonas = TP.zonas(r.semilla, reglas, cfg);
        e.sorp = R.sorpresasDe(r.semilla, reglas, e.id, cfg);
        e.pops = R.popsDe(r.semilla, reglas, e.id, cfg);
      }
      const ajenas = aplicaTrozos(r.trozos || []);
      e.cfgDep = r.deposito;
      e.dep = depositoDe(r);
      e.s = estadoDe(r);
      if (r.acabada) { e.acabada = true; paraSondeo(); }
      e.dudosos = O.cero();   // este estado ya cuenta lo que hiciera una tanda sin respuesta
      if (ajenas.length) emit('ajenas', ajenas);
      emit('estado', resumen());
      const gana = R.nuevas(e.sorpAvisadas, r.yo.sorpresas, r.sorpresas);
      if (gana.length) emit('sorpresas', gana);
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
      reint.arranca();   // un para() cancelado dejó la tanda esperando: sigue
      return tick(e.gen);
    }
    function para() { e.corre = false; e.gen++; paraSondeo(); reint.para(); }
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
    function envia() {
      cancela(e.timerTanda);
      e.timerTanda = null;
      if (e.vuelo) { e.quiereEnviar = true; return Promise.resolve(); }
      const t = e.retry ? (e.retry.listo ? e.retry.t : null) : EN.tomaTanda();   // con una tanda esperando su reintento, las nuevas esperan detrás
      if (!t) return Promise.resolve();
      e.vuelo = true;
      e.enviando = t;
      e.promesa = EN.manda(t);
      return e.promesa;
    }
    // ---- toques, golpes y objetos ----
    const noPuede = () => (!e.s || !e.dep ? 'sin_estado' : e.acabada ? 'acabada' : null);
    // gasta `n` toques del depósito local (1, o 2 en un toque sobre pinchos); true si los había
    function gasta(n = 1) {
      const g = D.gastar(e.dep, n, ahoraSrv(), e.cfgDep);
      if (g.ok) e.dep = g.estado;
      return g.ok;
    }
    // hace en local una acción del tablero y la apunta en el lote; devuelve lo que reventó, lo que dejó tocado y lo que costó (un toque en pinchos, 2)
    function hace(k, x, y) {
      const q = { k, x, y, celdas: [], coste: k === 'toque' ? TP.coste(e.zonas, x, y) : 0 };
      const res = pops(q, forma(q));
      q.celdas = res.reventadas;
      e.lote.push(q);
      e.s.vivas = Math.max(0, e.s.vivas - res.reventadas.length);
      e.s.yo.burbujas += res.reventadas.length;
      return { ok: true, reventadas: res.reventadas, tocadas: res.tocadas, coste: q.coste };
    }
    function tocar(x, y) {
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      if (!T.dentro(x, y)) return { ok: false, motivo: 'fuera' };
      if (!gasta(TP.coste(e.zonas, x, y))) return { ok: false, motivo: 'sin_toques' };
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
      const n = R.toques3(e.reglas, cfg);
      e.dep = D.meter(e.dep, n, ahoraSrv(), e.cfgDep).estado;
      return { ok: true, toques: n };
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
    const pendientes = () => O.suma(O.suma(sinEnviar(), e.dudosos), e.enviando && !(e.retry && e.retry.t === e.enviando) ? objetosDe(e.enviando) : O.cero());
    // para el sondeo y manda tandas seguidas hasta que no queda nada pendiente ni en vuelo; { ok: true } o { ok: false, error } si una falla
    async function cierra() {
      para();
      e.cerrando = true;
      e.ultimoError = null;
      if (e.retry) e.retry.listo = true;   // la tanda por reintentar se intenta una vez más ya; si vuelve a fallar por red, sale con sin_red
      try {
        while (e.vuelo || hayPendiente() || e.retry) {
          if (e.vuelo) await e.promesa; else await envia();
          if (e.ultimoError) return { ok: false, error: e.ultimoError };
        }
        return { ok: true };
      } finally { e.cerrando = false; }
    }
    // ver un anuncio del objeto k da huecos más de ese objeto (servidor/223, tarea 495): { ok: true, tipo, anuncios } (ya anotado en el estado local: el tope
    // de usar() sube solo) o { ok: false, motivo[, sinClave] } ('tipo_no_vale', 'sin_anuncios', 'raid_acabada', 'sin_estado', 'sin_red'...)
    async function anuncio(k, claveAnuncio) {
      if (!O.TIPOS.includes(k)) return { ok: false, motivo: 'tipo_no_vale' };
      const mal = noPuede();
      if (mal) return { ok: false, motivo: mal };
      const r = await red.anuncioObjeto(e.id, k, claveAnuncio);
      if (!r.ok) return r.sinClave ? { ok: false, motivo: r.error, sinClave: true } : { ok: false, motivo: r.error };
      if (!r.datos.ok) return { ok: false, motivo: r.datos.motivo || 'sin_red' };
      e.anunciosVistos[k] = Math.max(e.anunciosVistos[k], r.datos.anuncios);
      if (e.s) e.s.yo.anuncios = { ...e.s.yo.anuncios, [k]: e.anunciosVistos[k] };
      emit('estado', resumen());
      return { ok: true, tipo: k, anuncios: r.datos.anuncios };
    }
    function escucha(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }

    return Object.freeze({
      raid: () => e.id, escucha, arranca, para, cierra, mirar, sondea, envia, tocar, golpe, golpeDebil, usar, anuncio, pendientes,
      estado: resumen, tablero: () => tablero, viva: (x, y) => T.viva(tablero, x, y), version: n => versiones[n],
      aguante: (x, y) => TP.aguante(tablero, tocadas, grietas, e.zonas, x, y),
      reglas: () => e.reglas, zonas: () => e.zonas, tipoEn: (x, y) => TP.tipoEn(e.zonas, x, y),
      popEn: (x, y) => PP_RAID_POPS.enCasilla(e.pops.indice, x, y, e.pops.lado),
      sorpresaEn: (x, y) => PP_RAID_SORPRESA.enCasilla(e.sorp.indice, x, y, e.sorp.lado),
      sorpresas: () => [...e.sorp.indice].map(([k, premio]) => [k % e.sorp.lado, Math.floor(k / e.sorp.lado), premio]),
    });
  }
  return Object.freeze({ crea, muertas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SINCRONIA;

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
// Fans of Pop · RAID, QUÉ CONSEJO DE LOLA TOCA con las reglas 2 (aplicación, tarea 626, nodo n7; docs/pop/tarea-626/diseno.md): la primera vez en una
// raid con reglas 2, el depósito de 100; y de cerca, la primera vez que se ve cada tipo nuevo de burbuja (caramelo, pinchos y cristal). La de la
// burbuja sorpresa sale cuando ya has ganado alguna y su ventana de premio no está abierta (la pide el bucle de pantalla.js). Las frases están en PP_TUTO (js/comun/pantallas/lola.js) y
// las dice PP_RAID_CAMINO.consejo, que solo habla si Lola está libre (si no, se vuelve a pedir en otro fotograma). Sin reloj, azar, SAVE ni DOM.
// · toca({ reglas, trozos, zonas, vistos, saltados, sorpresa }): la clave del consejo que toca ahora o null. `trozos` = los trozos que se ven de cerca
//   (null de lejos), `zonas` = el tipo de cada trozo (PP_RAID_TIPOS.zonas), `vistos` = los consejos ya dichos (SAVE.tuto), `saltados` = los que se pidieron
//   y Lola no dijo por tener los consejos apagados (no bloquean a los demás ni se repiten), `sorpresa` = ya ganaste alguna y su ventana está cerrada.
// · Reglas 3 (tarea 656): el trozo de hielo es un tipo más; y `pops` = los códigos de los pops salpicados que se ven de cerca (PP_RAID_POPS; null de
//   lejos), una función que los da (solo se llama si falta alguno por decir): la primera vez que se ve cada uno, su consejo. popsVisibles(rect, popEn,
//   viva) da los códigos de los pops aún vivos de un rectángulo { x0, y0, x1, y1 } (x1 e y1 fuera).
'use strict';
const PP_RAID_CONSEJOS = (() => {
  const DEPOSITO = 'raidDeposito', SORPRESA = 'raidSorpresa';
  // cada tipo nuevo con su consejo, en el orden en que se dicen si se ven a la vez
  const DE_TIPO = Object.freeze([[2, 'raidCaramelo'], [3, 'raidPinchos'], [4, 'raidCristal'], [5, 'raidHielo']]);   // códigos de PP_RAID_TIPOS
  const DE_POP = Object.freeze([[1, 'raidBurbujeante'], [2, 'raidPetalo'], [3, 'raidMolinillo'], [4, 'raidCohete'], [5, 'raidConcha']]);   // códigos de PP_RAID_POPS
  // los códigos de los pops salpicados de un rectángulo de casillas
  function popsVisibles(rect, popEn, viva) {
    const hay = new Set();
    for (let y = rect.y0; y < rect.y1; y++) for (let x = rect.x0; x < rect.x1; x++) { const p = popEn(x, y); if (p && viva(x, y)) hay.add(p); }
    return hay;
  }
  // el primer consejo de `lista` ([código, clave]) que falta y cuyo código está en `hay`
  const primero = (lista, hay, falta1) => (lista.find(([c, k]) => falta1(k) && hay.has(c)) || [])[1] || null;
  function toca({ reglas, trozos, zonas, vistos, saltados = new Set(), sorpresa = false, pops = null }) {
    if (!(reglas >= 2)) return null;
    const falta1 = k => !vistos[k] && !saltados.has(k);
    if (falta1(DEPOSITO)) return DEPOSITO;
    if (sorpresa && falta1(SORPRESA)) return SORPRESA;
    if (!trozos || !zonas) return null;
    const tipo = primero(DE_TIPO, new Set(trozos.map(t => zonas[t])), falta1);
    if (tipo || !pops || !DE_POP.some(([, k]) => falta1(k))) return tipo;
    return primero(DE_POP, pops(), falta1);
  }
  return Object.freeze({ toca, popsVisibles, DEPOSITO, CLAVES: Object.freeze([DEPOSITO, ...DE_TIPO.map(([, k]) => k), SORPRESA, ...DE_POP.map(([, k]) => k)]) });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CONSEJOS;

;
// Fans of Pop · RAID, el ANUNCIO VISTO SIN RED (aplicación, tarea 695, ADR 418): el anuncio visto entero que no llegó a apuntarse por falta de red
// se guarda en la partida y se manda al volver, con su clave, para que el servidor no lo sume dos veces. Sin globales de Pop, DOM ni reloj: todo
// entra por puertos. Usa la cola sin conexión de core (COLA.crea, docs/guia/core/cola.md).
// · entrada(raid, tipo, clave, regalo): lo que se guarda: la raid, el objeto, la clave y cuántos objetos regalaba ese anuncio (0 = solo huecos).
// · crea({ red (PP_RAID_RED), lista() (el array guardado en la partida), guarda(), da(entrada) (da el regalo: UNA vez, al llegar la respuesta buena) })
//   → { apunta(entrada), envia(), pendientes }. Cada entrada se manda con red.anuncioObjeto(raid, tipo, clave): bien (también repetida) → da();
//   sin red, sin cuenta o 'fallo_servidor' (HTTP 5xx, 429...) → se queda para luego (con la clave, reenviarlo es seguro), salvo si el fallo fue sin clave (`sinClave`: el servidor no
//   tiene la función con clave): se descarta; cualquier otro fallo (motivo de reglas) → se descarta sin regalo.
//   Si da() lanza (error de programación), se registra con console.warn y con el puerto opcional fallo(e, err) (la caja negra) y la entrada se da por mandada (no se reintenta: se regalaría dos veces).
'use strict';
const PP_RAID_ANUNCIO_PEND = (() => {
  const entrada = (raid, tipo, claveDe, regalo) => Object.freeze({ raid, tipo, clave: claveDe, regalo: regalo || 0 });
  const ESPERA = new Set(['sin_red', 'sin_cuenta', 'fallo_servidor']);   // sin_cuenta: aún no hay sesión; fallo_servidor: el servidor no contestó bien; se reintenta con la misma clave
  // la cola de core manda lo que lance envia(); un error con definitivo = true se descarta, cualquier otro se reintenta
  const falla = (definitivo, motivo) => Object.assign(new Error(String(motivo)), { definitivo });
  function crea({ red, lista, guarda, da, fallo = () => {} }) {
    // el regalo se da una sola vez: si da() falla, la entrada NO se queda en la cola (reintentarla daría el regalo otra vez); se avisa en consola
    function regala(e) {
      try { da(e); } catch (err) {
        console.warn('Pop: el anuncio de la raid ya se apuntó pero no se pudo dar el regalo (' + e.tipo + '); no se reintenta para no darlo dos veces', err);
        try { fallo(e, err); } catch (otro) { console.warn('Pop: no se pudo apuntar el fallo del anuncio', otro); }
      }
    }
    async function manda(e) {
      const res = await red().anuncioObjeto(e.raid, e.tipo, e.clave);
      if (res.ok && res.datos && res.datos.ok) { regala(e); return; }
      if (res.ok) throw falla(true, (res.datos && res.datos.motivo) || 'sin_motivo');
      throw falla(!ESPERA.has(res.error) || (res.error !== 'sin_cuenta' && !!res.sinClave), res.error);
    }
    const cola = COLA.crea({ lista, guarda, envia: manda, definitivo: err => !!(err && err.definitivo) });
    return Object.freeze({ apunta: e => cola.pon(e), envia: () => cola.envia(), get pendientes() { return cola.pendientes; } });
  }
  return Object.freeze({ entrada, crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO_PEND;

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
// · Con las reglas 2 (tarea 626), el caramelo, los pinchos, el cristal y la burbuja sorpresa los pinta PP_RAID_CERCA_TIPOS (cerca-tipos.js, que se
//   carga después): `aspecto(x, y)` de quien llama da su variante (PP_RAID_CERCA_TIPOS.variante); sin él, todas normales.
// · crea({ creaLienzo, imagen, doble, colores, caras, cara }) → { pinta(c, o), limpia() }; `imagen(k)` da el dibujo del botón de color k o null (entonces,
//   una burbuja por código); `doble(k)`, el de la burbuja doble de ese color (o null: se pinta como las demás); `cara(c, cx, cy, r, v)` pinta la carita número v (de 0 a caras - 1); `colores` = lista de [r, g, b].
//   Depende de PP_RAID_TABLERO, PP_RAID_CAMARA y PP_RAID_LEJOS.
'use strict';
const PP_RAID_CERCA = (() => {
  const Z_BURBUJAS = 18;   // desde aquí se pintan burbujas de verdad y se puede reventar
  const TOPE_CACHE = 480;   // con las reglas 2 hay más dibujos distintos (las especiales no van por color)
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
  function sombra(c, tam) {
    const m = tam / 2;
    c.fillStyle = 'rgba(150, 60, 110, 0.3)';
    c.beginPath(); c.ellipse(m, m + tam * 0.36, tam * 0.36, tam * 0.11, 0, 0, Math.PI * 2); c.fill();
  }
  function viva(c, tam, im, color, pintaCara, baja = false) {
    const m = tam / 2;
    sombra(c, tam);
    if (im) c.drawImage(im, tam * 0.02, 0, tam * 0.96, tam * 0.96); else burbujaCodigo(c, tam, color);
    if (baja) pintaCara(c, m, m * 1.16, tam * 0.25); else pintaCara(c, m, m * 0.98, tam * 0.3);
  }

  function crea({ creaLienzo, imagen, doble = () => null, colores, caras = 1, cara = () => {} }) {
    const cache = new Map();
    // el lienzo pequeño de la burbuja de color k con la carita v (o del relieve de la hundida) a `tam` píxeles de pantalla
    // `aspecto` = la variante de PP_RAID_CERCA_TIPOS (0 normal, 1 doble sin tocar; las especiales no dependen del color k)
    function sprite(k, v, tam, aspecto = 0) {
      const TP = PP_RAID_CERCA_TIPOS, propia = k !== HUNDIDA && TP.especial(aspecto), color = propia ? 0 : k;
      const clave = aspecto * 50000000 + (color + 1) * 100000 + v * 1000 + tam;
      let s = cache.get(clave);
      if (s) return s;
      if (cache.size >= TOPE_CACHE) cache.clear();
      s = creaLienzo(tam, tam);
      const c = s.getContext('2d');
      const nata = aspecto === TP.NATA ? doble(k) : null, suCara = (cc, cx, cy, r) => cara(cc, cx, cy, r, v);
      if (k === HUNDIDA) hundida(c, tam);
      else if (propia) TP.pinta(c, tam, aspecto, suCara, sombra);
      else viva(c, tam, nata || imagen(k), colores[k], suCara, !!nata);
      if (!propia || TP.guardable(aspecto)) cache.set(clave, s);   // un pop salpicado sin su icono cargado aún no se guarda (tarea 656)
      return s;
    }
    // el trozo del lienzo de 512x512 `origen` que cae en la ventana, estirado a su sitio
    function estira(c, origen, cam, vista) {
      const [bx, by] = PP_RAID_CAMARA.aTablero(cam, vista, vista.x, vista.y);
      c.imageSmoothingEnabled = cam.z < 2;   // muy de lejos, suave; al acercar, cada burbuja un cuadradito
      c.drawImage(origen, bx, by, vista.w / cam.z, vista.h / cam.z, vista.x, vista.y, vista.w, vista.h);
    }
    function casillas(c, { cam, vista, zona, tablero, escala, dibujo, aspecto = () => 0 }) {
      const T = PP_RAID_TABLERO, r = PP_RAID_CAMARA.visibles(cam, vista, zona);
      const tam = Math.max(4, Math.round(cam.z * escala / 2) * 2), paso = cam.z;   // de dos en dos píxeles: menos tamaños que guardar al pellizcar
      const [ox, oy] = PP_RAID_CAMARA.aPantalla(cam, vista, r.x0, r.y0), relieve = sprite(HUNDIDA, 0, tam);
      c.imageSmoothingEnabled = true;
      for (let y = r.y0; y < r.y1; y++) {
        for (let x = r.x0; x < r.x1; x++) {
          const px = ox + (x - r.x0) * paso, py = oy + (y - r.y0) * paso;
          if (T.viva(tablero, x, y)) { c.drawImage(sprite(PP_RAID_LEJOS.indiceColor(x, y, colores.length), caraDe(x, y, caras), tam, aspecto(x, y)), px, py, paso, paso); continue; }
          c.fillStyle = colorCss(dibujo.pixeles[y * 512 + x]);   // hundida: del color que le toca del dibujo
          c.beginPath(); c.arc(px + paso / 2, py + paso / 2, paso * 0.43, 0, Math.PI * 2); c.fill();
          c.drawImage(relieve, px, py, paso, paso);
        }
      }
    }
    // (quien llama ya ha recortado el lienzo a la bandeja) o = { cam, vista, zona, tablero, lejos (lienzo de puntos), dibujo (el dibujo escondido,
    // PP_RAID_DIBUJO: se usan sus `pixeles`), escala (píxeles reales por píxel de diseño), aspecto(x, y) (la variante de su dibujo: PP_RAID_CERCA_TIPOS) }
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
// Fans of Pop · RAID, el DIBUJO DE CERCA de las burbujas de las reglas 2 (adaptador de pantalla, tarea 626, nodo n5; docs/pop/tarea-626/diseno.md):
// caramelo, pinchos, cristal y la burbuja sorpresa, por código y con el estilo del boceto que eligió Pepins (05-12-2026). Cada una es la burbuja de
// siempre (su sombra en la bandeja, su cuerpo redondo con brillo y su carita) con lo suyo encima:
// · CARAMELO: naranja ámbar; se agrieta (1 grieta tras el primer pop, 2 tras el segundo) y lleva abajo el numerito de pops que le quedan.
// · PINCHOS: verde, un poco más pequeña, con pinchitos alrededor. · CRISTAL: celeste transparente con borde azul, dos reflejos y un escudito.
// · SORPRESA: arcoíris con dos brillitos. Si cae en un trozo de otro tipo, el cuerpo es arcoíris y lleva lo de su tipo (pinchos, grietas, escudito, nata).
// · HIELO (reglas 3, tarea 656): celeste hielo con escarcha. · POPS SALPICADOS (reglas 3): el icono de su burbuja de los niveles encima (lo pinta
//   PP_RAID_CERCA_POPS, cerca-pops.js). La variante es base (0 a 7) + 8 si es sorpresa + 16 x el código del pop (1 a 5).
// De lejos no cambia nada (la imagen de puntos es la de siempre). La nata sin sorpresa sigue con su dibujo de Pop (cerca.js).
// · variante(tipo, aguante, sorpresa, pop): el número del dibujo (lo que se guarda en la caché de cerca.js). Sin DOM: se prueba en los tests.
// · especial(v): ¿lo pinta este archivo (todo menos la normal y la nata sin sorpresa)? · pinta(c, tam, v, cara, sombra): la burbuja entera en un
//   lienzo de tam x tam; `cara(c, cx, cy, r)` pinta su carita y `sombra(c, tam)` la sombra en la bandeja (las de cerca.js).
// Lee de PP_RAID_TIPOS (los códigos de tipo). El numerito del caramelo es una cifra: no pasa por tr().
'use strict';
const PP_RAID_CERCA_TIPOS = (() => {
  const NORMAL = 0, NATA = 1, CARAMELO = 2, PINCHOS = 5, CRISTAL = 6, HIELO = 7, SORPRESA = 8, POP = 16;   // CARAMELO + 0, 1 o 2 según los pops que ya lleva
  const TAU = Math.PI * 2;
  // el número del dibujo: el tipo (con el caramelo según su aguante y la nata solo entera) más SORPRESA si lo es
  function variante(tipo, aguante, sorpresa, pop = 0) {
    const T = PP_RAID_TIPOS;
    let v = NORMAL;
    if (tipo === T.NATA && aguante >= 2) v = NATA;
    else if (tipo === T.CARAMELO) v = CARAMELO + 3 - Math.max(1, Math.min(3, aguante));
    else if (tipo === T.PINCHOS) v = PINCHOS;
    else if (tipo === T.CRISTAL) v = CRISTAL;
    else if (tipo === T.HIELO) v = HIELO;
    return v + (sorpresa ? SORPRESA : 0) + (pop > 0 ? pop * POP : 0);
  }
  const base = v => v % SORPRESA;
  const esSorpresa = v => (v & SORPRESA) !== 0;
  const popDe = v => Math.floor(v / POP);
  const especial = v => v >= SORPRESA || base(v) >= CARAMELO;
  // ¿se puede guardar en la caché? No mientras el icono de su pop salpicado no haya cargado (cerca-pops.js)
  const guardable = v => popDe(v) === 0 || typeof PP_RAID_CERCA_POPS === 'undefined' || PP_RAID_CERCA_POPS.listo(popDe(v));
  const quedanCaramelo = v => 3 - (base(v) - CARAMELO);   // 3, 2 o 1

  // los colores del cuerpo: claro (arriba a la izquierda), el suyo y el del borde
  const CUERPO = Object.freeze({
    [NORMAL]: ['#ffd1e3', '#ff8fbd', '#e0679a'], [NATA]: ['#ffd1e3', '#ff8fbd', '#e0679a'],
    [CARAMELO]: ['#ffe9a8', '#f59f00', '#c46a00'], [PINCHOS]: ['#c8f7d4', '#38c172', '#1f8f50'], [HIELO]: ['#f2fbff', '#9fd8ff', '#5aa9e0'],
  });
  const ARCOIRIS = Object.freeze(['#ff5d8f', '#ffb84d', '#ffe14d', '#6fdc8c', '#5ec8ff', '#ff8fe0']);
  const colores = v => CUERPO[base(v) >= CARAMELO && base(v) < PINCHOS ? CARAMELO : base(v)] || CUERPO[NORMAL];
  // en coordenadas del boceto (lienzo de 100, burbuja de radio 40 centrada en 50, 52) a las del sprite
  const enSprite = (m, r) => ([x, y]) => [m + (x - 50) / 40 * r, m + (y - 52) / 40 * r];
  function linea(c, puntos, color, ancho) {
    c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }
  function brillo(c, m, r) {
    c.fillStyle = 'rgba(255, 255, 255, 0.7)';
    c.beginPath(); c.ellipse(m - r * 0.4, m - r * 0.5, r * 0.26, r * 0.15, -0.55, 0, TAU); c.fill();
  }
  function cuerpoArcoiris(c, m, r) {
    const g = c.createLinearGradient(m - r, m - r, m + r, m + r);
    ARCOIRIS.forEach((col, i) => g.addColorStop(i / (ARCOIRIS.length - 1), col));
    return g;
  }
  // el reborde oscuro de fuera, como el de las burbujas de Yoshi (Pepins, 05-12-2026: «¿no les falta el reborde negro?»)
  function reborde(c, m, r) {
    c.strokeStyle = 'rgba(70, 25, 55, 0.85)'; c.lineWidth = Math.max(1.2, r * 0.09);
    c.beginPath(); c.arc(m, m, r * 0.97, 0, TAU); c.stroke();
  }
  // el cuerpo redondo: degradado del tipo (o arcoíris), borde y brillo. El cristal, transparente con borde azul. Todos con el reborde oscuro
  function cuerpo(c, m, r, v) {
    if (base(v) === CRISTAL && !esSorpresa(v)) {
      c.fillStyle = 'rgba(216, 243, 255, 0.78)'; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill();
      c.strokeStyle = '#3fa9f5'; c.lineWidth = Math.max(1.5, r * 0.13); c.beginPath(); c.arc(m, m, r * 0.86, 0, TAU); c.stroke();
      reborde(c, m, r);
      return;
    }
    const [claro, suyo, borde] = colores(v);
    let relleno = cuerpoArcoiris(c, m, r);
    if (!esSorpresa(v)) { relleno = c.createRadialGradient(m - r * 0.3, m - r * 0.4, r * 0.1, m, m, r); relleno.addColorStop(0, claro); relleno.addColorStop(1, suyo); }
    c.fillStyle = relleno; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill();
    c.strokeStyle = esSorpresa(v) ? 'rgba(255, 255, 255, 0.85)' : borde; c.lineWidth = Math.max(1, r * 0.07);
    c.beginPath(); c.arc(m, m, r * 0.96, 0, TAU); c.stroke();
    if (base(v) === CRISTAL) { c.strokeStyle = '#3fa9f5'; c.lineWidth = Math.max(1.5, r * 0.11); c.beginPath(); c.arc(m, m, r * 0.86, 0, TAU); c.stroke(); }
    reborde(c, m, r);
    brillo(c, m, r);
  }
  // los pinchitos (detrás del cuerpo): 10 triángulos del borde hacia fuera
  function pinchos(c, m, r) {
    c.fillStyle = '#1f8f50';
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10, d = 0.2;
      c.beginPath();
      c.moveTo(m + Math.cos(a - d) * r * 0.9, m + Math.sin(a - d) * r * 0.9);
      c.lineTo(m + Math.cos(a) * r * 1.3, m + Math.sin(a) * r * 1.3);
      c.lineTo(m + Math.cos(a + d) * r * 0.9, m + Math.sin(a + d) * r * 0.9);
      c.closePath(); c.fill();
    }
  }
  // las grietas del caramelo (1 tras el primer pop, 2 tras el segundo) y el numerito de pops que le quedan, en su pastilla
  function caramelo(c, m, r, v) {
    const q = quedanCaramelo(v), p = enSprite(m, r), ancho = Math.max(1.5, r * 0.11);
    if (q < 3) linea(c, [[50, 14], [46, 30], [54, 38], [48, 50]].map(p), '#7a3d00', ancho);
    if (q < 2) linea(c, [[86, 40], [70, 48], [74, 64]].map(p), '#7a3d00', ancho);
    const tam = Math.max(7, Math.round(r * 0.5)), y = m + r * 0.74;
    c.fillStyle = 'rgba(255, 246, 214, 0.95)'; c.beginPath(); c.roundRect(m - tam * 0.5, y - tam * 0.55, tam, tam * 1.1, tam * 0.4); c.fill();
    c.fillStyle = '#7a3d00'; c.font = `900 ${tam}px "Baloo 2", Nunito, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(q), m, y + tam * 0.06);
  }
  // el escudito del cristal (abajo) y sus dos reflejos (arriba)
  function cristal(c, m, r) {
    const p = enSprite(m, r), ancho = Math.max(1.2, r * 0.12);
    linea(c, [[28, 30], [38, 23]].map(p), '#fff', ancho);
    linea(c, [[66, 25], [74, 34]].map(p), '#fff', ancho);
    const pts = [[50, 68], [61, 72], [61, 80], [50, 92], [39, 80], [39, 72]].map(p);
    c.fillStyle = '#3fa9f5'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, r * 0.05);
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  }
  // la nata por encima (una sorpresa en un trozo de nata sin tocar): el gorro blanco del boceto
  function nata(c, m, r) {
    const p = enSprite(m, r), q = [[16, 40], [22, 18], [50, 16], [78, 18], [84, 40], [74, 34], [64, 40], [56, 30], [46, 38], [36, 30], [28, 40], [22, 34]].map(p);
    c.fillStyle = '#fffaf0'; c.strokeStyle = '#f1dcc0'; c.lineWidth = Math.max(1, r * 0.05);
    c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  }
  // la escarcha del hielo: tres rayitas blancas en estrella abajo a la derecha
  function escarcha(c, m, r) {
    const x = m + r * 0.48, y = m + r * 0.42, s = r * 0.24;
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; linea(c, [[x - Math.cos(a) * s, y - Math.sin(a) * s], [x + Math.cos(a) * s, y + Math.sin(a) * s]], '#fff', Math.max(1, r * 0.07)); }
  }
  // un brillito de 4 puntas en (x, y), de radio s
  function destello(c, x, y, s) {
    c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? s * 0.32 : s; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.closePath(); c.fill(); c.stroke();
  }
  function brillitos(c, m, r) {
    c.fillStyle = '#fff'; c.strokeStyle = '#ff6fa5'; c.lineWidth = Math.max(0.8, r * 0.04);
    destello(c, m + r * 0.78, m - r * 0.86, r * 0.34);
    destello(c, m - r * 0.92, m + r * 0.62, r * 0.24);
  }
  // la burbuja entera de la variante v (especial(v)) en un lienzo de tam x tam
  function pinta(c, tam, v, cara, sombra) {
    const m = tam / 2, b = base(v), r = tam * (b === PINCHOS ? 0.35 : 0.42);
    sombra(c, tam);
    if (b === PINCHOS) pinchos(c, m, r);
    cuerpo(c, m, r, v);
    if (b === NATA) nata(c, m, r);
    cara(c, m, b === NATA ? m * 1.16 : m * 0.98, tam * (b === PINCHOS || b === NATA ? 0.25 : 0.29));
    if (b >= CARAMELO && b < PINCHOS) caramelo(c, m, r, v);
    if (b === CRISTAL) cristal(c, m, r);
    if (b === HIELO) escarcha(c, m, r);
    if (esSorpresa(v)) brillitos(c, m, r);
    if (popDe(v) > 0 && typeof PP_RAID_CERCA_POPS !== 'undefined') PP_RAID_CERCA_POPS.encima(c, m, r, popDe(v));
  }
  return Object.freeze({ NORMAL, NATA, CARAMELO, PINCHOS, CRISTAL, HIELO, SORPRESA, POP, variante, especial, guardable, esSorpresa, popDe, quedanCaramelo, pinta });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CERCA_TIPOS;
