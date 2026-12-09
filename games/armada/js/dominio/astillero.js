// Fans of Armada · dominio · ASTILLERO: la flota de la campaña entre escenarios y lo que se hace con ella en el astillero (ADR 346 y 347).
// La flota es { v: 2, chatarra, nodo, ampliar, naves: [{ casco, capitan, modulos, danos: { blindaje, casco }, extra }] } (nodo: el que
// toca jugar en el sistema, ARMADA.sistema.nodos; danos: los puntos que le faltan a cada capa; extra: huecos de más de esa nave; ampliar:
// los huecos de más que ha ganado y aún no ha dado a ninguna nave, ADR 351; los dos, 0 si no vienen) y es lo único que se guarda. Al acabar un escenario
// ninguna nave se pierde (ADR 361): todas vuelven sin los módulos rotos (el hueco queda vacío) y como mucho a media vida (la caída, justo
// a media vida); si se ganó, las vivas se curan gratis la mitad, se suma la chatarra recogida, se pasa al nodo siguiente y se recluta la
// nave del escenario; si se perdió, no se suma la chatarra y se repite el escenario. En el astillero se repara (1 de chatarra por punto) y
// se montan módulos de una oferta fija. Funciones puras: cada una devuelve una flota nueva.
'use strict';
AR.astillero = (() => {
  const CAPAS = ['blindaje', 'casco'];
  const entera = v => Number.isInteger(v) && v >= 0;
  const copia = f => ({ v: 2, chatarra: f.chatarra, nodo: f.nodo, ampliar: f.ampliar ?? 0,
    naves: f.naves.map(n => ({ ...n, modulos: [...n.modulos], danos: { ...n.danos }, extra: n.extra ?? 0 })) });
  // los huecos de una nave de la flota: los de su casco y los de más que le han dado
  const huecosDe = (n, cascos) => (cascos[n.casco].huecos ?? 0) + (n.extra ?? 0);
  // una nave de serie de un casco: su capitán y sus módulos de serie, sin daño
  const deSerie = (c, cascos) => ({ casco: c, capitan: cascos[c].capitan ?? null, modulos: [...(cascos[c].modulos ?? [])], danos: { blindaje: 0, casco: 0 }, extra: 0 });

  // la flota de partida de la campaña: las naves de cfg.sistema.inicio, de serie, en el primer nodo. cfg = ARMADA
  function nueva(cfg, chatarra = 0) {
    return { v: 2, chatarra, nodo: 0, ampliar: 0, naves: cfg.sistema.inicio.map(c => deSerie(c, cfg.cascos)) };
  }

  // si una flota leída de la partida guardada vale: cascos, capitanes y módulos que existen, daños y chatarra enteros, nodo del sistema y
  // no más naves que las de un combate. Una de la versión 1 (antes del sistema, ADR 346) se pasa a la 2 en el primer nodo, con sus naves:
  // no dice si ganó el pecio. Resultado: la flota (copia), o 'flota-invalida'
  function valida(guardada, cfg) {
    const f = guardada && guardada.v === 1 ? { ...guardada, v: 2, nodo: 0 } : guardada;
    const bien = Boolean(f) && f.v === 2 && entera(f.chatarra) && entera(f.nodo) && f.nodo <= cfg.sistema.nodos.length && entera(f.ampliar ?? 0)
      && navesBien(f.naves, cfg);
    return bien ? AR.ok(copia(f)) : AR.error('flota-invalida');
  }
  // de 1 a las de un combate, y cada una válida
  function navesBien(naves, cfg) {
    return Array.isArray(naves) && naves.length > 0 && naves.length <= cfg.combate.maxNaves && naves.every(n => naveBien(n, cfg));
  }
  // si una nave guardada vale: casco, capitán y módulos que existen, no más módulos que huecos y daños enteros
  function naveBien(n, cfg) {
    const { cascos, capitanes, modulos } = cfg;
    if (!n || !Object.hasOwn(cascos, n.casco) || !(n.capitan === null || Object.hasOwn(capitanes, n.capitan)) || !entera(n.extra ?? 0)) return false;
    const huecos = Array.isArray(n.modulos) && n.modulos.length <= huecosDe(n, cascos) && n.modulos.every(m => m === null || Object.hasOwn(modulos, m));
    return huecos && Boolean(n.danos) && CAPAS.every(k => entera(n.danos[k]));
  }

  // las naves que pide el combate ({ casco, capitan, modulos, sectores, danos, huecos }): los huecos vacíos no van, cada módulo lleva el
  // sector de su hueco (sectores, en el mismo orden que modulos; un hueco de más no mira a ninguno) y `huecos` cuenta los de más
  function pedidas(f, cfg) {
    return f.naves.map(n => {
      const llenos = n.modulos.map((m, h) => h).filter(h => n.modulos[h]);
      const lados = cfg.cascos[n.casco].sectores ?? [];
      return { casco: n.casco, capitan: n.capitan, modulos: llenos.map(h => n.modulos[h]), sectores: llenos.map(h => lados[h] ?? null), danos: { ...n.danos },
        huecos: huecosDe(n, cfg.cascos) };
    });
  }
  // los daños de una nave sin pasar de los máximos de su casco con sus módulos de ahora (al cambiar un módulo pueden bajar)
  function acota(n, cfg) {
    const def = AR.modulos.monta({ ...cfg.cascos[n.casco], huecos: huecosDe(n, cfg.cascos) }, n.modulos.filter(Boolean), cfg.modulos).valor;
    return { ...n, danos: { blindaje: Math.min(n.danos.blindaje, Math.round(def.blindaje)), casco: Math.min(n.danos.casco, Math.round(def.casco) - 1) } };
  }

  // lo que le falta a cada capa tras el escenario: d = las defensas de su foto; max = los máximos de la nave con los módulos que le quedan
  // (sin contar los aturdidos ni los rotos en el combate); hundida y cura, las fracciones de cfg.sistema. Nunca le falta más de `hundida`
  // (así caer no sale mejor que acabar casi hundida) y, si se ganó, a la viva se le cura además `cura`
  function danosTras(d, max, viva, ganado, { hundida, cura }) {
    const capa = k => {
      const tope = max[k] * hundida;
      if (!viva) return Math.round(tope);
      const falta = Math.min(tope, Math.max(0, max[k] - d[k]));
      return Math.round(Math.max(0, ganado ? falta - max[k] * cura : falta));
    };
    return { blindaje: capa('blindaje'), casco: capa('casco') };
  }
  // los máximos de blindaje y casco de una nave de la flota con sus módulos
  function maximos(n, cfg) {
    const def = AR.modulos.monta({ ...cfg.cascos[n.casco], huecos: huecosDe(n, cfg.cascos) }, n.modulos.filter(Boolean), cfg.modulos).valor;
    return { blindaje: def.blindaje, casco: def.casco };
  }
  // la flota tras un escenario: fotos = las de las naves del jugador al acabar, en el orden de la flota (las de AR.Combate.fotos);
  // recogida = la chatarra del combate (solo se suma si se ha ganado: perder a propósito no da chatarra); ganado = si se ha superado el
  // escenario. Ninguna nave se pierde (ADR 361): una caída vuelve con la fracción `cfg.sistema.hundida` de cada capa por reparar; una viva,
  // con lo que le falta (como mucho esa misma fracción), y si se ha ganado se le cura gratis la fracción `cfg.sistema.cura` de cada capa.
  // Todas vuelven sin los módulos rotos. Una nave sin foto (no ha combatido) no cambia
  function trasCombate(f, fotos, recogida, cfg, ganado = false) {
    const chatarra = f.chatarra + (ganado ? Math.round(recogida) : 0);
    const naves = f.naves.map((n, i) => {
      const foto = fotos[i];
      if (!foto) return { ...n, modulos: [...n.modulos], danos: { ...n.danos } };
      const d = foto.defensas;
      const rotos = new Set((foto.averias || []).flatMap((h, i) => (h.roto ? [i] : [])));
      let montado = -1;   // los módulos del combate son los no vacíos de la flota, en orden: se emparejan así con sus huecos
      const modulos = n.modulos.map(m => {
        if (m === null) return null;
        montado += 1;
        return rotos.has(montado) ? null : m;
      });
      return acota({ ...n, modulos, danos: danosTras(d, maximos({ ...n, modulos }, cfg), foto.viva, ganado, cfg.sistema) }, cfg);
    });
    return { v: 2, chatarra, nodo: f.nodo, ampliar: f.ampliar ?? 0, naves };
  }

  // tras ganar un escenario: la flota pasa al nodo siguiente, se le une la nave que recluta el escenario (de serie, con sus daños), si
  // cabe en un combate, y suma los huecos de más de su premio (`premio.huecos`) para darlos en el astillero. Con el sistema ya acabado no
  // cambia nada
  function gana(f, escenario, cfg) {
    if (f.nodo >= cfg.sistema.nodos.length) return copia(f);
    const sigue = { ...copia(f), nodo: f.nodo + 1 };
    sigue.ampliar += escenario.premio?.huecos ?? 0;
    const r = escenario.recluta;
    if (r && sigue.naves.length < cfg.combate.maxNaves) sigue.naves.push(acota({ ...deSerie(r.casco, cfg.cascos), danos: { ...r.danos } }, cfg));
    return sigue;
  }

  // repara una capa ('blindaje' o 'casco') de una nave: tantos puntos como chatarra haya, hasta dejarla entera.
  // Resultado: la flota, o 'nave-desconocida' / 'capa-desconocida' / 'nada-que-reparar' / 'sin-chatarra'
  function repara(f, i, capa) {
    if (!f.naves[i]) return AR.error('nave-desconocida', { nave: i });
    if (!CAPAS.includes(capa)) return AR.error('capa-desconocida', { capa });
    const falta = f.naves[i].danos[capa];
    if (!(falta > 0)) return AR.error('nada-que-reparar');
    if (f.chatarra <= 0) return AR.error('sin-chatarra');
    const puntos = Math.min(falta, f.chatarra);
    const nueva = copia(f);
    nueva.chatarra -= puntos;
    nueva.naves[i].danos[capa] -= puntos;
    return AR.ok(nueva);
  }

  // monta en un hueco de una nave un módulo de la oferta, pagando su precio; el que hubiera se pierde. oferta = { modulos, precio };
  // vendidos = los de la oferta que ya se han montado en esta visita (cada uno, una vez). Si el cambio baja un máximo, el daño no pasa de
  // él. Resultado: { flota, vendidos }, o 'nave-desconocida' / 'hueco-desconocido' / 'fuera-de-oferta' / 'ya-vendido' / 'sin-chatarra'
  function monta(f, i, hueco, modulo, oferta, vendidos, cfg) {
    const cascos = cfg.cascos;
    const n = f.naves[i];
    if (!n) return AR.error('nave-desconocida', { nave: i });
    if (!(Number.isInteger(hueco) && hueco >= 0 && hueco < huecosDe(n, cascos))) return AR.error('hueco-desconocido', { hueco });
    if (!oferta.modulos.includes(modulo)) return AR.error('fuera-de-oferta', { modulo });
    if (vendidos.includes(modulo)) return AR.error('ya-vendido', { modulo });
    if (f.chatarra < oferta.precio) return AR.error('sin-chatarra');
    const nueva = copia(f);
    nueva.chatarra -= oferta.precio;
    const modulos = Array.from({ length: huecosDe(n, cascos) }, (_, k) => n.modulos[k] ?? null);
    modulos[hueco] = modulo;
    nueva.naves[i] = acota({ ...nueva.naves[i], modulos }, cfg);
    return AR.ok({ flota: nueva, vendidos: [...vendidos, modulo] });
  }

  // da a una nave uno de los huecos de más ganados (el premio del jefe): la nave tiene uno más, vacío.
  // Resultado: la flota, o 'nave-desconocida' / 'nada-que-ampliar'
  function amplia(f, i) {
    if (!f.naves[i]) return AR.error('nave-desconocida', { nave: i });
    if (!((f.ampliar ?? 0) > 0)) return AR.error('nada-que-ampliar');
    const nueva = copia(f);
    nueva.ampliar -= 1;
    nueva.naves[i].extra += 1;
    return AR.ok(nueva);
  }

  return { nueva, valida, pedidas, trasCombate, gana, repara, monta, amplia, huecosDe };
})();
