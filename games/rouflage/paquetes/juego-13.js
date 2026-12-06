// Fans Of · paquete games/rouflage/paquetes/juego-13.js (construir, ADR 276): 5 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-13.js.lineas.json
// Fans of Rouflage · CONSTRUIR, parte 3: DÓNDE EMPIEZAN LOS COLADOS (pedido por Daniel el 25-10-2026). Con la herramienta COLADOS tocas la sala
// donde aparecen los colados al empezar (lz.c, una casilla; sin marca, salen lo más lejos de los becarios, escenario-obra.js). No puede ser la
// sala de los becarios: esa se cierra con barreras hasta la caza (barreras.js), así que nadie se puede esconder ahí. Se ve en verde en CONSTRUIR.
'use strict';

function obraColados(lz, p) {
  const i = Math.floor(p.x / 40), j = Math.floor(p.y / 40), k = j * LIENZO.W + i;
  if (!lzDentro(lz, i, j) || lz.g[k] === '#' || lz.g[k] === '+') { play('deny'); escAviso(tr('Toca el suelo de una sala')); return; }
  const z = escMundo(lzSala().id).esperaZona, [x, y] = lzCentro(k);
  if (z && x >= z.px && x < z.px + z.pw && y >= z.py && y < z.py + z.ph) { play('deny'); escAviso(tr('Los colados no pueden empezar en la sala de los becarios')); return; }
  OBRA.pasos.push(lzCopia(lz)); lz.c = k; OBRA.uso.colados = 1; play('pop'); obraRehace(); escGuarda();
  escAviso(tr('Aquí empiezan los colados (en verde)'));
}
// en CONSTRUIR: el corro verde donde salen los colados
function obraPintaColados(c, M) {
  if (!M || !M.salida) return;
  const [x, y] = M.salida;
  c.fillStyle = 'rgba(47,214,160,0.22)'; c.beginPath(); c.arc(x, y - 10, 58, 0, TAU); c.fill();
  c.strokeStyle = '#2fd6a0'; c.lineWidth = 4; c.setLineDash([12, 8]); c.beginPath(); c.arc(x, y - 10, 58, 0, TAU); c.stroke(); c.setLineDash([]);
  rotulo(c, tr('COLADOS'), x, y - 10, 15, '#d6fff0', OL, LETRA_UI);
}
// COMPROBAR: los colados no pueden empezar dentro de la sala de los becarios
function lzProblemaColados(lz, M, z, marca) {
  if (!z || !M.salida) return '';
  const [x, y] = M.salida;
  if (x >= z.px && x < z.px + z.pw && y >= z.py && y < z.py + z.ph) {
    marca(k => { const [cx, cy] = lzCentro(k); return cx >= z.px && cx < z.px + z.pw && cy >= z.py && cy < z.py + z.ph; });
    return tr('Los colados empiezan en la sala de los becarios: marca otra sala con COLADOS');
  }
  return '';
}

;
// Fans of Rouflage · MIS ESCENARIOS: los HUECOS de guardado (decidido por Daniel el 27-10-2026). Puedes tener hasta 3 escenarios distintos (su
// escenario o lienzo, muebles, pintura y pegatinas) y eliges cuál usas: el que usas es el que ven tus amigos y donde se juega. El primero es
// gratis; el 2.º y el 3.º se compran en la tienda (escenarios: hueco2 y hueco3, con Acciones o Gotas; en la alfa y en localhost, abiertos para
// probar). El que usas vive en SAVE.escenario como siempre (así todo lo demás no cambia); los otros, en SAVE.escHuecos.h. Aquí también está
// la ventana de «¿SEGURO?» (escSeguro) de NUEVO y de BORRAR TODO. Va después de escenario-obra3.js.
'use strict';

const HUECOS_ESC = 3;

// los huecos en la tienda (como los tamaños del lienzo, escenario-obra2.js): sg, no salen en el gachapón
(() => {
  const cat = arCat('escenarios'); if (!cat || cat.items.some(it => it.hueco)) return;
  cat.items.push({ id: 'hueco2', n: 'Segundo escenario', r: 'epica', de: 'tienda', txt: 300, hueco: 2, sg: true, x: (c, w) => escHuecoDibujo(c, w, 2) },
    { id: 'hueco3', n: 'Tercer escenario', r: 'legend', de: 'tienda', txt: 500, hueco: 3, sg: true, x: (c, w) => escHuecoDibujo(c, w, 3) });
})();
// el dibujo de un hueco: una casita con su número
function escHuecoDibujo(c, w, n) {
  const s = w / 64; c.save(); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = n === 3 ? '#ffcb3d' : '#9fd0ff'; c.strokeStyle = OL; c.lineWidth = 4;
  c.beginPath(); c.moveTo(10, 30); c.lineTo(32, 10); c.lineTo(54, 30); c.lineTo(50, 30); c.lineTo(50, 54); c.lineTo(14, 54); c.lineTo(14, 30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#20102c'; c.font = '900 22px ' + (getComputedStyle(document.body).getPropertyValue('--font-display') || 'sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 32, 40);
  c.restore();
}

function escHuecos() {
  const H = SAVE.escHuecos && Array.isArray(SAVE.escHuecos.h) ? SAVE.escHuecos : (SAVE.escHuecos = { act: 0, h: [] });
  while (H.h.length < HUECOS_ESC) H.h.push(null);
  if (!(H.act >= 0 && H.act < HUECOS_ESC)) H.act = 0;
  return H;
}
const escHuecoItem = n => arCat('escenarios').items.find(it => it.hueco === n + 1);      // n: 0, 1, 2
function escHuecoTuyo(n) {
  if (n === 0) return true;
  const it = escHuecoItem(n); return !!it && (arTiene('escenarios', it) || (typeof arPruebasVisibles === 'function' && arPruebasVisibles()));
}
// los datos guardados de un hueco (el que usas: SAVE.escenario)
const escHuecoDatos = n => (n === escHuecos().act ? SAVE.escenario : escHuecos().h[n]) || null;
function escHuecoLibre() { const H = escHuecos(); for (let n = 0; n < HUECOS_ESC; n++) if (n !== H.act && escHuecoTuyo(n) && !H.h[n]) return n; return -1; }

// cambiar al hueco n (si está vacío, se abre EMPEZAR UN LIENZO para elegir cómo empezarlo; luego: lo que se hace después, en su lugar)
function escHuecoUsa(n, luego) {
  const H = escHuecos(); if (n === H.act) { E('esc-huecos').hidden = true; return; }
  if (MIESC.yo) escGuarda();
  if (typeof PINCEL_ESC !== 'undefined' && PINCEL_ESC.herr === 'sel') escSelSuelta();
  const vacio = !H.h[n];
  H.h[H.act] = SAVE.escenario ? JSON.parse(JSON.stringify(SAVE.escenario)) : null;
  SAVE.escenario = H.h[n] || { v: 2, id: 'lienzo' };
  H.h[n] = null; H.act = n;
  delete ESC_LZ['lienzo~mio']; delete _escMundos['lienzo~mio']; delete _escIconos['lienzo~mio'];
  MIESC.sala = null; MIESC.yo = null; MIESC.sel = null;
  PINCEL_ESC.pasos.length = 0; PINCEL2.rehacer.length = 0; OBRA.pasos.length = 0; escSelOlvida();
  guardaPartida(); E('esc-huecos').hidden = true;
  abreEscenario(); escHuecoBoton();
  play('levelup'); escAviso(tr('Escenario {n}', { n: n + 1 }));
  if (luego) setTimeout(luego, 250); else if (vacio) setTimeout(obraElige, 250);
}

/* ---------- la ventana MIS ESCENARIOS ---------- */
function escHuecosAbre() {
  let v = E('esc-huecos');
  if (!v) {
    v = document.createElement('div'); v.id = 'esc-huecos'; v.className = 'obra-elige'; v.hidden = true;
    v.innerHTML = '<div class="caja obra-elige-caja"><h3 class="ol"></h3><p class="nota-sala"></p><div class="obra-elige-lista esc-huecos-lista" id="esc-huecos-lista"></div><button type="button" class="boton gris peq" id="b-esc-huecos-no"></button></div>';
    E('p-escenario').appendChild(v);
    E('b-esc-huecos-no').onclick = () => { play('select'); v.hidden = true; };
    v.addEventListener('pointerdown', e => { if (e.target === v) v.hidden = true; });
  }
  v.querySelector('h3').textContent = tr('MIS ESCENARIOS');
  v.querySelector('p').textContent = tr('Guarda hasta 3 escenarios distintos. El que usas es el que ven tus amigos y donde se juega.');
  E('b-esc-huecos-no').textContent = tr('CERRAR');
  const H = escHuecos(), lista = E('esc-huecos-lista'); lista.innerHTML = '';
  for (let n = 0; n < HUECOS_ESC; n++) {
    const d = escHuecoDatos(n), tuyo = escHuecoTuyo(n), usa = n === H.act, it = escHuecoItem(n);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta esc-hueco ' + (usa ? 'r-epica obra-mio' : tuyo ? 'r-comun' : 'r-' + (it ? it.r : 'comun') + ' bloq');
    const k = arLienzo(64, 64);
    if (d) { const id = d.id === 'lienzo' ? (usa ? lzMio() : lzDeDatos(d.lz)) : d.id; arPinta(k, (c, w) => escenarioIcono(c, w, ESCENARIOS[escBase(id)] ? id : 'oficina')); }
    else arPinta(k, (c, w) => escHuecoDibujo(c, w, n + 1));
    b.appendChild(k);
    const t = document.createElement('small'); t.textContent = tr('Escenario {n}', { n: n + 1 }); b.appendChild(t);
    const e = document.createElement('i'); e.className = 'esc-rar';
    e.textContent = usa ? tr('EN USO') : !tuyo ? (it ? arTextoDe(it) : '') : d ? tr('{n} muebles', { n: (d.m || []).length }) : tr('Vacío');
    b.appendChild(e);
    if (!tuyo) { const cd = arLienzo(22, 22, 'ar-candado'); arPinta(cd, (c, w) => ARD.ICONOS.candado(c, w)); b.appendChild(cd); }
    b.onclick = () => {
      if (!tuyo) { if (it) { play('select'); escGuarda(); v.hidden = true; arPideCompra(arCat('escenarios'), it); } return; }
      play('select'); escHuecoUsa(n);
    };
    lista.appendChild(b);
  }
  const nuevo = document.createElement('button'); nuevo.type = 'button'; nuevo.className = 'boton peq esc-huecos-nuevo';
  nuevo.textContent = tr('EMPEZAR DE NUEVO EL {n}', { n: H.act + 1 });
  nuevo.onclick = () => { play('select'); v.hidden = true; obraElige(); };      // en blanco o desde una plantilla, con su «¿seguro?»
  lista.appendChild(nuevo);
  v.hidden = false;
}
// MIS ESCENARIOS se abre desde el botón ESCENARIO {n} de CONSTRUIR (donde estaba NUEVO, escenario-obra.js) y desde la primera tarjeta de la
// pestaña ESCENARIO (escenario-bandeja.js). Arriba ya no hay botón: en el móvil empujaba PASEAR fuera de la pantalla (27-10-2026, Daniel).
const escHuecoTexto = () => tr('Escenario {n}', { n: escHuecos().act + 1 });
function escHuecoBoton() { const b = E('b-esc-huecos'); if (b) b.remove(); }
// la tarjeta de la pestaña ESCENARIO: la casita con el número del que usas
function escHuecoCarta(tira) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta r-epica esc-huecos-carta';
  const k = arLienzo(64, 64); arPinta(k, (c, w) => escHuecoDibujo(c, w, escHuecos().act + 1)); b.appendChild(k);
  const s = document.createElement('small'); s.textContent = tr('MIS ESCENARIOS'); b.appendChild(s);
  const r = document.createElement('i'); r.className = 'esc-rar'; r.textContent = (escHuecos().act + 1) + '/' + HUECOS_ESC; b.appendChild(r);
  b.onclick = () => { play('select'); escHuecosAbre(); };
  tira.appendChild(b);
}

/* ---------- la ventana de «¿SEGURO?» ---------- */
// otros: [[texto, alTocar], …] botones de más (por ejemplo, empezar en otro hueco)
function escSeguro(titulo, texto, si, alSi, otros = []) {
  let v = E('esc-seguro');
  if (!v) {
    v = document.createElement('div'); v.id = 'esc-seguro'; v.className = 'obra-elige'; v.hidden = true;
    v.innerHTML = '<div class="caja obra-elige-caja esc-seguro-caja"><h3 class="ol"></h3><p class="nota-sala"></p><div class="esc-seguro-botones"></div></div>';
    E('p-escenario').appendChild(v);
    v.addEventListener('pointerdown', e => { if (e.target === v) v.hidden = true; });
  }
  v.querySelector('h3').textContent = titulo; v.querySelector('p').textContent = texto;
  const f = v.querySelector('.esc-seguro-botones'); f.innerHTML = '';
  const boton = (txt, clase, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'boton peq ' + clase; b.textContent = txt; b.onclick = () => { v.hidden = true; fn(); }; f.appendChild(b); };
  for (const [txt, fn] of otros) boton(txt, 'verde', () => { play('select'); fn(); });
  boton(si, 'rojo', () => alSi());
  boton(tr('CANCELAR'), 'gris', () => play('select'));
  play('deny'); v.hidden = false;
}
// NUEVO (empezar un lienzo en blanco o desde una plantilla) pisa la forma de tu lienzo: antes, «¿seguro?», y si tienes un hueco libre, la opción de empezarlo ahí
function obraEmpiezaSeguro(lz) {
  const tuyo = lzMioTexto(); if (!tuyo || tuyo === lzCodifica(lzNuevo())) { lzEmpieza(lz); return; }      // un lienzo sin tocar: nada que perder
  const libre = escHuecoLibre();
  E('obra-elige').hidden = true;
  escSeguro(tr('¿CAMBIAR TU LIENZO?'), tr('Las paredes, los suelos y las puertas de tu lienzo se cambiarán por los nuevos. Los muebles y la pintura se quedan.'), tr('CAMBIAR ESTE'), () => { play('select'); lzEmpieza(lz); },
    libre >= 0 ? [[tr('EN EL ESCENARIO {n}', { n: libre + 1 }), () => escHuecoUsa(libre, () => lzEmpieza(lz))]] : []);
}

;
// Fans of Rouflage · PEGATINAS EN TU ESCENARIO (25-10-2026, «sí con todo» de Daniel): las pegatinas del chat que tienes (pegMias, pegatinas-datos.js)
// se pegan en el suelo y en las paredes de Mi escenario, como calcomanías: no estorban al andar ni a los muebles. Pestaña PEGATINAS del editor: eliges
// una y tocas donde va; con QUITAR, tocas una para despegarla. Como mucho ESC_PEG.MAX. Se guardan en SAVE.escenario.g y viajan con el escenario
// (salaADatos: d.g = [[número, x, y, giro]]); se dibujan en el editor (escDibuja), en la sala con amigos y en la partida (pintaMundoEsc, mapa-escenario.js).
// Aquí, las pegatinas como datos y su dibujo; pegarlas a dedo es del editor (modos/editor/escenario-pegar.js).
'use strict';

const ESC_PEG = { MAX: 24, LADO: 62, sel: 0, quitar: false };

// dibuja las pegatinas de una sala en c (ya en unidades del mundo), las que caen en R
function pegPintaSala(c, sala, R) {
  for (const p of sala.peg || []) {
    if (R && (p.x < R.x0 - 40 || p.x > R.x1 + 40 || p.y < R.y0 - 40 || p.y > R.y1 + 40)) continue;
    const cv = pegLienzo(p.n, 96); if (!cv) continue;
    c.save(); c.translate(p.x, p.y); c.rotate(p.r || 0); c.drawImage(cv, -ESC_PEG.LADO / 2, -ESC_PEG.LADO / 2, ESC_PEG.LADO, ESC_PEG.LADO); c.restore();
  }
}
const pegDeDatos = g => (Array.isArray(g) ? g.slice(0, ESC_PEG.MAX).filter(q => Array.isArray(q) && PEG_CHAT[q[0]]).map(q => ({ n: q[0] | 0, x: +q[1] || 0, y: +q[2] || 0, r: Math.max(-0.5, Math.min(0.5, +q[3] || 0)) })) : []);
const pegADatos = peg => (peg || []).slice(0, ESC_PEG.MAX).map(p => [p.n, Math.round(p.x), Math.round(p.y), Math.round((p.r || 0) * 100) / 100]);

;
// Fans of Rouflage · PEGAR EN MI ESCENARIO: la pestaña PEGATINAS del editor. Eliges una pegatina abajo y tocas el suelo o una pared para
// pegarla; con QUITAR, tocas una para despegarla. Las pegatinas como datos (ESC_PEG, cómo se guardan y se dibujan) están en
// comun/escenarios/escenario-pegatinas.js.
'use strict';

function pegToca(p) {
  const sala = escenarioSala(); sala.peg = sala.peg || [];
  const cerca = sala.peg.map((q, i) => [i, Math.hypot(q.x - p.x, q.y - p.y)]).filter(q => q[1] < ESC_PEG.LADO * 0.6).sort((a, b) => a[1] - b[1])[0];
  if (ESC_PEG.quitar) {
    if (!cerca) { play('deny'); return; }
    sala.peg.splice(cerca[0], 1); play('pop'); pegCambio(); return;
  }
  if (escTipoEn(escMundo(sala.id), p.x, p.y) === VACIO) { play('deny'); escAviso(tr('Pégala en el suelo o en una pared')); return; }
  if (sala.peg.length >= ESC_PEG.MAX) { play('deny'); escAviso(tr('Ya no caben más pegatinas: quita alguna')); return; }
  if (!ESC_PEG.sel || !pegTengo(ESC_PEG.sel)) { play('deny'); escAviso(tr('Elige una pegatina abajo')); return; }
  sala.peg.push({ n: ESC_PEG.sel, x: p.x, y: p.y, r: Math.round((Math.random() - 0.5) * 30) / 100 });
  play('pop'); MIESC.chispas.push(...Array.from({ length: 8 }, (_, i) => ({ x: p.x, y: p.y, vx: Math.cos(i) * 90, vy: Math.sin(i) * 90 - 60, vida: 0.5, r: 3.5, col: ['#ffcb3d', '#7ee04a', '#4f95f5', '#ff4b5c'][i % 4] })));
  pegCambio();
}
function pegCambio() { const s = escenarioSala(); s.ver = (s.ver || 0) + 1; MIESC.sucio = true; escGuarda(); escBandeja(); pegRefresca(); }
function preparaPeg() {
  if (E('esc-pegar')) return;
  const d = document.createElement('div'); d.id = 'esc-pegar'; d.hidden = true;
  d.innerHTML = '<div class="esc-cab"><span id="peg-cuenta"></span><span id="peg-pista"></span></div><div class="esc-tira" id="peg-tira"></div>';
  E('esc-pintar').after(d);
}
function pegRefresca() {
  preparaPeg();
  const sala = escenarioSala(), tira = E('peg-tira'), viejo = tira.scrollLeft; tira.innerHTML = '';
  E('peg-cuenta').textContent = tr('{n} de {t} pegadas', { n: (sala.peg || []).length, t: ESC_PEG.MAX });
  E('peg-pista').textContent = ESC_PEG.quitar ? tr('Toca una pegatina para despegarla') : tr('Elige una y toca donde va');
  // QUITAR, la primera
  const q = document.createElement('button'); q.type = 'button'; q.className = 'esc-carta peg-quitar' + (ESC_PEG.quitar ? ' activa' : '');
  q.innerHTML = '<i></i><small></small>'; ponIcono(q.firstChild, 'quitar'); q.lastChild.textContent = tr('QUITAR');
  q.onclick = () => { ESC_PEG.quitar = !ESC_PEG.quitar; play('select'); pegRefresca(); }; tira.appendChild(q);
  const mias = pegMias().flatMap(pq => pq.peg);
  if (!ESC_PEG.sel && mias[0]) ESC_PEG.sel = mias[0].n;
  for (const p of mias) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta r-comun' + (!ESC_PEG.quitar && ESC_PEG.sel === p.n ? ' activa' : '');
    const im = document.createElement('img'); im.src = pegImagen(p.n, 120); im.alt = ''; im.width = im.height = 60; b.appendChild(im);
    b.onclick = () => { ESC_PEG.sel = p.n; ESC_PEG.quitar = false; play('tick'); pegRefresca(); };
    tira.appendChild(b);
  }
  const mas = document.createElement('button'); mas.type = 'button'; mas.className = 'esc-carta mas';
  mas.innerHTML = '<i></i><small></small>'; ponIcono(mas.firstChild, 'bolsa'); mas.lastChild.textContent = tr('CONSEGUIR MÁS');
  mas.onclick = () => { play('select'); escGuarda(); MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); E('esc-burbuja').hidden = true; abreArmario('pegatinas', 'escenario'); };
  tira.appendChild(mas); tira.scrollLeft = viejo;
}

;
// Fans of Rouflage · MI ESCENARIO COMO MAPA DEL JUEGO: convierte un escenario decorado (los datos de «Mi escenario»: { v, e, m, p }, escenario-pinta.js)
// en un mapa que entiende el juego (el mismo formato que defineMapa, mapa-datos.js), para que se pueda andar, congelarse y pintarse en él con las
// reglas de siempre. Lo usan la SALA DE ESPERA CON AMIGOS (sala-viva.js) y la partida con amigos en el mapa ESTE ESCENARIO (pvp-mapas.js, pvp.js). El suelo, las paredes y la pintura se dibujan con el pintor de Mi escenario
// (escPintaTrozo, escenario-mundo.js): pintaMundo (mapa.js) llama a pintaMundoEsc cuando el mapa actual lleva `esc`. No sale en las listas de mapas.
'use strict';

const MAPA_ESC = { id: 'mi-escenario', clave: '' };
// deja el escenario como el mapa 'mi-escenario' (sin cargarlo) y devuelve su id. Si los datos son los mismos que la última vez, no rehace nada
function mapaDeEscenario(datos) {
  const clave = JSON.stringify(datos || null);
  if (MAPA_ESC.clave === clave && MAPAS[MAPA_ESC.id]) return MAPA_ESC.id;
  const sala = salaDeDatos(datos) || salaDeDatos({ v: 2, e: 'oficina', m: [] });
  if (!sala.pint) sala.pint = pinturaNueva();
  const M = escMundo(sala.id), [sx, sy] = M.salida || [M.origen[0] + 200, M.origen[1] + 200];
  // por dónde salen los colados: un corro alrededor de la salida del escenario (luego, cada uno en la casilla libre más cercana)
  const corro = [[0, 0], [60, 0], [-60, 0], [0, 50], [60, 50], [-60, 50], [0, -50], [60, -50], [-60, -50], [120, 0]].map(([dx, dy]) => [sx + dx, sy + dy]);
  // los becarios esperan en la sala más lejana de la salida (de las que tienen sitio): ahí no ven a nadie pintarse
  const centro = z => [(z.x + z.w / 2) * CEL, (z.y + z.h / 2) * CEL], grandes = M.zonas.filter(z => z.w * z.h >= 24);
  const espera = M.esperaZona || (grandes.length ? grandes : M.zonas).reduce((a, z) => (!a || lejos(...centro(z), sx, sy) > lejos(...centro(a), sx, sy) ? z : a), null);      // en un lienzo, la que marcó el jugador (BECARIOS, escenario-obra.js)
  const [ex, ey] = M.becarios || (espera ? centro(espera) : [sx, sy]), becarios = [[ex - 40, ey + 20], [ex + 40, ey + 20], [ex, ey - 20]];
  const muebles = sala.muebles.map(m => { const S = MUEBLES_SALA[m.id]; return S && TIPOS_MUEBLE[S.t] ? { t: S.t, x: m.x, y: m.y, v: (m.v || 0) % Math.max(1, S.vars || 1), f: m.f ? 1 : 0 } : null; }).filter(Boolean);
  // las gracias de los muebles que las traen, como en sus mapas: el coche del jefe sopla y salta (EVENTOS.turbo, dibujo-roaster.js) y los coches
  // aparcados saltan como alarma (EVENTOS.faros, dibujo-parking.js). Antes el escenario no llevaba ninguna y el coche del gachapón se quedaba quieto
  const hay = t => muebles.some(m => m.t === t);
  MAPAS[MAPA_ESC.id] = {
    evento: hay('roaster') ? { tipo: 'turbo' } : null, siempre: hay('coche') || hay('cocheH') ? ['faros'] : [],
    id: MAPA_ESC.id, nombre: 'Mi escenario', lema: '', ancho: M.MW, alto: M.MH, muro: M.muro, canto: M.canto,
    salas: M.zonas.map(z => ({ id: z.id, nombre: z.nombre, x: z.x, y: z.y, w: z.w, h: z.h, suelo: z.suelo, pared: z.pared })),
    pasos: [], carteles: [], pegatinas: [], epitafios: [],
    muebles,
    puerta: { x: -2000, y: -2000, w: 40, h: 80 },      // sin puerta de Recursos Humanos: aquí nadie espera encerrado
    salidaCamaleones: corro, salidaCazadores: becarios, espera: espera ? espera.id : '', plaza: [sx, sy],
    barreras: typeof barrerasDe === 'function' ? barrerasDe(M, espera) : [],      // la sala de los becarios, cerrada hasta la caza (barreras.js)
    esc: { sala, M },
  };
  MAPA_ESC.clave = clave;
  return MAPA_ESC.id;
}
// el suelo, las paredes y la pintura del escenario (como en el editor), y la sombra de cada mueble encima
function pintaMundoEsc(c, R) {
  const { sala, M } = MAPA_ACT.esc, ks = Math.max(0.5, Math.abs(c.getTransform().a) || 1);
  c.save(); c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); c.clip();
  escPintaTrozo(c, M, R, sala.pint, ks);
  pegPintaSala(c, sala, R);      // las pegatinas (escenario-pegatinas.js)
  for (const m of MUEBLES) if (cruzan(m.dib, R)) sombraMueble(c, m);
  c.restore();
}
// la casilla libre más cercana a un punto (para no salir dentro de un mueble)
function sitioLibreCerca(x, y) {
  if (cabe(x, y)) return [x, y];
  for (let r = 20; r <= 400; r += 20) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a * TAU / 16) * r, py = y + Math.sin(a * TAU / 16) * r; if (cabe(px, py)) return [px, py]; }
  return [x, y];
}
