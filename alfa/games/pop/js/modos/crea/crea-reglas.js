// Fans of Pop · CREA TU NIVEL, las reglas (tarea 958): qué se puede pintar en el tablero de 7x7, cuándo se puede retar y cómo va un nivel
// dentro de un enlace (sin servidor): ?nivel=<casillas en base 36>-<toques a igualar>&de=<nombre>. Dominio puro; lo conecta js/modos/crea/crea.js.
'use strict';
const PP_CREA_R = (() => {
  const LADO = 7, MINIMO = 6, TOPE_TOQUES = 999, NOMBRE_MAX = 20;
  // lo que se puede poner en una casilla; la posición en la lista es el número que viaja en el enlace y `esp` el de PP_ESP
  const PIEZAS = Object.freeze([
    Object.freeze({ id: 'vacia', esp: 0 }),
    Object.freeze({ id: 'normal', esp: 0 }),
    Object.freeze({ id: 'hielo', esp: 1 }),
    Object.freeze({ id: 'concha', esp: 2 }),
    Object.freeze({ id: 'cohete', esp: 3 }),
  ]);
  const HERRAMIENTAS = Object.freeze(['normal', 'hielo', 'concha', 'cohete', 'vacia']);
  const vacio = () => Array(LADO * LADO).fill(0);
  const numero = id => PIEZAS.findIndex(p => p.id === id);
  // el dibujo con esa casilla cambiada (el mismo dibujo si no cambia nada o la casilla o la herramienta no existen)
  function pinta(dibujo, i, herramienta) {
    const n = numero(herramienta);
    if (n < 0 || !Number.isInteger(i) || i < 0 || i >= LADO * LADO || dibujo[i] === n) return dibujo;
    const d = dibujo.slice(); d[i] = n; return d;
  }
  const cuantas = dibujo => dibujo.filter(v => v > 0).length;
  const vale = dibujo => cuantas(dibujo) >= MINIMO;
  // lo que necesita ppNuevoTablero: la forma, los golpes de cada burbuja y las especiales
  const tablero = dibujo => ({ lado: LADO, mask: dibujo.map(v => (v ? 1 : 0)), need: dibujo.map(v => (v ? 1 : 0)), esp: dibujo.map(v => PIEZAS[v].esp) });
  const toquesValen = t => Number.isInteger(t) && t >= 1 && t <= TOPE_TOQUES;
  const nombreLimpio = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, NOMBRE_MAX);
  function codifica(dibujo) {
    let n = 0n;
    for (const v of dibujo) n = n * 5n + BigInt(v);
    return n.toString(36);
  }
  // el dibujo de un código, o null si no es de un tablero que valga
  function descodifica(codigo) {
    if (!/^[0-9a-z]{1,30}$/.test(codigo)) return null;
    let n = [...codigo].reduce((a, c) => a * 36n + BigInt(parseInt(c, 36)), 0n);
    const d = vacio();
    for (let i = d.length - 1; i >= 0; i--) { d[i] = Number(n % 5n); n /= 5n; }
    return n === 0n && vale(d) ? d : null;
  }
  // el enlace de un reto: `base` sin query ni ancla
  function enlace(base, dibujo, toques, de) {
    const limpia = String(base).split('#')[0].split('?')[0];
    const nombre = nombreLimpio(de);
    return `${limpia}?nivel=${codifica(dibujo)}-${toques}${nombre ? '&de=' + encodeURIComponent(nombre) : ''}`;
  }
  // el reto que trae una cadena de búsqueda (location.search): { dibujo, toques, de }, null si no trae ninguno
  // y { roto: true } si lo trae mal (se dice, no se calla)
  function deUrl(search) {
    const q = new URLSearchParams(search || ''), v = q.get('nivel');
    if (v === null) return null;
    const [codigo, t, ...resto] = v.split('-'), dibujo = descodifica(codigo), toques = Number(t);
    if (!dibujo || !toquesValen(toques) || resto.length) return { roto: true };
    return { dibujo, toques, de: nombreLimpio(q.get('de')) };
  }
  // cómo queda quien juega un reto frente a la marca
  const resultado = (mios, marca) => (mios < marca ? 'mejor' : mios === marca ? 'igual' : 'peor');
  return Object.freeze({ LADO, MINIMO, PIEZAS, HERRAMIENTAS, vacio, pinta, cuantas, vale, tablero, codifica, descodifica, enlace, deUrl, resultado, nombreLimpio });
})();
if (typeof module !== 'undefined') module.exports = PP_CREA_R;
