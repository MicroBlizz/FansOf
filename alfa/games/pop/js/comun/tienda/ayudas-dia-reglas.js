// Fans of Pop · AYUDAS DEL DÍA SIN PERLAS (dominio puro; tarea 648, Pepins 06-12-2026): en la ventanita de comprar una ayuda
// (js/comun/tienda/ayuda-compra.js), además de las perlas, VER ANUNCIO: +1 (PP_CFG.ayudasDia.anuncios al día entre todas las ayudas) y
// 1 con monedas (PP_CFG.ayudasDia.monedas al día por ayuda, a perlas × monedasPorPerla). Solo las ayudas de siempre: ni las de la raid
// (superbomba) ni las de una ventana concreta (la red). Sin DOM, SAVE ni reloj: el día llega como texto (AAAA-MM-DD) y el estado se devuelve nuevo.
'use strict';
const PP_AYUDAS_DIA = Object.freeze((() => {
  const vacio = hoy => ({ dia: hoy, anuncios: 0, monedas: {} });
  // lo guardado, si es de hoy; si es de otro día (o no hay nada), el día empieza de cero
  const de = (guardado, hoy) => (guardado && guardado.dia === hoy
    ? { dia: hoy, anuncios: Math.max(0, guardado.anuncios | 0), monedas: { ...(guardado.monedas || {}) } }
    : vacio(hoy));
  // precio en monedas de la ayuda `A`, o null si no se vende con monedas
  const precio = (A, cfg) => (A && A.perlas > 0 && !A.raid && !A.esc ? A.perlas * cfg.monedasPorPerla : null);
  const quedanAnuncios = (e, cfg) => Math.max(0, cfg.anuncios - e.anuncios);
  const quedanMonedas = (e, k, cfg) => Math.max(0, cfg.monedas - (e.monedas[k] || 0));
  const conAnuncio = e => ({ dia: e.dia, anuncios: e.anuncios + 1, monedas: { ...e.monedas } });
  const conMonedas = (e, k) => ({ dia: e.dia, anuncios: e.anuncios, monedas: { ...e.monedas, [k]: (e.monedas[k] || 0) + 1 } });
  return { de, precio, quedanAnuncios, quedanMonedas, conAnuncio, conMonedas };
})());
