// Fans Of · /gestion, pestaña CÓDIGOS de los juegos del sistema común (tarea 118 del tablero, ADR 380): la lógica pura, sin DOM ni red.
// Armar el premio desde el formulario, el estado de un código, el texto de cada error del servidor y limpiar el código.
// Lo usa codigos-comunes.js; servidor/291-codigos-regalo.sql. La configuración de cada juego (moneda y premios propios) llega como `cfg`:
// { moneda: { oro?: 'Nombre', gemas?: 'Nombre' }, propios: [{ clave, etiqueta, aviso? }] }.
'use strict';
const CODIGOS_COMUNES_DATOS = (() => {
  const MAX_ARTICULOS = 10;
  const TOPE = { oro: 1000000, gemas: 100000 };
  const ERRORES = {
    codigo_no_valido: 'El código solo puede llevar letras, números y guiones (de 3 a 24).',
    juego_no_valido: 'El juego no es válido para códigos.',
    premio_vacio: 'El premio está vacío: pon alguna moneda, artículo o premio propio.',
    premio_no_valido: 'El premio no tiene un formato válido.',
    premio_cifra_no_valida: 'Cifra fuera de lo normal (hasta 1 000 000 de oro y 100 000 de gemas).',
    premio_articulos_no_validos: 'Como mucho 10 artículos por código.',
    articulo_no_existe: 'Algún artículo no existe en la tienda del juego.',
    premio_clave_desconocida: 'El premio lleva algo que el juego no conoce.',
    codigo_no_existe: 'Ese código ya no existe.',
  };
  const limpiar = t => String(t || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
  const entero = (v, tope) => Math.min(tope, Math.max(0, parseInt(v, 10) || 0));
  // El premio del formulario f = { oro, gemas, articulos, propios: { clave: bool } }; solo entra lo que el juego declara
  function armarPremio(f, cfg) {
    const premio = {};
    for (const m of ['oro', 'gemas']) {
      const n = cfg.moneda && cfg.moneda[m] ? entero((f || {})[m], TOPE[m]) : 0;
      if (n) premio[m] = n;
    }
    const art = [...new Set(((f || {}).articulos || []).filter(Boolean))].slice(0, MAX_ARTICULOS);
    if (art.length) premio.articulos = art;
    for (const p of cfg.propios || []) if (((f || {}).propios || {})[p.clave]) premio[p.clave] = true;
    return premio;
  }
  // activo, apagado, caducado o agotado (en ese orden de importancia)
  function estado(c, ahora) {
    if (!c.activo) return 'apagado';
    if (c.caduca && new Date(c.caduca).getTime() < ahora) return 'caducado';
    if (c.max_usos && c.usos >= c.max_usos) return 'agotado';
    return 'activo';
  }
  // El premio a trozos para pintarlo: { tipo: 'moneda' | 'articulo' | 'propio', texto }
  function partesPremio(p, cfg) {
    const t = [];
    for (const m of ['oro', 'gemas']) if (p && p[m] && cfg.moneda && cfg.moneda[m]) t.push({ tipo: 'moneda', texto: `${p[m]} ${cfg.moneda[m]}` });
    for (const k of (p && p.articulos) || []) t.push({ tipo: 'articulo', texto: k });
    for (const x of cfg.propios || []) if (p && p[x.clave]) t.push({ tipo: 'propio', texto: x.etiqueta });
    return t;
  }
  // Los avisos de los premios propios que lleva el código (lo que pasa al apagarlo)
  const avisosDe = (p, cfg) => (cfg.propios || []).filter(x => x.aviso && p && p[x.clave]).map(x => x.aviso);
  // El texto de un error del servidor; sinFuncion = el servidor aún no tiene las funciones
  function textoError(e, otro) {
    const m = String((e && e.message) || e);
    const k = Object.keys(ERRORES).find(x => m.includes(x));
    if (k) return ERRORES[k] + (k === 'articulo_no_existe' && /articulo_no_existe:\s*(\S+)/.test(m) ? ' (' + m.match(/articulo_no_existe:\s*(\S+)/)[1] + ')' : '');
    if (/does not exist|PGRST202|404/.test(m)) return 'Los códigos comunes aún no están en el servidor (servidor/291-codigos-regalo.sql).';
    return otro ? otro(e) : m;
  }
  // La fecha del formulario es el último día en que vale: caduca al acabar ese día en Madrid
  function caducaDe(v) {
    if (!v) return null;
    const [a, m, d] = v.split('-').map(Number), fin = new Date(Date.UTC(a, m - 1, d + 1, 0, 0, 0));
    const madrid = new Date(fin.toLocaleString('en-US', { timeZone: 'Europe/Madrid' })), utc = new Date(fin.toLocaleString('en-US', { timeZone: 'UTC' }));
    return new Date(fin.getTime() - (madrid - utc)).toISOString();
  }
  // Al revés: el día (aaaa-mm-dd) en que acaba de valer un código que caduca en `caduca`
  const diaDe = caduca => (caduca ? new Date(new Date(caduca).getTime() - 1000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }) : '');
  return { limpiar, armarPremio, estado, partesPremio, avisosDe, textoError, caducaDe, diaDe, ERRORES };
})();
