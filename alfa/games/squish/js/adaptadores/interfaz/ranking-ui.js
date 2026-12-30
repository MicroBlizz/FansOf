// Fans of Squish · adaptador · RANKING en pantalla: los que más rondas aguantan en el Reto sin fin, y ponerse nombre la primera vez.
'use strict';
SQ.creaRankingUi = (ranking, guarda, salva) => {
  const { $ } = SQ, crea = (etiqueta, clase, texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
  let turno = 0;   // si se cierra mientras llega la respuesta, no se pinta nada
  const dice = texto => $('filas').replaceChildren(crea('p', 'sq-vacio', texto));
  function fila(f) {
    const q = crea('div', 'sq-fila' + (f.yo ? ' sq-yo' : '') + (f.puesto <= 3 ? ' sq-podio-' + f.puesto : ''));
    q.append(crea('b', 'sq-puesto', f.puesto), crea('span', '', f.nombre), crea('b', '', f.rondas));
    return q;
  }
  function pinta({ lista, yo }) {
    const mia = yo && !lista.some(f => f.yo) ? [fila(yo)] : [];
    if (lista.length) $('filas').replaceChildren(...lista.map(fila), ...mia); else dice(tr('Aún no hay nadie. ¡Estrénalo!'));
  }
  function pideNombre(si) {
    $('mote').hidden = !si; $('cambia').hidden = si || !guarda().nombre;
    $('mote-aviso').textContent = '';
    if (si) { $('mote-texto').value = guarda().nombre; $('mote-texto').placeholder = tr('Tu nombre'); $('mote-texto').setAttribute('aria-label', tr('Tu nombre')); }
  }
  async function pide() {
    const mio = ++turno;
    try {
      const datos = await ranking.lista();
      if (mio !== turno) return;
      if ((datos.nombre || '') !== guarda().nombre) { guarda().nombre = datos.nombre || ''; salva(); }   // manda el del servidor: puede que se cambiara en otro aparato
      pinta(datos); pideNombre(!guarda().nombre);
    } catch (e) {
      console.warn('Squish: no se carga el ranking', e);
      if (mio === turno) dice(tr('Ahora no hay conexión. Prueba luego.'));
    }
  }
  function abre() {
    $('ranking').hidden = false; $('mote').hidden = $('cambia').hidden = true; $('mote-aviso').textContent = '';
    if (!ranking.activa) { dice(tr('Ahora no hay conexión. Prueba luego.')); return; }
    dice(tr('Un momento...'));
    pide();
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
  return { abre, cierra() { turno++; $('ranking').hidden = true; } };
};
