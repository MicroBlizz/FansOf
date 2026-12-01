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
