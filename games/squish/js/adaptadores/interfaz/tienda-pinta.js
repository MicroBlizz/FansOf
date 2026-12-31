// Fans of Squish · adaptador · TIENDA (pintar): el HTML de las cuatro pestañas de la tienda, del pase y de los muebles (tarea 1070).
'use strict';
(() => {
  const moneda = '<img class="tv-m" src="img/iconos/moneda.webp" alt="">';
  const boton = (accion, texto, color = '') => `<button type="button" class="tv-b ${color}" data-a="${accion}">${texto}</button>`;
  const icono = n => `<img class="tv-ico" src="img/iconos/${n}.webp" alt="">`;
  const K = 'stroke="#3b130c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
  const FORMAS = {
    nevera: c => `<rect x="28" y="6" width="44" height="88" rx="12" fill="${c}" ${K}/><path d="M28 40h44M62 18v12M62 52v18" fill="none" ${K}/>`,
    mesa: c => `<path d="M22 50v38M78 50v38" ${K}/><rect x="6" y="34" width="88" height="20" rx="10" fill="${c}" ${K}/>`,
    lampara: c => `<path d="M50 4v22" ${K}/><path d="M18 62q0-40 32-40t32 40z" fill="${c}" ${K}/><circle cx="50" cy="72" r="11" fill="#fff08a" ${K}/>`,
    olla: c => `<rect x="20" y="38" width="60" height="48" rx="16" fill="${c}" ${K}/><rect x="14" y="28" width="72" height="16" rx="8" fill="${c}" ${K}/><circle cx="50" cy="19" r="9" fill="${c}" ${K}/>`,
    silla: c => `<path d="M30 92V60M70 92V60M28 60V10" fill="none" ${K}/><rect x="22" y="52" width="56" height="16" rx="8" fill="${c}" ${K}/><rect x="24" y="14" width="20" height="30" rx="8" fill="${c}" ${K}/>`,
    alfombra: c => `<ellipse cx="50" cy="60" rx="45" ry="28" fill="${c}" ${K}/><ellipse cx="50" cy="60" rx="24" ry="13" fill="#fff5e2" ${K}/>`,
    reloj: c => `<circle cx="50" cy="50" r="38" fill="${c}" ${K}/><path d="M50 28v22l16 10" fill="none" ${K}/>`,
    planta: c => `<path d="M50 62q-42-6-30-40q28 4 30 40q2-52 36-50q6 40-36 50" fill="#73d32c" ${K}/><path d="M28 62h44l-8 32H36z" fill="${c}" ${K}/>`,
  };
  SQ.dibujoMueble = id => {
    const [hueco, n] = id.split('-'), h = SQ.HUECOS.find(q => q.id === hueco);
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${FORMAS[hueco](Number(n) === 3 ? SQ.DORADO : h.ops[n][0])}</svg>`;
  };
  // el botón de un producto en euros, o lo que se diga si ya se tiene
  const venta = (g, id, color, texto) => (SQ.sePuede(g, id) ? boton('p:' + id, texto || SQ.PRODUCTOS[id].precio, color) : `<span class="tv-ya">${tr('Ya lo tienes')}</span>`);
  const caja = (clase, dentro, cinta) => `<div class="tv-c ${clase}">${cinta ? `<i class="tv-cinta">${cinta}</i>` : ''}${dentro}</div>`;
  const fila = (dibujo, titulo, sub, derecha) => `<div class="tv-f">${dibujo}<div class="tv-g"><b>${titulo}</b><small>${sub}</small></div>${derecha}</div>`;
  const ofertas = (g, fotos) => [
    caja('tv-oro', fila(`<img class="tv-animal" src="${fotos.fundadora}" alt="">`, tr('Pack Fundador'), tr('Corona de fundadora, 2.000 monedas y 10 pistas'), venta(g, 'fundador', 'r')), tr('SOLO EN EL ESTRENO')),
    caja('tv-rojo', fila(icono('cofre'), tr('Tarjeta de 30 días'), g.tienda.tarjeta.quedan ? tr('Te quedan {n} días', { n: g.tienda.tarjeta.quedan }) : tr('500 monedas ya y 200 cada día'), venta(g, 'tarjeta', 'o'))),
    caja('tv-azul', fila(icono('video'), tr('Sin anuncios'), tr('Fuera los de entre puzles y 3 pistas gratis al día'), venta(g, 'sinAnuncios'))),
    caja('tv-leche', fila(`<img class="tv-animal" src="${fotos.vaca}" alt="">`, tr('Un vaso de leche'), tr('Invita a la vaquita. Te lo agradece'), '') + `<div class="tv-der">${boton('p:leche', SQ.PRODUCTOS.leche.precio, 'o')}${boton('p:jarra', tr('Jarra') + ' ' + SQ.PRODUCTOS.jarra.precio, 'o')}</div>`),
  ].join('');
  function traje(g, fotos, id) {
    const q = SQ.TRAJES[id], tiene = g.tienda.trajes[id], lleva = g.tienda.puesto[q.de[0]] === id;
    const abajo = tiene ? boton('v:' + id, tr(lleva ? 'Quitar' : 'Poner'), lleva ? 'r' : '')
      : q.solo ? `<span class="tv-ya">${tr(q.solo === 'pase' ? 'Del pase' : 'Del Pack Fundador')}</span>` : boton('o:' + id, tr('Probar'), 'o') + boton('t:' + id, q.precio);
    return `<div class="tv-c tv-traje"><img src="${fotos[id]}" alt=""><b>${tr(q.nombre)}</b><small>${q.quien}</small><div>${abajo}</div></div>`;
  }
  const trajes = (g, fotos) => `<div class="tv-dos">${Object.keys(SQ.TRAJES).map(id => traje(g, fotos, id)).join('')}${caja('tv-rojo tv-traje', `<b>${tr('Los siete juntos')}</b>${venta(g, 'siete', 'o')}`)}</div>`;
  function mueble(g, h, n) {
    const id = `${h.id}-${n}`, puesto = g.tienda.sala[h.id] === id, tiene = g.tienda.muebles[id];
    const abajo = puesto ? `<span class="tv-ya">${tr('Puesto')}</span>` : boton(`m:${h.id}:${n}`, tiene ? tr('Poner') : moneda + h.ops[n][1], tiene ? '' : 'o');
    return `<div class="tv-c tv-mueble">${SQ.dibujoMueble(id)}${abajo}</div>`;
  }
  function muebles(g) {
    const puestos = Object.keys(g.tienda.sala).length;
    const huecos = SQ.HUECOS.map(h => `<h3>${tr(h.nombre)}</h3><div class="tv-tres">${h.ops.map((_, n) => mueble(g, h, n)).join('')}${g.tienda.muebles[h.id + '-3'] ? mueble(g, h, 3) : ''}</div>`).join('');
    return caja('tv-verde', `<b>${tr('La cocina · {a} de {b} huecos', { a: puestos, b: SQ.HUECOS.length })}</b>`) +
      caja('tv-rojo', fila(`<span class="tv-ico">${SQ.dibujoMueble('olla-3')}</span>`, tr('Cocina de oro'), tr('Los 8 muebles dorados'), venta(g, 'dorada', 'o'))) + huecos;
  }
  function monedas(g, fotos, hoy) {
    const saco = (id, color, cinta) => caja(color, fila(`<img class="tv-ico" src="img/iconos/moneda.webp" alt="">`, tr(SQ.PRODUCTOS[id].nombre), '', venta(g, id)), cinta);
    const quedan = SQ.quedanVideos(g, hoy);
    return saco('saco1', 'tv-leche') + saco('saco2', 'tv-oro', tr('EL QUE MÁS GUSTA')) + saco('saco3', 'tv-rojo', tr('EL QUE MÁS DA')) +
      caja('tv-verde', fila(icono('video'), tr('Monedas gratis'), tr('Un anuncio, 50 monedas. Hoy quedan {n}', { n: quedan }), quedan > 0 ? boton('video', tr('Ver'), 'o') : '')) +
      caja('', `<b>${tr('Para qué sirven')}</b><small>${tr('Una pista: desde 60. Un mueble: de 100 a 500')}</small>`);
  }
  SQ.PESTANAS = SQ.congela({ ofertas: 'Ofertas', trajes: 'Trajes', muebles: 'Muebles', monedas: 'Monedas' });
  const PINTA = { ofertas, trajes, muebles, monedas };
  SQ.pintaTienda = (cual, g, fotos, hoy) => `<div class="tv-tabs">${Object.entries(SQ.PESTANAS).map(([k, v]) => boton('tab:' + k, tr(v), k === cual ? 'si' : 'no')).join('')}</div>${PINTA[cual](g, fotos, hoy)}`;

  // ---- el pase
  function premio(q, fotos) {
    if (q.monedas) return [moneda, tr('{n} monedas', { n: q.monedas })];
    if (q.pistas) return [icono('pista'), q.pistas > 1 ? tr('{n} pistas', { n: q.pistas }) : tr('1 pista')];
    if (q.traje) return [`<img src="${fotos[q.traje]}" alt="">`, tr(SQ.TRAJES[q.traje].nombre)];
    const [hueco, n] = q.mueble;
    return [SQ.dibujoMueble(`${hueco}-${n}`), tr(SQ.HUECOS.find(h => h.id === hueco).nombre)];
  }
  SQ.pintaPase = (g, fotos, hoy) => {
    const quedan = SQ.paseDias(g, hoy), p = g.tienda.pase, nivel = SQ.paseNivel(p), van = p.dia === hoy ? p.hoy : 0;
    const casilla = (n, dePago) => { const [dibujo, texto] = premio(SQ.premioPase(n, dePago), fotos); return `<div class="tv-c tv-premio ${dePago ? 'tv-oro' : ''}">${dibujo}<small>${texto}</small></div>`; };
    const escalon = n => `<div class="tv-escalon">${casilla(n, false)}<i class="${n <= nivel ? 'si' : ''}">${n}</i>${casilla(n, true)}</div>`;
    return caja('tv-verde', fila(icono('pase'), tr('Hoy: {a} de {b} zanahorias', { a: van, b: SQ.PASE.alDia }), tr('Cada puzle da una, 3 abren un premio. Quedan {n} días', { n: quedan }), '')) +
      (p.pago ? '' : caja('tv-rojo tv-centro', `<b>${tr('50 premios y 2 trajes solo del pase')}</b><small>${tr('Te llevas de golpe lo que ya has desenterrado')}</small>${boton('p:pase', tr('Pase') + ' ' + SQ.PRODUCTOS.pase.precio, 'o')}`)) +
      `<div class="tv-filas"><span>${tr('Gratis')}</span><span>${tr('Con pase')}</span></div>` + Array.from({ length: SQ.PASE.premios }, (_, i) => escalon(i + 1)).join('');
  };
})();
