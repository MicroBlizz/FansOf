// Fans of Squish · dominio · PREMIOS: qué se gana al acabar un puzle o una ronda, y cuál toca después. Recibe las reglas (AJUSTES.reglas) y
// devuelve lo nuevo: no guarda nada.
'use strict';
SQ.esDuro = i => i >= 9 && (i + 1) % 5 === 0;   // uno de cada cinco es difícil y paga el doble
SQ.esFacil = i => SQ.esDuro(i - 1);   // el de después de uno difícil es facilito (tarea 1066)

// `hechas`: estrellas de ahora; `ayuda`: si se usó la pista; `limpio`: sin líos ni pista
SQ.premioPuzle = (guarda, { n, hechas, ayuda, limpio }, reglas) => {
  const antes = guarda.estrellas[n], salida = { pago: Math.max(0, reglas.premio[hechas] - reglas.premio[antes]) * (SQ.esDuro(n) ? 2 : 1), racha: guarda.racha, extraRacha: 0, corona: false, mejor: Math.max(antes, hechas) };
  if (antes < 3) salida.racha = hechas === 3 && !ayuda ? guarda.racha + 1 : 0;
  if (antes < 3 && salida.racha > 1) {
    salida.extraRacha = Math.min(salida.racha, reglas.racha.tope) * reglas.racha.paso;
    salida.pago += salida.extraRacha;
  }
  salida.corona = limpio && hechas === 3 && !guarda.corona[n];
  return salida;
};
SQ.premioRonda = (ronda, vidas, reglas) => ({ pago: reglas.reto.base + ronda, vida: ronda % reglas.reto.cada === 0 && vidas < reglas.reto.vidas });

// qué se dice al acabar el reto: `hechas` rondas ganadas y el récord de antes
SQ.finalReto = (hechas, antes) => {
  const falta = antes - hechas;
  if (falta < 0) return { tipo: 'record' };
  if (!hechas) return { tipo: 'nada', antes };
  if (falta === 0) return { tipo: 'igual' };
  return falta <= 2 ? { tipo: 'casi', falta: falta + 1 } : { tipo: 'nada', antes };
};
