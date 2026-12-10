// Fans Of · core · CUENTA_ENTRADA (adaptador): las llamadas con las que un invitado guarda su cuenta con email o Google y con las que se entra en
// una cuenta que ya existe desde otro aparato. Sacadas tal cual de cuenta.js (ADR 385), que las expone como siempre (CUENTA.guardarConEmail, …).
//   CUENTA_ENTRADA.crea({ servidor, sesion, pedir, token, volver, paraSiPrueba, leer, escribir })   →   { guardarConEmail, entrarConEmail, googleListo, guardarConGoogle, entrarConGoogle }
//   servidor: la dirección de Supabase · sesion: la clave de la sesión guardada · pedir y token: los de CUENTA_SESION · volver(): adónde vuelve el enlace
//   paraSiPrueba(): lanza si está puesto el invitado de prueba del panel DEV (ADR 227) · leer y escribir: el almacén de cuenta.js
'use strict';
const CUENTA_ENTRADA = (() => {
  function crea({ servidor: SERVIDOR, sesion: SESION, pedir, token, volver, paraSiPrueba, leer, escribir }) {
    // invitado → cuenta con email: llega un enlace; al abrirlo, esta misma cuenta (con su partida) queda guardada con ese email
    async function guardarConEmail(email) {
      paraSiPrueba();
      const user = await pedir('/auth/v1/user?redirect_to=' + encodeURIComponent(volver()), { method: 'PUT', body: JSON.stringify({ email }) }, await token());
      const s = leer(SESION, null); if (s) { s.emailPendiente = user.new_email || email; escribir(SESION, s); }
    }
    // en otro aparato: entrar en una cuenta que ya existe (no crea ninguna)
    async function entrarConEmail(email) {
      paraSiPrueba();
      await pedir('/auth/v1/otp?redirect_to=' + encodeURIComponent(volver()), { method: 'POST', body: JSON.stringify({ email, create_user: false }) });
    }
    // Google: solo si el servidor lo tiene activado (así el botón no sale hasta que la credencial esté puesta)
    async function googleListo() {
      try { const a = await pedir('/auth/v1/settings'); return !!(a && a.external && a.external.google); } catch (e) { return false; }
    }
    // invitado → cuenta con Google: se enlaza a esta misma cuenta (conserva la partida); hace falta «manual linking» activado en Supabase
    async function guardarConGoogle() {
      paraSiPrueba();
      const r = await pedir('/auth/v1/user/identities/authorize?provider=google&skip_http_redirect=true&redirect_to=' + encodeURIComponent(volver()), {}, await token());
      location.href = r.url;
    }
    // en otro aparato: entrar con la cuenta de Google que ya tienes
    async function entrarConGoogle() { paraSiPrueba(); location.href = SERVIDOR + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(volver()); }
    return Object.freeze({ guardarConEmail, entrarConEmail, googleListo, guardarConGoogle, entrarConGoogle });
  }
  return Object.freeze({ crea });
})();
