// Fans of Pop · RAID, la pantalla (adaptador de pantalla, tarea 448, nodo n4, ADR 243): abre y cierra la raid, mueve la cámara con los dedos y
// pinta cada fotograma. Junta las piezas: la sincronía con el servidor (PP_RAID_SINCRONIA sobre PP_RAID_RED), la imagen de puntos de LEJOS y
// las burbujas de CERCA, los efectos, el CEO, los rótulos (PP_RAID_HUD), lo que pasa con cada suceso (PP_RAID_SUCESOS) y los objetos (PP_RAID_USA).
// · abre(id): `null` = la raid de la semana; 'prueba' = la raid de prueba de la alfa. Solo desde la portada o el camino.
// · jefe(): solo con ?raid=local, la raid de prueba de este navegador casi vacía y con el jefe fuera (botón DEV).
// · prueba(): rehace la raid de prueba en el servidor (rol alfa) y la abre. · cierra(): manda lo pendiente y vuelve a donde estaba.
// · pinta(c, t, dt): la llama el bucle de js/principal.js cuando la pantalla es 'raid'. · red(): la red de la raid (también sin abrirla) y local(): ¿es el servidor de mentira?
// Con `?raid=local` en la dirección no hay servidor: uno de mentira en este navegador, compartido entre pestañas (servidor-local-pestanas.js).
// Se entra por el botón del camino o el enlace ?raid=1 (flag 'raid', js/raid/adaptadores/camino.js) y desde el panel DEV. Lee de Pop: PP_CV, PP_V, PP_PANT, ppIrA,
// ppLogico, PP_IMG, PP_COLORES, PP_FILAS, ppTexto, PP_CHISPAS, CUENTA, tr.
'use strict';
const PP_RAID_PANTALLA = (() => {
  const Z_MAX = 60, Z_TOQUE = 50, ANIM_S = 0.35, HUD_CADA = 0.25;
  const VISTAZO_S = 3;   // la superbomba: lo que se queda la cámara alejada (lo que dura su fiesta) para ver su alcance antes de volver sola (Pepins, 29-11-2026)
  const CAM = PP_RAID_CAMARA;
  let R = null;          // la raid abierta: su estado de pantalla
  let piezas = null;     // lo que se monta una sola vez: la red, los rótulos y los gestos
  let abriendo = false;  // mientras el servidor rehace la raid de prueba (para que dos pulsaciones no la rehagan dos veces)
  let cerrando = false;  // mientras la raid que se cierra manda lo que le quedaba (sus objetos aún no están descontados: no se abre otra)
  const creaLienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // la ventana del tablero: entre la cabecera y el pie, con un margen para el marco de la bandeja (512 de ancho: de lejos, un píxel por burbuja)
  const vista = () => ({ x: 14, y: PP_RAID_HUD.ALTO.cabecera + 18, w: 512, h: PP_V.H - PP_RAID_HUD.ALTO.cabecera - PP_RAID_HUD.ALTO.pie - 36 });
  // los dibujitos de efectos (img-liso/fx-*) que usa la raid no están en PP_LISTA_IMG: se piden al abrirla la primera vez (cargaFx)
  const FX = Object.freeze(['fx-estrella', 'fx-estrellita', 'fx-flor', 'fx-polvo-hada', 'fx-burbuja-rosa', 'fx-perla']);
  const fx = {};
  function cargaFx() {
    const v = typeof VERSION !== 'undefined' ? VERSION : '0';
    for (const k of FX) {
      if (k in fx) continue;
      fx[k] = null;
      const im = new Image();
      im.onload = () => { fx[k] = im; };
      im.src = 'img-liso/' + k + '.png?v=' + v;
    }
  }
  const imagen = k => PP_IMG[k] || fx[k] || null;   // un dibujo de Pop ya cargado
  const rgb = ([r, g, b]) => `rgb(${r}, ${g}, ${b})`;
  const activa = () => !!R && PP_PANT.actual === 'raid';
  // un texto que flota: partido en líneas como los del juego (ppPartirLineas) y sin salirse por los lados (el inglés suele ser más largo)
  const ANCHO_TEXTO = 470;
  function texto(c, s, x, y, tam, col, borde) {
    c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
    const lineas = ppPartirLineas(s, ANCHO_TEXTO, t => c.measureText(t).width), alto = tam * PP_LETRA * 1.15;
    const medio = Math.max(...lineas.map(l => c.measureText(l).width)) / 2;
    const cx = Math.min(540 - 14 - medio, Math.max(14 + medio, x));
    lineas.forEach((l, j) => ppTexto(c, l, cx, y + (j - (lineas.length - 1) / 2) * alto, tam, col, 'center', borde));
  }
  // el servidor de mentira (?raid=local) solo en la alfa y en localhost: paga monedas, tickets y puntos que no pasan por el servidor
  const modoLocal = () => new URLSearchParams(location.search).get('raid') === 'local' && ppEsPruebas();

  /* ---------- la red ---------- */
  // en local cada pestaña es un jugador distinto (su nombre se guarda mientras dure la pestaña)
  function usuarioLocal() {
    let u = sessionStorage.getItem('pp_raid_yo');
    if (!u) { u = 'local-' + Math.random().toString(36).slice(2, 8); sessionStorage.setItem('pp_raid_yo', u); }
    return u;
  }
  let srvLocal = null;   // el servidor de mentira, solo con ?raid=local (lo usa jefe(), el botón DEV)
  let laRed = null;   // la red se crea una vez: la usa la pantalla y, antes de abrirla, el cobro del premio (js/raid/adaptadores/premio.js)
  const red = () => laRed || (laRed = creaRed());
  function creaRed() {
    if (!modoLocal()) return PP_RAID_RED.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => typeof CUENTA !== 'undefined' && !!CUENTA.usuario });
    const srv = srvLocal = PP_RAID_SERVIDOR_LOCAL_PESTANAS.crea({ reloj: Date.now, cfg: PP_CFG.raid, semilla: 448, almacen: localStorage });
    const yo = usuarioLocal();
    return PP_RAID_RED.crea({ rpc: (n, a) => srv.rpc(n, a, yo), hay: () => true });
  }

  /* ---------- la cámara ---------- */
  const pon = cam => { R.cam = CAM.limita(cam, vista(), R.zona, Z_MAX); };
  function arrastra(dx, dy) { if (activa()) { R.anim = null; R.vistazo = null; pon(CAM.mueve(R.cam, dx, dy)); } }
  // la cámara con el zoom `z` (ya dentro de sus topes: si no, el tablero se correría sin cambiar de tamaño) y el punto (px, py) quieto
  function conZoom(px, py, z) {
    const v = vista(), zBien = Math.min(Z_MAX, Math.max(CAM.zMin(v, R.zona), z));
    return CAM.limita(CAM.zoomEn(R.cam, v, px, py, zBien), v, R.zona, Z_MAX);
  }
  function pellizca(px, py, factor) { if (activa()) { R.anim = null; R.vistazo = null; R.cam = conZoom(px, py, R.cam.z * factor); } }
  // va hasta el zoom `z` con el punto (px, py) quieto, en un momento
  function animaA(px, py, z) { R.anim = { de: R.cam, a: conZoom(px, py, z), t: 0 }; }
  // el mapa pequeño (solo de cerca): dónde está en la ventana
  const cajaMini = v => ({ x: v.x + 12, y: v.y + 12, w: 104, h: 104 });
  // dónde va el letrero chico de la racha: bajo el mapa pequeño, en la columna de la izquierda, para no tapar las burbujas que se tocan
  const esquinaRacha = v => { const m = cajaMini(v); return { x: m.x + m.w / 2, y: m.y + m.h + 78, s: 0.42 }; };
  // un toque en el mapa pequeño lleva la cámara a ese sitio del tablero
  function saltaA(px, py) {
    const v = vista(), m = cajaMini(v), k = R.zona.lado / m.w;
    R.vistazo = null;
    play('select');
    R.anim = { de: R.cam, a: CAM.limita({ x: R.zona.x + (px - m.x) * k, y: R.zona.y + (py - m.y) * k, z: R.cam.z }, v, R.zona, Z_MAX), t: 0 };
  }
  // los botones + y −: de la imagen de puntos a las burbujas y vuelta, por el centro de la ventana
  function botonZoom(dir) {
    if (!activa()) return;
    const v = vista(), lejos = R.cam.z < PP_RAID_CERCA.Z_BURBUJAS;
    R.vistazo = null;
    play('select');
    animaA(v.x + v.w / 2, v.y + v.h / 2, dir > 0 ? (lejos ? Z_TOQUE : Z_MAX) : (R.cam.z > Z_TOQUE * 0.6 ? PP_RAID_CERCA.Z_BURBUJAS * 1.3 : 0));
  }
  // la SUPERBOMBA en la casilla (bx, by): la cámara se aleja lo justo para ver todo su círculo (sin pasar del zoom en el que aún se ven las
  // burbujas), se queda VISTAZO_S y vuelve sola a donde estabas. Si mueves la cámara mientras, se queda donde la dejes
  // Devuelve dónde quedará la casilla en pantalla cuando la cámara llegue (para que el «+N» salga junto a la fiesta)
  function vistazo(bx, by) {
    const v = vista(), z = Math.max(CAM.zMin(v, R.zona), Math.min(R.cam.z, PP_RAID_CERCA.Z_BURBUJAS));
    const a = CAM.limita({ x: bx + 0.5, y: by + 0.5, z }, v, R.zona, Z_MAX);
    R.vistazo = { vuelve: CAM.vuelveA(R.cam, R.anim, R.vistazo), queda: VISTAZO_S };
    R.anim = { de: R.cam, a, t: 0 };
    return CAM.aPantalla(a, v, bx + 0.5, by + 0.5);
  }
  function avanzaCamara(dt) {
    const paso = CAM.cuentaVistazo(R.vistazo, !R.anim, dt);
    R.vistazo = paso.vistazo;
    if (paso.vuelta) R.anim = { de: R.cam, a: paso.vuelta, t: 0 };
    if (!R.anim) return;
    R.anim.t = Math.min(1, R.anim.t + dt / ANIM_S);
    const k = 1 - Math.pow(1 - R.anim.t, 3);
    R.cam = CAM.mezcla(R.anim.de, R.anim.a, k);
    if (R.anim.t >= 1) R.anim = null;
  }
  // dice a la sincronía qué trozos se ven: de lejos, todos los de la zona; de cerca, solo los de la ventana
  function mira() {
    const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS;
    if (cerca) PP_RAID_CAMINO.consejo('raidCerca');   // la primera vez que te acercas, Lola (js/lola.js); luego no hace nada
    const ids = cerca ? CAM.trozos(CAM.visibles(R.cam, vista(), R.zona)) : R.trozosZona;
    const clave = ids.join();
    if (clave === R.mirando) return;
    R.mirando = clave;
    R.sinc.mirar(ids);
  }

  // la bandeja: el trozo de la ventana que ocupa el tablero (de lejos, un cuadrado en medio; de cerca, la ventana entera)
  function bandeja(v) {
    const [x0, y0] = CAM.aPantalla(R.cam, v, R.zona.x, R.zona.y), [x1, y1] = CAM.aPantalla(R.cam, v, R.zona.x + R.zona.lado, R.zona.y + R.zona.lado);
    const x = Math.max(v.x, x0), y = Math.max(v.y, y0);
    return { x, y, w: Math.min(v.x + v.w, x1) - x, h: Math.min(v.y + v.h, y1) - y };
  }

  /* ---------- el CEO ---------- */
  // asomado en la esquina toda la semana; cuando baja a pelear (o ya ha perdido), grande y en medio
  function sitioCeo() {
    const v = vista(), pelea = PP_RAID_PELEA_VISTA.sitio(R, v);   // con el flag 'raid-jefe', a pantalla completa (tarea 488)
    if (pelea) return pelea;
    const grande = R.humor === 'pelea' || R.humor === 'vencido';
    return grande ? { x: 270, y: v.y + 190, tam: 230 } : { x: 446, y: Math.max(v.y + 62, bandeja(v).y - 34), tam: 132 };   // de chico, sentado en el borde de la bandeja
  }
  const dentro = (c, px, py) => px >= c.x && py >= c.y && px < c.x + c.w && py < c.y + c.h;

  /* ---------- los toques ---------- */
  function toca(px, py) {
    if (!activa() || !R.resumen) return;
    if (dentro(PP_RAID_CEO_PINTA.caja(sitioCeo()), px, py)) { if (!PP_RAID_USA.enCeo(R, px, py)) PP_RAID_SUCESOS.tocaCeo(R, px, py); return; }
    if (PP_RAID_PELEA_VISTA.enPelea(R)) return;   // en la pelea a pantalla completa el tablero queda detrás, a oscuras
    if (R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS && dentro(cajaMini(vista()), px, py)) { saltaA(px, py); return; }
    const celda = CAM.celdaEn(R.cam, vista(), R.zona, px, py);
    if (!celda) return;
    if (R.cam.z < PP_RAID_CERCA.Z_BURBUJAS) { play('select'); animaA(px, py, Z_TOQUE); return; }   // de lejos, tocar acerca a ese sitio
    if (!PP_RAID_USA.enTablero(R, celda[0], celda[1], px, py)) PP_RAID_SUCESOS.toque(R, celda[0], celda[1], px, py);   // con un objeto elegido, lo usa él
  }
  const conDedo = f => e => { if (!activa() || !$pp('#pp-modal').hidden) return; const [x, y] = ppLogico(e); f(e, x, y); };
  function escucha(gestos) {
    PP_CV.addEventListener('pointerdown', conDedo((e, x, y) => gestos.abajo(e.pointerId, x, y, e.timeStamp)));
    PP_CV.addEventListener('pointermove', conDedo((e, x, y) => gestos.mueve(e.pointerId, x, y)));
    const fin = e => { if (R) gestos.arriba(e.pointerId, e.timeStamp); else gestos.suelta(); };
    window.addEventListener('pointerup', fin);   // en la ventana: el dedo puede soltarse encima de un rótulo
    window.addEventListener('pointercancel', () => gestos.suelta());
    PP_CV.addEventListener('wheel', conDedo((e, x, y) => { e.preventDefault(); pellizca(x, y, e.deltaY < 0 ? 1.18 : 1 / 1.18); }), { passive: false });
  }
  // tu cuenta en la raid abierta (burbujas + golpes al jefe): la de la ventana de premios (tarea 489); sin estado aún, 0
  const miCuenta = () => { const s = R && R.sinc.estado(); return s ? s.yo.burbujas + s.yo.golpes : 0; };
  function monta() {
    if (piezas) return piezas;
    const hud = PP_RAID_HUD.crea({ raiz: PP_UI, tr, icono: ppIcono, alCerrar: () => { play('select'); cierra(); }, alZoom: botonZoom, alPedir: b => { play('select'); PP_RAID_CAMINO.comparte(b); }, alOpciones: () => { play('select'); ppOpciones(); },
      alPremios: () => { play('select'); PP_RAID_VENTANA.abre({ cuenta: miCuenta(), raid: R ? R.id : null, red: red() }); },
      objetos: PP_RAID_USA.BOTONES, alObjeto: k => { if (activa()) PP_RAID_USA.pulsa(R, k); } });
    const gestos = PP_RAID_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca });
    escucha(gestos);
    piezas = { red: red(), hud, gestos };
    return piezas;
  }

  /* ---------- abrir y cerrar ---------- */
  function nueva(id, { red, hud }) {
    const zona = id === 'prueba' ? { ...PP_CFG.raid.prueba.cofres.zona } : { x: 0, y: 0, lado: CAM.LADO };
    const colores = PP_FILAS.map(([h, s, l]) => PP_RAID_LEJOS.hslARgb([h, s, Math.min(80, l + 6)]));   // un punto más pastel que la burbuja: de lejos se ve su brillo, no su borde
    const dibujo = PP_RAID_DIBUJO.crea(zona, creaLienzo, imagen);
    cargaFx();   // los dibujitos del estallido de la superbomba y las estrellitas del CEO
    const programa = (fn, ms) => { const h = setTimeout(fn, ms); return () => clearTimeout(h); };
    const r = {
      id, zona, hud, dibujo, trozosZona: CAM.trozosDeZona(zona), antes: PP_PANT.actual,
      sinc: PP_RAID_SINCRONIA.crea({ red, raid: id, cfg: PP_CFG.raid, reloj: Date.now, programa, pelea: PP_RAID_PELEA_VISTA.activa, visible: () => R === r && PP_PANT.actual === 'raid' && !document.hidden }),
      lejos: PP_RAID_LEJOS.crea({ lienzo: creaLienzo(CAM.LADO, CAM.LADO), dibujo: dibujo.pixeles, colores, zona }),
      // los botones del primer mundo de Pop (bm-boton; si no están, la burbuja de siempre), cada uno con una de sus caritas variadas
      cerca: PP_RAID_CERCA.crea({
        creaLienzo, colores, caras: PP_CARAS.despierta.length,
        imagen: k => imagen('bm-boton-' + PP_COLORES[k] + '-arriba') || imagen('b-' + PP_COLORES[k] + '-arriba'),
        doble: k => imagen('b-' + PP_COLORES[k] + '-doble'),   // la burbuja doble de Pop (la de la nata): necesita dos pops
        cara: (c, cx, cy, r, v) => ppPintaCaraVariada(c, cx, cy, r, PP_CARAS.despierta[v], 1, 0, v),
      }),
      fx: PP_RAID_FX.crea({ azar: Math.random, chispas: (x, y) => PP_CHISPAS.chispas(x, y, Math.random), imagen, combo: ppComboJunto, comboChico: ppComboEn, colorDe: (x, y) => rgb(colores[PP_RAID_LEJOS.indiceColor(x, y, colores.length)]) }),
      voces: PP_RAID_VOCES.crea({ azar: Math.random, tr, di: f => hud.di(f), escribe: m => hud.chat(m) }),
      cam: CAM.entera(vista(), zona), anim: null, vistazo: null, verAlcance: vistazo, mirando: null, pintadas: new Array(256).fill(-1),
      racha: PP_RAID_ZUMO.nueva(), elegido: null, cofres: null, firma: null, nivel: null, humor: null, golpe: 0, resumen: null, avisoRed: false, hudT: 0,
      vista, abierta: () => R === r,
    };
    return r;
  }
  // por qué no se puede abrir ahora (texto), o '' si se puede
  function pega() {
    if (R || abriendo || cerrando) return 'La raid ya está abierta';
    if (!PP_RAID_CAMINO.activa() && !ppEsPruebas()) return 'La raid aún no está abierta';   // el flag 'raid' (camino.js) o, para el panel DEV, alfa y localhost
    if (PP_PANT.actual !== 'titulo' && PP_PANT.actual !== 'mapa') return 'Abre la raid desde la portada o desde el camino';
    return '';
  }
  // abre la raid; devuelve un aviso (texto) si no se puede
  function abre(id = null) {
    const pero = pega();
    if (pero) return pero;
    const p = monta();
    const r = nueva(id, p);
    R = r;
    r.lejos.todo(r.sinc.tablero());
    r.quita = r.sinc.escucha((nombre, datos) => { PP_RAID_SUCESOS.recibe(r, nombre, datos); PP_RAID_USA.recibe(r, nombre, datos); });
    ppIrA('raid');
    p.hud.muestra(true);
    PP_RAID_CAMINO.consejo('raid');   // la primera vez, el primero de los 4 globos de Lola (los demás, al acercarte, sin toques y con el jefe: js/lola.js)
    mira();
    r.sinc.arranca();
    return '';
  }
  // cierra la raid; `vuelve` = volver a la pantalla de antes (falso cuando ya se ha ido a otra: fuera())
  async function cierra(vuelve = true) {
    const r = R;
    if (!r) return;
    R = null;
    piezas.hud.muestra(false);
    piezas.gestos.suelta();
    if (vuelve) ppIrA(r.antes);
    PP_RAID_PREMIO.repasa();   // el camino vuelve a mirar si hay premio por cobrar (js/raid/adaptadores/premio.js)
    cerrando = true;
    try { await r.sinc.cierra(); } finally { cerrando = false; }   // manda la tanda de toques que quedara (los cofres y objetos confirmados aún se cuentan)
    r.quita();
  }
  // el juego cambia de pantalla por su cuenta con la raid abierta (lo avisa ppIrA): se cierra sin volver a ningún sitio
  function fuera() { if (R) cierra(false); }
  // rehace la raid de prueba (solo rol alfa) y la abre; devuelve un aviso si falla. Primero mira si se puede abrir: rehacerla borra la anterior
  async function prueba() {
    const pero = pega();
    if (pero) return pero;
    abriendo = true;
    const res = await monta().red.prueba();
    abriendo = false;
    if (!res.ok) return 'No se pudo: ' + res.error;
    return abre('prueba');
  }
  // solo para probar (panel DEV, rol alfa; tarea 460): pone a cero mis objetos usados en la raid de la semana (servidor/212) y la abre. Lo
  // descontado del inventario en esa raid (la libreta de PP_RAID_SUCESOS) vuelve también a cero: si no, el siguiente estado descontaría mal
  async function reinicia() {
    if (R) await cierra();   // primero se cierra la que esté abierta (si no, pega() diría «La raid ya está abierta»)
    const pero = pega();
    if (pero) return pero;
    const res = await monta().red.reinicia(null);
    if (!res.ok) return 'No se pudo: ' + res.error;
    const cuenta = PP_RAID_SUCESOS.cuentaDe(res.datos.id + ':' + res.datos.inicio);
    cuenta.gastados = PP_RAID_OBJETOS.cero();
    ppGuarda();
    return abre(null);
  }

  // solo para probar (panel DEV, tarea 487) y solo con ?raid=local: la raid de prueba DE ESTE NAVEGADOR casi vacía y con el jefe CEO ya fuera
  // (pop_raid_dev_jefe, que solo tiene el servidor de mentira). La raid de verdad y la de prueba del servidor no se tocan
  async function jefe() {
    if (!modoLocal()) return 'Solo con ?raid=local en la dirección';
    if (R) await cierra();
    const pero = pega();
    if (pero) return pero;
    red();
    try {
      srvLocal.llama('pop_raid_dev_jefe', {}, usuarioLocal());
    } catch (e) { return 'No se pudo: ' + e.message; }
    return abre('prueba');
  }

  /* ---------- cada fotograma ---------- */
  // el mapa pequeño de cuando se está cerca: la zona entera y un marco blanco con lo que se ve
  function minimapa(c, v) {
    const { x, y, w: lado } = cajaMini(v), k = lado / R.zona.lado, vis = CAM.visibles(R.cam, v, R.zona);
    c.fillStyle = '#ff9ccf'; c.beginPath(); c.roundRect(x - 7, y - 7, lado + 14, lado + 14, 16); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 3, y - 3, lado + 6, lado + 6, 12); c.fill();
    c.fillStyle = '#fff3d6'; c.fillRect(x, y, lado, lado);
    c.imageSmoothingEnabled = R.zona.lado > lado;
    c.drawImage(R.lejos.lienzo, R.zona.x, R.zona.y, R.zona.lado, R.zona.lado, x, y, lado, lado);
    c.lineWidth = 4; c.strokeStyle = '#ff4f9a';
    c.strokeRect(x + (vis.x0 - R.zona.x) * k, y + (vis.y0 - R.zona.y) * k, Math.max(6, (vis.x1 - vis.x0) * k), Math.max(6, (vis.y1 - vis.y0) * k));
  }
  function rotulos(dt) {
    R.hudT -= dt;
    if (R.hudT > 0) return;
    R.hudT = HUD_CADA;
    const s = R.sinc.estado(), v = vista();
    if (!s) return;
    const cuenta = s.yo.burbujas + s.yo.golpes;
    R.hud.estado(s, { cuenta, partes: PP_RAID_SEMANA.partes(PP_RAID_SEMANA.queda(s.fin, s.ahora)), paradas: PP_RAID_PREMIOS.paradas(cuenta, PP_CFG.raid) });
    R.hud.objetos(PP_RAID_USA.lista(R));
    R.hud.zoom(R.cam.z >= Z_MAX - 0.01, R.cam.z <= CAM.zMin(v, R.zona) + 0.001);
  }
  // el color del marco: el de la bandeja que tengas puesta (Tienda → bandejas, js/bandeja.js); con la arcoíris, el rosa de las ventanas de Pop
  function colorMarco() {
    const B = ppBandejaActual();
    if (!B.filas) return '#ff9ccf';
    const [h, s, l] = B.filas[0];
    return `hsl(${h} ${s}% ${Math.min(84, l)}%)`;
  }
  // el marco de la bandeja, como el de las ventanas de Pop: sombra rosa, borde del color de tu bandeja, filo blanco
  function marco(c, b) {
    const caja = (col, m, dy, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(b.x - m, b.y - m + dy, b.w + m * 2, b.h + m * 2, r); c.fill(); };
    caja('rgba(196, 58, 132, 0.3)', 12, 9, 30);
    caja(colorMarco(), 12, 0, 30);
    caja('#fff', 6, 0, 24);
  }
  function tablero(c, v, dt) {
    const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS, b = bandeja(v);
    marco(c, b);
    c.save();
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 18); c.clip();
    R.cerca.pinta(c, { cam: R.cam, vista: v, zona: R.zona, tablero: R.sinc.tablero(), lejos: R.lejos.lienzo, dibujo: R.dibujo, escala: PP_V.sc * PP_V.dpr, entera: (x, y) => R.sinc.aguante(x, y) === 2 });
    R.fx.pintaPops(c, R.cam, v);
    R.fx.pintaCofres(c, R.cam, v);
    R.fx.pintaFiestas(c, R.cam, v, PP_CFG.raid.objetos.superbomba);   // la fiesta de la superbomba, del tamaño de su alcance, dentro del marco
    c.restore();
    if (cerca) minimapa(c, v);
    if (PP_RAID_PELEA_VISTA.enPelea(R)) PP_RAID_PELEA_VISTA.pinta(c, R, v, dt, imagen);
    else PP_RAID_CEO_PINTA.pinta(c, { ...sitioCeo(), humor: R.humor || 'chulo', t: performance.now() / 1000, golpe: R.golpe, imagen });
  }
  function pinta(c, t, dt) {
    ppPintaFondo(c, 'fondo-jefe', t);   // el salón de los jefes, como en los duelos
    if (!R) return;
    const v = vista();
    avanzaCamara(dt);
    pon(R.cam);   // por si la ventana ha cambiado de tamaño
    R.fx.avanza(dt);
    R.voces.avanza(dt, R.humor || 'chulo');
    R.golpe = Math.max(0, R.golpe - dt * 3);
    mira();
    R.lejos.vuelca();
    const [sx, sy] = R.fx.sacudida();
    c.save(); c.translate(sx, sy);
    tablero(c, v, dt);
    R.fx.pintaParts(c, PP_AHORRO.pasoParticulas());   // con «Ahorro de batería», la mitad (js/ahorro-juego.js)
    R.fx.pintaTextos(c, texto);
    R.fx.pintaRacha(c, { arriba: v.y + 10, abajo: v.y + v.h - 90 }, esquinaRacha(v));   // el letrero de combos de los niveles: chico en la esquina; en los hitos, grande junto al toque
    c.restore();
    rotulos(dt);
  }

  return Object.freeze({ abre, cierra, fuera, prueba, reinicia, jefe, pinta, red, local: modoLocal, abierta: () => !!R, estado: () => (R ? { cam: R.cam, resumen: R.sinc.estado(), fx: R.fx.cuenta(), humor: R.humor } : null) });
})();
