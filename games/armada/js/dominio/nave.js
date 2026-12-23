// Fans of Armada · dominio · NAVE: una nave en el mapa. Guarda su sitio, su velocidad, su orden (la pose a la que va), sus defensas, la
// recarga de cada torre, su defensa puntual y su blanco prioritario, y solo cambia por sus métodos: fijar la orden o el blanco, moverse,
// enfriar las torres, recargar escudo y antimisiles, disparar una torre, sostener un haz o una ráfaga, derribar un proyectil, recibir un
// impacto, quedar bajo un EMP, reparar su blindaje (lo hace la nave taller, AR.taller) y pedir la habilidad de su capitán (AR.Capitan),
// que cambia su empuje, su velocidad o su recarga mientras actúa.
// Sus módulos se averían (AR.Averias): cuando uno se apaga o vuelve, la nave rehace sus cifras con AR.modulos.conAverias. foto() da lo que la
// pantalla necesita.
'use strict';
const SIN_MODULOS = Object.freeze({ cadencia: 1, recargaEscudo: 1, esperaEscudo: 0, esquiva: 0 });   // el ritmo de un casco sin módulos (AR.modulos)
AR.TRAMPAS_APAGADAS = Object.freeze({ escudo: false, invencible: false, recarga: false });
const SIN_TRAMPAS = AR.TRAMPAS_APAGADAS;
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
  #capitan;
  #averias;
  #trampas = SIN_TRAMPAS;   // trampas del laboratorio (AR.laboratorio): apagadas, la nave juega con las reglas de siempre
  #montaje;   // { base, catalogo, mov }: para rehacer las cifras cuando un módulo se apaga o vuelve (null si no lleva módulos que se averíen)

  constructor(ficha, sitio, defensas, antimisiles, torres, capitan, averias, montaje) {
    this.#ficha = ficha;
    this.#averias = averias;
    this.#montaje = montaje;
    this.#sitio = sitio;
    this.#defensas = defensas;
    this.#antimisiles = antimisiles;
    this.#torres = torres;
    this.#capitan = capitan;
  }

  // def = un casco de ARMADA.cascos (montado con AR.modulos.monta, si lleva módulos; con `reparacion` = { radio, ritmo }, es una nave
  // taller; con `fija`, no se mueve nunca: la estación del jefe); armas = ARMADA.armas; sitio = { id, bando, casco (su nombre en ARMADA.cascos, para su modelo 3D), x, y,
  // orientacion, escolta (opcional: una nave escoltada, el convoy, que no manda el jugador) }; mov = ARMADA.movimiento; capitanes = ARMADA.capitanes (sin él, la nave no tiene habilidad aunque su casco la nombre);
  // averias = { catalogo: ARMADA.modulos, reglas: ARMADA.averias } para que sus módulos se averíen (hace falta el def montado, con su `base`
  // y los `sectores` de sus huecos), o nada.
  // Resultado: la nave, o 'sin-torres' / 'arma-desconocida' / 'defensas-invalidas' / 'antimisiles-invalidos' / 'maniobra-invalida' /
  // 'habilidad-desconocida' / 'habilidad-invalida' / 'averias-invalidas' / 'sectores-invalidos' / 'reparacion-invalida'
  static nueva(def, armas, mult, sitio, mov, capitanes = null, averias = null) {
    if (!def.torres || !def.torres.length) return AR.error('sin-torres');
    const sinArma = def.torres.find(t => !armas[t.arma]);
    if (sinArma) return AR.error('arma-desconocida', { arma: sinArma.arma });
    const rep = Nave.#reparacionDe(def.reparacion);
    if (!rep.ok) return rep;
    const defensas = AR.Defensas.nueva(def, mult);
    if (!defensas.ok) return defensas;
    const antimisiles = AR.Antimisiles.nueva(def.antimisiles);
    if (!antimisiles.ok) return antimisiles;
    const maniobra = AR.maniobra.de(def, mov);
    if (!maniobra.ok) return maniobra;
    const capitan = AR.Capitan.nuevo(capitanes && def.capitan, capitanes);
    if (!capitan.ok) return capitan;
    const rotas = Nave.#averiasDe(def, averias, mov);
    if (!rotas.ok) return rotas;
    const ficha = Object.freeze({ id: sitio.id, bando: sitio.bando, casco: sitio.casco, escolta: Boolean(sitio.escolta), fija: Boolean(def.fija), reparacion: rep.valor, nombre: def.nombre, largo: def.largo, masa: def.masa, velocidad: def.velocidad, ...maniobra.valor,
      modulos: Object.freeze([...(def.modulos || [])]), ritmo: Object.freeze({ ...SIN_MODULOS, ...def.ritmo }) });
    const torres = def.torres.map(t => new AR.Torre(t, armas[t.arma]));
    return AR.ok(new Nave(ficha, { x: sitio.x, y: sitio.y, orientacion: sitio.orientacion }, defensas.valor, antimisiles.valor, torres, capitan.valor,
      rotas.valor.averias, rotas.valor.montaje));
  }

  // lo que repara una nave taller ({ radio, ritmo }, congelado), o null si el casco no lo trae. Resultado: eso, o 'reparacion-invalida'
  static #reparacionDe(rep) {
    if (rep === undefined) return AR.ok(null);
    const bien = Boolean(rep) && rep.radio > 0 && rep.ritmo > 0;
    return bien ? AR.ok(Object.freeze({ radio: rep.radio, ritmo: rep.ritmo })) : AR.error('reparacion-invalida', { ...rep });
  }
  // las averías de un casco montado (con su `base` y algún módulo) y lo que hace falta para rehacerlo; sin eso, una nave sin módulos que
  // se averíen. Resultado: { averias, montaje }, o los errores de AR.Averias.nuevas
  static #averiasDe(def, averias, mov) {
    const si = Boolean(averias && def.base && def.modulos && def.modulos.length);
    const r = AR.Averias.nuevas(def.modulos || [], def.sectores, si ? averias.reglas : null);
    return r.ok ? AR.ok({ averias: r.valor, montaje: si ? { base: def.base, catalogo: averias.catalogo, mov } : null }) : r;
  }

  get id() { return this.#ficha.id; }
  get bando() { return this.#ficha.bando; }
  // si es una nave escoltada (el convoy de una misión): del bando del jugador, pero sin sus órdenes
  get escolta() { return this.#ficha.escolta; }
  // si no se mueve nunca (la estación del jefe, ADR 351): ni con órdenes ni con choques
  get fija() { return this.#ficha.fija; }
  // lo que repara si es una nave taller ({ radio, ritmo }: a qué distancia y cuánto blindaje por segundo), o null
  get reparacion() { return this.#ficha.reparacion; }
  // el nombre de su casco en ARMADA.cascos
  get casco() { return this.#ficha.casco; }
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
  // hasta dónde llega su defensa puntual (0 si no tiene)
  get radioDefensa() { return this.#antimisiles.radio; }
  // cuántos disparos ha hecho una torre (da el número del siguiente proyectil)
  salidos(i) { return this.#torres[i].salidos; }
  // con los motores del capitán actuando, más empuje (y giro) y más velocidad; con una orden con `tope` (la de su formación), sin pasar de él
  cinematica() {
    const f = this.#ficha;
    const k = this.#capitan.factor('empuje');
    const empuje = k === 1 ? f.empuje : { delante: f.empuje.delante * k, lado: f.empuje.lado * k, atras: f.empuje.atras * k };
    const velocidad = Math.min(f.velocidad * this.#capitan.factor('velocidad'), this.#orden?.tope ?? Infinity);
    return { ...this.#sitio, ...this.#vel, velocidad, empuje, giro: f.giro * k };
  }
  // lo que la pantalla pinta: la ficha, el sitio, las defensas, la defensa puntual y una copia de las torres
  foto() {
    return { ...this.#ficha, ...this.#sitio, ...this.#vel, blanco: this.#blanco, fuego: this.#fuego, viva: this.viva, defensas: this.#defensas.estado(),
      antimisiles: this.#antimisiles.estado(), capitan: this.#capitan.estado(), torres: this.#torres.map(t => t.foto()), averias: this.#averias.estado(), trampas: this.#trampas };
  }

  // la orden es una pose { x, y, orientacion } con su modo ('rapido', 'frente' o 'blanco') y la forma de viajar ya resuelta (`viaje`:
  // 'gira' o 'frente'; sin ella, girando), o null para frenar y quedarse. En modo blanco lleva además `mira` (dónde está el blanco) y
  // `lado` (el ángulo de la proa respecto al rumbo al blanco: 0, la proa hacia él; 180, la popa). `siguientes` son los pasos que van
  // después del primero ({ x, y, orientacion }; ninguno si no viene) y `tope`, la velocidad máxima de su formación (si va en una). Fijar la
  // orden, sea cual sea, saca a la nave de la deriva
  fijaOrden(o) {
    this.#suelta = false;
    if (!o) {
      this.#orden = null;
      return;
    }
    const siguientes = (o.siguientes || []).map(s => ({ x: s.x, y: s.y, orientacion: AR.geo.norm(s.orientacion) }));
    const base = { x: o.x, y: o.y, orientacion: AR.geo.norm(o.orientacion), modo: o.modo || 'rapido', viaje: o.viaje || 'gira', siguientes, ...(o.tope > 0 && { tope: o.tope }) };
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
  // un paso de movimiento: sigue su orden (y la avanza si pasa por un paso intermedio) o, suelta, deriva; una fija se queda donde está
  mueve(dt, mov, mapa) {
    if (this.#ficha.fija) return;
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
  // un choque: cambia su velocidad en dv y la aparta en `aparta` (para que no se quede metida en la otra nave); una fija no se mueve
  choca(dv, aparta) {
    if (this.#ficha.fija) return;
    this.#vel = { vx: this.#vel.vx + dv.x, vy: this.#vel.vy + dv.y };
    this.#sitio = { ...this.#sitio, x: this.#sitio.x + aparta.x, y: this.#sitio.y + aparta.y };
  }
  // con la andanada del capitán, y con su cadencia de módulos, las torres recargan más deprisa
  enfria(dt) {
    const k = this.#capitan.factor('recarga') * this.#ficha.ritmo.cadencia;
    for (const t of this.#torres) t.enfria(dt * k);
  }
  // las trampas del laboratorio: { escudo (siempre lleno), invencible (nunca cae), recarga (torres sin espera) }; lo que falte, apagado.
  // Guarda una copia congelada
  trampea(trampas) {
    const t = trampas || {};
    this.#trampas = Object.freeze({ escudo: Boolean(t.escudo), invencible: Boolean(t.invencible), recarga: Boolean(t.recarga) });
    for (const torre of this.#torres) torre.instantanea(this.#trampas.recarga);
    if (this.#trampas.escudo) this.#defensas.llena();
    if (this.#trampas.invencible && this.viva) this.#defensas.restaura();   // una nave ya caída no vuelve
  }
  get trampas() { return this.#trampas; }
  // la habilidad del capitán: pedirla o retirarla para el turno que se planifica (resultado como AR.Capitan.pide), si está lista y su id
  pideHabilidad(si) { return this.#capitan.pide(si); }
  get capitan() { return this.#capitan.estado(); }
  get habilidadLista() { return this.#capitan.lista; }
  // la parte del daño de los proyectiles que esquiva por el capitán (motores a tope) y por sus módulos (propulsores), o 0
  get esquiva() { return 1 - (1 - this.#capitan.esquiva) * (1 - this.#ficha.ritmo.esquiva); }
  // la velocidad máxima de la nave por sí misma (con los motores del capitán si los usa), sin el tope de su formación
  get velocidadPropia() { return this.#ficha.velocidad * this.#capitan.factor('velocidad'); }
  // empieza el turno: los escudos de emergencia rellenan el escudo
  empiezaTurno() {
    if (this.#capitan.llena) this.#defensas.llena();
  }
  // acaba el turno: la habilidad usada empieza su espera
  acabaTurno() { this.#capitan.acaba(); }
  // los índices de las torres que pueden disparar ya a ese punto: libres, a su alcance (ni más lejos ni por debajo de su mínimo) y dentro
  // de su arco
  torresATiro(blanco) {
    const rumbo = AR.geo.rumbo(this, blanco);
    const distancia = AR.geo.dist(this, blanco);
    return this.#torres.map((t, i) => i).filter(i => this.#torres[i].aTiro(this.orientacion, rumbo, distancia));
  }
  // dispara una torre: empieza su recarga (la de un haz o una ráfaga, al acabar) y devuelve el arma.
  // Resultado: el arma, o 'torre-desconocida' / 'torre-recargando'
  dispara(i) {
    const torre = this.#torres[i];
    if (!torre) return AR.error('torre-desconocida', { torre: i });
    const arma = torre.dispara();
    return arma ? AR.ok(arma) : AR.error('torre-recargando', { torre: i });
  }
  // pasan dt segundos de los disparos en curso (haces encendidos y ráfagas): el blanco (o null si no hay) decide si siguen. Devuelve lo que
  // suelta cada torre que algo soltó: [{ torre, arma, haz, pulsos }] (haz: segundos quemados; pulsos: los números de los pulsos que salen)
  sostiene(blanco, dt) {
    const rumbo = blanco ? AR.geo.rumbo(this, blanco) : 0;
    const distancia = blanco ? AR.geo.dist(this, blanco) : Infinity;
    return this.#torres
      .map((t, i) => ({ torre: i, arma: t.arma, ...t.avanza(dt, Boolean(blanco) && t.alcanza(this.orientacion, rumbo, distancia)) }))
      .filter(e => e.haz > 0 || e.pulsos.length > 0);
  }
  // un impacto que llega desde un punto: entra por el sector que mira hacia allí. `atraviesa` (opcional, de 0 a 1) sustituye al del tipo de
  // daño. Si quita casco, una parte cae sobre un módulo (AR.Averias). Resultado: el sector, lo quitado a cada capa y la avería ({ hueco,
  // quitado, roto }, o null)
  recibe(dano, tipo, desde, atraviesa) {
    const sector = AR.geo.sector(this.orientacion, AR.geo.rumbo(this, desde));
    if (this.#trampas.escudo) this.#defensas.llena();
    const r = this.#defensas.recibe(dano, tipo, sector, atraviesa);
    if (!r.ok) return r;
    const averia = r.valor.casco > 0 && this.viva ? this.#averias.golpea(sector, r.valor.casco) : null;
    if (averia && averia.roto) this.#remonta();
    if (this.#trampas.escudo) this.#defensas.llena();
    if (this.#trampas.invencible) this.#defensas.restaura();
    return AR.ok({ sector, quitado: r.valor, averia });
  }
  // rehace las cifras de la nave con los módulos que funcionan ahora: maniobra, velocidad, ritmo, máximos de las defensas y cargas de la
  // defensa puntual. El montaje ya se validó al crear la nave: aquí no puede fallar
  #remonta() {
    const m = this.#montaje;
    if (!m) return;
    const def = AR.modulos.conAverias(m.base, this.#ficha.modulos, this.#averias.rotos, m.catalogo, this.#averias.aturdidos).valor;
    const maniobra = AR.maniobra.de(def, m.mov).valor;
    this.#ficha = Object.freeze({ ...this.#ficha, velocidad: def.velocidad, ...maniobra, ritmo: Object.freeze({ ...SIN_MODULOS, ...def.ritmo }) });
    this.#defensas.ajusta({ escudo: def.escudo, blindaje: def.blindaje, casco: def.casco });
    if (def.antimisiles) this.#antimisiles.ajusta(def.antimisiles.cargas);
  }
  // le reparan el blindaje (una nave taller): hasta `puntos`, sin pasar del máximo. Devuelve lo reparado
  repara(puntos) { return this.#defensas.repara(puntos); }
  // empieza el combate con el daño que trae de antes ({ blindaje, casco }: lo que le falta). Resultado: como Defensas.desgasta
  desgasta(danos) { return this.#defensas.desgasta(danos); }
  // enciende (si = true) o apaga un sector del escudo; la parte `traspaso` de su carga pasa a los demás. Resultado: como Defensas.enciende
  enciende(sector, si, traspaso) { return this.#defensas.enciende(sector, si, traspaso); }
  // deja apagados justo esos sectores. Resultado: como Defensas.apaga
  apaga(lista, traspaso) { return this.#defensas.apaga(lista, traspaso); }
  // los sectores del escudo apagados
  get apagados() { return this.#defensas.apagados; }
  // si el escudo tiene carga en el sector que mira hacia ese punto (para los choques de escudos)
  escudoHacia(punto) { return this.#defensas.carga(AR.geo.sector(this.orientacion, AR.geo.rumbo(this, punto))) > 0; }
  // un EMP le da en un sector: ese sector no recarga en `segundos`, su defensa puntual pierde las cargas listas y el módulo que mira hacia
  // allí deja de funcionar un rato (AR.Averias). Resultado: el hueco aturdido, o -1
  aturde(sector, segundos) {
    this.#defensas.bloquea(sector, segundos);
    const hueco = this.#averias.aturde(sector);
    if (hueco >= 0) this.#remonta();
    this.#antimisiles.vacia();
    return hueco;
  }
  // pasan dt segundos para el escudo (cfg = ARMADA.escudo; con el capitán y el ritmo de sus módulos) y para la defensa puntual
  recarga(dt, cfg) {
    if (this.#averias.pasa(dt)) this.#remonta();   // un módulo aturdido vuelve a funcionar
    const r = this.#ficha.ritmo;
    const k = this.#capitan.factor('escudo') * r.recargaEscudo;
    const propia = k === 1 && r.esperaEscudo === 0 ? cfg
      : { ...cfg, recarga: cfg.recarga * k, espera: cfg.espera + r.esperaEscudo, reinicio: cfg.reinicio + r.esperaEscudo };
    this.#defensas.recarga(dt, propia);
    this.#antimisiles.recarga(dt);
  }
  // le llega un proyectil derribable: la defensa puntual lo derriba si le queda carga. Resultado: true si lo ha derribado
  derriba() { return this.#antimisiles.derriba(); }
};
