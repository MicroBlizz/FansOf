// Fans of Armada · dominio · NAVE: una nave en el mapa. Guarda su sitio, su velocidad, su orden (la pose a la que va), sus defensas, la
// recarga de cada torre, su defensa puntual y su blanco prioritario, y solo cambia por sus métodos: fijar la orden o el blanco, moverse,
// enfriar las torres, recargar escudo y antimisiles, disparar una torre, derribar un misil y recibir un impacto.
// foto() da lo que la pantalla necesita.
'use strict';
AR.Nave = class Nave {
  #ficha;
  #sitio;
  #vel = { vx: 0, vy: 0 };
  #orden = null;
  #suelta = false;   // a la deriva: sin orden y sin empujar, con la velocidad que lleva
  #fuego = true;   // si dispara (el jugador puede apagarlo en sus naves)
  #blanco = null;
  #defensas;
  #antimisiles;
  #torres;

  constructor(ficha, sitio, defensas, antimisiles, torres) {
    this.#ficha = ficha;
    this.#sitio = sitio;
    this.#defensas = defensas;
    this.#antimisiles = antimisiles;
    this.#torres = torres;
  }

  // def = un casco de ARMADA.cascos; armas = ARMADA.armas; sitio = { id, bando, x, y, orientacion }; mov = ARMADA.movimiento.
  // Resultado: la nave, o 'sin-torres' / 'arma-desconocida' / 'defensas-invalidas' / 'antimisiles-invalidos' / 'maniobra-invalida'
  static nueva(def, armas, mult, sitio, mov) {
    if (!def.torres || !def.torres.length) return AR.error('sin-torres');
    const sinArma = def.torres.find(t => !armas[t.arma]);
    if (sinArma) return AR.error('arma-desconocida', { arma: sinArma.arma });
    const defensas = AR.Defensas.nueva(def, mult);
    if (!defensas.ok) return defensas;
    const antimisiles = AR.Antimisiles.nueva(def.antimisiles);
    if (!antimisiles.ok) return antimisiles;
    const maniobra = AR.maniobra.de(def, mov);
    if (!maniobra.ok) return maniobra;
    const ficha = Object.freeze({ id: sitio.id, bando: sitio.bando, nombre: def.nombre, largo: def.largo, masa: def.masa, velocidad: def.velocidad, ...maniobra.valor });
    const torres = def.torres.map(t => ({ montaje: t.montaje, arco: t.arco, arma: armas[t.arma], espera: 0 }));
    return AR.ok(new Nave(ficha, { x: sitio.x, y: sitio.y, orientacion: sitio.orientacion }, defensas.valor, antimisiles.valor, torres));
  }

  get id() { return this.#ficha.id; }
  get bando() { return this.#ficha.bando; }
  get x() { return this.#sitio.x; }
  get y() { return this.#sitio.y; }
  get orientacion() { return this.#sitio.orientacion; }
  get orden() { return this.#orden; }
  get suelta() { return this.#suelta; }
  get fuego() { return this.#fuego; }
  // el id de la nave a la que da prioridad de fuego, o null si dispara a la más cercana
  get blanco() { return this.#blanco; }
  get viva() { return !this.#defensas.destruida; }
  get masa() { return this.#ficha.masa; }
  get largo() { return this.#ficha.largo; }
  get blindaje() { return this.#defensas.estado().blindaje; }
  get alcanceMaximo() { return Math.max(...this.#torres.map(t => t.arma.alcance)); }
  cinematica() {
    const f = this.#ficha;
    return { ...this.#sitio, ...this.#vel, velocidad: f.velocidad, empuje: f.empuje, giro: f.giro };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas, la defensa puntual y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, fuego: this.#fuego, viva: this.viva, defensas: this.#defensas.estado(),
      antimisiles: this.#antimisiles.estado(), torres: this.#torres.map(t => ({ ...t })) };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido', 'frente' o 'blanco') y la forma de viajar ya resuelta (`viaje`:
  // 'gira' o 'frente'; sin ella, girando), o null para frenar y quedarse. En modo blanco lleva además `mira` (dónde está el blanco) y
  // `lado` (el ángulo de la proa respecto al rumbo al blanco: 0, la proa hacia él; 180, la popa). `siguientes` son los pasos que van
  // después del primero ({ x, y, orientacion }; ninguno si no viene). Fijar la orden, sea cual sea, saca a la nave de la deriva
  fijaOrden(o) {
    this.#suelta = false;
    if (!o) {
      this.#orden = null;
      return;
    }
    const siguientes = (o.siguientes || []).map(s => ({ x: s.x, y: s.y, orientacion: AR.geo.norm(s.orientacion) }));
    const base = { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira', siguientes };
    this.#orden = o.mira ? { ...base, mira: { x: o.mira.x, y: o.mira.y }, lado: AR.geo.norm(o.lado) } : base;
  }
  // sigue al blanco de una orden en modo blanco: le pasa dónde está ahora (y la punta de la orden gira con él). Si el blanco ya no
  // está (null, porque cayó), la orden conserva el último ángulo de la nave y pasa a mantener el frente. Sin orden de ese modo no hace nada
  sigue(blanco) {
    const o = this.#orden;
    if (!o || !o.mira) return;
    if (!blanco) {
      this.dejaDeMirar(this.orientacion);
      return;
    }
    const hacia = p => AR.geo.norm(AR.geo.rumbo(p, blanco) + o.lado);   // cada paso, con el mismo lado hacia el blanco
    this.#orden = { ...o, mira: { x: blanco.x, y: blanco.y }, orientacion: hacia(o), siguientes: o.siguientes.map(s => ({ ...s, orientacion: hacia(s) })) };
  }
  // una orden en modo blanco deja de mirar al blanco: se queda en su sitio con ese ángulo y pasa a mantener el frente. Sin orden de ese
  // modo no hace nada
  dejaDeMirar(orientacion) {
    const o = this.#orden;
    if (!o || !o.mira) return;
    this.#orden = { x: o.x, y: o.y, orientacion: AR.geo.norm(orientacion), modo: 'frente', viaje: 'frente', siguientes: o.siguientes };
  }
  // deja la nave a la deriva: sin orden, sigue con su velocidad sin empujar ni girar hasta que reciba otra orden
  deriva() {
    this.#orden = null;
    this.#suelta = true;
  }
  fijaBlanco(id) { this.#blanco = id || null; }
  fijaFuego(activo) { this.#fuego = Boolean(activo); }
  // un paso de movimiento: sigue su orden (y la avanza si pasa por un paso intermedio) o, suelta, deriva
  mueve(dt, mov, mapa) {
    let e;
    if (this.#suelta) {
      e = AR.rumbo.deriva(this.cinematica(), dt, mapa);
    } else {
      const r = AR.rumbo.sigue(this.cinematica(), this.#orden, dt, mov);
      e = r.e;
      this.#orden = r.orden;
    }
    this.#sitio = { x: e.x, y: e.y, orientacion: e.orientacion };
    this.#vel = { vx: e.vx, vy: e.vy };
  }
  // un choque: cambia su velocidad en dv y la aparta en `aparta` (para que no se quede metida en la otra nave)
  choca(dv, aparta) {
    this.#vel = { vx: this.#vel.vx + dv.x, vy: this.#vel.vy + dv.y };
    this.#sitio = { ...this.#sitio, x: this.#sitio.x + aparta.x, y: this.#sitio.y + aparta.y };
  }
  enfria(dt) {
    for (const t of this.#torres) t.espera = Math.max(0, t.espera - dt);
  }
  #aTiro(torre, rumbo, distancia) {
    if (torre.espera > 0 || distancia > torre.arma.alcance) return false;
    return AR.geo.enArco(this.orientacion, torre.montaje, torre.arco, rumbo);
  }
  // los índices de las torres que pueden disparar ya a ese punto: recargadas, a su alcance y dentro de su arco
  torresATiro(blanco) {
    const rumbo = AR.geo.rumbo(this, blanco);
    const distancia = AR.geo.dist(this, blanco);
    return this.#torres.map((t, i) => i).filter(i => this.#aTiro(this.#torres[i], rumbo, distancia));
  }
  // dispara una torre: empieza su recarga y devuelve el arma. Resultado: el arma, o 'torre-desconocida' / 'torre-recargando'
  dispara(i) {
    const torre = this.#torres[i];
    if (!torre) return AR.error('torre-desconocida', { torre: i });
    if (torre.espera > 0) return AR.error('torre-recargando', { torre: i });
    torre.espera = torre.arma.recarga;
    return AR.ok(torre.arma);
  }
  // un impacto que llega desde un punto: entra por el sector que mira hacia allí. Resultado: el sector y lo quitado a cada capa
  recibe(dano, tipo, desde) {
    const sector = AR.geo.sector(this.orientacion, AR.geo.rumbo(this, desde));
    const r = this.#defensas.recibe(dano, tipo, sector);
    return r.ok ? AR.ok({ sector, quitado: r.valor }) : r;
  }
  // pasan dt segundos para el escudo (cfg = ARMADA.escudo) y para la defensa puntual
  recarga(dt, cfg) {
    this.#defensas.recarga(dt, cfg);
    this.#antimisiles.recarga(dt);
  }
  // le llega un misil: la defensa puntual lo derriba si le queda carga. Resultado: true si lo ha derribado
  derriba() { return this.#antimisiles.derriba(); }
};
