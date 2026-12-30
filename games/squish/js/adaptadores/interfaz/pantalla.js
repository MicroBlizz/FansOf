// Fans of Squish · adaptador · PANTALLA (puerto `pantalla`): lo que se escribe encima del juego. Qué capa se ve, el cartel de arriba, la
// fiesta, el final del reto, la lista de puzles y los avisos.
'use strict';
SQ.$ = id => document.getElementById('sq-' + id);
SQ.creaPantalla = () => {
  const { $, iconos } = SQ, CAPAS = { juego: ['juego'], fiesta: ['fiesta'], foto: ['foto'], fin: ['fin'], inicio: ['inicio', 'barra'], tunel: [] };
  let reloj = 0;
  const vidas = n => { $('mejor').innerHTML = iconos.vidas(n); };

  function muestra(escena, E) {
    for (const [cual, capas] of Object.entries(CAPAS)) for (const c of capas) $(c).hidden = cual !== escena;
    $('lista').hidden = $('ranking').hidden = true;
    if (escena !== 'inicio') return;
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    $('marca').textContent = E.guarda.record || '';
  }
  // sin monedas la pista sale gratis (iría con anuncio) y no se enseña el precio; en el reto siempre cuesta
  const precio = ({ guarda, reto }) => { $('precio').hidden = !reto && guarda.monedas < AJUSTES.reglas.pista; };
  function cartel({ n, reto, guarda }) {
    precio({ guarda, reto });
    const duro = !reto && SQ.esDuro(n);
    $('nombre').textContent = reto ? tr('Reto {n}', { n: reto.r }) : tr(duro ? '¡Difícil! {n}' : 'Cocina {n}', { n: n + 1 });
    if (reto) vidas(reto.vidas); else $('mejor').innerHTML = iconos.estrellas(guarda.estrellas[n]);
    $('cartel').classList.toggle('sq-duro', !!reto || duro);
  }
  function extra({ vida, corona, extraRacha }, racha) {
    if (vida) return iconos.vida + tr('¡Una vida más!');
    const texto = extraRacha ? tr('Racha de {n}', { n: racha }) + '  +' + extraRacha : corona ? tr('¡Sin líos!') : '';
    return (corona ? iconos.corona : '') + texto;
  }
  function fiesta({ hechas, reto, guarda, fin: { pago } }, premio) {
    const mas = extra(premio, guarda.racha);
    $('extra').innerHTML = mas; $('extra').hidden = !mas;
    $('frase').textContent = tr(hechas === 3 ? '¡Todos contentos!' : '¡Caben todos!');
    $('ganadas').innerHTML = iconos.estrellas(hechas, '#ffd23a', '#b9794a');
    $('gano').lastElementChild.textContent = '+' + pago;
    $('gano').style.visibility = pago ? 'visible' : 'hidden'; $('doble').style.visibility = pago && !reto ? 'visible' : 'hidden';
    $('otra').hidden = hechas === 3 || !!reto;
    $('fiesta').classList.toggle('sq-solo', !!reto || !pago);
  }
  const FINALES = {
    record: () => tr('¡Récord nuevo!'), igual: () => tr('¡Igualas tu récord!'),
    casi: q => tr('¡Te has quedado a {n}!', { n: q.falta }), nada: q => tr('Récord: {n}', { n: q.antes }),
  };
  function final(hechas, que, ganado) {
    $('hasta').textContent = hechas; $('fines').textContent = FINALES[que.tipo](que);
    $('ganadas2').lastElementChild.textContent = '+' + ganado;
  }
  const colorDe = (q, i) => (q === 3 ? 'verde' : q ? 'oro' : SQ.esDuro(i) ? 'rojo' : 'naranja');
  function lista({ estrellas, corona }) {
    const toca = SQ.siguiente(estrellas);
    $('puz').innerHTML = estrellas.map((q, i) => `<button type="button" class="sq-gel sq-${colorDe(q, i)}${i === toca && !q ? ' sq-sig' : ''}" data-i="${i}" aria-label="${tr('Puzle {n}, {q} estrellas', { n: i + 1, q })}">${corona[i] ? iconos.corona : ''}${i + 1}<span class="sq-tres">${iconos.estrellas(q)}</span></button>`).join('');
    $('lista').hidden = false;
    const suyo = $('puz').querySelector('.sq-sig');
    if (suyo) suyo.scrollIntoView({ block: 'center' });
  }
  return {
    muestra, vidas, cartel, fiesta, final, lista,
    foto() {},   // la pone principal.js (foto.js)
    // i: la estrella que sale ahora; -1, todas las que falten
    saleEstrella(i) { [...$('ganadas').children].forEach((s, j) => { if (i < 0 || i === j) s.classList.add('sq-sale'); }); },
    doblado(pago) { $('gano').lastElementChild.textContent = '+' + pago; $('doble').style.visibility = 'hidden'; },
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
