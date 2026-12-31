// Fans Of · /gestion, CIUDAD (adaptador): lee de GitHub cómo está main, para el semáforo del puerto. Usa el token que la pestaña Cola guarda en este navegador, que
// solo viaja a api.github.com. Sin token no se pide nada y el semáforo no sale.
// CIUDAD.github({ fetch, token() }) → { semaforo(ahoraISO) → los datos del semáforo, o null sin token }
'use strict';
(() => {
  const API = 'https://api.github.com/repos/MicroBlizz/FansOf-dev/actions/workflows/';
  CIUDAD.github = ({ fetch, token }) => {
    async function ultima(archivo) {
      const r = await fetch(`${API}${archivo}/runs?branch=main&per_page=1`, { headers: { Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
      if (!r.ok) throw new Error(`GitHub contesta ${r.status} al pedir ${archivo}`);
      return (await r.json()).workflow_runs[0];
    }
    return {
      async semaforo(ahora) {
        if (!token()) return null;
        return CIUDAD.Semaforo.lee(await Promise.all(CIUDAD.Semaforo.PUERTA.map(p => ultima(p.archivo))), ahora);
      },
    };
  };
})();
