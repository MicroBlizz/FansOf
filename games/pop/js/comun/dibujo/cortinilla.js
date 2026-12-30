// Fans of Pop · CORTINILLA (dominio): cuándo sale la cortinilla de entrada a un nivel con duelo y cómo avanza en el tiempo. Todo son
// funciones puras (sin reloj, azar, SAVE ni dibujo): el dibujo está en pintar-cortinilla.js. ADR 098 (tarea #18, Arkioner, 11-11-2026; ampliada a los difíciles el mismo día).
// ADR 100 (tarea #42, 12-11-2026): ya no acaba sola ni con un toque: se queda puesta hasta que se pulsa el botón ¡A JUGAR!, y entonces sale.
// Tarea #181 (Pepins, 19-11-2026): un toque en cualquier sitio la completa al momento (todo puesto y el botón a la vista) y avanza por
// reloj, no por imágenes: en un móvil lento no pasa de unos 2,6 s.
'use strict';
const PP_CORTINILLA = Object.freeze((() => {
  const ENTRA = [0, 0.32], FIGURAS = [0.22, 0.64], ETIQUETA = [0.45, 0.7], BOTON = [2.3, 2.6];   // el botón sale cuando acaban las viñetas
  const SALIDA = 0.32;   // segundos que tarda en irse una vez pulsado el botón
  const SALTO_MAX = 0.25;   // lo más que avanza de una vez: si la pestaña estuvo oculta, no se salta la entrada de golpe
  const PASOS = [1.09, 1.5, 1.98], PASO_DUR = 0.26, VS = { desde: 0.7, pico: 0.93, asienta: 1.09, escala: 1.35 };
  const tramo = (t, [a, b]) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const lerp = (a, b, k) => a + (b - a) * k;
  // La cortinilla es de los niveles con duelo (los jefes y, en difícil, los niveles difíciles): en Pesadilla siguen la regla del «Lights Out», sin duelo, y no sale
  const salePara = d => !!(d && d.nim && !d.practica);   // la práctica de una ayuda de duelo entra directa (tarea 1005)
  const tipoDe = d => (d.jefe ? 'jefe' : 'duelo');   // el rótulo: «¡NIVEL JEFE!» o «¡DUELO!»
  const rivalDe = d => d.nim.rival;   // 'ceo' o 'ceoespacial'
  // el panel del jefe en el VS con perfiles (tarea #41, ADR 130): no compra nada, lleva siempre lo mismo. Frase y título son suyos
  // (no están en el catálogo del jugador); el resto son ids del catálogo. Un rival desconocido lleva lo del CEO.
  const JEFES = Object.freeze({
    ceo: Object.freeze({ marco: 'estrellas', fondo: 'feria', frase: 'Aquí mando yo.', titulo: 'CEO de MicroBlizz' }),
    ceoespacial: Object.freeze({ marco: 'estrellas', fondo: 'espacio', frase: 'En el espacio nadie oye tu pop.', titulo: 'CEO en órbita' }),
  });
  // el compañero escondido al que se reta por su burbuja arcoíris (tarea #329): no es un jefe, lleva lo suyo
  const ESCONDIDO = Object.freeze({ marco: 'sencillo', fondo: 'jardin', frase: '¡A que no me pillas!', titulo: 'Compañero escondido' });
  // `propio`: un jefe disfrazado de la región 2 (PP_JEFES) trae su frase y su título; su marco y su fondo, los del CEO
  function perfilJefe(rival, escondido = false, propio = null) {
    const j = escondido ? ESCONDIDO : JEFES[rival] || (propio ? { ...JEFES.ceo, frase: propio.frase, titulo: propio.titulo } : JEFES.ceo);
    return Object.freeze({ perfil: Object.freeze({ personaje: rival, marco: j.marco, fondo: j.fondo, frase: 'jefe', titulo: 'jefe', pegatinas: Object.freeze([]), efecto: 'normal', entrada: 'normal' }),
      frase: j.frase, titulo: j.titulo });
  }
  const golpeVs = t => (t < VS.desde ? 0 : t < VS.pico ? lerp(0, VS.escala, (t - VS.desde) / (VS.pico - VS.desde)) : t < VS.asienta ? lerp(VS.escala, 1, (t - VS.pico) / (VS.asienta - VS.pico)) : 1);
  // todo lo que se ve en el segundo t: de 0 (fuera) a 1 (puesto); `vs` es la escala del VS (pasa de 1 al golpearlo).
  // `salida` son los segundos desde que se pulsó el botón (null mientras espera): la cortinilla se queda puesta hasta entonces
  function fotograma(t, salida = null) {
    const fuera = salida === null ? 1 : 1 - tramo(salida, [0, SALIDA]);
    return {
      boton: tramo(t, BOTON) * fuera,
      panel: tramo(t, ENTRA) * fuera, figuras: tramo(t, FIGURAS) * fuera, etiqueta: tramo(t, ETIQUETA) * fuera,
      vs: golpeVs(t) * fuera, pasos: PASOS.map(a => tramo(t, [a, a + PASO_DUR]) * fuera), golpe: t >= VS.pico,
    };
  }
  const puedePulsar = t => t >= BOTON[0];
  const terminada = salida => salida !== null && salida >= SALIDA;
  // el tiempo que avanza con una imagen que tardó `real` segundos (por reloj, con tope) y el instante tras un toque: todo puesto
  const paso = real => Math.min(SALTO_MAX, Math.max(0, real || 0));
  const completa = t => Math.max(t, BOTON[1]);
  return { puedePulsar, salePara, tipoDe, rivalDe, perfilJefe, fotograma, terminada, paso, completa };
})());
