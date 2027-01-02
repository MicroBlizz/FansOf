// Fans Of · paquete games/pop/paquetes/juego-10.js (construir, ADR 276): 14 archivos; la tabla de líneas va en games/pop/paquetes/juego-10.js.lineas.json
// Fans of Pop · CÓMO SE CONSIGUEN LOS COMPAÑEROS EN EL JUEGO (aplicación; tarea #142, ADR 157, nodo n7). El rescate de un nivel (solo la primera vez en tu vida, sin elegir a quién dejar), el cofre de estrellas, el primer jefe
// (MechaVaca), los duelos contra la máquina (Patito, Zorrito y Hurón) y el compañero de un premio del pase o de la Feria (ppDaPremio,
// js/comun/tienda/ofertas.js). Cada uno se anuncia con un aviso flotante («¡Nuevo compañero: X!» o «+1 X repetido»). Las reglas (quién sale, qué
// escalón o tramo da cuál) son puras, en js/comun/coleccion/coleccion.js; aquí solo se lee el azar (Math.random), la partida guardada y el dibujo.
// Con el flag cerrado, nada de esto hace nada y Pop sigue como siempre.
'use strict';
/* ---------- conseguir uno y avisarlo ---------- */
// conseguir un compañero por una vía y anunciarlo (el rescate lo anuncia su ventana). Devuelve el resultado de la regla
function ppViaGana(id, rescate = false) {
  const r = ppColeGana(id, rescate);
  if (r.ok && !rescate) ppViaAviso(id, r);
  return r;
}
// el texto del aviso: nuevo, repetido o repetido que ya no hace falta (sus monedas)
function ppViaTexto(id, r) {
  const n = tr(ppSlimeDe(id).nombre);
  if (r.nuevo) return tr('¡Nuevo compañero: {n}!', { n });
  return r.sobra ? tr('+1 {n} repetido · +{m} monedas', { n, m: r.sobra }) : tr('+1 {n} repetido', { n });
}
// el aviso flotante, encima de las ventanas (sin tapar los botones: no se puede tocar) y se va solo; varios se apilan
function ppViaAviso(id, r) {
  let caja = $pp('#pp-via-avisos');
  if (!caja) { caja = document.createElement('div'); caja.id = 'pp-via-avisos'; $pp('#pp-ui').appendChild(caja); }
  const el = document.createElement('div');
  el.className = 'pp-via-aviso' + (r.nuevo ? ' pp-via-nuevo' : '');
  el.innerHTML = `${ppViaDibujoHtml(id, 44)}<b>${ppViaTexto(id, r)}</b>`;
  caja.appendChild(el);
  play('ppPremio');
  setTimeout(() => el.remove(), 3400);
}
// el dibujo en HTML (texto): el de Yoshi si ya está; si no, el SVG de los Animales o la bolita de color de los de siempre
function ppViaDibujoHtml(id, px) {
  if (ppTieneImg('sl-' + id) || !PP_COMP.NUEVOS[id]) return ppIcono('sl-' + id, px, ppSlimeDe(id).color);
  return `<span class="pp-ico pp-via-svg" style="width:${px}px;height:${px}px">${ppCompSvg(id)}</span>`;
}
// un compañero como premio (escalón del pase o tramo de la Feria): su dibujo y su nombre
const ppViaPremioHtml = (id, px) => `<span class="pp-precio">${ppViaDibujoHtml(id, px)}${tr(ppSlimeDe(id).nombre)}</span>`;

/* ---------- al ganar un nivel (ppSalaHecha, js/comun/partida/partida.js) ---------- */
// `nuevo`: el nivel era nuevo en el camino; `presos`: los atrapados del nivel. Los rescatados quedan en T.rescates
function ppViasAlGanar(T, nuevo, presos) {
  if (presos.length) T.rescates = presos.map(id => (T.rescateCopia ? ppViaCopia(id) : ppViaRescata(id)));
  ppLlegada();   // el jefe del Jardín trae al equipo (llegada-juego.js): antes que MechaVaca, para que tengan sitio
  for (let k = 0; k < ((T.premio && T.premio.cofresAbiertos) || 0); k++) ppViaGana(PP_COLE.deCofre(ppCole(), Math.random));
  const jefe = nuevo && T.d.jefe ? PP_COLE.deJefe(ppCole()) : null;
  if (jefe) ppViaGana(jefe);
  if (T.nim) ppViaDuelo(!!T.d.jefe);   // un nivel con duelo (jefe, o difícil fuera de fácil) es una victoria contra la máquina
  if (typeof PP_MIS !== 'undefined') PP_MIS.alGanar();   // los místicos y el mítico se recargan con cada victoria (js/comun/misticos/misticos.js)
}
// un atrapado rescatado: a la colección (solo la primera vez en tu vida) y a su equipo si hay sitio. { id, nuevo, enEquipo }
function ppViaRescata(id) {
  const r = ppColeGana(id, true);
  if (r.ok && r.nuevo) PP_P.rescatados.push(id);   // para la ventana del final del camino
  return { id, nuevo: !!(r.ok && r.nuevo), enEquipo: ppEquipoDe(PP_COLE.modoDe(id)).includes(id) };
}
// la copia del hueco de copia (PP_RESCATES, js/comun/partida/tablero.js): un repetido para subirle estrellas, con su aviso. { id, nuevo, enEquipo }
function ppViaCopia(id) {
  ppViaGana(id);
  return { id, nuevo: false, enEquipo: ppEquipoDe(PP_COLE.modoDe(id)).includes(id) };
}
// una victoria contra la máquina (`jefe`: un jefe del camino): cuenta para los logros y da los compañeros que ya tocan
function ppViaDuelo(jefe) {
  const r = PP_COLE.cuentaDuelo(ppCole(), jefe);
  ppColeGuarda(r.nuevos.reduce(ppColeMete, r.estado));
  for (const id of r.nuevos) ppViaAviso(id, { nuevo: true, sobra: 0 });
}

/* ---------- la ventana del rescate con el flag: la pantalla de victoria de siempre (tarea #261) ---------- */
// Es la misma que un nivel normal (js/comun/victoria/pantalla-victoria.js: fondo de color, monedas que vuelan, Doblar, COMPARTIR, TIENDA) y, dentro del
// panel, el compañero nuevo. Ya no hay que elegir ni echar a nadie: si su equipo estaba lleno, se le pone desde Mi equipo
function ppVentanaRescateCole(rescates) {
  const t = ppAbreVictoria('', false, undefined, { vuelta: () => ppVentanaRescateCole(rescates) });
  const panel = t.querySelector('.pp-vic-panel') || t;
  panel.insertAdjacentHTML('beforeend', rescates.map(x => `<p class="pp-sub"><b>${tr('¡{n} se une a tu colección!', { n: tr(ppSlimeDe(x.id).nombre) })}</b></p>`).join(''));
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const x of rescates) fila.appendChild(ppFichaSlime(x.id, true));
  panel.appendChild(fila);
  const fuera = rescates.find(x => !x.enEquipo);
  if (fuera) ppRescateEquipoLleno(panel, fuera);
  t.appendChild(ppBoton(tr('¡SIGUIENTE!'), 'pp-btn', ppPrimerosSiguiente));
  ppTutorial('escondidos');   // Lola, la primera vez que rescatas: hay más en las burbujas arcoíris (tarea #354)
}
// el aviso de «Equipo lleno» con el botón que lleva a Mi equipo (se va al camino y abre la pestaña de su modo)
function ppRescateEquipoLleno(panel, fuera) {
  panel.insertAdjacentHTML('beforeend', `<p class="pp-sub">${tr('Equipo lleno: cámbialo cuando quieras en Mi equipo.')}</p>`);
  panel.appendChild(ppBoton(tr('MI EQUIPO'), 'pp-btn2 pp-menta', () => { ppAlCamino(); PP_ALB.modo = PP_COLE.modoDe(fuera.id); ppVentanaCompaneros('equipo'); }));
}

;
// Fans of Pop · EL CONSEJO DE LOLA AL PERDER (adaptador; tarea 547 del tablero, ADR 287): en la ventana de «¡Casi!» / «¡Sin toques!», desde la
// primera derrota, Lola dice qué compañero te ayudaría con ese nivel (Arkioner, 4-12-2026: «información de calidad y rápido»). Si lo tienes,
// el botón PONÉRMELO lo mete en tu equipo de Niveles (en lugar del que menos ayuda ahí); si no, dice dónde se consigue; si ya lo llevas y
// puedes pagarla, que le subas una estrella. La regla (a quién y por qué) es PP_CONSEJO (js/comun/coleccion/consejo-reglas.js); aquí, el flag,
// los textos y los botones. Sale aunque los consejos de Lola estén apagados: no es el tutorial. Sin flag (Arkioner, 4-12-2026). Lo llama ppVentanaSinToques (js/comun/pantallas/pantallas.js) con PP_CONSEJO_VISTA.pon(t).
'use strict';
const PP_CONSEJO_VISTA = (() => {
  // lo que hace cada compañero contra lo que hay en el nivel (`motivo` de PP_CONSEJO: 1 a 13, el tipo de burbuja que prefiere; o tubo y agujero; o su forma de ayudar)
  const HACE = Object.freeze({
    1: 'Rompe el hielo.', 2: 'Abre las conchas.', 3: 'Apaga los cohetes.', 4: 'Hace pop en las burbujeantes.', 13: 'Hace pop en los planetas.', 16: 'Hace pop en la burbuja gigante.', agujero: 'Usa los agujeros gemelos.',
    5: 'Hace pop en los pétalos.', 6: 'Hace pop en las aspas.', 8: 'Hace pop en las aspas grandes.', 9: 'Hace pop en las aspas largas.',
    10: 'Hace pop en los camaleones.', 11: 'Hace pop en los camaleones.', 12: 'Hace pop en las monedas.', tubo: 'Usa las tuberías del túnel.',
    lluvia: 'Hace pop en burbujas por ti.', toques: 'Te da toques de más.', rescate: 'Te salva si te quedas sin toques.',
  });
  const nombre = id => tr(ppSlimeDe(id).nombre);
  // ¿puede subirle ya una estrella? (repetidos de sobra y monedas para pagarla)
  function pasa(e, id) {
    const s = PP_COMP_VISTA.siguienteEstrella(e, id);
    return s.puede && SAVE.monedas >= s.monedas;
  }
  // el consejo para el nivel que se acaba de perder (solo en los de Niveles: en pesadilla y en duelos los compañeros ayudan de otra forma)
  function consejo(T) {
    if (!T || !T.d || ppModoDeNivel(T.d) !== 'N') return null;
    const e = ppCole();
    return PP_CONSEJO.elige({
      e, obst: PP_CONSEJO.obstaculos(T.esp, T.mask),
      fxDe: id => (e.tiene[id] ? ppFxDe(id) : ppSlimeDe(id).fx || {}),
      pasa: id => pasa(e, id),
    });
  }
  // dónde se consigue uno que te falta: un rescate dice su mundo y su nivel; los demás, la frase del álbum (js/comun/coleccion/pantalla-album.js)
  function donde(id) {
    const et = PP_COMP_VISTA.etiqueta(id);
    if (PP_COMP.INFO[id].via.t === 'rescate' && et && et.datos) return tr('Se rescata en {m}, nivel {n}.', { m: tr(PP_MUNDOS[et.datos.m].nombre), n: et.datos.n });
    return tr('Cómo se consigue:') + ' ' + ppAlbVia(id);
  }
  function frase(c) {
    const n = nombre(c.id), hace = tr(HACE[c.motivo] || '');
    if (c.tipo === 'poner') return (c.fuera ? tr('¡Lleva a {n} en lugar de {f}!', { n, f: nombre(c.fuera) }) : tr('¡Lleva a {n}!', { n })) + ' ' + hace;
    if (c.tipo === 'conseguir') return tr('{n} te ayudaría.', { n }) + ' ' + hace;
    return tr('Sube de estrella a {n}: ayudará más.', { n });
  }
  const globo = (caja, texto) => { caja.querySelector('.pp-consejo-globo').innerHTML = `<p>${ppEsc(texto)}</p>`; };
  // PONÉRMELO: lo mete en el equipo de Niveles (quitando antes al que sale); el siguiente ¡OTRA VEZ! ya juega con él
  function ponerlo(c, caja, boton) {
    let r = c.fuera ? PP_COLE.quita(ppCole(), 'N', c.fuera) : { ok: true, estado: ppCole() };
    if (r.ok) r = PP_COLE.pon(r.estado, 'N', c.id);
    boton.remove();
    if (!r.ok) { globo(caja, ppAlbError(r.error)); return; }
    ppColeGuarda(r.estado); play('ppPremio'); ppVibra([20, 30, 20]);
    globo(caja, tr('¡Listo! {n} ya está en tu equipo.', { n: nombre(c.id) }));
  }
  // IR, para uno que te falta (Arkioner, 4-12-2026: «es su siguiente pantalla»): un rescate de un mundo ya abierto lleva a ese mundo del
  // camino; los demás (y un rescate de un mundo que aún no tienes), a su ficha del álbum, con cómo se consigue y su botón de compra si es de la tienda
  function ir(id) {
    const et = PP_COMP_VISTA.etiqueta(id), m = et && et.datos ? et.datos.m : -1;
    if (PP_COMP.INFO[id].via.t === 'rescate' && m >= 0 && PP_P && ppMundoAlcanzado(m)) { ppMapaVer(m, 0); ppAlCamino(); return; }
    ppVentanaCompanero(id);
  }
  // el botón: PONÉRMELO, IR (uno que te falta) o VER (su ficha, para subirle la estrella)
  function boton(c, caja) {
    if (c.tipo === 'poner') { const b = ppBoton(tr('PONÉRMELO'), 'pp-btn pp-consejo-btn', () => ponerlo(c, caja, b)); return b; }
    if (c.tipo === 'conseguir') return ppBoton(tr('IR'), 'pp-btn2 pp-consejo-btn', () => ir(c.id));
    return ppBoton(tr('VER'), 'pp-btn2 pp-consejo-btn', () => ppVentanaCompanero(c.id));
  }
  // lo pone dentro del panel de la ventana de derrota `t`
  function pon(t) {
    const c = consejo(PP_P && PP_P.T), panel = t && t.querySelector('.pp-vic-panel');
    if (!c || !panel || !ppPrimerosVe('equipo')) return;   // con el equipo cerrado no hay a quién llevar
    const caja = document.createElement('div');
    caja.className = 'pp-consejo';
    const sitio = c.tipo === 'conseguir' ? `<p class="pp-consejo-donde">${ppEsc(donde(c.id))}</p>` : '';
    caja.innerHTML = `<div class="pp-consejo-cara">${ppViaDibujoHtml('lola', 48)}</div>`
      + `<div class="pp-consejo-globo"><p>${ppEsc(frase(c))}</p>${sitio}</div>`
      + `<div class="pp-consejo-cara">${ppViaDibujoHtml(c.id, 48)}</div>`;
    caja.appendChild(boton(c, caja));
    panel.appendChild(caja);
    ppVicEncaja(t);
  }
  return Object.freeze({ pon });
})();

;
// Fans of Pop · LA LLEGADA DEL EQUIPO en el juego (aplicación y pantalla; tarea 1046): al ganar al jefe del Jardín (en cualquier dificultad) o
// al saltarlo con perlas llegan Becario, CrazyBunny y Cofre (los que falten; reglas en llegada-reglas.js) y se abre el equipo. Se entregan al
// ganar (ppViasAlGanar) o, saltando o en una partida que ya lo había pasado, al llegar al camino (ppAlLlegarAlCamino). La ventana con la
// explicación de Lola sale en el camino; con los consejos apagados solo quedan los avisos de compañero nuevo. Lo pendiente de ver: SAVE.llegada.
'use strict';
PP_TUTO.llegada = [{ t: '¡Ya tienes equipo! Toca MI EQUIPO.', encima: true }];
PP_TUTO.llegadaEquipo = [{ t: 'Aquí está tu equipo. ¡Te ayuda en los niveles!', encima: true }];
// entrega lo que falte, si ya toca; solo la primera vez deja algo que enseñar
function ppLlegada() {
  if (!ppAvanceJardin(PP_P)) return;
  const r = PP_LLEGADA.entrega(ppCole()), abre = !(SAVE.estrenos || {}).equipo;
  if (!abre && !r.llegan.length) return;
  SAVE.estrenos = { ...SAVE.estrenos, equipo: 2 };   // abierto para siempre, aunque se empiece el camino de nuevo
  for (const id of r.llegan) SAVE.vistos[id] = true;
  if (r.llegan.length) SAVE.llegada = [...r.llegan];
  else if (SAVE.primeros === 'nueva') SAVE.llegada = [...PP_LLEGADA.IDS];   // se abre el equipo y ya los tenía: se le enseñan igual
  // en una partida nueva, lo ganado antes esperaba en el álbum: ahora entra en su equipo (Niveles, Duelos o Pesadilla) si hay sitio
  const antes = abre && SAVE.primeros === 'nueva' ? Object.keys(r.estado.tiene).filter(id => !r.llegan.includes(id)) : [];
  ppColeGuarda(antes.reduce(ppColeMete, r.estado));
}
// al llegar al camino. true si ha abierto su ventana (no debe salir otra)
function ppLlegadaAlLlegar() {
  ppLlegada();
  const ids = SAVE.llegada;
  if (!ids) return false;
  SAVE.llegada = null; ppGuarda();
  if (SAVE.sinConsejos) {
    for (const id of ids) ppViaAviso(id, { nuevo: true, sobra: 0 });
    ppTutorial('llegada');   // callada: la agenda lo apunta como página nueva
    return false;
  }
  ppVentanaLlegada(ids);
  return true;
}
function ppVentanaLlegada(ids) {
  const t = ppAbre(`<h2>${tr(ids.length > 1 ? '¡Llegan compañeros!' : '¡Llega un compañero!')}</h2>`, true);
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  for (const id of ids) fila.appendChild(ppFichaSlime(id, true));
  t.appendChild(fila);
  t.appendChild(ppBoton(tr('MI EQUIPO'), 'pp-btn', () => { ppAlCamino(); PP_ALB.modo = 'N'; PP_ALB.alCerrar = ppAlLlegarAlCamino; ppTutorial('llegadaEquipo'); ppVentanaCompaneros('equipo'); }));   // Lola antes: que no se le adelanten los gorros
  t.appendChild(ppBoton(tr('Al camino'), 'pp-btn2 pp-volver', ppAlCamino));
  play('ppRescate');
  ppTutorial('llegada');
}

;
// Fans of Pop · LO QUE SE APRENDE DE LA BURBUJA ARCOÍRIS (aplicación; tarea #329, ADR 205). Cada vez que sale la burbuja de un compañero
// escondido se manda, anónima, la ficha del encuentro: quién era (compañero y rareza), si era nuevo, repetido o ya al máximo, de día o
// de noche y en qué mundo, y cómo acabó, con los duelos jugados y perdidos. Sirve para ajustar la rareza y lo difícil del duelo con datos
// de verdad. La manda core/js/sistema/telemetria.js a servidor/193-pop-escondidos-datos.sql: sin nombre ni cuenta (cada encuentro es un
// UUID al azar), solo con sesión iniciada, siempre (se mide siempre que hay compañeros) y si el jugador no ha apagado «Datos de partida
// anónimos». Las burbujas forzadas desde el panel DEV no mandan nada.
// Desenlaces: escapada (la primera acción fue otra), regalo (ya al máximo: monedas), ahora-no, red, ganada, dejada (perdió, o salió del
// duelo, y se fue), sin-tocar (salió del nivel sin tocar nada y, al volver, la burbuja ya era otra o no estaba) y duelo (aún peleando:
// si se queda así, se cerró el juego en medio del duelo).
'use strict';
// sin flag: los compañeros ya son definitivos y TELEMETRIA no pregunta ninguno
TELEMETRIA.configurar({ rpc: 'enviar_pop_escondidos' });
const PP_ESC_DATOS = (() => {
  // los desenlaces que ya no cambian: con ellos se da la ficha por acabada
  const FINALES = Object.freeze(['escapada', 'regalo', 'ahora-no', 'red', 'ganada', 'dejada', 'sin-tocar']);
  // cómo sigue o acaba el encuentro (sin ficha, como en las partidas guardadas de antes de esto o en las burbujas del panel DEV, nada)
  function estado(dato, que) {
    if (!dato || !dato.id) return;
    TELEMETRIA.estado(dato.id, { estado: que, intentos: dato.intentos, perdidos: dato.perdidos }, FINALES.includes(que));
  }
  return Object.freeze({
    FINALES,
    // la ficha de un encuentro: { id, comp, mundo, momento, intentos, perdidos }, que se guarda con la tirada. Se manda «vista» con lo
    // que se sabe de entrada
    nueva(comp, lleno, d, momento) {
      const dato = { id: TELEMETRIA.nueva(), comp: comp.id, mundo: d.mundo, momento, intentos: 0, perdidos: 0 };
      TELEMETRIA.estado(dato.id, { estado: 'vista', version: typeof VERSION !== 'undefined' ? String(VERSION) : '', alfa: !!NUCLEO.alfa,
        comp: comp.id, rar: PP_COMP.INFO[comp.id].rar, tipo: comp.nuevo ? 'nuevo' : (lleno ? 'lleno' : 'repetido'),
        momento, mundo: d.mundo, intentos: 0, perdidos: 0 });
      return dato;
    },
    // ¿es la ficha de este mismo encuentro? (la tirada puede volver en otro nivel, de otro mundo o de noche, con otro compañero)
    esDe: (dato, comp, d, momento) => !!dato && dato.comp === comp.id && dato.mundo === d.mundo && dato.momento === momento,
    estado,
    // un duelo más (al entrar en él) o uno perdido (al perderlo o al salir de él, que cuesta lo mismo)
    jugado(dato) { if (dato) dato.intentos++; estado(dato, 'duelo'); },
    perdido(dato, que = 'duelo') { if (dato) dato.perdidos++; estado(dato, que); },
  });
})();

;
// Fans of Pop · LA BURBUJA BRILLANTE EN LA PARTIDA (aplicación; tarea #294, ADR 199, nodo n4). Solo en los niveles del camino (de día) y del Difícil (de noche), nunca en duelos, Pesadilla ni Memoria: al entrar en un nivel se
// tira si sale la burbuja brillante (PP_ESC.sale) y qué compañero trae (PP_ESC.elige); si sale, una burbuja normal del tablero brilla
// tornasolada. Desde la tarea #329 (ADR 205) hay que tocarla LA PRIMERA: si trae un repetido, se da con su aviso (ppViaGana,
// js/comun/coleccion/companeros-vias.js); si trae uno nuevo, se abre la ventana del duelo (js/comun/coleccion/escondidos-duelo.js); cualquier otra primera acción
// (otra burbuja, martillo o bomba) hace que se escape con su «puf». Tampoco sale en los niveles de tutorial (la manita señala otra)
// ni en los primeros niveles gratis, ni antes del nivel PP_ESC.DESDE (Pastelería 5).
// Las reglas son puras (js/comun/coleccion/escondidos.js); aquí van el azar (Math.random), la partida guardada y el dibujo.
//
// Lo guardado vive en SAVE.brillo = { sin, pend }, fuera de SAVE.cole (PP_COLE.lee solo conserva sus campos y ppColeGuarda pone un
// estado nuevo): `sin`, niveles seguidos sin burbuja (el contador de la garantía); `pend`, la tirada del nivel en el que se ha entrado
// y aún no se ha jugado ({ sale, az }). La tirada se guarda al entrar y se gasta con el primer toque: salir sin tocar y volver a entrar
// (en ese nivel o en otro) usa la misma tirada y los mismos números para elegir, así que entrar y salir no da más burbujas ni otra rareza.
// Con el flag cerrado no se llama nada de esto: ni azar, ni guardado, ni dibujo.
'use strict';
/* ---------- la tirada al entrar en un nivel ---------- */
// lo guardado (lo crea la primera vez)
function ppEscGuardado() {
  const b = SAVE.brillo;
  if (b && typeof b === 'object') return b;
  SAVE.brillo = { sin: 0, pend: null };
  return SAVE.brillo;
}
// ¿puede salir en este nivel? Camino y Difícil; nunca un duelo (d.nim), la Pesadilla (d.lo, dif 2) ni un tablero sin nivel
// ni un nivel de tutorial, ni los primeros niveles gratis de una partida nueva (ahí no se pierden corazones: js/comun/pantallas/primeros-pasos-juego.js),
// ni antes de abrir el equipo (repetir el 1 o el 2 ya ganados ya no es gratis, tarea 406), ni mientras un escenario de pruebas está en curso (js/dev/escenarios-juego.js,
// `enCurso`: el banco, el smoke y el comparador; con su partida de usar y tirar todos serían nuevos y la ventana del duelo taparía el tablero, tareas 404 y 400)
// ni antes de donde empieza (PP_ESC.alcanza): ahí no corre la garantía ni se gasta una tirada pendiente
const ppEscEnNivel = d => !!d && !d.nim && !d.lo && d.dif !== 2 && !d.tutorial && PP_ESC.alcanza(d) && !ppPrimerosGratis() && ppPrimerosVe('equipo') && !PP_AUTOMATICO.enCurso();
// de noche = el modo Difícil del mundo (se pinta de noche: ppPintaFondo con `dif`); de día, el camino
const ppEscMomento = d => (d.dif ? 'noche' : 'dia');
// un azar repetible: da los números guardados en orden (para que volver a entrar elija lo mismo)
function ppEscAzarDe(lista) { let k = 0; return () => lista[k++ % lista.length]; }
// la tirada de ahora: la pendiente si la hay; si no, una nueva, que sube o reinicia el contador y se guarda ya
function ppEscTirada(b) {
  if (b.pend) return b.pend;
  const r = PP_ESC.sale(b.sin, Math.random);
  b.sin = r.sinBrillo;
  b.pend = { sale: r.sale, az: [Math.random(), Math.random(), Math.random()] };
  ppGuarda();
  return b.pend;
}
// la burbuja que brilla: una normal levantada (sin nata ni cereza, ni hielo ni concha) que no sea la del amigo atrapado; si no queda
// ninguna normal, cualquiera levantada sin atrapado. -1 si no hay sitio
function ppEscSitio(T, azar) {
  const libres = [...T.up.keys()].filter(i => T.up[i] && !(i in T.slimes));
  const normales = libres.filter(i => T.up[i] === 1 && !(T.esp && T.esp[i]));
  const lista = normales.length ? normales : libres;
  return lista.length ? lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))] : -1;
}
// al entrar en un nivel (ppEntra, js/comun/partida/partida.js): T.esc = { gastada, brillo } con brillo = { i, id, nuevo, lleno, ganado, salto, ido, dato } o null
function ppEscEntra(T, d) {
  if (!ppEscEnNivel(d)) return;
  const pend = ppEscTirada(ppEscGuardado()), az = ppEscAzarDe(pend.az);
  T.esc = { gastada: false, brillo: null };
  const dev = pend.sale ? ppEscDev(pend) : null;
  const comp = pend.sale ? (dev || PP_ESC.elige(ppCole().tiene, d.mundo, ppEscMomento(d), az)) : null;
  const i = comp ? ppEscSitio(T, az) : -1;
  ppEscFicha(pend, i < 0 ? null : comp, d, dev);
  if (i < 0) return;
  if (ppEscHayTrans()) PP_TRANS.prepara();   // los dibujos de la transición, ya pedidos cuando se toque
  const lleno = !comp.nuevo && PP_ESC.progreso(ppCole().tiene[comp.id]).lleno;   // ya al máximo: otro repetido solo da monedas
  T.esc.brillo = { i, id: comp.id, nuevo: comp.nuevo, lleno, ganado: false, salto: null, ido: null, dato: pend.dato || null };
  if (!pend.dato && !dev) { pend.dato = PP_ESC_DATOS.nueva(comp, lleno, d, ppEscMomento(d)); T.esc.brillo.dato = pend.dato; ppGuarda(); }
  ppTutorial('arcoiris');   // Lola, la primera vez: hay que tocarla la primera
}
// la ficha de la tirada (js/comun/coleccion/escondidos-datos.js) es una por encuentro aunque se salga y se vuelva a entrar; si al volver la burbuja ya
// no está o trae a otro (la tirada sigue en otro nivel), la de antes se cierra «sin-tocar»
function ppEscFicha(pend, comp, d, dev) {
  if (!pend.dato || (comp && !dev && PP_ESC_DATOS.esDe(pend.dato, comp, d, ppEscMomento(d)))) return;
  PP_ESC_DATOS.estado(pend.dato, 'sin-tocar'); pend.dato = null; ppGuarda();
}
// panel DEV (js/dev/dev.js): el compañero que se ha pedido probar en la burbuja, solo en la alfa y en local
function ppEscDev(pend) {
  if (!pend.dev || !ppEsPruebas() || !PP_COMP.INFO[pend.dev]) return null;
  return { id: pend.dev, nuevo: !(pend.dev in ppCole().tiene) };
}
// la tirada se gasta con la primera acción del nivel (o al decidir en la ventana del duelo)
function ppEscGasta(T) { T.esc.gastada = true; ppEscGuardado().pend = null; ppGuarda(); }

/* ---------- al reventar ---------- */
// antes de un toque tuyo (ppToque, js/comun/partida/toque.js; también el que coloca el martillo o la bomba): apunta dónde ha sido la primera
// acción y, si es la burbuja de un compañero nuevo o de un repetido que aún sirve, abre su ventana y el toque no llega al tablero (true)
function ppEscAntesDeToque(T, i) {
  if (ppEscHayTrans() && PP_TRANS.activa()) return true;   // mientras pasa la transición no llega ningún toque al tablero (tarea 1010)
  const e = T.esc; if (!e || e.gastada) return false;
  e.toque = i;
  const que = PP_ESC.primera(e.brillo, i);
  if (que !== 'duelo' && que !== 'repetido') return false;
  ppEscAbreLucha(T, e.brillo);
  return true;
}
// ¿sale la transición? Solo en pruebas (y donde esté cargado el dibujo: los tests cargan las reglas sin él)
const ppEscHayTrans = () => typeof PP_TRANS === 'object' && ppEsPruebas();
// la ventana del duelo (ppEscVentanaLucha, js/comun/coleccion/escondidos-duelo.js). En pruebas entra tras la transición a combate de los
// pops (tarea 1010), con sus cuatro formas por turnos (SAVE.brillo.forma); si mientras tanto se ha salido del nivel, no se abre
function ppEscAbreLucha(T, b) {
  if (!ppEscHayTrans()) { ppEscVentanaLucha(T, b); return; }
  const g = ppEscGuardado(), n = g.forma || 0;
  g.forma = (n + 1) % PP_TRANS_R.FORMAS.length; ppGuarda();
  PP_TRANS.lanza(n, () => { if (PP_P && PP_P.T === T && PP_PANT.actual === 'sala') ppEscVentanaLucha(T, b); });
}
// tras la primera acción del nivel (ppTrasToque, js/comun/partida/toque.js): gasta la tirada; si era la burbuja (con uno ya al máximo), te lo da;
// si era cualquier otra cosa, la burbuja se escapa. Lo que pase después ya no cuenta
function ppEscTrasToque(T, r) {
  const e = T.esc; if (!e || e.gastada) return;
  if (r.previa && !(e.brillo && e.toque === e.brillo.i)) return;   // colocar la torre o girar una carta no cuenta (mundos 59 y 60), salvo la torre puesta en la propia burbuja
  ppEscGasta(T);
  const b = e.brillo; if (!b) return;
  if (PP_ESC.primera(b, e.toque) === 'regalo' && r.pops.includes(b.i)) { ppEscRevienta(T, b); PP_ESC_DATOS.estado(b.dato, 'regalo'); }
  else { ppEscSeVa(b); PP_ESC_DATOS.estado(b.dato, 'escapada'); }
}
// la burbuja se escapa: deja de brillar con un «puf» y se dice (la burbuja de debajo sigue ahí, normal)
function ppEscSeVa(b) {
  b.ido = { t0: null };
  ppFlota(tr('¡La burbuja arcoíris se ha escapado!'), null, 'medio', '#ff6ec7'); play('ppEscapa');
}
// el compañero sale de un salto con chispas pastel y se gana con su aviso («¡Nuevo compañero: X!» o «+1 X repetido»). También lo
// captura así la red (js/comun/coleccion/escondidos-duelo.js)
function ppEscRevienta(T, b) {
  b.ganado = true;
  const [x, y] = ppCentro(ppGeom(T.n), b.i);
  b.salto = { x, y, t0: null };
  PP_FX.parts = PP_CHISPAS.recorta(PP_FX.parts.concat(PP_CHISPAS.chispas(x, y, Math.random), PP_CHISPAS.chispas(x, y, Math.random)));
  ppViaGana(b.id);
}

/* ---------- el dibujo (ppPintaTablero, js/comun/dibujo/pintar.js) ---------- */
// arcoíris pastel, sin contorno: rosa, melocotón, limón, menta, cielo y otra vez rosa para cerrar la vuelta
const PP_ESC_TORNASOL = Object.freeze(['#ffb3d9', '#ffd6a5', '#fff3a0', '#a8f0c6', '#9fdcff', '#ffb3d9']);
// lo de la burbuja brillante de este tablero: el brillo mientras sigue arriba y el salto del compañero al reventarla
function ppEscPinta(c, T, g, r, t) {
  const b = T.esc && T.esc.brillo; if (!b) return;
  const [cx, cy] = ppCentro(g, b.i);
  if (b.ido) ppEscPuf(c, b, cx, cy - 4, r, t);
  else if (!b.ganado && T.up[b.i]) ppEscBrillo(c, cx, cy - 4, r, t);
  if (b.salto) ppEscSalto(c, b, r, t);
}
// el «puf» al escaparse (0,6 s): un aro pastel que se abre y se apaga y 6 destellos que salen hacia fuera
function ppEscPuf(c, b, x, y, r, t) {
  if (b.ido.t0 === null) b.ido.t0 = t;
  const k = (t - b.ido.t0) / 0.6;
  if (k >= 1) return;
  c.save(); c.translate(x, y); c.globalAlpha = 1 - k;
  c.beginPath(); c.arc(0, 0, r * (1.1 + k * 0.9), 0, Math.PI * 2); c.lineWidth = r * 0.2 * (1 - k); c.strokeStyle = ppEscTornasol(c, t); c.stroke();
  for (let n = 0; n < 6; n++) { const a = n * Math.PI / 3, d = r * (1.2 + k * 1.3); ppEscDestello(c, Math.cos(a) * d, Math.sin(a) * d, r * 0.22 * (1 - k), PP_ESC_TORNASOL[n % 5]); }
  c.restore();
}
// un degradado que da la vuelta con los colores del arcoíris (girando con `a`); sin degradado cónico, el color de ese momento
function ppEscTornasol(c, a) {
  if (typeof c.createConicGradient !== 'function') return PP_ESC_TORNASOL[Math.floor(Math.abs(a) * 2) % (PP_ESC_TORNASOL.length - 1)];
  const gr = c.createConicGradient(a, 0, 0);
  PP_ESC_TORNASOL.forEach((col, k) => gr.addColorStop(k / (PP_ESC_TORNASOL.length - 1), col));
  return gr;
}
// el brillo: un halo suave que late, un aro tornasolado que gira, un velo de arcoíris sobre la burbuja y 3 destellos que dan vueltas
function ppEscBrillo(c, x, y, r, t) {
  const late = 0.5 + 0.5 * Math.sin(t * 3.2);
  c.save(); c.translate(x, y);
  const halo = c.createRadialGradient(0, 0, r * 0.9, 0, 0, r * (1.6 + 0.2 * late));
  halo.addColorStop(0, `rgba(255,214,240,${0.7 + 0.3 * late})`); halo.addColorStop(0.5, `rgba(255,236,170,${0.35 + 0.2 * late})`); halo.addColorStop(1, 'rgba(255,236,170,0)');
  c.beginPath(); c.arc(0, 0, r * 1.85, 0, Math.PI * 2); c.fillStyle = halo; c.fill();
  c.globalAlpha = 0.2 + 0.1 * late;
  c.beginPath(); c.arc(0, 0, r * 0.98, 0, Math.PI * 2); c.fillStyle = ppEscTornasol(c, -t * 0.8); c.fill();
  c.globalAlpha = 1; c.shadowColor = '#ffffff'; c.shadowBlur = r * (0.3 + 0.3 * late);
  c.beginPath(); c.arc(0, 0, r * (1.12 + 0.05 * late), 0, Math.PI * 2); c.lineWidth = r * 0.24; c.strokeStyle = ppEscTornasol(c, t * 1.3); c.stroke();
  c.shadowBlur = 0;
  for (let k = 0; k < 3; k++) {
    const a = t * 1.1 + k * Math.PI * 2 / 3, d = r * (1.32 + 0.06 * Math.sin(t * 2 + k));
    ppEscDestello(c, Math.cos(a) * d, Math.sin(a) * d, r * (0.24 + 0.08 * Math.sin(t * 4 + k * 2)), PP_ESC_TORNASOL[k * 2]);
  }
  c.restore();
}
// un destello de cuatro puntas, blanco con un aura de su color (sin contorno)
function ppEscDestello(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.shadowColor = col; c.shadowBlur = s * 1.6; c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(0, 0, s, 0); c.quadraticCurveTo(0, 0, 0, s); c.quadraticCurveTo(0, 0, -s, 0); c.quadraticCurveTo(0, 0, 0, -s);
  c.fill(); c.restore();
}
// el compañero salta fuera de la burbuja y se va desvaneciendo (1,2 s)
function ppEscSalto(c, b, r, t) {
  const s = b.salto;
  if (s.t0 === null) s.t0 = t;
  const k = (t - s.t0) / 1.2;
  if (k >= 1) { b.salto = null; return; }
  const y = s.y - Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * 120;
  ppSlimeRepuestoOImagen(c, b.id, s.x, y, r * (0.7 + 0.4 * Math.min(1, k * 2)), t, 1 - Math.max(0, (k - 0.6) / 0.4));
}

;
// Fans of Pop · EL DUELO POR UN COMPAÑERO ESCONDIDO (aplicación; tarea #329, ADR 205). Tocar la primera
// la burbuja arcoíris de un compañero NUEVO (o de un repetido que aún sirve: ahí el duelo da 2 copias y también vale la RED, que lo
// captura al momento sin dejar el nivel) abre una ventana que lo enseña y pregunta si quieres luchar. ¡A LUCHAR! anula el nivel
// empezado (sin gastar corazón ni toques) y abre un duelo Nim contra él, con las reglas y la cortinilla de los niveles duelo
// (js/comun/nim/nimnivel.js): si ganas, es tuyo; si pierdes, cuesta 1 corazón y se puede REINTENTAR mientras haya corazones (esperándolos,
// con anuncio, monedas o comprándolos). AHORA NO, salir al camino o cerrar el juego en medio es perder la oportunidad. En este duelo
// valen las ayudas (lupa y deshacer, las tuyas o compradas) y el equipo de Duelos, como en los duelos del camino (tarea 412). Las reglas puras (dificultad por rareza y tablero) están en
// js/comun/coleccion/escondidos.js; aquí van el azar, la partida guardada y las ventanas.
'use strict';
// ¿este tablero es el duelo por un compañero escondido? (salir de él cuesta además el compañero: js/comun/pantallas/pantallas.js)
const ppEsDueloEscondido = T => !!(T && T.d && T.d.esc);
// lo difícil del duelo, en una palabra, por rareza
const PP_ESC_DIFICULTAD = Object.freeze({ c: 'Fácil', r: 'Normal', e: 'Difícil', l: 'Muy difícil' });

/* ---------- la ventana de antes: ¿quieres luchar? ---------- */
// de uno NUEVO: quién es, su rareza, lo difícil y lo que cuesta. De un REPETIDO que aún sirve: además, sus estrellas y los repetidos
// que le faltan, y la RED para capturarlo al momento. AHORA NO pierde la oportunidad y el nivel sigue
function ppEscVentanaLucha(T, b) {
  const rar = PP_COMP.INFO[b.id].rar, n = tr(ppSlimeDe(b.id).nombre);
  const t = ppAbre(`<h2>${b.nuevo ? tr('¡Un compañero escondido!') : tr('¡Un compañero repetido!')}</h2><p class="pp-sub"><b>${tr(PP_COMP.RAREZAS[rar])}</b> · ${tr('Duelo')}: <b>${tr(PP_ESC_DIFICULTAD[rar])}</b></p>`);
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  fila.appendChild(ppFichaSlime(b.id, b.nuevo)); t.appendChild(fila);
  t.insertAdjacentHTML('beforeend', (b.nuevo ? `<p class="pp-sub">${tr('Gana a {n} en un duelo y será tuyo.', { n })}</p>` : ppEscProgresoHtml(b.id))
    + `<p class="pp-sub">${ppIcono('i-vida', 30, '#ff4a6a')} ${tr('Si pierdes, te cuesta 1 corazón. Este nivel se deja sin gastar nada.')}</p>`
    + `<p class="pp-sub">${tr('Lola: «En este duelo valen tus ayudas y tu equipo de Duelos.»')}</p>`);
  t.appendChild(ppBoton(tr('¡A LUCHAR!'), 'pp-btn', () => {
    ppCierra(); ppEscGasta(T); PP_ESC_DATOS.estado(b.dato, 'duelo');
    PP_TRAMOS_PARTIDA.descarta(T);   // el nivel se anula: no es un intento abandonado (js/comun/partida/tramos-juego.js)
    ppEscDueloEntra(b.id, T.d, !b.nuevo, b.dato);
  }));
  if (!b.nuevo) t.appendChild(ppEscBotonRed(T, b));
  t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-volver', () => { ppCierra(); ppEscGasta(T); ppEscSeVa(b); PP_ESC_DATOS.estado(b.dato, 'ahora-no'); }));
}
// de un repetido: sus estrellas, los repetidos guardados para la siguiente, los que faltan para el máximo y lo que da el duelo
function ppEscProgresoHtml(id) {
  const p = PP_ESC.progreso(ppCole().tiene[id]), C = PP_ESC.DUELO.copias;
  const estrellas = Array.from({ length: p.tope }, (_, k) => `<span style="opacity:${k < p.est ? 1 : 0.25}">${ppIcono('i-estrella', 26)}</span>`).join('');
  return `<p class="pp-sub">${estrellas}</p>`
    + `<p class="pp-sub">${p.siguiente ? tr('Repetidos para la siguiente estrella: {a} de {b}', { a: Math.min(p.rep, p.siguiente), b: p.siguiente }) + ' · ' : ''}${tr('Te faltan {n} para las {t} estrellas', { n: p.faltan, t: p.tope })}</p>`
    + `<p class="pp-sub">${tr('Gana el duelo y te llevas {a} repetidos. Con la red, {b} al momento y sigues tu nivel.', { a: C.duelo, b: C.red })}</p>`;
}
// la RED (PP_CFG.ayudas.red): captura el repetido al momento, sin duelo y sin dejar el nivel. Se usa una que tengas o se compra aquí
// con perlas, como las demás ayudas (ppGastaAyuda, js/comun/tienda/potenciadores.js); si faltan perlas, tras comprarlas se vuelve a esta ventana
function ppEscBotonRed(T, b) {
  const tengo = ppTengo('red'), tira = () => {
    if (!ppGastaAyuda('red', () => ppEscVentanaLucha(T, b))) return;
    ppCierra(); ppEscGasta(T); PP_ESC_DATOS.estado(b.dato, 'red'); play('ppPremio');
    ppEscRevienta(T, b);   // salta de la burbuja con sus chispas y su aviso; la burbuja sigue ahí, normal
  };
  const bt = ppBoton('', 'pp-btn2 pp-pago', () => ppConfirmaAyuda('red', ppIcono('i-red', 70, '#a8f0c6'), tira, () => ppEscVentanaLucha(T, b)));   // tarea 438
  bt.innerHTML = `${ppIcono('i-red', 34, '#a8f0c6')} ${tr('TIRAR LA RED')} · ${tengo ? tr('tienes {n}', { n: tengo }) : ppPerlasPrecioHtml(PP_CFG.ayudas.red.perlas, 24)}`;
  return bt;
}

/* ---------- el duelo ---------- */
// el nivel del duelo: 6 filas de largos al azar, centradas, sobre el mundo y el modo del nivel que se deja (`base`)
function ppEscNivelDuelo(id, base, repetido, dato) {
  const n = PP_ESC.DUELO.filas, mask = new Uint8Array(n * n), need = new Array(n * n).fill(0);
  PP_ESC.filasDuelo(Math.random).forEach((largo, y) => {
    const x0 = Math.floor((n - largo) / 2);
    for (let x = x0; x < x0 + largo; x++) { mask[y * n + x] = 1; need[y * n + x] = 1; }
  });
  return { g: base.g, dif: base.dif, mundo: base.mundo, l: base.l, lado: n, mask, need, esp: null, opt: [], limite: 99, pasa: 1, amigos: 0, jefe: false, dificil: true,
    tutorial: false, nim: { rival: id, fallo: PP_ESC.falloDuelo(id, ppEscMomento(base)) }, esc: { id, repetido: !!repetido, dato, rar: (PP_COMP.INFO[id] || {}).rar } };   // rar: su tramo en la monitorización
}
// entra en el duelo (la primera vez y en cada reintento). Desde que entras, salir o cerrar el juego cuesta el corazón (SAVE.dentro)
// `repetido`: el duelo es por un repetido (da 2 copias); `dato`, la ficha del encuentro (PP_ESC_DATOS, js/comun/coleccion/escondidos-datos.js). La ventana de perder
// los lleva a cada reintento
function ppEscDueloEntra(id, base, repetido = false, dato = null) {
  if (!ppHayCorazon()) { ppVentanaSinCorazones(() => ppEscVentanaPerdido(id, base, repetido, dato)); return; }
  PP_ESC_DATOS.jugado(dato);
  PP_AYUDA.modo = null;
  ppEntraEn(ppEscNivelDuelo(id, base, repetido, dato), tr('¡Duelo sorpresa!'));
  ppMarcaDentro(true);
}
// el final del duelo (ppNimFin, js/comun/nim/nimnivel.js): ganado, el compañero es tuyo y cuenta como un duelo ganado; perdido, 1 corazón
function ppEscDueloFin(T, gano) {
  const N = T.nim, id = T.d.esc.id, dato = T.d.esc.dato;
  N.fin = gano ? 'gana' : 'pierde'; N.pistaNim = null; T.hecho = true;
  ppNimBoton(); ppBarraAyudas(); ppMarcaDentro(false);
  const luego = f => setTimeout(() => { if (PP_P && PP_P.T === T) f(); }, 900);
  if (gano) PP_TRAMOS_PARTIDA.gana(T); else PP_TRAMOS_PARTIDA.pierde(T);   // su tramo `ayudante-<rareza>` (js/comun/partida/tramos-juego.js)
  if (gano) { PP_ESC_DATOS.estado(dato, 'ganada'); ppEscDueloGanado(id, T.d.esc.repetido); luego(() => ppEscVentanaGanado(id, T.d.esc.repetido)); return; }
  PP_ESC_DATOS.perdido(dato);
  ppPierdeVida(); play('ppDano'); ppVibra([30, 40, 30]); ppFxDano(); ppGuardaCamino();
  luego(() => ppEscVentanaPerdido(id, T.d, T.d.esc.repetido, dato));
}
// lo que da ganar: el compañero nuevo o 2 copias del repetido (con su aviso), un duelo más para el ranking, los logros de duelos y
// la misión del pase
function ppEscDueloGanado(id, repetido) {
  SAVE.dueloNivel = (SAVE.dueloNivel || 0) + 1;
  const C = PP_ESC.DUELO.copias;
  for (let k = 0; k < (repetido ? C.duelo : C.nuevo); k++) ppViaGana(id);
  ppViaDuelo(false); ppPaseDuelo();
  ppGuardaCamino(); play('ppVictoria'); setTimeout(ppSubeMarcas, 1500);
}
function ppEscVentanaGanado(id, repetido) {
  const n = tr(ppSlimeDe(id).nombre);
  const frase = repetido ? tr('+{c} {n} repetidos', { c: PP_ESC.DUELO.copias.duelo, n }) : tr('¡{n} se une a tu colección!', { n });
  const t = ppAbre(`<h2>${tr('¡Has ganado el duelo!')}</h2><p class="pp-sub"><b>${frase}</b></p>`);
  const fila = document.createElement('div'); fila.className = 'pp-fila-slimes';
  fila.appendChild(ppFichaSlime(id, !repetido)); t.appendChild(fila);
  t.appendChild(ppBoton(tr('¡SIGUIENTE!'), 'pp-btn', ppAlCamino));
}
// perdido: el compañero espera mientras sigas aquí. Reintentar cuesta lo mismo (1 corazón si pierdes); irse al camino es adiós
function ppEscVentanaPerdido(id, base, repetido, dato) {
  const n = tr(ppSlimeDe(id).nombre), quedan = ppHayCorazon();   // los tuyos, infinitos o el bote de amigos (tarea 756)
  const t = ppAbre(`<h2>${tr('¡{n} te ha ganado!', { n })}</h2><p class="pp-sub">${PP_INFINITAS.frase()}</p>`
    + `<p class="pp-sub">${tr('{n} sigue aquí. Si te vas al camino, se va.', { n })}</p>`);
  const b = ppBoton(quedan ? tr('REINTENTAR') : tr('CONSEGUIR CORAZONES'), 'pp-btn', () => { ppCierra(); ppEscDueloEntra(id, base, repetido, dato); });
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Dejarlo ir'), 'pp-btn2 pp-volver', () => { PP_ESC_DATOS.estado(dato, 'dejada'); ppAlCamino(); }));
}
// salir del duelo (pausa o camino) cuesta el corazón como perderlo (ppSalNivel, js/comun/partida/partida.js): la ficha lo apunta como perdido y dejado
function ppEscDueloSale(T) {
  if (T && T.d && T.d.esc && !T.hecho) PP_ESC_DATOS.perdido(T.d.esc.dato, 'dejada');
}

;
// Fans of Pop · CORAZONES ENTRE AMIGOS, pantallas (composición; tarea #96, ADR 150): junta las reglas (js/comun/amigos/corazones-buzon.js), los casos de uso
// con el servidor (js/comun/amigos/corazones-servidor.js) y la partida de este móvil. De aquí cuelgan:
// Siempre activo (flag retirado el 01-12-2026).
// · PP_CORAZON_SRV: los casos de uso ya montados con la cuenta de core.
// · ppBotonPedirCorazones(t): añade a la ventana t el botón PEDIR A AMIGOS y pide ya el enlace (PP_PEDIR), para que
//   el toque comparta sin esperar; si no se puede compartir ni copiar, el enlace sale en la ventana.
// · ppPedirCorazones(): la ventanita de pedir; ppBotonesPedirMapa(...) pone sus zonas de toque sobre los corazones del mapa.
// · ppCorazonAviso(motivo): el texto amable de cada motivo. Abrir el enlace: js/comun/amigos/pantalla-corazones-enlace.js; el buzón: js/comun/amigos/pantalla-buzon.js.
'use strict';
const PP_CORAZON_SRV = PP_CORAZONES.crea({
  cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null,
  enLinea: () => navigator.onLine !== false, reglas: PP_CORAZONES_REGLAS,
});
// el aviso amable de cada motivo: una tabla de funciones con tr('texto literal'), para que el control de idioma vea cada frase
const PP_CORAZON_AVISO = {
  sin_red: () => tr('Sin conexión: prueba otra vez en un rato'), sin_sesion: () => tr('Para pedir corazones hace falta tu cuenta'),
  cerrado: () => tr('Los corazones entre amigos no están disponibles ahora'), servidor: () => tr('No se ha podido. Prueba otra vez.'),
  ya_hoy: () => tr('Ya le regalaste uno hoy. ¡Mañana puedes otra vez!'), tope: () => tr('Hoy ya le han regalado 5 corazones. ¡Prueba mañana!'),
  propio: () => tr('Pasa este enlace a tus amigos y te regalan corazones.'), no_existe: () => tr('Este enlace no vale.'),
};
const ppCorazonAviso = motivo => (PP_CORAZON_AVISO[motivo] || PP_CORAZON_AVISO.servidor)();
// el enlace propio, pedido por adelantado al abrir una ventana con PEDIR A AMIGOS: así el toque comparte sin esperar al servidor
// (Safari solo deja compartir o copiar en el mismo toque, antes de cualquier await). Se guarda con su cuenta: otra cuenta, otro enlace.
const PP_PEDIR = { url: null, usuario: null, va: null };
const ppPedirUsuario = () => (typeof CUENTA !== 'undefined' ? CUENTA.usuario : null);
const ppPedirUrl = () => (PP_PEDIR.url && PP_PEDIR.usuario === ppPedirUsuario() ? PP_PEDIR.url : null);
// pide el enlace una vez (las demás esperan a la misma petición); devuelve lo que contesta el servidor, nunca falla
function ppPedirPrepara() {
  if (!PP_PEDIR.va) {
    PP_PEDIR.va = PP_CORAZON_SRV.miEnlace(location.origin + location.pathname).then(r => {
      if (r.ok) { PP_PEDIR.url = r.url; PP_PEDIR.usuario = ppPedirUsuario(); }
      return r;
    }).finally(() => { PP_PEDIR.va = null; });
  }
  return PP_PEDIR.va;
}
const ppPedirTexto = () => tr('¡Me he quedado sin corazones en Fans of Pop! ¿Me regalas uno?');
// si no se puede compartir ni copiar, el enlace sale en la ventana, justo debajo del botón y seleccionado, para copiarlo a mano
function ppPedirMuestra(boton, url) {
  let campo = boton.nextElementSibling;
  if (!campo || !campo.classList.contains('pp-cz-enlace')) {
    campo = document.createElement('input'); campo.className = 'pp-cz-enlace'; campo.readOnly = true; boton.insertAdjacentElement('afterend', campo);
  }
  campo.value = url; campo.focus(); campo.select();
}
// `copiado`: cómo se avisa de que ya está copiado (el letrero del lienzo de siempre; la raid pasa el suyo, porque su pantalla tapa el lienzo)
const ppPedirCopiado = () => ppFlota(tr('¡Enlace copiado!'), null, 'bajo', '#4fc964');
function ppPedirCopia(boton, url, texto = ppPedirTexto(), copiado = ppPedirCopiado) {
  if (!navigator.clipboard || !navigator.clipboard.writeText) { ppPedirMuestra(boton, url); return; }
  navigator.clipboard.writeText(texto + ' ' + url).then(copiado, () => ppPedirMuestra(boton, url));
}
// comparte en el mismo toque: el menú del móvil; si no hay o falla (salvo que se cancele), copiado; si tampoco, a la vista.
// `texto`: lo que acompaña al enlace (el de pedir corazones si no se dice; la raid pasa el suyo, js/modos/raid/adaptadores/camino.js)
function ppPedirComparte(boton, url, texto = ppPedirTexto(), copiado = ppPedirCopiado) {
  if (!navigator.share) { ppPedirCopia(boton, url, texto, copiado); return; }
  navigator.share({ title: 'Fans of Pop', text: texto, url }).catch(e => { if (!e || e.name !== 'AbortError') ppPedirCopia(boton, url, texto, copiado); });
}
// el toque de PEDIR A AMIGOS: con el enlace ya en memoria se comparte al momento; si aún no estaba, este toque lo pide, lo enseña
// y deja el botón en COMPARTIR para un segundo toque (ese ya va sin esperar)
function ppPideAAmigos(boton) {
  const url = ppPedirUrl();
  if (url) { ppPedirComparte(boton, url); return; }
  boton.disabled = true;
  ppPedirPrepara().then(r => {
    boton.disabled = false;
    if (!r.ok) { ppFlota(ppCorazonAviso(r.motivo), null, 'bajo', '#ff8a2a'); return; }
    boton.textContent = tr('COMPARTIR');
    ppPedirMuestra(boton, r.url);
  });
}
function ppBotonPedirCorazones(t) {
  ppPedirPrepara();   // por adelantado: al tocar ya estará
  const b = ppBoton(tr('PEDIR A AMIGOS'), 'pp-btn2 pp-social', () => ppPideAAmigos(b));
  t.appendChild(b);
}
// en el mapa, con algún corazón gastado: un botón pequeño sobre cada corazón de la fila (x0, x0 + paso…, a la altura y),
// del tamaño del corazón, para no tapar las burbujas de nivel ni las estrellas de al lado
function ppBotonesPedirMapa(vidas, x0, paso, y) {
  if (vidas >= PP_CFG.vida) return;
  for (let i = 0; i < PP_CFG.vida; i++) PP_BOTONES_MAPA.push({ x: x0 + i * paso, y, r: paso / 2 + 1, f: ppPedirCorazones });
}
function ppPedirCorazones() {
  const t = ppAbre(`<h2>${tr('Pide corazones')}</h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div><p class="pp-sub">${tr('Pasa tu enlace a un amigo: te regalará un corazón.')}</p>`);
  ppBotonPedirCorazones(t);
  ppBotonBuzon(t);   // con regalos esperando (js/comun/amigos/pantalla-buzon.js)
  ppBotonVolver(t, ppCierra, { tema: 'amigos' });
}

;
// Fans of Pop · CORAZONES INFINITOS QUE SE ENTIENDEN (tarea 410, boceto aprobado por Pepins el 30-11-2026, reportes 62 y 91):
// la ventanita que explica qué son y cuánto les queda (al tocar los corazones o la etiqueta del camino, o el botón del lateral),
// la pastilla rosa con su tiempo y la frase al perder un nivel, que con infinitos ya no dice «te quedan 5». Cuándo los hay y
// cuánto duran lo dice js/comun/tienda/monedero.js (ppInfinitas, ppInfinitasQueda; ppInfinitasProbador: los de un código regalo, sin cuenta atrás, «hasta el lanzamiento»); la etiqueta de la barra, js/comun/pantallas/barra-recursos.js.
// Tests en tests/pop/comun/mundos/infinitas.test.mjs.
'use strict';
const PP_INFINITAS = Object.freeze((() => {
  const queda = () => ppInfinitasReloj();   // el reloj de los comprados o «hasta el lanzamiento» con los de probador (monedero.js)
  // la pastilla rosa con el corazón infinito y el tiempo que queda (HTML)
  const chip = () => `<span class="pp-inf-chip">${ppIcono('i-infinito', 30, '#ff4a6a')}<b>${queda()}</b></span>`;
  // la frase de la ventana de perder: con infinitos no se pierde ningún corazón (js/comun/tienda/monedero.js, ppPierdeVida)
  const frase = () => (ppInfinitas()
    ? `${tr('Tienes corazones infinitos: no pierdes ninguno.')} ${chip()}`
    : ppQuedanTexto());   // los tuyos o, sin tuyos, el bote de amigos (js/comun/tienda/monedero.js)
  // la ventanita: qué son, cuánto queda (contando cada segundo) y ¡A JUGAR!. La cuenta para al cerrarla o al abrirse otra
  // ventana encima; si los infinitos se acaban con ella abierta, se cierra sola
  function ventana() {
    if (!ppInfinitas()) return;
    const t = ppAbre(`<h2>${tr('Corazones infinitos')}</h2><div class="pp-cofre">${ppIcono('i-infinito', 96, '#ff4a6a')}</div>`
      + `<p class="pp-sub">${tr('Juega todo lo que quieras: si pierdes un nivel, no gastas ningún corazón.')}</p>`
      + (ppInfinitasProbador()
        ? `<p class="pp-inf-queda">${tr('Gracias por probar Fans of Pop: tienes corazones infinitos hasta el lanzamiento.')}</p><p class="pp-inf-queda">${chip()}</p>`
        : `<p class="pp-inf-queda">${tr('Te quedan')} ${chip()}</p>`
          + `<p class="pp-am-tope">${tr('Cuando se acaben, vuelves a tus corazones de siempre.')}</p>`));
    t.appendChild(ppBoton(tr('¡A JUGAR!'), 'pp-btn', ppCierra));
    ppBotonVolver(t, ppCierra, { tema: 'amigos' });
    const cifra = t.querySelector('.pp-inf-queda b');   // la cuenta atrás de los comprados; con los de probador no cambia
    const tic = setInterval(() => {
      if (!cifra.isConnected || $pp('#pp-modal').hidden) { clearInterval(tic); return; }
      if (!ppInfinitas()) { clearInterval(tic); ppCierra(); return; }
      if (!ppInfinitasProbador()) cifra.textContent = queda();
    }, 1000);
  }
  // en el camino, con infinitos: los sitios que abren la ventanita, cada corazón y la etiqueta (S: lo que devuelve ppBarraRecursos)
  function botones(S) {
    if (!ppInfinitas()) return [];
    const b = S.corazones.map(k => ({ x: k.x, y: k.y, r: k.r, f: ventana }));
    if (S.reloj && S.reloj.w) b.push({ caja: [S.reloj.x, S.reloj.y - S.reloj.h / 2, S.reloj.w, S.reloj.h], f: ventana });
    return b;
  }
  return { chip, frase, ventana, botones };
})());

;
// Fans of Pop · CORAZONES ENTRE AMIGOS, abrir el enlace de un amigo (tarea #96, ADR 150): al arrancar con ?corazon=CÓDIGO
// sale «Ana te pide un corazón» con el panel de su perfil y, según el caso, el botón REGALAR UN CORAZÓN o un aviso amable.
// · ppCorazonEnlaceArranca(): lo llama el arranque (js/principal.js).
// · ppCorazonAbreEnlace(codigo): pregunta quién pide (PP_CORAZON_SRV, js/comun/amigos/pantalla-corazones.js) y abre la ventana cuando no haya otra abierta
//   (#pp-modal es uno solo: el reto de un amigo o el regalo diario no la pisan ni la tapan); ?corazon= se quita de la dirección al abrirla.
// Qué aviso y qué botones toca en cada caso lo dice js/comun/amigos/corazones-vista.js; aquí solo se pinta y se pregunta.
'use strict';
const ppCorazonTitulo = (nombre, caso) => (caso === 'propio' ? tr('Tu enlace de corazón') : nombre ? tr('{nombre} te pide un corazón', { nombre }) : tr('¡Te piden un corazón!'));
// regala el corazón; si sale bien, lo dice y deja solo seguir; si no, el caso amable del motivo
async function ppCorazonRegala(codigo, aviso, botones, seguir) {
  botones.hidden = true;
  const r = await PP_CORAZON_SRV.regalar(codigo);
  aviso.textContent = r.ok ? tr('¡Corazón enviado!') : ppCorazonAviso(r.motivo);
  if (r.ok) play('ppPremio');
  botones.hidden = false; botones.replaceChildren(seguir());
}
function ppCorazonSeguir(v) {
  if (v.seguir === 'jugar') return ppBoton(tr('JUGAR YO TAMBIÉN'), 'pp-btn2 pp-social', () => { ppCierra(); ppEmpieza(false); });
  return ppBoton(tr('VOLVER'), 'pp-btn2 pp-azul', ppCierra);
}
function ppCorazonVentanaEnlace(codigo, q) {
  const caso = PP_CORAZONES_REGLAS.caso(q), v = PP_CORAZONES_VISTA.enlace(caso, SAVE.mejor);
  const nombre = q.ok ? q.nombre : null;
  if (q.ok && PP_CARGA.espera(PP_CARGA.deFondos([PP_PERFIL.fondoDe(q.perfil, PP_MI.cat)]), () => ppCorazonVentanaEnlace(codigo, q))) return;   // solo el fondo de su panel de perfil (js/comun/partida/carga-dibujos.js)
  const t = ppAbre('<h2></h2><p class="pp-sub" id="pp-cz-aviso"></p>');
  t.firstChild.textContent = ppCorazonTitulo(nombre, caso);
  if (q.ok) t.insertBefore(ppPerfilLienzo(q.perfil, nombre), t.lastChild);
  const aviso = t.querySelector('#pp-cz-aviso'), botones = document.createElement('div');
  botones.className = 'pp-cz-botones';
  aviso.textContent = v.aviso ? ppCorazonAviso(v.aviso) : '';
  if (v.regalar) botones.appendChild(ppBoton(tr('REGALAR UN CORAZÓN'), 'pp-btn2 pp-social', () => ppCorazonRegala(codigo, aviso, botones, () => ppCorazonSeguir(v))));
  if (v.pedir) ppBotonPedirCorazones(botones);
  // siempre hay una salida: si se puede regalar, «AHORA NO» (tarea 973); si no, seguir
  botones.appendChild(v.regalar ? ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra) : ppCorazonSeguir(v));
  t.appendChild(botones);
}
// #pp-modal es una sola ventana: si hay otra abierta (el reto de un amigo, el regalo diario…), se espera a que se cierre para no pisarla
const PP_CORAZON_HUECO = 500;   // ms entre una mirada y otra
async function ppCorazonEsperaHueco() {
  while (!$pp('#pp-modal').hidden) await new Promise(ok => setTimeout(ok, PP_CORAZON_HUECO));
}
// pregunta quién pide, espera a que la ventana esté libre y la abre; solo entonces se quita ?corazon= de la dirección
async function ppCorazonAbreEnlace(codigo) {
  const q = await PP_CORAZON_SRV.quien(codigo);
  await ppCorazonEsperaHueco();
  ppCorazonVentanaEnlace(codigo, q);
  ppCorazonQuitaUrl();
}
// la cuenta de invitado tarda un poco en estar lista: se espera hasta unos segundos; si no llega, se abre igual (saldrá el aviso de sin cuenta)
async function ppCorazonEsperaCuenta(intentos) {
  for (let i = 0; i < intentos && typeof CUENTA !== 'undefined' && CUENTA.activa && !CUENTA.usuario; i++) await new Promise(ok => setTimeout(ok, 1000));
}
// quita ?corazon= de la dirección sin recargar (no vuelve a abrirse al recargar)
function ppCorazonQuitaUrl() {
  try { const u = new URL(location.href); u.searchParams.delete('corazon'); history.replaceState(null, '', u.toString()); } catch (e) { /* da igual: solo se queda el parámetro */ }
}
function ppCorazonEnlaceArranca() {
  const codigo = PP_CORAZONES_REGLAS.deUrl(location.search);
  if (!codigo) return;
  setTimeout(async () => {   // con la cuenta ya leída
    await ppCorazonEsperaCuenta(10);
    await ppCorazonAbreEnlace(codigo);
  }, 2500);
}

;
// Fans of Pop · CORAZONES ENTRE AMIGOS, el buzón (tarea #96, ADR 150): un globito con la cifra junto a los corazones del mapa cuando hay
// regalos esperando, y la ventana del buzón con RECOGER. RECOGER suma solo lo que devuelve el servidor (PP_CORAZON_SRV.recoger), hasta el tope.
// · ppBuzonVigila(): su propio reloj (lo arranca js/principal.js); pide el buzón solo en el camino: al llegar y cada minuto.
// · ppPintaAvisoBuzon(c, x, y): lo llama ppPintaMapa en cada fotograma; solo lee PP_BUZON (nunca habla con el servidor) y pinta el globito.
// · ppBotonBuzon(t): añade a la ventana t el botón BUZÓN si hay regalos (lo usa la ventana de pedir corazones).
// · ppVentanaBuzon(): la ventana. Qué botón toca (vacío, lleno o recoger) lo dice js/comun/amigos/corazones-vista.js.
'use strict';
// regalos: lo último que dijo el servidor; va: la petición en curso; otra: la forzada que espera a la que va; recogiendo: RECOGER en marcha
const PP_BUZON = { regalos: [], pedido: 0, va: null, otra: null, enMapa: false, recogiendo: false };
const PP_BUZON_CADA = 60000;   // ms entre una pregunta y otra al servidor
async function ppBuzonPide() {
  PP_BUZON.pedido = Date.now();
  const r = await PP_CORAZON_SRV.buzon();
  PP_BUZON.regalos = r.ok ? r.regalos : [];   // sin sesión, cerrado o sin red: no se enseña nada (ni lo de otra cuenta)
}
// pregunta al servidor si ya pasó el rato (o si se fuerza).
// Si ya hay una petición en marcha, la normal espera a esa y la forzada pide otra en cuanto acabe (una sola en cola).
function ppBuzonRefresca(fuerza = false) {
  if (PP_BUZON.va) {
    if (!fuerza) return PP_BUZON.va;
    if (!PP_BUZON.otra) PP_BUZON.otra = PP_BUZON.va.then(() => { PP_BUZON.otra = null; return ppBuzonRefresca(true); });
    return PP_BUZON.otra;
  }
  if (!fuerza && Date.now() - PP_BUZON.pedido < PP_BUZON_CADA) return Promise.resolve();
  PP_BUZON.va = ppBuzonPide().finally(() => { PP_BUZON.va = null; });
  return PP_BUZON.va;
}
// el reloj del buzón: fuera del camino no pide nada; al llegar al camino pide ya, y luego como mucho cada minuto
function ppBuzonVigila() {
  const enMapa = PP_PANT.actual === 'mapa', llega = enMapa && !PP_BUZON.enMapa;
  PP_BUZON.enMapa = enMapa;
  if (enMapa) ppBuzonRefresca(llega);
}
const ppBuzonN = () => PP_BUZON.regalos.length;
// el globito: un corazón dentro de una burbuja rosa con contorno grueso y la cifra en una chapita
function ppDibujaGlobito(c, x, y, n, t) {
  const late = 1 + Math.sin(t * 4) * 0.05;
  c.save(); c.translate(x, y); c.scale(late, late);
  c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ff6eb5'; c.stroke();
  ppCorazon(c, 0, 1, 30, true);
  c.beginPath(); c.arc(20, -20, 15, 0, Math.PI * 2); c.fillStyle = '#4fc964'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#26924a'; c.stroke();
  ppTexto(c, String(n), 20, -19, 22, '#fff', 'center', '#26924a');
  c.restore();
}
function ppPintaAvisoBuzon(c, x, y) {
  const n = ppBuzonN(); if (!n) return;
  ppDibujaGlobito(c, x, y, n, performance.now() / 1000);
  PP_BOTONES_MAPA.push({ x, y, r: 34, f: ppVentanaBuzon });
}
function ppBotonBuzon(t) {
  if (ppBuzonN()) t.appendChild(ppBoton(tr('BUZÓN DE CORAZONES'), 'pp-btn2 pp-oro', ppVentanaBuzon));
}
/* ---------- la ventana ---------- */
const ppBuzonNombre = r => r.nombre || tr('Alguien');
function ppBuzonLista(regalos) {
  const ul = document.createElement('ul'); ul.className = 'pp-cz-lista';
  for (const r of regalos) { const li = document.createElement('li'); li.textContent = ppBuzonNombre(r); ul.appendChild(li); }
  return ul;
}
/* ---------- adónde van: con el bote (tarea 756, ppAmigosBote), al bote de hasta 20; sin él, a tus 5 corazones ---------- */
const ppBuzonHueco = () => (ppAmigosBote() ? [ppBote(), PP_BOTE.MAX, false] : [ppVidas(), PP_CFG.vida, ppInfinitas()]);
const ppBuzonRecogeN = n => PP_CORAZON_SRV.recoger(...ppBuzonHueco(), n);
// suma de los n recogidos los que aún caben y dice cuántos
function ppBuzonSuma(n) {
  const suma = PP_CORAZONES_REGLAS.aRecoger(n, ...ppBuzonHueco());
  if (suma > 0 && ppAmigosBote()) { ppSumaBote(suma); ppTutorial('bote'); } else if (suma > 0) ppSumaVida(suma);   // Lola explica el bote la primera vez (js/comun/pantallas/lola.js)
  return suma;
}
const ppBuzonQuedanTexto = n => (ppAmigosBote() ? tr('Te quedan {n} en el buzón: recógelos cuando gastes del bote.', { n })
  : tr('Te quedan {n} en el buzón: recógelos cuando gastes corazones.', { n }));
const ppBuzonTitulo = n => (n === 1 ? tr('Tienes 1 corazón de tus amigos') : tr('Tienes {n} corazones de tus amigos', { n }));
// recoge lo que cabe y enseña el resultado; el servidor lo marca y el móvil lo suma (ppBuzonSuma). Un solo RECOGER a la vez (botón
// apagado mientras va), las vidas se leen justo antes del único viaje al servidor y al volver se suma solo lo que aún cabe.
async function ppBuzonRecoge(boton) {
  if (PP_BUZON.recogiendo) return;
  PP_BUZON.recogiendo = true; boton.disabled = true;
  try {
    const r = await ppBuzonRecogeN(ppBuzonN());
    if (!r.ok) { ppVentanaBuzon(ppCorazonAviso(r.motivo)); return; }
    const suma = ppBuzonSuma(r.recogidos);
    if (suma > 0) play('ppPremio');
    await ppBuzonRefresca(true);
    ppVentanaBuzonResultado(suma, r.quedan);
  } finally { PP_BUZON.recogiendo = false; }
}
function ppVentanaBuzonResultado(suma, quedan) {
  const t = ppAbre(`<h2>${tr('Corazones de tus amigos')}</h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div>`);
  t.insertAdjacentHTML('beforeend', `<p class="pp-premio">${tr('+{n}', { n: suma })}</p>`);
  if (quedan > 0) t.insertAdjacentHTML('beforeend', `<p class="pp-sub">${ppBuzonQuedanTexto(quedan)}</p>`);
  ppBotonVolver(t, ppCierra, { tema: 'amigos' });
}
function ppBotonRecoger(estado) {
  const lleno = ppAmigosBote() ? tr('Tu bote está lleno') : tr('Tienes los corazones llenos');
  const b = ppBoton(estado === 'lleno' ? lleno : tr('RECOGER'), 'pp-btn2 pp-cobrar', () => ppBuzonRecoge(b));
  b.disabled = estado !== 'recoge' || PP_BUZON.recogiendo;
  return b;
}
async function ppVentanaBuzon(aviso = '') {
  await ppBuzonRefresca(true);
  const regalos = PP_BUZON.regalos, n = regalos.length;
  const t = ppAbre(`<h2></h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div>`);
  t.firstChild.textContent = n ? ppBuzonTitulo(n) : tr('Tu buzón está vacío');
  if (n) t.appendChild(ppBuzonLista(regalos));
  if (aviso) { const p = document.createElement('p'); p.className = 'pp-sub'; p.textContent = aviso; t.appendChild(p); }
  t.appendChild(ppBotonRecoger(PP_CORAZONES_VISTA.buzon(PP_CORAZONES_REGLAS, n, ...ppBuzonHueco())));
  ppBotonVolver(t, ppCierra, { tema: 'amigos' });
}

;
// Fans of Pop · PESTAÑA AMIGOS, composición (tarea #145, ADR 189; boceto B elegido por Pepins): junta las reglas (js/comun/amigos/amigos-reglas.js), los casos
// de uso con el servidor (js/comun/amigos/amigos-servidor.js, sobre la lista común de core js/sistema/amigos.js) y la partida de este móvil. De aquí cuelgan:
// Siempre activo (flag retirado el 01-12-2026).
// · PP_AMIGOS_SRV: los casos de uso ya montados con la cuenta (lo usan también las caras del mapa, js/comun/camino/mapa-amigos.js).
// · ppAmigosVigila(): su reloj (lo arranca js/principal.js); en la portada o el camino pide el latido al llegar y luego cada 45 s.
// · ppAmigosBoton(): el botón AMIGOS de la barra de la portada con su globito (regalos del servidor y el de Lola).
// · El regalo diario de Lola (día de España con el reloj de confianza HORA, guardado en SAVE.amigosLola).
// La ventana está en js/comun/amigos/pantalla-amigos-ventana.js; recoger, dar las gracias, «a todos» y el enlace ?amigo=, en js/comun/amigos/pantalla-amigos-regalos.js.
'use strict';
const PP_AMIGOS_SRV = PP_AMIGOS.crea({
  cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null,
  core: AMIGOS.crea({ cuenta: typeof CUENTA !== 'undefined' ? CUENTA : null, juego: 'pop', enLinea: () => navigator.onLine !== false }),
  enLinea: () => navigator.onLine !== false, reglas: PP_AMIGOS_REGLAS, fichaReglas: PP_AMIGO_FICHA,
});
// latido: lo último que contestó el servidor (bueno o con su motivo); hoja: el amigo tocado; gracias: las que han llegado y aún no se han visto
const PP_AM = { latido: null, pedido: 0, va: null, aqui: false, hoja: null, quitar: false, aviso: '', gracias: [], sube: false, frase: 'gracias', enlace: { url: null, usuario: null, va: null } };
const PP_AM_CADA = 45000;   // ms entre un latido y otro con la portada o el camino a la vista
/* ---------- avisos amables ---------- */
// los motivos propios de Pop; los demás, con la frase común de core (AMIGOS.motivoTexto)
const PP_AM_AVISO = {
  sin_amigos: () => tr('Hoy no hay a quién mandar más corazones.'), frase: () => tr('Elige una frase.'),
  ya_hoy: () => tr('Hoy ya le has dado las gracias.'),
};
const ppAmAviso = motivo => (PP_AM_AVISO[motivo] ? PP_AM_AVISO[motivo]() : AMIGOS.motivoTexto(motivo));
/* ---------- por dónde vas (para que tus amigos te vean en el mapa) ---------- */
// el camino abierto o, en la portada, el guardado; sin camino, el principio. Mundo y nivel en base 0, como ppVaPor
function ppAmigosPosicion() {
  const run = PP_P || (SAVE.run && SAVE.run.v === 2 ? SAVE.run : null);
  if (!run) return { mundo: 0, nivel: 0 };
  return ppAvancePosicion(run);   // el mundo más alto y el avance más largo en él, en cualquier dificultad (tarea 809)
}
/* ---------- el latido ---------- */
const ppAmLatidoBueno = () => (PP_AM.latido && PP_AM.latido.ok ? PP_AM.latido : null);
// las gracias se entregan una sola vez: se guardan hasta que se ven en la ventana (como mucho 5)
function ppAmGuardaGracias(r) {
  if (r.ok && r.gracias.length) PP_AM.gracias = [...r.gracias, ...PP_AM.gracias].slice(0, 5);
}
// los retos de amigos también llegan una sola vez: se pasan al modo duelo (js/modos/duelo/amigos-reto.js, por js/comun/pantallas/modos.js) si está
function ppAmPasaRetos(r) {
  if (r.ok) PP_MODOS.pide('duelo', 'retos', PP_AMIGOS_SRV.retos(r));
}
// pide el latido (uno a la vez); repinta: la ventana abierta se vuelve a pintar al llegar
function ppAmigosLatido(repinta = false) {
  if (PP_AM.va) return repinta ? PP_AM.va.then(r => { if (ppAmAbierta()) ppVentanaAmigos(); return r; }) : PP_AM.va;
  PP_AM.pedido = Date.now();
  const p = ppAmigosPosicion();
  PP_AM.va = PP_AMIGOS_SRV.latido(p.nivel, p.mundo).then(r => {
    PP_AM.latido = r;
    if (r.ok && typeof ppAmFichaSube === 'function') ppAmFichaSube();
    ppAmGuardaGracias(r); ppAmPasaRetos(r); ppAmigosGlobo(); ppAdelantoRevisa(r);   // ¿te ha adelantado alguien? (js/comun/amigos/amigos-adelanta-juego.js)
    if (repinta && ppAmAbierta()) ppVentanaAmigos();
    return r;
  }).finally(() => { PP_AM.va = null; });
  return PP_AM.va;
}
// el reloj: en la portada o el camino; al llegar pide ya, y luego cada 45 s
function ppAmigosVigila() {
  const aqui = PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa', llega = aqui && !PP_AM.aqui;
  PP_AM.aqui = aqui;
  if (aqui && (llega || Date.now() - PP_AM.pedido >= PP_AM_CADA)) ppAmigosLatido(true);
  if (llega && ppAmigosBote()) ppInvitarVigila();   // si entraste invitado y has ganado niveles nuevos (js/comun/amigos/pantalla-invitar.js)
}
/* ---------- el regalo diario de Lola ---------- */
// el día de hoy en España (AAAA-MM-DD) con la hora de confianza de core
const ppAmigosDia = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const ppAmLola = () => PP_AMIGOS_REGLAS.lola(ppAmigosDia(), SAVE.amigosLola || '');
const ppAmLolaHay = () => { const l = ppAmLola(); return l.ok && l.disponible; };
// abre el de hoy si cabe el corazón (con infinitos, siempre): suma el corazón (si cabe) y la ayuda, y guarda el día. Devuelve lo de las reglas ({ ok, ayuda } o { ok:false, error })
function ppAmLolaAbre() {
  const r = PP_AMIGOS_REGLAS.lolaAbrir(ppAmigosDia(), SAVE.amigosLola || '', ppVidasPropias(), PP_CFG.vida, ppInfinitas());   // con infinitos se abre igual (tarea 410)
  if (!r.ok) return r;
  ppSumaVida(r.corazones); ppDaAyuda(r.ayuda, 1);
  SAVE.amigosLola = r.dia; ppGuarda();
  PP_AM.sube = true;
  ppAmigosGlobo();
  return r;
}
/* ---------- el botón de la barra y su globito ---------- */
const ppAmRegalosN = () => { const l = ppAmLatidoBueno(); return l ? l.regalos.length : 0; };
const ppAmigosGloboN = () => ppAmRegalosN() + (ppAmLolaHay() ? 1 : 0);
function ppAmigosGlobo() {
  const b = $pp('#pp-amigos'); if (!b || b.hidden) return;
  let g = b.querySelector('.pp-am-globo');
  const n = ppAmigosGloboN();
  if (!n) { if (g) g.remove(); return; }
  if (!g) { g = document.createElement('em'); g.className = 'pp-am-globo'; b.appendChild(g); }
  g.textContent = String(n);
}
// AMIGOS en la barra de la portada (lo llaman ppIrA('titulo') y el arranque)
function ppAmigosBoton() {
  const b = $pp('#pp-amigos'); if (!b) return;
  b.hidden = false;
  ppBarraBoton('#pp-amigos', 'amigos', tr('AMIGOS'));   // js/comun/pantallas/portada-barra.js
  ppAmigosGlobo();
}
/* ---------- invitar: el enlace propio ---------- */
// pedido por adelantado al abrir la ventana: así el toque de INVITAR comparte sin esperar (Safari solo comparte en el mismo toque)
const ppAmUsuario = () => (typeof CUENTA !== 'undefined' ? CUENTA.usuario : null);
const ppAmEnlaceUrl = () => (PP_AM.enlace.url && PP_AM.enlace.usuario === ppAmUsuario() ? PP_AM.enlace.url : null);
function ppAmEnlacePrepara() {
  const e = PP_AM.enlace;
  if (!e.va) {
    e.va = PP_AMIGOS_SRV.miEnlace(location.origin + location.pathname).then(r => {
      if (r.ok) { e.url = r.url; e.usuario = ppAmUsuario(); }
      return r;
    }).finally(() => { e.va = null; });
  }
  return e.va;
}
const ppAmInvitaTexto = () => (ppAmigosBote() ? tr('¡Juega conmigo a Fans of Pop! Si llegas al nivel 10, los dos ganamos un premio:')
  : tr('¡Juega conmigo a Fans of Pop! Con este enlace nos hacemos amigos:'));
function ppAmEstado(boton, texto) {
  const p = boton.closest('.pp-am-pie') && boton.closest('.pp-am-pie').querySelector('.pp-am-estado');
  if (p) p.textContent = texto;
}
function ppAmCopia(boton, url) {
  if (!navigator.clipboard || !navigator.clipboard.writeText) { ppPedirMuestra(boton, url); return; }
  navigator.clipboard.writeText(ppAmInvitaTexto() + ' ' + url).then(() => ppAmEstado(boton, tr('¡Enlace copiado! Pásaselo a tus amigos.')), () => ppPedirMuestra(boton, url));
}
// comparte en el mismo toque: el menú del móvil; si no hay o falla (salvo que se cancele), copiado; si tampoco, a la vista (ppPedirMuestra)
function ppAmComparte(boton, url) {
  if (!navigator.share) { ppAmCopia(boton, url); return; }
  navigator.share({ title: 'Fans of Pop', text: ppAmInvitaTexto(), url }).catch(e => { if (!e || e.name !== 'AbortError') ppAmCopia(boton, url); });
}
// INVITAR: con el enlace ya en memoria se comparte al momento; si aún no estaba, este toque lo pide y lo enseña para un segundo toque
function ppAmInvita(boton) {
  const url = ppAmEnlaceUrl();
  if (url) { ppAmComparte(boton, url); return; }
  boton.disabled = true;
  ppAmEnlacePrepara().then(r => {
    boton.disabled = false;
    if (!r.ok) { ppAmEstado(boton, ppAmAviso(r.motivo)); return; }
    boton.textContent = tr('COMPARTIR');
    ppPedirMuestra(boton, r.url);   // js/comun/amigos/pantalla-corazones.js
  });
}

;
// Fans of Pop · PESTAÑA AMIGOS, la ventana (tarea #145, ADR 189; boceto B «Regalos arriba»): arriba los regalos para ti (Lola la primera) con
// RECOGER TODO en dorado; debajo tus amigos con su personaje, por dónde van y su botón de corazón; luego los sugeridos de tus duelos y los de tu nivel (tarea 762) con AÑADIR;
// y fijos abajo INVITAR (rosa) y CORAZÓN A TODOS (turquesa). Tocar a un amigo cambia lo de abajo por su hoja: CORAZÓN, RETAR (si ya existe
// el `retar` del modo duelo, js/modos/duelo/amigos-reto.js) y QUITAR (con confirmación). Aquí solo se pinta; lo que pasa al tocar está en js/comun/amigos/pantalla-amigos-regalos.js.
'use strict';
const ppAmAbierta = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-am-lista');
const ppAmEl = (etiqueta, clase, texto = '') => { const e = document.createElement(etiqueta); e.className = clase; e.textContent = texto; return e; };
// el personaje que lleva puesto (perfil.personaje); sin perfil o desconocido, Lola
function ppAmCara(perfil, lado) {
  const id = perfil && PP_SLIME_IDS.includes(perfil.personaje) ? perfil.personaje : 'lola';
  const c = ppCompMini(id, lado); c.classList.add('pp-am-cara');
  return c;
}
const ppAmNombre = x => x.nombre || tr('Alguien');
const ppAmRotulo = a => { const r = PP_AMIGOS_REGLAS.rotuloNivel(a); return tr('Mundo {m} · nivel {n}', { m: r.mundo, n: r.nivel }); };
// un icono dibujado de la barra (corazón, caja, rayo…) en pequeño para los botones
const ppAmIco = (clave, clase = '') => `<svg class="pp-am-ico ${clase}" viewBox="0 0 48 48" aria-hidden="true">${PP_AM_ICONOS[clave]}</svg>`;
const PP_AM_ICONOS = Object.freeze({
  corazon: '<path d="M24 42 7 25a10 10 0 0 1 17-13 10 10 0 0 1 17 13z" class="pp-am-rosa"/>',
  rayo: '<path d="M27 4 11 27h11l-4 17 19-25H26z"/>',
});
/* ---------- la cabeza: tus corazones, que van a la izquierda de la franja de arriba (ppBotonVolver, tarea 386) ---------- */
function ppAmCabeza() {
  const vidas = ppAmEl('span', 'pp-am-vidas' + (PP_AM.sube ? ' pp-am-sube' : ''));
  vidas.innerHTML = `${ppIcono(ppInfinitas() ? 'i-infinito' : 'i-vida', 30, '#ff4a6a')}<b>${ppInfinitas() ? '' : `${ppVidas()}/${PP_CFG.vida}`}</b>`;
  PP_AM.sube = false;
  return vidas;
}
/* ---------- los regalos para ti ---------- */
// cuántos han llegado hoy (los del buzón con fecha de hoy), como mucho el tope
function ppAmHoyN(l) {
  const dia = c => (c === null ? '' : new Date(c).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }));
  return Math.min(l.tope, l.regalos.filter(g => dia(g.creado) === l.hoy).length);
}
function ppAmSobre(cara, nombre, icono, clase, alTocar) {
  const b = ppBoton('', 'pp-am-sobre ' + clase, alTocar);
  b.append(cara, ppAmEl('b', '', nombre));
  b.insertAdjacentHTML('beforeend', icono);
  return b;
}
function ppAmSobres(l) {
  const pila = ppAmEl('div', 'pp-am-pila');
  if (ppAmLolaHay()) pila.appendChild(ppAmSobre(ppCompMini('lola', 64), tr('Lola'), ppIcono('i-regalo', 34, '#9cf0a0'), 'pp-am-lola', ppVentanaLola));
  for (const g of l ? l.regalos : []) pila.appendChild(ppAmSobre(ppAmCara(g.perfil, 64), ppAmNombre(g), ppIcono('i-vida', 34, '#ff4a6a'), '', () => ppVentanaRegaloAmigo(g)));
  return pila;
}
function ppAmRegalos() {
  const l = ppAmLatidoBueno(), caja = ppAmEl('section', 'pp-am-bloque');
  const tope = l ? l.tope : PP_AMIGOS_REGLAS.TOPE_DIA, n = l ? ppAmHoyN(l) : 0;
  caja.appendChild(ppAmEl('h3', 'pp-am-sec', tr('Regalos para ti ({n} de {tope} hoy)', { n, tope })));
  const pila = ppAmSobres(l);
  if (!pila.children.length) { caja.appendChild(ppAmEl('p', 'pp-am-vacio', tr('Hoy no hay más regalos. ¡Vuelve mañana!'))); return caja; }
  caja.append(pila, ppBoton(tr('RECOGER TODO'), 'pp-btn2 pp-oro pp-am-todo', ppAmRecogeTodo));
  return caja;
}
/* ---------- tus amigos ---------- */
// el botón de corazón de una fila: enviar (turquesa con el corazón), ENVIADO o LLENO (blancos, sin toque)
function ppAmBotonCorazon(a) {
  const e = PP_AMIGOS_REGLAS.estadoAmigo(a);
  if (e !== 'enviar') return ppAmEl('span', 'pp-am-hecho pp-am-' + e, e === 'lleno' ? tr('LLENO') : tr('ENVIADO'));
  const b = ppBoton('', 'pp-btn2 pp-am-mini', () => ppAmMandaCorazon(a, b));
  b.innerHTML = ppAmIco('corazon'); b.setAttribute('aria-label', tr('Mandar un corazón'));
  return b;
}
function ppAmFila(a) {
  const fila = ppAmEl('div', 'pp-am-fila' + (PP_AM.hoja === a.codigo ? ' pp-am-tocada' : ''));
  const toca = ppBoton('', 'pp-am-quien', () => { PP_AM.hoja = a.codigo; PP_AM.quitar = false; ppVentanaAmigos(); });
  const nom = ppAmEl('span', 'pp-am-nom');
  nom.append(ppAmEl('b', '', ppAmNombre(a)), ppAmEl('small', '', a.lleno ? tr('Hoy ya tiene sus {n}', { n: PP_AM.latido.tope }) : ppAmRotulo(a)));
  toca.append(ppAmCara(a.perfil, 70), nom);
  fila.append(toca, ppAmBotonCorazon(a));
  return fila;
}
// sin amigos: Lola anima a invitar
function ppAmLolaVacio() {
  const fila = ppAmEl('div', 'pp-am-fila pp-am-lola');
  const nom = ppAmEl('span', 'pp-am-nom');
  nom.append(ppAmEl('b', '', tr('Lola')), ppAmEl('small', '', tr('¡Invita a tus amigos y mandaos corazones cada día!')));
  fila.append(ppCompMini('lola', 70), nom);
  return fila;
}
function ppAmAmigos() {
  const caja = ppAmEl('section', 'pp-am-bloque');
  caja.appendChild(ppAmEl('h3', 'pp-am-sec', tr('Tus amigos')));
  const l = PP_AM.latido;
  if (!l) caja.appendChild(ppAmEl('p', 'pp-am-vacio', tr('Cargando…')));
  else if (!l.ok) caja.appendChild(ppAmEl('p', 'pp-am-aviso', ppAmAviso(l.motivo)));
  else if (!l.amigos.length) caja.appendChild(ppAmLolaVacio());
  else for (const a of l.amigos) caja.appendChild(ppAmFila(a));
  return caja;
}
/* ---------- de tus duelos y de tu nivel ---------- */
// una fila con su cara, su nombre, la línea de debajo y AÑADIR
function ppAmSugerido(s, linea = tr('Jugasteis un duelo')) {
  const fila = ppAmEl('div', 'pp-am-fila');
  const nom = ppAmEl('span', 'pp-am-nom');
  nom.append(ppAmEl('b', '', ppAmNombre(s)), ppAmEl('small', '', linea));
  const quien = ppAmEl('span', 'pp-am-quien');
  quien.append(ppAmCara(s.perfil, 70), nom);
  const b = ppBoton(tr('AÑADIR'), 'pp-btn2 pp-am-mini pp-am-texto', () => ppAmAnade(s, b));
  fila.append(quien, b);
  return fila;
}
function ppAmSugeridos() {
  const l = ppAmLatidoBueno();
  if (!l || !l.sugeridos.length) return null;
  const caja = ppAmEl('section', 'pp-am-bloque');
  caja.appendChild(ppAmEl('h3', 'pp-am-sec', tr('De tus duelos')));
  for (const s of l.sugeridos) caja.appendChild(ppAmSugerido(s));
  return caja;
}
// jugadores registrados que van por tu nivel (tarea 762, ADR 380); el servidor solo los manda a cuentas registradas
function ppAmDeTuNivel() {
  const l = ppAmLatidoBueno();
  if (!l || !l.deTuNivel.length) return null;
  const caja = ppAmEl('section', 'pp-am-bloque');
  caja.appendChild(ppAmEl('h3', 'pp-am-sec', tr('De tu nivel')));
  for (const s of l.deTuNivel) caja.appendChild(ppAmSugerido(s, ppAmRotulo(s)));
  return caja;
}
// el texto de cada frase ya hecha (PP_AMIGOS_REGLAS.FRASES), con tr('literal') para el control de idioma
const PP_AM_FRASES = { gracias: () => tr('¡Gracias!'), lomas: () => tr('¡Eres lo más!'), devuelvo: () => tr('¡Te devuelvo uno!'), alcanzo: () => tr('¡Te alcanzo!') };
const ppAmFraseTexto = id => (PP_AM_FRASES[id] ? PP_AM_FRASES[id]() : '');
// las gracias que te han dado desde la última vez (llegan una sola vez: se enseñan al abrir y se olvidan)
function ppAmGraciasVistas() {
  if (!PP_AM.gracias.length) return null;
  const caja = ppAmEl('div', 'pp-am-gracias');
  for (const g of PP_AM.gracias) {
    caja.appendChild(ppAmEl('p', '', tr('{nombre} te dice: {frase}', { nombre: ppAmNombre(g), frase: ppAmFraseTexto(g.frase) })));
  }
  PP_AM.gracias = [];
  return caja;
}
/* ---------- lo de abajo: los dos botones fijos o la hoja del amigo tocado ---------- */
function ppAmPieFijo(pie) {
  const invitar = ppBoton(tr('INVITAR'), 'pp-btn pp-am-invitar', () => (ppAmigosBote() ? ppInvitarAbre() : ppAmInvita(invitar)));   // con el bote, la pantalla Invitar (tarea 756)
  const todos = ppBoton('', 'pp-btn2 pp-am-todos', ppAmCorazonATodos);
  todos.innerHTML = `${ppAmIco('corazon')}${tr('A TODOS')}`;
  todos.setAttribute('aria-label', tr('CORAZÓN A TODOS'));
  pie.append(invitar, todos);
}
const ppAmAmigoDe = codigo => { const l = ppAmLatidoBueno(); return l ? l.amigos.find(a => a.codigo === codigo) : null; };
function ppAmHojaBotones(a, sinPerfil = false) {
  const fila = ppAmEl('div', 'pp-am-dos'), e = PP_AMIGOS_REGLAS.estadoAmigo(a);
  const cor = ppBoton('', 'pp-btn2 pp-am-hoja-b', () => ppAmMandaCorazon(a, cor));
  cor.innerHTML = e === 'enviar' ? `${ppAmIco('corazon')}${tr('CORAZÓN')}` : e === 'lleno' ? tr('LLENO') : tr('ENVIADO');
  cor.disabled = e !== 'enviar';
  fila.appendChild(cor);
  if (PP_MODOS.tiene('duelo', 'retar')) {   // retar a un duelo contra gente (js/modos/duelo/amigos-reto.js)
    const retar = ppBoton('', 'pp-btn2 pp-am-hoja-b', () => PP_MODOS.pide('duelo', 'retar', a.codigo, ppAmNombre(a)));
    retar.innerHTML = `${ppAmIco('rayo')}${tr('RETAR')}`;
    fila.appendChild(retar);
  }
  if (!sinPerfil) {   // el perfil del amigo (js/comun/amigos/pantalla-amigos-ficha.js, tarea 522)
    const perfil = ppBoton(tr('PERFIL'), 'pp-btn2 pp-am-hoja-b', () => ppAmFichaAbre(a));
    fila.appendChild(perfil);
  }
  return fila;
}
function ppAmHojaQuitar(pie, a) {
  pie.appendChild(ppAmEl('p', 'pp-am-pregunta', tr('¿Quitar a {nombre} de tus amigos?', { nombre: ppAmNombre(a) })));
  const fila = ppAmEl('div', 'pp-am-dos');
  fila.append(ppBoton(tr('SÍ, QUITAR'), 'pp-btn pp-am-hoja-b', () => ppAmQuita(a)),
    ppBoton(tr('NO'), 'pp-btn2 pp-azul pp-am-hoja-b', () => { PP_AM.quitar = false; ppVentanaAmigos(); }));
  pie.appendChild(fila);
}
function ppAmHoja(pie, a) {
  pie.classList.add('pp-am-hoja');
  pie.append(ppAmEl('h4', '', ppAmNombre(a)), ppAmEl('small', 'pp-am-tope', ppAmRotulo(a)));
  if (PP_AM.quitar) { ppAmHojaQuitar(pie, a); return; }
  pie.appendChild(ppAmHojaBotones(a));
  if (ppEsPruebas() && PP_MODOS.tiene('pareja', 'invitar')) {   // limpiar un tablero entre los dos (js/modos/pareja/pareja.js, tarea 967)
    const par = ppAmEl('div', 'pp-am-dos');
    par.appendChild(ppBoton(tr('JUGAR EN PAREJA'), 'pp-btn2 pp-am-hoja-b', () => PP_MODOS.pide('pareja', 'invitar')));
    pie.appendChild(par);
  }
  const fila = ppAmEl('div', 'pp-am-dos');
  fila.append(ppBoton(tr('QUITAR'), 'pp-am-quitar', () => { PP_AM.quitar = true; ppVentanaAmigos(); }),
    ppBoton(tr('VOLVER'), 'pp-btn2 pp-azul pp-am-hoja-b', () => { PP_AM.hoja = null; ppVentanaAmigos(); }));
  pie.appendChild(fila);
}
function ppAmPie() {
  const pie = ppAmEl('div', 'pp-am-pie'), a = PP_AM.hoja && ppAmAmigoDe(PP_AM.hoja);
  if (a) ppAmHoja(pie, a); else { PP_AM.hoja = null; ppAmPieFijo(pie); }
  pie.appendChild(ppAmEl('p', 'pp-am-estado', PP_AM.aviso));
  PP_AM.aviso = '';
  return pie;
}
/* ---------- la ventana ---------- */
function ppVentanaAmigos() {
  const antes = ppAmAbierta() ? $pp('#pp-tarjeta').scrollTop : 0;
  const t = ppAbre('', true);
  t.classList.add('pp-am', 'pp-am-lista');
  if (PP_AM.hoja) t.classList.add('pp-am-con-hoja');
  const vidas = ppAmCabeza();
  const gracias = ppAmGraciasVistas(), sugeridos = ppAmSugeridos(), deTuNivel = ppAmDeTuNivel();
  if (gracias) t.appendChild(gracias);
  if (ppEsPruebas()) t.appendChild(ppBoton(tr('CREA UN NIVEL Y RETA'), 'pp-btn2 pp-oro pp-am-crea', ppCreaAbre));   // tarea 958
  if (ppAmigosBote()) t.appendChild(ppBoteTarjeta());   // el bote y su tarro (tarea 756)
  t.append(ppAmRegalos(), ppAmAmigos());
  if (sugeridos) t.appendChild(sugeridos);
  if (deTuNivel) t.appendChild(deTuNivel);
  t.appendChild(ppAmPie());
  ppBotonVolver(t, () => { PP_AM.hoja = null; ppCierra(); }, { titulo: tr('Amigos'), izquierda: vidas, tema: 'amigos' });
  t.scrollTop = antes;
}
// lo que hace el botón AMIGOS: la ventana con lo último que se sabe, y el latido y el enlace pedidos ya (la ventana se repinta al llegar)
function ppAmigosAbre() {
  PP_AM.hoja = null; PP_AM.quitar = false; PP_AM.aviso = '';
  ppVentanaAmigos();
  ppAmigosLatido(true);
  ppAmEnlacePrepara();
  if (ppAmigosBote()) { ppInvitarPide(); ppTutorial('invitar'); }   // los premios de invitar por cobrar y Lola lo explica (js/comun/amigos/pantalla-invitar.js)
}

;
// Fans of Pop · PESTAÑA AMIGOS, lo que pasa al tocar (tarea #145, ADR 189): el regalo de Lola, recoger el corazón de un amigo y darle las
// gracias con una frase ya hecha, RECOGER TODO, mandar un corazón a uno o a todos (con su ventana de resumen), añadir y quitar amigos y abrir
// un enlace ?amigo=CODIGO al arrancar. Los corazones se recogen con el buzón de la #96 (PP_CORAZON_SRV.recoger: solo lo que cabe) y el móvil
// suma lo que devuelve (ppBuzonSuma: al bote o a tus 5). La ventana de la lista está en js/comun/amigos/pantalla-amigos-ventana.js.
'use strict';
// vuelve a la lista y pide otra vez el latido (lo que ha cambiado se ve al llegar)
const ppAmVuelve = () => { ppAmigosAbre(); };
// un aviso sin premio («Aún no tienes amigos», «Hoy ya no se puede mandar más»…) sale DENTRO de la lista, que sigue a la vista con su
// desplazamiento (reporte 50, tarea #348): antes tapaba la lista con otra ventana y al volver se cargaba de nuevo
function ppAmAvisoEnLista(texto) {
  PP_AM.aviso = texto;
  if (ppAmAbierta()) ppVentanaAmigos(); else ppAmigosAbre();
}
// lo que se gana (corazones y una ayuda), con los dibujos del juego, como el regalo diario
function ppAmPremioHtml(corazones, ayuda) {
  const h = [];
  if (corazones) h.push(`<span class="pp-precio">${ppIcono('i-vida', 44, '#ff4a6a')}x${corazones}</span>`);
  if (ayuda) h.push(`<span class="pp-precio">${ppIcono('i-' + ayuda, 44, '#ffd1ec')}x1</span>`);
  return `<span class="pp-premios">${h.join(' ')}</span>`;
}
const ppAmLlenoTexto = () => (ppInfinitas() ? tr('Tienes corazones infinitos: vuelve cuando se acaben.') : tr('Tienes los corazones llenos: vuelve cuando gastes uno.'));
const ppAmFiesta = () => { play('ppPremio'); ppVibra([20, 30, 20]); };
// con corazones infinitos el regalo de Lola se abre igual (tarea 410): qué pasa con su corazón ('' sin infinitos)
const ppAmLolaNotaInfinitas = r => (!r.ok || !ppInfinitas() ? '' : r.corazones
  ? tr('El corazón te espera para cuando se acaben tus corazones infinitos.')
  : tr('Tus corazones ya están llenos: hoy te quedas la ayuda.'));
/* ---------- el regalo de Lola ---------- */
function ppVentanaLola(aviso = '') {
  const hay = ppAmLolaHay();
  const t = ppAbre(`<h2>${tr('Regalo de Lola')}</h2>`);
  t.classList.add('pp-am');
  t.appendChild(ppCompMini('lola', 120));
  t.appendChild(ppAmEl('p', 'pp-sub', hay ? tr('Hoy: 1 corazón y 1 ayuda sorpresa.') : tr('Ya has abierto el de hoy. ¡Vuelve mañana!')));
  t.appendChild(ppAmEl('p', 'pp-am-tope', tr('Cada día te deja otro. Tus amigos también te pueden mandar.')));
  if (aviso) t.appendChild(ppAmEl('p', 'pp-am-aviso', aviso));
  if (hay) t.appendChild(ppBoton(tr('ABRIR'), 'pp-btn pp-pago', ppAmLolaToca));   // el dorado grande: lo primero que se ve
  const invitar = ppBoton(tr('INVITAR AMIGOS'), 'pp-btn', () => ppAmInvita(invitar));
  const pie = ppAmEl('div', 'pp-am-pie pp-am-pie-suelto');
  pie.append(invitar, ppAmEl('p', 'pp-am-estado'));
  t.append(pie);
  ppBotonVolver(t, ppAmVuelve, { tema: 'amigos' });
  ppAmEnlacePrepara();
}
function ppAmLolaToca() {
  const r = ppAmLolaAbre();
  if (!r.ok) { ppVentanaLola(r.error === 'lleno' ? ppAmLlenoTexto() : ''); return; }
  ppAmFiesta();
  const t = ppAbre(`<h2>${tr('¡Toma!')}</h2>`);
  t.classList.add('pp-am');
  t.append(ppCompMini('lola', 110), ppAmEl('div', 'pp-rg-premio'));
  t.lastChild.innerHTML = ppAmPremioHtml(r.corazones, r.ayuda);
  const nota = ppAmLolaNotaInfinitas(r);
  if (nota) t.appendChild(ppAmEl('p', 'pp-sub', nota));
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppAmVuelve));
}
/* ---------- el corazón de un amigo y sus gracias ---------- */
const ppAmEsAmigo = codigo => !!(codigo && ppAmAmigoDe(codigo));
async function ppAmRecogeUno(boton, caja) {
  boton.disabled = true;
  const r = await ppBuzonRecogeN(1);   // al bote o a tus 5 (js/comun/amigos/pantalla-buzon.js)
  const suma = r.ok ? ppBuzonSuma(r.recogidos) : 0;
  if (suma > 0) { PP_AM.sube = true; ppAmFiesta(); }
  ppBuzonRefresca(true);   // el globito del buzón del camino (js/comun/amigos/pantalla-buzon.js)
  ppAmigosLatido();
  if (suma > 0) { caja.className = 'pp-rg-premio'; caja.innerHTML = ppAmPremioHtml(suma, null); boton.hidden = true; return; }
  boton.disabled = false;
  caja.className = 'pp-am-aviso';
  caja.textContent = ppAmRecogeAviso(r);
}
// por qué no se ha sumado nada: sin sitio para más corazones, el buzón ya vacío o el motivo del servidor
function ppAmRecogeAviso(r) {
  if (!r.ok) return ppCorazonAviso(r.motivo);
  if (PP_CORAZONES_REGLAS.caben(...ppBuzonHueco())) return tr('Ya no queda ningún corazón por recoger.');
  return ppAmigosBote() ? tr('Tu bote está lleno: vuelve cuando gastes uno.') : ppAmLlenoTexto();
}
function ppAmFrases(codigo, estado) {
  const caja = ppAmEl('div', 'pp-am-frases');
  for (const f of PP_AMIGOS_REGLAS.FRASES) {
    const b = ppBoton(ppAmFraseTexto(f.id), 'pp-am-frase' + (PP_AM.frase === f.id ? ' pp-on' : ''), () => {
      PP_AM.frase = f.id;
      caja.querySelectorAll('.pp-am-frase').forEach(x => x.classList.toggle('pp-on', x === b));
    });
    caja.appendChild(b);
  }
  const manda = ppBoton(tr('MANDAR GRACIAS'), 'pp-btn2 pp-am-ancho', () => ppAmGracias(codigo, manda, estado));
  return [caja, manda];
}
// lo que pasó con el corazón de vuelta de «¡Te devuelvo uno!» (tabla de funciones con tr('literal'), para el control de idioma)
const PP_AM_DEVUELTO = {
  enviado: () => tr('¡Gracias enviadas! Y un corazón de vuelta.'), ya: () => tr('¡Gracias enviadas! El corazón ya se lo mandaste hoy.'),
  lleno: () => tr('¡Gracias enviadas! Hoy ya no le caben más corazones.'),
};
const ppAmDevuelto = c => (PP_AM_DEVUELTO[c] ? PP_AM_DEVUELTO[c]() : tr('¡Gracias enviadas!'));
async function ppAmGracias(codigo, boton, estado) {
  boton.disabled = true;
  const r = await PP_AMIGOS_SRV.gracias(codigo, PP_AM.frase);
  if (!r.ok) { boton.disabled = false; estado.textContent = ppAmAviso(r.motivo); return; }
  estado.textContent = ppAmDevuelto(r.corazon);
  boton.hidden = true;
}
function ppVentanaRegaloAmigo(g) {
  const nombre = ppAmNombre(g);
  const t = ppAbre(`<h2></h2>`);
  t.classList.add('pp-am');
  t.firstChild.textContent = tr('¡Un corazón para ti!');   // corto: con el nombre dentro se partía en tres líneas (tarea 954)
  const caja = ppAmEl('div', 'pp-rg-premio');
  const recoge = ppBoton(tr('RECOGER'), 'pp-btn2 pp-oro', () => ppAmRecogeUno(recoge, caja));
  t.append(ppAmCara(g.perfil, 110), ppAmEl('p', 'pp-sub', tr('Te lo manda {nombre}.', { nombre })), caja, recoge);
  if (ppAmEsAmigo(g.codigo)) {
    const estado = ppAmEl('p', 'pp-am-estado');
    t.appendChild(ppAmEl('p', 'pp-am-tope', tr('Dale las gracias (si quieres):')));
    t.append(...ppAmFrases(g.codigo, estado), estado);
  }
  ppBotonVolver(t, ppAmVuelve, { tema: 'amigos' });
}
/* ---------- RECOGER TODO ---------- */
// primero el de Lola (es solo de hoy) y luego los de los amigos que quepan; lo que no cabe se queda esperando
async function ppAmRecogeAmigos() {
  const n = ppAmRegalosN();
  if (!n) return { suma: 0, quedan: 0, aviso: '' };
  const r = await ppBuzonRecogeN(n);
  if (!r.ok) return { suma: 0, quedan: n, aviso: ppCorazonAviso(r.motivo) };
  const suma = ppBuzonSuma(r.recogidos);
  return { suma, quedan: r.quedan === null ? n - suma : r.quedan, aviso: '' };
}
function ppAmResultadoTodo(lola, amigos) {
  const corazones = (lola.ok ? lola.corazones : 0) + amigos.suma, algo = corazones > 0 || lola.ok;
  const notas = [amigos.aviso, ppAmLolaNotaInfinitas(lola)];
  if (!lola.ok && lola.error === 'lleno') notas.push(tr('El regalo de Lola te espera: ábrelo cuando gastes un corazón.'));
  if (amigos.quedan > 0 && !amigos.aviso) notas.push(ppBuzonQuedanTexto(amigos.quedan));
  if (!algo) { ppAmAvisoEnLista([tr('Tus regalos te esperan'), ...notas.filter(Boolean)].join(' ')); return; }
  PP_AM.sube = true; ppAmFiesta();
  const t = ppAbre(`<h2>${tr('¡Recogido!')}</h2>`);
  t.classList.add('pp-am');
  t.appendChild(ppAmEl('div', 'pp-rg-premio')); t.lastChild.innerHTML = ppAmPremioHtml(corazones, lola.ok ? lola.ayuda : null);
  for (const x of notas.filter(Boolean)) t.appendChild(ppAmEl('p', 'pp-sub', x));
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppAmVuelve));
}
async function ppAmRecogeTodo() {
  const boton = $pp('.pp-am-todo'); if (boton) boton.disabled = true;
  const lola = ppAmLolaHay() ? ppAmLolaAbre() : { ok: false, error: 'ya_abierto' };
  const amigos = await ppAmRecogeAmigos();
  ppBuzonRefresca(true);
  ppAmResultadoTodo(lola, amigos);
  ppAmigosLatido();
}
/* ---------- mandar corazones ---------- */
async function ppAmMandaCorazon(a, boton) {
  boton.disabled = true;
  const r = await PP_AMIGOS_SRV.corazon([a.codigo]);
  if (r.ok && r.resumen.enviados) ppAmFiesta();
  PP_AM.aviso = !r.ok ? ppAmAviso(r.motivo) : r.resumen.enviados ? tr('¡Corazón enviado a {nombre}!', { nombre: ppAmNombre(a) }) : tr('Hoy ya no le caben más.');
  await ppAmigosLatido();
  if (ppAmAbierta()) ppVentanaAmigos();
}
// el título y la frase de la ventana de resumen de «a todos», según el caso de las reglas
function ppAmResumenTextos(s) {
  const titulo = s.enviados === 1 ? tr('¡1 corazón enviado!') : tr('¡{n} corazones enviados!', { n: s.enviados });
  if (s.caso === 'todos') return [titulo, tr('Mañana puedes volver a mandar.')];
  if (s.caso === 'algunos') { const n = s.llenos + s.ya; return [titulo, n === 1 ? tr('1 amigo ya tiene su corazón de hoy.') : tr('{n} amigos ya tienen su corazón de hoy.', { n })]; }
  if (s.caso === 'ninguno') return [tr('Hoy ya no se puede mandar más'), tr('Ya les mandaste uno hoy o ya tienen sus 5. ¡Mañana más!')];
  return [tr('Aún no tienes amigos'), tr('Invita a alguien con tu enlace y mandaos corazones.')];
}
function ppAmVentanaResumen(s) {
  const [titulo, sub] = ppAmResumenTextos(s);
  if (!s.enviados) { ppAmAvisoEnLista(`${titulo}. ${sub}`); return; }
  ppAmFiesta();
  const t = ppAbre(`<h2></h2><div class="pp-cofre">${ppIcono('i-vida', 84, '#ff4a6a')}</div>`);
  t.classList.add('pp-am');
  t.firstChild.textContent = titulo;
  t.appendChild(ppAmEl('p', 'pp-sub', sub));
  t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', ppAmVuelve));
}
async function ppAmCorazonATodos() {
  const boton = $pp('.pp-am-todos'); if (boton) boton.disabled = true;
  const r = await PP_AMIGOS_SRV.corazonATodos();
  if (r.ok) { ppAmVentanaResumen(r.resumen); return; }
  const l = ppAmLatidoBueno();
  if (r.motivo === 'sin_amigos') { ppAmVentanaResumen({ enviados: 0, llenos: 0, ya: 0, caso: l && l.amigos.length ? 'ninguno' : 'sin_amigos' }); return; }
  ppAmAvisoEnLista(ppAmAviso(r.motivo));
}
/* ---------- añadir y quitar ---------- */
async function ppAmAnade(s, boton) {
  boton.disabled = true;
  const r = await PP_AMIGOS_SRV.anadir(s.codigo);
  PP_AM.aviso = r.ok ? tr('¡{nombre} y tú ya sois amigos!', { nombre: ppAmNombre(s) }) : ppAmAviso(r.motivo);
  if (r.ok) ppAmFiesta();
  await ppAmigosLatido();
  if (ppAmAbierta()) ppVentanaAmigos();
}
async function ppAmQuita(a) {
  const r = await PP_AMIGOS_SRV.quitar(a.codigo);
  PP_AM.hoja = null; PP_AM.quitar = false;
  PP_AM.aviso = r.ok ? tr('{nombre} ya no está en tu lista.', { nombre: ppAmNombre(a) }) : ppAmAviso(r.motivo);
  await ppAmigosLatido();
  if (ppAmAbierta()) ppVentanaAmigos();
}
/* ---------- el enlace ?amigo=CODIGO ---------- */
async function ppAmEnlaceAnade(codigo, aviso, botones) {
  botones.hidden = true;
  const r = await PP_AMIGOS_SRV.anadir(codigo);
  aviso.textContent = r.ok ? tr('¡Ya sois amigos!') : ppAmAviso(r.motivo);
  if (r.ok) ppAmFiesta();
  if (r.ok && ppAmigosBote()) ppInvitarApunta(codigo);   // entras invitado: premio para los dos en el nivel 10 (js/comun/amigos/pantalla-invitar.js)
  botones.replaceChildren(ppBoton(tr('VER AMIGOS'), 'pp-btn', ppAmigosAbre), ppBoton(tr('VOLVER'), 'pp-btn2 pp-azul', ppCierra));
  botones.hidden = false;
}
function ppAmEnlaceBotones(codigo, q, aviso) {
  const botones = ppAmEl('div', 'pp-am-columna');
  if (q.ok && !q.propio && !q.ya) {
    botones.append(ppBoton(tr('AÑADIR'), 'pp-btn', () => ppAmEnlaceAnade(codigo, aviso, botones)), ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
  } else if (q.ok && q.ya) botones.append(ppBoton(tr('VER AMIGOS'), 'pp-btn', ppAmigosAbre), ppBoton(tr('VOLVER'), 'pp-btn2 pp-azul', ppCierra));
  else botones.appendChild(ppBoton(tr('VOLVER'), 'pp-btn2 pp-azul', ppCierra));
  return botones;
}
// quien invita: su personaje si llega; si no, el dibujo de AMIGOS de la barra en grande
function ppAmEnlaceCara(q) {
  if (q.perfil) return ppAmCara(q.perfil, 110);
  const caja = ppAmEl('span', 'pp-am-icono-grande');
  caja.innerHTML = `<svg class="pp-barra-ico" viewBox="0 0 48 48" aria-hidden="true">${PP_BARRA_ICONOS.amigos}</svg>`;
  return caja;
}
function ppAmEnlaceTexto(q) {
  if (!q.ok) return ppAmAviso(q.motivo);
  if (q.propio) return ppAmAviso('propio');
  return q.ya ? ppAmAviso('ya') : tr('Así os podéis mandar corazones y retaros a duelos.');
}
function ppAmEnlaceVentana(codigo, q) {
  const invita = q.ok && !q.propio && !q.ya;
  const t = ppAbre('<h2></h2>');
  t.classList.add('pp-am');
  t.firstChild.textContent = invita ? tr('{nombre} te invita a ser amigos', { nombre: q.nombre || tr('Alguien') }) : tr('Enlace de amigo');
  if (invita) t.appendChild(ppAmEnlaceCara(q));
  const aviso = ppAmEl('p', 'pp-sub', ppAmEnlaceTexto(q));
  t.append(aviso, ppAmEnlaceBotones(codigo, q, aviso));
}
// al arrancar con ?amigo=CODIGO : espera a los flags y a la cuenta, pregunta quién es y lo enseña cuando no haya otra
// ventana abierta (como el enlace de corazón, js/comun/amigos/pantalla-corazones-enlace.js); luego quita el código de la dirección
function ppAmigosEnlaceArranca() {
  const codigo = AMIGOS.codigoDe(location.search);
  if (!codigo) return;
  setTimeout(async () => {
    await ppCorazonEsperaCuenta(10);
    const q = await PP_AMIGOS_SRV.quien(codigo);
    await ppCorazonEsperaHueco();
    ppAmEnlaceVentana(codigo, q);
    AMIGOS.quitaCodigoUrl();
  }, 2500);
}

;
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
const ppBoteImg = (k, clase, estilo = '') => `<img class="${clase}" src="${ppDibujoRuta(k)}" alt=""${estilo ? ` style="${estilo}"` : ''}>`;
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
