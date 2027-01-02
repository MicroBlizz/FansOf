// Fans Of · LA WEB · los dos ayudantes de texto de las páginas con núcleo: t(frase, datos) traduce y esc(x) deja un texto listo para meterlo en HTML.
// tr() llega con el idioma, que se carga aparte: hasta entonces el texto va tal cual (y la página lo traduce sola al pintarlo).
'use strict';
const t = (s, datos) => (typeof tr === 'function' ? tr(s, datos) : s);
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
