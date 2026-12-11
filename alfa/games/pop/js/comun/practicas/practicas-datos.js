// Fans of Pop · LAS PRÁCTICAS GUIADAS, LA TABLA (solo datos; tarea 809, ADR 402). Una entrada por práctica; añadir una es añadir su entrada aquí,
// su inglés en idioma/en-practicas.js y su guion de prueba en tests/pop/comun/practicas/ (cómo: docs/guia/juegos/pop/practicas-guiadas.md).
// Cada entrada (la forma, en practicas-reglas.js):
// · id: su nombre en SAVE.tuto.practicas (cuántas veces se vio). pagina: la página de la agenda de Lola que queda sabida al verla (js/comun/agenda/agenda-datos.js).
// · titulo: lo que se lee en la cabecera del tablero. conFlag: solo sale con el avance por dificultad encendido (ppAvanceDificultad).
// · tipos: los tipos de nivel en que sale (por defecto, solo normal); el nivel 1 fácil de cada mundo es de tipo tutorial, así que las de la tabla final lo piden.
// · enlaces: los niveles de la mecánica: mundo (desde 0), l (desde 1) y dificultades (0 fácil, 1 difícil, 2 pesadilla).
// · tablero: lado, mask (1 = casilla; admite los bits de túnel), need (golpes que aguanta cada una), esp (tipos de PP_ESP, o null) y limite (toques de sobra).
// · pasos: los toques guiados: la casilla de la manita y lo que dice Lola al marcarla (una frase corta por toque). final: lo que dice al acabar.
// Los textos van en español y pasan por tr() al mostrarse. Se carga tras js/comun/combos/combo-guia-reglas.js, que lleva la entrada de combos.
'use strict';
const PP_PRACTICAS_DATOS = (() => {
  const f = Object.freeze;
  const paso = (casilla, frase) => f({ casilla, frase });
  const enlace = (mundo, l, difs) => f({ mundo, l, difs: f(difs) });
  // la nata (mundo índice 1, la Pastelería): un tablero de 3x3 con una normal suelta y una de nata en la esquina de enfrente. La nata pide dos golpes
  const NATA = f({
    id: 'nata', pagina: 'w2n1', titulo: 'Práctica: la nata', conFlag: true, marcas: f([]), tipos: f(['normal', 'tutorial']),   // el nivel 1 fácil de cada mundo es «tutorial» para el generador
    enlaces: f([enlace(1, 1, [0, 1])]),
    tablero: f({ lado: 3, mask: f([1, 1, 1, 1, 1, 1, 1, 1, 1]), need: f([1, 0, 0, 0, 0, 0, 0, 0, 2]), esp: null, limite: 12 }),
    pasos: f([
      paso(0, '¡Practica! Toca la manita: las normales hacen pop.'),
      paso(8, 'Esta es de nata: el primer golpe solo la agrieta.'),
      paso(8, '¡Otro golpe y pop! La nata necesita dos.'),
    ]),
    final: '¡Muy bien! Ahora, a por la nata del nivel.',
  });
  const lista = f([PP_COMBO_GUIA_R.ENTRADA, NATA]);
  const porId = id => lista.find(p => p.id === id) || null;
  return f({ lista, porId });
})();
