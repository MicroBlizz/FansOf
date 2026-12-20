// Fans Of · PRUEBA CERRADA EN ANDROID (web/beta/) · la parte pura: de qué juegos hay prueba y qué textos lleva cada tarjeta. Sin pantalla, red ni almacenamiento.
// La usa beta.js. La lista sale del catálogo de juegos (biblioteca/juegos.json, que genera herramientas/juegos_catalogo.py desde games/<id>/play-alta.json, ADR 198):
// un juego sale aquí si su registro lleva `play` (grupo de probadores, página de la prueba y tienda). Cada enlace tiene que ser https de Google: lo demás se descarta.
// Los textos van en español e inglés (la página no carga core); `*así*` es negrita. La palabra de esta página es «prueba cerrada», no «beta» (docs/GLOSARIO.md).
'use strict';
const BETA_REGLAS = (() => {
  const TEXTOS = {
    es: {
      abierta: 'Abierta', unirse: 'Únete al grupo de probadores', 'unirse-d': 'Entra con el *mismo Gmail* que usas en Play Store y pulsa «Unirse al grupo».',
      'unirse-b': 'Unirme al grupo', aceptar: 'Acepta la prueba', 'aceptar-d': 'En la página de Google, pulsa «Convertirse en tester».', 'aceptar-b': 'Hacerme probador',
      instalar: 'Instala el juego', 'instalar-d': 'Ya te sale en Play Store como cualquier otra app.', 'instalar-b': 'Abrir en Google Play',
      vacio: 'Ahora mismo no hay ninguna prueba abierta. Vuelve pronto.', error: 'No hemos podido cargar la lista de pruebas. Prueba otra vez en un rato.',
    },
    en: {
      abierta: 'Open', unirse: 'Join the testers group', 'unirse-d': 'Sign in with the *same Gmail* you use in the Play Store and tap «Join group».',
      'unirse-b': 'Join the group', aceptar: 'Accept the test', 'aceptar-d': 'On the Google page, tap «Become a tester».', 'aceptar-b': 'Become a tester',
      instalar: 'Install the game', 'instalar-d': 'It now shows up in the Play Store like any other app.', 'instalar-b': 'Open in Google Play',
      vacio: 'There is no open test right now. Check back soon.', error: 'We could not load the list of tests. Please try again in a while.',
    },
  };
  // Los tres pasos, en orden: la clave del texto y el campo de `play` al que lleva su botón.
  const PASOS = Object.freeze([
    Object.freeze({ clave: 'unirse', campo: 'grupo', boton: '' }),
    Object.freeze({ clave: 'aceptar', campo: 'probar', boton: '' }),
    Object.freeze({ clave: 'instalar', campo: 'tienda', boton: 'play' }),
  ]);
  const texto = (clave, idioma) => (TEXTOS[idioma] || TEXTOS.es)[clave] || TEXTOS.es[clave] || '';
  const esHttps = x => typeof x === 'string' && /^https:\/\/[^\s]+$/.test(x);
  const tienePlay = j => !!(j && typeof j.id === 'string' && /^[a-z0-9-]+$/.test(j.id) && j.play && PASOS.every(p => esHttps(j.play[p.campo])));
  // El icono es un fichero de la web (games/<id>/img/…): sin él, la tarjeta sale sin icono.
  const iconoDe = j => (typeof j.play.icono === 'string' && /^games\/[a-z0-9-]+\/img\/[\w.-]+$/.test(j.play.icono) ? '../' + j.play.icono : '');
  // De catálogo a lista de tarjetas: { id, nombre, icono, pasos: [{ clave, boton, href }] }, en el orden del catálogo.
  const tarjetas = catalogo => ((catalogo && Array.isArray(catalogo.juegos)) ? catalogo.juegos : []).filter(tienePlay).map(j => ({
    id: j.id, nombre: String(j.nombre || j.id), icono: iconoDe(j), pasos: PASOS.map(p => ({ clave: p.clave, boton: p.boton, href: j.play[p.campo] })),
  }));
  // Un texto con `*negritas*` en trozos: [{ texto, negrita }]. Los asteriscos van en pares; uno suelto se queda como texto.
  const trozos = frase => String(frase).split('*').map((texto, i, todos) => ({ texto, negrita: i % 2 === 1 && i < todos.length - 1 })).filter(t => t.texto);
  return { TEXTOS, PASOS, texto, tarjetas, trozos };
})();
