// Fans Of · paquete games/pets/paquetes/juego.js (construir, ADR 276): 62 archivos; la tabla de líneas va en games/pets/paquetes/juego.js.lineas.json
// Fans of Rumble · Balance: vida, daño, costes de CAOS y demás números de cada carta, facción y torre
'use strict';
/* =========================================================
   CONFIG: every balance number lives here
   ========================================================= */
const W = 540, H = 960, RES = 3, BG_RES = 2;

const CFG = {
  // pasivas de facción
  // mazo: 1 líder + 6 unidades
  cards: {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
    bunny: null, squirrel: null, beaver: null, fox: null, meercat: null, junkcoon: null, mechavaca: null, necrolord: null,
    skeleton: null, zombie: null, ghostmage: null, banshee: null, skullknight: null, twitchking: null, subswarm: null,
    hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null, epicchampion: null, cupidarcher: null,
    hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null, cybermarine: null, nanobot: null,
    cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null, siegemech: null, memelord: null, suchdog: null,
    gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null, stitchbrute: null, progamer: null, noobs: null,
    speedrunner: null, modder: null, coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null,
    vikingsquad: null, retromarine: null, ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null,
    doble: null, detective: null, heroe: null, spoiler: null, kaiju: null, huron: null, sombra: null, hater: null, arpia: null,
    dron: null, clickbait: null, campero: null, espia: null, paparazzi: null, sp_bellotas: null, sp_botiquin: null, sp_pulgas: null,
    sp_lapidas: null, sp_formol: null, sp_eternas: null, sp_donaciones: null, sp_merienda: null, sp_baneo: null, sp_rayo: null,
    sp_ambrosia: null, sp_nerfeo: null, sp_orbital: null, sp_nanobots: null, sp_update: null, sp_gatos: null, sp_likes: null,
    sp_confusion: null, sp_critico: null, sp_crunch: null, sp_review: null, sp_energetica: null, sp_ping: null, sp_cartuchos: null,
    sp_parchefan: null, sp_cancelado: null, sp_taquilla: null, sp_maquillaje: null, sp_remake: null,
  },
  enemyCards: {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
    becario: null, starbot: null, fallen: null, cajabotin: null, soportebot: null, parchebot: null, descargabot: null,
    licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null, remasterbot: null, sp_despido: null, sp_cobro: null,
  },
  units: {   // las claves, en su orden, van vacías; cada juego pone las cifras de las suyas
    squirrel: null, fox: null, bunny: null, beaver: null, meercat: null, junkcoon: null, mechavaca: null, vaca: null, necrolord: null,
    skeleton: null, zombie: null, ghostmage: null, banshee: null, twitchking: null, subswarm: null, hypebeast: null, viralbot: null,
    snackmom: null, hypetrain: null, banhammer: null, epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null,
    thundergod: null, medusa: null, minotaur: null, cybermarine: null, drone: null, nanobot: null, cyberninja: null, techdroid: null,
    hackerkid: null, neonsniper: null, siegemech: null, memelord: null, suchdog: null, gifblaster: null, synthcat: null,
    trollbot: null, stonks: null, chonkcat: null, skullknight: null, stitchbrute: null, becario: null, starbot: null, fallen: null,
    cajabotin: null, soportebot: null, parchebot: null, progamer: null, noobs: null, speedrunner: null, modder: null,
    coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
    ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
    spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
    remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
    paparazzi: null,
  },
};

const TYPES = {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
  squirrel: null, fox: null, bunny: null, beaver: null, meercat: null, junkcoon: null, mechavaca: null, vaca: null, becario: null,
  starbot: null, necrolord: null, skeleton: null, zombie: null, ghostmage: null, banshee: null, skullknight: null, stitchbrute: null,
  twitchking: null, subswarm: null, hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null,
  epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null,
  cybermarine: null, drone: null, nanobot: null, cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null,
  siegemech: null, memelord: null, suchdog: null, gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null,
  fallen: null, cajabotin: null, soportebot: null, parchebot: null, progamer: null, noobs: null, speedrunner: null, modder: null,
  coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
  ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
  spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
  remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
  paparazzi: null, survivalbot: null,
};
const TOPS = { ceo: 64, presi: 64, sp_crunch: 46, sp_review: 46, sp_bellotas: 46, sp_botiquin: 46, sp_pulgas: 46, sp_lapidas: 46, sp_formol: 46, sp_eternas: 46, sp_donaciones: 46, sp_merienda: 46, sp_baneo: 46, sp_rayo: 46, sp_ambrosia: 46, sp_nerfeo: 46, sp_orbital: 46, sp_nanobots: 46, sp_update: 46, sp_gatos: 46, sp_likes: 46, sp_confusion: 46, sp_critico: 46, sp_energetica: 46, sp_ping: 46, sp_cartuchos: 46, sp_parchefan: 46, sp_cancelado: 46, sp_taquilla: 46, sp_maquillaje: 46, sp_remake: 46, sp_despido: 46, sp_cobro: 46, p_tower: 86, p_base: 106, e_tower: 88, e_base: 140, u_tower: 84, u_base: 110, s_tower: 88, s_base: 104, h_tower: 106, h_base: 112, c_tower: 78, c_base: 102, m_tower: 90, m_base: 112, o_tower: 88, o_base: 104, y_tower: 92, y_base: 124, k_tower: 80, k_base: 108, g_tower: 82, g_base: 102 };
// por piel de edificio: [boca de disparo x, altura] y proyectil [torre, base]
const SKINS = {
  p: { tower: [0, 68], base: [0, 70], shot: ['acorn', 'carrot'], chips: ['#8b5530', '#d39a5f', '#ff7a1a'] },
  u: { tower: [0, 66], base: [0, 80], shot: ['soulfire', 'soulfire'], glow: { tower: [0, 68, 22, '94,242,160'], base: [0, 22, 30, '94,242,160'] }, chips: ['#6b6a7d', '#efeadf', '#5ef2a0'] },
  e: { tower: [-8, 76], base: [-9, 121], shot: ['laser', 'eyelaser'], chips: ['#26314d', '#3c4b72', '#33e0ff', '#c3cbe0'] },
  s: { tower: [0, 70], base: [0, 86], shot: ['heart', 'heart'], glow: { tower: [0, 70, 24, '255,220,255'] }, chips: ['#6d28d9', '#a855f7', '#22e3ff', '#f472b6'] },
  h: { tower: [0, 94], base: [0, 100], shot: ['bolt', 'bolt'], glow: { tower: [0, 97, 24, '255,190,70'], base: [0, 28, 26, '255,190,70'] }, chips: ['#f5f3ee', '#cfcac0', '#ffcb3d'] },
  c: { tower: [30, 58], base: [0, 74], shot: ['neon', 'neon'], glow: { tower: [-3.4, 55, 14, '34,227,255'], base: [0, 52, 30, '255,61,240'] }, chips: ['#4b5563', '#1f2937', '#22e3ff', '#ff3df0'] },
  m: { tower: [0, 64], base: [0, 95], shot: ['meme', 'meme'], chips: ['#e7dcc4', '#ffe14d', '#c4b5fd', '#fda4af'] },
  // v0.9.13
  o: { tower: [0, 78], base: [0, 62], shot: ['pixel', 'pixel'], glow: { tower: [0, 78, 15, '255,154,60'] }, chips: ['#b45309', '#7c3aed', '#0e7490', '#d6cfc0'] },
  y: { tower: [5, 80], base: [0, 98], shot: ['payray', 'payray'], glow: { tower: [5, 80, 15, '255,203,61'] }, chips: ['#334155', '#111827', '#ffcb3d', '#94a3b8'] },
  k: { tower: [9, 71], base: [0, 64], shot: ['popcorn', 'popcorn'], glow: { tower: [9.4, 71.4, 18, '255,240,170'], base: [27, 44, 12, '255,60,60'] }, chips: ['#e7dcc4', '#fde68a', '#dc2626', '#1f2937'] },
  g: { tower: [0, 77], base: [0, 71], shot: ['rgb', 'rgb'], glow: { tower: [0, 77, 13, '34,227,255'], base: [0, 71, 28, '124,58,237'] }, chips: ['#111827', '#22e3ff', '#ff3df0', '#7be04a'] },
};
// facciones jugables: líder fijo + 6 unidades + pasiva
const FACTIONS = {   // las nueve jugables, en su orden; Microblizz y Phony se añaden en su archivo
  animales: null, streamers: null, heroes: null, ciber: null, memes: null, gamer: null, olvidados: null, pop: null, nomuertos: null,
};
const FACTION_ORDER = ['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop'];   // v0.9.13: la Comunidad Gamer es la facción 7
// v0.9.15: cartas del gashapón de cada facción (mata-sanadores, hechizo de daño, de cura y uno loco)
const CORP = { microblizz: 'Microblizz', phony: 'Phony' };   // las dos empresas malvadas (no son facciones corrompidas)
const isCorp = f => !!CORP[f];
const losOf = f => FACTIONS[f].los || 'los ' + FACTIONS[f].name;   // «los Olvidados», «los Gamers», «los de Cultura Pop»
const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
const ROLES = {   // las claves, en su orden, van vacías; cada facción pone las suyas (serie/facciones/)
  twitchking: null, subswarm: null, hypebeast: null, viralbot: null, snackmom: null, hypetrain: null, banhammer: null,
  epicchampion: null, cupidarcher: null, hoplite: null, shieldmaiden: null, thundergod: null, medusa: null, minotaur: null,
  cybermarine: null, nanobot: null, cyberninja: null, techdroid: null, hackerkid: null, neonsniper: null, siegemech: null,
  memelord: null, suchdog: null, gifblaster: null, synthcat: null, trollbot: null, stonks: null, chonkcat: null, becario: null,
  starbot: null, fallen: null, cajabotin: null, soportebot: null, parchebot: null, bunny: null, squirrel: null, beaver: null,
  fox: null, meercat: null, junkcoon: null, mechavaca: null, necrolord: null, skeleton: null, zombie: null, ghostmage: null,
  banshee: null, skullknight: null, stitchbrute: null, progamer: null, noobs: null, speedrunner: null, modder: null,
  coleccionista: null, ragequitter: null, recreativa: null, vikingo: null, swarmbug: null, vikingsquad: null, retromarine: null,
  ghostagent: null, rockracer: null, titanbeta: null, directora: null, extras: null, doble: null, detective: null, heroe: null,
  spoiler: null, kaiju: null, descargabot: null, licenciabot: null, plusbot: null, cobradlc: null, servidorbot: null,
  remasterbot: null, huron: null, sombra: null, hater: null, arpia: null, dron: null, clickbait: null, campero: null, espia: null,
  paparazzi: null, sp_bellotas: null, sp_botiquin: null, sp_pulgas: null, sp_lapidas: null, sp_formol: null, sp_eternas: null,
  sp_donaciones: null, sp_merienda: null, sp_baneo: null, sp_rayo: null, sp_ambrosia: null, sp_nerfeo: null, sp_orbital: null,
  sp_nanobots: null, sp_update: null, sp_gatos: null, sp_likes: null, sp_confusion: null, sp_critico: null, sp_crunch: null,
  sp_review: null, sp_energetica: null, sp_ping: null, sp_cartuchos: null, sp_parchefan: null, sp_cancelado: null, sp_taquilla: null,
  sp_maquillaje: null, sp_remake: null, sp_despido: null, sp_cobro: null,
};
const isLeader = k => !!CFG.cards[k] && CFG.cards[k].rarity === 'leader';
const cardDef = k => CFG.cards[k] || CFG.enemyCards[k];
// invocaciones que no son carta: suben de nivel con su carta "madre"
const SUMMON_PARENT = { drone: 'cybermarine', vaca: 'mechavaca' };


;
// Fans Of · La serie: los iconos que se repiten en todos los juegos (monedas, ranuras, pasivas, estrellas) y el color de cada facción.
// Son dibujos escritos como texto (SVG), listos para meterlos en el HTML de un botón o de una lista.
'use strict';
/* ---------- monedas y premios ---------- */
const COIN_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.8"/><circle cx="10" cy="10" r="5" fill="none" stroke="#c48a10" stroke-width="1.4"/><path d="M10 6.8v6.4" stroke="#c48a10" stroke-width="1.6" stroke-linecap="round"/></svg>';
const GEM_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10l4 5-9 10L1 8z" fill="#ff5fd2" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M1 8h18M7 3l3 15M13 3l-3 15" stroke="#b81e8f" stroke-width="1" fill="none"/></svg>';
const TICKET_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 18 6v2a2 2 0 0 0 0 4v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14v-2a2 2 0 0 0 0-4z" fill="#7df3ff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 4.5v11" stroke="#20102c" stroke-width="1.2" stroke-dasharray="1.6 1.6"/></svg>';
const CHEST_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9h14v7.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 16.5z" fill="#c2772d" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 9V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2z" fill="#e0a050" style="stroke: var(--outline)" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 8h3v4h-3z" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.2"/></svg>';
/* ---------- inventario: una ranura por tipo de objeto y el candado de las copias bloqueadas ---------- */
const SLOT_SVG = {
  weapon: '<svg viewBox="0 0 24 24"><path d="M5 19l3-3M7 21l-4-4M8 16L19 5l1-2-2 1L7 15z" stroke="#20102c" stroke-width="2" fill="#cdd5e0" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  head: '<svg viewBox="0 0 24 24"><path d="M4 16a8 8 0 0 1 16 0v2H4z" fill="#cdd5e0" stroke="#20102c" stroke-width="2" stroke-linejoin="round"/><path d="M8 18v-3h8v3" stroke="#20102c" stroke-width="2" fill="none"/></svg>',
  acc: '<svg viewBox="0 0 24 24"><rect x="5" y="8" width="14" height="12" rx="3" fill="#cdd5e0" stroke="#20102c" stroke-width="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="#20102c" stroke-width="2" fill="none"/></svg>',
};
const LOCK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="#ffcb3d" stroke="#20102c" stroke-width="1.4"/><path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7" stroke="#20102c" stroke-width="1.6" fill="none"/></svg>';
/* ---------- pasivas de las facciones ---------- */
const FLAME_SVG = '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 1c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#ffcb3d" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 10c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-2 1.5-3 .5 1 1 1.5 1.5 1.5 0-1.5-.5-2.5 0-3.5z" fill="#ff5a2a"/></svg>';
const SOUL_SVG = '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M2 18V8a6 6 0 0 1 12 0v10l-2.5-2-2 2-1.5-2-1.5 2-2-2z" fill="#c8ffe9" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6" cy="9" r="1.4" fill="#20102c"/><circle cx="10" cy="9" r="1.4" fill="#20102c"/></svg>';
const ICONS = {
  flame: FLAME_SVG, soul: SOUL_SVG,
  chat: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 4v-4H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#f5f3ff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 12.4c-3-2-4.4-3.4-4.4-4.8 0-1.3 1-2.1 2.1-2.1.9 0 1.6.5 2.3 1.3.7-.8 1.4-1.3 2.3-1.3 1.1 0 2.1.8 2.1 2.1 0 1.4-1.4 2.8-4.4 4.8z" fill="#c026d3"/></svg>',
  star: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9z" fill="#ffe07a" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l7 2.6v5.2c0 4.4-3 7.6-7 9.2-4-1.6-7-4.8-7-9.2V4.1z" fill="#8ef6ff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 5v9M6.5 8.5h7" stroke="#0e6f8f" stroke-width="2" stroke-linecap="round"/></svg>',
  dice: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="4" fill="#fff" style="stroke: var(--outline)" stroke-width="1.5"/><circle cx="6.5" cy="6.5" r="1.6" fill="#20102c"/><circle cx="13.5" cy="13.5" r="1.6" fill="#20102c"/><circle cx="10" cy="10" r="1.6" fill="#20102c"/><circle cx="13.5" cy="6.5" r="1.6" fill="#20102c"/><circle cx="6.5" cy="13.5" r="1.6" fill="#20102c"/></svg>',
  box: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7l8-4 8 4v8l-8 4-8-4z" fill="#e8c48a" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 7l8 4 8-4M10 11v8" fill="none" stroke="#8a6a3a" stroke-width="1.4"/><path d="M6 5l8 4" stroke="#8a6a3a" stroke-width="1.2"/></svg>',
  clap: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="8" width="16" height="10" rx="1.5" fill="#2b2d3a" style="stroke: var(--outline)" stroke-width="1.5"/><path d="M2 8l1-5 15 0-1 5z" fill="#fff" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 3l2 5M10 3l2 5M15 3l1.5 5" stroke="#20102c" stroke-width="1.6"/><path d="M5 12h10M5 15h7" stroke="#ff6b9a" stroke-width="1.4"/></svg>',
  pad: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5h10a4 4 0 0 1 4 4.5l-.5 4a2.5 2.5 0 0 1-4.3 1.4L12.5 13h-5l-1.7 1.9A2.5 2.5 0 0 1 1.5 13.5l-.5-4A4 4 0 0 1 5 5z" fill="#d1fae5" style="stroke: var(--outline)" stroke-width="1.5" stroke-linejoin="round"/><path d="M5.5 7.6v3.2M3.9 9.2h3.2" stroke="#20102c" stroke-width="1.5" stroke-linecap="round"/><circle cx="13.6" cy="8.4" r="1.2" fill="#16a34a"/><circle cx="15.6" cy="10.4" r="1.2" fill="#ff3348"/></svg>',
};
/* ---------- resultado de una partida ---------- */
const CROWN_SVG = '<svg viewBox="0 0 24 20"><path d="M2 17 L3 5 L8.5 10 L12 2 L15.5 10 L21 5 L22 17 Z" fill="currentColor" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const STAR_SVG = '<svg viewBox="0 0 24 22"><path d="M12 1.5l3.1 6.4 7 1-5.1 4.9 1.2 7L12 17.5l-6.2 3.3 1.2-7L1.9 8.9l7-1z" fill="currentColor" style="stroke: var(--outline)" stroke-width="1.8" stroke-linejoin="round"/></svg>';
/* ---------- el color de cada facción ---------- */
const FAC_COLOR = { animales: '#ff9a3c', nomuertos: '#5ef2c0', streamers: '#c084fc', heroes: '#ffcb3d', ciber: '#22e3ff', memes: '#a3e635', gamer: '#4ade80', olvidados: '#d6a96a', pop: '#ff6b9a' };

;
// Fans Of · Facción Animales Locos: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    bunny: { name: 'CrazyBunny', rarity: 'leader', rar: 'Líder', tag: 'Chaos Jump', desc: 'Salta sobre el grupo enemigo más grande y hace 50 de daño en área cada 8 s. Si cae, vuelve a los 12 s.' },
    squirrel: { name: 'MadSquirrel', rarity: 'basic', rar: 'Común', tag: 'Rápidas · x2', desc: 'Salen dos. Rápidas y frágiles: perfectas para distraer a las torres.' },
    beaver: { name: 'BoomBeaver', rarity: 'common', rar: 'Poco común', tag: 'Kamikaze', desc: 'Corre a la torre más cercana con dinamita y explota: 180 al edificio. Él no sobrevive, claro.' },
    fox: { name: 'SlyFox', rarity: 'rare', rar: 'Rara', tag: 'Invisible · x3', desc: 'Invisible hasta que ataca. Su primer golpe hace el triple y, si mata, vuelve a desaparecer.' },
    meercat: { name: 'MeerCat', rarity: 'rare', rar: 'Rara', tag: 'Cura aliados', desc: 'Enfermera con alas de ángel. Va detrás de tus tropas y cura a las que tiene delante. Casi no pega.' },
    junkcoon: { name: 'JunkCoon', rarity: 'rare', rar: 'Rara', tag: 'Daño en área', desc: 'Lanza bolsas de basura explosivas desde lejos. Ideal contra grupos de becarios.' },
    mechavaca: { name: 'MechaVaca', rarity: 'epic', rar: 'Épica', tag: 'Tanque + vaca', desc: 'Una vaca en un mecha rosa. Aguanta muchísimo y, cuando el mecha revienta, la vaca sale y sigue peleando.' },
    // v0.9.15: gashapón de cartas: un mata-sanadores y 3 hechizos por facción
    huron: { name: "HurónNinja", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Ninja del bosque: salta por encima de la primera línea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'animales' },
    sp_bellotas: { name: "Lluvia de bellotas", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Una tormenta de bellotas cae sobre la zona: 150 de daño a los enemigos (y un poco a los edificios).", gacha: true, fac: 'animales' },
    sp_botiquin: { name: "Botiquín del bosque", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Tiritas, hojas y mucho cariño: cura 170 a tus tropas de la zona.", gacha: true, fac: 'animales' },
    sp_pulgas: { name: "Pulgas", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Una plaga de pulgas: los enemigos de la zona se rascan sin parar y no pueden atacar durante 4 s.", gacha: true, fac: 'animales' },
});
Object.assign(TYPES, {
  squirrel: { top: 40, foot: '#7a3414' },
  fox:      { top: 44, foot: '#2b1622' },
  bunny:    { top: 66, foot: '#efe8ff' },
  beaver:   { top: 40, foot: '#5a3a20', spark: [3.2, -23] },
  meercat:  { top: 44, foot: '#b48a58' },
  junkcoon: { top: 44, foot: '#3b3d47' },
  mechavaca:{ top: 54, foot: '#b84f86' },
  vaca:     { top: 34, foot: '#efe8ff' },
  // v0.9.15: mata-sanadores
  huron: { top: 42, foot: "#5a3a20" },
});
Object.assign(ROLES, {
  bunny: 'tank', squirrel: 'swarm', beaver: 'buster', fox: 'assassin', meercat: 'support', junkcoon: 'ranged', mechavaca: 'tank',
  huron: 'assassin', sp_bellotas: 'spell', sp_botiquin: 'spell', sp_pulgas: 'spell',
});
Object.assign(FACTIONS, {
  animales: { name: 'Animales Locos', pname: 'Rabia', leader: 'bunny', units: ['squirrel', 'beaver', 'fox', 'meercat', 'junkcoon', 'mechavaca'], skin: 'p', base: 'LA MADRIGUERA', passive: 'RABIA', pkey: 'rage', passiveText: 'Cada animal pega un 10 % más por cada aliado que tenga cerca, hasta +50 %. Cuanto más juntos, más locos.', banner: 'Tus animales pegan +10 % por cada aliado cerca, hasta +50 %', trio: ['squirrel', 'bunny', 'fox'], kind: 'player', end: 'tu Madriguera', icon: 'flame', trioH: [82, 158, 100] },
});

;
// Fans Of · Facción No-Muertos: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // No-Muertos
    necrolord: { name: 'NecroLord', rarity: 'leader', rar: 'Líder', tag: 'Invoca', desc: 'Lanza rayos de sombra y cada 8 s levanta 2 esqueletos a su lado. Si cae del todo, vuelve a los 12 s.' },
    skeleton: { name: 'SkeletonCrew', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro esqueletos piratas, frágiles y muy rápidos. Rodean al enemigo y distraen a las torres.' },
    zombie: { name: 'CrunchZombie', rarity: 'common', rar: 'Poco común', tag: 'Lentos · x3', desc: 'Tres programadores convertidos en zombis por trabajar meses sin parar. Lentos pero duros, y no se quejan.' },
    ghostmage: { name: 'GhostMage', rarity: 'rare', rar: 'Rara', tag: 'A distancia', desc: 'Mago fantasma que lanza rayos de escarcha desde lejos. Cada impacto frena al enemigo.' },
    banshee: { name: 'Banshee', rarity: 'rare', rar: 'Rara', tag: 'Grito aturde', desc: 'Grita cada 7 s y aturde a los enemigos cercanos. Entre grito y grito, lanza ondas que golpean en área.' },
    skullknight: { name: 'SkullKnight', rarity: 'rare', rar: 'Rara', tag: 'Ralentiza', desc: 'Caballero esqueleto con espada rúnica de hielo: cada golpe frena al enemigo.' },
    stitchbrute: { name: 'StitchBrute', rarity: 'epic', rar: 'Épica', tag: 'Tanque tóxico', desc: 'Una mole cosida a trozos que va directa a por las torres. Aguanta muchísimo y, al morir, revienta en una nube tóxica.' },
    sombra: { name: "Sombra", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Una sombra sin cara: se desliza por encima de la pelea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'nomuertos' },
    sp_lapidas: { name: "Lluvia de lápidas", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen lápidas del cielo: 170 de daño y un pequeño aturdimiento a los enemigos de la zona.", gacha: true, fac: 'nomuertos' },
    sp_formol: { name: "Poción de formol", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Conserva a tus tropas como nuevas: cura 150 a las de la zona.", gacha: true, fac: 'nomuertos' },
    sp_eternas: { name: "Horas extra eternas", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se arrastran como zombis: andan y atacan a la mitad de velocidad durante 6 s.", gacha: true, fac: 'nomuertos' },
    sp_crunch: { name: "Crunch", rarity: 'epic', rar: 'Épica', tag: 'Hechizo · loco', desc: "Semana de crunch: tus tropas de la zona atacan el doble de rápido durante 6 s… pero se van quemando (pierden un 4 % de vida por segundo).", gacha: true, fac: 'nomuertos' },
});
Object.assign(TYPES, {
  necrolord:   { top: 64, foot: '#2a1840' },
  skeleton:    { top: 28, foot: '#efeadf' },
  zombie:      { top: 36, foot: '#5b4a3a' },
  ghostmage:   { top: 52, foot: null, hover: true },
  banshee:     { top: 46, foot: null, hover: true },
  skullknight: { top: 56, foot: '#2f3a5c' },
  stitchbrute: { top: 52, foot: '#6f8a62' },
  sombra: { top: 46, foot: null, hover: true },
});
Object.assign(ROLES, {
  necrolord: 'support', skeleton: 'swarm', zombie: 'swarm', ghostmage: 'ranged', banshee: 'control', skullknight: 'tank',
  stitchbrute: 'tank', sombra: 'assassin', sp_lapidas: 'spell', sp_formol: 'spell', sp_eternas: 'spell', sp_crunch: 'spell',
});
Object.assign(FACTIONS, {
  nomuertos: { name: 'No-Muertos', pname: 'Renacer', leader: 'necrolord', units: ['skeleton', 'zombie', 'ghostmage', 'banshee', 'skullknight', 'stitchbrute'], skin: 'u', base: 'LA CRIPTA', passive: 'RENACER', pkey: 'revive', passiveText: 'Cada no-muerto revive una vez, con el 60 % de su vida, poco después de caer. Los esqueletos invocados no.', banner: 'Cada no-muerto revive una vez con el 60 % de su vida', trio: ['ghostmage', 'necrolord', 'skullknight'], kind: 'undead', end: 'tu Cripta', icon: 'soul', trioH: [96, 158, 104] },
});

;
// Fans Of · Facción Streamers: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Streamers
    twitchking: { name: 'StreamKing', rarity: 'leader', rar: 'Líder', tag: 'En directo', desc: 'El rey del directo. Mientras siga en pie, los aliados que tiene cerca pegan un 30 % más.' },
    subswarm: { name: 'SubSwarm', rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres suscriptores con dedo de espuma. Frágiles, rápidos y muy entregados.' },
    hypebeast: { name: 'HypeBeast', rarity: 'common', rar: 'Poco común', tag: 'Rápido', desc: 'Fan con ropa de marca y hasta arriba de bebida energética. Pega rapidísimo.' },
    viralbot: { name: 'ViralBot', rarity: 'rare', rar: 'Rara', tag: 'Aturde', desc: 'Cámara voladora que graba clips: cada disparo aturde un instante al objetivo.' },
    snackmom: { name: 'SnackMom', rarity: 'rare', rar: 'Rara', tag: 'Cura aliados', desc: 'La madre del streamer va detrás de tus tropas y reparte bocadillos a las que tiene delante.' },
    hypetrain: { name: 'HypeTrain', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'El tren del hype va directo a por los edificios. No hay quien lo pare.' },
    banhammer: { name: 'BanHammer', rarity: 'epic', rar: 'Épica', tag: 'Área · empuja', desc: 'El moderador. Aguanta muchísimo y cada martillazo golpea en área y aparta a los enemigos.' },
    hater: { name: "Hater", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Escribe «ESTO ES MALÍSIMO» y salta a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'streamers' },
    sp_donaciones: { name: "Lluvia de donaciones", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen monedas de los fans: 130 de daño en la zona, y cada enemigo al que da te devuelve 0,3 de CAOS (hasta 1,5).", gacha: true, fac: 'streamers' },
    sp_merienda: { name: "Pausa para merendar", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "La madre del streamer trae la merienda: cura 160 a tus tropas de la zona.", gacha: true, fac: 'streamers' },
    sp_baneo: { name: "Ban temporal", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "El moderador banea a los enemigos de la zona: desaparecen 3 s y no pueden hacer nada.", gacha: true, fac: 'streamers' },
});
Object.assign(TYPES, {
  twitchking:  { top: 63, foot: '#2b2d3a' },
  subswarm:    { top: 34, foot: '#f5f5f5' },
  hypebeast:   { top: 40, foot: '#f5f5f5' },
  viralbot:    { top: 44, foot: null, hover: true, jet: true },
  snackmom:    { top: 46, foot: '#f472b6' },
  hypetrain:   { top: 56, foot: null },
  banhammer:   { top: 66, foot: '#14532d' },
  hater: { top: 50, foot: "#334155" },
});
Object.assign(ROLES, {
  twitchking: 'tank', subswarm: 'swarm', hypebeast: 'assassin', viralbot: 'ranged', snackmom: 'support', hypetrain: 'buster',
  banhammer: 'tank', hater: 'assassin', sp_donaciones: 'spell', sp_merienda: 'spell', sp_baneo: 'spell',
});
Object.assign(FACTIONS, {
  streamers: { name: 'Streamers', pname: 'Hype', leader: 'twitchking', units: ['subswarm', 'hypebeast', 'viralbot', 'snackmom', 'hypetrain', 'banhammer'], skin: 's', base: 'EL PLATÓ', passive: 'HYPE', pkey: 'hype', passiveText: 'Cada bot que despides suma espectadores al chat. Cada 3, todo tu equipo ataca un 5 % más rápido (hasta +25 %). Si pierdes una torre, el chat se va.', banner: 'Cada 3 bajas, tu equipo ataca un 5 % más rápido (hasta +25 %)', trio: ['hypebeast', 'twitchking', 'viralbot'], kind: 'stream', end: 'tu Plató', icon: 'chat', trioH: [84, 150, 92] },
});

;
// Fans Of · Facción Héroes: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Héroes
    epicchampion: { name: 'EpicChampion', rarity: 'leader', rar: 'Líder', tag: 'Team Fight', desc: 'Cada 8 s grita ¡Team Fight! y todos los aliados cercanos dan a la vez un golpe extra con +50 % de daño.' },
    cupidarcher: { name: 'CupidArcher', rarity: 'common', rar: 'Poco común', tag: 'A distancia', desc: 'Un querubín con arco que dispara flechas rápidas desde lejos.' },
    hoplite: { name: 'Hoplites', rarity: 'basic', rar: 'Común', tag: 'Lanzas · x3', desc: 'Tres soldados con escudo y lanza larga. Aguantan bien en grupo.' },
    shieldmaiden: { name: 'ShieldMaiden', rarity: 'rare', rar: 'Rara', tag: 'Blindada', desc: 'Valquiria con escudo: recibe un 35 % menos de daño. Perfecta para ir delante.' },
    thundergod: { name: 'ThunderGod', rarity: 'rare', rar: 'Rara', tag: 'Rayo en cadena', desc: 'Dios del trueno: su rayo salta del objetivo a otros 2 enemigos cercanos.' },
    medusa: { name: 'Medusa', rarity: 'rare', rar: 'Rara', tag: 'Petrifica', desc: 'Cada 8 s se baja las gafas de sol y petrifica a los enemigos cercanos.' },
    minotaur: { name: 'Minotaur', rarity: 'epic', rar: 'Épica', tag: 'Embestida', desc: 'Mole con hacha doble. Si llega corriendo, su primer golpe hace más del doble y aturde.' },
    arpia: { name: "Arpía", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Mitad pájaro y muy mal humor: vuela por encima de la pelea y cae sobre el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'heroes' },
    sp_rayo: { name: "Rayo divino", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Un dios enfadado lanza un rayo: 260 de daño en una zona pequeña.", gacha: true, fac: 'heroes' },
    sp_ambrosia: { name: "Ambrosía", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "La bebida de los dioses: cura 200 a tus tropas de la zona.", gacha: true, fac: 'heroes' },
    sp_nerfeo: { name: "Nerfeo divino", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los dioses publican un parche: los enemigos de la zona encogen y pegan un 40 % menos durante 6 s.", gacha: true, fac: 'heroes' },
});
Object.assign(TYPES, {
  epicchampion:{ top: 68, foot: '#a16207' },
  cupidarcher: { top: 42, foot: null, hover: true },
  hoplite:     { top: 40, foot: '#7a4a1a' },
  shieldmaiden:{ top: 50, foot: '#5b6787' },
  thundergod:  { top: 56, foot: null, hover: true },
  medusa:      { top: 50, foot: '#15803d' },
  minotaur:    { top: 60, foot: '#3b2a1e' },
  arpia: { top: 46, foot: null, hover: true },
});
Object.assign(ROLES, {
  epicchampion: 'tank', cupidarcher: 'ranged', hoplite: 'swarm', shieldmaiden: 'tank', thundergod: 'ranged', medusa: 'control',
  minotaur: 'tank', arpia: 'assassin', sp_rayo: 'spell', sp_ambrosia: 'spell', sp_nerfeo: 'spell',
});
Object.assign(FACTIONS, {
  heroes:    { name: 'Héroes', pname: 'Experiencia', leader: 'epicchampion', units: ['cupidarcher', 'hoplite', 'shieldmaiden', 'thundergod', 'medusa', 'minotaur'], skin: 'h', base: 'EL TEMPLO', passive: 'EXPERIENCIA', chip: 'NIVEL', pkey: 'xp', passiveText: 'Cada bot que despides da experiencia a todo tu ejército: cada 3 bajas subís de nivel, +5 % de vida y daño, hasta nivel 5.', banner: 'Cada 3 bajas, +5 % de vida y daño a todo tu ejército', trio: ['shieldmaiden', 'epicchampion', 'thundergod'], kind: 'hero', end: 'tu Templo', icon: 'star', trioH: [104, 156, 104] },
});

;
// Fans Of · Facción Ciberpunks: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Ciberpunks
    cybermarine: { name: 'CyberMarine', rarity: 'leader', rar: 'Líder', tag: 'Orbital Drop', desc: 'Marine con armadura y fusil rápido. Cada 9 s le caen del cielo 2 drones de apoyo.' },
    nanobot: { name: 'NanoBots', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro robots diminutos y rápidos que rodean al enemigo.' },
    cyberninja: { name: 'CyberNinja', rarity: 'common', rar: 'Poco común', tag: 'Teletransporte', desc: 'Ninja con katana de neón: cada 5 s se teletransporta hacia su objetivo.' },
    techdroid: { name: 'TechDroid', rarity: 'rare', rar: 'Rara', tag: 'Repara', desc: 'Droide de soporte: va detrás de tus tropas y repara a las que tiene delante.' },
    hackerkid: { name: 'HackerKid', rarity: 'rare', rar: 'Rara', tag: 'Hackea torres', desc: 'Cada 8 s hackea la torre enemiga más cercana y la deja 3,5 s sin disparar.' },
    neonsniper: { name: 'NeonSniper', rarity: 'rare', rar: 'Rara', tag: 'Francotiradora', desc: 'Dispara muy despacio, pero desde muy lejos y con muchísimo daño.' },
    siegemech: { name: 'SiegeMech', rarity: 'epic', rar: 'Épica', tag: 'Artillería', desc: 'Mecha de asedio con cañón: daño en área desde lejos. Lento pero demoledor.' },
    dron: { name: "DronCazador", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Dron de caza: vuela por encima de la pelea y se lanza a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'ciber' },
    sp_orbital: { name: "Ataque orbital", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Un satélite marca la zona y, un segundo después, dispara: 240 de daño.", gacha: true, fac: 'ciber' },
    sp_nanobots: { name: "Parche de nanobots", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Nanobots que reparan: curan 130 a tus tropas de la zona y les dan un escudo de 60.", gacha: true, fac: 'ciber' },
    sp_update: { name: "Actualización obligatoria", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se quedan «instalando la actualización 1 de 47»: no se mueven ni atacan durante 3 s.", gacha: true, fac: 'ciber' },
});
Object.assign(TYPES, {
  cybermarine: { top: 62, foot: '#1f2937' },
  drone:       { top: 24, foot: null, hover: true, jet: true },
  nanobot:     { top: 24, foot: '#4b5563' },
  cyberninja:  { top: 42, foot: '#111827' },
  techdroid:   { top: 40, foot: null, hover: true, jet: true },
  hackerkid:   { top: 38, foot: '#111827' },
  neonsniper:  { top: 42, foot: '#1f2937' },
  siegemech:   { top: 60, foot: '#1f2937' },
  dron: { top: 40, foot: null, hover: true },
});
Object.assign(ROLES, {
  cybermarine: 'support', nanobot: 'swarm', cyberninja: 'assassin', techdroid: 'support', hackerkid: 'control',
  neonsniper: 'ranged', siegemech: 'tank', dron: 'assassin', sp_orbital: 'spell', sp_nanobots: 'spell', sp_update: 'spell',
});
Object.assign(FACTIONS, {
  ciber:     { name: 'Ciberpunks', pname: 'Escudos', leader: 'cybermarine', units: ['nanobot', 'cyberninja', 'techdroid', 'hackerkid', 'neonsniper', 'siegemech'], skin: 'c', base: 'EL BÚNKER', passive: 'ESCUDOS', pkey: 'shield', passiveText: 'Cada unidad lleva un escudo de plasma del 25 % de su vida que se recarga si pasa 3 s sin recibir daño.', banner: 'Escudo de plasma del 25 % que se recarga a los 3 s sin daño', trio: ['cyberninja', 'cybermarine', 'neonsniper'], kind: 'ciber', end: 'tu Búnker', icon: 'shield', trioH: [92, 150, 92] },
});

;
// Fans Of · Facción Memes: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Memes
    memelord: { name: 'MemeLord', rarity: 'leader', rar: 'Líder', tag: 'Carta viral', desc: 'Cada 7 s juega una carta al azar: curación, aturdir, bola de fuego o invocar perros.' },
    suchdog: { name: 'SuchDog', rarity: 'basic', rar: 'Común', tag: 'Rápidos · x2', desc: 'Dos perros muy wow. Corren mucho y muerden más.' },
    gifblaster: { name: 'GifBlaster', rarity: 'common', rar: 'Poco común', tag: 'Ráfagas', desc: 'Dispara GIFs en bucle a toda velocidad. Poco daño por disparo, pero no para.' },
    synthcat: { name: 'SynthCat', rarity: 'rare', rar: 'Rara', tag: 'Daño en área', desc: 'Un gato con teclado: sus notas explotan en área. Nadie sabe por qué.' },
    trollbot: { name: 'TrollBot', rarity: 'rare', rar: 'Rara', tag: 'Provoca', desc: 'Obliga a los enemigos y torres cercanos a atacarle a él. Aguanta y se ríe.' },
    stonks: { name: 'Stonks', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'Ejecutivo que solo ataca edificios: cada golpe pega un 15 % más que el anterior.' },
    chonkcat: { name: 'ChonkCat', rarity: 'epic', rar: 'Épica', tag: 'Aplasta', desc: 'Un gato enorme. Cada 6 s se sienta encima de los enemigos cercanos y los aturde.' },
    clickbait: { name: "Clickbait", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "«¡NO VAS A CREER A QUIÉN ATACA!»: salta a por el sanador o el tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'memes' },
    sp_gatos: { name: "Lluvia de gatos", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Llueven gatos (enfadados): 120 de daño en una zona grande y, a veces, cae uno gordo que hace el doble.", gacha: true, fac: 'memes' },
    sp_likes: { name: "Like masivo", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Mil likes de golpe: curan 140 a tus tropas de una zona grande.", gacha: true, fac: 'memes' },
    sp_confusion: { name: "Confusión", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Nadie entiende el meme: los enemigos de la zona se pelean entre ellos durante 3 s.", gacha: true, fac: 'memes' },
});
Object.assign(TYPES, {
  memelord:    { top: 60, foot: '#27272a' },
  suchdog:     { top: 36, foot: '#e8a04a' },
  gifblaster:  { top: 44, foot: '#f5f5f5' },
  synthcat:    { top: 40, foot: '#f59e0b' },
  trollbot:    { top: 56, foot: '#4b5563' },
  stonks:      { top: 52, foot: '#111827' },
  chonkcat:    { top: 54, foot: null },
  clickbait: { top: 44, foot: "#1f2937" },
});
Object.assign(ROLES, {
  memelord: 'support', suchdog: 'swarm', gifblaster: 'ranged', synthcat: 'ranged', trollbot: 'tank', stonks: 'buster',
  chonkcat: 'tank', clickbait: 'assassin', sp_gatos: 'spell', sp_likes: 'spell', sp_confusion: 'spell',
});
Object.assign(FACTIONS, {
  memes:     { name: 'Memes', pname: 'RNG', leader: 'memelord', units: ['suchdog', 'gifblaster', 'synthcat', 'trollbot', 'stonks', 'chonkcat'], skin: 'm', base: 'EL FORO', passive: 'RNG', pkey: 'rng', passiveText: 'Cada unidad sale con una mutación al azar: gigante, turbo, de cristal o normal. Nunca sabes lo que va a salir.', banner: 'Cada unidad sale con una mutación al azar', trio: ['suchdog', 'memelord', 'trollbot'], kind: 'meme', end: 'tu Foro', icon: 'dice', trioH: [74, 150, 104] },
});

;
// Fans Of · Facción Comunidad Gamer: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Comunidad Gamer (v0.9.13)
    progamer: { name: 'ProGamer', rarity: 'leader', rar: 'Líder', tag: 'Combo', desc: 'Campeón de torneos con un teclado como espada. Ataca rapidísimo y cada 4.º golpe es un ¡COMBO!: triple de daño y aturde. Si cae, vuelve a los 12 s.' },
    noobs: { name: 'Noobs', rarity: 'basic', rar: 'Común', tag: 'Salen 3', desc: 'Tres novatos con gorro de hélice. No saben jugar, pero le ponen muchas ganas.' },
    speedrunner: { name: 'Speedrunner', rarity: 'common', rar: 'Poco común', tag: 'Rompe torres', desc: 'Se salta a los enemigos (como en sus partidas) y corre directa a por las torres. Nadie corre más que ella.' },
    modder: { name: 'Modder', rarity: 'rare', rar: 'Rara', tag: 'Repara', desc: 'Arregla el juego mejor que la empresa: va detrás de tus tropas y repara a las que tiene delante.' },
    coleccionista: { name: 'Coleccionista', rarity: 'rare', rar: 'Rara', tag: 'Disco que rebota', desc: 'Lanza sus juegos en disco (los físicos, los de verdad). Cada disco rebota a otro enemigo cercano.' },
    ragequitter: { name: 'RageQuitter', rarity: 'rare', rar: 'Rara', tag: 'Explota al caer', desc: 'Pierde y se enfada. Al caer, tira el mando y explota: 100 de daño a los enemigos de alrededor.' },
    recreativa: { name: 'Recreativa', rarity: 'epic', rar: 'Épica', tag: 'Tanque + noobs', desc: 'Una máquina arcade con piernas. Aguanta muchísimo y, cuando cae, salen 2 noobs a seguir jugando.' },
    campero: { name: "Campero", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Sale escondido en un arbusto y, cuando ve a un sanador o a un tirador, salta a por él. A esos les hace el doble de daño.", gacha: true, fac: 'gamer' },
    sp_critico: { name: "Golpe crítico", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "¡CRÍTICO! Un golpe enorme en una zona pequeña: 300 de daño.", gacha: true, fac: 'gamer' },
    sp_review: { name: "Review bombing", rarity: 'epic', rar: 'Épica', tag: 'Hechizo · loco', desc: "La comunidad llena la tienda de reseñas de 1 estrella: las torres y la sede del rival en la zona reciben un 40 % más de daño durante 8 s.", gacha: true, fac: 'gamer' },
    sp_energetica: { name: "Bebida energética", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Una lata para todos: cura 120 a tus tropas de la zona y atacan un 30 % más rápido durante 5 s.", gacha: true, fac: 'gamer' },
    sp_ping: { name: "Ping de 999", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Lag horrible: los enemigos de la zona dan un salto hacia atrás y se quedan congelados 1 s.", gacha: true, fac: 'gamer' },
});
Object.assign(TYPES, {
  progamer:    { top: 58, foot: '#1f2937' }, noobs: { top: 34, foot: '#1f2937' }, speedrunner: { top: 42, foot: '#f5f5f5' }, modder: { top: 46, foot: '#1f2937' },
  coleccionista: { top: 46, foot: '#1f2937' }, ragequitter: { top: 52, foot: '#1f2937' }, recreativa: { top: 68, foot: '#1f2937' },
  campero: { top: 46, foot: "#3f6212" },
});
Object.assign(ROLES, {
  progamer: 'tank', noobs: 'swarm', speedrunner: 'buster', modder: 'support', coleccionista: 'ranged', ragequitter: 'assassin',
  recreativa: 'tank', campero: 'assassin', sp_critico: 'spell', sp_review: 'spell', sp_energetica: 'spell', sp_ping: 'spell',
});
Object.assign(FACTIONS, {
  gamer:     { name: 'Comunidad Gamer', los: 'los Gamers', corr: 'Gamers corrompidos', pname: 'Comunidad', leader: 'progamer', units: ['noobs', 'speedrunner', 'modder', 'coleccionista', 'ragequitter', 'recreativa'], skin: 'g', base: 'LA LAN PARTY', passive: 'COMUNIDAD', chip: 'EQUIPO', pkey: 'community', passiveText: 'Juntos son más fuertes: todo tu equipo pega un 5 % más por cada tipo distinto de unidad que tengas en el campo, hasta +30 %.', banner: '+5 % de daño por cada tipo distinto de unidad en el campo (hasta +30 %)', trio: ['speedrunner', 'progamer', 'recreativa'], kind: 'gamer', end: 'tu LAN Party', icon: 'pad', trioH: [92, 150, 132] },
});

;
// Fans Of · Facción Olvidados: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Olvidados (v0.9.13)
    vikingo: { name: 'VikingoPerdido', rarity: 'leader', rar: 'Líder', tag: 'Muro de escudos', desc: 'Lleva años perdido en el sótano. Cada 8 s levanta un muro de escudos: él y sus aliados cercanos reciben una barrera dorada que para 80 de daño. Si cae, vuelve a los 12 s.' },
    swarmbug: { name: 'SwarmBugs', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro bichos de un juego de estrategia que nunca salió. Rapidísimos y con muchas ganas de morder.' },
    vikingsquad: { name: 'Vikingos', rarity: 'common', rar: 'Poco común', tag: 'Salen 3', desc: 'Tres vikingos que se perdieron en un juego cancelado. Con escudo y espada, aguantan bien en grupo.' },
    retromarine: { name: 'RetroMarine', rarity: 'rare', rar: 'Rara', tag: 'Ráfagas', desc: 'Marine espacial de 1998 con hombreras enormes. Dispara ráfagas rapidísimas desde lejos.' },
    ghostagent: { name: 'GhostAgent', rarity: 'rare', rar: 'Rara', tag: 'Invisible · francotirador', desc: 'Agente de un juego que se canceló en secreto. Sale invisible y su primer disparo hace el doble. Si derriba a alguien, vuelve a desaparecer.' },
    rockracer: { name: 'RockRacer', rarity: 'rare', rar: 'Rara', tag: 'Rompe torres', desc: 'Un coche de carreras con lanzamisiles. Corre muchísimo y solo dispara a los edificios.' },
    titanbeta: { name: 'TitánBeta', rarity: 'epic', rar: 'Épica', tag: 'Furia', desc: 'Un gigante de un juego que se quedó en la beta. Con menos de la mitad de vida se enfada: pega un 50 % más y anda más rápido.' },
    espia: { name: "EspíaCancelado", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Protagonista de un juego de espías que nunca salió: salta por encima de la pelea y cae junto al sanador o al tirador enemigo. A esos les hace el doble de daño.", gacha: true, fac: 'olvidados' },
    sp_cartuchos: { name: "Lluvia de cartuchos", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Caen cartuchos de juegos olvidados: 150 de daño en la zona.", gacha: true, fac: 'olvidados' },
    sp_parchefan: { name: "Parche de la comunidad", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Los fans arreglan lo que la empresa abandonó: cura 160 a tus tropas de la zona.", gacha: true, fac: 'olvidados' },
    sp_cancelado: { name: "Juego cancelado", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "Los enemigos de la zona se quedan en gris, como un juego cancelado: no hacen nada durante 3 s.", gacha: true, fac: 'olvidados' },
});
Object.assign(TYPES, {
  vikingo:     { top: 62, foot: '#5a3a20' }, swarmbug: { top: 22, foot: null }, vikingsquad: { top: 38, foot: '#5a3a20' }, retromarine: { top: 50, foot: '#365314' },
  ghostagent:  { top: 46, foot: '#1f2937' }, rockracer: { top: 28, foot: null }, titanbeta: { top: 66, foot: '#44403c' },
  espia: { top: 49, foot: "#1f2937" },
});
Object.assign(ROLES, {
  vikingo: 'tank', swarmbug: 'swarm', vikingsquad: 'swarm', retromarine: 'ranged', ghostagent: 'assassin', rockracer: 'buster',
  titanbeta: 'tank', espia: 'assassin', sp_cartuchos: 'spell', sp_parchefan: 'spell', sp_cancelado: 'spell',
});
Object.assign(FACTIONS, {
  olvidados: { name: 'Olvidados', pname: 'Nostalgia', leader: 'vikingo', units: ['swarmbug', 'vikingsquad', 'retromarine', 'ghostagent', 'rockracer', 'titanbeta'], skin: 'o', base: 'EL ALMACÉN', passive: 'NOSTALGIA', pkey: 'nostalgia', passiveText: 'Nadie se acuerda de ellos: las torres y la base enemigas no les disparan hasta que llevan 3 s a su alcance.', banner: 'Las torres enemigas tardan 3 s en acordarse de cada unidad tuya', trio: ['retromarine', 'vikingo', 'titanbeta'], kind: 'olv', end: 'tu Almacén', icon: 'box', trioH: [96, 150, 124] },
});

;
// Fans Of · Facción Cultura Pop: sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.cards, {
    // Cultura Pop (v0.9.13)
    directora: { name: 'LaDirectora', rarity: 'leader', rar: 'Líder', tag: '¡Acción!', desc: 'Dirige la batalla con su megáfono. Cada 8 s grita ¡ACCIÓN! y sus aliados cercanos atacan un 40 % más rápido y corren más durante 4 s. Si cae, vuelve a los 12 s.' },
    extras: { name: 'Extras', rarity: 'basic', rar: 'Común', tag: 'Salen 4', desc: 'Cuatro extras con disfraz de cartón. Cobran poco y se caen enseguida, pero distraen a las torres.' },
    doble: { name: 'DobleDeAcción', rarity: 'common', rar: 'Poco común', tag: 'Acrobacias', desc: 'El doble que rueda las escenas peligrosas. Cada 5 s da un salto acrobático hasta su objetivo.' },
    detective: { name: 'Detective', rarity: 'rare', rar: 'Rara', tag: 'Marca al enemigo', desc: 'Encuentra el punto débil: cada disparo marca al enemigo 4 s y todo tu equipo le hace un 25 % más de daño.' },
    heroe: { name: 'HéroeDeSaldo', rarity: 'rare', rar: 'Rara', tag: 'Vuela · blindado', desc: 'Superhéroe de película barata, con capa de cortina. Vuela y recibe un 30 % menos de daño.' },
    spoiler: { name: 'Spoiler', rarity: 'rare', rar: 'Rara', tag: 'Aturde', desc: 'Grita el final de la película cada 7 s: los enemigos cercanos se quedan en shock 1,3 s. Entre grito y grito, tira periódicos.' },
    kaiju: { name: 'KaijuDeGoma', rarity: 'epic', rar: 'Épica', tag: 'Rompe torres · pisotón', desc: 'Un monstruo de película (es un actor con un disfraz de goma). Va a por los edificios y cada pisotón da también a los enemigos de alrededor.' },
    paparazzi: { name: "Paparazzi", rarity: 'epic', rar: 'Épica', tag: 'Mata-sanadores', desc: "Salta a por el sanador o el tirador enemigo y lo deslumbra con el flash (1 s sin moverse). A esos les hace el doble de daño.", gacha: true, fac: 'pop' },
    sp_taquilla: { name: "Explosión de taquilla", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · daño', desc: "Una explosión de 200 millones de presupuesto: 170 de daño en una zona grande.", gacha: true, fac: 'pop' },
    sp_maquillaje: { name: "Maquillaje de rodaje", rarity: 'rare', rar: 'Rara', tag: 'Hechizo · cura', desc: "Un retoque rápido antes de la toma: cura 160 a tus tropas de la zona.", gacha: true, fac: 'pop' },
    sp_remake: { name: "Remake", rarity: 'legendary', rar: 'Legendaria', tag: 'Hechizo · loco', desc: "El enemigo más fuerte de la zona sale en versión remake: más pequeño, con un 35 % menos de vida y pegando menos durante 10 s. Y más caro.", gacha: true, fac: 'pop' },
});
Object.assign(TYPES, {
  directora:   { top: 58, foot: '#3b2a1e' }, extras: { top: 32, foot: '#57534e' }, doble: { top: 42, foot: '#1f2937' }, detective: { top: 48, foot: '#3f2d20' },
  heroe:       { top: 50, foot: null, hover: true }, spoiler: { top: 46, foot: '#14532d' }, kaiju: { top: 64, foot: null },
  paparazzi: { top: 46, foot: "#1e3a8a" },
});
Object.assign(ROLES, {
  directora: 'support', extras: 'swarm', doble: 'assassin', detective: 'ranged', heroe: 'tank', spoiler: 'control',
  kaiju: 'buster', paparazzi: 'assassin', sp_taquilla: 'spell', sp_maquillaje: 'spell', sp_remake: 'spell',
});
Object.assign(FACTIONS, {
  pop:       { name: 'Cultura Pop', los: 'los de Cultura Pop', corr: 'Cultura Pop corrompida', pname: 'Secuela', leader: 'directora', units: ['extras', 'doble', 'detective', 'heroe', 'spoiler', 'kaiju'], skin: 'k', base: 'EL ESTUDIO', passive: 'SECUELA', pkey: 'sequel', passiveText: 'Toda buena película tiene secuela: cuando una de tus unidades cae, 3 de cada 10 veces vuelve en versión «2», más pequeña y con la mitad de vida.', banner: '3 de cada 10 unidades que caen vuelven en versión «2»', trio: ['heroe', 'directora', 'kaiju'], kind: 'pop', end: 'tu Estudio', icon: 'clap', trioH: [100, 150, 132] },
});

;
// Fans Of · RETOS PARA JUEGOS LIGEROS: misiones diarias, semanales y logros sin oro, gemas ni pase de core.
// El SISTEMA es común (qué misiones salen cada día, cómo se cuentan los avisos, qué está listo para cobrar);
// el juego pone sus DATOS y sus FIRMAS (dónde guarda, cómo paga, qué día es). Las pantallas son del juego.
// Uso:  const RETOS_X = RETOSL.crear({ save: () => SAVE, guardar, pagar, diarias, semanales, logros, nDiarias: 3, nSemanales: 2 });
//   save()          el objeto de la partida del juego (se guarda tal cual en la nube); aquí se usa su campo `retos`
//   guardar()       guarda la partida (y avisa a la cuenta) tras cada cambio
//   pagar(r, tipo)  entrega el premio r (el juego sabe en qué moneda); tipo: 'diaria' | 'semanal' | 'logro'
//   diarias, semanales   [{ id, txt, goal, ev, r }]: cada día/semana salen n de la lista, las mismas para todo el mundo
//   logros               [{ id, txt, goal, ev, r }]: se miden contra el total de toda la vida de ese evento
// El juego avisa de lo que pasa con evento(ev, n) (suma) o maximo(ev, n) (se queda con el mayor). Para el resto de reglas del
// proyecto (textos en español con tr(), monedas ganada/comprada) ver docs/guia/core/retos.md.
// Nota: retos.js (el de Rumble, TD y Survivors) no usa esto todavía; su migración está en docs/decisiones/023.
'use strict';
const RETOSL = (() => {
  const dosCifras = n => String(n).padStart(2, '0');
  const diaDe = d => d.getFullYear() + '-' + dosCifras(d.getMonth() + 1) + '-' + dosCifras(d.getDate());
  function lunesDe(d) { const atras = (d.getDay() + 6) % 7; return diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - atras)); }
  function semillaDe(texto) { let h = 7; for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // n misiones de la lista, siempre las mismas para la misma clave (el día o la semana)
  function sortea(lista, n, clave) {
    const R = azar(semillaDe(clave)), resto = lista.slice(), salen = [];
    while (salen.length < n && resto.length) salen.push(resto.splice(Math.floor(R() * resto.length), 1)[0]);
    return salen.map(m => ({ id: m.id, prog: 0, cobrada: false }));
  }

  function crear(cfg) {
    const nD = cfg.nDiarias || 3, nS = cfg.nSemanales || 2;
    const hoy = cfg.hoy || (() => new Date());
    function datos() {
      const s = cfg.save(); if (!s.retos) s.retos = { dia: null, semana: null, total: {}, logros: {} };
      return s.retos;
    }
    // renueva las listas cuando cambia el día o la semana (o si la lista de datos cambió)
    function repasa() {
      const r = datos(), ahora = hoy(), dia = diaDe(ahora), sem = lunesDe(ahora);
      const cambioD = !r.dia || r.dia.clave !== dia || r.dia.lista.length !== Math.min(nD, cfg.diarias.length) || r.dia.lista.some(m => !cfg.diarias.some(x => x.id === m.id));
      const cambioS = !r.semana || r.semana.clave !== sem || r.semana.lista.length !== Math.min(nS, cfg.semanales.length) || r.semana.lista.some(m => !cfg.semanales.some(x => x.id === m.id));
      if (cambioD) r.dia = { clave: dia, lista: sortea(cfg.diarias, nD, 'd' + dia) };
      if (cambioS) r.semana = { clave: sem, lista: sortea(cfg.semanales, nS, 'w' + sem) };
      if (cambioD || cambioS) cfg.guardar();
      return r;
    }
    const defDe = (p, id) => (p === 'l' ? cfg.logros : p === 'd' ? cfg.diarias : cfg.semanales).find(x => x.id === id);

    // el juego avisa de lo que pasa: suma n a las misiones de ese evento y al total de toda la vida
    function evento(ev, n) {
      n = n === undefined ? 1 : n; if (!(n > 0)) return;
      const r = repasa();
      for (const lista of [r.dia.lista, r.semana.lista]) {
        const p = lista === r.dia.lista ? 'd' : 's';
        for (const m of lista) { const d = defDe(p, m.id); if (d && d.ev === ev && !m.cobrada) m.prog = Math.min(d.goal, m.prog + n); }
      }
      r.total[ev] = (r.total[ev] || 0) + n; cfg.guardar();
    }
    // como evento, pero para lo que se mide por el mejor valor (el rango más alto alcanzado)
    function maximo(ev, n) {
      const r = repasa(); if (!(n > (r.total[ev] || 0))) return;
      r.total[ev] = n; cfg.guardar();
    }

    // lo que enseña la pantalla: [{ id, txt, goal, prog, r, listo, cobrada }]
    function lista(p) {
      const r = repasa();
      if (p === 'l') return cfg.logros.map(d => { const prog = Math.min(d.goal, r.total[d.ev] || 0); return { id: d.id, txt: d.txt, goal: d.goal, prog, r: d.r, listo: prog >= d.goal, cobrada: !!r.logros[d.id] }; });
      const mias = p === 'd' ? r.dia.lista : r.semana.lista;
      return mias.map(m => { const d = defDe(p, m.id); return { id: m.id, txt: d.txt, goal: d.goal, prog: m.prog, r: d.r, listo: m.prog >= d.goal, cobrada: m.cobrada }; });
    }
    function cobrar(p, id) {
      const r = repasa(), d = defDe(p, id); if (!d) return false;
      if (p === 'l') { if (r.logros[id] || (r.total[d.ev] || 0) < d.goal) return false; r.logros[id] = 1; }
      else { const m = (p === 'd' ? r.dia.lista : r.semana.lista).find(x => x.id === id); if (!m || m.cobrada || m.prog < d.goal) return false; m.cobrada = true; }
      cfg.pagar(d.r, p === 'l' ? 'logro' : p === 'd' ? 'diaria' : 'semanal'); cfg.guardar(); return true;
    }
    // cuántos premios esperan en cada lista (para el globo del botón)
    function listos(p) { return lista(p).filter(x => x.listo && !x.cobrada).length; }
    function listosTodos() { return listos('d') + listos('s') + listos('l'); }
    return { evento, maximo, lista, cobrar, listos, listosTodos };
  }
  return { crear };
})();

;
// Fans Of Pets · PT: el único objeto global del juego. Cada archivo cuelga de él sus piezas (PT.Bebe, PT.casos, PT.pantallas…) en vez de
// soltar variables globales; principal.js las compone al arrancar. Capas (docs/calidad/ARQUITECTURA.md): dominio/ (las reglas, puras),
// aplicacion/ (los casos de uso), adaptadores/ (pantalla, dibujo, partida guardada, reloj, sonido) y principal.js (la composición).
'use strict';
const PT = {};
// un resultado de dominio: lo que ha salido bien, o un error con nombre (nunca una excepción por una regla incumplida)
PT.ok = valor => ({ ok: true, valor });
PT.error = (error, datos) => ({ ok: false, error, datos });

;
// Fans Of Pets · CRIATURAS: el catálogo de las 72 criaturas (los 8 personajes de cada una de las 9 facciones: líder, 6 unidades y mata-sanadores).
// Son datos, no reglas: los nombres y la rareza salen de las cartas de core (core/js/serie/facciones/<facción>.js) y el color, de FAC_COLOR
// (core/js/serie/iconos.js); aquí no se copia nada de la serie. Necesita que esos archivos se hayan cargado antes. El dominio lo recibe.
'use strict';
PT.criaturas = (() => {
  const lista = FACTION_ORDER.flatMap(fac => {
    const F = FACTIONS[fac];
    return [F.leader, ...F.units, PETS.mataSanadores[fac]].map(k => ({ id: fac + ':' + k, fac, carta: k, nombre: CFG.cards[k].name, rareza: CFG.cards[k].rarity }));
  });
  return {
    lista,
    facciones: FACTION_ORDER.slice(),
    busca: id => lista.find(c => c.id === id) || null,
    color: fac => FAC_COLOR[fac] || '#ff9a3c',
    nombre: c => tr(c.nombre),
    faccion: fac => tr(FACTIONS[fac].name),
  };
})();

;
// Fans Of Pets · ANCLAS: dónde está la cara en cada plantilla lisa (docs/pets/arte.md), medido una vez sobre el monigote y válido para
// toda criatura dibujada encima (el editor conserva la pose). Son datos, en fracciones del dibujo: los dos ojos (centro x, y y radios
// rx, ry) y la boca (x, y). Con ellos arte.js coloca las piezas de la cara viva (caras.js: ojos y boca) por el marco de la cara.
// Toda pose tiene cara viva (regla de Arkioner, 2-11-2026: «todo siempre con despieces»): en dientes, cara y dormir los ojos del molde
// van cerrados o apretados y se miden sobre el trazo. La pose base de niña, adolescente y adulta es la de su personalidad (una por rama,
// sobre el molde de adulta las dos últimas); las jefas van sobre el monigote liso de adulta.
// ENCUADRE dice cómo recortar.py (modo molde) encajó cada plantilla en el lienzo de 640 (escala y desplazamiento, en fracciones):
// las anclas se miden sobre el dibujo de Yoshi y de() las devuelve ya en el lienzo.
'use strict';
PT.anclas = (() => {
  const ENCUADRE = {
    'bebe-base': [0.8279, 0.0852, 0.0778], 'bebe-comer': [0.8279, 0.0852, 0.0778], 'bebe-beber': [0.8279, 0.0852, 0.0778],
    'bebe-bano': [0.84, 0.0755, 0.0776], 'bebe-ducha': [0.7296, 0.1359, 0.1746],
    'bebe-dientes': [0.8279, 0.0852, 0.0778], 'bebe-cara': [0.7422, 0.1285, 0.1604], 'bebe-dormir': [0.7765, 0.1095, 0.1463],
    'nino-liso': [0.8589, 0.0479, 0.0681], 'nino-base-loco': [0.8579, 0.0472, 0.0691], 'nino-comer': [0.8589, 0.0479, 0.0681], 'nino-beber': [0.8589, 0.0479, 0.0681],
    'nino-bano': [0.8309, 0.0732, 0.0855], 'nino-ducha': [0.7602, 0.1258, 0.1616],
    'nino-dientes': [0.8589, 0.0466, 0.0681], 'nino-cara': [0.7644, 0.1182, 0.1576], 'nino-dormir': [0.821, 0.0863, 0.1318],
    'adulto-liso': [0.859, 0.068, 0.0689], 'adulto-base-loco': [0.8601, 0.0678, 0.0687], 'adulto-comer': [0.859, 0.0684, 0.0689],
    'adulto-beber': [0.859, 0.0684, 0.0689], 'adulto-bano': [0.831, 0.0727, 0.0862], 'adulto-ducha': [0.7329, 0.1278, 0.1872],
    'adulto-dientes': [0.859, 0.0684, 0.0689], 'adulto-cara': [0.7402, 0.1281, 0.1803], 'adulto-dormir': [0.8039, 0.0965, 0.1528],
  };
  const T = {
    'bebe-base': [[0.344, 0.5, 0.076, 0.078], [0.669, 0.497, 0.076, 0.076], [0.506, 0.664]],
    'bebe-comer': [[0.37, 0.42, 0.062, 0.062], [0.65, 0.42, 0.062, 0.062], [0.5, 0.53]],
    'bebe-beber': [[0.357, 0.426, 0.07, 0.069], [0.652, 0.421, 0.069, 0.069], [0.504, 0.571]],
    'bebe-bano': [[0.376, 0.402, 0.051, 0.059], [0.594, 0.408, 0.057, 0.059], [0.485, 0.531]],
    'bebe-ducha': [[0.396, 0.531, 0.049, 0.052], [0.616, 0.533, 0.051, 0.053], [0.506, 0.645]],
    'bebe-dientes': [[0.384, 0.42, 0.059, 0.059], [0.64, 0.42, 0.059, 0.059], [0.512, 0.543]],
    'bebe-cara': [[0.383, 0.423, 0.055, 0.055], [0.623, 0.422, 0.055, 0.055], [0.503, 0.538]],
    'bebe-dormir': [[0.403, 0.451, 0.046, 0.046], [0.602, 0.451, 0.046, 0.046], [0.502, 0.546]],
    'nino-liso': [[0.367, 0.457, 0.065, 0.066], [0.686, 0.457, 0.066, 0.066], [0.526, 0.596]],
    'nino-base-concentrado': [[0.378, 0.388, 0.057, 0.06], [0.626, 0.383, 0.061, 0.062], [0.502, 0.517]],
    'nino-base-loco': [[0.383, 0.402, 0.047, 0.048], [0.641, 0.402, 0.047, 0.048], [0.512, 0.504]],
    'nino-base-carinoso': [[0.38, 0.434, 0.055, 0.059], [0.625, 0.401, 0.057, 0.057], [0.502, 0.557]],
    'nino-base-gamberro': [[0.384, 0.376, 0.059, 0.059], [0.616, 0.37, 0.061, 0.06], [0.5, 0.501]],
    'nino-base-dormilon': [[0.379, 0.427, 0.061, 0.055], [0.616, 0.4, 0.066, 0.04], [0.498, 0.542]],
    'nino-comer': [[0.365, 0.387, 0.052, 0.056], [0.642, 0.391, 0.056, 0.057], [0.504, 0.511]],
    'nino-beber': [[0.37, 0.393, 0.052, 0.055], [0.635, 0.393, 0.055, 0.055], [0.502, 0.508]],
    'nino-bano': [[0.378, 0.353, 0.039, 0.048], [0.569, 0.361, 0.048, 0.051], [0.474, 0.467]],
    'nino-ducha': [[0.384, 0.491, 0.048, 0.048], [0.624, 0.493, 0.048, 0.048], [0.504, 0.595]],
    'nino-dientes': [[0.382, 0.4, 0.057, 0.057], [0.63, 0.4, 0.057, 0.057], [0.506, 0.519]],
    'nino-cara': [[0.393, 0.321, 0.049, 0.049], [0.605, 0.32, 0.049, 0.049], [0.499, 0.423]],
    'nino-dormir': [[0.396, 0.447, 0.048, 0.048], [0.604, 0.447, 0.048, 0.048], [0.5, 0.547]],
    'adulto-liso': [[0.372, 0.424, 0.062, 0.062], [0.637, 0.415, 0.059, 0.061], [0.504, 0.556]],
    'adulto-base-concentrado': [[0.379, 0.417, 0.059, 0.062], [0.624, 0.402, 0.059, 0.061], [0.502, 0.548]],
    'adulto-base-loco': [[0.385, 0.4, 0.047, 0.053], [0.615, 0.397, 0.049, 0.053], [0.5, 0.512]],
    'adulto-base-carinoso': [[0.379, 0.422, 0.056, 0.06], [0.612, 0.382, 0.057, 0.059], [0.496, 0.548]],
    'adulto-base-gamberro': [[0.382, 0.415, 0.059, 0.059], [0.624, 0.393, 0.059, 0.057], [0.503, 0.538]],
    'adulto-base-dormilon': [[0.378, 0.424, 0.06, 0.055], [0.591, 0.387, 0.07, 0.043], [0.484, 0.539]],
    'adulto-comer': [[0.374, 0.417, 0.061, 0.062], [0.637, 0.414, 0.059, 0.06], [0.506, 0.548]],
    'adulto-beber': [[0.372, 0.415, 0.06, 0.061], [0.633, 0.409, 0.057, 0.06], [0.502, 0.544]],
    'adulto-bano': [[0.382, 0.354, 0.043, 0.049], [0.566, 0.358, 0.048, 0.051], [0.474, 0.465]],
    'adulto-ducha': [[0.372, 0.424, 0.062, 0.062], [0.635, 0.417, 0.057, 0.06], [0.504, 0.556]],
    'adulto-dientes': [[0.378, 0.41, 0.055, 0.055], [0.617, 0.41, 0.055, 0.055], [0.498, 0.525]],
    'adulto-cara': [[0.397, 0.37, 0.047, 0.047], [0.604, 0.371, 0.047, 0.047], [0.5, 0.47]],
    'adulto-dormir': [[0.396, 0.444, 0.048, 0.048], [0.605, 0.443, 0.048, 0.048], [0.5, 0.545]],
  };
  // qué plantilla lleva esa etapa y pose (la base de niña y adulta, por personalidad; sin personalidad, nada: no está sobre molde).
  // Una personalidad que solo cambia la cara ('kawaii': la del molde, cuando la criatura no tiene pose propia) va sobre el molde liso
  function plantilla(etapa, pose, personalidad) {
    if (!personalidad) return '';
    if (etapa === 'jefe') return 'adulto-liso';
    const e = etapa === 'adolescente' ? 'adulto' : etapa;
    if (pose !== 'base' || e === 'bebe') return `${e}-${pose}`;
    return T[`${e}-base-${personalidad}`] ? `${e}-base-${personalidad}` : `${e}-liso`;
  }
  // las anclas de esa pose, en fracciones del lienzo del juego: { ojos: [[x, y, rx, ry], [...]], boca: [x, y], cara: [x, y, w, h]
  // (el recuadro de los recortes) }; null si no hay. Sin encuadre apuntado, las devuelve en fracciones del dibujo de Yoshi
  function de(etapa, pose, personalidad) { return dePlantilla(plantilla(etapa, pose, personalidad)); }
  // las anclas de una plantilla por su clave (lo mismo, para las herramientas que trabajan plantilla a plantilla)
  function dePlantilla(clave) {
    const t = T[clave];
    if (!t) return null;
    const [s, ox, oy] = ENCUADRE[clave] || [1, 0, 0], px = x => x * s + ox, py = y => y * s + oy;
    const [i, d] = t.slice(0, 2).map(([x, y, rx, ry]) => [px(x), py(y), rx * s, ry * s]), boca = [px(t[2][0]), py(t[2][1])];
    const ry = Math.max(i[3], d[3]);
    const x0 = i[0] - i[2] * 2, x1 = d[0] + d[2] * 2, y0 = Math.min(i[1], d[1]) - ry * 1.6, y1 = boca[1] + ry * 2;
    return { ojos: [i, d], boca, cara: [x0, y0, x1 - x0, y1 - y0] };
  }
  // el marco de la cara: el punto medio entre los ojos y la distancia entre ellos (fracciones del lienzo). Las piezas de la cara (caras.js)
  // se fichan en unidades de este marco, así la misma pieza vale en cualquier plantilla, en la que se coloca por el marco de esa
  const marco = A => { const [i, d] = A.ojos; return [(i[0] + d[0]) / 2, (i[1] + d[1]) / 2, Math.hypot(d[0] - i[0], d[1] - i[1])]; };
  return { de, dePlantilla, marco, plantilla, plantillas: () => Object.keys(T) };
})();

;
// Fans Of Pets · CARAS: las piezas de la cara viva (docs/pets/arte.md, «cara viva por despiece»). Las criaturas dibujadas sobre las plantillas
// van con la CARA VACÍA y arte.js les pone encima dos piezas: la boca y, sobre ella, los ojos. Las piezas de cada MOLDE de edad (bebé,
// niño, adulto) valen para toda criatura de ese molde: ojos cerrados, de cachorrito o tristes; boca base, bostezo, masticando o triste.
// Las PROPIAS son las de una criatura concreta (su ojo especial, la sonrisa de su personalidad) y mandan sobre las del molde.
// Cada ficha es el recuadro de la pieza en unidades del marco de la cara (anclas.marco: [x, y, ancho, alto] desde el punto medio
// entre los ojos, en distancias entre ojos), que es lo que imprime herramientas/pets/piezas.py. Los archivos están en img/caras/.
'use strict';
PT.caras = (() => {
  // molde → zona → nombre → ficha; archivo img/caras/<molde>-<zona>-<nombre>.webp
  const MOLDE = {
    bebe: {
      ojos: { base: [-0.7657, -0.2724, 1.5329, 0.569], cerrados: [-0.7541, -0.2086, 1.4864, 0.2439], bostezo: [-0.7657, -0.5511, 1.498, 0.5226], cachorrito: [-0.818, -0.6092, 1.62, 0.9522], triste: [-0.8006, -0.5511, 1.5619, 0.7606] },
      boca: { base: [-0.1851, 0.163, 0.3774, 0.1742], bostezo: [-0.4232, 0.1166, 0.8593, 0.6445], masca: [-0.3419, 0.2095, 0.6329, 0.4993], triste: [-0.2199, 0.1921, 0.4181, 0.2206] },
    },
    nino: {
      ojos: { base: [-0.736, -0.244, 1.477, 0.4847], cerrados: [-0.8044, -0.2041, 1.5055, 0.2851], bostezo: [-0.7873, -0.3181, 1.4599, 0.3193], cachorrito: [-0.8329, -0.6203, 1.5853, 0.8611], triste: [-0.8215, -0.4892, 1.5169, 0.7299] },
      boca: { base: [-0.1943, 0.1666, 0.3136, 0.1597], bostezo: [-0.4851, 0.0811, 0.901, 0.6786], masca: [-0.3482, 0.2179, 0.6387, 0.4562], triste: [-0.2741, 0.2693, 0.4676, 0.2224] },
    },
    adulto: {
      ojos: { base: [-0.7744, -0.2795, 1.5364, 0.5762], cerrados: [-0.7812, -0.1492, 1.5364, 0.2538], bostezo: [-0.7675, -0.2178, 1.5159, 0.3087], cachorrito: [-0.8361, -0.5607, 1.653, 0.878], triste: [-0.8224, -0.4922, 1.605, 0.7682] },
      boca: { base: [-0.1845, 0.2486, 0.3704, 0.1509], bostezo: [-0.4657, 0.0909, 0.9328, 0.7476], masca: [-0.3148, 0.0634, 0.6379, 0.6448], triste: [-0.2051, 0.2486, 0.4253, 0.1921] },
    },
  };

  // criatura → etapa (bebe, nino, adolescente, adulto; las jefas usan adulto) → zona → nombre → ficha; archivo img/caras/<id>-<etapa>-<zona>-<nombre>.webp
  const PROPIAS = {
    'animales:bunny': {
      bebe: { ojos: { base: [-0.8064, -0.2724, 1.5735, 0.5574] }, boca: { base: [-0.1851, 0.163, 0.3774, 0.1742] } },
      nino: { ojos: { base: [-0.8635, -0.3245, 1.7016, 0.6708] }, boca: { base: [-0.5599, 0.2615, 1.1156, 0.7414] } },
      adolescente: { ojos: { base: [-0.8499, -0.3262, 1.7063, 0.6951] }, boca: { base: [-0.5497, 0.3057, 1.1138, 0.6004] } },
      adulto: { ojos: { base: [-0.842, -0.3183, 1.6984, 0.6872] }, boca: { base: [-0.5497, 0.2978, 1.1138, 0.6083] } },
    },
  };

  const moldeDe = etapa => (etapa === 'bebe' || etapa === 'nino' ? etapa : 'adulto');
  const etapaDe = etapa => (etapa === 'jefe' ? 'adulto' : etapa);
  // la pieza de esa zona con ese nombre para esa criatura y etapa: { ruta, c } o null si no existe
  // La boca 'dormida' es la base del molde (la sonrisita tranquila) aunque la criatura tenga boca propia: dormida no se ríe
  function pieza(id, etapa, zona, nombre) {
    const ep = etapaDe(etapa), propia = nombre !== 'dormida' && PROPIAS[id] && PROPIAS[id][ep] && PROPIAS[id][ep][zona] && PROPIAS[id][ep][zona][nombre];
    if (propia) return { ruta: `img/caras/${id.replace(':', '-')}-${ep}-${zona}-${nombre}.webp`, c: propia };
    return delMolde(etapa, zona, nombre);
  }
  // la pieza del molde de esa etapa, sin las propias de ninguna criatura (la cara neutra): { ruta, c } o null
  function delMolde(etapa, zona, nombre) {
    const m = moldeDe(etapa), n = nombre === 'dormida' ? 'base' : nombre, del = MOLDE[m][zona][n];
    return del ? { ruta: `img/caras/${m}-${zona}-${n}.webp`, c: del } : null;
  }
  // qué ojos y qué boca lleva la cara: cara, la del animador ('' | parpadeo | bostezo | masca | cachorrito | triste); e: { dormida, triste }
  function eleccion(cara, e) {
    const cerrados = cara === 'parpadeo' || cara === 'bostezo' || !!e.dormida, triste = cara === 'triste' || !!e.triste;
    return {
      ojos: cerrados ? 'cerrados' : cara === 'cachorrito' ? 'cachorrito' : triste ? 'triste' : 'base',
      boca: cara === 'bostezo' ? 'bostezo' : cara === 'masca' ? 'masca' : triste ? 'triste' : e.dormida ? 'dormida' : 'base',
    };
  }
  return { pieza, delMolde, eleccion, moldeDe, etapaDe };
})();

;
// Fans Of Pets · MONIGOTE: la plantilla en blanco por piezas (ADR 032). Cada edad es un conjunto de piezas (cabeza, tronco, brazos,
// piernas) dibujadas por código como formas simples (elipses y cápsulas con el trazo grueso de siempre), con sus ANCLAS (los puntos de
// unión) y las SOLAPAS redondas bajo cada unión. El MAPA dice qué piezas hay, en qué orden se pintan y qué se une con qué; montar() es
// puro: devuelve dónde va cada pieza (y con qué giro) y falla con nombre si algo no está en el mapa. svg() dibuja una pieza o el montaje
// como texto SVG, que es lo que se le da a Yoshi para vestir (herramientas/pets/monigote.mjs lo pasa a PNG) y lo que pinta el taller.
// Todo en fracciones de un lienzo cuadrado (0..1); las formas se dan en el sitio que ocupan montadas en reposo (de pie, brazos caídos).
// Una pieza se une a otra por un ancla: si la otra ha girado, la pieza la sigue (su ancla va donde haya ido la de la otra). Los OBJETOS
// (bol, cuchara, esponja) son piezas más, con el ancla `agarre` pegada a la mano de un brazo; su giro lo dice la postura, no el brazo.
// Los APÉNDICES de cada especie (orejas, cola) y la RANURA de accesorio (corona) van RÍGIDOS: además de seguir a su pieza, giran con
// ella (la oreja se inclina con la cabeza). La cola va siempre en la primera capa: detrás de todo, asomando lo que deje el tronco.
'use strict';
PT.monigote = (() => {
  const TRAZO = 0.014, TINTA = '#2b1a12', PIEL = '#ffffff';
  // forma: elipse { cx, cy, rx, ry } o cápsula { a: [x, y], b: [x, y], r } (dos centros y el radio). Las anclas, en fracciones del lienzo.
  // unión: [ancla propia, otra pieza, ancla de la otra] y, si es 'rigida', la pieza gira además lo que gire la otra
  const CUERPO = { cabeza: ['cuello', 'tronco', 'cuello'], 'brazo-izq': ['hombro', 'tronco', 'hombro-izq'], 'brazo-der': ['hombro', 'tronco', 'hombro-der'],
    'pierna-izq': ['cadera', 'tronco', 'cadera-izq'], 'pierna-der': ['cadera', 'tronco', 'cadera-der'],
    'oreja-izq': ['base', 'cabeza', 'oreja-izq', 'rigida'], 'oreja-der': ['base', 'cabeza', 'oreja-der', 'rigida'],
    corona: ['base', 'cabeza', 'corona', 'rigida'], cola: ['base', 'tronco', 'cola', 'rigida'] };
  // capas comunes: la cola detrás de todo; las orejas tras la cabeza y la corona delante
  const DETRAS = ['cola', 'pierna-izq', 'pierna-der', 'tronco'], CABEZA = ['oreja-izq', 'oreja-der', 'cabeza', 'corona'];
  const EDADES = {
    nino: {
      piezas: {
        // la cabeza lleva el marco de la cara (los ojos y la boca del molde liso de niño, anclas.js) para las piezas de caras.js
        cabeza: { forma: { tipo: 'elipse', cx: 0.525, cy: 0.42, rx: 0.36, ry: 0.265 }, pivote: 'cuello',
          anclas: { cuello: [0.52, 0.66], 'ojo-izq': [0.367, 0.457], 'ojo-der': [0.686, 0.457], boca: [0.526, 0.596],
            'oreja-izq': [0.4, 0.19], 'oreja-der': [0.65, 0.19], corona: [0.525, 0.165] } },
        tronco: { forma: { tipo: 'elipse', cx: 0.52, cy: 0.78, rx: 0.235, ry: 0.13 }, pivote: 'centro',
          anclas: { centro: [0.52, 0.78], cuello: [0.52, 0.66], 'hombro-izq': [0.31, 0.71], 'hombro-der': [0.73, 0.71], 'cadera-izq': [0.43, 0.86], 'cadera-der': [0.61, 0.86], cola: [0.7, 0.86] } },
        'brazo-izq': { forma: { tipo: 'capsula', a: [0.31, 0.71], b: [0.265, 0.81], r: 0.042 }, pivote: 'hombro', anclas: { hombro: [0.31, 0.71], mano: [0.26, 0.83] } },
        'brazo-der': { forma: { tipo: 'capsula', a: [0.73, 0.71], b: [0.775, 0.81], r: 0.042 }, pivote: 'hombro', anclas: { hombro: [0.73, 0.71], mano: [0.78, 0.83] } },
        'pierna-izq': { forma: { tipo: 'capsula', a: [0.43, 0.86], b: [0.42, 0.915], r: 0.055 }, pivote: 'cadera', anclas: { cadera: [0.43, 0.86], pie: [0.42, 0.965] } },
        'pierna-der': { forma: { tipo: 'capsula', a: [0.61, 0.86], b: [0.62, 0.915], r: 0.055 }, pivote: 'cadera', anclas: { cadera: [0.61, 0.86], pie: [0.62, 0.965] } },
        // apéndices y ranura: la forma es solo el sitio (cada criatura dibuja su oreja, su cola o su accesorio desde la base)
        'oreja-izq': { forma: { tipo: 'capsula', a: [0.4, 0.19], b: [0.36, 0.05], r: 0.045 }, pivote: 'base', anclas: { base: [0.4, 0.19] } },
        'oreja-der': { forma: { tipo: 'capsula', a: [0.65, 0.19], b: [0.69, 0.05], r: 0.045 }, pivote: 'base', anclas: { base: [0.65, 0.19] } },
        corona: { forma: { tipo: 'elipse', cx: 0.525, cy: 0.135, rx: 0.07, ry: 0.04 }, pivote: 'base', anclas: { base: [0.525, 0.165] } },
        cola: { forma: { tipo: 'capsula', a: [0.7, 0.86], b: [0.8, 0.9], r: 0.045 }, pivote: 'base', anclas: { base: [0.7, 0.86] } },
        // objetos: dibujados con el agarre en la mano en reposo (bol y esponja en la izquierda y derecha; la cuchara sube desde la mano)
        bol: { forma: { tipo: 'elipse', cx: 0.38, cy: 0.83, rx: 0.12, ry: 0.065 }, pivote: 'agarre', anclas: { agarre: [0.26, 0.83] } },
        cuchara: { forma: { tipo: 'capsula', a: [0.78, 0.83], b: [0.78, 0.72], r: 0.016 }, pivote: 'agarre', anclas: { agarre: [0.78, 0.83], punta: [0.78, 0.705] } },
        esponja: { forma: { tipo: 'elipse', cx: 0.81, cy: 0.81, rx: 0.05, ry: 0.038 }, pivote: 'agarre', anclas: { agarre: [0.78, 0.83] } },
      },
      // de atrás adelante, qué ancla de cada pieza se pega a qué ancla de qué pieza (el tronco es la raíz) y los giros propios de la
      // postura (grados alrededor del ancla de unión; lo que se pida a montar() manda sobre ellos)
      posturas: {
        'de-pie': { capas: [...DETRAS, 'brazo-izq', 'brazo-der', ...CABEZA], uniones: CUERPO, giros: {} },
        // comer: la izquierda sujeta el bol delante de la barbilla y la derecha sube la cuchara a la boca (los brazos, delante de la cabeza)
        comer: { capas: [...DETRAS, ...CABEZA, 'brazo-izq', 'bol', 'brazo-der', 'cuchara'],
          uniones: { ...CUERPO, bol: ['agarre', 'brazo-izq', 'mano'], cuchara: ['agarre', 'brazo-der', 'mano'] },
          giros: { 'brazo-izq': -150, 'brazo-der': 150, cuchara: 40 } },
        // ducha: los dos brazos abiertos hacia los lados, la esponja en la derecha (la alcachofa y la mampara las pone el juego)
        ducha: { capas: [...DETRAS, ...CABEZA, 'brazo-izq', 'brazo-der', 'esponja'],
          uniones: { ...CUERPO, esponja: ['agarre', 'brazo-der', 'mano'] }, giros: { 'brazo-izq': 95, 'brazo-der': -95 } },
      },
    },
  };
  EDADES.adulto = EDADES.nino;   // misma proporción (el arte de adolescente y adulto son dos vestidos del mismo monigote)

  const edad = e => EDADES[e];
  const piezas = e => (EDADES[e] ? Object.keys(EDADES[e].piezas) : []);
  const posturas = e => (EDADES[e] ? Object.keys(EDADES[e].posturas) : []);

  // un punto girado alrededor de otro (grados; el eje y va hacia abajo, así que los grados positivos giran como el reloj en pantalla)
  function gira([x, y], [cx, cy], grados) {
    const a = grados * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }
  // dónde ha ido a parar un ancla de una pieza ya montada (su sitio dice desde dónde se ha movido y cuánto ha girado)
  function anclaMontada(E, s, ancla) {
    const [x, y] = E.piezas[s.pieza].anclas[ancla], [dx, dy] = [s.pivote[0] - s.origen[0], s.pivote[1] - s.origen[1]];
    return gira([x + dx, y + dy], s.pivote, s.giro);
  }
  // el sitio de una pieza: su ancla de unión en reposo (origen), dónde queda ahora (pivote: sobre el ancla ajena, ya montada) y su
  // giro. La pieza a la que se une se monta antes si hace falta (las capas van de atrás adelante, no por dependencias)
  function sitioDe(E, P, nombre, giros, montadas, visitando = []) {
    if (montadas[nombre]) return PT.ok(montadas[nombre]);
    const pieza = E.piezas[nombre], giro = giros[nombre] || 0;
    if (!pieza) return PT.error('pieza-desconocida', { pieza: nombre });
    if (visitando.includes(nombre)) return PT.error('union-circular', { pieza: nombre });
    const u = P.uniones[nombre];
    let sitio;
    if (!u) sitio = { pieza: nombre, origen: pieza.anclas[pieza.pivote].slice(), pivote: pieza.anclas[pieza.pivote].slice(), giro };
    else {
      const [propia, otra, ajena, modo] = u, origen = pieza.anclas[propia];
      if (!origen || !E.piezas[otra] || !E.piezas[otra].anclas[ajena]) return PT.error('ancla-desconocida', { pieza: nombre, union: u });
      const padre = sitioDe(E, P, otra, giros, montadas, [...visitando, nombre]);
      if (!padre.ok) return padre;
      const total = modo === 'rigida' ? giro + padre.valor.giro : giro;
      sitio = { pieza: nombre, origen: origen.slice(), pivote: anclaMontada(E, padre.valor, ajena), giro: total };
    }
    montadas[nombre] = sitio;
    return PT.ok(sitio);
  }
  // el montaje de una postura: para cada pieza, en orden de capas, desde dónde se mueve (origen, su ancla en reposo), dónde queda
  // (pivote) y su giro (grados). giros: { pieza: grados } manda sobre los de la postura; lo que no esté, 0.
  // Resultado PT.ok([{ pieza, origen, pivote, giro }]) o PT.error con nombre
  function montar(e, postura, giros = {}) {
    const E = EDADES[e];
    if (!E) return PT.error('edad-sin-monigote', { edad: e });
    const P = E.posturas[postura];
    if (!P) return PT.error('postura-desconocida', { postura });
    for (const p of Object.keys(giros)) if (!P.capas.includes(p)) return PT.error('pieza-fuera-de-postura', { pieza: p });
    const todos = { ...P.giros, ...giros }, montadas = {}, sitio = [];
    for (const nombre of P.capas) {
      const r = sitioDe(E, P, nombre, todos, montadas);
      if (!r.ok) return r;
      sitio.push(r.valor);
    }
    return PT.ok(sitio);
  }
  // el SVG de una forma (en unidades del lienzo L), con la solapa ya incluida en la forma (los extremos redondos de la cápsula)
  function formaSvg(f, L) {
    const w = TRAZO * L, estilo = `fill="${PIEL}" stroke="${TINTA}" stroke-width="${w.toFixed(1)}" stroke-linejoin="round"`;
    if (f.tipo === 'elipse') return `<ellipse cx="${f.cx * L}" cy="${f.cy * L}" rx="${f.rx * L}" ry="${f.ry * L}" ${estilo}/>`;
    return `<line x1="${f.a[0] * L}" y1="${f.a[1] * L}" x2="${f.b[0] * L}" y2="${f.b[1] * L}" stroke="${TINTA}" stroke-width="${(f.r * 2 * L).toFixed(1)}" stroke-linecap="round"/>`
      + `<line x1="${f.a[0] * L}" y1="${f.a[1] * L}" x2="${f.b[0] * L}" y2="${f.b[1] * L}" stroke="${PIEL}" stroke-width="${(f.r * 2 * L - 2 * w).toFixed(1)}" stroke-linecap="round"/>`;
  }
  // una pieza llevada de su origen a su pivote y girada alrededor de él: <g transform>
  function piezaSvg(E, s, L) {
    const p = E.piezas[s.pieza], [px, py] = s.pivote, dx = (px - s.origen[0]) * L, dy = (py - s.origen[1]) * L;
    return `<g transform="translate(${r1(dx)} ${r1(dy)}) rotate(${s.giro} ${r1(px * L)} ${r1(py * L)})">${formaSvg(p.forma, L)}</g>`;
  }
  const r1 = n => Math.round(n * 10) / 10;
  // el SVG completo: el montaje de una postura (con giros) o, con `sueltas`, la hoja despiezada (cada pieza en reposo, sin giros, y
  // separada del resto). L: lado en píxeles (la hoja es más ancha, ANCHO_HOJA·L, para que quepan los objetos). sin: piezas que no se
  // pintan (los apéndices o la ranura que una criatura no tiene: el hurón no lleva orejas largas ni corona). PT.ok(texto) o el error
  function svg(e, postura, giros = {}, L = 1024, sueltas = false, sin = []) {
    const m = montar(e, postura, sueltas ? SIN_GIROS(e, postura) : giros);
    if (!m.ok) return m;
    const E = EDADES[e], ancho = Math.round(sueltas ? ANCHO_HOJA * L : L), vistas = m.valor.filter(s => !sin.includes(s.pieza));
    const cuerpo = sueltas ? hojaSvg(E, vistas, L) : vistas.map(s => piezaSvg(E, s, L)).join('');
    return PT.ok(`<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${L}" viewBox="0 0 ${ancho} ${L}"><rect width="${ancho}" height="${L}" fill="#fff"/>${cuerpo}</svg>`);
  }
  const SIN_GIROS = (e, postura) => Object.fromEntries((EDADES[e]?.posturas[postura]?.capas || []).map(p => [p, 0]));
  // la hoja despiezada: la cabeza arriba, el tronco en el centro, brazos a los lados, piernas abajo y los objetos en una columna a la
  // derecha, cada pieza desplazada desde su sitio de reposo para que no se toquen (así Yoshi las ve separadas y a su tamaño real)
  const ANCHO_HOJA = 1.4;
  const DESPLAZA = { cabeza: [0, -0.12], tronco: [0, 0], 'brazo-izq': [-0.14, 0], 'brazo-der': [0.14, 0], 'pierna-izq': [-0.16, 0.04], 'pierna-der': [0.16, 0.04],
    bol: [0.8, -0.5], cuchara: [0.42, -0.12], esponja: [0.42, 0.1], 'oreja-izq': [0.58, 0], 'oreja-der': [0.45, 0], corona: [0.75, 0.05], cola: [0.25, -0.3] };
  function hojaSvg(E, sitio, L) {
    return sitio.map(s => {
      const [dx, dy] = DESPLAZA[s.pieza] || [0, 0];
      return `<g transform="translate(${dx * L} ${dy * L})">${piezaSvg(E, s, L)}</g>`;
    }).join('');
  }
  return { edad, piezas, posturas, montar, anclaMontada, svg, TRAZO, ANCHO_HOJA };
})();

;
// Fans Of Pets · FIGURA: una criatura POR PIEZAS sacada de su dibujo entero (herramientas/pets/despiece.py, docs/pets/arte.md «camino A»).
// Su mapa.json dice el orden de las capas y, de cada pieza, su caja y su punto de giro (fracciones del lienzo) y su pieza madre. Aquí,
// sin dibujar nada: se valida el mapa y se monta con unos giros (grados por pieza): cada pieza gira sobre su punto de giro y arrastra a
// las que cuelgan de ella (la cabeza a las orejas; el tronco a todo). El resultado es la matriz de cada pieza para pintarla.
'use strict';
PT.figura = (() => {
  // matriz afín [a, b, c, d, e, f] (como setTransform del lienzo): x' = a·x + c·y + e, y' = b·x + d·y + f
  const IDENTIDAD = [1, 0, 0, 1, 0, 0];
  const por = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  function giroEn(grados, [px, py]) {
    const r = grados * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py];
  }
  const aplica = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  // un mapa sirve si trae capas, cada capa tiene su pieza con caja y punto de giro, y cada madre existe sin dar la vuelta.
  // PT.ok(mapa) o PT.error('mapa-sin-capas' | 'pieza-sin-ficha' | 'madre-desconocida' | 'madres-circulares', datos)
  function valida(mapa) {
    if (!mapa || !Array.isArray(mapa.capas) || !mapa.capas.length || !mapa.piezas) return PT.error('mapa-sin-capas', {});
    for (const p of mapa.capas) {
      const f = mapa.piezas[p];
      if (!f || !Array.isArray(f.caja) || f.caja.length !== 4 || !Array.isArray(f.pivote)) return PT.error('pieza-sin-ficha', { pieza: p });
      if (f.madre && !mapa.piezas[f.madre]) return PT.error('madre-desconocida', { pieza: p, madre: f.madre });
    }
    for (const p of mapa.capas) {
      const vistas = [];
      for (let q = p; q; q = mapa.piezas[q].madre) {
        if (vistas.includes(q)) return PT.error('madres-circulares', { pieza: p });
        vistas.push(q);
      }
    }
    return PT.ok(mapa);
  }
  // la matriz de una pieza: la de su madre por su propio giro sobre su punto de giro (se calcula una vez por pieza)
  function matrizDe(mapa, p, giros, hechas) {
    if (hechas[p]) return hechas[p];
    const f = mapa.piezas[p], madre = f.madre ? matrizDe(mapa, f.madre, giros, hechas) : IDENTIDAD;
    hechas[p] = por(madre, giroEn(giros[p] || 0, f.pivote));
    return hechas[p];
  }
  // el montaje: en orden de capas (de atrás a delante), cada pieza con su archivo, su caja y su matriz.
  // PT.ok([{ pieza, archivo, caja, matriz }]) o el error de valida
  function montar(mapa, giros = {}) {
    const v = valida(mapa);
    if (!v.ok) return v;
    const hechas = {};
    return PT.ok(mapa.capas.map(p => ({ pieza: p, archivo: mapa.piezas[p].archivo, caja: mapa.piezas[p].caja, matriz: matrizDe(mapa, p, giros, hechas) })));
  }
  // dónde va la cara: el marco medido en el dibujo (mx, my, d) y la matriz de la pieza que la lleva (la cabeza); null si el mapa no trae cara
  function cara(mapa, montaje) {
    const c = mapa.cara, de = c && montaje.find(m => m.pieza === c.pieza);
    return de ? { marco: c.marco, matriz: de.matriz } : null;
  }
  // lo que ocupa la figura en reposo (fracciones del lienzo): de lo más alto de una caja a lo más bajo, para apoyarla y darle su alto
  function alto(mapa) {
    const cajas = mapa.capas.map(p => mapa.piezas[p].caja);
    return { arriba: Math.min(...cajas.map(c => c[1])), pies: Math.max(...cajas.map(c => c[1] + c[3])) };
  }
  return { valida, montar, cara, alto, aplica };
})();

;
// Fans Of Pets · GESTOS: cómo se mueve una criatura POR PIEZAS (figura.js) en cada gesto: cuántos grados gira cada pieza en el
// instante t (segundos). Grados en el sentido del reloj, sobre el punto de giro de cada pieza. Solo cuentas, sin reloj ni dibujo:
// quien pinta pasa el tiempo. Las piezas que la criatura no tiene (orejas móviles, cola) simplemente no se usan.
// Movilidad MÍNIMA (docs/pets/arte.md): giros pequeños y lentos, para que las juntas no se abran y no parezca una marioneta.
'use strict';
PT.gestos = (() => {
  const ola = (t, hz) => Math.sin(2 * Math.PI * hz * t);
  // el gesto → sus giros en el instante t. Cada uno es un bucle (se repite solo)
  const GESTOS = {
    quieto: t => ({ cabeza: 1.5 * ola(t, 0.2), 'oreja-izq': -2 * ola(t, 0.4), 'oreja-der': 2 * ola(t, 0.4), cola: 4 * ola(t, 0.5) }),
    mirar: t => ({ cabeza: 5 * ola(t, 0.25), 'oreja-izq': 3 * ola(t, 0.25), 'oreja-der': 3 * ola(t, 0.25) }),
    // el brazo derecho se abre un poco y saluda; la cabeza se ladea hacia él
    saludo: t => ({ 'brazo-der': -28 + 10 * ola(t, 1.2), cabeza: 3, cola: 5 * ola(t, 1.2) }),
    // las orejas se abren y se cierran y luego se mecen juntas
    orejas: t => {
      const a = 9 * ola(t, 0.7), juntas = (t % 2.8) > 1.4;
      return { 'oreja-izq': juntas ? a : -a, 'oreja-der': a };
    },
    baile: t => ({ cabeza: 4 * ola(t, 0.9), 'brazo-izq': 12 * ola(t, 0.9), 'brazo-der': 12 * ola(t, 0.9), 'pierna-izq': 3 * ola(t, 1.8),
      'pierna-der': -3 * ola(t, 1.8), cola: 8 * ola(t, 1.8), 'oreja-izq': -5 * ola(t, 0.9), 'oreja-der': -5 * ola(t, 0.9) }),
  };
  const lista = () => Object.keys(GESTOS);
  // PT.ok({ pieza: grados }) o PT.error('gesto-desconocido', { gesto })
  function giros(gesto, t) {
    const g = GESTOS[gesto];
    return g ? PT.ok(g(t)) : PT.error('gesto-desconocido', { gesto });
  }
  return { lista, giros };
})();

;
// Fans Of Pets · PIELES del muñeco kawaii por código (muneco.js): qué lleva cada criatura encima del mismo muñeco. Son datos: colores
// del pelo, de la barriga y del hocico, el tipo de orejas y de cola, y sus detalles (corona, antifaz, cinta). Cada criatura que pase al
// muñeco añade aquí su piel; la que no tenga, usa la de su facción por defecto (pelo de su color). docs/pets/animacion-2d.md.
'use strict';
PT.pieles = (() => {
  const TRAZO = '#2a1a22';
  const PIELES = {
    // CrazyBunny: conejita blanca de orejas largas con su corona
    'animales:bunny': { pelo: '#ffffff', barriga: '#eee8f6', interior: '#ffb3c6', mejillas: '#ffb3c6', orejas: 'largas', cola: 'bola',
      detalles: ['corona'] },
    // el hurón ninja: marrón con hocico crema, antifaz oscuro, cinta roja con lazo y cola a rayas
    'animales:huron': { pelo: '#a8703f', barriga: '#fbecd0', interior: '#7a4f2c', mejillas: '#e7907a', orejas: 'redondas', cola: 'rayas',
      raya: '#5a3a22', hocico: '#fbecd0', antifaz: '#3a3438', cinta: '#d9363e', detalles: ['antifaz', 'cinta'] },
  };
  const tiene = id => !!PIELES[id];
  const ids = () => Object.keys(PIELES);
  // la piel de esa criatura (con el trazo común); sin piel propia, una lisa del color que se pase
  function de(id, color = '#ffffff') {
    const p = PIELES[id] || { pelo: color, barriga: '#ffffff', interior: '#ffb3c6', mejillas: '#ffb3c6', orejas: 'redondas', cola: 'bola', detalles: [] };
    return { trazo: TRAZO, ...p };
  }
  return { de, tiene, ids };
})();

;
// Fans Of Pets · MUÑECO: las POSES del muñeco kawaii por código (docs/pets/animacion-2d.md, «muñeco por código»). Cada acción (comer,
// ducharse, dormir en el puff…), cada gesto pequeño (mirar, saludar) y cada emoción (contento, triste…) dice, en el instante t, dónde
// están las manos y los pies, cuánto se aplasta o salta el cuerpo, cómo va la cabeza, qué cara pone y qué objetos y efectos salen.
// Solo cuentas, sin dibujo ni reloj: quien pinta pasa el tiempo. Unidades: las del muñeco (muneco.js), con los pies en y = 0 y hacia
// arriba en negativo; la boca queda en (0, -233), los hombros en (±70, -170).
'use strict';
PT.munecoPoses = (() => {
  const ola = (t, hz) => Math.sin(2 * Math.PI * hz * t);
  const fase = (t, dura) => (t % dura) / dura;   // de 0 a 1 en cada vuelta
  const mezcla = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const suave = f => f * f * (3 - 2 * f);
  // ida y vuelta suave: 0 → 1 → 0 en la vuelta
  const vaivenAt = f => suave(f < 0.5 ? f * 2 : 2 - f * 2);
  const BOCA = [0, -233];
  const REPOSO = { i: [-118, -78], d: [118, -78] };
  const PIES = { i: [-52, -14], d: [52, -14] };
  const SENTADO = { i: [-66, -40], d: [66, -40] };   // los pies hacia delante, al estar sentada
  // parpadea un momento cada 3,2 s (los ojos que se pidan, si no)
  const parpadeo = (t, ojos = 'base') => ((t % 3.2) < 0.12 ? 'cerrados' : ojos);

  // la pose de partida: de pie, respirando, con las manos abajo
  function base(t) {
    return { salto: 0, aplasta: 0.025 * ola(t, 0.5), sentada: 0, giro: 0, baja: 0, mira: 0, manos: { ...REPOSO }, pies: { ...PIES },
      ojos: parpadeo(t), boca: 'base', cejas: '', orejas: 0, objetos: [], efectos: [] };
  }
  // sentada (en el puff o en el orinal): el cuerpo sube a la altura del asiento y los pies van hacia delante
  const sienta = (p, alto) => Object.assign(p, { sentada: alto, pies: { ...SENTADO }, aplasta: p.aplasta * 0.6 });

  const GESTOS = {
    quieto: t => base(t),
    mirar: t => Object.assign(base(t), { mira: ola(t, 0.3) }),
    saludo: t => Object.assign(base(t), { giro: 0.06, manos: { i: REPOSO.i, d: [150 + 16 * ola(t, 2), -300] }, boca: 'sonrisa' }),
  };

  const EMOCIONES = {
    // contenta: da saltitos, aplastándose al caer y estirándose al subir, con los ojos de alegría
    contento(t) {
      const f = fase(t, 1.1), arriba = Math.max(0, Math.sin(f * Math.PI * 2)), cae = Math.max(0, -Math.sin(f * Math.PI * 2));
      return Object.assign(base(t), { salto: 70 * arriba, aplasta: -0.08 * arriba + 0.1 * cae, ojos: 'feliz', boca: 'abierta',
        manos: { i: mezcla(REPOSO.i, [-150, -250], arriba), d: mezcla(REPOSO.d, [150, -250], arriba) }, orejas: -0.3 * arriba });
    },
    triste: t => Object.assign(base(t), { baja: 1, giro: 0.04 * ola(t, 0.2), ojos: 'triste', boca: 'triste', orejas: 1,
      manos: { i: [-60, -70], d: [60, -70] }, aplasta: 0.015 * ola(t, 0.3), efectos: [{ tipo: 'lagrima', f: fase(t, 1.6) }] }),
    enfado: t => Object.assign(base(t), { ojos: 'enfado', boca: 'enfado', cejas: 'enfado', aplasta: 0.04 * Math.abs(ola(t, 1.5)),
      manos: { i: [-128, -110 + 8 * ola(t, 3)], d: [128, -110 - 8 * ola(t, 3)] }, efectos: [{ tipo: 'humo', f: fase(t, 1.2) }] }),
    sorpresa(t) {
      const f = Math.min(1, (t % 2.4) / 0.25), salto = 30 * Math.sin(f * Math.PI);
      return Object.assign(base(t), { salto, ojos: 'sorpresa', boca: 'o', orejas: -0.15, manos: { i: [-140, -280], d: [140, -280] },
        efectos: [{ tipo: 'brillo', f: fase(t, 2.4) }] });
    },
    sueno: t => Object.assign(base(t), { ojos: (t % 4) < 2.5 ? 'sueno' : 'cerrados', boca: (t % 4) > 2.6 && (t % 4) < 3.6 ? 'bostezo' : 'base',
      baja: 0.4, orejas: 0.5, aplasta: 0.035 * ola(t, 0.25) }),
  };

  const ACCIONES = {
    // come de un bol que sujeta con la izquierda: la cuchara va del bol a la boca, mastica contenta y vuelve
    comer(t) {
      const f = fase(t, 2.2), lleva = vaivenAt(Math.min(1, f / 0.7)), bol = [-30, -150];
      const cuchara = mezcla([10, -160], [14, -238], lleva);
      return Object.assign(base(t), { manos: { i: bol, d: cuchara }, baja: 0.3 * (1 - lleva), ojos: f > 0.35 && f < 0.75 ? 'feliz' : parpadeo(t),
        boca: f > 0.3 && f < 0.9 ? 'masca' : 'abierta', objetos: [{ tipo: 'bol', x: bol[0], y: bol[1] + 16 }, { tipo: 'cuchara', x: cuchara[0], y: cuchara[1], lleno: f < 0.35 }] });
    },
    // bebe de una taza con las dos manos: la sube, bebe con los ojos cerrados y la baja
    beber(t) {
      const f = fase(t, 2.6), sube = suave(Math.min(1, f / 0.25)) * (1 - suave(Math.max(0, (f - 0.75) / 0.25)));
      const taza = mezcla([0, -150], [0, -228], sube);
      return Object.assign(base(t), { manos: { i: [taza[0] - 44, taza[1] + 6], d: [taza[0] + 44, taza[1] + 6] }, giro: 0, baja: -0.5 * sube,
        ojos: sube > 0.8 ? 'cerrados' : parpadeo(t), boca: sube > 0.6 ? 'oculta' : 'base', objetos: [{ tipo: 'taza', x: taza[0], y: taza[1], inclina: 0.5 * sube }] });
    },
    // la ducha: cae el agua de la alcachofa y se frota la cabeza con las dos manos, con espuma
    banar: t => Object.assign(base(t), { manos: { i: [-150 + 12 * ola(t, 2), -320 + 10 * ola(t, 4)], d: [150 - 12 * ola(t, 2), -320 - 10 * ola(t, 4)] },
      ojos: 'cerrados', boca: 'sonrisa', orejas: 0.6, objetos: [{ tipo: 'alcachofa', x: 80, y: -600 }],
      efectos: [{ tipo: 'lluvia', f: fase(t, 0.6) }, { tipo: 'espuma', f: fase(t, 1.5) }] }),
    // los dientes: el cepillo va de lado a lado delante de la boca, con espuma
    dientes: t => Object.assign(base(t), { manos: { i: REPOSO.i, d: [40 + 22 * ola(t, 2.5), -228] }, boca: 'dientes', ojos: parpadeo(t, 'base'),
      objetos: [{ tipo: 'cepillo', x: 4 + 22 * ola(t, 2.5), y: -233 }], efectos: [{ tipo: 'burbujas', f: fase(t, 1.2) }] }),
    // la cara: se frota las mejillas con las manos y salpica agua, con los ojos apretados
    cara: t => Object.assign(base(t), { manos: { i: [-100, -230 + 14 * ola(t, 2)], d: [100, -230 - 14 * ola(t, 2)] }, ojos: 'apretados', boca: 'base',
      efectos: [{ tipo: 'salpica', f: fase(t, 0.8) }] }),
    // el baño: sentada en el orinal, primero concentrada y luego aliviada
    bano(t) {
      const f = fase(t, 3), alivio = f > 0.6;
      return Object.assign(sienta(base(t), 56), { manos: { i: [-70, -70], d: [70, -70] }, ojos: alivio ? 'feliz' : 'apretados', boca: alivio ? 'sonrisa' : 'apretada',
        aplasta: alivio ? 0.02 * ola(t, 0.5) : 0.03 * Math.abs(ola(t, 3)), objetos: [{ tipo: 'orinal', x: 0, y: 0 }], efectos: alivio ? [{ tipo: 'brillo', f: (f - 0.6) / 0.4 }] : [] });
    },
    // dormir en el puff: sentada y hundida, la cabeza ladeada, respira despacio y salen zetas
    dormir: t => Object.assign(sienta(base(t), 70), { giro: 0.16, baja: 0.5, ojos: 'cerrados', boca: (t % 4) < 2 ? 'o' : 'base', orejas: 0.8,
      manos: { i: [-80, -84], d: [80, -84] }, aplasta: 0.04 * ola(t, 0.22), objetos: [{ tipo: 'puff', x: 0, y: 0 }], efectos: [{ tipo: 'zetas', f: fase(t, 2.5) }] }),
    // jugar con la tableta: sentada en el puff, la sujeta con las dos manos, mira abajo y toca la pantalla de vez en cuando
    tablet(t) {
      const toca = (t % 1.4) < 0.25;
      return Object.assign(sienta(base(t), 70), { baja: 0.9, mira: 0.15 * ola(t, 0.2), manos: { i: [-80, -118], d: toca ? [12, -132] : [80, -118] },
        ojos: parpadeo(t, 'abajo'), boca: toca ? 'abierta' : 'sonrisa', objetos: [{ tipo: 'puff', x: 0, y: 0 }, { tipo: 'tableta', x: 0, y: -118, toca }] });
    },
  };

  const TODAS = { ...GESTOS, ...EMOCIONES, ...ACCIONES };
  const lista = () => ({ gestos: Object.keys(GESTOS), emociones: Object.keys(EMOCIONES), acciones: Object.keys(ACCIONES) });
  // PT.ok(pose) o PT.error('pose-desconocida', { nombre })
  function pose(nombre, t) {
    const f = TODAS[nombre];
    return f ? PT.ok(f(Math.max(0, t))) : PT.error('pose-desconocida', { nombre });
  }
  return { pose, lista, BOCA };
})();

;
// Fans Of Pets · MUÑECO kawaii por código (docs/pets/animacion-2d.md, «muñeco por código»; tarjeta de Arkioner del 3-11-2026). Con una
// pose (muneco-poses.js) y una piel (pieles.js) dice QUÉ formas pintar y en qué capas, sin dibujar nada: elipses, «tubos» (curvas gruesas
// del hombro a la mano, brazos y orejas de goma que se doblan solos) y líneas. Cada capa con contorno se pinta como una silueta unida
// (todos los contornos y luego todos los rellenos), así las juntas no se ven nunca. Unidades del muñeco: pies en y = 0, arriba negativo.
'use strict';
PT.muneco = (() => {
  const CUELLO = [0, -215], HOMBRO = [70, -170], CADERA = [45, -90];
  const CABEZA = { rx: 165, ry: 140, y: -70 };
  const ALTO = 570;
  const MANO_ALTA = -190;   // por encima de esta altura, la mano va por delante de la cabeza   // de los pies a la punta de las orejas largas, en reposo
  const rota = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];

  // lleva una forma de las coordenadas de la cabeza (origen en el cuello) a las del muñeco, con el giro y lo que baja la cabeza
  function enCabeza(f, pose) {
    const pon = p => suma(CUELLO, rota([p[0], p[1] + 10 * pose.baja], pose.giro));
    if (f.t === 'elipse') {
      const [x, y] = pon([f.x, f.y]);
      return { ...f, x, y, g: (f.g || 0) + pose.giro };
    }
    return { ...f, p: f.p.map(pon) };
  }
  // un brazo de goma: del hombro a la mano, con el codo un poco hacia fuera para que la curva sea suave
  function brazo(lado, mano, color) {
    const h = [lado * HOMBRO[0], HOMBRO[1]], medio = [(h[0] + mano[0]) / 2, (h[1] + mano[1]) / 2];
    const dx = mano[0] - h[0], dy = mano[1] - h[1], largo = Math.hypot(dx, dy) || 1;
    const signo = lado * dy >= 0 ? 1 : -1;   // de las dos perpendiculares, la que va hacia fuera del cuerpo
    const codo = [medio[0] + signo * 28 * dy / largo, medio[1] - signo * 28 * dx / largo];
    return { t: 'tubo', p: [h, codo, mano], w: 46, c: color };
  }
  function pierna(lado, pie, color) {
    const c = [lado * CADERA[0], CADERA[1]];
    return { t: 'tubo', p: [c, [(c[0] + pie[0]) / 2 + lado * 4, (c[1] + pie[1]) / 2], pie], w: 52, c: color };
  }
  function cola(piel) {
    if (piel.cola === 'rayas') {
      // una cadena de bolas de color alterno: dentro de la silueta unida salen las rayas
      return [[90, -70, 34], [128, -96, 32], [160, -128, 30], [184, -164, 28], [196, -200, 24]]
        .map(([x, y, r], i) => ({ t: 'elipse', x, y, rx: r, ry: r, c: i % 2 ? piel.raya : piel.pelo }));
    }
    return [{ t: 'elipse', x: 92, y: -100, rx: 30, ry: 28, c: piel.pelo }];
  }
  // las orejas en coordenadas de la cabeza: largas (tubos que se caen con «orejas» y se mecen con el muelle) o redondas
  function orejas(piel, pose, muelle) {
    const caida = pose.orejas + muelle;
    if (piel.orejas === 'largas') {
      return [-1, 1].map(lado => {
        const base = [lado * 60, -150], a = lado * -0.9 * caida;
        const p = [[0, 0], [lado * 22, -100], [lado * 10, -180]].map(q => suma(base, rota(q, -a)));
        return { t: 'tubo', p, w: 58, c: piel.pelo, interior: piel.interior };
      });
    }
    return [-1, 1].map(lado => {
      const [x, y] = rota([lado * 118, -180 - CABEZA.y], lado * 0.35 * caida);
      return { t: 'elipse', x, y: y + CABEZA.y, rx: 50, ry: 46, c: piel.pelo, interior: piel.interior };
    });
  }
  // lo de dentro de las orejas (el rosa del conejo, lo oscuro del hurón): sin contorno, y luego la cabeza lo tapa por abajo
  function interiorOrejas(lista) {
    return lista.map(o => (o.t === 'tubo'
      ? { t: 'linea', p: o.p.map((q, i) => (i === 0 ? suma(q, [0, -18]) : q)), w: 22, c: o.interior }
      : { t: 'elipse', x: o.x, y: o.y + 4, rx: o.rx * 0.55, ry: o.ry * 0.55, c: o.interior }));
  }
  // los detalles de la piel que van dentro de la cabeza (recortados a ella) y los que salen por fuera (con contorno)
  function detallesCabeza(piel) {
    const dentro = [], fuera = [];
    if (piel.hocico) dentro.push({ t: 'elipse', x: 0, y: 10, rx: 150, ry: 92, c: piel.hocico });
    if (piel.detalles.includes('antifaz')) dentro.push({ t: 'poli', p: [[-180, -98], [180, -98], [180, -22], [80, -14], [0, -26], [-80, -14], [-180, -22]], c: piel.antifaz });
    if (piel.detalles.includes('cinta')) {
      dentro.push({ t: 'poli', p: [[-180, -150], [180, -150], [180, -112], [-180, -112]], c: piel.cinta });
      fuera.push({ t: 'tubo', p: [[150, -132], [200, -150], [236, -118]], w: 30, c: piel.cinta }, { t: 'tubo', p: [[150, -132], [196, -110], [216, -70]], w: 28, c: piel.cinta });
    }
    if (piel.detalles.includes('corona')) {
      fuera.push({ t: 'poli', p: [[-58, -198], [-66, -262], [-32, -226], [0, -270], [32, -226], [66, -262], [58, -198]], c: '#ffd84a' });
    }
    return { dentro, fuera };
  }
  const OSCURO = '#1b1020';
  // el trazo de los ojos cerrados y las cejas: oscuro, o claro sobre un antifaz (si no, no se vería)
  const trazoOjo = piel => (piel.antifaz ? '#fdf6ea' : OSCURO);
  // los ojos, según la cara que toque, en coordenadas de la cabeza (dx: mirar a los lados; dy: mirar abajo)
  function ojos(tipo, piel, dx, dy) {
    const sal = [], c = trazoOjo(piel);
    for (const s of [-1, 1]) {
      const x = s * 62 + dx, y = -58 + dy;
      if (tipo === 'cerrados') sal.push({ t: 'linea', p: [[x - 24, y + 2], [x, y + 14], [x + 24, y + 2]], w: 8, c });
      else if (tipo === 'feliz') sal.push({ t: 'linea', p: [[x - 24, y + 8], [x, y - 14], [x + 24, y + 8]], w: 8, c });
      else if (tipo === 'apretados') sal.push({ t: 'linea', p: [[x - s * 20, y - 14], [x + s * 18, y], [x - s * 20, y + 14]], w: 8, c });
      else sal.push(...ojoAbierto(tipo, piel, x, y, s));
    }
    return sal;
  }
  function ojoAbierto(tipo, piel, x, y, s) {
    const r = tipo === 'sorpresa' ? 0.8 : 1, brillo = tipo === 'abajo' ? 10 : 0, sal = [];
    if (piel.antifaz) sal.push({ t: 'elipse', x, y, rx: 31 * r, ry: 37 * r, c: '#fdf6ea' });   // sobre el antifaz, el ojo lleva un aro claro
    sal.push({ t: 'elipse', x, y, rx: 27 * r, ry: 33 * r, c: OSCURO },
      { t: 'elipse', x: x - 9, y: y - 12 + brillo, rx: 10 * r, ry: 12 * r, c: '#ffffff' }, { t: 'elipse', x: x + 10, y: y + 13, rx: 5, ry: 5, c: '#ffffff' });
    if (tipo === 'sueno') sal.push({ t: 'elipse', x, y: y - 22, rx: 34, ry: 26, c: piel.antifaz || piel.pelo });
    if (tipo === 'triste') sal.push({ t: 'linea', p: [[x + s * 26, y - 38], [x + s * 6, y - 46], [x - s * 18, y - 52]], w: 7, c: trazoOjo(piel) });
    if (tipo === 'enfado') sal.push({ t: 'poli', p: [[x - 34, y - 40], [x + 34, y - 40], [x + 34, y + (s < 0 ? -12 : -34)], [x - 34, y + (s < 0 ? -34 : -12)]], c: piel.antifaz || piel.pelo },
      { t: 'linea', p: [[x + s * 30, y - 34], [x, y - 24], [x - s * 30, y - 12]], w: 8, c: trazoOjo(piel) });
    return sal;
  }
  // las bocas, en coordenadas de la cabeza
  const BOCAS = {
    base: (x, y) => [{ t: 'linea', p: [[x - 16, y], [x - 8, y + 12], [x, y + 2], [x + 8, y + 12], [x + 16, y]], w: 6, c: OSCURO }],
    sonrisa: (x, y) => [{ t: 'linea', p: [[x - 22, y - 2], [x, y + 18], [x + 22, y - 2]], w: 7, c: OSCURO }],
    abierta: (x, y) => [{ t: 'poli', p: [[x - 22, y - 4], [x + 22, y - 4], [x + 14, y + 16], [x, y + 22], [x - 14, y + 16]], c: '#7a2236' }, { t: 'elipse', x, y: y + 14, rx: 10, ry: 6, c: '#ff8fa8' }],
    masca: (x, y, t) => [{ t: 'elipse', x, y: y + 6, rx: 12 + 4 * Math.sin(t * 14), ry: 7 + 3 * Math.cos(t * 14), c: '#7a2236' }],
    triste: (x, y) => [{ t: 'linea', p: [[x - 18, y + 14], [x, y], [x + 18, y + 14]], w: 7, c: OSCURO }],
    enfado: (x, y) => [{ t: 'linea', p: [[x - 18, y + 12], [x - 6, y + 4], [x + 6, y + 10], [x + 18, y + 4]], w: 7, c: OSCURO }],
    o: (x, y) => [{ t: 'elipse', x, y: y + 8, rx: 9, ry: 11, c: '#7a2236' }],
    bostezo: (x, y) => [{ t: 'elipse', x, y: y + 12, rx: 22, ry: 26, c: '#7a2236' }, { t: 'elipse', x, y: y + 26, rx: 12, ry: 7, c: '#ff8fa8' }],
    dientes: (x, y) => [{ t: 'poli', p: [[x - 24, y - 2], [x + 24, y - 2], [x + 18, y + 18], [x - 18, y + 18]], c: '#7a2236' }, { t: 'poli', p: [[x - 20, y], [x + 20, y], [x + 18, y + 8], [x - 18, y + 8]], c: '#ffffff' }],
    apretada: (x, y) => [{ t: 'linea', p: [[x - 16, y + 6], [x - 8, y + 2], [x, y + 6], [x + 8, y + 2], [x + 16, y + 6]], w: 6, c: OSCURO }],
    oculta: () => [],
  };
  // la cara entera: mejillas, ojos y boca (moviéndose dentro de la cabeza al mirar o al bajar la vista)
  function cara(pose, piel, t) {
    const dx = 38 * pose.mira, dy = 14 * Math.max(0, pose.baja), rojo = pose.boca === 'apretada' || pose.ojos === 'enfado';
    const mejillas = [-1, 1].map(s => ({ t: 'elipse', x: s * 100 + dx, y: -20 + dy, rx: 30, ry: 18, c: rojo ? '#ff7a8a' : piel.mejillas, a: 0.8 }));
    return [...mejillas, ...ojos(pose.ojos, piel, dx, dy), ...(BOCAS[pose.boca] || BOCAS.base)(dx, -18 + dy, t)];
  }

  // las capas del muñeco con esa pose y esa piel: { cuerpo, cabeza, brazos: { detras, delante } } (listas de { contorno, formas,
  // recorte? }), que se pintan así: cuerpo, objetos delante del cuerpo, brazos de detrás, cabeza, brazos de delante. muelle: lo que se mecen las orejas (lo lleva quien pinta, que guarda
  // el estado). anclas: dónde quedan la boca, los ojos y lo alto de la cabeza, para los objetos y los efectos
  function capas(pose, piel, muelle = 0, t = 0) {
    const cab = { t: 'elipse', x: 0, y: CABEZA.y, rx: CABEZA.rx, ry: CABEZA.ry, c: piel.pelo };
    const enC = f => enCabeza(f, pose), ors = orejas(piel, pose, muelle), det = detallesCabeza(piel), cabeza = enC(cab);
    const cuerpo = [
      { contorno: true, formas: [...cola(piel), pierna(-1, pose.pies.i, piel.pelo), pierna(1, pose.pies.d, piel.pelo), { t: 'elipse', x: 0, y: -125, rx: 95, ry: 88, c: piel.pelo }] },
      { contorno: false, formas: [{ t: 'elipse', x: 0, y: -112, rx: 56, ry: 52, c: piel.barriga }] },
    ];
    const laCabeza = [
      { contorno: true, formas: [...ors.map(enC), cabeza] },
      { contorno: false, formas: [...interiorOrejas(ors).map(enC), cabeza] },   // el interior y otra vez la cabeza: las orejas salen de detrás
      { contorno: false, recorte: cabeza, formas: det.dentro.map(enC) },
      { contorno: true, formas: det.fuera.map(enC) },
      { contorno: false, formas: cara(pose, piel, t).map(enC) },
    ].filter(c => c.formas.length);
    // un brazo con la mano abajo va detrás de la cabeza (así el hombro no tapa la barbilla); levantado, por delante
    const brazos = { detras: [], delante: [] };
    for (const [lado, mano] of [[-1, pose.manos.i], [1, pose.manos.d]]) {
      brazos[mano[1] < MANO_ALTA ? 'delante' : 'detras'].push({ contorno: true, formas: [brazo(lado, mano, piel.pelo)] });
    }
    const anclas = { boca: enC({ t: 'linea', p: [[0, -18]] }).p[0], cima: enC({ t: 'linea', p: [[0, CABEZA.y - CABEZA.ry]] }).p[0],
      ojos: [-1, 1].map(s => enC({ t: 'linea', p: [[s * 62, -58]] }).p[0]) };
    return { cuerpo, cabeza: laCabeza, brazos, anclas };
  }
  // el muelle de las orejas: sigue a su objetivo con retraso y rebote. estado { x, v } → el nuevo (puro: quien pinta lo guarda)
  function muelle(estado, objetivo, dt) {
    const v = (estado.v + (objetivo - estado.x) * 120 * dt) * Math.pow(0.002, dt);
    return { x: estado.x + v * dt, v };
  }
  return { capas, muelle, ALTO, CUELLO };
})();

;
// Fans Of Pets · MUÑECO: los OBJETOS de las acciones (bol, cuchara, taza, alcachofa de la ducha, cepillo, orinal, puff, tableta) y los
// EFECTOS (agua, espuma, burbujas, lágrima, humo, brillos, zetas) del muñeco kawaii por código, como formas en capas igual que el muñeco
// (muneco.js): detrás del cuerpo, delante del cuerpo pero detrás de los brazos, o en la mano. Sin dibujar nada. Unidades del muñeco.
'use strict';
PT.munecoObjetos = (() => {
  const TRAZO = '#2a1a22', AGUA = '#8fd3ff', BLANCO = '#ffffff';
  const capa = (formas, contorno = true) => ({ contorno, formas });
  // cada objeto → { sitio: 'detras' | 'medio' | 'mano', capas }. o: el objeto de la pose ({ tipo, x, y, … })
  const OBJETOS = {
    puff: o => ({ sitio: 'detras', capas: [capa([{ t: 'elipse', x: o.x, y: o.y - 58, rx: 200, ry: 76, c: '#ff8fb8' }]),
      capa([{ t: 'elipse', x: o.x - 40, y: o.y - 92, rx: 90, ry: 22, c: '#ffc2da' }], false)] }),
    orinal: o => ({ sitio: 'detras', capas: [capa([{ t: 'elipse', x: o.x, y: o.y - 40, rx: 120, ry: 44, c: '#bfe6ff' }, { t: 'elipse', x: o.x, y: o.y - 64, rx: 128, ry: 26, c: '#e6f6ff' }])] }),
    alcachofa: o => ({ sitio: 'detras', capas: [capa([{ t: 'tubo', p: [[o.x + 140, o.y - 60], [o.x + 140, o.y - 10], [o.x + 40, o.y - 10]], w: 18, c: '#c9ced8' },
      { t: 'elipse', x: o.x, y: o.y + 4, rx: 62, ry: 22, c: '#dfe4ec' }])] }),
    bol: o => ({ sitio: 'mano', capas: [capa([{ t: 'poli', p: [[o.x - 62, o.y - 18], [o.x + 62, o.y - 18], [o.x + 44, o.y + 22], [o.x - 44, o.y + 22]], c: '#ffb74a' }]),
      capa([{ t: 'elipse', x: o.x, y: o.y - 18, rx: 56, ry: 10, c: '#fff0c8' }], false)] }),
    cuchara: o => ({ sitio: 'mano', capas: [capa([{ t: 'tubo', p: [[o.x + 26, o.y + 40], [o.x + 16, o.y + 20], [o.x + 4, o.y + 4]], w: 9, c: '#c9ced8' },
      { t: 'elipse', x: o.x - 6, y: o.y - 4, rx: 15, ry: 11, c: '#dfe4ec' }]), ...(o.lleno ? [capa([{ t: 'elipse', x: o.x - 6, y: o.y - 8, rx: 9, ry: 6, c: '#fff0c8' }], false)] : [])] }),
    // la taza se inclina hacia la boca al beber (o.inclina, en radianes)
    taza: o => {
      const g = ([x, y]) => [o.x + x * Math.cos(o.inclina || 0) - y * Math.sin(o.inclina || 0), o.y + x * Math.sin(o.inclina || 0) + y * Math.cos(o.inclina || 0)];
      return { sitio: 'mano', capas: [capa([{ t: 'tubo', p: [[40, -16], [62, 0], [40, 18]].map(g), w: 10, c: '#7ec4ff' },
        { t: 'poli', p: [[-40, -30], [40, -30], [34, 30], [-34, 30]].map(g), c: '#7ec4ff' }]),
      capa([{ t: 'elipse', x: g([-10, -2])[0], y: g([-10, -2])[1], rx: 10, ry: 10, c: BLANCO }], false)] };
    },
    cepillo: o => ({ sitio: 'mano', capas: [capa([{ t: 'tubo', p: [[o.x, o.y], [o.x + 40, o.y + 6], [o.x + 80, o.y + 12]], w: 12, c: '#5ad0a0' },
      { t: 'poli', p: [[o.x - 6, o.y - 10], [o.x + 14, o.y - 10], [o.x + 14, o.y + 4], [o.x - 6, o.y + 4]], c: BLANCO }])] }),
    // la tableta se ve por detrás (la pantalla mira a la criatura): la tapa con su logo, y al tocar sale un destello por arriba
    tableta: o => ({ sitio: 'medio', capas: [capa([{ t: 'poli', p: [[o.x - 74, o.y - 50], [o.x + 74, o.y - 50], [o.x + 74, o.y + 42], [o.x - 74, o.y + 42]], c: '#6c7393' }]),
      capa([{ t: 'elipse', x: o.x, y: o.y - 4, rx: 14, ry: 14, c: '#b9bfd6' }, ...(o.toca ? [{ t: 'elipse', x: o.x, y: o.y - 62, rx: 60, ry: 10, c: '#b8f0ff', a: 0.7 }] : [])], false)] }),
  };
  const gota = (x, y, r) => ({ t: 'elipse', x, y, rx: r * 0.7, ry: r, c: AGUA });
  const burbuja = (x, y, r) => ({ t: 'elipse', x, y, rx: r, ry: r, c: BLANCO });
  const estrella = (x, y, r) => ({ t: 'poli', p: [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], c: '#fff3a0' });
  // cada efecto → sus capas, con f (de 0 a 1 en su vuelta) y las anclas del muñeco (boca, ojos, cima de la cabeza)
  const EFECTOS = {
    lluvia: e => [capa([0, 1, 2, 3, 4, 5, 6].map(i => gota(-120 + i * 46 + 18 * (i % 2), -560 + ((e.f + i * 0.37) % 1) * 520, 9)), false)],
    espuma: (e, a) => [capa([0, 1, 2, 3, 4].map(i => burbuja(a.cima[0] - 110 + i * 55, a.cima[1] + 14 - 10 * Math.sin((e.f + i * 0.2) * 6.28), 22 + 6 * (i % 2))))],
    burbujas: (e, a) => [capa([0, 1, 2].map(i => burbuja(a.boca[0] + 30 + i * 22, a.boca[1] - ((e.f + i / 3) % 1) * 60, 8 + 2 * i)))],
    salpica: (e, a) => [capa([-1, 1].flatMap(s => [0, 1].map(i => gota(a.boca[0] + s * (150 + 40 * e.f + 20 * i), a.boca[1] - 60 + 80 * e.f * e.f - 30 * i, 10))), false)],
    lagrima: (e, a) => [capa([gota(a.ojos[0][0] - 10, a.ojos[0][1] + 34 + 90 * e.f, 12)], false)],
    humo: (e, a) => [capa([-1, 1].map(s => burbuja(a.cima[0] + s * 120, a.cima[1] - 10 - 60 * e.f, 18 + 14 * e.f)).map(b => ({ ...b, c: '#e8e2f0', a: 1 - e.f })), false)],
    brillo: (e, a) => [capa([estrella(a.cima[0] - 170, a.cima[1] + 40, 22 * (1 - e.f)), estrella(a.cima[0] + 170, a.cima[1] + 10, 18 * e.f)])],
    zetas: (e, a) => [capa([0, 1].map(i => {
      const f = (e.f + i / 2) % 1, x = a.cima[0] + 120 + 50 * f, y = a.cima[1] + 20 - 120 * f, r = 14 + 12 * f;
      return { t: 'linea', p: [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]], w: 7, c: TRAZO, a: 1 - f * 0.6 };
    }), false)],
  };
  // los objetos y efectos de la pose, repartidos por sitio: { detras, medio, mano, efectos } (listas de capas)
  function capas(pose, anclas) {
    const sal = { detras: [], medio: [], mano: [], efectos: [] };
    for (const o of pose.objetos) {
      const hecho = OBJETOS[o.tipo] && OBJETOS[o.tipo](o);
      if (hecho) sal[hecho.sitio].push(...hecho.capas);
    }
    for (const e of pose.efectos) if (EFECTOS[e.tipo]) sal.efectos.push(...EFECTOS[e.tipo](e, anclas));
    return sal;
  }
  return { capas, objetos: () => Object.keys(OBJETOS), efectos: () => Object.keys(EFECTOS) };
})();

;
// Fans Of Pets · MANIQUÍ 3D: las medidas de cada criatura sobre su dibujo original (en píxeles del lienzo de 640) y el esqueleto que
// sale de ellas (docs/pets/animacion-2d.md, «el maniquí 3D con el dibujo proyectado»). El maniquí se ajusta al dibujo: cabeza, cuerpo,
// orejas, brazos, piernas y cola caen donde están en el dibujo, y luego el adaptador (adaptadores/maniqui3d.js) proyecta el dibujo
// encima. Solo datos y cuentas, sin three.js ni dibujo. Unidades del mundo: 1 = k píxeles del dibujo; los pies en y = 0.
'use strict';
PT.maniqui = (() => {
  // padre de cada hueso; el resto de piezas (corona, nudo) van en el hueso que digan
  const PADRE = { cadera: null, cuerpo: 'cadera', cabeza: 'cuerpo', 'oreja-1': 'cabeza', oreja1: 'cabeza', 'brazo-1': 'cuerpo', brazo1: 'cuerpo',
    'pierna-1': 'cadera', pierna1: 'cadera', cola: 'cadera' };
  // cada pieza: hueso, forma ('bola' con centro c y radios r; 'palo' de la base a la punta, colgando o hacia arriba) y su color; los adornos
  // dicen qué son (adorno: 'corona', 'nudo'), para que el muñeco 3D completo les dé su forma, y una cola puede ser un pompón o un palo curvo con panza (curva, panza); una cabeza puede llevar su perfil
  // (pares [altura de -1 a 1, ancho]: la forma de la cabeza por medidas, que solo usa el muñeco 3D completo)
  const MEDIDAS = {
    'animales:huron': {
      dibujo: 'img/criaturas/animales-huron-nino-base.webp', k: 500, cx: 322, suelo: 590, cadera: 540, cuello: 410, color: '#9a6a40',
      ojos: { de: 'dibujo', lista: [[243, 277, 34, 33], [395, 274, 33, 33]], fondo: [57, 59, 60], cerrados: '#efe4d6' }, boca: [320, 357],
      estampado: 'sushi',
      piezas: [
        { hueso: 'cuerpo', forma: 'bola', c: [318, 487], r: [0.235, 0.19, 0.19] },
        { hueso: 'cabeza', forma: 'bola', c: [322, 262], r: [0.425, 0.315, 0.3], z: 0.03, cara: true,
          perfil: [[1, 0.9], [0.4, 0.9], [0.05, 0.83], [-0.2, 0.92], [-0.37, 1.04], [-0.55, 1.03], [-0.8, 1], [-1, 1]] },   // estrecha en la cinta, con mofletes
        { hueso: 'oreja-1', forma: 'bola', c: [180, 143], r: [0.115, 0.115, 0.06], z: -0.05 },
        { hueso: 'oreja1', forma: 'bola', c: [453, 133], r: [0.115, 0.115, 0.06], z: -0.05 },
        { hueso: 'cabeza', forma: 'bola', c: [515, 230], r: [0.09, 0.07, 0.03], color: '#d0343c', adorno: 'nudo' },   // el nudo de la cinta
        { hueso: 'brazo-1', forma: 'palo', base: [222, 425], punta: [180, 482], grueso: 0.05, z: 0.06 },
        { hueso: 'brazo1', forma: 'palo', base: [412, 415], punta: [477, 462], grueso: 0.05, z: 0.06 },
        { hueso: 'pierna-1', forma: 'bola', c: [240, 560], r: [0.075, 0.06, 0.07], z: 0.04 },
        { hueso: 'pierna1', forma: 'bola', c: [383, 560], r: [0.075, 0.06, 0.07], z: 0.04 },
        { hueso: 'cola', forma: 'palo', base: [205, 525], punta: [85, 365], grueso: 0.06, z: -0.08, curva: 0.25, panza: 1.6 },
      ],
    },
    'animales:bunny': {
      dibujo: 'img/criaturas/animales-bunny-nino-base.webp', k: 480, cx: 316, suelo: 557, cadera: 520, cuello: 437, color: '#fffcf8',
      ojos: { de: 'piezas', abiertos: 'img/caras/nino-ojos-base.webp', cerrados: 'img/caras/nino-ojos-cerrados.webp', boca: 'img/caras/nino-boca-base.webp', c: [309, 292] },
      boca: [309, 338], estampado: 'zanahorias',
      piezas: [
        { hueso: 'cuerpo', forma: 'bola', c: [317, 495], r: [0.25, 0.16, 0.19] },
        { hueso: 'cabeza', forma: 'bola', c: [318, 300], r: [0.425, 0.3, 0.3], z: 0.03, cara: true },
        { hueso: 'cabeza', forma: 'bola', c: [306, 125], r: [0.12, 0.085, 0.05], color: '#ffe14a', adorno: 'corona' },   // la corona
        { hueso: 'oreja-1', forma: 'palo', base: [197, 175], punta: [167, 47], grueso: 0.075, z: -0.04, hueca: true },
        { hueso: 'oreja1', forma: 'palo', base: [405, 175], punta: [460, 47], grueso: 0.075, z: -0.04, hueca: true },
        { hueso: 'brazo-1', forma: 'palo', base: [200, 425], punta: [160, 462], grueso: 0.05, z: 0.06 },
        { hueso: 'brazo1', forma: 'palo', base: [425, 425], punta: [455, 465], grueso: 0.05, z: 0.06 },
        { hueso: 'pierna-1', forma: 'bola', c: [240, 530], r: [0.08, 0.06, 0.07], z: 0.04 },
        { hueso: 'pierna1', forma: 'bola', c: [385, 530], r: [0.08, 0.06, 0.07], z: 0.04 },
        { hueso: 'cola', forma: 'bola', c: [462, 450], r: [0.085, 0.1, 0.08], z: -0.12, pompon: true },
      ],
    },
  };
  // del píxel del dibujo al mundo y del mundo a la uv del dibujo (proyección de frente)
  const aMundo = (m, [px, py]) => [(px - m.cx) / m.k, (m.suelo - py) / m.k];
  const uv = (m, [x, y], lado = 640) => [(x * m.k + m.cx) / lado, 1 - (m.suelo - y * m.k) / lado];
  // un palo de la base a la punta: dónde está la base, cuánto mide y cuánto gira (0 = colgando hacia abajo)
  function palo(m, base, punta) {
    const a = aMundo(m, base), b = aMundo(m, punta), dx = b[0] - a[0], dy = b[1] - a[1];
    return { base: a, largo: Math.hypot(dx, dy), giro: Math.atan2(dx, -dy) };
  }
  // dónde va cada hueso (en el mundo, en reposo): la cadera y el cuello por su altura, el resto por la primera pieza que lo use
  function huesos(m) {
    const h = { cadera: [0, aMundo(m, [m.cx, m.cadera])[1], 0], cuerpo: [0, aMundo(m, [m.cx, m.cadera])[1], 0], cabeza: [0, aMundo(m, [m.cx, m.cuello])[1], 0] };
    for (const p of m.piezas) {
      if (h[p.hueso]) continue;
      const pos = p.forma === 'palo' ? palo(m, p.base, p.punta).base : aMundo(m, p.c);
      h[p.hueso] = [pos[0], pos[1], p.z || 0];
    }
    return Object.keys(h).map(n => ({ nombre: n, padre: PADRE[n], pos: h[n] }));
  }
  // cada pieza lista para montar: en qué hueso va, su forma, su centro en el mundo y, si es un palo, su largo y su giro
  function piezas(m) {
    return m.piezas.map((p, i) => {
      const base = { id: i + 1, hueso: p.hueso, forma: p.forma, color: p.color || m.color, cara: !!p.cara, hueca: !!p.hueca, adorno: p.adorno || null,
        pompon: !!p.pompon, ...(p.curva || p.panza ? { curva: p.curva || 0, panza: p.panza || 1 } : {}), ...(p.perfil ? { perfil: p.perfil } : {}) };
      if (p.forma === 'palo') { const q = palo(m, p.base, p.punta); return { ...base, pos: [...q.base, p.z || 0], largo: q.largo, giro: q.giro, grueso: p.grueso }; }
      return { ...base, pos: [...aMundo(m, p.c), p.z || 0], r: p.r };
    });
  }
  // los mechones de pelo (solo los usa el muñeco 3D completo, la f16): picos de la cabeza, de la base a la punta
  const mechones = m => (m.mechones || []).map(q => { const p = palo(m, q.base, q.punta); return { hueso: 'cabeza', forma: 'pico', color: m.color, pos: [...p.base, 0], largo: p.largo, giro: p.giro, grueso: q.grueso }; });
  // PT.ok({ medidas, huesos, piezas, mechones }) o PT.error('maniqui-desconocido', { id })
  function de(id) {
    const m = Object.hasOwn(MEDIDAS, id) ? MEDIDAS[id] : null;
    return m ? PT.ok({ medidas: m, huesos: huesos(m), piezas: piezas(m), mechones: mechones(m) }) : PT.error('maniqui-desconocido', { id });
  }
  return { de, tiene: id => Object.hasOwn(MEDIDAS, id), ids: () => Object.keys(MEDIDAS), aMundo, uv, palo };
})();

;
// Fans Of Pets · MANIQUÍ 3D: las POSES (docs/pets/animacion-2d.md). Cada pose dice, en el instante t, cuánto gira cada hueso del maniquí
// (maniqui.js) desde su reposo, en radianes (x adelante/atrás, y a los lados, z de lado a lado), cuánto se estira (sy) o se mueve
// (px, py, pz), si los ojos van cerrados, a qué altura se sienta la criatura y qué objetos salen (bol, cuchara, cesta). El brazo 1 es el
// de la derecha de la pantalla. Solo cuentas, sin reloj ni dibujo: quien pinta pasa el tiempo.
'use strict';
PT.maniquiPoses = (() => {
  const ola = (t, hz) => Math.sin(2 * Math.PI * hz * t);
  const parpadea = t => (t % 3.2) < 0.14;   // un parpadeo cada 3,2 s
  const respira = (t, cuanto = 0.025, hz = 0.5) => ({ sy: 1 + cuanto * ola(t, hz) });
  const pose = (huesos, extra = {}) => ({ huesos, ojos: 'abiertos', sentado: 0, objetos: [], f: 0, ...extra });

  const POSES = {
    quieto: t => pose({ cuerpo: respira(t), cabeza: { z: 0.05 * ola(t, 0.25) }, 'oreja-1': { z: 0.08 * ola(t, 0.5) }, oreja1: { z: -0.08 * ola(t, 0.5) },
      cola: { z: 0.12 * ola(t, 0.4) } }, { ojos: parpadea(t) ? 'cerrados' : 'abiertos' }),
    // saluda con la mano de la derecha de la pantalla (brazo1); la cabeza se ladea un poco
    saludo: t => pose({ cuerpo: respira(t, 0.02, 0.8), cabeza: { z: -0.1, y: 0.12 }, brazo1: { z: 1.0 + 0.3 * ola(t, 1.6), x: -0.4 }, cola: { z: 0.2 * ola(t, 0.8) } },
      { ojos: parpadea(t) ? 'cerrados' : 'abiertos' }),
    // mira a un lado y al otro: el giro es pequeño, porque de lado el dibujo no enseña nada
    mirar: t => pose({ cabeza: { y: 0.16 * ola(t, 0.3), z: 0.05 * ola(t, 0.3) }, cola: { z: 0.12 * ola(t, 0.4) } }, { ojos: parpadea(t) ? 'cerrados' : 'abiertos' }),
    // come de un bol: lo sujeta el brazo de la izquierda de la pantalla y la cuchara, el de la derecha (brazo1); la cuchara va del bol a la boca (f de 0 a 1) y cierra los ojos al saborear
    comer(t) {
      const f = (Math.sin(t * 3.2) + 1) / 2;
      return pose({ cuerpo: respira(t, 0.015), cabeza: { x: 0.04 + 0.1 * f }, brazo1: { z: 0.1 - 0.25 * f, x: -1.15 - 0.45 * f }, 'brazo-1': { z: -0.5, x: -1.2 } },
        { f, objetos: ['bol', 'cuchara'], ojos: f > 0.8 ? 'cerrados' : 'abiertos' });
    },
    // los minijuegos de cuidado (docs/pets/cuidados-minijuegos.md): el jugador hace la acción y el muñeco solo reacciona, con los brazos colgando.
    // atiende: espera con la cabeza un poco adelantada; mastica: cabecea al ritmo de la masticación; frotado: se deja frotar, con la cabeza ladeada;
    // sacude: se sacude al acabar de ducharse (el giro de la cabeza se amortigua con el tiempo)
    atiende: t => pose({ cuerpo: respira(t), cabeza: { x: 0.1 + 0.02 * ola(t, 0.4), z: 0.04 * ola(t, 0.25) }, cola: { z: 0.14 * ola(t, 0.5) } },
      { ojos: parpadea(t) ? 'cerrados' : 'abiertos' }),
    mastica: t => pose({ cuerpo: respira(t, 0.03, 2.5), cabeza: { x: 0.05 + 0.07 * ola(t, 2.5), z: 0.03 * ola(t, 1.25) }, cola: { z: 0.25 * ola(t, 1.2) } }, { ojos: 'cerrados' }),
    frotado: t => pose({ cuerpo: { ...respira(t, 0.02, 0.8), z: 0.03 * ola(t, 1.5) }, cabeza: { z: 0.1 + 0.03 * ola(t, 1.5), x: 0.05 }, cola: { z: 0.2 * ola(t, 1.5) } }, { ojos: 'cerrados' }),
    sacude: t => pose({ cuerpo: { ...respira(t, 0.02, 0.8), z: 0.1 * ola(t, 6) * Math.exp(-t * 1.5) }, cabeza: { z: 0.25 * ola(t, 6) * Math.exp(-t * 1.5) },
      'oreja-1': { z: 0.3 * ola(t, 6) * Math.exp(-t) }, oreja1: { z: -0.3 * ola(t, 6) * Math.exp(-t) }, cola: { z: 0.4 * ola(t, 6) * Math.exp(-t * 1.5) } }),
    // duerme hundida en su cesta: asoma la cabeza ladeada y las manitas en el borde; sale una zeta (f de 0 a 1 en su vuelta)
    dormir: t => pose({ cuerpo: { x: 0.2, ...respira(t, 0.035, 0.22) }, cabeza: { z: 0.12 + 0.02 * ola(t, 0.22), x: -0.12 },
      'oreja-1': { z: 0.3 }, oreja1: { z: -0.3 }, 'pierna-1': { x: -1.5 }, pierna1: { x: -1.5 },
      brazo1: { x: -1.45, z: -0.35, pz: 0.3, py: 0.05 }, 'brazo-1': { x: -1.45, z: 0.35, pz: 0.3, py: 0.05 } },
    { sentado: 0.07, objetos: ['cesta'], f: (t % 2.5) / 2.5, ojos: 'cerrados' }),
  };
  // PT.ok(pose) o PT.error('pose-desconocida', { nombre })
  function de(nombre, t) {
    const f = Object.hasOwn(POSES, nombre) ? POSES[nombre] : null;
    return f ? PT.ok(f(Math.max(0, t))) : PT.error('pose-desconocida', { nombre });
  }
  return { de, lista: () => Object.keys(POSES) };
})();

;
// Fans Of Pets · MANIQUÍ 3D: la PROYECCIÓN del dibujo sobre las piezas (docs/pets/animacion-2d.md). Cuentas sobre los píxeles del dibujo
// (RGBA, lado × lado) y sobre el mapa de qué pieza se ve delante en cada píxel (ids, uno por píxel, 0 = ninguna). Con ellos sale la
// textura de cada pieza: su trozo del dibujo (alfa 255), lo que tapa otra pieza y se ve al moverse (128: se pinta de su color) y nada
// fuera del dibujo (0: no se pinta), salvo una franja fina del color de la línea alrededor de la silueta, para que al girar una pieza lo
// que asoma por el lado salga como contorno y no como hueco. Sin three.js ni DOM.
'use strict';
PT.maniquiProyeccion = (() => {
  const DENTRO = 128;   // un píxel del dibujo es de la criatura si su alfa pasa de aquí
  const VECINOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // cuánto se aleja cada píxel de la silueta del dibujo: 1 dentro, 2…ancho+1 en la franja de fuera, 0 más lejos
  function franja(rgba, lado, ancho) {
    const d = new Uint8Array(lado * lado);
    let frente = [];
    for (let i = 0; i < lado * lado; i++) if (rgba[i * 4 + 3] > DENTRO) { d[i] = 1; frente.push(i); }
    for (let paso = 2; paso <= ancho + 1 && frente.length; paso++) frente = crece(d, frente, lado, paso);
    return d;
  }
  function crece(d, frente, lado, paso) {
    const sig = [];
    for (const i of frente) {
      const x = i % lado, y = (i / lado) | 0;
      for (const [a, b] of VECINOS) {
        const u = x + a, v = y + b;
        if (u < 0 || v < 0 || u >= lado || v >= lado || d[v * lado + u]) continue;
        d[v * lado + u] = paso; sig.push(v * lado + u);
      }
    }
    return sig;
  }
  // ¿es de esta pieza el píxel? Lo es si se ve delante, o si está a 3 px de ella y no se ve ninguna (para no dejar rendijas)
  function esSuyo(ids, lado, x, y, id) {
    const aqui = ids[y * lado + x];
    if (aqui !== 0) return aqui === id;
    return (x + 3 < lado && ids[y * lado + x + 3] === id) || (x >= 3 && ids[y * lado + x - 3] === id) ||
      (y + 3 < lado && ids[(y + 3) * lado + x] === id) || (y >= 3 && ids[(y - 3) * lado + x] === id);
  }
  const pon = (sal, i, r, g, b) => { sal[i] = r; sal[i + 1] = g; sal[i + 2] = b; sal[i + 3] = 255; };
  // la textura de una pieza (RGBA, lado × lado): ver arriba. linea = [r, g, b] del contorno
  function textura({ rgba, ids, cerca, lado, id, linea }) {
    const sal = new Uint8ClampedArray(lado * lado * 4);
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
      const i = y * lado + x, suyo = esSuyo(ids, lado, x, y, id);
      if (cerca[i] === 1) { if (suyo) pon(sal, i * 4, rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]); else sal[i * 4 + 3] = 128; }
      else if (cerca[i] > 1 && ids[i] === id) pon(sal, i * 4, linea[0], linea[1], linea[2]);
    }
    return sal;
  }
  // ¿cae (x, y) dentro de alguna de las elipses [cx, cy, rx, ry]?
  const enElipse = (lista, x, y) => lista.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
  // el dibujo sin los ojos (para que la capa de ojos pueda parpadear): en su sitio, el color de fondo que se diga (el antifaz, la piel)
  function sinOjos(rgba, lado, ojos, fondo) {
    const sal = new Uint8ClampedArray(rgba);
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) if (enElipse(ojos, x, y)) pon(sal, (y * lado + x) * 4, fondo[0], fondo[1], fondo[2]);
    return sal;
  }
  // solo los ojos del dibujo (el resto transparente)
  function soloOjos(rgba, lado, ojos) {
    const sal = new Uint8ClampedArray(rgba.length);
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
      const i = (y * lado + x) * 4;
      if (enElipse(ojos, x, y)) pon(sal, i, rgba[i], rgba[i + 1], rgba[i + 2]);
    }
    return sal;
  }
  return { franja, textura, sinOjos, soloOjos, enElipse };
})();

;
// Fans Of Pets · TEXTOS (datos): las preguntas de la entrevista de trabajo de Lola (docs/pets/diseno.md, «La entrevista de trabajo» y la pregunta
// del ritmo en «Calendario y desbloqueos») y las frases con humor de oficina de cada cuidado. Todo en español; el inglés, en idioma/en-pets.js.
'use strict';
PT.ENTREVISTA = [
  { p: 'Llega un correo de Microblizz con el asunto URGENTE. ¿Qué haces?', r: ['Lo archivo sin leer', 'Respondo «visto»', 'Lo imprimo y hago un avión', 'Respondo con un GIF'] },
  { p: '¿Qué hay en tu taza de la oficina?', r: ['Café del becario', 'Caos primordial', 'Agua o lo que sea, aquí no se juzga', 'Nada: la taza es decorativa'] },
  { p: 'Phony te cobra por cruzar un puente. ¿Qué haces?', r: ['Lo cruzo a nado', 'Pago con monedas de chocolate', 'Construyo mi propio puente', 'Me quedo a vivir en este lado'] },
  { p: 'IAhorro ha copiado tu trabajo y le ha salido gris y a medias. ¿Qué le dices?', r: ['«Al menos lo ha intentado»', '«Pues ve tú a la reunión del lunes»', 'Le enseño a dibujar con contorno grueso', 'Le cambio la contraseña'] },
  { p: 'La reunión podía haber sido un correo. ¿Cuánto dura?', r: ['Cinco minutos (mentira)', 'Hasta que se acaben las galletas', 'Sigue ahora mismo', '¿Qué reunión?'] },
  { p: 'Lola te enseña un truco de la empresa. ¿Cuál eliges?', r: ['Parecer ocupado con una hoja de cálculo', 'Silenciar el chat de grupo', 'Salir a las 17:59', 'Llevarse los bolígrafos'] },
  { p: 'Elige algo para tu escritorio:', r: ['Una planta que nadie riega', 'Una silla que gira demasiado', 'Una grapadora roja', 'Un cajón lleno de chucherías'] },
  // la del ritmo: la única que cambia algo, y lo dice
  { p: '¿Cómo te gusta trabajar?', ritmo: true, nota: 'Esta sí cuenta: decide lo que dura cada etapa. Si quieres coleccionarlas todas, el rápido; si quieres disfrutar de cada una, el medio o el largo.',
    r: ['A tope, todo para ayer', 'A mi ritmo', 'Sin prisa, que lo bueno se hace esperar'], valores: ['rapido', 'medio', 'largo'] },
];
PT.LOLA = {
  hola: 'Buenos días. Soy Lola: llevo la tienda desde que Microblizz me despidió. Esto es una entrevista de trabajo. Conteste con sinceridad, o como quiera.',
  fin: 'Gracias. Ya le llamaremos.',
  huevos: 'Ah, sí, casi se me olvida. Le toca cuidar de uno de estos huevos. Son de la empresa: no pregunte de dónde salen.',
  ritmo: 'Otra vez por aquí. Me ahorro la entrevista; solo una pregunta: ¿cómo quiere trabajar esta vez?',
  horario: 'Última formalidad: su horario. ¿A qué hora se levanta y a qué hora se acuesta? Le recomiendo poner como hora de despertar la hora a la que usted quiere levantarse.',
};
// las frases de cada cuidado: una al azar cada vez
PT.FRASES = {
  comer: ['Ñam. Mejor que el catering de la última reunión.', 'Comida de verdad: nada de galletas de la sala de juntas.', 'Se lo ha comido todo y ha dejado el plato como un informe: impecable.', 'Desayuno de trabajo, sin trabajo. El mejor.'],
  beber: ['Glu, glu. Hidratación nivel máquina de café.', 'Ha bebido como quien sale de una reunión de tres horas.', 'Bebe con la pajita, como en la cena de empresa.', 'Agua o lo que sea: aquí no se juzga.'],
  banar: ['Limpia como una mesa el lunes a primera hora.', 'Ha salido del baño oliendo a ambientador de recepción.', 'Ni una mancha. Ni en el expediente.', 'Burbujas por todas partes. Recursos Humanos no lo aprobaría.'],
  dormir: ['A dormir. Si llama alguien, está reunida.', 'Se ha quedado frita como en la formación obligatoria.', 'Modo no molestar activado.'],
  despertar: ['Ya está en pie. Con legañas, pero en pie.', 'Arriba. El correo no se contesta solo.'],
  noche: ['Son horas de dormir. ¿Esto cuenta como horas extra?', 'La has despertado de noche. Bosteza como en la reunión de los viernes.', 'Medio dormida, pero presente. Como en cualquier reunión.'],
  durmiendo: ['Está durmiendo. Las reuniones, mejor mañana.', 'Shhh. Está en su descanso reglamentario.'],
  llena: { comer: 'No tiene hambre: se ha comido hasta el bollo del becario.', beber: 'No tiene sed. Ni de café.', banar: 'Ya está limpísima. Más, y desaparece.' },
  tocar: ['El huevo se mueve un poco. Parece que contesta correos ahí dentro.', 'Toc, toc. Dentro alguien dice «estoy en una llamada».', 'Está calentito. Buena señal.'],
  abrigar: ['Le pones una bufanda al huevo. Se le ve más profesional.', 'Bien abrigado, como en la oficina con el aire acondicionado a tope.'],
  nace: '¡Ha nacido {nombre}! Primer día en la empresa.',
  crecido: '{nombre} ha terminado su etapa de adulta. Si la has cuidado bien, puede ascender.',
  triste: 'Tiene la cara de un lunes por la mañana. Necesita que la cuides.',
  // el aseo y las chucherías (desde la niña)
  dientes: ['Dientes como la sonrisa del becario en su primer día.', 'Se lava los dientes como quien llega tarde a una reunión: rápido y con espuma.'],
  cara: ['Cara lavada y lista para la videollamada.', 'Un poco de agua y ya parece que ha dormido ocho horas.'],
  bano: ['Ha ido al baño con el periódico. Nadie pregunta.', 'Pausa reglamentaria. Con lectura.'],
  chuche: ['Una chuche del cajón de la oficina. Se le ilumina la cara.', 'Azúcar de media tarde: el combustible de cualquier reunión.'],
  empacho: ['No quiere comida de verdad: le duele la barriga de tanta chuche.', 'Está empachada. Hoy cena ligero, dice.'],
  muchasChuches: ['Demasiadas chuches por hoy. Ahora le duele la barriga.', 'La máquina de chucherías ha dicho basta. Y su barriga también.'],
  // los minijuegos
  jugar: ['Un rato de juego y vuelve con las pilas cargadas.', 'Ha jugado como quien se escapa a la máquina de café: feliz y sin remordimientos.'],
  muchasJugadas: ['Por hoy ya ha jugado bastante. Mañana más.', 'Hasta el becario descansa. Mañana sigue jugando.'],
  // crecer, ascender y las cartas
  crecio: { nino: '{nombre} ya es una niña. Ahora también quiere divertirse y le toca el aseo.', adolescente: '{nombre} ya es adolescente. Mochila, carpeta y cara de examen.', adulto: '{nombre} ya es adulta. Con buen cuidado podrá ascender a jefa.' },
  listaAscender: '{nombre} está lista para ascender. Pulsa ASCENDER cuando quieras.',
  noAscender: 'Ha terminado la etapa, pero el cuidado no ha sido bastante bueno. Sigue cuidándola unos días más.',
  carta: 'Ha dejado una carta de dimisión sobre la mesa. Tienes dos días para convencerla cuidándola… o una contraoferta.',
  convencida: 'Ha roto la carta de dimisión. Se queda. Por ahora.',
  contraoferta: 'Acepta la contraoferta. Una taza con su nombre y un poco de dignidad.',
  sinContraofertas: 'Ya no acepta más ofertas en esta etapa. Solo cuidarla la convence.',
  seMarcha: 'Se ha ido. Ha dejado la carta, la taza y un post-it que dice «suerte».',
  despedida: 'Despedida. Se va con su caja de cartón y la planta que nadie regaba.',
  ascenso: '¡Ascenso! {nombre} ya es {cargo}. La partida pasa al álbum.',
  // la nómina del día (al acostarse) y los logros
  nomina: 'Evaluación de desempeño del día: {n} Tickets restaurante. Firmado, {nombre}.',
  logroCobrado: 'Chapa nueva en la taquilla: {logro}. Premio: {premio}.',
  // los cargos de cada rama de jefe
  cargo: { operaciones: 'Jefa de Operaciones', creativo: 'Jefa Creativa', personas: 'Jefa de Personas', gamberro: 'Vicepresidenta de Reuniones Que Podían Ser Un Correo', siesta: 'Jefa de la Siesta' },
};
// las etapas y los resultados del álbum, en texto
PT.ETAPA = { bebe: 'bebé', nino: 'niña', adolescente: 'adolescente', adulto: 'adulta', jefe: 'jefa' };
PT.RESULTADO = { ascenso: 'ascendió', dimision: 'dimitió', despedida: 'despedida' };
PT.frase = clave => {   // una frase de esa clave, al azar (es texto de pantalla: aquí sí vale Math.random)
  const l = PT.FRASES[clave];
  return tr(Array.isArray(l) ? l[Math.floor(Math.random() * l.length)] : l);
};

;
// Fans Of Pets · RETOS: los datos de los logros (docs/pets/logros.md), para el sistema común de retos ligeros de core (RETOSL,
// core/js/sistema/retos-ligero.js). Cada logro: id, txt (el nombre), req (el requisito que se lee), tipo (el borde de la chapa y su premio),
// goal (cuántas veces), ev (el aviso que lo cuenta: lo dan los casos de uso por PT.creaAvisos) y r (el premio en Tickets; los grandes, también Bonus).
// Los secretos salen como «???????» hasta conseguirlos. Los de patrón (uno por criatura y por facción) se generan del catálogo.
// Lo que el prototipo aún no tiene (rutinas, vacaciones, rachas, la rama secreta de las empresas, el logro supremo) no está: docs/pets/logros.md.
'use strict';
PT.LOGROS = (() => {
  const P = PETS.premios, grande = { ganada: P.grande, comprada: P.bonusGrande };
  const L = (id, txt, req, tipo, ev, goal = 1, extra = {}) => ({ id, txt, req, tipo, ev, goal, r: extra.r || P[tipo], secreto: !!extra.secreto, antes: extra.antes || [] });
  const fijos = [
    // empezar
    L('contratado', 'Contratado', 'Terminar la entrevista de trabajo.', 'empezar', 'contratado'),
    L('primer-dia', 'Primer día', 'Que eclosione tu primer huevo.', 'empezar', 'nacio', 1, { antes: ['contratado'] }),
    L('horario', 'Ya tiene horario', 'Poner el horario de vida.', 'empezar', 'horario'),
    L('nomina', 'Primera nómina', 'Cobrar la primera evaluación de desempeño del día.', 'empezar', 'nomina', 1, { antes: ['primer-dia'] }),
    L('ascendido', 'Ascendido', 'Ascender por primera vez.', 'empezar', 'ascenso', 1, { antes: ['primer-dia'] }),
    // modos de ritmo
    L('rapido', 'Becario exprés', 'Ascender en modo rápido.', 'modo', 'ascenso-rapido', 1, { antes: ['ascendido'] }),
    L('medio', 'Jornada completa', 'Ascender en modo medio.', 'modo', 'ascenso-medio', 1, { antes: ['ascendido'] }),
    L('largo', 'Contrato indefinido', 'Ascender en modo largo.', 'modo', 'ascenso-largo', 1, { antes: ['ascendido'] }),
    L('polivalente', 'Polivalente', 'Ascender en los tres modos de ritmo.', 'especial', 'polivalente', 1, { antes: ['rapido', 'medio', 'largo'] }),
    // cuidado
    L('chuches', 'Fan Of Chuches', 'Darle tantas chucherías que acabe con empacho 10 veces.', 'especial', 'empacho', 10, { secreto: true }),
    L('siesta', 'Siesta de 20 minutos', 'Echar la primera siesta.', 'cuidado', 'siesta'),
    L('contraoferta', 'Contraoferta aceptada', 'Convencerla para que no dimita (cuidándola en el preaviso o con una contraoferta).', 'cuidado', 'convencida'),
    L('fin-contrato', 'Fin de contrato', 'Que una mascota dimita.', 'cuidado', 'dimision', 1, { secreto: true }),
    L('rrhh', 'Recursos humanos', 'Despedir a una mascota.', 'cuidado', 'despedida', 1, { secreto: true }),
    // ramas y jefes
    L('operaciones', 'Jefe de operaciones', 'Ascender por la rama de operaciones (aguante).', 'rama', 'rama-operaciones', 1, { antes: ['ascendido'] }),
    L('creativo', 'Jefe creativo', 'Ascender por la rama creativa (juego).', 'rama', 'rama-creativo', 1, { antes: ['ascendido'] }),
    L('personas', 'Jefe de personas', 'Ascender por la rama de personas (cariño).', 'rama', 'rama-personas', 1, { antes: ['ascendido'] }),
    L('gamberro', 'Se lleva los méritos', 'Ascender por la rama gamberra.', 'rama', 'rama-gamberro', 1, { secreto: true }),
    L('no-molestar', 'No molestar', 'Conseguir el primer jefe de la siesta.', 'rama', 'rama-siesta', 1, { secreto: true }),
    L('fan-siestas', 'Fan Of Siestas', 'Conseguir el jefe de la siesta de las 72 criaturas.', 'grande', 'jefes-siesta', 72, { secreto: true, r: grande }),
    // colección
    L('medio-album', 'Medio álbum', 'Desbloquear 36 criaturas.', 'especial', 'desbloqueadas', 36),
    L('dios', 'Dios de los coleccionistas', 'Desbloquear las 72 criaturas.', 'grande', 'desbloqueadas', 72, { r: grande }),
  ];
  // por patrón: Fan Of «criatura» (los 5 jefes de esa criatura) y Fan Of «facción» (sus 8 criaturas desbloqueadas)
  const porCriatura = PT.criaturas.lista.map(c => ({ ...L('fan-' + c.id, 'Fan Of {nombre}', 'Conseguir los 5 jefes de {nombre}.', 'criatura', 'jefes:' + c.id, 5), nombre: c.nombre }));
  const porFaccion = PT.criaturas.facciones.map(f => ({ ...L('fan-fac-' + f, 'Fan Of {faccion}', 'Desbloquear las 8 criaturas de {faccion}.', 'faccion', 'fac:' + f, 8), faccion: f }));
  return [...fijos, ...porCriatura, ...porFaccion];
})();

;
// Fans Of Pets · dominio · NECESIDADES: hambre, sed, sueño, limpieza y diversión, cada una entre 0 (fatal) y 100 (perfecta).
// Es un value object: no cambia; cada cuidado o minuto de vida devuelve otras Necesidades. Nunca puede tener un valor fuera de 0..100.
'use strict';
PT.Necesidades = class Necesidades {
  static CLAVES = ['hambre', 'sed', 'sueno', 'limpieza', 'diversion'];
  #v;

  constructor(valores) {
    this.#v = Object.freeze({ ...valores });
    Object.freeze(this);
  }

  // Resultado: las Necesidades, o 'necesidad-invalida' si falta una, no es un número o se sale de 0..100
  static crear(valores) {
    if (!valores || typeof valores !== 'object') return PT.error('necesidad-invalida');
    const v = {};
    for (const k of Necesidades.CLAVES) {
      const n = valores[k];
      if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 100) return PT.error('necesidad-invalida', { clave: k });
      v[k] = n;
    }
    return PT.ok(new Necesidades(v));
  }

  de(clave) { return this.#v[clave]; }

  // otras Necesidades con una sumada (o restada), sin salirse de 0..100
  con(clave, delta) {
    const n = this.#v[clave] + delta;
    return new Necesidades({ ...this.#v, [clave]: n < 0 ? 0 : n > 100 ? 100 : n });
  }

  // otras Necesidades restando a cada una lo que diga gasto (por clave; negativo recupera)
  gasta(gasto) {
    let out = this;
    for (const k in gasto) out = out.con(k, -gasto[k]);
    return out;
  }

  // otras Necesidades con las claves dadas subidas hasta minimo si estaban por debajo (lo que ya estaba por encima no cambia)
  alMenos(claves, minimo) {
    let out = this;
    for (const k of claves) if (this.#v[k] < minimo) out = out.con(k, minimo - this.#v[k]);
    return out;
  }

  // ¿todas las claves dadas están en minimo o más?
  todasAlMenos(claves, minimo) { return claves.every(k => this.#v[k] >= minimo); }

  // ¿alguna de las claves dadas está por debajo de umbral?
  algunaPorDebajo(claves, umbral) { return claves.some(k => this.#v[k] < umbral); }

  aJson() { return { ...this.#v }; }
};

;
// Fans Of Pets · dominio · HORARIO de vida: a qué hora se despierta y a qué hora se acuesta la criatura (minutos desde las 0:00).
// Value object: no se puede crear uno que la tenga despierta menos de las horas mínimas ni durmiendo menos de las suyas (PETS.horario).
'use strict';
PT.Horario = class Horario {
  #despierta; #acuesta;

  constructor(despierta, acuesta) {
    this.#despierta = despierta;
    this.#acuesta = acuesta;
    Object.freeze(this);
  }

  // Resultado: el Horario, o 'horario-invalido' (no son minutos del día) o 'horario-corto' (poco tiempo despierta o dormida).
  // limites: { minDespierta, minDuerme } en minutos
  static crear({ despierta, acuesta } = {}, limites) {
    if (!Horario.#esMinutoDelDia(despierta) || !Horario.#esMinutoDelDia(acuesta)) return PT.error('horario-invalido');
    const enPie = (acuesta - despierta + 1440) % 1440;
    if (enPie < limites.minDespierta || 1440 - enPie < limites.minDuerme) {
      return PT.error('horario-corto', { minDespierta: limites.minDespierta, minDuerme: limites.minDuerme });
    }
    return PT.ok(new Horario(despierta, acuesta));
  }

  static #esMinutoDelDia(m) { return Number.isInteger(m) && m >= 0 && m < 1440; }

  get despierta() { return this.#despierta; }
  get acuesta() { return this.#acuesta; }

  // ¿a ese minuto del día (0..1439) está en su horario de vida, es decir, es «de día» para ella?
  esDia(minutoDelDia) {
    const d = this.#despierta, a = this.#acuesta;
    if (d < a) return minutoDelDia >= d && minutoDelDia < a;
    return minutoDelDia >= d || minutoDelDia < a;   // se acuesta pasada la medianoche
  }

  aJson() { return { despierta: this.#despierta, acuesta: this.#acuesta }; }
};

;
// Fans Of Pets · dominio · HUEVOS: el azar con semilla y la elección de los huevos misteriosos. Puro: la semilla decide, así que
// los mismos huevos salen siempre para la misma semilla (y no hace falta guardar las respuestas de la entrevista).
'use strict';
PT.huevos = {
  // FNV-1a de 32 bits: de un texto, un número que sirve de semilla
  hash(texto) {
    let h = 2166136261;
    for (let i = 0; i < texto.length; i++) {
      h ^= texto.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  },

  // mulberry32: devuelve una función que da números entre 0 y 1, siempre los mismos para la misma semilla
  azar(semilla) {
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  // n criaturas de facciones distintas, al azar con la semilla. criaturas: [{ id, fac }]; facciones: el orden de las facciones
  elige(semilla, criaturas, facciones, n) {
    const r = PT.huevos.azar(semilla), facs = facciones.slice(), out = [];
    for (let i = facs.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [facs[i], facs[j]] = [facs[j], facs[i]];
    }
    for (const fac of facs.slice(0, n)) {
      const de = criaturas.filter(c => c.fac === fac);
      out.push(de[Math.floor(r() * de.length)].id);
    }
    return out;
  },
};

;
// Fans Of Pets · dominio · CARRERA: lo que la criatura lleva hecho en su etapa, día a día: cuántos días buenos, su estilo de cuidado (aguante,
// juego, cariño), las siestas, y la dimisión (días seguidos al mínimo, la carta con preaviso y las contraofertas). Con eso dice si puede
// ascender y a qué rama de jefe (docs/pets/evoluciones.md, «Ramas al ascender») y si se marcha (docs/pets/diseno.md, «Despedida y dimisión»).
// Es parte del agregado Mascota: solo ella la cambia. Las cifras vienen de PETS.ascenso y PETS.dimision.
'use strict';
PT.Carrera = class Carrera {
  #r; #dias = { buenos: 0, total: 0 }; #estilo = { aguante: 0, juego: 0, carino: 0 }; #siestas = 0;
  #diasMal = 0; #dimision = null; #contraofertas = 0;

  // solo desde nueva() o desdeJson(): el estado ya viene comprobado
  constructor(reglas, j = {}) {
    this.#r = reglas;
    if (j.dias) this.#dias = { buenos: j.dias.buenos, total: j.dias.total };
    if (j.estilo) this.#estilo = { aguante: j.estilo.aguante, juego: j.estilo.juego, carino: j.estilo.carino };
    this.#siestas = j.siestas || 0;
    this.#diasMal = j.diasMal || 0;
    this.#dimision = j.dimision ? { dia: j.dimision.dia } : null;
    this.#contraofertas = j.contraofertas || 0;
  }

  // Resultado: la carrera tal como se guardó (lo que falte, de cero), o 'carrera-invalida' si no cuadra (cuentas negativas o rotas,
  // más días buenos que días, una carta de un día que no ha pasado, más contraofertas de las que hay por etapa)
  static desdeJson(reglas, j) {
    if (!j || typeof j !== 'object') return PT.error('carrera-invalida');
    const cuenta = n => n === undefined || (Number.isInteger(n) && n >= 0);
    const dias = { buenos: 0, total: 0, ...(j.dias || {}) }, estilo = { aguante: 0, juego: 0, carino: 0, ...(j.estilo || {}) };
    const cuentas = [dias.buenos, dias.total, estilo.aguante, estilo.juego, estilo.carino, j.siestas, j.diasMal, j.contraofertas];
    if (!cuentas.every(cuenta)) return PT.error('carrera-invalida');
    if (dias.buenos > dias.total || (j.siestas || 0) > dias.total || (j.contraofertas || 0) > reglas.dimision.contraofertas) return PT.error('carrera-invalida');
    if (j.dimision && !(Number.isInteger(j.dimision.dia) && j.dimision.dia >= 1 && j.dimision.dia <= dias.total)) return PT.error('carrera-invalida');
    return PT.ok(new Carrera(reglas, { ...j, dias, estilo }));
  }

  aJson() {
    return { dias: { ...this.#dias }, estilo: { ...this.#estilo }, siestas: this.#siestas, diasMal: this.#diasMal, dimision: this.#dimision ? { ...this.#dimision } : null, contraofertas: this.#contraofertas };
  }

  get dias() { return { ...this.#dias }; }
  get estilo() { return { ...this.#estilo }; }
  get siestas() { return this.#siestas; }
  get diasMal() { return this.#diasMal; }
  get dimision() { return this.#dimision ? { ...this.#dimision } : null; }   // { dia }: el día (de la etapa) en que dejó la carta
  get contraofertas() { return this.#contraofertas; }
  get parteBuena() { return this.#dias.total ? this.#dias.buenos / this.#dias.total : 0; }

  // en una etapa nueva se empieza de cero (el estilo se cuenta por etapa; la dimisión y sus contraofertas también)
  static nueva(reglas) { return new Carrera(reglas); }

  // lo que hace el jugador suma a un estilo
  apunta(estilo) { if (estilo in this.#estilo) this.#estilo[estilo]++; }
  apuntaSiesta() { this.#siestas++; }

  // se cierra un día al acostarse. bueno: cuidada casi todo el día; alMinimo: con alguna necesidad a 0 casi todo el día.
  // Devuelve lo que merece contarse: { carta } (deja la carta de dimisión), { convencida } (rompe la carta) o { seMarcha }
  cierraDia({ bueno, alMinimo }) {
    this.#dias.total++;
    if (bueno) this.#dias.buenos++;
    this.#diasMal = alMinimo ? this.#diasMal + 1 : 0;
    if (this.#dimision) return this.#diaConCarta(bueno);
    if (this.#diasMal >= this.#r.dimision.diasSeguidos) {
      this.#dimision = { dia: this.#dias.total };
      return { carta: true };
    }
    return {};
  }
  #diaConCarta(bueno) {
    if (bueno) {   // cuidarla en el preaviso la convence gratis
      this.#dimision = null;
      this.#diasMal = 0;
      return { convencida: true };
    }
    if (this.#dias.total - this.#dimision.dia >= this.#r.dimision.preavisoDias) return { seMarcha: true };
    return {};
  }

  // la contraoferta: con la carta presentada, como mucho PETS.dimision.contraofertas por etapa. Resultado: ok o 'sin-carta' / 'sin-contraofertas'
  contraoferta() {
    if (!this.#dimision) return PT.error('sin-carta');
    if (this.#contraofertas >= this.#r.dimision.contraofertas) return PT.error('sin-contraofertas');
    this.#contraofertas++;
    this.#dimision = null;
    this.#diasMal = 0;
    return PT.ok(this.#contraofertas);
  }

  // ¿puede ascender? Al menos la parte de días buenos que pide PETS.ascenso (y algún día cerrado)
  get puedeAscender() { return this.#dias.total > 0 && this.parteBuena >= this.#r.ascenso.diasBuenos; }

  // la rama del jefe: la siesta (secreta) manda si ha dormido siestas casi todos los días; gamberro si el cuidado fue irregular;
  // si no, el estilo que más se ha cuidado (empate: aguante > juego > cariño)
  get rama() {
    const A = this.#r.ascenso;
    if (this.#dias.total && this.#siestas / this.#dias.total >= A.siestasDesde) return 'siesta';
    if (this.parteBuena < A.gamberroHasta) return 'gamberro';
    const e = this.#estilo;
    if (e.juego > e.aguante && e.juego >= e.carino) return 'creativo';
    if (e.carino > e.aguante && e.carino > e.juego) return 'personas';
    return 'operaciones';
  }
};

;
// Fans Of Pets · dominio · MASCOTA: la criatura desde que nace hasta que asciende, y sus reglas de vida. Un agregado: por dentro guarda la
// etapa, las necesidades, si duerme y por qué, cuánto lleva creciendo, el día en curso, las chucherías y su carrera (PT.Carrera); por fuera
// solo se cambia con sus métodos (vive minuto a minuto, un cuidado, dormir o despertar, un minijuego, la contraoferta), y cada uno la deja
// en un estado válido o no hace nada y devuelve un error con nombre. No mira el reloj ni la pantalla: le dan la hora (ms), el horario de
// vida (PT.Horario) y la función que pasa de hora a minuto del día. Las cifras vienen de PETS (ajustes.js); el ritmo, del modo elegido.
'use strict';
const PT_MINUTO = 60000;

PT.Mascota = class Mascota {
  #r; #ritmo;   // las reglas (PETS) y el ritmo { horas: { etapa: h }, gasto }
  #etapa = 'bebe'; #nec; #dormida = false; #motivo = ''; #despiertaHasta = 0; #nocheMala = false;
  #crecido = 0; #ultimo; #nacio; #avisoCrecido = false; #siesta = false;
  #hoy = { despierta: 0, mal: 0, alMinimo: 0, chuches: 0, jugadas: 0, siesta: false };   // el día en curso, en minutos (se cierra al acostarse)
  #empachoHasta = 0; #carrera; #rama = '';   // rama: la del jefe, cuando asciende

  constructor(reglas, ritmo, estado) {
    this.#r = reglas;
    this.#ritmo = ritmo;
    this.#etapa = estado.etapa || 'bebe';
    this.#nec = estado.nec;
    this.#nacio = estado.nacio;
    this.#ultimo = estado.ultimo;
    this.#dormida = !!estado.dormida;
    this.#motivo = estado.motivo || '';
    this.#despiertaHasta = estado.despiertaHasta || 0;
    this.#nocheMala = !!estado.nocheMala;
    this.#crecido = estado.crecido || 0;
    this.#avisoCrecido = !!estado.avisoCrecido;
    this.#siesta = !!estado.siesta;
    if (estado.hoy) this.#hoy = { ...this.#hoy, ...estado.hoy };
    this.#empachoHasta = estado.empachoHasta || 0;
    this.#carrera = estado.carrera || PT.Carrera.nueva(reglas);
    this.#rama = estado.rama || '';
  }

  // nace a la hora t, despierta y con las necesidades de nacer
  static nace(reglas, ritmo, t) {
    const nec = PT.Necesidades.crear(reglas.nacer).valor;
    return new Mascota(reglas, ritmo, { nec, nacio: t, ultimo: t });
  }

  // Resultado: la mascota tal como se guardó (lo que falte, como al nacer), o 'mascota-invalida' / 'necesidad-invalida' / 'carrera-invalida'
  // si la partida guardada no vale: se comprueba todo, no solo lo que se toca al operar
  static desdeJson(reglas, ritmo, j) {
    if (!j || typeof j !== 'object') return PT.error('mascota-invalida');
    const nec = PT.Necesidades.crear(j.nec);
    if (!nec.ok) return nec;
    const carrera = PT.Carrera.desdeJson(reglas, j.carrera || {});
    if (!carrera.ok) return carrera;
    const campo = Mascota.#campoMalo(reglas, j);
    if (campo) return PT.error('mascota-invalida', { campo });
    return PT.ok(new Mascota(reglas, ritmo, { ...j, nec: nec.valor, carrera: carrera.valor }));
  }
  // el primer campo que no cuadra, o '' si todos valen (las horas: ms; las cuentas del día: minutos; la etapa, el motivo y la rama: de la lista)
  static #campoMalo(reglas, j) {
    const hora = n => n === undefined || (Number.isFinite(n) && n >= 0), cuenta = n => n === undefined || (Number.isInteger(n) && n >= 0);
    if (!Number.isFinite(j.nacio) || !Number.isFinite(j.ultimo) || j.ultimo < j.nacio) return 'ultimo';
    if (![hora(j.despiertaHasta), hora(j.empachoHasta), cuenta(j.crecido)].every(Boolean)) return 'horas';
    if (!['', 'noche', 'siesta'].includes(j.motivo || '')) return 'motivo';
    if (j.etapa && !reglas.etapas.includes(j.etapa)) return 'etapa';
    if (j.rama && !reglas.ascenso.ramas.includes(j.rama)) return 'rama';
    return Mascota.#diaEnCursoVale(j.hoy) ? '' : 'hoy';
  }
  // el día en curso guardado: cuentas de minutos enteras y no negativas, y la siesta sí o no
  static #diaEnCursoVale(h = {}) {
    if (!h || typeof h !== 'object') return false;
    const cuenta = n => n === undefined || (Number.isInteger(n) && n >= 0);
    return ['despierta', 'mal', 'alMinimo', 'chuches', 'jugadas'].every(k => cuenta(h[k])) && (h.siesta === undefined || typeof h.siesta === 'boolean');
  }

  aJson() {
    return {
      etapa: this.#etapa, nec: this.#nec.aJson(), nacio: this.#nacio, ultimo: this.#ultimo, crecido: this.#crecido, avisoCrecido: this.#avisoCrecido,
      dormida: this.#dormida, motivo: this.#motivo, despiertaHasta: this.#despiertaHasta, nocheMala: this.#nocheMala, siesta: this.#siesta,
      hoy: { ...this.#hoy }, empachoHasta: this.#empachoHasta, carrera: this.#carrera.aJson(), rama: this.#rama,
    };
  }

  // ─── lo que se ve desde fuera ───
  get etapa() { return this.#etapa; }
  get necesidades() { return this.#nec; }
  get dormida() { return this.#dormida; }
  get motivo() { return this.#motivo; }
  get nocheMala() { return this.#nocheMala; }
  get crecido() { return this.#crecido; }          // minutos que lleva creciendo bien cuidada en esta etapa
  get ultimo() { return this.#ultimo; }            // hasta cuándo se ha vivido (ms)
  get nacio() { return this.#nacio; }
  get siesta() { return this.#siesta; }            // ya la han despertado de noche alguna vez: la siesta está desbloqueada
  get carrera() { return this.#carrera; }
  get rama() { return this.#rama; }                // la rama del jefe al que ha ascendido ('' hasta entonces)
  get hoy() { return { ...this.#hoy }; }
  get visibles() { return this.#r.visibles[this.#etapa]; }
  get cuidados() { return this.#r.desbloquea[this.#etapa]; }
  get minijuegos() { return this.#r.etapas.slice(0, this.#r.etapas.indexOf(this.#etapa) + 1).flatMap(e => this.#r.minijuegos[e]); }
  get minutosDeEtapa() { return this.#ritmo.horas[this.#etapa] * 60; }
  get listaParaCrecer() { return this.#crecido >= this.minutosDeEtapa; }
  get faltaParaCrecer() { return this.minutosDeEtapa - this.#crecido; }
  get esAdulta() { return this.#etapa === 'adulto'; }
  get empachada() { return this.#ultimo < this.#empachoHasta; }
  // crece solo mientras ninguna necesidad visible está por los suelos
  get crece() { return this.#nec.todasAlMenos(this.visibles, this.#r.crecerMinimo); }
  get triste() { return this.#nec.algunaPorDebajo(this.visibles, this.#r.triste); }
  // una adulta con buen cuidado asciende al terminar su etapa; si no llega, sigue de adulta hasta conseguirlo
  get puedeAscender() { return this.esAdulta && this.listaParaCrecer && this.#carrera.puedeAscender; }

  // el aviso de «lista para crecer» (o ascender) se da una sola vez por etapa: true la primera vez que toca darlo
  avisaCrecido() {
    if (!this.listaParaCrecer || this.#avisoCrecido) return false;
    this.#avisoCrecido = true;
    return true;
  }

  // ─── el paso del tiempo ───
  // simula minuto a minuto desde la última vez hasta ahora (con el tope de ausencia). Devuelve lo que merece contarse:
  // { durmio } o { desperto }, { crecio: etapa } si ha pasado de etapa, { nomina } al cerrar el día, y lo de la carrera ({ carta }, { convencida }, { seMarcha })
  simulaHasta(ahora, horario, minutoDelDia) {
    const tope = this.#r.tiempo.topeHoras * 60 * PT_MINUTO;
    if (ahora - this.#ultimo > tope) this.#ultimo = ahora - tope;   // lo que pase del tope no cuenta
    const antes = this.#dormida, pasa = {};
    let t = this.#ultimo, eraDia = horario.esDia(minutoDelDia(t));
    while (t + PT_MINUTO <= ahora) {
      t += PT_MINUTO;
      eraDia = this.#vive(t, horario.esDia(minutoDelDia(t)), eraDia, pasa);
    }
    this.#ultimo = t;
    if (antes !== this.#dormida) pasa[this.#dormida ? 'durmio' : 'desperto'] = true;
    return pasa;
  }

  // un minuto de vida a la hora t: el sueño según el horario, el gasto de las necesidades, el día en curso y el crecimiento. Devuelve si era de día
  #vive(t, dia, eraDia, pasa) {
    this.#sueno(t, dia, eraDia, pasa);
    this.#nec = this.#nec.gasta(this.#gastoPorMinuto());
    if (this.#dormida) this.#nec = this.#nec.alMenos(this.visibles, this.#r.sueloDormida);   // la noche no la deja en rojo
    this.#apuntaElMinuto();
    if (this.crece && !this.listaParaCrecer) this.#crecido++;
    if (this.listaParaCrecer && !this.esAdulta) pasa.crecio = this.#creceDeEtapa();
    return dia;
  }

  #apuntaElMinuto() {
    if (this.#dormida) return;
    this.#hoy.despierta++;
    if (!this.crece) this.#hoy.mal++;
    if (this.#nec.algunaPorDebajo(this.visibles, 1)) this.#hoy.alMinimo++;
  }

  // se acuesta y se levanta con su horario; de noche aguanta despierta un rato; la siesta acaba sola
  #sueno(t, dia, eraDia, pasa) {
    const siesta = this.#dormida && this.#motivo === 'siesta';
    if (dia !== eraDia) this.#cambiaElDia(dia, siesta, pasa);
    const seAcabaElRato = !this.#despiertaHasta || t >= this.#despiertaHasta;
    if (!dia && !this.#dormida && seAcabaElRato) this.#duerme('noche');
    if (siesta && this.#nec.de('sueno') >= this.#r.siestaHasta) this.#despierta();
  }

  // la hora de acostarse (una siesta larga pasa a ser la noche; se cierra el día) o la de levantarse
  #cambiaElDia(dia, siesta, pasa) {
    if (!dia) {
      if (!this.#dormida || siesta) this.#duerme('noche');
      Object.assign(pasa, this.#cierraElDia());
      return;
    }
    if (this.#dormida && this.#motivo === 'noche') this.#despierta();
    this.#despiertaHasta = 0;
  }

  // el día se cierra al acostarse: bueno si ha estado descuidada poco rato; al mínimo si alguna necesidad ha estado a 0 casi todo el día.
  // Y la nómina del día ({ nomina }, en Tickets): de PETS.nomina.minimo a .maximo según la parte del día bien cuidada; nunca negativa
  #cierraElDia() {
    const h = this.#hoy, D = this.#r.dia, despierta = Math.max(1, h.despierta);
    if (h.siesta) this.#carrera.apuntaSiesta();
    const pasa = this.#carrera.cierraDia({ bueno: h.mal / despierta <= D.buenoHasta, alMinimo: h.alMinimo / despierta >= D.alMinimoDesde });
    if (h.despierta > 0) pasa.nomina = this.#nomina(1 - h.mal / despierta);
    this.#hoy = { despierta: 0, mal: 0, alMinimo: 0, chuches: 0, jugadas: 0, siesta: false };
    return pasa;
  }
  #nomina(parteBuena) { const N = this.#r.nomina; return Math.round(N.minimo + (N.maximo - N.minimo) * parteBuena); }

  // pasa a la etapa siguiente: empieza a contar de cero (crecimiento, aviso, día y carrera)
  #creceDeEtapa() {
    const E = this.#r.etapas;
    this.#etapa = E[E.indexOf(this.#etapa) + 1];
    this.#crecido = 0;
    this.#avisoCrecido = false;
    this.#carrera = PT.Carrera.nueva(this.#r);
    return this.#etapa;
  }

  // cuánto baja cada necesidad visible en un minuto (dormida: menos, y el sueño se recupera; tras una noche mala o con empacho, peor)
  #gastoPorMinuto() {
    const porHora = this.#dormida ? this.#r.gastoDormida : this.#r.gastoDespierta;
    const ritmo = this.#dormida ? 1 : this.#ritmo.gasto, mala = this.#dormida && this.#nocheMala;
    const g = {};
    for (const k of this.visibles) {
      let v = (porHora[k] || 0) * ritmo;
      if (mala && k === 'sueno') v *= this.#r.nocheMala.sueno;
      if (mala && k === 'hambre') v *= this.#r.nocheMala.hambre;
      if (this.#dormida && this.empachada && k === 'sueno') v *= this.#r.chuches.suenoEmpacho;
      g[k] = v / 60;
    }
    return g;
  }

  #duerme(motivo) {
    const u = this.#r.nocheMala.umbral;
    this.#dormida = true;
    this.#motivo = motivo;
    this.#despiertaHasta = 0;
    this.#nocheMala = motivo === 'noche' && this.#nec.algunaPorDebajo(['hambre', 'sed', 'limpieza'], u);
  }

  #despierta() {
    this.#dormida = false;
    this.#motivo = '';
    this.#nocheMala = false;
  }

  // ─── lo que hace el jugador ───
  // un cuidado (comer, beber, bañar, el aseo, una chuchería). Resultado: ok, o 'durmiendo', 'llena' (de eso ya no quiere más),
  // 'no-desbloqueado' (aún no toca en esta etapa), 'empacho' (no quiere comida de verdad) o 'muchas-chuches' (hoy ya no más)
  cuida(tipo) {
    const antes = this.puedeCuidar(tipo);
    if (!antes.ok) return antes.error === 'muchas-chuches' ? this.#empacha() : antes;
    const efecto = this.#r.cuidados[tipo];
    for (const n in efecto) this.#nec = this.#nec.con(n, efecto[n]);
    this.#apuntaElCuidado(tipo);
    return PT.ok(tipo);
  }
  // ¿se le puede hacer ese cuidado ahora? Mismas reglas que cuida, sin aplicar nada (los minijuegos de cuidado preguntan antes de empezar).
  // Resultado: ok, o el error de cuida (con 'muchas-chuches' sin empachar todavía: eso lo hace cuida)
  puedeCuidar(tipo) {
    if (this.#dormida) return PT.error('durmiendo');
    const efecto = this.#r.cuidados[tipo];
    if (!efecto || tipo === 'jugar') return PT.error('cuidado-desconocido', { tipo });
    if (!this.cuidados.includes(tipo)) return PT.error('no-desbloqueado', { tipo });
    if (this.#nec.de(Object.keys(efecto)[0]) >= this.#r.llena) return PT.error('llena', { tipo });
    if (tipo === 'comer' && this.empachada) return PT.error('empacho');
    if (tipo === 'chuche' && this.#hoy.chuches >= this.#r.chuches.topeDia) return PT.error('muchas-chuches');
    return PT.ok(tipo);
  }
  #empacha() {
    this.#hoy.chuches++;
    this.#empachoHasta = this.#ultimo + this.#r.chuches.empachoHoras * 60 * PT_MINUTO;
    return PT.error('muchas-chuches');
  }
  #apuntaElCuidado(tipo) {
    this.#carrera.apunta('carino');
    if (tipo === 'comer' || tipo === 'beber') this.#carrera.apunta('aguante');
    if (tipo === 'chuche') this.#hoy.chuches++;
  }

  // un minijuego: diversión y estilo de juego, hasta el tope del día. Resultado: ok, o 'durmiendo', 'no-desbloqueado' o 'muchas-jugadas'
  juega(id) {
    if (this.#dormida) return PT.error('durmiendo');
    if (!this.minijuegos.some(m => m.id === id)) return PT.error('no-desbloqueado', { id });
    if (this.#hoy.jugadas >= this.#r.jugadasDia) return PT.error('muchas-jugadas');
    this.#hoy.jugadas++;
    this.#nec = this.#nec.con('diversion', this.#r.cuidados.jugar.diversion);
    this.#carrera.apunta('juego');
    this.#carrera.apunta('carino');
    return PT.ok(id);
  }

  // el botón de dormir o despertar, a la hora `ahora` (esDia: si es de día para ella). Devuelve qué ha pasado:
  // 'dormir' (se duerme: siesta de día, noche si no), 'despertar' (de día) o 'noche' (despertada de noche: un rato en pie, con sueño)
  dormirODespertar(ahora, esDia) {
    if (!this.#dormida) {
      this.#duerme(esDia ? 'siesta' : 'noche');
      if (esDia) this.#hoy.siesta = true;
      return 'dormir';
    }
    this.#despierta();
    if (esDia) return 'despertar';
    this.#despiertaHasta = ahora + this.#r.noche.rato * PT_MINUTO;
    const sueno = this.#nec.de('sueno'), max = this.#r.noche.suenoMax;
    if (sueno > max) this.#nec = this.#nec.con('sueno', max - sueno);
    this.#siesta = true;   // desde ahora se sabe que se puede: la siesta queda desbloqueada
    return 'noche';
  }

  // la contraoferta ante la carta de dimisión: se queda y repone algo las necesidades. Resultado: el de PT.Carrera
  contraoferta() {
    const r = this.#carrera.contraoferta();
    if (!r.ok) return r;
    for (const k of this.visibles) if (this.#nec.de(k) < this.#r.dimision.repone) this.#nec = this.#nec.con(k, this.#r.dimision.repone - this.#nec.de(k));
    return r;
  }

  // el ascenso a jefe: la rama queda fijada. Resultado: la rama, o 'no-puede-ascender'
  asciende() {
    if (!this.puedeAscender) return PT.error('no-puede-ascender');
    this.#rama = this.#carrera.rama;
    return PT.ok(this.#rama);
  }
};

;
// Fans Of Pets · dominio · PARTIDA: la raíz de todo lo que se guarda. Lleva la fase (entrevista → huevos → horario → huevo → mascota → ascenso o
// final), el modo de ritmo, la semilla y los huevos, la criatura elegida, el horario de vida, la mascota (PT.Mascota) cuando nace y el álbum
// de las que ya pasaron. Solo cambia por sus métodos, que comprueban la fase y devuelven un resultado; una partida guardada que no vale no se
// carga a medias: da un error y se empieza de cero. El formato guardado (v: 1) es el del prototipo: lo nuevo son campos opcionales, así que
// una partida anterior carga igual (la fase «bebe» de antes es la mascota en su etapa bebé). Las cifras vienen de PETS; el catálogo (PT.criaturas) se le pasa.
'use strict';
PT.Partida = class Partida {
  static FASES = ['entrevista', 'huevos', 'horario', 'huevo', 'mascota', 'ascenso', 'final', 'ritmo'];   // ritmo: tras otro huevo, Lola pregunta solo el ritmo
  #r; #catalogo;   // las reglas (PETS) y el catálogo de criaturas { lista: [{ id, fac, … }], facciones: [...] }
  #fase = 'entrevista'; #ritmo; #semilla = 0; #huevos = []; #criatura = ''; #horario; #huevoDesde = 0; #mascota = null;
  #album = []; #final = null;   // final: { motivo: 'dimision' | 'despedida' } mientras se enseña la carta

  constructor(reglas, catalogo) {
    this.#r = reglas;
    this.#catalogo = catalogo;
    this.#ritmo = reglas.ritmoPorDefecto;
    this.#horario = PT.Horario.crear(reglas.horario, reglas.horario).valor;
  }

  static nueva(reglas, catalogo) { return new Partida(reglas, catalogo); }

  // Resultado: la partida guardada, o un error ('partida-invalida', 'horario-…', 'mascota-invalida', 'criatura-desconocida') si no vale
  static desdeJson(reglas, catalogo, j) {
    if (!j || typeof j !== 'object' || j.v !== 1) return PT.error('partida-invalida');
    const fase = j.fase === 'bebe' ? 'mascota' : j.fase;
    if (!Partida.FASES.includes(fase)) return PT.error('partida-invalida', { fase: j.fase });
    const p = new Partida(reglas, catalogo);
    const error = p.#carga({ ...j, fase });
    return error || PT.ok(p);
  }

  // rellena desde el JSON; devuelve el error que lo impida, o nada
  #carga(j) {
    this.#fase = j.fase;
    if (j.ritmo !== undefined) {
      if (!this.#r.ritmos[j.ritmo]) return PT.error('ritmo-desconocido', { ritmo: j.ritmo });
      this.#ritmo = j.ritmo;
    }
    this.#semilla = j.semilla || 0;
    this.#huevos = Array.isArray(j.huevos) ? j.huevos.slice() : [];
    if (j.criatura && !this.#buscaCriatura(j.criatura)) return PT.error('criatura-desconocida', { criatura: j.criatura });   // una criatura que ya no existe: de cero
    this.#criatura = j.criatura || '';
    if (j.horario) {
      const h = PT.Horario.crear(j.horario, this.#r.horario);
      if (!h.ok) return h;
      this.#horario = h.valor;
    }
    this.#huevoDesde = j.huevoDesde || 0;
    this.#album = Array.isArray(j.album) ? j.album.map(e => ({ ...e })) : [];
    this.#final = j.final ? { motivo: j.final.motivo } : null;
    if (!['mascota', 'ascenso', 'final'].includes(this.#fase)) return null;
    const m = PT.Mascota.desdeJson(this.#r, this.ritmo, j);
    if (!m.ok) return m;
    this.#mascota = m.valor;
    return null;
  }

  aJson() {
    const j = {
      v: 1, fase: this.#fase, ritmo: this.#ritmo, semilla: this.#semilla, huevos: this.#huevos.slice(), criatura: this.#criatura,
      horario: this.#horario.aJson(), huevoDesde: this.#huevoDesde, album: this.#album.map(e => ({ ...e })), final: this.#final ? { ...this.#final } : null,
    };
    return this.#mascota ? Object.assign(j, this.#mascota.aJson()) : j;
  }

  #buscaCriatura(id) { return this.#catalogo.lista.find(c => c.id === id) || null; }

  get fase() { return this.#fase; }
  get nombreRitmo() { return this.#ritmo; }
  get ritmo() { return this.#r.ritmos[this.#ritmo]; }
  get semilla() { return this.#semilla; }
  get huevos() { return this.#huevos.slice(); }
  get criatura() { return this.#buscaCriatura(this.#criatura); }
  get horario() { return this.#horario; }
  get huevoDesde() { return this.#huevoDesde; }
  get mascota() { return this.#mascota; }
  get album() { return this.#album.map(e => ({ ...e })); }
  get final() { return this.#final ? { ...this.#final } : null; }
  get eclosionaEn() { return this.#huevoDesde + this.#r.huevoHoras * 60 * PT_MINUTO; }

  // ¿es de día para ella a la hora t? (minutoDelDia pasa de hora a minuto del día)
  esDia(t, minutoDelDia) { return this.#horario.esDia(minutoDelDia(t)); }

  // ─── lo que hace el jugador, en orden de fase ───
  // la pregunta del ritmo: en la entrevista o al pedir otro huevo (fase 'ritmo'); con la criatura en marcha no se cambia.
  // Resultado: ok, o 'fase-equivocada' / 'ritmo-desconocido'
  eligeRitmo(nombre) {
    if (this.#fase !== 'entrevista' && this.#fase !== 'ritmo') return PT.error('fase-equivocada', { fase: this.#fase });
    if (!this.#r.ritmos[nombre]) return PT.error('ritmo-desconocido', { ritmo: nombre });
    this.#ritmo = nombre;
    return PT.ok(nombre);
  }

  // acaba la entrevista: con la semilla salen los huevos misteriosos. Resultado: los huevos, o 'fase-equivocada'
  terminaEntrevista(semilla) {
    if (this.#fase !== 'entrevista') return PT.error('fase-equivocada', { fase: this.#fase });
    this.#sacaHuevos(semilla);
    return PT.ok(this.huevos);
  }
  #sacaHuevos(semilla) {
    this.#semilla = semilla >>> 0;
    this.#huevos = PT.huevos.elige(this.#semilla, this.#catalogo.lista, this.#catalogo.facciones, this.#r.huevos);
    this.#fase = 'huevos';
  }

  // se queda el huevo i. Resultado: la criatura, o 'fase-equivocada' o 'huevo-invalido'
  eligeHuevo(i) {
    if (this.#fase !== 'huevos') return PT.error('fase-equivocada', { fase: this.#fase });
    if (!Number.isInteger(i) || i < 0 || i >= this.#huevos.length) return PT.error('huevo-invalido', { i });
    this.#criatura = this.#huevos[i];
    this.#fase = 'horario';
    return PT.ok(this.criatura);
  }

  // pone o cambia el horario de vida a la hora `ahora`. Si ya hay mascota, lo vivido hasta ahora cuenta con el horario de antes.
  // La primera vez (fase horario) empieza a incubar el huevo. Resultado: el Horario, o el error de PT.Horario o 'fase-equivocada'
  ponHorario(datos, ahora, minutoDelDia) {
    if (this.#fase === 'entrevista' || this.#fase === 'huevos' || this.#fase === 'ritmo') return PT.error('fase-equivocada', { fase: this.#fase });
    const h = PT.Horario.crear(datos, this.#r.horario);
    if (!h.ok) return h;
    if (this.#mascota) this.#mascota.simulaHasta(ahora, this.#horario, minutoDelDia);
    this.#horario = h.valor;
    if (this.#fase === 'horario') {
      this.#fase = 'huevo';
      this.#huevoDesde = ahora;
    }
    return h;
  }

  // simula desde la última vez hasta ahora: la eclosión del huevo y la vida de la mascota. Devuelve lo que ha pasado:
  // { nacio, durmio, desperto, crecio, carta, convencida, seMarcha } (si se marcha, la partida pasa al final con su carta)
  simulaHasta(ahora, minutoDelDia) {
    const pasa = {};
    if (this.#fase === 'huevo' && ahora >= this.eclosionaEn) {   // eclosiona: la mascota empieza a vivir a la hora de la eclosión
      this.#mascota = PT.Mascota.nace(this.#r, this.ritmo, this.eclosionaEn);
      this.#fase = 'mascota';
      pasa.nacio = true;
    }
    if (this.#fase !== 'mascota') return pasa;
    Object.assign(pasa, this.#mascota.simulaHasta(ahora, this.#horario, minutoDelDia));
    if (pasa.seMarcha) this.#termina('dimision');
    return pasa;
  }

  // la mascota se va (dimisión) o la despiden: su carta y al álbum
  #termina(motivo) {
    this.#album.push({ criatura: this.#criatura, etapa: this.#mascota.etapa, resultado: motivo, rama: '', cuando: this.#mascota.ultimo });
    this.#final = { motivo };
    this.#fase = 'final';
  }

  #conMascota(fn) {
    if (this.#fase !== 'mascota') return PT.error('fase-equivocada', { fase: this.#fase });
    return fn(this.#mascota);
  }
  // un cuidado de la mascota. Resultado: el de PT.Mascota, o 'fase-equivocada'
  cuida(tipo) { return this.#conMascota(m => m.cuida(tipo)); }
  // ¿se le puede hacer ese cuidado ahora? Como cuida, sin aplicarlo. Resultado: el de PT.Mascota, o 'fase-equivocada'
  puedeCuidar(tipo) { return this.#conMascota(m => m.puedeCuidar(tipo)); }
  // un minijuego. Resultado: el de PT.Mascota, o 'fase-equivocada'
  juega(id) { return this.#conMascota(m => m.juega(id)); }
  // dormir o despertar a la mascota a la hora `ahora`. Resultado: lo que ha pasado ('dormir', 'despertar', 'noche'), o 'fase-equivocada'
  dormirODespertar(ahora, minutoDelDia) { return this.#conMascota(m => PT.ok(m.dormirODespertar(ahora, this.esDia(ahora, minutoDelDia)))); }
  // la contraoferta ante la carta de dimisión. Resultado: el de PT.Mascota, o 'fase-equivocada'
  contraoferta() { return this.#conMascota(m => m.contraoferta()); }

  // el ascenso a jefe: la mascota adulta con buen cuidado. Resultado: la rama, o 'fase-equivocada' / 'no-puede-ascender'
  asciende() {
    return this.#conMascota(m => {
      const r = m.asciende();
      if (!r.ok) return r;
      this.#album.push({ criatura: this.#criatura, etapa: 'jefe', resultado: 'ascenso', rama: r.valor, cuando: m.ultimo });
      this.#fase = 'ascenso';
      return r;
    });
  }

  // despedirla (desde opciones, con confirmación en la pantalla). Resultado: ok, o 'fase-equivocada'
  despide() {
    return this.#conMascota(() => {
      this.#termina('despedida');
      return PT.ok('despedida');
    });
  }

  // tras el ascenso o el final: otro huevo. Sin repetir la entrevista: Lola pregunta solo el ritmo (fase 'ritmo') y después salen los huevos
  // (huevosNuevos). Resultado: ok, o 'fase-equivocada'
  otroHuevo() {
    if (this.#fase !== 'ascenso' && this.#fase !== 'final') return PT.error('fase-equivocada', { fase: this.#fase });
    this.#mascota = null;
    this.#final = null;
    this.#criatura = '';
    this.#huevoDesde = 0;
    this.#fase = 'ritmo';
    return PT.ok('ritmo');
  }
  // con el ritmo ya elegido, los 3 huevos nuevos con la semilla dada. Resultado: los huevos, o 'fase-equivocada'
  huevosNuevos(semilla) {
    if (this.#fase !== 'ritmo') return PT.error('fase-equivocada', { fase: this.#fase });
    this.#sacaHuevos(semilla);
    return PT.ok(this.huevos);
  }
};

;
// Fans Of Pets · dominio · CARTERA: los saldos de las dos monedas de la serie en Pets, Tickets restaurante (la ganada: solo sale de jugar) y
// Bonus (la comprada: con euros o cambiando Tickets, nunca al revés). Un agregado aparte de la partida: el dinero sobrevive a la criatura,
// a otro huevo y a reiniciar. Solo guarda enteros que no bajan de cero; los nombres, el ratio y el puente ganada → comprada son de core
// (MONEDAS, docs/core/MONEDAS.md): aquí solo se ingresa, se paga y se lee. Quién paga qué lo deciden los casos de uso.
'use strict';
PT.MONEDAS = ['ganada', 'comprada'];
PT.Cartera = class Cartera {
  #saldo = { ganada: 0, comprada: 0 };

  constructor(saldo) { if (saldo) this.#saldo = { ...saldo }; }

  static nueva() { return new Cartera(); }
  // Resultado: la cartera guardada, o 'cartera-invalida' (algo que no sea un entero de cero para arriba). Lo que falte, a cero
  static desdeJson(j) {
    if (!j || typeof j !== 'object') return PT.error('cartera-invalida');
    const saldo = {};
    for (const k of PT.MONEDAS) {
      const n = j[k] === undefined ? 0 : j[k];
      if (!Cartera.#cantidad(n, 0)) return PT.error('cartera-invalida', { moneda: k });
      saldo[k] = n;
    }
    return PT.ok(new Cartera(saldo));
  }
  static #cantidad(n, minimo) { return Number.isInteger(n) && n >= minimo; }

  aJson() { return { ...this.#saldo }; }
  saldo(cual) { return this.#saldo[cual] || 0; }

  // entra dinero (un premio, la nómina). Resultado: el saldo nuevo, o 'moneda-desconocida' / 'cantidad-invalida' (n entero de 1 para arriba)
  ingresa(cual, n) {
    if (!PT.MONEDAS.includes(cual)) return PT.error('moneda-desconocida', { moneda: cual });
    if (!Cartera.#cantidad(n, 1)) return PT.error('cantidad-invalida', { n });
    this.#saldo[cual] += n;
    return PT.ok(this.#saldo[cual]);
  }
  // sale dinero (una compra). Resultado: el saldo nuevo, o 'moneda-desconocida' / 'cantidad-invalida' / 'sin-saldo'
  paga(cual, n) {
    if (!PT.MONEDAS.includes(cual)) return PT.error('moneda-desconocida', { moneda: cual });
    if (!Cartera.#cantidad(n, 1)) return PT.error('cantidad-invalida', { n });
    if (this.#saldo[cual] < n) return PT.error('sin-saldo', { moneda: cual, falta: n - this.#saldo[cual] });
    this.#saldo[cual] -= n;
    return PT.ok(this.#saldo[cual]);
  }
  // deja el saldo en n: es la puerta que core (MONEDAS.escribir) usa al cambiar ganada por comprada. Resultado: ok, o los errores de arriba
  fija(cual, n) {
    if (!PT.MONEDAS.includes(cual)) return PT.error('moneda-desconocida', { moneda: cual });
    if (!Cartera.#cantidad(n, 0)) return PT.error('cantidad-invalida', { n });
    this.#saldo[cual] = n;
    return PT.ok(n);
  }
};

;
// Fans Of Pets · dominio · COMIDA: el minijuego de darle de comer con la cuchara (docs/pets/cuidados-minijuegos.md). Un bol con una ración de
// bocados y una cuchara que se llena en el bol y se vacía en la boca. Solo reglas: no sabe de pantalla, gestos ni del cuidado (eso es del caso
// de uso). Resultados con nombre: 'bol-vacio', 'ya-llena', 'cuchara-vacia'.
'use strict';
PT.Comida = class Comida {
  #total;
  #quedan;
  #llena = false;

  constructor(total) { this.#total = total; this.#quedan = total; }

  // Resultado: la comida, o 'bocados-invalidos' (la ración es un entero de 1 para arriba)
  static nueva(bocados) {
    return Number.isInteger(bocados) && bocados >= 1 ? PT.ok(new Comida(bocados)) : PT.error('bocados-invalidos', { bocados });
  }

  get quedan() { return this.#quedan; }
  get nivelBol() { return this.#quedan / this.#total; }   // 1 lleno, 0 vacío
  get cucharaLlena() { return this.#llena; }
  get terminada() { return this.#quedan === 0 && !this.#llena; }

  // la cuchara toca la comida del bol. Resultado: ok, 'bol-vacio' o 'ya-llena'
  llenaCuchara() {
    if (this.#llena) return PT.error('ya-llena');
    if (this.#quedan === 0) return PT.error('bol-vacio');
    this.#llena = true;
    return PT.ok(true);
  }
  // la cuchara llena llega a la boca. Resultado: { quedan, termina } o 'cuchara-vacia'
  daBocado() {
    if (!this.#llena) return PT.error('cuchara-vacia');
    this.#llena = false;
    this.#quedan--;
    return PT.ok({ quedan: this.#quedan, termina: this.#quedan === 0 });
  }
};

;
// Fans Of Pets · dominio · DUCHA: el minijuego de frotar con espuma y aclarar (docs/pets/cuidados-minijuegos.md). El cuerpo se divide en zonas;
// cada una acumula espuma (de 0 a 1) al frotarla. Con la fracción pedida de zonas cubiertas se pasa a aclarar, y el agua quita la espuma hasta
// que todo queda limpio. Fases: 'frotar', 'aclarar' y 'limpia'. Solo reglas, sin pantalla ni reloj: quien juega dice cuánto frota o aclara.
// Resultados con nombre: 'zona-desconocida', 'cantidad-invalida', 'fase-incorrecta'.
'use strict';
PT.Ducha = class Ducha {
  #espuma = {};
  #cubierta;
  #limpia;
  #fase = 'frotar';

  constructor(zonas, cubierta, limpia) {
    for (const z of zonas) this.#espuma[z] = 0;
    this.#cubierta = cubierta;
    this.#limpia = limpia;
  }

  // zonas: nombres (al menos una); cubierta: fracción de zonas llenas para aclarar (de 0 a 1, sin el 0); limpia: espuma que ya cuenta como limpio (de 0 a 1)
  // Resultado: la ducha, o 'ducha-invalida'
  static nueva(zonas, { cubierta, limpia }) {
    const bien = Array.isArray(zonas) && zonas.length > 0 && new Set(zonas).size === zonas.length && cubierta > 0 && cubierta <= 1 && limpia >= 0 && limpia < 1;
    return bien ? PT.ok(new Ducha(zonas, cubierta, limpia)) : PT.error('ducha-invalida');
  }

  get fase() { return this.#fase; }
  get terminada() { return this.#fase === 'limpia'; }
  get zonas() { return Object.keys(this.#espuma); }
  espuma(zona) { return this.#espuma[zona] ?? 0; }

  #comprueba(zona, cantidad, fase) {
    if (!(zona in this.#espuma)) return PT.error('zona-desconocida', { zona });
    if (!(cantidad > 0) || !Number.isFinite(cantidad)) return PT.error('cantidad-invalida', { cantidad });
    return this.#fase === fase ? null : PT.error('fase-incorrecta', { fase: this.#fase });
  }
  // se frota una zona: suma espuma hasta 1. Resultado: la espuma de la zona, o 'fase-incorrecta' (ya se aclara)
  frota(zona, cantidad) {
    const mal = this.#comprueba(zona, cantidad, 'frotar');
    if (mal) return mal;
    this.#espuma[zona] = Math.min(1, this.#espuma[zona] + cantidad);
    if (this.#cubiertas() >= Math.ceil(this.zonas.length * this.#cubierta)) this.#fase = 'aclarar';
    return PT.ok(this.#espuma[zona]);
  }
  #cubiertas() { return this.zonas.filter(z => this.#espuma[z] >= 1).length; }
  // el agua cae sobre una zona: quita espuma. Resultado: la espuma que queda, o 'fase-incorrecta' (aún no hay que aclarar)
  aclara(zona, cantidad) {
    const mal = this.#comprueba(zona, cantidad, 'aclarar');
    if (mal) return mal;
    this.#espuma[zona] = Math.max(0, this.#espuma[zona] - cantidad);
    if (this.#espuma[zona] <= this.#limpia) this.#espuma[zona] = 0;
    if (this.zonas.every(z => this.#espuma[z] === 0)) this.#fase = 'limpia';
    return PT.ok(this.#espuma[zona]);
  }
};

;
// Fans Of Pets · aplicación · AVISOS: lo que la partida le cuenta al sistema de retos (los logros) cada vez que pasa algo. Los casos de uso
// llaman a tras(accion, resultado) después de cada acción del jugador y a pasa(loQuePasa) después de simular; aquí se traduce a los eventos
// que miden los logros (PT.LOGROS: ev) y a los máximos de la colección (criaturas desbloqueadas, jefes por criatura). El dominio no sabe
// de logros: solo cuenta lo que ha pasado. El puerto retos es { evento(ev, n), maximo(ev, n), conseguido(id) } (el adaptador de RETOSL de core,
// o uno de mentira en los tests).
'use strict';
PT.creaAvisos = (retos, partida) => {
  const ev = (nombre, n) => retos.evento(nombre, n);
  const DE_PASA = { nacio: 'nacio', nomina: 'nomina', convencida: 'convencida', seMarcha: 'dimision' };

  // tras una acción del jugador que salió bien (o el error que también cuenta, como el empacho)
  function tras(accion, r) {
    if (accion === 'cuida' && r.error === 'muchas-chuches') ev('empacho');
    if (!r.ok) return;
    if (accion === 'terminaEntrevista') ev('contratado');
    if (accion === 'ponHorario') ev('horario');
    if (accion === 'dormirODespertar' && r.valor === 'dormir' && partida().mascota.motivo === 'siesta') ev('siesta');
    if (accion === 'contraoferta') ev('convencida');
    if (accion === 'despide') { ev('despedida'); coleccion(); }
    if (accion === 'asciende') ascenso(r.valor);
  }
  // tras simular: lo que ha pasado solo
  function pasa(p) {
    for (const k in DE_PASA) if (p[k]) ev(DE_PASA[k]);
    if (p.nacio) coleccion();
  }
  function ascenso(rama) {
    const p = partida();
    ev('ascenso');
    ev('ascenso-' + p.nombreRitmo);
    ev('rama-' + rama);
    coleccion();
    if (['rapido', 'medio', 'largo'].every(id => retos.conseguido(id))) ev('polivalente');
  }
  // los máximos de la colección: criaturas desbloqueadas (eclosionadas alguna vez), por facción, y los jefes conseguidos por criatura
  function coleccion() {
    const p = partida(), vistas = new Set(p.album.map(e => e.criatura));
    if (p.criatura && p.mascota) vistas.add(p.criatura.id);
    retos.maximo('desbloqueadas', vistas.size);
    for (const f of new Set([...vistas].map(id => id.split(':')[0]))) retos.maximo('fac:' + f, [...vistas].filter(id => id.startsWith(f + ':')).length);
    const jefes = {};
    for (const e of p.album) if (e.resultado === 'ascenso') (jefes[e.criatura] = jefes[e.criatura] || new Set()).add(e.rama);
    for (const id in jefes) retos.maximo('jefes:' + id, jefes[id].size);
    retos.maximo('jefes-siesta', Object.keys(jefes).filter(id => jefes[id].has('siesta')).length);
  }
  return { tras, pasa };
};

;
// Fans Of Pets · aplicación · CASOS DE USO: una función por cosa que hace el jugador o el reloj (responder la entrevista, elegir huevo, poner
// el horario, cuidar, jugar, dormir, la contraoferta, ascender, despedir, otro huevo, simular lo que ha pasado, cargar otra partida) y las de DEV. No tienen reglas: cargan la partida, le piden al dominio que haga la
// acción, la guardan y devuelven el resultado para que la pantalla lo cuente. Los puertos que necesitan (se los da principal.js):
//   almacen: { cargaPartida() → json | null, guardaPartida(json), leeExtra(nombre), escribeExtra(nombre, valor) }
//   reloj: { ahora() → ms, minutoDelDia(ms) → 0..1439, adelanta(horas) }
//   retos (opcional): { evento(ev, n), maximo(ev, n), conseguido(id) }: el sistema de logros, avisado por PT.creaAvisos tras cada acción
// La cartera (PT.Cartera: Tickets restaurante y Bonus) va aparte de la partida, en el extra 'cartera' del almacén: sobrevive a otro huevo y a reiniciar.
'use strict';
PT.creaCasos = ({ reglas, catalogo, almacen, reloj, retos }) => {
  let partida = cargaOEmpieza();
  const cartera = cargaCartera();
  const avisos = PT.creaAvisos(retos || { evento() {}, maximo() {}, conseguido: () => false }, () => partida);

  function cargaOEmpieza() {
    const guardada = almacen.cargaPartida();
    const r = guardada ? PT.Partida.desdeJson(reglas, catalogo, guardada) : null;
    return r && r.ok ? r.valor : PT.Partida.nueva(reglas, catalogo);   // sin partida, o una que no vale: se empieza de cero
  }
  function cargaCartera() {
    const guardada = almacen.leeExtra('cartera');
    const r = guardada ? PT.Cartera.desdeJson(guardada) : null;
    return r && r.ok ? r.valor : PT.Cartera.nueva();
  }
  const guarda = () => almacen.guardaPartida(partida.aJson());
  const guardaCartera = () => almacen.escribeExtra('cartera', cartera.aJson());
  const minutoDelDia = t => reloj.minutoDelDia(t);
  const conGuardado = r => { if (r.ok) guarda(); return r; };
  // una acción del jugador: se guarda si salió bien y se avisa a los logros
  const accion = (nombre, r) => { conGuardado(r); avisos.tras(nombre, r); return r; };
  // entra dinero en la cartera: n Tickets (un número) o { ganada, comprada } (los premios grandes)
  function ingresa(premio) {
    const p = typeof premio === 'number' ? { ganada: premio } : premio;
    for (const cual of PT.MONEDAS) if (p[cual] > 0) cartera.ingresa(cual, p[cual]);
    guardaCartera();
  }

  return {
    get partida() { return partida; },
    get cartera() { return cartera; },
    ahora: () => reloj.ahora(),
    minutoDelDia,
    esDia: t => partida.esDia(t, minutoDelDia),

    // la entrevista: la pregunta del ritmo cambia la partida; las demás solo se mezclan con un número al azar para sacar la semilla y se olvidan
    eligeRitmo: nombre => conGuardado(partida.eligeRitmo(nombre)),
    terminaEntrevista(respuestas, azar) {
      const semilla = PT.huevos.hash(respuestas.join('-') + '|' + azar);
      return accion('terminaEntrevista', partida.terminaEntrevista(semilla));
    },
    eligeHuevo: i => conGuardado(partida.eligeHuevo(i)),
    ponHorario: datos => accion('ponHorario', partida.ponHorario(datos, reloj.ahora(), minutoDelDia)),

    // simula desde la última vez: lo de PT.Partida ({ nacio, durmio, desperto, crecio, nomina, carta, convencida, seMarcha }) más
    // { crecido } la primera vez que está lista para crecer o ascender. La nómina del día entra en la cartera.
    // Se guarda solo si ha pasado algo (la mascota ha vivido algún minuto o ha nacido): el reloj llama cada pocos segundos
    simula() {
      const antes = partida.mascota ? partida.mascota.ultimo : 0;
      const pasa = partida.simulaHasta(reloj.ahora(), minutoDelDia), m = partida.mascota;
      if (m && partida.fase === 'mascota' && m.avisaCrecido()) pasa.crecido = true;
      if (m && (m.ultimo !== antes || Object.keys(pasa).length)) guarda();
      if (pasa.nomina) ingresa(pasa.nomina);
      avisos.pasa(pasa);
      return pasa;
    },

    cuida: tipo => accion('cuida', partida.cuida(tipo)),
    puedeCuidar: tipo => partida.puedeCuidar(tipo),   // solo mira: no guarda ni avisa a los logros
    juega: id => conGuardado(partida.juega(id)),
    dormirODespertar: () => accion('dormirODespertar', partida.dormirODespertar(reloj.ahora(), minutoDelDia)),
    contraoferta: () => accion('contraoferta', partida.contraoferta()),
    asciende: () => accion('asciende', partida.asciende()),
    despide: () => accion('despide', partida.despide()),
    // tras el ascenso o el final: 3 huevos nuevos, con un azar de verdad como semilla
    otroHuevo: () => conGuardado(partida.otroHuevo()),
    huevosNuevos: azar => conGuardado(partida.huevosNuevos(PT.huevos.hash('otro|' + azar))),

    // las monedas: el premio de un logro entra en la cartera (lo llama el adaptador de retos al cobrar); core (MONEDAS.escribir) fija
    // el saldo al cambiar Tickets por Bonus
    ingresa,
    fijaSaldo(cual, n) { const r = cartera.fija(cual, n); if (r.ok) guardaCartera(); return r; },

    // cargar una partida guardada en vez de la actual (la que llegue del servidor, o la que DEV retoca). Resultado: el de PT.Partida.desdeJson
    cargaDe(json) {
      const r = PT.Partida.desdeJson(reglas, catalogo, json);
      if (r.ok) { partida = r.valor; guarda(); }
      return r;
    },

    // DEV
    reinicia() { partida = PT.Partida.nueva(reglas, catalogo); guarda(); },
    adelanta(horas) { reloj.adelanta(horas); return this.simula(); },
  };
};

;
// Fans Of Pets · aplicación · CUIDADO JUGADO: los casos de uso de los minijuegos de cuidado (comer con la cuchara, la ducha; docs/pets/cuidados-minijuegos.md).
// Empezar pregunta a la mascota si puede con ese cuidado (si no, el error de siempre: durmiendo, llena, empacho…) y crea el juego con las cifras
// de PETS.cuidado. Terminar aplica el cuidado UNA sola vez y solo si el juego ha acabado: lo abandonado a medias no cuenta. Sin pantalla.
//   casos: { puedeCuidar(tipo), cuida(tipo) } (PT.casos, o uno de mentira en la escena DEV, que no toca la partida)
// Resultado de empezar: { juego, termina() }, o el error. termina(): ok (el del cuidado), 'sin-terminar' o 'ya-aplicado'
'use strict';
PT.creaCuidadoJugado = (casos, ajustes = PETS.cuidado) => {
  function sesion(tipo, juego) {
    let aplicado = false;
    return {
      juego,
      termina() {
        if (aplicado) return PT.error('ya-aplicado');
        if (!juego.terminada) return PT.error('sin-terminar');
        const r = casos.cuida(tipo);
        aplicado = r.ok;
        return r;
      },
    };
  }
  function empieza(tipo, creaJuego) {
    const puede = casos.puedeCuidar(tipo);
    if (!puede.ok) return puede;
    const juego = creaJuego();
    return juego.ok ? PT.ok(sesion(tipo, juego.valor)) : juego;
  }
  return {
    comer: () => empieza('comer', () => PT.Comida.nueva(ajustes.comida.bocados)),
    banar: () => empieza('banar', () => PT.Ducha.nueva(Object.keys(ajustes.ducha.zonas), ajustes.ducha)),
  };
};

;
// Fans Of Pets · adaptador · ALMACÉN LOCAL: la partida del prototipo en localStorage de este navegador, con la clave de AJUSTES.guardado
// (el plan la llevará al servidor con la hora del servidor; aún no). Un solo JSON: lo de la partida (PT.Partida.aJson) y, aparte, lo que
// guardan otros adaptadores en el mismo sobre (el desfase del reloj de DEV y el sonido apagado). Nada se comparte con otros juegos.
'use strict';
PT.creaAlmacenLocal = (clave, almacenamiento) => {
  const EXTRAS = ['desfase', 'muted'];   // lo que no es de la partida pero viaja en el mismo JSON

  function lee() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || null; } catch (e) { return null; }   // sin almacenamiento o JSON roto: no hay partida
  }
  function escribe(json) {
    try { almacenamiento.setItem(clave, JSON.stringify(json)); } catch (e) { /* sin almacenamiento: se juega igual, sin guardar */ }
  }
  const extrasDe = j => Object.fromEntries(EXTRAS.filter(k => j && j[k] !== undefined).map(k => [k, j[k]]));

  return {
    cargaPartida: () => lee(),
    guardaPartida(json) { escribe({ ...json, ...extrasDe(lee()) }); },
    // los extras de otros adaptadores
    leeExtra(nombre) { const j = lee(); return j ? j[nombre] : undefined; },
    escribeExtra(nombre, valor) { escribe({ ...(lee() || {}), [nombre]: valor }); },
  };
};

;
// Fans Of Pets · adaptador · RELOJ: la hora del juego es la de core (HORA.ahora: la del aparato, o la puesta a mano en desarrollo, ADR 047)
// más lo que se haya adelantado con DEV (el desfase se guarda con la partida). El minuto del día sale de la hora local del aparato: el horario
// de vida es «su» mañana y «su» noche. El plan pide la hora del servidor; llegará con el progreso en la nube.
'use strict';
PT.creaReloj = (almacen, hora = () => HORA.ahora()) => ({
  ahora: () => hora() + (almacen.leeExtra('desfase') || 0),
  minutoDelDia(t) {
    const d = new Date(t);
    return d.getHours() * 60 + d.getMinutes();
  },
  // DEV: adelanta el reloj del juego
  adelanta(horas) { almacen.escribeExtra('desfase', (almacen.leeExtra('desfase') || 0) + horas * 60 * PT_MINUTO); },
});
// el reloj en texto: «9:05»
PT.hora = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
// una duración en texto: «1 h 20 min»
PT.duracion = min => {
  min = Math.max(0, Math.ceil(min));
  const h = Math.floor(min / 60), m = min % 60;
  if (!h) return tr('{m} min', { m });
  return m ? tr('{h} h {m} min', { h, m }) : tr('{h} h', { h });
};

;
// Fans Of Pets · adaptador · SONIDO: los efectos del motor de sonido de core (play) y el interruptor de silencio, que se guarda con la partida.
// Las cuatro funciones sueltas de abajo son las que pide el motor de core (ganchos por nombre); Pets aún no tiene música.
'use strict';
PT.creaSonido = almacen => ({
  toca(nombre = 'select') { if (typeof play === 'function') play(nombre); },
  get apagado() { return !!almacen.leeExtra('muted'); },
  alterna() { almacen.escribeExtra('muted', !this.apagado); },
});
function sonidoApagado() { return PT.sonido ? PT.sonido.apagado : false; }
function volGeneral() { return sonidoApagado() ? 0 : 1; }
function volMusica() { return 0; }
function musicUpdate() { /* Pets aún no tiene música */ }

;
// Fans Of Pets · adaptador · RETOS: los logros con el sistema común de retos ligeros de core (RETOSL, core/js/sistema/retos-ligero.js) y los
// datos de PT.LOGROS. Guarda lo suyo en el extra 'retos' del almacén (sobrevive a otro huevo y a reiniciar), mira el día en el reloj del juego
// y paga los premios por los casos de uso (la cartera). Hacia dentro da el puerto que esperan los casos de uso: { evento, maximo, conseguido };
// hacia la pantalla, la lista de logros y cobrar. Sin misiones diarias ni semanales (de momento solo logros).
'use strict';
PT.creaRetos = (almacen, reloj, ingresa) => {
  const sobre = { retos: almacen.leeExtra('retos') || undefined };
  const RL = RETOSL.crear({
    save: () => sobre,
    guardar: () => almacen.escribeExtra('retos', sobre.retos),
    pagar: r => ingresa(r),
    diarias: [], semanales: [], logros: PT.LOGROS, nDiarias: 0, nSemanales: 0,
    hoy: () => new Date(reloj.ahora()),
  });
  return {
    evento: (ev, n) => RL.evento(ev, n),
    maximo: (ev, n) => RL.maximo(ev, n),
    conseguido: id => RL.lista('l').some(l => l.id === id && l.listo),
    // para la pantalla: cada logro con su progreso ([{ id, txt, goal, prog, r, listo, cobrada }]), cuántos esperan cobro, y cobrar uno
    lista: () => RL.lista('l'),
    listos: () => RL.listos('l'),
    cobrar: id => RL.cobrar('l', id),
  };
};

;
// Fans Of Pets · adaptador · PINTAR: el dibujo provisional en el lienzo (la oficina de fondo, Lola, los huevos y el bebé como un blob del color
// de su facción con ojos grandes) y los efectos de cada cuidado. Solo lee el estado que le pasan: no sabe de partidas ni de reglas.
// Las criaturas que ya tienen dibujo kawaii se pintan con arte.js.
'use strict';
PT.pintor = (() => {
  const TINTA = '#20102c';
  function aclara(hex, f) {   // mezcla un color con blanco (f > 0) o con negro (f < 0)
    const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function trazo(ctx, ancho = 6) { ctx.lineWidth = ancho; ctx.strokeStyle = TINTA; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }

  // el fondo: pared, ventana (día o noche según su horario) y la mesa
  function oficina(ctx, W, H, dia) {
    ctx.fillStyle = dia ? '#3e2363' : '#1c1030'; ctx.fillRect(0, 0, W, H);
    const vx = 300, vy = 130, vw = 180, vh = 150;
    ctx.fillStyle = dia ? '#7fd4ff' : '#101a3c'; ctx.fillRect(vx, vy, vw, vh);
    if (dia) { ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(vx + 130, vy + 50, 24, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.arc(vx + 130, vy + 50, 20, 0, 7); ctx.fill(); ctx.fillStyle = '#101a3c'; ctx.beginPath(); ctx.arc(vx + 142, vy + 42, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6ea'; for (const [a, b] of [[30, 30], [70, 100], [150, 120], [50, 70]]) ctx.fillRect(vx + a, vy + b, 3, 3); }
    trazo(ctx); ctx.strokeRect(vx, vy, vw, vh); ctx.beginPath(); ctx.moveTo(vx + vw / 2, vy); ctx.lineTo(vx + vw / 2, vy + vh); ctx.stroke();
    ctx.fillStyle = '#8b5530'; ctx.fillRect(-10, 600, W + 20, 40); trazo(ctx); ctx.strokeRect(-10, 600, W + 20, 40);
    ctx.fillStyle = '#6b3f22'; ctx.fillRect(-10, 640, W + 20, H - 640);
  }

  // Lola: cara redonda, moño, gafas y su placa
  function lola(ctx, x, y, s, t) {
    const b = Math.sin(t * 2) * 3;
    ctx.save(); ctx.translate(x, y + b); ctx.scale(s, s);
    trazo(ctx);
    ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.ellipse(0, 120, 110, 70, 0, Math.PI, 0); ctx.fill(); ctx.stroke();   // la chaqueta
    ctx.fillStyle = '#5a2a1a'; ctx.beginPath(); ctx.arc(0, -75, 32, 0, 7); ctx.fill(); ctx.stroke();                     // el moño
    ctx.fillStyle = '#ffd7b0'; ctx.beginPath(); ctx.arc(0, 0, 72, 0, 7); ctx.fill(); ctx.stroke();                       // la cara
    ctx.fillStyle = '#5a2a1a'; ctx.beginPath(); ctx.ellipse(0, -48, 70, 30, 0, Math.PI, 0); ctx.fill();                  // el pelo
    ctx.fillStyle = '#fff'; for (const sx of [-26, 26]) { ctx.beginPath(); ctx.arc(sx, 4, 18, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = TINTA; for (const sx of [-26, 26]) { ctx.beginPath(); ctx.arc(sx, 6, 6, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(8, 4); ctx.stroke();                                                    // el puente de las gafas
    ctx.beginPath(); ctx.moveTo(-18, 40); ctx.quadraticCurveTo(0, 48, 18, 40); ctx.stroke();                               // media sonrisa de entrevista
    ctx.fillStyle = '#fff6ea'; ctx.fillRect(30, 90, 56, 24); trazo(ctx, 3); ctx.strokeRect(30, 90, 56, 24);
    ctx.fillStyle = TINTA; ctx.font = '800 15px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LOLA', 58, 103);
    ctx.restore();
  }

  // un huevo: el color de su facción, con manchas; wob mueve el huevo (al tocarlo) y bufanda lo abriga
  function huevo(ctx, x, y, r, color, t, { wob = 0, bufanda = false, grieta = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 18) * 0.18 * wob);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, r * 1.25, r * 0.85, r * 0.2, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r * 1.12, 0, 0, 7);
    const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, aclara(color, 0.45)); g.addColorStop(1, color); ctx.fillStyle = g; ctx.fill();
    trazo(ctx, Math.max(3, r / 12)); ctx.stroke();
    ctx.fillStyle = aclara(color, -0.25); for (const [a, b, c] of [[-0.35, -0.4, 0.16], [0.3, 0.1, 0.12], [-0.15, 0.55, 0.1]]) { ctx.beginPath(); ctx.arc(a * r, b * r, c * r, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-0.35 * r, -0.65 * r, 0.12 * r, 0.22 * r, -0.4, 0, 7); ctx.fill();
    if (grieta > 0) { trazo(ctx, Math.max(2, r / 20)); ctx.beginPath(); ctx.moveTo(-0.5 * r, -0.1 * r); for (let i = 1; i <= 6; i++) ctx.lineTo(-0.5 * r + i * 0.17 * r, (i % 2 ? -0.25 : -0.05) * r); ctx.globalAlpha = grieta; ctx.stroke(); ctx.globalAlpha = 1; }
    if (bufanda) { ctx.fillStyle = '#ff4b5c'; ctx.beginPath(); ctx.ellipse(0, 0.3 * r, 0.8 * r, 0.16 * r, 0, 0, 7); ctx.fill(); trazo(ctx, Math.max(3, r / 14)); ctx.stroke();
      ctx.beginPath(); ctx.rect(0.3 * r, 0.35 * r, 0.18 * r, 0.5 * r); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  // el bebé: un blob redondo del color de su facción, con ojos grandes. e: { dormida, triste, anim, at } (anim: el cuidado que se está viendo)
  function bebe(ctx, x, y, r, color, t, e) {
    const a = e.anim && t - e.at < 1.4 ? e.anim : '', p = a ? (t - e.at) / 1.4 : 0;
    const resp = e.dormida ? Math.sin(t * 1.6) * 0.04 : Math.sin(t * 3) * 0.03, salto = a && !e.dormida ? Math.abs(Math.sin(p * Math.PI * 3)) * 26 * (1 - p) : 0;
    ctx.save(); ctx.translate(x, y - salto);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, r * 0.95 + salto, r * (0.9 - salto / 200), r * 0.18, 0, 0, 7); ctx.fill();
    ctx.scale(1 + resp, 1 - resp);
    ctx.beginPath(); ctx.moveTo(-r, r * 0.55); ctx.bezierCurveTo(-r * 1.15, -r * 0.9, r * 1.15, -r * 0.9, r, r * 0.55); ctx.quadraticCurveTo(0, r * 1.05, -r, r * 0.55);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, aclara(color, 0.5)); g.addColorStop(1, color); ctx.fillStyle = g; ctx.fill();
    trazo(ctx, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,150,0.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.55, r * 0.22, r * 0.14, r * 0.08, 0, 0, 7); ctx.fill(); }
    trazo(ctx, 6);
    ojos(ctx, r, t, e.dormida);
    boca(ctx, r, t, e, a);
    ctx.restore();
    efecto(ctx, x, y - salto, r, t, e, a, p);
  }
  // los ojos grandes del blob: cerrados si duerme, y parpadea de vez en cuando
  function ojos(ctx, r, t, dormida) {
    if (dormida) {   // ojos cerrados
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * r * 0.33, -r * 0.05, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      return;
    }
    const parpadeo = (t % 4) < 0.12 ? 0.15 : 1;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * r * 0.33, -r * 0.08); ctx.scale(1, parpadeo);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.22, r * 0.27, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = TINTA; ctx.beginPath(); ctx.ellipse(r * 0.03, r * 0.04, r * 0.13, r * 0.17, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.08, -r * 0.05, r * 0.05, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  // la boca: contenta, triste, comiendo o dormida
  function boca(ctx, r, t, e, a) {
    ctx.beginPath();
    if (a === 'comer' || a === 'beber') { ctx.fillStyle = '#7a1f3d'; ctx.ellipse(0, r * 0.32, r * 0.1, r * 0.08 * (1 + Math.sin(t * 20)), 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (e.dormida) { ctx.ellipse(0, r * 0.32, r * 0.05, r * 0.04, 0, 0, 7); ctx.stroke(); }
    else if (e.triste) { ctx.arc(0, r * 0.45, r * 0.14, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    else { ctx.arc(0, r * 0.22, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  }
  // lo que acompaña a cada cuidado: migas, gotas, burbujas o zetas
  function efecto(ctx, x, y, r, t, e, a, p) {
    ctx.save(); trazo(ctx, 3);
    if (a === 'comer') for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ffb347' : '#d39a5f'; ctx.beginPath(); ctx.arc(x - 60 + i * 24, y + r * 0.3 - 80 * (1 - p) + (i % 3) * 8, 7, 0, 7); ctx.fill(); ctx.stroke(); }
    if (a === 'beber') for (let i = 0; i < 5; i++) { const yy = y - r - 20 + ((p * 160 + i * 30) % 120); ctx.fillStyle = '#5ec8ff'; ctx.beginPath(); ctx.moveTo(x - 70 + i * 35, yy - 12); ctx.quadraticCurveTo(x - 60 + i * 35, yy + 8, x - 70 + i * 35, yy + 8); ctx.quadraticCurveTo(x - 80 + i * 35, yy + 8, x - 70 + i * 35, yy - 12); ctx.fill(); ctx.stroke(); }
    if (a === 'banar') for (let i = 0; i < 9; i++) { const ang = i * 0.7 + p * 2, d = r * (0.9 + 0.5 * p); ctx.fillStyle = 'rgba(220,245,255,0.75)'; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * d, y - r * 0.2 + Math.sin(ang) * d * 0.7 - p * 40, 8 + (i % 3) * 5, 0, 7); ctx.fill(); ctx.stroke(); }
    if (e.dormida) {
      ctx.fillStyle = '#fff6ea'; ctx.textAlign = 'center'; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) { const f = (t * 0.5 + i / 3) % 1; ctx.font = `800 ${22 + i * 8}px "Baloo 2", sans-serif`; ctx.globalAlpha = 1 - f;
        ctx.strokeText('Z', x + r * 0.7 + f * 50, y - r * 0.6 - f * 90); ctx.fillText('Z', x + r * 0.7 + f * 50, y - r * 0.6 - f * 90); }
      ctx.globalAlpha = 1;
    }
    if (e.triste && !e.dormida) { ctx.fillStyle = '#5ec8ff'; ctx.beginPath(); ctx.arc(x - r * 0.45, y + ((t * 40) % 30), 6, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  return { TINTA, aclara, trazo, oficina, lola, huevo, bebe, efecto };
})();

;
// Fans Of Pets · adaptador · ANIMACIÓN: qué cara pone la criatura en cada instante por encima de su dibujo (parpadea de vez en cuando,
// bosteza si tiene sueño, mastica mientras come, pone ojos de cachorrito cuando pide algo y cara triste cuando lo está). Puro: solo
// tiempo y estado; no sabe de imágenes ni de lienzo (eso es de arte.js, que compone las piezas de caras.js).
// Las caras: '' (la base), 'parpadeo', 'bostezo', 'masca', 'cachorrito' y 'triste'. Las cifras en PETS.animacion.
'use strict';
PT.creaAnimador = (reglas, azar = Math.random) => {
  let parpadeoEn = -1, bostezoEn = -1;
  const entre = ([a, b]) => a + azar() * (b - a);

  // la cara en el segundo t. e: { cara (forzada: la escena de pruebas), dormida, comiendo, sonolienta, pidiendo, triste }
  function cara(t, e) {
    if (e.cara) return e.cara;
    if (e.dormida) return '';                                           // dormida: los ojos cerrados los pone arte.js
    if (e.comiendo) return Math.floor(t / reglas.mascaCada) % 2 ? 'masca' : '';
    if (parpadeoEn < 0) { parpadeoEn = t + entre(reglas.parpadeoCada); bostezoEn = t + entre(reglas.bostezoCada); }
    return bostezo(t, e) || parpadeo(t) || (e.pidiendo ? 'cachorrito' : e.triste ? 'triste' : '');
  }
  function bostezo(t, e) {
    if (!e.sonolienta || t < bostezoEn) return '';
    if (t < bostezoEn + reglas.bostezoDura) return 'bostezo';
    bostezoEn = siguiente(t, bostezoEn + reglas.bostezoDura, reglas.bostezoCada);
    return '';
  }
  function parpadeo(t) {
    if (t < parpadeoEn) return '';
    if (t < parpadeoEn + reglas.parpadeoDura) return 'parpadeo';
    parpadeoEn = siguiente(t, parpadeoEn + reglas.parpadeoDura, reglas.parpadeoCada);
    return '';
  }
  // el siguiente, contado desde que acabó el anterior (fin); si el tiempo dio un salto (pestaña en segundo plano), desde ahora
  function siguiente(t, fin, rango) {
    const en = fin + entre(rango);
    return en > t ? en : t + entre(rango);
  }
  return { cara };
};

;
// Fans Of Pets · adaptador · ARTE: los dibujos kawaii de las criaturas que ya existen (salen de Yoshi y se guardan en img/criaturas/) y cómo se
// pintan, en cada etapa (de bebé con sus poses; de niña, adolescente y adulta con su base; de jefa, una por rama). Una criatura sin
// dibujo sigue saliendo como el blob provisional de pintar.js. Las criaturas sobre las plantillas (SOBRE_MOLDE) van con la cara vacía y
// se les compone la cara con las piezas de caras.js (boca y ojos) colocadas por las anclas de su plantilla. La ducha se pinta tras una
// mampara pixelada (docs/pets/diseno.md). Solo lee el estado que le pasan.
'use strict';
PT.arte = (() => {
  // criatura → etapa → poses con dibujo. Las poses: base, comer, beber, bano, dientes, cara, ducha y dormir (en su camita).
  // Una pose que falta se pinta con la base. Los bebés van sentados, como un peluche (docs/pets/evoluciones.md)
  const POSES_BEBE = ['base', 'comer', 'beber', 'bano', 'dientes', 'cara', 'ducha', 'dormir'];
  const RAMAS = PETS.ascenso.ramas;
  const ANIMALES = ['bunny', 'squirrel', 'beaver', 'fox', 'meercat', 'junkcoon', 'mechavaca', 'huron'];   // MechaVaca: de bebé es una vaca con un robot de juguete; el robot de verdad llega en el adulto
  const ARTE = Object.fromEntries(ANIMALES.map(k => ['animales:' + k, { bebe: POSES_BEBE, nino: ['base'], adolescente: ['base'], adulto: ['base'], jefe: RAMAS }]));
  const TODAS = { bebe: POSES_BEBE, nino: POSES_BEBE, adolescente: POSES_BEBE, adulto: POSES_BEBE, jefe: RAMAS };   // las 37 sobre las plantillas
  ARTE['animales:bunny'] = TODAS; ARTE['animales:squirrel'] = TODAS; ARTE['animales:fox'] = TODAS;   // CrazyBunny, MadSquirrel y SlyFox
  // dónde está el patito en la ducha de cada criatura (x, y, ancho y alto en fracción del dibujo); si falta, el de PETS.mampara.delante
  const PATITO = {
    'animales:beaver': [0.662, 0.662, 0.17, 0.203],
    'animales:meercat': [0.707, 0.662, 0.155, 0.208], 'animales:junkcoon': [0.685, 0.662, 0.17, 0.212], 'animales:mechavaca': [0.715, 0.7, 0.137, 0.164],
    'animales:huron': [0.67, 0.662, 0.176, 0.22],
    'animales:bunny': null, 'animales:squirrel': null, 'animales:fox': null,   // las duchas sobre las plantillas no llevan patito
  };
  // el cuidado que se está viendo → la pose que lo dibuja
  const POSE = { comer: 'comer', beber: 'beber', banar: 'ducha', dientes: 'dientes', cara: 'cara', bano: 'bano' };
  // las criaturas dibujadas sobre las plantillas lisas (docs/pets/arte.md): van con la cara vacía y la cara se compone con las piezas de
  // caras.js sobre las anclas de la plantilla (anclas.js). Las de antes de las plantillas se quedan con su dibujo quieto. Y la pose base
  // de cada una (su personalidad, una por rama de ascenso; 'kawaii': sin pose propia, la base va sobre el molde liso y solo cambia la cara)
  const SOBRE_MOLDE = { 'animales:bunny': 'loco', 'animales:squirrel': 'kawaii', 'animales:fox': 'kawaii' };
  // las zonas de la cara que en esa pose van tapadas por el dibujo (gafas de sol, antifaz…): ahí no se pone pieza. id → pose → zonas
  const TAPADAS = {
    'animales:bunny': { gamberro: ['ojos'], siesta: ['ojos'], dientes: ['boca'] },   // el cepillo y la espuma tapan la boca
    'animales:squirrel': { gamberro: ['ojos', 'boca'], siesta: ['ojos'], dientes: ['boca'] },   // la gamberra trae su sonrisilla dibujada
    'animales:fox': { gamberro: ['ojos'], siesta: ['ojos'], dientes: ['boca'] },
  };
  const OJOS_CERRADOS = ['cara'];   // poses en las que aprieta los ojos (lavándose la cara) y no parpadea
  const ANIMADORES = {};   // id → su animador (cuándo parpadea…)
  const COMPUESTA = document.createElement('canvas');   // el dibujo con su cara puesta, para pintarlo (o pixelarlo) de una pieza
  const IMG = {};   // 'img/criaturas/animales-bunny-bebe-comer.webp' → Image (se carga la primera vez que hace falta)
  const LOLA = { cara: [357, 209], escala: 0.8 };   // dónde está la cara de Lola en el lienzo de 640 y cuánto se amplía
  const MAMPARA = document.createElement('canvas');

  function carga(ruta) {
    if (!IMG[ruta]) {
      const img = new Image();
      img.src = ruta;
      IMG[ruta] = img;
    }
    const img = IMG[ruta];
    return img.complete && img.naturalWidth ? img : null;
  }
  function imagen(id, etapa, pose) {
    const poses = ARTE[id] && ARTE[id][etapa];
    if (!poses || !poses.includes(pose)) return null;
    return carga(`img/criaturas/${id.replace(':', '-')}-${etapa}-${pose}.webp`);
  }
  const tiene = (id, etapa) => !!(ARTE[id] && ARTE[id][etapa]);
  const ids = () => Object.keys(ARTE);
  const animador = id => ANIMADORES[id] || (ANIMADORES[id] = PT.creaAnimador(PETS.animacion));

  // el dibujo con la cara puesta: sobre la imagen con la cara vacía, la boca y encima los ojos que tocan (caras.eleccion), cada pieza en su
  // sitio por el marco de la cara de la plantilla. Si la criatura no está sobre molde o la pose no tiene anclas, la imagen tal cual.
  // Devuelve lo que hay que pintar (la imagen o el lienzo compuesto, de 640)
  function conCara(id, etapa, pose, cara, e, img) {
    const A = SOBRE_MOLDE[id] && PT.anclas.de(etapa, pose, SOBRE_MOLDE[id]);
    if (!A) return img;
    const L = 640, [mx, my, d] = PT.anclas.marco(A), que = PT.caras.eleccion(cara, { ...e, dormida: e.dormida || OJOS_CERRADOS.includes(pose) });
    COMPUESTA.width = COMPUESTA.height = L;
    const g = COMPUESTA.getContext('2d');
    g.drawImage(img, 0, 0, L, L);
    for (const zona of ['boca', 'ojos']) {
      if (TAPADAS[id] && TAPADAS[id][pose] && TAPADAS[id][pose].includes(zona)) continue;
      const p = PT.caras.pieza(id, etapa, zona, que[zona]) || PT.caras.pieza(id, etapa, zona, 'base');
      const pieza = p && carga(p.ruta);
      if (pieza) g.drawImage(pieza, (mx + p.c[0] * d) * L, (my + p.c[1] * d) * L, p.c[2] * d * L, p.c[3] * d * L);
    }
    return COMPUESTA;
  }
  // la mampara: se ve la pose entera (la ducha por encima) y un cristal centrado en la criatura la tapa de la ducha a los pies; el patito va delante.
  // Lo que queda detrás del cristal se pinta reducido a pocos píxeles y ampliado sin suavizar: sutil, pero no se ve nada.
  // Sobre las plantillas el cristal sale de las anclas: de debajo de la boca a los pies, algo más ancho que los ojos
  function cristalDe(id, etapa) {
    const A = SOBRE_MOLDE[id] && PT.anclas.de(etapa, 'ducha', SOBRE_MOLDE[id]);
    if (!A) return PETS.mampara;
    const [i, d] = A.ojos, x = i[0] - i[2] * 3.4, y = A.boca[1] + i[3] * 1.4;
    return { x, y, w: d[0] + d[2] * 3.4 - x, h: PETS.arte.pies + 0.02 - y };
  }
  function mampara(ctx, img, x, y0, lado, id, etapa) {   // y0: el borde de arriba del dibujo
    const M = PETS.mampara, C = cristalDe(id, etapa), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const dx = x - lado / 2 + C.x * lado, dy = y0 + C.y * lado, dw = C.w * lado, dh = C.h * lado;
    ctx.save();
    ctx.save(); ctx.beginPath(); ctx.rect(x - lado / 2, y0, lado, lado); ctx.roundRect(dx, dy, dw, dh, 14); ctx.clip('evenodd');   // todo menos el cristal
    ctx.drawImage(img, x - lado / 2, y0, lado, lado);
    ctx.restore();
    cristal(ctx, img, dx, dy, dw, dh, C);
    PT.pintor.trazo(ctx, 5); ctx.beginPath(); ctx.roundRect(dx, dy, dw, dh, 14); ctx.stroke();   // el marco
    const P = PATITO[id], D = P ? { x: P[0], y: P[1], w: P[2], h: P[3] } : M.delante;   // el patito, nítido y por delante del cristal (null: sin patito)
    if (P !== null) ctx.drawImage(img, D.x * iw, D.y * ih, D.w * iw, D.h * ih, x - lado / 2 + D.x * lado, y0 + D.y * lado, D.w * lado, D.h * lado);
    ctx.restore();
  }
  function cristal(ctx, img, dx, dy, dw, dh, C) {
    const M = PETS.mampara, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const nx = Math.max(4, Math.round(dw / M.pixel)), ny = Math.max(4, Math.round(dh / M.pixel));
    MAMPARA.width = nx; MAMPARA.height = ny;
    const m = MAMPARA.getContext('2d'); m.clearRect(0, 0, nx, ny);
    m.drawImage(img, C.x * iw, C.y * ih, C.w * iw, C.h * ih, 0, 0, nx, ny);
    ctx.beginPath(); ctx.roundRect(dx, dy, dw, dh, 14);
    ctx.save(); ctx.clip();   // lo de detrás del cristal solo se ve pixelado
    ctx.imageSmoothingEnabled = false; ctx.drawImage(MAMPARA, dx, dy, dw, dh); ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = 'rgba(200,235,255,0.22)'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5;   // dos brillos en diagonal
    for (const f of [0.25, 0.4]) { ctx.beginPath(); ctx.moveTo(dx + dw * f, dy + dh * 0.12); ctx.lineTo(dx + dw * (f - 0.15), dy + dh * 0.4); ctx.stroke(); }
    ctx.restore();
  }

  // qué pose toca en esa etapa y su imagen (o la base si falta); null si aún no hay nada cargado. Un jefe: su rama es la pose
  function poseDe(id, etapa, e, a) {
    const pose = etapa === 'jefe' ? e.rama : e.dormida ? 'dormir' : (a && POSE[a]) || 'base';
    const img = imagen(id, etapa, pose);
    if (img) return { pose, img };
    const base = imagen(id, etapa, 'base');
    return base ? { pose: 'base', img: base } : null;
  }
  // la criatura con su dibujo, en su etapa (o 'jefe' con e.rama): respira, bota al cuidarla y cambia de pose mientras dura el cuidado.
  // e: { dormida, triste, anim, at, rama, sonolienta, pidiendo, cara (forzada) }. Devuelve false si el dibujo aún se está cargando (que pinte el blob)
  function criatura(ctx, id, etapa, x, y, r, t, e) {
    const dura = PETS.poseSegundos, a = e.anim && t - e.at < dura ? e.anim : '', p = a ? (t - e.at) / dura : 0;
    const d = poseDe(id, etapa, e, a);
    if (!d) return false;
    const cama = d.pose === 'dormir';   // dormida en su camita: el dibujo ya trae su zeta
    const lado = r * PETS.arte.lienzo, resp = e.dormida ? Math.sin(t * 1.6) * 0.025 : Math.sin(t * 3) * 0.02;
    const salto = a && !e.dormida ? Math.abs(Math.sin(p * Math.PI * 4)) * 14 * (1 - p) : 0, suelo = y + r * 1.0;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, suelo, r * 0.85, r * 0.16, 0, 0, 7); ctx.fill();
    const cara = animador(id).cara(t, { cara: e.cara, dormida: e.dormida, comiendo: a === 'comer' || a === 'beber', sonolienta: e.sonolienta, pidiendo: e.pidiendo, triste: e.triste });
    const img = conCara(id, etapa, d.pose, cara, e, d.img);
    if (d.pose === 'ducha') mampara(ctx, img, x, suelo - salto - lado * PETS.arte.pies, lado, id, etapa);
    else {
      ctx.translate(x, suelo - salto); ctx.scale(1 + resp, 1 - resp);
      if (e.dormida) ctx.filter = cama ? 'brightness(0.85)' : 'brightness(0.75)';
      ctx.drawImage(img, -lado / 2, -lado * PETS.arte.pies, lado, lado);
      ctx.filter = 'none';
    }
    ctx.restore();
    PT.pintor.efecto(ctx, x, y - salto, r, t, { dormida: e.dormida && !cama, triste: e.triste }, '', p);   // las zetas y la lágrima de pintar.js
    return true;
  }

  // Lola con su dibujo (la de la entrevista, con la carpeta). x, y: el centro de su cara, como PT.pintor.lola; s: la escala
  function lola(ctx, x, y, s, t) {
    const img = carga('img/lola/entrevista.webp');
    if (!img) return false;
    const k = s * LOLA.escala, b = Math.sin(t * 2) * 3;
    ctx.drawImage(img, x - LOLA.cara[0] * k, y + b - LOLA.cara[1] * k, 640 * k, 640 * k);
    return true;
  }

  return { tiene, ids, criatura, lola, sobreMolde: id => !!SOBRE_MOLDE[id] };
})();

;
// Fans Of Pets · adaptador · FIGURAS: pinta una criatura POR PIEZAS (la sacada de su dibujo entero con herramientas/pets/despiece.py):
// lee su carpeta img/criaturas/<facción>-<criatura>/<etapa>/ (mapa.json y una webp por pieza), la monta con los giros del gesto
// (figura.js, gestos.js) y le pone encima la cara viva del molde (caras.js) en el marco medido en su dibujo, girando con la cabeza.
// De momento solo la usa la escena DEV de animaciones (modo dev); la partida sigue con arte.js.
'use strict';
PT.figuras = (() => {
  const CON_PIEZAS = { 'animales:bunny': ['nino'], 'animales:huron': ['nino'] };   // las criaturas ya despiezadas, y en qué etapas
  const MAPAS = {};   // 'animales:bunny/nino' → el mapa (null mientras llega, false si no se pudo leer)
  const IMG = {};
  const ANIMADORES = {};
  const carpeta = (id, etapa) => `img/criaturas/${id.replace(':', '-')}/${etapa}/`;
  const tiene = (id, etapa) => !!(CON_PIEZAS[id] && CON_PIEZAS[id].includes(etapa));
  const animador = id => ANIMADORES[id] || (ANIMADORES[id] = PT.creaAnimador(PETS.animacion));

  function carga(ruta) {
    if (!IMG[ruta]) { IMG[ruta] = new Image(); IMG[ruta].src = ruta; }
    return IMG[ruta].complete && IMG[ruta].naturalWidth ? IMG[ruta] : null;
  }
  // el mapa de esa criatura y etapa; la primera vez lo pide y devuelve null hasta que llega
  function mapa(id, etapa) {
    const k = id + '/' + etapa;
    if (!(k in MAPAS)) {
      MAPAS[k] = null;
      fetch(carpeta(id, etapa) + 'mapa.json').then(r => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
        .then(m => { const v = PT.figura.valida(m); MAPAS[k] = v.ok ? m : false; if (!v.ok) console.warn('Pets: mapa de piezas no válido', k, v.error); })
        .catch(e => { MAPAS[k] = false; console.warn('Pets: sin mapa de piezas', k, e.message); });
    }
    return MAPAS[k] || null;
  }
  // las imágenes de todas las piezas, o null si falta alguna por cargar (así no se ve la criatura a medio montar)
  function imagenes(id, etapa, montaje) {
    const imgs = montaje.map(m => carga(carpeta(id, etapa) + m.archivo));
    return imgs.every(Boolean) ? imgs : null;
  }
  // la cara viva encima de la cabeza: la boca y sobre ella los ojos del molde, en el marco medido en el dibujo. Siempre la neutra del
  // molde: las personalidades (la cara de loco de CrazyBunny…) quedan aparcadas en las criaturas por piezas
  function pintaCara(ctx, etapa, c, que) {
    const [mx, my, d] = c.marco;
    ctx.save();
    ctx.transform(...c.matriz);
    for (const zona of ['boca', 'ojos']) {
      const p = PT.caras.delMolde(etapa, zona, que[zona]) || PT.caras.delMolde(etapa, zona, 'base'), img = p && carga(p.ruta);
      if (img) ctx.drawImage(img, mx + p.c[0] * d, my + p.c[1] * d, p.c[2] * d, p.c[3] * d);
    }
    ctx.restore();
  }
  // la criatura por piezas con ese gesto, de pie en (x, suelo), en un lienzo de `lado` px (el de arte.js). e: { cara, dormida, triste }.
  // Devuelve false si aún no está todo cargado (que se pinte otra cosa mientras)
  function pinta(ctx, id, etapa, x, suelo, lado, t, gesto, e = {}) {
    const m = tiene(id, etapa) && mapa(id, etapa), g = PT.gestos.giros(gesto, t), mont = m && PT.figura.montar(m, g.ok ? g.valor : {});
    const imgs = mont && mont.ok && imagenes(id, etapa, mont.valor);
    if (!imgs) return false;
    const { arriba, pies } = PT.figura.alto(m), k = PETS.figura.alto * lado / (pies - arriba), resp = Math.sin(t * 2.4) * 0.008;   // respira: apenas sube y baja, sin aplastarse
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, suelo, lado * 0.24, lado * 0.045, 0, 0, 7); ctx.fill();
    ctx.translate(x, suelo); ctx.scale(k, k * (1 + resp)); ctx.translate(-0.5, -pies);
    mont.valor.forEach((p, i) => {
      ctx.save(); ctx.transform(...p.matriz); ctx.drawImage(imgs[i], ...p.caja); ctx.restore();
    });
    const c = PT.figura.cara(m, mont.valor);
    if (c) pintaCara(ctx, etapa, c, PT.caras.eleccion(animador(id).cara(t, { cara: e.cara, dormida: e.dormida, triste: e.triste }), e));
    ctx.restore();
    return true;
  }
  return { tiene, pinta, gestos: () => PT.gestos.lista() };
})();

;
// Fans Of Pets · adaptador · MUÑECOS: pinta en el lienzo el muñeco kawaii por código (muneco.js con su pose de muneco-poses.js, su piel
// de pieles.js y los objetos y efectos de muneco-objetos.js). Cada capa con contorno se pinta como una silueta unida: primero todos los
// contornos gruesos y luego todos los rellenos, así las juntas no se ven. Guarda el muelle de las orejas de cada criatura.
// De momento solo lo usa la escena DEV de animaciones (modo dev); la partida sigue con arte.js.
'use strict';
PT.munecos = (() => {
  const O = 9;   // grosor del contorno, en unidades del muñeco
  const MUELLES = {};   // id → { x, v, t } (el muelle de las orejas y el instante de la última vez)

  function traza(ctx, f) {
    ctx.beginPath();
    if (f.t === 'elipse') { ctx.ellipse(f.x, f.y, f.rx, f.ry, f.g || 0, 0, Math.PI * 2); return; }
    const [a, ...resto] = f.p;
    ctx.moveTo(a[0], a[1]);
    if (f.t === 'tubo' && resto.length === 2) ctx.quadraticCurveTo(resto[0][0], resto[0][1], resto[1][0], resto[1][1]);
    else resto.forEach(q => ctx.lineTo(q[0], q[1]));
    if (f.t === 'poli') ctx.closePath();
  }
  const esLinea = f => f.t === 'tubo' || f.t === 'linea';
  function contorno(ctx, f, trazo) {
    traza(ctx, f);
    ctx.strokeStyle = trazo;
    ctx.lineWidth = esLinea(f) ? f.w + 2 * O : 2 * O;
    ctx.stroke();
  }
  function relleno(ctx, f) {
    traza(ctx, f);
    ctx.globalAlpha = f.a == null ? 1 : Math.max(0, f.a);
    if (esLinea(f)) { ctx.strokeStyle = f.c; ctx.lineWidth = f.w; ctx.stroke(); } else { ctx.fillStyle = f.c; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function capa(ctx, c, trazo) {
    ctx.save();
    if (c.recorte) { traza(ctx, c.recorte); ctx.clip(); }
    if (c.contorno) c.formas.forEach(f => contorno(ctx, f, trazo));
    c.formas.forEach(f => relleno(ctx, f));
    ctx.restore();
  }
  // el muelle de las orejas de esa criatura, un paso hasta t (sigue a cuánto se mueve la cabeza)
  function orejas(id, pose, t) {
    const m = MUELLES[id] || (MUELLES[id] = { x: 0, v: 0, t });
    const dt = Math.min(0.1, Math.max(0, t - m.t)), objetivo = (pose.salto + pose.sentada) * 0.004 - pose.aplasta * 2 + pose.giro + pose.mira * 0.15;
    Object.assign(m, PT.muneco.muelle(m, objetivo, dt), { t });
    return m.x;
  }
  // el muñeco de esa criatura con esa pose (acción, gesto o emoción), de pie en (x, suelo), en un lienzo de `lado` px. false si la pose no existe
  function pinta(ctx, id, x, suelo, lado, t, nombre) {
    const r = PT.munecoPoses.pose(nombre, t);
    if (!r.ok) return false;
    const pose = r.valor, piel = PT.pieles.de(id, PT.criaturas.color(PT.criaturas.busca(id).fac));
    const m = PT.muneco.capas(pose, piel, orejas(id, pose, t), t), o = PT.munecoObjetos.capas(pose, m.anclas);
    const k = PETS.figura.alto * lado / PT.muneco.ALTO, sube = pose.salto + pose.sentada;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, suelo, lado * 0.24 * (1 - pose.salto / 260), lado * 0.04, 0, 0, 7); ctx.fill();
    ctx.translate(x, suelo); ctx.scale(k, k);
    o.detras.forEach(c => capa(ctx, c, piel.trazo));
    ctx.translate(0, -sube); ctx.scale(1 + pose.aplasta, 1 - pose.aplasta);   // aplastar y estirar desde los pies
    [...m.cuerpo, ...o.medio, ...m.brazos.detras, ...m.cabeza, ...m.brazos.delante, ...o.mano, ...o.efectos].forEach(c => capa(ctx, c, piel.trazo));
    ctx.restore();
    return true;
  }
  return { pinta, tiene: id => PT.pieles.tiene(id) };
})();

;
// Fans Of Pets · adaptador · MANIQUÍ 3D: los OBJETOS de las poses (bol, cuchara y la cesta redonda con el estampado de cada criatura,
// con su zeta al dormir). No se proyectan: son formas de three.js con su color, sombreado de dibujo y contorno. Los monta maniqui3d.js
// cuando ya tiene three.js cargado (se lo pasa) y los coloca en cada fotograma.
'use strict';
PT.maniqui3dObjetos = (() => {
  // los estampados de la cesta: el motivo pintado en un lienzo que se repite por la pared
  const MOTIVOS = {
    zanahorias: { fondo: '#fff3d6', pinta(x, a, b) { x.fillStyle = '#ff9a3c'; x.beginPath(); x.moveTo(a - 9, b - 6); x.lineTo(a + 9, b - 6); x.lineTo(a, b + 16); x.fill();
      x.fillStyle = '#5cb85c'; x.fillRect(a - 5, b - 14, 4, 8); x.fillRect(a + 1, b - 14, 4, 8); } },
    sushi: { fondo: '#c9a679', pinta(x, a, b) { for (const [r, c] of [[15, '#2b2b2b'], [11, '#ffffff'], [5, '#ff7f50']]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } } },
  };
  function estampado(T, nombre) {
    const m = MOTIVOS[nombre] || MOTIVOS.zanahorias, c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const x = c.getContext('2d'); x.fillStyle = m.fondo; x.fillRect(0, 0, 1024, 256); x.save(); x.scale(2.2, 2.2);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) m.pinta(x, i * 58 + (j % 2) * 29 + 14, 30 + j * 56);
    x.restore();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 1); return t;
  }
  function zeta(T) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = 'bold 110px sans-serif'; x.textAlign = 'center'; x.lineWidth = 14; x.strokeStyle = '#3a2228'; x.strokeText('z', 64, 100); x.fillStyle = '#fff'; x.fillText('z', 64, 100);
    const s = new T.Mesh(new T.PlaneGeometry(0.1, 0.1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); return s;
  }
  // monta los objetos de una criatura. cosa(geo, color, padre, pos, opc) la da maniqui3d.js (malla con su sombreado y su contorno)
  function crea(T, cosa, nombreEstampado) {
    const bola = (rx, ry, rz) => new T.SphereGeometry(1, 40, 24).scale(rx, ry, rz);
    const bol = new T.Group();
    cosa(new T.SphereGeometry(0.11, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xffb74a, bol, [0, 0, 0], { doble: true });
    cosa(new T.CircleGeometry(0.1, 32).rotateX(-Math.PI / 2), 0xfff0c8, bol, [0, -0.012, 0], { borde: false });
    bol.rotation.x = 0.35;   // un poco hacia la cámara, para que se vea la comida
    const cuchara = new T.Group();
    cosa(new T.CylinderGeometry(0.012, 0.012, 0.15, 8).translate(0, -0.075, 0), 0xc9ced8, cuchara, [0, 0, 0], { grosor: 0.007 });
    cosa(bola(0.038, 0.045, 0.022), 0xdfe4ec, cuchara, [0, -0.17, 0], { grosor: 0.007 });
    const cesta = new T.Group(), tela = estampado(T, nombreEstampado);
    cosa(new T.CylinderGeometry(0.56, 0.53, 0.26, 64, 1, true), 0, cesta, [0, 0.13, 0], { map: tela, grosor: 0.016, doble: true });
    cosa(new T.TorusGeometry(0.56, 0.05, 16, 64).rotateX(Math.PI / 2), 0, cesta, [0, 0.265, 0], { map: tela, grosor: 0.014 });
    cosa(bola(0.52, 0.09, 0.48), 0xfff9ef, cesta, [0, 0.2, 0], { borde: false });
    cesta.rotation.x = 0.42; cesta.position.set(0, 0.13, 0.05);   // inclinada hacia la cámara: se ve el hueco, como en el dibujo
    return { bol, cuchara, cesta, zeta: zeta(T) };
  }
  // pone en la escena los objetos de la pose. boca: dónde está la boca en el mundo; mano: dónde está la mano del brazo 1
  function coloca(T, o, escena, pose, boca, mano) {
    for (const k of ['bol', 'cuchara', 'cesta', 'zeta']) escena.remove(o[k]);
    const hay = n => pose.objetos.includes(n);
    if (hay('cesta')) { escena.add(o.cesta, o.zeta); o.zeta.position.set(0.18 + 0.08 * pose.f, 0.95 + 0.15 * pose.f, 0.5); o.zeta.material.opacity = 1 - pose.f; }
    if (hay('bol')) { escena.add(o.bol); o.bol.position.set(-0.04, 0.3, 0.32); }
    if (hay('cuchara')) {   // la pala va del bol a la boca; el mango, hacia el puño
      escena.add(o.cuchara);
      const pala = o.bol.position.clone().add(new T.Vector3(0.02, 0.03, 0)).lerp(boca, pose.f), d = pala.clone().sub(mano).normalize();
      o.cuchara.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), d); o.cuchara.position.copy(pala).addScaledVector(d, -0.17);
    }
  }
  return { crea, coloca, estampados: () => Object.keys(MOTIVOS) };
})();

;
// Fans Of Pets · adaptador · MANIQUÍ 3D: monta en three.js el maniquí de una criatura con sus medidas (maniqui.js), le PROYECTA de frente
// su dibujo original (maniqui-proyeccion.js) y lo pinta en el lienzo del juego con su pose (maniqui-poses.js). Cámara ortogonal de frente,
// sombreado de dibujo con tres luces (principal cálida arriba a la izquierda, relleno frío suave y contraluz) y los ojos en su propia capa
// para que parpadee. three.js (js/three.min.js) se carga solo la primera vez que se pide un maniquí; mientras carga, pinta() devuelve
// false y quien llama pinta lo de siempre. De momento solo lo usa la escena DEV de animaciones (docs/pets/animacion-2d.md).
'use strict';
PT.maniqui3d = (() => {
  const LADO = 640, MARGEN = 160, RES = 768;   // el dibujo es de 640; se encuadra con 160 de margen por cada lado
  const LINEA = [44, 26, 22];
  let T = null, render = null, cargando = null;
  const MONTAJES = {};   // id → montaje listo (o 'montando' / 'roto')
  const MONTANDO = {};   // id → la promesa de su montaje

  const tres = () => cargando || (cargando = import(new URL('js/three.min.js', document.baseURI).href).catch(e => { cargando = null; throw e; }).then(m => {
    T = m; render = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true });
    render.setSize(RES, RES, false); render.setClearColor(0x000000, 0);
  }));
  const carga = src => new Promise((bien, mal) => { const i = new Image(); i.onload = () => bien(i); i.onerror = () => mal(new Error('no carga ' + src)); i.src = src; });
  function pixeles(img) { const c = document.createElement('canvas'); c.width = c.height = LADO; const x = c.getContext('2d'); x.drawImage(img, 0, 0, LADO, LADO); return x.getImageData(0, 0, LADO, LADO).data; }
  function texturaDe(rgba) {
    const c = document.createElement('canvas'); c.width = c.height = LADO; c.getContext('2d').putImageData(new ImageData(rgba, LADO, LADO), 0, 0);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.premultiplyAlpha = false; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
  }
  function tonos() { const t = new T.DataTexture(new Uint8Array([212, 236, 250, 255]), 4, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; }
  function borde(g) {
    const m = new T.MeshBasicMaterial({ color: 0x2a1812, side: T.BackSide });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normal * ${g.toFixed(4)};`); };
    return m;
  }
  // una malla de objeto (no proyectada) con su sombreado y su contorno
  const cosaCon = gradiente => (geo, color, padre, pos = [0, 0, 0], opc = {}) => {
    const mat = new T.MeshToonMaterial(opc.map ? { map: opc.map, gradientMap: gradiente } : { color, gradientMap: gradiente });
    if (opc.doble) mat.side = T.DoubleSide;
    const m = new T.Mesh(geo, mat); m.position.set(...pos); padre.add(m);
    if (opc.borde !== false) m.add(new T.Mesh(geo, borde(opc.grosor || 0.012)));
    return m;
  };
  // la geometría de cada pieza: bola, palo (cápsula que cuelga de su base) o palo hueco (oreja larga, plana)
  function geometria(p) {
    if (p.forma === 'bola') return new T.SphereGeometry(1, 64, 40).scale(...p.r);
    if (p.hueca) return new T.SphereGeometry(1, 48, 32).scale(p.grueso, p.largo / 2 + 0.02, 0.04).translate(0, -p.largo / 2, 0);
    return new T.CapsuleGeometry(p.grueso, p.largo, 10, 24).translate(0, -p.largo / 2, 0);
  }
  // los huesos en su sitio (relativos a su padre) y cada pieza colgada del suyo
  function esqueleto(m, gradiente) {
    const raiz = new T.Group(), J = {}, mundo = {};
    for (const h of m.huesos) {
      const n = new T.Group(), padre = h.padre ? J[h.padre] : raiz, pp = h.padre ? mundo[h.padre] : [0, 0, 0];
      n.position.set(h.pos[0] - pp[0], h.pos[1] - pp[1], h.pos[2] - pp[2]); padre.add(n); J[h.nombre] = n; mundo[h.nombre] = h.pos;
    }
    const piezas = m.piezas.map(p => {
      const malla = new T.Mesh(geometria(p), new T.MeshToonMaterial({ color: p.color, gradientMap: gradiente })), hp = mundo[p.hueso];
      if (p.forma === 'palo') { J[p.hueso].rotation.z = p.giro; } else malla.position.set(p.pos[0] - hp[0], p.pos[1] - hp[1], p.pos[2] - hp[2]);
      J[p.hueso].add(malla); malla.userData = p; return malla;
    });
    return { raiz, J, piezas };
  }
  // qué pieza se ve delante en cada píxel del dibujo (de arriba abajo), con una cámara que encaja justo con el dibujo
  function mapaIds(med, raiz, piezas) {
    const [x0, y0] = PT.maniqui.aMundo(med, [0, 0]), [x1, y1] = PT.maniqui.aMundo(med, [LADO, LADO]);
    const cam = new T.OrthographicCamera(x0, x1, y0, y1, 0.01, 100); cam.position.set(0, 0, 10);
    const esc = new T.Scene(), copia = raiz.clone(true); esc.add(copia);
    const porGeo = new Map(piezas.map(p => [p.geometry, p.userData.id]));
    copia.traverse(o => { if (o.isMesh) o.material = new T.MeshBasicMaterial({ color: new T.Color(porGeo.get(o.geometry) / 255, 0, 0) }); });
    const rt = new T.WebGLRenderTarget(LADO, LADO), crudo = new Uint8Array(LADO * LADO * 4), ids = new Uint8Array(LADO * LADO);
    render.setRenderTarget(rt); render.setClearColor(0x000000, 1); render.render(esc, cam); render.readRenderTargetPixels(rt, 0, 0, LADO, LADO, crudo);
    render.setRenderTarget(null); render.setClearColor(0x000000, 0); rt.dispose();
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) ids[y * LADO + x] = crudo[((LADO - 1 - y) * LADO + x) * 4];
    return ids;
  }
  // a cada pieza: su uv proyectada de frente (en reposo), su trozo del dibujo y el sombreado que respeta el dibujo
  function proyecta(med, piezas, rgba, ids) {
    const cerca = PT.maniquiProyeccion.franja(rgba, LADO, 5), v = new T.Vector3();
    for (const p of piezas) {
      const pos = p.geometry.attributes.position, uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(p.matrixWorld); const q = PT.maniqui.uv(med, [v.x, v.y], LADO); uv[i * 2] = q[0]; uv[i * 2 + 1] = q[1]; }
      p.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
      p.material.map = texturaDe(PT.maniquiProyeccion.textura({ rgba, ids, cerca, lado: LADO, id: p.userData.id, linea: LINEA }));
      p.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>',
        'vec4 dibu = texture2D( map, vMapUv ); if ( dibu.a < 0.3 ) discard; if ( dibu.a > 0.75 ) diffuseColor.rgb = dibu.rgb;'); };
      p.material.needsUpdate = true;
    }
  }
  // los ojos: del propio dibujo (se borran de él y van a su capa) o de las piezas de cara del juego
  async function ojos(med, original) {
    const o = med.ojos;
    if (o.de === 'dibujo') {
      const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = LADO; const x = lienzo.getContext('2d');
      x.strokeStyle = o.cerrados; x.lineWidth = 7; x.lineCap = 'round';
      for (const [cx, cy] of o.lista) { x.beginPath(); x.arc(cx, cy - 14, 26, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); }
      return { rgba: PT.maniquiProyeccion.sinOjos(original, LADO, o.lista, [...o.fondo, 255]), abiertos: texturaDe(PT.maniquiProyeccion.soloOjos(original, LADO, o.lista)),
        cerrados: texturaDe(x.getImageData(0, 0, LADO, LADO).data) };
    }
    const [ab, ce, bo] = await Promise.all([o.abiertos, o.cerrados, o.boca].map(carga));
    const cara = img => { const c = document.createElement('canvas'); c.width = c.height = LADO; const x = c.getContext('2d');
      x.drawImage(img, o.c[0] - img.width / 2, o.c[1] - img.height / 2); x.drawImage(bo, med.boca[0] - bo.width / 2, med.boca[1] - bo.height / 2); return texturaDe(x.getImageData(0, 0, LADO, LADO).data); };
    return { rgba: original, abiertos: cara(ab), cerrados: cara(ce) };
  }
  function luces(esc) {
    esc.add(new T.HemisphereLight(0xfff6ee, 0x8a7aa8, 1.25));
    for (const [c, i, p] of [[0xfff1dd, 1.5, [-1.8, 2.4, 2.2]], [0xdfe8ff, 0.45, [2.2, 0.4, 1.6]], [0xffe6f2, 0.9, [0.4, 1.5, -3]]]) { const l = new T.DirectionalLight(c, i); l.position.set(...p); esc.add(l); }
    // la sombra: una elipse de cara a la cámara, detrás de los pies (la cámara mira de frente: un disco en el suelo se vería de canto)
    const sombra = new T.Mesh(new T.CircleGeometry(0.28, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    sombra.position.set(0, 0.005, -0.35); sombra.scale.set(1.2, 0.17, 1); esc.add(sombra);
  }
  async function monta(id) {
    await tres();
    const m = PT.maniqui.de(id).valor, med = m.medidas, gradiente = tonos();
    const { raiz, J, piezas } = esqueleto(m, gradiente);
    raiz.updateMatrixWorld(true);
    const cara = await ojos(med, pixeles(await carga(med.dibujo)));
    const ids = mapaIds(med, raiz, piezas);
    proyecta(med, piezas, cara.rgba, ids);
    const cabeza = piezas.find(p => p.userData.cara);
    const capa = new T.Mesh(cabeza.geometry, new T.MeshToonMaterial({ map: cara.abiertos, gradientMap: gradiente, transparent: true, depthWrite: false }));
    capa.scale.setScalar(1.004); cabeza.add(capa);
    const r = cabeza.userData.r, boca = cabeza.worldToLocal(new T.Vector3(...PT.maniqui.aMundo(med, med.boca), 0));
    boca.z = r[2] * Math.sqrt(Math.max(0, 1 - (boca.x / r[0]) ** 2 - (boca.y / r[1]) ** 2)) + 0.03;
    const escena = new T.Scene(); escena.add(raiz); luces(escena);
    const [x0, y0] = PT.maniqui.aMundo(med, [-MARGEN, -MARGEN]), [x1, y1] = PT.maniqui.aMundo(med, [LADO + MARGEN, LADO + MARGEN]);
    const cam = new T.OrthographicCamera(x0, x1, y0, y1, 0.01, 100); cam.position.set(0, 0, 10);
    const reposo = {}; for (const [k, n] of Object.entries(J)) reposo[k] = { p: n.position.clone(), r: n.rotation.clone() };
    // las mallas de cada hueso: al respirar se estiran ellas, no el hueso (así no deforman a los hijos, como los brazos)
    const mallas = {}; for (const p of piezas) (mallas[p.userData.hueso] = mallas[p.userData.hueso] || []).push(p);
    const brazo = piezas.find(p => p.userData.hueso === 'brazo1'), largoMano = brazo ? brazo.userData.largo : 0;
    MONTAJES[id] = { med, escena, cam, raiz, J, reposo, mallas, largoMano, capa, cara, cabeza, boca, piezas, ids, objetos: PT.maniqui3dObjetos.crea(T, cosaCon(gradiente), med.estampado) };
  }
  // la pose sobre los huesos: cada uno vuelve a su reposo y se le suma lo que diga la pose
  function aplica(mo, pose) {
    for (const [k, n] of Object.entries(mo.J)) {
      const q = pose.huesos[k] || {}, rp = mo.reposo[k];
      n.position.set(rp.p.x, rp.p.y + (q.py || 0), rp.p.z + (q.pz || 0)); n.rotation.set(rp.r.x + (q.x || 0), rp.r.y + (q.y || 0), rp.r.z + (q.z || 0));
      const sy = q.sy || 1;
      for (const malla of mo.mallas[k] || []) malla.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    }
    mo.raiz.position.y = pose.sentado;
    mo.capa.material.map = pose.ojos === 'cerrados' ? mo.cara.cerrados : mo.cara.abiertos;
    mo.raiz.updateMatrixWorld(true);
    const brazo = mo.J.brazo1, mano = brazo ? brazo.localToWorld(new T.Vector3(0, -mo.largoMano, 0)) : new T.Vector3();
    PT.maniqui3dObjetos.coloca(T, mo.objetos, mo.escena, pose, mo.cabeza.localToWorld(mo.boca.clone()), mano);
  }
  // monta la criatura una sola vez aunque la pidan a la vez el juego y el visor. Si falla (red, archivo que no está), lo dice por la
  // consola y vuelve a probar a los 10 s
  function asegura(id) {
    if (!MONTANDO[id]) {
      MONTAJES[id] = 'montando';
      MONTANDO[id] = monta(id).catch(e => {
        MONTAJES[id] = 'roto'; console.warn('Pets · maniquí 3D sin montar:', id, e.message);
        setTimeout(() => { delete MONTAJES[id]; delete MONTANDO[id]; }, 10000); throw e;
      });
    }
    return MONTANDO[id];
  }
  // para el visor de desarrollo (herramientas/pets/visor-3d.html): el montaje de una criatura, para mirarlo con su propia cámara.
  // pose(nombre, t) lo pone en esa pose y dice si existe; ids es qué pieza se ve en cada píxel del dibujo (de arriba abajo)
  async function montaje(id) {
    if (!PT.maniqui.tiene(id)) throw new Error('sin maniquí: ' + id);
    await asegura(id);
    const mo = MONTAJES[id];
    return { T, render, escena: mo.escena, piezas: mo.piezas, capa: mo.capa, ids: mo.ids, lado: LADO,
      pose: (nombre, t) => { const p = PT.maniquiPoses.de(nombre, t); if (p.ok) aplica(mo, p.valor); return p.ok; } };
  }
  // pinta el maniquí de la criatura id en la pose nombre, con su dibujo de 640 centrado en (x, y) a lado píxeles (como arte.js: el maniquí
  // en reposo cae justo encima del dibujo). Devuelve false si no hay maniquí para esa criatura o aún se está montando
  function pinta(ctx, id, x, y, lado, t, nombre) {
    if (!PT.maniqui.tiene(id)) return false;
    if (!MONTAJES[id]) asegura(id).catch(() => {});
    const mo = MONTAJES[id], pose = PT.maniquiPoses.de(nombre, t);
    if (typeof mo === 'string' || !pose.ok) return false;
    aplica(mo, pose.valor); render.render(mo.escena, mo.cam);
    const s = lado / LADO, borde = (LADO / 2 + MARGEN) * s;
    ctx.drawImage(render.domElement, x - borde, y - borde, 2 * borde, 2 * borde);
    return true;
  }
  // lo común con el inflado (adaptadores/inflado3d.js): three.js, el renderizador, el sombreado de dibujo y las tres luces
  const comun = async () => { await tres(); return { T, render, tonos, luces, cosaCon }; };
  return { pinta, montaje, comun, listo: id => typeof MONTAJES[id] === 'object' };
})();

;
// Fans Of Pets · adaptador · MUÑECO 3D COMPLETO (fase f16, docs/pets/f16-muneco-completo.md): carga el muñeco de una criatura
// (img/criaturas/<criatura>/<edad>/muneco.glb, hecho por herramientas/blender/scripts/pets_muneco.py: una malla con piel y su esqueleto),
// lo pinta con el sombreado de dibujo y un contorno calculado (la cara de atrás, un poco hinchada) y le pone las poses del maniquí
// (PT.maniquiPoses). Las poses dicen giros en ejes del mundo, como en el maniquí; aquí se pasan al eje de cada hueso. Da el mismo montaje
// que PT.maniqui3d.montaje para el visor de desarrollo (herramientas/pets/visor-3d.html). three.js, el renderizador y las luces son los
// del maniquí (PT.maniqui3d.comun).
'use strict';
PT.muneco3d = (() => {
  const CONTORNO = { color: '#2b1a14', grosor: 0.011 };   // el grosor, en unidades del mundo (la criatura mide algo más de 1)
  const MONTAJES = {};
  const PUFF = { escala: 0.7, y: 0.02 };   // la cesta del maniquí (hecha para un cuerpo más alto) a la medida del muñeco, que es un 40 % más bajo
  const archivo = (id, edad) => `img/criaturas/${id.replace(':', '-')}/${edad}/muneco.glb`;

  // lo «abierto» de cada vértice (de 0 a 1): 0 en un hueco de la forma (el cuello, la base de las orejas), donde el contorno hinchado de la malla de al lado
  // asomaría por delante como una línea negra, y 1 en lo liso o abombado. Es cuánto quedan por encima de su plano los vecinos (cóncavo), suavizado
  const HUECO = { desde: 0.04, hasta: 0.35, pasadas: 3 };
  function abierto(geo) {
    const pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count, vecinos = Array.from({ length: n }, () => new Set()), idx = geo.index.array;
    for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { vecinos[idx[i + k]].add(idx[i + (k + 1) % 3]); vecinos[idx[i + k]].add(idx[i + (k + 2) % 3]); }
    let c = new Float32Array(n);
    for (let v = 0; v < n; v++) {
      let sx = 0, sy = 0, sz = 0, largo = 0;
      for (const w of vecinos[v]) { sx += pos.getX(w) - pos.getX(v); sy += pos.getY(w) - pos.getY(v); sz += pos.getZ(w) - pos.getZ(v); largo += Math.hypot(pos.getX(w) - pos.getX(v), pos.getY(w) - pos.getY(v), pos.getZ(w) - pos.getZ(v)); }
      c[v] = largo ? (sx * nor.getX(v) + sy * nor.getY(v) + sz * nor.getZ(v)) / largo : 0;
      c[v] = Math.max(c[v], 0);
    }
    for (let r = 0; r < HUECO.pasadas; r++) {   // el hueco se extiende un poco a lo que lo rodea: el borde de la línea no queda a medias
      const d = new Float32Array(n);
      for (let v = 0; v < n; v++) { let mx = c[v]; for (const w of vecinos[v]) mx = Math.max(mx, c[w]); d[v] = (mx + c[v]) / 2; }
      c = d;
    }
    const a = new Float32Array(n);
    for (let v = 0; v < n; v++) { const t = Math.min(Math.max((c[v] - HUECO.desde) / (HUECO.hasta - HUECO.desde), 0), 1); a[v] = 1 - t * t * (3 - 2 * t); }
    return a;
  }
  // la cara de atrás de la malla, empujada hacia fuera por su normal y de un color: el contorno de dibujo, que sigue a la piel
  function contorno(T, malla) {
    const m = new T.MeshBasicMaterial({ color: CONTORNO.color, side: T.BackSide });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float abierto;').replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${CONTORNO.grosor.toFixed(4)} * abierto;`); };
    const c = malla.clone(); c.geometry = malla.geometry.clone(); c.geometry.setAttribute('abierto', new T.BufferAttribute(abierto(c.geometry), 1)); c.material = m; c.userData = { contorno: true };
    return c;
  }
  function viste(T, gradiente, malla, i) {
    const viejo = malla.material, color = viejo.color ? '#' + viejo.color.getHexString() : '#ffffff';
    malla.material = new T.MeshToonMaterial({ color, map: viejo.map || null, gradientMap: gradiente });
    malla.userData = { id: i + 1, hueso: malla.parent && malla.parent.isBone ? malla.parent.name : malla.name, color };
  }
  // el reposo de cada hueso: su giro y su sitio, y su giro en el mundo (para pasar a su eje los giros de las poses)
  function reposos(T, raiz, huesos) {
    raiz.updateMatrixWorld(true);
    const r = {};
    for (const h of huesos) {
      const mundo = h.getWorldQuaternion(new T.Quaternion()), madre = h.parent ? h.parent.getWorldQuaternion(new T.Quaternion()) : new T.Quaternion();
      r[h.name] = { q: h.quaternion.clone(), p: h.position.clone(), s: h.scale.clone(), mundo, inversa: mundo.clone().invert(), madreInv: madre.invert() };
    }
    return r;
  }
  async function monta(id, edad) {
    const { T, render, tonos, luces, cosaCon } = await PT.maniqui3d.comun(), gradiente = tonos();
    const gltf = await new T.GLTFLoader().loadAsync(archivo(id, edad)), raiz = gltf.scene, mallas = [], huesos = [];
    raiz.traverse(o => { if (o.isMesh) mallas.push(o); if (o.isBone) huesos.push(o); });
    mallas.forEach((m, i) => { viste(T, gradiente, m, i); m.parent.add(contorno(T, m)); });
    const escena = new T.Scene(); escena.add(raiz); luces(escena);
    return { T, render, escena, raiz, mallas, piel: mallas.find(m => m.material.map) || null, cara: '', caras: null, objetos: PT.maniqui3dObjetos.crea(T, cosaCon(gradiente), PT.maniqui.de(id).valor.medidas.estampado), huesos: Object.fromEntries(huesos.map(h => [h.name, h])), reposo: reposos(T, raiz, huesos) };
  }
  // un giro de la pose (ejes del mundo, como el maniquí) en el eje del hueso: reposo · (mundo⁻¹ · giro · mundo)
  function gira(T, h, rp, q, caida = 0) {
    const giro = new T.Quaternion().setFromEuler(new T.Euler(q.x || 0, q.y || 0, q.z || 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, caida)));
    h.quaternion.copy(rp.q).multiply(rp.inversa.clone().multiply(giro).multiply(rp.mundo));
    h.position.copy(rp.p).add(new T.Vector3(q.px || 0, q.py || 0, q.pz || 0).applyQuaternion(rp.madreInv));
    // estirar (sy) sin cambiar el volumen; las hijas lo deshacen, para que la cabeza no se estire al respirar (se multiplica: da igual el orden)
    const sy = q.sy || 1, k = Math.sqrt(sy); h.scale.multiply(new T.Vector3(1 / k, sy, 1 / k));
    for (const hija of h.children) if (hija.isBone) hija.scale.multiply(new T.Vector3(k, 1 / sy, k));
  }
  // el muñeco está hecho con los brazos en T (la piel se deforma mejor); las poses los quieren colgando, así que antes de cada pose bajan CAIDA
  const CAIDA = { brazo1: -0.95, 'brazo-1': 0.95 };
  function aplica(mo, pose, enT = false) {
    const { T } = mo;
    for (const [n, h] of Object.entries(mo.huesos)) h.scale.copy(mo.reposo[n].s);
    for (const [n, h] of Object.entries(mo.huesos)) gira(T, h, mo.reposo[n], pose.huesos[n] || {}, enT ? 0 : CAIDA[n] || 0);
    mo.raiz.position.y = pose.sentado;
    PT.maniqui3dObjetos.coloca(mo.T, mo.objetos, mo.escena, { ...pose, objetos: pose.objetos.filter(n => n === 'cesta') }, null, null);
    mo.objetos.cesta.scale.setScalar(PUFF.escala); mo.objetos.cesta.position.y = PUFF.y;   // la cama puff al dormir (con su zeta); los objetos de comer los pone el minijuego
  }
  // el mismo montaje que PT.maniqui3d.montaje; edad: la carpeta del muñeco (bebe, nino, adolescente o adulto)
  async function montaje(id, edad = 'nino') {
    const clave = id + '/' + edad;
    MONTAJES[clave] = MONTAJES[clave] || monta(id, edad).catch(e => { delete MONTAJES[clave]; throw e; });
    const mo = await MONTAJES[clave];
    return { T: mo.T, render: mo.render, escena: mo.escena, piezas: mo.mallas, capa: new mo.T.Group(), ids: null, lado: 1024,
      pose: (nombre, t) => {   // «en-t»: tal como está hecho, sin pose y con los brazos en T
        if (nombre === EN_T) { aplica(mo, { huesos: {}, sentado: 0 }, true); return true; }
        const p = PT.maniquiPoses.de(nombre, t); if (p.ok) aplica(mo, p.valor); return p.ok;
      },
      // para probar el esqueleto (visor): los huesos y una pose hecha a mano, { hueso: { x, y, z } } en radianes, con los brazos en T o bajados
      huesos: mo.huesos, aMano: (giros, enT = false) => aplica(mo, { huesos: giros, sentado: 0 }, enT) };
  }
  // LAS CARAS (f16, «Expresiones»): la piel lleva la cara de base; las otras (ojos cerrados, boca abierta) son parches sin pérdida de las zonas que cambian
  // (img/criaturas/<criatura>/<edad>/caras.json y cara-<estado>-<n>.webp, de herramientas/pets/caras_del_muneco.py). Para cambiar de cara, la piel se
  // copia a un lienzo, se le pegan los parches pedidos y ese lienzo es su textura. Mientras los parches cargan, o si no los hay, se queda la cara de base
  const carpeta = (id, edad) => `img/criaturas/${id.replace(':', '-')}/${edad}/`;
  function cargaCaras(mo, id, edad) {
    if (mo.caras) return;
    mo.caras = { listas: false, parches: {} };
    const dir = carpeta(id, edad), foto = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
    fetch(dir + 'caras.json').then(r => r.ok ? r.json() : Promise.reject(new Error('caras.json'))).then(async datos => {
      for (const [nombre, rs] of Object.entries(datos.caras)) mo.caras.parches[nombre] = await Promise.all(rs.map(async r => ({ ...r, imagen: await foto(dir + r.archivo) })));
      const base = mo.piel.material.map.image, lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = datos.lado;
      const textura = new mo.T.CanvasTexture(lienzo), vieja = mo.piel.material.map;
      textura.flipY = vieja.flipY; textura.colorSpace = vieja.colorSpace; textura.generateMipmaps = vieja.generateMipmaps; textura.minFilter = vieja.minFilter; textura.anisotropy = vieja.anisotropy;
      Object.assign(mo.caras, { base, lienzo, textura, listas: true });
    }).catch(e => { console.warn('Pets · muñeco 3D sin caras:', id, edad, e.message); });
  }
  // pone la cara con esos estados (lista de nombres de caras.json, o vacía: la de base); no hace nada si ya la tiene o si los parches aún no han cargado
  function poneCara(mo, estados) {
    const c = mo.caras, clave = estados.join('+');
    if (!c || !c.listas || mo.cara === clave) return;
    const ctx = c.lienzo.getContext('2d'); ctx.drawImage(c.base, 0, 0, c.lienzo.width, c.lienzo.height);
    for (const n of estados) for (const r of c.parches[n] || []) ctx.drawImage(r.imagen, r.x, r.y);
    c.textura.needsUpdate = true; mo.piel.material.map = c.textura; mo.piel.material.needsUpdate = true; mo.cara = clave;
  }
  // los ojos, solos: abiertos, o cerrados al dormir y en el parpadeo (cada 4 s y cuarto, durante una décima y media)
  const PARPADEO = { cada: 4.2, dura: 0.15 };
  const parpadea = t => t % PARPADEO.cada < PARPADEO.dura;
  const caraDe = (nombre, t, boca) => [...(nombre === 'dormir' || parpadea(t) ? ['ojos-cerrados'] : []), ...(boca ? ['boca-abierta'] : [])];
  const EN_T = 'en-t';
  // PINTAR EN EL LIENZO DEL JUEGO (como PT.maniqui3d.pinta): el muñeco de la criatura id y de su edad, en la pose nombre, con el encuadre de su dibujo de
  // 640 (los pies donde los tenía) centrado en (x, y) a lado píxeles, con un margen por si el muñeco sobresale. Devuelve false mientras carga (o si
  // no hay muñeco de esa criatura y edad) y quien llama pinta lo de siempre
  const LISTOS = {}, ENCUADRE = 1.15, LADO_RENDER = 640;
  function pinta(ctx, id, x, y, lado, t, nombre, edad = 'nino', boca = false) {
    if (!PETS.munecos3d.includes(id)) return false;   // sin muñeco 3D: quien llama pinta el dibujo de siempre, sin pedir un archivo que no existe
    const clave = id + '/' + edad;
    if (!(clave in LISTOS)) { LISTOS[clave] = null; montaje(id, edad).then(() => monta_listo(clave, id, edad), e => { console.warn('Pets · muñeco 3D sin montar:', clave, e.message); }); }
    const mo = LISTOS[clave], pose = PT.maniquiPoses.de(nombre, t);
    if (!mo || !pose.ok) return false;
    aplica(mo, pose.valor);
    if (mo.piel) { cargaCaras(mo, id, edad); poneCara(mo, caraDe(nombre, t, boca)); }
    mo.render.setSize(LADO_RENDER, LADO_RENDER, false); mo.render.render(mo.escena, mo.camara);
    const borde = lado * ENCUADRE / 2;
    ctx.drawImage(mo.render.domElement, x - borde, y - borde, 2 * borde, 2 * borde);
    return true;
  }
  // con el montaje ya hecho (la promesa de MONTAJES), le pone su cámara: la del dibujo de 640 de la criatura, un poco más grande
  async function monta_listo(clave, id, edad) {
    const mo = await MONTAJES[clave], med = PT.maniqui.de(id).valor.medidas, k = med.k, T = mo.T, m = (ENCUADRE - 1) / 2 * 640;
    mo.camara = new T.OrthographicCamera(-(med.cx + m) / k, (640 - med.cx + m) / k, (med.suelo + m) / k, -(640 - med.suelo + m) / k, 0.01, 100);
    mo.camara.position.set(0, 0, 10); LISTOS[clave] = mo;
  }
  // DÓNDE CAE UN HUESO en el lienzo, si el muñeco se pintó con pinta(ctx, id, x, y, lado, …): { x, y } en las coordenadas del lienzo, o null mientras
  // no esté listo (o si el hueso no existe). Los minijuegos de cuidado lo usan para saber dónde están la boca y las zonas del cuerpo
  function ancla(id, edad, hueso, x, y, lado) {
    const mo = LISTOS[id + '/' + edad], h = mo && mo.huesos[hueso];
    if (!h) return null;
    const v = h.getWorldPosition(new mo.T.Vector3()).project(mo.camara), borde = lado * ENCUADRE / 2;
    return { x: x - borde + (v.x + 1) * borde, y: y - borde + (1 - v.y) * borde };
  }
  // ¿está el muñeco de esa criatura y edad cargado y listo para pintar? (la partida decide con esto si usa el minijuego o el cuidado directo)
  const tiene = (id, edad) => !!LISTOS[id + '/' + edad];
  // la carpeta del muñeco de cada etapa de la mascota: el jefe es un adulto
  const EDADES = { bebe: 'bebe', nino: 'nino', adolescente: 'adolescente', adulto: 'adulto', jefe: 'adulto' };
  const edad = etapa => EDADES[etapa];
  return { montaje, pinta, ancla, tiene, edad, caraDe, EN_T };
})();

;
// Fans Of Pets · adaptador · PUNTERO DE LOS CUIDADOS: engancha al lienzo el ratón o el dedo mientras dura un minijuego de cuidado y traduce cada
// gesto a las coordenadas del juego (540 × 960). Da baja(x, y), mueve(x, y) y sube() a quien lo pide; devuelve la función que lo suelta.
'use strict';
PT.cuidadoPuntero = (lienzo, { baja, mueve, sube }, ancho = 540, alto = 960) => {
  const punto = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * ancho, (e.clientY - r.top) / r.height * alto]; };
  const ABAJO = e => { lienzo.setPointerCapture(e.pointerId); baja(...punto(e)); };
  const MUEVE = e => mueve(...punto(e));
  const ARRIBA = () => sube();
  const previo = lienzo.style.touchAction;
  lienzo.style.touchAction = 'none';   // arrastrar sobre el lienzo no desplaza la página
  lienzo.addEventListener('pointerdown', ABAJO);
  lienzo.addEventListener('pointermove', MUEVE);
  lienzo.addEventListener('pointerup', ARRIBA);
  lienzo.addEventListener('pointercancel', ARRIBA);
  return () => {
    lienzo.removeEventListener('pointerdown', ABAJO);
    lienzo.removeEventListener('pointermove', MUEVE);
    lienzo.removeEventListener('pointerup', ARRIBA);
    lienzo.removeEventListener('pointercancel', ARRIBA);
    lienzo.style.touchAction = previo;
  };
};

;
// Fans Of Pets · adaptador · DIBUJO DE LOS CUIDADOS: lo que comparten los objetos de los minijuegos de cuidado (bol, cuchara, esponja, ducha, espuma):
// contorno grueso y colores de core, como el resto del juego. Nada de emojis: todo dibujado.
'use strict';
PT.cuidadoDibujo = (() => {
  const TINTA = '#2b1a14', GROSOR = 6;
  // rellena y contornea lo que traza(ctx) deja como camino
  function forma(ctx, relleno, traza, grosor = GROSOR) {
    ctx.beginPath(); traza(ctx);
    ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = grosor; ctx.strokeStyle = TINTA; ctx.fillStyle = relleno;
    ctx.stroke(); ctx.fill();
  }
  const elipse = (x, y, rx, ry, giro = 0) => c => c.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2);
  const poligono = puntos => c => { puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  // una frase de ayuda arriba, con el contorno de la tinta para que se lea sobre cualquier fondo
  function ayuda(ctx, texto, y = 110) {
    ctx.font = '700 26px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = TINTA; ctx.fillStyle = '#fff6df';
    ctx.strokeText(texto, 270, y); ctx.fillText(texto, 270, y);
  }
  const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  return { forma, elipse, poligono, ayuda, distancia, TINTA };
})();

;
// Fans Of Pets · adaptador · CUIDADO COMER: la VISTA del minijuego de la cuchara (dominio/comida.js, docs/pets/cuidados-minijuegos.md). Traduce los
// gestos (arrastrar la cuchara) a llenaCuchara y daBocado, y dibuja el bol, la cuchara y la ayuda. El muñeco solo reacciona: atiende y, tras cada
// bocado, mastica (pose). Recibe la sesión de PT.creaCuidadoJugado (juego + termina) y devuelve { baja, mueve, sube, pose, pinta, terminado }.
// pinta(ctx, t, { ancla(hueso), lado }) y pose(t) → { nombre, desde, boca }; el que la usa pinta el muñeco con esa pose y llama a pinta encima.
'use strict';
PT.cuidadoComer = (() => {
  const D = PT.cuidadoDibujo, A = PETS.cuidado.comida, MASTICA = 1.4, DESPLAZA = 52, AGARRE = 70;   // segundos de masticar; la cuchara va sobre el dedo; px para agarrarla
  const REPOSO = A.cuchara, BOL = A.bol;

  function crea(sesion) {
    const j = sesion.juego, v = { x: REPOSO.x, y: REPOSO.y, lleva: false, t: 0, bocado: -9, fin: -1, boca: null };
    const cuchara = () => ({ x: v.x, y: v.y });
    const sobreBol = () => D.distancia(cuchara(), BOL) < BOL.radio;
    const sobreBoca = () => v.boca && D.distancia(cuchara(), v.boca) < A.boca.radio * v.lado;
    function baja(x, y) { if (D.distancia({ x, y: y - DESPLAZA }, cuchara()) < AGARRE || D.distancia({ x, y }, cuchara()) < AGARRE) { v.lleva = true; mueve(x, y); } }
    function mueve(x, y) {
      if (!v.lleva) return;
      v.x = x; v.y = y - DESPLAZA;
      if (sobreBol() && !j.cucharaLlena) j.llenaCuchara();
    }
    function sube() {
      if (!v.lleva) return;
      v.lleva = false;
      if (j.cucharaLlena && sobreBoca()) bocado();
    }
    function bocado() {
      j.daBocado();
      v.bocado = v.t;
      if (j.terminada && sesion.termina().ok) v.fin = v.t;
    }
    // la boca se abre cuando la cuchara llena se acerca (el doble del aro) y se cierra al bocado, para masticar
    const seAcerca = () => v.lleva && j.cucharaLlena && v.boca && D.distancia(cuchara(), v.boca) < 2 * A.boca.radio * v.lado;
    const pose = t => (t - v.bocado < MASTICA ? { nombre: 'mastica', desde: v.bocado, boca: false } : { nombre: 'atiende', desde: 0, boca: !!seAcerca() });
    function pinta(ctx, t, { ancla, lado }) {
      v.t = t; v.lado = lado;
      const cabeza = ancla(A.boca.hueso);
      v.boca = cabeza && { x: cabeza.x + A.boca.dx * lado, y: cabeza.y + A.boca.dy * lado };
      if (!v.lleva) { v.x += (REPOSO.x - v.x) * 0.25; v.y += (REPOSO.y - v.y) * 0.25; }
      pintaBol(ctx, j.nivelBol);
      if (v.lleva && j.cucharaLlena && v.boca) aro(ctx, v.boca, A.boca.radio * lado, t);
      pintaCuchara(ctx, v, j.cucharaLlena);
      D.ayuda(ctx, v.fin >= 0 ? tr('¡Qué rico!') : j.cucharaLlena ? tr('Llévala a su boca') : tr('Llena la cuchara en el bol'));
    }
    return { baja, mueve, sube, pose, pinta, get terminado() { return v.fin; } };
  }
  function pintaBol(ctx, nivel) {
    const { x, y, radio: r } = BOL;
    D.forma(ctx, '#ffb74a', D.poligono([[x - r, y - 22], [x + r, y - 22], [x + r * 0.7, y + 30], [x - r * 0.7, y + 30]]));
    D.forma(ctx, '#7a4a2a', D.elipse(x, y - 22, r, 20));
    if (nivel > 0) {
      const alto = 22 * nivel;
      D.forma(ctx, '#e8a24a', D.elipse(x, y - 22 - alto * 0.4, r * 0.82, 6 + 16 * nivel));
    }
  }
  function pintaCuchara(ctx, v, llena) {
    D.forma(ctx, '#c9ced8', D.poligono([[v.x + 8, v.y + 6], [v.x + 78, v.y + 74], [v.x + 66, v.y + 86], [v.x - 4, v.y + 18]]), 5);
    D.forma(ctx, '#c9ced8', D.elipse(v.x, v.y, 26, 20, 0.2));
    if (llena) D.forma(ctx, '#e8a24a', D.elipse(v.x, v.y - 8, 20, 14, 0.2), 4);
  }
  // el aro que late sobre la boca cuando la cuchara va llena: ahí se suelta
  function aro(ctx, p, r, t) {
    ctx.beginPath(); ctx.arc(p.x, p.y, r * (1 + 0.08 * Math.sin(t * 8)), 0, Math.PI * 2);
    ctx.setLineDash([10, 8]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff6df'; ctx.stroke(); ctx.setLineDash([]);
  }
  return { crea };
})();

;
// Fans Of Pets · adaptador · CUIDADO DUCHA: la VISTA del minijuego de la ducha (dominio/ducha.js, docs/pets/cuidados-minijuegos.md). Frotar: la esponja
// sigue al dedo y llena de espuma la zona del cuerpo que toca (los px frotados dentro de la zona). Aclarar: la ducha, con el dedo pulsado sobre una
// zona, le quita la espuma (los segundos). El muñeco reacciona: se deja frotar y, al acabar, se sacude. Devuelve { baja, mueve, sube, pose, pinta, terminado }.
'use strict';
PT.cuidadoDucha = (() => {
  const D = PT.cuidadoDibujo, A = PETS.cuidado.ducha, BOLAS = 16, TINTA = D.TINTA;
  // cómo se nombra cada zona en el aviso de lo que falta (cada nombre pasa por tr() antes de pegarlo)
  const NOMBRE = { cabeza: () => tr('la cabeza'), torso: () => tr('el torso'), brazos: () => tr('los brazos'), piernas: () => tr('las piernas'), cola: () => tr('la cola') };

  function crea(sesion) {
    const j = sesion.juego, v = { lleva: false, p: null, ultimo: null, t: 0, fin: -1, zonas: {}, lado: 1 };
    // la zona bajo un punto: la de ancla más cercana dentro de su radio (en fracciones del lado)
    function zonaEn(p) {
      let mejor = null, mejorD = Infinity;
      for (const [z, anclas] of Object.entries(v.zonas)) {
        for (const a of anclas) {
          const d = D.distancia(p, a);
          if (d < A.zonas[z].radio * v.lado && d < mejorD) { mejor = z; mejorD = d; }
        }
      }
      return mejor;
    }
    function baja(x, y) { v.lleva = true; v.ultimo = { x, y }; v.p = { x, y }; }
    function mueve(x, y) {
      if (!v.lleva) return;
      const p = { x, y }, z = zonaEn(p);
      if (j.fase === 'frotar' && z) j.frota(z, D.distancia(p, v.ultimo) / A.frotar);
      v.ultimo = v.p = p;
    }
    const sube = () => { v.lleva = false; };
    function aclara(dt) {
      const z = v.lleva && v.p && j.fase === 'aclarar' ? zonaEn(v.p) : null;
      if (z) j.aclara(z, dt / A.aclarar);
    }
    function pose(t) {
      if (j.terminada) return { nombre: 'sacude', desde: v.fin };
      return { nombre: j.fase === 'frotar' && v.lleva && v.p && zonaEn(v.p) ? 'frotado' : 'atiende', desde: 0 };
    }
    function pinta(ctx, t, { ancla, lado }) {
      const dt = Math.min(0.1, Math.max(0, t - v.t)); v.t = t; v.lado = lado;
      for (const [z, c] of Object.entries(A.zonas)) v.zonas[z] = puntos(c.puntos, ancla, lado);
      aclara(dt);
      if (j.terminada && v.fin < 0 && sesion.termina().ok) v.fin = t;
      for (const z of j.zonas) espuma(ctx, v.zonas[z], j.espuma(z), lado, t, z);
      if (v.fin < 0) herramienta(ctx, v, j.fase, t);
      const faltan = j.fase === 'frotar' ? j.zonas.filter(z => j.espuma(z) < 1) : [];
      if (faltan.length && faltan.length < j.zonas.length) for (const z of faltan) aviso(ctx, v.zonas[z], A.zonas[z].radio * lado, t);
      D.ayuda(ctx, textoAyuda(j.fase, v.fin >= 0, faltan.length < j.zonas.length ? faltan : []));
    }
    return { baja, mueve, sube, pose, pinta, get terminado() { return v.fin; } };
  }
  // el texto de arriba: lo que toca ahora y, al frotar, las zonas donde aún falta jabón (las que quedan sin cubrir del todo)
  function textoAyuda(fase, acabado, faltan) {
    if (acabado) return tr('¡Limpito!');
    if (fase !== 'frotar') return fase === 'aclarar' ? tr('¡Bien enjabonado! Aclara con la ducha: mantén pulsado') : tr('Aclara con la ducha: mantén pulsado');
    if (!faltan.length) return tr('Frótalo con la esponja');
    // con dos o menos se dicen por su nombre; con más no cabrían en la línea, y los aros ya las señalan
    return faltan.length <= 2 ? tr('Te falta jabón en {zonas}', { zonas: faltan.map(z => NOMBRE[z]()).join(tr(' y ')) }) : tr('Te falta jabón en {n} zonas', { n: faltan.length });
  }
  // un aro discontinuo que late sobre una zona a medio enjabonar, para ver dónde falta
  function aviso(ctx, anclas, radio, t) {
    ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 5);
    for (const a of anclas) { ctx.beginPath(); ctx.arc(a.x, a.y, radio, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  // los puntos de una zona en el lienzo: el hueso más su desplazamiento (en fracciones del lado); los que aún no tienen muñeco se saltan
  function puntos(lista, ancla, lado) {
    return lista.map(([hueso, dx, dy]) => { const a = ancla(hueso); return a && { x: a.x + dx * lado, y: a.y + dy * lado }; }).filter(Boolean);
  }
  // las bolas de espuma de una zona: sitios fijos alrededor de sus anclas; cuanta más espuma, más bolas y más grandes
  function espuma(ctx, anclas, cantidad, lado, t, zona) {
    if (!anclas.length || cantidad <= 0) return;
    const n = Math.ceil(BOLAS * cantidad), semilla = [...zona].reduce((s, c) => s + c.charCodeAt(0), 0);
    for (let i = 0; i < n; i++) {
      const a = anclas[i % anclas.length], ang = (i * 2.399 + semilla) % (Math.PI * 2), d = (0.35 + 0.65 * ((i * 7 + semilla) % 10) / 10) * A.zonas[zona].radio * lado;
      const r = lado * (0.018 + 0.03 * cantidad) * (0.8 + 0.4 * ((i * 3 + semilla) % 5) / 5), bob = Math.sin(t * 2 + i) * 1.5;
      D.forma(ctx, '#ffffff', D.elipse(a.x + Math.cos(ang) * d, a.y + Math.sin(ang) * d * 0.8 + bob, r, r * 0.9), 3);
    }
  }
  function herramienta(ctx, v, fase, t) {
    const p = v.p || { x: 440, y: 700 };
    if (fase === 'frotar') esponja(ctx, p);
    else ducha(ctx, p, v.lleva, t);
  }
  function esponja(ctx, p) {
    D.forma(ctx, '#ffd23f', D.poligono([[p.x - 38, p.y - 24], [p.x + 38, p.y - 24], [p.x + 42, p.y + 22], [p.x - 42, p.y + 22]]));
    for (const [dx, dy] of [[-18, -4], [8, 6], [22, -8]]) D.forma(ctx, '#c9961a', D.elipse(p.x + dx, p.y + dy, 5, 4), 2);
  }
  // la alcachofa: un disco con la tija; con el dedo pulsado cae el agua en rayas
  function ducha(ctx, p, agua, t) {
    D.forma(ctx, '#c9ced8', D.poligono([[p.x + 14, p.y - 70], [p.x + 70, p.y - 120], [p.x + 80, p.y - 106], [p.x + 26, p.y - 56]]), 5);
    D.forma(ctx, '#9bd7f5', D.elipse(p.x, p.y - 50, 36, 14, -0.15));
    if (!agua) return;
    ctx.strokeStyle = '#7fc8f0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const y0 = p.y - 40 + ((t * 300 + i * 41) % 60), x = p.x + i * 10;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 2, y0 + 22); ctx.stroke();
    }
    ctx.strokeStyle = TINTA;
  }
  return { crea };
})();

;
// Fans Of Pets · adaptador · CUIDADO JUEGO: junta un minijuego de cuidado (comer con la cuchara, la ducha; docs/pets/cuidados-minijuegos.md) con el
// muñeco 3D y el puntero. Lo usan la partida (botones COMER y BAÑAR, con PT.casos: al acabar se aplica el cuidado de verdad) y la escena de animaciones
// del panel DEV (con un «casos» de mentira que no toca la partida). Solo hay un juego a la vez.
//   empieza(juego, casos): 'comer' o 'banar' → ok, o el error de puedeCuidar (durmiendo, llena, empacho…)
//   pinta(ctx, id, edad, x, y, lado, t): el muñeco con su pose y encima el juego; false mientras el muñeco carga
//   terminado: el instante en que acabó (el cuidado ya aplicado), o -1; cierra(): lo suelta todo
'use strict';
PT.cuidadoJuego = (() => {
  const JUEGOS = { comer: PT.cuidadoComer, banar: PT.cuidadoDucha };
  let ahora = null;   // { juego, vista, suelta }: el minijuego en marcha

  function cierra() {
    if (!ahora) return;
    ahora.suelta();
    ahora = null;
  }
  function empieza(juego, casos) {
    cierra();
    const r = PT.creaCuidadoJugado(casos)[juego]();
    if (!r.ok) return r;
    const vista = JUEGOS[juego].crea(r.valor);
    ahora = { juego, vista, suelta: PT.cuidadoPuntero(document.getElementById('cv'), vista) };
    return PT.ok(juego);
  }
  function pinta(ctx, id, edad, x, y, lado, t) {
    if (!ahora) return false;
    const vista = ahora.vista, pose = vista.pose(t);
    if (!PT.muneco3d.pinta(ctx, id, x, y, lado, Math.max(0, t - pose.desde), pose.nombre, edad, !!pose.boca)) return false;
    vista.pinta(ctx, t, { ancla: hueso => PT.muneco3d.ancla(id, edad, hueso, x, y, lado), lado });
    return true;
  }
  return { empieza, pinta, cierra, get activo() { return !!ahora; }, get juego() { return ahora ? ahora.juego : ''; }, get terminado() { return ahora ? ahora.vista.terminado : -1; } };
})();

;
// Fans Of Pets · adaptador · PANTALLAS: la parte de abajo de cada fase (entrevista de Lola, los 3 huevos, el horario de vida y el huevo que
// incuba; la casa de la mascota, el ascenso y el final están en casa.js) y el bocadillo, en HTML. Se pintan al cambiar de fase o tras un cuidado (PT.pantallas.pinta) y cada pocos segundos se
// refresca solo lo que cambia con el reloj (PT.pantallas.refresca). Lo que hace cada botón está en botones.js; los dibujos, en pintar.js.
'use strict';
// lo que la pantalla recuerda y no es de la partida: la pregunta por la que va la entrevista, el huevo marcado, la animación en curso…
PT.ui = { paso: 'hola', respuestas: [], elegido: -1, anim: '', at: -9, wob: 0, bufanda: false, bocadillo: '', volverA: '', triste: false, menu: '', escena: null, cuidando: '' };
PT.$ = s => document.querySelector(s);
PT.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
PT.MONEDA_CORTA = { ganada: 'Tickets', comprada: 'Bonus' };   // en la cabecera cabe poco: los nombres enteros los da MONEDAS.nombre
PT.NOMBRE_NEC = { hambre: 'Hambre', sed: 'Sed', sueno: 'Sueño', limpieza: 'Limpieza', diversion: 'Diversión' };
PT.HUEVO_X = [110, 270, 430];
PT.HUEVO_Y = 430;

PT.pantallas = (() => {
  const $ = PT.$, ui = PT.ui;
  const boton = (id, texto, clase = '') => `<button type="button" class="pt-btn ${clase}" id="${id}">${PT.esc(texto)}</button>`;

  // el bocadillo: quién habla y qué dice
  function dice(texto, quien) {
    ui.bocadillo = texto;
    $('#pt-bocadillo').hidden = !texto;
    $('#pt-quien').textContent = quien || '';
    $('#pt-dice').textContent = texto || '';
  }

  // la caja de abajo, según la fase
  function pinta() {
    const p = PT.casos.partida;
    $('#pt-elige').hidden = p.fase !== 'huevos';
    if (ui.escena) { $('#pt-caja').innerHTML = PT.dev.cajaEscena(); dice(''); PT.dev.enganchaEscena(); return; }   // la escena de animaciones (solo DEV)
    if (ui.cuidando) { $('#pt-caja').innerHTML = PT.casa.cajaCuidado(); dice(''); PT.botones.enganchaCuidado(); refresca(); return; }   // un minijuego de cuidado en marcha
    $('#pt-caja').innerHTML = cajaDeFase(p);
    PT.botones.engancha();
    refresca();
  }
  function cajaDeFase(p) {
    if (p.fase === 'entrevista') return cajaEntrevista();
    if (p.fase === 'ritmo') return cajaRitmo();
    if (p.fase === 'huevos') return cajaHuevos();
    if (p.fase === 'horario' || ui.volverA) return cajaHorario(p);
    if (p.fase === 'huevo') return cajaHuevo();
    if (p.fase === 'ascenso') return PT.casa.cajaAscenso(p);
    if (p.fase === 'final') return PT.casa.cajaFinal(p);
    return PT.casa.caja(p);
  }
  function cajaEntrevista() {
    const paso = ui.paso;
    if (paso === 'hola') {
      dice(tr(PT.LOLA.hola), 'Lola');
      return `<h2 class="pt-titulo">${tr('Entrevista de trabajo')}</h2>` + boton('pt-empezar', tr('EMPEZAR'), 'pt-grande');
    }
    if (paso === 'fin') {
      dice(tr(PT.LOLA.fin), 'Lola');
      return boton('pt-yahora', tr('¿Y AHORA QUÉ?'), 'pt-grande');
    }
    const q = PT.ENTREVISTA[paso];
    dice(tr(q.p), 'Lola');
    const nota = q.nota ? `<p class="pt-nota pt-aviso">${tr(q.nota)}</p>` : '';
    const respuestas = q.r.map((r, i) => `<button type="button" class="pt-btn pt-respuesta" data-r="${i}">${PT.esc(tr(r))}</button>`).join('');
    return `<p class="pt-nota">${tr('Pregunta {n} de {total}', { n: paso + 1, total: PT.ENTREVISTA.length })}</p>${nota}<div class="pt-respuestas">${respuestas}</div>`;
  }
  // tras otro huevo: solo la pregunta del ritmo de la entrevista
  function cajaRitmo() {
    const q = PT.ENTREVISTA.find(x => x.ritmo);
    dice(tr(PT.LOLA.ritmo), 'Lola');
    const respuestas = q.r.map((r, i) => `<button type="button" class="pt-btn pt-ritmo" data-r="${i}">${PT.esc(tr(r))}</button>`).join('');
    return `<h2 class="pt-titulo">${tr('Otro huevo')}</h2><p class="pt-nota pt-aviso">${tr(q.nota)}</p><div class="pt-respuestas">${respuestas}</div>`;
  }
  function cajaHuevos() {
    dice(tr(PT.LOLA.huevos), 'Lola');
    return `<h2 class="pt-titulo">${tr('Elige un huevo')}</h2><p class="pt-nota">${tr('Se ve el color de la facción, pero no qué criatura hay dentro.')}</p>` +
      boton('pt-quedo', ui.elegido < 0 ? tr('TOCA UN HUEVO') : tr('ME QUEDO ESTE'), 'pt-grande');
  }
  function opcionesHora(sel) {
    let o = '';
    for (let m = 0; m < 24 * 60; m += PETS.horario.paso) o += `<option value="${m}"${m === sel ? ' selected' : ''}>${PT.hora(m)}</option>`;
    return o;
  }
  function cajaHorario(p) {
    dice(tr(PT.LOLA.horario), 'Lola');
    return `<h2 class="pt-titulo">${tr('Horario de vida')}</h2>` +
      `<div class="pt-fila pt-horas"><label>${tr('Se despierta')}<select id="pt-despierta">${opcionesHora(p.horario.despierta)}</select></label>` +
      `<label>${tr('Se acuesta')}<select id="pt-acuesta">${opcionesHora(p.horario.acuesta)}</select></label></div>` +
      `<p class="pt-nota">${tr('Fuera de esas horas duerme y las necesidades bajan más despacio. Puedes despertarla de noche, pero se levanta con sueño.')}</p>` +
      `<p class="pt-nota pt-aviso" id="pt-horario-error" hidden></p>` + boton('pt-horario-listo', tr('LISTO'), 'pt-grande');
  }
  function cajaHuevo() {
    if (!ui.bocadillo) dice(tr('Está incubando. Dentro alguien prepara su primer día de trabajo.'));
    return `<h2 class="pt-titulo">${tr('Huevo misterioso')}</h2><p class="pt-nota" id="pt-eclosion"></p>` +
      `<div class="pt-fila">${boton('pt-tocar', tr('TOCAR'))}${boton('pt-abrigar', tr('ABRIGAR'))}</div>`;
  }
  // lo que cambia con el reloj: la hora, la cuenta atrás del huevo, las barras, el estado y lo que falta para crecer
  function refresca() {
    const p = PT.casos.partida, ahora = PT.casos.ahora(), dia = PT.casos.esDia(ahora);
    $('#pt-reloj').textContent = PT.hora(PT.casos.minutoDelDia(ahora)) + ' · ' + (dia ? tr('de día') : tr('de noche'));
    $('#pt-saldos').textContent = PT.MONEDAS.map(cual => `${PT.casos.cartera.saldo(cual)} ${tr(PT.MONEDA_CORTA[cual])}`).join(' · ');
    const ec = $('#pt-eclosion');
    if (ec) ec.textContent = tr('Eclosiona en {t}', { t: PT.duracion((p.eclosionaEn - ahora) / PT_MINUTO) });
    if (p.fase !== 'mascota' || ui.volverA) return;
    refrescaBarras(p.mascota);
    refrescaEstado(p, dia);
    refrescaCuentas(p.mascota);
  }
  function refrescaCuentas(m) {
    const j = $('#pt-jugadas');
    if (j) j.textContent = tr('Jugadas hoy: {n} de {total}', { n: m.hoy.jugadas, total: PETS.jugadasDia });
  }
  function refrescaBarras(b) {
    for (const k of b.visibles) {
      const el = $('#pt-b-' + k);
      if (!el) continue;
      const v = b.necesidades.de(k);
      el.style.width = Math.round(v) + '%';
      el.className = v < PETS.triste ? 'mal' : v < 55 ? 'medio' : '';
    }
  }
  function textoEstado(p, dia) {
    const b = p.mascota;
    if (b.empachada && !b.dormida) return tr('Empachada');
    if (b.dormida) return b.motivo === 'siesta' ? tr('Durmiendo la siesta') : tr('Durmiendo: se levanta a las {h}', { h: PT.hora(p.horario.despierta) });
    if (!dia) return tr('Despierta de noche, con sueño');
    return b.triste ? tr('Triste: necesita cuidados') : tr('Despierta y con ganas de trabajar (poco)');
  }
  function textoCrece(b) {
    if (b.listaParaCrecer) return b.esAdulta ? tr('Lista para ascender') : tr('Lista para crecer');
    return b.crece ? tr('Crece en {t}', { t: PT.duracion(b.faltaParaCrecer) }) : tr('No crece: está descuidada');
  }
  function refrescaEstado(p, dia) {
    const b = p.mascota, est = $('#pt-estado'), dor = $('#pt-dormir'), cr = $('#pt-crece'), so = $('#pt-sonido');
    if (est) est.textContent = textoEstado(p, dia);
    if (dor) dor.textContent = b.dormida ? tr('DESPERTAR') : tr('DORMIR');
    for (const id of ['#pt-comer', '#pt-beber', '#pt-banar', '#pt-aseo', '#pt-jugar', '#pt-chuche', '#pt-dientes', '#pt-cara', '#pt-bano']) {
      const el = $(id);
      if (el) el.classList.toggle('pt-apagado', b.dormida);
    }
    if (cr) cr.textContent = textoCrece(b);
    if (so) so.textContent = PT.sonido.apagado ? tr('SONIDO: NO') : tr('SONIDO: SÍ');
  }

  // lo que pasa al simular y merece una frase (en el orden que importa: nacer, irse, crecer, la carta, dormirse, estar triste, despertar)
  function trasSimular(pasa) {
    const p = PT.casos.partida, c = p.criatura, nombre = c ? PT.criaturas.nombre(c) : '';
    if (pasa.nacio || pasa.seMarcha) {
      ui.bocadillo = '';
      ui.menu = '';
      PT.sonido.toca(pasa.nacio ? 'levelup' : 'womp');
      pinta();
      if (pasa.nacio) dice(tr(PT.FRASES.nace, { nombre }));
      return;
    }
    if (pasa.crecio) {
      ui.menu = '';
      PT.sonido.toca('levelup');
      pinta();
    }
    const m = p.mascota, triste = !!m && !m.dormida && m.triste;
    dice(fraseDeLoQuePasa(pasa, m, nombre, triste));
    ui.triste = !!m && m.triste;
  }
  function fraseDeLoQuePasa(pasa, m, nombre, triste) {
    if (pasa.crecio) return tr(PT.FRASES.crecio[pasa.crecio], { nombre });
    if (pasa.crecido) return tr(m.puedeAscender ? PT.FRASES.listaAscender : PT.FRASES.noAscender, { nombre });
    if (pasa.carta) return tr(PT.FRASES.carta);
    if (pasa.convencida) return tr(PT.FRASES.convencida);
    if (pasa.nomina) return tr(PT.FRASES.nomina, { n: pasa.nomina, nombre });
    if (pasa.durmio) return PT.frase('dormir');
    if (triste && !ui.triste) return PT.frase('triste');
    if (pasa.desperto) return PT.frase('despertar');
    return ui.bocadillo;
  }

  return { dice, pinta, refresca, trasSimular };
})();

;
// Fans Of Pets · adaptador · CASA: el HTML de la mascota (las barras, los cuidados por etapa y sus menús: aseo, jugar, más, álbum, logros, despedir),
// la pantalla del ascenso y la del final (la carta), las dos con los logros a mano. Lo que hace cada botón está en botones.js; lo que se refresca con el reloj, en pantallas.js.
'use strict';
PT.casa = (() => {
  const ui = PT.ui, esc = PT.esc;
  const boton = (id, texto, clase = '') => `<button type="button" class="pt-btn ${clase}" id="${id}">${esc(texto)}</button>`;
  const titulo = (p, etapa) => {
    const c = p.criatura;
    return `<h2 class="pt-titulo">${esc(PT.criaturas.nombre(c))} <small>${tr(PT.ETAPA[etapa])} · ${esc(PT.criaturas.faccion(c.fac))}</small></h2>`;
  };

  // la casa, según el menú abierto (ui.menu: '', 'aseo', 'jugar', 'mas', 'album', 'logros', 'despedir')
  function caja(p) {
    const m = p.mascota;
    if (ui.menu === 'album') return cajaAlbum(p);
    if (ui.menu === 'logros') return cajaLogros();
    if (ui.menu === 'despedir') return cajaDespedir(p);
    const barras = m.visibles.map(k => `<div class="pt-nec"><span>${tr(PT.NOMBRE_NEC[k])}</span><div class="pt-barra"><i id="pt-b-${k}"></i></div></div>`).join('');
    return titulo(p, m.etapa) + `<p class="pt-nota" id="pt-estado"></p><div class="pt-necs">${barras}</div>` + avisos(m) + menu(m) +
      `<div class="pt-fila pt-pie"><span id="pt-crece"></span></div>`;
  }
  // la carta de dimisión y el ascenso, cuando tocan
  function avisos(m) {
    let h = '';
    if (m.carrera.dimision) h += `<p class="pt-nota pt-aviso">${tr('Carta de dimisión sobre la mesa: {d} días de preaviso.', { d: PETS.dimision.preavisoDias })}</p>` + boton('pt-contraoferta', tr('CONTRAOFERTA'), 'pt-grande');
    if (m.puedeAscender) h += boton('pt-ascender', tr('ASCENDER'), 'pt-grande');
    return h;
  }
  function menu(m) {
    if (ui.menu === 'aseo') return cajaAseo(m);
    if (ui.menu === 'jugar') return cajaJugar(m);
    if (ui.menu === 'mas') return cajaMas();
    const aseo = m.cuidados.includes('dientes') ? boton('pt-aseo', tr('ASEO')) : boton('pt-banar', tr('BAÑAR'));
    const chuche = m.cuidados.includes('chuche') ? boton('pt-chuche', tr('CHUCHE')) : '';
    return `<div class="pt-fila">${boton('pt-comer', tr('COMER'))}${boton('pt-beber', tr('BEBER'))}${boton('pt-dormir', tr('DORMIR'))}${aseo}</div>` +
      `<div class="pt-fila">${boton('pt-jugar', tr('JUGAR'))}${chuche}${boton('pt-mas', tr('MÁS') + pendientes(), 'pt-chico')}</div>`;
  }
  // mientras dura un minijuego de cuidado la caja se encoge a un botón, para dejar ver el muñeco y el bol (o la ducha)
  const cajaCuidado = () => `<div class="pt-fila pt-cuidado">${boton('pt-cuidado-salir', tr('DEJARLO'), 'pt-mini')}</div>`;
  function cajaAseo(m) {
    const b = ['banar', 'dientes', 'cara', 'bano'].filter(t => m.cuidados.includes(t));
    const T = { banar: tr('DUCHA'), dientes: tr('DIENTES'), cara: tr('CARA'), bano: tr('BAÑO') };
    return `<div class="pt-fila">${b.map(t => boton('pt-' + t, T[t])).join('')}</div><div class="pt-fila">${boton('pt-volver', tr('VOLVER'), 'pt-chico')}</div>`;
  }
  function cajaJugar(m) {
    const j = m.minijuegos.map(x => `<button type="button" class="pt-btn pt-minijuego" data-juego="${x.id}">${esc(x.nombre)}</button>`).join('');
    return `<p class="pt-nota">${tr('Elige a qué jugar')} · ${tr('Se abre en otra pestaña y cuenta como jugado.')}</p><p class="pt-nota" id="pt-jugadas"></p>` +
      `<div class="pt-respuestas">${j}</div><div class="pt-fila">${boton('pt-volver', tr('VOLVER'), 'pt-chico')}</div>`;
  }
  function cajaMas() {
    return `<div class="pt-fila">${boton('pt-horario', tr('HORARIO'), 'pt-chico')}${boton('pt-album', tr('ÁLBUM'), 'pt-chico')}${boton('pt-logros', tr('LOGROS') + pendientes(), 'pt-chico')}${boton('pt-sonido', '', 'pt-chico')}</div>` +
      `<div class="pt-fila">${boton('pt-despedir', tr('DESPEDIR'), 'pt-chico')}${boton('pt-volver', tr('VOLVER'), 'pt-chico')}</div>`;
  }
  // cuántos logros esperan cobro, para el botón
  const pendientes = () => { const n = PT.retos ? PT.retos.listos() : 0; return n ? ` (${n})` : ''; };

  // los logros: cada uno con su chapa, su requisito (los secretos, tapados hasta conseguirlos), su premio y COBRAR cuando toca
  function cajaLogros() {
    const lista = PT.retos.lista(), hechos = lista.filter(l => l.cobrada).length;
    const filas = PT.LOGROS.map(d => filaLogro(d, lista.find(l => l.id === d.id))).join('');
    return `<h2 class="pt-titulo">${tr('Logros')} <small>${tr('{n} de {total}', { n: hechos, total: lista.length })}</small></h2><div class="pt-logros">${filas}</div>` +
      `<div class="pt-fila">${boton('pt-volver', tr('VOLVER'), 'pt-chico')}</div>`;
  }
  function filaLogro(d, l) {
    const datos = { nombre: d.nombre ? tr(d.nombre) : '', faccion: d.faccion ? PT.criaturas.faccion(d.faccion) : '' };
    const tapado = d.secreto && !l.listo && !l.cobrada;
    const nombre = tapado ? '???????' : tr(d.txt, datos), req = tapado ? tr('Hay que descubrir qué hacer.') : tr(d.req, datos);
    const progreso = d.goal > 1 && !tapado ? ` (${l.prog}/${d.goal})` : '';
    const color = d.faccion ? PT.criaturas.color(d.faccion) : d.nombre ? PT.criaturas.color(d.id.replace('fan-', '').split(':')[0]) : '';
    const accion = l.cobrada ? `<span class="pt-nota">${tr('Conseguido')}</span>` : l.listo ? `<button type="button" class="pt-btn pt-cobrar" data-id="${d.id}">${tr('COBRAR')}</button>` : '';
    return `<div class="pt-logro${l.cobrada ? ' hecho' : ''}"><i class="pt-chapa ${d.tipo}"${color ? ` style="--fac:${color}"` : ''}></i>` +
      `<p><b>${esc(nombre)}</b>${esc(progreso)}<br>${esc(req)} · ${esc(premio(d.r))}</p>${accion}</div>`;
  }
  // el premio en texto: «100 Tickets restaurante» o «1000 Tickets restaurante y 5 Bonus»
  function premio(r) {
    const p = typeof r === 'number' ? { ganada: r } : r;
    const partes = PT.MONEDAS.filter(cual => p[cual] > 0).map(cual => `${p[cual]} ${MONEDAS.nombre(cual)}`);
    return partes.join(' ' + tr('y') + ' ');
  }
  function cajaDespedir(p) {
    return titulo(p, p.mascota.etapa) + `<h2 class="pt-titulo">${tr('¿Despedirla?')}</h2><p class="pt-nota">${tr('Se va con su carta al álbum y empiezas con otro huevo.')}</p>` +
      `<div class="pt-fila">${boton('pt-despedir-si', tr('SÍ, DESPEDIRLA'))}${boton('pt-volver', tr('VOLVER'), 'pt-chico')}</div>`;
  }
  // el álbum: las que ya pasaron, la última primero
  function cajaAlbum(p) {
    const filas = p.album.slice().reverse().map(e => {
      const c = PT.criaturas.busca(e.criatura), nombre = c ? PT.criaturas.nombre(c) : e.criatura;
      const que = e.resultado === 'ascenso' ? tr(PT.FRASES.cargo[e.rama]) : tr(PT.RESULTADO[e.resultado]) + ' · ' + tr(PT.ETAPA[e.etapa]);
      return `<p class="pt-nota"><b>${esc(nombre)}</b> · ${esc(que)}</p>`;
    });
    return `<h2 class="pt-titulo">${tr('Álbum')}</h2>` + (filas.length ? filas.join('') : `<p class="pt-nota">${tr('Todavía no hay nadie en el álbum.')}</p>`) +
      `<div class="pt-fila">${boton('pt-volver', tr('VOLVER'), 'pt-chico')}</div>`;
  }

  // el ascenso: la carta y otro huevo
  function cajaAscenso(p) {
    const nombre = PT.criaturas.nombre(p.criatura), cargo = tr(PT.FRASES.cargo[p.mascota.rama]);
    if (ui.menu === 'logros') return cajaLogros();
    return `<h2 class="pt-titulo">${tr('¡Ascenso!')}</h2><p class="pt-nota">${esc(tr(PT.FRASES.ascenso, { nombre, cargo }))}</p>` +
      boton('pt-otro-huevo', tr('OTRO HUEVO'), 'pt-grande') + `<div class="pt-fila">${boton('pt-logros', tr('LOGROS') + pendientes(), 'pt-chico')}</div>`;
  }
  // el final: la carta de dimisión o de despido y otro huevo
  function cajaFinal(p) {
    const dimision = p.final.motivo === 'dimision';
    if (ui.menu === 'logros') return cajaLogros();
    return `<h2 class="pt-titulo">${dimision ? tr('Carta de dimisión') : tr('Carta de despido')}</h2><p class="pt-nota">${esc(tr(dimision ? PT.FRASES.seMarcha : PT.FRASES.despedida))}</p>` +
      boton('pt-otro-huevo', tr('OTRO HUEVO'), 'pt-grande') + `<div class="pt-fila">${boton('pt-logros', tr('LOGROS') + pendientes(), 'pt-chico')}</div>`;
  }

  return { caja, cajaAscenso, cajaFinal, cajaCuidado };
})();

;
// Fans Of Pets · adaptador · BOTONES: lo que hace cada botón de la pantalla. Cada uno llama a su caso de uso (PT.casos) y cuenta el
// resultado con su animación, su sonido y una frase; las reglas (qué se puede hacer y cuándo) están en el dominio, no aquí.
'use strict';
PT.botones = (() => {
  const $ = PT.$, ui = PT.ui, sonido = n => PT.sonido.toca(n);
  const clic = (id, fn) => {
    const b = $('#' + id);
    if (b) b.onclick = () => { sonido(); fn(); };
  };
  const pinta = () => PT.pantallas.pinta();
  const dice = t => PT.pantallas.dice(t);

  function engancha() {
    clic('pt-empezar', () => { ui.paso = 0; ui.respuestas = []; pinta(); });
    document.querySelectorAll('.pt-respuesta').forEach(b => { b.onclick = () => { sonido(); responde(+b.dataset.r); }; });
    clic('pt-yahora', finEntrevista);
    clic('pt-quedo', meQuedoEste);
    clic('pt-horario-listo', guardaHorario);
    clic('pt-tocar', () => { ui.wob = 1.2; dice(PT.frase('tocar')); });
    clic('pt-abrigar', () => { ui.bufanda = true; dice(PT.frase('abrigar')); });
    for (const t of ['comer', 'beber', 'banar', 'dientes', 'cara', 'bano', 'chuche']) clic('pt-' + t, () => cuida(t));
    clic('pt-dormir', dormir);
    clic('pt-horario', () => { ui.volverA = PT.casos.partida.fase; ui.menu = ''; pinta(); });
    clic('pt-sonido', () => { PT.sonido.alterna(); PT.pantallas.refresca(); });
    enganchaCasa();
  }
  // los menús de la casa, el ascenso, la carta y otro huevo
  function enganchaCasa() {
    for (const m of ['aseo', 'jugar', 'mas', 'album', 'logros', 'despedir']) clic('pt-' + m, () => { ui.menu = m; pinta(); });
    clic('pt-volver', () => { ui.menu = ['album', 'logros', 'despedir'].includes(ui.menu) && PT.casos.partida.fase === 'mascota' ? 'mas' : ''; pinta(); });
    document.querySelectorAll('.pt-cobrar').forEach(b => { b.onclick = () => { sonido(); cobra(b.dataset.id); }; });
    document.querySelectorAll('.pt-minijuego').forEach(b => { b.onclick = () => { sonido(); juega(b.dataset.juego); }; });
    clic('pt-contraoferta', contraoferta);
    clic('pt-ascender', asciende);
    clic('pt-despedir-si', () => { if (PT.casos.despide().ok) { ui.menu = ''; pinta(); } });
    clic('pt-otro-huevo', () => { PT.casos.otroHuevo(); ui.menu = ''; pinta(); });
    document.querySelectorAll('.pt-ritmo').forEach(b => { b.onclick = () => { sonido(); eligeRitmoYHuevos(+b.dataset.r); }; });
  }

  // la entrevista: cada respuesta se apunta solo en memoria; la del ritmo sí cambia la partida
  function responde(i) {
    const q = PT.ENTREVISTA[ui.paso];
    ui.respuestas.push(i);
    if (q.ritmo) PT.casos.eligeRitmo(q.valores[i]);
    ui.paso = ui.paso + 1 < PT.ENTREVISTA.length ? ui.paso + 1 : 'fin';
    pinta();
  }
  // tras otro huevo: el ritmo elegido y los huevos nuevos
  function eligeRitmoYHuevos(i) {
    const q = PT.ENTREVISTA.find(x => x.ritmo);
    if (!PT.casos.eligeRitmo(q.valores[i]).ok) return;
    PT.casos.huevosNuevos(azarDeVerdad());
    ui.elegido = -1;
    pinta();
  }
  function azarDeVerdad() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch (e) { return Math.floor(Math.random() * 4294967296); }   // sin crypto: vale Math.random
  }
  function finEntrevista() {
    PT.casos.terminaEntrevista(ui.respuestas, azarDeVerdad());
    ui.respuestas = [];   // las respuestas no se guardan ni se envían
    ui.elegido = -1;
    pinta();
  }
  // tocar un huevo lo marca; «me quedo este» lo elige
  function eligeHuevo(i) {
    ui.elegido = i;
    sonido('pop');
    const b = $('#pt-quedo');
    if (b) b.textContent = tr('ME QUEDO ESTE');
    document.querySelectorAll('#pt-elige button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
  }
  function meQuedoEste() {
    if (ui.elegido < 0) return;
    if (PT.casos.eligeHuevo(ui.elegido).ok) pinta();
  }

  function guardaHorario() {
    const r = PT.casos.ponHorario({ despierta: +$('#pt-despierta').value, acuesta: +$('#pt-acuesta').value });
    if (!r.ok) {
      const err = $('#pt-horario-error');
      err.hidden = false;
      err.textContent = tr('Tiene que estar despierta al menos {d} h y dormir al menos {n} h.', { d: PETS.horario.minDespierta / 60, n: PETS.horario.minDuerme / 60 });
      sonido('deny');
      return;
    }
    if (PT.casos.partida.fase === 'huevo' && !ui.volverA) ui.bocadillo = '';   // acaba de empezar a incubar
    ui.volverA = '';
    pinta();
  }

  // los cuidados del bebé
  function anima(tipo) {
    ui.anim = tipo;
    ui.at = performance.now() / 1000;
  }
  const SONIDO_CUIDADO = { comer: 'pop', beber: 'blip', banar: 'heal', dientes: 'heal', cara: 'heal', bano: 'blip', chuche: 'pop' };
  const FRASE_ERROR = { durmiendo: 'durmiendo', empacho: 'empacho', 'muchas-chuches': 'muchasChuches', 'muchas-jugadas': 'muchasJugadas' };
  // un cuidado que no ha podido ser: la frase de por qué
  function rechaza(r, tipo) {
    dice(r.error === 'llena' ? tr(PT.FRASES.llena[tipo] || PT.FRASES.llena.comer) : PT.frase(FRASE_ERROR[r.error] || 'durmiendo'));
    sonido('deny');
    if (r.error === 'muchas-chuches') PT.pantallas.refresca();
  }
  // lo hecho: su animación, su sonido y su frase
  function cuidado(tipo) {
    anima(tipo);
    sonido(SONIDO_CUIDADO[tipo]);
    dice(PT.frase(tipo));
    PT.pantallas.refresca();
  }
  function cuida(tipo) {
    if (MINIJUEGOS.includes(tipo) && conMinijuego(tipo)) return;
    const r = PT.casos.cuida(tipo);
    if (r.ok) cuidado(tipo);
    else rechaza(r, tipo);
  }
  // COMER y la DUCHA los hace el jugador (docs/pets/cuidados-minijuegos.md): se abre el minijuego con el muñeco 3D y el cuidado se aplica al acabarlo. Sin muñeco
  // 3D (la criatura aún no lo tiene) sigue siendo el cuidado directo de siempre. true si lo ha tratado (abierto o rechazado), false si no hay muñeco
  const MINIJUEGOS = ['comer', 'banar'];
  function conMinijuego(tipo) {
    const p = PT.casos.partida;
    if (!p.mascota || !PT.muneco3d.tiene(p.criatura.id, PT.muneco3d.edad(p.mascota.etapa))) return false;
    const r = PT.cuidadoJuego.empieza(tipo, PT.casos);
    if (!r.ok) rechaza(r, tipo);
    else { ui.cuidando = tipo; pinta(); }
    return true;
  }
  function enganchaCuidado() { clic('pt-cuidado-salir', saleDelCuidado); }
  function saleDelCuidado() {
    PT.cuidadoJuego.cierra();
    ui.cuidando = '';
    pinta();
  }
  // el minijuego acabó solo (el cuidado ya está aplicado): vuelve la casa, con la animación y la frase de siempre
  function acabaCuidado() {
    const tipo = ui.cuidando;
    PT.cuidadoJuego.cierra();
    ui.cuidando = '';
    pinta();
    if (tipo) cuidado(tipo);
  }
  const TRAS_DORMIR = { dormir: ['dormir', 'note', 'dormir'], despertar: ['despertar', '', 'despertar'], noche: ['despertar', 'womp', 'noche'] };   // animación, sonido, frase
  function dormir() {
    const r = PT.casos.dormirODespertar();
    if (!r.ok) return;
    const [animacion, son, frase] = TRAS_DORMIR[r.valor];
    anima(animacion);
    if (son) sonido(son);
    dice(PT.frase(frase));
    PT.pantallas.refresca();
  }

  // un minijuego: se abre en otra pestaña y, de momento, cuenta como jugado al abrirlo (prototipo)
  function juega(id) {
    const r = PT.casos.juega(id);
    if (!r.ok) {
      dice(PT.frase(FRASE_ERROR[r.error] || 'durmiendo'));
      sonido('deny');
      return;
    }
    const m = PT.casos.partida.mascota.minijuegos.find(x => x.id === id);
    if (m) window.open(m.ruta, '_blank', 'noopener');
    anima('jugar');
    sonido('levelup');
    dice(PT.frase('jugar'));
    PT.pantallas.refresca();
  }
  // cobrar un logro: el premio entra en la cartera (por el adaptador de retos y los casos de uso)
  function cobra(id) {
    const d = PT.LOGROS.find(l => l.id === id);
    if (!d || !PT.retos.cobrar(id)) return;
    sonido('levelup');
    const datos = { nombre: d.nombre ? tr(d.nombre) : '', faccion: d.faccion ? PT.criaturas.faccion(d.faccion) : '' };
    const p = typeof d.r === 'number' ? { ganada: d.r } : d.r;
    const premio = PT.MONEDAS.filter(c => p[c] > 0).map(c => `${p[c]} ${MONEDAS.nombre(c)}`).join(' ' + tr('y') + ' ');
    pinta();
    dice(tr(PT.FRASES.logroCobrado, { logro: tr(d.txt, datos), premio }));
  }
  function contraoferta() {
    const r = PT.casos.contraoferta();
    if (!r.ok) {
      dice(tr(PT.FRASES.sinContraofertas));
      sonido('deny');
      return;
    }
    sonido('heal');
    pinta();
    dice(tr(PT.FRASES.contraoferta));
  }
  function asciende() {
    const r = PT.casos.asciende();
    if (!r.ok) return;
    ui.menu = '';
    sonido('levelup');
    pinta();
  }

  return { engancha, eligeHuevo, anima, enganchaCuidado, acabaCuidado };
})();

;
// Fans Of Pets · adaptador · DEV: utilidades para probar el prototipo sin esperar horas. Solo en modo desarrollo (NUCLEO.desarrollo) y solo en el
// panel DEV de core (UTILIDADES_JUEGO, sección «Fans Of Pets»): nada propio encima del juego (Arkioner, 1-11-2026). Adelantar el tiempo suma al
// desfase del reloj del juego y simula lo que pasa.
'use strict';
PT.dev = (() => {
  const ui = PT.ui;
  function adelanta(horas) {
    PT.pantallas.trasSimular(PT.casos.adelanta(horas));
    PT.pantallas.pinta();
  }
  function eclosionaYa() {
    const p = PT.casos.partida;
    if (p.fase !== 'huevo') return;
    adelanta(Math.max(0, (p.eclosionaEn - PT.casos.ahora()) / (60 * PT_MINUTO)) + 1 / 60);
  }
  function reinicia() {
    PT.casos.reinicia();
    Object.assign(ui, { paso: 'hola', respuestas: [], elegido: -1, anim: '', bocadillo: '', volverA: '', bufanda: false, triste: false, menu: '' });
    PT.pantallas.pinta();
  }
  // crece a la etapa siguiente (o queda lista para ascender) sin esperar: avanza hora a hora cuidándola en cada una (si se adelanta de golpe,
  // las necesidades llegan a cero y deja de crecer). Tope de horas por si nunca llega
  function creceYa() {
    const p = PT.casos.partida, m = p.mascota;
    if (!m || p.fase !== 'mascota') return;
    const etapa = m.etapa;
    for (let h = 0; h < 240 && m.etapa === etapa && !m.listaParaCrecer; h++) {
      for (const t of m.cuidados) if (t !== 'chuche' && t !== 'jugar') PT.casos.cuida(t);
      PT.pantallas.trasSimular(PT.casos.adelanta(1));
    }
    PT.pantallas.pinta();
  }
  // la adulta asciende ya: le regala los días buenos que le falten
  function asciendeYa() {
    const p = PT.casos.partida, m = p.mascota;
    if (!m || p.fase !== 'mascota' || !m.esAdulta) return;
    while (!m.carrera.puedeAscender) m.carrera.cierraDia({ bueno: true, alMinimo: false });   // solo DEV: toca la carrera por dentro
    creceYa();
  }
  // cambia a la siguiente criatura que ya tiene dibujo, para verlas todas sin repetir la entrevista: retoca la partida guardada y la vuelve
  // a cargar (el dominio no tiene por qué saber de este atajo)
  function otraCriatura() {
    const ids = PT.arte.ids(), c = PT.casos.partida.criatura, i = c ? ids.indexOf(c.id) : -1;
    PT.casos.cargaDe({ ...PT.casos.partida.aJson(), criatura: ids[(i + 1) % ids.length] });
    PT.pantallas.pinta();
  }
  const BOTONES = [['+1 h', () => adelanta(1)], ['+6 h', () => adelanta(6)], [tr('+1 día'), () => adelanta(24)], [tr('ECLOSIONAR YA'), eclosionaYa],
    [tr('CRECER YA'), creceYa], [tr('ASCENDER YA'), asciendeYa], [tr('REINICIAR'), reinicia], [tr('CRIATURA'), otraCriatura], [tr('ESCENA DE ANIMACIONES'), abreEscena]];

  // LA ESCENA DE ANIMACIONES: una criatura sola en la oficina con tres desplegables (criatura, etapa y animación) para ver cada dibujo y cada
  // cara viva sin esperar a que toque en la partida (Arkioner, 1-11-2026). No toca la partida: solo PT.ui.escena, y SALIR la quita.
  // Las jefas van por rama. Las animaciones de cuidado se repiten en bucle; las de cara (parpadeo, bostezo, masticar) se fuerzan
  const ETAPAS = [['bebe', 'bebé'], ['nino', 'niña'], ['adolescente', 'adolescente'], ['adulto', 'adulta'],
    ...PETS.ascenso.ramas.map(r => ['jefe:' + r, 'jefa: ' + r])];
  const ANIMACIONES = [['base', 'Quieta'], ['parpadeo', 'Parpadeo'], ['bostezo', 'Bostezo'], ['masca', 'Masticar'], ['cachorrito', 'Cachorrito'], ['sonolienta', 'Con sueño'],
    ['comer', 'COMER'], ['beber', 'BEBER'], ['banar', 'DUCHA'], ['dientes', 'DIENTES'], ['cara', 'CARA'], ['bano', 'BAÑO'], ['dormir', 'DORMIR'], ['triste', 'Triste'],
    // la criatura POR PIEZAS (figuras.js), solo las ya despiezadas (de niña: CrazyBunny y el hurón); en las demás sale su dibujo de siempre
    ['fig:quieto', 'PIEZAS: quieta'], ['fig:mirar', 'PIEZAS: mirar'], ['fig:saludo', 'PIEZAS: saludo'], ['fig:orejas', 'PIEZAS: orejas'], ['fig:baile', 'PIEZAS: baile'],
    // el MUÑECO kawaii por código (munecos.js): las criaturas con piel (CrazyBunny y el hurón); las demás, lisas del color de su facción
    ['mun:quieto', 'MUÑECO: quieta'], ['mun:mirar', 'MUÑECO: mirar'], ['mun:saludo', 'MUÑECO: saludo'], ['mun:contento', 'MUÑECO: contenta'], ['mun:triste', 'MUÑECO: triste'], ['mun:enfado', 'MUÑECO: enfadada'], ['mun:sorpresa', 'MUÑECO: sorpresa'], ['mun:sueno', 'MUÑECO: con sueño'], ['mun:comer', 'MUÑECO: comer'], ['mun:beber', 'MUÑECO: beber'], ['mun:banar', 'MUÑECO: ducha'], ['mun:dientes', 'MUÑECO: dientes'], ['mun:cara', 'MUÑECO: lavarse la cara'], ['mun:bano', 'MUÑECO: baño'], ['mun:dormir', 'MUÑECO: dormir en el puff'], ['mun:tablet', 'MUÑECO: tableta'],
    // el MANIQUÍ 3D con el dibujo proyectado (maniqui3d.js): de momento CrazyBunny y el hurón; las demás siguen con su dibujo
    ['3d:quieto', 'MANIQUÍ 3D: quieta'], ['3d:saludo', 'MANIQUÍ 3D: saludo'], ['3d:mirar', 'MANIQUÍ 3D: mirar'], ['3d:comer', 'MANIQUÍ 3D: comer'], ['3d:dormir', 'MANIQUÍ 3D: dormir en la cesta'],
    // el MUÑECO 3D completo con su pintura (muneco3d.js, fase f16): el hurón en sus cuatro edades; sin sus objetos (bol, cesta) todavía
    ['m3d:quieto', 'MUÑECO 3D: quieta'], ['m3d:saludo', 'MUÑECO 3D: saludo'], ['m3d:mirar', 'MUÑECO 3D: mirar'],
    // los minijuegos de cuidado con el muñeco 3D (cuidado-juego.js): el jugador da de comer con la cuchara y ducha a la mascota; no tocan la partida
    ['cuida:comer', 'CUIDADO: dar de comer con la cuchara'], ['cuida:banar', 'CUIDADO: ducha (frotar y aclarar)']];
  const CUIDADOS = ['comer', 'beber', 'banar', 'dientes', 'cara', 'bano'];
  function abreEscena() {
    ui.escena = { id: PT.arte.ids()[0], etapa: 'bebe', anim: 'base' };
    const panel = document.getElementById('dev-panel');
    if (panel) panel.hidden = true;
    PT.pantallas.pinta();
  }
  function cierraEscena() {
    ui.escena = null;
    PT.cuidadoJuego.cierra();
    PT.pantallas.pinta();
  }
  // cada lista es un desplegable (criatura, etapa, animación), los tres en una fila junto a SALIR: así la caja queda baja y se ve la
  // criatura entera (Arkioner, 2-11-2026: las botoneras tapaban el dibujo)
  const desplegable = (clase, lista, actual) => `<select class="pt-escena-sel" data-${clase}>${lista.map(([k, t]) =>
    `<option value="${k}"${k === actual ? ' selected' : ''}>${PT.esc(t)}</option>`).join('')}</select>`;
  // el HTML de la caja: tres desplegables y SALIR
  function cajaEscena() {
    const s = ui.escena, criaturas = PT.arte.ids().map(id => [id, PT.criaturas.nombre(PT.criaturas.busca(id)) + (PT.arte.sobreMolde(id) ? '' : ' *')]);
    return `<div class="pt-fila pt-escena">` + desplegable('criatura', criaturas, s.id) + desplegable('etapa', ETAPAS.map(([k, t]) => [k, tr(t)]), s.etapa) +
      desplegable('anim', ANIMACIONES.map(([k, t]) => [k, tr(t)]), s.anim) + `<button type="button" class="pt-btn pt-mini" id="pt-escena-salir">${PT.esc(tr('SALIR'))}</button></div>` +
      `<p class="pt-estado pt-escena-nota">${PT.esc(tr('Escena de animaciones'))} · ${PT.esc(tr('* dibujo de antes de las plantillas: sin cara viva'))}</p>`;
  }
  function enganchaEscena() {
    for (const clave of ['criatura', 'etapa', 'anim']) {
      document.querySelectorAll(`[data-${clave}]`).forEach(b => { b.onchange = () => { ui.escena[clave === 'criatura' ? 'id' : clave] = b.value; PT.pantallas.pinta(); }; });
    }
    document.getElementById('pt-escena-salir').onclick = cierraEscena;
  }
  // los minijuegos de cuidado en la escena: con un «casos» de mentira, así que acabar un juego NO toca la partida; a los 2,5 s empieza otro
  const SIN_PARTIDA = { puedeCuidar: () => PT.ok(true), cuida: tipo => PT.ok(tipo) }, REPITE = 2.5;
  function cuidaEnEscena(ctx, s, etapa, x, y, lado, t) {
    const juego = s.anim.startsWith('cuida:') ? s.anim.slice(6) : '';
    const cj = PT.cuidadoJuego;
    if (!juego) { if (cj.activo) cj.cierra(); return false; }
    if (!cj.activo || cj.juego !== juego || (cj.terminado >= 0 && t - cj.terminado > REPITE)) cj.empieza(juego, SIN_PARTIDA);
    return cj.pinta(ctx, s.id, etapa, x, y, lado, t);
  }
  // el dibujo de la escena: la criatura elegida con su animación; el blob si aún no hay dibujo
  function escena(ctx, t) {
    const s = ui.escena, [etapa, rama] = s.etapa.split(':'), r = PETS.tamano[etapa], dura = PETS.poseSegundos + 0.8;
    const e = { rama, dormida: s.anim === 'dormir', triste: s.anim === 'triste', sonolienta: s.anim === 'sonolienta', anim: '', at: 0,
      cara: ['parpadeo', 'bostezo', 'masca', 'cachorrito'].includes(s.anim) ? s.anim : '' };
    if (CUIDADOS.includes(s.anim)) { e.anim = s.anim; e.at = t - (t % dura); }   // en bucle: cada vez que acaba, otra
    // el maniquí 3D (de momento solo con el dibujo de niña, sea cual sea la etapa): donde lo pondría arte.js, con los pies en el suelo
    const rn = PETS.tamano.nino, lado = rn * PETS.arte.lienzo;
    if (s.anim.startsWith('3d:') && PT.maniqui3d.pinta(ctx, s.id, 270, 440 + rn - lado * (PETS.arte.pies - 0.5), lado, t, s.anim.slice(3))) return;
    if (cuidaEnEscena(ctx, s, etapa, 270, 440 + rn - lado * (PETS.arte.pies - 0.5), lado, t)) return;
    if (s.anim.startsWith('m3d:') && PT.muneco3d.pinta(ctx, s.id, 270, 440 + rn - lado * (PETS.arte.pies - 0.5), lado, t, s.anim.slice(4), etapa)) return;
    if (s.anim.startsWith('mun:') && PT.munecos.pinta(ctx, s.id, 270, 440 + r, r * PETS.arte.lienzo, t, s.anim.slice(4))) return;
    if (s.anim.startsWith('fig:') && PT.figuras.pinta(ctx, s.id, etapa, 270, 440 + r, r * PETS.arte.lienzo, t, s.anim.slice(4), e)) return;
    if (!PT.arte.tiene(s.id, etapa) || !PT.arte.criatura(ctx, s.id, etapa, 270, 440, r, t, e)) PT.pintor.bebe(ctx, 270, 440, r, PT.criaturas.color(PT.criaturas.busca(s.id).fac), t, e);
  }

  // la sección de Pets en el panel DEV de core
  function panel(c) {
    const fila = document.createElement('div');
    fila.className = 'fila';
    for (const [t, fn] of BOTONES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.onclick = fn;
      fila.append(b);
    }
    c.append(fila);
  }
  return { panel, cajaEscena, enganchaEscena, escena };
})();
const UTILIDADES_JUEGO = NUCLEO.desarrollo ? [{ titulo: 'Fans Of Pets', pinta: c => PT.dev.panel(c) }] : [];

;
// Fans Of Pets · PRINCIPAL: la composición. Crea los adaptadores (almacén, reloj, sonido), les pasa las reglas y el catálogo a los casos de
// uso y arranca el lienzo, el bucle de cada fotograma (la escena de cada fase) y el reloj que simula cada pocos segundos.
// Es el único archivo que conoce todas las piezas. Pets es un prototipo.
'use strict';
PT.almacen = PT.creaAlmacenLocal(SAVE_KEY, localStorage);
PT.reloj = PT.creaReloj(PT.almacen);
PT.sonido = PT.creaSonido(PT.almacen);
PT.retos = PT.creaRetos(PT.almacen, PT.reloj, premio => PT.casos.ingresa(premio));   // paga por los casos de uso (que se crean justo después)
PT.casos = PT.creaCasos({ reglas: PETS, catalogo: PT.criaturas, almacen: PT.almacen, reloj: PT.reloj, retos: PT.retos });

PT.lienzo = (() => {
  const CV = document.getElementById('cv'), CTX = CV.getContext('2d'), UIC = document.getElementById('pt-ui');
  const V = { sc: 1, dpr: 1, W: 540, H: 960 };

  function ajusta() {
    const bw = document.body.clientWidth, bh = document.body.clientHeight, pad = bw < 600 ? 0 : 24;
    let w = bw - pad * 2, h = (w * V.H) / V.W;
    if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * V.W) / V.H; }
    w = Math.max(200, Math.floor(w)); h = Math.floor((w * V.H) / V.W);
    const st = document.getElementById('stage'); st.style.width = w + 'px'; st.style.height = h + 'px';
    V.sc = w / V.W; V.dpr = Math.min(window.devicePixelRatio || 1, 3);
    CV.width = Math.round(w * V.dpr); CV.height = Math.round(h * V.dpr);
    UIC.style.transform = `scale(${V.sc})`;
  }

  // la escena de cada fase
  function escenaLola(ctx, t, grande) {
    if (grande) { if (!PT.arte.lola(ctx, 200, 420, 0.75, t)) PT.pintor.lola(ctx, 150, 420, 1, t); }
    else if (!PT.arte.lola(ctx, 100, 190, 0.55, t)) PT.pintor.lola(ctx, 90, 220, 0.6, t);
  }
  function escenaHuevos(ctx, p, t) {
    escenaLola(ctx, t, false);
    p.huevos.forEach((id, i) => {
      const c = PT.criaturas.busca(id), sel = PT.ui.elegido === i, x = PT.HUEVO_X[i], y = PT.HUEVO_Y;
      if (sel) { ctx.fillStyle = 'rgba(255,203,61,0.35)'; ctx.beginPath(); ctx.arc(x, y, 82, 0, 7); ctx.fill(); }
      PT.pintor.huevo(ctx, x, y + (sel ? -8 : 0), 58, PT.criaturas.color(c.fac), t, { wob: sel ? 0.3 : 0 });
    });
  }
  function escenaHuevo(ctx, p, t) {
    const c = p.criatura, falta = (p.eclosionaEn - PT.casos.ahora()) / (PETS.huevoHoras * 60 * PT_MINUTO);
    PT.pintor.huevo(ctx, 270, 430, 110, PT.criaturas.color(c.fac), t, { wob: PT.ui.wob + (falta < 0.1 ? 0.25 : 0), bufanda: PT.ui.bufanda, grieta: falta < 0.25 ? 1 - falta * 4 : 0 });
  }
  // el muñeco 3D (PT.muneco3d): de pie o dormida; el jefe es un adulto. false mientras carga o si la criatura no tiene muñeco. Con un minijuego de cuidado
  // en marcha (PT.cuidadoJuego) lo pinta él, con su pose y sus objetos; un segundo y medio después de acabar, la partida lo da por cerrado
  function muneco3d(ctx, c, etapa, r, t, e) {
    const lado = r * 3.1, y = 470 - lado * 0.44, edad = PT.muneco3d.edad(etapa), cj = PT.cuidadoJuego;
    if (cj.activo && cj.pinta(ctx, c.id, edad, 270, y, lado, t)) {
      if (cj.terminado >= 0 && t - cj.terminado > PETS.cuidado.cierraTras) PT.botones.acabaCuidado();
      return true;
    }
    return PT.muneco3d.pinta(ctx, c.id, 270, y, lado, t, e.dormida ? 'dormir' : 'quieto', edad);
  }
  // la mascota en su etapa; en el ascenso, su jefa; en el final, triste
  function escenaMascota(ctx, p, t) {
    const c = p.criatura, m = p.mascota, jefa = p.fase === 'ascenso', etapa = jefa ? 'jefe' : m.etapa;
    const r = PETS.tamano[etapa], ui = PT.ui;
    const e = { dormida: !jefa && m.dormida, triste: !jefa && (m.triste || p.fase === 'final'), anim: ui.anim, at: ui.at, rama: m.rama,
      sonolienta: !jefa && m.necesidades.de('sueno') < PETS.animacion.bostezaConSueno,
      pidiendo: !jefa && !m.dormida && ['hambre', 'diversion'].some(k => m.necesidades.de(k) < PETS.animacion.pideDesde) };
    if (muneco3d(ctx, c, etapa, r, t, e)) return;   // el muñeco 3D de la criatura, si lo tiene (f16, docs/pets/f16-muneco-completo.md); si no, su dibujo de siempre
    if (!PT.arte.tiene(c.id, etapa) || !PT.arte.criatura(ctx, c.id, etapa, 270, 440, r, t, e)) PT.pintor.bebe(ctx, 270, 440, r, PT.criaturas.color(c.fac), t, e);
  }
  function escena(ctx, p, t) {
    const ui = PT.ui;
    if (ui.escena) PT.dev.escena(ctx, t);   // la escena de animaciones del panel DEV
    else if (p.fase === 'entrevista' || p.fase === 'ritmo' || (ui.volverA === '' && p.fase === 'horario')) escenaLola(ctx, t, true);
    else if (p.fase === 'huevos') escenaHuevos(ctx, p, t);
    else if (p.fase === 'huevo' || ui.volverA === 'huevo') escenaHuevo(ctx, p, t);
    else if (p.mascota) escenaMascota(ctx, p, t);
  }
  function fotograma(ms) {
    const t = ms / 1000, ctx = CTX, k = V.sc * V.dpr, p = PT.casos.partida;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const conHorario = p.fase === 'mascota' || p.fase === 'huevo';
    PT.pintor.oficina(ctx, V.W, V.H, conHorario ? PT.casos.esDia(PT.casos.ahora()) : true);
    PT.ui.wob = Math.max(0, PT.ui.wob - 0.02);
    escena(ctx, p, t);
    requestAnimationFrame(fotograma);
  }
  return { ajusta, fotograma };
})();

// arranque
PT.arranca = () => {
  PT.lienzo.ajusta();
  window.addEventListener('resize', PT.lienzo.ajusta);
  const elige = PT.$('#pt-elige');
  elige.innerHTML = PT.HUEVO_X.map((x, i) => `<button type="button" style="left:${x - 70}px;top:${PT.HUEVO_Y - 80}px" aria-label="${tr('Huevo {n}', { n: i + 1 })}" aria-pressed="false"></button>`).join('');
  elige.querySelectorAll('button').forEach((b, i) => { b.onclick = () => PT.botones.eligeHuevo(i); });
  PT.pantallas.trasSimular(PT.casos.simula());
  PT.pantallas.pinta();
  const tic = () => {
    const fase = PT.casos.partida.fase, pasa = PT.casos.simula();
    PT.pantallas.trasSimular(pasa);
    if (fase !== PT.casos.partida.fase) PT.pantallas.pinta();
    else PT.pantallas.refresca();
  };
  setInterval(tic, PETS.tiempo.cadaSegundos * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tic(); });
  const carga = document.getElementById('carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core (ADR 091) espera a esto para irse
  requestAnimationFrame(PT.lienzo.fotograma);
};
PT.arranca();
