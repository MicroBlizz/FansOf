// El menú de compartir de Android dentro de la app (ADR 457): el WebView no tiene navigator.share y la app trae su propio plugin,
// android-app/…/Compartir.java. En la web y en una app sin el plugin no hace nada: cada juego sigue con su camino de siempre.
// · appPuedeCompartir(): ¿estamos en una app que sabe compartir?
// · appCompartir(texto, url, blob, nombre): abre el menú, con la imagen si va `blob`. Devuelve true si lo ha abierto.
'use strict';
function appPuedeCompartir() {
  const C = window.Capacitor;
  return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform() && typeof C.isPluginAvailable === 'function' && C.isPluginAvailable('Compartir'));
}
async function appCompartir(texto, url, blob, nombre) {
  if (!appPuedeCompartir()) return false;
  const C = window.Capacitor, P = typeof C.registerPlugin === 'function' ? C.registerPlugin('Compartir') : C.Plugins && C.Plugins.Compartir;
  if (!P) return false;
  let imagen = null;
  if (blob) imagen = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1] || null); f.onerror = () => { console.warn('[compartir] no se lee la imagen: va solo el texto', f.error); r(null); }; f.readAsDataURL(blob); });
  try { await P.compartir({ texto, url, imagen, nombre: nombre || 'fansof.png' }); return true; } catch (e) { console.warn('[compartir]', e); return false; }
}
