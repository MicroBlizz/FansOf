// Fans Of · paquete games/paperwork/paquetes/juego.js (construir, ADR 276): 71 archivos; la tabla de líneas va en games/paperwork/paquetes/juego.js.lineas.json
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
// Fans Of Paperwork · DATOS: qué hay en el juego (tipos de documento, zonas, facciones, útiles, Recuerdos, plan de carrera y objetos), con sus
// textos en español (el inglés, en idioma/en-paperwork.js). Las cifras de cada cosa están en ajustes.js; aquí solo qué existe y qué bono da.
// Un bono es { clave: cantidad por nivel }; lo suma o lo multiplica PW.bonos (dominio/bonos.js) según la clave.
'use strict';
// los 12 tipos de documento, de lo más corriente a lo más enterrado: cuatro por zona
PW.DOCUMENTOS = [
  { id: 'tiques', nombre: 'Tiques de café', color: '#f2e9d8', bono: { dano: 0.10 }, txt: '+10 % de lectura' },
  { id: 'memos', nombre: 'Memos', color: '#ffd23f', bono: { vel: 0.03 }, txt: '+3 % de velocidad' },
  { id: 'facturas', nombre: 'Facturas', color: '#7ad0ff', bono: { x2: 0.02 }, txt: '+2 % de clasificado doble' },
  { id: 'contratos', nombre: 'Contratos', color: '#c8945a', bono: { precio: 0.10 }, txt: '+10 % de precio de venta' },
  { id: 'partes', nombre: 'Partes de errores', color: '#ff7a3d', bono: { xp: 0.10 }, txt: '+10 % de experiencia' },
  { id: 'actas', nombre: 'Actas de reunión', color: '#b8c4d0', bono: { estanteria: 0.25 }, txt: '+25 % de fuerza del castor' },
  { id: 'copias', nombre: 'Copias de seguridad', color: '#4aa3ff', bono: { repleto: 0.01 }, txt: '+1 % de archivador repleto' },
  { id: 'codigo', nombre: 'Código fuente', color: '#3ddc84', bono: { confidencial: 0.01 }, txt: '+1 % de sello confidencial' },
  { id: 'guiones', nombre: 'Guiones', color: '#ff6fae', bono: { jefe: 0.005 }, txt: '+0,5 % de archivo del jefe' },
  { id: 'bocetos', nombre: 'Bocetos', color: '#b06bff', bono: { dano: 0.20 }, txt: '+20 % de lectura' },
  { id: 'disenos', nombre: 'Diseños cancelados', color: '#7ef9ff', bono: { indemn: 0.05 }, txt: '+5 % de Indemnización' },
  { id: 'master', nombre: 'El máster de oro', color: '#ffb300', bono: { trit: 0.10 }, txt: '+10 % de atasco a la Trituradora' },
];

// cada zona guarda su papel de una manera (grapado, plastificado, encuadernado) y tiene su herramienta, que le quita dureza
PW.ZONAS = [
  { id: 'archivo', nombre: 'El Archivo', fondo: 'archivo', musica: 'animales', papel: 'grapado', herramienta: { id: 'quitagrapas', nombre: 'Quitagrapas' } },
  { id: 'servidores', nombre: 'La Sala de servidores', fondo: 'servidores', musica: 'ciber', papel: 'plastificado', herramienta: { id: 'cuter', nombre: 'Cúter' } },
  { id: 'almacen', nombre: 'El Almacén de los Olvidados', fondo: 'almacen', musica: 'olvidados', papel: 'encuadernado', herramienta: { id: 'abrecartas', nombre: 'Abrecartas' } },
];

// lo que se abre al atascar cada nivel de la Trituradora (dominio/desbloqueos.js). Lo que no sale aquí está desde el principio.
PW.DESBLOQUEOS = [
  { id: 'carrera', nivel: 1, nombre: 'Tu carrera', txt: 'El Despido, los Recuerdos, tu equipo y las cartas de recomendación' },
  { id: 'carrito', nivel: 1, nombre: 'Carrito de archivo', txt: 'Un útil nuevo: se lleva también lo del archivador de al lado' },
  { id: 'sellos', nivel: 2, nombre: 'Sellos y munición', txt: 'Documentos confidenciales, urgentes y caducados, y elegir qué le echas a la Trituradora' },
  { id: 'anuncios', nivel: 2, nombre: 'Nivel de anuncios', txt: 'El correo del CEO paga más si ves un anuncio, y cuantos más ves, más multiplica' },
  { id: 'cofres', nivel: 2, nombre: 'Cofres', txt: 'Vaciando archivadores salen cofres con objetos' },
  { id: 'plan', nivel: 3, nombre: 'Plan de carrera y retos', txt: 'Puntos de carrera para mejoras permanentes, y misiones diarias y logros' },
  { id: 'sindicato', nivel: 1, nombre: 'Paquete del sindicato', txt: 'Cada 10 minutos, un mérito para toda la carrera y grapas de oro' },
  { id: 'rarezas', nivel: 4, nombre: 'Méritos raros', txt: 'Los méritos del paquete pueden salir raros, épicos, legendarios o míticos, y valen más' },
  { id: 'racha', nivel: 3, nombre: 'Racha de correos', txt: 'Abrir correos del CEO seguidos multiplica su premio' },
  { id: 'tienda', nivel: 6, nombre: 'Tienda de grapas de oro', txt: 'Mejoras para toda la carrera y monumentos en cada zona, pagadas con grapas de oro' },
  { id: 'expediente', nivel: 5, nombre: 'Expediente de la semana', txt: 'Un encargo de varios días que se cumple jugando y paga grapas de oro' },
  { id: 'encargos', nivel: 4, nombre: 'Pedidos del CEO y auditorías', txt: 'Encargos con plazo en los correos y archivadores precintados por IAhorro' },
];
// los útiles del líder, que se compran con oro y se pierden con el Despido (las cifras, en AJ.utiles)
PW.UTILES = [
  { id: 'gafas', nombre: 'Gafas de cerca' },
  { id: 'cafe', nombre: 'Café' },
  { id: 'guantes', nombre: 'Guantes', duro: true },   // sale cuando aparece el primer papel con dureza
  { id: 'carrito', nombre: 'Carrito de archivo', abre: 'carrito' },   // sale al abrirse su desbloqueo
  { id: 'fundas', nombre: 'Fundas de plástico', zona: 2 },   // solo sale al llegar a su zona
];

// las facciones en el orden en que se liberan: la primera ya está; cada nivel atascado de la Trituradora libera la siguiente.
// fac = la facción de core/js/serie; arte = el dibujo de su líder (ART de core/js/serie/arte); bono = su poder en Paperwork;
// mania = cómo rebusca cuando trabaja en su archivador (la regla, en dominio/equipo.js y AJ.manias).
// La última no es una facción del jugador: es el becario de Microblizz, que se pasa a tu bando
PW.FACCIONES = [
  { fac: 'animales', arte: 'bunny', lider: 'CrazyBunny', poder: 'RABIA', bono: { dano: 0.15 }, txt: '+15 % de lectura', mania: 'Es el líder: rebusca donde le señales' },
  { fac: 'streamers', arte: 'twitchking', lider: 'StreamKing', poder: 'HYPE', bono: { vel: 0.10 }, txt: '+10 % de velocidad', mania: 'Lee el doble si has tocado un archivador en los últimos 5 s' },
  { fac: 'nomuertos', arte: 'necrolord', lider: 'NecroLord', poder: 'RENACER', bono: { repleto: 0.03 }, txt: '+3 % de archivador repleto', mania: 'Un 20 % de las veces saca el doble de documentos' },
  { fac: 'heroes', arte: 'epicchampion', lider: 'EpicChampion', poder: 'EXPERIENCIA', bono: { xp: 0.25 }, txt: '+25 % de experiencia', mania: 'Gana el triple de experiencia con lo que vacía' },
  { fac: 'ciber', arte: 'cybermarine', lider: 'CyberMarine', poder: 'ESCUDOS', bono: { trit: 0.25 }, txt: '+25 % de atasco a la Trituradora', mania: 'No nota la dureza del papel' },
  { fac: 'memes', arte: 'memelord', lider: 'MemeLord', poder: 'RNG', bono: { confidencial: 0.03 }, txt: '+3 % de sello confidencial', mania: 'Cada vistazo suyo lee entre nada y el triple' },
  { fac: 'gamer', arte: 'progamer', lider: 'ProGamer', poder: 'COMUNIDAD', bono: { trab: 0.25 }, txt: '+25 % de lectura de los trabajadores', mania: 'Rebusca un 50 % más rápido' },
  { fac: 'olvidados', arte: 'vikingo', lider: 'VikingoPerdido', poder: 'NOSTALGIA', bono: { horasExtra: 0.10 }, txt: '+10 % de horas extra', mania: 'Lee el doble en el Almacén de los Olvidados' },
  { fac: 'pop', arte: 'directora', lider: 'LaDirectora', poder: 'SECUELA', bono: { estanteria: 0.5 }, txt: '+50 % de fuerza del castor', mania: 'Cada vistazo suyo da también al archivador de al lado' },
  { fac: 'microblizz', arte: 'becario', lider: 'El Becario', poder: 'SIN CONTRATO', bono: { precio: 0.5 }, txt: '+50 % de precio de venta', mania: 'Va a la mitad de velocidad, pero saca un 15 % más de confidenciales' },
];

// los Recuerdos: bonos permanentes que se compran con Indemnización
PW.RECUERDOS = [
  { id: 'zanahoria', nombre: 'La zanahoria de oro', bono: { dano: 0.25 }, txt: '+25 % de lectura' },
  { id: 'mando', nombre: 'Un mando sin cable', bono: { vel: 0.05 }, txt: '+5 % de velocidad' },
  { id: 'caja', nombre: 'La caja del primer juego', bono: { precio: 0.20 }, txt: '+20 % de precio de venta' },
  { id: 'manual', nombre: 'El manual de instrucciones', bono: { coste: 0.04 }, txt: '−4 % de documentos por expediente' },
  { id: 'guardado', nombre: 'Una partida guardada', bono: { xp: 0.15 }, txt: '+15 % de experiencia' },
  { id: 'petardo', nombre: 'El petardo de la fiesta de lanzamiento', bono: { estanteria: 0.25 }, txt: '+25 % de fuerza del castor' },
  { id: 'enchufe', nombre: 'El enchufe arrancado', bono: { espera: 0.04 }, txt: '−4 % de espera de la Trituradora' },
  { id: 'carta', nombre: 'La carta de un fan', bono: { indemn: 0.10 }, txt: '+10 % de Indemnización' },
  { id: 'plano', nombre: 'El plano del archivo', bono: { entrada: 0.04 }, txt: '−4 % de archivadores para encontrar la entrada' },
];

// la rareza de un mérito del paquete (abierta al nivel 4 de la Trituradora): peso de cada 100 tiradas y por cuánto multiplica su bono
PW.RAREZAS = [
  { id: 'comun', nombre: 'común', peso: 48, vale: 1, color: '#c8c8d0' },
  { id: 'raro', nombre: 'raro', peso: 30, vale: 2, color: '#4da3ff' },
  { id: 'epico', nombre: 'épico', peso: 14, vale: 3, color: '#b06cff' },
  { id: 'legendario', nombre: 'legendario', peso: 7, vale: 5, color: '#ffb02e' },
  { id: 'mitico', nombre: 'mítico', peso: 1, vale: 10, color: '#ff4d8d' },
];
// la tienda de grapas de oro (abierta al nivel 6 de la Trituradora): solo cosas sin azar, para toda la carrera. Cada nivel cuesta
// precio0 × factor^nivel grapas y suma su bono otra vez, hasta max. Los monumentos (zona) piden haber pisado esa zona alguna vez.
PW.TIENDA = [
  { id: 'taquilla', nombre: 'Taquilla ampliada', txt: '+1 paquete guardado en el sindicato', max: 5, precio0: 40, factor: 1.6, bono: { sindicatoMax: 1 } },
  { id: 'reloj', nombre: 'Reloj de fichar', txt: 'El paquete del sindicato llega 30 s antes', max: 5, precio0: 50, factor: 1.6, bono: { sindicatoCada: 30 } },
  { id: 'gafas', nombre: 'Gafas de diseño', txt: '+5 % de lectura', max: 10, precio0: 25, factor: 1.4, bono: { dano: 0.05 } },
  { id: 'cafetera', nombre: 'Cafetera de cápsulas', txt: '+5 % de velocidad', max: 10, precio0: 25, factor: 1.4, bono: { vel: 0.05 } },
  { id: 'despacho', nombre: 'Pasillo del despacho', txt: '+2 % de archivo del jefe', max: 5, precio0: 60, factor: 1.6, bono: { jefe: 0.02 } },
  { id: 'dron', nombre: 'Dron de empresa', txt: 'Un dron más rebusca en la fila de arriba', max: 2, precio0: 150, factor: 2, bono: { drones: 1 } },
  { id: 'monumento0', zona: 0, nombre: 'Estatua del primer archivero', txt: '+10 % de precio de los documentos de El Archivo', max: 3, precio0: 80, factor: 2, bono: { precioZona0: 0.10 } },
  { id: 'monumento1', zona: 1, nombre: 'Busto del técnico de guardia', txt: '+10 % de precio de los documentos de la Sala de servidores', max: 3, precio0: 120, factor: 2, bono: { precioZona1: 0.10 } },
  { id: 'monumento2', zona: 2, nombre: 'Placa a los olvidados', txt: '+10 % de precio de los documentos del Almacén de los Olvidados', max: 3, precio0: 160, factor: 2, bono: { precioZona2: 0.10 } },
];
// los hitos: lo que se regala al acumular Despidos (lo tedioso se automatiza solo). nodo = el del plan de carrera que regala (si lo hay)
PW.HITOS = [
  { id: 'castor', despidos: 3, nodo: 'auto', bono: { autoEstanteria: 1 }, nombre: 'Castor en plantilla', txt: 'El castor vuelca la estantería solo' },
  { id: 'carta', despidos: 6, nodo: 'autodespido', bono: {}, nombre: 'Carta de despido firmada', txt: 'El equipo se despide solo al llegar al nivel que elijas' },
  { id: 'veterano', despidos: 10, bono: { sindicatoMax: 1 }, nombre: 'Veterano del sindicato', txt: 'Cabe un paquete más en la taquilla' },
];
// los méritos: los trae el paquete del sindicato, uno al azar cada vez; cada uno suma su bono por su rareza, sin tope, y no se pierden nunca
PW.MERITOS = [
  { id: 'puntual', nombre: 'Llega puntual', bono: { dano: 0.01 }, txt: '+1 % de lectura' },
  { id: 'cafe', nombre: 'Hace el café para todos', bono: { vel: 0.01 }, txt: '+1 % de velocidad' },
  { id: 'cliente', nombre: 'Cliente satisfecho', bono: { precio: 0.01 }, txt: '+1 % de precio de venta' },
  { id: 'curso', nombre: 'Curso de formación', bono: { xp: 0.01 }, txt: '+1 % de experiencia' },
  { id: 'castor', nombre: 'Amigo del castor', bono: { estanteria: 0.01 }, txt: '+1 % de fuerza del castor' },
  { id: 'atasco', nombre: 'Atascador del mes', bono: { trit: 0.01 }, txt: '+1 % de atasco a la Trituradora' },
  { id: 'antiguedad', nombre: 'Antigüedad', bono: { indemn: 0.01 }, txt: '+1 % de Indemnización' },
  { id: 'atajo', nombre: 'Se sabe los atajos', bono: { entrada: 0.005 }, txt: '−0,5 % de archivadores para encontrar la entrada' },
];

// el plan de carrera (el árbol de habilidades): cada nodo cuesta puntos y algunos piden otro antes
PW.CARRERA = [
  { id: 'auto', nombre: 'Castor en plantilla', coste: 1, pide: null, bono: { autoEstanteria: 1 }, txt: 'El castor vuelca la estantería solo' },
  { id: 'sello', nombre: 'Ojo para lo confidencial', coste: 1, pide: null, bono: { confidencial: 0.05 }, txt: '+5 % de sello confidencial' },
  { id: 'secreto', nombre: 'Alto secreto', coste: 2, pide: 'sello', bono: { altoSecreto: 0.10 }, txt: 'Un 10 % de los confidenciales son alto secreto (x9)' },
  { id: 'jefe', nombre: 'Olfato de despacho', coste: 1, pide: null, bono: { jefe: 0.03 }, txt: '+3 % de archivo del jefe' },
  { id: 'ceo', nombre: 'La llave del CEO', coste: 2, pide: 'jefe', bono: { ceo: 0.15 }, txt: 'Un 15 % de los archivos del jefe pasan a archivo del CEO (x10)' },
  { id: 'tope', nombre: 'Horas de formación', coste: 2, pide: null, bono: { topeDocumento: 10 }, txt: '+10 niveles de tope en las mejoras de documento' },
  { id: 'equipo', nombre: 'Trabajo en equipo', coste: 2, pide: null, bono: { trab: 0.5 }, txt: '+50 % de lectura de los trabajadores' },
  { id: 'correo', nombre: 'Bandeja de entrada', coste: 1, pide: null, bono: { correosDobles: 1 }, txt: 'Los correos del CEO dan el doble' },
  { id: 'cofres', nombre: 'Inventario', coste: 1, pide: null, bono: { medidor: 0.5 }, txt: 'Los cofres se llenan un 50 % más rápido' },
  { id: 'extra', nombre: 'Convenio colectivo', coste: 2, pide: 'cofres', bono: { horasExtra: 0.15 }, txt: '+15 % de horas extra' },
  { id: 'triple', nombre: 'Clasificación creativa', coste: 2, pide: null, bono: { x3: 0.05 }, txt: 'Un 5 % de clasificado triple' },
  { id: 'autodespido', nombre: 'Carta de despido firmada', coste: 2, pide: 'auto', bono: {}, txt: 'El equipo se despide solo al llegar al nivel que elijas' },
  { id: 'fotocopiadora', nombre: 'La fotocopiadora', coste: 2, pide: null, bono: {}, txt: 'Elige un tipo de documento: sus archivadores dan el doble' },
  { id: 'dron', nombre: 'Dron de reparto', coste: 2, pide: 'equipo', bono: { drones: 1 }, txt: 'Un dron rebusca en la fila de arriba del pasillo' },
  { id: 'enlace', nombre: 'Enlace sindical', coste: 1, pide: null, bono: { sindicatoCada: 150 }, txt: 'El paquete del sindicato llega 2,5 minutos antes' },
  { id: 'delegado', nombre: 'Delegado sindical', coste: 3, pide: 'enlace', bono: { sindicatoCada: 150 }, txt: 'Y otros 2,5 minutos antes (cada 5 minutos)' },
  { id: 'afiliados', nombre: 'Más afiliados', coste: 1, pide: null, bono: { sindicatoMax: 3 }, txt: 'Se guardan 3 paquetes más' },
  { id: 'comite', nombre: 'Comité de empresa', coste: 3, pide: 'afiliados', bono: { sindicatoMax: 3 }, txt: 'Y otros 3 más (hasta 10)' },
  { id: 'cuota', nombre: 'Cuota sindical', coste: 2, pide: null, bono: { grapasPaquete: 1 }, txt: '+1 grapa de oro en cada paquete' },
  { id: 'cartero', nombre: 'Cartero de confianza', coste: 2, pide: 'correo', bono: { correoFrecuencia: 0.25 }, txt: 'Los correos del CEO llegan un 25 % más a menudo' },
  { id: 'caja', nombre: 'Caja de resistencia', coste: 4, pide: 'cuota', bono: { grapasPaquete: 2 }, txt: '+2 grapas de oro más en cada paquete' },
  { id: 'abogado', nombre: 'Abogado laboralista', coste: 3, pide: 'extra', bono: { indemn: 0.25 }, txt: '+25 % de Indemnización' },
];

// los objetos de los cofres: se guardan y se usan cuando quieres; duran AJ.cofre.duracion segundos (el silbato es al momento)
PW.OBJETOS = [
  { id: 'cafe', nombre: 'Café doble', bono: { vel: 1 }, txt: 'x2 de velocidad durante un minuto' },
  { id: 'pizza', nombre: 'Pizza de reunión', bono: { botin: 1 }, txt: 'x2 de documentos durante un minuto' },
  { id: 'bocadillo', nombre: 'Bocadillo de la madre del streamer', bono: { xp: 1 }, txt: 'x2 de experiencia durante un minuto' },
  { id: 'silbato', nombre: 'Silbato del castor', bono: {}, txt: 'El castor vuelca la estantería al momento' },
];

// las cartas de recomendación: tras cada Despido se ofrecen AJ.cartas.ofrece al azar y se elige una para el turno que empieza
// (lo que hace cada una, en dominio/cartas.js; las cifras, en AJ.cartas)
PW.CARTAS = [
  { id: 'termo', nombre: 'Un termo lleno', txt: 'Café doble durante 10 minutos' },
  { id: 'temporal', nombre: 'Un dron prestado', txt: 'Un dron más en el equipo durante este turno' },
  { id: 'ascensor', nombre: 'La llave del ascensor', txt: 'Bajas 10 plantas de golpe' },
  { id: 'guantes', nombre: 'Guantes de segunda mano', txt: '+5 niveles de guantes' },
  { id: 'adelanto', nombre: 'Un adelanto de la nómina', txt: 'Oro en el bolsillo, más cuanto más atascada esté la Trituradora' },
  { id: 'lacre', nombre: 'Un sello de lacre', txt: '+10 % de sello confidencial durante este turno' },
];
// las mejoras de pago (ADR 125): para siempre, guardadas en la cuenta y sin azar. Cifras, claves y productos en PW.AJ.mejoras; los textos
// llevan {p} (lo que se acorta la espera) y {n} (los huecos de la taquilla), que pone la pantalla con PW.panelesPago.cifras()
PW.MEJORAS_PAGO = [
  { id: 'turno', nombre: 'Turno rápido', txt: 'El paquete del sindicato llega un {p} antes, también con los talentos del plan al máximo.' },
  { id: 'taquilla', nombre: 'Taquilla XL', txt: '{n} paquetes más en la taquilla: aguanta mucho más rato fuera sin perder ninguno.' },
  { id: 'pack', nombre: 'Las dos mejoras', txt: 'Turno rápido y Taquilla XL juntas, más baratas.' },
];
// lo que enseña la cuenta de core al elegir entre la partida de este aparato y la de la nube (adaptadores/nube.js): [qué, de dónde]
PW.RESUMEN_NUBE = [
  { nombre: 'Nivel de la Trituradora', de: s => s.c && s.c.trituradora && s.c.trituradora.nivel },
  { nombre: 'Despidos', de: s => s.c && s.c.despidos },
  { nombre: 'Indemnización', de: s => s.c && s.c.indemnizacion },
  { nombre: 'Planta más honda', de: s => s.c && s.c.plantaMax },
];

;
// Fans Of Paperwork · RETOS: los datos de las misiones diarias, semanales y logros, para el sistema común de retos ligeros de core (RETOSL,
// core/js/sistema/retos-ligero.js). Cada uno: id, txt (lo que pide), goal (cuántas veces), ev (el aviso que lo cuenta: lo dan los casos de
// uso, aplicacion/casos.js) y r (el premio, en Indemnización). Los logros se miden contra el total de toda la vida.
'use strict';
PW.DIARIAS = [
  { id: 'd-archivadores', txt: 'Vacía 500 archivadores', goal: 500, ev: 'archivadores', r: 4 },
  { id: 'd-toques', txt: 'Rebusca tú en 100 archivadores', goal: 100, ev: 'toques', r: 3 },
  { id: 'd-estanteria', txt: 'Haz que el castor vuelque la estantería 10 veces', goal: 10, ev: 'estanterias', r: 3 },
  { id: 'd-correos', txt: 'Abre 5 correos del CEO', goal: 5, ev: 'correos', r: 4 },
  { id: 'd-cofres', txt: 'Abre 3 cofres', goal: 3, ev: 'cofres', r: 3 },
  { id: 'd-mejoras', txt: 'Compra 25 mejoras', goal: 25, ev: 'mejoras', r: 3 },
  { id: 'd-urgentes', txt: 'Entrega algo urgente a tiempo 3 veces', goal: 3, ev: 'urgentes', r: 4 },
  { id: 'd-pedidos', txt: 'Cumple un pedido del CEO', goal: 1, ev: 'pedidos', r: 4 },
  { id: 'd-ataque', txt: 'Intenta atascar la Trituradora', goal: 1, ev: 'atascos', r: 3 },
];
PW.SEMANALES = [
  { id: 's-archivadores', txt: 'Vacía 10.000 archivadores', goal: 10000, ev: 'archivadores', r: 25 },
  { id: 's-despidos', txt: 'Despídete 5 veces', goal: 5, ev: 'despidos', r: 30 },
  { id: 's-correos', txt: 'Abre 40 correos del CEO', goal: 40, ev: 'correos', r: 25 },
  { id: 's-sindicato', txt: 'Abre 10 paquetes del sindicato', goal: 10, ev: 'sindicatos', r: 25 },
];
PW.LOGROS = [
  { id: 'l-primer', txt: 'Vacía tu primer archivador', goal: 1, ev: 'archivadores', r: 2 },
  { id: 'l-mil', txt: 'Vacía 1.000 archivadores', goal: 1000, ev: 'archivadores', r: 5 },
  { id: 'l-cienmil', txt: 'Vacía 100.000 archivadores', goal: 100000, ev: 'archivadores', r: 40 },
  { id: 'l-p10', txt: 'Llega a la planta 10', goal: 10, ev: 'planta', r: 3 },
  { id: 'l-p30', txt: 'Llega a la planta 30', goal: 30, ev: 'planta', r: 8 },
  { id: 'l-p50', txt: 'Llega a la planta 50', goal: 50, ev: 'planta', r: 20 },
  { id: 'l-p80', txt: 'Llega a la planta 80', goal: 80, ev: 'planta', r: 60 },
  { id: 'l-n20', txt: 'Llega al nivel 20', goal: 20, ev: 'nivel', r: 4 },
  { id: 'l-n50', txt: 'Llega al nivel 50', goal: 50, ev: 'nivel', r: 30 },
  { id: 'l-trit1', txt: 'Atasca un nivel de la Trituradora', goal: 1, ev: 'trituradora', r: 10 },
  { id: 'l-trit5', txt: 'Atasca cinco niveles de la Trituradora', goal: 5, ev: 'trituradora', r: 40 },
  { id: 'l-trit10', txt: 'Atasca la Trituradora del todo', goal: 10, ev: 'trituradora', r: 200 },
  { id: 'l-despido', txt: 'Que te despidan por primera vez', goal: 1, ev: 'despidos', r: 5 },
  { id: 'l-cartas', txt: 'Elige 10 cartas de recomendación', goal: 10, ev: 'cartas', r: 10 },
  { id: 'l-pedidos', txt: 'Cumple 25 pedidos del CEO', goal: 25, ev: 'pedidos', r: 20 },
  { id: 'l-despido25', txt: 'Que te despidan 25 veces', goal: 25, ev: 'despidos', r: 40 },
  { id: 'l-estanteria', txt: 'Vuelca 100 estanterías', goal: 100, ev: 'estanterias', r: 10 },
  { id: 'l-correos', txt: 'Abre 100 correos del CEO', goal: 100, ev: 'correos', r: 15 },
  { id: 'l-cofres', txt: 'Abre 50 cofres', goal: 50, ev: 'cofres', r: 15 },
  { id: 'l-especialidad', txt: 'Sube 10 rangos de especialidad', goal: 10, ev: 'especialidad', r: 15 },
  { id: 'l-recuerdos', txt: 'Compra 20 Recuerdos', goal: 20, ev: 'recuerdos', r: 15 },
  { id: 'l-carrera', txt: 'Completa 6 nodos del plan de carrera', goal: 6, ev: 'carrera', r: 20 },
];

;
// Fans Of Paperwork · dominio · CURVAS: las fórmulas del juego, funciones puras de números (sin estado). Vida de los documentos, qué
// documentos salen en cada planta, costes que crecen, experiencia por nivel, Indemnización y la Trituradora. Las cifras, en PW.AJ.
'use strict';
PW.curvas = (() => {
  const AJ = PW.AJ;
  const NM = () => PW.DOCUMENTOS.length;
  // coste de pasar del nivel n al n+1 de algo que crece base · factor^n
  const coste = (c, n) => Math.ceil(c.base * Math.pow(c.factor, n));
  // la esperanza de un multiplicador que sale con probabilidad p: p · multi + (1 − p)
  const esperanza = (p, multi) => Math.min(1, Math.max(0, p)) * multi + (1 - Math.min(1, Math.max(0, p)));

  // los dos documentos de la planta p (desde 1) y el reparto del segundo: [a, b, parteDeB]
  function documentosDe(p) {
    const P = AJ.planta, par = Math.floor((p - 1) / P.plantasPorPar);
    const a = Math.min(NM() - 2, par);
    const paso = par > NM() - 2 ? P.plantasPorPar - 1 : (p - 1) % P.plantasPorPar;
    return [a, a + 1, 0.15 + 0.2 * paso];
  }
  const zonaDe = p => Math.min(PW.ZONAS.length - 1, Math.floor((p - 1) / AJ.planta.plantasPorZona));
  // las plantas pasada la última zona siguen sin fin, cada una más dura
  const sinFin = p => Math.pow(AJ.planta.extraSinFin, Math.max(0, p - AJ.planta.plantasPorZona * PW.ZONAS.length));
  const vidaDocumento = (i, p) => AJ.documento.vida0 * Math.pow(AJ.documento.vidaBase, i) * sinFin(p);
  const valorExpediente = i => AJ.documento.valor0 * Math.pow(AJ.documento.valorBase, i);
  const receta = i => AJ.documento.receta0 + Math.floor(i / 2);   // documentos por expediente
  // lectura base del líder con las gafas en el nivel b: triangular
  const danoBase = b => ((b + 1) * (b + 2)) / 2;
  const xpParaSubir = n => Math.ceil(AJ.xp.base * Math.pow(AJ.xp.factor, n - 1));
  const topeNivel = nivelTrituradora => AJ.xp.topeBase + AJ.xp.topePorNivelTrituradora * nivelTrituradora;
  // lo que paga el Despido según el nivel: nada en el nivel 1 y crece exponencial desde ahí (no hay nivel mínimo: se puede en cuanto da algo)
  function indemnizacion(nivel) {
    const D = AJ.despido;
    return Math.max(0, Math.floor(D.base * (Math.pow(D.factor, nivel - D.desde) - Math.pow(D.factor, 1 - D.desde)) + 1e-9));
  }
  const capacidadTrituradora = n => Math.round(AJ.trituradora.capacidad0 * Math.pow(AJ.trituradora.capacidadBase, n));
  const tragaderasTrituradora = n => Math.round(AJ.trituradora.tragaderas0 * Math.pow(AJ.trituradora.tragaderasBase, n));
  // la dureza del papel del documento i en la planta p: lo que resta a cada vistazo (los primeros tipos no tienen)
  const dureza = (i, p = 1) => (i >= AJ.dureza.desde ? AJ.dureza.base0 * Math.pow(AJ.dureza.base, i - AJ.dureza.desde) * sinFin(p) : 0);
  // lo que queda de un vistazo de d tras la dureza: nunca menos de AJ.dureza.minimo de d
  const trasDureza = (d, du) => Math.max(d * AJ.dureza.minimo, d - du);
  // la zona a la que pertenece el documento i (los documentos se reparten a partes iguales entre las zonas)
  const zonaDeDocumento = i => Math.min(PW.ZONAS.length - 1, Math.floor(i / Math.ceil(NM() / PW.ZONAS.length)));
  // archivadores que pide la planta p para encontrar la entrada a la siguiente (sin bonos)
  const entrada = p => Math.ceil(AJ.entrada.base * (1 + AJ.entrada.porPlanta * (p - 1)));
  // el rango del especialidad de un documento según los archivadores vaciados de ese documento (0 a 3)
  const rangoEspecialidad = vaciados => AJ.especialidad.umbrales.filter(u => vaciados >= u).length;

  return { entrada, coste, esperanza, documentosDe, zonaDe, vidaDocumento, valorExpediente, receta, danoBase, xpParaSubir, topeNivel, indemnizacion,
    capacidadTrituradora, tragaderasTrituradora, rangoEspecialidad,
    dureza, trasDureza, zonaDeDocumento };
})();

;
// Fans Of Paperwork · dominio · DESBLOQUEOS: el juego se abre poco a poco. Cada cosa de PW.DESBLOQUEOS (datos.js) tiene el nivel de la
// Trituradora que hay que haber atascado para tenerla; como la Trituradora es de la carrera, lo abierto no se pierde con el Despido.
// Quien pregunta es cada regla (sellos, cofres, sindicato, pedidos, auditoría, Despido, plan) y la pantalla, para no enseñar lo cerrado.
'use strict';
PW.desbloqueos = (() => {
  const nivelDe = e => e.c.trituradora.nivel;
  const de = id => PW.DESBLOQUEOS.find(d => d.id === id);
  // ¿está ya abierto? (lo que no está en la lista está abierto desde el principio)
  const tiene = (e, id) => { const d = de(id); return !d || nivelDe(e) >= d.nivel; };
  // todo lo abierto ahora, como { id: true }: viaja en los bonos (B.abierto) para las reglas que ya los reciben
  const abiertos = e => Object.fromEntries(PW.DESBLOQUEOS.map(d => [d.id, nivelDe(e) >= d.nivel]));
  // lo que abre atascar justo el nivel n, y lo siguiente que queda por abrir (o null)
  const alAtascar = n => PW.DESBLOQUEOS.filter(d => d.nivel === n);
  const siguiente = e => PW.DESBLOQUEOS.filter(d => d.nivel > nivelDe(e)).sort((a, b) => a.nivel - b.nivel)[0] || null;
  return { tiene, abiertos, alAtascar, siguiente };
})();

;
// Fans Of Paperwork · dominio · HITOS: al acumular Despidos se regala lo tedioso (PW.HITOS en datos.js): el castor que vuelca solo, la carta
// de despido firmada y un hueco más en la taquilla del sindicato. Un hito que regala un nodo del plan cuenta como si ese nodo estuviera comprado.
'use strict';
PW.hitos = (() => {
  const logrado = (e, h) => e.c.despidos >= h.despidos;
  // los hitos ya logrados
  const logrados = e => PW.HITOS.filter(h => logrado(e, h));
  // ¿se tiene el nodo del plan id, comprado o regalado por un hito?
  const tieneNodo = (e, id) => !!e.c.plan[id] || PW.HITOS.some(h => h.nodo === id && logrado(e, h));
  // el siguiente hito por lograr (o null)
  const siguiente = e => PW.HITOS.find(h => !logrado(e, h)) || null;
  return { logrados, tieneNodo, siguiente };
})();

;
// Fans Of Paperwork · dominio · MEJORAS DE PAGO: las dos mejoras que se compran con euros y son para siempre (ADR 125), sin azar.
// No viven en la partida (que se borra con cada versión) sino en la cuenta: el servidor las guarda como claves de reclamos y el adaptador
// se las pasa al juego. Aquí solo se traduce la lista de claves a un valor congelado y se dice qué hace cada una con el paquete del sindicato.
//   · Turno rápido: la espera del paquete se multiplica por AJ.mejoras.turno.factor, también por debajo del mínimo de los talentos.
//   · Taquilla XL: AJ.mejoras.taquilla.huecos paquetes más guardados en la taquilla.
//   · El pack da las dos.
'use strict';
PW.mejoras = (() => {
  const M = () => PW.AJ.mejoras;
  const NINGUNA = Object.freeze({ turno: false, taquilla: false });
  // las claves del servidor (o de una compra de prueba) → { turno, taquilla }. Lo que no se entiende se ignora
  function de(claves) {
    const l = Array.isArray(claves) ? claves : [], pack = l.includes(M().pack.clave);
    return Object.freeze({ turno: pack || l.includes(M().turno.clave), taquilla: pack || l.includes(M().taquilla.clave) });
  }
  // la espera y la taquilla del sindicato con las mejoras puestas (m puede faltar: sin mejoras)
  const espera = (m, cada) => (m && m.turno ? Math.round(cada * M().turno.factor) : cada);
  const taquilla = (m, max) => max + (m && m.taquilla ? M().taquilla.huecos : 0);
  // lo que se ofrece ahora: cada mejora que falta y el pack solo si faltan las dos (comprar el pack teniendo una sería pagar dos veces)
  function ofertas(m) {
    const t = !(m && m.turno), q = !(m && m.taquilla);
    return [t && 'turno', q && 'taquilla', t && q && 'pack'].filter(Boolean);
  }
  return { NINGUNA, de, espera, taquilla, ofertas };
})();

;
// Fans Of Paperwork · dominio · BONOS: junta en un solo objeto todo lo que mejora al jugador (útiles, mejoras de documento, facciones
// liberadas, Recuerdos, méritos, plan de carrera y objetos en uso) y lo convierte en las cifras que usa el resto: lectura, vistazos por segundo,
// dureza que quitan los guantes y las herramientas, probabilidades y multiplicadores. Cada fuente suma sus bonos por clave; las claves se
// suman entre fuentes (+10 % y +15 % = +25 %).
'use strict';
PW.bonos = (() => {
  const AJ = PW.AJ, C = PW.curvas;
  const suma = (acc, bono, veces) => { for (const k in bono) acc[k] = (acc[k] || 0) + bono[k] * veces; };

  // e = estado de la partida (ver dominio/partida.js): { r: recorrido, c: carrera }
  function fuentes(e) {
    const acc = {};
    PW.DOCUMENTOS.forEach((m, i) => suma(acc, m.bono, e.r.mejorasDoc[i] || 0));
    PW.FACCIONES.slice(0, liberadas(e)).forEach(f => suma(acc, f.bono, 1));
    PW.RECUERDOS.forEach(r => suma(acc, r.bono, e.c.recuerdos[r.id] || 0));
    PW.CARRERA.forEach(n => { if (PW.hitos.tieneNodo(e, n.id)) suma(acc, n.bono, 1); });   // comprado o regalado por un hito
    PW.hitos.logrados(e).forEach(h => { if (!h.nodo) suma(acc, h.bono, 1); });
    PW.MERITOS.forEach(m => suma(acc, m.bono, e.c.meritos[m.id] || 0));
    PW.TIENDA.forEach(t => suma(acc, t.bono, e.c.tienda[t.id] || 0));
    PW.OBJETOS.forEach(o => { if ((e.r.activos[o.id] || 0) > 0) suma(acc, o.bono, 1); });
    suma(acc, e.r.bonoCarta, 1);   // lo que dé la carta de recomendación de este turno
    return acc;
  }
  const liberadas = e => Math.min(PW.FACCIONES.length, 1 + e.c.trituradora.nivel);

  // lo que sale de los útiles y las herramientas del recorrido
  function deUtiles(r, b) {
    const U = r.utiles, AU = AJ.utiles;
    return {
      dano: C.danoBase(U.gafas) * (1 + b('dano')),
      vistazosSeg: AJ.lider.vistazosSeg * (1 + U.cafe * AU.cafe.paso + b('vel')),
      carrito: U.carrito * AU.carrito.paso,
      guantes: Math.pow(AU.guantes.paso, U.guantes),                               // por cuánto se multiplica toda dureza
      herramientas: r.herramientas.map(n => Math.pow(AJ.herramienta.paso, n)),     // y la de los documentos de cada zona
      mojado: Math.min(1, AJ.mojado.parte + U.fundas * AU.fundas.paso),            // a cuánto se vende el papel mojado de la última zona
    };
  }
  // las cifras finales a partir de las fuentes
  function calcula(e) {
    const f = fuentes(e), b = k => f[k] || 0;   // b(k): lo que suman las fuentes en k (0 si nada)
    return {
      ...deUtiles(e.r, b),
      entrada: Math.max(AJ.entrada.minimo, 1 - b('entrada')),   // por cuánto se multiplica lo que pide cada planta para encontrar su entrada
      confidencial: AJ.sellos.confidencial + b('confidencial'),
      altoSecreto: b('altoSecreto'),
      x2: AJ.clasificado.x2 + b('x2'),
      x3: AJ.clasificado.x3 + b('x3'),
      precio: 1 + b('precio'),
      coste: Math.max(0.3, 1 - b('coste')),
      xp: (1 + b('xp')),
      estanteria: AJ.estanteria.multi * (1 + b('estanteria')),
      recargaEstanteria: AJ.estanteria.recarga,
      autoEstanteria: b('autoEstanteria') > 0,
      jefe: AJ.especiales.jefe + b('jefe'),
      ceo: AJ.especiales.ceo + b('ceo'),
      repleto: AJ.especiales.repleto + b('repleto'),
      botin: 1 + b('botin'),
      indemn: 1 + b('indemn'),
      trit: 1 + b('trit'),
      espera: Math.max(0.3, 1 - b('espera')),
      abierto: PW.desbloqueos.abiertos(e),
      trabajadores: liberadas(e) - 1,
      drones: b('drones') + (e.r.temporales || 0),
      trab: AJ.trabajador.parteDelLider * (1 + b('trab')),
      correos: b('correosDobles') ? 2 : 1,
      correoFrec: 1 + b('correoFrecuencia'),
      medidor: 1 + b('medidor'),
      horasExtra: AJ.horasExtra.parte + b('horasExtra'),
      topeDocumento: AJ.mejoraDocumento.max + b('topeDocumento'),
      sindicatoCada: PW.mejoras.espera(e.m, Math.max(AJ.sindicato.cadaMin, AJ.sindicato.cada - b('sindicatoCada'))),   // e.m: las mejoras de pago
      sindicatoMax: PW.mejoras.taquilla(e.m, AJ.sindicato.guardaMax + b('sindicatoMax')),
      grapasPaquete: b('grapasPaquete'),
      precioZona: PW.ZONAS.map((z, i) => 1 + b('precioZona' + i)),   // los monumentos de la tienda
    };
  }
  // la dureza que le queda al documento m (en la planta p) con los guantes y la herramienta de su zona
  const dureza = (B, m, p = 1) => C.dureza(m, p) * B.guantes * B.herramientas[C.zonaDeDocumento(m)];

  // por cuánto se multiplica el precio de venta del documento m: el de la última zona está mojado
  // cuántos documentos sueltos de m hacen un expediente (la receta, con lo que la abarate el manual)
  const recetaDe = (B, m) => Math.max(1, Math.round(C.receta(m) * B.coste));
  const precioDe = (B, m) => { const z = C.zonaDeDocumento(m); return B.precio * B.precioZona[z] * (z === PW.ZONAS.length - 1 ? B.mojado : 1); };

  return { calcula, liberadas, dureza, precioDe, recetaDe };
})();

;
// Fans Of Paperwork · dominio · PLANTA: una planta del archivo, un pasillo de columnas × filas archivadores. Se crea con su número, el azar que
// le pasan (una función que da números de 0 a 1) y los bonos; cada archivador guarda un tipo de documento y tiene su vida (las hojas por mirar). Rebuscar quita vida; un archivador a
// cero se vacía y suelta sus documentos. La planta está limpia al vaciar la parte AJ.planta.limpia de sus archivadores.
'use strict';
PW.planta = (() => {
  const AJ = PW.AJ, C = PW.curvas;
  const total = () => AJ.planta.columnas * AJ.planta.filas;

  // las plantas especiales se encadenan: solo una planta jefe puede pasar a arcoíris (B.ceo es la parte de las jefes)
  function especialDe(azar, B) {
    if (azar() >= B.jefe) return 'normal';
    return azar() < B.ceo ? 'ceo' : 'jefe';
  }
  // especialidad: { indice de documento: vaciados de toda la vida }; su rango baja la vida del archivador
  function archivadorDe(n, azar, especialidad) {
    const [a, b, parteB] = C.documentosDe(n);
    const m = azar() < parteB ? b : a;
    const rango = C.rangoEspecialidad(especialidad[m] || 0);
    const vida = Math.max(1, Math.round(C.vidaDocumento(m, n) * AJ.especialidad.vida[rango]));
    return { m, vida, max: vida };
  }
  // la auditoría de IAhorro: precinta unos cuantos archivadores distintos y pone la cuenta atrás (p.auditoria = segundos que quedan)
  function precinta(p, azar) {
    for (const i of PW.saca(p.archivadores.map((a, k) => k), AJ.auditoria.precintos, azar)) p.archivadores[i].precinto = true;
    p.auditoria = AJ.auditoria.plazo;
  }
  // se acaba el plazo: IAhorro se lleva los archivadores precintados que queden (cuentan como vaciados, sin dar nada). Devuelve cuántos
  function requisa(p) {
    let n = 0;
    for (const a of p.archivadores) if (a.precinto && a.vida > 0) { a.vida = 0; p.vaciados++; n++; }
    for (const a of p.archivadores) a.precinto = false;
    p.auditoria = 0;
    return n;
  }
  // nueva = la primera vez que el equipo pisa esta planta en el turno (solo entonces puede traer auditoría)
  function crea(n, azar, B, especialidad, nueva = true, sorteo = true) {
    const archivadores = [];
    for (let i = 0; i < total(); i++) archivadores.push(archivadorDe(n, azar, especialidad));
    const p = { n, archivadores, vaciados: 0, especial: sorteo ? especialDe(azar, B) : 'normal' };
    if (nueva && B.abierto.encargos && n % AJ.auditoria.cada === 0) precinta(p, azar);
    return p;
  }
  const objetivo = () => Math.ceil(total() * AJ.planta.limpia);
  const limpia = p => p.vaciados >= objetivo();
  // el primer archivador lleno (el que pica el líder), o -1
  const primerLleno = p => p.archivadores.findIndex(b => b && b.vida > 0);
  const llenos = p => p.archivadores.reduce((acc, b, i) => (b && b.vida > 0 ? acc.concat(i) : acc), []);

  // rebusca en el archivador i con d de lectura. Resultado: PW.ok({ vacio, m }) o PW.error('sin-archivador')
  function rebusca(p, i, d) {
    const b = p.archivadores[i];
    if (!b || b.vida <= 0) return PW.error('sin-archivador', { i });
    b.vida = Math.max(0, b.vida - d);
    if (b.vida > 0) return PW.ok({ vacio: false, m: b.m, i });
    p.vaciados++;
    return b.precinto ? PW.ok({ vacio: true, m: b.m, i, precinto: true }) : PW.ok({ vacio: true, m: b.m, i });
  }
  // multiplicador del botín de la planta
  const multiPlanta = p => (p.especial === 'ceo' ? AJ.especiales.ceoMulti : p.especial === 'jefe' ? AJ.especiales.jefeMulti : 1);

  return { requisa, crea, rebusca, limpia, primerLleno, llenos, objetivo, multiPlanta, total };
})();

;
// Fans Of Paperwork · dominio · PARTIDA: el estado entero y su forma guardada. Dos partes: el recorrido (r: lo que se pierde en el Despido)
// y la carrera (c: lo que se queda para siempre). Las fábricas devuelven PW.ok / PW.error; lo guardado se valida al cargarlo y lo que
// falte se rellena con el valor de una partida nueva. Mientras sea prototipo, una partida de otra versión del juego no se carga: empieza de cero.
'use strict';
PW.partida = (() => {
  const NM = () => PW.DOCUMENTOS.length;
  const ceros = () => new Array(NM()).fill(0);
  const entero = n => Number.isFinite(n) && n >= 0;

  function recorridoNuevo(c, azar) {
    const r = { planta: null, sueltos: ceros(), expedientes: ceros(), oro: 0, nivel: 1, xp: 0, utiles: { gafas: 0, cafe: 0, carrito: 0, guantes: 0, fundas: 0 }, temporales: 0, bonoCarta: {}, pedido: null,
      herramientas: PW.ZONAS.map(() => 0), caducados: 0, urgentes: [], equipo: PW.equipo.nuevo(),
      mejorasDoc: ceros(), restoVenta: ceros(), estanteria: 0, medidor: 0, objetos: {}, activos: {}, venta: 0.5, tiempo: 0, plantaMax: 1, buscados: 0, vaciados: 0 };
    r.planta = PW.planta.crea(1, azar, PW.bonos.calcula({ r, c }), c.especialidad);
    return r;
  }
  function carreraNueva() {
    return { trituradora: { nivel: 0, atasco: 0, espera: 0, intento: 0, hambre: 0, multi: 0 },
      municion: { caducados: true, docs: PW.DOCUMENTOS.map((d, i) => i === 0) }, oferta: [], fotocopia: -1, sancion: 0, auto: true, recuerdos: {}, meritos: {}, rarezas: {}, sinRaro: 0, cofresFuera: 0, tienda: {}, grapas: 0, puntosComprados: 0, especialidad: ceros(), plan: {}, indemnizacion: 0,
      despidos: 0, autoDespido: 0, nivelMax: 1, plantaMax: 1, correo: { falta: 20, vuela: 0, x: 0, racha: 0, desde: 1e9 }, expediente: null, anuncios: null, sindicato: { guardados: 0, falta: PW.AJ.sindicato.cada },
      totales: { archivadores: 0, oro: 0, estanterias: 0, correos: 0, cofres: 0 }, tiempoTotal: 0 };
  }
  function nueva(azar) {
    const c = carreraNueva();
    return { v: PW.AJ.version, r: recorridoNuevo(c, azar), c };
  }
  // rellena lo que falte con lo de una partida nueva, sin tocar lo que ya hay
  // (y alarga las listas por documento si el juego tiene documentos nuevos)
  function rellena(guardado, base) {
    for (const k in base) {
      const b = base[k], g = guardado[k], objeto = b && typeof b === 'object';
      if (g === undefined || (g === null && objeto)) guardado[k] = b;
      else if (Array.isArray(b) && Array.isArray(g)) while (g.length < b.length) g.push(b[g.length]);
      else if (objeto && !Array.isArray(b) && g && typeof g === 'object') rellena(g, b);
    }
    return guardado;
  }
  function valida(e) {
    const r = e.r, c = e.c;
    if (!Array.isArray(r.sueltos) || r.sueltos.length !== NM() || !r.sueltos.every(entero)) return 'documentos';
    if (!Array.isArray(r.expedientes) || !r.expedientes.every(entero)) return 'expedientes';
    if (!entero(r.oro) || !(r.nivel >= 1)) return 'recorrido';
    if (!r.planta || !Array.isArray(r.planta.archivadores)) return 'planta';
    if (!entero(c.trituradora.nivel) || !entero(c.indemnizacion)) return 'carrera';
    return '';
  }
  // Resultado: la partida guardada, o 'partida-invalida' con el campo que falla
  function desdeJson(j, azar) {
    if (!j || typeof j !== 'object' || !j.r || !j.c) return PW.error('partida-invalida', { campo: 'raiz' });
    // mientras sea prototipo, cada versión nueva empieza de cero (Arkioner, 15-11-2026): no se migra nada
    if (j.v !== PW.AJ.version) return PW.error('partida-invalida', { campo: 'version' });
    const e = JSON.parse(JSON.stringify(j));
    rellena(e, nueva(azar));
    const mal = valida(e);
    return mal ? PW.error('partida-invalida', { campo: mal }) : PW.ok(e);
  }
  // lo que se guarda: todo menos e.m, las mejoras de pago, que son de la cuenta y no de la partida (ADR 125)
  const aJson = e => { const { m, ...resto } = e; return JSON.parse(JSON.stringify(resto)); };

  return { nueva, desdeJson, aJson, recorridoNuevo };
})();

;
// Fans Of Paperwork · dominio · REBUSCAR: lo que pasa al echar un vistazo a un archivador y al vaciarlo. La dureza del papel resta a cada
// vistazo (menos con guantes y con la herramienta de la zona). Un archivador vacío suelta sus documentos (más en el archivo del jefe o del
// CEO y en los repletos) con el sello que le toque (dominio/sellos.js); al clasificarlos pasan a expedientes y una parte se vende por oro.
// Además da experiencia, cuenta para la especialidad del documento y llena el medidor de cofres. Al limpiar la planta se baja a la siguiente.
// Cada función recibe e (la partida), B (PW.bonos.calcula(e)), el azar (función 0 a 1) y una lista de sucesos donde apunta lo que pasa.
'use strict';
PW.rebuscar = (() => {
  const AJ = PW.AJ, C = PW.curvas;

  function botinDe(e, B, m, azar) {
    const rango = C.rangoEspecialidad(e.c.especialidad[m] || 0);
    const repleto = azar() < B.repleto ? AJ.especiales.repletoMulti : 1;
    const copia = e.c.fotocopia === m && e.c.plan.fotocopiadora ? AJ.fotocopia.multi : 1;
    return Math.max(1, Math.round(PW.planta.multiPlanta(e.r.planta) * repleto * copia * B.botin * AJ.especialidad.premio[rango]));
  }
  // clasificar: los documentos sueltos de m que llegan a una receta pasan a expedientes; una parte (r.venta) se vende al momento
  function clasifica(e, B, m, azar, sucesos) {
    const r = e.r, receta = PW.bonos.recetaDe(B, m);
    const lotes = Math.floor(r.sueltos[m] / receta);
    if (!lotes) return;
    r.sueltos[m] -= lotes * receta;
    const t = azar(), multi = t < B.x3 ? 3 : t < B.x3 + B.x2 ? 2 : 1;
    // lo que toca vender se va sumando con decimales (restoVenta): al 50 %, de cada dos expedientes sueltos se vende uno, no ninguno
    const hechos = lotes * multi, aVender = r.restoVenta[m] + hechos * r.venta, vendidos = Math.min(hechos, Math.floor(aVender + 1e-9));
    r.restoVenta[m] = aVender - vendidos;
    const oro = Math.round(vendidos * C.valorExpediente(m) * PW.bonos.precioDe(B, m));
    r.expedientes[m] += hechos - vendidos;
    r.oro += oro;
    e.c.totales.oro += oro;
    if (multi > 1) sucesos.push({ t: 'clasificado', m, multi });
  }
  function ganaXp(e, B, m, sucesos) {
    const r = e.r, tope = C.topeNivel(e.c.trituradora.nivel);
    r.xp += (m + 1) * B.xp;
    while (r.nivel < tope && r.xp >= C.xpParaSubir(r.nivel)) {
      r.xp -= C.xpParaSubir(r.nivel);
      r.nivel++;
      e.c.nivelMax = Math.max(e.c.nivelMax, r.nivel);
      sucesos.push({ t: 'nivel', n: r.nivel });
    }
    if (r.nivel >= tope) r.xp = Math.min(r.xp, C.xpParaSubir(r.nivel));
  }
  function llenaMedidor(e, B, sucesos) {
    const r = e.r;
    if (!B.abierto.cofres) return;
    r.medidor += B.medidor;
    if (r.medidor < AJ.cofre.medidor) return;
    r.medidor -= AJ.cofre.medidor;
    PW.extras.guardaCofre(e);
    sucesos.push({ t: 'cofre' });
  }
  function subeEspecialidad(e, m, sucesos) {
    const antes = C.rangoEspecialidad(e.c.especialidad[m] || 0);
    e.c.especialidad[m] = (e.c.especialidad[m] || 0) + 1;
    if (C.rangoEspecialidad(e.c.especialidad[m]) > antes) sucesos.push({ t: 'especialidad', m, rango: antes + 1 });
  }
  // precinto: el archivador estaba precintado por la auditoría y se ha vaciado a tiempo
  function vacia(e, B, m, i, azar, sucesos, precinto) {
    const sello = PW.sellos.tira(B, azar), n = botinDe(e, B, m, azar) * PW.sellos.multi(sello) * (precinto ? AJ.auditoria.multi : 1);
    e.r.vaciados++;
    e.c.totales.archivadores++;
    subeEspecialidad(e, m, sucesos);
    sucesos.push({ t: 'vacio', i, m, n, sello });
    if (!PW.sellos.guarda(e, m, n, sello)) { e.r.sueltos[m] += n; clasifica(e, B, m, azar, sucesos); }
    ganaXp(e, B, m, sucesos);
    llenaMedidor(e, B, sucesos);
    PW.encargos.cuenta(e, B, sucesos);
  }
  // pone al equipo en la planta n (nueva: la primera vez que se pisa en este turno, que es cuando puede haber auditoría)
  // sorteo: si la planta puede salir especial (no al ir a ella a mano: las flechas no son una tirada gratis)
  function ponPlanta(e, B, n, azar, sucesos, sorteo = true) {
    const r = e.r, nueva = n > r.plantaMax;
    r.planta = PW.planta.crea(n, azar, B, e.c.especialidad, nueva, sorteo);
    if (nueva) r.buscados = 0;   // lo buscado es de la planta más honda del turno: se conserva al volver a ella o al rellenarla
    r.plantaMax = Math.max(r.plantaMax, n);
    e.c.plantaMax = Math.max(e.c.plantaMax, n);
    sucesos.push({ t: 'planta', n, especial: r.planta.especial, zona: C.zonaDe(n), nueva });
  }
  const bajaPlanta = (e, B, azar, sucesos) => ponPlanta(e, B, e.r.planta.n + 1, azar, sucesos);
  // archivadores que pide la planta en la que se está para encontrar la entrada a la siguiente
  const pide = (e, B) => Math.max(1, Math.ceil(C.entrada(e.r.planta.n) * B.entrada));
  // la siguiente planta está abierta: ya se pisó en este turno, o ya se ha encontrado su entrada
  const abierta = (e, B) => e.r.plantaMax > e.r.planta.n || e.r.buscados >= pide(e, B);
  // k archivadores vaciados (por el equipo o por la requisa) cuentan para encontrar la entrada de la planta más honda.
  // Devuelve true si con ellos se acaba de encontrar
  function busca(e, B, k = 1) {
    if (e.r.planta.n !== e.r.plantaMax) return false;
    const antes = abierta(e, B);
    e.r.buscados += k;
    return !antes && abierta(e, B);
  }
  // la planta está vacía del todo: con la entrada encontrada y el modo auto se baja; si no, se vuelve a llenar para seguir rebuscando
  // en ella. Devuelve true si se ha bajado
  function alLimpiar(e, B, azar, sucesos) {
    if (e.c.auto && abierta(e, B)) { bajaPlanta(e, B, azar, sucesos); return true; }
    ponPlanta(e, B, e.r.planta.n, azar, sucesos);
    return false;
  }
  // el jugador lleva al equipo a otra planta: una ya pisada en este turno, o la siguiente si ya tiene su entrada (de una auditoría en
  // marcha no se escapa). Resultado: PW.ok(n), 'atascando', 'auditoria', 'sin-entrada' o 'no-disponible'
  function irA(e, B, n, azar, sucesos) {
    if (PW.trituradora.atascando(e)) return PW.error('atascando');
    if (e.r.planta.auditoria > 0) return PW.error('auditoria');
    const siguiente = n === e.r.planta.n + 1;
    if (siguiente && !abierta(e, B)) return PW.error('sin-entrada', { faltan: pide(e, B) - e.r.buscados });
    if (!(Number.isInteger(n) && n >= 1 && (n <= e.r.plantaMax || siguiente)) || n === e.r.planta.n) return PW.error('no-disponible', { n });
    ponPlanta(e, B, n, azar, sucesos, siguiente && n > e.r.plantaMax);
    return PW.ok(n);
  }
  // el modo auto: bajar al vaciar la planta si ya tiene la entrada (true) o quedarse en ella; sin `si`, lo cambia. Resultado: PW.ok(si)
  function fijaAuto(e, si = !e.c.auto) {
    e.c.auto = !!si;
    return PW.ok(e.c.auto);
  }
  // lo que de verdad lee un vistazo de d de base en el archivador i, tras la dureza de su papel (0 si no hay archivador)
  function lee(e, B, i, d) {
    const a = e.r.planta.archivadores[i];
    return a && a.vida > 0 ? C.trasDureza(d, PW.bonos.dureza(B, a.m, e.r.planta.n)) : 0;
  }
  // rebusca en el archivador i con d de base (sinDureza: el vistazo no nota el papel). Devuelve true si el archivador se vacía
  function rebusca(e, B, i, d, azar, sucesos, sinDureza = false) {
    const res = PW.planta.rebusca(e.r.planta, i, sinDureza ? d : lee(e, B, i, d));
    if (!res.ok || !res.valor.vacio) return false;
    vacia(e, B, res.valor.m, i, azar, sucesos, res.valor.precinto);
    const n = e.r.planta.n, encontrada = busca(e, B);
    const bajo = PW.planta.limpia(e.r.planta) && alLimpiar(e, B, azar, sucesos);
    if (encontrada && !bajo) sucesos.push({ t: 'entrada', n: n + 1, auto: e.c.auto });   // si ya se ha bajado, basta el cartel de la planta
    return true;
  }
  // un vistazo del líder (o de un toque) al archivador i; y, con suerte de carrito, también al de al lado
  function vistazo(e, B, i, base, azar, sucesos) {
    const planta = e.r.planta, d = lee(e, B, i, base);
    sucesos.push({ t: 'vistazo', i, d, duro: d < base * 0.5 });
    const vecino = (i + 1) % PW.AJ.planta.columnas ? i + 1 : i - 1;   // el de la derecha; al final de la fila, el de la izquierda
    const conCarrito = azar() < B.carrito && vecino < planta.archivadores.length && planta.archivadores[vecino] && planta.archivadores[vecino].vida > 0;
    rebusca(e, B, i, base, azar, sucesos);
    if (conCarrito && planta === e.r.planta) rebusca(e, B, vecino, base, azar, sucesos);
  }

  return { rebusca, vistazo, clasifica, lee, bajaPlanta, ponPlanta, alLimpiar, irA, fijaAuto, pide, abierta, busca };
})();

;
// Fans Of Paperwork · dominio · SELLOS: el sello que trae un archivador al vaciarlo. Confidencial multiplica sus documentos (y alto secreto,
// más todavía); urgente los aparta en un montón con cuenta atrás: si se entrega a tiempo paga AJ.sellos.urgenteMulti veces su precio, y si
// no, pasa a ser papel normal; caducado no vale para clasificar ni vender: va al montón de caducados, que solo sirve para atascar la Trituradora.
'use strict';
PW.sellos = (() => {
  const S = PW.AJ.sellos, C = PW.curvas;

  // qué sello sale: 'secreto', 'confidencial', 'urgente', 'caducado' o 'normal'
  function tira(B, azar) {
    const t = azar();
    if (!B.abierto.sellos) return 'normal';   // (la tirada se gasta igual: el azar no cambia de orden al abrirlos)
    if (t < B.confidencial) return azar() < B.altoSecreto ? 'secreto' : 'confidencial';
    if (t < B.confidencial + S.urgente) return 'urgente';
    return t < B.confidencial + S.urgente + S.caducado ? 'caducado' : 'normal';
  }
  const multi = sello => (sello === 'secreto' ? S.confidencialMulti * S.secretoMulti : sello === 'confidencial' ? S.confidencialMulti : 1);
  // aparta los documentos que no van a clasificarse ahora. Devuelve true si los ha guardado (caducados o urgentes con sitio)
  function guarda(e, m, n, sello) {
    if (sello === 'caducado') { e.r.caducados += n; return true; }
    if (sello !== 'urgente' || e.r.urgentes.length >= S.urgentesMax) return false;
    e.r.urgentes.push({ m, n, falta: S.urgenteDura });
    return true;
  }
  // lo que paga entregar ahora un montón urgente
  const pagaUrgente = (B, u) => Math.max(1, Math.round((u.n / PW.bonos.recetaDe(B, u.m)) * C.valorExpediente(u.m) * PW.bonos.precioDe(B, u.m) * S.urgenteMulti));
  // entrega todos los urgentes pendientes. Resultado: PW.ok({ oro, montones }) o 'sin-urgentes'
  function entrega(e, B) {
    const r = e.r;
    if (!r.urgentes.length) return PW.error('sin-urgentes');
    const oro = r.urgentes.reduce((s, u) => s + pagaUrgente(B, u), 0), montones = r.urgentes.length;
    r.urgentes = [];
    r.oro += oro;
    e.c.totales.oro += oro;
    return PW.ok({ oro, montones });
  }
  // corre la cuenta atrás: el urgente que no se entrega a tiempo pasa a papel normal y se clasifica
  function avanza(e, B, dt, azar, sucesos) {
    const r = e.r, tarde = [];
    for (const u of r.urgentes) { u.falta -= dt; if (u.falta <= 0) tarde.push(u); }
    if (!tarde.length) return;
    r.urgentes = r.urgentes.filter(u => u.falta > 0);
    for (const u of tarde) {
      r.sueltos[u.m] += u.n;
      PW.rebuscar.clasifica(e, B, u.m, azar, sucesos);
      sucesos.push({ t: 'urgente-tarde', m: u.m });
    }
  }
  return { tira, multi, guarda, pagaUrgente, entrega, avanza };
})();

;
// Fans Of Paperwork · dominio · EQUIPO: quién rebusca dónde. El líder trabaja el archivador que le señale el jugador (o el primero lleno) y
// cada trabajador (los líderes de las facciones liberadas) se pone en su propio archivador y lo trabaja a la vez, hasta vaciarlo; entonces
// busca otro libre. El jugador puede mandar a un trabajador a otro archivador. Cada trabajador tiene su manía (AJ.manias): no leen igual.
// Los drones (plan de carrera o carta de recomendación) son trabajadores sin manía que solo llegan a la fila de arriba.
// El estado va en r.equipo: { objetivo (del líder, o -1), puestos: { k: { i, acum } } } con k = el índice de su facción en PW.FACCIONES
// (los drones, de DRON en adelante).
'use strict';
PW.equipo = (() => {
  const AJ = PW.AJ, M = AJ.manias, C = PW.curvas;
  const DRON = 100;   // el número del primer dron
  const nuevo = () => ({ objetivo: -1, puestos: {} });
  const esDron = k => k >= DRON;
  // quién trabaja ahora: los líderes liberados y los drones
  function plantilla(B) {
    const lista = [];
    for (let k = 1; k <= B.trabajadores; k++) lista.push(k);
    for (let d = 0; d < B.drones; d++) lista.push(DRON + d);
    return lista;
  }
  const lleno = (p, i) => !!(p.archivadores[i] && p.archivadores[i].vida > 0);
  const puesto = (e, k) => e.r.equipo.puestos[k] || (e.r.equipo.puestos[k] = { i: -1, acum: 0 });

  // la manía de cada facción: lo que cambia en su vistazo. Devuelve { lee (multiplica su lectura), B (otros bonos), sinDureza, vecino }
  const MANIAS = {
    streamers: e => ({ lee: e.r.tiempo - (e.r.ultimoToque === undefined ? -1e9 : e.r.ultimoToque) <= M.directoSeg ? M.directo : 1 }),
    nomuertos: (e, B, azar) => (azar() < M.renacer ? { B: { ...B, botin: B.botin * 2 } } : {}),
    heroes: (e, B) => ({ B: { ...B, xp: B.xp * M.heroe } }),
    ciber: () => ({ sinDureza: true }),
    memes: (e, B, azar) => ({ lee: azar() * M.rngMax }),
    olvidados: e => ({ lee: C.zonaDe(e.r.planta.n) >= PW.ZONAS.length - 1 ? M.nostalgia : 1 }),
    pop: () => ({ vecino: true }),
    microblizz: (e, B) => ({ B: { ...B, confidencial: B.confidencial + M.becarioSello } }),
  };
  const VELOCIDAD = { gamer: M.apm, microblizz: M.becarioVel };
  const fac = k => (esDron(k) ? 'dron' : PW.FACCIONES[k].fac);
  const velocidad = k => AJ.trabajador.vistazosSeg * (VELOCIDAD[fac(k)] || 1);

  // el archivador del líder: el señalado si sigue lleno; si no, el primero lleno (-1 si no queda)
  function delLider(e) {
    const p = e.r.planta, o = e.r.equipo.objetivo;
    return lleno(p, o) ? o : PW.planta.primerLleno(p);
  }
  // los archivadores que ya tiene alguien (el del líder y los de los demás trabajadores)
  function ocupados(e, menos) {
    const set = new Set([delLider(e)]);
    for (const k in e.r.equipo.puestos) if (+k !== menos) set.add(e.r.equipo.puestos[k].i);
    return set;
  }
  // el archivador del trabajador k: el suyo si sigue lleno; si no, el último libre (empiezan por el fondo, el líder por delante)
  function delTrabajador(e, k) {
    const p = e.r.planta, pu = puesto(e, k);
    if (lleno(p, pu.i)) return pu.i;
    const alcanza = esDron(k) ? i => i < AJ.planta.columnas : () => true;   // el dron solo llega a la fila de arriba
    const llenos = PW.planta.llenos(p).filter(alcanza), cogidos = ocupados(e, k), libres = llenos.filter(i => !cogidos.has(i));
    const elige = libres.length ? libres : llenos;
    pu.i = elige.length ? elige[elige.length - 1] : -1;
    return pu.i;
  }
  // un vistazo del trabajador k a su archivador, con su manía
  function vistazo(e, B, k, azar, sucesos) {
    const i = delTrabajador(e, k);
    if (i < 0) return;
    const m = MANIAS[fac(k)] ? MANIAS[fac(k)](e, B, azar) : {};
    const Bk = m.B || B, d = B.dano * B.trab * (m.lee === undefined ? 1 : m.lee), planta = e.r.planta;
    sucesos.push({ t: 'trabaja', i, quien: k });
    PW.rebuscar.rebusca(e, Bk, i, d, azar, sucesos, !!m.sinDureza);
    const al = (i + 1) % AJ.planta.columnas ? i + 1 : i - 1;
    if (m.vecino && planta === e.r.planta && lleno(planta, al)) PW.rebuscar.rebusca(e, Bk, al, d, azar, sucesos);
  }
  // todos los trabajadores avanzan dt segundos, cada uno a su ritmo
  function trabajan(e, B, dt, azar, sucesos) {
    for (const k of plantilla(B)) {
      const pu = puesto(e, k);
      pu.acum += dt * velocidad(k);
      while (pu.acum >= 1) { pu.acum -= 1; vistazo(e, B, k, azar, sucesos); }
    }
  }
  // el jugador señala un archivador al líder. Resultado: PW.ok(i) o 'sin-archivador'
  function apunta(e, i) {
    if (!lleno(e.r.planta, i)) return PW.error('sin-archivador', { i });
    e.r.equipo.objetivo = i;
    return PW.ok(i);
  }
  // el jugador manda al trabajador k al archivador i. Resultado: PW.ok(i), 'desconocido' (no hay ese trabajador), 'sin-archivador' o
  // 'no-alcanza' (un dron fuera de la fila de arriba)
  function manda(e, B, k, i) {
    if (!plantilla(B).includes(k)) return PW.error('desconocido', { k });
    if (!lleno(e.r.planta, i)) return PW.error('sin-archivador', { i });
    if (esDron(k) && i >= AJ.planta.columnas) return PW.error('no-alcanza', { i });
    puesto(e, k).i = i;
    return PW.ok(i);
  }
  // dónde está cada uno ahora, para pintarlo: [{ k, i }] (k = 0 el líder)
  function sitios(e, B) {
    const lista = [{ k: 0, i: delLider(e) }];
    // solo se mira: quien aún no tiene archivador (lo elige el motor al trabajar) no sale
    for (const k of plantilla(B)) { const pu = e.r.equipo.puestos[k]; lista.push({ k, i: pu && lleno(e.r.planta, pu.i) ? pu.i : -1 }); }
    return lista;
  }
  return { nuevo, delLider, delTrabajador, trabajan, apunta, manda, sitios, velocidad, plantilla, esDron, DRON };
})();

;
// Fans Of Paperwork · dominio · ENCARGOS: lo que llega con prisa. El pedido del CEO (un correo puede traer uno: vaciar tantos archivadores
// antes de que acabe el plazo; cumplirlo paga oro y un cofre, fallarlo quita una parte de la próxima Indemnización) y la auditoría de
// IAhorro (cada AJ.auditoria.cada plantas precinta unos archivadores con cuenta atrás: vaciados a tiempo dan más; los que queden se los lleva).
// El pedido va en r.pedido ({ n, hechos, falta } o null); la sanción acumulada, en c.sancion; la auditoría, en la planta (dominio/planta.js).
'use strict';
PW.encargos = (() => {
  const AJ = PW.AJ, P = AJ.pedido;

  // el CEO pide: tantos archivadores como el equipo vacía en el plazo, y un poco más
  function abre(e) {
    const n = Math.max(P.minimo, Math.round((e.r.ritmoVacio || 0) * P.plazo * P.apuro));
    e.r.pedido = { n, hechos: 0, falta: P.plazo };
    return e.r.pedido;
  }
  // un archivador vaciado cuenta para el pedido; al completarlo paga
  function cuenta(e, B, sucesos) {
    const p = e.r.pedido;
    if (!p) return;
    p.hechos++;
    if (p.hechos < p.n) return;
    const oro = PW.extras.premioOro(e, P.premioSegundos) * B.correos;
    e.r.pedido = null;
    e.r.oro += oro;
    PW.extras.guardaCofre(e);
    sucesos.push({ t: 'pedido-ok', oro });
  }
  function avanzaPedido(e, dt, sucesos) {
    const p = e.r.pedido;
    if (!p) return;
    p.falta -= dt;
    if (p.falta > 0) return;
    e.r.pedido = null;
    e.c.sancion = Math.min(P.sancionMax, e.c.sancion + P.sancion);
    sucesos.push({ t: 'pedido-mal', sancion: e.c.sancion });
  }
  function avanzaAuditoria(e, B, dt, azar, sucesos) {
    const p = e.r.planta;
    if (!(p.auditoria > 0)) return;
    p.auditoria -= dt;
    if (p.auditoria > 0) return;
    const n = PW.planta.requisa(p);
    if (n) sucesos.push({ t: 'requisa', n });
    PW.rebuscar.busca(e, B, n);   // lo que se lleva IAhorro también cuenta para dar con la entrada
    if (PW.planta.limpia(p)) PW.rebuscar.alLimpiar(e, B, azar, sucesos);
  }
  // el ritmo de archivadores vaciados por segundo, suavizado (con él se mide el pedido)
  function mideRitmo(e, antes, dt) { e.r.ritmoVacio = PW.suaviza(e.r.ritmoVacio, e.c.totales.archivadores - antes, dt); }
  // mientras se atasca la Trituradora nadie rebusca: los plazos se paran
  function avanza(e, B, dt, azar, sucesos) {
    if (PW.trituradora.atascando(e)) return;
    avanzaPedido(e, dt, sucesos);
    avanzaAuditoria(e, B, dt, azar, sucesos);
  }
  return { abre, cuenta, avanza, mideRitmo };
})();

;
// Fans Of Paperwork · dominio · CARTAS DE RECOMENDACIÓN: tras cada Despido, el antiguo jefe ofrece AJ.cartas.ofrece cartas al azar y el
// jugador elige una ventaja para el turno que empieza (c.oferta guarda las que hay; se puede elegir cuando se quiera, hasta el Despido
// siguiente, que trae otras). Qué cartas hay: PW.CARTAS (datos.js).
'use strict';
PW.cartas = (() => {
  const K = PW.AJ.cartas;
  // lo que hace cada carta sobre el turno en curso
  const EFECTO = {
    termo: e => { e.r.activos.cafe = (e.r.activos.cafe || 0) + K.termo; },
    temporal: e => { e.r.temporales = (e.r.temporales || 0) + 1; },
    ascensor: (e, B, azar, sucesos) => {
      const n = e.r.planta.n + K.planta;
      PW.rebuscar.ponPlanta(e, B, n, azar, sucesos);
    },
    guantes: e => { e.r.utiles.guantes = Math.min(PW.AJ.utiles.guantes.max, e.r.utiles.guantes + K.guantes); },
    adelanto: e => { e.r.oro += K.oro * (1 + e.c.trituradora.nivel); },
    lacre: e => { e.r.bonoCarta.confidencial = (e.r.bonoCarta.confidencial || 0) + K.lacre; },
  };
  // saca la oferta de un Despido: unas cuantas cartas distintas
  function ofrece(e, azar) {
    e.c.oferta = PW.saca(PW.CARTAS.map(c => c.id), K.ofrece, azar);
  }
  // elegir una de las ofrecidas. Resultado: PW.ok(id), 'sin-oferta' o 'desconocido'
  function elige(e, B, id, azar, sucesos = []) {
    if (!e.c.oferta.length) return PW.error('sin-oferta');
    if (!e.c.oferta.includes(id) || !EFECTO[id]) return PW.error('desconocido', { id });
    EFECTO[id](e, B, azar, sucesos);
    e.c.oferta = [];
    return PW.ok(id);
  }
  return { ofrece, elige };
})();

;
// Fans Of Paperwork · dominio · COMPRAS: lo que se compra y con qué. Los útiles del líder y la herramienta de cada zona con oro; la mejora de cada documento con expedientes
// de ese documento (aparece al haberlo visto); los Recuerdos con Indemnización; los nodos del plan de carrera con puntos. Cada compra
// devuelve PW.ok(nivel nuevo) o un error con nombre: 'sin-saldo', 'al-maximo', 'no-disponible', 'falta-requisito', 'desconocido'.
'use strict';
PW.compras = (() => {
  const AJ = PW.AJ, C = PW.curvas;
  const paga = (saldo, precio) => (saldo >= precio ? PW.ok(saldo - precio) : PW.error('sin-saldo', { falta: precio - saldo }));

  function precioUtil(e, cual) {
    const c = AJ.utiles[cual];
    return c ? C.coste(c, e.r.utiles[cual]) : NaN;
  }
  // la zona más honda de la que ya han salido documentos en este turno (los de una zona asoman unas plantas antes de llegar a ella)
  const zonaVista = e => C.zonaDeDocumento(C.documentosDe(e.r.plantaMax)[1]);
  // la herramienta de la zona z (quitagrapas, cúter, abrecartas): se puede comprar en cuanto sale un documento de su zona
  const vistaZona = (e, z) => zonaVista(e) >= z;
  const precioHerramienta = (e, z) => C.coste(AJ.herramienta, e.r.herramientas[z]) * Math.pow(AJ.herramienta.porZona, z);
  function compraHerramienta(e, z) {
    if (!(Number.isInteger(z) && z >= 0 && z < PW.ZONAS.length)) return PW.error('desconocido', { z });
    if (!vistaZona(e, z)) return PW.error('no-disponible');
    if (e.r.herramientas[z] >= AJ.herramienta.max) return PW.error('al-maximo');
    const pago = paga(e.r.oro, precioHerramienta(e, z));
    if (!pago.ok) return pago;
    e.r.oro = pago.valor;
    return PW.ok(++e.r.herramientas[z]);
  }
  // un útil propio de una zona (las fundas) no sale hasta llegar a ella
  function vistoUtil(e, cual) {
    const u = PW.UTILES.find(x => x.id === cual);
    if (!u || (u.abre && !PW.desbloqueos.tiene(e, u.abre))) return false;
    if (u.duro && C.documentosDe(e.r.plantaMax)[1] < AJ.dureza.desde) return false;
    return u.zona === undefined || zonaVista(e) >= u.zona;
  }
  function compraUtil(e, cual) {
    const c = AJ.utiles[cual];
    if (!c) return PW.error('desconocido', { cual });
    if (!vistoUtil(e, cual)) return PW.error('no-disponible');
    if (e.r.utiles[cual] >= c.max) return PW.error('al-maximo');
    const pago = paga(e.r.oro, precioUtil(e, cual));
    if (!pago.ok) return pago;
    e.r.oro = pago.valor;
    return PW.ok(++e.r.utiles[cual]);
  }
  // un documento está disponible cuando ya se ha llegado a una planta donde sale
  const vistoDocumento = (e, m) => C.documentosDe(e.r.plantaMax)[1] >= m;
  const precioDocumento = (e, m) => C.coste(AJ.mejoraDocumento, e.r.mejorasDoc[m]);
  function compraDocumento(e, m) {
    if (!(m >= 0 && m < PW.DOCUMENTOS.length)) return PW.error('desconocido', { m });
    if (!vistoDocumento(e, m)) return PW.error('no-disponible');
    if (e.r.mejorasDoc[m] >= PW.bonos.calcula(e).topeDocumento) return PW.error('al-maximo');
    const pago = paga(e.r.expedientes[m], precioDocumento(e, m));
    if (!pago.ok) return pago;
    e.r.expedientes[m] = pago.valor;
    return PW.ok(++e.r.mejorasDoc[m]);
  }
  const precioRecuerdo = (e, id) => C.coste(AJ.recuerdo, e.c.recuerdos[id] || 0);
  function compraRecuerdo(e, id) {
    if (!PW.RECUERDOS.some(r => r.id === id)) return PW.error('desconocido', { id });
    if ((e.c.recuerdos[id] || 0) >= AJ.recuerdo.max) return PW.error('al-maximo');
    const pago = paga(e.c.indemnizacion, precioRecuerdo(e, id));
    if (!pago.ok) return pago;
    e.c.indemnizacion = pago.valor;
    e.c.recuerdos[id] = (e.c.recuerdos[id] || 0) + 1;
    return PW.ok(e.c.recuerdos[id]);
  }
  // puntos del plan de carrera: uno por nivel atascado de la Trituradora, uno cada AJ.carreraPuntos.cadaNiveles del nivel más alto
  // y los comprados con grapas de oro (dominio/meritos.js)
  function puntos(e) {
    const P = AJ.carreraPuntos;
    const ganados = e.c.trituradora.nivel * P.porNivelTrituradora + Math.floor(e.c.nivelMax / P.cadaNiveles) + e.c.puntosComprados;
    const gastados = PW.CARRERA.reduce((s, n) => s + (e.c.plan[n.id] ? n.coste : 0), 0);
    return ganados - gastados;
  }
  function compraCarrera(e, id) {
    const n = PW.CARRERA.find(x => x.id === id);
    if (!n) return PW.error('desconocido', { id });
    if (!PW.desbloqueos.tiene(e, 'plan')) return PW.error('no-disponible');
    if (PW.hitos.tieneNodo(e, id)) return PW.error('al-maximo');   // comprado, o ya regalado por un hito
    if (n.pide && !PW.hitos.tieneNodo(e, n.pide)) return PW.error('falta-requisito', { pide: n.pide });
    if (puntos(e) < n.coste) return PW.error('sin-saldo', { falta: n.coste - puntos(e) });
    e.c.plan[id] = true;
    return PW.ok(1);
  }
  // la fotocopiadora (nodo del plan): el tipo de documento que da el doble; -1 la apaga. Solo documentos a los que ya se llegó alguna vez
  function fijaFotocopia(e, m) {
    if (!e.c.plan.fotocopiadora) return PW.error('falta-requisito', { pide: 'fotocopiadora' });
    if (m !== -1 && !(Number.isInteger(m) && m >= 0 && m < PW.DOCUMENTOS.length)) return PW.error('desconocido', { m });
    if (m !== -1 && C.documentosDe(e.c.plantaMax)[1] < m) return PW.error('no-disponible');
    e.c.fotocopia = m;
    return PW.ok(m);
  }
  // qué parte de los expedientes se vende sola al clasificar (0 a 1, en cuartos)
  function fijaVenta(e, parte) {
    if (![0, 0.25, 0.5, 0.75, 1].includes(parte)) return PW.error('desconocido', { parte });
    e.r.venta = parte;
    return PW.ok(parte);
  }

  // el nivel al que el equipo se despide solo (nodo 'autodespido' del plan de carrera); 0 lo apaga
  function fijaAutoDespido(e, nivel) {
    if (!PW.hitos.tieneNodo(e, 'autodespido')) return PW.error('falta-requisito', { pide: 'autodespido' });
    if (!(nivel === 0 || (Number.isInteger(nivel) && nivel >= 2))) return PW.error('desconocido', { nivel });
    e.c.autoDespido = nivel;
    return PW.ok(nivel);
  }

  return { vistoUtil, fijaFotocopia, fijaAutoDespido, precioUtil, compraUtil, vistaZona, precioHerramienta, compraHerramienta, vistoDocumento, precioDocumento, compraDocumento, precioRecuerdo, compraRecuerdo, puntos, compraCarrera, fijaVenta };
})();

;
// Fans Of Paperwork · dominio · TRITURADORA: el muro del juego. No se rompe: se atasca. Cada intento dura AJ.trituradora.intento segundos, en
// los que el equipo le echa documentos; entre uno y otro hay que esperar AJ.trituradora.espera (menos con Recuerdos). El atasco se acumula
// entre intentos; sus tragaderas se restan a cada vistazo (menos con guantes). Mientras dura el intento come munición (c.municion: los
// caducados y los expedientes de los documentos que elija el jugador), siempre la mejor primero: cuanto mejor es el bocado, más atasca; sin
// munición apenas se nota. Al llenar su capacidad se atasca un nivel: sube el tope de nivel, se libera una facción y da un punto de carrera.
'use strict';
PW.trituradora = (() => {
  const AJ = PW.AJ, C = PW.curvas, A = AJ.trituradora;
  const T = e => e.c.trituradora;
  const acabada = e => T(e).nivel >= A.niveles;
  const capacidad = e => C.capacidadTrituradora(T(e).nivel);
  const tragaderas = (e, B) => C.tragaderasTrituradora(T(e).nivel) * B.guantes;
  const atascando = e => T(e).intento > 0;
  const lista = e => !acabada(e) && !atascando(e) && T(e).espera <= 0;
  // lo que vale un bocado de cada munición
  const multiDoc = i => 1 + A.porDocumento * (i + 1);

  // la munición que hay, de mejor a peor: [{ i (documento, o -1 los caducados), hay, multi }]
  function municion(e) {
    const M = e.c.municion, lista = [];
    for (let i = PW.DOCUMENTOS.length - 1; i >= 0; i--) if (M.docs[i] && e.r.expedientes[i] >= 1) lista.push({ i, hay: Math.floor(e.r.expedientes[i]), multi: multiDoc(i) });
    if (M.caducados && e.r.caducados >= 1) lista.push({ i: -1, hay: Math.floor(e.r.caducados), multi: A.caducado });
    return lista.sort((a, b) => b.multi - a.multi);
  }
  // la máquina se come un bocado: el mejor que haya (y lo gasta). Devuelve lo que vale. Si el equipo no le hace nada (se lo traga todo),
  // no se gasta munición
  function come(e, B) {
    if (!B.abierto.sellos) return 1;   // hasta que se abre la munición, la máquina se atasca con lo que le echen
    const m = municion(e)[0];
    if (!m || atascoSeg(e, B) <= 0) return A.sinMunicion;
    if (m.i < 0) e.r.caducados--; else e.r.expedientes[m.i]--;
    return m.multi;
  }
  // empieza un intento. Resultado: PW.ok(segundos) o 'acabada' / 'atascando' / 'esperando' (con los segundos que faltan)
  function atasca(e, B) {
    if (acabada(e)) return PW.error('acabada');
    if (atascando(e)) return PW.error('atascando');
    if (T(e).espera > 0) return PW.error('esperando', { falta: T(e).espera });
    T(e).intento = A.intento;
    T(e).espera = A.espera * B.espera;
    T(e).hambre = 0;
    T(e).multi = come(e, B);
    return PW.ok(T(e).intento);
  }
  // atasco por segundo del equipo con un bocado que vale 1: el líder y los trabajadores, menos las tragaderas en cada vistazo
  function atascoSeg(e, B) {
    const traga = tragaderas(e, B);
    const lider = Math.max(0, B.dano * B.trit - traga) * B.vistazosSeg;
    const equipo = Math.max(0, B.dano * B.trab * B.trit - traga) * AJ.trabajador.vistazosSeg * B.trabajadores;
    return lider + equipo;
  }
  // lo que haría un intento entero con la munición de ahora (sin gastarla): { atasco, multi (el valor medio del bocado), bocados }
  function prevision(e, B) {
    const bocados = Math.ceil(A.bocadosSeg * A.intento);
    if (!B.abierto.sellos) return { atasco: atascoSeg(e, B) * A.intento, multi: 1, bocados };
    let falta = bocados, suma = 0;
    for (const m of municion(e)) { const usa = Math.min(falta, m.hay); suma += usa * m.multi; falta -= usa; }
    const multi = (suma + falta * A.sinMunicion) / bocados;
    return { atasco: atascoSeg(e, B) * A.intento * multi, multi, bocados };
  }
  function atascaNivel(e, sucesos) {
    const t = T(e);
    t.atasco = 0;
    t.nivel++;
    t.intento = 0;
    t.espera = 0;   // el siguiente nivel se puede intentar ya
    const oro = A.premioOro * t.nivel, libera = PW.FACCIONES[t.nivel];   // el último nivel ya no libera a nadie
    const grapas = PW.AJ.grapas.porNivel * t.nivel;   // jugar bien también da grapas de oro, no solo esperar paquetes
    e.r.oro += oro;
    e.c.grapas += grapas;
    sucesos.push({ t: 'trituradora', nivel: t.nivel, oro, grapas, faccion: libera ? libera.fac : null });
  }
  // avanza dt segundos: corre el intento en curso (y la espera, siempre)
  function avanza(e, B, dt, sucesos) {
    const t = T(e);
    t.espera = Math.max(0, t.espera - dt);
    if (!atascando(e)) return;
    const paso = Math.min(dt, t.intento);
    t.intento -= paso;
    t.atasco += atascoSeg(e, B) * paso * t.multi;
    t.hambre += A.bocadosSeg * paso;
    if (t.atasco >= capacidad(e)) return atascaNivel(e, sucesos);
    // el bocado siguiente solo se come si queda intento para aprovecharlo
    while (t.hambre >= 1) { t.hambre -= 1; if (t.intento > 0) t.multi = come(e, B); }
    if (t.intento <= 0) sucesos.push({ t: 'intento-fin', parte: t.atasco / capacidad(e) });
  }
  // el jugador empuja con el dedo durante el intento: un vistazo del líder contra la máquina, con el bocado que tenga en la boca.
  // Resultado: PW.ok(lo que atasca), 'esperando' (no hay intento en marcha) o 'sin-fuerza' (se lo traga todo: se ve, pero no cuenta)
  function empuja(e, B, sucesos) {
    if (!atascando(e)) return PW.error('esperando');
    const t = T(e), d = Math.max(0, B.dano * B.trit - tragaderas(e, B)) * t.multi;
    sucesos.push({ t: 'empujon', d });
    if (!(d > 0)) return PW.error('sin-fuerza');
    t.atasco += d;
    if (t.atasco >= capacidad(e)) atascaNivel(e, sucesos);
    return PW.ok(d);
  }
  // avanzar la espera sin atascar (horas extra)
  const pasaEspera = (e, dt) => { T(e).espera = Math.max(0, T(e).espera - dt); };
  // elegir qué se le echa: cual = 'caducados' o el índice de un documento. Resultado: PW.ok(si queda puesto) o 'desconocido'
  function fijaMunicion(e, cual, si) {
    const M = e.c.municion;
    if (cual === 'caducados') { M.caducados = !!si; return PW.ok(M.caducados); }
    if (!(Number.isInteger(cual) && cual >= 0 && cual < PW.DOCUMENTOS.length)) return PW.error('desconocido', { cual });
    M.docs[cual] = !!si;
    return PW.ok(M.docs[cual]);
  }

  return { empuja, atasca, avanza, atascoSeg, prevision, municion, multiDoc, capacidad, tragaderas, lista, atascando, acabada, pasaEspera, fijaMunicion };
})();

;
// Fans Of Paperwork · dominio · DESPIDO: el reinicio del recorrido. En cuanto el Despido dé algo de Indemnización, el CEO puede despedir a tu equipo:
// se pierde todo el recorrido (plantas, documentos, expedientes, oro, nivel y mejoras) y se cobra la Indemnización, que compra Recuerdos.
// La carrera (Trituradora, facciones, Recuerdos, especialidad, plan de carrera) se queda.
'use strict';
PW.despido = (() => {
  const AJ = PW.AJ, C = PW.curvas;
  // lo que cobraría ahora: la Indemnización de su nivel con sus bonos, menos la sanción de los pedidos del CEO fallados
  const cobraria = (e, B) => Math.floor(C.indemnizacion(e.r.nivel) * B.indemn * (1 - (e.c.sancion || 0)));
  // se puede con «Tu carrera» abierta (primer nivel de la Trituradora) y en cuanto cobraría al menos 1 (no hay un nivel fijo)
  const puede = (e, B) => PW.desbloqueos.tiene(e, 'carrera') && cobraria(e, B || PW.bonos.calcula(e)) >= 1;

  // Resultado: PW.ok(Indemnización cobrada) o 'sin-indemnizacion' (aún no cobraría nada)
  function despide(e, B, azar) {
    if (!puede(e, B)) return PW.error('sin-indemnizacion');
    const cobra = cobraria(e, B);
    e.c.indemnizacion += cobra;
    e.c.despidos++;
    const objetos = e.r.objetos;   // los objetos guardados en cofres no son del recorrido: se quedan
    const plantado = !!e.r.pedido;   // irse con un pedido del CEO a medias cuenta como fallarlo: la sanción pasa al Despido siguiente
    e.r = PW.partida.recorridoNuevo(e.c, azar);
    e.r.objetos = objetos;
    e.c.sancion = plantado ? AJ.pedido.sancion : 0;   // la sanción cobrada se paga una vez
    PW.cartas.ofrece(e, azar);
    return PW.ok(cobra);
  }
  return { despide, cobraria, puede };
})();

;
// Fans Of Paperwork · dominio · MÉRITOS y GRAPAS DE ORO: lo que trae el paquete del sindicato. Cada paquete da un mérito al azar (un bono
// de cuenta de +1 % a algo, sin tope: cuantos más, más fuerte) y unas pocas grapas de oro. Las grapas de oro son la moneda buena del juego:
// solo compran cosas sin azar (puntos del plan de carrera, a precio que sube), nunca un paquete ni nada al azar. Por ahora solo se ganan
// jugando. El azar entra como función.
'use strict';
PW.meritos = (() => {
  const AJ = PW.AJ;
  // un mérito al azar, todos igual de probables. Devuelve su id
  const tira = azar => PW.MERITOS[Math.min(PW.MERITOS.length - 1, Math.floor(azar() * PW.MERITOS.length))].id;
  // los puntos que se tienen del mérito id
  const nivel = (e, id) => e.c.meritos[id] || 0;
  const total = e => PW.MERITOS.reduce((s, m) => s + nivel(e, m.id), 0);
  // las grapas de oro que trae cada paquete
  const grapasPaquete = B => AJ.grapas.porPaquete + B.grapasPaquete;
  // la rareza de la tirada: con los méritos raros cerrados, siempre común; tras (garantía - 1) comunes seguidos, raro o mejor
  function tiraRareza(e, azar) {
    if (!PW.desbloqueos.tiene(e, 'rarezas')) return PW.RAREZAS[0];
    const lista = e.c.sinRaro >= AJ.meritosGarantia - 1 ? PW.RAREZAS.slice(1) : PW.RAREZAS;
    let r = azar() * lista.reduce((s, x) => s + x.peso, 0);
    return lista.find(x => (r -= x.peso) < 0) || lista[lista.length - 1];
  }
  // un paquete abierto: un mérito al azar con su rareza, y sus grapas. Lo que se tiene de cada mérito son puntos (un común suma 1,
  // un mítico 10) y su bono es puntos por su +1 %. Devuelve { merito, rareza, puntos, nivel, grapas }
  function abre(e, B, azar) {
    const id = tira(azar), rareza = tiraRareza(e, azar), grapas = grapasPaquete(B);
    e.c.meritos[id] = nivel(e, id) + rareza.vale;
    e.c.rarezas[rareza.id] = (e.c.rarezas[rareza.id] || 0) + 1;
    e.c.sinRaro = rareza.vale > 1 ? 0 : e.c.sinRaro + 1;
    e.c.grapas += grapas;
    return { merito: id, rareza: rareza.id, puntos: rareza.vale, nivel: e.c.meritos[id], grapas };
  }
  // lo que cuesta en grapas de oro el siguiente punto del plan de carrera (sube con cada uno comprado)
  const precioPunto = e => Math.ceil(AJ.grapas.punto0 * Math.pow(AJ.grapas.puntoFactor, e.c.puntosComprados));
  // comprar un punto del plan de carrera con grapas de oro. Resultado: PW.ok(puntos comprados), 'no-disponible' o 'sin-saldo'
  function compraPunto(e) {
    if (!PW.desbloqueos.tiene(e, 'plan')) return PW.error('no-disponible');
    const precio = precioPunto(e);
    if (e.c.grapas < precio) return PW.error('sin-saldo', { falta: precio - e.c.grapas });
    e.c.grapas -= precio;
    e.c.puntosComprados++;
    return PW.ok(e.c.puntosComprados);
  }
  return { tira, tiraRareza, nivel, total, grapasPaquete, abre, precioPunto, compraPunto };
})();

;
// Fans Of Paperwork · dominio · EXPEDIENTE DE LA SEMANA: un encargo largo para quien entra un rato cada día. Pide vaciar tantos archivadores
// como el equipo vacía en unas horas de juego a su ritmo de ahora; cumplirlo paga grapas de oro (más con cada nivel de la Trituradora) y un
// cofre. Su plazo corre también fuera (en horas extra), y al acabar el plazo, cumplido o no, empieza otro. Vive en la carrera
// (c.expediente: { n, base, falta, cumplido }): el Despido no lo borra. Se abre con su nivel de la Trituradora.
'use strict';
PW.expediente = (() => {
  const X = PW.AJ.expediente;
  // un expediente nuevo, medido con el ritmo de vaciar archivadores de ahora
  function nuevo(e) {
    const n = Math.max(X.minimo, Math.round((e.r.ritmoVacio || 0) * 3600 * X.horasJuego));
    e.c.expediente = { n, base: e.c.totales.archivadores, falta: X.duracion, cumplido: false };
    return e.c.expediente;
  }
  // cuántos archivadores lleva (sin pasar de lo pedido)
  const hechos = e => Math.min(e.c.expediente.n, e.c.totales.archivadores - e.c.expediente.base);
  const grapas = e => X.grapasNivel * Math.max(1, e.c.trituradora.nivel);
  // avanza dt segundos: el plazo corre; al cumplirlo paga una vez; al acabar el plazo empieza otro
  function avanza(e, B, dt, sucesos) {
    if (!B.abierto.expediente) return;
    const x = e.c.expediente || nuevo(e);
    x.falta -= dt;
    if (!x.cumplido && hechos(e) >= x.n) cobra(e, B, x, sucesos);
    if (x.falta > 0) return;
    if (!x.cumplido) sucesos.push({ t: 'expediente-fin' });
    nuevo(e);
  }
  function cobra(e, B, x, sucesos) {
    const g = grapas(e);
    x.cumplido = true;
    e.c.grapas += g;
    if (B.abierto.cofres) PW.extras.guardaCofre(e);
    sucesos.push({ t: 'expediente-ok', grapas: g });
  }
  return { nuevo, hechos, grapas, avanza };
})();

;
// Fans Of Paperwork · dominio · TIENDA DE GRAPAS DE ORO: lo que se compra con grapas de oro (PW.TIENDA en datos.js), siempre sin azar y para
// toda la carrera: mejoras del sindicato, de lectura y velocidad, el pasillo del despacho, drones y un monumento por zona. Se abre con su
// nivel de la Trituradora; un monumento pide haber pisado su zona alguna vez (la planta más honda de la carrera).
'use strict';
PW.tienda = (() => {
  const C = PW.curvas;
  const de = id => PW.TIENDA.find(t => t.id === id);
  const nivel = (e, id) => e.c.tienda[id] || 0;
  const precio = (e, id) => { const t = de(id); return Math.ceil(t.precio0 * Math.pow(t.factor, nivel(e, id))); };
  // la zona más honda pisada en toda la carrera
  const zonaPisada = e => C.zonaDeDocumento(C.documentosDe(e.c.plantaMax)[1]);
  const visible = (e, t) => t.zona === undefined || zonaPisada(e) >= t.zona;
  // lo que se enseña en la tienda ahora
  const lista = e => PW.TIENDA.filter(t => visible(e, t));
  // comprar un nivel. Resultado: PW.ok(nivel nuevo), 'no-disponible', 'desconocido', 'al-maximo' o 'sin-saldo'
  function compra(e, id) {
    const t = de(id);
    if (!PW.desbloqueos.tiene(e, 'tienda')) return PW.error('no-disponible');
    if (!t || !visible(e, t)) return PW.error('desconocido');
    if (nivel(e, id) >= t.max) return PW.error('al-maximo');
    const p = precio(e, id);
    if (e.c.grapas < p) return PW.error('sin-saldo', { falta: p - e.c.grapas });
    e.c.grapas -= p;
    e.c.tienda[id] = nivel(e, id) + 1;
    return PW.ok(e.c.tienda[id]);
  }
  return { nivel, precio, lista, compra };
})();

;
// Fans Of Paperwork · dominio · EXTRAS: lo que se carga con el tiempo y da premios aparte de rebuscar. La estantería que vuelca el castor, los cofres
// (el medidor da un cofre; un cofre da un objeto que se usa cuando quieras), los correos del CEO que cruzan la pantalla, el paquete del
// sindicato cada AJ.sindicato.cada segundos y las horas extra al volver. Los premios en oro se miden con el ritmo de oro del recorrido.
'use strict';
PW.extras = (() => {
  const AJ = PW.AJ;
  const premioOro = (e, segundos) => Math.max(10, Math.round((e.r.ritmoOro || 0) * segundos));

  // ---- estanteria
  const estanteriaLista = (e, B) => e.r.estanteria >= B.recargaEstanteria;
  // Resultado: PW.ok(archivadores rebuscados) o 'cargando'
  function lanzaEstanteria(e, B, azar, sucesos) {
    if (!estanteriaLista(e, B)) return PW.error('cargando', { falta: B.recargaEstanteria - e.r.estanteria });
    e.r.estanteria = 0;
    e.c.totales.estanterias++;
    const fuerza = B.dano * B.estanteria, llenos = PW.planta.llenos(e.r.planta), planta = e.r.planta;
    sucesos.push({ t: 'estanteria' });
    for (const i of llenos) if (planta === e.r.planta) PW.rebuscar.rebusca(e, B, i, fuerza, azar, sucesos);
    return PW.ok(llenos.length);
  }

  // ---- cofres y objetos
  const cofres = e => e.r.objetos.cofre || 0;
  function guardaCofre(e) {
    e.r.objetos.cofre = Math.min(AJ.cofre.guardaMax, cofres(e) + 1);
    e.c.totales.cofres++;
  }
  // Resultado: PW.ok(id del objeto) o 'sin-cofres'
  function abreCofre(e, azar) {
    if (!cofres(e)) return PW.error('sin-cofres');
    e.r.objetos.cofre--;
    const o = PW.OBJETOS[Math.floor(azar() * PW.OBJETOS.length) % PW.OBJETOS.length];
    e.r.objetos[o.id] = (e.r.objetos[o.id] || 0) + 1;
    return PW.ok(o.id);
  }
  // Resultado: PW.ok(segundos que dura) o 'no-tienes' / 'desconocido'
  function usaObjeto(e, B, id) {
    if (!PW.OBJETOS.some(o => o.id === id)) return PW.error('desconocido', { id });
    if (!(e.r.objetos[id] > 0)) return PW.error('no-tienes');
    e.r.objetos[id]--;
    if (id === 'silbato') { e.r.estanteria = B.recargaEstanteria; return PW.ok(0); }
    e.r.activos[id] = (e.r.activos[id] || 0) + AJ.cofre.duracion;
    return PW.ok(e.r.activos[id]);
  }
  function gastaActivos(e, dt) { for (const k in e.r.activos) e.r.activos[k] = Math.max(0, e.r.activos[k] - dt); }

  // ---- correos del CEO: c.correo.falta = segundos hasta el siguiente; vuela = segundos que le quedan en pantalla
  function avanzaCorreo(e, B, dt, azar, sucesos) {
    const k = e.c.correo;
    k.desde += dt;   // lo que ha pasado desde el último correo abierto (para la racha)
    if (k.vuela > 0) { k.vuela = Math.max(0, k.vuela - dt); return; }
    k.falta -= dt;
    if (k.falta > 0) return;
    k.vuela = AJ.correo.vuelo;
    k.x = azar();
    k.falta = (AJ.correo.cadaMin + azar() * AJ.correo.cadaExtra) / B.correoFrec;
    sucesos.push({ t: 'correo' });
  }
  // tocar el correo en vuelo. Resultado: PW.ok({ oro, cofre, pedido? }) (puede traer un pedido del CEO en vez de premio) o 'sin-correo'
  function abreCorreo(e, B, azar) {
    const k = e.c.correo;
    if (!(k.vuela > 0)) return PW.error('sin-correo');
    k.vuela = 0;
    e.c.totales.correos++;
    const racha = sigueRacha(e, B);   // cualquier correo abierto sigue la racha; solo el oro se multiplica
    if (azar() < AJ.correo.cofre && B.abierto.cofres) { guardaCofre(e); return PW.ok({ oro: 0, cofre: 1 }); }
    if (B.abierto.encargos && !e.r.pedido && !PW.trituradora.atascando(e) && azar() < AJ.pedido.prob) return PW.ok({ oro: 0, cofre: 0, pedido: PW.encargos.abre(e) });
    const oro = Math.floor(premioOro(e, AJ.correo.premioSegundos) * B.correos * (1 + racha * AJ.racha.paso));
    e.r.oro += oro;
    return PW.ok(racha ? { oro, cofre: 0, racha } : { oro, cofre: 0 });
  }
  // el anuncio del correo (el medidor de anuncios de core dice el multiplicador): paga lo que falta hasta oro × mult, porque el correo ya
  // dio su oro al abrirlo. Resultado: PW.ok({ oro, mult }) con lo que suma, o 'sin-premio' si no hay nada que multiplicar
  function premioAnuncio(e, oro, mult) {
    if (!(oro > 0) || !(mult > 1)) return PW.error('sin-premio');
    const extra = Math.floor(oro * (mult - 1));
    e.r.oro += extra;
    return PW.ok({ oro: extra, mult });
  }
  // la racha: un correo abierto poco después del anterior la sube (con su desbloqueo); si no, vuelve a cero
  function sigueRacha(e, B) {
    const k = e.c.correo, seguido = B.abierto.racha && k.desde <= AJ.racha.ventana;
    k.racha = seguido ? Math.min(AJ.racha.max, k.racha + 1) : 0;
    k.desde = 0;
    return k.racha;
  }

  // ---- paquete del sindicato
  // el reloj del paquete: llega uno cada B.sindicatoCada segundos y se guardan hasta B.sindicatoMax
  function avanzaSindicato(e, B, dt) {
    const s = e.c.sindicato;
    if (!PW.desbloqueos.tiene(e, 'sindicato') || s.guardados >= B.sindicatoMax) return;
    s.falta = Math.min(s.falta, B.sindicatoCada) - dt;   // si un nodo acaba de acortar la espera, cuenta ya
    while (s.falta <= 0 && s.guardados < B.sindicatoMax) { s.guardados++; s.falta += B.sindicatoCada; }
    // con la taquilla llena el reloj se para: el siguiente llega un plazo entero después de abrir (sin esto, tras un rato largo fuera la
    // espera quedaba muy en negativo y la taquilla se rellenaba en cada tick)
    if (s.guardados >= B.sindicatoMax) s.falta = Math.max(s.falta, B.sindicatoCada);
  }
  // abrir un paquete: un mérito al azar, sus grapas de oro, oro y, con los cofres abiertos, un cofre.
  // Resultado: PW.ok({ oro, cofre, merito, nivel, grapas }) o 'sin-paquetes'
  function abreSindicato(e, B, azar) {
    const s = e.c.sindicato;
    if (!s.guardados) return PW.error('sin-paquetes');
    s.guardados--;
    const oro = premioOro(e, AJ.sindicato.premioSegundos), cofre = B.abierto.cofres ? 1 : 0;
    e.r.oro += oro;
    if (cofre) guardaCofre(e);
    return PW.ok({ oro, cofre, ...PW.meritos.abre(e, B, azar) });
  }
  // abrir todos los paquetes guardados de una vez (se entra una vez por hora y se recoge todo).
  // Resultado: PW.ok({ paquetes, oro, cofres, grapas, meritos: { id: puntos ganados }, rarezas: { rareza: cuántos } }) o 'sin-paquetes'
  function abreTodosSindicato(e, B, azar) {
    if (!e.c.sindicato.guardados) return PW.error('sin-paquetes');
    const suma = { paquetes: 0, oro: 0, cofres: 0, grapas: 0, meritos: {}, rarezas: {} };
    while (e.c.sindicato.guardados) {
      const v = abreSindicato(e, B, azar).valor;
      suma.paquetes++; suma.oro += v.oro; suma.cofres += v.cofre; suma.grapas += v.grapas;
      suma.meritos[v.merito] = (suma.meritos[v.merito] || 0) + v.puntos;
      suma.rarezas[v.rareza] = (suma.rarezas[v.rareza] || 0) + 1;
    }
    return PW.ok(suma);
  }
  // segundos que faltan para que la taquilla del sindicato esté llena (0 si ya lo está)
  function sindicatoLleno(e, B) {
    const s = e.c.sindicato, faltan = B.sindicatoMax - s.guardados;
    return faltan <= 0 ? 0 : Math.min(s.falta, B.sindicatoCada) + (faltan - 1) * B.sindicatoCada;
  }

  // ---- horas extra: al volver tras s segundos fuera, se cobra el ritmo de oro a una parte, con tope de horas
  // Resultado: PW.ok({ oro, segundos, paquetes (los que han llegado), cofres }). Los cofres llegan a ritmo fijo por hora (con los cofres
  // abiertos): lo que sobre de un cofre entero se guarda para la próxima vez, así que no hay azar. Como en partida, los que no caben se pierden.
  function horasExtra(e, B, s) {
    const segundos = Math.min(Math.max(0, s), AJ.horasExtra.topeHoras * 3600);
    const oro = Math.floor((e.r.ritmoOro || 0) * segundos * B.horasExtra);
    e.r.oro += oro;
    PW.trituradora.pasaEspera(e, s);
    const antes = e.c.sindicato.guardados;
    avanzaSindicato(e, B, s);
    PW.expediente.avanza(e, B, segundos, []);   // fuera no se vacía nada, pero el plazo corre
    e.c.correo.desde += s;   // irse corta la racha de correos
    return PW.ok({ oro, segundos, paquetes: e.c.sindicato.guardados - antes, cofres: cofresFuera(e, B, segundos) });
  }
  function cofresFuera(e, B, segundos) {
    if (!B.abierto.cofres) return 0;
    e.c.cofresFuera += AJ.horasExtra.cofresHora * segundos / 3600;
    const n = Math.floor(e.c.cofresFuera);
    const antes = cofres(e);
    e.c.cofresFuera -= n;
    for (let i = 0; i < n; i++) guardaCofre(e);
    return cofres(e) - antes;   // los que caben (los cofres guardados tienen tope)
  }

  return { premioOro, estanteriaLista, lanzaEstanteria, cofres, guardaCofre, abreCofre, usaObjeto, gastaActivos, avanzaCorreo, abreCorreo, premioAnuncio,
    avanzaSindicato, abreSindicato, abreTodosSindicato, sindicatoLleno, horasExtra };
})();

;
// Fans Of Paperwork · aplicación · MOTOR: avanza la partida dt segundos. El líder rebusca en su archivador a su ritmo, cada trabajador en el
// suyo (dominio/equipo.js), el castor carga la estantería (y la vuelca solo con el plan de carrera), y corren la Trituradora, los correos,
// el sindicato, los urgentes y los objetos en uso. Mientras hay un intento contra la Trituradora, todo el equipo le echa documentos a la
// máquina y no se rebusca. Devuelve la lista de sucesos para que la pantalla los pinte. El azar y dt vienen de fuera.
'use strict';
PW.motor = (() => {
  const PREMIO = { 'pedido-ok': true, trituradora: true };   // sucesos cuyo oro es un premio, no venta
  const PASO_MAX = 0.25;   // un tick largo se parte en pasos, para que los vistazos no se salten plantas

  function lider(e, B, dt, azar, sucesos) {
    const r = e.r;
    r.acumLider = (r.acumLider || 0) + dt * B.vistazosSeg;
    while (r.acumLider >= 1) {
      r.acumLider -= 1;
      const i = PW.equipo.delLider(e);
      if (i >= 0) PW.rebuscar.vistazo(e, B, i, B.dano, azar, sucesos);
    }
  }
  function estanteria(e, B, dt, azar, sucesos) {
    e.r.estanteria = Math.min(B.recargaEstanteria, (e.r.estanteria || 0) + dt);
    if (B.autoEstanteria && PW.extras.estanteriaLista(e, B)) PW.extras.lanzaEstanteria(e, B, azar, sucesos);
  }
  // el ritmo de oro por segundo, suavizado (lo usan los premios y las horas extra)
  function mideRitmo(e, oroAntes, dt) { e.r.ritmoOro = PW.suaviza(e.r.ritmoOro, e.r.oro - oroAntes, dt); }
  function paso(e, dt, azar, sucesos) {
    const B = PW.bonos.calcula(e), oroAntes = e.r.oro, vaciosAntes = e.c.totales.archivadores, desde = sucesos.length;
    const atascando = PW.trituradora.atascando(e);
    e.r.tiempo += dt;
    e.c.tiempoTotal += dt;
    if (atascando) PW.trituradora.avanza(e, B, dt, sucesos);
    else {
      PW.trituradora.pasaEspera(e, dt);
      lider(e, B, dt, azar, sucesos);
      PW.equipo.trabajan(e, B, dt, azar, sucesos);
      estanteria(e, B, dt, azar, sucesos);
    }
    PW.extras.avanzaCorreo(e, B, dt, azar, sucesos);
    PW.expediente.avanza(e, B, dt, sucesos);
    PW.extras.avanzaSindicato(e, B, dt);
    PW.extras.gastaActivos(e, dt);
    PW.sellos.avanza(e, B, dt, azar, sucesos);
    PW.encargos.avanza(e, B, dt, azar, sucesos);
    if (atascando) return;   // durante un intento no se rebusca: el ritmo se queda como estaba
    // los premios que se calculan con el ritmo de oro (y el de atascar un nivel) no cuentan como ritmo
    const premios = sucesos.slice(desde).reduce((s, x) => s + (PREMIO[x.t] ? x.oro || 0 : 0), 0);
    PW.encargos.mideRitmo(e, vaciosAntes, dt);
    mideRitmo(e, oroAntes + premios, dt);
  }
  // con el nodo 'autodespido', el equipo se despide solo al llegar al nivel elegido
  function despidoSolo(e, azar, sucesos) {
    const n = Math.min(e.c.autoDespido, PW.curvas.topeNivel(e.c.trituradora.nivel));   // si el elegido pasa del tope, al llegar al tope
    if (!PW.hitos.tieneNodo(e, 'autodespido') || !n || e.r.nivel < n) return;
    const res = PW.despido.despide(e, PW.bonos.calcula(e), azar);
    if (res.ok) sucesos.push({ t: 'despido', cobra: res.valor, solo: true });
  }
  function avanza(e, dt, azar) {
    const sucesos = [];
    let falta = Math.max(0, dt);
    while (falta > 1e-9) {
      const d = Math.min(PASO_MAX, falta);
      paso(e, d, azar, sucesos);
      falta -= d;
    }
    despidoSolo(e, azar, sucesos);
    return sucesos;
  }
  return { avanza };
})();

;
// Fans Of Paperwork · aplicación · CASOS DE USO: lo único que la pantalla puede pedir. Carga la partida (y cobra las horas extra del tiempo
// fuera), avanza el motor cada fotograma, ejecuta las órdenes del jugador (rebuscar, comprar, atascar, despedirse…), guarda y avisa a los
// retos. Los puertos vienen de fuera: almacen { cargaPartida, guardaPartida }, reloj { ahora }, azar () → 0..1, retos { evento, maximo }.
'use strict';
PW.creaCasos = ({ almacen, reloj, azar, retos }) => {
  const AJ = PW.AJ, GUARDA_CADA = 10, VUELTA_MIN = 60;   // segundos de juego entre guardados; segundos fuera para cobrar horas extra
  let e = null, sinGuardar = 0, mejoras = PW.mejoras.NINGUNA;   // las mejoras de pago: de la cuenta, no de la partida (ADR 125)

  // los sucesos del motor y de las órdenes que cuentan para los logros
  const AVISOS = {
    vacio: () => ['evento', 'archivadores', 1],
    'pedido-ok': () => ['evento', 'pedidos', 1],
    'expediente-ok': () => ['evento', 'expedientes', 1],
    planta: s => ['maximo', 'planta', s.n],
    nivel: s => ['maximo', 'nivel', s.n],
    trituradora: s => ['maximo', 'trituradora', s.nivel],
    empujon: () => ['evento', 'empujones', 1],
    despido: () => ['evento', 'despidos', 1],
    estanteria: () => ['evento', 'estanterias', 1],
    especialidad: () => ['evento', 'especialidad', 1],
    clasificado: () => ['evento', 'clasificados', 1],
  };
  // junta los avisos de una tanda (suma los eventos y se queda con el mayor de cada máximo) para escribir los retos una sola vez
  function avisa(sucesos) {
    const suma = {}, max = {};
    for (const s of sucesos) {
      const a = AVISOS[s.t] && AVISOS[s.t](s);
      if (a && a[0] === 'evento') suma[a[1]] = (suma[a[1]] || 0) + a[2];
      else if (a) max[a[1]] = Math.max(max[a[1]] || 0, a[2]);
    }
    for (const k in suma) retos.evento(k, suma[k]);
    for (const k in max) retos.maximo(k, max[k]);
  }
  function guarda() {
    almacen.guardaPartida({ ...PW.partida.aJson(e), t: reloj.ahora() });
    sinGuardar = 0;
  }
  const B = () => PW.bonos.calcula(e);

  // Resultado: PW.ok({ vuelta }) con lo cobrado en horas extra (o null), o PW.ok({ nueva: true })
  function arranca() {
    const j = almacen.cargaPartida(), cargada = j ? PW.partida.desdeJson(j, azar) : null;
    if (!cargada || !cargada.ok) {
      if (j) almacen.guardaCopia(j);   // un guardado que no se entiende no se pisa sin más: se aparta una copia
      e = PW.partida.nueva(azar);
      e.m = mejoras;
      guarda();
      return PW.ok({ nueva: true, vuelta: null, error: cargada && cargada.error });
    }
    e = cargada.valor;
    e.m = mejoras;
    const vuelta = vuelve((reloj.ahora() - (j.t || reloj.ahora())) / 1000);
    guarda();
    return PW.ok({ nueva: false, vuelta });
  }
  // al volver tras s segundos fuera (al cargar o al volver a la pestaña): las horas extra, si fue un rato. Resultado: lo cobrado o null
  function vuelve(s) {
    if (!(s >= VUELTA_MIN)) return null;
    const res = PW.extras.horasExtra(e, B(), s).valor;
    guarda();
    return res;
  }
  // la pestaña se esconde (se guarda y se apunta la hora) y vuelve (las horas extra de ese rato, o null)
  let fuera = null;
  function sale() { fuera = reloj.ahora(); guarda(); }
  function entra() {
    if (fuera === null) return null;
    const s = (reloj.ahora() - fuera) / 1000;
    fuera = null;
    return vuelve(s);
  }
  function tick(dt) {
    const sucesos = PW.motor.avanza(e, dt, azar);
    avisa(sucesos);
    sinGuardar += dt;
    if (sinGuardar >= GUARDA_CADA || sucesos.some(s => s.t === 'trituradora' || s.t === 'despido')) guarda();
    return sucesos;
  }
  // una orden: ejecuta, guarda si salió bien y avisa a los retos de lo que haya pasado
  // (guardaYa = false: lo guarda el temporizador de tick, para las órdenes que se repiten mucho, como tocar)
  function orden(fn, aviso, guardaYa = true) {
    const sucesos = [], res = fn(sucesos);
    if (res.ok) {
      avisa(sucesos);
      if (aviso) retos.evento(aviso, 1);
      if (guardaYa || sucesos.some(s => s.t === 'trituradora')) guarda();
    }
    return { ...res, sucesos };
  }
  // tocar un archivador: un vistazo extra del líder, que además se queda trabajando ahí; durante un intento, el toque empuja a la Trituradora
  function toca(i) {
    return orden(s => {
      if (PW.trituradora.atascando(e)) return PW.trituradora.empuja(e, B(), s);
      if (!(e.r.planta.archivadores[i] && e.r.planta.archivadores[i].vida > 0)) return PW.error('sin-archivador');
      const b = B();
      e.r.ultimoToque = e.r.tiempo;
      PW.equipo.apunta(e, i);
      PW.rebuscar.vistazo(e, b, i, b.dano * AJ.lider.toqueMulti, azar, s);
      return PW.ok(i);
    }, 'toques', false);
  }
  function despide() {
    return orden(s => {
      const res = PW.despido.despide(e, B(), azar);
      if (res.ok) s.push({ t: 'despido', cobra: res.valor });
      return res;
    });
  }
  // los logros pagan en Indemnización: es lo que se queda entre despidos
  function ingresa(n) { e.c.indemnizacion += Math.max(0, Math.floor(n)); guarda(); }
  function borra() { e = PW.partida.nueva(azar); e.m = mejoras; guarda(); }
  // las mejoras de pago que tiene la cuenta (PW.mejoras.de): se pueden poner antes de arrancar y cambiar en cualquier momento
  function ponMejoras(m) { mejoras = m || PW.mejoras.NINGUNA; if (e) e.m = mejoras; }

  return {
    arranca, vuelve, sale, entra, tick, toca, despide, ingresa, borra, guarda, ponMejoras,
    get mejoras() { return mejoras; },
    get partida() { return e; },
    bonos: B,
    estanteria: () => orden(s => PW.extras.lanzaEstanteria(e, B(), azar, s)),
    atasca: () => orden(() => PW.trituradora.atasca(e, B()), 'atascos'),
    compraUtil: cual => orden(() => PW.compras.compraUtil(e, cual), 'mejoras'),
    compraHerramienta: z => orden(() => PW.compras.compraHerramienta(e, z), 'mejoras'),
    entregaUrgente: () => orden(() => PW.sellos.entrega(e, B()), 'urgentes'),
    fijaMunicion: (cual, si) => orden(() => PW.trituradora.fijaMunicion(e, cual, si)),
    eligeCarta: id => orden(s => PW.cartas.elige(e, B(), id, azar, s), 'cartas'),
    fijaFotocopia: m => orden(() => PW.compras.fijaFotocopia(e, m)),
    irA: n => orden(s => PW.rebuscar.irA(e, B(), n, azar, s)),
    cambiaAuto: () => orden(() => PW.rebuscar.fijaAuto(e)),
    manda: (k, i) => orden(() => PW.equipo.manda(e, B(), k, i)),
    compraDocumento: m => orden(() => PW.compras.compraDocumento(e, m), 'mejoras'),
    compraRecuerdo: id => orden(() => PW.compras.compraRecuerdo(e, id), 'recuerdos'),
    compraCarrera: id => orden(() => PW.compras.compraCarrera(e, id), 'carrera'),
    fijaVenta: parte => orden(() => PW.compras.fijaVenta(e, parte)),
    fijaAutoDespido: n => orden(() => PW.compras.fijaAutoDespido(e, n)),
    abreCofre: () => orden(() => PW.extras.abreCofre(e, azar), 'cofres'),
    usaObjeto: id => orden(() => PW.extras.usaObjeto(e, B(), id), 'objetos'),
    abreCorreo: () => orden(() => PW.extras.abreCorreo(e, B(), azar), 'correos'),
    premioAnuncio: (oro, mult) => orden(() => PW.extras.premioAnuncio(e, oro, mult)),
    // lo guardado del medidor de anuncios, en la carrera (el puerto `guardado` de MEDIDOR_ANUNCIOS.crea)
    anuncios: { lee: () => (e ? e.c.anuncios : null), escribe: estado => { if (!e) return; e.c.anuncios = JSON.parse(JSON.stringify(estado)); guarda(); } },
    recogeSindicato: () => {   // todos los paquetes guardados de una vez; el reto cuenta cada paquete
      const res = orden(() => PW.extras.abreTodosSindicato(e, B(), azar));
      if (res.ok) retos.evento('sindicatos', res.valor.paquetes);
      return res;
    },
    compraPunto: () => orden(() => PW.meritos.compraPunto(e), 'carrera'),
    compraTienda: id => orden(() => PW.tienda.compra(e, id), 'carrera'),
  };
};

;
// Fans Of Paperwork · aplicación · EL ANUNCIO DEL CORREO: tras abrir un correo del CEO que da oro, durante unos segundos se ofrece ver un
// anuncio que lo multiplica (ADR 123; las reglas del medidor de anuncios son de core: MEDIDOR_ANUNCIOS). El correo ya pagó su oro al
// abrirlo; el anuncio paga la diferencia. No tocar el botón cuenta como recoger sin anuncio y baja un poco la barra; verlo la sube.
// Con «Sin anuncios» comprado no hay botón: el premio llega solo, con el mismo tope de cada día.
// El oro es el de este recorrido: si entre el correo y el final del anuncio hay un Despido (o se borra la partida), no se paga en el nuevo.
// Puertos: medidor (lo que devuelve MEDIDOR_ANUNCIOS.crea), casos { premioAnuncio(oro, mult), partida }, abierto() -> ¿está ya desbloqueado?,
// dura (segundos que se ofrece) y alPagar(resultado) para contar lo que ha llegado sin pulsar nada.
'use strict';
PW.creaAnuncioCorreo = ({ medidor, casos, abierto, dura, alPagar = () => {} }) => {
  const ACCION = 'correo';
  let pendiente = null, viendo = false, serie = 0;   // pendiente: { oro, mult, falta, n }; n distingue una oferta de la siguiente

  // la oferta se va sin tocarla: es recoger sin anuncio
  function pasa() {
    if (!pendiente) return;
    pendiente = null;
    medidor.deja(ACCION);
  }
  // ha llegado un correo con `oro`. Devuelve la oferta que queda en pantalla, o null si no hay (cerrado, tope del día gastado, sin oro,
  // un anuncio en marcha o «Sin anuncios», que paga solo)
  function llega(oro) {
    if (viendo || !abierto() || !(oro > 0)) return null;
    pasa();   // la oferta del correo anterior, si seguía ahí
    const o = medidor.oferta(ACCION);
    if (!o.ok) return null;
    pendiente = { oro, mult: o.valor.mult, falta: dura, n: ++serie, recorrido: casos.partida.r };
    if (!o.valor.sinAnuncios) return oferta();
    acepta().then(alPagar);
    return null;
  }
  // pasan dt segundos: la oferta caduca sola (mientras se ve el anuncio, no)
  function avanza(dt) {
    if (!pendiente || viendo) return;
    pendiente.falta -= dt;
    if (pendiente.falta <= 0) pasa();
  }
  // el jugador pulsa el botón: ve el anuncio y cobra la diferencia. Resultado: PW.ok({ oro, mult }) con lo que suma; errores: 'sin-oferta',
  // 'no_visto' (lo cerró: ni cobra ni baja la barra), 'otro-recorrido' (hubo un Despido por medio) y los del medidor
  async function acepta() {
    if (!pendiente || viendo) return PW.error('sin-oferta');
    const p = pendiente;
    viendo = true;
    let r;
    try { r = await medidor.ver(ACCION); } finally { viendo = false; pendiente = null; }
    if (!r.ok) return PW.error(r.error);
    return casos.partida.r === p.recorrido ? casos.premioAnuncio(p.oro, r.valor.mult) : PW.error('otro-recorrido');
  }
  // lo que pinta el botón: { n, mult, oro (lo que sumaría), falta, dura } o null
  const oferta = () => (pendiente && !viendo ? { n: pendiente.n, mult: pendiente.mult, oro: Math.floor(pendiente.oro * (pendiente.mult - 1)), falta: pendiente.falta, dura } : null);
  return { llega, avanza, acepta, oferta };
};

;
// Fans Of Paperwork · adaptador · ALMACÉN LOCAL: la partida en localStorage de este navegador, con la clave de AJUSTES.guardado. Un solo JSON:
// lo de la partida (PW.partida.aJson y la hora de guardado) y, aparte, los extras de otros adaptadores en el mismo sobre (los logros y el
// sonido apagado). Nada se comparte con otros juegos. Un guardado que no se entiende se aparta en <clave>-ilegible.
// almacenamiento puede ser null (navegador con el guardado bloqueado): se juega igual, sin guardar. Cada fallo de lectura o de escritura se
// cuenta una vez a alFallar(motivo, error): 'sin-almacenamiento', 'ilegible' o 'no-guarda'. alEscribir() se llama tras cada guardado de la partida.
'use strict';
PW.creaAlmacenLocal = (clave, almacenamiento, alFallar = () => {}, alEscribir = () => {}) => {
  const EXTRAS = ['retos', 'muted'];   // lo que no es de la partida pero viaja en el mismo JSON
  const avisados = {};
  function falla(motivo, error) {
    if (avisados[motivo]) return;
    avisados[motivo] = true;
    alFallar(motivo, error);
  }
  function lee(k = clave) {
    if (!almacenamiento) { falla('sin-almacenamiento'); return null; }
    let texto = null;
    try {
      texto = almacenamiento.getItem(k);
      return JSON.parse(texto) || null;
    } catch (error) {
      // un JSON roto no se pisa sin más: se aparta tal cual antes de empezar de nuevo
      if (typeof texto === 'string') escribeTexto(texto, clave + '-ilegible');
      falla('ilegible', error);
      return null;
    }
  }
  function escribeTexto(texto, k) {
    if (!almacenamiento) return;
    try { almacenamiento.setItem(k, texto); } catch (error) { falla('no-guarda', error); }
  }
  // alEscribir: avisa de cada guardado de la partida (la cuenta de core la sube a la nube: CUENTA.cambio)
  const escribe = (json, k = clave) => { escribeTexto(JSON.stringify(json), k); if (k === clave) alEscribir(); };
  // los extras se leen una vez y se tienen en memoria; la partida, la última que se guardó (así guardar no relee todo)
  const inicial = lee(), deOtraVersion = !!inicial && inicial.v !== PW.AJ.version;
  // de otra versión la partida empieza de cero, y con ella los retos y logros (el sonido apagado sí se respeta)
  const extras = Object.fromEntries(EXTRAS.filter(k => inicial && inicial[k] !== undefined && !(deOtraVersion && k === 'retos')).map(k => [k, inicial[k]]));
  let partida = inicial && inicial.r ? inicial : null;

  return {
    cargaPartida: () => partida,
    // el sobre entero, como está en el navegador (lo que sube la cuenta a la nube: adaptadores/nube.js)
    sobre: () => ({ ...(partida || {}), ...extras }),
    guardaPartida(json) { partida = json; escribe({ ...json, ...extras }); },
    leeExtra: nombre => extras[nombre],
    escribeExtra(nombre, valor) { extras[nombre] = valor; escribe({ ...(partida || {}), ...extras }); },
    // deja el extra apuntado para el próximo guardado, sin escribir ahora (lo que cambia muchas veces por segundo, como los retos)
    apuntaExtra(nombre, valor) { extras[nombre] = valor; },
    // un guardado que no se pudo leer se aparta con otra clave antes de empezar de nuevo
    guardaCopia(json) { escribe(json, clave + '-ilegible'); },
  };
};

;
// Fans Of Paperwork · adaptador · MEJORAS DE PAGO (ADR 125): qué mejoras tiene compradas la cuenta y cómo se compran.
// Lo que hay comprado lo lleva core (DERECHOS, core/js/sistema/derechos.js): la cuenta manda, con una copia en este navegador que NO
// se borra con cada versión como la partida (clave <clave del juego>-mejoras) y las compras de prueba aparte, solo en modo desarrollo.
// Aquí queda lo de Paperwork: qué claves son suyas y qué producto es cada oferta. Cobra core: MONEDAS.compraReal.
// También guarda el «Sin anuncios» del medidor de anuncios (ADR 123), que vende el bloque de core (MEDIDOR_ANUNCIOS.creaTienda) con `tiene` y `llega`.
// Puertos: los de DERECHOS (almacenamiento, clave, cuenta, juego, desarrollo, alCambiar(claves), enLinea()) y
// comprar(titulo, html, alComprar, producto).
'use strict';
PW.creaMejorasPago = ({ comprar, ...puertos }) => {
  const M = PW.AJ.mejoras, ES_MEJORA = /^mejora:/, SIN_ANUNCIOS = 'sin-anuncios';   // el derecho de core: MEDIDOR_ANUNCIOS.DERECHO
  const derechos = DERECHOS.crea({ ...puertos, vale: c => ES_MEJORA.test(c) || c === SIN_ANUNCIOS });
  // comprar una de las ofertas ('turno', 'taquilla' o 'pack'); titulo y html los pone la pantalla (ya traducidos)
  function compra(id, titulo, html, alComprar = () => {}) {
    const m = M[id];
    if (!m) return;
    comprar(titulo, html, r => { derechos.llega(r, m.clave); alComprar(r); }, m.producto);
  }
  return { claves: derechos.claves, tiene: derechos.tiene, llega: derechos.llega, refresca: derechos.refresca, compra, olvidaPruebas: derechos.olvidaPruebas,
    olvida: derechos.olvida };   // toda la copia, la de la cuenta y las de prueba: el reseteo de una cuenta de probador (adaptadores/probador.js)
};

;
// Fans Of Paperwork · adaptador · CUENTA DE PROBADOR (rol alfa, ADR 146; core/js/sistema/probador.js): lo que pone Paperwork.
// · Dónde se enseña la tienda de euros: donde ya se podía comprar (la app, la web con pagos o el modo desarrollo) y, además, con una cuenta
//   de probador en la alfa o en localhost, donde la compra no cobra y la entrega el servidor (la pide core: MONEDAS.compraReal).
// · Qué se limpia de este navegador tras resetear la cuenta (gancho 'probador-reseteo' de core, con el servidor ya reseteado):
//     recursos  lo comprado: la copia de las mejoras y del «Sin anuncios», y las compras de prueba (mejorasPago.olvida)
//     progreso  la partida guardada, con sus retos y logros (lugar.olvidaPartida: core la borra ahora y otra vez al arrancar)
//     todo      lo comprado; la partida la borra core por su cuenta
//   Paperwork no tiene moneda comprada: no hay nada que sumar y el panel DEV no enseña esos botones.
// Puertos: mejorasPago (PW.creaMejorasPago), probador (como PROBADOR de core, o null) y pagos() (¿se puede pagar aquí sin ser probador?).
'use strict';
PW.creaProbador = ({ mejorasPago, probador = null, pagos = () => false }) => {
  const LIMPIA = { recursos: { comprado: true }, progreso: { partida: true }, todo: { comprado: true } };
  // ¿hay dentro una cuenta de probador en un sitio de pruebas? (ahí la compra con euros no cobra)
  const compraSinPagar = () => !!probador && typeof probador.puede === 'function' && probador.puede() && probador.enPruebas();
  const sePuedeComprar = () => !!pagos() || compraSinPagar();
  // que: 'recursos' | 'progreso' | 'todo'; lugar: lo que da core ({ olvidaPartida() }). Devuelve lo que ha limpiado
  function alResetear(que, lugar) {
    const toca = LIMPIA[que] || {};
    if (toca.comprado) mejorasPago.olvida();
    if (toca.partida) lugar.olvidaPartida();
    return toca;
  }
  return { sePuedeComprar, compraSinPagar, alResetear };
};

;
// Fans Of Paperwork · adaptador · NUBE: lo que pide la cuenta de core (core/js/sistema/cuenta.js) para guardar la partida en la nube (ADR 125).
// Core sube y compara la partida por su nombre global `SAVE` y, en un juego ligero, enseña las diferencias con `resumenPartida(s)`. Aquí `SAVE`
// es el sobre que guarda el almacén (la partida con sus extras, tal cual está en localStorage) y el resumen sale de PW.RESUMEN_NUBE.
// avisaCambio() se llama tras cada guardado: core sube 10 s después del primer cambio pendiente (llamarlo en cada guardado lo retrasaría siempre).
'use strict';
PW.creaNube = (almacen, cuenta, global = window) => {
  Object.defineProperty(global, 'SAVE', { get: () => almacen.sobre(), configurable: true });
  global.resumenPartida = s => PW.RESUMEN_NUBE.map(r => [r.nombre, Number(r.de(s || {})) || 0]);
  const avisaCambio = () => { if (cuenta && cuenta.activa && !cuenta.pendiente) cuenta.cambio(); };
  return { avisaCambio };
};

;
// Fans Of Paperwork · adaptador · RELOJ: la hora del juego es la de core (HORA.ahora: la del aparato, o la puesta a mano en desarrollo, ADR 047).
// Solo sirve para las horas extra (cuánto tiempo se estuvo fuera); el motor avanza con el tiempo entre fotogramas.
'use strict';
PW.creaReloj = (hora = () => (typeof HORA !== 'undefined' ? HORA.ahora() : Date.now())) => ({ ahora: () => hora() });

;
// Fans Of Paperwork · adaptador · SONIDO: los efectos y la música del motor de sonido de core (play, musicSet; todo sintetizado) y el interruptor
// de silencio, que se guarda con la partida. Las funciones sueltas de abajo son las que pide el motor de core (ganchos por nombre). La música
// es la canción de la facción de cada zona, con el tono de Shepard (ADR 107): no vuelve a empezar, sigue subiendo; contra la Trituradora, la del jefe.
'use strict';
PW.creaSonido = almacen => ({
  toca(nombre = 'select') { if (typeof play === 'function') play(nombre); },
  get apagado() { return !!almacen.leeExtra('muted'); },
  alterna() {
    almacen.escribeExtra('muted', !this.apagado);
    if (typeof applyVolume === 'function') applyVolume();
  },
});
if (typeof M !== 'undefined') M.shepard = true;
function sonidoApagado() { return PW.sonido ? PW.sonido.apagado : false; }
function volGeneral() { return sonidoApagado() ? 0 : 1; }
function volMusica() { return 0.3; }
// qué canción toca: la de la zona, o la del jefe mientras se atasca a la Trituradora
function musicUpdate() {
  if (typeof AC === 'undefined' || !AC || !M.bus || !PW.casos || !PW.casos.partida) return;
  const e = PW.casos.partida;
  const quiere = PW.trituradora.atascando(e) ? 'boss' : PW.ZONAS[PW.curvas.zonaDe(e.r.planta.n)].musica;
  const want = typeof TRACKS !== 'undefined' && TRACKS[quiere] ? quiere : 'menu';
  if (want !== M.want) { M.want = want; musicSet(want); }
}

;
// Fans Of Paperwork · adaptador · RETOS: los logros con el sistema común de retos ligeros de core (RETOSL, core/js/sistema/retos-ligero.js) y las
// misiones y logros de js/retos.js. Guarda lo suyo en el extra 'retos' del almacén (sobrevive al Despido y a borrar la partida) y paga por los
// casos de uso, en Indemnización. Hacia dentro da el puerto que esperan los casos de uso: { evento, maximo }; hacia la pantalla, la lista y cobrar.
'use strict';
PW.creaRetos = (almacen, reloj, ingresa) => {
  const sobre = { retos: almacen.leeExtra('retos') || undefined };
  const RL = RETOSL.crear({
    save: () => sobre,
    guardar: () => almacen.apuntaExtra('retos', sobre.retos),   // viaja en el siguiente guardado de la partida (cada pocos segundos y en cada orden)
    pagar: r => ingresa(r),
    diarias: PW.DIARIAS, semanales: PW.SEMANALES, logros: PW.LOGROS, nDiarias: 3, nSemanales: 2,
    hoy: () => new Date(reloj.ahora()),
  });
  return {
    evento: (ev, n) => RL.evento(ev, n),
    maximo: (ev, n) => RL.maximo(ev, n),
    // para la pantalla, por lista: 'd' (diarias), 's' (semanales) o 'l' (logros)
    lista: p => RL.lista(p),
    listos: () => RL.listosTodos(),
    cobrar: (p, id) => RL.cobrar(p, id),
  };
};

;
// Fans Of Paperwork · adaptador · TEXTOS: cómo se escriben los números y los tiempos en pantalla. Las cifras del idle crecen mucho: a partir del
// millar se abrevian (1,2 K, 3,4 M, 5,6 mil M…). Los textos pasan por tr() (los diccionarios de idioma/).
'use strict';
PW.txt = (() => {
  const SUF = [[1e12, 'B'], [1e9, 'mil M'], [1e6, 'M'], [1e3, 'K']];
  function num(n) {
    n = Math.floor(n || 0);
    if (Math.abs(n) < 10000) return fmt(n);
    const [d, s] = SUF.find(([div]) => Math.abs(n) >= div);
    const v = n / d;
    return fmtV(v >= 100 ? Math.floor(v) : Math.floor(v * 10) / 10) + ' ' + tr(s);
  }
  // segundos en texto: «45 s», «3 min 20 s», «1 h 5 min», y desde 2 días «2 d 23 h»
  function tiempo(s) {
    s = Math.max(0, Math.ceil(s));
    if (s < 60) return tr('{s} s', { s });
    const m = Math.floor(s / 60), h = Math.floor(m / 60);
    if (!h) return s % 60 ? tr('{m} min {s} s', { m, s: s % 60 }) : tr('{m} min', { m });
    if (h >= 48) { const d = Math.floor(h / 24); return h % 24 ? tr('{d} d {h} h', { d, h: h % 24 }) : tr('{d} d', { d }); }
    return m % 60 ? tr('{h} h {m} min', { h, m: m % 60 }) : tr('{h} h', { h });
  }
  // segundos en reloj corto, para los botones estrechos: «9:05», «1:02:30»
  function reloj(s) {
    s = Math.max(0, Math.ceil(s));
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, dd = v => String(v).padStart(2, '0');
    return (h ? h + ':' + dd(m) : m) + ':' + dd(s % 60);
  }
  const pct = p => fmtV(Math.round(p * 1000) / 10) + ' %';
  // lo que lee cada vistazo, en singular si sale una hoja (tarea #135): la cifra se redondea hacia abajo como en num()
  const hojasVistazo = v => (Math.floor(v || 0) === 1 ? tr('1 hoja por vistazo') : tr('{n} hojas por vistazo', { n: num(v) }));
  return { num, tiempo, reloj, pct, hojasVistazo };
})();

;
// Fans Of Paperwork · adaptador · ARTE: las imágenes del juego (img/), hechas en Yoshi: el archivador de cada tipo de documento, el fondo de
// cada zona, la Trituradora y los iconos. Se piden al arrancar; mientras no han llegado (o si falta alguna) se devuelve null y la escena
// dibuja su repuesto. Los personajes no son imágenes: son los dibujos de core (ART, core/js/serie/arte), con personaje(ctx, clave, x, y, escala).
'use strict';
PW.arte = (() => {
  const cache = {};
  function img(ruta) {
    if (cache[ruta] !== undefined) return cache[ruta] && cache[ruta].complete && cache[ruta].naturalWidth ? cache[ruta] : null;
    const im = new Image();
    im.onerror = () => { cache[ruta] = false; };
    im.src = ruta;
    cache[ruta] = im;
    return null;
  }
  const archivador = m => img(`img/archivador-${PW.DOCUMENTOS[m].id}.png`);
  const fondo = z => img(`img/fondo-${PW.ZONAS[z].fondo}.jpg`);
  const trituradora = () => img('img/trituradora.png');
  const icono = id => img(`img/icono-${id}.png`);
  // un personaje de la serie dibujado con su contorno, con los pies en (x, y)
  function personaje(ctx, clave, x, y, escala, giro = 0) {
    if (typeof ART === 'undefined' || !ART[clave]) return false;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.scale(escala, escala);
    ctx.lineJoin = 'round';
    ART[clave](ctx);
    ctx.restore();
    return true;
  }
  // pide todo lo fijo de una vez, para que esté al empezar a jugar
  function precarga() {
    PW.DOCUMENTOS.forEach((m, i) => archivador(i));
    PW.ZONAS.forEach((z, i) => fondo(i));
    trituradora();
  }
  return { archivador, fondo, trituradora, icono, personaje, precarga };
})();

;
// Fans Of Paperwork · adaptador · ESCENA: lo que se dibuja en el lienzo cada fotograma. El fondo de la zona, la fila del equipo (el líder y los
// trabajadores, dibujos de core), el pasillo de archivadores con sus cajones (cada trabajador se ve en el suyo), el correo del CEO que cruza,
// la Trituradora cuando se la atasca y los efectos. El lienzo mide 540 de ancho y de alto lo que dé la pantalla (960 o más, PW.ui.alto): lo
// de arriba no se mueve y lo que sobra es para el panel. Solo lee la partida: los toques los traduce a órdenes principal.js (aquí solo se
// dice qué hay bajo el dedo).
'use strict';
// dónde va el pasillo de archivadores en el lienzo
PW.REJILLA = (() => {
  const cols = PW.AJ.planta.columnas, filas = PW.AJ.planta.filas, lado = 70, paso = 74;
  const ancho = cols * paso - (paso - lado);
  return { cols, filas, lado, paso, ancho, x: Math.round((540 - ancho) / 2), y: 160 };
})();
PW.escena = (() => {
  const R = PW.REJILLA, W = 540, ZONA_COLOR = ['#2a2140', '#14203a', '#1d2a1a'];
  const celda = i => ({ x: R.x + (i % R.cols) * R.paso, y: R.y + Math.floor(i / R.cols) * R.paso });
  // dónde está en la fila de arriba el que ocupa el hueco s (0 = el líder; los demás, en el orden de la plantilla)
  // (n = cuántos hay en la fila: si son muchos se aprietan para no pisar al castor)
  const enFila = (s, n = 1) => (s ? { x: 150 + (s - 1) * Math.min(36, 300 / Math.max(1, n - 1)), y: R.y - 6 - (s % 2) * 10, r: 20 } : { x: 78, y: R.y - 8, r: 40 });
  const aviso = k => (PW.equipo.esDron(k) ? tr('Toca un archivador de la fila de arriba para mandar al dron') : tr('Toca un archivador para mandar a {lider}', { lider: PW.FACCIONES[k].lider }));
  // un dron: caja con ojo y dos hélices que giran
  function dron(ctx, x, y, t, esc) {
    ctx.save(); ctx.translate(x, y - 26 * esc); ctx.scale(esc, esc);
    ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.fillStyle = '#99a3b5';
    ctx.fillRect(-16, -10, 32, 22); ctx.strokeRect(-16, -10, 32, 22);
    ctx.fillStyle = '#7ef9ff'; ctx.beginPath(); ctx.arc(0, 1, 6, 0, 7); ctx.fill(); ctx.stroke();
    const h = Math.cos(t * 40) * 14;
    ctx.beginPath(); ctx.moveTo(-16 - h, -16); ctx.lineTo(-16 + h, -16); ctx.moveTo(16 - h, -16); ctx.lineTo(16 + h, -16); ctx.stroke();
    ctx.restore();
  }
  // dibuja al trabajador k (un líder de core o un dron)
  const figura = (ctx, k, x, y, t, esc) => (PW.equipo.esDron(k) ? dron(ctx, x, y, t, esc / 0.62) : PW.arte.personaje(ctx, PW.FACCIONES[k].arte, x, y, esc));

  // el fondo cubre el lienzo sin deformarse (se recorta por los lados si la pantalla es más alta)
  function fondo(ctx, e, H) {
    const z = PW.curvas.zonaDe(e.r.planta.n), im = PW.arte.fondo(z);
    if (im) { const an = im.width * H / im.height; ctx.drawImage(im, (W - Math.max(W, an)) / 2, 0, Math.max(W, an), H); }
    else { ctx.fillStyle = ZONA_COLOR[z]; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(10,6,20,0.45)';
    ctx.fillRect(0, 0, W, H);
    const esp = e.r.planta.especial;
    if (esp !== 'normal') {
      ctx.fillStyle = esp === 'jefe' ? 'rgba(255,210,63,0.16)' : `hsla(${(Date.now() / 20) % 360},90%,60%,0.16)`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  // el archivador de repuesto, dibujado: mueble de metal con dos cajones y la etiqueta del color de su documento; según se vacía, el
  // cajón de abajo se va abriendo y asoman las hojas
  function mueble(ctx, x, y, color, parte) {
    const L = R.lado, abre = Math.round(parte * 12);
    ctx.fillStyle = '#7d8798'; ctx.fillRect(x, y, L, L);
    ctx.fillStyle = '#99a3b5'; ctx.fillRect(x + 6, y + 6, L - 12, 26);
    ctx.fillRect(x + 6 - abre / 2, y + 38 + abre / 3, L - 12 + abre, 26);
    if (abre > 2) { ctx.fillStyle = '#fff6ea'; ctx.fillRect(x + 10, y + 34 + abre / 3, L - 20, 6); ctx.fillStyle = color; ctx.fillRect(x + 14, y + 32 + abre / 3, L - 36, 4); }
    ctx.fillStyle = color;
    ctx.fillRect(x + 14, y + 11, 24, 12); ctx.fillRect(x + 14, y + 43 + abre / 3, 24, 12);
    ctx.fillStyle = OL;
    ctx.fillRect(x + 44, y + 15, 14, 5); ctx.fillRect(x + 44, y + 47 + abre / 3, 14, 5);
  }
  // un archivador: su imagen (o el mueble dibujado), la sacudida si alguien rebusca y la barra de lo que le queda
  function archivador(ctx, a, i) {
    const { x, y } = celda(i);
    if (!a || a.vida <= 0) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 6, y + 6, R.lado - 12, R.lado - 12); return; }
    const sac = PW.efectos.rebuscado(i) < 0.12 ? (Math.random() - 0.5) * 6 : 0, im = PW.arte.archivador(a.m), parte = 1 - a.vida / a.max;
    if (im) ctx.drawImage(im, x + sac, y, R.lado, R.lado);
    else mueble(ctx, x + sac, y, PW.DOCUMENTOS[a.m].color, parte);
    ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.strokeRect(x + sac, y, R.lado, R.lado);
    if (a.precinto) precinto(ctx, x + sac, y);
    if (parte > 0) { ctx.fillStyle = OL; ctx.fillRect(x + 6, y + R.lado - 12, R.lado - 12, 7); ctx.fillStyle = '#3ddc84'; ctx.fillRect(x + 7, y + R.lado - 11, (R.lado - 14) * (1 - parte), 5); }
  }
  // la cinta de la auditoría de IAhorro cruzando un archivador precintado
  function precinto(ctx, x, y) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, R.lado, R.lado); ctx.clip();
    ctx.translate(x + R.lado / 2, y + R.lado / 2); ctx.rotate(-0.5);
    ctx.fillStyle = OL; ctx.fillRect(-60, -11, 120, 22);
    for (let k = -4; k < 5; k++) { ctx.fillStyle = k % 2 ? '#ffd23f' : '#23262d'; ctx.fillRect(k * 14, -8, 14, 16); }
    ctx.restore();
  }
  // lo que corre prisa, en una tira bajo la barra de arriba: el pedido del CEO y la auditoría de IAhorro, con su cuenta atrás
  function encargos(ctx, e) {
    const p = e.r.pedido, au = e.r.planta.auditoria, lineas = [];
    if (p) lineas.push([tr('Pedido del CEO: {a} de {n} · {t}', { a: p.hechos, n: p.n, t: PW.txt.tiempo(p.falta) }), '#ffd23f']);
    if (au > 0) lineas.push([tr('Auditoría de IAhorro: {t} para los precintados', { t: PW.txt.tiempo(au) }), '#ff9a3c']);
    lineas.forEach(([s, color], k) => {
      ctx.fillStyle = 'rgba(10,6,20,0.8)'; ctx.fillRect(200, 66 + k * 24, W - 206, 22);
      ctx.font = '15px ' + FONT_D; ctx.textAlign = 'right'; ctx.fillStyle = color; ctx.fillText(s, W - 12, 82 + k * 24);
    });
  }
  // la fila del equipo encima del pasillo: el líder grande a la izquierda, los trabajadores en fila (el elegido, marcado) y el castor
  function equipo(ctx, e, B, t) {
    const atascando = PW.trituradora.atascando(e);
    const ritmo = atascando ? 9 : 6 * B.vistazosSeg / PW.AJ.lider.vistazosSeg;
    const giro = Math.sin(t * Math.min(18, ritmo)) * 0.25, L = enFila(0);
    if (!PW.arte.personaje(ctx, PW.FACCIONES[0].arte, L.x, L.y, 0.95, giro)) { ctx.fillStyle = '#ff9a3c'; ctx.fillRect(56, R.y - 78, 44, 70); }
    PW.equipo.plantilla(B).forEach((k, s, fila) => {
      const p = enFila(s + 1, fila.length), bote = Math.abs(Math.sin(t * 5 + s)) * 6;
      if (PW.ui.elegido === k) { ctx.fillStyle = 'rgba(255,210,63,0.55)'; ctx.beginPath(); ctx.arc(p.x, p.y - 22, 24, 0, 7); ctx.fill(); }
      figura(ctx, k, p.x, p.y - bote, t, 0.62);
    });
    if (e.r.estanteria >= B.recargaEstanteria) PW.arte.personaje(ctx, 'beaver', 495, R.y - 6 - Math.abs(Math.sin(t * 4)) * 8, 0.75);
    if (PW.ui.elegido) texto(ctx, aviso(PW.ui.elegido), W / 2, R.y - 84, 18, '#ffd23f');
  }
  // quién está en cada archivador: el del líder, enmarcado; cada trabajador, dibujado en pequeño sobre el suyo
  function puestos(ctx, e, B, t) {
    if (PW.trituradora.atascando(e)) return;
    for (const s of PW.equipo.sitios(e, B)) {
      if (s.i < 0) continue;
      const { x, y } = celda(s.i);
      if (!s.k) { ctx.lineWidth = 4; ctx.strokeStyle = '#ff9a3c'; ctx.strokeRect(x - 3, y - 3, R.lado + 6, R.lado + 6); continue; }
      figura(ctx, s.k, x + R.lado - 20, y + R.lado - 8 - Math.abs(Math.sin(t * 7 + s.k)) * 4, t, 0.4);
    }
  }
  // el correo del CEO cruzando la pantalla de izquierda a derecha (dónde está ahora: o null)
  function sitioCorreo(e) {
    const k = e.c.correo;
    if (!(k.vuela > 0)) return null;
    const p = 1 - k.vuela / PW.AJ.correo.vuelo;
    return { x: -40 + p * (W + 80), y: 110 + k.x * 120 + Math.sin(p * 12) * 14, r: 34 };
  }
  function correo(ctx, e, t) {
    const c = sitioCorreo(e);
    if (!c) return;
    const im = PW.arte.icono('correo');
    if (im) { ctx.drawImage(im, c.x - c.r, c.y - c.r, c.r * 2, c.r * 2); return; }
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(Math.sin(t * 6) * 0.15);
    ctx.fillStyle = '#fff6ea'; ctx.strokeStyle = OL; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.rect(-30, -20, 60, 40); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, -20); ctx.lineTo(0, 4); ctx.lineTo(30, -20); ctx.stroke();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(0, 4, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // las hojas que el equipo le echa a la Trituradora durante el intento: salen de la fila de arriba y caen en la máquina
  function hojas(ctx, t) {
    for (let k = 0; k < 9; k++) {
      const p = (t * 1.6 + k / 9) % 1, x = 60 + k * 50 + (270 - 60 - k * 50) * p, y = R.y - 30 + (R.y + 60 - (R.y - 30)) * p - Math.sin(p * 3.14) * 50;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6 + k);
      ctx.fillStyle = k % 3 ? '#fff6ea' : '#ffd23f'; ctx.strokeStyle = OL; ctx.lineWidth = 2;
      ctx.fillRect(-7, -9, 14, 18); ctx.strokeRect(-7, -9, 14, 18);
      ctx.restore();
    }
  }
  // la Trituradora encima del pasillo mientras dura un intento: su imagen temblando, lo que le falta por atascarse, el bocado y el tiempo
  function trituradora(ctx, e, t) {
    if (!PW.trituradora.atascando(e)) return;
    const T = e.c.trituradora, cabe = PW.trituradora.capacidad(e), im = PW.arte.trituradora(), s = Math.sin(t * 30) * 3;
    ctx.fillStyle = 'rgba(10,0,10,0.6)'; ctx.fillRect(0, R.y - 20, W, R.filas * R.paso + 40);
    if (im) ctx.drawImage(im, 140 + s, R.y + 2, 260, 260);
    else { ctx.fillStyle = '#5b6578'; ctx.fillRect(160 + s, R.y + 20, 220, 220); }
    hojas(ctx, t);
    barra(ctx, 40, R.y + 264, 460, 26, T.atasco / cabe, '#ff4d5e');
    texto(ctx, tr('{p} atascada', { p: PW.txt.pct(T.atasco / cabe) }), W / 2, R.y + 285, 20, '#fff');
    texto(ctx, tr('Trituradora · nivel {n}', { n: T.nivel + 1 }), W / 2, R.y - 24, 24, '#ff4d5e');
    texto(ctx, PW.txt.tiempo(T.intento), 470, R.y + 40, 30, '#ffd23f');
    texto(ctx, tr('Bocado x{n}', { n: fmtV(Math.round(T.multi * 100) / 100) }), 80, R.y + 40, 20, T.multi < 1 ? '#9aa0a8' : '#3ddc84');
  }
  function barra(ctx, x, y, w, h, parte, color) {
    ctx.fillStyle = OL; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color; ctx.fillRect(x + 3, y + 3, (w - 6) * Math.max(0, Math.min(1, parte)), h - 6);
  }
  function texto(ctx, s, x, y, tam, color) {
    ctx.font = tam + 'px ' + FONT_D; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, tam * 0.25); ctx.strokeStyle = OL; ctx.strokeText(s, x, y);
    ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  function pinta(ctx, e, t) {
    const B = PW.bonos.calcula(e), [dx, dy] = PW.efectos.sacudida(), H = PW.ui.alto;
    ctx.save();
    ctx.translate(dx, dy);
    fondo(ctx, e, H);
    equipo(ctx, e, B, t);
    e.r.planta.archivadores.forEach((a, i) => archivador(ctx, a, i));
    puestos(ctx, e, B, t);
    trituradora(ctx, e, t);
    encargos(ctx, e);
    correo(ctx, e, t);
    ctx.restore();
    PW.efectos.pinta(ctx, t, W, H);
  }
  // qué hay bajo el dedo en (x, y) del lienzo: { que: 'correo' }, { que: 'trabajador', k }, { que: 'archivador', i } (i = -1 si no queda
  // ninguno lleno) o null
  function toque(e, x, y) {
    const c = sitioCorreo(e);
    if (c && Math.hypot(x - c.x, y - c.y) < c.r + 18) return { que: 'correo' };
    const fila = PW.equipo.plantilla(PW.bonos.calcula(e));
    for (let s = fila.length; s >= 1; s--) { const p = enFila(s, fila.length); if (Math.hypot(x - p.x, y - (p.y - 22)) < p.r + 4) return { que: 'trabajador', k: fila[s - 1] }; }
    const col = Math.floor((x - R.x) / R.paso), fil = Math.floor((y - R.y) / R.paso);
    if (col < 0 || col >= R.cols || fil < 0 || fil >= R.filas) return null;
    return { que: 'archivador', i: llenoCerca(e, fil * R.cols + col) };
  }
  // si el hueco tocado ya está vacío, el vistazo va al archivador lleno más cercano: cualquier toque en el pasillo rebusca
  function llenoCerca(e, i) {
    const ar = e.r.planta.archivadores, lleno = k => ar[k] && ar[k].vida > 0;
    if (lleno(i)) return i;
    const lejos = k => Math.hypot(k % R.cols - i % R.cols, Math.floor(k / R.cols) - Math.floor(i / R.cols));
    return ar.reduce((mejor, _, k) => (lleno(k) && (mejor < 0 || lejos(k) < lejos(mejor)) ? k : mejor), -1);
  }
  return { pinta, toque };
})();

;
// Fans Of Paperwork · adaptador · EFECTOS: lo que se ve pasar encima de la escena y no es del juego: números que saltan, papeles que vuelan al
// vaciar un archivador, los sellos («CONFIDENCIAL», «¡URGENTE!»), carteles («Planta −12», «¡Nivel 20!»), temblor y destellos. Traduce los
// sucesos del motor y de las órdenes en efectos con su vida corta. La escena los pinta con pinta(ctx, t); t es el de los fotogramas (segundos).
'use strict';
PW.efectos = (() => {
  const R = PW.REJILLA, numeros = [], papeles = [], carteles = [], vistazos = {};
  let temblor = 0, destello = 0, ahora = 0, ultimaPlanta = 0;

  const centro = i => ({ x: R.x + (i % R.cols) * R.paso + R.lado / 2, y: R.y + Math.floor(i / R.cols) * R.paso + R.lado / 2 });
  function numero(x, y, txt, color, grande = false) {
    if (numeros.length > 40) numeros.shift();
    numeros.push({ x: x + (Math.random() - 0.5) * 30, y, txt, color, grande, t0: ahora });
  }
  // las hojas que salen volando del archivador i: la mitad blancas y la mitad del color de su documento
  function papelesDe(i, color, n = 10) {
    const c = centro(i);
    for (let k = 0; k < n; k++) papeles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 340, vy: -Math.random() * 300 - 60, color: k % 2 ? color : '#fff6ea', t0: ahora, r: 6 + Math.random() * 5, giro: Math.random() * 6 });
    if (papeles.length > 160) papeles.splice(0, papeles.length - 160);
  }
  function cartel(txt, color = '#ffd23f', dura = 1.6, sub = '') {
    carteles.push({ txt, sub, color, t0: ahora, dura });
    if (carteles.length > 3) carteles.shift();
  }
  // el sello de un archivador vaciado: su texto y su color (el papel normal no dice nada)
  const SELLO = { confidencial: ['CONFIDENCIAL', '#ff4d5e'], secreto: ['ALTO SECRETO', '#ff4d8d'], urgente: ['¡URGENTE!', '#ff9a3c'], caducado: ['Caducado', '#9aa0a8'] };
  const PLANTA = { normal: ['#ffffff', ''], jefe: ['#ffd23f', '¡El archivo del jefe!'], ceo: ['#ff7ef9', '¡El archivo del CEO!'] };
  function vacio(s) {
    const c = centro(s.i), D = PW.DOCUMENTOS[s.m], sello = SELLO[s.sello];
    papelesDe(s.i, D.color);
    if (sello) numero(c.x, c.y - 14, tr(sello[0]), sello[1], s.sello !== 'caducado');
    if (s.n > 1) numero(c.x, c.y + 12, '+' + PW.txt.num(s.n), D.color);
  }
  // lo que se abre al atascar ese nivel de la Trituradora, en un cartel aparte
  function abre(nivel) {
    const lista = PW.desbloqueos.alAtascar(nivel).map(d => tr(d.nombre));
    if (lista.length) cartel(tr('¡Nuevo!'), '#3ddc84', 4, lista.join(' · '));
  }
  // cada suceso, su efecto (los que no salen aquí no se ven)
  const POR_SUCESO = {
    vistazo: s => { const c = centro(s.i); vistazos[s.i] = ahora; numero(c.x, c.y - 20, PW.txt.num(Math.max(1, s.d)), s.duro ? '#9aa0a8' : '#ffffff'); },
    trabaja: s => { vistazos[s.i] = ahora; },
    vacio,
    entrada: s => cartel(tr('¡Entrada encontrada!'), '#3ddc84', 1.1, s.auto ? tr('Vacía la planta entera y bajarás a la −{n}', { n: s.n }) : tr('Ya puedes bajar a la −{n} con la flecha', { n: s.n })),
    // repetir la misma planta (se vuelve a llenar) no se anuncia cada vez, salvo que salga especial
    planta: s => { if (s.n !== ultimaPlanta || s.especial !== 'normal') cartel(tr('Planta −{n}', { n: s.n }), PLANTA[s.especial][0], 1.2, tr(PLANTA[s.especial][1])); ultimaPlanta = s.n; },
    empujon: s => numero(270, R.y + 110, s.d > 0 ? '+' + PW.txt.num(Math.max(1, s.d)) : '0', s.d > 0 ? '#ffd23f' : '#9aa0a8', s.d > 0),
    nivel: s => cartel(tr('¡Nivel {n}!', { n: s.n }), '#7ef9ff', 1.2),
    estanteria: () => { temblor = 0.5; destello = 0.35; },
    clasificado: s => numero(R.x + R.ancho / 2, R.y - 10, tr('Clasificado x{n}', { n: s.multi }), '#3ddc84'),
    'urgente-tarde': () => numero(R.x + R.ancho / 2, R.y - 10, tr('Se pasó el plazo'), '#9aa0a8'),
    especialidad: s => cartel(tr('Especialidad en {m}: rango {r}', { m: tr(PW.DOCUMENTOS[s.m].nombre), r: s.rango }), '#b06bff', 2),
    trituradora: s => { temblor = 1; destello = 0.6; cartel(tr('¡Trituradora atascada!'), '#ff4d5e', 3, (PW.FACCIONES[s.nivel] ? tr('{lider} se une al equipo', { lider: PW.FACCIONES[s.nivel].lider }) + ' · ' : '') + tr('+{g} grapas de oro', { g: PW.txt.num(s.grapas) })); abre(s.nivel); },
    'intento-fin': s => cartel(tr('Intento terminado'), '#ffffff', 2, tr('{p} de la Trituradora atascada', { p: PW.txt.pct(s.parte) })),
    'pedido-ok': s => cartel(tr('¡Pedido cumplido!'), '#3ddc84', 2.2, tr('{n} de oro y un cofre', { n: PW.txt.num(s.oro) })),
    'pedido-mal': s => cartel(tr('Pedido sin cumplir'), '#ff4d5e', 2.4, tr('Sanción: {p} menos en tu próximo Despido', { p: PW.txt.pct(s.sancion) })),
    'expediente-ok': s => cartel(tr('¡Expediente de la semana cumplido!'), '#ffd23f', 2.4, tr('+{g} grapas de oro', { g: PW.txt.num(s.grapas) })),
    'expediente-fin': () => cartel(tr('Se acabó el plazo del expediente'), '#9aa0a8', 2, tr('Empieza otro')),
    requisa: s => cartel(tr('IAhorro se lleva {n} archivadores', { n: s.n }), '#9aa0a8', 2.2),
    despido: s => cartel(tr('¡DESPEDIDOS!'), '#ff4d5e', 2.5, tr('Indemnización: {n}', { n: PW.txt.num(s.cobra) })),
  };
  function sucesos(lista, t) {
    ahora = t;
    for (const s of lista) if (POR_SUCESO[s.t]) POR_SUCESO[s.t](s);
  }
  // cuánto hace que alguien rebuscó en el archivador i (para sacudirlo)
  const rebuscado = i => (vistazos[i] === undefined ? 9 : ahora - vistazos[i]);

  function pintaPapeles(ctx, t) {
    for (let k = papeles.length - 1; k >= 0; k--) {
      const a = papeles[k], dt = t - a.t0;
      if (dt > 0.9) { papeles.splice(k, 1); continue; }
      ctx.save();
      ctx.globalAlpha = 1 - dt / 0.9;
      ctx.translate(a.x + a.vx * dt, a.y + a.vy * dt + 520 * dt * dt);
      ctx.rotate(a.giro + dt * 7);
      ctx.fillStyle = a.color;
      ctx.fillRect(-a.r / 2, -a.r * 0.7, a.r, a.r * 1.4);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function pintaNumeros(ctx, t) {
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    for (let k = numeros.length - 1; k >= 0; k--) {
      const n = numeros[k], dt = t - n.t0;
      if (dt > 0.9) { numeros.splice(k, 1); continue; }
      ctx.globalAlpha = Math.min(1, 2 * (1 - dt / 0.9));
      ctx.font = (n.grande ? 26 : 20) + 'px ' + FONT_D;
      ctx.lineWidth = 5;
      ctx.strokeStyle = OL;
      ctx.strokeText(n.txt, n.x, n.y - dt * 70);
      ctx.fillStyle = n.color;
      ctx.fillText(n.txt, n.x, n.y - dt * 70);
    }
    ctx.globalAlpha = 1;
  }
  function pintaCarteles(ctx, t, W) {
    carteles.forEach((c, k) => {
      const dt = t - c.t0;
      if (dt > c.dura) return;
      const y = R.y + 110 + k * 64, entra = Math.min(1, dt * 6), a = Math.min(1, (c.dura - dt) * 3);
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.font = '40px ' + FONT_D;
      const cabe = Math.min(1, (W - 28) / ctx.measureText(c.txt).width);   // un cartel largo se encoge hasta caber en el ancho
      ctx.font = Math.round(40 * entra * cabe) + 'px ' + FONT_D;
      ctx.lineWidth = 8; ctx.strokeStyle = OL; ctx.strokeText(c.txt, W / 2, y);
      ctx.fillStyle = c.color; ctx.fillText(c.txt, W / 2, y);
      if (c.sub) { ctx.font = '20px ' + FONT_D; ctx.lineWidth = 5; ctx.strokeText(c.sub, W / 2, y + 30); ctx.fillStyle = '#fff'; ctx.fillText(c.sub, W / 2, y + 30); }
    });
    ctx.globalAlpha = 1;
    while (carteles.length && t - carteles[0].t0 > carteles[0].dura) carteles.shift();
  }
  function pinta(ctx, t, W, H) {
    pintaPapeles(ctx, t);
    pintaNumeros(ctx, t);
    pintaCarteles(ctx, t, W);
    if (destello > 0) { ctx.fillStyle = `rgba(255,240,200,${destello})`; ctx.fillRect(0, 0, W, H); destello = Math.max(0, destello - 0.03); }
  }
  // el desplazamiento de la cámara por el temblor (se gasta solo)
  function sacudida() {
    if (temblor <= 0 || REDUCED) return [0, 0];
    temblor = Math.max(0, temblor - 0.03);
    return [(Math.random() - 0.5) * 18 * temblor, (Math.random() - 0.5) * 18 * temblor];
  }
  return { sucesos, pinta, sacudida, rebuscado, cartel, centro };
})();

;
// Fans Of Paperwork · adaptador · PANELES DE «ESTE TURNO»: el HTML de lo que se pierde con el Despido. La barra de arriba (oro, nivel, planta),
// los botones de acción (castor, Trituradora, urgentes, sindicato, cofres), las pestañas de los dos niveles del menú y los paneles del
// turno: útiles, documentos, Trituradora y cofres. Lo que se queda para siempre («Tu carrera») está en paneles-carrera.js. Solo pinta: cada
// botón lleva data-acc (y data-arg) y lo que hace está en botones.js.
'use strict';
PW.paneles = (() => {
  const n = v => PW.txt.num(v), t = s => PW.txt.tiempo(s), pct = p => PW.txt.pct(p), x = v => 'x' + fmtV(Math.round(v * 100) / 100);
  const boton = (acc, arg, txt, activo = true, clase = '') => `<button class="pw-btn ol ${clase}" data-acc="${acc}" data-arg="${arg}"${activo ? '' : ' disabled'}>${txt}</button>`;
  const fila = (icono, titulo, detalle, derecha) => `<div class="pw-fila">${icono}<p><b>${titulo}</b><small>${detalle}</small></p>${derecha}</div>`;
  const icono = (src, color) => `<span class="pw-ico" style="--c:${color || '#555'}">${src ? `<img src="${src}" alt="" onerror="this.remove()">` : ''}</span>`;
  // los dos niveles del menú y sus pestañas (las de la Trituradora y los cofres se abren desde los botones de acción)
  const TURNO = [['utiles', 'Útiles'], ['documentos', 'Documentos']];
  const CARRERA = [['despido', 'Despido'], ['recuerdos', 'Recuerdos'], ['meritos', 'Méritos'], ['plan', 'Plan'], ['equipo', 'Equipo'], ['retos', 'Retos'], ['opciones', '···']];
  const enCarrera = pestana => CARRERA.some(([id]) => id === pestana);

  function hud(e, B) {
    const r = e.r, xp = PW.curvas.xpParaSubir(r.nivel), tope = PW.curvas.topeNivel(e.c.trituradora.nivel);
    const parte = r.nivel >= tope ? 1 : r.xp / xp;
    return `<span class="pw-oro ol">${n(r.oro)}</span>`
      + `<span class="pw-nivel"><b class="ol">${tr('Nv. {n}', { n: r.nivel })}</b><i style="width:${Math.round(parte * 100)}%"></i>${r.nivel >= tope ? `<small>${tr('tope')}</small>` : ''}</span>`
      + `<button class="pw-planta ol" data-acc="pestana" data-arg="plantas"${PW.trituradora.atascando(e) ? ' disabled' : ''}>${tr('Planta −{n}', { n: r.planta.n })}<small>${tr(PW.ZONAS[PW.curvas.zonaDe(r.planta.n)].nombre)}${modoAuto(e, B)}</small></button>`
      + `<span class="pw-indem ol" title="${tr('Indemnización')}">${n(e.c.indemnizacion)}</span>`;
  }
  // junto al nombre de la zona: cuánto falta para la entrada a la siguiente planta, y si el equipo se queda (sin modo auto)
  const modoAuto = (e, B) => ' · ' + PW.panelesTurno.entrada(e, B).txt + (e.c.auto ? '' : ' · ' + tr('sin bajar'));
  // los botones grandes de acción, con su carga o su cuenta (la carga va de 5 en 5 %: así el botón no se rehace a cada instante)
  const carga = v => Math.floor(Math.max(0, Math.min(1, v)) * 20) / 20;
  const accion = (acc, arg, listo, p, img, txt) => `<button class="pw-acc ol${listo ? ' listo' : ''}" data-acc="${acc}" data-arg="${arg}" style="--p:${p}"><img src="img/${img}.png" alt="" onerror="this.remove()">${txt}</button>`;
  function acciones(e, B) {
    const T = e.c.trituradora, sind = e.c.sindicato, urg = e.r.urgentes, cofres = PW.extras.cofres(e);
    const trit = PW.trituradora.acabada(e) ? tr('Atascada') : PW.trituradora.atascando(e) ? tr('¡Dale!') : T.espera > 0 ? t(T.espera) : tr('¡Atascar!');
    const plazo = urg.length ? Math.min(...urg.map(u => u.falta)) : 0;
    // solo salen los botones de lo que ya está abierto (dominio/desbloqueos.js)
    return accion('estanteria', '', e.r.estanteria >= B.recargaEstanteria, carga(e.r.estanteria / B.recargaEstanteria), 'icono-castor', tr('Castor'))
      + accion('pestana', 'trituradora', PW.trituradora.lista(e), 0, 'trituradora', trit)
      + (B.abierto.sellos ? accion('urgente', '', urg.length > 0, carga(plazo / PW.AJ.sellos.urgenteDura), 'icono-sello', urg.length ? `${tr('Urgente')} ${t(plazo)}` : tr('Urgente')) : '')
      + (B.abierto.sindicato ? accion('sindicato', '', sind.guardados > 0, carga(1 - sind.falta / B.sindicatoCada), 'icono-sindicato', sind.guardados ? `${tr('Sindicato')} ×${sind.guardados}` : PW.txt.reloj(Math.min(sind.falta, B.sindicatoCada))) : '')
      + (B.abierto.cofres ? accion('pestana', 'cofres', cofres > 0, carga(e.r.medidor / PW.AJ.cofre.medidor), 'icono-cofre', `${tr('Cofres')} ${cofres ? '×' + cofres : ''}`) : '');
  }
  const pestanaDe = (id, txt, activa, globo, clase = '') => `<button class="ol ${clase}${activa === id ? ' activo' : ''}" data-acc="pestana" data-arg="${id}" data-globo="${globo || ''}">${txt}</button>`;
  // la barra de pestañas del nivel en el que se está: las del turno y el salto a la carrera, o las de la carrera y la vuelta al turno
  function pestanas(e, B, activa) {
    const av = avisos(e, B);
    if (!enCarrera(activa)) {
      // con «Tu carrera» aún cerrada, su sitio dice qué la abre y lleva a la Trituradora
      const salto = B.abierto.carrera ? pestanaDe('despido', tr('Tu carrera'), '', av.despido + av.recuerdos + av.plan + av.retos + av.meritos, 'pw-salto')
        : pestanaDe('trituradora', tr('Atasca la Trituradora'), '', '', 'pw-salto pw-cerrado') + pestanaDe('opciones', '···', '', '', 'pw-salto pw-mas');
      return TURNO.map(([id, txt]) => pestanaDe(id, tr(txt), activa, av[id])).join('') + salto;
    }
    return `<div class="pw-cabecera"><button class="ol pw-vuelta" data-acc="pestana" data-arg="utiles">${tr('Este turno')}</button><b class="ol">${tr('TU CARRERA')}</b>`
      + `<small>${tr('Lo que se queda cuando te despiden')}</small></div><div class="pw-fila-pestanas">`
      + CARRERA.map(([id, txt]) => pestanaCarrera(B, id, txt, activa, av[id])).join('') + '</div>';
  }
  // una pestaña de la carrera; el plan y los retos, aún cerrados, se ven apagados con el nivel de la Trituradora que los abre
  function pestanaCarrera(B, id, txt, activa, globo) {
    if (id === 'opciones') return pestanaDe(id, txt, activa, globo);
    if (!B.abierto.carrera) return '';   // a las opciones se llega antes de abrir la carrera: solo sale esa pestaña
    if ((id === 'plan' || id === 'retos') && !B.abierto.plan) {
      const nivel = PW.DESBLOQUEOS.find(d => d.id === 'plan').nivel;
      return pestanaDe('trituradora', `${tr(txt)}<small>${tr('nv. {n}', { n: nivel })}</small>`, '', '', 'pw-cerrado');
    }
    return pestanaDe(id, tr(txt), activa, globo);
  }

  // los útiles del líder: su icono y lo que hacen ahora
  const UTIL = {
    gafas: ['zanahoria', B => PW.txt.hojasVistazo(B.dano)],
    cafe: ['cafe', B => tr('{n} vistazos por segundo', { n: fmtV(Math.round(B.vistazosSeg * 100) / 100) })],
    guantes: ['guantes', B => tr('Quitan un {p} de la dureza del papel y de las tragaderas de la Trituradora', { p: pct(1 - B.guantes) })],
    carrito: ['carrito', B => tr('{p} de llevarte también lo del archivador de al lado', { p: pct(B.carrito) })],
    fundas: ['fundas', B => tr('El papel mojado del Almacén se vende al {p} de su precio', { p: pct(B.mojado) })],
  };
  const utilesVistos = e => PW.UTILES.filter(u => PW.compras.vistoUtil(e, u.id));
  // la carta de recomendación que queda por elegir tras un Despido: una ventaja para este turno
  function cartas(e) {
    if (!e.c.oferta.length) return '';
    const botones = e.c.oferta.map(id => { const c = PW.CARTAS.find(x => x.id === id); return boton('carta', id, `<b>${tr(c.nombre)}</b><small>${tr(c.txt)}</small>`, true, 'pw-carta'); }).join('');
    return `<div class="pw-texto pw-cartas"><h4>${tr('Carta de recomendación')}</h4><p>${tr('Tu antiguo jefe te recomienda. Elige una ventaja para este turno.')}</p>${botones}</div>`;
  }
  const zonasVistas = e => PW.ZONAS.map((z, i) => i).filter(z => PW.compras.vistaZona(e, z));
  // cuántas compras se pueden pagar ahora en cada pestaña (el globo que avisa de que hay algo que comprar)
  function avisos(e, B) {
    const utiles = (e.c.oferta.length ? 1 : 0) + utilesVistos(e).filter(u => e.r.utiles[u.id] < PW.AJ.utiles[u.id].max && e.r.oro >= PW.compras.precioUtil(e, u.id)).length
      + zonasVistas(e).filter(z => e.r.herramientas[z] < PW.AJ.herramienta.max && e.r.oro >= PW.compras.precioHerramienta(e, z)).length;
    const documentos = PW.DOCUMENTOS.filter((m, i) => PW.compras.vistoDocumento(e, i) && e.r.mejorasDoc[i] < B.topeDocumento && e.r.expedientes[i] >= PW.compras.precioDocumento(e, i)).length;
    const carrera = PW.panelesCarrera.avisos(e);
    return { utiles, documentos, ...carrera, plan: B.abierto.plan ? carrera.plan : 0, retos: B.abierto.plan ? PW.retos.listos() : 0 };
  }
  // lo que el papel de esta planta le quita al líder: para que se vea cuándo tocan guantes
  function notaDureza(e, B) {
    const [, b] = PW.curvas.documentosDe(e.r.planta.n), du = PW.bonos.dureza(B, b, e.r.planta.n);
    if (du <= 0) return '';
    const lee = PW.curvas.trasDureza(B.dano, du), poco = lee < B.dano * 0.5;
    return `<p class="pw-nota${poco ? ' pw-aviso' : ''}">${tr('El papel de esta planta resta {d} a cada vistazo: lees {n}.', { d: n(du), n: n(lee) })}${poco ? ' ' + tr('Tocan guantes.') : ''}</p>`;
  }
  // el expediente de la semana: lo que lleva, lo que pide, cuánto queda y lo que paga (o nada si aún está cerrado)
  function expediente(e, B) {
    const x = e.c.expediente;
    if (!B.abierto.expediente || !x) return '';
    const estado = x.cumplido ? tr('Cumplido: el siguiente llega en {t}', { t: PW.txt.tiempo(x.falta) })
      : tr('{h} de {n} archivadores · quedan {t} · paga {g} grapas de oro y un cofre', { h: n(PW.expediente.hechos(e)), n: n(x.n), t: PW.txt.tiempo(x.falta), g: n(PW.expediente.grapas(e)) });
    return `<div class="pw-venta pw-expediente" style="--p:${x.cumplido ? 1 : PW.expediente.hechos(e) / x.n}"><b>${tr('Expediente de la semana')}</b><small>${estado}</small></div>`;
  }
  function utiles(e, B) {
    const filas = utilesVistos(e).map(u => {
      const nivel = e.r.utiles[u.id], max = PW.AJ.utiles[u.id].max, precio = PW.compras.precioUtil(e, u.id);
      const der = nivel >= max ? `<em>${tr('Máximo')}</em>` : boton('util', u.id, `${n(precio)}<i class="pw-oro-i"></i>`, e.r.oro >= precio);
      return fila(icono(`img/icono-${UTIL[u.id][0]}.png`, '#ff9a3c'), `${tr(u.nombre)} · ${tr('nivel {n}', { n: nivel })}`, UTIL[u.id][1](B), der);
    }).join('');
    const herramientas = zonasVistas(e).map(z => {
      const H = PW.ZONAS[z].herramienta, nivel = e.r.herramientas[z], precio = PW.compras.precioHerramienta(e, z);
      const der = nivel >= PW.AJ.herramienta.max ? `<em>${tr('Máximo')}</em>` : boton('herramienta', z, `${n(precio)}<i class="pw-oro-i"></i>`, e.r.oro >= precio);
      const det = tr('Quita un {p} de dureza al papel {papel} de {zona}', { p: pct(1 - B.herramientas[z]), papel: tr(PW.ZONAS[z].papel), zona: tr(PW.ZONAS[z].nombre) });
      return fila(icono(`img/icono-${H.id}.png`, '#9aa7b8'), `${tr(H.nombre)} · ${tr('nivel {n}', { n: nivel })}`, det, der);
    }).join('');
    const venta = [0, 0.25, 0.5, 0.75, 1].map(p => boton('venta', p, pct(p), true, e.r.venta === p ? 'activo' : '')).join('');
    return cartas(e) + expediente(e, B) + notaDureza(e, B) + filas + herramientas + `<div class="pw-venta"><b>${tr('Expedientes que se venden solos a la prensa')}</b><div>${venta}</div></div>`;
  }
  // los montones urgentes (con lo que pagan si se entregan ya) y los caducados guardados
  function montones(e, B) {
    if (!B.abierto.sellos) return '';
    const urg = e.r.urgentes, paga = urg.reduce((s, u) => s + PW.sellos.pagaUrgente(B, u), 0);
    const urgente = urg.length ? `<div class="pw-texto pw-urgente"><p>${tr('Tienes {n} montones urgentes. Entrégalos antes de {t} y pagan el triple.', { n: urg.length, t: t(Math.min(...urg.map(u => u.falta))) })}</p>`
      + `${boton('urgente', '', `${tr('ENTREGAR')} · ${n(paga)}<i class="pw-oro-i"></i>`, true, 'grande listo')}</div>` : '';
    return urgente + `<p class="pw-nota">${tr('Caducados guardados: {n}. No se venden: son para la Trituradora.', { n: n(e.r.caducados) })}</p>`;
  }
  function documentos(e, B) {
    const vistos = PW.DOCUMENTOS.map((m, i) => i).filter(i => PW.compras.vistoDocumento(e, i));
    return montones(e, B) + vistos.map(i => {
      const D = PW.DOCUMENTOS[i], nivel = e.r.mejorasDoc[i], precio = PW.compras.precioDocumento(e, i), rango = PW.curvas.rangoEspecialidad(e.c.especialidad[i] || 0);
      const der = nivel >= B.topeDocumento ? `<em>${tr('Máximo')}</em>` : boton('documento', i, `${n(precio)} ${tr('exp.')}`, e.r.expedientes[i] >= precio);
      const du = PW.bonos.dureza(B, i, e.r.planta.n);
      const det = `${tr(D.txt)} · ${tr('especialidad {r}/3', { r: rango })}${du > 0 ? ' · ' + tr('dureza {d}', { d: n(du) }) : ''}<br>${tr('tienes {n} expedientes', { n: n(e.r.expedientes[i]) })}`;
      return fila(icono(`img/archivador-${D.id}.png`, D.color), `${tr(D.nombre)} · ${tr('nivel {n}', { n: nivel })}`, det, der);
    }).join('');
  }
  // qué se le echa a la Trituradora: los caducados y los expedientes de cada documento que se tenga
  function municion(e) {
    const M = e.c.municion, A = PW.AJ.trituradora;
    const docs = PW.DOCUMENTOS.map((d, i) => i).filter(i => e.r.expedientes[i] >= 1 || (M.docs[i] && PW.compras.vistoDocumento(e, i)));
    const botones = boton('municion', 'caducados', `${tr('Caducados')} (${n(e.r.caducados)}) ${x(A.caducado)}`, true, M.caducados ? 'activo' : '')
      + docs.map(i => boton('municion', i, `${tr(PW.DOCUMENTOS[i].nombre)} (${n(e.r.expedientes[i])}) ${x(PW.trituradora.multiDoc(i))}`, true, M.docs[i] ? 'activo' : '')).join('');
    return `<div class="pw-venta pw-municion"><b>${tr('Qué le echas (lo marcado se gasta en el intento, lo mejor primero)')}</b><div>${botones}</div></div>`;
  }
  function trituradora(e, B) {
    const T = e.c.trituradora, acabada = PW.trituradora.acabada(e), A = PW.AJ.trituradora;
    const cabe = acabada ? 1 : PW.trituradora.capacidad(e), pre = PW.trituradora.prevision(e, B);
    const estado = acabada ? tr('¡Atascada del todo! Ya no tritura nada más.')
      : tr('Nivel {n} de {t}. Lleva {d} de {v} atascado; se traga {a} de cada vistazo sin enterarse.', { n: T.nivel + 1, t: A.niveles, d: n(T.atasco), v: n(cabe), a: n(PW.trituradora.tragaderas(e, B)) });
    const prevision = acabada ? '' : `<p>${(B.abierto.sellos ? tr('Con lo que le vas a echar, tu equipo la atascaría unos {d} en un intento de {s} s (el bocado medio vale {m}).', { d: n(pre.atasco), s: A.intento, m: x(pre.multi) }) : tr('Tu equipo la atascaría unos {d} en un intento de {s} s.', { d: n(pre.atasco), s: A.intento }))}`
      + `${PW.trituradora.atascoSeg(e, B) <= 0 ? ' ' + tr('Ahora se lo traga todo: mejora las gafas o los guantes.') : ''}</p>`
      + (B.abierto.sellos ? `<p><small>${tr('Se come {b} documentos por intento. Sin munición casi no se atasca ({m}).', { b: pre.bocados, m: x(A.sinMunicion) })}</small></p>` : '')
      + `<p class="pw-nota">${PW.panelesTurno.premio(e)}</p>`;
    const espera = T.espera > 0 && !PW.trituradora.atascando(e) ? `<p>${tr('Se puede volver a intentar en {t}.', { t: t(T.espera) })}</p>` : '';
    return `<div class="pw-texto"><p>${estado}</p>${prevision}${espera}${boton('atascar', '', tr('ATASCAR'), PW.trituradora.lista(e), 'grande')}</div>${acabada || !B.abierto.sellos ? '' : municion(e)}${PW.panelesTurno.desbloqueos(e)}`;
  }
  function cofres(e) {
    const hay = PW.extras.cofres(e);
    const objetos = PW.OBJETOS.map(o => {
      const tengo = e.r.objetos[o.id] || 0, activo = e.r.activos[o.id] || 0;
      const det = tr(o.txt) + (activo > 0 ? ' · ' + tr('activo {t}', { t: t(activo) }) : '');
      return fila(icono(`img/icono-${o.id}.png`, '#7ef9ff'), `${tr(o.nombre)} ×${tengo}`, det, boton('usar', o.id, tr('Usar'), tengo > 0));
    }).join('');
    return `<div class="pw-texto"><p>${tr('Vaciando archivadores se llena el medidor y sale un cofre. Cada cofre trae un objeto.')}</p>`
      + `${boton('cofre', '', tr('Abrir cofre ({n})', { n: hay }), hay > 0, 'grande')}</div>${objetos}`;
  }
  return { hud, acciones, pestanas, enCarrera, avisos, utiles, documentos, trituradora, cofres, boton, fila, icono };
})();

;
// Fans Of Paperwork · adaptador · PANELES DEL PASILLO: lo que acompaña al pasillo además de los paneles de compra. La tira de recursos
// (los expedientes y caducados que se tienen, siempre a la vista), las flechas para cambiar de planta, el panel de plantas (la lista de las
// ya pisadas y el modo auto), la lista de desbloqueos, la pelea contra la Trituradora (sin menús: es un jefe) y su cortinilla de entrada.
// Mismo contrato que paneles.js: solo HTML con data-acc.
'use strict';
PW.panelesTurno = (() => {
  const P = PW.paneles, n = v => PW.txt.num(v), t = s => PW.txt.tiempo(s);

  // la tira de recursos: una ficha por cada tipo de documento visto, con sus expedientes, y los caducados si ya hay sellos
  function recursos(e, B) {
    const fichas = PW.DOCUMENTOS.map((d, i) => i).filter(i => PW.compras.vistoDocumento(e, i))
      .map(i => `<span class="pw-ficha" style="--c:${PW.DOCUMENTOS[i].color}" title="${tr(PW.DOCUMENTOS[i].nombre)}"><i></i>${n(e.r.expedientes[i])}</span>`).join('');
    const caducados = B.abierto.sellos ? `<span class="pw-ficha pw-caducados" title="${tr('Caducados')}"><i></i>${n(e.r.caducados)}</span>` : '';
    return `<button class="pw-recursos" data-acc="pestana" data-arg="documentos">${fichas}${caducados}</button>`;
  }
  // la búsqueda de la entrada a la siguiente planta: lo que lleva de lo que pide, o que ya está abierta
  function entrada(e, B) {
    const R = PW.rebuscar, pide = R.pide(e, B);
    return R.abierta(e, B) ? { abierta: true, txt: tr('Abierta') } : { abierta: false, txt: `${Math.min(e.r.buscados, pide)}/${pide}` };
  }
  // el lateral del pasillo: subir, el contador de la entrada a la siguiente, bajar (cuando ya tiene entrada) y el modo auto
  function lateral(e, B) {
    const nPl = e.r.planta.n, en = entrada(e, B);
    const flecha = (clase, a, activo) => `<button class="pw-flecha ${clase}" data-acc="planta" data-arg="${a}" aria-label="${clase === 'sube' ? tr('Subir una planta') : tr('Bajar una planta')}"${activo ? '' : ' disabled'}></button>`;
    return flecha('sube', nPl - 1, nPl > 1)
      + `<span class="pw-entrada ol${en.abierta ? ' abierta' : ''}" title="${tr('Archivadores para encontrar la entrada a la siguiente planta')}">${en.txt}</span>`
      + flecha('baja', nPl + 1, en.abierta)
      + `<button class="pw-auto ol${e.c.auto ? ' activo' : ''}" data-acc="auto" aria-pressed="${e.c.auto}">${tr('AUTO')}</button>`;
  }
  const LISTA = 30;   // plantas que enseña la lista, desde la más honda (a las demás se llega con las flechas)
  // el panel de plantas: el modo auto, cómo va la entrada y la lista de las plantas ya pisadas en este turno, de la más honda a la primera
  function plantas(e, B) {
    const r = e.r, en = entrada(e, B);
    const auto = P.boton('auto', '', e.c.auto ? tr('Bajar solo: sí') : tr('Bajar solo: no'), true, e.c.auto ? 'activo' : '');
    const filas = [];
    for (let p = r.plantaMax; p >= Math.max(1, r.plantaMax - LISTA + 1); p--) {
      const [a, b] = PW.curvas.documentosDe(p), aqui = p === r.planta.n;
      const docs = `${tr(PW.DOCUMENTOS[a].nombre)}${b !== a ? ' · ' + tr(PW.DOCUMENTOS[b].nombre) : ''}`;
      const der = aqui ? `<em>${tr('Estás aquí')}</em>` : P.boton('planta', p, tr('Ir'));
      filas.push(P.fila(P.icono(`img/archivador-${PW.DOCUMENTOS[b].id}.png`, PW.DOCUMENTOS[b].color), tr('Planta −{n}', { n: p }), `${tr(PW.ZONAS[PW.curvas.zonaDe(p)].nombre)}<br>${docs}`, der));
    }
    const lleva = en.abierta ? tr('La entrada a la siguiente planta ya está abierta.') : tr('Llevas {t} archivadores para encontrar la entrada a la siguiente planta.', { t: en.txt });
    return `<div class="pw-venta"><b>${tr('Modo auto')}</b><div>${auto}</div></div>`
      + `<p class="pw-nota">${tr('Hay tanto papel por medio que en cada planta hay que vaciar unos cuantos archivadores para dar con la entrada a la siguiente, y cada planta pide más. Con el modo auto el equipo baja al dejar la planta vacía del todo, si ya ha dado con la entrada; sin él, se queda a sacar más documentos.')} ${lleva}</p>`
      + filas.join('') + (r.plantaMax > LISTA ? `<p class="pw-nota">${tr('A las plantas de más arriba se llega con las flechas del pasillo.')}</p>` : '');
  }
  // lo que queda por abrir y lo ya abierto, por nivel de la Trituradora
  function desbloqueos(e) {
    const nivel = e.c.trituradora.nivel;
    const filas = PW.DESBLOQUEOS.map(d => {
      const abierto = nivel >= d.nivel;
      return P.fila(P.icono('', abierto ? '#3ddc84' : '#555'), tr(d.nombre), tr(d.txt), `<em>${abierto ? tr('Abierto') : tr('Trituradora nv. {n}', { n: d.nivel })}</em>`);
    }).join('');
    return `<h4 class="pw-sub">${tr('Lo que abre la Trituradora')}</h4>${filas}`;
  }
  // lo que abrirá atascar el nivel en curso, en una frase (o '')
  function premio(e) {
    const abre = PW.desbloqueos.alAtascar(e.c.trituradora.nivel + 1).map(d => tr(d.nombre));
    return abre.length ? tr('Si la atascas se abre: {lista}.', { lista: abre.join(', ') }) : '';
  }
  // la pelea: mientras dura el intento no hay menús, solo lo que pasa con la máquina
  function jefe(e, B) {
    const T = e.c.trituradora, cabe = PW.trituradora.capacidad(e);
    const boca = B.abierto.sellos ? `<p>${tr('Bocado en curso: x{n}', { n: fmtV(Math.round(T.multi * 100) / 100) })} · ${tr('caducados {n}', { n: n(e.r.caducados) })}</p>` : '';
    const flojo = PW.trituradora.atascoSeg(e, B) > 0 ? '' : `<p class="pw-jefe-flojo">${tr('Tu equipo lee menos de lo que traga: no le hace nada. Mejora las gafas y los guantes y vuelve.')}</p>`;
    return `<div class="pw-texto pw-jefe"><h4>${tr('Trituradora · nivel {n}', { n: T.nivel + 1 })}</h4>`
      + `<p class="pw-jefe-toca">${tr('¡Toca la pantalla para empujar!')}</p>`
      + `<p>${tr('Lleva {d} de {v} atascado. Quedan {t}.', { d: n(T.atasco), v: n(cabe), t: t(T.intento) })}</p>${flojo}${boca}`
      + `<p><small>${tr('Lo que no atasques ahora se queda para el próximo intento.')} ${premio(e)}</small></p></div>`;
  }
  // la cortinilla de entrada a la pelea: qué vas a hacer, en tres pasos, y el botón que empieza el intento
  function cortinilla(e, B) {
    const A = PW.AJ.trituradora, T = e.c.trituradora;
    const pasos = [
      tr('Tu equipo deja de rebuscar y le echa documentos durante {s} segundos.', { s: A.intento }),
      B.abierto.sellos ? tr('Se come lo que hayas marcado, lo mejor primero: cuanto mejor el bocado, más se atasca.') : tr('Cuanto más lea tu equipo, más se atasca.'),
      tr('Toca la pantalla para empujar. Lo que no atasques hoy se queda para el próximo intento.'),
    ].map((s, k) => `<li style="--k:${k}"><b>${k + 1}</b><span>${s}</span></li>`).join('');
    return `<div class="pw-cort"><p class="pw-cort-rotulo ol">${tr('¡JEFE!')}</p><h3 class="ol">${tr('LA TRITURADORA')}</h3><p class="pw-cort-nivel ol">${tr('Nivel {n} de {t}', { n: T.nivel + 1, t: A.niveles })}</p>`
      + `<img src="img/trituradora.png" alt="" onerror="this.remove()"><ol>${pasos}</ol><p class="pw-cort-premio">${premio(e)}</p>`
      + `${P.boton('atascar-ya', '', tr('¡A ATASCAR!'), true, 'grande listo')}${P.boton('cortinilla-no', '', tr('Ahora no'), true, 'pw-cort-no')}</div>`;
  }
  return { entrada, recursos, lateral, plantas, desbloqueos, jefe, cortinilla, premio };
})();

;
// Fans Of Paperwork · adaptador · PANELES DE «TU CARRERA»: la mesa, lo que se queda entre Despidos. El Despido (y el automático), los Recuerdos
// (los objetos que hay encima de la mesa), el plan de carrera, el equipo con sus manías, los retos (diarias, semanales y logros) y las
// opciones. Mismo contrato que paneles.js: solo HTML con data-acc.
'use strict';
PW.panelesCarrera = (() => {
  const P = PW.paneles, n = v => PW.txt.num(v);

  function despido(e, B) {
    const puede = PW.despido.puede(e, B), cobra = PW.despido.cobraria(e, B);
    const txt = puede ? tr('El CEO os echa a todos. Vuelves a la planta 1 sin oro, expedientes, nivel ni útiles, y cobras {n} de Indemnización.', { n: n(cobra) })
      : tr('Aún no cobrarías nada: sube un poco de nivel y el Despido empezará a dar Indemnización.');
    const sancion = e.c.sancion > 0 ? `<p class="pw-nota pw-aviso">${tr('Sanción del CEO por pedidos sin cumplir: {p} menos en este Despido.', { p: PW.txt.pct(e.c.sancion) })}</p>` : '';
    return `<div class="pw-texto"><h4>${tr('El Despido')}</h4><p>${txt}</p>${sancion}<p><small>${tr('Al despedirte, tu antiguo jefe te ofrece 3 cartas de recomendación: eliges una ventaja para el turno siguiente.')}</small></p><p><small>${tr('Se quedan la Trituradora, tu equipo, los Recuerdos, la especialidad, el plan de carrera y los objetos.')}</small></p>`
      + `${P.boton('despedir', '', tr('DESPEDIRSE'), puede, 'grande peligro')}${autoDespido(e)}${hitos(e)}</div>`;
  }
  // los hitos por Despidos: lo que ya se ha regalado y a cuántos Despidos llega lo siguiente
  function hitos(e) {
    const filas = PW.HITOS.map(h => {
      const ya = e.c.despidos >= h.despidos;
      return P.fila(P.icono('', ya ? '#3ddc84' : '#555'), tr(h.nombre), tr(h.txt), `<em>${ya ? tr('Regalado') : tr('{n} Despidos', { n: h.despidos })}</em>`);
    }).join('');
    return `<h4 class="pw-sub">${tr('Hitos · {n} Despidos', { n: n(e.c.despidos) })}</h4>${filas}`;
  }
  function autoDespido(e) {
    if (!PW.hitos.tieneNodo(e, 'autodespido')) return '';
    const tope = PW.curvas.topeNivel(e.c.trituradora.nivel);
    const opciones = [0];
    for (let v = 10; v <= tope; v += 5) opciones.push(v);
    const botones = opciones.map(v => P.boton('autodespido', v, v ? tr('Nv. {n}', { n: v }) : tr('No'), true, e.c.autoDespido === v ? 'activo' : '')).join('');
    return `<div class="pw-venta"><b>${tr('Despedirse solo al llegar al nivel')}</b><div>${botones}</div></div>`;
  }
  // los Recuerdos, cada uno una ficha encima de la mesa
  function recuerdos(e) {
    return `<h4 class="pw-sub">${tr('Recuerdos')} · ${tr('tienes {n} de Indemnización', { n: n(e.c.indemnizacion) })}</h4><div class="pw-mesa-objetos">` + PW.RECUERDOS.map(r => {
      const nivel = e.c.recuerdos[r.id] || 0, precio = PW.compras.precioRecuerdo(e, r.id);
      const der = nivel >= PW.AJ.recuerdo.max ? `<em>${tr('Máximo')}</em>` : P.boton('recuerdo', r.id, `${n(precio)}<i class="pw-indem-i"></i>`, e.c.indemnizacion >= precio);
      return `<div class="pw-recuerdo">${P.icono(`img/icono-${r.id}.png`, '#b06bff')}<b>${tr(r.nombre)}</b><small>${tr(r.txt)} · ${tr('nivel {n}', { n: nivel })}</small>${der}</div>`;
    }).join('') + '</div>';
  }
  // los méritos: los que trae el paquete del sindicato, cuántas veces se tiene cada uno y lo que suman en total
  function meritos(e, B) {
    const filas = PW.MERITOS.map(m => {
      const veces = PW.meritos.nivel(e, m.id);
      return P.fila(P.icono('', veces ? '#ffd23f' : '#555'), tr(m.nombre), tr(m.txt), `<em>×${n(veces)}</em>`);
    }).join('');
    return `<h4 class="pw-sub">${tr('Méritos')} · ${n(PW.meritos.total(e))}</h4>`
      + `<p class="pw-nota">${tr('Cada paquete del sindicato trae un mérito al azar y unas grapas de oro. Los méritos son para toda la carrera, no se pierden con el Despido y no tienen tope: cada uno suma su bono otra vez.')}</p>`
      + taquilla(e, B) + PW.panelesPago.seccion(e.m) + PW.panelesAnuncios.seccion(e, PW.medidorAnuncios, PW.tiendaAnuncios) + rarezas(e)
      + `<p class="pw-nota"><b>${tr('Grapas de oro: {n}', { n: n(e.c.grapas) })}</b> · ${PW.desbloqueos.tiene(e, 'plan') ? tr('Con ellas compras puntos del plan de carrera.') : tr('Guárdalas: cuando se abra el plan de carrera, compran puntos.')}</p>` + tienda(e) + filas;
  }
  // con los méritos raros abiertos: cuántos ha salido de cada rareza y cuánto falta para el raro asegurado
  function rarezas(e) {
    if (!PW.desbloqueos.tiene(e, 'rarezas')) return '';
    const cuenta = PW.RAREZAS.map(r => `<span style="color:${r.color}">${tr(r.nombre)} ×${n(r.vale)}: ${n(e.c.rarezas[r.id] || 0)}</span>`).join(' · ');
    const falta = PW.AJ.meritosGarantia - e.c.sinRaro;
    return `<p class="pw-nota">${cuenta}</p><p class="pw-nota">${tr('Un raro o mejor asegurado en {n} paquetes como mucho.', { n: n(falta) })}</p>`;
  }
  // cuántos paquetes hay guardados, cuándo llega el siguiente y cuándo se llena la taquilla (entrar antes de que se llene no pierde nada)
  function taquilla(e, B) {
    const s = e.c.sindicato, lleno = PW.extras.sindicatoLleno(e, B), t = v => PW.txt.tiempo(v);
    const cuando = lleno ? tr('Siguiente en {a} · taquilla llena en {b}', { a: t(Math.min(s.falta, B.sindicatoCada)), b: t(lleno) }) : tr('Taquilla llena: ábrelos, que no llegan más');
    return `<p class="pw-nota"><b>${tr('Paquetes guardados: {n} de {m}', { n: n(s.guardados), m: n(B.sindicatoMax) })}</b> · ${cuando}</p>`;
  }
  // la tienda de grapas de oro: cada cosa con su nivel y su precio (nada al azar); cerrada, no sale
  function tienda(e) {
    if (!PW.desbloqueos.tiene(e, 'tienda')) return '';
    const filas = PW.tienda.lista(e).map(t => {
      const nv = PW.tienda.nivel(e, t.id), precio = PW.tienda.precio(e, t.id);
      const der = nv >= t.max ? `<em>${tr('Máximo')}</em>` : P.boton('tienda', t.id, tr('{n} grapas', { n: n(precio) }), e.c.grapas >= precio);
      return P.fila(P.icono('', t.zona === undefined ? '#ffd23f' : '#b06bff'), `${tr(t.nombre)} · ${tr('{a} de {b}', { a: n(nv), b: n(t.max) })}`, tr(t.txt), der);
    }).join('');
    return `<h4 class="pw-sub">${tr('Tienda de grapas de oro')}</h4>${filas}<h4 class="pw-sub">${tr('Tus méritos')}</h4>`;
  }
  // comprar puntos del plan con grapas de oro (el precio sube con cada uno)
  function punto(e) {
    const precio = PW.meritos.precioPunto(e);
    return `<div class="pw-venta"><b>${tr('Grapas de oro: {n}', { n: n(e.c.grapas) })}</b><div>${P.boton('punto', '', tr('Comprar un punto · {n} grapas', { n: n(precio) }), e.c.grapas >= precio)}</div></div>`;
  }
  // la fotocopiadora (si se tiene su nodo): qué tipo de documento, de los que ya se han visto, sale el doble
  function fotocopia(e) {
    if (!e.c.plan.fotocopiadora) return '';
    const hasta = PW.curvas.documentosDe(e.c.plantaMax)[1];
    const botones = P.boton('fotocopia', -1, tr('Apagada'), true, e.c.fotocopia === -1 ? 'activo' : '')
      + PW.DOCUMENTOS.slice(0, hasta + 1).map((d, i) => P.boton('fotocopia', i, tr(d.nombre), true, e.c.fotocopia === i ? 'activo' : '')).join('');
    return `<div class="pw-venta"><b>${tr('La fotocopiadora saca el doble de')}</b><div>${botones}</div></div>`;
  }
  function plan(e) {
    const puntos = PW.compras.puntos(e);
    return `<h4 class="pw-sub">${tr('Plan de carrera')} · ${tr('{n} puntos', { n: puntos })}</h4>`
      + `<p class="pw-nota">${tr('Un punto por cada nivel atascado de la Trituradora, otro cada 10 niveles de tu nivel más alto y los que compres con grapas de oro.')}</p>` + punto(e) + fotocopia(e) + PW.CARRERA.map(c => {
        const tiene = id => PW.hitos.tieneNodo(e, id), hecho = tiene(c.id), falta = c.pide && !tiene(c.pide);
        const der = hecho ? `<em>${tr('Hecho')}</em>` : falta ? `<em>${tr('Antes: {n}', { n: tr(PW.CARRERA.find(x => x.id === c.pide).nombre) })}</em>` : P.boton('carrera', c.id, tr('{n} pt', { n: c.coste }), puntos >= c.coste);
        return P.fila(P.icono('', hecho ? '#3ddc84' : '#555'), tr(c.nombre), tr(c.txt), der);
      }).join('');
  }
  // el equipo: quién se ha unido ya (con su poder y su manía) y quién falta
  function equipo(e, B) {
    const lib = PW.bonos.liberadas(e);
    const drones = B.drones ? P.fila(P.icono('img/icono-dron.png', '#7ef9ff'), `${tr('Drones')} ×${B.drones}`, tr('Rebuscan sin manía y solo llegan a la fila de arriba del pasillo.'), '') : '';
    return `<h4 class="pw-sub">${tr('Tu equipo')}</h4><p class="pw-nota">${tr('Cada trabajador rebusca en su archivador a la vez que tú. Tócalo en el pasillo y luego toca un archivador para mandarlo ahí.')}</p>`
      + PW.FACCIONES.map((f, k) => (k < lib
        ? P.fila(P.icono('', '#ff9a3c'), `${f.lider} · ${tr(f.poder)}`, `${tr(f.txt)}<br>${tr(f.mania)}`, '')
        : P.fila(P.icono('', '#555'), '???', tr('Se une al atascar el nivel {n} de la Trituradora', { n: k }), ''))).join('') + drones;
  }
  // cuántos Recuerdos y nodos del plan se pueden pagar ahora, y si ya se puede cobrar un Despido
  function avisos(e) {
    const puntos = PW.compras.puntos(e);
    const recuerdos = PW.RECUERDOS.filter(r => (e.c.recuerdos[r.id] || 0) < PW.AJ.recuerdo.max && e.c.indemnizacion >= PW.compras.precioRecuerdo(e, r.id)).length;
    const tiene = id => PW.hitos.tieneNodo(e, id);
    const plan = PW.CARRERA.filter(c => !tiene(c.id) && !(c.pide && !tiene(c.pide)) && puntos >= c.coste).length
      + (PW.desbloqueos.tiene(e, 'plan') && e.c.grapas >= PW.meritos.precioPunto(e) ? 1 : 0);   // un punto que se puede comprar con grapas
    const meritos = PW.desbloqueos.tiene(e, 'tienda') ? PW.tienda.lista(e).filter(t => PW.tienda.nivel(e, t.id) < t.max && e.c.grapas >= PW.tienda.precio(e, t.id)).length : 0;
    return { despido: 0, recuerdos, plan, meritos };
  }

  const LISTAS = [['d', 'Hoy'], ['s', 'Esta semana'], ['l', 'Logros']];
  function retos() {
    return LISTAS.map(([p, titulo]) => `<h4 class="pw-sub">${tr(titulo)}</h4>` + PW.retos.lista(p).map(m => {
      const der = m.cobrada ? `<em>${tr('Cobrado')}</em>` : P.boton('cobrar', `${p}:${m.id}`, tr('+{n}', { n: m.r }), m.listo, m.listo ? 'listo' : '');
      return P.fila(P.icono('', m.listo ? '#ffd23f' : '#555'), tr(m.txt), `${n(m.prog)} / ${n(m.goal)}`, der);
    }).join('')).join('');
  }
  function opciones() {
    return `<div class="pw-texto">${P.boton('sonido', '', PW.sonido.apagado ? tr('Activar el sonido') : tr('Quitar el sonido'))}`
      + `<p>${tr('Versión {v}. Prototipo: las cifras cambiarán.', { v: PW.AJ.version })}</p>${P.boton('borrar', '', tr('Borrar la partida'), true, 'peligro')}</div>`;
  }
  return { despido, recuerdos, meritos, plan, equipo, retos, opciones, avisos };
})();

;
// Fans Of Paperwork · adaptador · PANEL DE LAS MEJORAS DE PAGO (ADR 125): la sección «Mejoras para siempre» de la pestaña Méritos, junto a la
// taquilla del sindicato, que es lo que mejoran. Mismo contrato que paneles.js: solo HTML con data-acc. El precio se escribe como en cada idioma.
// No sale donde no se puede comprar nada (la web sin pagos abiertos): ahí un botón con euros solo llevaría a «aún no está a la venta».
'use strict';
PW.panelesPago = (() => {
  const P = PW.paneles;
  // las cifras de los textos, sacadas de PW.AJ.mejoras para que no se queden atrás al calibrar
  const cifras = () => ({ p: PW.txt.pct(1 - PW.AJ.mejoras.turno.factor), n: PW.txt.num(PW.AJ.mejoras.taquilla.huecos) });
  // solo donde de verdad se puede comprar: la app (Google Play), la web con Paddle abierto, el modo desarrollo (compra de prueba) o, con una
  // cuenta de probador, la alfa (adaptadores/probador.js)
  const sePuede = () => PW.probador.sePuedeComprar();
  const euros = v => (NUCLEO.idioma === 'en' ? '€' + v.toFixed(2) : v.toFixed(2).replace('.', ',') + ' €');
  // el precio de un botón; el pack enseña tachado lo que costarían las dos sueltas (Arkioner, 17-11-2026: «vale 10, con descuento a 8»)
  const sueltas = () => PW.AJ.mejoras.turno.eur + PW.AJ.mejoras.taquilla.eur;
  const precio = id => (id === 'pack' ? `<s class="pw-antes">${euros(sueltas())}</s>` : '') + euros(PW.AJ.mejoras[id].eur);
  // m: las mejoras que tiene la cuenta (PW.mejoras.de)
  function seccion(m) {
    if (!sePuede()) return '';
    const ofertas = PW.mejoras.ofertas(m);
    const filas = PW.MEJORAS_PAGO.filter(x => x.id !== 'pack' || ofertas.includes('pack')).map(x => {
      const der = ofertas.includes(x.id) ? P.boton('pago', x.id, precio(x.id), true, 'pw-euros') : `<em>${tr('Tuya')}</em>`;
      return P.fila(P.icono('', ofertas.includes(x.id) ? '#3ddc84' : '#ffd23f'), tr(x.nombre), tr(x.txt, cifras()), der);
    }).join('');
    return `<h4 class="pw-sub">${tr('Mejoras para siempre')}</h4>`
      + `<p class="pw-nota">${tr('Se guardan en tu cuenta: no se pierden con el Despido ni con las versiones nuevas. Sin azar: te llevas justo esto.')}</p>${filas}`;
  }
  return { seccion, euros, cifras, precio };
})();

;
// Fans Of Paperwork · adaptador · PANELES DEL MEDIDOR DE ANUNCIOS (ADR 123): el botón que sale unos segundos tras abrir un correo del CEO
// (ver un anuncio y multiplicar su oro) y la sección «Nivel de anuncios» de la pestaña Méritos, con la barra de core y la oferta
// «Sin anuncios». Mismo contrato que paneles.js: solo HTML con data-acc. La barra y la oferta las pinta core (MEDIDOR_ANUNCIOS).
'use strict';
PW.panelesAnuncios = (() => {
  const ACCION = 'correo';
  // o: lo que devuelve PW.anuncioCorreo.oferta() (o null). La raya de abajo se vacía sola en lo que dura la oferta
  function oferta(o) {
    if (!o) return '';
    return `<button class="pw-anuncio ol" data-acc="anuncio-correo" data-arg="" data-n="${o.n}" style="--dura:${o.dura}s">`
      + `<b>${tr('VER ANUNCIO')} ×${o.mult}</b><small>${tr('+{n} de oro', { n: PW.txt.num(o.oro) })}</small><i></i></button>`;
  }
  // lo que da ahora el anuncio del correo y cuántos quedan hoy
  function hoy(medidor) {
    const o = medidor.oferta(ACCION);
    if (!o.ok) return tr('Hoy ya no quedan anuncios en los correos del CEO: vuelven mañana.');
    return tr('Correo del CEO: ×{m} con anuncio. Quedan {q} hoy.', { m: o.valor.mult, q: o.valor.quedan });
  }
  // la sección de la pestaña Méritos (nada mientras no esté abierto)
  function seccion(e, medidor, tienda) {
    if (!PW.desbloqueos.tiene(e, 'anuncios')) return '';
    return `<h4 class="pw-sub">${tr('Nivel de anuncios')}</h4>`
      + `<div class="pw-medidor">${MEDIDOR_ANUNCIOS.pantalla.html(medidor.config, medidor.barra())}<p class="pw-nota">${hoy(medidor)}</p>`
      + `${tienda.html('data-acc="sin-anuncios" data-arg=""')}</div>`;
  }
  return { oferta, seccion };
})();

;
// Fans Of Paperwork · adaptador · BOTONES: lo que hace cada data-acc de los paneles. Cada uno llama a su caso de uso (PW.casos) y cuenta el
// resultado con un sonido y, si falla, con un aviso que dice por qué (los errores con nombre del dominio). Las reglas no viven aquí.
'use strict';
PW.botones = (() => {
  const ERRORES = {
    'sin-saldo': 'No te llega', 'al-maximo': 'Ya está al máximo', 'no-disponible': 'Aún no has llegado ahí', auditoria: 'Antes, acaba la auditoría', 'sin-entrada': 'Aún no has encontrado la entrada',
    'falta-requisito': 'Antes necesitas el nodo anterior', cargando: 'El castor aún está cogiendo carrerilla', esperando: 'La Trituradora aún no está lista',
    atascando: 'Ya la estás atascando', acabada: 'La Trituradora ya está atascada del todo', 'sin-indemnizacion': 'Aún no cobrarías nada',
    'sin-cofres': 'No tienes cofres', 'no-tienes': 'No tienes ese objeto', 'sin-paquetes': 'Aún no ha llegado el paquete del sindicato',
    'sin-correo': 'Se ha ido el correo', 'sin-urgentes': 'Ahora no hay nada urgente', 'sin-archivador': 'Ese archivador ya está vacío',
    'sin-oferta': 'Ya has elegido tu carta', 'otro-recorrido': 'Ese correo era de antes del Despido', desconocido: 'Eso no está aquí', 'no-alcanza': 'El dron solo llega a la fila de arriba',
  };
  // cuenta el resultado de una orden: sonido si sale bien, aviso si no; y pasa sus sucesos a los efectos
  function cuenta(res, sonidoBien = 'select') {
    if (res.sucesos) PW.efectos.sucesos(res.sucesos, PW.ui.t);
    if (res.ok) { PW.sonido.toca(sonidoBien); return true; }
    PW.sonido.toca('deny');
    toast(tr(ERRORES[res.error] || 'No se puede'));
    return false;
  }
  function despedir() {
    const cobra = PW.despido.cobraria(PW.casos.partida, PW.casos.bonos());
    confirmBox(tr('¿DESPEDIROS?'), tr('Vuelves a la planta 1 y cobras {n} de Indemnización.', { n: PW.txt.num(cobra) }), tr('SÍ, A LA CALLE'), () => {
      if (cuenta(PW.casos.despide(), 'despido')) PW.ui.pestana = 'recuerdos';
    });
  }
  function borrar() {
    confirmBox(tr('¿BORRAR LA PARTIDA?'), tr('Se pierde todo, también la carrera. No hay vuelta atrás.'), tr('BORRAR'), () => { PW.casos.borra(); toast(tr('Partida nueva')); });
  }
  function abreCofre() {
    const res = PW.casos.abreCofre();
    if (cuenta(res, 'pop')) toast(tr('¡{o}!', { o: tr(PW.OBJETOS.find(o => o.id === res.valor).nombre) }), true);
  }
  function sindicato() {
    const res = PW.casos.recogeSindicato();
    if (!cuenta(res, 'pop')) return;
    const v = res.valor, num = PW.txt.num;
    // con un solo paquete se nombra su mérito; con varios, solo las rarezas buenas (el detalle está en la pestaña Méritos)
    const solo = v.paquetes === 1 ? ' · ' + tr('Mérito: {m}', { m: tr(PW.MERITOS.find(x => x.id === Object.keys(v.meritos)[0]).nombre) }) : '';
    const raros = PW.RAREZAS.slice(1).filter(r => v.rarezas[r.id]).map(r => tr(r.nombre) + ' ×' + v.rarezas[r.id]).join(', ');
    const cuantos = v.paquetes > 1 ? tr('{p} paquetes', { p: num(v.paquetes) }) : tr('Un paquete');
    toast(cuantos + ': ' + tr('+{g} grapas de oro · {o} de oro', { g: num(v.grapas), o: num(v.oro) })
      + (v.cofres ? ' · ' + tr('{c} cofres', { c: num(v.cofres) }) : '') + solo + (raros ? ' · ' + raros : ''), true);
  }
  // una mejora de pago (ADR 125): cobra core (MONEDAS.compraReal); al llegar, la cuenta la apunta y el juego la aplica sola
  function pago(id) {
    const x = PW.MEJORAS_PAGO.find(m => m.id === id);
    if (!x) return;
    const html = `<p>${tr(x.txt, PW.panelesPago.cifras())}</p><p><b>${PW.panelesPago.precio(id)}</b></p>`;
    PW.mejorasPago.compra(id, tr(x.nombre), html, r => { if (r && (r.prueba || r.real)) { PW.sonido.toca('pop'); toast(id === 'pack' ? tr('¡{a} y {b} ya son tuyas!', { a: tr('Turno rápido'), b: tr('Taquilla XL') }) : tr('¡{n} ya es tuya!', { n: tr(x.nombre) }), true); } });
  }
  // lo que ha dado el anuncio de un correo (PW.anuncioCorreo.acepta): si lo cerró, core ya lo ha dicho y aquí no se añade nada
  function anuncio(res) {
    PW.ui.sucio = true;
    if (res.error === 'no_visto') return;
    if (cuenta(res, 'crown')) toast(tr('Con el anuncio: +{n} de oro (×{m})', { n: PW.txt.num(res.valor.oro), m: res.valor.mult }), true);
  }
  function sinAnuncios() {
    PW.tiendaAnuncios.compra(r => { if (r && (r.prueba || r.real)) { PW.sonido.toca('pop'); toast(tr('¡Sin anuncios ya es tuyo!'), true); PW.ui.sucio = true; } });
  }
  function urgente() {
    const res = PW.casos.entregaUrgente();
    if (cuenta(res, 'pop')) toast(tr('Entregado a tiempo: {n} de oro', { n: PW.txt.num(res.valor.oro) }), true);
  }
  // marcar o desmarcar una munición de la Trituradora: los caducados o los expedientes de un documento
  function municion(arg) {
    const M = PW.casos.partida.c.municion, cual = arg === 'caducados' ? arg : +arg;
    cuenta(PW.casos.fijaMunicion(cual, !(cual === 'caducados' ? M.caducados : M.docs[cual])));
  }
  function carta(id) {
    if (cuenta(PW.casos.eligeCarta(id), 'card')) toast(tr('¡{o}!', { o: tr(PW.CARTAS.find(c => c.id === id).nombre) }), true);
  }
  const ACCIONES = {
    carta,
    fotocopia: arg => cuenta(PW.casos.fijaFotocopia(+arg)),
    pestana: arg => { PW.ui.pestana = arg; PW.ui.elegido = 0; },
    estanteria: () => cuenta(PW.casos.estanteria(), 'boom'),
    // atascar pasa por la cortinilla (si se puede intentar); el intento empieza con su botón
    atascar: () => { if (PW.trituradora.lista(PW.casos.partida)) { PW.ui.cortinilla = true; PW.sonido.toca('select'); } else cuenta(PW.casos.atasca()); },
    'atascar-ya': () => { PW.ui.cortinilla = false; cuenta(PW.casos.atasca(), 'boom'); },
    'cortinilla-no': () => { PW.ui.cortinilla = false; },
    planta: arg => cuenta(PW.casos.irA(+arg), 'blip'),
    auto: () => cuenta(PW.casos.cambiaAuto()),
    urgente,
    municion,
    herramienta: arg => cuenta(PW.casos.compraHerramienta(+arg), 'pop'),
    sindicato,
    cofre: abreCofre,
    usar: arg => cuenta(PW.casos.usaObjeto(arg)),
    util: arg => cuenta(PW.casos.compraUtil(arg), 'pop'),
    documento: arg => cuenta(PW.casos.compraDocumento(+arg), 'pop'),
    venta: arg => cuenta(PW.casos.fijaVenta(+arg)),
    recuerdo: arg => cuenta(PW.casos.compraRecuerdo(arg), 'pop'),
    carrera: arg => cuenta(PW.casos.compraCarrera(arg), 'pop'),
    punto: () => cuenta(PW.casos.compraPunto(), 'pop'),
    tienda: arg => cuenta(PW.casos.compraTienda(arg), 'pop'),
    pago,
    'anuncio-correo': () => { PW.anuncioCorreo.acepta().then(anuncio); },
    'sin-anuncios': sinAnuncios,
    autodespido: arg => cuenta(PW.casos.fijaAutoDespido(+arg)),
    despedir,
    cobrar: arg => { const [p, id] = arg.split(':'); if (PW.retos.cobrar(p, id)) PW.sonido.toca('pop'); },
    sonido: () => PW.sonido.alterna(),
    borrar,
  };
  // un solo oyente para toda la capa de botones. El panel se rehace cuatro veces por segundo, así que el botón que se pulsa puede no ser
  // el mismo nodo al soltar: se apunta su orden al apoyar el dedo y se lanza al soltarlo cerca. El clic de teclado (detail 0) va directo.
  function lanza(b) {
    if (!b || b.disabled || !ACCIONES[b.dataset.acc]) return;
    ACCIONES[b.dataset.acc](b.dataset.arg);
    PW.ui.sucio = true;
  }
  function engancha(raiz) {
    let apoyo = null;
    raiz.addEventListener('pointerdown', ev => {
      const b = ev.target.closest('[data-acc]');
      apoyo = b && !b.disabled ? { b: { disabled: false, dataset: { ...b.dataset } }, x: ev.clientX, y: ev.clientY } : null;
    });
    raiz.addEventListener('pointerup', ev => {
      if (apoyo && Math.hypot(ev.clientX - apoyo.x, ev.clientY - apoyo.y) < 14) lanza(apoyo.b);
      apoyo = null;
    });
    raiz.addEventListener('pointercancel', () => { apoyo = null; });
    raiz.addEventListener('click', ev => { if (ev.detail === 0) lanza(ev.target.closest('[data-acc]')); });
  }
  return { engancha, cuenta, anuncio };
})();

;
// Fans Of Paperwork · adaptador · DEV: los trucos de pruebas, en el panel DEV de core (UTILIDADES_JUEGO, sección «Fans Of Paperwork»),
// nada propio encima del juego (como Pets). Solo salen en desarrollo y en la alfa. Tocan la partida a mano para llegar rápido a lo que se
// quiere probar (el tiempo, el oro, los desbloqueos de la Trituradora, las plantas), y la guardan.
'use strict';
PW.dev = (() => {
  const P = () => PW.casos.partida;
  // aplica un truco, guarda y repinta; avisa con el texto dado
  function hecho(txt) { PW.casos.guarda(); PW.ui.sucio = true; toast(txt); }
  // la Trituradora en el nivel n, lista para otro intento (lo que abre cada nivel sale solo: dominio/desbloqueos.js)
  function trituradora(n) {
    const T = P().c.trituradora;
    Object.assign(T, { nivel: Math.max(0, Math.min(PW.AJ.trituradora.niveles, n)), atasco: 0, intento: 0, espera: 0, multi: 1 });
    hecho('Trituradora en el nivel ' + T.nivel);
  }
  // planta n de este turno, como si se hubiera bajado hasta ella
  function planta(n) {
    PW.rebuscar.ponPlanta(P(), PW.casos.bonos(), Math.max(1, n), Math.random, []);
    hecho('Planta −' + P().r.planta.n);
  }
  function expedientes(k) {
    const e = P();
    PW.DOCUMENTOS.forEach((d, i) => { if (PW.compras.vistoDocumento(e, i)) e.r.expedientes[i] += k; });
    e.r.caducados += k;
    hecho('+' + k + ' expedientes de cada tipo visto y caducados');
  }
  const SECCIONES = [
    ['Tiempo', [['x1', () => { PW.ui.velocidad = 1; toast('x1'); }], ['x10', () => { PW.ui.velocidad = 10; toast('x10'); }],
      ['x100', () => { PW.ui.velocidad = 100; toast('x100'); }], ['+1 h fuera', () => { PW.casos.tick(3600); hecho('+1 h'); }],
      ['+8 h fuera', () => { PW.casos.tick(8 * 3600); hecho('+8 h'); }]]],
    ['Recursos', [['+oro', () => { const r = P().r; r.oro += 1e3 + r.oro; hecho('Oro: ' + PW.txt.num(r.oro)); }],
      ['+100 expedientes', () => expedientes(100)], ['+10 000 expedientes', () => expedientes(1e4)],
      ['+3 cofres', () => { const o = P().r.objetos; o.cofre = Math.min(PW.AJ.cofre.guardaMax, (o.cofre || 0) + 3); hecho('Cofres: ' + o.cofre); }],
      ['+10 niveles', () => { P().r.nivel += 10; hecho('Nivel ' + P().r.nivel); }],
      ['+100 de Indemnización', () => { P().c.indemnizacion += 100; hecho('+100 de Indemnización'); }]]],
    ['Trituradora y desbloqueos', [['Lista ya', () => trituradora(P().c.trituradora.nivel)],
      ['Atascar un nivel', () => trituradora(P().c.trituradora.nivel + 1)], ['Abrirlo todo (nivel 4)', () => trituradora(Math.max(4, P().c.trituradora.nivel))],
      ['Volver al nivel 0', () => trituradora(0)]]],
    ['Plantas', [['Bajar 1', () => planta(P().r.planta.n + 1)], ['Bajar 10', () => planta(P().r.planta.n + 10)],
      ['A la Sala de servidores', () => planta(PW.AJ.planta.plantasPorZona + 1)], ['Al Almacén', () => planta(PW.AJ.planta.plantasPorZona * 2 + 1)]]],
    // las compras de prueba son las de este navegador sin cuenta de probador; las de una cuenta de probador las entrega el servidor y se
    // quitan con «Resetear cuenta» (bloque Probador de core), que también borra estas
    ['Mejoras de pago', [['Olvidar las compras de prueba', () => { PW.mejorasPago.olvidaPruebas(); toast('Compras de prueba olvidadas'); }]]],
  ];
  // la sección en el panel DEV de core: un título y una fila de botones por grupo
  function panel(c) {
    for (const [titulo, botones] of SECCIONES) {
      const p = document.createElement('p'), fila = document.createElement('div');
      p.textContent = titulo;
      fila.className = 'fila';
      for (const [txt, fn] of botones) {
        const b = document.createElement('button');
        Object.assign(b, { type: 'button', textContent: txt, onclick: fn });
        fila.append(b);
      }
      c.append(p, fila);
    }
  }
  return { panel };
})();
const UTILIDADES_JUEGO = [{ titulo: 'Fans Of Paperwork: trucos', pinta: c => PW.dev.panel(c) }];

;
// Fans Of Paperwork · PRINCIPAL: la composición. Crea los adaptadores (almacén, reloj, sonido, retos), les pasa el azar a los casos de uso y
// arranca el lienzo, el bucle de cada fotograma (avanza el motor con el tiempo real y pinta) y los paneles de abajo. Es el único archivo que
// conoce todas las capas.
'use strict';
// pestana: la abierta (las del turno o las de la carrera, adaptadores/paneles.js); elegido: el trabajador al que se va a mandar a otro
// archivador (0 = ninguno); alto: el del lienzo, que crece en pantallas alargadas
PW.ui = { pestana: 'utiles', cortinilla: false, elegido: 0, t: 0, sucio: true, velocidad: 1, html: {}, alto: 960 };
// con el guardado del navegador bloqueado, leer localStorage lanza: se juega sin guardar y se dice
PW.almacenamiento = (() => { try { return window.localStorage; } catch (error) { console.warn('Paperwork: sin almacenamiento', error); return null; } })();
PW.avisosAlmacen = [];
PW.almacen = PW.creaAlmacenLocal(SAVE_KEY, PW.almacenamiento, (motivo, error) => { console.warn('Paperwork: guardado', motivo, error); PW.avisosAlmacen.push(motivo); },
  () => PW.nube.avisaCambio());   // la cuenta de core sube la partida a la nube (ADR 125)
PW.nube = PW.creaNube(PW.almacen, CUENTA);
PW.reloj = PW.creaReloj();
PW.sonido = PW.creaSonido(PW.almacen);
PW.retos = PW.creaRetos(PW.almacen, PW.reloj, n => PW.casos.ingresa(n));   // paga por los casos de uso (que se crean justo después)
PW.casos = PW.creaCasos({ almacen: PW.almacen, reloj: PW.reloj, azar: Math.random, retos: PW.retos });
// las mejoras de pago (ADR 125): las de la copia de este navegador desde el principio; las de la cuenta, en cuanto contesta
PW.mejorasPago = PW.creaMejorasPago({
  almacenamiento: PW.almacenamiento, clave: SAVE_KEY + '-mejoras', cuenta: CUENTA, juego: AJUSTES.id, desarrollo: !!NUCLEO.desarrollo, enLinea: () => navigator.onLine !== false,
  comprar: (titulo, html, alComprar, producto) => MONEDAS.compraReal(titulo, html, alComprar, producto),
  alCambiar: claves => { PW.casos.ponMejoras(PW.mejoras.de(claves)); PW.ui.sucio = true; },
});
PW.casos.ponMejoras(PW.mejoras.de(PW.mejorasPago.claves()));
// la cuenta de probador (ADR 146): dónde se enseña la tienda de euros y qué se limpia aquí tras resetear la cuenta desde el panel DEV
PW.probador = PW.creaProbador({ mejorasPago: PW.mejorasPago, probador: typeof PROBADOR !== 'undefined' ? PROBADOR : null, pagos: MEDIDOR_ANUNCIOS.sePuedeComprar });
hook('probador-reseteo', (que, lugar) => { PW.probador.alResetear(que, lugar); });
// el medidor de anuncios de core (ADR 123) con las cifras de Paperwork: lo guardado va en la carrera, y «Sin anuncios» es de la cuenta
PW.medidorAnuncios = MEDIDOR_ANUNCIOS.crea({
  config: PW.AJ.anuncios, anuncios: ANUNCIOS, guardado: PW.casos.anuncios, hoy: () => MEDIDOR_ANUNCIOS.fechas(new Date(PW.reloj.ahora())),
  sinAnuncios: () => PW.mejorasPago.tiene(MEDIDOR_ANUNCIOS.DERECHO), alCambiar: () => { PW.ui.sucio = true; },
}).valor;
PW.tiendaAnuncios = MEDIDOR_ANUNCIOS.creaTienda({
  oferta: PW.AJ.anuncios.sinAnuncios, derechos: PW.mejorasPago, sePuede: PW.probador.sePuedeComprar, idioma: () => NUCLEO.idioma,
  comprar: (titulo, html, alComprar, producto) => MONEDAS.compraReal(titulo, html, alComprar, producto),
});
PW.anuncioCorreo = PW.creaAnuncioCorreo({
  medidor: PW.medidorAnuncios, casos: PW.casos, abierto: () => PW.desbloqueos.tiene(PW.casos.partida, 'anuncios'), dura: PW.AJ.anuncios.oferta,
  alPagar: res => PW.botones.anuncio(res),
});

PW.principal = (() => {
  const CV = document.getElementById('cv'), CTX = CV.getContext('2d'), UI = document.getElementById('pw-ui');
  const V = { sc: 1, dpr: 1, W: 540, H: 960 }, ui = PW.ui;
  const PESTANAS = {
    utiles: (e, B) => PW.paneles.utiles(e, B), documentos: (e, B) => PW.paneles.documentos(e, B), trituradora: (e, B) => PW.paneles.trituradora(e, B),
    plantas: (e, B) => PW.panelesTurno.plantas(e, B), jefe: (e, B) => PW.panelesTurno.jefe(e, B),
    cofres: e => PW.paneles.cofres(e), despido: (e, B) => PW.panelesCarrera.despido(e, B), recuerdos: e => PW.panelesCarrera.recuerdos(e), meritos: (e, B) => PW.panelesCarrera.meritos(e, B),
    plan: e => PW.panelesCarrera.plan(e), equipo: (e, B) => PW.panelesCarrera.equipo(e, B), retos: () => PW.panelesCarrera.retos(), opciones: () => PW.panelesCarrera.opciones(),
  };
  // el sonido de cada suceso del motor (los que no salen, callan)
  const SONIDOS = { vistazo: 'hit', vacio: 'clank', nivel: 'levelup', planta: 'blip', trituradora: 'crown', despido: 'despido', estanteria: 'boom', correo: 'card', empujon: 'hit', 'intento-fin': 'sad', 'pedido-ok': 'crown', 'pedido-mal': 'sad', requisa: 'sad' };

  // el escenario ocupa todo el alto que haya: 540 de ancho de diseño y de 960 a 1280 de alto (un móvil alargado gana panel, no bandas vacías)
  function ajusta() {
    const bw = document.body.clientWidth, bh = document.body.clientHeight, pad = bw < 600 ? 0 : 24;
    const libreW = bw - pad * 2, libreH = bh - pad * 2;
    V.H = Math.round(Math.max(960, Math.min(1280, (V.W * libreH) / libreW)));
    const w = Math.max(200, Math.floor(Math.min(libreW, (libreH * V.W) / V.H))), h = Math.floor((w * V.H) / V.W);
    const st = document.getElementById('stage'); st.style.width = w + 'px'; st.style.height = h + 'px';
    V.sc = w / V.W; V.dpr = Math.min(window.devicePixelRatio || 1, 3); ui.alto = V.H;
    CV.width = Math.round(w * V.dpr); CV.height = Math.round(h * V.dpr);
    UI.style.height = V.H + 'px';
    UI.style.transform = `scale(${V.sc})`;
  }
  // pone el HTML de un trozo solo si cambió (así no se pierden los toques ni el desplazamiento)
  function pon(id, html) {
    if (ui.html[id] === html) return;
    ui.html[id] = html;
    document.getElementById(id).innerHTML = html;
  }
  function refresca() {
    const e = PW.casos.partida, B = PW.casos.bonos();
    // durante un intento contra la Trituradora no hay menús: es una pelea de jefe (y se vuelve al pasillo al acabar)
    const jefe = PW.trituradora.atascando(e);
    if (jefe) ui.pestana = 'utiles';
    UI.dataset.nivel = jefe ? 'jefe' : PW.paneles.enCarrera(ui.pestana) ? 'carrera' : 'turno';
    pon('pw-hud', PW.paneles.hud(e, B));
    pon('pw-acciones', PW.paneles.acciones(e, B));
    pon('pw-recursos', PW.panelesTurno.recursos(e, B));
    pon('pw-lateral', PW.panelesTurno.lateral(e, B));
    pon('pw-pestanas', PW.paneles.pestanas(e, B, ui.pestana));
    pon('pw-panel', PESTANAS[jefe ? 'jefe' : ui.pestana](e, B));
    pon('pw-oferta', jefe ? '' : PW.panelesAnuncios.oferta(PW.anuncioCorreo.oferta()));
    pon('pw-cortinilla', ui.cortinilla && PW.trituradora.lista(e) ? PW.panelesTurno.cortinilla(e, B) : '');
    ui.sucio = false;
  }
  function suenan(sucesos) {
    const ya = {};
    for (const s of sucesos) if (SONIDOS[s.t] && !ya[s.t]) { ya[s.t] = 1; PW.sonido.toca(SONIDOS[s.t]); }
  }
  let antes = 0, ultimoPanel = 0;
  function fotograma(ms) {
    const t = ms / 1000, dt = antes ? Math.min(1, t - antes) : 0;
    antes = t; ui.t = t;
    const sucesos = PW.casos.tick(dt * ui.velocidad);
    PW.anuncioCorreo.avanza(dt);   // la oferta del anuncio caduca con el reloj de verdad, no con el del truco de tiempo
    PW.efectos.sucesos(sucesos, t);
    suenan(sucesos);
    const k = V.sc * V.dpr;
    CTX.setTransform(k, 0, 0, k, 0, 0);
    PW.escena.pinta(CTX, PW.casos.partida, t);
    if (ui.sucio || t - ultimoPanel > 0.25) { ultimoPanel = t; refresca(); }
    requestAnimationFrame(fotograma);
  }
  // un toque en el lienzo: el correo, un trabajador de la fila (queda elegido para mandarlo) o un archivador (un vistazo, o el destino del elegido)
  function toca(ev, primero = true) {
    const r = CV.getBoundingClientRect(), x = (ev.clientX - r.left) / V.sc, y = (ev.clientY - r.top) / V.sc;
    // en plena pelea, cualquier toque en el lienzo empuja a la Trituradora
    if (PW.trituradora.atascando(PW.casos.partida)) { const s = PW.casos.toca(0).sucesos; PW.efectos.sucesos(s, ui.t); suenan(s); return; }
    const q = PW.escena.toque(PW.casos.partida, x, y);
    if (!q) return;
    if (q.que === 'correo') { if (primero) abreCorreo(); }
    else if (q.que === 'trabajador') { if (primero) { ui.elegido = ui.elegido === q.k ? 0 : q.k; PW.sonido.toca('select'); } }
    else if (ui.elegido) { if (primero) { PW.botones.cuenta(PW.casos.manda(ui.elegido, q.i)); ui.elegido = 0; } }
    else PW.efectos.sucesos(PW.casos.toca(q.i).sucesos, ui.t);
  }
  // con el dedo apoyado se sigue rebuscando donde esté (5 toques por segundo): no hace falta aporrear la pantalla
  let dedo = null;
  function mantiene(ev) {
    suelta();
    CV.setPointerCapture(ev.pointerId);   // el final del toque llega al lienzo aunque el dedo acabe fuera o salga algo encima
    dedo = { ev, reloj: setInterval(() => toca(dedo.ev, false), 200) };
  }
  function suelta() {
    if (dedo) clearInterval(dedo.reloj);
    dedo = null;
  }
  function abreCorreo() {
    const res = PW.casos.abreCorreo();
    if (!PW.botones.cuenta(res, 'pop')) return;
    const p = res.valor.pedido;
    if (p) { toast(tr('Pedido del CEO: vacía {n} archivadores en {t}', { n: p.n, t: PW.txt.tiempo(p.falta) }), true); return; }
    const racha = res.valor.racha ? ' · ' + tr('racha ×{r}', { r: PW.txt.num(1 + res.valor.racha * PW.AJ.racha.paso) }) : '';
    toast(res.valor.cofre ? tr('El CEO te manda un cofre por error') : tr('Correo del CEO: {n} de oro', { n: PW.txt.num(res.valor.oro) }) + racha, true);
    if (PW.anuncioCorreo.llega(res.valor.oro)) ui.sucio = true;   // unos segundos para multiplicarlo con un anuncio
  }
  function bienvenida(v) {
    if (!v || !(v.oro > 0 || v.paquetes > 0 || v.cofres > 0)) return;
    const num = PW.txt.num, partes = [tr('{n} de oro', { n: num(v.oro) })];
    if (v.paquetes) partes.push(tr('{n} paquetes del sindicato', { n: num(v.paquetes) }));
    if (v.cofres) partes.push(tr('{c} cofres', { c: num(v.cofres) }));
    confirmBox(tr('MIENTRAS NO ESTABAS'), tr('En {t} fuera, tu equipo ha conseguido: {lista}.', { t: PW.txt.tiempo(v.segundos), lista: partes.join(', ') }), '', null, tr('A REBUSCAR'));
  }
  // lo que el almacén no ha podido leer o guardar se dice una vez, en cuanto hay pantalla
  const AVISO_ALMACEN = {
    'sin-almacenamiento': () => tr('Este navegador no deja guardar: la partida se perderá al cerrar'),
    'no-guarda': () => tr('No se ha podido guardar la partida'),
    ilegible: () => tr('La partida guardada no se podía leer: se ha apartado una copia'),
  };
  function avisaAlmacen() {
    const motivo = PW.avisosAlmacen.shift();
    if (motivo) toast(AVISO_ALMACEN[motivo]());
  }
  function arranca() {
    ajusta();
    window.addEventListener('resize', ajusta);
    PW.arte.precarga();
    bienvenida(PW.casos.arranca().valor.vuelta);
    PW.mejorasPago.refresca();   // lo que diga la cuenta manda sobre la copia (una compra en otro aparato, un reembolso)
    avisaAlmacen();
    setInterval(avisaAlmacen, 5000);
    PW.botones.engancha(UI);
    CV.addEventListener('pointerdown', ev => { if (typeof audioInit === 'function') audioInit(); toca(ev); mantiene(ev); });
    CV.addEventListener('pointermove', ev => { if (dedo) dedo.ev = ev; });
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) CV.addEventListener(fin, suelta);
    window.addEventListener('blur', suelta);
    UI.addEventListener('pointerdown', () => { if (typeof audioInit === 'function') audioInit(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { suelta(); PW.casos.sale(); } else bienvenida(PW.casos.entra()); });
    setInterval(() => { try { musicUpdate(); } catch (e) { /* la música nunca debe parar el juego */ } }, 200);
    document.getElementById('carga').remove();
    requestAnimationFrame(fotograma);
    if (typeof NUCLEO !== 'undefined' && NUCLEO.listo) NUCLEO.listo();
  }
  return { arranca };
})();
PW.principal.arranca();
