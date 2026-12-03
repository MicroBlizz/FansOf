// Fans Of · paquete games/jump/paquetes/juego-2.js (construir, ADR 276): 23 archivos; la tabla de líneas va en games/jump/paquetes/juego-2.js.lineas.json
// Fans of Jump · LA CUENTA EN EL SERVIDOR (cliente de servidor/72-jump-cuenta.sql): las zanahorias, lo comprado en el puesto, el kit, lo puesto,
// el regalo diario, los anuncios del día, las órdenes de Microblizz, las marcas y las compras con euros viven en el servidor; aquí se ven en GUARDA.
// · Cada acción (partida acabada, regalo, anuncio, compra, pack) se aplica AL MOMENTO en GUARDA (el juego no espera) y se pone en una cola
//   (GUARDA.cola) que se manda en orden con una clave única; el servidor contesta con el estado completo, que SUSTITUYE lo de aquí. Si el servidor
//   dice que no (faltan zanahorias, ya lo tienes, repetida…), esa acción se tira y se vuelve a pedir el estado: lo de aquí se corrige solo.
// · Sin red, la cola espera y se manda al volver (evento 'online', al volver a la pestaña o con la siguiente acción). Se puede jugar igual.
// · Sin cuenta (CUENTA inactiva), con ?nube=0, o si el servidor aún no tiene las funciones: todo sigue en la partida local (JS.activo() es false).
// · La primera vez que una cuenta entra, su partida local pasa al servidor (jump_migrar, con topes); otro dispositivo de la misma cuenta solo
//   aporta lo que haya comprado en el puesto, nunca zanahorias. Lo que llevas puesto se sube un momento después de cambiarlo (jump_poner).
'use strict';

const JS = (() => {
  let activo = false, enviando = false, temporizador = 0, ultimoPuesto = '', puestoPendiente = false;   // puestoPendiente: lo puesto aquí aún no está en el servidor
  const nube = () => typeof CUENTA !== 'undefined' && CUENTA.activa && typeof CUENTA.rpc === 'function';
  const sinFuncion = e => /Could not find|HTTP 404|PGRST202/i.test(String((e && e.message) || e));
  const deNegocio = e => /repetida|faltan_zanas|ya_la_tienes|todavia_no|sin_anuncios|ya_duplicado|tope_kit|no_existe|tienda_cerrada|tipo_no_valido|clave_no_valida|sin_contrato|no_se_vende/.test(String((e && e.message) || e));
  const clave = n => n + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const puestoDe = () => ({ pelaje: GUARDA.pelaje, capa: GUARDA.capa, piel: GUARDA.piel || 'madera', estela: GUARDA.estela });

  // lo que manda el servidor pasa a GUARDA (y con salvaGuarda se queda de copia para jugar sin red)
  function aplica(est) {
    if (!est || typeof est !== 'object' || !est.estado) return;
    const e = est.estado, m = e.marcas || {};
    GUARDA.zanas = Math.max(0, Math.floor(+est.zanas || 0));
    GUARDA.tengo = e.tengo || {}; GUARDA.kit = e.kit || {}; GUARDA.compras = e.compras || {};
    if (e.puesto && !puestoPendiente) { GUARDA.pelaje = e.puesto.pelaje || GUARDA.pelaje; GUARDA.capa = e.puesto.capa || GUARDA.capa; GUARDA.piel = e.puesto.piel || 'madera'; GUARDA.estela = e.puesto.estela || GUARDA.estela; }
    GUARDA.regalo = e.regalo && typeof e.regalo === 'object' ? e.regalo : null;
    GUARDA.anuncios = e.anuncios && e.anuncios.dia ? e.anuncios : null;
    if (Array.isArray(e.misiones) && e.misiones.length === 3) GUARDA.misiones = e.misiones;
    GUARDA.nivelMision = e.nivelMision || {};
    if (e.pase && typeof e.pase === 'object') GUARDA.pase = Object.assign({ temporada: -1, xp: 0, premium: false, cobrados: [], cobradosP: [] }, e.pase);   // el contrato de obra (75)
    GUARDA.mejor = Math.max(GUARDA.mejor || 0, +m.mejor || 0); GUARDA.mejorM = Math.max(GUARDA.mejorM || 0, +m.mejorM || 0);
    GUARDA.partidas = Math.max(GUARDA.partidas || 0, +m.partidas || 0); GUARDA.rescatados = +m.rescatados || 0;
    if (!puestoPendiente) ultimoPuesto = JSON.stringify(puestoDe());
    salvaGuarda();
  }
  const errorTexto = e => {
    const s = String((e && e.message) || e);
    return /faltan_zanas/.test(s) ? tr('Te faltan zanahorias') : /ya_la_tienes/.test(s) ? tr('Eso ya es tuyo') : /todavia_no|ya_duplicado/.test(s) ? tr('Hoy ya lo has cogido')
      : /sin_anuncios/.test(s) ? tr('Mañana más anuncios') : /tienda_cerrada/.test(s) ? tr('La tienda con euros aún no está abierta.') : tr('El servidor no lo ha aceptado y se ha corregido');
  };

  async function arranca() {
    if (!nube() || new URLSearchParams(location.search).get('nube') === '0') return;
    const tarda = ms => new Promise((_, no) => setTimeout(() => no(new Error('tarda')), ms));
    try {
      let est = await Promise.race([CUENTA.rpc('jump_estado', {}), tarda(6000)]);
      if (!est) est = await Promise.race([CUENTA.rpc('jump_migrar', { p_save: GUARDA }), tarda(8000)]);                                   // la primera vez: la partida local entra
      else if (!GUARDA.jsUnido) est = (await Promise.race([CUENTA.rpc('jump_migrar', { p_save: { tengo: GUARDA.tengo, kit: GUARDA.kit } }), tarda(8000)])) || est;   // otro dispositivo: solo lo comprado
      GUARDA.jsUnido = true; activo = true; aplica(est); vaciaCola();
    } catch (e) {
      if (sinFuncion(e)) return;                       // el servidor aún no lo tiene: sigue la partida local
      if (GUARDA.jsUnido) { activo = true; vaciaCola(); }   // sin red: GUARDA es la última copia del servidor; lo pendiente se manda al volver
    }
  }
  // una acción: se apunta en la cola y se intenta mandar ya
  function pide(tipo, args) {
    if (!activo) return;
    (GUARDA.cola = GUARDA.cola || []).push(Object.assign({ tipo, clave: clave(tipo) }, args || {}));
    salvaGuarda(); vaciaCola();
  }
  const RPC = {
    partida: a => CUENTA.rpc('jump_partida', { p_clave: a.clave, p_stats: a.stats }),
    regalo: a => CUENTA.rpc('jump_regalo', { p_clave: a.clave }),
    anuncio: a => CUENTA.rpc('jump_anuncio', { p_clave: a.clave, p_tipo: a.t }),
    comprar: a => CUENTA.rpc('jump_comprar', { p_clave: a.clave, p_cat: a.cat, p_id: a.id }),
    pack: a => CUENTA.rpc('jump_pack', { p_clave: a.clave, p_pack: a.pack }),
    pase: a => CUENTA.rpc('jump_pase_cobrar', { p_clave: a.clave, p_nivel: a.nivel, p_premium: !!a.premium }),
  };
  async function vaciaCola() {
    if (!activo || enviando || !nube()) return; enviando = true;
    try {
      while (GUARDA.cola && GUARDA.cola.length) {
        const a = GUARDA.cola[0];
        let est = null;
        try { est = await (RPC[a.tipo] || (() => null))(a); }
        catch (e) {
          if (!deNegocio(e)) throw e;                   // sin red o error del servidor: se queda en la cola y se reintenta después
          GUARDA.cola.shift(); salvaGuarda();
          if (!/repetida/.test(String(e && e.message))) { try { toast(errorTexto(e)); } catch (_) { /* sin aviso */ } }
          try { est = await CUENTA.rpc('jump_estado', {}); } catch (_) { est = null; }   // lo de aquí se corrige con lo del servidor
          if (est) aplica(est);
          continue;
        }
        GUARDA.cola.shift(); aplica(est);
      }
    } catch (_) { /* sin red: se reintenta al volver */ }
    enviando = false;
  }
  // lo que llevas puesto se sube un momento después de cambiarlo (salvaGuarda avisa)
  function alGuardar() {
    if (!activo) return;
    const p = JSON.stringify(puestoDe()); if (p === ultimoPuesto) return;
    puestoPendiente = true; clearTimeout(temporizador);
    temporizador = setTimeout(async () => {
      try { const est = await CUENTA.rpc('jump_poner', { p_puesto: puestoDe() }); puestoPendiente = false; aplica(est); } catch (_) { /* se reintenta en el próximo cambio */ }
    }, 1500);
  }
  // al volver a la pestaña: lo que hiciste en otro dispositivo (si no hay nada pendiente de mandar)
  if (document.addEventListener) document.addEventListener('visibilitychange', async () => {
    if (document.hidden || !activo || enviando || (GUARDA.cola && GUARDA.cola.length)) return;
    try { aplica(await CUENTA.rpc('jump_estado', {})); } catch (_) { /* sin red */ }
  });
  if (window.addEventListener) window.addEventListener('online', () => setTimeout(vaciaCola, 1000));
  // borrar la cuenta de Jump en el servidor (solo pruebas y DEV)
  async function reinicia() { if (activo) await CUENTA.rpc('jump_reiniciar', {}); delete GUARDA.jsUnido; GUARDA.cola = []; salvaGuarda(); }
  return { arranca, pide, aplica, alGuardar, vaciaCola, reinicia, activo: () => activo, errorTexto };
})();

;
// Fans of Jump · La ayuda invisible: si caes pronto (antes de AYUDA_CORTA m) varias partidas seguidas, el principio de la
// siguiente es un poco más amable (troncos algo más grandes y juntos, y el borde perdona más). Se va quitando cuando vuelves
// a llegar lejos. Solo afecta a los primeros AYUDA_HASTA (wy) y nunca al reto del día (el mismo río para todos).
// Va tras el interruptor 'jump-ayuda' (apagado en la web hasta que Daniel diga sí).
'use strict';

const AYUDA_CORTA = 150, AYUDA_LEJOS = 250, AYUDA_HASTA = 5000, AYUDA_MAX = 0.35;
const ayudaActiva = () => typeof NUCLEO !== 'undefined' && NUCLEO.flag('jump-ayuda', 'Fans of Jump: ayuda invisible (si caes pronto varias veces seguidas, el principio de la siguiente partida es más fácil)', false);
// cuánto ayuda a esa altura: 0 (nada) … AYUDA_MAX, y se apaga poco a poco hasta AYUDA_HASTA
function ayudaEn(wy) {
  if (!GUARDA.ayuda || wy >= AYUDA_HASTA || (typeof RETO !== 'undefined' && RETO.activo) || !ayudaActiva()) return 0;
  return GUARDA.ayuda * AYUDA_MAX * (1 - wy / AYUDA_HASTA);
}
// al acabar una partida (partida.js): sube si caíste pronto, baja si llegaste lejos
function apuntaAyuda(metros) {
  if (typeof RETO !== 'undefined' && RETO.activo) return;
  const a = GUARDA.ayuda || 0;
  if (metros < AYUDA_CORTA) GUARDA.ayuda = Math.min(1, a + 0.34);
  else if (metros >= AYUDA_LEJOS) GUARDA.ayuda = Math.max(0, a - 0.5);
}

;
// Fans of Jump · El pincel suave: óvalos, cajas redondeadas, formas y trazos con el contorno morado de la serie, la paleta
// pastel del juego (lavanda, melocotón, menta y oro) y la letra Baloo 2 con borde. Todo se dibuja en G, el lienzo de la
// pantalla, en medidas del mundo (unos 200 de ancho).
'use strict';

const OLC = '#3d2a5c';   // el contorno de todo
// la paleta pastel de los menús y el marcador
const PASTEL = {
  papel: '#fbf4ff', sombra: '#e4d6f4', texto: '#4a3070', suave: '#7a62a0', flojo: '#a99cc0', raya: '#e6def2', fondo: '#f1e8fb',
  melocoton: '#ffb38a', melocotonO: '#e0703e', menta: '#bff0dc', mentaO: '#4fb88e', lila: '#cdb6f7', lilaO: '#8a68d8', oro: '#ffd86a', oroO: '#c99316',
};
const LW = 1.1;          // su grosor
const FUENTE = '"Baloo 2", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
const FUENTE_LOGO = '"Luckiest Guy", "Baloo 2", system-ui, sans-serif';
let G = null;

function pinta(fill, stroke, lw) {
  if (fill) { G.fillStyle = fill; G.fill(); }
  if (stroke) { G.lineWidth = lw; G.strokeStyle = stroke; G.lineJoin = 'round'; G.stroke(); }
}
function elipse(x, y, rx, ry, fill, stroke = OLC, lw = LW, rot = 0) {
  G.beginPath(); G.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); pinta(fill, stroke, lw);
}
function caja(x, y, w, h, r, fill, stroke = OLC, lw = LW) {
  G.beginPath(); G.roundRect(x, y, w, h, r); pinta(fill, stroke, lw);
}
function forma(p, fill, stroke = OLC, lw = LW) {
  G.beginPath(); G.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) G.lineTo(p[i], p[i + 1]); G.closePath(); pinta(fill, stroke, lw);
}
// forma de curvas suaves que pasa por los puntos (cerrada)
function blanda(p, fill, stroke = OLC, lw = LW) {
  const n = p.length / 2, P = i => [p[((i + n) % n) * 2], p[((i + n) % n) * 2 + 1]];
  G.beginPath();
  for (let i = 0; i < n; i++) {
    const [x0, y0] = P(i), [x1, y1] = P(i + 1), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    if (i === 0) { const [xp, yp] = P(-1); G.moveTo((xp + x0) / 2, (yp + y0) / 2); }
    G.quadraticCurveTo(x0, y0, mx, my);
  }
  G.closePath(); pinta(fill, stroke, lw);
}
function trazo(x1, y1, x2, y2, w, color, borde = OLC) {
  G.lineCap = 'round';
  if (borde) { G.beginPath(); G.moveTo(x1, y1); G.lineTo(x2, y2); G.lineWidth = w + LW * 2; G.strokeStyle = borde; G.stroke(); }
  G.beginPath(); G.moveTo(x1, y1); G.lineTo(x2, y2); G.lineWidth = w; G.strokeStyle = color; G.stroke();
}
// texto con la letra redonda; o: { alin, borde (color), bw (grosor del borde), peso, logo, base }
// o.max: el ancho máximo; si el texto no cabe (por ejemplo, en inglés), se encoge hasta caber
function letras(s, x, y, size, color, o = {}) {
  G.font = `${o.peso || 800} ${size}px ${o.logo ? FUENTE_LOGO : FUENTE}`;
  if (o.max) { const a = G.measureText(s).width; if (a > o.max) { const k = o.max / a; size *= k; if (o.bw) o = { ...o, bw: o.bw * k }; G.font = `${o.peso || 800} ${size}px ${o.logo ? FUENTE_LOGO : FUENTE}`; } }
  G.textAlign = o.alin || 'center'; G.textBaseline = o.base || 'middle';
  if (o.borde) { G.lineJoin = 'round'; G.lineWidth = o.bw || size * 0.22; G.strokeStyle = o.borde; G.strokeText(s, x, y); }
  G.fillStyle = color; G.fillText(s, x, y);
}
function anchoLetras(s, size, o = {}) { G.font = `${o.peso || 800} ${size}px ${o.logo ? FUENTE_LOGO : FUENTE}`; return G.measureText(s).width; }
// una pastilla del marcador (crema, con su sombra de abajo)
function pastilla(x, y, w, h, fill = PASTEL.papel, sombra = PASTEL.sombra) {
  caja(x, y + 1.2, w, h, h / 2, OLC, null);
  caja(x, y, w, h, h / 2, fill);
  G.save(); G.beginPath(); G.roundRect(x, y, w, h, h / 2); G.clip();
  G.fillStyle = sombra; G.fillRect(x, y + h - 2.2, w, 2.2);
  G.restore();
  caja(x, y, w, h, h / 2, null);
}
// en un sitio, girado y a escala: dentro de fn se dibuja con el origen en (x, y)
function aqui(x, y, ang, sx, sy, fn) { G.save(); G.translate(x, y); if (ang) G.rotate(ang); if (sx !== 1 || sy !== 1) G.scale(sx, sy); fn(); G.restore(); }
// el color con volumen: un degradado redondo con la luz arriba a la izquierda y la sombra abajo a la derecha (aire 3D)
function tono(hex, f) {
  const n = parseInt(hex.slice(1, 7), 16), c = s => { const v = (n >> s) & 255; return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); };
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}
function vol(x, y, rx, ry, base, sombra) {
  const r = Math.max(rx, ry), gr = G.createRadialGradient(x - rx * 0.35, y - ry * 0.45, r * 0.05, x, y, r * 1.15);
  gr.addColorStop(0, tono(base, 0.45)); gr.addColorStop(0.5, base); gr.addColorStop(1, sombra || tono(base, -0.25));
  return gr;
}

;
// Fans of Jump · La lista de la lámina de dibujos 3D (img/atlas.webp). La escribe herramientas/jump/estudio/fotos.js: no se edita a mano.
// Cada dibujo: [x, y, ancho, alto, ax, ay] en la lámina; (ax, ay) es su punto de apoyo. «unidad»: píxeles de la lámina por cada
// unidad del modelo 3D (de lado, y de alto en el suelo).
'use strict';
const ATLAS = {"src":"img/atlas.webp","unidadX":52.5,"unidadY":39.2,"cuadros":{"quieto0_cuerpo":[149,0,148,244,83.0,179.3],"quieto0_capa":[242,3180,119,74,60.0,47.3],"quieto0_oro":[751,1516,122,172,61.5,143.3],"quieto1_cuerpo":[597,0,149,243,83.0,178.8],"quieto1_capa":[362,3180,120,74,60.5,46.8],"quieto1_oro":[874,1516,122,172,62.0,142.8],"quieto2_cuerpo":[0,246,148,242,83.0,178.8],"quieto2_capa":[0,3180,120,75,61.0,46.8],"quieto2_oro":[627,1516,123,173,62.5,142.8],"quieto3_cuerpo":[747,0,149,243,83.0,178.8],"quieto3_capa":[626,3097,122,76,61.0,46.8],"quieto3_oro":[126,1516,124,174,62.5,142.8],"quieto4_cuerpo":[298,0,148,244,83.0,179.3],"quieto4_capa":[257,3097,122,78,61.0,47.3],"quieto4_oro":[744,1337,126,176,62.5,143.3],"quieto5_cuerpo":[149,246,148,242,83.0,179.8],"quieto5_capa":[503,3097,122,77,60.5,47.3],"quieto5_oro":[871,1337,125,176,62.0,143.8],"quieto6_cuerpo":[298,246,148,242,83.0,179.8],"quieto6_capa":[749,3097,122,76,60.0,47.8],"quieto6_oro":[251,1516,124,174,61.5,143.8],"quieto7_cuerpo":[447,246,148,242,83.0,179.8],"quieto7_capa":[121,3180,120,75,59.5,47.3],"quieto7_oro":[376,1516,123,174,61.5,143.8],"agacha_cuerpo":[596,489,146,234,81.5,166.3],"agacha_capa":[483,3180,118,73,59.5,37.8],"agacha_oro":[127,1693,120,168,61.0,131.3],"salto0_cuerpo":[0,732,146,230,80.5,162.3],"salto0_capa":[134,3097,122,79,60.0,50.8],"salto0_oro":[771,1156,124,179,62.0,148.8],"salto1_cuerpo":[299,489,147,237,80.5,168.3],"salto1_capa":[261,2810,138,95,67.0,51.3],"salto1_oro":[349,732,141,196,68.5,149.3],"salto2_cuerpo":[596,246,147,242,80.0,173.8],"salto2_capa":[0,2810,142,100,72.5,51.8],"salto2_oro":[202,732,146,202,74.5,150.3],"salto3_cuerpo":[0,0,148,245,80.5,176.3],"salto3_capa":[672,2911,133,91,68.0,51.8],"salto3_oro":[794,732,136,192,70.0,150.3],"salto4_cuerpo":[744,246,147,242,81.0,176.3],"salto4_capa":[806,2911,134,91,65.0,50.8],"salto4_oro":[0,963,137,192,67.0,149.3],"salto5_cuerpo":[0,489,148,242,81.5,175.8],"salto5_capa":[509,2810,138,94,67.5,49.8],"salto5_oro":[491,732,141,194,69.5,147.8],"aterriza0_cuerpo":[743,489,148,234,82.0,168.8],"aterriza0_capa":[602,3180,123,73,61.0,39.8],"aterriza0_oro":[0,1693,126,169,63.0,133.8],"aterriza1_cuerpo":[447,489,148,237,82.5,172.8],"aterriza1_capa":[652,3006,123,82,61.0,42.8],"aterriza1_oro":[896,1156,126,178,62.5,136.8],"aterriza2_cuerpo":[149,489,149,242,83.0,177.3],"aterriza2_capa":[872,3097,124,76,61.5,45.3],"aterriza2_oro":[500,1516,126,174,63.0,141.3],"aterriza3_cuerpo":[447,0,149,244,83.0,179.3],"aterriza3_capa":[380,3097,122,78,60.5,46.8],"aterriza3_oro":[0,1516,125,176,62.0,142.8],"flota0_cuerpo":[138,963,135,190,59.0,180.8],"flota0_oro":[381,3256,78,60,49.5,105.8],"flota1_cuerpo":[274,963,136,190,61.0,180.8],"flota1_oro":[460,3256,78,60,44.0,105.8],"flota2_cuerpo":[411,963,136,190,63.0,180.8],"flota2_oro":[539,3256,78,60,39.0,105.8],"zorro_susto0":[0,2579,100,121,50.5,102.3],"zorro_susto1":[101,2579,100,121,50.5,102.3],"zorro_espalda":[591,1863,90,154,45.5,96.3],"zorro_anima0":[532,2444,132,123,69.0,104.3],"zorro_anima1":[399,2444,132,124,62.5,104.8],"mapache_susto0":[0,2701,100,108,50.5,89.3],"mapache_susto1":[101,2701,100,108,50.5,89.3],"mapache_espalda":[257,2169,90,136,45.5,96.3],"mapache_anima0":[712,2579,132,110,69.0,91.8],"mapache_anima1":[845,2579,132,110,62.5,91.8],"suricata_susto0":[202,2579,119,120,59.5,101.8],"suricata_susto1":[322,2579,119,120,59.5,101.8],"suricata_espalda":[257,2023,123,144,61.5,106.3],"suricata_anima0":[665,2444,132,122,69.0,103.3],"suricata_anima1":[798,2444,132,122,62.5,103.3],"castor_susto0":[202,2701,100,108,50.5,88.8],"castor_susto1":[303,2701,100,108,50.5,88.8],"castor_espalda":[500,1863,90,155,45.5,96.3],"castor_anima0":[404,2701,132,108,69.0,88.8],"castor_anima1":[537,2701,132,108,62.5,88.8],"ardilla_susto0":[348,2169,100,136,50.5,117.8],"ardilla_susto1":[449,2169,100,136,50.5,117.8],"ardilla_espalda":[751,2023,90,140,45.5,96.3],"ardilla_anima0":[550,2169,132,136,69.0,117.8],"ardilla_anima1":[683,2169,132,136,62.5,117.8],"tronco0":[648,2810,108,94,54.0,36.3],"tronco1":[757,2810,119,94,54.0,36.3],"tronco2":[877,2810,110,94,56.0,36.3],"piel_nenufar":[340,3006,111,84,55.5,37.8],"piel_galleta":[0,3006,107,90,53.5,35.8],"piel_sandia":[108,3006,108,90,54.0,36.3],"piel_tarta":[559,2911,112,92,56.5,36.8],"piel_nube":[217,3006,122,87,62.5,37.8],"tronco_grieta":[400,2810,108,95,54.0,37.3],"tronco_mitad0":[0,2911,62,94,8.0,36.3],"tronco_mitad1":[63,2911,59,94,54.0,36.3],"tocon0":[442,2579,134,114,65.0,61.8],"tocon1":[577,2579,134,114,65.0,61.8],"arbol0":[0,1337,185,178,94.5,160.8],"arbusto0":[779,3180,111,70,56.5,51.8],"roca0":[782,3256,66,56,33.5,39.3],"juncos0":[336,3256,44,68,22.5,64.8],"flor0":[947,3327,28,22,14.5,14.3],"flor1":[976,3327,28,22,14.5,14.3],"dron0":[776,3006,133,82,66.5,86.3],"dron1":[0,3097,133,82,66.5,86.3],"flotador_atras":[530,3327,110,47,55.5,46.3],"flotador_delante":[618,3256,110,59,55.0,16.8],"corona_suelta":[806,3327,43,37,20.0,32.8],"capaflota0":[338,3327,130,48,65.0,14.8],"capaflota1":[641,3327,131,45,65.5,14.8],"capaflota0oro":[0,3327,134,52,66.5,17.3],"capaflota1oro":[203,3327,134,49,67.0,17.3],"zanahoria":[898,3256,66,53,43.0,32.8],"casco_icono":[452,3006,199,83,99.5,139.3],"cafe_icono":[842,2023,158,138,97.0,165.3],"suerte_icono":[514,1693,134,160,64.0,149.3],"mirilla_icono":[816,2169,149,136,78.0,162.8],"iman_icono":[257,2444,141,132,70.5,139.3],"super_icono":[421,1693,92,162,46.0,180.8],"escudo_icono":[381,2023,141,144,70.5,136.8],"zanahoria_icono":[682,1863,111,146,40.5,149.3],"ola0":[514,2307,256,134,128.0,121.3],"ola1":[257,2307,256,135,128.0,122.3],"ola2":[0,2169,256,137,128.0,123.8],"ola3":[0,2023,256,145,128.0,132.3],"ola4":[0,2307,256,136,128.0,122.8],"ola5":[0,2444,256,134,128.0,121.3],"topadora0":[704,963,256,180,128.0,137.3],"topadora1":[0,1156,256,180,128.0,137.3],"topadora2":[257,1156,256,180,128.0,137.3],"topadora3":[514,1156,256,180,128.0,137.3],"fuerza_icono":[147,732,54,212,27.0,154.3],"globo0_icono":[649,1693,124,159,62.0,144.8],"globo1_icono":[774,1693,124,159,62.0,144.8],"globo2_icono":[899,1693,124,159,62.0,144.8],"globo3_icono":[0,1863,124,159,62.0,144.8],"globo4_icono":[125,1863,124,159,62.0,144.8],"globo5_icono":[250,1863,124,159,62.0,144.8],"globo6_icono":[375,1863,124,159,62.0,144.8],"reloj_icono":[633,732,160,194,79.0,154.3],"cohete_icono":[548,963,155,183,58.5,127.8],"estrella_icono":[248,1693,172,163,86.0,140.3],"silbato_icono":[670,2701,216,107,128.0,122.8],"gelatina":[891,3180,76,70,38.0,41.3],"madriguera":[523,2023,227,144,114.0,108.3],"patito":[729,3256,52,58,26.0,41.8],"rana":[469,3327,60,48,30.0,34.3],"rana_salta":[726,3180,52,71,26.0,41.8],"nenufar_mini":[135,3327,67,52,33.5,23.8],"pez":[773,3327,32,42,14.5,23.3],"cono":[850,3327,29,36,14.5,24.8],"valla":[880,3327,66,32,33.0,26.8],"cartel":[849,3256,48,55,24.0,53.8],"tortuga":[143,2810,117,96,58.5,36.3],"peonza0":[123,2911,108,94,54.0,36.3],"peonza1":[232,2911,108,94,54.0,36.3],"peonza2":[341,2911,108,94,54.0,36.3],"peonza3":[450,2911,108,94,54.0,36.3],"arbol_otono":[186,1337,185,178,94.5,160.8],"arbol_cerezo":[372,1337,185,178,94.5,160.8],"arbol_noche":[558,1337,185,178,94.5,160.8],"arbusto_otono":[0,3256,111,70,56.5,51.8],"arbusto_cerezo":[112,3256,111,70,56.5,51.8],"arbusto_noche":[224,3256,111,70,56.5,51.8]}};

;
// Fans of Jump · Los dibujos 3D (pelo, corona, capita, troncos, árboles…): fotos del estudio 3D (herramientas/jump/estudio)
// juntas en una lámina (img/atlas.webp, con su lista en atlas.js). Se pintan con su punto de apoyo en (x, y) y a la escala
// «tam»: cuántas medidas del mundo mide una unidad del modelo 3D.
'use strict';

const LAMINA = new Image();
let laminaLista = false;
function cargaLamina() {
  return new Promise(ok => {
    LAMINA.onload = () => { laminaLista = true; ok(); };
    LAMINA.onerror = () => ok();
    LAMINA.src = NUCLEO.ruta(ATLAS.src);   // con su huella o su ?v= (NUCLEO.ruta, ADR 276)
  });
}
// pinta el dibujo «nombre» apoyado en (x, y), girado «ang» y estirado (sx, sy) desde el apoyo
function sprite(nombre, x, y, tam, ang = 0, sx = 1, sy = 1, alfa = 1) {
  const c = ATLAS.cuadros[nombre];
  if (!c || !laminaLista) return;
  const k = tam / ATLAS.unidadX;
  const antes = G.globalAlpha;
  G.globalAlpha = antes * alfa;
  aqui(x, y, ang, sx * k, sy * k, () => G.drawImage(LAMINA, c[0], c[1], c[2], c[3], -c[4], -c[5], c[2], c[3]));
  G.globalAlpha = antes;
}
// lo alto (en medidas del mundo, hacia arriba de la pantalla) de «u» unidades del modelo a esa escala
const altoModelo = (u, tam) => u * ATLAS.unidadY * tam / ATLAS.unidadX;

// el mismo dibujo teñido de un color (el pelaje o la capa): se multiplica el blanco por el color y se guarda hecho
const TINTES = new Map();
function teñido(nombre, color) {
  const clave = nombre + color;
  let c = TINTES.get(clave);
  if (c) return c;
  const q = ATLAS.cuadros[nombre];
  c = document.createElement('canvas'); c.width = q[2]; c.height = q[3];
  const g = c.getContext('2d');
  g.drawImage(LAMINA, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, q[2], q[3]);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(LAMINA, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
  TINTES.set(clave, c);
  return c;
}
function spriteTeñido(nombre, color, x, y, tam, ang = 0, sx = 1, sy = 1) {
  if (!color || color === '#ffffff') return sprite(nombre, x, y, tam, ang, sx, sy);
  const q = ATLAS.cuadros[nombre];
  if (!q || !laminaLista) return;
  const k = tam / ATLAS.unidadX, c = teñido(nombre, color);
  aqui(x, y, ang, sx * k, sy * k, () => G.drawImage(c, -q[4], -q[5]));
}
// CrazyBunny por capas: el cuerpo (con el color del pelaje), la capa (con el suyo) y el oro (corona, ribete y broche)
function spriteConejo(cuadro, x, y, tam, ang = 0, sx = 1, sy = 1, pelo = GUARDA.pelaje, capa = GUARDA.capa) {
  spriteTeñido(cuadro + '_cuerpo', pelo, x, y, tam, ang, sx, sy);
  spriteTeñido(cuadro + '_capa', capa || '#ff7a1a', x, y, tam, ang, sx, sy);
  sprite(cuadro + '_oro', x, y, tam, ang, sx, sy);   // flotaN (muerte.js) no tiene capa: su _oro es la cara
}
// el dibujo entero, encajado y centrado en un recuadro (para fichas y tarjetas): cabe siempre, sin salirse ni quedarse caído
function spriteEnCaja(nombre, x, y, w, h, margen = 2) {
  const c = ATLAS.cuadros[nombre];
  if (!c || !laminaLista) return;
  const k = Math.min((w - margen * 2) / c[2], (h - margen * 2) / c[3]), dw = c[2] * k, dh = c[3] * k;
  G.drawImage(LAMINA, c[0], c[1], c[2], c[3], x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
// la zanahoria de los marcadores y los precios: la de frente, en diagonal, centrada en (x, y) y de «s» de alto como mucho
const iconoZana = (x, y, s) => spriteEnCaja('zanahoria_icono', x - s / 2, y - s / 2, s, s, 0);

;
// Fans of Jump · Los Animales Locos atrapados en el río: MadSquirrel, SlyFox, JunkCoon, MeerCat y BoomBeaver. Sus dibujos 3D
// (asustados de frente y de espaldas a cuestas) salen del estudio (herramientas/jump/estudio) y están en la lámina.
'use strict';

const AMIGOS = [
  { id: 'ardilla', nombre: 'MadSquirrel' },
  { id: 'zorro', nombre: 'SlyFox' },
  { id: 'mapache', nombre: 'JunkCoon' },
  { id: 'suricata', nombre: 'MeerCat' },
  { id: 'castor', nombre: 'BoomBeaver' },
];
const nombreAmigo = id => (AMIGOS.find(a => a.id === id) || {}).nombre || '';

;
// Fans of Jump · El río del bosque que Microblizz está arrasando: orillas con arena, piedras, juncos y flores, tocones de los
// árboles talados y huellas de las excavadoras; el agua se vuelve barro cerca de la ola. Los troncos cortados flotan y son donde
// se salta. El mundo se mide en «wy»: la altura desde la salida, hacia arriba. La cámara (CAM.y) es la wy del borde de abajo.
'use strict';

const CAM = { y: 0 };
const RIO = { troncos: [], ultimo: null, cuenta: 0, ultimoAmigo: -9, siguienteAmigo: 0, sinObjeto: 0 };   // sinObjeto: troncos seguidos sin objeto
const COL_RIO = {
  hierba: '#a8d66b', hierbaO: '#93c45a', hierbaL: '#c2e48a', arena: '#f2dea8', arenaO: '#dcc088', piedra: '#cfc8bc',
  agua: '#7fd3cf', aguaO: '#68c2c2', aguaL: '#b4ece4', barro: '#9a6a40', barroO: '#7a4e2c',
  corteza: '#9a6038', madera: '#f4d29a', anillo: '#ddb072',
};
// el color del agua en ese punto, para las gotas: verde agua claro, que se enturbia de barro cuanto más cerca está la ola
// (el mismo degradado que se pinta en pintaRio)
function turbio(wy) { const d = wy - OLA.wy; return d >= 150 ? 0 : d >= 60 ? 0.5 * (150 - d) / 90 : Math.min(0.85, 0.5 + 0.35 * (60 - d) / 60); }
function colorAgua(wy, claro = 0.45, alfa = 0.92) {
  const k = turbio(wy), mezcla = (a, b) => Math.round(a + (b - a) * k), lim = (c, b) => Math.round(c + (255 - c) * claro * (1 - k * 0.7));
  const r = mezcla(127, 154), g = mezcla(211, 106), b = mezcla(207, 64);
  return `rgba(${lim(r)},${lim(g)},${lim(b)},${alfa})`;
}
const pantY = wy => PAN.H - (wy - CAM.y);   // de la altura del mundo a la y de la pantalla
const azar = (a, b) => a + Math.random() * (b - a);
// el azar del río va aparte: en el reto del día sale de una semilla y el río es el mismo para todos
let rnd = Math.random;
const azarR = (a, b) => a + rnd() * (b - a);
function hash(a, b) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// las dos orillas a esa altura: el río serpentea un poco
function orillas(wy) {
  const W = PAN.W;
  const a = W * 0.14 + Math.sin(wy / 90) * 6 + Math.sin(wy / 31 + 1) * 2;
  const b = W * 0.14 + Math.sin(wy / 77 + 2) * 6 + Math.sin(wy / 27) * 2;
  return [a, W - b];
}

/* ---------- los troncos cortados (los «nenúfares») ---------- */
const APLASTA = 0.8;
// La curva de dificultad (medida con robots: herramientas/jump/jump_bots.js):
// · el principio es más fácil para que enganche: hasta los 400 m los troncos van más juntos, son más grandes, se mueven menos
//   y perdonan más al caer (FACIL_HASTA), y la dificultad no llega al máximo hasta los 650 m (DIF_MAX);
// · desde los 450 m el río va por tramos de 100 m: un trozo normal, un apretón (más difícil) y un respiro (troncos juntos,
//   quietos y con muchas zanahorias), para que haya tensión y alivio en vez de una cuesta sin fin;
// · la ayuda invisible (ayuda.js, tras su interruptor): si caes pronto varias partidas seguidas, el principio de la siguiente
//   es un poco más amable.
const FACIL_HASTA = 4000, DIF_MAX = 6500, TRAMOS_DESDE = 4500, TRAMO = 1000, APRETON = 650, RESPIRO = 850;
function tramo(wy) {
  if (wy < TRAMOS_DESDE) return '';
  const p = (wy - TRAMOS_DESDE) % TRAMO;
  return p < APRETON ? '' : p < RESPIRO ? 'apreton' : 'respiro';
}
const facilidad = wy => Math.min(1, Math.max(0, 1 - wy / FACIL_HASTA, tramo(wy) === 'respiro' ? 0.7 : 0) + ayudaEn(wy));
const dificultad = wy => { const k = tramo(wy); return Math.min(1, wy / DIF_MAX + (k === 'apreton' ? 0.12 : 0)) * (k === 'respiro' ? 0.5 : 1); };
// los troncos se ven un poco de lado: más anchos que altos
function dentroTronco(t, x, wy, margen = 0) {
  const dx = (x - t.x) / (t.r + margen), dy = (wy - t.wy) / ((t.r + margen) * APLASTA);
  return dx * dx + dy * dy;
}

function nuevoTronco(x, wy, r, dif, facil = 0) {
  const t = { x, wy, r, vx: 0, amigo: null, zanas: 0, pisado: false, id: RIO.cuenta++, fase: rnd() * 6, hunde: 0 };
  if (rnd() < (0.22 + dif * 0.4) * (1 - facil)) t.vx = (rnd() < 0.5 ? -1 : 1) * azarR(7, 12 + dif * 14);
  RIO.troncos.push(t);
  return t;
}

// pone troncos hasta la altura «hasta»: cada fila queda al alcance de la anterior, a veces con otro al lado
function generaRio(hasta) {
  while (RIO.ultimo.wy < hasta && !RIO.cerrado) {
    const prev = RIO.ultimo, dif = dificultad(prev.wy), facil = facilidad(prev.wy), respiro = tramo(prev.wy) === 'respiro';
    const wy = prev.wy + azarR(52, 66) + dif * 16 - facil * 12;
    // a los 9.999 m se acaba el río: un último tronco grande y quieto delante de la madriguera (final.js)
    if (wy >= FINAL_WY - 70) { const t = nuevoTronco(PAN.W / 2, Math.min(wy, FINAL_WY - 30), 28, 0); t.vx = 0; t.final = true; RIO.ultimo = t; RIO.cerrado = true; break; }
    const [L, R] = orillas(wy);
    const r = Math.round(azarR(19, 24) - dif * 5 + facil * 4);
    const lo = L + r + 3, hi = R - r - 3;
    let x = prev.x + azarR(-70, 70) * (1 - facil * 0.4);
    if (x < lo) x = lo + (lo - x) * 0.5;
    if (x > hi) x = hi - (x - hi) * 0.5;
    x = Math.max(lo, Math.min(hi, x));
    const t = nuevoTronco(x, wy, r, dif, facil);
    RIO.ultimo = t;
    const fila = [t];
    if (rnd() < 0.3 - dif * 0.15 + facil * 0.25) {
      const r2 = Math.round(azarR(18, 22) - dif * 3);
      const lado = x < (lo + hi) / 2 ? 1 : -1, x2 = x + lado * azarR(r + r2 + 8, r + r2 + 26);
      if (x2 > L + r2 + 3 && x2 < R - r2 - 3) { fila.push(nuevoTronco(x2, wy + azarR(-8, 8), r2, dif, facil)); for (const f of fila) f.vx = 0; }
    }
    // un amigo atrapado de vez en cuando (nunca dos filas seguidas), y si no, zanahorias
    const n = Math.floor(wy / 40);
    RIO.sinObjeto++;
    for (const f of fila) {
      if (n - RIO.ultimoAmigo >= 3 && rnd() < 0.3) {
        f.amigo = AMIGOS[RIO.siguienteAmigo % AMIGOS.length].id; RIO.siguienteAmigo++; RIO.ultimoAmigo = n; f.vx *= 0.5;
      } else if (wy > 300 && (rnd() < 0.13 || RIO.sinObjeto >= 20)) { f.objeto = OBJETOS_RIO[Math.floor(rnd() * OBJETOS_RIO.length)]; RIO.sinObjeto = -1; }   // un objeto cada 8 troncos más o menos, y nunca más de 20 sin ninguno
      else if (rnd() < (respiro ? 0.6 : 0.24)) f.zanas = 1 + Math.floor(rnd() * rnd() * 3);
      // troncos especiales: el que se hunde si tardas en saltar y el muelle, que te lanza más lejos
      if (!f.amigo && !f.objeto && !respiro) {
        const k = rnd();
        if (wy > 1500 && k < 0.06 + dif * 0.14) { f.tipo = 'hunde'; f.vx = 0; f.pisa = 0; }
        else if (wy > 2500 && k < 0.1 + dif * 0.18) { f.tipo = 'tortuga'; f.vx = 0; f.ciclo = rnd() * TORTUGA_CICLO; f.bajo = 0; }   // fauna.js
        else if (wy > 1200 && k > 0.88 && k <= 0.94) { f.tipo = 'peonza'; f.vx = 0; f.giro = rnd() * 6; }
        else if (wy > 400 && k > 0.94) { f.tipo = 'muelle'; f.vx = 0; f.boing = 0; }
      }
    }
  }
}

function avanzaRio(dt) {
  for (const t of RIO.troncos) {
    t.fase += dt; t.hunde = Math.max(0, t.hunde - dt * 4); if (t.boing) t.boing = Math.max(0, t.boing - dt * 1.6);
    if (!t.vx) continue;
    t.x += t.vx * dt;
    const [L, R] = orillas(t.wy);
    if (t.x < L + t.r + 1) { t.x = L + t.r + 1; t.vx = Math.abs(t.vx); }
    if (t.x > R - t.r - 1) { t.x = R - t.r - 1; t.vx = -Math.abs(t.vx); }
  }
  RIO.troncos = RIO.troncos.filter(t => t.wy > CAM.y - 60 || t === RIO.ultimo);
}

// «guion»: los primeros troncos puestos a mano (el tutorial), quietos: [a un lado, altura, radio, qué lleva]
function reiniciaRio(xSalida, guion) {
  RIO.troncos = []; RIO.cerrado = false; RIO.cuenta = 0; RIO.ultimoAmigo = -9; RIO.sinObjeto = 0; RIO.siguienteAmigo = Math.floor(rnd() * AMIGOS.length);
  const t = nuevoTronco(xSalida, 0, 27, 0); t.vx = 0; t.pisado = true;
  RIO.ultimo = t;
  for (const [dx, wy, r, lleva] of guion || []) {
    const o = nuevoTronco(xSalida + dx, wy, r, 0); o.vx = 0;
    if (lleva === 'zanas') o.zanas = 1; else if (lleva) { o.amigo = lleva; RIO.ultimoAmigo = Math.floor(wy / 40); }
    RIO.ultimo = o;
  }
  if (guion) TUTO.troncos = RIO.troncos.slice(1);
  generaRio(PAN.H + 200);
  return t;
}

/* ---------- las orillas ---------- */
function pintaRio(t) {
  const W = PAN.W, H = PAN.H, C = COL_RIO;
  pintaHierba();   // con el color del paisaje de cada altura (paisaje.js)
  // la hierba: manchas suaves más claras y más oscuras
  const paso = 22, k0 = Math.floor(CAM.y / paso) - 2, k1 = Math.ceil((CAM.y + H) / paso) + 3;
  for (let k = k0; k <= k1; k++) {
    const y = pantY(k * paso);
    for (let i = 0; i < 3; i++) {
      const h = hash(k, i + 10), x = h * W;
      elipse(x, y + i * 7, 6 + hash(k, i + 20) * 8, 2.5 + hash(k, i + 30) * 2, delPaisaje('manchas', k * paso, hash(k, i + 80))[hash(k, i + 70) < 0.5 ? 0 : 1], null);
    }
  }
  // el río: la arena de la orilla, el agua, y el barro que sube desde la ola
  G.beginPath();
  for (let y = -4; y <= H + 4; y += 4) G.lineTo(orillas(CAM.y + H - y)[0] - 5, y);
  for (let y = H + 4; y >= -4; y -= 4) G.lineTo(orillas(CAM.y + H - y)[1] + 5, y);
  G.closePath(); G.fillStyle = C.arena; G.fill();
  G.beginPath();
  for (let y = -4; y <= H + 4; y += 4) G.lineTo(orillas(CAM.y + H - y)[0], y);
  for (let y = H + 4; y >= -4; y -= 4) G.lineTo(orillas(CAM.y + H - y)[1], y);
  G.closePath();
  G.save(); G.clip();
  G.fillStyle = C.agua; G.fillRect(0, 0, W, H);
  const lado = G.createLinearGradient(0, 0, W, 0);
  lado.addColorStop(0, 'rgba(190,240,232,0.95)'); lado.addColorStop(0.2, 'rgba(127,211,207,0)'); lado.addColorStop(0.8, 'rgba(127,211,207,0)'); lado.addColorStop(1, 'rgba(190,240,232,0.95)');
  G.fillStyle = lado; G.fillRect(0, 0, W, H);
  const yo = pantY(OLA.wy);
  if (yo < H + 160) {
    const turbio = G.createLinearGradient(0, yo - 150, 0, yo);
    turbio.addColorStop(0, 'rgba(154,106,64,0)'); turbio.addColorStop(0.6, 'rgba(154,106,64,0.5)'); turbio.addColorStop(1, 'rgba(122,78,44,0.85)');
    G.fillStyle = turbio; G.fillRect(0, yo - 150, W, H - yo + 150);
  }
  // reflejos de la corriente
  const baja = t * 6;
  for (let k = Math.floor((CAM.y + baja) / 16) - 1; k <= Math.ceil((CAM.y + baja + H) / 16) + 1; k++) {
    const wy = k * 16 - baja, [L, R] = orillas(wy), y = pantY(wy), x = L + 6 + hash(k, 3) * (R - L - 18), l = 4 + hash(k, 4) * 7;
    G.beginPath(); G.moveTo(x, y); G.quadraticCurveTo(x + l / 2, y - 1.4, x + l, y); G.lineWidth = 0.9; G.strokeStyle = 'rgba(255,255,255,0.5)'; G.lineCap = 'round'; G.stroke();
  }
  G.restore();
  // lo de las orillas, de lo más lejano (arriba) a lo más cercano: piedras y juncos pegados al agua; tocones, árboles,
  // arbustos y flores en la hierba (los dibujos 3D)
  const cosas = [];
  const k2 = Math.floor(CAM.y / 10) - 3, k3 = Math.ceil((CAM.y + H) / 10) + 4;
  for (let k = k2; k <= k3; k++) for (const s of [0, 1]) {
    const wy = k * 10, [L, R] = orillas(wy), h = hash(k, s + 200);
    if (h < 0.3) cosas.push(['roca0', s ? R + 3 + h * 6 : L - 3 - h * 6, wy, 3.2 + hash(k, s + 210) * 2.4]);
    else if (h < 0.5) cosas.push(['juncos0', s ? R + 1 : L - 1, wy, 6 + hash(k, s + 220) * 3]);
  }
  for (let k = k0; k <= k1; k++) for (const s of [0, 1]) {
    const h = hash(k, s + 100), wy = k * paso + hash(k, s + 110) * 14, [L, R] = orillas(wy);
    const sitio = s ? W - R : L, x = s ? R + 10 + hash(k, 120 + s) * Math.max(1, sitio - 14) : L - 10 - hash(k, 120 + s) * Math.max(1, sitio - 14);
    const grandeArriba = hash(k - 1, s + 100) < 0.37;   // la fila de arriba ya tiene tocón, árbol o arbusto en esta orilla: aquí nada grande, que se montan
    if (h < 0.18 && !grandeArriba) cosas.push([hash(k, s + 130) < 0.5 ? 'tocon0' : 'tocon1', x, wy, 6.5 + hash(k, s + 140) * 2]);
    else if (h < 0.18) cosas.push([hash(k, s + 180) < 0.5 ? 'flor0' : 'flor1', x, wy, 7]);
    else if (h < 0.27) cosas.push([delPaisaje('arbol', wy, hash(k, s + 190)), s ? W - 4 - hash(k, 150) * 6 : 4 + hash(k, 151) * 6, wy, 9 + hash(k, s + 160) * 2]);
    else if (h < 0.37 && !grandeArriba) cosas.push([delPaisaje('arbusto', wy, hash(k, s + 190)), x, wy, 7 + hash(k, s + 170) * 2]);
    else if (h < 0.37) cosas.push([hash(k, s + 180) < 0.5 ? 'flor0' : 'flor1', x, wy, 7]);
    else if (h < 0.62) cosas.push([hash(k, s + 180) < 0.5 ? 'flor0' : 'flor1', x, wy, 7]);
    // la obra de Microblizz: conos, vallas y carteles (desde los 30 m)
    else if (h < 0.68 && wy > 300) { const o = hash(k, s + 230); cosas.push(o < 0.5 ? ['cono', x, wy, 5] : o < 0.8 ? ['valla', x, wy, 6] : ['cartel', x, wy, 7]); }
  }
  cosas.sort((a, b) => b[2] - a[2]);
  for (const [n, x, wy, tam] of cosas) { const y = pantY(wy); if (y > -40 && y < H + 50) sprite(n, x, y, tam); }
}

/* ---------- los troncos y lo que llevan ---------- */
function pintaTronco(tr, y, conejo) {
  const k = tr.tipo === 'hunde' ? Math.min(1, tr.pisa / ROMPE_SEG) : 0;   // cuánto le falta para romperse (0..1)
  const baja = (conejo ? 1.2 : 0) + tr.hunde * 1.6 + k * 2;
  y += baja + Math.sin(tr.fase * 2) * 0.5;
  const tiembla = k > 0.15 ? Math.sin(tr.fase * 70) * (k - 0.1) * 1.8 : 0, x = tr.x + tiembla;
  if (!(tr.bajo > 0.5)) elipse(tr.x + 2, y + tr.r * 0.32, tr.r * 1.08, tr.r * 0.6, 'rgba(40,110,120,0.28)', null);
  if (tr.tipo === 'hunde') pintaTroncoAgrietado(tr, x, y, k);   // agrietado: se va abriendo al pisarlo (rotura.js)
  else if (pintaEspecial(tr, x, y)) { /* la tortuga y la peonza: fauna.js */ }
  else sprite(GUARDA.piel && GUARDA.piel !== 'madera' ? 'piel_' + GUARDA.piel : 'tronco' + (tr.id % 3), x, y, tr.r);   // la piel del puesto de Lola
  if (tr.tipo === 'muelle') {
    // la gelatina rosa 3D con su cereza: tiembla siempre un poquito y, al caer encima, se aplasta y se estira
    const b = tr.boing, sq = 1 - b * 0.35 * Math.cos(b * 18) + Math.sin(tr.fase * 5) * 0.025;
    sprite('gelatina', x, y - tr.r * 0.08, tr.r * 0.92, 0, 1 + (1 - sq) * 0.6, sq);
  }
  return y;
}
function pintaTroncos(t, bajoConejo) {
  for (const tr of RIO.troncos) {
    const y0 = pantY(tr.wy);
    if (y0 < -50 || y0 > PAN.H + 40) continue;
    const y = pintaTronco(tr, y0, tr === bajoConejo);
    if (tr.barro) pintaBarroTronco(tr, y);
    if (tr.zanas) pintaZanasTronco(tr, y, t);
    if (tr.objeto) { elipse(tr.x, y + 1, 6, 2.4, 'rgba(40,110,120,0.25)', null); iconoObjeto(tr.objeto, tr.x, y - 6 + Math.sin(t * 4 + tr.id) * 1.2, 6); }
    if (tr.amigo) {
      // atrapado en un charco de barro, temblando, con su cartelito de SOS clavado en el tronco
      blanda([tr.x - 11, y + 1, tr.x - 4, y - 4, tr.x + 7, y - 3.5, tr.x + 12, y + 2, tr.x + 4, y + 6, tr.x - 7, y + 5.5], COL_RIO.barro, COL_RIO.barroO, 0.8);
      const f = Math.floor(t * 5 + tr.id) % 2;
      sprite(tr.amigo + '_susto' + f, tr.x + Math.sin(t * 40 + tr.id) * 0.3, y + 2, 12);
      elipse(tr.x - 8, y + 4, 1.6, 1, COL_RIO.barroO, null); elipse(tr.x + 9, y + 4.4, 1.3, 0.9, COL_RIO.barroO, null);
      aqui(tr.x + 11, y - 1, Math.sin(t * 4 + tr.id) * 0.12, 1, 1, () => {
        trazo(0, 0, 0, -20, 1.2, '#a06a3a');
        caja(-9, -29, 18, 11, 2, PASTEL.melocoton, OLC, 0.8);
        letras('SOS', 0, -23.2, 7.5, '#ffffff', { logo: true, borde: PASTEL.melocotonO, bw: 1.8 });
      });
    }
  }
}

;
// Fans of Jump · La ola de barro: sube desde abajo empujada por las excavadoras de Microblizz y cada vez va más deprisa.
// Si alcanza a CrazyBunny, se acabó. Nunca se queda muy atrás: si el conejo se aleja mucho, la ola le recorta distancia.
// La ola es una franja de barro 3D que se repite de lado a lado; al principio la empuja la topadora gigante de Microblizz,
// pegada a la ola los primeros 120 m, que luego se va quedando atrás (lo que te persigue es la ola).
'use strict';

const OLA = { wy: -120, vel: 0, activa: false, gotas: [], pala: -130, humo: [], tHumo: 0 };
const ATRAS_MAX = 210;   // lo más lejos que se queda la ola por detrás del conejo

function reiniciaOla(wyConejo) { Object.assign(OLA, { wy: wyConejo - 76, vel: 0, activa: false, gotas: [], pala: wyConejo - 86, humo: [], tHumo: 0 }); }

function avanzaOla(dt, wyConejo, metros) {
  if (!OLA.activa) return;
  OLA.vel = 12 + Math.min(34, metros * 0.09);
  OLA.wy += OLA.vel * dt;
  if (OLA.wy < wyConejo - ATRAS_MAX) OLA.wy += (wyConejo - ATRAS_MAX - OLA.wy) * Math.min(1, dt * 1.5);
  // salpicones de barro por delante de la ola
  if (Math.random() < dt * 10) OLA.gotas.push({ x: Math.random() * PAN.W, wy: OLA.wy + 2, vx: azar(-10, 10), vy: azar(25, 50), v: 0.8, r: azar(1, 2.2) });
  for (const g of OLA.gotas) { g.x += g.vx * dt; g.wy += g.vy * dt; g.vy -= 110 * dt; g.v -= dt; }
  OLA.gotas = OLA.gotas.filter(g => g.v > 0);
  // la topadora empuja la ola pegada a ella los primeros 120 m (se ve bien) y luego va más despacio: se queda atrás
  if (metros < 120) OLA.pala += (OLA.wy - 10 - OLA.pala) * Math.min(1, dt * 3);
  else OLA.pala += OLA.vel * 0.3 * dt;
}
// el humo del tubo de escape (también antes de salir)
function avanzaHumo(dt) {
  OLA.tHumo -= dt;
  if (OLA.tHumo <= 0) { OLA.tHumo = 0.22; OLA.humo.push({ x: PAN.W / 2 - 11 + azar(-1, 1), wy: OLA.pala - 20, r: 2.5, v: 1.4, vx: azar(-4, 2) }); }
  for (const h of OLA.humo) { h.v -= dt; h.r += dt * 5; h.wy += dt * 9; h.x += h.vx * dt; }
  OLA.humo = OLA.humo.filter(h => h.v > 0);
}

function pintaOla(t) {
  const W = PAN.W, H = PAN.H, y0 = pantY(OLA.wy);
  if (y0 > H + 60 && pantY(OLA.pala) > H + 10) return;
  // la franja de barro 3D, repetida a lo ancho (se mueve sola: 6 fotogramas)
  const c = ATLAS.cuadros['ola' + Math.floor(t * 8) % 6], ancho = 130, k = ancho / c[2], alto = c[3] * k, arriba = y0 - alto * 0.34;
  const fondo = G.createLinearGradient(0, arriba + alto - 4, 0, H);
  fondo.addColorStop(0, '#7a4a28'); fondo.addColorStop(1, '#4e2e16');
  G.fillStyle = fondo; G.fillRect(0, arriba + alto * 0.8, W, Math.max(0, H - arriba - alto * 0.8));
  if (laminaLista) for (let x = -((t * 3) % ancho); x < W; x += ancho - 0.5) G.drawImage(LAMINA, c[0], c[1], c[2], c[3], x, arriba, ancho, alto);
  // la topadora gigante (se queda atrás) y su humo
  const yp = pantY(OLA.pala);
  if (yp < H + 10) {
    const p = ATLAS.cuadros['topadora' + Math.floor(t * 10) % 4], ap = W * 0.84, kp = ap / p[2];   // de orilla a orilla
    if (laminaLista) G.drawImage(LAMINA, p[0], p[1], p[2], p[3], W / 2 - ap / 2, yp - 4, ap, p[3] * kp);
  }
  for (const h of OLA.humo) { G.globalAlpha = Math.min(0.7, h.v * 0.6); elipse(h.x, pantY(h.wy), h.r, h.r * 0.85, vol(h.x, pantY(h.wy), h.r, h.r, '#e4e0ea'), null); G.globalAlpha = 1; }
  // salpicones de barro brillante
  for (const g of OLA.gotas) { const y = pantY(g.wy); elipse(g.x, y, g.r, g.r, vol(g.x, y, g.r, g.r, '#8a5530'), '#4a2a14', 0.5); }
}

;
// Fans of Jump · Los efectos: ondas en el agua al caer, salpicones, estrellitas del PERFECTO, corazones al rescatar y los
// números que suben. Viven en medidas del mundo (x, wy) y se van apagando.
'use strict';

const FX = [];
function onda(x, wy, r = 10, color = 'rgba(255,255,255,0.8)') { FX.push({ t: 'onda', x, wy, r, v: 0.6, v0: 0.6, color }); }
function salpica(x, wy, n, color) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = azar(18, 46); FX.push({ t: 'gota', x, wy, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, z: 0, vz: azar(30, 60), r: azar(0.9, 1.8), color, v: 1 }); }
}
function estrellas(x, wy, n = 6, color = '#ffe066') {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; FX.push({ t: 'estrella', x, wy, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, r: azar(2, 3.2), giro: Math.random() * 3, color, v: 0.7, v0: 0.7 }); }
}
function corazones(x, wy, n = 4) {
  for (let i = 0; i < n; i++) FX.push({ t: 'corazon', x: x + azar(-8, 8), wy: wy + azar(4, 14), vx: azar(-8, 8), vy: azar(18, 32), r: azar(2, 3), v: 1, v0: 1 });
}
// un número o un aviso que sube (en la pantalla, encima del conejo)
function aviso(txt, x, wy, color = '#fff8ea', size = 9) { FX.push({ t: 'texto', txt, x, wy, color, size, v: 1.1, v0: 1.1 }); }

function avanzaFx(dt) {
  for (const f of FX) {
    f.v -= dt;
    if (f.t === 'gota' || f.t === 'gotaG') { f.x += f.vx * dt; f.wy += f.vy * dt; f.z += f.vz * dt; f.vz -= 160 * dt; if (f.z < 0) { f.v = 0; if (f.t === 'gotaG' && Math.random() < 0.4) onda(f.x, f.wy, 2.5, 'rgba(255,255,255,0.6)'); } }
    else if (f.t === 'estrella' || f.t === 'corazon') { f.x += f.vx * dt; f.wy += f.vy * dt; f.vx *= 0.92; f.vy *= 0.92; f.giro = (f.giro || 0) + dt * 5; }
    else if (f.t === 'texto') f.wy += dt * 16;
    else if (f.t === 'burbuja') f.wy += dt * 3;
    else if (f.t === 'petalo') { f.x += f.vx * dt; f.wy += f.vy * dt; f.vx *= 0.94; f.vy = f.vy * 0.94 - 14 * dt; f.giro += dt * 7; }
  }
  for (let i = FX.length - 1; i >= 0; i--) if (FX[i].v <= 0) FX.splice(i, 1);
}

function estrellaForma(x, y, r, a, color) {
  const p = [];
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.42 : r, b = a + i * Math.PI / 4; p.push(x + Math.cos(b) * rr, y + Math.sin(b) * rr); }
  forma(p, color, OLC, 0.6);
}
function corazonForma(x, y, r, color) {
  G.beginPath(); G.moveTo(x, y + r * 0.9);
  G.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.4, x, y - r * 0.5);
  G.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
  pinta(color, OLC, 0.6);
}

// capa: 'agua' (ondas, debajo de todo) o 'aire' (lo demás, encima)
function pintaFx(capa) {
  for (const f of FX) {
    const y = pantY(f.wy);
    if (capa === 'agua') {
      if (f.t !== 'onda') continue;
      const k = 1 - f.v / f.v0;
      G.globalAlpha = Math.max(0, 1 - k); elipse(f.x, y + 2, f.r + k * 12, (f.r + k * 12) * 0.6, null, f.color, 1.2 * (1 - k) + 0.3); G.globalAlpha = 1;
      continue;
    }
    if (f.t === 'gota') elipse(f.x, y - f.z, f.r, f.r, f.color, null);
    else if (f.t === 'gotaG') {   // gota grande y brillante, alargada al caer
      const st = Math.min(1.6, 1 + Math.abs(f.vz) / 120);
      elipse(f.x, y - f.z, f.r / Math.sqrt(st), f.r * st, f.color, 'rgba(70,140,160,0.45)', 0.35);
      elipse(f.x - f.r * 0.3, y - f.z - f.r * 0.4, f.r * 0.32, f.r * 0.32, f.luz, null);
    } else if (f.t === 'columna') {   // la columna de agua del golpe: sube y se deshace
      const k = 1 - f.v / f.v0, h = Math.sin(Math.min(1, k * 1.3) * Math.PI) * 26, w = 4 + k * 5;
      G.globalAlpha = Math.max(0, 1 - k * 0.8);
      blanda([f.x - w, y, f.x - w * 0.45, y - h * 0.6, f.x, y - h, f.x + w * 0.45, y - h * 0.6, f.x + w, y], f.color, 'rgba(61,42,92,0.3)', 0.5);
      G.globalAlpha = 1;
    } else if (f.t === 'espuma') {   // la espuma alrededor, que se abre y se va
      const k = 1 - f.v / f.v0;
      G.globalAlpha = Math.max(0, 1 - k);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = 8 + k * 14; elipse(f.x + Math.cos(a) * rr, y + 2 + Math.sin(a) * rr * 0.5, 3.2 - k * 2, 2 - k, f.color, null); }
      G.globalAlpha = 1;
    }
    else if (f.t === 'estrella') { G.globalAlpha = Math.min(1, f.v / f.v0 * 2); estrellaForma(f.x, y, f.r, f.giro, f.color); G.globalAlpha = 1; }
    else if (f.t === 'petalo') { G.globalAlpha = Math.min(1, f.v * 2); aqui(f.x, y - 8, f.giro, 1, Math.abs(Math.sin(f.giro)) * 0.6 + 0.4, () => elipse(0, 0, f.r, f.r * 0.6, f.color, 'rgba(200,120,150,0.5)', 0.3)); G.globalAlpha = 1; }
    else if (f.t === 'burbuja') { const k = 1 - f.v / f.v0; G.globalAlpha = 1 - k; elipse(f.x, y - k * 4, 1 + k * 1.6, 1 + k * 1.6, 'rgba(230,255,250,0.5)', '#ffffff', 0.5); G.globalAlpha = 1; }
    else if (f.t === 'corazon') { G.globalAlpha = Math.min(1, f.v * 2); corazonForma(f.x, y, f.r, '#ff7aa8'); G.globalAlpha = 1; }
    else if (f.t === 'texto') {
      const k = 1 - f.v / f.v0, s = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15));
      G.globalAlpha = Math.min(1, f.v * 2.5);
      letras(f.txt, f.x, y - 34, f.size * s, f.color, { borde: OLC, bw: 2.2 });
      G.globalAlpha = 1;
    }
  }
}

;
// Fans of Jump · El tronco agrietado que se rompe (dibujos 3D tronco_grieta y tronco_mitad0/1 del estudio): al pisarlo, la grieta
// se abre poco a poco (las dos mitades se separan y tiembla); al romperse hace ¡CRAC!, la pantalla tiembla, las dos mitades se abren
// hacia los lados, se inclinan y se hunden con su chapuzón, saltan astillas girando y sale una nube de serrín.
// (Las mitades: tronco_mitad1 es la que se ve a la izquierda y tronco_mitad0 la de la derecha; la cámara mira desde atrás.)
'use strict';

const ROTURA = { trozos: [], astillas: [], serrin: [] };
const ROTURA_SEG = 1.1;
const MITAD = { '-1': 'tronco_mitad1', '1': 'tronco_mitad0' };

// cómo se dibuja un tronco agrietado: entero con su grieta y, cuanto más lo pisas, partido y abriéndose
function pintaTroncoAgrietado(tr, x, y, k) {
  if (k < 0.3) { sprite('tronco_grieta', x, y, tr.r); return; }
  const g = Math.pow((k - 0.3) / 0.7, 1.5) * 5.5;
  sprite(MITAD[-1], x - g, y, tr.r, -g * 0.02); sprite(MITAD[1], x + g, y, tr.r, g * 0.02);
  if (Math.random() < 0.25) ROTURA.astillas.push(astilla(x + azar(-2, 2), tr.wy, 0.6));
}
const astilla = (x, wy, fuerza = 1) => ({ x, wy, vx: azar(-30, 30) * fuerza, vy: azar(-10, 14) * fuerza, z: 3, vz: azar(30, 70) * fuerza, giro: Math.random() * 6, vgiro: azar(-14, 14), l: azar(2.2, 4.2) * (0.6 + fuerza * 0.4), c: Math.random() < 0.6 ? '#f7dcae' : '#c98a4a', v: 2 });

function rompeTronco(t) {
  for (const lado of [-1, 1]) ROTURA.trozos.push({ x: t.x, wy: t.wy, r: t.r, lado, t: 0, chof: false });
  for (let i = 0; i < 16; i++) ROTURA.astillas.push(astilla(t.x + azar(-4, 4), t.wy, 1));
  for (let i = 0; i < 9; i++) ROTURA.serrin.push({ x: t.x + azar(-10, 10), wy: t.wy + azar(-4, 6), r: azar(2, 4), t: -i * 0.03 });
  onda(t.x, t.wy, t.r); salpica(t.x, t.wy, 10, colorAgua(t.wy, 0.6));
  aviso(tr('¡Crac!'), t.x, t.wy + 38, '#ffb36a', 15); SONIDO.crac(); vibra([40, 30, 60]);
  JUEGO.temblor = Math.max(JUEGO.temblor, GUARDA.suave ? 0 : 0.22);
}
function avanzaRotura(dt) {
  const R = ROTURA;
  for (const p of R.trozos) {
    p.t += dt;
    if (!p.chof && p.t > 0.32) { p.chof = true; const x = p.x + p.lado * 14; onda(x, p.wy, p.r * 0.7); salpica(x, p.wy, 7, colorAgua(p.wy, 0.6)); }
  }
  R.trozos = R.trozos.filter(p => p.t < ROTURA_SEG);
  for (const a of R.astillas) {
    a.x += a.vx * dt; a.wy += a.vy * dt; a.z += a.vz * dt; a.vz -= 170 * dt; a.giro += a.vgiro * dt;
    if (a.z < 0 && a.v > 0) { a.v = 0; if (Math.random() < 0.4) onda(a.x, a.wy, 2, 'rgba(255,255,255,0.6)'); }
  }
  R.astillas = R.astillas.filter(a => a.v > 0);
  for (const s of R.serrin) s.t += dt;
  R.serrin = R.serrin.filter(s => s.t < 0.9);
}
function pintaRotura() {
  const R = ROTURA;
  for (const p of R.trozos) {
    // se abren deprisa, se inclinan y se hunden (lo de debajo del agua no se ve)
    const k = p.t / ROTURA_SEG, e = Math.min(1, p.t / 0.22), sale = 1 - (1 - e) * (1 - e);
    const dx = p.lado * (11 * sale + 10 * k), sube = Math.sin(Math.min(1, p.t / 0.32) * Math.PI) * 4, baja = Math.max(0, p.t - 0.32) * 16;
    const y = pantY(p.wy);
    G.save(); G.beginPath(); G.rect(0, 0, PAN.W, y + p.r * 0.62); G.clip();   // la línea del agua, por la mitad del canto
    G.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 2.2));
    sprite(MITAD[p.lado], p.x + dx, y - sube + baja, p.r, p.lado * 0.45 * e);
    G.restore();
  }
  for (const s of R.serrin) {
    if (s.t < 0) continue;
    const k = s.t / 0.9; G.globalAlpha = 0.7 * (1 - k);
    elipse(s.x, pantY(s.wy) - 6 - k * 10, s.r * (1 + k * 1.6), s.r * (1 + k * 1.6) * 0.8, '#f4dcb0', null);
    G.globalAlpha = 1;
  }
  for (const a of R.astillas) {
    const y = pantY(a.wy) - a.z;
    aqui(a.x, y, a.giro, 1, 1, () => caja(-a.l / 2, -0.55, a.l, 1.1, 0.5, a.c, 'rgba(90,50,25,0.7)', 0.35));
  }
}

;
// Fans of Jump · Los PAISAJES del bosque, que cambian al avanzar: primavera, otoño (desde 1.500 m), los cerezos (3.000 m), la
// noche con luna y luciérnagas (5.000 m) y el amanecer antes de llegar a la madriguera (9.500 m). Cada uno tiene su hierba, sus
// árboles y arbustos 3D y lo que vuela (pétalos, hojas o luciérnagas). El cambio es suave: se mezcla en 60 m.
'use strict';

const PAISAJES = [
  { m: 0, hierba: '#a8d66b', manchas: ['rgba(150,200,90,0.5)', 'rgba(195,230,140,0.5)'], arbol: 'arbol0', arbusto: 'arbusto0', vuela: ['#ffc4d8', '#ffffff'] },
  { m: 1500, txt: '¡Llega el otoño!', hierba: '#cdbf62', manchas: ['rgba(190,150,70,0.45)', 'rgba(240,205,120,0.5)'], arbol: 'arbol_otono', arbusto: 'arbusto_otono', vuela: ['#ff9a3c', '#e8862a', '#ffd84a'] },
  { m: 3000, txt: '¡El bosque de los cerezos!', hierba: '#b2db88', manchas: ['rgba(150,200,110,0.5)', 'rgba(255,205,225,0.55)'], arbol: 'arbol_cerezo', arbusto: 'arbusto_cerezo', vuela: ['#ffb3cf', '#ffd6ea', '#ffffff'] },
  { m: 5000, txt: '¡Se hace de noche!', hierba: '#86b070', manchas: ['rgba(80,130,90,0.5)', 'rgba(160,210,170,0.4)'], arbol: 'arbol_noche', arbusto: 'arbusto_noche', vuela: ['#fff27a'], noche: 1 },
  { m: 9500, txt: '¡Amanece!', hierba: '#b4dc72', manchas: ['rgba(150,200,90,0.5)', 'rgba(255,225,150,0.5)'], arbol: 'arbol0', arbusto: 'arbusto0', vuela: ['#ffd84a', '#ffffff', '#ffc4d8'] },
];
const CAMBIO_PAISAJE = 600;   // en medidas del mundo: 60 m
const LUCES = [];             // las luciérnagas (en la pantalla)

function indicePaisaje(wy) { let i = 0; PAISAJES.forEach((p, j) => { if (wy >= p.m * 10) i = j; }); return i; }
// los dos paisajes que se mezclan a esa altura y cuánto del nuevo (0..1)
function mezclaPaisaje(wy) {
  const i = indicePaisaje(wy);
  if (!i) return { a: PAISAJES[0], b: PAISAJES[0], k: 1 };
  return { a: PAISAJES[i - 1], b: PAISAJES[i], k: Math.min(1, (wy - PAISAJES[i].m * 10) / CAMBIO_PAISAJE) };
}
function mezclaColor(c1, c2, k) {
  const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16), m = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return `rgb(${m(16)},${m(8)},${m(0)})`;
}
const hierbaEn = wy => { const { a, b, k } = mezclaPaisaje(wy); return mezclaColor(a.hierba, b.hierba, k); };
// lo de un paisaje (árbol, arbusto, manchas): en la mezcla, unos del viejo y otros del nuevo según su azar «h»
const delPaisaje = (que, wy, h) => { const { a, b, k } = mezclaPaisaje(wy); return (h < k ? b : a)[que]; };
const nocheEn = wy => { const { a, b, k } = mezclaPaisaje(wy); return (a.noche || 0) * (1 - k) + (b.noche || 0) * k; };
const nocheAhora = () => nocheEn(CAM.y + PAN.H * 0.5);

// el fondo de hierba de la pantalla, con el color de cada altura
function pintaHierba() {
  const W = PAN.W, H = PAN.H, g = G.createLinearGradient(0, H, 0, 0);
  for (const k of [0, 0.5, 1]) g.addColorStop(k, hierbaEn(CAM.y + H * k));
  G.fillStyle = g; G.fillRect(0, 0, W, H);
}

function avanzaPaisaje(dt) {
  const J = JUEGO, i = indicePaisaje(J.conejo ? J.conejo.wy : 0), p = PAISAJES[i];
  if (J.modo === 'juego' && i > (J.paisaje || 0)) { J.paisaje = i; bandera(tr(p.txt), PASTEL.menta); SONIDO.meta(); }
  // lo que vuela cambia de color con el paisaje
  const { a, b, k } = mezclaPaisaje(CAM.y + PAN.H * 0.5);
  BONITO.petalos.forEach((q, j) => { const pal = (j / BONITO.petalos.length < k ? b : a).vuela; q.c = pal[j % pal.length]; });
  // las luciérnagas de la noche
  const n = nocheAhora();
  while (n > 0.05 && LUCES.length < 16) LUCES.push({ x: Math.random() * PAN.W, y: Math.random() * PAN.H, f: Math.random() * 6, v: azar(4, 9) });
  for (const l of LUCES) { l.f += dt; l.x += Math.cos(l.f * 0.7) * l.v * dt; l.y += Math.sin(l.f * 0.9) * l.v * dt + 3 * dt; if (l.y > PAN.H + 5) { l.y = -5; l.x = Math.random() * PAN.W; } }
  if (n <= 0.05) LUCES.length = 0;
}

// la noche: el mundo más oscuro y azul, la luna arriba y las luciérnagas brillando (encima del mundo, debajo del marcador)
function pintaNoche(t) {
  const n = nocheAhora();
  if (n < 0.02) return;
  const W = PAN.W, H = PAN.H;
  G.save();
  G.globalCompositeOperation = 'multiply'; G.fillStyle = mezclaColor('#ffffff', '#6a74c8', n * 0.85); G.fillRect(0, 0, W, H);
  G.globalCompositeOperation = 'lighter';
  // la luna, con su halo
  const mx = W * 0.82, my = H * 0.1, halo = G.createRadialGradient(mx, my, 3, mx, my, 40);
  halo.addColorStop(0, `rgba(255,250,210,${0.5 * n})`); halo.addColorStop(1, 'rgba(255,250,210,0)');
  G.fillStyle = halo; G.fillRect(mx - 40, my - 40, 80, 80);
  for (const l of LUCES) {
    const brillo = (0.5 + 0.5 * Math.sin(l.f * 3)) * n, g = G.createRadialGradient(l.x, l.y, 0, l.x, l.y, 7);
    g.addColorStop(0, `rgba(255,245,140,${0.9 * brillo})`); g.addColorStop(1, 'rgba(255,245,140,0)');
    G.fillStyle = g; G.fillRect(l.x - 7, l.y - 7, 14, 14);
  }
  G.restore();
  G.globalAlpha = n; elipse(mx, my, 9, 9, '#fffbe0', null); elipse(mx + 3, my - 2, 2, 2, 'rgba(230,225,190,0.9)', null); elipse(mx - 3, my + 3, 1.4, 1.4, 'rgba(230,225,190,0.9)', null); G.globalAlpha = 1;
}

;
// Fans of Jump · La VIDA DEL RÍO y los troncos con truco:
// · patitos: familias (mamá y dos patitos) que nadan de orilla a orilla, con su estela
// · ranas: sentadas en un nenúfar junto a la orilla; cuando CrazyBunny se acerca, saltan al agua (¡croac!)
// · peces: de vez en cuando uno salta haciendo un arco
// · la TORTUGA gigante (desde 250 m): su caparazón hace de tronco, pero cada pocos segundos se sumerge; burbujas y temblor
//   avisan antes. Si sigues encima, ¡glub!, al agua
// · el tronco PEONZA (desde 120 m): gira; si no caes en el centro, das vueltas con él (y apuntar cuesta más)
// La obra de Microblizz (conos, vallas y carteles en las orillas) sale en pintaRio (rio.js).
'use strict';

const TORTUGA_CICLO = 5.8;   // segundos: 3,2 arriba, 0,9 avisando, 1,3 abajo y 0,4 subiendo
const PEONZA_VEL = 2.4;      // vueltas de la peonza (radianes por segundo)
const FAUNA = { ranas: new Map(), peces: [], proxPez: 3 };
function reiniciaFauna() { VIENEN.length = 0; FAUNA.ranas.clear(); FAUNA.peces = []; FAUNA.proxPez = 3; LUCES.length = 0; JUEGO.paisaje = 0; }

/* ---------- los troncos con truco ---------- */
function bajoTortuga(c) {
  if (c < 3.2) return 0;
  if (c < 4.1) return (c - 3.2) / 0.9 * 0.3;
  if (c < 5.4) return Math.min(1, 0.3 + (c - 4.1) * 3);
  return 1 - (c - 5.4) / 0.4;
}
function avanzaEspeciales(dt) {
  const J = JUEGO, c = J.conejo;
  for (const t of RIO.troncos) {
    if (t.tipo === 'tortuga') {
      t.ciclo = (t.ciclo + dt) % TORTUGA_CICLO; t.bajo = bajoTortuga(t.ciclo);
      if (t.ciclo > 3.2 && t.ciclo < 4.2 && Math.random() < dt * 14) FX.push({ t: 'burbuja', x: t.x + azar(-t.r, t.r) * 0.7, wy: t.wy + azar(-4, 4), v: 0.7, v0: 0.7 });
      if (c.tronco === t && t.bajo > 0.6 && J.modo === 'juego') {
        c.tronco = null; aviso(tr('¡Glub!'), c.x, c.wy + 26, '#9fe3ff', 11); onda(t.x, t.wy, t.r); alAgua('tortuga');
      }
    } else if (t.tipo === 'peonza') {
      t.giro += PEONZA_VEL * dt;
      if (c.tronco === t && !c.salto) {
        // das vueltas con ella (en el centro, casi nada)
        const a = PEONZA_VEL * dt, u = c.owy / APLASTA, ox = c.ox * Math.cos(a) - u * Math.sin(a), ou = c.ox * Math.sin(a) + u * Math.cos(a);
        c.ox = ox; c.owy = ou * APLASTA;
      }
    }
  }
}
// ¿se puede caer en él ahora? (la tortuga sumergida, no)
const troncoPisable = t => !(t.tipo === 'tortuga' && t.bajo > 0.55);
// a qué tronco volver cuando te sacan del agua (casco, MeerCat, Lola en el tutorial o la segunda oportunidad): el último que
// pisaste si sigue ahí y se puede pisar, y si no, el más alto por debajo de ti que no esté hundido ni a punto de hundirse y
// quede por delante de la ola; si es una tortuga, sale a flote, y si está agrietado, se le cura la grieta. Así nunca pagas
// una oportunidad para morir en el mismo instante.
// Siempre cerca de donde caíste: los troncos que ya salieron por abajo de la pantalla no existen, así que uno lejano te dejaría sin nada a tiro.
function troncoSeguro(c, margenOla = 20) {
  const vale = o => o.wy > OLA.wy + margenOla && !(o.tipo === 'tortuga' && (o.bajo > 0.2 || o.ciclo > 2.6)) && !o.final;
  const cerca = o => Math.abs(o.wy - c.wy);
  let t = c.ultimo && RIO.troncos.includes(c.ultimo) && vale(c.ultimo) && cerca(c.ultimo) < SALTO_MAX ? c.ultimo : null;
  if (!t) t = RIO.troncos.filter(o => vale(o) && cerca(o) < SALTO_MAX * 1.5).sort((a, b) => cerca(a) - cerca(b))[0];   // el que vale más cercano
  if (!t) t = RIO.troncos.filter(o => !o.final).sort((a, b) => cerca(a) - cerca(b))[0];   // si no, el más cercano, y se le cura lo que tenga
  if (!t) t = RIO.troncos[RIO.troncos.length - 1];
  if (t.tipo === 'tortuga') { t.ciclo = 0; t.bajo = 0; }
  if (t.tipo === 'hunde') t.pisa = 0;
  return t;
}
function alCaerEspecial(t) {
  const c = JUEGO.conejo;
  if (t.tipo === 'peonza' && Math.hypot(c.ox, c.owy / APLASTA) > t.r * 0.25) { aviso(tr('¡Wiii!'), c.x, c.wy + 34, '#c46aff', 10); SONIDO.boing(); }
}
function pintaEspecial(tr_, x, y) {
  if (tr_.tipo === 'peonza') { sprite('peonza' + (Math.floor(tr_.giro / (Math.PI / 8)) % 4), x, y, tr_.r); return true; }
  if (tr_.tipo !== 'tortuga') return false;
  // a flote se ve entera (la línea del agua, por debajo del caparazón); al hundirse, la línea sube y la tapa
  const b = tr_.bajo, tiembla = tr_.ciclo > 3.2 && tr_.ciclo < 4.1 ? Math.sin(tr_.fase * 60) * 0.8 : 0, linea = y + tr_.r * (0.32 + (1 - Math.min(1, b * 2)) * 0.4);
  if (b > 0.98) { elipse(x, linea - 2, tr_.r * 0.8, tr_.r * 0.3, null, 'rgba(255,255,255,0.55)', 0.8); return true; }   // abajo: solo su onda
  G.save(); G.beginPath(); G.rect(x - tr_.r * 2, y - tr_.r * 3, tr_.r * 4, linea - (y - tr_.r * 3)); G.clip();
  sprite('tortuga', x + tiembla, y + b * tr_.r * 0.7, tr_.r * 1.05, 0, 1, 1, 1 - b * 0.5);
  G.restore();
  if (b > 0.05) elipse(x, linea - 1, tr_.r * (0.9 - b * 0.2), tr_.r * 0.3, null, 'rgba(255,255,255,0.6)', 0.8);
  return true;
}

/* ---------- los animales del río (adorno) ---------- */
const BANDA_PATOS = 480, BANDA_RANAS = 330;
function avanzaFauna(dt) {
  const J = JUEGO, c = J.conejo, W = PAN.W, H = PAN.H;
  avanzaPaisaje(dt);
  avanzaEspeciales(dt);
  // las ranas saltan al agua cuando llega CrazyBunny
  for (let n = Math.floor(CAM.y / BANDA_RANAS) - 1; n <= Math.ceil((CAM.y + H) / BANDA_RANAS); n++) {
    const r = rana(n);
    if (!r) continue;
    const e = FAUNA.ranas.get(n) || { t: -1 };
    if (e.t < 0 && c && c.wy > r.wy - 80) { e.t = 0; SONIDO.croac(); }
    if (e.t >= 0 && e.t < 1) { e.t += dt / 0.55; if (e.t >= 1) { onda(r.x + r.dir * 24, r.wy + 4, 6); salpica(r.x + r.dir * 24, r.wy + 4, 5, 'rgba(255,255,255,0.9)'); } }
    FAUNA.ranas.set(n, e);
  }
  for (const k of FAUNA.ranas.keys()) if ((k + 2) * BANDA_RANAS < CAM.y) FAUNA.ranas.delete(k);
  // un pez salta de vez en cuando
  FAUNA.proxPez -= dt;
  if (FAUNA.proxPez <= 0 && J.modo !== 'menu') {
    FAUNA.proxPez = azar(2.5, 5.5);
    const wy = CAM.y + azar(H * 0.3, H * 0.8), [L, R] = orillas(wy), x = azar(L + 15, R - 15), dir = x < W / 2 ? 1 : -1;
    if (!RIO.troncos.some(t => Math.hypot(t.x - x, t.wy - wy) < t.r + 20)) { FAUNA.peces.push({ x, wy, dir, t: 0 }); onda(x, wy, 5); salpica(x, wy, 4, 'rgba(255,255,255,0.9)'); }
  }
  for (const p of FAUNA.peces) { p.t += dt / 0.9; if (p.t >= 1 && !p.chof) { p.chof = true; onda(p.x + p.dir * 30, p.wy, 5); salpica(p.x + p.dir * 30, p.wy, 4, 'rgba(255,255,255,0.9)'); } }
  FAUNA.peces = FAUNA.peces.filter(p => p.t < 1);
}
// la rana de cada tramo (o ninguna): siempre la misma, junto a una orilla
function rana(n) {
  if (n < 1 || hash(n, 910) > 0.45 || n * BANDA_RANAS > FINAL_WY - 200) return null;
  const wy = n * BANDA_RANAS + 120, [L, R] = orillas(wy), lado = hash(n, 911) < 0.5;
  return { wy, x: lado ? R - 12 : L + 12, dir: lado ? -1 : 1 };
}
// en el agua, debajo de los troncos: patitos, ranas y peces
function pintaFauna(t) {
  const W = PAN.W, H = PAN.H;
  for (let n = Math.floor(CAM.y / BANDA_PATOS) - 1; n <= Math.ceil((CAM.y + H) / BANDA_PATOS); n++) {
    if (n < 1 || hash(n, 900) > 0.55 || n * BANDA_PATOS > FINAL_WY - 300) continue;
    const wy = n * BANDA_PATOS + 200, [L, R] = orillas(wy), mitad = (R - L) / 2 - 22, cx = (L + R) / 2;
    const fase = t * 0.12 + n * 1.7, x = cx + Math.sin(fase) * mitad, dir = Math.cos(fase) >= 0 ? 1 : -1;
    [[0, 0, 5.2], [-10, 3, 3.6], [-18, 5, 3.6]].forEach(([dx, dwy, tam], i) => {
      const px = x + dx * dir, y = pantY(wy + dwy) + Math.sin(t * 3 + i) * 0.5;
      if (y < -10 || y > H + 10) return;
      elipse(px - dir * tam * 0.6, y + 1, tam * 0.9, tam * 0.3, 'rgba(255,255,255,0.35)', null);
      sprite('patito', px, y, tam, Math.sin(t * 3 + i) * 0.05, -dir, 1);
    });
  }
  for (let n = Math.floor(CAM.y / BANDA_RANAS) - 1; n <= Math.ceil((CAM.y + H) / BANDA_RANAS); n++) {
    const r = rana(n);
    if (!r) continue;
    const y = pantY(r.wy), e = FAUNA.ranas.get(n) || { t: -1 };
    sprite('nenufar_mini', r.x, y, 7);
    if (e.t < 0) sprite('rana', r.x, y - 1, 4.6, 0, 1, 1 + Math.sin(t * 4 + n) * 0.04);
    else if (e.t < 1) sprite('rana_salta', r.x + r.dir * 24 * e.t, y - 1 - Math.sin(Math.PI * e.t) * 12, 4.6, r.dir * 0.4);
  }
  for (const p of FAUNA.peces) {
    const k = p.t, x = p.x + p.dir * 30 * k, y = pantY(p.wy) - Math.sin(Math.PI * k) * 16;
    sprite('pez', x, y, 5, p.dir * (Math.PI / 2) * (1 - 2 * k) * 0.8 + (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2) * 0.3, p.dir, 1);
  }
}

;
// Fans of Jump · Sonido: el altavoz, el motor de música y las canciones son los de la serie (core/js/sistema/sonido.js y
// core/js/serie/canciones.js, que core carga antes; todo se crea con código, sin archivos). Aquí está lo que ese motor pide a
// cada juego (volumen y silencio), los efectos propios del juego (con tone y noise del motor) y qué canción suena:
// la de los Animales Locos, más deprisa con la racha y en la Fiebre arcoíris, más en cada nivel de la fiesta; al final, la de ganar o la de perder.
'use strict';

// lo que pide el motor de la serie
// al acabar las canciones cortas (ganar, perder) vuelve SAVE.menuMus: la de los Animales Locos (js/guardado.js)
function musicUpdate() { /* la canción la elige vigilaMusica (más abajo) */ }
const sonidoApagado = () => !GUARDA.efectos && !GUARDA.musica;
const volGeneral = () => 1;
const volMusica = () => GUARDA.musica;
const v = x => x * GUARDA.efectos;   // los efectos, con su volumen

const SONIDO = {
  salto: () => tone(220, 520, 0.16, 'square', v(0.08)),
  cae: () => { tone(160, 70, 0.12, 'triangle', v(0.2)); noise(0.08, v(0.08), 500); },
  perfecto: () => { tone(660, 660, 0.07, 'square', v(0.07)); tone(990, 990, 0.1, 'square', v(0.07), 0.07); },
  zana: () => tone(880, 1320, 0.08, 'square', v(0.06)),
  rescate: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.09, 'square', v(0.07), i * 0.07)),
  uy: () => tone(400, 160, 0.25, 'sawtooth', v(0.07)),
  racha: () => [660, 880, 1100].forEach((f, i) => tone(f, f * 1.02, 0.08, 'triangle', v(0.07), i * 0.05)),
  fiebre: () => [523, 659, 784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.1, 'square', v(0.06), i * 0.06)),
  meta: () => [784, 988, 1175].forEach((f, i) => tone(f, f, 0.16, 'triangle', v(0.09), i * 0.09)),
  boton: () => tone(700, 900, 0.05, 'triangle', v(0.06)),
  compra: () => [880, 1320].forEach((f, i) => tone(f, f, 0.08, 'square', v(0.06), i * 0.07)),
  clonk: () => { tone(880, 440, 0.12, 'square', v(0.07)); tone(1320, 660, 0.18, 'triangle', v(0.06), 0.03); },
  crac: () => { noise(0.18, v(0.18), 1800); tone(240, 90, 0.2, 'sawtooth', v(0.06)); },
  boing: () => [330, 494, 660].forEach((f, i) => tone(f, f * 1.25, 0.09, 'triangle', v(0.07), i * 0.06)),
  dron: () => { tone(140, 180, 0.5, 'sawtooth', v(0.03)); tone(150, 120, 0.5, 'sawtooth', v(0.03), 0.5); },
  // la fiesta de la Fiebre: una fanfarria que sube más alto en cada nivel y la gente vitoreando (ruido que sube y baja)
  fiesta: n => { [523, 659, 784, 1046, 1318].slice(0, 2 + n).forEach((f, i) => tone(f * (1 + n * 0.06), f * (1 + n * 0.06), 0.12, 'square', v(0.06), i * 0.06)); for (let i = 0; i < 3; i++) noise(0.25, v(0.05 + n * 0.01), 2600 + i * 500, 'bandpass', i * 0.12); },
  silbato: () => { tone(1800, 2200, 0.12, 'square', v(0.05)); tone(1900, 2300, 0.2, 'square', v(0.05), 0.15); },
  cohete: () => { noise(0.6, v(0.12), 900); tone(200, 900, 0.5, 'sawtooth', v(0.05)); },
  croac: () => { tone(220, 160, 0.09, 'square', v(0.04)); tone(240, 170, 0.09, 'square', v(0.04), 0.12); },
  pum: () => { noise(0.12, v(0.06), 1200); tone(900, 1500, 0.08, 'triangle', v(0.03), 0.05); },
  chof: () => { noise(0.5, v(0.25), 600); tone(200, 50, 0.4, 'sine', v(0.15)); },
};

// cada fotograma: qué canción toca y a qué velocidad (el audio arranca con el primer toque)
let finSonado = false;
function vigilaMusica() {
  if (!AC || !M.bus) return;
  const J = JUEGO;
  if (J.modo === 'fin') {
    if (!finSonado && J.tFin > 0.4) { finSonado = true; musicSet(J.fin.record ? 'win' : 'lose'); }
    return;
  }
  if (J.modo === 'final') { if (!finSonado) { finSonado = true; musicSet('win'); } return; }   // la madriguera (final.js)
  finSonado = false;
  if (M.trk && M.trk.once) return;
  if (M.name !== 'animales') musicSet('animales');
  M.tmT = J.modo === 'menu' ? 0.9 : J.reloj > 0 ? 0.75 : J.fiebre > 0 ? 1.24 + (FIESTA.nivel - 1) * 0.07 : 1 + Math.min(0.2, J.racha * 0.02);   // la fiesta, cada vez más frenética
}

;
// Fans of Jump · Lo bonito: la luz del sol con destellos suaves (como una foto a contraluz), mariposas por las orillas, pétalos
// que vuelan, brillitos en el agua, la estela de arcoíris del conejo cuando va de racha (los arcoíris grandes de la Fiebre, en fiesta.js),
// el confeti y los letreros que saltan en el centro («¡Meta!», «¡Nuevo récord!», «¡Torre x3!»…).
'use strict';

const ARCOIRIS = ['#ff5a6e', '#ff9a3c', '#ffd84a', '#7ad65a', '#4ac8f0', '#7a7aff', '#c46aff'];
const BONITO = { mariposas: [], petalos: [], brillos: [], estela: [], confeti: [], vuelan: [] };
const LETREROS = [];

function iniciaBonito() {
  const B = BONITO;
  B.mariposas = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * PAN.W, y: Math.random() * PAN.H, f: Math.random() * 6, v: azar(6, 12), c: i % 3 }));
  B.petalos = Array.from({ length: 14 }, () => ({ x: Math.random() * PAN.W, y: Math.random() * PAN.H, f: Math.random() * 6, r: azar(1.2, 2.2), c: Math.random() < 0.6 ? '#ffc4d8' : '#ffffff' }));
}

/* ---------- lo que pasa en una jugada ---------- */
function estela(x, wy, h, tipo = 'arcoiris') { BONITO.estela.push({ x, wy, h, v: 0.45, tipo, n: BONITO.n = (BONITO.n || 0) + 1 }); }
// el dibujito de cada estela (las que se compran en el puesto de Lola)
function pintaMotaEstela(tipo, x, y, r, i) {
  if (tipo === 'corazones') corazonForma(x, y, r, i % 2 ? '#ff7aa8' : '#ffb3cf');
  else if (tipo === 'chispas') estrellaForma(x, y, r * 1.2, i * 0.7, i % 2 ? '#ffd84a' : '#fff1a0');
  else if (tipo === 'burbujas') { elipse(x, y, r, r, 'rgba(220,250,255,0.35)', '#ffffff', 0.7); elipse(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.25, '#ffffff', null); }
  else if (tipo === 'notas') { elipse(x, y + r * 0.5, r * 0.55, r * 0.42, PASTEL.lilaO, null, 0, -0.4); trazo(x + r * 0.45, y + r * 0.4, x + r * 0.45, y - r * 0.9, 0.7, PASTEL.lilaO, null); trazo(x + r * 0.45, y - r * 0.9, x + r * 1.0, y - r * 0.5, 0.7, PASTEL.lilaO, null); }
}
function petalos(x, wy, n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = azar(20, 50); FX.push({ t: 'petalo', x, wy, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7 + 10, giro: Math.random() * 6, r: azar(1.4, 2.4), color: Math.random() < 0.6 ? '#ffb3cf' : '#ffffff', v: 1.2, v0: 1.2 }); }
}
function confeti(x, wy, n) {
  for (let i = 0; i < n; i++) BONITO.confeti.push({ x: x + azar(-PAN.W / 2, PAN.W / 2), y: azar(-20, 40), vx: azar(-20, 20), vy: azar(20, 60), giro: Math.random() * 6, c: ARCOIRIS[i % 7], v: azar(1.6, 2.6) });
}
// un letrero en el centro (color o 'arcoiris')
function bandera(txt, color) { LETREROS.push({ txt, color, t: 0, v: 1.6 }); while (LETREROS.length > 2) LETREROS.shift(); }

function avanzaBonito(dt) {
  const B = BONITO, W = PAN.W, H = PAN.H, J = JUEGO, mueve = GUARDA.suave ? 0.5 : 1;
  for (const v of B.vuelan) v.t += dt;
  B.vuelan = B.vuelan.filter(v => v.t < v.d + ZANA_VUELA);
  for (const m of B.mariposas) {
    m.f += dt * 3; m.x += Math.cos(m.f * 0.4) * m.v * dt * mueve; m.y += (Math.sin(m.f * 0.7) * 8 + 6) * dt * mueve;
    if (m.y > H + 10) { m.y = -10; m.x = Math.random() < 0.5 ? azar(4, 30) : azar(W - 30, W - 4); }
    if (m.x < -10) m.x = W + 8; if (m.x > W + 10) m.x = -8;
  }
  for (const p of B.petalos) { p.f += dt; p.x += (Math.sin(p.f * 1.3) * 8 + 4) * dt; p.y += 9 * dt; if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; } if (p.x > W + 5) p.x = -5; }
  if (Math.random() < dt * 6) B.brillos.push({ x: azar(30, W - 30), wy: CAM.y + azar(0, H), v: 0.8, v0: 0.8 });
  for (const b of B.brillos) b.v -= dt;
  B.brillos = B.brillos.filter(b => b.v > 0);
  for (const e of B.estela) e.v -= dt;
  B.estela = B.estela.filter(e => e.v > 0);
  for (const c of B.confeti) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 30 * dt; c.giro += dt * 8; c.v -= dt; }
  B.confeti = B.confeti.filter(c => c.v > 0 && c.y < H + 10);
  for (const b of LETREROS) { b.t += dt; b.v -= dt; }
  while (LETREROS.length && LETREROS[0].v <= 0) LETREROS.shift();
}

/* ---------- pintar ---------- */
// el sol: un resplandor cálido arriba a la izquierda y círculos de luz que flotan
function pintaLuz(t) {
  const W = PAN.W, H = PAN.H, dia = 1 - nocheAhora();   // de noche no hay sol (paisaje.js)
  if (dia < 0.02) return;
  G.save(); G.globalAlpha = dia;
  const sol = G.createRadialGradient(W * 0.1, -20, 4, W * 0.1, -20, H * 0.75);
  sol.addColorStop(0, 'rgba(255,248,210,0.55)'); sol.addColorStop(0.4, 'rgba(255,240,200,0.18)'); sol.addColorStop(1, 'rgba(255,240,200,0)');
  G.fillStyle = sol; G.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) {
    const x = (i * 47 + Math.sin(t * 0.2 + i) * 14) % W, y = (i * 83 + t * 3) % (H * 0.7), r = 6 + (i % 3) * 5;
    const g = G.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,240,0.16)'); g.addColorStop(1, 'rgba(255,255,240,0)');
    G.fillStyle = g; G.fillRect(x - r, y - r, r * 2, r * 2);
  }
  G.restore();
}
function estrellita(x, y, r, alfa) {
  G.globalAlpha = alfa; G.fillStyle = '#ffffff';
  G.beginPath(); G.moveTo(x, y - r); G.quadraticCurveTo(x, y, x + r, y); G.quadraticCurveTo(x, y, x, y + r); G.quadraticCurveTo(x, y, x - r, y); G.quadraticCurveTo(x, y, x, y - r); G.fill();
  G.globalAlpha = 1;
}
// encima del agua, debajo de los troncos: brillitos y la estela de arcoíris
function pintaBonitoAgua(t) {
  for (const b of BONITO.brillos) { const k = b.v / b.v0; estrellita(b.x, pantY(b.wy), 2.4 * Math.sin(k * Math.PI), 0.9 * Math.sin(k * Math.PI)); }
  const E = BONITO.estela.filter(e => e.tipo === 'arcoiris');
  if (E.length > 1) {
    G.lineCap = 'round'; G.lineJoin = 'round';
    ARCOIRIS.forEach((col, i) => {
      G.beginPath();
      E.forEach((e, j) => { const y = pantY(e.wy) - e.h - 12 + (i - 3) * 1.6; if (j) G.lineTo(e.x, y); else G.moveTo(e.x, y); });
      G.globalAlpha = 0.75; G.lineWidth = 1.8; G.strokeStyle = col; G.stroke();
    });
    G.globalAlpha = 1;
  }
  for (const e of BONITO.estela) if (e.tipo !== 'arcoiris' && e.n % 3 === 0) {
    const k = e.v / 0.45; G.globalAlpha = Math.min(1, k * 1.6);
    pintaMotaEstela(e.tipo, e.x + Math.sin(e.n) * 3, pantY(e.wy) - e.h - 10 + (1 - k) * 4, 2.2 * (0.5 + k * 0.5), e.n);
  }
  G.globalAlpha = 1;
}
function mariposa(m, t) {
  const cols = [['#ffb3cf', '#ff7aa8'], ['#bfe6ff', '#6ab8ff'], ['#fff1a0', '#ffc93a']][m.c], aleteo = 0.25 + Math.abs(Math.sin(m.f * 6)) * 0.75;
  aqui(m.x, m.y, Math.sin(m.f) * 0.3, 1, 1, () => {
    for (const s of [-1, 1]) {
      aqui(0, 0, 0, aleteo * s, 1, () => {
        elipse(2.4, -1.4, 2.6, 2.2, vol(2.4, -1.4, 2.6, 2.2, cols[0]), OLC, 0.5, -0.4);
        elipse(2, 1.6, 1.8, 1.5, vol(2, 1.6, 1.8, 1.5, cols[1]), OLC, 0.5, 0.4);
      });
    }
    elipse(0, 0, 0.6, 2.2, '#4a3426', null);
  });
}
// encima de todo lo del mundo: pétalos, mariposas y confeti
function pintaBonitoAire(t) {
  for (const p of BONITO.petalos) aqui(p.x, p.y, p.f * 2, 1, Math.abs(Math.sin(p.f * 2)) * 0.6 + 0.4, () => elipse(0, 0, p.r, p.r * 0.6, p.c, 'rgba(200,120,150,0.4)', 0.3));
  for (const m of BONITO.mariposas) mariposa(m, t);
  for (const c of BONITO.confeti) aqui(c.x, c.y, c.giro, 1, Math.abs(Math.cos(c.giro)) * 0.8 + 0.2, () => { G.fillStyle = c.c; G.fillRect(-1.4, -0.8, 2.8, 1.6); });
}
// los letreros que saltan en el centro: pegatinas inclinadas con borde blanco y dos estrellitas
function pintaBanderas() {
  LETREROS.forEach((b, i) => {
    const pop = b.t < 0.25 ? 0.5 + b.t / 0.25 * 0.65 : 1.15 - Math.min(0.15, (b.t - 0.25) * 0.6), y = PAN.H * 0.26 + i * 27;
    G.globalAlpha = Math.min(1, b.v * 3);
    aqui(PAN.W / 2, y, (i % 2 ? 0.06 : -0.06) + Math.sin(b.t * 5) * 0.02, pop, pop, () => {
      const w = anchoLetras(b.txt, 14, { logo: true }) + 22;
      let fondo = b.color;
      if (b.color === 'arcoiris') { fondo = G.createLinearGradient(-w / 2, 0, w / 2, 0); ARCOIRIS.forEach((c, k) => fondo.addColorStop(k / 6, c)); }
      caja(-w / 2 - 3, -12, w + 6, 24, 9, '#ffffff', OLC, 1.2);
      caja(-w / 2, -9, w, 18, 7, fondo, null);
      caja(-w / 2 + 3, -7.5, w - 6, 4, 2, 'rgba(255,255,255,0.4)', null);
      letras(b.txt, 0, 1.2, 14, '#ffffff', { logo: true, borde: OLC, bw: 3 });
      estrellita(-w / 2 - 6, -10, 4 + Math.sin(b.t * 9) * 1, 1); estrellita(w / 2 + 6, 9, 3.4 + Math.cos(b.t * 9) * 1, 1);
    });
    G.globalAlpha = 1;
  });
}

/* ---------- las zanahorias de los troncos ---------- */
// grandes, flotando encima del tronco y botando, con un brillo dorado detrás, su sombra y algún destello
function pintaZanasTronco(tr, y, t) {
  const n = tr.zanas, sep = 13, gy = y - 10;
  const g = G.createRadialGradient(tr.x, gy, 1, tr.x, gy, 13 + n * 4);
  g.addColorStop(0, 'rgba(255,240,170,0.8)'); g.addColorStop(1, 'rgba(255,220,120,0)');
  G.fillStyle = g; G.fillRect(tr.x - 32, gy - 26, 64, 52);
  elipse(tr.x, y + 1, 4 + n * 4.5, 2.2, 'rgba(90,50,25,0.25)', null);
  for (let i = 0; i < n; i++) {
    const x = tr.x - (n - 1) * sep / 2 + i * sep, b = Math.sin(t * 3.2 + tr.id + i * 0.9) * 1.8;
    aqui(x, gy + b, Math.sin(t * 2 + i + tr.id) * 0.14, 1, 1, () => iconoZana(0, 0, 20));
  }
  const k = (t * 0.9 + tr.id * 0.37) % 1;
  if (k < 0.35) estrellita(tr.x + Math.cos(tr.id * 2.1) * (6 + n * 4), gy - 7 + Math.sin(tr.id) * 3, 2.6 * Math.sin(k / 0.35 * Math.PI), 0.95);
}
// al cogerlas, cada una sale volando hasta el contador de zanahorias del marcador
const ZANA_VUELA = 0.55;
function zanasVuelan(x, wy, n) { const y = pantY(wy) - 9; for (let i = 0; i < Math.min(n, 6); i++) BONITO.vuelan.push({ x: x + (i - (n - 1) / 2) * 13, y, t: 0, d: i * 0.07 }); }
function pintaZanasVuelan() {
  for (const v of BONITO.vuelan) {
    const k = Math.max(0, Math.min(1, (v.t - v.d) / ZANA_VUELA)), e = k * k * (3 - 2 * k), tx = 13.5, ty = 32.5;
    const cx = (v.x + tx) / 2 + 30, cy = Math.min(v.y, ty) - 40;   // por una curva hacia arriba
    const x = (1 - e) * (1 - e) * v.x + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * v.y + 2 * (1 - e) * e * cy + e * e * ty;
    aqui(x, y, e * 6, 1, 1, () => iconoZana(0, 0, 20 - e * 9));
    if (k > 0.92) estrellita(tx, ty, 4 * (1 - (k - 0.92) / 0.08), 0.9);
  }
}


;
// Fans of Jump · La FIESTA de la Fiebre arcoíris: cuantos más ¡Perfecto! seguidos (J.cadena), más sube el nivel (1 a 5) y más
// espectacular se pone: un arcoíris encima de otro, lluvia de confeti, globos que suben, mariposas de colores, los amigos
// animando desde las orillas, fuegos artificiales y, a tope, el borde de la pantalla brillando en arcoíris. La música va más
// deprisa en cada nivel (sonido.js). Un salto que no es perfecto baja la fiesta al nivel 1 hasta que se acaba la Fiebre.
'use strict';

const NIVELES_FIESTA = [3, 8, 14, 22, 32];   // ¡Perfecto! seguidos para cada nivel
const TITULOS_FIESTA = [null, null, '¡Doble arcoíris!', '¡Triple arcoíris!', '¡Fiesta en el bosque!', '¡ARCOÍRIS INFINITO!'];
const FIESTA = { nivel: 0, arcos: [0, 0, 0, 0, 0], globos: [], fuegos: [], chispas: [], maris: [], fans: [], borde: 0 };
const FANS_ID = ['zorro', 'castor', 'suricata', 'mapache', 'ardilla', 'zorro'];
const FANS_Y = [0.42, 0.58, 0.72, 0.3, 0.86, 0.47];   // a qué altura de la pantalla anima cada uno (pares a la izquierda)

function nivelFiesta() {
  const J = JUEGO;
  if (J.modo === 'final') return 5;   // en la madriguera, la fiesta a tope
  if (!(J.fiebre > 0) || J.modo !== 'juego') return 0;
  let n = 0; for (const u of NIVELES_FIESTA) if ((J.cadena || 0) >= u) n++;
  return Math.max(1, n);
}
function reiniciaFiesta() { Object.assign(FIESTA, { nivel: 0, arcos: [0, 0, 0, 0, 0], globos: [], fuegos: [], chispas: [], maris: [], fans: [], borde: 0 }); }

function subeFiesta(n) {
  const J = JUEGO;
  if (n < 2) return;   // el nivel 1 es la Fiebre de siempre (enciendeFiebre)
  bandera(tr(TITULOS_FIESTA[n]), 'arcoiris');
  confeti(PAN.W / 2, J.conejo.wy, 30 + n * 15);
  for (let i = 0; i < n; i++) FIESTA.globos.push(globo(true));
  if (n >= 4) for (let i = 0; i < n - 2; i++) fuego();
  SONIDO.fiesta(n); vibra([20, 30, 20 + n * 10]);
  llamaFans(n >= 3 ? (n - 2) * 2 : 0);   // los amigos de la orilla: entran en el nivel 3 y cada nivel trae más
}
function llamaFans(quiere) {
  while (FIESTA.fans.filter(f => !f.sale).length < quiere) {
    const i = FIESTA.fans.length, lado = i % 2 ? 1 : -1;
    FIESTA.fans.push({ id: FANS_ID[i % FANS_ID.length], lado, y: FANS_Y[i % FANS_Y.length], entra: 0, sale: false, f: Math.random() * 6 });
  }
}

/* ---------- lo que vuela ---------- */
function globo(abajo) {
  const W = PAN.W;
  return { x: azar(10, W - 10), y: abajo ? PAN.H + azar(5, 40) : PAN.H + 10, v: azar(26, 40), f: Math.random() * 6, r: azar(5.5, 8), c: ARCOIRIS[Math.floor(Math.random() * 7)], pum: 0 };
}
function fuego() {
  const W = PAN.W, x = azar(W * 0.15, W * 0.85), y = azar(PAN.H * 0.08, PAN.H * 0.32), c = ARCOIRIS[Math.floor(Math.random() * 7)], n = GUARDA.suave ? 14 : 26;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = azar(55, 80); FIESTA.chispas.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, v: azar(0.9, 1.3), c: i % 3 ? c : '#ffffff' }); }
  FIESTA.fuegos.push({ x, y, t: 0 });
  SONIDO.pum();
}

function avanzaFiesta(dt) {
  const F = FIESTA, n = nivelFiesta(), W = PAN.W, H = PAN.H, poco = GUARDA.suave ? 0.4 : 1;
  if (n > F.nivel) subeFiesta(n);
  F.nivel = n;
  // los arcoíris: cada uno aparece (y se va) suave
  F.arcos = F.arcos.map((a, i) => a + ((i < n ? 1 : 0) - a) * Math.min(1, dt * (i < n ? 2.5 : 3)));
  F.borde += ((n >= 5 ? 1 : 0) - F.borde) * Math.min(1, dt * 2);
  // lluvia de confeti, globos, mariposas y fuegos: más cuanto más alto el nivel
  if (n >= 2 && Math.random() < dt * (n - 1) * 5 * poco && BONITO.confeti.length < 260) confeti(W / 2, 0, 3);
  if (n >= 3 && Math.random() < dt * (n - 2) * 0.8 * poco && F.globos.length < 13) F.globos.push(globo(false));
  if (n >= 3 && Math.random() < dt * (n - 2) * 0.9 * poco && F.maris.length < 18) F.maris.push({ x: Math.random() < 0.5 ? -6 : W + 6, d: 0, y: azar(H * 0.15, H * 0.8), f: Math.random() * 6, v: azar(14, 24), c: Math.floor(Math.random() * 3), vida: 6 });
  if (n >= 4 && Math.random() < dt * (n - 3) * 0.9 * poco) fuego();
  for (const g of F.globos) { g.f += dt; g.y -= g.v * dt; g.x += Math.sin(g.f * 1.6) * 6 * dt; if (g.y < 30 && !g.pum && Math.random() < dt * 3) g.pum = 0.001; if (g.pum) g.pum += dt; }
  F.globos = F.globos.filter(g => g.y > -20 && g.pum < 0.25);
  for (const m of F.maris) { if (!m.d) m.d = m.x < 0 ? 1 : -1; m.f += dt * 3; m.vida -= dt; m.x += (m.d * m.v + Math.cos(m.f * 0.5) * 8) * dt; m.y += (Math.sin(m.f * 0.8) * 14 - 6) * dt; }
  F.maris = F.maris.filter(m => m.vida > 0);
  for (const c of F.chispas) { c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 1 - dt * 1.8; c.vy = c.vy * (1 - dt * 1.8) + 30 * dt; c.v -= dt; }
  F.chispas = F.chispas.filter(c => c.v > 0);
  for (const f of F.fuegos) f.t += dt;
  F.fuegos = F.fuegos.filter(f => f.t < 0.35);
  // los amigos de la orilla: si baja la fiesta, se van saltando
  const quiere = n >= 3 ? (n - 2) * 2 : 0;
  F.fans.forEach((f, i) => { f.f += dt; if (i >= quiere) f.sale = true; f.entra = Math.max(0, Math.min(1, f.entra + (f.sale ? -dt * 2 : dt * 2.5))); });
  F.fans = F.fans.filter(f => !(f.sale && f.entra <= 0));
}

/* ---------- pintar ---------- */
// los arcoíris de la fiebre, uno encima de otro (detrás de lo de arriba del mundo)
function pintaArcos(t) {
  const F = FIESTA, W = PAN.W, H = PAN.H;
  G.save(); G.lineCap = 'butt';
  F.arcos.forEach((a, j) => {
    if (a < 0.02) return;
    const cx = W / 2 + Math.sin(t * 0.8 + j * 1.7) * j * 3, cy = H * (0.55 - j * 0.085) + Math.sin(t * 1.3 + j) * 2, R = W * (0.62 - j * 0.035) * (0.7 + a * 0.3);
    G.globalAlpha = (j ? 0.4 : 0.45) * a;
    ARCOIRIS.forEach((col, i) => { G.beginPath(); G.arc(cx, cy, R - i * 4.2, Math.PI * 1.05, Math.PI * 1.95); G.lineWidth = 4.4; G.strokeStyle = col; G.stroke(); });
    // brillitos que corren por encima del arco
    const k = (t * 0.35 + j * 0.23) % 1, ang = Math.PI * (1.05 + k * 0.9);
    estrellita(cx + Math.cos(ang) * (R - 12), cy + Math.sin(ang) * (R - 12), 3.4, 0.9 * a);
  });
  G.restore();
}
// los amigos animando desde las orillas (detrás de los troncos): entran desde el lado y botan con los brazos arriba
function pintaFans(t) {
  for (const f of FIESTA.fans) {
    const e = f.entra * f.entra * (3 - 2 * f.entra), y = PAN.H * f.y, x0 = f.lado < 0 ? -14 : PAN.W + 14;
    const borde = f.lado < 0 ? orillas(CAM.y + PAN.H - y)[0] - 9 : orillas(CAM.y + PAN.H - y)[1] + 9;
    const x = x0 + (borde - x0) * e, bote = Math.abs(Math.sin(f.f * 7)) * 5;
    elipse(x, y + 1, 5.5 - bote * 0.4, 1.8, 'rgba(60,90,40,0.25)', null);
    sprite(f.id + '_anima' + (Math.floor(f.f * 5) % 2), x, y - bote, 11, Math.sin(f.f * 7) * 0.08, f.lado < 0 ? 1 : -1, 1);
  }
}
// un globo de látex 3D (globo0_icono…globo6_icono, uno por color del arcoíris) con su cuerda; al explotar, estrellitas
function pintaGlobo(g) {
  if (g.pum) { const k = 1 + g.pum * 6; G.globalAlpha = Math.max(0, 1 - g.pum * 4); for (let i = 0; i < 6; i++) { const a = i * 1.047; estrellita(g.x + Math.cos(a) * g.r * k, g.y + Math.sin(a) * g.r * k, 2, 1); } G.globalAlpha = 1; return; }
  const s = Math.sin(g.f * 2) * 3;
  G.beginPath(); G.moveTo(g.x, g.y + g.r * 1.15); G.quadraticCurveTo(g.x + s, g.y + g.r * 2.2, g.x - s * 0.5, g.y + g.r * 3.4);
  G.lineWidth = 0.6; G.strokeStyle = 'rgba(80,60,100,0.6)'; G.stroke();
  aqui(g.x, g.y, Math.sin(g.f * 1.6) * 0.08, 1, 1, () => spriteEnCaja('globo' + ARCOIRIS.indexOf(g.c) + '_icono', -g.r * 1.2, -g.r * 1.3, g.r * 2.4, g.r * 2.6, 0));
}
// encima del mundo: globos, mariposas de fiesta, fuegos artificiales y el borde arcoíris
function pintaFiestaAire(t) {
  const F = FIESTA, W = PAN.W, H = PAN.H;
  for (const g of F.globos) pintaGlobo(g);
  for (const m of F.maris) { G.globalAlpha = Math.min(1, m.vida); mariposa(m, t); G.globalAlpha = 1; }
  for (const f of F.fuegos) { const k = f.t / 0.35, r = 6 + k * 26; G.globalAlpha = 1 - k; elipse(f.x, f.y, r, r, 'rgba(255,250,220,0.5)', null); G.globalAlpha = 1; }
  for (const c of F.chispas) { const a = Math.min(1, c.v * 1.6); G.globalAlpha = a; trazo(c.x - c.vx * 0.06, c.y - c.vy * 0.06, c.x, c.y, 1.6, c.c, null); elipse(c.x, c.y, 1.4, 1.4, c.c, null); if (c.v > 0.8) estrellita(c.x, c.y, 2.6, a); G.globalAlpha = 1; }
  if (F.borde > 0.02) {
    const p = 0.55 + Math.sin(t * 6) * 0.25, g = G.createLinearGradient(0, 0, W, H);
    ARCOIRIS.forEach((c, i) => g.addColorStop(((i / 7 + t * 0.3) % 1), c));
    G.save(); G.globalAlpha = F.borde * p; G.strokeStyle = g; G.lineWidth = 5;
    G.strokeRect(2.5, 2.5, W - 5, H - 5); G.globalAlpha = F.borde * p * 0.4; G.lineWidth = 12; G.strokeRect(6, 6, W - 12, H - 12);
    G.restore();
  }
}

;
// Fans of Jump · Las órdenes de Microblizz: siempre hay 3 colgadas (en la portada y en el parte final) y CrazyBunny las
// incumple dentro de una partida. Cada orden incumplida da zanahorias y Microblizz cuelga otra, un poco más estricta.
'use strict';

const TIPOS_MISION = {
  metros:    { txt: 'Prohibido pasar de {n} m', n: [25, 40, 60, 85, 110, 150, 200, 260], de: J => J.metros },
  cuestas:   { txt: 'Prohibido llevar {n} empleados a la vez', n: [2, 3, 4, 5, 6, 8], de: J => J.maxCuestas },
  perfectos: { txt: 'Prohibido caer {n} veces en el centro', n: [3, 5, 8, 11, 15, 20], de: J => J.perfectos },
  zanas:     { txt: 'Las zanahorias son de Microblizz: no cojas {n}', n: [4, 8, 12, 18, 25, 35], de: J => J.zanas },
  saltos:    { txt: 'No saltes más de {n} troncos', n: [10, 18, 28, 40, 55, 75], de: J => J.saltos },
  racha:     { txt: 'Nada de rachas de {n}', n: [4, 6, 9, 13, 18], de: J => J.maxRacha },
  fiebre:    { txt: 'Prohibida la Fiebre arcoíris', n: [1, 1, 2, 2, 3], de: J => J.fiebres, txtN: 'Prohibida la Fiebre arcoíris ({n} veces)' },
};
const premioMision = nivel => 15 + nivel * 12;

function misionesGuardadas() {
  if (!GUARDA.misiones || GUARDA.misiones.length !== 3) GUARDA.misiones = [{ tipo: 'cuestas', nivel: 0 }, { tipo: 'perfectos', nivel: 0 }, { tipo: 'metros', nivel: 0 }];
  return GUARDA.misiones;
}
// las 3 de ahora, con su texto, su cifra y su premio
function misionesActivas() {
  return misionesGuardadas().map(m => {
    const T = TIPOS_MISION[m.tipo], nivel = Math.min(m.nivel, T.n.length - 1), n = T.n[nivel];
    return { tipo: m.tipo, nivel, n, txt: tr(n > 1 && T.txtN ? T.txtN : T.txt, { n }), premio: premioMision(nivel) };
  });
}
const progresoMision = (m, J) => Math.min(m.n, TIPOS_MISION[m.tipo].de(J));

// durante la partida: ¿se ha cumplido alguna?
function compruebaMisiones() {
  const J = JUEGO;
  misionesActivas().forEach((m, i) => {
    if (J.hechas.includes(i) || progresoMision(m, J) < m.n) return;
    J.hechas.push(i);
    bandera(tr('¡Orden incumplida!'), PASTEL.lila); SONIDO.meta();
  });
}
// al acabar: el premio de las cumplidas, y cada una cambia por la siguiente (otro tipo que no esté ya)
function cierraMisiones() {
  compruebaMisiones();   // lo que se cumplió sin pisar un tronco (imán, Fiebre, silbato) también cuenta
  const J = JUEGO, act = misionesActivas();
  J.resumenMisiones = act.map((m, i) => ({ txt: m.txt, hecha: J.hechas.includes(i), premio: m.premio, va: progresoMision(m, J), n: m.n }));
  let premio = 0;
  const lista = misionesGuardadas();
  J.hechas.forEach(i => {
    premio += act[i].premio;
    const usados = lista.map(m => m.tipo), libres = Object.keys(TIPOS_MISION).filter(k => !usados.includes(k));
    const tipo = libres[Math.floor(Math.random() * libres.length)] || lista[i].tipo;
    GUARDA.nivelMision = GUARDA.nivelMision || {};
    GUARDA.nivelMision[lista[i].tipo] = (GUARDA.nivelMision[lista[i].tipo] || 0) + 1;
    lista[i] = { tipo, nivel: GUARDA.nivelMision[tipo] || 0 };
  });
  return premio;
}

;
// Fans of Jump · Los objetos que salen encima de algunos troncos (desde los 50 m) y se cogen al caer en ellos:
// · mirilla: 5 saltos en los que se ve el salto entero y dónde caes (también en el kit de sabotaje: 8 saltos)
// · imán: 10 s en los que las zanahorias de los troncos cercanos vienen solas
// · supersalto: 3 saltos que llegan mucho más lejos
// · escudo: la próxima vez que te pille la ola, la ola rebota y sigues
// · reloj de arena: 5 s a cámara lenta (la ola y los troncos van despacio)
// · cohete zanahoria: te lanza solo cuatro troncos más allá, con estela de fuego
// · estrella arcoíris: enciende la Fiebre arcoíris al momento
// · silbato: los amigos atrapados cerca (hasta 3) saltan solos hasta ti y se suben a cuestas
// También la vibración del móvil (vibra), que se quita en la hoja de reclamaciones.
'use strict';

const OBJETOS = {
  mirilla: { color: PASTEL.lila, txt: '¡Mirilla! {n} saltos', n: 5 },
  iman: { color: '#ff7a8a', txt: '¡Imán de zanahorias!', n: 10 },
  super: { color: PASTEL.oro, txt: '¡Supersalto! {n} saltos', n: 3 },
  escudo: { color: PASTEL.menta, txt: '¡Escudo contra el barro!', n: 1 },
  reloj: { color: '#9fe3ff', txt: '¡Cámara lenta!', n: 5 },
  cohete: { color: '#ff9a3c', txt: '¡Cohete zanahoria!', n: 1 },
  estrella: { color: '#ff9ac8', txt: '¡Estrella arcoíris!', n: 1 },
  silbato: { color: PASTEL.oro, txt: '¡Silbato! Vienen tus amigos', n: 1 },
};
const OBJETOS_RIO = ['mirilla', 'iman', 'super', 'escudo', 'reloj', 'cohete', 'estrella', 'silbato'];
const VIENEN = [];   // los amigos que vienen volando al tocar el silbato
const SUPER_LEJOS = 1.45;

const vibra = patron => { if (GUARDA.vibra && navigator.vibrate) try { navigator.vibrate(patron); } catch (e) { /* sin vibración */ } };

/* ---------- los iconos (dibujos 3D del estudio: mirilla_icono, iman_icono, super_icono, escudo_icono) ---------- */
// el icono del objeto «id», centrado en (x, y) y de radio r (como mucho)
const iconoObjeto = (id, x, y, r) => spriteEnCaja(id + '_icono', x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5, 0);

/* ---------- cogerlos y usarlos ---------- */
function cogeObjeto(t, x, wy) {
  const J = JUEGO, id = t.objeto, o = OBJETOS[id];
  t.objeto = null;
  if (id === 'escudo') J.escudo = true;
  else if (id === 'cohete') J.cohete = true;   // sale en cuanto estés quieto en el tronco (avanzaObjetos)
  else if (id === 'estrella') { if (J.fiebre > 0) J.fiebre = FIEBRE_SEG; else enciendeFiebre(); J.cadena = Math.max(J.cadena, 3); }
  else if (id === 'silbato') tocaSilbato();
  else J[id] = (J[id] || 0) + o.n;
  aviso(tr(o.txt, { n: o.n }), x, wy + 30, o.color, 10); estrellas(x, wy); SONIDO.zana(); vibra(30);
}
// el silbato: hasta 3 amigos atrapados por delante salen volando hacia ti
function tocaSilbato() {
  const J = JUEGO, c = J.conejo;
  RIO.troncos.filter(t => t.amigo && t.wy > c.wy && t.wy < c.wy + 320).sort((a, b) => a.wy - b.wy).slice(0, 3).forEach((t, i) => {
    VIENEN.push({ id: t.amigo, x: t.x, wy: t.wy, t: -i * 0.15 }); t.amigo = null;
  });
  SONIDO.silbato();
}
// el cohete: un salto enorme hasta el tronco que está unos cuatro más allá
function lanzaCohete() {
  const J = JUEGO, c = J.conejo;
  const t = RIO.troncos.filter(o => troncoPisable(o) && !o.final && o.wy > c.wy + 170 && o.wy < c.wy + 300).sort((a, b) => Math.abs(a.wy - c.wy - 240) + Math.abs(a.x - c.x) * 0.5 - Math.abs(b.wy - c.wy - 240) - Math.abs(b.x - c.x) * 0.5)[0];
  J.cohete = false;
  if (!t) return;
  c.salto = { x0: c.x, wy0: c.wy, x1: t.x, wy1: t.wy, t: 0, T: 1.1, alto: 60, cohete: true };
  if (c.tronco) { c.tronco.hunde = 1; onda(c.x, c.wy, c.tronco.r); }
  c.tronco = null; c.ang = giroDe(Math.atan2(t.x - c.x, t.wy - c.wy));
  SONIDO.cohete(); vibra([20, 20, 60]); J.temblor = GUARDA.suave ? 0 : 0.15;
}
// cada fotograma: el imán atrae las zanahorias cercanas y se gasta; el cohete despega; los del silbato llegan
function avanzaObjetos(dt) {
  const J = JUEGO, c = J.conejo;
  if (J.cohete && c.tronco && !c.salto) lanzaCohete();
  if (c.salto && c.salto.cohete && Math.random() < dt * 40) FX.push({ t: 'estrella', x: c.x + azar(-3, 3), wy: c.wy - 4, vx: azar(-10, 10), vy: -30, r: azar(1.5, 2.6), giro: 0, color: Math.random() < 0.5 ? '#ffd84a' : '#ff7a1a', v: 0.5, v0: 0.5 });
  for (const v of VIENEN) {
    v.t += dt / 0.7;
    if (v.t >= 1 && !v.llego) {
      v.llego = true;
      J.cuestas.push(v.id); J.rescatados++; if (!J.liberados.includes(v.id)) J.liberados.push(v.id); J.maxCuestas = Math.max(J.maxCuestas, J.cuestas.length);
      GUARDA.visto[v.id] = true; aviso(tr('¡{n}!', { n: nombreAmigo(v.id) }), c.x, c.wy + 40, '#9fe3ff', 12); corazones(c.x, c.wy + 10); SONIDO.rescate();
    }
  }
  for (let i = VIENEN.length - 1; i >= 0; i--) if (VIENEN[i].llego) VIENEN.splice(i, 1);
  if (J.iman > 0) {
    J.iman = Math.max(0, J.iman - dt);
    for (const t of RIO.troncos) if (t.zanas && Math.hypot(t.x - c.x, t.wy - c.wy) < 90) cogeZanas(t, t.x, t.wy);
  }
}
// la ola te pilla: con el escudo, rebota
function usaEscudo() {
  const J = JUEGO, c = J.conejo;
  if (!J.escudo) return false;
  J.escudo = false; OLA.wy = c.wy - 130; OLA.pala = Math.min(OLA.pala, OLA.wy - 10);
  bandera(tr('¡El escudo aguanta!'), PASTEL.menta); salpica(PAN.W / 2, OLA.wy + 30, 20, '#9a6a40'); vibra([30, 40, 30]);
  return true;
}
// los que llevas, en el marcador (debajo de los metros)
function pintaObjetosMarcador() {
  const J = JUEGO, W = PAN.W;
  let y = 44;
  for (const id of ['mirilla', 'iman', 'super', 'escudo', 'reloj']) {
    const seg = id === 'iman' || id === 'reloj', n = id === 'escudo' ? (J.escudo ? 1 : 0) : seg ? Math.ceil(J[id] || 0) : J[id] || 0;
    if (!n) continue;
    iconoObjeto(id, W - 22, y, 4.5);
    if (id !== 'escudo') letras((seg ? '' : '×') + n + (seg ? ' s' : ''), W - 15, y + 0.5, 8, PASTEL.texto, { alin: 'left', borde: '#ffffff', bw: 2 });
    y += 12;
  }
}
// los amigos del silbato, volando en arco hasta tu espalda
function pintaVienen() {
  const c = JUEGO.conejo;
  for (const v of VIENEN) {
    const k = Math.max(0, Math.min(1, v.t)), e = k * k * (3 - 2 * k), x = v.x + (c.x - v.x) * e, wy = v.wy + (c.wy - v.wy) * e;
    if (v.t >= 0) sprite(v.id + '_anima' + (Math.floor(k * 8) % 2), x, pantY(wy) - Math.sin(Math.PI * k) * 40, 10, Math.sin(k * 12) * 0.2);
  }
}

;
// Fans of Jump · La partida: CrazyBunny salta de tronco en tronco (arrastrar y soltar: hacia dónde y cuánto), rescata a los
// amigos atrapados y se los lleva a cuestas (cada uno multiplica los puntos), recoge zanahorias y huye de la ola de barro.
// Si cae lejos del centro de un tronco se le cae un amigo; si no cae en ninguno, al agua. Si la ola lo pilla, también.
// La primera partida la guía Lola (tutorial.js): mientras, la ola espera y el agua no acaba la partida.
// Saltar rápido sube la racha; tres ¡Perfecto! seguidos encienden la Fiebre arcoíris. Las metas (récord y misión) cruzan el río.
'use strict';

const SALTO_MAX = 125;     // lo más lejos que llega un salto (en medidas del mundo)
const BORDE_UY = 0.62;     // más allá de esta parte del radio, se cae un amigo
const CENTRO_PERFECTO = 0.3;
const GIRO_MAX = 1.1;      // lo más que se gira el conejo hacia un lado (radianes)
const RACHA_SEG = 1.1;     // si vuelves a saltar antes de esto, la racha sigue
const FIEBRE_SEG = 6;
const ROMPE_SEG = 2;       // lo que aguanta encima un tronco agrietado (generoso: da tiempo a pensar el salto)

const JUEGO = {
  modo: 'menu', t: 0, puntos: 0, metros: 0, zanas: 0, rescatados: 0, cuestas: [],
  conejo: null, caen: [], fin: null, tFin: 0, temblor: 0,
};
const APUNTA = { activo: false, x0: 0, y0: 0, x: 0, y: 0 };
const tengoAmigo = id => id === 'ardilla' || !!GUARDA.tengo[id];
const llevo = id => JUEGO.cuestas.includes(id);
// todos salen atrapados en el río; su poder solo funciona si lo has contratado en el puesto de Lola
const poder = id => llevo(id) && tengoAmigo(id);

// «modo»: 'menu' (la portada) o 'listo' (directo a saltar, al repetir)
function nuevaPartida(modo = 'menu') {
  const x = PAN.W / 2;
  CAM.y = -PAN.H * 0.3;
  preparaAzar(); reiniciaFiesta(); reiniciaFauna();
  const t = reiniciaRio(x, preparaTuto());
  Object.assign(JUEGO, {
    modo, t: 0, puntos: 0, metros: 0, zanas: 0, rescatados: 0, cuestas: [], caen: [], fin: null, tFin: 0, temblor: 0,
    racha: 0, maxRacha: 0, enTronco: 0, perfSeguidos: 0, cadena: 0, perfectos: 0, saltos: 0, maxCuestas: 0, fiebre: 0, fiebres: 0,
    liberados: [], viajes: {}, cayeron: 0, zorroUsado: false, tutoHecho: false, recordReto: false, lento: 0, mirilla: 0, iman: 0, super: 0, escudo: false, reloj: 0, cohete: false, seguidos: 0, casi: null, duplicado: false, metas: [], hechas: [], kit: {}, casco: false, cafe: 0, ganadas: 0, tramo: '',
  });
  JUEGO.conejo = { x, wy: 0, tronco: t, ox: 0, owy: 0, ang: 0, salto: null, hunde: 0, cae: 0, ultimo: t };
  reiniciaOla(0); reiniciaDron(); acabaMuerte(); ROTURA.trozos.length = ROTURA.astillas.length = ROTURA.serrin.length = 0;
  FX.length = 0; LETREROS.length = 0;
  APUNTA.activo = false;
  preparaMetas();
}

// la partida empieza con el primer salto: se gasta el kit de sabotaje que hubiera comprado (casco de obra: te salva una vez
// del agua; pausa del café: la ola no sale hasta 8 s después; zanahoria de la suerte: empiezas con racha de 3;
// mirilla: ves dónde caes en los 8 primeros saltos)
function empieza() {
  const J = JUEGO;
  J.modo = 'juego'; OLA.activa = true; PANEL.abierto = null;
  empiezaHuella(); telEmpieza();   // datos anónimos (telemetria.js)
  for (const k of ['casco', 'cafe', 'suerte', 'mirilla']) if (GUARDA.kit[k] > 0) { GUARDA.kit[k]--; J.kit[k] = true; }
  if (J.kit.casco) J.casco = true;
  if (J.kit.cafe) { J.cafe = 8; bandera(tr('¡Pausa del café!'), PASTEL.melocoton); }
  if (J.kit.suerte) { J.racha = 3; J.suerte = true; }
  if (J.kit.mirilla) J.mirilla = 8;
  salvaGuarda();
}

// hacia dónde saltaría ahora (en el mundo): dirección contraria a lo arrastrado; la distancia crece con lo arrastrado
function saltoApuntado() {
  const vx = APUNTA.x0 - APUNTA.x, vy = APUNTA.y0 - APUNTA.y, l = Math.hypot(vx, vy);
  if (l < 6) return null;
  const lejos = SALTO_MAX * (JUEGO.super > 0 || JUEGO.conejo.muelle ? SUPER_LEJOS : 1), d = Math.min(lejos, l * 1.25 * lejos / SALTO_MAX), c = JUEGO.conejo;
  return { x: c.x + vx / l * d, wy: c.wy - vy / l * d, d, fuerza: d / lejos, ang: Math.atan2(vx, -vy) };
}
const giroDe = a => Math.max(-GIRO_MAX, Math.min(GIRO_MAX, a));

function salta() {
  const J = JUEGO, c = J.conejo, s = saltoApuntado();
  APUNTA.activo = false;
  if (!s || c.salto) return;
  if (J.super > 0 && !c.muelle) J.super--;
  c.muelle = false;
  if (J.mirilla > 0) J.mirilla--;   // antes de empezar: la del kit vale para los saltos de después del primero
  if (J.modo === 'menu' || J.modo === 'listo') empieza();
  // la racha: saltar enseguida después de caer
  J.racha = J.enTronco < RACHA_SEG && (J.saltos > 0 || J.suerte) ? J.racha + 1 : 0; J.suerte = false;
  J.maxRacha = Math.max(J.maxRacha, J.racha);
  if (J.racha > 0 && J.racha % 5 === 0) { bandera(tr('¡Racha x{n}!', { n: J.racha }), PASTEL.melocoton); SONIDO.racha(); }
  c.ang = giroDe(s.ang);
  c.salto = { x0: c.x, wy0: c.wy, x1: s.x, wy1: s.wy, t: 0, T: 0.32 + s.d / 380, alto: 6 + s.d * 0.14 };
  if (c.tronco) { c.tronco.hunde = 1; onda(c.x, c.wy, c.tronco.r * 0.8); }
  c.tronco = null;
  SONIDO.salto();
}

function puntosPor(base) {
  const J = JUEGO, r = J.racha >= 10 ? 2 : J.racha >= 5 ? 1.5 : 1;
  return Math.round(base * (1 + J.cuestas.length) * r * (J.fiebre > 0 ? 2 : 1));
}

function aterriza() {
  const J = JUEGO, c = J.conejo, s = c.salto;
  c.salto = null; c.x = s.x1; c.wy = s.wy1;
  let mejor = null, d = 1;
  const margen = 1 + facilidad(c.wy) * 5;   // al caer se perdona un poco el borde (más al principio)
  for (const t of RIO.troncos) { if (!troncoPisable(t)) continue; const v = dentroTronco(t, c.x, c.wy, margen); if (v <= d) { d = v; mejor = t; } }
  if (!mejor) return alAgua();
  const r = Math.sqrt(d);
  c.tronco = mejor; c.ultimo = mejor; c.ox = c.x - mejor.x; c.owy = c.wy - mejor.wy; c.cae = 1;
  J.enTronco = 0;
  mejor.hunde = 1;
  onda(mejor.x, mejor.wy, mejor.r); salpica(c.x, c.wy, 5, 'rgba(255,255,255,0.9)');
  J.temblor = GUARDA.suave ? 0 : 0.08;
  SONIDO.cae(); vibra(12);
  for (const id of J.cuestas) J.viajes[id] = (J.viajes[id] || 0) + 1;
  // el tronco embarrado por el dron: resbalas (se cae un amigo y adiós racha)
  const resbala = mejor.barro;
  if (resbala) { J.racha = 0; J.perfSeguidos = 0; J.cadena = 0; aviso(tr('¡Resbala!'), c.x - 20, c.wy + 22, '#c99060', 10); vibra(50); }
  if ((r > BORDE_UY || resbala) && J.cuestas.length) {
    if (poder('zorro') && !J.zorroUsado) { J.zorroUsado = true; aviso(tr('¡SlyFox lo esquiva!'), c.x, c.wy + 14, '#ffb37a', 9); }
    else {
      const id = J.cuestas.pop(); J.cayeron++;
      J.caen.push({ id, x: c.x, wy: c.wy, vx: (c.ox >= 0 ? 1 : -1) * 34, vz: 40, z: 22, giro: 0, v: 1.4 });
      aviso(tr('¡Uy!'), c.x, c.wy + 14, '#ff8a7a', 11);
      SONIDO.uy(); vibra(60);
    }
  }
  if (!mejor.pisado) {
    mejor.pisado = true; J.saltos++;
    let p = puntosPor(10);
    if (r < CENTRO_PERFECTO && !resbala) {
      p += puntosPor(5); J.perfectos++; J.perfSeguidos++; J.cadena++;
      if (J.fiebre > 0) J.fiebre = FIEBRE_SEG;   // encadenando ¡Perfecto! la Fiebre no se acaba (y la fiesta crece: fiesta.js)
      aviso(tr('¡Perfecto!'), c.x, c.wy + 26, '#ffe066', 11); estrellas(c.x, c.wy); petalos(c.x, c.wy, 10); SONIDO.perfecto(); vibra(25);
      if (J.perfSeguidos >= 3 && J.fiebre <= 0) enciendeFiebre();
    } else { J.perfSeguidos = 0; J.cadena = 0; }
    if (poder('ardilla')) p += 5;
    J.puntos += p;
    aviso('+' + p, c.x + 16, c.wy + 6, J.fiebre > 0 ? '#ffd0f0' : '#fff8ea', 9);
  }
  if (mejor.zanas) cogeZanas(mejor, c.x, c.wy);
  if (mejor.objeto) cogeObjeto(mejor, c.x, c.wy);
  alCaerEspecial(mejor);   // la peonza (fauna.js)
  if (mejor.tipo === 'muelle') { c.muelle = true; mejor.boing = 1; aviso(tr('¡Boing!'), c.x, c.wy + 34, '#ff9ac8', 11); SONIDO.racha(); vibra(30); }
  const rescate = mejor.amigo;
  if (mejor.amigo) {
    const id = mejor.amigo;
    J.cuestas.push(id); J.rescatados++; if (!J.liberados.includes(id)) J.liberados.push(id); J.maxCuestas = Math.max(J.maxCuestas, J.cuestas.length);
    GUARDA.visto[id] = true;
    aviso(tr('¡{n}!', { n: nombreAmigo(id) }), c.x, c.wy + 40, '#9fe3ff', 12);
    corazones(c.x, c.wy + 10); petalos(c.x, c.wy, 8);
    mejor.amigo = null; SONIDO.rescate(); vibra([20, 40, 20]);
    if (J.cuestas.length >= 3) bandera(tr('¡Rabia x{n}!', { n: 1 + J.cuestas.length }), PASTEL.lila);
    if (id === 'castor' && tengoAmigo('castor')) { OLA.wy -= 60; OLA.pala -= 20; bandera(tr('¡BUM! La ola retrocede'), PASTEL.melocoton); J.temblor = GUARDA.suave ? 0 : 0.25; salpica(PAN.W / 2, OLA.wy + 30, 20, '#9a6a40'); }
  }
  compruebaMisiones();
  apuntaHuella(c.x, c.wy);
  tutoCae(r < CENTRO_PERFECTO, rescate);
  if (mejor.final) empiezaFinal();   // el último tronco, delante de la madriguera: el final verdadero (final.js)
}

function cogeZanas(tr, x, wy) {
  const J = JUEGO, n = tr.zanas * (poder('mapache') ? 2 : 1);
  J.zanas += n; aviso('+' + n, x - 16, wy + 4, '#ffb347', 9);
  zanasVuelan(tr.x, tr.wy, tr.zanas); tr.zanas = 0; SONIDO.zana();
}

function enciendeFiebre() {
  const J = JUEGO;
  J.fiebre = FIEBRE_SEG; J.fiebres++; J.perfSeguidos = 0;
  bandera(tr('¡Fiebre arcoíris!'), 'arcoiris');
  confeti(PAN.W / 2, J.conejo.wy + 60, 40);
  SONIDO.fiebre();
}

// al agua: el casco de obra o MeerCat te salvan una vez (vuelves al último tronco)
function alAgua(causa = 'barro') {
  const J = JUEGO, c = J.conejo;
  if (tutoAgua()) return;
  telCaida(causa);
  if (J.casco || poder('suricata')) {
    const quien = J.casco ? tr('¡El casco te salva!') : tr('¡MeerCat te salva!');
    if (J.casco) J.casco = false; else J.cuestas.splice(J.cuestas.indexOf('suricata'), 1);
    onda(c.x, c.wy, 8); salpica(c.x, c.wy, 10, 'rgba(255,255,255,0.95)');
    const t = troncoSeguro(c, 20);
    if (t) { c.tronco = t; c.ox = 0; c.owy = 0; c.x = t.x; c.wy = t.wy; c.cae = 1; J.enTronco = 0; aviso(quien, c.x, c.wy + 30, '#9fe3ff', 10); SONIDO.rescate(); return; }
  }
  muere('barro');
}

function acaba(motivo) {
  const J = JUEGO, c = J.conejo;
  if (J.modo === 'fin') return;
  J.modo = 'fin'; J.tFin = 0; c.salto = null; c.tronco = null;
  apuntaPartida(motivo); telFin(motivo === 'ola' ? 'ola' : 'barro');
  J.temblor = GUARDA.suave ? 0 : 0.3;
  empiezaMuerte(motivo);
  SONIDO.chof();
  APUNTA.activo = false;
}
// lo que se apunta al acabar (al caer o al llegar a la madriguera: final.js): récord, ranking, misiones y zanahorias
function apuntaPartida(motivo) {
  const J = JUEGO;
  if (TUTO.repaso) { J.ganadas = 0; J.resumenMisiones = []; J.fin = { motivo, record: false, llevaba: J.cuestas.length, premio: 0 }; GUARDA.tuto = true; salvaGuarda(); acabaPrueba(); return; }   // repetir el tutorial no cuenta
  const record = J.puntos > GUARDA.mejor;
  cierraRetoYHuella(record);
  if (record) { GUARDA.mejorSeg = J.t - FANTASMA.t0; subeMarca(J.puntos, J.metros, GUARDA.mejorSeg); }   // al ranking mundial (ranking.js)
  J.antesM = GUARDA.mejorM;   // para «te faltaron … m» en el parte (pantalla.js)
  GUARDA.mejor = Math.max(GUARDA.mejor, J.puntos); GUARDA.mejorM = Math.max(GUARDA.mejorM, J.metros);
  GUARDA.partidas++; GUARDA.rescatados += J.rescatados; apuntaAyuda(J.metros);
  const premio = cierraMisiones();
  const stats = { metros: J.metros, segundos: Math.max(1, Math.round(J.t)), zanas: J.zanas, saltos: J.saltos, perfectos: J.perfectos, maxCuestas: J.maxCuestas, maxRacha: J.maxRacha, fiebres: J.fiebres, rescatados: J.rescatados, puntos: J.puntos, seguidos: J.seguidos };   // para el servidor (servidor.js)
  if (GUARDA.compras && GUARDA.compras.doble) J.zanas *= 2;   // «Zanahoria doble», comprada con euros (anuncios.js)
  J.ganadas = J.zanas + premio;
  GUARDA.zanas += J.ganadas;
  sumaXpPase(xpPartida(J));   // el contrato de obra (pase.js); con servidor lo cuenta jump_partida
  salvaGuarda();
  JS.pide('partida', { stats });   // el servidor hace la misma cuenta y manda; lo de aquí es para no esperar
  J.fin = { motivo, record, llevaba: J.cuestas.length, premio };
  acabaPrueba();   // la piel que probabas con un anuncio se devuelve (anuncios.js)
}

function avanzaJuego(dt) {
  const J = JUEGO, c = J.conejo;
  if (J.lento > 0) { J.lento -= dt; dt *= 0.35; }   // al caer, un instante a cámara lenta
  if (J.reloj > 0 && J.modo === 'juego') { J.reloj = Math.max(0, J.reloj - dt); dt *= 0.5; }   // el reloj de arena (objetos.js)
  avanzaMuerte(dt);
  J.t += dt; J.temblor = Math.max(0, J.temblor - dt); c.cae = Math.max(0, c.cae - dt * 5);
  if (c.tronco) J.enTronco += dt;
  // el tronco agrietado: se rompe muy rápido; si sigues encima a los ROMPE_SEG, se parte en dos y caes al agua
  if (c.tronco && c.tronco.tipo === 'hunde' && J.modo === 'juego') {
    c.tronco.pisa += dt;
    if (c.tronco.pisa > ROMPE_SEG) { const t = c.tronco; RIO.troncos = RIO.troncos.filter(o => o !== t); c.tronco = null; rompeTronco(t); alAgua('crac'); }   // rotura.js
  }
  avanzaTuto(dt); avanzaCasi(dt); avanzaAnuncio(dt);
  if (J.modo === 'juego') { avanzaObjetos(dt); avanzaDron(dt); }
  avanzaRotura(dt);
  avanzaRio(dt);
  avanzaFauna(dt);   // la tortuga, la peonza, los animales del río y el paisaje (fauna.js y paisaje.js)
  if (c.salto) {
    const s = c.salto;
    s.t += dt;
    const k = Math.min(1, s.t / s.T);
    c.x = s.x0 + (s.x1 - s.x0) * k; c.wy = s.wy0 + (s.wy1 - s.wy0) * k;
    // la estela: la comprada en cada salto; el arcoíris, en la racha y en la Fiebre
    const tipo = J.fiebre > 0 || (J.racha >= 3 && GUARDA.estela === 'arcoiris') ? 'arcoiris' : GUARDA.estela !== 'arcoiris' ? GUARDA.estela : null;
    if (tipo) estela(c.x, c.wy, Math.sin(Math.PI * k) * s.alto, tipo);
    if (k >= 1) { if (J.modo === 'final') llegaMadriguera(); else aterriza(); }
  } else if (c.tronco) { c.x = c.tronco.x + c.ox; c.wy = c.tronco.wy + c.owy; }
  // al apuntar, el conejo se gira hacia donde va a saltar; quieto, vuelve poco a poco a mirar al frente
  const s = APUNTA.activo && saltoApuntado();
  const obj = s ? giroDe(s.ang) : (c.salto ? c.ang : 0);
  c.ang += (obj - c.ang) * Math.min(1, dt * (s ? 14 : 2.5));
  if (J.modo === 'juego') {
    J.metros = Math.max(J.metros, Math.floor(c.wy / 10));
    const tm = tramo(c.wy); if (tm !== J.tramo) { if (tm === 'respiro') bandera(tr('¡Respiro!'), PASTEL.menta); else if (tm === 'apreton') bandera(tr('¡Apretón!'), PASTEL.melocoton); J.tramo = tm; }
    J.fiebre = Math.max(0, J.fiebre - dt); J.cafe = Math.max(0, J.cafe - dt);
    if (J.cafe <= 0 && !tutoFrena()) avanzaOla(dt, c.wy, J.metros);
    // en la fiebre, las zanahorias de los troncos cercanos vienen solas
    if (J.fiebre > 0) for (const t of RIO.troncos) if (t.zanas && Math.hypot(t.x - c.x, t.wy - c.wy) < 70) cogeZanas(t, t.x, t.wy);
    if (OLA.wy >= c.wy - 2 && !usaEscudo()) { telCaida('ola'); muere('ola'); }
    cruzaMetas();
  }
  if (J.modo === 'fin') { J.tFin += dt; c.hunde = Math.min(1, c.hunde + dt * 1.4); }
  if (J.modo === 'final') J.tFin += dt;
  // la cámara solo sube: el conejo va por debajo del centro de la pantalla (en el final, la madriguera en lo alto: final.js)
  const camObj = J.modo === 'final' ? camaraFinal() : c.wy - PAN.H * 0.36;
  if (camObj > CAM.y) CAM.y += (camObj - CAM.y) * Math.min(1, dt * 3);
  generaRio(CAM.y + PAN.H + 140);
  avanzaFx(dt); avanzaHumo(dt); avanzaBonito(dt); avanzaFiesta(dt);
  for (const f of J.caen) { f.x += f.vx * dt; f.z += f.vz * dt; f.vz -= 160 * dt; f.giro += dt * 6; f.v -= dt; if (f.z < 0 && !f.chof) { f.chof = true; onda(f.x, f.wy, 5); salpica(f.x, f.wy, 5, 'rgba(255,255,255,0.9)'); } }
  J.caen = J.caen.filter(f => f.v > 0 && f.z > -12);
}

/* ---------- las metas: líneas que cruzan el río (tu récord y la de la misión de distancia) ---------- */
function preparaMetas() {
  const J = JUEGO;
  if (GUARDA.mejorM > 3) J.metas.push({ wy: GUARDA.mejorM * 10, txt: tr('Mejor'), tipo: 'record', hecha: false });
  for (const m of misionesActivas()) if (m.tipo === 'metros') J.metas.push({ wy: m.n * 10, txt: m.n + ' m', tipo: 'meta', hecha: false });
}
function cruzaMetas() {
  const J = JUEGO, c = J.conejo;
  for (const m of J.metas) if (!m.hecha && c.wy >= m.wy) {
    m.hecha = true;
    m.rota = 0;
    bandera(m.tipo === 'record' ? tr('¡Caos récord!') : tr('¡Orden incumplida!'), m.tipo === 'record' ? PASTEL.oro : PASTEL.lila);
    confeti(PAN.W / 2, m.wy, 30); SONIDO.meta();
  }
}

;
// Fans of Jump · El tutorial de Lola: la primera partida va guiada en 4 pasos (saltar, caer en el centro, rescatar a un
// amigo y huir de la ola). Mientras dura, la ola espera y caer al agua no acaba la partida: vuelves al último tronco.
// Los primeros troncos están puestos a mano (TUTO_RIO). Sale solo una vez (GUARDA.tuto) y se repite desde la hoja de
// reclamaciones. Lola habla en una ficha de carpeta arriba de la pantalla.
'use strict';

const TUTO = { paso: -1, t: 0, intentos: 0, troncos: [] };
// los primeros troncos del río del tutorial: [cuánto se aparta a un lado, altura, radio, qué lleva]
const TUTO_RIO = [[0, 62, 25, null], [26, 124, 25, 'zanas'], [-6, 188, 25, 'ardilla']];
const TUTO_PASOS = [
  '¡Hola, soy Lola! Microblizz me despidió y ahora os ayudo. Tira del conejo hacia abajo y suelta para saltar al tronco.',
  '¡Muy bien! Ahora intenta caer justo en el centro del tronco: con un ¡Perfecto!, Microblizz pierde más.',
  '¡MadSquirrel está atrapado en el barro! Salta a su tronco para rescatarlo y llevarlo a cuestas.',
  '¡Que viene la ola de barro! Corre río arriba y no mires atrás. ¡Suerte!',
];
const tutoActivo = () => TUTO.paso >= 0;
// la ola espera hasta el último paso
const tutoFrena = () => TUTO.paso >= 0 && TUTO.paso < 3;

// al empezar una partida: el tutorial va si aún no lo has hecho
function preparaTuto() {
  TUTO.paso = GUARDA.tuto || RETO.activo ? -1 : 0; TUTO.t = 0; TUTO.intentos = 0; TUTO.caidas = 0; TUTO.troncos = [];
  TUTO.repaso = GUARDA.tuto === false && GUARDA.partidas > 0;   // «Repetir el tutorial»: esa partida no cuenta (ni récord, ni ranking, ni zanahorias)
  return tutoActivo() ? TUTO_RIO : null;
}
function pasoTuto(n) {
  TUTO.paso = n; TUTO.t = 0; TUTO.intentos = 0;
  if (n === 3) { GUARDA.tuto = true; JUEGO.tutoHecho = true; salvaGuarda(); bandera(tr('¡Corre!'), PASTEL.melocoton); }
  else SONIDO.boton();
}
// cada vez que cae en un tronco
function tutoCae(perfecto, rescate) {
  if (!tutoActivo() || TUTO.paso >= 3) return;
  if (TUTO.paso === 0) return pasoTuto(rescate ? 3 : 1);
  if (TUTO.paso === 1) { TUTO.intentos++; if (rescate) return pasoTuto(3); if (perfecto || TUTO.intentos >= 2) return pasoTuto(2); return; }
  if (TUTO.paso === 2 && rescate) pasoTuto(3);
}
// al agua durante el tutorial: Lola te saca y vuelves al último tronco
function tutoAgua() {
  if (!tutoFrena()) return false;
  const c = JUEGO.conejo, t = troncoSeguro(c, -9999); TUTO.caidas = (TUTO.caidas || 0) + 1;
  onda(c.x, c.wy, 8); salpica(c.x, c.wy, 10, 'rgba(255,255,255,0.95)');
  Object.assign(c, { tronco: t, ox: 0, owy: 0, x: t.x, wy: t.wy, cae: 1 }); JUEGO.enTronco = 0;
  aviso(tr('¡Otra vez!'), c.x, c.wy + 30, '#9fe3ff', 10); SONIDO.uy();
  return true;
}
function avanzaTuto(dt) {
  if (!tutoActivo()) return;
  TUTO.t += dt;
  // sin trucos: en los pasos sin ola no se puede correr sin fin (a los 60 m o a la quinta caída al agua, Lola suelta la ola)
  if (tutoFrena() && (JUEGO.metros >= 60 || TUTO.caidas >= 5)) pasoTuto(3);
  if (TUTO.paso === 3 && TUTO.t > 4.5) TUTO.paso = -1;
}

// a qué tronco apunta la flecha en cada paso
function troncoTuto() {
  if (TUTO.paso === 0 || TUTO.paso === 1) {
    const c = JUEGO.conejo, base = c.tronco ? c.tronco.wy : c.wy;
    return TUTO.troncos.find(t => t.wy > base + 10 && !t.amigo) || null;
  }
  if (TUTO.paso === 2) return TUTO.troncos.find(t => t.amigo) || RIO.troncos.find(t => t.amigo && t.wy > JUEGO.conejo.wy) || null;
  return null;
}
// la flecha que bota encima del tronco (y en el paso del centro, el círculo del ¡Perfecto!)
function pintaGuiaTuto(t) {
  if (!tutoFrena() || JUEGO.conejo.salto || PANEL.abierto) return;
  const o = troncoTuto(); if (!o) return;
  const x = o.x, y = pantY(o.wy), b = Math.abs(Math.sin(t * 5)) * 4;
  if (TUTO.paso === 1) {
    G.setLineDash([2, 2]);
    G.beginPath(); G.ellipse(x, y - 1, o.r * CENTRO_PERFECTO * 1.25, o.r * CENTRO_PERFECTO * APLASTA * 1.25, 0, 0, Math.PI * 2);
    G.lineWidth = 1.2; G.strokeStyle = 'rgba(255,255,255,0.95)'; G.stroke(); G.setLineDash([]);
  }
  const ya = y - o.r * 0.6 - 16 - b;
  forma([x - 6, ya - 5, x + 6, ya - 5, x, ya + 4], vol(x, ya - 2, 7, 6, PASTEL.melocoton), OLC, 0.9);
}

// la ficha de Lola: pestaña con su nombre, hoja de papel y los puntitos de los pasos
function pintaTuto(t) {
  if (!tutoActivo() || PANEL.abierto || JUEGO.modo === 'fin' || JUEGO.modo === 'menu') return;
  const W = PAN.W, x = 18, w = W - 36;
  const ls = envuelve(tr(TUTO_PASOS[TUTO.paso]), w - 18, 7.6), h = 14 + ls.length * 9.5;
  const e = Math.min(1, TUTO.t / 0.25), sale = TUTO.paso === 3 ? Math.min(1, Math.max(0, (4.5 - TUTO.t) / 0.3)) : 1;
  const y = 56 - (1 - e) * 10;
  G.globalAlpha = e * sale;
  const nom = 'LOLA', nw = anchoLetras(nom, 9, { logo: true }) + 14, sub = tr('despedida por Microblizz');
  caja(x + 8, y - 11, nw, 14, [4, 4, 0, 0], PASTEL.melocoton, OLC, 0.9);
  letras(nom, x + 8 + nw / 2, y - 3.6, 9, '#ffffff', { logo: true, borde: OLC, bw: 2.2 });
  letras(sub, x + 12 + nw, y - 4, 6, '#ffffff', { alin: 'left', borde: OLC, bw: 2, peso: 700 });
  caja(x + 1.5, y + 2.5, w, h, 5, 'rgba(40,25,60,0.32)', null);
  caja(x, y, w, h, 5, PASTEL.papel, OLC, 0.9);
  ls.forEach((l, i) => letras(l, x + 9, y + 10 + i * 9.5, 7.6, PASTEL.texto, { alin: 'left', peso: 700 }));
  for (let i = 0; i < 4; i++) elipse(x + w - 26 + i * 6, y + h - 5, 1.6, 1.6, i <= TUTO.paso ? PASTEL.melocoton : PASTEL.raya, i <= TUTO.paso ? PASTEL.melocotonO : null, 0.5);
  G.globalAlpha = 1;
}

;
// Fans of Jump · Lo que se puede ganar al caer (PLAN-JUMP.md, monetización):
// · La segunda oportunidad: al caer, 4 s para seguir desde el último tronco, hasta 3 veces por partida y cada vez más cara
//   (SEGUIR: 15, 30 y 60 zanahorias), o viendo un anuncio en las 2 primeras (ANUNCIOS_SEGUIR; lo eliges tú; si no, se
//   acaba). La cuenta atrás se para mientras ves el anuncio. En la partida siguiente vuelve a costar 15. No hay vidas.
// · El anuncio con premio, nunca obligatorio: duplica las zanahorias de esa partida. Con el regalo de Lola (regalo.js) y probar una
//   piel (anuncios.js), hasta 5 anuncios al día entre todos. Por ahora es un anuncio de prueba y solo sale en la alfa y en
//   desarrollo; el anuncio lo pone la capa común ANUNCIOS de core (verAnuncio).
'use strict';

const CASI_SEG = 4;
const ANUNCIOS_DIA = 5;
const SEGUIR = [15, 30, 60], ANUNCIOS_SEGUIR = 2;
const precioSeguir = () => SEGUIR[Math.min(JUEGO.seguidos, SEGUIR.length - 1)];
const anuncioSeguir = () => hayAnuncios() && anunciosQuedan() > 0 && JUEGO.seguidos < ANUNCIOS_SEGUIR;
// el día de hoy en la hora del móvil (AAAA-MM-DD): el regalo, los anuncios y el reto cambian a medianoche, no a las 2
const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// ¿ese día ya pasó? Si el reloj del móvil va hacia atrás (trampa o despiste), el día guardado cuenta como hoy: nada se cobra dos veces
const yaPaso = dia => !dia || dia < hoy();
const anunciosQuedan = () => Math.max(0, ANUNCIOS_DIA - (GUARDA.anuncios && !yaPaso(GUARDA.anuncios.dia) ? GUARDA.anuncios.n : 0));
const hayAnuncios = () => NUCLEO.alfa || NUCLEO.desarrollo || !!(GUARDA.compras && GUARDA.compras.sinanuncios);   // con «Sin anuncios» (anuncios.js) los premios están siempre
const ANUNCIO = { activo: false, t: 0, alAcabar: null };

// en vez de acabar: si se puede, se ofrece seguir
function muere(motivo) {
  const J = JUEGO;
  if (J.seguidos >= SEGUIR.length || tutoFrena() || (GUARDA.zanas + J.zanas < precioSeguir() && !anuncioSeguir())) return acaba(motivo);
  const c = J.conejo;
  J.modo = 'casi'; J.casi = { motivo, t: 0 }; c.salto = null; c.tronco = null; APUNTA.activo = false;
  empiezaMuerte(motivo);
  SONIDO.chof(); vibra(120);
}
function avanzaCasi(dt) {
  const J = JUEGO;
  if (J.modo !== 'casi' || ANUNCIO.activo) return;   // mientras ves el anuncio, la cuenta atrás espera
  J.casi.t += dt; J.conejo.hunde = Math.min(0.7, J.conejo.hunde + dt * 1.4);
  if (J.casi.t >= CASI_SEG) { J.modo = 'juego'; acaba(J.casi.motivo); }
}
// paga y sigue: primero con lo recogido en esta partida y luego con lo guardado; vuelve al último tronco y la ola retrocede
// (primero de lo guardado y luego de lo recogido en esta partida, para que a quien tenga «Zanahoria doble» no se le cobre el doble)
function sigue(pagando = true) {
  const J = JUEGO, c = J.conejo, p = pagando ? precioSeguir() : 0;
  if (J.modo !== 'casi') return;   // solo desde la ventana de «¡Casi te pilla!»
  if (pagando && GUARDA.zanas + J.zanas < p) return SONIDO.uy();
  const deGuardado = Math.min(GUARDA.zanas, p); GUARDA.zanas -= deGuardado; J.zanas -= p - deGuardado; salvaGuarda();
  J.seguidos++; J.modo = 'juego'; J.casi = null; c.hunde = 0; acabaMuerte();
  const t = troncoSeguro(c, 40);
  Object.assign(c, { tronco: t, ox: 0, owy: 0, x: t.x, wy: t.wy, cae: 1 }); J.enTronco = 9;
  OLA.wy = Math.min(OLA.wy, c.wy - 150); OLA.pala = Math.min(OLA.pala, OLA.wy - 20);
  bandera(tr('¡Otra oportunidad!'), PASTEL.menta); corazones(c.x, c.wy + 10); SONIDO.rescate();
}
function pintaCasi() {
  const J = JUEGO, W = PAN.W, H = PAN.H;
  if (J.modo !== 'casi') return;
  const k = Math.min(1, J.casi.t / 0.2), queda = Math.max(0, CASI_SEG - J.casi.t);
  G.fillStyle = `rgba(40,25,60,${0.35 * k})`; G.fillRect(0, 0, W, H);
  boton(0, 0, W, H, () => {});
  const conAnuncio = anuncioSeguir(), paga = GUARDA.zanas + J.zanas >= precioSeguir();
  const w = 150, h = conAnuncio ? 138 : 116, x = W / 2 - w / 2, y = H / 2 - h / 2 - 10;
  G.globalAlpha = k;
  caja(x + 2, y + 3, w, h, 6, 'rgba(40,25,60,0.35)', null); caja(x, y, w, h, 6, PASTEL.papel, OLC, 1);
  letras(tr('¡Casi te pilla!'), W / 2, y + 14, 12, PASTEL.texto, { logo: true });
  letras(tr('Oportunidad {n} de {m}', { n: J.seguidos + 1, m: SEGUIR.length }), W / 2, y + 26, 6.6, PASTEL.suave, { peso: 800, max: w - 16 });
  // la cuenta atrás: un anillo que se vacía
  G.beginPath(); G.arc(W / 2, y + 50, 13, 0, Math.PI * 2); G.lineWidth = 4; G.strokeStyle = PASTEL.raya; G.stroke();
  G.beginPath(); G.arc(W / 2, y + 50, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * queda / CASI_SEG); G.strokeStyle = PASTEL.melocoton; G.lineCap = 'round'; G.stroke();
  letras(String(Math.ceil(queda)), W / 2, y + 51, 12, PASTEL.texto);
  const bw = 112, bh = 20, bx = W / 2 - bw / 2, txt = tr('¡Sigue!') + ' · ' + precioSeguir(), tw = Math.min(bw - 30, anchoLetras(txt, 10, { logo: true }));
  let by = y + 70;
  caja(bx, by + 2, bw, bh, 5, OLC, null); caja(bx, by, bw, bh, 5, paga ? PASTEL.menta : PASTEL.raya, OLC, 1);
  letras(txt, W / 2 - 6, by + 10.5, 10, paga ? '#ffffff' : PASTEL.flojo, paga ? { logo: true, borde: PASTEL.mentaO, bw: 2.4, max: bw - 30 } : { logo: true, max: bw - 30 });
  iconoZana(W / 2 + tw / 2 + 2, by + 10, 13);
  boton(bx - 4, by - 4, bw + 8, bh + 8, () => sigue(true));
  // o con un anuncio (sigues gratis)
  if (conAnuncio) {
    by += 24;
    const ta = tr('Ver anuncio y seguir');
    caja(bx, by + 2, bw, bh, 5, OLC, null); caja(bx, by, bw, bh, 5, PASTEL.oro, OLC, 1);
    iconoTele(bx + 12, by + 10); letras(ta, W / 2 + 9, by + 10.5, 7.6, PASTEL.texto, { peso: 800, max: bw - 28 });
    boton(bx - 4, by - 2, bw + 8, bh + 6, () => verAnuncio(() => { cuentaAnuncio('seguir'); sigue(false); }));
  }
  letras(tr('No, gracias'), W / 2, by + 32, 7.5, PASTEL.suave, { peso: 700 });
  boton(W / 2 - 30, by + 25, 60, 14, () => { J.modo = 'juego'; acaba(J.casi.motivo); SONIDO.boton(); });
  G.globalAlpha = 1;
}

/* ---------- el anuncio con premio (de prueba) ---------- */
// apunta un anuncio visto (los 5 del día son para todo); tipo: regalo, partida, seguir o prueba (lo mira el servidor)
function cuentaAnuncio(tipo = 'seguir') { JS.pide('anuncio', { t: tipo }); const sigueHoy = GUARDA.anuncios && !yaPaso(GUARDA.anuncios.dia); GUARDA.anuncios = { dia: sigueHoy ? GUARDA.anuncios.dia : hoy(), n: (sigueHoy ? GUARDA.anuncios.n : 0) + 1 }; salvaGuarda(); }
// con «Sin anuncios» comprado, el premio llega al momento (mismo tope del día)
function verAnuncio(alAcabar) { if (GUARDA.compras && GUARDA.compras.sinanuncios) { SONIDO.boton(); return alAcabar(); } ANUNCIO.activo = true; SONIDO.boton(); ANUNCIOS.ver('jump').then(r => { ANUNCIO.activo = false; if (r.visto) alAcabar(); }); }   // mientras sale el anuncio (capa común de core), la partida espera
function duplicaZanas() {
  const J = JUEGO;
  if (J.duplicado || !anunciosQuedan() || !hayAnuncios() || J.modo !== 'fin') return;
  verAnuncio(() => {
    cuentaAnuncio('partida');
    GUARDA.zanas += J.ganadas; J.ganadas *= 2; J.duplicado = true; salvaGuarda();
    confeti(PAN.W / 2, CAM.y + PAN.H * 0.5, 24); SONIDO.compra();
  });
}
function avanzaAnuncio(dt) { /* el anuncio lo dibuja la capa común de core */ }

;
// Fans of Jump · Lo de los anuncios (siempre voluntarios y fuera de la partida, 5 al día entre todos: premios.js) y la tienda
// con euros, que está preparada pero APAGADA:
// · el regalo diario de Lola está en regalo.js: es gratis y el anuncio solo lo duplica
// · probar una piel (pelaje, capa, tronco o estela) que no tienes durante una partida, con un anuncio
// · los packs con euros (zanahorias, bienvenida, «Zanahoria doble» y «Sin anuncios»), tras el flag 'jump-tienda-real': no se vende nada
//   hasta que Arkioner diga sí y esté Google Play Billing; mientras, comprar solo avisa de que aún no está abierta.
'use strict';

// la tele del botón de los anuncios
function iconoTele(x, y) {
  caja(x - 6, y - 4.5, 12, 9, 2, '#8fd0ff', OLC, 0.8); caja(x - 4.6, y - 3.2, 9.2, 6.4, 1.2, '#dff4ff', null);
  forma([x - 1.4, y - 2, x + 2.2, y, x - 1.4, y + 2], PASTEL.melocoton, null);
  trazo(x - 2.5, y - 4.5, x - 4.5, y - 7, 0.8, OLC, null); trazo(x + 2.5, y - 4.5, x + 4.5, y - 7, 0.8, OLC, null);
}

/* ---------- probar una piel durante una partida ---------- */
// el botoncito «Probar» en la esquina de una tarjeta del puesto (solo si no la tienes)
function chipProbar(x, y, campo, valor) {
  if (!hayAnuncios() || !anunciosQuedan() || GUARDA.prueba) return;
  const w = 26;
  caja(x - w - 2, y + 2, w, 9, 4, PASTEL.oro, OLC, 0.6); letras(tr('Probar'), x - w / 2 - 2, y + 6.8, 5.6, PASTEL.texto, { peso: 800 });
  boton(x - w - 5, y, w + 6, 13, () => verAnuncio(() => {
    cuentaAnuncio('prueba');
    GUARDA.prueba = { campo, antes: GUARDA[campo], valor }; GUARDA[campo] = valor; salvaGuarda();
    bandera(tr('¡Pruébalo en tu próxima partida!'), PASTEL.oro); SONIDO.compra();
  }));
}
// al acabar la partida, la piel de prueba se devuelve
// (solo si sigues con ella puesta: si durante la partida te pusiste otra, o compraste la que probabas, eso se queda)
function acabaPrueba() {
  const p = GUARDA.prueba;
  if (!p) return;
  if (GUARDA[p.campo] === p.valor && !tengoPiel(p.campo, p.valor)) GUARDA[p.campo] = p.antes;
  delete GUARDA.prueba; salvaGuarda();
}
// ¿esa piel ya es tuya? (las gratis del puesto, o las compradas)
function tengoPiel(campo, valor) {
  const L = { pelaje: ['pelaje', 'pelo'], capa: ['capas', 'capa'], piel: ['troncos', 'piel'], estela: ['estelas', 'estela'] }[campo];
  const it = L && PUESTO[L[0]].find(x => x[0] === valor);
  return !!it && (it[1] === 0 || !!GUARDA.tengo[L[1] + valor]);   // las claves de lo comprado: pelo#…, capa#…, pielnube, estelanotas (puesto.js)
}

/* ---------- la tienda con euros (apagada) ---------- */
// Jump no tiene azar: las zanahorias solo compran cosas a precio fijo. Por eso aquí se venden zanahorias con euros (excepción
// a PLAN-MONEDAS.md pedida a Arkioner en PLAN-JUMP.md, sección 6). Todo cobro pasa por MONEDAS.compraReal (core): en desarrollo es
// una compra de prueba; en la web dice que aún no está a la venta. Nada se vende hasta el sí de Arkioner y Google Play Billing.
const tiendaReal = () => NUCLEO.flag('jump-tienda-real', 'Fans of Jump: packs con euros en el puesto de Lola (zanahorias, bienvenida, Zanahoria doble y Sin anuncios). Apagado hasta el sí de Arkioner y Google Play Billing', false);
// [clave, nombre, qué da, precio en euros, entrega]
const PACKS = [
  ['bienvenida', 'Pack de bienvenida', 'Solo una vez: 2.000 zanahorias, 3 cascos de obra y 3 mirillas.', 1.99, () => { GUARDA.zanas += 2000; GUARDA.kit.casco = (GUARDA.kit.casco || 0) + 3; GUARDA.kit.mirilla = (GUARDA.kit.mirilla || 0) + 3; }],
  ['punado', 'Puñado de zanahorias', '500 zanahorias.', 0.99, () => { GUARDA.zanas += 500; }],
  ['saco', 'Saco de zanahorias', '3.000 zanahorias (20 % de regalo).', 4.99, () => { GUARDA.zanas += 3000; }],
  ['carretilla', 'Carretilla de zanahorias', '7.000 zanahorias (40 % de regalo).', 9.99, () => { GUARDA.zanas += 7000; }],
  ['doble', 'Zanahoria doble', 'Para siempre: las zanahorias que recoges en cada partida, por dos.', 2.99, () => {}],
  ['sinanuncios', 'Sin anuncios', 'Los premios de los anuncios sin verlos, con el mismo tope del día.', 2.99, () => {}],
  ['pase', 'Contrato de obra', 'La pista de pago del pase de esta temporada: colores de obra exclusivos y zanahorias.', 2.99, () => { estadoPase().premium = true; }],
];
// el precio escrito como en cada idioma (tr() no toca textos sin letras): 0,99 € / €0.99
const euros = v => (NUCLEO.idioma === 'en' ? '€' + v.toFixed(2) : v.toFixed(2).replace('.', ',') + ' €');
const UNA_VEZ = ['bienvenida', 'doble', 'sinanuncios', 'pase'];
const comprado = id => id === 'pase' ? !!estadoPase().premium : !!(GUARDA.compras && GUARDA.compras[id]);   // el pase es por temporada (pase.js)
function compraPack([id, nombre, desc, precio, entrega]) {
  if (UNA_VEZ.includes(id) && comprado(id)) return SONIDO.uy();
  SONIDO.boton();
  MONEDAS.compraReal(tr(nombre), '<p>' + tr(desc) + '</p><p><b>' + tr(precio) + '</b></p>', () => {
    GUARDA.compras = GUARDA.compras || {}; if (id !== 'pase') GUARDA.compras[id] = (GUARDA.compras[id] || 0) + 1;
    entrega(); salvaGuarda(); JS.pide('pack', { pack: id });
    bandera(tr('¡Gracias! {pack}', { pack: tr(nombre) }), PASTEL.oro); confeti(PAN.W / 2, CAM.y + PAN.H * 0.5, 40); SONIDO.compra();
  });
}
// el dibujo de cada pack
function iconoPack(id, x, y) {
  if (id === 'punado') iconoZana(x, y, 18);
  else if (id === 'saco' || id === 'carretilla') { const n = id === 'saco' ? 3 : 5; for (let k = 0; k < n; k++) iconoZana(x + (k - (n - 1) / 2) * 7, y - (k % 2) * 3, 16); }
  else if (id === 'doble') { iconoZana(x - 5, y, 17); iconoZana(x + 5, y, 17); letras('×2', x + 11, y - 7, 7, PASTEL.melocotonO, { borde: '#ffffff', bw: 2 }); }
  else if (id === 'sinanuncios') { iconoTele(x, y); trazo(x - 8, y + 7, x + 8, y - 7, 1.4, '#ff5a6e', null); }
  else if (id === 'pase') {   // un contrato firmado: hoja con líneas y un garabato
    caja(x - 7, y - 9, 14, 18, 1.5, '#ffffff', OLC, 0.8); for (const d of [-5, -2, 1]) caja(x - 4.5, y + d, 9, 1, 0, PASTEL.raya, null);
    trazo(x - 4, y + 6, x - 1, y + 3, 1.2, PASTEL.lilaO, null); trazo(x - 1, y + 3, x + 1, y + 6.5, 1.2, PASTEL.lilaO, null); trazo(x + 1, y + 6.5, x + 4.5, y + 2.5, 1.2, PASTEL.lilaO, null);
  }
  else if (id === 'bienvenida') {   // una caja de regalo con lazo
    caja(x - 9, y - 4, 18, 12, 2, PASTEL.melocoton, OLC, 0.9); caja(x - 10, y - 8, 20, 5, 2, '#ffd0b5', OLC, 0.9);
    caja(x - 1.8, y - 8, 3.6, 16, 0, PASTEL.oro, OLC, 0.6);
    elipse(x - 3.5, y - 10, 3.2, 2.2, PASTEL.oro, OLC, 0.6); elipse(x + 3.5, y - 10, 3.2, 2.2, PASTEL.oro, OLC, 0.6);
  }
}
function pintaPacks(x, y, w, h) {
  contenido(x, y, w, h, y0 => {
    const cw = (w - 12) / 2, ch = 62;
    PACKS.forEach((pk, i) => {
      const [id, nombre, desc, precio] = pk, ya = UNA_VEZ.includes(id) && comprado(id);
      const cx = x + 2 + (i % 2) * (cw + 4), cy = y0 + 2 + Math.floor(i / 2) * (ch + 4);
      caja(cx, cy, cw, ch, 4, id === 'bienvenida' && !ya ? '#fff4c2' : '#ffffff', id === 'bienvenida' && !ya ? PASTEL.oroO : OLC, 0.8);
      iconoPack(id, cx + cw / 2, cy + 13);
      letras(tr(nombre), cx + cw / 2, cy + 28, 6.8, PASTEL.texto, { max: cw - 8 });
      envuelve(tr(desc), cw - 8, 5.2).slice(0, 3).forEach((l, k) => letras(l, cx + cw / 2, cy + 35 + k * 5.8, 5.2, PASTEL.suave, { peso: 700, max: cw - 6 }));
      const et = ya ? tr('Ya es tuyo') : euros(precio);
      caja(cx + cw / 2 - 19, cy + ch - 11.5, 38, 10, 5, ya ? PASTEL.fondo : PASTEL.menta, OLC, 0.6);
      letras(et, cx + cw / 2, cy + ch - 6.1, 6.4, ya ? PASTEL.suave : '#ffffff', ya ? { max: 34 } : { borde: PASTEL.mentaO, bw: 1.6, max: 34 });
      if (!ya) boton(cx, cy, cw, ch, () => compraPack(pk));
    });
    const fin = y0 + 4 + Math.ceil(PACKS.length / 2) * (ch + 4);
    envuelve(tr('Las compras con dinero real las hace una persona adulta o con su permiso.'), w - 16, 5.6).forEach((l, k) => letras(l, x + w / 2, fin + 6 + k * 7, 5.6, PASTEL.flojo, { peso: 700 }));
    return fin + 18;
  });
}

;
// Fans of Jump · El regalo diario de Lola: GRATIS, una vez al día, en un calendario de 7 casillas que va subiendo (el día 4,
// un casco de obra; el 7, el gordo) y vuelve a empezar. Si te saltas un día no pierdes nada: sigues por donde ibas.
// En la portada es el cofre de arriba a la izquierda, y la primera vez que entras en el día se abre solo.
// Con un anuncio (voluntario, de los 5 del día) se duplican las zanahorias de ese día.
'use strict';

const REGALOS = [{ z: 50 }, { z: 75 }, { z: 100 }, { kit: 'casco' }, { z: 150 }, { z: 200 }, { z: 400 }];
let regaloVisto = false;   // ya se abrió solo en esta visita
const regaloHoy = () => !GUARDA.regalo || yaPaso(GUARDA.regalo.dia);                       // ¿queda el de hoy?
const casillaRegalo = () => GUARDA.regalo ? (regaloHoy() ? GUARDA.regalo.n + 1 : GUARDA.regalo.n) % REGALOS.length : 0;   // la de hoy

// el cofre de la portada: bota y brilla si queda el de hoy
function pintaCofre(x, y, t) {
  const hay = regaloHoy(), bote = hay ? Math.abs(Math.sin(t * 3)) * 2 : 0;
  if (hay && !regaloVisto && GUARDA.partidas > 0 && !PANEL.abierto) { regaloVisto = true; abrePanel('regalo'); }
  aqui(x, y - bote, hay ? Math.sin(t * 6) * 0.05 : 0, 1, 1, () => {
    caja(-9, -3, 18, 11, 2, hay ? '#c47a3c' : '#b7a58f', OLC, 0.9);   // la caja
    caja(-10, -9, 20, 7, [4, 4, 1, 1], hay ? '#e0944a' : '#c9b8a2', OLC, 0.9);   // la tapa
    caja(-2, -9, 4, 17, 0, hay ? PASTEL.oro : PASTEL.raya, OLC, 0.6);   // la cinta
    caja(-2.4, -2.5, 4.8, 4.2, 1, '#fff1a0', OLC, 0.6);   // el cierre
  });
  if (hay) estrellita(x + 9, y - 10 - bote, 2.6 + Math.sin(t * 7), 0.95);
  letras(tr(hay ? 'Regalo' : 'Mañana'), x, y + 13, 6.4, '#ffffff', { borde: OLC, bw: 2 });
  boton(x - 13, y - 14, 26, 32, () => abrePanel('regalo'));
}
// el dibujo de lo que da una casilla
function pintaPremioRegalo(r, x, y, s = 1) {
  if (r.kit) iconoKit(r.kit, x, y);
  else { iconoZana(x, y - 1 - (s - 1) * 6, 15 * s); letras('+' + r.z, x, y + 10, 7.4, PASTEL.melocotonO); }
}
function recogeRegalo() {
  if (!regaloHoy()) return SONIDO.uy();
  const n = casillaRegalo(), r = REGALOS[n];
  GUARDA.regalo = { dia: hoy(), n, doble: false };
  if (r.kit) GUARDA.kit[r.kit] = (GUARDA.kit[r.kit] || 0) + 1; else GUARDA.zanas += r.z;
  salvaGuarda(); JS.pide('regalo');
  bandera(r.kit ? tr('¡Casco de obra!') : tr('¡Regalo de Lola! +{n}', { n: r.z }), PASTEL.oro);
  confeti(PAN.W / 2, CAM.y + PAN.H * 0.6, 40); SONIDO.compra(); vibra([20, 30, 20]);
}
function duplicaRegalo() {
  const g = GUARDA.regalo, r = g && REGALOS[g.n];
  if (!r || !r.z || g.doble || regaloHoy() || !anunciosQuedan() || !hayAnuncios()) return;
  verAnuncio(() => {
    cuentaAnuncio('regalo'); g.doble = true; GUARDA.zanas += r.z; salvaGuarda();
    bandera(tr('¡Duplicado! +{n}', { n: r.z }), PASTEL.menta); confeti(PAN.W / 2, CAM.y + PAN.H * 0.6, 30); SONIDO.compra();
  });
}
// la ficha del calendario: 4 casillas arriba y 3 abajo (la del día 7, el doble de ancha)
function pintaRegalo() {
  const W = PAN.W, x = 14, w = W - 28, h = 196, y = PAN.H / 2 - h / 2;
  marco('Regalo de Lola', x, y, w, h, PASTEL.oro);
  const hay = regaloHoy(), hoyN = casillaRegalo(), hecho = GUARDA.regalo ? GUARDA.regalo.n : -1;
  envuelve(tr('Un regalo gratis cada día. Si un día no vienes, no pasa nada: sigues por donde ibas.'), w - 24, 6.6)
    .forEach((l, i) => letras(l, W / 2, y + 14 + i * 8, 6.6, PASTEL.suave, { peso: 700 }));
  const cw = (w - 30) / 4, ch = 40;
  REGALOS.forEach((r, i) => {
    const fila = i < 4 ? 0 : 1, col = i < 4 ? i : i - 4, ancho = i === 6 ? cw * 2 + 4 : cw;
    const cx = x + 9 + col * (cw + 4), cy = y + 34 + fila * (ch + 6);
    const esHoy = i === hoyN && hay, cogido = hay ? i < hoyN : i <= hecho;
    caja(cx, cy, ancho, ch, 4, esHoy ? '#fff4c2' : cogido ? PASTEL.fondo : '#ffffff', esHoy ? PASTEL.oroO : OLC, esHoy ? 1.3 : 0.7);
    letras(tr('Día {n}', { n: i + 1 }), cx + ancho / 2, cy + 6.5, 6, esHoy ? PASTEL.oroO : PASTEL.suave, { peso: 800 });
    G.globalAlpha = cogido ? 0.45 : 1; pintaPremioRegalo(r, cx + ancho / 2, cy + 22, i === 6 ? 1.3 : 1); G.globalAlpha = 1;
    if (cogido) { trazo(cx + ancho / 2 - 6, cy + 22, cx + ancho / 2 - 1, cy + 27, 1.6, PASTEL.mentaO, null); trazo(cx + ancho / 2 - 1, cy + 27, cx + ancho / 2 + 8, cy + 15, 1.6, PASTEL.mentaO, null); }
  });
  const bw = 120, bh = 20, bx = W / 2 - bw / 2, by = y + h - 50;
  if (hay) {
    caja(bx, by + 2, bw, bh, 5, OLC, null); caja(bx, by, bw, bh, 5, PASTEL.melocoton, OLC, 1);
    letras(tr('¡Recoger!'), W / 2, by + 10.5, 11, '#ffffff', { logo: true, borde: PASTEL.melocotonO, bw: 2.4, max: bw - 12 });
    boton(bx - 4, by - 4, bw + 8, bh + 8, recogeRegalo);
  } else {
    const r = REGALOS[GUARDA.regalo.n], puede = r.z && !GUARDA.regalo.doble && hayAnuncios() && anunciosQuedan() > 0;
    if (puede) {
      caja(bx, by + 2, bw, bh, 5, OLC, null); caja(bx, by, bw, bh, 5, PASTEL.menta, OLC, 1);
      iconoTele(bx + 12, by + 10); letras(tr('Duplícalo con un anuncio'), W / 2 + 9, by + 10.5, 7.2, PASTEL.texto, { peso: 800, max: bw - 28 });
      boton(bx - 4, by - 4, bw + 8, bh + 8, duplicaRegalo);
    } else letras(tr('Vuelve mañana: te espera el día {n}', { n: casillaRegalo() + 1 }), W / 2, by + 10, 7.4, PASTEL.texto, { peso: 800, max: w - 20 });
  }
  { letras(tr('Cerrar'), W / 2, by + 34, 7.5, PASTEL.suave, { peso: 700 }); boton(W / 2 - 30, by + 26, 60, 16, () => { PANEL.abierto = null; SONIDO.boton(); }); }
}

;
// Fans of Jump · Cómo se empieza: el botón «¡A JUGAR!» de la portada quita el menú y deja solo el río y el conejo, con un
// aro que late a su alrededor y una patita que lo toca, tira hacia abajo y suelta (y salen los puntitos). El primer salto
// empieza la partida.
'use strict';

function aJugar() { JUEGO.modo = 'listo'; PANEL.abierto = null; SONIDO.boton(); }

// una patita de conejo (almohadilla y tres deditos rosas), la que enseña cómo se tira
function pata(x, y, s = 1) {
  aqui(x, y, -0.25, s, s, () => {
    elipse(0, 0, 7, 6.2, '#ffffff', OLC, 1);
    elipse(0, 1, 3.4, 2.8, '#ffb3c8', null);
    for (const [dx, dy] of [[-3.8, -3.6], [0, -4.8], [3.8, -3.6]]) elipse(dx, dy, 1.5, 1.4, '#ffb3c8', null);
  });
}
function pintaListo(t) {
  const W = PAN.W, c = JUEGO.conejo, cy = pantY(c.wy), k = (t / 1.9) % 1, late = 1 + Math.sin(t * 5) * 0.06;
  // arriba: volver a la portada y, en el reto, su cartel
  caja(6, 7, 28, 16, 5, PASTEL.papel, OLC, 0.9); iconoCasa(20, 15.5);
  boton(2, 3, 36, 24, vuelveAlMenu);
  if (RETO.activo) { const r = tr('Reto del día') + (retoDeHoy() ? ' · ' + tr('hoy') + ': ' + retoDeHoy().mejor.toLocaleString('es-ES') + ' €' : ''), rw = anchoLetras(r, 7.5) + 30; caja(W / 2 - rw / 2, 8, rw, 15, 5, PASTEL.lila, OLC, 0.9); iconoCalendario(W / 2 - rw / 2 + 10, 15.5); letras(r, W / 2 + 6, 16, 7.5, '#ffffff', { borde: PASTEL.lilaO, bw: 2 }); }
  if (APUNTA.activo || c.salto) return;
  G.setLineDash([3, 2.5]); G.beginPath(); G.ellipse(c.x, cy, 30 * late, 22 * late, 0, 0, Math.PI * 2); G.lineWidth = 1.4; G.strokeStyle = 'rgba(255,255,255,0.9)'; G.stroke(); G.setLineDash([]);
  const tira = k < 0.18 ? 0 : k < 0.62 ? (k - 0.18) / 0.44 : 1, suelta = k > 0.66;
  if (k < 0.8) {
    G.globalAlpha = suelta ? Math.max(0, 1 - (k - 0.66) / 0.14) : Math.min(1, k / 0.08);
    for (let i = 1; i <= 4; i++) if (tira * 4 >= i - 0.5) elipse(c.x, cy - 12 - i * 7 * (0.4 + tira * 0.6), 1.6, 1.6, '#ffffff', OLC, 0.7);
    pata(c.x + 6, cy - 2 + tira * 26, k < 0.18 ? 1 - Math.sin(k / 0.18 * Math.PI) * 0.12 : 1);
    G.globalAlpha = 1;
  }
  const ct = tr('¡Tira del conejo hacia abajo y suelta!'), ctw = anchoLetras(ct, 8.5) + 20, cby = Math.min(PAN.H - 16, cy + 44) + Math.sin(t * 3);
  caja(W / 2 - ctw / 2, cby - 7 + 1.5, ctw, 15, 7.5, OLC, null); caja(W / 2 - ctw / 2, cby - 7, ctw, 15, 7.5, PASTEL.melocoton, OLC, 0.9);
  letras(ct, W / 2, cby + 0.6, 8.5, '#ffffff', { borde: PASTEL.melocotonO, bw: 2.2 });
}
