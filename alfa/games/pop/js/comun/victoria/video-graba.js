// Fans of Pop · EL VÍDEO DE LA MEJOR JUGADA (tarea 962, ADR 464), la grabación: el lienzo y el sonido del juego a un fichero con MediaRecorder.
'use strict';
const PP_VIDEO_GRABA = (() => {
  const ANCHO = 720;   // de sobra para TikTok y ligero de grabar
  const tipo = () => (window.MediaRecorder && PP_CV.captureStream ? PP_VIDEO_REGLAS.formato(f => MediaRecorder.isTypeSupported(f)) : '');
  // el lienzo, más pequeño mientras se graba; ppAjusta lo devuelve a su tamaño
  function encoge() {
    const w = parseFloat(PP_ESCENARIO.style.width), h = parseFloat(PP_ESCENARIO.style.height);
    PP_V.dpr = Math.min(PP_V.dpr, ANCHO / w);
    PP_CV.width = Math.round(w * PP_V.dpr / 2) * 2; PP_CV.height = Math.round(h * PP_V.dpr / 2) * 2;
  }
  // la pista de sonido del juego (null si no hay audio: el vídeo sale mudo)
  function sonido() {
    audioInit();
    if (!AC || !master || !AC.createMediaStreamDestination) return null;
    const destino = AC.createMediaStreamDestination(); master.connect(destino);
    return destino;
  }
  // graba lo que pase mientras dura `escena()` y devuelve el fichero
  async function graba(escena) {
    const formato = tipo(); if (!formato) throw new Error('este móvil no graba vídeo del juego');
    let video = null, destino = null;
    try {
      PP_APAISADO.fijaVertical(true);   // el vídeo es siempre vertical, también en PC (tarea 939)
      encoge();
      video = PP_CV.captureStream(30); destino = sonido();
      if (destino) destino.stream.getAudioTracks().forEach(p => video.addTrack(p));
      const grabadora = new MediaRecorder(video, { mimeType: formato, videoBitsPerSecond: 5e6 }), trozos = [];
      grabadora.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
      const fin = new Promise((ok, mal) => { grabadora.onstop = ok; grabadora.onerror = e => mal(e.error || new Error('falla la grabación')); });
      grabadora.start(500);
      try { await escena(); } finally { if (grabadora.state !== 'inactive') grabadora.stop(); }
      await fin;
      if (!trozos.length) throw new Error('la grabación ha salido vacía');
      const limpio = formato.split(';')[0];
      return new File(trozos, PP_VIDEO_REGLAS.nombre(limpio), { type: limpio });
    } finally {
      if (destino) master.disconnect(destino);
      if (video) video.getVideoTracks().forEach(p => p.stop());
      PP_APAISADO.fijaVertical(false);
      ppAjusta();
    }
  }
  return { puede: () => !!tipo(), graba };
})();
