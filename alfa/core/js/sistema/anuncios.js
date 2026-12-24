// Fans Of · ANUNCIOS: la capa común para ver un anuncio con premio (docs/guia/core/anuncios.md, ADR 012).
// Un juego solo llama a `await ANUNCIOS.ver('sitio')` y, si devuelve { visto: true }, da el premio. Cupos, premio y servidor son del juego.
// Quién sirve el anuncio: AdMob dentro de la app de Android, H5 Games Ads (AdSense) en la web, y NUESTRO anuncio (el de Microblizz) cuando el flag
// «anuncios» está cerrado o el de verdad no puede cargarse (sin relleno, sin red, bloqueador, sin permiso, sin claves). Así el jugador nunca se queda sin premio.
// Siempre anuncios no personalizados; solo con premio y porque el jugador pulsa; nunca en mitad de la partida. En la web, además, de contenido infantil;
// en la app (público 13+) sin esa marca y con el mensaje de consentimiento de Google en Europa (ADR 409).
// Las claves no van aquí: están en la config del servidor, clave `anuncios` ({ h5: { cliente: 'ca-pub-…', prueba: true }, admob: { unidades: { <juego>: 'ca-app-pub-…/…' } } }):
// cada app de AdMob tiene sus unidades, así que la unidad es la del juego (AJUSTES.id, ADR 409).
// En la app la sirve el plugin nativo `Anuncios` (android-app/…/Anuncios.java): mostrarRecompensa({ unidad }) → { visto } | { cerrado }; privacidad() → { requerida };
// abrePrivacidad(). Sin él, cae a nuestro anuncio.
'use strict';
const ANUNCIOS = (() => {
  const SEG = 15;                // lo que dura nuestro anuncio: como uno de verdad, para medir si la gente está dispuesta a verlo (ADR 106)
  const ESPERA_H5 = 15000;       // si la web no responde en tanto, se da por no cargado (Google tarda más de 8 s en preparar el primero: tarea 844)
  const GRACIA_MS = 600;         // lo que la capa del anuncio ignora los toques al salir (un doble toque no la atraviesa)
  const CLAVE_PERMISO = 'fansof-anuncios';   // 'si' | 'no': el permiso para cargar anuncios de Google en la web (nada de Google se carga sin él)
  const abierto = () => NUCLEO.grifo('anuncios', 'Anuncios de verdad (AdMob en la app, H5 Games Ads en la web); cerrado, solo el anuncio propio', false);   // grifo permanente (ADR 396); cerrado sin fila
  const config = () => NUCLEO.configRemota('anuncios') || {};
  const permiso = () => { try { return localStorage.getItem(CLAVE_PERMISO) || ''; } catch (e) { return ''; } };
  const guardaPermiso = v => { try { localStorage.setItem(CLAVE_PERMISO, v); } catch (e) { /* vale para esta sesión */ } };
  let ultimo = null;             // { sitio, via, motivo } del último anuncio, para pruebas y para medir cuánto cae a la reserva

  // ---------- AdMob (app de Android) ----------
  const admob = (() => {
    let P = null;
    // la app no carga @capacitor/core: su puente da los plugins en Capacitor.Plugins y no siempre trae registerPlugin (como pagos.js y actualizar.js;
    // allí se vio en la tarea 777 y aquí en la 654). Solo se recuerda cuando lo encuentra: si se mira antes de que el puente esté listo, se vuelve a mirar en el siguiente anuncio.
    const plugin = () => {
      if (P) return P;
      const C = window.Capacitor;
      if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform() || typeof C.isPluginAvailable !== 'function' || !C.isPluginAvailable('Anuncios')) return false;
      P = (typeof C.registerPlugin === 'function' ? C.registerPlugin('Anuncios') : C.Plugins && C.Plugins.Anuncios) || null;
      return P || false;
    };
    // la unidad con premio de ESTE juego: cada juego es su propia app en AdMob y una unidad solo sirve en su app
    const unidad = () => { const u = (config().admob || {}).unidades || {}; const id = typeof AJUSTES !== 'undefined' && AJUSTES ? AJUSTES.id : ''; return (id && typeof u[id] === 'string') ? u[id] : ''; };
    return {
      nombre: 'admob',
      plugin,
      motivoNo: () => !NUCLEO.nativa ? 'no_app' : !plugin() ? 'sin_plugin' : !unidad() ? 'sin_claves' : '',
      async mostrar(sitio, op) { const r = await plugin().mostrarRecompensa({ unidad: unidad(), menor: !!op.menor }); return r && r.visto ? 'visto' : r && r.cerrado ? 'cerrado' : 'fallo'; },
    };
  })();

  // ---------- H5 Games Ads (web) ----------
  const h5 = (() => {
    let cargado = null;
    const cargar = cliente => cargado || (cargado = new Promise((ok, mal) => {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adBreak = window.adConfig = o => { window.adsbygoogle.push(o); };
      const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cliente);
      s.dataset.adClient = cliente; s.dataset.tagForChildDirectedTreatment = '1'; s.dataset.tagForUnderAgeOfConsent = '1';
      if (config().h5.prueba) s.dataset.adbreakTest = 'on';
      s.onload = () => { window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }); ok(); }; s.onerror = () => { cargado = null; s.remove(); mal(new Error('bloqueado')); };
      document.head.append(s);
    }));
    // con el permiso ya dado, el anuncio se prepara al abrir el juego para que esté listo cuando el jugador lo pida (tarea 844)
    const precarga = () => {
      if (NUCLEO.nativa || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || !abierto() || !config().h5 || !config().h5.cliente || permiso() !== 'si') return null;
      return cargar(config().h5.cliente).catch(() => 'bloqueado');   // bloqueado: ver() lo vuelve a probar y, si no, sale el nuestro
    };
    return {
      nombre: 'h5',
      precarga,
      motivoNo: () => NUCLEO.nativa ? 'es_app' : !config().h5 || !config().h5.cliente ? 'sin_claves' : permiso() === 'no' ? 'sin_permiso' : '',
      async mostrar(sitio) {
        await cargar(config().h5.cliente);
        return new Promise(fin => {
          let visto = false, cerrado = false, vencido = false;
          const cierre = setTimeout(() => { vencido = true; fin('fallo'); }, ESPERA_H5);
          window.adBreak({
            type: 'reward', name: String(sitio),
            // el jugador ya ha pulsado «ver anuncio»; si Google llega tarde, ya ha salido el nuestro y no se pone otro encima
            beforeReward: mostrarAnuncio => { if (vencido) return; clearTimeout(cierre); mostrarAnuncio(); },
            // Google exige adViewed y adDismissed en un anuncio con premio: sin adDismissed rechaza la petición («Invalid placement config») y nunca contesta
            adViewed: () => { visto = true; },
            adDismissed: () => { cerrado = true; },
            adBreakDone: info => { if (vencido) return; clearTimeout(cierre); fin(visto || (info && info.breakStatus === 'viewed') ? 'visto' : cerrado || (info && info.breakStatus === 'dismissed') ? 'cerrado' : 'fallo'); },
          });
        });
      },
    };
  })();

  // ---------- pantallas: nuestro anuncio y la pregunta del permiso ----------
  // la capa no hace caso a los toques de su primer instante (GRACIA_MS): el segundo toque de un doble toque en el botón que la abre
  // caía en el enlace del anuncio y sacaba al jugador del juego (tarea #180, ADR 167)
  let abiertaEn = 0;
  const escudo = ov => ov.addEventListener('click', e => {
    const pasado = Date.now() - abiertaEn;
    if (pasado < 0 || pasado >= GRACIA_MS) return;   // con el reloj del sistema cambiado hacia atrás, nunca deja la capa sin responder
    e.preventDefault(); e.stopPropagation();
  }, true);
  const capa = html => {
    let ov = document.getElementById('anuncio-capa');
    if (!ov) { document.body.insertAdjacentHTML('beforeend', '<section id="anuncio-capa" class="en-ad" role="dialog" hidden></section>'); ov = document.getElementById('anuncio-capa'); escudo(ov); }
    abiertaEn = Date.now();
    ov.setAttribute('aria-label', tr('Anuncio')); ov.innerHTML = html; ov.hidden = false; return ov;
  };
  const cierra = () => { const ov = document.getElementById('anuncio-capa'); if (ov) ov.hidden = true; };

  // en la web, antes de cargar nada de Google se pide permiso una vez (la respuesta se guarda en este navegador)
  const pidePermiso = () => new Promise(fin => {
    const ov = capa(`<div class="en-ad-card"><span class="en-ad-flag">${tr('ANUNCIO')}</span><p>${tr('¿Ver anuncios de Google a cambio de premios? Nunca son personalizados y siempre los eliges tú.')}</p><button class="btn-big ol" data-si>${tr('SÍ, VER ANUNCIOS')}</button><button class="btn-link" data-no>${tr('No, gracias')}</button></div>`);
    ov.querySelector('[data-si]').onclick = () => { guardaPermiso('si'); cierra(); fin(true); };
    ov.querySelector('[data-no]').onclick = () => { guardaPermiso('no'); cierra(); fin(false); };
  });

  // nuestro anuncio (tarea 845): arriba la marca ANUNCIO y un reloj con la cuenta atrás; en medio la ficha de otro juego nuestro (PROMO), que nada tapa;
  // abajo el botón del premio y «Cerrar sin premio». Su aspecto está en core/css/anuncio-propio.css. `motivo` vacío = anuncio de prueba con el grifo cerrado.
  // `codigo`: lo que contestó Google al fallar (p. ej. «sin_relleno:3») o, si no llegó a pedirse, el motivo (p. ej. «sin_plugin»), al final de la nota.
  const propio = (motivo, codigo = '') => new Promise(fin => {
    const nota = (motivo ? tr('Este anuncio es nuestro: el de verdad no ha podido cargar.') : tr('Anuncio de prueba. En la app de Google Play aquí saldrá un anuncio de verdad.'))
      + (codigo ? ` (${codigo})` : '');
    const ov = capa(`<div class="en-ad-propio"><div class="en-ad-arriba"><span class="en-ad-flag">${tr('ANUNCIO')}</span><div class="en-ad-reloj" data-reloj><b></b></div></div>`
      + `<div class="en-ad-medio" data-medio></div>`
      + `<div class="en-ad-abajo"><button class="btn-big ol en-ad-ok" data-ok disabled>…</button><button class="en-ad-cierra" data-no>${tr('Cerrar sin premio')}</button><small>${nota}</small></div></div>`);
    const medio = ov.querySelector('[data-medio]'), ficha = PROMO.html();
    medio.innerHTML = ficha || `<p class="en-ad-lema">${tr('Un mensaje de nuestros patrocinadores… que somos nosotros.')}</p>`;   // sin catálogo, solo la frase
    PROMO.enlaza(medio);
    const ok = ov.querySelector('[data-ok]'), reloj = ov.querySelector('[data-reloj]'), cifra = reloj.querySelector('b'); let t = SEG, corre = 0;
    if (typeof play === 'function') play('select');
    const tic = () => {
      reloj.style.setProperty('--en-ad-p', ((SEG - t) / SEG * 100) + '%');
      if (t > 0) { cifra.textContent = String(t); ok.textContent = tr('El premio llega en {t}…', { t }); t--; corre = setTimeout(tic, 1000); return; }
      cifra.textContent = ''; reloj.setAttribute('data-listo', ''); ok.disabled = false; ok.textContent = tr('RECOGER PREMIO'); if (typeof play === 'function') play('levelup');
    };
    tic();
    ok.onclick = () => { if (t > 0) return; cierra(); if (typeof play === 'function') play('crown'); fin(true); };
    ov.querySelector('[data-no]').onclick = () => { clearTimeout(corre); cierra(); if (typeof play === 'function') play('select'); if (typeof toast === 'function') toast(tr('Anuncio cerrado: sin premio')); fin(false); };
  });

  // el código del fallo que da el plugin («sin_relleno:3», «no_se_pudo_mostrar:1»…): solo si tiene esa forma, para no pintar en la nota un texto cualquiera
  const codigoDe = e => { const m = e && typeof e.message === 'string' ? e.message : ''; return /^[a-z_]{1,30}(:-?\d{1,6})?$/.test(m) ? m : ''; };

  // ---------- la llamada de los juegos ----------
  // `op.menor`: el juego sabe que el jugador es menor (lo dijo él); en la app, Google lo trata como menor de la edad de consentimiento (ADR 409).
  // Devuelve { visto, via, motivo }: `visto` = dale el premio; `via` = 'admob' | 'h5' | 'propio' | 'prueba'; `motivo` = por qué cayó a nuestro anuncio.
  let enCurso = false;
  async function ver(sitio, op = {}) {
    if (enCurso) return { visto: false, via: '', motivo: 'ocupado' };   // un segundo toque mientras se espera no pide otro anuncio ni da dos premios
    enCurso = true;
    try { return await verUno(sitio, op); } finally { enCurso = false; }
  }
  async function verUno(sitio, op) {
    const fin = (visto, via, motivo) => { ultimo = { sitio, via, motivo: motivo || '' }; if (typeof fire === 'function') { try { fire('anuncio', ultimo); } catch (e) { /* el juego no lo escucha */ } } return { visto, via, motivo: motivo || '' }; };
    if (!abierto()) return fin(await propio(''), 'prueba');
    const ad = NUCLEO.nativa ? admob : h5;
    let motivo = ad.motivoNo(), codigo = '';
    if (!motivo && ad === h5 && permiso() !== 'si' && !(await pidePermiso())) motivo = 'sin_permiso';
    if (!motivo) {
      let r = 'fallo';
      if (ad === h5) capa(`<div class="en-ad-card"><span class="en-ad-flag">${tr('ANUNCIO')}</span><p>${tr('Cargando anuncio…')}</p></div>`);   // Google puede tardar unos segundos
      try { r = await ad.mostrar(sitio, op); } catch (e) { motivo = e && e.message === 'sin_consentimiento' ? 'sin_consentimiento' : 'error'; codigo = codigoDe(e); }   // sin permiso de Google se mide aparte
      if (ad === h5) cierra();
      if (r === 'visto') return fin(true, ad.nombre);
      if (r === 'cerrado') return fin(false, ad.nombre);   // lo cerró el jugador: sin premio y sin anuncio nuestro detrás
      motivo = motivo || 'sin_relleno';
    }
    return fin(await propio(motivo, codigo || motivo), 'propio', motivo);   // sin código de Google, el motivo propio (sin_plugin, sin_claves…): la nota dice siempre por qué
  }
  // ---------- privacidad de los anuncios en la app (ADR 409) ----------
  // Donde la ley lo pide (Europa, Reino Unido, Suiza), el jugador debe poder cambiar su respuesta al mensaje de consentimiento de Google:
  // `privacidadRequerida()` dice si el juego tiene que enseñar el botón y `abrePrivacidad()` vuelve a abrir el mensaje. Fuera de la app, o con
  // el grifo cerrado (no se piden anuncios de Google), no hace falta botón.
  async function privacidadRequerida() {
    if (!NUCLEO.nativa || !abierto() || !admob.plugin()) return false;
    try { const r = await admob.plugin().privacidad(); return !!(r && r.requerida); } catch (e) { return false; }   // sin respuesta de Google no hay nada que cambiar
  }
  async function abrePrivacidad() {
    try { const r = await admob.plugin().abrePrivacidad(); return !!(r && r.hecho); } catch (e) { if (typeof toast === 'function') toast(tr('No se ha podido abrir. Prueba más tarde.')); return false; }
  }
  // la config y el grifo llegan del servidor después de cargar: se precarga cuando cambian y, si no cambian, un poco después de cargar,
  // cuando ya se han leído (así no se carga el script con la config guardada de la visita anterior, que podría tener otro `prueba`)
  const ESPERA_PRECARGA = 5000;
  if (typeof NUCLEO.alCargar === 'function') NUCLEO.alCargar(() => setTimeout(h5.precarga, ESPERA_PRECARGA));
  if (typeof NUCLEO.alCambiarFlags === 'function') NUCLEO.alCambiarFlags(h5.precarga);
  return { ver, abierto, precarga: h5.precarga, ultimo: () => ultimo, permiso, borraPermiso: () => guardaPermiso(''), privacidadRequerida, abrePrivacidad };
})();
