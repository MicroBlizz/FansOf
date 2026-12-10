// Fans of Pop · PANTALLA DE VICTORIA, las reglas sin dibujo (Pepins, 19-11-2026: «he visto esta y es mucho mejor que la nuestra»):
// la nota según las estrellas, las casillas de datos del nivel (toques, mínimo, tiempo, intento), la frase de debajo y la cuenta de
// las monedas que suben. Sin reloj, azar, SAVE ni DOM: todo entra por parámetro. La pantalla está en js/comun/victoria/pantalla-victoria.js.
'use strict';
// Los fondos de cada nota: arriba (c1), abajo (c2), el panel y si va en degradado de arriba abajo (lineal) o en círculo
const pvFondo = (nombre, c1, c2, panel, lineal = false, tinta = null) => Object.freeze({ nombre, c1, c2, panel, lineal, tinta });
const PP_VIC_FONDOS = Object.freeze([
  // sin toques: tonos fríos (Pepins, 19-11-2026, boceto de la 2.ª vuelta: «derrota en tonos fríos»; antes melocotón, casi naranja)
  Object.freeze([pvFondo('hielo', '#e3f3ff', '#6fa6dc', 'rgba(30, 80, 150, 0.36)'), pvFondo('turquesa-frio', '#dcfaf6', '#5fb8c8', 'rgba(15, 90, 110, 0.36)')]),
  Object.freeze([pvFondo('cielo-suave', '#d6f0ff', '#7cbdf0', 'rgba(20, 80, 160, 0.34)'), pvFondo('menta-suave', '#d9fbe9', '#7fd6b4', 'rgba(10, 110, 90, 0.34)'),
    pvFondo('crema-rosa', '#fff4dc', '#ffb8d8', 'rgba(180, 60, 110, 0.32)', true)]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff7cbc', 'rgba(196, 40, 120, 0.38)'), pvFondo('cielo', '#b8e6ff', '#4b9fe6', 'rgba(15, 70, 160, 0.38)'),
    pvFondo('menta', '#c8fae1', '#3dbf98', 'rgba(10, 110, 90, 0.38)')]),
  Object.freeze([pvFondo('rosa-pop', '#ffd7ec', '#ff6eb5', 'rgba(196, 40, 120, 0.38)'), pvFondo('azul-cielo', '#8cd7ff', '#1e64c8', 'rgba(10, 60, 150, 0.40)'),
    pvFondo('rosa-azul', '#ffbee1', '#78beff', 'rgba(255, 255, 255, 0.36)', true), pvFondo('menta', '#c8fae1', '#28b48c', 'rgba(10, 110, 90, 0.38)')]),
]);
// El fondo propio de un mundo (por su PP_MUNDOS[m].fondo), que manda sobre el del azar al ganar: el Espacio, un cielo de noche a juego
// con su marco azul oscuro (tarea 467, Pepins 30-11-2026: «el marquito espacial no concuerda con nada y todo rosa el fondo»)
// Los demás mundos (tarea 475, Pepins 30-11-2026: los marcos «no combinan con nada»): un fondo claro que acaba en el color de su marco
// (PP_VIC_MARCOS, js/comun/victoria/victoria-marco.js), el panel blanco translúcido y, como sobre él no se lee el blanco, la `tinta` oscura del mundo
// para la frase y las monedas. Ni naranja ni lila.
const PP_VIC_PANEL_CLARO = 'rgba(255, 255, 255, 0.55)';
const pvFondoMundo = (nombre, c1, c2, tinta) => pvFondo(nombre, c1, c2, PP_VIC_PANEL_CLARO, false, tinta);
const PP_VIC_FONDO_MUNDO = Object.freeze({
  'fondo-jardin': pvFondoMundo('jardin', '#f1ffe6', '#7bd88f', '#2f7a43'),
  'fondo-pasteleria': pvFondoMundo('pasteleria', '#fff3f8', '#ff8fc0', '#b03a78'),
  'fondo-heladeria': pvFondoMundo('heladeria', '#f0fffc', '#8fe3d8', '#23796e'),
  'fondo-playa': pvFondoMundo('playa', '#f0fdff', '#4fd1e8', '#14708a'),
  'fondo-feria': pvFondoMundo('feria', '#fffbe6', '#ffd04d', '#8a5f00'),
  'fondo-nubes': pvFondoMundo('nubes', '#f5fbff', '#9fd4ff', '#2c6aa8'),
  'fondo-bosque': pvFondoMundo('bosque', '#f3ffe6', '#8ccf6a', '#3a6e22'),
  'fondo-mar': pvFondoMundo('mar', '#eef9ff', '#4fb8f0', '#17558f'),
  'fondo-sakura': pvFondoMundo('sakura', '#fff3f8', '#ffb0cf', '#a8436e'),
  'fondo-espacio': pvFondo('noche', '#6f9bff', '#16236e', 'rgba(15, 25, 90, 0.42)'),
});
const PP_VICTORIA = Object.freeze({
  // la palabra grande de arriba: 3 estrellas, perfecto; 2, genial; 1, superado
  nota(estrellas) { return estrellas >= 3 ? 'perfecto' : estrellas === 2 ? 'genial' : 'superado'; },
  // segundos como 0:08 o 12:40 (nunca negativo ni con decimales)
  reloj(seg) {
    const s = Math.max(0, Math.floor(Number(seg) || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  // Las casillas de datos. `r` = { duelo, toques, minimo, piensa, porEstrella, seg, intento }. En un duelo no hay toques ni mínimo: sale lo que has
  // pensado en tus turnos (`piensa`, lo que ha bajado la barra de estrellas; tarea 798).
  datos(r) {
    const propias = r.duelo ? [['piensa', PP_VICTORIA.reloj(r.piensa)]] : [['toques', String(r.toques)], ['minimo', String(r.minimo)]];
    const todas = propias.concat([['tiempo', PP_VICTORIA.reloj(r.seg)], ['intento', String(Math.max(1, r.intento || 1))]]);
    return Object.freeze(todas.map(([clave, valor]) => Object.freeze({ clave, valor })));
  },
  // La frase de debajo de las casillas: el piropo si lo has bordado, o qué hace falta para las 3 estrellas
  frase(r) {
    if (r.duelo) return Object.freeze((r.piensa || 0) < r.porEstrella ? { clave: 'rapido' } : { clave: 'enMenos', t: PP_VICTORIA.reloj(r.porEstrella) });
    return Object.freeze(r.toques <= r.minimo ? { clave: 'minimo' } : { clave: 'faltan', n: r.minimo });
  },
  // Cuánta fiesta lleva cada nota: trocitos de confeti y destellos alrededor de las estrellas (Pepins, 19-11-2026: «que sea una
  // fiesta conseguir 3 estrellas»; «más fiesta», 19-11). `oleadas`: cuántas tandas de confeti caen. Con 0 estrellas (sin toques) no hay fiesta: solo unas burbujitas tranquilas.
  fiesta(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return Object.freeze([{ confeti: 0, oleadas: 0, brillos: 0, burbujas: 6 }, { confeti: 0, oleadas: 0, brillos: 3, burbujas: 6 }, { confeti: 24, oleadas: 1, brillos: 6, burbujas: 0 },
      { confeti: 70, oleadas: 3, brillos: 16, burbujas: 0 }][n]);
  },
  // Lo que llevas hecho al quedarte sin toques: burbujas explotadas de las que había (para la barra de «¡Casi!»)
  progreso(quedan, total) {
    const t = Math.max(0, Math.floor(total || 0)), q = Math.min(t, Math.max(0, Math.floor(quedan || 0)));
    return Object.freeze({ hechas: t - q, total: t, pct: t ? Math.round((t - q) * 100 / t) : 0 });
  },
  // Las estrellas en texto para compartir el resultado: ★ ganadas y ☆ las que faltan
  estrellasTexto(estrellas) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0)));
    return '★'.repeat(n) + '☆'.repeat(3 - n);
  },
  // El fondo de la pantalla: al azar entre los colores de su nota (Pepins, 19-11-2026: «al azar, pero distinto por nota»; nada de
  // naranja ni lila). `azar` es un número de 0 a 1 que pone la pantalla; aquí no se tira ningún dado. `mundo`: el fondo del mundo del
  // nivel (PP_MUNDOS[m].fondo); si tiene fondo propio (PP_VIC_FONDO_MUNDO) y se ha ganado, ese. Sin toques, siempre los fríos.
  // `pintados`: si se ven los marcos pintados (siempre en el juego); los fondos claros (con tinta) se hicieron para ellos y sin ellos no salen.
  fondo(estrellas, azar, mundo, pintados = true) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(estrellas) || 0))), lista = PP_VIC_FONDOS[n];
    const propio = n > 0 && Object.hasOwn(PP_VIC_FONDO_MUNDO, mundo) ? PP_VIC_FONDO_MUNDO[mundo] : null;
    if (propio && (pintados || !propio.tinta)) return propio;
    const k = Math.min(lista.length - 1, Math.max(0, Math.floor((Number(azar) || 0) * lista.length)));
    return lista[k];
  },
  // La fiesta de toques sobrantes (Pepins, 19-11-2026, como el «Sugar Crush»): cuántos toques te sobran y cuántas monedas dan.
  // `cfg` = { porToque, tope } (PP_CFG.sobrantes, js/comun/partida/ajustes.js). Las monedas no pasan del tope, pero la fiesta hace pop con todos.
  sobrantes(limite, toques, cfg) {
    const n = Math.max(0, Math.floor(Number(limite) || 0) - Math.max(0, Math.floor(Number(toques) || 0)));
    const por = Math.max(0, Math.floor(Number(cfg && cfg.porToque) || 0)), tope = Math.max(0, Math.floor(Number(cfg && cfg.tope) || 0));
    return Object.freeze({ toques: n, monedas: Math.min(tope, n * por) });
  },
  // Las monedas que suben de 0 a `total`: lo que se ve con `k` de 0 (empieza) a 1 (acaba); frena al final y siempre acaba en el total
  cuenta(total, k) {
    const f = Math.min(1, Math.max(0, k));
    return Math.round(total * (1 - (1 - f) * (1 - f) * (1 - f)));
  },
});
