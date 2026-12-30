// Fans Of · paquete core/paquetes/arranque-2.js (construir, ADR 276): 8 archivos; la tabla de líneas va en core/paquetes/arranque-2.js.lineas.json
// Fans Of · SPLASH · las reglas de la pantalla de carga, como funciones puras (sin DOM, sin reloj): cuándo sale, cuándo se va, adónde va
// la barra, qué aviso enseña y qué logo de temporada lleva (estación y hemisferio). splash.js las usa para pintar; tests/core/splash.test.mjs las prueba. Guía: docs/guia/core/splash.md. ADR 091.
'use strict';
const SPLASH_REGLAS = (() => {
  const TRAMO_ARCHIVOS = 0.7, TRAMO_LOAD = 0.9;   // los archivos que pide nucleo.js llenan hasta el 70 %; el load lleva al 90 %; listo() al 100 %
  const TARDA_MS = 20000;                          // a partir de aquí sale «Está tardando más de lo normal» (la splash sigue)
  const SUAVE_S = 0.25, ARRASTRE_S = 0.35, HUECO = 0.03;   // lo dibujado alcanza lo real en ~0,25 s; entre señales se arrastra hacia el tope (la mitad del hueco cada ~2 s) sin llegar
  const entre = (x, a, b) => Math.min(b, Math.max(a, x));

  // ¿la página es un juego? (games/<id>/, también dentro de la alfa). La portada y el resto de la web no llevan splash. noEsJuego: la página
  // lo dice ella (<html data-no-es-juego>), como la 404, que GitHub Pages enseña también en una dirección de games/ que no existe (ADR 212)
  function enJuego(pathname, noEsJuego) { return !noEsJuego && /\/games\/[^/]+/.test(String(pathname || '')); }

  // ¿sale? En los juegos, siempre; un navegador automatizado (comparador, pruebas) no la ve salvo forzada (?splash=1)
  function sale({ automatizado, forzada }) { return !!forzada || !automatizado; }

  // ¿se puede ir? Con el load de la página y, si el juego lo declaró (esperaListo), con su NUCLEO.listo(). Con un error, nunca: se queda avisando.
  // Mientras funde el FOG oficial al de la estación (fundiendo, ADR 252) tampoco: el fundido se ve entero.
  function seVa({ cargada, listo, esperaListo, error, fundiendo }) { return !error && !fundiendo && !!cargada && (!esperaListo || !!listo); }

  // lo que la carga lleva de verdad (0 a 1). Hasta que el juego no ha pedido todos sus archivos (todoPedido) no se sabe cuántos son: 0.
  function real({ pedidos, llegados, todoPedido, cargada, listo, esperaListo, error, fundiendo }) {
    if (seVa({ cargada, listo, esperaListo, error, fundiendo })) return 1;
    if (cargada) return TRAMO_LOAD;
    return todoPedido && pedidos > 0 ? TRAMO_ARCHIVOS * entre(llegados / pedidos, 0, 1) : 0;
  }

  // el siguiente tope: hasta dónde puede arrastrarse la barra mientras espera la próxima señal (nunca lo alcanza)
  function tope({ pedidos, llegados, todoPedido, cargada }) {
    if (cargada) return 1;
    return todoPedido && llegados >= pedidos ? TRAMO_LOAD : TRAMO_ARCHIVOS;
  }

  // lo que se dibuja tras dt segundos: alcanza lo real con suavidad y, si ya está, se arrastra despacio hacia el tope. Nunca retrocede.
  // Con «reducir movimiento», salta a lo real sin animar. Parado por un error, no se mueve.
  function avanza(dibujado, { real: r, tope: t, dt, quieto, parado }) {
    if (parado) return dibujado;
    if (quieto) return Math.max(dibujado, r);
    if (dibujado < r) return Math.min(r, dibujado + (r - dibujado) * entre(dt / SUAVE_S, 0, 1) + 0.002);
    const techo = r >= 1 ? 1 : t - HUECO;
    if (dibujado >= techo) return dibujado;
    return Math.max(dibujado, dibujado + (techo - dibujado) * entre(dt * ARRASTRE_S, 0, 1));
  }

  // el aviso bajo la barra: 'error' (falló un archivo), 'sin-red' (falló sin conexión), 'tarda' (pasados 20 s) o null
  function aviso({ ms, error, enLinea }) {
    if (error) return enLinea === false ? 'sin-red' : 'error';
    return ms >= TARDA_MS ? 'tarda' : null;
  }

  // EL LOGO DE TEMPORADA (ADR 252): la estación del año según la fecha y el hemisferio, que se adivina por la zona horaria del dispositivo.
  // Las estaciones van del día 21 de marzo, junio, septiembre y diciembre al 20 del tercer mes (equinoccios y solsticios aproximados).
  const ESTACIONES = ['invierno', 'primavera', 'verano', 'otono'];   // en el norte: la 0 empieza el 21-12, la 1 el 21-03, la 2 el 21-06 y la 3 el 21-09
  // zonas horarias del hemisferio sur: las que empiezan por uno de estos prefijos o están en la lista. Las del ecuador (Quito, Bogotá,
  // Nairobi, Singapur…) se quedan con el norte. Una zona desconocida o vacía, también.
  const SUR_PREFIJOS = ['Australia/', 'Antarctica/', 'America/Argentina/'];
  const SUR = new Set(['America/Santiago', 'America/Punta_Arenas', 'America/Montevideo', 'America/Asuncion', 'America/Buenos_Aires',
    'America/Cordoba', 'America/Mendoza', 'America/Catamarca', 'America/Jujuy', 'America/Rosario', 'America/La_Paz', 'America/Lima',
    'America/Sao_Paulo', 'America/Rio_Branco', 'America/Porto_Velho', 'America/Cuiaba', 'America/Campo_Grande', 'America/Bahia',
    'America/Recife', 'America/Maceio', 'America/Fortaleza', 'America/Araguaina', 'America/Noronha', 'America/Manaus', 'America/Eirunepe',
    'America/Santarem', 'Pacific/Auckland', 'Pacific/Chatham', 'Pacific/Fiji', 'Pacific/Tongatapu', 'Pacific/Apia', 'Pacific/Noumea',
    'Pacific/Efate', 'Pacific/Port_Moresby', 'Pacific/Guadalcanal', 'Pacific/Tahiti', 'Pacific/Pago_Pago', 'Pacific/Rarotonga',
    'Pacific/Easter', 'Pacific/Norfolk', 'Pacific/Niue', 'Pacific/Wallis', 'Pacific/Funafuti', 'Pacific/Marquesas', 'Pacific/Gambier',
    'Africa/Johannesburg', 'Africa/Maputo', 'Africa/Harare', 'Africa/Lusaka', 'Africa/Windhoek', 'Africa/Gaborone', 'Africa/Maseru',
    'Africa/Mbabane', 'Africa/Blantyre', 'Africa/Lubumbashi', 'Africa/Luanda', 'Africa/Kinshasa', 'Africa/Dar_es_Salaam', 'Africa/Kigali',
    'Africa/Bujumbura', 'Indian/Antananarivo', 'Indian/Mauritius', 'Indian/Reunion', 'Indian/Mayotte', 'Indian/Comoro', 'Indian/Mahe',
    'Indian/Cocos', 'Indian/Christmas', 'Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Dili', 'Atlantic/St_Helena',
    'Atlantic/Stanley', 'Atlantic/South_Georgia']);

  // ¿hemisferio sur? por el nombre de la zona horaria (Intl), sin permisos, red ni nada guardado
  function alSur(zona) { const z = String(zona || ''); return SUR.has(z) || SUR_PREFIJOS.some((p) => z.startsWith(p)); }

  // la estación (mes 0 = enero … 11 = diciembre; dia del mes; zona horaria): 'invierno', 'primavera', 'verano' u 'otono'. En el sur, la opuesta.
  function temporada(mes, dia, zona) {
    const trimestre = Math.floor(((mes + 1) % 12) / 3);   // dic-feb 0, mar-may 1, jun-ago 2, sep-nov 3
    const empezada = mes % 3 !== 2 || dia >= 21;          // el tercer mes (mar, jun, sep, dic) cambia el 21
    const norte = (empezada ? trimestre : trimestre + 3) % 4;
    return ESTACIONES[(alSur(zona) ? norte + 2 : norte) % 4];
  }

  return Object.freeze({ enJuego, sale, seVa, real, tope, avanza, aviso, temporada, alSur, TRAMO_ARCHIVOS, TRAMO_LOAD, TARDA_MS });
})();
if (typeof module !== 'undefined') module.exports = SPLASH_REGLAS;

;
// Fans Of · SPLASH · el dibujo del logo FOG: el icono elegido por Pepins (5-11-2026, core/img/logo-fog.webp; azul noche desde el 22-11-2026) y «FANS OF GAMES» debajo.
// Es una pieza aparte para poder cambiar el logo sin tocar la lógica de splash.js. Devuelve el SVG como texto.
// Recibe la temporada (SPLASH_REGLAS.temporada, ADR 252): pinta el FOG oficial y, encima y transparente, el de esa estación
// (core/img/logo-fog-<estación>.webp), al que splash.js funde. Sin temporada, solo el oficial.
// Las clases fog-* las anima splash.js. Guía: docs/guia/core/splash.md. ADR 051.
'use strict';
const SPLASH_LOGO = (() => {
  // la imagen va en core/img/: se busca a partir de donde se cargó este archivo (core/js/sistema/), sirva para cualquier juego.
  // ?v= sube al cambiar la imagen: el sw.js de cada juego guarda las imágenes y sin él seguiría dando la vieja
  const yo = typeof document !== 'undefined' && document.currentScript;
  const ICONOS = { normal: 'logo-fog.webp?v=2', invierno: 'logo-fog-invierno.webp?v=1', primavera: 'logo-fog-primavera.webp?v=1', verano: 'logo-fog-verano.webp?v=1', otono: 'logo-fog-otono.webp?v=1' };
  const suelta = (archivo) => yo && yo.src ? new URL('../../img/' + archivo, yo.src).href : 'core/img/' + archivo;
  // Dentro de un paquete (ADR 276) currentScript engaña: si NUCLEO ya existe, core dice dónde está y NUCLEO.ruta da la huella (si no la hay, lo de antes)
  const ruta = (archivo) => {
    if (typeof NUCLEO === 'undefined' || !NUCLEO.ruta || !NUCLEO.core) return suelta(archivo);
    const r = NUCLEO.ruta(NUCLEO.core + 'img/' + archivo.split('?')[0]);
    return r.includes('?h=') ? r : NUCLEO.core + 'img/' + archivo;
  };
  return (temporada) => `<svg class="fog-logo" viewBox="0 0 300 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fans Of Games">
<image class="fog-icono" href="${ruta(ICONOS.normal)}" x="20" y="10" width="260" height="260"/>${ICONOS[temporada] && temporada !== 'normal' ? `<image class="fog-temporada" href="${ruta(ICONOS[temporada])}" x="20" y="10" width="260" height="260"/>` : ''}
<text class="fog-nombre" x="150" y="335" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="22" letter-spacing="7" fill="#ffd21f" stroke="#20102c" stroke-width="5" paint-order="stroke" stroke-linejoin="round">FANS OF GAMES</text>
</svg>`;
})();
if (typeof module !== 'undefined') module.exports = SPLASH_LOGO;

;
// Fans Of · SPLASH: la pantalla de carga de los juegos, con el logo FOG (Fans Of Games) y una barra de progreso real. nucleo.js la pide lo
// primero, así que tapa la página desde el primer pintado; se va cuando ha cargado todo (lo dice nucleo.js) y, si el juego lo declaró, su NUCLEO.listo(). No se
// salta. Si algo falla al cargar lo dice ella, con un botón para reintentar. La intro de cada juego arranca en SPLASH.alIrse(fn).
// Reglas (puras): splash-reglas.js. Dibujo del logo: splash-logo.js. Guía: docs/guia/core/splash.md. ADR 091 (antes 051).
'use strict';
const SPLASH = (() => {
  const R = SPLASH_REGLAS;
  const estado = { pedidos: 0, llegados: 0, todoPedido: false, cargada: false, listo: false, esperaListo: false, error: false, fundiendo: false, archivo: '' };
  const alIrseFns = [];
  let caja = null, estilo = null, relleno = null, avisoEl = null, ido = false, dibujado = 0, porciento = -1;
  const T = s => (typeof tr === 'function' ? tr(s) : s);   // el idioma puede no haber llegado todavía (o ser lo que ha fallado): entonces, en español
  const AVISOS = { error: 'No se ha podido cargar', 'sin-red': 'Sin conexión. Comprueba la red y reintenta', tarda: 'Está tardando más de lo normal' };
  const CSS = `#fog-splash{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;box-sizing:border-box;background:radial-gradient(120% 80% at 50% 40%,#3e2363 0%,#150b21 70%);transition:opacity .25s;font:800 15px/1.3 'Arial Black',Arial,sans-serif;color:#fff;text-align:center}
#fog-splash.fog-fuera{opacity:0;pointer-events:none}
#fog-splash .fog-logo{width:min(70vw,52vh,320px);height:auto}
#fog-splash .fog-icono{opacity:0;transform-box:fill-box;transform-origin:center;animation:fog-rebote .5s ease-out forwards}
#fog-splash .fog-temporada{opacity:0;transition:opacity .7s ease-in-out}
#fog-splash .fog-temporada.fog-funde{opacity:1}
#fog-splash .fog-nombre{opacity:0;animation:fog-entra .3s .4s ease-out forwards}
#fog-splash .fog-barra{width:min(62vw,280px);height:16px;border:4px solid #20102c;border-radius:12px;background:#2a1640;box-shadow:0 0 0 2px #ffd21f55;overflow:hidden}
#fog-splash .fog-relleno{height:100%;background:linear-gradient(#ffe36b,#ffd21f 55%,#e8a800);transform-origin:left center;transform:scaleX(0)}
#fog-splash.fog-parada .fog-relleno{background:#9a8aa8}
#fog-splash .fog-aviso{min-height:1.3em;margin:0;max-width:320px}
#fog-splash .fog-archivo{margin:0;font:600 11px/1.3 ui-monospace,Menlo,Consolas,monospace;opacity:.6;max-width:320px;word-break:break-all}
#fog-splash .fog-reintentar{font:900 16px/1 'Arial Black',Arial,sans-serif;color:#20102c;background:#ffd21f;border:4px solid #20102c;border-radius:12px;padding:10px 18px;box-shadow:0 4px 0 #20102c;cursor:pointer}
#fog-splash .fog-reintentar:active{transform:translateY(3px);box-shadow:0 1px 0 #20102c}
@keyframes fog-entra{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes fog-rebote{0%{opacity:0;transform:scale(.3) rotate(-12deg)}60%{opacity:1;transform:scale(1.08) rotate(3deg)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#fog-splash *{animation:none!important;opacity:1!important}#fog-splash{transition:none}}`;

  const movimiento = typeof window !== 'undefined' && window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const quieto = () => !!(movimiento && movimiento.matches);
  // los errores que no son del juego no paran la carga: los de otro origen llegan sin datos («Script error.») y el de ResizeObserver es un aviso del navegador
  const AJENOS = /^(Script error\.?|ResizeObserver loop)/;

  function monta() {
    estilo = document.createElement('style'); estilo.textContent = CSS;
    caja = document.createElement('div'); caja.id = 'fog-splash'; caja.setAttribute('role', 'progressbar'); caja.setAttribute('aria-label', 'Fans Of Games');
    caja.setAttribute('aria-valuemin', '0'); caja.setAttribute('aria-valuemax', '100');
    const hoy = new Date(), zona = Intl.DateTimeFormat().resolvedOptions().timeZone;   // el logo de la estación, por fecha y hemisferio (ADR 252)
    caja.innerHTML = SPLASH_LOGO(R.temporada(hoy.getMonth(), hoy.getDate(), zona)) + '<div class="fog-barra"><div class="fog-relleno"></div></div><p class="fog-aviso" aria-live="polite"></p><p class="fog-archivo"></p>';
    document.documentElement.append(estilo, caja);
    relleno = caja.querySelector('.fog-relleno'); avisoEl = caja.querySelector('.fog-aviso');
    preparaFundido(caja.querySelector('.fog-temporada'));
  }

  // el FOG de la estación funde sobre el oficial cuando ha llegado su icono y ha acabado el rebote del oficial; la splash espera a que
  // termine (ADR 252). Si el icono no llega, se queda el oficial. Con «reducir movimiento», el CSS lo enseña ya, sin fundido.
  const REBOTE_MS = 600, FUNDIDO_MS = 700;
  function preparaFundido(img) {
    if (!img || quieto()) return;
    const t0 = performance.now();
    img.addEventListener('load', () => {
      estado.fundiendo = true;
      setTimeout(() => {
        img.classList.add('fog-funde');
        setTimeout(() => { estado.fundiendo = false; }, FUNDIDO_MS);
      }, Math.max(0, REBOTE_MS - (performance.now() - t0)));
    }, { once: true });
  }

  // el aviso bajo la barra y, si hace falta, el botón de reintentar (recarga la página)
  function pintaAviso(clave) {
    const texto = clave ? T(AVISOS[clave]) : '';   // se compara el texto ya traducido: si el idioma llega después, se vuelve a pintar
    if (avisoEl.textContent === texto && avisoEl.dataset.clave === (clave || '')) return;
    avisoEl.dataset.clave = clave || ''; avisoEl.textContent = texto;
    caja.querySelector('.fog-archivo').textContent = clave === 'error' || clave === 'sin-red' ? estado.archivo : '';
    let b = caja.querySelector('.fog-reintentar');
    if (clave && !b) { b = document.createElement('button'); b.type = 'button'; b.className = 'fog-reintentar'; b.addEventListener('click', () => location.reload()); caja.appendChild(b); }
    if (b) { b.textContent = T('Reintentar'); b.hidden = !clave; }
    caja.classList.toggle('fog-parada', !!estado.error);
  }

  function vete() {
    ido = true; caja.classList.add('fog-fuera');
    setTimeout(() => { caja.remove(); estilo.remove(); }, quieto() ? 0 : 300);
    corre();
  }
  function corre() { while (alIrseFns.length) { const fn = alIrseFns.shift(); try { fn(); } catch (e) { setTimeout(() => { throw e; }); } } }   // un fallo del juego no para a los demás: sale a la consola y a errores.js

  // cada cuadro: la barra persigue lo real (y entre señales se arrastra), el aviso según el tiempo o el error, y se va cuando toca
  function cuadro(t0, antes) {
    return ahora => {
      if (ido) return;
      const real = R.real(estado), dt = Math.min(0.1, (ahora - antes) / 1000);
      dibujado = R.avanza(dibujado, { real, tope: R.tope(estado), dt, quieto: quieto(), parado: estado.error });
      pintaBarra();
      pintaAviso(R.aviso({ ms: ahora - t0, error: estado.error, enLinea: navigator.onLine }));
      if (R.seVa(estado) && dibujado >= 1) vete(); else requestAnimationFrame(cuadro(t0, ahora));
    };
  }

  function pintaBarra() {
    relleno.style.transform = 'scaleX(' + dibujado.toFixed(4) + ')';
    const p = Math.round(dibujado * 100); if (p !== porciento) { porciento = p; caja.setAttribute('aria-valuenow', String(p)); }
  }

  // un error al ejecutar el código del juego mientras carga también para la carga (un archivo que no llega lo avisa nucleo.js con falla)
  function alFallarCodigo(ev) {
    if (ido || !ev || !ev.message || AJENOS.test(ev.message)) return;
    falla(((ev.filename || '').split('/').pop() || '?') + ':' + (ev.lineno || 0) + ' · ' + ev.message);
  }
  function falla(archivo) { if (ido) return; estado.error = true; if (!estado.archivo) estado.archivo = String(archivo || '').split('?')[0].split('/').slice(-2).join('/'); }

  function inicia() {
    const enJuego = R.enJuego(location.pathname, document.documentElement.hasAttribute('data-no-es-juego'));
    const forzada = /[?&]splash=1\b/.test(location.search);
    if (!enJuego || !R.sale({ automatizado: !!navigator.webdriver, forzada })) { ido = true; return; }
    monta();
    window.addEventListener('error', alFallarCodigo);
    const t0 = performance.now(); requestAnimationFrame(cuadro(t0, t0));
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') inicia();
  return {
    get visible() { return !ido; },
    pide() { estado.pedidos++; }, llega() { estado.llegados++; }, falla, todoPedido() { estado.todoPedido = true; },
    esperaListo() { estado.esperaListo = true; }, listo() { estado.listo = true; },
    cargada() { estado.cargada = true; },   // nucleo.js: la página y todo su código han cargado (el load solo ya no basta, ADR 093)
    // fn corre cuando la splash se va (si ya se fue o no salió, ahora mismo): aquí arranca la intro de cada juego
    alIrse(fn) { if (ido) fn(); else alIrseFns.push(fn); },
  };
})();
if (typeof module !== 'undefined') module.exports = SPLASH;

;
// Fans Of · PUERTA_CARGA, la puerta de carga (ADR 093): las hojas de estilo se piden sin bloquear el primer pintado, así que la splash sale
// al momento, y el código del juego espera detrás de la puerta a que hayan llegado todas las hojas y la letra (si no, sus dibujos de canvas
// se guardarían con la letra de repuesto). También dice cuándo ha CARGADO todo (la página y todo el código pedido): el load de la ventana
// ya puede llegar antes que el código del juego, así que lo que colgaba de él cuelga de alCargar. nucleo.js la escribe tras la splash y la
// usa en estilos(), fuentes() y codigo(); es tan imprescindible como nucleo.js (la splash, en cambio, es opcional).
// Sin splash (navegador automatizado), un velo tapa la página hasta que se abre. Guía: docs/guia/core/splash.md.
'use strict';
const PUERTA_CARGA = (() => {
  const LETRA_MAX_MS = 5000;   // la letra que no llega en 5 s no retiene más el juego: sale con la de repuesto (antes de esto nunca lo retenía)
  const PAUSAS_REINTENTO_MS = [500, 1500];   // un archivo que falla se pide otra vez tras cada pausa (un 503 suelto de Pages) antes de dar error
  const VELO_MAX_MS = 10000;   // sin splash, el velo no tapa más de 10 s pase lo que pase (una hoja colgada no deja la página en blanco)

  // ¿se puede abrir? Cuando ya no se pedirán más hojas (cerrada: el juego ya dio su lista) y todas han llegado o fallado.
  const sePuedeAbrir = ({ pedidas, hechas, cerrada }) => !!cerrada && hechas >= pedidas;
  // ¿ha cargado todo? El load de la ventana, todo el código ya pedido (todoCodigo) y ninguno pendiente.
  const acabada = ({ ventana, todoCodigo, pendientes }) => !!ventana && !!todoCodigo && pendientes <= 0;
  // ¿ha corrido ya todo el código? La página leída entera (dom) y todo el código pedido ya ejecutado, sin esperar al load de la ventana
  // (las imágenes): es lo que le basta al velo de idioma de una página sin splash para traducir y destaparse (ADR 259).
  const codigoCorrido = ({ dom, todoCodigo, pendientes }) => !!dom && !!todoCodigo && pendientes <= 0;
  // ¿hay que esperar a esta cara de letra? Solo a las que traen la letra latina básica (U+0-FF) o no dicen rango: las fuentes de Google
  // traen también cirílico, griego o devanagari, que no usamos y pesan.
  const caraLatina = rango => !rango || /(^|,)\s*U\+0+-(0*FF|10FFFF)\s*(,|$)/i.test(String(rango));
  // la URL del reintento n: distinta de la anterior, para que no salga de la caché con el fallo
  const conReintento = (url, n) => url + (String(url).includes('?') ? '&' : '?') + 'reintento=' + n;
  // corre cada función de la lista, en orden; un fallo no para a las demás (sale a la consola y a errores.js)
  const corre = lista => { while (lista.length) { const fn = lista.shift(); try { fn(); } catch (e) { setTimeout(() => { throw e; }); } } };

  const estado = { pedidas: 0, hechas: 0, cerrada: false, abierta: false, letra: false };
  const fin = { ventana: false, dom: false, todoCodigo: false, pendientes: 0, hecho: false, corrido: false };
  const esperan = [], alAcabar = [], alCorrer = [];
  let avisos = { llega() {}, falla() {}, cargada() {} }, velo = false;
  const hayDom = typeof document !== 'undefined';
  const conPreload = (() => { try { return hayDom && document.createElement('link').relList.supports('preload'); } catch (e) { return false; } })();
  const conSplash = () => typeof SPLASH !== 'undefined' && SPLASH.visible;
  const quitaVelo = () => { const v = hayDom && document.getElementById('puerta-velo'); if (v) v.remove(); };

  // una hoja, escrita en la cabecera (se llama mientras se lee la página). Con «preload» el navegador la baja sin esperarla para pintar;
  // al llegar pasa a hoja de verdad (en su sitio, así que el orden de la cascada no cambia) y avisa otra vez cuando ya se aplica.
  // Un navegador sin «preload» la recibe como siempre (bloqueando el pintado): va más lento, pero igual.
  // opcional: si no llega, el juego sigue sin ella y la splash no avisa (la fuente de Google sin red: sale la letra de repuesto)
  function hoja(href, opcional = false) {
    estado.pedidas++;
    if (!velo && !conSplash()) { document.write('<style id="puerta-velo">body{visibility:hidden!important}</style>'); velo = true; setTimeout(quitaVelo, VELO_MAX_MS); }
    const ev = 'onload="PUERTA_CARGA.carga(this)" onerror="PUERTA_CARGA.falla(this)"' + (opcional ? ' data-opcional="1"' : '') + ` data-original="${href}"`;
    document.write(conPreload ? `<link rel="preload" as="style" href="${href}" ${ev}>` : `<link rel="stylesheet" href="${href}" ${ev}>`);
  }
  function carga(l) { if (l.rel === 'preload') { l.rel = 'stylesheet'; return; } hecha(); avisos.llega(); }
  // Un fallo no es el final: si la hoja no es opcional y quedan reintentos, tras la pausa se pide otra vez con otra URL (un <link> nuevo, justo
  // después del fallido para no cambiar la cascada) y ni se cuenta ni se avisa a la splash hasta el último intento.
  function falla(l) {
    const ds = l.dataset || {}, intento = Number(ds.intento) || 0;
    if (!ds.opcional && intento < PAUSAS_REINTENTO_MS.length && typeof l.after === 'function') { reintenta(l, intento); return; }
    hecha(); const href = ds.original || l.href;   // el archivo, sin el «reintento=n»
    if (ds.opcional) { console.error('No se ha podido cargar ' + href); avisos.llega(); } else avisos.falla(href);
  }
  function reintenta(l, intento) {
    const original = l.dataset.original || l.href;
    setTimeout(() => {
      const n = (l.ownerDocument || document).createElement('link');
      n.rel = conPreload ? 'preload' : 'stylesheet'; if (conPreload) n.as = 'style';
      n.href = conReintento(original, intento + 1);
      n.dataset.intento = String(intento + 1); n.dataset.original = original;
      n.onload = () => carga(n); n.onerror = () => falla(n);
      l.after(n); l.remove();
    }, PAUSAS_REINTENTO_MS[intento]);
  }
  function hecha() { estado.hechas++; intenta(); }

  function intenta() {
    if (estado.abierta || estado.letra || !sePuedeAbrir(estado)) return;
    estado.letra = true; letra().then(abre);
  }
  // la letra: cada cara latina declarada en las hojas ya aplicadas, con un tope. Una que falle no para el juego (sale con la de repuesto).
  // Si ninguna hoja pasó por la puerta (las páginas de la web), no hay nada que esperar.
  function letra() {
    if (!hayDom || !document.fonts || !estado.pedidas) return Promise.resolve();
    const caras = [...document.fonts].filter(c => caraLatina(c.unicodeRange)).map(c => c.load().catch(() => null));
    return Promise.race([Promise.all(caras), new Promise(r => setTimeout(r, LETRA_MAX_MS))]);
  }
  function abre() { estado.abierta = true; quitaVelo(); corre(esperan); }

  // el código: nucleo.js cuenta cada archivo que pide y que llega (o falla); con todo pedido, la puerta puede abrirse y la carga acabar
  function codigoPide() { fin.pendientes++; }
  function codigoHecho() { fin.pendientes--; mira(); }
  function todoPedido() { fin.todoCodigo = true; estado.cerrada = true; intenta(); mira(); }
  function mira() {
    if (!fin.corrido && codigoCorrido(fin)) { fin.corrido = true; corre(alCorrer); }
    if (fin.hecho || !acabada(fin)) return; fin.hecho = true; avisos.cargada(); corre(alAcabar);
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { fin.ventana = fin.dom = true; mira(); }, { once: true });
  if (hayDom) { if (document.readyState !== 'loading') fin.dom = true; else document.addEventListener('DOMContentLoaded', () => { fin.dom = true; mira(); }, { once: true }); }

  return {
    hoja, carga, falla, conReintento, PAUSAS_REINTENTO_MS, codigoPide, codigoHecho, todoPedido,
    avisa(a) { avisos = Object.assign({ llega() {}, falla() {}, cargada() {} }, a); },   // nucleo.js: cómo avisar a la splash
    // fn corre cuando la puerta se abre (si ya está abierta, ahora mismo), en el orden en que se piden
    alAbrir(fn) { if (estado.abierta) fn(); else esperan.push(fn); },
    // fn corre cuando ha cargado todo (si ya cargó, en el siguiente turno)
    alCargar(fn) { if (fin.hecho) setTimeout(fn, 0); else alAcabar.push(fn); },
    // fn corre cuando ha corrido todo el código pedido y la página está leída, sin esperar a sus imágenes (si ya pasó, en el siguiente turno)
    alCodigo(fn) { if (fin.corrido) setTimeout(fn, 0); else alCorrer.push(fn); },
    get abierta() { return estado.abierta; },
    sePuedeAbrir, acabada, codigoCorrido, caraLatina, LETRA_MAX_MS,
  };
})();
if (typeof module !== 'undefined') module.exports = PUERTA_CARGA;

;
// Fans Of · NÚCLEO · las listas: qué archivos de core carga cada tipo de juego y en qué orden, los diccionarios de lo común por idioma y las
// hojas de las pantallas comunes. Solo datos. Una pieza de nucleo.js (tarea #28). Un archivo nuevo de core se apunta aquí (COMUN o LIGERO).
// La lee también herramientas/idioma_claves.py (LIGERO).
'use strict';
(() => {
  const DICCIONARIOS = { en: ['idioma/en-serie-1.js', 'idioma/en-serie-2.js', 'idioma/en-serie-3.js', 'idioma/en-pantallas-1.js', 'idioma/en-pantallas-2.js', 'idioma/en-pantallas-3.js', 'idioma/en-pantallas-4.js', 'idioma/en-pantallas-5.js', 'idioma/en-plantillas.js', 'idioma/en-plantillas-2.js', 'idioma/en-extra.js', 'idioma/en-cuenta.js', 'idioma/en-monedas.js', 'idioma/en-pases.js', 'idioma/en-salon.js', 'idioma/en-frases.js', 'idioma/en-feedback.js', 'idioma/en-tienda-gemas.js', 'idioma/en-amigos.js', 'idioma/en-desarrollo.js'],
    pt: ['idioma/pt-ligero.js'], fr: ['idioma/fr-ligero.js'], de: ['idioma/de-ligero.js'], it: ['idioma/it-ligero.js'] };   // los de lo común, por idioma; cada juego añade los suyos en juego({ idioma: { en: [...], pt: [...] } }). De momento solo el inglés cubre todo lo común: los demás idiomas llevan lo que usan los juegos ligeros (*-ligero.js) y un juego solo los ofrece si tiene su diccionario

  // LO COMÚN, en el orden en que se carga. Un archivo nuevo de core se apunta aquí y lo reciben todos los juegos.
  const COMUN = [
    'js/sistema/utiles.js',        // utilidades: no dependen de nada
    'js/sistema/toque-fantasma.js', // el clic que cae en una ventana recién abierta bajo el dedo no cuenta (ADR 286)
    'js/sistema/red-tope.js',      // el tope de 15 s de toda llamada al servidor (RED_TOPE, ADR 418); antes de flags y de la cuenta
    'js/sistema/flags.js',         // flags remotos (abrir/cerrar cosas desde la base de datos), mantenimiento y versión mínima
    'js/sistema/flotantes-reglas.js', // las reglas puras de los botones fijos que se mueven a un borde (FLOTANTES_REGLAS, ADR 217)
    'js/sistema/flotantes.js',     // los botones fijos de core (DEV, comentarios, PROTOTIPO, versión de la alfa, fps) se mueven a cualquier borde (FLOTANTES, ADR 217); antes de todos ellos
    'js/sistema/directo.js',       // el modo directo: esconde lo de desarrollo para grabar o emitir (interruptor en Opciones)
    'js/sistema/sonido.js',        // el altavoz, los efectos y el motor de música
    'js/sistema/sonido-archivos.js', // los efectos grabados en archivo (SONIDO_ARCHIVO), con el de código de repuesto (ADR 077)
    'js/serie/config.js',          // la serie: constantes y CFG (las cartas, unidades, tipos y roles los añade cada facción)
    'js/serie/facciones/animales.js', 'js/serie/facciones/nomuertos.js', 'js/serie/facciones/streamers.js', 'js/serie/facciones/heroes.js', 'js/serie/facciones/ciber.js', 'js/serie/facciones/memes.js', 'js/serie/facciones/gamer.js', 'js/serie/facciones/olvidados.js', 'js/serie/facciones/pop.js', 'js/serie/facciones/microblizz.js', 'js/serie/facciones/phony.js',
    'js/serie/facciones/cierre.js', // lo que se calcula con todas las cartas ya puestas
    'js/serie/arte/base.js',        //           las ayudas de dibujo y ART y BOX vacíos
    'js/serie/arte/animales.js', 'js/serie/arte/nomuertos.js', 'js/serie/arte/streamers.js', 'js/serie/arte/heroes.js', 'js/serie/arte/ciber.js', 'js/serie/arte/memes.js', 'js/serie/arte/gamer.js', 'js/serie/arte/olvidados.js', 'js/serie/arte/pop.js', 'js/serie/arte/microblizz.js', 'js/serie/arte/phony.js',
    'js/serie/arte/sprites.js',     //           las cajas, buildSprites y drawVector (después de todos los dibujos)
    'js/serie/arte/fondos.js',      //           el campo y los colores de cada facción
    'js/serie/canciones.js',       //           las canciones
    'js/serie/frases.js',          //           frases de humor comunes
    'js/serie/iconos.js',          //           iconos y colores
    'js/serie/catalogo.js',        //           qué habilidades y objetos existen
    'js/serie/miniaturas.js', 'js/serie/miniaturas-armas.js', 'js/serie/miniaturas-cabeza-y-accesorios.js',   // los dibujos de sus miniaturas
    'js/sistema/progreso.js',      // economía, catálogo de cada juego, calidades, tienda y partida guardada
    'js/sistema/economia.js',      // el oro, las gemas y las entradas pasan siempre por ECO
    'js/sistema/puerta-adultos.js',   // la pregunta para adultos antes de pagar con dinero real (tarea #178, ADR 166); antes de monedas.js
    'js/sistema/monedas.js',       // las dos monedas de todo juego, ganada y comprada (nombres, iconos, ratio y el puente ganada → comprada; PLAN-MONEDAS.md)
    'js/sistema/desarrollo-grupos.js', // la pestaña «Este juego» del panel DEV en grupos plegables, con atajos y buscador (DEV_GRUPOS, tarea 503)
    'js/sistema/probador.js',     // la cuenta de probador (rol alfa, ADR 146): comprar sin pagar, sumarse moneda y resetear la cuenta (PROBADOR); antes de cuenta.js
    'js/sistema/probador-partida.js',   // qué queda de la partida de core al resetear una cuenta de probador (PROBADOR_PARTIDA) y su gancho
    'js/cuenta/invitado-prueba.js', // el interruptor «Ver como invitado» del panel DEV (ADR 227); antes de cuenta.js
    'js/cuenta/dominio/eleccion.js', // la ventana «¿QUÉ PARTIDA QUIERES?»: comparar partidas y recordar lo elegido (tarea 408); antes de cuenta.js
    'js/cuenta/dominio/sincronia.js', // cuándo avanzar a la partida de la nube sin preguntar y de qué cuenta es la de aquí (tarea 740, ADR 385); antes de cuenta.js
    'js/cuenta/dominio/nombre.js', 'js/cuenta/aplicacion/nombre-casos.js',   // el nombre de la cuenta: sus reglas, su espera de 7 días y el caso de uso de cambiarlo (CUENTA_NOMBRE, tareas 782 y 787); antes de cuenta.js
    'js/cuenta/adaptadores/cuenta-almacen.js', 'js/cuenta/adaptadores/cuenta-ventana.js', 'js/cuenta/adaptadores/cuenta-duena.js', 'js/cuenta/adaptadores/cuenta-sesion.js', 'js/cuenta/adaptadores/cuenta-entrada.js',   // los trozos de cuenta.js: la partida de aquí, sus ventanas, de quién es y la sesión
    'js/sistema/cuenta.js',       // la partida también en la nube: cuenta de invitado, subir y bajar
    'js/cuenta/dominio/roles.js', 'js/cuenta/aplicacion/roles-casos.js', 'js/cuenta/adaptadores/roles-servidor.js', 'js/cuenta/adaptadores/roles-almacen.js',   // los roles de la cuenta (ADR 097): dominio, casos de uso y adaptadores
    'js/cuenta/roles.js',         //           su composición (CUENTA.roles), ya con CUENTA cargada
    'js/cuenta/nombre.js',        //           la composición del cambio de nombre (CUENTA_NOMBRE_CASOS.sesion), ya con CUENTA cargada
    'js/sistema/hora.js',         // la hora del servidor para los temporizadores (HORA.ahora)
    'js/sistema/cola.js',         // la cola sin conexión: lo que se manda al servidor cuando hay red (COLA.crea)
    'js/sistema/pagos.js',         // compras con dinero real dentro de la app de Android (Google Play Billing); en la web no hace nada
    'js/sistema/pagos-web.js',     // compras con euros en la web, con Paddle (tras el grifo pago-web): lo entrega el mismo servidor
    'js/sistema/compartir.js',     // el menú de compartir de Android dentro de la app (appCompartir); en la web no hace nada
    'js/sistema/alfa-puerta-reglas.js',   // las reglas de la puerta de probadores: adónde va quien no puede jugar la alfa (ADR 441); antes de alfa.js
    'js/sistema/alfa.js',         // solo en /alfa/: la franja «ALFA» y la puerta de probadores
    'js/sistema/economia-sombra.js', // modo sombra: el servidor apunta lo que se gana y se gasta, para compararlo (PLAN-CUENTAS, fase 1)
    'js/sistema/pantallas.js',     // lo que usan todas las pantallas: cambiar de una a otra, cartera, niveles, avisos
    'js/sistema/coleccion.js',     // colección: las cartas y lo que llevan puesto
    'js/sistema/biblioteca.js',    // biblioteca: galería de habilidades y objetos
    'js/sistema/inventario.js',    // inventario: las copias de habilidades y objetos
    'js/sistema/gachapon.js',      // gashapón
    'js/sistema/gachapon-gratis.js', // gashapón: la tirada gratis cada 2 horas, con cuenta atrás
    'js/sistema/gachapon-anim.js', // gashapón: la animación al tirar y el marco de las máquinas animadas
    'js/sistema/gachapon-clasica.js', // gashapón: la máquina clásica animada (bolas, manivela, trampilla)
    'js/sistema/gachapon-garra.js', // gashapón: la máquina de gancho (Cartas de Rumble, CASA de Rouflage)
    'js/sistema/probabilidades.js', // tablas de probabilidades del gashapón (las enseña la tienda)
    'js/sistema/tienda.js',        // tienda
    'js/sistema/horas-extra.js', 'js/sistema/horas-extra-escena.js',   // horas extra: el minijuego del menú
    'js/sistema/idioma-banderas.js', // el selector de idioma de Opciones
    'js/sistema/opciones.js',      // opciones comunes (música del menú, versión) e instalar como app
    'js/sistema/volumen.js',        // el volumen de efectos y música por separado (VOLUMEN.crear): lo que piden volGeneral() y volMusica()
    'js/sistema/horizontal.js',     // los juegos con el móvil tumbado: ¿está de pie?, y pantalla completa fijada en horizontal con un toque (ADR 133)
    'js/sistema/opciones-comunes.js', // el componente de la pantalla de Opciones: filas ya hechas (volumen, interruptor, idioma, cuenta, novedades, instalar, versión)
    'js/sistema/cuenta-pantalla.js', // la fila «Cuenta» de Opciones (guardar con email, entrar, cerrar sesión, borrar)
    'js/sistema/codigos.js',       // los códigos regalo: limpiar, canjear y los códigos vivos de la cuenta (CODIGOS, tarea 118, ADR 380); cada juego pinta su ventana
    'js/sistema/datos-partida.js', // el interruptor «Datos de partida anónimos» (DATOS.activo()): lo miran las funciones que mandan datos
    'js/sistema/ahorro.js',        // el interruptor «Ahorro de batería» (AHORRO.activo(), AHORRO.densidad(dpr); avisa con fire('ahorro')): cada juego decide qué baja (ADR 218)
    'js/sistema/inclinacion-reglas.js', 'js/sistema/inclinacion.js',   // cuánto inclinas el móvil (INCLINACION.valor(), su interruptor en Opciones; ADR 320)
    'js/sistema/energia.js',       // la energía del PvP y la energía ilimitada (el servidor manda; apagada no se ve)
    'js/sistema/etiqueta-prototipo.js', // la etiqueta «PROTOTIPO» del borde izquierdo, que lleva a votar en la ficha (ADR 106)
    'js/sistema/feedback-reglas.js', // las reglas de los topes del feedback y de la oferta de beta tester (ADR 106)
    'js/sistema/feedback.js',      // la pestaña de feedback (ideas, fallos y opiniones, con permiso de contacto por email)
    'js/sistema/rendimiento.js',   // contador de fps y envío anónimo de rendimiento (lo activa cada juego)
    'js/sistema/presencia.js',     // el pulso anónimo cada minuto (conectados, jugadores por día, retención) tras el flag «presencia»; arranca solo
    'js/sistema/visitas.js',       // suma 1 al contador anónimo de juegos abiertos y de dónde vienen (ADR 447); arranca solo
    'js/sistema/atras.js',         // el botón atrás del móvil le pregunta al juego (hook 'atras') en vez de sacarte de él (ADR 242)
    'js/sistema/actualizar.js',    // la versión nueva de Google Play sin salir del juego, en la app de Android (hook 'actualizacion-lista', tarea 729)
    'js/sistema/actualizar-dev.js', // su diagnóstico en el panel DEV: versión de la app y qué respondió Google (tarea 777)
    'js/sistema/caja-negra.js',     // la lista de los últimos sucesos (pantallas, toques, habilidades, errores) para los reportes
    'js/sistema/captura-pantalla.js', // la foto de lo que ve el jugador (la página entera, con core/js/vendor/modern-screenshot.js pedida al usarse) para el reporte de prueba
    'js/sistema/nota-voz-reglas.js', 'js/sistema/nota-voz.js',   // la nota de voz del reporte de prueba (tarea 1053); antes de reporte-prueba.js
    'js/sistema/reporte-prueba.js', // botón «!» solo para cuentas admin (todos los juegos): reportar una situación con nota, datos del juego y captura (REPORTE.activar)
    'js/sistema/telemetria.js',    // el progreso anónimo de una partida, en lotes (lo configura cada juego; respeta DATOS.activo())
    'js/sistema/tramos.js',        // cómo acaba cada intento de un tramo y los «raros», por una cola propia de TELEMETRIA (ADR 289)
    'js/sistema/errores.js',       // apunta en el servidor los fallos de código y los errores del servidor, para encontrarlos después
    'js/sistema/cierres.js',       // en la app de Android, apunta en Errores (tipo «cierre») si la vez anterior se cerró sola (tarea 771)
    'js/sistema/juegos-portada.js',  // cómo sale cada juego tras los cambios de /gestion → Juegos (regla pura, ADR 203)
    'js/sistema/juegos-portada-datos.js',  // esos cambios (tabla juego_portada), guardados en el navegador
    'js/sistema/promo-reglas.js',  // a quién enseña nuestro anuncio: todos los vivos, más a menudo los más votados (ADR 109)
    'js/sistema/promo-juegos.js',  // la miniatura de otro de nuestros juegos en los anuncios de prueba
    'js/sistema/anuncios.js',      // la capa común de anuncios con premio: AdMob en la app, H5 Games Ads en la web y el nuestro de reserva (tras el flag «anuncios»)
    'js/sistema/energia-anuncio.js', // el botón «ver un anuncio y ganar caos primordial»
    'js/sistema/energia-premio.js',  // la celebración al ganar y recuperar el caos primordial gastado
    'js/sistema/pruebas.js',       // el modo pruebas de Opciones: todo al máximo, con copia para volver a tu partida
    'js/novedades.js',             // el informe de parches (la lista es de cada juego: su js/novedades.js)
  ];

  // LO LIGERO: lo mínimo para un juego con su propia partida y sus pantallas (ver core/js/sistema/ligero.js). Cuenta e idioma, nada de economía.
  const LIGERO = [
    'js/sistema/utiles.js', 'js/sistema/toque-fantasma.js', 'js/sistema/red-tope.js', 'js/sistema/flags.js', 'js/sistema/sonido.js', 'js/sistema/sonido-archivos.js',   // toque-fantasma: ADR 286
    'js/sistema/flotantes-reglas.js', 'js/sistema/flotantes.js', 'js/sistema/directo.js',   // los botones fijos de core se mueven a cualquier borde (ADR 217); antes de todos ellos
    'js/sistema/ligero.js',        // SAVE_KEY y, si el juego no las tiene, la ventana de confirmación y el aviso
    'js/sistema/puerta-adultos.js',   // la pregunta para adultos antes de pagar con dinero real (tarea #178, ADR 166); antes de monedas.js
    'js/sistema/monedas.js',       // las dos monedas (el juego pone AJUSTES.monedas.leer/escribir)
    'js/sistema/desarrollo-grupos.js', // la pestaña «Este juego» del panel DEV en grupos plegables, con atajos y buscador (DEV_GRUPOS, tarea 503)
    'js/sistema/probador.js',      // la cuenta de probador (rol alfa, ADR 146): comprar sin pagar, sumarse moneda y resetear la cuenta (PROBADOR); antes de cuenta.js
    'js/cuenta/invitado-prueba.js', // el interruptor «Ver como invitado» del panel DEV (ADR 227); antes de cuenta.js
    'js/cuenta/dominio/eleccion.js', // la ventana «¿QUÉ PARTIDA QUIERES?»: comparar partidas y recordar lo elegido (tarea 408); antes de cuenta.js
    'js/cuenta/dominio/sincronia.js', // cuándo avanzar a la partida de la nube sin preguntar y de qué cuenta es la de aquí (tarea 740, ADR 385); antes de cuenta.js
    'js/cuenta/dominio/nombre.js', 'js/cuenta/aplicacion/nombre-casos.js',   // el nombre de la cuenta: sus reglas, su espera de 7 días y el caso de uso de cambiarlo (CUENTA_NOMBRE, tareas 782 y 787)
    'js/cuenta/adaptadores/cuenta-almacen.js', 'js/cuenta/adaptadores/cuenta-ventana.js', 'js/cuenta/adaptadores/cuenta-duena.js', 'js/cuenta/adaptadores/cuenta-sesion.js', 'js/cuenta/adaptadores/cuenta-entrada.js',   // los trozos de cuenta.js: la partida de aquí, sus ventanas, de quién es y la sesión
    'js/sistema/cuenta.js',        // la partida en la nube
    'js/cuenta/dominio/roles.js', 'js/cuenta/aplicacion/roles-casos.js', 'js/cuenta/adaptadores/roles-servidor.js', 'js/cuenta/adaptadores/roles-almacen.js',   // los roles de la cuenta (ADR 097)
    'js/cuenta/roles.js',          //           su composición (CUENTA.roles)
    'js/cuenta/nombre.js',        //           la composición del cambio de nombre (CUENTA_NOMBRE_CASOS.sesion), ya con CUENTA cargada
    'js/sistema/hora.js',          // la hora del servidor para los temporizadores (HORA.ahora)
    'js/sistema/cola.js',          // la cola sin conexión: lo que se manda al servidor cuando hay red (COLA.crea)
    'js/sistema/pagos.js',         // compras con dinero real en la app de Android (Google Play Billing): lo entrega el servidor (productos.entrega = el juego)
    'js/sistema/pagos-web.js',     // compras con euros en la web, con Paddle (tras el grifo pago-web)
    'js/sistema/compartir.js',     // el menú de compartir de Android dentro de la app (appCompartir); en la web no hace nada
    'js/sistema/derechos.js',      // lo que la cuenta tiene comprado para siempre en un juego ligero, con copia en el navegador (DERECHOS.crea)
    'js/sistema/alfa-puerta-reglas.js',   // las reglas de la puerta de probadores: adónde va quien no puede jugar la alfa (ADR 441); antes de alfa.js
    'js/sistema/alfa.js',          // solo en /alfa/: la franja «ALFA» y la puerta de probadores
    'js/sistema/idioma-banderas.js', // el selector de idioma
    'js/sistema/volumen.js',        // el volumen de efectos y música por separado (VOLUMEN.crear): lo que piden volGeneral() y volMusica()
    'js/sistema/horizontal.js',     // los juegos con el móvil tumbado: ¿está de pie?, y pantalla completa fijada en horizontal con un toque (ADR 133)
    'js/sistema/opciones-comunes.js', // el componente de la pantalla de Opciones: filas ya hechas (volumen, interruptor, idioma, cuenta, novedades, instalar, versión)
    'js/sistema/cuenta-pantalla.js', // la fila «Cuenta» (el juego la coloca en sus Opciones: window.filaCuenta)
    'js/sistema/codigos.js',       // los códigos regalo: limpiar, canjear y los códigos vivos de la cuenta (CODIGOS, tarea 118, ADR 380); cada juego pinta su ventana
    'js/sistema/datos-partida.js', // el interruptor «Datos de partida anónimos» (DATOS.activo(); window.filaDatos para colocarlo en Opciones)
    'js/sistema/ahorro.js',        // el interruptor «Ahorro de batería» (AHORRO.activo(), AHORRO.densidad(dpr); avisa con fire('ahorro')): cada juego decide qué baja (ADR 218)
    'js/sistema/inclinacion-reglas.js', 'js/sistema/inclinacion.js',   // cuánto inclinas el móvil (INCLINACION.valor(), su interruptor en Opciones; ADR 320)
    'js/sistema/energia.js',       // la energía del PvP (la pinta el juego donde quiera)
    'js/sistema/etiqueta-prototipo.js', // la etiqueta «PROTOTIPO» del borde izquierdo, que lleva a votar en la ficha (ADR 106)
    'js/sistema/feedback-reglas.js', // las reglas de los topes del feedback y de la oferta de beta tester (ADR 106)
    'js/sistema/feedback.js',      // la pestaña de feedback (ideas, fallos y opiniones, con permiso de contacto por email)
    'js/sistema/rendimiento.js',   // contador de fps y envío anónimo de rendimiento (lo activa cada juego)
    'js/sistema/presencia.js',     // el pulso anónimo cada minuto (conectados, jugadores por día, retención) tras el flag «presencia»; arranca solo
    'js/sistema/visitas.js',       // suma 1 al contador anónimo de juegos abiertos y de dónde vienen (ADR 447); arranca solo
    'js/sistema/atras.js',         // el botón atrás del móvil le pregunta al juego (hook 'atras') en vez de sacarte de él (ADR 242)
    'js/sistema/actualizar.js',    // la versión nueva de Google Play sin salir del juego, en la app de Android (hook 'actualizacion-lista', tarea 729)
    'js/sistema/actualizar-dev.js', // su diagnóstico en el panel DEV: versión de la app y qué respondió Google (tarea 777)
    'js/sistema/caja-negra.js',     // la lista de los últimos sucesos (pantallas, toques, habilidades, errores) para los reportes
    'js/sistema/captura-pantalla.js', // la foto de lo que ve el jugador (la página entera, con core/js/vendor/modern-screenshot.js pedida al usarse) para el reporte de prueba
    'js/sistema/nota-voz-reglas.js', 'js/sistema/nota-voz.js',   // la nota de voz del reporte de prueba (tarea 1053); antes de reporte-prueba.js
    'js/sistema/reporte-prueba.js', // botón «!» solo para cuentas admin (todos los juegos): reportar una situación con nota, datos del juego y captura (REPORTE.activar)
    'js/sistema/telemetria.js',    // el progreso anónimo de una partida, en lotes (lo configura cada juego; respeta DATOS.activo())
    'js/sistema/tramos.js',        // cómo acaba cada intento de un tramo y los «raros», por una cola propia de TELEMETRIA (ADR 289)
    'js/sistema/errores.js',       // apunta en el servidor los fallos de código y los errores del servidor, para encontrarlos después
    'js/sistema/cierres.js',       // en la app de Android, apunta en Errores (tipo «cierre») si la vez anterior se cerró sola (tarea 771)
    'js/sistema/juegos-portada.js',  // cómo sale cada juego tras los cambios de /gestion → Juegos (regla pura, ADR 203)
    'js/sistema/juegos-portada-datos.js',  // esos cambios (tabla juego_portada), guardados en el navegador
    'js/sistema/promo-reglas.js',  // a quién enseña nuestro anuncio: todos los vivos, más a menudo los más votados (ADR 109)
    'js/sistema/promo-juegos.js',  // la miniatura de otro de nuestros juegos en los anuncios de prueba
    'js/sistema/anuncios.js',      // la capa común de anuncios con premio: AdMob en la app, H5 Games Ads en la web y el nuestro de reserva (tras el flag «anuncios»)
    'js/sistema/medidor-anuncios.js', // las reglas del medidor de anuncios: niveles y multiplicadores de cada acción con anuncio (ADR 123)
    'js/sistema/medidor-anuncios-casos.js', // el caso de uso de una acción con anuncio, encima de ANUNCIOS.ver (MEDIDOR_ANUNCIOS.crea)
    'js/sistema/medidor-anuncios-pantalla.js', // la barra del medidor de anuncios (su hoja: core/css/medidor-anuncios.css)
    'js/sistema/medidor-anuncios-tienda.js', // la oferta «Sin anuncios» de la tienda de un juego (MEDIDOR_ANUNCIOS.creaTienda)
    'js/sistema/energia-anuncio.js', // el botón «ver un anuncio y ganar caos primordial»
    'js/sistema/energia-premio.js',  // la celebración al ganar y recuperar el caos primordial gastado
  ];

  // las pantallas comunes: un juego pide la primera y se cargan todas, en este orden
  const ESTILOS_COMUNES = ['../../core/css/menus.css', '../../core/css/menus-tienda.css', '../../core/css/menus-extra.css', '../../core/css/anuncio-propio.css', '../../core/css/menus-pases.css', '../../core/css/miniaturas.css', '../../core/css/tienda-gemas.css'];

  const listas = Object.freeze({ DICCIONARIOS: Object.freeze(DICCIONARIOS), COMUN: Object.freeze(COMUN), LIGERO: Object.freeze(LIGERO), ESTILOS_COMUNES: Object.freeze(ESTILOS_COMUNES) });
  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.listas = listas;
  if (typeof module !== 'undefined') module.exports = listas;
})();

;
// Fans Of · NÚCLEO · el cargador: pide las hojas, las fuentes y los archivos de código, los cuenta para la splash y los pasa por la puerta de
// carga (PUERTA_CARGA, ADR 093), y apunta todo lo pedido (es lo que se guarda para jugar sin conexión). Una pieza de nucleo.js (tarea #28):
// recibe el documento, la puerta y el aviso a la splash, así que se prueba en Node.
'use strict';
(() => {
  // documento: el document · puerta: PUERTA_CARGA · aSplash(orden, ...datos): avisar a la splash, si está · conV: añade el ?v= ·
  // estilosComunes: las hojas de las pantallas comunes · consola: console · espera(fn, ms): setTimeout (las pausas de los reintentos)
  function cargador({ documento, puerta, aSplash, conV, estilosComunes, consola, espera = setTimeout }) {
    const pedido = [];   // todo lo que carga la página: es lo que se guarda para jugar sin conexión
    // cada hoja y cada script que se pide avisa a la splash al llegar o al fallar (la barra de carga y el aviso de error)
    const carga = { pide: () => aSplash('pide'), llega: () => aSplash('llega'), falla(src) { consola.error('No se ha podido cargar ' + src); aSplash('falla', src); } };
    // la puerta de carga le avisa también cuando ha cargado todo: la página y todo el código pedido (el load solo ya no basta)
    const avisosPuerta = Object.assign({ cargada: () => aSplash('cargada') }, carga);
    const pideHoja = (h, opcional) => { pedido.push(conV(h)); carga.pide(); puerta.hoja(conV(h), opcional); };

    // Hojas de estilo, en el orden en que se dan. Se escriben en la cabecera, en su sitio, pero sin bloquear el pintado (la splash sale ya):
    // el código del juego no corre hasta que han llegado todas. La primera de las comunes trae todas, en su orden.
    function estilos(...hojas) {
      puerta.avisa(avisosPuerta);
      for (const h of hojas.flatMap(x => (x === estilosComunes[0] ? estilosComunes : [x]))) pideHoja(h, false);
    }
    // Las hojas de las fuentes, las de core/fuentes/ (ADR 092): como una hoja más, pero opcionales (si una falta, el juego sale con la letra
    // de repuesto).
    function fuentes(...hojas) {
      puerta.avisa(avisosPuerta);
      for (const h of hojas) pideHoja(h, true);
    }
    // El código sale a la página en el orden en que se pidió: la cola retiene a cada archivo hasta que la puerta se ha abierto y su preload ha
    // llegado (o se ha dado por perdido), así que uno que tarda o se reintenta no cambia el orden de ejecución.
    const cola = []; let abierta = false, registrada = false;
    function vuelca() { while (abierta && cola.length && cola[0].listo) documento.body.appendChild(cola.shift().s); }
    // Un archivo de código. Con async = false se ejecutan en el orden en que se piden, aunque lleguen desordenados. Se empieza a bajar ya
    // (preload) pero no se pone en la página hasta que se abre la puerta de carga: así arranca con sus hojas y su letra. Si el preload falla
    // (un 503 suelto), se pide otra vez hasta 2 veces con otra URL (?reintento=n); agotados, el script entra igual y su onerror avisa.
    // opcional: si no llega, el juego sigue (no para la splash) y no se reintenta; es lo que no hace falta para jugar (estadísticas, panel DEV)
    // Paquetes (ADR 276): un archivo puede estar en varios paquetes. `lote` pide una secuencia de código en orden y, donde un paquete encaja
    // ENTERO (su miembro 0 es el archivo que toca y sus miembros son justo los siguientes), pide el paquete y salta esos archivos; si no, suelto.
    // `dentro` guarda las direcciones que ya corren dentro de un paquete pedido: pedirlas otra vez no hace nada.
    const dentro = new Set();
    const absoluta = src => (typeof conV.absoluta === 'function' ? conV.absoluta(src) : src.split(/[?#]/)[0]);
    const paquetesDe = src => (typeof conV.paquete === 'function' ? conV.paquete(src) : []);
    // el paquete más largo que empieza en srcs[i] y coincide exactamente con srcs[i..i+total); null si ninguno
    function paqueteQueEncaja(srcs, i) {
      const encajan = paquetesDe(srcs[i]).filter(m => m.indice === 0 && i + m.total <= srcs.length && m.miembros.every((a, k) => absoluta(srcs[i + k]) === a));
      return encajan.reduce((mejor, m) => (!mejor || m.total > mejor.total ? m : mejor), null);
    }
    function lote(srcs, opcional = false) {
      for (let i = 0; i < srcs.length;) {
        const m = paqueteQueEncaja(srcs, i);
        if (m) { m.miembros.forEach(a => dentro.add(a)); pideScript(m.paquete, m.paquete, opcional); i += m.total; }
        else { codigo(srcs[i], opcional); i++; }
      }
    }
    // un archivo suelto: si ya corrió dentro de un paquete pedido no hace nada, y si no se pide suelto (nunca inicia un paquete)
    function codigo(src, opcional = false) { if (!dentro.has(absoluta(src))) pideScript(src, conV(src), opcional); }
    function pideScript(src, url, opcional) {
      const s = documento.createElement('script'), entrada = { s, listo: false };
      s.src = url; s.async = false;
      s.onload = () => { carga.llega(); puerta.codigoHecho(); };
      s.onerror = () => { if (!opcional) carga.falla(src); else { consola.error('No se ha podido cargar ' + src); carga.llega(); } puerta.codigoHecho(); };
      carga.pide(); pedido.push(url); puerta.codigoPide();
      if (!registrada) { registrada = true; puerta.alAbrir(() => { abierta = true; vuelca(); }); }
      cola.push(entrada);
      const sonda = puerta.abierta ? null : documento.createElement('link');
      if (!sonda || !(sonda.relList && sonda.relList.supports && sonda.relList.supports('preload'))) { entrada.listo = true; vuelca(); return; }
      const listo = () => { entrada.listo = true; vuelca(); };
      const pon = (l, u, n) => {
        l.rel = 'preload'; l.as = 'script'; l.href = u; l.onload = listo;
        l.onerror = () => (opcional || n >= puerta.PAUSAS_REINTENTO_MS.length ? listo() : espera(() => {
          const u2 = puerta.conReintento(url, n + 1); s.src = u2; if (l.remove) l.remove(); pon(documento.createElement('link'), u2, n + 1);
        }, puerta.PAUSAS_REINTENTO_MS[n]));
        documento.head.appendChild(l);
      };
      pon(sonda, url, 0);
    }
    // Un archivo de código que se pide cuando la página ya ha cargado (el panel DEV de quien tiene el rol «alfa», ADR 096): se pone en la página sin
    // pasar por la puerta ni contarse para la splash, que ya se ha ido. Opcional siempre: si no llega, solo se apunta en la consola.
    function codigoTardio(src) {
      if (dentro.has(absoluta(src))) return;   // ya está dentro de un paquete pedido
      const s = documento.createElement('script'); s.src = conV(src);
      s.onerror = () => consola.error('No se ha podido cargar ' + src);
      documento.body.appendChild(s);
    }
    // ya se ha pedido todo el código: la barra de la splash ya puede contarlo, la puerta puede abrirse (cuando lleguen las hojas)
    // y la carga puede darse por acabada
    function todoPedido() { aSplash('todoPedido'); puerta.avisa(avisosPuerta); puerta.todoPedido(); }

    return { pedido, carga, estilos, fuentes, codigo, lote, codigoTardio, todoPedido };
  }

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.cargador = cargador;
  if (typeof module !== 'undefined') module.exports = cargador;
})();

;
// Fans Of · NÚCLEO · instalar como app y jugar sin conexión: el manifest y el service worker (sw.js), que guarda todo lo que pidió la página.
// Solo en la web del juego: no en un archivo abierto a mano, ni dentro de otra página, ni en la alfa, ni en la app de Android (que ya lleva el juego dentro).
// Una pieza de nucleo.js (tarea #28): recibe la ventana, el documento y el navegador, así que se prueba en Node.
'use strict';
(() => {
  const ICONOS = ['img/icon-192.png', 'img/icon-512.png', 'img/icon-maskable.png'];

  function arriba(ventana) { try { return ventana.self === ventana.top; } catch (e) { return false; } }   // dentro de otra página (iframe) no
  const seguro = ubicacion => ubicacion.protocol === 'https:' || ubicacion.hostname === 'localhost';

  // ¿se puede ofrecer aquí? ventana: window · ubicacion: location · nativa, alfa: del entorno
  const puede = ({ ventana, ubicacion, nativa, alfa }) => arriba(ventana) && !nativa && !alfa && seguro(ubicacion);
  // lo que se guarda: la página, nucleo.js, el manifest, los iconos de core y todo lo pedido
  const aGuardar = ({ nucleoSrc, core, pedido }) => ['./', nucleoSrc, 'manifest.webmanifest'].concat(ICONOS.map(i => core + i), pedido);

  // ¿se registra el service worker común de huellas? Donde se puede estar arriba y seguro, no en la app, y solo si la página lleva alguna tabla (en la alfa también)
  const puedeHuellas = ({ ventana, ubicacion, nativa, hayTablas }) => !!hayTablas && arriba(ventana) && !nativa && seguro(ubicacion);
  // huellas-sw.js vive en la raíz de la web publicada: la carpeta padre de core/
  const swHuellas = core => new URL('..', core).href + 'huellas-sw.js';

  // registra({ nucleoSrc, core, pedido, conV }): pone el manifest y le pasa al service worker la lista que guardar
  function sinConexion({ ventana, ubicacion, documento, navegador, nativa, alfa }) {
    // La lista va con direcciones enteras: este service worker no vive en la carpeta de la página.
    // registra.huellas({ core, pedido, hayTablas }): sin manifest ni modo sin conexión; solo sirve lo que lleva ?h= (se filtra en el service worker)
    function huellas({ core, pedido, hayTablas }) {
      if (!puedeHuellas({ ventana, ubicacion, nativa, hayTablas })) return false;
      try {
        if ('serviceWorker' in navegador) navegador.serviceWorker.register(swHuellas(core)).then(() => navegador.serviceWorker.ready)
          .then(reg => { if (reg.active) reg.active.postMessage({ guardar: pedido.map(u => new URL(u, documento.baseURI || ubicacion.href).href) }); }).catch(() => { /* sin huellas en el service worker */ });
      } catch (e) { /* el navegador no lo permite aquí */ }
      return true;
    }
    registra.huellas = huellas;
    return registra;
    function registra({ nucleoSrc, core, pedido, conV }) {
      if (!puede({ ventana, ubicacion, nativa, alfa })) return false;
      const l = documento.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; documento.head.appendChild(l);
      const guardar = aGuardar({ nucleoSrc, core, pedido });
      try {
        if ('serviceWorker' in navegador) navegador.serviceWorker.register(conV('sw.js')).then(() => navegador.serviceWorker.ready)
          .then(reg => { if (reg.active) reg.active.postMessage({ guardar }); }).catch(() => { /* sin modo sin conexión */ });
      } catch (e) { /* el navegador no lo permite aquí */ }
      return true;
    }
  }
  sinConexion.puede = puede; sinConexion.puedeHuellas = puedeHuellas; sinConexion.swHuellas = swHuellas; sinConexion.aGuardar = aGuardar;

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.sinConexion = sinConexion;
  if (typeof module !== 'undefined') module.exports = sinConexion;
})();

;
// Fans Of · NÚCLEO · el panel DEV (ADR 096): decide cuándo se carga core/js/sistema/desarrollo.js. Una pieza de nucleo.js; recibe lo que usa (el entorno,
// los roles de la cuenta, cómo cargar y recargar), así que se prueba en Node.
// En la alfa y en el modo desarrollo sale siempre, como hasta ahora. En la release y en la app de Android sale solo si la cuenta tiene el rol «alfa»
// (CUENTA.roles, ADR 097): ya se sabe al acabar de cargar la página, porque lo recordado se lee del navegador sin preguntar a nadie. Si el servidor
// da el rol, el panel se carga en caliente; si lo quita, la página se recarga una vez. No abre ningún juego cerrado: eso es el modo desarrollo.
'use strict';
(() => {
  const ROL = 'alfa';

  // entorno: el de entorno.js · roles(): CUENTA.roles, o null si CUENTA aún no ha llegado · alCargar(fn): al acabar de cargar la página y su código ·
  // carga(enCola): pone desarrollo.js (enCola: entre lo que se pide junto a todo lo demás; si no, ya con la página cargada) · recarga() ·
  // espera(fn, ms) · consola: console
  function panelDev({ entorno, roles, alCargar, carga, recarga, espera, consola }) {
    const conRol = () => { const r = roles(); return !!(r && r.tiene(ROL)); };
    // ¿sale ahora el panel? Se pregunta en el momento: el rol puede llegar de fondo
    const sale = () => entorno.panelDev(conRol());

    // Pregunta de fondo al servidor lo que haga falta. Si la página salió sin panel y ahora hay rol, se carga el panel en caliente; si salió con
    // él y el rol se ha quitado, se recarga (el panel no se puede descargar) y solo si quedó guardado, porque si no, la página recargada saldría igual.
    // Quien tiene un «no» reciente no vuelve a preguntar en cada carga: cuesta una consulta al servidor por página.
    async function vigila(yaPuesto) {
      const r = roles();
      if (!r || (!yaPuesto && r.vigente())) return;
      const res = await r.refrescar([ROL]);
      if (!res.ok) return;   // sin red, sin cuenta o cambio de cuenta: se queda como está
      const hay = res.valor.roles.tiene(ROL);
      if (hay && !yaPuesto) carga(false);
      else if (!hay && yaPuesto && res.valor.guardado) recarga();
    }
    const alFondo = yaPuesto => vigila(yaPuesto).catch(e => consola.error('Panel DEV: ' + e.message));

    // Se llama una vez, cuando ya se ha pedido todo lo común
    function programa() {
      if (entorno.desarrollo || entorno.alfa) { carga(true); return; }
      alCargar(() => {
        const yaPuesto = conRol();
        if (yaPuesto) carga(false);
        if (yaPuesto) espera(() => alFondo(true), 5000); else alFondo(false);   // con el rol recordado se juega ya y se mira de fondo
      });
    }

    return Object.freeze({ sale, programa, vigila: alFondo });
  }

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.panelDev = panelDev;
  if (typeof module !== 'undefined') module.exports = panelDev;
})();
