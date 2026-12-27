// Fans Of · CONTACTO: de lo escrito en el formulario al enlace «mailto:» que abre la aplicación de correo. Sin servidor: la web no guarda nada.
'use strict';
const CORREO_CONTACTO = (() => {
  const PARA = 'fansofmicroblizz@gmail.com';
  const enlace = ({ tipo, juego, texto }) => `mailto:${PARA}?subject=${encodeURIComponent('[Web] ' + tipo + (juego ? ' · ' + juego : ''))}&body=${encodeURIComponent(String(texto).trim())}`;
  return { enlace };
})();
