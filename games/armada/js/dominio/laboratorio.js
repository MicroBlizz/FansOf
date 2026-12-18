// Fans of Armada · dominio · LABORATORIO (tarea 903): monta un combate de prueba con las reglas de verdad (AR.Combate), sin los límites de
// la escaramuza: cualquier casco (también los de campaña), en cualquier sitio del mapa, con el capitán, los módulos y el arma de cada torre
// que se quieran, y naves diana que ni se mueven ni disparan. Da también la ficha que enseña el inspector de una nave (su foto en números).
// Puro: sin reloj, azar, DOM ni guardado.
'use strict';
AR.laboratorio = (() => {
  const BANDOS = ['jugador', 'enemigo'];
  // si una pieza está en un sitio del mapa que vale: x, y y orientación con números y dentro del mapa
  const enElMapa = (p, mapa) => AR.escuadras.pose(p) && p.x >= 0 && p.x <= mapa.ancho && p.y >= 0 && p.y <= mapa.alto;

  // el casco de una pieza con sus armas cambiadas (las que no se dicen, las de serie) y, si es diana, fijo. Resultado: el casco, o
  // 'casco-desconocido' / 'armas-invalidas' (más armas que torres) / 'arma-desconocida'
  function cascoDe(cfg, pieza) {
    const base = Object.hasOwn(cfg.cascos, pieza.casco) ? cfg.cascos[pieza.casco] : null;
    if (!base) return AR.error('casco-desconocido', { casco: pieza.casco });
    const armas = pieza.armas ?? [];
    if (!Array.isArray(armas) || armas.length > base.torres.length) return AR.error('armas-invalidas', { casco: pieza.casco });
    const mala = armas.find(a => a !== null && !Object.hasOwn(cfg.armas, a));
    if (mala !== undefined) return AR.error('arma-desconocida', { arma: mala });
    const torres = base.torres.map((t, i) => (armas[i] ? { ...t, arma: armas[i] } : t));
    return AR.ok({ ...base, torres, ...(pieza.diana && { fija: true }) });
  }

  // los módulos de los huecos llenos, en orden, y el sector de cada uno (el de su hueco en el casco): un hueco vacío no corre a los demás
  function huecosDe(casco, modulos) {
    const llenos = modulos.flatMap((m, i) => (m ? [i] : []));
    return { modulos: llenos.map(i => modulos[i]), ...(casco.sectores && { sectores: llenos.map(i => casco.sectores[i] ?? null) }) };
  }
  // una pieza montada como nave con ese id. pieza = { bando, casco, capitan (id, null sin habilidad o sin la clave para el de su casco),
  // modulos (un id o null por hueco; sin la clave, los de serie), armas (un id o null por torre; null o sin la clave, la de serie), diana
  // (solo enemigas: una propia volvería a disparar con su barra), x, y, orientacion }. Resultado: la nave, o los errores de cascoDe,
  // 'fuera-del-mapa', 'diana-propia' o los de AR.escuadras (pide y monta)
  function nave(cfg, pieza, id) {
    if (!enElMapa(pieza, cfg.mapa)) return AR.error('fuera-del-mapa', { id });
    if (pieza.diana && pieza.bando !== 'enemigo') return AR.error('diana-propia', { id });
    const casco = cascoDe(cfg, pieza);
    if (!casco.ok) return casco;
    const conCasco = { ...cfg, cascos: { ...cfg.cascos, [pieza.casco]: casco.valor } };
    const pedida = { casco: pieza.casco, ...(pieza.capitan !== undefined && { capitan: pieza.capitan }), ...(pieza.modulos && huecosDe(casco.valor, pieza.modulos)) };
    const pide = AR.escuadras.pide(conCasco, [pedida]);
    if (!pide.ok) return pide;
    const r = AR.escuadras.monta(conCasco, pide.valor[0], { id, bando: pieza.bando }, pieza, pieza.orientacion);
    if (r.ok && pieza.diana) r.valor.fijaFuego(false);
    return r;
  }

  // el id que lleva cada pieza en el combate: su bando y su número entre las de ese bando, en orden (`jugador-1`, `enemigo-1`, `enemigo-2`…)
  function ids(piezas) {
    const cuenta = {};
    return piezas.map(p => `${p.bando}-${(cuenta[p.bando] = (cuenta[p.bando] ?? 0) + 1)}`);
  }
  // la nave viva que hay en el punto p (a menos de 0,75 de su largo de su centro; la más cercana si hay varias), o null. naves = fotos
  function bajo(p, naves) {
    const cerca = naves.filter(n => n.viva && AR.geo.dist(p, n) <= n.largo * 0.75);
    return cerca.reduce((mejor, n) => (!mejor || AR.geo.dist(p, n) < AR.geo.dist(p, mejor) ? n : mejor), null);
  }

  // el combate con esas piezas: las de cada bando en su orden, con los ids de `ids`. Hace falta al menos una de cada bando.
  // Resultado: el combate, o 'sin-piezas' / 'bando-desconocido' / 'falta-bando' (con el bando que no tiene ninguna) o el error de la primera
  // nave que no valga
  function combate(cfg, piezas) {
    if (!Array.isArray(piezas) || !piezas.length) return AR.error('sin-piezas');
    const rara = piezas.find(p => !p || !BANDOS.includes(p.bando));
    if (rara !== undefined) return AR.error('bando-desconocido', { bando: rara && rara.bando });
    const naves = { jugador: [], enemigo: [] };
    const nombres = ids(piezas);
    for (const [i, p] of piezas.entries()) {
      const r = nave(cfg, p, nombres[i]);
      if (!r.ok) return r;
      naves[p.bando].push(r.valor);
    }
    const falta = BANDOS.find(b => !naves[b].length);
    if (falta) return AR.error('falta-bando', { bando: falta });
    return AR.ok(new AR.Combate(naves.jugador, naves.enemigo));
  }

  // una pieza nueva del montaje: tipo 'jugador', 'enemigo' o 'diana' (una enemiga quieta). Una fragata de serie en la salida de su bando
  // (cfg.combate), apartada `separacion` hacia un lado y otro según cuántas lleva ya ese bando (`hay`), dentro del mapa
  function nueva(cfg, tipo, hay = 0) {
    const bando = tipo === 'jugador' ? 'jugador' : 'enemigo';
    const salida = cfg.combate[bando];
    const lado = Math.ceil(hay / 2) * (hay % 2 ? 1 : -1);
    const punto = dentro(cfg.mapa, AR.geo.avanza(salida, salida.orientacion + 90, lado * cfg.combate.separacion));
    return { ...deSerie(cfg, 'fragata'), bando, faccion: null, diana: tipo === 'diana', x: punto.x, y: punto.y, orientacion: salida.orientacion };
  }
  // el casco con su capitán, un módulo de serie por hueco (null en los que sobran) y las armas de serie
  function deSerie(cfg, casco) {
    const c = cfg.cascos[casco];
    const serie = c.modulos ?? [];
    return { casco, capitan: c.capitan ?? null, modulos: Array.from({ length: c.huecos ?? 0 }, (_, i) => serie[i] ?? null), armas: [] };
  }
  // un punto llevado dentro del mapa
  const dentro = (mapa, p) => ({ x: Math.min(mapa.ancho, Math.max(0, p.x)), y: Math.min(mapa.alto, Math.max(0, p.y)) });
  // la pieza con un campo cambiado: 'bando', 'faccion', 'capitan', 'diana', 'orientacion', 'casco' (vuelve a su capitán, sus módulos y sus
  // armas de serie), ['modulos', hueco] o ['armas', torre] (null: vacío o de serie) o 'sitio' (un punto, llevado dentro del mapa)
  function cambia(cfg, pieza, campo, valor) {
    if (campo === 'casco') return Object.hasOwn(cfg.cascos, valor) ? { ...pieza, ...deSerie(cfg, valor) } : pieza;
    if (campo === 'sitio') return { ...pieza, ...dentro(cfg.mapa, valor) };
    if (Array.isArray(campo)) {
      const [lista, i] = campo;
      const nuevaLista = Array.from({ length: Math.max(pieza[lista].length, i + 1) }, (_, k) => pieza[lista][k] ?? null);
      nuevaLista[i] = valor;
      return { ...pieza, [lista]: nuevaLista };
    }
    if (campo === 'bando') return { ...pieza, bando: valor, diana: valor === 'enemigo' && Boolean(pieza.diana) };   // las dianas, solo enemigas
    return { ...pieza, [campo]: valor };
  }

  const capa = (v, max) => ({ v, max });
  // cómo está un módulo: 'roto', 'aturdido' (por un EMP) o 'bien'
  const estadoDe = h => (h.roto ? 'roto' : h.aturdido > 0 ? 'aturdido' : 'bien');

  // la ficha del inspector de una nave (su foto, de AR.Nave.foto o de un cuadro del turno; cfg = ARMADA, para los nombres de los módulos):
  // { id, nombre, bando, viva, diana, escudo: [{ sector, carga, tope, apagado }], blindaje y casco: { v, max }, modulos: [{ id, nombre,
  // sector, vida, max, estado }], torres: [{ arma, tipo, espera, recarga }], antimisiles: { cargas, max }, capitan: { nombre, espera, pedida } }
  function ficha(foto, cfg) {
    const d = foto.defensas;
    return {
      id: foto.id, nombre: foto.nombre, bando: foto.bando, viva: foto.viva, diana: foto.fija && !foto.fuego,
      escudo: AR.SECTORES.map(s => ({ sector: s, carga: d.escudo[s], tope: d.tope[s], apagado: d.apagados.includes(s) })),
      blindaje: capa(d.blindaje, d.max.blindaje), casco: capa(d.casco, d.max.casco),
      modulos: foto.averias.map(h => ({ id: h.id, nombre: cfg.modulos[h.id] ? cfg.modulos[h.id].corto : h.id, sector: h.sector, vida: h.vida, max: h.max, estado: estadoDe(h) })),
      torres: foto.torres.map(t => ({ arma: t.arma.nombre, tipo: t.arma.tipo, espera: t.espera, recarga: t.arma.recarga })),
      antimisiles: { cargas: foto.antimisiles.cargas, max: foto.antimisiles.max },
      capitan: { nombre: foto.capitan.nombre, espera: foto.capitan.espera, pedida: foto.capitan.pedida },
    };
  }

  return Object.freeze({ combate, nave, ids, bajo, nueva, cambia, ficha });
})();
