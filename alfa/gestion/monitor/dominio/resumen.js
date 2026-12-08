// Fans Of · /gestion · MONITOR · dominio · RESUMEN: una fila por juego con el peor color de dificultad y el de fallos por separado, y debajo los tramos del juego en orden natural.
// Una misma pareja juego/tramo puede venir en varias filas del servidor (alfa y no alfa): aquí se suman antes de opinar.
'use strict';
{
  const media = (filas, campo, peso) => {
    const pesos = filas.reduce((s, f) => s + (f[campo] == null ? 0 : f[peso]), 0);
    return pesos ? filas.reduce((s, f) => s + (f[campo] == null ? 0 : f[campo] * f[peso]), 0) / pesos : null;
  };
  const CONTADORES = ['intentos', 'ganados', 'perdidos', 'abandonados', 'primeros', 'primeros_ganados', 'sobran_n', 'quedan_n'];

  // Varias filas del mismo tramo → una
  MONITOR.juntarTramo = filas => {
    const t = { juego: filas[0].juego, tramo: filas[0].tramo };
    for (const c of CONTADORES) t[c] = filas.reduce((s, f) => s + (f[c] || 0), 0);
    t.pagados = filas.some(f => f.pagados != null) ? filas.reduce((s, f) => s + (f.pagados || 0), 0) : null;   // null: el servidor aún no lo manda (antes del SQL 266)
    t.segundos_media = media(filas, 'segundos_media', 'intentos');
    t.margen_media = media(filas, 'margen_media', 'ganados');
    t.sobran_media = media(filas, 'sobran_media', 'sobran_n');    // toques que sobran al ganar (SQL 265; pesa por los intentos que lo mandaron)
    t.quedan_media = media(filas, 'quedan_media', 'quedan_n');    // burbujas que quedan al perder (SQL 265)
    t.ultimo = filas.map(f => f.ultimo).filter(Boolean).sort().pop() || null;
    return t;
  };

  const agrupar = (filas, clave) => filas.reduce((m, f) => m.set(clave(f), [...(m.get(clave(f)) || []), f]), new Map());
  const deJuego = (lista, juego) => (lista || []).filter(f => f.juego === juego);

  // Los tramos de UN juego, ya juntos, con su veredicto (dificultad y caída; manda el peor) y en orden natural
  MONITOR.tramosDeJuego = filas => {
    const juntos = [...agrupar(filas, f => f.tramo).values()].map(MONITOR.juntarTramo);
    const caidas = MONITOR.caida(juntos);
    return juntos.sort((a, b) => MONITOR.compararTramos(a.tramo, b.tramo)).map(t => {
      const dif = MONITOR.dificultad(t);
      const caida = caidas[t.tramo] || null;
      const gana = caida && MONITOR.peorColor([dif.color, caida.color]) === caida.color && caida.color !== dif.color ? caida : dif;
      return { ...t, color: gana.color, motivo: gana.motivo, medidas: dif.medidas, caida };
    });
  };

  // Resumen de un juego: el tramo que da el peor color manda en el motivo
  const filaJuego = (juego, datos, ahora) => {
    const tramos = MONITOR.tramosDeJuego(deJuego(datos.tramos, juego));
    const peor = tramos.find(t => t.color === MONITOR.peorColor(tramos.map(x => x.color)));
    const fallos = MONITOR.fallosJuego({ errores: deJuego(datos.errores, juego), versiones: deJuego(datos.versiones, juego), raros: deJuego(datos.raros, juego) }, ahora);
    return {
      juego, tramos, fallos,
      dificultad: peor ? { color: peor.color, motivo: peor.motivo, tramo: peor.tramo } : { color: 'gris', motivo: 'Sin intentos en el periodo', tramo: null },
      intentos: tramos.reduce((s, t) => s + t.intentos, 0),
    };
  };

  // datos = lo que devuelve gestion_monitor; ahora = la fecha de hoy (entra de fuera). Un juego por fila, por orden alfabético.
  MONITOR.resumen = (datos, ahora) => {
    const juegos = new Set(['tramos', 'raros', 'errores', 'versiones'].flatMap(k => (datos[k] || []).map(f => f.juego)));
    return [...juegos].sort(MONITOR.compararNatural).map(j => filaJuego(j, datos, ahora));
  };
}
