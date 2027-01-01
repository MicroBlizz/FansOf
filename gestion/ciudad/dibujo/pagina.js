// La página de la ciudad: su estado, el bucle que la mueve y la dibuja, el teclado y el tamaño.
'use strict';
CIUDAD.Pagina = class {
  constructor() {
    this.state = { sky: 'ahora', watch: false, say: null, card: false, sel: '', who: '', big: false, node: '', fallo: '', w: 1300, page: 1360, tall: 860 };
    this.canvas = (el) => {
      if (el && el !== this.el) this.bind(el);
      this.el = el;
    };
    this.page = (el) => {
      this.root = el;
    };
    /* la ciudad pintada; null hasta que llegan los primeros datos */
    this.c = null;
    this.went = 0;
    this.cam = {};
    /* el viaje en curso (un tren o un barco) y los datos que esperan a que acabe */
    this.trip = null;
    this.sail = null;
    this.espera = null;
  }
  setState(s) {
    Object.assign(this.state, s);
    if (this.repinta) this.repinta();
  }
  monta() {
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    addEventListener('keydown', (e) => this.tecla(e));
    new ResizeObserver(() => this.mide()).observe(this.el);
    const tick = (now) => {
      requestAnimationFrame(tick);
      this.draw(now / 1000);
      this.aplicaEspera();
    };
    requestAnimationFrame(tick);
  }
  tecla(e) {
    if (e.key !== 'Escape') return;
    if (this.state.big) this.setState({ big: false });
    else if (this.state.watch) this.watch(false);
    else if (this.state.card) this.setState({ card: false });
  }
  mide() {
    const w = this.el.clientWidth,
      page = this.root ? this.root.clientWidth : w,
      tall = window.innerHeight,
      cambia = (a, b) => Math.abs(a - b) > 1;
    if (cambia(w, this.state.w) || cambia(page, this.state.page) || cambia(tall, this.state.tall)) this.setState({ w, page, tall });
  }
  draw(t) {
    this.t = t;
    if (!this.el || !this.el.clientWidth || !this.c) return;
    this.stroll(t);
    this.city(t);
  }
};
