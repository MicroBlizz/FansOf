// Fans of Pop · RAID, los rótulos de la pantalla (adaptador de pantalla, tarea 448, nodo n4): todo lo que es texto y botón, en HTML encima del
// lienzo (css/raid.css): la cabecera (título, lo que queda de semana, cerrar y la BARRA DE VIDA del tablero o del jefe), el bocadillo del CEO, el
// chat falso, los botones de acercar y alejar, el aviso grande (sin cuenta, sin red, raid acabada) y el pie (la BARRA DE OBJETOS, el DEPÓSITO DE
// TOQUES y los premios: la barra con una parada por escalón; ella y «Ver premios» llaman a alPremios, tarea 489).
// · crea({ raiz, tr, icono, alCerrar, alZoom, alPedir, alOpciones, alPremios, objetos, alObjeto, alAnuncio }) → { muestra(si), estado(s, o), objetos(lista), di(frase), chat(m), copiado(texto), aviso(texto),
//   sacudeDeposito(), zoom(cerca) }. `objetos` = [{ k, icono, nombre }] (los botones de la barra; al tocar uno, alObjeto(k), y al tocar su marca de anuncio, alAnuncio(k)) y objetos(lista) los
//   pone al día con [{ k, n (cuántos quedan), elegido }].
//   `icono(k, px)` da el HTML de un dibujito de Pop (ppIcono). `tr` traduce; los números los escribe con puntos de millar. No sabe nada de la red ni del tablero: solo pinta lo que le dan.
'use strict';
const PP_RAID_HUD = (() => {
  // la cabecera, más alta (Pepins 01-12-2026: los botones tocaban la barra de burbujas), y el pie con el cajón de premios cerrado o abierto
  const ALTO = Object.freeze({ cabecera: 150, pie: 240, pieAbierto: 326 });
  let premiosAbierto = false;   // el cajón de premios del pie; empieza cerrado para dejar más tablero, y se queda como lo dejes
  const CHAT_LINEAS = 4, CHAT_LINEAS_PELEA = 1, CHAT_MS = 6500, BOCADILLO_MS = 3800, COPIADO_MS = 2800;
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
    <p class="pp-raid-copiado" hidden></p>
    <div class="pp-raid-pedir" hidden><button type="button" class="pp-btn2 pp-social"></button></div>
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
    const relojes = { bocadillo: null, copiado: null };
    for (const hueco of caja.querySelectorAll('.pp-raid-ico')) hueco.innerHTML = icono(hueco.dataset.k, Number(hueco.dataset.px));   // los dibujitos de Pop
    for (const o of botones) $('.pp-raid-objetos').appendChild(botonObjeto(o));
    $('.pp-raid-x').onclick = alCerrar;
    $('.pp-raid-op').innerHTML = '<img src="' + ppDibujoRuta('bi-opciones') + '" alt="" style="width:48px;height:48px">';   // el de OPCIONES de la portada: aquí no hay pausa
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
    // con la pelea a pantalla completa (tarea 488) la barra dice también en qué fase está
    function vidaJefe(j) {
      const d = { a: miles(j.vida - j.golpes), b: miles(j.vida) };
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
    // el letrero verde de «enlace copiado» al pedir ayuda (PEDIR AYUDA, js/modos/raid/adaptadores/camino.js): sale y se va solo
    function copiado(texto) {
      const c = $('.pp-raid-copiado');
      c.textContent = texto; c.hidden = false;
      clearTimeout(relojes.copiado);
      relojes.copiado = setTimeout(() => { c.hidden = true; }, COPIADO_MS);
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
      if (!si) { $('.pp-raid-chat').innerHTML = ''; $('.pp-raid-bocadillo').hidden = true; aviso(''); clearTimeout(relojes.bocadillo); $('.pp-raid-copiado').hidden = true; clearTimeout(relojes.copiado); }
    }
    // los dos lienzos de la cabecera (los pinta la pantalla cada fotograma) y si se ven
    const cabecera = () => ({ mapa: $('.pp-raid-mapa canvas'), ceo: $('.pp-raid-ceo canvas') });
    function enCabecera(mapa, ceo) { $('.pp-raid-mapa').hidden = !mapa; $('.pp-raid-ceo').hidden = !ceo; }
    return Object.freeze({ muestra, estado, objetos, di, chat, copiado, aviso, sacudeDeposito, zoom, cabecera, enCabecera, enPelea });
  }
  // lo que ocupan la cabecera y el pie ahora (el pie, según esté abierto el cajón de premios)
  const alto = () => ({ cabecera: ALTO.cabecera, pie: premiosAbierto ? ALTO.pieAbierto : ALTO.pie });
  return Object.freeze({ ALTO, alto, crea, miles, ayudas });
})();
