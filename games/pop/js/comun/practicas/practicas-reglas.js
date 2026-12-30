// Fans of Pop · LAS PRÁCTICAS GUIADAS, LAS REGLAS (dominio puro; tarea 809, ADR 402). Una práctica guiada es un tablero pequeño con la manita de Lola:
// la primera vez que entras en un nivel donde aparece una mecánica nueva, Lola te la enseña en 3 o 4 toques y luego entras en el nivel de verdad.
// Aquí solo están las cuentas: cuándo sale una práctica (por los récords que ya tienes, sin guardar nada más que cuántas veces se vio), la
// forma del nivel de práctica y el avance toque a toque. Sin reloj, azar, SAVE ni dibujo. La tabla de prácticas es de js/comun/practicas/practicas-datos.js
// y quien las lanza en el juego, js/comun/practicas/practica-juego.js. Forma de una práctica (ver el documento de la Guía de Pop):
//   { id, pagina, titulo, enlaces: [{ mundo, l, difs }], desde?: { mundo, l, difs }, unaVez?, tipos?, tablero, pasos: [{ casilla, frase }], final }
// · enlaces: los niveles de la mecánica (mundo desde 0, nivel desde 1, dificultades 0 fácil, 1 difícil, 2 pesadilla). Sale mientras no hayas ganado ninguno.
// · desde + unaVez: la regla especial de la práctica de combos: en cualquier nivel normal desde ese punto y solo la primera vez.
// · tipos: los tipos de nivel en que puede salir (por defecto, solo 'normal': ni jefe, ni duelo, ni Nim, ni tutorial). Las de la tabla final del ADR 402 piden
//   también 'tutorial': el generador marca como tutorial el nivel 1 fácil de cada mundo (js/comun/mundos/regiones/limite.js) y justo ahí aparece la mecánica.
'use strict';
const PP_PRACTICAS_R = (() => {
  const PREFIJO = Object.freeze(['', 'd', 'p']);   // como ppPrefijo (js/comun/mundos/niveles.js): la clave de SAVE.mejor
  const SIN = Object.freeze({ sale: false, saltar: false });
  const TIPOS = Object.freeze(['normal']);
  const tipoDe = d => (d.nim ? 'nim' : d.jefe ? 'jefe' : d.tutorial || d.practica ? 'tutorial' : 'normal');
  const difDe = d => (d.lo || d.dif === 2 ? 2 : d.dif ? 1 : 0);
  // el nivel que se va a abrir, como lo lee la práctica: { mundo, l, dif, tipo }; null si no hay nivel
  const entradaDe = d => (d ? Object.freeze({ mundo: d.mundo, l: d.l, dif: difDe(d), tipo: tipoDe(d) }) : null);
  const desdeAlcanza = (a, e) => a.difs.includes(e.dif) && (e.mundo > a.mundo || (e.mundo === a.mundo && e.l >= a.l));
  const enlazado = (p, e) => (p.desde ? desdeAlcanza(p.desde, e) : p.enlaces.some(n => n.mundo === e.mundo && n.l === e.l && n.difs.includes(e.dif)));
  // ¿has ganado algún nivel enlazado, en cualquier dificultad? Lo dicen los récords (`mejor`, clave de ppClaveNivel) y `inicio(mundo)`, el primer nivel global del mundo
  const ganado = (p, ctx) => p.enlaces.some(n => n.difs.some(df => (ctx.mejor || {})[PREFIJO[df] + (ctx.inicio(n.mundo) + n.l - 1)] > 0));
  // ¿sale la práctica `p` al entrar en `e`? ctx: { mejor, vistas, consejos, inicio }. `saltar`: desde la segunda vez se puede saltar
  function sale(p, e, ctx) {
    if (!e || !(p.tipos || TIPOS).includes(e.tipo) || !ctx.consejos || !enlazado(p, e)) return SIN;
    if (p.unaVez ? ctx.vistas >= 1 : ganado(p, ctx)) return SIN;
    return Object.freeze({ sale: true, saltar: ctx.vistas >= 1 });
  }
  // el primer nivel de la práctica (para abrirla a mano desde el panel DEV)
  function primerNivel(p) {
    const n = p.desde || p.enlaces[0];
    return Object.freeze({ mundo: n.mundo, l: n.l, dif: n.difs[0] });
  }
  // el nivel de la práctica: el tablero literal, sin amigos atrapados y con toques de sobra (no se puede perder). g 0 y mundo 0: no cuesta corazón ni enseña las ayudas.
  // `fondo`: el dibujo de fondo del mundo del nivel al que lleva (tarea 902; ppFondoDeNivel lo pinta en vez del Jardín); sin él, el del mundo 0
  function nivelDe(p, fondo = null) {
    const t = p.tablero;
    const lo = t.lo ? { dif: 2, lo: true, reg: t.reg || null } : {};   // pesadilla: el «Lights Out» del motor (ppTocaLO), con la regla de su mundo; su `opt` son los toques de la práctica
    return { g: 0, mundo: 0, l: 0, lado: t.lado, mask: Uint8Array.from(t.mask), need: [...t.need], esp: t.esp ? Uint8Array.from(t.esp) : null, opt: t.lo ? p.pasos.map(s => s.casilla) : [],
      limite: t.limite, amigos: 0, tutorial: true, practica: true, ...(p.ayuda ? { ayuda: p.ayuda } : {}), ...(t.nim ? { nim: { rival: 'ceo', fallo: 0, ...(t.regla ? { regla: t.regla, vista: Infinity } : {}) } } : {}), ...(fondo ? { fondo } : {}), ...lo };
  }
  // si el nivel al que lleva se juega deslizando ('tramo'), la práctica también: la misma (id), con su tablero, pasos y frases de `tramo`
  const variante = (p, regla) => (regla === 'tramo' && p.tramo ? Object.freeze({ ...p, ...p.tramo }) : p);
  // las burbujas por las que hay que deslizar tras `hechos` pasos (null: este paso no es de deslizar)
  const desliza = (pasos, hechos) => (hechos < pasos.length ? pasos[hechos].desliza ?? null : null);
  // ¿vale soltar estas? Justo las del paso, ni más ni menos
  const vale = (pasos, hechos, celdas) => { const d = desliza(pasos, hechos); return !!d && d.length === celdas.length && d.every(i => celdas.includes(i)); };
  // la casilla que marca la manita tras `hechos` pasos (null: ya se han hecho todos, o toca pulsar un botón)
  const marca = (pasos, hechos) => (hechos < pasos.length ? pasos[hechos].casilla ?? desliza(pasos, hechos)?.[0] ?? null : null);
  // el botón que toca pulsar (las prácticas de las ayudas, practicas-ayudas.js), o null
  const boton = (pasos, hechos) => (hechos < pasos.length ? pasos[hechos].boton ?? null : null);
  // solo vale tocar la casilla de la manita (o las del paso de deslizar; así los pasos, el combo y lo que dice Lola no se descuadran); acabados los pasos, ya no vale ninguna
  const bloquea = (pasos, hechos, i) => (desliza(pasos, hechos) ? !desliza(pasos, hechos).includes(i) : marca(pasos, hechos) === null || i !== marca(pasos, hechos));
  // las monedas de un paso: solo las prácticas que lo dicen (`monedas`, la de combos) pagan algo
  const monedasDe = (p, combo) => (p.monedas ? p.monedas(combo) : 0);
  return Object.freeze({ PREFIJO, entradaDe, sale, primerNivel, nivelDe, variante, desliza, vale, marca, boton, bloquea, monedasDe });
})();
