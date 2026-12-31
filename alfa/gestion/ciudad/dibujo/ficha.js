// Junta los valores que rellenan la plantilla de index.html y los estilos que comparten sus partes.
'use strict';
(() => {
  const { TONE } = CIUDAD;
  /* mientras no llegan los primeros datos */
  const VACIA = { name: '', read: '', things: [], stops: [], yards: [], news: [], load: [], people: [], notes: [] };

  const chip = (on) =>
    `min-height: 44px; padding: 0 14px; border: 2px solid ${on ? '#47292a' : '#dccbc0'}; border-radius: 22px; font: inherit; font-weight: 800; cursor: pointer; background: ${on ? '#47292a' : '#fffdfb'}; color: ${on ? '#fffdfb' : '#47292a'}`;
  CIUDAD.estilo = {
    chip,
    /* un botón de la leyenda: más menudo en pantalla ancha */
    tecla: (on, full) => chip(on) + (full ? '; min-height: 38px; padding: 0 10px; font-size: 15px' : ''),
    punto: (s) => `flex: none; width: 16px; height: 16px; border-radius: 50%; background: ${TONE[s] || '#c9a27c'}`,
    cuantos: (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios)
  };

  Object.assign(CIUDAD.Pagina.prototype, {
    renderVals() {
      const c = this.c || VACIA,
        o = this.pick(),
        watch = this.state.watch,
        full = this.state.page >= 700 || watch;
      return {
        ...this.valsCabecera(c, full),
        ...this.valsMandos(full),
        ...this.valsCamara(c, full),
        ...this.valsElegido(c, o, full),
        ...this.valsPuerto(c, o),
        ...this.valsLeyenda(c, o, full),
        ...this.cardVals(c),
        ...this.pending(o),
        ...this.wall(c, o)
      };
    }
  });
})();
