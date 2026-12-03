// Fans Of · /gestion · MEDIR LA CARGA · dominio (tarea 499 del tablero): de lo que el medidor recoge al cargar una página en su pestaña
// (tiempos de la navegación, peticiones, primer pintado, cuándo se pudo usar y los fotogramas), el resumen que se enseña y el texto que se copia.
// Funciones PURAS: sin pantalla, sin red y sin reloj (todo entra como parámetro). Es el único global de la herramienta (el medidor y la vista
// cuelgan de él). Guía: docs/guia/herramientas/medir-carga.md.
'use strict';
const CARGA_MEDIDA = (() => {
  const TIRON_MS = 100;      // un fotograma de más de 100 ms se nota como un tirón
  const LENTAS = 5;          // cuántas peticiones lentas se enseñan
  const FALLOS = 8;          // cuántos fallos se enseñan con su nombre (el resto solo se cuenta)
  const ENTORNOS = Object.freeze(['produccion', 'alfa']);
  const NOMBRE_ENTORNO = Object.freeze({ produccion: 'producción', alfa: 'alfa' });

  // Una dirección legible: sin el origen, sin la consulta (?v=…) y sin el ancla
  function ruta(url, origen) {
    const r = String(url || '').split(/[?#]/)[0];
    return origen && r.startsWith(origen) ? r.slice(origen.length) : r;
  }

  // Las raíces de la web desde la dirección de esta página (…/[alfa/]gestion/carga/). En local no hay alfa aparte: null.
  function raices(pathname, local) {
    const base = String(pathname || '/').replace(/(?:alfa\/)?gestion\/carga\/[^/]*$/, '');
    return { produccion: base, alfa: local ? null : base + 'alfa/' };
  }

  // Qué se mide y en qué orden: por cada entorno elegido, la portada (si se pide) y luego el juego (si hay). Sin raíz para un entorno, ese
  // entorno no sale. Sin la portada, el juego se mide como quien entra directo por su enlace (sin lo común que la portada deja en caché).
  function direcciones({ entornos, portada = true, juego, nombreJuego, raiz }) {
    const lista = [];
    for (const e of ENTORNOS) {
      if (!entornos.includes(e) || raiz[e] == null) continue;
      if (portada) lista.push({ nombre: `Portada · ${NOMBRE_ENTORNO[e]}`, url: raiz[e] });
      if (juego) lista.push({ nombre: `${nombreJuego || juego} · ${NOMBRE_ENTORNO[e]}`, url: `${raiz[e]}games/${juego}/` });
    }
    return lista;
  }

  const propio = (r, origen) => String(r.name || '').startsWith(origen);
  // de caché: propia, sin bytes por la red pero con cuerpo (las de otros sitios dan 0 sin decir nada, por eso solo las propias)
  const deCache = r => r.transferSize === 0 && r.decodedBodySize > 0;
  const fallo = r => r.responseStatus >= 400;

  function cuentaTipos(recursos) {
    const t = {};
    for (const r of recursos) { const k = r.initiatorType || 'otro'; t[k] = (t[k] || 0) + 1; }
    return t;
  }

  // Las peticiones: cuántas, cuántas propias y de caché, cuánto bajó por la red, de qué tipo, las más lentas y las que fallaron
  function peticiones(recursos, origen) {
    const propias = recursos.filter(r => propio(r, origen));
    const lentas = [...propias].sort((a, b) => b.duration - a.duration).slice(0, LENTAS).map(r => ({ ruta: ruta(r.name, origen), ms: Math.round(r.duration) }));
    return {
      total: recursos.length, propias: propias.length, deCache: propias.filter(deCache).length,
      kb: Math.round(recursos.reduce((s, r) => s + (r.transferSize || 0), 0) / 1024),
      tipos: cuentaTipos(recursos), lentas,
      fallos: propias.filter(fallo).map(r => ({ ruta: ruta(r.name, origen), estado: r.responseStatus })).slice(0, FALLOS),
      nFallos: propias.filter(fallo).length,
      ultima: Math.round(propias.reduce((m, r) => Math.max(m, r.responseEnd || 0), 0)),
    };
  }

  // Los fotogramas de un tramo: cuántos tirones, el peor y los fotogramas por segundo
  function tramo(saltos) {
    const ms = saltos.reduce((s, x) => s + x.ms, 0);
    const tirones = saltos.filter(x => x.ms > TIRON_MS);
    return { tirones: tirones.length, peor: Math.round(saltos.reduce((m, x) => Math.max(m, x.ms), 0)), fps: ms > 0 ? Math.round(saltos.length * 1000 / ms) : null };
  }

  // Los bloqueos largos (Chrome: long-animation-frame), los 3 que más tiempo bloquearon de verdad (sin dato de bloqueo, su duración), con el
  // script que más tardó en cada uno, su función y quién la llamó, y el estilo y la maquetación que forzó
  const bloqueo = l => (l.bloquea == null ? l.ms : l.bloquea);
  function bloqueos(largos, origen) {
    return [...(largos || [])].sort((a, b) => bloqueo(b) - bloqueo(a)).slice(0, 3).map(l => ({
      t: Math.round(l.t), ms: Math.round(bloqueo(l)), fotograma: Math.round(l.ms), estilo: Math.round(l.estilo || 0),
      script: l.script ? ruta(l.script, origen) : '', funcion: l.funcion || '', invocador: l.invocador ? ruta(l.invocador, origen) : '' }));
  }
  // Un bloqueo en una línea: «396 ms en 2,2 s (fotograma 420 ms, 80 ms de estilo; /core/js/x.js · pinta ← Window.requestAnimationFrame)»
  function unBloqueo(b) {
    const quien = [b.script, b.funcion].filter(Boolean).join(' · ') + (b.invocador ? ' ← ' + b.invocador : '');
    const datos = [`fotograma ${b.fotograma} ms`, b.estilo ? `${b.estilo} ms de estilo` : ''].filter(Boolean).join(', ');
    return `${b.ms} ms en ${seg(b.t)} (${datos}${quien ? '; ' + quien : ''})`;
  }

  // El resumen de una página. datos: { nombre, url, origen, nav, pintado, lista, parada, agotado, cerrada, fuera, recursos, saltos:[{t,ms}], largos, buferLleno }.
  // Los tiempos van en ms desde que empezó la navegación de la página; lista es cuándo se pudo usar (sin splash, cargada y visible).
  function resumen(d) {
    const nav = d.nav || {};
    const lista = d.lista == null ? null : Math.round(d.lista);
    const saltos = d.saltos || [];
    const antes = lista == null ? saltos : saltos.filter(x => x.t <= lista);
    return {
      nombre: d.nombre, url: d.url, parada: !!d.parada, agotado: !!d.agotado, cerrada: !!d.cerrada, fuera: !!d.fuera, buferLleno: !!d.buferLleno,
      llega: nav.responseStart == null ? null : Math.round(nav.responseStart),
      seVe: d.pintado == null ? null : Math.round(d.pintado),
      cargada: nav.loadEventEnd ? Math.round(nav.loadEventEnd) : null,
      lista,
      peticiones: peticiones(d.recursos || [], d.origen || ''),
      carga: tramo(antes),
      despues: tramo(lista == null ? [] : saltos.filter(x => x.t > lista)),
      bloqueos: bloqueos(d.largos, d.origen || ''),
    };
  }

  // Segundos con coma y un decimal; sin dato, «—»
  const seg = ms => (ms == null ? '—' : (ms / 1000).toFixed(1).replace('.', ',') + ' s');
  const kb = n => (n >= 1024 ? (n / 1024).toFixed(1).replace('.', ',') + ' MB' : n + ' KB');

  function estado(r) {
    if (r.parada) return ' · LA SPLASH SE PARÓ CON UN FALLO';
    if (r.agotado) return ' · no acabó en 60 s';
    if (r.cerrada) return ' · se cerró o cambió la pestaña antes de acabar';
    if (r.fuera) return ' · se fue a otra web y no deja medirla';
    return '';
  }

  // Una página en pocas líneas, para pegar en el chat
  function lineas(r) {
    const p = r.peticiones;
    const out = [
      `${r.nombre}: responde ${seg(r.llega)} · se ve ${seg(r.seVe)} · lista ${seg(r.lista)}${estado(r)}`,
      `  ${p.total} peticiones (${p.propias} nuestras, ${p.deCache} de caché) · ${kb(p.kb)} por la red · la última nuestra llega a ${seg(p.ultima)}`,
      `  carga: ${r.carga.tirones} tirones (peor ${r.carga.peor} ms) · después: ${r.despues.fps == null ? '—' : r.despues.fps + ' fps'}, ${r.despues.tirones} tirones (peor ${r.despues.peor} ms)`,
    ];
    if (p.nFallos) out.push(`  FALLOS (${p.nFallos}): ${p.fallos.map(f => `${f.ruta} (${f.estado})`).join(', ')}${p.nFallos > p.fallos.length ? ' y más' : ''}`);
    if (p.lentas.length) out.push(`  lentas: ${p.lentas.map(l => `${l.ruta} ${seg(l.ms)}`).join(' · ')}`);
    if (r.bloqueos.length) out.push(`  bloqueos: ${r.bloqueos.map(unBloqueo).join(' · ')}`);
    if (r.buferLleno) out.push('  (el navegador no guardó todas las peticiones: la cuenta se queda corta)');
    return out;
  }

  // El aparato en una línea: pantalla, núcleos, memoria y la red que dice el navegador
  function aparato(a) {
    const partes = [`${a.ancho}x${a.alto} dpr ${a.dpr}`];
    if (a.nucleos) partes.push(`${a.nucleos} núcleos`);
    if (a.memoria) partes.push(`${a.memoria} GB`);
    if (a.red) partes.push(`red ${a.red.tipo || '?'}${a.red.mbps ? ' ~' + a.red.mbps + ' Mb/s' : ''}${a.red.rtt ? ' rtt ' + a.red.rtt + ' ms' : ''}${a.red.ahorro ? ' ahorro de datos' : ''}`);
    return partes.join(' · ');
  }

  // Todo el informe: cabecera (cuándo, aparato, navegador) y cada página
  function texto({ cuando, aparato: a, navegador, resumenes }) {
    return [`Medir la carga · ${cuando} · ${aparato(a)}`, navegador, '', ...resumenes.flatMap(r => [...lineas(r), ''])].join('\n').trim();
  }

  return { TIRON_MS, ENTORNOS, ruta, raices, direcciones, peticiones, tramo, resumen, seg, lineas, aparato, texto };   // sin congelar: el medidor y la vista cuelgan de aquí
})();
