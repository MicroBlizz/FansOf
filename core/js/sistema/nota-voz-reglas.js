// Fans Of · LA NOTA DE VOZ del reporte de prueba, las reglas puras: formato, tope de tamaño, contador y mensajes (tarea 1053).
// El servidor exige lo mismo (servidor/359-reportes-prueba-audio.sql): `data:audio/(webm|mp4|ogg);base64,…` de 450.000 letras como mucho.
'use strict';
const NOTA_VOZ_REGLAS = (() => {
  const MAX_LARGO = 450000, MAX_SEGUNDOS = 60, BITS = 32000, TROZO_MS = 500;
  const FORMATOS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  const VALIDOS = ['audio/webm', 'audio/mp4', 'audio/ogg'];

  const formato = soporta => FORMATOS.find(f => soporta(f)) || '';
  // sin parámetros de códec: 'audio/webm;codecs=opus' → 'audio/webm'; '' si el servidor no lo admite
  function tipoLimpio(mime) {
    const t = String(mime || '').split(';')[0].trim().toLowerCase();
    return VALIDOS.includes(t) ? t : '';
  }
  const prefijo = tipo => 'data:' + tipo + ';base64,';
  // cuántos bytes de audio caben para que la dirección data: entera no pase del tope
  const maxBytes = tipo => Math.floor((MAX_LARGO - prefijo(tipo).length) / 4) * 3;
  const cabe = (llevamos, trozo, tipo) => llevamos + trozo <= maxBytes(tipo);
  // ¿cabe otro trozo como el último? Si no, se para ya, para que la cola que suelta el grabador al parar entre también
  const hayQueParar = (llevamos, trozo, tipo) => !cabe(llevamos, trozo, tipo);

  const reloj = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const contador = segundos => reloj(Math.min(MAX_SEGUNDOS, Math.max(0, Math.floor(segundos)))) + ' / ' + reloj(MAX_SEGUNDOS);
  const texto = (escrito, hayAudio) => String(escrito || '').trim() || (hayAudio ? '(nota de voz)' : '(sin nota)');

  // los errores, en español (quien los pinta los pasa por tr())
  const DE_MICRO = {
    NotAllowedError: 'No tenemos permiso para el micrófono. Puedes escribirlo y enviarlo igual.',
    SecurityError: 'No tenemos permiso para el micrófono. Puedes escribirlo y enviarlo igual.',
    NotFoundError: 'No encontramos ningún micrófono. Puedes escribirlo y enviarlo igual.',
    OverconstrainedError: 'No encontramos ningún micrófono. Puedes escribirlo y enviarlo igual.',
    NotReadableError: 'El micrófono está ocupado. Puedes escribirlo y enviarlo igual.',
    AbortError: 'El micrófono está ocupado. Puedes escribirlo y enviarlo igual.',
    vacia: 'La grabación ha salido vacía. Puedes escribirlo y enviarlo igual.',
  };
  const errorMicro = nombre => DE_MICRO[nombre] || 'No se ha podido grabar. Puedes escribirlo y enviarlo igual.';
  const DE_ENVIO = {
    audio: 'El servidor no admite este audio. Bórralo y graba otro, o envía solo el texto.',
    tope_audio: 'Hoy ya has mandado 10 audios. Borra el audio y envía tu nota escrita.',
  };
  const errorEnvio = motivo => DE_ENVIO[motivo] || '';

  return { MAX_LARGO, MAX_SEGUNDOS, BITS, TROZO_MS, formato, tipoLimpio, prefijo, maxBytes, cabe, hayQueParar, contador, texto, errorMicro, errorEnvio };
})();
