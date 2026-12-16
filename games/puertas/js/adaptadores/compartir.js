// Puertas Giratorias · adaptador · COMPARTIR: monta la imagen de la mejor patada (la foto del momento, recortada en vertical, con la
// portada de El Boletín del Portero, los puntos y «fansof.games» bien grande) y la comparte con el menú del móvil; si el navegador no
// sabe compartir archivos, la descarga. Cada imagen compartida es publicidad de fansof.games (tarea 881).
'use strict';
PG.compartir = (() => {
  const AN = 1080, AL = 1350;
  function texto(g, t, x, y, tam, color, fuente = '"Luckiest Guy", sans-serif') {
    g.font = `${tam}px ${fuente}`; g.textAlign = 'center'; g.lineWidth = tam / 6; g.strokeStyle = '#1b1420';
    g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y);
  }
  // foto: el lienzo copiado en el momento de la patada; datos: { puntos, derribados, rango, colores (la frase de los colores pateados) }
  function imagen(foto, datos) {
    const c = document.createElement('canvas'); c.width = AN; c.height = AL;
    const g = c.getContext('2d');
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, AN, AL);
    texto(g, tr('EL BOLETÍN DEL PORTERO'), AN / 2, 110, 78, '#ffffff');
    const marco = { x: 60, y: 160, an: AN - 120, al: 760 };
    if (foto) {
      const k = Math.max(marco.an / foto.width, marco.al / foto.height), an = foto.width * k, al = foto.height * k;
      g.save(); g.beginPath(); g.rect(marco.x, marco.y, marco.an, marco.al); g.clip();
      g.drawImage(foto, marco.x + (marco.an - an) / 2, marco.y + (marco.al - al) * 0.35, an, al); g.restore();
    }
    g.lineWidth = 10; g.strokeStyle = '#1b1420'; g.strokeRect(marco.x, marco.y, marco.an, marco.al);
    texto(g, tr('¡MI MEJOR PATADA: {n} PUNTOS!', { n: datos.puntos }), AN / 2, 1000, 62, '#ffd23f');
    texto(g, tr('{n} jetas por los aires · {rango}', { n: datos.derribados + 1, rango: tr(datos.rango) }), AN / 2, 1070, 44, '#ffffff');
    if (datos.colores) texto(g, datos.colores, AN / 2, 1140, 38, '#ffd23f');
    g.fillStyle = '#e2452f'; g.fillRect(0, 1190, AN, 160);
    texto(g, tr('JUEGA EN FANSOF.GAMES'), AN / 2, 1295, 80, '#ffffff');
    return c;
  }
  // se prepara al enseñar el periódico: en Safari, compartir tiene que ir en el mismo toque, sin esperar a nada antes
  async function prepara(foto, datos, web) {
    const blob = await new Promise(r => imagen(foto, datos).toBlob(r, 'image/png'));
    const archivo = new File([blob], 'puertas-giratorias.png', { type: 'image/png' });
    const texto = tr('He mandado a {n} jetas por los aires en Puertas Giratorias. ¿Lo superas?', { n: datos.derribados + 1 }) + ' ' + web;
    return { blob, archivo, texto, web };
  }
  function descarga(blob) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'puertas-giratorias.png' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  // listo: lo que devolvió prepara(). Se llama directamente desde el toque del botón.
  function comparte(listo) {
    if (!(navigator.canShare && navigator.canShare({ files: [listo.archivo] }))) return descarga(listo.blob);
    navigator.share({ files: [listo.archivo], text: listo.texto, url: listo.web }).catch(e => {
      if (e.name !== 'AbortError') descarga(listo.blob);   // cerrar el menú de compartir no es un fallo; cualquier otro error, se descarga
    });
  }
  return { imagen, prepara, comparte };
})();
