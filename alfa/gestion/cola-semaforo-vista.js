// Fans Of · /gestion, pestaña COLA: pinta el semáforo de Yoshi (tarea 540) arriba de la vista «B · Carriles».
// El color y las cifras salen de COLA_SEMAFORO.estado (cola-semaforo.js); aquí solo se pasan a texto y HTML. Su CSS va en cola-estilo.js (.sm-*).
'use strict';
const COLA_SEMAFORO_VISTA = (() => {
  const NOMBRE = { verde: 'Verde', ambar: 'Ámbar', rojo: 'Rojo' };
  const TITULO = { libre: 'Yoshi está LIBRE', ocupado: 'Yoshi está OCUPADO', apagado: 'Yoshi está APAGADO', pausa: 'Yoshi está EN PAUSA', 'sin-datos': 'No sé cómo está Yoshi' };
  const DIA = 864e5;
  const dosCifras = n => String(n).padStart(2, '0');
  const reloj = min => dosCifras(Math.floor(min / 60)) + ':' + dosCifras(min % 60);
  const trabajos = n => n === 1 ? '1 trabajo' : n + ' trabajos';
  const esperan = n => n === 1 ? '1 trabajo espera' : n + ' trabajos esperan';

  /** «Verde desde hace 42 min (10:12)»; con `aprox`, «unas …»; si fue otro día, con la fecha. `h`: { fmt(seg), hora(ms) }. */
  function desde(s, ahora, h) {
    if (!s.desde) return NOMBRE[s.color] + (s.estado === 'pausa' ? ': no sé desde cuándo está en pausa' : ': no sé desde cuándo');
    const dia = new Date(s.desde), cuando = ahora - s.desde > DIA / 2 ? dosCifras(dia.getDate()) + '/' + dosCifras(dia.getMonth() + 1) + ' ' + h.hora(s.desde) : h.hora(s.desde);
    const hace = h.fmt(Math.max(1, Math.round((ahora - s.desde) / 60e3)) * 60);
    return NOMBRE[s.color] + ' desde hace <b>' + (s.aprox ? 'unas ' : '') + hace + '</b> (' + (s.aprox ? 'acabó su último trabajo ' + (cuando.includes('/') ? 'el ' : 'a las ') : '') + cuando + ')';
  }

  /** Las líneas de debajo: qué hacer y cuándo cambiará. */
  function prevision(s, ahora, h) {
    if (s.estado === 'libre') return ['Lo que encargues ahora empieza ya.' + (s.retenidos ? ' Ojo: ' + esperan(s.retenidos) + ' en un carril de Yoshi apagado.' : '')];
    if (s.estado === 'ocupado') return [...ocupado(s, ahora, h), ...(s.pausa ? ['Y la generación de arte y sonido está en pausa.'] : [])];
    return apagado(s, h);
  }
  function ocupado(s, ahora, h) {
    const ret = s.retenidos ? ['Además, ' + esperan(s.retenidos) + ' en un carril de Yoshi apagado.'] : [];
    return [s.finSeg ? 'Se libera sobre las <b>' + h.hora(ahora + s.finSeg * 1000) + '</b> (quedan ~' + h.fmt(s.finSeg) + ': ' + trabajos(s.trabajos) + ')' : 'Tiene ' + trabajos(s.trabajos) + ' y no sé cuánto le queda.', ...ret];
  }
  function apagado(s, h) {
    if (s.estado === 'sin-datos') return ['El token de GitHub necesita el permiso Administration en lectura para ver si está encendido (pestaña Configuración).'];
    const espera = s.trabajos ? 'Al encenderse tiene ' + (s.esperaSeg ? '~' + h.fmt(s.esperaSeg) + ' de trabajo esperando (' + trabajos(s.trabajos) + ').' : trabajos(s.trabajos) + ' esperando.') : 'No tiene nada esperando.';
    if (s.estado === 'pausa') return ['La generación de arte y sonido está pausada: se reanuda con el botón Reanudar.', s.retenidos ? esperan(s.retenidos) + ' a que se reanude.' : 'No tiene nada esperando.'];
    return [espera, s.suele === null ? 'No se sabe cuándo se encenderá.' : 'Suele encenderse sobre las <b>' + reloj(s.suele) + '</b>.'];
  }

  /** El HTML del semáforo para el estado `s` de COLA_SEMAFORO.estado (null: nada). */
  function html(s, ahora, h) {
    if (!s) return '';
    const luz = c => `<i class="${c}${s.color === c ? ' on' : ''}"></i>`;
    const lineas = [s.color ? desde(s, ahora, h) : '', ...prevision(s, ahora, h)].filter(Boolean);
    return `<section class="caja sm-caja" aria-label="Semáforo de Yoshi"><div class="sm-luces">${luz('rojo')}${luz('ambar')}${luz('verde')}</div>`
      + `<div><div class="sm-tit">${TITULO[s.estado]}</div>${lineas.map(l => `<div class="sm-lin">${l}</div>`).join('')}</div></section>`;
  }

  /** Atajo para cola.js: el semáforo de la foto `snap` con las filas `F` de calcular() y la `pausa` leída. */
  const deFoto = (snap, F, pausa, ahora, h) => html(COLA_SEMAFORO.deFoto(snap, F, pausa), ahora, h);

  return { html, deFoto };
})();
