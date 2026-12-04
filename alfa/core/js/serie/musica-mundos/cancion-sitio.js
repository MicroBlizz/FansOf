// Fans Of · CANCIÓN DE UN SITIO (ADR 299): prepara una canción como las de core/js/serie/canciones.js y le pone su instrumento
// (INSTRUMENTOS) y su ambiente (AMBIENTES). Queda en TRACKS como 'mundo-<clave>'. `gana` sube la canción entera, ambiente incluido,
// para que suene tan fuerte como las demás (medido grabando cada una: unos -29,5 dB de media, como la del menú).
'use strict';
function cancionSitio(clave, d) {
  d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null;
  const g = d.gana || 1, amb = AMBIENTES[clave];
  for (const parte of [d.pad, d.bass, d.arp, d.lead]) if (parte) parte.vol *= g;
  d.dv = (d.dv || 1) * g; d.lead.inst = INSTRUMENTOS[d.inst];
  d.amb = amb ? (out, t, compas, bar) => { const n = AC.createGain(); n.gain.value = g; n.connect(out); amb(n, t, compas, bar); } : null;
  TRACKS['mundo-' + clave] = d;
}
