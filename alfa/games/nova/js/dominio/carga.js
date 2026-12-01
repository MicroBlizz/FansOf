// Fans Of Nova · NV.Carga: reglas puras de la pantalla de carga de misión (briefing y precocinado del modo 3D, ADR 255), sin DOM ni reloj propio.
// Reparte el precocinado en trozos con presupuesto de milisegundos por fotograma, dice la fase de la pantalla (carga, lista, cierra) y elige el consejo.
'use strict';
NV.Carga = (() => {
  const T = Object.freeze({ trozoMs: 8, minimo2dMs: 1200, autoMs: 2500, esperaPngMs: 4000 });   // por fotograma, a lo menos en pantalla sin cocinar, espera para cerrarse sola con todo listo y, a lo más, a los PNG que aún no habían llegado

  // Un trozo de la tarea { paso(), terminada() }: llama a paso() hasta gastar `presupuesto` ms del reloj() o acabar. Siempre hace uno si queda trabajo (si no, nunca acabaría).
  // Devuelve cuántos pasos hizo.
  function trozo(tarea, reloj, presupuesto) {
    const ini = reloj();
    let n = 0;
    while (!tarea.terminada()) {
      tarea.paso(); n++;
      if (reloj() - ini >= presupuesto) break;
    }
    return n;
  }
  // La fracción hecha (0 a 1); sin trabajo, completa
  const progreso = (hechos, total) => (total > 0 ? Math.max(0, Math.min(1, hechos / total)) : 1);
  // La fase de la pantalla. c = { cocina, terminada, ms (desde que salió), desdeLista (ms desde que quedó lista) }
  //   'carga'  = trabajando (o, sin cocinar, enseñando un momento el briefing): no se puede cerrar
  //   'lista'  = ya se puede empezar con un toque
  //   'cierra' = lleva `autoMs` lista: se cierra sola
  function fase(c) {
    const minimo = c.cocina ? 0 : T.minimo2dMs;
    if (!c.terminada || c.ms < minimo) return 'carga';
    return c.desdeLista >= T.autoMs ? 'cierra' : 'lista';
  }
  // El consejo que toca: la lista rota con la semilla (las misiones que llevas); lista vacía, ''
  function consejo(lista, semilla) {
    if (!Array.isArray(lista) || !lista.length) return '';
    const s = Number.isFinite(semilla) ? Math.floor(Math.abs(semilla)) : 0;
    return lista[s % lista.length];
  }

  return { T, trozo, progreso, fase, consejo };
})();
