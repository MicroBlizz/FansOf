// Fans of Pop · La BIBLIOTECA DE POPS en pantalla (tarea 708, ADR 422; Pepins: «muy bonito, cozy, kawaii, flocked»): la rejilla de los 44
// pops con su contador «N de 44», la barrita del cofre, las estrellas de maestría y el marco dorado. Sale en la pestaña «Pops» de la tienda
// y desde el perfil. Tocar uno que tienes te lo pone (y suena como él); uno que falta dice dónde se gana. Estilo en css/pops.css.
// Las ventanas de «¡Pop nuevo!», «¡Tu pop brilla!» y el cofre están en pops-ventanas.js.
'use strict';
const PP_POPS_VISTA = (() => {
  const R = PP_POPS_R, J = PP_POPS_JUEGO;
  const CLASICOS = { liso: 'Liso', boton: 'Botón', macaron: 'Macaron', helado: 'Helado' };
  const dato = id => PP_POPS.find(p => p.id === id);
  const ESPECIALES = { navidad: 'Bola de Navidad' };   // los de evento (tipo 'especial'), sin mundo
  const nombre = id => (CLASICOS[id] ? tr(CLASICOS[id]) : ESPECIALES[id] ? tr(ESPECIALES[id]) : tr(PP_MUNDOS[dato(id).mundo].nombre));
  const pista = id => (dato(id).tipo === 'especial' ? tr('Premio del Mundo de Nieve') : tr('Gana el mundo {n}', { n: dato(id).mundo + 1 }));

  // el pop `id` con una cara al azar de su tema en un lienzo de `lado` px (a doble resolución); `falta`: sin tenerlo, en sombra
  function pinta(cv, id, falta, k) {
    const c = cv.getContext('2d'), L = cv.width;
    c.clearRect(0, 0, L, L);
    if (!ppDibujaEn(c, R.sprite(id, 'arriba'), L / 2, L / 2, L * 0.92, true)) return;
    if (falta) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(214,140,170,0.9)'; c.fillRect(0, 0, L, L); c.globalCompositeOperation = 'source-over'; return; }
    const tinta = R.tintaClara(id, PP_POPS) ? '#ffeef3' : PP_CARA_TINTA;
    ppPintaCaraPartes(c, L / 2, L / 2 + L * 0.02, L * 0.3, PP_POPS_CARAS.elige(id, 'despierta', k, 7), 1, 0.4, k, tinta, PP_POPS_TRAZOS.tablas);
    if (J.brillante(id)) PP_POPS_BRILLO.pinta(c, L / 2, L / 2 + 4, L * 0.4, k, 1, 0.1, id);
  }
  function muestra(id, lado, falta = false, k = 0) {
    const cv = document.createElement('canvas'); cv.width = cv.height = lado * 2; cv.style.width = cv.style.height = lado + 'px';
    cv.className = 'pp-pop-dibujo'; cv.style.animationDelay = (-(k % 7) * 0.35) + 's';   // cada uno bota a su ritmo
    pinta(cv, id, falta, k);
    J.carga(id, ['arriba']).then(() => pinta(cv, id, falta, k));
    return cv;
  }

  // las 3 estrellas de maestría (llenas las ganadas)
  function estrellas(id) {
    const n = R.maestria(J.estado(), id, PP_CFG.pops.maestria);
    return `<span class="pp-pop-est">${[1, 2, 3].map(e => `<i class="${e <= n ? 'pp-on' : ''}"></i>`).join('')}</span>`;
  }

  function carta(id, k, repinta) {
    const E = J.estado(), tiene = !!E.tiene[id], puesto = E.puesta === id, oro = tiene && R.dorado(E, id, PP_CFG.pops.maestria);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-pop-carta' + (tiene ? '' : ' pp-pop-falta') + (puesto ? ' pp-pop-puesto' : '') + (oro ? ' pp-pop-oro' : '');
    b.appendChild(muestra(id, 64, !tiene, k));
    b.insertAdjacentHTML('beforeend', `<span class="pp-pop-nombre">${ppEsc(nombre(id))}</span>${tiene ? estrellas(id) : `<small>${ppEsc(pista(id))}</small>`}${puesto ? `<b class="pp-pop-marca">${tr('Puesto')}</b>` : ''}`);
    b.onclick = () => {
      if (!tiene) { play('select'); ppFlota(pista(id), null, 'bajo', '#e0558f'); return; }
      if (!R.conArte(id)) { play('select'); ppFlota(tr('Su dibujo llega pronto'), null, 'bajo', '#e0558f'); return; }   // sin arte aún (`arte: false`)
      J.pon(id); play('ppPopTablero', k); repinta();
    };
    return b;
  }
  // «Uno por mundo»: sin pop puesto, cada mundo con el suyo de siempre
  function cartaMundo(repinta) {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-pop-carta pp-pop-mundo' + (J.estado().puesta ? '' : ' pp-pop-puesto');
    b.innerHTML = `<span class="pp-pop-mundos"><i></i><i></i><i></i></span><span class="pp-pop-nombre">${tr('Uno por mundo')}</span><small>${tr('Cada mundo con su skin')}</small>${J.estado().puesta ? '' : `<b class="pp-pop-marca">${tr('Puesto')}</b>`}`;
    b.onclick = () => { J.pon(null); play('select'); repinta(); };
    return b;
  }

  // la cabecera: «N de 44» con su barrita y cuánto falta para el siguiente cofre
  function cabecera() {
    const E = J.estado(), n = R.cuenta(E), cada = PP_CFG.pops.cofreCada, sinLiso = n.tiene - 1, hacia = sinLiso % cada;
    const listo = J.cofres() > 0;
    return `<div class="pp-pops-cab"><div class="pp-pops-cuenta"><b>${tr('{n} de {t}', { n: n.tiene, t: n.total })}</b>
      <span class="pp-pops-barra"><i style="width:${Math.round(n.tiene / n.total * 100)}%"></i></span></div>
      <div class="pp-pops-cofre${listo ? ' pp-listo' : ''}">${ppIcono('i-cofre', 30)}<span>${listo ? tr('¡Cofre listo!') : tr('Cofre: {n} de {t}', { n: hacia, t: cada })}</span></div></div>`;
  }

  // la fila «Sonido al hacer pop» (tarea 863): «El de tu pop» y un botón por sonido; los que aún no tienes, apagados y con borde de puntos. Tocar uno lo hace
  // sonar y lo pone
  function filaSonido(repinta) {
    const f = document.createElement('div'); f.className = 'pp-pops-sonido';
    f.innerHTML = `<b>${tr('Sonido al hacer pop')}</b>`;
    const fila = document.createElement('div'); fila.className = 'pp-pops-sonidos'; f.appendChild(fila);
    const tienes = J.sonidos(), elegido = J.sonido(), N = PP_POPS_REVENTAR.NOMBRES;
    const boton = (txt, clase, toca) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pops-son ' + clase; b.textContent = txt;
      if (toca) b.onclick = toca; else b.disabled = true;
      fila.appendChild(b);
    };
    boton(tr('El de tu pop'), elegido ? '' : 'pp-puesto', () => { J.ponSonido(null); play('ppPopTablero', 2); repinta(); });
    Object.keys(N).forEach(t => {
      if (!tienes.includes(t)) return boton(tr(N[t]), 'pp-cerrado');
      boton(tr(N[t]), elegido === t ? 'pp-puesto' : '', () => { J.ponSonido(t); PP_POPS_REVENTAR.prueba(t); repinta(); });
    });
    return f;
  }

  // la biblioteca dentro de `caja`; `repinta` la vuelve a pintar entera (tras poner un pop o abrir el cofre)
  function pintaEn(caja, repinta) {
    caja.insertAdjacentHTML('beforeend', cabecera());
    const cofre = caja.querySelector('.pp-pops-cofre.pp-listo');
    if (cofre) cofre.onclick = () => PP_POPS_VENTANAS.cofre(repinta);
    caja.appendChild(filaSonido(repinta));
    const rej = document.createElement('div'); rej.className = 'pp-pops-rejilla';
    rej.appendChild(cartaMundo(repinta));
    PP_POPS.forEach((p, k) => rej.appendChild(carta(p.id, k, repinta)));
    caja.appendChild(rej);
    ppTutorial('popsBiblioteca');
  }

  // la pestaña «Pops» de la tienda (PP_TIENDA_PESTANAS, js/comun/tienda/tienda-venta.js)
  const tienda = (tarjeta, caja) => pintaEn(caja, () => ppTienda());

  // la biblioteca en su ventana (desde el perfil); VOLVER lleva a `vuelta`
  function ventana(vuelta) {
    const t = ppAbre(`<h2>${tr('Mis pops')}</h2>`, true); t.classList.add('pp-pops-ventana');
    const caja = document.createElement('div'); caja.className = 'pp-packs pp-pops-caja'; t.appendChild(caja);
    pintaEn(caja, () => ventana(vuelta));
    ppBotonVolver(t, () => { ppCierra(); if (vuelta) vuelta(); });
  }

  // el botón del perfil: «Mis pops N de 43»
  function botonPerfil(vuelta) {
    const n = R.cuenta(J.estado()), b = document.createElement('button'); b.type = 'button'; b.className = 'pp-btn2 pp-pops-boton';
    b.textContent = tr('Mis pops: {n} de {t}', { n: n.tiene, t: n.total });
    b.onclick = () => { play('select'); ventana(vuelta); };
    return b;
  }

  return Object.freeze({ nombre, muestra, tienda, ventana, botonPerfil });
})();
