// Fans of Armada · dominio · MONTAJES del laboratorio (tarea 903): combates ya montados que se cargan con un botón, hechos con piezas de
// AR.laboratorio. Son los casos de los bancos de equilibrio (herramientas/armada_duelos.mjs: arma contra defensa, misil + EMP, escuadras
// a igual coste) con las piezas de la partida (las defensas se refuerzan con módulos, no con cifras inventadas), más dos escaparates:
// todas las armas y todos los modelos. Puro.
'use strict';
AR.montajes = (() => {
  // las facciones que tienen modelo de sus cascos (AR.fichasModelo)
  const FACCIONES = Object.freeze(['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop']);
  const CASCOS_CON_MODELO = Object.freeze(['corbeta', 'fragata', 'acorazado']);
  const IDS = Object.freeze(['escudo', 'blindaje', 'antimisiles', 'emp', 'escuadras', 'apoyo', 'armas', 'modelos']);

  // una pieza: el casco de serie (AR.laboratorio.nueva y cambia) en un sitio, con lo que se cambie en `extra`
  function pieza(cfg, bando, casco, sitio, extra = {}) {
    const base = AR.laboratorio.cambia(cfg, AR.laboratorio.nueva(cfg, extra.diana ? 'diana' : bando), 'casco', casco);
    return { ...base, ...extra, bando, diana: Boolean(extra.diana), x: sitio.x, y: sitio.y, orientacion: sitio.orientacion ?? base.orientacion };
  }
  // tantas veces el mismo módulo como huecos tiene el casco
  const lleno = (cfg, casco, modulo) => Array.from({ length: cfg.cascos[casco].huecos ?? 0 }, () => modulo);
  // una fila de naves de un bando: centrada en `centro` y separadas `paso` hacia abajo
  const fila = (centro, n, paso) => Array.from({ length: n }, (_, i) => ({ x: centro.x, y: centro.y + (i - (n - 1) / 2) * paso, orientacion: centro.orientacion }));
  const NUESTRO = { x: 520, y: 450, orientacion: 0 };
  const SUYO = { x: 1000, y: 450, orientacion: 180 };
  // una fragata nuestra contra una diana con su defensa reforzada
  const duelo = (cfg, armas, casco, modulos) => [pieza(cfg, 'jugador', 'fragata', NUESTRO, { armas, capitan: null }),
    pieza(cfg, 'enemigo', casco, SUYO, { diana: true, capitan: null, modulos })];
  // dos escuadras frente a frente, cada casco en su fila
  const escuadras = (cfg, nuestras, suyas) => [
    ...fila(NUESTRO, nuestras.length, 130).map((s, i) => pieza(cfg, 'jugador', nuestras[i], s)),
    ...fila({ ...SUYO, x: 1100 }, suyas.length, 130).map((s, i) => pieza(cfg, 'enemigo', suyas[i], s))];
  // todas las armas del catálogo repartidas en fragatas (tres torres cada una), cada fragata frente a su diana
  function armas(cfg) {
    const ids = Object.keys(cfg.armas);
    const grupos = Array.from({ length: Math.ceil(ids.length / 3) }, (_, i) => ids.slice(i * 3, i * 3 + 3));
    const propias = fila({ x: 450, y: 450, orientacion: 0 }, grupos.length, 240);
    const dianas = fila({ x: 800, y: 450, orientacion: 180 }, grupos.length, 240);
    return grupos.flatMap((g, i) => [pieza(cfg, 'jugador', 'fragata', propias[i], { armas: g, capitan: null }),
      pieza(cfg, 'enemigo', 'acorazado', dianas[i], { diana: true, capitan: null })]);
  }
  // el escaparate: cada casco con modelo en cada facción, en rejilla (una fila por casco, una columna por facción) a la izquierda del
  // mapa (la derecha la tapa el panel del montaje), y una diana en la esquina
  function modelos(cfg) {
    const naves = CASCOS_CON_MODELO.flatMap((casco, f) => FACCIONES.map((faccion, c) =>
      pieza(cfg, 'jugador', casco, { x: 110 + c * 125, y: 200 + f * 230, orientacion: -90 }, { faccion })));
    return [...naves, pieza(cfg, 'enemigo', 'corbeta', { x: 60, y: 850, orientacion: 0 }, { diana: true })];
  }
  const HECHOS = {
    // arma contra defensa: las tres familias de daño contra cada capa reforzada
    escudo: cfg => duelo(cfg, ['haz', 'canon', 'misil'], 'fragata', lleno(cfg, 'fragata', 'generador')),
    blindaje: cfg => duelo(cfg, ['haz', 'canon', 'misil'], 'acorazado', lleno(cfg, 'acorazado', 'blindaje')),
    antimisiles: cfg => duelo(cfg, ['misil', 'misil', 'misil'], 'fragata', lleno(cfg, 'fragata', 'antimisiles')),
    // el combo: el EMP abre la defensa puntual a los misiles
    emp: cfg => duelo(cfg, ['misil', 'emp', 'misil'], 'fragata', lleno(cfg, 'fragata', 'antimisiles')),
    // escuadras a igual coste (corbeta 1, fragata 2, acorazado 4, taller 2)
    escuadras: cfg => escuadras(cfg, ['corbeta', 'corbeta', 'corbeta', 'corbeta'], ['acorazado']),
    apoyo: cfg => escuadras(cfg, ['fragata', 'fragata'], ['corbeta', 'corbeta', 'taller']),
    armas,
    modelos,
  };
  // las piezas de un montaje hecho (uno de IDS). Resultado: las piezas, o 'montaje-desconocido'
  function piezas(cfg, id) {
    return Object.hasOwn(HECHOS, id) ? AR.ok(HECHOS[id](cfg)) : AR.error('montaje-desconocido', { id });
  }
  // si lo guardado tiene forma de pieza: sus listas, un bando de los dos, una facción con modelo (o ninguna) y diana sí o no
  function formada(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.modulos) || !Array.isArray(p.armas)) return false;
    return ['jugador', 'enemigo'].includes(p.bando) && (p.faccion === null || FACCIONES.includes(p.faccion)) && typeof p.diana === 'boolean';
  }
  // de unas piezas guardadas (lo que haya en el almacén), las que siguen valiendo con las cifras de ahora; si no es una lista, ninguna
  function validas(cfg, guardadas) {
    if (!Array.isArray(guardadas)) return [];
    return guardadas.filter(p => formada(p) && AR.laboratorio.nave(cfg, p, 'prueba').ok);
  }
  return Object.freeze({ IDS, FACCIONES, piezas, validas });
})();
