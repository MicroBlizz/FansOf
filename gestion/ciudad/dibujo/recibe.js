// El refresco en vivo: los mensajes del panel, lo que se conserva al rehacer la ciudad y la espera mientras hay un tren o un barco en marcha.
'use strict';
(() => {
  /* solo valen los mensajes de la página que nos enseña, y del mismo origen */
  CIUDAD.mensaje = (ev, ventana) => {
    if (ev.origin !== ventana.location.origin || ev.source !== ventana.parent) return null;
    const m = ev.data;
    return m && (m.ciudad === 'datos' || m.ciudad === 'fallo') ? m : null;
  };
  /* lo elegido, la pizarra abierta y la persona se quedan si siguen existiendo en la ciudad nueva */
  CIUDAD.conserva = (vista, ciudad) => {
    const o = ciudad.things.find((q) => q.id === vista.sel),
      cajas = (o && o.graph) || [],
      big = !!vista.big && cajas.length > 0;
    return {
      sel: o ? o.id : '',
      big,
      node: big && cajas.some((n) => n[0] === vista.node) ? vista.node : '',
      who: ciudad.people.length > 1 && ciudad.people.includes(vista.who) ? vista.who : ''
    };
  };
  /* por dónde sigue el paseo con la ruta nueva: en la misma parada o, si ya no está, delante de la siguiente que quede */
  CIUDAD.sigueRuta = (vieja, leg, nueva) => {
    const donde = (q) => nueva.findIndex((z) => z.key === q.key);
    if (leg < 0 || !vieja.length) return -1;
    const aqui = donde(vieja[leg]);
    if (aqui >= 0) return aqui;
    for (let i = 1; i < vieja.length; i++) {
      const luego = donde(vieja[(leg + i) % vieja.length]);
      if (luego >= 0) return luego - 1;
    }
    return Math.min(leg, nueva.length - 1);
  };

  Object.assign(CIUDAD.Pagina.prototype, {
    atiende(m) {
      if (m.ciudad === 'datos') this.recibe(m.datos);
      else this.noPudo(String(m.texto || 'No se han podido leer los datos.'));
    },
    recibe(datos) {
      this.espera = { datos };
      /* han llegado datos: el fallo de antes ya no cuenta */
      this.setState({ fallo: '' });
      this.aplicaEspera();
    },
    noPudo(texto) {
      this.setState({ fallo: texto });
    },
    ocupada() {
      return !!this.trip || this.sail !== null;
    },
    /* de lo que haya llegado durante un viaje, solo se aplica lo último */
    aplicaEspera() {
      if (!this.espera || this.ocupada()) return;
      const { datos } = this.espera;
      this.espera = null;
      const c = this.lee(datos);
      if (c) this.estrena(c);
    },
    lee(datos) {
      try {
        const mal = CIUDAD.fallaFormato(datos);
        if (mal) throw new Error(mal);
        return CIUDAD.construye(datos);
      } catch (e) {
        console.warn('La ciudad no ha podido leer los datos:', e.message);
        this.noPudo('Los datos han llegado mal y no se pueden dibujar.');
        return null;
      }
    },
    estrena(c) {
      const primera = !this.c;
      this.c = c;
      if (primera) return this.setState({ card: this.postcard(c) });
      this.visto(c);
      if (this.state.watch) this.rehacePaseo(c);
      this.setState(CIUDAD.conserva(this.state, c));
    },
    rehacePaseo(c) {
      const nueva = CIUDAD.paseo(c);
      this.leg = CIUDAD.sigueRuta(this.route, this.leg, nueva);
      this.route = nueva;
    }
  });
})();
