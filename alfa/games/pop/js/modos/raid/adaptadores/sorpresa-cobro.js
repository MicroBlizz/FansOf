// Fans of Pop · RAID, EL COBRO DE LAS BURBUJAS SORPRESA (adaptador, tarea 626, nodo n6; lo llama sucesos.js al aviso 'sorpresas' de la sincronía). Paga en el
// móvil lo que el servidor ha confirmado que ganaste, UNA vez por sorpresa: la libreta de la raid (SAVE.raid, por firma, como los cofres) apunta cada clave.
// Qué se paga lo decide PP_RAID_SORPRESA_PAGO. Monedas e inventario de ayudas: ppDaPremio. Toques y perlas los paga el SERVIDOR en su tanda: aquí solo se
// apuntan. La pegatina 'arcoiris-raid' también la da el servidor en su tanda (el reclamo 'fijo:perfil:pegatina:arcoiris-raid', servidor/253): aquí se
// pide el saldo y los reclamos (PP_SRV.arranca, como el marco al cobrar la raid) para que el perfil la vea tuya, y lo mismo tras unas perlas (el monedero). Con el servidor de mentira no hay reclamos.
// Después de pagar avisa a la ventana de premio (PP_RAID_SORPRESA_VISTA.premio(indice, x, y)), si existe. Lee de Pop: PP_CFG, ppDaPremio, PP_SRV, PP_RAID_PANTALLA.
'use strict';
const PP_RAID_SORPRESA_COBRO = (() => {
  const premios = () => PP_CFG.raid.reglas2.sorpresa.premios;
  // lo que entra en el inventario o el monedero del móvil; el resto (servidor, perfil) no mueve nada aquí
  function paga(p) {
    if (p.donde === 'monedero') ppDaPremio({ monedas: p.n });
    else if (p.donde === 'ayudas') ppDaPremio({ ayudas: { [p.tipo]: p.n } });
  }
  // la pegatina (perfil) y las perlas (monedero) las mete el servidor: se pide el saldo y los reclamos UNA vez por tanda (como premio.js alCobrar)
  const pideServidor = p => p.donde === 'perfil' || p.tipo === 'perlas';
  const avisa = p => { if (typeof PP_RAID_SORPRESA_VISTA !== 'undefined' && PP_RAID_SORPRESA_VISTA.premio) PP_RAID_SORPRESA_VISTA.premio(p.indice, p.x, p.y); };
  // `libreta` = la lista de claves ya cobradas de esta raid (se rellena); `guarda` = ppGuarda
  function cobra(lista, libreta, guarda = ppGuarda) {
    const pagos = PP_RAID_SORPRESA_PAGO.plan(lista, libreta, premios());
    for (const p of pagos) { libreta.push(p.clave); paga(p); }   // apuntar antes de pagar: un fallo a medias no puede pagar dos veces
    if (pagos.length) guarda();
    if (pagos.some(pideServidor) && !PP_RAID_PANTALLA.local()) PP_SRV.arranca();
    pagos.forEach(avisa);
    return pagos;
  }
  return Object.freeze({ cobra });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA_COBRO;
