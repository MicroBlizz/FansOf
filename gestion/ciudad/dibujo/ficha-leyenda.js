// La leyenda de abajo: cuántas hay de cada color, el barco y de quién es cada una.
'use strict';
(() => {
  const { estilo } = CIUDAD;
  const { tecla, punto } = estilo;
  const ORDEN = ['fail', 'block', 'work', 'sleep', 'rest', 'wait', 'done'];
  /* una y varias, de cada estado */
  const NOMBRES = {
    fail: ['con fallos', 'con fallos'],
    block: ['te espera', 'te esperan'],
    work: ['en marcha', 'en marcha'],
    sleep: ['dormida', 'dormidas'],
    rest: ['espera a otros', 'esperan a otros'],
    wait: ['para revisar', 'para revisar'],
    done: ['terminada', 'terminadas']
  };
  const nombre = (s, n, c) => {
    if (s === 'done' && c.sea) return n + ' en el puerto';
    return n + ' ' + NOMBRES[s][n === 1 ? 0 : 1];
  };
  const cara = (p, c, who) => {
    const [fondo, letra] = CIUDAD.ficha(c.people, p);
    return `flex: none; width: 22px; height: 22px; border-radius: 50%; box-sizing: border-box; border: 2px solid ${who === p ? '#fffdfb' : '#47292a'}; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; line-height: 1; background: ${fondo}; color: ${letra}`;
  };
  const CON_PUNTO = '; display: inline-flex; align-items: center; gap: 9px';

  Object.assign(CIUDAD.Pagina.prototype, {
    valsLeyenda(c, o, full) {
      const casas = c.things.filter((q) => q.kind === 'train'),
        bordo = c.load.length;
      return {
        keyBox: `display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: ${full ? '8px 12px' : '0 14px'}`,
        postalLook: tecla(!!this.state.card, full),
        keys: this.porEstado(c, casas, o, full),
        hasShip: !!c.sea && bordo > 0,
        shipKey: bordo + ' en el barco',
        shipLook: tecla(this.state.sel === 'ship', full) + CON_PUNTO,
        shipDot: punto('done'),
        goShip: () => this.elige(c.things.find((q) => q.id === 'ship')),
        people: this.porPersona(c, casas, full)
      };
    },
    elige(o) {
      this.setState({ sel: o.id, card: false });
      this.fly(o);
    },
    porEstado(c, casas, o, full) {
      return ORDEN.map((s) => [s, casas.filter((q) => q.state === s)])
        .filter(([, l]) => l.length)
        .map(([s, l]) => ({
          name: nombre(s, l.length, c),
          dot: punto(s),
          look: tecla(!!o && o.state === s, full) + CON_PUNTO,
          /* cada toque salta a la siguiente de ese color */
          pick: () => this.elige(l[(l.findIndex((q) => q.id === this.state.sel) + 1) % l.length])
        }));
    },
    porPersona(c, casas, full) {
      const { who } = this.state;
      if (c.people.length < 2) return [];
      return c.people.map((p) => ({
        name: `${casas.filter((q) => q.who === p && !q.port).length} de ${p}`,
        mark: p[0],
        face: cara(p, c, who),
        look: tecla(who === p, full) + '; display: inline-flex; align-items: center; gap: 8px',
        pick: () => this.setState({ who: who === p ? '' : p })
      }));
    }
  });
})();
