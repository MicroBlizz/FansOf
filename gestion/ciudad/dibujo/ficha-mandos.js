// La cabecera y los mandos: título, de cuándo son los datos, mirar en calma, los botones de la cámara, lo que se dice al pasear y las cajas de la página.
'use strict';
(() => {
  const { SAY, subtitulo, estilo } = CIUDAD;
  const tab = (full) =>
    `min-height: ${full ? 40 : 46}px; padding: 0 ${full ? 14 : 18}px; border: 2px solid #47292a; border-radius: 23px; font: inherit; font-weight: 900; cursor: pointer; background: #47292a; color: #fffdfb`;
  const etiqueta = (c) => {
    if (!c.read) return 'La ciudad';
    const casas = c.things.filter((q) => q.kind === 'train');
    return `Ciudad de ${c.name} con ${casas.length} tareas: ` + casas.map((q) => q.name + ', ' + SAY[q.state].toLowerCase()).join('; ');
  };
  const cabecera = (full) => ({
    headBox: `display: flex; flex-wrap: wrap; align-items: ${full ? 'flex-start' : 'center'}; justify-content: space-between; gap: 12px 24px; ${full ? 'position: absolute; z-index: 1; top: 12px; left: 14px; right: 14px; pointer-events: none' : 'padding: 0 14px'}`,
    titleBox: full
      ? 'box-sizing: border-box; max-width: 440px; display: flex; flex-direction: column; gap: 10px; background: rgba(255,253,251,.93); border-radius: 18px; padding: 10px 16px 12px; pointer-events: auto; font-size: 15px'
      : 'flex: 1 1 100%; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px',
    titleInner: full ? '' : 'flex: 1 1 260px; min-width: 0',
    titleLook: `margin: 0; font-size: ${full ? 24 : 32}px; line-height: 1.1; font-weight: 900`
  });
  const cajas = (full, tall) => ({
    rootBox: `${full ? 'height: 100vh; overflow: hidden; gap: 0' : 'min-height: 100vh; gap: 10px'}; box-sizing: border-box; padding: ${full ? '0' : '14px 0 18px'}; background: #fffaf3; color: #47292a; font-family: Nunito, 'Trebuchet MS', sans-serif; font-size: 16px; line-height: 1.4; display: flex; flex-direction: column`,
    shell: full ? 'position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden' : 'position: relative; display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start',
    sceneBox: full ? 'position: absolute; inset: 0' : 'position: relative; flex: 1 1 100%; min-width: 0',
    canvasLook: `display: block; width: 100%; height: ${full ? '100%' : Math.round(Math.max(340, tall * 0.62)) + 'px'}`
  });

  Object.assign(CIUDAD.Pagina.prototype, {
    valsCabecera(c, full) {
      return {
        ...cabecera(full),
        title: c.name ? 'La ciudad de ' + c.name : 'La ciudad',
        subtitle: subtitulo(c.read, this.state.fallo),
        startWatch: () => this.watch(true),
        watchLook: tab(full) + '; background: #3f7040; border-color: #3f7040'
      };
    },
    valsMandos(full) {
      const { watch, say, tall, sky } = this.state;
      return {
        ...cajas(full, tall),
        canvas: this.canvas,
        page: this.page,
        hit: (e) => this.hit(e),
        sceneLabel: etiqueta(this.c || { read: '' }),
        notWatch: !watch,
        isWatch: watch,
        isKeys: !watch,
        stopWatch: () => this.watch(false),
        hasSay: watch && !!say,
        sayTitle: (say || {}).title || '',
        sayText: (say || {}).text || '',
        skyName: { ahora: 'Luz: la de ahora', dia: 'Luz: de día', tarde: 'Luz: al atardecer', noche: 'Luz: de noche' }[sky],
        skyLook: estilo.tecla(sky !== 'ahora', full),
        nextSky: () => {
          const l = Object.keys(CIUDAD.HORAS);
          this.setState({ sky: l[(l.indexOf(this.state.sky) + 1) % l.length] });
        }
      };
    }
  });
  Object.assign(CIUDAD.Pagina.prototype, {
    valsCamara(c, full) {
      const ancho = this.state.page > 700;
      return {
        toPort: 'Puerto',
        toWorks: 'Fábrica',
        toAll: ancho ? 'Toda la ciudad' : 'Todo',
        zoomBox: `position: absolute; right: ${ancho ? 14 : 8}px; left: 8px; pointer-events: none; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: ${ancho ? 8 : 6}px; bottom: ${full ? 12 : 8}px`,
        zoomLook: estilo.tecla(false, full) + '; pointer-events: auto; box-shadow: 0 2px 8px rgba(71,41,42,.18)',
        hasPark: !!c.park,
        hasPort: !!c.sea,
        hasWorks: !!c.works,
        goPark: () => this.alParque(),
        port: () => this.alPuerto(),
        works: () => this.aLaFabrica(),
        closer: () => this.scale(1.45),
        further: () => this.scale(1 / 1.45),
        whole: () => this.todo()
      };
    },
    alParque() {
      const q = this.c.things.find((z) => z.kind === 'pond');
      this.setState({ sel: q.id, card: false });
      this.fly({ ...q, d: 8 });
    },
    alPuerto() {
      const { port, shore } = this.c;
      this.setState({ sel: 'ship', card: false });
      this.frame([port[0], shore - 9, port[2], shore + 3]);
    },
    aLaFabrica() {
      this.setState({ sel: 'factory', card: false });
      this.fly({ x: this.c.works[0], y: this.c.works[1], w: 12, d: 9 });
    },
    todo() {
      if (!this.goal) return;
      if (this.trip) this.trip.follow = false;
      this.goal = { ...this.goal, all: true };
    }
  });
})();
