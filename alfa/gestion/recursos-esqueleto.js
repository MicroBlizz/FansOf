// Fans Of · /gestion, pestaña RECURSOS: el HTML de la pestaña (la ayuda, el aviso de token, el selector de rama, los juegos, los filtros, la cuenta, los abiertos y la
// lista). Solo texto, sin página ni red: lo pone recursos.js en su panel. Guía: docs/guia/herramientas/galeria.md
'use strict';
const RECURSOS_ESQUELETO = (() => {
  /** El HTML del panel. esc: el escape de la página; repo: el repo de GitHub que se lee */
  const html = (esc, repo) => `<details class="caja ayuda rec-ayuda"><summary>Cómo funciona</summary> Lo que genera Yoshi, una rama por tarea (carpeta salida/), para revisarlo por etapas: propuestas, modelo 3D y lonchas. Elige una rama (solo se baja la que elijas; <b>Actualizar</b> vuelve a pedir la lista) y pulsa un encargo para abrir todas sus salidas; marca cada una con <b>Sirve</b>, <b>En el aire</b>, <b>No sirve</b> o <b>Relanzar</b> y una nota. Las marcas se guardan en el servidor; lo que ya está en main lleva <b>En main</b>. Lee GitHub con el token de la pestaña Cola, que para esto necesita <b>Contents</b> en solo lectura. La fecha de cada cosa es la de cuando Yoshi la subió.</details>
      <div class="caja vacio" id="rec-sin-token" hidden><b>Falta el token de GitHub.</b> Pégalo en Tablero › Cola. Para esta pestaña necesita además el permiso Contents (solo lectura) del repo ${esc(repo)}.</div>
<label class="rec-rama">Rama<select id="rec-rama"></select></label>
      <div class="rec-juegos" id="rec-juegos" role="group" aria-label="Juego"></div>
      <div class="rec-filtros">
        <label>Orden<select id="rec-orden"><option value="nuevas">Más nuevas primero</option><option value="viejas">Más antiguas primero</option><option value="nombre">Por nombre (A-Z)</option></select></label>
        <label>Marca<select id="rec-estado"><option value="">Todo menos lo que no sirve</option><option value="sin-mirar">Sin mirar</option><option value="pendiente">En el aire</option><option value="valido">Sirve</option><option value="relanzar">Relanzar</option><option value="invalido">No sirven</option><option value="en-main">En main</option></select></label>
        <label>Qué<select id="rec-tipo"><option value="">Todo</option><option value="encargo">Encargos</option><option value="propuestas">Propuestas</option><option value="lonchas">Lonchas</option><option value="3d">3D</option><option value="imagen">Imágenes</option></select></label>
        <label>Tarea<select id="rec-tarea"></select></label></div>
      <div class="rec-cuenta"><span id="rec-cuenta"></span><button type="button" id="rec-actualizar">Actualizar</button></div>
      <div class="filtros rec-pendientes" id="rec-pendientes" hidden><span id="rec-pendientes-n"></span><button type="button" id="rec-reintentar">Reintentar</button></div>
      <div class="aviso" id="rec-aviso" role="alert"></div>
      <section class="caja rec-comparar" id="rec-comparar" hidden aria-label="Abiertos"><div class="rec-cab"><b id="rec-cuantos"></b><span class="meta" id="rec-encargo" hidden></span><button type="button" id="rec-cerrar-todo">Cerrar todo</button></div>
        <div class="rec-mandos" id="rec-mandos" hidden aria-label="Mandos comunes"></div><div class="rec-paneles" id="rec-paneles"></div></section>
      <div class="rec-lista" id="rec-lista"></div><button type="button" id="rec-mas" hidden>Ver más</button>`;
  return Object.freeze({ html });
})();
if (typeof module !== 'undefined') module.exports = RECURSOS_ESQUELETO;   // en node solo se carga
