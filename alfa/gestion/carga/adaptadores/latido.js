// Fans Of · /gestion · MEDIR LA CARGA · el latido (worker; tarea 499 del tablero): mientras se mide, la página del medidor queda detrás y el
// navegador frena sus relojes; los de un worker no. Recibe cada cuántos ms latir (0 para) y avisa con un mensaje vacío en cada latido.
'use strict';
let latido = 0;
onmessage = e => {
  clearInterval(latido); latido = 0;
  if (e.data > 0) latido = setInterval(() => postMessage(0), e.data);
};
