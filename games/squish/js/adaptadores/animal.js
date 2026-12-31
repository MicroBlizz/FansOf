// Fans of Squish · adaptador · ANIMAL: un animal con su cuerpo 3D, su cara pintada y todo lo que siente. La partida solo le cambia los datos;
// aquí está cómo se ven. `cosas`: { escena, caras (img/caras.webp) }.
'use strict';
SQ.Animal = class {
  static CAPAS = ['base', 'pest', 'i0', 'i1', 'mimo', 'cerr', 'susto', 'enfado', 'apre', 'guino', 'lloro', 'mareo'];   // las columnas de img/caras.webp
  constructor(k, cosas) {
    const ficha = SQ.ANIMALES[k];
    Object.assign(this, { k, w: ficha.w, h: ficha.h, c: ficha.casillas, d: ficha.cara || k, deSiempre: ficha.modelo || k, cosas, cuerpos: {} });
    this.viste(this.deSiempre);
    this.fila = SQ.CARAS.indexOf(this.d);
    this.o = SQ.OJOS[this.d].map(q => ({ ...q, p: new Path2D(q.d) }));
    this.mira = [0, 0]; this.esp = 0; this.giro = 0; this.en = [3, 9];   // a dónde mira, cuánto ha girado el ojo en espiral y dónde espera en el suelo
    this.reset();
  }
  reset() {
    [this.x, this.y] = this.en;
    this.talla = 1;
    this.puesto = null; this.liado = this.mal = this.bien = this.nocabe = false;
    this.mimo = this.susto = this.cierra = this.alza = this.lado = this.vx = this.vy = this.nube = this.boca = this.contento = this.sueno = this.quieto = 0;
    this.ox = null; this.parp = 1 + Math.random() * 4; this.brinco = 0; this.sello = '';
    this.ang = this.quiereAng = this.mareado = 0;   // lo que lleva girado y hasta dónde va
    this.dice = '';   // el dibujo de su bocadillo
    this.limpio();
    this.b.pon(this.x, this.y, 0); this.b.ve(true);
  }
  // deja de estar en medio de un lío
  limpio() {
    Object.assign(this, { cara: '', salto: 0, gy: 0, s: 1, sy: 1, rojo: 0, hollin: 0, sucio: 0, nitidez: 1, chorros: false, estrellas: false, tiembla: false });
  }
  prepara(modelo) { return this.cuerpos[modelo] || (this.cuerpos[modelo] = this.cosas.escena.cuerpo(modelo, SQ.ANIMALES[this.k].w, SQ.ANIMALES[this.k].h)); }
  viste(modelo) { this.mod = modelo; this.b = this.prepara(modelo); this.g = this.b.cv.getContext('2d'); this.ponTraje(); }
  ponTraje() { this.b.prenda(SQ.trajeDe(this.d)); }   // el que lleve puesto (tienda)
  // la mitad de las veces, el de siempre; la otra mitad, otra postura de las que ya han cargado
  gesto() {
    const otras = (SQ.ANIMALES[this.k].gestos || []).filter(m => this.cosas.escena.modelos.de(m));
    this.viste(otras.length && Math.random() < 0.5 ? otras[Math.floor(Math.random() * otras.length)] : this.deSiempre);
  }
  toca(x, y, m = 0.10) {
    const t = this.talla;
    return this.c.some(([r, c]) => { const cx = this.x + (c - this.w / 2) * t, cy = this.y + (r - this.h / 2) * t; return x > cx - m && x < cx + t + m && y > cy - m && y < cy + t + m; });
  }
  // qué cara pone: la que mande el lío y, si no, la primera que toque
  modo() {
    if (this.cara) return this.cara === 'fantasma' ? 'base' : this.cara;
    const toca = [[this.nocabe, 'apre'], [this.susto > 0, 'susto'], [this.mareado > 0, 'mareo'], [this.mimo > 0.25 || this.contento > 0, 'mimo'], [this.mal, 'enfado'], [this.sueno > 0, 'cerr'], [this.cierra > 0, this.guina ? 'guino' : 'cerr']];
    return (toca.find(q => q[0]) || [true, 'base'])[1];
  }
  pintaCara() {
    const modo = this.modo(), mx = Math.round(this.mira[0] * 12) / 12, my = Math.round(this.mira[1] * 12) / 12;
    const sello = modo + (modo === 'base' ? mx + ',' + my + (this.d === 'bunny' ? ',' + Math.round(this.esp * 9) : '') : '');
    if (sello === this.sello) return;   // solo se repinta si cambia
    this.sello = sello;
    this.g.clearRect(0, 0, 384, 384);
    this.capa(modo, 0, 0, 384);
    if (modo === 'base') { this.o.forEach((o, i) => this.ojo(o, i, mx, my)); this.capa('pest', 0, 0, 384); }
    this.b.tx.needsUpdate = true;
  }
  capa(nombre, x, y, lado) { this.g.drawImage(this.cosas.caras, SQ.Animal.CAPAS.indexOf(nombre) * 320, this.fila * 320, 320, 320, x, y, lado, lado); }
  // la pupila se mueve dentro del ojo; la de CrazyBunny, además, gira
  ojo(o, i, mx, my) {
    const { g } = this, giro = o.ang * Math.PI / 180;
    g.save(); g.scale(0.384, 0.384); g.translate(o.cx, o.cy);
    g.rotate(giro); g.clip(o.p); g.rotate(-giro);
    if (o.t === 'espiral') g.rotate(this.esp);
    g.translate(mx * o.mx, my * o.my);
    this.capa('i' + i, -500, -500, 1000);
    g.restore();
  }
};
