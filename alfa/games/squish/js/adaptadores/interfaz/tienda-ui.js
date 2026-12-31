// Fans of Squish · adaptador · TIENDA: abre la tienda y el pase, atiende sus botones y enseña la compra y el anuncio de mentira (tarea 1070).
'use strict';
SQ.creaTiendaUi = ({ escena, pantalla, voz, suena }) => {
  const { $, E } = SQ, ancho = () => $('caja').clientWidth / 412;
  const nuevo = (id, padre = $('caja')) => { const d = document.createElement('div'); d.id = 'sq-' + id; d.hidden = true; padre.append(d); return d; };
  const ventana = nuevo('vende'), encima = nuevo('encima'), muebles = nuevo('muebles', $('casa')), fotos = {};
  let cual = 'ofertas';
  $('casa').insertBefore(muebles, $('vivos'));   // los animales pasan por delante de los muebles

  // cada animal con su traje, sacado del 3D del juego
  function foto(k, traje) {
    const a = E.todos.find(q => q.k === k), seVe = a.b.g.visible, sitio = [a.x, a.y], w = a.w + 0.6, h = a.h + 1;
    a.b.ve(true); a.b.prenda(traje); a.x = 3; a.y = 5; a.b.pon(3, 5, 0); a.mira = [0, 0]; a.pintaCara();
    a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
    const url = escena.retrato([a.b.g], [3 - w / 2, 5 - h / 2 - 0.3, w, h], 220).toDataURL();
    a.ponTraje(); a.b.ve(seVe); [a.x, a.y] = sitio; a.b.pon(a.x, a.y, 0);
    return url;
  }
  function retrata() {
    for (const [id, q] of Object.entries(SQ.TRAJES)) fotos[id] = fotos[id] || foto(q.de[0], id);
    fotos.vaca = fotos.vaca || foto('vaca', '');
  }
  function pinta() {
    const hoy = SQ.hoyDinero(), pase = cual === 'pase', donde = ventana.querySelector('.tv-cuerpo'), alto = donde ? donde.scrollTop : 0;
    ventana.style.zoom = ancho();
    ventana.innerHTML = `<div class="tv-cab"><button type="button" class="tv-atras" data-a="cierra" aria-label="${tr('Volver')}">&#8249;</button><b>${tr(pase ? 'El túnel' : 'La tienda')}</b>` +
      `<span class="tv-bolsa"><img src="img/iconos/moneda.webp" alt="">${E.guarda.monedas}</span></div><div class="tv-cuerpo">${pase ? SQ.pintaPase(E.guarda, fotos, hoy) : SQ.pintaTienda(cual, E.guarda, fotos, hoy)}</div>`;
    ventana.querySelector('.tv-cuerpo').scrollTop = alto;
  }
  function abre(pestana = 'ofertas') { cual = pestana; retrata(); ventana.hidden = false; ventana.innerHTML = ''; pinta(); }

  // una ventanita encima de todo; `botones` es [texto, color, lo que hace]
  function pregunta(titulo, dentro, botones) {
    encima.style.zoom = ancho();
    encima.innerHTML = `<div class="tv-c tv-centro"><b>${titulo}</b>${dentro}<div class="tv-der"></div></div>`;
    for (const [texto, color, haz] of botones) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tv-b ' + color; b.textContent = texto;
      b.onclick = () => { suena(); voz.pop(); encima.hidden = true; if (haz) haz(); };
      encima.querySelector('.tv-der').append(b);
    }
    encima.hidden = false;
  }
  const anuncio = (despues, cerrar = 'Cerrar') => pregunta(tr('Aquí va el anuncio'), `<div class="tv-anuncio"><img src="img/iconos/video.webp" alt=""></div><small>${tr('Es de mentira: estamos en pruebas')}</small>`, [[tr(cerrar), '', despues]]);
  const guardaYPinta = () => { SQ.salva(); if (!ventana.hidden) pinta(); enCasa(0); };
  function compra(id, despues) {
    const q = SQ.PRODUCTOS[id];
    pregunta(tr(q.nombre), `<small>${tr('Compra de mentira: estamos en pruebas y no se cobra nada')}</small>`, [
      [tr('No'), 'r', despues],
      [tr('Comprar') + ' ' + q.precio, '', () => {
        if (SQ.compraProducto(E.guarda, id, SQ.hoyDinero())) pantalla.aviso(tr(id === 'leche' || id === 'jarra' ? '¡Muuuchas gracias!' : '¡Tuyo!'));
        vestirTodos(); guardaYPinta(); if (despues) despues();
      }],
    ]);
  }
  const vestirTodos = () => E.todos.forEach(a => a.ponTraje());
  const ACCIONES = {
    cierra() { ventana.hidden = true; pantalla.muestra('inicio', E); enCasa(0); },
    tab(k) { cual = k; ventana.innerHTML = ''; pinta(); },
    p: id => compra(id),
    t: id => pregunta(tr(SQ.TRAJES[id].nombre), `<img class="tv-grande" src="${fotos[id]}" alt=""><small>${tr('Compra de mentira: estamos en pruebas y no se cobra nada')}</small>`, [
      [tr('No'), 'r'], [tr('Comprar') + ' ' + SQ.TRAJES[id].precio, '', () => { SQ.compraTraje(E.guarda, id); vestirTodos(); guardaYPinta(); }]]),
    o: id => pregunta(tr(SQ.TRAJES[id].nombre), `<img class="tv-grande" src="${fotos[id]}" alt="">`, [[tr('Cerrar'), 'r']]),
    v(id) { SQ.viste(E.guarda, id); vestirTodos(); guardaYPinta(); },
    m(hueco, n) { if (SQ.ponMueble(E.guarda, hueco, Number(n)) === 'sin_monedas') pantalla.aviso(tr('Te faltan monedas')); else guardaYPinta(); },
    video: () => anuncio(() => { SQ.cobraVideo(E.guarda, SQ.hoyDinero()); guardaYPinta(); }),
  };
  ventana.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const [que, ...resto] = b.dataset.a.split(':');
    suena(); voz.pop(); ACCIONES[que](...resto);
  });
  // lo comprado que se ve en el inicio: los muebles puestos y la taza de la vaquita
  function enCasa(dado) {
    const t = E.guarda.tienda, puestos = Object.values(t.sala);
    muebles.hidden = false;
    muebles.innerHTML = puestos.map(id => `<span class="tv-en-${id.split('-')[0]}">${SQ.dibujoMueble(id)}</span>`).join('');
    $('tengo').lastElementChild.textContent = E.guarda.monedas;
    if (dado) pantalla.aviso(tr('Tu tarjeta: +{n} monedas', { n: dado }), 2500);
  }
  return {
    abre, enCasa, pase: () => abre('pase'),
    anuncio: despues => anuncio(despues, 'Seguir'),
    oferta: despues => pregunta(tr('Tarjeta de 30 días'), `<img class="tv-grande" src="img/iconos/cofre.webp" alt=""><small>${tr('6.500 monedas, día a día')}</small>`, [[tr('Ahora no'), 'r', despues], [SQ.PRODUCTOS.tarjeta.precio, 'o', () => compra('tarjeta', despues)]]),
  };
};
