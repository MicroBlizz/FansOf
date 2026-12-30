// Fans of Pop · PRIMEROS PASOS (dominio; tarea #140): los primeros minutos de una partida NUEVA. Cada cosa (Duelos, Memoria, el Pase,
// la hucha…) se abre al GANAR su nivel y Lola la estrena una sola vez; los niveles 1 a 3 van seguidos y sin perder corazones (la primera vez); la
// barra de ayudas sale desde el 4 y algunas explicaciones de Lola esperan a su nivel. En los niveles 1 y 2, la victoria corta (tarea 684). Una partida VIEJA (de antes de esto) lo ve todo
// como siempre. Funciones puras y datos congelados: sin reloj, azar, SAVE, red ni dibujo. La tabla está en PP_CFG.primeros (js/comun/partida/ajustes.js).
// `p` es la situación de la partida: { nueva: si va con los primeros pasos, nivel: cuántos niveles del camino lleva ganados (PP_P.nivel), jefeJardin: si ya ha pasado al jefe del Jardín }.
// Los niveles de la tabla cuentan desde 1 («se abre al ganar el nivel 3»); `g` es el nivel global desde 0, como en js/comun/mundos/niveles.js.
'use strict';
const PP_PRIMEROS = Object.freeze((() => {
  const natural = n => Number.isInteger(n) && n >= 0;
  const ganados = p => (natural(p && p.nivel) ? p.nivel : 0);
  const conPasos = p => !!(p && p.nueva);
  // el nivel al ganar el cual se abre `cosa` (0 si no está en la tabla: abierta siempre)
  const nivelDe = (cfg, cosa) => { const c = cfg.cosas[cosa]; return (c && c.nivel) || 0; };
  // las que no van por nivel dicen en `tras` qué hecho de la partida (`p`) las abre
  const condicion = (cfg, cosa) => { const c = cfg.cosas[cosa]; return (c && c.tras) || null; };
  // ¿se ve ya `cosa`? En una partida vieja, todo
  const abierto = (cfg, cosa, p) => {
    const tras = condicion(cfg, cosa);
    return !conPasos(p) || (tras ? !!p[tras] : ganados(p) >= nivelDe(cfg, cosa));
  };
  // la primera cosa ya abierta que aún no se ha estrenado (en orden de nivel), o null. `vistos`: { cosa: true } de las ya estrenadas;
  // `hay(cosa)`: si existe en esta copia del juego (el Perfil y los corazones entre amigos van con su propio flag)
  function estreno(cfg, p, vistos = {}, hay = () => true) {
    if (!conPasos(p)) return null;
    const lista = Object.keys(cfg.cosas).filter(k => abierto(cfg, k, p) && !(vistos && vistos[k]) && hay(k));
    lista.sort((a, b) => nivelDe(cfg, a) - nivelDe(cfg, b));
    return lista.length ? lista[0] : null;
  }
  // lo que Lola dice y regala al estrenar `cosa` (null si se estrena sola, con su ventana o con el primer rescate)
  function regalito(cfg, cosa) {
    const c = cfg.cosas[cosa];
    if (!c || !c.texto) return null;
    return Object.freeze({ texto: c.texto, premio: Object.freeze({ ...(c.regalo || {}) }) });
  }
  // ¿sale ya el botón de `cosa` en el lateral del camino? Abierta (o ya estrenada), sí; cerrada, solo la que se abre la siguiente, con su
  // candado (las del mismo nivel, juntas), para que el camino no llegue cargado de candados (tarea 686, opción A de Arkioner, 13-12-2026).
  // Cuentan las del lateral que salen cerradas (`candado: false`: la que no se enseña hasta abrirse) y existen aquí (`hay`). Lo que no es
  // del lateral, como siempre
  const enLateral = (cfg, k) => cfg.cosas[k].lugar === 'lateral' && cfg.cosas[k].candado !== false;
  function asoma(cfg, p, cosa, vistos = {}, hay = () => true) {
    if (abierto(cfg, cosa, p) || (vistos && vistos[cosa]) || !cfg.cosas[cosa] || !enLateral(cfg, cosa)) return true;
    const cerradas = Object.keys(cfg.cosas).filter(k => enLateral(cfg, k) && hay(k) && !abierto(cfg, k, p) && !(vistos && vistos[k]));
    return nivelDe(cfg, cosa) <= Math.min(...cerradas.map(k => nivelDe(cfg, k)));
  }
  const camino = (p, g, dif) => conPasos(p) && !dif && natural(g);
  // JUGAR en una partida nueva sin estrenar entra directo en el nivel 1
  const directo = p => conPasos(p) && ganados(p) === 0;
  // tras ganar el nivel g, SIGUIENTE entra directo en el siguiente (solo dentro de los `seguidos` primeros y solo si era la primera vez:
  // al ganarlo, el camino ya va por g + 1; si va más allá, repetías un nivel ya pasado y SIGUIENTE vuelve al camino; tarea 104)
  const seguido = (cfg, p, g, dif) => camino(p, g, dif) && g + 1 < cfg.seguidos && ganados(p) <= g + 1;
  // quedarse sin toques (o salir a medias) en el nivel g no cuesta corazón. Solo la primera vez: repetir uno ya ganado es como un
  // nivel normal, para que no se pueda sacar nada gratis de ellos (Pepins, tarea 406)
  const sinCorazon = (cfg, p, g, dif) => camino(p, g, dif) && g < cfg.sinCorazon && g >= ganados(p);
  // la barra de ayudas en el nivel g (los duelos la tienen siempre)
  const verAyudas = (cfg, p, g, nim) => !camino(p, g, 0) || !!nim || g + 1 >= cfg.ayudasDesde;
  // ¿la explicación `k` de Lola espera a un nivel más adelante? (fuera de un nivel del camino, nunca)
  const tutoEspera = (cfg, p, k, g) => camino(p, g, 0) && natural(cfg.tutos[k]) && g + 1 < cfg.tutos[k];
  // ¿el consejo `k` de Lola espera a que lleves más niveles ganados? (tarea 684: un solo globo por nivel en los niveles 1 a 3)
  const despues = (cfg, p, k) => conPasos(p) && natural(cfg.despues[k]) && ganados(p) < cfg.despues[k];
  // ¿la victoria del nivel g es la corta (estrellas, monedas y SIGUIENTE)? En los primeros y solo la primera vez (`nuevo`: esta victoria
  // ha hecho avanzar el camino); repetir uno ya ganado da la completa, con su «A por 3 estrellas» (tarea 684)
  const victoriaCorta = (cfg, p, g, dif, nuevo) => camino(p, g, dif) && g < cfg.victoriaCorta && !!nuevo;
  return { nivelDe, condicion, abierto, asoma, estreno, regalito, directo, seguido, sinCorazon, verAyudas, tutoEspera, despues, victoriaCorta };
})());
if (typeof module !== 'undefined') module.exports = PP_PRIMEROS;
