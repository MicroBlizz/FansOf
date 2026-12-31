// Fans Of · /gestion, CIUDAD (dominio): los edificios de la ciudad y las cintas de la fábrica (los carriles de Yoshi). Puro.
'use strict';
CIUDAD.Fabrica = (() => {
  const { cuantos } = CIUDAD.Texto;
  const CINTAS = [['Pruebas en navegador', 'smoke-test'], ['Idiomas y herramientas', 'language-check'], ['Sacar la alfa', 'alfa'],
    ['Dibujos, música y vídeo', 'generar-recurso'], ['Google Play', 'android-play'], ['Publicar', 'publicacion-diaria'],
    ['Navegadores viejos', 'navegadores-viejos'], ['App de Android', 'android'], ['Equilibrar juegos', 'balance']];
  // los estados de yoshi_estado (servidor/264) que cambian la cinta; los demás la dejan libre
  const CARRIL = {
    ocupado: { estado: 'marcha', nota: 'Tiene un pedido en marcha.' },
    'pausa-gpu': { estado: 'pausa', nota: 'En pausa: el PC está usando la gráfica. Se reanuda sola.' },
    'pausa-manual': { estado: 'pausa', nota: 'En pausa desde /gestion, hasta que se pulse Reanudar.' },
    'sin-runner': { estado: 'libre', nota: 'El runner de generar está parado.' },
  };

  function deHoy(q) {
    if (q.mal) return `De las de hoy, ${cuantos(q.mal, 'falló', 'fallaron')}.`;
    return q.n ? 'Las de hoy han ido bien.' : 'Hoy no consta ninguna.';
  }

  function cinta([nombre, fichero], hoy, yoshi) {
    const q = hoy.find(h => h.path === `.github/workflows/${fichero}.yml`) || { n: 0, mal: 0 };
    const carril = yoshi.find(y => y.carril === fichero);
    const ahora = (carril && CARRIL[carril.estado]) || { estado: 'libre', nota: deHoy(q) };
    return { nombre, estado: ahora.estado, hechas: q.n, nota: ahora.nota };
  }

  const cintas = (hoy, yoshi) => ({ nombre: 'Carriles de Yoshi', lista: CINTAS.map(c => cinta(c, hoy, yoshi)) });

  function edificios(esperan, ideas) {
    const puerta = `${cuantos(esperan, 'tarea lista o por afinar', 'tareas listas o por afinar')} y ${cuantos(ideas, 'idea', 'ideas')}`;
    return [
      { tipo: 'biblioteca', nombre: 'Biblioteca', texto: 'La memoria del proyecto: las decisiones con su porqué, las guías y el glosario.' },
      { tipo: 'ayuntamiento', nombre: 'Ayuntamiento', texto: `Aquí se habla con el coordinador. En la puerta espera lo que aún no tiene caseta: ${puerta}.` },
      { tipo: 'almacen', nombre: 'Almacén', texto: 'Las páginas, maquetas e informes, y los dibujos, sonidos y modelos de los juegos.' },
      { tipo: 'fabrica', nombre: 'Fábrica', texto: 'Yoshi. Cada cinta es uno de sus carriles, y a la derecha se apila lo que ha hecho hoy.' },
    ];
  }

  return { cintas, edificios };
})();
