// Fans of Armada · aplicación · BANCO de aspecto: la escena que comparten las tres técnicas (3D sencillo, lonchas y cubos). Dos naves
// (las de AR.piezas; o, en la prueba de rendimiento, una flota en dos bandos) recorren un ocho, sus torres giran hacia la otra sin salirse del arco y disparan, y los motores sueltan su
// propulsión (la auxiliar, al girar). El escudo (en pompa, por sectores o apagado) para los disparos y el láser antes del casco.
// Aquí solo hay estado y reglas de escena: cómo se pinta lo hace cada adaptador de adaptadores/banco/.
// El reloj (dt) y el azar (rng) llegan de fuera.
'use strict';
AR.creaBanco = (piezas, cifras, rng, opciones = {}) => {
  const TAU = Math.PI * 2;
  // lo que se va poniendo en un hueco al pulsarlo, en este orden (null = vacío)
  const CICLO = { torre: ['canon', 'laser', 'misil', 'gatling', 'artilleria', 'railgun', 'pulsos', 'emp', 'torpedo', null], modulo: ['escudo', 'defensa', 'radar', 'blindaje', 'propulsor', 'hangar', null] };
  const efectos = AR.efectos.nuevo();
  const ESCUDOS = ['pompa', 'sectores', null];
  let tiempo = 0;
  let escudo = 'pompa';
  const golpeHaz = new WeakMap();   // haz -> segundos desde su último golpe en el escudo

  // un punto del ocho de una nave en un instante
  function sitio(rec, t) {
    const a = rec.fase + t * rec.vel * TAU;
    return { x: (rec.cx || 0) + rec.rx * Math.sin(a), y: (rec.cy || 0) + rec.ry * Math.sin(2 * a) };
  }
  function coloca(n, t, dt) {
    const p = sitio(n.recorrido, t);
    const rumbo = AR.geo.rumbo(p, sitio(n.recorrido, t + 0.05));
    n.giroVel = dt > 0 ? AR.geo.dif(n.rumbo, rumbo) / dt : 0;
    n.pos = p;
    n.rumbo = rumbo;
  }
  // de la nave al mundo (la z no cambia)
  const aMundo = (n, v) => AR.formas.aNave({ origen: [n.pos.x, n.pos.y, 0], orient: 'arriba', escala: 1, giro: n.rumbo }, v);
  // la instancia de una torre ya girada (su mira más lo que ha girado)
  const instTorre = tr => ({ ...tr.inst, giro: tr.mira + tr.giro });
  const centro = n => [n.pos.x, n.pos.y, 5];

  function monta(n) {
    const r = AR.montaje.monta(n.casco, piezas.catalogo, n.eleccion);
    if (!r.ok) return r;
    const antes = n.torres || [];
    n.montada = r.valor;
    n.torres = r.valor.torres.map(tr => {
      const vieja = antes.find(a => a.hueco === tr.hueco);
      return { ...tr, giro: vieja ? vieja.giro : 0, espera: cifras.recarga[tr.familia] * rng(), salva: [] };
    });
    n.version++;
    return r;
  }
  function nueva(casco, id, recorrido, bando) {
    const n = { id, bando, casco: piezas.cascos[casco], eleccion: { ...piezas.inicial[casco] }, recorrido, modelo: null, escudo: AR.cargaEscudo.nueva(), defensa: { listas: 0, recargas: [] }, pos: { x: 0, y: 0 }, rumbo: 0, giroVel: 0, version: 0, acum: { prop: 0, aux: 0 } };
    monta(n);
    coloca(n, 0, 0);
    return n;
  }
  // la prueba de rendimiento: `total` naves en dos bandos enfrentados, cada una dando su ocho pequeño en su sitio de la rejilla.
  // Un acorazado por cada dos corbetas; la primera de cada casco se llama como él (la que eligen los mandos)
  function flota(total) {
    const F = cifras.flota;
    const columnas = Math.ceil(Math.sqrt(total / 2));
    const filas = Math.ceil(total / 2 / columnas);
    const cuenta = {};
    return Array.from({ length: total }, (_, k) => {
      const bando = k % 2, j = Math.floor(k / 2);
      const casco = j % 3 === 0 ? 'acorazado' : 'corbeta';
      cuenta[casco] = (cuenta[casco] || 0) + 1;
      const id = cuenta[casco] === 1 ? casco : `${casco}-${cuenta[casco]}`;
      const cx = (bando ? 1 : -1) * (F.hueco + (j % columnas) * F.separacion[0]);
      const cy = (Math.floor(j / columnas) - (filas - 1) / 2) * F.separacion[1];
      const n = nueva(casco, id, { ...F.recorrido, fase: rng() * TAU, cx, cy }, bando);
      n.faccion = F.facciones[(cuenta[casco] - 1) % F.facciones.length];   // para el modelo 3D de su facción: van rotando en cada casco
      return n;
    });
  }
  const naves = opciones.flota ? flota(opciones.flota) : Object.keys(piezas.cascos).map((c, i) => nueva(c, c, cifras.recorridos[c], i));
  // el enemigo más cercano
  function enemigo(n) {
    let mejor = null, d = Infinity;
    for (const o of naves) {
      const e = o.bando === n.bando ? Infinity : Math.hypot(o.pos.x - n.pos.x, o.pos.y - n.pos.y);
      if (e < d) { d = e; mejor = o; }
    }
    return mejor;
  }
  const nave = id => naves.find(n => n.id === id);

  // ---- el escudo: un elipsoide que envuelve la caja del casco (con sus módulos) con un margen
  const cajas = new WeakMap();   // montada -> { centro, semi } en ejes de nave
  function forma(n) {
    if (!cajas.has(n.montada)) {
      const { min, max } = AR.formas.caja(n.montada.fijas);
      cajas.set(n.montada, { centro: min.map((v, k) => (v + max[k]) / 2), semi: min.map((v, k) => (max[k] - v) / 2 * cifras.escudo.margen) });
    }
    return cajas.get(n.montada);
  }
  // la barrera de una nave tal como está ahora, o null con el escudo apagado o sin módulo de escudo montado
  function barrera(n) {
    if (!escudo || !Object.values(n.eleccion).includes('escudo')) return null;
    const f = forma(n);
    return { c: aMundo(n, f.centro), rumbo: n.rumbo, semi: f.semi, tipo: escudo, carga: AR.cargaEscudo.cargas(n.escudo) };
  }
  // pone un escudo concreto (null: apagado)
  function ponEscudo(tipo) {
    if (!ESCUDOS.includes(tipo)) return AR.error('escudo_no_existe', { escudo: tipo });
    escudo = tipo;
    return AR.ok(escudo);
  }

  // pone en el hueco la pieza `pieza` de su lista (null: vacío), o la siguiente si no se dice cuál
  function cambia(naveId, huecoId, pieza) {
    const n = nave(naveId);
    if (!n) return AR.error('nave_no_existe', { nave: naveId });
    const hueco = n.casco.huecos.find(h => h.id === huecoId);
    if (!hueco) return AR.error('hueco_no_existe', { hueco: huecoId });
    const lista = CICLO[hueco.tipo];
    if (pieza !== undefined && !lista.includes(pieza)) return AR.error('pieza_no_va', { hueco: huecoId, pieza });
    n.eleccion[huecoId] = pieza !== undefined ? pieza : lista[(lista.indexOf(n.eleccion[huecoId] || null) + 1) % lista.length];
    efectos.haces = efectos.haces.filter(h => h.torre !== `${naveId}.${huecoId}`);   // el haz no salta a la pieza nueva
    return monta(n);
  }

  // dónde está, en el mundo, la boca `i` de una torre (o su pivote si no tiene bocas)
  // (con modelo 3D, la torre gira sobre su anclaje del modelo)
  function boca(n, tr, i) {
    const sitio = n.modelo && n.modelo.torres[tr.hueco];
    const inst = sitio ? { ...instTorre(tr), origen: sitio } : instTorre(tr);
    return aMundo(n, AR.formas.aNave(inst, tr.bocas[i] || [0, 0, 0]));
  }
  // la nave se ve con un modelo 3D: sus toberas y torres (AR.fichasModelo.enNave), o null para volver a las del casco de piezas
  function usaModelo(naveId, anclas) {
    const n = nave(naveId);
    if (!n) return AR.error('nave_no_existe', { nave: naveId });
    n.modelo = anclas;
    return AR.ok(n);
  }
  // dónde acaba un haz: el láser, en el escudo del blanco si lo toca; el railgun lo atraviesa y llega siempre a su centro
  function corteDeHaz(h) {
    const desde = bocaDeTorre(h.torre);
    const blanco = nave(h.blanco);
    const b = blanco && barrera(blanco);
    return desde && b ? AR.escudos.corta(b, desde, centro(blanco)) : null;
  }
  function finDeHaz(h) {
    const corte = h.tipo === 'rail' ? null : corteDeHaz(h);
    const blanco = nave(h.blanco);
    return corte ? corte.punto : blanco && centro(blanco);
  }
  // el railgun deja un solo golpe en el escudo (lo atraviesa) y chispas en el casco
  function golpeDeRail(h) {
    const corte = corteDeHaz(h), blanco = nave(h.blanco);
    if (corte) AR.efectos.golpeEscudo(efectos, h.blanco, corte, rng, 1, 'rail');
    if (blanco) AR.efectos.emite(efectos, 'chispa', centro(blanco), [0, 0, 0], rng, 6);
    golpeHaz.set(h, 0);
  }
  // el láser que da en un escudo deja golpes más flojos mientras dura
  function golpesDeHaces(dt) {
    for (const h of efectos.haces) {
      if (h.tipo === 'rail') {
        if (!golpeHaz.has(h)) golpeDeRail(h);
        continue;
      }
      const t = (golpeHaz.has(h) ? golpeHaz.get(h) : cifras.escudo.cadaHaz) + dt;
      const corte = t >= cifras.escudo.cadaHaz ? corteDeHaz(h) : null;
      if (corte) AR.efectos.golpeEscudo(efectos, h.blanco, corte, rng, cifras.escudo.fuerzaHaz * h.vida / h.max, 'laser');
      golpeHaz.set(h, corte ? 0 : t);
    }
  }
  // por id «nave.hueco»: lo usan los adaptadores para el haz del láser
  function bocaDeTorre(id) {
    const [naveId, hueco] = id.split('.');
    const n = nave(naveId);
    const tr = n && n.torres.find(x => x.hueco === hueco);
    return tr ? boca(n, tr, 0) : null;
  }
  // los disparos de una salva: en ráfaga (pulsos, emp, torpedo: uno cada `entre` s, alternando bocas), uno por boca tras otro (los
  // misiles), por una sola boca (los haces) o por todas a la vez (el resto)
  function preparaSalva(tr) {
    const rafaga = cifras.rafaga[tr.familia];
    if (rafaga) {
      tr.salva = Array.from({ length: rafaga[0] }, (_, k) => ({ boca: k % tr.bocas.length, en: k * rafaga[1] }));
      return;
    }
    const escalonada = tr.familia === 'misil';
    const bocas = tr.familia === 'laser' || tr.familia === 'railgun' ? [0] : tr.bocas.map((b, i) => i);
    tr.salva = bocas.map((i, k) => ({ boca: i, en: escalonada ? k * cifras.salva : 0 }));
  }
  function disparaSalva(n, tr, blanco, dt) {
    for (const s of tr.salva) s.en -= dt;
    for (const s of tr.salva.filter(x => x.en <= 0)) {
      AR.efectos.dispara(efectos, { familia: tr.familia, desde: boca(n, tr, s.boca), hacia: centro(blanco), blanco: blanco.id, torre: `${n.id}.${tr.hueco}` }, rng);
    }
    tr.salva = tr.salva.filter(x => x.en > 0);
  }
  function mueveTorre(n, tr, blanco, dt) {
    const base = n.rumbo + tr.mira;
    const pivote = aMundo(n, tr.inst.origen);
    const rumboBlanco = AR.geo.rumbo({ x: pivote[0], y: pivote[1] }, blanco.pos);
    tr.giro = AR.torretas.apunta(base, tr.giro, rumboBlanco, tr.arco, cifras.giroTorre * dt);
    tr.espera -= dt;
    const alineada = Math.abs(AR.geo.dif(base + tr.giro, rumboBlanco)) <= cifras.alineado;
    if (tr.espera <= 0 && alineada && AR.torretas.enArco(base, rumboBlanco, tr.arco)) {
      tr.espera = cifras.recarga[tr.familia];
      preparaSalva(tr);
    }
    disparaSalva(n, tr, blanco, dt);
  }

  // un chorro de partículas por motor, hacia atrás (o hacia fuera, los auxiliares) en el mundo
  function chorro(n, tipo, motores, dir, vel) {
    for (const m of motores) {
      const d = aMundo({ ...n, pos: { x: 0, y: 0 } }, dir(m));
      AR.efectos.emite(efectos, tipo, aMundo(n, m.c), [d[0] * vel, d[1] * vel, 0], rng);
    }
  }
  // los motores de la nave: los del modelo 3D con que se ve, si lo hay (usaModelo), o los de su casco de piezas
  const susMotores = n => (n.modelo ? n.modelo.motores : n.montada.motores);
  // los auxiliares que empujan hacia el giro: los de proa soplan hacia fuera del giro y los de popa hacia dentro
  function auxiliaresDelGiro(n) {
    const s = Math.sign(n.giroVel);
    return susMotores(n).auxiliares.filter(m => m.dir[1] === (m.c[0] > 0 ? -s : s));
  }
  function motores(n, dt) {
    const p = cifras.propulsion, a = cifras.auxiliar;
    for (n.acum.prop += dt; n.acum.prop >= p.cada; n.acum.prop -= p.cada) chorro(n, 'propulsion', susMotores(n).principal, () => [-1, 0, 0], p.vel);
    if (Math.abs(n.giroVel) < a.umbral) return;
    for (n.acum.aux += dt; n.acum.aux >= a.cada; n.acum.aux -= a.cada) chorro(n, 'auxiliar', auxiliaresDelGiro(n), m => m.dir, a.vel);
  }

  // los golpes nuevos en el escudo gastan la carga de su sector (más el láser, menos el cañón, que en parte pasa); luego todo recarga
  let visto = 0;
  function cargaEscudos(dt) {
    for (const g of efectos.golpes) {
      const n = g.n > visto && nave(g.nave);
      if (n) AR.cargaEscudo.gasta(n.escudo, g.sector, cifras.escudo.gasto[g.tipo] * g.fuerza);
    }
    visto = efectos.cuenta;
    for (const n of naves) AR.cargaEscudo.recarga(n.escudo, dt, cifras.escudo.recarga);
  }
  // ---- defensa puntual: con un módulo «defensa», la nave tiene sus cargas (según el casco); cada una derriba un guiado (misil, emp o
  // torpedo) que se acerca y
  // vuelve a estar lista a los `recarga` segundos
  const puestosDefensa = n => n.casco.huecos.filter(h => n.eleccion[h.id] === 'defensa');
  function defiende(n, dt) {
    const d = n.defensa, puestos = puestosDefensa(n), tope = puestos.length ? cifras.defensa.cargas[n.casco.id] || 0 : 0;
    d.recargas = d.recargas.map(t => t - dt).filter(t => t > 0);
    d.listas = Math.max(0, tope - d.recargas.length);
    const c = centro(n);
    for (const q of efectos.proyectiles.filter(p => AR.efectos.GUIADOS[p.tipo] && p.blanco === n.id)) {
      if (d.listas === 0) return;
      if (Math.hypot(q.pos[0] - c[0], q.pos[1] - c[1], q.pos[2] - c[2]) > cifras.defensa.alcance) continue;
      const puesto = puestos[d.recargas.length % puestos.length];
      AR.efectos.derriba(efectos, q, aMundo(n, puesto.c), rng);
      d.recargas.push(cifras.defensa.recarga);
      d.listas -= 1;
    }
  }
  function paso(dt) {
    tiempo += dt;
    efectos.impactos.length = 0;
    for (const n of naves) coloca(n, tiempo, dt);
    for (const n of naves) {
      const blanco = enemigo(n);
      if (blanco) for (const tr of n.torres) mueveTorre(n, tr, blanco, dt);
      motores(n, dt);
    }
    for (const n of naves) defiende(n, dt);
    golpesDeHaces(dt);
    const barreras = escudo ? Object.fromEntries(naves.map(n => [n.id, barrera(n)])) : {};
    AR.efectos.paso(efectos, dt, rng, Object.fromEntries(naves.map(n => [n.id, centro(n)])), barreras);
    cargaEscudos(dt);
  }

  return {
    naves, nave, efectos, cambia, usaModelo, paso, bocaDeTorre, finDeHaz, aMundo, instTorre, CICLO,
    barrera, ponEscudo, ESCUDOS, escudo: () => escudo, tiempo: () => tiempo,
  };
};
