// Fans of Pop · POTENCIADORES («copiarnos de Candy Crush», Daniel, 30-10-2026): las AYUDAS que se usan en un nivel. Se ganan
// jugando (regalo diario, pase, ofertas) y se guardan en SAVE.ayudas; si no te quedan, el botón de la barra enseña un «+» y abre
// la ventanita de comprarla con perlas a precio fijo (PP_CFG.ayudas; js/comun/tienda/ayuda-compra.js, tarea 437). Nunca azar (ADR 004).
// · Niveles normales: MARTILLO (revienta del todo la burbuja que toques), BOMBA (un golpe a un cuadrado de 3x3) y +3 TOQUES.
//   Ni el martillo ni la bomba gastan toque. Tras fallar un nivel, al volver a entrar se ofrece +3 toques antes de empezar.
// · Duelos (js/comun/nim/nimnivel.js): DESHACER (vuelve al principio de tu turno anterior, antes de la respuesta del rival) y la PISTA DE
//   LOLA (marca la jugada que gana). Al perder un duelo se ofrece deshacer y recuperar el corazón.
// La barra de ayudas es HTML (#pp-ayudas), debajo del tablero; en los duelos, igual, con ¡LISTO! en medio (tarea 343).
'use strict';
const PP_AYUDA = { modo: null };   // 'martillo' | 'bomba' | 'mistico' mientras se elige la burbuja
const ppTengo = k => (SAVE.ayudas && SAVE.ayudas[k]) || 0;
// en la práctica guiada de una ayuda (js/comun/practicas/practicas-ayudas.js, tarea 1005) esa ayuda va prestada: ni se gasta ni se compra
const ppPrestada = k => { const d = PP_P && PP_P.T && PP_P.T.d; return !!d && !!d.practica && d.ayuda === k; };
function ppDaAyuda(k, n) { SAVE.ayudas = SAVE.ayudas || {}; SAVE.ayudas[k] = ppTengo(k) + n; ppGuarda(); }
// gastar una: la tuya si tienes; si no, se compra con perlas; sin perlas, abre la tienda (y vuelve a donde estabas)
function ppGastaAyuda(k, vuelta = null) {
  if (ppPrestada(k)) return true;
  if (ppTengo(k) > 0) { SAVE.ayudas[k]--; ppGuarda(); ppRetosAyuda(); return true; }   // ppRetosAyuda: el reto «sin usar ayudas» (js/comun/retos/retos-juego.js)
  const precio = PP_CFG.ayudas[k].perlas;
  if (ppPerlas(-precio, 'ayuda')) { ppRetosAyuda(); return true; }
  ppFaltanPerlas(precio, () => { ppCierra(); if (vuelta) vuelta(); ppBarraAyudas(); }, vuelta);   // «Te faltan N perlas» con el pack que llega (js/comun/tienda/tienda-venta.js, tarea #185); luego se vuelve a tocar la ayuda
  return false;
}
/* ---------- la barra ---------- */
// ¿este nivel tiene barra de ayudas? No en el tutorial del primer mundo, ni en una partida nueva antes del nivel 4 (tarea #140).
// No mira la cortinilla: así «Tu equipo» sabe desde el principio si va debajo de las ayudas (js/comun/partida/marcador.js, tarea #269)
const ppAyudasEnNivel = T => (T.d && T.d.practica ? !!T.d.ayuda : ppAyudasDelNivel(T));   // en una práctica guiada, solo si enseña una ayuda
const ppAyudasDelNivel = T => !(T.d && ((T.d.tutorial && T.d.mundo === 0) || T.d.guiado)) && ppPrimerosAyudas(T);   // tampoco en el jefe tutorial del duelo
// ¿hay fila bajo el tablero (y «Tu equipo» va debajo de ella)? Con ayudas o en un duelo, donde ¡LISTO! va en esa fila (tarea 343)
const ppFilaBajoTablero = T => !!T && (!!T.nim || ppAyudasEnNivel(T));
function ppBarraAyudas() {
  const b = $pp('#pp-ayudas'), T = PP_P && PP_P.T, eq = $pp('#pp-ayudas-equipo');
  if (!b) return;
  if (eq) eq.hidden = true;
  // con la cortinilla del duelo puesta no salen: taparían su tarjeta «Así se gana» (tarea #129); vuelven al pulsar ¡A JUGAR!
  const ver = PP_PANT.actual === 'sala' && T && !T.hecho && ppAyudasEnNivel(T) && !ppCortActiva();
  b.hidden = !ver; if (!ver) return;
  const duelo = !!T.nim, lista = T.d.practica ? [T.d.ayuda] : duelo ? ['deshacer', 'pista'] : ['martillo', 'bomba', 'toques3'];
  const ico = 62;   // en los duelos, del mismo tamaño que en los niveles (tarea 343)
  b.classList.toggle('pp-duelo', duelo);
  for (const k of ['deshacer', 'pista']) b.classList.toggle('pp-sola-' + k, !!T.d.practica && T.d.ayuda === k);   // en su práctica, sola y en su sitio de siempre: ¡LISTO! va en medio
  ppTutorial(duelo ? 'ayudasDuelo' : 'ayudas');
  b.innerHTML = '';
  for (const k of lista) {
    const n = ppPrestada(k) ? 1 : ppTengo(k), bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'pp-ayuda' + (PP_AYUDA.modo === k ? ' pp-activa' : '') + (PP_PRACTICA.senala(T, k) ? ' pp-senala' : '');
    const gratis = duelo && ppAyudaGratis(k, T.nim);   // la lupa de Lola o los compañeros de duelo
    const nombre = `<i>${tr(PP_CFG.ayudas[k].nombre)}</i>`;   // con su nombre debajo (tarea #269; en los duelos también, tarea 343)
    // en la partida, nunca un precio: su número, GRATIS o, a 0, un «+» que abre la ventanita de compra (tarea 437, js/comun/tienda/ayuda-boton.js)
    const m = PP_AYUDA_BOTON.marca({ gratis, tengo: n });
    const marca = m.marca === 'gratis' ? `<b>${tr('GRATIS')}</b>` : m.marca === 'numero' ? `<b>${m.n}</b>` : '<b class="pp-ayuda-mas">+</b>';
    bt.innerHTML = `${ppIcono('i-' + k, ico, '#ffd1ec')}${k === 'toques3' ? '<em>+3</em>' : ''}${marca}${nombre}`;
    bt.setAttribute('aria-label', tr(PP_CFG.ayudas[k].nombre));
    bt.onclick = () => { play('select'); ppPulsaAyuda(k); };
    b.appendChild(bt);
  }
  if (duelo) ppBarraEquipoDuelo(eq || b, T);   // los compañeros de Duelos con botón, en su fila (tarea 723)
  else if (eq && typeof PP_MIS_JUEGO !== 'undefined') ppBarraEquipoMisticos(eq, T);   // los místicos y el mítico, encima de su hueco de «Tu equipo» (tarea 835)
  ppHabBotones(b, T);   // los compañeros de Pesadilla con botón (js/comun/mundos/habilidades-pesadilla.js)
}
// en un duelo, los botones de los compañeros de Duelos (regiones 2 y 3) van en su propia fila abajo (#pp-ayudas-equipo): junto a ¡LISTO! solo caben
// Deshacer y la Pista, y con ellos al lado se salían de la pantalla (tarea 723)
function ppBarraEquipoDuelo(fila, T) {
  if (fila.id === 'pp-ayudas-equipo') fila.innerHTML = '';
  PP_HAB_D2.botones(fila, T);   // js/comun/nim/habilidades-duelo.js
  PP_HAB_D3.botones(fila, T);   // y los de la región 3 (js/comun/nim/habilidades-duelo-r3.js)
  if (fila.id === 'pp-ayudas-equipo') ppColocaEnEquipo(fila, T);
}
// los místicos y el mítico del equipo (js/comun/misticos/misticos-juego.js), con su barra de carga, encima de su hueco, como en el boceto aprobado
// por Pepins (tarea 835): en la barra de ayudas no cabían con su nombre
function ppBarraEquipoMisticos(fila, T) {
  fila.innerHTML = '';
  if (ppHayPanelEquipo(PP_P, false)) PP_MIS_JUEGO.botones(fila, T);   // sin el panel «Tu equipo» (antes de abrirse el equipo) no salen
  ppColocaEnEquipo(fila, T);
}
// cada botón de la fila, encima de su hueco de «Tu equipo» (ppHuecoEquipo, js/comun/partida/marcador.js); la fila se esconde si no hay ninguno
function ppColocaEnEquipo(fila, T) {
  fila.hidden = !fila.children.length;
  const eq = ppEquipoNivel(T.d);
  for (const bt of fila.children) {
    const [x, y] = ppHuecoEquipo(Math.max(0, eq.indexOf(bt.dataset.id)), T.n);
    bt.style.left = (x - 42) + 'px'; bt.style.top = (y - 48) + 'px';
  }
}
function ppPulsaAyuda(k) {
  const T = PP_P && PP_P.T; if (!T || T.hecho || ppCortActiva()) return;   // con la cortinilla del jefe puesta, las ayudas esperan
  if (PP_PRACTICA.bloqueaBoton(T, k)) return;   // en su práctica guiada, solo cuando la manita lo señala
  // en un nivel, a 0 se compra en la ventanita, nunca de un toque (tarea 437); parado sin toques no, que ya sale «¡Sin toques!».
  // En los duelos la ventanita sale donde antes se cobraba (ppPagaDeshacer y ppPagaPista), tras sus comprobaciones de siempre
  if (!T.nim && PP_AYUDA_BOTON.alPulsar({ gratis: ppPrestada(k), tengo: ppTengo(k) }) === 'comprar') { if (!T.parado) ppVentanaComprarAyuda(k); return; }
  if (k === 'martillo' || k === 'bomba') {
    if (T.parado) return;
    PP_AYUDA.modo = PP_AYUDA.modo === k ? null : k; T.habModo = null;   // se elige la burbuja con el siguiente toque (otra pulsación, cancela)
    if (PP_AYUDA.modo) ppFlota(k === 'martillo' ? tr('Toca la burbuja en la que quieras hacer pop') : tr('Toca dónde quieres la bomba'), null, 'medio', '#ff8a2a');
    PP_PRACTICA.pulsado(T); ppBarraAyudas(); return;
  }
  if (k === 'toques3') { ppConfirmaAyuda(k, ppIcono('i-toques3', 70, '#3a8ee6'), () => { if (ppGastaAyuda(k)) { T.limite += 3; T.parado = false; PP_PRACTICA.pulsado(T); ppFlota(tr('+{n} toques', { n: 3 }), null, 'medio', '#3a8ee6'); play('ppPremio'); } ppBarraAyudas(); }, ppCierra); return; }   // tarea 438
  if (k === 'deshacer') { ppNimDeshacer(false); return; }
  if (k === 'pista') ppNimPista();
}
// las casillas que alcanza la bomba puesta en i: el cuadrado de 3x3 a su alrededor que tenga burbuja
function ppAlcanceBomba(T, i) {
  const n = T.n, x0 = i % n, y0 = Math.floor(i / n), v = [];
  for (let y = Math.max(0, y0 - 1); y <= Math.min(n - 1, y0 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(n - 1, x0 + 1); x++) if (T.mask[y * n + x]) v.push(y * n + x);
  return v;
}
// el toque que sigue a pulsar martillo o bomba
function ppAplicaAyuda(i) {
  const T = PP_P.T, k = PP_AYUDA.modo;
  if (i < 0 || !T.mask[i]) return;
  if (k === 'mistico') { PP_MIS_JUEGO.aplica(i); return; }   // el toque de un místico elegido (js/comun/misticos/misticos-juego.js)
  if (k === 'martillo' && (!T.up[i] || (T.mec && ppMecAvisa(T, i)))) return;
  if (!ppGastaAyuda(k)) { PP_AYUDA.modo = null; ppBarraAyudas(); return; }
  PP_AYUDA.modo = null;
  // en PESADILLA hundir una sola burbuja podría dejar el tablero sin solución: el martillo es un toque gratis donde lo pongas y la
  // bomba hace gratis dos toques de la solución (como el salto de un amigo)
  if (T.lo) {
    const objetivos = k === 'martillo' ? [i] : [...T.sol].slice(0, 2);
    if (k === 'bomba') ppFxImpacto(T, i, true);
    play(k === 'bomba' ? 'ppSalto' : 'ppPremio'); ppMarcaDentro(true);
    for (const j of objetivos) { const r = ppToca(T, j, true); if (!r) break; ppFxToque(T, j, r); ppTrasToque(T, j, r); if (T.hecho) break; }
    ppBarraAyudas(); return;
  }
  let golpeadas = k === 'martillo' ? [i] : ppAlcanceBomba(T, i);
  if (T.mec) golpeadas = PP_MEC.alcanza(T.mec, T.up, golpeadas);   // las cerradas de la región 6 no reciben golpes
  const { pops, grietas } = ppGiganteGolpe(T.n, T.mask, T.esp, T.up, golpeadas, k === 'martillo');   // (mundos/regiones/gigante.js)
  if (k === 'bomba') ppFxImpacto(T, i, true);
  T.pops += pops.length; ppMarcaDentro(!T.d.practica);
  T.hecho = ppResuelto(T);
  if (T.mec) ppMecResuelve(T); else T.sol = new Set(T.hecho ? [] : T.lo ? (ppResuelveLO(T.n, T.mask, T.up, T.reg) || []) : ppOptimo(T.n, T.mask, Array.from(T.up), 80000, T.esp));
  const r = { pops, grietas, subes: [], hecho: T.hecho, golpes: pops.length + grietas.length };
  ppFxToque(T, i, r); play(k === 'bomba' ? 'ppSalto' : 'ppPremio');
  PP_PRACTICA.pulsado(T);
  ppTrasToque(T, i, r);
  ppBarraAyudas();
}
/* ---------- en los duelos ---------- */
// la foto del tablero al empezar cada turno tuyo (ppNimEmpieza y al volverte el turno la guarda nimnivel.js)
function ppNimFoto(T) { const N = T.nim; N.fotos = N.fotos || []; N.fotos.push({ up: Array.from(T.up), errores: N.errores, grupo: PP_HAB_D2.fotoGrupo(N), dm: PP_DM.foto(N) }); }
function ppNimDeshacer(trasPerder) {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N) return;
  if (!trasPerder && (N.turno !== 'yo' || N.fin)) return;
  // en tu turno: la foto de ahora es la del turno en curso; se vuelve a la anterior. Tras perder, al último turno tuyo desde el que aún
  // se podía ganar (js/comun/partida/deshacer-nim.js), y Lola marca gratis la jugada buena: pagar sirve de verdad (Pepins, 18-11-2026)
  const fotos = N.fotos || [], k = trasPerder ? ppNimVuelta(T) : fotos.length - 2, destino = fotos[k];
  if (!destino) { ppFlota(tr('Aún no hay nada que deshacer'), null, 'medio', '#ff6ec7'); return; }
  if (!ppPagaDeshacer(T, trasPerder)) return;
  fotos.length = k + 1;
  ppNimVuelveA(T, destino);
  if (trasPerder) { ppCierra(); PP_TRAMOS_PARTIDA.sigue(T); ppSumaVida(1); ppFxCura(1); ppMarcaDentro(true); }
  ppFlota(tr('¡Deshecho!'), null, 'medio', '#4fc964'); play('ppCura');
  if (trasPerder) ppNimMarcaGanadora(T);
  PP_PRACTICA.pulsado(T);
  ppNimBoton(); ppBarraAyudas();
}
// el duelo, como en la foto `destino`: tu turno, sin nada a medias
function ppNimVuelveA(T, destino) {
  const N = T.nim;
  T.up = Uint8Array.from(destino.up); N.errores = destino.errores; N.fin = null; N.turno = 'yo'; N.fila = null; N.esta = []; N.pistaNim = null;
  N.inicio = null; N.arrastre = null; if (N.barra) N.barra = PP_DUELO_ESTRELLAS.quita(N.barra, destino.errores);   // el tiempo gastado no vuelve (js/comun/nim/duelo-cruz.js)
  PP_HAB_D2.vuelveA(N, destino);   // las filas partidas, como en la foto (js/comun/nim/habilidades-duelo.js)
  PP_HAB_D3.vuelveA(N);   // nada a medias de la región 3 (js/comun/nim/habilidades-duelo-r3.js)
  PP_DM.vuelveA(N, destino);   // con manía, lo que guarda su motor (js/comun/nim/duelo-manias-juego.js)
  T.hecho = false;
  PP_FX.celdas = {}; for (let i = 0; i < T.up.length; i++) if (T.mask[i]) PP_FX.celdas[i] = { t: 0, dir: T.up[i] ? 'sube' : 'pop', demora: 0 };   // cada burbuja sube o baja a su sitio
}
// pagar el deshacer: gratis una vez por duelo (dos a 5 estrellas) con Otra vez del equipo de Duelos (en tu turno, no tras perder: js/comun/nim/habilidades-duelo.js)
function ppPagaDeshacer(T, trasPerder) {
  if (ppPrestada('deshacer')) return true;
  if (!trasPerder && ppHabDDeshazGratis(T.nim)) { T.nim.deshacesGratis = (T.nim.deshacesGratis || 0) + 1; return true; }
  if (!trasPerder && !ppTengo('deshacer')) { ppVentanaComprarAyuda('deshacer'); return false; }   // en el duelo, a 0: la ventanita (tarea 437)
  return ppGastaAyuda('deshacer', trasPerder ? () => ppNimFin(T, false, true) : null);
}
// tras perder: la última foto desde la que se gana (o la última, si no hubiera ninguna)
function ppNimVuelta(T) {
  if (T.nim.motor) return ppDcVuelta(T);   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  const fotos = T.nim.fotos || [], k = PP_DESHACER.buena(fotos, T.mask, T.n, ppNimGana);
  return k >= 0 ? k : fotos.length - 1;
}
// Lola marca con aros la jugada que gana desde aquí y lo dice (sin cobrar); false si no hay ninguna
function ppNimMarcaGanadora(T) {
  if (T.nim.motor) return ppDcMarcaGanadora(T);   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  const j = ppNimGanadora(ppFilasDuelo(T));
  if (!j) return false;
  const [y, k] = j, sitios = ppNimSitios(T, y, k);
  T.nim.pistaNim = sitios; ppNimPistaLuce(T.nim); play('ppPista');
  ppFlota(k === 1 ? tr('Lola: «Haz pop en 1 de esta fila»') : tr('Lola: «Haz pop en {n} de esta fila»', { n: k }), null, 'medio', '#3a8ee6');
  return true;
}
// la jugada que gana desde aquí (fila y cuántas), o null si no hay ninguna (vas perdiendo)
function ppNimGanadora(filas) {
  for (let y = 0; y < filas.length; y++) for (let k = 1; k <= filas[y]; k++) {
    const g = filas.slice(); g[y] -= k;
    if (g.some(v => v) && !ppNimGana(g)) return [y, k];
  }
  return null;
}
// Lola en el equipo da UNA lupa gratis en cada duelo (Daniel, 31-10-2026: «los duelos se me hacen muy difíciles»)
// (en vez de Lola, la Lupa del equipo de Duelos: js/comun/nim/habilidades-duelo.js; dos a 5 estrellas).
// N.pistasGratis: las gratis que ya se han gastado en este duelo
const ppPistaGratis = N => PP_HAB.queda(Math.max(ppEnEquipo('lola') ? 1 : 0, ppHabDUsos('dPista')), N.pistasGratis);
const ppAyudaGratis = (k, N) => (k === 'pista' ? ppPistaGratis(N) : k === 'deshacer' && ppHabDDeshazGratis(N));
// N.pistaDe: quién luce con la pista que se acaba de pagar (ppHabDQuienPista); lo gasta ppNimPistaLuce
function ppPagaPista(N) { if (ppPrestada('pista')) return true; if (ppPistaGratis(N)) { N.pistasGratis = (N.pistasGratis || 0) + 1; N.pistaDe = ppHabDQuienPista(true); return true; } if (!ppTengo('pista')) { ppVentanaComprarAyuda('pista'); return false; } const ok = ppGastaAyuda('pista'); if (ok) N.pistaDe = ppHabDQuienPista(false); return ok; }   // a 0: la ventanita (tarea 437)
// el brillo de la pista de un duelo: quien dejó dicho ppPagaPista, o Lola (tras perder, sin cobrar)
function ppNimPistaLuce(N) {
  const id = N.pistaDe || 'lola'; N.pistaDe = null;
  ppFxHabilidad(id); PP_ATAQUE_FX.luce(id, 'pista');
}
function ppNimPista() {
  const T = PP_P && PP_P.T, N = T && T.nim; if (!N || N.turno !== 'yo' || N.fin) return;
  if (N.motor) { ppDcPista(T); return; }   // los duelos nuevos (js/comun/nim/duelo-cruz.js)
  if (N.esta.length) { ppNimPistaFila(T, N); return; }   // a mitad de turno
  const j = ppNimGanadora(ppFilasDuelo(T));
  if (!j) { ppFlota(tr('Lola: «Ahora no hay jugada segura… ¡a ver si se equivoca!»'), null, 'medio', '#ff8a2a'); return; }
  if (!ppPagaPista(N)) return;
  ppNimMarcaGanadora(T); PP_PRACTICA.pulsado(T);
  ppBarraAyudas();
}
// la Pista a mitad de turno (ya has reventado en una fila): cuántas MÁS de esa fila, o pulsar ¡LISTO! ya, o que con esa fila ya no se gana
function ppNimPistaFila(T, N) {
  const f = ppFilasDuelo(T), y = N.fila;
  if (f.some(v => v) && !ppNimGana(f)) { if (!ppPagaPista(N)) return; N.pistaNim = []; ppNimPistaLuce(N); play('ppPista'); ppFlota(tr('Lola: «¡Así está perfecto! Pulsa ¡LISTO!»'), null, 'medio', '#3a8ee6'); ppBarraAyudas(); return; }
  const k = ppNimCuantasMas(f, y);
  if (!k) { ppFlota(tr('Lola: «Con esta fila ya no se puede ganar. Prueba Deshacer.»'), null, 'medio', '#ff8a2a'); return; }
  if (!ppPagaPista(N)) return;
  const sitios = ppNimSitios(T, y, k);
  N.pistaNim = sitios; ppNimPistaLuce(N); play('ppPista');
  ppFlota(k === 1 ? tr('Lola: «Haz pop en 1 más de esta fila»') : tr('Lola: «Haz pop en {n} más de esta fila»', { n: k }), null, 'medio', '#3a8ee6');
  ppBarraAyudas();
}
// cuántas más de la fila y hay que reventar para dejar al rival perdiendo (0: ninguna vale)
function ppNimCuantasMas(f, y) {
  for (let c = 1; c <= f[y]; c++) { const g = f.slice(); g[y] -= c; if (g.some(v => v) && !ppNimGana(g)) return c; }
  return 0;
}
/* ---------- antes de empezar (tras fallar ese nivel) ---------- */
function ppAntesDeEmpezar(T) {
  const fallos = (SAVE.fallos || {})[ppClaveNivel(T.d)] || 0;
  if (!fallos || T.nim || T.d.tutorial) return;
  const t = ppAbre(`<h2>${tr('¿Una ayudita?')}</h2><p class="pp-sub">${tr('Este nivel se te resiste. Empieza con 3 toques más.')}</p>`);
  const n = ppTengo('toques3');
  const da = () => { if (ppGastaAyuda('toques3', () => ppAntesDeEmpezar(T))) { ppCierra(); T.limite += 3; ppFlota(tr('+{n} toques', { n: 3 }), null, 'medio', '#3a8ee6'); play('ppPremio'); ppBarraAyudas(); } };
  const b = ppBoton('', 'pp-btn', () => ppConfirmaAyuda('toques3', ppEsc(tr('+3 TOQUES')), da, () => ppAntesDeEmpezar(T)));   // tarea 438
  b.innerHTML = `${tr('+3 TOQUES')} · ${n ? tr('tienes {n}', { n }) : ppPerlasPrecioHtml(PP_CFG.ayudas.toques3.perlas, 26)}`;
  t.appendChild(b);
  t.appendChild(ppBoton(tr('Jugar sin ayuda'), 'pp-btn2 pp-azul', ppCierra));
}
const ppClaveNivel = d => ppPrefijo(d.dif) + d.g;
// cuenta los fallos de un nivel (para la ayuda de antes de empezar y la oferta de atasco); ganar los borra
function ppApuntaFallo(d) { SAVE.fallos = SAVE.fallos || {}; const k = ppClaveNivel(d); SAVE.fallos[k] = (SAVE.fallos[k] || 0) + 1; ppGuarda(); ppMiraAtasco(SAVE.fallos[k]); }
function ppBorraFallos(d) { if (SAVE.fallos && SAVE.fallos[ppClaveNivel(d)]) { delete SAVE.fallos[ppClaveNivel(d)]; ppGuarda(); } }
