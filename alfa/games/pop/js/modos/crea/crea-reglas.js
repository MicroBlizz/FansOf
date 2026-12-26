// Fans of Pop · CREA TU NIVEL, las reglas (tarea 958): qué se puede pintar en el tablero de 7x7, cuándo se puede retar y cómo va un nivel
// dentro de un enlace (sin servidor): ?nivel=<casillas en base 36>-<toques a igualar>&de=<nombre>. Dominio puro; lo conecta js/modos/crea/crea.js.
'use strict';
const PP_CREA_R = (() => {
  const LADO = 7, LADO_XL = 10, LADO_XXL = 12, LADO_XXXL = 14, LADO_JUMBO = 16, MINIMO = 6, TOPE_TOQUES = 999, NOMBRE_MAX = 20;
  // huecos para guardar niveles (tarea 988; sin tope para quien juega: el 999 solo protege de un guardado roto) y tableros grandes, en perlas
  const HUECOS_GRATIS = 1, HUECOS_TOPE = 999, PRECIO_HUECO = 10, PRECIO_XL = 30;
  // los tamaños: `clave` es dónde se guarda el dibujo en el hueco y `marca` la letra que va delante en el enlace.
  // Los precios de XXL, XXXL y Jumbo son una propuesta, a falta del sí de Daniel (tarea 996)
  const TAMANOS = Object.freeze([
    Object.freeze({ lado: LADO, clave: 'n', marca: '', nombre: '', precio: 0 }),
    Object.freeze({ lado: LADO_XL, clave: 'x', marca: 'X', nombre: 'XL', precio: PRECIO_XL }),
    Object.freeze({ lado: LADO_XXL, clave: 'y', marca: 'Y', nombre: 'XXL', precio: 50 }),
    Object.freeze({ lado: LADO_XXXL, clave: 'z', marca: 'Z', nombre: 'XXXL', precio: 70 }),
    Object.freeze({ lado: LADO_JUMBO, clave: 'j', marca: 'J', nombre: 'JUMBO', precio: 100 }),
  ]);
  const tamano = lado => TAMANOS.find(t => t.lado === lado) || TAMANOS[0];
  // lo que se puede poner en una casilla; la posición en la lista es el número que viaja en el enlace y `esp` el de PP_ESP
  const PIEZAS = Object.freeze([
    Object.freeze({ id: 'vacia', esp: 0 }),
    Object.freeze({ id: 'normal', esp: 0 }),
    Object.freeze({ id: 'hielo', esp: 1 }),
    Object.freeze({ id: 'concha', esp: 2 }),
    Object.freeze({ id: 'cohete', esp: 3 }),
  ]);
  const HERRAMIENTAS = Object.freeze(['normal', 'hielo', 'concha', 'cohete', 'vacia']);
  const vacio = (lado = LADO) => Array(lado * lado).fill(0);
  const ladoDe = dibujo => (TAMANOS.find(t => t.lado * t.lado === dibujo.length) || TAMANOS[0]).lado;
  const numero = id => PIEZAS.findIndex(p => p.id === id);
  // el dibujo con esa casilla cambiada (el mismo dibujo si no cambia nada o la casilla o la herramienta no existen)
  function pinta(dibujo, i, herramienta) {
    const n = numero(herramienta);
    if (n < 0 || !Number.isInteger(i) || i < 0 || i >= dibujo.length || dibujo[i] === n) return dibujo;
    const d = dibujo.slice(); d[i] = n; return d;
  }
  const cuantas = dibujo => dibujo.filter(v => v > 0).length;
  const vale = dibujo => cuantas(dibujo) >= MINIMO;
  // lo que necesita ppNuevoTablero: la forma, los golpes de cada burbuja y las especiales
  const tablero = dibujo => ({ lado: ladoDe(dibujo), mask: dibujo.map(v => (v ? 1 : 0)), need: dibujo.map(v => (v ? 1 : 0)), esp: dibujo.map(v => PIEZAS[v].esp) });
  const toquesValen = t => Number.isInteger(t) && t >= 1 && t <= TOPE_TOQUES;
  const nombreLimpio = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, NOMBRE_MAX);
  // un tablero grande lleva delante su letra (el base 36 va en minúsculas)
  function codifica(dibujo) {
    let n = 0n;
    for (const v of dibujo) n = n * 5n + BigInt(v);
    return tamano(ladoDe(dibujo)).marca + n.toString(36);
  }
  // el dibujo de un código, o null si no es de un tablero que valga
  function descodifica(codigo) {
    const d = lee(codigo, (TAMANOS.find(t => t.marca && codigo[0] === t.marca) || TAMANOS[0]).lado);
    return d && vale(d) ? d : null;
  }
  /* ---------- lo guardado: huecos, tamaños comprados y el pase de un anuncio ---------- */
  const hueco = h => {
    const g = h || {}, t = TAMANOS.some(x => x.clave === g.t) ? g.t : 'n';
    const dibujos = Object.fromEntries(TAMANOS.map(x => [x.clave, g[x.clave] || null]));
    return { ...dibujos, t, ...(g.a ? { a: g.a } : {}) };
  };
  // lo guardado puesto en forma: { huecos, extra, act, xl, grandes, pase }; el dibujo único de antes pasa al primer hueco.
  // El XL sigue en `xl`; XXL, XXXL y Jumbo comprados, en `grandes` por su clave
  function estado(guardado) {
    const g = guardado || {}, extra = Math.min(HUECOS_TOPE - HUECOS_GRATIS, Math.max(0, Math.floor(g.extra) || 0));
    const lista = Array.isArray(g.huecos) ? g.huecos : [{ n: g.dibujo }];
    const huecos = Array.from({ length: HUECOS_GRATIS + extra }, (_, i) => hueco(lista[i]));
    const grandes = TAMANOS.slice(2).map(t => t.clave).filter(k => Array.isArray(g.grandes) && g.grandes.includes(k));
    return { huecos, extra, act: Number.isInteger(g.act) && g.act >= 0 && g.act < huecos.length ? g.act : 0, xl: g.xl === true, grandes, pase: g.pase === true };
  }
  const puedeXL = e => e.xl || e.pase;
  const puede = (e, lado) => (lado === LADO ? true : lado === LADO_XL ? puedeXL(e) : (e.grandes || []).includes(tamano(lado).clave));
  const compraTamano = (e, lado) => {
    if (lado === LADO_XL) return { ...e, xl: true };
    const { clave } = tamano(lado);
    return lado === LADO || puede(e, lado) ? e : { ...e, grandes: [...(e.grandes || []), clave] };
  };
  const quedanHuecos = e => e.huecos.length < HUECOS_TOPE;
  const compraHueco = e => (quedanHuecos(e) ? { ...e, extra: e.extra + 1, huecos: [...e.huecos, hueco()], act: e.huecos.length } : e);
  const elige = (e, i) => (i >= 0 && i < e.huecos.length ? { ...e, act: i } : e);
  const conHueco = (e, cambio) => ({ ...e, huecos: e.huecos.map((h, i) => (i === e.act ? { ...h, ...cambio } : h)) });
  // cada hueco guarda un dibujo por tamaño: cambiar de tamaño no borra ninguno
  const guarda = (e, dibujo) => { const { clave } = tamano(ladoDe(dibujo)); return conHueco(e, { [clave]: codifica(dibujo), t: clave }); };
  const cambiaLado = (e, lado) => conHueco(e, { t: tamano(lado).clave });
  // el dibujo del hueco puesto; sin permiso para su tamaño, el normal. Un código que no valga (a medio pintar) se lee igual
  function dibujoDe(e) {
    const h = e.huecos[e.act], puesto = TAMANOS.find(t => t.clave === h.t) || TAMANOS[0];
    const t = puede(e, puesto.lado) ? puesto : TAMANOS[0];
    return lee(h[t.clave] || '', t.lado) || vacio(t.lado);
  }
  function lee(codigo, lado) {
    const m = /^([XYZJ]?)([0-9a-z]{1,120})$/.exec(codigo);
    if (!m) return null;
    let n = [...m[2]].reduce((a, c) => a * 36n + BigInt(parseInt(c, 36)), 0n);
    const d = vacio(lado);
    for (let i = d.length - 1; i >= 0; i--) { d[i] = Number(n % 5n); n /= 5n; }
    return n === 0n ? d : null;
  }
  /* ---------- la decoración (tarea 993): fondo, pop, figuras que flotan y música ---------- */
  // viaja y se guarda como «fondo.pop.flota.musica»; vacío es «lo de siempre». Los nombres que no existan los descarta la pantalla
  const DECO = Object.freeze(['f', 'p', 'l', 'm']);
  const decoLee = codigo => {
    const partes = String(codigo || '').split('.');
    return Object.fromEntries(DECO.map((k, i) => [k, /^[a-z0-9-]{1,30}$/.test(partes[i] || '') ? partes[i] : '']));
  };
  const decoCodifica = deco => (DECO.some(k => deco && deco[k]) ? DECO.map(k => deco[k] || '').join('.') : '');
  const decoDe = e => decoLee(e.huecos[e.act].a);
  const guardaDeco = (e, deco) => conHueco(e, { a: decoCodifica(deco) });
  // el enlace de un reto: `base` sin query ni ancla
  function enlace(base, dibujo, toques, de, deco) {
    const adorno = decoCodifica(deco);
    const limpia = String(base).split('#')[0].split('?')[0];
    const nombre = nombreLimpio(de);
    return `${limpia}?nivel=${codifica(dibujo)}-${toques}${nombre ? '&de=' + encodeURIComponent(nombre) : ''}${adorno ? '&deco=' + adorno : ''}`;
  }
  // el reto que trae una cadena de búsqueda (location.search): { dibujo, toques, de }, null si no trae ninguno
  // y { roto: true } si lo trae mal (se dice, no se calla)
  function deUrl(search) {
    const q = new URLSearchParams(search || ''), v = q.get('nivel');
    if (v === null) return null;
    const [codigo, t, ...resto] = v.split('-'), dibujo = descodifica(codigo), toques = Number(t);
    if (!dibujo || !toquesValen(toques) || resto.length) return { roto: true };
    const adorno = decoCodifica(decoLee(q.get('deco')));
    return { dibujo, toques, de: nombreLimpio(q.get('de')), ...(adorno ? { deco: adorno } : {}) };
  }
  // cómo queda quien juega un reto frente a la marca
  const resultado = (mios, marca) => (mios < marca ? 'mejor' : mios === marca ? 'igual' : 'peor');
  return Object.freeze({ LADO, LADO_XL, LADO_XXL, LADO_XXXL, LADO_JUMBO, TAMANOS, tamano, puede, compraTamano, MINIMO, HUECOS_TOPE, PRECIO_HUECO, PRECIO_XL, estado, puedeXL, quedanHuecos, compraHueco, elige, guarda, cambiaLado, dibujoDe, ladoDe, PIEZAS, HERRAMIENTAS, vacio, pinta, cuantas, vale, tablero, codifica, descodifica, enlace, deUrl, resultado, nombreLimpio, decoLee, decoCodifica, decoDe, guardaDeco });
})();
if (typeof module !== 'undefined') module.exports = PP_CREA_R;
