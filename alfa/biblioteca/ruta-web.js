// Fans Of · LA WEB · la ruta de un archivo de la web desde cualquier página (tarea 925): la portada está en la raíz y /juegos/ y /archivo/, una carpeta más adentro.
// Cada página lo dice en su <html data-raiz="../">; sin nada, está en la raíz. RUTA_WEB('games/pop/') → 'games/pop/' en la portada y '../games/pop/' en /juegos/.
'use strict';
const RUTA_WEB = ruta => (document.documentElement.dataset.raiz || '') + ruta;
