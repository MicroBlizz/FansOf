// Fans of Pop · INFINITOS DE PROBADOR en la partida (aplicación; tarea 118, ADR 380): las reglas, en js/comun/tienda/probador-reglas.js (PP_PROBADOR); la lista de
// códigos que la cuenta canjeó y siguen encendidos, de core (CODIGOS.consulta, core/js/sistema/codigos.js).
// · ppProbadorRevisa(): pregunta al servidor y guarda SAVE.infinitasProbador (hasta cuándo valen). SOLO si el servidor contestó: sin cuenta, de invitado o sin red
//   no se toca la marca, y así los infinitos siguen valiendo sin conexión hasta que se acaban sus 48 horas. Devuelve una promesa de true si se guardó.
//   Se llama al arrancar el juego (js/principal.js) y tras canjear un código (js/comun/tienda/codigos-pantalla.js); una llamada mientras otra está en marcha la espera y pregunta otra vez.
// · Si la marca cambia, se concilia lo comprado (monedero.js, ppInfinitasConcilia) y se repinta lo que muestre los corazones.
'use strict';
let ppProbadorEnMarcha = null, ppProbadorOtra = null;
function ppProbadorRevisa() {
  // con una pregunta en marcha, se espera y se pregunta otra vez: su respuesta puede ser de antes de canjear el código
  if (ppProbadorEnMarcha) return ppProbadorOtra || (ppProbadorOtra = ppProbadorEnMarcha.then(() => { ppProbadorOtra = null; return ppProbadorRevisa(); }));
  ppProbadorEnMarcha = CODIGOS.consulta('pop')
    .then(r => {
      if (!r.ok) return false;
      SAVE.infinitasProbador = PP_PROBADOR.hasta(r.lista, Date.now());
      ppInfinitasConcilia(); ppGuarda();
      if (typeof ppRefrescaTodo === 'function') ppRefrescaTodo();
      return true;
    })
    .catch(e => { console.warn('Pop: no se han podido revisar los infinitos de probador', e); return false; })
    .finally(() => { ppProbadorEnMarcha = null; });
  return ppProbadorEnMarcha;
}
