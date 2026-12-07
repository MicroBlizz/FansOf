// Fans of Armada · dominio · CHATARRA: lo que dejan las naves que caen y lo que se ha recogido (ADR 344). Cada nave que cae,
// de cualquier bando, deja una pieza en su sitio con la chatarra de su casco; se la queda la nave viva del jugador que pase a su alcance
// (el de su casco o el general), la más cercana si hay varias. Sin azar: las piezas se miran por orden de id.
'use strict';
AR.Chatarra = class Chatarra {
  #reglas;
  #piezas = [];   // [{ id, x, y, valor }] en el mapa, sin recoger
  #recogida = 0;
  static #cmp = (a, b) => (a > b) - (a < b);   // para ordenar por id sin depender de AR.turno, que carga después

  constructor(reglas) {
    this.#reglas = reglas;
  }

  // reglas = ARMADA.chatarra ({ valor: { casco: chatarra }, radio, radios: { casco: radio } }), o null para un combate sin chatarra.
  // Resultado: la chatarra, o 'chatarra-invalida' (un valor negativo, o un radio que no sea positivo)
  static nueva(reglas) {
    if (!reglas) return AR.ok(new Chatarra(null));
    const valores = Object.values(reglas.valor || {});
    const radios = [reglas.radio, ...Object.values(reglas.radios || {})];
    if (!valores.every(v => Number.isFinite(v) && v >= 0) || !radios.every(r => Number.isFinite(r) && r > 0)) return AR.error('chatarra-invalida', { ...reglas });
    return AR.ok(new Chatarra(reglas));
  }

  // lo recogido por el jugador en este combate
  get recogida() { return this.#recogida; }
  // las piezas que quedan en el mapa (copias para pintar)
  get piezas() { return this.#piezas.map(p => ({ ...p })); }

  // una nave cae: deja una pieza en su sitio con la chatarra de su casco (ninguna sin reglas o si su casco no deja). Resultado: la pieza o null
  deja(nave) {
    const valor = this.#reglas?.valor?.[nave.casco] ?? 0;
    if (!(valor > 0)) return null;
    const pieza = { id: `chatarra-${nave.id}`, x: nave.x, y: nave.y, valor };
    this.#piezas.push(pieza);
    return { ...pieza };
  }

  // hasta dónde recoge una nave: el radio de su casco o el general
  #radio(nave) { return this.#reglas.radios?.[nave.casco] ?? this.#reglas.radio; }

  // las naves vivas del jugador (no las escoltadas) recogen las piezas a su alcance. Devuelve un suceso por pieza recogida
  // ({ suceso: 'chatarra', t, nave, pieza, valor, punto })
  recoge(naves, t) {
    if (!this.#piezas.length) return [];
    const propias = naves.filter(n => n.viva && n.bando === 'jugador' && !n.escolta);   // el convoy no recoge
    const sucesos = [];
    for (const p of [...this.#piezas].sort((a, b) => Chatarra.#cmp(a.id, b.id))) {
      const cerca = propias.filter(n => AR.geo.dist(n, p) <= this.#radio(n));
      cerca.sort((a, b) => AR.geo.dist(a, p) - AR.geo.dist(b, p) || Chatarra.#cmp(a.id, b.id));
      if (!cerca.length) continue;
      this.#piezas = this.#piezas.filter(x => x !== p);
      this.#recogida += p.valor;
      sucesos.push({ suceso: 'chatarra', t, nave: cerca[0].id, pieza: p.id, valor: p.valor, punto: { x: p.x, y: p.y } });
    }
    return sucesos;
  }
};
