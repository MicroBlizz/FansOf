// Fans of Pop · RAID, QUÉ SE PAGA de las burbujas sorpresa ganadas (dominio puro, tarea 626, nodo n6; docs/pop/tarea-626/diseno.md). Sin reloj, azar, SAVE ni DOM.
// plan(lista, libreta, premios, lado) = los pagos que faltan de `lista` ([[x, y, indice del premio], ...], lo que avisa la sincronía): los que NO están en
// `libreta` (las claves ya apuntadas de ESTA raid) ni repetidos dentro de la propia lista. Cada pago: { clave, x, y, indice, tipo, n, id, donde }.
// `donde` dice quién lo da: 'monedero' (monedas, del móvil), 'ayudas' (bomba, martillo y superbomba, del inventario del móvil), 'servidor' (toques y
// perlas: ya los metió el servidor en su tanda; aquí solo se apuntan) y 'perfil' (la pegatina). Un índice que la tabla no tiene (un servidor más nuevo) no se paga.
'use strict';
const PP_RAID_SORPRESA_PAGO = (() => {
  const DONDE = Object.freeze({ monedas: 'monedero', bomba: 'ayudas', martillo: 'ayudas', superbomba: 'ayudas', toques: 'servidor', perlas: 'servidor', pegatina: 'perfil' });
  const clave = (x, y, lado) => y * lado + x;
  const pagoDe = (x, y, indice, premio, lado) => Object.freeze({ clave: clave(x, y, lado), x, y, indice, tipo: premio.tipo, n: premio.n, id: premio.id || null, donde: DONDE[premio.tipo] });
  function plan(lista, libreta, premios, lado = 512) {
    const vistas = new Set(libreta), pagos = [];
    for (const [x, y, indice] of lista) {
      const premio = premios[indice], k = clave(x, y, lado);
      if (!premio || !DONDE[premio.tipo] || vistas.has(k)) continue;
      vistas.add(k);
      pagos.push(pagoDe(x, y, indice, premio, lado));
    }
    return pagos;
  }
  return Object.freeze({ plan, DONDE });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA_PAGO;
