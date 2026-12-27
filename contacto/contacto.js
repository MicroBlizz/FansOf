// Fans Of · CONTACTO: el botón ENVIAR de cada formulario (uno por idioma) abre el correo con el mensaje ya escrito (correo.js).
'use strict';
(() => {
  for (const f of document.querySelectorAll('form.correo')) f.addEventListener('submit', e => {
    e.preventDefault();
    const tipo = f.querySelector('input[type="radio"]:checked');
    location.href = CORREO_CONTACTO.enlace({ tipo: tipo ? tipo.value : '', juego: f.elements.juego.value, texto: f.elements.texto.value });
  });
})();
