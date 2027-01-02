// Fans of Pop · MEDIR Y RESOLVER una mecánica de mundo (tarea 1012; las reglas, en mecanicas.js). Aquí el orden de los toques cuenta, así que no vale
// ppOptimo: `plan` es la jugadora que siempre elige lo que más revienta (para la pista y los compañeros) y `mide` pone el mínimo y el límite con las partidas de quien juega normal. Lógica pura: el azar llega de fuera.
'use strict';
const PP_MEC_MEDIR = (() => {
  const TOPE = 200, TIRADAS = 30, DESPISTE = 0.25;
  const golpes = falta => falta.reduce((a, v) => a + v, 0);
  // las jugadas que hacen algo: casillas que revientan, las 4 pegadas a la bola y, con té, las filas
  function jugadas(n, mask, esp, falta, e) {
    const v = [];
    for (let i = 0; i < n * n; i++) {
      if (!mask[i] || i === PP_MEC.objeto(e) || (e.cartas && e.cartas[i]) || !PP_MEC.tocable(e, falta, i)) continue;   // (una carta se gira, no revienta)
      const dir = PP_MEC.direccion(n, mask, e, i);
      if ((dir ? PP_MEC.camino(n, mask, e, dir).celdas : PP_MEC.alcanza(e, falta, PP_MEC.efecto(n, mask, esp, e, falta, i))).some(j => falta[j] > 0)) v.push(i);
    }
    if (e.tipo === 'tetera' && e.te >= PP_MEC.TE_CHORRO) for (let y = 0; y < n; y++) if (PP_MEC.fila(n, mask, y).some(j => falta[j] > 0)) v.push(-1 - y);
    return v;
  }
  function prueba(n, mask, p, i) {
    const falta = p.falta.slice(), esp = p.esp && p.esp.slice(), e = PP_MEC.copia(p.e), r = PP_MEC.juega(n, mask, esp, falta, e, i);
    return { falta, esp, e, pago: p.pago + (r.gasta ? 1 : 0), plan: p.plan.concat(i), queda: golpes(falta) };
  }
  // (sin el poder armado de la horda ni el toque suelto del espejo: se mide sin ayudas, y con ellos un toque puede no valer)
  const inicio = (falta, esp, e) => ({ falta: Array.from(falta), esp: esp ? Array.from(esp) : null, e: { ...PP_MEC.copia(e), poder: null, suelto: false }, pago: 0, plan: [], queda: golpes(falta) });
  // con la torre sin colocar, lo primero es ponerla: donde más tiene a tiro o, con `az`, donde caiga
  const opciones = (n, mask, p, az) => (p.e.torre === -1 ? [PP_MEC_TC.sitio(n, mask, p.esp, p.falta, az)] : jugadas(n, mask, p.esp, p.falta, p.e));
  // hasta vaciar el tablero eligiendo cada vez lo que más quita (un chorro de té es gratis: va delante en los empates); con `az`, a veces se despista
  function plan(n, mask, esp, falta, e, az = null) {
    let p = inicio(falta, esp, e);
    while (p.queda > 0 && p.plan.length < TOPE) {
      const hijos = opciones(n, mask, p, az).map(i => prueba(n, mask, p, i));
      if (!hijos.length) break;
      const orden = h => h.queda - (h.e.quieta || 0) + (h.pago > p.pago ? 0 : -1);   // (la serpiente aturdida no vuelve a inflar: cuenta a favor)
      if (az && p.e.torre !== -1 && az() < DESPISTE) p = hijos[Math.floor(az() * hijos.length)];
      else {
        const mejor = Math.min(...hijos.map(orden)), v = hijos.filter(h => orden(h) === mejor);
        p = v[az ? Math.floor(az() * v.length) : 0];
      }
    }
    return { toques: p.plan, pago: p.pago };
  }
  // como ppMide (regiones/limite.js) para un tablero `t` con `t.mec`: { opt, minimo, limite, pasa }. El mínimo de las estrellas es la mejor partida de las
  // probadas (una que se puede jugar de verdad) y el límite, el que deja pasar a quien juega normal según la curva del nivel
  function mide(t) {
    const { n, mk, need, esp, az, g, dif, l } = t, e = PP_MEC.nueva(n, mk, t.mec);
    const partidas = Array.from({ length: TIRADAS }, () => plan(n, mk, esp, need, e, az));
    const guia = plan(n, mk, esp, need, e), mejor = [guia, ...partidas].reduce((a, b) => (b.pago < a.pago ? b : a));
    const tiradas = partidas.map(p => p.pago), pasaCon = lim => tiradas.filter(x => x <= lim).length / tiradas.length;
    const sobra = l <= 2 && !dif ? 8 : l <= 5 && !dif ? 4 : dif ? 1 : 2;
    // con la torre, además, se gana siguiendo la pista sin ella, la pongas donde la pongas (y 2 de margen: la pista no siempre la repite igual)
    const sinTorre = e.torre === -1 ? plan(n, mk, esp, need, { ...e, torre: -2 }).pago + 2 : 0;
    // con la serpiente, además, siguiendo la pista (la jugadora sin despistes) siempre se gana
    const limite = Math.max(ppLimiteCercano(tiradas, ppObjetivo(g, dif), pasaCon), mejor.pago + sobra, e.ruta ? guia.pago : 0, sinTorre);
    return { opt: mejor.toques, minimo: mejor.pago, limite, pasa: pasaCon(limite) };
  }
  return { jugadas, plan, mide };
})();
