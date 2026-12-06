// Fans Of · /gestion: las FRASES del semáforo con ojos (tarea 540, una broma tipo el clip de Word). Qué dice según el color de Yoshi,
// quién mira, las tareas suyas que llevan días paradas en el tablero y el consejo de la pestaña donde se está. Solo cálculo: el azar llega de fuera (`azar()` de 0 a 1), sin reloj ni DOM.
// {t}: cuánto lleva en ese color; {fin}: «hasta las HH:MM» (o «un rato más»); {suele}: a qué hora suele encenderse. Las del lore: web/lore/index.html.
'use strict';
const COLA_MASCOTA_FRASES = (() => {
  const DIAS_PARADA = 5;   // una tarea suya en pendiente o en curso sin tocar desde hace más de estos días merece un recordatorio
  const POR_COLOR = {
    libre: [
      'Yoshi está libre desde hace {t}. ¡Encarga algo antes de que IAhorro diga que lo hizo él!',
      'La GPU se aburre. Hasta CrazyBunny trabaja más ahora mismo.',
      'Verde desde hace {t}. En Microblizz a esto lo llaman «recursos infrautilizados».',
      'Libre. Lola dice que es el mejor momento para encargar ese dibujo que tienes pendiente.',
    ],
    ocupado: [
      'Ocupado {fin}. La GPU echa humo, pero sin crunch: Los Creadores descansan.',
      'Pintando a toda máquina. Ni el CEO con sus diapositivas va tan rápido.',
      'Ámbar: Yoshi está currando. Si le metes prisa, se lo cuento a Lola.',
    ],
    apagado: [
      'Yoshi duerme desde hace {t}. {suele}',
      'Apagado. Ni el CEO desde lo alto de su Torre puede encenderlo.',
      'Yoshi está en el sótano con los Olvidados. Que alguien le dé al botón.',
    ],
    pausa: [
      'En pausa. Esto parece una reunión de Microblizz: nadie hace nada.',
      'Pausado. Phony te cobraría una suscripción por reanudarlo.',
    ],
  };
  const PARA_ARKIONER = [
    'Arkioner, deja las mazmorras del WoW, que aquí también hay jefes finales.',
    'Arkioner: la banda puede esperar. El tablero no.',
    'Arkioner, eso tiene una solución de dos líneas. No le des diez vueltas.',
    'Arkioner, una cosa simple no necesita tres ADR. Bueno, igual dos.',
  ];
  // Ayudas y curiosidades del proyecto (Pepins, 04-12): se mezclan con las del color cada 2 min, sin tener que tocarle
  const AYUDAS = [
    'Truco: cada subida a main saca sola la alfa. La web de verdad solo cambia al publicar.',
    'Truco: una tarea grande lleva su grafo de pasos. Así se ve por dónde va sin preguntar.',
    'Truco: a «Hecho» solo pasa una tarea con el sí de Daniel o de Arkioner. Ni yo puedo saltármelo.',
    'Truco: antes de encargar arte a Yoshi, mira en Recursos si ya existe. Ahorra GPU y tiempo.',
    'Truco: lo nuevo o a medias va tras un flag, y los flags se abren primero en la alfa.',
    '¿Sabías que Yoshi ya tiene cientos de compañeros dibujados? Muchos aún no salen en ningún juego.',
    'Truco: un reporte de prueba arreglado se apunta en el Tablero en revisión, para que se vea lo hecho.',
    'Truco: en el Tablero, la tarea de arriba de Pendiente es la siguiente que toca.',
    // Fans of Armada (tarea 661, de Arkioner): prototipo que solo ven las cuentas alfa. Solo lo que dicen su ficha y sus novedades.
    '¡Hay juego nuevo! Fans of Armada: combate de naves por turnos, los dos bandos a la vez. De momento solo lo ven las cuentas alfa.',
    'En Armada cada torre dispara sola si tiene al enemigo en su arco. Energía contra escudos, cinética contra blindaje y explosiva contra casco.',
    'En Armada Phony preguntó dónde se pone el agua. Son naves espaciales, Phony.',
    'Armada es cosa de Arkioner. Si pruebas sus naves y ves algo raro, mándale un reporte de prueba.',
  ];
  // Consejos de cada pestaña de /gestion (Pepins, 04-12): los dice al entrar en ella. La clave es el id de la pestaña (nav.js); «juegos», la lista de juegos.
  const CONSEJOS = {
    tablero: c => c.revision > 0
      ? `Tienes ${c.revision === 1 ? '1 tarea' : c.revision + ' tareas'} en revisión esperando tu sí. Lola dice que no muerden.`
      : 'La tarea de arriba de Pendiente es la siguiente. Hasta el CEO lo entendería.',
    flujo: 'Aquí ves por dónde va cada tarea. Toca una y te lleva a su ficha del Tablero.',
    cola: '¿Ámbar? Encarga igual: tu pedido espera su turno. ¿Rojo? Toca esperar a que Arkioner suelte el PC.',
    sql: 'Aquí manda la base: lo que sale es lo que ya está aplicado de verdad, no lo que dice el repo.',
    recursos: 'Antes de encargar arte, mira aquí si Yoshi ya lo dibujó para otro juego. La GPU te lo agradecerá.',
    votos: 'Lee lo que dicen los probadores antes de que IAhorro lo resuma a su manera.',
    roles: 'Con el rol alfa se ve la copia de pruebas. Dáselo solo a quien vaya a probar de verdad.',
    metricas: 'Números de verdad. Aquí ni el CEO puede maquillar las diapositivas.',
    rend: 'Si un juego va a tirones en algún móvil, aquí se nota antes que en las quejas.',
    flags: 'Un flag nuevo se abre primero en la alfa. Nada de estrenos sin ensayo.',
    config: 'Lo de aquí se aplica siempre y en todas partes. Tócalo con cariño.',
    juegos: 'Elige un juego y te salen sus herramientas propias.',
    resumen: 'El juego de un vistazo: cómo va y lo que dicen de él.',
    portada: 'Pruébalo primero en la alfa y, si te gusta, «Pasar a la web».',
    pruebas: 'Cada reporte arreglado va al Tablero en revisión, para que Arkioner vea lo hecho.',
    rendimiento: 'Los fps de las dos últimas semanas por móvil. Si uno va a tirones, apúntalo en el Tablero.',
  };
  /** El consejo de la pestaña donde se está (`sitio`: { grupo, juego, seccion } de nav.js), o '' si no tiene. `c`: { revision }. */
  function consejo(sitio, c) {
    const clave = sitio.grupo === 'juegos' && !sitio.juego ? 'juegos' : sitio.seccion, f = clave && Object.prototype.hasOwnProperty.call(CONSEJOS, clave) ? CONSEJOS[clave] : '';
    return typeof f === 'function' ? f(c) : f;
  }
  /** Cuántas tareas de `yo` esperan su visto bueno en revisión. */
  const enRevision = (tareas, yo) => tareas.filter(t => yo && t.responsable === yo && t.estado === 'en_revision').length;
  const SUELE = s => s === null ? 'Nadie sabe cuándo despertará.' : 'Suele despertarse sobre las {hora}.';

  /** Las tareas de `yo` (persona del tablero) en pendiente o en curso sin tocar desde hace más de DIAS_PARADA días, de la más parada a la menos.
   *  `tareas`: las de gestion_tareas ({ id, corto, titulo, estado, responsable, actualizado }); `ahora` en ms. */
  function paradas(tareas, yo, ahora) {
    const dias = t => Math.floor((ahora - Date.parse(t.actualizado)) / 864e5);
    return tareas.filter(t => yo && t.responsable === yo && (t.estado === 'pendiente' || t.estado === 'en_curso') && dias(t) > DIAS_PARADA)
      .map(t => ({ id: t.id, nombre: t.corto || t.titulo, dias: dias(t) })).sort((a, b) => b.dias - a.dias);
  }

  /** Todas las frases que valen ahora. `s`: estado de COLA_SEMAFORO (null: sin semáforo); `c`: { yo, paradas }. */
  function posibles(s, c) {
    const delColor = s && POR_COLOR[s.estado] ? POR_COLOR[s.estado] : [];
    const deArkioner = c.yo === 'arkioner' ? [...PARA_ARKIONER, ...COLA_MASCOTA_WOW] : [];   // con las curiosidades del WoW clásico (tarea 590)
    const deTareas = c.paradas.slice(0, 3).map(t => (c.yo === 'arkioner' ? 'Arkioner, la' : 'La') + ` tarea ${t.id} («${t.nombre}») lleva ${t.dias} días esperándote. ¡Dale caña!`);
    return s ? [...delColor, ...AYUDAS, ...deArkioner, ...deTareas, ...(c.deFecha || [])] : [];   // deFecha: Navidad, finde… (cola-mascota-secretos.js)
  }

  /** Una frase al azar, distinta de la plantilla `antes` si se puede. `v`: { t, fin, suele (texto 'HH:MM' o null) }.
   *  Devuelve { plantilla, texto } (texto '' si no hay ninguna). */
  function elige(s, c, v, azar, antes) {
    const todas = posibles(s, c), otras = todas.length > 1 ? todas.filter(f => f !== antes) : todas;
    if (!otras.length) return { plantilla: '', texto: '' };
    const f = otras[Math.min(otras.length - 1, Math.floor(azar() * otras.length))];
    return { plantilla: f, texto: f.replace('{suele}', SUELE(v.suele)).replace('{hora}', v.suele || '').replace('{t}', v.t || 'un rato').replace('{fin}', v.fin ? 'hasta las ' + v.fin : 'un rato más') };
  }

  /** El saludo según la `hora` (0 a 23) y quién mira (`yo`: 'pepins', 'arkioner' o null): buenos días hasta las 14, buenas tardes hasta las 21. */
  function saludo(hora, yo) {
    const cuando = hora >= 6 && hora < 14 ? 'Buenos días' : hora >= 14 && hora < 21 ? 'Buenas tardes' : 'Buenas noches';
    const quien = yo === 'pepins' ? ', Daniel' : yo === 'arkioner' ? ', Arkioner' : '';
    // secreto de madrugada (Pepins, 04-12)
    if (hora < 6) return `¡${cuando}${quien}! ¿Qué haces despierto a estas horas? Hasta Yoshi se va a dormir.`;
    return `¡${cuando}${quien}! Tócame donde quieras. Bueno, donde quieras no.`;
  }

  /** Qué hace el semáforo con ojos al pintarse. `e`: { s (estado de COLA_SEMAFORO o null), escondida (la X de hoy), enSesion, antes (el estado que dibujó, o null) }.
   *  Devuelve { ver, cambia }: cambia = hay que redibujarlo y que hable (otro estado, o vuelve a salir tras esconderse). */
  function decide(e) {
    const ver = !!(e.s && e.s.color) && !e.escondida && e.enSesion;
    return { ver, cambia: ver && e.s.estado !== e.antes };
  }
  /** La cara: dormido si Yoshi está apagado, con cejas de concentrarse si está ocupado, y si no, normal. */
  const cara = estado => estado === 'apagado' ? 'dormido' : estado === 'ocupado' ? 'concentrado' : 'normal';

  return { decide, cara, saludo, DIAS_PARADA, POR_COLOR, PARA_ARKIONER, AYUDAS, CONSEJOS, paradas, posibles, elige, consejo, enRevision };
})();
