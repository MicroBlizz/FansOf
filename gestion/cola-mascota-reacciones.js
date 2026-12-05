// Fans Of · /gestion: las REACCIONES de Semaforín, el semáforo con ojos (tarea 557). Qué parte de su cuerpo se ha tocado, qué cara y qué gesto
// pone por ello (le duele el ojo, se asusta con la roja, cosquillas en la ámbar, saluda con la verde, choca los cinco, salta si le tocas el palo,
// se enfada si le tocas mucho seguido), qué hace solo cuando nadie le toca y qué comenta de la tarea abierta en el Tablero (sin IA: sus datos).
// Solo cálculo: el reloj (`ahora` en ms) y el azar (`azar()` de 0 a 1) llegan de fuera; sin DOM. Lo dibuja cola-mascota-dibujo.js.
'use strict';
const COLA_MASCOTA_REACCIONES = (() => {
  const HARTO_TOQUES = 6, HARTO_MS = 3000;   // seis toques en tres segundos: se enfada y se cruza de brazos
  const DIAS_PARADA = 5;                     // como en cola-mascota-frases.js: más días sin tocar es «parada»
  const FRASES = {
    ojos: ['¡Ay! En el ojo no, que no tengo seguro médico.', '¡Mi ojo! Eso lo hace IAhorro y luego dice que fue sin querer.'],
    rojo: ['¡Eh! La roja es seria, no se toca.', '¡Quieto! Con esa luz se para hasta el CEO.'],
    ambar: ['¡Jajaja! ¡Ahí tengo cosquillas!', '¡Para, para! Que se me funde la bombilla de risa.'],
    verde: ['¡Verde! Pasa, pasa, que hoy estoy generoso.', '¡Hola! Me alegra que vengas a verme.'],
    manos: ['¡Choca esos cinco!', '¡Bien! Equipo Fans Of.'],
    palo: ['¡Uy! El pie no, que me lo acabo de pulir.', '¡Oye! Que soy un semáforo, no un balón.'],
    harto: ['Vale ya. Me voy a quejar a Recursos Humanos de Microblizz.', 'Un toque más y me pongo en rojo para siempre.'],
    despierta: ['¡Eh! ¿Qué? Ah, nada. Yoshi sigue apagado. Me vuelvo a dormir.'],
    discoteca: ['¡Verde, ámbar, rojo! Has encontrado el modo discoteca.'],
    voltereta: ['¡Hop! Diez años de gimnasia semafórica.'],
    confeti: ['¡Tarea terminada! ¡Confeti para todos!', '¡Una menos! Que suene la música.'],
    // la boca (Pepins, 05-12): cinta americana que lo calla hasta que se la quitas; con ella puesta solo dice «mmmf»
    cinta: ['¡Mmmf!'],
    sincinta: ['¡Ay! Eso tira. ¿Por dónde iba?', '¡Libre! Que conste que me he portado bien.'],
    tapado: ['Mmmf. Mmmf mmf.', '¡Mmf mmmf!', 'Mmmmf…'],
  };
  // cara, gesto (pose de las manos) y cuánto dura cada reacción; `salto` y `tiembla` mueven el cuerpo entero
  const REACCION = {
    ojos: { cara: 'dolor', pose: 'ojo', ms: 2200 },
    rojo: { cara: 'sorpresa', pose: 'susto', ms: 1800 },
    ambar: { cara: 'risa', pose: 'cosquillas', ms: 1800, tiembla: true },
    verde: { cara: 'feliz', pose: 'saluda', ms: 2200 },
    manos: { cara: 'feliz', pose: 'choca', ms: 1400 },
    palo: { cara: 'enfadado', pose: 'jarras', ms: 2000, salto: true },
    harto: { cara: 'enfadado', pose: 'cruzado', ms: 3500 },
    despierta: { cara: 'sorpresa', pose: 'susto', ms: 1500 },
    // secretos (Pepins, 04-12: «alguna animación secreta»): las luces en orden verde, ámbar y rojo, y dejarle el dedo apretado
    discoteca: { cara: 'risa', pose: 'baila', ms: 4000 },
    voltereta: { cara: 'sorpresa', pose: 'susto', ms: 900, gira: true },
    confeti: { cara: 'feliz', pose: 'pistola', ms: 2500 },
    cinta: { cara: 'sorpresa', pose: 'susto', ms: 1500 },
    sincinta: { cara: 'feliz', pose: 'estira', ms: 1800 },
  };
  const INTERNAS = ['harto', 'despierta', 'discoteca', 'voltereta', 'confeti', 'cinta', 'sincinta'];
  const DISCO = ['verde', 'ambar', 'rojo'], DISCO_MS = 4000;
  const azarDe = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];

  // Dibujo en unidades del viewBox (cola-mascota-dibujo.js): cuerpo de x 62 a 158, cara hasta y 80 (la boca, de x 92 a 128 y desde y 54), luces en y 100, 134 y 168, palo desde y 198
  const LUCES = [['rojo', 117], ['ambar', 153], ['verde', 200]];
  /** La parte tocada en el punto (x, y) del dibujo, o null fuera de él. Las manos las dice el propio dibujo (data-z). */
  function zona(x, y) {
    if (x > 80 && x < 140 && y >= 198) return 'palo';
    if (x < 58 || x > 162 || y < 10 || y >= 198) return null;
    if (y < 80) return y >= 54 && x > 92 && x < 128 ? 'boca' : 'ojos';
    return LUCES.find(([, hasta]) => y < hasta)[0];
  }

  /** Lo que hace al tocarle en `z` (zona). `e`: { toques ({ z, t } de los toques anteriores), ahora, dormido, azar, cinta (la lleva puesta) }.
   *  Devuelve { cara, pose, ms, frase, salto, tiembla, gira, toques } (toques: [{ z, t }], vacía tras enfadarse o el modo discoteca), o null si `z` no es una zona.
   *  La boca pone o quita la cinta: devuelve además `cinta` (si queda puesta). Con la cinta puesta, toda frase es un «mmmf». */
  function alTocar(z, e) {
    if (z === 'boca') return { ...reaccion(e.cinta ? 'sincinta' : 'cinta', e.azar), cinta: !e.cinta, toques: [] };
    const r = alTocarSinCinta(z, e);
    return r && e.cinta ? { ...r, frase: tapado(e.azar) } : r;
  }
  /** Lo que dice con la cinta puesta: un «mmmf» al azar. */
  const tapado = azar => azarDe(FRASES.tapado, azar);
  function alTocarSinCinta(z, e) {
    if (!Object.hasOwn(REACCION, z) || INTERNAS.includes(z)) return null;
    const toques = e.toques.filter(t => e.ahora - t.t < HARTO_MS).concat({ z, t: e.ahora });
    const tipo = toques.length >= HARTO_TOQUES && !toques.every(x => x.z === 'verde') ? 'harto' : esDisco(toques, e.ahora) ? 'discoteca' : e.dormido && z !== 'ojos' ? 'despierta' : z;
    return { ...reaccion(tipo, e.azar), toques: tipo === 'harto' || tipo === 'discoteca' ? [] : toques };
  }
  // los tres últimos toques son las luces verde, ámbar y rojo, en ese orden y en menos de 4 s
  const esDisco = (toques, ahora) => toques.length >= 3 && toques.slice(-3).every((x, i) => x.z === DISCO[i] && ahora - x.t < DISCO_MS);
  /** Una reacción con nombre (también las secretas: 'voltereta', 'confeti'): { cara, pose, ms, salto, tiembla, gira, frase }. */
  function reaccion(tipo, azar) {
    const r = REACCION[tipo];
    return { cara: r.cara, pose: r.pose, ms: r.ms, salto: !!r.salto, tiembla: !!r.tiembla, gira: !!r.gira, frase: azarDe(FRASES[tipo], azar) };
  }

  /** La cara de reposo según el estado de Yoshi: duerme si está apagado, concentrado si está ocupado. */
  const caraBase = estado => estado === 'apagado' ? 'dormido' : estado === 'ocupado' ? 'concentrado' : 'normal';

  // Lo que hace solo, sin que nadie le toque (muy vivo, Pepins 04-12): saluda, se estira, se aburre o mira a un sitio
  const GESTOS = [{ cara: 'feliz', pose: 'saluda', ms: 1800 }, { cara: 'aburrido', pose: 'estira', ms: 1600 }, { cara: 'aburrido', pose: 'reposo', ms: 2200 }, null, null];
  /** Un gesto propio al azar: { cara, pose, ms } o { mira: { x, y } } (de -1 a 1). Dormido no hace nada (null). */
  function gesto(dormido, azar) {
    if (dormido) return null;
    const g = azarDe(GESTOS, azar);
    return g ? { ...g } : { mira: { x: azar() * 2 - 1, y: azar() * 1.4 - 0.7 } };
  }

  // ----- la tarea abierta en el Tablero -----
  const nombre = t => `La tarea ${t.id}`;
  const diasSinTocar = (t, ahora) => Math.floor((ahora - Date.parse(t.actualizado)) / 864e5);
  const lineasQueMirar = t => String(t.que_mirar || '').split('\n').filter(l => l.trim()).length;
  // Cada comprobación, de la más urgente a la menos: la primera que dice algo es el comentario
  const COMENTARIOS = [
    (t) => t.esperando ? `${nombre(t)} está esperando: «${t.esperando}».` : '',
    (t) => (t.estado === 'idea' || t.estado === 'refinando') && t.informe === 'por_aprobar' ? `${nombre(t)} tiene el informe listo. Léelo y apruébalo, que no muerde.` : '',
    (t) => t.estado === 'en_revision' && lineasQueMirar(t) ? `${nombre(t)} está en revisión: son ${lineasQueMirar(t)} cosas que mirar en la alfa. Pulsa «Probar».` : '',
    (t, a) => (t.estado === 'pendiente' || t.estado === 'en_curso') && diasSinTocar(t, a) > DIAS_PARADA ? `${nombre(t)} lleva ${diasSinTocar(t, a)} días sin moverse. ¿Le damos un empujón?` : '',
    (t) => { const p = t.pasos; return p && p.total > 0 && p.hechos < p.total ? `${nombre(t)} va por el paso ${p.hechos + 1} de ${p.total}. Quedan ${p.total - p.hechos}.` : ''; },
    (t) => t.estado === 'hecho' ? `${nombre(t)} ya está hecha. Una menos.` : '',
  ];
  /** Lo que comenta de la tarea `t` (la del Tablero: estado, actualizado, informe, esperando, que_mirar y pasos { hechos, total } de su grafo, o null), o '' si no ve nada que decir. */
  function comentaTarea(t, ahora) {
    if (!t || !Number.isInteger(t.id)) return '';
    for (const c of COMENTARIOS) { const f = c(t, ahora); if (f) return f; }
    return '';
  }

  // ----- lo que ha cambiado en el tablero desde la última lectura (Pepins, 04-12: «si Arkioner actualiza una tarea, que te avise») -----
  const COLUMNA = { idea: 'Ideas', refinando: 'En refinamiento', pendiente: 'Pendiente', en_curso: 'En curso', en_revision: 'En revisión', hecho: 'Hecho' };
  const nombreCorto = t => `${t.id} («${t.corto || t.titulo}»)`;
  /** Los avisos de lo que cambió entre dos lecturas del tablero (`antes` null: la primera, sin avisos): tareas nuevas y tareas que cambiaron de columna.
   *  Devuelve una frase (la primera y, si hay más, cuántas más) o ''. */
  function cambios(antes, ahora) {
    if (!Array.isArray(antes) || !Array.isArray(ahora)) return '';
    const previa = new Map(antes.map(t => [t.id, t]));
    const avisos = ahora.map(t => {
      const p = previa.get(t.id);
      if (!p) return `¡Tarea nueva en el tablero: la ${nombreCorto(t)}!`;
      return p.estado !== t.estado && COLUMNA[t.estado] ? `¡La tarea ${nombreCorto(t)} ha pasado a ${COLUMNA[t.estado]}!` : '';
    }).filter(Boolean);
    if (!avisos.length) return '';   // (las que llegan a Hecho, además, las celebra aHecho con confeti después del aviso)
    return avisos.length === 1 ? avisos[0] : `${avisos[0]} Y ${avisos.length - 1 === 1 ? 'otro cambio más' : (avisos.length - 1) + ' cambios más'}.`;
  }

  /** Los ids de las tareas que han llegado a Hecho entre dos lecturas (la primera lectura, ninguna): las celebra con confeti. */
  function aHecho(antes, ahora) {
    if (!Array.isArray(antes) || !Array.isArray(ahora)) return [];
    const previa = new Map(antes.map(t => [t.id, t.estado]));
    return ahora.filter(t => t.estado === 'hecho' && previa.has(t.id) && previa.get(t.id) !== 'hecho').map(t => t.id);
  }

  return { zona, cambios, aHecho, reaccion, alTocar, tapado, caraBase, gesto, comentaTarea, FRASES, HARTO_TOQUES };
})();
