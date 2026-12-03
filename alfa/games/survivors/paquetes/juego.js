// Fans Of · paquete games/survivors/paquetes/juego.js (construir, ADR 276): 22 archivos; la tabla de líneas va en games/survivors/paquetes/juego.js.lineas.json
// Fans of Survivors · Iconos dibujados (pintados por Yoshi): sustituyen a los emojis en armas, mejoras, efectos, cofres y botones.
// Cada icono es img/iconos/<id>.png; los pide herramientas/comfyui/survivors/pedidos.py. Mientras uno no exista, se dibuja una bolita de color.
'use strict';

const ICONO = (() => {
  const RUTA = 'img/iconos/', cache = new Map();
  // la imagen de un icono (se carga una vez y se reutiliza)
  function imagen(id) {
    let im = cache.get(id);
    if (!im) { im = new Image(); im.decoding = 'async'; im.src = RUTA + id + '.png'; cache.set(id, im); }
    return im;
  }
  const lista = im => im.complete && im.naturalWidth > 0;
  // dibuja el icono en el canvas, centrado en (x, y), de lado `tam`; si aún no está, una bolita del color `col`
  function dibuja(c, id, x, y, tam, ang = 0, espejo = 1, col = '#ffcb3d') {
    if (!id) return;
    const im = imagen(id);
    c.save(); c.translate(x, y); if (ang) c.rotate(ang); if (espejo < 0) c.scale(-1, 1);
    if (lista(im)) c.drawImage(im, -tam / 2, -tam / 2, tam, tam);
    else { c.fillStyle = col; c.strokeStyle = '#20102c'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, tam * 0.3, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore();
  }
  // un <img> para la interfaz (cartas, cofres, botones)
  function elemento(id, clase = 'ico') {
    const e = document.createElement('img'); e.className = clase; e.alt = ''; e.draggable = false; e.src = RUTA + id + '.png'; return e;
  }
  const html = (id, clase = 'ico') => `<img class="${clase}" src="${RUTA}${id}.png" alt="" draggable="false">`;
  return Object.freeze({ dibuja, elemento, html, imagen });
})();

;
// Fans of Survivors · Datos: todas las cifras del juego (jugador, armas, mejoras, enemigos, oleadas y jefe).
// Si Daniel quiere cambiar el equilibrio, casi todo está aquí: vida, daño, recargas, cuántos enemigos salen y cuándo.
'use strict';

/* ---------- la partida ---------- */
const SV = {
  duracion: 600,          // segundos hasta que llega el jefe final (10 minutos)
  maxArmas: 6,            // huecos de arma
  maxPasivas: 6,          // huecos de mejora
  nivelMax: 5,            // nivel máximo de cada arma y cada mejora
  maxEnemigos: 320,       // tope de enemigos a la vez (para que el móvil no sufra)
  // mini jefes y bichos shiny (los dos sueltan cofre): todo ajustable aquí
  apariciones: {
    miniJefeCada: 120,    // segundos entre mini jefes (el primero sale en este segundo)
    shinyProb: 0.02,      // probabilidad de que cada grupo que sale en las oleadas traiga un shiny (2 %)
    shinyMaxEspera: 180,  // si pasa tanto tiempo sin ningún shiny, el siguiente grupo trae uno seguro
    shinyVida: 2.5,       // un shiny aguanta tantas veces la vida normal
    shinyXp: 6,           // CAOS extra que suelta
  },
  maxGemas: 380,          // tope de cristales de CAOS en el suelo: los que sobran se juntan en uno grande
  jugador: { vida: 120, velocidad: 120, recoger: 80, invul: 0.6, r: 16 },
  // CAOS que hace falta para pasar de un nivel al siguiente
  xpNivel: n => Math.round(5 + (n - 1) * 7 + Math.max(0, n - 20) * 4),
  arma0: 'zanahoria',     // con la que empieza CrazyBunny
};

/* ---------- las armas: las cartas de Animales Locos ----------
   carta: el dibujo que sale en la tarjeta · desc: la frase de la tarjeta · nv: qué gana en cada nivel (del 2 al 5)
   v(n): las cifras al nivel n (1 a 5) */
const ARMAS = {
  zanahoria: { nombre: 'Zanahorias', carta: 'bunny', desc: 'CrazyBunny lanza zanahorias al enemigo más cercano.',
    nv: ['+1 zanahoria', '+30 % daño y atraviesa 1 más', '+1 zanahoria', '+30 % daño, más rápidas'],
    v: n => ({ dano: 16 * [1, 1, 1.3, 1.3, 1.69][n - 1], cd: [0.8, 0.8, 0.8, 0.8, 0.62][n - 1], n: [1, 2, 2, 3, 3][n - 1], atraviesa: [2, 2, 3, 3, 3][n - 1], vel: 460 }) },
  chaos: { nombre: 'Chaos Jump', carta: 'bunny', desc: 'Salta (sin recibir daño) y aplasta todo lo que hay alrededor al caer.',
    nv: ['Salta más a menudo', '+40 % daño', 'Área más grande', 'Salta más a menudo y +40 % daño'],
    v: n => ({ dano: 50 * [1, 1, 1.4, 1.4, 1.96][n - 1], cd: [7, 5.8, 5.8, 5.8, 4.6][n - 1], r: [95, 95, 95, 130, 130][n - 1] }) },
  ardillas: { nombre: 'MadSquirrel', carta: 'squirrel', desc: 'Salen ardillas corriendo en todas direcciones y atraviesan a todos.',
    nv: ['+1 ardilla', '+30 % daño', '+2 ardillas', 'Salen más a menudo'],
    v: n => ({ dano: 13 * [1, 1, 1.3, 1.3, 1.3][n - 1], cd: [2.4, 2.4, 2.4, 2.4, 1.6][n - 1], n: [2, 3, 3, 5, 5][n - 1], vel: 360, vida: 1.25 }) },
  castor: { nombre: 'BoomBeaver', carta: 'beaver', desc: 'Un castor con dinamita corre hacia un grupo de enemigos y explota.',
    nv: ['Explosión más grande', '+40 % daño', '+1 castor', 'Sale más a menudo y +30 % daño'],
    v: n => ({ dano: 55 * [1, 1, 1.4, 1.4, 1.82][n - 1], cd: [3.6, 3.6, 3.6, 3.6, 2.6][n - 1], n: [1, 1, 1, 2, 2][n - 1], r: [70, 92, 92, 92, 92][n - 1], vel: 280 }) },
  zorro: { nombre: 'SlyFox', carta: 'fox', desc: 'SlyFox aparece por sorpresa junto al enemigo con más vida y le pega x3.',
    nv: ['+1 objetivo', '+40 % daño', '+1 objetivo', 'Aparece más a menudo'],
    v: n => ({ dano: 32 * [1, 1, 1.4, 1.4, 1.4][n - 1], cd: [2.8, 2.8, 2.8, 2.8, 1.8][n - 1], n: [1, 2, 2, 3, 3][n - 1], mult: 3, alcance: 340 }) },
  suricata: { nombre: 'MeerCat', carta: 'meercat', desc: 'Un aura alrededor que daña a los enemigos y te cura poco a poco.',
    nv: ['Aura más grande', '+50 % daño', 'Cura el doble', 'Aura más grande y +50 % daño'],
    v: n => ({ dano: 6 * [1, 1, 1.5, 1.5, 2.25][n - 1], r: [70, 88, 88, 88, 110][n - 1], cura: [0.4, 0.4, 0.4, 0.8, 0.8][n - 1], tick: 0.5 }) },
  mapache: { nombre: 'JunkCoon', carta: 'junkcoon', desc: 'Lanza bolsas de basura que explotan donde caen.',
    nv: ['+1 bolsa', '+40 % daño', '+1 bolsa y explosión más grande', 'Lanza más a menudo'],
    v: n => ({ dano: 26 * [1, 1, 1.4, 1.4, 1.4][n - 1], cd: [2.5, 2.5, 2.5, 2.5, 1.7][n - 1], n: [1, 2, 2, 3, 3][n - 1], r: [52, 52, 52, 70, 70][n - 1], alcance: 360 }) },
  vacas: { nombre: 'MechaVaca', carta: 'mechavaca', desc: 'Vacas que giran a tu alrededor y empujan a los enemigos.',
    nv: ['+1 vaca', 'Duran más', '+1 vaca y +40 % daño', '+1 vaca'],
    v: n => ({ dano: 18 * [1, 1, 1, 1.4, 1.4][n - 1], cd: 7, dura: [3.5, 3.5, 5, 5, 5][n - 1], n: [1, 2, 2, 3, 4][n - 1], r: 88, giro: 3 }) },
};

/* ---------- las mejoras: habilidades del gashapón ---------- */
const PASIVAS = {
  cafeina:    { nombre: 'Cafeína', icono: 'cafe', desc: '+8 % de velocidad al andar.' },
  piel:       { nombre: 'Piel dura', icono: 'piel', desc: '+20 de vida máxima (y te cura 20).' },
  punos:      { nombre: 'Puños de hierro', icono: 'puno', desc: '+10 % de daño con todas las armas.' },
  reflejos:   { nombre: 'Reflejos', icono: 'reflejos', desc: 'Las armas se recargan un 7 % antes.' },
  iman:       { nombre: 'Imán de CAOS', icono: 'iman', desc: 'Recoges el CAOS desde un 25 % más lejos.' },
  vampirismo: { nombre: 'Vampirismo', icono: 'murcielago', desc: 'Cada enemigo que cae te cura un poco.' },
  hitbox:     { nombre: 'Hitbox dudosa', icono: 'fantasma', desc: 'Un 6 % de los golpes no te dan. Nadie sabe por qué.' },
  diploma:    { nombre: 'Becario del Mes', icono: 'diploma', desc: '+10 % de CAOS de cada cristal.' },
};
// lo que hace cada mejora a su nivel n (0 = no la tienes)
const EFECTO = {
  velocidad: n => 1 + 0.08 * n,
  vidaMax: n => 20 * n,
  dano: n => 1 + 0.1 * n,
  recarga: n => 1 - 0.07 * n,
  recoger: n => 1 + 0.25 * n,
  vampiro: n => 0.35 * n,       // vida por enemigo que cae
  esquivar: n => 0.06 * n,
  xp: n => 1 + 0.1 * n,
};
// si ya lo tienes todo al máximo
const RELLENO = [
  { id: 'cafe', nombre: 'Café de máquina', icono: 'refresco', desc: 'Te cura 40 de vida. Sabe a despacho.' },
  { id: 'bonus', nombre: 'Bonus del CEO', icono: 'dinero', desc: '+500 puntos. El CEO se ha llevado el resto.' },
];

/* ---------- los enemigos: los bots de Microblizz y de Phony ----------
   spr: su dibujo · vida · vel: velocidad · dano: lo que te quita al tocarte · xp: el cristal que suelta · r: su tamaño de choque */
const ENEMIGOS = {
  becario:     { nombre: 'Becario',       spr: 'becario',     vida: 10,  vel: 60, dano: 6,  xp: 1, r: 11 },
  descargabot: { nombre: 'Descarga99',    spr: 'descargabot', vida: 8,   vel: 86, dano: 5,  xp: 1, r: 10 },
  starbot:     { nombre: 'StarBot',       spr: 'starbot',     vida: 22,  vel: 54, dano: 8,  xp: 2, r: 13, tirador: { cd: 4.2, dist: 220, dano: 5, vel: 150 } },
  licenciabot: { nombre: 'LicenciaBot',   spr: 'licenciabot', vida: 34,  vel: 64, dano: 9,  xp: 2, r: 13, caduca: 22 },
  soportebot:  { nombre: 'SoporteBot',    spr: 'soportebot',  vida: 32,  vel: 50, dano: 6,  xp: 3, r: 13, cura: { cd: 2.2, r: 110, cant: 12 } },
  cobradlc:    { nombre: 'CobraDLC',      spr: 'cobradlc',    vida: 55,  vel: 72, dano: 10, xp: 3, r: 14 },
  cajabotin:   { nombre: 'CajaBotín',     spr: 'cajabotin',   vida: 70,  vel: 40, dano: 10, xp: 4, r: 15, alMorir: { tipo: 'becario', n: 3 } },
  parchebot:   { nombre: 'Parche Día 1',  spr: 'parchebot',   vida: 150, vel: 34, dano: 14, xp: 8, r: 19, armadura: 0.3 },
  fallen:      { nombre: 'FallenHero',    spr: 'fallen',      vida: 240, vel: 30, dano: 18, xp: 12, r: 21 },
  servidorbot: { nombre: 'Servidor Caído', spr: 'servidorbot', vida: 380, vel: 27, dano: 20, xp: 16, r: 23 },
};
// los enemigos tienen más vida cuanto más dura la partida
const vidaPorMinuto = min => 1 + 0.1 * min + 0.006 * min * min;

/* ---------- las oleadas: una por minuto ----------
   cada: cada cuántos segundos sale un grupo · grupo: cuántos salen · mezcla: qué sale (con su peso) */
const OLEADAS = [
  { cada: 1.6, grupo: 2, mezcla: { becario: 1 } },
  { cada: 1.3, grupo: 3, mezcla: { becario: 6, starbot: 1 } },
  { cada: 1.2, grupo: 3, mezcla: { becario: 5, starbot: 2, cajabotin: 1 } },
  { cada: 1.25, grupo: 4, mezcla: { becario: 4, descargabot: 3, starbot: 2, soportebot: 1, cajabotin: 1 } },
  { cada: 1.25, grupo: 5, mezcla: { descargabot: 4, becario: 3, licenciabot: 2, starbot: 2, parchebot: 1 } },
  { cada: 1.1, grupo: 5, mezcla: { descargabot: 4, licenciabot: 3, cobradlc: 2, soportebot: 1, parchebot: 1 } },
  { cada: 1.3, grupo: 5, mezcla: { becario: 4, cobradlc: 3, starbot: 2, parchebot: 2, fallen: 1 } },
  { cada: 1.25, grupo: 5, mezcla: { descargabot: 5, cobradlc: 3, licenciabot: 2, fallen: 1, soportebot: 1 } },
  { cada: 1.2, grupo: 5, mezcla: { becario: 4, cobradlc: 3, parchebot: 2, fallen: 2, servidorbot: 1 } },
  { cada: 1.1, grupo: 5, mezcla: { descargabot: 5, cobradlc: 3, fallen: 2, servidorbot: 2, soportebot: 1 } },
];
// los mini jefes salen uno cada SV.apariciones.miniJefeCada segundos, por este orden (los de después, más duros)
const MINIJEFES = [
  { enemigo: 'cajabotin', vida: 1100, escala: 2.2, aviso: '¡CAJABOTÍN GIGANTE!' },
  { enemigo: 'parchebot', vida: 3200, escala: 2.1, aviso: '¡EL PARCHE DE 80 GB!' },
  { enemigo: 'fallen', vida: 5200, escala: 2.0, aviso: '¡HÉROE DESCARTADO!' },
  { enemigo: 'servidorbot', vida: 6500, escala: 2.0, aviso: '¡SERVIDOR CAÍDO... SOBRE TI!' },
];
// otros momentos concretos (segundo de la partida)
const EVENTOS = [
  { t: 90,  tipo: 'cerco', enemigo: 'becario', n: 28, aviso: '¡RONDA DE CONTRATACIÓN!' },
  { t: 270, tipo: 'cerco', enemigo: 'descargabot', n: 32, aviso: '¡DESCARGA MASIVA AL 99 %!' },
  { t: 450, tipo: 'cerco', enemigo: 'licenciabot', n: 36, aviso: '¡RENOVACIÓN DE LICENCIAS!' },
];

/* ---------- el jefe final ---------- */
const JEFE = {
  nombre: 'SurvivalBot', spr: 'fallen', vida: 7000, vel: 58, dano: 26, r: 40, escala: 2.6,
  entierro: { cd: 6, r: 78, aviso: 1.2, congela: 1.4, dano: 18 },   // «Entierro de IP»: marca el suelo y congela
  despidos: { cd: 9, n: 10 },                                        // «Despidos masivos»: llama a becarios
  furia: 0.5,                                                        // con la mitad de vida va más rápido
};

/* ---------- lo que sueltan ---------- */
// las cajas de la mudanza que hay por el campo: se rompen a golpes y siempre dan oro (al acabar la partida, junto al resto del premio)
const CAJAS = {
  vida: 40,           // golpes que aguanta (daño de las armas)
  oro: [3, 8],        // oro que da cada caja: mínimo y máximo
  topeOro: 400,       // máximo de oro que se puede sacar de cajas en una partida
  objeto: 0.01,       // probabilidad de que una caja dé además un objeto del gashapón
  topeObjetos: 2,     // máximo de objetos por partida
  topeObjetosDia: 6,  // máximo de objetos de cajas por día y cuenta (lo comprueba el servidor)
};
const BOTIN = {
  cafe: 0.012,     // probabilidad de que un enemigo suelte una Taza del becario (cura)
  cafeCura: 25,
  iman: 0.003,     // probabilidad de un imán (atrae todo el CAOS)
};

/* ---------- los cofres ----------
   Aquí se ajusta cuántas mejoras da un cofre y cuánto dura la entrega. */
const COFRE = {
  // peso de que un cofre dé 1, 2 o 3 mejoras (solo importa la proporción: 1/1/1 = 33 % cada una; 4/4/1 = lo común es 1 o 2)
  pesos: { 1: 1, 2: 1, 3: 1 },
  cinco: 0.03,   // con un poco de suerte extra (3 %), el cofre da 5 mejoras en vez de lo que tocara
  susto: 0.08,   // probabilidad de que el cofre se atasque («¿nada?») y luego dé el doble de mejoras (máximo 5)
  // la entrega va por fases: cámara lenta, se abre, sale una mejora y la música se acelera con suspense; ¿saldrá otra?
  // tiempos en milisegundos. suspense, tempos y latidos: uno por fase (la primera, la segunda…); tempos = velocidad de la música; latidos = lo que tarda cada latido
  // falsoFinal: probabilidad de que parezca acabarse (silencio de «silencio» ms) y salga otra · intro: la cámara lenta · susto: lo que dura el atasco
  entrega: { intro: 900, epica: 1500, giro: 800, susto: 1100, silencio: 1000, falsoFinal: 0.3, suspense: [1700, 2000, 2300, 2600, 2800], tempos: [1.25, 1.5, 1.8, 2.2, 2.5], latidos: [520, 400, 300, 220, 160] },
};

;
// Fans of Survivors · Armas de las facciones (1/2): el constructor y las armas de No-Muertos, Streamers, Héroes y Ciberpunks.
// Cada facción tiene 8 armas: el líder lleva 2 (la de salida y una especial) y cada una de sus 6 cartas, 1.
// Cómo se cuentan y se mueven los tipos (bala, nova, bomba…): armas-tipos.js. El inglés: idioma/en-facciones.js.
// Para equilibrar: el daño, la recarga y el resto de cifras base están aquí; las mejoras de nivel 2 a 5 salen de PASOS.
'use strict';

/* ---------- qué facciones se pueden jugar y qué hace falta para abrirlas ---------- */
// minutos aguantados en total (todas las partidas). Animales Locos siempre está abierta.
const DESBLOQUEO = { nomuertos: 10, streamers: 30, heroes: 60, ciber: 100, memes: 150, gamer: 210, olvidados: 280, pop: 360 };

/* ---------- las mejoras de nivel: cada arma elige 4 de estas (niveles 2 a 5) ---------- */
const PASOS = {
  n:      ['+1 a la vez',                 v => { v.n += 1; }],
  n2:     ['+2 a la vez',                 v => { v.n += 2; }],
  golpe:  ['Aguanta un golpe más',        v => { v.n += 1; }],
  dano:   ['+30 % daño',                  v => { v.dano *= 1.3; }],
  dano2:  ['+50 % daño',                  v => { v.dano *= 1.5; }],
  cd:     ['Se recarga antes',            v => { if (v.cd) v.cd *= 0.78; }],
  r:      ['Área más grande',             v => { v.r *= 1.25; }],
  pierce: ['Atraviesa a más enemigos',    v => { v.atraviesa += 2; }],
  dura:   ['Dura más',                    v => { v.dura *= 1.5; }],
  lento:  ['Frena más a los enemigos',    v => { v.lento += 0.8; }],
  aturde: ['Aturde más tiempo',           v => { v.aturde += 0.5; }],
  cura:   ['Cura más',                    v => { v.cura *= 1.5; }],
  vel:    ['Va más rápido',               v => { v.vel *= 1.3; }],
  alc:    ['Llega más lejos',             v => { v.alc *= 1.3; }],
  tick:   ['Golpea más a menudo',         v => { v.tick *= 0.7; }],
  cadena: ['Salta a más enemigos',        v => { v.cadena += 2; }],
  rebota: ['Rebota una vez más',          v => { v.rebota += 1; }],
  arco:   ['Más alcance y más direcciones',   v => { v.arco = Math.min(270, v.arco + 60); v.r *= 1.12; }],
  giro:   ['Gira más rápido',             v => { v.giro *= 1.3; }],
  combo:  ['El combo llega antes',        v => { v.cadaN = Math.max(2, v.cadaN - 1); }],
};

/* ---------- las cifras base de cada tipo (cada arma cambia las que quiera) ----------
   dano · cd (segundos entre disparos) · n (cuántos a la vez) · r (radio) · vel · atraviesa · dur (cuánto vive) · alc (alcance)
   lento / aturde (segundos) · cura (vida por segundo) · tick (cada cuánto golpea) · rebota · cadena (saltos del rayo) */
const BASE_TIPO = {
  bala:   { dano: 14, cd: 0.9, n: 1, vel: 420, atraviesa: 1, dur: 1.3, lento: 0, aturde: 0, rebota: 0, tam: 18 },
  nova:   { dano: 12, cd: 2.4, n: 6, vel: 330, dur: 0.9, lento: 0, aturde: 0, tam: 16 },
  bomba:  { dano: 26, cd: 2.6, n: 1, r: 55, alc: 340, lento: 0, aturde: 0 },
  golpe:  { dano: 30, cd: 2.8, n: 1, alc: 320, lento: 0, aturde: 0 },
  rayo:   { dano: 22, cd: 2.2, n: 1, alc: 300, cadena: 2, lento: 0, aturde: 0 },
  onda:   { dano: 24, cd: 4.5, r: 100, lento: 0, aturde: 0, emp: 380 },
  charco: { dano: 8, cd: 5, n: 1, r: 60, dura: 4, tick: 0.5, alc: 320, lento: 0.3 },
  corre:  { dano: 40, cd: 3.4, n: 1, r: 70, vel: 280, lento: 0, aturde: 0 },
  aura:   { dano: 6, r: 75, tick: 0.5, cura: 0, lento: 0 },
  orbita: { dano: 14, n: 2, r: 80, giro: 3.2, tick: 0.45, lento: 0 },
  escudo: { cd: 9, n: 1 },
  // las armas iniciales de los líderes (armas-tipos-2.js)
  tajo:      { dano: 30, cd: 0.75, r: 80, arco: 90, lento: 0, aturde: 0 },
  eclosion:  { dano: 30, cd: 1.8, n: 2, r: 50, alc: 360, demora: 0.7, lento: 0, aturde: 0 },
  haz:       { dano: 10, n: 1, r: 150, giro: 2.2, tick: 0.25, lento: 0, aturde: 0 },
  torreta:   { dano: 9, cd: 6, n: 1, dura: 6, cadencia: 0.45, alc: 320, vel: 480 },
  ruleta:    { dano: 20, cd: 2.2, n: 1 },
  combo:     { dano: 16, cd: 0.28, r: 95, mult: 3, cadaN: 4 },
  boomerang: { dano: 20, cd: 1.6, n: 1, alc: 200, vel: 380, tam: 26 },
};
// armaFaccion(facción, id, carta, tipo, nombre, descripción, icono (js/iconos.js), color, cifras que cambian, mejoras de nivel 2 a 5)
function armaFaccion(fac, id, carta, tipo, nombre, desc, emo, col, ov, pasos) {
  ARMAS[id] = { fac, tipo, nombre, carta, desc, emo, col, nv: pasos.map(p => PASOS[p][0]),
    v: n => { const v = Object.assign({}, BASE_TIPO[tipo], ov); for (let i = 0; i < n - 1; i++) PASOS[pasos[i]][1](v); return v; } };
}
// lo que sale al empezar con cada facción (la primera arma de su líder)
const ARMA_INICIAL = { animales: 'zanahoria' };

// nomuertos
armaFaccion('nomuertos', 'necrolord_a', 'necrolord', 'eclosion', 'Manos del cementerio', 'Unas manos salen del suelo bajo los enemigos tras un breve aviso y los agarran.', 'manos', '#8a5cff', {}, ['n', 'dano', 'r', 'cd']);
armaFaccion('nomuertos', 'necrolord_b', 'necrolord', 'corre', 'Levantar esqueletos', 'Levanta esqueletos que corren hacia los enemigos y se deshacen al llegar.', null, '#efeadf', {spr: 'skeleton', dano: 30, n: 2, r: 55, cd: 3.6}, ['n', 'dano', 'r', 'cd']);
armaFaccion('nomuertos', 'skeleton', 'skeleton', 'nova', 'Calaveras pirata', 'Calaveras que salen volando en todas direcciones y atraviesan a todos.', 'calavera', '#efeadf', {n: 4, dano: 11}, ['n2', 'dano', 'cd', 'vel']);
armaFaccion('nomuertos', 'zombie', 'zombie', 'aura', 'Nube zombi', 'Un hedor que daña a los enemigos cercanos y los frena.', null, '#7ea35a', {dano: 8, r: 80, lento: 0.6}, ['r', 'dano', 'tick', 'lento']);
armaFaccion('nomuertos', 'ghostmage', 'ghostmage', 'bala', 'Rayo de escarcha', 'Disparos helados que frenan al enemigo que tocan.', 'copo', '#8fd9ff', {dano: 13, lento: 1.2}, ['n', 'dano', 'lento', 'pierce']);
armaFaccion('nomuertos', 'banshee', 'banshee', 'onda', 'Grito de Banshee', 'Un grito que aturde y empuja a los enemigos cercanos.', null, '#c9b6ff', {dano: 24, r: 105, aturde: 0.9, cd: 5}, ['r', 'aturde', 'dano', 'cd']);
armaFaccion('nomuertos', 'skullknight', 'skullknight', 'orbita', 'Espadas rúnicas', 'Espadas de hielo que giran a tu alrededor y frenan a quien tocan.', 'espada-runica', '#8fd9ff', {n: 2, dano: 12, r: 78, lento: 0.5}, ['n', 'dano', 'r', 'tick']);
armaFaccion('nomuertos', 'stitchbrute', 'stitchbrute', 'charco', 'Charco tóxico', 'Deja charcos tóxicos que dañan a quien los pisa.', 'toxico', '#79c24a', {}, ['n', 'dano', 'dura', 'r']);
ARMA_INICIAL.nomuertos = 'necrolord_a';

// streamers
armaFaccion('streamers', 'twitchking_a', 'twitchking', 'haz', 'Foco del directo', 'Un foco gira a tu alrededor y daña todo lo que cruza.', 'camara', '#ff5fa2', {}, ['n', 'r', 'dano', 'giro']);
armaFaccion('streamers', 'twitchking_b', 'twitchking', 'onda', 'Raid', 'Una oleada de espectadores golpea a todos los enemigos cercanos.', null, '#ff5fa2', {dano: 35, r: 120, cd: 6, aturde: 0.5}, ['dano', 'r', 'cd', 'aturde']);
armaFaccion('streamers', 'subswarm', 'subswarm', 'nova', 'Lluvia de likes', 'Likes que salen volando en todas direcciones.', 'like', '#4f9dff', {n: 6, dano: 9}, ['n2', 'dano', 'cd', 'vel']);
armaFaccion('streamers', 'hypebeast', 'hypebeast', 'golpe', 'Puñetazos del hype', 'Aparece junto a un enemigo y le suelta un puñetazo rapidísimo.', 'puno', '#ff5fa2', {dano: 20, cd: 1.4}, ['n', 'dano', 'cd', 'alc']);
armaFaccion('streamers', 'viralbot', 'viralbot', 'rayo', 'Flash viral', 'El flash de la cámara daña y aturde a un enemigo.', null, '#fff6a8', {dano: 18, aturde: 0.6, cadena: 0}, ['n', 'aturde', 'dano', 'cd']);
armaFaccion('streamers', 'snackmom', 'snackmom', 'aura', 'Bocadillos de mamá', 'Un aura de cariño: te cura poco a poco y daña a los enemigos pegajosos.', null, '#ffb36b', {dano: 4, r: 72, cura: 1.0}, ['cura', 'r', 'dano', 'cura']);
armaFaccion('streamers', 'hypetrain', 'hypetrain', 'bala', 'Tren del hype', 'Un tren lento e imparable que atropella a todo lo que encuentra.', 'tren', '#b36bff', {dano: 38, cd: 3.2, vel: 260, atraviesa: 99, dur: 2.2, tam: 30, gira: 0}, ['dano', 'n', 'cd', 'vel']);
armaFaccion('streamers', 'banhammer', 'banhammer', 'onda', 'Martillo del ban', 'Un martillazo aplasta a los enemigos cercanos y los aparta.', 'martillo', '#ffcb3d', {dano: 40, r: 85, cd: 3.4}, ['dano', 'r', 'cd', 'aturde']);
ARMA_INICIAL.streamers = 'twitchking_a';

// heroes
armaFaccion('heroes', 'epicchampion_a', 'epicchampion', 'tajo', 'Espadazos', 'EpicChampion da espadazos cuerpo a cuerpo hacia donde mira. Con cada nivel llega más lejos y cubre más direcciones, hasta 270 grados.', 'espada', '#ffd04a', {}, ['arco', 'dano', 'arco', 'arco']);
armaFaccion('heroes', 'epicchampion_b', 'epicchampion', 'onda', 'Team Fight', 'Un grito de guerra golpea a todos los enemigos cercanos.', null, '#ffd04a', {dano: 38, r: 110, cd: 5.5}, ['dano', 'r', 'cd', 'aturde']);
armaFaccion('heroes', 'cupidarcher', 'cupidarcher', 'bala', 'Flechas de Cupido', 'Flechas rápidas contra el enemigo más cercano.', 'flecha-corazon', '#ff7aa8', {n: 2, dano: 12, cd: 0.7, vel: 520}, ['n', 'dano', 'cd', 'pierce']);
armaFaccion('heroes', 'hoplite', 'hoplite', 'bala', 'Lanzas de hoplita', 'Lanzas largas que atraviesan a muchos enemigos.', 'tridente', '#c9d3e0', {dano: 20, atraviesa: 4, cd: 1.3}, ['dano', 'pierce', 'n', 'cd']);
armaFaccion('heroes', 'shieldmaiden', 'shieldmaiden', 'escudo', 'Escudo de valquiria', 'Un escudo que aguanta golpes y se recarga solo.', 'escudo', '#9fd3ff', {cd: 10}, ['golpe', 'cd', 'golpe', 'cd']);
armaFaccion('heroes', 'thundergod', 'thundergod', 'rayo', 'Rayo en cadena', 'Un rayo salta del primer enemigo a otros cercanos.', null, '#ffe14d', {dano: 24, cadena: 3}, ['cadena', 'dano', 'cd', 'n']);
armaFaccion('heroes', 'medusa', 'medusa', 'onda', 'Mirada de Medusa', 'Petrifica un rato a los enemigos cercanos.', null, '#9be07a', {dano: 15, r: 100, aturde: 1.4, cd: 7}, ['r', 'aturde', 'cd', 'dano']);
armaFaccion('heroes', 'minotaur', 'minotaur', 'corre', 'Embestida', 'El Minotauro embiste a un grupo de enemigos y revienta contra ellos.', null, '#ff9a3c', {spr: 'minotaur', dano: 55, r: 70, vel: 330, cd: 4}, ['dano', 'r', 'n', 'cd']);
ARMA_INICIAL.heroes = 'epicchampion_a';

// ciber
armaFaccion('ciber', 'cybermarine_a', 'cybermarine', 'torreta', 'Torreta desplegable', 'Deja una torreta que dispara sola a los enemigos cercanos durante unos segundos.', 'torreta', '#4de0ff', {}, ['n', 'dano', 'dura', 'cd']);
armaFaccion('ciber', 'cybermarine_b', 'cybermarine', 'bomba', 'Drones de apoyo', 'Caen del cielo drones que explotan sobre los enemigos.', 'dron', '#4de0ff', {n: 2, dano: 26, r: 58}, ['n', 'dano', 'r', 'cd']);
armaFaccion('ciber', 'nanobot', 'nanobot', 'nova', 'NanoBots', 'Un enjambre de nanorrobots sale en todas direcciones.', null, '#7dffe0', {n: 5, dano: 10}, ['n2', 'dano', 'cd', 'vel']);
armaFaccion('ciber', 'cyberninja', 'cyberninja', 'golpe', 'Tajo neón', 'Se teletransporta junto a un enemigo y lo corta.', 'rayo', '#d43cff', {dano: 36, cd: 2.4}, ['n', 'dano', 'cd', 'alc']);
armaFaccion('ciber', 'techdroid', 'techdroid', 'aura', 'Reparaciones', 'Un campo de reparación: te cura poco a poco y chamusca a los enemigos cercanos.', null, '#7dff7a', {dano: 4, r: 72, cura: 1.0}, ['cura', 'r', 'dano', 'cura']);
armaFaccion('ciber', 'hackerkid', 'hackerkid', 'onda', 'Hackeo', 'Hackea a los enemigos cercanos y los deja parados.', null, '#4dff9a', {dano: 12, r: 95, aturde: 1.5, cd: 7}, ['r', 'aturde', 'cd', 'dano']);
armaFaccion('ciber', 'neonsniper', 'neonsniper', 'rayo', 'Tiro de francotiradora', 'Un disparo con muchísimo daño a un enemigo desde muy lejos.', null, '#ff4bd8', {dano: 95, cd: 3.6, alc: 520, cadena: 0}, ['dano', 'cd', 'n', 'alc']);
armaFaccion('ciber', 'siegemech', 'siegemech', 'bomba', 'Cañón del Mecha', 'Proyectiles de artillería con una explosión enorme.', 'bomba', '#ff9a3c', {dano: 46, r: 85, cd: 4, alc: 420}, ['dano', 'r', 'cd', 'n']);
ARMA_INICIAL.ciber = 'cybermarine_a';

;
// Fans of Survivors · Armas de las facciones (2/2): Memes, Comunidad Gamer, Olvidados y Cultura Pop (ver datos-facciones.js).
'use strict';

// memes
armaFaccion('memes', 'memelord_a', 'memelord', 'ruleta', 'Carta viral', 'Cada carta juega un efecto al azar: cura, aturde, bola de fuego o perros.', 'carta', '#ff9ad9', {}, ['dano', 'cd', 'n', 'dano']);
armaFaccion('memes', 'memelord_b', 'memelord', 'nova', 'Lluvia de memes', 'Una lluvia de risas sale en todas direcciones.', 'risa', '#ffe14d', {n: 7, dano: 12, cd: 3.2}, ['n2', 'dano', 'cd', 'vel']);
armaFaccion('memes', 'suchdog', 'suchdog', 'corre', 'Perros wow', 'Perros muy wow que corren hacia los enemigos y muerden.', null, '#ffcb3d', {spr: 'suchdog', dano: 24, n: 2, r: 45, vel: 360, cd: 2.6}, ['n', 'dano', 'cd', 'vel']);
armaFaccion('memes', 'gifblaster', 'gifblaster', 'bala', 'GIF en bucle', 'Una ráfaga de GIFs sin parar. Poco daño, pero muchísimos.', 'gif', '#4f9dff', {dano: 5, cd: 0.3, vel: 480}, ['dano', 'cd', 'n', 'pierce']);
armaFaccion('memes', 'synthcat', 'synthcat', 'bomba', 'Notas musicales', 'Notas que caen y explotan en área. Nadie sabe por qué.', 'nota', '#c06bff', {dano: 28, r: 60}, ['n', 'dano', 'r', 'cd']);
armaFaccion('memes', 'trollbot', 'trollbot', 'aura', 'Cara de troll', 'Un aura que frena a los enemigos cercanos y los enfada.', null, '#ff9ad9', {dano: 7, r: 85, lento: 0.8}, ['r', 'lento', 'dano', 'tick']);
armaFaccion('memes', 'stonks', 'stonks', 'golpe', 'Gráfica al alza', 'Una gráfica que sube de golpe sobre el enemigo más fuerte.', 'grafica', '#5fe05a', {dano: 34, cd: 2.2}, ['dano', 'n', 'cd', 'alc']);
armaFaccion('memes', 'chonkcat', 'chonkcat', 'onda', 'Gato aplastante', 'Un gato enorme se sienta encima de los enemigos cercanos y los aturde.', 'gato', '#ffb36b', {dano: 42, r: 90, aturde: 1, cd: 6}, ['dano', 'r', 'aturde', 'cd']);
ARMA_INICIAL.memes = 'memelord_a';

// gamer
armaFaccion('gamer', 'progamer_a', 'progamer', 'combo', 'Combo de teclado', 'Golpes rapidísimos al enemigo más cercano; cada 4.º es un ¡COMBO! de daño triple en área.', 'teclado', '#7dff5e', {}, ['r', 'dano', 'cd', 'combo']);
armaFaccion('gamer', 'progamer_b', 'progamer', 'golpe', '¡COMBO!', 'Golpea a dos enemigos a la vez con un combo de daño enorme.', 'explosion', '#ff4b5c', {dano: 45, n: 2, cd: 4.5}, ['dano', 'n', 'cd', 'alc']);
armaFaccion('gamer', 'noobs', 'noobs', 'orbita', 'Gorros de hélice', 'Gorros con hélice que giran a tu alrededor.', 'gorro-helice', '#4f9dff', {n: 3, dano: 10, r: 75}, ['n', 'dano', 'r', 'tick']);
armaFaccion('gamer', 'speedrunner', 'speedrunner', 'corre', 'Atajos', 'Una corredora velocísima atraviesa a los enemigos y los deja atrás.', null, '#7dff5e', {spr: 'speedrunner', dano: 30, r: 50, vel: 430, cd: 2.2}, ['n', 'dano', 'cd', 'vel']);
armaFaccion('gamer', 'modder', 'modder', 'aura', 'Parches del Modder', 'Un aura de parches: te cura poco a poco y arregla a los enemigos a golpes.', null, '#7dff7a', {dano: 4, r: 72, cura: 1.0}, ['cura', 'r', 'dano', 'cura']);
armaFaccion('gamer', 'coleccionista', 'coleccionista', 'bala', 'Discos que rebotan', 'Discos de juego que rebotan de un enemigo a otro.', 'disco', '#9fd3ff', {dano: 18, rebota: 2, cd: 1.1}, ['dano', 'rebota', 'n', 'cd']);
armaFaccion('gamer', 'ragequitter', 'ragequitter', 'bomba', 'Mando por los aires', 'Tira el mando con rabia y explota donde cae.', 'mando', '#ff4b5c', {dano: 38, r: 70, cd: 2.8}, ['n', 'dano', 'r', 'cd']);
armaFaccion('gamer', 'recreativa', 'recreativa', 'escudo', 'Carcasa arcade', 'Una carcasa de máquina arcade que aguanta golpes y se repara sola.', 'arcade', '#ffcb3d', {cd: 9}, ['golpe', 'cd', 'golpe', 'cd']);
ARMA_INICIAL.gamer = 'progamer_a';

// olvidados
armaFaccion('olvidados', 'vikingo_a', 'vikingo', 'boomerang', 'Hacha boomerang', 'Lanza un hacha hacia el enemigo y vuelve, golpeando a la ida y a la vuelta.', 'hacha', '#c9a24b', {}, ['n', 'alc', 'dano', 'cd']);
armaFaccion('olvidados', 'vikingo_b', 'vikingo', 'escudo', 'Muro de escudos', 'Un muro de escudos que para dos golpes y se levanta de nuevo.', 'escudo', '#c9a24b', {cd: 12, n: 2}, ['golpe', 'cd', 'golpe', 'cd']);
armaFaccion('olvidados', 'swarmbug', 'swarmbug', 'nova', 'Bichos de estrategia', 'Bichos de un juego que nunca salió salen en todas direcciones.', 'bicho', '#c9a24b', {n: 6, dano: 10}, ['n2', 'dano', 'cd', 'vel']);
armaFaccion('olvidados', 'vikingsquad', 'vikingsquad', 'orbita', 'Escudos vikingos', 'Tres escudos giran a tu alrededor y golpean a quien los toca.', 'escudo', '#c9a24b', {n: 3, dano: 13, r: 80}, ['n', 'dano', 'r', 'tick']);
armaFaccion('olvidados', 'retromarine', 'retromarine', 'bala', 'Ráfaga retro', 'Una ráfaga de tres disparos en abanico.', null, '#ff9a3c', {n: 3, dano: 8, cd: 0.8, vel: 500}, ['n', 'dano', 'cd', 'pierce']);
armaFaccion('olvidados', 'ghostagent', 'ghostagent', 'rayo', 'Disparo fantasma', 'Un disparo invisible con mucho daño a un enemigo lejano.', null, '#b6c2d9', {dano: 50, cd: 3, alc: 460, cadena: 0}, ['dano', 'cd', 'n', 'alc']);
armaFaccion('olvidados', 'rockracer', 'rockracer', 'bomba', 'Misiles del coche', 'Misiles que caen sobre los enemigos y explotan.', 'cohete', '#ff4b5c', {n: 2, dano: 24, r: 50, cd: 2.4}, ['n', 'dano', 'r', 'cd']);
armaFaccion('olvidados', 'titanbeta', 'titanbeta', 'onda', 'Pisotón de la beta', 'Un pisotón gigante que aplasta y aturda a los enemigos cercanos.', null, '#c9a24b', {dano: 50, r: 100, aturde: 0.6, cd: 5.5}, ['dano', 'r', 'aturde', 'cd']);
ARMA_INICIAL.olvidados = 'vikingo_a';

// pop
armaFaccion('pop', 'directora_a', 'directora', 'onda', 'Claqueta de corte', 'Una claqueta gigante se cierra de golpe y atrae a los enemigos hacia ti.', 'claqueta', '#ff7a7a', {dano: 14, r: 130, cd: 3.4, lento: 0.6, emp: -520}, ['r', 'dano', 'lento', 'cd']);
armaFaccion('pop', 'directora_b', 'directora', 'onda', 'Megáfono', '¡ACCIÓN! Un grito de megáfono empuja y aturde a los enemigos cercanos.', 'megafono', '#ffcb3d', {dano: 20, r: 115, aturde: 0.6, cd: 4.5}, ['dano', 'r', 'aturde', 'cd']);
armaFaccion('pop', 'extras', 'extras', 'nova', 'Extras de cartón', 'Extras de cartón salen volando en todas direcciones.', 'mascaras', '#ff7a7a', {n: 6, dano: 10}, ['n2', 'dano', 'cd', 'vel']);
armaFaccion('pop', 'doble', 'doble', 'golpe', 'Acrobacia', 'El doble salta desde el cielo sobre el enemigo y le cae encima.', 'acrobata', '#ff7a7a', {dano: 32, cd: 2.2}, ['n', 'dano', 'cd', 'alc']);
armaFaccion('pop', 'detective', 'detective', 'bala', 'Lupa del detective', 'Un disparo certero a distancia que atraviesa a varios enemigos.', 'lupa', '#9fd3ff', {dano: 24, cd: 1, vel: 520, atraviesa: 3}, ['n', 'dano', 'pierce', 'cd']);
armaFaccion('pop', 'heroe', 'heroe', 'corre', 'Vuelo en picado', 'El superhéroe se lanza en picado contra los enemigos.', null, '#ff4b5c', {spr: 'heroe', dano: 45, r: 60, vel: 380, cd: 3}, ['dano', 'r', 'n', 'cd']);
armaFaccion('pop', 'spoiler', 'spoiler', 'onda', 'Spoiler del final', 'Grita el final de la película y deja en shock a los enemigos cercanos.', null, '#c06bff', {dano: 18, r: 105, aturde: 1.3, cd: 6}, ['r', 'aturde', 'dano', 'cd']);
armaFaccion('pop', 'kaiju', 'kaiju', 'onda', 'Pisotón de goma', 'Un monstruo de goma pisa fuerte y daña a todo lo que hay alrededor.', null, '#7dff5e', {dano: 48, r: 95, cd: 4.2}, ['dano', 'r', 'cd', 'aturde']);
ARMA_INICIAL.pop = 'directora_a';

;
// Fans of Survivors · Datos de las mecánicas nuevas (inspiradas en el fan game PokéSurvivor, 7-11-2026): evolución de armas,
// oleadas de choque, jefes que escalan, curanderos, altares, fuentes, cofres con candado y cambio de cartas.
// Van tras el flag 'survivors-mecanicas' (js/mecanicas.js). Si Daniel quiere cambiar el equilibrio, las cifras están aquí.
'use strict';

const MECANICAS = Object.freeze({
  // Evolución: un arma a nivel 5 + su mejora pareja (aunque sea a nivel 1) = carta dorada. Lo que gana el arma evolucionada:
  evolucion: Object.freeze({ dano: 1.8, n: 1, r: 1.2, cd: 0.85, pesoCarta: 40 }),
  // Oleadas de choque: un grupo grande que entra en fila por un lado de la pantalla
  choque: Object.freeze({ primera: 20, cadaMin: 40, cadaMax: 55, grupo: 14, porMinuto: 2, aviso: 1.6 }),
  // Jefes (los mini jefes cada 2 minutos): su vida y su daño suben con el tiempo; mientras hay uno vivo salen menos enemigos
  jefes: Object.freeze({ escalaCada: 600, ritmoConJefe: 0.25, embestidaCada: 5, embestidaAviso: 0.9, embestidaVel: 620, embestidaDura: 0.55, embestidaAncho: 46 }),
  // Curanderos (SoporteBot): como mucho tantos vivos; no se curan entre ellos y tus armas los buscan antes
  curanderos: Object.freeze({ maxVivos: 3, prioridad: 0.35, pesoVidaBaja: 0.4 }),
  // Sitios del mapa: aparecen cerca, duran un rato y se marcan con una flecha en el borde
  sitios: Object.freeze({
    primero: 30, cada: 35, maxVivos: 3, dura: 60, distMin: 260, distMax: 420, radio: 42,
    pesos: Object.freeze({ altar: 4, fuente: 3, candado: 3 }),
    altar: Object.freeze({ dura: 25, poderes: Object.freeze({ dano: 2, vel: 1.4, iman: 3, recarga: 0.6 }) }),
    fuente: Object.freeze({ curaPorSeg: 0.14, capacidad: 1 }),    // fracciones de tu vida máxima
    candado: Object.freeze({ abrir: 3.5, olvida: 0.5 }),           // segundos quieto al lado; lo que se pierde por segundo si te vas
  }),
  // Un principio con más ritmo (Daniel, 7-11-2026: «salen pocos enemigos al principio, me aburro»): las oleadas de los minutos 1 y 2
  // (sustituyen a las dos primeras de OLEADAS en datos.js) y el primer cerco, antes
  inicio: Object.freeze({
    oleadas: Object.freeze([
      // variados y rápidos desde el principio (Daniel, 7-11-2026): Descarga99 que corren y StarBot que disparan
      Object.freeze({ cada: 1, grupo: 3, mezcla: Object.freeze({ becario: 5, descargabot: 4, starbot: 2 }) }),
      Object.freeze({ cada: 1, grupo: 4, mezcla: Object.freeze({ becario: 4, descargabot: 4, starbot: 2, cajabotin: 1 }) }),
    ]),
    primerCerco: 45,
  }),
  // Dificultad (Daniel, 7-11-2026: «en el minuto 5 ya lo tenía todo y los enemigos ni llegan a mí»):
  // · xp: lo que cuesta cada nivel = base + paso × (n − 1) + extra × (niveles por encima de desde); unas 2,5 veces lo de antes
  // · vida: los enemigos tienen vida × (1 + lineal × min + cuadrado × min²): ×2,5 en el minuto 5 y ×5 en el 10 (antes ×1,65 y ×2,6)
  // · vel: +3 % de velocidad por minuto · grupo: cada grupo de las oleadas trae un 15 % más por minuto
  // · jefes: los mini jefes van más rápido, corren si te alejas y embisten más a menudo
  dificultad: Object.freeze({
    xp: Object.freeze({ base: 10, paso: 14, extra: 10, desde: 12 }),
    vida: Object.freeze({ lineal: 0.2, cuadrado: 0.02 }),
    velPorMinuto: 0.03, grupoPorMinuto: 0.15,
    jefes: Object.freeze({ vel: 1.4, corre: 2.2, distCorre: 300, embestidaCada: 3.5 }),
  }),
  // Cambio de cartas: cuántas veces por partida puedes volver a sacar las 3 cartas de subir de nivel
  cambiosCartas: 1,
});

// La mejora pareja de cada arma. Las de Animales Locos van una a una; las de las demás facciones, según su tipo de disparo.
const EVO_PAREJA = Object.freeze({
  zanahoria: 'punos', chaos: 'cafeina', ardillas: 'reflejos', castor: 'diploma',
  zorro: 'hitbox', suricata: 'vampirismo', mapache: 'iman', vacas: 'piel',
});
const EVO_PAREJA_TIPO = Object.freeze({
  bala: 'punos', boomerang: 'punos', tajo: 'punos', combo: 'punos',
  nova: 'reflejos', rayo: 'reflejos', torreta: 'reflejos',
  bomba: 'diploma', eclosion: 'diploma', golpe: 'diploma',
  onda: 'cafeina', corre: 'cafeina', charco: 'hitbox',
  aura: 'iman', haz: 'iman', orbita: 'piel', escudo: 'piel', ruleta: 'vampirismo',
});

;
// Fans of Survivors · Reglas de las mecánicas nuevas (dominio, sin pantalla): qué arma puede evolucionar, cuándo llega la siguiente
// oleada de choque, cuánto escala un jefe, a quién apuntan las armas, quién puede curar a quién y qué sitio del mapa sale.
// No usa reloj, azar, SAVE ni DOM: el azar se le pasa como función. Los datos, en js/datos-mecanicas.js. Tests: tests/survivors/.
'use strict';

const SVR = (() => {
  // la mejora pareja de un arma (por su id o, si es de otra facción, por su tipo de disparo); null si no tiene
  function pareja(idArma, arma, parejas, porTipo) {
    return parejas[idArma] || (arma && porTipo[arma.tipo]) || null;
  }
  // las armas que ya pueden evolucionar: nivel máximo + su pareja cogida + no evolucionada aún
  function evolucionesListas(armas, pasivas, evolucionadas, nivelMax, parejaDe) {
    const L = [];
    for (const k in armas) {
      if (armas[k] < nivelMax || evolucionadas[k]) continue;
      const p = parejaDe(k);
      if (p && (pasivas[p] || 0) > 0) L.push(k);
    }
    return L;
  }
  // las cifras de un arma evolucionada a partir de las de nivel máximo (no cambia el objeto que recibe)
  function aplicarEvolucion(v, E) {
    const r = Object.assign({}, v);
    if (typeof r.dano === 'number') r.dano *= E.dano;
    if (typeof r.n === 'number') r.n += E.n;
    if (typeof r.r === 'number') r.r *= E.r;
    if (typeof r.cd === 'number') r.cd *= E.cd;
    return r;
  }
  // segundos hasta la siguiente oleada de choque (entre cadaMin y cadaMax)
  const esperaChoque = (C, azar) => C.cadaMin + (C.cadaMax - C.cadaMin) * azar();
  // cuántos enemigos trae una oleada de choque en el minuto `min`
  const tamChoque = (C, min) => C.grupo + C.porMinuto * min;
  // lo que se multiplican la vida y el daño de un jefe que sale en el segundo t
  const escalaJefe = (J, t) => 1 + t / J.escalaCada;
  // lo rápido que salen los enemigos normales (1 = normal); con un jefe vivo, más despacio
  const ritmoOleada = (J, hayJefe) => (hayJefe ? J.ritmoConJefe : 1);
  // lo «cerca» que parece un enemigo al apuntar: los curanderos y los que tienen poca vida parecen más cerca (se eligen antes)
  function distanciaApuntar(d2, esCurandero, fraccionVida, C) {
    const vida = 1 - C.pesoVidaBaja + C.pesoVidaBaja * Math.max(0, Math.min(1, fraccionVida));
    return d2 * (esCurandero ? C.prioridad : 1) * vida;
  }
  // ¿puede este curandero curar a ese enemigo? Ni a sí mismo ni a otro curandero (así no se vuelven inmortales en grupo)
  const puedeCurar = (curador, objetivo) => curador !== objetivo && !objetivo.esCurandero && objetivo.vida < objetivo.vidaMax;
  // ¿puede salir otro curandero?
  const caben = (vivos, C) => vivos < C.maxVivos;
  // qué sitio del mapa sale (según los pesos) y dónde: a una distancia entre distMin y distMax del jugador
  function sorteaSitio(S, x, y, azar) {
    let tot = 0; for (const k in S.pesos) tot += S.pesos[k];
    let r = azar() * tot, tipo = Object.keys(S.pesos)[0];
    for (const k in S.pesos) { r -= S.pesos[k]; if (r <= 0) { tipo = k; break; } }
    const a = azar() * Math.PI * 2, d = S.distMin + (S.distMax - S.distMin) * azar();
    return { tipo, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
  }
  // el poder que da un altar (uno de los de S.altar.poderes, al azar)
  function sorteaPoder(A, azar) {
    const L = Object.keys(A.poderes);
    return L[Math.min(L.length - 1, Math.floor(azar() * L.length))];
  }
  // la cura de una fuente en dt segundos, sin pasar de lo que le queda; devuelve { cura, queda }
  function bebeFuente(F, vidaMax, queda, dt) {
    const cura = Math.min(queda, F.curaPorSeg * vidaMax * dt);
    return { cura, queda: queda - cura };
  }
  // el progreso de abrir un cofre con candado: sube si estás al lado y baja (despacio) si te vas; abierto al llegar a 1
  function progresoCandado(K, antes, cerca, dt) {
    const p = cerca ? antes + dt / K.abrir : antes - K.olvida * dt / K.abrir;
    return Math.max(0, Math.min(1, p));
  }
  // lo que cuesta pasar del nivel n al siguiente
  const xpNivel = (X, n) => Math.round(X.base + X.paso * (n - 1) + X.extra * Math.max(0, n - X.desde));
  // cuánto se multiplica la vida de los enemigos en el minuto min
  const vidaPorMinuto = (V, min) => 1 + V.lineal * min + V.cuadrado * min * min;
  // cuántos trae un grupo de las oleadas en el minuto min (al menos los de base)
  const grupoPorMinuto = (D, base, min) => Math.max(base, Math.round(base * (1 + D.grupoPorMinuto * min)));
  // cuánto más rápidos van los enemigos en el minuto min
  const velPorMinuto = (D, min) => 1 + D.velPorMinuto * min;
  return Object.freeze({ xpNivel, vidaPorMinuto, grupoPorMinuto, velPorMinuto, pareja, evolucionesListas, aplicarEvolucion, esperaChoque, tamChoque, escalaJefe, ritmoOleada,
    distanciaApuntar, puedeCurar, caben, sorteaSitio, sorteaPoder, bebeFuente, progresoCandado });
})();

;
// Fans of Survivors · El catálogo de este juego: qué hace aquí cada habilidad y objeto de la serie (AJUSTES.fx, en js/ajustes.js),
// lo que suma una carta con lo que lleva (cardMods), lo que el progreso común le pregunta al juego y la partida guardada.
// Lo común (economía, calidades, guardar) está en core/js/sistema/progreso.js.
'use strict';
const STATS = AJUSTES.stats;
const ABILITIES = catalogo('ab', Object.fromEntries(Object.keys(CATALOGO.ab).map(id => [id, {}])));
const ITEMS = catalogo('eq', Object.fromEntries(Object.keys(CATALOGO.eq).map(id => [id, {}])));
// de cada «fx» salen st (los valores centrales que cambian con la calidad) y desc (el texto con {0}, {1}…)
for (const DB of [ABILITIES, ITEMS]) for (const id in DB) {
  const D = DB[id], partes = []; D.fx = AJUSTES.fx[id] || []; D.st = []; D.fi = [];
  D.fx.forEach(([st, c]) => {
    const [txt, , signed] = STATS[st], fijo = c <= 0;
    if (!fijo) { D.fi.push(D.st.length); D.st.push(c); } else D.fi.push(-1);
    partes.push((signed ? (c < 0 ? '−' : '+') : '') + txt.replace('{v}', fijo ? String(Math.abs(c)) : '{' + (D.st.length - 1) + '}'));
  });
  const todo = partes.length > 2 ? partes.slice(0, -1).join(', ') + ' y ' + partes[partes.length - 1] : partes.join(' y ');
  D.desc = partes.length ? todo.charAt(0).toUpperCase() + todo.slice(1) + '.' : 'No hace nada en este juego.';
}

/* ---------- las facciones de este juego ---------- */
// Animales Locos siempre está abierta; las demás se abren con los minutos aguantados en total (DESBLOQUEO, en datos-facciones.js)
const FAC_JUGABLES = ['animales', ...Object.keys(DESBLOQUEO)];
const minutosTotales = () => (SAVE.stats && SAVE.stats.minuto) || 0;
const isUnlocked = f => f === 'animales' || (f in DESBLOQUEO && minutosTotales() >= DESBLOQUEO[f]) || !!SAVE.testAll;
// la facción con la que juegas: la que elegiste, si sigue abierta
const facNow = () => (SAVE.fac && FAC_JUGABLES.includes(SAVE.fac) && isUnlocked(SAVE.fac) ? SAVE.fac : 'animales');
const armaDeFac = k => ARMAS[k].fac || 'animales';
const facOfCard = k => FACTION_ORDER.find(f => FACTIONS[f].leader === k || FACTIONS[f].units.includes(k));
// qué arma es cada carta (el líder dispara las Zanahorias y hace el Chaos Jump)
const ARMA_DE = {};
for (const k in ARMAS) if (!ARMA_DE[ARMAS[k].carta]) ARMA_DE[ARMAS[k].carta] = k;

/* ---------- lo que lleva una carta, sumado ---------- */
function cardMods(k) {
  const lvl = (SAVE.units[k] && SAVE.units[k].lvl) || 1, M = { lvl, lvlMul: 1 + ECON.lvlStep * (lvl - 1), n: 0, J: {} };
  const E = (isLeader(k) && SAVE.equip[facOfCard(k)]) || {};
  for (const it of [invGet(SAVE.abEquip[k]), ...Object.keys(SLOTS).map(sl => invGet(E[sl]))]) {
    if (!it) continue; const D = defOf(it), V = valsOf(it); M.n++;
    D.fx.forEach(([st, c], i) => { const v = D.fi[i] < 0 ? c : V[D.fi[i]]; M.J[st] = (M.J[st] || 0) + (STATS[st][1] ? v / 100 : v); });
  }
  return M;
}
// lo que llevas al empezar una partida: el líder mejora a todo; cada carta-arma, solo a su arma
function modsPartida() {
  const F = FACTIONS[facNow()], L = cardMods(F.leader), arma = {};
  for (const k of F.units) { const m = cardMods(k); arma[k] = { mul: m.lvlMul * (1 + (m.J.dmg || 0)), cd: m.J.cd || 0, area: m.J.area || 0, crit: m.J.crit || 0 }; }
  return { L, arma };
}

/* ---------- lo que la colección y las horas extra le preguntan al juego ---------- */
const pc = v => (v > 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + ' %';
function effStats(k) {
  const M = cardMods(k), b = [];
  if (M.J.dmg) b.push(pc(M.J.dmg) + ' de daño'); if (M.J.hp) b.push(pc(M.J.hp) + ' de vida'); if (M.J.speed) b.push(pc(M.J.speed) + ' de velocidad');
  if (M.J.cd) b.push(pc(M.J.cd) + ' de recarga'); if (M.J.area) b.push(pc(M.J.area) + ' de área');
  const extra = Object.keys(M.J).filter(s => !['dmg', 'hp', 'speed', 'cd', 'area'].includes(s)).length; if (extra) b.push(extra > 1 ? `${extra} efectos más` : '1 efecto más');
  return { M, boosts: b };
}
function cardStats(k, es) {
  const M = es.M;
  if (isLeader(k)) return `Vida ${Math.round(SV.jugador.vida * M.lvlMul * (1 + (M.J.hp || 0)))} · Daño de todas las armas ×${(M.lvlMul * (1 + (M.J.dmg || 0))).toFixed(2).replace('.', ',')}`;
  const a = ARMA_DE[k]; return a ? `Arma: ${ARMAS[a].nombre} · Daño ×${(M.lvlMul * (1 + (M.J.dmg || 0))).toFixed(2).replace('.', ',')}` : 'Todavía no es un arma en este juego';
}
function cardDesc(k) {
  if (isLeader(k)) return k === 'bunny' ? 'Tu personaje. Lanza zanahorias y salta con Chaos Jump. Su nivel, su habilidad y sus objetos mejoran a todas tus armas.' : 'Tu personaje cuando juegas con esta facción. Su nivel, su habilidad y sus objetos mejoran a todas tus armas.';
  const a = ARMA_DE[k]; return a ? ARMAS[a].desc : CFG.cards[k].desc;
}
const passiveText = fac => (FAC_JUGABLES.includes(fac) ? 'En este juego, tus 6 cartas son tus armas: cuanto más nivel tenga cada una, más daño hace su arma.' : 'Todavía no se puede jugar con esta facción en Fans of Survivors.');
// qué le falta a una facción cerrada (lo enseña la colección)
const bloqueadaTexto = fac => `Bloqueada: aguanta ${DESBLOQUEO[fac]} minutos en total en Fans of Survivors (llevas ${Math.min(minutosTotales(), DESBLOQUEO[fac])}) o activa el modo pruebas en Opciones.`;
// poder del líder en horas extra: 100 = nivel 1 sin nada
function idlePower(fac) {
  const M = cardMods(FACTIONS[fac].leader), J = M.J;
  const aguante = (1 + (J.hp || 0)) / (1 - Math.min(0.6, (J.armor || 0) + (J.dodge || 0))) * (1 + (J.revive || 0)) * (1 + 0.2 * (J.regen || 0));
  const pegada = (1 + (J.dmg || 0)) * (1 + (J.cd || 0)) * (1 + (J.area || 0) * 0.5) * (1 + (J.crit || 0)) * (1 + (J.speed || 0) * 0.3);
  return Math.max(1, M.lvlMul * Math.sqrt(Math.max(0.2, aguante) * Math.max(0.2, pegada)) + 0.05 * M.n);
}

/* ---------- premios de una partida (lo que se da lo decide js/interfaz.js) ---------- */
function give(gold, gems, xp, evento) { ECO.ganar('recompensa', { gold, gems }, evento); saveGame(); return `<span class="rw-chip ol">${COIN_SVG}+${fmt(gold)}</span>${gems ? `<span class="rw-chip ol">${GEM_SVG}+${fmt(gems)}</span>` : ''}${xp ? `<div class="rw-xp">Experiencia: +${fmt(xp)} para las cartas que has usado</div>` : ''}`; }

/* ---------- la partida guardada (la misma forma que la de los otros juegos) ---------- */
function metaDefaults(s) {
  const d = { gold: ECON.start.gold, gems: ECON.start.gems, units: {}, inv: [], invSeq: 0, abEquip: {}, equip: {}, pity: {}, giftDay: '', idle: null, seenVer: '', tickets: 0,
    stats: {}, achC: {}, achR: {}, pass: { xp: 0, prem: false, free: [], paid: [] }, login: { last: '', day: 0, best: 0 }, record: null, fac: 'animales' };
  for (const k in d) if (s[k] == null) s[k] = d[k];
  s.inv = s.inv.filter(it => (it.k === 'ab' ? ABILITIES : ITEMS)[it.id]);
  return s;
}
function newSave() { return metaDefaults({ v: 1, muted: false }); }
const migrateSave = s => metaDefaults(s);
SAVE = loadSave();

;
// Fans of Survivors · Sonido de este juego: el silencio, los volúmenes y qué canción toca en cada momento.
// El altavoz, los efectos y el motor de música son comunes: core/js/sistema/sonido.js. Las canciones, core/js/serie/canciones.js.
'use strict';
const sonidoApagado = () => !!SAVE.muted;
const volGeneral = () => (SAVE.muted ? 0 : SAVE.vol == null ? 1 : SAVE.vol);
const volMusica = () => 0.3 * (SAVE.mus == null ? 0.5 : SAVE.mus);
// en el menú, la que elijas en Opciones; jugando, la de Animales Locos (más rápida en el último minuto); con el jefe, la suya
function musicUpdate() {
  if (!AC || !M.bus) return;
  let want = SAVE.menuMus && TRACKS[SAVE.menuMus] ? SAVE.menuMus : 'menu';
  if (P && P.estado === 'fin') want = M.want;   // suenan la de ganar o perder
  else if (P && enPartida()) want = P.jefe ? 'boss0' : 'animales';
  if (want !== M.want) { M.want = want; musicSet(want); }
  M.tmT = P && P.cofreTempo ? P.cofreTempo : P && enPartida() && !P.jefe && P.t > SV.duracion - 60 ? 1.12 : 1;   // en el cofre la música se acelera con el suspense
  const duck = !!(P && enPartida() && P.estado !== 'jugando' && P.estado !== 'fin' && P.estado !== 'cofre');   // en pausa y al subir de nivel suena apagada (con el cofre, no)
  if (duck !== M.duck) { M.duck = duck; M.lp.frequency.setTargetAtTime(duck ? 700 : 18000, AC.currentTime, 0.08); }
}
setInterval(() => { try { musicUpdate(); } catch (e) { /* la música nunca debe parar el juego */ } }, 40);

;
// Fans of Survivors · RETOS de este juego: sus misiones, sus logros y lo que enseña su perfil.
// El sistema (cómo se cuentan, se cobran y se pintan) es común y está en core/js/retos.js; aquí solo van los datos y
// lo que pasa al acabar una partida. Para añadir una misión o un logro basta con escribirlo aquí.
'use strict';
/* ---------- al acabar una partida se pasa todo de una vez a misiones y logros ----------
   Nombres de lo que se cuenta: play, win, kill, minuto (minutos aguantados), nivel (subidas de nivel en partida), cofre,
   bosskill (SurvivalBot despedido), arma_<id> (partidas usando esa arma), elite (gordos despedidos). */
function cierraRetos(win, o) {
  missionEvent('play', 1); missionEvent('kill', o.kills); missionEvent('minuto', Math.floor(o.t / 60)); missionEvent('nivel', o.nivel - 1);
  if (o.cofres) missionEvent('cofre', o.cofres);
  if (o.elites) missionEvent('elite', o.elites);
  for (const a of o.armas) stat('arma_' + a, 1);
  stat('fac_' + o.fac, 1);
  SAVE.stats.best_t = Math.max(SAVE.stats.best_t || 0, Math.floor(o.t));
  SAVE.stats.best_k = Math.max(SAVE.stats.best_k || 0, o.kills); SAVE.stats.best_n = Math.max(SAVE.stats.best_n || 0, o.nivel);
  const h = new Date().getHours(); if (h < 5) stat('night', 1);
  if (o.kills >= 1500) stat('massacre', 1);
  if (o.armas.length >= SV.maxArmas) stat('arsenal', 1);
  if (!win) { stat('lose', 1); SAVE.stats.streak = 0; achScan(); return; }
  missionEvent('win', 1); missionEvent('bosskill', 1); missionEvent('facwin', 1, o.fac); stat('facwin_' + o.fac, 1);
  if (o.vida < 0.15) stat('closecall', 1);
  SAVE.stats.streak = (SAVE.stats.streak || 0) + 1; SAVE.stats.bestStreak = Math.max(SAVE.stats.bestStreak || 0, SAVE.stats.streak);
  achScan();
}
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

const RETOS = {
  categorias: [['all', 'Todos'], ['b', 'Batallas'], ['c', 'Cartas'], ['g', 'Gashapón'], ['d', 'Constancia'], ['s', 'Secretos']],
  /* ---------- misiones diarias: cada día salen 4 de esta lista ---------- */
  diarias: [
    { id: 'play3', txt: 'Juega 3 partidas', goal: 3, ev: 'play' },
    { id: 'kill500', txt: 'Despide a 500 robots', goal: 500, ev: 'kill' },
    { id: 'kill1500', txt: 'Despide a 1.500 robots', goal: 1500, ev: 'kill' },
    { id: 'min10', txt: 'Aguanta 10 minutos en total', goal: 10, ev: 'minuto' },
    { id: 'min5', txt: 'Aguanta 5 minutos en total', goal: 5, ev: 'minuto' },
    { id: 'nivel30', txt: 'Sube 30 niveles en tus partidas', goal: 30, ev: 'nivel' },
    { id: 'cofre1', txt: 'Abre un Cofre de botín', goal: 1, ev: 'cofre' },
    { id: 'elite2', txt: 'Despide a 2 enemigos gigantes', goal: 2, ev: 'elite' },
    { id: 'win1', txt: 'Despide a SurvivalBot', goal: 1, ev: 'win' },
    { id: 'pull1', txt: 'Gira una vez el gashapón', goal: 1, ev: 'pull' },
    { id: 'lvl1', txt: 'Sube de nivel una carta', goal: 1, ev: 'lvlup' },
    { id: 'gift', txt: 'Recoge el regalo diario de la tienda', goal: 1, ev: 'gift' },
  ],
  /* ---------- misiones semanales: cada lunes salen 4 de esta lista ---------- */
  semanales: [
    { id: 'wplay', txt: 'Juega 20 partidas', goal: 20, ev: 'play' },
    { id: 'wkill', txt: 'Despide a 10.000 robots', goal: 10000, ev: 'kill' },
    { id: 'wmin', txt: 'Aguanta 60 minutos en total', goal: 60, ev: 'minuto' },
    { id: 'wwin', txt: 'Despide a SurvivalBot 3 veces', goal: 3, ev: 'win' },
    { id: 'wcofre', txt: 'Abre 8 Cofres de botín', goal: 8, ev: 'cofre' },
    { id: 'wnivel', txt: 'Sube 200 niveles en tus partidas', goal: 200, ev: 'nivel' },
    { id: 'wpull', txt: 'Gira 10 veces el gashapón', goal: 10, ev: 'pull' },
    { id: 'wlvl', txt: 'Sube 5 niveles a tus cartas', goal: 5, ev: 'lvlup' },
  ],
  /* ---------- perfil ---------- */
  perfil() {
    const S = SAVE.stats;
    return { sub: `Récord: ${mmss(S.best_t || 0)} · Pase nivel ${passLevel()}`, celdas: [
      ['RÉCORD', mmss(S.best_t || 0), 'aguantado'],
      ['SURVIVALBOT', fmt(S.win || 0), 'veces despedido'],
      ['PARTIDAS', fmt(S.play || 0), 'jugadas'],
      ['ROBOTS', fmt(S.kill || 0), 'despedidos'], celdaLogros(), celdaRacha()] };
  },
  avatares: () => ['animales'],
  /* ---------- logros: fam(id, categoría, de dónde sale, metas, gemas, nombre, texto, broma, pista si es secreto) ---------- */
  logros(fam, veces) {
    const ownCount = k => new Set(SAVE.inv.filter(it => it.k === k).map(it => it.id)).size;
    // -- Batallas
    fam('play', 'b', 'play', [1, 10, 25, 50, 100, 250, 500, 1000], [5, 5, 10, 15, 20, 30, 45, 60], 'Fichando', g => veces(g, 'Juega tu primera partida.', 'Juega {n} partidas.'), 'Aquí sí cuentan tus horas.');
    fam('win', 'b', 'win', [1, 5, 10, 25, 50, 100, 250], [30, 15, 20, 30, 50, 70, 100], ['Robot despedido', 'Ya es costumbre', 'Diez cartas de despido', 'Recursos Humanos te teme', 'El CEO cambia de robot', 'Cien despidos', 'Leyenda del despido'],
      g => veces(g, 'Despide a SurvivalBot.', 'Despide a SurvivalBot {n} veces.'), 'Microblizz ya busca otro robot.');
    fam('kill', 'b', 'kill', [500, 2500, 10000, 25000, 50000, 100000, 250000, 500000, 1000000], [5, 10, 15, 25, 35, 45, 60, 80, 120], 'Adiós, robots', g => `Despide a ${fmt(g)} robots.`, 'Microblizz tendrá que comprar más.');
    fam('minuto', 'b', 'minuto', [10, 60, 180, 600, 1500, 3000], [5, 10, 20, 30, 45, 70], 'Horas de oficina', g => `Aguanta ${fmt(g)} minutos en total.`, 'Sin fichar la salida.');
    fam('besta', 'b', () => Math.floor((SAVE.stats.best_t || 0) / 60), [1, 3, 5, 7, 10], [5, 10, 15, 20, 30], 'Superviviente', g => `Aguanta ${g} minutos en una partida.`, 'Más que un becario en Microblizz.');
    fam('nivel', 'b', () => SAVE.stats.best_n || 0, [10, 20, 30, 40, 50], [5, 10, 15, 25, 40], 'Ascenso exprés', g => `Llega al nivel ${g} en una partida.`, 'Un ascenso por minuto. En Microblizz, uno por década.');
    fam('cofre', 'b', 'cofre', [1, 10, 50, 100, 250], [10, 15, 25, 40, 60], 'Sin microtransacciones', g => veces(g, 'Abre un Cofre de botín.', 'Abre {n} Cofres de botín.'), 'Gratis. Que no se entere el CEO.');
    fam('elite', 'b', 'elite', [1, 10, 50, 100, 250], [10, 15, 25, 40, 60], 'Cuanto más grandes…', g => veces(g, 'Despide a un enemigo gigante.', 'Despide a {n} enemigos gigantes.'), '…más fuerte es el finiquito.');
    fam('wstreak', 'b', () => SAVE.stats.bestStreak || 0, [2, 3, 5, 10], [10, 15, 30, 60], 'En racha', g => `Despide a SurvivalBot ${g} veces seguidas.`, 'Microblizz pide revisar la jugada.');
    // -- Cartas: cada arma tiene su logro de usarla y cada carta el de subirla de nivel
    const F = FACTIONS.animales;
    for (const a in ARMAS) {
      if (armaDeFac(a) !== 'animales') continue;
      const nm = ARMAS[a].nombre;
      fam('ar_' + a, 'c', 'arma_' + a, [1, 10, 50, 100, 250], [5, 5, 10, 15, 25], `Fan de ${nm}`, g => veces(g, `Juega una partida con ${nm}.`, `Juega {n} partidas con ${nm}.`), 'Carta de Animales Locos.');
    }
    // -- Las otras facciones: jugar y ganar con cada una
    for (const f of Object.keys(DESBLOQUEO)) {
      const nm = FACTIONS[f].name;
      fam('fp_' + f, 'c', 'fac_' + f, [1, 10, 50], [5, 10, 25], `Fan de ${nm}`, g => veces(g, `Juega una partida con ${nm}.`, `Juega {n} partidas con ${nm}.`), 'Una facción más para sobrevivir.');
      fam('fw_' + f, 'c', 'facwin_' + f, [1, 5], [10, 25], `Campeón de ${nm}`, g => veces(g, `Gana una partida con ${nm}.`, `Gana {n} partidas con ${nm}.`), 'SurvivalBot no esperaba refuerzos.');
    }
    for (const k of [F.leader, ...F.units]) {
      const nm = CFG.cards[k].name;
      fam('cl_' + k, 'c', () => uSave(k).lvl, [2, 3, 5, 7, 10], [5, 5, 5, 5, 10], `Ascenso de ${nm}`, g => `Sube a ${nm} a nivel ${g}.`, g => (g === 10 ? 'Nivel máximo. Ni el CEO llega tan alto.' : 'Carta de Animales Locos.'));
    }
    fam('lvl', 'c', 'lvlup', [1, 10, 25, 50], [5, 10, 25, 50], 'Subida de sueldo', g => veces(g, 'Sube de nivel una carta.', 'Sube {n} niveles a tus cartas.'), 'A ti sí te suben el sueldo.');
    // -- Gashapón
    fam('pull', 'g', 'pull', [1, 10, 50, 100, 250, 500, 1000], [5, 5, 10, 30, 30, 50, 70], 'Adicto a las cápsulas', g => veces(g, 'Gira el gashapón por primera vez.', 'Gira {n} veces el gashapón.'), 'Microblizz te manda una postal.');
    fam('leg', 'g', 'leg', [1, 5, 10, 25], [10, 15, 25, 40], 'Suerte legendaria', g => veces(g, 'Consigue una legendaria en el gashapón.', 'Consigue {n} legendarias en el gashapón.'), 'Salen 3 de cada 100. Dicen.');
    const N_AB = Object.keys(ABILITIES).length, N_EQ = Object.keys(ITEMS).length;
    fam('ownab', 'g', () => ownCount('ab'), [5, 10, 15, N_AB], [10, 20, 30, 80], 'Coleccionista de habilidades', g => g === N_AB ? 'Consigue todas las habilidades.' : `Consigue ${g} habilidades distintas.`, 'Hazte con todas.');
    fam('owneq', 'g', () => ownCount('eq'), [5, 10, 20, N_EQ], [10, 20, 45, 80], 'Coleccionista de objetos', g => g === N_EQ ? 'Consigue todos los objetos.' : `Consigue ${g} objetos distintos.`, 'Tu armario es más grande que la sede de Microblizz.');
    fam('goldb', 'g', () => SAVE.gold, [1000, 5000, 25000, 100000], [5, 10, 20, 45], 'Hucha de oro', g => `Ten ${fmt(g)} de oro a la vez.`, 'El CEO quiere saber tu secreto.');
    // -- Constancia
    fam('days', 'd', 'days', [1, 3, 7, 14, 30, 60, 100], [5, 10, 15, 20, 30, 40, 50], 'Fichaje diario', g => veces(g, 'Juega un día.', 'Juega {n} días distintos.'), 'Más constante que los servidores de Microblizz.');
    fam('daily', 'd', 'dailydone', [1, 10, 25, 50, 100], [5, 10, 15, 20, 30], 'Misión cumplida', g => veces(g, 'Completa una misión diaria.', 'Completa {n} misiones diarias.'), 'Más productivo que un consejo de dirección.');
    fam('passl', 'd', () => passLevel(), [1, 5, 10, 20, 30], [5, 10, 15, 25, 50], 'Pase de batalla', g => `Llega al nivel ${g} del pase de batalla.`, 'Dura hasta que Microblizz lo cierre.');
    fam('idle', 'd', 'idle', [1, 10, 50, 100], [10, 15, 25, 40], 'Horas extra', g => veces(g, 'Recoge lo que gana tu líder en HORAS EXTRA.', 'Recoge {n} veces las HORAS EXTRA.'), 'Aquí las horas extra sí se pagan.');
    // -- Secretos
    const SECRETS = [
      ['night', 'night', 1, 40, 'Turno de noche', 'Juega una partida entre las 0:00 y las 5:00.', 'Microblizz también te vigila de noche.', 'Pista: hay horas en las que hasta Microblizz duerme.'],
      ['massacre', 'massacre', 1, 40, 'Despidos al revés', 'Despide a 1.500 robots en una sola partida.', 'Recursos humanos no da abasto.', 'Pista: muchísimos robots en una sola partida.'],
      ['arsenal', 'arsenal', 1, 30, 'Arsenal completo', 'Llena los 6 huecos de arma en una partida.', 'Seis cartas, cero contratos.', 'Pista: más armas, más caos.'],
      ['close', 'closecall', 1, 40, 'Por los pelos', 'Despide a SurvivalBot con menos del 15 % de vida.', 'Ni el VAR lo tenía claro.', 'Pista: ganar cuando todo parecía perdido.'],
      ['howto', 'howto', 1, 20, 'Leer las instrucciones', 'Abre «Cómo se juega».', 'Nadie lo hace. Tú sí.', 'Pista: está en el menú principal.'],
      ['mute', 'mute', 1, 20, 'Silencio, se juega', 'Quita el sonido.', 'Así no oyes al CEO.', 'Pista: ssshhh.'],
      ['lose', 'lose', 10, 30, 'Aprender a perder', 'Pierde 10 partidas.', 'Microblizz lo celebra con otro yate.', 'Pista: de los errores se aprende.'],
      ['pause', 'pause', 10, 20, 'Pausa para el café', 'Pausa la partida 10 veces.', 'Un derecho básico. Menos en Microblizz.', 'Pista: tómate un respiro.'],
      ['news', 'news', 1, 20, 'Al día', 'Lee las novedades del juego.', 'Las notas de Microblizz son de broma. ¿O no?', 'Pista: el juego cambia; entérate.'],
    ];
    for (const [id, src, goal, gm, nm, txt, jk, hint] of SECRETS) fam('s_' + id, 's', src, [goal], [gm], nm, () => txt, jk, hint);
  },
};

;
// Fans of Survivors · La partida: el jugador, los enemigos, las oleadas, los cristales de CAOS, subir de nivel y el jefe final.
// Las armas están en armas.js; el dibujo, en dibujo.js; las pantallas y los controles, en interfaz.js. Las cifras, en datos.js.
'use strict';

// el tamaño de choque de cada dibujo (core lo deja vacío: cada juego pone el suyo). Solo hace falta para dibujar los pies.
for (const k in TYPES) if (TYPES[k] && !CFG.units[k]) CFG.units[k] = { r: 12 };
Object.assign(CFG.units, { bunny: { r: 20 }, squirrel: { r: 12 }, beaver: { r: 12 }, fox: { r: 14 }, meercat: { r: 12 }, junkcoon: { r: 14 }, mechavaca: { r: 22 }, vaca: { r: 12 } });
for (const k in ENEMIGOS) CFG.units[ENEMIGOS[k].spr] = { r: ENEMIGOS[k].r };

let P = null;          // la partida en curso
let sigId = 1;         // número de cada enemigo (para que cada uno se balancee a su ritmo)
const MANDO = { x: 0, y: 0 };   // hacia dónde quiere ir el jugador (lo rellena interfaz.js), de -1 a 1

/* ---------- empezar ---------- */
// lo que llevas puesto (nivel de las cartas, habilidades y objetos del gashapón): js/catalogo.js
function modsJugador() {
  const { L, arma } = modsPartida(), J = L.J;
  return { dmg: L.lvlMul * (1 + (J.dmg || 0)), hp: L.lvlMul * Math.max(0.3, 1 + (J.hp || 0)), speed: Math.max(0.5, 1 + (J.speed || 0)), cd: Math.min(0.5, J.cd || 0),
    area: J.area || 0, pickup: J.pickup || 0, regen: J.regen || 0, armor: Math.min(0.6, J.armor || 0), dodge: J.dodge || 0, crit: J.crit || 0, xp: J.xp || 0,
    revive: J.revive || 0, heal: J.heal || 0, arma };
}
function nuevaPartida() {
  const J = SV.jugador, MJ = modsJugador(), vida = Math.round(J.vida * MJ.hp), fac = facNow();
  P = {
    mods: MJ, fac, lider: FACTIONS[fac].leader, zonas: [], trampas: [], torretas: [], escudoN: 0, reviveUsado: false, cofres: 0, elites: 0,
    cajasRotas: new Set(), cajasVida: new Map(), cajasGolpe: new Map(), oroCajas: 0, objetosCajas: 0,
    t: 0, estado: 'jugando', ganado: false, finT: 0,
    jug: { x: 0, y: 0, vida, vidaMax: vida, face: 1, andando: false, walk: 0, invulT: 0, golpeT: 0, congT: 0, salto: null, muerto: false },
    cam: { x: 0, y: 0 },
    armas: { [ARMA_INICIAL[fac]]: 1 }, pasivas: {}, cd: {},
    xp: 0, nivel: 1, xpSig: SV.xpNivel(1), pendientes: 0,
    enemigos: [], proy: [], balas: [], gemas: [], cosas: [], efectos: [], numeros: [], parts: [], marcas: [],
    vacas: null, auraT: 0, kills: 0, puntos: 0,
    oleadaT: 0, evento: 0, miniJefe: 0, ultimoShiny: 0, cofresPend: 0, jefe: null, jefeVisto: false,
    sacudida: 0, aviso: null, chat: [], chatT: 8, rachaKills: [], hitStop: 0,
  };
  sigId = 1;
  MEC.iniciar();
  P.xpSig = MEC.xpNivel(1);
  chatDecir('start');
  aviso('¡SOBREVIVE 10 MINUTOS!', tr('Microblizz manda a toda su plantilla a por {l}', { l: CFG.cards[P.lider].name }));
}

/* ---------- cifras del jugador con sus mejoras ---------- */
const nvP = k => P.pasivas[k] || 0;
const multDano = () => EFECTO.dano(nvP('punos')) * P.mods.dmg * MEC.buff('dano');
const multRecarga = () => Math.max(0.3, EFECTO.recarga(nvP('reflejos')) * (1 - P.mods.cd) * MEC.buff('recarga'));
const radioRecoger = () => SV.jugador.recoger * EFECTO.recoger(nvP('iman')) * (1 + P.mods.pickup) * MEC.buff('iman');
const velJugador = () => SV.jugador.velocidad * EFECTO.velocidad(nvP('cafeina')) * P.mods.speed * MEC.buff('vel');

/* ---------- la rejilla: para buscar enemigos cercanos sin mirarlos todos ---------- */
const CELDA = 48;
let REJ = new Map();
const claveR = (ix, iy) => ix * 100003 + iy;
function rehacerRejilla() {
  REJ = new Map();
  for (const e of P.enemigos) {
    const k = claveR(Math.floor(e.x / CELDA), Math.floor(e.y / CELDA));
    let l = REJ.get(k); if (!l) REJ.set(k, (l = [])); l.push(e);
  }
}
// llama a fn con cada enemigo a menos de r de (x, y)
function cerca(x, y, r, fn) {
  const a = Math.floor((x - r) / CELDA), b = Math.floor((x + r) / CELDA), c = Math.floor((y - r) / CELDA), d = Math.floor((y + r) / CELDA);
  for (let ix = a; ix <= b; ix++) for (let iy = c; iy <= d; iy++) {
    const l = REJ.get(claveR(ix, iy)); if (!l) continue;
    for (const e of l) if (!e.muerto && (e.x - x) ** 2 + (e.y - y) ** 2 <= (r + e.r * e.escala) ** 2) fn(e);
  }
}
function masCercano(x, y, max, saltar) {
  let mejor = null, md = max * max;
  for (const e of P.enemigos) {
    if (e.muerto || (saltar && saltar.has(e))) continue;
    const d2 = (e.x - x) ** 2 + (e.y - y) ** 2; if (d2 > max * max) continue;
    const d = MEC.distancia(e, d2); if (d < md) { md = d; mejor = e; }
  }
  return mejor;
}

/* ---------- los enemigos ---------- */
function crearEnemigo(tipo, x, y, extra = {}) {
  const d = ENEMIGOS[tipo], min = Math.floor(P.t / 60);
  const vida = extra.vida || d.vida * MEC.vidaMin(min) * (extra.shinyMul || 1);
  const e = {
    id: sigId++, tipo, d, spr: extra.spr || d.spr, x, y, vida, vidaMax: vida, vel: (extra.vel || d.vel * MEC.velMin(min)) * rand(0.92, 1.08), dano: extra.dano || d.dano * (1 + min * 0.05),
    r: extra.r || d.r, escala: extra.escala || 1, face: 1, walk: Math.random() * 6, hitT: 0, kbx: 0, kby: 0, edad: 0, tiroT: rand(1, 3), curaT: rand(0.5, 2),
    elite: !!extra.elite, shiny: !!extra.shiny, jefe: !!extra.jefe, xp: extra.xp !== undefined ? extra.xp : d.xp, vacaT: 0, auraT: 0, muerto: false, congT: 0,
  };
  if (e.shiny) { numero(x, y - 60, '¡SHINY!', '#ffe45c'); play('crown'); }
  P.enemigos.push(e); return e;
}
// un punto justo fuera de la pantalla, alrededor del jugador
function puntoFuera() {
  const j = P.jug, ax = 310, ay = 520, lado = Math.random() * (ax + ay) * 2;
  let x, y;
  if (lado < ax * 2) { x = j.x - ax + lado; y = j.y + (Math.random() < 0.5 ? -ay : ay); }
  else { y = j.y - ay + (lado - ax * 2); x = j.x + (Math.random() < 0.5 ? -ax : ax); }
  return { x, y };
}
function elegirPeso(mezcla) {
  let tot = 0; for (const k in mezcla) tot += mezcla[k];
  let r = Math.random() * tot; for (const k in mezcla) { r -= mezcla[k]; if (r <= 0) return k; }
  return Object.keys(mezcla)[0];
}
function oleadas(dt) {
  if (P.jefe) {   // con el jefe solo salen unos pocos becarios sueltos
    P.oleadaT -= dt; if (P.oleadaT <= 0 && P.enemigos.length < 60) { P.oleadaT = 2.5; const p = puntoFuera(); crearEnemigo('becario', p.x, p.y); }
    return;
  }
  const O = MEC.oleada(Math.floor(P.t / 60));
  P.oleadaT -= dt;
  if (P.oleadaT <= 0) {
    P.oleadaT = O.cada / MEC.ritmo();
    const p = puntoFuera();
    const brillo = tocaShiny() ? Math.floor(Math.random() * O.grupo) : -1;   // cuál del grupo sale shiny
    for (let i = 0, n = MEC.grupo(O.grupo, Math.floor(P.t / 60)); i < n && P.enemigos.length < SV.maxEnemigos; i++) crearEnemigo(MEC.tipoQueSale(elegirPeso(O.mezcla)), p.x + rand(-30, 30), p.y + rand(-30, 30), i === brillo ? marcaShiny() : {});
  }
  // un mini jefe cada SV.apariciones.miniJefeCada segundos (no si ya viene el jefe final)
  const A = SV.apariciones, tMini = A.miniJefeCada * (P.miniJefe + 1);
  if (P.t >= tMini && tMini < SV.duracion - 20) {
    const m = MINIJEFES[Math.min(P.miniJefe, MINIJEFES.length - 1)]; P.miniJefe++;
    aviso(m.aviso, 'Suelta un Cofre de botín (sin microtransacciones)'); play('horn');
    const p = puntoFuera(), d = ENEMIGOS[m.enemigo];
    const k = MEC.escalaJefe();
    crearEnemigo(m.enemigo, p.x, p.y, { elite: true, vida: m.vida * k, escala: m.escala, r: d.r * m.escala * 0.75, vel: d.vel * MEC.velJefe(), dano: d.dano * 2 * k, xp: 40 });
  }
  // los momentos especiales
  const ev = EVENTOS[P.evento];
  if (ev && P.t >= MEC.tEvento(P.evento, ev.t)) {
    P.evento++;
    aviso(ev.aviso, '¡Que no te rodeen!');
    play('horn');
    for (let i = 0; i < ev.n; i++) { const a = (i / ev.n) * Math.PI * 2; crearEnemigo(ev.enemigo, P.jug.x + Math.cos(a) * 380, P.jug.y + Math.sin(a) * 420); }
  }
  if (P.t >= SV.duracion && !P.jefe) llegaJefe();
}
// ¿le toca ser shiny al enemigo que sale? Por suerte (SV.apariciones.shinyProb) o porque lleva mucho sin salir uno
function tocaShiny() {
  const A = SV.apariciones;
  return Math.random() < A.shinyProb || P.t - P.ultimoShiny >= A.shinyMaxEspera;
}
function marcaShiny() {   // marca al enemigo como shiny y reinicia la cuenta
  P.ultimoShiny = P.t; return { shiny: true, shinyMul: SV.apariciones.shinyVida, xp: SV.apariciones.shinyXp };
}
// el cofre que sueltan los mini jefes y los shiny (se abre al pisarlo: js/cofre.js)
function soltarCofre(x, y) { P.cosas.push({ tipo: 'cofre', x, y, t: 0 }); play('crown'); }
function llegaJefe() {
  const p = puntoFuera();
  P.jefe = crearEnemigo('fallen', p.x, p.y, { jefe: true, spr: JEFE.spr, vida: JEFE.vida, escala: JEFE.escala, r: JEFE.r, vel: JEFE.vel, dano: JEFE.dano, xp: 0 });
  P.jefe.entT = 3; P.jefe.despT = 5; P.jefe.nombre = JEFE.nombre;
  aviso('¡LLEGA SURVIVALBOT!', '«Hemos comprado vuestro juego… y lo vamos a cerrar.»');
  play('horn'); chatDecir('boss');
}

function moverEnemigos(dt) {
  const j = P.jug;
  for (const e of P.enemigos) {
    if (e.muerto) continue;
    e.edad += dt; e.hitT = Math.max(0, e.hitT - dt);
    if (e.congT > 0) { e.congT -= dt; continue; }
    const dx = j.x - e.x, dy = j.y - e.y, dd = Math.hypot(dx, dy) || 1;
    // los que se han quedado muy lejos vuelven a aparecer delante del jugador
    if (dd > 900 && !e.jefe) { const p = puntoFuera(); e.x = p.x; e.y = p.y; continue; }
    let v = e.vel;
    if (e.lentoT > 0) { e.lentoT -= dt; v *= 0.5; }   // frenado por un arma
    if (e.jefe && e.vida < e.vidaMax * JEFE.furia) v *= 1.35;
    v *= MEC.persigue(e, dd);   // si te alejas mucho, SurvivalBot (y con las mecánicas nuevas, los mini jefes) corre a por ti
    const T = e.d.tirador;
    if (T && !e.elite) {   // los tiradores se quedan a distancia y disparan
      if (dd < T.dist) v = dd < T.dist * 0.7 ? -v * 0.5 : 0;
      e.tiroT -= dt;
      if (e.tiroT <= 0 && dd < T.dist * 1.15) { e.tiroT = T.cd * rand(0.85, 1.15); P.balas.push({ x: e.x, y: e.y - 20, vx: dx / dd * T.vel, vy: dy / dd * T.vel, t: 4, dano: T.dano * (1 + P.t / 900) }); play('laser'); }
    }
    if (e.d.cura) {   // SoporteBot: «¿Ha probado a reiniciar?»
      e.curaT -= dt;
      if (e.curaT <= 0) { e.curaT = e.d.cura.cd; let n = 0; cerca(e.x, e.y, e.d.cura.r, o => { if (MEC.puedeCurar(e, o)) { o.vida = Math.min(o.vidaMax, o.vida + e.d.cura.cant); n++; } }); if (n) { P.efectos.push({ tipo: 'curaE', x: e.x, y: e.y, r: e.d.cura.r, t: 0.5, max: 0.5 }); } }
    }
    if (e.d.caduca && e.edad > e.d.caduca) { e.muerto = true; numero(e.x, e.y - 40, 'LICENCIA CADUCADA', '#c4b5fd'); poof(e, '#c4b5fd'); continue; }
    e.x += (dx / dd) * v * dt + e.kbx * dt; e.y += (dy / dd) * v * dt + e.kby * dt;
    e.kbx *= Math.pow(0.002, dt); e.kby *= Math.pow(0.002, dt);
    if (Math.abs(dx) > 4) e.face = dx > 0 ? 1 : -1;
    e.walk += dt * (6 + v / 10);
    if (e.jefe) jefeAtaca(e, dt, dd);
  }
  // que no se amontonen todos en el mismo sitio
  for (const e of P.enemigos) {
    if (e.muerto) continue;
    const re = e.r * e.escala;
    cerca(e.x, e.y, re, o => {
      if (o === e || o.id < e.id) return;
      const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy) || 0.01, min = re + o.r * o.escala;
      if (d < min) {
        const emp = (min - d) * 0.5, nx = dx / d, ny = dy / d, pe = e.jefe || e.elite ? 0.1 : 1, po = o.jefe || o.elite ? 0.1 : 1;
        e.x -= nx * emp * pe; e.y -= ny * emp * pe; o.x += nx * emp * po; o.y += ny * emp * po;
      }
    });
  }
}
// las dos habilidades de SurvivalBot
function jefeAtaca(e, dt, dd) {
  const E = JEFE.entierro, D = JEFE.despidos;
  e.entT -= dt; e.despT -= dt;
  if (e.entT <= 0) { e.entT = E.cd * (e.vida < e.vidaMax * JEFE.furia ? 0.7 : 1); P.marcas.push({ x: P.jug.x, y: P.jug.y, r: E.r, t: E.aviso, max: E.aviso }); numero(e.x, e.y - 120, 'ENTIERRO DE IP', '#7dd3fc'); play('womp'); }
  if (e.despT <= 0) {
    e.despT = D.cd; aviso('¡DESPIDOS MASIVOS!', 'SurvivalBot llama a los becarios'); play('despido');
    for (let i = 0; i < D.n; i++) { const a = (i / D.n) * Math.PI * 2; crearEnemigo('becario', e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90); }
  }
}

/* ---------- hacer daño ---------- */
function herir(e, dano, kx = 0, ky = 0, kb = 0, crit = false) {
  if (e.muerto) return;
  if (e.d.armadura && !e.jefe) dano *= 1 - e.d.armadura;
  dano *= multDano();
  if (!crit && P.mods.crit && Math.random() < P.mods.crit) { dano *= 2; crit = true; }
  e.vida -= dano; e.hitT = 0.12;
  const peso = e.jefe ? 0.08 : e.elite ? 0.25 : 1;
  e.kbx += kx * kb * peso; e.kby += ky * kb * peso;
  numero(e.x + rand(-6, 6), e.y - 30 * e.escala, Math.round(dano), crit ? '#ffcb3d' : '#fff', crit);
  if (e.vida <= 0) matar(e);
}
// cajas del campo (las de la mudanza, cosaEn con t === 2): se rompen con cualquier arma de área, proyectil o aura
function golpeCajas(x, y, r, dano) {
  const a = Math.floor((x - r - 20) / 180), b = Math.floor((x + r + 20) / 180), c = Math.floor((y - r) / 180), d = Math.floor((y + r + 30) / 180);
  for (let ix = a; ix <= b; ix++) for (let iy = c; iy <= d; iy++) {
    const o = cosaEn(ix, iy); if (!o || o.t !== 2) continue;
    const k = ix + ',' + iy; if (P.cajasRotas.has(k)) continue;
    if (Math.hypot(o.x - x, o.y - 10 - y) > r + 18) continue;
    const v = (P.cajasVida.get(k) ?? CAJAS.vida) - dano * multDano();
    P.cajasGolpe.set(k, 0.12);
    if (v > 0) { P.cajasVida.set(k, v); continue; }
    P.cajasRotas.add(k); P.cajasVida.delete(k); P.cajasGolpe.delete(k); romperCaja(o);
  }
}
function romperCaja(o) {
  const oro = Math.min(Math.round(rand(CAJAS.oro[0], CAJAS.oro[1])), Math.max(0, CAJAS.topeOro - P.oroCajas));
  P.oroCajas += oro;
  particulas(o.x, o.y - 10, 12, '#c99a5b', 200, 4); particulas(o.x, o.y - 10, 6, '#fff6ea', 120, 3); play('hit');
  if (oro) numero(o.x, o.y - 40, '+' + oro, '#ffcb3d');
  if (P.objetosCajas < CAJAS.topeObjetos && Math.random() < CAJAS.objeto) { P.objetosCajas++; numero(o.x, o.y - 62, '¡OBJETO!', '#e879f9', true); play('crown'); }
}
function matar(e) {
  e.muerto = true; P.kills++; P.puntos += e.jefe ? 5000 : e.elite ? 500 : 10;
  P.rachaKills.push(P.t);
  poof(e);
  if (e.jefe) { ganar(); return; }
  if (e.xp > 0) soltarGema(e.x, e.y, e.xp);
  if (e.elite || e.shiny) soltarCofre(e.x, e.y);
  if (e.d.alMorir && !e.elite) for (let i = 0; i < e.d.alMorir.n; i++) crearEnemigo(e.d.alMorir.tipo, e.x + rand(-20, 20), e.y + rand(-20, 20), { xp: 0 });
  if (Math.random() < BOTIN.cafe) P.cosas.push({ tipo: 'cafe', x: e.x, y: e.y, t: 0 });
  else if (Math.random() < BOTIN.iman) P.cosas.push({ tipo: 'iman', x: e.x, y: e.y, t: 0 });
  const vamp = EFECTO.vampiro(nvP('vampirismo')) + P.mods.heal; if (vamp) curar(vamp, false);
  if (e.elite) P.elites++;
  play('poof');
}
function curar(n, ver = true) {
  const j = P.jug, antes = j.vida; j.vida = Math.min(j.vidaMax, j.vida + n);
  if (ver && j.vida - antes >= 1) numero(j.x, j.y - 70, '+' + Math.round(j.vida - antes), '#7dff7a');
}
function danarJugador(n, quien) {
  const j = P.jug;
  if (j.invulT > 0 || j.salto || j.muerto) return;
  if (absorbeEscudo()) return;
  n *= 1 - P.mods.armor;
  if (Math.random() < EFECTO.esquivar(nvP('hitbox')) + P.mods.dodge) { numero(j.x, j.y - 70, '¡ESQUIVADO!', '#c8f'); j.invulT = 0.25; return; }
  j.vida -= n; j.invulT = SV.jugador.invul; j.golpeT = 0.2; P.sacudida = Math.max(P.sacudida, 5);
  numero(j.x, j.y - 70, '-' + Math.round(n), '#ff4b5c');
  play('hit');
  if (quien && quien.tipo === 'cobradlc' && P.xp > 0) { const q = Math.min(P.xp, 3); P.xp -= q; numero(j.x + 30, j.y - 90, '-' + q + ' CAOS (DLC)', '#e879f9'); }
  if (j.vida <= 0) {
    if (P.mods.revive && !P.reviveUsado) { P.reviveUsado = true; j.vida = j.vidaMax * Math.min(1, P.mods.revive); j.invulT = 2; aviso('¡REVIVES!', 'Te habían despedido… pero el contrato tenía letra pequeña'); play('revive'); return; }
    perder();
  }
}

/* ---------- CAOS (los cristales), cafés, imanes y cofres ---------- */
function soltarGema(x, y, v) {
  if (P.gemas.length >= SV.maxGemas) {   // demasiados: se juntan en el más viejo
    const g = P.gemas[0]; g.v += v; return;
  }
  P.gemas.push({ x: x + rand(-6, 6), y: y + rand(-6, 6), v, atr: false, sp: 0 });
}
function recoger(dt) {
  const j = P.jug, R = radioRecoger();
  for (let i = P.gemas.length - 1; i >= 0; i--) {
    const g = P.gemas[i], dx = j.x - g.x, dy = j.y - 18 - g.y, d = Math.hypot(dx, dy);
    if (!g.atr && d < R) g.atr = true;
    if (g.atr) { g.sp = Math.min(900, g.sp + 1400 * dt); g.x += (dx / d) * g.sp * dt; g.y += (dy / d) * g.sp * dt; }
    if (d < 16) { P.gemas.splice(i, 1); ganarXp(g.v); }
  }
  for (let i = P.cosas.length - 1; i >= 0; i--) {
    const c = P.cosas[i]; c.t += dt;
    if (Math.hypot(j.x - c.x, j.y - c.y) > 30) continue;
    P.cosas.splice(i, 1);
    if (c.tipo === 'cafe') { curar(BOTIN.cafeCura); play('heal'); }
    else if (c.tipo === 'iman') { for (const g of P.gemas) g.atr = true; numero(j.x, j.y - 80, '¡IMÁN!', '#7df3ff'); play('shield'); }
    else if (c.tipo === 'cofre') abrirCofre();
  }
}
function ganarXp(v) {
  P.xp += v * EFECTO.xp(nvP('diploma')) * (1 + P.mods.xp); play('blip');
  while (P.xp >= P.xpSig) { P.xp -= P.xpSig; P.nivel++; P.xpSig = MEC.xpNivel(P.nivel); P.pendientes++; }
}
/* ---------- subir de nivel: 3 opciones ---------- */
function puedeMejorar() {
  const L = [];
  const nArmas = Object.keys(P.armas).length, nPas = Object.keys(P.pasivas).length;
  for (const k in ARMAS) {
    if (armaDeFac(k) !== P.fac) continue;   // solo las armas de tu facción
    const n = P.armas[k] || 0;
    if (n >= SV.nivelMax) continue;
    if (!n && nArmas >= SV.maxArmas) continue;
    L.push({ clase: 'arma', id: k, nombre: ARMAS[k].nombre, nuevo: !n, nivelNuevo: n + 1, desc: n ? ARMAS[k].nv[n - 1] : ARMAS[k].desc, pista: n === SV.nivelMax - 1 ? MEC.pista(k) : '', carta: ARMAS[k].carta, peso: n ? 3 : 2 });
  }
  for (const k in PASIVAS) {
    const n = P.pasivas[k] || 0;
    if (n >= SV.nivelMax) continue;
    if (!n && nPas >= SV.maxPasivas) continue;
    L.push({ clase: 'pasiva', id: k, nombre: PASIVAS[k].nombre, nuevo: !n, nivelNuevo: n + 1, desc: PASIVAS[k].desc, icono: PASIVAS[k].icono, peso: n ? 2 : 1.5 });
  }
  return L;
}
function opcionesNivel(cuantas = 3, soloTuyas = false) {
  let L = puedeMejorar();
  if (soloTuyas && L.some(o => !o.nuevo)) L = L.filter(o => !o.nuevo);
  const evo = MEC.cartasEvolucion(), out = evo.length ? [evo[0]] : [];   // una evolución lista sale seguro
  L = L.concat(evo.slice(1));
  while (out.length < cuantas && L.length) {
    let tot = 0; for (const o of L) tot += o.peso;
    let r = Math.random() * tot, i = 0; for (; i < L.length; i++) { r -= L[i].peso; if (r <= 0) break; }
    out.push(L.splice(Math.min(i, L.length - 1), 1)[0]);
  }
  for (const R of RELLENO) if (out.length < cuantas) out.push(Object.assign({ clase: 'relleno', nuevo: false }, R));
  return out;
}
function aplicarOpcion(op) {
  if (op.clase === 'evo') MEC.evolucionar(op.id);
  else if (op.clase === 'arma') { P.armas[op.id] = (P.armas[op.id] || 0) + 1; P.cd[op.id] = Math.min(P.cd[op.id] || 0, 0.3); }
  else if (op.clase === 'pasiva') {
    P.pasivas[op.id] = (P.pasivas[op.id] || 0) + 1;
    if (op.id === 'piel') { P.jug.vidaMax = Math.round(SV.jugador.vida * P.mods.hp) + EFECTO.vidaMax(P.pasivas.piel); curar(20); }
  } else if (op.id === 'cafe') curar(40);
  else if (op.id === 'bonus') P.puntos += 500;
  play('levelup');
}

/* ---------- efectos ---------- */
function numero(x, y, v, col = '#fff', grande = false) {
  if (P.numeros.length > 90) P.numeros.shift();
  P.numeros.push({ x, y, v: typeof v === 'number' ? String(v) : tr(v), col, t: 0, grande });
}
function particulas(x, y, n, col, vel = 160, tam = 4, vida = 0.5) {
  for (let i = 0; i < n && P.parts.length < 420; i++) { const a = Math.random() * Math.PI * 2, s = rand(0.3, 1) * vel; P.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, t: 0, max: vida * rand(0.7, 1.2), col, tam: tam * rand(0.6, 1.3) }); }
}
function poof(e, col) {
  particulas(e.x, e.y - 14 * e.escala, e.jefe ? 60 : e.elite ? 30 : 7, col || pick(['#cdd6e6', '#8b97ad', '#ffcb3d']), e.jefe ? 320 : 150, e.jefe ? 7 : 4);
  P.efectos.push({ tipo: 'cuerpo', spr: e.spr, x: e.x, y: e.y, face: e.face, escala: e.escala, t: 0.35, max: 0.35 });
}
function aviso(titulo, sub) { P.aviso = { titulo: tr(titulo), sub: sub ? tr(sub) : '', t: 0, max: 3.2 }; }
// el chat falso de la partida (las frases son las de core/js/serie/frases.js)
function chatDecir(tipo) {
  const L = CHAT[tipo]; if (!L || !P || SAVE.chat === false) return;
  const u = pick(CHAT_USERS);
  const txt = tr(pick(L)).replace(/\{yo\}/g, CFG.cards[P.lider].name).replace(/\{X\}/g, 'SurvivalBot');
  P.chat.push({ quien: u[0], col: u[1], txt, t: 0 }); if (P.chat.length > 4) P.chat.shift();
}

/* ---------- ganar y perder ---------- */
function ganar() {
  P.estado = 'fin'; P.ganado = true; P.finT = 0; P.sacudida = 14; P.hitStop = 0.25;
  aviso('¡SURVIVALBOT DESPEDIDO!', 'Microblizz anuncia que «nunca le gustó ese robot»');
  chatDecir('win'); play('crown');
}
function perder() {
  const j = P.jug; j.vida = 0; j.muerto = true;
  P.estado = 'fin'; P.ganado = false; P.finT = 0; P.sacudida = 10;
  particulas(j.x, j.y - 30, 40, '#ffffff', 260, 6, 0.9);
  play('sad');
}

/* ---------- un fotograma de la partida ---------- */
function actualizar(dt) {
  if (!P) return;
  if (P.hitStop > 0) { P.hitStop -= dt; dt *= 0.15; }
  const j = P.jug;
  if (P.estado === 'fin') {
    P.finT += dt; efectosPasan(dt);
    if (P.finT > 1.6 && !P.finMostrado) { P.finMostrado = true; mostrarFin(); }
    return;
  }
  if (P.estado !== 'jugando') return;
  P.t += dt;
  // el jugador se mueve
  j.invulT = Math.max(0, j.invulT - dt); j.golpeT = Math.max(0, j.golpeT - dt);
  if (j.congT > 0) j.congT -= dt;
  if (P.mods.regen) curarSuave(P.mods.regen * dt);
  const mx = MANDO.x, my = MANDO.y, ml = Math.hypot(mx, my);
  j.andando = ml > 0.1 && j.congT <= 0;
  if (j.andando) {
    const v = velJugador() * Math.min(1, ml);
    j.x += (mx / ml) * v * dt; j.y += (my / ml) * v * dt; j.walk += dt * 9;
    if (Math.abs(mx) > 0.15) j.face = mx > 0 ? 1 : -1;
  }
  P.cam.x += (j.x - P.cam.x) * Math.min(1, dt * 8); P.cam.y += (j.y - 30 - P.cam.y) * Math.min(1, dt * 8);
  oleadas(dt);
  MEC.paso(dt);
  rehacerRejilla();
  moverEnemigos(dt);
  rehacerRejilla();
  armasDisparan(dt);
  moverProyectiles(dt);
  // los enemigos te tocan
  if (!j.salto) cerca(j.x, j.y, SV.jugador.r, e => danarJugador(e.dano, e));
  // las balas enemigas
  for (let i = P.balas.length - 1; i >= 0; i--) {
    const b = P.balas[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt;
    if (Math.hypot(b.x - j.x, b.y - (j.y - 20)) < SV.jugador.r + 6) { danarJugador(b.dano); P.balas.splice(i, 1); continue; }
    if (b.t <= 0) P.balas.splice(i, 1);
  }
  // las marcas del Entierro de IP
  for (let i = P.marcas.length - 1; i >= 0; i--) {
    const m = P.marcas[i]; m.t -= dt;
    if (m.t <= 0) {
      P.marcas.splice(i, 1); particulas(m.x, m.y, 26, '#bfe9ff', 200, 5);
      if (Math.hypot(j.x - m.x, j.y - m.y) < m.r && !j.salto) { j.congT = JEFE.entierro.congela; danarJugador(JEFE.entierro.dano); numero(j.x, j.y - 95, '¡CONGELADO!', '#7dd3fc'); play('zap'); }
    }
  }
  recoger(dt);
  efectosPasan(dt);
  P.enemigos = P.enemigos.filter(e => !e.muerto);
  // el chat comenta
  P.chatT -= dt; if (P.chatT <= 0) { P.chatT = rand(9, 16); chatDecir('idle'); }
  while (P.rachaKills.length && P.t - P.rachaKills[0] > 1) P.rachaKills.shift();
  if (P.rachaKills.length >= 18) { P.rachaKills.length = 0; chatDecir('multikill'); }
  if (P.pendientes > 0 && P.estado === 'jugando') abrirNivel();
}
function efectosPasan(dt) {
  for (const n of P.numeros) n.t += dt; P.numeros = P.numeros.filter(n => n.t < 0.8);
  for (const p of P.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.vx *= 0.97; } P.parts = P.parts.filter(p => p.t < p.max);
  for (const [k, v] of P.cajasGolpe) { if (v - dt <= 0) P.cajasGolpe.delete(k); else P.cajasGolpe.set(k, v - dt); }
  for (const f of P.efectos) f.t -= dt; P.efectos = P.efectos.filter(f => f.t > 0);
  for (const c of P.chat) c.t += dt; P.chat = P.chat.filter(c => c.t < 9);
  if (P.aviso) { P.aviso.t += dt; if (P.aviso.t > P.aviso.max) P.aviso = null; }
  P.sacudida = Math.max(0, P.sacudida - dt * 30);
}

;
// Fans of Survivors · Las mecánicas nuevas en la partida (inspiradas en PokéSurvivor, 7-11-2026), tras el flag 'survivors-mecanicas':
// evolución de armas (carta dorada), oleadas de choque, embestidas avisadas de los mini jefes, curanderos con tope, altares,
// fuentes, cofres con candado y cambio de cartas. Las reglas puras están en js/reglas.js y las cifras en js/datos-mecanicas.js.
// juego.js llama a MEC en unos pocos puntos (empezar, cada fotograma, apuntar, subir de nivel); si el flag está cerrado, todo sigue como antes.
'use strict';

const MEC = (() => {
  const M = MECANICAS, azar = Math.random;
  const activas = () => NUCLEO.flag('survivors-mecanicas', 'Survivors: evolución de armas, oleadas de choque, jefes que escalan, curanderos limitados, altares, fuentes, cofres con candado y cambio de cartas', false);
  const parejaDe = k => SVR.pareja(k, ARMAS[k], EVO_PAREJA, EVO_PAREJA_TIPO);
  const st = () => P && P.mec;

  /* ---------- empezar ---------- */
  function iniciar() {
    P.mec = activas() ? { evos: {}, choqueT: M.choque.primera, sitioT: M.sitios.primero, sitios: [], buffs: {}, cambios: M.cambiosCartas } : null;
  }

  /* ---------- evolución de armas ---------- */
  const evolucionada = k => !!(st() && st().evos[k]);
  // las cifras de un arma, con la evolución si la tiene
  const cifras = (k, v) => (evolucionada(k) ? SVR.aplicarEvolucion(v, M.evolucion) : v);
  // la carta dorada de cada arma que ya puede evolucionar
  function cartasEvolucion() {
    if (!st()) return [];
    return SVR.evolucionesListas(P.armas, P.pasivas, st().evos, SV.nivelMax, parejaDe).map(k => ({
      clase: 'evo', id: k, nombre: ARMAS[k].nombre, carta: ARMAS[k].carta, nuevo: false, nivelNuevo: SV.nivelMax, peso: M.evolucion.pesoCarta,
      desc: 'Mucho más daño, uno más a la vez y más área.' }));
  }
  function evolucionar(k) {
    st().evos[k] = true;
    aviso('¡EVOLUCIÓN!', tr(ARMAS[k].nombre));
    particulas(P.jug.x, P.jug.y - 30, 40, '#ffcb3d', 260, 6, 0.9); play('crown');
  }
  // lo que se añade a la descripción de un arma que llega a nivel 5: con qué mejora evoluciona
  function pista(k) {
    const p = st() && parejaDe(k);
    return p ? tr('Evoluciona con: {p}', { p: tr(PASIVAS[p].nombre) }) : '';
  }

  /* ---------- poderes de los altares ---------- */
  const buff = nombre => (st() && st().buffs[nombre] > 0 ? M.sitios.altar.poderes[nombre] : 1);

  /* ---------- apuntar: los curanderos y los que tienen poca vida, antes ---------- */
  function distancia(e, d2) {
    return st() ? SVR.distanciaApuntar(d2, !!e.d.cura, e.vida / e.vidaMax, M.curanderos) : d2;
  }

  /* ---------- curanderos ---------- */
  // el tipo de enemigo que sale de verdad: si ya hay demasiados curanderos, sale un becario
  function tipoQueSale(tipo) {
    if (!st() || !ENEMIGOS[tipo].cura) return tipo;
    const vivos = P.enemigos.filter(e => !e.muerto && e.d.cura).length;
    return SVR.caben(vivos, M.curanderos) ? tipo : 'becario';
  }
  // ¿este curandero puede curar a ese? (con el flag cerrado, a cualquiera menos a sí mismo, como antes)
  function puedeCurar(cur, o) {
    if (!st()) return o !== cur && o.vida < o.vidaMax;
    return SVR.puedeCurar(cur, { vida: o.vida, vidaMax: o.vidaMax, esCurandero: !!o.d.cura }) && o !== cur;
  }

  /* ---------- jefes ---------- */
  const ritmo = () => (st() ? SVR.ritmoOleada(M.jefes, P.enemigos.some(e => e.elite && !e.muerto)) : 1);
  const escalaJefe = () => (st() ? SVR.escalaJefe(M.jefes, P.t) : 1);
  // la embestida de un mini jefe: marca una franja hacia ti, se para un momento y carga
  function embestidas(dt) {
    const J = M.jefes;
    for (const e of P.enemigos) {
      if (!e.elite || e.muerto) continue;
      const E = e.emb || (e.emb = { fase: 'espera', t: D.jefes.embestidaCada });
      E.t -= dt;
      if (E.fase === 'espera' && E.t <= 0) {
        const dx = P.jug.x - e.x, dy = P.jug.y - e.y, d = Math.hypot(dx, dy) || 1;
        Object.assign(E, { fase: 'aviso', t: J.embestidaAviso, dx: dx / d, dy: dy / d, largo: J.embestidaVel * J.embestidaDura });
        e.congT = J.embestidaAviso; play('womp');
      } else if (E.fase === 'aviso' && E.t <= 0) Object.assign(E, { fase: 'carga', t: J.embestidaDura });
      else if (E.fase === 'carga') {
        e.x += E.dx * J.embestidaVel * dt; e.y += E.dy * J.embestidaVel * dt;
        if (E.t <= 0) Object.assign(E, { fase: 'espera', t: D.jefes.embestidaCada });
      }
    }
  }

  /* ---------- oleadas de choque ---------- */
  function choque(dt) {
    const C = M.choque, S = st();
    S.choqueT -= dt;
    if (S.choqueT > 0 || P.jefe) return;
    S.choqueT = SVR.esperaChoque(C, azar);
    const O = oleada(Math.floor(P.t / 60)), n = SVR.tamChoque(C, Math.floor(P.t / 60));
    const a = azar() * Math.PI * 2, cx = P.jug.x + Math.cos(a) * 470, cy = P.jug.y + Math.sin(a) * 470, px = -Math.sin(a), py = Math.cos(a);
    aviso('¡OLEADA DE CHOQUE!', '¡Viene una fila entera por un lado!'); play('horn');
    for (let i = 0; i < n && P.enemigos.length < SV.maxEnemigos; i++) {
      const k = (i - (n - 1) / 2) * 30;
      crearEnemigo(tipoQueSale(elegirPeso(O.mezcla)), cx + px * k, cy + py * k);
    }
  }

  /* ---------- sitios del mapa: altares, fuentes y cofres con candado ---------- */
  function sitios(dt) {
    const S = st(), D = M.sitios;
    S.sitioT -= dt;
    if (S.sitioT <= 0 && S.sitios.length < D.maxVivos) {
      S.sitioT = D.cada;
      const s = SVR.sorteaSitio(D, P.jug.x, P.jug.y, azar);
      S.sitios.push(Object.assign(s, { t: D.dura, queda: D.fuente.capacidad * P.jug.vidaMax, prog: 0 }));
    }
    for (const s of S.sitios) { s.t -= dt; usarSitio(s, Math.hypot(P.jug.x - s.x, P.jug.y - s.y) < D.radio, dt); }
    S.sitios = S.sitios.filter(s => s.t > 0);
    for (const k in S.buffs) S.buffs[k] = Math.max(0, S.buffs[k] - dt);
  }
  const USOS = {
    altar(s) {
      const p = SVR.sorteaPoder(M.sitios.altar, azar); st().buffs[p] = M.sitios.altar.dura; s.t = 0;
      aviso('¡ALTAR!', NOMBRE_PODER[p]); particulas(s.x, s.y - 20, 30, '#e879f9', 220, 5); play('shield');
    },
    fuente(s, dt) {
      const r = SVR.bebeFuente(M.sitios.fuente, P.jug.vidaMax, s.queda, dt); s.queda = r.queda; curarSuave(r.cura);
      if (s.queda <= 0) { s.t = 0; numero(s.x, s.y - 40, 'FUENTE VACÍA', '#7dd3fc'); }
    },
    candado(s, dt, cerca) {
      s.prog = SVR.progresoCandado(M.sitios.candado, s.prog, cerca, dt);
      if (s.prog >= 1) { s.t = 0; soltarCofre(s.x, s.y); numero(s.x, s.y - 50, '¡ABIERTO!', '#ffcb3d', true); }
    },
  };
  const NOMBRE_PODER = { dano: '25 segundos de doble daño', vel: '25 segundos de velocidad', iman: '25 segundos de imán gigante', recarga: '25 segundos de recarga rápida' };
  function usarSitio(s, cerca, dt) {
    if (s.tipo === 'candado') USOS.candado(s, dt, cerca);
    else if (cerca) USOS[s.tipo](s, dt);
  }

  /* ---------- dificultad ---------- */
  const D = M.dificultad;
  const xpNivel = n => (st() ? SVR.xpNivel(D.xp, n) : SV.xpNivel(n));
  const vidaMin = min => (st() ? SVR.vidaPorMinuto(D.vida, min) : vidaPorMinuto(min));
  const velMin = min => (st() ? SVR.velPorMinuto(D, min) : 1);
  const grupo = (base, min) => (st() ? SVR.grupoPorMinuto(D, base, min) : base);
  const velJefe = () => (st() ? D.jefes.vel : 0.9);
  // lo que se multiplica la velocidad de un enemigo que está a dd del jugador: SurvivalBot y (con el flag) los mini jefes corren si te alejas
  function persigue(e, dd) {
    if (e.jefe && dd > 380) return 2.6;
    if (st() && e.elite && dd > D.jefes.distCorre) return D.jefes.corre;
    return 1;
  }

  /* ---------- un principio con más ritmo ---------- */
  // la oleada del minuto `min` (la de M.inicio si la hay, si no la de OLEADAS)
  const oleada = min => (st() && M.inicio.oleadas[min]) || OLEADAS[Math.min(OLEADAS.length - 1, min)];
  // el segundo en que llega el momento especial número i
  const tEvento = (i, t) => (st() && i === 0 ? M.inicio.primerCerco : t);

  /* ---------- cambio de cartas ---------- */
  const cambiosQuedan = () => (st() ? st().cambios : 0);
  function gastaCambio() { if (cambiosQuedan() > 0) st().cambios--; }

  /* ---------- cada fotograma ---------- */
  function paso(dt) {
    if (!st()) return;
    choque(dt); embestidas(dt); sitios(dt);
  }
  return Object.freeze({ iniciar, paso, cifras, evolucionada, cartasEvolucion, evolucionar, pista, buff, distancia, tipoQueSale, puedeCurar,
    ritmo, escalaJefe, xpNivel, vidaMin, velMin, grupo, velJefe, persigue, oleada, tEvento, cambiosQuedan, gastaCambio, activas: () => !!st(), sitiosVivos: () => (st() ? st().sitios : []), buffs: () => (st() ? st().buffs : {}) });
})();

;
// Fans of Survivors · Los efectos del cofre de botín: sonidos, confeti, fuegos artificiales, chat, rarezas y el cofre pequeño.
// Los usa la entrega de js/cofre.js. Todo es de pantalla (HTML y CSS): no toca la partida.
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- sonidos ---------- */
function notas(lista, tipo = 'square', vol = 0.09, paso = 0.09) {
  if (!AC || sonidoApagado()) return;
  try { lista.forEach((f, i) => tone(f, f, 0.3, tipo, vol, i * paso)); } catch (e) { /* da igual */ }
}
const FANFARRIA = [523, 659, 784, 1046, 784, 1046, 1318, 1568, 2093];
// el latido del suspense: cada vez más rápido y más agudo (ms = 0 lo calla)
let cofreLatido = null;
function latido(ms, tono) {
  clearInterval(cofreLatido); if (!ms) return;
  cofreLatido = setInterval(() => { if (AC && !sonidoApagado()) try { tone(tono, tono * 0.6, 0.12, 'sine', 0.22); } catch (e) { /* da igual */ } }, ms);
}

/* ---------- lo que se ve ---------- */
function confeti(n) {
  const S = $('#scr-cofre'), E = ['estrella', 'moneda', 'gema', 'chispa', 'confeti'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'confeti'; s.appendChild(ICONO.elemento(E[i % E.length]));
    s.style.left = rand(0, 100) + '%'; s.style.width = rand(20, 44) + 'px'; s.style.animationDuration = rand(1.8, 3.6) + 's'; s.style.animationDelay = rand(0, 1.2) + 's';
    S.appendChild(s); setTimeout(() => s.remove(), 5500);
  }
}
function tiembla(ms) { const S = $('#scr-cofre'); S.classList.add('tiembla'); setTimeout(() => S.classList.remove('tiembla'), ms); }
function flash() { const f = $('#cof-flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
// fuegos artificiales: una explosión de chispas en un punto de la pantalla
function fuego(x, y) {
  const S = $('#scr-cofre'), C = ['#ffcb3d', '#ff4b5c', '#7dff7a', '#3fd0ff', '#d43cff', '#fff6ea'], col = pick(C);
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i'); s.className = 'chispa'; const a = (i / 16) * Math.PI * 2, d = rand(70, 130);
    s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = col; s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    S.appendChild(s); setTimeout(() => s.remove(), 1100);
  }
}
function fuegos(n, ms) { for (let i = 0; i < n; i++) setTimeout(() => { if ($('#scr-cofre').hidden) return; fuego(rand(60, 480), rand(120, 700)); play('pop'); }, (i / n) * ms); }
// SurvivalBot, aterrado, se asoma por una esquina
function botAsustado() {
  const b = document.createElement('div'); b.id = 'cof-bot';
  const c = document.createElement('canvas'), K = Math.min(2, ESCALA * DPR); c.width = 140 * K; c.height = 140 * K; const x = c.getContext('2d'); x.scale(K, K); drawVector(x, JEFE.spr, 70, 130, 120);
  const t = document.createElement('div'); t.className = 'ol'; t.textContent = tr('¡NOOO! ¡MI JUEGO!');
  b.append(t, c); $('#scr-cofre').appendChild(b); setTimeout(() => b.remove(), 6000);
}

/* ---------- el chat de la entrega (como el de la partida, pero dentro del cofre) ---------- */
const COFRE_CHAT = {
  mas: ['¿Habrá más?', '¡Otro, otro!', 'Se acelera…', 'Que salga otro, porfa'],
  susto: ['Se ha atascado…', '¿Cofre vacío?', 'Era un cofre roto', '…espera, espera…'],
  1: ['Una mejora gratis, sin microtransacciones', 'Eso se llama suerte', 'Un cofre decente, por fin'],
  2: ['¡¡DOS!!', 'Doble premio, oye', '¿Dos? El CEO se ha equivocado'],
  3: ['¡¡¡TRIPLE!!!', '¡¡777!! ¡¡777!!', 'ESTO NO ES NORMAL', '¡Llama a Microblizz!', 'CLIP CLIP CLIP'],
  5: ['¡¡¡CINCO!!!', 'NO. PUEDE. SER.', '¡¡COFRES DENTRO DEL COFRE!!', 'Esto es un bug y me encanta', '¡¡¡YO LO VI PRIMERO!!!', 'Hacedme un clip YA'],
};
function chatCofre(tipo, cuantas = 1) {
  const L = (COFRE_CHAT[tipo] || COFRE_CHAT[3]).slice().sort(() => Math.random() - 0.5), box = $('#cof-chat');
  for (let i = 0; i < cuantas && i < L.length; i++) setTimeout(() => {
    if ($('#scr-cofre').hidden) return;
    const u = pick(CHAT_USERS), d = document.createElement('div'); d.innerHTML = `<b style="color:${u[1]}">${u[0]}</b>: `; d.append(document.createTextNode(tr(L[i])));
    box.appendChild(d); while (box.children.length > 4) box.firstChild.remove();
  }, i * 260);
}

/* ---------- las rarezas: cuanto más nivel sube la mejora, más luce ---------- */
const RAREZAS = ['COMÚN', 'RARA', 'ÉPICA', 'LEGENDARIA'];
function rarezaOp(op) { return op.clase === 'relleno' ? 0 : op.nuevo ? 1 : Math.max(0, Math.min(3, op.nivelNuevo - 2)); }

/* ---------- el cofre pequeño que sale del grande (premio máximo) ---------- */
function miniCofre() {
  const d = document.createElement('div'); d.className = 'mini vuela';
  d.innerHTML = '<svg viewBox="0 0 120 100" aria-hidden="true"><g class="tapa"><rect x="8" y="18" width="104" height="30" rx="12" fill="#e08a2a" stroke="#1b0f2a" stroke-width="5"/></g><rect x="14" y="44" width="92" height="46" rx="6" fill="#c06a1a" stroke="#1b0f2a" stroke-width="5"/><rect x="50" y="38" width="20" height="24" rx="4" fill="#ffcb3d" stroke="#1b0f2a" stroke-width="4"/></svg>';
  return d;
}

/* ---------- la entrada: cámara lenta, zoom y un rayo de luz sobre el campo ---------- */
async function introCofre(ms) {
  const cvs = $('#cv'), I = $('#cof-intro');
  I.hidden = false; void I.offsetWidth; I.classList.add('on');
  cvs.style.transition = `transform ${ms}ms ease-in`; cvs.style.transform = 'scale(1.5)';
  P.cofreTempo = 0.6;   // la música, en cámara lenta
  play('summon'); await sleep(ms);
  I.classList.remove('on'); I.hidden = true; cvs.style.transition = ''; cvs.style.transform = '';
}

;
// Fans of Survivors · El cofre de botín: cuántas mejoras da (1, 2 o 3) y la entrega en pantalla.
// Va por fases con suspense: cámara lenta, sale una mejora, la música se acelera… ¿y habrá otra? Con 3 es un 777; con suerte salen 5 (cofres de dentro del cofre).
// Los efectos (confeti, fuegos, chat, rarezas…) están en js/cofre-efectos.js. Las probabilidades y los tiempos se ajustan en COFRE (datos.js).
'use strict';

let cofreId = 0, cofreRapido = false, cofreGiro = null;

// cuántas mejoras da este cofre, según COFRE.pesos (y con un poco de suerte extra, COFRE.cinco, salen 5)
function sorteoCofre() {
  if (Math.random() < COFRE.cinco) return 5;
  const W = COFRE.pesos; let tot = 0; for (const k in W) tot += W[k];
  let r = Math.random() * tot; for (const k in W) { r -= W[k]; if (r <= 0) return +k; }
  return 1;
}
// el dibujo de una mejora (la carta del arma o el icono de la mejora)
function iconoOp(op) {
  const ic = document.createElement('div'); ic.className = 'op-ic';
  if (op.carta) { const c = document.createElement('canvas'), K = Math.min(3, ESCALA * DPR * 1.5); c.width = c.height = 64 * K; const x = c.getContext('2d'); x.scale(K, K); drawVector(x, op.carta, 32, 58, 52); ic.appendChild(c); }
  else ic.appendChild(ICONO.elemento(op.icono));
  return ic;
}
const nivelOp = op => op.clase === 'relleno' ? '' : op.clase === 'evo' ? tr('¡EVOLUCIÓN!') : op.nuevo ? tr('¡NUEVO!') : tr('Nivel ' + op.nivelNuevo);

// el cofre mejora 1, 2, 3 o (con suerte) 5 cosas que ya tienes (o te da algo nuevo si no hay nada que mejorar)
// y a veces se queda atascado (el susto) y luego da el doble
function abrirCofre() {
  if (P.estado !== 'jugando') { P.cofresPend++; return; }   // si ya hay uno abierto, este espera
  const susto = Math.random() < COFRE.susto;
  let ops = opcionesNivel(Math.min(5, sorteoCofre() * (susto ? 2 : 1)), true);
  if (ops.some(o => o.clase !== 'relleno')) ops = ops.filter(o => o.clase !== 'relleno');
  ops.forEach(aplicarOpcion); P.cofres++;
  P.estado = 'cofre'; P.aviso = null; sueltaMando();
  entregaCofre(ops, susto);
}
function cierraCofre() { cofreId++; clearInterval(cofreGiro); latido(0); if (P) P.cofreTempo = 0; const c = $('#cv'); c.style.transition = ''; c.style.transform = ''; $('#cof-intro').hidden = true; }

/* ---------- la entrega, por fases: se abre, sale una mejora, la música acelera… ¿y habrá otra? ---------- */
async function entregaCofre(ops, susto) {
  const id = ++cofreId, n = ops.length, E = COFRE.entrega, S = $('#scr-cofre'), vivo = () => id === cofreId;
  const esp = async ms => { if (!cofreRapido) await sleep(ms); return vivo(); };
  clearInterval(cofreGiro); cofreRapido = false; P.cofreTempo = 0;
  await introCofre(E.intro); if (!vivo()) return;   // cámara lenta, zoom y rayo de luz sobre el campo
  P.cofreTempo = 0;
  S.hidden = false; S.className = 'screen cof-n' + n; $('#cof-chat').innerHTML = '';
  $('#cof-titulo').innerHTML = `${tr('¡COFRE DE BOTÍN!')}<small>&nbsp;</small>`;
  $('#cof-lista').innerHTML = ''; $('#btn-cofre').hidden = true;
  const box = $('#cof-ruedas'); box.innerHTML = ''; box.style.visibility = 'hidden';
  const cofre = $('#cof-cofre'); cofre.setAttribute('class', 'sacude');
  const pool = puedeMejorar().sort(() => Math.random() - 0.5).slice(0, 8);
  const mini = n >= 5;   // el premio máximo: salen cofres de dentro del cofre
  S.onclick = e => { if (e.target.id !== 'btn-cofre') cofreRapido = true; };
  // cada mejora: gira un momento (o sale en su cofre pequeño) y se queda con su rareza
  const revela = async (op, k) => {
    const el = document.createElement('div'), r = rarezaOp(op); el.className = 'rueda girando nueva r' + r;
    const caras = pool.filter(p => p.id !== op.id).concat(op).map(o => iconoOp(o)), real = caras.length - 1;
    const cara = document.createElement('div'); cara.className = 'rueda-cara'; caras.forEach((c, i) => { c.style.display = i === real ? '' : 'none'; cara.appendChild(c); });
    const nom = document.createElement('div'); nom.className = 'rueda-nom ol'; nom.innerHTML = '&nbsp;';
    el.append(cara, nom); box.appendChild(el);
    let i = real; clearInterval(cofreGiro);
    if (mini) { cara.style.visibility = 'hidden'; el.appendChild(miniCofre()); play('summon'); }
    else cofreGiro = setInterval(() => { caras[i].style.display = 'none'; i = (i + 1) % caras.length; caras[i].style.display = ''; play('select'); }, 80);
    const ok = await esp(E.giro); clearInterval(cofreGiro); if (!ok) return false;
    caras.forEach((c, j) => c.style.display = j === real ? '' : 'none');
    if (mini) { const m = el.querySelector('.mini'); if (m) m.remove(); cara.style.visibility = ''; }
    el.classList.remove('girando', 'nueva'); el.classList.add('para'); nom.innerHTML = `${tr(op.nombre)}<small>${nivelOp(op)}</small><i class="rar">${tr(RAREZAS[r])}</i>`;
    play('crown'); tiembla(260 + r * 160); notas([523 * (1 + k * 0.12 + r * 0.1), 784 * (1 + k * 0.12 + r * 0.1)], 'triangle', 0.1, 0.07);
    if (r >= 2) { flash(); confeti(r === 3 ? 18 : 7); }
    if (r === 3) notas([1046, 1318, 1568, 2093], 'square', 0.07, 0.06);
    return true;
  };
  // la apertura: el cofre tiembla… y a veces se atasca (susto) y luego da el doble
  if (!await esp(E.epica)) return;
  if (susto) {
    cofre.setAttribute('class', 'bufa'); play('sad'); $('#cof-titulo').innerHTML = `${tr('…¿Nada?')}<small>&nbsp;</small>`; chatCofre('susto', 2);
    if (!await esp(E.susto)) return;
    $('#cof-titulo').innerHTML = `${tr('¡¡ESPERA!!')}<small>&nbsp;</small>`; cofre.setAttribute('class', 'sacude'); play('summon');
    if (!await esp(E.epica * 0.5)) return;
  }
  cofre.setAttribute('class', 'abre'); box.style.visibility = ''; flash(); play('win');
  for (let k = 0; k < n; k++) {
    if (mini && k === 0) $('#cof-titulo').innerHTML = `${tr('¡COFRES DENTRO DEL COFRE!')}<small>&nbsp;</small>`;
    if (!await revela(ops[k], k)) return;
    if (k > 0 && !mini) $('#cof-titulo').innerHTML = `${tr('¡HAY MÁS!')}<small>${ICONO.html('estrella', 'ico-txt').repeat(k + 1)}</small>`;
    else if (k > 0) $('#cof-titulo').querySelector('small').innerHTML = ICONO.html('estrella', 'ico-txt').repeat(k + 1);
    if (k + 1 < 5) chatCofre('mas', 1);
    // el suspense: la música se acelera y el latido también. ¿Habrá otra?
    const t = Math.min(k, E.tempos.length - 1);
    P.cofreTempo = E.tempos[t]; latido(E.latidos[t], 90 + t * 25); S.classList.add('suspense'); S.style.setProperty('--pulso', (0.7 - t * 0.1) + 's');
    if (!await esp(E.suspense[Math.min(k, E.suspense.length - 1)])) return;
    // falso final: parece que se acaba (la música se para en seco)… y reanuda
    if (k < n - 1 && Math.random() < E.falsoFinal) {
      S.classList.remove('suspense'); latido(0); P.cofreTempo = 0; $('#cof-titulo').querySelector('small').textContent = '…';
      if (!await esp(E.silencio)) return;
    }
    S.classList.remove('suspense');
  }
  // se acabó: silencio un segundo, la música vuelve y llega el premio
  latido(0); P.cofreTempo = 0;
  if (n >= 3 && !await esp(E.silencio * 0.7)) return;
  flash();
  const T = { 1: ['¡MEJORA ÉPICA!', 'Mejora de las tuyas, gratis'], 2: ['¡DOBLE MEJORA!', '¡Doble premio!'], 3: ['¡¡¡777!!!', '¡TRIPLE MEJORA!'], 4: ['¡¡CUÁDRUPLE!!', '¡CUATRO MEJORAS!'], 5: ['¡¡¡777 777!!!', '¡¡CINCO MEJORAS!!'] }[n];
  $('#cof-titulo').innerHTML = `${tr(T[0])}<small>${tr(T[1])}</small>`;
  if (n >= 3) { S.classList.add('jackpot'); if (n >= 5) S.classList.add('mega'); }
  chatCofre(n >= 5 ? 5 : n >= 3 ? 3 : n, n >= 3 ? 4 : 1);
  if (n === 1) { box.firstChild.classList.add('grande'); notas([784, 1046, 1318, 1568], 'triangle', 0.1, 0.1); confeti(14); tiembla(500); }
  else if (n === 2) { confeti(22); notas([784, 988, 1318], 'square', 0.08, 0.1); }
  else {
    tiembla(n >= 5 ? 2600 : 1400); confeti(n >= 5 ? 160 : 80); notas(FANFARRIA, 'square', 0.09, 0.085); notas(FANFARRIA.map(f => f / 2), 'triangle', 0.1, 0.085);
    if (n >= 5) { notas(FANFARRIA.map(f => f * 2), 'square', 0.05, 0.07); fuegos(12, 3000); botAsustado(); box.classList.add('flotan'); }
  }
  if (!await esp(n >= 5 ? 2200 : n >= 3 ? 900 : 500)) return;
  box.classList.remove('flotan');
  $('#cof-lista').innerHTML = ops.map(op => `<div class="cof-fila"><b class="ol">${tr(op.nombre)}</b> <span class="op-nv">${nivelOp(op)}</span><div class="op-desc">${tr(op.desc)}</div></div>`).join('');
  $('#btn-cofre').hidden = false;
}
$('#btn-cofre').onclick = () => {
  cierraCofre(); play('select');
  $('#scr-cofre').hidden = true; $('#scr-cofre').onclick = null; P.estado = 'jugando';
  if (P.cofresPend > 0) { P.cofresPend--; abrirCofre(); }
};

;
// Fans of Survivors · Las armas: cada carta de Animales Locos dispara sola. Aquí está lo que hace cada una;
// sus cifras (daño, recarga, cuántas) están en datos.js (ARMAS).
'use strict';

// las cifras de un arma a su nivel en la partida, con lo que suma su carta (nivel y habilidad) y el área de lo que llevas puesto
function vArma(k) {
  const v = ARMAS[k].v(P.armas[k]), A = P.mods.arma[ARMAS[k].carta], area = 1 + P.mods.area + (A ? A.area : 0);
  if (A) { v.dano *= A.mul; if (v.cd) v.cd *= Math.max(0.5, 1 - A.cd); }
  if (v.r) v.r *= area;
  return MEC.cifras(k, v);
}
function armasDisparan(dt) {
  const R = multRecarga();
  for (const k in P.armas) {
    if (k === 'suricata' || CONTINUAS.has(ARMAS[k].tipo)) continue;   // las auras, lo que gira y los escudos van aparte
    if (k === 'vacas' && P.vacas) continue;   // mientras giran las vacas no cuenta la recarga
    P.cd[k] = (P.cd[k] || 0) - dt;
    if (P.cd[k] > 0) continue;
    const v = vArma(k);
    const hecho = DISPARO[k](v);
    P.cd[k] = hecho === false ? 0.4 : v.cd * R;   // si no había a quién disparar, vuelve a mirar enseguida
  }
  armasContinuas(dt);
  if (P.armas.suricata) aura(dt);
  if (P.vacas) vacasGiran(dt);
  if (P.jug.salto) saltoChaos(dt);
}

const DISPARO = {
  // Zanahorias: al más cercano (o a los más cercanos si salen varias)
  zanahoria(v) {
    const j = P.jug, ya = new Set();
    let algo = false;
    for (let i = 0; i < v.n; i++) {
      const e = masCercano(j.x, j.y - 20, 520, ya) || masCercano(j.x, j.y - 20, 520); if (!e) break;
      ya.add(e); algo = true;
      const dx = e.x - j.x, dy = e.y - 14 - (j.y - 30), d = Math.hypot(dx, dy) || 1, ab = (i - (v.n - 1) / 2) * 0.08;
      const ca = Math.cos(ab), sa = Math.sin(ab), ux = (dx / d) * ca - (dy / d) * sa, uy = (dx / d) * sa + (dy / d) * ca;
      P.proy.push({ tipo: 'zanahoria', x: j.x, y: j.y - 30, vx: ux * v.vel, vy: uy * v.vel, t: 1.3, dano: v.dano, quedan: v.atraviesa, golpeados: new Set(), giro: 0 });
    }
    if (algo) play('carrot');
    return algo;
  },
  // Chaos Jump: salta y cae aplastando
  chaos(v) {
    if (!P.enemigos.length) return false;
    P.jug.salto = { t: 0, dur: 0.6, r: v.r, dano: v.dano }; play('jump');
    return true;
  },
  // MadSquirrel: ardillas en abanico, en todas direcciones
  ardillas(v) {
    const j = P.jug, a0 = Math.random() * Math.PI * 2;
    for (let i = 0; i < v.n; i++) {
      const a = a0 + (i / v.n) * Math.PI * 2 + rand(-0.2, 0.2);
      P.proy.push({ tipo: 'ardilla', x: j.x, y: j.y - 6, vx: Math.cos(a) * v.vel, vy: Math.sin(a) * v.vel * 0.85, t: v.vida, dano: v.dano, quedan: 999, golpeados: new Set(), walk: Math.random() * 6 });
    }
    play('pop'); return true;
  },
  // BoomBeaver: corre al grupo más gordo que vea y explota
  castor(v) {
    const j = P.jug, cand = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < 380);
    if (!cand.length) return false;
    for (let i = 0; i < v.n; i++) {
      let mejor = null, mn = -1;
      for (let s = 0; s < 8; s++) { const e = pick(cand); let n = 0; cerca(e.x, e.y, v.r, () => n++); if (n > mn) { mn = n; mejor = e; } }
      P.proy.push({ tipo: 'castor', x: j.x + rand(-10, 10), y: j.y, obj: mejor, tx: mejor.x, ty: mejor.y, vel: v.vel, t: 2.6, dano: v.dano, r: v.r, walk: 0, face: 1 });
    }
    play('deploy'); return true;
  },
  // SlyFox: aparece junto a los enemigos con más vida y les pega x3
  zorro(v) {
    const j = P.jug, L = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < v.alcance).sort((a, b) => b.vida - a.vida).slice(0, v.n);
    if (!L.length) return false;
    for (const e of L) {
      const lado = Math.random() < 0.5 ? -1 : 1;
      P.efectos.push({ tipo: 'zorro', x: e.x - lado * (e.r * e.escala + 14), y: e.y + 2, face: lado, t: 0.5, max: 0.5 });
      herir(e, v.dano * v.mult, lado, 0, 120, true);
    }
    play('blink'); return true;
  },
  // JunkCoon: bolsas de basura que caen en parábola y explotan
  mapache(v) {
    const j = P.jug, cand = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < v.alcance);
    if (!cand.length) return false;
    for (let i = 0; i < v.n; i++) { const e = pick(cand); P.proy.push({ tipo: 'bolsa', x0: j.x, y0: j.y - 34, tx: e.x + rand(-12, 12), ty: e.y + rand(-12, 12), t: 0, dur: 0.62, dano: v.dano, r: v.r, x: j.x, y: j.y }); }
    play('trash'); return true;
  },
  // MechaVaca: las vacas empiezan a girar
  vacas(v) { P.vacas = { t: 0, dura: v.dura, n: v.n, r: v.r, dano: v.dano, giro: v.giro, a0: Math.random() * 6 }; play('summon'); return true; },
};

// MeerCat: el aura daña cada medio segundo y cura poco a poco
function aura(dt) {
  const v = vArma('suricata'), j = P.jug;
  curarSuave(v.cura * dt);
  P.auraT -= dt; if (P.auraT > 0) return;
  P.auraT = v.tick;
  cerca(j.x, j.y - 10, v.r, e => herir(e, v.dano, 0, 0, 0)); golpeCajas(j.x, j.y - 10, v.r, v.dano);
}
function curarSuave(n) { const j = P.jug; j.vida = Math.min(j.vidaMax, j.vida + n); }

function vacasGiran(dt) {
  const V = P.vacas, j = P.jug; V.t += dt;
  if (V.t >= V.dura) { P.vacas = null; P.cd.vacas = vArma('vacas').cd * multRecarga(); return; }
  for (let i = 0; i < V.n; i++) {
    const a = V.a0 + V.t * V.giro + (i / V.n) * Math.PI * 2, x = j.x + Math.cos(a) * V.r, y = j.y - 10 + Math.sin(a) * V.r * 0.8;
    cerca(x, y, 20, e => {
      if (P.t - e.vacaT < 0.45) return; e.vacaT = P.t;
      const dx = e.x - j.x, dy = e.y - j.y, d = Math.hypot(dx, dy) || 1;
      herir(e, V.dano, dx / d, dy / d, 380); play('hit');
    });
    golpeCajas(x, y, 20, V.dano * 0.2);
  }
}
function saltoChaos(dt) {
  const S = P.jug.salto; S.t += dt;
  if (S.t < S.dur) return;
  const j = P.jug; P.jug.salto = null;
  cerca(j.x, j.y, S.r, e => { const dx = e.x - j.x, dy = e.y - j.y, d = Math.hypot(dx, dy) || 1; herir(e, S.dano, dx / d, dy / d, 520); }); golpeCajas(j.x, j.y, S.r, S.dano);
  P.efectos.push({ tipo: 'onda', x: j.x, y: j.y, r: S.r, t: 0.45, max: 0.45 });
  particulas(j.x, j.y, 22, '#e9dcc0', 260, 5);
  P.sacudida = Math.max(P.sacudida, 7); play('slam');
}
function explotar(x, y, r, dano, col = '#ff9a3c') {
  cerca(x, y, r, e => { const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || 1; herir(e, dano, dx / d, dy / d, 300); }); golpeCajas(x, y, r, dano);
  P.efectos.push({ tipo: 'boom', x, y, r, t: 0.4, max: 0.4, col });
  particulas(x, y, 16, col, 240, 5); particulas(x, y, 6, '#5a5a66', 120, 7, 0.8);
  P.sacudida = Math.max(P.sacudida, 4);
}

function moverProyectiles(dt) {
  for (const p of P.proy) {
    p.t -= dt;
    if (p.gen) { moverGen(p, dt); continue; }   // las armas de las otras facciones: armas-tipos.js
    if (p.tipo === 'zanahoria' || p.tipo === 'ardilla') {
      p.x += p.vx * dt; p.y += p.vy * dt; p.giro = (p.giro || 0) + dt * 14; if (p.walk !== undefined) p.walk += dt * 18;
      cerca(p.x, p.y + (p.tipo === 'ardilla' ? 0 : 14), p.tipo === 'ardilla' ? 12 : 8, e => {
        if (p.quedan <= 0 || p.golpeados.has(e)) return;
        p.golpeados.add(e); p.quedan--;
        const d = Math.hypot(p.vx, p.vy) || 1; herir(e, p.dano, p.vx / d, p.vy / d, p.tipo === 'ardilla' ? 140 : 90);
      });
      if (p.quedan > 0) golpeCajas(p.x, p.y, 10, p.dano);
      if (p.quedan <= 0) p.t = 0;
    } else if (p.tipo === 'castor') {
      if (p.obj && !p.obj.muerto) { p.tx = p.obj.x; p.ty = p.obj.y; }
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy) || 1;
      p.x += (dx / d) * p.vel * dt; p.y += (dy / d) * p.vel * dt; p.walk += dt * 16; if (Math.abs(dx) > 2) p.face = dx > 0 ? 1 : -1;
      if (d < 14 || p.t <= 0) { explotar(p.x, p.y, p.r, p.dano); play('boom'); p.t = 0; }
    } else if (p.tipo === 'bolsa') {
      p.k = (p.k || 0) + dt / p.dur; const f = Math.min(1, p.k);   // de 0 (sale) a 1 (cae)
      p.x = lerp(p.x0, p.tx, f); p.y = lerp(p.y0, p.ty, f); p.z = Math.sin(f * Math.PI) * 110;
      if (f >= 1) { explotar(p.tx, p.ty, p.r, p.dano, '#9ad04a'); play('trash'); p.t = -1; }
      else p.t = 1;
    }
  }
  P.proy = P.proy.filter(p => p.t > 0);
}

;
// Fans of Survivors · Los tipos de arma de las otras 8 facciones: cómo dispara, se mueve y se dibuja cada uno.
// Las cifras de cada arma están en datos-facciones.js (ARMAS con «tipo»). Las armas de Animales Locos tienen su código propio en armas.js.
//   Disparan cada cierto tiempo: bala, nova, bomba, golpe, rayo, onda, charco, corre.   Siempre activas: aura, orbita, escudo.
'use strict';

const CONTINUAS = new Set(['aura', 'orbita', 'escudo']);
// lo que añade armas-tipos-2.js (los tipos de las armas iniciales de los líderes): cada uno se engancha aquí
const CONT_EXTRA = {}, MOVER_EXTRA = {}, DIBUJA_PROY = {}, DIBUJA_EFECTO = {}, SUELO_EXTRA = [], PIE_EXTRA = [], TICK_EXTRA = [];
const SONIDO_TIPO = { bala: 'gun', nova: 'pop', bomba: 'missile', golpe: 'blink', rayo: 'zap', onda: 'slam', charco: 'trash', corre: 'deploy' };

/* ---------- efectos que dejan algunas armas: frenar y aturdir (los jefes y los gigantes aguantan más) ---------- */
function estadoArma(e, v) {
  if (v.lento > 0) e.lentoT = Math.max(e.lentoT || 0, e.jefe ? v.lento * 0.5 : v.lento);
  if (v.aturde > 0 && !e.jefe && !e.elite) e.congT = Math.max(e.congT || 0, v.aturde);
}
const empujeA = (e, x, y) => { const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };

/* ---------- los que disparan cada cierto tiempo (devuelven false si no había a quién) ---------- */
const TIPOS = {
  // al más cercano (o a los más cercanos si salen varios); puede atravesar y rebotar
  bala(v, A) {
    const j = P.jug, ya = new Set(); let algo = false;
    for (let i = 0; i < v.n; i++) {
      const e = masCercano(j.x, j.y - 20, 520, ya) || masCercano(j.x, j.y - 20, 520); if (!e) break;
      ya.add(e); algo = true;
      const a = Math.atan2(e.y - 14 - (j.y - 30), e.x - j.x) + (i - (v.n - 1) / 2) * 0.09;
      P.proy.push(proyectilGen('bala', A, v, j.x, j.y - 30, Math.cos(a) * v.vel, Math.sin(a) * v.vel, v.dur, v.atraviesa));
    }
    return algo;
  },
  // en todas direcciones, atravesando a todos
  nova(v, A) {
    const j = P.jug, a0 = Math.random() * Math.PI * 2;
    if (!P.enemigos.length) return false;
    for (let i = 0; i < v.n; i++) { const a = a0 + (i / v.n) * Math.PI * 2; P.proy.push(proyectilGen('bala', A, v, j.x, j.y - 14, Math.cos(a) * v.vel, Math.sin(a) * v.vel * 0.85, v.dur, 999)); }
    return true;
  },
  // cae en parábola sobre los enemigos y explota
  bomba(v, A) {
    const j = P.jug, cand = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < v.alc);
    if (!cand.length) return false;
    for (let i = 0; i < v.n; i++) { const e = pick(cand); P.proy.push({ gen: 'bomba', x0: j.x, y0: j.y - 34, tx: e.x + rand(-12, 12), ty: e.y + rand(-12, 12), k: 0, dur: 0.6, t: 1, x: j.x, y: j.y, z: 0, A, v }); }
    return true;
  },
  // aparece junto a los enemigos con más vida y les pega
  golpe(v, A) {
    const j = P.jug, L = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < v.alc).sort((a, b) => b.vida - a.vida).slice(0, v.n);
    if (!L.length) return false;
    for (const e of L) {
      P.efectos.push({ gen: 'golpe', x: e.x, y: e.y - 10, emo: A.emo, col: A.col, t: 0.45, max: 0.45 });
      const [nx, ny] = empujeA(e, j.x, j.y); herir(e, v.dano, nx, ny, 160, true); estadoArma(e, v);
    }
    for (const e of L) golpeCajas(e.x, e.y, 20, v.dano);
    return true;
  },
  // un rayo que salta de un enemigo a otros cercanos
  rayo(v, A) {
    const j = P.jug, ya = new Set(); let algo = false;
    for (let i = 0; i < v.n; i++) {
      let e = masCercano(j.x, j.y - 20, v.alc, ya); if (!e) break; algo = true;
      const pts = [{ x: j.x, y: j.y - 34 }];
      for (let s = 0; s <= v.cadena && e; s++) {
        ya.add(e); pts.push({ x: e.x, y: e.y - 18 });
        const [nx, ny] = empujeA(e, j.x, j.y); herir(e, v.dano * (s ? 0.8 : 1), nx, ny, 60); estadoArma(e, v);
        e = masCercano(e.x, e.y, 150, ya);
      }
      for (const q of pts.slice(1)) golpeCajas(q.x, q.y + 18, 14, v.dano);
      P.efectos.push({ gen: 'rayo', pts, col: A.col, t: 0.22, max: 0.22 });
    }
    return algo;
  },
  // un golpe alrededor del jugador
  onda(v, A) {
    const j = P.jug; let n = 0; cerca(j.x, j.y, v.r, () => n++); if (!n) return false;
    cerca(j.x, j.y, v.r, e => { const [nx, ny] = empujeA(e, j.x, j.y); herir(e, v.dano, nx, ny, v.emp); estadoArma(e, v); });
    golpeCajas(j.x, j.y, v.r, v.dano);
    P.efectos.push({ gen: 'anillo', x: j.x, y: j.y, r: v.r, emo: A.emo, col: A.col, t: 0.5, max: 0.5 });
    P.sacudida = Math.max(P.sacudida, 3);
    return true;
  },
  // deja una zona en el suelo que daña cada poco rato
  charco(v, A) {
    const j = P.jug, cand = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < v.alc);
    if (!cand.length) return false;
    for (let i = 0; i < v.n; i++) { const e = pick(cand); P.zonas.push({ x: e.x + rand(-14, 14), y: e.y + rand(-14, 14), r: v.r, dano: v.dano, tick: v.tick, tt: 0, t: v.dura, max: v.dura, col: A.col, emo: A.emo, lento: v.lento, aturde: 0 }); }
    return true;
  },
  // una carta corre hacia el grupo de enemigos más gordo y revienta
  corre(v, A) {
    const j = P.jug, cand = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < 380);
    if (!cand.length) return false;
    for (let i = 0; i < v.n; i++) {
      let mejor = null, mn = -1;
      for (let s = 0; s < 8; s++) { const e = pick(cand); let n = 0; cerca(e.x, e.y, v.r, () => n++); if (n > mn) { mn = n; mejor = e; } }
      P.proy.push({ gen: 'corre', spr: v.spr || A.carta, x: j.x + rand(-10, 10), y: j.y, obj: mejor, tx: mejor.x, ty: mejor.y, vel: v.vel, t: 2.6, walk: 0, face: 1, A, v });
    }
    return true;
  },
};
function registraTipos() {
  for (const k in ARMAS) {
    const t = ARMAS[k].tipo;
    if (t && TIPOS[t]) DISPARO[k] = v => { const r = TIPOS[t](v, ARMAS[k]); if (r !== false && SONIDO_TIPO[t]) play(SONIDO_TIPO[t]); return r; };
  }
}
registraTipos();

function proyectilGen(gen, A, v, x, y, vx, vy, t, quedan) {
  return { gen, x, y, vx, vy, t, dano: v.dano, quedan, golpeados: new Set(), emo: A.emo, col: A.col, tam: v.tam || 18, giro: Math.random() * 6, gira: v.gira !== 0, rebota: v.rebota || 0, lento: v.lento || 0, aturde: v.aturde || 0 };
}

/* ---------- los que están siempre activos ---------- */
function armasContinuas(dt) {
  const j = P.jug;
  for (const k in P.armas) {
    const A = ARMAS[k]; if (!A.tipo || !CONTINUAS.has(A.tipo)) continue;
    const v = vArma(k); P.cd[k] = (P.cd[k] || 0) - dt;
    if (A.tipo === 'aura') {
      if (v.cura) curarSuave(v.cura * dt);
      if (P.cd[k] <= 0) { P.cd[k] = v.tick; cerca(j.x, j.y - 10, v.r, e => { herir(e, v.dano, 0, 0, 0); estadoArma(e, v); }); golpeCajas(j.x, j.y - 10, v.r, v.dano); }
    } else if (A.tipo === 'orbita') {
      const T = P.t;
      for (let i = 0; i < v.n; i++) {
        const a = T * v.giro + (i / v.n) * Math.PI * 2, x = j.x + Math.cos(a) * v.r, y = j.y - 10 + Math.sin(a) * v.r * 0.8;
        if (T - (P['o_' + k + i] || -9) >= v.tick) { P['o_' + k + i] = T; golpeCajas(x, y, 18, v.dano); }
        cerca(x, y, 18, e => {
          if (T - (e['o_' + k] || -9) < v.tick) return; e['o_' + k] = T;
          const [nx, ny] = empujeA(e, j.x, j.y); herir(e, v.dano, nx, ny, 220); estadoArma(e, v);
        });
      }
    } else if (CONT_EXTRA[A.tipo]) {
      CONT_EXTRA[A.tipo](k, A, v, dt);
    } else if (A.tipo === 'escudo') {
      // se recarga de uno en uno hasta los golpes que aguanta
      const T = v.cd * multRecarga();
      if (P.escudoN >= v.n) P.cd[k] = T; else if (P.cd[k] <= 0) { P.escudoN++; P.cd[k] = T; play('shield'); }
    }
  }
  // los charcos
  for (const z of P.zonas) {
    z.t -= dt; z.tt -= dt;
    if (z.tt <= 0) { z.tt = z.tick; cerca(z.x, z.y, z.r, e => { herir(e, z.dano, 0, 0, 0); estadoArma(e, z); }); golpeCajas(z.x, z.y, z.r, z.dano); }
  }
  P.zonas = P.zonas.filter(z => z.t > 0);
  for (const f of TICK_EXTRA) f(dt);
}
// el escudo se come el golpe (lo llama danarJugador)
function absorbeEscudo() {
  if (!(P.escudoN > 0)) return false;
  P.escudoN--; P.jug.invulT = 0.5; P.jug.golpeT = 0.15; numero(P.jug.x, P.jug.y - 70, '¡BLOQUEADO!', '#9fd3ff'); play('clank');
  P.efectos.push({ gen: 'anillo', x: P.jug.x, y: P.jug.y, r: 40, emo: null, col: '#9fd3ff', t: 0.35, max: 0.35 });
  return true;
}

/* ---------- cómo se mueve lo que han disparado ---------- */
function moverGen(p, dt) {
  if (MOVER_EXTRA[p.gen]) return MOVER_EXTRA[p.gen](p, dt);
  if (p.gen === 'bala') {
    p.x += p.vx * dt; p.y += p.vy * dt; p.giro += dt * 12;
    let dio = false;
    cerca(p.x, p.y + 14, 8 + p.tam * 0.3, e => {
      if (p.quedan <= 0 || p.golpeados.has(e)) return;
      p.golpeados.add(e); p.quedan--; dio = true;
      const d = Math.hypot(p.vx, p.vy) || 1; herir(e, p.dano, p.vx / d, p.vy / d, 90); estadoArma(e, p);
    });
    if (p.quedan > 0) golpeCajas(p.x, p.y + 14, 10, p.dano);
    if (dio && p.quedan <= 0) {
      const s = p.rebota > 0 ? masCercano(p.x, p.y, 240, p.golpeados) : null;
      if (s) {   // rebota hacia otro enemigo
        p.rebota--; p.quedan = 1; p.t = Math.max(p.t, 0.7);
        const a = Math.atan2(s.y - 14 - p.y, s.x - p.x), vel = Math.hypot(p.vx, p.vy); p.vx = Math.cos(a) * vel; p.vy = Math.sin(a) * vel;
      } else p.t = 0;
    }
  } else if (p.gen === 'bomba') {
    p.k += dt / p.dur; const f = Math.min(1, p.k);
    p.x = lerp(p.x0, p.tx, f); p.y = lerp(p.y0, p.ty, f); p.z = Math.sin(f * Math.PI) * 110;
    if (f >= 1) {
      explotar(p.tx, p.ty, p.v.r, p.v.dano, p.A.col); play('boom'); p.t = -1;
      if (p.v.lento || p.v.aturde) cerca(p.tx, p.ty, p.v.r, e => estadoArma(e, p.v));
    }
  } else if (p.gen === 'corre') {
    if (p.obj && !p.obj.muerto) { p.tx = p.obj.x; p.ty = p.obj.y; }
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy) || 1;
    p.x += (dx / d) * p.vel * dt; p.y += (dy / d) * p.vel * dt; p.walk += dt * 16; if (Math.abs(dx) > 2) p.face = dx > 0 ? 1 : -1;
    if (d < 14 || p.t <= 0) {
      explotar(p.x, p.y, p.v.r, p.v.dano, p.A.col); play('boom'); p.t = 0;
      if (p.v.lento || p.v.aturde) cerca(p.x, p.y, p.v.r, e => estadoArma(e, p.v));
    }
  }
}

/* ---------- dibujo ---------- */
// el icono pintado de un arma o efecto (js/iconos.js)
function dibujaIcono(c, id, x, y, tam, ang = 0, espejo = 1) { ICONO.dibuja(c, id, x, y, tam * 1.25, ang, espejo); }
function puntoBrillo(c, x, y, col, r = 5) {
  c.globalAlpha = 0.35; c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 1.8, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.45, 0, Math.PI * 2); c.fill();
}
function proyectilGenDibuja(p) {
  const c = ctx;
  if (DIBUJA_PROY[p.gen]) return DIBUJA_PROY[p.gen](p);
  if (p.gen === 'bala') {
    if (!p.emo) { puntoBrillo(c, p.x, p.y, p.col); return; }
    dibujaIcono(c, p.emo, p.x, p.y, p.tam, p.gira ? p.giro : 0, p.gira ? 1 : (p.vx < 0 ? 1 : -1));
  } else if (p.gen === 'bomba') {
    c.globalAlpha = 0.25; c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(p.x, p.y, 9, 3.5, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    if (p.A.emo) dibujaIcono(c, p.A.emo, p.x, p.y - p.z - 8, 22, p.k * 7); else puntoBrillo(c, p.x, p.y - p.z - 8, p.A.col, 7);
  } else if (p.gen === 'corre') personaje(p.spr, { x: p.x, y: p.y, esc: 0.7, face: p.face, walk: p.walk, andando: true });
}
function efectoGenDibuja(f) {
  const c = ctx, k = 1 - f.t / f.max;
  if (DIBUJA_EFECTO[f.gen]) return DIBUJA_EFECTO[f.gen](f, c, k);
  if (f.gen === 'anillo') {
    c.globalAlpha = (1 - k) * 0.85; c.strokeStyle = f.col; c.lineWidth = 6 * (1 - k) + 1;
    c.beginPath(); c.ellipse(f.x, f.y - 8, f.r * (0.3 + k * 0.75), f.r * (0.3 + k * 0.75) * 0.75, 0, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = (1 - k) * 0.18; c.fillStyle = f.col; c.fill(); c.globalAlpha = 1;
    if (f.emo) { c.globalAlpha = 1 - k; dibujaIcono(c, f.emo, f.x, f.y - 30 - k * 14, 26 + k * 10); c.globalAlpha = 1; }
  } else if (f.gen === 'golpe') {
    c.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    c.strokeStyle = f.col; c.lineWidth = 4 * (1 - k) + 1; c.beginPath(); c.arc(f.x, f.y, 10 + k * 26, 0, Math.PI * 2); c.stroke();
    if (f.emo) dibujaIcono(c, f.emo, f.x, f.y - 8 - k * 10, 30 * (0.7 + 0.5 * Math.sin(Math.min(1, k * 1.6) * Math.PI)));
    c.globalAlpha = 1;
  } else if (f.gen === 'rayo') {
    c.globalAlpha = 1 - k; c.lineJoin = 'round';
    for (const [w, col] of [[7, f.col], [2.5, '#fff']]) {
      c.strokeStyle = col; c.lineWidth = w * (1 - k * 0.5); c.beginPath(); c.moveTo(f.pts[0].x, f.pts[0].y);
      for (let i = 1; i < f.pts.length; i++) {   // rayo en zigzag entre cada par de puntos
        const a = f.pts[i - 1], b = f.pts[i], m = { x: (a.x + b.x) / 2 + ((i * 37) % 17) - 8, y: (a.y + b.y) / 2 + ((i * 53) % 13) - 6 };
        c.lineTo(m.x, m.y); c.lineTo(b.x, b.y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}
// lo que va pegado al suelo: charcos y auras
function dibujaSueloArmas(c) {
  const j = P.jug;
  for (const f of SUELO_EXTRA) f(c);
  for (const z of P.zonas) {
    const a = Math.min(1, z.t / 0.6);
    c.globalAlpha = 0.28 * a; c.fillStyle = z.col; c.beginPath(); c.ellipse(z.x, z.y, z.r, z.r * 0.75, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.6 * a; c.strokeStyle = z.col; c.lineWidth = 2; c.setLineDash([5, 5]); c.lineDashOffset = -P.t * 12; c.stroke(); c.setLineDash([]);
    if (z.emo) { c.globalAlpha = 0.8 * a; dibujaIcono(c, z.emo, z.x, z.y - 4 + Math.sin(P.t * 4 + z.x) * 2, 18); }
    c.globalAlpha = 1;
  }
  for (const k in P.armas) {
    const A = ARMAS[k]; if (A.tipo !== 'aura') continue;
    const r = vArma(k).r, pul = 1 + Math.sin(P.t * 4) * 0.03;
    c.globalAlpha = 0.16; c.fillStyle = A.col; c.beginPath(); c.ellipse(j.x, j.y - 10, r * pul, r * pul * 0.85, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.55; c.strokeStyle = A.col; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -P.t * 20; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  }
}
// lo que va de pie y se ordena con los demás: los que corren, lo que gira alrededor y el escudo
function armasPie(L) {
  const j = P.jug;
  for (const f of PIE_EXTRA) f(L);
  for (const p of P.proy) if (p.gen === 'corre') L.push({ y: p.y, f: () => proyectilGenDibuja(p) });
  for (const k in P.armas) {
    const A = ARMAS[k];
    if (A.tipo === 'orbita') {
      const v = vArma(k);
      for (let i = 0; i < v.n; i++) { const a = P.t * v.giro + (i / v.n) * Math.PI * 2, x = j.x + Math.cos(a) * v.r, y = j.y - 10 + Math.sin(a) * v.r * 0.8; L.push({ y, f: () => dibujaIcono(ctx, A.emo, x, y - 6, 26, a + Math.PI / 2) }); }
    } else if (A.tipo === 'escudo' && P.escudoN > 0) {
      L.push({ y: j.y + 1, f: () => {
        const c = ctx, pul = 1 + Math.sin(P.t * 5) * 0.04;
        for (let i = 0; i < P.escudoN; i++) {
          c.globalAlpha = 0.22; c.fillStyle = A.col; c.beginPath(); c.ellipse(j.x, j.y - 30, (30 + i * 5) * pul, (38 + i * 5) * pul, 0, 0, Math.PI * 2); c.fill();
          c.globalAlpha = 0.7; c.strokeStyle = A.col; c.lineWidth = 2.5; c.stroke();
        }
        c.globalAlpha = 1;
      } });
    }
  }
}

;
// Fans of Survivors · Los tipos de las armas INICIALES de los líderes de las 8 facciones, cada una con su propia manera de pelear:
//   tajo (espadazos cuerpo a cuerpo en abanico), eclosion (manos que salen del suelo), haz (un foco que gira), torreta, ruleta (efecto al azar),
//   combo (golpes rápidos y cada 4.º, triple) y boomerang (hacha que va y vuelve). La claqueta de Cultura Pop es una «onda» que atrae.
// Se enganchan a armas-tipos.js (TIPOS, CONT_EXTRA, MOVER_EXTRA…). Las cifras están en datos-facciones.js.
'use strict';

// hacia dónde mira el jugador: hacia donde se mueve (si está quieto, hacia donde miraba)
function anguloMira() {
  const j = P.jug;
  if (Math.hypot(MANDO.x, MANDO.y) > 0.1) j.ang = Math.atan2(MANDO.y, MANDO.x);
  else if (j.ang == null) j.ang = j.face > 0 ? 0 : Math.PI;
  return j.ang;
}
const difAng = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); };

Object.assign(SONIDO_TIPO, { tajo: 'clank', eclosion: 'summon', torreta: 'deploy', ruleta: 'card', combo: 'hit', boomerang: 'carrot' });
CONTINUAS.add('haz');

Object.assign(TIPOS, {
  // Campeón: espadazos en abanico hacia donde mira; con los niveles llegan más lejos y cubren hasta 270 grados
  tajo(v, A) {
    const j = P.jug, ang = anguloMira(), mitad = (v.arco * Math.PI / 180) / 2; let n = 0;
    cerca(j.x, j.y - 10, v.r, e => { if (difAng(Math.atan2(e.y - j.y, e.x - j.x), ang) <= mitad) { n++; const [nx, ny] = empujeA(e, j.x, j.y); herir(e, v.dano, nx, ny, 200); estadoArma(e, v); } });
    for (let i = 0; i <= 4; i++) { const a = ang - mitad + (i / 4) * mitad * 2; golpeCajas(j.x + Math.cos(a) * v.r * 0.7, j.y - 10 + Math.sin(a) * v.r * 0.7, 24, v.dano); }
    P.efectos.push({ gen: 'tajo', x: j.x, y: j.y - 10, ang, mitad, r: v.r, col: A.col, t: 0.28, max: 0.28 });
    return n > 0 || P.enemigos.length ? true : false;
  },
  // NecroLord: manos que salen del suelo bajo los enemigos tras un aviso
  eclosion(v, A) {
    const j = P.jug, cand = P.enemigos.filter(e => !e.muerto && Math.hypot(e.x - j.x, e.y - j.y) < v.alc);
    if (!cand.length) return false;
    for (let i = 0; i < v.n; i++) { const e = pick(cand); P.trampas.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), r: v.r, t: v.demora, max: v.demora, dano: v.dano, col: A.col, emo: A.emo, v }); }
    return true;
  },
  // Cyberscout: deja torretas que disparan solas un rato
  torreta(v, A) {
    if (!P.enemigos.length) return false;
    const j = P.jug;
    for (let i = 0; i < v.n; i++) { const a = (i / v.n) * Math.PI * 2 + Math.random(); P.torretas.push({ x: j.x + Math.cos(a) * 34, y: j.y + Math.sin(a) * 20, t: v.dura, max: v.dura, tt: 0.2, v, A }); }
    return true;
  },
  // MemeLord: cada carta juega un efecto al azar: curar, aturdir, bola de fuego o perros
  ruleta(v, A) {
    if (!P.enemigos.length) return false;
    for (let i = 0; i < v.n; i++) {
      const q = Math.floor(Math.random() * 4), base = k => Object.assign({}, BASE_TIPO[k]);
      if (q === 0) { curar(5 + v.dano * 0.45); P.efectos.push({ gen: 'anillo', x: P.jug.x, y: P.jug.y, r: 50, emo: 'cura', col: '#5fe05a', t: 0.5, max: 0.5 }); }
      else if (q === 1) TIPOS.onda(Object.assign(base('onda'), { dano: v.dano * 0.6, r: 105, aturde: 1.3 }), { emo: 'mareo', col: '#ffe14d' });
      else if (q === 2) TIPOS.bomba(Object.assign(base('bomba'), { dano: v.dano * 2.2, r: 75 }), { emo: 'fuego', col: '#ff7a1a' });
      else TIPOS.corre(Object.assign(base('corre'), { dano: v.dano * 1.3, n: 2, r: 48, vel: 340, spr: 'suchdog' }), { carta: 'suchdog', col: '#ffcb3d' });
    }
    P.efectos.push({ gen: 'golpe', x: P.jug.x, y: P.jug.y - 70, emo: 'carta', col: A.col, t: 0.45, max: 0.45 });
    return true;
  },
  // ProGamer: golpes rapidísimos al más cercano; cada 4.º es un ¡COMBO! de daño triple en área
  combo(v, A) {
    const j = P.jug, e = masCercano(j.x, j.y - 10, v.r); if (!e) return false;
    P.combo = (P.combo || 0) + 1; const grande = P.combo % v.cadaN === 0, [nx, ny] = empujeA(e, j.x, j.y);
    if (grande) {
      cerca(e.x, e.y, 70, o => { const [mx, my] = empujeA(o, e.x, e.y); herir(o, v.dano * v.mult, mx, my, 260, true); });
      P.efectos.push({ gen: 'anillo', x: e.x, y: e.y, r: 80, emo: 'explosion', col: A.col, t: 0.4, max: 0.4 }); numero(e.x, e.y - 55, '¡COMBO!', '#ff4b5c', true); P.sacudida = Math.max(P.sacudida, 4);
    } else { herir(e, v.dano, nx, ny, 90); P.efectos.push({ gen: 'golpe', x: e.x, y: e.y - 10, emo: A.emo, col: A.col, t: 0.22, max: 0.22 }); }
    golpeCajas(e.x, e.y, 24, v.dano);
    return true;
  },
  // VikingoPerdido: hachas que salen hacia el enemigo más cercano (o hacia donde mira) y vuelven
  boomerang(v, A) {
    const j = P.jug, ya = new Set();
    for (let i = 0; i < v.n; i++) {
      const e = masCercano(j.x, j.y - 20, 420, ya); if (e) ya.add(e);
      const a = (e ? Math.atan2(e.y - (j.y - 20), e.x - j.x) : anguloMira()) + (i - (v.n - 1) / 2) * 0.35;
      P.proy.push({ gen: 'boomer', x: j.x, y: j.y - 24, a, fase: 0, alc: v.alc, vel: v.vel, dano: v.dano, t: 6, emo: A.emo, tam: v.tam, giro: 0, golpes: new Map() });
    }
    return true;
  },
});
registraTipos();

/* ---------- lo que se mueve ---------- */
MOVER_EXTRA.boomer = (p, dt) => {
  const j = P.jug; p.giro += dt * 16; let d0;
  if (p.fase === 0) { p.x += Math.cos(p.a) * p.vel * dt; p.y += Math.sin(p.a) * p.vel * dt; if (Math.hypot(p.x - j.x, p.y - (j.y - 24)) >= p.alc) p.fase = 1; }
  else {
    const dx = j.x - p.x, dy = j.y - 24 - p.y; d0 = Math.hypot(dx, dy) || 1;
    p.x += (dx / d0) * p.vel * 1.15 * dt; p.y += (dy / d0) * p.vel * 1.15 * dt;
    if (d0 < 16) { p.t = 0; return; }
  }
  p.t = Math.max(p.t, 0.1);
  cerca(p.x, p.y + 14, 16, e => { if (P.t - (p.golpes.get(e) || -9) < 0.5) return; p.golpes.set(e, P.t); herir(e, p.dano, Math.cos(p.a), Math.sin(p.a), 120); });
  golpeCajas(p.x, p.y + 14, 14, p.dano * 0.5);
};
// los que se hacen cada fotograma: manos del suelo y torretas
TICK_EXTRA.push(dt => {
  for (const m of P.trampas) {
    m.t -= dt; if (m.t > 0) continue;
    cerca(m.x, m.y, m.r, e => { const [nx, ny] = empujeA(e, m.x, m.y); herir(e, m.dano, nx, ny, 160); estadoArma(e, m.v); });
    golpeCajas(m.x, m.y, m.r, m.dano); particulas(m.x, m.y, 10, '#8a5cff', 160, 4);
    P.efectos.push({ gen: 'anillo', x: m.x, y: m.y, r: m.r, emo: m.emo, col: m.col, t: 0.4, max: 0.4 });
  }
  P.trampas = P.trampas.filter(m => m.t > 0);
  for (const q of P.torretas) {
    q.t -= dt; q.tt -= dt; if (q.tt > 0) continue;
    const e = masCercano(q.x, q.y, q.v.alc); if (!e) continue;
    q.tt = q.v.cadencia; const a = Math.atan2(e.y - 14 - (q.y - 20), e.x - q.x);
    P.proy.push(proyectilGen('bala', q.A, { dano: q.v.dano, tam: 12, lento: 0, aturde: 0, rebota: 0 }, q.x, q.y - 20, Math.cos(a) * q.v.vel, Math.sin(a) * q.v.vel, 0.9, 1)); play('gun');
  }
  P.torretas = P.torretas.filter(q => q.t > 0);
});
// el foco del directo: rayos que giran alrededor del jugador y golpean a todo lo que cruzan
CONT_EXTRA.haz = (k, A, v) => {
  const j = P.jug, T = P.t;
  for (let i = 0; i < v.n; i++) {
    const a = T * v.giro + (i / v.n) * Math.PI * 2;
    for (let d = 30; d <= v.r; d += 28) {
      const x = j.x + Math.cos(a) * d, y = j.y - 10 + Math.sin(a) * d;
      cerca(x, y, 16, e => { if (T - (e['h_' + k] || -9) < v.tick) return; e['h_' + k] = T; herir(e, v.dano, Math.cos(a), Math.sin(a), 100); estadoArma(e, v); });
      golpeCajas(x, y, 16, v.dano * 0.3);
    }
  }
};

/* ---------- dibujo ---------- */
DIBUJA_PROY.boomer = p => dibujaIcono(ctx, p.emo, p.x, p.y, p.tam, p.giro);
DIBUJA_EFECTO.tajo = (f, c, k) => {
  c.save(); c.translate(f.x, f.y); c.globalAlpha = 1 - k;
  const r = f.r * (0.55 + k * 0.45), a0 = f.ang - f.mitad, a1 = f.ang + f.mitad;
  c.fillStyle = f.col; c.globalAlpha = (1 - k) * 0.28; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a0, a1); c.closePath(); c.fill();
  c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke();
  const n = Math.max(1, Math.round(f.mitad * 2 / (Math.PI / 3)));   // una estocada por cada 60 grados
  c.strokeStyle = f.col; c.lineWidth = 3;
  for (let i = 0; i < n; i++) { const a = n === 1 ? f.ang : a0 + (i / (n - 1)) * (a1 - a0); c.beginPath(); c.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
};
SUELO_EXTRA.push(c => {
  for (const m of P.trampas) {   // el aviso: un círculo que se va llenando
    const k = 1 - m.t / m.max;
    c.globalAlpha = 0.25 + k * 0.3; c.fillStyle = m.col; c.beginPath(); c.ellipse(m.x, m.y, m.r * k, m.r * k * 0.75, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.7; c.strokeStyle = m.col; c.lineWidth = 2; c.beginPath(); c.ellipse(m.x, m.y, m.r, m.r * 0.75, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
  }
  const j = P.jug;
  for (const k in P.armas) {
    const A = ARMAS[k]; if (A.tipo !== 'haz') continue;
    const v = vArma(k);
    for (let i = 0; i < v.n; i++) {
      const a = P.t * v.giro + (i / v.n) * Math.PI * 2, x = j.x + Math.cos(a) * v.r, y = j.y - 10 + Math.sin(a) * v.r;
      c.lineCap = 'round'; c.strokeStyle = A.col; c.globalAlpha = 0.28; c.lineWidth = 16; c.beginPath(); c.moveTo(j.x, j.y - 10); c.lineTo(x, y); c.stroke();
      c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(j.x, j.y - 10); c.lineTo(x, y); c.stroke(); c.globalAlpha = 1;
      if (A.emo) dibujaIcono(c, A.emo, x, y, 22, a);
    }
  }
});
PIE_EXTRA.push(L => {
  for (const q of P.torretas) L.push({ y: q.y, f: () => { ctx.globalAlpha = Math.min(1, q.t / 0.5); dibujaIcono(ctx, q.A.emo, q.x, q.y - 12, 26); ctx.globalAlpha = 1; } });
});

;
// Fans of Survivors · El dibujo de la partida: el suelo, los personajes (los dibujos de core), las armas, los efectos y el marcador.
'use strict';

let ctx = null, ESCALA = 1, DPR = 1, PAT = null;   // el lienzo, cuánto se agranda la pantalla de 540 x 960 y el dibujo del suelo
const VW = 540, VH = 960;

/* ---------- el suelo: hierba de Animales Locos, con cosas sueltas por el campo ---------- */
function hacerSuelo() {
  const K = Math.min(2, ESCALA * DPR), S = 256, c = document.createElement('canvas'); c.width = c.height = Math.round(S * K);
  const x = c.getContext('2d'); x.scale(K, K);
  const T = THEMES.animales, rnd = mulberry32(7);
  x.fillStyle = T.grad[1]; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) { x.fillStyle = T.greens[(rnd() * 5) | 0]; x.globalAlpha = 0.22; const px = rnd() * S, py = rnd() * S, r = 18 + rnd() * 34; for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { x.beginPath(); x.ellipse(px + ox, py + oy, r, r * 0.6, 0, 0, Math.PI * 2); x.fill(); } }
  x.globalAlpha = 1;
  for (let i = 0; i < 70; i++) {   // matas de hierba
    const px = rnd() * S, py = rnd() * S; x.strokeStyle = T.greens[(rnd() * 5) | 0]; x.lineWidth = 1.6; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, py); x.lineTo(px - 2, py - 6); x.moveTo(px, py); x.lineTo(px + 1, py - 7); x.moveTo(px, py); x.lineTo(px + 3, py - 5); x.stroke();
  }
  for (let i = 0; i < 6; i++) { const px = rnd() * S, py = rnd() * S; dot(x, px, py, 2.4, pick(['#fff6ea', '#ffcb3d', '#ff8fd8'])); dot(x, px, py, 0.9, '#ffb347'); }
  PAT = { c, K };
}
// cosas grandes repartidas por el campo, siempre en el mismo sitio (piedras, setas, cajas de Microblizz…)
function cosaEn(ix, iy) {
  const h = Math.abs(Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453) % 1;
  if (h > 0.34) return null;
  return { x: ix * 180 + 40 + ((h * 997) % 1) * 100, y: iy * 180 + 40 + ((h * 7919) % 1) * 100, t: Math.floor(h * 1000) % 5 };
}
function dibujaCosa(o, golpe) {
  const c = ctx; c.save(); c.translate(o.x, o.y); c.lineJoin = 'round'; if (golpe) c.rotate(Math.sin(P.t * 60) * 0.06);
  c.globalAlpha = 0.25; c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(0, 2, 20, 7, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  if (o.t === 0) { shape(c, el(0, -8, 18, 12), '#9aa3b5'); shape(c, el(-5, -12, 6, 3.5), '#c8cfdc', 0); }   // piedra
  else if (o.t === 1) { shape(c, rr(-3, -14, 6, 14, 2), '#fff6ea'); shape(c, el(0, -15, 13, 8), THEMES.animales.cap); dot(c, -5, -17, 2.2, '#fff'); dot(c, 4, -14, 1.8, '#fff'); }   // seta
  else if (o.t === 2) { shape(c, rr(-16, -24, 32, 24, 3), '#c99a5b'); line(c, [-16, -14, 16, -14], OL, 1.6); c.fillStyle = '#2e8bff'; c.font = '7px ' + FONT_D; c.textAlign = 'center'; c.fillText('MICROBLIZZ', 0, -5); }   // caja de la mudanza
  else if (o.t === 3) { shape(c, el(-8, -10, 12, 10), THEMES.animales.hedge[0]); shape(c, el(8, -12, 13, 12), THEMES.animales.hedge[1]); shape(c, el(0, -18, 10, 9), '#6fbf4a'); }   // arbusto
  else { c.rotate(0.3); shape(c, rr(-12, -8, 24, 16, 1), '#fff'); line(c, [-8, -3, 8, -3], '#9aa3b5', 1.2); line(c, [-8, 2, 5, 2], '#9aa3b5', 1.2); c.rotate(-0.3); c.fillStyle = '#ff4b5c'; c.font = '6px ' + FONT_D; c.textAlign = 'center'; c.fillText(tr('DESPEDIDO'), 0, -10); }   // carta de despido
  c.restore();
}

/* ---------- dibujar un personaje de core ---------- */
function pies(key, r, walk, andando, esc) {
  const T = TYPES[key]; if (!T || !T.foot) return;
  const l = andando ? Math.sin(walk) * 2.2 : 0;
  for (const [fx, up] of [[-0.4, Math.max(0, l)], [0.4, Math.max(0, -l)]]) { ctx.beginPath(); ctx.ellipse(fx * r, -1 - up, r * 0.3, r * 0.19, 0, 0, Math.PI * 2); ctx.fillStyle = T.foot; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke(); }
  void esc;
}
// o: { x, y, z, esc, face, walk, andando, blanco (0-1), alfa, ang, gris }
function personaje(key, o) {
  const s = SPR[key]; if (!s) return;
  const esc = o.esc || 1, T = TYPES[key] || {}, r = (CFG.units[key] || { r: 12 }).r;
  let sx = 1, sy = 1, z = o.z || 0, ang = o.ang || 0;
  if (o.andando) { z += Math.abs(Math.sin(o.walk)) * 2.4; const w = Math.sin(o.walk * 2); sy = 1 + w * 0.035; sx = 1 - w * 0.03; ang += 0.05 + Math.sin(o.walk) * 0.06; }
  if (T.hover) z += 4 + Math.sin((o.walk || 0) * 0.7) * 1.5;
  // sombra
  ctx.globalAlpha = 0.28 * (o.alfa ?? 1); ctx.fillStyle = '#140a1e'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 1, r * 1.05 * esc, r * 0.42 * esc, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.globalAlpha = o.alfa ?? 1; ctx.translate(o.x, o.y - z); if (ang) ctx.rotate(ang * (o.face || 1)); ctx.scale((o.face || 1) * sx * esc, sy * esc);
  if (T.jet) { const fl = 4 + Math.random() * 3; ctx.fillStyle = 'rgba(120,230,255,.85)'; ctx.beginPath(); ctx.moveTo(-3.5, -6); ctx.lineTo(3.5, -6); ctx.lineTo(0, -4 + fl); ctx.closePath(); ctx.fill(); }
  ctx.drawImage(o.gris && s.g ? s.g : o.rojo ? rojoDe(key) : o.dorado ? doradoDe(key) : s.c, -s.ax, -s.ay, s.wd, s.ht);
  pies(key, r, o.walk || 0, o.andando, esc);
  if (o.blanco > 0) { ctx.globalAlpha = (o.alfa ?? 1) * o.blanco; ctx.drawImage(s.w, -s.ax, -s.ay, s.wd, s.ht); }
  ctx.restore(); ctx.globalAlpha = 1;
}
// el tinte rojo de los jefes y los élite (como las facciones corrompidas del Rumble)
const ROJOS = {};
function rojoDe(key) {
  if (ROJOS[key]) return ROJOS[key];
  const sp = SPR[key], c = document.createElement('canvas'); c.width = sp.c.width; c.height = sp.c.height;
  const x = c.getContext('2d'); x.drawImage(sp.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(150,0,40,.38)'; x.fillRect(0, 0, c.width, c.height);
  return (ROJOS[key] = c);
}

/* ---------- la escena ---------- */
function dibujar() {
  const c = ctx; if (!c || !P) return;
  c.setTransform(ESCALA * DPR, 0, 0, ESCALA * DPR, 0, 0);
  const sh = P.sacudida > 0 && SAVE.shake !== false ? P.sacudida : 0;
  const ox = Math.round(VW / 2 - P.cam.x + rand(-sh, sh)), oy = Math.round(VH / 2 - P.cam.y + rand(-sh, sh));
  // el suelo
  if (!PAT) hacerSuelo();
  c.save(); c.translate(ox % 256 - 256, oy % 256 - 256); c.scale(1 / PAT.K, 1 / PAT.K);
  c.fillStyle = c.createPattern(PAT.c, 'repeat'); c.fillRect(0, 0, (VW + 512) * PAT.K, (VH + 512) * PAT.K); c.restore();
  c.save(); c.translate(ox, oy);
  const x0 = P.cam.x - VW / 2 - 60, x1 = P.cam.x + VW / 2 + 60, y0 = P.cam.y - VH / 2 - 60, y1 = P.cam.y + VH / 2 + 60;
  const ver = (x, y, m = 0) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
  // el aura de MeerCat y las marcas del jefe, pegadas al suelo
  const j = P.jug;
  if (P.armas.suricata) {
    const r = vArma('suricata').r, pul = 1 + Math.sin(P.t * 4) * 0.03;
    const g = c.createRadialGradient(j.x, j.y - 10, r * 0.2, j.x, j.y - 10, r * pul); g.addColorStop(0, 'rgba(255,240,170,0)'); g.addColorStop(0.8, 'rgba(255,230,140,.16)'); g.addColorStop(1, 'rgba(255,230,140,.32)');
    c.fillStyle = g; c.beginPath(); c.ellipse(j.x, j.y - 10, r * pul, r * pul * 0.85, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,240,170,.55)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -P.t * 20; c.stroke(); c.setLineDash([]);
  }
  dibujaSueloArmas(c);
  MEC_DIBUJO.suelo(c);
  for (const m of P.marcas) {
    const k = 1 - m.t / m.max; c.globalAlpha = 0.3 + k * 0.5; c.fillStyle = 'rgba(125,211,252,.25)'; c.strokeStyle = '#7dd3fc'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(m.x, m.y, m.r, m.r * 0.8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(m.x, m.y, m.r * k, m.r * 0.8 * k, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(125,211,252,.35)'; c.fill(); c.globalAlpha = 1;
  }
  // cosas del campo
  for (let ix = Math.floor(x0 / 180) - 1; ix <= Math.floor(x1 / 180); ix++) for (let iy = Math.floor(y0 / 180) - 1; iy <= Math.floor(y1 / 180); iy++) { const o = cosaEn(ix, iy); if (o && ver(o.x, o.y, 30) && !P.cajasRotas.has(ix + ',' + iy)) dibujaCosa(o, P.cajasGolpe.has(ix + ',' + iy)); }
  // cristales de CAOS, cafés, imanes y cofres
  for (const g of P.gemas) if (ver(g.x, g.y)) gema(g);
  for (const o of P.cosas) if (ver(o.x, o.y)) cosaSuelta(o);
  // los que van de pie, ordenados de arriba abajo
  const L = [];
  for (const e of P.enemigos) if (ver(e.x, e.y, 80 * e.escala)) L.push({ y: e.y, f: () => enemigo(e) });
  L.push({ y: j.y, f: jugador });
  armasPie(L);
  for (const p of P.proy) if (p.tipo === 'castor' || p.tipo === 'ardilla') L.push({ y: p.y, f: () => proyectil(p) });
  if (P.vacas) { const V = P.vacas; for (let i = 0; i < V.n; i++) { const a = V.a0 + V.t * V.giro + (i / V.n) * Math.PI * 2, x = j.x + Math.cos(a) * V.r, y = j.y - 10 + Math.sin(a) * V.r * 0.8; L.push({ y, f: () => personaje('vaca', { x, y, esc: 0.9, face: Math.cos(a + Math.PI / 2) > 0 ? 1 : -1, walk: P.t * 10, andando: true, alfa: Math.min(1, (V.dura - V.t) * 3) }) }); } }
  for (const f of P.efectos) if (f.tipo === 'zorro' || f.tipo === 'cuerpo') L.push({ y: f.y, f: () => efecto(f) });
  L.sort((a, b) => a.y - b.y); for (const o of L) o.f();
  // lo que vuela por encima
  for (const p of P.proy) if (p.tipo !== 'castor' && p.tipo !== 'ardilla' && p.gen !== 'corre') proyectil(p);
  for (const b of P.balas) { c.fillStyle = '#ff3348'; c.beginPath(); c.arc(b.x, b.y, 5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffd0d6'; c.beginPath(); c.arc(b.x, b.y, 2.2, 0, Math.PI * 2); c.fill(); }
  for (const f of P.efectos) if (f.tipo !== 'zorro' && f.tipo !== 'cuerpo') efecto(f);
  for (const p of P.parts) { c.globalAlpha = Math.max(0, 1 - p.t / p.max); c.fillStyle = p.col; c.fillRect(p.x - p.tam / 2, p.y - p.tam / 2, p.tam, p.tam); } c.globalAlpha = 1;
  if (SAVE.nums !== false) for (const n of P.numeros) { const k = n.t / 0.8; c.globalAlpha = 1 - k * k; otxt(c, n.v, n.x, n.y - k * 26, n.grande ? 20 : 14, n.col); } c.globalAlpha = 1;
  c.restore();
  marcador();
}

function gema(g) {
  const c = ctx, big = g.v >= 25, mid = g.v >= 5, s = big ? 9 : mid ? 7 : 5, col = big ? '#ff4b5c' : mid ? '#3fd0ff' : '#d43cff', y = g.y + Math.sin(P.t * 4 + g.x) * 1.5;
  c.beginPath(); c.moveTo(g.x, y - s * 1.4); c.lineTo(g.x + s, y); c.lineTo(g.x, y + s * 1.1); c.lineTo(g.x - s, y); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(g.x, y - s * 1.1); c.lineTo(g.x + s * 0.4, y - s * 0.2); c.lineTo(g.x, y); c.closePath(); c.fill();
}
function cosaSuelta(o) {
  const c = ctx, y = o.y - 8 + Math.sin(P.t * 3 + o.x) * 3;
  c.globalAlpha = 0.25; c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(o.x, o.y + 2, 14, 5, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  if (o.tipo === 'cafe') { c.save(); c.translate(o.x, y); shape(c, rr(-8, -12, 16, 16, 3), '#fff6ea'); shape(c, el(10, -5, 4, 5), null); shape(c, el(0, -12, 7, 2.2), '#6b3a1e', 1.2); c.restore(); }
  else if (o.tipo === 'iman') { c.save(); c.translate(o.x, y - 6); c.lineWidth = 7; c.strokeStyle = OL; c.beginPath(); c.arc(0, 0, 9, Math.PI, 0); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#ff4b5c'; c.stroke(); c.fillStyle = '#cdd6e6'; c.fillRect(-11, 0, 5, 5); c.fillRect(6, 0, 5, 5); c.restore(); }
  else if (o.tipo === 'cofre') {
    c.save(); c.translate(o.x, y); const b = 1 + Math.sin(P.t * 6) * 0.05; c.scale(b, b);
    c.globalAlpha = 0.5 + Math.sin(P.t * 5) * 0.2; c.fillStyle = '#ffcb3d'; c.beginPath(); c.arc(0, -10, 26, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    shape(c, rr(-16, -18, 32, 22, 4), '#c06a1a'); shape(c, rr(-17, -24, 34, 10, 4), '#e08a2a'); shape(c, rr(-4, -16, 8, 9, 2), '#ffcb3d'); c.restore();
  }
}
// el tinte dorado de los bichos shiny
const DORADOS = {};
function doradoDe(key) {
  if (DORADOS[key]) return DORADOS[key];
  const sp = SPR[key], c = document.createElement('canvas'); c.width = sp.c.width; c.height = sp.c.height;
  const x = c.getContext('2d'); x.drawImage(sp.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,205,40,.6)'; x.fillRect(0, 0, c.width, c.height);
  return (DORADOS[key] = c);
}
function enemigo(e) {
  const c = ctx;
  if (e.shiny) {   // resplandor dorado y destellos
    c.globalAlpha = 0.4 + Math.sin(P.t * 7) * 0.15; c.fillStyle = '#ffd23c'; c.beginPath(); c.ellipse(e.x, e.y, e.r * 1.4, e.r * 0.6, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    ICONO.dibuja(c, 'chispa', e.x + Math.cos(P.t * 3 + e.id) * e.r, e.y - e.r * 1.6 + Math.sin(P.t * 5 + e.id) * 6, 16, 0, 1, '#fff3a0');
  }
  if (e.elite || e.jefe) {   // aura roja de los gordos
    c.globalAlpha = 0.35 + Math.sin(P.t * 5) * 0.12; c.fillStyle = '#ff3348'; c.beginPath(); c.ellipse(e.x, e.y, e.r * 1.25, e.r * 0.5, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  }
  personaje(e.spr, { x: e.x, y: e.y, esc: e.escala * (e.jefe || e.elite ? 1 : 0.9), face: e.face, walk: e.walk + e.id, andando: e.congT <= 0, blanco: e.hitT / 0.12, rojo: e.elite || e.jefe, dorado: e.shiny });
  if ((e.elite && !e.jefe) && e.vida < e.vidaMax) barra(e.x, e.y + 8, 60, e.vida / e.vidaMax, '#ff4b5c');
  if (e.d.caduca && e.d.caduca - e.edad < 5) { c.globalAlpha = 0.9; otxt(c, Math.ceil(e.d.caduca - e.edad) + '', e.x, e.y - 50, 13, '#c4b5fd'); c.globalAlpha = 1; }
}
function jugador() {
  const j = P.jug, c = ctx, S = j.salto;
  let z = 0, ang = 0;
  if (S) { const k = S.t / S.dur; z = Math.sin(k * Math.PI) * 120; ang = k * Math.PI * 2; }
  if (j.muerto) { personaje(P.lider, { x: j.x, y: j.y, esc: 0.8, face: j.face, gris: true, alfa: Math.max(0, 1 - P.finT), ang: -1.2 }); return; }
  // el anillo dorado del líder
  c.globalAlpha = 0.9; c.strokeStyle = '#ffcb3d'; c.lineWidth = 2; c.setLineDash([5, 4]); c.lineDashOffset = -P.t * 16;
  c.beginPath(); c.ellipse(j.x, j.y + 1, 26, 11, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  if (P.armas.suricata) { const b = Math.sin(P.t * 3) * 3; personaje('meercat', { x: j.x - j.face * 30, y: j.y - 6, z: 30 + b, esc: 0.55, face: j.face, alfa: 0.9 }); }
  const parp = j.invulT > 0 && Math.floor(P.t * 20) % 2 === 0;
  personaje(P.lider, { x: j.x, y: j.y, z, esc: 0.8, face: j.face, walk: j.walk, andando: j.andando && !S, blanco: j.golpeT / 0.2, alfa: parp ? 0.45 : 1, ang: S ? ang : 0 });
  if (j.congT > 0) { c.globalAlpha = 0.55; c.fillStyle = '#bfe9ff'; c.strokeStyle = '#7dd3fc'; c.lineWidth = 2; c.beginPath(); rrPath(c, j.x - 24, j.y - 58, 48, 60, 8); c.fill(); c.stroke(); c.globalAlpha = 1; }
  barra(j.x, j.y + 10, 46, j.vida / j.vidaMax, j.vida / j.vidaMax < 0.3 ? '#ff4b5c' : '#5fe05a');
}
function barra(x, y, w, k, col) {
  const c = ctx; c.fillStyle = OL; c.beginPath(); rrPath(c, x - w / 2 - 2, y - 2, w + 4, 9, 4); c.fill();
  c.fillStyle = '#3a2b52'; c.fillRect(x - w / 2, y, w, 5); c.fillStyle = col; c.fillRect(x - w / 2, y, w * clamp(k, 0, 1), 5);
}
function proyectil(p) {
  const c = ctx;
  if (p.gen) return proyectilGenDibuja(p);
  if (p.tipo === 'zanahoria') {
    c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx));
    shape(c, poly(10, 0, -7, -4.5, -7, 4.5), '#ff8a1a', 1.6); line(c, [-7, -2, -12, -5], '#4fae3e', 2.2); line(c, [-7, 2, -12, 5], '#4fae3e', 2.2); c.restore();
  } else if (p.tipo === 'ardilla') {
    personaje('squirrel', { x: p.x, y: p.y, esc: 0.75, face: p.vx >= 0 ? 1 : -1, walk: p.walk, andando: true, alfa: Math.min(1, p.t * 5) });
  } else if (p.tipo === 'castor') {
    personaje('beaver', { x: p.x, y: p.y, esc: 0.8, face: p.face, walk: p.walk, andando: true });
    const r = 2 + Math.random() * 2; dot(c, p.x + p.face * 2.5, p.y - 19, r, '#ffd34d'); dot(c, p.x + p.face * 2.5, p.y - 19, r * 0.45, '#fff');
  } else if (p.tipo === 'bolsa') {
    c.globalAlpha = 0.25; c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(p.x, p.y, 9, 3.5, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    c.save(); c.translate(p.x, p.y - p.z - 8); c.rotate(p.k * 9); shape(c, el(0, 0, 9, 8), '#3b3d47'); line(c, [-3, -7, 0, -11, 3, -7], OL, 1.8); c.restore();
  }
}
function efecto(f) {
  const c = ctx, k = 1 - f.t / f.max;
  if (f.gen) return efectoGenDibuja(f);
  if (f.tipo === 'onda' || f.tipo === 'boom') {
    c.globalAlpha = (1 - k) * 0.85; c.strokeStyle = f.tipo === 'onda' ? '#fff6ea' : f.col; c.lineWidth = 6 * (1 - k) + 1;
    c.beginPath(); c.ellipse(f.x, f.y, f.r * (0.3 + k * 0.8), f.r * (0.3 + k * 0.8) * 0.75, 0, 0, Math.PI * 2); c.stroke();
    if (f.tipo === 'boom') { c.globalAlpha = (1 - k) * 0.6; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y - 8, f.r * 0.5 * (1 - k * 0.5), 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  } else if (f.tipo === 'zorro') {
    const a = k < 0.2 ? k / 0.2 : 1 - (k - 0.6) / 0.4;
    personaje('fox', { x: f.x, y: f.y, esc: 0.8, face: f.face, alfa: clamp(a, 0, 1) * 0.95, ang: k < 0.4 ? 0.3 : 0 });
    if (k < 0.5) { c.globalAlpha = 1 - k * 2; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(f.x + f.face * 22, f.y - 22, 20, -1.2, 1.2); c.stroke(); c.globalAlpha = 1; }
  } else if (f.tipo === 'cuerpo') {
    personaje(f.spr, { x: f.x, y: f.y, esc: f.escala * 0.9 * (1 - k * 0.3), face: f.face, blanco: 1, alfa: 1 - k, z: k * 10 });
  } else if (f.tipo === 'curaE') {
    c.globalAlpha = (1 - k) * 0.6; c.strokeStyle = '#7dff7a'; c.lineWidth = 2; c.beginPath(); c.ellipse(f.x, f.y, f.r * k, f.r * k * 0.7, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
  }
}

/* ---------- el marcador ---------- */
const ICONOS = {};
function iconoCarta(key, h) {
  const id = key + h; if (ICONOS[id]) return ICONOS[id];
  const K = Math.min(3, ESCALA * DPR * 1.5), c = document.createElement('canvas'); c.width = c.height = Math.round(h * K);
  const x = c.getContext('2d'); x.scale(K, K); drawVector(x, key, h / 2, h * 0.92, h * 0.82);
  return (ICONOS[id] = c);
}
function marcador() {
  const c = ctx;
  c.setTransform(ESCALA * DPR, 0, 0, ESCALA * DPR, 0, 0);
  // la barra de CAOS (experiencia)
  c.fillStyle = OL; c.fillRect(0, 0, VW, 22);
  const k = P.xp / P.xpSig, g = c.createLinearGradient(0, 0, VW, 0); g.addColorStop(0, '#7b22ff'); g.addColorStop(1, '#f3a6ff');
  c.fillStyle = '#2b1446'; c.fillRect(3, 3, VW - 6, 16); c.fillStyle = g; c.fillRect(3, 3, (VW - 6) * clamp(k, 0, 1), 16);
  otxt(c, tr('NIVEL') + ' ' + P.nivel, VW / 2, 12, 13, '#fff6ea');
  // el tiempo y las bajas
  const t = P.jefe ? Math.max(0, P.t - SV.duracion) : Math.max(0, SV.duracion - P.t), mm = Math.floor(t / 60), ss = Math.floor(t % 60);
  otxt(c, (P.jefe ? '+' : '') + mm + ':' + String(ss).padStart(2, '0'), VW / 2, 50, 30, P.jefe || t < 30 ? '#ff7a7a' : '#fff6ea');
  ICONO.dibuja(c, 'calavera', VW / 2 - 8 - c.measureText(fmt(P.kills)).width / 2, 76, 18); otxt(c, fmt(P.kills), VW / 2 + 10, 76, 15, '#fff6ea');
  // las armas y las mejoras que llevas
  let x = 10;
  for (const k2 in P.armas) { hueco(x, 68, iconoCarta(ARMAS[k2].carta, 34), P.armas[k2], k2 === 'chaos'); x += 38; }
  x = 10; for (const k2 in P.pasivas) { c.fillStyle = 'rgba(20,10,34,.7)'; c.beginPath(); rrPath(c, x, 112, 34, 28, 6); c.fill(); ICONO.dibuja(c, PASIVAS[k2].icono, x + 17, 126, 26); pips(x, 142, P.pasivas[k2]); x += 38; }
  MEC_DIBUJO.marcador(c);
  // la vida del jefe
  if (P.jefe && !P.jefe.muerto) {
    const J = P.jefe, w = 380, bx = (VW - w) / 2, by = 156;
    c.fillStyle = OL; c.beginPath(); rrPath(c, bx - 4, by - 4, w + 8, 22, 8); c.fill();
    c.fillStyle = '#3a2b52'; c.fillRect(bx, by, w, 14); c.fillStyle = '#ff3348'; c.fillRect(bx, by, w * J.vida / J.vidaMax, 14);
    otxt(c, 'SURVIVALBOT', VW / 2, by + 8, 13, '#fff6ea');
  }
  // el chat
  let cy = VH - 150;
  for (const m of P.chat) {
    const a = m.t > 7.5 ? 1 - (m.t - 7.5) / 1.5 : 1; c.globalAlpha = a * 0.92;
    c.font = '700 13px "Baloo 2", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const n = m.quien + ': ', wn = c.measureText(n).width, txt = m.txt.length > 46 ? m.txt.slice(0, 45) + '…' : m.txt, wt = c.measureText(txt).width;
    c.fillStyle = 'rgba(20,10,34,.6)'; c.beginPath(); rrPath(c, 8, cy - 11, wn + wt + 14, 22, 8); c.fill();
    c.fillStyle = m.col; c.fillText(n, 15, cy + 1); c.fillStyle = '#fff6ea'; c.fillText(txt, 15 + wn, cy + 1); cy += 25;
  }
  c.globalAlpha = 1;
  // el aviso grande del centro
  if (P.aviso) {
    const A = P.aviso, e = Math.min(1, A.t * 5), s = A.t > A.max - 0.4 ? (A.max - A.t) / 0.4 : 1;
    c.globalAlpha = s; otxt(c, A.titulo, VW / 2, 250, 30 * (0.7 + 0.3 * e), '#ffcb3d');
    if (A.sub) { c.font = '800 15px "Baloo 2", sans-serif'; otxt(c, A.sub, VW / 2, 284, 15, '#fff6ea'); }
    c.globalAlpha = 1;
  }
  // el mando de la pantalla táctil
  if (TACTIL.activo) {
    c.globalAlpha = 0.35; c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(TACTIL.ox, TACTIL.oy, 56, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.8; c.fillStyle = '#ffb347'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(TACTIL.ox + MANDO.x * 56, TACTIL.oy + MANDO.y * 56, 24, 0, Math.PI * 2); c.fill(); c.stroke(); c.globalAlpha = 1;
  }
}
function hueco(x, y, img, nv, lider) {
  const c = ctx; c.fillStyle = lider ? 'rgba(255,203,61,.35)' : 'rgba(20,10,34,.7)'; c.beginPath(); rrPath(c, x, y, 34, 34, 7); c.fill();
  c.drawImage(img, x, y, 34, 34); pips(x, y + 36, nv);
}
function pips(x, y, nv) { for (let i = 0; i < SV.nivelMax; i++) { ctx.fillStyle = i < nv ? '#ffcb3d' : 'rgba(255,255,255,.25)'; ctx.fillRect(x + 2 + i * 6.4, y, 5, 3); } }

;
// Fans of Survivors · El dibujo de las mecánicas nuevas (js/mecanicas.js): altares, fuentes y cofres con candado en el suelo,
// la franja de aviso de las embestidas de los mini jefes, las flechas en el borde hacia los sitios y los poderes activos.
// Todo dibujado con formas (contorno grueso y colores de la serie) e iconos pintados; nada de emojis.
'use strict';

const MEC_DIBUJO = (() => {
  const COL = { altar: '#e879f9', fuente: '#7dd3fc', candado: '#ffcb3d' };
  const ICO = { altar: 'estrella', fuente: 'cura', candado: 'moneda' };
  const ICO_PODER = { dano: 'puno', vel: 'cafe', iman: 'iman', recarga: 'reflejos' };

  function altar(c, s) {
    shape(c, rr(s.x - 18, s.y - 34, 36, 34, 5), '#8a5cff');
    shape(c, rr(s.x - 24, s.y - 40, 48, 10, 4), '#b48cff');
    c.globalAlpha = 0.6 + Math.sin(P.t * 5) * 0.3; ICONO.dibuja(c, 'estrella', s.x, s.y - 58, 26, 0, 1, COL.altar); c.globalAlpha = 1;
  }
  function fuente(c, s) {
    const k = s.queda / Math.max(1, MECANICAS.sitios.fuente.capacidad * P.jug.vidaMax);
    shape(c, el(s.x, s.y - 6, 30, 14), '#cdd6e6');
    c.fillStyle = 'rgba(125,211,252,' + (0.3 + 0.6 * k) + ')'; c.beginPath(); c.ellipse(s.x, s.y - 8, 24 * k + 4, 9 * k + 2, 0, 0, Math.PI * 2); c.fill();
    if (k > 0.05) particulas(s.x + rand(-10, 10), s.y - 14, 1, '#bfe9ff', 40, 3, 0.4);
  }
  function candado(c, s) {
    shape(c, rr(s.x - 18, s.y - 26, 36, 24, 4), '#c06a1a'); shape(c, rr(s.x - 19, s.y - 32, 38, 10, 4), '#e08a2a');
    c.lineWidth = 4; c.strokeStyle = OL; c.beginPath(); c.arc(s.x, s.y - 18, 6, Math.PI, 0); c.stroke();
    shape(c, rr(s.x - 7, s.y - 18, 14, 11, 2), '#cdd6e6');
    if (s.prog > 0) {   // el anillo de progreso
      c.lineWidth = 5; c.strokeStyle = OL; c.beginPath(); c.arc(s.x, s.y - 16, 30, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 3; c.strokeStyle = COL.candado; c.beginPath(); c.arc(s.x, s.y - 16, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.prog); c.stroke();
    }
  }
  const FORMAS = { altar, fuente, candado };
  // en el suelo: el círculo de cada sitio y su dibujo (se llama dentro de la cámara)
  function suelo(c) {
    const R = MECANICAS.sitios.radio;
    for (const s of MEC.sitiosVivos()) {
      const parpadeo = s.t < 8 ? 0.5 + 0.5 * Math.sin(P.t * 10) : 1;
      c.globalAlpha = 0.28 * parpadeo; c.fillStyle = COL[s.tipo]; c.beginPath(); c.ellipse(s.x, s.y, R, R * 0.8, 0, 0, Math.PI * 2); c.fill();
      c.globalAlpha = parpadeo; c.strokeStyle = COL[s.tipo]; c.lineWidth = 2; c.setLineDash([8, 6]); c.lineDashOffset = -P.t * 18; c.stroke(); c.setLineDash([]);
      FORMAS[s.tipo](c, s); c.globalAlpha = 1;
    }
    for (const e of P.enemigos) if (e.emb && e.emb.fase === 'aviso') franja(c, e);
  }
  // la franja roja que avisa de por dónde va a cargar un mini jefe
  function franja(c, e) {
    const E = e.emb, A = MECANICAS.jefes, k = 1 - E.t / A.embestidaAviso, ang = Math.atan2(E.dy, E.dx), w = A.embestidaAncho;
    c.save(); c.translate(e.x, e.y); c.rotate(ang);
    c.globalAlpha = 0.25; c.fillStyle = '#ff4b5c'; c.fillRect(0, -w / 2, E.largo, w);
    c.globalAlpha = 0.55; c.fillRect(0, -w / 2, E.largo * k, w);
    c.globalAlpha = 1; c.strokeStyle = '#ff4b5c'; c.lineWidth = 2; c.strokeRect(0, -w / 2, E.largo, w); c.restore();
  }
  // en la pantalla: flechas en el borde hacia los sitios que no se ven, y los poderes de altar activos
  function marcador(c) {
    const m = 26;
    for (const s of MEC.sitiosVivos()) {
      const dx = s.x - P.cam.x, dy = s.y - P.cam.y;
      if (Math.abs(dx) < VW / 2 - 10 && Math.abs(dy) < VH / 2 - 10) continue;
      const k = Math.min((VW / 2 - m) / Math.abs(dx || 1), (VH / 2 - m - 40) / Math.abs(dy || 1)), x = VW / 2 + dx * k, y = VH / 2 + dy * k, a = Math.atan2(dy, dx);
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = COL[s.tipo]; c.strokeStyle = OL; c.lineWidth = 3;
      c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-8, 10); c.closePath(); c.fill(); c.stroke(); c.restore();
      ICONO.dibuja(c, ICO[s.tipo], x - Math.cos(a) * 22, y - Math.sin(a) * 22, 22, 0, 1, COL[s.tipo]);
    }
    let x = VW - 44;
    const B = MEC.buffs();
    for (const p in B) {
      if (B[p] <= 0) continue;
      c.fillStyle = 'rgba(20,10,34,.7)'; c.beginPath(); rrPath(c, x, 112, 34, 34, 6); c.fill();
      ICONO.dibuja(c, ICO_PODER[p], x + 17, 126, 24); otxt(c, String(Math.ceil(B[p])), x + 17, 142, 11, '#e879f9'); x -= 38;
    }
  }
  return Object.freeze({ suelo, marcador });
})();

;
// Fans of Survivors · Menús de este juego: el menú principal, sus opciones y lo que los sistemas comunes le preguntan.
// La cartera, la colección, el inventario, la biblioteca, el gashapón, la tienda y las horas extra son comunes: core/js/sistema/.
'use strict';
let VISTA = 'menu';   // 'menu' o 'juego'
const enPartida = () => VISTA === 'juego';
function goHome() { showMenu(); }
// al abrir una pantalla de menú se esconde lo de la partida
hook('pantalla', () => { VISTA = 'menu'; $('#hud').hidden = true; });
hook('insignias', () => { $('#news-badge').hidden = !novedadesPendientes(); });
// aquí el equipo es para el líder de la facción con la que juegas, que es tu personaje
hook('gacha.textos', () => { if (gachaTab === 'eq') $('#gacha-sub').textContent = 'Equipo freak para tu líder: arma, cabeza y accesorio. Mejora al líder de cada facción y a todas sus armas. Cada objeto sale con su propia calidad.'; });
function openColl() { updateWallets(); show('scr-coll'); buildColl(); $('#coll-list').scrollTop = 0; }

// al volver al menú principal, de una en una: cómo te llamas (la primera vez), las novedades si hay versión nueva y el premio diario
function titlePopups() { if ($('#scr-title').hidden || !$('#scr-news').hidden) return; if (retosPopups()) return; if (novedadesPendientes()) { openNews(); return; } retosLogin(); }

/* ---------- menú principal ---------- */
function showMenu() {
  P = null; VISTA = 'menu'; show('scr-title'); updateWallets(); pintaRecord(); pintaFaccion(); titlePopups();
  try { dibujaPortada(); } catch (e) { /* la portada sale aunque falle el dibujo */ }
}
function pintaRecord() {
  const S = SAVE.stats || {};
  $('#rec-line').innerHTML = S.best_t ? `Tu récord: <b>${mmss(S.best_t)}</b> · ${fmt(S.best_k || 0)} robots · nivel ${S.best_n || 1}${S.win ? ` · ${ICONO.html('corona', 'ico-txt')} x${S.win}` : ''}` : 'Aguanta 10 minutos y despide a SurvivalBot.';
}
// la portada: tu líder y dos de sus cartas, rodeados de becarios
function dibujaPortada() {
  const c = $('#title-art'), LW = 420, LH = 200, R2 = 3; c.width = LW * R2; c.height = LH * R2;
  const x = c.getContext('2d'); x.setTransform(R2, 0, 0, R2, 0, 0); x.lineJoin = 'round'; x.clearRect(0, 0, LW, LH);
  const fac = facNow(), F = FACTIONS[fac], TH = THEMES[fac] || THEMES.animales;
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(210, 190, 192, 16, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(210, 180, 178, 24, 0, 0, Math.PI * 2); x.fillStyle = TH.title[0]; x.fill(); x.lineWidth = 3; x.strokeStyle = OL; x.stroke();
  x.beginPath(); x.ellipse(210, 175, 152, 13, 0, 0, Math.PI * 2); x.fillStyle = TH.title[1]; x.fill();
  drawVector(x, 'becario', 52, 182, 40, 1); drawVector(x, 'starbot', 360, 160, 50, -1); drawVector(x, 'becario', 380, 188, 38, -1); drawVector(x, 'descargabot', 300, 190, 40, -1);
  drawVector(x, F.units[0], 110, 188, 44, 1); drawVector(x, F.units[1], 152, 194, 40, 1); drawVector(x, F.leader, 220, 186, 130, 1);
}

/* =========================================================
   OPCIONES de este juego (la música del menú, la versión e instalar son comunes: core/js/sistema/opciones.js)
   ========================================================= */
const optOn = k => SAVE[k] !== false;   // números de daño, temblor y chat vienen activados
// las barras Efectos y Música son de core (OPCIONES.sonido); subir los efectos con el sonido silenciado lo reactiva
function pintaSonido() {
  $('#opt-sonido').replaceChildren(OPCIONES.sonido({
    efectos: [() => (SAVE.vol == null ? 1 : SAVE.vol), v => { SAVE.vol = v; if (v > 0 && SAVE.muted) { SAVE.muted = false; soundBtns(); } applyVolume(); saveGame(); }],
    musica: [() => (SAVE.mus == null ? 0.5 : SAVE.mus), v => { SAVE.mus = v; applyVolume(); saveGame(); }],
  }));
}
function openOptions() {
  show('scr-options'); updateWallets();
  pintaSonido();
  optButtons(); $('#save-code').value = '';
}
function optButtons() {
  optComunes();
  $('#btn-nums').textContent = optOn('nums') ? 'SÍ' : 'NO'; $('#btn-shake').textContent = optOn('shake') ? 'SÍ' : 'NO'; $('#btn-chat').textContent = optOn('chat') ? 'SÍ' : 'NO';
  botonPruebas($('#btn-test'));
}
$('#btn-opts').onclick = () => { play('select'); openOptions(); };
$('#btn-bib').onclick = () => { play('select'); updateWallets(); openBib(); };
$('#btn-nums').onclick = () => { SAVE.nums = !optOn('nums'); saveGame(); play('select'); optButtons(); };
$('#btn-shake').onclick = () => { SAVE.shake = !optOn('shake'); saveGame(); play('select'); optButtons(); };
$('#btn-chat').onclick = () => { SAVE.chat = !optOn('chat'); saveGame(); play('select'); optButtons(); };
// modo pruebas: es común (core/js/sistema/pruebas.js); este juego no tiene nada propio que añadir
$('#btn-test').onclick = () => pruebasClic(optButtons);
// pasar el progreso a otro móvil o PC con un código
const saveCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(SAVE))));
$('#btn-export').onclick = () => {
  stat('export', 1);
  const code = saveCode(), ta = $('#save-code'); ta.value = code; ta.select(); play('select');
  const done = ok => toast(ok ? 'Código copiado. Pégalo en el otro dispositivo.' : 'Copia a mano el código de la caja', ok);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => done(true), () => done(false)); else done(false);
};
$('#btn-import').onclick = () => {
  let o = null; try { o = JSON.parse(decodeURIComponent(escape(atob($('#save-code').value.trim())))); } catch (e) { /* código mal copiado */ }
  if (!o || o.v !== 1 || typeof o.units !== 'object') { play('deny'); toast('Ese código no vale. Cópialo entero desde el otro dispositivo y pégalo en la caja.'); return; }
  confirmBox('¿CARGAR ESE PROGRESO?', 'Se cambia todo tu progreso de este navegador por el del código.<small>No se puede deshacer.</small>', 'CARGAR', () => { SAVE = metaDefaults(o); saveGame(); location.reload(); });
};
$('#btn-reset').onclick = () => confirmBox('¿EMPEZAR DE CERO?', 'Se borra <b>todo</b>: récords, oro, gemas, niveles y objetos.<small>No se puede deshacer.</small>', 'BORRAR', () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* sin almacenamiento */ } location.reload(); });
$('#btn-howto').onclick = () => { play('select'); stat('howto', 1); show('scr-howto'); };
$('#btn-howto-ok').onclick = () => { play('select'); showMenu(); };
// los botones de sonido (en la pausa)
const soundBtns = () => { for (const b of document.querySelectorAll('.btn-sound')) { b.replaceChildren(ICONO.elemento(SAVE.muted ? 'silencio' : 'altavoz', 'ico-txt')); b.setAttribute('aria-label', SAVE.muted ? 'Activar sonido' : 'Silenciar sonido'); } };
for (const b of document.querySelectorAll('.btn-sound')) b.onclick = () => { SAVE.muted = !SAVE.muted; if (SAVE.muted) stat('mute', 1); audioInit(); applyVolume(); saveGame(); soundBtns(); };

;
// Fans of Survivors · Elegir la facción con la que juegas: el botón del menú principal y la lista para elegir.
// Qué hace falta para abrir cada una (DESBLOQUEO) y las armas de cada una: datos-facciones.js y datos-facciones-2.js.
'use strict';

// el botón de debajo de JUGAR y la frase de la portada
function pintaFaccion() {
  const f = facNow(), F = FACTIONS[f];
  $('#btn-fac-nom').textContent = F.name;
  $('#tagline').innerHTML = `<b>${CFG.cards[F.leader].name}</b> contra <i>toda la plantilla de Microblizz</i>`;
}
const faltanMin = f => Math.max(0, DESBLOQUEO[f] - minutosTotales());
function abrirFacciones() {
  const sel = facNow();
  const html = FAC_JUGABLES.map(f => {
    const F = FACTIONS[f], ok = isUnlocked(f);
    const info = ok ? `Empiezas con ${ARMAS[ARMA_INICIAL[f]].nombre}` : `Bloqueada: aguanta ${DESBLOQUEO[f]} minutos en total (llevas ${Math.min(minutosTotales(), DESBLOQUEO[f])})`;
    return `<button class="pick-opt unit" data-id="${f}" aria-pressed="${f === sel}" style="--rc:${FAC_COLOR[f]};${ok ? '' : 'opacity:.55;filter:grayscale(.7)'}"><canvas data-art="${F.leader}"></canvas><span><span class="inv-top"><b class="ol">${F.name}</b></span><span class="pk-desc">${info}</span></span></button>`;
  }).join('');
  openList('Elige tu facción', html, f => {
    if (!isUnlocked(f)) { play('deny'); toast(`Aguanta ${faltanMin(f)} minutos más para abrir ${FACTIONS[f].name}.`); return; }
    SAVE.fac = f; collFac = f; saveGame(); play('select'); pintaFaccion();
    try { dibujaPortada(); } catch (e) { /* la portada sale aunque falle el dibujo */ }
  });
}
$('#btn-fac').onclick = () => { play('select'); abrirFacciones(); };

;
// Fans Of · RETOS (1/2): misiones diarias y semanales y premio diario (los pases están en pases.js). Los logros, el nombre, el perfil y los botones están en retos-pantallas.js
// Es el SISTEMA común: el código de js/09-menus.js, js/11-logros.js y js/20b-perfil.js de Fans of Rumble, con su mismo aspecto.
// Los DATOS son de cada juego. Antes de este archivo, el juego define en su js/retos.js:
//   RETOS.diarias y RETOS.semanales   las misiones que pueden salir: { id, txt, goal, ev }
//   RETOS.logros(fam, veces)          sus logros, llamando a fam(…) por cada familia
//   RETOS.perfil()                    lo que enseña el perfil: { sub: 'texto bajo el nombre', chip: 'el del botón del menú (si es otro)',
//                                     celdas: [[título, valor, nota], …] }  (celdaLogros() y celdaRacha() dan las dos casillas comunes)
// Opcionales, para lo que solo tiene un juego:
//   RETOS.categorias                  las pestañas de logros, si no son las de siempre
//   RETOS.noCuenta()                  true mientras lo que pasa no debe contar (una sala de pruebas)
//   RETOS.antesDeRevisar()            algo que hacer antes de repasar los logros (convertir una partida guardada antigua)
//   RETOS.trasMisiones(lista)         algo que añadir bajo las misiones diarias · RETOS.trasSemanales(lista): lo mismo bajo las semanales
//   RETOS.fijas / RETOS.fijasSemana   misiones que salen siempre las primeras (del día / de la semana); no entran en el sorteo
//   RETOS.diariasN / RETOS.semanalesN cuántas misiones hay en total (fijas incluidas); por defecto, 4 y 4
// Cada misión puede llevar además: tit (título, va encima de txt, que pasa a ser la descripción), r: [oro, gemas, pase] (premio propio)
// y alCobrar: 'evento' (al cobrarla, avisa de ese evento; así una semanal puede contar las veces que se cobra una diaria).
//   RETOS.avatares()                  qué líderes se pueden elegir de avatar · RETOS.nombre = { primera, cambio }: los textos de «¿cómo te llamas?»
//   RETOS.trasNombre()                qué hacer después de elegir nombre (por defecto, lo que toque enseñar en el menú)
// y avisa de lo que pasa en la partida con missionEvent('ganar', 1) o stat('lo-que-sea', 1).
'use strict';
/* =========================================================
   MISIONES (cuatro diarias y cuatro semanales, las mismas para todo el mundo cada día)
   ========================================================= */
const MISSIONS = RETOS.diarias, WEEKLY = RETOS.semanales, FIJAS = RETOS.fijas || [], FIJAS_W = RETOS.fijasSemana || [], DAILY_N = RETOS.diariasN || 4, WEEKLY_N = RETOS.semanalesN || 4;
const ECON_W = { gold: 300, gems: 10 };   // lo que da cada misión semanal
function weekStr() { const d = new Date(), back = (d.getDay() + 6) % 7, m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`; }
const seedOf = str => { let h = 7; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const mDef = (m, weekly) => (weekly ? [...FIJAS_W, ...WEEKLY] : [...FIJAS, ...MISSIONS]).find(x => x.id === m.id);
const mFija = (m, weekly) => (weekly ? FIJAS_W : FIJAS).some(f => f.id === m.id);   // las fijas no se cambian con anuncio
const mText = (m, M) => M.txt.replace('{F}', m.fac ? FACTIONS[m.fac].name : '');
function ensureDaily() {
  const day = todayStr(); if (SAVE.daily && SAVE.daily.day === day && SAVE.daily.list.length === DAILY_N && SAVE.daily.list.every(m => mDef(m))) return;
  const R = mulberry32(seedOf(day)), pool = MISSIONS.slice(), list = FIJAS.slice();
  while (list.length < DAILY_N) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  const facs = FACTION_ORDER.filter(isUnlocked);
  SAVE.daily = { day, list: list.map(m => ({ id: m.id, prog: 0, claimed: false, fac: m.ev === 'facwin' ? facs[Math.floor(R() * facs.length)] : undefined })) }; saveGame();
}
function ensureWeekly() {
  const wk = weekStr();
  if (SAVE.weekly && SAVE.weekly.week === wk && SAVE.weekly.list.every(m => mDef(m, true))) {
    // una fija nueva a mitad de semana se añade delante sin volver a sortear (así no se pierde lo que llevas)
    const L = SAVE.weekly.list, falta = FIJAS_W.filter(f => !L.some(m => m.id === f.id));
    if (falta.length) L.unshift(...falta.map(f => ({ id: f.id, prog: 0, claimed: false })));
    // si ahora hay más semanales que cuando se sorteó la semana, se añaden las que faltan (las que ya tenías siguen igual)
    if (L.length < WEEKLY_N) { const R = mulberry32(seedOf('w+' + wk)), pool = WEEKLY.filter(x => !L.some(m => m.id === x.id)); while (L.length < WEEKLY_N && pool.length) L.push({ id: pool.splice(Math.floor(R() * pool.length), 1)[0].id, prog: 0, claimed: false }); }
    if (falta.length || L.length !== SAVE.weekly._n) { SAVE.weekly._n = L.length; saveGame(); }
    return;
  }
  const R = mulberry32(seedOf('w' + wk)), pool = WEEKLY.slice(), list = FIJAS_W.slice();
  while (list.length < WEEKLY_N) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  SAVE.weekly = { week: wk, _n: list.length, list: list.map(m => ({ id: m.id, prog: 0, claimed: false })) }; saveGame();
}
// algo ha pasado: cuenta para las estadísticas (logros) y para las misiones de hoy y de esta semana
function missionEvent(ev, n, fac) {
  if (!n) return;
  stat(ev, n);
  ensureDaily(); ensureWeekly();
  for (const m of SAVE.daily.list) { const M = mDef(m); if (M && M.ev === ev && !m.claimed && (!m.fac || m.fac === fac)) m.prog = Math.min(M.goal, m.prog + n); }
  for (const m of SAVE.weekly.list) { const M = mDef(m, true); if (M && M.ev === ev && !m.claimed) m.prog = Math.min(M.goal, m.prog + n); }
}
let missionTab = 'd';
function untilStr(weekly) {
  const now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (weekly ? 7 - (now.getDay() + 6) % 7 : 1));
  const h = Math.max(1, Math.ceil((d - now) / 3600000));
  return h >= 48 ? `${Math.floor(h / 24)} días` : h >= 24 ? '1 día y ' + (h - 24) + ' h' : h + ' h';
}
function buildMissions() {
  ensureDaily(); ensureWeekly();
  const W = missionTab === 'w', L = W ? SAVE.weekly.list : SAVE.daily.list;
  for (const b of document.querySelectorAll('[data-mt]')) b.setAttribute('aria-pressed', String(b.dataset.mt === missionTab));
  achScan(); const nA = achReady(); $('[data-mt="a"]').textContent = nA ? `Logros (${nA})` : 'Logros';
  $('#ach-bar').hidden = missionTab !== 'a';
  if (missionTab === 'a') { buildAchs(); return; }
  $('#mission-sub').textContent = W ? `${WEEKLY_N} misiones grandes cada semana. Cada una da ${ECON_W.gold} de oro, ${ECON_W.gems} gemas y ${PASS.xpWeekly} puntos de pase. Se renuevan en ${untilStr(true)}.` : ECON.mission[1] > 0 ? `${DAILY_N} misiones nuevas cada día. Cada una da ${ECON.mission[0]} de oro, ${ECON.mission[1]} gemas y ${PASS.xpDaily} puntos de pase. Se renuevan en ${untilStr(false)}.` : `${DAILY_N} misiones nuevas cada día. Cada una da ${ECON.mission[0]} de oro y ${PASS.xpDaily} puntos de pase. Se renuevan en ${untilStr(false)}.`;
  const rw = W ? [ECON_W.gold, ECON_W.gems, PASS.xpWeekly] : [ECON.mission[0], ECON.mission[1], PASS.xpDaily];
  $('#mission-list').innerHTML = L.map((m, i) => {
    const M = mDef(m, W), done = m.prog >= M.goal, RR = M.r || rw;
    return `<div class="mission${m.claimed ? ' done' : ''}${mFija(m, W) ? ' fija' : ''}"><div>${M.tit ? `<b>${M.tit}</b><span class="ach-txt">${mText(m, M)}</span>` : `<b>${mText(m, M)}</b>`}<div class="xpbar"><i style="width:${(m.prog / M.goal) * 100}%"></i><span>${fmt(m.prog)} / ${fmt(M.goal)}</span></div></div><button class="btn-up" data-claim="${i}" ${done && !m.claimed ? '' : 'disabled'}>${m.claimed ? 'HECHA' : 'COBRAR'}<small>${COIN_SVG}${RR[0]}${RR[1] > 0 ? ` ${GEM_SVG}${RR[1]}` : ''}</small><small>+${RR[2]} pase</small></button></div>`;
  }).join('');
  if (!W && RETOS.trasMisiones) RETOS.trasMisiones(L);
  if (W && RETOS.trasSemanales) RETOS.trasSemanales(L);
  for (const b of document.querySelectorAll('[data-claim]')) b.onclick = () => {
    const m = L[+b.dataset.claim], Mx = mDef(m, W); if (m.claimed || m.prog < Mx.goal) return;
    const RR = Mx.r || rw;
    m.claimed = true; ECO.ganar('mision', { gold: RR[0], gems: RR[1] }, { tipo: 'mision', periodo: W ? 'w' : 'd', id: m.id });
    const up = addPassXp(RR[2]); if (!W) missionEvent('dailydone', 1); else stat('weekdone', 1);
    if (Mx.alCobrar) missionEvent(Mx.alCobrar, 1);
    saveGame(); play('crown'); updateWallets(); buildMissions();
    toast(up ? `¡Pase de batalla: nivel ${passLevel()}!` : `+${RR[2]} puntos de pase`);
  };
}
function openMissions(tab) { if (tab) missionTab = tab; updateWallets(); show('scr-missions'); buildMissions(); $('#mission-list').scrollTop = 0; }


/* =========================================================
   LOGROS: familias por niveles (I, II, III…). Cada nivel es un logro y da gemas una sola vez.
   ========================================================= */
const ACH_CATS = RETOS.categorias || [['all', 'Todos'], ['b', 'Batallas'], ['f', 'Facciones'], ['c', 'Cartas'], ['k', 'Campaña'], ['e', 'Enemigos'], ['g', 'Gashapón'], ['d', 'Constancia'], ['s', 'Secretos']];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const ACHF = [];
// id, categoría, de dónde sale el progreso (una estadística o una función), metas, gemas de cada meta,
// nombre (o uno por nivel), texto de la meta, broma y pista (logros secretos)
function fam(id, cat, src, goals, gems, name, txt, joke, hint) {
  const f = { id, cat, goals, gems: gems.map(g => Math.max(1, Math.round(g * (ECON.logrosGemas == null ? 1 : ECON.logrosGemas)))), txt, joke, hint };   // ECON.logrosGemas (ajustes.js): la fracción que dan de verdad
  if (typeof src === 'function') f.prog = src; else f.ev = src;
  if (Array.isArray(name)) f.names = name; else f.name = name;
  ACHF.push(f); return f;
}
const veces = (g, uno, varias) => (g === 1 ? uno : varias.replace('{n}', fmt(g)));
RETOS.logros(fam, veces);   // los logros de este juego
const achName = (f, i) => (f.names ? f.names[i] : f.goals.length > 1 ? `${f.name} ${ROMAN[i]}` : f.name);
const achJoke = (f, i) => (typeof f.joke === 'function' ? f.joke(f.goals[i]) : Array.isArray(f.joke) ? f.joke[i] : f.joke || '');
const achProgF = f => (f.prog ? f.prog() : SAVE.stats[f.ev] || 0);
const popc = b => { let n = 0; while (b) { n += b & 1; b >>>= 1; } return n; };
let achNew = 0, achNewName = '', achT = 0, achScanT = 0;
// apunta una estadística (lo que cuentan los logros). Los logros se revisan un momento después, todos de una vez
function stat(ev, n) { if (!n || (RETOS.noCuenta && RETOS.noCuenta())) return; SAVE.stats[ev] = (SAVE.stats[ev] || 0) + n; achSoon(); }
function achSoon() { if (!achScanT) achScanT = setTimeout(() => { achScanT = 0; achScan(); }, 0); }
function achScan() {   // marca los niveles conseguidos (se quedan aunque luego bajes) y avisa con un solo mensaje
  if (RETOS.antesDeRevisar) RETOS.antesDeRevisar();
  for (const f of ACHF) {
    const p = achProgF(f), R0 = SAVE.achR[f.id] || 0; let R = R0;
    for (let i = 0; i < f.goals.length; i++) if (p >= f.goals[i]) R |= 1 << i;
    if (R === R0) continue;
    SAVE.achR[f.id] = R; const nw = R & ~R0 & ~(SAVE.achC[f.id] || 0);
    for (let i = 0; i < f.goals.length; i++) if (nw & (1 << i)) { achNew++; achNewName = achName(f, i); }
  }
  if (achNew && !achT) achT = setTimeout(achToast, 700);
}
function achToast() {
  achT = 0; if (!achNew) return;
  const n = achNew; achNew = 0;
  if (!$('#scr-missions').hidden && missionTab === 'a') { buildMissions(); return; }   // ya los estás viendo
  toast(n > 1 ? `¡${fmt(n)} logros nuevos! Cóbralos en Misiones` : `¡Logro: ${achNewName}! Cóbralo en Misiones`, true); play('crown');
  if (!$('#scr-title').hidden) updateBadges();
}
const achReady = () => { let r = 0; if (!SAVE.achR) return 0; for (const f of ACHF) r += popc((SAVE.achR[f.id] || 0) & ~(SAVE.achC[f.id] || 0)); return r; };
function achTotals() {
  const T = { n: 0, g: 0, N: 0, Gt: 0, ready: 0, rg: 0 };
  const AC0 = SAVE.achC || {}, AR0 = SAVE.achR || {};   // una partida guardada antigua puede no tenerlos todavía
  for (const f of ACHF) { const C = AC0[f.id] || 0, R = AR0[f.id] || 0; f.goals.forEach((x, i) => { T.N++; T.Gt += f.gems[i]; if (C & (1 << i)) { T.n++; T.g += f.gems[i]; } else if (R & (1 << i)) { T.ready++; T.rg += f.gems[i]; } }); }
  return T;
}
function achClaim(list) {   // cobra todos los niveles conseguidos de estas familias
  let n = 0, g = 0, last = ''; const claves = [];
  for (const f of list) {
    const C = SAVE.achC[f.id] || 0, R = SAVE.achR[f.id] || 0, nw = R & ~C; if (!nw) continue;
    f.goals.forEach((x, i) => { if (nw & (1 << i)) { n++; g += f.gems[i]; last = achName(f, i); claves.push(f.id + ':' + i); } }); SAVE.achC[f.id] = C | R;
  }
  if (!n) return 0;
  ECO.ganar('premio', { gems: g }, { tipo: 'logros', claves }); saveGame(); play('crown'); updateWallets(); updateBadges(); buildMissions();
  toast(n > 1 ? `+${fmt(g)} gemas por ${fmt(n)} logros` : `+${fmt(g)} gemas por «${last}»`, true);
  return g;
}
let achCat = 'all';
function achRowData(f) {
  const C = SAVE.achC[f.id] || 0, R = SAVE.achR[f.id] || 0, n = f.goals.length;
  let ready = 0, gems = 0, cur = -1, nc = 0;
  for (let i = 0; i < n; i++) { if (C & (1 << i)) nc++; else { if (cur < 0) cur = i; if (R & (1 << i)) { ready++; gems += f.gems[i]; } } }
  const i = cur < 0 ? n - 1 : cur, p = achProgF(f);
  return { f, p, i, ready, gems, nc, n, done: cur < 0, hidden: !!f.hint && !R, lk: !!f.fac && !isUnlocked(f.fac), fr: cur < 0 ? 2 : Math.min(1, p / f.goals[i]) };
}

;
// Fans Of · PASES: el pase de temporada (todos los juegos) y el pase PvP (solo el juego que lo trae). Cada uno con dos pistas:
// la gratis y la de pago (de prueba: no cobra nada). Va después de core/js/retos.js.
// Los DATOS son de cada juego (opcionales; sin ellos sale el pase de siempre, de 30 niveles):
//   RETOS.pase    = { id, name, levels, xpPer, eur, gemas, xpWin, xpLose, xpDaily, xpWeekly, fin: 'AAAA-MM-DD', capitulos: [{ hasta, tit, txt }], premio(pista, nivel) }
//   RETOS.pasePvp = lo mismo para el PvP (sus puntos solo llegan de partidas PvP en línea).
// gemas: lo que cuesta la pista de pago con las dos monedas (PLAN-MONEDAS.md: el pase se paga en moneda comprada; eur queda para la tienda con dinero real).
// id: cambia en cada temporada; con un id nuevo todos empiezan de cero y la pista de pago se vuelve a comprar (el servidor lleva lo mismo).
// Un premio es { gold } | { gems } | { tickets } | { item } | { marco } | { titulo } (estos dos van al armario: core/js/armario.js).
'use strict';
const PASS = Object.assign({ name: 'Temporada 1: La Gran Compra', sub: 'Dura hasta que Microblizz la cierre', levels: 30, xpPer: 400, eur: 4.99, gemas: 500, xpWin: 100, xpLose: 40, xpDaily: 60, xpWeekly: 250 }, RETOS.pase || {});
const PASS_Q = 0.9;   // los objetos del pase salen siempre con calidad Excelente
const PASS_PVP = RETOS.pasePvp ? Object.assign({ name: 'Pase PvP', levels: 30, xpPer: 300, eur: 2.99, gemas: 300, xpWin: 100, xpLose: 40 }, RETOS.pasePvp) : null;
// t: el de temporada · p: el de PvP. k: dónde se guarda · ev: el evento con el que el servidor comprueba el cobro
const PASES = { t: { C: PASS, k: 'pass', ev: 'pase', compra: 'compra-pase', evCompra: 'pase-premium', pago: 'EJECUTIVO', nombrePago: 'Pase Ejecutivo', corto: 'Ejecutivo', clase: 'pt-t' } };
if (PASS_PVP) PASES.p = { C: PASS_PVP, k: 'passPvp', ev: 'pase-pvp', compra: 'compra-pase-pvp', evCompra: 'pase-pvp-premium', pago: 'PASE DEL PASE', nombrePago: 'Pase del Pase', corto: 'Pase del Pase', clase: 'pt-p' };
let passTab = 't';
// candado que se ve sobre fondo oscuro (el arco claro con su contorno)
const CANDADO_SVG = '<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M4.6 8V5.6a3.4 3.4 0 0 1 6.8 0V8" stroke="#20102c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M4.6 8V5.6a3.4 3.4 0 0 1 6.8 0V8" stroke="#e7dcf7" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="2.2" y="7.6" width="11.6" height="9" rx="2" fill="#ffcb3d" stroke="#20102c" stroke-width="1.5"/><circle cx="8" cy="11.4" r="1.3" fill="#20102c"/><rect x="7.4" y="11.6" width="1.2" height="2.6" rx=".6" fill="#20102c"/></svg>';

// el pase de siempre (para los juegos que no traen el suyo)
function passRewardBase(track, i) {
  if (track === 'free') {
    if (i === PASS.levels) return { item: 'diploma' };
    if (i % 10 === 0) return { tickets: 1 };
    if (i % 3 === 0) return { gems: 15 };
    return { gold: 150 };
  }
  if (i === PASS.levels) return { item: 'corbata_ceo' };
  if (i % 5 === 0) return { tickets: 2 };
  if (i % 2 === 0) return { gems: 30 };
  return { gold: 400 };
}
const pRewardBruto = (p, track, i) => (PASES[p].C.premio ? PASES[p].C.premio(track, i) : p === 't' ? passRewardBase(track, i) : { gold: 0 });
// Con las dos monedas (PLAN-MONEDAS.md) la pista de pago se compra con gemas, así que no puede dar oro ni tiradas (sería comprada → ganada y comprada → azar):
// el oro pasa a gemas al precio del cambio y cada tirada vale lo que cuesta en oro, también en gemas, y de eso solo el % de MONEDAS.pasePct (para encadenar un pase tras otro
// sin que sobren gemas). El servidor hace la misma cuenta (servidor/48-cambio-oro-gemas.sql y 49-pase-ajustado.sql).
function pReward(p, track, i) {
  const r = pRewardBruto(p, track, i);
  if (track !== 'paid' || !MONEDAS.activo() || !(r.gold || r.tickets)) return r;
  const c = MONEDAS.conf(), conv = Math.floor((r.gold || 0) / c.cambio) + (r.tickets || 0) * Math.floor(ECON.pull * c.ratio / c.cambio), gemas = Math.floor(conv * MONEDAS.pasePct(p) / 100);   // % de la fila monedas: la pista se queda cerca del precio
  const o = Object.assign({}, r, { gems: (r.gems || 0) + gemas }); delete o.gold; delete o.tickets; return o;
}
const passReward = (track, i) => pRewardBruto('t', track, i);   // herramientas/datos.html la usa para subir el pase al servidor (lo bruto: el servidor convierte igual que pReward)

// lo guardado de un pase; si la temporada es otra, se empieza de cero
function pSave(p) {
  const P = PASES[p], C = P.C; let S = SAVE[P.k];
  if (!S || typeof S !== 'object' || (C.id && S.id !== C.id)) S = SAVE[P.k] = { xp: 0, prem: false, free: [], paid: [] };
  if (C.id) S.id = C.id;
  if (!Array.isArray(S.free)) S.free = [];
  if (!Array.isArray(S.paid)) S.paid = [];
  if (typeof S.xp !== 'number') S.xp = 0;
  return S;
}
for (const p in PASES) pSave(p);
const pLevel = p => Math.min(PASES[p].C.levels, Math.floor(pSave(p).xp / PASES[p].C.xpPer));
const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const pFin = p => !!(PASES[p].C.fin && hoyISO() > PASES[p].C.fin);
const pDias = p => (PASES[p].C.fin ? Math.max(0, Math.ceil((new Date(PASES[p].C.fin + 'T23:59:59') - Date.now()) / 86400000)) : null);
function pAddXp(p, n) {
  if (pFin(p) || !n) return 0;
  const C = PASES[p].C, S = pSave(p), before = pLevel(p);
  S.xp = Math.min(C.levels * C.xpPer, S.xp + n);
  return pLevel(p) - before;
}
const pReady = (p, track, i) => { const S = pSave(p); return i <= pLevel(p) && !S[track === 'free' ? 'free' : 'paid'].includes(i) && (track === 'free' || S.prem); };
function pClaimable(p) { let n = 0; for (let i = 1; i <= pLevel(p); i++) { if (pReady(p, 'free', i)) n++; if (pReady(p, 'paid', i)) n++; } return n; }
function pClaim(p, track, i) {
  if (!pReady(p, track, i)) return false;
  const r = pReward(p, track, i), pista = track === 'free' ? 'free' : 'paid';
  giveReward(r, { tipo: PASES[p].ev, pista, nivel: i }); pSave(p)[pista].push(i);
  return r;
}
// lo que usaban los juegos antes de que hubiera dos pases (todo del de temporada, salvo los avisos, que cuentan los dos)
const passLevel = () => pLevel('t');
const addPassXp = n => pAddXp('t', n);
const passReady = (track, i) => pReady('t', track, i);
const claimPass = (track, i) => pClaim('t', track, i);
const passClaimable = () => Object.keys(PASES).reduce((a, p) => a + pClaimable(p), 0);

/* ---------- premios: dar, enseñar y contar ---------- */
function rewardHtml(r) {
  if (r.gold) return `${COIN_SVG}${fmt(r.gold)}`;
  if (r.gems) return `${GEM_SVG}${fmt(r.gems)}`;
  if (r.tickets) return `${TICKET_SVG}${r.tickets} ${r.tickets > 1 ? 'tiradas' : 'tirada'}`;
  if (r.item) return `<span class="itm">${ITEMS[r.item].name}</span>`;
  if (r.marco && typeof marcoDef === 'function' && marcoDef(r.marco)) return `<span class="itm">Marco ${marcoDef(r.marco).name}</span>`;
  if (r.titulo && typeof tituloDef === 'function' && tituloDef(r.titulo)) return `<span class="itm">«${tituloDef(r.titulo).name}»</span>`;
  if ((r.frase || r.emote) && typeof fraseDef === 'function' && fraseDef(r)) return `<span class="itm">${r.frase ? '«' + tr(fraseDef(r).t) + '»' : tr(fraseDef(r).name)}</span>`;
  return '';
}
const rewardTxt = r => (r.gold ? `${fmt(r.gold)} de oro` : r.gems ? `${fmt(r.gems)} gemas` : r.tickets ? `${r.tickets} ${r.tickets > 1 ? 'tiradas gratis' : 'tirada gratis'} del gashapón`
  : r.item ? ITEMS[r.item].name : r.marco && typeof marcoDef === 'function' && marcoDef(r.marco) ? `el marco ${marcoDef(r.marco).name}` : r.titulo && typeof tituloDef === 'function' && tituloDef(r.titulo) ? `el título «${tituloDef(r.titulo).name}»` : (r.frase || r.emote) && typeof fraseNombre === 'function' ? fraseNombre(r) : '');
function giveReward(r, evento) {
  const clave = ECO.ganar('premio', r, evento);
  if (r.item) { const it = addCopy('eq', r.item, Array.from({ length: Math.max(1, ITEMS[r.item].st.length) }, () => PASS_Q)); if (clave && evento && evento.tipo === 'pase') it.pend = clave; }   // el servidor crea la de verdad (copiasDelServidor)
  if (r.marco && typeof darLook === 'function') darLook('marco', r.marco);
  if (r.titulo && typeof darLook === 'function') darLook('titulo', r.titulo);
  if (r.frase && typeof darLook === 'function') darLook('frase', r.frase);
  if (r.emote && typeof darLook === 'function') darLook('emote', r.emote);
}
const esLook = r => !!(r && (r.marco || r.titulo || r.frase || r.emote));

/* =========================================================
   PANTALLA: pestañas (si hay pase PvP), la tarjeta de arriba y la lista de niveles con sus capítulos y sus hitos
   ========================================================= */
const diasTxt = n => (n <= 0 ? 'termina hoy' : n === 1 ? 'termina mañana' : `termina en ${n} días`);
const esHito = i => i % 5 === 0;
const esGordo = r => !!(r && (r.marco || r.titulo || r.frase || r.emote || r.item || r.tickets));   // un premio que no es oro ni gemas
const ESTRELLA_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" fill="#ffcb3d" stroke="#20102c" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.6 7.6l1.4-3" stroke="#fff6c8" stroke-width="1.4" stroke-linecap="round"/></svg>';
// lo que cuesta de premio en una casilla: los hitos con dibujo (marco) o con el título en su color
function passCelda(p, track, i) {
  const S = pSave(p), lv = pLevel(p), r = pReward(p, track, i), pista = track === 'free' ? 'free' : 'paid';
  const got = S[pista].includes(i), ready = pReady(p, track, i), cerrada = track === 'paid' && !S.prem;
  const D = r.marco && typeof marcoDef === 'function' ? marcoDef(r.marco) : r.titulo && typeof tituloDef === 'function' ? tituloDef(r.titulo) : (r.frase || r.emote) && typeof fraseDef === 'function' ? fraseDef(r) : null;
  const gordo = esHito(i) && esGordo(r);
  const cls = 'pr-cell' + (track === 'paid' ? ' prem' : '') + (gordo ? ' hito' : '') + (D ? ' look' : '') + (got ? ' done' : ready ? ' ready' : i > lv || cerrada ? ' locked' : '');
  const st = D ? ` style="--rc:${rarColor(D.rar)};--rd:${rarColor(D.rar, 2)}"` : '';
  let dentro;
  if (r.marco && D) dentro = `<canvas class="pr-mk" data-mk="${r.marco}" aria-hidden="true"></canvas><span class="pr-lbl"><small>MARCO</small><b>${esc(D.name)}</b></span>`;
  else if (r.titulo && D) dentro = `<span class="pr-lbl"><small>TÍTULO</small>${tituloHtml(r.titulo)}</span>`;
  else if ((r.frase || r.emote) && typeof fraseCelda === 'function' && fraseCelda(r)) dentro = fraseCelda(r);
  else if (r.item) dentro = `<span class="pr-lbl"><small>OBJETO EXCLUSIVO</small><b>${esc(ITEMS[r.item].name)}</b></span>`;
  else dentro = `<span class="pr-val">${rewardHtml(r)}</span>`;
  const marca = gordo && ready ? '<span class="pr-go">¡COBRAR!</span>' : got ? '<span class="pr-ok" aria-label="Cobrado">✓</span>' : cerrada ? `<span class="pr-lk">${CANDADO_SVG}</span>` : '';
  return `<button class="${cls}"${st} data-pc="${track}:${i}" ${ready ? '' : 'tabindex="-1"'}>${gordo ? `<i class="pr-rib">${ESTRELLA_SVG}</i>` : ''}${dentro}${marca}</button>`;
}
// el próximo hito con premio para el armario: para animar a seguir
function passProximo(p) {
  const C = PASES[p].C, lv = pLevel(p);
  for (let i = lv + 1; i <= C.levels; i++) for (const tr of ['free', 'paid']) { const r = pReward(p, tr, i); if (r.marco || r.titulo || r.item) return { i, r, tr }; }   // los hitos (las frases no cuentan como premio gordo)
  return null;
}
function buildPass() {
  if (!PASES[passTab]) passTab = 't';
  const p = passTab, P = PASES[p], C = P.C, S = pSave(p), lv = pLevel(p), into = S.xp - lv * C.xpPer, maxed = lv >= C.levels, fin = pFin(p), nClaim = pClaimable(p);
  const cols = document.querySelector('.pass-cols'); if (cols) cols.hidden = true;   // los encabezados van ahora dentro de la lista
  const tabs = PASES.p ? `<div class="pass-tabs">${Object.keys(PASES).map(k => { const n = pClaimable(k); return `<button class="pass-tab ${PASES[k].clase}" data-pt="${k}" aria-pressed="${k === p}">${k === 't' ? 'TEMPORADA' : 'PVP'}${n ? `<i class="pt-dot ol">${n}</i>` : ''}</button>`; }).join('')}</div>` : '';
  const dias = pDias(p);
  const sub = fin ? 'La temporada ha terminado: cobra lo que te falte.' : dias != null ? `${C.levels} niveles · ${diasTxt(dias)}` : C.sub || '';
  const pr = passProximo(p);
  const prox = pr && !fin ? `<div class="ph-next"><span>Próximo premio gordo: <b>nivel ${pr.i}</b>${pr.tr === 'paid' ? ` (${P.nombrePago})` : ''}</span><em>${rewardHtml(pr.r)}</em></div>` : '';
  const reglas = p === 'p' ? `<div class="ph-reglas"><span>Partida PvP <b>+${C.xpLose}</b></span><span>Ganar <b>+${C.xpWin}</b></span><span class="ph-limpio">Juego limpio: aquí todo es para lucirse</span></div>` : '';
  $('#pass-top').className = 'pass-top pass-hero ' + P.clase;
  $('#pass-top').innerHTML = tabs + `<div class="ph-main"><div class="ph-lvl ol"><small>NIVEL</small>${lv}</div><div class="ph-name"><b class="ol">${esc(C.name)}</b><small>${sub}${S.prem ? ` · <span class="ph-vip">${P.nombrePago} ✓</span>` : ''}</small></div></div>
    <div class="xpbar ph-bar"><i style="width:${maxed ? 100 : (into / C.xpPer) * 100}%"></i><span>${maxed ? '¡PASE COMPLETADO!' : `${fmt(into)} / ${fmt(C.xpPer)} puntos para el nivel ${lv + 1}`}</span></div>${reglas}${prox}
    <div class="pass-actions"><button class="btn-vip ol" id="btn-buy-pass" ${S.prem ? 'disabled' : ''}>${S.prem ? P.pago + ' ✓' : `${P.pago} <small>${MONEDAS.activo() ? `${GEM_SVG}${fmt(C.gemas || 0)}` : eur(C.eur)}</small>`}</button><button class="btn-up" id="btn-claim-all" ${nClaim ? '' : 'disabled'}>COBRAR TODO${nClaim ? ` (${nClaim})` : ''}</button></div>`;
  // la lista: encabezado fijo, capítulos y niveles
  let rows = `<div class="pass-head ${P.clase}"><span></span><span class="ol">GRATIS</span><span class="ol">${P.pago}</span></div>`;
  const caps = C.capitulos || []; let desde = 1;
  for (let i = 1; i <= C.levels; i++) {
    const ci = caps.findIndex((c, k) => i === (k ? caps[k - 1].hasta + 1 : 1));
    if (ci >= 0) {
      const K = caps[ci], ini = ci ? caps[ci - 1].hasta + 1 : 1, est = lv >= K.hasta ? 'hecho' : lv >= ini - 1 ? 'ahora' : 'luego';
      rows += `<div class="pass-cap ${est}"><span class="pc-n ol">CAPÍTULO ${ci + 1}</span><b class="ol">${esc(K.tit)}</b><small>${esc(K.txt)}</small><i>${est === 'hecho' ? 'Completado ✓' : `Niveles ${ini} a ${K.hasta}`}</i></div>`;
      desde = ini;
    }
    rows += `<div class="pass-row${i <= lv ? ' reached' : ''}${i === lv + 1 && !fin ? ' cur' : ''}${esHito(i) && (esGordo(pReward(p, 'free', i)) || esGordo(pReward(p, 'paid', i))) ? ' hito' : ''}" data-row="${i}"><div class="pr-n ol">${i}</div>${passCelda(p, 'free', i)}${passCelda(p, 'paid', i)}</div>`;
  }
  const list = $('#pass-list'); list.innerHTML = rows; list.className = 'scroll-list pass-list ' + P.clase;
  if (typeof pintaAvatar === 'function') for (const cv of list.querySelectorAll('canvas[data-mk]')) pintaAvatar(cv, 46, cv.dataset.mk, avatarOf());
  if (typeof pintaEmotes === 'function') pintaEmotes(list);
  list.querySelectorAll('[data-pc]').forEach(b => { b.onclick = () => {
    const [tr, i] = b.dataset.pc.split(':'); const r = pClaim(p, tr, +i);
    if (!r) { if (tr === 'paid' && !pSave(p).prem) buyPass(p); else if (+i > pLevel(p)) { play('deny'); toast(`Llega al nivel ${i} para cobrarlo`); } return; }
    saveGame(); play('crown'); updateWallets(); buildPass(); updateBadges();
    if (esLook(r) && typeof lookPremioBox === 'function') lookPremioBox(r); else toast('Has cobrado: ' + rewardTxt(r), true);
  }; });
  $('#btn-buy-pass').onclick = () => buyPass(p);
  $('#btn-claim-all').onclick = () => {
    let n = 0; const looks = [];
    for (let i = 1; i <= pLevel(p); i++) for (const tr of ['free', 'paid']) { const r = pClaim(p, tr, i); if (r) { n++; if (esLook(r)) looks.push(r); } }
    if (!n) return;
    saveGame(); play('win'); updateWallets(); buildPass(); updateBadges();
    if (looks.length && typeof lookPremioBox === 'function') lookPremioBox(looks[looks.length - 1], looks.length);
    else toast(`¡${n} recompensas cobradas!`, true);
  };
  for (const b of document.querySelectorAll('[data-pt]')) b.onclick = () => { if (passTab === b.dataset.pt) return; passTab = b.dataset.pt; play('select'); buildPass(); };
  // se baja hasta lo primero que puedas cobrar (o hasta tu nivel), con su capítulo si está cerca
  const listo = list.querySelector('.pr-cell.ready'), cur = (listo && listo.closest('.pass-row')) || list.querySelector(`[data-row="${Math.max(1, Math.min(C.levels, lv + 1))}"]`), cap = cur && [...list.querySelectorAll('.pass-cap')].filter(k => k.offsetTop <= cur.offsetTop).pop(), head = list.querySelector('.pass-head');
  if (cur) { const hh = head ? head.offsetHeight : 0; let y = cur.offsetTop - list.offsetTop - hh - 140; if (cap && cur.offsetTop - cap.offsetTop < 330) y = cap.offsetTop - list.offsetTop - hh - 6; list.scrollTop = Math.max(0, y); }
}
function buyPass(p = passTab) {
  const P = PASES[p], C = P.C, S = pSave(p); if (S.prem) return;
  let nM = 0, nT = 0; for (let i = 1; i <= C.levels; i++) { const r = pReward(p, 'paid', i); if (r.marco) nM++; if (r.titulo) nT++; }
  const extra = (nM ? `${nM} ${nM > 1 ? 'marcos' : 'marco'}` : '') + (nM && nT ? ' y ' : '') + (nT ? `${nT} ${nT > 1 ? 'títulos' : 'título'}` : '');
  const txt = p === 'p'
    ? `El <b>Pase del Pase</b>: porque un pase solo no bastaba. ${extra ? `<b>${extra}</b> para presumir en el PvP, ` : ''}más oro y gemas. No da ninguna ventaja en la partida.`
    : `Desbloquea la pista Ejecutiva de la ${esc(C.name)}: más oro, gemas, tiradas gratis${extra ? `, <b>${extra}</b>` : ''} y la <b>Corbata del CEO</b>, exclusiva.`;
  if (MONEDAS.activo()) {   // con las dos monedas el pase se paga en gemas (el servidor las cobra al apuntar el evento, servidor/47-monedas-rumble.sql)
    const precio = C.gemas || 0;
    confirmBox(P.nombrePago.toUpperCase(), `${txt}<span class="big">${GEM_SVG} ${fmt(precio)}</span><small>Se paga con gemas${C.id ? ' y vale para esta temporada' : ''}. Las gemas se compran en la tienda y caen poco a poco jugando.</small>`, 'COMPRAR', () => {
      if (SAVE.gems < precio) { play('deny'); confirmBox('FALTAN GEMAS', `Te faltan <b>${fmt(precio - SAVE.gems)} gemas</b>.<small>Se compran en la tienda y caen poco a poco jugando.</small>`, 'IR A LA TIENDA', () => openShop('gems')); return; }
      S.prem = true; ECO.gastar(P.compra, { gems: precio }, { tipo: P.evCompra }); saveGame(); play('win'); updateWallets(); buildPass(); updateBadges();
      toast(p === 'p' ? '¡Ya tienes el Pase del Pase!' : '¡Ya eres Ejecutivo!', true);
    });
    return;
  }
  confirmBox(P.nombrePago.toUpperCase(), `${txt}<span class="big">${eur(C.eur)}</span><small>Versión de prueba: no se cobra nada.${C.id ? ' Vale para esta temporada.' : ''}</small>`, 'COMPRAR', () => {
    S.prem = true; ECO.ganar(P.compra, {}, { tipo: P.evCompra }); saveGame(); play('win'); updateWallets(); buildPass(); updateBadges();
    toast(p === 'p' ? '¡Ya tienes el Pase del Pase! (sin cobrar nada)' : '¡Ya eres Ejecutivo! (sin cobrar nada)', true);
  });
}
function openPass(tab) { if (tab && PASES[tab]) passTab = tab; updateWallets(); show('scr-pass'); buildPass(); }
// al acabar una partida: puntos de pase por jugar. Devuelve el trocito que se enseña en la pantalla del final
function passMatch(win) {
  const xp = win ? PASS.xpWin : PASS.xpLose, up = addPassXp(xp);
  return `<div class="rw-xp">Pase de batalla: +${xp} puntos${up ? ` · ¡NIVEL ${passLevel()}!` : ''}</div>`;
}
// de dónde sale un marco o un título (lo pregunta el armario)
function paseOrigen(t, id) {
  for (const p in PASES) for (let i = 1; i <= PASES[p].C.levels; i++) for (const tr of ['free', 'paid']) {
    const r = pReward(p, tr, i); if (r[t] !== id) continue;
    const quien = tr === 'paid' ? PASES[p].corto : p === 'p' ? 'Pase PvP' : 'Temporada';
    return `${quien} · nivel ${i}`;
  }
  return '';
}
