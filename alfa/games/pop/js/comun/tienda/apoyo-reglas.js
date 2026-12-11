// Fans of Pop · REGLAS DE LAS OFERTAS DE APOYO (dominio puro; tarea 415, ADR 401). Sin SAVE, reloj, azar, DOM ni textos: entran datos simples
// (la fecha de hoy como texto AAAA-MM-DD, lo que tiene el jugador, el flag…) y salen sí o no y cifras. Reglas:
// · Solo adultos y solo con el flag abierto: un menor (ppVentaCerrada) o el flag cerrado no ven ninguna de las cuatro.
// · Pack Fundador: una vez; no sale si ya se tiene (su bandeja) ni pasada la fecha de fin (`hasta`, ISO; null = sin fecha: «mientras dure el lanzamiento»).
// · Sin anuncios: no sale si ya se tiene el derecho ni donde Pop no enseña anuncios.
// · Invita a un café: siempre (se repite cuantas veces se quiera).
// · Con el derecho `sin-anuncios`, el botón de un anuncio da su premio al momento (`directo`); los topes del día los lleva quien llama.
// Las pantallas y la compra están en js/comun/tienda/apoyo-juego.js.
'use strict';
const PP_APOYO_R = Object.freeze((() => {
  const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
  // una fecha ISO válida como { dia, mes (0 a 11) }; null si no lo es
  function fecha(iso) {
    const m = ISO.exec(String(iso));
    if (!m) return null;
    const mes = Number(m[2]) - 1, dia = Number(m[3]);
    return mes >= 0 && mes < 12 && dia >= 1 && dia <= 31 ? { dia, mes } : null;
  }
  // ¿aún se vende? Sin fecha (o una que no se entiende) no caduca; con ella se vende hasta ese día incluido
  const vigente = (hasta, hoy) => !fecha(hasta) || String(hoy) <= String(hasta);
  // lo que dice la ventana del Fundador: { tipo: 'lanzamiento' } o { tipo: 'hasta', dia, mes }
  function aviso(hasta) {
    const f = fecha(hasta);
    return f ? { tipo: 'hasta', dia: f.dia, mes: f.mes } : { tipo: 'lanzamiento' };
  }
  const abierto = e => !!(e && e.abierto && !e.menor);
  const fundadorVisible = e => abierto(e) && !e.tiene && vigente(e.hasta, e.hoy);
  const sinAnunciosVisible = e => abierto(e) && !e.tiene && !!e.hayAnuncios;
  const cafeVisible = e => abierto(e);
  // con el derecho el anuncio no se ve: el premio llega al momento
  const directo = tiene => !!tiene;
  // el texto de un botón de anuncio: el de siempre o, con el derecho, el de «GRATIS»
  const texto = (tiene, conAnuncio, gratis) => (directo(tiene) ? gratis : conAnuncio);
  // la insignia «Fundador» es de quien tiene la bandeja Fundador
  const insignia = (bandejaFundador, bandejas) => !!bandejaFundador && !!bandejas && bandejas[bandejaFundador] === true;
  return { fecha, vigente, aviso, fundadorVisible, sinAnunciosVisible, cafeVisible, directo, texto, insignia };
})());
if (typeof module !== 'undefined') module.exports = PP_APOYO_R;
