// Fans of Pop · RAID, los premios (dominio puro, tarea 448): el escalón de un jugador según su CUENTA y su premio final, con un extra si la raid se
// vació. La CUENTA es lo que cobra el servidor: burbujas reventadas + golpes al jefe (cada golpe cuenta como una burbuja). cfg = { escalones:
// [{ desde, monedas, perlas, marco, ayudas? }, ...] de menor a mayor (ayudas = { martillo: 2, ... }, tarea 497), extraVaciada: fracción de monedas extra }. El jefe CEO y su premio son de otro nodo.
// Cobrarlo (perlas por el monedero del servidor, idempotente) es del servidor; cuándo hay algo que cobrar lo dice porCobrar.
'use strict';
const PP_RAID_PREMIOS = (() => {
  // el escalón más alto que alcanza con `cuenta`: { nivel (1 = el primero), desde, monedas, perlas, marco }, o null si la cuenta no llega al primero
  function escalon(cuenta, cfg) {
    let nivel = 0;
    cfg.escalones.forEach((e, i) => { if (cuenta >= e.desde) nivel = i + 1; });
    return nivel ? { nivel, ...cfg.escalones[nivel - 1] } : null;
  }
  // premio final: su escalón; si la raid se vació, además las monedas extra (monedas del escalón * extraVaciada, hacia abajo)
  function premioFinal(cuenta, vaciada, cfg) {
    const e = escalon(cuenta, cfg);
    if (!e) return { nivel: 0, monedasBase: 0, extra: 0, monedas: 0, perlas: 0, marco: false, ayudas: {} };
    const extra = vaciada ? Math.floor(e.monedas * cfg.extraVaciada) : 0;
    return { nivel: e.nivel, monedasBase: e.monedas, extra, monedas: e.monedas + extra, perlas: e.perlas, marco: !!e.marco, ayudas: { ...(e.ayudas || {}) } };
  }
  // el siguiente escalón que aún no alcanza: { desde, monedas, perlas, marco, faltan, parte } (parte = de 0 a 1, lo andado desde el escalón
  // anterior), o null si ya está en el más alto
  function siguiente(cuenta, cfg) {
    const i = cfg.escalones.findIndex(e => cuenta < e.desde);
    if (i < 0) return null;
    const e = cfg.escalones[i], antes = i ? cfg.escalones[i - 1].desde : 0;
    return { ...e, faltan: e.desde - cuenta, parte: Math.max(0, Math.min(1, (cuenta - antes) / (e.desde - antes))) };
  }
  // LA BARRA DE PARADAS y la tabla de premios (tarea 489, Pepins 30-11-2026): cada escalón con su estado ('ok' si ya lo tienes, 'siguiente' el
  // que toca, con faltan y parte, y 'falta' los demás) y `relleno` (de 0 a 1): lo pintado de una barra con las paradas a la misma distancia (la
  // primera al principio y la última al final), no a escala, para que 1 y 5.000 quepan juntos. Sin el primero, 0; con todos, 1. `pos`: por dónde
  // vas contando paradas (0 = en la primera, 1,5 = a mitad entre la segunda y la tercera; antes de la primera, negativo).
  function paradas(cuenta, cfg) {
    const n = cfg.escalones.length, sig = siguiente(cuenta, cfg), nivel = sig ? cfg.escalones.findIndex(e => cuenta < e.desde) : n;
    const estadoDe = i => i < nivel ? { estado: 'ok' } : i === nivel ? { estado: 'siguiente', faltan: sig.faltan, parte: sig.parte } : { estado: 'falta' };
    // marcoNuevo: el primer escalón que da el marco (los de después lo repiten: el marco es uno solo y no se dice en cada uno)
    const lista = cfg.escalones.map((e, i) => ({ nivel: i + 1, ...e, marcoNuevo: !!e.marco && !(i && cfg.escalones[i - 1].marco), ...estadoDe(i) }));
    const pos = nivel - 1 + (sig ? sig.parte : 0);
    const relleno = !nivel ? 0 : n < 2 || !sig ? 1 : pos / (n - 1);
    return { lista, relleno, pos };
  }
  // el TRAMO de la barra del pie (tarea 489, Pepins 01-12-2026: con unos 20 escalones no caben todos): `n` paradas seguidas, con la siguiente
  // en la segunda o tercera (al principio y al final, las primeras o las últimas), y lo pintado dentro de ese tramo. Con n o menos, todas.
  function tramo(p, n) {
    const largo = p.lista.length;
    if (largo <= n) return { lista: p.lista, relleno: p.relleno };
    const i = p.lista.findIndex(e => e.estado === 'siguiente'), donde = i < 0 ? largo : i;
    const desde = Math.max(0, Math.min(largo - n, donde - 2));
    return { lista: p.lista.slice(desde, desde + n), relleno: Math.max(0, Math.min(1, (p.pos - desde) / (n - 1))) };
  }
  // ¿tiene esta raid un premio que cobrar? `s` = su estado: acabada (se venció al jefe o pasó la semana) y con algo en la cuenta del jugador
  const porCobrar = s => !!s && !!(s.acabada || s.vaciada) && !!s.yo && s.yo.burbujas + s.yo.golpes > 0;
  // LA SUPERBOMBA como premio (tarea 460, Pepins 29-11-2026; todo en el móvil, el servidor no interviene): 1 de cada `cadaCofres` cofres de la
  // raid (por su índice en la semilla), una al llegar a cada cifra de `escalones` y otra en cada racha de `rachas`. cfg = PP_CFG.raid.superbomba
  // índice de cada cofre en su semilla: Map de clave (y * lado + x) a su número (0, 1, 2...). `lista` es la de PP_RAID_COFRES.generar
  const indicesCofres = (lista, lado) => new Map(lista.map((c, i) => [c.y * lado + c.x, i]));
  // ¿este cofre (su índice en la semilla) da además una superbomba? Uno de cada `cadaCofres`: el primero, el noveno...
  const cofreDaSuperbomba = (indice, cfg) => Number.isInteger(indice) && indice >= 0 && indice % cfg.cadaCofres === 0;
  // los hitos de `lista` alcanzados con `valor` que aún no se han dado (`dados`: los ya dados en esta raid), de menor a mayor
  const hitosNuevos = (valor, dados, lista) => lista.filter(h => valor >= h && !dados.includes(h));
  const escalonesSuperbomba = (cuenta, dados, cfg) => hitosNuevos(cuenta, dados, cfg.escalones);   // cuenta = burbujas + golpes
  const rachasSuperbomba = (racha, dados, cfg) => hitosNuevos(racha, dados, cfg.rachas);
  return Object.freeze({ escalon, premioFinal, siguiente, paradas, tramo, porCobrar, indicesCofres, cofreDaSuperbomba, escalonesSuperbomba, rachasSuperbomba });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PREMIOS;
