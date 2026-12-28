// Fans of Pop · qué clases de estilo lleva la pantalla según lo que hay en ella (tarea 693, ADR 355). Los estilos preguntaban con
// :has() («la ventana que lleva dentro la victoria», «la pantalla con una ventana abierta»), y un navegador anterior a Chrome 105
// tira esas reglas enteras: la victoria salía sin su fondo y Lola tapaba los botones. Ahora la pregunta la contesta el código y el
// estilo solo mira una clase. Aquí van las cuentas, sin DOM; quien mira la pantalla y pone las clases: js/comun/pantallas/clases-pantalla.js.
'use strict';
const PP_CLASES_PANTALLA = {
  // lo que lleva dentro la ventana (#pp-modal) → las clases que se le ponen a ella. pp-m-barra: enseña la barra de monedas de arriba
  DENTRO: {
    'pp-gana': ['pp-m-gana', 'pp-m-barra'],
    'pp-pase-ventana': ['pp-m-barra'],
    'pp-rg-toma': ['pp-m-barra'],
    'pp-tienda': ['pp-m-tienda'],
    'pp-agenda': ['pp-m-agenda'],
    'pp-mem-pantalla': ['pp-m-memoria'],
    'pp-rank-pantalla': ['pp-m-ranking'],
  },
  VENTANA: ['pp-m-gana', 'pp-m-barra', 'pp-m-tienda', 'pp-m-agenda', 'pp-m-memoria', 'pp-m-ranking'],
  // las de la pantalla entera (#pp-ui): hay una ventana abierta, está el cartel de «¡Toques extra!», Lola tapa todo hasta ¡VALE!
  UI: ['pp-con-ventana', 'pp-con-fiesta', 'pp-lola-tapa'],
  BARRA_LLENA: 6,     // botones a la vista con los que la barra de abajo encoge letras y dibujos
  AYUDAS_MUCHAS: 4,   // botones de ayuda con los que la barra de ayudas se aprieta (Pesadilla: hasta 5)
  // marcas: las claves de DENTRO que hay ahora dentro de la ventana
  ventana(marcas) {
    return this.VENTANA.filter(c => marcas.some(m => (this.DENTRO[m] || []).includes(c)));
  },
  // foto: { ventana, fiesta, lolaTapa }, cada uno verdadero o falso
  ui(foto) {
    const si = { 'pp-con-ventana': foto.ventana, 'pp-con-fiesta': foto.fiesta, 'pp-lola-tapa': foto.lolaTapa };
    return this.UI.filter(c => !!si[c]);
  },
  barraLlena(visibles) { return visibles >= this.BARRA_LLENA; },
  ayudasMuchas(botones) { return botones >= this.AYUDAS_MUCHAS; },
  // de las clases `propias`, cuáles hay que poner y cuáles quitar para pasar de `tiene` a `debe` (las demás clases no se tocan)
  cambios(propias, tiene, debe) {
    return {
      pon: propias.filter(c => debe.includes(c) && !tiene.includes(c)),
      quita: propias.filter(c => !debe.includes(c) && tiene.includes(c)),
    };
  },
};
