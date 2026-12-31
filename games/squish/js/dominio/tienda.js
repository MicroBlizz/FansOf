// Fans of Squish · dominio · TIENDA: qué se compra, qué da y los cupos del día (tarea 1070). Puro: el día ('AAAA-MM-DD') llega de fuera.
'use strict';
(() => {
  const numero = v => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  const marcas = v => Object.fromEntries(Object.keys(v && typeof v === 'object' ? v : {}).map(k => [k, v[k]]));
  const texto = v => (typeof v === 'string' ? v : '');
  // lo guardado, repasado campo a campo
  SQ.tiendaLeida = leido => {
    const t = marcas(leido), tarjeta = marcas(t.tarjeta), dia = marcas(t.dia);
    return {
      comprado: marcas(t.comprado), trajes: marcas(t.trajes), puesto: marcas(t.puesto), muebles: marcas(t.muebles), sala: marcas(t.sala),
      tarjeta: { quedan: numero(tarjeta.quedan), cobrado: texto(tarjeta.cobrado) },
      dia: { hoy: texto(dia.hoy), videos: numero(dia.videos), pistas: numero(dia.pistas) },
      leche: numero(t.leche), ganados: numero(t.ganados), entre: numero(t.entre), pase: SQ.paseLeido(t.pase),
    };
  };
  // los cupos empiezan de cero cada día
  const delDia = (t, hoy) => { if (t.dia.hoy !== hoy) t.dia = { hoy, videos: 0, pistas: 0 }; return t.dia; };
  // la tarjeta da lo suyo una vez al día; devuelve las monedas
  SQ.cobraTarjeta = (g, hoy) => {
    const t = g.tienda.tarjeta;
    if (!t.quedan || t.cobrado === hoy) return 0;
    t.quedan--; t.cobrado = hoy; g.monedas += SQ.PRODUCTOS.tarjeta.alDia;
    return SQ.PRODUCTOS.tarjeta.alDia;
  };
  // ¿se puede comprar ahora?
  SQ.sePuede = (g, id) => {
    const t = g.tienda;
    if (id === 'pase') return !t.pase.pago;
    if (id === 'tarjeta') return !t.tarjeta.quedan;
    const q = SQ.PRODUCTOS[id];
    if (q.trajes && q.trajes.every(k => t.trajes[k])) return false;   // ya los tiene todos
    return !(q.unaVez && t.comprado[id]);
  };
  const ENTREGA = {
    monedas: (g, v) => { g.monedas += v; },
    pistas: (g, v) => { g.pistasGratis += v; },
    traje: (g, v) => { g.tienda.trajes[v] = 1; SQ.viste(g, v); },
    trajes: (g, v) => { v.forEach(k => { g.tienda.trajes[k] = 1; }); },
    dorados: g => { for (const h of SQ.HUECOS) { g.tienda.muebles[h.id + '-3'] = 1; g.tienda.sala[h.id] = h.id + '-3'; } },
    dias: (g, v, hoy) => { g.tienda.tarjeta = { quedan: v, cobrado: '' }; SQ.cobraTarjeta(g, hoy); },
  };
  // compra (de mentira) un producto en euros y lo entrega; false si no tocaba
  SQ.compraProducto = (g, id, hoy) => {
    if (!SQ.PRODUCTOS[id] || !SQ.sePuede(g, id)) return false;
    for (const [que, v] of Object.entries(SQ.PRODUCTOS[id])) if (ENTREGA[que]) ENTREGA[que](g, v, hoy);
    g.tienda.comprado[id] = 1;
    if (id === 'leche' || id === 'jarra') g.tienda.leche++;
    if (id === 'pase') { g.tienda.pase.pago = true; SQ.paseEntrega(g); }
    return true;
  };
  SQ.compraTraje = (g, id) => {
    const q = SQ.TRAJES[id];
    if (!q || q.solo || g.tienda.trajes[id]) return false;
    g.tienda.trajes[id] = 1;
    SQ.viste(g, id);
    return true;
  };
  // se pone o, si ya lo lleva, se lo quita
  SQ.viste = (g, id) => {
    const { puesto } = g.tienda, de = SQ.TRAJES[id].de, lleva = puesto[de[0]] === id;
    for (const k of de) if (lleva) delete puesto[k]; else puesto[k] = id;
  };
  // un mueble: se paga con monedas la primera vez y luego se pone cuando se quiera. `n` es la opción (0 a 3)
  SQ.ponMueble = (g, hueco, n) => {
    const h = SQ.HUECOS.find(q => q.id === hueco), id = `${hueco}-${n}`, t = g.tienda;
    if (!h) return 'no';
    if (!t.muebles[id]) {
      if (!h.ops[n]) return 'no';
      if (g.monedas < h.ops[n][1]) return 'sin_monedas';
      g.monedas -= h.ops[n][1]; t.muebles[id] = 1;
    }
    t.sala[hueco] = id;
    return 'puesto';
  };
  SQ.quedanVideos = (g, hoy) => SQ.CUPOS.video.alDia - delDia(g.tienda, hoy).videos;
  SQ.cobraVideo = (g, hoy) => {
    if (SQ.quedanVideos(g, hoy) <= 0) return false;
    g.tienda.dia.videos++; g.monedas += SQ.CUPOS.video.monedas;
    return true;
  };
  // con «Sin anuncios», unas pocas pistas gratis al día (no sin límite: las pistas no tienen tope)
  SQ.quedanPistasDia = (g, hoy) => (g.tienda.comprado.sinAnuncios ? SQ.PRODUCTOS.sinAnuncios.pistasAlDia - delDia(g.tienda, hoy).pistas : 0);
  // al ganar un puzle: cuenta para el anuncio (nunca en la cocina) y para la oferta. Devuelve lo que toca enseñar
  SQ.trasGanar = (g, enCocina) => {
    const t = g.tienda, { entre, oferta } = SQ.CUPOS, sale = [];
    t.ganados++;
    if (!enCocina && !t.comprado.sinAnuncios && ++t.entre >= entre.cada) { t.entre = 0; sale.push('anuncio'); }
    else if (!t.tarjeta.quedan && t.ganados % oferta.cada === oferta.primera) sale.push('oferta');
    return sale;
  };
})();
