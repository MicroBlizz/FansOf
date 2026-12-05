// Fans Of · /gestion · MONITOR · adaptador · REPOSITORIO: el puerto `repositorio` de la monitorización con Supabase. Usa el `rpc` y el token de la página de /gestion
// (que le pasa principal.js) y gestion_monitor (servidor/242-tramos.sql): solo lectura, los últimos `dias` días.
'use strict';
MONITOR.repositorio = ({ rpc, leerToken }) => ({
  pedir(dias) { return rpc('gestion_monitor', { p_token: leerToken(), p_dias: dias }); },
});
