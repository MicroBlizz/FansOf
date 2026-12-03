// Fans of Nova · Carga del arte de las naves: lo base (piezas sin «etapa» o de etapa 1 en arte/piezas.json) se baja al abrir y el arte de cada clase (etapa 2 a 6, ~29 MB en total) bajo demanda.
// Las medidas (NVA.meta) se registran SIEMPRE para todas las piezas: la geometría y el simulador no dependen de qué imágenes haya cargadas.
'use strict';
const NV_ARTE = { cad: {}, fallo: {} };   // cad: una petición por id (dedup); fallo: ids cuyo PNG no llegó (se da por resuelto: se dibuja sin esa pieza, como siempre)

// Lo base se baja al abrir; el botón de la portada sale cuando está (NVA.listo). El arte de clase se pide luego con nvArtePide.
function nvCargaArte(listo) {
  const fin = () => { NVA.listo = true; listo && listo(); };
  fetch(NV.ruta(NVA.base + 'piezas.json')).then(r => r.json()).then(d => {
    for (const p of d.piezas) NVA.meta[p.id] = p;
    nvFacArtePrestado();   // facciones.js: las medidas de las piezas prestadas; su imagen llega con la de su base
    return nvArtePide(d.piezas.filter(p => !(p.etapa > 1)).map(p => p.id));
  }).catch(e => console.warn('Nova: arte', e)).then(fin);
}
// La imagen de un id, pedida UNA vez. Una pieza prestada espera a su base (que la tiñe al llegar) y a su propia imagen teñida.
function nvArteImg(id) {
  if (NV_ARTE.cad[id]) return NV_ARTE.cad[id];
  const m = NVA.meta[id]; if (!m || typeof Image === 'undefined') return Promise.resolve();
  return (NV_ARTE.cad[id] = m.deId ? nvArteImg(m.deId).then(() => nvArteEspera(id)) : nvArteBaja(id, m));
}
function nvArteBaja(id, m) {
  return new Promise(res => {
    const im = new Image(), fin = () => { if (typeof nvFacArtePrestado === 'function') nvFacArtePrestado(id); res(); };
    im.onload = fin; im.onerror = () => { NV_ARTE.fallo[id] = true; fin(); };
    im.src = NV.ruta(NVA.base + m.archivo); NVA.img[id] = im;
  });
}
// Resuelve cuando la imagen acaba de cargar (o falla); una imagen ausente o ya completa, al momento.
function nvArteEspera(id) {
  const im = NVA.img[id];
  return new Promise(res => {
    if (!im || im.complete) { if (im && !im.naturalWidth) NV_ARTE.fallo[id] = true; res(); return; }
    im.onload = res; im.onerror = () => { NV_ARTE.fallo[id] = true; res(); };
  });
}
// Promesa que resuelve cuando esas imágenes han cargado o fallado. Pedir dos veces el mismo id no repite la petición.
function nvArtePide(ids) { return Promise.all(ids.map(id => nvArteImg(id))).then(() => undefined); }
// ¿Se puede dibujar esa pieza? Sin ficha de medidas, o sin Image (node), no hay nada que esperar.
function nvArteListo(id) {
  const m = NVA.meta[id]; if (!m || typeof Image === 'undefined') return true;
  const im = NVA.img[id];
  if (im) return !!(im.complete && im.naturalWidth) || !!NV_ARTE.fallo[id];
  return !!m.deId && nvArteListo(m.deId);   // prestada: si su base ya está y no se pudo teñir, no hay más que esperar
}
// Los ids del arte propio de ese casco en la clase k (alas y casco «-c(k+1)» si existen en meta); [] en la clase 0.
function nvArteClase(casco, k) {
  if (!k) return [];
  return ['alas', 'casco'].map(p => casco + '-' + p + '-c' + (k + 1)).filter(id => NVA.meta[id]);
}
// Lo que falta por llegar para dibujar el cuerpo del casco en la clase k (alas y casco base incluidos: una prestada puede estar sin teñir).
function nvArteFalta(casco, k) {
  return [casco + '-alas', casco + '-casco'].concat(nvArteClase(casco, k)).filter(id => !nvArteListo(id));
}
// Para una caché: dice si el cuerpo ya se puede dibujar; si no, lo pide y devuelve false (el siguiente fotograma reintenta).
function nvArteCuerpoListo(casco, k) {
  const falta = nvArteFalta(casco, k);
  if (falta.length) nvArtePide(falta);
  return !falta.length;
}
// Al dibujar: ¿está ya el arte propio de la clase k? Si no, lo pide y quien dibuja usa el del casco base mientras llega (la nave nunca sale sin cuerpo).
function nvArteClaseLista(casco, k) {
  const falta = nvArteClase(casco, k).filter(id => !nvArteListo(id));
  if (falta.length) nvArtePide(falta);
  return !falta.length;
}
// Misión nueva: lo que falta de la clase actual de tu nave (hay que esperarlo antes de arrancar).
function nvArteFaltaNave(S) { return nvArteFalta(S.casco, nvClase(S.nave.rango, S.casco)); }
// En segundo plano, sin esperar: las 2 clases siguientes de tu nave y las clases 1 a 3 del casco de la facción dueña del sector.
function nvArtePrecarga(S) {
  const k = nvClase(S.nave.rango, S.casco), tope = NV_ETAPAS.length - (nvJefeLibre(S.casco) ? 1 : 2), ids = [];
  for (let j = k + 1; j <= Math.min(k + 2, tope); j++) ids.push(...nvArteClase(S.casco, j));
  const f = nvFacSector(S), c = f && (NOVA_FACCIONES[f].nave.casco || f);
  if (c) for (let j = 1; j <= 3; j++) ids.push(...nvArteClase(c, j));
  return nvArtePide(ids);
}
