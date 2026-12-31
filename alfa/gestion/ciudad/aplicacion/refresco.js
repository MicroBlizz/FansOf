// Fans Of · /gestion, CIUDAD (aplicación): cuándo se pregunta al servidor. Cada minuto y solo con la ciudad a la vista, sin dos peticiones a la vez;
// si falla, espera cada vez más; sin sesión, no insiste. El servidor, el reloj y la pantalla llegan como puertos.
// CIUDAD.refresco({ pide(huella), reloj: { ahora() en ms, espera(ms, fn) → id, cancela(id) }, aLaVista(), muestra(respuesta, ahoraISO), falla(error), cadaMs })
'use strict';
(() => {
  const TOPE_MS = 5 * 60000;

  CIUDAD.refresco = ({ pide, reloj, aLaVista, muestra, falla, cadaMs = 60000 }) => {
    let activo = false, sinSesion = false, enVuelo = false, tanda = 0, temporizador = null;
    let huella = null, ultima = null, leida = null, fallos = 0;

    const cancela = () => {
      if (temporizador !== null) reloj.cancela(temporizador);
      temporizador = null;
    };
    const programa = ms => {
      cancela();
      temporizador = reloj.espera(ms, toca);
    };

    function toca() {
      cancela();
      if (activo && !sinSesion && aLaVista()) pregunta();
    }

    // la huella y la respuesta se guardan solo si se ha podido pintar
    function recibe(r) {
      const respuesta = r.igual ? ultima : r;
      if (!respuesta) throw new Error('el servidor dice que nada ha cambiado y no hay ninguna lectura anterior');
      const ahora = reloj.ahora();
      muestra(respuesta, new Date(ahora).toISOString());
      ultima = respuesta;
      huella = r.huella;
      leida = ahora;
      fallos = 0;
      programa(cadaMs);
    }

    function falta(error) {
      falla(error);
      if (String(error && error.message).includes('sin_acceso')) {
        sinSesion = true;
        huella = ultima = leida = null;
        return;
      }
      fallos += 1;
      programa(Math.min(cadaMs * 2 ** (fallos - 1), TOPE_MS));
    }

    // una respuesta de antes de para() (o de un empieza() anterior) no se pinta
    async function pregunta() {
      if (enVuelo) return;
      enVuelo = true;
      const mia = tanda;
      const vale = () => mia === tanda;
      try {
        const r = await pide(huella);
        if (vale()) recibe(r);
      } catch (error) {
        if (vale()) falta(error);
      } finally {
        enVuelo = false;
        if (!vale()) toca();
      }
    }

    function empieza() {
      if (activo && !sinSesion) return;
      activo = true;
      sinSesion = false;
      fallos = 0;
      tanda += 1;
      toca();
    }

    function cambiaVista() {
      if (!activo || sinSesion) return;
      if (!aLaVista()) return cancela();
      if (enVuelo) return;
      const resta = leida === null ? 0 : leida + cadaMs - reloj.ahora();
      if (resta > 0) programa(resta);
      else toca();
    }

    function para() {
      activo = false;
      tanda += 1;
      huella = ultima = leida = null;   // quien entre después no ve lo que leyó otra persona
      cancela();
    }

    return { empieza, cambiaVista, para };
  };
})();
