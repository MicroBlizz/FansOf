// Fans Of · /gestion: los SECRETOS de Semaforín (tarea 590, elegidos por Pepins el 05-12). Qué gesto o qué momento despierta cada uno y qué hace:
// agitar el móvil (se marea), cosquillas con el dedo de lado a lado (carcajada), lanzarlo hacia arriba (vuela y baja en paracaídas), la luz ámbar tres
// veces (semáforo de madrugada), las luces al revés (se pone boca abajo), diez toques a la verde (gafas de sol), pellizcarlo (se encoge), tres minutos
// sin tocarlo (malabares), un pajarito muy de vez en cuando, Yoshi más de una hora ocupado (suda), las 8:30 (trompetilla de publicar), el finde,
// Navidad, los Inocentes y Nochevieja con su cuenta atrás. Solo cálculo: el reloj (`ahora` en ms o una Date) y el azar llegan de fuera; sin DOM.
// Lo dibuja cola-mascota-extras.js y lo lanza cola-mascota.js (gestos del dedo y del móvil: cola-mascota-gestos.js).
'use strict';
const COLA_MASCOTA_SECRETOS = (() => {
  const FRASES = {
    mareo: ['¡Para, que me mareo! Veo tres Yoshis.', 'Glub… creo que se me han cambiado las luces de sitio.'],
    carcajada: ['¡JAJAJA! ¡Para, que se me caen los tornillos!', '¡Cosquillas no! ¡Que me pongo en ámbar de la risa!'],
    vuela: ['¡Despegue! Menos mal que siempre llevo paracaídas.', '¡Uaaah! Torre de control, aquí Semaforín. Bajando.'],
    intermitente: ['Modo madrugada: ámbar intermitente. Circule con precaución.'],
    alreves: ['¡Todo del revés! Ahora el verde es para parar. O no. Ya no sé.'],
    gafas: ['Todo en verde. Me pongo las gafas, que deslumbro.'],
    pequeno: ['¡Eh! ¡Ahora soy un semaforito de bolsillo!', '¡Me has encogido! Ahora quepo en la app.'],
    malabares: ['Me aburro… Malabares con mis luces. ¡Que no se entere Tráfico!'],
    pajaro: ['Pío, pío. ¡Eh, que no soy una farola!', 'Un pajarito. Espero que no me confunda con un árbol.'],
    trompeta: ['¡Tururú! Son las 8:30: hora de publicar la web.'],
    sudor: ['Yoshi lleva más de una hora a tope. Hasta yo sudo, y soy de plástico.'],
    nuevo: ['¡Feliz año nuevo! Que este año Fans of Pop llegue a todo el mundo.'],
  };
  // cara, gesto, cuánto dura y el efecto que se dibuja encima (nombre y ms; el de las gafas dura más que el gesto)
  const SECRETO = {
    mareo: { cara: 'mareado', pose: 'susto', ms: 2600, tiembla: true },
    carcajada: { cara: 'risa', pose: 'cosquillas', ms: 2600, tiembla: true, efecto: ['lagrimas', 2600] },
    vuela: { cara: 'sorpresa', pose: 'estira', ms: 3600, efecto: ['vuela', 3600] },
    intermitente: { cara: 'concentrado', pose: 'reposo', ms: 5000, efecto: ['intermitente', 5000] },
    alreves: { cara: 'sorpresa', pose: 'susto', ms: 3500, efecto: ['alreves', 3500] },
    gafas: { cara: 'feliz', pose: 'jarras', ms: 2500, efecto: ['gafas', 20000] },
    pequeno: { cara: 'sorpresa', pose: 'reposo', ms: 4000, efecto: ['pequeno', 4000] },
    malabares: { cara: 'feliz', pose: 'malabares', ms: 6000, efecto: ['malabares', 6000] },
    pajaro: { cara: 'sorpresa', pose: 'reposo', ms: 6000, efecto: ['pajaro', 6000] },
    trompeta: { cara: 'feliz', pose: 'trompeta', ms: 4000, efecto: ['trompeta', 4000] },
    sudor: { cara: 'concentrado', pose: 'abanico', ms: 4000, efecto: ['sudor', 4000] },
    nuevo: { cara: 'risa', pose: 'baila', ms: 4000 },
  };
  const azarDe = (lista, azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  /** La reacción del secreto `n`: { cara, pose, ms, tiembla, efecto ([nombre, ms] o null), frase }, o null si no existe. */
  function reaccion(n, azar) {
    if (!Object.hasOwn(SECRETO, n)) return null;
    const s = SECRETO[n];
    return { cara: s.cara, pose: s.pose, ms: s.ms, salto: false, gira: false, tiembla: !!s.tiembla, efecto: s.efecto || null, frase: azarDe(FRASES[n], azar) };
  }

  // ----- gestos -----
  const AGITA = { g: 20, veces: 4, ms: 1000, entre: 100 };   // cuatro sacudidas fuertes (m/s² con la gravedad) en un segundo, separadas 100 ms
  /** ¿Se ha agitado el móvil? `muestras`: [{ a (fuerza en m/s²), t }]. Un golpe seco da varias muestras seguidas: cuenta como una sola sacudida. */
  function agitado(muestras, ahora) {
    let veces = 0, ultima = -1e9;
    for (const m of muestras) if (ahora - m.t < AGITA.ms && m.a > AGITA.g && m.t - ultima >= AGITA.entre) { veces++; ultima = m.t; }
    return veces >= AGITA.veces;
  }
  /** ¿Cosquillas? El dedo apretado va y viene de lado a lado: cuatro cambios de dirección de 8 px o más en 1,2 s. `puntos`: [{ x, t }]. */
  function cosquillas(puntos, ahora) {
    const p = puntos.filter(q => ahora - q.t < 1200);
    let giros = 0, dir = 0, ancla = p.length ? p[0].x : 0;
    for (const q of p) {
      const d = q.x - ancla;
      if (Math.abs(d) < 8) continue;
      if (dir && Math.sign(d) !== dir) giros++;
      dir = Math.sign(d); ancla = q.x;
    }
    return giros >= 4;
  }
  /** ¿Lanzado hacia arriba? Del toque a soltar, 80 px o más hacia arriba en 350 ms o menos. `ini` y `fin`: { y, t } en px de pantalla. */
  const lanzado = (ini, fin) => !!ini && !!fin && ini.y - fin.y >= 80 && fin.t - ini.t <= 350;
  /** ¿Pellizco? Dos dedos encima que se acercan: la distancia baja a menos de dos tercios de la de partida. */
  const pellizco = (d0, d1) => d0 > 0 && d1 < d0 * 0.65;

  // ----- las luces tocadas en orden -----
  const LUCES = ['rojo', 'ambar', 'verde'];
  /** El secreto de luces que forman los últimos toques (`toques`: [{ z, t }] de cualquier zona; los de más de 15 s no cuentan), o null:
   *  ámbar tres veces en 2 s (intermitente), rojo, ámbar y verde en 4 s (al revés), diez veces la verde en 15 s (gafas). Un toque en otra parte corta la serie. */
  function deLuces(toques, ahora) {
    const l = toques.filter(x => ahora - x.t < 15000);
    const ult = n => l.slice(-n);
    const son = (xs, zs, ms) => xs.length === zs.length && xs.every((x, i) => x.z === zs[i] && ahora - x.t < ms);
    if (son(ult(3), ['ambar', 'ambar', 'ambar'], 2000)) return 'intermitente';
    if (son(ult(3), ['rojo', 'ambar', 'verde'], 4000)) return 'alreves';
    if (son(ult(10), Array(10).fill('verde'), 15000)) return 'gafas';
    return null;
  }

  // ----- él solo -----
  const ABURRE_MS = 3 * 60e3, PAJARO = 1 / 50, SUDA_MS = 60 * 60e3;
  /** ¿Se aburre? Tres minutos sin que nadie le toque ni mueva el ratón cerca. */
  const aburrido = (ultimoToque, ahora) => ahora - ultimoToque >= ABURRE_MS;
  /** ¿Llega un pajarito? Una vez de cada 50 que hace algo él solo. */
  const pajarito = azar => azar() < PAJARO;
  /** ¿Suda? Yoshi lleva más de una hora ocupado (`s`: el estado de COLA_SEMAFORO, con `desde` en ms). */
  const suda = (s, ahora) => !!s && s.estado === 'ocupado' && !!s.desde && ahora - s.desde > SUDA_MS;

  // ----- fechas y horas (la hora del dispositivo) -----
  const dia = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const esNavidad = d => (d.getMonth() === 11 && d.getDate() >= 20) || (d.getMonth() === 0 && d.getDate() <= 6);
  const esFinde = d => (d.getDay() === 5 && d.getHours() >= 18) || d.getDay() === 6 || d.getDay() === 0;
  /** Lo que lleva puesto o cambia por la fecha `d`: { gorro (Navidad), inocentes (28-12, luces al revés), nochevieja (31-12), finde (gafas un rato al saludar: Pepins 05-12) }. */
  const disfraz = d => ({ gorro: esNavidad(d), inocentes: d.getMonth() === 11 && d.getDate() === 28, nochevieja: d.getMonth() === 11 && d.getDate() === 31, finde: esFinde(d) });
  const FRASES_FECHA = {
    gorro: ['¡Jo, jo, jo! Este año he sido un semáforo muy bueno.', 'Para Reyes quiero un Yoshi con el doble de memoria.', 'Si veis a un señor de rojo con renos, dejadle pasar: tiene prioridad.'],
    inocentes: ['¡Inocente, inocente! Hoy llevo las luces al revés. ¿No te habías dado cuenta?'],
    nochevieja: ['Hoy tocan las doce uvas. Yo me tomo doce bombillas.', 'Último día del año. ¿Cuántas tareas cerramos antes de las campanadas?'],
    finde: ['¡Es finde! Modo gafas de sol activado.', 'Fin de semana: hasta Yoshi quiere ir a la playa.'],
  };
  /** Las frases de la fecha `d` que se mezclan con las de siempre. */
  function frasesDeFecha(d) {
    const f = disfraz(d);
    return Object.keys(FRASES_FECHA).filter(k => f[k]).flatMap(k => FRASES_FECHA[k]);
  }
  /** ¿Toca la trompetilla de publicar? Entre las 8:30 y las 8:40, una vez al día (`yaDia`: el día en que ya la tocó). */
  const trompetilla = (d, yaDia) => d.getHours() === 8 && d.getMinutes() >= 30 && d.getMinutes() < 40 && yaDia !== dia(d);
  /** La cuenta atrás de Nochevieja: de 10 a 1 en los diez últimos segundos del año, 0 en el primer minuto del año nuevo, si no null. */
  function cuentaAtras(d) {
    if (d.getMonth() === 11 && d.getDate() === 31 && d.getHours() === 23 && d.getMinutes() === 59 && d.getSeconds() >= 50) return 60 - d.getSeconds();
    if (d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0 && d.getMinutes() === 0) return 0;
    return null;
  }

  return { FRASES, FRASES_FECHA, reaccion, agitado, cosquillas, lanzado, pellizco, deLuces, aburrido, pajarito, suda, disfraz, frasesDeFecha, trompetilla, cuentaAtras, dia };
})();
