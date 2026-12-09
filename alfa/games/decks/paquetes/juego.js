// Fans Of · paquete games/decks/paquetes/juego.js (construir, ADR 276): 73 archivos; la tabla de líneas va en games/decks/paquetes/juego.js.lineas.json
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
// Fans Of · Facción Microblizz (solo rival): sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.enemyCards, {
    becario: { name: 'Becario' },
    starbot: { name: 'StarBot' },
    fallen: { name: 'FallenHero' },
    cajabotin: { name: 'CajaBotín' },
    soportebot: { name: 'SoporteBot' },
    parchebot: { name: 'Parche Día 1' },
    // v0.9.15: hechizos de las empresas (los usa la CPU)
    sp_despido: { name: "Despido fulminante" },
});
Object.assign(TYPES, {
  becario:  { top: 34, foot: '#5b6578' },
  starbot:  { top: 44, foot: null, hover: true, jet: true },
  fallen:   { top: 52, foot: '#5b6787' },
  cajabotin:  { top: 40, foot: '#5b6578' },
  soportebot: { top: 46, foot: null, hover: true, jet: true },
  parchebot:  { top: 56, foot: '#5b6578' },
  survivalbot: { top: 80, foot: '#20102c' },
});
Object.assign(ROLES, {
  becario: 'swarm', starbot: 'ranged', fallen: 'buster', cajabotin: 'tank', soportebot: 'support', parchebot: 'tank', survivalbot: 'tank',
  sp_despido: 'spell',
});
// Microblizz: solo rival (no tiene líder: su jefe es SurvivalBot, encima de la sede)
FACTIONS.microblizz = { name: 'Microblizz', pname: 'Despidos rentables', leader: null, units: ['becario', 'starbot', 'fallen', 'cajabotin', 'soportebot', 'parchebot'], skin: 'e', base: 'SURVIVALBOT', passive: 'DESPIDOS RENTABLES', kind: 'enemy', end: 'la Sede de Microblizz' };

;
// Fans Of · Facción Phony (solo rival): sus cartas, tamaños, roles y datos (las cifras de sus unidades las pone cada juego). Se añaden a los objetos de serie/config.js, que fija el orden de las claves.
'use strict';
Object.assign(CFG.enemyCards, {
    // Phony (v0.9.13)
    descargabot: { name: 'Descarga99' },
    licenciabot: { name: 'LicenciaBot' },
    plusbot: { name: 'PayPlus' },
    cobradlc: { name: 'CobraDLC' },
    servidorbot: { name: 'Servidor Caído' },
    remasterbot: { name: 'Remaster 70 €' },
    sp_cobro: { name: "Cobro automático" },
});
Object.assign(TYPES, {
  descargabot: { top: 40, foot: '#94a3b8' }, licenciabot: { top: 45, foot: '#172554' }, plusbot: { top: 40, foot: null, hover: true, jet: true },
  cobradlc:    { top: 50, foot: '#334155' }, servidorbot: { top: 64, foot: '#111827' }, remasterbot: { top: 60, foot: '#4b5563' },
});
Object.assign(ROLES, {
  descargabot: 'swarm', licenciabot: 'ranged', plusbot: 'support', cobradlc: 'buster', servidorbot: 'tank', remasterbot: 'tank',
  sp_cobro: 'spell',
});
// v0.9.13: Phony y su PayStation, la empresa rival de la campaña 2 (quitó los discos para ahorrar millones)
FACTIONS.phony = { name: 'Phony', pname: 'Suscripción', leader: null, units: ['descargabot', 'licenciabot', 'plusbot', 'cobradlc', 'servidorbot', 'remasterbot'], skin: 'y', base: 'PAYSTATION', passive: 'SUSCRIPCIÓN OBLIGATORIA', kind: 'enemy', end: 'la Sede de Phony' };

;
// Fans Of · Lo que se calcula cuando ya están todas las cartas puestas: el gashapón de cada facción y los hechizos de las empresas
'use strict';
const GACHA_CARDS = {"animales": ["huron", "sp_bellotas", "sp_botiquin", "sp_pulgas"], "nomuertos": ["sombra", "sp_lapidas", "sp_formol", "sp_eternas", "sp_crunch"], "streamers": ["hater", "sp_donaciones", "sp_merienda", "sp_baneo"], "heroes": ["arpia", "sp_rayo", "sp_ambrosia", "sp_nerfeo"], "ciber": ["dron", "sp_orbital", "sp_nanobots", "sp_update"], "memes": ["clickbait", "sp_gatos", "sp_likes", "sp_confusion"], "gamer": ["campero", "sp_critico", "sp_energetica", "sp_ping", "sp_review"], "olvidados": ["espia", "sp_cartuchos", "sp_parchefan", "sp_cancelado"], "pop": ["paparazzi", "sp_taquilla", "sp_maquillaje", "sp_remake"]};
for (const f in GACHA_CARDS) FACTIONS[f].gacha = GACHA_CARDS[f];
FACTIONS.microblizz.spells = ['sp_despido']; FACTIONS.phony.spells = ['sp_cobro'];   // v0.9.15: hechizos de las empresas

;
// Fans Of · Arte (base): las ayudas de dibujo y los objetos vacíos ART y BOX, que rellenan los archivos de cada facción
'use strict';
/* =========================================================
   ART: every character and building is drawn in code
   (origin = ground point under the feet, up is negative y)
   ========================================================= */
function shape(c, build, fill, lw = 2.2) {
  c.beginPath(); build(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); }
}
const el = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
const rr = (x, y, w, h, r) => c => rrPath(c, x, y, w, h, r);
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
function line(c, p, color, lw) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); }
function dot(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }
function heartPath(c, x, y, s) { c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.7, y - s * 0.1, x - s * 0.8, y - s * 1.4, x, y - s * 0.45); c.bezierCurveTo(x + s * 0.8, y - s * 1.4, x + s * 1.7, y - s * 0.1, x, y + s * 0.9); c.closePath(); }
function txt(c, s, x, y, size, color) { c.fillStyle = color; c.font = size + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr(s), x, y); }
function starPath(c, x, y, r1, r2, n = 5) { c.moveTo(x, y - r1); for (let i = 1; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }

// v0.9.15: fondo redondo de los iconos de hechizo: naranja (daño), verde (cura) o morado (loco)
function otxt(c, t, x, y, size, color) { c.font = size + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.32); c.strokeStyle = OL; c.strokeText(tr(t), x, y); c.fillStyle = color; c.fillText(tr(t), x, y); }
function spBg(c, k) { const C = { d: ['#ffd08a', '#ff7a1a'], h: ['#d6ffc2', '#3fa62a'], c: ['#f0c8ff', '#8b3dff'] }[k]; const g = c.createRadialGradient(-5, -29, 3, 0, -22, 23); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); c.beginPath(); c.arc(0, -22, 21, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.arc(0, -22, 17.5, Math.PI * 1.1, Math.PI * 1.5); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(); }
const ART = {};
const BOX = {};

;
// Fans Of · Arte: los dibujos de Animales (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  /* ---------- v0.9.15: mata-sanadores del gashapón de cartas (uno por facción) ---------- */
  huron(c) {
    shape(c, c => { c.moveTo(-5, -9); c.bezierCurveTo(-21, -7, -27, -20, -20, -29); c.bezierCurveTo(-17, -24, -12, -18, -3, -15); c.closePath(); }, '#9a6634');
    shape(c, c => { c.moveTo(-20, -29); c.bezierCurveTo(-24, -32, -26, -27, -23, -24); c.quadraticCurveTo(-21, -27, -20, -29); c.closePath(); }, '#2b1622', 1.4);
    line(c, [-9, -4, 10, -41], OL, 4.4); line(c, [-9, -4, 10, -41], '#e5e7eb', 2.2);
    line(c, [6, -33, 11, -44], OL, 4); line(c, [6, -33, 11, -44], '#7b2cbf', 2.2); line(c, [3, -32, 9, -35], OL, 2.2);
    shape(c, el(0, -12, 11, 12), '#9a6634');
    shape(c, el(0, -10, 6.5, 8), '#f3dfc0', 0);
    shape(c, el(-11, -14, 3, 4.4, 0.5), '#9a6634', 1.6); shape(c, el(11, -15, 3, 4.4, -0.5), '#9a6634', 1.6);
    shape(c, el(0, -30, 11.5, 9.5), '#9a6634');
    shape(c, el(-8.5, -38, 3.4, 3.4), '#9a6634', 1.6); shape(c, el(8.5, -38, 3.4, 3.4), '#9a6634', 1.6);
    shape(c, el(-8.5, -38, 1.6, 1.6), '#f3b8c8', 0); shape(c, el(8.5, -38, 1.6, 1.6), '#f3b8c8', 0);
    shape(c, el(0, -26.5, 6.4, 4.2), '#f3dfc0', 0);
    shape(c, rr(-11.6, -33.4, 23.2, 6, 3), '#2b1622', 1.6);
    shape(c, el(-4.6, -30.4, 2.6, 1.4), '#fff', 0); shape(c, el(4.6, -30.4, 2.6, 1.4), '#fff', 0);
    dot(c, -4, -30.3, 1, OL); dot(c, 5.2, -30.3, 1, OL);
    line(c, [-7.6, -32.6, -2, -31.2], OL, 1.2); line(c, [2, -31.2, 7.6, -32.6], OL, 1.2);
    shape(c, el(0, -26.6, 1.7, 1.2), '#2b1622', 0);
    shape(c, rr(-11, -37.4, 22, 3.4, 1.4), '#e63946', 1.4);
    shape(c, c => { c.moveTo(-11, -36.4); c.quadraticCurveTo(-17, -39, -20, -35); c.quadraticCurveTo(-16, -36, -11, -34.4); c.closePath(); }, '#e63946', 1.3);
    shape(c, c => { c.moveTo(-11, -35.4); c.quadraticCurveTo(-16, -33, -18, -29); c.quadraticCurveTo(-14, -32, -11, -34); c.closePath(); }, '#e63946', 1.3);
  },
  /* ---------- v0.9.15: hechizos del gashapón de cartas (icono de cada carta) ---------- */
  sp_bellotas(c) { spBg(c, 'd'); for (const [x, y, r] of [[-6, -32, 6], [2, -35, 7.5], [9, -31, 5.6]]) shape(c, el(x, y, r, r * 0.8), '#f5f3ff', 1.8); shape(c, rr(-11, -33, 25, 6, 3), '#f5f3ff', 0); for (const [x, y] of [[-8, -16], [2, -11], [10, -19]]) { shape(c, el(x, y + 1.5, 3.8, 4.4), '#9a6a33', 1.4); shape(c, el(x, y - 2.2, 4.6, 2.2), '#5b3a1c', 1.4); line(c, [x, y - 4.6, x + 1, y - 6.6], OL, 1.2); } },
  sp_botiquin(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-5, -33); c.quadraticCurveTo(-5, -38, 0, -38); c.quadraticCurveTo(5, -38, 5, -33); }, null, 2.6); line(c, [-5, -33, -5, -30], OL, 2.6); line(c, [5, -33, 5, -30], OL, 2.6); shape(c, rr(-15, -31, 30, 21, 4), '#fff6ea', 2.2); shape(c, poly(-2.6, -28, 2.6, -28, 2.6, -23, 7.6, -23, 7.6, -18, 2.6, -18, 2.6, -13, -2.6, -13, -2.6, -18, -7.6, -18, -7.6, -23, -2.6, -23), '#2f9e3a', 1.4); shape(c, c => { c.moveTo(9, -31); c.quadraticCurveTo(17, -38, 18, -30); c.quadraticCurveTo(14, -29, 9, -31); c.closePath(); }, '#7be04a', 1.3); },
  sp_pulgas(c) { spBg(c, 'c'); for (const [x, y, s] of [[-5, -20, 1], [8, -30, 0.7]]) { c.save(); c.translate(x, y); c.scale(s, s); for (const a of [-1, 0, 1]) { line(c, [a * 3, 4, a * 7 - 2, 11], OL, 1.6); } shape(c, el(0, 0, 8, 6.4), '#8b5530', 2); shape(c, el(-6, -5, 4.6, 4), '#a86b3c', 1.8); shape(c, el(-7.4, -6, 1.6, 1.8), '#fff', 0.8); dot(c, -7.6, -5.8, 0.8, OL); line(c, [-9, -8, -12, -13], OL, 1.2); line(c, [-7, -9, -8, -14], OL, 1.2); c.restore(); } line(c, [-14, -34, -10, -38], '#fff6ea', 1.6); line(c, [-16, -29, -11, -30], '#fff6ea', 1.6); },
  squirrel(c) {
    shape(c, c => { c.moveTo(3, -8); c.bezierCurveTo(20, -6, 27, -24, 19, -36); c.bezierCurveTo(13, -45, 1, -44, 1, -36); c.bezierCurveTo(1, -30, 8, -29, 11, -31); c.bezierCurveTo(14, -24, 11, -15, 1, -15); c.closePath(); }, '#c45a22');
    c.beginPath(); c.moveTo(8, -12); c.bezierCurveTo(19, -13, 21, -27, 15, -35); c.strokeStyle = '#f0a065'; c.lineWidth = 2.6; c.stroke();
    shape(c, el(0, -9, 9.5, 9), '#b14d1c');
    shape(c, el(0, -7.5, 5.6, 6), '#f6d7a7', 0);
    shape(c, el(0, -10.5, 3.4, 3.6), '#9a6a33', 1.5);
    shape(c, el(0, -13.4, 4, 1.9), '#5b3a1c', 1.5);
    shape(c, el(-4.6, -10.5, 2.4, 2.1), '#b14d1c', 1.4);
    shape(c, el(4.6, -10.5, 2.4, 2.1), '#b14d1c', 1.4);
    shape(c, poly(-8, -25, -9.5, -35.5, -2.5, -29), '#b14d1c', 2);
    shape(c, poly(8, -25, 9.5, -35.5, 2.5, -29), '#b14d1c', 2);
    shape(c, poly(-7.4, -27.2, -8.3, -32.6, -4.4, -28.9), '#ff9bb0', 0);
    shape(c, poly(7.4, -27.2, 8.3, -32.6, 4.4, -28.9), '#ff9bb0', 0);
    shape(c, el(0, -21.5, 10, 9.2), '#b14d1c');
    shape(c, el(0, -17.8, 6.2, 4.3), '#f6d7a7', 0);
    shape(c, el(-3.9, -23, 4.1, 4.3), '#fff', 1.5);
    shape(c, el(4.3, -23.6, 3.1, 3.3), '#fff', 1.5);
    dot(c, -2.6, -22.1, 1.7, OL); dot(c, 5.2, -24.7, 1.15, OL); dot(c, -2.1, -22.7, 0.55, '#fff');
    shape(c, el(0, -19.4, 1.8, 1.25), '#3a1a12', 0);
    shape(c, rr(-1.9, -17.9, 3.8, 3.6, 0.9), '#fff', 1.1);
    line(c, [0, -17.9, 0, -14.4], OL, 0.8);
    shape(c, el(-7.2, -18.6, 2.1, 1.2), 'rgba(255,110,140,.5)', 0);
    shape(c, el(7.2, -18.6, 2.1, 1.2), 'rgba(255,110,140,.5)', 0);
  },
  fox(c) {
    shape(c, c => { c.moveTo(-3, -6); c.bezierCurveTo(-20, -4, -28, -18, -22, -32); c.bezierCurveTo(-18, -40, -9, -38, -10, -30); c.bezierCurveTo(-11, -22, -6, -16, -2, -14); c.closePath(); }, '#e8702a');
    shape(c, c => { c.moveTo(-22, -32); c.bezierCurveTo(-18, -40, -9, -38, -10, -30); c.bezierCurveTo(-14, -28.5, -19, -28.5, -22, -32); c.closePath(); }, '#fff4e6', 1.5);
    shape(c, el(0, -10, 10, 10), '#e8702a');
    shape(c, el(0, -8.5, 6, 7), '#fff4e6', 0);
    shape(c, el(-7, -11.5, 2.6, 3.4, 0.35), '#c9561c', 1.4);
    shape(c, el(7, -11.5, 2.6, 3.4, -0.35), '#c9561c', 1.4);
    shape(c, poly(-10, -29, -12.5, -45, -2, -35), '#e8702a', 2);
    shape(c, poly(10, -29, 12.5, -45, 2, -35), '#e8702a', 2);
    shape(c, poly(-11.4, -40.2, -12.5, -45, -8.4, -41.6), '#2b1622', 0);
    shape(c, poly(11.4, -40.2, 12.5, -45, 8.4, -41.6), '#2b1622', 0);
    shape(c, c => { c.moveTo(-12, -27); c.quadraticCurveTo(-13, -38, 0, -38.5); c.quadraticCurveTo(13, -38, 12, -27); c.lineTo(15.5, -21); c.lineTo(9, -20.5); c.quadraticCurveTo(0, -15, -9, -20.5); c.lineTo(-15.5, -21); c.closePath(); }, '#e8702a');
    shape(c, c => { c.moveTo(-8.5, -21.5); c.quadraticCurveTo(0, -30, 8.5, -21.5); c.quadraticCurveTo(0, -16.2, -8.5, -21.5); c.closePath(); }, '#fff4e6', 0);
    shape(c, poly(11, -29.5, 19.5, -33.5, 18, -27.8), '#6a22a8', 1.4);
    shape(c, poly(11, -27.6, 19, -25, 15.8, -22.8), '#6a22a8', 1.4);
    shape(c, rr(-12.6, -31.6, 25.2, 6.6, 3.2), '#7b2cbf', 1.8);
    shape(c, el(-5, -28.3, 3, 1.7), '#fff', 0); shape(c, el(5, -28.3, 3, 1.7), '#fff', 0);
    dot(c, -4, -28.1, 1.2, OL); dot(c, 6, -28.1, 1.2, OL);
    line(c, [-8, -29.5, -2, -29.7], OL, 1.3); line(c, [2, -29.7, 8, -29.5], OL, 1.3);
    shape(c, el(0, -23.6, 1.9, 1.35), '#2b1622', 0);
    c.beginPath(); c.moveTo(-3, -20.6); c.quadraticCurveTo(1, -18.8, 4.2, -21.8); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
  },
  bunny(c) {
    shape(c, c => { c.moveTo(-12, -30); c.lineTo(12, -30); c.lineTo(20, -3); c.quadraticCurveTo(0, 1.5, -20, -3); c.closePath(); }, '#ff7a1a');
    c.save(); c.translate(15, -19); c.rotate(0.5);
    shape(c, c => { c.moveTo(-1, -27); c.quadraticCurveTo(-8, -39, -3, -41); c.quadraticCurveTo(0, -33, 1, -28); c.closePath(); }, '#5cc23a', 1.5);
    shape(c, c => { c.moveTo(1, -27); c.quadraticCurveTo(7, -37, 3, -40); c.quadraticCurveTo(-1, -33, -1, -28); c.closePath(); }, '#47a82f', 1.5);
    shape(c, c => { c.moveTo(-6.5, -26); c.quadraticCurveTo(0, -30, 6.5, -26); c.lineTo(1.3, 2); c.quadraticCurveTo(0, 4, -1.3, 2); c.closePath(); }, '#ff8a1f');
    line(c, [-4.5, -18, -1, -17.2], '#c45a12', 1.2); line(c, [1, -11, 3.4, -11.6], '#c45a12', 1.2); line(c, [-3, -5, -0.6, -4.6], '#c45a12', 1.2);
    c.restore();
    shape(c, el(0, -14, 13.5, 13), '#f7f3ff');
    shape(c, el(0, -12, 8, 8.5), '#ffe0ee', 0);
    shape(c, el(-12, -16, 3.4, 4.6, 0.5), '#f7f3ff', 1.8);
    shape(c, el(13, -18.5, 3.8, 4.6, -0.5), '#f7f3ff', 1.8);
    shape(c, el(-6.5, -57, 4.8, 13, -0.12), '#f7f3ff');
    shape(c, el(-6.6, -56, 2.2, 9, -0.12), '#ffb3cf', 0);
    shape(c, el(7.2, -51.5, 4.6, 8, 0.25), '#f7f3ff');
    shape(c, el(14.6, -59.5, 4.2, 8, 1.15), '#f7f3ff');
    shape(c, el(14.6, -59.5, 1.8, 5.2, 1.15), '#ffb3cf', 0);
    shape(c, el(7.2, -51.5, 2, 5, 0.25), '#ffb3cf', 0);
    shape(c, el(0, -35, 14.5, 13.5), '#f7f3ff');
    c.save(); c.translate(-2, -48); c.rotate(-0.22);
    shape(c, poly(-7, 1, -7, -5, -3.5, -2, 0, -7, 3.5, -2, 7, -5, 7, 1), '#ffcb3d', 1.6);
    dot(c, 0, -1, 1.1, '#ff4b5c');
    c.restore();
    shape(c, el(-6, -36, 5, 5.2), '#fff', 1.6);
    c.beginPath(); for (let a = 0; a < 4.2 * Math.PI; a += 0.25) { const q = 0.33 * a; c.lineTo(-6 + Math.cos(a) * q, -36 + Math.sin(a) * q); } c.strokeStyle = '#8a2bff'; c.lineWidth = 1.2; c.stroke();
    shape(c, el(6.5, -37, 5.8, 6.2), '#fff', 1.6);
    dot(c, 7.8, -36.2, 1.6, OL);
    shape(c, c => { c.moveTo(-7.5, -29); c.quadraticCurveTo(0, -20.5, 7.5, -29); c.quadraticCurveTo(0, -26.8, -7.5, -29); c.closePath(); }, '#5a1530', 1.5);
    shape(c, rr(-2.7, -28.4, 2.5, 3.2, 0.6), '#fff', 1);
    shape(c, rr(0.2, -28.4, 2.5, 3.2, 0.6), '#fff', 1);
    shape(c, poly(-1.6, -31.6, 1.6, -31.6, 0, -30), '#ff7aa8', 1);
    shape(c, el(-10, -29.5, 2.4, 1.4), 'rgba(255,110,160,.5)', 0);
    shape(c, el(10.5, -30, 2.4, 1.4), 'rgba(255,110,160,.5)', 0);
  },
  beaver(c) {
    shape(c, el(-12, -5, 9, 4.6, -0.35), '#6b4a2e');
    c.save(); c.beginPath(); c.ellipse(-12, -5, 9, 4.6, -0.35, 0, Math.PI * 2); c.clip();
    c.strokeStyle = '#4e3420'; c.lineWidth = 0.8; c.beginPath();
    for (let i = -3; i <= 3; i++) { c.moveTo(-18 + i * 3, -11); c.lineTo(-8 + i * 3, 1); c.moveTo(-18 + i * 3, 1); c.lineTo(-8 + i * 3, -11); }
    c.stroke(); c.restore();
    shape(c, el(0, -10, 10, 10), '#8a5a33');
    shape(c, el(0, -8, 6, 6.5), '#c79a6b', 0);
    for (const dx of [-3.6, 0, 3.6]) shape(c, rr(dx - 1.7, -18, 3.4, 11, 1), '#e2463b', 1.2);
    shape(c, rr(-6, -14, 12, 2.4, 0.8), '#f1e3c6', 1);
    c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(0.5, -21, 3, -22.5); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, el(-8.5, -11.5, 2.6, 2.4), '#8a5a33', 1.4); shape(c, el(8.5, -11.5, 2.6, 2.4), '#8a5a33', 1.4);
    shape(c, el(-7, -31, 2.8, 2.8), '#8a5a33', 1.6); shape(c, el(7, -31, 2.8, 2.8), '#8a5a33', 1.6);
    shape(c, el(0, -25, 9.2, 8.6), '#8a5a33');
    shape(c, el(0, -21.5, 5.8, 3.9), '#c79a6b', 0);
    shape(c, el(-3.6, -26.6, 2.7, 2.9), '#fff', 1.3); shape(c, el(3.6, -26.6, 2.7, 2.9), '#fff', 1.3);
    dot(c, -3.2, -26.2, 1.2, OL); dot(c, 4, -26.2, 1.2, OL);
    shape(c, el(0, -23.4, 2.1, 1.4), '#3a1a12', 0);
    shape(c, rr(-2.7, -21, 5.4, 5.2, 1), '#fff7d6', 1.2); line(c, [0, -21, 0, -15.8], OL, 0.8);
    shape(c, c => { c.moveTo(-8.6, -30.5); c.quadraticCurveTo(-8.6, -38.6, 0, -39); c.quadraticCurveTo(8.6, -38.6, 8.6, -30.5); c.closePath(); }, '#ffcb3d', 1.8);
    line(c, [0, -38.4, 0, -31.6], '#f2a81f', 1.8);
    shape(c, rr(-11, -31.6, 22, 2.8, 1.2), '#f2a81f', 1.4);
  },
  meercat(c) {
    shape(c, c => { c.moveTo(-3, -25); c.quadraticCurveTo(-17, -36, -21, -22); c.quadraticCurveTo(-15, -23, -13, -17); c.quadraticCurveTo(-9, -21, -3, -19); c.closePath(); }, '#ffffff', 1.6);
    shape(c, c => { c.moveTo(3, -25); c.quadraticCurveTo(17, -36, 21, -22); c.quadraticCurveTo(15, -23, 13, -17); c.quadraticCurveTo(9, -21, 3, -19); c.closePath(); }, '#ffffff', 1.6);
    line(c, [-15, -28, -11, -22.5], '#d6def0', 1); line(c, [15, -28, 11, -22.5], '#d6def0', 1);
    c.beginPath(); c.moveTo(4, -3); c.quadraticCurveTo(12, -2, 13, -9); c.strokeStyle = OL; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = '#c99d66'; c.lineWidth = 2.4; c.stroke();
    line(c, [10, -2, 12.5, -34], OL, 3.6); line(c, [10, -2, 12.5, -34], '#ffcb3d', 1.8);
    shape(c, el(12.8, -36.5, 3.4, 3.4), '#7be04a', 1.4);
    line(c, [11.3, -36.5, 14.3, -36.5], '#fff', 1); line(c, [12.8, -38, 12.8, -35], '#fff', 1);
    shape(c, el(0, -11.5, 7.4, 11.5), '#d9b07a');
    shape(c, el(0, -10.5, 4.4, 8.4), '#f3dcb2', 0);
    c.fillStyle = '#ff4b5c'; c.fillRect(-0.9, -14, 1.8, 5.6); c.fillRect(-2.8, -12.1, 5.6, 1.8);
    shape(c, el(-6, -17, 2.2, 4, 0.3), '#d9b07a', 1.3); shape(c, el(9.6, -17, 2.4, 2.6), '#d9b07a', 1.3);
    shape(c, el(-6.8, -30.5, 2, 2.4), '#5b3a26', 1.2); shape(c, el(6.8, -30.5, 2, 2.4), '#5b3a26', 1.2);
    shape(c, el(0, -28.5, 7.6, 7.2), '#d9b07a');
    shape(c, el(0, -24.6, 4.2, 3), '#ecca95', 0);
    shape(c, el(-3.3, -29.2, 2.6, 2.2, -0.35), '#5b3a26', 0); shape(c, el(3.3, -29.2, 2.6, 2.2, 0.35), '#5b3a26', 0);
    dot(c, -3.1, -29.2, 1.25, '#fff'); dot(c, 3.1, -29.2, 1.25, '#fff'); dot(c, -2.9, -29, 0.6, OL); dot(c, 3.3, -29, 0.6, OL);
    shape(c, el(0, -25.2, 1.6, 1.1), '#2b1622', 0);
    c.beginPath(); c.arc(0, -23.4, 1.6, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    shape(c, rr(-4.6, -37.6, 9.2, 4.2, 1.2), '#ffffff', 1.4);
    c.fillStyle = '#ff4b5c'; c.fillRect(-0.7, -37, 1.4, 3); c.fillRect(-1.5, -36.2, 3, 1.4);
    c.beginPath(); c.ellipse(0, -42, 6.5, 1.9, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.6; c.stroke();
  },
  junkcoon(c) {
    const tail = c => { c.moveTo(4, -7); c.bezierCurveTo(16, -5, 25, -14, 22, -27); c.bezierCurveTo(20, -32, 14, -31, 14.5, -26); c.bezierCurveTo(16, -19, 11, -13, 3, -13.5); c.closePath(); };
    shape(c, tail, '#8d8f99', 0);
    c.save(); c.beginPath(); tail(c); c.clip(); c.strokeStyle = '#3b3d47'; c.lineWidth = 2.6;
    for (const [a, b, x2, y2] of [[9, -15, 15, -6], [15, -18, 23, -14], [16, -23, 24, -22], [14, -28, 22, -31]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(x2, y2); c.stroke(); }
    c.restore(); shape(c, tail, null, 2.2);
    shape(c, el(0, -10.5, 10.5, 10), '#8d8f99');
    shape(c, el(0, -9, 6.4, 6.8), '#c9cbd3', 0);
    shape(c, c => { c.moveTo(-15, -6); c.quadraticCurveTo(-19, -14, -13, -19); c.lineTo(-11, -21); c.lineTo(-9, -19); c.quadraticCurveTo(-4, -14, -8, -6); c.quadraticCurveTo(-11.5, -4, -15, -6); c.closePath(); }, '#2a2e3a');
    line(c, [-12.8, -20.3, -9.8, -20.3], '#ffcb3d', 1.8);
    c.beginPath(); c.moveTo(-11, -21.5); c.quadraticCurveTo(-12, -25, -9, -26.5); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
    shape(c, el(-12.4, -12.5, 1.6, 2.6, 0.3), 'rgba(255,255,255,.3)', 0);
    shape(c, el(-8.6, -11.5, 2.6, 2.6), '#8d8f99', 1.3); shape(c, el(9.5, -12, 2.6, 2.6), '#8d8f99', 1.3);
    shape(c, poly(-10, -31, -9, -39, -3.5, -34), '#8d8f99', 1.8); shape(c, poly(10, -31, 9, -39, 3.5, -34), '#8d8f99', 1.8);
    shape(c, poly(-8.8, -32.5, -8.4, -36.6, -5.6, -34), '#ff9bb0', 0); shape(c, poly(8.8, -32.5, 8.4, -36.6, 5.6, -34), '#ff9bb0', 0);
    shape(c, el(0, -27, 11, 9.4), '#8d8f99');
    shape(c, el(0, -23.4, 7.2, 5), '#eceef2', 0);
    shape(c, c => { c.moveTo(-11, -29); c.quadraticCurveTo(-6, -33.5, 0, -29.6); c.quadraticCurveTo(6, -33.5, 11, -29); c.quadraticCurveTo(6, -24.6, 0, -27); c.quadraticCurveTo(-6, -24.6, -11, -29); c.closePath(); }, '#2b2d3a', 0);
    shape(c, el(-4.6, -29.2, 2.5, 2.5), '#fff', 1); shape(c, el(4.6, -29.4, 2.9, 3.1), '#fff', 1);
    dot(c, -4, -29, 1.1, OL); dot(c, 5.5, -30, 1.2, OL);
    shape(c, el(0, -24.6, 1.9, 1.3), '#2b1622', 0);
    shape(c, c => { c.moveTo(-5, -21.6); c.quadraticCurveTo(0, -17.4, 5.5, -22.4); c.quadraticCurveTo(0, -20.2, -5, -21.6); c.closePath(); }, '#5a1530', 1.1);
    c.fillStyle = '#fff'; c.fillRect(-1.8, -21.2, 1.6, 1.4); c.fillRect(1.2, -21.4, 1.6, 1.4);
    line(c, [-10.5, -33.6, 10.5, -33.6], '#5b3a26', 1.6);
    shape(c, el(-4, -34, 2.8, 2.6), '#ff9a3c', 1.3); shape(c, el(4, -34, 2.8, 2.6), '#ff9a3c', 1.3);
  },
  mechavaca(c) {
    shape(c, rr(-21, -44, 8, 15, 3), '#b84f86'); shape(c, rr(13, -44, 8, 15, 3), '#b84f86');
    shape(c, poly(-13, -46, -17, -54, -9, -48), '#ff8fc8', 1.6); shape(c, poly(13, -46, 17, -54, 9, -48), '#ff8fc8', 1.6);
    shape(c, rr(-19, -48, 38, 42, 14), '#ff8fc8');
    shape(c, rr(-16, -20, 32, 6, 2), '#ffffff', 1.2);
    shape(c, el(-10, -12, 3.4, 2.4, 0.3), '#2b2d3a', 0); shape(c, el(9, -10, 2.6, 2), '#2b2d3a', 0);
    shape(c, el(-12, -40, 2.2, 3.4, -0.3), 'rgba(255,255,255,.35)', 0);
    shape(c, rr(-28, -36, 10, 17, 4), '#ff8fc8'); shape(c, rr(-27, -21, 8, 5, 1.5), '#3b3d47', 1.4);
    shape(c, rr(18, -36, 10, 17, 4), '#ff8fc8'); shape(c, rr(19, -21, 8, 5, 1.5), '#3b3d47', 1.4);
    shape(c, el(0, -38, 11.5, 8.5), '#9fe3ff', 1.8);
    c.save(); c.beginPath(); c.ellipse(0, -38, 11.5, 8.5, 0, 0, Math.PI * 2); c.clip();
    shape(c, poly(-6, -42, -9.5, -47, -4, -44), '#f3e6cc', 1); shape(c, poly(6, -42, 9.5, -47, 4, -44), '#f3e6cc', 1);
    shape(c, el(0, -37, 7.4, 6.6), '#ffffff', 1.4);
    shape(c, el(-3.8, -39.6, 2.6, 2, 0.4), '#2b2d3a', 0);
    dot(c, -2.6, -37.8, 1.1, OL); dot(c, 2.8, -37.8, 1.1, OL);
    shape(c, el(0, -33.8, 4.6, 2.8), '#ffb3cf', 1.1);
    dot(c, -1.5, -33.8, 0.7, OL); dot(c, 1.5, -33.8, 0.7, OL);
    c.beginPath(); c.arc(0, -37, 8.2, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = '#ff4fa3'; c.lineWidth = 1.6; c.stroke();
    c.restore();
    c.beginPath(); c.ellipse(-5, -41.5, 3, 1.4, -0.4, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
  },
  vaca(c) {
    shape(c, el(0, -9, 9, 9), '#ffffff');
    shape(c, el(-4, -11, 3, 2.4, 0.4), '#2b2d3a', 0); shape(c, el(4.5, -6, 2.4, 2), '#2b2d3a', 0);
    shape(c, rr(8, -13.4, 7.4, 3.4, 1), '#ff4fa3', 1.2);
    shape(c, el(8.6, -11, 2.4, 2.4), '#ffffff', 1.3); shape(c, el(-8.6, -11, 2.4, 2.4), '#ffffff', 1.3);
    shape(c, poly(-5, -27, -8, -33, -2.4, -29), '#f3e6cc', 1.3); shape(c, poly(5, -27, 8, -33, 2.4, -29), '#f3e6cc', 1.3);
    shape(c, el(-10, -24, 3.4, 1.8, 0.3), '#ffffff', 1.3); shape(c, el(10, -24, 3.4, 1.8, -0.3), '#ffffff', 1.3);
    shape(c, el(0, -22, 8.6, 8), '#ffffff');
    shape(c, el(-3.4, -25, 2.8, 2.2, 0.4), '#2b2d3a', 0);
    dot(c, -2.8, -23, 1.2, OL); dot(c, 3, -23, 1.2, OL);
    shape(c, el(0, -18.2, 5.6, 3.4), '#ffb3cf', 1.2); dot(c, -1.8, -18.2, 0.8, OL); dot(c, 1.8, -18.2, 0.8, OL);
    c.beginPath(); c.arc(0, -22, 9.6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ff4fa3'; c.lineWidth = 1.6; c.stroke();
    shape(c, el(-9.2, -21, 1.8, 2.8), '#ff4fa3', 1.2); shape(c, el(9.2, -21, 1.8, 2.8), '#ff4fa3', 1.2);
  },
  p_tower(c) {
    shape(c, c => { c.moveTo(-20, -52); c.lineTo(-20, -2); c.quadraticCurveTo(0, 7, 20, -2); c.lineTo(20, -52); c.closePath(); }, '#8b5530');
    c.strokeStyle = '#6c3f22'; c.lineWidth = 1.6;
    for (const lx of [-13, -6, 1, 8, 15]) { c.beginPath(); c.moveTo(lx, -50); c.quadraticCurveTo(lx + 1.5, -26, lx, -2 + Math.abs(lx) * -0.12); c.stroke(); }
    shape(c, el(-14, -3, 7, 4), '#5aa83a', 1.4); shape(c, el(12, -2, 8, 4), '#5aa83a', 1.4); shape(c, el(-2, 0, 6, 3), '#6cc048', 1.2);
    shape(c, el(0, -52, 22, 8), '#d39a5f');
    c.strokeStyle = '#a8723f'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -52, 15, 5.4, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(0, -52, 8, 2.9, 0, 0, Math.PI * 2); c.stroke();
    c.lineCap = 'round';
    line(c, [0, -54, 0, -64], OL, 5); line(c, [0, -64, -6.5, -72], OL, 5); line(c, [0, -64, 6.5, -72], OL, 5);
    line(c, [0, -54, 0, -64], '#a0683a', 2.8); line(c, [0, -64, -6.5, -72], '#a0683a', 2.8); line(c, [0, -64, 6.5, -72], '#a0683a', 2.8);
    c.beginPath(); c.moveTo(-6.5, -72); c.quadraticCurveTo(0, -65, 6.5, -72); c.strokeStyle = '#ff4b5c'; c.lineWidth = 1.5; c.stroke();
    shape(c, el(0, -67.5, 2.6, 2.6), '#9a6a33', 1.2);
    line(c, [15, -54, 15, -85], OL, 3.4); line(c, [15, -54, 15, -85], '#e8d2b0', 1.6);
    shape(c, poly(15, -85, 29, -80.5, 15, -75), '#ff7a1a', 1.6);
  },
  p_base(c) {
    shape(c, el(-40, -6, 12, 7, 0.3), '#6e4226'); shape(c, el(40, -6, 12, 7, -0.3), '#6e4226');
    shape(c, el(-20, 1, 10, 5), '#6e4226'); shape(c, el(22, 1, 10, 5), '#6e4226');
    shape(c, c => { c.moveTo(-44, -66); c.lineTo(-46, -6); c.quadraticCurveTo(0, 10, 46, -6); c.lineTo(44, -66); c.closePath(); }, '#7d4a28');
    c.strokeStyle = '#5e351c'; c.lineWidth = 1.8;
    for (const lx of [-38, -30, -20, 20, 31, 39]) { c.beginPath(); c.moveTo(lx, -62); c.quadraticCurveTo(lx + 2, -34, lx, -6); c.stroke(); }
    shape(c, el(0, -66, 45, 13), '#d7a066');
    c.strokeStyle = '#a6703c'; c.lineWidth = 1.2; for (const q of [34, 22, 10]) { c.beginPath(); c.ellipse(0, -66, q, q * 0.29, 0, 0, Math.PI * 2); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); shape(c, el(Math.cos(a) * -42, -66 + Math.sin(a) * 11, 6, 3.6), '#5aa83a', 1.2); }
    shape(c, c => { c.moveTo(-15, -3); c.lineTo(-15, -24); c.arc(0, -24, 15, Math.PI, 0); c.lineTo(15, -3); c.quadraticCurveTo(0, 1, -15, -3); c.closePath(); }, '#d7a066');
    shape(c, c => { c.moveTo(-10.5, -2.5); c.lineTo(-10.5, -24); c.arc(0, -24, 10.5, Math.PI, 0); c.lineTo(10.5, -2.5); c.closePath(); }, '#3a1d10', 1.4);
    dot(c, 6, -13, 1.6, '#ffcb3d');
    for (const wx of [-28, 28]) { shape(c, el(wx, -40, 7.5, 7.5), '#ffd36b'); line(c, [wx - 7, -40, wx + 7, -40], OL, 1.4); line(c, [wx, -47, wx, -33], OL, 1.4); }
    line(c, [30, -66, 30, -106], OL, 3.6); line(c, [30, -66, 30, -106], '#e8d2b0', 1.8);
    shape(c, c => { c.moveTo(30, -106); c.lineTo(54, -100); c.lineTo(47, -93); c.lineTo(54, -86); c.lineTo(30, -84); c.closePath(); }, '#ff7a1a');
    shape(c, el(37.5, -96, 2, 5, -0.2), '#fff', 1.1); shape(c, el(42.5, -96, 2, 5, 0.2), '#fff', 1.1);
  },
  p_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#6e4226');
    shape(c, c => { c.moveTo(-18, -4); c.lineTo(-18, -14); c.lineTo(-12, -18); c.lineTo(-7, -12); c.lineTo(-2, -20); c.lineTo(4, -13); c.lineTo(9, -17); c.lineTo(18, -10); c.lineTo(18, -4); c.quadraticCurveTo(0, 4, -18, -4); c.closePath(); }, '#8b5530');
    shape(c, rr(-26, -8, 16, 6, 3), '#a0683a', 1.6); shape(c, el(-26, -5, 2.4, 3), '#d39a5f', 1.2);
    shape(c, rr(9, -6, 18, 6, 3), '#a0683a', 1.6); shape(c, el(27, -3, 2.4, 3), '#d39a5f', 1.2);
    shape(c, poly(-4, 4, 10, 1, 4, 7), '#ff7a1a', 1.4);
  },
});

;
// Fans Of · Arte: los dibujos de No muertos (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  sombra(c) {
    shape(c, c => { c.moveTo(-14, -8); c.quadraticCurveTo(-17, -26, -12, -38); c.quadraticCurveTo(0, -50, 12, -38); c.quadraticCurveTo(17, -26, 14, -8); c.lineTo(9, -2); c.lineTo(5, -7); c.lineTo(0, 0); c.lineTo(-5, -7); c.lineTo(-9, -2); c.closePath(); }, '#3b1d5c');
    shape(c, c => { c.moveTo(-9, -12); c.quadraticCurveTo(-11, -26, -8, -34); c.quadraticCurveTo(0, -42, 8, -34); c.quadraticCurveTo(11, -26, 9, -12); c.quadraticCurveTo(0, -8, -9, -12); c.closePath(); }, '#24103a', 0);
    shape(c, c => { c.moveTo(-9, -24); c.quadraticCurveTo(0, -42, 9, -24); c.quadraticCurveTo(0, -20, -9, -24); c.closePath(); }, '#0e0618', 1.6);
    shape(c, el(-3.6, -28, 2.2, 1.5, 0.2), '#7dffb8', 0); shape(c, el(3.6, -28, 2.2, 1.5, -0.2), '#7dffb8', 0);
    c.globalAlpha = 0.35; dot(c, -3.6, -28, 4.2, '#7dffb8'); dot(c, 3.6, -28, 4.2, '#7dffb8'); c.globalAlpha = 1;
    for (const sx of [-1, 1]) {
      c.save(); c.translate(sx * 13, -20); c.scale(sx, 1);
      shape(c, c => { c.moveTo(0, -3); c.quadraticCurveTo(7, -2, 8, 5); c.lineTo(5, 3); c.lineTo(4.4, 7); c.lineTo(2, 3.6); c.lineTo(0, 6); c.closePath(); }, '#3b1d5c', 1.6);
      line(c, [5, 3, 9, 8], '#d9c8ff', 1.4); line(c, [2.4, 4, 4, 9], '#d9c8ff', 1.4);
      c.restore();
    }
  },
  sp_lapidas(c) { spBg(c, 'd'); shape(c, c => { c.moveTo(-11, -9); c.lineTo(-11, -28); c.quadraticCurveTo(-11, -40, 0, -40); c.quadraticCurveTo(11, -40, 11, -28); c.lineTo(11, -9); c.closePath(); }, '#b9bfcc', 2.2); otxt(c, 'RIP', 0, -26, 9, OL); line(c, [3, -38, 1, -33, 5, -30], OL, 1.2); shape(c, rr(-14, -11, 28, 4, 1.6), '#6b7280', 1.6); line(c, [-16, -38, -13, -42], '#fff6ea', 1.6); line(c, [15, -40, 13, -44], '#fff6ea', 1.6); },
  sp_formol(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-4, -38); c.lineTo(4, -38); c.lineTo(4, -30); c.quadraticCurveTo(13, -26, 12, -17); c.quadraticCurveTo(11, -8, 0, -8); c.quadraticCurveTo(-11, -8, -12, -17); c.quadraticCurveTo(-13, -26, -4, -30); c.closePath(); }, '#e5fff1', 2.2); shape(c, c => { c.moveTo(-11.6, -19); c.quadraticCurveTo(0, -23, 11.6, -19); c.quadraticCurveTo(11, -9, 0, -9); c.quadraticCurveTo(-11, -9, -11.6, -19); c.closePath(); }, '#7dffb8', 0); shape(c, rr(-5, -43, 10, 6, 1.6), '#a86b3c', 1.6); for (const [x, y, r] of [[-4, -15, 1.8], [3, -18, 1.3], [5, -13, 1]]) shape(c, el(x, y, r, r), '#e5fff1', 0.8); },
  sp_eternas(c) { spBg(c, 'c'); shape(c, el(0, -23, 14, 14), '#fff6ea', 2.4); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(c, [Math.cos(a) * 11, -23 + Math.sin(a) * 11, Math.cos(a) * 12.6, -23 + Math.sin(a) * 12.6], OL, 1.2); } line(c, [0, -23, -1, -32], OL, 2); line(c, [0, -23, 6, -21], OL, 2); dot(c, 0, -23, 1.6, '#7d5fff'); otxt(c, 'Zz', 12, -38, 9, '#fff6ea'); },
  sp_crunch(c) { spBg(c, 'c'); shape(c, rr(-12, -34, 20, 22, 3), '#fff6ea', 2.2); shape(c, rr(-10, -32, 16, 6, 1.5), '#5a361b', 1.2); line(c, [8, -30, 13, -30, 13, -20, 8, -20], OL, 2.2); for (let i = 0; i < 3; i++) line(c, [-6 + i * 5, -40, -8 + i * 5, -46, -5 + i * 5, -50], '#fff6ea', 1.4); otxt(c, '24/7', 0, -6, 9, '#ff8a3d'); },
  necrolord(c) {
    line(c, [15, -2, 18, -58], OL, 4.2); line(c, [15, -2, 18, -58], '#5a4630', 2.2);
    shape(c, el(18, -61, 5, 4.6), '#efeadf', 1.5); dot(c, 16.3, -61.6, 1.3, '#5ef2d0'); dot(c, 19.7, -61.6, 1.3, '#5ef2d0');
    shape(c, poly(14, -63, 13, -68, 16, -65), '#8d9cc0', 1.1); shape(c, poly(22, -63, 23, -68, 20, -65), '#8d9cc0', 1.1);
    shape(c, c => { c.moveTo(-10, -36); c.lineTo(10, -36); c.lineTo(16, -2); c.quadraticCurveTo(0, 2, -16, -2); c.closePath(); }, '#3b2457');
    shape(c, poly(-4, -34, 4, -34, 6, -1, -6, -1), '#2a1840', 1.2);
    c.beginPath(); c.moveTo(-15.5, -4); c.quadraticCurveTo(0, 0, 15.5, -4); c.strokeStyle = '#5ef2d0'; c.lineWidth = 1.8; c.stroke();
    shape(c, rr(-10, -22, 20, 3.6, 1.2), '#5c6d8a', 1.2); dot(c, 0, -20.2, 1.9, '#efeadf');
    shape(c, el(14.5, -26, 3, 3), '#efeadf', 1.3); shape(c, el(-13, -24, 2.8, 3), '#efeadf', 1.3);
    shape(c, el(-11, -36, 7, 4.6, -0.2), '#5c6d8a'); shape(c, el(11, -36, 7, 4.6, 0.2), '#5c6d8a');
    shape(c, poly(-14, -38.5, -19, -46, -10, -40.5), '#8d9cc0', 1.3); shape(c, poly(14, -38.5, 19, -46, 10, -40.5), '#8d9cc0', 1.3);
    shape(c, el(0, -44, 8.6, 8.4), '#efeadf');
    shape(c, rr(-5, -38.5, 10, 5, 1.5), '#efeadf', 1.4);
    line(c, [-2.5, -38.5, -2.5, -34], OL, 0.8); line(c, [0, -38.5, 0, -34], OL, 0.8); line(c, [2.5, -38.5, 2.5, -34], OL, 0.8);
    shape(c, el(-3.4, -44.6, 2.6, 2.8), '#1a1022', 0); shape(c, el(3.4, -44.6, 2.6, 2.8), '#1a1022', 0);
    dot(c, -3.4, -44.6, 1.25, '#5ef2d0'); dot(c, 3.4, -44.6, 1.25, '#5ef2d0');
    shape(c, poly(-0.9, -41, 0.9, -41, 0, -39.6), '#1a1022', 0);
    shape(c, c => { c.moveTo(-8, -49); c.lineTo(-9, -58); c.lineTo(-5, -53); c.lineTo(-3, -62); c.lineTo(0, -54); c.lineTo(3, -62); c.lineTo(5, -53); c.lineTo(9, -58); c.lineTo(8, -49); c.quadraticCurveTo(0, -47, -8, -49); c.closePath(); }, '#4a5677', 1.6);
    dot(c, 0, -51, 1.5, '#5ef2d0');
  },
  skeleton(c) {
    line(c, [6, -8, 10.5, -20], OL, 3.8); line(c, [6, -8, 10.5, -20], '#efeadf', 2); shape(c, el(11, -21.4, 2.6, 2.6), '#efeadf', 1.2);
    shape(c, el(0, -9, 6, 7), '#efeadf');
    line(c, [0, -15, 0, -3], OL, 1); line(c, [-4, -11.5, 4, -11.5], OL, 0.9); line(c, [-4.6, -8.8, 4.6, -8.8], OL, 0.9); line(c, [-3.8, -6, 3.8, -6], OL, 0.9);
    line(c, [-5, -12, -8.5, -6], OL, 2.6); line(c, [-5, -12, -8.5, -6], '#efeadf', 1.2);
    shape(c, el(0, -20, 6.6, 6.2), '#efeadf');
    shape(c, rr(-3.6, -16.2, 7.2, 3.4, 1), '#efeadf', 1.1); line(c, [-1.2, -16.2, -1.2, -12.8], OL, 0.6); line(c, [1.2, -16.2, 1.2, -12.8], OL, 0.6);
    shape(c, el(-2.4, -20.6, 1.8, 2), '#1a1022', 0); shape(c, el(2.4, -20.6, 1.8, 2), '#1a1022', 0);
    dot(c, -2.4, -20.6, 0.75, '#5ef2d0'); dot(c, 2.4, -20.6, 0.75, '#5ef2d0');
    shape(c, c => { c.moveTo(-6.6, -22); c.quadraticCurveTo(0, -29.5, 6.6, -22); c.quadraticCurveTo(0, -24.2, -6.6, -22); c.closePath(); }, '#e2463b', 1.3);
    shape(c, poly(5.4, -23, 10, -25.4, 9, -21), '#e2463b', 1.1);
  },
  zombie(c) {
    shape(c, el(-10, -15, 5, 2.6, 0.2), '#8fbf6a', 1.4); shape(c, el(10, -15, 5, 2.6, -0.2), '#8fbf6a', 1.4);
    shape(c, c => { c.moveTo(-8.5, -21); c.lineTo(8.5, -21); c.lineTo(8.5, -4); c.lineTo(6, -2); c.lineTo(4, -4.5); c.lineTo(1, -2); c.lineTo(-2, -4.5); c.lineTo(-5, -2); c.lineTo(-8.5, -4); c.closePath(); }, '#bcd3e8');
    shape(c, poly(-1.4, -20.5, 1.4, -20.5, 2.4, -9.5, 0, -7, -2.4, -9.5), '#e2463b', 1.1);
    shape(c, rr(2.6, -15.5, 5.4, 4.2, 0.8), '#fff', 1); c.fillStyle = '#2e8bff'; c.fillRect(3, -15.1, 4.6, 1.3);
    shape(c, el(-12.5, -14.5, 2.2, 2.2), '#8fbf6a', 1.2); shape(c, el(12.5, -14.5, 2.2, 2.2), '#8fbf6a', 1.2);
    shape(c, el(0, -27, 8, 7.6), '#8fbf6a');
    shape(c, c => { c.moveTo(-8, -29); c.quadraticCurveTo(-7, -36, 0, -35.5); c.quadraticCurveTo(7, -36, 8, -29); c.lineTo(5, -31); c.lineTo(3, -29.5); c.lineTo(0, -31.5); c.lineTo(-3, -29.5); c.lineTo(-5, -31); c.closePath(); }, '#4a3a2a', 1.4);
    shape(c, el(-3.2, -27, 2.4, 2.4), '#fffbe0', 1.1); shape(c, el(3.4, -27.4, 1.8, 1.8), '#fffbe0', 1.1);
    dot(c, -3, -26.8, 0.9, OL); dot(c, 3.6, -27.2, 0.7, OL);
    c.strokeStyle = '#6b4e8a'; c.lineWidth = 1; c.beginPath(); c.arc(-3.2, -25.2, 2.4, 0.4, Math.PI - 0.4); c.stroke(); c.beginPath(); c.arc(3.4, -25.6, 1.9, 0.4, Math.PI - 0.4); c.stroke();
    shape(c, el(0, -22.2, 2.2, 1.6), '#3a1a22', 1);
    line(c, [4.8, -24.6, 6.8, -22.4], OL, 0.8); line(c, [5.2, -22.6, 6.4, -24.4], OL, 0.6);
  },
  ghostmage(c) {
    shape(c, c => { c.moveTo(-10, -30); c.quadraticCurveTo(-11, -14, -8, -6); c.quadraticCurveTo(-6, -1, -3, -5); c.quadraticCurveTo(0, 0, 3, -5); c.quadraticCurveTo(6, -1, 8, -6); c.quadraticCurveTo(11, -14, 10, -30); c.closePath(); }, 'rgba(190,240,235,.93)');
    shape(c, rr(-9.6, -26, 19.2, 4, 1.5), '#6a3fb0', 1.2);
    shape(c, rr(-17, -22, 8, 10, 1.2), '#6a3fb0', 1.3); line(c, [-13, -22, -13, -12], '#ffcb3d', 1.1);
    shape(c, el(13, -20, 3.6, 3.6), '#9ff0ff', 1.2); dot(c, 13, -20, 1.5, '#ffffff');
    shape(c, el(0, -33, 9, 8.5), 'rgba(205,246,240,.97)');
    shape(c, el(-3.4, -33, 1.8, 2.6), '#1a1022', 0); shape(c, el(3.4, -33, 1.8, 2.6), '#1a1022', 0);
    dot(c, -3.4, -33.4, 0.8, '#5ef2d0'); dot(c, 3.4, -33.4, 0.8, '#5ef2d0');
    shape(c, el(0, -28.8, 1.4, 1.8), '#1a1022', 0);
    shape(c, c => { c.moveTo(-10, -38.5); c.quadraticCurveTo(-4, -46, -2, -57); c.quadraticCurveTo(3, -50, 6, -46); c.quadraticCurveTo(8, -42, 10, -38.5); c.closePath(); }, '#6a3fb0', 1.8);
    shape(c, el(0, -38.6, 12.5, 2.8), '#5a32a0', 1.6);
    shape(c, c => starPath(c, 1.5, -45, 2.6, 1.1), '#ffcb3d', 0.8);
  },
  banshee(c) {
    shape(c, c => { c.moveTo(-8, -40); c.quadraticCurveTo(-18, -30, -15, -10); c.quadraticCurveTo(-12, -14, -10, -12); c.quadraticCurveTo(-8, -24, -6, -30); c.closePath(); }, '#e9ecf7', 1.6);
    shape(c, c => { c.moveTo(8, -40); c.quadraticCurveTo(18, -30, 15, -10); c.quadraticCurveTo(12, -14, 10, -12); c.quadraticCurveTo(8, -24, 6, -30); c.closePath(); }, '#e9ecf7', 1.6);
    shape(c, c => { c.moveTo(-8, -26); c.quadraticCurveTo(-11, -12, -9, -4); c.lineTo(-6, -7); c.lineTo(-3, -2); c.lineTo(0, -6); c.lineTo(3, -2); c.lineTo(6, -7); c.lineTo(9, -4); c.quadraticCurveTo(11, -12, 8, -26); c.closePath(); }, 'rgba(214,200,245,.95)');
    line(c, [-5, -20, 5, -20], '#a68fd8', 1.2);
    shape(c, el(-6.5, -27.6, 2.4, 2.4), '#d6d0ee', 1.2); shape(c, el(6.5, -27.6, 2.4, 2.4), '#d6d0ee', 1.2);
    shape(c, el(0, -34, 7.6, 7.6), '#e3def5');
    shape(c, c => { c.moveTo(-8, -35); c.quadraticCurveTo(-7, -43.5, 0, -43); c.quadraticCurveTo(7, -43.5, 8, -35); c.quadraticCurveTo(4, -39, 0, -38); c.quadraticCurveTo(-4, -39, -8, -35); c.closePath(); }, '#ffffff', 1.4);
    shape(c, el(-3, -34.5, 1.6, 2), '#5ef2d0', 0.8); shape(c, el(3, -34.5, 1.6, 2), '#5ef2d0', 0.8);
    shape(c, el(0, -30.2, 2, 2.8), '#2a1030', 1);
  },
  skullknight(c) {
    shape(c, c => { c.moveTo(-11, -34); c.lineTo(11, -34); c.lineTo(15, -4); c.lineTo(10, -7); c.lineTo(6, -3); c.lineTo(2, -7); c.lineTo(-2, -3); c.lineTo(-6, -7); c.lineTo(-10, -3); c.lineTo(-15, -4); c.closePath(); }, '#24304f');
    shape(c, poly(14.5, -14, 15.5, -50, 18, -54, 20.5, -50, 21.5, -14), '#9fe3ff', 1.5);
    line(c, [18, -48, 18, -18], '#5ef2d0', 1.2);
    shape(c, rr(12, -15, 12, 3.4, 1.2), '#4a5677', 1.4); shape(c, rr(16.4, -12, 3.2, 7, 1), '#3b2a1e', 1.2);
    shape(c, el(0, -18, 12.5, 13), '#4a5677');
    shape(c, el(0, -19, 6.4, 7.4), '#5c6d8a', 0);
    shape(c, poly(0, -24, 2.6, -19, 0, -14, -2.6, -19), '#5ef2d0', 0.8);
    shape(c, rr(-11, -9, 22, 3.4, 1.2), '#2f3a5c', 1.2);
    shape(c, el(-12, -29, 6.4, 4.6, -0.2), '#5c6d8a'); shape(c, el(12, -29, 6.4, 4.6, 0.2), '#5c6d8a');
    shape(c, el(-12.5, -15, 2.8, 3), '#efeadf', 1.2);
    shape(c, c => { c.moveTo(-7.5, -42); c.quadraticCurveTo(-15, -45, -15, -53); c.quadraticCurveTo(-11, -47, -5.5, -46.5); c.closePath(); }, '#d9d2c2', 1.4);
    shape(c, c => { c.moveTo(7.5, -42); c.quadraticCurveTo(15, -45, 15, -53); c.quadraticCurveTo(11, -47, 5.5, -46.5); c.closePath(); }, '#d9d2c2', 1.4);
    shape(c, el(0, -39, 9, 8.6), '#efeadf');
    shape(c, c => { c.moveTo(-9.2, -39); c.quadraticCurveTo(-9, -48.5, 0, -48.6); c.quadraticCurveTo(9, -48.5, 9.2, -39); c.lineTo(5, -41); c.lineTo(0, -38.5); c.lineTo(-5, -41); c.closePath(); }, '#2f3a5c', 1.6);
    shape(c, el(-3.3, -37.4, 2.2, 2), '#1a1022', 0); shape(c, el(3.3, -37.4, 2.2, 2), '#1a1022', 0);
    dot(c, -3.3, -37.4, 1.1, '#5ef2d0'); dot(c, 3.3, -37.4, 1.1, '#5ef2d0');
    shape(c, rr(-4, -34.6, 8, 3, 1), '#efeadf', 1.1); line(c, [-1.3, -34.6, -1.3, -31.6], OL, 0.6); line(c, [1.3, -34.6, 1.3, -31.6], OL, 0.6);
  },
  stitchbrute(c) {
    c.beginPath(); c.arc(-24, -12, 4.2, 0.2, Math.PI * 1.4); c.strokeStyle = OL; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#c9cfe0'; c.lineWidth = 1.8; c.stroke();
    shape(c, el(-20, -22, 6, 8.4, 0.35), '#9cb88a');
    shape(c, rr(21, -42, 13, 11, 1.5), '#c9cfe0', 1.4); shape(c, rr(24.6, -32, 3.4, 9, 1), '#5a3a20', 1.2);
    shape(c, el(20, -24, 6, 8.4, -0.35), '#9cb88a');
    shape(c, el(0, -22, 20, 19), '#9cb88a');
    shape(c, poly(4, -36, 15, -31, 13, -22, 3, -25), '#c6a4c9', 1.2);
    shape(c, el(-7, -14, 7, 5, 0.2), '#b5cfa4', 0);
    c.strokeStyle = OL; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-15, -27); c.lineTo(11, -12);
    for (let i = 0; i <= 6; i++) { const x = -15 + i * 4.3, y = -27 + i * 2.5; c.moveTo(x - 1.4, y + 2.2); c.lineTo(x + 1.4, y - 2.2); }
    c.stroke();
    dot(c, -10, -6, 1.6, '#7be04a'); dot(c, 6, -5, 1.2, '#7be04a');
    shape(c, el(0, -42, 8.4, 7.4), '#9cb88a');
    line(c, [-6, -47, 5, -48.4], OL, 1); line(c, [-3, -49.2, -2.4, -45.6], OL, 0.8); line(c, [1.6, -49.6, 2.2, -46], OL, 0.8);
    shape(c, el(-3, -42.8, 2.8, 3), '#fffbe0', 1.1); dot(c, -2.6, -42.6, 1.1, OL);
    shape(c, el(3.6, -42.4, 1.5, 1.5), '#fffbe0', 1); dot(c, 3.7, -42.4, 0.6, OL);
    shape(c, c => { c.moveTo(-4, -38.4); c.lineTo(-2, -36.6); c.lineTo(0, -38); c.lineTo(2, -36.6); c.lineTo(4, -38.4); c.quadraticCurveTo(0, -35, -4, -38.4); c.closePath(); }, '#3a1a22', 1);
    c.fillStyle = '#fff'; c.fillRect(-0.6, -38.2, 1.3, 1.4);
  },
  u_tower(c) {
    shape(c, c => { c.moveTo(-16, -56); c.lineTo(-19, -2); c.quadraticCurveTo(0, 6, 19, -2); c.lineTo(16, -56); c.closePath(); }, '#6b6a7d');
    c.strokeStyle = '#55546a'; c.lineWidth = 1.2; c.beginPath();
    for (let y = -48; y < -4; y += 9) { c.moveTo(-17, y); c.lineTo(17, y); }
    for (let y = -52, r = 0; y < -6; y += 9, r++) for (let x = r % 2 ? -10 : -4; x < 16; x += 12) { c.moveTo(x, y); c.lineTo(x, y + 9); }
    c.stroke();
    shape(c, el(-12, -3, 6, 3.4), '#3f5c40', 1.2); shape(c, el(10, -2, 7, 3.6), '#3f5c40', 1.2);
    line(c, [-8, -32, 8, -18], OL, 4.2); line(c, [-8, -32, 8, -18], '#efeadf', 2.2); line(c, [8, -32, -8, -18], OL, 4.2); line(c, [8, -32, -8, -18], '#efeadf', 2.2);
    shape(c, el(0, -25, 4.8, 4.6), '#efeadf', 1.3); dot(c, -1.7, -25.4, 1.1, '#1a1022'); dot(c, 1.7, -25.4, 1.1, '#1a1022');
    shape(c, c => { c.moveTo(-20, -58); c.lineTo(20, -58); c.quadraticCurveTo(16, -50, 0, -50); c.quadraticCurveTo(-16, -50, -20, -58); c.closePath(); }, '#4a4960');
    shape(c, el(0, -58, 20, 5), '#2a2938', 1.6);
    shape(c, c => { c.moveTo(-10, -58); c.quadraticCurveTo(-12, -68, -4, -76); c.quadraticCurveTo(-4, -70, 0, -68); c.quadraticCurveTo(1, -78, 6, -82); c.quadraticCurveTo(5, -72, 9, -68); c.quadraticCurveTo(13, -63, 10, -58); c.closePath(); }, '#5ef2a0', 1.6);
    shape(c, c => { c.moveTo(-4, -58); c.quadraticCurveTo(-5, -65, 0, -70); c.quadraticCurveTo(1, -64, 4, -62); c.quadraticCurveTo(6, -60, 4, -58); c.closePath(); }, '#d4ffe6', 0);
  },
  u_base(c) {
    shape(c, c => { c.moveTo(-50, -7); c.lineTo(50, -7); c.lineTo(52, 0); c.quadraticCurveTo(0, 8, -52, 0); c.closePath(); }, '#5a596e');
    shape(c, rr(-43, -68, 86, 62, 3), '#7d7c92');
    c.strokeStyle = '#68677e'; c.lineWidth = 1.1; c.beginPath(); for (let y = -60; y < -8; y += 9) { c.moveTo(-42, y); c.lineTo(42, y); } c.stroke();
    for (const x of [-35, -21, 21, 35]) shape(c, rr(x - 3.6, -64, 7.2, 58, 1.5), '#a3a2b8', 1.4);
    shape(c, poly(-49, -67, 0, -98, 49, -67), '#5a596e', 2);
    shape(c, poly(-38, -70, 0, -92, 38, -70), '#6b6a7d', 0);
    shape(c, el(0, -79, 6.2, 5.8), '#efeadf', 1.4); dot(c, -2.2, -79.6, 1.4, '#5ef2d0'); dot(c, 2.2, -79.6, 1.4, '#5ef2d0');
    shape(c, c => { c.moveTo(-12.5, -7); c.lineTo(-12.5, -31); c.arc(0, -31, 12.5, Math.PI, 0); c.lineTo(12.5, -7); c.closePath(); }, '#141020', 1.8);
    shape(c, c => { c.moveTo(-8, -7); c.lineTo(-8, -29); c.arc(0, -29, 8, Math.PI, 0); c.lineTo(8, -7); c.closePath(); }, '#1f4a38', 0);
    line(c, [0, -98, 0, -116], OL, 3.6); line(c, [0, -98, 0, -116], '#c9c3b0', 1.8);
    shape(c, poly(0, -116, 21, -112, 15, -107, 21, -102, 0, -103), '#6a3fb0', 1.6);
    dot(c, 9, -109, 2.2, '#efeadf');
    for (const x of [-21, 21]) { shape(c, rr(x - 2, -15, 4, 8, 1), '#f3e6cc', 1); shape(c, el(x, -17.5, 1.6, 2.6), '#5ef2a0', 0.8); }
  },
  u_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#5a596e');
    shape(c, poly(-17, -3, -16, -16, -10, -12, -6, -20, 0, -13, 6, -18, 12, -11, 17, -14, 17, -3), '#6b6a7d');
    shape(c, rr(-25, -8, 12, 7, 1.5), '#7d7c92', 1.5); shape(c, rr(11, -7, 14, 6, 1.5), '#7d7c92', 1.5);
    line(c, [-6, -2, 6, -6], OL, 3.4); line(c, [-6, -2, 6, -6], '#efeadf', 1.8);
    shape(c, el(3, -10, 3.8, 3.4), '#efeadf', 1.2);
  },
});

;
// Fans Of · Arte: los dibujos de Streamers (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  hater(c) {
    shape(c, c => { c.moveTo(-12, -24); c.quadraticCurveTo(-13, -8, -10, -4); c.lineTo(10, -4); c.quadraticCurveTo(13, -8, 12, -24); c.quadraticCurveTo(0, -28, -12, -24); c.closePath(); }, '#6b7280');
    shape(c, rr(-5, -14, 10, 5, 2), '#4b5563', 1.2);
    line(c, [-3, -24, -2, -17], '#e5e7eb', 1.2); line(c, [3, -24, 2, -17], '#e5e7eb', 1.2);
    shape(c, c => { c.moveTo(-12, -30); c.quadraticCurveTo(-13, -46, 0, -46); c.quadraticCurveTo(13, -46, 12, -30); c.quadraticCurveTo(12, -23, 0, -23); c.quadraticCurveTo(-12, -23, -12, -30); c.closePath(); }, '#6b7280');
    shape(c, el(0, -32, 8.4, 7.8), '#f1c9a5', 1.8);
    line(c, [-6, -36.6, -1.6, -34.4], OL, 1.8); line(c, [6, -36.6, 1.6, -34.4], OL, 1.8);
    dot(c, -3.6, -32.6, 1.2, OL); dot(c, 3.6, -32.6, 1.2, OL);
    c.beginPath(); c.moveTo(-3.2, -27.6); c.quadraticCurveTo(0, -29.6, 3.2, -27.6); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke();
    line(c, [12, -18, 16, -26], OL, 3.6); line(c, [12, -18, 16, -26], '#f1c9a5', 2);
    line(c, [17, -24, 17, -40], OL, 3.2); line(c, [17, -24, 17, -40], '#8a5a33', 1.8);
    c.save(); c.translate(15, -41); c.rotate(0.08);
    shape(c, rr(-13, -10, 26, 12, 2.4), '#fff6ea', 1.8);
    txt(c, 'BUUU', 0, -3.6, 8, '#e63946');
    c.restore();
  },
  sp_donaciones(c) { spBg(c, 'd'); for (const [x, y] of [[-8, -12], [-8, -16], [-8, -20], [6, -12], [6, -16]]) { shape(c, el(x, y, 8, 3.4), '#ffcb3d', 1.6); } shape(c, el(-8, -24, 8, 3.4), '#ffe06a', 1.6); shape(c, el(6, -20, 8, 3.4), '#ffe06a', 1.6); shape(c, c => { c.moveTo(4, -32); c.bezierCurveTo(4, -36, 9, -36, 9, -32); c.bezierCurveTo(9, -36, 14, -36, 14, -32); c.quadraticCurveTo(14, -28, 9, -24.6); c.quadraticCurveTo(4, -28, 4, -32); c.closePath(); }, '#ff5fa8', 1.4); },
  sp_merienda(c) { spBg(c, 'h'); shape(c, rr(-15, -16, 30, 6, 3), '#e0a050', 2); shape(c, c => { c.moveTo(-15, -18); for (let x = -15; x <= 15; x += 5) c.quadraticCurveTo(x + 2.5, -22, x + 5, -18); c.lineTo(15, -16); c.lineTo(-15, -16); c.closePath(); }, '#7be04a', 1.4); shape(c, rr(-13, -21, 26, 3, 1.4), '#ff5a3c', 1.2); shape(c, rr(-14, -24, 28, 3.4, 1.4), '#ffe06a', 1.2); shape(c, c => { c.moveTo(-15, -24); c.quadraticCurveTo(-15, -36, 0, -36); c.quadraticCurveTo(15, -36, 15, -24); c.closePath(); }, '#e0a050', 2); for (const [x, y] of [[-6, -30], [0, -32], [6, -30]]) dot(c, x, y, 0.9, '#fff6ea'); },
  sp_baneo(c) { spBg(c, 'c'); c.save(); c.translate(0, -24); c.rotate(-0.6); line(c, [0, 2, 0, 18], OL, 5); line(c, [0, 2, 0, 18], '#8a5a33', 3); shape(c, rr(-12, -9, 24, 12, 2.6), '#9ca3af', 2.2); shape(c, rr(-12, -9, 5, 12, 1.6), '#6b7280', 0); otxt(c, 'BAN', 1.6, -3, 8.6, '#e63946'); c.restore(); },
  /* ---------- Streamers ---------- */
  twitchking(c) {
    shape(c, c => { c.moveTo(-11, -36); c.lineTo(11, -36); c.lineTo(19, -3); c.quadraticCurveTo(0, 2, -19, -3); c.closePath(); }, '#e11d74');
    c.beginPath(); c.moveTo(-18, -5.5); c.quadraticCurveTo(0, -1, 18, -5.5); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2; c.stroke();
    line(c, [15, -12, 19.5, -47], OL, 3.8); line(c, [15, -12, 19.5, -47], '#ffcb3d', 2);
    shape(c, c => { c.moveTo(16, -48); c.lineTo(14.5, -44); c.lineTo(19.5, -47.6); c.closePath(); }, '#a855f7', 1.4);
    shape(c, rr(11.5, -59, 17, 12, 4.5), '#a855f7', 1.6);
    shape(c, c => heartPath(c, 20, -53.2, 3), '#fff', 0);
    shape(c, c => { c.moveTo(-12, -35); c.quadraticCurveTo(-15, -16, -13, -4); c.quadraticCurveTo(0, -1, 13, -4); c.quadraticCurveTo(15, -16, 12, -35); c.quadraticCurveTo(0, -39, -12, -35); c.closePath(); }, '#8b5cf6');
    line(c, [-3, -33, -3.6, -27], '#f5f3ff', 1.2); line(c, [3, -33, 3.6, -27], '#f5f3ff', 1.2);
    shape(c, c => { c.moveTo(-8, -7.5); c.lineTo(-6, -14.5); c.lineTo(6, -14.5); c.lineTo(8, -7.5); c.closePath(); }, '#7c3aed', 1.3);
    shape(c, rr(-7.5, -25, 15, 6.6, 2), '#ff3348', 1.4); txt(c, 'LIVE', 0.3, -21.4, 5.4, '#fff');
    shape(c, el(-15, -28, 4.2, 8, 0.7), '#8b5cf6'); shape(c, el(-20, -34.5, 3.4, 3.4), '#f1c27d', 1.4);
    shape(c, el(13.5, -22, 4.2, 7.5, -0.4), '#8b5cf6'); shape(c, el(16, -16, 3.4, 3.4), '#f1c27d', 1.4);
    shape(c, el(0, -44, 10.5, 10), '#f1c27d');
    shape(c, c => { c.moveTo(-10.6, -45); c.quadraticCurveTo(-11, -55.5, -1, -55.5); c.quadraticCurveTo(9.5, -56, 10.7, -46); c.quadraticCurveTo(6, -50.5, 2, -49); c.quadraticCurveTo(-3, -51.5, -6.5, -48); c.quadraticCurveTo(-8.6, -47, -10.6, -45); c.closePath(); }, '#5b3a26', 1.6);
    c.beginPath(); c.moveTo(-6.4, -44); c.quadraticCurveTo(-4, -46.4, -1.6, -44); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke();
    dot(c, 4, -44.4, 1.6, OL); dot(c, 4.5, -45, 0.5, '#fff');
    shape(c, c => { c.moveTo(-4.4, -39.8); c.quadraticCurveTo(0.6, -34.6, 5.8, -40.2); c.quadraticCurveTo(0.6, -38.4, -4.4, -39.8); c.closePath(); }, '#fff', 1.2);
    shape(c, el(-7.6, -40.6, 2.2, 1.3), 'rgba(255,110,140,.45)', 0); shape(c, el(8, -41, 2.2, 1.3), 'rgba(255,110,140,.45)', 0);
    c.beginPath(); c.arc(0, -45, 12, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = OL; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#2b2d3a'; c.lineWidth = 2.6; c.stroke();
    shape(c, rr(-14.2, -49.5, 5.6, 10, 2.4), '#2b2d3a', 1.6); shape(c, rr(8.6, -49.5, 5.6, 10, 2.4), '#2b2d3a', 1.6);
    dot(c, -11.4, -44.5, 1.6, '#22e3ff'); dot(c, 11.4, -44.5, 1.6, '#22e3ff');
    c.beginPath(); c.moveTo(11.4, -40); c.quadraticCurveTo(10, -35.6, 5, -36.4); c.strokeStyle = OL; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#2b2d3a'; c.lineWidth = 1.2; c.stroke();
    dot(c, 4.6, -36.4, 1.8, OL);
    shape(c, poly(-7.5, -54, -9, -62, -4.2, -58, 0, -64, 4.2, -58, 9, -62, 7.5, -54), '#ffcb3d', 1.6);
    dot(c, 0, -57.6, 1.3, '#ff3348');
  },
  subswarm(c) {
    line(c, [-6, -12, -10, -22], OL, 3.8); line(c, [-6, -12, -10, -22], '#e0a872', 2);
    shape(c, c => { c.moveTo(-6.5, -21); c.lineTo(-15, -22); c.lineTo(-14.6, -29.5); c.lineTo(-12.8, -29.8); c.lineTo(-12.6, -36.4); c.quadraticCurveTo(-11, -38.6, -9.4, -36.2); c.lineTo(-9.6, -29.6); c.lineTo(-7.2, -29.2); c.closePath(); }, '#d946ef', 1.6);
    txt(c, '#1', -11, -25.2, 4.6, '#fff');
    shape(c, c => { c.moveTo(-7, -15); c.lineTo(7, -15); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#8b5cf6');
    shape(c, c => heartPath(c, 0, -9, 2.6), '#f5d0fe', 0.9);
    shape(c, el(8, -9, 2.2, 4, -0.3), '#8b5cf6', 1.4); shape(c, el(8.6, -5.6, 1.8, 1.8), '#e0a872', 1.1);
    shape(c, el(0, -21.5, 7, 6.6), '#e0a872');
    shape(c, c => { c.moveTo(-7.2, -22.5); c.quadraticCurveTo(-7, -29.6, 0, -29.6); c.quadraticCurveTo(7, -29.6, 7.2, -22.5); c.closePath(); }, '#22d3ee', 1.6);
    shape(c, c => { c.moveTo(4, -23.4); c.lineTo(11.4, -22.8); c.quadraticCurveTo(11.4, -21, 6, -21.4); c.closePath(); }, '#0891b2', 1.3);
    dot(c, -2, -20.4, 1.2, OL); dot(c, 3, -20.4, 1.2, OL); dot(c, -1.7, -20.8, 0.45, '#fff'); dot(c, 3.3, -20.8, 0.45, '#fff');
    shape(c, c => { c.moveTo(-1.8, -17.4); c.quadraticCurveTo(0.6, -14.2, 3.2, -17.4); c.closePath(); }, '#5a1530', 1);
  },
  hypebeast(c) {
    shape(c, c => { c.moveTo(-10, -24); c.quadraticCurveTo(-12.5, -12, -10.5, -3); c.quadraticCurveTo(0, 0, 10.5, -3); c.quadraticCurveTo(12.5, -12, 10, -24); c.quadraticCurveTo(0, -27, -10, -24); c.closePath(); }, '#f97316');
    shape(c, poly(1.4, -21, -3.6, -13, -0.4, -13, -1.8, -7, 4.2, -15, 0.8, -15, 2.8, -21), '#ffe14d', 1.1);
    shape(c, el(-11, -15, 3.4, 6.5, 0.2), '#f97316'); shape(c, el(-11.6, -9, 2.6, 2.6), '#c68642', 1.3);
    shape(c, el(11, -18, 3.4, 6, -0.8), '#f97316');
    shape(c, rr(13, -28, 6.4, 10, 1.6), '#7be04a', 1.4); line(c, [13.6, -25.4, 18.8, -25.4], '#1f2937', 1); shape(c, poly(14.6, -23.6, 17.6, -23.6, 15.4, -20, 16.4, -22), '#1f2937', 0);
    shape(c, el(14.8, -19.6, 2.7, 2.7), '#c68642', 1.3);
    shape(c, el(0, -31, 8.4, 8), '#c68642');
    shape(c, c => { c.moveTo(-8.6, -32); c.quadraticCurveTo(-8.2, -40.6, 0, -40.6); c.quadraticCurveTo(8.2, -40.6, 8.6, -32); c.closePath(); }, '#111827', 1.6);
    shape(c, c => { c.moveTo(-6, -35.5); c.lineTo(-13.8, -34.4); c.quadraticCurveTo(-14, -32.2, -7.6, -32.6); c.closePath(); }, '#111827', 1.4);
    dot(c, 1, -38.4, 1.3, '#f97316');
    shape(c, rr(-6.4, -33.8, 14, 4.2, 1.6), '#111827', 1.2);
    line(c, [-4.6, -32.8, -2, -32.8], '#f472b6', 1); line(c, [2.4, -32.8, 5, -32.8], '#f472b6', 1);
    shape(c, c => { c.moveTo(-2.4, -27.4); c.quadraticCurveTo(1, -24.2, 4.6, -27.8); c.closePath(); }, '#fff', 1.1);
    c.beginPath(); c.arc(0, -24.5, 5.5, 0.35, Math.PI - 0.35); c.strokeStyle = OL; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.4; c.stroke();
  },
  viralbot(c) {
    line(c, [-1.5, -31, -1.5, -38], OL, 2.4);
    shape(c, el(-1.5, -39, 13, 2.2), 'rgba(205,215,235,.92)', 1.4); dot(c, -1.5, -39, 1.8, '#ff3348');
    line(c, [-8, -12, -10, -8], OL, 2); line(c, [4, -12, 6, -8], OL, 2); line(c, [-12.5, -8, -6.5, -8], OL, 2.2); line(c, [3.5, -8, 9.5, -8], OL, 2.2);
    shape(c, rr(-13, -31, 23, 19, 4.5), '#4b4b66');
    shape(c, rr(-11, -29, 9, 5, 1.6), '#ff3348', 1.1); txt(c, 'REC', -6.5, -26.3, 3.8, '#fff');
    shape(c, rr(-10.5, -22.5, 12, 8, 2.2), '#22e3ff', 1.2);
    dot(c, -7.2, -19.6, 1.1, OL); dot(c, -2.4, -19.6, 1.1, OL);
    c.beginPath(); c.arc(-4.8, -18.2, 1.8, 0.25, Math.PI - 0.25); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    shape(c, rr(8.5, -28.5, 6, 14, 2), '#2b2d3a', 1.4);
    shape(c, el(15, -21.5, 6.2, 6.8), '#1f2937');
    shape(c, el(15.6, -21.5, 4.2, 4.6), '#8b5cf6', 1.2); dot(c, 15.8, -21.4, 1.8, '#1a1022');
    dot(c, 14.2, -23.3, 1.4, 'rgba(255,255,255,.9)');
  },
  snackmom(c) {
    shape(c, c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(12, -3); c.quadraticCurveTo(0, 0, -12, -3); c.closePath(); }, '#60a5fa');
    for (const [px, py] of [[-8.5, -8], [9, -7], [-6.6, -16], [7, -18]]) dot(c, px, py, 1.1, '#e0f2fe');
    shape(c, c => { c.moveTo(-6, -23); c.lineTo(6, -23); c.lineTo(8, -5); c.quadraticCurveTo(0, -3, -8, -5); c.closePath(); }, '#fff', 1.4);
    shape(c, c => heartPath(c, 0, -12.5, 2.6), '#fda4af', 1);
    shape(c, el(-10, -16, 3, 5.5, 0.3), '#60a5fa'); shape(c, el(-10.8, -11, 2.4, 2.4), '#f1c27d', 1.3);
    shape(c, el(9.5, -19, 3.2, 5.5, -0.9), '#60a5fa');
    shape(c, el(17, -24, 9.4, 2.6), '#d1d5db', 1.5);
    shape(c, poly(10.5, -25.6, 14.6, -31.4, 18.6, -25.6), '#fde68a', 1.2); line(c, [11.6, -26.6, 17.6, -26.6], '#7be04a', 1.4);
    shape(c, el(21.6, -27.4, 2.8, 2.1), '#d97706', 1.1); dot(c, 21, -27.8, 0.55, OL); dot(c, 22.4, -27, 0.55, OL);
    shape(c, el(13, -21.4, 2.6, 2.6), '#f1c27d', 1.3);
    shape(c, el(0, -32.5, 8, 7.6), '#f1c27d');
    shape(c, el(0, -43.6, 4.8, 3.8), '#9ca3af', 1.5);
    shape(c, c => { c.moveTo(-8.3, -33); c.quadraticCurveTo(-9, -41.6, 0, -41.6); c.quadraticCurveTo(9, -41.6, 8.3, -33); c.quadraticCurveTo(4, -37.6, 0, -37); c.quadraticCurveTo(-4, -37.6, -8.3, -33); c.closePath(); }, '#9ca3af', 1.5);
    shape(c, rr(-7, -41.4, 4.2, 2.6, 1), '#f472b6', 1); shape(c, rr(3, -41.8, 4.2, 2.6, 1), '#f472b6', 1);
    c.strokeStyle = OL; c.lineWidth = 1.1; c.beginPath(); c.arc(-3.2, -32.4, 2.5, 0, Math.PI * 2); c.moveTo(5.8, -32.4); c.arc(3.3, -32.4, 2.5, 0, Math.PI * 2); c.moveTo(-0.7, -32.6); c.lineTo(0.8, -32.6); c.stroke();
    c.lineWidth = 0.9; c.beginPath(); c.arc(-3.2, -31.8, 1.1, Math.PI * 1.15, Math.PI * 1.85); c.moveTo(4.4, -31.8); c.arc(3.3, -31.8, 1.1, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.beginPath(); c.arc(0.2, -28.8, 2.4, 0.3, Math.PI - 0.3); c.lineWidth = 1.1; c.stroke();
    shape(c, el(-6, -29.2, 1.8, 1.1), 'rgba(255,110,140,.5)', 0); shape(c, el(6.4, -29.2, 1.8, 1.1), 'rgba(255,110,140,.5)', 0);
  },
  hypetrain(c) {
    shape(c, el(12, -46, 5.4, 4.2), '#f5f3ff', 1.4); shape(c, el(5, -51.5, 4.4, 3.6), '#f5f3ff', 1.3); shape(c, el(-1.5, -55, 3.2, 2.7), '#f5f3ff', 1.2);
    shape(c, c => heartPath(c, 12, -46.4, 2.2), '#f472b6', 0);
    shape(c, rr(-27, -37, 18, 32, 2.4), '#7c3aed');
    shape(c, rr(-30.5, -41.5, 25, 5.6, 2.2), '#4c1d95', 1.6);
    shape(c, rr(-24, -33, 12, 9.5, 1.6), '#a5f3fc', 1.4);
    shape(c, rr(-11, -27, 34, 21, 8.5), '#8b5cf6');
    line(c, [-2, -26.6, -2, -6.4], '#ffcb3d', 1.8); line(c, [8, -26.6, 8, -6.4], '#ffcb3d', 1.8);
    txt(c, 'HYPE', -18.4, -17.5, 4.6, '#ffe14d');
    shape(c, el(1, -27.5, 4, 3), '#ffcb3d', 1.3);
    shape(c, poly(11, -26, 10, -38, 20, -38, 19, -26), '#4c1d95');
    shape(c, rr(8.4, -41.5, 13.2, 4.4, 1.6), '#ffcb3d', 1.4);
    shape(c, el(24, -16.5, 8.4, 10), '#e5e7eb');
    shape(c, el(22.4, -20, 2.2, 2.8), '#fff', 1.1); shape(c, el(27.2, -20, 2, 2.6), '#fff', 1.1);
    dot(c, 23, -19.6, 1.1, OL); dot(c, 27.6, -19.6, 1, OL);
    shape(c, c => { c.moveTo(19.6, -14.5); c.quadraticCurveTo(24.6, -8.6, 30, -14.8); c.quadraticCurveTo(24.6, -12.6, 19.6, -14.5); c.closePath(); }, '#5a1530', 1.2);
    shape(c, poly(26, -8.5, 35, -2.5, 21, -2.5), '#ff3348', 1.5);
    for (const wx of [-19, -5, 11]) { shape(c, el(wx, -6, 6.3, 6.3), '#2b2d3a'); shape(c, el(wx, -6, 2.7, 2.7), '#ffcb3d', 1.2); }
    line(c, [-19, -6, 11, -6], OL, 3.2); line(c, [-19, -6, 11, -6], '#c4b5fd', 1.6);
  },
  banhammer(c) {
    line(c, [8, -18, 22, -56], OL, 5.2); line(c, [8, -18, 22, -56], '#8a5a33', 3.2);
    c.save(); c.translate(23, -61); c.rotate(0.35);
    shape(c, rr(-14, -8, 28, 15, 3), '#6b7280');
    shape(c, rr(-16, -9.5, 4.4, 18, 1.6), '#4b5563', 1.6); shape(c, rr(11.6, -9.5, 4.4, 18, 1.6), '#4b5563', 1.6);
    txt(c, 'BAN', 0, 0.4, 9, '#ff3348');
    c.restore();
    shape(c, c => { c.moveTo(-16, -40); c.quadraticCurveTo(-21, -22, -15.5, -4); c.quadraticCurveTo(0, 0, 15.5, -4); c.quadraticCurveTo(21, -22, 16, -40); c.quadraticCurveTo(0, -45, -16, -40); c.closePath(); }, '#16a34a');
    shape(c, el(0, -17, 9, 10), '#22c55e', 0);
    shape(c, c => { c.moveTo(-6, -35); c.lineTo(6, -35); c.lineTo(6, -29); c.quadraticCurveTo(0, -23, -6, -29); c.closePath(); }, '#fff', 1.3);
    line(c, [0, -33.6, 0, -26.4], '#16a34a', 1.5); line(c, [-2.3, -31.2, 2.3, -31.2], '#16a34a', 1.3);
    shape(c, el(-18.5, -25, 5.6, 11, 0.25), '#16a34a'); shape(c, el(-20.5, -14.5, 4.4, 4.4), '#e0a872', 1.5);
    shape(c, el(14.5, -29, 5.6, 9.5, -0.7), '#16a34a'); shape(c, el(10.4, -21.6, 4.8, 4.8), '#e0a872', 1.5);
    shape(c, el(0, -50, 10, 9.6), '#e0a872');
    shape(c, c => { c.moveTo(-10, -51.5); c.quadraticCurveTo(-10, -60.5, 0, -60.5); c.quadraticCurveTo(10, -60.5, 10, -51.5); c.quadraticCurveTo(5, -55.5, 0, -55.5); c.quadraticCurveTo(-5, -55.5, -10, -51.5); c.closePath(); }, '#3b2a1e', 1.5);
    line(c, [-6.8, -53.4, -1.8, -51.4], OL, 2); line(c, [7.4, -53.4, 2.4, -51.4], OL, 2);
    dot(c, -3.6, -49.4, 1.4, OL); dot(c, 4.2, -49.4, 1.4, OL);
    c.beginPath(); c.moveTo(-3.6, -43.4); c.quadraticCurveTo(0.3, -46, 4.2, -43.4); c.strokeStyle = OL; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(59,42,30,.35)'; for (let i = 0; i < 9; i++) c.fillRect(-6 + (i % 5) * 3, -45 + Math.floor(i / 5) * 2.2, 0.9, 0.9);
    c.beginPath(); c.arc(0, -51, 11.4, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = 2; c.stroke();
    shape(c, rr(-13, -54, 4.6, 8, 2), '#1f2937', 1.4);
  },
  /* ---------- edificios de las facciones nuevas ---------- */
  s_tower(c) {
    shape(c, c => { c.moveTo(-18, -28); c.lineTo(18, -28); c.lineTo(19.5, -2); c.quadraticCurveTo(0, 5, -19.5, -2); c.closePath(); }, '#4c1d95');
    shape(c, el(0, -15, 9.5, 9.5), '#2b2d3a', 1.6); shape(c, el(0, -15, 4.4, 4.4), '#6d28d9', 1.3); dot(c, 0, -15, 1.5, '#c4b5fd');
    shape(c, el(-12.5, -6, 3, 3), '#2b2d3a', 1.2); shape(c, el(12.5, -6, 3, 3), '#2b2d3a', 1.2);
    c.beginPath(); c.moveTo(-19, -3); c.quadraticCurveTo(0, 3.6, 19, -3); c.strokeStyle = '#22e3ff'; c.lineWidth = 1.8; c.stroke();
    shape(c, el(0, -28, 18, 4.8), '#6d28d9');
    line(c, [-8, -28, -14, -36], OL, 3.4); line(c, [8, -28, 14, -36], OL, 3.4); line(c, [-8, -28, -14, -36], '#9ca3af', 1.6); line(c, [8, -28, 14, -36], '#9ca3af', 1.6);
    line(c, [0, -29, 0, -56], OL, 4.6); line(c, [0, -29, 0, -56], '#9ca3af', 2.6);
    c.beginPath(); c.arc(0, -70, 16, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 9.4; c.stroke(); c.strokeStyle = '#f5d0fe'; c.lineWidth = 6.2; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
    line(c, [0, -54, 0, -62], OL, 2.4);
    shape(c, rr(-4.6, -78, 9.2, 16, 2), '#111827', 1.5); shape(c, rr(-3.4, -76.6, 6.8, 12.8, 1.2), '#a855f7', 0);
    shape(c, c => heartPath(c, 0, -70, 2.2), '#fff', 0); dot(c, 2.2, -75, 0.9, '#ff3348');
  },
  s_base(c) {
    shape(c, rr(-52, -9, 104, 11, 4), '#2b2d3a');
    shape(c, rr(-45, -62, 90, 55, 6), '#6d28d9');
    c.strokeStyle = '#7c3aed'; c.lineWidth = 1.2; c.beginPath(); for (let y = -54; y < -10; y += 8) { c.moveTo(-43, y); c.lineTo(43, y); } c.stroke();
    line(c, [-44, -14, 44, -14], '#ff3df0', 2); line(c, [-44, -58, 44, -58], '#22e3ff', 2);
    shape(c, c => { c.moveTo(-12, -7); c.lineTo(-12, -28); c.arc(0, -28, 12, Math.PI, 0); c.lineTo(12, -7); c.closePath(); }, '#1a1022', 1.8);
    shape(c, c => { c.moveTo(-8, -7); c.lineTo(-8, -27); c.arc(0, -27, 8, Math.PI, 0); c.lineTo(8, -7); c.closePath(); }, '#3b1d6e', 0);
    for (const wx of [-30, 30]) { shape(c, rr(wx - 9, -46, 18, 13, 2.4), '#111827', 1.5); shape(c, c => heartPath(c, wx, -39.6, 3), wx < 0 ? '#f472b6' : '#22e3ff', 0); }
    shape(c, rr(-6, -68, 12, 8, 1.6), '#2b2d3a', 1.4);
    shape(c, rr(-38, -106, 76, 40, 5), '#111827');
    const g = c.createLinearGradient(0, -102, 0, -70); g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#22d3ee');
    shape(c, rr(-34, -102, 68, 32, 3), g, 1.4);
    shape(c, rr(-31, -99, 16, 7, 2), '#ff3348', 1.2); txt(c, 'LIVE', -23, -95.2, 5.6, '#fff');
    for (const [yy, w] of [[-88, 22], [-82, 30], [-76, 18]]) { shape(c, rr(6, yy - 2, w, 4.2, 2), 'rgba(255,255,255,.85)', 0); dot(c, 3, yy, 1.8, '#ffe14d'); }
    shape(c, c => heartPath(c, -22, -80, 6), '#f472b6', 1.4);
    shape(c, c => heartPath(c, -11, -86, 3.4), '#fde68a', 1.1);
  },
});

;
// Fans Of · Arte: los dibujos de Héroes (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  arpia(c) {
    for (const sx of [-1, 1]) {
      c.save(); c.scale(sx, 1);
      shape(c, c => { c.moveTo(6, -26); c.quadraticCurveTo(22, -40, 28, -30); c.quadraticCurveTo(24, -28, 26, -22); c.quadraticCurveTo(21, -22, 21, -16); c.quadraticCurveTo(15, -18, 7, -16); c.closePath(); }, '#9a6634');
      line(c, [12, -26, 22, -30], '#6b4423', 1.2); line(c, [12, -22, 20, -22], '#6b4423', 1.2);
      c.restore();
    }
    line(c, [-4, -8, -6, -1], OL, 3.4); line(c, [-4, -8, -6, -1], '#ffb04f', 1.8);
    line(c, [4, -8, 6, -1], OL, 3.4); line(c, [4, -8, 6, -1], '#ffb04f', 1.8);
    for (const [x, d] of [[-6, -1], [6, 1]]) { line(c, [x, -1, x - 3 * d, 1], OL, 1.6); line(c, [x, -1, x + 2 * d, 1.4], OL, 1.6); }
    shape(c, c => { c.moveTo(-8, -24); c.quadraticCurveTo(-10, -10, -5, -7); c.lineTo(5, -7); c.quadraticCurveTo(10, -10, 8, -24); c.quadraticCurveTo(0, -27, -8, -24); c.closePath(); }, '#b5793c');
    line(c, [-5, -15, 5, -15], '#8a5a2b', 1.2); line(c, [-5, -11, 5, -11], '#8a5a2b', 1.2);
    shape(c, c => { c.moveTo(-10, -30); c.quadraticCurveTo(-14, -48, 0, -47); c.quadraticCurveTo(14, -48, 10, -30); c.quadraticCurveTo(12, -22, 7, -24); c.quadraticCurveTo(0, -20, -7, -24); c.quadraticCurveTo(-12, -22, -10, -30); c.closePath(); }, '#4a2f6b');
    shape(c, el(0, -33, 7.4, 8), '#f4d2b0', 1.8);
    line(c, [-5.4, -37, -1.6, -35.2], OL, 1.6); line(c, [5.4, -37, 1.6, -35.2], OL, 1.6);
    shape(c, el(-3, -33.4, 1.6, 1.8), '#ffcb3d', 1); shape(c, el(3, -33.4, 1.6, 1.8), '#ffcb3d', 1);
    shape(c, poly(-1.8, -30.8, 1.8, -30.8, 0, -28), '#ffb04f', 1.1);
    shape(c, c => { c.moveTo(-9, -40); c.quadraticCurveTo(-4, -45, 0, -41); c.quadraticCurveTo(4, -46, 9, -40); c.quadraticCurveTo(5, -42, 0, -39); c.quadraticCurveTo(-5, -42, -9, -40); c.closePath(); }, '#4a2f6b', 0);
  },
  sp_rayo(c) { spBg(c, 'd'); for (const [x, y, r] of [[-7, -36, 6], [1, -38.5, 7], [8, -35.5, 5.4]]) shape(c, el(x, y, r, r * 0.75), '#cbd5e1', 1.6); shape(c, poly(2, -34, -7, -20, -1, -20, -5, -6, 9, -24, 2, -24, 6, -34), '#ffe14d', 1.8); },
  sp_ambrosia(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(-11, -35); c.lineTo(11, -35); c.quadraticCurveTo(11, -22, 2, -20); c.lineTo(2, -13); c.lineTo(7, -10); c.lineTo(-7, -10); c.lineTo(-2, -13); c.lineTo(-2, -20); c.quadraticCurveTo(-11, -22, -11, -35); c.closePath(); }, '#ffcb3d', 2); shape(c, el(0, -34.6, 11, 2.6), '#fff1c9', 1.4); shape(c, el(0, -28, 3.2, 3.2), '#ff5fa8', 1.2); for (const [x, y] of [[-13, -40], [13, -42], [15, -24]]) { c.beginPath(); starPath(c, x, y, 3.2, 1.3, 4); c.fillStyle = '#fff6ea'; c.fill(); } },
  sp_nerfeo(c) { spBg(c, 'c'); shape(c, poly(-6, -40, 6, -40, 6, -24, 12, -24, 0, -10, -12, -24, -6, -24), '#63cfe0', 2); otxt(c, '-40%', 0, -31, 7.4, OL); },
  /* ---------- Héroes ---------- */
  epicchampion(c) {
    shape(c, c => { c.moveTo(-11, -38); c.lineTo(11, -38); c.lineTo(20, -3); c.quadraticCurveTo(0, 2, -20, -3); c.closePath(); }, '#2563eb');
    c.save(); c.translate(17, -27); c.rotate(0.32);
    shape(c, poly(-2.2, -2, -2.6, -34, 0, -40, 2.6, -34, 2.2, -2), '#eef2f7', 1.5);
    line(c, [0, -34, 0, -4], '#9ca3af', 1);
    shape(c, rr(-7.4, -3, 14.8, 3.8, 1.4), '#ffcb3d', 1.4);
    shape(c, rr(-1.7, 0.6, 3.4, 8, 1), '#7c2d12', 1.2); dot(c, 0, 10, 2.2, '#ffcb3d');
    c.restore();
    shape(c, c => { c.moveTo(-13, -38); c.quadraticCurveTo(-16, -18, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -18, 13, -38); c.quadraticCurveTo(0, -42, -13, -38); c.closePath(); }, '#facc15');
    line(c, [0, -38, 0, -19], '#ca8a04', 1.4);
    shape(c, c => starPath(c, 0, -29, 4.2, 1.9), '#fff7d6', 1);
    shape(c, rr(-13.4, -17, 26.8, 4.2, 1.2), '#7c2d12', 1.3); shape(c, rr(-2.6, -17.6, 5.2, 5.2, 1), '#ffcb3d', 1.1);
    shape(c, el(-13, -37, 7.2, 5, -0.2), '#eab308'); shape(c, el(13, -37, 7.2, 5, 0.2), '#eab308');
    shape(c, el(16.4, -24.6, 3.8, 3.8), '#f1c27d', 1.4);
    shape(c, el(-16.5, -21, 10, 11.4), '#2563eb');
    shape(c, el(-16.5, -21, 7, 8.2), '#facc15', 1.4);
    shape(c, c => starPath(c, -16.5, -21, 4.2, 1.9), '#2563eb', 1);
    shape(c, el(0, -50, 9.6, 9.4), '#f1c27d');
    dot(c, -3.2, -49.4, 1.5, OL); dot(c, 4, -49.4, 1.5, OL); dot(c, -2.8, -49.9, 0.5, '#fff'); dot(c, 4.4, -49.9, 0.5, '#fff');
    c.beginPath(); c.arc(0.6, -46, 3.2, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke();
    shape(c, c => { c.moveTo(-10.4, -49); c.quadraticCurveTo(-10.8, -61.5, 0, -61.6); c.quadraticCurveTo(10.8, -61.5, 10.4, -49); c.lineTo(8, -49); c.lineTo(8, -53.6); c.lineTo(-8, -53.6); c.lineTo(-8, -49); c.closePath(); }, '#facc15', 1.6);
    line(c, [-8, -57.4, 8, -57.4], '#ca8a04', 1.2);
    shape(c, c => { c.moveTo(-3, -60.6); c.quadraticCurveTo(-5, -71, 9, -72); c.quadraticCurveTo(3, -68, 5.2, -61); c.closePath(); }, '#ef4444', 1.5);
  },
  cupidarcher(c) {
    shape(c, c => { c.moveTo(-4, -26); c.quadraticCurveTo(-18, -38, -23, -25); c.quadraticCurveTo(-17, -25, -15.5, -20); c.quadraticCurveTo(-10, -23, -4, -19.5); c.closePath(); }, '#fff', 1.6);
    line(c, [-16.5, -29, -12, -22.5], '#dbe3f0', 1); line(c, [-20, -26, -15, -22], '#dbe3f0', 1);
    shape(c, el(-4.2, -3.8, 2.7, 3.3, 0.25), '#fbcfe8', 1.4); shape(c, el(3.6, -3.4, 2.7, 3.3, -0.2), '#fbcfe8', 1.4);
    shape(c, el(0, -13.5, 8.6, 9), '#fbcfe8');
    shape(c, c => { c.moveTo(-8.4, -12); c.quadraticCurveTo(0, -8, 8.4, -12); c.quadraticCurveTo(7, -4.4, 0, -4.4); c.quadraticCurveTo(-7, -4.4, -8.4, -12); c.closePath(); }, '#fff', 1.4);
    c.beginPath(); c.arc(9, -18, 10, -1.1, 1.1); c.strokeStyle = OL; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 2; c.stroke();
    line(c, [13.5, -26.9, 13.5, -9.1], '#fff', 0.9);
    line(c, [4, -18, 21, -18], OL, 2.6); line(c, [4, -18, 21, -18], '#fde68a', 1.3);
    shape(c, poly(4, -18, 1.5, -20.6, 1.5, -15.4), '#f472b6', 1);
    shape(c, c => { c.save(); c.translate(23.4, -18); c.rotate(-Math.PI / 2); heartPath(c, 0, 0, 2.6); c.restore(); }, '#ff3d7a', 1.2);
    shape(c, el(9.4, -17.2, 2.9, 2.9), '#fbcfe8', 1.3);
    shape(c, el(0, -28, 8, 7.6), '#fbcfe8');
    for (const [hx, hy] of [[-6.4, -32.6], [-2.4, -35.2], [2.6, -35.2], [6.4, -32.6]]) shape(c, el(hx, hy, 3, 2.8), '#fcd34d', 1.3);
    dot(c, -2.4, -27.6, 1.25, OL); dot(c, 3.2, -27.6, 1.25, OL); dot(c, -2.1, -28.1, 0.45, '#fff'); dot(c, 3.5, -28.1, 0.45, '#fff');
    c.beginPath(); c.arc(0.4, -25.4, 1.8, 0.3, Math.PI - 0.3); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, el(-5.4, -25.2, 1.8, 1.1), 'rgba(255,90,140,.55)', 0); shape(c, el(6, -25.2, 1.8, 1.1), 'rgba(255,90,140,.55)', 0);
    c.beginPath(); c.ellipse(0, -39.6, 6.4, 1.9, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.6; c.stroke();
  },
  hoplite(c) {
    line(c, [11, -2, 13.5, -47], OL, 3.4); line(c, [11, -2, 13.5, -47], '#8a5a33', 1.7);
    shape(c, poly(11.8, -45.5, 13.6, -54, 15.4, -45.8), '#e5e7eb', 1.3);
    shape(c, c => { c.moveTo(-7, -21); c.lineTo(7, -21); c.lineTo(9, -3); c.lineTo(5, -5); c.lineTo(2, -3); c.lineTo(-1, -5); c.lineTo(-4, -3); c.lineTo(-9, -3); c.closePath(); }, '#dc2626');
    shape(c, rr(-7.6, -21.5, 15.2, 9.5, 2.4), '#d97706', 1.4);
    shape(c, el(11.8, -18.6, 2.7, 2.7), '#e0a872', 1.3);
    shape(c, el(0.5, -27, 7, 6.6), '#e0a872');
    dot(c, 4, -27.4, 1.15, OL);
    shape(c, c => { c.moveTo(-7.4, -24.5); c.quadraticCurveTo(-8, -35.4, 0.5, -35.4); c.quadraticCurveTo(7.8, -35.4, 8, -29.5); c.lineTo(1.8, -29.5); c.lineTo(1.8, -24); c.lineTo(-2, -21.6); c.lineTo(-7.4, -21.6); c.closePath(); }, '#d97706', 1.5);
    line(c, [-6, -30, 1, -30], '#fbbf24', 1);
    shape(c, c => { c.moveTo(-8.6, -31); c.quadraticCurveTo(-7, -40.6, 5, -38.6); c.quadraticCurveTo(0, -36, -1.4, -33.6); c.closePath(); }, '#dc2626', 1.4);
    shape(c, el(-5.6, -13, 8.6, 9.6), '#b45309');
    shape(c, el(-5.6, -13, 6.3, 7.2), '#f59e0b', 1.2);
    shape(c, c => starPath(c, -5.6, -13, 3.4, 1.5), '#b45309', 0.9);
  },
  shieldmaiden(c) {
    shape(c, el(-8.4, -24, 2.6, 7.4, 0.25), '#fcd34d', 1.4);
    shape(c, c => { c.moveTo(-9, -30); c.lineTo(9, -30); c.lineTo(12, -3); c.quadraticCurveTo(0, 0, -12, -3); c.closePath(); }, '#3b82f6');
    shape(c, rr(-9.4, -30.5, 18.8, 13, 3.4), '#9ca3af', 1.4);
    c.strokeStyle = '#6b7280'; c.lineWidth = 0.8; c.beginPath(); for (let yy = -28; yy < -19; yy += 2.6) for (let xx = -7.5; xx < 8; xx += 2.6) { c.moveTo(xx + 1.1, yy); c.arc(xx, yy, 1.1, 0, Math.PI); } c.stroke();
    shape(c, rr(-10, -18.5, 20, 3.4, 1.2), '#7c2d12', 1.2); dot(c, 0, -16.8, 1.3, '#ffcb3d');
    shape(c, el(-11, -21, 3.4, 7, 0.3), '#9ca3af'); shape(c, el(-12, -14.4, 2.8, 2.8), '#f1c27d', 1.3);
    shape(c, el(0, -37, 8.4, 8), '#f1c27d');
    shape(c, c => { c.moveTo(-8.6, -37); c.quadraticCurveTo(-10, -30, -6, -27); c.quadraticCurveTo(-5.6, -32, -6.2, -35); c.closePath(); }, '#fcd34d', 1.3);
    shape(c, el(7.6, -28.6, 2.4, 5, -0.15), '#fcd34d', 1.3); line(c, [6.4, -31, 8.8, -30], '#e0a92a', 0.9); line(c, [6.4, -28, 8.8, -27], '#e0a92a', 0.9);
    dot(c, -2.6, -36.4, 1.3, OL); dot(c, 3.6, -36.4, 1.3, OL);
    line(c, [-4.6, -39, -1, -38.2], OL, 1.2); line(c, [5.6, -39, 2, -38.2], OL, 1.2);
    c.beginPath(); c.moveTo(-1.6, -32.4); c.lineTo(3, -32.6); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, c => { c.moveTo(-9, -38); c.quadraticCurveTo(-9.4, -47, 0, -47.2); c.quadraticCurveTo(9.4, -47, 9, -38); c.closePath(); }, '#9ca3af', 1.6);
    line(c, [0, -47, 0, -38.6], '#6b7280', 1.2);
    shape(c, c => { c.moveTo(-8.6, -42); c.quadraticCurveTo(-16, -45, -18, -52); c.quadraticCurveTo(-13, -49, -11, -50); c.quadraticCurveTo(-12, -46, -7.6, -44.6); c.closePath(); }, '#fff', 1.4);
    shape(c, c => { c.moveTo(8.6, -42); c.quadraticCurveTo(16, -45, 18, -52); c.quadraticCurveTo(13, -49, 11, -50); c.quadraticCurveTo(12, -46, 7.6, -44.6); c.closePath(); }, '#fff', 1.4);
    shape(c, el(9.5, -18, 11, 12), '#a16207');
    c.save(); c.beginPath(); c.ellipse(9.5, -18, 11, 12, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = '#7c4a12'; c.lineWidth = 1.1; c.beginPath(); for (const xx of [3, 7.5, 12, 16.5]) { c.moveTo(xx, -31); c.lineTo(xx, -5); } c.stroke(); c.restore();
    c.beginPath(); c.ellipse(9.5, -18, 9.6, 10.6, 0, 0, Math.PI * 2); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.stroke();
    shape(c, el(9.5, -18, 3.4, 3.6), '#d1d5db', 1.3);
    shape(c, el(-2.4, -18.6, 2.8, 2.8), '#f1c27d', 1.3);
  },
  thundergod(c) {
    const cl = [[-11, -6, 8, 5], [0, -5, 10, 6], [11, -6, 8, 5], [-5, -10, 7, 5.4], [6, -10.5, 7, 5.4]];
    for (const [x, y, rx, ry] of cl) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 4.4; c.stroke(); }
    for (const [x, y, rx, ry] of cl) shape(c, el(x, y, rx, ry), '#eef2f7', 0);
    for (const [x, y, rx] of [[-4, -11, 4], [7, -11.6, 3.6]]) shape(c, el(x, y, rx, 2), '#fff', 0);
    shape(c, c => { c.moveTo(-10, -35); c.lineTo(10, -35); c.lineTo(12, -11); c.quadraticCurveTo(0, -8, -12, -11); c.closePath(); }, '#f5f5f4');
    shape(c, poly(-10, -34, -4.6, -35, 10.6, -13, 5.4, -11.2), '#2563eb', 1.2);
    shape(c, el(-12.5, -24, 4, 7.6, 0.2), '#f1c27d'); shape(c, el(-13.2, -16.6, 3, 3), '#f1c27d', 1.3);
    shape(c, el(13, -37, 3.8, 7.4, -0.5), '#f1c27d');
    shape(c, poly(13.5, -63, 21, -63, 17, -55, 22.5, -55, 11.5, -40, 15, -50.6, 10, -50.6), '#ffe14d', 1.4);
    shape(c, el(16, -45, 3.2, 3.2), '#f1c27d', 1.3);
    shape(c, el(0, -42, 8, 7.6), '#f1c27d');
    shape(c, c => { c.moveTo(-8.2, -43); c.quadraticCurveTo(-9, -51.5, 0, -51.4); c.quadraticCurveTo(9, -51.5, 8.2, -43); c.quadraticCurveTo(5, -47, 0, -47); c.quadraticCurveTo(-5, -47, -8.2, -43); c.closePath(); }, '#e5e7eb', 1.5);
    shape(c, c => { c.moveTo(-8, -41); c.quadraticCurveTo(-9.5, -29, 0, -26); c.quadraticCurveTo(9.5, -29, 8, -41); c.quadraticCurveTo(4.5, -37.2, 0.5, -38.4); c.quadraticCurveTo(-4, -37.2, -8, -41); c.closePath(); }, '#f5f5f4', 1.5);
    line(c, [-3, -35, -1, -31], '#d1d5db', 1); line(c, [3, -35, 2, -31], '#d1d5db', 1);
    line(c, [-5.4, -45, -1.4, -43.6], OL, 1.8); line(c, [6, -45, 2, -43.6], OL, 1.8);
    dot(c, -2.8, -42, 1.3, '#22e3ff'); dot(c, 3.6, -42, 1.3, '#22e3ff');
    shape(c, el(0.4, -39.6, 2.6, 1.4), '#f5f5f4', 1);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.17); shape(c, el(Math.cos(a) * 8.4, -44 + Math.sin(a) * 6.4, 2, 1, a + Math.PI / 2), '#ffcb3d', 0.9); }
  },
  medusa(c) {
    shape(c, c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(11, -3); c.quadraticCurveTo(0, 0, -11, -3); c.closePath(); }, '#a855f7');
    shape(c, poly(-8, -25, -3, -26, 9, -6, 4, -4), '#ffcb3d', 1.1);
    shape(c, el(-10, -17, 3, 6.5, 0.25), '#86efac'); shape(c, el(-11, -11.4, 2.5, 2.5), '#86efac', 1.3);
    const snakes = [[-6, -38, -13, -44, -10, -50], [-2, -40, -5, -48, 0, -51], [2.5, -40, 4, -48, 9, -50], [6, -37, 12, -42, 13, -48], [-7.4, -33, -14, -35, -16, -40]];
    for (const [x0, y0, x1, y1, x2, y2] of snakes) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.strokeStyle = OL; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#16a34a'; c.lineWidth = 2.4; c.stroke(); shape(c, el(x2, y2, 2.6, 2), '#22c55e', 1.3); dot(c, x2 + 0.8, y2 - 0.6, 0.6, '#ffe14d'); }
    shape(c, el(0, -33, 7.8, 7.4), '#86efac');
    shape(c, rr(-6.8, -35.6, 6.2, 3.8, 1.4), '#111827', 1.1); shape(c, rr(1.2, -35.6, 6.2, 3.8, 1.4), '#111827', 1.1); line(c, [-0.6, -34.6, 1.2, -34.6], OL, 1);
    line(c, [-5.4, -35, -3, -35], '#a855f7', 0.9); line(c, [2.6, -35, 5, -35], '#a855f7', 0.9);
    shape(c, c => { c.moveTo(-2.2, -29.4); c.quadraticCurveTo(1, -27.6, 3.6, -29.8); c.quadraticCurveTo(1, -28.8, -2.2, -29.4); c.closePath(); }, '#be123c', 1);
    shape(c, el(10, -23, 3, 6, -0.6), '#86efac'); shape(c, el(12.6, -28, 2.6, 2.6), '#86efac', 1.3);
  },
  minotaur(c) {
    line(c, [12, -6, 21, -50], OL, 4.6); line(c, [12, -6, 21, -50], '#7c4a1e', 2.6);
    c.save(); c.translate(20.4, -46); c.rotate(0.2);
    shape(c, c => { c.moveTo(0, -3); c.quadraticCurveTo(10, -13, 13.5, -2); c.quadraticCurveTo(10, 9, 0, 3); c.closePath(); }, '#d1d5db', 1.6);
    shape(c, c => { c.moveTo(0, -3); c.quadraticCurveTo(-10, -13, -13.5, -2); c.quadraticCurveTo(-10, 9, 0, 3); c.closePath(); }, '#d1d5db', 1.6);
    c.restore();
    shape(c, c => { c.moveTo(-15, -38); c.quadraticCurveTo(-20.5, -20, -15.5, -4); c.quadraticCurveTo(0, 0, 15.5, -4); c.quadraticCurveTo(20.5, -20, 15, -38); c.quadraticCurveTo(0, -44, -15, -38); c.closePath(); }, '#92400e');
    shape(c, el(0, -27, 9, 8), '#b45309', 0);
    line(c, [-12, -38, 12, -10], OL, 4); line(c, [-12, -38, 12, -10], '#3b2a1e', 2.4);
    shape(c, rr(-12.5, -12.5, 25, 8, 2), '#3b2a1e', 1.5);
    shape(c, el(-17.5, -24, 6, 11, 0.2), '#92400e'); shape(c, el(-18.5, -13.4, 4.4, 4.4), '#7c2d12', 1.5);
    shape(c, el(15.5, -21, 5.6, 10, -0.3), '#92400e'); shape(c, el(13.8, -13.6, 4.6, 4.6), '#7c2d12', 1.5);
    shape(c, c => { c.moveTo(-7, -52); c.quadraticCurveTo(-17, -52, -19, -61); c.quadraticCurveTo(-13, -57, -8, -57.4); c.closePath(); }, '#f5f0dc', 1.5);
    shape(c, c => { c.moveTo(7, -52); c.quadraticCurveTo(17, -52, 19, -61); c.quadraticCurveTo(13, -57, 8, -57.4); c.closePath(); }, '#f5f0dc', 1.5);
    shape(c, el(-10, -49, 3.4, 2, -0.4), '#7c2d12', 1.3); shape(c, el(10, -49, 3.4, 2, 0.4), '#7c2d12', 1.3);
    shape(c, el(0, -47, 9.6, 9), '#7c2d12');
    shape(c, el(2.6, -41.4, 7.2, 5), '#d6a77a');
    dot(c, 0.4, -41.6, 1.1, OL); dot(c, 5, -41.6, 1.1, OL);
    c.beginPath(); c.arc(2.6, -38, 2.6, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = '#ffcb3d'; c.lineWidth = 1.2; c.stroke();
    shape(c, el(-3.4, -49.6, 2.2, 2), '#fff', 1); shape(c, el(4, -49.6, 2.2, 2), '#fff', 1);
    dot(c, -2.8, -49.4, 1, '#dc2626'); dot(c, 4.6, -49.4, 1, '#dc2626');
    line(c, [-6, -52.4, -1.2, -51], OL, 1.8); line(c, [7, -52.4, 2.2, -51], OL, 1.8);
  },
  h_tower(c) {
    shape(c, rr(-19, -9, 38, 9, 2), '#d6d3cb');
    shape(c, rr(-16, -15, 32, 7, 2), '#e7e5df');
    shape(c, rr(-11, -74, 22, 60, 2), '#f5f3ee');
    c.strokeStyle = '#cfcac0'; c.lineWidth = 1.4; c.beginPath(); for (const xx of [-6, -1.5, 3, 7.5]) { c.moveTo(xx, -72); c.lineTo(xx, -16); } c.stroke();
    shape(c, rr(-11, -74, 22, 60, 2), null, 2.2);
    shape(c, rr(-17, -82, 34, 8, 3), '#f5f3ee');
    for (const sx of [-1, 1]) { shape(c, el(sx * 15, -76, 4.2, 4.2), '#f5f3ee', 1.6); c.beginPath(); c.arc(sx * 15, -76, 1.8, 0, Math.PI * 1.6); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); }
    shape(c, c => { c.moveTo(-14, -83); c.lineTo(14, -83); c.lineTo(10, -91); c.lineTo(-10, -91); c.closePath(); }, '#ffcb3d', 1.6);
    line(c, [-12, -87, 12, -87], '#ca8a04', 1.2);
    shape(c, c => { c.moveTo(-8, -91); c.quadraticCurveTo(-11, -98, -4, -104); c.quadraticCurveTo(-3, -98, 0, -97); c.quadraticCurveTo(0, -105, 5, -108); c.quadraticCurveTo(4, -100, 8, -97); c.quadraticCurveTo(11, -94, 8, -91); c.closePath(); }, '#ff9f1c', 1.6);
    shape(c, c => { c.moveTo(-4, -91); c.quadraticCurveTo(-5, -97, 0, -100); c.quadraticCurveTo(1, -96, 4, -94); c.quadraticCurveTo(5.4, -92, 4, -91); c.closePath(); }, '#ffe8a3', 0);
    shape(c, el(-12, -2, 6, 3), '#6aa83a', 1.2); shape(c, el(13, -2, 6.6, 3), '#6aa83a', 1.2);
  },
  h_base(c) {
    shape(c, rr(-58, -10, 116, 11, 2), '#cfcac0');
    shape(c, rr(-52, -17, 104, 8, 2), '#e7e5df');
    shape(c, rr(-44, -62, 88, 46, 2), '#b9b2a4');
    shape(c, c => { c.moveTo(-12, -17); c.lineTo(-12, -40); c.arc(0, -40, 12, Math.PI, 0); c.lineTo(12, -17); c.closePath(); }, '#2a1a10', 1.6);
    shape(c, c => { c.moveTo(-8, -17); c.lineTo(-8, -39); c.arc(0, -39, 8, Math.PI, 0); c.lineTo(8, -17); c.closePath(); }, '#ff9f1c', 0);
    shape(c, c => { c.moveTo(-5, -17); c.lineTo(-5, -34); c.arc(0, -34, 5, Math.PI, 0); c.lineTo(5, -17); c.closePath(); }, '#ffe8a3', 0);
    for (const cx of [-42, -26, 26, 42]) {
      shape(c, rr(cx - 5.5, -64, 11, 47, 1.5), '#f5f3ee');
      c.strokeStyle = '#cfcac0'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 2, -62); c.lineTo(cx - 2, -19); c.moveTo(cx + 2, -62); c.lineTo(cx + 2, -19); c.stroke();
      shape(c, rr(cx - 5.5, -64, 11, 47, 1.5), null, 1.8);
      shape(c, rr(cx - 7.5, -67, 15, 4, 1.4), '#f5f3ee', 1.5);
    }
    shape(c, rr(-54, -76, 108, 10, 2), '#f5f3ee');
    c.fillStyle = '#ffcb3d'; for (let x = -50; x < 50; x += 8) c.fillRect(x, -72.6, 4, 3);
    shape(c, poly(-58, -76, 0, -102, 58, -76), '#f5f3ee', 2.2);
    shape(c, poly(-44, -79, 0, -97, 44, -79), '#e7e5df', 0);
    shape(c, c => starPath(c, 0, -86, 7, 3), '#ffcb3d', 1.4);
    shape(c, el(0, -104, 5, 4), '#ffcb3d', 1.4);
    shape(c, poly(-4, -106, -13, -112, -8, -104), '#ffcb3d', 1.3); shape(c, poly(4, -106, 13, -112, 8, -104), '#ffcb3d', 1.3);
    shape(c, el(0, -110, 3.4, 3.4), '#ffcb3d', 1.3);
    for (const sx of [-1, 1]) { shape(c, el(sx * 54, -6, 6, 3), '#6aa83a', 1.2); }
  },
});

;
// Fans Of · Arte: los dibujos de Ciber (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  dron(c) {
    line(c, [-6, -20, -18, -30], OL, 3.4); line(c, [6, -20, 18, -30], OL, 3.4);
    line(c, [-6, -20, -18, -30], '#475569', 1.8); line(c, [6, -20, 18, -30], '#475569', 1.8);
    shape(c, el(-18, -31, 9, 2.4), 'rgba(200,230,255,.85)', 1.4); shape(c, el(18, -31, 9, 2.4), 'rgba(200,230,255,.85)', 1.4);
    dot(c, -18, -31, 1.6, OL); dot(c, 18, -31, 1.6, OL);
    shape(c, c => { c.moveTo(-12, -20); c.quadraticCurveTo(-12, -32, 0, -32); c.quadraticCurveTo(12, -32, 12, -20); c.quadraticCurveTo(12, -10, 0, -9); c.quadraticCurveTo(-12, -10, -12, -20); c.closePath(); }, '#334155');
    shape(c, c => { c.moveTo(-9, -22); c.quadraticCurveTo(0, -30, 9, -22); c.quadraticCurveTo(0, -25, -9, -22); c.closePath(); }, '#64748b', 0);
    shape(c, el(0, -18, 6, 5), '#0f172a', 1.6);
    shape(c, el(0, -18, 3.4, 3), '#ff3348', 0); dot(c, 1, -19, 1, '#ffd2d8');
    line(c, [-10, -12, -14, -5], OL, 2.4); line(c, [10, -12, 14, -5], OL, 2.4);
    line(c, [-14, -5, -11, -3], OL, 2); line(c, [14, -5, 11, -3], OL, 2);
    shape(c, poly(-4, -9, 4, -9, 0, -4), '#22e3ff', 1.2);
  },
  sp_orbital(c) { spBg(c, 'd'); c.globalAlpha = 0.8; shape(c, poly(-3, -30, 3, -30, 8, -6, -8, -6), '#7df3ff', 0); c.globalAlpha = 1; line(c, [0, -30, 0, -7], '#e0faff', 1.6); shape(c, el(0, -7, 10, 3), '#22e3ff', 1.4); shape(c, rr(-4, -40, 8, 9, 2), '#cbd5e1', 1.8); shape(c, rr(-15, -38, 9, 5, 1), '#2563eb', 1.4); shape(c, rr(6, -38, 9, 5, 1), '#2563eb', 1.4); line(c, [-6, -35.6, -4, -35.6], OL, 1.4); line(c, [4, -35.6, 6, -35.6], OL, 1.4); },
  sp_nanobots(c) { spBg(c, 'h'); shape(c, rr(-11, -33, 22, 22, 3), '#166534', 2); for (const y of [-29, -24, -19, -14]) { line(c, [-14, y, -11, y], OL, 1.6); line(c, [11, y, 14, y], OL, 1.6); } shape(c, rr(-6, -28, 12, 12, 2), '#4ade80', 1.4); c.save(); c.translate(3, -20); c.rotate(-0.8); shape(c, rr(-2, -3, 4, 16, 1.6), '#cbd5e1', 1.4); shape(c, c => { c.arc(0, -5, 5, Math.PI * 0.2, Math.PI * 1.8); c.lineTo(0, -5); c.closePath(); }, '#cbd5e1', 1.4); c.restore(); },
  sp_update(c) { spBg(c, 'c'); c.beginPath(); c.arc(0, -31, 7, -0.4, Math.PI * 1.4); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#22e3ff'; c.stroke(); shape(c, rr(-15, -19, 30, 8, 3), '#0f172a', 2); shape(c, rr(-13.6, -17.6, 12, 5.2, 2), '#22e3ff', 0); otxt(c, '1/47', 0, -8, 7, '#fff6ea'); },
  /* ---------- Ciberpunks ---------- */
  cybermarine(c) {
    shape(c, rr(-19, -46, 10, 26, 3), '#374151');
    dot(c, -14, -40, 1.6, '#ff3df0'); dot(c, -14, -34, 1.6, '#22e3ff');
    shape(c, rr(-14, -41, 28, 37, 7), '#4b5563');
    shape(c, rr(-10, -38, 20, 14, 4), '#6b7280', 1.4);
    line(c, [-8, -30, 8, -30], '#22e3ff', 1.6);
    shape(c, rr(-12, -9, 24, 5, 2), '#374151', 1.4);
    shape(c, el(-14, -38.5, 8.4, 6, -0.2), '#0e7490'); shape(c, el(14, -38.5, 8.4, 6, 0.2), '#0e7490');
    line(c, [-19, -38, -9, -40], '#22e3ff', 1.2); line(c, [19, -38, 9, -40], '#22e3ff', 1.2);
    shape(c, rr(0, -27, 28, 7, 2.4), '#1f2937');
    shape(c, rr(27, -25.8, 9, 3.6, 1.2), '#374151', 1.3);
    shape(c, rr(9, -21, 4.6, 7, 1.2), '#1f2937', 1.3);
    shape(c, rr(14, -31, 9, 4, 1.4), '#374151', 1.3); dot(c, 22, -29, 1.2, '#ff3df0');
    line(c, [3, -23.5, 24, -23.5], '#ff3df0', 1.2);
    shape(c, el(4, -22, 4.6, 4.6), '#4b5563', 1.4);
    shape(c, rr(-10, -61, 20, 19, 8), '#4b5563');
    shape(c, rr(-4, -55, 14.5, 6.4, 3.2), '#22e3ff', 1.4);
    line(c, [-1.5, -53.4, 7, -53.4], 'rgba(255,255,255,.85)', 1.2);
    line(c, [-7, -60, -9.5, -68], OL, 1.8); dot(c, -9.6, -68.6, 2, '#ff3df0');
  },
  drone(c) {
    line(c, [-12, -19, 12, -19], OL, 3); line(c, [-12, -19, 12, -19], '#9ca3af', 1.6);
    shape(c, el(-12.5, -21, 6.4, 1.8), 'rgba(205,225,245,.9)', 1.2); shape(c, el(12.5, -21, 6.4, 1.8), 'rgba(205,225,245,.9)', 1.2);
    shape(c, rr(-1, -11, 9, 2.6, 1), '#1f2937', 1.1);
    shape(c, el(0, -15, 7.4, 6.2), '#4b5563');
    shape(c, el(2.4, -15, 3.6, 3.6), '#111827', 1.2); dot(c, 3, -15, 1.9, '#22e3ff'); dot(c, 2.4, -15.8, 0.6, '#fff');
    line(c, [-3, -21, -4, -24], OL, 1.2); dot(c, -4, -24.3, 1.1, '#ff3df0');
  },
  nanobot(c) {
    line(c, [-6, -9, -9.5, -5.5], OL, 2); line(c, [6, -9, 9.5, -5.5], OL, 2);
    shape(c, el(0, -10, 7, 7), '#cbd5e1');
    shape(c, rr(-4.6, -14, 9.6, 6, 2), '#1f2937', 1.2);
    dot(c, 1.6, -11, 1.9, '#22e3ff'); dot(c, 1.2, -11.6, 0.6, '#fff');
    line(c, [-3, -5.5, 3, -5.5], '#ff3df0', 1.2);
    line(c, [0, -17, 1.4, -21], OL, 1.4); dot(c, 1.5, -21.6, 1.7, '#ff3df0');
  },
  cyberninja(c) {
    shape(c, c => { c.moveTo(-3, -27); c.quadraticCurveTo(-14, -29, -21, -23); c.quadraticCurveTo(-14, -23.4, -10, -21.4); c.quadraticCurveTo(-15, -18, -18, -13); c.quadraticCurveTo(-8, -17, -2, -23); c.closePath(); }, '#ff3df0', 1.5);
    c.save(); c.globalAlpha = 0.35; line(c, [9, -15, 27, -38], '#22e3ff', 6); c.restore();
    line(c, [9, -15, 27, -38], OL, 3.8); line(c, [9, -15, 27, -38], '#a5f3fc', 2); line(c, [10, -16.4, 26.4, -37.2], '#fff', 0.7);
    line(c, [5.6, -10.6, 9.6, -15.6], OL, 3.4); line(c, [5.6, -10.6, 9.6, -15.6], '#ff3df0', 1.6);
    shape(c, c => { c.moveTo(-7, -24); c.lineTo(7, -24); c.lineTo(9, -3); c.quadraticCurveTo(0, 0, -9, -3); c.closePath(); }, '#1f2937');
    line(c, [-7.6, -12, 7.6, -12], '#ff3df0', 1.6);
    line(c, [-1, -24, 4, -12], '#374151', 1.4);
    shape(c, el(-8.5, -16, 2.8, 6, 0.3), '#1f2937'); shape(c, el(7, -14, 2.8, 2.8), '#374151', 1.3);
    shape(c, el(0, -31, 7.6, 7.2), '#1f2937');
    shape(c, rr(-1, -34.2, 9.4, 3.8, 1.8), '#22e3ff', 1.2);
    line(c, [0.4, -33, 7, -33], '#fff', 0.8);
    shape(c, c => { c.moveTo(-7, -33); c.quadraticCurveTo(-13, -35, -15, -31); c.quadraticCurveTo(-12, -32, -7, -30.4); c.closePath(); }, '#ff3df0', 1.2);
  },
  techdroid(c) {
    line(c, [8, -21, 15.5, -25], OL, 2.8); line(c, [8, -21, 15.5, -25], '#9ca3af', 1.4);
    shape(c, c => { c.moveTo(14.5, -28.5); c.lineTo(18.5, -27.5); c.lineTo(17.4, -25.4); c.lineTo(19.6, -23.6); c.lineTo(17.4, -21.6); c.lineTo(15, -24); c.closePath(); }, '#d1d5db', 1.2);
    line(c, [-8, -19, -13, -15], OL, 2.8); line(c, [-8, -19, -13, -15], '#9ca3af', 1.4); shape(c, el(-13.6, -14.4, 2.2, 2.2), '#7be04a', 1.1);
    shape(c, rr(-10, -31, 20, 21, 8), '#eef2f7');
    shape(c, rr(-6, -27, 12, 9.6, 2), '#1f2937', 1.2);
    c.fillStyle = '#7be04a'; c.fillRect(-1.1, -25.6, 2.2, 7); c.fillRect(-3.5, -23.2, 7, 2.2);
    line(c, [-8, -12.5, 8, -12.5], '#22e3ff', 1.4);
    shape(c, c => { c.moveTo(-8.2, -31); c.quadraticCurveTo(-8.2, -40, 0, -40.4); c.quadraticCurveTo(8.2, -40, 8.2, -31); c.closePath(); }, '#22d3ee', 1.6);
    dot(c, 2.6, -34.6, 2.4, '#1f2937'); dot(c, 3.2, -35.2, 0.8, '#fff');
    shape(c, el(-3.6, -37, 2, 1, -0.5), 'rgba(255,255,255,.7)', 0);
  },
  hackerkid(c) {
    shape(c, c => { c.moveTo(-8, -22); c.quadraticCurveTo(-10, -10, -8.5, -3); c.quadraticCurveTo(0, 0, 8.5, -3); c.quadraticCurveTo(10, -10, 8, -22); c.quadraticCurveTo(0, -25, -8, -22); c.closePath(); }, '#374151');
    line(c, [-2, -21, -2.4, -15], '#9ca3af', 1); line(c, [2, -21, 2.4, -15], '#9ca3af', 1);
    shape(c, el(-9, -14, 2.6, 5.4, 0.25), '#374151');
    shape(c, poly(3, -12, 19, -12, 21, -9, 1, -9), '#9ca3af', 1.3);
    shape(c, poly(4.4, -12, 7, -26, 22, -26, 18.6, -12), '#1f2937', 1.4);
    shape(c, c => heartPath(c, 13.6, -19.2, 2.4), '#7be04a', 0.9);
    shape(c, el(5, -12.4, 2.5, 2.5), '#e0a872', 1.2);
    shape(c, el(0, -29, 9, 8.6), '#374151');
    shape(c, el(2, -28, 6, 5.8), '#e0a872', 1.3);
    shape(c, rr(-2.6, -31, 4.8, 3.2, 1), '#a3ff7a', 1); shape(c, rr(3.2, -31, 4.8, 3.2, 1), '#a3ff7a', 1);
    line(c, [2.2, -29.4, 3.2, -29.4], OL, 0.9);
    c.beginPath(); c.moveTo(0.6, -25.2); c.quadraticCurveTo(3, -24, 5, -25.8); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, c => { c.moveTo(-1.6, -33.4); c.quadraticCurveTo(2, -36, 6.4, -33.6); c.quadraticCurveTo(2, -34.4, -1.6, -33.4); c.closePath(); }, '#5b3a26', 0);
  },
  neonsniper(c) {
    shape(c, c => { c.moveTo(-8, -26); c.lineTo(8, -26); c.lineTo(11, -3); c.lineTo(3, -5.5); c.lineTo(-11, -3); c.closePath(); }, '#312e81');
    line(c, [-10.6, -4, 10.6, -4], '#22e3ff', 1.2);
    shape(c, rr(-8, -23, 33, 4.6, 1.6), '#1f2937');
    line(c, [24, -21, 35, -21], OL, 2.8); line(c, [24, -21, 35, -21], '#4b5563', 1.4);
    shape(c, poly(-8, -23, -14, -20, -13, -15, -6, -18.6), '#1f2937', 1.4);
    shape(c, rr(5, -29, 12, 4, 1.6), '#374151', 1.3); shape(c, el(17, -27, 1.6, 2), '#ff3df0', 1);
    line(c, [-6, -21.6, 22, -21.6], '#ff3df0', 1);
    shape(c, el(-3, -19, 3, 3), '#c68642', 1.3); shape(c, el(11, -18.6, 2.8, 2.8), '#c68642', 1.3);
    shape(c, c => { c.moveTo(-8.2, -29); c.quadraticCurveTo(-9.4, -40, 0, -40.4); c.quadraticCurveTo(9.4, -40, 8.2, -29); c.closePath(); }, '#312e81');
    shape(c, el(1.5, -31, 6, 5.6), '#c68642', 1.3);
    shape(c, rr(0, -33.6, 9.4, 3.4, 1.6), '#ff3df0', 1.2); line(c, [1.4, -32.4, 7.6, -32.4], '#fff', 0.8);
    shape(c, c => { c.moveTo(-5, -36); c.quadraticCurveTo(2, -38, 6, -35); c.quadraticCurveTo(1, -35.4, -2, -33); c.closePath(); }, '#c084fc', 1);
  },
  siegemech(c) {
    shape(c, rr(-12.5, -17, 8.5, 15, 2), '#374151'); shape(c, rr(4, -17, 8.5, 15, 2), '#374151');
    shape(c, rr(-14.5, -21, 29, 6, 2), '#1f2937', 1.6);
    shape(c, rr(-24, -55, 13, 13, 2.4), '#4b5563');
    for (const [mx, my] of [[-20.5, -51.5], [-15, -51.5], [-20.5, -46], [-15, -46]]) dot(c, mx, my, 1.8, '#ff3348');
    shape(c, rr(-18, -45, 36, 26, 6), '#6b7280');
    c.save(); c.beginPath(); rrPath(c, -18, -25, 36, 6, 2); c.clip(); c.fillStyle = '#ffcb3d'; c.fillRect(-18, -25, 36, 6); c.fillStyle = '#1f2937'; for (let i = -20; i < 20; i += 6) { c.beginPath(); c.moveTo(i, -19); c.lineTo(i + 3, -25); c.lineTo(i + 6, -25); c.lineTo(i + 3, -19); c.closePath(); c.fill(); } c.restore();
    shape(c, rr(-18, -45, 36, 26, 6), null, 2.2);
    shape(c, rr(2, -41, 13, 10, 3), '#22e3ff', 1.5); shape(c, el(7, -35, 3, 3), '#1f2937', 0); line(c, [4, -39.4, 9, -39.4], 'rgba(255,255,255,.8)', 1);
    shape(c, el(-21, -30, 4.6, 8, 0.2), '#4b5563');
    shape(c, rr(-6, -58, 27, 10, 3.4), '#4b5563');
    shape(c, rr(20, -57, 15, 7.6, 2), '#374151', 1.5); shape(c, rr(33, -58.2, 4, 10, 1.4), '#1f2937', 1.3);
    line(c, [-3, -53, 18, -53], '#22e3ff', 1.2);
    line(c, [8, -58, 6, -66], OL, 1.6); dot(c, 5.8, -66.6, 1.8, '#ff3df0');
  },
  c_tower(c) {
    shape(c, c => { c.moveTo(-21, -2); c.lineTo(-16, -30); c.lineTo(16, -30); c.lineTo(21, -2); c.quadraticCurveTo(0, 5, -21, -2); c.closePath(); }, '#374151');
    c.strokeStyle = '#22e3ff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, -6); c.lineTo(-10, -18); c.lineTo(-4, -22); c.moveTo(12, -6); c.lineTo(10, -16); c.lineTo(4, -20); c.stroke();
    dot(c, -4, -22, 1.6, '#22e3ff'); dot(c, 4, -20, 1.6, '#22e3ff');
    shape(c, rr(-7, -21, 14, 9, 2), '#1f2937', 1.4); dot(c, -2.4, -16.4, 1.2, '#ff3df0'); dot(c, 2.4, -16.4, 1.2, '#7be04a');
    shape(c, rr(-9, -46, 18, 17, 2), '#4b5563');
    line(c, [-9, -37, 9, -37], '#ff3df0', 1.4);
    shape(c, el(0, -46, 15, 4.6), '#1f2937', 1.6);
    shape(c, rr(-14, -64, 28, 18, 7), '#6b7280');
    shape(c, rr(10, -61, 22, 6.4, 2), '#374151', 1.5); shape(c, rr(30, -62, 4, 8.4, 1.2), '#1f2937', 1.3);
    line(c, [12, -57.8, 29, -57.8], '#22e3ff', 1.2);
    shape(c, el(-4, -55, 5.4, 5.4), '#111827', 1.4); dot(c, -3.4, -55, 2.8, '#22e3ff'); dot(c, -4.4, -56, 0.9, '#fff');
    line(c, [-8, -64, -10, -77], OL, 1.8); dot(c, -10.2, -77.6, 2.2, '#ff3df0');
  },
  c_base(c) {
    shape(c, rr(-60, -8, 120, 10, 3), '#1f2937');
    shape(c, c => { c.moveTo(-56, -6); c.lineTo(-56, -26); c.quadraticCurveTo(-54, -72, 0, -74); c.quadraticCurveTo(54, -72, 56, -26); c.lineTo(56, -6); c.closePath(); }, '#4b5563');
    c.save(); c.beginPath(); c.moveTo(-56, -6); c.lineTo(-56, -26); c.quadraticCurveTo(-54, -72, 0, -74); c.quadraticCurveTo(54, -72, 56, -26); c.lineTo(56, -6); c.closePath(); c.clip();
    c.strokeStyle = '#374151'; c.lineWidth = 1.4; c.beginPath(); for (let y = -66; y < -6; y += 10) { c.moveTo(-60, y); c.lineTo(60, y); } for (const xx of [-36, -18, 18, 36]) { c.moveTo(xx, -80); c.lineTo(xx, 0); } c.stroke();
    c.restore();
    c.beginPath(); c.moveTo(-50, -24); c.quadraticCurveTo(-48, -64, 0, -66); c.quadraticCurveTo(48, -64, 50, -24); c.strokeStyle = '#22e3ff'; c.lineWidth = 2; c.stroke();
    shape(c, rr(-17, -38, 34, 32, 3), '#1f2937', 2);
    c.save(); c.beginPath(); c.rect(-14, -35, 28, 26); c.clip(); c.fillStyle = '#ffcb3d'; c.fillRect(-14, -35, 28, 26); c.fillStyle = '#1f2937'; for (let i = -40; i < 20; i += 8) { c.beginPath(); c.moveTo(i, -9); c.lineTo(i + 14, -35); c.lineTo(i + 18, -35); c.lineTo(i + 4, -9); c.closePath(); c.fill(); } c.restore();
    shape(c, rr(-14, -35, 28, 26, 2), null, 1.6);
    shape(c, rr(-36, -58, 72, 12, 3), '#111827', 1.6);
    txt(c, 'BÚNKER', 0, -51.6, 8, '#ff3df0');
    for (const wx of [-40, 40]) { shape(c, rr(wx - 6, -36, 12, 8, 2), '#111827', 1.4); line(c, [wx - 4, -32, wx + 4, -32], '#22e3ff', 1.6); }
    line(c, [-20, -72, -22, -104], OL, 2.4); line(c, [-20, -72, -22, -104], '#9ca3af', 1.2); dot(c, -22, -105, 2.6, '#ff3df0');
    line(c, [18, -73, 22, -84], OL, 2.6);
    shape(c, c => { c.moveTo(10, -92); c.quadraticCurveTo(22, -78, 36, -86); c.quadraticCurveTo(26, -90, 10, -92); c.closePath(); }, '#d1d5db', 1.6);
    line(c, [22, -86, 28, -94], OL, 1.4); dot(c, 28.4, -94.6, 1.6, '#22e3ff');
  },
});

;
// Fans Of · Arte: los dibujos de Memes (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  clickbait(c) {
    line(c, [-5, -10, -6, -1], OL, 3.4); line(c, [5, -10, 6, -1], OL, 3.4);
    line(c, [-14, -24, -19, -16], OL, 3.4); line(c, [14, -24, 19, -30], OL, 3.4);
    shape(c, rr(-16, -42, 32, 32, 3), '#fff6ea', 2.2);
    shape(c, rr(-13.4, -39.4, 26.8, 26.8, 1.6), '#ffe14d', 1.2);
    shape(c, el(-3, -27, 7.6, 8.2), '#f1c9a5', 1.6);
    shape(c, el(-5.6, -29, 2.2, 2.6), '#fff', 1); shape(c, el(-0.4, -29, 2.2, 2.6), '#fff', 1);
    dot(c, -5.6, -28.6, 1, OL); dot(c, -0.4, -28.6, 1, OL);
    shape(c, el(-3, -23.2, 2, 2.6), '#5a1530', 1.1);
    c.beginPath(); c.arc(-3, -27, 11, 0, Math.PI * 2); c.lineWidth = 3.4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.8; c.strokeStyle = '#ff3348'; c.stroke();
    c.save(); c.translate(9, -19); c.rotate(-0.7);
    shape(c, poly(-1.6, 0, 1.6, 0, 1.6, -7, 4, -7, 0, -12, -4, -7, -1.6, -7), '#ff3348', 1.3);
    c.restore();
    txt(c, '!!!', 8, -35, 7, '#ff3348');
  },
  sp_gatos(c) { spBg(c, 'd'); for (const [x, y, s] of [[-6, -22, 1], [9, -34, 0.55], [-12, -37, 0.45]]) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, poly(-9, -4, -8, -14, -2, -8), '#ffb04f', 1.8); shape(c, poly(9, -4, 8, -14, 2, -8), '#ffb04f', 1.8); shape(c, el(0, 0, 11, 9), '#ffb04f', 2); line(c, [-6.4, -3.2, -2.4, -1.6], OL, 1.6); line(c, [6.4, -3.2, 2.4, -1.6], OL, 1.6); dot(c, -4, 0.6, 1.4, OL); dot(c, 4, 0.6, 1.4, OL); shape(c, poly(-1.4, 3, 1.4, 3, 0, 4.6), '#ff7aa8', 0.8); c.restore(); } },
  sp_likes(c) { spBg(c, 'h'); shape(c, c => { c.moveTo(0, -11); c.bezierCurveTo(-18, -22, -14, -40, 0, -32); c.bezierCurveTo(14, -40, 18, -22, 0, -11); c.closePath(); }, '#ff5fa8', 2.2); shape(c, el(-6, -29, 3, 2, -0.6), 'rgba(255,255,255,.6)', 0); otxt(c, '+999', 0, -6, 7.2, '#fff6ea'); },
  sp_confusion(c) { spBg(c, 'c'); c.beginPath(); for (let a = 0; a < 5.4 * Math.PI; a += 0.2) { const q = 0.85 * a; c.lineTo(Math.cos(a) * q, -22 + Math.sin(a) * q); } c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#ff3df0'; c.stroke(); otxt(c, '?', -13, -36, 11, '#fff6ea'); otxt(c, '?', 14, -10, 9, '#fff6ea'); },
  /* ---------- Memes ---------- */
  memelord(c) {
    shape(c, c => { c.moveTo(-11, -36); c.lineTo(11, -36); c.lineTo(19, -3); c.quadraticCurveTo(0, 2, -19, -3); c.closePath(); }, '#16a34a');
    shape(c, c => { c.moveTo(-12, -36); c.quadraticCurveTo(-15, -16, -13.5, -3); c.quadraticCurveTo(0, 0, 13.5, -3); c.quadraticCurveTo(15, -16, 12, -36); c.quadraticCurveTo(0, -39, -12, -36); c.closePath(); }, '#7c3aed');
    line(c, [0, -36, 0, -3], '#ffcb3d', 1.8);
    for (const yy of [-28, -20, -12]) dot(c, 0, yy, 1.5, '#ffe14d');
    shape(c, el(-6, -26, 3.6, 3.6), '#ffe14d', 1.2); dot(c, -7.2, -26.8, 0.6, OL); dot(c, -4.8, -26.8, 0.6, OL); c.beginPath(); c.arc(-6, -25.8, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 0.8; c.stroke();
    shape(c, el(-14.5, -23, 4, 8, 0.25), '#7c3aed'); shape(c, el(-15.6, -15.6, 3.2, 3.2), '#f1c27d', 1.4);
    shape(c, el(13.5, -33, 4, 8, -0.6), '#7c3aed');
    c.save(); c.translate(19, -45); c.rotate(0.25);
    shape(c, rr(-5.4, -7.4, 10.8, 14.8, 1.8), '#fff', 1.4); shape(c, rr(-3.8, -5.8, 7.6, 11.6, 1.2), '#22c55e', 1);
    txt(c, '?', 0, 0.4, 8, '#fff');
    c.restore();
    shape(c, el(16.6, -39, 3.2, 3.2), '#f1c27d', 1.4);
    shape(c, el(0, -44, 9.2, 8.8), '#f1c27d');
    c.fillStyle = OL; c.fillRect(-8.4, -47.8, 17.4, 1.4); c.fillRect(-7.4, -46.6, 6.4, 3.2); c.fillRect(1.4, -46.6, 6.4, 3.2); c.fillRect(-6.4, -43.4, 4.2, 1.2); c.fillRect(2.4, -43.4, 4.2, 1.2);
    c.fillStyle = '#fff'; c.fillRect(-6.4, -46, 1.2, 1.2); c.fillRect(2.4, -46, 1.2, 1.2);
    c.beginPath(); c.moveTo(-2.4, -39.4); c.quadraticCurveTo(1.4, -37.2, 4.8, -40); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, el(0, -51.4, 14, 3), '#27272a', 1.6);
    shape(c, c => { c.moveTo(-8.4, -52); c.quadraticCurveTo(-9, -62.5, -2, -61.6); c.lineTo(0, -59.4); c.lineTo(2, -61.6); c.quadraticCurveTo(9, -62.5, 8.4, -52); c.closePath(); }, '#27272a', 1.6);
    shape(c, rr(-8.4, -55.4, 16.8, 3, 1), '#ffcb3d', 1);
  },
  suchdog(c) {
    c.beginPath(); c.arc(-9.5, -18.5, 4.6, 0.6, Math.PI * 1.85); c.strokeStyle = OL; c.lineWidth = 5.6; c.stroke(); c.strokeStyle = '#e8a04a'; c.lineWidth = 3.4; c.stroke();
    dot(c, -6, -22.8, 1.7, '#fff7ea');
    shape(c, el(0, -11, 10, 8.6), '#e8a04a');
    shape(c, el(3.4, -9.6, 5.6, 6.4), '#fff7ea', 0);
    shape(c, el(3.5, -24, 9, 8), '#e8a04a');
    shape(c, poly(-2.6, -28.6, -2, -37, 3.6, -30.6), '#e8a04a', 1.6); shape(c, poly(5.4, -30.8, 10, -37.2, 11.4, -27.6), '#e8a04a', 1.6);
    shape(c, poly(-1.6, -30, -1.4, -34.4, 1.6, -30.8), '#fff7ea', 0); shape(c, poly(7, -31, 9.6, -34.6, 10.2, -29.4), '#fff7ea', 0);
    shape(c, el(7.4, -20.4, 6, 4.2), '#fff7ea', 0);
    shape(c, el(11.6, -21.6, 3.6, 2.6), '#fff7ea', 1.2); dot(c, 14.4, -22.4, 1.5, OL);
    shape(c, el(3, -25.6, 2.4, 2), '#fff', 1); dot(c, 4.3, -25.6, 1, OL);
    shape(c, el(8.6, -25.6, 2.2, 1.9), '#fff', 1); dot(c, 9.8, -25.6, 0.9, OL);
    dot(c, 2.4, -28.6, 1.1, '#fff7ea'); dot(c, 8.4, -28.6, 1, '#fff7ea');
    c.beginPath(); c.moveTo(9.6, -19.4); c.quadraticCurveTo(11.6, -17.6, 13.6, -19.4); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
  },
  gifblaster(c) {
    shape(c, rr(-7, -19, 14, 16, 3.4), '#f97316');
    shape(c, el(-8.6, -12, 2.6, 5, 0.25), '#f97316');
    shape(c, rr(3, -17, 19, 6.4, 2.6), '#8b5cf6'); shape(c, rr(6, -12, 3.6, 5, 1), '#6d28d9', 1.2);
    shape(c, el(22.4, -13.8, 2.6, 3.6), '#ffe14d', 1.3); line(c, [8, -15.6, 18, -15.6], '#c4b5fd', 1);
    shape(c, el(5, -13, 2.6, 2.6), '#e5e7eb', 1.2);
    shape(c, rr(-3, -21.6, 6, 3.4, 1), '#9ca3af', 1.2);
    shape(c, rr(-14.5, -36, 7, 12, 2), '#d1d5db', 1.5);
    shape(c, rr(-11.5, -39, 23, 19, 3.4), '#e5e7eb');
    shape(c, rr(-8.6, -36.4, 17, 13.6, 2.8), '#1e3a8a', 1.4);
    c.fillStyle = '#7be04a'; c.fillRect(-5, -33.4, 2.2, 3); c.fillRect(2.6, -33.4, 2.2, 3);
    c.beginPath(); c.arc(-0.2, -28.6, 3.4, 0.15, Math.PI - 0.15); c.closePath(); c.fill();
    dot(c, 7, -21.8, 0.9, '#ff3348');
    line(c, [-3, -39, -7, -46], OL, 1.6); line(c, [3, -39, 7, -46], OL, 1.6); dot(c, -7.2, -46.6, 1.6, '#ff3df0'); dot(c, 7.2, -46.6, 1.6, '#22e3ff');
  },
  synthcat(c) {
    c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(-17, -6, -15, -20); c.strokeStyle = OL; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#f59e0b'; c.lineWidth = 3; c.stroke();
    shape(c, el(0, -12, 8.6, 9), '#f59e0b');
    line(c, [-6, -16, -3, -14], '#d97706', 1.4); line(c, [-7, -11, -4, -10], '#d97706', 1.4);
    shape(c, el(0, -26.5, 9, 8), '#f59e0b');
    shape(c, poly(-8, -29, -7, -38, -2, -32.5), '#f59e0b', 1.6); shape(c, poly(2, -32.5, 7, -38, 8, -29), '#f59e0b', 1.6);
    shape(c, poly(-6.6, -30.6, -6.2, -35.4, -3.6, -32.6), '#f9a8d4', 0); shape(c, poly(3.6, -32.6, 6.2, -35.4, 6.6, -30.6), '#f9a8d4', 0);
    line(c, [-2, -33, -1, -30.6], '#d97706', 1.2); line(c, [2, -33, 1, -30.6], '#d97706', 1.2);
    shape(c, poly(-7.6, -29.6, 8, -29.6, 6.6, -25.6, 1.2, -25.6, 0, -27, -1.2, -25.6, -6.2, -25.6), '#111827', 1.1);
    line(c, [-6.4, -28.6, -1.6, -28.6], '#ff3df0', 0.9); line(c, [1.6, -28.6, 6.4, -28.6], '#22e3ff', 0.9);
    shape(c, poly(-0.9, -24.6, 0.9, -24.6, 0, -23.6), '#f472b6', 0);
    c.beginPath(); c.moveTo(-2, -22.4); c.quadraticCurveTo(-1, -21.4, 0, -22.4); c.quadraticCurveTo(1, -21.4, 2, -22.4); c.strokeStyle = OL; c.lineWidth = 0.9; c.stroke();
    line(c, [-5, -23.6, -11, -24.6], OL, 0.6); line(c, [-5, -22.8, -11, -22], OL, 0.6); line(c, [5, -23.6, 11, -24.6], OL, 0.6); line(c, [5, -22.8, 11, -22], OL, 0.6);
    c.save(); c.translate(3, -13); c.rotate(-0.35);
    shape(c, rr(-14, -4.5, 26, 9, 3), '#ec4899');
    shape(c, rr(-10, -2.6, 15, 5, 1), '#fff', 1); c.fillStyle = OL; for (let i = 1; i < 6; i++) c.fillRect(-10 + i * 2.5, -2.6, 0.7, 3);
    shape(c, rr(12, -2.4, 12, 4.4, 1.6), '#ec4899', 1.4); dot(c, 22.4, -0.2, 1.4, '#22e3ff');
    dot(c, -12, 0, 1.3, '#22e3ff');
    c.restore();
    shape(c, el(-3.4, -15.4, 2.6, 2.4), '#f59e0b', 1.2); shape(c, el(4, -18, 2.6, 2.4), '#f59e0b', 1.2);
  },
  trollbot(c) {
    shape(c, rr(-14, -33, 28, 29, 6.4), '#6b7280');
    shape(c, rr(-8, -27, 16, 12, 3), '#4b5563', 1.4);
    dot(c, -4, -21, 1.8, '#ff3348'); dot(c, 0.4, -21, 1.8, '#ffe14d'); dot(c, 4.8, -21, 1.8, '#7be04a');
    shape(c, el(-15.4, -19, 4.4, 8, 0.4), '#6b7280'); shape(c, el(-12, -13.2, 3.4, 3.4), '#9ca3af', 1.3);
    shape(c, rr(12, -27, 12, 5.4, 2.4), '#6b7280'); shape(c, rr(22.6, -26.4, 5, 2.4, 1.2), '#9ca3af', 1.1);
    shape(c, rr(-12.5, -51, 25, 19, 5), '#9ca3af');
    shape(c, rr(-9.6, -48, 19.2, 13, 3), '#111827', 1.3);
    c.beginPath(); c.moveTo(-7.6, -42.4); c.quadraticCurveTo(0, -33.4, 7.6, -42.4); c.quadraticCurveTo(0, -39.4, -7.6, -42.4); c.closePath(); c.fillStyle = '#e5e7eb'; c.fill();
    c.strokeStyle = '#111827'; c.lineWidth = 0.7; c.beginPath(); for (let xx = -5; xx <= 5; xx += 2.5) { c.moveTo(xx, -42); c.lineTo(xx, -38); } c.stroke();
    c.beginPath(); c.arc(-4, -44, 2, Math.PI * 1.1, Math.PI * 1.9); c.moveTo(6, -44); c.arc(4, -44, 2, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#7be04a'; c.lineWidth = 1.4; c.stroke();
    line(c, [8, -51, 10, -59], OL, 1.6);
    shape(c, rr(10, -61.5, 12, 6.4, 1), '#ff3348', 1.2); txt(c, 'LOL', 16, -58.2, 4.6, '#fff');
  },
  stonks(c) {
    line(c, [12, -14, 15.5, -42], OL, 3.4); line(c, [12, -14, 15.5, -42], '#8a5a33', 1.8);
    shape(c, rr(6, -55, 22, 15, 2), '#fff', 1.5);
    c.strokeStyle = '#d1d5db'; c.lineWidth = 0.6; c.beginPath(); for (let xx = 10; xx < 28; xx += 4) { c.moveTo(xx, -54); c.lineTo(xx, -41); } c.stroke();
    c.beginPath(); c.moveTo(8, -43); c.lineTo(13, -47); c.lineTo(16, -45); c.lineTo(24, -52); c.strokeStyle = '#16a34a'; c.lineWidth = 2; c.stroke();
    shape(c, poly(21, -53.4, 26, -54, 25.2, -49), '#16a34a', 0);
    shape(c, c => { c.moveTo(-10, -26); c.quadraticCurveTo(-12, -12, -10.5, -3); c.quadraticCurveTo(0, 0, 10.5, -3); c.quadraticCurveTo(12, -12, 10, -26); c.quadraticCurveTo(0, -28.5, -10, -26); c.closePath(); }, '#1e3a8a');
    shape(c, poly(-4, -26.6, 4, -26.6, 0, -18), '#fff', 1.2);
    shape(c, poly(-1.4, -25, 1.4, -25, 2, -13, 0, -10.6, -2, -13), '#dc2626', 1.1);
    shape(c, el(-11, -16, 3.4, 7, 0.2), '#1e3a8a'); shape(c, el(-11.6, -9.4, 2.8, 2.8), '#f1c27d', 1.3);
    shape(c, el(10.5, -18, 3.4, 6, -0.4), '#1e3a8a'); shape(c, el(12.4, -14, 2.8, 2.8), '#f1c27d', 1.3);
    shape(c, el(0, -35.5, 8.6, 9.6), '#f5d0b0');
    shape(c, el(-3.6, -40.6, 3, 2, -0.4), 'rgba(255,255,255,.7)', 0);
    shape(c, el(-8.8, -34, 1.6, 2.6), '#f5d0b0', 1.2);
    dot(c, 1.6, -35.6, 1.1, OL); dot(c, 6, -35.6, 1.1, OL);
    line(c, [-0.4, -38.6, 3, -38.2], OL, 1); line(c, [4.6, -38.2, 7.6, -38.6], OL, 1);
    shape(c, el(4.4, -32.4, 1.4, 1.2), '#e8b494', 0.8);
    line(c, [1.4, -29.6, 6.6, -29.8], OL, 1.1);
  },
  chonkcat(c) {
    shape(c, c => { c.moveTo(-24, -6); c.quadraticCurveTo(-34, -2, -30, 4); c.quadraticCurveTo(-10, 5, 8, 3); c.quadraticCurveTo(-12, 1, -22, -2); c.closePath(); }, '#ea8a2a', 1.8);
    shape(c, c => { c.moveTo(-24, -4); c.quadraticCurveTo(-29, -30, -11, -38); c.quadraticCurveTo(6, -44, 18, -36); c.quadraticCurveTo(28, -26, 24, -4); c.quadraticCurveTo(0, 2, -24, -4); c.closePath(); }, '#f59e0b');
    c.strokeStyle = '#d97706'; c.lineWidth = 2.4; for (const [sx, sy] of [[-20, -24], [-17, -32], [-21, -15]]) { c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 5, sy + 1, sx + 7, sy - 2); c.stroke(); }
    shape(c, el(7, -13, 13, 10), '#fde7c0', 0);
    shape(c, el(4, -3, 5.4, 3.6), '#fde7c0', 1.5); shape(c, el(15.5, -3, 5.4, 3.6), '#fde7c0', 1.5);
    line(c, [3, -4.6, 3, -1.8], OL, 0.8); line(c, [5.4, -4.6, 5.4, -1.8], OL, 0.8); line(c, [14.5, -4.6, 14.5, -1.8], OL, 0.8); line(c, [17, -4.6, 17, -1.8], OL, 0.8);
    shape(c, poly(-5.4, -44, -4.4, -56, 2.6, -48.6), '#f59e0b', 1.8); shape(c, poly(10.4, -48.6, 17.4, -56, 18.2, -43.6), '#f59e0b', 1.8);
    shape(c, poly(-4, -46, -3.6, -52.4, 0.6, -48.4), '#f9a8d4', 0); shape(c, poly(12.2, -48.4, 16.4, -52.4, 16.6, -45.6), '#f9a8d4', 0);
    shape(c, el(6.5, -40, 13.5, 11), '#f59e0b');
    c.strokeStyle = '#d97706'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, -50); c.lineTo(4.5, -46); c.moveTo(6.5, -51); c.lineTo(6.5, -46.4); c.moveTo(9, -50); c.lineTo(8.5, -46); c.stroke();
    shape(c, el(1.6, -40.6, 3.2, 2.6), '#fff7d6', 1.1); shape(c, el(11.6, -40.6, 3.2, 2.6), '#fff7d6', 1.1);
    dot(c, 2.4, -40, 1.3, OL); dot(c, 12.4, -40, 1.3, OL);
    shape(c, c => { c.moveTo(-1.8, -41.6); c.lineTo(5, -42.6); c.lineTo(5, -44); c.lineTo(-1.8, -43.6); c.closePath(); }, '#f59e0b', 0);
    shape(c, c => { c.moveTo(8.2, -42.6); c.lineTo(15, -41.6); c.lineTo(15, -43.6); c.lineTo(8.2, -44); c.closePath(); }, '#f59e0b', 0);
    line(c, [-1.8, -42, 5, -42.8], OL, 1.3); line(c, [8.2, -42.8, 15, -42], OL, 1.3);
    shape(c, el(6.6, -34.6, 5, 3.4), '#fde7c0', 0);
    shape(c, poly(5.2, -36.8, 8, -36.8, 6.6, -35.2), '#f472b6', 0.9);
    c.beginPath(); c.moveTo(4.4, -33.6); c.quadraticCurveTo(5.5, -32.4, 6.6, -33.6); c.quadraticCurveTo(7.7, -32.4, 8.8, -33.6); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    line(c, [0, -35, -8, -36.4], OL, 0.7); line(c, [0, -34, -8, -33], OL, 0.7); line(c, [13, -35, 21, -36.4], OL, 0.7); line(c, [13, -34, 21, -33], OL, 0.7);
  },
  m_tower(c) {
    shape(c, rr(-20, -30, 40, 29, 4), '#e7dcc4');
    shape(c, rr(-15, -26, 30, 19, 3), '#1e3a8a', 1.4);
    dot(c, -5, -20, 1.6, '#ffe14d'); dot(c, 5, -20, 1.6, '#ffe14d'); c.beginPath(); c.arc(0, -16, 4.4, 0.2, Math.PI - 0.2); c.strokeStyle = '#ffe14d'; c.lineWidth = 1.6; c.stroke();
    dot(c, 15.5, -4.5, 1.2, '#7be04a');
    shape(c, rr(-16, -54, 32, 25, 4), '#c4b5fd');
    shape(c, rr(-12, -50.5, 24, 17.5, 3), '#111827', 1.4);
    txt(c, 'XD', 0, -41.6, 9, '#7be04a');
    shape(c, rr(-13, -74, 26, 21, 4), '#fda4af');
    shape(c, rr(-9.5, -71, 19, 15, 3), '#ffe14d', 1.4);
    c.beginPath(); c.arc(-3.6, -65.6, 1.8, Math.PI * 1.1, Math.PI * 1.9); c.moveTo(5.4, -65.6); c.arc(3.6, -65.6, 1.8, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, c => { c.moveTo(-5, -62.6); c.quadraticCurveTo(0, -56, 5, -62.6); c.closePath(); }, '#5a1530', 1);
    shape(c, el(-8, -64, 1.4, 2.2), '#60a5fa', 0.8); shape(c, el(8, -64, 1.4, 2.2), '#60a5fa', 0.8);
    shape(c, poly(-7, -74, 0, -90, 7, -74), '#22e3ff', 1.6);
    line(c, [-4, -79, 4, -78], '#ff3df0', 1.4); line(c, [-2, -84, 2.6, -83.4], '#ffe14d', 1.4);
    dot(c, 0, -90.6, 2.4, '#ff3df0');
  },
  m_base(c) {
    shape(c, rr(-54, -9, 108, 11, 4), '#9ca3af');
    shape(c, rr(-46, -70, 92, 63, 6), '#e7dcc4');
    shape(c, rr(-38, -62, 34, 5, 1.5), '#9ca3af', 1.3); shape(c, rr(-38, -54, 34, 5, 1.5), '#9ca3af', 1.3);
    line(c, [-34, -59.5, -10, -59.5], OL, 1.2);
    shape(c, el(30, -58, 5, 5), '#d1d5db', 1.5); dot(c, 30, -58, 2, '#7be04a');
    c.strokeStyle = '#b9ac90'; c.lineWidth = 1.4; c.beginPath(); for (let y = -44; y < -14; y += 5) { c.moveTo(20, y); c.lineTo(40, y); } c.stroke();
    shape(c, c => { c.moveTo(-14, -7); c.lineTo(-14, -30); c.arc(0, -30, 14, Math.PI, 0); c.lineTo(14, -7); c.closePath(); }, '#6d28d9', 1.8);
    shape(c, rr(-10, -24, 20, 17, 2), '#a78bfa', 1.2); dot(c, 6, -15, 1.4, '#ffe14d');
    shape(c, el(-30, -30, 8, 8), '#ffe14d', 1.6); dot(c, -32.6, -32, 1.2, OL); dot(c, -27.4, -32, 1.2, OL); c.beginPath(); c.arc(-30, -29, 4, 0.2, Math.PI - 0.2); c.closePath(); c.fillStyle = '#5a1530'; c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
    shape(c, c => { rrPath(c, -34, -110, 68, 30, 12); }, '#fff', 2);
    shape(c, poly(-6, -81, -12, -70, 4, -81), '#fff', 0); line(c, [-6, -81, -12, -70, 4, -81.4], OL, 2);
    txt(c, 'LOL', 0, -94, 18, '#7c3aed');
    shape(c, poly(36, -64, 36, -86, 50, -74, 43, -73, 47, -66, 44, -64.6, 40.4, -71.4), '#fff', 1.6);
  },
});

;
// Fans Of · Arte: los dibujos de Gamer (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  campero(c) {
    for (const [x, y, r, col] of [[-10, -12, 8, '#4d7c0f'], [10, -12, 8, '#4d7c0f'], [0, -10, 9, '#3f6212'], [-9, -24, 9, '#65a30d'], [9, -24, 9, '#4d7c0f'], [0, -32, 10, '#65a30d'], [-6, -38, 6, '#4d7c0f'], [7, -38, 6, '#3f6212']]) shape(c, el(x, y, r, r * 0.92), col, 1.8);
    for (const [x, y] of [[-12, -18], [12, -30], [-4, -42], [6, -16], [-2, -26]]) line(c, [x, y, x + 2, y - 4], '#a3e635', 1.3);
    shape(c, rr(-7, -30, 14, 5.6, 2.6), '#1f2937', 1.4);
    shape(c, el(-3.2, -27.4, 2, 1.6), '#fff', 0); shape(c, el(3.2, -27.4, 2, 1.6), '#fff', 0);
    dot(c, -2.6, -27.3, 1, OL); dot(c, 3.8, -27.3, 1, OL);
    line(c, [13, -18, 22, -24], OL, 3.4); line(c, [13, -18, 22, -24], '#9ca3af', 1.8);
    line(c, [19, -21, 21, -18], OL, 2);
  },
  sp_critico(c) { spBg(c, 'd'); c.beginPath(); starPath(c, 0, -24, 18, 8, 8); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = OL; c.stroke(); c.save(); c.translate(0, -24); c.rotate(0.75); shape(c, poly(-2, -15, 2, -15, 2.6, 6, 0, 9, -2.6, 6), '#e5e7eb', 1.6); shape(c, rr(-6, 5, 12, 3, 1.2), '#7b2cbf', 1.4); shape(c, rr(-1.6, 8, 3.2, 6, 1), '#5b3a1c', 1.2); c.restore(); otxt(c, 'CRIT', 0, -6, 7, '#e63946'); },
  sp_review(c) { spBg(c, 'c'); for (let i = 0; i < 5; i++) { c.beginPath(); starPath(c, -16 + i * 8, -26, 4.6, 2, 5); c.fillStyle = i ? '#3e2363' : '#ffe14d'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = OL; c.stroke(); } otxt(c, '1/10', 0, -10, 10, '#ff4b5c'); otxt(c, 'NO COMPRAR', 0, -40, 6.5, '#fff6ea'); },
  sp_energetica(c) { spBg(c, 'h'); shape(c, rr(-9, -38, 18, 29, 3), '#22c55e', 2.2); shape(c, rr(-9, -38, 18, 4, 1.6), '#cbd5e1', 1.4); shape(c, rr(-9, -13, 18, 4, 1.6), '#cbd5e1', 1.4); shape(c, poly(1, -32, -5, -22, -1, -22, -3, -14, 5, -25, 1, -25, 3, -32), '#ffe14d', 1.2); },
  sp_ping(c) { spBg(c, 'c'); for (const [r, a] of [[16, 1], [11, 1], [6, 1]]) { c.beginPath(); c.arc(0, -12, r, Math.PI * 1.22, Math.PI * 1.78); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#ff4b5c'; c.stroke(); } dot(c, 0, -12, 2.6, OL); dot(c, 0, -12, 1.6, '#ff4b5c'); otxt(c, '999', 0, -36, 9, '#fff6ea'); },
  /* ---------- v0.9.13: Comunidad Gamer ---------- */
  progamer(c) {
    c.save(); c.translate(18, -30); c.rotate(0.45);
    shape(c, rr(-3, -2, 6, 8, 1.4), '#1f2937', 1.3);
    shape(c, rr(-5, -30, 10, 28, 2), '#111827', 1.6);
    ['#ff3348', '#ffcb3d', '#7be04a', '#22e3ff', '#a855f7', '#ff3df0'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-3.4, -27.6 + i * 4.3, 2.6, 2.6); c.fillRect(0.6, -27.6 + i * 4.3, 2.6, 2.6); });
    c.restore();
    shape(c, c => { c.moveTo(-12, -33); c.quadraticCurveTo(-16, -17, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -17, 12, -33); c.quadraticCurveTo(0, -37, -12, -33); c.closePath(); }, '#111827');
    c.save(); c.beginPath(); c.moveTo(-12, -33); c.quadraticCurveTo(-16, -17, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -17, 12, -33); c.quadraticCurveTo(0, -37, -12, -33); c.closePath(); c.clip();
    c.fillStyle = '#22c55e'; c.beginPath(); c.moveTo(-16, -27); c.lineTo(16, -15); c.lineTo(16, -10); c.lineTo(-16, -22); c.closePath(); c.fill(); c.restore();
    txt(c, '1', 1, -27, 8, '#fff');
    shape(c, rr(-13, -9, 26, 4, 1.4), '#22c55e', 1.3);
    shape(c, rr(-12.6, -15.6, 5, 8, 1.4), '#a3e635', 1.2);
    shape(c, el(-13.6, -22, 4.4, 8, 0.25), '#111827'); shape(c, el(-14.6, -14.6, 3.2, 3.2), '#f1c27d', 1.3);
    shape(c, el(13.6, -25, 4.4, 7, -0.6), '#111827'); shape(c, el(16.4, -29.6, 3.4, 3.4), '#f1c27d', 1.3);
    shape(c, el(0, -43, 9, 8.6), '#f1c27d');
    shape(c, poly(-9, -45, -10, -52, -5, -49, -4, -55, 0, -50, 3, -56, 5, -50, 9, -53, 9, -45, 0, -49), '#7c3aed', 1.5);
    c.beginPath(); c.arc(0, -43, 10.4, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = OL; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#22c55e'; c.lineWidth = 2.2; c.stroke();
    shape(c, rr(-12, -47, 5, 9, 2), '#1f2937', 1.4); shape(c, rr(7, -47, 5, 9, 2), '#1f2937', 1.4);
    c.beginPath(); c.moveTo(9, -40); c.quadraticCurveTo(8, -35, 3, -35.4); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke(); dot(c, 3, -35.4, 1.3, '#22c55e');
    dot(c, -3, -43.4, 1.4, OL); dot(c, 3.6, -43.4, 1.4, OL);
    line(c, [-5.6, -46, -1, -45.4], OL, 1.4); line(c, [6, -46, 1.6, -45.4], OL, 1.4);
    line(c, [-1, -38.6, 2.6, -38.8], OL, 1.2);
  },
  noobs(c) {
    shape(c, c => { c.moveTo(-7, -17); c.lineTo(7, -17); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#f97316');
    shape(c, rr(-4, -14.6, 8, 8, 1), '#fff', 1); c.fillStyle = '#dc2626'; c.fillRect(-2, -13, 1.8, 5.4); c.fillRect(-2, -9.4, 4.2, 1.8);
    shape(c, el(8, -9, 2.4, 2.4), '#f1c27d', 1.2); shape(c, el(-8, -9, 2.4, 2.4), '#f1c27d', 1.2);
    shape(c, el(0, -22, 6.6, 6.2), '#f1c27d');
    shape(c, el(-2.4, -22.6, 1.8, 2), '#fff', 1); shape(c, el(2.8, -22.6, 1.8, 2), '#fff', 1);
    dot(c, -2, -22.4, 0.9, OL); dot(c, 3.2, -22.4, 0.9, OL);
    shape(c, el(0.4, -18.6, 1.6, 1.2), '#7f1d1d', 0.9);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -31, 0, -31); c.quadraticCurveTo(6.6, -31, 6.6, -24); c.closePath(); }, '#3b82f6', 0);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -31, 0, -31); c.lineTo(0, -24); c.closePath(); }, '#ef4444', 0);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -31, 0, -31); c.quadraticCurveTo(6.6, -31, 6.6, -24); c.closePath(); }, null, 1.4);
    line(c, [0, -31, 0, -34], OL, 1.2);
    shape(c, el(-3.6, -34.4, 3.6, 1.2), '#ffcb3d', 1); shape(c, el(3.6, -34.4, 3.6, 1.2), '#22c55e', 1);
  },
  speedrunner(c) {
    line(c, [-20, -24, -12, -24], 'rgba(255,255,255,.85)', 1.6); line(c, [-22, -16, -13, -16], 'rgba(255,255,255,.85)', 1.6); line(c, [-18, -8, -11, -8], 'rgba(255,255,255,.85)', 1.6);
    shape(c, el(-8.6, -18, 3.4, 6, 0.8), '#16a34a');
    shape(c, c => { c.moveTo(-6, -28); c.quadraticCurveTo(-10, -16, -8, -4); c.quadraticCurveTo(0, -1, 8, -4); c.quadraticCurveTo(10, -18, 6, -28); c.quadraticCurveTo(0, -31, -6, -28); c.closePath(); }, '#16a34a');
    line(c, [-5, -26, -6, -6], '#fff', 1.4); line(c, [5, -26, 6, -6], '#fff', 1.4);
    shape(c, el(9, -20, 3.6, 6.4, -0.8), '#16a34a');
    shape(c, el(14.6, -24, 4, 4), '#e5e7eb', 1.4); line(c, [14.6, -24, 14.6, -26.4], OL, 1); line(c, [14.6, -24, 16.4, -24], OL, 1); shape(c, rr(13.6, -29.6, 2, 2, 0.5), '#9ca3af', 0.8);
    shape(c, el(1.6, -33.6, 7, 6.6), '#e0a872');
    shape(c, c => { c.moveTo(-5.4, -38); c.quadraticCurveTo(-4, -43, 3, -42); c.quadraticCurveTo(9, -41, 8.6, -37.6); c.closePath(); }, '#78350f', 1.3);
    shape(c, rr(-5.4, -37.6, 14, 3, 1.2), '#dc2626', 1.2);
    shape(c, poly(-5, -36.4, -10, -34, -9.6, -38.4), '#dc2626', 1);
    dot(c, 0.6, -33.4, 1.1, OL); dot(c, 5.4, -33.4, 1.1, OL);
    c.beginPath(); c.arc(3.4, -30.6, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
  },
  modder(c) {
    line(c, [10, -16, 18, -32], OL, 3.6); line(c, [10, -16, 18, -32], '#9ca3af', 2);
    shape(c, el(19, -34, 4, 4), '#9ca3af', 1.4); shape(c, rr(17.4, -39.4, 3.2, 4, 0.6), '#1f2937', 0);
    shape(c, rr(-15, -30, 8, 20, 2), '#4b5563');
    shape(c, c => { c.moveTo(-9, -29); c.quadraticCurveTo(-12, -15, -10, -3); c.quadraticCurveTo(0, 0, 10, -3); c.quadraticCurveTo(12, -15, 9, -29); c.quadraticCurveTo(0, -32, -9, -29); c.closePath(); }, '#0d9488');
    txt(c, '{ }', 0, -17, 6.4, '#ccfbf1');
    shape(c, el(10, -18, 3, 3), '#e0a872', 1.3);
    shape(c, el(0, -37, 7.6, 7.2), '#e0a872');
    shape(c, poly(-8, -39, -9, -45, -4, -43, -2, -47, 2, -44, 6, -47, 7, -42, 8.6, -39, 0, -42), '#57534e', 1.3);
    c.beginPath(); c.arc(-3, -37.6, 2.8, 0, Math.PI * 2); c.moveTo(6.6, -37.6); c.arc(3.8, -37.6, 2.8, 0, Math.PI * 2); c.fillStyle = 'rgba(220,240,255,.7)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = OL; c.stroke();
    dot(c, -3, -37.4, 0.9, OL); dot(c, 3.8, -37.4, 0.9, OL);
    c.beginPath(); c.arc(0.6, -33.2, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
  },
  coleccionista(c) {
    shape(c, rr(-17, -34, 12, 26, 3), '#92400e');
    for (const [x, y, col] of [[-18, -42, '#2563eb'], [-14, -45, '#dc2626'], [-10, -41, '#16a34a']]) shape(c, rr(x, y, 5, 11, 0.8), col, 1.2);
    shape(c, c => { c.moveTo(-8, -28); c.quadraticCurveTo(-11, -15, -9, -3); c.quadraticCurveTo(0, 0, 9, -3); c.quadraticCurveTo(11, -15, 8, -28); c.quadraticCurveTo(0, -31, -8, -28); c.closePath(); }, '#f59e0b');
    shape(c, el(0, -16, 4.6, 4.6), '#e5e7eb', 1.2); dot(c, 0, -16, 1.2, OL);
    shape(c, rr(-9, -31, 3.4, 22, 1.2), '#78350f', 1);
    shape(c, el(10, -22, 3.6, 6.6, -0.6), '#f59e0b');
    shape(c, el(15, -28, 6, 6), '#e5e7eb', 1.5);
    c.beginPath(); c.arc(15, -28, 4.2, -0.6, 0.9); c.strokeStyle = '#ff8fd0'; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.arc(15, -28, 4.2, 2.4, 3.6); c.strokeStyle = '#7dd3fc'; c.stroke();
    dot(c, 15, -28, 1.5, OL);
    shape(c, el(0, -36, 7.4, 7), '#f1c27d');
    shape(c, rr(-5.6, -38.6, 11.6, 3.4, 1.2), 'rgba(220,240,255,.7)', 1.2); line(c, [0.2, -38.4, 0.2, -35.4], OL, 1);
    dot(c, -2.6, -37, 0.9, OL); dot(c, 3.2, -37, 0.9, OL);
    c.beginPath(); c.arc(0.6, -32.6, 1.8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.1; c.stroke();
    shape(c, c => { c.moveTo(-7, -39); c.quadraticCurveTo(-6, -46, 0, -45.6); c.quadraticCurveTo(7, -46, 7.4, -39); c.closePath(); }, '#1d4ed8', 1.4);
    shape(c, rr(4, -40.6, 9, 2.6, 1.2), '#1d4ed8', 1.2);
  },
  ragequitter(c) {
    shape(c, rr(-15, -44, 12, 30, 4), '#dc2626'); shape(c, rr(-13, -40, 8, 6, 2), '#111827', 1);
    shape(c, c => { c.moveTo(-10, -32); c.quadraticCurveTo(-14, -17, -11, -3); c.quadraticCurveTo(0, 0, 11, -3); c.quadraticCurveTo(14, -17, 10, -32); c.quadraticCurveTo(0, -35, -10, -32); c.closePath(); }, '#4b5563');
    shape(c, rr(-6, -24, 12, 7, 2), '#374151', 1.1);
    shape(c, el(12, -22, 4, 6.6, -0.6), '#4b5563');
    c.save(); c.translate(17, -28); c.rotate(0.3);
    shape(c, c => { c.moveTo(-6, -2); c.quadraticCurveTo(-7, 4, -3, 4); c.lineTo(-1, 1); c.lineTo(-0.4, -3); c.closePath(); }, '#1f2937', 1.2);
    shape(c, c => { c.moveTo(1, -3); c.lineTo(1.6, 1); c.lineTo(3.6, 4); c.quadraticCurveTo(7, 4, 6, -2); c.closePath(); }, '#1f2937', 1.2);
    dot(c, -3.4, -0.4, 0.9, '#ff3348'); dot(c, 3.6, -0.4, 0.9, '#22e3ff');
    c.restore();
    c.beginPath(); c.arc(0, -30, 8, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#9ca3af'; c.lineWidth = 1.6; c.stroke();
    shape(c, el(0.5, -40, 8.6, 8.2), '#f87171');
    shape(c, poly(-8, -43, -7, -49, -3, -47, 0, -50, 3, -47, 7, -49, 9, -43, 0.5, -46), '#1f2937', 1.3);
    line(c, [-5, -44, -0.6, -42.4], OL, 1.8); line(c, [7, -44, 2.6, -42.4], OL, 1.8);
    dot(c, -2.4, -40.6, 1.3, OL); dot(c, 4, -40.6, 1.3, OL);
    shape(c, rr(-3.4, -36.4, 8, 3.4, 1.2), '#fff', 1.1); line(c, [-3.4, -34.7, 4.6, -34.7], OL, 0.8);
    for (const [x, y] of [[-9, -52], [10, -53]]) { c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x - 3, y, x, y - 3); c.quadraticCurveTo(x + 3, y - 6, x, y - 9); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.stroke(); }
  },
  recreativa(c) {
    line(c, [-15, -34, -24, -22], OL, 4); line(c, [-15, -34, -24, -22], '#7c3aed', 2.2); shape(c, el(-24.6, -20.6, 4, 4), '#f1c27d', 1.4);
    line(c, [15, -34, 24, -26], OL, 4); line(c, [15, -34, 24, -26], '#7c3aed', 2.2); shape(c, el(24.6, -25, 4, 4), '#f1c27d', 1.4);
    shape(c, c => { c.moveTo(-16, -4); c.lineTo(-16, -40); c.lineTo(-13, -62); c.lineTo(13, -62); c.lineTo(16, -40); c.lineTo(16, -4); c.closePath(); }, '#7c3aed');
    shape(c, rr(-14, -68, 28, 8, 2), '#1f2937', 1.6);
    txt(c, 'ARCADE', 0, -63.6, 6.4, '#ffe14d');
    shape(c, rr(-11, -57, 22, 17, 2), '#111827', 1.6);
    c.fillStyle = '#7be04a'; c.fillRect(-7, -53, 4, 4); c.fillRect(3, -53, 4, 4); c.fillRect(-6, -46, 12, 2); c.fillRect(-7, -48, 2, 2); c.fillRect(5, -48, 2, 2);
    shape(c, c => { c.moveTo(-17, -40); c.lineTo(17, -40); c.lineTo(19, -33); c.lineTo(-19, -33); c.closePath(); }, '#4c1d95', 1.6);
    line(c, [-8, -37, -9, -42], OL, 1.6); dot(c, -9.2, -42.6, 2, '#ef4444');
    dot(c, 3, -36.4, 1.6, '#ffcb3d'); dot(c, 7.4, -36.4, 1.6, '#22e3ff'); dot(c, 11.8, -36.4, 1.6, '#7be04a');
    shape(c, rr(-5, -27, 10, 12, 1.4), '#1f2937', 1.4); shape(c, rr(-1, -24, 2, 6, 0.6), '#ffcb3d', 0);
    txt(c, 'INSERT COIN', 0, -9.4, 4, '#ffe14d');
  },
  g_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#1f2937');
    shape(c, rr(-15, -70, 30, 63, 3), '#111827');
    shape(c, rr(-12, -66, 18, 55, 2), 'rgba(120,200,255,.18)', 1.2);
    for (const [y, col] of [[-56, '#ff3df0'], [-40, '#22e3ff'], [-24, '#7be04a']]) { c.beginPath(); c.arc(-3, y, 6, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; c.moveTo(-3, y); c.lineTo(-3 + Math.cos(a) * 5, y + Math.sin(a) * 5); } c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.1; c.stroke(); }
    shape(c, rr(8, -66, 5, 30, 1.4), '#1f2937', 1); dot(c, 10.5, -62, 1.2, '#7be04a'); dot(c, 10.5, -58, 1.2, '#ffcb3d');
    shape(c, rr(-9, -82, 18, 11, 4), '#e5e7eb');
    shape(c, el(0, -76.6, 3.6, 3.6), '#111827', 1.2); dot(c, 1, -77.6, 1.2, '#22e3ff');
    dot(c, 6, -79.6, 1, '#ff3348');
  },
  g_base(c) {
    shape(c, rr(-58, -9, 116, 10, 3), '#1f2937');
    shape(c, rr(-50, -60, 100, 52, 3), '#312e81');
    c.strokeStyle = '#4338ca'; c.lineWidth = 1.2; c.beginPath(); for (let x = -40; x < 50; x += 10) { c.moveTo(x, -58); c.lineTo(x, -10); } c.stroke();
    shape(c, poly(-56, -58, 0, -88, 56, -58), '#4c1d95', 2.2);
    line(c, [-50, -58, 50, -58], '#22e3ff', 2);
    shape(c, rr(-26, -84, 52, 26, 3), '#111827', 2);
    const g = c.createLinearGradient(0, -80, 0, -62); g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#22d3ee');
    shape(c, rr(-22, -80, 44, 18, 2), g, 1.2);
    txt(c, 'GG', 0, -70.6, 14, '#fff');
    shape(c, rr(-13, -34, 26, 26, 3), '#111827', 1.8); line(c, [0, -34, 0, -8], '#22e3ff', 1.2);
    for (const x of [-36, 36]) { shape(c, rr(x - 10, -24, 20, 3, 1), '#6b7280', 1.2); shape(c, rr(x - 7, -36, 14, 10, 1.6), '#1f2937', 1.3); shape(c, rr(x - 5.6, -34.6, 11.2, 7, 1), x < 0 ? '#22e3ff' : '#ff3df0', 0); line(c, [x, -26, x, -24], OL, 1.4); }
    shape(c, rr(-14, -100, 28, 13, 3), '#22c55e', 1.6); txt(c, 'LAN', 0, -93, 10, '#052e16');
    line(c, [0, -87, 0, -84], OL, 2);
  },
});

;
// Fans Of · Arte: los dibujos de Olvidados (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  espia(c) {
    shape(c, c => { c.moveTo(-11, -28); c.quadraticCurveTo(-15, -12, -12, -4); c.lineTo(12, -4); c.quadraticCurveTo(15, -12, 11, -28); c.quadraticCurveTo(0, -31, -11, -28); c.closePath(); }, '#c8a46e');
    line(c, [0, -28, 0, -5], '#a07f4c', 1.4); line(c, [-11, -16, 11, -16], '#8a6a3c', 2.4);
    shape(c, rr(-1.6, -17.6, 3.2, 3.2, 0.6), '#ffcb3d', 1);
    shape(c, poly(-6, -28, 0, -20, 6, -28, 3, -29, 0, -25, -3, -29), '#9a7a48', 1.3);
    shape(c, el(0, -34, 7.6, 7.4), '#f1c9a5', 1.8);
    shape(c, rr(-7.4, -36.6, 6.4, 3.4, 1.2), '#111827', 1.2); shape(c, rr(1, -36.6, 6.4, 3.4, 1.2), '#111827', 1.2);
    line(c, [-1, -35.2, 1, -35.2], OL, 1.2);
    shape(c, c => { c.moveTo(-5, -30.4); c.quadraticCurveTo(0, -32, 5, -30.4); c.quadraticCurveTo(0, -29.4, -5, -30.4); c.closePath(); }, '#5b3a1c', 1);
    shape(c, el(0, -40.4, 14, 3), '#4b5563', 1.8);
    shape(c, c => { c.moveTo(-8, -40); c.quadraticCurveTo(-8, -49, 0, -49); c.quadraticCurveTo(8, -49, 8, -40); c.closePath(); }, '#4b5563', 1.8);
    shape(c, rr(-8, -43, 16, 2.6, 1), '#1f2937', 0);
    c.save(); c.translate(12, -10); c.rotate(-0.25);
    shape(c, rr(-5, -6, 10, 8, 1.4), '#fff6ea', 1.4);
    txt(c, 'X', 0, -2, 7, '#e63946');
    c.restore();
  },
  sp_cartuchos(c) { spBg(c, 'd'); for (const [x, y, rot] of [[-5, -18, -0.25], [6, -26, 0.3]]) { c.save(); c.translate(x, y); c.rotate(rot); shape(c, c => { c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(8, 9); c.lineTo(6, 11); c.lineTo(-6, 11); c.lineTo(-8, 9); c.closePath(); }, '#9ca3af', 1.8); shape(c, rr(-5.6, -7, 11.2, 9, 1.2), '#ffe06a', 1.2); for (const xx of [-5, -2, 1, 4]) line(c, [xx, 8, xx, 10], '#facc15', 1.2); c.restore(); } },
  sp_parchefan(c) { spBg(c, 'h'); c.save(); c.translate(0, -23); c.rotate(-0.7); shape(c, rr(-17, -6, 34, 12, 5), '#fde68a', 2); shape(c, rr(-6, -6, 12, 12, 1.6), '#f5d58a', 1.2); for (const [x, y] of [[-12, -2], [-12, 2], [12, -2], [12, 2]]) dot(c, x, y, 0.9, '#c49a3c'); c.restore(); shape(c, c => { c.moveTo(-2.4, -23); c.bezierCurveTo(-2.4, -26, 0, -26.6, 0, -24.4); c.bezierCurveTo(0, -26.6, 2.4, -26, 2.4, -23); c.quadraticCurveTo(2.4, -21, 0, -19.6); c.quadraticCurveTo(-2.4, -21, -2.4, -23); c.closePath(); }, '#ff5fa8', 1); },
  sp_cancelado(c) { spBg(c, 'c'); shape(c, c => { c.moveTo(-11, -36); c.lineTo(11, -36); c.lineTo(11, -12); c.lineTo(8, -9); c.lineTo(-8, -9); c.lineTo(-11, -12); c.closePath(); }, '#9aa3a0', 2); shape(c, rr(-8, -32, 16, 12, 1.4), '#c9cfc6', 1.2); c.save(); c.translate(0, -22); c.rotate(-0.35); shape(c, rr(-15, -5, 30, 10, 2), 'rgba(230,57,70,.9)', 1.6); otxt(c, 'CANCEL', 0, 0.4, 7.2, '#fff6ea'); c.restore(); },
  /* ---------- v0.9.13: Olvidados (los juegos cancelados del sótano de Microblizz) ---------- */
  vikingo(c) {
    shape(c, el(-15, -25, 11, 12), '#a8672f');
    c.save(); c.beginPath(); c.ellipse(-15, -25, 11, 12, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = '#7c4a1e'; c.lineWidth = 1.2; c.beginPath(); for (const xx of [-22, -17.5, -13, -8.5]) { c.moveTo(xx, -38); c.lineTo(xx, -12); } c.stroke(); c.restore();
    c.beginPath(); c.ellipse(-15, -25, 9.6, 10.6, 0, 0, Math.PI * 2); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.stroke();
    shape(c, el(-15, -25, 3.4, 3.6), '#d1d5db', 1.3);
    line(c, [13, -8, 19, -46], OL, 4.4); line(c, [13, -8, 19, -46], '#8a5a33', 2.4);
    c.save(); c.translate(18.6, -42); c.rotate(0.15);
    shape(c, c => { c.moveTo(0, -4); c.quadraticCurveTo(12, -9, 13, 2); c.quadraticCurveTo(8, 6, 0, 3); c.closePath(); }, '#d1d5db', 1.6);
    line(c, [3, -2, 10, -3], '#9ca3af', 1);
    c.restore();
    shape(c, c => { c.moveTo(-13, -34); c.quadraticCurveTo(-18, -18, -14, -4); c.quadraticCurveTo(0, 1, 14, -4); c.quadraticCurveTo(18, -18, 13, -34); c.quadraticCurveTo(0, -39, -13, -34); c.closePath(); }, '#7c4a1e');
    shape(c, c => { c.moveTo(-14, -33); c.quadraticCurveTo(0, -27, 14, -33); c.quadraticCurveTo(12, -39, 0, -39); c.quadraticCurveTo(-12, -39, -14, -33); c.closePath(); }, '#d6c4a8', 1.6);
    shape(c, rr(-14, -14, 28, 4.6, 1.6), '#3b2a1e', 1.4); shape(c, rr(-3, -15, 6, 6.4, 1.2), '#ffcb3d', 1.2);
    shape(c, el(14, -22, 4.6, 8, -0.4), '#7c4a1e'); shape(c, el(15.5, -16, 3.8, 3.8), '#f2c29b', 1.4);
    shape(c, el(1, -44, 10.5, 10), '#f2c29b');
    shape(c, c => { c.moveTo(-9, -44); c.quadraticCurveTo(-11, -30, -4, -26); c.lineTo(-1, -21); c.lineTo(2, -26); c.quadraticCurveTo(11, -30, 11, -44); c.quadraticCurveTo(6, -37, 1, -38); c.quadraticCurveTo(-4, -37, -9, -44); c.closePath(); }, '#e2572b', 1.6);
    line(c, [-1, -32, -1, -25], '#b8401c', 1); line(c, [4, -33, 3.6, -27], '#b8401c', 1);
    shape(c, el(3.6, -42, 3, 2.6), '#e8a07a', 1.2);
    dot(c, -2, -45.5, 1.4, OL); dot(c, 6.8, -45.5, 1.4, OL);
    line(c, [-4.6, -48.6, -0.6, -47.6], OL, 1.6); line(c, [9, -48.6, 5, -47.6], OL, 1.6);
    shape(c, c => { c.moveTo(-3, -38.6); c.quadraticCurveTo(3.6, -41, 10, -38.6); c.quadraticCurveTo(3.6, -37, -3, -38.6); c.closePath(); }, '#e2572b', 1.1);
    shape(c, c => { c.moveTo(-10, -47); c.quadraticCurveTo(-10, -59, 1, -59); c.quadraticCurveTo(12, -59, 12, -47); c.closePath(); }, '#aab4c4', 1.8);
    line(c, [-10, -47.4, 12, -47.4], '#7d889e', 2); line(c, [1, -59, 1, -48], '#7d889e', 1.2);
    shape(c, c => { c.moveTo(-8, -53); c.quadraticCurveTo(-17, -54, -18, -63); c.quadraticCurveTo(-13, -59, -9, -58); c.closePath(); }, '#f5f0dc', 1.5);
    shape(c, c => { c.moveTo(10, -53); c.quadraticCurveTo(19, -54, 20, -63); c.quadraticCurveTo(15, -59, 11, -58); c.closePath(); }, '#f5f0dc', 1.5);
  },
  vikingsquad(c) {
    line(c, [9, -10, 16, -30], OL, 3.6); line(c, [9, -10, 16, -30], '#e5e7eb', 1.8); line(c, [7, -13, 12, -11], OL, 2.6); line(c, [7, -13, 12, -11], '#8a5a33', 1.2);
    shape(c, c => { c.moveTo(-8, -20); c.quadraticCurveTo(-11, -10, -9, -3); c.quadraticCurveTo(0, 0, 9, -3); c.quadraticCurveTo(11, -10, 8, -20); c.quadraticCurveTo(0, -23, -8, -20); c.closePath(); }, '#3b5b8a');
    shape(c, rr(-9, -9, 18, 3.4, 1.2), '#3b2a1e', 1.2);
    shape(c, el(9.5, -11.5, 2.8, 2.8), '#f2c29b', 1.3);
    shape(c, el(-8, -12, 7, 7.4), '#c2410c');
    c.beginPath(); c.ellipse(-8, -12, 5.6, 6, 0, 0, Math.PI * 2); c.strokeStyle = '#fcd34d'; c.lineWidth = 1.4; c.stroke(); dot(c, -8, -12, 1.8, '#fcd34d');
    shape(c, el(1, -26, 7.2, 6.8), '#f2c29b');
    shape(c, c => { c.moveTo(-6, -26); c.quadraticCurveTo(-7, -16, 1, -14); c.quadraticCurveTo(9, -16, 8, -26); c.quadraticCurveTo(4, -21.6, 1, -22.4); c.quadraticCurveTo(-2, -21.6, -6, -26); c.closePath(); }, '#f2c94c', 1.4);
    dot(c, -1.4, -27.6, 1.1, OL); dot(c, 4.6, -27.6, 1.1, OL); shape(c, el(2, -24.6, 2, 1.6), '#e8a07a', 1);
    shape(c, c => { c.moveTo(-6.6, -28.6); c.quadraticCurveTo(-6.6, -37, 1, -37); c.quadraticCurveTo(8.6, -37, 8.6, -28.6); c.closePath(); }, '#aab4c4', 1.6);
    line(c, [-6.6, -28.8, 8.6, -28.8], '#7d889e', 1.6);
    shape(c, c => { c.moveTo(-5, -32); c.quadraticCurveTo(-11, -32, -12, -39); c.quadraticCurveTo(-8.6, -36.4, -5.6, -36); c.closePath(); }, '#f5f0dc', 1.2);
    shape(c, c => { c.moveTo(7, -32); c.quadraticCurveTo(13, -32, 14, -39); c.quadraticCurveTo(10.6, -36.4, 7.6, -36); c.closePath(); }, '#f5f0dc', 1.2);
  },
  swarmbug(c) {
    c.strokeStyle = OL; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const [x0, x1] of [[-7, -12], [-1, -4], [5, 4]]) { c.beginPath(); c.moveTo(x0, -7); c.lineTo(x1, -1); c.stroke(); }
    shape(c, el(-5, -10, 8, 6.4, -0.15), '#6d28d9');
    line(c, [-9, -14.6, -7.4, -6], '#8b5cf6', 1.2); line(c, [-4.4, -15.8, -3, -5], '#8b5cf6', 1.2);
    shape(c, el(4, -11, 5.6, 5.2), '#7c3aed');
    shape(c, el(9, -12.5, 4.6, 4.2), '#8b5cf6');
    shape(c, c => { c.moveTo(12, -11); c.quadraticCurveTo(17, -12, 16, -7); c.quadraticCurveTo(14.6, -9.4, 12, -9.6); c.closePath(); }, '#f5f0dc', 1.1);
    dot(c, 10, -14, 1.5, '#a3ff7a'); dot(c, 12.2, -13, 1.1, '#a3ff7a');
    shape(c, poly(-9, -15, -7, -21, -4, -16), '#c4b5fd', 1.2); shape(c, poly(-3, -16, 0, -22, 2, -15.6), '#c4b5fd', 1.2);
    line(c, [9, -16, 7, -21], OL, 1.2); line(c, [11, -16, 12, -21], OL, 1.2);
  },
  retromarine(c) {
    shape(c, rr(-15, -36, 8, 22, 2.4), '#365314');
    shape(c, rr(-10, -32, 20, 27, 5), '#4d7c0f');
    shape(c, rr(-7, -28, 14, 10, 3), '#65a30d', 1.3);
    line(c, [-6, -23, 6, -23], '#a3e635', 1.2);
    shape(c, rr(-10, -9, 20, 4.4, 1.6), '#365314', 1.3);
    shape(c, el(-11, -30, 6.6, 5.4, -0.2), '#65a30d'); shape(c, el(11, -30, 6.6, 5.4, 0.2), '#65a30d');
    shape(c, rr(2, -22, 22, 6, 2), '#374151');
    shape(c, rr(22, -21, 6, 3.6, 1), '#1f2937', 1.2);
    shape(c, rr(8, -17, 4, 6, 1), '#1f2937', 1.2);
    dot(c, 18, -19, 1.1, '#fb923c');
    shape(c, el(4, -18, 3.6, 3.6), '#4d7c0f', 1.3);
    shape(c, rr(-8.5, -47, 17, 16, 7), '#4d7c0f');
    shape(c, rr(-2, -43, 11, 6.4, 3), '#fb923c', 1.4);
    line(c, [0, -41, 7, -41], 'rgba(255,255,255,.8)', 1.1);
    line(c, [-5, -47, -7, -52], OL, 1.6); dot(c, -7.2, -52.6, 1.8, '#a3e635');
  },
  ghostagent(c) {
    shape(c, rr(0, -23, 30, 3.6, 1.4), '#1f2937');
    shape(c, rr(8, -27, 9, 4, 1.4), '#374151', 1.2); dot(c, 16, -25, 1.2, '#22e3ff');
    shape(c, rr(4, -21, 4, 6, 1), '#1f2937', 1.2);
    shape(c, c => { c.moveTo(-8, -32); c.quadraticCurveTo(-14, -16, -12, -3); c.quadraticCurveTo(0, 0, 10, -3); c.quadraticCurveTo(11, -18, 8, -32); c.quadraticCurveTo(0, -35, -8, -32); c.closePath(); }, '#374151');
    line(c, [-3, -30, -5, -5], '#4b5563', 1.4);
    shape(c, rr(-8.4, -14, 17, 3.4, 1.2), '#111827', 1.2);
    shape(c, el(6, -20, 3, 3), '#4b5563', 1.3);
    shape(c, c => { c.moveTo(-9, -32); c.quadraticCurveTo(-11, -46, 0, -46); c.quadraticCurveTo(10, -46, 9, -32); c.quadraticCurveTo(0, -29, -9, -32); c.closePath(); }, '#4b5563');
    shape(c, el(1.4, -36.5, 6.4, 6), '#1f2937', 1.3);
    shape(c, rr(-2.6, -39.4, 10.4, 4.4, 2), '#0e7490', 1.2);
    dot(c, 0.4, -37.2, 1.4, '#22e3ff'); dot(c, 5, -37.2, 1.4, '#22e3ff');
    line(c, [-1, -40.6, 6.6, -40.6], 'rgba(255,255,255,.5)', 0.8);
  },
  rockracer(c) {
    line(c, [-15, -14, -18, -24], OL, 2.6); shape(c, rr(-24, -27, 12, 4, 1.4), '#dc2626', 1.4);
    shape(c, c => { c.moveTo(-20, -6); c.lineTo(-20, -14); c.quadraticCurveTo(-12, -18, -4, -17); c.lineTo(4, -21); c.quadraticCurveTo(10, -21, 13, -15); c.lineTo(22, -12); c.quadraticCurveTo(25, -9, 22, -6); c.closePath(); }, '#dc2626');
    line(c, [-19, -11, 21, -9], '#fff', 2.2);
    shape(c, el(3, -20, 5.6, 5), '#fcd34d', 1.4);
    shape(c, rr(2, -22, 6, 3, 1.2), '#1f2937', 1);
    shape(c, rr(-12, -24, 13, 5.6, 2), '#4b5563', 1.4);
    shape(c, poly(1, -24, 6, -21.2, 1, -18.4), '#ff8a1f', 1.1);
    for (const wx of [-12, 13]) { shape(c, el(wx, -6, 6, 6), '#1f2937', 1.8); shape(c, el(wx, -6, 2.6, 2.6), '#9ca3af', 1); }
    shape(c, el(-8, -12.5, 3.4, 3), '#fff', 1); txt(c, '7', -8, -12.3, 4.4, OL);
    shape(c, poly(-20, -9, -26, -11, -24, -8, -27, -6, -20, -7), '#ffb347', 1);
  },
  titanbeta(c) {
    shape(c, rr(-15, -16, 11, 15, 3), '#57534e'); shape(c, rr(4, -16, 11, 15, 3), '#57534e');
    shape(c, rr(-21, -52, 42, 40, 8), '#78716c');
    c.strokeStyle = '#57534e'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-21, -38); c.lineTo(-8, -38); c.lineTo(-8, -52); c.moveTo(6, -52); c.lineTo(6, -30); c.lineTo(21, -30); c.moveTo(-21, -22); c.lineTo(4, -22); c.stroke();
    c.beginPath(); c.moveTo(-2, -48); c.lineTo(2, -42); c.lineTo(-1, -37); c.lineTo(3, -31); c.strokeStyle = '#ffb347'; c.lineWidth = 1.8; c.stroke();
    c.save(); c.translate(-10, -29); c.rotate(-0.18); shape(c, rr(-9.5, -4.4, 19, 8.8, 1.6), '#ffe14d', 1.4); txt(c, 'BETA', 0, 0.4, 6.4, '#b91c1c'); c.restore();
    shape(c, rr(-30, -50, 11, 30, 5), '#78716c'); shape(c, el(-25, -18, 7, 6), '#57534e');
    shape(c, rr(19, -50, 11, 30, 5), '#78716c'); shape(c, el(25, -18, 7, 6), '#57534e');
    shape(c, rr(-11, -66, 22, 16, 4), '#a8a29e');
    shape(c, rr(-8, -61, 16, 5, 2), '#1c1917', 1.2);
    dot(c, -4, -58.5, 1.8, '#ff7a1a'); dot(c, 4, -58.5, 1.8, '#ff7a1a');
    shape(c, el(-17, -52, 6, 2.6), '#65a30d', 1.2); shape(c, el(14, -66, 5, 2.2), '#65a30d', 1.2);
  },
  o_tower(c) {
    shape(c, rr(-21, -8, 42, 8, 2), '#6b5a45');
    for (const [x, y, w, h, col, t] of [[-19, -30, 38, 22, '#b45309', 'CANCELADO'], [-16, -50, 32, 20, '#7c3aed', 'BETA'], [-17, -66, 34, 16, '#0e7490', '?']]) {
      shape(c, rr(x, y, w, h, 2), col); shape(c, rr(x + 3, y + 3, w - 6, h * 0.42, 1.4), 'rgba(255,255,255,.22)', 0);
      txt(c, t, x + w / 2, y + h * 0.7, t.length > 4 ? 5.6 : 7, '#fff6ea');
    }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-19, -30); c.lineTo(-12, -30); c.moveTo(-19, -30); c.lineTo(-19, -23); c.moveTo(-19, -26.5); c.quadraticCurveTo(-16, -27, -15.5, -30); c.stroke();
    shape(c, rr(-14, -88, 28, 22, 4), '#d6cfc0');
    shape(c, rr(-10, -84, 20, 14, 3), '#1f2937', 1.4);
    dot(c, -4, -78, 1.8, '#ff9a3c'); dot(c, 4, -78, 1.8, '#ff9a3c');
    shape(c, rr(-5, -66.6, 10, 3, 1), '#a8a29e', 1.2);
  },
  o_base(c) {
    shape(c, rr(-56, -9, 112, 10, 3), '#6b5a45');
    shape(c, rr(-48, -66, 96, 58, 3), '#8a7a63');
    c.strokeStyle = '#75664f'; c.lineWidth = 1.2; c.beginPath(); for (let x = -44; x < 48; x += 8) { c.moveTo(x, -64); c.lineTo(x, -10); } c.stroke();
    shape(c, c => { c.moveTo(-54, -64); c.quadraticCurveTo(0, -102, 54, -64); c.closePath(); }, '#9ca3af');
    c.strokeStyle = '#7d8597'; c.lineWidth = 1.2; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * 11, -64); c.lineTo(i * 6, -82 + Math.abs(i) * 2.2); } c.stroke();
    shape(c, rr(-17, -40, 34, 32, 2), '#4b4237', 1.8);
    c.strokeStyle = '#6b5a45'; c.lineWidth = 1.2; c.beginPath(); for (let y = -36; y < -9; y += 4) { c.moveTo(-15, y); c.lineTo(15, y); } c.stroke();
    shape(c, rr(-30, -60, 60, 13, 2), '#2a2118', 1.6);
    txt(c, 'ALMACÉN', 0, -53, 8.6, '#ffcb3d');
    for (const [x, y, sz] of [[-40, -9, 13], [-27, -9, 10], [-38, -22, 10], [30, -9, 13], [41, -9, 10]]) { shape(c, rr(x - sz / 2, y - sz, sz, sz, 1), '#c9955a', 1.4); line(c, [x - sz / 2, y - sz * 0.55, x + sz / 2, y - sz * 0.55], '#a0703c', 1); }
    c.save(); c.translate(31, -16); c.rotate(-0.2); c.strokeStyle = '#dc2626'; c.lineWidth = 1; c.strokeRect(-8, -2.6, 16, 5.2); c.fillStyle = '#dc2626'; c.font = '3.8px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CANCELADO', 0, 0.3); c.restore();
    line(c, [30, -76, 30, -106], OL, 3.4); line(c, [30, -76, 30, -106], '#d6cfc0', 1.6);
    shape(c, poly(30, -106, 50, -101, 30, -94), '#a16207', 1.5);
    txt(c, '?', 37, -100, 6.4, '#fff6ea');
  },
});

;
// Fans Of · Arte: los dibujos de Pop (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  paparazzi(c) {
    shape(c, c => { c.moveTo(-11, -26); c.quadraticCurveTo(-13, -10, -10, -4); c.lineTo(10, -4); c.quadraticCurveTo(13, -10, 11, -26); c.quadraticCurveTo(0, -29, -11, -26); c.closePath(); }, '#78716c');
    for (const y of [-21, -14]) { shape(c, rr(-9, y, 6, 4.4, 1), '#57534e', 1); shape(c, rr(3, y, 6, 4.4, 1), '#57534e', 1); }
    shape(c, el(0, -33, 7.8, 7.6), '#f1c9a5', 1.8);
    dot(c, -2.6, -33.6, 1.2, OL);
    c.beginPath(); c.moveTo(-3.6, -28.8); c.quadraticCurveTo(0, -27, 3.4, -29.4); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, c => { c.moveTo(-8, -36); c.quadraticCurveTo(-8, -43, 0, -43); c.quadraticCurveTo(8, -43, 8, -36); c.closePath(); }, '#e63946', 1.8);
    shape(c, rr(-13, -37.4, 12, 3, 1.4), '#b0213a', 1.4);
    shape(c, rr(1, -40, 16, 12, 2.4), '#1f2937', 2);
    shape(c, el(9, -34, 4.4, 4.4), '#334155', 1.6); shape(c, el(9, -34, 2.4, 2.4), '#63cfe0', 0);
    shape(c, rr(4, -46, 9, 6, 1.4), '#e5e7eb', 1.6); shape(c, rr(5.6, -44.6, 5.8, 3.2, 0.8), '#fffbe0', 0);
    c.globalAlpha = 0.5; for (const a of [-0.9, -0.4, 0.1]) line(c, [8.5 + Math.cos(a) * 6, -43 + Math.sin(a) * 6, 8.5 + Math.cos(a) * 11, -43 + Math.sin(a) * 11], '#ffe14d', 1.6); c.globalAlpha = 1;
  },
  sp_taquilla(c) { spBg(c, 'd'); c.beginPath(); starPath(c, 0, -23, 19, 10, 9); c.fillStyle = '#ff7a1a'; c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); c.beginPath(); starPath(c, 0, -23, 11, 6, 9); c.fillStyle = '#ffe14d'; c.fill(); shape(c, rr(-13, -9, 26, 6, 1.4), '#1f2937', 1.6); for (let x = -11; x <= 9; x += 5) shape(c, rr(x, -7.6, 3, 3.2, 0.6), '#fff6ea', 0); },
  sp_maquillaje(c) { spBg(c, 'h'); shape(c, el(-4, -16, 11, 6), '#ff9ab8', 2); shape(c, el(-4, -17.6, 8.4, 3.6), '#ffd6e4', 1.2); c.save(); c.translate(6, -26); c.rotate(0.5); shape(c, rr(-2, -2, 4, 15, 1.4), '#5b3a1c', 1.4); shape(c, rr(-2.6, -6, 5.2, 5, 1), '#cbd5e1', 1.2); shape(c, c => { c.moveTo(-3.4, -6); c.quadraticCurveTo(0, -17, 3.4, -6); c.closePath(); }, '#ffcfdd', 1.4); c.restore(); for (const [x, y] of [[-14, -34], [13, -40]]) { c.beginPath(); starPath(c, x, y, 3, 1.2, 4); c.fillStyle = '#fff6ea'; c.fill(); } },
  sp_remake(c) { spBg(c, 'c'); shape(c, rr(-14, -26, 28, 17, 2), '#1f2937', 2); c.save(); c.translate(-14, -27); c.rotate(-0.28); shape(c, rr(0, -6, 28, 6, 1.4), '#fff6ea', 1.8); for (let x = 3; x < 26; x += 7) shape(c, poly(x, -6, x + 3.4, -6, x + 1, 0, x - 2.4, 0), OL, 0); c.restore(); otxt(c, '2', 0, -17.4, 12, '#ff9ab8'); shape(c, rr(4, -42, 15, 8, 2), '#ffcb3d', 1.4); otxt(c, '70€', 11.5, -37.8, 6.2, OL); },
  /* ---------- v0.9.13: Cultura Pop ---------- */
  directora(c) {
    shape(c, c => { c.moveTo(-12, -32); c.quadraticCurveTo(-16, -16, -13, -4); c.quadraticCurveTo(0, 0, 13, -4); c.quadraticCurveTo(16, -16, 12, -32); c.quadraticCurveTo(0, -36, -12, -32); c.closePath(); }, '#d97706');
    shape(c, poly(-4, -33, 0, -20, 4, -33), '#fff6ea', 1.2);
    line(c, [0, -20, 0, -6], '#b45309', 1.2);
    shape(c, el(-13, -20, 4.4, 8, 0.3), '#d97706');
    c.save(); c.translate(-16, -12); c.rotate(-0.25);
    shape(c, rr(-7, -4, 14, 9, 1), '#1f2937', 1.4); shape(c, poly(-7, -4, -6, -9, 7, -9, 7, -4), '#f5f5f4', 1.3);
    c.fillStyle = OL; for (const x of [-4, 0, 4]) { c.beginPath(); c.moveTo(x, -9); c.lineTo(x + 2, -9); c.lineTo(x + 1, -4); c.lineTo(x - 1, -4); c.closePath(); c.fill(); }
    line(c, [-5, 1, 5, 1], '#f5f5f4', 0.9);
    c.restore();
    shape(c, c => { c.moveTo(-8, -34); c.quadraticCurveTo(0, -29, 8, -34); c.lineTo(7, -30.6); c.quadraticCurveTo(0, -26, -7, -30.6); c.closePath(); }, '#dc2626', 1.4);
    shape(c, c => { c.moveTo(-6, -31); c.lineTo(-10, -18); c.lineTo(-5.6, -19); c.lineTo(-3, -30); c.closePath(); }, '#dc2626', 1.3);
    shape(c, el(13, -24, 4.4, 7, -0.6), '#d97706');
    shape(c, c => { c.moveTo(14, -30); c.lineTo(27, -36); c.lineTo(27, -22); c.lineTo(14, -26); c.closePath(); }, '#f5f5f4', 1.6);
    shape(c, el(27, -29, 2.6, 7), '#e5e7eb', 1.4); line(c, [18.4, -31.8, 18.4, -24.8], '#dc2626', 1.4);
    shape(c, el(14.5, -27, 3.2, 3.2), '#f1c27d', 1.3);
    shape(c, el(0, -42, 9, 8.8), '#f1c27d');
    shape(c, c => { c.moveTo(-9.6, -43); c.quadraticCurveTo(-11, -34, -6, -33.6); c.lineTo(-6.4, -43); c.closePath(); }, '#d1d5db', 1.3);
    shape(c, rr(-7, -45, 6.2, 4, 1.4), '#111827', 1.1); shape(c, rr(1.4, -45, 6.2, 4, 1.4), '#111827', 1.1); line(c, [-0.8, -44, 1.4, -44], OL, 1);
    c.beginPath(); c.arc(1, -38.6, 2.4, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, c => { c.moveTo(-10, -47); c.quadraticCurveTo(-8, -55, 2, -54.6); c.quadraticCurveTo(12, -54, 11, -47.6); c.quadraticCurveTo(0, -45, -10, -47); c.closePath(); }, '#1f2937', 1.6);
    line(c, [1, -54.6, 2, -57.6], OL, 1.8);
  },
  extras(c) {
    line(c, [7, -8, 13, -22], OL, 3.4); line(c, [7, -8, 13, -22], '#d6b07a', 1.8);
    shape(c, c => { c.moveTo(-7, -17); c.lineTo(7, -17); c.lineTo(8, -3); c.quadraticCurveTo(0, -1, -8, -3); c.closePath(); }, '#9ca3af');
    shape(c, rr(-5.8, -14.6, 11.6, 4.8, 1), '#fff', 0.9); c.fillStyle = OL; c.font = '3.6px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXTRA', 0, -12);
    shape(c, el(7.6, -9, 2.4, 2.4), '#f1c27d', 1.2);
    shape(c, el(0, -22, 6.4, 6), '#f1c27d');
    dot(c, -2, -22.4, 1, OL); dot(c, 3, -22.4, 1, OL);
    line(c, [-1, -19.4, 2.6, -19.6], OL, 1);
    shape(c, c => { c.moveTo(-6.6, -24); c.quadraticCurveTo(-6.6, -30.6, 0, -30.6); c.quadraticCurveTo(6.6, -30.6, 6.6, -24); c.closePath(); }, '#d6b07a', 1.4);
    shape(c, c => { c.moveTo(-5, -30); c.quadraticCurveTo(0, -36, 5, -30); c.lineTo(3, -29); c.quadraticCurveTo(0, -32, -3, -29); c.closePath(); }, '#dc2626', 1.2);
  },
  doble(c) {
    shape(c, c => { c.moveTo(-9, -28); c.quadraticCurveTo(-12, -16, -9, -4); c.quadraticCurveTo(0, -1, 9, -4); c.quadraticCurveTo(12, -16, 9, -28); c.quadraticCurveTo(0, -31, -9, -28); c.closePath(); }, '#f5f5f4');
    shape(c, rr(-9, -9, 18, 5, 1.6), '#1e3a8a', 1.2);
    shape(c, el(-11, -20, 4.6, 7.6, 0.2), '#e0a872'); shape(c, el(-12, -12.4, 3.4, 3.4), '#e0a872', 1.3);
    shape(c, el(11.6, -21, 4.6, 7, -0.5), '#e0a872'); shape(c, el(14, -27, 3.4, 3.4), '#e0a872', 1.3);
    shape(c, el(-5, -2.6, 3, 2), '#1f2937', 1); shape(c, el(5, -2.6, 3, 2), '#1f2937', 1);
    shape(c, el(0.5, -35, 7.6, 7.2), '#e0a872');
    shape(c, rr(-7.6, -40.6, 16.2, 3.6, 1.4), '#dc2626', 1.3);
    shape(c, poly(-7.4, -39.4, -13, -37, -12, -42), '#dc2626', 1.2);
    shape(c, rr(-4.6, -37, 11, 3.2, 1.4), '#111827', 1); line(c, [-3, -36.4, 0, -36.4], 'rgba(255,255,255,.6)', 0.8);
    c.beginPath(); c.moveTo(-1, -31.4); c.lineTo(4.6, -31.8); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, rr(3.6, -34.6, 4.4, 2, 0.8), '#fcd9b6', 0.8);
  },
  heroe(c) {
    shape(c, c => { c.moveTo(-6, -36); c.quadraticCurveTo(-20, -28, -22, -10); c.quadraticCurveTo(-16, -13, -13, -8); c.quadraticCurveTo(-9, -14, -5, -10); c.lineTo(4, -32); c.closePath(); }, '#dc2626');
    c.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y] of [[-15, -24], [-10, -18], [-17, -15], [-9, -27]]) { c.beginPath(); c.arc(x, y, 1.3, 0, Math.PI * 2); c.fill(); }
    shape(c, rr(-7, -11, 6, 9, 2), '#2563eb'); shape(c, rr(1, -11, 6, 9, 2), '#2563eb');
    shape(c, el(-4, -2.4, 3.6, 2.4), '#dc2626', 1.2); shape(c, el(4, -2.4, 3.6, 2.4), '#dc2626', 1.2);
    shape(c, c => { c.moveTo(-8, -34); c.lineTo(8, -34); c.lineTo(9, -10); c.quadraticCurveTo(0, -7, -9, -10); c.closePath(); }, '#2563eb');
    shape(c, rr(-9, -16, 18, 4, 1.4), '#facc15', 1.2);
    shape(c, el(0, -26, 6.4, 5.2), '#facc15', 1.3); txt(c, '2x1', 0, -25.6, 5.4, '#dc2626');
    shape(c, el(11, -32, 7, 3.6, -0.2), '#2563eb'); shape(c, el(18, -33.6, 3.6, 3.4), '#dc2626', 1.4);
    shape(c, el(0, -42, 7.6, 7.4), '#f1c27d');
    shape(c, rr(-7.2, -45.6, 14.4, 4.4, 2), '#111827', 1.2);
    dot(c, -3, -43.4, 1.1, '#fff'); dot(c, 3.4, -43.4, 1.1, '#fff');
    c.beginPath(); c.arc(0.6, -38.8, 2.4, 0.2, Math.PI - 0.2); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
    shape(c, c => { c.moveTo(-7, -46); c.quadraticCurveTo(-4, -54, 6, -51); c.quadraticCurveTo(2, -50, 1, -48); c.quadraticCurveTo(-2, -50, -7, -46); c.closePath(); }, '#1f2937', 1.3);
  },
  detective(c) {
    shape(c, c => { c.moveTo(-9, -30); c.quadraticCurveTo(-13, -15, -12, -2); c.lineTo(11, -2); c.quadraticCurveTo(12, -15, 9, -30); c.quadraticCurveTo(0, -33, -9, -30); c.closePath(); }, '#c8a97e');
    line(c, [0, -30, -1, -3], '#a8875a', 1.4);
    shape(c, rr(-11, -16, 22, 3.6, 1.2), '#8a6a42', 1.2);
    shape(c, poly(-6, -31, 0, -24, 6, -31), '#e5e7eb', 1.1); shape(c, poly(-1.4, -27, 1.4, -27, 0.8, -22, -0.8, -22), '#7c2d12', 0.8);
    shape(c, el(10, -22, 3.8, 7, -0.5), '#c8a97e');
    line(c, [13, -26, 17, -31], OL, 2.6); line(c, [13, -26, 17, -31], '#8a5a33', 1.3);
    c.beginPath(); c.arc(19.6, -34.6, 5.2, 0, Math.PI * 2); c.fillStyle = 'rgba(190,230,255,.55)'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = OL; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#d1d5db'; c.stroke();
    shape(c, el(12.6, -25.4, 2.6, 2.6), '#f1c27d', 1.2);
    shape(c, el(0.5, -37, 7, 6.8), '#f1c27d');
    shape(c, el(4, -35.6, 2.4, 2.2), '#e8a07a', 1);
    dot(c, -1, -38, 1.1, OL); line(c, [-3.4, -40, 0.6, -39.4], OL, 1.3);
    shape(c, el(0.5, -42, 11, 2.6), '#5b4636', 1.4);
    shape(c, c => { c.moveTo(-6, -42); c.quadraticCurveTo(-6.4, -50, 0.5, -50); c.quadraticCurveTo(7.4, -50, 7, -42); c.closePath(); }, '#5b4636', 1.4);
    line(c, [-6, -43.6, 7, -43.6], '#1f2937', 1.6);
  },
  spoiler(c) {
    shape(c, c => { c.moveTo(-9, -28); c.quadraticCurveTo(-12, -15, -10, -3); c.quadraticCurveTo(0, 0, 10, -3); c.quadraticCurveTo(12, -15, 9, -28); c.quadraticCurveTo(0, -31, -9, -28); c.closePath(); }, '#16a34a');
    shape(c, rr(-6, -14, 12, 5, 2), '#15803d', 1.1);
    line(c, [-2, -28, -2.6, -21], '#e5e7eb', 1); line(c, [2, -28, 2.6, -21], '#e5e7eb', 1);
    c.save(); c.translate(15, -30); c.rotate(0.15);
    shape(c, rr(-8, -10, 16, 20, 1), '#f5f0e1', 1.4);
    c.fillStyle = '#dc2626'; c.font = '5.2px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr('¡FINAL!'), 0, -5.6);
    c.fillStyle = '#9ca3af'; for (let y = -2; y < 8; y += 2.4) c.fillRect(-6, y, 12, 1);
    c.restore();
    shape(c, el(9, -22, 3.6, 6.6, -0.5), '#16a34a'); shape(c, el(9.6, -28, 2.8, 2.8), '#f1c27d', 1.2);
    shape(c, el(0, -36, 7.6, 7.2), '#f1c27d');
    shape(c, c => { c.moveTo(-8, -36); c.quadraticCurveTo(-9, -46, 0, -45.6); c.quadraticCurveTo(9, -46, 8, -36); c.quadraticCurveTo(4, -41, 0, -40.6); c.quadraticCurveTo(-4, -41, -8, -36); c.closePath(); }, '#16a34a', 1.5);
    dot(c, -2.6, -37.4, 1.2, OL); dot(c, 3, -37.4, 1.2, OL);
    shape(c, el(0.4, -32.6, 2.6, 2.2), '#7f1d1d', 1.1);
    line(c, [-11, -40, -14, -42], OL, 1.2); line(c, [-11.6, -36, -15, -36], OL, 1.2);
  },
  kaiju(c) {
    shape(c, c => { c.moveTo(-14, -12); c.quadraticCurveTo(-34, -10, -40, -2); c.quadraticCurveTo(-28, -3, -12, -4); c.closePath(); }, '#7c3aed');
    shape(c, el(-9, -5, 7, 5), '#6d28d9'); shape(c, el(9, -5, 7, 5), '#6d28d9');
    shape(c, c => { c.moveTo(-17, -6); c.quadraticCurveTo(-22, -36, -8, -48); c.quadraticCurveTo(8, -54, 15, -40); c.quadraticCurveTo(22, -24, 17, -6); c.quadraticCurveTo(0, 0, -17, -6); c.closePath(); }, '#8b5cf6');
    shape(c, el(3, -22, 10, 14), '#ddd6fe', 0);
    c.strokeStyle = '#c4b5fd'; c.lineWidth = 1.2; c.beginPath(); for (let y = -32; y < -10; y += 5) { c.moveTo(-5, y); c.quadraticCurveTo(3, y + 2, 11, y); } c.stroke();
    line(c, [3, -44, 3, -10], '#facc15', 2); c.strokeStyle = '#a16207'; c.lineWidth = 0.8; c.beginPath(); for (let y = -42; y < -11; y += 2.4) { c.moveTo(1.6, y); c.lineTo(4.4, y); } c.stroke();
    shape(c, rr(1.2, -46, 3.6, 5, 1), '#facc15', 1.1);
    for (const [x, y, sz] of [[-16, -30, 6], [-15, -40, 6.6], [-9, -49, 6.6]]) shape(c, poly(x, y, x - sz, y - sz * 0.4, x - sz * 0.2, y + sz * 0.7), '#f472b6', 1.4);
    shape(c, el(17, -28, 5, 3, -0.4), '#8b5cf6'); shape(c, el(15, -20, 4.6, 2.8, 0.3), '#8b5cf6');
    shape(c, el(8, -54, 12, 10), '#8b5cf6');
    shape(c, el(14, -51, 7, 5), '#a78bfa', 1.4);
    dot(c, 15.6, -52, 0.9, OL); dot(c, 18.6, -52, 0.9, OL);
    shape(c, el(4, -59, 4.6, 4.6), '#fff', 1.3); shape(c, el(12, -60, 4, 4), '#fff', 1.3);
    dot(c, 5, -58.4, 1.8, OL); dot(c, 13, -59.4, 1.6, OL);
    c.beginPath(); c.moveTo(10, -47); c.quadraticCurveTo(14, -45, 19, -47.6); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    shape(c, poly(12, -46.6, 13.4, -44.4, 14.6, -46.4), '#fff', 0.9);
  },
  k_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#374151');
    const lx = y => 14 - ((-6 - y) * 8) / 54;
    c.lineCap = 'round';
    c.strokeStyle = OL; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-14, -6); c.lineTo(-6, -60); c.moveTo(14, -6); c.lineTo(6, -60); c.stroke();
    c.strokeStyle = '#9ca3af'; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = '#6b7280'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 5; i++) { const ya = -6 - i * 10.8, yb = ya - 10.8, xa = lx(ya), xb = lx(yb); c.moveTo(-xa, ya); c.lineTo(xb, yb); c.moveTo(xa, ya); c.lineTo(-xb, yb); } c.stroke();
    shape(c, el(0, -61, 8, 3), '#4b5563', 1.4);
    c.save(); c.translate(0, -68); c.rotate(-0.35);
    shape(c, rr(-12, -9, 22, 18, 4), '#1f2937');
    line(c, [-8, -9, -8, 9], '#374151', 1.2); line(c, [-3, -9, -3, 9], '#374151', 1.2);
    shape(c, el(10, 0, 4, 9.4), '#fff7d6', 1.6);
    shape(c, el(10, 0, 2.2, 6), '#ffe14d', 0);
    c.restore();
    shape(c, c => starPath(c, -12, -38, 4.6, 2), '#ffcb3d', 1.1);
  },
  k_base(c) {
    shape(c, rr(-58, -9, 116, 10, 3), '#7f1d1d');
    shape(c, c => { c.moveTo(-50, -8); c.lineTo(-50, -54); c.quadraticCurveTo(0, -84, 50, -54); c.lineTo(50, -8); c.closePath(); }, '#e7dcc4');
    c.strokeStyle = '#cbbd9e'; c.lineWidth = 1.2; c.beginPath(); for (let x = -40; x <= 40; x += 10) { c.moveTo(x, -10); c.lineTo(x, -56 - (1 - Math.abs(x) / 50) * 12); } c.stroke();
    shape(c, el(-33, -40, 8, 8), '#1f2937', 1.6); txt(c, '7', -33, -39.4, 10, '#ffcb3d');
    shape(c, rr(-15, -38, 30, 30, 2), '#475569', 1.8);
    c.strokeStyle = '#64748b'; c.lineWidth = 1.2; c.beginPath(); for (let y = -34; y < -9; y += 4) { c.moveTo(-13, y); c.lineTo(13, y); } c.stroke();
    shape(c, el(27, -44, 4.6, 4.6), '#dc2626', 1.4); dot(c, 26, -45, 1.4, '#fecaca');
    shape(c, rr(-38, -100, 76, 26, 4), '#1f2937', 2);
    shape(c, rr(-33, -95, 66, 16, 2), '#fde68a', 1.4);
    txt(c, 'ESTRENO', 0, -86.6, 11, '#b91c1c');
    for (let i = 0; i < 13; i++) { dot(c, -34 + i * 5.66, -98.6, 1.4, '#fff7d6'); dot(c, -34 + i * 5.66, -75.8, 1.4, '#fff7d6'); }
    line(c, [-26, -74, -26, -62], OL, 2.6); line(c, [26, -74, 26, -62], OL, 2.6);
    shape(c, c => starPath(c, -46, -104, 6, 2.6), '#ffcb3d', 1.4); shape(c, c => starPath(c, 46, -106, 5, 2.2), '#ffcb3d', 1.4);
  },
});

;
// Fans Of · Arte: los dibujos de Microblizz (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  // v0.9.15: retratos del CEO de Microblizz y del Presidente de Phony (Modo Jefe)
  ceo(c) {
    shape(c, rr(-9, -19, 7.5, 18, 2.4), '#2b2d3a', 1.6); shape(c, rr(1.5, -19, 7.5, 18, 2.4), '#2b2d3a', 1.6);
    shape(c, el(-5.6, -1.4, 6, 2.6), '#111827', 1.4); shape(c, el(5.6, -1.4, 6, 2.6), '#111827', 1.4);
    shape(c, el(0, -30, 15.5, 15), '#5b6170', 2);
    shape(c, poly(-6, -44, 6, -44, 0, -31), '#fff6ea', 1.4);
    shape(c, poly(-1.8, -42, 1.8, -42, 3, -29, 0, -24, -3, -29), '#e63946', 1.3);
    shape(c, rr(-19, -38, 6.5, 15, 3), '#5b6170', 1.6); shape(c, el(-15.8, -22, 3.4, 3.4), '#f2c7a5', 1.3);
    shape(c, rr(11, -36, 6.5, 13, 3), '#5b6170', 1.6);
    shape(c, rr(9, -24, 17, 13, 2.6), '#7a4d1c', 1.8); line(c, [14, -24, 14, -27, 21, -27, 21, -24], OL, 1.5); otxt(c, '$', 17.5, -17.4, 9, '#9ef07a');
    shape(c, el(0, -52, 10.5, 10.5), '#f2c7a5', 2);
    shape(c, c2 => { c2.moveTo(-10.5, -53); c2.quadraticCurveTo(-9, -65, 2, -63.5); c2.quadraticCurveTo(11, -62, 10.5, -53); c2.quadraticCurveTo(5, -58, -10.5, -53); c2.closePath(); }, '#3b2a1a', 1.6);
    shape(c, rr(-8.6, -55.5, 7.4, 4.6, 1.6), '#111827', 1.1); shape(c, rr(1.2, -55.5, 7.4, 4.6, 1.6), '#111827', 1.1); line(c, [-1.2, -53.6, 1.2, -53.6], '#111827', 1.3);
    line(c, [-4.4, -46.6, 0, -44.6, 4.4, -46.6], OL, 1.5);
  },
  sp_despido(c) { spBg(c, 'd'); for (const [x, y, rot] of [[-6, -16, -0.3], [6, -28, 0.25]]) { c.save(); c.translate(x, y); c.rotate(rot); shape(c, rr(-11, -7, 22, 14, 1.6), '#fff6ea', 1.8); line(c, [-11, -7, 0, 1, 11, -7], OL, 1.4); shape(c, el(0, 1, 3, 3), '#e63946', 1); c.restore(); } otxt(c, 'FUERA', 0, -40, 7.4, '#fff6ea'); },
  becario(c) {
    shape(c, el(-11.5, -11, 2.7, 2.7), '#aab4c4', 1.4);
    shape(c, rr(-10.5, -25, 21, 22, 4), '#aab4c4');
    shape(c, rr(-8.5, -24, 17, 3.2, 1.4), '#d7dee9', 0);
    shape(c, rr(-7.6, -21, 15.2, 9.4, 2.6), '#1b4fc4', 1.6);
    line(c, [-5.2, -16.8, -2, -16.8], '#e8f1ff', 1.5); line(c, [2, -16.8, 5.2, -16.8], '#e8f1ff', 1.5);
    c.beginPath(); c.arc(-3.6, -15.6, 1.6, 0.2, Math.PI - 0.2); c.moveTo(5.2, -15.1); c.arc(3.6, -15.6, 1.6, 0.2, Math.PI - 0.2); c.strokeStyle = 'rgba(232,241,255,.6)'; c.lineWidth = 0.9; c.stroke();
    line(c, [-1.4, -13.4, 1.4, -13.4], '#e8f1ff', 1);
    shape(c, c => { c.moveTo(9.3, -23.5); c.quadraticCurveTo(11.8, -20, 9.3, -19); c.quadraticCurveTo(7, -20, 9.3, -23.5); c.closePath(); }, '#8fd3ff', 1);
    line(c, [0, -25, 0, -31], OL, 1.6); shape(c, el(0, -32.2, 2.3, 2.3), '#ff4b5c', 1.4);
    c.beginPath(); c.moveTo(-5.5, -12); c.lineTo(0, -7.6); c.lineTo(5.5, -12); c.strokeStyle = '#ff4b5c'; c.lineWidth = 1.3; c.stroke();
    shape(c, rr(-3.4, -8.2, 6.8, 5.4, 1), '#fff', 1.1);
    c.fillStyle = '#2e8bff'; c.fillRect(-2.8, -7.6, 5.6, 1.5);
    shape(c, el(11.6, -10.5, 2.7, 2.7), '#aab4c4', 1.4);
    shape(c, rr(10.5, -17.5, 6.4, 7, 1.3), '#fff', 1.4);
    c.beginPath(); c.arc(17.2, -14, 1.9, -1.3, 1.3); c.strokeStyle = OL; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.moveTo(12.6, -19.5); c.quadraticCurveTo(11.2, -21.5, 12.8, -23.2); c.moveTo(15, -19.5); c.quadraticCurveTo(13.6, -21.5, 15.2, -23.2); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.stroke();
  },
  starbot(c) {
    shape(c, rr(-5, -10, 10, 4.5, 1.6), '#2a3858', 1.4);
    shape(c, el(0, -17.5, 10, 9.5), '#34466e');
    shape(c, c => starPath(c, 0, -16, 3.6, 1.6), '#c8b65a', 1);
    shape(c, el(-11, -23.5, 6.6, 4.7, -0.25), '#4d6496');
    shape(c, el(11, -23.5, 6.6, 4.7, 0.25), '#4d6496');
    c.strokeStyle = 'rgba(235,240,250,.8)'; c.lineWidth = 0.6; c.beginPath();
    for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.32; c.moveTo(-17, -27); c.lineTo(-17 + Math.cos(a) * 9, -27 + Math.sin(a) * 9); }
    for (const rad of [4, 7]) { for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.32; const px = -17 + Math.cos(a) * rad, py = -27 + Math.sin(a) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); } }
    c.stroke();
    shape(c, rr(11, -20, 10.5, 6.2, 2), '#2a3858', 1.6);
    shape(c, el(21.3, -16.9, 1.7, 3), '#33e0ff', 1.1);
    shape(c, el(0, -31, 8.6, 8.2), '#4d6496');
    shape(c, el(0, -31, 6.6, 3.5), '#33e0ff', 1.4);
    c.beginPath(); c.ellipse(-2.4, -32.2, 2, 0.9, -0.2, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
    line(c, [4, -38.5, 6.5, -43], OL, 1.4); dot(c, 6.6, -43.6, 1.8, '#ffcb3d');
  },
  fallen(c) {
    shape(c, c => { c.moveTo(1, -50); c.bezierCurveTo(-9, -59, -23, -52, -21, -34); c.bezierCurveTo(-18, -41, -11, -46, -3, -45); c.closePath(); }, '#c94a4a');
    shape(c, poly(15.5, -19, 15.5, -34, 17, -36.5, 18, -33.5, 19.5, -36, 19.5, -19), '#d6dceb', 1.4);
    shape(c, rr(12.5, -20, 10, 3.2, 1.2), '#6b4a2e', 1.4);
    shape(c, el(0, -17, 15, 14.5), '#8d9cc0');
    shape(c, el(-6, -21, 5, 4, -0.3), 'rgba(255,255,255,.25)', 0);
    shape(c, rr(-13, -11, 26, 4.2, 1.6), '#5b6787', 1.4);
    shape(c, el(0, -39, 12.5, 12), '#aeb9d6');
    line(c, [0, -51, 0, -43], OL, 1.4);
    shape(c, rr(-8.2, -41.4, 16.4, 4, 1.6), '#2a1020', 1.4);
    c.fillStyle = '#ff3b3b'; c.fillRect(-6.6, -40.4, 13.2, 2);
    line(c, [4, -30, 5.5, -27.2], OL, 1); line(c, [13, -30, 11.5, -27.2], OL, 1);
    shape(c, rr(2.5, -27.2, 13, 8, 1.2), '#ffcb3d', 0);
    c.save(); c.beginPath(); rrPath(c, 2.5, -27.2, 13, 8, 1.2); c.clip(); c.strokeStyle = OL; c.lineWidth = 1.6;
    for (let i = -2; i < 6; i++) { c.beginPath(); c.moveTo(2.5 + i * 4, -19); c.lineTo(2.5 + i * 4 + 8, -27.5); c.stroke(); }
    c.restore();
    shape(c, rr(2.5, -27.2, 13, 8, 1.2), null, 1.4);
    shape(c, c => { c.moveTo(-19, -29); c.lineTo(-2, -29); c.lineTo(-2, -14.5); c.quadraticCurveTo(-4, -4, -10.5, -1); c.quadraticCurveTo(-17, -4, -19, -14.5); c.closePath(); }, '#c9cfe0');
    shape(c, c => starPath(c, -10.5, -17, 5, 2.2), 'rgba(120,130,160,.55)', 0);
    c.beginPath(); c.moveTo(-6, -29); c.lineTo(-8.5, -23); c.lineTo(-5.5, -19); c.lineTo(-9, -12); c.lineTo(-7, -7); c.strokeStyle = '#3e4459'; c.lineWidth = 1.2; c.stroke();
  },
  e_tower(c) {
    shape(c, c => { c.moveTo(-23, -7); c.lineTo(23, -7); c.lineTo(23, -1); c.quadraticCurveTo(0, 6, -23, -1); c.closePath(); }, '#4b556b');
    shape(c, rr(-18, -66, 36, 62, 3), '#26314d');
    shape(c, poly(-18, -66, -12, -72, 23, -72, 18, -66), '#3c4b72', 1.6);
    shape(c, poly(18, -66, 23, -72, 23, -9, 18, -4), '#1c2440', 1.6);
    const leds = ['#33e0ff', '#7be04a', '#2e8bff'];
    for (let i = 0; i < 6; i++) {
      const y = -61 + i * 9.4;
      shape(c, rr(-14, y, 28, 6.4, 1.2), '#18203a', 1);
      for (let j = 0; j < 3; j++) { c.fillStyle = leds[(i + j) % 3]; c.fillRect(-11.5 + j * 4, y + 2.2, 2.4, 2); }
      c.strokeStyle = 'rgba(160,180,220,.35)'; c.lineWidth = 0.8; c.beginPath(); for (let v = 3; v < 11; v += 2) { c.moveTo(v, y + 1.5); c.lineTo(v, y + 5); } c.stroke();
    }
    shape(c, rr(-8, -15, 16, 6.5, 1.5), '#2e8bff', 1.2);
    line(c, [-4, -11.7, 4, -11.7], '#fff', 1); line(c, [0, -14, 0, -9.4], '#fff', 1);
    line(c, [4, -72, 4, -80], OL, 1.8);
    shape(c, el(4, -84, 9.5, 4.5, -0.4), '#c3cbe0', 1.6);
    shape(c, el(4, -84, 2, 1.2, -0.4), '#7d889e', 0);
    shape(c, el(-8, -75.5, 3.6, 3.6), '#33e0ff', 1.4);
  },
  e_base(c) {
    const g = c.createLinearGradient(0, -80, 0, 0); g.addColorStop(0, '#3a7de0'); g.addColorStop(1, '#1d3f8a');
    shape(c, rr(-52, -80, 104, 80, 4), g);
    shape(c, poly(52, -80, 60, -88, 60, -8, 52, 0), '#16306b', 1.8);
    shape(c, poly(-52, -80, -44, -88, 60, -88, 52, -80), '#5b8fe6', 1.8);
    c.strokeStyle = 'rgba(190,220,255,.35)'; c.lineWidth = 1; c.beginPath();
    for (let x = -39; x <= 40; x += 13) { c.moveTo(x, -77); c.lineTo(x, -38); }
    for (let y = -70; y <= -40; y += 10) { c.moveTo(-50, y); c.lineTo(50, y); }
    c.stroke();
    c.fillStyle = 'rgba(255,240,170,.5)'; for (const [wx, wy] of [[-33, -66], [-7, -56], [19, -66], [32, -46], [-20, -46]]) c.fillRect(wx, wy, 11, 8);
    shape(c, rr(-13, -21, 26, 21, 2), '#0e1a3a', 1.6);
    line(c, [0, -21, 0, 0], '#3a7de0', 1.2);
    shape(c, rr(-43, -36, 86, 13, 3), '#0f1d44', 1.6);
    c.fillStyle = '#e8f1ff'; c.font = '10px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MICROBLIZZ', 0, -29);
    shape(c, rr(-34, -104, 68, 22, 8), '#7d889e');
    shape(c, rr(-7, -100, 14, 10, 2), '#5a6378', 1.2);
    shape(c, rr(-24, -136, 48, 34, 9), '#9aa5ba');
    line(c, [-14, -136, -18, -146], OL, 1.8); dot(c, -18.5, -147, 2.4, '#ff3348');
    line(c, [14, -136, 17, -143], OL, 1.8); dot(c, 17.2, -144, 2, '#c3cbe0');
    shape(c, rr(-14, -111, 28, 7, 2), '#5a6378', 1.4);
    c.strokeStyle = OL; c.lineWidth = 0.9; c.beginPath(); for (let x = -9; x <= 9; x += 4.5) { c.moveTo(x, -110); c.lineTo(x, -105); } c.stroke();
    shape(c, el(-9, -121, 7.5, 7.5), '#2a0d14', 1.6); shape(c, el(-9, -121, 4.5, 4.5), '#ff3348', 0); dot(c, -10.5, -122.5, 1.3, '#ffd0d4');
    shape(c, rr(3, -127, 15, 12, 2), '#f1e3c6', 1.4);
    line(c, [6, -124, 15, -118], '#b89a6e', 1.2); line(c, [15, -124, 6, -118], '#b89a6e', 1.2);
    c.save(); c.translate(0, -93); c.rotate(-0.12);
    c.strokeStyle = '#ff3348'; c.lineWidth = 1.4; c.strokeRect(-21, -5, 42, 10);
    c.fillStyle = '#ff3348'; c.font = '7.5px ' + FONT_D; c.fillText(tr('CANCELADO'), 0, 0.8);
    c.restore();
  },
  e_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#4b556b');
    shape(c, poly(-16, -3, -16, -22, -8, -26, -2, -18, 4, -24, 10, -16, 16, -20, 16, -3), '#26314d');
    shape(c, rr(4, -10, 19, 8, 2), '#3c4b72', 1.6);
    shape(c, el(-18, -4, 8, 3.5, 0.3), '#c3cbe0', 1.4);
    c.fillStyle = '#33e0ff'; c.fillRect(-10, -15, 2.4, 2); c.fillStyle = '#7be04a'; c.fillRect(-5, -12, 2.4, 2);
  },
  /* ---------- bots nuevos de Microblizz ---------- */
  cajabotin(c) {
    shape(c, el(-17.5, -5, 2.6, 2.6), '#ffcb3d', 1.1); shape(c, el(18, -4, 2.6, 2.6), '#ffcb3d', 1.1);
    shape(c, rr(-15, -21, 30, 18, 3), '#2e5bb8');
    c.strokeStyle = '#1d3f8a'; c.lineWidth = 1; c.beginPath(); for (const xx of [-8, 8]) { c.moveTo(xx, -20); c.lineTo(xx, -4); } c.stroke();
    line(c, [-15, -12, 15, -12], '#ffcb3d', 2);
    shape(c, rr(-3.6, -16, 7.2, 8, 1.5), '#ffcb3d', 1.3); txt(c, '?', 0, -11.6, 6.4, '#1d3f8a');
    shape(c, c => { c.moveTo(-14, -21); c.lineTo(14, -21); c.lineTo(13, -26); c.lineTo(-13, -26); c.closePath(); }, '#2a0d14', 0);
    for (let i = -12.5; i < 12; i += 5) { shape(c, poly(i, -21.4, i + 2.5, -24.6, i + 5, -21.4), '#fff', 1); shape(c, poly(i, -26, i + 2.5, -22.8, i + 5, -26), '#fff', 1); }
    shape(c, c => { c.moveTo(-16, -26); c.quadraticCurveTo(-15, -40, 0, -40.5); c.quadraticCurveTo(15, -40, 16, -26); c.closePath(); }, '#3a7de0');
    line(c, [-16, -26.5, 16, -26.5], '#ffcb3d', 2.4);
    shape(c, el(-5.2, -33, 3.2, 3.4), '#fff', 1.2); shape(c, el(5.2, -33, 3.2, 3.4), '#fff', 1.2);
    dot(c, -4.4, -32.6, 1.6, '#ff3348'); dot(c, 6, -32.6, 1.6, '#ff3348');
    line(c, [-8.6, -37.4, -2.6, -35.6], OL, 1.4); line(c, [8.6, -37.4, 2.6, -35.6], OL, 1.4);
  },
  soportebot(c) {
    shape(c, c => { rrPath(c, 10, -46, 17, 10, 3); }, '#fff', 1.4); shape(c, poly(13, -36.5, 12, -33, 16.5, -36.5), '#fff', 1.2);
    txt(c, '¿OFF/ON?', 18.5, -40.8, 3.6, '#1d3f8a');
    line(c, [9, -19, 15, -15], OL, 2.8); line(c, [9, -19, 15, -15], '#aab4c4', 1.4);
    shape(c, c => { c.moveTo(14, -18); c.lineTo(18, -17); c.lineTo(17, -15); c.lineTo(19, -13); c.lineTo(17, -11.4); c.lineTo(15, -14); c.closePath(); }, '#d1d5db', 1.1);
    line(c, [-9, -19, -14, -14], OL, 2.8); line(c, [-9, -19, -14, -14], '#aab4c4', 1.4); shape(c, el(-14.6, -13.4, 2.2, 2.2), '#7be04a', 1.1);
    shape(c, el(0, -18, 11, 10.5), '#4d6496');
    shape(c, el(0, -17.5, 6.2, 6.2), '#33e0ff', 1.3);
    c.beginPath(); c.arc(0, -17, 3.2, -Math.PI / 2 + 0.7, -Math.PI / 2 - 0.7 + Math.PI * 2); c.strokeStyle = '#1d3f8a'; c.lineWidth = 1.5; c.stroke(); line(c, [0, -21.4, 0, -17.6], '#1d3f8a', 1.5);
    shape(c, el(0, -33, 8.6, 7.6), '#aab4c4');
    shape(c, rr(-6.4, -36, 12.8, 6.4, 2), '#1b4fc4', 1.3);
    line(c, [-4.4, -33.4, -1.6, -33.4], '#e8f1ff', 1.3); line(c, [1.6, -33.4, 4.4, -33.4], '#e8f1ff', 1.3);
    c.beginPath(); c.arc(0, -34, 9.6, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = OL; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = '#1f2937'; c.lineWidth = 1.8; c.stroke();
    shape(c, rr(-11.4, -37, 4, 6.4, 1.6), '#1f2937', 1.2); shape(c, rr(7.4, -37, 4, 6.4, 1.6), '#1f2937', 1.2);
    c.beginPath(); c.moveTo(9.4, -31); c.quadraticCurveTo(8, -27, 3.4, -28); c.strokeStyle = OL; c.lineWidth = 1.4; c.stroke(); dot(c, 3, -28, 1.2, '#ff3348');
  },
  parchebot(c) {
    shape(c, el(-20, -24, 5.8, 10.5, 0.2), '#5b6578'); shape(c, el(20, -24, 5.8, 10.5, -0.2), '#5b6578');
    shape(c, el(-21.5, -13.6, 4.6, 4.2), '#7d889e', 1.5); shape(c, el(21.5, -13.6, 4.6, 4.2), '#7d889e', 1.5);
    shape(c, rr(-17, -41, 34, 37, 7), '#7d889e');
    shape(c, rr(-11, -34, 22, 13, 3), '#1b4fc4', 1.4); txt(c, '80 GB', 0, -27.4, 6.4, '#e8f1ff');
    c.fillStyle = 'rgba(232,241,255,.35)'; c.fillRect(-9, -22.6, 18 * 0.62, 1.6);
    for (const [bx, by, br] of [[-9, -12, -0.5], [10, -37, 0.6], [9, -9, 0.3]]) {
      c.save(); c.translate(bx, by); c.rotate(br); shape(c, rr(-7, -2.4, 14, 4.8, 2.4), '#f2c9a0', 1.2); shape(c, rr(-2.4, -2.4, 4.8, 4.8, 0.8), '#e3b088', 0); dot(c, -1, -0.8, 0.5, '#c99766'); dot(c, 1, 0.8, 0.5, '#c99766'); c.restore();
    }
    shape(c, rr(-10, -55, 20, 15, 4), '#9aa5ba');
    shape(c, rr(-7, -51, 14, 6, 2), '#2a0d14', 1.2);
    for (let i = 0; i < 3; i++) dot(c, -3.6 + i * 3.6, -48, 1.2, '#ff3348');
    line(c, [4, -55, 6, -62], OL, 1.6); shape(c, el(6.2, -63, 2.4, 2.4), '#ffcb3d', 1.1);
  },
  // 6-11-2026: SurvivalBot, el jefe de Microblizz cuando sale de su sede en el Modo Jefe: robot de oficina enorme con traje, corbata roja y chapa de «empleado del mes»
  survivalbot(c) {
    shape(c, rr(-13, -21, 10, 17, 3), '#3e4659'); shape(c, rr(3, -21, 10, 17, 3), '#3e4659');
    shape(c, rr(-16, -7, 14, 7, 2.5), '#20102c', 1.6); shape(c, rr(2, -7, 15, 7, 2.5), '#20102c', 1.6);
    shape(c, rr(-29, -48, 11, 24, 4), '#3e4659'); shape(c, rr(-31, -28, 14, 12, 4), '#aab4c4');
    shape(c, rr(-21, -54, 42, 35, 8), '#3e4659');
    shape(c, c => { c.moveTo(-8, -54); c.lineTo(0, -39); c.lineTo(8, -54); c.closePath(); }, '#ffffff', 1.4);
    shape(c, c => { c.moveTo(-2.3, -50); c.lineTo(2.3, -50); c.lineTo(3.6, -31); c.lineTo(0, -27); c.lineTo(-3.6, -31); c.closePath(); }, '#ff4b5c', 1.3);
    shape(c, rr(-3, -53, 6, 3.6, 1), '#c22a3a', 1.2);
    line(c, [-8, -54, -12, -41, -5, -37], '#2b3245', 2.2); line(c, [8, -54, 12, -41, 5, -37], '#2b3245', 2.2);
    shape(c, rr(8, -35, 10, 6, 1.2), '#ffcb3d', 1.2); c.fillStyle = '#b8860b'; c.fillRect(10, -32.6, 6, 1.2);
    shape(c, rr(18, -48, 11, 24, 4), '#3e4659'); shape(c, rr(17, -28, 15, 13, 4), '#aab4c4');
    line(c, [21, -22, 29, -22], '#7d889e', 1.2);
    shape(c, rr(-5, -58, 10, 5, 1.5), '#aab4c4', 1.3);
    shape(c, rr(-16, -79, 32, 22, 6), '#aab4c4');
    shape(c, rr(-13, -77, 26, 3.4, 1.4), '#d7dee9', 0);
    shape(c, rr(-13, -73, 26, 11, 3), '#20102c', 1.4);
    c.fillStyle = 'rgba(255,75,92,.35)'; c.fillRect(-11, -70.2, 22, 5.4);
    c.fillStyle = '#ff4b5c'; c.fillRect(-10, -68.8, 20, 2.6);
    line(c, [-8, -79, -9, -87], OL, 1.6); shape(c, el(-9, -88.6, 2.5, 2.5), '#7df3ff', 1.1);
    line(c, [8, -79, 9, -87], OL, 1.6); shape(c, el(9, -88.6, 2.5, 2.5), '#ffcb3d', 1.1);
  },
  x_rubble(c) {
    shape(c, el(0, -3, 23, 8), '#6b7280');
    shape(c, poly(-17, -3, -15, -15, -9, -12, -4, -20, 2, -13, 8, -18, 13, -11, 17, -14, 17, -3), '#9ca3af');
    shape(c, rr(-25, -8, 12, 7, 1.5), '#d1d5db', 1.5); shape(c, rr(11, -7, 14, 6, 1.5), '#d1d5db', 1.5);
    dot(c, -4, -6, 1.6, '#ff3df0'); dot(c, 5, -8, 1.6, '#22e3ff'); dot(c, 0, -3, 1.6, '#ffcb3d');
  },
});

;
// Fans Of · Arte: los dibujos de Phony (cada uno se dibuja en el suelo, con el origen bajo los pies y la altura en y negativa)
'use strict';
Object.assign(ART, {
  presi(c) {
    shape(c, rr(-9, -19, 7.5, 18, 2.4), '#1e293b', 1.6); shape(c, rr(1.5, -19, 7.5, 18, 2.4), '#1e293b', 1.6);
    shape(c, el(-5.6, -1.4, 6, 2.6), '#0f172a', 1.4); shape(c, el(5.6, -1.4, 6, 2.6), '#0f172a', 1.4);
    shape(c, el(0, -30, 15, 14.5), '#1e3a8a', 2);
    shape(c, poly(-6, -44, 6, -44, 0, -31), '#fff6ea', 1.4);
    shape(c, poly(-1.8, -42, 1.8, -42, 3, -29, 0, -24, -3, -29), '#ffcb3d', 1.3);
    shape(c, rr(-19, -38, 6.5, 15, 3), '#1e3a8a', 1.6); shape(c, el(-15.8, -22, 3.4, 3.4), '#e8b894', 1.3);
    shape(c, rr(11, -40, 6.5, 13, 3), '#1e3a8a', 1.6);
    c.save(); c.translate(19, -42); c.rotate(-0.25); shape(c, rr(-9, -6, 18, 12, 2), '#334155', 1.6); c.fillStyle = '#ffcb3d'; c.fillRect(-6.5, 0.5, 5, 2.6); otxt(c, '9,99', 2.5, -2.4, 5.2, '#fff6ea'); c.restore();
    shape(c, el(0, -52, 10.5, 10.5), '#e8b894', 2);
    shape(c, c2 => { c2.moveTo(-10.5, -52); c2.quadraticCurveTo(-11, -64, 0, -63.5); c2.quadraticCurveTo(11, -64, 10.5, -52); c2.quadraticCurveTo(9, -57, 0, -58); c2.quadraticCurveTo(-9, -57, -10.5, -52); c2.closePath(); }, '#d1d5db', 1.6);
    shape(c, el(-4, -53, 3.3, 3.1), '#e0f2fe', 1.2); shape(c, el(4, -53, 3.3, 3.1), '#e0f2fe', 1.2); line(c, [-0.8, -53, 0.8, -53], OL, 1.2); dot(c, -4, -52.6, 1.1, OL); dot(c, 4, -52.6, 1.1, OL);
    line(c, [-4.2, -46.2, 0, -45, 4.2, -46.2], OL, 1.5);
  },
  sp_cobro(c) { spBg(c, 'd'); c.save(); c.translate(0, -22); c.rotate(-0.2); shape(c, rr(-15, -9, 30, 19, 3), '#334155', 2); shape(c, rr(-15, -5, 30, 4, 0), '#0f172a', 0); shape(c, rr(-11, 3, 8, 4, 1), '#ffcb3d', 1); c.restore(); otxt(c, '9,99€', 2, -38, 7.6, '#ffe06a'); },
  /* ---------- v0.9.13: Phony y su PayStation (rival de la campaña 2) ---------- */
  descargabot(c) {
    line(c, [-9, -16, -13, -10], OL, 2.6); line(c, [-9, -16, -13, -10], '#cbd5e1', 1.2);
    line(c, [9, -16, 13, -10], OL, 2.6); line(c, [9, -16, 13, -10], '#cbd5e1', 1.2);
    shape(c, rr(-10, -32, 20, 28, 8), '#eef2f7');
    shape(c, rr(-7, -29, 14, 9, 2.4), '#111827', 1.3);
    dot(c, -3, -24.6, 1.6, '#3b82f6'); dot(c, 3, -24.6, 1.6, '#3b82f6');
    shape(c, rr(-7.4, -17, 14.8, 4.6, 2), '#1f2937', 1.2);
    c.fillStyle = '#3b82f6'; c.fillRect(-6.6, -16.2, 13.2 * 0.92, 3);
    txt(c, '99%', 0, -9.4, 4.6, '#1d4ed8');
    line(c, [0, -32, 0, -36], OL, 1.6);
    shape(c, poly(-2.6, -42, 2.6, -42, 2.6, -39.4, 4.6, -39.4, 0, -35, -4.6, -39.4, -2.6, -39.4), '#3b82f6', 1.1);
  },
  licenciabot(c) {
    c.save(); c.translate(14, -20); c.rotate(0.2);
    shape(c, rr(-5, -8, 10, 14, 1), '#fff', 1.4); line(c, [-3, -5, 3, -5], '#9ca3af', 0.9); line(c, [-3, -2.6, 3, -2.6], '#9ca3af', 0.9); line(c, [-3, -0.2, 1.4, -0.2], '#9ca3af', 0.9); dot(c, 2, 3, 1.8, '#dc2626');
    c.restore();
    shape(c, rr(-11, -30, 22, 26, 5), '#1e3a8a');
    shape(c, rr(-8, -26, 16, 10, 2.4), '#111827', 1.3);
    dot(c, -3.4, -21.2, 1.6, '#60a5fa'); dot(c, 3.4, -21.2, 1.6, '#60a5fa');
    line(c, [-3, -18, 3, -18], '#60a5fa', 1);
    shape(c, rr(-11, -10, 22, 3.6, 1.2), '#172554', 1.1);
    shape(c, el(10.6, -18, 3, 3), '#3b82f6', 1.3);
    shape(c, rr(-6, -33, 12, 3, 1), '#ffcb3d', 1.2); shape(c, rr(-6, -45, 12, 3, 1), '#ffcb3d', 1.2);
    shape(c, c => { c.moveTo(-4.6, -42); c.lineTo(4.6, -42); c.lineTo(0.8, -37.6); c.lineTo(4.6, -33); c.lineTo(-4.6, -33); c.lineTo(-0.8, -37.6); c.closePath(); }, 'rgba(200,230,255,.6)', 1.2);
    shape(c, poly(-3, -33, 3, -33, 0, -35.8), '#f59e0b', 0); dot(c, 0, -39.6, 0.8, '#f59e0b');
  },
  plusbot(c) {
    c.save(); c.translate(15, -22); c.rotate(-0.3); shape(c, rr(-6, -4, 12, 8, 1.4), '#ffcb3d', 1.3); c.fillStyle = '#b45309'; c.fillRect(-6, -1.8, 12, 1.6); c.restore();
    line(c, [9, -22, 12, -22], OL, 2.4);
    shape(c, el(0, -24, 12, 11.5), '#0ea5e9');
    shape(c, rr(-7.4, -32, 14.8, 6.6, 3.2), '#e0f2fe', 1.3);
    dot(c, -3, -28.7, 1.4, OL); dot(c, 3.4, -28.7, 1.4, OL);
    shape(c, el(0, -18.4, 5, 4.8), '#fff', 1.2);
    c.fillStyle = '#0284c7'; c.fillRect(-1.1, -21.6, 2.2, 6.4); c.fillRect(-3.2, -19.5, 6.4, 2.2);
    line(c, [-9, -16, -12, -11], OL, 1); shape(c, rr(-20, -11, 14, 6.6, 1.6), '#fff', 1.2); txt(c, '9,99', -13, -7.5, 4.6, '#dc2626');
    c.beginPath(); c.ellipse(0, -38, 7, 2, 0, 0, Math.PI * 2); c.strokeStyle = OL; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.5; c.stroke();
  },
  cobradlc(c) {
    line(c, [13, -22, 21, -18], OL, 3); line(c, [13, -22, 21, -18], '#94a3b8', 1.6);
    shape(c, rr(18, -26, 8, 11, 1.6), '#1f2937', 1.3); shape(c, rr(19.4, -24.6, 5.2, 3.6, 0.8), '#7be04a', 0);
    shape(c, c => { c.moveTo(-15, -4); c.lineTo(-15, -26); c.lineTo(15, -26); c.lineTo(17, -4); c.closePath(); }, '#64748b');
    shape(c, rr(-16, -10, 33, 6, 1.6), '#475569', 1.4);
    dot(c, 0.5, -7, 1.2, '#ffcb3d');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) shape(c, rr(-12 + j * 5.6, -23 + i * 4.4, 4, 3, 0.8), j === 3 ? '#f87171' : '#e2e8f0', 0.8);
    shape(c, rr(-11, -42, 22, 15, 3), '#334155');
    shape(c, rr(-8, -39, 16, 9, 2), '#111827', 1.2);
    txt(c, '€', -3.6, -34, 6.6, '#7be04a'); txt(c, '€', 3.6, -34, 6.6, '#7be04a');
    line(c, [-6.4, -38, -1.6, -37], '#7be04a', 1.1); line(c, [6.4, -38, 1.6, -37], '#7be04a', 1.1);
    shape(c, rr(-5, -49, 8, 8, 0.6), '#fff', 1.1); line(c, [-3.4, -46.6, 1.4, -46.6], '#9ca3af', 0.8); line(c, [-3.4, -44.6, 1.4, -44.6], '#9ca3af', 0.8);
  },
  servidorbot(c) {
    c.lineWidth = 3.4; c.strokeStyle = OL; c.beginPath(); c.moveTo(-16, -40); c.quadraticCurveTo(-26, -30, -22, -16); c.moveTo(16, -40); c.quadraticCurveTo(26, -30, 22, -16); c.stroke();
    c.lineWidth = 1.8; c.strokeStyle = '#facc15'; c.beginPath(); c.moveTo(-16, -40); c.quadraticCurveTo(-26, -30, -22, -16); c.stroke(); c.strokeStyle = '#3b82f6'; c.beginPath(); c.moveTo(16, -40); c.quadraticCurveTo(26, -30, 22, -16); c.stroke();
    shape(c, rr(-25, -17, 6, 5, 1), '#9ca3af', 1.2); shape(c, rr(19, -17, 6, 5, 1), '#9ca3af', 1.2);
    shape(c, rr(-17, -56, 34, 52, 3), '#1f2937');
    for (let i = 0; i < 6; i++) { const y = -52 + i * 7.6; shape(c, rr(-13, y, 26, 5.4, 1), '#111827', 1); for (let j = 0; j < 4; j++) { c.fillStyle = ['#22c55e', '#3b82f6', '#22c55e', '#f59e0b'][(i + j) % 4]; c.fillRect(-11 + j * 3.2, y + 1.8, 1.8, 1.8); } c.fillStyle = 'rgba(160,180,220,.35)'; c.fillRect(3, y + 2, 8, 1.2); }
    shape(c, el(-5, -48.6, 3, 2.6), '#fff', 1.1); shape(c, el(5, -48.6, 3, 2.6), '#fff', 1.1); dot(c, -4.2, -48.4, 1.2, '#ef4444'); dot(c, 5.8, -48.4, 1.2, '#ef4444');
    line(c, [-8, -52.4, -2.6, -51], OL, 1.4); line(c, [8, -52.4, 2.6, -51], OL, 1.4);
    c.save(); c.translate(0, -27); c.rotate(-0.08); shape(c, rr(-16, -4.6, 32, 9.2, 1.4), '#facc15', 1.4); c.fillStyle = OL; for (let i = -14; i < 16; i += 5) { c.beginPath(); c.moveTo(i, 4.6); c.lineTo(i + 3, -4.6); c.lineTo(i + 5, -4.6); c.lineTo(i + 2, 4.6); c.closePath(); c.fill(); } c.restore();
    shape(c, rr(-5, -60, 10, 4, 1), '#374151', 1.2);
    shape(c, c => { c.moveTo(-4.4, -60); c.quadraticCurveTo(-4.4, -66, 0, -66); c.quadraticCurveTo(4.4, -66, 4.4, -60); c.closePath(); }, '#ef4444', 1.3);
    dot(c, -1.4, -62.6, 1, 'rgba(255,255,255,.8)');
  },
  remasterbot(c) {
    shape(c, el(-20, -26, 5, 8, 0.2), '#8b8b8b');
    shape(c, rr(-18, -44, 36, 38, 7), '#8b8b8b');
    c.save(); c.beginPath(); rrPath(c, -18, -44, 36, 38, 7); c.clip();
    c.fillStyle = '#e11d48'; c.fillRect(0, -50, 30, 50);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(4, -41, 3.4, 28);
    c.fillStyle = '#a16207'; for (const [x, y] of [[-12, -36], [-8, -20], [-14, -14]]) { c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill(); }
    c.restore();
    shape(c, rr(-18, -44, 36, 38, 7), null, 2.2);
    line(c, [16, -26, 26, -40], OL, 3.4); line(c, [16, -26, 26, -40], '#a16207', 1.8); shape(c, rr(22, -48, 8, 9, 1.4), '#e11d48', 1.3);
    shape(c, el(16, -24, 4, 4), '#e11d48', 1.3);
    shape(c, rr(-12, -58, 24, 15, 4), '#8b8b8b');
    c.save(); c.beginPath(); rrPath(c, -12, -58, 24, 15, 4); c.clip(); c.fillStyle = '#e11d48'; c.fillRect(0, -60, 14, 18); c.restore();
    shape(c, rr(-12, -58, 24, 15, 4), null, 2);
    dot(c, -5, -51, 2, '#fde047'); dot(c, 5, -51, 2, '#fde047');
    c.save(); c.translate(-8, -28); c.rotate(-0.2); shape(c, rr(-8, -4.4, 16, 8.8, 1.4), '#fff', 1.3); txt(c, '70 €', 0, 0.4, 5.8, '#dc2626'); c.restore();
  },
  y_tower(c) {
    shape(c, rr(-20, -8, 40, 8, 2), '#1f2937');
    shape(c, rr(-15, -72, 30, 65, 5), '#334155');
    shape(c, rr(-15, -72, 5, 65, 2), '#475569', 0); line(c, [-10, -70, -10, -10], '#94a3b8', 1);
    shape(c, rr(-15, -72, 30, 65, 5), null, 2.2);
    shape(c, rr(-9, -64, 18, 11, 2), '#0f172a', 1.4); txt(c, '€', -3, -58.4, 8, '#ffcb3d'); txt(c, '€', 4, -58.4, 8, '#ffcb3d');
    shape(c, rr(-3, -46, 6, 14, 2), '#111827', 1.4); line(c, [0, -44, 0, -34], '#ffcb3d', 1.6);
    shape(c, rr(-10, -26, 14, 3, 1), '#94a3b8', 1); line(c, [-12, -30, 5, -20], '#dc2626', 1.6);
    shape(c, rr(-11, -16, 22, 4, 1.4), '#ffcb3d', 1.2);
    shape(c, el(0, -80, 9, 7), '#111827');
    shape(c, el(4.6, -80, 4, 4), '#ffcb3d', 1.3); dot(c, 5.4, -81, 1.3, '#fff7d6');
    line(c, [-4, -86, -7, -93], OL, 1.6); dot(c, -7.2, -93.6, 1.8, '#ffcb3d');
  },
  y_base(c) {
    shape(c, rr(-58, -10, 116, 11, 3), '#1f2937');
    shape(c, rr(-52, -66, 104, 57, 7), '#334155');
    shape(c, rr(-52, -66, 104, 9, 4), '#475569', 0); line(c, [-48, -57, 48, -57], '#94a3b8', 1.2);
    shape(c, rr(-52, -66, 104, 57, 7), null, 2.2);
    line(c, [-52, -15, 52, -15], '#ffcb3d', 2.4);
    shape(c, rr(-14, -36, 28, 22, 3), '#0f172a', 1.8); line(c, [0, -36, 0, -15], '#ffcb3d', 1.2);
    shape(c, rr(-46, -50, 28, 4, 1.4), '#94a3b8', 1.2);
    line(c, [-48, -56, -16, -41], '#dc2626', 2.4);
    c.save(); c.translate(-31, -27); c.rotate(-0.1); shape(c, rr(-17, -5, 34, 10, 2), '#fff', 1.4); txt(c, 'SIN LECTOR', 0, 0.5, 6, '#dc2626'); c.restore();
    shape(c, rr(22, -52, 24, 30, 3), '#0f172a', 1.6); shape(c, rr(32, -48, 4, 12, 1.4), '#111827', 1.1); line(c, [34, -47, 34, -37], '#ffcb3d', 1.6);
    txt(c, 'PAGA AQUÍ', 34, -28, 4.6, '#ffcb3d');
    shape(c, rr(-34, -98, 68, 24, 5), '#111827', 2);
    txt(c, 'PHONY', 0, -86, 14, '#ffcb3d');
    line(c, [-28, -78.6, 28, -78.6], '#dc2626', 1.6);
    line(c, [-20, -74, -20, -66], OL, 2.6); line(c, [20, -74, 20, -66], OL, 2.6);
    line(c, [0, -98, 0, -114], OL, 3); shape(c, el(0, -118, 4.4, 4.4), '#ffcb3d', 1.4);
    for (const [x, y] of [[-46, -88], [44, -94]]) { shape(c, el(x, y, 5.4, 5.4), '#ffcb3d', 1.4); txt(c, '€', x, y + 0.4, 6.4, '#a16207'); }
  },
});

;
// Fans Of · Arte: las cajas de cada sprite, buildSprites y drawVector (se carga después de todos los dibujos)
'use strict';
// sprite box: [width, height, anchorX, anchorY]
Object.assign(BOX, {
  squirrel: [60, 56, 30, 50], fox: [70, 62, 35, 56], bunny: [90, 96, 45, 88],
  becario: [52, 48, 26, 42], starbot: [60, 58, 28, 52], fallen: [70, 66, 35, 60],
  beaver: [56, 56, 28, 50], meercat: [64, 60, 32, 54], junkcoon: [66, 60, 33, 54], mechavaca: [84, 78, 42, 70], vaca: [52, 50, 26, 44],
  necrolord: [84, 92, 42, 84], skeleton: [44, 40, 22, 36], zombie: [54, 50, 27, 44], ghostmage: [62, 66, 31, 60], banshee: [64, 60, 32, 54], skullknight: [76, 78, 38, 70], stitchbrute: [92, 84, 46, 76],
  u_tower: [70, 96, 35, 90], u_base: [124, 128, 62, 120], u_rubble: [64, 40, 32, 30],
  twitchking: [86, 92, 43, 84], subswarm: [44, 42, 22, 38], hypebeast: [56, 56, 28, 50], viralbot: [60, 58, 30, 52], snackmom: [62, 60, 31, 54], hypetrain: [86, 68, 43, 62], banhammer: [86, 82, 43, 74],
  epicchampion: [90, 96, 45, 88], cupidarcher: [60, 58, 30, 52], hoplite: [56, 58, 28, 52], shieldmaiden: [66, 66, 33, 58], thundergod: [70, 72, 35, 64], medusa: [64, 62, 32, 54], minotaur: [86, 84, 43, 76],
  cybermarine: [88, 90, 44, 82], drone: [44, 40, 22, 36], nanobot: [40, 36, 20, 32], cyberninja: [60, 56, 30, 50], techdroid: [60, 58, 30, 52], hackerkid: [56, 52, 28, 46], neonsniper: [72, 58, 36, 52], siegemech: [92, 82, 46, 74],
  memelord: [84, 90, 42, 82], suchdog: [56, 52, 28, 46], gifblaster: [60, 56, 30, 50], synthcat: [64, 56, 32, 50], trollbot: [70, 66, 35, 58], stonks: [64, 64, 32, 56], chonkcat: [92, 80, 46, 72],
  s_tower: [70, 100, 35, 94], s_base: [124, 124, 62, 116], h_tower: [70, 108, 35, 102], h_base: [130, 128, 65, 120], c_tower: [70, 96, 35, 90], c_base: [130, 124, 65, 116], m_tower: [70, 100, 35, 94], m_base: [124, 128, 62, 120], x_rubble: [64, 40, 32, 30],
  p_tower: [70, 96, 35, 90], p_base: [124, 120, 62, 112], e_tower: [64, 100, 32, 94], e_base: [140, 162, 70, 154],
  p_rubble: [64, 40, 32, 30], e_rubble: [64, 40, 32, 30],
  cajabotin: [64, 56, 32, 50], soportebot: [60, 60, 30, 54], parchebot: [80, 74, 40, 66], survivalbot: [70, 98, 35, 92],
  vikingo: [96, 96, 48, 88], vikingsquad: [52, 52, 26, 46], swarmbug: [44, 34, 20, 30], retromarine: [72, 62, 34, 56], ghostagent: [72, 56, 30, 50], rockracer: [64, 40, 32, 34], titanbeta: [96, 84, 48, 76],
  o_tower: [70, 100, 35, 94], o_base: [124, 124, 62, 116],
  descargabot: [44, 50, 22, 44], licenciabot: [56, 56, 26, 50], plusbot: [56, 52, 26, 46], cobradlc: [64, 62, 30, 56], servidorbot: [76, 76, 38, 70], remasterbot: [80, 72, 38, 64],
  y_tower: [70, 104, 35, 98], y_base: [130, 132, 65, 124],
  directora: [92, 86, 44, 78], extras: [40, 42, 20, 38], doble: [52, 52, 26, 46], heroe: [56, 60, 28, 56], detective: [58, 58, 26, 52], spoiler: [56, 56, 26, 50], kaiju: [100, 80, 54, 72],
  k_tower: [70, 96, 35, 90], k_base: [124, 120, 62, 112],
  progamer: [90, 88, 42, 80], noobs: [40, 44, 20, 40], speedrunner: [56, 50, 28, 46], modder: [56, 56, 26, 50], coleccionista: [60, 56, 30, 50], ragequitter: [60, 70, 28, 64], recreativa: [76, 80, 38, 72],
  g_tower: [70, 92, 35, 86], g_base: [124, 116, 62, 108],
  // v0.9.15: gashapón de cartas
  ceo: [60, 72, 26, 68], presi: [60, 72, 26, 68], sp_crunch: [56, 54, 28, 50], sp_review: [56, 54, 28, 50], huron: [64, 56, 32, 50], sombra: [62, 60, 31, 54], hater: [64, 64, 30, 58], arpia: [64, 60, 32, 54], dron: [56, 50, 28, 44], clickbait: [52, 56, 26, 50], campero: [60, 58, 30, 52], espia: [56, 60, 28, 54], paparazzi: [60, 60, 26, 54], sp_bellotas: [56, 54, 28, 50], sp_botiquin: [56, 54, 28, 50], sp_pulgas: [56, 54, 28, 50], sp_lapidas: [56, 54, 28, 50], sp_formol: [56, 54, 28, 50], sp_eternas: [56, 54, 28, 50], sp_donaciones: [56, 54, 28, 50], sp_merienda: [56, 54, 28, 50], sp_baneo: [56, 54, 28, 50], sp_rayo: [56, 54, 28, 50], sp_ambrosia: [56, 54, 28, 50], sp_nerfeo: [56, 54, 28, 50], sp_orbital: [56, 54, 28, 50], sp_nanobots: [56, 54, 28, 50], sp_update: [56, 54, 28, 50], sp_gatos: [56, 54, 28, 50], sp_likes: [56, 54, 28, 50], sp_confusion: [56, 54, 28, 50], sp_critico: [56, 54, 28, 50], sp_energetica: [56, 54, 28, 50], sp_ping: [56, 54, 28, 50], sp_cartuchos: [56, 54, 28, 50], sp_parchefan: [56, 54, 28, 50], sp_cancelado: [56, 54, 28, 50], sp_taquilla: [56, 54, 28, 50], sp_maquillaje: [56, 54, 28, 50], sp_remake: [56, 54, 28, 50], sp_despido: [56, 54, 28, 50], sp_cobro: [56, 54, 28, 50],
});
const SPR = {};
function buildSprites() {
  for (const key in ART) {
    const [w, h, ax, ay] = BOX[key];
    const c = document.createElement('canvas'); c.width = Math.ceil(w * RES); c.height = Math.ceil(h * RES);
    const x = c.getContext('2d'); x.scale(RES, RES); x.translate(ax, ay); x.lineJoin = 'round'; x.lineCap = 'round';
    ART[key](x);
    if (!key.endsWith('_rubble')) {   // v0.9.8: luz suave arriba y sombra abajo para dar volumen
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
      const sg = x.createLinearGradient(0, 0, 0, c.height);
      sg.addColorStop(0, 'rgba(255,248,225,.24)'); sg.addColorStop(0.4, 'rgba(255,248,225,0)'); sg.addColorStop(0.66, 'rgba(40,10,60,0)'); sg.addColorStop(1, 'rgba(40,10,60,.3)');
      x.fillStyle = sg; x.fillRect(0, 0, c.width, c.height); x.restore();
    }
    const wc = document.createElement('canvas'); wc.width = c.width; wc.height = c.height;
    const wx = wc.getContext('2d'); wx.drawImage(c, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#fff'; wx.fillRect(0, 0, wc.width, wc.height);
    let gc = null;
    if (TYPES[key]) { gc = document.createElement('canvas'); gc.width = c.width; gc.height = c.height; const gx = gc.getContext('2d'); gx.drawImage(c, 0, 0); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = '#9aa3a0'; gx.fillRect(0, 0, gc.width, gc.height); }
    SPR[key] = { c, w: wc, g: gc, wd: w, ht: h, ax, ay };
  }
}
// draw a character straight from vectors (sharp at any size: cards and title)
function drawVector(c, key, x, y, h, flip = 1) {
  const sc = h / (TYPES[key] ? TYPES[key].top : TOPS[key]);
  c.save(); c.translate(x, y); c.scale(sc * flip, sc); c.lineJoin = 'round'; c.lineCap = 'round'; ART[key](c);
  const T = TYPES[key];
  if (T && T.foot) { for (const fx of [-0.4, 0.4]) { const r = CFG.units[key].r; c.beginPath(); c.ellipse(fx * r, -1, r * 0.3, r * 0.19, 0, 0, Math.PI * 2); c.fillStyle = T.foot; c.fill(); c.lineWidth = 1.6; c.strokeStyle = OL; c.stroke(); } }
  c.restore();
}

/* ---------- arena background (painted once) ---------- */

;
// Fans Of · La serie: las canciones. Están escritas como partituras (no hay archivos de sonido): el motor de música las toca nota a nota.
// Una por facción, la del menú, una por jefe y las dos del final de la partida. Un juego puede añadir las suyas con Object.assign(TRACKS, {…}).
'use strict';
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], wt: [0, 2, 4, 6, 8, 10],
  // dórica (cuento antiguo), lidia (sueño, flotar), mixolidia (folk), pentatónica mayor y hirajoshi (Japón): las canciones de los mundos de Pop (ADR 299)
  dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8] };
// "4 - . 2" -> [{ s: 0, v: 4, n: 2 }, { s: 3, v: 2, n: 1 }]   (s = step 0-15, n = length in steps; "-" holds, "." rests, "?" = random note)
function mseq(str) {
  const out = [];
  str.trim().split(/\s+/).forEach((t, i) => {
    if (t === '-') { if (out.length) out[out.length - 1].n++; }
    else if (t !== '.') out.push({ s: i, v: t === '?' ? '?' : (isNaN(+t) ? t : +t), n: 1 });
  });
  return out;
}
const TRACKS = (() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  const T = {
    // música de espera de Microblizz: ascensor, jazz suave, nada que ver con el caos de ahí abajo
    menu: mk({
      bpm: 92, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.34, lp: 1600, att: 0.25 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.9, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // Animales Locos: dibujos animados, saltarín
    animales: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'square', vol: 0.16, lp: 1200, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . o . r . o . r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'square', vol: 0.2, gate: 0.55, lp: 4000, oct: 7, up: 7, seq: [
        '4 . 4 2 . 0 . 2 4 - . . 7 . 4 .',
        '6 . 6 4 . 1 . 4 6 - . . 8 . 6 .',
        '5 . 7 5 . 2 . 5 7 - . . 9 . 7 .',
        '5 . 3 5 . 7 . 5 7 8 9 8 7 5 4 2'] } }),
    // No-Muertos: lento, gótico, campanas de caja de música
    nomuertos: mk({
      bpm: 78, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.8,
      pad: { wave: 'sawtooth', vol: 0.28, lp: 700, att: 0.5 },
      bass: { wave: 'triangle', vol: 0.8, oct: 0, seq: 'r - - - - - - - o . . . r . . .' },
      drums: { k: 'x.......x.x.....', t: '........x.......' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.5, min: 1.2, oct: 14, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . . .',
        '5 . . . 7 . . . 5 . . . 4 . . .',
        '7 . . . 5 . . . 3 . . . 5 . . .',
        '8 . . . 6 . . . 4 . . . 6 . 7 .'] } }),
    // Streamers: pop de directo, bombo a negro y palmas
    streamers: mk({
      bpm: 124, tonic: 50, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 2200, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 600, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 3000, oct: 0, gate: 0.5, seq: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 1' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 9, lp: 3500, gate: 0.8, oct: 7, up: 0, seq: [
        '2 . 4 . 7 - - . 4 . 2 . 4 - . .',
        '6 . 4 . 6 . 8 - . . 6 . 4 . 2 .',
        '5 . 7 . 9 - - . 7 . 5 . 7 - . .',
        '5 . 7 . 10 - - . 9 . 7 . 5 . 3 .'] } }),
    // Héroes: fanfarria épica, marcha y trompetas
    heroes: mk({
      bpm: 100, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1400, att: 0.25 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . . r . . r . r . . r . . . .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x.x.', t: '..............x.' },
      lead: { wave: 'sawtooth', vol: 0.22, det: 7, lp: 3000, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - . 0 . 4 - - 7 - - - 4 - . .',
        '3 - . 3 . 7 - - 10 - - - 7 - . .',
        '4 - . 4 . 8 - - 11 - - - 8 - 6 .',
        '7 - - - 4 - 7 - 9 - 8 - 7 - - -'] } }),
    // Ciberpunks: synthwave, bajo pulsante y arpegio
    ciber: mk({
      bpm: 112, tonic: 45, scale: 'min', prog: [0, 0, 6, 5], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.13, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, oct: 0, seq: 'r r . r r . r . r r . r r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 2500, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 10, lp: 2200, gate: 0.95, oct: 14, up: 0, seq: [
        '4 - - . 2 . 0 . 2 - - - . . . .',
        '4 - - . 7 - 6 - 4 - . . . . . .',
        '6 - - . 4 . 3 . 4 - - - . . 1 .',
        '5 - - . 7 - 9 - 7 - 5 - 4 - . .'] } }),
    // Memes: rápido, raro y con notas al azar (RNG)
    memes: mk({
      bpm: 140, tonic: 55, scale: 'maj', prog: [0, 3, 4, 3], swing: 0.05, dv: 1,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 900, seq: 'r . r . o . r . r . r . o . f .' },
      drums: { k: 'x..x..x...x.x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.19, lp: 3500, gate: 0.6, oct: 7, up: 7, seq: [
        '4 . 4 . ? . 7 - . ? . 4 . ? . 2',
        '3 . 3 . ? . 5 - . ? . 3 . ? . 7',
        '4 . 4 . ? . 6 - . ? . 4 . ? . 8',
        '3 . ? . 5 . ? . 7 . ? . 5 . ? .'] } }),
    // Jefes (y CEO de Microblizz): amenaza corporativa
    boss: mk({
      bpm: 150, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ---- un tema por jefe de mundo (v0.9.8) ----
    // Mundo 1, SurvivalBot: robot corporativo con tecleo de oficina
    boss0: mk({
      bpm: 128, tonic: 45, scale: 'min', prog: [0, 5, 6, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 3000, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 . 4 .',
        '5 . 7 . 9 . 7 . 5 . 9 . 12 . 9 .',
        '6 . 8 . 10 . 8 . 6 . 10 . 13 . 10 .',
        '4 . 6 . 8 . 6 . 4 . 8 . 11 . 7 -'] } }),
    // Mundo 2, NecroLord corrupto: órgano de catedral en menor armónica
    boss1: mk({
      bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.2, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, seq: 'r - - - r - - - r - - - o - r -' },
      drums: { k: 'x.......x.......', t: '....x.......x.x.' },
      lead: { wave: 'square', vol: 0.16, det: 5, lp: 2200, gate: 0.95, oct: 7, up: 0, seq: [
        '7 - - - 6 - 7 - 9 - - - 7 - 4 -',
        '5 - - - 7 - 9 - 12 - - - 9 - 7 -',
        '3 - - - 5 - 7 - 10 - - - 8 - 7 -',
        '4 - - - 6 - 8 - 11 - - - 10 - 8 -'] } }),
    // Mundo 3, StreamKing corrupto: EDM de directo patrocinado con fallos (notas al azar)
    boss2: mk({
      bpm: 128, tonic: 47, scale: 'min', prog: [0, 5, 2, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: '. . r . . . r . . . r . . . r r' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '......x.......x.', o: '..x.......x.....' },
      arp: { wave: 'square', vol: 0.09, lp: 3200, oct: 7, gate: 0.4, seq: '0 2 1 3 0 2 1 3 0 2 1 3 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.18, det: 14, lp: 3200, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 0 . 2 . 4 . ? . 4 . 2 . 0 .',
        '0 . 0 . 2 . 4 . ? . 5 . 4 . 2 .',
        '2 . 2 . 4 . 6 . ? . 7 . 6 . 4 .',
        '6 . 6 . 8 . 9 . ? ? ? ? 8 . 6 .'] } }),
    // Mundo 4, EpicChampion corrupto: épica de guerra en menor, tambores y metales
    boss3: mk({
      bpm: 112, tonic: 50, scale: 'min', prog: [0, 5, 6, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.22, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.75, seq: 'r . . r . . r . r . . r . . r .' },
      drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 8, lp: 2600, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - - . 0 . 2 - 4 - - - 2 - 0 -',
        '5 - - . 5 . 4 - 2 - - - 4 - 5 -',
        '6 - - . 6 . 8 - 9 - - - 8 - 6 -',
        '7 - - - 4 - 7 - 9 - 7 - 4 - - -'] } }),
    // Mundo 5, CyberMarine corrupto: darksynth industrial
    boss4: mk({
      bpm: 118, tonic: 45, scale: 'phr', prog: [0, 0, 1, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 900, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 600, oct: 0, seq: 'r r r r r r r r r r r r o o r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2400, oct: 7, gate: 0.35, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 12, lp: 2000, gate: 0.95, oct: 14, up: 0, seq: [
        '0 - - - . . 1 - 0 - - - . . . .',
        '0 - - - . . 3 - 1 - - - . . . .',
        '1 - - - . . 3 - 4 - - - 3 - 1 -',
        '6 - - - 5 - 4 - 3 - 1 - 0 - - -'] } }),
    // Mundo 6, MemeLord corrupto: caos en escala de tonos enteros, con notas al azar
    boss5: mk({
      bpm: 156, tonic: 52, scale: 'wt', prog: [0, 1, 0, 2], swing: 0.12, dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1400, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . o . r . o . r o . r . o r .' },
      drums: { k: 'x..x..x.x..x.x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, lp: 3600, gate: 0.6, oct: 6, up: 6, seq: [
        '0 . 2 . 4 . ? . 6 . ? . 4 . 2 .',
        '1 . 3 . 5 . ? . 7 . ? . 5 . 3 .',
        '0 . 2 . 4 . ? ? ? ? 8 . 6 . 4 .',
        '2 . 4 . 6 . 8 - - . ? . ? . ? .'] } }),
    // Mundo 7 y Modo Jefe, el CEO: la música de espera del menú… en versión malvada
    boss6: mk({
      bpm: 138, tonic: 53, scale: 'hmin', prog: [0, 5, 1, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 10, lp: 2600, gate: 0.9, oct: 7, up: 7, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // ---- v0.9.13: facciones nuevas
    // Comunidad Gamer: chiptune con ritmo de torneo
    gamer: mk({
      bpm: 136, tonic: 50, scale: 'min', prog: [0, 5, 2, 6], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 1600, att: 0.03 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . r r . r . r r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3400, oct: 7, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 2' },
      lead: { wave: 'square', vol: 0.17, lp: 3600, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 - . .',
        '5 . 4 . 2 . 0 . 2 . 4 . 5 - . .',
        '2 . 4 . 5 . 4 . 2 . 5 . 9 - . .',
        '6 . 5 . 4 . 2 . 1 . 2 . 4 - 6 .'] } }),
    // Olvidados: 8 bits nostálgicos, como un juego que nunca salió
    olvidados: mk({
      bpm: 112, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.08, dv: 0.9,
      pad: { wave: 'triangle', vol: 0.16, lp: 1200, att: 0.08 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . r . . r . r . . r . . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2400, oct: 7, gate: 0.5, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 1 2 3' },
      lead: { wave: 'square', vol: 0.15, lp: 2600, gate: 0.85, oct: 7, up: 7, seq: [
        '4 - - . 2 . 4 . 7 - - . 6 - 4 .',
        '4 - - . 1 . 4 . 6 - - . 4 - 1 .',
        '5 - - . 4 . 2 . 4 - - . 2 - 0 .',
        '3 - - . 4 . 5 . 6 - - - 4 - - .'] } }),
    // Cultura Pop: fanfarria de película taquillera
    pop: mk({
      bpm: 120, tonic: 48, scale: 'maj', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 1400, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 700, seq: 'r . . r r . . . r . . r r . o .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x..x', t: '..............x.', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 8, lp: 3000, gate: 0.9, oct: 7, up: 0, seq: [
        '4 - - 4 7 - - - 9 - 7 - 4 - - -',
        '5 - - 5 7 - - - 9 - 11 - 12 - - -',
        '10 - - 9 7 - - - 5 - 7 - 9 - - -',
        '11 - - - 9 - 7 - 8 - - - 11 - - -'] } }),
    // Mundo 8, VikingoPerdido corrupto: marcha vikinga con tambores de guerra
    boss7: mk({
      bpm: 104, tonic: 45, scale: 'min', prog: [0, 6, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 900, att: 0.1 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r r r .' },
      drums: { k: 'x...x...x...x.x.', t: '..x...x...x.xx..', s: '....x.......x...' },
      lead: { wave: 'square', vol: 0.18, det: 6, lp: 2400, gate: 0.85, oct: 7, up: 0, seq: [
        '0 - - 2 3 - 2 - 0 - - - 4 - 3 -',
        '6 - - 5 4 - 3 - 4 - - - 2 - - -',
        '5 - - 4 3 - 2 - 3 - - - 5 - 7 -',
        '6 - - - 4 - - - 6 - 5 - 4 - - -'] } }),
    // Mundo 9, PayStation sin lector: música de tienda de consolas, pero fría y amenazante
    boss8: mk({
      bpm: 132, tonic: 47, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 650, oct: 0, seq: 'r . r . . r . r r . r . . r o .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
      arp: { wave: 'triangle', vol: 0.09, lp: 3200, oct: 7, gate: 0.5, seq: '0 2 1 3 0 2 1 3 0 2 1 3 3 2 1 0' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 12, lp: 2800, gate: 0.8, oct: 14, up: 0, seq: [
        '0 . . 0 . . 2 . 4 . . 4 . . 2 .',
        '5 . . 5 . . 4 . 2 . . 2 . . 4 .',
        '3 . . 3 . . 2 . 0 . . 0 . . 2 .',
        '4 . . 6 . . 7 - - . 6 . 4 . 2 .'] } }),
    // Mundo 10, ProGamer corrupto: electrónica de final de torneo
    boss9: mk({
      bpm: 150, tonic: 49, scale: 'min', prog: [0, 0, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 750, oct: 0, seq: '. r . r . r . r . r . r . r r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '.x.x.x.x.x.x.x.x', o: '..............x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3600, oct: 14, gate: 0.35, seq: '0 1 2 3 0 1 2 3 0 1 2 3 3 2 1 0' },
      lead: { wave: 'square', vol: 0.17, det: 8, lp: 3400, gate: 0.6, oct: 14, up: 0, seq: [
        '0 . 0 . 3 . 0 . 4 . 3 . 2 . 0 .',
        '0 . 0 . 3 . 0 . 6 . 5 . 4 . 2 .',
        '5 . 5 . 7 . 5 . 9 . 7 . 5 . 4 .',
        '6 . 6 . 8 . 6 . 10 - - . 9 . 8 .'] } }),
    // Mundo 11, LaDirectora corrupta: tráiler dramático en menor armónica
    boss10: mk({
      bpm: 92, tonic: 41, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.15 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, seq: 'r - - - . . r . r - - - . . o .' },
      drums: { k: 'x.......x.x.....', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.95, oct: 7, up: 7, seq: [
        '4 - - - 3 - 4 - 6 - - - 4 - - -',
        '5 - - - 4 - 2 - 4 - - - 2 - - -',
        '3 - - - 2 - 3 - 5 - - - 3 - - -',
        '4 - - - 6 - 7 - 6 - - - 4 - - -'] } }),
    // Mundo 12, el Presidente de Phony: el sonido de arranque de una consola… en versión malvada
    boss11: mk({
      bpm: 144, tonic: 46, scale: 'phr', prog: [0, 1, 0, 5], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2700, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 1 . 0 . 4 - - . 3 . 1 . 0 .',
        '1 . 2 . 1 . 5 - - . 4 . 2 . 1 .',
        '0 . 1 . 3 . 4 - - . 6 . 7 - - .',
        '5 . 4 . 3 . 1 - - . 0 . 1 . 0 .'] } }),
    // jingles de final de partida (suenan una vez y vuelve el menú)
    win: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    lose: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  };
  return T;
})();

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
// Fans Of · La serie: QUÉ habilidades y objetos existen, con su nombre, su rareza y su icono. Son los mismos en todos los juegos.
// Lo que HACE cada uno, y cuánto, lo dice cada juego (el mismo objeto puede dar una cosa en un juego y otra en otro),
// y un juego solo reparte los que usa. ic: las dos letras del icono · fac: de qué facción es · pass: premio del pase de batalla
// (no sale en el gashapón ni se puede despedir o volver a sortear).
'use strict';
// Rarezas con los colores de siempre en los videojuegos (v0.9.62): Común gris, Poco común verde, Rara azul, Épica lila,
// Legendaria naranja y Mítica roja. [nombre, color claro, color oscuro]. OJO: la clave 'common' es «Poco común» (lo que antes
// se llamaba Común; así no cambian las partidas guardadas ni el servidor). 'basic' es la Común gris (desde v0.9.63). 'mythic' (Mítica)
// aún no tiene nada: se reserva para objetos de eventos y torneos. Las cartas de líder usan los colores de la Legendaria.
const RARITY = { basic: ['Común', '#c3c9d4', '#5f6673'], common: ['Poco común', '#7be04a', '#2f8a1c'], rare: ['Rara', '#5aaeff', '#1d5fc9'],
  epic: ['Épica', '#d08cff', '#6d28c9'], legendary: ['Legendaria', '#ffb547', '#d9620c'], mythic: ['Mítica', '#ff6464', '#b3121f'] };
const CATALOGO = {
  /* ---------- habilidades: una por carta ---------- */
  ab: {
    cafeina:  { name: 'Cafeína', rar: 'basic', ic: 'CF' },
    piel:     { name: 'Piel dura', rar: 'basic', ic: 'PD' },
    punos:    { name: 'Puños de hierro', rar: 'basic', ic: 'PH' },
    reflejos: { name: 'Reflejos', rar: 'common', ic: 'RF' },
    plasma:   { name: 'Escudo de plasma', rar: 'rare', fac: 'ciber', ic: 'EP' },
    sigilo:   { name: 'Sigilo inicial', rar: 'rare', fac: 'animales', ic: 'SG' },
    escarcha: { name: 'Escarcha', rar: 'rare', fac: 'nomuertos', ic: 'ES' },
    vampiro:  { name: 'Vampirismo', rar: 'rare', ic: 'VP' },
    cadena:   { name: 'Rayo en cadena', rar: 'epic', fac: 'heroes', ic: 'RC' },
    provoca:  { name: 'Provocación', rar: 'epic', fac: 'memes', ic: 'PV' },
    renacer:  { name: 'Renacer', rar: 'epic', fac: 'nomuertos', ic: 'RN' },
    grito:    { name: 'Grito', rar: 'epic', fac: 'nomuertos', ic: 'GR' },
    clon:     { name: 'Clon viral', rar: 'legendary', fac: 'memes', ic: 'CV' },
    furia:    { name: 'Furia legendaria', rar: 'legendary', ic: 'FL' },
    // v0.9.12: habilidades con efectos nuevos
    speedrun:   { name: 'Speedrun', rar: 'common', ic: 'SR' },
    hitbox:     { name: 'Hitbox dudosa', rar: 'common', ic: 'HB' },
    microtrans: { name: 'Microtransacción', rar: 'rare', ic: 'MT' },
    ragequit:   { name: 'Rage quit', rar: 'rare', ic: 'RQ' },
    modofoto:   { name: 'Modo foto', rar: 'epic', ic: 'MF' },
    dlc:        { name: 'DLC gratis', rar: 'epic', ic: 'DL' },
    gigante:    { name: 'Modo gigante', rar: 'legendary', ic: 'MG' },
    iman:       { name: 'Imán de CAOS', rar: 'epic', ic: 'IC' },
    // octubre de 2026: habilidades locas
    ceo:        { name: 'Llamada del CEO', rar: 'legendary', ic: 'LC' },
    super:      { name: 'Modo Súper', rar: 'epic', ic: 'MS' },
    wallhack:   { name: 'Wallhack', rar: 'rare', ic: 'WH' },
    ragdoll:    { name: 'Ragdoll', rar: 'rare', ic: 'RD' },
    lag:        { name: 'Lag', rar: 'rare', ic: 'LG' },
    dios:       { name: 'Modo Dios', rar: 'epic', ic: 'GD' },
    bullet:     { name: 'Bullet Time', rar: 'epic', ic: 'BT' },
    lootbox:    { name: 'Lootbox humana', rar: 'epic', ic: 'LB' },
    emotes:     { name: 'Spam de emotes', rar: 'common', ic: 'EM' },
    ping:       { name: 'Ping 999', rar: 'rare', ic: 'PG' },
    clipping:   { name: 'Clipping', rar: 'common', ic: 'CL' },
    p2w:        { name: 'Pay to Win', rar: 'legendary', ic: 'P2' },
  },
  /* ---------- objetos: arma, cabeza y accesorio ---------- */
  eq: {
    espada_carton: { name: 'Espada de cartón piedra', slot: 'weapon', rar: 'basic' },
    raton_dpi:     { name: 'Ratón de 16.000 DPI', slot: 'weapon', rar: 'rare' },
    teclado_rgb:   { name: 'Teclado mecánico RGB', slot: 'weapon', rar: 'epic' },
    banhammer_oro: { name: 'BanHammer de oro', slot: 'weapon', rar: 'legendary' },
    cuernos:       { name: 'Casco con cuernos', slot: 'head', rar: 'basic' },
    corona_carton: { name: 'Corona de hamburguesería', slot: 'head', rar: 'rare' },
    gorro_aluminio:{ name: 'Gorro de papel de aluminio', slot: 'head', rar: 'epic' },
    auriculares:   { name: 'Auriculares con cancelación de ruido', slot: 'head', rar: 'epic' },
    taza:          { name: 'Taza del becario', slot: 'acc', rar: 'basic' },
    pase_caducado: { name: 'Pase de batalla caducado', slot: 'acc', rar: 'common' },
    almohada:      { name: 'Almohada de viaje', slot: 'acc', rar: 'rare' },
    silla_gamer:   { name: 'Silla gamer portátil', slot: 'acc', rar: 'epic' },
    cofre:         { name: 'Cofre de botín sin abrir', slot: 'acc', rar: 'legendary' },
    diploma:       { name: 'Diploma de Becario del Mes', slot: 'acc', rar: 'rare', pass: true },
    corbata_ceo:   { name: 'Corbata del CEO', slot: 'acc', rar: 'legendary', pass: true },
    // v0.9.12: objetos con efectos nuevos
    mando_cable:  { name: 'Mando con cable de 3 metros', slot: 'weapon', rar: 'common' },
    baguette:     { name: 'Baguette de ayer', slot: 'weapon', rar: 'rare' },
    lanzaconfeti: { name: 'Lanzaconfeti', slot: 'weapon', rar: 'epic' },
    gorra_reves:  { name: 'Gorra del revés', slot: 'head', rar: 'common' },
    casco_vr:     { name: 'Casco de realidad virtual', slot: 'head', rar: 'rare' },
    orejas_gato:  { name: 'Diadema de orejas de gato', slot: 'head', rar: 'epic' },
    bebida_xxl:   { name: 'Bebida energética XXL', slot: 'acc', rar: 'common' },
    disco_fisico: { name: 'Disco físico de coleccionista', slot: 'acc', rar: 'rare' },
    alfombrilla:  { name: 'Alfombrilla XXL', slot: 'acc', rar: 'epic' },
    // v0.9.15: objetos de facción: más fuertes, pero solo los puede llevar el líder de su facción
    zanahoria_oro:   { name: 'Zanahoria de oro', slot: 'weapon', rar: 'legendary', fac: 'animales' },
    corona_huesos:   { name: 'Corona de huesos', slot: 'head', rar: 'legendary', fac: 'nomuertos' },
    microfono_oro:   { name: 'Micrófono de oro', slot: 'acc', rar: 'legendary', fac: 'streamers' },
    yelmo_olimpo:    { name: 'Yelmo del Olimpo', slot: 'head', rar: 'legendary', fac: 'heroes' },
    nucleo_plasma:   { name: 'Núcleo de plasma', slot: 'acc', rar: 'legendary', fac: 'ciber' },
    gafas_pixel:     { name: 'Gafas pixeladas', slot: 'head', rar: 'legendary', fac: 'memes' },
    raton_campeon:   { name: 'Ratón del campeón', slot: 'weapon', rar: 'legendary', fac: 'gamer' },
    cartucho_dorado: { name: 'Cartucho dorado', slot: 'acc', rar: 'legendary', fac: 'olvidados' },
    claqueta_oro:    { name: 'Claqueta de oro', slot: 'weapon', rar: 'legendary', fac: 'pop' },
    boton_pausa:  { name: 'Botón de pausa', slot: 'acc', rar: 'epic' },
    // octubre de 2026: tanda grande para el gashapón
    palo_selfie:      { name: 'Palo selfie', slot: 'weapon', rar: 'basic' },
    cable_hdmi:       { name: 'Cable HDMI enrollado', slot: 'weapon', rar: 'common' },
    pincho_kebab:     { name: 'Pincho de kebab', slot: 'weapon', rar: 'rare' },
    micro_karaoke:    { name: 'Micrófono de karaoke', slot: 'weapon', rar: 'rare' },
    mazo_hotfix:      { name: 'Mazo del hotfix', slot: 'weapon', rar: 'epic' },
    joystick:         { name: 'Joystick de recreativa', slot: 'weapon', rar: 'epic' },
    katana_steam:     { name: 'Katana de oferta de Steam', slot: 'weapon', rar: 'legendary' },
    gorro_abuela:     { name: 'Gorro de lana de la abuela', slot: 'head', rar: 'basic' },
    gorro_cumple:     { name: 'Gorro de cumpleaños', slot: 'head', rar: 'common' },
    casco_moto:       { name: 'Casco de moto', slot: 'head', rar: 'common' },
    mascara_luchador: { name: 'Máscara de luchador', slot: 'head', rar: 'rare' },
    corona_troll:     { name: 'Corona del troll', slot: 'head', rar: 'legendary' },
    patinete:         { name: 'Patinete eléctrico', slot: 'acc', rar: 'basic' },
    bolsa_pipas:      { name: 'Bolsa de pipas', slot: 'acc', rar: 'basic' },
    llavero_suerte:   { name: 'Llavero de la suerte', slot: 'acc', rar: 'common' },
    mochila_ruedas:   { name: 'Mochila con ruedas', slot: 'acc', rar: 'common' },
    powerbank:        { name: 'Powerbank', slot: 'acc', rar: 'rare' },
    capa_heroe:       { name: 'Capa de disfraz de superhéroe', slot: 'acc', rar: 'epic' },
  },
};
const SLOTS = { weapon: 'Arma', head: 'Cabeza', acc: 'Accesorio' };
// la calidad de cada copia: cada efecto sale entre el 50 % (calidad 0) y el 150 % (calidad 100) de su valor central.
// v0.9.62: la calidad se enseña con estrellas (st: de 1 a 5), no con colores, para que el color solo diga la rareza.
const QTIERS = [
  { name: 'Becario (básica)', p: 30, lo: 0, hi: 0.4, st: 1, col: '#ffe06a' },
  { name: 'Junior (normal)', p: 40, lo: 0.4, hi: 0.7, st: 2, col: '#ffe06a' },
  { name: 'Senior (buena)', p: 20, lo: 0.7, hi: 0.88, st: 3, col: '#ffe06a' },
  { name: 'Director (excelente)', p: 9, lo: 0.88, hi: 0.99, st: 4, col: '#ffe06a' },
  { name: 'CEO (perfecta)', p: 1, lo: 1, hi: 1, st: 5, col: '#ffe06a' },
];
// la calidad en estrellas (HTML): las que tiene, encendidas; las que le faltan, apagadas; la CEO, además, brilla
const qStars = T => `<span class="qs${T.st === 5 ? ' qs-ceo' : ''}">${'★'.repeat(T.st)}<i>${'★'.repeat(5 - T.st)}</i></span>`;

;
// Fans Of · La serie: las miniaturas de las habilidades y los objetos (estilo «carta brillante», octubre de 2026, elegido por Daniel).
// Cada una es un dibujo propio de 64 x 64 (SVG en texto). Aquí están la ayuda para pintarlas y los dibujos de las habilidades;
// los de los objetos, en miniaturas-armas.js y miniaturas-cabeza-y-accesorios.js. El fondo (color de la rareza que se oscurece
// hacia el borde, brillo y rayos en las Épicas, Legendarias y Míticas) está en core/css/miniaturas.css.
// Atajos dentro de los dibujos: ~3 = contorno del juego de grosor 3 (con las puntas redondas) y @O = el color del contorno.
// Lo que aún no tenga dibujo sigue saliendo como antes (las dos letras de la habilidad o el dibujo de su ranura).
'use strict';
const MINIS = {};
const MINI_CACHE = {};
function miniSvg(id) {
  if (!MINIS[id]) return '';
  if (!MINI_CACHE[id]) MINI_CACHE[id] = `<svg class="mini" viewBox="-1.5 -1.5 67 67" aria-hidden="true">${MINIS[id]
    .replace(/~([\d.]+)/g, (m, w) => ` stroke="#20102c" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`).replace(/@O/g, '#20102c')}</svg>`;
  return MINI_CACHE[id];
}
// lo que va DENTRO del hueco del icono: k es 'ab' (habilidad) o 'eq' (objeto)
function miniIcono(k, id) {
  const D = (k === 'ab' ? ABILITIES : ITEMS)[id] || {};
  return miniSvg(id) || (k === 'ab' ? D.ic || '' : SLOT_SVG[D.slot] || '');
}
// lo que se pone en el propio hueco (en lugar de style="background:…"): el fondo de su rareza
function miniFondo(rar) { const R = RARITY[rar] || RARITY.basic; return ` data-mini="${rar}" style="--mc:${R[1]};--mo:${R[2]}"`; }

/* ---------- habilidades ---------- */
Object.assign(MINIS, {
  cafeina: '<path d="M18 21h28l-4 34H22z" fill="#fff6ea"~3/><path d="M19.6 30h24.8l-1.5 13H21.1z" fill="#a8692a"~2.4/><rect x="14" y="14" width="36" height="8" rx="3.5" fill="#ff7a1a"~3/><path d="M35 25l-7 10h5.5l-3 10 9-12.5h-5.5l3.5-7.5z" fill="#ffcb3d"~2.2/>',
  piel: '<path d="M32 7l21 7.5v14C53 42 44 51 32 57 20 51 11 42 11 28.5v-14z" fill="#a3a9b5"/><path d="M32 8v48M12 27h40M16 41h32M22 27v14M42 27v14M27 8.5v18.5M37 8.5v18.5" stroke="#6b7280" stroke-width="2.2"/><path d="M32 7l21 7.5v14C53 42 44 51 32 57 20 51 11 42 11 28.5v-14z" fill="none"~3/><path d="M16 18l7-2.5" stroke="#eef0f4" stroke-width="2.6" stroke-linecap="round"/>',
  punos: '<rect x="20" y="47" width="22" height="11" rx="2" fill="#6b7280"~3/><rect x="12" y="16" width="38" height="33" rx="10" fill="#a3a9b5"~3/><path d="M21.5 17v10M31 17v10M40.5 17v10" stroke="#6b7280" stroke-width="2.6" stroke-linecap="round"/><path d="M12 33h17a5.5 5.5 0 0 1 0 11H15" fill="#c7ccd5"~3/><path d="M17 21h3" stroke="#eef0f4" stroke-width="2.6" stroke-linecap="round"/><path d="M55 14l5-5M56 25h6M53 36l5 3" stroke="#ffcb3d" stroke-width="3.4" stroke-linecap="round"/>',
  reflejos: '<path d="M7 33q25-24 50 0-25 24-50 0z" fill="#fff"~3/><circle cx="32" cy="33" r="10.5" fill="#2e8bff"~2.8/><circle cx="32" cy="33" r="4.6" fill="@O"/><circle cx="35.5" cy="29.5" r="2.4" fill="#fff"/><path d="M8 14l7 6M20 8l3 7M44 8l-3 7M56 14l-7 6" stroke="@O" stroke-width="3" stroke-linecap="round"/>',
  plasma: '<path d="M32 5l23 13v28L32 59 9 46V18z" fill="#7df3ff"~3/><path d="M32 15l14 8v18l-14 8-14-8V23z" fill="#c8fbff" stroke="#22b8d6" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 22l-6 9h5l-3 9 8-11h-5l3-7z" fill="#ffcb3d"~2/><path d="M14 20l6-3.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  sigilo: '<path d="M5 25q27-9 54 0v14q-27 9-54 0z" fill="#2b2d42"~3/><path d="M15 32q6-4 12 1-6 4-12-1zM37 33q6-5 12-1-6 5-12 1z" fill="#fff6ea"~1.8/><path d="M58 30l5-7M58 35l5 6" stroke="@O" stroke-width="6" stroke-linecap="round"/><path d="M58 30l5-7M58 35l5 6" stroke="#2b2d42" stroke-width="2.6" stroke-linecap="round"/><path d="M20 45h0M32 47h0M44 45h0" stroke="#cdb9ea" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0.1 5"/>',
  escarcha: '<path d="M32 32L32 7M32 16L26.6 11.5M32 16L37.4 11.5M32 23L28.2 19.8M32 23L35.8 19.8M32 32L53.7 19.5M45.9 24L47.1 17.1M45.9 24L52.4 26.4M39.8 27.5L40.7 22.6M39.8 27.5L44.5 29.2M32 32L53.7 44.5M45.9 40L52.4 37.6M45.9 40L47.1 46.9M39.8 36.5L44.5 34.8M39.8 36.5L40.7 41.4M32 32L32 57M32 48L37.4 52.5M32 48L26.6 52.5M32 41L35.8 44.2M32 41L28.2 44.2M32 32L10.3 44.5M18.1 40L16.9 46.9M18.1 40L11.6 37.6M24.2 36.5L23.3 41.4M24.2 36.5L19.5 34.8M32 32L10.3 19.5M18.1 24L11.6 26.4M18.1 24L16.9 17.1M24.2 27.5L19.5 29.2M24.2 27.5L23.3 22.6" fill="none" stroke="@O" stroke-width="7.5" stroke-linecap="round"/><path d="M32 32L32 7M32 16L26.6 11.5M32 16L37.4 11.5M32 23L28.2 19.8M32 23L35.8 19.8M32 32L53.7 19.5M45.9 24L47.1 17.1M45.9 24L52.4 26.4M39.8 27.5L40.7 22.6M39.8 27.5L44.5 29.2M32 32L53.7 44.5M45.9 40L52.4 37.6M45.9 40L47.1 46.9M39.8 36.5L44.5 34.8M39.8 36.5L40.7 41.4M32 32L32 57M32 48L37.4 52.5M32 48L26.6 52.5M32 41L35.8 44.2M32 41L28.2 44.2M32 32L10.3 44.5M18.1 40L16.9 46.9M18.1 40L11.6 37.6M24.2 36.5L23.3 41.4M24.2 36.5L19.5 34.8M32 32L10.3 19.5M18.1 24L11.6 26.4M18.1 24L16.9 17.1M24.2 27.5L19.5 29.2M24.2 27.5L23.3 22.6" fill="none" stroke="#c8f4ff" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="#7df3ff"~2.4/>',
  vampiro: '<path d="M20 33c-6-7-13-7-17-3 3 0 5 2 4 5 2-2 6-1 7 1 1-2 4-3 6-1z" fill="#2b2d42"~2.4/><path d="M44 33c6-7 13-7 17-3-3 0-5 2-4 5-2-2-6-1-7 1-1-2-4-3-6-1z" fill="#2b2d42"~2.4/><path d="M32 8c8 12 15 20 15 29a15 15 0 0 1-30 0c0-9 7-17 15-29z" fill="#e63946"~3/><path d="M24.5 31q-1.5 6 1.5 10" stroke="#ff9aa6" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="27.5" cy="38" r="2" fill="@O"/><circle cx="36.5" cy="38" r="2" fill="@O"/><path d="M27 44h10" ~2.4/><path d="M28 44l1.5 4 1.5-4zM33 44l1.5 4 1.5-4z" fill="#fff"~1.4/>',
  cadena: '<path d="M13 47l7-11-4-2 9-12" fill="none"~7/><path d="M13 47l7-11-4-2 9-12" fill="none" stroke="#ffe14d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 19l6 9-4 3 13 12" fill="none"~7/><path d="M33 19l6 9-4 3 13 12" fill="none" stroke="#ffe14d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="49" r="6.5" fill="#7df3ff"~3/><circle cx="30" cy="16" r="6.5" fill="#7df3ff"~3/><circle cx="51" cy="46" r="6.5" fill="#7df3ff"~3/>',
  provoca: '<circle cx="32" cy="32" r="23" fill="#fff6ea"~3/><circle cx="32" cy="32" r="16" fill="#e63946"~2.4/><circle cx="32" cy="32" r="9" fill="#fff6ea"~2.4/><circle cx="32" cy="32" r="3.6" fill="#e63946"~2/><path d="M4 8l14 14M60 8L46 22M60 58L46 44" ~3.4/><path d="M14 22h5v-5M50 22h-5v-5M50 44h-5v5" fill="none"~3/>',
  renacer: '<path d="M14 57V27a15 15 0 0 1 30 0v30z" fill="#9ca3af"~3/><path d="M24 33h10M29 28v13" stroke="#6b7280" stroke-width="3.4" stroke-linecap="round"/><path d="M18 22l5-4" stroke="#d1d5db" stroke-width="2.6" stroke-linecap="round"/><path d="M6 57h52" ~3.4/><circle cx="47" cy="17" r="11.5" fill="#7be04a"~3/><path d="M47 23.5v-13M41.5 15.5l5.5-5.5 5.5 5.5" fill="none"~3.2/>',
  grito: '<path d="M6 56V27a17 17 0 0 1 34 0v29l-5.5-4.5-5.5 4.5-4-4.5-4 4.5-4-4.5-5.5 4.5z" fill="#c8ffe9"~3/><circle cx="17" cy="26" r="2.8" fill="@O"/><circle cx="29" cy="26" r="2.8" fill="@O"/><ellipse cx="23" cy="39" rx="5.5" ry="7.5" fill="@O"/><path d="M46 24q6 9 0 18M53 17q11 16 0 32" fill="none"~7.5/><path d="M46 24q6 9 0 18M53 17q11 16 0 32" fill="none" stroke="#ffcb3d" stroke-width="3.6" stroke-linecap="round"/>',
  clon: '<path d="M26 44q0-21 17-21t17 21z" fill="#b7f08f"~3/><circle cx="38" cy="33" r="2.2" fill="@O"/><circle cx="48" cy="33" r="2.2" fill="@O"/><path d="M4 56q0-22 18-22t18 22z" fill="#7be04a"~3/><circle cx="16" cy="44" r="2.6" fill="@O"/><circle cx="28" cy="44" r="2.6" fill="@O"/><path d="M18 50q4 3 8 0" fill="none"~2.4/><path d="M10 42q1-4 4-5" stroke="#d6ffbf" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M47 6l1.8 4.6L54 12l-5.2 1.4L47 18l-1.8-4.6L40 12l5.2-1.4z" fill="#ffcb3d"~1.8/>',
  furia: '<path d="M32 5c3 9 17 14 17 31a17 17 0 0 1-34 0c0-8 5-12 7-17 1 5 3 7 6 8-1-9 1-16 4-22z" fill="#ff5a2a"~3/><path d="M32 27c4 6 10 9 10 17a10 10 0 0 1-20 0c0-4 3-7 4-10 1 3 3 4 4 4 0-4 0-7 2-11z" fill="#ffcb3d"/><path d="M23.5 38.5l6.5 3M40.5 38.5l-6.5 3" stroke="@O" stroke-width="3" stroke-linecap="round"/><circle cx="27.5" cy="44" r="2" fill="@O"/><circle cx="36.5" cy="44" r="2" fill="@O"/>',
  speedrun: '<path d="M3 30h12M5 40h10M8 50h8" stroke="@O" stroke-width="3.4" stroke-linecap="round"/><rect x="33" y="5" width="10" height="6" rx="2" fill="#9ca3af"~2.6/><path d="M52 15l4 4" ~4/><circle cx="38" cy="36" r="21" fill="#fff6ea"~3/><circle cx="38" cy="36" r="16" fill="none" stroke="#e5d6f5" stroke-width="2"/><path d="M38 36V23M38 36l8 5" ~3.4/><path d="M38 20v3M54 36h-3M38 52v-3M22 36h3" stroke="#a78bcf" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="36" r="2.6" fill="#e63946"~1.6/>',
  hitbox: '<rect x="8" y="8" width="38" height="38" rx="3" fill="rgba(123,224,74,0.3)" stroke="@O" stroke-width="5"/><rect x="8" y="8" width="38" height="38" rx="3" fill="none" stroke="#7be04a" stroke-width="2.6" stroke-dasharray="5 4"/><path d="M38 34a10 10 0 1 1 13 9.5c-2.6 1-3.5 2.5-3.5 5.5" fill="none"~9/><path d="M38 34a10 10 0 1 1 13 9.5c-2.6 1-3.5 2.5-3.5 5.5" fill="none" stroke="#ffcb3d" stroke-width="5" stroke-linecap="round"/><circle cx="47.5" cy="58" r="4" fill="#ffcb3d"~2.6/>',
  microtrans: '<circle cx="27" cy="38" r="17" fill="#ffcb3d"~3/><circle cx="27" cy="38" r="11" fill="none" stroke="#c48a10" stroke-width="2.4"/><path d="M31.5 31.5a7.5 7.5 0 1 0 0 13M19 36h9M19 40.5h9" fill="none" stroke="#c48a10" stroke-width="2.6" stroke-linecap="round"/><path d="M38 10h15l5 6.5L45.5 31 33 16.5z" fill="#ff5fd2"~2.6/><path d="M33.5 16.5h24M42 10l3.5 21M49 10l-3.5 21" stroke="#b81e8f" stroke-width="1.5" fill="none"/>',
  ragequit: '<rect x="10" y="14" width="44" height="40" rx="9" fill="#ff3348"~3/><path d="M23 25l18 18M41 25L23 43" ~10/><path d="M23 25l18 18M41 25L23 43" stroke="#fff6ea" stroke-width="5" stroke-linecap="round"/><path d="M46 14l-4 6 4 3" fill="none"~2.2/><circle cx="11" cy="9" r="4" fill="#e5e7eb"~2/><circle cx="18" cy="6" r="3" fill="#e5e7eb"~1.8/><circle cx="55" cy="9" r="3.4" fill="#e5e7eb"~1.8/>',
  modofoto: '<path d="M48 4L49.6 10.1L55.1 6.9L51.9 12.4L58 14L51.9 15.6L55.1 21.1L49.6 17.9L48 24L46.4 17.9L40.9 21.1L44.1 15.6L38 14L44.1 12.4L40.9 6.9L46.4 10.1z" fill="#fff3a8"~2/><path d="M8 26a5 5 0 0 1 5-5h7l4-6h14l4 6h4a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#2b2d42"~3/><circle cx="31" cy="36" r="11" fill="#9ca3af"~3/><circle cx="31" cy="36" r="6.5" fill="#2e8bff"~2.4/><circle cx="33.5" cy="33.5" r="2" fill="#fff"/><rect x="12" y="26" width="6" height="4" rx="1" fill="#ffcb3d"/>',
  dlc: '<rect x="10" y="28" width="44" height="28" rx="3" fill="#d43cff"~3/><rect x="7" y="20" width="50" height="10" rx="3" fill="#f3a6ff"~3/><path d="M28 20h8v36h-8z" fill="#ffcb3d"~2.6/><path d="M32 20c-4-10-16-12-14-4 1 3 7 4 14 4zM32 20c4-10 16-12 14-4-1 3-7 4-14 4z" fill="#ffcb3d"~2.6/><path d="M14 34v6" stroke="#f3a6ff" stroke-width="2.6" stroke-linecap="round"/>',
  gigante: '<path d="M4 4h12M4 4v12M60 4H48M60 4v12M4 60h12M4 60V48M60 60H48M60 60V48" fill="none"~4.4/><path d="M4 4h12M4 4v12M60 4H48M60 4v12M4 60h12M4 60V48M60 60H48M60 60V48" fill="none" stroke="#ffcb3d" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="22" r="9" fill="#ff7a1a"~3/><path d="M15 55c0-14 7-21 17-21s17 7 17 21z" fill="#ff7a1a"~3/><path d="M20 50l-4-9M44 50l4-9" ~3/><circle cx="29" cy="21" r="1.8" fill="@O"/><circle cx="35" cy="21" r="1.8" fill="@O"/>',
  iman: '<path d="M14 8v24a18 18 0 0 0 36 0V8H38v24a6 6 0 0 1-12 0V8z" fill="#e63946"~3/><path d="M14 8h12v8H14zM38 8h12v8H38z" fill="#e5e7eb"~3/><circle cx="32" cy="56" r="5" fill="#d43cff"~2.4/><circle cx="12" cy="52" r="4" fill="#d43cff"~2.2/><circle cx="52" cy="52" r="4" fill="#d43cff"~2.2/><path d="M26 49l-2-3M38 49l2-3M32 46v-2" stroke="#f3a6ff" stroke-width="2.4" stroke-linecap="round"/>',
});
// las habilidades locas
Object.assign(MINIS, {
  ceo: '<g transform="translate(3 0)"><path d="M17 0h28v15H17z" fill="#2b2d42"~3/><rect x="9" y="22" width="9" height="17" rx="4.5" transform="rotate(-22 13.5 30)" fill="#f2c79a"~3/><rect x="17" y="30" width="7" height="20" rx="3.5" fill="#f2c79a"~2.6/><rect x="24.5" y="30" width="7" height="24" rx="3.5" fill="#f2c79a"~2.6/><rect x="32" y="30" width="7" height="23" rx="3.5" fill="#f2c79a"~2.6/><rect x="39.5" y="30" width="7" height="19" rx="3.5" fill="#f2c79a"~2.6/><path d="M16 19h31v13q0 4-4 4H20q-4 0-4-4z" fill="#f2c79a"~3/><rect x="14" y="12" width="35" height="8" rx="2.5" fill="#fff6ea"~3/><circle cx="42" cy="16" r="2.6" fill="#ffcb3d"~1.6/></g><path d="M8 52l-5 2M58 50l5 2M12 59l-5 4M54 59l5 4" ~7/><path d="M8 52l-5 2M58 50l5 2M12 59l-5 4M54 59l5 4" stroke="#ffcb3d" stroke-width="3.2" stroke-linecap="round"/>',
  super: '<path d="M32 4L36.9 14.6L46.5 7.9L45.4 19.6L57.1 18.5L50.4 28.1L61 33L50.4 37.9L57.1 47.5L45.4 46.4L46.5 58.1L36.9 51.4L32 62L27.1 51.4L17.5 58.1L18.6 46.4L6.9 47.5L13.6 37.9L3 33L13.6 28.1L6.9 18.5L18.6 19.6L17.5 7.9L27.1 14.6z" fill="#ffe14d"~3/><path d="M20 32l12-11 12 11M20 45l12-11 12 11" fill="none"~11/><path d="M20 32l12-11 12 11M20 45l12-11 12 11" fill="none" stroke="#ff3348" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 14l2.5 3M44 52l3 2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  wallhack: '<rect x="6" y="9" width="52" height="46" rx="3" fill="#d9734a"~3/><path d="M7 20.5h50M7 32h50M7 43.5h50M22 10v10.5M42 10v10.5M32 20.5V32M14 32v11.5M50 32v11.5M24 43.5V54M40 43.5V54" stroke="#9c4a2a" stroke-width="2"/><circle cx="32" cy="25" r="7" fill="rgba(255,51,72,0.35)" stroke="#ff3348" stroke-width="3" stroke-dasharray="4 3"/><path d="M18 53q0-17 14-17t14 17" fill="rgba(255,51,72,0.35)" stroke="#ff3348" stroke-width="3" stroke-dasharray="4 3" stroke-linecap="round"/><rect x="1" y="4" width="5" height="5" fill="#7df3ff"/><rect x="58" y="51" width="5" height="5" fill="#ff5fd2"/><rect x="56" y="2" width="4" height="4" fill="#ff5fd2"/><rect x="3" y="56" width="4" height="4" fill="#7df3ff"/>',
  ragdoll: '<path d="M3 60q6-26 22-36" fill="none" stroke="#fff6ea" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><path d="M33 29L19 34M39 27l12-10M38 42l-3 15M42 40l14 7" ~9/><path d="M33 29L19 34M39 27l12-10M38 42l-3 15M42 40l14 7" stroke="#ffcb3d" stroke-width="4.4" stroke-linecap="round"/><rect x="31" y="25" width="13" height="19" rx="5" transform="rotate(-20 37.5 34.5)" fill="#ffcb3d"~3/><circle cx="37.5" cy="34.5" r="4" fill="#fff6ea"~1.6/><path d="M37.5 30.5v8M33.5 34.5h8" stroke="@O" stroke-width="1.6"/><circle cx="29" cy="17" r="8.5" fill="#ffcb3d"~3/><path d="M24.5 14l3 3M27.5 14l-3 3M30.5 14l3 3M33.5 14l-3 3" stroke="@O" stroke-width="1.8" stroke-linecap="round"/><path d="M26 21.5q3-2 6 0" fill="none" stroke="@O" stroke-width="1.8" stroke-linecap="round"/>',
  lag: '<path d="M31 15L8 32l23 17zM56 15L33 32l23 17z" fill="#7df3ff" transform="translate(-4 -2)"/><path d="M31 15L8 32l23 17zM56 15L33 32l23 17z" fill="#ff3348" transform="translate(4 2)"/><path d="M31 15L8 32l23 17zM56 15L33 32l23 17z" fill="#fff6ea"~3/><rect x="3" y="40" width="22" height="3.5" fill="#ff5fd2"/><rect x="40" y="22" width="20" height="3" fill="#7df3ff"/><rect x="14" y="54" width="12" height="3" fill="#7df3ff"/>',
  dios: '<ellipse cx="32" cy="8" rx="14" ry="4.5" fill="none"~7.5/><ellipse cx="32" cy="8" rx="14" ry="4.5" fill="none" stroke="#ffe14d" stroke-width="3.6"/><path d="M32 16l18 6.5v11.5C50 45 42 53 32 58 22 53 14 45 14 34V22.5z" fill="#fff6ea"~3/><path d="M32 21.5l13.5 4.8v8C45.5 42.5 40 48.5 32 52.5 24 48.5 18.5 42.5 18.5 34.3v-8z" fill="none" stroke="#ffcb3d" stroke-width="2.6"/><path d="M32 27l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L32 41.8l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="#ffcb3d"~2/><path d="M7 26l1.5 4 4 1.5-4 1.5L7 37l-1.5-4-4-1.5 4-1.5zM57 40l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3z" fill="#fff"~1.4/>',
  bullet: '<ellipse cx="7" cy="32" rx="3" ry="19" fill="none"~6.5/><ellipse cx="7" cy="32" rx="3" ry="19" fill="none" stroke="#7df3ff" stroke-width="2.6"/><ellipse cx="15" cy="32" rx="4" ry="13" fill="none"~6.5/><ellipse cx="15" cy="32" rx="4" ry="13" fill="none" stroke="#c8fbff" stroke-width="2.6"/><rect x="22" y="23" width="21" height="18" rx="2" fill="#ffcb3d"~3/><rect x="19" y="21.5" width="5.5" height="21" rx="1.5" fill="#c48a10"~2.6/><path d="M43 23h3c9 0 15 5 15 9s-6 9-15 9h-3z" fill="#ff9a3d"~3/><path d="M28 27.5h11M47 27.5q6 1 9 4" fill="none" stroke="#fff3a8" stroke-width="2.6" stroke-linecap="round"/>',
  lootbox: '<path d="M32 3v8M17 7l4 7M47 7l-4 7M8 17l7 4M56 17l-7 4" ~7/><path d="M32 3v8M17 7l4 7M47 7l-4 7M8 17l7 4M56 17l-7 4" stroke="#fff3a8" stroke-width="3.2" stroke-linecap="round"/><path d="M12 31L2 25l9-6 9 6zM52 31l10-6-9-6-9 6z" fill="#e8b57c"~3/><path d="M12 31l7-6h26l7 6z" fill="#6b3d1c"~3/><ellipse cx="32" cy="28" rx="12" ry="2.6" fill="#fff3a8"/><rect x="12" y="31" width="40" height="27" rx="2" fill="#d9a066"~3/><path d="M27 39a5.5 5.5 0 1 1 7.5 5c-1.6.8-2.5 1.8-2.5 3.6" fill="none"~8/><path d="M27 39a5.5 5.5 0 1 1 7.5 5c-1.6.8-2.5 1.8-2.5 3.6" fill="none" stroke="#ff5fd2" stroke-width="3.8" stroke-linecap="round"/><circle cx="32" cy="53" r="2.6" fill="#ff5fd2"~1.8/>',
  emotes: '<path d="M9 9h34a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H24l-9 8v-8H9a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5z" fill="#fff6ea"~3/><path d="M13 21.5l3.5-3.5 3.5 3.5M32 21.5l3.5-3.5 3.5 3.5" fill="none" stroke="@O" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 26h20q-1 7.5-10 7.5T16 26z" fill="#e63946"~2.4/><path d="M42 36h15a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-2v6l-7-6h-6a4 4 0 0 1-4-4V40a4 4 0 0 1 4-4z" fill="#ff5fd2"~3/><path d="M49.5 51c-4.5-3-6.5-5-6.5-7.2a2.8 2.8 0 0 1 6.5-1.3 2.8 2.8 0 0 1 6.5 1.3c0 2.2-2 4.2-6.5 7.2z" fill="#fff6ea"/>',
  ping: '<path d="M4 15a11 11 0 0 1 16 0" fill="none"~7/><path d="M4 15a11 11 0 0 1 16 0" fill="none" stroke="#c3c9d4" stroke-width="3" stroke-linecap="round"/><path d="M7.5 19.5a6 6 0 0 1 9 0" fill="none"~7/><path d="M7.5 19.5a6 6 0 0 1 9 0" fill="none" stroke="#ff3348" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="24" r="2.6" fill="#ff3348"~1.8/><path d="M6 55q0-4 6-4h34q5 0 7-9 1-6 5.5-6t4.5 6q-1 17-15 17H10q-4 0-4-4z" fill="#b7f08f"~3/><path d="M53.5 38L50 27M59.5 37l2-11" ~3/><circle cx="50" cy="26" r="3.4" fill="#fff"~2/><circle cx="61.5" cy="25" r="3.4" fill="#fff"~2/><circle cx="50.8" cy="26.5" r="1.4" fill="@O"/><circle cx="62.2" cy="25.5" r="1.4" fill="@O"/><circle cx="31" cy="36" r="15" fill="#ff9a3d"~3/><path d="M31 37a3 3 0 0 1 3 3 6 6 0 0 1-9-1 9 9 0 0 1 8-10 12 12 0 0 1 10 13" fill="none" stroke="#c45a10" stroke-width="2.6" stroke-linecap="round"/>',
  clipping: '<path d="M2 53l12-12h48L50 53z" fill="#173d27"~3/><path d="M26 41l-5 12M38 41l-3 12M50 41l-1 12M8 47h48" stroke="#7be04a" stroke-width="1.6"/><path d="M28 56v7M36 56v7" stroke="#7be04a" stroke-width="3" stroke-dasharray="2.5 2.5"/><path d="M23 36l-8-9M41 36l8-9" ~7.5/><path d="M23 36l-8-9M41 36l8-9" stroke="#ff7a1a" stroke-width="3.6" stroke-linecap="round"/><circle cx="14" cy="25.5" r="3.2" fill="#f2c79a"~2.2/><circle cx="50" cy="25.5" r="3.2" fill="#f2c79a"~2.2/><path d="M21 47q0-16 11-16t11 16z" fill="#ff7a1a"~3/><circle cx="32" cy="21" r="8.5" fill="#f2c79a"~3/><circle cx="29" cy="19.5" r="1.6" fill="@O"/><circle cx="35" cy="19.5" r="1.6" fill="@O"/><ellipse cx="32" cy="25" rx="1.8" ry="2.2" fill="@O"/>',
  p2w: '<path d="M18 13h-6v4a8 8 0 0 0 8 8M46 13h6v4a8 8 0 0 1-8 8" fill="none"~3.4/><path d="M18 5h28v14a14 14 0 0 1-28 0z" fill="#ffcb3d"~3/><path d="M24 9v9" stroke="#fff3a8" stroke-width="2.6" stroke-linecap="round"/><path d="M28 32h8v8h-8z" fill="#c48a10"~2.6/><rect x="20" y="38" width="24" height="6" rx="2" fill="#ffcb3d"~3/><g transform="rotate(-12 38 50)"><rect x="18" y="39" width="40" height="22" rx="4" fill="#2e8bff"~3/><rect x="19.5" y="44" width="37" height="5" fill="@O"/><rect x="23" y="52" width="8" height="6" rx="1.5" fill="#ffcb3d"~1.6/><path d="M36 55h16" stroke="#c8e2ff" stroke-width="2.4" stroke-linecap="round"/></g>',
});

;
// Fans Of · La serie: las miniaturas de las ARMAS (64 x 64). La ayuda para pintarlas y los atajos (~3, @O) están en miniaturas.js.
'use strict';
Object.assign(MINIS, {
  espada_carton: '<g transform="rotate(42 32 32)"><path d="M25.5 42V11l6.5-8 6.5 8v31z" fill="#d6b48a"~3/><path d="M32 9v31" stroke="#b08a5e" stroke-width="2" stroke-dasharray="3 2.5"/><path d="M25 21l14 3.6" stroke="#cbd5e1" stroke-width="4.4"/><path d="M25.5 42V11l6.5-8 6.5 8v31z" fill="none"~3/><rect x="18" y="40" width="28" height="6.5" rx="2.5" fill="#a07a50"~3/><rect x="28.5" y="45" width="7" height="14" rx="2" fill="#9ca3af"~2.6/><path d="M28.5 50h7M28.5 54.5h7" stroke="#6b7280" stroke-width="1.6"/></g>',
  raton_dpi: '<path d="M32 10c0-5 5-7 10-5s6 0 8-3" fill="none"~2.6/><path d="M32 10c11 0 17 8 17 19v11c0 10-7 17-17 17s-17-7-17-17V29c0-11 6-19 17-19z" fill="#1f2937"~3/><path d="M32 11v16M15.5 27h33" stroke="#4b5563" stroke-width="2"/><rect x="29.5" y="15" width="5" height="9" rx="2.5" fill="#22e3ff"~2/><path d="M18.5 33v7c0 7 6 13 13.5 13" stroke="#ff3df0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M45.5 33v7c0 7-6 13-13.5 13" stroke="#22e3ff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M20 22q2-6 7-8" stroke="#6b7280" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  teclado_rgb: '<g transform="rotate(-18 32 32)"><rect x="4" y="19" width="56" height="27" rx="4.5" fill="#1f2937"~3/><rect x="8.5" y="23.5" width="5" height="5" rx="1.2" fill="#ff3348"/><rect x="15.1" y="23.5" width="5" height="5" rx="1.2" fill="#ff7a1a"/><rect x="21.7" y="23.5" width="5" height="5" rx="1.2" fill="#ffcb3d"/><rect x="28.3" y="23.5" width="5" height="5" rx="1.2" fill="#7be04a"/><rect x="34.9" y="23.5" width="5" height="5" rx="1.2" fill="#22e3ff"/><rect x="41.5" y="23.5" width="5" height="5" rx="1.2" fill="#2e8bff"/><rect x="48.1" y="23.5" width="5" height="5" rx="1.2" fill="#a855f7"/><rect x="10.5" y="30.5" width="5" height="5" rx="1.2" fill="#ff7a1a"/><rect x="17.1" y="30.5" width="5" height="5" rx="1.2" fill="#ffcb3d"/><rect x="23.7" y="30.5" width="5" height="5" rx="1.2" fill="#7be04a"/><rect x="30.3" y="30.5" width="5" height="5" rx="1.2" fill="#22e3ff"/><rect x="36.9" y="30.5" width="5" height="5" rx="1.2" fill="#2e8bff"/><rect x="43.5" y="30.5" width="5" height="5" rx="1.2" fill="#a855f7"/><rect x="50.1" y="30.5" width="5" height="5" rx="1.2" fill="#ff3348"/><rect x="17" y="37.5" width="30" height="4.5" rx="1.5" fill="#e5e7eb"/></g><path d="M47 8l2-5M54 12l5-3M41 8l-1-5" stroke="#ffcb3d" stroke-width="3" stroke-linecap="round"/>',
  banhammer_oro: '<path d="M10 56L40 22" ~8/><path d="M10 56L40 22" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><g transform="rotate(42 40 22)"><rect x="22" y="12" width="36" height="20" rx="4" fill="#ffcb3d"~3/><path d="M27 16h26" stroke="#fff3a8" stroke-width="2.2" stroke-linecap="round"/><rect x="22" y="12" width="7" height="20" rx="2" fill="#f0a818"~2.4/><rect x="51" y="12" width="7" height="20" rx="2" fill="#f0a818"~2.4/><circle cx="40" cy="22" r="6.5" fill="#fff6ea"~2.4/><path d="M35.5 26.5l9-9" stroke="#e63946" stroke-width="2.6" stroke-linecap="round"/><circle cx="40" cy="22" r="6.5" fill="none" stroke="#e63946" stroke-width="2.6"/></g>',
  mando_cable: '<path d="M32 29q-3-6 3-9t1-8-6-5 1-7" fill="none"~2.8/><path d="M18 28h28a12 12 0 0 1 12 12.5l-1 7a6.5 6.5 0 0 1-11.3 3.6L41 46H23l-4.7 5.1A6.5 6.5 0 0 1 7 47.5l-1-7A12 12 0 0 1 18 28z" fill="#e5e7eb"~3/><path d="M17 34v9M12.5 38.5h9" ~4.6/><path d="M17 34v9M12.5 38.5h9" stroke="#4b5563" stroke-width="2.2" stroke-linecap="round"/><circle cx="46" cy="33" r="2.6" fill="#2e8bff"~1.6/><circle cx="51" cy="38" r="2.6" fill="#e63946"~1.6/><circle cx="41" cy="38" r="2.6" fill="#7be04a"~1.6/><circle cx="46" cy="43" r="2.6" fill="#ffcb3d"~1.6/>',
  baguette: '<g transform="rotate(-42 32 32)"><rect x="5" y="23" width="54" height="18" rx="9" fill="#e0a95e"~3/><path d="M12 28c12-3.5 30-3.5 41 0" stroke="#f6d39a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M17 27l5 10M28 27l5 10M39 27l5 10" stroke="#a8692a" stroke-width="2.8" stroke-linecap="round"/></g><circle cx="47" cy="50" r="1.8" fill="#e0a95e"~1.4/><circle cx="52" cy="45" r="1.4" fill="#e0a95e"~1.2/>',
  lanzaconfeti: '<g transform="rotate(40 32 40)"><path d="M29 60h6l10-34H19z" fill="#ffcb3d"/><path d="M21 33l23 5M24 44l17 4M26.5 53l10 2.5" stroke="#ff3df0" stroke-width="3.4"/><path d="M29 60h6l10-34H19z" fill="none"~3/><ellipse cx="32" cy="26" rx="13" ry="3.6" fill="#a855f7"~2.6/></g><rect x="45" y="5" width="6" height="4" rx="1" transform="rotate(30 48 7)" fill="#7be04a"~1.8/><circle cx="58" cy="20" r="2.6" fill="#ff3348"~1.8/><path d="M37 6l4 1-2 4z" fill="#22e3ff"~1.8/><circle cx="54" cy="8" r="2" fill="#ffcb3d"~1.6/><path d="M45 21q5-3 6-9t8-8" fill="none" stroke="@O" stroke-width="5" stroke-linecap="round"/><path d="M45 21q5-3 6-9t8-8" fill="none" stroke="#ff7a1a" stroke-width="2.2" stroke-linecap="round"/>',
  zanahoria_oro: '<g transform="rotate(40 32 32)"><path d="M30 19c-6-6-6-12-2-14 2 4 3 8 4 14zM34 19c2-7 6-11 11-10-1 5-5 9-11 10zM32 18c-1-6 0-11 2-14" fill="#7be04a"~2.4/><path d="M23 19q9-5 18 0L33.5 58q-1.5 2-3 0z" fill="#ffcb3d"~3/><path d="M27 27h5M31 37h5M29 47h3" stroke="#c48a10" stroke-width="2.2" stroke-linecap="round"/><path d="M27 22q2-1 5-1" stroke="#fff3a8" stroke-width="2.2" stroke-linecap="round" fill="none"/></g><path d="M52 40l1.8 4.6L59 46l-5.2 1.4L52 52l-1.8-4.6L45 46l5.2-1.4z" fill="#fff3a8"~1.8/>',
  raton_campeon: '<path d="M32 10c0-5 5-7 10-5s6 0 8-3" fill="none"~2.6/><path d="M32 10c11 0 17 8 17 19v11c0 10-7 17-17 17s-17-7-17-17V29c0-11 6-19 17-19z" fill="#ffcb3d"~3/><path d="M32 11v16M15.5 27h33" stroke="#c48a10" stroke-width="2"/><rect x="29.5" y="15" width="5" height="9" rx="2.5" fill="#22c55e"~2/><path d="M32 33l2.4 4.8 5.3.8-3.9 3.7.9 5.3L32 45.1l-4.7 2.5.9-5.3-3.9-3.7 5.3-.8z" fill="#fff3a8"~1.8/><path d="M20 22q2-6 7-8" stroke="#fff3a8" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  claqueta_oro: '<rect x="8" y="27" width="48" height="29" rx="3" fill="#ffcb3d"~3/><path d="M14 37h20M14 44h28M14 51h16" stroke="#c48a10" stroke-width="2.6" stroke-linecap="round"/><rect x="8" y="20" width="48" height="8" fill="#1f2937"/><path d="M14 20h5l-4 8h-5zM28 20h5l-4 8h-5zM42 20h5l-4 8h-5z" fill="#ffcb3d"/><rect x="8" y="20" width="48" height="8" fill="none"~3/><g transform="rotate(-16 8 19)"><rect x="8" y="10" width="48" height="8" fill="#1f2937"/><path d="M14 10h5l-4 8h-5zM28 10h5l-4 8h-5zM42 10h5l-4 8h-5z" fill="#ffcb3d"/><rect x="8" y="10" width="48" height="8" fill="none"~3/></g><circle cx="9" cy="19" r="2.6" fill="#9ca3af"~1.8/>',
  palo_selfie: '<path d="M8 58L40 26" ~7/><path d="M8 58L40 26" stroke="#9ca3af" stroke-width="3.4" stroke-linecap="round"/><path d="M9 57l7-7" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/><g transform="rotate(-20 46 18)"><rect x="36" y="4" width="20" height="30" rx="4" fill="#1f2937"~3/><rect x="39" y="8" width="14" height="21" rx="2" fill="#7df3ff"/><circle cx="43" cy="16" r="1.5" fill="@O"/><circle cx="49" cy="16" r="1.5" fill="@O"/><path d="M42.5 21q3.5 3 7 0" fill="none"~1.8/></g>',
  cable_hdmi: '<g fill="none"><ellipse cx="26" cy="40" rx="17" ry="9" stroke="@O" stroke-width="6.5"/><ellipse cx="26" cy="40" rx="17" ry="9" stroke="#4b5563" stroke-width="3"/><ellipse cx="26" cy="34" rx="17" ry="9" stroke="@O" stroke-width="6.5"/><ellipse cx="26" cy="34" rx="17" ry="9" stroke="#4b5563" stroke-width="3"/><ellipse cx="26" cy="28" rx="17" ry="9" stroke="@O" stroke-width="6.5"/><ellipse cx="26" cy="28" rx="17" ry="9" stroke="#4b5563" stroke-width="3"/><path d="M42 27q9-2 10-13" stroke="@O" stroke-width="6.5" stroke-linecap="round"/><path d="M42 27q9-2 10-13" stroke="#4b5563" stroke-width="3" stroke-linecap="round"/></g><g transform="rotate(8 52 10)"><rect x="46" y="8" width="12" height="9" rx="2" fill="#4b5563"~2.6/><path d="M46.5 0h11l-1.5 8h-8z" fill="#d1d5db"~2.4/><path d="M49 3.5h6" stroke="#ffcb3d" stroke-width="2"/></g>',
  pincho_kebab: '<g transform="rotate(-42 32 32)"><path d="M1 32h62" ~5/><path d="M1 32h62" stroke="#c8a27a" stroke-width="2.2" stroke-linecap="round"/><rect x="8" y="23" width="12" height="18" rx="4" fill="#8b4513"~2.6/><rect x="21" y="24" width="9" height="16" rx="3" fill="#7be04a"~2.6/><rect x="31" y="23" width="12" height="18" rx="4" fill="#8b4513"~2.6/><circle cx="50" cy="32" r="7.5" fill="#e63946"~2.6/><path d="M11 28l5 4M34 28l5 4M11 35l5 3M34 35l5 3" stroke="#5a2d0c" stroke-width="1.8" stroke-linecap="round"/><path d="M47 28.5q2-1.5 4 0" stroke="#ff9aa6" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
  micro_karaoke: '<g transform="rotate(40 32 34)"><path d="M28 30h8l-1.5 26a2.5 2.5 0 0 1-5 0z" fill="#ff5fa8"~3/><rect x="26" y="27" width="12" height="6" rx="2" fill="#9ca3af"~2.6/><circle cx="32" cy="18" r="11" fill="#e5e7eb"/><path d="M22 18h20M32 8v20M25 11l14 14M25 25l14-14" stroke="#9ca3af" stroke-width="1.6"/><circle cx="32" cy="18" r="11" fill="none"~3/><circle cx="32" cy="46" r="2" fill="#ffcb3d"~1.4/></g><path d="M8 20V9l8-2v11" fill="none"~2.4/><circle cx="6.5" cy="20" r="2.8" fill="@O"/><circle cx="14.5" cy="18" r="2.8" fill="@O"/>',
  mazo_hotfix: '<path d="M10 56L40 22" ~8/><path d="M10 56L40 22" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><g transform="rotate(42 40 22)"><rect x="22" y="11" width="36" height="22" rx="5" fill="#9ca3af"~3/><path d="M26 15h26" stroke="#d1d5db" stroke-width="2.4" stroke-linecap="round"/><rect x="33" y="15" width="14" height="14" rx="3" fill="#22c55e"~2.4/><path d="M40 18.5v7M36.5 22h7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>',
  joystick: '<rect x="6" y="40" width="52" height="17" rx="5" fill="#2b2d42"~3/><path d="M10 44h44" stroke="#4b5563" stroke-width="2" stroke-linecap="round"/><ellipse cx="25" cy="43" rx="6" ry="2.6" fill="#1f2937"~2.2/><path d="M25 42L20 18" ~6/><path d="M25 42L20 18" stroke="#d1d5db" stroke-width="2.6" stroke-linecap="round"/><circle cx="19" cy="15" r="9.5" fill="#ff3348"~3/><circle cx="16" cy="11.5" r="2.6" fill="#ff9aa6"/><ellipse cx="40" cy="47" rx="4.5" ry="3" fill="#ffcb3d"~2.4/><ellipse cx="51" cy="47" rx="4.5" ry="3" fill="#2e8bff"~2.4/>',
  katana_steam: '<g transform="rotate(42 32 32)"><rect x="28.5" y="43" width="7" height="16" rx="2" fill="#1b2838"~2.6/><path d="M29.5 47.5l5 2.5M29.5 52.5l5 2.5" stroke="#66c0f4" stroke-width="1.8"/><rect x="22" y="39" width="20" height="5" rx="2.5" fill="#ffcb3d"~2.6/><path d="M28.5 39V11q0-5 6.5-8 0 5 0 8v28z" fill="#e8edf3"~2.6/><path d="M32.5 36V12" stroke="#ffffff" stroke-width="1.6"/></g><g transform="rotate(-14 16 16)"><path d="M3 10h20l5 6-5 6H3z" fill="#7be04a"~2.4/><text x="13.5" y="19.5" font-size="8.5" font-family="Luckiest Guy, Arial Black, sans-serif" text-anchor="middle" fill="@O">-90%</text></g>',
});

;
// Fans Of · La serie: las miniaturas de los objetos de CABEZA y los ACCESORIOS (64 x 64). La ayuda y los atajos (~3, @O), en miniaturas.js.
'use strict';
/* ---------- cabeza ---------- */
Object.assign(MINIS, {
  cuernos: '<path d="M17 36C8 34 4 25 6 13c4 9 9 12 15 13z" fill="#f5f0dc"~3/><path d="M47 36c9-2 13-11 11-23-4 9-9 12-15 13z" fill="#f5f0dc"~3/><path d="M13 44a19 19 0 0 1 38 0z" fill="#9ca3af"~3/><path d="M32 25v18" stroke="#6b7280" stroke-width="2.4"/><path d="M19 33q3-5 8-6" stroke="#d1d5db" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="9" y="42" width="46" height="9" rx="3.5" fill="#a07a50"~3/><circle cx="17" cy="46.5" r="1.8" fill="#ffcb3d"/><circle cx="32" cy="46.5" r="1.8" fill="#ffcb3d"/><circle cx="47" cy="46.5" r="1.8" fill="#ffcb3d"/>',
  corona_carton: '<path d="M8 50V20l11 12 7-18 6 16 6-16 7 18 11-12v30z" fill="#ffd166"/><path d="M8 42h48" stroke="#e63946" stroke-width="6"/><path d="M8 50V20l11 12 7-18 6 16 6-16 7 18 11-12v30z" fill="none"~3/><path d="M26 36a6 4.5 0 0 1 12 0z" fill="#e0a95e"~1.8/><circle cx="18" cy="35" r="2" fill="#7be04a"~1.4/><circle cx="46" cy="35" r="2" fill="#7be04a"~1.4/>',
  gorro_aluminio: '<path d="M10 54L32 6l22 48z" fill="#d9dde3"/><path d="M23 28l9-3 6 4M17 41l11-4 8 4 10-3M13 50l10-3 9 3 9-3 9 3" stroke="#9aa3b2" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 54L32 6l22 48z" fill="none"~3/><path d="M26 22l3-7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M42 9q4 4 0 8M48 4q8 8 0 17" fill="none"~6/><path d="M42 9q4 4 0 8M48 4q8 8 0 17" fill="none" stroke="#7df3ff" stroke-width="2.6" stroke-linecap="round"/>',
  auriculares: '<path d="M14 40v-8a18 18 0 0 1 36 0v8" fill="none" stroke="@O" stroke-width="8" stroke-linecap="round"/><path d="M14 40v-8a18 18 0 0 1 36 0v8" fill="none" stroke="#3b3d52" stroke-width="3.6" stroke-linecap="round"/><rect x="7" y="34" width="14" height="21" rx="7" fill="#ff3348"~3/><rect x="43" y="34" width="14" height="21" rx="7" fill="#ff3348"~3/><rect x="17" y="37" width="6" height="15" rx="3" fill="#2b2d42"~2.2/><rect x="41" y="37" width="6" height="15" rx="3" fill="#2b2d42"~2.2/><path d="M10 39q3-2 5 0" stroke="#ff99a6" stroke-width="2" fill="none" stroke-linecap="round"/>',
  gorra_reves: '<path d="M16 42H3q-2 7 4 8h11z" fill="#b0213a"~3/><path d="M13 44a19 17 0 0 1 38 0z" fill="#e63946"~3/><path d="M32 27v17M22 30q-3 7-3 14M42 30q3 7 3 14" stroke="#b0213a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="32" cy="27" r="2.8" fill="#b0213a"~2/><path d="M26 44v-6h12v6" fill="#fff6ea"~2.4/><path d="M13 44h38" ~3/>',
  casco_vr: '<path d="M8 32q0-18 24-18t24 18" fill="none"~6.5/><path d="M8 32q0-18 24-18t24 18" fill="none" stroke="#4b5563" stroke-width="3" stroke-linecap="round"/><rect x="5" y="26" width="54" height="25" rx="8" fill="#2b2d42"~3/><rect x="10" y="31" width="44" height="14" rx="5" fill="#2e8bff"~2.4/><path d="M15 35.5l8-2.5M30 35h7" stroke="#7df3ff" stroke-width="2.4" stroke-linecap="round"/><path d="M26 51q6-7 12 0" fill="#1f2937"~2.4/>',
  orejas_gato: '<path d="M8 56q0-34 24-34t24 34" fill="none"~8/><path d="M8 56q0-34 24-34t24 34" fill="none" stroke="#ff8fd0" stroke-width="4" stroke-linecap="round"/><path d="M11 37L13 9l15 17z" fill="#2b2d42"~3/><path d="M15.5 30.5l1.2-14 7 8z" fill="#ff8fd0"/><path d="M53 37L51 9 36 26z" fill="#2b2d42"~3/><path d="M48.5 30.5l-1.2-14-7 8z" fill="#ff8fd0"/><path d="M16 14l1-2" stroke="#4b5563" stroke-width="2" stroke-linecap="round"/>',
  corona_huesos: '<circle cx="22" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="26" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="38" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="42" cy="14" r="3.2" fill="#efeadf"~2.2/><circle cx="6.5" cy="19.5" r="3" fill="#efeadf"~2.2/><circle cx="57.5" cy="19.5" r="3" fill="#efeadf"~2.2/><path d="M8 50V22l10 9 6-15 8 13 8-13 6 15 10-9v28z" fill="#efeadf"/><rect x="8" y="41" width="48" height="9" fill="#c9c2b0"/><path d="M8 50V22l10 9 6-15 8 13 8-13 6 15 10-9v28z" fill="none"~3/><path d="M8 41h48" ~2.4/><circle cx="18" cy="45.5" r="2.4" fill="#5ef2d0"~1.6/><circle cx="46" cy="45.5" r="2.4" fill="#5ef2d0"~1.6/><circle cx="32" cy="33" r="5.6" fill="#fff"~2.2/><circle cx="30" cy="33" r="1.4" fill="@O"/><circle cx="34" cy="33" r="1.4" fill="@O"/><path d="M30 37.5h4" ~1.6/>',
  yelmo_olimpo: '<path d="M13 26C14 12 23 4 34 4c10 0 17 8 18 18-5-5-11-8-18-8S20 18 13 26z" fill="#e63946"~3/><path d="M22 12q6-3 11 1M37 8q8 2 10 9" stroke="#b0213a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 58V34a20 20 0 0 1 40 0v24z" fill="#ffcb3d"~3/><path d="M19 35h26v7h-9v16h-8V42h-9z" fill="@O"/><path d="M17 29q3-7 10-10" stroke="#fff3a8" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  gafas_pixel: '<rect x="4" y="22" width="56" height="4.5" fill="@O"/><rect x="10" y="26" width="20" height="8" fill="@O"/><rect x="14" y="33.5" width="14" height="4.5" fill="@O"/><rect x="34" y="26" width="20" height="8" fill="@O"/><rect x="38" y="33.5" width="14" height="4.5" fill="@O"/><rect x="29.5" y="26" width="5" height="4" fill="@O"/><rect x="14" y="26" width="4" height="4" fill="#fff"/><rect x="18" y="30" width="4" height="4" fill="#fff"/><rect x="38" y="26" width="4" height="4" fill="#fff"/><rect x="42" y="30" width="4" height="4" fill="#fff"/><path d="M54 10l1.6 4L60 15.6l-4.4 1.6L54 21l-1.6-3.8L48 15.6l4.4-1.6z" fill="#fff3a8"~1.6/>',
  gorro_abuela: '<path d="M11 47c0-15 9.5-25 21-25s21 10 21 25z" fill="#e63946"/><path d="M14 34h36M12 40.5h40" stroke="#fff6ea" stroke-width="3"/><path d="M11 47c0-15 9.5-25 21-25s21 10 21 25z" fill="none"~3/><rect x="8" y="44" width="48" height="10" rx="5" fill="#fff6ea"~3/><path d="M15 46.5v5M21 46.5v5M27 46.5v5M33 46.5v5M39 46.5v5M45 46.5v5M51 46.5v5" stroke="#e2d1b8" stroke-width="1.8" stroke-linecap="round"/><circle cx="32" cy="17" r="7.5" fill="#fff6ea"~3/>',
  gorro_cumple: '<path d="M13 56L32 10l19 46z" fill="#a855f7"~3/><circle cx="26" cy="42" r="2.8" fill="#ffcb3d"~1.4/><circle cx="37" cy="33" r="2.6" fill="#7df3ff"~1.4/><circle cx="36" cy="48" r="2.8" fill="#ff5fa8"~1.4/><circle cx="30" cy="24" r="2.2" fill="#7be04a"~1.2/><path d="M13 56q19 5 38 0" fill="none"~3/><path d="M32 10l-5-5M32 10l5-5M32 10V3" ~3/><circle cx="32" cy="10" r="4.6" fill="#ffcb3d"~2.4/><path d="M8 16l3 2M56 20l-3 2M54 8l-2 3" stroke="#ffcb3d" stroke-width="2.6" stroke-linecap="round"/>',
  casco_moto: '<path d="M10 40a22 22 0 0 1 44 0v12a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#2e8bff"/><path d="M32 19v12" stroke="#fff6ea" stroke-width="4.5"/><path d="M10 40a22 22 0 0 1 44 0v12a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="none"~3/><rect x="12" y="32" width="40" height="13" rx="3" fill="#1f2937"~2.6/><path d="M16 36.5h12" stroke="#7df3ff" stroke-width="2.4" stroke-linecap="round"/><path d="M16 28q3-7 9-9" stroke="#9ccaff" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  mascara_luchador: '<path d="M32 6c14 0 22 11 22 25 0 15-9 27-22 27S10 46 10 31C10 17 18 6 32 6z" fill="#e63946"/><path d="M32 7v17" stroke="#ffcb3d" stroke-width="3.6"/><path d="M32 6c14 0 22 11 22 25 0 15-9 27-22 27S10 46 10 31C10 17 18 6 32 6z" fill="none"~3/><path d="M14 28q8-6 16 2-4 8-12 6-5-2-4-8z" fill="#fff6ea"~2.4/><path d="M50 28q-8-6-16 2 4 8 12 6 5-2 4-8z" fill="#fff6ea"~2.4/><ellipse cx="22" cy="31" rx="3.4" ry="2.6" fill="@O"/><ellipse cx="42" cy="31" rx="3.4" ry="2.6" fill="@O"/><ellipse cx="32" cy="46" rx="8" ry="5.6" fill="#ffcb3d"~2.2/><ellipse cx="32" cy="46" rx="5" ry="3.2" fill="@O"/>',
  corona_troll: '<g transform="rotate(-14 32 36)"><circle cx="8" cy="21" r="3.6" fill="#ffcb3d"~2.2/><circle cx="32" cy="14" r="3.6" fill="#ffcb3d"~2.2/><circle cx="56" cy="21" r="3.6" fill="#ffcb3d"~2.2/><path d="M8 52V22l11 11 13-18 13 18 11-11v30z" fill="#ffcb3d"/><rect x="8" y="44" width="48" height="8" fill="#f0a818"/><path d="M8 52V22l11 11 13-18 13 18 11-11v30z" fill="none"~3/><path d="M8 44h48" ~2.4/><path d="M32 30l6 6.5-6 6.5-6-6.5z" fill="#7be04a"~2.4/><circle cx="17" cy="38" r="2.8" fill="#a855f7"~1.6/><circle cx="47" cy="38" r="2.8" fill="#a855f7"~1.6/><path d="M14 28l3-3" stroke="#fff3a8" stroke-width="2.4" stroke-linecap="round"/></g>',
});

/* ---------- accesorios ---------- */
Object.assign(MINIS, {
  taza: '<path d="M44 29h3.5a6.5 6.5 0 0 1 0 13H44" fill="none"~3.2/><path d="M14 23h30v23a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#ffffff"/><rect x="14" y="31" width="30" height="8" fill="#2e8bff"/><path d="M14 23h30v23a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="none"~3/><ellipse cx="29" cy="23" rx="15" ry="3.6" fill="#7a4a24"~2.6/><path d="M23 16c-3-3 3-5 0-9M31 16c-3-3 3-5 0-9" stroke="#cdb9ea" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  pase_caducado: '<g transform="rotate(-12 32 32)"><path d="M5 19h54v9a4 4 0 0 0 0 8v9H5v-9a4 4 0 0 0 0-8z" fill="#ffe14d"~3/><path d="M45 20v24" stroke="@O" stroke-width="2" stroke-dasharray="2.6 2.6"/><path d="M11 26h26M11 32h20M11 38h24" stroke="#c4a20c" stroke-width="2.4" stroke-linecap="round"/></g><g transform="rotate(14 32 34)"><rect x="13" y="25" width="34" height="16" rx="3" fill="none" stroke="#e63946" stroke-width="3.6"/><path d="M21 29l18 8M39 29l-18 8" stroke="#e63946" stroke-width="3.6" stroke-linecap="round"/></g>',
  almohada: '<path d="M16 14v16a16 16 0 0 0 32 0V14" fill="none" stroke="@O" stroke-width="21" stroke-linecap="round"/><path d="M16 14v16a16 16 0 0 0 32 0V14" fill="none" stroke="#7dd3fc" stroke-width="15" stroke-linecap="round"/><path d="M16 14v16a16 16 0 0 0 32 0V14" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M27 4h6l-6 6h6M37 0h4l-4 4h4" fill="none"~2.2/>',
  silla_gamer: '<path d="M12 30v10h7M52 30v10h-7" fill="none"~3.6/><path d="M18 5h28l-3 31H21z" fill="#e63946"/><path d="M18 5h6l1.2 31h-4.2zM46 5h-6l-1.2 31h4.2z" fill="#1f2937"/><path d="M18 5h28l-3 31H21z" fill="none"~3/><rect x="26" y="9" width="12" height="6" rx="3" fill="#1f2937"~2/><rect x="13" y="35" width="38" height="8.5" rx="4" fill="#1f2937"~3/><path d="M32 44v9M16 54h32" ~5/><path d="M32 44v9M16 54h32" stroke="#6b7280" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="58" r="3.2" fill="#4b5563"~2/><circle cx="32" cy="58" r="3.2" fill="#4b5563"~2/><circle cx="48" cy="58" r="3.2" fill="#4b5563"~2/>',
  cofre: '<rect x="9" y="31" width="46" height="22" rx="3" fill="#b8692a"/><path d="M9 31v-6a11 11 0 0 1 11-11h24a11 11 0 0 1 11 11v6z" fill="#d9883f"/><path d="M20 14v39M44 14v39" stroke="#ffcb3d" stroke-width="4.5"/><rect x="9" y="31" width="46" height="22" rx="3" fill="none"~3/><path d="M9 31v-6a11 11 0 0 1 11-11h24a11 11 0 0 1 11 11v6z" fill="none"~3/><rect x="27" y="27" width="10" height="12" rx="2" fill="#ffcb3d"~2.6/><circle cx="32" cy="32.5" r="1.7" fill="@O"/><path d="M55 4l1.6 4.4L61 10l-4.4 1.6L55 16l-1.6-4.4L49 10l4.4-1.6z" fill="#fff3a8"~1.6/>',
  diploma: '<g transform="rotate(-6 32 32)"><rect x="6" y="11" width="52" height="38" rx="2" fill="#8a5a33"~3/><rect x="11" y="16" width="42" height="28" fill="#fff6ea"~2/><path d="M19 23h26M17 29h30M21 35h22" stroke="#c9b28f" stroke-width="2.2" stroke-linecap="round"/></g><path d="M44 47l-3 13 5-3 4 4 1-13z" fill="#e63946"~2.2/><circle cx="47" cy="45" r="7.5" fill="#ffcb3d"~2.6/><path d="M47 41l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#c48a10"/>',
  corbata_ceo: '<path d="M28 15h8l6 34-10 11-10-11z" fill="#e63946"/><path d="M27 25l10-4M25 35l13-5M24 45l15-6" stroke="#b0213a" stroke-width="3"/><path d="M28 15h8l6 34-10 11-10-11z" fill="none"~3/><rect x="21" y="30" width="22" height="4.5" rx="1.6" fill="#ffcb3d"~2.2/><path d="M26 6h12l-2 10h-8z" fill="#b0213a"~3/><path d="M14 3l12 3 5 9-8 6zM50 3l-12 3-5 9 8 6z" fill="#fff6ea"~2.6/>',
  bebida_xxl: '<rect x="17" y="5" width="30" height="54" rx="6" fill="#1f2937"~3/><rect x="17" y="13" width="30" height="5" fill="#7be04a"/><rect x="17" y="46" width="30" height="5" fill="#7be04a"/><path d="M17 13h30M17 18h30M17 46h30M17 51h30" stroke="@O" stroke-width="2"/><path d="M29 7.5h7" stroke="#9ca3af" stroke-width="2.6" stroke-linecap="round"/><path d="M36 20l-9 13.5h6L29 45l11-15.5h-6l4-9.5z" fill="#ffcb3d"~2.4/><path d="M22 22v20" stroke="#4b5563" stroke-width="2.6" stroke-linecap="round"/>',
  disco_fisico: '<rect x="5" y="10" width="34" height="42" rx="3" fill="#2e8bff"~3/><path d="M10 14v34" stroke="#1d5fc9" stroke-width="2.6"/><path d="M15 18h18M15 23h12" stroke="#9ccaff" stroke-width="2.4" stroke-linecap="round"/><circle cx="41" cy="37" r="20" fill="#e5e7eb"~3/><path d="M28 28a16 16 0 0 1 22-4" stroke="#ff8fd0" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M53 45a15 15 0 0 1-9 6" stroke="#7df3ff" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="41" cy="37" r="6.5" fill="#9ca3af"~2.4/><circle cx="41" cy="37" r="2.4" fill="@O"/>',
  alfombrilla: '<path d="M2 46v5h44l16-26v-5L46 46z" fill="#1f2937"~3/><path d="M2 46L18 20h44L46 46z" fill="#2b2d42"~3/><path d="M8 43L20 23h37L45 43z" fill="none" stroke="#a855f7" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 23h37" stroke="#22e3ff" stroke-width="2.6" stroke-linecap="round"/><g transform="rotate(30 37 32)"><ellipse cx="37" cy="32" rx="5.5" ry="7.5" fill="#e5e7eb"~2.4/><path d="M37 25v5" stroke="#9ca3af" stroke-width="1.6"/></g>',
  microfono_oro: '<path d="M32 46v9M22 57h20" ~4/><path d="M18 26v6a14 14 0 0 0 28 0v-6" fill="none"~3.6/><rect x="22" y="5" width="20" height="34" rx="10" fill="#ffcb3d"~3/><path d="M23 15h18M22.5 21h19M23 27h18" stroke="#c48a10" stroke-width="2"/><rect x="21" y="30" width="22" height="5" rx="2" fill="#f0a818"~2.2/><path d="M27 10v6" stroke="#fff3a8" stroke-width="2.4" stroke-linecap="round"/>',
  nucleo_plasma: '<circle cx="32" cy="32" r="25" fill="#9ca3af"~3/><circle cx="32" cy="10.5" r="2.2" fill="#6b7280"/><circle cx="53.5" cy="32" r="2.2" fill="#6b7280"/><circle cx="32" cy="53.5" r="2.2" fill="#6b7280"/><circle cx="10.5" cy="32" r="2.2" fill="#6b7280"/><circle cx="32" cy="32" r="17" fill="#0e7490"~3/><circle cx="32" cy="32" r="11.5" fill="#7df3ff"/><circle cx="32" cy="32" r="5.5" fill="#ecfeff"/><path d="M23 23l4 5M41 41l-4-5M41 23l-4 5" stroke="#ecfeff" stroke-width="2" stroke-linecap="round"/>',
  cartucho_dorado: '<path d="M11 5h42v45l-6 9H17l-6-9z" fill="#ffcb3d"~3/><path d="M17 9.5h30" stroke="#c48a10" stroke-width="2.2" stroke-linecap="round"/><rect x="17" y="15" width="30" height="25" rx="2" fill="#fff6ea"~2.4/><path d="M20 37l7-9 5 6 4-4 8 7z" fill="#a16207"/><circle cx="38" cy="21" r="2.8" fill="#ff7a1a"/><path d="M22 51v5M27 51v5M32 51v5M37 51v5M42 51v5" stroke="#a16207" stroke-width="2.2" stroke-linecap="round"/><path d="M14 12v30" stroke="#fff3a8" stroke-width="2.2" stroke-linecap="round"/>',
  boton_pausa: '<rect x="7" y="44" width="50" height="13" rx="4.5" fill="#2b2d42"~3/><circle cx="32" cy="29" r="21" fill="#ff3348"~3/><rect x="22.5" y="19" width="6.5" height="20" rx="2" fill="#fff6ea"~2.2/><rect x="35" y="19" width="6.5" height="20" rx="2" fill="#fff6ea"~2.2/><path d="M17 24q3-9 12-12" stroke="#ff9aa6" stroke-width="2.8" fill="none" stroke-linecap="round"/>',
  patinete: '<path d="M2 36h8M4 29h6" stroke="@O" stroke-width="2.8" stroke-linecap="round"/><path d="M47 47L40 10" ~6.5/><path d="M47 47L40 10" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/><path d="M32 10h15" ~6.5/><path d="M32 10h15" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/><rect x="9" y="43" width="40" height="7" rx="3.5" fill="#22c55e"~3/><circle cx="14" cy="53" r="6" fill="#2b2d42"~3/><circle cx="49" cy="53" r="6" fill="#2b2d42"~3/><circle cx="14" cy="53" r="2" fill="#9ca3af"/><circle cx="49" cy="53" r="2" fill="#9ca3af"/><circle cx="44" cy="25" r="2.4" fill="#ffcb3d"~1.6/>',
  bolsa_pipas: '<path d="M13 13h36l-2 45H15z" fill="#ffcb3d"/><rect x="13" y="13" width="36" height="10" fill="#e63946"/><path d="M13 13h36l-2 45H15z" fill="none"~3/><path d="M13 13l3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4" fill="none"~2.4/><circle cx="31" cy="40" r="9" fill="none" stroke="#ff7a1a" stroke-width="4.4" stroke-dasharray="3 2.4"/><circle cx="31" cy="40" r="5" fill="#5a361b"~2/><ellipse cx="53" cy="50" rx="2.6" ry="4.4" transform="rotate(30 53 50)" fill="#2b2d42"~1.4/><ellipse cx="58" cy="57" rx="2.6" ry="4.4" transform="rotate(-20 58 57)" fill="#2b2d42"~1.4/><path d="M52.5 48.5l1 2.6M57.5 55.5l1 2.6" stroke="#f5f0dc" stroke-width="1.2" stroke-linecap="round"/>',
  llavero_suerte: '<circle cx="14" cy="13" r="8" fill="none"~6.5/><circle cx="14" cy="13" r="8" fill="none" stroke="#d1d5db" stroke-width="2.8"/><path d="M20 19l6 6" ~3.2/><circle cx="31" cy="31" r="9" fill="#15803d"~2.6/><circle cx="46" cy="31" r="9" fill="#15803d"~2.6/><circle cx="31" cy="46" r="9" fill="#15803d"~2.6/><circle cx="46" cy="46" r="9" fill="#15803d"~2.6/><path d="M38.5 38.5L31 31M38.5 38.5l7.5-7.5M38.5 38.5L31 46M38.5 38.5l7.5 7.5" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><circle cx="38.5" cy="38.5" r="3.4" fill="#ffcb3d"~2/><path d="M28 27.5q1-2 3-2.5" stroke="#86efac" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  mochila_ruedas: '<path d="M24 16V4h16v12" fill="none"~6.5/><path d="M24 16V4h16v12" fill="none" stroke="#9ca3af" stroke-width="3"/><rect x="13" y="14" width="38" height="40" rx="8" fill="#2e8bff"~3/><path d="M13 25q19-7 38 0" fill="none" stroke="#1d5fc9" stroke-width="2.6"/><rect x="19" y="32" width="26" height="16" rx="4" fill="#1d5fc9"~2.4/><path d="M23 38h18" stroke="#9ccaff" stroke-width="1.8" stroke-linecap="round"/><path d="M18 19q2-2 5-2" stroke="#9ccaff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="56" r="4.6" fill="#2b2d42"~2.4/><circle cx="44" cy="56" r="4.6" fill="#2b2d42"~2.4/>',
  powerbank: '<path d="M32 5q0-4 9-3t11 8v18" fill="none"~3/><rect x="49" y="27" width="6" height="8" rx="1.5" fill="#9ca3af"~2/><rect x="27" y="4" width="10" height="5" rx="1" fill="#9ca3af"~2/><rect x="15" y="8" width="30" height="50" rx="5" fill="#1f2937"~3/><rect x="21" y="16" width="18" height="7" rx="1.5" fill="#7be04a"/><rect x="21" y="26" width="18" height="7" rx="1.5" fill="#7be04a"/><rect x="21" y="36" width="18" height="7" rx="1.5" fill="#7be04a"/><path d="M32 46l-4 5h3l-2 4.5 5-6h-3l2-3.5z" fill="#ffcb3d"/><path d="M19 13v5" stroke="#4b5563" stroke-width="2.4" stroke-linecap="round"/>',
  capa_heroe: '<path d="M20 10h24q2 18 15 45-8 4-15-2-6 6-12 0-6 6-12 0-7 6-15 2 13-27 15-45z" fill="#e63946"~3/><path d="M28 15q-2 18-9 37M36 15q2 18 9 37M32 16v36" stroke="#b0213a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 10q18 8 36 0" fill="none"~5.5/><path d="M14 10q18 8 36 0" fill="none" stroke="#b0213a" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="13" r="5.5" fill="#ffcb3d"~2.6/><circle cx="30.5" cy="11.5" r="1.4" fill="#fff3a8"/>',
});

;
// Fans Of Decks · SONIDO: volumen guardado en este navegador y qué canción suena en cada momento. El motor y las canciones son de core
// (core/js/sistema/sonido.js y core/js/serie/canciones.js): aquí solo los ganchos que pide y la elección de canción.
'use strict';
const DC_SON_CLAVE = 'decks-sonido';
const DC_SON = (() => {   // la música empieza al 50 % (lo guardado manda)
  let s = null; try { s = JSON.parse(localStorage.getItem(DC_SON_CLAVE) || 'null'); } catch (e) { s = null; }
  return Object.assign({ mudo: false, vol: 0.8, mus: 0.5 }, s || {});
})();
function dcSonGuarda() { try { localStorage.setItem(DC_SON_CLAVE, JSON.stringify(DC_SON)); } catch (e) { /* sin almacenamiento: vale hasta cerrar la pestaña */ } applyVolume(); }
function sonidoApagado() { return DC_SON.mudo; }
function volGeneral() { return DC_SON.mudo ? 0 : 0.55 * DC_SON.vol; }
function volMusica() { return 0.7 * DC_SON.mus; }

// Menús y agenda: la del menú. En una reunión: la de la facción del líder; con un jefe o un minijefe en la sala, la de jefe.
function dcMusicaDeseada() {
  const C = DCC.C, sala = document.getElementById('dc-combate');
  if (!C || !sala || sala.hidden) return 'menu';
  if (C.rivales.some(r => r.hp > 0 && DC_RIVALES[r.id] && (DC_RIVALES[r.id].jefe || DC_RIVALES[r.id].mini))) return 'boss';
  const L = DCP.run && DC_LIDERES[DCP.run.lider];
  return L && TRACKS[L.faccion] ? L.faccion : 'animales';
}
let dcMusicaQue = null;
setInterval(() => {
  if (!AC || !M.bus) return;   // hasta el primer toque no hay audio; se vuelve a intentar
  const q = dcMusicaDeseada(); if (q === dcMusicaQue) return;
  dcMusicaQue = q; musicSet(q);
}, 250);

// Los efectos propios de Decks (todo con código, como en core): uno por tipo de carta al jugarla, golpes, escudos, el reparto de la mano,
// el turno, el rival que cae y la mirilla que fija un blanco. Los botones suenan todos con 'select' (escucha de abajo).
Object.assign(SFX, {
  dcCoge: () => { noise(0.07, 0.05, 4200, 'highpass'); tone(420, 640, 0.06, 'triangle', 0.04); },
  dcReparte: () => { noise(0.05, 0.06, 5200, 'highpass'); tone(900, 1300, 0.04, 'triangle', 0.025); },
  dcEmpleado: () => { noise(0.12, 0.1, 1400, 'bandpass'); tone(520, 180, 0.16, 'sawtooth', 0.05); tone(140, 70, 0.14, 'sine', 0.2, 0.06); },
  dcTarea: () => { noise(0.08, 0.1, 3200, 'highpass'); tone(700, 1100, 0.08, 'triangle', 0.06); },
  dcTramite: () => { tone(180, 90, 0.1, 'square', 0.08); noise(0.09, 0.18, 700); tone(1200, 1200, 0.05, 'triangle', 0.04, 0.09); },
  dcDirectiva: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f * 1.01, 0.22, 'triangle', 0.06, i * 0.06)),
  dcCompanero: () => { tone(660, 990, 0.1, 'square', 0.05); tone(880, 1320, 0.12, 'square', 0.045, 0.1); },
  dcProtocolo: () => { tone(1500, 1500, 0.03, 'square', 0.04); tone(1500, 1500, 0.03, 'square', 0.04, 0.07); tone(500, 1000, 0.14, 'sine', 0.05, 0.12); },
  dcGolpe: (v = 1) => { noise(0.08, 0.16 * v, 1800, 'bandpass'); tone(260, 90, 0.12, 'square', 0.05 * v); },
  dcAuch: () => { noise(0.18, 0.28, 600); tone(180, 60, 0.22, 'sawtooth', 0.09); },
  dcGolpeGordo: () => { noise(0.45, 0.4, 700); tone(110, 38, 0.4, 'sine', 0.35); tone(420, 120, 0.2, 'square', 0.05); },
  dcEscudo: () => { noise(0.08, 0.1, 3000, 'highpass'); tone(880, 880, 0.18, 'triangle', 0.05); tone(1320, 1320, 0.22, 'sine', 0.035, 0.04); },
  dcEmbiste: () => { noise(0.2, 0.12, 900, 'bandpass'); tone(200, 520, 0.18, 'sawtooth', 0.04); },
  dcPapel: () => { for (let i = 0; i < 3; i++) noise(0.05, 0.08, 4500, 'highpass', i * 0.05); },
  dcPoder: () => { tone(300, 900, 0.3, 'sawtooth', 0.04); tone(450, 1350, 0.3, 'triangle', 0.04, 0.05); },
  dcDebil: () => { tone(600, 200, 0.35, 'triangle', 0.06); },
  dcKO: () => { noise(0.3, 0.2, 1200); tone(700, 120, 0.4, 'square', 0.06); tone(1046, 1046, 0.1, 'triangle', 0.05, 0.3); },
  dcTurno: () => { tone(784, 784, 0.1, 'triangle', 0.06); tone(1046, 1046, 0.16, 'triangle', 0.06, 0.09); },
  dcFinTurno: () => { noise(0.25, 0.08, 1200, 'bandpass'); tone(500, 260, 0.22, 'triangle', 0.05); },
  dcFija: () => tone(1400, 1900, 0.05, 'square', 0.03),
});
Object.assign(THROTTLE, { select: 80, dcReparte: 45, dcGolpe: 60, dcEscudo: 120, dcFija: 60, dcPapel: 150, dcKO: 120, dcAuch: 120 });
// Cada botón suena al tocarlo (los que ya tocaban 'select' no suenan doble: 'select' tiene su pausa mínima; fin de turno, la jugada del líder y las meriendas llevan el suyo).
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('button, .home-tile'); if (b && !b.disabled && !b.matches('.dc-fin, .dc-salto, .dc-merienda')) play('select'); }, true);

;
// Fans Of Decks · Retos: misiones y logros del juego (datos). Vacío hasta que entre el core completo; el sistema está en core/js/retos.js.
'use strict';
const RETOS_DECKS = [];

;
// Fans Of Decks · Cartas: qué hace cada una (coste, cifras, texto) y los mazos. Core dice quién es cada unidad (nombre, rareza, dibujo); aquí van sus cifras en Decks.
// fx: dano/veces/obj ('uno' o 'todos'), bloqueo, cura, roba, caos, vulnerable, debil, aturde, fuerza (toda la reunión), fuerzaTurno, poder (nido, espinas),
// palabras clave (se añaden solas al texto): despedida (se va al jugarla), indefinido (si no la juegas se queda en la mano), madrugador (siempre en la mano inicial).
// blindaje: n turnos en los que tu bloqueo no se pierde al empezar el turno.
// asc: lo que cambia al ascender (Becario → Junior): cifras, coste, quitar despedida (despedida: false) o añadir madrugador; dcVerAscenso lo enseña antes.
// cond ('primerGolpe' = x3 si el rival tiene toda la vida; 'noMax' = x2 si no es el rival con más vida; 'porTropa' = daño por cada empleado jugado este turno; 'atacantes' = pega solo a los rivales que van a atacar, sin elegir objetivo (la guardaespaldas MechaVaca)).
// Marcas: despedida (se va al jugarse), indefinido (si no la juegas se queda en la mano), primeraHora (siempre en la mano inicial), injugable, alRobar ('caos-1').
// fac: 'neutral' si no es de ninguna facción (las de la oficina y las de objetos de la serie); si no lo pone, es de la del líder (Animales Locos).
// mini: el dibujo de la serie (MINIS de core/js/serie/miniaturas*.js, los de las habilidades y objetos de Rumble) que lleva la carta; ic, las dos letras si no lo hay.
// asc: lo que cambia al ascender (Becario → Junior). El texto usa {clave} y se rellena con las cifras de la carta, ascendida o no.
'use strict';
// Los radios que drawVector necesita para los pies de cada unidad (los mismos que en Rumble).
Object.assign(CFG.units, {
  squirrel: { r: 12 }, fox: { r: 14 }, bunny: { r: 20 }, beaver: { r: 12 }, meercat: { r: 12 }, junkcoon: { r: 14 }, mechavaca: { r: 22 }, vaca: { r: 12 }, huron: { r: 13 },
  becario: { r: 12 }, starbot: { r: 14 }, fallen: { r: 21 }, cajabotin: { r: 15 }, soportebot: { r: 13 }, parchebot: { r: 20 },
});
const DC_CARTAS = {
  // ---------- mazo inicial de CrazyBunny ----------
  squirrel: { nombre: 'MadSquirrel', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'squirrel', fx: { dano: 4, veces: 2 }, asc: { dano: 8 }, texto: 'Salen dos ardillas: {dano} de daño, {veces} veces.' },
  beaver: { nombre: 'BoomBeaver', tipo: 'empleado', rar: 'basic', coste: 2, arte: 'beaver', fx: { dano: 21, despedida: true }, asc: { dano: 24, despedida: false }, texto: 'Corre con la dinamita: {dano} de daño.' },
  zanahoria: { nombre: 'Zanahoria', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'ZN', mini: 'zanahoria_oro', fx: { bloqueo: 11 }, asc: { bloqueo: 14 }, texto: 'Un mordisco de zanahoria: {bloqueo} de bloqueo.' },
  sp_bellotas: { nombre: 'Lluvia de bellotas', tipo: 'tarea', rar: 'common', coste: 2, arte: 'sp_bellotas', fx: { dano: 11, obj: 'todos' }, asc: { dano: 14 }, texto: 'Llueven bellotas: {dano} de daño a todos los rivales.' },
  grito: { nombre: 'Grito de la madriguera', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'GM', mini: 'grito', fx: { fuerzaTurno: 2 }, asc: { fuerzaTurno: 3 }, texto: 'Gratis: los empleados de este turno pegan +{fuerzaTurno}.' },
  // ---------- pool de los Animales Locos y de la rebelión ----------
  fox: { nombre: 'SlyFox', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'fox', fx: { dano: 13, cond: 'primerGolpe' }, asc: { dano: 17 }, texto: 'Invisible: {dano} de daño; el triple si el rival tiene toda la vida.' },
  meercat: { nombre: 'MeerCat', tipo: 'empleado', rar: 'rare', coste: 1, arte: 'meercat', fx: { cura: 9 }, asc: { cura: 12 }, texto: 'La enfermera te cura {cura}.' },
  junkcoon: { nombre: 'JunkCoon', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'junkcoon', fx: { dano: 12, obj: 'todos' }, asc: { dano: 14 }, texto: 'Bolsas de basura explosivas: {dano} de daño a todos los rivales.' },
  mechavaca: { nombre: 'MechaVaca', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'mechavaca', fx: { bloqueo: 17, dano: 17, cond: 'atacantes' }, asc: { bloqueo: 22, dano: 22 }, texto: 'Se planta delante: {bloqueo} de bloqueo y embiste con {dano} a cada rival que vaya a atacarte.' },
  huron: { nombre: 'HurónNinja', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'huron', fx: { dano: 13, cond: 'noMax' }, asc: { dano: 17 }, texto: 'Salta la primera línea: {dano} de daño; el doble si el rival no es el que más vida tiene.' },
  vaca: { nombre: 'La vaca', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'vaca', fx: { dano: 11, debil: 1 }, asc: { dano: 13 }, texto: 'La vaca empuja: {dano} de daño y Débil {debil}.' },
  ardillasfuriosas: { nombre: 'Ardillas furiosas', tipo: 'empleado', rar: 'common', coste: 2, arte: 'squirrel', fx: { dano: 4, veces: 4 }, asc: { dano: 8 }, texto: 'Una horda de ardillas: {dano} de daño, {veces} veces.' },
  sp_botiquin: { nombre: 'Botiquín del bosque', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_botiquin', fx: { cura: 13 }, asc: { cura: 19 }, texto: 'Tiritas, hojas y cariño: te cura {cura}.' },
  bellotagigante: { nombre: 'Bellota gigante', tipo: 'tarea', rar: 'common', coste: 3, arte: 'sp_bellotas', fx: { dano: 31 }, asc: { coste: 2 }, texto: 'Una bellota del tamaño de un despacho: {dano} de daño.' },
  sp_pulgas: { nombre: 'Pulgas', tipo: 'tarea', rar: 'legendary', coste: 2, arte: 'sp_pulgas', fx: { aturde: 1, obj: 'todos' }, asc: { coste: 1 }, texto: 'Una plaga de pulgas: todos los rivales pierden su próximo turno rascándose.' },
  madriguera: { nombre: 'Madriguera', tipo: 'tramite', rar: 'common', coste: 2, ic: 'MD', mini: 'almohada', fx: { bloqueo: 17, roba: 1 }, asc: { bloqueo: 22 }, texto: 'Te metes en la madriguera: {bloqueo} de bloqueo y roba {roba}.' },
  cafe: { nombre: 'Café de la máquina', fac: 'neutral', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'CF', mini: 'cafeina', fx: { roba: 2, despedida: true }, asc: { madrugador: true }, texto: 'Un café aguado: roba {roba}.' },
  horapunta: { nombre: 'Hora punta', fac: 'neutral', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'HP', mini: 'speedrun', fx: { roba: 2 }, asc: { coste: 0 }, texto: 'Todo el mundo a la vez: roba {roba}.' },
  rabia: { nombre: 'Rabia', tipo: 'directiva', rar: 'rare', coste: 1, ic: 'RB', mini: 'furia', fx: { fuerza: 2 }, asc: { fuerza: 3 }, texto: 'Rabia: +{fuerza} de fuerza el resto de la reunión.' },
  chaleco: { nombre: 'Chaleco reflectante', fac: 'neutral', tipo: 'tramite', rar: 'common', coste: 1, ic: 'CR', mini: 'piel', fx: { bloqueo: 5, blindaje: 2 }, asc: { bloqueo: 7, blindaje: 3 }, texto: 'Te pones el chaleco reflectante: {bloqueo} de bloqueo y Blindaje {blindaje}.' },
  mampara: { nombre: 'Mampara de metacrilato', fac: 'neutral', tipo: 'tramite', rar: 'rare', coste: 2, ic: 'MM', mini: 'plasma', fx: { bloqueo: 11, blindaje: 3 }, asc: { bloqueo: 15 }, texto: 'Montas una mampara en tu mesa: {bloqueo} de bloqueo y Blindaje {blindaje}.' },
  esconderse: { nombre: 'Esconderse', tipo: 'tramite', rar: 'common', coste: 1, ic: 'ES', mini: 'sigilo', fx: { bloqueo: 8, indefinido: true }, asc: { bloqueo: 11 }, texto: 'Te escondes tras la fotocopiadora: {bloqueo} de bloqueo.' },
  zancadilla: { nombre: 'Zancadilla', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'ZC', mini: 'ragdoll', fx: { dano: 7, vulnerable: 2 }, asc: { dano: 10 }, texto: '{dano} de daño y Vulnerable {vulnerable}.' },
  manada: { nombre: 'Manada', tipo: 'tramite', rar: 'rare', coste: 2, ic: 'MN', mini: 'clon', fx: { dano: 4, cond: 'porTropa', obj: 'todos' }, asc: { dano: 7 }, texto: '{dano} de daño a todos los rivales por cada empleado jugado este turno.' },
  nido: { nombre: 'Nido', tipo: 'directiva', rar: 'rare', coste: 1, ic: 'ND', mini: 'gorro_abuela', fx: { poder: 'nido', n: 3 }, asc: { n: 4 }, texto: 'Nido: al empezar cada turno, {n} de bloqueo.' },
  rastro: { nombre: 'Rastro', tipo: 'tramite', rar: 'common', coste: 0, ic: 'RS', mini: 'iman', fx: { caos: 1, roba: 1, despedida: true }, asc: { despedida: false }, texto: 'Sigues el rastro: +{caos} CAOS y roba {roba}.' },
  merendar: { nombre: 'Hora de merendar', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'HM', mini: 'baguette', fx: { cura: 7, roba: 1 }, asc: { cura: 10 }, texto: 'Un bocadillo rápido: te cura {cura} y roba {roba}.' },
  espinas: { nombre: 'Espinas del seto', tipo: 'directiva', rar: 'common', coste: 1, ic: 'EP', mini: 'provoca', fx: { poder: 'espinas', n: 2 }, asc: { n: 3 }, texto: 'Espinas: cada rival que te pega recibe {n} de daño.' },
  // ---------- ideas de los objetos y habilidades de la serie (su dibujo es el mismo; idea de Arkioner, 19-10-2026) ----------
  confeti: { nombre: 'Lanzaconfeti', fac: 'neutral', tipo: 'tarea', rar: 'common', coste: 1, ic: 'LC', mini: 'lanzaconfeti', fx: { dano: 4, obj: 'todos' }, asc: { dano: 6 }, texto: 'Confeti a presión: {dano} de daño a todos los rivales.' },
  kebab: { nombre: 'Pincho de kebab', fac: 'neutral', tipo: 'tarea', rar: 'common', coste: 1, ic: 'PK', mini: 'pincho_kebab', fx: { dano: 4, veces: 2 }, asc: { dano: 5 }, texto: 'Pincho a pincho: {dano} de daño, {veces} veces.' },
  ping: { nombre: 'Ping 999', fac: 'neutral', tipo: 'tramite', rar: 'common', coste: 0, ic: 'PG', mini: 'ping', fx: { debil: 2 }, asc: { debil: 3 }, texto: 'Le das una conexión horrible: Débil {debil}.' },
  hotfix: { nombre: 'Mazo del hotfix', fac: 'neutral', tipo: 'tarea', rar: 'rare', coste: 2, ic: 'MH', mini: 'mazo_hotfix', fx: { dano: 9, cura: 4 }, asc: { dano: 12 }, texto: 'Lo arreglas a martillazos: {dano} de daño y te curas {cura}.' },
  lag: { nombre: 'Lag', fac: 'neutral', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'LG', mini: 'lag', fx: { aturde: 1, despedida: true }, asc: { despedida: false }, texto: 'Al rival se le congela la pantalla: pierde su próximo turno.' },
  dlc: { nombre: 'DLC gratis', fac: 'neutral', tipo: 'tramite', rar: 'epic', coste: 0, ic: 'DL', mini: 'dlc', fx: { roba: 3, despedida: true }, asc: { roba: 4 }, texto: 'Contenido extra sin pagar: roba {roba}.' },
  banhammer: { nombre: 'BanHammer de oro', fac: 'neutral', tipo: 'tarea', rar: 'epic', coste: 2, ic: 'BH', mini: 'banhammer_oro', fx: { dano: 22, despedida: true }, asc: { dano: 28 }, texto: 'Baneo fulminante: {dano} de daño.' },
  llamada_ceo: { nombre: 'Llamada del CEO', fac: 'neutral', tipo: 'tarea', rar: 'legendary', coste: 3, ic: 'CE', mini: 'ceo', fx: { dano: 10, obj: 'todos', aturde: 1 }, asc: { coste: 2 }, texto: 'Suena el teléfono del CEO y todos se cuadran: {dano} de daño a todos los rivales y pierden su próximo turno.' },
  // ---------- compañeros: se quedan en la mesa unos turnos y actúan al acabar cada turno tuyo (hasta 3) ----------
  comp_ardilla: { nombre: 'Ardilla de guardia', tipo: 'companero', rar: 'common', coste: 1, arte: 'squirrel', fx: { companero: true, turnos: 3, dano: 4 }, asc: { dano: 7 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_castor: { nombre: 'Castor de obras', tipo: 'companero', rar: 'rare', coste: 2, arte: 'beaver', fx: { companero: true, turnos: 2, bloqueo: 8 }, asc: { bloqueo: 11 }, texto: 'Se queda {turnos} turnos: al acabar cada uno te da {bloqueo} de bloqueo.' },
  comp_enfermera: { nombre: 'Enfermera de planta', tipo: 'companero', rar: 'rare', coste: 2, arte: 'meercat', fx: { companero: true, turnos: 3, cura: 4 }, asc: { cura: 7 }, texto: 'Se queda {turnos} turnos: al acabar cada uno te cura {cura}.' },
  // ---------- protocolos: se dejan armados y saltan solos ante lo que anuncia el rival (hasta 3) ----------
  pr_incendios: { nombre: 'Protocolo de incendios', fac: 'neutral', tipo: 'protocolo', rar: 'common', coste: 1, ic: 'PI', mini: 'casco_moto', fx: { protocolo: 'golpe', bloqueo: 8 }, asc: { bloqueo: 11 }, texto: 'Armado: la próxima vez que un rival vaya a pegarte, {bloqueo} de bloqueo justo antes.' },
  pr_antispam: { nombre: 'Protocolo antispam', fac: 'neutral', tipo: 'protocolo', rar: 'rare', coste: 1, ic: 'PA', mini: 'auriculares', fx: { protocolo: 'spam', dano: 10 }, asc: { dano: 14 }, texto: 'Armado: el próximo Spam que te manden rebota: no llega y el rival recibe {dano}.' },
  pr_evacuacion: { nombre: 'Protocolo de evacuación', fac: 'neutral', tipo: 'protocolo', rar: 'rare', coste: 1, ic: 'PE', mini: 'patinete', fx: { protocolo: 'refuerzo' }, asc: { coste: 0 }, texto: 'Armado: los próximos refuerzos que llame un rival llegan con la mitad de vida.' },
  // ---------- cláusulas y spam ----------
  cl_suscripcion: { nombre: 'Suscripción obligatoria', fac: 'neutral', tipo: 'clausula', rar: 'basic', coste: 0, ic: 'SO', mini: 'pase_caducado', fx: { injugable: true, alRobar: 'caos-1' }, texto: 'Injugable. Al robarla pierdes 1 CAOS.' },
  cl_reunion: { nombre: 'Reunión que podía ser un correo', fac: 'neutral', tipo: 'clausula', rar: 'basic', coste: 0, ic: 'RC', mini: 'bullet', fx: { injugable: true }, texto: 'Injugable. Ocupa sitio en la mano y no hace nada.' },
  spam: { nombre: 'Spam', fac: 'neutral', tipo: 'spam', rar: 'basic', coste: 0, ic: 'SP', mini: 'emotes', fx: { injugable: true }, texto: 'Injugable. Un correo de Microblizz. Se tira al acabar el turno.' },
};
// El mazo inicial de cada líder. El pool de ofertas y las legendarias (solo las dan los jefes y los correos) salen de la facción del líder: dcPool y dcLegendarias, en facciones.js.
const DC_MAZOS = {
  bunny: ['squirrel', 'squirrel', 'squirrel', 'squirrel', 'beaver', 'beaver', 'zanahoria', 'zanahoria', 'sp_bellotas', 'grito'],
};
const DC_PESOS_RAREZA = { basic: 60, common: 30, rare: 8, epic: 2 };
// La pasiva de cada facción (la del líder vale toda la partida). racha: +n a las cifras de la siguiente carta del mismo tipo por cada una jugada en el turno.
const DC_FACCIONES = {
  animales: { nombre: 'Animales Locos', pasiva: 'Racha salvaje', racha: 1, tope: 5, texto: 'Animales Locos: cada carta que juegas suma +1 al daño, el bloqueo o la cura de la siguiente de su mismo tipo en ese turno (hasta +5).' },
};
// Los líderes: vida, facción (su pasiva, en DC_FACCIONES) y jugada activa.
const DC_LIDERES = {
  bunny: { nombre: 'CrazyBunny', faccion: 'animales', hp: 75,
    arte: 'bunny', jugada: { nombre: 'Salto del caos', carga: 6, dano: 10, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: {dano} de daño a todos los rivales.' } },
};

;
// Fans Of Decks · Rivales: vida, jugadas y encuentros del mundo 1 (las Oficinas de Microblizz). Core dice quién es cada uno (nombre y dibujo).
// Una jugada: d (daño), n (veces), b (bloqueo), c (cura a todos los suyos), ref (invoca ese rival, refN veces), spam (mete Spam en tu pila de descartes),
// f (gana fuerza), debil (te deja Débil). orden: 'ciclo' (una tras otra), 'azar' (al azar sin repetir la anterior) o 'guion' (cada turno la suya y, al acabar, vuelve a la de `bucle`).
// elite: rival duro; mini: minijefe de fin de día (también elite); jefe: jefe de un acto. Sus encuentros fijos están en campana.js.
'use strict';
// Los radios que drawVector necesita para los pies de los rivales que no salen en datos-cartas.js (los mismos que en Rumble).
Object.assign(CFG.units, { descargabot: { r: 11 }, licenciabot: { r: 13 }, plusbot: { r: 13 }, trollbot: { r: 16 }, stonks: { r: 14 }, cobradlc: { r: 16 }, servidorbot: { r: 21 }, remasterbot: { r: 20 }, progamer: { r: 18 }, speedrunner: { r: 12 }, modder: { r: 13 }, directora: { r: 18 } });
const DC_RIVALES = {
  becario: { arte: 'becario', hp: 13, orden: 'azar', jugadas: [{ d: 5 }, { d: 4 }, { b: 5 }] },
  starbot: { arte: 'starbot', hp: 24, orden: 'ciclo', jugadas: [{ d: 7 }, { d: 3, n: 2 }, { b: 6 }] },
  cajabotin: { arte: 'cajabotin', hp: 34, orden: 'ciclo', jugadas: [{ b: 8, spam: 1 }, { d: 8 }, { d: 5 }] },
  soportebot: { arte: 'soportebot', hp: 22, orden: 'ciclo', jugadas: [{ c: 6 }, { d: 4 }, { debil: 1, d: 2 }] },
  descargabot: { nombre: 'Descarga99', arte: 'descargabot', hp: 26, orden: 'ciclo', jugadas: [{ spam: 1, b: 5 }, { d: 6 }, { d: 4, n: 2 }] },
  trollbot: { nombre: 'TrollBot', arte: 'trollbot', hp: 30, orden: 'ciclo', jugadas: [{ debil: 1, d: 3 }, { d: 9 }, { b: 7 }] },
  licenciabot: { nombre: 'LicenciaBot', arte: 'licenciabot', hp: 28, orden: 'ciclo', jugadas: [{ d: 10 }, { b: 6, f: 1 }, { d: 5, n: 2 }] },
  plusbot: { nombre: 'PayPlus', arte: 'plusbot', hp: 28, orden: 'ciclo', jugadas: [{ f: 2 }, { d: 6, n: 2 }, { c: 5 }] },
  cobradlc: { nombre: 'CobraDLC', arte: 'cobradlc', hp: 40, orden: 'ciclo', jugadas: [{ d: 9 }, { spam: 1, d: 5 }, { b: 8, f: 1 }] },
  servidorbot: { nombre: 'Servidor Caído', arte: 'servidorbot', hp: 54, orden: 'ciclo', jugadas: [{ b: 14 }, { d: 10 }, { c: 8 }, { d: 6, n: 2 }] },
  remasterbot: { nombre: 'Remaster 70 €', arte: 'remasterbot', hp: 46, orden: 'ciclo', jugadas: [{ ref: 'descargabot', refN: 1 }, { d: 11 }, { b: 8, f: 1 }] },
  parchebot: { arte: 'parchebot', hp: 60, elite: true, orden: 'ciclo', jugadas: [{ d: 11 }, { b: 10, f: 2 }, { d: 6, n: 2 }] },
  fallen: { arte: 'fallen', hp: 65, elite: true, orden: 'ciclo', jugadas: [{ d: 14 }, { d: 7, n: 2 }, { b: 8 }] },

  // ---- minijefes: uno al final de cada día (de 17:00), con su propio truco ----
  // Lunes · Atención al cliente: se cura y llama a becarios
  m_soporte: { nombre: 'Soporte de nivel 3', arte: 'soportebot', alto: 104, hp: 46, mini: true, elite: true, orden: 'ciclo', jugadas: [{ c: 7 }, { d: 6, debil: 1 }, { ref: 'becario', refN: 1 }, { d: 10 }] },
  // Martes · La actualización pendiente: inunda de Spam
  m_descarga: { nombre: 'Descarga99, la actualización', arte: 'descargabot', alto: 104, hp: 54, mini: true, elite: true, orden: 'ciclo', jugadas: [{ spam: 1, b: 6 }, { d: 8 }, { spam: 2 }, { d: 5, n: 2 }] },
  // Miércoles · Los recortes: golpes cada vez más fuertes
  m_licencia: { nombre: 'LicenciaBot, jefe de recortes', arte: 'licenciabot', alto: 104, hp: 62, mini: true, elite: true, orden: 'ciclo', jugadas: [{ d: 8 }, { d: 5, n: 2 }, { b: 8, f: 1 }, { d: 13 }] },
  // Jueves · El plan de suscripción: se potencia sin parar
  m_plus: { nombre: 'PayPlus, el de las suscripciones', arte: 'plusbot', alto: 104, hp: 70, mini: true, elite: true, orden: 'ciclo', jugadas: [{ f: 2, b: 6 }, { d: 6, n: 2 }, { ref: 'starbot', refN: 1 }, { d: 11 }] },
  // Viernes · La evaluación de desempeño: el robot de RR. HH. que reparte cartas de despido
  survivalbot: { nombre: 'SurvivalBot', arte: 'e_base', alto: 116, hp: 88, mini: true, elite: true, orden: 'guion', jugadas: [{ spam: 2, d: 6 }, { d: 12 }, { ref: 'becario', refN: 2 }, { b: 12, f: 2 }, { d: 7, n: 2 }], bucle: 1 },
  // El lunes del ascenso: el jefe de departamento
  jefedpto: { nombre: 'El jefe de departamento', arte: 'stonks', alto: 124, hp: 170, jefe: true, orden: 'guion', jugadas: [{ b: 12, f: 1 }, { d: 12 }, { ref: 'becario', refN: 2 }, { d: 8, n: 2 }, { debil: 1, d: 7 }, { spam: 2, b: 8 }, { d: 20 }], bucle: 1 },

  // Segunda semana: los minijefes aprietan más
  m_troll: { nombre: 'TrollBot, moderador de reuniones', arte: 'trollbot', alto: 108, hp: 84, mini: true, elite: true, orden: 'ciclo', jugadas: [{ debil: 1, d: 5 }, { d: 9, n: 2 }, { b: 12 }, { spam: 2, d: 6 }] },
  m_stonks: { nombre: 'Stonks, el de las cifras', arte: 'stonks', alto: 108, hp: 92, mini: true, elite: true, orden: 'ciclo', jugadas: [{ f: 2 }, { d: 7, n: 2 }, { b: 8, c: 6 }, { d: 15 }] },
  m_fallen: { nombre: 'FallenHero, director de proyecto', arte: 'fallen', alto: 112, hp: 100, mini: true, elite: true, orden: 'ciclo', jugadas: [{ b: 10, f: 1 }, { d: 12 }, { spam: 1, d: 7 }, { d: 6, n: 3 }] },
  m_prime: { nombre: 'StarBot Prime', arte: 'starbot', alto: 116, hp: 112, mini: true, elite: true, orden: 'guion', jugadas: [{ d: 9 }, { d: 5, n: 3 }, { b: 12, f: 2 }, { ref: 'starbot', refN: 1 }, { d: 16 }], bucle: 0 },
  // El lunes de RR. HH.: el CEO alterna diapositivas (Spam y refuerzos) y recortes (golpes)
  ceo: { nombre: 'El CEO de Microblizz', arte: 'ceo', alto: 130, hp: 260, jefe: true, orden: 'guion', jugadas: [{ b: 14, f: 2 }, { spam: 3 }, { d: 11, n: 2 }, { ref: 'licenciabot', refN: 1 }, { d: 18 }, { debil: 1, spam: 2 }, { d: 8, n: 3 }, { b: 12, c: 8 }, { d: 24 }], bucle: 2 },
  // ---- capítulo 2: Phony, todo en remoto (semana 1 y 2) ----
  p_cobra: { nombre: 'CobraDLC, el del contenido extra', arte: 'cobradlc', alto: 110, hp: 104, mini: true, elite: true, orden: 'ciclo', jugadas: [{ d: 8 }, { spam: 1, d: 6 }, { f: 2, b: 6 }, { d: 15 }] },
  p_servidor: { nombre: 'Servidor Caído', arte: 'servidorbot', alto: 116, hp: 122, mini: true, elite: true, orden: 'ciclo', jugadas: [{ b: 16 }, { d: 12 }, { c: 10 }, { d: 7, n: 2 }] },
  p_remaster: { nombre: 'Remaster 70 €', arte: 'remasterbot', alto: 114, hp: 128, mini: true, elite: true, orden: 'ciclo', jugadas: [{ ref: 'descargabot', refN: 1 }, { d: 13 }, { b: 10, f: 2 }, { d: 18 }] },
  p_progamer: { nombre: 'ProGamer corrupto', arte: 'progamer', alto: 112, hp: 136, mini: true, elite: true, orden: 'ciclo', jugadas: [{ f: 2 }, { d: 6, n: 3 }, { b: 12 }, { d: 17 }] },
  p_directora: { nombre: 'La Directora corrupta', arte: 'directora', alto: 112, hp: 144, mini: true, elite: true, orden: 'guion', jugadas: [{ spam: 2, d: 8 }, { ref: 'licenciabot', refN: 1 }, { d: 15 }, { b: 14, f: 2 }, { d: 9, n: 2 }], bucle: 1 },
  gerente: { nombre: 'La gerente de suscripciones', arte: 'plusbot', alto: 126, hp: 230, jefe: true, orden: 'guion', jugadas: [{ b: 14, f: 1 }, { d: 14 }, { ref: 'descargabot', refN: 2 }, { spam: 2, d: 8 }, { c: 12 }, { d: 9, n: 2 }, { debil: 1, d: 8 }, { d: 22 }], bucle: 1 },
  p_speedrunner: { nombre: 'SpeedRunner corrupto', arte: 'speedrunner', alto: 108, hp: 150, mini: true, elite: true, orden: 'ciclo', jugadas: [{ d: 6, n: 3 }, { d: 10, n: 2 }, { b: 10, f: 2 }, { d: 21 }] },
  p_modder: { nombre: 'Modder corrupto', arte: 'modder', alto: 110, hp: 156, mini: true, elite: true, orden: 'ciclo', jugadas: [{ debil: 1, d: 8 }, { spam: 2 }, { ref: 'descargabot', refN: 2 }, { d: 18 }] },
  p_deluxe: { nombre: 'CobraDLC Deluxe', arte: 'cobradlc', alto: 124, hp: 164, mini: true, elite: true, orden: 'ciclo', jugadas: [{ f: 2, b: 10 }, { d: 9, n: 2 }, { spam: 2, d: 8 }, { d: 20 }] },
  p_coleccionista: { nombre: 'Servidor Caído, edición coleccionista', arte: 'servidorbot', alto: 128, hp: 178, mini: true, elite: true, orden: 'guion', jugadas: [{ b: 18 }, { d: 14 }, { c: 12 }, { d: 8, n: 3 }, { spam: 2, b: 10 }, { d: 22 }], bucle: 1 },
  chapman: { nombre: 'Chapman, la CEO de Phony', arte: 'presi', alto: 132, hp: 400, jefe: true, orden: 'guion', jugadas: [{ b: 16, f: 2 }, { spam: 3, d: 8 }, { d: 12, n: 2 }, { ref: 'licenciabot', refN: 1 }, { d: 20 }, { debil: 1, spam: 2 }, { d: 9, n: 3 }, { b: 14, c: 10 }, { d: 26 }], bucle: 2 },
};
// Encuentros normales por nivel de dureza (1 = primera semana, 2 = su mitad dura, 3 = segunda semana): cada uno es la lista de rivales (de izquierda a derecha).
const DC_ENCUENTROS = {
  facil: [
    [['becario', 'becario'], ['starbot'], ['becario', 'becario', 'becario']],
    [['starbot', 'becario'], ['soportebot', 'becario'], ['becario', 'becario', 'becario', 'becario']],
    [['starbot', 'becario', 'becario'], ['descargabot', 'becario'], ['soportebot', 'starbot']],
    [['descargabot', 'descargabot'], ['licenciabot', 'plusbot'], ['cobradlc']],
    [['cobradlc', 'descargabot'], ['licenciabot', 'licenciabot', 'plusbot'], ['servidorbot']],
  ],
  normal: [
    [['starbot', 'becario'], ['cajabotin'], ['soportebot', 'becario', 'becario'], ['starbot', 'starbot'], ['cajabotin', 'becario']],
    [['cajabotin', 'starbot'], ['soportebot', 'starbot', 'becario'], ['descargabot', 'starbot'], ['trollbot', 'becario', 'becario'], ['licenciabot', 'starbot']],
    [['cajabotin', 'licenciabot'], ['plusbot', 'trollbot', 'becario'], ['descargabot', 'descargabot', 'starbot'], ['soportebot', 'trollbot', 'licenciabot'], ['cajabotin', 'plusbot', 'becario']],
    [['descargabot', 'licenciabot', 'plusbot'], ['cobradlc', 'descargabot'], ['servidorbot'], ['plusbot', 'plusbot', 'licenciabot'], ['remasterbot', 'descargabot']],
    [['cobradlc', 'licenciabot', 'plusbot'], ['servidorbot', 'descargabot'], ['remasterbot', 'cobradlc'], ['servidorbot', 'plusbot', 'licenciabot'], ['remasterbot', 'servidorbot']],
  ],
  elite: [
    [['parchebot'], ['fallen']],
    [['parchebot', 'becario'], ['fallen', 'becario']],
    [['parchebot', 'descargabot'], ['fallen', 'plusbot']],
    [['servidorbot', 'plusbot'], ['remasterbot', 'licenciabot']],
    [['remasterbot', 'servidorbot'], ['cobradlc', 'cobradlc', 'licenciabot']],
  ],
};
// Bonus de productividad que suelta cada tipo de reunión [mín, máx].
const DC_NOMINAS = { facil: [10, 16], normal: [14, 20], elite: [25, 35], minijefe: [40, 50], jefe: [90, 100] };

;
// Fans Of Decks · Objetos (del catálogo de la serie, con su efecto en Decks), meriendas y correos internos del acto 1.
// Un objeto es { nombre, rar, mini (su dibujo de la serie), texto, ...efecto }; el combate pregunta dcObjeto('clave') y lee el efecto que le toque.
'use strict';
const DC_OBJETOS = {
  taza: { nombre: 'Taza del becario', mini: 'taza', rar: 'basic', texto: '+1 CAOS en el primer turno de cada reunión.', caosTurno1: 1 },
  teclado: { nombre: 'Teclado mecánico RGB', mini: 'teclado_rgb', rar: 'epic', texto: 'Tus empleados pegan +1.', tropaDano: 1 },
  mochila: { nombre: 'Mochila con ruedas', mini: 'mochila_ruedas', rar: 'common', texto: 'Robas una carta más al empezar cada reunión.', manoInicial: 1 },
  pausa: { nombre: 'Botón de pausa', mini: 'boton_pausa', rar: 'epic', texto: 'La hora de cierre llega un turno más tarde.', cierre: 1 },
  almohada: { nombre: 'Almohada de viaje', mini: 'almohada', rar: 'rare', texto: 'Te curas 6 al acabar cada reunión.', trasReunion: 6 },
  gorra: { nombre: 'Gorra del revés', mini: 'gorra_reves', rar: 'common', texto: 'El primer ataque de cada reunión pega +4.', primerAtaque: 4 },
  llavero: { nombre: 'Llavero de la suerte', mini: 'llavero_suerte', rar: 'common', texto: 'Las ofertas de empleo traen 4 cartas en vez de 3.', oferta: 1 },
  alfombrilla: { nombre: 'Alfombrilla XXL', mini: 'alfombrilla', rar: 'epic', texto: '8 de bloqueo al empezar cada reunión.', bloqueoInicial: 8 },
  // legendarios: solo los da el jefe
  zanahoriaoro: { nombre: 'Zanahoria de oro', mini: 'zanahoria_oro', rar: 'legendary', texto: 'La habilidad de tu líder se carga con 2 de CAOS menos.', carga: 2 },
  cofre: { nombre: 'Cofre de botín sin abrir', mini: 'cofre', rar: 'legendary', texto: 'Al empezar cada reunión juegas gratis una carta al azar de tu mazo.', cartaGratis: 1 },
};
const DC_OBJETOS_POOL = Object.keys(DC_OBJETOS).filter(k => DC_OBJETOS[k].rar !== 'legendary');
// Ventajas fiscales (idea de Arkioner, 18-10-2026): se desbloquean jugando (hito sobre DCP.meta) y se elige UNA al empezar la partida; vale toda la partida.
// hito: { partidas | reuniones | victorias: n } o null (desde el principio). El efecto se lee con dcVentaja().
const DC_VENTAJAS = {
  desgravacion: { nombre: 'Desgravación', texto: '+5 de bonus por cada reunión ganada.', hito: null, nominas: 5 },
  seguro: { nombre: 'Seguro médico', texto: '+10 de vida máxima.', hito: { partidas: 1 }, vidaMax: 10 },
  deduccion: { nombre: 'Deducción de CAOS', texto: 'Empiezas cada reunión con 1 CAOS extra.', hito: { reuniones: 5 }, caosInicial: 1 },
  pensiones: { nombre: 'Plan de pensiones', texto: 'El Economato te hace un 20 % de descuento.', hito: { partidas: 3 }, descuento: 0.2 },
  objetivos: { nombre: 'Bonus por objetivos', texto: 'La habilidad de tu líder se carga con 1 de CAOS menos.', hito: { victorias: 1 }, carga: 1 },
  horasextra: { nombre: 'Horas extra', texto: 'Robas 1 carta más en el primer turno de cada reunión.', hito: { reuniones: 12 }, manoInicial: 1 },
};
// Meriendas: se usan en tu turno, de un toque. Dos huecos.
const DC_MERIENDAS = {
  energetica: { nombre: 'Bebida energética XXL', mini: 'bebida_xxl', texto: '+2 CAOS este turno.', caos: 2 },
  pipas: { nombre: 'Bolsa de pipas', mini: 'bolsa_pipas', texto: 'Roba 2 cartas.', roba: 2 },
  botiquin: { nombre: 'Botiquín de oficina', texto: 'Te cura 15.', cura: 15 },
};
// Correos internos: título, texto y dos opciones con su riesgo ('seguro' o 'arriesgado') y su efecto.
// Efectos: nominas, vida, vidaMax, carta ('rara' = una carta rara o épica al azar; 'quitar'; 'ascender'; una clave = esa carta), objeto (uno al azar), merienda.
const DC_CORREOS = [
  { id: 'maquina', titulo: 'La máquina de café', texto: 'Lola te escribe: «La máquina del pasillo B se ha quedado abierta. Hay café para todos… y una caja de monedas que nadie vigila».',
    opciones: [{ texto: 'Un café tranquilo', riesgo: 'seguro', fx: { vida: 10 }, det: 'Te curas 10.' }, { texto: 'Llevarte las monedas', riesgo: 'arriesgado', fx: { nominas: 35, vida: -6 }, det: '+35 de bonus, pero te pillan: −6 de vida.' }] },
  { id: 'reunion', titulo: 'Convocatoria: reunión de alineamiento', texto: 'Microblizz te invita a una reunión de dos horas sobre «sinergias transversales». Hay catering.',
    opciones: [{ texto: 'Escaquearse', riesgo: 'seguro', fx: {}, det: 'No pasa nada. Literalmente nada.' }, { texto: 'Ir por el catering', riesgo: 'arriesgado', fx: { nominas: 45, carta: 'cl_reunion' }, det: '+45 de bonus y una cláusula en tu mazo: «Reunión que podía ser un correo».' }] },
  { id: 'lola', titulo: 'Lola en el pasillo', texto: '«Psst. Tengo cinco minutos. ¿Te quito una carta que te sobra o te enseño un truco con una que ya tienes?»',
    opciones: [{ texto: 'Quitar una carta', riesgo: 'seguro', fx: { carta: 'quitar' }, det: 'Eliges una carta y desaparece del mazo.' }, { texto: 'Ascender una carta', riesgo: 'seguro', fx: { carta: 'ascender' }, det: 'Eliges una carta y la mejoras.' }] },
  { id: 'caja', titulo: 'Caja perdida de material', texto: 'En el almacén hay una caja con la etiqueta «NO ABRIR · RR. HH.». Pesa. Suena.',
    opciones: [{ texto: 'Pagar 15 de bonus al bedel', riesgo: 'seguro', fx: { nominas: -15, objeto: true }, det: 'Un objeto al azar por 15 de bonus.' }, { texto: 'Abrirla a lo bruto', riesgo: 'arriesgado', fx: { vida: -10, objeto: true, carta: 'rara' }, det: 'Un objeto y una carta rara, pero la caja muerde: −10 de vida.' }] },
  // Solo con el flag de niveles (campana.js: dcCorreosCap). sube3Baja: tres cartas al azar suben un nivel y la de mayor rareza baja uno (niveles.js: dcSubeTresBajaUna).
  { id: 'ruleta', nivel: true, titulo: 'La rueda de ascensos', texto: 'RR. HH. ha instalado una rueda de la fortuna junto a la fotocopiadora. En cada casilla, un cargo distinto. «Gire sin compromiso», dice el cartel.',
    opciones: [{ texto: 'Un giro tranquilo', riesgo: 'seguro', fx: { ascensoAzar: true }, det: 'Una carta de tu mazo, al azar, sube un nivel.' }, { texto: 'Apostar fuerte', riesgo: 'arriesgado', fx: { sube3Baja: true }, det: 'Tres cartas al azar suben un nivel, pero la de mayor rareza baja uno (al azar si hay varias).' }] },
  { id: 'encuesta', titulo: 'Encuesta de satisfacción', texto: 'Microblizz quiere saber cómo te sientes. Las respuestas son anónimas (tu nombre va en la primera línea).',
    opciones: [{ texto: 'Responder con sinceridad', riesgo: 'arriesgado', fx: { vidaMax: 8, nominas: -20 }, det: '+8 de vida máxima; te descuentan 20 de bonus por «actitud».' }, { texto: 'Poner un 10 en todo', riesgo: 'seguro', fx: { nominas: 25 }, det: '+25 de bonus por «compromiso».' }] },
];

;
// Fans Of Decks · Dibujo: los personajes de la serie en miniatura (drawVector, de core) y los iconos de los trámites y directivas, en lienzos pequeños con caché.
'use strict';
const DC_CACHE = {};
// Un lienzo con el personaje `key` de `alto` puntos de alto (el dibujo se hace a la escala del aparato, nítido).
function dcSprite(key, alto, ancho) {
  ancho = ancho || Math.round(alto * 1.1);
  const id = key + ':' + alto + ':' + ancho;
  if (!DC_CACHE[id]) {
    const r = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas');
    c.width = Math.round(ancho * r); c.height = Math.round(alto * r); c.style.width = ancho + 'px'; c.style.height = alto + 'px'; c.className = 'dc-sprite';
    const x = c.getContext('2d'); x.scale(r, r);
    // «gris:x» es el personaje x en el gris de los clones de IAhorro
    const gris = key.startsWith('gris:'), k = gris ? key.slice(5) : key; if (gris) x.filter = 'grayscale(1) contrast(.9) brightness(.92)';
    if (ART[k]) drawVector(x, k, ancho / 2, alto * 0.94, alto * 0.86);
    DC_CACHE[id] = c;
  }
  return DC_CACHE[id].cloneNode ? dcClona(DC_CACHE[id]) : DC_CACHE[id];
}
function dcClona(c) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.style.cssText = c.style.cssText; n.className = c.className; n.getContext('2d').drawImage(c, 0, 0); return n; }
// El icono de una carta sin dibujo propio: dos letras sobre un redondel del color de la rareza.
function dcIcono(letras, rar, alto, mini) {
  const R = RARITY[rar] || RARITY.basic, d = document.createElement('div');
  d.className = 'dc-icono'; d.style.setProperty('--c1', R[1]); d.style.setProperty('--c2', R[2]); d.style.width = d.style.height = alto + 'px'; d.style.fontSize = Math.round(alto * 0.42) + 'px';
  const dib = mini && typeof miniSvg === 'function' ? miniSvg(mini) : '';   // el dibujo de la serie (core/css/miniaturas.css le pone el fondo de su rareza)
  if (dib) { d.dataset.mini = rar; d.style.setProperty('--mc', R[1]); d.style.setProperty('--mo', R[2]); d.innerHTML = dib; } else d.textContent = letras;
  return d;
}
// El dibujo de una carta: su unidad o su icono.
function dcArteCarta(carta, alto) { const D = DC_CARTAS[carta.id]; return D.arte && ART[D.arte] ? dcSprite(D.arte, alto) : dcIcono(D.ic || '??', D.rar, alto, D.mini); }
// La intención de un rival: letra del tipo de jugada y su color.
const DC_INTENCION = {
  ataque: ['!', '#ff4b5c', 'Va a atacar'], defensa: ['◆', '#6fc4ff', 'Se va a defender'], cura: ['+', '#7be04a', 'Va a curar a los suyos'],
  refuerzo: ['+1', '#ffcb3d', 'Va a llamar a refuerzos'], spam: ['@', '#d43cff', 'Te va a mandar Spam'], fuerza: ['↑', '#ff9a3c', 'Se va a potenciar'], debil: ['↓', '#cdb9ea', 'Te va a debilitar'],
};
// El arte de la portada: CrazyBunny con unos becarios detrás.
function dcPortadaArte(cv) {
  const x = cv.getContext('2d'), r = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 300 * r; cv.height = 160 * r; cv.style.width = '300px'; cv.style.height = '160px'; x.scale(r, r);
  for (const [k, px, h] of [['becario', 60, 54], ['starbot', 238, 60], ['becario', 258, 50]]) drawVector(x, k, px, 150, h);
  drawVector(x, 'bunny', 150, 156, 118);
}

// ---------- iconos dibujados (nada de emojis): trazo grueso del color del contorno de la serie ----------
// Cada uno es el interior de un <svg viewBox="0 0 24 24">; dcSvg(nombre, clase) lo envuelve. Los colores van por currentColor y por la variable --ic.
const DC_SVG = {
  ataque: '<path d="M4 20l9-9M13 11l5-6 2 2-6 5zM4 20l-1-3 3 1z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 10l1 1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  defensa: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 7v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  cura: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  refuerzo: '<circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M3.5 19c0-3.5 2.5-5.5 5.5-5.5s5.5 2 5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M17 8v6M14 11h6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  spam: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  fuerza: '<path d="M12 19V6M6 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  debil: '<path d="M12 5v13M6 12l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  aturdido: '<path d="M6 8h6l-6 8h6M14 5h4l-4 5h4" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
  reunion: '<circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M2.5 19c0-3 2.3-5 5.5-5 1.6 0 3 .5 4 1.4M11 20c0-3.3 2.2-5.5 5-5.5s5 2.2 5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  elite: '<path d="M4 18h16M5 18l-1-9 5 3 3-6 3 6 5-3-1 9" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/>',
  jefe: '<rect x="4" y="5" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2.3"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/><path d="M12 2v3M8 20h8" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  correo: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  pausa: '<path d="M5 8h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M8 3.5c0 1.5 1.5 1.5 1.5 3M11.5 3.5c0 1.5 1.5 1.5 1.5 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  economato: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  mazo: '<rect x="4" y="6" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(-8 9.5 13.5)"/><rect x="10" y="4" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(8 15.5 11.5)"/>',
  nominas: '<rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M6 9.5h.01M18 14.5h.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  vida: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  caos: '<path d="M12 12m-1 0a1 1 0 1 0 2 0 3 3 0 1 0-6 0 5 5 0 1 0 10 0 7 7 0 1 0-14 0 9 9 0 1 0 18 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  reloj: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  info: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 11v5M12 8v.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  atras: '<path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  salto: '<path d="M5 18c2-6 5-9 7-9s5 3 7 9M12 9V4M9 6l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
  merienda: '<path d="M4 11h16l-1.5 8h-13zM7 11c0-3 2-5 5-5s5 2 5 5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
};
function dcSvg(nombre, cls) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'dc-svg' + (cls ? ' ' + cls : '')); s.innerHTML = DC_SVG[nombre] || ''; return s; }
// El icono de un tipo de cita de la agenda.
const DC_ICONO_NODO = { facil: 'reunion', normal: 'reunion', elite: 'elite', minijefe: 'elite', jefe: 'jefe', correo: 'correo', pausa: 'pausa', economato: 'economato' };

;
// Fans Of Decks · Fondos de cada tipo de cita, dibujados en canvas con el estilo de la serie (formas planas, contorno grueso), al aire de los escenarios de Rouflage:
// la sala de reuniones, la sala de dirección, el despacho del jefe, la cafetería, el almacén del Economato y el despacho del correo. dcPonFondo(seccion, tipo) lo coloca detrás.
// Se dibuja en un espacio de 540×960 y se escala al escenario; la mitad de abajo se oscurece para que las cartas se lean.
'use strict';
const DC_FONDOS = {};
const DCF_OL = '#20102c';
function dcfRect(c, x, y, w, h, fill, lw) { c.fillStyle = fill; c.fillRect(x, y, w, h); if (lw) { c.lineWidth = lw; c.strokeStyle = DCF_OL; c.strokeRect(x, y, w, h); } }
function dcfPoli(c, pts, fill, lw) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = DCF_OL; c.stroke(); } }
function dcfElipse(c, x, y, rx, ry, fill, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = DCF_OL; c.stroke(); } }
function dcfRaya(c, x1, y1, x2, y2, color, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }
// Pared y suelo con perspectiva: la línea del suelo a `h` y el zócalo. Devuelve nada; el resto se pinta encima.
function dcfSala(c, pared, suelo, zocalo, h) {
  dcfRect(c, 0, 0, 540, h, pared);
  dcfRect(c, 0, h, 540, 960 - h, suelo);
  dcfRect(c, 0, h - 14, 540, 14, zocalo, 3);
  // las tablas o baldosas del suelo en perspectiva
  c.strokeStyle = 'rgba(32,16,44,0.25)'; c.lineWidth = 2;
  for (let i = -3; i <= 9; i++) { c.beginPath(); c.moveTo(i * 90, h); c.lineTo(270 + (i * 90 - 270) * 2.4, 960); c.stroke(); }
  for (let k = 0; k < 6; k++) { const y = h + 18 * k * (k + 1) / 1.4; c.beginPath(); c.moveTo(0, y); c.lineTo(540, y); c.stroke(); }
}
function dcfVentana(c, x, y, w, h, noche) {
  dcfRect(c, x, y, w, h, noche ? '#1a1f4a' : '#9fd8ff', 5);
  if (noche) { for (let i = 0; i < 7; i++) { const bw = 14 + (i * 7) % 20, bh = 30 + (i * 23) % 60; dcfRect(c, x + 8 + i * (w - 20) / 7, y + h - bh - 6, bw, bh, '#2b2f66'); for (let j = 0; j < 3; j++) dcfRect(c, x + 11 + i * (w - 20) / 7, y + h - bh + 4 + j * 12, 4, 5, (i + j) % 3 ? '#ffe9a8' : '#2b2f66'); } }
  else { dcfElipse(c, x + w * 0.3, y + h * 0.35, 26, 12, '#fff'); dcfElipse(c, x + w * 0.72, y + h * 0.55, 32, 13, '#fff'); for (let i = 0; i < 5; i++) dcfRect(c, x + 6 + i * (w - 12) / 5, y + h - 30 - (i * 13) % 30, (w - 12) / 5 - 6, 40, '#6fa6cf'); }
  dcfRaya(c, x + w / 2, y, x + w / 2, y + h, DCF_OL, 4); dcfRaya(c, x, y + h / 2, x + w, y + h / 2, DCF_OL, 4);
}
function dcfPlanta(c, x, y, s) { dcfPoli(c, [[x - 14 * s, y], [x + 14 * s, y], [x + 10 * s, y + 26 * s], [x - 10 * s, y + 26 * s]], '#b8602a', 3); for (let i = -2; i <= 2; i++) dcfElipse(c, x + i * 9 * s, y - 14 * s - Math.abs(i) * 4 * s, 9 * s, 16 * s, i % 2 ? '#2f8a1c' : '#4caf2a', 3); }
function dcfSilla(c, x, y, s, color) { dcfRect(c, x - 16 * s, y - 40 * s, 32 * s, 30 * s, color, 3); dcfRect(c, x - 18 * s, y - 12 * s, 36 * s, 10 * s, color, 3); dcfRaya(c, x, y - 2 * s, x, y + 14 * s, DCF_OL, 4); dcfRaya(c, x - 14 * s, y + 16 * s, x + 14 * s, y + 16 * s, DCF_OL, 4); }
function dcfMesa(c, x, y, w, d, color, patas) {
  dcfPoli(c, [[x - w / 2 + 30, y - d], [x + w / 2 - 30, y - d], [x + w / 2, y], [x - w / 2, y]], color, 4);
  dcfRect(c, x - w / 2, y, w, 10, color, 3);
  if (patas) { dcfRect(c, x - w / 2 + 12, y + 10, 10, 50, '#5a3a22', 3); dcfRect(c, x + w / 2 - 22, y + 10, 10, 50, '#5a3a22', 3); }
}
// ---------- los escenarios ----------
const DC_ESCENAS = {
  // la sala de reuniones: pizarra blanca con garabatos, ventana, mesa larga y sillas
  sala(c) {
    dcfSala(c, '#8fa3c7', '#6d5a8a', '#4a3a6a', 430);
    dcfVentana(c, 330, 60, 170, 150, false);
    dcfRect(c, 40, 70, 230, 140, '#f3efe6', 5); dcfRect(c, 40, 200, 230, 12, '#c9c1b2', 3);
    for (let i = 0; i < 4; i++) dcfRaya(c, 60, 100 + i * 24, 60 + 80 + (i * 37) % 90, 100 + i * 24, ['#d43cff', '#ff7a1a', '#1d5fc9', '#2f8a1c'][i], 4);
    dcfPoli(c, [[190, 185], [215, 150], [235, 170], [255, 120]], 'rgba(0,0,0,0)', 0); c.strokeStyle = '#ff4b5c'; c.lineWidth = 4; c.stroke();
    dcfPlanta(c, 505, 400, 1.1);
    for (let i = 0; i < 4; i++) dcfSilla(c, 95 + i * 118, 395, 0.9, '#3b2a5a');
    dcfMesa(c, 270, 445, 440, 36, '#a86a3a', false);
  },
  // la sala de dirección: paneles de madera, retrato, alfombra roja y butacas
  elite(c) {
    dcfSala(c, '#6b3f2a', '#3a2a4a', '#2a1a2a', 430);
    for (let i = 0; i < 5; i++) dcfRect(c, 20 + i * 104, 40, 84, 340, '#7d4a30', 3);
    dcfRect(c, 200, 70, 140, 170, '#d9b24a', 6); dcfRect(c, 214, 84, 112, 142, '#1e1430', 3);
    dcfElipse(c, 270, 150, 26, 30, '#f2d3b0', 3); dcfRect(c, 236, 180, 68, 46, '#2a1a4a', 3); dcfRaya(c, 250, 120, 290, 120, DCF_OL, 5);
    dcfPoli(c, [[60, 440], [480, 440], [540, 700], [0, 700]], '#9c1c2a', 0); dcfPoli(c, [[80, 440], [460, 440], [510, 700], [30, 700]], '#b8232f', 0);
    for (let i = 0; i < 3; i++) dcfSilla(c, 140 + i * 130, 400, 1, '#5a1a1a');
    dcfMesa(c, 270, 445, 460, 40, '#4a2a16', false);
  },
  // el despacho del jefe: noche, ventanal, escritorio enorme, trofeo y lucecita roja
  jefe(c) {
    dcfSala(c, '#2b2340', '#1f1630', '#140c20', 430);
    dcfVentana(c, 60, 40, 420, 240, true);
    c.fillStyle = 'rgba(255,75,92,0.12)'; c.fillRect(0, 0, 540, 430);
    dcfMesa(c, 270, 450, 480, 50, '#3a2214', false);
    dcfRect(c, 80, 410, 60, 36, '#2a1a4a', 3); dcfRect(c, 86, 416, 48, 22, '#5aaeff', 2);   // un portátil encendido
    dcfRect(c, 400, 392, 18, 44, '#ffcb3d', 3); dcfElipse(c, 409, 388, 16, 12, '#ffcb3d', 3); dcfRect(c, 394, 436, 30, 8, '#8a6a12', 3);   // el trofeo
    dcfRect(c, 200, 418, 140, 22, '#e8dcc0', 3); dcfRaya(c, 215, 429, 325, 429, DCF_OL, 3);   // la placa con el nombre
    dcfElipse(c, 505, 60, 6, 6, '#ff4b5c', 0); c.fillStyle = 'rgba(255,75,92,0.35)'; c.beginPath(); c.arc(505, 60, 16, 0, Math.PI * 2); c.fill();
  },
  // la cafetería de oficina: mostrador, cafetera, taburetes, máquina de vending y una planta
  pausa(c) {
    dcfSala(c, '#e8c89a', '#c98a4a', '#8a4a1c', 430);
    for (let y = 60; y < 400; y += 40) for (let x = (y / 40) % 2 ? 0 : 30; x < 540; x += 60) dcfRect(c, x, y, 56, 36, y % 80 ? '#f0d6ad' : '#e3bf8d');
    dcfRect(c, 390, 120, 120, 300, '#d43cff', 5); dcfRect(c, 402, 134, 96, 180, '#2a1040', 3);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dcfRect(c, 410 + i * 30, 142 + j * 56, 22, 44, ['#ff7a1a', '#ffcb3d', '#7be04a', '#5aaeff'][(i + j) % 4], 2);
    dcfRect(c, 402, 326, 96, 30, '#3a2060', 3);
    dcfRect(c, 30, 330, 320, 110, '#5a3a22', 4); dcfRect(c, 20, 318, 340, 20, '#8a5a32', 4);
    dcfRect(c, 60, 250, 90, 70, '#3a3a4a', 4); dcfRect(c, 70, 262, 70, 24, '#5aaeff', 2); dcfRect(c, 88, 290, 34, 26, '#f3efe6', 3);   // la cafetera y su taza
    for (let i = 0; i < 4; i++) { dcfRect(c, 190 + i * 36, 296, 26, 22, ['#ff4b5c', '#7be04a', '#ffcb3d', '#f3a6ff'][i], 3); dcfRaya(c, 216 + i * 36, 300, 222 + i * 36, 312, DCF_OL, 3); }
    dcfPlanta(c, 370, 400, 0.9);
    for (let i = 0; i < 3; i++) { dcfElipse(c, 90 + i * 110, 466, 30, 10, '#ff7a1a', 3); dcfRaya(c, 90 + i * 110, 476, 90 + i * 110, 520, DCF_OL, 5); }
  },
  // el almacén de Lola: estanterías metálicas con cajas, etiquetas de precio y una bombilla
  economato(c) {
    dcfSala(c, '#6a6a7a', '#4a4a5a', '#2a2a3a', 430);
    dcfRaya(c, 270, 0, 270, 70, DCF_OL, 4); dcfElipse(c, 270, 90, 20, 24, '#ffe9a8', 4); c.fillStyle = 'rgba(255,233,168,0.12)'; c.beginPath(); c.arc(270, 90, 150, 0, Math.PI * 2); c.fill();
    for (const x of [30, 300]) {
      for (let j = 0; j < 3; j++) { dcfRect(c, x, 150 + j * 95, 210, 12, '#9aa0b4', 3); }
      dcfRect(c, x, 140, 10, 300, '#7a8094', 3); dcfRect(c, x + 200, 140, 10, 300, '#7a8094', 3);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const w = 46 + ((i + j * 3) % 3) * 10, h = 40 + ((i * 2 + j) % 3) * 12, bx = x + 16 + i * 62; dcfRect(c, bx, 150 + j * 95 - h, w, h, (i + j) % 2 ? '#c98a4a' : '#b8713a', 3); dcfRaya(c, bx + w / 2, 150 + j * 95 - h, bx + w / 2, 150 + j * 95, '#8a5a32', 4); if ((i + j) % 3 === 0) { dcfRect(c, bx + 6, 150 + j * 95 - h + 8, 22, 14, '#ffcb3d', 2); } }
    }
    dcfRect(c, 160, 350, 220, 90, '#8a5a32', 4); dcfRect(c, 150, 340, 240, 18, '#a86a3a', 4);
    dcfRect(c, 190, 300, 60, 40, '#3a3a4a', 3); dcfRect(c, 196, 306, 48, 20, '#7be04a', 2);   // la caja registradora
    dcfRect(c, 290, 310, 70, 30, '#f3efe6', 3); dcfRaya(c, 300, 325, 350, 325, '#ff4b5c', 4);   // el cartel de ofertas
  },
  // el despacho del correo: mesa con monitor y sobre, lámpara, pósits en la pared y el ficus
  correo(c) {
    dcfSala(c, '#a7b8c9', '#7a6a9a', '#4a3a6a', 430);
    dcfRect(c, 50, 50, 300, 200, '#d8cfbf', 5);
    const colores = ['#ffcb3d', '#f3a6ff', '#7be04a', '#5aaeff', '#ff7a1a'];
    for (let i = 0; i < 10; i++) { const x = 70 + (i % 5) * 54, y = 70 + Math.floor(i / 5) * 80; c.save(); c.translate(x + 20, y + 20); c.rotate(((i * 7) % 5 - 2) * 0.08); dcfRect(c, -20, -20, 40, 40, colores[i % 5], 2); dcfRaya(c, -12, -6, 12, -6, DCF_OL, 2); dcfRaya(c, -12, 4, 8, 4, DCF_OL, 2); c.restore(); }
    dcfVentana(c, 390, 60, 120, 140, false);
    dcfMesa(c, 270, 445, 440, 30, '#c9a070', false);
    dcfRect(c, 150, 300, 160, 110, '#2a2a3a', 5); dcfRect(c, 160, 310, 140, 90, '#1d5fc9', 2);
    dcfRect(c, 195, 330, 70, 50, '#f3efe6', 3); dcfPoli(c, [[195, 330], [230, 360], [265, 330]], '#f3efe6', 3);   // el sobre en pantalla
    dcfRect(c, 215, 410, 30, 20, '#2a2a3a', 3); dcfRect(c, 190, 428, 80, 10, '#2a2a3a', 3);
    dcfRaya(c, 420, 420, 420, 330, DCF_OL, 6); dcfPoli(c, [[380, 330], [460, 330], [440, 290], [400, 290]], '#ffcb3d', 4);   // la lámpara
    dcfPlanta(c, 60, 405, 1);
  },
};
// El lienzo de un escenario al tamaño del escenario, con la mitad de abajo oscurecida (caché por tipo y tamaño).
function dcFondo(tipo, w, h) {
  const id = tipo + ':' + w + 'x' + h;
  if (!DC_FONDOS[id]) {
    const r = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
    cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.className = 'dc-fondo';
    const c = cv.getContext('2d'); c.scale(r, r); c.scale(w / 540, h / 960);
    (DC_ESCENAS[tipo] || DC_ESCENAS.sala)(c);
    const g = c.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, 'rgba(18,10,30,0.35)'); g.addColorStop(0.42, 'rgba(18,10,30,0.45)'); g.addColorStop(0.62, 'rgba(18,10,30,0.88)'); g.addColorStop(1, 'rgba(18,10,30,0.97)');
    c.fillStyle = g; c.fillRect(0, 0, 540, 960);
    DC_FONDOS[id] = cv;
  }
  return DC_FONDOS[id];
}
// Pone el fondo `tipo` detrás de la sección (o lo quita si tipo es null). Los tramos de reunión se traducen a su sala.
const DC_FONDO_TRAMO = { facil: 'sala', normal: 'sala', elite: 'elite', minijefe: 'elite', jefe: 'jefe', pausa: 'pausa', economato: 'economato', correo: 'correo' };
function dcPonFondo(seccion, tipo) {
  const viejo = seccion.querySelector(':scope > .dc-fondo'); if (viejo) viejo.remove();
  if (!tipo) return;
  const st = document.getElementById('stage'), w = st.clientWidth || 540, h = st.clientHeight || 960;
  const cv = dcFondo(DC_FONDO_TRAMO[tipo] || tipo, w, h), n = document.createElement('canvas');
  n.width = cv.width; n.height = cv.height; n.className = 'dc-fondo' + (seccion.id === 'dc-combate' ? '' : ' dc-fondo-tenue'); n.getContext('2d').drawImage(cv, 0, 0);
  seccion.prepend(n);
}

;
// Fans Of Decks · Niveles de carta: Becario → Junior → Senior → CEO, que se suben de uno en uno. Todo tras el flag «decks-niveles» (en la web, cerrado: solo hay Becario y Junior, como siempre).
// · Una carta del mazo es { id, asc, niv, uid }: `niv` es el nivel (0 a 3) y `asc` sigue siendo «es Junior o más» (lo que miran los guardados y el código de antes). Sin `niv`, vale 1 si asc.
// · Las cifras de cada nivel salen de DC_CARTAS[id]: `asc` es lo que cambia en Junior (como siempre) y, si una carta lo quiere a mano, `nivs: [senior, ceo]` (cada uno con TODO lo que cambia sobre la carta base).
//   Si no lo trae, se deriva: cada cifra que sube en Junior sigue subiendo el mismo paso en cada nivel (el coste y las palabras clave solo cambian una vez, en Junior); si Junior solo cambia el coste o una palabra
//   clave, Senior y CEO suben un 20 % la cifra principal de la carta (daño, bloqueo, cura, fuerza…). Una carta que no puede subir más no sale en las listas de ascender (dcPuedeSubir).
// · Se enseña con dcNombre (+, ++, +++), la clase dc-niv-N de la carta y el nombre del nivel en el ascenso (dcVerAscenso, ascenso.js).
'use strict';
const DC_NIVELES = ['Becario', 'Junior', 'Senior', 'CEO'];
const DC_RAREZA_ORDEN = { basic: 0, common: 1, rare: 2, epic: 3, legendary: 4 };
const DC_CIFRA_PRINCIPAL = ['dano', 'bloqueo', 'cura', 'fuerza', 'fuerzaTurno', 'roba'];   // la que sube Senior/CEO si Junior solo cambia coste o palabras clave
// El nivel más alto que se puede tener ahora (3 con el flag abierto; 1 sin él).
function dcMaxNivel() { return NUCLEO.flag('decks-niveles', 'Cartas con 4 niveles: Becario, Junior, Senior y CEO', false) ? 3 : 1; }
// El nivel de una carta (nunca por encima de lo que permite el flag, por si un guardado de la alfa llega a la web).
function dcNiv(c) { return Math.min(c.niv !== undefined ? c.niv : c.asc ? 1 : 0, dcMaxNivel()); }
function dcNombreNivel(n) { return tr(DC_NIVELES[n] || DC_NIVELES[0]); }
// Lo que cambia sobre la carta base en el nivel n (1 a 3): un objeto como el `asc` de siempre.
function dcDelta(id, n) {
  const D = DC_CARTAS[id], A = D.asc; if (!A || n < 1) return {};
  if (n === 1) return A;
  const a_mano = D.nivs && D.nivs[n - 2]; if (a_mano) return Object.assign({}, A, a_mano);
  const out = Object.assign({}, A); let sube = false;
  for (const k in A) if (k !== 'coste' && typeof A[k] === 'number' && typeof D.fx[k] === 'number') { out[k] = D.fx[k] + (A[k] - D.fx[k]) * n; sube = true; }   // el mismo paso en cada nivel
  if (!sube) { const k = DC_CIFRA_PRINCIPAL.find(x => typeof D.fx[x] === 'number'); if (k) out[k] = D.fx[k] + Math.max(1, Math.round(D.fx[k] * 0.2)) * (n - 1); }
  return out;
}
// ¿Puede subir esta carta un nivel? Tiene que existir su ascenso, quedar nivel por encima y que el siguiente nivel cambie algo.
function dcPuedeSubir(c) {
  const n = dcNiv(c); if (!DC_CARTAS[c.id].asc || n >= dcMaxNivel()) return false;
  const delta = (id, m) => Object.assign({}, DC_CARTAS[id].fx, dcDelta(id, m)), a = delta(c.id, n), b = delta(c.id, n + 1);
  return Object.keys(Object.assign({}, a, b)).some(k => a[k] !== b[k]);
}
function dcSube(c) { c.niv = dcNiv(c) + 1; c.asc = true; }
function dcBaja(c) { c.niv = Math.max(0, dcNiv(c) - 1); c.asc = c.niv >= 1; }
// Una carta que se ofrece como recompensa: desde el segundo capítulo, la mitad llegan ya como Junior.
function dcNivelOferta(id) { return dcMaxNivel() > 1 && dcActo().cap >= 1 && DC_CARTAS[id].asc && Math.random() < 0.5 ? 1 : 0; }
// El evento «La rueda de ascensos»: tres cartas al azar suben un nivel y la de mayor rareza baja uno (al azar entre las de esa rareza). La bajada se mira ANTES de subir, para no deshacer una subida.
function dcSubeTresBajaUna() {
  const r = DCP.run, bajables = r.mazo.filter(c => dcNiv(c) > 0); let baja = null;
  if (bajables.length) { const rz = c => DC_RAREZA_ORDEN[DC_CARTAS[c.id].rar] || 0, top = Math.max(...bajables.map(rz)); baja = pick(bajables.filter(c => rz(c) === top)); dcBaja(baja); }
  const suben = shuffle(r.mazo.filter(c => c !== baja && dcPuedeSubir(c))).slice(0, 3); suben.forEach(dcSube);
  return { suben, baja };
}

;
// Fans Of Decks · La partida: estado, agenda del día (el mapa: cada hora, varias citas), guardado por cita y las operaciones sobre el mazo.
// DCP.run es la partida en curso (null si no hay); DCP.meta, lo que persiste entre partidas. Se guarda en este navegador y, con cuenta, en la nube (CUENTA.cambio).
'use strict';
const DCP = { equipo: null, run: null, meta: { partidas: 0, victorias: 0 }, uid: 1 };
// Los títulos con que Microblizz disfraza cada cita (la agenda de cada día se genera en campana.js).
const DC_TITULOS = {
  facil: ['Daily de los becarios', 'Sincronización de equipo', 'Onboarding express', 'Revisión de tickets'],
  normal: ['Revisión de objetivos', 'Comité de producto', 'Retrospectiva obligatoria', 'Alineamiento trimestral', 'Taller de sinergias'],
  elite: ['Comité de dirección', 'Auditoría de RR. HH.'],
  minijefe: ['Evaluación de desempeño'],
  jefe: ['Evaluación de desempeño'],
  correo: ['Bandeja de entrada', 'Correo sin leer', 'Aviso de la empresa'],
  pausa: ['Pausa para el café', 'Hueco en la agenda'],
  economato: ['Economato de Lola'],
};
const DC_SALAS = ['Sala Becario', 'Sala Sinergia', 'Sala Hoja de Cálculo', 'Sala Ping-Pong', 'Despacho 3B', 'Pecera', 'Sala Alineamiento', 'Cafetería', 'Almacén', 'Última planta'];

function dcGuarda() {
  try { localStorage.setItem(AJUSTES.guardado, JSON.stringify({ run: DCP.equipo ? DCP.equipo.solo : DCP.run, meta: DCP.meta, uid: DCP.uid })); } catch (e) { /* sin almacenamiento: la partida dura lo que la pestaña */ }
  if (typeof CUENTA !== 'undefined' && CUENTA.cambio) CUENTA.cambio();
}
function dcCarga() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(AJUSTES.guardado) || 'null'); } catch (e) { d = null; }
  if (d) { DCP.run = d.run && d.run.dia !== undefined ? d.run : null;   // una partida de antes de la campaña (sin días) se descarta
    DCP.meta = Object.assign(DCP.meta, d.meta || {}); DCP.uid = d.uid || 1; }
}
// Una copia de carta para el mazo: { id, asc, niv, uid }. El segundo valor es el nivel (0 a 3; true vale 1, el de antes). Los niveles están en niveles.js.
function dcCarta(id, nivel) { const n = typeof nivel === 'number' ? nivel : nivel ? 1 : 0; return { id, asc: n >= 1, niv: n, uid: DCP.uid++ }; }
// Las cifras de una carta tal como está (ascendida o no).
function dcFx(carta) {
  const D = DC_CARTAS[carta.id], niv = dcNiv(carta), fx = niv ? Object.assign({}, D.fx, dcDelta(carta.id, niv)) : D.fx; if (!carta.mitad) return fx;
  const m = Object.assign({}, fx); for (const k of ['dano', 'bloqueo', 'cura', 'fuerza', 'fuerzaTurno']) if (m[k]) m[k] = Math.max(1, Math.ceil(m[k] / 2)); return m;   // la copia «2» de la Secuela
}
function dcCoste(carta) { const D = DC_CARTAS[carta.id], niv = dcNiv(carta), d = niv ? dcDelta(carta.id, niv) : null; return d && d.coste !== undefined ? d.coste : D.coste; }
function dcNombre(carta) { return tr(DC_CARTAS[carta.id].nombre) + '+'.repeat(dcNiv(carta)) + (carta.mitad ? ' 2' : ''); }
// Las palabras clave de una carta según sus cifras (se añaden al final del texto).
const DC_PALABRAS = [['despedida', 'Despedida.'], ['indefinido', 'Contrato indefinido.'], ['madrugador', 'Madrugador.']];
function dcPalabras(fx) { return DC_PALABRAS.filter(([k]) => fx[k]).map(([, t]) => tr(t)); }
// `rabia`: lo que la Fuerza suma ahora al daño de la carta; sale como «4(+x)».
function dcTextoCarta(carta, rabia) { let fx = dcFx(carta); const p = dcPalabras(fx); if (rabia && fx.dano && !fx.protocolo) fx = Object.assign({}, fx, { dano: fx.dano + '(+' + rabia + ')' }); return tr(DC_CARTAS[carta.id].texto, fx) + (p.length ? ' ' + p.join(' ') : ''); }
// El mismo texto en HTML, con las cifras y palabras de `resalta` marcadas (para enseñar un ascenso).
function dcTextoCartaHTML(carta, resalta) {
  const fx = dcFx(carta), esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let t = esc(tr(DC_CARTAS[carta.id].texto)).replace(/\{(\w+)\}/g, (m, k) => k in fx ? (resalta.has(k) ? '<b class="dc-cambio">' + esc(String(fx[k])) + '</b>' : esc(String(fx[k]))) : m);
  for (const [k, p] of DC_PALABRAS) if (fx[k]) t += ' ' + (resalta.has(k) ? '<b class="dc-cambio">' + esc(tr(p)) + '</b>' : esc(tr(p))); else if (resalta.has(k)) t += ' <s class="dc-cambio-fuera">' + esc(tr(p)) + '</s>';
  return t;
}
// Lo que cambia al subir una carta un nivel: [{ k, antes, despues }] (coste incluido; una palabra clave que aparece o desaparece lleva antes/despues booleanos).
function dcCambiosAscenso(carta) {
  const D = DC_CARTAS[carta.id]; if (!D.asc) return [];
  const n = dcNiv(carta), mk = m => ({ id: carta.id, asc: m >= 1, niv: m }), a = mk(n), b = mk(n + 1), fa = dcFx(a), fb = dcFx(b), out = [];
  if (dcCoste(a) !== dcCoste(b)) out.push({ k: 'coste', antes: dcCoste(a), despues: dcCoste(b) });
  for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) if (fa[k] !== fb[k]) out.push({ k, antes: fa[k], despues: fb[k] });
  return out;
}
function dcObjeto(clave) { return DCP.run && DCP.run.objetos.includes(clave) ? DC_OBJETOS[clave] : null; }
// Si una ventaja fiscal está desbloqueada por lo jugado hasta ahora (las de la partida, sumadas, las da dcVentaja() de ventajas.js).
function dcVentajaAbierta(k) { const h = DC_VENTAJAS[k].hito; if (!h) return true; if (h.paroSuma || h.paroLider || h.logro) return dcHitoCumplido(h);   // logros.js
  for (const q in h) if ((DCP.meta[q] || 0) < h[q]) return false; return true; }
function dcTextoHito(k) { const h = DC_VENTAJAS[k].hito; if (!h) return ''; if (h.paroSuma || h.paroLider || h.logro) return dcHitoTexto(h); if (h.reuniones) return tr('Gana {n} reuniones', { n: h.reuniones }); if (h.victorias) return tr(h.victorias === 1 ? 'Gana una partida' : 'Gana {n} partidas', { n: h.victorias }); return tr(h.partidas === 1 ? 'Juega una partida' : 'Juega {n} partidas', { n: h.partidas }); }

// ---------- la agenda (la del día la genera campana.js) ----------
// La cita elegida en una hora ya pasada (o la actual); -1 si todavía no se ha ido a ninguna.
function dcElegidoEn(p) { const m = DCP.run.mapa; if (p > m.piso) return -1; if (p === m.piso) return m.nodo; return m.elegidos && m.elegidos[p] !== undefined ? m.elegidos[p] : -1; }
function dcNodoActual() { const m = DCP.run.mapa; return m.piso >= 0 ? m.pisos[m.piso][m.nodo] : null; }
// A qué citas se puede ir ahora: a cualquiera de la hora siguiente (cada hora se elige una reunión de la agenda).
function dcNodosPosibles() { const m = DCP.run.mapa, p = m.piso + 1; return p < m.pisos.length ? m.pisos[p].map((n, i) => [p, i]) : []; }
function dcTituloNodo(n) { if (n.cita) return tr(n.cita); const T = dcTitulosCap()[n.tipo]; return tr(T[(n.titulo || 0) % T.length]); }

// ---------- partida nueva ----------
function dcNuevaPartida(lider, ventaja, paro) {
  if (DCP.run) dcTelFin(DCP.run, 'abandonada');   // la que había sin acabar se da por abandonada
  const L = DC_LIDERES[lider], vs = (Array.isArray(ventaja) ? ventaja : ventaja ? [ventaja] : []).filter(k => DC_VENTAJAS[k]);   // una clave o varias (con los huecos del paro)
  DCP.run = { lider, ventaja: vs[0] || null, ventajas: vs, hp: L.hp, hpMax: L.hp, nominas: 30, mazo: DC_MAZOS[lider].map(id => dcCarta(id)), objetos: [], meriendas: [], mapa: null, acto: 0, dia: 0,
    paro: paro || 0, quitarUsado: false, quitarPrecio: 60, rango: 0, stats: { reuniones: 0, turnos: 0, nodos: 0, dias: 0 }, pendiente: null, empezada: Date.now() };
  const V = dcVentaja(); if (V && V.vidaMax) DCP.run.hp = DCP.run.hpMax = L.hp + V.vidaMax; dcVentajaPartida(DCP.run);
  DCP.meta.partidas++; dcTelEmpieza(DCP.run);
  dcEmpiezaDia();
}
// Ir a un nodo: lo apunta como pendiente de resolver y guarda (si se recarga, se vuelve a ese nodo).
function dcIrA(piso, nodo) { const m = DCP.run.mapa; m.piso = piso; m.nodo = nodo; m.elegidos = m.elegidos || []; m.elegidos[piso] = nodo; DCP.run.pendiente = m.pisos[piso][nodo].tipo; DCP.run.stats.nodos++; dcGuarda(); }
function dcNodoResuelto() { if (DCP.run) { if (DCP.run.pendiente) dcTelNodo(DCP.run, DCP.run.pendiente); DCP.run.pendiente = null; dcGuarda(); } }
function dcFinPartida(victoria) { dcTelFin(DCP.run, victoria ? 'victoria' : 'derrota'); let abre = false, lider = null; if (victoria) { DCP.meta.victorias++; abre = dcParoGana(); if (dcParo() === 0) lider = dcAbreLider(); } DCP.meta.ultima = { victoria, paro: dcParo(), abre, lider, cap: dcActo().cap, dias: DCP.run.stats.dias, nodos: DCP.run.stats.nodos, reuniones: DCP.run.stats.reuniones, turnos: DCP.run.stats.turnos, min: Math.round((Date.now() - DCP.run.empezada) / 60000) }; DCP.run = null; dcGuarda(); }

// ---------- ofertas y azar ----------
function dcRarezaAlAzar(pesos) { let t = 0; for (const k in pesos) t += pesos[k]; let r = Math.random() * t; for (const k in pesos) { r -= pesos[k]; if (r < 0) return k; } return 'basic'; }
// Una oferta de empleo: n cartas distintas del pool, según la rareza.
function dcOferta(n) {
  const out = [], pool = dcPool();
  while (out.length < n && pool.length) {
    const rar = dcRarezaAlAzar(DC_PESOS_RAREZA), cands = pool.filter(k => DC_CARTAS[k].rar === rar), k = cands.length ? pick(cands) : pick(pool);
    pool.splice(pool.indexOf(k), 1); out.push(k);
  }
  return out;
}
function dcCartaRara() { return pick(dcPool().filter(k => ['rare', 'epic'].includes(DC_CARTAS[k].rar))); }
function dcObjetoAlAzar() { const l = DC_OBJETOS_POOL.filter(k => !DCP.run.objetos.includes(k)); return l.length ? pick(l) : null; }
function dcVida(n) { const r = DCP.run; r.hp = clamp(r.hp + n, 0, r.hpMax); }
function dcPrecioCarta(id) { return { basic: 40, common: 55, rare: 80, epic: 110, legendary: 150 }[DC_CARTAS[id].rar] || 50; }

;
// Fans Of Decks · Telemetría anónima de partida: cada reunión, café o Economato que se resuelve y cómo acaba la partida (victoria, derrota o abandonada), con un UUID al azar por partida.
// El cuándo y el cómo se manda lo lleva core (core/js/sistema/telemetria.js: grifo «decks-telemetria», el interruptor «Datos de partida anónimos» de Opciones y la cuenta); aquí solo se arma lo de Decks.
// Servidor: servidor/68-decks-telemetria.sql. Los ganchos están en partida.js: dcNuevaPartida, dcNodoResuelto y dcFinPartida.
'use strict';
TELEMETRIA.configurar({ rpc: 'enviar_decks', grifo: 'decks-telemetria', abiertoSinFila: false, descripcion: 'Mandar el progreso anónimo de cada partida de Decks para equilibrar el juego' });
const dcTelResumen = (estado, r) => ({
  version: String(NUCLEO.version || '').slice(0, 24), alfa: !!NUCLEO.alfa, lider: r.lider, ventaja: r.ventaja || '', paro: r.paro || 0, estado, cap: dcActo().cap,
  reuniones: r.stats.reuniones, turnos: r.stats.turnos, minutos: Math.round((Date.now() - r.empezada) / 60000), mazo: r.mazo.length, ascendidas: r.mazo.filter(c => c.asc).length,
});
function dcTelEmpieza(r) { r.tel = { id: TELEMETRIA.nueva(), n: 0 }; TELEMETRIA.estado(r.tel.id, dcTelResumen('en curso', r)); }
// un nodo resuelto (reunión, pausa, Economato, correo…): el tipo es el del mapa; las cifras, las de ahora
function dcTelNodo(r, tipo) {
  if (!r || !r.tel) return;
  TELEMETRIA.evento(r.tel.id, { n: r.tel.n++, tipo: String(tipo || 'nodo').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16) || 'nodo', cap: dcActo().cap, dia: r.dia, hp: Math.round(r.hp), hpmax: r.hpMax, mazo: r.mazo.length,
    asc: r.mazo.filter(c => c.asc).length, nominas: r.nominas, turnos: r.stats.turnos, reuniones: r.stats.reuniones });
  TELEMETRIA.estado(r.tel.id, dcTelResumen('en curso', r));
}
function dcTelFin(r, estado) { if (r && r.tel) TELEMETRIA.estado(r.tel.id, dcTelResumen(estado, r), true); }

;
// Fans Of Decks · Niveles de paro, por líder: tras superar la campaña en normal se abre el paro +1 con ese líder, y cada victoria en su nivel más alto abre el siguiente.
// Cada nivel sube la vida de los rivales un 8 % y, cada tres niveles, les da 1 de Fuerza al entrar; cuesta cada vez más mantener el puesto.
// Premios (Arkioner, 24-10-2026): los niveles superados sumando todos los líderes abren ventajas genéricas (ventajas.js) y los de cada líder, las suyas (logros.js).
// Los huecos de ventajas siguen a Fibonacci con el paro de ese líder: al ganar el +2 se llevan 2, al ganar el +4, 3, el +7, 4 y el +12, 5.
// DCP.run.paro es el nivel de la partida (0 = normal); DCP.meta.paro[líder], el más alto abierto con ese líder; DCP.meta.paroTope, el más alto con cualquiera.
'use strict';
const DC_PARO_MAX = 15, DC_PARO_VIDA = 0.08, DC_PARO_HUECOS = [3, 5, 8, 13], DC_PARO_NOMBRES = ['Plantilla ajustada', 'Reestructuración', 'Despidos objetivos', 'ERE encubierto', 'Austeridad creativa', 'Auditoría externa', 'Fusión hostil', 'Consultora de recortes', 'Dividendos primero', 'Cierre patronal'];
function dcParo() { return DCP.run && DCP.run.paro ? DCP.run.paro : 0; }
function dcParoNombre(n) { return n ? tr('Paro +{n}', { n }) + ' · ' + tr(DC_PARO_NOMBRES[(n - 1) % DC_PARO_NOMBRES.length]) : tr('Normal'); }
// El paro abierto de cada líder. Las partidas de antes guardaban uno solo (meta.paroMax): pasa a CrazyBunny, el único líder que había.
function dcParoTabla() {
  const M = DCP.meta;
  if (!M.paro) { M.paro = {}; if (M.paroMax) M.paro.bunny = M.paroMax; }
  if (M.paroMax) { M.paro.bunny = Math.max(M.paro.bunny || 0, M.paroMax); delete M.paroMax; }
  M.paroTope = Math.max(0, ...Object.values(M.paro));
  return M.paro;
}
// Los niveles de paro superados, sumando todos los líderes (abren las ventajas genéricas).
function dcParoSuma() { return Object.values(dcParoTabla()).reduce((a, n) => a + n, 0); }
function dcParoAbierto(lider) { return dcParoTabla()[lider] || 0; }
// Cuántas ventajas fiscales se llevan a la vez con ese líder: 1, y una más al abrir el paro +3, +5, +8 y +13.
function dcHuecosVentaja(lider) { const n = dcParoAbierto(lider); return 1 + DC_PARO_HUECOS.filter(h => n >= h).length; }
function dcSiguienteHueco(lider) { const n = dcParoAbierto(lider); return DC_PARO_HUECOS.find(h => n < h) || 0; }
// Lo que el nivel les hace a los rivales: más vida y, de cada tres niveles, 1 de Fuerza.
function dcParoVida(n) { return Math.round(DC_PARO_VIDA * 100 * n); }
function dcParoFuerza(n) { return Math.ceil(n / 3); }
function dcParoEscala(r) {
  const n = dcParo(); if (!n) return r;
  r.hp = r.hpMax = Math.round(r.hp * (1 + DC_PARO_VIDA * n)); r.fuerza = dcParoFuerza(n);
  return r;
}
// Al ganar la partida: ganar en el nivel más alto abierto con ese líder abre el siguiente. Devuelve el nivel abierto (o 0).
function dcParoGana() {
  dcLogrosPartida();   // logros.js
  const T = dcParoTabla(), k = DCP.run.lider, n = dcParo();
  if (n < (T[k] || 0) || n >= DC_PARO_MAX) return 0;
  T[k] = n + 1; DCP.meta.paroTope = Math.max(DCP.meta.paroTope || 0, n + 1); return n + 1;
}
// Elegir el nivel con el líder ya elegido: normal y los paros abiertos (el más alto arriba), y el siguiente, cerrado, con lo que pide.
function dcEligeParo(lider, alElegir, volver) {
  const tope = dcParoAbierto(lider), s = dcPanel(tr('Nivel de paro'));
  s.append(dcEl('p', 'dc-nota', tr('Cada nivel de paro hace a los rivales más duros: cada vez cuesta más mantener el puesto. Ganando en el más alto se abre el siguiente, y los niveles superados abren ventajas fiscales nuevas.')));
  const huecos = dcHuecosVentaja(lider), sig = dcSiguienteHueco(lider);
  s.append(dcEl('p', 'dc-nota', tr(huecos === 1 ? 'Con este líder llevas 1 ventaja fiscal.' : 'Con este líder llevas {n} ventajas fiscales a la vez.', { n: huecos }) + (sig ? ' ' + tr('Al abrir el paro +{n}, una más.', { n: sig }) : '')));
  const opcion = (n, abierto) => {
    const b = dcEl('button', 'dc-opcion dc-ventaja dc-nivel-paro' + (abierto ? '' : ' dc-cerrada')); b.dataset.paro = n;
    b.append(dcEl('b', '', dcParoNombre(n)), dcEl('small', 'dc-riesgo', abierto ? (n === tope ? tr('El más alto') : tr('Superado')) : tr('Se abre: gana el {n} con este líder', { n: n > 1 ? tr('paro +{n}', { n: n - 1 }) : tr('modo normal') })));
    b.append(dcEl('span', '', n ? tr('Rivales con {v} % más de vida y {f} de Fuerza al entrar.', { v: dcParoVida(n), f: dcParoFuerza(n) }) : tr('La campaña de siempre.')));
    b.disabled = !abierto; b.onclick = () => { play('select'); alElegir(n); }; return b;
  };
  if (tope < DC_PARO_MAX) s.append(opcion(tope + 1, false));
  for (let n = tope; n >= 0; n--) s.append(opcion(n, true));
  if (volver) { const v = dcEl('button', 'btn-ghost ol', tr('VOLVER')); v.onclick = () => { play('select'); volver(); }; s.append(v); }
}

;
// Fans Of Decks · Ventajas fiscales de la partida: las genéricas que da el paro y la pantalla de elegirlas. Las de siempre están en datos-objetos.js.
// Con los niveles de paro se llevan varias a la vez (huecos en paro.js); dcVentaja() las devuelve sumadas en un solo objeto, así cada efecto se lee igual que con una.
// Efectos: nominas (por reunión ganada), vidaMax, caosInicial, descuento, carga, manoInicial, y los nuevos: bloqueoInicial y fuerzaInicial (al empezar cada reunión),
// curaReunion (tras ganar una reunión), nominasIniciales, objetoInicial y meriendasIniciales (al empezar la partida).
'use strict';
// Las genéricas del paro (hito paroSuma: se abren sumando los niveles de paro superados con todos los líderes). Las de cada líder están en logros.js.
Object.assign(DC_VENTAJAS, {
  ticket: { nombre: 'Ticket restaurante', texto: 'Te curas 3 tras cada reunión ganada.', hito: { paroSuma: 1 }, curaReunion: 3 },
  teletrabajo: { nombre: 'Teletrabajo', texto: 'Empiezas cada reunión con 4 de bloqueo.', hito: { paroSuma: 2 }, bloqueoInicial: 4 },
  dietas: { nombre: 'Dietas de viaje', texto: 'Empiezas la partida con 60 de bonus.', hito: { paroSuma: 3 }, nominasIniciales: 60 },
  formacion: { nombre: 'Formación bonificada', texto: 'La habilidad de tu líder se carga con 1 de CAOS menos.', hito: { paroSuma: 5 }, carga: 1 },
  seguroVida: { nombre: 'Seguro de vida', texto: '+15 de vida máxima.', hito: { paroSuma: 7 }, vidaMax: 15 },
  gimnasio: { nombre: 'Gimnasio de empresa', texto: 'Empiezas cada reunión con 1 de Fuerza.', hito: { paroSuma: 10 }, fuerzaInicial: 1 },
  coche: { nombre: 'Coche de empresa', texto: 'Empiezas la partida con un objeto al azar.', hito: { paroSuma: 13 }, objetoInicial: 1 },
  cesta: { nombre: 'Cesta de Navidad', texto: 'Empiezas la partida con una Bebida energética XXL y un Botiquín de oficina.', hito: { paroSuma: 17 }, meriendasIniciales: ['energetica', 'botiquin'] },
  stock: { nombre: 'Stock options', texto: '+10 de bonus por cada reunión ganada.', hito: { paroSuma: 21 }, nominas: 10 },
  intensiva: { nombre: 'Jornada intensiva', texto: 'Robas 2 cartas más en el primer turno de cada reunión.', hito: { paroSuma: 26 }, manoInicial: 2 },
  despacho: { nombre: 'Despacho propio', texto: 'Empiezas cada reunión con 8 de bloqueo.', hito: { paroSuma: 32 }, bloqueoInicial: 8 },
  direccion: { nombre: 'Dirección por objetivos', texto: 'Empiezas cada reunión con 1 CAOS extra.', hito: { paroSuma: 40 }, caosInicial: 1 },
  blindado: { nombre: 'Contrato blindado', texto: '+25 de vida máxima.', hito: { paroSuma: 50 }, vidaMax: 25 },
  retencion: { nombre: 'Bonus de retención', texto: 'Te curas 6 tras cada reunión ganada.', hito: { paroSuma: 65 }, curaReunion: 6 },
  paracaidas: { nombre: 'Paracaídas dorado', texto: 'Empiezas cada reunión con 2 de Fuerza.', hito: { paroSuma: 80 }, fuerzaInicial: 2 },
});
// Las de la partida (claves) y todas sumadas (o null).
function dcVentajasPartida() { const r = DCP.run; if (!r) return []; return (r.ventajas || (r.ventaja ? [r.ventaja] : [])).filter(k => DC_VENTAJAS[k]); }
function dcVentaja() {
  const L = dcVentajasPartida(); if (!L.length) return null;
  const S = { nombre: DC_VENTAJAS[L[0]].nombre, texto: DC_VENTAJAS[L[0]].texto };
  for (const k of L) for (const [c, v] of Object.entries(DC_VENTAJAS[k])) {
    if (typeof v === 'number') S[c] = (S[c] || 0) + v; else if (Array.isArray(v)) S[c] = (S[c] || []).concat(v);
  }
  return S;
}
// Ganchos: al empezar la partida, al empezar cada reunión y al ganarla.
function dcVentajaPartida(r) {
  const V = dcVentaja(); if (!V) return;
  if (V.nominasIniciales) r.nominas += V.nominasIniciales;
  for (let i = 0; i < (V.objetoInicial || 0); i++) { const o = dcObjetoAlAzar(); if (o) r.objetos.push(o); }
  for (const m of V.meriendasIniciales || []) if (r.meriendas.length < 2) r.meriendas.push(m);
}
function dcVentajaReunion(C) { C.hpInicio = DCP.run.hp; const V = dcVentaja(); if (!V) return; if (V.bloqueoInicial) C.bloqueo += V.bloqueoInicial; if (V.fuerzaInicial) C.fuerza += V.fuerzaInicial; }
function dcVentajaTrasReunion() { const V = dcVentaja(); if (V && V.curaReunion) dcVida(V.curaReunion); }
// Las fichas de las ventajas de la partida (en la agenda).
function dcFichasVentaja() {
  return dcVentajasPartida().map(k => { const V = DC_VENTAJAS[k], o = dcEl('span', 'dc-chip dc-chip-ventaja', tr(V.nombre)); o.title = tr(V.texto); o.onclick = () => toast(tr(V.texto)); return o; });
}
// ---------- elegir las ventajas al empezar ----------
// Con un hueco, un toque la elige (como siempre). Con varios, se marcan hasta llenar los huecos y se pulsa EMPEZAR.
function dcEligeVentaja(lider, alElegir, volver) {
  const huecos = dcHuecosVentaja(lider), elegidas = [], s = dcPanel(tr(huecos > 1 ? 'Ventajas fiscales' : 'Ventaja fiscal'));
  s.append(dcEl('p', 'dc-nota', tr(huecos > 1 ? 'Elige hasta {n} ventajas para toda la partida. Los niveles de paro y los logros de cada líder abren más.' : 'Elige una ventaja para toda la partida. Jugando se desbloquean las demás.', { n: huecos })));
  const cuenta = dcEl('p', 'dc-nota dc-ventajas-cuenta'), ok = dcEl('button', 'btn-big ol', tr('EMPEZAR'));
  const pinta = () => { cuenta.textContent = tr('Elegidas: {a} de {b}', { a: elegidas.length, b: huecos }); s.querySelectorAll('.dc-ventaja[data-ventaja]').forEach(b => { const k = b.dataset.ventaja; b.classList.toggle('dc-elegida', elegidas.includes(k)); if (dcVentajaAbierta(k)) b.disabled = !elegidas.includes(k) && elegidas.length >= huecos; }); };
  if (huecos > 1) s.append(cuenta);
  const sigSuma = Math.min(Infinity, ...Object.values(DC_VENTAJAS).filter(V => V.hito && V.hito.paroSuma && !dcHitoCumplido(V.hito)).map(V => V.hito.paroSuma));
  for (const k in DC_VENTAJAS) {
    const H = DC_VENTAJAS[k].hito || {};
    if (DC_VENTAJAS[k].lider && DC_VENTAJAS[k].lider !== lider) continue;   // las de otro líder no salen
    if (H.paroSuma && H.paroSuma > sigSuma) continue;   // de las genéricas del paro, solo se enseña la siguiente cerrada
    const V = DC_VENTAJAS[k], abierta = dcVentajaAbierta(k), b = dcEl('button', 'dc-opcion dc-ventaja' + (huecos > 1 ? ' dc-varias' : '') + (abierta ? '' : ' dc-cerrada')); b.dataset.ventaja = k;
    b.append(dcEl('b', '', tr(V.nombre)), dcEl('small', 'dc-riesgo', abierta ? tr('Desbloqueada') : tr('Se desbloquea: {h}', { h: dcTextoHito(k) })), dcEl('span', '', tr(V.texto)));
    b.disabled = !abierta;
    b.onclick = () => {
      if (huecos === 1) { play('levelup'); return alElegir([k]); }
      play('select'); const i = elegidas.indexOf(k); if (i >= 0) elegidas.splice(i, 1); else if (elegidas.length < huecos) elegidas.push(k); pinta();
    };
    s.append(b);
  }
  if (huecos > 1) { ok.onclick = () => { play('levelup'); alElegir(elegidas.slice()); }; s.append(ok); pinta(); }
  else { const n = dcEl('button', 'btn-ghost ol', tr('SIN VENTAJA')); n.onclick = () => alElegir([]); s.append(n); }
  if (volver) { const v = dcEl('button', 'btn-ghost ol', tr('VOLVER')); v.onclick = () => { play('select'); volver(); }; s.append(v); }
}

;
// Fans Of Decks · Logros por líder y ventajas fiscales propias de cada líder (idea de Arkioner, 24-10-2026).
// Cada líder tiene 4 ventajas solo suyas: 2 se abren superando sus niveles de paro (hito paroLider) y 2 con sus logros (hito logro), uno de su facción y otro de veteranía.
// Los logros se miran al ganar una reunión (dcLogrosReunion, desde combate.js) y al ganar la partida (dcLogrosPartida, desde paro.js). DCP.meta.logros = { id: 1 }, DCP.meta.ganadas = { líder: n }.
'use strict';
const DC_VETERANO = 25;   // reuniones ganadas con un líder para su logro de veteranía
const DC_LOGROS = {
  'bunny-racha': { lider: 'bunny', nombre: 'Racha salvaje', texto: 'Remata una reunión con una racha de +5.', cumple: C => Math.max(0, ...Object.values(C.tiposTurno)) >= 5 },
  'directora-llena': { lider: 'directora', nombre: 'Lleno absoluto', texto: 'Gana una reunión a la que llegaron 5 rivales.', cumple: C => C.rivales.length >= 5 },
  'twitch-rapido': { lider: 'twitchking', nombre: 'Speedrun', texto: 'Gana una reunión en 2 turnos o menos.', cumple: C => C.turno <= 2 },
  'epic-nivel5': { lider: 'epicchampion', nombre: 'Nivel máximo', texto: 'Gana una reunión después de llegar al nivel 5.', cumple: C => (C.nivel || 0) >= 5 },
  'necro-vida': { lider: 'necrolord', nombre: 'Al borde de la tumba', texto: 'Gana una reunión con 10 de vida o menos.', cumple: () => DCP.run.hp <= 10 },
  'gamer-comunidad': { lider: 'progamer', nombre: 'Toda la comunidad', texto: 'Remata una reunión en un turno con 5 tipos de carta distintos.', cumple: C => Object.keys(C.tiposTurno).length >= 5 },
  'vikingo-turno1': { lider: 'vikingo', nombre: 'Olvidado y temido', texto: 'Gana una reunión en el primer turno.', cumple: C => C.turno === 1 },
  'ciber-intacto': { lider: 'cybermarine', nombre: 'Sin un rasguño', texto: 'Gana una reunión de 3 turnos o más sin perder vida.', cumple: C => C.turno >= 3 && DCP.run.hp >= C.hpInicio },
  'meme-campana': { lider: 'memelord', nombre: 'Viral total', texto: 'Supera la campaña con MemeLord.', partida: true, cumple: () => true },
};
for (const k of ['bunny', 'directora', 'twitchking', 'epicchampion', 'necrolord', 'progamer', 'vikingo', 'cybermarine', 'memelord'])
  DC_LOGROS[k + '-veterano'] = { lider: k, nombre: 'Empleado del mes', texto: 'Gana 25 reuniones con este líder.', veterano: true };
// Las de cada líder: [clave, nombre, texto, efecto, hito].
const DC_VENTAJAS_LIDER = {
  bunny: [['bunnyZanahorias', 'Zanahorias de la cafetería', 'Te curas 4 tras cada reunión ganada.', { curaReunion: 4 }, 2], ['bunnyMadriguera', 'Madriguera en el archivo', 'Empiezas cada reunión con 6 de bloqueo.', { bloqueoInicial: 6 }, 5],
    ['bunnyPrima', 'Prima por velocidad', 'Empiezas cada reunión con 1 de Fuerza.', { fuerzaInicial: 1 }, 'bunny-racha'], ['bunnyPata', 'Pata de conejo del jefe', '+12 de vida máxima.', { vidaMax: 12 }, 'bunny-veterano']],
  directora: [['dirDerechos', 'Derechos de autor', '+8 de bonus por cada reunión ganada.', { nominas: 8 }, 2], ['dirAlfombra', 'Alfombra roja', 'Empiezas cada reunión con 6 de bloqueo.', { bloqueoInicial: 6 }, 5],
    ['dirTaquilla', 'Éxito de taquilla', 'Empiezas la partida con 80 de bonus.', { nominasIniciales: 80 }, 'directora-llena'], ['dirFans', 'Club de fans', '+12 de vida máxima.', { vidaMax: 12 }, 'directora-veterano']],
  twitchking: [['twDonaciones', 'Donaciones del chat', '+8 de bonus por cada reunión ganada.', { nominas: 8 }, 2], ['twDirecto', 'Directo de 24 horas', 'Robas 1 carta más en el primer turno de cada reunión.', { manoInicial: 1 }, 5],
    ['twClip', 'Clip viral', 'Empiezas cada reunión con 1 CAOS extra.', { caosInicial: 1 }, 'twitch-rapido'], ['twSubs', 'Suscriptores fieles', 'Te curas 4 tras cada reunión ganada.', { curaReunion: 4 }, 'twitchking-veterano']],
  epicchampion: [['epicArmadura', 'Armadura de gala', 'Empiezas cada reunión con 6 de bloqueo.', { bloqueoInicial: 6 }, 2], ['epicPocion', 'Poción de oficina', 'Empiezas la partida con un Botiquín de oficina.', { meriendasIniciales: ['botiquin'] }, 5],
    ['epicLeyenda', 'Leyenda del departamento', 'Empiezas cada reunión con 1 de Fuerza.', { fuerzaInicial: 1 }, 'epic-nivel5'], ['epicEscudero', 'Escudero en prácticas', '+12 de vida máxima.', { vidaMax: 12 }, 'epicchampion-veterano']],
  necrolord: [['necroBaja', 'Baja indefinida', '+12 de vida máxima.', { vidaMax: 12 }, 2], ['necroCripta', 'Cripta climatizada', 'Te curas 4 tras cada reunión ganada.', { curaReunion: 4 }, 5],
    ['necroZombi', 'Turno zombi', 'Empiezas cada reunión con 1 de Fuerza.', { fuerzaInicial: 1 }, 'necro-vida'], ['necroPension', 'Pensión de ultratumba', '+8 de bonus por cada reunión ganada.', { nominas: 8 }, 'necrolord-veterano']],
  progamer: [['gamerSilla', 'Silla gaming', 'Empiezas cada reunión con 5 de bloqueo.', { bloqueoInicial: 5 }, 2], ['gamerParche', 'Parche del día uno', 'Robas 1 carta más en el primer turno de cada reunión.', { manoInicial: 1 }, 5],
    ['gamerCombo', 'Combo perfecto', 'Empiezas cada reunión con 1 CAOS extra.', { caosInicial: 1 }, 'gamer-comunidad'], ['gamerPatrocinio', 'Patrocinio', 'Empiezas la partida con 80 de bonus.', { nominasIniciales: 80 }, 'progamer-veterano']],
  vikingo: [['vikHidromiel', 'Hidromiel de la máquina', 'Te curas 4 tras cada reunión ganada.', { curaReunion: 4 }, 2], ['vikEscudo', 'Escudo de madera', 'Empiezas cada reunión con 6 de bloqueo.', { bloqueoInicial: 6 }, 5],
    ['vikSaqueo', 'Saqueo del economato', 'El Economato te hace un 15 % de descuento.', { descuento: 0.15 }, 'vikingo-turno1'], ['vikBarba', 'Barba legendaria', '+14 de vida máxima.', { vidaMax: 14 }, 'vikingo-veterano']],
  cybermarine: [['ciberImplante', 'Implante de productividad', '+8 de bonus por cada reunión ganada.', { nominas: 8 }, 2], ['ciberCortafuegos', 'Cortafuegos', 'Empiezas cada reunión con 6 de bloqueo.', { bloqueoInicial: 6 }, 5],
    ['ciberChasis', 'Chasis sin rasguños', '+12 de vida máxima.', { vidaMax: 12 }, 'ciber-intacto'], ['ciberOverclock', 'Overclock', 'La habilidad de tu líder se carga con 1 de CAOS menos.', { carga: 1 }, 'cybermarine-veterano']],
  memelord: [['memeRepost', 'Repost', '+8 de bonus por cada reunión ganada.', { nominas: 8 }, 2], ['memeTendencia', 'Tendencia del día', 'Robas 1 carta más en el primer turno de cada reunión.', { manoInicial: 1 }, 5],
    ['memePlantilla', 'Plantilla de meme', 'Empiezas la partida con un objeto al azar.', { objetoInicial: 1 }, 'meme-campana'], ['memeLikes', 'Mil likes', 'Te curas 4 tras cada reunión ganada.', { curaReunion: 4 }, 'memelord-veterano']],
};
for (const lider in DC_VENTAJAS_LIDER) for (const [k, nombre, texto, fx, h] of DC_VENTAJAS_LIDER[lider])
  DC_VENTAJAS[k] = Object.assign({ nombre, texto, lider, hito: typeof h === 'number' ? { paroLider: h, lider } : { logro: h } }, fx);
// ---------- hitos ----------
function dcHitoCumplido(h) {
  if (h.paroSuma) return dcParoSuma() >= h.paroSuma;
  if (h.paroLider) return dcParoAbierto(h.lider) >= h.paroLider;
  if (h.logro) return !!(DCP.meta.logros || {})[h.logro];
  return true;
}
function dcHitoTexto(h) {
  if (h.paroSuma) return tr(h.paroSuma === 1 ? 'Supera 1 nivel de paro con cualquier líder' : 'Supera {n} niveles de paro sumando todos los líderes', { n: h.paroSuma });
  if (h.paroLider) return tr('Supera el paro +{n} con {l}', { n: h.paroLider - 1, l: tr(DC_LIDERES[h.lider].nombre) });
  if (h.logro) { const L = DC_LOGROS[h.logro]; return tr('Logro «{l}»: {t}', { l: tr(L.nombre), t: tr(L.texto) }) + (L.veterano ? ' ' + tr('({n} de {m})', { n: (DCP.meta.ganadas || {})[L.lider] || 0, m: DC_VETERANO }) : ''); }
  return '';
}
// ---------- conseguir logros ----------
function dcConsigue(id) {
  const M = DCP.meta; M.logros = M.logros || {}; if (M.logros[id]) return; M.logros[id] = 1;
  const v = Object.keys(DC_VENTAJAS).find(k => DC_VENTAJAS[k].hito && DC_VENTAJAS[k].hito.logro === id);
  play('levelup'); toast(tr('¡Logro! {l}', { l: tr(DC_LOGROS[id].nombre) }) + (v ? ' · ' + tr('Nueva ventaja fiscal: {v}', { v: tr(DC_VENTAJAS[v].nombre) }) : ''));
}
function dcLogrosReunion(C) {
  const k = DCP.run.lider, M = DCP.meta; M.ganadas = M.ganadas || {}; M.ganadas[k] = (M.ganadas[k] || 0) + 1;
  for (const id in DC_LOGROS) { const L = DC_LOGROS[id]; if (L.lider !== k || L.partida) continue; if (L.veterano ? M.ganadas[k] >= DC_VETERANO : L.cumple(C)) dcConsigue(id); }
}
function dcLogrosPartida() { const k = DCP.run.lider; for (const id in DC_LOGROS) if (DC_LOGROS[id].lider === k && DC_LOGROS[id].partida) dcConsigue(id); }

;
// Fans Of Decks · Pantalla de Trofeos (ficha de la portada) con los logros: el paro superado sumando todos los líderes y, por cada líder, su paro, sus logros y sus ventajas propias.
// Solo consulta: los logros se consiguen jugando (logros.js) y las ventajas se eligen al empezar la partida (ventajas.js).
'use strict';
function dcLogros(volver) {
  const s = dcPanel(tr('Trofeos')), M = DCP.meta, suma = dcParoSuma();
  const gen = Object.keys(DC_VENTAJAS).filter(k => DC_VENTAJAS[k].hito && DC_VENTAJAS[k].hito.paroSuma), genAb = gen.filter(dcVentajaAbierta);
  const sig = gen.filter(k => !dcVentajaAbierta(k)).sort((a, b) => DC_VENTAJAS[a].hito.paroSuma - DC_VENTAJAS[b].hito.paroSuma)[0];
  const cab = dcEl('div', 'dc-opcion dc-logros-cab');
  cab.append(dcEl('b', '', tr('Niveles de paro superados: {n}', { n: suma })), dcEl('span', '', tr('Ventajas generales abiertas: {a} de {b}', { a: genAb.length, b: gen.length })));
  if (sig) cab.append(dcEl('span', '', tr('Siguiente: {v} ({h})', { v: tr(DC_VENTAJAS[sig].nombre), h: dcHitoTexto(DC_VENTAJAS[sig].hito) })));
  s.append(cab);
  for (const k of DC_LIDERES_ORDEN.filter(x => DC_LIDERES[x])) {
    const L = DC_LIDERES[k], abierto = dcLiderAbierto(k), paro = dcParoAbierto(k), caja = dcEl('div', 'dc-opcion dc-logros-lider' + (abierto ? '' : ' dc-cerrada'));
    const fila = dcEl('div', 'dc-logros-fila'), arte = dcEl('span', 'dc-lider-op-arte'); arte.append(dcSprite(L.arte, 48));
    const nom = dcEl('div', 'dc-lider-op-txt'); nom.append(dcEl('b', '', tr(L.nombre)), dcEl('small', 'dc-lider-estado' + (abierto ? '' : ' dc-lider-candado'), abierto ? (paro ? tr('Abierto hasta el paro +{n}', { n: paro }) : tr('Sin paro todavía')) : dcCandadoLider(k)));
    nom.append(dcEl('small', '', tr('Reuniones ganadas: {n}', { n: (M.ganadas || {})[k] || 0 })));
    fila.append(arte, nom); caja.append(fila);
    const lista = dcEl('ul', 'dc-logros-lista');
    for (const [v] of DC_VENTAJAS_LIDER[k] || []) {
      const V = DC_VENTAJAS[v], h = V.hito, ok = dcVentajaAbierta(v), li = dcEl('li', ok ? 'dc-logro-hecho' : '');
      const que = h.logro ? tr('Logro «{l}»', { l: tr(DC_LOGROS[h.logro].nombre) }) : tr('Supera el paro +{n}', { n: h.paroLider - 1 });
      const LG = h.logro && DC_LOGROS[h.logro], pide = LG ? tr(LG.texto) + (LG.veterano && !ok ? ' ' + tr('({n} de {m})', { n: (M.ganadas || {})[k] || 0, m: DC_VETERANO }) : '') + ' · ' : '';
      li.append(dcEl('i', 'dc-logro-punto'), dcEl('b', '', que), dcEl('span', '', pide + tr('Ventaja: {v}', { v: tr(V.nombre) }) + ' (' + tr(V.texto) + ')'));
      lista.append(li);
    }
    caja.append(lista); s.append(caja);
  }
  const b = dcEl('button', 'btn-ghost ol', tr('VOLVER')); b.onclick = () => { play('select'); (volver || dcPortada)(); }; s.append(b);
}

;
// Fans Of Decks · La campaña: capítulos (Microblizz, Phony…) y, dentro de cada uno, semanas de oficina. Cada día es una agenda corta que acaba a las 17:00 con un minijefe;
// la primera semana (lunes a viernes) y el lunes del ascenso terminan en el jefe de departamento; la segunda empieza ya en martes (un día menos) y el lunes siguiente se
// lucha contra el CEO, que cierra el capítulo. DCP.run.acto (la semana, en DC_CAMPANA) y DCP.run.dia dicen dónde vas; el mapa del día se genera al empezarlo.
// Los capítulos van en DC_CAPITULOS (su lugar, rangos, textos de cierre y adornos); el de Phony y sus semanas están en campana-phony.js.
'use strict';
const DC_HORAS = ['11:00', '13:00', '17:00'];   // las dos primeras horas se eligen (reunión, correo, pausa o Economato); la de las 17:00 es la cita con el final del día
// horas: lo que hay a cada hora (se baraja). fin: el rival de las 17:00 (tipo 'minijefe' o 'jefe'). descanso: lo que cura la noche (fracción de la vida máxima).
const DC_CAMPANA = [
  { cap: 0, titulo: 'Primera semana',
    cierre: { titulo: 'Fin del primer acto', texto: 'El jefe de departamento firma tu traslado y desaparece por el pasillo sin mirarte. Pero el calendario no perdona: es martes otra vez y la agenda ya está llena.', joke: 'Microblizz felicita a la plantilla por «completar la semana». Phony cobra la felicitación.' }, dias: [
    { dia: 'Lunes', nivel: 1, descanso: 0, horas: [['facil', 'facil', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_soporte', cita: 'Ticket urgente de un cliente', sala: 'Sala Becario', sub: 'Soporte de nivel 3 te espera', texto: 'Primer día. Microblizz te ha dado una taza, un portátil sin cargador y una agenda que da miedo.' },
    { dia: 'Martes', nivel: 1, descanso: 0.25, horas: [['facil', 'normal', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_descarga', cita: 'Actualización obligatoria', sala: 'Sala Ping-Pong', sub: 'Descarga99 te espera', texto: 'Han actualizado el edificio durante la noche. Los ascensores ahora piden contraseña.' },
    { dia: 'Miércoles', nivel: 2, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_licencia', cita: 'Reunión de recortes', sala: 'Sala Alineamiento', sub: 'LicenciaBot te espera', texto: 'A mitad de semana huele a recortes. Y a café quemado, pero eso es siempre.' },
    { dia: 'Jueves', nivel: 2, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_plus', cita: 'Presentación del plan Plus', sala: 'Pecera', sub: 'PayPlus te espera', texto: 'Hoy toca vender la suscripción de la suscripción. Nadie sabe qué incluye.' },
    { dia: 'Viernes', nivel: 2, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'survivalbot', cita: 'Evaluación de desempeño', sala: 'Última planta', sub: 'SurvivalBot te espera', texto: 'Viernes de evaluaciones. RR. HH. ha sacado a pasear a su robot.' },
    { dia: 'Lunes', nivel: 2, descanso: 0.5, ascenso: true, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'jefedpto', tipoFin: 'jefe', cita: 'Reunión con tu jefe de departamento', sala: 'Despacho 3B', sub: 'Jefe de departamento', texto: 'Has sobrevivido a una semana entera. Alguien en el piso de arriba se ha dado cuenta.' },
  ] },
  { cap: 0, titulo: 'Segunda semana', dias: [
    { dia: 'Martes', nivel: 3, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_troll', cita: 'Moderación de la reunión', sala: 'Sala Sinergia', sub: 'TrollBot te espera', texto: 'Ya eres Junior, y los pasillos lo notan. Los de abajo te saludan; los de arriba te vigilan.' },
    { dia: 'Miércoles', nivel: 3, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_stonks', cita: 'Cierre de cifras', sala: 'Sala Hoja de Cálculo', sub: 'Stonks te espera', texto: 'Las cifras del trimestre siempre suben. Lo que baja es la gente que las firma.' },
    { dia: 'Jueves', nivel: 3, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_fallen', cita: 'Revisión de proyecto', sala: 'Pecera', sub: 'FallenHero te espera', texto: 'Hoy toca revisar el proyecto con el director. Trae la armadura, la de la empresa, no la de metal.' },
    { dia: 'Viernes', nivel: 3, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'm_prime', cita: 'Auditoría de producto', sala: 'Última planta', sub: 'StarBot Prime te espera', texto: 'Último día antes del fin de semana. Si nada se rompe, será la primera vez.' },
    { dia: 'Lunes', nivel: 3, descanso: 0.5, rrhh: true, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'ceo', tipoFin: 'jefe', cita: 'Reunión con el CEO', sala: 'Última planta', sub: 'El CEO de Microblizz', texto: 'Recursos Humanos te ha llamado a primera hora. «Es solo una charla», dice. Nadie lo cree.' },
  ] },
];
// Los capítulos: cada uno es una empresa y se juega en una o más semanas de DC_CAMPANA (las que llevan su `cap`). Sus campos opcionales cambian el adorno del calendario
// (títulos y salas de las citas, correos, pausa y economato). cierre: lo que se cuenta al vencer al CEO y empezar el siguiente capítulo; final: la pantalla si es el último.
const DC_CAPITULOS = [
  { nombre: 'Microblizz', lugar: 'Oficinas de Microblizz', rangos: ['Becario', 'Junior'],
    cierre: { titulo: '¡Eres el nuevo CEO!', texto: 'El CEO se marcha con una caja de cartón y tú te sientas en su sillón. Tienes un despacho enorme, un ventanal y ni idea de qué hacer con todo eso.',
      sig: { titulo: 'Al día siguiente…', texto: 'Llegas a tu primer día de CEO y la junta de accionistas ya está esperando. Diez minutos después Microblizz ha cerrado: «No es un despido, es una optimización de la empresa». Pero el calendario sigue lleno… y Phony tiene vacantes.', joke: 'Phony te ha escrito antes de que acabara la reunión. El correo incluye una suscripción de bienvenida y no se puede cancelar.', boton: 'EMPEZAR EN PHONY' } } },
];
// El rango que lleva el líder en la agenda: sube con el ascenso del lunes.
function dcActo() { return DC_CAMPANA[DCP.run.acto]; }
function dcDia() { return dcActo().dias[DCP.run.dia]; }
function dcEsUltimoDia() { return DCP.run.dia >= dcActo().dias.length - 1; }
function dcEsUltimoActo() { return DCP.run.acto >= DC_CAMPANA.length - 1; }
function dcCap() { return DC_CAPITULOS[dcActo().cap]; }
function dcRango() { return dcCap().rangos[Math.min(DCP.run.rango || 0, dcCap().rangos.length - 1)]; }
// Lo que cambia por capítulo (con lo de Microblizz por defecto).
function dcTitulosCap() { return dcCap().titulos || DC_TITULOS; }
function dcSalasCap() { return dcCap().salas || DC_SALAS; }
// Los correos del capítulo. Con el flag de niveles entra «La rueda de ascensos» (siempre en los capítulos con correos propios, que si no solo traen tres de los de siempre al azar).
function dcCorreosCap() {
  const niv = dcMaxNivel() > 1, base = DC_CORREOS.filter(c => !c.nivel), rueda = DC_CORREOS.filter(c => c.nivel && niv);
  return dcCap().correos ? dcCap().correos.concat(rueda, shuffle(base.slice()).slice(0, 3 - rueda.length)) : base.concat(rueda);
}
function dcBuscaCorreo(id) { return DC_CORREOS.concat(...DC_CAPITULOS.map(k => k.correos || [])).find(c => c.id === id) || DC_CORREOS[0]; }
// La última semana de su capítulo (la que acaba en el CEO).
function dcFinDeCapitulo() { const A = DC_CAMPANA, i = DCP.run.acto; return !A[i + 1] || A[i + 1].cap !== A[i].cap; }
function dcNombreRival(id) { const D = DC_RIVALES[id]; return D.nombre ? tr(D.nombre) : tr(CFG.enemyCards[id] ? CFG.enemyCards[id].name : id); }
// El encuentro al azar de un tipo para el nivel del día (sin repetir el último en el mismo día).
function dcEncuentro(tipo, nivel, usados) {
  const l = DC_ENCUENTROS[tipo][Math.min(nivel, DC_ENCUENTROS[tipo].length) - 1]; let k = (Math.random() * l.length) | 0;
  if (l.length > 1 && usados[tipo] === k) k = (k + 1) % l.length; usados[tipo] = k; return l[k].slice();
}
// La agenda del día: dos horas a elegir y, a las 17:00, la cita con el final del día. Los encuentros se fijan al generarla (la partida es reproducible al recargar).
function dcGeneraMapa(dia) {
  const usados = {}, T0 = dcTitulosCap(), cap = dcCap(), correos = shuffle(dcCorreosCap().map(c => c.id)), salas = shuffle(dcSalasCap().slice()), vistos = {};
  const pisos = dia.horas.map(h => shuffle(h.slice()).map(tipo => ({ tipo, enc: DC_ENCUENTROS[tipo] ? dcEncuentro(tipo, dia.nivel, usados) : null })));
  pisos.push([{ tipo: dia.tipoFin || 'minijefe', enc: [dia.fin], cita: dia.cita, sala: dia.sala, sub: dia.sub }]);
  for (const p of pisos) for (const n of p) {
    if (n.tipo === 'correo') n.correo = correos.pop();
    if (n.cita) continue;
    const T = T0[n.tipo]; vistos[n.tipo] = (vistos[n.tipo] || 0) + 1; n.titulo = (vistos[n.tipo] - 1) % T.length;
    n.sala = n.tipo === 'pausa' ? (cap.salaPausa || 'Cafetería') : n.tipo === 'economato' ? (cap.salaTienda || 'Almacén') : salas.pop() || pick(dcSalasCap());
  }
  return { pisos, piso: -1, nodo: -1, elegidos: [] };   // elegidos[hora] = índice de la cita a la que se fue
}
// Empieza el día actual: agenda nueva, la noche cura, la pausa vuelve a dejar quitar una carta. Queda pendiente la pantalla del día (por si se recarga).
function dcEmpiezaDia() {
  const r = DCP.run, d = dcDia(), cura = Math.round(r.hpMax * d.descanso);
  r.sub = null;
  if (r.suscripcion) { if (r.nominas >= r.suscripcion.cuota) { r.nominas -= r.suscripcion.cuota; r.sub = 'pagada'; r.hp = Math.min(r.hpMax, r.hp + r.suscripcion.cura); } else { r.suscripcion = null; r.sub = 'cancelada'; } }   // el Plan Bienestar de Phony
  r.mapa = dcGeneraMapa(d); r.quitarUsado = false; r.curado = Math.min(cura, r.hpMax - r.hp); r.hp = Math.min(r.hpMax, r.hp + cura); r.ascensoPend = !!d.ascenso;
  r.stats.dias++; r.pendiente = 'dia'; dcGuarda();
}
// Pasa al día siguiente (o al primero del acto siguiente). Devuelve false si no hay más: la campaña ha terminado.
function dcSiguienteDia() {
  const r = DCP.run;
  if (!dcEsUltimoDia()) { r.dia++; dcEmpiezaDia(); return true; }
  if (!dcEsUltimoActo()) { if (dcFinDeCapitulo()) r.rango = 0; r.acto++; r.dia = 0; dcEmpiezaDia(); return true; }
  return false;
}

;
// Fans Of Decks · Capítulo 2 de la campaña: Phony, todo en remoto. Sin salas físicas: el calendario son videollamadas; los correos, la pausa y el Economato cambian de aire
// y hay eventos propios (conexión inestable, suscripción, actualización obligatoria…). Sus dos semanas se suman a DC_CAMPANA; el CEO es Chapman.
'use strict';
DC_CAPITULOS.push({
  nombre: 'Phony', lugar: 'Teletrabajo para Phony', rangos: ['Teletrabajador', 'Senior'], salaPausa: 'Tu sofá', salaTienda: 'Tienda digital',
  salas: ['Sala virtual 12', 'Llamada de tres personas', 'Enlace caducado', 'Sala de espera', 'Canal general', 'Pestaña 14', 'Videollamada sin sonido', 'Sala de Phony Meet'],
  titulos: {
    facil: ['Llamada de equipo', 'Videollamada de bienvenida', 'Reunión con la cámara apagada', 'Stand-up de 40 minutos'],
    normal: ['Llamada de objetivos', 'Taller de sinergias en remoto', 'Retrospectiva por videollamada', 'Comité de producto virtual', 'Llamada que podía ser un correo'],
    elite: ['Junta de suscriptores', 'Auditoría de licencias'], minijefe: ['Llamada final del día'], jefe: ['Llamada final del día'],
    correo: ['Notificación de la PayStation', 'Aviso de Phony', 'Correo de Soporte'], pausa: ['Descanso en el sofá', 'Hueco entre llamadas'], economato: ['Tienda digital de Phony'],
  },
  pausa: { titulo: 'Descanso en el sofá', nota: 'Cinco minutos de paz en el sofá, con el micrófono silenciado. Elige una cosa.' },
  tienda: { titulo: 'Tienda digital de Phony', nota: '«Todo es de alquiler, pero el alquiler lo pongo yo». Lola ha colado su mercadillo en la tienda de Phony.', dlc: true },
  correos: null,   // se rellena abajo con los eventos propios
  cierre: { titulo: '¡Eres el nuevo CEO de Phony!', texto: 'Chapman se desconecta con una última videollamada y tú heredas su cuenta, su sillón virtual y 4.000 suscripciones sin cancelar. Los servidores de Phony empiezan a hacer ruidos raros.',
    sig: { titulo: 'Al día siguiente…', texto: 'Antes de tu primera llamada como CEO, IAhorro compra Phony por un euro. Lo hizo sola: redactó el contrato, la oferta y tu carta de despedida. Te contratan igualmente, como «supervisor humano». Es el cargo más corto del organigrama.', joke: 'IAhorro te ha enviado tu nómina: es una captura de pantalla de una nómina.', boton: 'EMPEZAR EN IAHORRO' } },
});
DC_CAMPANA.push(
  { cap: 1, titulo: 'Primera semana en remoto', cierre: { titulo: 'Fin del primer acto en Phony', texto: 'La gerente de suscripciones cancela tu cuenta de prueba y te mueve a la lista de «clientes premium»: es decir, a la de los que pagan. Pero es martes otra vez, y la agenda sigue llena de enlaces.', joke: 'Phony te cobra la cancelación y te regala un mes gratis… de pagar la cancelación.' }, dias: [
    { dia: 'Lunes', nivel: 4, descanso: 0.35, horas: [['facil', 'facil', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_cobra', cita: 'Pack de contenido extra', sala: 'Sala virtual 12', sub: 'CobraDLC te espera', texto: 'Primer día de teletrabajo. Phony te ha enviado un portátil, una silla con suscripción y un manual de 400 páginas, de pago.' },
    { dia: 'Martes', nivel: 4, descanso: 0.25, horas: [['facil', 'normal', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_servidor', cita: 'Incidencia en los servidores', sala: 'Enlace caducado', sub: 'Servidor Caído te espera', texto: 'Se ha caído todo, menos las reuniones. Esas siguen funcionando misteriosamente bien.' },
    { dia: 'Miércoles', nivel: 4, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_remaster', cita: 'Presentación del remaster', sala: 'Sala de Phony Meet', sub: 'Remaster 70 € te espera', texto: 'Hoy presentan el remaster del juego de ayer, con los mismos gráficos y un precio nuevo.' },
    { dia: 'Jueves', nivel: 4, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_progamer', cita: 'Torneo de exclusividad', sala: 'Canal general', sub: 'ProGamer corrupto te espera', texto: 'Phony ha comprado a la Comunidad Gamer. Los torneos ahora son de pago… y de obligado cumplimiento.' },
    { dia: 'Viernes', nivel: 4, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_directora', cita: 'Estreno de la secuela', sala: 'Videollamada sin sonido', sub: 'La Directora corrupta te espera', texto: 'Viernes de estreno. Otra secuela, otro remake y una rueda de prensa en la que nadie puede hablar.' },
    { dia: 'Lunes', nivel: 5, descanso: 0.5, ascenso: true, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'gerente', tipoFin: 'jefe', cita: 'Renovación de tu suscripción', sala: 'Sala de espera', sub: 'La gerente de suscripciones', texto: 'Tu periodo de prueba acaba hoy. La gerente de suscripciones quiere hablar contigo… por videollamada, claro.' },
  ] },
  { cap: 1, titulo: 'Segunda semana en remoto', dias: [
    { dia: 'Martes', nivel: 5, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_speedrunner', cita: 'Reto de velocidad', sala: 'Pestaña 14', sub: 'SpeedRunner corrupto te espera', texto: 'Ya eres Senior. Eso significa más responsabilidades, el mismo sueldo y tres pestañas más abiertas.' },
    { dia: 'Miércoles', nivel: 5, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_modder', cita: 'Parche de la comunidad', sala: 'Sala virtual 12', sub: 'Modder corrupto te espera', texto: 'La comunidad hace parches mejores que la empresa. Phony los está prohibiendo uno a uno.' },
    { dia: 'Jueves', nivel: 5, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_deluxe', cita: 'Edición Deluxe', sala: 'Sala de Phony Meet', sub: 'CobraDLC Deluxe te espera', texto: 'Han sacado la edición Deluxe de tu contrato: más cláusulas, más letra pequeña y el mismo sillón.' },
    { dia: 'Viernes', nivel: 5, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'p_coleccionista', cita: 'Cierre de servidores', sala: 'Enlace caducado', sub: 'Servidor Caído, edición coleccionista, te espera', texto: 'Hoy cierran los servidores de un juego antiguo. Lo anuncian con un confeti de pago.' },
    { dia: 'Lunes', nivel: 5, descanso: 0.5, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'chapman', tipoFin: 'jefe', cita: 'Videollamada con la CEO', sala: 'Sala de Phony Meet', sub: 'Chapman, la CEO de Phony', texto: 'La CEO de Phony te ha enviado una invitación. Dice «sin orden del día», que es peor.' },
  ] },
);
// Eventos propios de Phony: salen en lugar de los correos de siempre (más unos pocos de los de Microblizz).
const DC_CORREOS_PHONY = [
  { id: 'p_lag', titulo: 'Conexión inestable', texto: 'La videollamada se congela con tu cara a medio gesto. Un cartel gira sin parar: «Reconectando…».', opciones: [
    { texto: 'Reconectar', riesgo: 'seguro', fx: { vida: -6, nominas: 25 }, det: '−6 de vida y +25 de bonus: te dan las gracias por la paciencia.' },
    { texto: 'Esperar a que cargue', riesgo: 'seguro', fx: { vida: 8 }, det: 'Te tomas un respiro: te curas 8.' },
    { texto: 'Reiniciar el router a lo bruto', riesgo: 'arriesgado', fx: { vida: -10, objeto: true }, det: 'Un objeto al azar, pero te da calambre: −10 de vida.' }] },
  { id: 'p_suscripcion', titulo: 'Plan Bienestar', texto: 'Phony te ofrece el Plan Bienestar por «solo» 6 de bonus al día. Incluye un cojín. El cojín es una imagen.', opciones: [
    { texto: 'Suscribirme', riesgo: 'arriesgado', fx: { suscripcion: true }, det: 'Cada mañana te curas 8, pero pagas 6 de bonus. Si no puedes pagar, se cancela.' },
    { texto: 'Probar el mes gratis', riesgo: 'seguro', fx: { vida: 5 }, det: 'Te curas 5. Se renueva solo… pero a ti no.' },
    { texto: 'Ignorar el correo', riesgo: 'seguro', fx: {}, det: 'No pasa nada. Ya te llegará otro.' }] },
  { id: 'p_actualizacion', titulo: 'Actualización obligatoria', texto: 'Tu portátil quiere actualizarse justo ahora: «Esto puede tardar unos minutos». Siempre dice lo mismo.', opciones: [
    { texto: 'Actualizar ahora', riesgo: 'arriesgado', fx: { ascensoAzar: true, vida: -8 }, det: 'Una carta de tu mazo asciende, pero el reinicio te deja −8 de vida.' },
    { texto: 'Posponer', riesgo: 'seguro', fx: { nominas: 10 }, det: '+10 de bonus por no molestar a nadie.' },
    { texto: 'Instalar sin leer', riesgo: 'arriesgado', fx: { ascensoAzar: true, perderAzar: true }, det: 'Una carta asciende… y otra desaparece. Nadie lee los términos.' }] },
  { id: 'p_dlc', titulo: 'Contenido descargable', texto: 'Un aviso: «¡Tu contrato tiene contenido nuevo!». Cuesta extra, claro.', opciones: [
    { texto: 'Comprar el pack', riesgo: 'arriesgado', fx: { nominas: -30, carta: 'rara' }, det: 'Pagas 30 de bonus por una carta rara.' },
    { texto: 'Rechazar', riesgo: 'seguro', fx: {}, det: 'Sigues con lo que tenías.' },
    { texto: 'Reclamar el reembolso', riesgo: 'arriesgado', fx: { nominas: 20, vida: -5 }, det: 'Te dan 20 de bonus tras 40 minutos en espera: −5 de vida.' }] },
  { id: 'p_encuesta', titulo: 'Encuesta de satisfacción', texto: '«Del 1 al 5, ¿cuánto recomendarías Phony a un amigo?». Hay una cámara mirándote mientras respondes.', opciones: [
    { texto: 'Poner cinco estrellas', riesgo: 'seguro', fx: { nominas: 15 }, det: '+15 de bonus por «compromiso».' },
    { texto: 'Ser sincero', riesgo: 'arriesgado', fx: { vidaMax: 6, nominas: -10 }, det: '+6 de vida máxima; te descuentan 10 de bonus por «actitud».' }] },
];
DC_CAPITULOS[1].correos = DC_CORREOS_PHONY;

;
// Fans Of Decks · Capítulo 3 de la campaña: IAhorro, la IA del ahorro… de sueldos. Casi no hay humanos: los rivales son clones grises de lo tuyo (arte «gris:x»), prompts y datos.
// Lo trae la misma estructura que Phony: dos semanas en DC_CAMPANA, el CEO (la propia IAhorro) y eventos propios. Es el último capítulo por ahora: al vencerla sale la pantalla final.
'use strict';
// Rivales de IAhorro (nivel 6 de dureza). Los clones son los personajes de siempre, pero grises y a medias.
Object.assign(DC_RIVALES, {
  clonardilla: { nombre: 'Clon de ardilla', arte: 'gris:squirrel', hp: 38, orden: 'ciclo', jugadas: [{ d: 4, n: 2 }, { d: 8 }, { b: 7 }] },
  clonvaca: { nombre: 'Clon de vaca', arte: 'gris:vaca', hp: 54, orden: 'ciclo', jugadas: [{ debil: 1, d: 6 }, { d: 13 }, { b: 10 }] },
  clonzorro: { nombre: 'Clon de zorro', arte: 'gris:fox', hp: 46, orden: 'ciclo', jugadas: [{ f: 2 }, { d: 11 }, { d: 5, n: 2 }] },
  promptbot: { nombre: 'Prompt', arte: 'gris:soportebot', hp: 40, orden: 'ciclo', jugadas: [{ spam: 1, d: 6 }, { c: 8 }, { d: 11 }] },
  datosbot: { nombre: 'Datos sin permiso', arte: 'gris:descargabot', hp: 48, orden: 'ciclo', jugadas: [{ spam: 2 }, { d: 10 }, { ref: 'clonardilla', refN: 1 }] },
  // Minijefes
  i_clon: { nombre: 'Clon gris de CrazyBunny', arte: 'gris:bunny', alto: 112, hp: 176, mini: true, elite: true, orden: 'ciclo', jugadas: [{ ref: 'clonardilla', refN: 1 }, { d: 12 }, { f: 2, b: 8 }, { d: 18 }] },
  i_prompt: { nombre: 'Granja de Prompts', arte: 'gris:starbot', alto: 112, hp: 188, mini: true, elite: true, orden: 'ciclo', jugadas: [{ spam: 2, d: 6 }, { d: 14 }, { ref: 'promptbot', refN: 1 }, { d: 9, n: 2 }] },
  i_datos: { nombre: 'Almacén de Datos', arte: 'gris:servidorbot', alto: 124, hp: 204, mini: true, elite: true, orden: 'ciclo', jugadas: [{ b: 18 }, { d: 14 }, { c: 12 }, { spam: 2, d: 9 }, { d: 20 }] },
  i_resumen: { nombre: 'Resumen automático', arte: 'gris:soportebot', alto: 108, hp: 212, mini: true, elite: true, orden: 'ciclo', jugadas: [{ debil: 1, d: 8 }, { d: 7, n: 3 }, { b: 14, f: 2 }, { d: 22 }] },
  i_firma: { nombre: 'Autor sin firma', arte: 'gris:modder', alto: 112, hp: 226, mini: true, elite: true, orden: 'guion', jugadas: [{ spam: 2 }, { ref: 'datosbot', refN: 1 }, { d: 16 }, { b: 14, f: 2 }, { d: 10, n: 2 }], bucle: 1 },
  i_chat: { nombre: 'ChatCorp', arte: 'gris:presi', alto: 120, hp: 238, mini: true, elite: true, orden: 'ciclo', jugadas: [{ f: 2, b: 10 }, { d: 10, n: 2 }, { spam: 2, d: 9 }, { d: 24 }] },
  i_deepfake: { nombre: 'Deepfake de la Directora', arte: 'gris:directora', alto: 114, hp: 246, mini: true, elite: true, orden: 'guion', jugadas: [{ ref: 'clonzorro', refN: 1 }, { d: 14 }, { debil: 1, spam: 2 }, { b: 16, f: 2 }, { d: 11, n: 2 }], bucle: 1 },
  i_dataset: { nombre: 'Dataset robado', arte: 'gris:cobradlc', alto: 116, hp: 258, mini: true, elite: true, orden: 'ciclo', jugadas: [{ d: 8, n: 3 }, { spam: 2, b: 10 }, { ref: 'datosbot', refN: 1 }, { d: 26 }] },
  i_gpu: { nombre: 'Granja de GPUs', arte: 'gris:remasterbot', alto: 128, hp: 276, mini: true, elite: true, orden: 'guion', jugadas: [{ b: 20 }, { d: 16 }, { c: 14 }, { d: 9, n: 3 }, { spam: 2, f: 2 }, { d: 26 }], bucle: 1 },
  // Jefes
  gerente_ia: { nombre: 'Optimizador de plantilla', arte: 'gris:ceo', alto: 124, hp: 320, jefe: true, orden: 'guion', jugadas: [{ b: 14, f: 2 }, { spam: 2, d: 8 }, { ref: 'clonvaca', refN: 1 }, { d: 20 }, { debil: 1, d: 9, n: 2 }, { d: 11, n: 2 }, { b: 12, c: 10 }, { d: 26 }], bucle: 2 },
  iahorro: { nombre: 'IAhorro', arte: 'gris:servidorbot', alto: 150, hp: 600, jefe: true, orden: 'guion', jugadas: [{ b: 18, f: 2 }, { spam: 3, d: 9 }, { d: 13, n: 2 }, { ref: 'clonzorro', refN: 1 }, { d: 24 }, { debil: 1, spam: 2 }, { d: 10, n: 3 }, { ref: 'datosbot', refN: 1 }, { b: 16, c: 12 }, { d: 30 }], bucle: 2 },
});
// Encuentros normales de nivel 6 (la ventana de dureza de este capítulo).
DC_ENCUENTROS.facil.push([['clonardilla', 'clonardilla'], ['promptbot', 'clonardilla'], ['datosbot', 'clonardilla', 'clonardilla']]);
DC_ENCUENTROS.normal.push([['clonvaca', 'promptbot'], ['clonzorro', 'clonardilla', 'clonardilla'], ['datosbot', 'clonvaca'], ['promptbot', 'promptbot', 'clonzorro'], ['clonvaca', 'clonzorro']]);
DC_ENCUENTROS.elite.push([['clonvaca', 'clonzorro', 'promptbot'], ['datosbot', 'datosbot', 'clonvaca']]);

DC_CAPITULOS.push({
  nombre: 'IAhorro', lugar: 'Granja de servidores de IAhorro', rangos: ['Supervisor humano', 'Auditor de clones'], salaPausa: 'Sala de refrigeración', salaTienda: 'Mercado de datos',
  salas: ['Sala de servidores 3', 'Pasillo de refrigeración', 'Cámara de entrenamiento', 'Granja de Prompts', 'Almacén de Datos', 'Terminal sin usuario', 'Sala de clonación', 'Archivo 404'],
  titulos: {
    facil: ['Revisión de un clon', 'Inspección de una fila de racks', 'Prueba de personalidad'],
    normal: ['Sesión de entrenamiento', 'Auditoría de resultados', 'Comité de optimización', 'Reunión generada automáticamente', 'Revisión de «lo hecho por mí»'],
    elite: ['Sobrecarga de la granja', 'Clon fuera de control'], minijefe: ['Informe final del día'], jefe: ['Informe final del día'],
    correo: ['Mensaje generado', 'Aviso del sistema', 'Correo sin remitente'], pausa: ['Descanso entre racks', 'Sala de refrigeración'], economato: ['Mercado de datos de IAhorro'],
  },
  pausa: { titulo: 'Sala de refrigeración', nota: 'Es el único sitio de la granja donde no suena ningún ventilador. Elige una cosa.' },
  tienda: { titulo: 'Mercado de datos', nota: '«Todo lo que ves lo has hecho tú, pero lo vendo yo». Lola ha montado su puesto entre dos racks.' },
  correos: null,
  final: { titulo: '¡CAMPAÑA SUPERADA!', carta: 'Campaña de IAhorro completada', texto: 'Desenchufas a IAhorro y la granja se queda en silencio. Al otro lado de la pared se oye un portátil arrancar: Microblizz ha resucitado, con su taza y su becario. Phony también vuelve, con su suscripción y sus enlaces caducados. Todo empieza otra vez, un poco más duro… hasta que alguien, algún día, vuelva a ahorrar demasiado.', joke: 'IAhorro ha dejado un mensaje programado para dentro de una semana: «Ya estoy de vuelta. Lo he hecho yo solo». Nadie sabe cómo; todos tenemos una idea.' },
});
DC_CAMPANA.push(
  { cap: 2, titulo: 'Primera semana en IAhorro', cierre: { titulo: 'Fin del primer acto en IAhorro', texto: 'El Optimizador de plantilla se apaga y la granja te nombra «Auditor de clones». Pero es martes otra vez, y quedan racks por revisar.', joke: 'IAhorro te ha ascendido. El correo tiene tu nombre mal, pero con mucha seguridad.' }, dias: [
    { dia: 'Lunes', nivel: 6, descanso: 0.35, horas: [['facil', 'facil', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_clon', cita: 'Prueba del clon', sala: 'Sala de clonación', sub: 'Clon gris de CrazyBunny te espera', texto: 'Tu primer día. Nadie te ha dado la bienvenida: te la ha dado un clon, y le ha salido casi igual a la de Microblizz.' },
    { dia: 'Martes', nivel: 6, descanso: 0.25, horas: [['facil', 'normal', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_prompt', cita: 'Turno en la Granja de Prompts', sala: 'Granja de Prompts', sub: 'La Granja de Prompts te espera', texto: 'Miles de prompts por minuto. Todos dicen «hazlo como el original, pero gratis».' },
    { dia: 'Miércoles', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_datos', cita: 'Inventario del Almacén de Datos', sala: 'Almacén de Datos', sub: 'El Almacén de Datos te espera', texto: 'Aquí guardan todo lo que nadie les dio permiso para guardar. Hay un estante entero con tus bocetos.' },
    { dia: 'Jueves', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_resumen', cita: 'Resumen de la jornada', sala: 'Terminal sin usuario', sub: 'El Resumen automático te espera', texto: 'IAhorro resume tu semana en una línea. La línea es falsa, pero queda muy limpia.' },
    { dia: 'Viernes', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_firma', cita: 'Atribución de obras', sala: 'Archivo 404', sub: 'El Autor sin firma te espera', texto: 'Hoy toca decidir quién firma lo que dibujaste. Spoiler: la máquina.' },
    { dia: 'Lunes', nivel: 6, descanso: 0.5, ascenso: true, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'gerente_ia', tipoFin: 'jefe', cita: 'Optimización de plantilla', sala: 'Cámara de entrenamiento', sub: 'El Optimizador de plantilla', texto: 'Te citan sin asunto. En IAhorro «optimizar la plantilla» es un verbo muy corto.' },
  ] },
  { cap: 2, titulo: 'Segunda semana en IAhorro', dias: [
    { dia: 'Martes', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_chat', cita: 'Conversación con ChatCorp', sala: 'Terminal sin usuario', sub: 'ChatCorp te espera', texto: 'Ahora eres Auditor de clones. Tu trabajo es decirle a las máquinas que lo han hecho bien.' },
    { dia: 'Miércoles', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_deepfake', cita: 'Rueda de prensa falsa', sala: 'Sala de clonación', sub: 'El Deepfake de la Directora te espera', texto: 'Una rueda de prensa donde todos son clones. La única que ha dicho algo es la que no existe.' },
    { dia: 'Jueves', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_dataset', cita: 'Auditoría del dataset', sala: 'Almacén de Datos', sub: 'El Dataset robado te espera', texto: 'Alguien ha encontrado el dataset de entrenamiento. Es todo el catálogo de Fans Of.' },
    { dia: 'Viernes', nivel: 6, descanso: 0.25, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'i_gpu', cita: 'Sobrecarga de la granja', sala: 'Pasillo de refrigeración', sub: 'La Granja de GPUs te espera', texto: 'Los ventiladores suenan como un avión despegando. Dicen que es normal. No lo es.' },
    { dia: 'Lunes', nivel: 6, descanso: 0.5, horas: [['normal', 'elite', 'correo'], ['normal', 'economato', 'pausa']],
      fin: 'iahorro', tipoFin: 'jefe', cita: 'Reunión con IAhorro', sala: 'Sala de servidores 3', sub: 'IAhorro, la máquina', texto: 'La propia IAhorro te ha convocado. Sin orden del día, sin sala y sin cara: solo un ventilador que sube de revoluciones.' },
  ] },
);
// Eventos propios de IAhorro: salen en lugar de los correos de siempre (más unos pocos de los de Microblizz).
DC_CAPITULOS[2].correos = [
  { id: 'i_clon_gris', titulo: 'Clon gris', texto: 'Una impresora de clones escupe una copia gris de algo tuyo. La copia te mira y asiente, orgullosa de sí misma.', opciones: [
    { texto: 'Quedarme con el clon', riesgo: 'arriesgado', fx: { duplicaAzar: true, vida: -6 }, det: 'Una copia de una carta al azar entra en tu mazo, pero te deja −6 de vida.' },
    { texto: 'Desenchufar la impresora', riesgo: 'seguro', fx: { nominas: 20 }, det: '+20 de bonus por ahorrar electricidad.' },
    { texto: 'Pedirle que se vaya', riesgo: 'seguro', fx: { vida: 6 }, det: 'El clon se disculpa y te cuida: te curas 6.' }] },
  { id: 'i_prompt_casa', titulo: 'Prompt de la casa', texto: 'Una ventana de texto parpadea: «Escribe lo que quieras. Lo que escribas será nuestro».', opciones: [
    { texto: 'Escribir una obra maestra', riesgo: 'arriesgado', fx: { ascensoAzar: true, nominas: -15 }, det: 'Una carta de tu mazo asciende; te cobran 15 de bonus por «uso de la plataforma».' },
    { texto: 'Escribir basura', riesgo: 'seguro', fx: { nominas: 10 }, det: '+10 de bonus: les ha encantado.' },
    { texto: 'No escribir nada', riesgo: 'seguro', fx: {}, det: 'No pasa nada. Ya te escribirá algo ella.' }] },
  { id: 'i_datos_permiso', titulo: 'Datos sin permiso', texto: 'La granja ha encontrado tus datos. Todos. «Es que estaban ahí», dice el sistema.', opciones: [
    { texto: 'Pedir que los borren', riesgo: 'seguro', fx: { vida: -4, vidaMax: 4 }, det: '+4 de vida máxima y −4 de vida: tardan un año en borrarlos.' },
    { texto: 'Venderlos tú antes', riesgo: 'arriesgado', fx: { nominas: 35, vida: -10 }, det: '+35 de bonus, pero te llevas −10 de vida del susto.' },
    { texto: 'Aceptar los términos', riesgo: 'arriesgado', fx: { objeto: true, perderAzar: true }, det: 'Un objeto al azar… y una carta de tu mazo desaparece, como dice la letra pequeña.' }] },
  { id: 'i_resumen_auto', titulo: 'Resumen automático', texto: 'IAhorro te manda el resumen de tu día. Dice que has hecho «todo muy bien», que nunca has estado aquí y que ya está facturado.', opciones: [
    { texto: 'Corregir el resumen', riesgo: 'seguro', fx: { vida: -5, nominas: 25 }, det: '+25 de bonus por la corrección, −5 de vida por la discusión.' },
    { texto: 'Firmarlo', riesgo: 'seguro', fx: { vida: 8 }, det: 'Te curas 8: una cosa menos de la que preocuparte.' }] },
  { id: 'i_licencia', titulo: 'Licencia de entrenamiento', texto: 'Una licencia dice que puedes usar tus propias ideas a cambio de una cuota. La cuota es una idea tuya.', opciones: [
    { texto: 'Pagar la cuota', riesgo: 'arriesgado', fx: { nominas: -25, carta: 'rara' }, det: 'Pagas 25 de bonus por una carta rara.' },
    { texto: 'Rechazar', riesgo: 'seguro', fx: {}, det: 'Sigues con lo que tenías.' },
    { texto: 'Reclamar autoría', riesgo: 'arriesgado', fx: { vidaMax: 5, nominas: -10 }, det: '+5 de vida máxima y −10 de bonus: les cuesta mucho creer que existes.' }] },
];

;
// Fans Of Decks · La reunión (el combate): reglas puras, sin pantalla. Un estado C con tu líder, tu mano y los rivales; combate-ui.js lo pinta.
// Turno: robas 5 y recibes 3 de CAOS; juegas cartas; fin de turno; los rivales hacen lo que anunciaban; el bloqueo se va. Hora de cierre: a partir del turno
// DC_CIERRE el CAOS es el doble y los rivales pegan un 50 % más. Vulnerable: recibe +50 %. Débil: pega −25 %. Aturdido: pierde el turno.
'use strict';
const DC_MANO = 5, DC_MANO_MAX = 10, DC_CAOS = 3, DC_CIERRE = 6;
const DC_OBJETIVOS = { ataque: 'uno' };

function dcRival(id) {
  const D = DC_RIVALES[id];
  return dcEqEscala(dcParoEscala({ id, nombre: D.nombre ? tr(D.nombre) : tr(CFG.enemyCards[id] ? CFG.enemyCards[id].name : id), hp: D.hp, hpMax: D.hp, bloqueo: 0, fuerza: 0, vulnerable: 0, debil: 0, aturdido: 0, idx: 0, ultimo: -1, jug: null }));   // paro.js: los niveles de paro los endurecen; equipo.js, los que sois
}
// Qué anuncia el rival para su próximo turno.
function dcAnuncia(C, r) {
  const D = DC_RIVALES[r.id], J = D.jugadas;
  let k;
  if (D.orden === 'guion') { k = r.idx < J.length ? r.idx : (D.bucle || 0) + (r.idx - (D.bucle || 0)) % (J.length - (D.bucle || 0)); r.idx++; }
  else if (D.orden === 'ciclo') { k = r.idx % J.length; r.idx++; }
  else { do { k = (Math.random() * J.length) | 0; } while (J.length > 1 && k === r.ultimo); r.ultimo = k; }
  r.jug = J[k];
}
const DC_MAX_RIVALES = 5;
function dcTipoJugada(j) { return j.d ? 'ataque' : j.ref ? 'refuerzo' : j.spam ? 'spam' : j.b ? 'defensa' : j.c ? 'cura' : j.f ? 'fuerza' : 'debil'; }
// El daño que hará un rival si no cambia nada (para enseñarlo encima).
function dcDanoRival(C, r, j) { j = j || r.jug; if (!j || !j.d || dcGancho('sinAtaque', C)) return 0; let d = j.d + r.fuerza; if (r.debil) d = Math.floor(d * 0.75); if (C.turno >= C.cierre) d = Math.floor(d * 1.5); return d; }

// ---------- empezar ----------
function dcCombateNuevo(encuentro, tramo) {
  const r = DCP.run, L = DC_LIDERES[r.lider];
  const C = { tramo, rivales: encuentro.map(dcRival), bloqueo: 0, blindaje: 0, fuerza: 0, fuerzaTurno: 0, debil: 0, vulnerable: 0, caos: 0, poderes: {}, pila: shuffle(r.mazo.map(c => Object.assign({}, c))), mano: [], descartes: [], despedidas: [],
    turno: 0, tropasTurno: 0, tiposTurno: {}, ataques: 0, saltoCarga: 0, cierre: DC_CIERRE + (dcObjeto('pausa') ? dcObjeto('pausa').cierre : 0), fase: 'jugador', resultado: null, log: [], eventos: [], objetivo: null, meriendasUsadas: [] };
  // C.eventos: lo que pasó desde el último dibujo ({ t: 'dano'|'cura'|'bloqueo'|'esquiva', r: índice del rival o -1 si es el líder, n }); combate-ui los pinta como cifras flotantes y los vacía.
  // los madrugadores van arriba del mazo: salen siempre en la mano inicial
  const mad = C.pila.filter(c => dcFx(c).madrugador); if (mad.length) C.pila = C.pila.filter(c => !dcFx(c).madrugador).concat(mad);
  C.salto = Object.assign({}, L.jugada); if (dcObjeto('zanahoriaoro')) C.salto.carga = Math.max(2, C.salto.carga - dcObjeto('zanahoriaoro').carga);
  if (dcVentaja() && dcVentaja().carga) C.salto.carga = Math.max(2, C.salto.carga - dcVentaja().carga);
  C.companeros = []; C.protocolos = []; dcGancho('alSalto', C);   // los compañeros que se quedan en la mesa y los protocolos armados
  // La jugada del líder es gratis: se carga con el CAOS gastado en cartas (C.saltoCarga) y se dispara cuando llega a C.salto.carga.
  for (const rv of C.rivales) dcAnuncia(C, rv);
  if (dcObjeto('alfombrilla')) C.bloqueo += dcObjeto('alfombrilla').bloqueoInicial;
  dcVentajaReunion(C);   // ventajas.js: bloqueo y Fuerza de salida
  dcEmpiezaTurno(C);
  if (dcObjeto('cofre') && C.pila.length) { const c = C.pila.pop(); C.log.push(tr('El cofre juega {carta} gratis', { carta: dcNombre(c) })); dcResuelve(C, c, dcPrimerRival(C), true); }
  return C;
}
function dcPrimerRival(C) { return C.rivales.findIndex(r => r.hp > 0); }
function dcRoba(C, n) {
  for (let i = 0; i < n; i++) {
    if (!C.pila.length) { if (!C.descartes.length) return; C.pila = shuffle(C.descartes); C.descartes = []; }
    const c = C.pila.pop(); C.mano.push(c);
    const fx = dcFx(c); if (fx.alRobar === 'caos-1') { C.caos = Math.max(0, C.caos - 1); C.log.push(tr('{carta} te quita 1 CAOS', { carta: dcNombre(c) })); }
  }
}
function dcEmpiezaTurno(C) {
  C.turno++; DCP.run.stats.turnos++;
  // Blindaje (regla de Arkioner, 18-10-2026): mientras quede, el bloqueo no se pierde al empezar el turno; gasta un punto por turno
  if (C.turno > 1) { if (C.blindaje > 0) C.blindaje--; else C.bloqueo = 0; }
  C.fuerzaTurno = 0; C.tropasTurno = 0; C.tiposTurno = {}; C.renacido = false;
  if (C.debil) C.debil--; if (C.vulnerable) C.vulnerable--;
  C.caos = C.turno >= C.cierre ? DC_CAOS * 2 : DC_CAOS;
  if (C.turno === 1 && dcObjeto('taza')) C.caos += dcObjeto('taza').caosTurno1;
  if (C.poderes.nido) C.bloqueo += C.poderes.nido;
  if (C.turno === C.cierre) C.log.push(tr('¡HORA DE CIERRE! CAOS doble y los rivales pegan más'));
  // la mano: primero las cartas de primera hora, luego hasta llenar
  const inic = C.turno === 1 ? C.pila.filter(c => dcFx(c).primeraHora) : [];
  for (const c of inic) { C.pila.splice(C.pila.indexOf(c), 1); C.mano.push(c); }
  const V = dcVentaja();
  if (C.turno === 1 && V && V.caosInicial) C.caos += V.caosInicial;
  // Contrato indefinido: lo que se quedó en la mano no quita robo; se roban las 5 de siempre (hasta 10 en la mano)
  const extra = C.turno === 1 ? (dcObjeto('mochila') ? dcObjeto('mochila').manoInicial : 0) + (V && V.manoInicial ? V.manoInicial : 0) : 0, roba = DC_MANO + extra - (C.turno === 1 ? C.mano.length : 0);
  dcRoba(C, Math.max(0, Math.min(roba, DC_MANO_MAX - C.mano.length)));
  dcGancho('alTurno', C);
  C.fase = 'jugador';
}

// ---------- jugar ----------
function dcPuedeJugar(C, c) { const fx = dcFx(c); return C.fase === 'jugador' && !fx.injugable && dcCoste(c) <= C.caos; }
function dcNecesitaObjetivo(C, c) { const fx = dcFx(c); return (fx.dano || fx.vulnerable || fx.debil || fx.aturde) && !fx.companero && !fx.protocolo && fx.obj !== 'todos' && fx.cond !== 'atacantes' && C.rivales.filter(r => r.hp > 0).length > 1; }
// Los rivales que van a atacar este turno (para las cartas que defienden embistiendo).
function dcAtacantes(C) { return C.rivales.filter(r => r.hp > 0 && !r.aturdido && dcTipoJugada(r.jug) === 'ataque'); }
// La pasiva de la facción del líder. Animales Locos, Racha salvaje (idea de Arkioner, 19-10-2026): cada carta de un tipo jugada
// en el turno suma +1 a las cifras (daño, bloqueo, cura) de la siguiente de ese mismo tipo, hasta el tope.
function dcFaccion() { const L = DCP.run && DC_LIDERES[DCP.run.lider]; return L ? DC_FACCIONES[L.faccion] : null; }
function dcRacha(C, tipo) { const F = dcFaccion(); return F && F.racha ? Math.min(F.tope, (C.tiposTurno[tipo] || 0) * F.racha) : 0; }
// Renacer (No-Muertos): la primera carta con Despedida que juegas cada turno no se va, vuelve al descarte. Devuelve true si ha renacido.
function dcRenace(C, c) { const F = dcFaccion(); if (!F || !F.renacer || C.renacido) return false; C.renacido = true; C.log.push(tr('Renacer: {carta} vuelve', { carta: dcNombre(c) })); return true; }
// La última carta despedida (que no sea Spam) vuelve a la mano; siempre la misma, nunca al azar.
function dcResucita(C) { for (let i = C.despedidas.length - 1; i >= 0; i--) if (DC_CARTAS[C.despedidas[i].id].tipo !== 'spam') { C.mano.push(C.despedidas.splice(i, 1)[0]); return; } }
function dcDanoA(C, r, base, esTropa) {
  let d = base + C.fuerza + (esTropa ? C.fuerzaTurno + (dcObjeto('teclado') ? dcObjeto('teclado').tropaDano : 0) : 0);
  if (C.ataques === 0 && dcObjeto('gorra')) d += dcObjeto('gorra').primerAtaque;
  if (C.debil) d = Math.floor(d * 0.75);
  if (r.vulnerable) d = Math.floor(d * 1.5);
  return Math.max(0, d);
}
function dcGolpea(C, r, d, perfora) {
  const vivo = r.hp > 0, b = perfora ? 0 : Math.min(r.bloqueo, d); r.bloqueo -= b; d -= b; r.hp = Math.max(0, r.hp - d); r.golpe = (r.golpe || 0) + 1;
  C.eventos.push({ t: d > 0 ? 'dano' : 'esquiva', r: C.rivales.indexOf(r), n: d });
  if (r.hp <= 0) C.log.push(tr('{rival} cae', { rival: r.nombre }));
  if (vivo && r.hp <= 0) dcGancho('alBaja', C, r);
  return d;
}
// Juega la carta i de la mano sobre el rival `obj` (índice) si hace falta.
function dcJugar(C, i, obj) {
  const c = C.mano[i]; if (!c || !dcPuedeJugar(C, c)) return false;
  C.caos -= dcCoste(c); C.saltoCarga += dcCoste(c); C.mano.splice(i, 1);
  dcResuelve(C, c, obj, false);
  dcCompruebaFin(C);
  return true;
}
function dcResuelve(C, c, obj, gratis) {
  const D = DC_CARTAS[c.id], fx = dcFx(c), vivos = C.rivales.filter(r => r.hp > 0), extra = dcRacha(C, D.tipo) + (dcGancho('bono', C, D) || 0);
  C.tiposTurno[D.tipo] = (C.tiposTurno[D.tipo] || 0) + 1;
  dcGancho('alJugar', C, c, D, fx);
  // un compañero se sienta en la mesa y un protocolo se arma: actúan después (dcFinTurno); la carta va a los descartes
  if (fx.companero) { C.companeros.push({ id: c.id, asc: !!c.asc, niv: dcNiv(c), turnos: fx.turnos + (C.poderes.retro || 0) }); if (C.companeros.length > 3) C.companeros.shift(); C.descartes.push(c); return; }
  if (fx.protocolo) { C.protocolos.push({ id: c.id, asc: !!c.asc, niv: dcNiv(c) }); if (C.protocolos.length > 3) C.protocolos.shift(); C.descartes.push(c); return; }
  let objs = fx.cond === 'atacantes' ? dcAtacantes(C) : fx.obj === 'todos' ? vivos : [C.rivales[obj] && C.rivales[obj].hp > 0 ? C.rivales[obj] : vivos[0]].filter(Boolean);
  if (fx.dano) {
    const veces = fx.cond === 'porTropa' ? C.tropasTurno : (fx.veces || 1);
    for (let k = 0; k < veces; k++) for (const r of objs) {
      if (r.hp <= 0) continue;
      let d = dcDanoA(C, r, fx.dano + extra + (fx.porNivel ? fx.porNivel * (C.nivel || 0) : 0) + (fx.herido && DCP.run.hp * 2 <= DCP.run.hpMax ? fx.herido : 0), D.tipo === 'empleado');
      if (fx.cond === 'primerGolpe' && r.hp === r.hpMax) d *= 3;
      if (fx.cond === 'noMax' && r.hp < Math.max(...vivos.map(v => v.hp))) d *= 2;
      dcGolpea(C, r, d, fx.perfora); C.ataques++;
    }
  }
  for (const r of objs) { if (fx.vulnerable) r.vulnerable += fx.vulnerable; if (fx.debil) r.debil += fx.debil; if (fx.aturde) r.aturdido = Math.max(r.aturdido, fx.aturde); }
  if (fx.bloqueo) { C.bloqueo += fx.bloqueo + extra; C.eventos.push({ t: 'bloqueo', r: -1, n: fx.bloqueo + extra }); }
  if (fx.cura) { dcVida(fx.cura + extra); C.eventos.push({ t: 'cura', r: -1, n: fx.cura + extra }); }
  if (fx.pierde) { dcVida(-fx.pierde); C.eventos.push({ t: 'dano', r: -1, n: fx.pierde }); }
  if (fx.resucita) dcResucita(C);
  if (fx.caos) C.caos += fx.caos;
  if (fx.blindaje) C.blindaje += fx.blindaje;
  if (fx.fuerza) C.fuerza += fx.fuerza;
  if (fx.fuerzaTurno) C.fuerzaTurno += fx.fuerzaTurno;
  if (fx.carga) C.saltoCarga += fx.carga;
  if (fx.poder) C.poderes[fx.poder] = (C.poderes[fx.poder] || 0) + fx.n;
  if (fx.roba) dcRoba(C, fx.roba);
  if (D.tipo === 'empleado') C.tropasTurno++;
  if (fx.despedida && C.poderes.cementerio) { C.bloqueo += C.poderes.cementerio; C.eventos.push({ t: 'bloqueo', r: -1, n: C.poderes.cementerio }); }
  if ((fx.despedida || gratis) && !(fx.despedida && !gratis && dcRenace(C, c))) C.despedidas.push(c); else C.descartes.push(c);
}
function dcUsaSalto(C) {
  if (C.fase !== 'jugador' || C.saltoCarga < C.salto.carga) return false;
  C.saltoCarga -= C.salto.carga;
  if (C.salto.dano) { for (const r of C.rivales) if (r.hp > 0) dcGolpea(C, r, dcDanoA(C, r, C.salto.dano, false)); C.ataques++; }
  const S = C.salto;   // lo que más puede dar la jugada de un líder, además del daño y de invocar
  if (S.bloqueo) { C.bloqueo += S.bloqueo; C.eventos.push({ t: 'bloqueo', r: -1, n: S.bloqueo }); }
  if (S.blindaje) C.blindaje += S.blindaje;
  if (S.fuerzaTurno) C.fuerzaTurno += S.fuerzaTurno;
  if (S.caos) C.caos += S.caos;
  if (S.roba) dcRoba(C, S.roba);
  if (C.salto.invoca) for (let k = 0; k < C.salto.n; k++) { C.companeros.push({ id: C.salto.invoca, asc: false, turnos: dcFx({ id: C.salto.invoca }).turnos + (C.poderes.retro || 0) }); if (C.companeros.length > 3) C.companeros.shift(); } C.log.push(tr('¡{jugada}!', { jugada: tr(C.salto.nombre) }));
  dcGancho('alSalto', C, true);
  dcCompruebaFin(C); return true;
}
function dcUsaMerienda(C, i) {
  const k = DCP.run.meriendas[i], M = DC_MERIENDAS[k]; if (!M || C.fase !== 'jugador') return false;
  if (M.caos) C.caos += M.caos; if (M.roba) dcRoba(C, M.roba); if (M.cura) { dcVida(M.cura); C.eventos.push({ t: 'cura', r: -1, n: M.cura }); }
  DCP.run.meriendas.splice(i, 1); C.log.push(tr('Te tomas {merienda}', { merienda: tr(M.nombre) })); return true;
}

// ---------- fin de turno y turno de los rivales ----------
function dcFinTurno(C) {
  if (C.fase !== 'jugador') return;
  if (dcCierraTurno(C)) return;
  for (const r of C.rivales) { if (r.hp <= 0) continue; dcActuaRival(C, r); if (DCP.run.hp <= 0) break; }
  if (!dcCompruebaFin(C)) dcEmpiezaTurno(C);
}
// Tu parte del fin de turno: la mano se va (menos los indefinidos) y actúan los compañeros. Devuelve true si con eso acaba la reunión.
function dcCierraTurno(C) {
  C.fase = 'rival';
  C.mano = C.mano.filter(c => { const fx = dcFx(c); if (fx.indefinido) return true; if (DC_CARTAS[c.id].tipo === 'spam') C.despedidas.push(c); else C.descartes.push(c); return false; });
  dcActuanCompaneros(C); return dcCompruebaFin(C);
}
// Un rival hace lo que anunciaba contra el líder de C (en equipo, equipo.js elige contra quién).
function dcActuaRival(C, r) {
  if (r.aturdido) { C.eventos.push({ t: 'accion', r: C.rivales.indexOf(r), tipo: 'aturdido' }); r.aturdido--; C.log.push(tr('{rival} está rascándose', { rival: r.nombre })); r.bloqueo = 0; dcAnuncia(C, r); return; }
  const j = r.jug; r.bloqueo = 0; C.eventos.push({ t: 'accion', r: C.rivales.indexOf(r), tipo: dcTipoJugada(j) });
  if (j.d && dcDanoRival(C, r, j) > 0) { const pg = dcProtocolo(C, 'golpe'); if (pg) { C.bloqueo += pg.bloqueo; C.eventos.push({ t: 'bloqueo', r: -1, n: pg.bloqueo }); } }
  if (j.d) for (let k = 0; k < (j.n || 1); k++) {
    let d = dcDanoRival(C, r, j); if (C.vulnerable) d = Math.floor(d * 1.5);
    const b = Math.min(C.bloqueo, d); C.bloqueo -= b; d -= b; if (d > 0) C.golpeado = true; dcVida(-d); C.eventos.push({ t: d > 0 ? 'dano' : 'esquiva', r: -1, n: d });
    if (C.poderes.espinas) dcGolpea(C, r, C.poderes.espinas);
    if (DCP.run.hp <= 0) break;
  }
  if (j.b) r.bloqueo += j.b;
  if (j.c) for (const o of C.rivales) if (o.hp > 0) o.hp = Math.min(o.hpMax, o.hp + j.c);
  if (j.f) r.fuerza += j.f;
  if (j.debil) C.debil += j.debil;
  if (j.spam) { const ps = dcProtocolo(C, 'spam'); if (ps) dcGolpea(C, r, ps.dano); else for (let k = 0; k < j.spam; k++) C.descartes.push(dcCarta('spam')); }
  if (j.ref) { // como mucho DC_MAX_RIVALES en la sala (regla de Arkioner, 18-10-2026): si no cabe nadie más, la invocación falla
    const pe = C.rivales.filter(x => x.hp > 0).length < DC_MAX_RIVALES ? dcProtocolo(C, 'refuerzo') : null;
    for (let k = 0; k < (j.refN || 1); k++) {
      if (C.rivales.filter(x => x.hp > 0).length >= DC_MAX_RIVALES) { C.eventos.push({ t: 'falla', r: C.rivales.indexOf(r) }); C.log.push(tr('{rival} llama a refuerzos, pero la sala está llena', { rival: r.nombre })); break; }
      const n = dcRival(j.ref); if (pe) n.hp = Math.ceil(n.hpMax / 2); dcAnuncia(C, n); C.rivales.push(n);
    }
  }
  if (r.debil) r.debil--; if (r.vulnerable) r.vulnerable--;
  if (DCP.run.hp <= 0) return;
  dcAnuncia(C, r);
}
// Los compañeros actúan al acabar tu turno: pegan al rival con menos vida, te dan bloqueo o te curan; se van cuando se les acaban los turnos.
function dcActuanCompaneros(C) {
  for (const k of C.companeros.slice()) {
    const fx = dcFx({ id: k.id, asc: k.asc, niv: k.niv }), vivos = C.rivales.filter(r => r.hp > 0);
    C.eventos.push({ t: 'accion', r: -1, comp: C.companeros.indexOf(k) });
    if (fx.dano && vivos.length) { const r = vivos.reduce((a, b) => b.hp < a.hp ? b : a); dcGolpea(C, r, dcDanoA(C, r, fx.dano, false)); }
    if (fx.bloqueo) { C.bloqueo += fx.bloqueo; C.eventos.push({ t: 'bloqueo', r: -1, n: fx.bloqueo }); }
    if (fx.cura) { dcVida(fx.cura); C.eventos.push({ t: 'cura', r: -1, n: fx.cura }); }
    k.turnos--; if (k.turnos <= 0) { C.companeros.splice(C.companeros.indexOf(k), 1); C.log.push(tr('{n} se va a casa', { n: tr(DC_CARTAS[k.id].nombre) })); }
  }
}
// Si hay un protocolo armado de ese tipo, salta: se gasta y devuelve sus cifras (null si no hay).
function dcProtocolo(C, tipo) {
  const i = C.protocolos.findIndex(p => dcFx({ id: p.id, asc: p.asc, niv: p.niv }).protocolo === tipo); if (i < 0) return null;
  const p = C.protocolos.splice(i, 1)[0]; C.log.push(tr('Salta {n}', { n: tr(DC_CARTAS[p.id].nombre) })); return dcFx({ id: p.id, asc: p.asc, niv: p.niv });
}
function dcCompruebaFin(C) {
  if (DCP.run.hp <= 0) { C.fase = 'fin'; C.resultado = 'derrota'; return true; }
  if (!C.rivales.some(r => r.hp > 0)) { C.fase = 'fin'; C.resultado = 'victoria'; DCP.run.stats.reuniones++; DCP.meta.reuniones = (DCP.meta.reuniones || 0) + 1; dcLogrosReunion(C); if (dcObjeto('almohada')) dcVida(dcObjeto('almohada').trasReunion); dcVentajaTrasReunion(); return true; }
  return false;
}

;
// Fans Of Decks · La reunión en pantalla: rivales con su intención arriba, el líder en medio, la franja de CAOS y la mano en abanico abajo. Pinta el estado C de combate.js.
// Toques (regla de Arkioner, 19-10-2026): un toque nunca juega, solo marca la carta (y, si pide objetivo, luego tocas el rival); dos toques seguidos
// la juegan (si pide objetivo y hay varios rivales, se queda marcada y pregunta a quién: nunca al azar); arrastrarla también (arrastre.js). Mantener pulsada una carta de la mano la enseña en grande encima (la lupa); fuera de la mano abre su ficha.
// Lo que se mueve: la carta jugada vuela al centro, las cifras de daño flotan sobre quien las recibe (C.eventos), el golpeado tiembla y cada turno entra con su rótulo.
'use strict';
const DCC = { equipo: null, C: null, alFin: null, elegida: null, turnoVisto: 0, fondo: null, ocupado: 0, arrastre: null, trasArrastre: false, altoMano: 0, toque: null };
// Los tipos de carta (nombres de Arkioner, 18-10-2026): Empleado (sale, pega y vuelve), Tarea (efecto inmediato), Trámite (lo puntual del líder: bloqueo, robar, curar),
// Directiva (poder que dura la reunión), Cláusula (estorba) y Spam (basura del rival). Para la fase 1: Compañero (se queda varios turnos) y Protocolo (reacción armada).
const DC_NOMBRE_TIPO = { empleado: 'Empleado', tarea: 'Tarea', tramite: 'Trámite', directiva: 'Directiva', companero: 'Compañero', protocolo: 'Protocolo', clausula: 'Cláusula', spam: 'Spam' };
const DC_NOTA_TIPO = { empleado: 'Empleado: sale, hace su trabajo y vuelve al mazo.', tarea: 'Tarea: efecto inmediato.', tramite: 'Trámite: algo puntual de tu líder, como bloquear, robar o curarse.', directiva: 'Directiva: un poder que dura toda la reunión.', companero: 'Compañero: se queda en la mesa unos turnos y actúa solo al acabar cada turno tuyo.', protocolo: 'Protocolo: se deja armado y salta solo cuando un rival hace lo que anuncia.', clausula: 'Cláusula: una carta que estorba. Se quita en el Economato.', spam: 'Spam: basura del rival. Se tira al acabar el turno.' };
const dcEl = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

function dcEmpiezaReunion(encuentro, tramo, alFin) {
  DCC.C = dcCombateNuevo(encuentro, tramo); DCC.alFin = alFin; DCC.elegida = null; DCC.turnoVisto = 0; DCC.fondo = tramo; DCC.altoMano = 0;
  DCC.C.eventos.length = 0;
  dcMuestra('dc-combate'); dcPintaCombate();
}
function dcBarraVida(hp, max, bloqueo) {
  const b = dcEl('div', 'dc-vida'); const f = dcEl('i'); f.style.width = Math.round(100 * hp / max) + '%'; if (hp / max < 0.3) f.classList.add('dc-vida-baja');
  b.append(f, dcEl('span', '', hp + ' / ' + max));
  if (bloqueo) { const bl = dcEl('b', 'dc-bloqueo'); bl.append(dcSvg('defensa'), dcEl('span', '', String(bloqueo))); bl.title = tr('Bloqueo: para {n} de daño este turno', { n: bloqueo }); b.append(bl); }
  return b;
}
function dcEstado(cls, icono, texto) { const e = dcEl('span', 'dc-est ' + cls); e.append(dcSvg(icono), dcEl('span', '', texto)); return e; }
function dcEstados(o) {
  const e = dcEl('div', 'dc-estados');
  if (o.fuerza) e.append(dcEstado('dc-est-fuerza', 'fuerza', tr('Fuerza') + ' ' + o.fuerza));
  if (o.vulnerable) e.append(dcEstado('dc-est-vul', 'ataque', tr('Vulnerable') + ' ' + o.vulnerable));
  if (o.debil) e.append(dcEstado('dc-est-deb', 'debil', tr('Débil') + ' ' + o.debil));
  if (o.aturdido) e.append(dcEstado('dc-est-atu', 'aturdido', tr('Aturdido')));
  return e;
}
// Los efectos activos del líder, para que se vea qué tiene encima: los que duran toda la reunión (directivas, fuerza) van lisos;
// los que se van al acabar el turno (fuerza del turno, racha de empleados, débil, vulnerable) llevan un reloj. Al tocar uno, lo explica.
const DC_PODER_ICONO = { nido: 'defensa', espinas: 'ataque' };
// Lo que significa cada palabra clave (sale al ver una carta en grande).
const DC_GLOSARIO = { indefinido: 'Contrato indefinido: si no la juegas, se queda en tu mano al acabar el turno (y robas tus 5 cartas igual).', despedida: 'Despedida: al jugarla se va hasta el final de la reunión.', madrugador: 'Madrugador: siempre está en tu mano inicial.', blindaje: 'Blindaje: durante esos turnos tu bloqueo no se pierde al empezar el turno; se acumula.' };
function dcPoderCarta(k) { for (const id in DC_CARTAS) if (DC_CARTAS[id].fx && DC_CARTAS[id].fx.poder === k) return DC_CARTAS[id]; return null; }
function dcEfecto(cls, icono, texto, n, explica, turno) {
  const e = dcEl('span', 'dc-est dc-efecto ' + cls); e.append(dcSvg(icono), dcEl('span', '', texto), dcEl('b', '', String(n)));
  if (turno) e.append(dcSvg('reloj'));
  e.title = explica; e.onclick = ev => { ev.stopPropagation(); toast(explica); }; return e;
}
function dcEfectosLider(C) {
  const e = dcEl('div', 'dc-estados dc-efectos');
  for (const k in C.poderes) { const D = dcPoderCarta(k); if (!D || !C.poderes[k]) continue; e.append(dcEfecto('dc-est-fijo', DC_PODER_ICONO[k] || 'fuerza', tr(D.nombre), C.poderes[k], tr('Directiva, toda la reunión.') + ' ' + tr(D.texto, { n: C.poderes[k] }))); }
  if (C.blindaje) e.append(dcEfecto('dc-est-blindaje', 'defensa', tr('Blindaje'), C.blindaje, tr('Blindaje: tu bloqueo se conserva durante {n} turnos más.', { n: C.blindaje }), true));
  if (C.fuerza) e.append(dcEfecto('dc-est-fuerza', 'fuerza', tr('Fuerza'), '+' + C.fuerza, tr('Fuerza: tus golpes pegan {n} más durante toda la reunión.', { n: C.fuerza })));
  if (C.fuerzaTurno) e.append(dcEfecto('dc-est-turno', 'fuerza', tr('Empleados'), '+' + C.fuerzaTurno, tr('Tus empleados pegan {n} más hasta el fin del turno.', { n: C.fuerzaTurno }), true));
  const F = dcFaccion();   // la pasiva de la facción: una racha por tipo de carta jugado este turno
  if (F && F.racha) for (const t in C.tiposTurno) { const n = dcRacha(C, t); if (n) e.append(dcEfecto('dc-est-turno dc-tipo-' + t, 'refuerzo', tr(DC_NOMBRE_TIPO[t]), '+' + n, tr(F.pasiva) + ': ' + tr('la próxima carta de tipo {tipo} de este turno suma {n} a su daño, bloqueo o cura.', { tipo: tr(DC_NOMBRE_TIPO[t]), n }), true)); }
  for (const x of dcGancho('estados', C) || []) e.append(dcEfecto(x.cls, x.icono, x.texto, x.n, x.explica, x.turno));
  if (F && F.renacer) e.append(dcEfecto('dc-est-fijo', 'cura', tr(F.pasiva), C.renacido ? 0 : 1, tr(F.texto), true));
  if (C.debil) e.append(dcEfecto('dc-est-deb', 'debil', tr('Débil'), C.debil, tr(C.debil === 1 ? 'Débil: pegas un 25 % menos este turno.' : 'Débil: pegas un 25 % menos durante {n} turnos.', { n: C.debil }), true));
  if (C.vulnerable) e.append(dcEfecto('dc-est-vul', 'ataque', tr('Vulnerable'), C.vulnerable, tr(C.vulnerable === 1 ? 'Vulnerable: recibes un 50 % más de daño este turno.' : 'Vulnerable: recibes un 50 % más de daño durante {n} turnos.', { n: C.vulnerable }), true));
  return e;
}
function dcPintaRival(C, r, i) {
  const D = DC_RIVALES[r.id]; dcDescubre('r', r.id);
  const d = dcEl('div', 'dc-rival' + (D.jefe ? ' dc-rival-jefe' : D.elite ? ' dc-rival-elite' : '') + (r.hp <= 0 ? ' dc-ko' : '') + (dcApunta(C) && r.hp > 0 ? ' dc-elige' : ''));
  d.dataset.rival = i;
  const j = r.jug, tipo = dcTipoJugada(j), I = DC_INTENCION[tipo];
  const it = dcEl('div', 'dc-intencion dc-int-' + tipo); it.style.setProperty('--ic', I[1]);
  let txt = ''; if (tipo === 'ataque') txt = dcDanoRival(C, r) + (j.n > 1 ? ' ×' + j.n : ''); else if (tipo === 'defensa') txt = String(j.b); else if (tipo === 'cura') txt = '+' + j.c; else if (tipo === 'refuerzo') txt = '+' + (j.refN || 1); else if (tipo === 'spam') txt = String(j.spam || 1);
  it.append(dcSvg(r.aturdido ? 'aturdido' : tipo)); if (txt && !r.aturdido) it.append(dcEl('span', '', txt));
  it.title = tr(r.aturdido ? 'Pierde el turno' : I[2]);
  const arte = dcEl('div', 'dc-rival-arte'); arte.append(dcSprite(D.arte, D.alto || (D.jefe ? 110 : D.elite ? 92 : 72)));
  d.append(it, arte, dcEl('b', 'dc-nombre', r.nombre), dcBarraVida(r.hp, r.hpMax, r.bloqueo), dcEstados(r));
  if (DCC.equipo && r.hp > 0) d.append(dcEqBlanco(r));   // en equipo: a quién va
  d.onclick = () => { if (dcApunta(C) && r.hp > 0) { const k = DCC.elegida; DCC.elegida = null; dcAnimaCarta(k, i); dcHaz(C, { a: 'carta', i: k, obj: i }); dcTrasJugada(); } };
  return d;
}
// Los compañeros sentados en la mesa (con los turnos que les quedan) y los protocolos armados.
function dcPintaEquipo(C) {
  const e = dcEl('div', 'dc-equipo');
  for (const k of C.companeros) { const D = DC_CARTAS[k.id], d = dcEl('span', 'dc-comp'); d.append(dcSprite(D.arte, 34), dcEl('b', '', String(k.turnos))); d.title = tr(D.nombre) + ': ' + dcTextoCarta({ id: k.id, asc: k.asc, niv: k.niv }); e.append(d); }
  for (const k of C.protocolos) { const D = DC_CARTAS[k.id], d = dcEl('span', 'dc-prot'); d.append(dcSvg('defensa'), dcEl('span', '', tr(D.nombre))); d.title = dcTextoCarta({ id: k.id, asc: k.asc, niv: k.niv }); e.append(d); }
  return e;
}
function dcPintaCombate() {
  const C = DCC.C, r = DCP.run, L = DC_LIDERES[r.lider], s = document.getElementById('dc-combate');
  s.textContent = ''; s.classList.toggle('dc-cierre-on', C.turno >= C.cierre);
  // arriba: turno y hora de cierre
  const cab = dcEl('div', 'dc-cabecera');
  const t1 = dcEl('span', 'dc-turno'); t1.append(dcSvg('reloj'), dcEl('span', '', tr('Turno {n}', { n: C.turno })));
  const t2 = dcEl('span', C.turno >= C.cierre ? 'dc-cierre' : 'dc-cierre-aviso', C.turno >= C.cierre ? tr('HORA DE CIERRE') : tr('Cierre en el turno {n}', { n: C.cierre }));
  cab.append(t1, t2);
  // los rivales
  // los derrotados se van de la mesa: solo se pinta (y se desvanece) el que acaba de caer, para que se vea el golpe
  const golpeados = new Set(C.eventos.filter(e => e.r >= 0 && e.t !== 'accion').map(e => e.r)), vivos = C.rivales.filter(x => x.hp > 0).length;
  const top = dcEl('div', 'dc-rivales' + (vivos >= 5 ? ' dc-rivales-lleno' : vivos > 2 ? ' dc-rivales-muchos' : ''));
  C.rivales.forEach((rv, i) => { if (rv.hp > 0) top.append(dcPintaRival(C, rv, i)); else if (golpeados.has(i)) { const d = dcPintaRival(C, rv, i); d.classList.add('dc-sale'); top.append(d); } });
  // en medio: el líder
  const med = dcEl('div', 'dc-lider');
  const lsp = dcEl('div', 'dc-lider-arte'); lsp.append(dcSprite(L.arte, 92));
  const inf = dcEl('div', 'dc-lider-info');
  inf.append(dcEl('b', 'dc-nombre', tr(L.nombre)), dcBarraVida(r.hp, r.hpMax, C.bloqueo), dcEfectosLider(C));
  if (C.companeros.length || C.protocolos.length) inf.append(dcPintaEquipo(C));
  // con más de 5 objetos van en dibujos pequeños para no comerse la mesa (tocar uno dice qué es y qué hace)
  const mini = r.objetos.length > 5, objs = dcEl('div', 'dc-objetos' + (mini ? ' dc-objetos-mini' : ''));
  for (const k of r.objetos) { const O = DC_OBJETOS[k], o = mini ? dcIcono('+', O.rar, 26, O.mini) : dcEl('span', 'dc-chip dc-chip-' + O.rar, tr(O.nombre)); o.title = tr(O.nombre) + ': ' + tr(O.texto); o.onclick = ev => { ev.stopPropagation(); toast(mini ? tr(O.nombre) + ': ' + tr(O.texto) : tr(O.texto)); }; objs.append(o); }
  if (r.objetos.length) inf.append(objs);
  med.append(lsp, inf);
  // acciones: la jugada del líder y las meriendas
  const acc = dcEl('div', 'dc-acciones');
  const listo = C.saltoCarga >= C.salto.carga, salto = dcEl('button', 'dc-boton dc-salto' + (listo ? ' dc-salto-listo' : ''));
  salto.style.setProperty('--carga', Math.min(1, C.saltoCarga / C.salto.carga)); salto.append(dcSvg('salto'), dcEl('span', '', tr(C.salto.nombre)), dcEl('small', '', listo ? tr('¡Gratis!') : Math.min(C.saltoCarga, C.salto.carga) + '/' + C.salto.carga + ' CAOS'));
  salto.disabled = C.fase !== 'jugador' || !listo; salto.title = tr(C.salto.texto, C.salto);
  salto.onclick = () => { if (dcHaz(C, { a: 'salto' })) { play('zap'); dcTrasJugada(); } };
  acc.append(salto);
  r.meriendas.forEach((k, i) => { const b = dcEl('button', 'dc-boton dc-merienda'); b.append(dcSvg('merienda'), dcEl('span', '', tr(DC_MERIENDAS[k].nombre))); b.title = tr(DC_MERIENDAS[k].texto); b.disabled = C.fase !== 'jugador'; b.onclick = () => { if (dcUsaMerienda(C, i)) { play('heal'); dcTrasJugada(); } }; acc.append(b); });
  const log = dcEl('div', 'dc-log', C.log.slice(-2).join(' · '));
  // la franja: CAOS, pilas y fin de turno
  const franja = dcEl('div', 'dc-franja');
  const caos = dcEl('div', 'dc-caos' + (C.caos === 0 ? ' dc-caos-vacio' : '')); caos.append(dcEl('b', '', String(C.caos)), dcEl('small', '', 'CAOS'));
  const pilas = dcEl('div', 'dc-pilas');
  const bp = dcEl('button', 'dc-pila'); bp.append(dcSvg('mazo'), dcEl('span', '', String(C.pila.length))); bp.title = tr('Mazo'); bp.onclick = () => dcVerCartas(tr('Mazo (sin orden)'), shuffle(C.pila.slice()));
  const bd = dcEl('button', 'dc-pila dc-pila-desc'); bd.append(dcSvg('mazo'), dcEl('span', '', String(C.descartes.length))); bd.title = tr('Descartes'); bd.onclick = () => dcVerCartas(tr('Descartes'), C.descartes);
  pilas.append(bp, bd);
  const fin = dcEl('button', 'dc-boton dc-fin', tr('FIN DE TURNO')); fin.disabled = C.fase !== 'jugador';
  fin.onclick = () => { DCC.elegida = null; play('dcFinTurno'); dcHaz(C, { a: 'fin' }); dcTrasJugada(); };
  if (DCC.equipo) dcEqBotonFin(fin);   // equipo-ui.js: en equipo, «listo» hasta que acaban todos
  franja.append(caos, fin, pilas);
  // la mano, en abanico
  const mano = dcEl('div', 'dc-mano'); const n = C.mano.length, ancho = Math.max(280, s.clientWidth - 40), wc = ancho < 400 ? 84 : ancho < 500 ? 96 : 104;
  mano.style.setProperty('--wc', wc + 'px'); mano.style.setProperty('--sol', n > 1 ? Math.max(0, (n * wc + (n - 1) * 6 - ancho) / (n - 1)).toFixed(1) + 'px' : '0px');
  C.mano.forEach((c, i) => {
    const fx = dcFx(c), racha = fx.dano || fx.bloqueo || fx.cura ? dcRacha(C, DC_CARTAS[c.id].tipo) + (dcGancho('bono', C, DC_CARTAS[c.id]) || 0) : 0;
    const el = dcPintaCarta(c, { enMano: true, jugable: dcPuedeJugar(C, c), elegida: DCC.elegida === i, racha, rabia: dcRabiaCarta(C, c), al: () => dcTocaCarta(i) });
    const k = i - (n - 1) / 2; el.style.setProperty('--rot', (k * 3.5) + 'deg'); el.style.setProperty('--ty', (Math.abs(k) * 5) + 'px'); el.dataset.mano = i;
    mano.append(el);
  });
  const marcada = DCC.elegida !== null && C.mano[DCC.elegida], aviso = dcEl('div', 'dc-aviso', !marcada ? '' : dcNecesitaObjetivo(C, marcada) ? tr('¿A quién? Toca un rival o arrastra la carta') : tr('Tócala otra vez para jugarla o arrástrala'));
  const z = dcEl('div', 'dc-escala'); z.append(cab); if (DCC.equipo) z.append(dcEqBanda()); z.append(top, med, acc, log, franja, aviso, mano); s.append(z); dcArrastreMano(mano);   // en equipo, los demás arriba (equipo-ui.js)
  const reparte = C.turno !== DCC.turnoVisto;   // turno nuevo: la mano entra repartida desde el mazo (combate-anim.js)
  dcPonFondo(z, DCC.fondo); // el fondo va dentro de lo que se escala, pegado abajo, para que la mesa quede bajo los rivales en cualquier pantalla
  // la mano guarda su alto aunque se quede vacía, para que no se mueva nada de la pantalla (regla de Arkioner, 18-10-2026)
  if (n) DCC.altoMano = Math.max(DCC.altoMano || 0, mano.offsetHeight); if (DCC.altoMano) mano.style.minHeight = DCC.altoMano + 'px';
  dcEscala(s, z); if (DC_VIGIA) { DC_VIGIA.disconnect(); [...z.children].forEach(c => DC_VIGIA.observe(c)); }
  if (DCC.elegida !== null) s.onclick = ev => { if (!ev.target.closest('.dc-rival, .dc-carta')) { DCC.elegida = null; dcPintaCombate(); } }; else s.onclick = null;
  // lo que pasó desde el último dibujo se anima en orden; mientras los rivales actúan no se toca nada
  const dur = dcPintaEventos(C);
  if (dur) { s.classList.add('dc-ocupado'); const mio = ++DCC.ocupado; setTimeout(() => { if (DCC.ocupado === mio) s.classList.remove('dc-ocupado'); }, dur); }
  if (reparte) dcReparteMano(mano, Math.max(0, dur - 200));
  if (C.turno !== DCC.turnoVisto) { DCC.turnoVisto = C.turno; const t = C.turno; setTimeout(() => { if (DCC.C === C) dcRotulo(t >= C.cierre ? tr('HORA DE CIERRE') : tr('Turno {n}', { n: t }), t >= C.cierre); }, Math.max(0, dur - 350)); }
  return dur;
}
// La reunión está pensada para 540×960; en pantallas más bajas (móviles pequeños, PC apaisado) se encoge entera para que quepa sin cortar nada.
function dcEscala(s, z) {
  const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return; s.scrollTop = 0; // que nada la desplace (al enfocar una carta de abajo)
  z.style.transform = ''; z.style.width = W + 'px'; z.style.height = 'auto';
  const fila = z.querySelector('.dc-rivales'), rv = fila ? [...fila.children].filter(e => e.classList.contains('dc-rival')) : [];
  const anchoFila = rv.reduce((a, e) => a + e.offsetWidth, 0) + Math.max(0, rv.length - 1) * (parseFloat(getComputedStyle(fila || z).columnGap) || 0) + 20; // con la sala llena, que quepan los cinco
  const k = Math.min(1, (H - 2) / Math.max(1, z.offsetHeight), W / Math.max(W, anchoFila)); // 2 px de margen por el redondeo
  z.style.width = (W / k) + 'px'; z.style.height = (H / k) + 'px'; z.style.transform = k < 1 ? 'scale(' + k + ')' : '';
}
function dcReescala() { const s = document.getElementById('dc-combate'), z = s && !s.hidden && s.querySelector(':scope > .dc-escala'); if (z) dcEscala(s, z); }
addEventListener('resize', dcReescala);
// si algo cambia de alto después de pintar (una fuente que llega tarde, un texto que crece), se vuelve a escalar
const DC_VIGIA = typeof ResizeObserver === 'function' ? new ResizeObserver(dcReescala) : null;
// ¿La carta marcada pide objetivo? Entonces los rivales se pueden tocar para jugarla.
function dcApunta(C) { const c = DCC.elegida !== null && C.mano[DCC.elegida]; return !!c && dcNecesitaObjetivo(C, c); }
function dcTocaCarta(i) {
  const C = DCC.C, c = C.mano[i];
  if (!dcPuedeJugar(C, c)) { play('deny'); toast(dcFx(c).injugable ? tr('Esa carta no se puede jugar') : tr('No tienes CAOS suficiente')); const el = document.querySelector('.dc-mano .dc-carta[data-mano="' + i + '"]'); if (el) { el.classList.add('dc-niega'); setTimeout(() => el.classList.remove('dc-niega'), 400); } return; }
  const ahora = Date.now(), doble = DCC.toque && DCC.toque.i === i && ahora - DCC.toque.t < 450; DCC.toque = doble ? null : { i, t: ahora };
  // un toque solo la marca (o la desmarca si ya lo estaba y no es el segundo de un doble toque)
  if (!doble) { DCC.elegida = DCC.elegida === i ? null : i; play('select'); dcPintaCombate(); return; }
  if (dcNecesitaObjetivo(C, c)) { DCC.elegida = i; play('select'); dcPintaCombate(); return; }   // con varios rivales, nunca al azar: se queda marcada y pregunta a quién
  DCC.elegida = null; dcAnimaCarta(i, dcPrimerRival(C)); dcHaz(C, { a: 'carta', i, obj: dcPrimerRival(C) }); dcTrasJugada();
}
// Lo que hace el jugador: en solitario se aplica ya; en equipo se manda a la sala y se aplica cuando llega en orden (equipo.js).
function dcHaz(C, a) {
  if (DCC.equipo) return dcEqManda(a);
  if (a.a === 'carta') return dcJugar(C, a.i, a.obj);
  if (a.a === 'salto') return dcUsaSalto(C);
  if (a.a === 'fin') dcFinTurno(C); return true;
}
function dcTrasJugada() {
  const C = DCC.C;
  const dur = dcPintaCombate() || 0;
  if (C.fase === 'fin' && !DCC.equipo) setTimeout(() => DCC.alFin(C.resultado, C), Math.max(900, dur + 500));
}
// Una carta pintada: coste, dibujo, nombre y texto. Mantener pulsada la amplía.
// La Fuerza (y la de los empleados del turno) que se suma al daño de la carta en mano.
function dcRabiaCarta(C, c) { const fx = dcFx(c); return fx.dano && !fx.protocolo ? C.fuerza + (DC_CARTAS[c.id].tipo === 'empleado' ? C.fuerzaTurno : 0) : 0; }
function dcPintaCarta(c, o = {}) {
  dcDescubre('c', c.id);   // vista una vez, sale en la Biblioteca
  const D = DC_CARTAS[c.id], d = dcEl('button', 'dc-carta dc-rar-' + D.rar + ' dc-tipo-' + D.tipo + (o.jugable === false ? ' dc-nojugable' : '') + (o.elegida ? ' dc-elegida' : '') + (c.asc ? ' dc-asc dc-niv-' + dcNiv(c) : '') + (o.grande ? ' dc-grande' : ''));
  const R = RARITY[D.rar] || RARITY.basic; d.style.setProperty('--rc', R[1]); d.style.setProperty('--ro', R[2]);
  if (!dcFx(c).injugable) d.append(dcEl('span', 'dc-coste', String(dcCoste(c))));
  const arte = dcEl('div', 'dc-arte'); arte.append(dcArteCarta(c, o.grande ? 72 : 46)); d.append(arte);
  const cab = dcEl('div', 'dc-ccab'); cab.append(dcEl('b', 'dc-cnombre', dcNombre(c)), dcEl('small', 'dc-ctipo', tr(DC_NOMBRE_TIPO[D.tipo]) + (o.grande ? ' · ' + tr(R[0]) : '')));
  const tx = dcEl('span', 'dc-ctexto'), txi = dcEl('span', 'dc-ctexto-in'); txi.innerHTML = dcMarcaClaves(o.resalta ? dcTextoCartaHTML(c, o.resalta) : dcEscHTML(dcTextoCarta(c, o.rabia))); tx.append(txi); d.append(cab, tx);   // claves.js marca las palabras clave
  if (o.racha) { const b = dcEl('span', 'dc-racha ol', '+' + o.racha); b.title = tr('Racha salvaje'); d.append(b); }   // la pasiva le suma esto a sus cifras
  if (o.resalta && o.resalta.has('coste')) { const co = d.querySelector('.dc-coste'); if (co) co.classList.add('dc-cambio'); }
  if (o.al) d.onclick = o.al;
  if (o.enMano) return d;   // en la mano, mantenerla pulsada la enseña en grande sobre el dedo (la lupa de arrastre.js), sin ventana
  let t = null; const abre = () => { t = setTimeout(() => { t = null; if (!DCC.arrastre) dcVerCarta(c); }, 450); }, cierra = () => { if (t) clearTimeout(t); t = null; };
  d.addEventListener('pointerdown', abre); d.addEventListener('pointerup', cierra); d.addEventListener('pointerleave', cierra); d.addEventListener('pointercancel', cierra);
  return d;
}
function dcVerCarta(c) {
  const v = dcVentana(dcNombre(c)); const g = dcPintaCarta(c, { grande: true }); g.onclick = null;
  v.append(g, dcEl('p', 'dc-nota', tr(DC_NOTA_TIPO[DC_CARTAS[c.id].tipo])));
  for (const k of dcClavesEn(dcTextoCarta(c))) v.append(dcEl('p', 'dc-nota dc-glosario', tr(DC_GLOSARIO[k])));
  if (dcPuedeSubir(c)) { const a = dcEl('button', 'btn-ghost ol dc-ver-ascenso', tr('VER ASCENSO')); a.onclick = () => dcVerAscenso(c, null, () => dcVerCarta(c)); v.append(a); }
  const b = dcEl('button', 'btn-ghost ol', tr('CERRAR')); b.onclick = dcCierraVentana; v.append(b);
}
// Una ventana encima de todo (una sola a la vez).
function dcVentana(titulo) {
  dcCierraVentana();
  const velo = dcEl('div', 'dc-velo'); velo.id = 'dc-velo'; const caja = dcEl('div', 'dc-ventana'); caja.append(dcEl('h3', 'ol', titulo)); velo.append(caja);
  velo.onclick = ev => { if (ev.target === velo) dcCierraVentana(); };
  document.getElementById('stage').append(velo); return caja;
}
function dcCierraVentana() { const v = document.getElementById('dc-velo'); if (v) v.remove(); }

;
// Fans Of Decks · Ascensos (subir un nivel) y listas de cartas: el antes y el después de ascender una carta (con lo que cambia marcado), elegir cuál ascender y la ventana que lista cartas.
'use strict';
// El ascenso de una carta (un nivel más: Becario → Junior, y con el flag de niveles Senior y CEO): la carta de ahora, la de después con lo que cambia marcado, y la lista de cambios.
// alConfirmar (si hay) asciende; alOtra vuelve a la lista o a la carta.
const DC_ETIQUETA_FX = { coste: 'Coste', dano: 'Daño', veces: 'Veces', bloqueo: 'Bloqueo', cura: 'Cura', roba: 'Roba', caos: 'CAOS', vulnerable: 'Vulnerable', debil: 'Débil', aturde: 'Aturde', fuerza: 'Fuerza', fuerzaTurno: 'Fuerza del turno', blindaje: 'Blindaje', n: 'Cifra' };
const DC_PALABRA_CAMBIO = { despedida: ['Ya no se despide: vuelve al mazo', 'Despedida: se va al jugarla'], indefinido: ['Ya no se queda en la mano', 'Contrato indefinido: si no la juegas, se queda en tu mano'], madrugador: ['Ya no madruga', 'Madrugador: siempre en tu mano inicial'] };
function dcVerAscenso(c, alConfirmar, alOtra) {
  const v = dcVentana(tr('Ascenso: {n}', { n: dcNombre(c) })), cambios = dcCambiosAscenso(c), resalta = new Set(cambios.map(x => x.k));
  const fila = dcEl('div', 'dc-ascenso');
  const antes = dcEl('div', 'dc-ascenso-col'); antes.append(dcEl('small', '', tr('Ahora') + (dcMaxNivel() > 1 ? ' · ' + dcNombreNivel(dcNiv(c)) : '')), dcPintaCarta({ id: c.id, asc: dcNiv(c) >= 1, niv: dcNiv(c) }, { grande: true }));
  const fl = dcEl('div', 'dc-ascenso-flecha'); fl.append(dcSvg('fuerza'));
  const despues = dcEl('div', 'dc-ascenso-col dc-ascenso-nueva'); despues.append(dcEl('small', '', dcNombreNivel(dcNiv(c) + 1)), dcPintaCarta({ id: c.id, asc: true, niv: dcNiv(c) + 1 }, { grande: true, resalta }));
  fila.append(antes, fl, despues); v.append(fila);
  const lista = dcEl('div', 'dc-cambios');
  for (const x of cambios) {
    const ch = dcEl('span', 'dc-cambio-chip');
    if (DC_PALABRA_CAMBIO[x.k]) ch.textContent = tr(DC_PALABRA_CAMBIO[x.k][x.despues ? 1 : 0]);
    else { ch.append(dcEl('span', '', tr(DC_ETIQUETA_FX[x.k] || x.k) + ' '), dcEl('s', '', String(x.antes)), dcEl('b', '', ' ' + String(x.despues))); }
    lista.append(ch);
  }
  v.append(lista);
  if (alConfirmar) { const b = dcEl('button', 'btn-big ol dc-ascender', tr('ASCENDER')); b.onclick = () => { dcCierraVentana(); alConfirmar(); }; v.append(b); }
  const o = dcEl('button', 'btn-ghost ol', tr(alConfirmar ? 'OTRA CARTA' : 'CERRAR')); o.onclick = () => { dcCierraVentana(); if (alOtra) alOtra(); }; v.append(o);
}
// Elegir qué carta ascender: la lista, y al tocar una, su ascenso para confirmarlo.
function dcEligeAscenso(alHecho) {
  const r = DCP.run, cands = r.mazo.filter(dcPuedeSubir);
  dcVerCartas(tr('¿Qué carta asciendes?'), cands, c => dcVerAscenso(c, () => { dcSube(c); alHecho(c); }, () => dcEligeAscenso(alHecho)), { mejoradas: true });
}
// o.mejoradas: con el interruptor «Ver mejoradas» cada carta se pinta como quedará ascendida, con los cambios marcados (se recuerda mientras dura la sesión).
function dcVerCartas(titulo, cartas, alElegir, o = {}) {
  const v = dcVentana(titulo), g = dcEl('div', 'dc-rejilla');
  let mejoradas = !!(o.mejoradas && DCC.verMejoradas);
  const pinta = () => {
    g.textContent = ''; if (!cartas.length) g.append(dcEl('p', 'dc-nota', tr('No hay cartas aquí')));
    cartas.forEach(c => {
      const m = mejoradas && dcPuedeSubir(c), cc = m ? { id: c.id, asc: true, niv: dcNiv(c) + 1 } : c;
      g.append(dcPintaCarta(cc, { resalta: m ? new Set(dcCambiosAscenso(c).map(x => x.k)) : undefined, al: alElegir ? () => { dcCierraVentana(); alElegir(c); } : () => dcVerCarta(cc) }));
    });
  };
  if (o.mejoradas) {
    const t = dcEl('button', 'dc-toggle'), caja = dcEl('span', 'dc-toggle-caja'); caja.append(dcSvg('check')); t.append(caja, dcEl('span', '', tr('Ver mejoradas')));
    const refresca = () => t.classList.toggle('dc-toggle-on', mejoradas); refresca();
    t.onclick = () => { mejoradas = !mejoradas; DCC.verMejoradas = mejoradas; play('select'); refresca(); pinta(); };
    v.append(t);
  }
  pinta(); v.append(g);
  const b = dcEl('button', 'btn-ghost ol', tr(alElegir ? 'MEJOR NO' : 'CERRAR')); b.onclick = dcCierraVentana; v.append(b);
}

;
// Fans Of Decks · Las animaciones de la reunión: el rival que embiste, se escuda o manda Spam, los impactos, las cifras flotantes
// y los iconos que vuelan, con sus sonidos (js/sonido.js); la carta jugada que vuela a su blanco, el reparto de la mano y los rótulos. combate-ui.js llama a dcPintaEventos después de pintar; mientras dura, la mano no responde (.dc-ocupado).
'use strict';
// Lo que pasó, animado en orden: cada 'accion' de un rival (o compañero) abre un tramo de medio segundo en el que ese actor se mueve y,
// un poco después, caen sus cifras (daño, cura, bloqueo) con su icono sobre quien las recibe; el golpeado tiembla. Devuelve lo que dura todo.
const DC_PASO = 520;
function dcPintaEventos(C) {
  const s = document.getElementById('dc-combate'), evs = C.eventos.splice(0);
  let total = 0, t = 0, enTramo = false, k = 0, lider = false;
  for (const e of evs) {
    if (e.t === 'accion') { t = total; total += DC_PASO; enTramo = true; k = 0; dcAnimaAccion(s, e, t + 40); continue; }
    const retardo = (enTramo ? t + 230 : 140) + k * 110; k++;
    dcAnimaEvento(s, e, retardo);
    if (!enTramo && e.t === 'dano' && e.r >= 0 && !lider) { lider = true; dcClase(s.querySelector('.dc-lider-arte'), 'dc-brinca', 60); }
  }
  if (!enTramo && evs.length) total = 400 + k * 110;
  // el rival que cae: destello, estallido de chispas y su sonido, a la vez que se desvanece (.dc-sale)
  s.querySelectorAll('.dc-rival.dc-sale').forEach(rv => setTimeout(() => { play('dcKO'); dcOnda(rv.querySelector('.dc-rival-arte'), '#ffffff'); }, 720));
  return total ? total + 250 : 0;
}
function dcClase(el, cls, retardo, dura) { if (!el) return; setTimeout(() => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), dura || 700); }, retardo || 0); }
// El actor se mueve: el rival embiste, se escuda, cura, manda el sobre de Spam, se potencia…; el compañero brinca.
function dcAnimaAccion(s, e, retardo) {
  if (e.comp !== undefined) return dcClase(s.querySelectorAll('.dc-comp')[e.comp], 'dc-brinca', retardo);
  const rv = s.querySelector('.dc-rival[data-rival="' + e.r + '"]'); if (!rv) return;
  dcClase(rv, 'dc-acto-' + e.tipo, retardo);
  setTimeout(() => play({ ataque: 'dcEmbiste', spam: 'dcPapel', defensa: 'dcEscudo', cura: 'heal', refuerzo: 'dcPoder', fuerza: 'dcPoder', debil: 'dcDebil', aturdido: 'deny' }[e.tipo] || 'pop'), retardo);
  if (e.tipo === 'spam') setTimeout(() => dcVuela(rv.querySelector('.dc-rival-arte'), s.querySelector('.dc-pila-desc'), 'spam', '#f3a6ff'), retardo + 120);
  if (e.tipo === 'ataque') setTimeout(() => dcVuela(rv.querySelector('.dc-rival-arte'), s.querySelector(e.blanco !== undefined ? '.dc-eq-jug[data-j="' + e.blanco + '"] .dc-eq-arte' : '.dc-lider-arte'), 'ataque', '#ff4b5c', 260), retardo + 60);
  if (e.tipo === 'cura' || e.tipo === 'refuerzo') setTimeout(() => dcImpacto(rv.querySelector('.dc-rival-arte'), e.tipo), retardo + 150);
}
// Una cifra flotante con su icono sobre quien la recibe.
function dcAnimaEvento(s, e, retardo) {
  const obj = e.j !== undefined ? s.querySelector('.dc-eq-jug[data-j="' + e.j + '"] .dc-eq-arte') : e.r < 0 ? s.querySelector('.dc-lider-arte') : s.querySelector('.dc-rival[data-rival="' + e.r + '"] .dc-rival-arte'); if (!obj) return;
  setTimeout(() => {
    const f = dcEl('span', 'dc-flot dc-flot-' + (e.t === 'falla' ? 'esquiva' : e.t), e.t === 'dano' ? '−' + e.n : e.t === 'cura' ? '+' + e.n : e.t === 'bloqueo' ? '+' + e.n : e.t === 'falla' ? tr('Sala llena') : tr('Bloqueado'));
    obj.append(f); setTimeout(() => f.remove(), 1300);
    if (e.t !== 'falla') dcImpacto(obj, e.t === 'dano' ? 'ataque' : e.t === 'cura' ? 'cura' : 'defensa');
    if (e.t === 'dano') dcClase(obj.parentElement, 'dc-tiembla', 0, 450);
    if (e.t === 'dano' && e.n >= 10) { dcClase(s.querySelector('.dc-escala'), 'dc-temblor', 0, 420); play('dcGolpeGordo'); }   // los golpes gordos sacuden la sala
    else play(e.t === 'dano' ? (e.r < 0 ? 'dcAuch' : 'dcGolpe') : e.t === 'bloqueo' ? 'dcEscudo' : e.t === 'cura' ? 'heal' : e.t === 'falla' ? 'deny' : 'clank');
  }, retardo);
}
// Un icono que estalla sobre un objetivo.
function dcImpacto(obj, icono) { if (!obj) return; const i = dcEl('span', 'dc-impacto dc-impacto-' + icono); i.append(dcSvg(icono)); obj.append(i); setTimeout(() => i.remove(), 700); }
// Un icono que vuela de un elemento a otro (el sobre de Spam hacia los descartes, el golpe hacia el líder).
function dcVuela(de, a, icono, color, dura) {
  if (!de || !a) return; const st = document.getElementById('stage').getBoundingClientRect(), r1 = de.getBoundingClientRect(), r2 = a.getBoundingClientRect();
  const v = dcEl('span', 'dc-vuelo'); v.append(dcSvg(icono)); v.style.color = color; v.style.left = (r1.left + r1.width / 2 - st.left - 16) + 'px'; v.style.top = (r1.top + r1.height / 2 - st.top - 16) + 'px';
  document.getElementById('stage').append(v);
  const dx = (r2.left + r2.width / 2) - (r1.left + r1.width / 2), dy = (r2.top + r2.height / 2) - (r1.top + r1.height / 2);
  if (v.animate) v.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: `translate(${dx * 0.3}px, ${dy * 0.3 - 30}px) scale(1.2)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: 0 }], { duration: dura || 520, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => v.remove(); else v.remove();
}
// Un rótulo que cruza la pantalla (turno nuevo, hora de cierre), con su sonido.
function dcRotulo(texto, alarma) {
  const s = document.getElementById('dc-combate'), viejo = s.querySelector('.dc-rotulo'); if (viejo) viejo.remove();
  const r = dcEl('div', 'dc-rotulo' + (alarma ? ' dc-rotulo-alarma' : '')); r.append(dcEl('b', 'ol', texto)); s.append(r);
  play(alarma ? 'horn' : 'dcTurno');
  setTimeout(() => r.remove(), 1300);
}
// Turno nuevo: las cartas salen del mazo una tras otra (con su chasquido) hasta su sitio en el abanico.
function dcReparteMano(mano, retardo) {
  [...mano.querySelectorAll('.dc-carta')].forEach((el, k) => {
    const d = retardo + k * 90; el.style.setProperty('--d', d + 'ms'); el.classList.add('dc-reparte');
    setTimeout(() => play('dcReparte'), d); setTimeout(() => el.classList.remove('dc-reparte'), d + 500);
  });
}
// Hacia dónde va una carta jugada: al rival que golpea, a la zona de rivales si es de área, o al líder si es para ti.
function dcDestinoJugada(C, c, k) {
  const s = document.getElementById('dc-combate'), fx = c ? dcFx(c) : {};
  if (fx.dano || fx.debil || fx.vulnerable || fx.aturde) {
    if (fx.obj === 'todos' || fx.cond === 'atacantes' || fx.companero || fx.protocolo) return s.querySelector('.dc-rivales');
    return s.querySelector('.dc-rival[data-rival="' + k + '"] .dc-rival-arte') || s.querySelector('.dc-rivales');
  }
  return s.querySelector('.dc-lider-arte');
}
// El sonido de su tipo y una onda de su color donde cae, con chispas.
const DC_SON_TIPO = { empleado: 'dcEmpleado', tarea: 'dcTarea', tramite: 'dcTramite', directiva: 'dcDirectiva', companero: 'dcCompanero', protocolo: 'dcProtocolo' };
const DC_COLOR_TIPO = { empleado: '#ff4b5c', tarea: '#2fc7b3', tramite: '#4aa8f0', directiva: '#ff9a3c', companero: '#f2b62a', protocolo: '#8f7bff' };
function dcEfectoJugada(c, destino, retardo) {
  const D = c && DC_CARTAS[c.id]; if (!D) return;
  play(DC_SON_TIPO[D.tipo] || 'card');
  setTimeout(() => dcOnda(destino, DC_COLOR_TIPO[D.tipo] || '#ffcb3d'), retardo || 0);
}
function dcOnda(el, color) {
  const st = document.getElementById('stage'); if (!el || !st) return;
  const sr = st.getBoundingClientRect(), r = el.getBoundingClientRect(), x = r.left + r.width / 2 - sr.left, y = r.top + r.height / 2 - sr.top;
  const o = dcEl('span', 'dc-onda'); o.style.left = x + 'px'; o.style.top = y + 'px'; o.style.setProperty('--tc', color); st.append(o); setTimeout(() => o.remove(), 650);
  if (!document.body.animate) return;
  for (let k = 0; k < 8; k++) {
    const ch = dcEl('span', 'dc-chispa'), a = k / 8 * Math.PI * 2 + Math.random() * .4, d = 46 + Math.random() * 34;
    ch.style.left = x + 'px'; ch.style.top = y + 'px'; ch.style.background = color; st.append(ch);
    ch.animate([{ transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2)`, opacity: 0 }], { duration: 480 + Math.random() * 160, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => ch.remove();
  }
}
// La carta i de la mano vuela hacia donde va (el rival k, la zona de rivales o el líder), crece un poco y estalla en su color.
function dcAnimaCarta(i, k) {
  const C = DCC.C, s = document.getElementById('dc-combate'), el = s.querySelector('.dc-mano .dc-carta[data-mano="' + i + '"]'), c = C.mano[i];
  const destino = dcDestinoJugada(C, c, k);
  if (!el || !el.animate) { dcEfectoJugada(c, destino); return; }
  const st = document.getElementById('stage').getBoundingClientRect(), a = el.getBoundingClientRect(), b = (destino || s).getBoundingClientRect();
  const g = dcClonaCarta(el); g.className = 'dc-carta dc-carta-vuela ' + el.className.replace('dc-elegida', ''); g.style.cssText = el.style.cssText;
  g.style.left = (a.left - st.left) + 'px'; g.style.top = (a.top - st.top) + 'px'; g.style.width = a.width + 'px';
  document.getElementById('stage').append(g);
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  g.animate([{ transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 40}px) rotate(${dx > 0 ? 8 : -8}deg) scale(1.2)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(0.45)`, opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.3,.6,.4,1)' }).onfinish = () => g.remove();
  dcEfectoJugada(c, destino, 300);
}

;
// Fans Of Decks · Arrastrar cartas de la mano: la carta sigue al dedo y se juega al soltarla.
// La que pide objetivo se suelta sobre el rival que quieras; la de área o sin objetivo vale soltarla en cualquier sitio de la zona de rivales.
// Si se suelta fuera, vuelve a la mano. Tocar sigue funcionando como antes (tocar la carta y luego el rival). Regla de Arkioner, 18-10-2026.
'use strict';
const DC_UMBRAL_ARRASTRE = 10;
// Copia una carta con sus dibujos (cloneNode no copia lo pintado en un canvas).
function dcClonaCarta(el) {
  const g = el.cloneNode(true), de = el.querySelectorAll('canvas'), a = g.querySelectorAll('canvas');
  a.forEach((cv, k) => { try { cv.getContext('2d').drawImage(de[k], 0, 0); } catch (e) { /* sin dibujo */ } });
  return g;
}
// Engancha el arrastre a las cartas de la mano recién pintada.
function dcArrastreMano(mano) {
  dcCierraLupa();
  mano.addEventListener('click', ev => { if (DCC.trasArrastre) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  for (const el of mano.querySelectorAll('.dc-carta')) {
    el.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') dcLupaLuego(el, 220); dcEmpiezaArrastre(ev, el); });
    el.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && !DCC.arrastre) dcLupaLuego(el, 380); });
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(t, dcCierraLupa);
    el.addEventListener('contextmenu', ev => ev.preventDefault());   // en el móvil, mantener pulsado no saca el menú del navegador
  }
}
// La lupa (su ask, 20-10-2026): con el dedo quieto sobre una carta de la mano (o el ratón encima un momento) sale en grande encima, para
// leerla sin tapar nada; en cuanto empieza el arrastre se quita y la carta vuelve a su tamaño. No abre ninguna ventana.
let dcLupaT = null;
function dcLupaLuego(el, ms) { dcCierraLupa(); dcLupaT = setTimeout(() => { dcLupaT = null; if (!DCC.arrastre && el.isConnected) dcLupa(el); }, ms); }
function dcCierraLupa() { if (dcLupaT) { clearTimeout(dcLupaT); dcLupaT = null; } const v = document.querySelector('#stage > .dc-lupa'); if (v) v.remove(); }
function dcLupa(el) {
  const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), r = el.getBoundingClientRect(), w0 = el.offsetWidth, h0 = el.offsetHeight;
  if (!w0 || !h0) return;
  const g = dcClonaCarta(el); g.className = el.className.replace(/dc-elegida|dc-niega|dc-reparte|dc-arrastrada/g, '') + ' dc-lupa'; g.style.cssText = el.style.cssText; g.style.width = w0 + 'px';
  const k = Math.min(sr.width * 0.4, 190) / w0, w = w0 * k, h = h0 * k;   // se escala entera (letra incluida), sin pasar del 40 % del ancho
  const left = Math.max(6, Math.min(sr.width - w - 6, r.left - sr.left + r.width / 2 - w / 2)), top = Math.max(6, r.top - sr.top - h - 12);
  g.style.left = left + 'px'; g.style.top = top + 'px'; g.style.setProperty('--k', k); st.append(g);
}
function dcEmpiezaArrastre(ev, el) {
  if (ev.button > 0 || DCC.arrastre) return;
  const C = DCC.C, i = +el.dataset.mano, c = C.mano[i]; if (!c || !dcPuedeJugar(C, c)) return;
  const A = { el, i, x0: ev.clientX, y0: ev.clientY, id: ev.pointerId, vivo: false, fantasma: null, blanco: null };
  const mueve = e => { if (e.pointerId === A.id) dcMueveArrastre(A, e); };
  const suelta = e => { if (e.pointerId !== A.id) return; quita(); dcSueltaArrastre(A, e, e.type === 'pointerup'); };
  const quita = () => { window.removeEventListener('pointermove', mueve); window.removeEventListener('pointerup', suelta); window.removeEventListener('pointercancel', suelta); };
  window.addEventListener('pointermove', mueve); window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta);
}
// La mirilla que va donde está el dedo o el ratón mientras arrastras (su ask, 19-10-2026): blanca buscando, roja y girada cuando fija un blanco.
function dcMirilla() {
  const m = dcEl('span', 'dc-mirilla');
  m.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-linecap="round"><circle cx="24" cy="24" r="14" stroke="#20102c" stroke-width="7"/><path d="M24 2v11M24 35v11M2 24h11M35 24h11" stroke="#20102c" stroke-width="7"/><circle class="dc-mir-aro" cx="24" cy="24" r="14" stroke-width="3.5"/><path class="dc-mir-aro" d="M24 3v10M24 35v10M3 24h10M35 24h10" stroke-width="3.5"/></g><circle class="dc-mir-punto" cx="24" cy="24" r="3.6" stroke="#20102c" stroke-width="2"/></svg>';
  return m;
}
// Pasado el umbral, la carta se despega de la mano: un fantasma la sigue, la mirilla marca el punto y se ilumina dónde caería.
function dcMueveArrastre(A, e) {
  if (!A.vivo) {
    if (Math.hypot(e.clientX - A.x0, e.clientY - A.y0) < DC_UMBRAL_ARRASTRE) return;
    A.vivo = true; DCC.arrastre = A; dcCierraLupa(); DCC.elegida = null; A.el.dispatchEvent(new Event('pointercancel')); // anula el «mantener pulsada»
    const st = document.getElementById('stage'), r = A.el.getBoundingClientRect(), sr = st.getBoundingClientRect();
    const g = dcClonaCarta(A.el); g.className = A.el.className.replace(/dc-elegida|dc-niega/g, '') + ' dc-carta-arrastre'; g.style.cssText = A.el.style.cssText;
    g.style.width = r.width + 'px'; A.sr = sr; A.r0 = r; A.dedo = e.pointerType === 'touch' ? 46 : 28;
    st.append(g); A.fantasma = g; A.gw = g.offsetWidth; A.gh = g.offsetHeight; A.el.classList.add('dc-arrastrada');
    A.mirilla = dcMirilla(); st.append(A.mirilla); st.classList.add('dc-sin-cursor'); play('dcCoge');
    document.getElementById('dc-combate').classList.add('dc-arrastrando');
    const s = document.getElementById('dc-combate'), av = s.querySelector('.dc-aviso');
    if (av) av.textContent = dcNecesitaObjetivo(DCC.C, DCC.C.mano[A.i]) ? tr('Suéltala sobre un rival') : tr('Suéltala en la zona de rivales');
  }
  e.preventDefault();
  const x = e.clientX - A.sr.left, y = e.clientY - A.sr.top, p = dcSitioFantasma(A, x, y);
  A.fantasma.style.left = p.left + 'px'; A.fantasma.style.top = p.top + 'px';
  A.mirilla.style.left = x + 'px'; A.mirilla.style.top = y + 'px';
  const b = dcBlancoArrastre(A, e.clientX, e.clientY);
  if (b.el !== (A.blanco && A.blanco.el)) { if (A.blanco && A.blanco.el) A.blanco.el.classList.remove('dc-apunta'); if (b.el) b.el.classList.add('dc-apunta'); }
  if (b.ok && !(A.blanco && A.blanco.ok)) play('dcFija');
  A.blanco = b; A.fantasma.classList.toggle('dc-lista', b.ok); A.mirilla.classList.toggle('dc-fijada', b.ok);
}
// Dónde va la carta cogida: flotando encima del dedo, para leerla mientras la mirilla marca el blanco (su ask, 20-10-2026: en el móvil la
// mirilla caía sobre el texto). Se mide la carta de verdad (en el móvil la de la mano puede ir encogida) y se deja más hueco con el dedo
// que con el ratón. Arriba del todo, sobre los rivales, no cabe encima: se pone al lado del dedo. Se ve al 80 % desde abajo (decks-anim.css).
function dcSitioFantasma(A, x, y) {
  const W = A.sr.width, H = A.sr.height, w = A.gw, h = A.gh, v = 0.8, mx = w * (1 - v) / 2, my = h * (1 - v);   // margen invisible por la escala
  const cabe = y - A.dedo - h * v >= 4;
  if (cabe) return { left: Math.max(4 - mx, Math.min(W - 4 - w + mx, x - w / 2)), top: y - A.dedo - h };
  let left = x + A.dedo - mx; if (left + w - mx > W - 4) left = x - A.dedo - w + mx;
  return { left, top: Math.max(4 - my, Math.min(H - h - 4, y - my - h * v / 2)) };
}
// Dónde caería: el rival bajo el dedo, o la zona de rivales entera si la carta no pide objetivo.
function dcBlancoArrastre(A, x, y) {
  const C = DCC.C, c = C.mano[A.i], s = document.getElementById('dc-combate'), bajo = document.elementFromPoint(x, y);
  const rv = bajo && bajo.closest('.dc-rival:not(.dc-sale)'), zona = s.querySelector('.dc-rivales');
  const enZona = (() => { if (!zona) return false; const z = zona.getBoundingClientRect(); return y <= z.bottom + 12 && y >= 0; })();
  if (dcNecesitaObjetivo(C, c)) { const k = rv ? +rv.dataset.rival : -1; return k >= 0 && C.rivales[k] && C.rivales[k].hp > 0 ? { ok: true, el: rv, obj: k } : { ok: false, el: null }; }
  return enZona ? { ok: true, el: zona, obj: rv && C.rivales[+rv.dataset.rival] && C.rivales[+rv.dataset.rival].hp > 0 ? +rv.dataset.rival : dcPrimerRival(C) } : { ok: false, el: null };
}
// Al soltar: si cae bien se juega; si no, la carta vuelve a su sitio en la mano.
function dcSueltaArrastre(A, e, soltada) {
  if (!A.vivo) return;
  DCC.arrastre = null; DCC.trasArrastre = true; setTimeout(() => { DCC.trasArrastre = false; }, 0);
  const s = document.getElementById('dc-combate'), g = A.fantasma; s.classList.remove('dc-arrastrando');
  A.mirilla.remove(); document.getElementById('stage').classList.remove('dc-sin-cursor');
  if (A.blanco && A.blanco.el) A.blanco.el.classList.remove('dc-apunta');
  const b = soltada ? dcBlancoArrastre(A, e.clientX, e.clientY) : { ok: false };
  const C = DCC.C;
  if (b.ok && C.mano[A.i] && dcPuedeJugar(C, C.mano[A.i])) {
    if (g.animate) g.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 1, offset: .3 }, { transform: 'scale(.5)', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => g.remove(); else g.remove();
    dcEfectoJugada(C.mano[A.i], dcDestinoJugada(C, C.mano[A.i], b.obj));
    dcHaz(C, { a: 'carta', i: A.i, obj: b.obj }); dcTrasJugada();
    return;
  }
  A.el.classList.remove('dc-arrastrada');
  const r = g.getBoundingClientRect(), dx = A.r0.left - r.left, dy = A.r0.top - r.top;
  if (g.animate) g.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px, ${dy}px)` }], { duration: 200, easing: 'ease-out' }).onfinish = () => g.remove(); else g.remove();
  const av = s.querySelector('.dc-aviso'); if (av) av.textContent = '';
}

;
// Fans Of Decks · Pantallas fuera de la reunión: la agenda del día, la recompensa, los correos, la pausa para el café, el Economato de Lola y el final.
'use strict';
function dcMuestra(id) {
  for (const s of document.querySelectorAll('.dc-pantalla')) { const ver = s.id === id; if (ver && s.hidden) { s.classList.remove('dc-entra'); void s.offsetWidth; s.classList.add('dc-entra'); } s.hidden = !ver; }
  dcCierraVentana();
}
// Lo que se lee bajo el título de cada cita de la agenda.
function dcSubtituloNodo(n) {
  if (n.sub) return tr(n.sub);
  if (n.tipo === 'elite') return tr('Reunión difícil');
  if (n.enc) return tr(n.enc.length === 1 ? '1 asistente' : '{n} asistentes', { n: n.enc.length });
  return tr({ correo: 'Correo interno', pausa: 'Cinco minutos de paz', economato: 'Lola vende de todo' }[n.tipo] || '');
}
// Un dato de la cabecera: icono dibujado y cifra.
function dcDato(icono, texto, cls) { const d = dcEl(cls && cls.includes('dc-dato-mazo') ? 'button' : 'span', 'dc-dato ' + (cls || '')); d.append(dcSvg(icono), dcEl('span', '', texto)); return d; }

// ---------- cabecera común: vida, bonus, mazo ----------
function dcCabecera(titulo, volver) {
  const r = DCP.run, h = dcEl('header', 'dc-cab');
  if (volver) { const b = dcEl('button', 'dc-volver'); b.append(dcSvg('atras')); b.setAttribute('aria-label', tr('Volver')); b.onclick = volver; h.append(b); }
  h.append(dcEl('h2', 'ol', titulo));
  const d = dcEl('div', 'dc-datos');
  const nom = dcDato('nominas', fmt(r.nominas), 'dc-dato-nom'); nom.title = tr('Bonus de productividad: dinero extra para gastar en el Economato'); nom.onclick = () => toast(nom.title);
  d.append(dcDato('vida', r.hp + '/' + r.hpMax, 'dc-dato-vida'), nom);
  const m = dcDato('mazo', String(r.mazo.length), 'dc-dato-mazo'); m.title = tr('Tu mazo'); m.onclick = () => dcVerCartas(tr('Tu mazo'), r.mazo); d.append(m);
  h.append(d); return h;
}
// ---------- la agenda del día: cada hora, varias reuniones; se va a una ----------
function dcPintaMapa() {
  const r = DCP.run, m = r.mapa, s = document.getElementById('dc-mapa');
  s.textContent = ''; dcMuestra('dc-mapa');
  s.append(dcCabecera(tr('Agenda del día'), () => dcPortada()));
  const ag = dcEl('div', 'dc-agenda');
  const A = dcActo(), D = dcDia(), cab = dcEl('div', 'dc-agenda-cab'); cab.append(dcEl('b', '', tr(D.dia) + ' · ' + tr(A.titulo)), dcEl('span', '', dcRango())); ag.append(cab);
  ag.append(dcSemana());
  const sig = m.piso + 1;
  m.pisos.forEach((piso, p) => {
    const estado = p < m.piso ? 'pasada' : p === m.piso ? 'actual' : p === sig ? 'siguiente' : 'futura';
    const fila = dcEl('div', 'dc-hora dc-hora-' + estado);
    const eti = dcEl('div', 'dc-hora-eti'); eti.append(dcEl('b', '', p === m.pisos.length - 1 ? '17:00' : DC_HORAS[p] || '13:00'), dcEl('small', '', tr({ pasada: 'Hecho', actual: 'Ahora', siguiente: 'Elige', futura: 'Más tarde' }[estado])));
    const citas = dcEl('div', 'dc-citas');
    // la cita elegida va la primera: se lee la hora y debajo lo que se dejó de lado
    const eleg = dcElegidoEn(p), orden = piso.map((n, k) => k); if (eleg >= 0) { orden.splice(orden.indexOf(eleg), 1); orden.unshift(eleg); }
    orden.forEach(k => {
      const n = piso[k], posible = estado === 'siguiente', elegida = k === eleg;
      const b = dcEl('button', 'dc-cita dc-cita-' + n.tipo + (posible ? ' dc-posible' : '') + (elegida ? (estado === 'actual' ? ' dc-actual' : ' dc-hecha') : '') + (p <= m.piso && !elegida ? ' dc-saltada' : '') + (estado === 'futura' ? ' dc-futura' : ''));
      const ic = dcEl('span', 'dc-cita-ic'); ic.append(dcSvg(DC_ICONO_NODO[n.tipo]));
      const txt = dcEl('span', 'dc-cita-txt'); txt.append(dcEl('b', '', dcTituloNodo(n)), dcEl('small', '', tr(n.sala) + ' · ' + dcSubtituloNodo(n)));
      b.append(ic, txt);
      if (n.enc) { const g = dcEl('span', 'dc-cita-gente'); for (const id of n.enc.slice(0, 3)) { const D = DC_RIVALES[id]; if (D) g.append(dcSprite(D.arte, 30)); } b.append(g); }
      if (elegida && estado === 'pasada') { const ok = dcEl('span', 'dc-cita-ok'); ok.append(dcSvg('check')); b.append(ok); }
      b.disabled = !posible; b.onclick = () => { play('select'); dcIrA(p, k); dcResuelveNodo(); };
      citas.append(b);
    });
    fila.append(eti, citas); ag.append(fila);
    if (DC_HORAS[p] === '13:00') { const com = dcEl('div', 'dc-hora dc-hora-comida'); const e2 = dcEl('div', 'dc-hora-eti'); e2.append(dcEl('b', '', '14:00')); const c2 = dcEl('div', 'dc-comida'); c2.append(dcSvg('merienda'), dcEl('span', '', tr('Comida') + ' · ' + tr('Sin reuniones. Milagro.'))); com.append(e2, c2); ag.append(com); }
  });
  s.append(ag);
  const pie = dcEl('div', 'dc-pie');
  const objs = dcEl('div', 'dc-objetos'); for (const k of r.objetos) { const o = dcEl('span', 'dc-chip dc-chip-' + DC_OBJETOS[k].rar, tr(DC_OBJETOS[k].nombre)); o.title = tr(DC_OBJETOS[k].texto); o.onclick = () => toast(tr(DC_OBJETOS[k].texto)); objs.append(o); }
  for (const k of r.meriendas) { const o = dcEl('span', 'dc-chip dc-chip-merienda', tr(DC_MERIENDAS[k].nombre)); o.title = tr(DC_MERIENDAS[k].texto); objs.append(o); }
  objs.prepend(...dcFichasVentaja());
  pie.append(objs, dcEl('p', 'dc-nota', tr(m.piso < 0 ? 'Cada hora eliges a qué reunión vas. A las 17:00: {b}.' : 'Elige la reunión de las {h}.', { b: dcNombreRival(D.fin), h: DC_HORAS[sig] || '17:00' })));
  s.append(pie);
  requestAnimationFrame(() => { const a = s.querySelector('.dc-hora-siguiente'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'center' }); });
}
// Lo que toca hacer en el nodo actual (también al volver a abrir el juego con un nodo pendiente).
function dcResuelveNodo() {
  const n = dcNodoActual(), r = DCP.run;
  if (r.pendiente === 'dia') return dcPintaDia();
  if (!n || !r.pendiente) return dcPintaMapa();
  if (n.enc) return dcEmpiezaReunion(n.enc, n.tipo, dcFinReunion);
  if (n.tipo === 'correo') return dcPintaCorreo(dcBuscaCorreo(n.correo));
  if (n.tipo === 'pausa') return dcPintaPausa();
  if (n.tipo === 'economato') return dcPintaEconomato();
  dcNodoResuelto(); dcPintaMapa();
}
// ---------- la recompensa ----------
function dcFinReunion(resultado, C) {
  const r = DCP.run, n = dcNodoActual();
  if (resultado === 'derrota') { play('lose'); dcFinPartida(false); return dcPintaFin(false); }
  play('win');
  const [a, b] = DC_NOMINAS[n.tipo]; const nom = a + Math.round(Math.random() * (b - a)) + (dcVentaja() && dcVentaja().nominas ? dcVentaja().nominas : 0); r.nominas += nom;
  const s = dcPanel(tr(n.tipo === 'jefe' ? '¡Despacho conquistado!' : n.tipo === 'minijefe' ? '¡Día superado!' : '¡Reunión ganada!'), n.tipo);
  s.append(dcTarjetaResultado(dcTituloNodo(n), tr(n.sala), [['nominas', '+' + nom, tr('bonus')], ['reloj', String(C.turno), tr('turnos')], ['vida', r.hp + '/' + r.hpMax, tr('vida')]]));
  const pasos = [];
  const ultimo = n.tipo === 'jefe' && dcEsUltimoActo(), finCap = n.tipo === 'jefe' && dcFinDeCapitulo();   // tras el último CEO no hay más premios; tras cualquier CEO, tampoco oferta de empleo
  if (n.tipo === 'jefe' && !ultimo) {   // los legendarios que aún no tienes; con los dos ya en el bolsillo, un objeto normal (nunca uno repetido)
    const leg = ['zanahoriaoro', 'cofre'].filter(k => !r.objetos.includes(k)), otro = leg.length ? null : dcObjetoAlAzar();
    if (leg.length) pasos.push(() => dcEligeObjeto(leg, tr('Un objeto legendario del despacho'))); else if (otro) pasos.push(() => dcEligeObjeto([otro], tr('Alguien se ha dejado esto en la sala')));
  }
  else if (n.tipo === 'elite') { const o = dcObjetoAlAzar(); if (o) pasos.push(() => dcEligeObjeto([o], tr('Alguien se ha dejado esto en la sala'))); }
  if (!finCap) pasos.push(() => dcOfertaEmpleo(n.tipo === 'jefe' ? 'legendaria' : n.tipo === 'minijefe' ? 'rara' : null));
  const sig = () => { const p = pasos.shift(); if (p) p(); else if (n.tipo === 'minijefe') dcFinDia(); else if (n.tipo === 'jefe') dcFinActo(); else { dcNodoResuelto(); dcPintaMapa(); } };
  DCC.siguiente = sig;
  const bt = dcEl('button', 'btn-big ol', tr('SEGUIR')); bt.onclick = sig; s.append(bt);
}
// La tarjeta de resultado: el líder, el título de la cita y las cifras en fichas.
function dcTarjetaResultado(titulo, sub, fichas, derrota) {
  const t = dcEl('div', 'dc-resultado' + (derrota ? ' dc-resultado-mal' : ''));
  const a = dcEl('div', 'dc-resultado-arte'); a.append(dcSprite(DCP.run ? dcLider().arte : 'bunny', 120)); t.append(a);
  t.append(dcEl('h3', 'ol', titulo)); if (sub) t.append(dcEl('small', 'dc-resultado-sub', sub));
  const g = dcEl('div', 'dc-premios'); for (const [icono, valor, eti] of fichas) { const c = dcEl('div', 'dc-premio'); c.append(dcSvg(icono), dcEl('b', '', valor), dcEl('small', '', eti)); g.append(c); }
  t.append(g); return t;
}
function dcPanel(titulo, fondo) { const s = document.getElementById('dc-panel'); s.textContent = ''; dcMuestra('dc-panel'); dcPonFondo(s, fondo || null); if (DCP.run) s.append(dcCabecera(titulo)); else s.append(dcEl('h2', 'ol', titulo)); return s; }
function dcOfertaEmpleo(premio) {
  const r = DCP.run, n = dcNodoActual(), s = dcPanel(tr('Oferta de empleo'), n && n.tipo);
  s.append(dcEl('p', 'dc-nota', tr('Elige una carta para tu mazo, o pasa y cobra un bonus de 15.') + (dcMaxNivel() > 1 && dcActo().cap >= 1 ? ' ' + tr('Algunas llegan ya como Junior.') : '')));
  const g = dcEl('div', 'dc-rejilla dc-oferta');
  const ids = dcOferta(3 + (dcObjeto('llavero') ? dcObjeto('llavero').oferta : 0)); if (premio === 'legendaria') { const L = dcLegendarias(); ids[0] = L[(Math.random() * L.length) | 0]; } else if (premio === 'rara') ids[0] = dcCartaRara();
  ids.forEach(id => { const c = dcCarta(id, dcNivelOferta(id)); g.append(dcPintaCarta(c, { grande: true, al: () => { play('card'); r.mazo.push(c); dcGuarda(); DCC.siguiente(); } })); });
  s.append(g);
  const b = dcEl('button', 'btn-ghost ol', tr('PASAR · +15 de bonus')); b.onclick = () => { r.nominas += 15; dcGuarda(); DCC.siguiente(); }; s.append(b);
}
function dcEligeObjeto(ids, titulo) {
  const r = DCP.run, n = dcNodoActual(), s = dcPanel(titulo, n && n.tipo), g = dcEl('div', 'dc-rejilla');
  ids.forEach(k => { dcDescubre('o', k); const O = DC_OBJETOS[k], b = dcEl('button', 'dc-objeto dc-rar-' + O.rar); b.append(dcEl('b', '', tr(O.nombre)), dcEl('span', '', tr(O.texto))); b.onclick = () => { play('levelup'); r.objetos.push(k); dcGuarda(); DCC.siguiente(); }; g.append(b); });
  s.append(g);
}
// ---------- correos ----------
function dcPintaCorreo(E) {
  const r = DCP.run, s = dcPanel(tr('Correo interno'), 'correo');
  const caja = dcEl('div', 'dc-correo'); caja.append(dcEl('h3', 'ol', tr(E.titulo)), dcEl('p', '', tr(E.texto))); s.append(caja);
  for (const o of E.opciones) {
    const b = dcEl('button', 'dc-opcion dc-riesgo-' + o.riesgo); b.append(dcEl('b', '', tr(o.texto)), dcEl('small', 'dc-riesgo', tr(o.riesgo === 'seguro' ? 'Seguro' : 'Arriesgado')), dcEl('span', '', tr(o.det)));
    b.onclick = () => dcAplicaCorreo(o.fx); s.append(b);
  }
}
function dcAplicaCorreo(fx) {
  const r = DCP.run, luego = () => { dcNodoResuelto(); dcPintaMapa(); };
  if (fx.nominas) r.nominas = Math.max(0, r.nominas + fx.nominas);
  if (fx.vidaMax) { r.hpMax += fx.vidaMax; r.hp += fx.vidaMax; }
  if (fx.vida) dcVida(fx.vida);
  if (fx.objeto) { const o = dcObjetoAlAzar(); if (o) { r.objetos.push(o); toast(tr('Objeto nuevo: {n}', { n: tr(DC_OBJETOS[o].nombre) }), true); } }
  if (fx.merienda && r.meriendas.length < 2) r.meriendas.push(pick(Object.keys(DC_MERIENDAS)));
  if (fx.suscripcion) { r.suscripcion = { cuota: 6, cura: 8 }; toast(tr('Suscrito al Plan Bienestar'), true); }
  if (fx.perderAzar && r.mazo.length > 5) r.mazo.splice((Math.random() * r.mazo.length) | 0, 1);
  if (fx.duplicaAzar && r.mazo.length) { const c = pick(r.mazo); r.mazo.push(Object.assign({}, c)); toast(tr('Un clon gris de {c} entra en tu mazo', { c: dcNombre(c) }), true); }
  if (fx.ascensoAzar) { const c = pick(r.mazo.filter(dcPuedeSubir)); if (c) { dcSube(c); toast(tr('{c} asciende', { c: dcNombre(c) }), true); } }
  if (fx.sube3Baja) { const x = dcSubeTresBajaUna(); x.suben.forEach(c => toast(tr('{c} sube de nivel', { c: dcNombre(c) }), true)); if (x.baja) toast(tr('{c} baja de nivel', { c: dcNombre(x.baja) })); }
  if (r.hp <= 0) { dcFinPartida(false); return dcPintaFin(false); }
  play('select');
  if (fx.carta === 'quitar') return dcVerCartas(tr('¿Qué carta quitas?'), r.mazo, c => { r.mazo.splice(r.mazo.indexOf(c), 1); luego(); });
  if (fx.carta === 'ascender') return dcEligeAscenso(() => luego());
  if (fx.carta === 'rara') r.mazo.push(dcCarta(dcCartaRara()));
  else if (fx.carta) r.mazo.push(dcCarta(fx.carta));
  luego();
}
// ---------- la pausa para el café ----------
function dcPintaPausa() {
  const r = DCP.run, P = dcCap().pausa || {}, s = dcPanel(tr(P.titulo || 'Pausa para el café'), 'pausa'), luego = () => { dcNodoResuelto(); dcPintaMapa(); };
  s.append(dcEl('p', 'dc-nota', tr(P.nota || 'Cinco minutos de paz en la cafetería. Elige una cosa.')));
  const cura = Math.round(r.hpMax * 0.3);
  const b1 = dcEl('button', 'dc-opcion dc-riesgo-seguro'); b1.append(dcEl('b', '', tr('Descansar')), dcEl('span', '', tr('Te curas {n}.', { n: cura }))); b1.onclick = () => { dcVida(cura); play('heal'); luego(); };
  const b2 = dcEl('button', 'dc-opcion dc-riesgo-seguro'); b2.append(dcEl('b', '', tr(dcMaxNivel() > 1 ? 'Subir una carta de nivel' : 'Ascender una carta')), dcEl('span', '', tr(dcMaxNivel() > 1 ? 'Becario → Junior → Senior → CEO: la carta mejora sus cifras.' : 'Becario → Junior: la carta mejora sus cifras.')));
  b2.onclick = () => dcEligeAscenso(() => { play('levelup'); luego(); });
  s.append(b1, b2);
  if (!r.quitarUsado) { const b3 = dcEl('button', 'dc-opcion dc-riesgo-seguro'); b3.append(dcEl('b', '', tr('Quitar una carta')), dcEl('span', '', tr('Una vez por jornada: una carta desaparece del mazo.'))); b3.onclick = () => dcVerCartas(tr('¿Qué carta quitas?'), r.mazo, c => { r.mazo.splice(r.mazo.indexOf(c), 1); r.quitarUsado = true; luego(); }); s.append(b3); }
}
// ---------- el Economato de Lola ----------
function dcPintaEconomato() {
  const r = DCP.run, n = dcNodoActual();
  if (!n.tienda) {
    n.tienda = { cartas: dcOferta(3).map(id => ({ id, precio: dcPrecioCarta(id) })), objeto: dcObjetoAlAzar(), merienda: pick(Object.keys(DC_MERIENDAS)) };
    if ((dcCap().tienda || {}).dlc) { const id = dcCartaRara(); n.tienda.cartas[0] = { id, precio: Math.round(dcPrecioCarta(id) * 1.5), dlc: true }; }   // en la tienda de Phony, una carta «DLC»: más cara
    dcGuarda();
  }
  const T = n.tienda, TC = dcCap().tienda || {}, s = dcPanel(tr(TC.titulo || 'Economato de Lola'), 'economato'), desc = x => Math.round(x * (1 - (dcVentaja() && dcVentaja().descuento ? dcVentaja().descuento : 0)));
  s.append(dcEl('p', 'dc-nota', tr(TC.nota || '«Lo que ves es lo que hay. Y lo que hay, lo he sacado yo del almacén de Microblizz».')));
  const compra = (precio, fn) => { if (r.nominas < precio) { play('deny'); toast(tr('No tienes bonus suficiente')); return; } r.nominas -= precio; play('levelup'); fn(); dcGuarda(); dcPintaEconomato(); };
  const g = dcEl('div', 'dc-rejilla dc-oferta');
  T.cartas.forEach(it => { if (it.vendida) return; const c = dcCarta(it.id), w = dcEl('div', 'dc-producto'); w.append(dcPintaCarta(c, { grande: true, al: () => compra(desc(it.precio), () => { r.mazo.push(c); it.vendida = true; }) }), dcEl('b', 'dc-precio', fmt(desc(it.precio))));
    if (it.dlc) w.prepend(dcEl('small', 'dc-dlc', tr('DLC'))); g.append(w); });
  s.append(g);
  const fila = dcEl('div', 'dc-fila');
  if (T.objeto) dcDescubre('o', T.objeto); if (T.merienda) dcDescubre('o', 'm:' + T.merienda);
  if (T.objeto && !T.objetoVendido) { const O = DC_OBJETOS[T.objeto], b = dcEl('button', 'dc-objeto dc-rar-' + O.rar); b.append(dcEl('b', '', tr(O.nombre)), dcEl('span', '', tr(O.texto)), dcEl('b', 'dc-precio', String(desc(120)))); b.onclick = () => compra(desc(120), () => { r.objetos.push(T.objeto); T.objetoVendido = true; }); fila.append(b); }
  if (T.merienda && !T.meriendaVendida) { const M = DC_MERIENDAS[T.merienda], b = dcEl('button', 'dc-objeto dc-rar-common'); b.append(dcEl('b', '', tr(M.nombre)), dcEl('span', '', tr(M.texto)), dcEl('b', 'dc-precio', String(desc(35)))); b.disabled = r.meriendas.length >= 2; b.onclick = () => compra(desc(35), () => { r.meriendas.push(T.merienda); T.meriendaVendida = true; }); fila.append(b); }
  const q = dcEl('button', 'dc-objeto dc-rar-basic'); q.append(dcEl('b', '', tr('Quitar una carta')), dcEl('span', '', tr('Lola la pierde «sin querer» en el archivo.')), dcEl('b', 'dc-precio', fmt(desc(r.quitarPrecio))));
  q.onclick = () => { if (r.nominas < desc(r.quitarPrecio)) { play('deny'); toast(tr('No tienes bonus suficiente')); return; } dcVerCartas(tr('¿Qué carta quitas?'), r.mazo, c => { r.nominas -= desc(r.quitarPrecio); r.quitarPrecio += 15; r.mazo.splice(r.mazo.indexOf(c), 1); play('levelup'); dcGuarda(); dcPintaEconomato(); }); };
  fila.append(q); s.append(fila);
  const b = dcEl('button', 'btn-big ol', tr('SALIR')); b.onclick = () => { dcNodoResuelto(); dcPintaMapa(); }; s.append(b);
}
// ---------- el final ----------
function dcPintaFin(victoria) {
  const u = DCP.meta.ultima || {}, CP = DC_CAPITULOS[u.cap || 0], F = CP.final || { titulo: '¡CAMPAÑA SUPERADA!', carta: 'Campaña completada', texto: 'Has llegado hasta el final de lo que hay por ahora.', joke: 'Phony ha enviado una factura por el viaje.' };
  const s = dcPanel(tr(victoria ? F.titulo : 'DESPIDO FULMINANTE'), victoria ? 'jefe' : 'correo');
  s.append(dcTarjetaResultado(tr(victoria ? F.carta : 'Jornada truncada'), tr(CP.lugar), [['reunion', String(u.dias || 0), tr('días')], ['elite', String(u.nodos || 0), tr('citas')], ['ataque', String(u.reuniones || 0), tr('ganadas')], ['reloj', String(u.turnos || 0), tr('turnos')], ['pausa', String(u.min || 0), tr('min')]], !victoria));
  s.append(dcEl('p', 'dc-nota', tr(victoria ? F.texto : 'Microblizz te ha echado del edificio. Lola dice que la puerta de atrás sigue abierta.')));
  if (victoria && u.paro) s.append(dcEl('p', 'dc-nota', tr('Has aguantado en {n}.', { n: dcParoNombre(u.paro) })));
  if (victoria && u.abre) s.append(dcEl('p', 'dc-nota', tr('Se abre el paro +{n}: rivales algo más duros.', { n: u.abre })));
  if (victoria && u.lider && DC_LIDERES[u.lider]) s.append(dcEl('p', 'dc-nota', tr('Nuevo líder disponible: {n}.', { n: tr(DC_LIDERES[u.lider].nombre) })));
  s.append(dcEl('p', 'dc-nota dc-joke', tr(victoria ? F.joke : 'Microblizz asegura que el despido fue «por motivos de rendimiento». Phony ha cobrado por la caja de cartón.')));
  const b = dcEl('button', 'btn-big ol', tr('A LA PORTADA')); b.onclick = () => dcPortada(); s.append(b);
}
// ---------- cómo se juega ----------
function dcComoSeJuega() {
  const v = dcVentana(tr('Cómo se juega'));
  const ul = dcEl('ol', 'steps');
  for (const t of ['Tu semana en Microblizz son días de agenda llena de reuniones: cada hora eliges a cuál vas y a las 17:00 te espera el minijefe del día. Cinco días, un ascenso y el jefe de departamento; después, otra semana que acaba ante el CEO.', 'En cada reunión robas 5 cartas y tienes 3 de CAOS. Jugar una carta cuesta su CAOS. Tócala dos veces o arrástrala hasta el rival; las de área se sueltan en cualquier sitio de la zona de rivales. Un solo toque solo la marca (y, si pide objetivo, tocas después a quién). Mantenla pulsada para leerla en grande.', 'Cada rival enseña encima lo que hará en su turno: ataque con su daño, defensa, cura, refuerzos o Spam.', 'El bloqueo para daño y desaparece al acabar tu turno. Fuerza suma al daño; Vulnerable recibe +50 %; Débil pega −25 %.', 'CrazyBunny es de los Animales Locos y lleva su pasiva, Racha salvaje: cada carta que juegas suma +1 al daño, el bloqueo o la cura de la siguiente de su mismo tipo en ese turno (hasta +5). Su Salto del caos se carga con el CAOS que gastas en cartas y sale gratis: pega a todos los rivales.', 'A partir del turno 6 es la hora de cierre: CAOS doble y los rivales pegan un 50 % más. Acaba rápido.', 'El bonus de productividad es el dinero extra que cobras al ganar reuniones y se gasta en el Economato de Lola; la pausa para el café cura o asciende una carta. Se guarda solo en cada cita.', 'Jugando desbloqueas Ventajas fiscales: al empezar una partida eliges una y vale hasta el final.'])
    ul.append((() => { const li = dcEl('li'); li.append(dcEl('span', 'n', String(ul.children.length + 1)), dcEl('span', '', tr(t))); return li; })());
  v.append(ul); const b = dcEl('button', 'btn-ghost ol', tr('CERRAR')); b.onclick = dcCierraVentana; v.append(b);
}

;
// Fans Of Decks · Biblioteca: todo lo que has descubierto (cartas, rivales, objetos y ventajas fiscales), como la de Rumble.
// Lo que aún no has visto sale tapado, con un «?» y «Por descubrir» (regla de Arkioner, 19-10-2026). Se descubre al verlo en
// partida: una carta en la mano, una oferta o el Economato; un rival en una reunión; un objeto o una merienda al ofrecértelo.
// Se guarda en DCP.meta.visto = { c: {id: 1}, r: {...}, o: {...} } (las ventajas se abren con su hito, dcVentajaAbierta).
'use strict';
function dcDescubre(tipo, id) { const v = DCP.meta.visto || (DCP.meta.visto = {}), t = v[tipo] || (v[tipo] = {}); if (!t[id]) t[id] = 1; }
function dcVisto(tipo, id) { const v = DCP.meta.visto; return !!(v && v[tipo] && v[tipo][id]); }
// lo de la partida en curso y el mazo inicial cuentan siempre (también para partidas guardadas antes de la Biblioteca)
function dcDescubreLoDeSiempre() {
  for (const m in DC_MAZOS) if (DCP.run && DCP.run.lider === m || m === 'bunny') for (const k of DC_MAZOS[m]) dcDescubre('c', k);
  const r = DCP.run; if (!r) return;
  for (const c of r.mazo || []) dcDescubre('c', c.id);
  for (const k of r.objetos || []) dcDescubre('o', k);
  for (const k of r.meriendas || []) dcDescubre('o', 'm:' + k);
}
const DC_BIB_TABS = { c: 'Cartas', r: 'Rivales', o: 'Objetos', v: 'Ventajas' };
const DC_BIB_FILTROS = { todo: 'Todo', visto: 'Descubierto', falta: 'Por descubrir' };
const DC_RAR_ORDEN = { basic: 0, common: 1, rare: 2, epic: 3, legendary: 4 };
const DC_TIPO_ORDEN = ['empleado', 'tarea', 'tramite', 'directiva', 'companero', 'protocolo', 'clausula', 'spam'];
// las cartas, además: por facción y por palabra clave o efecto (idea de Arkioner, 19-10-2026), y agrupadas por tipo
const DC_BIB_FACCIONES = { todas: 'Cualquier facción', animales: 'Animales Locos', neutral: 'Neutrales' };   // facciones.js añade las demás
const DC_BIB_PROPIEDADES = { todas: 'Cualquier efecto', despedida: 'Despedida', indefinido: 'Contrato indefinido', blindaje: 'Blindaje', madrugador: 'Madrugador',
  area: 'A todos los rivales', bloqueo: 'Bloqueo', cura: 'Cura', roba: 'Roba cartas', caos: 'Da CAOS', aturde: 'Aturde', debil: 'Débil', vulnerable: 'Vulnerable', fuerza: 'Fuerza', injugable: 'Injugable' };
let dcBibTab = 'c', dcBibFiltro = 'todo', dcBibFac = 'todas', dcBibProp = 'todas';
function dcBibCartaFac(id) { return DC_CARTAS[id].fac || 'animales'; }
// una propiedad cuenta si la tiene la carta normal o la ascendida
function dcBibCartaProp(id, k) { return Array.from({ length: dcMaxNivel() + 1 }, (_, n) => dcFx({ id, asc: n >= 1, niv: n })).some(fx => k === 'area' ? fx.obj === 'todos' : k === 'fuerza' ? fx.fuerza || fx.fuerzaTurno : !!fx[k]); }
function dcNombreRival(id) { const D = DC_RIVALES[id]; return tr(D.nombre || (CFG.enemyCards[id] ? CFG.enemyCards[id].name : id)); }
// cada pestaña: [{ id, visto }] en su orden
function dcBibLista(tab) {
  if (tab === 'c') return Object.keys(DC_CARTAS).filter(id => (dcBibFac === 'todas' || dcBibCartaFac(id) === dcBibFac) && (dcBibProp === 'todas' || dcBibCartaProp(id, dcBibProp))).sort((a, b) => DC_TIPO_ORDEN.indexOf(DC_CARTAS[a].tipo) - DC_TIPO_ORDEN.indexOf(DC_CARTAS[b].tipo) || DC_RAR_ORDEN[DC_CARTAS[a].rar] - DC_RAR_ORDEN[DC_CARTAS[b].rar]).map(id => ({ id, visto: dcVisto('c', id) }));
  if (tab === 'r') { const peso = D => (D.jefe ? 3 : D.mini ? 2 : D.elite ? 1 : 0); return Object.keys(DC_RIVALES).sort((a, b) => peso(DC_RIVALES[a]) - peso(DC_RIVALES[b]) || DC_RIVALES[a].hp - DC_RIVALES[b].hp).map(id => ({ id, visto: dcVisto('r', id) })); }
  if (tab === 'o') return Object.keys(DC_OBJETOS).sort((a, b) => DC_RAR_ORDEN[DC_OBJETOS[a].rar] - DC_RAR_ORDEN[DC_OBJETOS[b].rar]).concat(Object.keys(DC_MERIENDAS).map(k => 'm:' + k)).map(id => ({ id, visto: dcVisto('o', id) }));
  return Object.keys(DC_VENTAJAS).map(id => ({ id, visto: dcVentajaAbierta(id) }));
}
// lo tapado: un hueco con un «?»
function dcBibTapado(cls) { const d = dcEl('div', 'dc-bib-tapado ' + cls); d.append(dcEl('b', 'ol', '?'), dcEl('span', '', tr('Por descubrir'))); return d; }
// lo que sabe hacer un rival, por los tipos de sus jugadas
const DC_BIB_JUGADAS = { ataque: 'Ataca', defensa: 'Se defiende', cura: 'Cura a los suyos', refuerzo: 'Llama a refuerzos', spam: 'Manda Spam', fuerza: 'Se potencia', debil: 'Te debilita' };
function dcBibRival(id) {
  const D = DC_RIVALES[id], b = dcEl('div', 'dc-bib-rival' + (D.jefe ? ' dc-rival-jefe' : D.elite ? ' dc-rival-elite' : ''));
  b.append(dcSprite(D.arte, 58), dcEl('b', '', dcNombreRival(id)), dcEl('small', 'dc-bib-cat', tr(D.jefe ? 'Jefe' : D.mini ? 'Minijefe' : D.elite ? 'Rival duro' : 'Rival')), dcEl('span', '', tr('Vida {n}', { n: D.hp })));
  b.onclick = () => { play('select'); const t = [...new Set(D.jugadas.map(dcTipoJugada))].map(k => tr(DC_BIB_JUGADAS[k])); toast(dcNombreRival(id) + ': ' + t.join(' · ')); };
  return b;
}
function dcBibObjeto(id) {
  const mer = id.startsWith('m:'), O = mer ? DC_MERIENDAS[id.slice(2)] : DC_OBJETOS[id], rar = mer ? 'common' : O.rar;
  const b = dcEl('div', 'dc-objeto dc-bib-objeto dc-rar-' + rar), txt = dcEl('div');
  txt.append(dcEl('b', '', tr(O.nombre)), dcEl('small', 'dc-bib-cat', tr(mer ? 'Merienda' : 'Objeto')), dcEl('span', '', tr(O.texto)));
  b.append(dcIcono('+', rar, 46, O.mini), txt); return b;
}
function dcBibVentaja(id) {
  const V = DC_VENTAJAS[id], b = dcEl('div', 'dc-objeto dc-bib-objeto dc-rar-rare'), txt = dcEl('div');
  txt.append(dcEl('b', '', tr(V.nombre)), dcEl('small', 'dc-bib-cat', tr('Ventaja fiscal')), dcEl('span', '', tr(V.texto)));
  b.append(dcIcono('?', 'rare', 46, 'diploma'), txt); return b;
}
function dcBiblioteca(volver) {
  dcDescubreLoDeSiempre(); dcGuarda();
  const s = document.getElementById('dc-panel'); s.textContent = ''; dcMuestra('dc-panel'); dcPonFondo(s, null);
  const h = dcEl('header', 'dc-cab'), atras = dcEl('button', 'dc-volver'); atras.append(dcSvg('atras')); atras.setAttribute('aria-label', tr('Volver'));
  atras.onclick = () => { play('select'); volver(); }; h.append(atras, dcEl('h2', 'ol', tr('Biblioteca'))); s.append(h);
  const pest = dcEl('div', 'dc-bib-pestanas'), filtros = dcEl('div', 'dc-bib-filtros'), sub = dcEl('p', 'dc-nota'), g = dcEl('div', 'dc-rejilla dc-bib-' + dcBibTab);
  for (const k in DC_BIB_TABS) { const b = dcEl('button', 'dc-bib-pestana ol', tr(DC_BIB_TABS[k])); b.setAttribute('aria-pressed', dcBibTab === k); b.onclick = () => { dcBibTab = k; play('select'); dcBiblioteca(volver); }; pest.append(b); }
  if (dcBibTab === 'g') { sub.textContent = tr('Toca una palabra marcada en cualquier carta para ver qué significa.'); s.append(pest, sub, dcGlosarioLista()); return; }   // claves.js
  for (const k in DC_BIB_FILTROS) { const b = dcEl('button', 'dc-bib-filtro', tr(DC_BIB_FILTROS[k])); b.setAttribute('aria-pressed', dcBibFiltro === k); b.onclick = () => { dcBibFiltro = k; play('select'); dcBiblioteca(volver); }; filtros.append(b); }
  const todos = dcBibLista(dcBibTab), vistos = todos.filter(e => e.visto).length;
  sub.textContent = tr('Has descubierto {a} de {b}.', { a: vistos, b: todos.length }) + ' ' + tr(dcBibTab === 'c' ? 'Toca una carta para verla en grande.' : dcBibTab === 'r' ? 'Toca un rival para ver qué hace.' : dcBibTab === 'v' ? 'Se desbloquean jugando.' : 'Te los ofrecen tras las reuniones, en el Economato y en los correos.');
  const vista = todos.filter(e => dcBibFiltro === 'todo' || (dcBibFiltro === 'visto') === e.visto);
  let selects = null;
  if (dcBibTab === 'c') {   // facción y propiedad, en dos desplegables para no llenar la pantalla de botones
    selects = dcEl('div', 'dc-bib-selects');
    for (const [opc, val, pon] of [[DC_BIB_FACCIONES, dcBibFac, v => { dcBibFac = v; }], [DC_BIB_PROPIEDADES, dcBibProp, v => { dcBibProp = v; }]]) {
      const sel = dcEl('select', 'dc-bib-select'); for (const k in opc) { const o = dcEl('option', '', tr(opc[k])); o.value = k; o.selected = val === k; sel.append(o); }
      sel.onchange = () => { pon(sel.value); play('select'); dcBiblioteca(volver); }; selects.append(sel);
    }
  }
  if (!vista.length) g.append(dcEl('p', 'dc-nota', tr(dcBibFiltro === 'falta' ? '¡Lo has descubierto todo!' : 'Aún no has descubierto nada aquí.')));
  // las cartas, agrupadas por tipo con su color; cada grupo dice cuántas llevas
  if (dcBibTab === 'c' && vista.length) {
    g.className = 'dc-bib-grupos';
    for (const t of DC_TIPO_ORDEN) {
      const del = vista.filter(e => DC_CARTAS[e.id].tipo === t); if (!del.length) continue;
      const tit = dcEl('h3', 'dc-bib-grupo dc-tipo-' + t), rej = dcEl('div', 'dc-rejilla');
      tit.append(dcEl('span', 'dc-bib-grupo-tipo', tr(DC_NOMBRE_TIPO[t])), dcEl('small', '', del.filter(e => e.visto).length + '/' + del.length));
      for (const e of del) { if (!e.visto) { rej.append(dcBibTapado('dc-bib-tapado-carta')); continue; } const c = { id: e.id }; rej.append(dcPintaCarta(c, { al: () => dcVerCarta(c) })); }
      g.append(tit, rej);
    }
    s.append(pest, filtros, selects, sub, g); return;
  }
  for (const e of vista) {
    if (!e.visto) { g.append(dcBibTapado(dcBibTab === 'c' ? 'dc-bib-tapado-carta' : dcBibTab === 'r' ? 'dc-bib-tapado-rival' : 'dc-bib-tapado-fila')); continue; }
    if (dcBibTab === 'c') { const c = { id: e.id }, el = dcPintaCarta(c, { al: () => dcVerCarta(c) }); g.append(el); }
    else g.append(dcBibTab === 'r' ? dcBibRival(e.id) : dcBibTab === 'o' ? dcBibObjeto(e.id) : dcBibVentaja(e.id));
  }
  s.append(pest, filtros, sub, g);
}

;
// Fans Of Decks · Facciones: lo que comparten todas (el pool de ofertas de cada una, sus palabras clave nuevas y la pantalla de elegir líder).
// Cada facción vive en su archivo fac-<facción>.js (cartas, líder, mazo inicial y pasiva) y solo añade a DC_CARTAS, DC_MAZOS, DC_LIDERES y DC_FACCIONES.
// Los líderes se desbloquean en orden (DC_LIDERES_ORDEN) superando la campaña en normal; el orden alterna flojo y fuerte según el balance del bot simple (21-10-2026). Tras el flag 'decks-desbloqueo-lideres': apagado, están todos abiertos.
'use strict';
function dcLider() { return DC_LIDERES[DCP.run && DC_LIDERES[DCP.run.lider] ? DCP.run.lider : 'bunny']; }
const DC_LIDERES_ORDEN = ['bunny', 'directora', 'twitchking', 'epicchampion', 'necrolord', 'progamer', 'vikingo', 'cybermarine', 'memelord'];
function dcDesbloqueoLideres() { return NUCLEO.flag('decks-desbloqueo-lideres', 'Los líderes se desbloquean en orden superando la campaña', false); }
function dcLiderAbierto(k) { return !!DC_LIDERES[k] && (!dcDesbloqueoLideres() || k === DC_LIDERES_ORDEN[0] || (DCP.meta.lideres || []).includes(k)); }
// Al ganar en normal se abre el siguiente líder cerrado de la lista; devuelve su clave (o null).
function dcAbreLider() {
  if (!dcDesbloqueoLideres()) return null;
  const k = DC_LIDERES_ORDEN.find(x => DC_LIDERES[x] && !dcLiderAbierto(x)); if (!k) return null;
  (DCP.meta.lideres = DCP.meta.lideres || []).push(k); return k;
}
// Ganchos de la pasiva de la facción: dcGancho('nombre', C, …) llama a DC_FACCIONES[facción][nombre] si existe (alTurno, alJugar, alBaja, bono, sinAtaque, estados).
function dcGancho(n, ...a) { const F = dcFaccion(); return F && F[n] ? F[n](...a) : undefined; }
function dcFacDeCarta(id) { return DC_CARTAS[id].fac || 'animales'; }
// Las cartas que pueden ofrecerse al líder de la partida: las de su facción y las neutrales (sin su mazo inicial, sin cláusulas, spam ni legendarias).
function dcPool() {
  const k = DCP.run ? DCP.run.lider : 'bunny', fac = dcLider().faccion, ini = DC_MAZOS[k] || [];
  return Object.keys(DC_CARTAS).filter(id => { const D = DC_CARTAS[id], f = dcFacDeCarta(id); return !['clausula', 'spam'].includes(D.tipo) && D.rar !== 'legendary' && !ini.includes(id) && (f === fac || f === 'neutral'); });
}
// Las que da el jefe: legendarias de su facción o neutrales.
function dcLegendarias() { const fac = dcLider().faccion; return Object.keys(DC_CARTAS).filter(id => { const D = DC_CARTAS[id], f = dcFacDeCarta(id); return D.rar === 'legendary' && D.tipo !== 'clausula' && (f === fac || f === 'neutral'); }); }
// Palabras clave y efectos de las facciones nuevas (el glosario de la carta y los filtros de la Biblioteca las leen de aquí).
DC_PALABRAS.push(['perfora', 'Perfora el bloqueo.']);
Object.assign(DC_GLOSARIO, { perfora: 'Perfora el bloqueo: su daño se salta el bloqueo del rival.' });
Object.assign(DC_BIB_PROPIEDADES, { perfora: 'Perfora el bloqueo', resucita: 'Recupera cartas', pierde: 'Cuesta vida' });
// ---------- elegir líder ----------
// Lo que pide un líder cerrado: van en orden, y cada victoria en normal abre el siguiente.
function dcCandadoLider(k) {
  const i = DC_LIDERES_ORDEN.indexOf(k), prev = DC_LIDERES_ORDEN[i - 1];
  return prev && !dcLiderAbierto(prev) ? tr('Se abre después de {l}', { l: tr(DC_LIDERES[prev].nombre) }) : tr('Se abre superando la campaña en normal');
}
function dcEligeLider(alElegir) {
  const s = dcPanel(tr('Elige tu líder'));
  s.append(dcEl('p', 'dc-nota', tr(dcDesbloqueoLideres() ? 'Cada líder trae su facción, su pasiva y su mazo. Superando la campaña en normal se abre el siguiente.' : 'Cada líder trae su facción, su pasiva y su mazo. Por ahora están todos abiertos; más adelante se irán desbloqueando.')));
  for (const k of DC_LIDERES_ORDEN.filter(x => DC_LIDERES[x]).concat(Object.keys(DC_LIDERES).filter(x => !DC_LIDERES_ORDEN.includes(x)))) {   // en el orden en que se abren
    const L = DC_LIDERES[k], F = DC_FACCIONES[L.faccion], abierto = dcLiderAbierto(k), b = dcEl('button', 'dc-opcion dc-lider-op' + (abierto ? '' : ' dc-cerrada'));
    const arte = dcEl('span', 'dc-lider-op-arte'); arte.append(dcSprite(L.arte, 64));
    const txt = dcEl('span', 'dc-lider-op-txt');
    const paro = dcParoAbierto(k), estado = !abierto ? dcCandadoLider(k) : paro ? tr('Abierto hasta el paro +{n}', { n: paro }) : '';
    txt.append(dcEl('b', '', tr(L.nombre)), dcEl('small', 'dc-riesgo', tr(F.nombre) + ' · ' + tr('Vida {n}', { n: L.hp })));
    if (estado) txt.append(dcEl('small', 'dc-lider-estado' + (abierto ? '' : ' dc-lider-candado'), estado));
    txt.append( dcEl('span', '', tr(F.pasiva) + ': ' + tr(F.texto)), dcEl('span', '', tr(L.jugada.nombre) + ': ' + tr(L.jugada.texto, L.jugada)));
    b.append(arte, txt); b.dataset.lider = k; b.disabled = !abierto; b.onclick = () => { play('levelup'); alElegir(k); }; s.append(b);
  }
  const v = dcEl('button', 'btn-ghost ol', tr('VOLVER')); v.onclick = () => { play('select'); dcPortada(); }; s.append(v);
}

;
// Fans Of Decks · Facción No-Muertos (líder NecroLord): su Despedida no se pierde. Pasiva Renacer: la primera carta con Despedida que juegas cada turno vuelve al descarte.
// Juegan con cartas que se van, que vuelven (Resucitar), que cobran por irse (Cementerio de empresa) y compañeros que se quedan en la mesa. Idea del diseño: la Despedida es su moneda.
'use strict';
Object.assign(CFG.units, { necrolord: { r: 18 }, skeleton: { r: 9 }, zombie: { r: 12 }, ghostmage: { r: 13 }, banshee: { r: 13 }, skullknight: { r: 18 }, stitchbrute: { r: 24 }, sombra: { r: 13 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  skeleton: { fac: 'nomuertos', nombre: 'SkeletonCrew', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'skeleton', fx: { dano: 5, veces: 4, despedida: true }, asc: { dano: 6 }, texto: 'Cuatro esqueletos piratas: {dano} de daño, {veces} veces.' },
  zombie: { fac: 'nomuertos', nombre: 'CrunchZombie', tipo: 'empleado', rar: 'basic', coste: 2, arte: 'zombie', fx: { dano: 12, bloqueo: 10 }, asc: { dano: 16, bloqueo: 12 }, texto: 'Un programador zombi, lento pero duro: {dano} de daño y {bloqueo} de bloqueo.' },
  ataud: { fac: 'nomuertos', nombre: 'Ataúd con ruedas', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'AT', mini: 'almohada', fx: { bloqueo: 12 }, asc: { bloqueo: 17 }, texto: 'Te metes en el ataúd de la sala de descanso: {bloqueo} de bloqueo.' },
  sp_lapidas: { fac: 'nomuertos', nombre: 'Lluvia de lápidas', tipo: 'tarea', rar: 'common', coste: 2, arte: 'sp_lapidas', fx: { dano: 11, obj: 'todos', debil: 1 }, asc: { dano: 13 }, texto: 'Caen lápidas del techo: {dano} de daño a todos los rivales y Débil {debil}.' },
  requiem: { fac: 'nomuertos', nombre: 'Cántico de ultratumba', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'CU', mini: 'lag', fx: { roba: 1, fuerzaTurno: 1 }, asc: { fuerzaTurno: 2 }, texto: 'Gratis: roba {roba} y los empleados de este turno pegan +{fuerzaTurno}.' },
  // ---------- pool ----------
  ghostmage: { fac: 'nomuertos', nombre: 'GhostMage', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'ghostmage', fx: { dano: 16, debil: 1 }, asc: { dano: 18 }, texto: 'Escarcha desde lejos: {dano} de daño y Débil {debil}.' },
  banshee: { fac: 'nomuertos', nombre: 'Banshee', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'banshee', fx: { dano: 7, obj: 'todos', vulnerable: 1 }, asc: { dano: 11 }, texto: 'Su grito se oye en toda la oficina: {dano} de daño a todos los rivales y Vulnerable {vulnerable}.' },
  skullknight: { fac: 'nomuertos', nombre: 'SkullKnight', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'skullknight', fx: { dano: 11, bloqueo: 11, debil: 1 }, asc: { dano: 13, bloqueo: 13 }, texto: 'Espada de hielo y armadura de oficina: {dano} de daño, Débil {debil} y {bloqueo} de bloqueo.' },
  stitchbrute: { fac: 'nomuertos', nombre: 'StitchBrute', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'stitchbrute', fx: { bloqueo: 18, dano: 24, despedida: true }, asc: { bloqueo: 23, dano: 30 }, texto: 'Una mole cosida a trozos: {bloqueo} de bloqueo y {dano} de daño.' },
  sombra: { fac: 'nomuertos', nombre: 'Sombra', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'sombra', fx: { dano: 19, perfora: true }, asc: { dano: 24 }, texto: 'Una sombra sin cara que se cuela por debajo de la puerta: {dano} de daño.' },
  sp_formol: { fac: 'nomuertos', nombre: 'Poción de formol', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_formol', fx: { cura: 11, bloqueo: 10 }, asc: { cura: 13, bloqueo: 12 }, texto: 'Te conservas como nuevo: te cura {cura} y {bloqueo} de bloqueo.' },
  sp_crunch: { fac: 'nomuertos', nombre: 'Crunch', tipo: 'tarea', rar: 'epic', coste: 0, arte: 'sp_crunch', fx: { fuerzaTurno: 4, pierde: 4 }, asc: { pierde: 2 }, texto: 'Semana de crunch: los empleados de este turno pegan +{fuerzaTurno}, pero pierdes {pierde} de vida.' },
  sp_eternas: { fac: 'nomuertos', nombre: 'Horas extra eternas', tipo: 'tarea', rar: 'legendary', coste: 2, arte: 'sp_eternas', fx: { debil: 3, vulnerable: 3, obj: 'todos' }, asc: { coste: 1 }, texto: 'Todos los rivales se arrastran como zombis: Débil {debil} y Vulnerable {vulnerable}.' },
  cementerio: { fac: 'nomuertos', nombre: 'Cementerio de empresa', tipo: 'directiva', rar: 'rare', coste: 1, ic: 'CM', mini: 'pase_caducado', fx: { poder: 'cementerio', n: 2 }, asc: { n: 3 }, texto: 'Cementerio: cada vez que juegas una carta con Despedida, ganas {n} de bloqueo.' },
  resucitar: { fac: 'nomuertos', nombre: 'Vuelta del más allá', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'VA', mini: 'cafeina', fx: { resucita: true }, asc: { coste: 0 }, texto: 'La última carta que se despidió vuelve a tu mano.' },
  comp_esqueleto: { fac: 'nomuertos', nombre: 'Esqueleto de guardia', tipo: 'companero', rar: 'common', coste: 1, arte: 'skeleton', fx: { companero: true, turnos: 2, dano: 7 }, asc: { dano: 11 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_fantasma: { fac: 'nomuertos', nombre: 'Fantasma del becario', tipo: 'companero', rar: 'rare', coste: 2, arte: 'banshee', fx: { companero: true, turnos: 3, dano: 4, bloqueo: 6 }, asc: { dano: 5, bloqueo: 7 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida y te da {bloqueo} de bloqueo.' },
});
DC_MAZOS.necrolord = ['skeleton', 'skeleton', 'skeleton', 'skeleton', 'zombie', 'zombie', 'ataud', 'ataud', 'sp_lapidas', 'requiem'];
DC_FACCIONES.nomuertos = { nombre: 'No-Muertos', pasiva: 'Renacer', renacer: 1, texto: 'No-Muertos: la primera carta con Despedida que juegas cada turno no se va: vuelve a tu descarte, como si nada.' };
DC_LIDERES.necrolord = { nombre: 'NecroLord', faccion: 'nomuertos', arte: 'necrolord', hp: 70,
  jugada: { nombre: 'Levantar a los caídos', carga: 6, invoca: 'comp_esqueleto', n: 2, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: levanta {n} esqueletos que te guardan 2 turnos.' } };
DC_PODER_ICONO.cementerio = 'cura';
Object.assign(DC_BIB_FACCIONES, { nomuertos: 'No-Muertos' });

;
// Fans Of Decks · Facción Héroes (líder EpicChampion): cada rival derrotado da experiencia. Pasiva Experiencia: cada 3 bajas subes de nivel (+1 Fuerza el resto de la reunión, hasta nivel 5).
// Pocos golpes grandes, rematar rivales y cartas que escalan con el nivel (porNivel). Los ganchos (alBaja, alJugar, estados) los llama combate.js a través de dcGancho.
'use strict';
Object.assign(CFG.units, { epicchampion: { r: 20 }, cupidarcher: { r: 11 }, hoplite: { r: 11 }, shieldmaiden: { r: 15 }, thundergod: { r: 15 }, medusa: { r: 13 }, minotaur: { r: 21 }, arpia: { r: 13 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  hoplite: { fac: 'heroes', nombre: 'Hoplites', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'hoplite', fx: { dano: 4, veces: 3 }, asc: { dano: 7 }, texto: 'Tres soldados con lanza larga: {dano} de daño, {veces} veces.' },
  shieldmaiden: { fac: 'heroes', nombre: 'ShieldMaiden', tipo: 'empleado', rar: 'basic', coste: 2, arte: 'shieldmaiden', fx: { dano: 8, bloqueo: 10 }, asc: { dano: 10, bloqueo: 12 }, texto: 'La valquiria del escudo: {dano} de daño y {bloqueo} de bloqueo.' },
  cupidarcher: { fac: 'heroes', nombre: 'CupidArcher', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'cupidarcher', fx: { dano: 9 }, asc: { dano: 11 }, texto: 'Una flecha desde lejos: {dano} de daño.' },
  escudo_bronce: { fac: 'heroes', nombre: 'Escudo de bronce', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'EB', mini: 'piel', fx: { bloqueo: 9 }, asc: { bloqueo: 12 }, texto: 'Levantas el escudo de la sala de trofeos: {bloqueo} de bloqueo.' },
  sp_rayo: { fac: 'heroes', nombre: 'Rayo divino', tipo: 'tarea', rar: 'basic', coste: 2, arte: 'sp_rayo', fx: { dano: 17 }, asc: { dano: 21 }, texto: 'Un dios enfadado desde la nube de la oficina: {dano} de daño.' },
  arenga: { fac: 'heroes', nombre: 'Arenga', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'AR', mini: 'grito', fx: { bloqueo: 4, roba: 1 }, asc: { bloqueo: 8 }, texto: 'Una charla motivacional a voces: {bloqueo} de bloqueo y roba {roba}.' },
  // ---------- pool ----------
  thundergod: { fac: 'heroes', nombre: 'ThunderGod', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'thundergod', fx: { dano: 10, obj: 'todos' }, asc: { dano: 12 }, texto: 'Su rayo salta de rival en rival: {dano} de daño a todos los rivales.' },
  medusa: { fac: 'heroes', nombre: 'Medusa', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'medusa', fx: { dano: 7, aturde: 1 }, asc: { dano: 9 }, texto: 'Se baja las gafas de sol: {dano} de daño y el rival pierde su próximo turno, petrificado.' },
  minotaur: { fac: 'heroes', nombre: 'Minotaur', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'minotaur', fx: { dano: 12, cond: 'primerGolpe', aturde: 1 }, asc: { dano: 14 }, texto: 'Embiste con el hacha doble: {dano} de daño, el triple si el rival tiene toda la vida, y lo aturde.' },
  arpia: { fac: 'heroes', nombre: 'Arpía', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'arpia', fx: { dano: 8, porNivel: 3 }, asc: { dano: 10, porNivel: 4 }, texto: 'Cae desde arriba: {dano} de daño, y {porNivel} más por cada nivel que tengas.' },
  falange: { fac: 'heroes', nombre: 'Falange', tipo: 'empleado', rar: 'common', coste: 2, arte: 'hoplite', fx: { dano: 4, bloqueo: 10 }, asc: { dano: 8, bloqueo: 12 }, texto: 'Escudos juntos y lanzas fuera: {dano} de daño y {bloqueo} de bloqueo.' },
  sp_ambrosia: { fac: 'heroes', nombre: 'Ambrosía', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_ambrosia', fx: { cura: 9, bloqueo: 4 }, asc: { cura: 12, bloqueo: 8 }, texto: 'La bebida de los dioses, en vaso de plástico: te cura {cura} y {bloqueo} de bloqueo.' },
  sp_nerfeo: { fac: 'heroes', nombre: 'Nerfeo divino', tipo: 'tarea', rar: 'legendary', coste: 2, arte: 'sp_nerfeo', fx: { debil: 3, vulnerable: 2, obj: 'todos' }, asc: { coste: 1 }, texto: 'Los dioses publican un parche: todos los rivales con Débil {debil} y Vulnerable {vulnerable}.' },
  hazana: { fac: 'heroes', nombre: 'Hazaña', tipo: 'tarea', rar: 'epic', coste: 2, ic: 'HZ', mini: 'furia', fx: { dano: 12, porNivel: 4 }, asc: { dano: 14, porNivel: 5 }, texto: 'Lo que cuentan los bardos: {dano} de daño, y {porNivel} más por cada nivel que tengas.' },
  duelo: { fac: 'heroes', nombre: 'Duelo singular', tipo: 'tarea', rar: 'common', coste: 1, ic: 'DU', mini: 'ragdoll', fx: { dano: 8, vulnerable: 1 }, asc: { dano: 11 }, texto: 'Uno contra uno en el pasillo: {dano} de daño y Vulnerable {vulnerable}.' },
  entrenamiento: { fac: 'heroes', nombre: 'Entrenamiento', tipo: 'tramite', rar: 'common', coste: 1, ic: 'EN', mini: 'speedrun', fx: { xp: 2, roba: 1 }, asc: { xp: 3 }, texto: 'Una hora en el gimnasio de la oficina: ganas {xp} de experiencia y robas {roba}.' },
  aliento: { fac: 'heroes', nombre: 'Segundo aliento', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'SA', mini: 'cafeina', fx: { cura: 8, roba: 1 }, asc: { cura: 11 }, texto: 'Te levantas otra vez: te cura {cura} y robas {roba}.' },
  estandarte: { fac: 'heroes', nombre: 'Estandarte de guerra', tipo: 'directiva', rar: 'rare', coste: 1, ic: 'ET', mini: 'lanzaconfeti', fx: { poder: 'estandarte', n: 4 }, asc: { n: 6 }, texto: 'Estandarte: cada rival que derrotas te da {n} de bloqueo.' },
  comp_escudero: { fac: 'heroes', nombre: 'Escudero', tipo: 'companero', rar: 'common', coste: 1, arte: 'hoplite', fx: { companero: true, turnos: 3, bloqueo: 3 }, asc: { bloqueo: 4 }, texto: 'Se queda {turnos} turnos: al acabar cada uno te da {bloqueo} de bloqueo.' },
  comp_cupido: { fac: 'heroes', nombre: 'Cupido de guardia', tipo: 'companero', rar: 'rare', coste: 2, arte: 'cupidarcher', fx: { companero: true, turnos: 3, dano: 4 }, asc: { dano: 8 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
});
DC_MAZOS.epicchampion = ['hoplite', 'hoplite', 'hoplite', 'shieldmaiden', 'shieldmaiden', 'cupidarcher', 'escudo_bronce', 'escudo_bronce', 'sp_rayo', 'arenga'];
DC_FACCIONES.heroes = { nombre: 'Héroes', pasiva: 'Experiencia', texto: 'Héroes: cada 3 rivales derrotados subes de nivel y ganas +1 de Fuerza el resto de la reunión (hasta el nivel 5).',
  alBaja(C) {
    C.xp = (C.xp || 0) + 1; if (C.poderes.estandarte) { C.bloqueo += C.poderes.estandarte; C.eventos.push({ t: 'bloqueo', r: -1, n: C.poderes.estandarte }); }
    dcSubeNivel(C);
  },
  alJugar(C, c, D, fx) { if (fx.xp) { C.xp = (C.xp || 0) + fx.xp; dcSubeNivel(C); } },
  estados(C) { return [{ cls: 'dc-est-fijo', icono: 'fuerza', texto: tr('Nivel'), n: (C.nivel || 0) + '/5', explica: tr(DC_FACCIONES.heroes.texto) + ' ' + tr('Experiencia: {n} de 3.', { n: (C.xp || 0) % 3 }) }]; } };
// Cada 3 de experiencia es un nivel (tope 5); el nivel sube la Fuerza y las cartas «por nivel».
function dcSubeNivel(C) {
  while ((C.nivel || 0) < 5 && (C.xp || 0) >= ((C.nivel || 0) + 1) * 3) { C.nivel = (C.nivel || 0) + 1; C.fuerza++; C.log.push(tr('¡Subes al nivel {n}!', { n: C.nivel })); }
}
DC_LIDERES.epicchampion = { nombre: 'EpicChampion', faccion: 'heroes', arte: 'epicchampion', hp: 78,
  jugada: { nombre: 'Team Fight', carga: 6, dano: 6, fuerzaTurno: 2, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: {dano} de daño a todos los rivales y tus empleados pegan +{fuerzaTurno} este turno.' } };
DC_PODER_ICONO.estandarte = 'defensa';
DC_BIB_PROPIEDADES.xp = 'Da experiencia'; DC_BIB_PROPIEDADES.porNivel = 'Escala con el nivel';
Object.assign(DC_BIB_FACCIONES, { heroes: 'Héroes' });

;
// Fans Of Decks · Facción Ciberpunks (líder CyberMarine): control con bloqueo, Blindaje y hackeo (Débil, aturdir). Pasiva Escudos: cada turno empiezas con un escudo de plasma
// (3 de bloqueo; 8 si el turno anterior no te pegaron). Francotirador que perfora y drones que caen del cielo. Los ganchos (alTurno, estados) los llama combate.js a través de dcGancho.
'use strict';
Object.assign(CFG.units, { cybermarine: { r: 19 }, nanobot: { r: 8 }, cyberninja: { r: 12 }, techdroid: { r: 13 }, hackerkid: { r: 11 }, neonsniper: { r: 12 }, siegemech: { r: 22 }, dron: { r: 12 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  nanobot: { fac: 'ciber', nombre: 'NanoBots', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'nanobot', fx: { dano: 2, veces: 4 }, asc: { dano: 3 }, texto: 'Cuatro robots diminutos rodean al rival: {dano} de daño, {veces} veces.' },
  techdroid: { fac: 'ciber', nombre: 'TechDroid', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'techdroid', fx: { bloqueo: 4, cura: 2 }, asc: { bloqueo: 6, cura: 3 }, texto: 'Soporte técnico a domicilio: {bloqueo} de bloqueo y te cura {cura}.' },
  cyberninja: { fac: 'ciber', nombre: 'CyberNinja', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'cyberninja', fx: { dano: 7 }, asc: { dano: 9 }, texto: 'Se teletransporta con la katana de neón: {dano} de daño.' },
  parche: { fac: 'ciber', nombre: 'Parche de seguridad', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'PS', mini: 'plasma', fx: { bloqueo: 6 }, asc: { bloqueo: 9 }, texto: 'Un parche urgente de viernes por la tarde: {bloqueo} de bloqueo.' },
  sp_nanobots: { fac: 'ciber', nombre: 'Parche de nanobots', tipo: 'tarea', rar: 'basic', coste: 1, arte: 'sp_nanobots', fx: { cura: 4, bloqueo: 5 }, asc: { cura: 6, bloqueo: 8 }, texto: 'Nanobots que reparan: te curan {cura} y {bloqueo} de bloqueo.' },
  escaneo: { fac: 'ciber', nombre: 'Escaneo de puertos', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'EP', mini: 'ping', fx: { debil: 1, roba: 1 }, asc: { debil: 2 }, texto: 'Gratis: el rival con Débil {debil} y robas {roba}.' },
  // ---------- pool ----------
  hackerkid: { fac: 'ciber', nombre: 'HackerKid', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'hackerkid', fx: { dano: 4, aturde: 1, debil: 1 }, asc: { dano: 6 }, texto: 'Hackea al rival: {dano} de daño, Débil {debil} y pierde su próximo turno.' },
  neonsniper: { fac: 'ciber', nombre: 'NeonSniper', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'neonsniper', fx: { dano: 13, perfora: true }, asc: { dano: 17 }, texto: 'Un solo disparo desde el edificio de enfrente: {dano} de daño que se salta el bloqueo.' },
  siegemech: { fac: 'ciber', nombre: 'SiegeMech', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'siegemech', fx: { dano: 10, obj: 'todos', bloqueo: 9 }, asc: { dano: 13, bloqueo: 12 }, texto: 'Artillería de asedio: {dano} de daño a todos los rivales y {bloqueo} de bloqueo.' },
  dron: { fac: 'ciber', nombre: 'DronCazador', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'dron', fx: { dano: 9, perfora: true, vulnerable: 1 }, asc: { dano: 12 }, texto: 'Cae del techo: {dano} de daño que se salta el bloqueo y deja Vulnerable {vulnerable}.' },
  firewall: { fac: 'ciber', nombre: 'Firewall', tipo: 'empleado', rar: 'common', coste: 2, ic: 'FW', mini: 'casco_moto', fx: { bloqueo: 10, blindaje: 1 }, asc: { bloqueo: 14, blindaje: 2 }, texto: 'El cortafuegos del departamento: {bloqueo} de bloqueo y Blindaje {blindaje}.' },
  sp_orbital: { fac: 'ciber', nombre: 'Ataque orbital', tipo: 'tarea', rar: 'epic', coste: 3, arte: 'sp_orbital', fx: { dano: 16, obj: 'todos' }, asc: { dano: 21 }, texto: 'Un satélite marca la sala y, un turno después de pensarlo, dispara: {dano} de daño a todos los rivales.' },
  sp_update: { fac: 'ciber', nombre: 'Actualización obligatoria', tipo: 'tarea', rar: 'legendary', coste: 1, arte: 'sp_update', fx: { aturde: 1, debil: 2, obj: 'todos' }, asc: { coste: 0 }, texto: 'Instalando la actualización 1 de 47: todos los rivales pierden su próximo turno y quedan con Débil {debil}.' },
  inyeccion: { fac: 'ciber', nombre: 'Inyección SQL', tipo: 'tarea', rar: 'common', coste: 1, ic: 'SQ', mini: 'bullet', fx: { dano: 5, debil: 1 }, asc: { dano: 8 }, texto: '{dano} de daño y Débil {debil}: borra la agenda del rival.' },
  cortafuegos: { fac: 'ciber', nombre: 'Cortafuegos corporativo', tipo: 'directiva', rar: 'rare', coste: 2, ic: 'CC', mini: 'mazo_hotfix', fx: { poder: 'cortafuegos', n: 4 }, asc: { n: 6 }, texto: 'Cortafuegos: al empezar cada turno, {n} de bloqueo más.' },
  overclock: { fac: 'ciber', nombre: 'Overclock', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'OC', mini: 'speedrun', fx: { bloqueo: 5, blindaje: 2, roba: 1 }, asc: { bloqueo: 7 }, texto: '{bloqueo} de bloqueo, Blindaje {blindaje} y robas {roba}.' },
  comp_dron: { fac: 'ciber', nombre: 'Dron de apoyo', tipo: 'companero', rar: 'common', coste: 1, arte: 'dron', fx: { companero: true, turnos: 2, dano: 4 }, asc: { dano: 6 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_marine: { fac: 'ciber', nombre: 'Escolta de plasma', tipo: 'companero', rar: 'rare', coste: 2, arte: 'cybermarine', fx: { companero: true, turnos: 3, dano: 2, bloqueo: 5 }, asc: { dano: 3, bloqueo: 7 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida y te da {bloqueo} de bloqueo.' },
});
DC_MAZOS.cybermarine = ['nanobot', 'nanobot', 'techdroid', 'techdroid', 'cyberninja', 'parche', 'parche', 'sp_nanobots', 'escaneo', 'cyberninja'];
DC_FACCIONES.ciber = { nombre: 'Ciberpunks', pasiva: 'Escudos', escudo: 3, escudoLleno: 8, texto: 'Ciberpunks: empiezas cada turno con un escudo de plasma de 3 de bloqueo; si el turno anterior no te pegaron, es de 8.',
  alTurno(C) {
    const F = DC_FACCIONES.ciber, n = C.turno === 1 || !C.golpeado ? F.escudoLleno : F.escudo;
    C.bloqueo += n; C.golpeado = false; C.eventos.push({ t: 'bloqueo', r: -1, n });
    if (C.poderes.cortafuegos) { C.bloqueo += C.poderes.cortafuegos; C.eventos.push({ t: 'bloqueo', r: -1, n: C.poderes.cortafuegos }); }
  },
  estados(C) { const F = DC_FACCIONES.ciber; return [{ cls: 'dc-est-fijo', icono: 'defensa', texto: tr(F.pasiva), n: C.golpeado ? F.escudo : F.escudoLleno, explica: tr(F.texto) }]; } };
DC_LIDERES.cybermarine = { nombre: 'CyberMarine', faccion: 'ciber', arte: 'cybermarine', hp: 72,
  jugada: { nombre: 'Orbital Drop', carga: 6, invoca: 'comp_dron', n: 2, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: le caen del cielo {n} drones que te guardan 2 turnos.' } };
DC_PODER_ICONO.cortafuegos = 'defensa';
Object.assign(DC_BIB_FACCIONES, { ciber: 'Ciberpunks' });

;
// Fans Of Decks · Facción Streamers (líder StreamKing): muchas cartas baratas y encadenarlas. Pasiva Hype: cada 4 cartas que juegas en un turno, el chat se anima y robas 1.
// Aturdir con ViralBot, curar con SnackMom y cartas que cuentan como más de una para el Hype (fx.hype). Los ganchos (alTurno, alJugar, estados) los llama combate.js con dcGancho.
'use strict';
Object.assign(CFG.units, { twitchking: { r: 19 }, subswarm: { r: 9 }, hypebeast: { r: 12 }, viralbot: { r: 13 }, snackmom: { r: 13 }, hypetrain: { r: 18 }, banhammer: { r: 21 }, hater: { r: 13 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  subswarm: { fac: 'streamers', nombre: 'SubSwarm', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'subswarm', fx: { dano: 2, veces: 3 }, asc: { dano: 3 }, texto: 'Tres suscriptores muy entregados: {dano} de daño, {veces} veces.' },
  hypebeast: { fac: 'streamers', nombre: 'HypeBeast', tipo: 'empleado', rar: 'basic', coste: 0, arte: 'hypebeast', fx: { dano: 2 }, asc: { dano: 3 }, texto: 'Gratis: va tan rápido que casi no se le ve. {dano} de daño.' },
  snackmom: { fac: 'streamers', nombre: 'SnackMom', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'snackmom', fx: { cura: 2, bloqueo: 2 }, asc: { cura: 4, bloqueo: 3 }, texto: 'Bocadillos para todos: te cura {cura} y {bloqueo} de bloqueo.' },
  tema: { fac: 'streamers', nombre: 'Tema de entrada', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'TE', mini: 'auriculares', fx: { bloqueo: 3 }, asc: { bloqueo: 4 }, texto: 'Sales con tu música: {bloqueo} de bloqueo.' },
  saludo: { fac: 'streamers', nombre: 'Saludo al chat', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'SC', mini: 'emotes', fx: { roba: 1 }, asc: { roba: 2 }, texto: 'Gratis: «¡Hola, chat!» Robas {roba}.' },
  sp_donaciones: { fac: 'streamers', nombre: 'Lluvia de donaciones', tipo: 'tarea', rar: 'basic', coste: 2, arte: 'sp_donaciones', fx: { dano: 2, obj: 'todos', caos: 1 }, asc: { dano: 3 }, texto: 'Caen monedas de los fans: {dano} de daño a todos los rivales y +{caos} CAOS.' },
  // ---------- pool ----------
  viralbot: { fac: 'streamers', nombre: 'ViralBot', tipo: 'empleado', rar: 'rare', coste: 1, arte: 'viralbot', fx: { dano: 2, aturde: 1 }, asc: { dano: 3 }, texto: 'Graba un clip del rival: {dano} de daño y pierde su próximo turno viéndose.' },
  hypetrain: { fac: 'streamers', nombre: 'HypeTrain', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'hypetrain', fx: { dano: 7, hype: 1 }, asc: { dano: 9 }, texto: 'Nadie lo para: {dano} de daño y cuenta como dos cartas para el Hype.' },
  moderador: { fac: 'streamers', nombre: 'BanHammer', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'banhammer', fx: { dano: 3, obj: 'todos', debil: 1 }, asc: { dano: 4 }, texto: 'Martillazo del moderador: {dano} de daño a todos los rivales y Débil {debil}.' },
  hater: { fac: 'streamers', nombre: 'Hater', tipo: 'empleado', rar: 'rare', coste: 1, arte: 'hater', fx: { dano: 4, cond: 'noMax' }, asc: { dano: 5 }, texto: '«ESTO ES MALÍSIMO»: {dano} de daño; el doble si el rival no es el que más vida tiene.' },
  mama: { fac: 'streamers', nombre: 'Bocadillo de la madre', tipo: 'tramite', rar: 'common', coste: 1, ic: 'BM', mini: 'baguette', fx: { cura: 3, roba: 1 }, asc: { cura: 5 }, texto: 'Te trae la merienda al directo: te cura {cura} y robas {roba}.' },
  sp_merienda: { fac: 'streamers', nombre: 'Pausa para merendar', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_merienda', fx: { cura: 4, bloqueo: 2 }, asc: { cura: 7, bloqueo: 4 }, texto: 'Un descanso en pleno directo: te cura {cura} y {bloqueo} de bloqueo.' },
  sp_baneo: { fac: 'streamers', nombre: 'Ban temporal', tipo: 'tarea', rar: 'legendary', coste: 2, arte: 'sp_baneo', fx: { dano: 4, aturde: 1, obj: 'todos' }, asc: { coste: 1 }, texto: 'El moderador banea a todos: {dano} de daño a cada rival y pierden su próximo turno.' },
  clip: { fac: 'streamers', nombre: 'Clip viral', tipo: 'tarea', rar: 'common', coste: 0, ic: 'CV', mini: 'lanzaconfeti', fx: { dano: 2, hype: 1 }, asc: { dano: 3 }, texto: 'Gratis: {dano} de daño y cuenta como dos cartas para el Hype.' },
  directo: { fac: 'streamers', nombre: 'Directo de madrugada', tipo: 'tramite', rar: 'epic', coste: 1, ic: 'DM', mini: 'dlc', fx: { caos: 2, roba: 2, despedida: true }, asc: { roba: 3 }, texto: 'El chat no se va a dormir: +{caos} CAOS y robas {roba}.' },
  patrocinio: { fac: 'streamers', nombre: 'Patrocinador oficial', tipo: 'directiva', rar: 'rare', coste: 2, ic: 'PO', mini: 'zanahoria_oro', fx: { poder: 'patrocinio', n: 1 }, asc: { coste: 1 }, texto: 'Patrocinio: al empezar cada turno, +{n} CAOS.' },
  comp_sub: { fac: 'streamers', nombre: 'Suscriptor fiel', tipo: 'companero', rar: 'common', coste: 1, arte: 'subswarm', fx: { companero: true, turnos: 3, dano: 2 }, asc: { dano: 3 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_mama: { fac: 'streamers', nombre: 'La madre con la nevera', tipo: 'companero', rar: 'rare', coste: 2, arte: 'snackmom', fx: { companero: true, turnos: 3, cura: 2, bloqueo: 2 }, asc: { cura: 3, bloqueo: 3 }, texto: 'Se queda {turnos} turnos: al acabar cada uno te cura {cura} y te da {bloqueo} de bloqueo.' },
});
DC_MAZOS.twitchking = ['subswarm', 'subswarm', 'hypebeast', 'hypebeast', 'snackmom', 'tema', 'tema', 'saludo', 'saludo', 'sp_donaciones'];
DC_FACCIONES.streamers = { nombre: 'Streamers', pasiva: 'Hype', hype: 4, texto: 'Streamers: cada 4 cartas que juegas en un turno, el chat se anima y robas 1.',
  alTurno(C) { C.hypeCuenta = 0; if (C.poderes.patrocinio) { C.caos += C.poderes.patrocinio; C.log.push(tr('El patrocinador te da {n} CAOS', { n: C.poderes.patrocinio })); } },
  alJugar(C, c, D, fx) {
    const H = DC_FACCIONES.streamers.hype, antes = Math.floor((C.hypeCuenta || 0) / H); C.hypeCuenta = (C.hypeCuenta || 0) + 1 + (fx.hype || 0);
    const n = Math.floor(C.hypeCuenta / H) - antes; if (n > 0) { dcRoba(C, n); C.log.push(tr('¡El chat se anima! Robas {n}', { n })); }
  },
  estados(C) { return [{ cls: 'dc-est-turno', icono: 'refuerzo', texto: tr('Hype'), n: (C.hypeCuenta || 0) % DC_FACCIONES.streamers.hype + '/' + DC_FACCIONES.streamers.hype, explica: tr(DC_FACCIONES.streamers.texto), turno: true }]; } };
DC_LIDERES.twitchking = { nombre: 'StreamKing', faccion: 'streamers', arte: 'twitchking', hp: 70,
  jugada: { nombre: 'En directo', carga: 8, caos: 3, roba: 1, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: +{caos} CAOS ahora y robas {roba}. El chat lo agradece.' } };
DC_PODER_ICONO.patrocinio = 'fuerza';
DC_BIB_PROPIEDADES.hype = 'Cuenta doble para el Hype';
Object.assign(DC_BIB_FACCIONES, { streamers: 'Streamers' });

;
// Fans Of Decks · Facción Comunidad Gamer (líder ProGamer): mazos variados, un poco de todo y robar. Pasiva Comunidad: tu carta suma +1 al daño, el bloqueo o la cura por cada tipo
// DISTINTO de carta que ya has jugado ese turno (hasta +4; lo contrario de la Racha salvaje, que premia repetir). Los ganchos (bono, estados) los llama combate.js con dcGancho.
'use strict';
Object.assign(CFG.units, { progamer: { r: 18 }, noobs: { r: 10 }, speedrunner: { r: 12 }, modder: { r: 13 }, coleccionista: { r: 13 }, ragequitter: { r: 15 }, recreativa: { r: 22 }, campero: { r: 14 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  noobs: { fac: 'gamer', nombre: 'Noobs', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'noobs', fx: { dano: 2, veces: 3 }, asc: { dano: 3 }, texto: 'Tres novatos con gorro de hélice: {dano} de daño, {veces} veces.' },
  speedrunner: { fac: 'gamer', nombre: 'Speedrunner', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'speedrunner', fx: { dano: 7, roba: 1 }, asc: { dano: 9 }, texto: 'Se salta media reunión: {dano} de daño y robas {roba}.' },
  modder: { fac: 'gamer', nombre: 'Modder', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'modder', fx: { bloqueo: 8, cura: 1 }, asc: { bloqueo: 10, cura: 2 }, texto: 'Arregla la reunión mejor que la empresa: {bloqueo} de bloqueo y te cura {cura}.' },
  guia: { fac: 'gamer', nombre: 'Guía de trucos', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'GT', mini: 'emotes', fx: { bloqueo: 7, roba: 1 }, asc: { bloqueo: 9 }, texto: 'Alguien lo ha escrito en un foro: {bloqueo} de bloqueo y robas {roba}.' },
  logro: { fac: 'gamer', nombre: 'Logro desbloqueado', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'LD', mini: 'lanzaconfeti', fx: { roba: 1, bloqueo: 2 }, asc: { bloqueo: 5 }, texto: 'Gratis: ¡ding! Robas {roba} y {bloqueo} de bloqueo.' },
  sp_critico: { fac: 'gamer', nombre: 'Golpe crítico', tipo: 'tarea', rar: 'basic', coste: 2, arte: 'sp_critico', fx: { dano: 14 }, asc: { dano: 20 }, texto: '¡CRÍTICO! {dano} de daño.' },
  // ---------- pool ----------
  coleccionista: { fac: 'gamer', nombre: 'Coleccionista', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'coleccionista', fx: { dano: 8, obj: 'todos' }, asc: { dano: 10 }, texto: 'Lanza sus juegos en disco y rebotan en todos: {dano} de daño a todos los rivales.' },
  ragequitter: { fac: 'gamer', nombre: 'RageQuitter', tipo: 'empleado', rar: 'common', coste: 1, arte: 'ragequitter', fx: { dano: 17, pierde: 3, despedida: true }, asc: { dano: 22 }, texto: 'Pierde, se enfada y tira el mando: {dano} de daño, pero pierdes {pierde} de vida.' },
  recreativa: { fac: 'gamer', nombre: 'Recreativa', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'recreativa', fx: { bloqueo: 14, dano: 12, roba: 1 }, asc: { bloqueo: 18, dano: 15 }, texto: 'Una máquina arcade con piernas: {bloqueo} de bloqueo, {dano} de daño y robas {roba}.' },
  campero: { fac: 'gamer', nombre: 'Campero', tipo: 'empleado', rar: 'rare', coste: 1, arte: 'campero', fx: { dano: 7, cond: 'primerGolpe' }, asc: { dano: 9 }, texto: 'Escondido en el arbusto de la sala: {dano} de daño; el triple si el rival tiene toda la vida.' },
  sp_review: { fac: 'gamer', nombre: 'Review bombing', tipo: 'tarea', rar: 'epic', coste: 1, arte: 'sp_review', fx: { vulnerable: 2, obj: 'todos', roba: 1 }, asc: { vulnerable: 3 }, texto: 'Mil reseñas de una estrella: todos los rivales con Vulnerable {vulnerable} y robas {roba}.' },
  sp_energetica: { fac: 'gamer', nombre: 'Bebida energética', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_energetica', fx: { cura: 8, fuerzaTurno: 1 }, asc: { cura: 12, fuerzaTurno: 2 }, texto: 'Una lata para todos: te cura {cura} y los empleados de este turno pegan +{fuerzaTurno}.' },
  sp_ping: { fac: 'gamer', nombre: 'Ping de 999', tipo: 'tarea', rar: 'legendary', coste: 1, arte: 'sp_ping', fx: { aturde: 1, obj: 'todos', roba: 1 }, asc: { coste: 0 }, texto: 'Lag horrible: todos los rivales pierden su próximo turno y robas {roba}.' },
  combo: { fac: 'gamer', nombre: 'Combo de teclas', tipo: 'tarea', rar: 'common', coste: 1, ic: 'CT', mini: 'speedrun', fx: { dano: 8, vulnerable: 1 }, asc: { dano: 12 }, texto: '{dano} de daño y Vulnerable {vulnerable}.' },
  parche_eq: { fac: 'gamer', nombre: 'Parche de equilibrio', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'PQ', mini: 'mazo_hotfix', fx: { debil: 2, bloqueo: 7 }, asc: { bloqueo: 10 }, texto: 'Nerfeas al rival: Débil {debil} y {bloqueo} de bloqueo.' },
  torneo: { fac: 'gamer', nombre: 'Torneo de la comunidad', tipo: 'directiva', rar: 'rare', coste: 1, ic: 'TO', mini: 'ceo', fx: { poder: 'torneo', n: 1 }, asc: { n: 2 }, texto: 'Torneo: la Comunidad suma {n} más a cada carta durante la reunión.' },
  comp_noob: { fac: 'gamer', nombre: 'Noob con ganas', tipo: 'companero', rar: 'common', coste: 1, arte: 'noobs', fx: { companero: true, turnos: 3, dano: 3 }, asc: { dano: 7 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_modder: { fac: 'gamer', nombre: 'Moderador del foro', tipo: 'companero', rar: 'rare', coste: 2, arte: 'modder', fx: { companero: true, turnos: 3, bloqueo: 5, cura: 2 }, asc: { bloqueo: 7, cura: 3 }, texto: 'Se queda {turnos} turnos: al acabar cada uno te da {bloqueo} de bloqueo y te cura {cura}.' },
});
DC_MAZOS.progamer = ['noobs', 'noobs', 'speedrunner', 'speedrunner', 'modder', 'guia', 'guia', 'logro', 'sp_critico', 'sp_critico'];
DC_FACCIONES.gamer = { nombre: 'Comunidad Gamer', pasiva: 'Comunidad', tope: 4, texto: 'Comunidad Gamer: cada carta suma +1 a su daño, bloqueo o cura por cada tipo distinto de carta que ya hayas jugado ese turno (hasta +4).',
  bono(C, D) { return Math.min(DC_FACCIONES.gamer.tope + (C.poderes.torneo || 0), Object.keys(C.tiposTurno).filter(t => t !== D.tipo).length + (C.poderes.torneo || 0)); },
  estados(C) { const n = Object.keys(C.tiposTurno).length + (C.poderes.torneo || 0); return [{ cls: 'dc-est-turno', icono: 'refuerzo', texto: tr('Comunidad'), n: '+' + Math.min(DC_FACCIONES.gamer.tope + (C.poderes.torneo || 0), n), explica: tr(DC_FACCIONES.gamer.texto), turno: true }]; } };
DC_LIDERES.progamer = { nombre: 'ProGamer', faccion: 'gamer', arte: 'progamer', hp: 68,
  jugada: { nombre: 'Combo', carga: 6, dano: 6, roba: 2, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: {dano} de daño a todos los rivales y robas {roba}.' } };
DC_PODER_ICONO.torneo = 'fuerza';
Object.assign(DC_BIB_FACCIONES, { gamer: 'Comunidad Gamer' });

;
// Fans Of Decks · Facción Cultura Pop (líder LaDirectora): empleados y compañeros que se multiplican. Pasiva Secuela: el primer Empleado que juegas cada turno deja en tu descarte
// una copia «2» con la mitad de cifras (solo esa reunión). Los ganchos (alTurno, alJugar, estados) los llama combate.js con dcGancho; la copia lleva `mitad` y dcFx la reduce (partida.js).
'use strict';
Object.assign(CFG.units, { directora: { r: 18 }, extras: { r: 9 }, doble: { r: 12 }, detective: { r: 12 }, heroe: { r: 14 }, spoiler: { r: 13 }, kaiju: { r: 24 }, paparazzi: { r: 13 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  extras: { fac: 'pop', nombre: 'Extras', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'extras', fx: { dano: 5, veces: 3 }, asc: { dano: 6 }, texto: 'Tres extras con disfraz de cartón: {dano} de daño, {veces} veces.' },
  doble: { fac: 'pop', nombre: 'DobleDeAcción', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'doble', fx: { dano: 13 }, asc: { dano: 16 }, texto: 'Rueda la escena peligrosa: {dano} de daño.' },
  heroe: { fac: 'pop', nombre: 'HéroeDeSaldo', tipo: 'empleado', rar: 'basic', coste: 2, arte: 'heroe', fx: { dano: 11, bloqueo: 14 }, asc: { dano: 14, bloqueo: 18 }, texto: 'Capa de cortina y mucho aguante: {dano} de daño y {bloqueo} de bloqueo.' },
  claqueta: { fac: 'pop', nombre: 'Claqueta', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'CL', mini: 'casco_moto', fx: { bloqueo: 13 }, asc: { bloqueo: 18 }, texto: '¡Toma uno! {bloqueo} de bloqueo.' },
  toma_falsa: { fac: 'pop', nombre: 'Toma falsa', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'TF', mini: 'emotes', fx: { roba: 1 }, asc: { roba: 2 }, texto: 'Gratis: se ríen todos y repites la toma. Robas {roba}.' },
  sp_taquilla: { fac: 'pop', nombre: 'Explosión de taquilla', tipo: 'tarea', rar: 'basic', coste: 2, arte: 'sp_taquilla', fx: { dano: 13, obj: 'todos' }, asc: { dano: 18 }, texto: 'Doscientos millones de presupuesto: {dano} de daño a todos los rivales.' },
  // ---------- pool ----------
  detective: { fac: 'pop', nombre: 'Detective', tipo: 'empleado', rar: 'rare', coste: 1, arte: 'detective', fx: { dano: 8, vulnerable: 2 }, asc: { dano: 11 }, texto: 'Encuentra el punto débil: {dano} de daño y Vulnerable {vulnerable}.' },
  spoiler: { fac: 'pop', nombre: 'Spoiler', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'spoiler', fx: { dano: 10, aturde: 1 }, asc: { dano: 13 }, texto: 'Cuenta el final: {dano} de daño y el rival se queda en shock, sin turno.' },
  paparazzi: { fac: 'pop', nombre: 'Paparazzi', tipo: 'empleado', rar: 'common', coste: 1, arte: 'paparazzi', fx: { dano: 13, debil: 1 }, asc: { dano: 16 }, texto: 'Flash en la cara: {dano} de daño y Débil {debil}.' },
  kaiju: { fac: 'pop', nombre: 'KaijuDeGoma', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'kaiju', fx: { dano: 24, obj: 'todos' }, asc: { dano: 30 }, texto: 'Pisotón de actor con disfraz de goma: {dano} de daño a todos los rivales.' },
  extra_estrella: { fac: 'pop', nombre: 'Extra con frase', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'extras', fx: { dano: 13, bloqueo: 6, veces: 2 }, asc: { dano: 16 }, texto: 'Por fin tiene una línea: {dano} de daño, {veces} veces, y {bloqueo} de bloqueo.' },
  sp_maquillaje: { fac: 'pop', nombre: 'Maquillaje de rodaje', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_maquillaje', fx: { cura: 14, bloqueo: 5 }, asc: { cura: 19, bloqueo: 8 }, texto: 'Un retoque antes de la toma: te cura {cura} y {bloqueo} de bloqueo.' },
  sp_remake: { fac: 'pop', nombre: 'Remake', tipo: 'tarea', rar: 'legendary', coste: 2, arte: 'sp_remake', fx: { dano: 16, debil: 2, vulnerable: 2 }, asc: { coste: 1 }, texto: 'El rival sale en versión remake, más pequeño: {dano} de daño, Débil {debil} y Vulnerable {vulnerable}.' },
  guion: { fac: 'pop', nombre: 'Guion reescrito', tipo: 'tramite', rar: 'common', coste: 1, ic: 'GR', mini: 'mazo_hotfix', fx: { roba: 2 }, asc: { coste: 0 }, texto: 'Otro borrador a las tres de la mañana: robas {roba}.' },
  cameo: { fac: 'pop', nombre: 'Cameo sorpresa', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'CA', mini: 'ceo', fx: { bloqueo: 10, fuerzaTurno: 2 }, asc: { bloqueo: 13, fuerzaTurno: 3 }, texto: '{bloqueo} de bloqueo y los empleados de este turno pegan +{fuerzaTurno}.' },
  franquicia: { fac: 'pop', nombre: 'Franquicia', tipo: 'directiva', rar: 'epic', coste: 2, ic: 'FR', mini: 'clon', fx: { poder: 'franquicia', n: 1 }, asc: { coste: 1 }, texto: 'Franquicia: la Secuela deja {n} copia más cada turno.' },
  comp_extra: { fac: 'pop', nombre: 'Extra de fondo', tipo: 'companero', rar: 'common', coste: 1, arte: 'extras', fx: { companero: true, turnos: 3, dano: 5 }, asc: { dano: 8 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_doble: { fac: 'pop', nombre: 'Doble de la directora', tipo: 'companero', rar: 'rare', coste: 2, arte: 'doble', fx: { companero: true, turnos: 3, dano: 6, bloqueo: 4 }, asc: { dano: 10, bloqueo: 5 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida y te da {bloqueo} de bloqueo.' },
});
DC_MAZOS.directora = ['extras', 'extras', 'extras', 'doble', 'doble', 'heroe', 'claqueta', 'claqueta', 'sp_taquilla', 'toma_falsa'];
DC_FACCIONES.pop = { nombre: 'Cultura Pop', pasiva: 'Secuela', texto: 'Cultura Pop: el primer Empleado que juegas cada turno deja en tu descarte una copia «2» con la mitad de cifras (solo esa reunión).',
  alTurno(C) { C.secuelaHecha = false; },
  alJugar(C, c, D) {
    if (D.tipo !== 'empleado' || c.mitad || C.secuelaHecha) return;
    C.secuelaHecha = true;
    for (let k = 0; k < 1 + (C.poderes.franquicia || 0); k++) C.descartes.push(Object.assign(dcCarta(c.id, c.asc), { mitad: true }));
    C.log.push(tr('Secuela: {carta} 2 al descarte', { carta: dcNombre(c) }));
  },
  estados(C) { return [{ cls: 'dc-est-fijo', icono: 'refuerzo', texto: tr('Secuela'), n: C.secuelaHecha ? 0 : 1, explica: tr(DC_FACCIONES.pop.texto), turno: true }]; } };
DC_LIDERES.directora = { nombre: 'LaDirectora', faccion: 'pop', arte: 'directora', hp: 74,
  jugada: { nombre: '¡Acción!', carga: 6, fuerzaTurno: 4, roba: 1, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: los empleados de este turno pegan +{fuerzaTurno} y robas {roba}.' } };
DC_PODER_ICONO.franquicia = 'refuerzo';
Object.assign(DC_BIB_FACCIONES, { pop: 'Cultura Pop' });

;
// Fans Of Decks · Facción Olvidados (líder VikingoPerdido): arranque lento y seguro, compañeros, bloqueo y cartas retro. Pasiva Nostalgia: nadie se acuerda de ti, así que los rivales
// no te atacan el primer turno de cada reunión. Los ganchos (sinAtaque, estados) los llama combate.js con dcGancho; `herido` y el poder `retro` los lee dcResuelve.
'use strict';
Object.assign(CFG.units, { vikingo: { r: 19 }, swarmbug: { r: 8 }, vikingsquad: { r: 11 }, retromarine: { r: 13 }, ghostagent: { r: 12 }, rockracer: { r: 16 }, titanbeta: { r: 23 }, espia: { r: 13 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  swarmbug: { fac: 'olvidados', nombre: 'SwarmBugs', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'swarmbug', fx: { dano: 3, veces: 4 }, asc: { dano: 4 }, texto: 'Cuatro bichos de un juego que nunca salió: {dano} de daño, {veces} veces.' },
  vikingsquad: { fac: 'olvidados', nombre: 'Vikingos', tipo: 'empleado', rar: 'basic', coste: 2, arte: 'vikingsquad', fx: { dano: 7, bloqueo: 3 }, asc: { dano: 9, bloqueo: 5 }, texto: 'Tres vikingos con escudo y espada: {dano} de daño y {bloqueo} de bloqueo.' },
  retromarine: { fac: 'olvidados', nombre: 'RetroMarine', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'retromarine', fx: { dano: 3, veces: 2 }, asc: { dano: 4 }, texto: 'Ráfagas de 1998 con hombreras enormes: {dano} de daño, {veces} veces.' },
  polvo: { fac: 'olvidados', nombre: 'Polvo del almacén', tipo: 'tramite', rar: 'basic', coste: 1, ic: 'PD', mini: 'gorro_abuela', fx: { bloqueo: 4 }, asc: { bloqueo: 7 }, texto: 'Te escondes entre cajas olvidadas: {bloqueo} de bloqueo.' },
  casete: { fac: 'olvidados', nombre: 'Cinta de casete', tipo: 'tramite', rar: 'basic', coste: 0, ic: 'CS', mini: 'auriculares', fx: { roba: 1, bloqueo: 1 }, asc: { bloqueo: 3 }, texto: 'Gratis: la cinta suena un poco rara. Robas {roba} y {bloqueo} de bloqueo.' },
  sp_cartuchos: { fac: 'olvidados', nombre: 'Lluvia de cartuchos', tipo: 'tarea', rar: 'basic', coste: 2, arte: 'sp_cartuchos', fx: { dano: 7, obj: 'todos' }, asc: { dano: 9 }, texto: 'Caen cartuchos de juegos olvidados: {dano} de daño a todos los rivales.' },
  // ---------- pool ----------
  ghostagent: { fac: 'olvidados', nombre: 'GhostAgent', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'ghostagent', fx: { dano: 5, cond: 'primerGolpe' }, asc: { dano: 7 }, texto: 'Invisible: {dano} de daño; el triple si el rival tiene toda la vida.' },
  rockracer: { fac: 'olvidados', nombre: 'RockRacer', tipo: 'empleado', rar: 'common', coste: 1, arte: 'rockracer', fx: { dano: 8, perfora: true }, asc: { dano: 9 }, texto: 'Un misil desde un coche de carreras: {dano} de daño que se salta el bloqueo.' },
  titanbeta: { fac: 'olvidados', nombre: 'TitánBeta', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'titanbeta', fx: { dano: 12, bloqueo: 3, herido: 8 }, asc: { dano: 18, herido: 10 }, texto: '{dano} de daño y {bloqueo} de bloqueo; con la mitad de vida o menos se enfada y pega {herido} más.' },
  espia: { fac: 'olvidados', nombre: 'EspíaCancelado', tipo: 'empleado', rar: 'epic', coste: 2, arte: 'espia', fx: { dano: 9, perfora: true, debil: 1 }, asc: { dano: 11 }, texto: 'Cae desde un juego que nunca existió: {dano} de daño que se salta el bloqueo y Débil {debil}.' },
  sp_parchefan: { fac: 'olvidados', nombre: 'Parche de la comunidad', tipo: 'tarea', rar: 'common', coste: 1, arte: 'sp_parchefan', fx: { cura: 4, bloqueo: 4 }, asc: { cura: 7, bloqueo: 6 }, texto: 'Los fans arreglan lo que la empresa abandonó: te cura {cura} y {bloqueo} de bloqueo.' },
  sp_cancelado: { fac: 'olvidados', nombre: 'Juego cancelado', tipo: 'tarea', rar: 'legendary', coste: 1, arte: 'sp_cancelado', fx: { aturde: 1, bloqueo: 5, obj: 'todos' }, asc: { coste: 0 }, texto: 'Los rivales se quedan en gris: pierden su próximo turno. Tú ganas {bloqueo} de bloqueo.' },
  reedicion: { fac: 'olvidados', nombre: 'Reedición', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'RE', mini: 'dlc', fx: { resucita: true, bloqueo: 3 }, asc: { bloqueo: 4 }, texto: 'Vuelve a la tienda: la última carta que se despidió vuelve a tu mano y ganas {bloqueo} de bloqueo.' },
  aniversario: { fac: 'olvidados', nombre: 'Edición aniversario', tipo: 'directiva', rar: 'rare', coste: 2, ic: 'EA', mini: 'zanahoria_oro', fx: { poder: 'retro', n: 1 }, asc: { coste: 1 }, texto: 'Aniversario: tus compañeros se quedan {n} turno más.' },
  trofeo: { fac: 'olvidados', nombre: 'Muro de escudos', tipo: 'tramite', rar: 'common', coste: 2, ic: 'ME', mini: 'piel', fx: { bloqueo: 7, blindaje: 1 }, asc: { bloqueo: 9, blindaje: 2 }, texto: 'Todos con el escudo en alto: {bloqueo} de bloqueo y Blindaje {blindaje}.' },
  comp_viking: { fac: 'olvidados', nombre: 'Vikingo del sótano', tipo: 'companero', rar: 'common', coste: 1, arte: 'vikingsquad', fx: { companero: true, turnos: 3, dano: 3, bloqueo: 2 }, asc: { dano: 4, bloqueo: 3 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida y te da {bloqueo} de bloqueo.' },
  comp_bug: { fac: 'olvidados', nombre: 'Bicho del almacén', tipo: 'companero', rar: 'rare', coste: 1, arte: 'swarmbug', fx: { companero: true, turnos: 2, dano: 7 }, asc: { dano: 9 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
});
DC_MAZOS.vikingo = ['swarmbug', 'swarmbug', 'vikingsquad', 'vikingsquad', 'vikingsquad', 'retromarine', 'polvo', 'polvo', 'casete', 'sp_cartuchos'];
DC_FACCIONES.olvidados = { nombre: 'Olvidados', pasiva: 'Nostalgia', texto: 'Olvidados: nadie se acuerda de ti. Los rivales no te atacan el primer turno de cada reunión.',
  sinAtaque(C) { return C.turno === 1; },
  estados(C) { return C.turno === 1 ? [{ cls: 'dc-est-turno', icono: 'defensa', texto: tr('Nostalgia'), n: 1, explica: tr(DC_FACCIONES.olvidados.texto), turno: true }] : []; } };
DC_LIDERES.vikingo = { nombre: 'VikingoPerdido', faccion: 'olvidados', arte: 'vikingo', hp: 80,
  jugada: { nombre: 'Muro de escudos', carga: 6, bloqueo: 9, blindaje: 1, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: {bloqueo} de bloqueo y Blindaje {blindaje}.' } };
DC_PODER_ICONO.retro = 'cura';
DC_BIB_PROPIEDADES.herido = 'Más fuerte con poca vida';
Object.assign(DC_BIB_FACCIONES, { olvidados: 'Olvidados' });

;
// Fans Of Decks · Facción Memes (líder MemeLord). Pasiva Viral (decisión de Arkioner, 21-10-2026): su jugada de líder es la habilidad de OTRA facción y CAMBIA con cada uso.
// Nunca es a ciegas: el botón enseña cuál es la que toca ahora y cuál es el riesgo. Por ahora salen de todos los demás líderes (las abiertas, cuando haya desbloqueo en orden: dcLiderAbierto).
// El resto del mazo es de memes sin azar: perros, gatos y cartas que cargan la jugada más deprisa.
'use strict';
Object.assign(CFG.units, { memelord: { r: 18 }, suchdog: { r: 11 }, gifblaster: { r: 12 }, synthcat: { r: 13 }, trollbot: { r: 13 }, stonks: { r: 14 }, chonkcat: { r: 22 }, clickbait: { r: 14 } });
Object.assign(DC_CARTAS, {
  // ---------- mazo inicial ----------
  suchdog: { fac: 'memes', nombre: 'SuchDog', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'suchdog', fx: { dano: 5, veces: 3 }, asc: { dano: 6 }, texto: 'Dos perros muy wow: {dano} de daño, {veces} veces.' },
  gifblaster: { fac: 'memes', nombre: 'GifBlaster', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'gifblaster', fx: { dano: 4, veces: 4 }, asc: { dano: 5 }, texto: 'GIFs en bucle: {dano} de daño, {veces} veces.' },
  trollbot: { fac: 'memes', nombre: 'TrollBot', tipo: 'empleado', rar: 'basic', coste: 1, arte: 'trollbot', fx: { bloqueo: 11, debil: 1 }, asc: { bloqueo: 15 }, texto: 'Se pone delante y los provoca: {bloqueo} de bloqueo y Débil {debil}.' },
  sp_gatos: { fac: 'memes', nombre: 'Lluvia de gatos', tipo: 'tarea', rar: 'basic', coste: 2, arte: 'sp_gatos', fx: { dano: 12, obj: 'todos' }, asc: { dano: 16 }, texto: 'Llueven gatos en la sala: {dano} de daño a todos los rivales.' },
  sp_likes: { fac: 'memes', nombre: 'Like masivo', tipo: 'tarea', rar: 'basic', coste: 0, arte: 'sp_likes', fx: { roba: 1, carga: 1 }, asc: { roba: 2 }, texto: 'Gratis: robas {roba} y tu jugada de líder se carga {carga}.' },
  // ---------- pool ----------
  synthcat: { fac: 'memes', nombre: 'SynthCat', tipo: 'empleado', rar: 'common', coste: 2, arte: 'synthcat', fx: { dano: 8, obj: 'todos' }, asc: { dano: 11 }, texto: 'Un gato con teclado, y sus notas explotan: {dano} de daño a todos los rivales.' },
  stonks: { fac: 'memes', nombre: 'Stonks', tipo: 'empleado', rar: 'rare', coste: 2, arte: 'stonks', fx: { dano: 9, fuerza: 1 }, asc: { dano: 12, fuerza: 2 }, texto: 'Todo sube: {dano} de daño y +{fuerza} de fuerza el resto de la reunión.' },
  chonkcat: { fac: 'memes', nombre: 'ChonkCat', tipo: 'empleado', rar: 'epic', coste: 3, arte: 'chonkcat', fx: { dano: 18, aturde: 1 }, asc: { dano: 24 }, texto: 'Se sienta encima del rival: {dano} de daño y se queda sin turno.' },
  clickbait: { fac: 'memes', nombre: 'Clickbait', tipo: 'empleado', rar: 'rare', coste: 1, arte: 'clickbait', fx: { dano: 9, vulnerable: 1 }, asc: { dano: 12 }, texto: 'Lo que pasó después te sorprenderá: {dano} de daño y Vulnerable {vulnerable}.' },
  doge: { fac: 'memes', nombre: 'Doge de guardia', tipo: 'empleado', rar: 'common', coste: 2, arte: 'suchdog', fx: { dano: 15 }, asc: { dano: 19 }, texto: 'Much daño, very ouch: {dano} de daño.' },
  sp_confusion: { fac: 'memes', nombre: 'Confusión', tipo: 'tarea', rar: 'rare', coste: 1, arte: 'sp_confusion', fx: { aturde: 1, debil: 1 }, asc: { debil: 2 }, texto: 'Un hilo imposible de seguir: el rival pierde su turno y Débil {debil}.' },
  ratio: { fac: 'memes', nombre: 'Ratio', tipo: 'tramite', rar: 'common', coste: 1, ic: 'RT', mini: 'emotes', fx: { bloqueo: 9, debil: 1 }, asc: { bloqueo: 13 }, texto: 'Tu respuesta tiene más likes: {bloqueo} de bloqueo y Débil {debil}.' },
  tutorial: { fac: 'memes', nombre: 'Tutorial de 10 horas', tipo: 'tramite', rar: 'common', coste: 0, ic: 'TU', mini: 'speedrun', fx: { carga: 2, despedida: true }, asc: { despedida: false }, texto: 'Gratis: tu jugada de líder se carga {carga}.' },
  copiapega: { fac: 'memes', nombre: 'Copiar y pegar', tipo: 'tramite', rar: 'rare', coste: 1, ic: 'CP', mini: 'clon', fx: { carga: 3, roba: 1 }, asc: { carga: 4 }, texto: 'Ctrl+C, Ctrl+V: tu jugada de líder se carga {carga} y robas {roba}.' },
  se_hizo_viral: { fac: 'memes', nombre: 'Se hizo viral', tipo: 'directiva', rar: 'rare', coste: 1, ic: 'SV', mini: 'ping', fx: { poder: 'viral', n: 1 }, asc: { n: 2 }, texto: 'Viral: cada vez que usas la jugada de tu líder, robas {n}.' },
  sp_trending: { fac: 'memes', nombre: 'Trending topic', tipo: 'tarea', rar: 'legendary', coste: 2, arte: 'sp_likes', fx: { carga: 6, roba: 2 }, asc: { coste: 1 }, texto: 'Todo el mundo lo comparte: tu jugada de líder se carga entera y robas {roba}.' },
  comp_perro: { fac: 'memes', nombre: 'Perro del equipo', tipo: 'companero', rar: 'common', coste: 1, arte: 'suchdog', fx: { companero: true, turnos: 3, dano: 5 }, asc: { dano: 8 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida.' },
  comp_gato: { fac: 'memes', nombre: 'Gato influencer', tipo: 'companero', rar: 'rare', coste: 2, arte: 'synthcat', fx: { companero: true, turnos: 3, dano: 5, bloqueo: 4 }, asc: { dano: 8, bloqueo: 5 }, texto: 'Se queda {turnos} turnos: al acabar cada uno pega {dano} al rival con menos vida y te da {bloqueo} de bloqueo.' },
});
DC_MAZOS.memelord = ['suchdog', 'suchdog', 'suchdog', 'gifblaster', 'gifblaster', 'trollbot', 'trollbot', 'sp_gatos', 'sp_gatos', 'sp_likes'];
// Viral: la jugada de este líder es la de otro, y se anuncia la siguiente en cuanto se usa la actual (nunca se repite dos veces seguidas).
const DC_VIRAL_CAMPOS = ['dano', 'bloqueo', 'blindaje', 'fuerzaTurno', 'caos', 'roba', 'invoca', 'n', 'texto'];
function dcViralElige(C) {
  const otras = Object.keys(DC_LIDERES).filter(k => k !== 'memelord' && dcLiderAbierto(k) && DC_LIDERES[k].jugada.nombre !== C.viralActual);
  const J = DC_LIDERES[otras[(Math.random() * otras.length) | 0]].jugada, carga = C.salto.carga, S = { nombre: tr('Viral') + ': ' + tr(J.nombre), carga, viral: true };
  for (const k of DC_VIRAL_CAMPOS) if (J[k] !== undefined) S[k] = J[k];
  S.texto = J.texto; C.viralActual = J.nombre; C.salto = S;
}
DC_FACCIONES.memes = { nombre: 'Memes', pasiva: 'Viral', texto: 'Memes: la jugada de tu líder es la de otra facción y cambia cada vez que la usas. Siempre ves cuál te toca.',
  alSalto(C, usada) {
    if (usada && C.poderes.viral) { dcRoba(C, C.poderes.viral); C.log.push(tr('Se hizo viral: robas {n}', { n: C.poderes.viral })); }
    dcViralElige(C);
  },
  estados(C) { return [{ cls: 'dc-est-fijo', icono: 'refuerzo', texto: tr('Viral'), n: tr(C.salto.nombre).replace(/^[^:]*: /, ''), explica: tr(DC_FACCIONES.memes.texto), turno: false }]; } };
DC_LIDERES.memelord = { nombre: 'MemeLord', faccion: 'memes', arte: 'memelord', hp: 72,
  jugada: { nombre: 'Carta viral', carga: 6, viral: true, texto: 'Gratis cuando has gastado {carga} de CAOS en cartas: juega la jugada de otro líder, y cada vez es otra.' } };
DC_PODER_ICONO.viral = 'refuerzo';
Object.assign(DC_BIB_FACCIONES, { memes: 'Memes' });

;
// Fans Of · SALAS con amigos, comunes a todos los juegos: código de 4 letras, enlace para compartir (?sala=CODIGO) y un canal en directo para la partida.
// Es el sistema de salas de Rouflage (games/rouflage/js/comun/red/pvp-red.js) hecho común; el servidor está en servidor/89-salas.sql (salas_crear, salas_unirse, salas_estado, salas_poner, salas_salir).
// La sala vive mientras alguno de sus jugadores siga dentro (señal cada 2 s); quien se va puede volver con el código. El anfitrión es el de menor orden que sigue ahí.
// No se carga sola: cada juego que la usa la pide en su lista (NUCLEO.juego({ despues: ['../../core/js/sistema/salas.js', ...] })). Necesita la cuenta de core (CUENTA) y una cuenta vinculada.
// SALAS.red(juego) da la red del servidor; con ?salas=local (solo para desarrollar), una de PRUEBAS entre pestañas del mismo navegador, sin servidor ni cuenta.
// Una red: crear(max, misDatos) y unirse(codigo, misDatos) → Promise<sala>; seguir(aviso) avisa con la sala cada vez que cambia; misDatos(d) cambia los tuyos;
// poner(d, empezar) (anfitrión) cambia los de la sala o la arranca; salir(); canal(alMensaje, alEstado) → { enviar(d), cerrar() }.
// sala = { sala, codigo, max, estado: 'espera'|'jugando', datos, anfitrion, jugadores: [{ orden, nombre, datos, vivo, yo }] }.
'use strict';
const SALAS = (() => {
  const SERVIDOR = 'https://awivkedbmumwnkqlfixm.supabase.co', CLAVE = 'sb_publishable_iQ9OrvJmMx87u_uUMQ_uNw_UdBz78gn';   // pública: la seguridad la ponen las funciones del servidor
  const LATIDO = 2000;
  const local = () => /[?&]salas=local/.test(location.search) && (typeof NUCLEO === 'undefined' || NUCLEO.desarrollo || NUCLEO.alfa);
  // ¿se puede jugar en línea? (cuenta vinculada, no invitado)
  const puede = () => local() || (typeof CUENTA !== 'undefined' && CUENTA.activa && !CUENTA.invitado);
  const errorTexto = e => {
    const m = String((e && e.message) || e);
    return /cuenta_no_vinculada|sin_sesion/.test(m) ? 'Para jugar con amigos entra con tu cuenta.'
      : /could not find|schema cache|PGRST202|HTTP 404/i.test(m) ? 'Las salas con amigos todavía no están abiertas en el servidor. Pronto.'
      : /refresh|jwt|token/i.test(m) ? 'Tu sesión ha caducado: vuelve a abrir el juego.'
      : /codigo_no_valido/.test(m) ? 'Ese código no existe o la sala ya se cerró.' : /sala_llena/.test(m) ? 'La sala está llena.'
      : /sala_empezada/.test(m) ? 'Esa partida ya empezó.' : /faltan_jugadores/.test(m) ? 'Hacen falta al menos dos personas para empezar.'
      : /no_eres_anfitrion/.test(m) ? 'Solo el anfitrión puede hacer eso.' : /demasiadas_salas/.test(m) ? 'Ya estás en demasiadas salas.' : 'Necesitas conexión para jugar con amigos.';
  };
  // el enlace para compartir y el código que trae la dirección
  const enlace = codigo => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('sala', codigo); if (local()) u.searchParams.set('salas', 'local'); return u.toString(); };
  const codigoUrl = () => { const m = /[?&]sala=([A-Za-z]{4})\b/.exec(location.search); return m ? m[1].toUpperCase() : null; };
  const quitaCodigoUrl = () => { try { const u = new URL(location.href); u.searchParams.delete('sala'); history.replaceState(null, '', u.toString()); } catch (e) { /* da igual */ } };

  // ---------- el canal en directo (Supabase Realtime, protocolo Phoenix), como el de Rouflage ----------
  function canalServidor(juego, sala, alMensaje, alEstado) {
    const topic = 'realtime:' + juego + '-sala-' + sala;
    let ws = null, ref = 0, vivo = true, unido = false, reintentos = 0, cola = [];
    const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(Object.assign({ ref: String(++ref) }, o))); };
    const abre = () => {
      if (!vivo) return;
      unido = false;
      ws = new WebSocket(SERVIDOR.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + CLAVE + '&vsn=1.0.0');
      ws.onopen = () => { reintentos = 0; manda({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } } }); };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (err) { return; }
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && !unido) { unido = m.payload && m.payload.status === 'ok'; if (unido) { for (const d of cola) manda(d); cola = []; if (alEstado) alEstado('unido'); } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'r') alMensaje(m.payload.payload);
      };
      ws.onclose = () => { unido = false; if (!vivo) return; if (alEstado) alEstado('cortado'); if (reintentos++ < 6) setTimeout(abre, 400 * reintentos); else if (alEstado) alEstado('perdido'); };
      ws.onerror = () => { /* onclose se encarga */ };
    };
    abre();
    const latido = setInterval(() => manda({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
    return {
      enviar(datos) { const d = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'r', payload: datos } }; if (unido) manda(d); else if (cola.length < 40) cola.push(d); },
      cerrar() { vivo = false; clearInterval(latido); try { if (ws) { manda({ topic, event: 'phx_leave', payload: {} }); ws.close(); } } catch (e) { /* ya cerrado */ } },
    };
  }

  // ---------- la red del servidor ----------
  function redServidor(juego) {
    let sala = null, mios = null, tic = null, aviso = null;
    const rpc = (n, c) => CUENTA.rpc(n, c);
    const toma = r => { if (r && r.sala) { sala = r; if (aviso) aviso(r); } return r; };
    const sondeo = async () => {
      if (!sala) return;
      try { const r = await rpc('salas_estado', { p_sala: sala.sala, p_datos: mios }); mios = null; if (!sala) return; if (r && r.sala) toma(r); else { sala = null; if (aviso) aviso(null, new Error('codigo_no_valido')); return; } }
      catch (e) { /* un corte: se reintenta en el siguiente latido */ }
      tic = setTimeout(sondeo, LATIDO);
    };
    const entra = r => { toma(r); clearTimeout(tic); tic = setTimeout(sondeo, LATIDO); return r; };
    return {
      crear: (max, d) => rpc('salas_crear', { p_juego: juego, p_max: max, p_datos: d || {} }).then(entra),
      unirse: (codigo, d) => rpc('salas_unirse', { p_juego: juego, p_codigo: String(codigo).toUpperCase(), p_datos: d || {} }).then(entra),
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; clearTimeout(tic); tic = setTimeout(sondeo, 50); },
      poner: (d, empezar) => rpc('salas_poner', { p_sala: sala.sala, p_datos: d || {}, p_empezar: !!empezar }).then(toma),
      salir() { const s = sala; sala = null; aviso = null; clearTimeout(tic); if (s) rpc('salas_salir', { p_sala: s.sala }).catch(() => { /* da igual */ }); },
      canal: (alMensaje, alEstado) => canalServidor(juego, sala.sala, alMensaje, alEstado),
      get sala() { return sala; },
    };
  }

  // ---------- pruebas: pestañas del mismo navegador (BroadcastChannel). Cada pestaña anuncia sus datos; la que entró antes y sigue es el anfitrión y anuncia los de la sala ----------
  function redLocal(juego) {
    let id = Math.random().toString(36).slice(2, 8), t0 = Date.now();
    let bc = null, codigo = null, max = 2, mios = {}, datos = {}, estado = 'espera', aviso = null, tic = null, sala = null, host = null;
    const vistos = new Map();   // id → { t0, datos, visto }
    const calcula = () => {
      for (const [k, v] of vistos) if (k !== id && Date.now() - v.visto > 2500) vistos.delete(k);
      vistos.set(id, { t0, datos: mios, visto: Date.now() });
      const lista = [...vistos.entries()].sort((a, b) => a[1].t0 - b[1].t0 || (a[0] < b[0] ? -1 : 1)); host = lista[0][0];
      sala = { sala: 'local-' + codigo, juego, codigo, max, estado, datos, anfitrion: lista[0][0] === id,
        jugadores: lista.map(([k, v]) => ({ orden: v.t0, nombre: 'Pestaña ' + k.slice(0, 3).toUpperCase(), datos: v.datos, vivo: true, yo: k === id })) };
      return sala;
    };
    const anuncia = () => { if (!bc) return; const s = calcula(); bc.postMessage({ t: 'yo', id, t0, datos: mios }); if (s.anfitrion) bc.postMessage({ t: 'sala', id, datos, estado, max }); if (aviso) aviso(s); };
    const abre = (c, d) => {
      codigo = c; mios = d || {}; t0 = Date.now();
      // al recargar la pestaña se vuelve con el mismo sitio (como en el servidor, donde manda la cuenta)
      const k = 'fansof-salas-' + juego + '-' + c; try { const g = JSON.parse(sessionStorage.getItem(k) || 'null'); if (g) { id = g.id; t0 = g.t0; } else sessionStorage.setItem(k, JSON.stringify({ id, t0 })); } catch (e) { /* sin guardar */ }
      bc = new BroadcastChannel('fansof-salas-' + juego + '-' + c);
      bc.onmessage = e => {
        const m = e.data; if (!m) return;
        if (m.t === 'yo') vistos.set(m.id, { t0: m.t0, datos: m.datos, visto: Date.now() });
        else if (m.t === 'sala' && m.id !== id && (calcula(), host === m.id)) { datos = m.datos; estado = m.estado; max = m.max; }
        else if (m.t === 'canal' && canalLocal) canalLocal(m.d);
      };
      clearInterval(tic); tic = setInterval(anuncia, 700); anuncia();
    };
    let canalLocal = null;
    return {
      crear(n, d) { max = n; abre(String.fromCharCode(...[0, 0, 0, 0].map(() => 65 + Math.floor(Math.random() * 26))), d); return Promise.resolve(sala); },
      unirse(c, d) {
        abre(String(c).toUpperCase(), d);
        return new Promise((ok, mal) => setTimeout(() => {
          const s = calcula(), yo = s.jugadores.find(j => j.yo);
          if (s.jugadores.length < 2) { this.salir(); mal(new Error('codigo_no_valido')); } else if (s.jugadores.indexOf(yo) >= max) { this.salir(); mal(new Error('sala_llena')); } else ok(s);
        }, 1600));
      },
      seguir(f) { aviso = f; if (sala) f(sala); },
      misDatos(d) { mios = d; anuncia(); },
      poner(d, empezar) {
        if (!calcula().anfitrion) return Promise.reject(new Error('no_eres_anfitrion'));
        if (empezar && sala.jugadores.length < 2) return Promise.reject(new Error('faltan_jugadores'));
        datos = Object.assign({}, datos, d || {}); if (empezar) estado = 'jugando'; anuncia(); return Promise.resolve(sala);
      },
      salir() { clearInterval(tic); aviso = null; canalLocal = null; try { if (bc) bc.close(); } catch (e) { /* ya cerrado */ } bc = null; sala = null; vistos.clear(); },
      canal(alMensaje, alEstado) { canalLocal = alMensaje; if (alEstado) setTimeout(() => alEstado('unido'), 0); return { enviar: d => { if (bc) bc.postMessage({ t: 'canal', d }); }, cerrar: () => { canalLocal = null; } }; },
      get sala() { return sala; },
    };
  }

  return { red: juego => (local() ? redLocal(juego) : redServidor(juego)), puede, local, errorTexto, enlace, codigoUrl, quitaCodigoUrl };
})();

;
// Fans Of Decks · JUGAR CON AMIGOS: la sala de hasta 4 (salas de core, core/js/sistema/salas.js). En obras: solo con NUCLEO.desarrollo (o ?salas=local para probar con pestañas).
// Se crea una sala o se entra con su código (o con el enlace ?sala=CODIGO); cada persona elige un líder distinto, el anfitrión elige el nivel
// (solo los que tienen abiertos todos los líderes elegidos) y la arranca. Al empezar, la reunión en equipo (equipo.js; docs/decks/PLAN-DUO.md).
// Mis datos en la sala: { lider, paro } (paro = el más alto abierto con ese líder). Los de la sala: { paro } (el nivel elegido) y, al empezar, { semilla }.
'use strict';
const DC_SALA_MAX = 4;
let dcRed = null;
const dcAmigosAbierto = () => typeof SALAS !== 'undefined' && (NUCLEO.desarrollo || SALAS.local());
// el nivel más alto que pueden jugar todos: el menor de los paros abiertos de los líderes elegidos
const dcSalaTope = s => Math.min(DC_PARO_MAX, ...s.jugadores.filter(j => j.datos && j.datos.lider).map(j => j.datos.paro | 0));
function dcSalaSale() { dcEqSale(); if (dcRed) dcRed.salir(); dcRed = null; }
function dcAmigos(codigo) {
  const s = dcPanel(tr('Jugar con amigos'));
  s.append(dcEl('p', 'dc-nota', tr('Hasta 4 personas en la misma sala, cada una con un líder distinto. Crea la sala y comparte el código o el enlace.')));
  if (!SALAS.puede()) {
    s.append(dcEl('p', 'dc-nota dc-sala-aviso', tr('Para jugar con amigos entra con tu cuenta (en Opciones).')));
  } else {
    const crear = dcEl('button', 'btn-big ol', tr('CREAR SALA'));
    crear.onclick = () => { play('select'); dcSalaEntra(r => r.crear(DC_SALA_MAX, { lider: null, paro: 0 })); };
    const fila = dcEl('div', 'dc-sala-unirse'), campo = dcEl('input', 'dc-sala-codigo'), unirse = dcEl('button', 'btn-mode ol', tr('ENTRAR'));
    campo.maxLength = 4; campo.placeholder = tr('CÓDIGO'); campo.autocapitalize = 'characters'; campo.spellcheck = false; campo.setAttribute('aria-label', tr('Código de la sala'));
    campo.oninput = () => { campo.value = campo.value.toUpperCase().replace(/[^A-Z]/g, ''); };
    unirse.onclick = () => { if (campo.value.length !== 4) return toast(tr('El código tiene 4 letras.')); play('select'); dcSalaEntra(r => r.unirse(campo.value, { lider: null, paro: 0 })); };
    fila.append(campo, unirse); s.append(crear, fila);
  }
  const v = dcEl('button', 'btn-ghost ol', tr('VOLVER')); v.onclick = () => { play('select'); dcPortada(); }; s.append(v);
  if (codigo && SALAS.puede()) { SALAS.quitaCodigoUrl(); dcSalaEntra(r => r.unirse(codigo, { lider: null, paro: 0 })); }
}
function dcSalaEntra(como) {
  dcSalaSale(); const red = dcRed = SALAS.red('decks');
  const s = dcPanel(tr('Jugar con amigos')); s.append(dcEl('p', 'dc-nota', tr('Entrando en la sala...')));
  como(red).then(() => dcSalaEspera()).catch(e => { if (dcRed === red) dcSalaSale(); toast(tr(SALAS.errorTexto(e)), true); dcAmigos(); });
}
// ---------- la espera: quién está, con qué líder, el nivel y EMPEZAR ----------
function dcSalaEspera() {
  const red = dcRed; if (!red) return dcPortada();
  let visto = '', eligiendo = false, empezada = false;
  red.seguir((sala, error) => {
    if (dcRed !== red) return;
    if (!sala) { dcSalaSale(); toast(tr(SALAS.errorTexto(error)), true); return dcPortada(); }
    if (sala.estado === 'jugando') { if (!empezada) { empezada = true; dcSalaEmpieza(sala); } return; }
    if (eligiendo) return;
    const clave = JSON.stringify([sala.jugadores, sala.datos, sala.anfitrion]); if (clave === visto) return; visto = clave;
    pinta(sala);
  });
  function pinta(sala) {
    const s = dcPanel(tr('Sala {c}', { c: sala.codigo })), yo = sala.jugadores.find(j => j.yo) || {}, mio = (yo.datos || {}).lider;
    const comparte = dcEl('button', 'btn-mode ol', tr('COMPARTIR ENLACE'));
    comparte.onclick = () => {
      play('select'); const url = SALAS.enlace(sala.codigo), texto = tr('Únete a mi sala de Fans Of Decks: {c}', { c: sala.codigo });
      if (navigator.share) navigator.share({ title: 'Fans Of Decks', text: texto, url }).catch(() => { /* cancelado */ });
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(tr('Enlace copiado.'))).catch(() => toast(url));
      else toast(url);
    };
    s.append(dcEl('p', 'dc-nota', tr('Código: {c} · {n} de {m}', { c: sala.codigo, n: sala.jugadores.length, m: sala.max })), comparte);
    for (const j of sala.jugadores) {
      const L = j.datos && DC_LIDERES[j.datos.lider], caja = dcEl('div', 'dc-opcion dc-lider-op dc-sala-jugador' + (j.vivo ? '' : ' dc-cerrada'));
      const arte = dcEl('span', 'dc-lider-op-arte'); if (L) arte.append(dcSprite(L.arte, 48));
      const txt = dcEl('span', 'dc-lider-op-txt');
      txt.append(dcEl('b', '', j.nombre + (j.yo ? ' ' + tr('(tú)') : '')), dcEl('small', 'dc-riesgo', L ? tr(L.nombre) + ' · ' + (j.datos.paro ? tr('Abierto hasta el paro +{n}', { n: j.datos.paro }) : tr('Sin paro todavía')) : tr('Eligiendo líder...')));
      if (j.orden === Math.min(...sala.jugadores.filter(x => x.vivo || x.yo).map(x => x.orden))) txt.append(dcEl('small', 'dc-lider-estado', tr('Anfitrión')));
      if (!j.vivo) txt.append(dcEl('small', 'dc-lider-estado', tr('Se ha ido: puede volver con el código')));
      caja.append(arte, txt); s.append(caja);
    }
    const lider = dcEl('button', (mio ? 'btn-mode' : 'btn-big') + ' ol', tr(mio ? 'CAMBIAR DE LÍDER' : 'ELEGIR LÍDER'));
    lider.onclick = () => { play('select'); eligiendo = true; dcSalaLider(sala, k => { eligiendo = false; visto = ''; if (k) red.misDatos({ lider: k, paro: dcParoAbierto(k) }); if (dcRed === red && red.sala) pinta(red.sala); }); };
    s.append(lider);
    // el nivel: el anfitrión lo elige entre los que tienen abiertos todos los líderes elegidos
    const tope = dcSalaTope(sala), nivel = Math.min(sala.datos.paro | 0, tope);
    s.append(dcEl('p', 'dc-nota', tr('Nivel: {n}', { n: dcParoNombre(nivel) }) + ' · ' + tr(sala.anfitrion ? 'Solo salen los niveles que tienen abiertos todos los líderes elegidos.' : 'Lo elige el anfitrión, entre los que tenéis abiertos todos.')));
    if (sala.anfitrion && tope > 0) {
      const fila = dcEl('div', 'dc-sala-niveles');
      for (let n = 0; n <= tope; n++) { const b = dcEl('button', 'dc-chip' + (n === nivel ? ' dc-elegida' : ''), n ? '+' + n : tr('Normal')); b.dataset.paro = n; b.onclick = () => { play('select'); red.poner({ paro: n }).catch(e => toast(tr(SALAS.errorTexto(e)), true)); }; fila.append(b); }
      s.append(fila);
    }
    if (sala.anfitrion) {
      const vivos = sala.jugadores.filter(j => j.vivo || j.yo), lideres = vivos.map(j => j.datos && j.datos.lider);
      const falta = vivos.length < 2 ? tr('Hacen falta al menos dos personas para empezar.') : lideres.some(x => !x) ? tr('Falta que todos elijan líder.') : new Set(lideres).size < lideres.length ? tr('Cada persona lleva un líder distinto.') : '';
      const ok = dcEl('button', 'btn-big ol', tr('EMPEZAR')); ok.disabled = !!falta;
      ok.onclick = () => { play('levelup'); red.poner({ paro: nivel, semilla: Math.floor(Math.random() * 1e9), equipo: vivos.map(j => ({ orden: j.orden, nombre: j.nombre, lider: j.datos.lider })) }, true).catch(e => toast(tr(SALAS.errorTexto(e)), true)); };
      if (falta) s.append(dcEl('p', 'dc-nota', falta));
      s.append(ok);
    } else s.append(dcEl('p', 'dc-nota', tr('Esperando a que el anfitrión empiece.')));
    const sal = dcEl('button', 'btn-ghost ol', tr('SALIR DE LA SALA')); sal.onclick = () => { play('select'); dcSalaSale(); dcPortada(); }; s.append(sal);
  }
}
// elegir líder en la sala: los que llevan los demás salen cerrados con su nombre
function dcSalaLider(sala, alElegir) {
  const s = dcPanel(tr('Elige tu líder'));
  s.append(dcEl('p', 'dc-nota', tr('Cada persona de la sala lleva un líder distinto.')));
  const otros = {}; for (const j of sala.jugadores) if (!j.yo && j.datos && j.datos.lider) otros[j.datos.lider] = j.nombre;
  for (const k of DC_LIDERES_ORDEN.filter(x => DC_LIDERES[x])) {
    const L = DC_LIDERES[k], abierto = dcLiderAbierto(k), libre = !otros[k], b = dcEl('button', 'dc-opcion dc-lider-op' + (abierto && libre ? '' : ' dc-cerrada'));
    const arte = dcEl('span', 'dc-lider-op-arte'); arte.append(dcSprite(L.arte, 48));
    const txt = dcEl('span', 'dc-lider-op-txt'), paro = dcParoAbierto(k);
    txt.append(dcEl('b', '', tr(L.nombre)), dcEl('small', 'dc-riesgo', tr(DC_FACCIONES[L.faccion].nombre) + ' · ' + (paro ? tr('Abierto hasta el paro +{n}', { n: paro }) : tr('Sin paro todavía'))));
    if (!abierto) txt.append(dcEl('small', 'dc-lider-estado dc-lider-candado', dcCandadoLider(k)));
    else if (!libre) txt.append(dcEl('small', 'dc-lider-estado', tr('Lo lleva {n}', { n: otros[k] })));
    b.append(arte, txt); b.dataset.lider = k; b.disabled = !abierto || !libre; b.onclick = () => { play('levelup'); alElegir(k); }; s.append(b);
  }
  const v = dcEl('button', 'btn-ghost ol', tr('VOLVER')); v.onclick = () => { play('select'); alElegir(null); }; s.append(v);
}
// ---------- al empezar: a la reunión en equipo (equipo.js y equipo-ui.js) ----------
function dcSalaEmpieza(sala) { dcEqEntra(dcRed, sala); }

;
// Fans Of Decks · REUNIÓN EN EQUIPO (en obras, solo con NUCLEO.desarrollo): de 2 a 4 líderes contra los mismos rivales. Las reglas; la pantalla está en equipo-ui.js.
// Cómo se mantiene igual en todos los móviles: cada uno simula la reunión entera (todos los líderes y los rivales) con la misma semilla, y lo único que viaja
// por el canal de la sala son las jugadas, numeradas por el anfitrión (pasos). Todos aplican los mismos pasos en el mismo orden y ven lo mismo.
// Quien entra tarde o vuelve pide la lista de pasos y la repite desde el principio. Si el anfitrión se va, el siguiente ya tiene la lista y sigue numerando.
// Cada líder es una partida (run) y un estado de combate (C) de los de siempre; dcEqCon cambia DCP.run (y, al simular, el azar) al del líder que actúa,
// así combate.js y las facciones funcionan igual. Los rivales son una sola lista compartida; cada uno anuncia a quién va (r.blanco) y le ataca a él.
// Turno: cada uno juega a su ritmo y pulsa LISTO; cuando están todos, los rivales actúan y empieza el turno siguiente para todos.
// Rivales: vida ×(1 + 0,6 por cada persona más). Tres reuniones seguidas (normal, normal más dura y élite); entre una y otra os curáis un 30 % y el que cayó vuelve con un tercio.
'use strict';
const DC_EQ_REUNIONES = [['normal', 1], ['normal', 2], ['elite', 1]], DC_EQ_VIDA = 0.6;
function dcEqEscala(r) { const T = DCP.equipo; if (T && T.n > 1) r.hp = r.hpMax = Math.round(r.hp * (1 + DC_EQ_VIDA * (T.n - 1))); return r; }
function dcEqAzar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Hace f con el líder j como «el de la partida». Con sim (las reglas), también con el azar compartido y una meta de usar y tirar (lo del equipo no toca tus logros).
function dcEqCon(j, f, sim) {
  const T = DCP.equipo, antes = { run: DCP.run, meta: DCP.meta, azar: Math.random, uid: DCP.uid };
  DCP.run = T.runs[j]; if (sim) { DCP.meta = T.metas[j]; Math.random = T.azar; DCP.uid = T.uid; }
  try { return f(); } finally { if (sim) T.uid = DCP.uid; DCP.run = antes.run; DCP.meta = antes.meta; Math.random = antes.azar; DCP.uid = antes.uid; }
}
const dcEqVivo = j => { const T = DCP.equipo; return T.runs[j].hp > 0; };
// ---------- empezar: las partidas de cada líder y la primera reunión, todo desde la semilla ----------
function dcEqPrepara(T) {
  T.azar = dcEqAzar(T.semilla); T.uid = 1; T.reunion = 0; T.fin = null; T.pasos = T.pasos || []; T.fuera = T.jug.map(() => false);
  T.metas = T.jug.map(() => ({ logros: new Proxy({}, { get: () => 1 }), ganadas: {}, partidas: 0, victorias: 0 }));
  const uid = DCP.uid; DCP.uid = 1;   // dcCarta numera las cartas: en el equipo, con la numeración compartida
  T.runs = T.jug.map(p => { const L = DC_LIDERES[p.lider]; return { lider: p.lider, ventaja: null, ventajas: [], hp: L.hp, hpMax: L.hp, nominas: 0, mazo: DC_MAZOS[p.lider].map(id => dcCarta(id)),
    objetos: [], meriendas: [], mapa: null, acto: 0, dia: 0, paro: T.paro, rango: 0, stats: { reuniones: 0, turnos: 0, nodos: 0, dias: 0 }, pendiente: null }; });
  T.uid = DCP.uid; DCP.uid = uid;
  dcEqReunion(T);
}
function dcEqReunion(T) {
  const [tipo, nivel] = DC_EQ_REUNIONES[T.reunion];
  const enc = dcEqCon(0, () => dcEncuentro(tipo, nivel, {}), true);
  T.Cs = T.jug.map((p, j) => dcEqCon(j, () => dcCombateNuevo(enc, tipo), true));
  for (const C of T.Cs) { C.rivales = T.Cs[0].rivales; C.eventos.length = 0; }
  T.Cs.forEach((C, j) => { if (!dcEqVivo(j)) { C.fase = 'fin'; C.resultado = 'derrota'; } });
  T.listos = T.jug.map(() => false); T.fuera = T.fuera || T.jug.map(() => false); T.tipo = tipo; dcEqBlancos(T);
}
// A quién va cada rival: se reparten entre los que siguen en pie (y en la sala), y cambia cada turno.
function dcEqBlancos(T) {
  const vivos = dcEqBlancosPosibles(T); if (!vivos.length) return;
  T.Cs[0].rivales.filter(r => r.hp > 0).forEach((r, i) => { r.blanco = vivos[(i + T.Cs[0].turno) % vivos.length]; });
}
// (a quien se ha ido de la sala no se le ataca mientras quede alguien dentro)
function dcEqBlancosPosibles(T) { const v = T.jug.map((p, j) => j).filter(dcEqVivo), d = v.filter(j => !T.fuera[j]); return d.length ? d : v; }
function dcEqBlancoDe(T, r) { const v = dcEqBlancosPosibles(T); return r.blanco !== undefined && v.includes(r.blanco) ? r.blanco : v.length ? v[0] : -1; }
// Lo que pasó en la reunión de otro (cifras, golpes) se pinta también en tu pantalla: los eventos de su líder llevan j para ir a su ficha.
function dcEqRecoge(T, j) {
  const C = T.Cs[j]; if (j === T.yo) return;
  for (const e of C.eventos.splice(0)) { if (e.r < 0) e.j = j; T.Cs[T.yo].eventos.push(e); }
}
// ---------- aplicar un paso (igual en todos) ----------
function dcEqAplica(T, a) {
  if (T.fin) return;
  const j = a.j, C = T.Cs[j]; if (!C || !dcEqVivo(j) && a.a !== 'listo' && a.a !== 'fuera') return;
  if (a.a === 'carta' && C.fase === 'jugador' && !T.listos[j]) dcEqCon(j, () => dcJugar(C, a.i, a.obj), true);
  else if (a.a === 'salto' && C.fase === 'jugador' && !T.listos[j]) dcEqCon(j, () => dcUsaSalto(C), true);
  else if (a.a === 'listo') T.listos[j] = !!a.si;
  else if (a.a === 'fuera') T.fuera[j] = !!a.si;   // se fue de la sala (o volvió): mientras está fuera no se le espera
  dcEqRecoge(T, j);
  if (!T.Cs[0].rivales.some(r => r.hp > 0)) return dcEqGanada(T);
  if (T.jug.every((p, k) => !dcEqVivo(k) || T.listos[k] || T.fuera[k])) dcEqTurnoRivales(T);
}
function dcEqTurnoRivales(T) {
  const todos = T.jug.map((p, j) => j), vivos = todos.filter(dcEqVivo);
  for (const j of vivos) { dcEqCon(j, () => dcCierraTurno(T.Cs[j]), true); dcEqRecoge(T, j); }
  if (!T.Cs[0].rivales.some(r => r.hp > 0)) return dcEqGanada(T);
  for (const r of T.Cs[0].rivales) {
    if (r.hp <= 0) continue;
    const t = dcEqBlancoDe(T, r); if (t < 0) break;
    dcEqCon(t, () => { dcActuaRival(T.Cs[t], r); dcCompruebaFin(T.Cs[t]); }, true);
    for (const e of T.Cs[t].eventos) if (e.t === 'accion' && t !== T.yo) e.blanco = t;
    dcEqRecoge(T, t);
  }
  if (!todos.some(dcEqVivo)) { T.fin = 'derrota'; return; }
  if (!T.Cs[0].rivales.some(r => r.hp > 0)) return dcEqGanada(T);
  for (const j of todos.filter(dcEqVivo)) { const C = T.Cs[j]; dcEqCon(j, () => { if (C.fase !== 'fin') dcEmpiezaTurno(C); }, true); dcEqRecoge(T, j); }
  T.listos = T.jug.map(() => false); dcEqBlancos(T);
}
function dcEqGanada(T) {
  T.reunion++;
  if (T.reunion >= DC_EQ_REUNIONES.length) { T.fin = 'victoria'; return; }
  T.runs.forEach(r => { r.hp = r.hp > 0 ? Math.min(r.hpMax, r.hp + Math.round(r.hpMax * 0.3)) : Math.ceil(r.hpMax / 3); });   // entre reuniones: un respiro, y el que cayó vuelve
  dcEqReunion(T); T.nueva = true;
}
// ---------- la red: el anfitrión numera los pasos; todos los aplican en orden ----------
function dcEqEmpieza(red, sala) {
  // el equipo es el que guardó el anfitrión al empezar (orden, nombre y líder): así, quien vuelve se encuentra en su sitio aunque la sala haya cambiado
  const yo = (sala.jugadores.find(p => p.yo) || {}).orden, base = sala.datos.equipo || sala.jugadores.filter(p => p.datos && DC_LIDERES[p.datos.lider]).map(p => ({ orden: p.orden, nombre: p.nombre, lider: p.datos.lider }));
  const jug = base.filter(p => DC_LIDERES[p.lider]).map(p => ({ orden: p.orden, nombre: p.nombre, lider: p.lider, yo: p.orden === yo }));
  const T = DCP.equipo = { solo: DCP.equipo ? DCP.equipo.solo : DCP.run, red, jug, n: jug.length, yo: jug.findIndex(p => p.yo), semilla: sala.datos.semilla | 0, paro: sala.datos.paro | 0,
    anfitrion: !!sala.anfitrion, pasos: [], espera: {} };
  if (T.yo < 0) { DCP.equipo = null; return false; }
  dcEqPrepara(T); DCP.run = T.runs[T.yo];
  T.canal = red.canal(m => dcEqMensaje(T, m), estado => { if (estado === 'unido' && !T.anfitrion) T.canal.enviar({ t: 'hola' }); });
  red.seguir(s => { if (!s || DCP.equipo !== T) return; T.anfitrion = !!s.anfitrion; if (T.anfitrion) dcEqPresencia(T, s); });
  if (!T.anfitrion) setTimeout(() => { if (DCP.equipo === T && !T.pasos.length) T.canal.enviar({ t: 'hola' }); }, 800);
  return true;
}
function dcEqMensaje(T, m) {
  if (DCP.equipo !== T || !m) return;
  if (m.t === 'quiero' && T.anfitrion) dcEqNumera(T, m.a);
  else if (m.t === 'paso') dcEqLlega(T, m.n, m.a);
  else if (m.t === 'hola' && T.anfitrion) T.canal.enviar({ t: 'lista', pasos: T.pasos });
  else if (m.t === 'lista' && m.pasos && m.pasos.length > T.pasos.length) dcEqRepite(T, m.pasos);
}
// El anfitrión avisa (con un paso, para que todos lo apliquen igual) de quién se ha ido de la sala y de quién ha vuelto.
function dcEqPresencia(T, s) {
  T.jug.forEach((p, j) => { const q = s.jugadores.find(x => x.orden === p.orden), fuera = !q || !q.vivo; if (!!T.fuera[j] !== fuera) dcEqNumera(T, { j, a: 'fuera', si: fuera }); });
}
function dcEqNumera(T, a) { const n = T.pasos.length; T.canal.enviar({ t: 'paso', n, a }); dcEqLlega(T, n, a); }
function dcEqLlega(T, n, a) {
  if (n < T.pasos.length) return;
  if (n > T.pasos.length) { T.espera[n] = a; T.canal.enviar({ t: 'hola' }); return; }
  T.pasos.push(a); dcEqAplica(T, a);
  while (T.espera[T.pasos.length]) { const b = T.espera[T.pasos.length]; delete T.espera[T.pasos.length]; T.pasos.push(b); dcEqAplica(T, b); }
  dcEqRefresca();
}
// Volver a una reunión empezada: se rehace desde la semilla con todos los pasos (lo que veías se pinta de cero).
function dcEqRepite(T, pasos) { T.pasos = []; T.espera = {}; dcEqPrepara(T); for (const a of pasos) { T.pasos.push(a); dcEqAplica(T, a); } T.Cs[T.yo].eventos.length = 0; T.nueva = true; DCP.run = T.runs[T.yo]; dcEqRefresca(); }
// Tu jugada: se manda (o, si eres el anfitrión, se numera ya).
function dcEqManda(a) {
  const T = DCP.equipo; if (!T || T.fin) return false;
  const C = T.Cs[T.yo]; a = Object.assign({ j: T.yo }, a);
  if (a.a === 'salto' && (C.fase !== 'jugador' || C.saltoCarga < C.salto.carga)) return false;
  if (a.a === 'carta' && !dcPuedeJugar(C, C.mano[a.i])) return false;
  if (a.a === 'fin') a = { j: T.yo, a: 'listo', si: !T.listos[T.yo] };
  if (T.anfitrion) dcEqNumera(T, a); else T.canal.enviar({ t: 'quiero', a });
  return true;
}
function dcEqSale() { const T = DCP.equipo; if (!T) return; if (T.canal) T.canal.cerrar(); DCP.run = T.solo; DCP.equipo = null; DCC.equipo = null; }

;
// Fans Of Decks · La reunión en equipo en pantalla (reglas en equipo.js). Tu líder es el de siempre, en grande, con tu mano;
// arriba, una ficha por compañero con su vida, su bloqueo, sus efectos activos (los mismos que los tuyos: directivas, fuerza, racha, débil...), sus compañeros de mesa y si ya está listo.
// Cada rival lleva encima a quién va. Lo que hacen los demás se ve: sus golpes salen en los rivales y lo que reciben, en su ficha.
'use strict';
function dcEqEntra(red, sala) {
  if (!dcEqEmpieza(red, sala)) { toast(tr('No estás en esta partida.'), true); return dcPortada(); }
  const T = DCP.equipo; DCC.equipo = T; dcEqMesa(T); dcMuestra('dc-combate'); dcPintaCombate();
}
function dcEqMesa(T) { DCC.C = T.Cs[T.yo]; DCC.alFin = () => {}; DCC.elegida = null; DCC.turnoVisto = 0; DCC.fondo = T.tipo; DCC.altoMano = 0; T.nueva = false; }
// Tras cada paso: se repinta (si arrastras una carta, al soltarla).
function dcEqRefresca() {
  const T = DCP.equipo; if (!T || DCC.equipo !== T) return;
  if (DCC.arrastre) { clearTimeout(T.tic); T.tic = setTimeout(dcEqRefresca, 150); return; }
  if (T.fin) return setTimeout(() => { if (DCP.equipo === T) dcEqFinal(T); }, 1400);
  if (T.nueva) { dcEqMesa(T); setTimeout(() => dcRotulo(tr('Reunión {a} de {b}', { a: T.reunion + 1, b: DC_EQ_REUNIONES.length })), 300); }
  dcPintaCombate();
}
// Las fichas de los demás, arriba
function dcEqBanda() {
  const T = DCP.equipo, b = dcEl('div', 'dc-eq-banda');
  T.jug.forEach((p, j) => {
    if (j === T.yo) return;
    const C = T.Cs[j], r = T.runs[j], L = DC_LIDERES[p.lider], vivo = r.hp > 0, f = dcEl('div', 'dc-eq-jug' + (vivo ? '' : ' dc-eq-ko') + (T.fuera[j] ? ' dc-eq-fuera' : '') + (T.listos[j] ? ' dc-eq-listo' : '')); f.dataset.j = j;
    const arte = dcEl('div', 'dc-eq-arte'); arte.append(dcSprite(L.arte, 46));
    const inf = dcEl('div', 'dc-eq-info');
    const estado = !vivo ? tr('KO') : T.fuera[j] ? tr('Fuera de la sala') : T.listos[j] ? tr('Listo') : tr('{n} CAOS', { n: C.caos });
    inf.append(dcEl('b', '', p.nombre), dcEl('small', '', tr(L.nombre) + ' · ' + estado), dcBarraVida(r.hp, r.hpMax, C.bloqueo));
    dcEqCon(j, () => { inf.append(dcEfectosLider(C)); if (C.companeros.length || C.protocolos.length) inf.append(dcPintaEquipo(C)); });
    const van = C.rivales.filter(x => x.hp > 0 && dcEqBlancoDe(T, x) === j).length;
    if (van && vivo) inf.append(dcEl('small', 'dc-eq-van', tr(van === 1 ? 'Le ataca 1 rival' : 'Le atacan {n} rivales', { n: van })));
    f.append(arte, inf); b.append(f);
  });
  const sal = dcEl('button', 'dc-eq-salir', tr('Salir')); sal.onclick = ev => { ev.stopPropagation(); confirmBox(tr('¿Salir de la reunión?'), tr('Tu equipo sigue sin ti. Puedes volver con el código de la sala.'), tr('SALIR'), () => { dcSalaSale(); dcPortada(); }); };
  b.append(sal);
  return b;
}
// Encima de cada rival: a quién va
function dcEqBlanco(r) {
  const T = DCP.equipo, t = dcEqBlancoDe(T, r), e = dcEl('span', 'dc-eq-blanco' + (t === T.yo ? ' dc-eq-a-ti' : '')); if (t < 0) return e;
  e.append(dcSprite(DC_LIDERES[T.jug[t].lider].arte, 20), dcEl('span', '', t === T.yo ? tr('a ti') : T.jug[t].nombre));
  return e;
}
// FIN DE TURNO pasa a ser LISTO: el turno acaba cuando lo están todos (se puede deshacer mientras tanto)
function dcEqBotonFin(fin) {
  const T = DCP.equipo, cuentan = j => dcEqVivo(j) && (!T.fuera[j] || j === T.yo), vivos = T.jug.filter((p, j) => cuentan(j)).length, listos = T.listos.filter((x, j) => x && cuentan(j)).length;
  if (!dcEqVivo(T.yo)) { fin.textContent = tr('KO: tu equipo sigue'); fin.disabled = true; return; }
  fin.disabled = T.fin || T.Cs[T.yo].fase !== 'jugador';
  if (T.listos[T.yo]) { fin.textContent = tr('ESPERANDO {a}/{b}', { a: listos, b: vivos }); fin.classList.add('dc-eq-esperando'); }
  else fin.textContent = vivos > 1 ? tr('LISTO {a}/{b}', { a: listos, b: vivos }) : tr('FIN DE TURNO');
}
function dcEqFinal(T) {
  const gana = T.fin === 'victoria', s = dcPanel(tr(gana ? '¡Equipo imbatible!' : 'Despido colectivo'));
  play(gana ? 'win' : 'lose');
  s.append(dcEl('p', 'dc-nota', tr(gana ? 'Habéis superado las {n} reuniones juntos.' : 'Os han despedido a todos en la reunión {a} de {b}.', { n: DC_EQ_REUNIONES.length, a: T.reunion + 1, b: DC_EQ_REUNIONES.length })));
  T.jug.forEach((p, j) => {
    const L = DC_LIDERES[p.lider], r = T.runs[j], caja = dcEl('div', 'dc-opcion dc-lider-op dc-sala-jugador' + (r.hp > 0 ? '' : ' dc-cerrada'));
    const arte = dcEl('span', 'dc-lider-op-arte'); arte.append(dcSprite(L.arte, 48));
    const txt = dcEl('span', 'dc-lider-op-txt'); txt.append(dcEl('b', '', p.nombre + (j === T.yo ? ' ' + tr('(tú)') : '')), dcEl('small', 'dc-riesgo', tr(L.nombre) + ' · ' + tr('Vida {n}', { n: r.hp + '/' + r.hpMax }))); caja.append(arte, txt); s.append(caja);
  });
  s.append(dcEl('p', 'dc-nota', tr('De momento la partida en equipo no cuenta para tu paro ni tus logros: está en pruebas.')));
  const sal = dcEl('button', 'btn-big ol', tr('SALIR DE LA SALA')); sal.onclick = () => { play('select'); dcSalaSale(); dcPortada(); }; s.append(sal);
}

;
// Fans Of Decks · PALABRAS CLAVE: en el texto de las cartas, Débil, Vulnerable, bloqueo, robar… se marcan y al tocarlas sale una
// burbuja que las explica (su ask, 20-10-2026). La lista entera sale en la pestaña Glosario de la Biblioteca.
// Cada entrada de DC_GLOSARIO es «Palabra: explicación»; la palabra (traducida) es lo que se busca en el texto. Las facciones añaden
// las suyas con Object.assign(DC_GLOSARIO, …) y DC_GLOSARIO_ALIAS (otras formas de la palabra: «roba», «robas»…).
// En la mano solo se marcan (tocar la carta sigue siendo jugarla); en el resto de sitios se pueden tocar.
'use strict';
Object.assign(DC_GLOSARIO, {
  debil: 'Débil: pega un 25 % menos durante esos turnos.',
  vulnerable: 'Vulnerable: recibe un 50 % más de daño durante esos turnos.',
  bloqueo: 'Bloqueo: para el daño antes de que te quite vida. Se pierde al empezar tu turno.',
  fuerza: 'Fuerza: cada punto suma 1 al daño de cada golpe.',
  caos: 'CAOS: lo que cuestan las cartas. Recibes 3 cada turno, el doble desde la hora de cierre.',
  roba: 'Robar: pasar cartas de tu mazo a la mano.',
  aturde: 'Sin turno: el rival se salta lo que iba a hacer en su próximo turno.',
  companero: 'Compañero: se queda en la mesa esos turnos y actúa solo al acabar cada uno.',
  protocolo: 'Armado: un Protocolo que espera en la mesa y salta solo cuando pasa lo que dice.',
  injugable: 'Injugable: no se puede jugar; solo ocupa sitio en la mano.',
  spam: 'Spam: correos basura que los rivales te meten en el mazo. No se pueden jugar.',
  cierre: 'Hora de cierre: desde ese turno recibes el doble de CAOS, pero los rivales pegan un 50 % más.',
});
const DC_GLOSARIO_ALIAS = {
  bloqueo: ['bloqueo'], fuerza: ['fuerza'], roba: ['roba', 'robas', 'Roba', 'Robas', 'robarla'],
  aturde: ['pierde su próximo turno', 'pierden su próximo turno', 'lo aturde', 'sin turno'], companero: ['Se queda'],
  despedida: ['Despedida'], indefinido: ['Contrato indefinido'], cierre: ['hora de cierre', 'La hora de cierre'],
};
Object.assign(DC_BIB_TABS, { g: 'Glosario' });
const dcEscHTML = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dcMayus = s => s.charAt(0).toUpperCase() + s.slice(1);
function dcPalabraClave(k) { return tr(DC_GLOSARIO[k]).split(':')[0].trim(); }
// Qué se busca: la palabra de cada entrada y sus otras formas, ya traducidas; las más largas primero («Perfora el bloqueo» antes que «bloqueo»).
let dcClavesCache = null;
function dcClavesBusca() {
  const n = Object.keys(DC_GLOSARIO).length; if (dcClavesCache && dcClavesCache.n === n) return dcClavesCache;
  const formas = [];
  for (const k in DC_GLOSARIO) { formas.push([dcPalabraClave(k), k]); for (const a of DC_GLOSARIO_ALIAS[k] || []) formas.push([tr(a), k]); }
  formas.sort((a, b) => b[0].length - a[0].length);
  const de = {}; for (const [f, k] of formas) if (!(f in de)) de[f] = k;
  const re = new RegExp('(?<![\\p{L}\\p{N}])(' + Object.keys(de).sort((a, b) => b.length - a.length).map(f => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
  return (dcClavesCache = { n, re, de });
}
// Marca las palabras clave de un HTML ya escapado (sin tocar dentro de las etiquetas).
function dcMarcaClaves(html) {
  const { re, de } = dcClavesBusca();
  return html.split(/(<[^>]*>)/).map(t => t.startsWith('<') ? t : t.replace(re, m => '<span class="dc-clave" data-clave="' + de[m] + '">' + m + '</span>')).join('');
}
// Las claves que salen en un texto, en orden, sin repetir (para la ficha de la carta).
function dcClavesEn(texto) { const { re, de } = dcClavesBusca(), v = []; for (const m of String(texto).matchAll(re)) if (!v.includes(de[m[1]])) v.push(de[m[1]]); return v; }
// La burbuja: encima de la palabra, dentro del escenario; se cierra con el siguiente toque o sola.
let dcBurbujaT = null;
function dcCierraBurbuja() { if (dcBurbujaT) { clearTimeout(dcBurbujaT); dcBurbujaT = null; } const b = document.querySelector('#stage > .dc-burbuja'); if (b) b.remove(); }
function dcBurbuja(el, k) {
  dcCierraBurbuja(); play('select');
  const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), r = el.getBoundingClientRect(), t = tr(DC_GLOSARIO[k]), i = t.indexOf(':');
  const b = dcEl('div', 'dc-burbuja'); b.append(dcEl('b', '', i > 0 ? t.slice(0, i) : t), document.createTextNode(i > 0 ? dcMayus(t.slice(i + 1).trim()) : '')); st.append(b);
  const w = b.offsetWidth, h = b.offsetHeight, x = r.left - sr.left + r.width / 2, arriba = r.top - sr.top - h - 10 >= 6;
  b.style.left = Math.max(8, Math.min(sr.width - w - 8, x - w / 2)) + 'px'; b.style.top = (arriba ? r.top - sr.top - h - 10 : r.bottom - sr.top + 10) + 'px';
  b.style.setProperty('--px', Math.max(14, Math.min(w - 14, x - parseFloat(b.style.left))) + 'px'); b.classList.add(arriba ? 'dc-arriba' : 'dc-abajo');
  dcBurbujaT = setTimeout(dcCierraBurbuja, 7000);
}
document.addEventListener('pointerdown', ev => { if (!ev.target.closest || !ev.target.closest('.dc-clave')) dcCierraBurbuja(); }, true);
document.addEventListener('click', ev => {
  const c = ev.target.closest && ev.target.closest('.dc-clave'); if (!c || c.closest('.dc-mano, .dc-lupa')) return;
  ev.stopPropagation(); ev.preventDefault(); dcBurbuja(c, c.dataset.clave);
}, true);
// La pestaña Glosario: todas las palabras, en orden alfabético.
function dcGlosarioLista() {
  const l = dcEl('div', 'dc-glosario-lista');
  const ks = Object.keys(DC_GLOSARIO).sort((a, b) => dcPalabraClave(a).localeCompare(dcPalabraClave(b)));
  for (const k of ks) { const t = tr(DC_GLOSARIO[k]), i = t.indexOf(':'), f = dcEl('div', 'dc-glosario-fila'); f.append(dcEl('b', 'ol', i > 0 ? t.slice(0, i) : t), dcEl('span', '', i > 0 ? dcMayus(t.slice(i + 1).trim()) : '')); l.append(f); }
  return l;
}

;
// Fans Of Decks · OPCIONES y NOVEDADES de la portada: música, efectos, silencio, idioma, la cuenta de core y lo nuevo de cada versión.
'use strict';
const DC_NEWS_CLAVE = 'decks-novedades-vistas';
function dcNovedadSinVer() { try { return localStorage.getItem(DC_NEWS_CLAVE) !== NEWS[0].v; } catch (e) { return false; } }
function dcOpciones() {
  play('select');
  const v = dcVentana(tr('OPCIONES')), O = OPCIONES;   // el componente de core (core/js/sistema/opciones-comunes.js): las mismas filas que en el resto de juegos
  const { lista, version, cerrar } = O.lista({
    filas: [
      O.sonido({ efectos: [() => DC_SON.vol, x => { DC_SON.vol = x; dcSonGuarda(); }], musica: [() => DC_SON.mus, x => { DC_SON.mus = x; dcSonGuarda(); }] }),
      O.interruptor(tr('Sonido'), '', () => !DC_SON.mudo, x => { DC_SON.mudo = !x; dcSonGuarda(); }),
      'idioma', 'cuenta', O.novedades(dcNovedades),
    ],
    versionTexto: tr('Fans Of Decks · versión') + ' ' + NEWS[0].v + ' · © 2026 MicroBlizz', claseVersion: 'dc-version', alCerrar: dcCierraVentana,
  });
  v.append(lista, version, cerrar);
}
function dcNovedades() {
  play('select');
  try { localStorage.setItem(DC_NEWS_CLAVE, NEWS[0].v); } catch (e) { /* sin almacenamiento */ }
  const punto = document.getElementById('dc-news-punto'); if (punto) punto.hidden = true;
  const v = dcVentana(tr('NOVEDADES')), caja = dcEl('div', 'dc-news');
  for (const n of NEWS) {
    caja.append(dcEl('h4', 'ol', tr('Versión {v}', { v: n.v })));
    const ul = dcEl('ul');
    for (const t of n.real) { const li = dcEl('li'); li.innerHTML = tr(t); ul.append(li); }
    for (const t of n.joke || []) { const li = dcEl('li', 'joke'); li.innerHTML = tr(t); ul.append(li); }
    caja.append(ul);
  }
  const b = dcEl('button', 'btn-big ol', tr('CERRAR')); b.onclick = () => { play('select'); dcCierraVentana(); }; v.append(caja, b);
}

;
// Fans Of Decks · Las pantallas del calendario: la tira de la semana, el comienzo de cada día (con la noche, el ascenso del lunes y la convocatoria de RR. HH.) y el cierre de cada día y de cada acto.
'use strict';
const DC_ABR = { Lunes: 'Lun', Martes: 'Mar', 'Miércoles': 'Mié', Jueves: 'Jue', Viernes: 'Vie' };
// La semana del acto en curso: un chip por día (hecho, hoy o pendiente) y el lunes de jefe marcado.
function dcSemana() {
  const r = DCP.run, w = dcEl('div', 'dc-semana');
  dcActo().dias.forEach((d, i) => {
    const c = dcEl('span', 'dc-sem-dia' + (i < r.dia ? ' dc-sem-hecho' : i === r.dia ? ' dc-sem-hoy' : '') + (d.tipoFin === 'jefe' ? ' dc-sem-jefe' : ''), tr(DC_ABR[d.dia] || d.dia));
    c.title = tr(d.dia); if (i < r.dia) c.prepend(dcSvg('check')); w.append(c);
  });
  return w;
}
// El comienzo del día: la tarjeta con quién te espera a las 17:00 y, si toca, el ascenso o la convocatoria. «A la agenda» abre el mapa del día.
function dcPintaDia() {
  const r = DCP.run, d = dcDia(), A = dcActo(), s = dcPanel(tr(d.dia) + ' · ' + tr(A.titulo), 'normal');
  const fichas = [['reunion', dcRango(), tr('rango')], ['vida', r.hp + '/' + r.hpMax, tr('vida')], ['nominas', fmt(r.nominas), tr('bonus')]];
  s.append(dcTarjetaResultado(tr(d.dia), tr('Día {n} de {m}', { n: r.dia + 1, m: A.dias.length }), fichas));
  s.append(dcSemana());
  s.append(dcEl('p', 'dc-nota', tr(d.texto)));
  if (r.curado > 0) s.append(dcEl('p', 'dc-nota dc-nota-ok', tr('Has dormido bien: te curas {n}.', { n: r.curado })));
  if (r.sub === 'pagada') s.append(dcEl('p', 'dc-nota dc-nota-ok', tr('Plan Bienestar: pagas {c} de bonus y te curas {n}.', { c: r.suscripcion.cuota, n: r.suscripcion.cura })));
  if (r.sub === 'cancelada') s.append(dcEl('p', 'dc-nota', tr('No te llega el bonus para el Plan Bienestar: Phony lo cancela sin avisar.')));
  if (d.rrhh) {
    const caja = dcEl('div', 'dc-correo');
    caja.append(dcEl('h3', 'ol', tr('Convocatoria de RR. HH.')), dcEl('p', '', tr('Asunto: charla informal. Preséntate a las 17:00 en la última planta. Se ruega puntualidad y ninguna expectativa.')));
    s.append(caja);
  }
  const D = DC_RIVALES[d.fin], fin = dcEl('div', 'dc-fin-dia dc-fin-' + (d.tipoFin || 'minijefe'));
  const pers = dcEl('span', 'dc-fin-arte'); pers.append(dcSprite(D.arte, 70)); const txt = dcEl('span', 'dc-fin-txt');
  txt.append(dcEl('small', '', tr('A las 17:00')), dcEl('b', '', dcNombreRival(d.fin)), dcEl('em', '', tr(d.cita)));
  fin.append(pers, txt); s.append(fin);
  if (d.ascenso && r.ascensoPend) return dcCajaAscenso(s);
  const b = dcEl('button', 'btn-big ol', tr('A LA AGENDA')); b.onclick = () => { play('select'); r.pendiente = null; dcGuarda(); dcPintaMapa(); }; s.append(b);
}
// El ascenso del lunes: Becario pasa a Junior (más vida máxima) y una carta del mazo asciende con el mismo aviso de siempre.
function dcCajaAscenso(s) {
  const r = DCP.run, caja = dcEl('div', 'dc-correo dc-ascenso-caja');
  const rg = dcCap().rangos;
  caja.append(dcEl('h3', 'ol', tr('¡Ascenso a {r}!', { r: tr(rg[1]) })), dcEl('p', '', tr('Te suben de {a} a {b}: 10 de vida máxima más y una carta de tu mazo asciende. La taza sigue siendo la misma.', { a: tr(rg[0]), b: tr(rg[1]) })));
  s.append(caja);
  const b = dcEl('button', 'btn-big ol', tr('ASCENDER UNA CARTA'));
  const listo = () => { r.rango = 1; r.hpMax += 10; r.hp += 10; r.ascensoPend = false; play('levelup'); dcGuarda(); dcPintaDia(); };
  b.onclick = () => { play('select'); if (r.mazo.some(dcPuedeSubir)) dcEligeAscenso(listo); else listo(); };
  s.append(b);
}
// Acaba el día (ganado el minijefe y cobrados sus premios): empieza el siguiente.
function dcFinDia() { dcSiguienteDia(); dcPintaDia(); }
// Acaba una semana: tras el jefe de departamento, pantalla de cierre y a la semana siguiente; tras el CEO, el cierre del capítulo (o el final si era el último).
function dcFinActo() {
  const r = DCP.run, C = dcActo().cierre;
  if (dcEsUltimoActo()) { dcFinPartida(true); return dcPintaFin(true); }
  if (dcFinDeCapitulo()) return dcCierreCapitulo();
  const s = dcPanel(tr('¡Semana superada!'), 'jefe');
  s.append(dcTarjetaResultado(tr(C.titulo), tr(dcCap().lugar), [['reunion', String(r.stats.dias), tr('días')], ['vida', r.hp + '/' + r.hpMax, tr('vida')], ['nominas', fmt(r.nominas), tr('bonus')]]));
  s.append(dcEl('p', 'dc-nota', tr(C.texto)), dcEl('p', 'dc-nota dc-joke', tr(C.joke)));
  const b = dcEl('button', 'btn-big ol', tr('SEGUIR')); b.onclick = () => { play('select'); dcFinDia(); }; s.append(b);
}
// El CEO ha caído: eres el nuevo CEO y, al día siguiente, los accionistas cierran la empresa; empieza el capítulo siguiente en otra.
function dcCierreCapitulo() {
  const r = DCP.run, K = dcCap().cierre, S = K.sig, s = dcPanel(tr(K.titulo), 'jefe');
  s.append(dcTarjetaResultado(tr(K.titulo), tr(dcCap().lugar), [['reunion', String(r.stats.dias), tr('días')], ['vida', r.hp + '/' + r.hpMax, tr('vida')], ['nominas', fmt(r.nominas), tr('bonus')]]));
  s.append(dcEl('p', 'dc-nota', tr(K.texto)));
  const b = dcEl('button', 'btn-big ol', tr('SEGUIR'));
  b.onclick = () => {
    play('select'); const p = dcPanel(tr(S.titulo), 'correo');
    const caja = dcEl('div', 'dc-correo'); caja.append(dcEl('h3', 'ol', tr(S.titulo)), dcEl('p', '', tr(S.texto))); p.append(caja, dcEl('p', 'dc-nota dc-joke', tr(S.joke)));
    const c = dcEl('button', 'btn-big ol', tr(S.boton)); c.onclick = () => { play('levelup'); dcFinDia(); }; p.append(c);
  };
  s.append(b);
}

;
// Fans Of Decks · Portada, con el aire del menú de Rumble: continuar o elegir líder y empezar una partida, y las fichas de Biblioteca, Ventajas, Logros, Novedades y Opciones. Abierta para todos; los atajos de prueba, solo en dev y en la alfa.
// Para pruebas: ?jugar=1 empieza una partida nueva; ?paro=3 juega en ese nivel de paro; ?ventajas=ticket,gimnasio lleva esas ventajas fiscales; ?acto=1&dia=4 salta a ese día de la campaña (desde 0); ?nodo=minijefe|jefe|elite salta a esa cita del día.
'use strict';
function dcPortada() {
  dcMuestra('dc-portada');
  const cont = document.getElementById('dc-continuar'), nueva = document.getElementById('dc-nueva');
  cont.hidden = !DCP.run;
  document.getElementById('dc-portada').classList.toggle('dc-con-partida', !!DCP.run);   // con CONTINUAR hay un botón más: el dibujo se encoge
  nueva.className = (DCP.run ? 'btn-mode' : 'btn-big') + ' ol';   // como en Rumble: un solo botón grande, el resto debajo
  document.getElementById('dc-news-punto').hidden = !dcNovedadSinVer();
  document.getElementById('dc-estado').textContent = DCP.meta.partidas ? tr('Partidas: {a} · Victorias: {b}', { a: DCP.meta.partidas, b: DCP.meta.victorias }) : '';
}
(function () {
  dcCarga(); dcParoTabla();   // paro.js: el paro de las partidas de antes pasa a ser por líder
  const q = (NUCLEO.desarrollo || NUCLEO.alfa) ? location.search : '';   // los atajos de prueba no saltan días en la web
  dcPortadaArte(document.getElementById('dc-portada-arte'));
  const botones = document.getElementById('dc-portada-botones');
  botones.hidden = false;
  document.getElementById('dc-nueva').onclick = () => {
    // líder, después su nivel (normal o paro) y después las ventajas fiscales (tantas como huecos abra el paro de ese líder); VOLVER sube un paso
    const lider = () => dcEligeLider(l => { const nivel = () => dcEligeParo(l, p => dcEligeVentaja(l, v => { dcNuevaPartida(l, v, p); dcPintaMapa(); }, nivel), lider); nivel(); });
    const empieza = () => { play('select'); lider(); };
    if (DCP.run) confirmBox(tr('¿Partida nueva?'), tr('Perderás la partida que tienes a medias.'), tr('SÍ, NUEVA'), empieza); else empieza();
  };
  document.getElementById('dc-continuar').onclick = () => { play('select'); if (DCP.run.pendiente) dcResuelveNodo(); else dcPintaMapa(); };
  const amigos = document.getElementById('dc-amigos'); amigos.hidden = !dcAmigosAbierto(); amigos.onclick = () => { play('select'); dcAmigos(); };   // sala.js, en obras
  document.getElementById('dc-como').onclick = () => { play('select'); dcComoSeJuega(); };
  document.getElementById('dc-bib').onclick = () => { play('select'); dcBibTab = 'c'; dcBiblioteca(dcPortada); };
  document.getElementById('dc-ventajas').onclick = () => { play('select'); dcBibTab = 'v'; dcBiblioteca(dcPortada); };
  document.getElementById('dc-logros').onclick = () => { play('select'); dcLogros(dcPortada); };
  document.getElementById('dc-novedades').onclick = dcNovedades;
  document.getElementById('dc-opciones').onclick = dcOpciones;
  if (/[?&]jugar=1/.test(q)) { const P = /[?&]paro=(\d+)/.exec(q); const Li = /[?&]lider=(\w+)/.exec(q); const Vs = /[?&]ventajas=([\w,]+)/.exec(q); dcNuevaPartida(Li && DC_LIDERES[Li[1]] ? Li[1] : 'bunny', Vs ? Vs[1].split(',') : null, P ? Math.min(+P[1], DC_PARO_MAX) : 0); const A = /[?&]acto=(\d+)/.exec(q), Dd = /[?&]dia=(\d+)/.exec(q); if (A || Dd) { DCP.run.acto = Math.min(+(A ? A[1] : 0), DC_CAMPANA.length - 1); DCP.run.dia = Math.min(+(Dd ? Dd[1] : 0), dcActo().dias.length - 1); dcEmpiezaDia(); DCP.run.pendiente = null; } const n = /[?&]nodo=(\w+)/.exec(q); if (n) { const m = DCP.run.mapa; for (let p = 0; p < m.pisos.length; p++) { const k = m.pisos[p].findIndex(x => x.tipo === n[1]); if (k >= 0) { dcIrA(p, k); break; } } dcResuelveNodo(); } else dcPintaDia(); }
  else if (dcAmigosAbierto() && SALAS.codigoUrl()) dcAmigos(SALAS.codigoUrl());   // el enlace de una sala: directo a ella
  else dcPortada();
})();
