// Fans of Armada · dominio · ESCUADRAS: cómo se piden y cómo salen al mapa las naves de un bando. Una escuadra pedida se valida
// (cascos, capitanes) y sale en línea de frente centrada en su punto de salida, con cada nave montada con sus módulos y su daño de antes.
// Lo usan el combate (los dos bandos), los refuerzos y el convoy de una misión (AR.mision).
'use strict';
AR.escuadras = {
  // un sitio de salida que vale: { x, y, orientacion } con números
  pose(p) { return Boolean(p) && [p.x, p.y, p.orientacion].every(Number.isFinite); },

  // una escuadra pedida: cada nave es el nombre de un casco (con el capitán y los módulos de serie de su casco) o { casco, capitan, modulos, danos, huecos }
  // (huecos, opcional: los que tiene si son más que los de su casco, en la campaña)
  // (danos, opcional: lo que le falta de blindaje y casco al empezar, en la campaña; sectores, opcional: hacia dónde mira cada módulo, si no
  // son los huecos del casco por orden)
  // (capitan: una habilidad de cfg.capitanes, null sin habilidad, o sin la clave para el de su casco; modulos: ids de cfg.modulos, [] sin
  // ninguno, o sin la clave para los de serie). Resultado: [{ casco, capitan, modulos }], o 'escuadra-invalida' / 'casco-desconocido' /
  // 'capitan-desconocido' o 'huecos-invalidos' (menos que los de su casco o más de cfg.combate.maxHuecos); los módulos los comprueba AR.modulos.monta al montar cada nave
  pide(cfg, pedida) {
    if (!Array.isArray(pedida) || pedida.length < 1 || pedida.length > cfg.combate.maxNaves) return AR.error('escuadra-invalida');
    if (!pedida.every(n => typeof n === 'string' || (n !== null && typeof n === 'object'))) return AR.error('escuadra-invalida');
    const delCasco = c => (Object.hasOwn(cfg.cascos, c) ? cfg.cascos[c].capitan ?? null : null);
    const deSerie = c => (Object.hasOwn(cfg.cascos, c) ? cfg.cascos[c].modulos ?? [] : []);
    const naves = pedida.map(n => (typeof n === 'string' ? { casco: n, capitan: delCasco(n), modulos: deSerie(n) }
      : { casco: n.casco, capitan: n.capitan === undefined ? delCasco(n.casco) : n.capitan, modulos: n.modulos === undefined ? deSerie(n.casco) : n.modulos, sectores: n.sectores, danos: n.danos, huecos: n.huecos }));
    const sinCasco = naves.find(n => !Object.hasOwn(cfg.cascos, n.casco));
    if (sinCasco) return AR.error('casco-desconocido', { casco: sinCasco.casco });
    const sinCapitan = naves.find(n => n.capitan !== null && n.capitan !== undefined && !Object.hasOwn(cfg.capitanes || {}, n.capitan));
    const huecosMal = naves.find(n => n.huecos !== undefined && !(Number.isInteger(n.huecos) && n.huecos >= (cfg.cascos[n.casco].huecos ?? 0) && n.huecos <= cfg.combate.maxHuecos));
    if (huecosMal) return AR.error('huecos-invalidos', { casco: huecosMal.casco, huecos: huecosMal.huecos });
    return sinCapitan ? AR.error('capitan-desconocido', { capitan: sinCapitan.capitan }) : AR.ok(naves);
  },

  // las naves de un bando en línea de frente: centradas en `sitio` (el del bando en cfg.combate, si no se da), separadas `separacion` en
  // perpendicular a su orientación y todas con esa orientación. naves = las de pide. como = { desde, prefijo, escolta }: sus ids son
  // `${prefijo}-${desde + 1}` y siguientes (prefijo: el bando, si no se da) y `escolta` las marca como naves escoltadas (del bando, pero
  // sin órdenes del jugador). Resultado: las naves en orden, o el error de la primera que no valga
  linea(cfg, bando, naves, sitio = cfg.combate[bando], como = {}) {
    const { desde = 0, prefijo = bando, escolta = false } = como;
    const hechas = [];
    for (let i = 0; i < naves.length; i++) {
      const nave = AR.escuadras.monta(cfg, naves[i], { id: `${prefijo}-${desde + i + 1}`, bando, escolta },
        AR.geo.avanza(sitio, sitio.orientacion + 90, (i - (naves.length - 1) / 2) * cfg.combate.separacion), sitio.orientacion);
      if (!nave.ok) return nave;
      hechas.push(nave.valor);
    }
    return AR.ok(hechas);
  },
  // una nave pedida, montada con sus módulos y con su daño de antes, en un punto. Resultado: la nave, o el error de sus módulos o de la nave
  monta(cfg, pedida, quien, punto, orientacion) {
    const { casco, capitan, modulos, sectores, danos, huecos } = pedida;
    const montado = AR.modulos.monta({ ...cfg.cascos[casco], capitan, ...(sectores && { sectores }), ...(huecos !== undefined && { huecos }) }, modulos, cfg.modulos);
    if (!montado.ok) return montado;
    const nave = AR.Nave.nueva(montado.valor, cfg.armas, cfg.multiplicadores,
      { ...quien, casco, x: punto.x, y: punto.y, orientacion }, cfg.movimiento, cfg.capitanes, { catalogo: cfg.modulos, reglas: cfg.averias });
    if (!nave.ok) return nave;
    const desgaste = danos ? nave.valor.desgasta(danos) : AR.ok(null);
    return desgaste.ok ? nave : desgaste;
  },
};
