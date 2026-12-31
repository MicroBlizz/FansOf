// Fans Of · /gestion, CIUDAD (dominio): el semáforo del puerto. Las dos ejecuciones de main que publicar.py exige en verde, de la respuesta de GitHub. Puro.
'use strict';
CIUDAD.Semaforo = (() => {
  const PUERTA = [{ archivo: 'smoke-test.yml', nombre: 'Pruebas' }, { archivo: 'language-check.yml', nombre: 'Idiomas' }];
  const ORDEN = ['rojo', 'ambar', 'verde'];
  // como smoke_test_puerta.py: una cancelada no es ni verde ni roja, hay que relanzarla
  const FALLO = ['failure', 'timed_out', 'startup_failure'];
  const estado = run => {
    if (!run || run.status !== 'completed') return 'ambar';
    return run.conclusion === 'success' ? 'verde' : FALLO.includes(run.conclusion) ? 'rojo' : 'ambar';
  };

  /** runs: la última ejecución de main de cada archivo de PUERTA, en su orden (o undefined). leido: ISO */
  function lee(runs, leido) {
    const lista = PUERTA.map((p, i) => ({ nombre: p.nombre, estado: estado(runs[i]), ...(runs[i] && { enlace: runs[i].html_url }) }));
    return { estado: ORDEN.find(e => lista.some(q => q.estado === e)), lista, leido };
  }
  return { PUERTA, lee };
})();
