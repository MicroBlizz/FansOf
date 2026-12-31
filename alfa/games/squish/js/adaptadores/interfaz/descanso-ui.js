// Fans of Squish · adaptador · DESCANSO-UI (puerto `descansoUi`): las pantallas de la tarea 1066 (cofre, mimos, siesta, puzle de hoy y
// trastada), encima del juego. Los animales y los trastos son retratos de los modelos.
'use strict';
SQ.creaDescansoUi = ({ voz, retratos, escena }) => {
  const caja = document.createElement('div');
  caja.id = 'sq-descanso'; caja.hidden = true;
  SQ.$('caja').append(caja);
  const COSAS = ['caja', 'maceta', 'olla', 'zana'], cosas = {};
  let reloj = 0;

  const pon = (padre, clase, texto, tipo = 'div') => {
    const q = document.createElement(tipo);
    q.className = clase; if (texto) q.textContent = texto;
    padre.append(q);
    return q;
  };
  const boton = (padre, color, texto, haz) => {
    const b = pon(padre, 'sq-gel ' + color, texto, 'button');
    b.type = 'button';
    b.addEventListener('click', () => { voz.pop(); haz(b); });
    return b;
  };
  // una copia del retrato: un lienzo no puede estar en dos sitios a la vez
  function copia(c) {
    const q = document.createElement('canvas');
    q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0);
    return q;
  }
  function trasto(k) {
    if (!cosas[k]) {
      const t = escena.trasto(k);
      t.position.set(3, 0, 5); t.rotation.y = -0.3;
      cosas[k] = escena.retrato([t], [2.3, 4.2, 1.4, 1.4], 160);
      t.visible = false;
    }
    return copia(cosas[k]);
  }
  // los que están en el puzle o, si no, unos cuantos de los de la cocina
  const animales = cuantos => [...new Set([...SQ.E.A.map(a => a.k), 'bunny', 'cow', 'meer', 'coon'])].filter(k => retratos[k]).slice(0, cuantos);
  function abre(que, titulo) {
    clearTimeout(reloj);
    caja.className = 'sq-d-' + que; caja.textContent = ''; caja.hidden = false;
    pon(caja, 'sq-d-titulo', titulo);
    return pon(caja, 'sq-d-medio');
  }
  const cierra = despues => () => { clearTimeout(reloj); caja.hidden = true; despues(); };
  function fila(medio, cuantos, clase) {
    const q = pon(medio, 'sq-d-fila ' + clase);
    for (const k of animales(cuantos)) { const hueco = pon(q, 'sq-d-bicho'); hueco.append(copia(retratos[k])); hueco.dataset.k = k; }
    return q;
  }
  const COFRE = '<svg viewBox="0 0 220 180" stroke="#35121a" stroke-width="5" stroke-linejoin="round" aria-hidden="true"><path d="M28 84Q28 30 110 30T192 84Z" fill="#c9702c" transform="rotate(-14 28 84)"/><g fill="#ffd23a" stroke-width="3"><circle cx="66" cy="86" r="17"/><circle cx="98" cy="74" r="19"/><circle cx="132" cy="82" r="18"/><circle cx="160" cy="90" r="15"/></g><rect x="28" y="88" width="164" height="86" rx="14" fill="#e08a36"/><path d="M28 110H192"/><rect x="92" y="96" width="36" height="42" rx="9" fill="#ffd23a"/><circle cx="110" cy="115" r="5" fill="#35121a"/></svg>';
  function cofre(q, despues) {
    const medio = abre('cofre', tr(q.semana ? '¡Semana completa!' : '¡Tramo completado!'));
    pon(medio, 'sq-d-nota', q.semana ? tr('{n} días jugando el puzle de hoy', { n: q.semana }) : tr('Niveles {a} a {b}', { a: q.desde, b: q.hasta }));
    pon(medio, 'sq-d-cofre').innerHTML = COFRE;
    pon(medio, 'sq-d-nota', tr('+{n} monedas', { n: q.monedas }));
    pon(medio, 'sq-d-nota sq-d-oro', tr('+{n} pista gratis', { n: q.pistas }));
    boton(medio, 'sq-verde', tr('Seguir'), cierra(despues));
    voz.campana(3);
  }
  function mimos(_, despues) {
    const medio = abre('mimos', tr('Rato de mimos')), fin = cierra(despues), seg = AJUSTES.reglas.mimos.segundos;
    pon(medio, 'sq-d-nota', tr('Toca para dar de merendar'));
    const barra = pon(pon(medio, 'sq-d-barra'), '', '', 'i');
    barra.style.animationDuration = seg + 's';
    fila(medio, 4, 'sq-d-grandes').addEventListener('pointerdown', e => {
      const b = e.target.closest('.sq-d-bicho');
      if (!b) return;
      voz.habla(b.dataset.k, 'mimo');
      b.classList.remove('sq-d-bota'); void b.offsetWidth; b.classList.add('sq-d-bota');
      const c = pon(b, 'sq-d-corazon');
      c.style.left = 20 + Math.random() * 60 + '%';
      setTimeout(() => c.remove(), 900);
    });
    boton(medio, 'sq-naranja', tr('Saltar'), fin);
    reloj = setTimeout(fin, seg * 1000);
  }
  function siesta(_, despues) {
    const medio = abre('siesta', tr('¡Qué sueño!')), { minutos, dobles } = AJUSTES.reglas.siesta;
    for (const b of fila(medio, 3, 'sq-d-dormidos').children) pon(b, 'sq-d-zz', 'Zz');
    pon(medio, 'sq-d-nota', tr('Si descansan {m} minutos, al volver', { m: minutos }));
    pon(medio, 'sq-d-nota sq-d-oro', tr('monedas dobles en {n} niveles', { n: dobles }));
    boton(medio, 'sq-verde', tr('A dormir'), cierra(() => despues(true)));
    boton(medio, 'sq-naranja', tr('Seguir sin regalo'), cierra(() => despues(false)));
  }
  function despierto({ dobles }) {
    const medio = abre('despierto', tr('¡Han descansado!'));
    pon(medio, 'sq-d-doble', 'x2');
    pon(medio, 'sq-d-nota sq-d-oro', tr('Monedas dobles en {n} niveles', { n: dobles }));
    fila(medio, 3, '');
    boton(medio, 'sq-verde', tr('A jugar'), cierra(() => {}));
  }
  async function comparte(hechas) {
    const texto = tr('He hecho el puzle de hoy de Fans of Squish con {n} estrellas', { n: hechas }), url = 'https://fansof.games/games/squish/';
    try {
      if (navigator.share) await navigator.share({ text: texto, url });
      else { await navigator.clipboard.writeText(texto + ' ' + url); SQ.puertos.pantalla.aviso(tr('Copiado. ¡Pégalo donde quieras!')); }
    } catch (e) {
      if (e.name === 'AbortError') return;   // quien juega ha cerrado la ventana de compartir
      console.warn('Squish: no se puede compartir', e); SQ.puertos.pantalla.aviso(tr('No se puede compartir desde aquí'));
    }
  }
  function hoy({ hechas, guarda }, despues) {
    const medio = abre('hoy', tr('Puzle de hoy')), { semana } = AJUSTES.reglas.hoy;
    pon(medio, 'sq-d-nota', tr('El mismo para todo el mundo'));
    fila(medio, 3, '');
    pon(medio, 'sq-d-nota sq-d-oro', tr('Cofre de la semana: {a} de {b} días', { a: guarda.dias % semana || semana, b: semana }));
    boton(medio, 'sq-azul', tr('Compartir'), () => comparte(hechas));
    boton(medio, 'sq-naranja', tr('Volver'), cierra(despues));
  }
  function trastada({ cosas: total }, despues) {
    const medio = abre('trastada', tr('¡La que han liado!')), fin = cierra(despues);
    pon(medio, 'sq-d-nota', tr('Toca cada cosa para recogerla'));
    const cuenta = pon(medio, 'sq-d-nota sq-d-oro', tr('Recogido {a} de {b}', { a: 0, b: total })), suelo = pon(medio, 'sq-d-suelo');
    const culpables = animales(8), culpable = pon(suelo, 'sq-d-culpable');
    culpable.append(copia(retratos[culpables[Math.floor(Math.random() * culpables.length)]]));
    pon(culpable, 'sq-d-nota', tr('Yo no he sido'));
    let van = 0;
    for (let i = 0; i < total; i++) {
      const b = pon(suelo, 'sq-d-cosa', '', 'button');
      b.type = 'button'; b.append(trasto(COSAS[i % COSAS.length]));
      // en dos columnas, cada una a su altura y torcida a su aire, sin tapar al culpable de abajo
      b.style.left = 4 + (i % 2) * 52 + Math.random() * 18 + '%'; b.style.top = Math.floor(i / 2) * 17 + Math.random() * 5 + '%';
      b.style.setProperty('--giro', Math.random() * 90 - 45 + 'deg');
      b.addEventListener('click', () => {
        if (b.classList.contains('sq-d-fuera')) return;
        b.classList.add('sq-d-fuera'); voz.pop();
        cuenta.textContent = tr('Recogido {a} de {b}', { a: ++van, b: total });
        if (van === total) { voz.campana(3); reloj = setTimeout(fin, 700); }
      });
    }
  }
  return { cofre, mimos, siesta, despierto, hoy, trastada };
};
