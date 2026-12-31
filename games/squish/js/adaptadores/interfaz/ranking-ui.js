// Fans of Squish · adaptador · RANKING en pantalla: las pestañas (puzle de hoy, liga de amigos y los dos Retos) y ponerse nombre la primera vez.
// Sin SQ.puertos.liga (la web de verdad, hasta el sí) solo sale el Reto de la cocina, sin pestañas.
'use strict';
SQ.creaRankingUi = (ranking, guarda, salva) => {
  const { $ } = SQ, crea = (etiqueta, clase, texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
  let turno = 0, cual = 'cocina';   // si se cierra o se cambia de pestaña mientras llega la respuesta, no se pinta
  const dice = texto => $('filas').replaceChildren(crea('p', 'sq-vacio', texto));
  const VALOR = {
    cocina: f => f.rondas, huerto: f => f.rondas,
    hoy: f => `${f.estrellas}★ ${f.segundos} s`, liga: f => (f.dias ? `${f.estrellas}★` : '—'),
  };
  const VACIO = { hoy: 'Aún nadie ha hecho el puzle de hoy. ¡Estrénalo!', cocina: 'Aún no hay nadie. ¡Estrénalo!', huerto: 'Aún no hay nadie. ¡Estrénalo!' };
  function fila(f) {
    const q = crea('div', 'sq-fila' + (f.yo ? ' sq-yo' : '') + (f.puesto <= 3 ? ' sq-podio-' + f.puesto : ''));
    q.append(crea('b', 'sq-puesto', f.puesto), crea('span', '', f.nombre || tr('Sin nombre')), crea('b', '', VALOR[cual](f)));
    return q;
  }
  // la liga: quién se llevó la corona la semana pasada, quién quedó el último, y el botón para meter a más gente
  function liga({ lista, pasada }) {
    const nombre = q => (q.yo ? tr('Tú') : q.nombre || tr('Sin nombre')), trozos = [];
    if (pasada) {
      const corona = crea('p', 'sq-pasada');
      corona.innerHTML = SQ.iconos.corona;
      corona.append(crea('span', '', tr('Corona de la semana pasada: {n}', { n: nombre(pasada.primero) })));
      trozos.push(corona, crea('p', 'sq-ultimo', tr('{n} quedó el último. Las ardillas aún se ríen.', { n: nombre(pasada.ultimo) })));
    }
    trozos.push(...lista.map(fila));
    if (lista.length < 2) trozos.push(crea('p', 'sq-vacio', tr('Invita a un amigo: cada puzle de hoy suma sus estrellas y el lunes hay corona.')));
    const invita = Object.assign(crea('button', 'sq-gel sq-verde sq-invita', tr('Invitar a un amigo')), { type: 'button' });
    invita.addEventListener('click', () => SQ.puertos.retoAmigo.invita());
    $('filas').replaceChildren(...trozos, invita);
  }
  function pinta(datos) {
    if (cual === 'liga') { liga(datos); return; }
    const { lista, yo } = datos, mia = yo && !lista.some(f => f.yo) ? [fila(yo)] : [];
    if (lista.length) $('filas').replaceChildren(...lista.map(fila), ...mia); else dice(tr(VACIO[cual]));
  }
  function pideNombre(si) {
    $('mote').hidden = !si; $('cambia').hidden = si || !guarda().nombre;
    $('mote-aviso').textContent = '';
    if (si) { $('mote-texto').value = guarda().nombre; $('mote-texto').placeholder = tr('Tu nombre'); $('mote-texto').setAttribute('aria-label', tr('Tu nombre')); }
  }
  async function pide() {
    const mio = ++turno;
    try {
      const datos = await ranking.lista(cual, SQ.dia(SQ.puertos.hora()));
      if (mio !== turno) return;
      if ((datos.nombre || '') !== guarda().nombre) { guarda().nombre = datos.nombre || ''; salva(); }   // manda el del servidor: puede que se cambiara en otro aparato
      pinta(datos); pideNombre(!guarda().nombre);
    } catch (e) {
      console.warn('Squish: no se carga el ranking', e);
      if (mio === turno) dice(tr('Ahora no hay conexión. Prueba luego.'));
    }
  }
  function ve(pestana) {
    cual = pestana;
    for (const b of $('pestanas').children) b.classList.toggle('sq-puesta', b.dataset.cual === cual);
    $('mote').hidden = $('cambia').hidden = true; $('mote-aviso').textContent = '';
    if (!ranking.activa) { turno++; dice(tr('Ahora no hay conexión. Prueba luego.')); return; }
    dice(tr('Un momento...'));
    pide();
  }
  function abre(pestana) {
    const todas = !!SQ.puertos.liga;
    $('ranking').hidden = false; $('pestanas').hidden = !todas;
    ve(todas ? pestana : 'cocina');
  }
  async function apunta(e) {
    e.preventDefault();
    const nombre = $('mote-texto').value.trim(), boton = $('mote').querySelector('button');
    if (nombre.length < 3) { $('mote-aviso').textContent = tr('Pon al menos 3 letras.'); return; }
    boton.disabled = true;
    try {
      await ranking.ponNombre(nombre);
      $('mote-texto').blur();
      await pide();
    } catch (fallo) {
      console.warn('Squish: no se guarda el nombre', fallo);
      $('mote-aviso').textContent = /nombre_/.test(String(fallo && fallo.message)) ? tr('Ese nombre no vale. Prueba con otro.') : tr('No se ha podido guardar. Prueba otra vez.');
    }
    boton.disabled = false;
  }
  $('mote').addEventListener('submit', apunta);
  $('cambia').addEventListener('click', () => pideNombre(true));
  $('pestanas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SQ.puertos.voz.pop(); ve(b.dataset.cual); } });
  return { abre, cierra() { turno++; $('ranking').hidden = true; } };
};
