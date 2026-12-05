// Fans Of · /gestion, pestaña COLA, vista «Configuración»: la lógica de los botones de las variables de runner. Cambiar una deja rastro (cola-registro.js); pasar una a GitHub abre antes
// un formulario con el motivo y mira si Yoshi está en línea. Guarda el estado del formulario (`pide`) y lo pasa a cola-variables.js para pintarlo; el `ctx` lo da cola.js
// con lo suyo: { token(), conMandos(accion, texto), pinta(), variables() (las leídas o null), fijaVariables(v) }. Guía: docs/guia/herramientas/runner.md.
'use strict';
const COLA_VARIABLES_MANDOS = (() => {
  const GITHUB = 'ubuntu-latest', TEXTO_FALLO = 'No pude cambiar la variable';
  /** Crea los mandos. Devuelve { pide() (el formulario abierto o null), cambia(nombre, valor), pasa(), cancela(), escribe(evento) }. */
  function crear(ctx) {
    let pide = null;   // { nombre, motivo, yoshi (true|false|null, undefined mientras se mira) }
    async function aplica(nombre, valor, motivo) {
      const v = COLA_VARIABLES.VARIABLES.find(x => x.nombre === nombre);
      const r = await COLA_REGISTRO.cambiar(fetch, ctx.token(), { nombre, valor, motivo, de: COLA_VARIABLES.valorDe(v, ctx.variables() || {}) });
      ctx.fijaVariables(await COLA_CONTROL.leerVariables(fetch, ctx.token()));
      return r.anotada ? '' : `${nombre} cambiada, pero sin rastro: el registro ${COLA_REGISTRO.VARIABLE} está roto y no lo piso. Arréglalo en GitHub › Settings › Variables.`;
    }
    /** Un botón de valor: al momento, salvo GitHub en una variable de runner, que abre el formulario. */
    function cambia(nombre, valor) {
      if (!COLA_VARIABLES.pideMotivo(nombre, valor)) { pide = null; ctx.conMandos(() => aplica(nombre, valor, ''), TEXTO_FALLO); return; }
      const mio = pide = { nombre, motivo: '', yoshi: undefined };
      ctx.pinta();
      COLA_REGISTRO.yoshiEnLinea(fetch, ctx.token(), COLA_VARIABLES.yoshiDe(nombre)).then(r => { mio.yoshi = r; if (pide === mio) ctx.pinta(); });
    }
    /** «Pasar a GitHub»: solo con motivo válido. */
    function pasa() {
      const p = pide;
      if (!p || !COLA_REGISTRO.motivoValido(p.motivo)) return;
      pide = null;
      ctx.conMandos(() => aplica(p.nombre, GITHUB, p.motivo), TEXTO_FALLO);
    }
    function cancela() { pide = null; ctx.pinta(); }
    /** Escribir en el motivo: no repinta (se perdería el foco), solo habilita el botón. */
    function escribe(ev) {
      if (!pide || ev.target.id !== 'cl-motivo') return;
      pide.motivo = ev.target.value;
      const b = document.getElementById('cl-pasa');
      if (b) b.disabled = !COLA_REGISTRO.motivoValido(pide.motivo);
    }
    return { pide: () => pide, cambia, pasa, cancela, escribe };
  }
  return { crear };
})();
