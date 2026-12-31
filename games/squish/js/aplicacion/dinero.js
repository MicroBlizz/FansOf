// Fans of Squish · aplicación · DINERO: engancha la tienda y el pase a la partida (tarea 1070). Todo va tras SQ.puertos.dinero (solo alfa).
'use strict';
(() => {
  const hoy = () => SQ.dia(SQ.puertos.hora());
  SQ.hoyDinero = hoy;
  SQ.trajeDe = cara => (SQ.puertos.dinero && SQ.E.guarda.tienda.puesto[cara]) || '';
  SQ.hayPistaDelDia = ({ guarda, reto }) => !!SQ.puertos.dinero && !reto && SQ.quedanPistasDia(guarda, hoy()) > 0;
  // al ganar un puzle (no en el reto): su zanahoria del pase y lo que toque enseñar después
  SQ.dineroGana = E => {
    E.venta = [];
    if (!SQ.puertos.dinero || E.reto) return;
    SQ.paseSuma(E.guarda, hoy());
    E.venta = SQ.trasGanar(E.guarda, E.n === -2 || SQ.habitacionDe(E.n) === 0);
  };
  SQ.trasVender = despues => {
    const q = (SQ.E.venta || []).shift();
    if (!q) { despues(); return; }
    SQ.puertos.tiendaUi[q](() => SQ.trasVender(despues));
  };
  SQ.dineroEnCasa = () => {
    if (!SQ.puertos.dinero) return;
    const dado = SQ.cobraTarjeta(SQ.E.guarda, hoy());
    if (dado) SQ.salva();
    SQ.puertos.tiendaUi.enCasa(dado);
  };
})();
