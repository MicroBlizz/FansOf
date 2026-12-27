// Fans Of · ALFA: la puerta y la franja de la copia de pruebas (la carpeta /alfa/ de la web, que pone sola la Action alfa.yml; ver PLAN-REPOS.md).
// En la release no hace nada. En /alfa/: franja «ALFA <hash>» abajo y, sin cuenta con el rol «alfa», se va a la librería de la alfa con el aviso «Solo probadores».
// El rol lo lleva CUENTA.roles (core/js/cuenta/, ADR 097): se recuerda 6 horas por cuenta (así no se pregunta en cada carga) y se vuelve a comprobar de fondo.
'use strict';
(() => {
  if (!NUCLEO.alfa) return;
  const [build, hash] = (String(NUCLEO.version).split('-a')[1] || '').split('.');   // «<versión>-a<build>.<hash>»

  // la franja: siempre visible y no estorba: no recibe toques. FLOTANTES la pone en su sitio de serie, que no pisa el botón DEV, y desde el
  // panel DEV se manda a otro borde (ADR 217)
  const franja = document.createElement('div');
  franja.id = 'alfa-franja';
  franja.textContent = 'ALFA b' + (build || '?') + ' · ' + (hash || '');
  franja.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99980;pointer-events:none;background:#7a2cff;color:#fff;font:800 11px/1 system-ui,sans-serif;padding:4px 7px;border-radius:6px;border:2px solid #20102c;opacity:.9';
  const poner = () => { document.body.append(franja); FLOTANTES.movible(franja, { id: 'alfa', borde: 'arriba', a: 0.5, arrastre: false }); };
  document.body ? poner() : window.addEventListener('DOMContentLoaded', poner);

  // Sin acceso, el juego se va: la página entera se cambia por la librería de la alfa, que pinta el aviso «Solo probadores» (web/biblioteca/puerta-alfa.js)
  // y devuelve aquí a quien entra con el rol. Ir a otra página es lo único que para de verdad el bucle, la música y las promesas de cualquier juego;
  // vaciar la página dejaba el juego vivo pidiendo lo que ya no estaba (tarea 698, ADR 441). No se toca nada antes de irse.
  function puerta(motivo) {
    location.replace(ALFA_PUERTA_REGLAS.destino(location, motivo) || ALFA_PUERTA_REGLAS.publica(location.pathname));
  }

  async function comprobar() {
    if (typeof CUENTA === 'undefined') return;
    const r = await CUENTA.roles.refrescar(['alfa']);
    if (!r.ok) {   // sin cuenta posible (archivo suelto, iframe del comparador…) no se exige nada; sin red, solo se juega con el rol recordado
      if (r.error === 'sin-respuesta' && !CUENTA.roles.tiene('alfa')) puerta('sin-red');
    } else if (!r.valor.roles.tiene('alfa')) puerta(CUENTA.invitadoDeVerdad ? 'invitado' : 'sin-rol');
  }

  if (typeof CUENTA !== 'undefined' && CUENTA.roles.tiene('alfa')) setTimeout(comprobar, 5000);   // recordado: juega ya y se vuelve a mirar de fondo
  else NUCLEO.alCargar(comprobar);   // al acabar de cargar la página y su código (ADR 093)
})();
