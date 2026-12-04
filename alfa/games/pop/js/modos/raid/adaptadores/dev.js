// Fans of Pop · RAID, los botones del panel DEV (tarea 448, nodo n4; solo alfa y localhost): «Raid de prueba» rehace en el servidor la raid
// pequeña de pruebas (48x48 burbujas, depósito de 200 toques y jefe de 200; pide rol alfa) y la abre, y «Ver la raid de la semana» abre la de
// verdad, «Ver el jefe final» (tarea 487) deja la raid de prueba de ESTE navegador (?raid=local) casi vacía y con el jefe CEO fuera, y
// «Reiniciar mis objetos de la semana» pone a cero los objetos que has usado en ella (superbombas incluidas) para seguir probando. Se apuntan
// en UTILIDADES_JUEGO (js/pruebas/dev.js), que el panel DEV de core pinta detrás de «Este juego».
'use strict';
UTILIDADES_JUEGO.push({ titulo: 'Raid entre todos', atajos: [{ texto: 'Raid de prueba', hazlo: () => PP_RAID_PANTALLA.prueba() }], pinta(caja) {
  const estado = Object.assign(document.createElement('p'), { textContent: tr('Ábrela desde la portada o desde el camino. La de prueba se rehace cada vez (48x48 burbujas, 200 toques, jefe de 200).'), style: 'margin:4px 0;color:#9fd4e6' });
  const fila = document.createElement('div'); fila.className = 'fila';
  const boton = (txt, f) => fila.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: async () => {
    estado.textContent = tr('Abriendo…');
    const aviso = await f();
    estado.textContent = aviso || tr('Abierta: cierra este panel para verla.');
  } }));
  // «Ver el jefe final» necesita el servidor de mentira (?raid=local): si no está, recarga la página con él y hay que volver a pulsarlo
  const verJefe = () => {
    if (PP_RAID_PANTALLA.local()) return PP_RAID_PANTALLA.jefe();
    const u = new URL(location.href);
    u.searchParams.set('raid', 'local');
    location.href = u.href;
    return tr('Recargando en modo local (solo este navegador): abre otra vez el panel DEV y pulsa «Ver el jefe final».');
  };
  boton('Raid de prueba', () => PP_RAID_PANTALLA.prueba());
  boton('Ver la raid de la semana', () => PP_RAID_PANTALLA.abre(null));
  boton('Ver el jefe final', verJefe);   // tarea 487: solo en este navegador (?raid=local); la raid de todos no se toca
  boton('Reiniciar mis objetos de la semana', () => PP_RAID_PANTALLA.reinicia());   // vuelven las 5 superbombas y demás (servidor/212, tarea 460; tope de 5 desde la 470)
  caja.append(estado, fila);
} });
