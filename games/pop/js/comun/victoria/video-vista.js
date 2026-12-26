// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la pantalla: el botón de la victoria, la capa de «grabando» y la ventana
// con el vídeo para compartirlo o guardarlo. Compartir pide un toque propio: el navegador no deja abrir su menú después de grabar.
'use strict';
function ppVideoCapa(clase) {
  const capa = document.createElement('div'); capa.className = 'pp-video ' + clase;
  PP_UI.appendChild(capa);
  return capa;
}
// se quita la ventana de victoria, se graba la jugada y se vuelve con el vídeo (se guarda en T.video para no grabarlo dos veces)
async function ppVideoGraba(T) {
  const modal = $pp('#pp-modal'), capa = ppVideoCapa('pp-video-graba');
  let corta; const cancela = new Promise(ok => { corta = ok; });
  let cancelado = false;
  const fuera = () => { cancelado = true; corta(); };
  const escondido = () => { if (document.hidden) fuera(); };   // con la app de fondo el lienzo no se mueve
  capa.innerHTML = `<p>${tr('Grabando tu jugada…')}</p>`;
  capa.appendChild(ppBoton(tr('CANCELAR'), 'pp-btn2 pp-sec', fuera));
  document.addEventListener('visibilitychange', escondido);
  modal.hidden = true;
  try {
    const fichero = await PP_VIDEO_GRABA.graba(() => PP_VIDEO.repite(T, T.mejorJugada, cancela));
    if (!cancelado) T.video = fichero;
  } catch (e) {
    if (!cancelado) throw e;   // al cancelar muy pronto la grabación sale vacía: no es un fallo del móvil
  } finally {
    document.removeEventListener('visibilitychange', escondido);
    capa.remove(); modal.hidden = false;
  }
}
// atrás con una capa del vídeo puesta: su último botón (CANCELAR o CERRAR). Devuelve si la había
function ppVideoAtras() {
  const b = PP_UI.querySelector('.pp-video button:last-of-type');
  if (b) b.click();
  return !!b;
}
function ppVideoComparte(T, b) {
  const texto = ppVictoriaTextoCompartir(T) + ' ' + PP_VIC_WEB;
  navigator.share({ files: [T.video], title: 'Fans of Pop', text: texto }).catch(e => {
    if (e && e.name === 'AbortError') return;   // la persona ha cerrado el menú
    console.warn('vídeo de la jugada: el móvil no lo deja compartir', e);
    b.textContent = tr('No se puede: usa GUARDAR');
  });
}
function ppVideoGuarda(T) {
  const a = document.createElement('a'), url = URL.createObjectURL(T.video);
  a.href = url; a.download = T.video.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function ppVideoEnsena(T) {
  const capa = ppVideoCapa('pp-video-listo'), url = URL.createObjectURL(T.video);
  const cierra = () => { URL.revokeObjectURL(url); capa.remove(); };
  capa.innerHTML = '<video autoplay loop muted playsinline></video>';
  capa.firstChild.src = url;
  if (navigator.canShare && navigator.canShare({ files: [T.video] })) {
    const comp = ppBoton(tr('COMPARTIR'), 'pp-btn2 pp-pago', () => ppVideoComparte(T, comp));
    capa.appendChild(comp);
  }
  capa.append(ppBoton(tr('GUARDAR'), 'pp-btn2 pp-sec', () => ppVideoGuarda(T)), ppBoton(tr('CERRAR'), 'pp-btn2 pp-sec', cierra));
}
async function ppVideoPide(T, b) {
  if (b.disabled) return;
  b.disabled = true;
  try {
    if (!T.video) await ppVideoGraba(T);
    if (T.video) ppVideoEnsena(T);
  } catch (e) {
    console.warn('vídeo de la jugada: no sale', e);
    b.textContent = tr('Este móvil no puede grabarlo');
    return;
  }
  b.disabled = false;
}
// el botón, encima de la fila de COMPARTIR y TIENDA; solo si ha habido una jugada grande y el móvil sabe grabar
function ppVideoBoton(t, T) {
  if (!PP_VIDEO.hay(T) || !PP_VIDEO_GRABA.puede()) return;
  const b = ppBoton(tr('VÍDEO DE TU MEJOR JUGADA'), 'pp-btn2 pp-cobrar pp-video-boton', () => ppVideoPide(T, b));
  t.appendChild(b);
}
