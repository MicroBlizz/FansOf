// Fans Of · /gestion, pestaña COLA, apartado «Variables de Actions»: el registro de cambios de los runners. Pasar un workflow a GitHub (ubuntu-latest) solo es para
// cuando Yoshi está caído; cada cambio de una variable se anota en la variable de Actions RUNNERS_REGISTRO (JSON, los últimos 20, el más nuevo primero) con quién, cuándo y por qué.
// Dominio puro (leer, anotar, motivoValido, aGitHub) y llamadas a la API con `f` (fetch) y el token inyectados, como cola-control.js, que se carga antes. Guía: docs/guia/herramientas/runner.md.
'use strict';
const COLA_REGISTRO = (() => {
  const VARIABLE = 'RUNNERS_REGISTRO', MAX = 20, MIN_MOTIVO = 10, GITHUB = 'ubuntu-latest', DESCONOCIDO = 'desconocido';

  /** El registro guardado como { lista, roto }. Texto vacío = lista vacía; JSON roto (o que no es una lista) = lista vacía con roto: true, para avisar. */
  function leer(texto) {
    if (texto === undefined || texto === null || String(texto).trim() === '') return { lista: [], roto: false };
    try {
      const d = JSON.parse(texto);
      return Array.isArray(d) ? { lista: d.filter(x => x && typeof x === 'object'), roto: false } : { lista: [], roto: true };
    } catch (e) { return { lista: [], roto: true, error: e.message }; }
  }
  /** La lista con la entrada nueva delante, recortada a los últimos 20. No toca la original. */
  const anotar = (lista, entrada) => [entrada, ...lista].slice(0, MAX);
  /** ¿El motivo (recortado) tiene al menos 10 letras? */
  const motivoValido = texto => String(texto === undefined || texto === null ? '' : texto).trim().length >= MIN_MOTIVO;
  /** ¿El valor manda el workflow a los runners de GitHub? */
  const aGitHub = valor => valor === GITHUB;

  /** El login de GitHub del dueño del token; 'desconocido' si no se puede saber (no lanza). */
  async function quien(f, token) {
    try {
      const r = await f('https://api.github.com/user', { method: 'GET', headers: COLA_CONTROL.cabeceras(token, false) });
      if (!r.ok) return DESCONOCIDO;
      const d = await r.json();
      return (d && d.login) || DESCONOCIDO;
    } catch (e) { return DESCONOCIDO; }
  }
  /** ¿Hay un runner en línea con esa etiqueta? true / false; null si el token no ve los runners (401, 403, 404) o no se pudo saber. */
  async function yoshiEnLinea(f, token, etiqueta) {
    try {
      const d = await COLA_CONTROL.llamar(f, token, 'GET', '/actions/runners?per_page=100');
      return ((d && d.runners) || []).some(r => r.status === 'online' && (r.labels || []).some(l => l.name === etiqueta));
    } catch (e) { return null; }   // 401, 403, 404 (el token no ve los runners) u otro fallo: no se sabe
  }
  /** Guarda la lista en la variable del registro. */
  const guardar = (f, token, lista) => COLA_CONTROL.fijarVariable(f, token, VARIABLE, JSON.stringify(lista));

  /** Cambia una variable de runner y deja rastro: quién → fijar → anotar → guardar. `c`: { nombre, valor, de, motivo, ahora (Date, opcional) }.
   *  Devuelve { entrada, anotada }. Si el registro guardado está roto no se pisa (se perdería la historia): la variable cambia igual y anotada vale false. */
  async function cambiar(f, token, c) {
    const login = await quien(f, token);
    await COLA_CONTROL.fijarVariable(f, token, c.nombre, c.valor);
    const actuales = await COLA_CONTROL.leerVariables(f, token), r = leer(actuales[VARIABLE]);
    const entrada = { cuando: (c.ahora || new Date()).toISOString(), quien: login, variable: c.nombre, de: c.de, a: c.valor, motivo: String(c.motivo || '').trim() };
    if (r.roto) return { entrada, anotada: false };
    await guardar(f, token, anotar(r.lista, entrada));
    return { entrada, anotada: true };
  }
  return { VARIABLE, MAX, leer, anotar, motivoValido, aGitHub, quien, yoshiEnLinea, guardar, cambiar };
})();
