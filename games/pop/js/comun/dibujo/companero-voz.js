// Fans of Pop · LA VOZ DEL COMPAÑERO QUE SE ASOMA (tarea 764, Pepins 13-12-2026: «ruiditos como Animal Crossing»): mientras se escribe su
// bocadillo, un «bli» cortito por letra, con el tono propio de cada compañero (sale de su id) y un poco más agudo en las vocales; un «puip»
// que sube al salir y un «ñe-ñe» que baja al fastidiarse. Todo por código con el motor de sonido de core (tone) y los silbatos de Pop
// (js/comun/dibujo/sonidos.js). Lo usa js/comun/dibujo/companero-asoma.js con play('ppVoz', ...), play('ppAsomaSale') y play('ppAsomaNe').
'use strict';
// el tono base de un compañero (Hz, de 330 a 700): siempre el mismo para el mismo id
function ppVozTono(id) {
  let h = 0;
  for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 330 + (h % 371);
}
Object.assign(SFX, {
  // una letra: dos tonos muy cortos (como una sílaba), más agudo en las vocales; los espacios y signos no suenan
  ppVoz: (base = 440, letra = 'a') => {
    if (!/[a-záéíóúñü]/i.test(letra)) return;
    const f = base * (/[aeiouáéíóú]/i.test(letra) ? 1.18 : 1) * (0.94 + ((letra.charCodeAt(0) * 7) % 13) / 100);
    tone(f, f * 1.08, 0.045, 'triangle', 0.07);
    tone(f * 2, f * 2.1, 0.03, 'sine', 0.025, 0.01);
  },
  ppAsomaSale: () => { ppSilbato(523, 1046, 0.14, 0, 0.09); ppCampana(1568, 0.12, 0.06, 0.25); },
  ppAsomaNe: () => { ppSilbato(660, 520, 0.1, 0, 0.09, 10); ppSilbato(600, 440, 0.16, 0.13, 0.09, 12); },
});
Object.assign(THROTTLE, { ppVoz: 30 });
