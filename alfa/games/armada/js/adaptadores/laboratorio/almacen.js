// Fans of Armada · adaptador · el ALMACÉN del laboratorio (tarea 903): el montaje (sus piezas) guardado en este navegador, para que no
// se pierda al recargar. Clave propia (la de AJUSTES.guardado con «-laboratorio»), nada compartido con otros juegos ni con la campaña
// y sin datos personales. Lo leído no se da por bueno: quien lo usa lo pasa por AR.montajes.validas.
'use strict';
AR.almacenLab = {
  CLAVE: `${AJUSTES.guardado}-laboratorio`,
  // las piezas guardadas, o null si no hay. Resultado: AR.ok(piezas | null), o 'almacen-ilegible'
  lee() {
    try {
      const texto = localStorage.getItem(AR.almacenLab.CLAVE);
      return AR.ok(texto ? JSON.parse(texto) : null);
    } catch (e) {
      return AR.error('almacen-ilegible', { motivo: String(e) });
    }
  },
  // guarda las piezas. Resultado: AR.ok(piezas), o 'almacen-lleno' si el navegador no deja (se sigue con las de memoria)
  guarda(piezas) {
    try {
      localStorage.setItem(AR.almacenLab.CLAVE, JSON.stringify(piezas));
      return AR.ok(piezas);
    } catch (e) {
      return AR.error('almacen-lleno', { motivo: String(e) });
    }
  },
};
