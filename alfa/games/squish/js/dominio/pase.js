// Fans of Squish · dominio · PASE: el túnel de 50 premios. Cada puzle pasado da una zanahoria (con tope al día), 3 abren un premio y dura dos
// meses. La fila gratis se cobra sola; la de pago, al comprarlo, incluido lo ya desenterrado. Puro: el día llega de fuera.
'use strict';
(() => {
  const numero = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  const texto = v => (typeof v === 'string' ? v : '');
  SQ.paseLeido = leido => {
    const p = leido && typeof leido === 'object' ? leido : {};
    return { inicio: texto(p.inicio), dia: texto(p.dia), hoy: numero(p.hoy), zanahorias: numero(p.zanahorias), pago: p.pago === true, gratis: numero(p.gratis), conPase: numero(p.conPase) };
  };
  const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  // si ha pasado la temporada, empieza otra; devuelve los días que quedan
  SQ.paseDias = (g, hoy) => {
    const t = g.tienda;
    if (!t.pase.inicio || dias(t.pase.inicio, hoy) >= SQ.PASE.dias) t.pase = { ...SQ.paseLeido(null), inicio: hoy };
    return SQ.PASE.dias - Math.max(0, dias(t.pase.inicio, hoy));
  };
  SQ.paseNivel = p => Math.min(SQ.PASE.premios, Math.floor(p.zanahorias / SQ.PASE.porPremio));
  const GRATIS = [{ monedas: 100 }, { pistas: 1 }, { monedas: 100 }, { pistas: 1 }, { mueble: true }];
  const PAGO = [{ monedas: 250 }, { pistas: 2 }, { monedas: 250 }, { pistas: 3 }, { mueble: true }];
  const UNICOS = { 11: { traje: 'buzo' }, 30: { traje: 'cocinero' } };
  // el premio del escalón `n` (de 1 a 50). Los muebles van saliendo por huecos
  SQ.premioPase = (n, deEse) => {
    const q = (deEse && UNICOS[n]) || (deEse ? PAGO : GRATIS)[(n - 1) % 5];
    if (!q.mueble) return q;
    const k = Math.floor((n - 1) / 5) + (deEse ? 4 : 0);
    return { mueble: [SQ.HUECOS[k % SQ.HUECOS.length].id, deEse ? 2 : 1] };
  };
  const YA = 150;   // si el mueble ya se tiene, monedas en su lugar
  function da(g, q) {
    g.monedas += q.monedas || 0; g.pistasGratis += q.pistas || 0;
    if (q.traje) g.tienda.trajes[q.traje] = 1;
    if (!q.mueble) return;
    const id = q.mueble.join('-');
    if (g.tienda.muebles[id]) g.monedas += YA; else g.tienda.muebles[id] = 1;
  }
  SQ.paseEntrega = g => {
    const p = g.tienda.pase, nivel = SQ.paseNivel(p);
    while (p.gratis < nivel) da(g, SQ.premioPase(++p.gratis, false));
    if (p.pago) while (p.conPase < nivel) da(g, SQ.premioPase(++p.conPase, true));
  };
  // la zanahoria de un puzle pasado; devuelve cuántos premios se abren
  SQ.paseSuma = (g, hoy) => {
    SQ.paseDias(g, hoy);
    const p = g.tienda.pase, antes = SQ.paseNivel(p);
    if (p.dia !== hoy) { p.dia = hoy; p.hoy = 0; }
    if (p.hoy >= SQ.PASE.alDia) return 0;
    p.hoy++; p.zanahorias++;
    SQ.paseEntrega(g);
    return SQ.paseNivel(p) - antes;
  };
})();
