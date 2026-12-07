// Fans of Armada · dominio · la CARGA del escudo de una nave en el banco: cada sector (proa, estribor, popa, babor) tiene su carga de 0 a 1,
// la gastan los golpes y se recarga sola tras un rato sin golpes (más largo si cayó a cero). Un sector a cero no para nada hasta que
// vuelve. Mismas reglas que el juguete (tarea 675 del tablero, ADR 333); las cifras llegan de fuera. Funciones puras sobre el estado.
'use strict';
AR.cargaEscudo = {
  SECTORES: ['proa', 'estribor', 'popa', 'babor'],
  nueva: () => Object.fromEntries(AR.cargaEscudo.SECTORES.map(s => [s, { carga: 1, quieto: 0, caido: false }])),
  // un golpe gasta `cantidad` del sector; si lo deja a cero, el sector cae
  gasta(estado, sector, cantidad) {
    const s = estado[sector];
    s.carga = Math.max(0, s.carga - cantidad);
    s.quieto = 0;
    if (s.carga === 0) s.caido = true;
  },
  // cifras = { ritmo (carga por segundo), espera (s sin golpes para empezar), esperaCaido (la de un sector caído) }
  recarga(estado, dt, cifras) {
    for (const s of Object.values(estado)) {
      s.quieto += dt;
      if (s.quieto < (s.caido ? cifras.esperaCaido : cifras.espera)) continue;
      s.carga = Math.min(1, s.carga + cifras.ritmo * dt);
      s.caido = false;
    }
  },
  // { sector: carga } de los sectores que aún paran (carga > 0)
  cargas: estado => Object.fromEntries(Object.entries(estado).map(([k, s]) => [k, s.caido ? 0 : s.carga])),
};
