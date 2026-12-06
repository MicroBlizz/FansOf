// Fans of Armada · dominio · NAVE: una nave en el mapa. Guarda su sitio, su velocidad, su orden (la pose a la que va), sus defensas, la
// recarga de cada torre y su blanco prioritario, y solo cambia por sus métodos: fijar la orden o el blanco, moverse, enfriar, disparar una torre y recibir un impacto.
// foto() da lo que la pantalla necesita.
'use strict';
AR.Nave = class Nave {
  #ficha;
  #sitio;
  #vel = { vx: 0, vy: 0 };
  #orden = null;
  #blanco = null;
  #defensas;
  #torres;

  constructor(ficha, sitio, defensas, torres) {
    this.#ficha = ficha;
    this.#sitio = sitio;
    this.#defensas = defensas;
    this.#torres = torres;
  }

  // def = un casco de ARMADA.cascos; armas = ARMADA.armas; sitio = { id, bando, x, y, orientacion }; mov = ARMADA.movimiento.
  // Resultado: la nave, o 'sin-torres' / 'arma-desconocida' / 'defensas-invalidas' / 'maniobra-invalida'
  static nueva(def, armas, mult, sitio, mov) {
    if (!def.torres || !def.torres.length) return AR.error('sin-torres');
    const sinArma = def.torres.find(t => !armas[t.arma]);
    if (sinArma) return AR.error('arma-desconocida', { arma: sinArma.arma });
    const defensas = AR.Defensas.nueva(def, mult);
    if (!defensas.ok) return defensas;
    const maniobra = AR.maniobra.de(def, mov);
    if (!maniobra.ok) return maniobra;
    const ficha = Object.freeze({ id: sitio.id, bando: sitio.bando, nombre: def.nombre, largo: def.largo, masa: def.masa, velocidad: def.velocidad, ...maniobra.valor });
    const torres = def.torres.map(t => ({ montaje: t.montaje, arco: t.arco, arma: armas[t.arma], espera: 0 }));
    return AR.ok(new Nave(ficha, { x: sitio.x, y: sitio.y, orientacion: sitio.orientacion }, defensas.valor, torres));
  }

  get id() { return this.#ficha.id; }
  get bando() { return this.#ficha.bando; }
  get x() { return this.#sitio.x; }
  get y() { return this.#sitio.y; }
  get orientacion() { return this.#sitio.orientacion; }
  get orden() { return this.#orden; }
  // el id de la nave a la que da prioridad de fuego, o null si dispara a la más cercana
  get blanco() { return this.#blanco; }
  get viva() { return !this.#defensas.destruida; }
  get alcanceMaximo() { return Math.max(...this.#torres.map(t => t.arma.alcance)); }
  cinematica() {
    const f = this.#ficha;
    return { ...this.#sitio, ...this.#vel, velocidad: f.velocidad, empuje: f.empuje, giro: f.giro };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, viva: this.viva, defensas: this.#defensas.estado(), torres: this.#torres.map(t => ({ ...t })) };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido' o 'frente') y la forma de viajar ya resuelta (`viaje`: 'gira' o
  // 'frente'; sin ella, girando), o null para frenar y quedarse
  fijaOrden(o) {
    this.#orden = o ? { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira' } : null;
  }
  fijaBlanco(id) { this.#blanco = id || null; }
  mueve(dt, mov) {
    const e = AR.rumbo.paso(this.cinematica(), this.#orden, dt, mov);
    this.#sitio = { x: e.x, y: e.y, orientacion: e.orientacion };
    this.#vel = { vx: e.vx, vy: e.vy };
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
  regenera(fraccion) { this.#defensas.regenera(fraccion); }
};
