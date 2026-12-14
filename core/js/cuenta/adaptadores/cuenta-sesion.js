// Fans Of · core · CUENTA_SESION (adaptador): la sesión de la cuenta contra Supabase: invitado al principio y renovada sola antes de caducar, y la llamada
// con la que cuenta.js habla con el servidor. Una sola renovación a la vez, también entre pestañas (candado del navegador). Si el servidor rechaza la
// renovación, esa sesión se olvida y se sigue como invitado (con una cuenta de verdad se avisa de que hay que entrar otra vez).
//   CUENTA_SESION.crea({ servidor, clave, sesion, leer, escribir })   sesion: la clave donde se guarda; leer(k, defecto) y escribir(k, valor): el almacén
//     pedir(ruta, opciones, token)   llamada a Supabase: devuelve el JSON, o lanza un Error con .estado (el HTTP). Con 15 s de tope (RED_TOPE); opciones.tope pone otro (RED_TOPE.MS_LARGO, 60 s: renovar el
//       token, que rota el refresh token, y subir o bajar la partida); tope = 0 (o null) la manda SIN tope y no se pasa a fetch: solo las funciones de borde de pagos, porque
//       cortar dejaría al cliente mostrando error de una compra que el servidor sí dio (ADR 418)
//     token()                        promesa del token de acceso vigente (renovándolo o creando el invitado si hace falta)
//     deSesion(datos)                la sesión de aquí a partir de lo que contesta Supabase (con `proveedores`: con qué se entra, p. ej. ['email','google']; [] si no se sabe)
'use strict';
const CUENTA_SESION = (() => {
  function crea({ servidor, clave, sesion, leer, escribir }) {
    async function pedir(ruta, opciones = {}, token) {
      const { tope, ...op } = opciones;   // tope: ms; sin darlo, 15 s; 0 o null, sin tope
      const cab = { apikey: clave, 'Content-Type': 'application/json' }; if (token) cab.Authorization = 'Bearer ' + token;
      if (NUCLEO.alfa) cab['X-Plataforma'] = 'alfa';   // solo la copia de pruebas la declara (la release no manda nada nuevo)
      const { r, cuerpo } = await RED_TOPE.pideTexto(servidor + ruta, Object.assign({ cache: 'no-store' }, op, { headers: cab }), tope === undefined ? RED_TOPE.MS : tope);   // el tope cubre también leer el cuerpo (sin .estado: fallo de red)
      const datos = cuerpo ? JSON.parse(cuerpo) : null;
      if (!r.ok) { const e = new Error((datos && (datos.msg || datos.message || datos.error_description)) || ('HTTP ' + r.status)); e.estado = r.status; throw e; }
      return datos;
    }
    const deSesion = d => ({ access: d.access_token, refresh: d.refresh_token, caduca: Date.now() + (d.expires_in || 3600) * 1000, usuario: d.user && d.user.id, invitado: !!(d.user && d.user.is_anonymous), email: (d.user && d.user.email) || '', emailPendiente: (d.user && d.user.new_email) || '', proveedores: (d.user && d.user.app_metadata && Array.isArray(d.user.app_metadata.providers) ? d.user.app_metadata.providers : []), foto: (d.user && d.user.app_metadata && (d.user.app_metadata.providers || []).includes('google') && d.user.user_metadata && /^https:\/\//.test(d.user.user_metadata.avatar_url || d.user.user_metadata.picture || '') && (d.user.user_metadata.avatar_url || d.user.user_metadata.picture)) || '' });   // foto: solo la del perfil público de Google, si entraste con Google
    let renovando = null;   // una sola renovación a la vez: con varias llamadas seguidas (PvP) la segunda reusaba el refresh_token ya gastado
    function token() {
      const s0 = leer(sesion, null);
      if (s0 && s0.caduca - Date.now() > 60000) return Promise.resolve(s0.access);
      // entre pestañas y juegos del mismo origen también una sola: con un candado del navegador (renovar() vuelve a leer la sesión al entrar, así que la segunda ya la encuentra renovada)
      if (!renovando) renovando = (navigator.locks && navigator.locks.request ? navigator.locks.request('fansof-cuenta-renovar', renovar) : renovar()).finally(() => { renovando = null; });
      return renovando;
    }
    async function renovar() {
      let s = leer(sesion, null);
      if (s && s.caduca - Date.now() > 60000) return s.access;
      try {
        if (s && s.refresh) s = deSesion(await pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', tope: RED_TOPE.MS_LARGO, body: JSON.stringify({ refresh_token: s.refresh }) }));
        else s = deSesion(await pedir('/auth/v1/signup', { method: 'POST', tope: RED_TOPE.MS_LARGO, body: JSON.stringify({ data: {} }) }));
      } catch (e) {
        // otra pestaña pudo renovarla a la vez: se usa la suya si ya está
        const otra = leer(sesion, null); if (otra && otra.caduca - Date.now() > 60000) return otra.access;
        // el servidor rechaza la renovación (token ya usado o borrado): esa sesión no vuelve a servir. Se olvida y se sigue como invitado, en vez de fallar en cada acción;
        // con una cuenta de verdad se avisa de que hay que entrar otra vez (la partida de la nube se recupera al entrar: allí se pregunta con cuál seguir)
        if (s && s.refresh && [400, 401, 403].includes(e.estado)) {
          try { localStorage.removeItem(sesion); } catch (x) { /* sin almacenamiento */ }
          if (s.invitado === false) setTimeout(() => { if (typeof toast === 'function') toast(tr('Tu sesión había caducado. Entra otra vez para recuperar tu cuenta.'), true); }, 1500);
          return renovar();
        }
        throw e;
      }
      escribir(sesion, s); return s.access;
    }
    return Object.freeze({ pedir, token, deSesion });
  }
  return Object.freeze({ crea });
})();
