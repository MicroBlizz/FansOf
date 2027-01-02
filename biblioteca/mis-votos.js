// Fans Of · LA WEB · MIS_VOTOS: tus juegos guardados y lo que has votado hoy, recordados en este navegador (tarea 925). Los usan los botones de /juegos/ (votos.js) y
// Mi cuenta → MIS JUEGOS (cuenta-pestanas.js), que también sale en la portada. Los ids son de tarjeta: 'g-pop'.
'use strict';
const MIS_VOTOS = (() => {
  const GUARDADO = 'fansof-favoritos', CACHE = 'fansof-votos-hoy';
  const lee = clave => { try { return localStorage.getItem(clave); } catch (e) { return null; /* sin almacenamiento */ } };
  const escribe = (clave, v) => { try { localStorage.setItem(clave, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: vale mientras la página esté abierta */ } };
  const desJson = texto => { try { return JSON.parse(texto); } catch (e) { return null; /* guardado roto: como si no hubiera nada */ } };

  // ---------- guardados ----------
  function guardados() { const l = desJson(lee(GUARDADO)); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; }
  const guarda = l => escribe(GUARDADO, l);
  // los de la cuenta y los de este navegador se juntan, y los que solo estaban aquí suben. rpc: la llamada al servidor con la sesión; vale: ¿sigue siendo un juego de la web?
  async function sincroniza(rpc, vale) {
    const nube = ((await rpc('mis_favoritos', {})) || []).map(n => 'g-' + n).filter(vale), aqui = guardados();
    for (const id of aqui.filter(x => !nube.includes(x) && vale(x))) {
      rpc('poner_favorito', { p_juego: id.slice(2), p_si: true }).catch(e => console.warn('guardados: no ha subido ' + id, e));
    }
    const juntos = [...new Set([...aqui, ...nube])];
    guarda(juntos);
    return juntos;
  }

  // ---------- lo votado hoy ----------
  // Se apunta aquí para marcar el botón; el servidor es quien manda (si ya habías votado, contesta ya_votado).
  // El formateador se crea una vez: crearlo cuesta (en un móvil, varios ms) y se pregunta por cada tarjeta al pintar (tarea 510 del tablero)
  const FECHA_MADRID = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' });
  // Lo leído se recuerda mientras el texto guardado y el día no cambien: el catálogo pregunta por cada tarjeta a cada aviso. Nadie lo modifica (apunta() hace uno nuevo).
  let leido = { texto: null, hoy: '', c: null };
  function deHoy() {
    const hoy = FECHA_MADRID.format(new Date()), texto = lee(CACHE);
    if (leido.c && leido.texto === texto && leido.hoy === hoy) return leido.c;
    const c = desJson(texto);
    leido = { texto, hoy, c: c && c.dia === hoy ? c : { dia: hoy, v: {} } };
    return leido.c;
  }
  const voto = (id, ver) => deHoy().v[id + '|' + ver] || 0;
  function apunta(id, ver, v) { const c = deHoy(); escribe(CACHE, { ...c, v: { ...c.v, [id + '|' + ver]: v } }); }
  // [{ tarjeta, voto }], uno por juego aunque se haya votado en varias versiones
  function votosDeHoy() {
    const v = new Map(Object.entries(deHoy().v).map(([k, x]) => [k.split('|')[0], x]));
    return [...v].map(([tarjeta, x]) => ({ tarjeta, voto: x }));
  }
  return Object.freeze({ guardados, guarda, sincroniza, voto, apunta, votosDeHoy });
})();
