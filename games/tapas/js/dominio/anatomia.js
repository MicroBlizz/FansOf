// Fans Of Tapas · dominio · QUÉ HAY DENTRO DEL BOQUERÓN según por dónde se corta (s: 0 el morro, 1 la cola). Puro.
// cráneo: hueso, seso y boca · agallas: las branquias a los lados y el corazón abajo · tronco: hígado, estómago y vejiga natatoria ·
// vientre: tripa y huevas · cola: solo carne y espina
'use strict';
FT.SECCIONES = FT.congela([['craneo', 0.13], ['agallas', 0.24], ['tronco', 0.42], ['vientre', 0.63], ['cola', Infinity]]);
FT.seccionDe = (s, mandibula = false) => (mandibula ? 'mandibula' : FT.SECCIONES.find(([, hasta]) => s < hasta)[0]);
