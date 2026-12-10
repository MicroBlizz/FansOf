// Fans Of · paquete games/rouflage/paquetes/juego-10.js (construir, ADR 276): 16 archivos; la tabla de líneas va en games/rouflage/paquetes/juego-10.js.lineas.json
// Fans of Rouflage · LA TIENDA: paquetes de Acciones (con su precio en euros), ofertas (el Pack de inicio y el pase premium), Acciones a cambio
// de Gotas (que se ganan jugando) y el Caos primordial (el de toda la serie, ENERGIA). Como en el resto de la serie, de momento es DE PRUEBA: no se cobra
// nada y lo que compras se te da (PLAN-TIENDA.md dice qué falta para cobrar de verdad). Va con el armario: solo en la alfa y en desarrollo.
// Se abre desde el botón TIENDA del título, o sola cuando te faltan Acciones en una compra o en el pase (y VOLVER te devuelve allí).
// Tres pestañas (ADR 052): DESTACADO (gachapón, conjunto de la semana, ofertas), OBJETOS (todo lo de pago del armario: tienda-objetos.js) y ACCIONES.
'use strict';

const TIENDA = {
  desde: 'titulo',
  pestana: 'dest',      // 'dest' | 'obj' | 'acc'
  cat: null,            // la categoría que se ve en OBJETOS
  pendiente: null,      // { cat, it }: la pieza que querías comprar cuando te faltaron Acciones; al tenerlas se vuelve a abrir su compra
  acciones: [      // { n: Acciones, eur: precio, extra: % de regalo sobre el pack pequeño }
    { n: 100, eur: 0.99 }, { n: 550, eur: 4.99, extra: 10 }, { n: 1200, eur: 9.99, extra: 20 }, { n: 2600, eur: 19.99, extra: 30 }, { n: 7000, eur: 49.99, extra: 40 },
  ],
  canje: [{ gotas: 1000, n: 50 }, { gotas: 2400, n: 125 }, { gotas: 6000, n: 330 }],      // Acciones a cambio de Gotas: 20 Gotas = 1 Acción desde el 23-10-2026 (antes 5: pagar no daba ninguna ventaja), un pelín mejor en los paquetes grandes
  inicio: { eur: 2.99, acciones: 300, cosas: [['cabeza', 'gorra'], ['marcos', 'pixel']] },        // el Pack de inicio: una sola vez
};
const eurTexto = v => (IDIOMA_RF === 'en' ? '€' + v.toFixed(2) : v.toFixed(2).replace('.', ',') + ' €');

// el icono de las Acciones: un título de acciones con su flecha verde que sube y el sello dorado
function pintaAcciones(c, w) {
  c.save(); c.scale(w / 40, w / 40); c.lineJoin = 'round';
  c.beginPath(); rrPathRF(c, 6, 8, 28, 24, 3); c.fillStyle = '#f4ecd2'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = '#c9b98a'; c.lineWidth = 1.2; c.strokeRect(9, 11, 22, 18);
  c.beginPath(); c.moveTo(11, 26); c.lineTo(17, 20); c.lineTo(21, 23); c.lineTo(29, 14); c.strokeStyle = '#3f8a35'; c.lineWidth = 2.6; c.stroke();
  c.beginPath(); c.moveTo(29, 14); c.lineTo(24.5, 14.5); c.lineTo(28.5, 18.5); c.closePath(); c.fillStyle = '#3f8a35'; c.fill();
  c.beginPath(); c.arc(30, 30, 5, 0, TAU); c.fillStyle = '#ffcb3d'; c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(30, 30, 2.2, 0, TAU); c.fillStyle = '#e0a11f'; c.fill();
  c.restore();
}

// abre la tienda; op: { pestana, cat, pendiente } (sin pestaña: DESTACADO, o ACCIONES si vienes del pase o con una compra a medias)
function abreTienda(desde, op = {}) {
  ecoEstado(); TIENDA.desde = desde || 'titulo';
  TIENDA.pendiente = op.pendiente || null;
  if (op.cat) TIENDA.cat = op.cat;
  TIENDA.pestana = op.pestana || (TIENDA.pendiente || desde === 'pase' ? 'acc' : 'dest');
  tiendaPinta(); pantalla('p-tienda'); play('select');
  E('tienda-lista').scrollTop = 0;
}
const TIENDA_VUELTA = { armario: () => abreArmario(ARMARIO.cat, ARMARIO.desde), pase: () => abrePase(), gacha: () => abreGacha(), escenario: () => fire('rf-abre-escenario') };
function cierraTienda() {
  play('select'); TIENDA.pendiente = null;
  (TIENDA_VUELTA[TIENDA.desde] || irTitulo)();
}
// después de conseguir Acciones (cambio de Gotas o compra): si venías de una pieza y ya te llega, se vuelve a abrir su compra
function tiendaSigueCompra() {
  const p = TIENDA.pendiente; if (!p) return;
  const pr = arPrecio(p.it); if (!pr || SAVE.acciones < pr.acciones) return;
  TIENDA.pendiente = null; tiendaPinta(); arPideCompra(p.cat, p.it);
}
function tiendaCompra(texto, da) { MONEDAS.recomiendaCuenta(() => tiendaCompraHecha(texto, da)); }
// lo que cuesta euros: en la app de Android, Google Play (core/js/sistema/pagos.js: el servidor entrega, servidor/91, y el estado vuelve por el gancho 'compra'
// de servidor-economia.js); en la web con el grifo pago-web, Paddle (pagos-web.js, el mismo servidor); si no, como hasta ahora, la compra de prueba del servidor o de la partida local. `producto` = el id en Play Console y en `productos`
const pagoWeb = () => typeof PAGOS_WEB !== 'undefined' && PAGOS_WEB.disponible();   // en la web, Paddle (core/js/sistema/pagos-web.js), tras el grifo pago-web
// con una cuenta de probador (rol alfa, ADR 146) la compra también la lleva core: en la alfa y en localhost no cobra y la entrega el servidor
const pagoProbador = () => typeof PROBADOR !== 'undefined' && typeof PROBADOR.puede === 'function' && PROBADOR.puede();
function tiendaEuros(tipo, idx, texto, precio, producto, daLocal) {
  const via = RF.Probador.viaEuros({ pago: (typeof PAGOS !== 'undefined' && PAGOS.disponible()) || pagoWeb(), probador: pagoProbador(), servidor: RFS.activo() });
  // tras la ventana de core: si ya lo entregó el servidor, se celebra; si core cayó en la compra de prueba (ya confirmada en su ventana), se entrega por el camino de prueba de siempre
  const TRAS = { hecha: () => { play('crown'); avisa(tr('¡Comprado! {c}', { c: texto }), 'bueno'); }, servidor: () => tiendaServidorHecha(tipo, idx, texto), local: () => tiendaCompraHecha(texto, daLocal), nada: () => {} };
  if (via === 'pago') return MONEDAS.compraReal(texto, `<p><b>${texto}</b> · ${precio}</p>`, r => TRAS[RF.Probador.trasCompra(r, { servidor: RFS.activo() })](), producto);
  return via === 'servidor' ? tiendaServidor(tipo, idx, texto) : tiendaCompra(texto, daLocal);
}
function tiendaCompraHecha(texto, da) { REPORTE.suceso('compra', { donde: 'tienda' }); da(); guardaPartida(); play('crown'); avisa(tr('¡Comprado! {c}', { c: texto }), 'bueno'); tiendaPinta(); tiendaSigueCompra(); }

// un montón de títulos de Acciones (1 a 5): cuanto más grande el paquete, más alto el montón; el de arriba, el icono de siempre
function pintaMontonAcciones(c, w, n) {
  n = Math.max(1, Math.min(5, n));
  if (n === 1) { pintaAcciones(c, w); return; }
  const k = w / 40, s = 0.62 + 0.06 * (5 - n);      // los de abajo, un poco más pequeños si hay muchos
  c.save(); c.scale(k, k); c.lineJoin = 'round';
  for (let i = 0; i < n - 1; i++) {      // los de debajo: papeles apilados y un poco torcidos
    c.save(); c.translate(20, 31 - i * 3.2); c.rotate((i % 2 ? 1 : -1) * (0.08 + i * 0.03));
    c.beginPath(); rrPathRF(c, -15, -6, 30, 12, 2.5); c.fillStyle = i % 2 ? '#e8dcb6' : '#f4ecd2'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = OL; c.stroke();
    c.restore();
  }
  c.restore();
  c.save(); c.translate(w * (1 - s) / 2, w * (1 - s) / 2 - w * 0.05 * (n - 1) * 0.6); pintaAcciones(c, w * s); c.restore();
}

// el icono del euro: una moneda dorada con su signo
function pintaEuro(c, w) {
  c.save(); c.scale(w / 40, w / 40);
  c.beginPath(); c.arc(20, 20, 15, 0, TAU); c.fillStyle = '#ffcb3d'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(20, 20, 10.5, 0, TAU); c.lineWidth = 1.6; c.strokeStyle = '#e0a11f'; c.stroke();
  c.font = '900 17px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = OL; c.strokeText('€', 20, 21.5); c.fillStyle = '#fff6ea'; c.fillText('€', 20, 21.5);
  c.restore();
}
const ICONO_MONEDA = { euro: pintaEuro, gotas: pintaGotas, acciones: pintaAcciones };
const iconoPeq = (dibuja, px) => { const k = arLienzo(px, px); arPinta(k, dibuja); return k; };

function tiendaPinta() {
  ecoEstado();
  pintaCartera('tienda-cartera');
  // una tarjeta: lo que recibes (dibujo y nombre), de dónde viene (icono + flecha si es un cambio) y el botón con el icono de lo que pagas.
  // `pago` = { moneda: 'euro' | 'gotas' | 'acciones', txt, tengo, hace }: con `tengo` por debajo de `hace`, el botón avisa de lo que falta
  const tarjeta = (dibuja, nombre, nota, pago, alTocar, clase = '', origen = null) => {
    const d = document.createElement('div'); d.className = 'tn-tarjeta ' + clase; void origen;
    const k = arLienzo(54, 54); arPinta(k, dibuja); d.appendChild(k);      // lo que recibes; con qué pagas lo dice el botón (su moneda)
    const t = document.createElement('div'); t.className = 'tn-texto'; t.innerHTML = `<b></b><small></small>`; t.querySelector('b').textContent = nombre; t.querySelector('small').textContent = nota; d.appendChild(t);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'boton peq tn-boton';
    const falta = pago.hace && pago.tengo < pago.hace ? pago.hace - pago.tengo : 0;
    if (pago.moneda) { b.appendChild(iconoPeq(ICONO_MONEDA[pago.moneda], 22)); }
    const sp = document.createElement('span'); b.appendChild(sp);
    const eur = pago.moneda === 'euro' && /€/.test(pago.txt);      // el € en letra normal: la letra gorda del juego no lo tiene y salía mordido
    if (eur) { const [a, z] = pago.txt.split('€'); if (a) sp.append(a.trim()); const i = document.createElement('i'); i.className = 'tn-eur'; i.textContent = '€'; sp.appendChild(i); if (z) sp.append(z.trim()); }
    else sp.textContent = pago.txt;
    if (falta) {
      b.classList.add('falta'); const nm = pago.moneda === 'gotas' ? tr('Gotas') : tr('Acciones');
      const aviso = document.createElement('small'); aviso.className = 'tn-falta'; aviso.textContent = tr('Te faltan {n} {m}', { n: falta, m: nm }); t.appendChild(aviso);
      b.onclick = () => { play('deny'); b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); aviso.classList.add('avisa'); avisa(tr('Te faltan {n} {m}: tienes {t} y hacen falta {h}', { n: falta, m: nm, t: pago.tengo, h: pago.hace }), 'malo'); };
    } else if (alTocar) b.onclick = alTocar; else b.disabled = true;
    d.appendChild(b);
    return d;
  };
  // ofertas
  const of = E('tienda-ofertas'); of.innerHTML = '';
  const ini = TIENDA.inicio, yaInicio = !!(SAVE.tienda && SAVE.tienda.inicio);
  const cosasIni = ini.cosas.map(([cat, id]) => ({ cat, it: arItem(cat, id) })).filter(x => x.it);
  of.appendChild(tarjeta((c, w) => { if (cosasIni[0]) cosasIni[0].it.x(c, w); }, tr('Pack de inicio'), cosasIni.map(x => tr(x.it.n)).join(' + ') + ' + ' + tr('{n} Acciones', { n: ini.acciones }) + ' · ' + tr('una sola vez'),
    yaInicio ? { txt: tr('YA ES TUYO') } : { moneda: 'euro', txt: eurTexto(ini.eur) }, yaInicio ? null : () => tiendaEuros('inicio', 0, tr('Pack de inicio'), eurTexto(ini.eur), 'rouflage_inicio', () => {
      SAVE.tienda = SAVE.tienda || {}; SAVE.tienda.inicio = true; SAVE.acciones += ini.acciones;
      for (const { cat, it } of cosasIni) { const k = cat + ':' + it.id; if (!armarioEstado().tengo.includes(k)) armarioEstado().tengo.push(k); }
    }), 'oferta'));
  const p = ecoEstado();
  of.appendChild(tarjeta((c, w) => pintaAcciones(c, w), tr('Pase premium'), tr('Todo lo premium de los 40 niveles del pase de temporada'),
    p.premium ? { txt: tr('YA ES TUYO') } : { moneda: 'acciones', txt: String(ECO.premium), tengo: SAVE.acciones, hace: ECO.premium }, p.premium ? null : () => { pasePremium(); tiendaPinta(); }, 'oferta'));
  // paquetes de Acciones, por euros
  const ac = E('tienda-acciones'); ac.innerHTML = '';
  for (const pk of TIENDA.acciones.filter(pk => !pagoWeb() || pk.eur >= PAGOS_WEB.minimo())) ac.appendChild(   // en la web, sin los packs que se comería la comisión fija
    tarjeta((c, w) => pintaMontonAcciones(c, w, TIENDA.acciones.indexOf(pk) + 1), tr('{n} Acciones', { n: pk.n.toLocaleString(LOCALE_RF) }),
    pk.extra ? tr('+{n} % de regalo', { n: pk.extra }) : '', { moneda: 'euro', txt: eurTexto(pk.eur) }, () => tiendaEuros('acciones', TIENDA.acciones.indexOf(pk), tr('{n} Acciones', { n: pk.n }), eurTexto(pk.eur), 'rouflage_acciones_' + pk.n, () => { SAVE.acciones += pk.n; }), pk.extra >= 30 ? 'destacado' : '', 'euro'));
  tiendaPintaCanje(tarjeta);
  // el caos primordial (el de toda la serie)
  E('tienda-caos').hidden = typeof ENERGIA === 'undefined';
  tiendaPintaPestanas();      // las pestañas, el destacado y los OBJETOS (tienda-objetos.js)
}
// Acciones a cambio de Gotas (las Gotas solo se ganan jugando). Con una compra a medias, «ESTE TE LLEGA» marca el paquete justo
function tiendaPintaCanje(tarjeta) {
  const go = E('tienda-gotas'); go.innerHTML = '';
  const p = TIENDA.pendiente, pr = p && arPrecio(p.it), llega = pr ? RF.Escaparate.paqueteQueLlega(TIENDA.canje, pr.acciones - SAVE.acciones) : -1;
  TIENDA.canje.forEach((pk, i) => {
    const t = tarjeta((c, w) => pintaMontonAcciones(c, w, i + 1), tr('{n} Acciones', { n: pk.n }), tr('Las Gotas se ganan jugando'), { moneda: 'gotas', txt: String(pk.gotas), tengo: SAVE.gotas, hace: pk.gotas }, RFS.activo() ? () => tiendaServidor('canje', i) : () => {
      SAVE.gotas -= pk.gotas; SAVE.acciones += pk.n; guardaPartida(); play('crown'); avisa(tr('+{n} Acciones', { n: pk.n }), 'bueno'); tiendaPinta(); tiendaSigueCompra();
    }, '', 'gotas');
    if (i === llega) { t.classList.add('llega'); const c = document.createElement('i'); c.className = 'tn-cinta'; c.textContent = tr('ESTE TE LLEGA'); t.appendChild(c); }
    go.appendChild(t);
  });
}
function preparaTienda() {
  E('b-tienda').onclick = () => abreTienda('titulo');
  E('b-tienda-volver').onclick = cierraTienda;
  preparaTiendaPestanas();
  E('b-tienda-caos').onclick = () => { play('select'); if (typeof ENERGIA !== 'undefined') ENERGIA.abrirTienda(); };
}

;
// Fans of Rouflage · LA TIENDA (pestañas y escaparate, ADR 052): las tres pestañas (DESTACADO, OBJETOS y ACCIONES), el conjunto del Rumble
// destacado de la semana y la pestaña OBJETOS, con todo lo de pago del armario por categorías. Tocar una pieza abre su compra
// (armario-compra.js), que la enseña puesta en la galleta: es el PROBAR. Qué se vende, en qué orden y el destacado lo dicen las reglas
// puras de RF.Escaparate (dominio/escaparate.js); aquí solo se pinta. El resto de la tienda (paquetes, ofertas, cambio) está en tienda.js.
'use strict';

const TN_PESTANAS = [['dest', 'b-tn-dest', 'tn-dest'], ['obj', 'b-tn-obj', 'tn-obj'], ['acc', 'b-tn-acc', 'tn-acc']];

// lo que ya tienes no se vuelve a comprar (salvo otra unidad de un mueble)
const tnTuyo = (catId, it) => arTiene(catId, it) && !muebleOtraMas(arCat(catId), it);

function tiendaPintaPestanas() {
  for (const [id, boton, hoja] of TN_PESTANAS) {
    const on = TIENDA.pestana === id;
    E(boton).classList.toggle('on', on); E(boton).setAttribute('aria-selected', String(on)); E(hoja).hidden = !on;
  }
  tiendaPintaDestacado();
  tiendaPintaPendiente();
  E('tienda-cats').hidden = TIENDA.pestana !== 'obj';      // las categorías van fuera de la lista: no se van al bajar
  if (TIENDA.pestana === 'obj') tiendaPintaObjetos();      // muchas piezas: solo se dibujan cuando se ven
}
function tiendaPestana(id) { if (TIENDA.pestana === id) return; play('tick'); TIENDA.pestana = id; tiendaPintaPestanas(); E('tienda-lista').scrollTop = 0; PINTURA.barre(E('tienda-lista'), 'verde'); }

// el conjunto del Rumble de la semana, en grande, arriba de DESTACADO (cambia cada jueves, igual para todos)
function tiendaPintaDestacado() {
  const caja = E('tienda-destacado'), cat = arCat('conjuntos');
  const lista = cat ? cat.items.filter(it => arPrecio(it)) : [];
  const it = RF.Escaparate.destacado(lista, RF.Escaparate.semanaDe(diaHoy()));
  caja.hidden = !it; caja.innerHTML = ''; if (!it) return;
  const k = arLienzo(110, 110); arPinta(k, (c, w) => it.x(c, w)); caja.appendChild(k);
  const t = document.createElement('div'); t.className = 'tn-dest-texto';
  t.innerHTML = '<b class="ol"></b><small></small>';
  t.querySelector('b').textContent = tr(it.n); t.querySelector('small').textContent = tr('Conjunto del Rumble: cabeza, espalda, cara y papel');
  t.appendChild(tnBotonPrecio(cat, it, 22)); caja.appendChild(t);
  const c = document.createElement('i'); c.className = 'tn-cinta'; c.textContent = tr('DESTACADO DE LA SEMANA'); caja.appendChild(c);
  caja.onclick = e => { if (!e.target.closest('button')) arPideCompra(cat, it); };
}

// con una compra a medias, arriba de ACCIONES: lo que falta y para qué
function tiendaPintaPendiente() {
  const p = TIENDA.pendiente, pr = p && arPrecio(p.it), caja = E('tienda-pendiente');
  caja.hidden = !pr || SAVE.acciones >= pr.acciones;
  if (!caja.hidden) caja.textContent = tr('Te faltan {n} Acciones para «{c}». Cámbialas por Gotas o consíguelas aquí, y volverás a la compra.', { n: pr.acciones - SAVE.acciones, c: tr(p.it.n) });
}

// la pestaña OBJETOS: las categorías arriba (como en el armario) y sus piezas en una rejilla
function tiendaPintaObjetos() {
  const cats = RF.Escaparate.enVenta(CATALOGO_AR, arPrecio, tnTuyo);
  if (!cats.some(c => c.id === TIENDA.cat)) TIENDA.cat = cats.length ? cats[0].id : null;
  const fila = E('tienda-cats'); fila.innerHTML = '';
  for (const c of cats) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tn-cat' + (c.id === TIENDA.cat ? ' on' : ''); b.textContent = tr(c.corto);
    b.onclick = () => { if (TIENDA.cat === c.id) return; play('tick'); TIENDA.cat = c.id; tiendaPintaObjetos(); };
    fila.appendChild(b);
  }
  const rej = E('tienda-rejilla'); rej.innerHTML = '';
  const cat = cats.find(c => c.id === TIENDA.cat); if (!cat) return;
  for (const x of cat.items) rej.appendChild(tnTarjetaPieza(arCat(cat.id), x));
}
function tnTarjetaPieza(cat, { it, tuyo }) {
  const d = document.createElement('div'); d.className = 'tn-pieza r-' + it.r + (tuyo ? ' tuya' : '');
  const k = arLienzo(58, 58); arPinta(k, (c, w) => it.x(c, w)); d.appendChild(k);
  if (!tuyo) { const p = document.createElement('i'); p.className = 'tn-probar'; p.textContent = tr('PROBAR'); d.appendChild(p); }
  const n = document.createElement('span'); n.textContent = tr(it.n); d.appendChild(n);
  d.appendChild(tnBotonPrecio(cat, it, 16));
  if (!tuyo) d.onclick = e => { if (!e.target.closest('button')) arPideCompra(cat, it); };
  return d;
}
// el botón con el precio (en Acciones; lo de Gotas, en Gotas): rojizo si no te llega; lo tuyo, en verde y apagado
function tnBotonPrecio(cat, it, icono) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'boton peq tn-precio';
  if (tnTuyo(cat.id, it)) { b.textContent = tr('ES TUYO'); b.disabled = true; return b; }
  const pr = arPrecio(it), mon = RF.Escaparate.monedas(it)[0], n = pr[mon];
  b.appendChild(iconoPeq(ICONO_MONEDA[mon], icono)); const s = document.createElement('span'); s.textContent = String(n); b.appendChild(s);
  b.classList.toggle('falta', (SAVE[mon] || 0) < n);
  b.onclick = () => arPideCompra(cat, it);
  return b;
}

function preparaTiendaPestanas() {
  for (const [id, boton] of TN_PESTANAS) E(boton).onclick = () => tiendaPestana(id);
  tnDeslizaLado(E('tienda-cats'));
}
// la fila de categorías se desliza de lado: con el dedo (touch-action pan-x, estilo-tienda.css), con la rueda del ratón y arrastrando con el ratón
function tnDeslizaLado(fila) {
  fila.addEventListener('wheel', e => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.preventDefault(); fila.scrollLeft += e.deltaY; }, { passive: false });
  const arr = { x: 0, izq: 0, movido: false, id: null };
  fila.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; Object.assign(arr, { x: e.clientX, izq: fila.scrollLeft, movido: false, id: e.pointerId }); });
  fila.addEventListener('pointermove', e => {
    if (arr.id !== e.pointerId) return;
    const dx = e.clientX - arr.x; if (Math.abs(dx) > 5) arr.movido = true;
    if (arr.movido) fila.scrollLeft = arr.izq - dx;
  });
  const suelta = () => { arr.id = null; };
  fila.addEventListener('pointerup', suelta); fila.addEventListener('pointerleave', suelta);
  fila.addEventListener('click', e => { if (arr.movido) { e.stopPropagation(); e.preventDefault(); arr.movido = false; } }, true);      // arrastrar no elige categoría
}

;
// Fans of Rouflage · EL GACHAPÓN DE ARMARIO (lógica): cápsulas que se pagan SOLO con Gotas (la moneda ganada jugando) y dan cosméticos. Las Acciones (la
// comprada) no entran aquí nunca: lo que tiene azar solo se paga con lo ganado (PLAN-MONEDAS.md, MONEDAS.azar). Sale todo lo del armario que no es gratis
// ni de otra fuente (de: 'tienda'; lo del Pack de inicio es de: 'inicio' y no sale): piezas, conjuntos y legendarias. Lo del pase (gratis y premium) NO sale mientras su pase siga abierto, para que sea
// exclusivo: cuando un pase se cierre, sus claves ('cat:id') se añaden a GACHA.liberados y entran. Lo de aquí también se compra suelto en el armario, con Gotas o Acciones (arPrecio, economia.js; las comunes y raras, con recargo).
// Una pieza repetida devuelve Gotas. Garantías: una rara o mejor cada GACHA.pityRara tiradas y una épica cada GACHA.pityEpica. Las cifras, aquí.
// Se guarda en SAVE.gacha = { total, sinRara, sinEpica }. La pantalla es gacha-pantalla.js. Va después de armario.js y economia.js.
// DOS MÁQUINAS (Daniel, 25-10-2026): ROPA (lo de siempre, sin lo de la casa) y CASA (la máquina de gancho: muebles, escenarios y colores, más barata,
// GACHA.casa por encima de lo demás). En la CASA, un mueble repetido no da Gotas: suma una unidad (muebles-unidades.js). Su pity va en SAVE.gachaCasa.
'use strict';

const GACHA = {
  precio: 150, precio10: 1350,                    // Gotas por 1 y por 10 cápsulas (unas 2 de las 150 Gotas máximas que se ganan al día)
  odds: { comun: 60, rara: 28, epica: 10, legend: 2 },         // % por rareza (si una rareza se queda sin piezas, su parte se reparte entre las demás)
  repetida: { comun: 20, rara: 100, epica: 400, legend: 750 },   // Gotas que devuelve una pieza repetida: 10 comunes = 1 cápsula (150 y se ajusta con la rara), épica = 2, legendaria = 5 (la rara, a medias: 100)
  pityRara: 10, pityEpica: 40, pityLegend: 90,      // y una legendaria asegurada cada 90 (desde el 23-10-2026; antes solo el 2 % puro)
  gratisHoras: 8,                                  // como en el Rumble (core/js/sistema/gachapon-gratis.js): una x1 gratis cada 8 horas, sin acumular, y una x10 cada domingo (hora de Madrid)
  liberados: [],                                   // piezas de pases ya cerrados ('cat:id'): desde entonces salen en el gachapón
  casa: { precio: 100, precio10: 900 },            // la máquina CASA: más barata; probabilidades, garantías y Gotas por repetido, como la de ropa
};
const GACHA_CASA_CATS = ['muebles', 'escenarios', 'colores'];      // lo que sale en la CASA y no en la de ropa
const gachaEsCasa = catId => GACHA_CASA_CATS.includes(catId);
const gachaCfg = (maq = 'ropa') => (maq === 'casa' ? Object.assign({}, GACHA, GACHA.casa) : GACHA);

// el estado de una máquina (la de ropa lleva además las tiradas gratis)
function gachaEstado(maq = 'ropa') {
  if (maq === 'casa') { if (!SAVE.gachaCasa) SAVE.gachaCasa = { total: 0, sinRara: 0, sinEpica: 0, sinLegend: 0 }; return SAVE.gachaCasa; }
  if (!SAVE.gacha) SAVE.gacha = { total: 0, sinRara: 0, sinEpica: 0, sinLegend: 0 };
  if (typeof SAVE.gacha.sinLegend !== 'number') SAVE.gacha.sinLegend = 0;
  if (typeof SAVE.gacha.gratisT !== 'number') SAVE.gacha.gratisT = 0;
  if (typeof SAVE.gotas !== 'number') SAVE.gotas = 0;
  return SAVE.gacha;
}
// las piezas que pueden salir, por rareza: { comun: [{ cat, it }], rara: […], epica: […] }
function gachaPool(maq = 'ropa') {
  const pool = {};
  for (const r in GACHA.odds) pool[r] = [];
  for (const c of CATALOGO_AR) {
    if (gachaEsCasa(c.id) !== (maq === 'casa')) continue;      // cada máquina, lo suyo
    for (const it of c.items) if ((it.de === 'tienda' || GACHA.liberados.includes(c.id + ':' + it.id)) && pool[it.r] && !it.sg) pool[it.r].push({ cat: c.id, it });      // sg: no sale (los tamaños del lienzo)
  }
  return pool;
}
// % real de cada rareza, ya repartido entre las que tienen piezas (sin contar las garantías)
function gachaOdds(pool, maq) {
  const od = gachaCfg(maq).odds, vivas = Object.keys(od).filter(r => pool[r] && pool[r].length), t = vivas.reduce((s, r) => s + od[r], 0), o = {};
  for (const r of vivas) o[r] = od[r] * 100 / t;
  return o;
}
function gachaRareza(g, pool, maq) {
  g.sinRara++; g.sinEpica++; g.sinLegend++;
  const o = gachaOdds(pool, maq), C = gachaCfg(maq);
  let r;
  if (o.legend && g.sinLegend >= C.pityLegend) r = 'legend';
  else if (o.epica && g.sinEpica >= C.pityEpica) r = 'epica';
  else if (g.sinRara >= C.pityRara && (o.rara || o.epica)) r = !o.rara || (o.epica && Math.random() < o.epica / (o.epica + o.rara)) ? 'epica' : 'rara';
  else { let x = Math.random() * 100; r = 'comun'; for (const k of ['legend', 'epica', 'rara', 'comun']) { if (!o[k]) continue; if (x < o[k]) { r = k; break; } x -= o[k]; } if (!o[r]) r = Object.keys(o)[0]; }
  if (r !== 'comun') g.sinRara = 0;
  if (r === 'epica') g.sinEpica = 0;
  if (r === 'legend') { g.sinLegend = 0; g.sinEpica = 0; }
  return r;
}
// las tiradas gratis, como en el Rumble: una x1 cada GACHA.gratisHoras (SAVE.gacha.gratisT = la hora de la última) y una x10 cada domingo, hora de Madrid
// (SAVE.gacha.gratisD = el día en que se cobró). Ninguna se acumula: la x10 caduca al acabar el domingo.
const gachaMadrid = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { fecha: p.year + '-' + p.month + '-' + p.day, dom: p.weekday === 'Sun', dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), pasado: ((+p.hour % 24) * 3600 + +p.minute * 60 + +p.second) * 1000 };
};
const gachaFalta1 = () => gachaEstado().gratisT + GACHA.gratisHoras * 3600000 - (Date.now() + RFS.desfase());   // ms para la x1 (≤ 0: lista)
function gachaX10() {   // { listo, falta }: lista hasta que acabe el domingo; si no, falta hasta el próximo
  const m = gachaMadrid(), listo = m.dom && gachaEstado().gratisD !== m.fecha;
  return { listo, falta: listo ? 86400000 - m.pasado : ((m.dom ? 7 : 7 - m.dow) * 86400000) - m.pasado };
}
const gachaCoste = (n, maq) => { const C = gachaCfg(maq); return n === 10 ? C.precio10 : n * C.precio; };
// tira n cápsulas (1 o 10). Devuelve [{ cat, it, nuevo, devuelve }] o null si faltan Gotas. Primero pregunta a MONEDAS.azar y luego cobra.
// gratis: 'x1' o 'x10' (la tirada gratis: no cobra nada y solo si ya toca; se apunta la hora o el domingo)
function gachaTira(n, gratis, maq = 'ropa') {
  REPORTE.suceso('gacha', { maq, n, gratis: !!gratis });
  if (maq === 'casa') gratis = null;      // la CASA no tiene tiradas gratis
  const g = gachaEstado(maq), gr = gachaEstado(), pool = gachaPool(maq), coste = gratis ? 0 : gachaCoste(n, maq), C = gachaCfg(maq);
  if (gratis === 'x1' ? gachaFalta1() > 0 : gratis === 'x10' ? !gachaX10().listo : SAVE.gotas < coste) return null;
  if (!gratis && typeof MONEDAS !== 'undefined' && !MONEDAS.azar('gachapón de armario', { ganada: coste })) return null;
  if (gratis === 'x1') gr.gratisT = Date.now(); else if (gratis === 'x10') gr.gratisD = gachaMadrid().fecha; else SAVE.gotas -= coste;
  const a = armarioEstado(), sale = [];
  for (let i = 0; i < n; i++) {
    const r = gachaRareza(g, pool, maq), lista = pool[r], x = lista[Math.floor(Math.random() * lista.length)];
    const nuevo = !arTiene(x.cat, x.it), unidad = !nuevo && maq === 'casa' && x.cat === 'muebles';      // un mueble repetido de la CASA: una unidad más
    const devuelve = nuevo || unidad ? 0 : C.repetida[r];
    let unidades;
    if (nuevo) a.tengo.push(x.cat + ':' + x.it.id); else if (unidad) unidades = muebleSumaUnidad(x.it.id); else SAVE.gotas += devuelve;
    g.total++; sale.push({ cat: x.cat, it: x.it, nuevo, devuelve, unidades });
  }
  guardaPartida();
  return sale;
}
// cuántas piezas del gachapón ya tienes: [tengo, hay]
function gachaCuenta(maq) {
  const pool = gachaPool(maq); let t = 0, n = 0;
  for (const r in pool) for (const x of pool[r]) { n++; if (arTiene(x.cat, x.it)) t++; }
  return [t, n];
}
// las tablas de probabilidades que se enseñan: { rareza: [[rareza, %]], piezas: { rareza: [[nombre, %]] } }
function gachaProbs(maq) {
  const pool = gachaPool(maq), o = gachaOdds(pool, maq), piezas = {};
  for (const r in o) piezas[r] = pool[r].map(x => [x.it.n, o[r] / pool[r].length]);
  return { rareza: Object.keys(o).map(r => [r, o[r]]), piezas };
}

;
// Fans Of · Gashapón animado: la revelación a pantalla completa (la cápsula sale de la máquina, vuela al centro, tiembla más
// cuanto mejor es y se abre con rayos) y el marco de las máquinas animadas. Cada máquina es un «estilo»: la clásica (gachapon-clasica.js) la usan todos los juegos;
// un juego puede añadir otro con GACHA_FX.estilo('nombre', {...}) y ponérselo a una máquina suya (MAQUINAS.x.estilo). Ver la clásica como ejemplo.
// gachapon.js la llama: GACHA_FX.maquina(cv, X, tab) dibuja la máquina; GACHA_FX.tirada(rarezas, X, mostrar) hace la animación
// y al abrirse la cápsula llama a mostrar() (la carta o la cuadrícula de siempre). Tocar la pantalla durante la animación la salta.
'use strict';
const GACHA_FX = (() => {
  const TAU = Math.PI * 2;
  // sonidos propios: la manivela, cada temblor (más agudo cuanto más cerca de abrirse), el suspense, la mejora sorpresa y la apertura
  Object.assign(SFX, {
    gcrank: () => { tone(540, 470, 0.05, 'square', 0.045); noise(0.04, 0.05, 2400, 'bandpass'); },
    gwobble: (k = 0) => { tone(260 + k * 120, 320 + k * 150, 0.16, 'triangle', 0.09); noise(0.07, 0.05, 1500, 'bandpass'); },
    gtension: () => { tone(180, 880, 0.55, 'sawtooth', 0.03); tone(90, 440, 0.55, 'sine', 0.06); },
    gupgrade: () => { tone(660, 1320, 0.22, 'square', 0.05); tone(990, 1980, 0.3, 'triangle', 0.08, 0.07); },
    gopen: (big = 0) => { noise(0.22 + big * 0.25, 0.16 + big * 0.1, 1700); tone(480, 1150 + big * 700, 0.22, 'triangle', 0.11); if (big) { tone(240, 120, 0.45, 'sine', 0.18); tone(1046, 1568, 0.4, 'triangle', 0.07, 0.12); } },
  });
  const BOLAS = ['#ff5fa8', '#ffe14d', '#7be04a', '#63cfe0', '#d08cff', '#ffb04f'], CONF = ['#ffcb3d', '#ff5fa8', '#7df3ff', '#7be04a', '#fff6ea'];
  const TIEMBLA = { basic: 1, common: 1, rare: 2, epic: 3, legendary: 3, mythic: 3 };
  const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3)), easeIn = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t);
  const easeIO = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const back = t => { t = Math.min(1, Math.max(0, t)) - 1; return t * t * (2.9 * t + 1.9) + 1; };
  const lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  const top = r => RAR_ORDER[r] <= 1;   // épica o mejor

  /* ---------- dibujo ---------- */
  function fs(c, path, fill, lw = 3) { c.beginPath(); path(c); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } }
  const cir = (x, y, r) => c => c.arc(x, y, r, 0, TAU), rec = (x, y, w, h, r) => c => rrPath(c, x, y, w, h, r);
  function texto(c, s, x, y, size, fill, lw) { c.font = `${size}px ${FONT_D}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; s = tr(s); if (lw !== 0) { c.lineWidth = lw || Math.max(3, size / 3.2); c.strokeStyle = OL; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }
  // una cápsula: arriba de color, abajo blanca. abre (0-1) separa las mitades; grietas (0-1) le van saliendo antes de abrirse
  function capsula(c, x, y, r, col, rot = 0, abre = 0, alfa = 1, grietas = 0) {
    c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(rot); const d = abre * r * 1.7, lw = Math.max(1.6, r / 6);
    c.save(); c.translate(0, d); c.rotate(abre * 0.9); fs(c, c2 => { c2.arc(0, 0, r, 0, Math.PI); c2.closePath(); }, '#fff6ea', lw); c.restore();
    c.save(); c.translate(0, -d); c.rotate(-abre * 0.9); fs(c, c2 => { c2.arc(0, 0, r, Math.PI, TAU); c2.closePath(); }, col, lw);
    c.beginPath(); c.ellipse(-r * 0.36, -r * 0.48, r * 0.24, r * 0.15, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.restore();
    if (grietas > 0 && !abre) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1.2, r / 14); c.beginPath();
      const g = [[-0.2, -0.1, 0.05, -0.45, -0.1, -0.7], [0.3, 0.05, 0.5, -0.3, 0.42, -0.6], [-0.55, 0.08, -0.7, -0.2], [0.1, 0.1, 0.25, 0.45, 0.05, 0.7]];
      g.slice(0, Math.ceil(grietas * g.length)).forEach(p => { c.moveTo(p[0] * r, p[1] * r); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * r, p[i + 1] * r); }); c.stroke(); }
    c.restore();
  }
  function brillo(c, x, y, r, col, a) { if (a <= 0 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = Math.min(1, a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; }
  function rayos(c, x, y, col, a, n, len, giro) {
    c.save(); c.translate(x, y); c.rotate(performance.now() / 1000 * giro); c.globalAlpha = a; c.fillStyle = col;
    for (let i = 0; i < n; i++) { const an = i * TAU / n; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an - 0.09) * len, Math.sin(an - 0.09) * len); c.lineTo(Math.cos(an + 0.09) * len, Math.sin(an + 0.09) * len); c.closePath(); c.fill(); }
    c.restore(); c.globalAlpha = 1;
  }
  function chispas(arr, x, y, n, cols, v, tipo = 'punto') { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(v * 0.35, v); arr.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (tipo === 'confeti' ? 110 : 0), vida: rnd(0.6, 1.2), max: 1.2, col: cols[i % cols.length], s: rnd(2.5, 5.5), tipo, rot: rnd(0, 6), vr: rnd(-10, 10) }); } }
  function pinta(c, arr, dt) {
    for (const p of arr) {
      p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985;
      if (p.tipo === 'confeti') { p.vy += 380 * dt; p.rot += p.vr * dt; } else if (p.tipo === 'estrella') p.vy -= 20 * dt; else { p.vy += 120 * dt; p.vy *= 0.97; }
      c.globalAlpha = Math.max(0, Math.min(1, p.vida / p.max * 1.6));
      if (p.tipo === 'confeti') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); c.restore(); }
      else if (p.tipo === 'estrella') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.s * 0.35 : p.s; c.lineTo(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); } c.fill(); c.restore(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fillStyle = p.col; c.fill(); }
    }
    c.globalAlpha = 1;
    return arr.filter(p => p.vida > 0);
  }

  /* ---------- las máquinas: cada estilo se dibuja en su propio espacio y se encoge a 300 × 350 (vista: escala y desplazamiento) ---------- */
  // Un estilo: { primera: 'fase inicial', vista: { es, dx, dy }, salida: [x, y] (por dónde sale la cápsula), inicia(), actualiza(dt, S), dibuja(c, X, tab, t, S), acaba(S) }.
  // S es la tirada en curso: S.f la fase, S.t el tiempo en ella (lo cuenta este archivo), S.aviso el color de las chispas de aviso (o null), S.col el color de la cápsula;
  // cuando la cápsula llega a la salida, el estilo pone S.f = 'fuera' y llama a S.llega(). acaba(S) deja la máquina como estaba (cuando se cierra el premio).
  const LW = 300, LH = 350, ESTILOS = {};
  const M = { st: null, ultimo: 0, parts: [] };
  const estiloDe = X => (X && X.estilo && ESTILOS[X.estilo]) || ESTILOS.clasica;
  function acabaTirada() { const S = M.st; if (!S) return; S.hecho = true; if (S.estilo.acaba) S.estilo.acaba(S); M.st = null; }
  function maquina(cv, X, tab) {
    const R2 = 2; if (cv.width !== LW * R2 || cv.height !== LH * R2) { cv.width = LW * R2; cv.height = LH * R2; }
    cv.classList.add('nueva');
    const E = estiloDe(X), c = cv.getContext('2d'), now = performance.now(), dt = Math.min(0.05, (now - (M.ultimo || now)) / 1000); M.ultimo = now;
    if (E.inicia) E.inicia();
    let S = M.st && M.st.estilo === E ? M.st : null;
    if (S) { S.t += dt; if (S.salta && S.f !== 'fuera') { S.f = 'fuera'; S.llega(); } }
    E.actualiza(dt, S && S.f !== 'fuera' ? S : null);
    if (S && S.f === 'fuera' && S.hecho) { acabaTirada(); S = null; }
    c.setTransform(R2, 0, 0, R2, 0, 0); c.clearRect(0, 0, LW, LH);
    const V = E.vista; c.setTransform(R2 * V.es, 0, 0, R2 * V.es, R2 * V.dx, R2 * V.dy); c.lineJoin = 'round'; c.lineCap = 'round';
    E.dibuja(c, X, tab, now / 1000, S);
    M.parts = pinta(c, M.parts, dt);
  }

  /* ---------- la revelación (una capa encima de la pantalla del gashapón) ---------- */
  const F = { cv: null, c: null, W: 0, H: 0, d: 1, raf: 0, rev: null, plan: null, parts: [], sacudida: 0, ultimo: 0, salta: false };
  function capa() {
    let cv = $('#gacha-fx'); if (cv) return cv;
    cv = document.createElement('canvas'); cv.id = 'gacha-fx'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
    cv.addEventListener('pointerdown', saltar); $('#scr-gacha').appendChild(cv); return cv;
  }
  function colocar() {   // la capa y la carta ocupan lo que se ve de la pantalla (que se puede deslizar)
    const scr = $('#scr-gacha'), cv = capa(), gr = $('#gacha-result'), d = Math.min(2, window.devicePixelRatio || 1);
    F.W = scr.clientWidth; F.H = scr.clientHeight; F.d = d; cv.style.top = scr.scrollTop + 'px'; cv.style.height = F.H + 'px'; cv.style.pointerEvents = 'auto';
    cv.width = Math.round(F.W * d); cv.height = Math.round(F.H * d); F.cv = cv; F.c = cv.getContext('2d'); cv.hidden = false;
    gr.style.top = scr.scrollTop + 'px'; gr.style.bottom = 'auto'; gr.style.height = F.H + 'px';
  }
  function saltar(e) { if (e) e.preventDefault(); if (!F.plan || F.plan.visto) return; F.salta = true; if (M.st) M.st.salta = true; }
  function tirada(rars, X, mostrar) {
    if (REDUCED) { setTimeout(mostrar, 250); return; }   // con «menos animaciones»: directo al premio
    if (F.raf) terminar(false);
    if (M.st) acabaTirada();
    const best = rars.reduce((a, r) => (RAR_ORDER[r] < RAR_ORDER[a] ? r : a)), cols = X ? X.colores : RARITY;
    // el aviso en la cúpula: casi siempre con legendaria (dorado) o épica (morado)… y alguna vez de farol
    const p = Math.random(), aviso = best === 'legendary' || best === 'mythic' ? (p < 0.75 ? '#ffcb3d' : p < 0.9 ? '#d08cff' : null) : best === 'epic' ? (p < 0.6 ? '#d08cff' : null) : p < 0.1 ? '#d08cff' : null;
    F.plan = { rars, best, cols, mostrar, visto: false, carta: -1 }; F.parts = []; F.rev = null; F.salta = false; F.sacudida = 0;
    colocar();
    const E = estiloDe(X); M.st = { estilo: E, f: E.primera, t: 0, clic: -1, aviso, col: BOLAS[Math.floor(rnd(0, 6))], llega: empieza };
    play('roll'); F.ultimo = performance.now(); F.raf = requestAnimationFrame(frame);
  }
  function empieza() {   // la bola sale de la trampilla de la máquina y empieza la revelación
    const P = F.plan, E = M.st ? M.st.estilo : estiloDe(null), V = E.vista, cvm = $('#gacha-cv'), r = cvm.getBoundingClientRect(), s = $('#scr-gacha').getBoundingClientRect(), k = r.width / LW || 1;
    const x0 = r.left - s.left + (V.dx + E.salida[0] * V.es) * k, y0 = r.top - s.top + (V.dy + E.salida[1] * V.es) * (r.height / LH || 1);
    F.rev = { t: 0, x0, y0, r0: 14 * V.es * k, col: M.st ? M.st.col : BOLAS[0], multi: P.rars.length > 1, sube: (P.best === 'legendary' || P.best === 'mythic') && Math.random() < 0.5 };
    if (F.salta) F.rev.t = 99;
  }
  function ensenar() {   // la carta (o la cuadrícula) de siempre, que entra con su animación
    const P = F.plan; if (P.visto) return; P.visto = true;
    const gr = $('#gacha-result'); gr.classList.add('fx'); P.mostrar();
    gr.querySelectorAll('.gt').forEach((b, i) => b.style.setProperty('--i', Math.min(i, 40)));
    const card = $('#gr-card'), s = $('#scr-gacha').getBoundingClientRect(); P.carta = card ? card.getBoundingClientRect().top - s.top : -1;
    if (F.cv) F.cv.style.pointerEvents = 'none';
  }
  function terminar(salida) {
    if (F.raf) cancelAnimationFrame(F.raf); F.raf = 0;
    if (F.plan && !F.plan.visto) ensenar();
    if (M.st) M.st.hecho = true;   // la máquina vuelve a su sitio en el siguiente dibujo (acaba del estilo)
    if (F.cv) F.cv.hidden = true;
    const gr = $('#gacha-result'); if (gr && (gr.hidden || salida)) { gr.classList.remove('fx'); gr.style.top = gr.style.bottom = gr.style.height = ''; }
    F.rev = null; F.plan = null; F.parts = [];
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - F.ultimo) / 1000); F.ultimo = now;
    const scr = $('#scr-gacha'); if (!scr || scr.hidden) { terminar(true); return; }
    const c = F.c; c.setTransform(F.d, 0, 0, F.d, 0, 0); c.clearRect(0, 0, F.W, F.H);
    if (F.sacudida > 0) { c.translate(rnd(-F.sacudida, F.sacudida), rnd(-F.sacudida, F.sacudida)); F.sacudida = Math.max(0, F.sacudida - dt * 40); }
    if (F.rev) (F.rev.multi ? varias : una)(c, dt);
    F.parts = pinta(c, F.parts, dt);
    if (F.plan.visto && $('#gacha-result').hidden) { terminar(false); return; }
    F.raf = requestAnimationFrame(frame);
  }
  const fondo = (c, a) => { c.fillStyle = `rgba(12,6,20,${a})`; c.fillRect(-30, -30, F.W + 60, F.H + 60); };
  function cartel(c, best, to) {   // «¡LEGENDARIA!» encima de la carta, si cabe
    const t = { legendary: '¡LEGENDARIA!', epic: '¡ÉPICA!', mythic: '¡MÍTICA!' }[best]; if (!t || F.plan.carta < 70 || to < 0.25) return;
    const k = back((to - 0.25) / 0.4); c.save(); c.translate(F.W / 2, F.plan.carta - 30); c.scale(k, k); c.rotate(-0.05); texto(c, t, 0, 0, Math.min(38, F.W / 10), best === 'epic' ? '#e9c4ff' : '#ffcb3d', 8); c.restore();
  }
  function abre(x, y, best, C1, C2) {
    const g = top(best), leg = best === 'legendary' || best === 'mythic';
    play('gopen', g ? 1 : 0); F.sacudida = leg ? 14 : g ? 9 : 4;
    chispas(F.parts, x, y, leg ? 70 : g ? 45 : best === 'rare' ? 28 : 16, [C1, '#fff6ea', C2], leg ? 420 : 300);
    if (g) chispas(F.parts, x, y - 20, leg ? 80 : 35, CONF, 340, 'confeti');
  }
  function una(c, dt) {
    const R = F.rev, P = F.plan, W = F.W, H = F.H, cx = W / 2, cy = H * 0.42, rf = Math.min(46, W * 0.12);
    R.t += dt; const t = R.t, C1 = P.cols[P.best][1], C2 = P.cols[P.best][2], leg = P.best === 'legendary' || P.best === 'mythic', g = top(P.best), nW = TIEMBLA[P.best] || 1;
    const tVuela = 0.45, tTiembla = tVuela + nW * 0.5 + (R.sube ? 0.6 : 0), tAbre = tTiembla + (g ? 0.4 : 0.05);
    if (F.salta && !R.abierta && t < tAbre) R.t = tAbre;
    fondo(c, Math.min(0.82, t * 2.2));
    if (t < tAbre) {
      const k = ease(t / tVuela), x = lerp(R.x0, cx, k), r = lerp(R.r0, rf, k); let y = lerp(R.y0, cy, k) - Math.sin(k * Math.PI) * 70;
      let rot = 0, bump = 0, gcol = 'rgba(255,255,255,.9)', ga = 0.3 * k, grietas = 0;
      if (t > tVuela) {
        const w = (t - tVuela) / 0.5, i = Math.floor(w), f = w - i, ultimo = i >= nW - 1;
        grietas = Math.min(1, (t - tVuela) / (nW * 0.5));
        if (i < nW) { rot = Math.sin(f * TAU * 2) * 0.3 * (1 - f) * (1 + i * 0.3); bump = Math.sin(f * Math.PI) * 0.1 * (1 + i * 0.3);
          if (!R['w' + i]) { R['w' + i] = 1; play('gwobble', i + (ultimo && g ? 2 : 0)); chispas(F.parts, x, y, 5 + i * 4, ['#fff6ea', ultimo ? C1 : '#fff6ea'], 150 + i * 40, 'estrella'); F.sacudida = Math.max(F.sacudida, 1.5 + i * 1.5); } }
        if (R.sube) {   // la legendaria disfrazada: brilla morada… y de golpe se vuelve dorada
          const tc = tVuela + nW * 0.5 + 0.3, ep = (P.cols.epic || RARITY.epic)[1];
          gcol = ultimo ? (t > tc ? C1 : ep) : gcol;
          if (t > tc && !R.subida) { R.subida = 1; play('gupgrade'); F.sacudida = 10; R.destello = 1; chispas(F.parts, x, y, 34, [C1, '#fff6ea'], 340, 'estrella'); }
          if (t > tVuela + nW * 0.5 && t < tTiembla) { rot = Math.sin(t * 40) * 0.08; }
        } else if (ultimo) gcol = C1;
        ga = ultimo ? 0.6 + 0.25 * Math.sin(t * 18) : 0.35 + i * 0.1;
        if (t > tTiembla) { y -= ease((t - tTiembla) / Math.max(0.01, tAbre - tTiembla)) * 16; ga = 0.95; if (!R.tension && g) { R.tension = 1; play('gtension'); } }
        if (g && (ultimo || leg)) rayos(c, cx, cy, gcol, Math.min(0.3, (t - tVuela) * 0.25), 14, Math.max(W, H), 0.25);
      }
      brillo(c, x, y, r * 3.4, gcol, ga);
      capsula(c, x, y, r * (1 + bump), R.col, rot, 0, 1, grietas);
      if (R.destello) { c.globalAlpha = R.destello; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; R.destello = Math.max(0, R.destello - dt * 4); }
      if (t > 0.7) { c.globalAlpha = 0.55; texto(c, 'Toca para saltar', cx, H - 26, 13, '#fff6ea', 4); c.globalAlpha = 1; }
      return;
    }
    if (!R.abierta) { R.abierta = true; abre(cx, cy, P.best, C1, C2); }
    const to = t - tAbre;
    rayos(c, cx, cy, C1, leg ? 0.5 : g ? 0.4 : 0.22, leg ? 18 : 14, Math.max(W, H), leg ? 0.45 : 0.25);
    brillo(c, cx, cy, Math.min(W, H) * 0.55, C1, 0.55);
    if (to < 0.22) { c.globalAlpha = (1 - to / 0.22) * (leg ? 1 : 0.75); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (to < 0.6) capsula(c, cx, cy, rf, R.col, 0, ease(to / 0.35), 1 - to / 0.6);
    if (to > 0.1) ensenar();
    if (leg && Math.random() < 0.4) chispas(F.parts, rnd(0, W), -10, 1, CONF, 60, 'confeti');
    cartel(c, P.best, to);
  }
  function varias(c, dt) {
    const R = F.rev, P = F.plan, W = F.W, H = F.H, n = P.rars.length;
    if (!R.rejilla) {   // de la peor a la mejor: la mejor se abre la última
      const cols = n <= 10 ? 5 : 10, filas = Math.ceil(n / cols), cw = Math.min(n <= 10 ? 66 : 34, (W - 32) / cols), x0 = W / 2 - (cols - 1) * cw / 2, y0 = H * 0.42 - (filas - 1) * cw * 1.1 / 2;
      const orden = P.rars.slice().sort((a, b) => RAR_ORDER[b] - RAR_ORDER[a]);
      R.rejilla = orden.map((rar, k) => ({ rar, x: x0 + (k % cols) * cw, y: y0 + Math.floor(k / cols) * cw * 1.1, col: BOLAS[k % 6] }));
      R.r = cw * 0.34; R.paso = n <= 10 ? 0.14 : 0.035; R.vuelo = n <= 10 ? 0.05 : 0.018;
    }
    const mejor = R.rejilla[n - 1], suspense = top(mejor.rar) ? 1.0 : 0.25, tLlegan = 0.45 + n * R.vuelo, tFin = tLlegan + 0.15 + n * R.paso + suspense + 0.45;
    if (F.salta && !R.saltada) { R.saltada = true; R.t = Math.max(R.t, tFin - 0.3); }
    R.t += dt; const t = R.t;
    fondo(c, Math.min(0.82, t * 2.2));
    if (P.visto) { if (top(mejor.rar)) rayos(c, W / 2, H / 2, P.cols[mejor.rar][1], 0.3, 16, Math.max(W, H), 0.3); return; }
    for (let k = 0; k < n; k++) {
      const G = R.rejilla[k], kf = ease((t - k * R.vuelo) / 0.45); if (kf <= 0) continue;
      const x = lerp(R.x0, G.x, kf), y = lerp(R.y0, G.y, kf) - Math.sin(kf * Math.PI) * 50, C1 = P.cols[G.rar][1];
      const tAbre = tLlegan + 0.15 + k * R.paso + (k === n - 1 ? suspense : 0);
      if (t < tAbre) {
        let rot = 0;
        if (k === n - 1 && t > tAbre - suspense) { const f = (t - tAbre + suspense) / suspense; rot = Math.sin(t * 26) * 0.25 * f; brillo(c, x, y, R.r * 3.2, f > 0.6 ? C1 : 'rgba(255,255,255,.9)', 0.4 + f * 0.4); if (!R.ws && top(G.rar)) { R.ws = 1; play('gtension'); } }
        capsula(c, x, y, R.r, G.col, rot); continue;
      }
      if (!G.abierta) { G.abierta = 1; const gg = top(G.rar); chispas(F.parts, G.x, G.y, gg ? 30 : 8, [C1, '#fff6ea'], gg ? 280 : 140); play(gg ? 'gopen' : 'pop', gg ? 1 : 0); if (gg) { F.sacudida = 7; chispas(F.parts, G.x, G.y, 30, CONF, 300, 'confeti'); } }
      const kk = back((t - tAbre) / 0.3);
      brillo(c, G.x, G.y, R.r * 2.6, C1, top(G.rar) ? 0.75 : 0.4);
      fs(c, cir(G.x, G.y, Math.max(0.1, R.r * 0.9 * kk)), C1, 2.5);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(G.x - R.r * 0.3, G.y - R.r * 0.35, R.r * 0.22 * kk, R.r * 0.14 * kk, -0.5, 0, TAU); c.fill();
      if (t - tAbre < 0.4) capsula(c, G.x, G.y, R.r, G.col, 0, ease((t - tAbre) / 0.3), 1 - (t - tAbre) / 0.4);
    }
    if (t > 0.7 && t < tFin) { c.globalAlpha = 0.55; texto(c, 'Toca para saltar', W / 2, H - 26, 13, '#fff6ea', 4); c.globalAlpha = 1; }
    if (t > tFin) ensenar();
  }
  // para los estilos: las ayudas de dibujo y las chispas de la máquina
  const util = { TAU, BOLAS, fs, cir, rec, texto, capsula, brillo, ease, easeIn, easeIO, back, lerp, rnd, chispas: (x, y, n, cols, v, tipo) => chispas(M.parts, x, y, n, cols, v, tipo) };
  return { maquina, tirada, estilo: (nombre, e) => { ESTILOS[nombre] = e; }, util };
})();

;
// Fans Of · Gashapón animado: la máquina clásica (la de todas las máquinas que no traen otro estilo). Cúpula con bolas que se mueven de verdad (física),
// manivela y bombillas; al tirar, las bolas se revuelven y una cae por dentro (se ve por la ventanita) hasta la trampilla. Se dibuja en un espacio de 360 de ancho.
// Es un estilo de GACHA_FX (gachapon-anim.js): fases gira → compuerta → tubo → bandeja → fuera.
'use strict';
(() => {
  const { TAU, BOLAS, fs, cir, rec, texto, capsula, brillo, ease, easeIn, lerp, rnd, chispas } = GACHA_FX.util;
  const GX = 180, GY = 168, GR = 104;
  const COLORES = { ab: ['#e63946', '#b0213a', '#8a1f30'], eq: ['#2e6fd8', '#1d3f8a', '#173d8f'] };   // cuerpo, detalles, base (las máquinas de un juego traen las suyas: X.maquina)
  let bolas = null, manivela = 0;
  const nuevaBola = (x, y) => ({ x, y, vx: rnd(-40, 40), vy: 0, r: 14, col: BOLAS[Math.floor(rnd(0, 6))], rot: rnd(0, 6) });
  function fisica(dt) {
    const n = bolas.length;
    for (const b of bolas) {
      b.vy += 1000 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt * 0.05;
      const dx = b.x - GX, dy = b.y - GY, d = Math.hypot(dx, dy), lim = GR - b.r - 4;
      if (d > lim) { const nx = dx / d, ny = dy / d; b.x = GX + nx * lim; b.y = GY + ny * lim; const vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; } b.vx *= 0.985; }
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = bolas[i], b = bolas[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
      if (d < m && d > 0.01) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const im = -1.25 * rv / 2; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; } }
    }
  }
  GACHA_FX.estilo('clasica', {
    primera: 'gira', vista: { es: 0.74, dx: 16.8, dy: -28.9 }, salida: [180, 440],
    inicia() { if (!bolas) { bolas = []; for (let i = 0; i < 24; i++) bolas.push(nuevaBola(GX + rnd(-60, 60), 120 + rnd(0, 90))); } },
    acaba(S) { if (S.quitada) { bolas.push(nuevaBola(GX + rnd(-10, 10), 80)); S.quitada = false; } },   // la bola que salió vuelve a caer en la cúpula
    actualiza(dt, S) {
      for (let s = 0; s < 3; s++) fisica(dt / 3);
      if (!S) return;
      if (S.f === 'gira') {
        manivela += dt * 9; if (Math.floor(S.t / 0.2) !== S.clic) { S.clic = Math.floor(S.t / 0.2); play('gcrank'); }
        for (const b of bolas) if (Math.random() < 0.25) { b.vy -= rnd(500, 1100); b.vx += rnd(-420, 420); }
        if (S.aviso && S.t > 0.35 && Math.random() < 0.55) { const a = rnd(0, TAU), r = rnd(0, 80); chispas(GX + Math.cos(a) * r, GY + Math.sin(a) * r, 1, [S.aviso, '#fff6ea'], 40, 'estrella'); }
        if (S.t > 0.9) { let k = 0; bolas.forEach((b, i) => { if (b.y > bolas[k].y) k = i; }); const b = bolas.splice(k, 1)[0]; S.quitada = true; S.bx = b.x; S.by = b.y; S.f = 'compuerta'; S.t = 0; }
      } else if (S.f === 'compuerta') { if (S.t > 0.22) { S.f = 'tubo'; S.t = 0; play('clank'); } }
      else if (S.f === 'tubo') { if (S.t > 0.42) { S.f = 'bandeja'; S.t = 0; play('land'); } }
      else if (S.f === 'bandeja') { if (S.t > 0.32) { S.f = 'fuera'; S.llega(); } }
    },
    dibuja(c, X, tab, t, S) {
      const MC = X ? X.maquina : COLORES[tab] || COLORES.ab, nombre = X ? X.nombre : tab === 'eq' ? 'EQUIPO' : 'HABILIDADES';
      fs(c, cc => cc.ellipse(180, 506, 118, 12, 0, 0, TAU), 'rgba(0,0,0,.35)', 0);
      fs(c, rec(78, 468, 204, 32, 12), MC[2], 4);
      fs(c, rec(84, 276, 192, 200, 24), MC[0], 4); fs(c, rec(92, 286, 14, 180, 7), 'rgba(255,255,255,.16)', 0);
      fs(c, rec(104, 290, 152, 32, 11), OL, 0); texto(c, nombre, 180, 307, nombre.length > 10 ? 14 : 17, '#ffcb3d', 0);
      for (let i = 0; i < 9; i++) {   // bombillas: despacio en reposo, deprisa al tirar; con aviso dorado se encienden todas
        const x = 100 + i * 20, on = S && S.f === 'gira' ? (Math.floor(t * 16) + i) % 3 === 0 : (Math.floor(t * 3) + i) % 3 === 0, oro = S && S.aviso === '#ffcb3d' && S.f === 'gira' && S.t > 0.5;
        fs(c, cir(x, 333, 4.5), oro ? '#ffcb3d' : on ? '#fff6a8' : 'rgba(0,0,0,.28)', 2); if (on || oro) brillo(c, x, 333, 12, oro ? '#ffcb3d' : '#fff6a8', 0.5);
      }
      fs(c, rec(102, 350, 42, 62, 11), MC[1], 3.5); fs(c, rec(118, 360, 10, 30, 4), OL, 0);
      c.save(); c.translate(238, 380); fs(c, cir(0, 0, 25), '#ffcb3d', 4); c.rotate(manivela); fs(c, rec(-21, -6, 42, 12, 6), '#e0a92a', 3.5); fs(c, cir(17, 0, 7), '#fff6ea', 3); c.restore();
      fs(c, rec(158, 338, 44, 74, 14), 'rgba(20,10,34,.85)', 4);
      if (S && S.f === 'tubo') { c.save(); c.beginPath(); rrPath(c, 160, 340, 40, 70, 12); c.clip(); capsula(c, 180, lerp(300, 430, easeIn(S.t / 0.42)), 14, S.col, S.t * 8); c.restore(); }
      c.save(); c.beginPath(); rrPath(c, 160, 340, 40, 70, 12); c.clip(); c.fillStyle = 'rgba(190,230,255,.16)'; c.fillRect(160, 340, 40, 70); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(165, 342, 6, 66); c.restore();
      fs(c, rec(138, 420, 84, 44, 14), OL, 0);
      const flap = S && (S.f === 'bandeja' || (S.f === 'fuera' && !S.hecho)) ? 1 : S && S.f === 'tubo' ? ease((S.t - 0.3) / 0.12) : 0;
      if (S && S.f === 'bandeja') { const k = S.t / 0.32, b = Math.abs(Math.sin(k * Math.PI * 2.2)) * (1 - k) * 14; capsula(c, 180, 440 - b, 14, S.col, k * 3); }
      fs(c, rec(140, 420, 80, 20 * (1 - flap) + 3, 7), MC[1], 3);
      texto(c, 'MICROBLIZZ', 180, 486, 11, 'rgba(255,255,255,.7)', 0);
      fs(c, rec(126, 252, 108, 32, 12), '#c9d2e3', 4); c.fillStyle = '#9ca3af'; c.fillRect(128, 262, 104, 8);
      if (S && S.f === 'compuerta') { const k = easeIn(S.t / 0.22); capsula(c, lerp(S.bx, 180, k), lerp(S.by, 268, k), 14, S.col, S.t * 6); }
      fs(c, cir(GX, GY, GR + 4), 'rgba(160,210,255,.14)', 0);
      c.save(); c.beginPath(); c.arc(GX, GY, GR, 0, TAU); c.clip(); for (const b of bolas) capsula(c, b.x, b.y, b.r, b.col, b.rot); c.restore();
      c.beginPath(); c.arc(GX, GY, GR + 4, 0, TAU); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
      c.beginPath(); c.arc(GX - 4, GY - 4, GR - 14, Math.PI * 1.12, Math.PI * 1.42); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
      fs(c, cir(GX + 52, GY - 58, 6), 'rgba(255,255,255,.6)', 0);
      fs(c, rec(148, 54, 64, 18, 7), MC[0], 4); fs(c, cir(180, 50, 9), '#ffcb3d', 3.5);
    },
  });
})();

;
// Fans Of · LA MÁQUINA DE GANCHO, un estilo del gashapón animado (gachapon-anim.js): la usan las Cartas de Rumble («LA GARRA DEL CEO») y la máquina CASA
// de Rouflage (muebles y escenarios). El cartel de arriba sale de la máquina (X.cartel; sin él, el del Rumble). Se pasó a core el 25-10-2026 desde games/rumble/js/14e-garra.js.
// Una máquina de gancho: la garra va hasta una cápsula, baja, la coge, la sube y la lleva a la salida. Si viene algo bueno (o de farol), por el camino tiembla
// y «¡QUE SE CAE!». Se dibuja en un espacio de 360 de ancho. Fases: mueve → baja → coge → sube1 → (tensa) → sube2 → vuelve → suelta → cae → trampilla → fuera.
'use strict';
(() => {
  const { TAU, BOLAS, fs, cir, rec, texto, capsula, brillo, easeIn, easeIO, back, lerp, rnd, chispas } = GACHA_FX.util;
  const CASA = 263, ARRIBA = 140;   // donde descansa la garra: encima de la salida
  const DUR = { mueve: 0.6, baja: 0.5, coge: 0.2, sube1: 0.35, tensa: 0.85, sube2: 0.3, vuelve: 0.6, suelta: 0.2, cae: 0.35, trampilla: 0.3 };
  const SIG = { mueve: 'baja', baja: 'coge', coge: 'sube1', tensa: 'sube2', sube2: 'vuelve', vuelve: 'suelta', suelta: 'cae', cae: 'trampilla', trampilla: 'fuera' };
  const G = { pila: null, cx: CASA, cy: ARRIBA, a: 0.6 };   // a: lo abiertas que están las pinzas
  function garra(c, x, y, a) {
    fs(c, rec(x - 16, 104, 32, 14, 5), '#c9d2e3', 3);
    c.beginPath(); c.moveTo(x, 118); c.lineTo(x, y - 14); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#9ca3af'; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 7, y - 2); c.lineTo(x + s * (10 + Math.sin(a) * 18), y + 14); c.lineTo(x + s * (4 + Math.sin(a) * 10), y + 28); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#ffcb3d'; c.stroke(); }
    fs(c, rec(x - 13, y - 18, 26, 18, 6), '#ffcb3d', 3.5); fs(c, cir(x, y - 9, 3), OL, 0);
  }
  GACHA_FX.estilo('garra', {
    primera: 'mueve', vista: { es: 0.7, dx: 24, dy: -9.8 }, salida: [263, 414],
    inicia() { if (G.pila) return; G.pila = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - (r % 2); i++) G.pila.push({ x: 78 + i * 28 + (r % 2) * 14 + rnd(-3, 3), y: 352 - r * 22 + rnd(-2, 2), col: BOLAS[(i + r * 2) % 6], rot: rnd(-0.6, 0.6) }); },
    acaba(S) { if (S.cogida) { G.pila.push(S.p); S.cogida = false; } G.a = 0.6; },   // la cápsula vuelve al montón
    actualiza(dt, S) {
      if (!S) { G.cy = ARRIBA; G.cx = CASA + Math.sin(performance.now() / 700) * 3; return; }   // en reposo se balancea un poco
      if (!S.p) { const arriba = G.pila.filter(p => p.y < 335), de = arriba.length ? arriba : G.pila; S.p = de[Math.floor(rnd(0, de.length))]; S.col = S.p.col; S.x0 = G.cx; }
      const P = S.p, k = Math.min(1, S.t / DUR[S.f]);
      if (S.f === 'mueve') G.cx = lerp(S.x0, P.x, easeIO(k));
      else if (S.f === 'baja') G.cy = lerp(ARRIBA, P.y - 16, easeIO(k));
      else if (S.f === 'coge') G.a = lerp(0.6, 0.1, k);
      else if (S.f === 'sube1') G.cy = lerp(P.y - 16, 220, easeIO(k));
      else if (S.f === 'tensa') {   // se le escurre: las pinzas se abren y cierran, la cápsula baila
        G.a = 0.1 + Math.abs(Math.sin(S.t * 14)) * 0.18; G.cx = P.x + Math.sin(S.t * 40) * 2.5;
        if (Math.floor(S.t / 0.28) !== S.clic) { S.clic = Math.floor(S.t / 0.28); play('gwobble', S.clic); if (S.aviso) chispas(G.cx, G.cy + 20, 2, [S.aviso, '#fff6ea'], 60, 'estrella'); }
      }
      else if (S.f === 'sube2') { G.a = 0.1; G.cx = P.x; G.cy = lerp(220, ARRIBA, easeIO(k)); }
      else if (S.f === 'vuelve') G.cx = lerp(P.x, CASA, easeIO(k));
      else if (S.f === 'suelta') G.a = lerp(0.1, 0.6, k);
      if (['mueve', 'baja', 'vuelve'].includes(S.f) && Math.floor(S.t / 0.15) !== S.clic) { S.clic = Math.floor(S.t / 0.15); play('gcrank'); }   // el motor
      if (['sube1', 'tensa', 'sube2', 'vuelve'].includes(S.f)) { S.hx = G.cx; S.hy = G.cy + 18; }
      if (k < 1) return;
      if (S.f === 'coge') { G.pila.splice(G.pila.indexOf(P), 1); S.cogida = true; S.hx = G.cx; S.hy = G.cy + 18; play('clank'); }
      const sig = S.f === 'sube1' ? (S.aviso ? 'tensa' : 'sube2') : SIG[S.f];
      if (sig === 'tensa') play('gtension');
      if (sig === 'cae') play('pop');
      if (sig === 'trampilla') play('land');
      S.f = sig; S.t = 0; S.clic = -1;
      if (sig === 'fuera') S.llega();
    },
    dibuja(c, X, tab, t, S) {
      const MC = X ? X.maquina : ['#8b3dff', '#5b21b6', '#4c1d95'];
      fs(c, cc => cc.ellipse(180, 514, 140, 12, 0, 0, TAU), 'rgba(0,0,0,.35)', 0);
      fs(c, rec(40, 82, 280, 422, 20), MC[0], 4); fs(c, rec(48, 90, 10, 400, 5), 'rgba(255,255,255,.15)', 0);
      // el cartel, con bombillas que parpadean (deprisa al tirar)
      fs(c, rec(34, 22, 292, 64, 16), MC[2], 4);
      for (let i = 0; i < 16; i++) { const on = (Math.floor(t * (S ? 10 : 3)) + i) % 2 === 0, x = 46 + i * 17.8; fs(c, cir(x, 29, 3.4), on ? '#fff6a8' : 'rgba(0,0,0,.3)', 1.6); fs(c, cir(x, 79, 3.4), on ? 'rgba(0,0,0,.3)' : '#fff6a8', 1.6); }
      c.save(); c.shadowColor = '#ff5fa8'; c.shadowBlur = 14 + 6 * Math.sin(t * 6); texto(c, (X && X.cartel) || 'LA GARRA DEL CEO', 180, 55, 22, '#ffe14d', 6); c.restore();
      // la vitrina: el montón de cápsulas, la salida y la garra
      fs(c, rec(58, 100, 244, 274, 12), '#160b2e', 3.5);
      fs(c, rec(62, 104, 236, 8, 3), '#c9d2e3', 2.5);
      for (const p of G.pila) capsula(c, p.x, p.y, 14, p.col, p.rot);
      fs(c, rec(234, 268, 60, 104, 8), MC[2], 3.5); texto(c, 'SALIDA', 264, 288, 11, '#e9c4ff', 0);
      if (S && S.cogida && S.hx != null && ['sube1', 'tensa', 'sube2', 'vuelve'].includes(S.f)) capsula(c, S.hx + (S.f === 'tensa' ? Math.sin(t * 30) * 2 : 0), S.hy + (S.f === 'tensa' ? Math.abs(Math.sin(t * 14)) * 4 : 0), 14, S.col, S.f === 'tensa' ? Math.sin(t * 22) * 0.3 : 0);
      if (S && S.f === 'suelta') capsula(c, CASA, lerp(G.cy + 18, 250, easeIn(S.t / DUR.suelta)), 14, S.col, 0);
      if (S && S.f === 'cae') { c.save(); c.beginPath(); c.rect(234, 100, 60, 168); c.clip(); capsula(c, CASA, lerp(250, 300, easeIn(S.t / DUR.cae)), 14, S.col, S.t * 6); c.restore(); }
      garra(c, G.cx, G.cy, G.a);
      if (S && S.f === 'tensa') { const k = back(S.t / 0.3); c.save(); c.translate(150, 170); c.scale(k, k); c.rotate(-0.08 + Math.sin(t * 30) * 0.03); texto(c, '¡QUE SE CAE!', 0, 0, 22, '#ff8a8a', 6); c.restore(); if (S.aviso) brillo(c, G.cx, G.cy + 18, 40, S.aviso, 0.35 + 0.2 * Math.sin(t * 20)); }
      c.fillStyle = 'rgba(190,230,255,.08)'; c.fillRect(60, 102, 240, 270); c.beginPath(); c.moveTo(80, 104); c.lineTo(100, 104); c.lineTo(70, 360); c.lineTo(62, 360); c.closePath(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
      // el panel: palanca (se inclina hacia donde va la garra), botón (se hunde al bajar) y trampilla
      fs(c, rec(52, 384, 256, 110, 14), MC[1], 3.5);
      const jx = S && S.f === 'mueve' ? -8 : S && S.f === 'vuelve' ? 8 : 0;
      fs(c, cc => cc.ellipse(96, 446, 24, 10, 0, 0, TAU), OL, 0);
      c.beginPath(); c.moveTo(96, 446); c.lineTo(96 + jx, 418); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#c9d2e3'; c.stroke(); fs(c, cir(96 + jx, 414, 11), '#ff3348', 3.5);
      fs(c, cc => cc.ellipse(156, 446, 20, 9, 0, 0, TAU), OL, 0); fs(c, cc => cc.ellipse(156, S && S.f === 'baja' ? 444 : 440, 17, 8, 0, 0, TAU), '#ffcb3d', 3);
      fs(c, rec(232, 392, 62, 50, 12), OL, 0);
      if (S && S.f === 'trampilla') { const k = S.t / DUR.trampilla, b = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 10; capsula(c, CASA, 418 - b, 14, S.col, k * 3); }
      fs(c, rec(234, 392, 58, S && (S.f === 'trampilla' || (S.f === 'fuera' && !S.hecho)) ? 6 : 22, 8), MC[0], 3);
      texto(c, X ? X.nombre : 'CARTAS', 180, 478, 13, 'rgba(255,255,255,.8)', 0);
    },
  });
})();

;
// Fans of Rouflage · EL GACHAPÓN DE ARMARIO (pantalla): la máquina de cápsulas, los botones de 1 y 10 tiradas (en Gotas), lo que ha salido, las probabilidades
// a la vista y el botón de información. La lógica y las cifras están en gacha.js. Se abre desde MI PERFIL › GACHAPÓN, y VOLVER te devuelve al título.
'use strict';

const GACHA_UI = { ocupado: false, maq: 'ropa', desde: 'titulo' };      // maq: la máquina a la vista (ROPA o CASA); desde: a dónde vuelve VOLVER
const GACHA_COLOR = { comun: ['#dfe3ee', '#9aa3bd'], rara: ['#6fd0ff', '#2e8bff'], epica: ['#d9a0ff', '#8a3fe0'], legend: ['#ffe07a', '#e0a11f'] };

// una cápsula: la mitad de arriba del color de la rareza y la de abajo blanca
function pintaCapsula(c, w, rar) {
  const [claro, oscuro] = GACHA_COLOR[rar] || GACHA_COLOR.comun;
  c.save(); c.scale(w / 40, w / 40); c.translate(20, 20); c.rotate(-0.5);
  const mitad = (a, col) => { c.beginPath(); c.arc(0, 0, 13, a, a + Math.PI); c.closePath(); c.fillStyle = col; c.fill(); };
  mitad(Math.PI, claro); mitad(0, '#fff6ea');
  c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.lineWidth = 2.4; c.stroke();
  c.beginPath(); c.ellipse(-5, -6.5, 2.6, 4.4, -0.7, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
  c.beginPath(); c.arc(0, 0, 13, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = 1.6; c.strokeStyle = oscuro; c.stroke();
  c.restore();
}
// la máquina: la animada del gashapón del Rumble (core/js/sistema/gachapon-anim.js y gachapon-clasica.js), con su cartel y los colores de
// las rarezas de Rouflage; al tirar, la misma animación (la cápsula sale, tiembla más cuanto mejor es y se abre con rayos)
const RAR_FX = { comun: 'common', rara: 'rare', epica: 'epic', legend: 'legendary' };
const GACHA_MAQ = { nombre: 'COSMÉTICOS', maquina: ['#e8453c', '#8a1d16', '#c22a20'],
  colores: Object.fromEntries(Object.entries(RAR_FX).map(([r, k]) => [k, [RAREZA_AR[r], ...GACHA_COLOR[r]]])) };
// la máquina CASA: la de gancho (core/js/sistema/gachapon-garra.js), en azul, con su cartel
const GACHA_MAQ_CASA = Object.assign({}, GACHA_MAQ, { nombre: 'CASA', estilo: 'garra', cartel: 'LA GARRA DE LA CASA', maquina: ['#3a7de0', '#1d4f9a', '#173f7d'] });
const gachaMaqX = () => (GACHA_UI.maq === 'casa' ? GACHA_MAQ_CASA : GACHA_MAQ);
if (typeof RAR_ORDER === 'undefined') window.RAR_ORDER = { mythic: -1, legendary: 0, epic: 1, rare: 2, common: 3, basic: 4 };      // lo usa la animación (en los otros juegos viene de core/js/sistema/pantallas.js)
let _gachaRAF = 0;
function gachaDibuja() {
  if (E('p-gacha').hidden) { _gachaRAF = 0; return; }
  GACHA_FX.maquina(E('gacha-cv'), gachaMaqX(), 'rf');
  _gachaRAF = requestAnimationFrame(gachaDibuja);
}
// el botón de información, dibujado: una «i» blanca en un círculo azul con su contorno
function pintaInfoBoton(c, w) {
  c.save(); c.scale(w / 40, w / 40); c.lineJoin = 'round';
  c.beginPath(); c.arc(20, 20, 16, 0, TAU); c.fillStyle = '#39a0e8'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(20, 11.5, 2.8, 0, TAU); c.fillStyle = '#fff6ea'; c.fill(); c.lineWidth = 1.6; c.stroke();
  c.beginPath(); rrPathRF(c, 17, 16.5, 6, 14, 2.4); c.fill(); c.lineWidth = 1.6; c.stroke();
  c.restore();
}
const pctRF = v => (IDIOMA_RF === 'en' ? String(Math.round(v * 100) / 100) : String(Math.round(v * 100) / 100).replace('.', ',')) + ' %';

let _gachaReloj = 0;
function abreGacha(maq, desde) { GACHA_UI.maq = maq === 'casa' ? 'casa' : 'ropa'; GACHA_UI.desde = desde || 'titulo'; gachaEstado(); if (RFS.activo()) RFS.relojes(); GACHA_UI.ocupado = false; E('gacha-result').hidden = true; E('gacha-res').innerHTML = ''; gachaPinta(); pantalla('p-gacha'); if (!_gachaRAF) _gachaRAF = requestAnimationFrame(gachaDibuja); gachaPintaGratis(); play('select'); clearInterval(_gachaReloj); _gachaReloj = setInterval(gachaPintaGratis, 1000); }
function cierraGacha() { if (GACHA_UI.ocupado) return; play('select'); clearInterval(_gachaReloj); if (GACHA_UI.desde === 'escenario') fire('rf-abre-escenario'); else irTitulo(); }
// cambiar de máquina con las pestañas ROPA y CASA
function gachaMaquina(maq) { if (GACHA_UI.ocupado || maq === GACHA_UI.maq) return; play('select'); GACHA_UI.maq = maq; E('gacha-result').hidden = true; gachaPinta(); gachaPintaGratis(); }

function gachaPinta() {
  const maq = GACHA_UI.maq, casa = maq === 'casa', C = gachaCfg(maq), g = gachaEstado(maq), [t, n] = gachaCuenta(maq);
  for (const [id, m] of [['b-gm-ropa', 'ropa'], ['b-gm-casa', 'casa']]) { const b = E(id); b.classList.toggle('activa', m === maq); b.setAttribute('aria-selected', String(m === maq)); }
  E('gacha-sub1').textContent = casa ? tr('Muebles, escenarios y cosas de los mapas con la máquina de gancho. Solo con Gotas.') : tr('Cosméticos en cápsula, pagados solo con Gotas.');
  E('b-gacha-g1').hidden = E('b-gacha-g10').hidden = casa;      // la CASA no tiene tiradas gratis
  pintaCartera('gacha-cartera');
  E('gacha-cuenta').textContent = tr('Tienes {t} de {n} piezas del gachapón', { t, n });
  E('gacha-pity').textContent = tr('Garantías: una Rara o mejor cada {r} cápsulas, una Épica cada {e} y una Legendaria cada {l}. Llevas {a}, {b} y {c} desde la última.', { r: C.pityRara, e: C.pityEpica, l: C.pityLegend, a: g.sinRara, b: g.sinEpica, c: g.sinLegend || 0 });
  for (const [id, k] of [['b-gacha-1', 1], ['b-gacha-10', 10]]) {
    // como los del Rumble: «x1» grande y debajo el precio con su gota; el x10, con su cartelito
    const b = E(id), coste = gachaCoste(k, maq); b.innerHTML = (k === 10 ? `<span class="tag">${tr('LA FAVORITA')}</span>` : '') + 'x' + k;
    const s = document.createElement('small'); s.appendChild(iconoPeq(pintaGotas, 18)); s.appendChild(document.createTextNode(' ' + coste)); b.appendChild(s);
    b.classList.toggle('falta', SAVE.gotas < coste);
  }
  gachaPintaProbs(); gachaPintaGratis();
}
// los botones de las tiradas gratis, con los mismos textos que en el Rumble: lista, o cuánto falta (se repinta cada segundo)
const gachaCuenta1 = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), p = n => String(n).padStart(2, '0'), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24; return (d ? d + ' d ' : '') + p(d ? h : Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); };
function gachaPintaGratis() {
  if (E('p-gacha').hidden || GACHA_UI.maq === 'casa') return;
  const f1 = gachaFalta1(), x = gachaX10(), pon = (id, listo, titulo, espera, cuenta) => {
    const b = E(id); b.classList.toggle('lista', listo); b.disabled = !listo;
    b.innerHTML = `<span class="bg-t">${tr(listo ? titulo : espera)}</span><b>${listo && !cuenta ? tr('¡LISTA!') : cuenta}</b>`;
  };
  pon('b-gacha-g1', f1 <= 0, 'TIRADA GRATIS x1', 'PRÓXIMA x1 GRATIS EN', f1 <= 0 ? '' : gachaCuenta1(f1));
  pon('b-gacha-g10', x.listo, '¡RECLAMA TU x10 GRATIS! CADUCA EN', 'x10 GRATIS EL DOMINGO EN', gachaCuenta1(x.falta));
}
// las probabilidades reales de cada rareza y de cada pieza (sin contar las garantías), siempre a la vista
function gachaPintaProbs() {
  const p = gachaProbs(GACHA_UI.maq), tabla = (cab, filas) => `<table class="probs-t"><tr><th>${tr(cab[0])}</th><th>${tr(cab[1])}</th></tr>${filas.map(f => `<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</table>`;
  E('gacha-probs').innerHTML = `<summary class="ol">${tr('PROBABILIDADES')}</summary><div class="probs-body">`
    + `<p class="small-print">${tr('Son las probabilidades reales de cada cápsula, sin contar las garantías. Comprar Acciones no cambia ninguna: las cápsulas solo se pagan con Gotas.')}</p>`
    + tabla(['Rareza', 'Probabilidad'], p.rareza.map(([r, v]) => [tr(RAREZA_AR[r]), pctRF(v)]))
    + Object.keys(p.piezas).map(r => `<details class="probs-sub"><summary>${tr(RAREZA_AR[r])}: ${tr('cada pieza')}</summary>${tabla(['Pieza', 'Probabilidad'], p.piezas[r].map(([nom, v]) => [tr(nom), pctRF(v)]))}</details>`).join('')
    + `</div>`;
}

// una tirada: la máquina se agita un momento y salen las cápsulas, una a una. Con servidor tira él (servidor-economia.js); sin él, gacha.js
async function gachaTirar(k, gratis) {
  if (GACHA_UI.ocupado) return;
  const maq = GACHA_UI.maq; if (maq === 'casa') gratis = null;
  if (gratis) { if (gratis === 'x1' ? gachaFalta1() > 0 : !gachaX10().listo) { play('deny'); return; } k = gratis === 'x10' ? 10 : 1; }
  else if (SAVE.gotas < gachaCoste(k, maq)) { play('deny'); avisa(tr('Te faltan {n} Gotas: juega partidas y recoge el premio diario', { n: gachaCoste(k, maq) - SAVE.gotas }), 'malo'); return; }
  GACHA_UI.ocupado = true;
  let sale;
  try { sale = RFS.activo() ? await gachaTiraServidor(k, gratis, maq) : gachaTira(k, gratis, maq); } catch (e) { GACHA_UI.ocupado = false; RFS.error(e); return; }
  if (!sale) { GACHA_UI.ocupado = false; play('deny'); return; }
  play('select');
  E('gacha-result').hidden = true; E('gacha-res').innerHTML = '';
  // la animación del Rumble: la manivela gira, sale la bola y se abre; al abrirse, el premio a pantalla completa y en el centro (gacha-premio.js)
  // con diez, core abre una sola cápsula (la de la mejor, que tiembla según su rareza) y las diez se destapan después en la rejilla del premio
  const rars = sale.map(x => x.it.r), mejor = rars.reduce((a, r) => (RAR_RANGO[r] > RAR_RANGO[a] ? r : a));
  GACHA_FX.tirada((sale.length > 1 ? [mejor] : rars).map(r => RAR_FX[r] || 'common'), gachaMaqX(), () => gachaPremio(sale));
}
function preparaGacha() {
  const bi = E('b-gacha-info'); bi.innerHTML = ''; bi.appendChild(iconoPeq(pintaInfoBoton, 34));
  bi.onclick = () => { play('select'); E('gacha-info').hidden = !E('gacha-info').hidden; };
  E('b-gacha').onclick = () => abreGacha();
  E('b-gm-ropa').onclick = () => gachaMaquina('ropa');
  E('b-gm-casa').onclick = () => gachaMaquina('casa');
  E('b-gacha-g1').onclick = () => gachaTirar(1, 'x1');
  E('b-gacha-g10').onclick = () => gachaTirar(10, 'x10');
  E('b-gacha-1').onclick = () => gachaTirar(1);
  E('b-gacha-10').onclick = () => gachaTirar(10);
  E('b-gacha-volver').onclick = cierraGacha;
  E('b-gacha-vale').onclick = () => { if (!GACHA_UI.ocupado) { play('select'); E('gacha-result').hidden = true; } };
  E('b-gacha-tienda').onclick = () => { if (!GACHA_UI.ocupado) abreTienda('gacha'); };
  preparaGachaPremio();
}

;
// Fans of Rouflage · EL PREMIO DEL GACHAPÓN: lo que sale de las cápsulas, a pantalla completa y en el centro, como en el Rumble. Con una cápsula, la
// carta grande (entra con zoom y rebote, la pieza dibujada en grande, nombre, rareza, categoría y el sello «¡NUEVO!» o «REPETIDA +X»); con diez, una
// rejilla que se destapa cápsula a cápsula (la mejor, la última y temblando) y arriba la mejor en grande (tocar otra la pone ahí). Detrás, en un
// lienzo, rayos del color de la rareza que giran, brillo y chispas. La llama gachaTirar (gacha-pantalla.js) cuando la animación de core abre la cápsula.
'use strict';

const GPREMIO = { sale: null, sel: 0, mejor: 0, raf: 0, parts: [], ultimo: 0, chispaT: 0, destello: 0, timers: [], hecho: true };
const RAR_RANGO = { comun: 0, rara: 1, epica: 2, legend: 3 };
const GP_CONF = ['#ff4b5c', '#ff7a1a', '#ffcb3d', '#7ee04a', '#39d5e8', '#3a7de0', '#b45cff'];      // los colores de la gota de pintura (diario.js)

// lo que se ve: la capa entera (#gacha-result), con la carta o la rejilla, y los botones debajo
function gachaPremio(sale) {
  const G = GPREMIO; gpLimpia();
  G.sale = sale; G.hecho = false; G.parts = []; G.destello = 0; G.vista = sale.length > 1 ? 'comun' : sale[0].it.r;
  G.mejor = sale.reduce((b, x, i) => (RAR_RANGO[x.it.r] > RAR_RANGO[sale[b].it.r] || (RAR_RANGO[x.it.r] === RAR_RANGO[sale[b].it.r] && x.nuevo && !sale[b].nuevo) ? i : b), 0);
  G.sel = G.mejor;
  const gr = E('gacha-result'), res = E('gacha-res'), cab = E('gacha-cab');
  gr.classList.toggle('gp-multi', sale.length > 1); gr.classList.remove('gp-listo');
  gr.dataset.rar = G.vista;
  res.innerHTML = ''; cab.innerHTML = '';
  if (sale.length === 1) {
    res.appendChild(gpCarta(sale[0], false));
    G.timers.push(setTimeout(() => gpExplota(gpFoco(), sale[0].it.r, true), 60));
    G.timers.push(setTimeout(gpTermina, 650));
  } else {
    const n = k => sale.filter(x => x.it.r === k).length, nuevos = sale.filter(x => x.nuevo).length;
    const PLURAL = { comun: '{n} Comunes', rara: '{n} Raras', epica: '{n} Épicas', legend: '{n} Legendarias' };      // «1 Rara · 3 Comunes»
    const resumen = ['legend', 'epica', 'rara', 'comun'].filter(n).map(k => `<span class="gp-r-${k}">${esc(n(k) === 1 ? '1 ' + tr(RAREZA_AR[k]) : tr(PLURAL[k], { n: n(k) }))}</span>`);
    if (nuevos) resumen.push(`<span class="gp-r-nuevo">${esc(nuevos === 1 ? tr('1 nueva') : tr('{n} nuevas', { n: nuevos }))}</span>`);
    cab.innerHTML = `<b class="ol">${esc(tr('TIRADA x{n}', { n: sale.length }))}</b><small>${resumen.join(' · ')}</small>`;
    // arriba, mientras se destapan, una cápsula grande que espera a la mejor; al final, la mejor en su carta
    const foco = document.createElement('div'); foco.className = 'gp-foco'; foco.id = 'gacha-foco'; res.appendChild(foco);
    const espera = arLienzo(120, 120, 'gp-espera'); arPinta(espera, (c, w) => GACHA_FX.util.capsula(c, w / 2, w / 2, w * 0.36, '#ffcb3d')); foco.appendChild(espera);
    const rej = document.createElement('div'); rej.className = 'gp-rejilla'; res.appendChild(rej);
    sale.forEach((x, i) => rej.appendChild(gpCasilla(x, i)));
    // se destapan en orden; la mejor, la última y con suspense
    const orden = sale.map((_, i) => i).filter(i => i !== G.mejor), paso = 170, suspense = RAR_RANGO[sale[G.mejor].it.r] >= 2 ? 900 : 450;
    orden.forEach((i, k) => G.timers.push(setTimeout(() => gpDestapa(i), 350 + k * paso)));
    const tMejor = 350 + orden.length * paso;
    G.timers.push(setTimeout(() => { const c = rej.children[G.mejor]; if (c) c.classList.add('tiembla'); E('gacha-foco').classList.add('tiembla'); if (RAR_RANGO[sale[G.mejor].it.r] >= 2) play('roll'); }, tMejor));
    G.timers.push(setTimeout(() => { gpDestapa(G.mejor); gpPonFoco(G.mejor); gpExplota(gpFoco(), sale[G.mejor].it.r, true); }, tMejor + suspense));
    G.timers.push(setTimeout(gpTermina, tMejor + suspense + 450));
  }
  gpBotones();
  gr.hidden = false;
  gpLienzo();
  if (!G.raf) { G.ultimo = performance.now(); G.raf = requestAnimationFrame(gpFotograma); }
}
function gpLimpia() { GPREMIO.timers.forEach(clearTimeout); GPREMIO.timers = []; }
// todo destapado: el foco con la mejor y los botones (tocar la capa durante la revelación lo adelanta)
function gpTermina() {
  const G = GPREMIO; if (G.hecho) return;
  gpLimpia(); G.hecho = true;
  if (G.sale.length > 1) { G.sale.forEach((_, i) => gpDestapa(i, true)); if (!E('gacha-foco').querySelector('.gp-carta')) gpPonFoco(G.mejor); }
  E('gacha-result').classList.add('gp-listo');
  GACHA_UI.ocupado = false; gachaPinta();
}

// la carta de una pieza: cinta con la rareza, la pieza en grande sobre su peana, nombre, categoría y el sello
function gpCarta(x, compacta) {
  const d = document.createElement('div'); d.className = 'gp-carta gp-' + x.it.r + (compacta ? ' compacta' : '');
  const cinta = document.createElement('div'); cinta.className = 'gp-cinta ol'; cinta.textContent = tr(RAREZA_AR[x.it.r]).toUpperCase(); d.appendChild(cinta);
  const peana = document.createElement('div'); peana.className = 'gp-peana';
  const px = compacta ? 92 : 150, k = arLienzo(px, px); arPinta(k, (c, w) => x.it.x(c, w)); peana.appendChild(k); d.appendChild(peana);
  const n = document.createElement('b'); n.className = 'gp-nombre ol'; n.textContent = tr(x.it.n); d.appendChild(n);
  const s = document.createElement('small'); s.className = 'gp-cat'; s.textContent = tr(arCat(x.cat).corto); d.appendChild(s);
  const sello = document.createElement('div'); sello.className = 'gp-sello ol ' + (x.nuevo || x.unidades ? 'nuevo' : 'repe');
  if (x.nuevo) sello.textContent = tr('¡NUEVO!');
  else if (x.unidades) sello.textContent = tr('+1 UNIDAD · TIENES {n}', { n: x.unidades });      // un mueble repetido de la CASA (muebles-unidades.js)
  else { sello.textContent = tr('REPETIDA +{n}', { n: x.devuelve }); sello.appendChild(iconoPeq(pintaGotas, 18)); }
  d.appendChild(sello);
  return d;
}
// una casilla de la rejilla: primero una cápsula cerrada; al destaparse, la pieza
function gpCasilla(x, i) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'gp-casilla gp-' + x.it.r + (i === GPREMIO.mejor ? ' mejor' : '') + (x.nuevo ? ' nuevo' : '');
  b.setAttribute('aria-label', tr(x.it.n) + ', ' + tr(RAREZA_AR[x.it.r]));
  const tapa = arLienzo(40, 40, 'gp-tapa'); arPinta(tapa, (c, w) => GACHA_FX.util.capsula(c, w / 2, w / 2, w * 0.4, GACHA_FX.util.BOLAS[i % 6])); b.appendChild(tapa);
  const cara = document.createElement('span'); cara.className = 'gp-cara';
  const k = arLienzo(46, 46); arPinta(k, (c, w) => x.it.x(c, w)); cara.appendChild(k);
  const n = document.createElement('small'); n.textContent = tr(x.it.n); cara.appendChild(n);
  if (x.nuevo) { const t = document.createElement('i'); t.className = 'ol'; t.textContent = tr('¡NUEVO!'); cara.appendChild(t); }
  else if (x.unidades) { const t = document.createElement('i'); t.className = 'ol'; t.textContent = '+1'; cara.appendChild(t); }
  b.appendChild(cara);
  b.onclick = () => { if (!b.classList.contains('abierta')) return; play('select'); gpPonFoco(i); };
  return b;
}
function gpDestapa(i, callado) {
  const c = E('gacha-res').querySelector('.gp-rejilla').children[i]; if (!c || c.classList.contains('abierta')) return;
  c.classList.remove('tiembla'); c.classList.add('abierta');
  const r = GPREMIO.sale[i].it.r, top = RAR_RANGO[r] >= 2;
  if (RAR_RANGO[r] > RAR_RANGO[GPREMIO.vista]) E('gacha-result').dataset.rar = GPREMIO.vista = r;      // los rayos toman el color de lo mejor que ha salido hasta ahora
  if (callado) return;
  play(top ? 'crown' : 'pop'); gpExplota(c, r, i === GPREMIO.mejor && top);
}
function gpPonFoco(i) {
  const G = GPREMIO, f = E('gacha-foco'); if (!f) return;
  G.sel = i; E('gacha-result').dataset.rar = G.sale[i].it.r; f.classList.remove('tiembla'); f.innerHTML = ''; f.appendChild(gpCarta(G.sale[i], true));
  E('gacha-res').querySelectorAll('.gp-casilla').forEach((c, k) => c.classList.toggle('sel', k === i));
  gpBotones();
}
// los botones: PONÉRMELO (o A MI ESCENARIO, si es un mueble o un escenario) de la pieza que se ve, y ¡VALE!
function gpBotones() {
  const G = GPREMIO, caja = E('gacha-botones'), x = G.sale && G.sale[G.sel];
  const viejo = caja.querySelector('.gp-accion'); if (viejo) viejo.remove();
  if (!x || !(x.nuevo || x.unidades) || (arCat(x.cat).conjuntos && !arCat(x.cat).sala) || arCat(x.cat).album) return;      // un paquete de pegatinas no se pone: ya sale en el chat
  const b = document.createElement('button'); b.type = 'button'; b.className = 'boton gp-accion';
  if (arCat(x.cat).sala) {      // un mueble o un escenario: a tu sala (escenario.js)
    b.textContent = tr('A MI ESCENARIO');
    b.onclick = () => { play('select'); clearInterval(_gachaReloj); E('gacha-result').hidden = true; if (x.cat === 'escenarios') { SAVE.escenario = Object.assign({}, SAVE.escenario || {}, { id: x.it.id }); guardaPartida(); fire('rf-abre-escenario'); } else fire('rf-abre-escenario', x.it.id); };
  } else {
    const puesto = armarioEstado().puesto[x.cat] === x.it.id;
    b.textContent = tr(puesto ? 'Puesto' : 'Ponérmelo'); b.disabled = puesto;
    b.onclick = () => { armarioEstado().puesto[x.cat] = x.it.id; guardaPartida(); play('crown'); b.disabled = true; b.textContent = tr('Puesto'); gpExplota(gpFoco(), x.it.r, false); };
  }
  caja.insertBefore(b, E('b-gacha-vale'));
}

/* ---------- el lienzo de detrás: rayos que giran, brillo y chispas ---------- */
const gpFoco = () => document.querySelector('#gacha-result .gp-peana, #gacha-result .gp-espera') || E('gacha-res');
function gpLienzo() {
  const cv = E('gacha-luz'), d = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  GPREMIO.d = d; GPREMIO.w = w; GPREMIO.h = h;
}
function gpCentro(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }
// una explosión de chispas (y confeti si es épica o legendaria) desde un elemento
function gpExplota(el, rar, grande) {
  if (!el) return;
  const [x, y] = gpCentro(el), [claro] = GACHA_COLOR[rar] || GACHA_COLOR.comun, top = RAR_RANGO[rar] >= 2, n = grande ? (rar === 'legend' ? 90 : 60) : top ? 26 : 12;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = (grande ? 260 : 150) * (0.35 + Math.random() * 0.75), conf = top && i % 2 === 0;
    GPREMIO.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (conf ? 120 : 0), vida: 0.7 + Math.random() * 0.7, max: 1.4, s: 2.5 + Math.random() * (grande ? 4 : 3),
      col: conf ? GP_CONF[i % GP_CONF.length] : i % 3 ? claro : '#fff6ea', tipo: conf ? 'confeti' : i % 4 === 0 ? 'estrella' : 'punto', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16 });
  }
  if (grande) GPREMIO.destello = top ? 0.85 : 0.45;
}
function gpEstrella(c, x, y, r, col, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  for (let i = 0; i < 8; i++) { const k = i % 2 ? r * 0.32 : r; c.lineTo(Math.cos(i * TAU / 8) * k, Math.sin(i * TAU / 8) * k); }
  c.closePath(); c.fillStyle = col; c.fill(); if (r > 5) { c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke(); }
  c.restore();
}
function gpFotograma(now) {
  const G = GPREMIO, gr = E('gacha-result');
  if (gr.hidden || E('p-gacha').hidden) { G.raf = 0; gpLimpia(); return; }
  const dt = Math.min(0.05, (now - G.ultimo) / 1000); G.ultimo = now;
  if (innerWidth !== G.w || innerHeight !== G.h) gpLienzo();
  const cv = E('gacha-luz'), c = cv.getContext('2d'), W = G.w, H = G.h, t = now / 1000;
  c.setTransform(G.d, 0, 0, G.d, 0, 0); c.clearRect(0, 0, W, H);
  const rar = G.hecho ? G.sale[G.sel].it.r : G.vista, [claro, oscuro] = GACHA_COLOR[rar] || GACHA_COLOR.comun, rango = RAR_RANGO[rar];
  const [fx, fy, fw] = gpCentro(gpFoco()), largo = Math.hypot(W, H);
  // dos capas de rayos que giran en sentidos contrarios, del color de la rareza, que se apagan hacia fuera
  for (const [n, giro, alfa, col, ancho] of [[16, 0.22, 0.30 + rango * 0.07, claro, 0.085], [11, -0.14, 0.18 + rango * 0.05, oscuro, 0.06]]) {
    const g = c.createRadialGradient(fx, fy, fw * 0.2, fx, fy, largo * 0.62); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(fx, fy); c.rotate(t * giro); c.globalAlpha = alfa; c.fillStyle = g; c.beginPath();
    for (let i = 0; i < n; i++) { const a = i * TAU / n; c.moveTo(0, 0); c.lineTo(Math.cos(a - ancho) * largo, Math.sin(a - ancho) * largo); c.lineTo(Math.cos(a + ancho) * largo, Math.sin(a + ancho) * largo); c.closePath(); }
    c.translate(-fx, -fy); c.fill(); c.restore();
  }
  // el brillo detrás de la pieza, que late
  const br = c.createRadialGradient(fx, fy, 0, fx, fy, fw * (1.25 + 0.08 * Math.sin(t * 3))); br.addColorStop(0, claro); br.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalAlpha = 0.55 + rango * 0.1; c.fillStyle = br; c.beginPath(); c.arc(fx, fy, fw * 1.4, 0, TAU); c.fill(); c.globalAlpha = 1;
  // la mejor de la rejilla brilla también donde está
  const mej = gr.querySelector('.gp-casilla.mejor.abierta');
  if (mej && G.sale.length > 1) { const [mx, my, mw] = gpCentro(mej), [mc] = GACHA_COLOR[G.sale[G.mejor].it.r]; const g2 = c.createRadialGradient(mx, my, 0, mx, my, mw); g2.addColorStop(0, mc); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.6; c.fillStyle = g2; c.fillRect(mx - mw, my - mw, mw * 2, mw * 2); c.globalAlpha = 1; }
  // destellos que aparecen y se apagan alrededor de la pieza (más cuanto mejor es)
  G.chispaT -= dt;
  if (G.chispaT <= 0) {
    G.chispaT = 0.16 - rango * 0.03;
    const a = Math.random() * TAU, rr = fw * (0.55 + Math.random() * 0.75);
    G.parts.push({ x: fx + Math.cos(a) * rr, y: fy + Math.sin(a) * rr, vx: 0, vy: -12, vida: 0.9, max: 0.9, s: 5 + Math.random() * 6, col: Math.random() < 0.5 ? '#fff6ea' : claro, tipo: 'brillo', rot: Math.random() });
    if (rango === 3 && Math.random() < 0.5) G.parts.push({ x: Math.random() * W, y: -10, vx: (Math.random() - 0.5) * 40, vy: 60, vida: 3, max: 3, s: 3 + Math.random() * 3, col: GP_CONF[Math.floor(Math.random() * 7)], tipo: 'confeti', rot: 0, vr: (Math.random() - 0.5) * 10 });
  }
  for (const p of G.parts) {
    p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.tipo === 'confeti') { p.vy += 300 * dt; p.vx *= 0.99; p.rot += p.vr * dt; } else if (p.tipo !== 'brillo') { p.vy += 140 * dt; p.vx *= 0.97; p.vy *= 0.97; }
    const a = Math.max(0, Math.min(1, p.vida / p.max * 1.6)); c.globalAlpha = a;
    if (p.tipo === 'brillo') { const k = Math.sin(Math.PI * (1 - p.vida / p.max)); gpEstrella(c, p.x, p.y, p.s * k, p.col, p.rot); }
    else if (p.tipo === 'estrella') gpEstrella(c, p.x, p.y, p.s * 1.4, p.col, p.rot += dt * 3);
    else if (p.tipo === 'confeti') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); c.restore(); }
    else { c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fillStyle = p.col; c.fill(); }
  }
  c.globalAlpha = 1; G.parts = G.parts.filter(p => p.vida > 0);
  if (G.destello > 0) { c.globalAlpha = G.destello; c.fillStyle = '#fff6ea'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; G.destello = Math.max(0, G.destello - dt * 3.2); }
  G.raf = requestAnimationFrame(gpFotograma);
}
function preparaGachaPremio() {
  // tocar la capa mientras se destapa lo enseña todo de golpe
  E('gacha-result').addEventListener('pointerdown', e => { if (!GPREMIO.hecho && !e.target.closest('button.boton')) gpTermina(); });
  addEventListener('resize', () => { if (!E('gacha-result').hidden) gpLienzo(); });
}

;
// Fans of Rouflage · LA CUENTA EN EL SERVIDOR (cliente, servidor/53-rouflage-cuenta.sql): Gotas, Acciones, la colección de disfraces, el pase, el diario, el gachapón y lo que
// llevas puesto viven en el servidor; aquí solo se ven. Cada acción (comprar, cobrar el diario, tirar…) la pide este archivo con una clave única y el servidor contesta con el
// estado completo, que sustituye lo de aquí. Así la misma cuenta en 2 dispositivos no pierde nada y lo que dices tener lo tienes de verdad.
// - Con servidor (cuenta activa y las funciones ya aplicadas): SAVE.gotas, acciones, pase, eco, diario, tienda, gacha y armario.tengo se ponen NO enumerables (no se guardan en
//   la partida local ni en la que sube core), y la última respuesta del servidor se guarda aparte (CACHE) para poder mirar sin conexión. Sin conexión no se compra, no se cobra
//   ni se tira; las partidas se apuntan en SAVE.rfCola y se mandan al volver (una cada 46 s: el servidor pide ese margen entre partidas).
// - Sin cuenta, con ?nube=0 o si el servidor aún no tiene las funciones: todo sigue como antes, en la partida local (RFS.activo() es false).
// - La primera vez que una cuenta entra, rf_estado le crea el perfil vacío: no se pasa ninguna partida local (la migración se cerró). Las acciones concretas están en servidor-economia.js.
'use strict';

const RFS = (() => {
  const CACHE = AJUSTES.guardado.replace('-partida', '-cuenta-cache'),      // rouflage-cuenta-cache (o …-alfa: la alfa guarda aparte, ajustes.js)
    CAMPOS = ['gotas', 'acciones', 'pase', 'eco', 'diario', 'tienda', 'gacha'];
  let activo = false, desfase = 0, ultimoPuesto = '', temporizador = 0, enviando = false, vaciandoCola = false;
  const nube = () => typeof CUENTA !== 'undefined' && CUENTA.activa;
  const sinFuncion = e => /Could not find|HTTP 404|PGRST202/i.test(String((e && e.message) || e));
  const clave = nombre => nombre + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  // lo que manda el servidor se queda también en la partida guardada: la web publicada (más antigua) comparte esa partida con la alfa y, si le
  // faltaba la colección (armario.tengo), se quedaba pillada al empezar partida. Al entrar con cuenta, el servidor lo vuelve a poner igual
  const oculta = (o, k, v) => { o[k] = v; };
  function leeCache() { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (_) { return null; } }
  // Un invitado que consigue su primer cosmético recibe, UNA sola vez, la invitación a guardar su cuenta (si desinstala el juego, lo pierde)
  let nColeccion = null;
  function avisaCuenta() {
    try {
      if (typeof CUENTA === 'undefined' || !CUENTA.invitado || typeof confirmBox !== 'function' || typeof pedirCuenta !== 'function' || localStorage.getItem('rouflage-aviso-cuenta')) return;
      localStorage.setItem('rouflage-aviso-cuenta', '1');
      setTimeout(() => confirmBox(tr('GUARDA TU PROGRESO'), tr('¡Ya tienes tu primer cosmético! Ahora juegas como invitado: si pierdes la instalación del juego, lo pierdes todo. Crea una cuenta con email o Google para tenerlo a salvo.'), tr('CREAR CUENTA'),
        () => pedirCuenta('Con una cuenta guardas tu progreso, juegas en otros aparatos y entras en el PvP.'), tr('MÁS TARDE')), 3500);
    } catch (_) { /* sin almacenamiento: no se avisa */ }
  }
  function aplica(est) {
    if (!est) return;
    try { localStorage.setItem(CACHE, JSON.stringify(est)); } catch (_) { /* sin guardar: no pasa nada */ }
    const a = armarioEstado(), e = est.estado || {};
    oculta(SAVE, 'gotas', est.gotas); oculta(SAVE, 'acciones', est.acciones);
    for (const k of ['pase', 'eco', 'diario', 'tienda', 'gacha']) oculta(SAVE, k, e[k]);
    if (e.gachaCasa) oculta(SAVE, 'gachaCasa', e.gachaCasa);      // la máquina CASA (servidor/96): su pity
    if (typeof misionesDelServidor === 'function') misionesDelServidor(e);
    if (typeof talentosDelServidor === 'function') talentosDelServidor(e);      // la experiencia de los talentos (talentos-datos.js)      // lo cobrado de misiones y logros (misiones.js)
    const antes = nColeccion; nColeccion = (est.coleccion || []).length;
    if (antes !== null && nColeccion > antes) avisaCuenta();      // el primer cosmético que consigue un invitado
    oculta(a, 'tengo', est.coleccion || []);
    oculta(a, 'unidades', est.unidades || {});      // los muebles que tienes más de una vez (servidor/96)
    if (typeof unidadesDelServidor === 'function') unidadesDelServidor(est);
    for (const k in e.puesto || {}) a.puesto[k] = e.puesto[k] === '' ? null : e.puesto[k];      // lo puesto en otro dispositivo
    ultimoPuesto = JSON.stringify(a.puesto);
    if (typeof ecoEstado === 'function') ecoEstado();
  }
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /faltan_gotas/.test(m) ? tr('Te faltan Gotas') : /faltan_acciones/.test(m) ? tr('No tienes bastantes Acciones') : /todavia_no/.test(m) ? tr('Todavía no toca. Aguanta un poco.')
      : /ya_la_tienes/.test(m) ? tr('Eso ya es tuyo') : /compras_cerradas/.test(m) ? tr('Las compras con euros solo están en la app de Android') : e && e.estado >= 400 ? tr('El servidor ha dado un error y ya queda apuntado') : tr('Necesitas conexión para esto');
  };
  // una acción del servidor: manda la petición con su clave y aplica el estado que contesta
  async function llama(nombre, args) {
    if (!activo) throw new Error('sin_servidor');
    const est = await CUENTA.rpc(nombre, Object.assign({ p_clave: clave(nombre) }, args || {}));
    aplica(est); return est;
  }
  function error(e) {
    play('deny'); avisa(errorTexto(e), 'malo');
    // si el servidor dice que falta saldo, el de aquí estaba viejo (un reembolso, otra sesión…): se recarga para que el contador lo enseñe
    if (/faltan_(gotas|acciones)/.test(String((e && e.message) || e))) refresca().then(() => { const t = E('p-tienda'); if (t && !t.hidden && typeof tiendaPinta === 'function') tiendaPinta(); }).catch(() => {});
  }
  // el reloj del servidor frente al de aquí (para las tiradas gratis)
  async function relojes() {
    try { const g = await CUENTA.rpc('rf_gacha_gratis_estado', {}); desfase = g.ahora - Date.now(); } catch (_) { /* se queda el de antes */ }
  }
  async function arranca() {
    if (!nube() || typeof CUENTA.rpc !== 'function') return;
    const cache = leeCache();
    try {
      let est = await Promise.race([CUENTA.rpc('rf_estado', {}), new Promise((_, no) => setTimeout(() => no(new Error('tarda')), 6000))]);
      activo = true; aplica(est); guardaPartida(); relojes(); vaciaCola(); if (SAVE.rfDiarioCola && SAVE.rfDiarioCola.length && typeof diarioCola === 'function') diarioCola().envia();      // guardado al momento: la web publicada lee esta misma partida
    } catch (e) {
      if (sinFuncion(e)) return;                                                       // el servidor aún no lo tiene: sigue la partida local
      if (cache) { try { activo = true; aplica(cache); } catch (_) { activo = false; } }      // sin conexión: lo último que se supo (y si la copia está rota, la partida local)
    }
  }
  // lo que llevas puesto se sube un momento después de cambiarlo (guardaPartida avisa)
  function alGuardar() {
    if (!activo) return;
    const p = JSON.stringify(armarioEstado().puesto); if (p === ultimoPuesto) return;
    clearTimeout(temporizador);
    temporizador = setTimeout(async () => {
      try { const est = await CUENTA.rpc('rf_poner', { p_puesto: Object.fromEntries(Object.entries(armarioEstado().puesto).map(([k, v]) => [k, v || ''])) }); aplica(est); } catch (_) { /* se reintenta en el próximo cambio */ }
    }, 1500);
  }
  // antes de buscar partida online: lo puesto llega ya al servidor (la ropa que ven los demás sale de ahí)
  function ponerYa() {
    if (!activo) return;
    clearTimeout(temporizador);
    const p = JSON.stringify(armarioEstado().puesto); if (p === ultimoPuesto) return;
    CUENTA.rpc('rf_poner', { p_puesto: Object.fromEntries(Object.entries(armarioEstado().puesto).map(([k, v]) => [k, v || ''])) }).then(aplica).catch(() => { /* se reintenta en el próximo cambio */ });
  }
  // al acabar una partida: Gotas y experiencia (con el margen entre partidas, si no hay red se apuntan y se mandan después)
  function partida(victoria, linea) {
    const cola = SAVE.rfCola = SAVE.rfCola || [];
    cola.push({ k: clave('partida'), v: !!victoria, l: !!linea }); guardaPartida(); vaciaCola();
  }
  async function vaciaCola() {
    if (!activo || vaciandoCola) return; vaciandoCola = true;
    try {
      while (SAVE.rfCola && SAVE.rfCola.length) {
        const p = SAVE.rfCola[0];
        let est;
        try { est = await CUENTA.rpc('rf_partida', { p_clave: p.k, p_victoria: p.v, p_linea: p.l }); }
        catch (e) { if (/repetida/.test(String(e && e.message))) { SAVE.rfCola.shift(); guardaPartida(); continue; } throw e; }
        SAVE.rfCola.shift(); guardaPartida(); aplica(est);
        const g = est.ganado || {};
        if (g.subio) { const n = (g.piezas || []).map(k => { const [c, i] = k.split(':'), it = arItem(c, i); return it ? tr(it.n) : ''; }).filter(Boolean); avisa(tr('¡Pase: nivel {n}!', { n: g.nivel }) + (n.length ? ' ' + n.join(', ') : ''), 'bueno'); }
        if (SAVE.rfCola.length) await new Promise(r => setTimeout(r, 46000));
      }
    } catch (_) { /* sin red: se reintenta al volver */ }
    vaciandoCola = false;
  }
  window.addEventListener('online', () => { vaciaCola(); });
  document.addEventListener('visibilitychange', async () => {      // al volver a la pestaña: lo que hiciste en otro dispositivo
    if (document.hidden || !activo || enviando) return;
    refresca();
  });
  // vuelve a pedir el estado al servidor (al volver a la pestaña; tras una compra de Google Play, servidor-economia.js)
  async function refresca() {
    if (!activo || enviando) return;
    try { aplica(await CUENTA.rpc('rf_estado', {})); relojes(); if (typeof refrescaHud === 'function') refrescaHud(true); } catch (_) { /* sin red */ }
  }
  return { arranca, llama, error, errorTexto, aplica, alGuardar, ponerYa, partida, vaciaCola, refresca, activo: () => activo, desfase: () => desfase, relojes,
    reinicia: async () => { if (activo) await CUENTA.rpc('rf_reiniciar', {}); try { localStorage.removeItem(CACHE); } catch (_) { /* nada */ } },
    // tras resetear la cuenta de un probador (servidor-economia.js): desde aquí no se manda ni se guarda nada más hasta recargar, y se tira la
    // última respuesta guardada. Devuelve su clave para que core la borre otra vez al arrancar
    olvida: () => { activo = false; clearTimeout(temporizador); try { localStorage.removeItem(CACHE); } catch (_) { /* sin almacén: nada que tirar */ } return CACHE; } };
})();

;
// Fans of Rouflage · LA ECONOMÍA CON SERVIDOR: lo que hacen en servidor (servidor.js) las acciones de economia.js, diario.js, tienda.js, armario.js y gacha-pantalla.js.
// Cada una de esas funciones empieza con «if (RFS.activo()) return xServidor(...)»; sin servidor siguen con su versión local de siempre. Aquí solo se pide y se enseña:
// los precios, los topes y el reparto los pone el servidor (servidor/53-rouflage-cuenta.sql, cifras en servidor/datos/rouflage.sql). Va después de gacha-pantalla.js.
'use strict';

const nombrePieza = k => { const [c, i] = String(k).split(':'), it = arItem(c, i); return it ? tr(it.n) : k; };

// el final de una partida: enseña lo que dará (con las mismas cuentas que el servidor) y lo manda; la cartera la pone la respuesta del servidor
function economiaPartidaServidor(r) {
  if (!armarioVisible() || !J.yo) return;
  // ×2 solo en BUSCAR PARTIDA (las salas con amigos y contra bots se pueden llenar de bots)
  const linea = J.pvp && !(RFP.info && RFP.info.privada), e = SAVE.eco || {}, hoyGotas = e.dia === gachaMadrid().fecha ? e.gotasHoy || 0 : 0;
  const quiere = (ECO.gotas + (r.victoria ? ECO.gotasGanar : 0)) * (linea ? ECO.linea : 1), gotas = Math.max(0, Math.min(quiere, ECO.topeDia - hoyGotas));
  const xp = Math.round((ECO.xp + (r.victoria ? ECO.xpGanar : 0)) * (linea ? ECO.xpLinea : 1)), nivel = Math.min(ECO.niveles, 1 + Math.floor((ecoEstado().xp + xp) / ECO.xpNivel));
  r.filas.push([tr('Gotas'), gotas ? '+' + gotas : tr('tope de hoy')]);
  r.filas.push([tr('Pase de temporada'), tr('nivel {n}', { n: nivel }) + ' (+' + xp + ' XP)']);
  RFS.partida(r.victoria, linea);
}
// (el premio diario ya no se espera al servidor: se da al momento y el cobro va por la cola sin conexión; diario.js)
// comprar una pieza en el armario con la moneda elegida: rf_comprar_con (servidor/65-*.sql) cobra el precio de los datos del juego, no el del cliente.
// Devuelve una promesa con true si se ha comprado (la ventana de confirmar se cierra entonces)
async function arCompraServidor(cat, it, moneda) {
  const otra = muebleOtraMas(cat, it), pr = arPrecio(it); if (!pr || (arTiene(cat.id, it) && !otra) || !(moneda in pr)) return false;
  if (SAVE[moneda] < pr[moneda]) { play('deny'); avisa(moneda === 'gotas' ? tr('Te faltan gotas: juega partidas y recoge el premio diario') : tr('No tienes bastantes Acciones'), 'malo'); return false; }
  try {
    const pieza = cat.id + ':' + it.id, deAntes = moneda === 'gotas' ? it.de === 'gotas' : it.de === 'tienda' && !pr.gacha;      // lo que ya vendía rf_comprar
    try { await RFS.llama('rf_comprar_con', { p_pieza: pieza, p_moneda: moneda }); }
    catch (e) { if (deAntes && /Could not find|PGRST202/i.test(String((e && e.message) || e))) await RFS.llama('rf_comprar', { p_pieza: pieza }); else throw e; }   // servidor sin el 65 todavía
    if (!cat.conjuntos && !arMira(cat)) armarioEstado().puesto[cat.id] = it.id;
    guardaPartida(); play('crown'); avisa(otra ? tr('{n}: ya tienes {u}', { n: tr(it.n), u: muebleUnidades(it.id) }) : tr('¡{n} es tuyo!', { n: tr(it.n) }), 'bueno'); arPintaTodo();
    return true;
  } catch (e) { RFS.error(e); return false; }
}
// la tienda: paquetes de Acciones y pack de inicio (de prueba), y Acciones a cambio de Gotas
async function tiendaServidor(tipo, idx, texto) {
  if (tipo !== 'canje') return MONEDAS.recomiendaCuenta(() => tiendaServidorHecha(tipo, idx, texto));
  return tiendaServidorHecha(tipo, idx, texto);
}
async function tiendaServidorHecha(tipo, idx, texto) {
  try {
    if (tipo === 'canje') { await RFS.llama('rf_cambiar', { p_idx: idx }); play('crown'); avisa(tr('+{n} Acciones', { n: TIENDA.canje[idx].n }), 'bueno'); }
    else { await RFS.llama('rf_tienda_prueba', { p_tipo: tipo, p_idx: idx }); play('crown'); avisa(tr('¡Comprado! {c}', { c: texto }), 'bueno'); }
    tiendaPinta(); tiendaSigueCompra();
  } catch (e) { RFS.error(e); }
}
async function pasePremiumServidor() {
  if (ecoEstado().premium) return;
  if (SAVE.acciones < ECO.premium) { play('deny'); avisa(tr('No tienes bastantes Acciones para el pase premium'), 'malo'); abreTienda('pase'); return; }
  try {
    const est = await RFS.llama('rf_pase_premium'), g = est.ganado || {}, n = (g.piezas || []).map(nombrePieza);
    play('crown'); avisa(tr('¡Pase premium activado!') + (n.length ? ' ' + n.join(', ') : ''), 'bueno'); pasePinta(); if (!E('p-tienda').hidden) tiendaPinta();
  } catch (e) { RFS.error(e); }
}
// el gachapón: tira el servidor. Devuelve una promesa con lo mismo que gachaTira
// las dos máquinas (servidor/96): rf_gacha_tirar2 y rf_gacha_gratis2 (solo la de ropa). Lo que el juego no conozca (una pieza más nueva) no se enseña
async function gachaTiraServidor(n, gratis, maq = 'ropa') {
  const est = gratis ? await RFS.llama('rf_gacha_gratis2', { p_tipo: gratis }) : await RFS.llama('rf_gacha_tirar2', { p_n: n, p_maq: maq });
  return est.sale.map(s => { const [cat, id] = s.pieza.split(':'); return { cat, it: arItem(cat, id), nuevo: s.nuevo, devuelve: s.devuelve, unidades: s.unidades }; }).filter(x => x.it);
}
// una compra con dinero real (Google Play, core/js/sistema/pagos.js) la entrega el servidor (servidor/91): aquí solo se vuelve a pedir el estado y se repinta la tienda
// (también una compra de probador, que no cobra: ADR 146)
const tiendaAlDia = () => { const t = E('p-tienda'); if (t && !t.hidden) { tiendaPinta(); tiendaSigueCompra(); } };
if (typeof hook === 'function') hook('compra', () => { if (!RFS.activo()) return; RFS.refresca().then(tiendaAlDia); });
// LA CUENTA DE PROBADOR (rol alfa, ADR 146; core/js/sistema/probador.js; qué toca cada cosa lo dice RF.Probador, dominio/probador.js)
// · el regalo de Acciones del panel DEV: el servidor devuelve el estado de la cuenta y se aplica como cualquier otra respuesta suya
function probadorRegalo(estado) {
  if (!RFS.activo() || !RF.Probador.esEstado(estado)) return 'Rouflage no está hablando con el servidor en esta página (sin cuenta o con el servidor apagado)';   // core lo dice en el panel DEV
  RFS.aplica(estado); guardaPartida();
  if (typeof refrescaHud === 'function') refrescaHud(true);
  tiendaAlDia();
}
// · el reseteo: con el servidor ya reseteado y antes de recargar, se deja de hablar con él, se tira su última respuesta y se limpia la partida
//   de aquí (lo pendiente de mandar incluido); se guarda ya limpia para que sea esa la que suba core
function probadorReseteo(que, lugar) {
  lugar.olvida(RFS.olvida());
  RF.Probador.limpia(SAVE, que);
  for (const k of RF.Probador.claves(que)) lugar.olvida(k);
  guardaPartida();
}
if (typeof hook === 'function') { hook('probador-regalo', probadorRegalo); hook('probador-reseteo', probadorReseteo); }

;
// Fans of Rouflage · ARMARIO (confirmar la compra): la ventana que sale al pulsar COMPRAR. Enseña la pieza en grande sobre su peana, con su
// rareza (lo que se lleva en el cuerpo, puesto en tu galleta: es el PROBAR de la tienda), y cómo pagar: lo de la TIENDA solo con Acciones y
// lo de Gotas (escenarios y muebles) con Gotas o con Acciones, a elegir (RF.Escaparate.monedas, ADR 052). Debajo de las Acciones, en
// pequeño, lo que son en euros (lo piden las autoridades europeas de consumo: el dinero real, antes de pagar). Nada se cobra hasta
// CONFIRMAR; CANCELAR, tocar fuera o Escape la cierran. Si no te llega, CAMBIAR GOTAS y COMPRAR ACCIONES llevan a la pestaña ACCIONES de la
// tienda, y al tenerlas se vuelve a abrir esta ventana (tiendaSigueCompra, tienda.js).
// La compra la hace arCompra(cat, it, moneda) (economia.js, o el servidor: servidor-economia.js). Los precios, arPrecio. Estilo: estilo-compra.css.
'use strict';

const AR_COMPRA = { cat: null, it: null, moneda: null, raf: 0, ocupado: false };

// la ventana: se crea la primera vez que hace falta, colgando del body (por encima de todo, como el premio del gachapón)
function arCompraCaja() {
  let v = E('ar-compra'); if (v) return v;
  v = document.createElement('div'); v.id = 'ar-compra'; v.className = 'ar-compra'; v.hidden = true;
  v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-labelledby', 'ac-nombre');
  v.innerHTML = `<div class="ac-caja">
    <div class="ac-carta"><span class="ac-cinta" id="ac-rareza"></span><div class="ac-peana" id="ac-peana"></div><b class="ac-nombre" id="ac-nombre"></b><span class="ac-cat" id="ac-cat"></span></div>
    <div class="ac-lado">
      <p class="ac-pregunta ol" id="ac-pregunta"></p>
      <div class="ac-pagos" role="radiogroup" id="ac-pagos"></div>
      <p class="ac-nota" id="ac-nota"></p>
      <div class="ac-falta" id="ac-falta" hidden><button type="button" class="boton" id="b-ac-cambiar"></button><button type="button" class="boton" id="b-ac-acciones"></button></div>
      <div class="ac-botones"><button type="button" class="boton gris" id="b-ac-cancelar"></button><button type="button" class="boton verde" id="b-ac-confirmar"></button></div>
    </div>
  </div>`;
  document.body.appendChild(v);
  const pg = arLienzo(150, 150, 'ac-pieza'); pg.id = 'ac-pieza'; v.querySelector('#ac-peana').appendChild(pg);
  v.addEventListener('pointerdown', e => { if (e.target === v) arCompraCierra(); });      // tocar fuera = cancelar
  E('b-ac-cancelar').onclick = () => arCompraCierra();
  return v;
}
// abre la ventana para comprar esta pieza (la llama el botón COMPRAR del armario: arPintaCompra)
function arPideCompra(cat, it) {
  const pr = arPrecio(it); if (!pr || (arTiene(cat.id, it) && !muebleOtraMas(cat, it))) return;
  ecoEstado();
  REPORTE.suceso('compra', { donde: 'armario', cat: cat.id, item: it.id });
  const v = arCompraCaja();
  Object.assign(AR_COMPRA, { cat, it, ocupado: false, moneda: RF.Escaparate.monedas(it).find(m => SAVE[m] >= pr[m]) || null });      // de entrada, lo ganado jugando
  v.dataset.rar = it.r;
  E('ac-rareza').textContent = tr(RAREZA_AR[it.r]).toUpperCase();
  E('ac-nombre').textContent = tr(it.n);
  E('ac-cat').textContent = tr(cat.corto);
  E('ac-pregunta').textContent = RF.Escaparate.monedas(it).length > 1 ? tr('¿Cómo quieres pagar?') : tr('Se paga con Acciones');
  E('ac-nota').textContent = pr.gacha ? tr('También sale en el gachapón. Elegirla tú, sin azar, cuesta un poco más.') : '';
  E('ac-nota').hidden = !pr.gacha;
  E('b-ac-cancelar').textContent = tr('CANCELAR');
  arCompraPinta();
  v.hidden = false; v.classList.remove('entra'); void v.offsetWidth; v.classList.add('entra');
  arCompraAnima();
  document.addEventListener('keydown', arCompraTecla, true);
  play('select');
  const foco = v.querySelector('.ac-pago.elegido') || E('b-ac-cancelar'); try { foco.focus({ preventScroll: true }); } catch (_) { /* nada */ }
}
// los dos botones de pago y el de confirmar, según lo que tienes y lo que has elegido
function arCompraPinta() {
  const { it } = AR_COMPRA, pr = arPrecio(it), caja = E('ac-pagos'); caja.innerHTML = '';
  const pago = (moneda, dibuja, titulo, precio, tengo, letra) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ac-pago ' + moneda; b.setAttribute('role', 'radio');
    const llega = tengo >= precio, elegido = AR_COMPRA.moneda === moneda;
    b.disabled = !llega || AR_COMPRA.ocupado; b.classList.toggle('elegido', elegido); b.setAttribute('aria-checked', String(elegido));
    b.innerHTML = '<span class="ac-pago-tit"></span><span class="ac-precio"><b></b><i></i></span><small class="ac-tengo"></small>';
    b.querySelector('.ac-pago-tit').textContent = titulo;
    b.querySelector('.ac-precio').prepend(iconoPeq(dibuja, 28));
    b.querySelector('.ac-precio b').textContent = precio;
    b.querySelector('.ac-precio i').textContent = tr(moneda === 'gotas' ? 'Gotas' : 'Acciones');
    const t = b.querySelector('.ac-tengo'); t.textContent = llega ? tr('Tienes {n}', { n: tengo }) : tr('Te faltan {n} {m}', { n: precio - tengo, m: tr(moneda === 'gotas' ? 'Gotas' : 'Acciones') });
    t.classList.toggle('falta', !llega);
    if (letra) { const s = document.createElement('small'); s.className = 'ac-euros'; s.textContent = letra; b.appendChild(s); }
    b.onclick = () => { if (b.disabled) return; play('tick'); AR_COMPRA.moneda = moneda; arCompraPinta(); };
    caja.appendChild(b);
  };
  const monedas = RF.Escaparate.monedas(it);
  caja.classList.toggle('una', monedas.length === 1);
  if (monedas.includes('gotas')) pago('gotas', pintaGotas, tr('PAGAR CON GOTAS'), pr.gotas, SAVE.gotas, '');
  pago('acciones', pintaAcciones, tr('PAGAR CON ACCIONES'), pr.acciones, SAVE.acciones, tr('≈ {e} € en dinero real', { e: arEuros(pr.acciones) }));
  const ok = E('b-ac-confirmar'), ninguna = !monedas.some(m => SAVE[m] >= pr[m]);
  ok.textContent = AR_COMPRA.ocupado ? tr('COMPRANDO…') : tr('CONFIRMAR');
  ok.disabled = AR_COMPRA.ocupado || !AR_COMPRA.moneda;
  ok.hidden = ninguna; ok.onclick = arCompraConfirma;
  arCompraPintaFalta(ninguna);
}
// si no te llega: dos botones que llevan a la pestaña ACCIONES de la tienda (al cambio de Gotas o a los paquetes con euros)
function arCompraPintaFalta(ninguna) {
  const fila = E('ac-falta'); fila.hidden = !ninguna; if (!ninguna) return;
  E('b-ac-cambiar').textContent = tr('CAMBIAR GOTAS'); E('b-ac-cambiar').onclick = () => arCompraAlaTienda('tienda-gotas');
  E('b-ac-acciones').textContent = tr('COMPRAR ACCIONES'); E('b-ac-acciones').onclick = () => arCompraAlaTienda('tienda-acciones');
}
function arCompraAlaTienda(seccion) {
  const pendiente = { cat: AR_COMPRA.cat, it: AR_COMPRA.it };
  arCompraCierra(true);
  if (!E('p-tienda').hidden) { play('select'); TIENDA.pendiente = pendiente; TIENDA.pestana = 'acc'; tiendaPinta(); }
  else { const desde = typeof MIESC !== 'undefined' && MIESC.abierto ? 'escenario' : 'titulo'; if (desde === 'escenario') fire('rf-deja-escenario'); abreTienda(desde, { pestana: 'acc', pendiente }); }
  const s = E(seccion); if (seccion === 'tienda-gotas') E('tienda-lista').scrollTop = 0; else if (s && s.previousElementSibling) s.previousElementSibling.scrollIntoView({ block: 'start' });      // el cambio va arriba, con el aviso de lo que falta
}
async function arCompraConfirma() {
  const { cat, it, moneda } = AR_COMPRA; if (!moneda || AR_COMPRA.ocupado) return;
  AR_COMPRA.ocupado = true; arCompraPinta();
  let hecho = false;
  try { hecho = await arCompra(cat, it, moneda); } finally { AR_COMPRA.ocupado = false; }
  if (hecho) arCompraCierra(true);
  else if (!E('ar-compra').hidden) { if (!arPrecio(it) || (arTiene(cat.id, it) && !muebleOtraMas(cat, it))) arCompraCierra(true); else { if (SAVE[moneda] < arPrecio(it)[moneda]) AR_COMPRA.moneda = null; arCompraPinta(); } }
}
function arCompraCierra(callado) {
  const v = E('ar-compra'); if (!v || v.hidden || AR_COMPRA.ocupado) return;
  v.hidden = true; cancelAnimationFrame(AR_COMPRA.raf); AR_COMPRA.raf = 0;
  document.removeEventListener('keydown', arCompraTecla, true);
  if (!callado) play('select');
  const b = E('b-ar-comprar'); if (b && !b.hidden) try { b.focus({ preventScroll: true }); } catch (_) { /* nada */ }
}
function arCompraTecla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); arCompraCierra(); } }
// la pieza en grande: los fantasmas y las mascotas se mueven (como en el armario); lo demás se pinta una vez
function arCompraAnima() {
  cancelAnimationFrame(AR_COMPRA.raf); AR_COMPRA.raf = 0;
  const { cat, it } = AR_COMPRA, k = E('ac-pieza');
  if (cat.cuerpo || cat.conjuntos) { arPinta(k, (c, w, h) => ARD.vestida(c, w, h * .93, Object.assign({ esc: h / 92 }, ropaDe({ cat: cat.id, it })))); return; }      // puesta en tu galleta
  arPinta(k, (c, w) => it.x(c, w));
  if (!['fantasma', 'mascotas'].includes(cat.id)) return;
  const paso = ahora => { if (E('ar-compra').hidden) { AR_COMPRA.raf = 0; return; } arPinta(k, (c, w) => it.x(c, w, ahora / 1000)); AR_COMPRA.raf = requestAnimationFrame(paso); };
  AR_COMPRA.raf = requestAnimationFrame(paso);
}

;
// Fans of Rouflage · REINICIO TOTAL (solo rol alfa): en Opciones, un botón que borra todo el progreso y las compras de esta cuenta en Rouflage (armario, gotas, acciones,
// pase, diario, tutoriales…) para poder probar las compras desde cero. Solo lo ven las cuentas con el rol «alfa» (o el modo desarrollo). Sube la partida vacía a la nube
// antes de recargar, para que no vuelva. Lo del servidor (puntos del PvP) no se toca.
'use strict';

const REINICIO = { alfa: null };      // null: sin comprobar · true/false: lo que dijo el servidor
function reinicioMuestra(si) { const b = E('b-reinicio'); if (b) b.hidden = !si; }
// al abrir Opciones: el botón sale si la cuenta tiene el rol alfa (se pregunta una vez por sesión)
function reinicioRevisa() {
  if (NUCLEO.desarrollo) return reinicioMuestra(true);
  if (REINICIO.alfa !== null) return reinicioMuestra(REINICIO.alfa);
  reinicioMuestra(false);
  if (typeof CUENTA === 'undefined' || !CUENTA.activa) return;
  CUENTA.roles.refrescar(['alfa']).then(() => { REINICIO.alfa = CUENTA.roles.tiene('alfa'); reinicioMuestra(REINICIO.alfa); });   // sin red vale lo recordado
}
function reinicioPregunta() {
  play('select');
  confirmBox(tr('¿BORRAR TODO?'), tr('Se borra TODO tu progreso y tus compras de Rouflage (armario, Gotas, Acciones, pase, diario…), aquí y en tu cuenta. No se puede deshacer. Solo para probar desde cero.'), tr('BORRAR TODO'), reinicioHaz);
}
async function reinicioHaz() {
  try { await RFS.reinicia(); } catch (_) { /* sin permiso o sin red: se sigue */ }
  for (const k of Object.keys(SAVE)) delete SAVE[k];
  guardaPartida();
  try { if (typeof CUENTA !== 'undefined' && CUENTA.activa) await CUENTA.sincronizar(false); } catch (_) { /* se recarga igual */ }
  location.reload();
}
function preparaReinicio() { E('b-reinicio').onclick = reinicioPregunta; }

;
// Fans of Rouflage · MI ESCENARIO (las formas): el plano de cada escenario, del tamaño de los mapas del juego (42 × 30 letras de 2 × 2
// casillas: 1680 × 1200). A es la sala principal (el suelo y la pared del escenario elegido), B la segunda sala y C los pasillos y las
// puertas (ESCENARIOS de escenario-datos.js dice qué suelo y qué pared lleva cada letra); # es muro. La primera sala (arriba a la
// izquierda, desde ESC_ORIGEN) es donde caen los muebles de la sala pequeña de antes; `armario` es dónde está el armario (sus pies) y
// `salida`, dónde apareces. Lo lee escenario-mundo.js.
'use strict';

const ESC_ORIGEN = [80, 80];      // la esquina de arriba a la izquierda del suelo de la primera sala, en todas las formas

const FORMAS_ESC = {
  oficina: { armario: [600, 116], salida: [330, 330], plano: `
##########################################
##########################################
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAACCBBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAACCBBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBBCCAAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBBCCAAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
##AAAAAAAAAAAAAA##BBBBBBBBBB##AAAAAAAAAA##
#######CC############CC##########CC#######
#######CC############CC##########CC#######
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
#####CC################CC###########CC####
#####CC################CC###########CC####
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAA##BBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAA##BBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAA##BBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAA##BBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAACCBBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAACCBBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAA##BBBB##
##BBBBBBBBBBBB##AAAAAAAAAAAAAAAAAA##BBBB##
##########################################
##########################################
` },
  nave: { armario: [600, 116], salida: [330, 330], plano: `
##########################################
##########################################
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##BBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##BBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAACCBBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAACCBBBBBBBB##
##AAAAAAA##AAAAAA##AAAAAAAAAAA##BBBBBBBB##
##AAAAAAA##AAAAAA##AAAAAAAAAAA##BBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##BBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAA##AAAA############
##AAAAAAAAAAAAAAAAAAAAAA##AAAA############
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##BBBBBBBB##
##AAAAAAA##AAAAAA##AAAAAAAAAAA##BBBBBBBB##
##AAAAAAA##AAAAAA##AAAAAAAAAAA##BBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAACCBBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAACCBBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##BBBBBBBB##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##BBBBBBBB##
######CC##############CC###########CC#####
######CC##############CC###########CC#####
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
########CC##################CC############
########CC##################CC############
##BBBBBBBBBBBBBB##AAAAAAAAAAAAAAAAAAAAAA##
##BBBBBBBBBBBBBB##AAAAAAAAAAAAAAAAAAAAAA##
##BBBBBBBBBBBBBB##AAAAAAAAAAAAAAAAAAAAAA##
##########################################
##########################################
` },
  jardin: { armario: [470, 116], salida: [300, 330], plano: `
##########################################
##########################################
##AAAAAAAAAAACCAAAAAAAAAAAAA##BBBBBBBBBB##
##AAAAAAAAAAACCAAAAAAAAAAAAA##BBBBBBBBBB##
##AAAAAAAAAAACCAAAABBBBBBBAA##BBBBBBBBBB##
##AAAAAAAAAAACCAAAABBBBBBBAACCBBBBBBBBBB##
##AAAAAAAAAAACCAAAABBBBBBBAACCBBBBBBBBBB##
##AAAAAAAAAAACCAAAABBBBBBBAA##BBBBBBBBBB##
##AAAAAAAAAAACCAAAAAAAAAAAAA##BBBBBBBBBB##
##CCCCCCCCCCCCCCCCCCCCCCCCCC##BBBBBBBBBB##
##CCCCCCCCCCCCCCCCCCCCCCCCCC##############
##AAAAAAAAAAACCAAAAAAAAAAAAA##############
##AABBBBBBAAACCAAAAAAAAAAAAA##AAAAAAAAAA##
##AABBBBBBAAACCAAAAAAAAAAAAA##AAAAAAAAAA##
##AABBBBBBAAACCAAAAABBBBBBAA##AAAAAAAAAA##
##AABBBBBBAAACCAAAAABBBBBBAACCAAAAAAAAAA##
##AABBBBBBAAACCAAAAABBBBBBAACCAAAAAAAAAA##
##AAAAAAAAAAACCAAAAABBBBBBAA##AAAAAAAAAA##
##AAAAAAAAAAACCAAAAAAAAAAAAA##AAAAAAAAAA##
##AAAAAAAAAAACCAAAAAAAAAAAAA##AAAAAAAAAA##
######CCCCCCCCCCCCCCCCCC######AAAAAAAAAA##
######CCCCCCCCCCCCCCCCCC######AAAAAAAAAA##
##AAAAAAAAAAAAAAAAAAAAAAAAAA##AAAAAAAAAA##
##AAAAAAAAAAAAAAABBBBBBBBAAA##AAAAAAAAAA##
##AAAAAAAAAAAAAAABBBBBBBBAAA##AAAAAAAAAA##
##AAAAAAAAAAAAAAABBBBBBBBAAA##AAAAAAAAAA##
##AAAAAAAAAAAAAAAAAAAAAAAAAA##AAAAAAAAAA##
##AAAAAAAAAAAAAAAAAAAAAAAAAA##AAAAAAAAAA##
##########################################
##########################################
` },
  hotel: { armario: [560, 116], salida: [330, 320], plano: `
##########################################
##########################################
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
##AAAAAAAAAAAAA##AAAAAAAAAA##BBBBBBBBBBB##
#######CC############CC##########CC#######
#######CC############CC##########CC#######
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
##CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC##
#####CC###########CC############CC########
#####CC###########CC############CC########
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##BBBBBBBBB##AAAAAAAAAAAA##AAAAAAAAAAAAA##
##########################################
##########################################
` },
  laberinto: { armario: [520, 116], salida: [300, 330], plano: `
##########################################
##########################################
##AAAAAAAAAAAA##AAAAAAAAAAAAAAAABBBBBBBB##
##AAAAAAAAAAAA##AAAAAAAAAAAAAAAABBBBBBBB##
##AAAAAAAAAAAA##AAAAAA######AA##BBBBBBBB##
##AAAAAAAAAAAA##AAAAAA######AA##AAAAAAAA##
##AAAAAAAAAAAA##AA##AAAAAAAAAA##AAAAAAAA##
##AAAAAAAAAAAA##AA##AAAAAAAAAA##AA####AA##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA####AA##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA##
##AAAAAAAAAAAAAAAAAAAA##AA######AAAAAAAA##
##AAAAAAAAAAAA##AAAAAA##AA######AAAAAAAA##
##AAAAAAAAAAAA##AAAAAA##AAAAAAAAAAAAAAAA##
##AAAAAAAAAAAA##AAAAAA##BBBBBAAAAAAA######
##AAAAAAAAAAAA##AAAAAA##BBBBBA##AAAA######
##########AAAA##AAAAAA##BBBBBA##AAAAAAAA##
##########AAAAAAAAAAAAAABBBBBA##AAAAAAAA##
##AAAAAAAAAAAAAAAAAAAAAAAAAAAA##AAAAAAAA##
##AAAAAAAAAAAAAAAA########AAAA##AAAAAAAA##
##AAAAAAAA######AA########AAAA##AAAAAAAA##
##AAAA##AA######AAAAAAAAAAAAAA##AAAAAAAA##
##AAAA##AAAAAAAAAAAAAAAAAAAAAA##AAAAAAAA##
##AAAA##AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA##
##AAAA##AAAAAAAAAAAA##AAAAAAAAAAAA########
##BBBBAAAAAAAAAAAAAA##AAAAAAAAAAAA########
##BBBBAAAAAAAAAAAAAA##AAAAAAAAAAAAAAAAAA##
##BBBBAAAAAAAAAAAAAA##AAAAAAAAAAAAAAAAAA##
##BBBBAAAAAAAAAAAAAA##AAAAAAAAAAAAAAAAAA##
##########################################
##########################################
` },
};

;
// Fans of Rouflage · MI ESCENARIO (el mundo): tu escenario es un mapa del tamaño de los del juego, hecho de su forma (FORMAS_ESC) con el
// suelo y las paredes del escenario elegido (ESCENARIOS). escMundo(id) lo construye una vez: las salas, la rejilla (muro, suelo o pared de
// frente, como cargaDatosMapa) y los tramos de pared. Aquí también se pinta: el muro, los suelos y las paredes («crudo»), y encima de la
// pintura del jugador los bordes y el grano («remate»), con los mismos SUELOS y PAPELES que los mapas. Para que vaya fluido, el fondo va en
// BALDOSAS en caché (ESC_MUNDO.TILE unidades, a la escala de la pantalla): solo se rehace la baldosa que cambia (al pintar, la de debajo del
// pincel) y, mientras se hace una nueva, se ve la vista general en pequeño. No toca las variables del mapa de jugar (GRID, ZONAS…).
'use strict';
const ESC_MUNDO = { TILE: 256, MAX_PX: 11e6, PRESUPUESTO: 7 };
const _escMundos = {};
function escMundo(id) {
  if (typeof id === 'string' && id.startsWith('lienzo')) return _escMundos[id] || (_escMundos[id] = lzMundo(id));      // el LIENZO: la forma la dibuja el jugador (escenario-lienzo.js)
  id = ESCENARIOS[id] ? id : 'oficina';
  if (_escMundos[id]) return _escMundos[id];
  const E0 = ESCENARIOS[id], F = FORMAS_ESC[E0.forma] || FORMAS_ESC.oficina, b = E0.b || [E0.suelo, E0.pared], cc = E0.c || b;
  return (_escMundos[id] = escConstruye(id, E0, F, F.plano, { A: { nombre: '', suelo: E0.suelo, pared: E0.pared }, B: { nombre: '', suelo: b[0], pared: b[1] }, C: { nombre: '', suelo: cc[0], pared: cc[1] } }));
}
// un mundo a partir de su plano (letras de 2 × 2 casillas) y de qué suelo y pared lleva cada letra
function escConstruye(id, E0, F, plano, letras) {
  const filas = plano.split('\n').filter(f => f.length), MW = filas[0].length * 2, MH = filas.length * 2;
  const zonas = salasDePlano(plano, letras, 2);
  for (const z of zonas) { z.px = z.x * CEL; z.py = z.y * CEL; z.pw = z.w * CEL; z.ph = z.h * CEL; }
  const grid = new Uint8Array(MW * MH), zonaDe = new Int16Array(MW * MH).fill(-1);
  zonas.forEach((z, i) => { for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) { grid[y * MW + x] = SUELO; zonaDe[y * MW + x] = i; } });
  for (let y = 1; y < MH; y++) for (let x = 0; x < MW; x++) {      // la pared de frente encima de cada suelo que acaba por arriba
    if (grid[y * MW + x] !== SUELO || grid[(y - 1) * MW + x] === SUELO) continue;
    for (let k = 1; k <= ALTO_CARA && y - k >= 0; k++) { const j = (y - k) * MW + x; if (grid[j] !== VACIO) break; grid[j] = CARA; zonaDe[j] = zonaDe[y * MW + x]; }
  }
  const caras = []; let tramo = null;
  for (let y = 1; y < MH; y++) for (let x = 0; x <= MW; x++) {
    const base = x < MW && grid[y * MW + x] === SUELO && grid[(y - 1) * MW + x] === CARA;
    let alto = 0; if (base) while (alto < ALTO_CARA && grid[(y - 1 - alto) * MW + x] === CARA) alto++;
    const z = base ? zonaDe[y * MW + x] : -1;
    if (tramo && (!base || tramo.zi !== z || tramo.alto !== alto)) { tramo.x1 = x * CEL; caras.push(tramo); tramo = null; }
    if (base && !tramo) tramo = { zi: z, zona: zonas[z], alto, x0: x * CEL, y0: (y - alto) * CEL, y1: y * CEL };
  }
  return { id, E0, F, MW, MH, W: MW * CEL, H: MH * CEL, grid, zonaDe, zonas, caras, muro: E0.muro || COLOR_MURO, canto: E0.canto || COLOR_CANTO,
    armario: { x: F.armario[0], y: F.armario[1], armario: true }, salida: F.salida, origen: ESC_ORIGEN };
}
const escTipoEn = (M, x, y) => (x < 0 || y < 0 || x >= M.W || y >= M.H ? VACIO : M.grid[((y / CEL) | 0) * M.MW + ((x / CEL) | 0)]);
// ¿es suelo todo el rectángulo?
function escSueloCaja(M, x0, y0, x1, y1) {
  const i0 = Math.floor(x0 / CEL), i1 = Math.floor((x1 - 0.01) / CEL), j0 = Math.floor(y0 / CEL), j1 = Math.floor((y1 - 0.01) / CEL);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i < 0 || j < 0 || i >= M.MW || j >= M.MH || M.grid[j * M.MW + i] !== SUELO) return false;
  return true;
}

/* ---------- pintar el mundo vacío (c ya en unidades del mundo; R, el trozo) ---------- */
function _escRango(M, R) { return [Math.max(0, Math.floor(R.x0 / CEL) - 1), Math.min(M.MW - 1, Math.ceil(R.x1 / CEL)), Math.max(0, Math.floor(R.y0 / CEL) - 1), Math.min(M.MH - 1, Math.ceil(R.y1 / CEL))]; }
function escPintaCrudo(c, M, R) {
  c.save(); c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); c.clip();
  c.fillStyle = M.muro; c.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);      // el muro visto desde arriba, con sus chapas
  c.strokeStyle = 'rgba(255,255,255,0.035)'; c.lineWidth = 2; c.beginPath();
  for (let x = Math.floor(R.x0 / 60) * 60; x <= R.x1; x += 60) { c.moveTo(x, R.y0); c.lineTo(x, R.y1); }
  for (let y = Math.floor(R.y0 / 60) * 60; y <= R.y1; y += 60) { c.moveTo(R.x0, y); c.lineTo(R.x1, y); }
  c.stroke();
  const [i0, i1, j0, j1] = _escRango(M, R);
  for (const [crece, color] of [[10, OL], [7, M.canto]]) {
    c.fillStyle = color;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (M.grid[j * M.MW + i] !== VACIO) c.fillRect(i * CEL - crece, j * CEL - crece, CEL + crece * 2, CEL + crece * 2);
  }
  for (const z of M.zonas) {
    if (z.px > R.x1 || z.px + z.pw < R.x0 || z.py > R.y1 || z.py + z.ph < R.y0) continue;
    c.save(); c.beginPath(); c.rect(z.px, z.py, z.pw, z.ph); c.clip();
    try { SUELOS[z.suelo](c, z, R); pintaPatron(c, z, R); pintaLamparas(c, z); } catch (e) { console.warn('[escenario]', e); }
    c.restore();
  }
  for (const t of M.caras) {
    if (t.x1 < R.x0 || t.x0 > R.x1 || t.y1 < R.y0 || t.y0 > R.y1) continue;
    c.save(); c.beginPath(); c.rect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0); c.clip();
    try { PAPELES[t.zona.pared](c, t); } catch (e) { console.warn('[escenario]', e); }
    if (M.E0.zumbido && t.y1 - t.y0 >= 60) for (let x = Math.ceil(t.x0 / 200) * 200 + 100; x < t.x1 - 40; x += 200) { forma(c, caja(x - 30, t.y0 + 5, 60, 8, 3), '#fffbd8', 2.2); c.fillStyle = 'rgba(255,250,200,0.22)'; c.fillRect(x - 50, t.y0 + 13, 100, 20); }   // los fluorescentes que zumban
    c.restore();
  }
  c.restore();
}
// lo que va encima de la pintura: la sombra de la pared en el suelo, el contorno grueso y el grano
function escPintaRemate(c, M, R) {
  c.save(); c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); c.clip();
  const [i0, i1, j0, j1] = _escRango(M, R), en = (i, j) => (i < 0 || j < 0 || i >= M.MW || j >= M.MH ? VACIO : M.grid[j * M.MW + i]);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    if (en(i, j) !== SUELO) continue;
    const x = i * CEL, y = j * CEL;
    if (en(i, j - 1) === CARA) { const g = c.createLinearGradient(0, y, 0, y + 14); g.addColorStop(0, 'rgba(24,12,40,0.36)'); g.addColorStop(1, 'rgba(24,12,40,0)'); c.fillStyle = g; c.fillRect(x, y, CEL, 14); }
    c.fillStyle = 'rgba(24,12,40,0.16)';
    if (en(i - 1, j) !== SUELO) c.fillRect(x, y, 5, CEL);
    if (en(i + 1, j) !== SUELO) c.fillRect(x + CEL - 5, y, 5, CEL);
  }
  c.strokeStyle = OL; c.lineWidth = 3; c.lineCap = 'square'; c.beginPath();
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const t = en(i, j); if (t === VACIO) continue;
    const x = i * CEL, y = j * CEL;
    if (en(i - 1, j) === VACIO) { c.moveTo(x, y); c.lineTo(x, y + CEL); }
    if (en(i + 1, j) === VACIO) { c.moveTo(x + CEL, y); c.lineTo(x + CEL, y + CEL); }
    if (en(i, j + 1) === VACIO) { c.moveTo(x, y + CEL); c.lineTo(x + CEL, y + CEL); }
    if (en(i, j - 1) === VACIO) { c.moveTo(x, y); c.lineTo(x + CEL, y); }
    if (t === CARA && en(i - 1, j) === SUELO) { c.moveTo(x, y); c.lineTo(x, y + CEL); }
    if (t === CARA && en(i + 1, j) === SUELO) { c.moveTo(x + CEL, y); c.lineTo(x + CEL, y + CEL); }
  }
  c.stroke(); c.lineCap = 'butt';
  pintaGrano(c, R);
  c.restore();
}
// la pintura del jugador en el trozo R: solo donde hay suelo o pared, con una sombrita debajo, los bordes suavizados y un brillo
function escPintaPintura(c, M, R, p, ks) {
  if (!p || !p.pal.length) return;
  const r = p.r, i0 = Math.max(0, Math.floor(R.x0 / r) - 2), i1 = Math.min(p.w, Math.ceil(R.x1 / r) + 2), j0 = Math.max(0, Math.floor(R.y0 / r) - 2), j1 = Math.min(p.h, Math.ceil(R.y1 / r) + 2);
  if (i1 <= i0 || j1 <= j0) return;
  if (!pinturaHay(p)) return;
  let hay = false; for (let j = j0; j < j1 && !hay; j++) for (let i = i0; i < i1; i++) if (p.cel[j * p.w + i]) { hay = true; break; }
  if (!hay) return;
  const img = pinturaLienzo(p), sombra = pinturaSombra(p), sw = i1 - i0, sh = j1 - j0, dx = i0 * r, dy = j0 * r, dw = sw * r, dh = sh * r;
  c.save(); c.beginPath();
  const [a0, a1, b0, b1] = _escRango(M, R);
  for (let j = b0; j <= b1; j++) { let i = a0; while (i <= a1) { if (M.grid[j * M.MW + i] === VACIO) { i++; continue; } const s = i; while (i <= a1 && M.grid[j * M.MW + i] !== VACIO) i++; c.rect(s * CEL, j * CEL, (i - s) * CEL, CEL); } }
  c.clip();
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; if ('filter' in c) c.filter = 'blur(' + (0.45 * r * ks).toFixed(2) + 'px)';
  c.globalAlpha = 0.28; c.drawImage(sombra, i0, j0, sw, sh, dx + 1.2, dy + 2, dw, dh);
  c.filter = 'none'; c.imageSmoothingEnabled = false;      // la pintura, nítida: cada celda es un cuadradito (el píxel a píxel de escenario-pincel2.js); la sombra sí va suave
  c.globalAlpha = 0.94; c.drawImage(img, i0, j0, sw, sh, dx, dy, dw, dh);
  c.globalAlpha = 0.1; c.globalCompositeOperation = 'lighter'; c.drawImage(img, i0, j0, sw, sh, dx - 0.8, dy - 1, dw, dh);
  c.restore();
}
// un trozo entero (crudo + pintura + remate) en g, ya en unidades del mundo; con `crudo` (un lienzo del trozo ya hecho) no se rehace
function escPintaTrozo(g, M, R, p, ks, crudo) {
  if (crudo) g.drawImage(crudo, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); else escPintaCrudo(g, M, R);
  escPintaPintura(g, M, R, p, ks); escPintaRemate(g, M, R);
}

/* ---------- las baldosas en caché (el editor) ---------- */
// sala._fondo = { ks, tiles: Map('i:j' → { cv, crudo, listo, uso }), px, vista (el mapa entero en pequeño) }
function escFondo(sala) { return sala._fondo || (sala._fondo = { ks: 0, tiles: new Map(), px: 0, uso: 0, vista: null, vistaId: '' }); }
// la escala de las baldosas para s píxeles por unidad: un escalón por encima (nítido) y no más de 3
const escKs = s => { for (const k of [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]) if (k >= s * 0.92) return k; return 3; };
function escTilesSucias(sala, x0, y0, x1, y1) {
  const f = escFondo(sala), T = ESC_MUNDO.TILE;
  for (const [k, t] of f.tiles) { const [i, j] = k.split(':').map(Number); if (i * T < x1 && (i + 1) * T > x0 && j * T < y1 && (j + 1) * T > y0) t.listo = false; }
}
function escTilesFuera(sala) { const f = escFondo(sala); f.tiles.clear(); f.px = 0; f.vista = null; }
function escVistaGeneral(sala, M) {
  const f = escFondo(sala), pv = sala.pint ? sala.pint.ver : 0;
  if (f.vista && f.vistaId === M.id && (f.vistaPv === pv || performance.now() - f.vistaT < 2000)) return f.vista;      // la pintura nueva llega a la vista general como mucho cada 2 s
  const k = 0.25, [cv, g] = f.vista && f.vistaId === M.id ? [f.vista, f.vista.getContext('2d')] : lienzo(M.W * k, M.H * k);
  if (!f.vistaCrudo || f.vistaId !== M.id) { const [cc, gc] = lienzo(M.W * k, M.H * k); gc.scale(k, k); escPintaCrudo(gc, M, { x0: 0, y0: 0, x1: M.W, y1: M.H }); f.vistaCrudo = cc; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.scale(k, k);
  escPintaTrozo(g, M, { x0: 0, y0: 0, x1: M.W, y1: M.H }, sala.pint, k, f.vistaCrudo);
  f.vista = cv; f.vistaId = M.id; f.vistaPv = pv; f.vistaT = performance.now(); return cv;
}
function _escHazTile(sala, M, t, i, j, ks) {
  const T = ESC_MUNDO.TILE, R = { x0: i * T, y0: j * T, x1: (i + 1) * T, y1: (j + 1) * T }, n = Math.ceil(T * ks), f = escFondo(sala);
  if (!t.cv) { [t.cv, t.g] = lienzo(n, n); f.px += n * n; }
  const conPintura = pinturaHay(sala.pint);
  if (conPintura && !t.crudo) { const [cc, gc] = lienzo(n, n); gc.scale(ks, ks); gc.translate(-R.x0, -R.y0); escPintaCrudo(gc, M, R); t.crudo = cc; f.px += n * n; }
  const g = t.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.scale(ks, ks); g.translate(-R.x0, -R.y0);
  escPintaTrozo(g, M, R, sala.pint, ks, t.crudo);
  t.listo = true;
}
// pinta el fondo visible en c (sin transformar, en píxeles): v = { s (píxeles por unidad), ox, oy (dónde cae el 0,0 del mundo), w, h }
function escPintaFondo(c, sala, M, v) {
  const f = escFondo(sala), ks = escKs(v.s), T = ESC_MUNDO.TILE;
  if (f.ks !== ks || f.id !== M.id) { escTilesFuera(sala); f.ks = ks; f.id = M.id; }
  const x0 = Math.max(0, -v.ox / v.s), y0 = Math.max(0, -v.oy / v.s), x1 = Math.min(M.W, (v.w - v.ox) / v.s), y1 = Math.min(M.H, (v.h - v.oy) / v.s);
  const i0 = Math.floor(x0 / T), i1 = Math.ceil(x1 / T), j0 = Math.floor(y0 / T), j1 = Math.ceil(y1 / T), t0 = performance.now();
  let faltan = 0, hechas = 0; f.uso++;
  const suave = c.imageSmoothingEnabled; if (v.s > ks * 1.15) c.imageSmoothingEnabled = false;      // muy de cerca (al pintar píxel a píxel): las baldosas se agrandan sin emborronar
  const orden = [];
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) orden.push([i, j, Math.hypot((i + 0.5) * T - (x0 + x1) / 2, (j + 0.5) * T - (y0 + y1) / 2)]);
  orden.sort((a, b) => a[2] - b[2]);      // primero las del centro
  for (const [i, j] of orden) {
    const clave = i + ':' + j; let t = f.tiles.get(clave);
    if (!t || !t.listo) {      // por hacer (o rehacer): mientras quede tiempo en este fotograma (al menos una); si no, la vieja o la vista general
      if (!hechas || performance.now() - t0 < ESC_MUNDO.PRESUPUESTO) { if (!t) { t = { listo: false }; f.tiles.set(clave, t); } _escHazTile(sala, M, t, i, j, ks); hechas++; }
      else faltan++;
    }
    const dx0 = Math.round(v.ox + i * T * v.s), dy0 = Math.round(v.oy + j * T * v.s), dx1 = Math.round(v.ox + Math.min(M.W, (i + 1) * T) * v.s), dy1 = Math.round(v.oy + Math.min(M.H, (j + 1) * T) * v.s);
    if (t && t.cv) { t.uso = f.uso; const sw = (Math.min(M.W, (i + 1) * T) - i * T) * ks, sh = (Math.min(M.H, (j + 1) * T) - j * T) * ks; c.drawImage(t.cv, 0, 0, sw, sh, dx0, dy0, dx1 - dx0, dy1 - dy0); }
    else { const vg = escVistaGeneral(sala, M), k = 0.25; c.drawImage(vg, i * T * k, j * T * k, (Math.min(M.W, (i + 1) * T) - i * T) * k, (Math.min(M.H, (j + 1) * T) - j * T) * k, dx0, dy0, dx1 - dx0, dy1 - dy0); }
  }
  c.imageSmoothingEnabled = suave;
  if (f.px > ESC_MUNDO.MAX_PX) {      // demasiadas en memoria: fuera las que hace más que no se ven
    const lista = [...f.tiles.entries()].sort((a, b) => (a[1].uso || 0) - (b[1].uso || 0));
    for (const [k, t] of lista) { if (f.px <= ESC_MUNDO.MAX_PX * 0.7 || t.uso === f.uso) break; f.px -= (t.cv ? t.cv.width * t.cv.height : 0) + (t.crudo ? t.crudo.width * t.crudo.height : 0); f.tiles.delete(k); }
  }
  return faltan;
}

/* ---------- por dónde se anda (pasear) ---------- */
// la rejilla de casillas libres para los pies (suelo sin muebles ni armario); se rehace al mover un mueble
function escLibres(sala, M) {
  if (sala._libre && sala._libreV === sala.ver && sala._libreM === M.id) return sala._libre;
  const L = new Uint8Array(M.MW * M.MH), cajas = escCajas(sala, M);
  for (let j = 0; j < M.MH; j++) for (let i = 0; i < M.MW; i++) {
    if (M.grid[j * M.MW + i] !== SUELO) continue;
    const x0 = i * CEL, y0 = j * CEL;
    L[j * M.MW + i] = cajas.some(q => q.x0 - 10 < x0 + CEL && q.x1 + 10 > x0 && q.y0 - 2 < y0 + CEL && q.y1 + 8 > y0) ? 0 : 1;
  }
  sala._libre = L; sala._libreV = sala.ver; sala._libreM = M.id; return L;
}
// las cajas que no se pisan: la base de cada mueble y la del armario
function escCajas(sala, M) {
  if (sala._cajas && sala._cajasV === sala.ver && sala._cajasM === M.id) return sala._cajas;
  const l = sala.muebles.map(m => { const T = TIPOS_MUEBLE[MUEBLES_SALA[m.id].t]; return { x0: m.x - T.w / 2, x1: m.x + T.w / 2, y0: m.y - T.d, y1: m.y, m }; });
  const a = M.armario; l.push({ x0: a.x - 28, x1: a.x + 28, y0: a.y - 22, y1: a.y + 2, armario: true });
  return l;
}
// un camino de casillas libres de a hasta b (o hasta la libre más cercana a b), ya en puntos del mundo y sin vueltas
function escCamino(sala, M, ax, ay, bx, by) {
  const L = escLibres(sala, M), W = M.MW, n = W * M.MH, id = (x, y) => limita((y / CEL) | 0, 0, M.MH - 1) * W + limita((x / CEL) | 0, 0, W - 1);
  let fin = id(bx, by);
  if (!L[fin]) {      // el destino no se pisa: la casilla libre más cercana
    let mejor = -1, md = 1e9; const fi = fin % W, fj = (fin - fi) / W;
    for (let j = Math.max(0, fj - 8); j <= Math.min(M.MH - 1, fj + 8); j++) for (let i = Math.max(0, fi - 8); i <= Math.min(W - 1, fi + 8); i++) { const d = (i - fi) ** 2 + (j - fj) ** 2; if (L[j * W + i] && d < md) { md = d; mejor = j * W + i; } }
    if (mejor < 0) return null; fin = mejor; bx = (fin % W + 0.5) * CEL; by = (Math.floor(fin / W) + 0.7) * CEL;
  }
  const ini = id(ax, ay), de = new Int32Array(n).fill(-1), cola = new Int32Array(n); let a = 0, z = 0;
  de[ini] = ini; cola[z++] = ini;
  while (a < z) {
    const k = cola[a++]; if (k === fin) break;
    const i = k % W;
    for (const q of [i > 0 ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) if (q >= 0 && q < n && de[q] < 0 && L[q]) { de[q] = k; cola[z++] = q; }
  }
  if (de[fin] < 0) return null;
  const pasos = []; for (let k = fin; k !== ini; k = de[k]) pasos.push([(k % W + 0.5) * CEL, (Math.floor(k / W) + 0.7) * CEL]);
  pasos.reverse(); if (pasos.length) pasos[pasos.length - 1] = [bx, by];
  const lisos = []; let px = ax, py = ay;      // sin vueltas: se salta los puntos que se ven en línea recta
  for (let k = 0; k < pasos.length; k++) {
    let lej = k; while (lej + 1 < pasos.length && escRecto(sala, M, px, py, pasos[lej + 1][0], pasos[lej + 1][1])) lej++;
    lisos.push(pasos[lej]); [px, py] = pasos[lej]; k = lej;
  }
  return lisos;
}
function escRecto(sala, M, ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 8);
  for (let k = 1; k <= n; k++) if (!escLibre(sala, M, ax + (bx - ax) * k / n, ay + (by - ay) * k / n)) return false;
  return true;
}
// ¿caben aquí unos pies?
function escLibre(sala, M, x, y) {
  if (!escSueloCaja(M, x - 12, y - 8, x + 12, y)) return false;
  return !escCajas(sala, M).some(q => x + 9 > q.x0 && x - 9 < q.x1 && y > q.y0 - 2 && y - 6 < q.y1);
}

;
// Fans of Rouflage · MI ESCENARIO, LA PINTURA COMPRIMIDA (27-10-2026): para que tus amigos vean tu pintura con todo su detalle (el píxel a píxel, los
// estampados, el espray) sin pasar de los 6000 caracteres que admite el servidor, el texto de la pintura (pinturaCodifica de escenario-pinta.js) se
// comprime con un LZ77 sencillo y síncrono: lo que se repite se cambia por «~ largo distancia» (cada número en las letras de ESC_A64, 5 bits por letra
// y la de 32 para seguir). Va en el campo `pz` de los datos (en vez de `p`) y también en la partida guardada. Va antes de escenario-pinta.js.
'use strict';

const ESC_Z = { MIN: 6, CADENA: 32, BITS: 16 };
function escZNum(n) { let s = ''; while (n >= 32) { s += ESC_A64[(n & 31) | 32]; n >>>= 5; } return s + ESC_A64[n]; }
// devuelve el texto comprimido, o null si no se puede (no debería pasar: la pintura nunca lleva «~»)
function escComprime(s) {
  s = String(s || ''); const n = s.length; if (!n || s.includes('~')) return null;
  const T = 1 << ESC_Z.BITS, cabeza = new Int32Array(T).fill(-1), previa = new Int32Array(n);
  const clave = i => ((s.charCodeAt(i) * 2654435761 ^ s.charCodeAt(i + 1) * 40503 ^ s.charCodeAt(i + 2) * 101 ^ s.charCodeAt(i + 3)) >>> 0) & (T - 1);
  const apunta = i => { if (i + 4 > n) return; const h = clave(i); previa[i] = cabeza[h]; cabeza[h] = i; };
  let out = '', lit = 0, i = 0;
  while (i < n) {
    let largo = 0, dist = 0;
    if (i + 4 <= n) {
      let p = cabeza[clave(i)], vueltas = ESC_Z.CADENA;
      while (p >= 0 && vueltas-- > 0) {
        if (s[p] === s[i] && s[p + largo] === s[i + largo]) { let l = 0; while (i + l < n && s[p + l] === s[i + l]) l++; if (l > largo) { largo = l; dist = i - p; } }
        p = previa[p];
      }
    }
    if (largo >= ESC_Z.MIN) { if (lit < i) out += s.slice(lit, i); out += '~' + escZNum(largo) + escZNum(dist); for (let k = 0; k < largo; k++) apunta(i + k); i += largo; lit = i; }
    else { apunta(i); i++; }
  }
  return out + s.slice(lit);
}
function escDescomprime(z) {
  z = String(z || ''); const out = []; let j = 0;
  const num = () => { let v = 0, sh = 0, d; do { d = ESC_A64.indexOf(z[j++]); if (d < 0) throw new Error('pz'); v += (d & 31) * 2 ** sh; sh += 5; } while (d & 32); return v; };
  while (j < z.length) {
    const c = z[j++];
    if (c !== '~') { out.push(c); continue; }
    const largo = num(), dist = num(); if (!dist || dist > out.length || largo > 4e6) throw new Error('pz');
    for (let k = 0, o = out.length - dist; k < largo; k++) out.push(out[o + k]);
  }
  return out.join('');
}
// la pintura de unos datos: comprimida (pz) o como antes (p)
function escPinturaTexto(d) { if (d && d.pz) { try { return escDescomprime(d.pz); } catch (_) { return null; } } return d ? d.p : null; }

;
// Fans of Rouflage · MI ESCENARIO (dibujo y datos): la pintura del jugador (una rejilla de celdas de r unidades sobre todo el mapa, con el
// índice de su color), los muebles (ordenados por su base, con los personajes) y los datos compactos para enseñárselo a otros.
// escenarioDatos() da un JSON de lo que tiene el jugador (< SALA.MAX_DATOS caracteres: si no cabe, la pintura baja de resolución) y
// escenarioPinta(c, datos, op) dibuja un TROZO del escenario de unos datos (quizá de otro jugador: la sala de espera, sala-escenario.js) en
// c, ya puesto en unidades del trozo (0..SALA.W × 0..SALA.H). El fondo del trozo va en caché: solo se rehace si cambian los datos o la escala.
// Los datos viejos (v 1: la sala pequeña de 520 × 540) se pasan solos al mapa grande: sus muebles y su pintura caen en la primera sala.
'use strict';
// SALA: el trozo que se enseña (y las medidas de la sala pequeña de antes, para pasar sus datos); el mapa entero mide ESC_W × ESC_H
const SALA = { W: 520, H: 540, X0: 20, Y0: 20, X1: 500, Y1: 520, PY: 100, MAX_MUEBLES: 80, PR: 2, MAX_DATOS: 5800 };
const ESC_W = 1680, ESC_H = 1200;
const ESC_A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/* ---------- la pintura ---------- */
function pinturaNueva(r = SALA.PR) { const w = Math.ceil(ESC_W / r), h = Math.ceil(ESC_H / r); return { r, w, h, pal: [], cel: new Uint8Array(w * h), ver: 0 }; }
function pinturaHay(p) { if (!p || !p.pal.length) return false; if (p._hayV !== p.ver) { p._hay = p.cel.some(v => v); p._hayV = p.ver; } return p._hay; }
// a texto: «r,w,h,colores,tiradas» (cada tirada: el índice y su largo en base 32 con continuación)
function pinturaCodifica(p) {
  const usados = new Map(), pal = [];
  for (let i = 0; i < p.cel.length; i++) { const v = p.cel[i]; if (v && !usados.has(v)) { usados.set(v, pal.length + 1); pal.push(p.pal[v - 1].slice(1)); } }
  if (!pal.length) return '';
  let s = '', i = 0;
  while (i < p.cel.length) {
    const v = p.cel[i]; let n = 1; while (i + n < p.cel.length && p.cel[i + n] === v) n++;
    s += ESC_A64[v ? usados.get(v) : 0]; let k = n - 1; while (k >= 32) { s += ESC_A64[(k & 31) | 32]; k >>= 5; } s += ESC_A64[k];
    i += n;
  }
  return [p.r, p.w, p.h, pal.join('.'), s].join(',');
}
function pinturaDecodifica(txt) {
  const q = String(txt || '').split(','); if (q.length < 5) return null;
  const r = +q[0], w = +q[1], h = +q[2]; if (!(r > 0 && w > 0 && h > 0 && w * h <= 1100000)) return null;
  const p = { r, w, h, pal: q[3].split('.').filter(x => /^[0-9a-f]{6}$/i.test(x)).map(x => '#' + x.toLowerCase()), cel: new Uint8Array(w * h), ver: 0 }, s = q[4];
  let i = 0, j = 0;
  while (j < s.length && i < p.cel.length) {
    const v = ESC_A64.indexOf(s[j++]); let n = 0, sh = 0, d;
    do { d = ESC_A64.indexOf(s[j++]); if (d < 0) return p; n |= (d & 31) << sh; sh += 5; } while (d & 32);
    p.cel.fill(v > p.pal.length ? 0 : v, i, Math.min(p.cel.length, i + n + 1)); i += n + 1;
  }
  return p;
}
// la misma pintura en otra rejilla del mapa (más fina o más gruesa), movida (dx, dy) unidades: cada celda nueva coge lo que más hay debajo
function pinturaRemuestra(p, r, dx = 0, dy = 0) {
  const q = pinturaNueva(r); q.pal = p.pal.slice();
  const cuenta = new Uint16Array(p.pal.length + 1);
  for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) {
    const x0 = i * r - dx, y0 = j * r - dy;
    if (x0 + r <= 0 || y0 + r <= 0 || x0 >= p.w * p.r || y0 >= p.h * p.r) continue;
    const a0 = Math.max(0, Math.floor(x0 / p.r)), a1 = Math.max(a0 + 1, Math.floor((x0 + r) / p.r)), b0 = Math.max(0, Math.floor(y0 / p.r)), b1 = Math.max(b0 + 1, Math.floor((y0 + r) / p.r));
    cuenta.fill(0); let mejor = 0, mv = -1;
    for (let b = b0; b < b1 && b < p.h; b++) for (let a = a0; a < a1 && a < p.w; a++) cuenta[p.cel[b * p.w + a]]++;
    for (let v = 0; v < cuenta.length; v++) if (cuenta[v] > mv) { mv = cuenta[v]; mejor = v; }
    q.cel[j * q.w + i] = mejor;
  }
  return q;
}
// la pintura hecha imagen (un píxel por celda) y su silueta oscura (la sombrita de debajo)
function pinturaLienzo(p) {
  if (p._cv && p._ver === p.ver) return p._cv;
  if (!p._cv) [p._cv, p._g] = lienzo(p.w, p.h);
  const d = p._g.createImageData(p.w, p.h), cols = p.pal.map(hexRgb);
  for (let i = 0; i < p.cel.length; i++) { const v = p.cel[i]; if (!v) continue; const [r, g, b] = cols[v - 1], k = i * 4; d.data[k] = r; d.data[k + 1] = g; d.data[k + 2] = b; d.data[k + 3] = 255; }
  p._g.putImageData(d, 0, 0); p._ver = p.ver; return p._cv;
}
function pinturaSombra(p) {
  if (p._sombra && p._sver === p.ver) return p._sombra;
  if (!p._sombra) [p._sombra, p._sg] = lienzo(p.w, p.h);
  const g = p._sg; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, p.w, p.h); g.drawImage(pinturaLienzo(p), 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = OL; g.fillRect(0, 0, p.w, p.h); g.globalCompositeOperation = 'source-over'; p._sver = p.ver;
  return p._sombra;
}

/* ---------- los muebles ---------- */
// el dibujo de un mueble (tipo y variante), en caché por escala, con su caja de dibujo
const _escSprites = {};
function muebleSprite(t, v, k) {
  const T = TIPOS_MUEBLE[t], clave = t + ':' + v + ':' + k; if (_escSprites[clave]) return _escSprites[clave];
  const ox = T.w / 2 + 14, oy = (T.tope || T.d + T.h) + 6, [cv, g] = lienzo((ox * 2) * k, (oy + 8) * k);
  g.scale(k, k); g.translate(ox, oy); try { T.pinta(g, { t, v, x: 0, y: 0, T }); } catch (e) { console.warn('[escenario]', e); }
  return (_escSprites[clave] = { cv, ox, oy, w: ox * 2, h: oy + 8 });
}
// los muebles (y los personajes y el armario) que caen en el trozo R, de atrás adelante, en c ya en unidades del mundo.
// op: { k (escala de los dibujos), personajes: [{ x, y, pinta(c) }], sel (mueble marcado), pops: { índice: escala }, armario: f(c) }
function salaPintaCosas(c, sala, R, op = {}) {
  const k = op.k || 1, cosas = [];
  sala.muebles.forEach((m, i) => {
    const M = MUEBLES_SALA[m.id], T = M && TIPOS_MUEBLE[M.t]; if (!T) return;
    if (m.x + T.w / 2 + 20 < R.x0 || m.x - T.w / 2 - 20 > R.x1 || m.y + 20 < R.y0 || m.y - (T.tope || T.d + T.h) - 20 > R.y1) return;
    cosas.push({ y: m.y, m, T, M, i });
  });
  c.fillStyle = 'rgba(24,12,40,0.24)';
  for (const o of cosas) { c.beginPath(); rrPathRF(c, o.m.x - o.T.w / 2 - 3, o.m.y - o.T.d + 4, o.T.w + 6, o.T.d + 1, 7); c.fill(); }
  for (const p of op.personajes || []) cosas.push({ y: p.y, p });
  cosas.sort((a, b) => a.y - b.y);
  for (const o of cosas) {
    if (o.p) { o.p.pinta(c); continue; }
    const s = muebleSprite(o.M.t, (o.m.v || 0) % Math.max(1, o.M.vars), k);
    c.save(); c.translate(o.m.x, o.m.y); if (o.m.f) c.scale(-1, 1);
    const pop = op.pops && op.pops[o.i]; if (pop) c.scale(pop, 1 + (pop - 1) * 0.6);      // el «pop» al soltarlo
    if (o.m === op.sel) { c.shadowColor = '#ffcb3d'; c.shadowBlur = 14 * k; }
    c.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); c.restore();
  }
}
// las Backrooms: los fluorescentes parpadean de vez en cuando (sobre el trozo R)
function salaZumbido(c, sala, R, t) {
  if (!(ESCENARIOS[escBase(sala.id)] || {}).zumbido || t === undefined) return;
  const f = Math.sin(t * 31) > 0.6 && Math.sin(t * 1.7) > 0.8 ? 0.1 : 0.03 + Math.sin(t * 2.3) * 0.015;
  c.fillStyle = `rgba(255,236,140,${f})`; c.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
}

/* ---------- los datos ---------- */
// sala = { id, muebles: [{ id, x, y, v, f }], pint, ver }. Los datos: { v: 2, e: escenario, m: [[mueble, x, y, variante, volteado]], p: pintura }
function salaDeDatos(d) {
  if (!d || typeof d !== 'object') return null;
  let id = ESCENARIOS[d.e] ? d.e : ESCENARIOS[d.id] ? d.id : 'oficina';
  if (id === 'lienzo') id = lzDeDatos(d.lz);      // un lienzo: su forma viene en d.lz (escenario-lienzo.js)
  const M = escMundo(id), viejo = d.v !== 2;
  const dx = viejo ? M.origen[0] - SALA.X0 : 0, dy = viejo ? M.origen[1] - SALA.PY : 0, muebles = [];
  for (const q of Array.isArray(d.m) ? d.m.slice(0, SALA.MAX_MUEBLES) : []) {
    if (!Array.isArray(q) || !MUEBLES_SALA[q[0]]) continue;
    muebles.push({ id: q[0], x: limita((+q[1] || 0) + dx, 0, M.W), y: limita((+q[2] || 0) + dy, 0, M.H), v: (+q[3] | 0) % 8, f: q[4] ? 1 : 0 });
  }
  let pint = null;
  try { const t = escPinturaTexto(d); pint = t ? pinturaDecodifica(t) : null; } catch (_) { pint = null; }      // comprimida (pz) o como antes (p): escenario-comprime.js
  if (pint && viejo) pint = pinturaRemuestra(pint, SALA.PR, dx + SALA.X0, dy + SALA.Y0);      // la sala pequeña empezaba en (X0, Y0)
  else if (pint && (pint.w !== Math.ceil(ESC_W / pint.r) || pint.h !== Math.ceil(ESC_H / pint.r))) pint = null;
  const sala = { id, muebles, pint, ver: 0, peg: typeof pegDeDatos === 'function' ? pegDeDatos(d.g) : [] };      // (las pegatinas: escenario-pegatinas.js)
  if (viejo) escRecoloca(sala);
  return sala;
}
function salaADatos(sala, maxBytes = SALA.MAX_DATOS) {
  const d = { v: 2, e: escBase(sala.id), m: sala.muebles.slice(0, SALA.MAX_MUEBLES).map(m => [m.id, Math.round(m.x), Math.round(m.y), m.v || 0, m.f ? 1 : 0]) };
  if (escBase(sala.id) === 'lienzo' && ESC_LZ[sala.id]) d.lz = lzCodifica(ESC_LZ[sala.id]);
  if (sala.peg && sala.peg.length) d.g = pegADatos(sala.peg);      // las pegatinas      // la forma del lienzo viaja con él
  if (pinturaHay(sala.pint)) for (const r of [SALA.PR, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 60]) {      // con todo su detalle si cabe (comprimida: escenario-comprime.js)
    const t = pinturaCodifica(r === sala.pint.r ? sala.pint : pinturaRemuestra(sala.pint, r)), z = escComprime(t);
    if (z && z.length < t.length) { d.pz = z; delete d.p; } else { d.p = t; delete d.pz; }
    if (JSON.stringify(d).length <= maxBytes) break;
  }
  if (JSON.stringify(d).length > maxBytes) { delete d.p; delete d.pz; }
  return d;
}
// ¿cabe este mueble aquí? Su base entera en el suelo, sin pisar a otro mueble ni al armario (el que se mueve no cuenta)
function escCabeEn(sala, m, sin) {
  const M = escMundo(sala.id), T = TIPOS_MUEBLE[MUEBLES_SALA[m.id].t], x0 = m.x - T.w / 2, x1 = m.x + T.w / 2, y0 = m.y - T.d, y1 = m.y;
  if (!escSueloCaja(M, x0 + 2, y0 + 2, x1 - 2, y1)) return false;
  const a = M.armario; if (x0 < a.x + 30 && x1 > a.x - 30 && y0 < a.y + 4 && y1 > a.y - 24) return false;
  return !sala.muebles.some(o => {
    if (o === m || o === sin) return false;
    const U = TIPOS_MUEBLE[MUEBLES_SALA[o.id].t];
    return x0 < o.x + U.w / 2 - 2 && x1 > o.x - U.w / 2 + 2 && y0 < o.y - 2 && y1 > o.y - U.d + 2;
  });
}
// el hueco libre más cercano a (x, y) para el mueble m (en espiral, de 20 en 20 unidades), o null
function escHueco(sala, m, x, y, max = 900) {
  const q = Object.assign({}, m);
  for (let r = 0; r <= max; r += 20) {
    const n = r ? Math.max(6, Math.round(TAU * r / 20)) : 1;
    for (let k = 0; k < n; k++) { const a = k / n * TAU; q.x = Math.round(x + Math.cos(a) * r); q.y = Math.round(y + Math.sin(a) * r * 0.8); if (escCabeEn(sala, q, m)) return [q.x, q.y]; }
  }
  return null;
}
// los muebles que no caben donde están (al pasar los datos viejos o cambiar de forma) se van al hueco libre más cercano
function escRecoloca(sala) {
  let movidos = 0;
  for (const m of sala.muebles) {
    if (escCabeEn(sala, m)) continue;
    const h = escHueco(sala, m, m.x, m.y); if (h) { [m.x, m.y] = h; movidos++; }
  }
  if (movidos) sala.ver = (sala.ver || 0) + 1;
  return movidos;
}
// lo que tiene el jugador, en compacto (< SALA.MAX_DATOS caracteres); se recalcula solo si algo ha cambiado
const _escDatos = { clave: '', d: null };
function escenarioDatos() {
  const s = escenarioSala(), clave = [s.id, s.ver, s.pint ? s.pint.ver : 0, s.muebles.length, s.muebles.map(m => m.x + ',' + m.y + ',' + (m.v || 0) + (m.f ? 'f' : '')).join(';'), JSON.stringify(s.peg || [])].join('|');
  if (_escDatos.clave !== clave) { _escDatos.clave = clave; _escDatos.d = salaADatos(s); }
  return JSON.parse(JSON.stringify(_escDatos.d));
}
// el trozo de SALA.W × SALA.H donde más muebles hay (lo que se enseña si no se dice otro centro)
function salaCentro(sala) {
  if (sala._centro) return sala._centro;
  const M = escMundo(sala.id); let mejor = [M.origen[0] + SALA.W / 2 - 20, M.origen[1] + SALA.H / 2 - 100], mv = 0;
  for (let y = SALA.H / 2; y <= M.H - SALA.H / 2; y += 60) for (let x = SALA.W / 2; x <= M.W - SALA.W / 2; x += 60) {
    let n = 0; for (const m of sala.muebles) if (Math.abs(m.x - x) < SALA.W / 2 - 30 && Math.abs(m.y - y) < SALA.H / 2 - 30) n++;
    if (n > mv) { mv = n; mejor = [x, y]; }
  }
  return (sala._centro = { x: mejor[0], y: mejor[1] });
}
const _escMemo = { txt: null, sala: null };
// pinta un trozo del escenario de unos datos (de escenarioDatos, quizá de otro jugador) en c, ya puesto en unidades del trozo (0..SALA.W × 0..SALA.H).
// op: { k: escala de la caché (píxeles por unidad; si no, la de c), personajes: [{ x, y, pinta(c) }] (en unidades del trozo; se ordenan con los
// muebles), t: segundos (animación), centro: { x, y } del mapa que cae en el centro del trozo (si no, donde más muebles hay) }
function escenarioPinta(c, datos, op = {}) {
  const txt = typeof datos === 'string' ? datos : JSON.stringify(datos);
  if (_escMemo.txt !== txt) { _escMemo.txt = txt; try { _escMemo.sala = salaDeDatos(typeof datos === 'string' ? JSON.parse(datos) : datos); } catch (_) { _escMemo.sala = null; } }
  const sala = _escMemo.sala; if (!sala) return;
  const M = escMundo(sala.id), ce = op.centro || salaCentro(sala), k = op.k || Math.max(0.25, Math.min(3, Math.round(Math.abs(c.getTransform().a) * 4) / 4));
  const x0 = Math.round(limita(ce.x - SALA.W / 2, 0, M.W - SALA.W)), y0 = Math.round(limita(ce.y - SALA.H / 2, 0, M.H - SALA.H)), R = { x0, y0, x1: x0 + SALA.W, y1: y0 + SALA.H };
  const f = sala._trozo || (sala._trozo = {}), clave = [x0, y0, k, sala.pint ? sala.pint.ver : 0].join(':');
  if (f.clave !== clave) {
    if (!f.cv || f.k !== k) [f.cv, f.g] = lienzo(SALA.W * k, SALA.H * k);
    const g = f.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, f.cv.width, f.cv.height); g.scale(k, k); g.translate(-x0, -y0);
    escPintaTrozo(g, M, R, sala.pint, k); f.clave = clave; f.k = k;
  }
  c.drawImage(f.cv, 0, 0, SALA.W, SALA.H);
  c.save(); c.translate(-x0, -y0);
  const pers = (op.personajes || []).map(p => ({ x: p.x + x0, y: p.y + y0, pinta(g) { g.save(); g.translate(x0, y0); p.pinta(g); g.restore(); } }));
  pers.push({ y: M.armario.y, pinta: g => escPintaArmario(g, M.armario, op.t || 0, false) });
  salaPintaCosas(c, sala, R, { k, personajes: pers });
  salaZumbido(c, sala, R, op.t);
  c.restore();
}
// el icono de un escenario (armario y bandeja): la primera sala vacía, de una caché
const _escIconos = {};
function escenarioIcono(c, w, id) {
  if (!_escIconos[id]) {
    const M = escMundo(id), k = 256 / SALA.H, [cv, g] = lienzo(SALA.W * k, 256), x0 = M.origen[0] - SALA.X0, y0 = M.origen[1] - SALA.PY;
    g.scale(k, k); g.translate(-x0, -y0); escPintaTrozo(g, M, { x0, y0, x1: x0 + SALA.W, y1: y0 + SALA.H }, null, k); _escIconos[id] = cv;
  }
  const s = (w - 6) / Math.max(SALA.W, SALA.H), dw = SALA.W * s, dh = SALA.H * s, x = (w - dw) / 2, y = (w - dh) / 2;
  c.save(); c.beginPath(); rrPathRF(c, x, y, dw, dh, w * 0.08); c.clip();
  c.drawImage(_escIconos[id], x, y, dw, dh); c.restore();
  c.lineWidth = Math.max(2, w * 0.04); c.strokeStyle = OL; c.beginPath(); rrPathRF(c, x, y, dw, dh, w * 0.08); c.stroke();
}
// el armario de tu escenario (los pies en a.x, a.y): ahí te cambias de ropa
function escPintaArmario(c, a, t, cerca) {
  const { shape, rr, poly, line, dot } = ARD;
  c.save(); c.translate(a.x, a.y);
  shape(c, ARD.el(0, 1, 30, 7), 'rgba(20,10,40,.3)', 0);
  shape(c, rr(-26, -74, 52, 74, 3), '#b98a4f', 2.6);                      // el mueble
  shape(c, rr(-30, -78, 60, 7, 2), '#9a6a33', 2.2);                        // la cornisa
  shape(c, rr(-23, -70, 22, 64, 2), '#c99a62', 2); shape(c, rr(1, -70, 22, 64, 2), '#c99a62', 2);   // las dos puertas
  for (const x of [-12, 12]) for (let k = -64; k < -10; k += 6) line(c, [x - 8, k, x + 8, k], 'rgba(90,50,10,.25)', 1.2);   // la veta
  dot(c, -4, -38, 2.4, OL); dot(c, 4, -38, 2.4, OL); dot(c, -4, -38, 1.4, '#ffcb3d'); dot(c, 4, -38, 1.4, '#ffcb3d');   // los tiradores
  shape(c, poly(-24, -80, -6, -92, 6, -92, 24, -80), '#ff4b5c', 2);        // un gorro de fiesta encima, para que se vea qué es
  rotulo(c, tr('ARMARIO'), 0, -104 + Math.sin(t * 2) * 1.5, 9, cerca ? '#ffcb3d' : '#fff6ea', OL, LETRA_UI);
  c.restore();
}
