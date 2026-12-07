// Fans of Armada · adaptador · ALMACÉN: la partida guardada de Armada en este navegador (ADR 346): solo la flota de la campaña, con una
// clave propia (la de AJUSTES.guardado con «-campana», que la cuenta de core no toca), nada compartido con otros juegos y sin datos personales.
'use strict';
AR.almacen = {
  CLAVE: `${AJUSTES.guardado}-campana`,
  // la flota guardada, o null si no hay. Resultado: AR.ok(flota | null), o 'almacen-ilegible' si lo guardado no es JSON
  lee() {
    let texto = null;
    try {
      texto = localStorage.getItem(AR.almacen.CLAVE);
    } catch (e) {
      return AR.error('almacen-ilegible', { motivo: String(e) });
    }
    if (!texto) return AR.ok(null);
    try {
      return AR.ok(JSON.parse(texto));
    } catch (e) {
      return AR.error('almacen-ilegible', { motivo: String(e) });
    }
  },
  // guarda la flota. Resultado: AR.ok(flota), o 'almacen-lleno' si el navegador no deja (se sigue jugando con la de memoria)
  guarda(flota) {
    try {
      localStorage.setItem(AR.almacen.CLAVE, JSON.stringify(flota));
      return AR.ok(flota);
    } catch (e) {
      return AR.error('almacen-lleno', { motivo: String(e) });
    }
  },
};
