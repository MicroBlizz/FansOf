// Fans of Pop · REPARTO DE LOS DIBUJOS EN TANDAS (dominio, tarea 153, ADR 262): qué dibujos de img-liso/ se piden primero (los que hacen falta para
// la portada, el camino y jugar el mundo del jugador y el siguiente) y cuáles van por detrás (el resto), y cuándo un punto de entrada
// (un nivel de otro mundo, el álbum, el perfil, la Feria…) puede abrirse o tiene que esperar. Lógica pura: sin pantalla, sin guardado,
// sin reloj ni red; recibe el mundo y las listas (js/comun/partida/carga-dibujos.js las junta y pide los dibujos).
// `c` (el contexto): { fondos: fondo de cada mundo, por su índice · flotantes: los comunes · flotaMundo: { fondo: [flotantes del mundo] } ·
// estilos: { índice de mundo: estilo de sus burbujas (bm-<estilo>-*) } · animales: sl-* de los Animales del álbum · perfil: arte del perfil ·
// propias: los dibujos propios de los mundos de la región 2 (propiasDe) }.
'use strict';
const PP_CARGA_REPARTO = (() => {
  const MUNDO = 'mundo:';
  const grupoMundo = m => MUNDO + m;
  const grupoFondo = k => 'fondo:' + k;   // el fondo de un mundo (fondo-<clave>) por sí solo: lo piden los paneles de perfil y la Memoria, que no abren el mundo
  const esMundo = g => g.startsWith(MUNDO);
  const numeroDe = g => Number(g.slice(MUNDO.length));
  const dedupe = lista => [...new Set(lista)];

  // el mundo en el que va el jugador al arrancar, por su camino guardado (`run`): el más alto abierto en cualquier dificultad (`abiertoDe(run)`, el
  // avance por dificultad de la tarea 809, ADR 402: lo mismo que mira la cámara del camino); sin camino válido, el primero (JUGAR empieza ahí)
  function mundoDeRun(run, abiertoDe) {
    if (!run || run.v !== 2 || !Number.isInteger(run.nivel) || run.nivel < 0) return 0;
    return abiertoDe(run);
  }
  // los mundos de la primera tanda: el primero (la portada y su fondo de Jardín), el del jugador y el siguiente (por si lo abre al ganar)
  function mundosPrimera(mundo, cuantos) {
    return dedupe([0, mundo, mundo + 1]).filter(m => Number.isInteger(m) && m >= 0 && m < cuantos).sort((a, b) => a - b);
  }
  // los mundos a los que sirve una flotante propia (la lista de flotantes de cada fondo) o una burbuja de estilo (bm-<estilo>-…)
  function mundosDeFlotante(k, c) { return c.fondos.map((f, i) => (c.flotaMundo[f] || []).includes(k) ? i : -1).filter(i => i >= 0); }
  function mundosDeEstilo(k, c) {
    const estilo = k.split('-')[1];
    return Object.keys(c.estilos).filter(i => c.estilos[i] === estilo).map(Number);
  }
  // los grupos de un dibujo: 'comun' (siempre), 'mundo:N' (el fondo, las flotantes y las burbujas de estilo de ese mundo), 'fondo:<dibujo>' (ese
  // fondo solo: lo muestran la Memoria y los paneles de perfil sin abrir el mundo), 'animales', 'feria' y 'perfil'
  function gruposDe(k, c) {
    const i = c.fondos.indexOf(k);
    if (i >= 0) return [grupoMundo(i), grupoFondo(k)];
    if (c.propias && c.propias[k]) return c.propias[k].map(grupoMundo);   // de la región 2: su camino, sus cositas y su jefe (propiasDe)
    if (k.startsWith('f-ev-')) return ['comun'];   // las cositas que flotan en el Mundo de Nieve (evento, no es un mundo del camino)
    if (k.startsWith('bm-')) return mundosDeEstilo(k, c).map(grupoMundo);
    if (k.startsWith('tablero-')) { const j = c.fondos.indexOf('fondo-' + k.slice(8)); if (j >= 0) return [grupoMundo(j)]; }   // el material del marco del tablero (tarea 854): con su mundo
    if (k.startsWith('f-') && !c.flotantes.includes(k)) return mundosDeFlotante(k, c).map(grupoMundo);
    if (c.animales.includes(k)) return ['animales'];
    if (k.startsWith('fe-')) return ['feria'];
    if (c.perfil.includes(k) && !k.startsWith('sl-')) return ['perfil'];
    return ['comun'];
  }
  // los dibujos propios de cada mundo que no van en la lista de siempre (los de la región 2: camino, cositas que flotan y jefe), como
  // { dibujo: [mundos] }. `piezas(fondo)` da los de un fondo ([] si no tiene); lo que ya está en `base` (la lista de siempre) o es un fondo
  // se queda con su grupo de siempre. Así entran con su mundo y nunca se ve el dibujo de repuesto (Pepins, 04-12-2026)
  function propiasDe(fondos, piezas, base) {
    const ya = new Set([...base, ...fondos]), propias = {};
    fondos.forEach((f, i) => {
      for (const k of dedupe(piezas(f))) if (!ya.has(k)) (propias[k] = propias[k] || []).push(i);
    });
    return propias;
  }
  // van siempre en la primera lo común y lo que sale sin que nadie lo pida y no se puede esperar: los Animales del álbum (equipo, pase, buzón),
  // el arte del perfil (duelos, enlaces) y la Feria (su bienvenida llega sola al camino); nunca se enseña un dibujo de repuesto (tarea 130).
  // En la segunda quedan solo los mundos de más allá del jugador
  const SIEMPRE = ['comun', 'animales', 'perfil', 'feria'];
  const enPrimera = (grupos, mundos) => grupos.some(g => SIEMPRE.includes(g) || (esMundo(g) && mundos.has(numeroDe(g))));
  // { primera, segunda }: la lista entera repartida (sin repetir) y en su orden; la primera es lo que espera la splash
  function reparte(lista, c, mundo) {
    const mundos = new Set(mundosPrimera(mundo, c.fondos.length)), primera = [], segunda = [];
    for (const k of dedupe(lista)) (enPrimera(gruposDe(k, c), mundos) ? primera : segunda).push(k);
    return { primera, segunda };
  }
  // los dibujos que necesita un punto de entrada, por los grupos que pide (['mundo:3'], ['animales', 'perfil']…)
  function clavesDe(lista, c, grupos) {
    return dedupe(lista).filter(k => gruposDe(k, c).some(g => grupos.includes(g)));
  }
  // ¿se puede abrir ya? 'lista' si han llegado todos, 'falla' si alguno no llegó ni al segundo intento (`falladas`), 'espera' si aún vienen
  function estado(claves, tiene, falladas) {
    if (claves.every(tiene)) return 'lista';
    return claves.some(k => !tiene(k) && falladas.has(k)) ? 'falla' : 'espera';
  }
  return Object.freeze({ grupoMundo, grupoFondo, mundoDeRun, mundosPrimera, gruposDe, propiasDe, reparte, clavesDe, estado });
})();
