// Fans of Squish · adaptador · PANTALLA (puerto `pantalla`): lo que se escribe encima del juego. Qué capa se ve, el cartel de arriba, la
// fiesta, el final del reto, la lista de puzles y los avisos.
'use strict';
SQ.$ = id => document.getElementById('sq-' + id);
SQ.creaPantalla = () => {
  const { $, iconos } = SQ, CAPAS = { juego: ['juego'], fiesta: ['fiesta'], foto: ['foto'], fin: ['fin'], inicio: ['inicio', 'barra'], tunel: [] };
  const CON_BOLSA = ['juego', 'fiesta', 'fin'], bolsa = SQ.creaBolsa();
  let reloj = 0;
  const vidas = n => { $('mejor').innerHTML = iconos.vidas(n); };

  function muestra(escena, E) {
    for (const [cual, capas] of Object.entries(CAPAS)) for (const c of capas) $(c).hidden = cual !== escena;
    $('bolsa').hidden = !CON_BOLSA.includes(escena); $('bolsa').classList.toggle('sq-en-fiesta', escena === 'fiesta'); $('bolsa').classList.toggle('sq-en-fin', escena === 'fin');
    $('lista').hidden = $('ranking').hidden = $('puerta').hidden = $('retos').hidden = $('desafio').hidden = $('libro').hidden = true;
    if (escena !== 'inicio') return;
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    $('marca').textContent = E.guarda.record || '';
    $('nivel').textContent = E.guarda.estrellas.every(e => e) ? '' : tr('Nivel {n}', { n: SQ.tocaAhora(E.guarda.estrellas, SQ.abierta) + 1 });
    $('album').hidden = !SQ.puertos.album;
    if (SQ.puertos.album) $('album').classList.toggle('sq-premio', SQ.albumHayPremio(E.guarda.album));
    $('casa').classList.toggle('sq-con-huerto', SQ.abierta(1));
    for (const q of ['hoy', 'trastada']) $(q).hidden = !SQ.puertos.descanso;
    if (SQ.puertos.descanso) { $('hoy').classList.toggle('sq-nuevo', E.guarda.hoy !== SQ.dia(SQ.puertos.hora())); $('trastada').classList.toggle('sq-nuevo', SQ.hayTrastada()); }
    $('huerto').hidden = $('letrero-huerto').hidden = !SQ.existe(1);
    const faltan = SQ.faltanEstrellas(1, E.guarda.estrellas), pide = SQ.HABITACIONES[1].pide;
    $('letrero-huerto').innerHTML = tr('Huerto') + (faltan && !SQ.abierta(1) ? ` <b>${pide - faltan}/${pide}${iconos.estrella}</b>` : '');
  }
  // lo que cuesta la siguiente pista; al acabarse, el botón se apaga. Sin monedas iría con anuncio y no se enseña el precio
  function precio({ guarda, reto, pistas }) {
    bolsa.pon(guarda.monedas);
    const q = SQ.precioPista(pistas, guarda.monedas, !!reto, AJUSTES.reglas.pistas);
    $('pis').classList.toggle('sq-gastada', !q);
    const soloAnuncio = !!q && q.anuncio && !q.paga, [video, moneda, cifra] = $('precio').children;
    $('precio').hidden = !q;
    video.toggleAttribute('hidden', !soloAnuncio); moneda.hidden = cifra.hidden = soloAnuncio;
    if (q) cifra.textContent = q.cuesta;
    if (q && !reto && (guarda.pistasGratis > 0 || SQ.hayPistaDelDia({ guarda, reto }))) { video.toggleAttribute('hidden', true); moneda.hidden = true; cifra.hidden = false; cifra.textContent = tr('Gratis'); }
    $('pis').classList.toggle('sq-largo', !!q && !soloAnuncio && q.cuesta >= 1000);   // con cuatro cifras o más, letra más chica
  }
  // desde la segunda se elige: monedas o anuncio
  function eligePista({ cuesta, paga }) {
    $('con-monedas').lastElementChild.textContent = cuesta; $('con-monedas').classList.toggle('sq-gastada', !paga);
    $('elige').hidden = false;
  }
  const titulo = n => (SQ.esDuro(n) ? '¡Difícil! {n}' : SQ.habitacionDe(n) ? 'Huerto {n}' : 'Cocina {n}');
  function cartel({ n, reto, guarda, pistas }) {
    precio({ guarda, reto, pistas }); $('elige').hidden = true;
    const duro = !reto && SQ.esDuro(n);
    $('nombre').textContent = reto ? tr('Reto {n}', { n: reto.r }) : n === -2 ? tr('Puzle de hoy') : tr(titulo(n), { n: n + 1 });
    if (reto) vidas(reto.vidas); else $('mejor').innerHTML = iconos.estrellas(guarda.estrellas[n] || 0);
    $('cartel').classList.toggle('sq-duro', !!reto || duro);
  }
  function extra({ vida, corona, extraRacha }, racha) {
    if (vida) return iconos.vida + tr('¡Una vida más!');
    const texto = extraRacha ? tr('Racha de {n}', { n: racha }) + '  +' + extraRacha : corona ? tr('¡Sin líos!') : '';
    return (corona ? iconos.corona : '') + texto;
  }
  function fiesta({ n, hechas, reto, guarda, fin }, premio) {
    const { pago } = fin;
    amigos(fin, !!SQ.puertos.amigos);
    const mas = extra(premio, guarda.racha);
    $('extra').innerHTML = mas; $('extra').hidden = !mas;
    $('frase').textContent = tr(hechas === 3 ? '¡Todos contentos!' : '¡Caben todos!');
    $('ganadas').innerHTML = iconos.estrellas(hechas, '#ffd23a', '#b9794a');
    $('gano').lastElementChild.textContent = '+' + pago;
    $('gano').style.visibility = pago ? 'visible' : 'hidden'; $('doble').style.visibility = pago && !reto ? 'visible' : 'hidden'; $('doble').disabled = false;
    [...$('ganadas').children].forEach((s, i) => s.classList.toggle('sq-ganada', i < hechas));   // esas las pone el 3D, de gelatina
    bolsa.vuelan(guarda.monedas, $('gano'));
    $('otra').hidden = hechas === 3 || !!reto; $('a-casa').hidden = !!reto; $('a-lista').hidden = !!reto || n === -2;
    $('fiesta').classList.toggle('sq-solo', !!reto || !pago);
  }
  const DUELOS = { ganas: '¡Has ganado a {de}!', pierdes: '{de} te gana', empate: '¡Empate con {de}!' };
  // el botón de retar y, si se venía del reto de un amigo, quién gana
  function amigos({ mia, duelo }, si) {
    $('reta-amigo').hidden = !si || !mia;
    if (mia) $('tiempo').textContent = mia.s + ' s';
    $('duelo').hidden = !si || !duelo;
    if (!duelo) return;
    const de = duelo.de || tr('tu amigo');
    $('duelo').textContent = `${tr(DUELOS[duelo.que], { de })} ${duelo.mio} s · ${duelo.suyo} s`;
  }
  function retos({ record, recordHuerto }) {
    $('record-cocina').textContent = record ? tr('Récord: {n}', { n: record }) : '';
    $('record-huerto').textContent = recordHuerto ? tr('Récord: {n}', { n: recordHuerto }) : '';
    $('retos').hidden = false;
  }
  const FINALES = {
    record: () => tr('¡Récord nuevo!'), igual: () => tr('¡Igualas tu récord!'),
    casi: q => tr('¡Te has quedado a {n}!', { n: q.falta }), nada: q => tr('Récord: {n}', { n: q.antes }),
  };
  function final(hechas, que, ganado) {
    $('hasta').textContent = hechas; $('fines').textContent = FINALES[que.tipo](que);
    $('ganadas2').lastElementChild.textContent = '+' + ganado;
    $('podio2').hidden = !SQ.puertos.liga && !!(SQ.E.reto && SQ.E.reto.huerto);   // su ranking aún no está abierto
  }
  const colorDe = (q, i) => (q === 3 ? 'verde' : q ? 'oro' : SQ.esDuro(i) ? 'rojo' : 'naranja');
  const COFRE = '<svg class="sq-cofre" viewBox="0 0 24 20" aria-hidden="true" stroke="#35121a" stroke-width="1.6" stroke-linejoin="round"><path d="M2 9Q2 2 12 2T22 9Z" fill="#c9702c"/><path d="M2 9h20v9H2z" fill="#e08a36"/><path d="M9.500 8h5v5h-5z" fill="#ffd23a"/></svg>';
  function lista({ estrellas, corona, cofres }, cual = 0) {
    const { desde, hasta } = SQ.HABITACIONES[cual], toca = SQ.tocaEn(cual, estrellas), tramos = !!SQ.puertos.porTramos, { largo } = AJUSTES.reglas.tramo;   // por tramos (tarea 1078): solo en la alfa
    $('lista-titulo').textContent = tr(cual ? 'El huerto' : 'La cocina'); $('lista').classList.toggle('sq-del-huerto', !!cual);
    function boton(i) {
      const q = estrellas[i], color = tramos && !q && SQ.esFacil(i) ? 'azul' : colorDe(q, i), cofre = tramos && (i + 1) % largo === 0 && !cofres[Math.floor(i / largo)];
      return `<button type="button" class="sq-gel sq-${color}${i === toca && !q ? ' sq-sig' : ''}" data-i="${i}" aria-label="${tr('Puzle {n}, {q} estrellas', { n: i + 1, q })}">${corona[i] ? iconos.corona : ''}${cofre ? COFRE : ''}${i + 1}<span class="sq-tres">${iconos.estrellas(q)}</span></button>`;
    }
    const todos = Array.from({ length: hasta - desde }, (_, j) => desde + j);
    // por tramos (tarea 1066): cada diez con su rótulo y, arriba, qué quiere decir cada color
    const porTramos = () => `<div class="sq-leyenda"><span class="sq-l-duro">${tr('Rojo: difícil')}</span><span class="sq-l-facil">${tr('Azul: facilito')}</span><span class="sq-l-cofre">${COFRE}${tr('Cofre al acabar el tramo')}</span></div>` +
      todos.filter(i => i % largo === 0).map(i => `<section class="sq-tramo"><b>${tr('{a} a {b}', { a: i + 1, b: i + largo })}</b>${todos.slice(i - desde, i - desde + largo).map(boton).join('')}</section>`).join('');
    $('puz').classList.toggle('sq-por-tramos', tramos);
    $('puz').innerHTML = tramos ? porTramos() : todos.map(boton).join('');
    $('lista').hidden = false;
    const suyo = $('puz').querySelector('.sq-sig');
    if (suyo) suyo.scrollIntoView({ block: 'center' });
  }
  // la puerta cerrada: cuántas estrellas faltan, y el botón para ir a buscarlas
  function puerta(cual, estrellas) {
    const faltan = SQ.faltanEstrellas(cual, estrellas);
    $('faltan').innerHTML = faltan + iconos.estrella;
    $('puerta').hidden = false;
  }
  return {
    puerta, retos, eligePista, cierraPista() { $('elige').hidden = true; },
    muestra, vidas, cartel, fiesta, final, lista,
    foto() {},   // la pone principal.js (foto.js)
    // i: la estrella que sale ahora; -1, todas las que falten
    saleEstrella(i) { [...$('ganadas').children].forEach((s, j) => { if (i < 0 || i === j) s.classList.add('sq-sale'); }); },
    doblado(pago, monedas) { bolsa.vuelan(monedas, $('doble')); $('gano').lastElementChild.textContent = '+' + pago; $('doble').disabled = true; },   // ya cobrado: se queda transparente, sin hueco
    precio,
    musica(si) { for (const b of document.querySelectorAll('.sq-musica')) b.classList.toggle('sq-no', !si); },
    aviso(texto, ms = 1500) {
      const q = $('aviso');
      q.textContent = texto; q.classList.add('sq-si');
      clearTimeout(reloj);
      reloj = setTimeout(() => q.classList.remove('sq-si'), ms);
    },
    carga(cuanto, texto) { $('carga').querySelector('i').style.setProperty('--p', cuanto + '%'); if (texto) $('carga').querySelector('span').textContent = texto; },
  };
};
