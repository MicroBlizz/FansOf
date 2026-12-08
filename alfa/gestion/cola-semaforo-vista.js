// Fans Of · /gestion, pestaña COLA: pinta el semáforo de Yoshi (tarea 540) arriba de la vista «B · Carriles».
// El color y las cifras salen de COLA_SEMAFORO.estado (cola-semaforo.js); aquí solo se pasan a texto y HTML. Su CSS va en cola-estilo.js (.sm-*).
'use strict';
const COLA_SEMAFORO_VISTA = (() => {
  const NOMBRE = { verde: 'Verde', ambar: 'Ámbar', rojo: 'Rojo' };
  const TITULO = { libre: 'Yoshi está LIBRE', ocupado: 'Yoshi está OCUPADO', apagado: 'Yoshi está APAGADO', 'sin-runner': 'Yoshi está ENCENDIDO, sin runner', pausa: 'Yoshi está EN PAUSA', 'sin-datos': 'No sé cómo está Yoshi' };
  // la pausa del vigía por uso de la GPU (tarea 714): que se vea a la primera que es porque alguien usa Yoshi, no que esté apagado
  const titulo = s => s.estado === 'pausa' && s.causa === 'gpu' ? 'Yoshi está EN USO' : TITULO[s.estado];
  /** Cómo se llama la pausa de generar recursos en las etiquetas cortas (carriles y trabajos de la Cola): '' sin pausa. `p`: COLA_SEMAFORO.pausaDe. */
  const enPausa = p => !p.pausa ? '' : p.causa === 'gpu' ? 'en pausa: Yoshi en uso' : 'en pausa';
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
    if (s.estado === 'libre') return ['Lo que encargues ahora empieza ya.'];
    if (s.estado === 'ocupado') return [...ocupado(s, ahora, h), ...(s.pausa ? ['Y la generación de arte y sonido está en pausa.'] : [])];
    return apagado(s, h);
  }
  function ocupado(s, ahora, h) {
    return [s.finSeg ? 'Se libera sobre las <b>' + h.hora(ahora + s.finSeg * 1000) + '</b> (quedan ~' + h.fmt(s.finSeg) + ': ' + trabajos(s.trabajos) + ')' : 'Tiene ' + trabajos(s.trabajos) + ' y no sé cuánto le queda.'];
  }
  function apagado(s, h) {
    if (s.estado === 'sin-runner') return ['Da señales, pero GitHub no ve su runner: si acaba de arrancar (arrancar-todo), se está dando de alta y vuelve en unos minutos.', s.trabajos ? esperan(s.trabajos) + ' a que vuelva.' : 'No tiene nada esperando.'];
    if (s.estado === 'sin-datos') return ['El token de GitHub necesita el permiso Administration en lectura para ver si está encendido (pestaña Configuración).'];
    const espera = s.trabajos ? 'Al encenderse tiene ' + (s.esperaSeg ? '~' + h.fmt(s.esperaSeg) + ' de trabajo esperando (' + trabajos(s.trabajos) + ').' : trabajos(s.trabajos) + ' esperando.') : 'No tiene nada esperando.';
    if (s.estado === 'pausa') return [s.causa === 'gpu' ? 'Alguien está usando Yoshi (un juego, el navegador…), así que la generación de arte y sonido está pausada: se reanuda sola cuando quede libre.' : 'La generación de arte y sonido está pausada: se reanuda con el botón Reanudar.', s.trabajos ? esperan(s.trabajos) + ' a que se reanude.' : 'No tiene nada esperando.'];
    return [espera, s.suele === null ? 'No se sabe cuándo se encenderá.' : 'Suele encenderse sobre las <b>' + reloj(s.suele) + '</b>.'];
  }

  const CUAL = { generar: 'El de generar recursos (arte, sonido, vídeo y 3D)', pruebas: 'El de pruebas (tests, humo e idiomas), sin el de generar recursos' };

  /** El HTML del semáforo para el estado `s` de COLA_SEMAFORO.estado (null: nada) en el `modo` ('generar' o 'pruebas'). */
  function html(s, ahora, h, modo) {
    const m = modo === 'pruebas' ? 'pruebas' : 'generar';
    if (!s) return '';
    const luz = c => `<i class="${c}${s.color === c ? ' on' : ''}"></i>`;
    const lineas = [s.color ? desde(s, ahora, h) : '', ...prevision(s, ahora, h)].filter(Boolean);
    return `<section class="caja sm-caja" aria-label="Semáforo de Yoshi"><div class="sm-luces">${luz('rojo')}${luz('ambar')}${luz('verde')}</div>`
      + `<div><div class="sm-tit">${titulo(s)}</div><div class="sm-lin">${CUAL[m]}</div>${lineas.map(l => `<div class="sm-lin">${l}</div>`).join('')}</div></section>`;
  }

  /** Los dos semáforos (generar recursos y pruebas) de la foto `snap` con las filas `F` de calcular(), la `pausa` leída y el estado de la base `yoshi`, uno al lado del otro. */
  const deFoto = (snap, F, pausa, ahora, h, yoshi = null) => `<div class="sm-dos">${['generar', 'pruebas'].map(m => html(COLA_SEMAFORO.deFoto(snap, F, pausa, m, yoshi), ahora, h, m)).join('')}</div>`;

  return { html, deFoto, reloj, enPausa };
})();
