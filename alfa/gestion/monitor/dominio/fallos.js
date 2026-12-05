// Fans Of · /gestion · MONITOR · dominio · FALLOS: el veredicto de errores y de «raros» de UN juego. Errores: los de la versión más nueva el día que se vio por primera vez, frente a la media diaria
// de los 7 días anteriores. Raros: los vistos en los últimos 7 días. «ahora» entra por parámetro (fecha, milisegundos o texto ISO); aquí no hay reloj.
'use strict';
{
  const R = MONITOR.REGLAS;
  const DIA = 864e5;
  const dia = x => new Date(x).toISOString().slice(0, 10);
  const suma = filas => filas.reduce((s, f) => s + f.veces, 0);
  const verde = motivo => ({ color: 'verde', motivo });

  // La versión más nueva de un juego: la de `primero` más reciente (a igual fecha, la de número mayor)
  MONITOR.versionNueva = versiones => versiones.reduce((a, v) => {
    if (!a) return v;
    return (dia(v.primero) > dia(a.primero) || (dia(v.primero) === dia(a.primero) && MONITOR.compararNatural(v.version, a.version) > 0)) ? v : a;
  }, null);

  const ratioTexto = r => `×${r.toFixed(1).replace('.', ',')}`;
  const sinDatos = 'Sin errores nuevos';
  const nivelErrores = (veces, r) => {
    if (veces >= R.ERRORES_MINIMOS_ROJO && r >= R.ERRORES_ROJO) return 'rojo';
    return veces >= R.ERRORES_MINIMOS_AMBAR && r >= R.ERRORES_AMBAR ? 'ambar' : 'verde';
  };

  // errores y versiones de UN juego → { color, motivo, veces, media }
  MONITOR.veredictoErrores = (errores, versiones) => {
    const nueva = MONITOR.versionNueva(versiones);
    if (!nueva) return verde(sinDatos);
    const d = dia(nueva.primero);
    const antes = Array.from({ length: R.DIAS_BASE }, (_, i) => dia(Date.parse(d) - (i + 1) * DIA));
    const veces = suma(errores.filter(e => e.version === nueva.version && e.dia === d));
    const media = suma(errores.filter(e => antes.includes(e.dia))) / R.DIAS_BASE;
    const ratio = media > 0 ? veces / media : (veces > 0 ? Infinity : 0);
    const color = nivelErrores(veces, ratio);
    if (color === 'verde') return { ...verde(sinDatos), veces, media };
    const tipo = Number.isFinite(ratio) ? `Errores ${ratioTexto(ratio)}` : `${veces} errores, ninguno antes,`;
    return { color, motivo: `${tipo} desde la versión ${nueva.version}`, veces, media };
  };

  // raros de UN juego (agrupados) + «ahora» → { color, motivo, veces }
  MONITOR.veredictoRaros = (raros, ahora) => {
    const desde = dia(new Date(ahora).getTime() - R.RAROS_DIAS * DIA);
    const recientes = raros.filter(r => dia(r.ultimo) >= desde);
    const veces = suma(recientes);
    if (!veces) return { ...verde('Ningún raro en la última semana'), veces };
    const nombres = [...new Set([...recientes].sort((a, b) => b.veces - a.veces).map(r => r.nombre))].slice(0, 3).join(', ');
    return { color: veces >= R.RAROS_ROJO ? 'rojo' : 'ambar', motivo: `${veces} ${veces === 1 ? 'raro' : 'raros'}: ${nombres}`, veces };
  };

  // Los dos juntos: el peor manda (a igual color, los errores)
  MONITOR.fallosJuego = (datos, ahora) => {
    const errores = MONITOR.veredictoErrores(datos.errores, datos.versiones);
    const raros = MONITOR.veredictoRaros(datos.raros, ahora);
    const gana = MONITOR.peorColor([raros.color, errores.color]) === errores.color ? errores : raros;
    return { color: gana.color, motivo: gana.motivo, errores, raros };
  };
}
