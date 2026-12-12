// Fans of Pop · «¿CONTINUAR?» de recreativa (tarea 733): en los mundos del Mundo Píxel (región 3), la ventana de seguir sin toques
// (js/comun/tienda/tienda.js) lleva una cuenta atrás de 9 a 0, como las máquinas de antes. Es de adorno: al llegar a 0 sale GAME OVER y
// nada más (no se cierra sola ni cambia lo que cuesta seguir). Lógica pura: sin pantalla, sin reloj, sin azar y sin guardado.
'use strict';
const PP_RECREATIVA = (() => {
  const REGION = 3, DESDE = 9;
  // ¿este mundo (índice de PP_MUNDOS) es del Mundo Píxel? Fuera de rango o sin región: no.
  const activa = m => Number.isInteger(m) && m >= 0 && Math.floor(m / PP_MUNDOS_POR_REGION) === REGION - 1;
  // lo que se ve al pasar `seg` segundos desde que sale la ventana: el número (9 a 0) y si ya es GAME OVER
  const cuenta = seg => { const s = Math.max(0, Math.floor(Number(seg) || 0)), num = Math.max(0, DESDE - s); return { num, fin: num === 0 }; };
  return { activa, cuenta, DESDE };
})();
