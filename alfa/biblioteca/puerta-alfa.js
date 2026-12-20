// Fans Of · la puerta de probadores en la librería de la alfa (tarea 698, ADR 441). Un juego de la alfa abierto sin el rol «alfa» se va aquí
// (core/js/sistema/alfa.js) con ?puerta=<motivo>&vuelta=<juego>: se pinta el aviso «SOLO PROBADORES» encima de la librería, con ENTRAR CON GOOGLE
// (sin cuenta guardada) y VOLVER A LA LIBRERÍA (la pública). Si la cuenta tiene el rol, vuelve sola al juego. La puerta pendiente se guarda en la
// pestaña (sessionStorage) porque la vuelta de Google trae la página sin su búsqueda. Reglas puras en core/js/sistema/alfa-puerta-reglas.js.
// Usa lo que define index.html: t(), CUENTA.
'use strict';
(() => {
  const R = ALFA_PUERTA_REGLAS, CLAVE = 'fansof-alfa-puerta';
  if (!R.raiz(location.pathname)) return;   // solo la librería de la alfa: la pública nunca pinta la puerta (ni con ?puerta= ni con una pendiente)
  const guardada = () => { try { return R.lee(sessionStorage.getItem(CLAVE) || ''); } catch (e) { console.error('puerta alfa: no se lee la pestaña', e); return null; } };
  const guarda = q => { try { if (q) sessionStorage.setItem(CLAVE, q); else sessionStorage.removeItem(CLAVE); } catch (e) { console.error('puerta alfa: no se guarda en la pestaña', e); } };

  const deLaDireccion = R.lee(location.search);
  if (deLaDireccion) guarda(location.search);
  const puerta = deLaDireccion || guardada();
  if (!puerta) return;
  const conCuenta = typeof CUENTA !== 'undefined';
  let caja = null;
  // sin cuenta guardada: invitado de verdad, o ninguna cuenta (la librería no crea invitados; el juego sí)
  const sinCuentaGuardada = () => conCuenta && (!CUENTA.usuario || !!CUENTA.invitadoDeVerdad);

  function quita() { if (caja) caja.remove(); caja = null; document.body.style.overflow = ''; }
  function cierra() {   // se olvida la puerta y la dirección queda limpia
    guarda(null); quita();
    history.replaceState(null, '', location.pathname + R.sinPuerta(location.search) + location.hash);
  }
  const boton = (txt, fn) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t(txt); b.addEventListener('click', fn);
    b.style.cssText = 'font:800 15px system-ui,sans-serif;padding:10px 16px;border-radius:10px;border:3px solid #20102c;background:#ffcb3d;color:#20102c;cursor:pointer';
    return b;
  };
  function aviso(motivo) {
    quita();
    caja = document.createElement('div'); caja.id = 'puerta-alfa'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true');
    caja.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:#20102c;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center;padding:24px';
    const dentro = document.createElement('div'); dentro.style.cssText = 'max-width:420px';
    const h = document.createElement('h1'); h.textContent = t('SOLO PROBADORES'); h.style.cssText = 'font:900 28px system-ui,sans-serif;margin:0 0 12px';
    const p = document.createElement('p'); p.textContent = t(R.MOTIVOS[motivo]);
    const botones = document.createElement('div'); botones.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px';
    if (conCuenta && CUENTA.activa && sinCuentaGuardada()) botones.append(boton('ENTRAR CON GOOGLE', () => CUENTA.entrarConGoogle().catch(e => { p.textContent = e.message; })));
    botones.append(boton('VOLVER A LA LIBRERÍA', () => { guarda(null); location.href = R.publica(location.pathname); }));
    dentro.append(h, p, botones); caja.append(dentro); document.body.append(caja); document.body.style.overflow = 'hidden';
  }
  function actua(cuenta) {
    const d = R.decide(puerta, cuenta);
    if (d.accion === 'volver') { guarda(null); location.replace(d.a); }
    else if (d.accion === 'cerrar') cierra();
    else if (d.accion === 'aviso') aviso(d.motivo);
  }

  // primero lo que se sabe ya (el rol recordado), para que el aviso salga sin esperar a la red; luego lo que diga el servidor
  const ahora = () => ({ comprobada: false, alfa: conCuenta && CUENTA.roles.tiene('alfa'), invitado: sinCuentaGuardada() });
  async function comprueba() {
    if (!conCuenta) return;
    const r = await CUENTA.roles.refrescar(['alfa']);
    actua(r.ok ? { comprobada: true, alfa: r.valor.roles.tiene('alfa'), invitado: sinCuentaGuardada() } : ahora());
  }
  actua(ahora());
  comprueba();
  document.addEventListener('cuenta-cambio', comprueba);   // al volver de entrar con Google, o al cambiar de cuenta
})();
