// Fans Of Tapas · dominio · BAILE: cuándo salen los bailaores de papel y cuándo bailan pegados a su sevillana, según lo bien que vayas.
'use strict';
FT.BAILE = Object.freeze({ salen: 8, pegados: 24 });   // aciertos seguidos
// 0: aún no han salido; 1: cada uno por su lado; 2: pegados. Una vez fuera ya no se van: si rompes el combo, se sueltan
FT.baileDe = (combo, mejor) => { if (combo >= FT.BAILE.pegados) return 2; return Math.max(combo, mejor) >= FT.BAILE.salen ? 1 : 0; };
