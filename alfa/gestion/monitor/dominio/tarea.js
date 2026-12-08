// Fans Of · /gestion · MONITOR · dominio · TAREA: el texto de la tarea que sale de «Mandar a refinar» y cómo saber si un tramo ya tiene tarea abierta.
// La marca «[monitor juego/tramo]» va al principio del título: es lo que busca tareaAbierta. Los límites son los del tablero (TABLERO.LIMITES: título 120, descripción 4000).
'use strict';
{
  const MAX_TITULO = 120, MAX_DESCRIPCION = 4000;
  const recorta = (texto, max) => (texto.length <= max ? texto : texto.slice(0, max - 1).trimEnd() + '…');
  MONITOR.marca = (juego, tramo) => `[monitor ${juego}/${tramo}]`;
  const cifra = (nombre, v) => (v == null ? null : `- ${nombre}: ${typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(2).replace('.', ',') : v}`);

  // Las líneas de cifras de una fila de tramo (las que existan)
  const lineasCifras = fila => {
    const m = fila.medidas;
    return [
      cifra('Intentos', fila.intentos), cifra('Ganados', fila.ganados), cifra('Perdidos', fila.perdidos), cifra('Abandonados', fila.abandonados),
      cifra('Primeros intentos', fila.primeros), cifra('Primeros ganados', fila.primeros_ganados),
      m && cifra('Gana a la primera', `${MONITOR.pct(m.tasa)} %`), m && cifra('Lo deja a medias', `${MONITOR.pct(m.abandono)} %`),
      m && m.pagando != null && cifra('Gana pagando toques', `${MONITOR.pct(m.pagando)} %`),
      m && cifra('Margen medio al ganar', m.margen), cifra('Segundos de media', fila.segundos_media && Math.round(fila.segundos_media)),
      cifra('Toques que sobran al ganar (media)', fila.sobran_media), cifra('Pops que quedan al perder (media)', fila.quedan_media),
    ].filter(Boolean);
  };

  // fila: un tramo de MONITOR.resumen (tramo, color, motivo, cifras) o, sin `tramo`, el veredicto de fallos del juego → { titulo, descripcion }
  MONITOR.textoTarea = (juego, fila) => {
    const tramo = fila.tramo ?? 'fallos';
    const titulo = recorta(`${MONITOR.marca(juego, tramo)} ${juego} ${tramo}: ${fila.motivo}`, MAX_TITULO);
    const descripcion = [
      `Lo ha marcado la monitorización de jugadores (ADR 289).`, '',
      `Juego: ${juego}`, `Tramo: ${tramo}`, `Color: ${fila.color}`, `Motivo: ${fila.motivo}`, '', ...lineasCifras(fila),
      '', 'A refinar: qué cambiar para que deje de salir en este color, y cómo comprobarlo.',
    ].join('\n');
    return { titulo, descripcion: recorta(descripcion, MAX_DESCRIPCION) };
  };

  // La primera tarea no hecha cuyo título lleva la marca de ese juego/tramo, o null
  MONITOR.tareaAbierta = (tareas, juego, tramo) => {
    const marca = MONITOR.marca(juego, tramo);
    return (tareas || []).find(t => t.estado !== 'hecho' && String(t.titulo).includes(marca)) || null;
  };
}
