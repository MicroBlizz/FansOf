// El modo «mirar»: sin botones, la vista pasea despacio por la ciudad y cuenta en voz baja lo último que ha pasado.
'use strict';
(() => {
  const { LAND, PAINT, hace } = CIUDAD;
  const PARADA_S = 15;

  const loQueDice = (o) => {
    const pend = o.pend ? o.pend.texto : '';
    const DICE = {
      work: () => (o.pend ? 'Ahora: ' + pend : `Se movió hace ${hace(o.since)}.`),
      block: () => 'Te espera. ' + pend,
      fail: () => 'Algo ha fallado. ' + pend,
      sleep: () => `Duerme desde hace ${hace(o.since)}.`,
      wait: () => `Lista para revisar desde hace ${hace(o.since)}.`,
      rest: () => 'Espera a otros. ' + pend
    };
    return DICE[o.state]();
  };
  const visita = (o) => ({ key: o.id, at: o, title: o.name, text: LAND[o.land][0] + '. ' + loQueDice(o) });
  const casetas = (c) => {
    const casas = c.things.filter((q) => q.kind === 'train' && !q.port).sort((a, b) => a.since - b.since),
      despiertas = casas.filter((o) => !['sleep', 'wait'].includes(o.state));
    return [...despiertas, ...casas.filter((o) => o.state === 'sleep').slice(0, 5)].map(visita);
  };
  const cuenta = (c, l) => {
    const barrio = () => LAND[c.land(l.barrio)][0];
    if (c.sea && l.parada === c.sea.id) return 'Zarpó';
    if (l.parada === 'hecha') return `${barrio()}. Terminada`;
    if (!c.yards.some((q) => q.id === l.parada)) return `${barrio()}. Lista para revisar`;
    const parada = c.stops.find((q) => q.id === l.parada);
    return `${barrio()}. Llegó a «${parada.nombre}»`;
  };
  /* las noticias: lo que ha llegado a un andén, está para revisar o se ha terminado, y el último barco */
  const noticias = (c) => {
    const ya = Date.parse(c.read),
      vistas = new Set(),
      paradas = c.stops.filter((q) => ['anden', 'caseta'].includes(q.dibujo)).map((q) => q.id).concat('hecha'),
      llegan = c.news
        .filter((l) => paradas.includes(l.parada))
        .reverse()
        .filter((l) => !vistas.has(l.tarea) && vistas.add(l.tarea)),
      zarpa = c.sea ? c.news.filter((l) => l.parada === c.sea.id).slice(-1) : [];
    return [...llegan.slice(0, 2), ...zarpa, ...llegan.slice(2, 7)].map((l) => ({
      key: `n:${l.tarea}:${l.cuando}`,
      news: l,
      title: l.nombre,
      text: cuenta(c, l) + ` hace ${hace(ya - Date.parse(l.cuando))}.`
    }));
  };
  const rincones = (c) => {
    const de = (kind) => c.things.find((q) => q.kind === kind),
      parque = c.park && { key: 'parque', at: { ...de('pond'), d: 7 }, title: 'El parque', text: `${c.park.trees.length} árboles, uno por tarea terminada.` },
      mar = c.sea && { key: 'puerto', at: de('light'), title: 'El puerto', text: '' },
      plaza = { key: 'plaza', at: de('hall') || c.things[0], title: 'El ayuntamiento', text: '' };
    return [parque, mar, plaza].filter((q) => q && q.at);
  };
  /* lo que se visita: noticias de verdad, casetas y rincones, mezclados */
  CIUDAD.paseo = (c) => {
    const rato = noticias(c),
      sitios = casetas(c),
      calle = rincones(c),
      out = [];
    while (rato.length || sitios.length || calle.length) for (const l of [rato, sitios, calle, sitios]) if (l.length) out.push(l.shift());
    return out;
  };

  Object.assign(CIUDAD.Pagina.prototype, {
    watch(on) {
      this.trip = null;
      this.sail = null;
      if (!on) {
        if (this.goal) this.goal = { s: this.goal.s, u: this.cam.u, v: this.cam.v };
        return this.setState({ watch: false, say: null });
      }
      if (!this.c) return;
      this.went = 0;   // un arrastre de antes no cuenta: tocar el dibujo sale del paseo
      this.route = CIUDAD.paseo(this.c);
      this.leg = -1;
      this.until = 0;
      this.setState({ watch: true, sel: '', card: false });
    },
    stroll(t) {
      if (!this.state.watch || t < this.until || this.trip || !this.route.length) return;
      const s = this.el.clientWidth < 700 ? 0.8 : 1.05;
      this.leg = (this.leg + 1) % this.route.length;
      const q = this.route[this.leg];
      this.until = t + PARADA_S;
      if (q.news) this.visitaNoticia(q.news, t, s);
      else this.glide(q.at, s);
      this.setState({ say: { title: q.title, text: q.text } });
    },
    /* la noticia se ve: un tren que llega, un barco que zarpa o, si no, se va a donde pasó */
    visitaNoticia(l, t, s) {
      const c = this.c,
        yard = c.yards.findIndex((z) => z.id === l.parada),
        land = c.land(l.barrio),
        o = c.things.find((z) => z.id === l.tarea) || { id: '', land, cars: ['d'] };
      if (yard >= 0 && !this.calm.matches) {
        const home = c.things.find((z) => z.kind === 'train' && !z.port && z.land === land);
        return this.depart({ ...o, land }, home, yard);
      }
      const mar = c.sea && l.parada === c.sea.id;
      if (mar && !this.calm.matches) this.zarpa(l, land, t);
      const donde = mar ? c.things.find((z) => z.kind === 'ship') : o.x !== undefined && o;
      const sitio = donde || c.things[0];
      if (sitio) this.glide(sitio, s);
    },
    zarpa(l, land, t) {
      const n = Math.min(8, parseInt(l.nombre, 10) || 1);
      this.cargo = Array.from({ length: n }, (_, i) => (n === 1 ? LAND[land][2] : PAINT[i % PAINT.length][1]));
      this.sail = t + 1;
    },
    glide(o, s) {
      const a = o.x + (o.kind === 'train' ? 3 : o.w / 2),
        b = o.y + o.d / 2;
      this.goal = { s, u: a - b, v: a + b, slow: 0.012 };
    }
  });
})();
