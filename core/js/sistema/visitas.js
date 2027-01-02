// Fans Of · VISITAS: suma 1 al contador del día de la portada o del juego que se abre en la web, con el sitio del que se viene (/gestion → Métricas; ADR 447).
// Manda { página, origen de una lista cerrada, alfa } y nada más: sin cookies, sin guardar nada en el aparato, sin cuenta ni sesión (no crea invitados) y sin la dirección de la que se viene.
// El origen sale de ?de=<sitio> en el enlace (los que publicamos: ?de=reddit, ?de=itch…) o, sin él, de la página anterior, que se mira aquí y no se envía.
// Las otras páginas de la web suman a «portada» solo si se entra por ellas desde fuera (ADR 503).
// Calla con «Datos de partida anónimos» apagado, en un navegador automático, en localhost (pruebas y app de Android), al recargar o volver atrás, al volver de entrar
// con Google y, fuera de la alfa, con las cuentas del equipo (rol alfa o admin). Se carga y cuenta sola: un juego nuevo no tiene que hacer nada.
// VISITAS.origen(d) y VISITAS.toca(d) son las reglas, sin página ni red (para los tests); el final de este archivo las conecta con la página.
'use strict';
const VISITAS = (() => {
  const SITIOS = Object.freeze(['reddit', 'itch', 'discord']);
  const PAGINAS = [   // la página anterior → el sitio; la primera que encaja. Las apps de Android llegan como android-app://<su paquete>/
    ['reddit', /(^|\.)(reddit\.com|redd\.it)$|^com\.reddit\.frontpage$/], ['itch', /(^|\.)(itch\.io|itch\.zone)$/], ['discord', /(^|\.)(discord\.com|discordapp\.com|discord\.gg)$|^com\.discord$/],
    ['buscador', /^(www\.)?(google\.[a-z]{2,3}(\.[a-z]{2})?|bing\.com|duckduckgo\.com|ecosia\.org|qwant\.com|startpage\.com)$|^(search|[a-z]{2}\.search)\.(yahoo|brave)\.com$|(^|\.)yandex\.[a-z]{2,3}$|^com\.google\.android\.googlequicksearchbox$/],
  ];
  const direccion = t => { try { return new URL(t); } catch (e) { return null; /* sin página anterior o ilegible */ } };
  // d: { de: lo de ?de=, anterior: document.referrer, aqui: la dirección de esta página, raiz: la de la portada }  →  el origen, o null si se vuelve de entrar con Google
  function origen({ de, anterior, aqui, raiz }) {
    if (SITIOS.includes(de)) return de;
    const antes = direccion(anterior);
    if (!antes) return 'directo';
    if (antes.host === new URL(aqui).host && antes.href.startsWith(raiz + 'demos/')) return 'otro';   // una dirección vieja que reenvió 404.js: de dónde venía ya no se sabe
    if (antes.host === new URL(aqui).host) return [raiz, raiz + 'index.html'].includes(antes.origin + antes.pathname) ? 'portada' : 'web';
    if (antes.host === 'accounts.google.com') return null;
    const sitio = PAGINAS.find(([, patron]) => patron.test(antes.host));
    return sitio ? sitio[0] : 'otro';
  }
  // ¿se cuenta esta carga? d: { local, automatizado, permitido, alfa, equipo, carga: 'navigate' | 'reload' | 'back_forward' }
  const toca = d => !d.local && !d.automatizado && d.permitido && (d.alfa || !d.equipo) && !['reload', 'back_forward'].includes(d.carga);
  // las demás páginas de la web (/juegos/, /archivo/…) solo cuentan, como portada, si se entra por ellas desde fuera: ir de la portada a otra página es la misma visita
  const entrada = ({ juego, portada, origen: o }) => !!juego || portada || !['portada', 'web'].includes(o);
  return Object.freeze({ SITIOS, origen, toca, entrada });
})();

if (typeof document !== 'undefined' && typeof NUCLEO !== 'undefined') {
  (() => {
    const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co/rest/v1/rpc/enviar_visita', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';
    const raiz = new URL('../', new URL(NUCLEO.core, document.baseURI)).href;
    const juego = (location.pathname.match(/\/games\/([a-z0-9-]+)\//) || [])[1];
    // la portada no carga datos-partida.js: se mira la misma elección guardada
    const permitido = () => { if (typeof DATOS !== 'undefined') return DATOS.activo(); try { return localStorage.getItem('fansof-datos') !== 'no'; } catch (e) { return true; } };
    const tipoDeCarga = () => { const n = performance.getEntriesByType('navigation')[0]; return n ? n.type : 'navigate'; };
    // los roles recordados caducan: a quien ha entrado con su cuenta se le preguntan ahora (un invitado no tiene; sin red vale lo recordado)
    const equipo = async () => {
      if (typeof CUENTA === 'undefined' || !CUENTA.usuario || CUENTA.invitado) return false;
      await CUENTA.roles.refrescar(['alfa', 'admin']);
      return ['alfa', 'admin'].some(r => CUENTA.roles.tiene(r));
    };
    setTimeout(async () => {
      const alfa = !!NUCLEO.alfa;
      if (!VISITAS.toca({ local: ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname), automatizado: !!navigator.webdriver, permitido: permitido(), alfa, equipo: !alfa && await equipo(), carga: tipoDeCarga() })) return;
      const origen = VISITAS.origen({ de: new URLSearchParams(location.search).get('de'), anterior: document.referrer, aqui: location.href, raiz });
      const portada = [raiz, raiz + 'index.html'].includes(location.origin + location.pathname);
      if (!origen || !VISITAS.entrada({ juego, portada, origen })) return;
      RED_TOPE.pideTexto(SERVIDOR, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pagina: juego || 'portada', p_origen: origen, p_alfa: alfa }) })
        .then(({ r }) => { if (!r.ok) console.warn('VISITAS: el servidor no la ha contado (' + r.status + ')'); }, () => { /* sin red: una visita que no se cuenta; no se reintenta */ });
    }, 3000);   // con la página ya montada, para no competir con su carga
  })();
}
if (typeof module !== 'undefined') module.exports = VISITAS;
