// Fans Of · EL ESTILO NUEVO, ANTES DE PINTAR (ADR 128): va en el <head> y, si el último valor guardado del flag «portada-nueva» está abierto, pone ya la clase «portada-nueva» en <html>
// para que la página salga con la paleta de la noche desde el primer pintado, sin el parpadeo de la web de siempre. Lee lo mismo que core/js/sistema/flags.js (localStorage 'fansof-flags-remotos'
// y el cubo del navegador) y no decide nada: estilo/estilo-nuevo.js sigue preguntando el flag de verdad al final de la página y corrige la clase si el servidor dice otra cosa.
// En la primera visita (nada guardado) no hace nada. DEUDA (tarea #69): se borra junto con el flag.
'use strict';
(() => {
  try {
    const g = JSON.parse(localStorage.getItem('fansof-flags-remotos') || 'null');
    const r = g && g.r && g.r['portada-nueva'], cubo = +localStorage.getItem('fansof-cubo');
    if (r && r.valor && cubo < r.porcentaje) document.documentElement.classList.add('portada-nueva');
  } catch (e) { /* sin guardar: la clase la pone estilo-nuevo.js */ }
})();
