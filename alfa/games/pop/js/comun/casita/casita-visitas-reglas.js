// Fans of Pop · LA CASITA: VISITAS Y REGALITO DIARIO, las reglas (tarea 994, ADR 472): una vez al día tus compañeros te dejan unas monedas,
// y lo que se enseña de tu casita a una amiga (y lo que se acepta de la suya). Dominio puro: el día y lo guardado entran por parámetro.
'use strict';
const PP_CASITA_VIS_R = (() => {
  const REGALO = 20, CABEN = 3;
  const hay = (estado, hoy) => !!hoy && estado.regalo !== hoy;
  function cobra(estado, hoy) {
    if (!hay(estado, hoy)) return { ok: false, error: 'ya_cogido' };
    return { ok: true, monedas: REGALO, estado: { ...estado, regalo: hoy } };
  }
  // la casita que se guarda en el servidor o llega de él: solo huecos, estilos y compañeros que este juego conoce
  function limpia(casa, { huecos, esEstilo, companeros }) {
    const puesto = {}, de = (casa && casa.puesto) || {};
    for (const h of huecos) if (esEstilo(de[h])) puesto[h] = de[h];
    const vecinos = Array.isArray(casa && casa.vecinos) ? casa.vecinos.filter(id => companeros.includes(id)).slice(0, CABEN) : [];
    return { puesto, vecinos };
  }
  return Object.freeze({ REGALO, hay, cobra, limpia });
})();
if (typeof module !== 'undefined') module.exports = PP_CASITA_VIS_R;
