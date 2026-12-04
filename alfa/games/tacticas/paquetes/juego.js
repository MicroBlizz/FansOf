// Fans Of · paquete games/tacticas/paquetes/juego.js (construir, ADR 276): 45 archivos; la tabla de líneas va en games/tacticas/paquetes/juego.js.lineas.json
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
// Fans Of · Arte: los colores del campo de cada facción (los usan los dos juegos)
'use strict';
// tu mitad del campo cambia según la facción
const THEMES = {
  animales:  { grad: ['#6eb646', '#70c24b', '#5aae3b'], greens: ['#4f9a35', '#5fae3e', '#86cf5a', '#3f8a2d', '#9bdc6a'], hedge: ['#3f8a35', '#5fae4a'], cap: '#e2463b', capDot: '#fff', title: ['#5fae3e', '#7cc957'] },
  nomuertos: { grad: ['#6a9a52', '#587f4c', '#4c6e47', '#3d5a40'], greens: ['#3e5e3a', '#4f7046', '#62815a', '#33502f', '#6f8f62'], hedge: ['#2f4a35', '#466b4a'], cap: '#8a4fd0', capDot: '#c8ffe0', title: ['#4c6e47', '#62815a'] },
  streamers: { grad: ['#5fae62', '#58a660', '#4b9658'], greens: ['#3f8a4a', '#4f9a55', '#7ac76a', '#357a40', '#8fd87a'], hedge: ['#357852', '#4f9a68'], cap: '#a855f7', capDot: '#f5d0fe', title: ['#4f9a55', '#6fbf6a'] },
  heroes:    { grad: ['#8cbf4a', '#94c652', '#7fb342'], greens: ['#6f9a35', '#86b043', '#a6cf5e', '#5f8a2d', '#b8dc70'], hedge: ['#5d8a35', '#7aa848'], cap: '#f59e0b', capDot: '#fff7d6', title: ['#86b043', '#a6cf5e'] },
  ciber:     { grad: ['#4f8068', '#46735e', '#3a604f'], greens: ['#2f5a48', '#3e6b56', '#5a8a72', '#26493b', '#6a9c84'], hedge: ['#28463f', '#3d6359'], cap: '#22e3ff', capDot: '#e0faff', title: ['#3e6b56', '#5a8a72'] },
  memes:     { grad: ['#7acb48', '#80d24e', '#6cc03e'], greens: ['#5aae3b', '#6cc04a', '#96df66', '#4a9a32', '#a8ec74'], hedge: ['#3f9a35', '#62bd4c'], cap: '#ff3df0', capDot: '#fff', title: ['#6cc04a', '#96df66'] },
  gamer:     { grad: ['#58b06a', '#5cb870', '#4ea464'], greens: ['#3f8f50', '#4fa060', '#7bcf86', '#358045', '#8fdc96'], hedge: ['#2f7a4a', '#4a9a62'], cap: '#22c55e', capDot: '#fff', title: ['#4fa060', '#7bcf86'] },
  olvidados: { grad: ['#93a36a', '#8a9a62', '#7b8b56'], greens: ['#6f7f4a', '#7f8f55', '#9aa86a', '#5f6f3f', '#a8b478'], hedge: ['#5f6f45', '#7d8c5a'], cap: '#a16207', capDot: '#fde68a', title: ['#7f8f55', '#9aa86a'] },
  pop:       { grad: ['#6cc04a', '#72c850', '#62b440'], greens: ['#4f9a35', '#62b440', '#8fd86a', '#438a2d', '#a2e47c'], hedge: ['#3f8a35', '#5fae4a'], cap: '#dc2626', capDot: '#fff', title: ['#62b440', '#8fd86a'] },
};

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
// Fans of Rumble · Las cifras de las unidades: vida, daño, alcance y velocidad, el equilibrio por facción y las pasivas. Son de este juego: cambiarlas aquí no toca al TD.
'use strict';
// vida, daño, alcance, velocidad… de cada unidad (core solo fija qué unidades hay y en qué orden)
// Animales Locos
Object.assign(CFG.units, {
    squirrel: { hp: 150, dmg: 15, cd: 0.9, range: 8,   speed: 52, r: 12, sight: 120 },
    fox:      { hp: 200, dmg: 18, cd: 1.2, range: 8,   speed: 42, r: 14, sight: 130, stealth: 8, surprise: 3, restealth: 3 },
    bunny:    { hp: 500, dmg: 25, cd: 1.1, range: 10,  speed: 36, r: 20, sight: 150, jumpCd: 8, jumpDmg: 50, jumpR: 72, jumpRange: 210 },
    beaver:   { hp: 100, dmg: 180, cd: 1, range: 6,  speed: 58, r: 12, sight: 140, buildings: true, kamikaze: true, splash: 50, splashDmg: 60 },
    meercat:  { hp: 190, dmg: 8,  cd: 1.0, range: 8,   speed: 32, r: 12, sight: 110, healer: true, heal: 14, healCd: 1.7, healR: 95 },
    junkcoon: { hp: 240, dmg: 26, cd: 1.7, range: 115, speed: 36, r: 14, sight: 150, ranged: 'trash', splash: 42 },
    mechavaca:{ hp: 950, dmg: 24, cd: 1.3, range: 10,  speed: 26, r: 22, sight: 140, eject: 'vaca' },
    vaca:     { hp: 160, dmg: 12, cd: 0.9, range: 8,   speed: 46, r: 12, sight: 120 },
    // v0.9.15: mata-sanadores (saltan por encima de la primera línea a por el sanador o el tirador)
    huron: { hp: 230, dmg: 24, cd: 0.9, range: 8, speed: 50, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// No-Muertos
Object.assign(CFG.units, {
    necrolord:   { hp: 560, dmg: 26, cd: 1.4, range: 100, speed: 32, r: 18, sight: 150, ranged: 'shadow', summon: 'skeleton', summonN: 2, summonCd: 8 },
    skeleton:    { hp: 75,  dmg: 12, cd: 0.8, range: 6,   speed: 52, r: 9,  sight: 110 },
    zombie:      { hp: 140, dmg: 16, cd: 1.1, range: 8,   speed: 32, r: 12, sight: 110 },
    ghostmage:   { hp: 170, dmg: 28, cd: 1.5, range: 110, speed: 36, r: 13, sight: 150, ranged: 'frost', slow: { f: 0.5, t: 1.2 } },
    banshee:     { hp: 220, dmg: 18, cd: 1.2, range: 80,  speed: 38, r: 13, sight: 140, ranged: 'wave', splash: 34, pulse: { cd: 7, r: 80, stun: 1.2, kind: 'daze', text: '¡AAAAAH!', color: 'rgba(230,220,255,.9)', tc: '#e6dcff', sfx: 'wail' } },
    skullknight: { hp: 520, dmg: 32, cd: 1.3, range: 10,  speed: 36, r: 18, sight: 140, slow: { f: 0.5, t: 1.6 } },
    stitchbrute: { hp: 1050, dmg: 50, cd: 1.4, range: 10, speed: 27, r: 24, sight: 140, buildings: true, deathBlast: { r: 70, dmg: 90 } },
    sombra: { hp: 220, dmg: 26, cd: 1.0, range: 8, speed: 46, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Streamers
Object.assign(CFG.units, {
    // Streamers
    twitchking:  { hp: 600, dmg: 30, cd: 1.1, range: 10,  speed: 36, r: 19, sight: 150, aura: { r: 110, mult: 1.3 } },
    subswarm:    { hp: 110, dmg: 14, cd: 0.8, range: 6,   speed: 54, r: 9,  sight: 110 },
    hypebeast:   { hp: 360, dmg: 22, cd: 0.65, range: 8,   speed: 54, r: 12, sight: 130 },
    viralbot:    { hp: 190, dmg: 20, cd: 1.1, range: 110, speed: 38, r: 13, sight: 150, ranged: 'clip', stunOnHit: 0.4 },
    snackmom:    { hp: 220, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 16, healCd: 1.7, healR: 95 },
    hypetrain:   { hp: 580, dmg: 50, cd: 1.3, range: 8,   speed: 48, r: 18, sight: 140, buildings: true },
    banhammer:   { hp: 1000, dmg: 32, cd: 1.4, range: 12,  speed: 26, r: 21, sight: 140, knock: 22, cleave: { r: 38, f: 0.7 } },
    hater: { hp: 240, dmg: 24, cd: 0.95, range: 8, speed: 48, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Héroes
Object.assign(CFG.units, {
    // Héroes
    epicchampion:{ hp: 640, dmg: 32, cd: 1.2, range: 10,  speed: 36, r: 20, sight: 150, teamFight: { cd: 8, r: 110 } },
    cupidarcher: { hp: 125, dmg: 15, cd: 0.8, range: 115, speed: 44, r: 11, sight: 150, ranged: 'arrow' },
    hoplite:     { hp: 160, dmg: 16, cd: 1.0, range: 14,  speed: 36, r: 11, sight: 120 },
    shieldmaiden:{ hp: 420, dmg: 18, cd: 1.1, range: 10,  speed: 34, r: 15, sight: 130, armor: 0.35 },
    thundergod:  { hp: 240, dmg: 28, cd: 1.6, range: 105, speed: 34, r: 15, sight: 150, chain: { n: 2, r: 75, f: 0.7 } },
    medusa:      { hp: 240, dmg: 18, cd: 1.2, range: 90,  speed: 36, r: 13, sight: 140, ranged: 'venom', pulse: { cd: 8, r: 90, stun: 1.4, kind: 'stone', text: '¡MIRADA DE PIEDRA!', color: 'rgba(200,215,190,.95)', tc: '#d4f5c4', sfx: 'womp' } },
    minotaur:    { hp: 950, dmg: 38, cd: 1.4, range: 10,  speed: 30, r: 21, sight: 140, charge: { dist: 70, mult: 2.2, stun: 0.8 } },
    arpia: { hp: 210, dmg: 26, cd: 0.95, range: 8, speed: 50, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Ciberpunks
Object.assign(CFG.units, {
    // Ciberpunks
    cybermarine: { hp: 560, dmg: 13, cd: 0.45, range: 100, speed: 34, r: 19, sight: 150, ranged: 'bullet', summon: 'drone', summonN: 2, summonCd: 9, summonDrop: true },
    drone:       { hp: 80,  dmg: 8,  cd: 0.6, range: 90,  speed: 50, r: 8,  sight: 140, ranged: 'bullet' },
    nanobot:     { hp: 70,  dmg: 9,  cd: 0.7, range: 6,   speed: 56, r: 8,  sight: 110 },
    cyberninja:  { hp: 280, dmg: 24, cd: 0.8, range: 8,   speed: 46, r: 12, sight: 150, blink: { cd: 5, dist: 80 } },
    techdroid:   { hp: 200, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 14, healCd: 1.7, healR: 95 },
    hackerkid:   { hp: 150, dmg: 12, cd: 1.0, range: 90,  speed: 40, r: 11, sight: 140, ranged: 'code', hack: { cd: 8, r: 170, t: 3.5 } },
    neonsniper:  { hp: 150, dmg: 60, cd: 2.4, range: 170, speed: 34, r: 12, sight: 190, ranged: 'snipe' },
    siegemech:   { hp: 820, dmg: 38, cd: 2.0, range: 120, speed: 24, r: 22, sight: 150, ranged: 'shell', splash: 45 },
    dron: { hp: 190, dmg: 24, cd: 0.8, range: 8, speed: 54, r: 12, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Memes
Object.assign(CFG.units, {
    // Memes
    memelord:    { hp: 540, dmg: 24, cd: 1.2, range: 90,  speed: 34, r: 18, sight: 150, ranged: 'card', viral: { cd: 7 } },
    suchdog:     { hp: 150, dmg: 16, cd: 0.8, range: 8,   speed: 56, r: 11, sight: 120 },
    gifblaster:  { hp: 200, dmg: 11, cd: 0.45, range: 100, speed: 44, r: 12, sight: 140, ranged: 'gif' },
    synthcat:    { hp: 210, dmg: 24, cd: 1.4, range: 100, speed: 36, r: 13, sight: 140, ranged: 'note', splash: 36 },
    trollbot:    { hp: 680, dmg: 16, cd: 1.0, range: 8,   speed: 34, r: 16, sight: 130, taunt: { r: 110 } },
    stonks:      { hp: 460, dmg: 30, cd: 1.1, range: 8,   speed: 40, r: 14, sight: 140, buildings: true, stonks: { step: 0.15, max: 10 } },
    chonkcat:    { hp: 1100, dmg: 26, cd: 1.4, range: 10, speed: 26, r: 23, sight: 140, pulse: { cd: 6, r: 55, stun: 0.6, dmg: 30, kind: 'daze', text: '¡SE SIENTA!', color: 'rgba(255,220,150,.95)', tc: '#ffd28a', sfx: 'slam' } },
    clickbait: { hp: 220, dmg: 25, cd: 0.95, range: 8, speed: 48, r: 14, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Comunidad Gamer
Object.assign(CFG.units, {
    // Comunidad Gamer (v0.9.13)
    progamer:    { hp: 560, dmg: 17, cd: 0.7, range: 10,  speed: 38, r: 18, sight: 150, combo: { n: 4, mult: 3, stun: 0.6 } },
    noobs:       { hp: 90,  dmg: 11, cd: 0.9, range: 6,   speed: 48, r: 10, sight: 110 },
    speedrunner: { hp: 230, dmg: 28, cd: 0.8, range: 8,   speed: 70, r: 12, sight: 140, buildings: true },
    modder:      { hp: 200, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 15, healCd: 1.7, healR: 95 },
    coleccionista:{ hp: 210, dmg: 24, cd: 1.25, range: 110, speed: 36, r: 13, sight: 150, ranged: 'disc', bounce: 0.6 },
    ragequitter: { hp: 480, dmg: 24, cd: 1.0, range: 8,   speed: 40, r: 15, sight: 130, deathBlast: { r: 70, dmg: 100, txt: '¡RAGE QUIT!', rgb: '255,90,90', c1: '#ff6b6b', c2: '#ffd0d0', tc: '#ff8a8a' } },
    recreativa:  { hp: 950, dmg: 26, cd: 1.3, range: 10,  speed: 26, r: 22, sight: 140, eject: 'noobs', ejectN: 2, ejectTxt: '¡INSERT COIN!' },
    campero: { hp: 250, dmg: 24, cd: 1.0, range: 8, speed: 44, r: 14, sight: 140, stealth: 4, leap: { range: 250, cd: 9, mult: 2 } },
});
// Olvidados
Object.assign(CFG.units, {
    // Olvidados (v0.9.13)
    vikingo:     { hp: 620, dmg: 26, cd: 1.1, range: 10,  speed: 34, r: 19, sight: 150, shieldUp: { cd: 8, r: 100, amt: 80, t: 6 } },
    swarmbug:    { hp: 65,  dmg: 10, cd: 0.6, range: 6,   speed: 60, r: 8,  sight: 110 },
    vikingsquad: { hp: 170, dmg: 15, cd: 1.0, range: 10,  speed: 38, r: 11, sight: 120 },
    retromarine: { hp: 230, dmg: 9,  cd: 0.4, range: 100, speed: 36, r: 13, sight: 150, ranged: 'bullet' },
    ghostagent:  { hp: 170, dmg: 62, cd: 2.4, range: 165, speed: 36, r: 12, sight: 190, ranged: 'snipe', stealth: 8, surprise: 2, restealth: 3 },
    rockracer:   { hp: 420, dmg: 36, cd: 1.3, range: 95,  speed: 56, r: 16, sight: 150, buildings: true, ranged: 'missile' },
    titanbeta:   { hp: 1150, dmg: 34, cd: 1.4, range: 12, speed: 26, r: 23, sight: 140, fury: { f: 0.5, mult: 1.5, spd: 1.3 } },
    espia: { hp: 220, dmg: 26, cd: 0.95, range: 8, speed: 48, r: 13, sight: 140, leap: { range: 250, cd: 9, mult: 2 } },
});
// Cultura Pop
Object.assign(CFG.units, {
    // Cultura Pop (v0.9.13)
    directora:   { hp: 520, dmg: 22, cd: 1.1, range: 95,  speed: 34, r: 18, sight: 150, ranged: 'wave', action: { cd: 8, r: 110, t: 4 } },
    extras:      { hp: 70,  dmg: 9,  cd: 0.7, range: 6,   speed: 54, r: 9,  sight: 110 },
    doble:       { hp: 300, dmg: 22, cd: 0.8, range: 8,   speed: 46, r: 12, sight: 150, blink: { cd: 5, dist: 80, col: '#ffcb3d', ring: 'rgba(255,203,61,.9)', txt: '¡ACROBACIA!' } },
    detective:   { hp: 190, dmg: 18, cd: 1.1, range: 110, speed: 36, r: 12, sight: 150, ranged: 'bullet', mark: { t: 4, f: 0.25 } },
    heroe:       { hp: 520, dmg: 26, cd: 1.0, range: 8,   speed: 44, r: 14, sight: 140, armor: 0.3 },
    spoiler:     { hp: 230, dmg: 16, cd: 1.1, range: 80,  speed: 38, r: 13, sight: 140, ranged: 'paper', pulse: { cd: 7, r: 85, stun: 1.3, kind: 'daze', text: '¡SPOILER!', color: 'rgba(255,240,180,.95)', tc: '#ffe9a8', sfx: 'wail' } },
    kaiju:       { hp: 1100, dmg: 40, cd: 1.5, range: 12, speed: 25, r: 24, sight: 140, buildings: true, cleave: { r: 44, f: 0.6 } },
    paparazzi: { hp: 220, dmg: 22, cd: 1.0, range: 8, speed: 48, r: 13, sight: 140, flash: 1, leap: { range: 250, cd: 9, mult: 2 } },
});
// Microblizz
Object.assign(CFG.units, {
    becario:  { hp: 130, dmg: 13, cd: 1.0, range: 8,   speed: 44, r: 12, sight: 120 },
    starbot:  { hp: 170, dmg: 18, cd: 1.3, range: 105, speed: 36, r: 14, sight: 150, ranged: 'plasma' },
    fallen:   { hp: 800, dmg: 34, cd: 1.6, range: 10,  speed: 26, r: 21, sight: 170, buildings: true },
    cajabotin:  { hp: 320, dmg: 10, cd: 1.0, range: 8,  speed: 30, r: 15, sight: 120, eject: 'becario', ejectN: 3, ejectTxt: '¡BOTÍN!' },
    soportebot: { hp: 200, dmg: 8,  cd: 1.0, range: 8,  speed: 30, r: 13, sight: 110, healer: true, heal: 14, healCd: 1.8, healR: 95 },
    parchebot:  { hp: 760, dmg: 22, cd: 1.3, range: 10, speed: 28, r: 20, sight: 140, armor: 0.3 },    // 6-11-2026: SurvivalBot, el jefe de Microblizz que sale de su sede en el Modo Jefe (14f-jefes-campo.js): golpes en área y «crunch», que congela
    survivalbot: { hp: 2600, dmg: 48, cd: 1.5, range: 12, speed: 24, r: 26, sight: 170, armor: 0.2, knock: 20, cleave: { r: 48, f: 0.6 },
      pulse: { cd: 8, r: 120, stun: 3, kind: 'ip', text: '¡CRUNCH!', color: 'rgba(159,179,214,.9)', tc: '#cfe0ff', sfx: 'womp' } },
});
// Phony
Object.assign(CFG.units, {
    // Phony (v0.9.13)
    descargabot: { hp: 110, dmg: 12, cd: 0.9, range: 6,   speed: 50, r: 11, sight: 110 },
    licenciabot: { hp: 230, dmg: 22, cd: 1.2, range: 105, speed: 36, r: 13, sight: 150, ranged: 'contract', life: 22 },
    plusbot:     { hp: 210, dmg: 8,  cd: 1.0, range: 8,   speed: 30, r: 13, sight: 110, healer: true, heal: 15, healCd: 1.8, healR: 95 },
    cobradlc:    { hp: 520, dmg: 40, cd: 1.3, range: 8,   speed: 40, r: 16, sight: 140, buildings: true, steal: 0.4 },
    servidorbot: { hp: 900, dmg: 24, cd: 1.3, range: 10,  speed: 26, r: 21, sight: 140, pulse: { cd: 9, r: 75, stun: 1, kind: 'daze', text: '¡SIN CONEXIÓN!', color: 'rgba(120,170,255,.95)', tc: '#a9c8ff', sfx: 'womp' } },
    remasterbot: { hp: 700, dmg: 30, cd: 1.3, range: 10,  speed: 30, r: 20, sight: 140, remaster: 0.5 },
});

// v0.9.20: ajuste de equilibrio por facción, medido con miles de partidas automáticas (facción contra facción).
// Multiplica la vida (hp) y el daño (dmg) de TODAS las unidades de esa facción, juegue quien juegue con ella. 1 = sin cambios.
const FAC_BAL = {
  animales:  { hp: 1.32, dmg: 1.25 },
  nomuertos: { hp: 0.80, dmg: 0.88 },
  streamers: { hp: 1.00, dmg: 1.00 },
  heroes:    { hp: 1.05, dmg: 1.04 },
  ciber:     { hp: 0.95, dmg: 0.94 },
  memes:     { hp: 0.92, dmg: 0.94 },
  gamer:     { hp: 1.38, dmg: 1.33 },
  olvidados: { hp: 1.07, dmg: 1.06 },
  pop:       { hp: 1.09, dmg: 1.08 },
};

// pasivas de facción: sus números y sus textos
Object.assign(CFG, {
  passives: {
    animales:  { name: 'RABIA', radius: 85, perAlly: 0.10, maxStacks: 5 },   // +10 % de daño por aliado cerca, máx +50 %
    nomuertos: { name: 'RENACER', hpFrac: 0.6, delay: 1.1 },                 // cada unidad revive una vez con el 60 % de vida
    streamers: { name: 'HYPE', per: 3, step: 0.05, max: 5 },                 // cada 5 bajas, +5 % de velocidad de ataque (máx +25 %)
    heroes:    { name: 'EXPERIENCIA', per: 3, step: 0.05, max: 5 },           // cada 4 bajas, +5 % de vida y daño (máx nivel 5)
    ciber:     { name: 'ESCUDOS', frac: 0.25, delay: 3, regen: 0.5 },         // escudo del 25 % de la vida; se recarga tras 3 s sin daño
    memes:     { name: 'RNG', muts: [                                         // mutación al azar al salir
      { id: 'giant', txt: '¡GIGANTE!', color: '#ffb347', hp: 1.5, dmg: 1.25, speed: 0.85, cd: 1, scale: 1.3 },
      { id: 'turbo', txt: '¡TURBO!', color: '#ffe14d', hp: 1, dmg: 1, speed: 1.4, cd: 0.75, scale: 1 },
      { id: 'glass', txt: '¡DE CRISTAL!', color: '#9ff0ff', hp: 0.6, dmg: 1.6, speed: 1, cd: 1, scale: 1 },
      { id: 'normal', txt: 'normal…', color: '#d1d5db', hp: 1, dmg: 1, speed: 1, cd: 1, scale: 1 },
    ] },
    e: { name: 'DESPIDOS RENTABLES', refund: 0.4 },                          // cada bot despedido devuelve el 40 % de su coste
    // v0.9.13
    olvidados: { name: 'NOSTALGIA', t: 3 },                                  // las torres enemigas tardan 3 s en acordarse de cada unidad
    pop: { name: 'SECUELA', chance: 0.3, hp: 0.5, scale: 0.82 },             // 3 de cada 10 vuelven en versión «2», más pequeña y con media vida
    gamer: { name: 'COMUNIDAD', step: 0.05, max: 6 },                        // +5 % de daño por cada tipo distinto de unidad en el campo (hasta +30 %)
    phony: { name: 'SUSCRIPCIÓN OBLIGATORIA', every: 20, take: 0.5, gain: 1 },   // cada 20 s te cobra 0,5 de CAOS
  },
});

;
// Fans of Rumble: Tácticas · DATOS: héroes, técnicas, objetos, enemigos y mundos. El balance del combate está en ajustes.js.
'use strict';

/* el ritmo del combate (AJUSTES) está en js/ajustes.js */

/* ---------- héroes: los líderes de cada facción ---------- */
const HEROES = {
  bunny:        { fac: 'animales',  rol: 'Luchador',     hp: 420, mp: 40, atk: 30, def: 12, mag: 10, spd: 11, tec: ['saltoCaos', 'rabia'],          gemas: 0 },
  epicchampion: { fac: 'heroes',    rol: 'Caballero',    hp: 400, mp: 45, atk: 28, def: 16, mag: 14, spd: 9,  tec: ['tajoEpico', 'gritoHeroico'],   gemas: 0 },
  twitchking:   { fac: 'streamers', rol: 'Sanador',      hp: 300, mp: 70, atk: 18, def: 9,  mag: 24, spd: 10, tec: ['donacion', 'baneo'],           gemas: 0 },
  necrolord:    { fac: 'nomuertos', rol: 'Mago oscuro',  hp: 290, mp: 80, atk: 16, def: 8,  mag: 28, spd: 8,  tec: ['drenaje', 'levantar'],         gemas: 0 },
  cybermarine:  { fac: 'ciber',     rol: 'Artillero',    hp: 380, mp: 50, atk: 26, def: 14, mag: 16, spd: 9,  tec: ['rafaga', 'plasma'],            gemas: 150 },
  memelord:     { fac: 'memes',     rol: 'Comodín',      hp: 320, mp: 60, atk: 20, def: 10, mag: 24, spd: 10, tec: ['ruleta', 'stonks'],            gemas: 150 },
  progamer:     { fac: 'gamer',     rol: 'Velocista',    hp: 300, mp: 50, atk: 27, def: 9,  mag: 14, spd: 13, tec: ['combo', 'energetica'],        gemas: 250 },
  vikingo:      { fac: 'olvidados', rol: 'Defensor',     hp: 480, mp: 40, atk: 32, def: 14, mag: 8,  spd: 8,  tec: ['hachazo', 'provocar'],         gemas: 250 },
  directora:    { fac: 'pop',       rol: 'Controladora', hp: 310, mp: 70, atk: 18, def: 10, mag: 26, spd: 10, tec: ['corten', 'remake'],            gemas: 300 },
};
const HEROE_ORDEN = ['bunny', 'epicchampion', 'twitchking', 'necrolord', 'cybermarine', 'memelord', 'progamer', 'vikingo', 'directora'];

/* ---------- técnicas (gastan CAOS) ----------
   a: 'enemigo' | 'enemigos' | 'aliado' | 'grupo' | 'caido' | 'yo'
   st: la estadística que usa (atk o mag) · pow: multiplicador · golpes: veces que pega */
const TECNICAS = {
  saltoCaos:    { nombre: 'Salto caótico',  mp: 12, a: 'enemigos', st: 'atk', pow: 0.85, sfx: 'jump', fx: 'slam', desc: 'Salta encima de todos los enemigos.' },
  rabia:        { nombre: 'Rabia',          mp: 10, a: 'grupo', mejora: 'atk', turnos: 3, sfx: 'hype', desc: 'Todo el grupo pega más fuerte 3 turnos.' },
  tajoEpico:    { nombre: 'Tajo épico',     mp: 10, a: 'enemigo', st: 'atk', pow: 2.1, sfx: 'slam', fx: 'tajo', caosGrupo: 6, desc: 'Un golpe enorme a un enemigo. Inspira: todo el grupo gana 6 CAOS.' },
  gritoHeroico: { nombre: 'Grito heroico',  mp: 14, a: 'grupo', mejora: 'def', turnos: 3, sfx: 'horn', desc: 'El grupo recibe menos daño 3 turnos.' },
  donacion:     { nombre: 'Donación',       mp: 14, a: 'grupo', st: 'mag', cura: 1.4, sfx: 'heal', desc: 'Cura a todo el grupo.' },
  baneo:        { nombre: 'Baneo',          mp: 10, a: 'enemigo', st: 'mag', pow: 0.9, aturde: 0.75, sfx: 'zap', fx: 'rayo', desc: 'Daño y suele dejar al enemigo sin turno.' },
  drenaje:      { nombre: 'Drenaje',        mp: 10, a: 'enemigo', st: 'mag', pow: 1.6, roba: 0.5, sfx: 'wail', fx: 'alma', desc: 'Daño mágico y te curas la mitad.' },
  levantar:     { nombre: 'Levantar caídos', mp: 22, a: 'caido', revive: 0.5, sfx: 'revive', desc: 'Revive a un aliado con media vida.' },
  rafaga:       { nombre: 'Ráfaga',         mp: 16, a: 'enemigos', st: 'atk', pow: 0.6, golpes: 2, sfx: 'gun', fx: 'balas', desc: 'Dos ráfagas a todos los enemigos.' },
  plasma:       { nombre: 'Escudo plasma',  mp: 12, a: 'grupo', mejora: 'def', turnos: 2, cura: 0.6, st: 'mag', sfx: 'shield', desc: 'Escudo y una cura pequeña al grupo.' },
  ruleta:       { nombre: 'Ruleta RNG',     mp: 12, a: 'enemigos', ruleta: true, sfx: 'roll', desc: 'Puede pasar cualquier cosa. De verdad.' },
  stonks:       { nombre: 'Stonks',         mp: 8,  a: 'enemigo', st: 'mag', pow: 1.2, oro: 15, sfx: 'hype', fx: 'rayo', desc: 'Daño y ganas oro.' },
  combo:        { nombre: 'Combo x3',       mp: 12, a: 'enemigo', st: 'atk', pow: 0.8, golpes: 3, sfx: 'hit', fx: 'tajo', desc: 'Tres golpes rápidos.' },
  energetica:   { nombre: 'Energética',     mp: 14, a: 'grupo', mejora: 'prisa', turnos: 3, sfx: 'levelup', desc: 'El grupo se llena la barra más rápido.' },
  hachazo:      { nombre: 'Hachazo',        mp: 12, a: 'enemigo', st: 'atk', pow: 2.4, sfx: 'slam', fx: 'tajo', desc: 'Golpe brutal a un enemigo.' },
  provocar:     { nombre: 'Provocar',       mp: 8,  a: 'yo', mejora: 'provoca', turnos: 3, extra: 'def', sfx: 'horn', desc: 'Los enemigos le atacan a él, y aguanta más.' },
  corten:       { nombre: '¡Corten!',       mp: 20, a: 'enemigos', aturde: 0.5, sfx: 'clank', desc: 'Puede dejar sin turno a todos los enemigos.' },
  remake:       { nombre: 'Remake',         mp: 14, a: 'aliado', st: 'mag', cura: 2.6, limpia: true, sfx: 'heal', desc: 'Gran cura a un aliado y le quita males.' },
};

/* ---------- objetos ---------- */
const OBJETOS = {
  botiquin: { nombre: 'Botiquín',               a: 'aliado', curaFija: 250, precio: 40,  desc: 'Cura 250 de vida.' },
  bebida:   { nombre: 'Bebida energética',      a: 'aliado', caos: 40,      precio: 60,  desc: 'Devuelve 40 de CAOS.' },
  pizza:    { nombre: 'Pizza de oficina',       a: 'grupo',  curaFija: 180, precio: 120, desc: 'Cura 180 a todo el grupo.' },
  contrato: { nombre: 'Contrato de readmisión', a: 'caido',  revive: 0.5,   precio: 150, desc: 'Revive a un aliado con media vida.' },
};
const OBJETO_ORDEN = ['botiquin', 'bebida', 'pizza', 'contrato'];

/* ---------- enemigos ----------
   acc: lo que pueden hacer, con su peso (cuanto más alto, más a menudo)
   t: 'golpe' (a uno) · 'todos' · 'curar' (a un aliado) · 'robar' (oro) · 'bajar' (ataque del grupo) · 'aturdir' · 'llamar' (invoca) · 'drenar' */
const ENEMIGOS = {
  // Microblizz
  becario:    { hp: 80,   atk: 16, def: 4,  spd: 9,  xp: 6,  oro: 8,  acc: [{ t: 'golpe', n: 'Grapadora', pow: 1, p: 3 }, { t: 'golpe', n: 'Café derramado', pow: 1.3, p: 1 }] },
  starbot:    { hp: 100,  atk: 20, def: 6,  spd: 11, xp: 8,  oro: 10, acc: [{ t: 'golpe', n: 'Láser', pow: 1, p: 3, sfx: 'laser' }] },
  fallen:     { hp: 140,  atk: 26, def: 6,  spd: 7,  xp: 10, oro: 12, acc: [{ t: 'golpe', n: 'Carta de despido', pow: 1.4, p: 2, sfx: 'despido' }, { t: 'golpe', n: 'Empujón', pow: 0.9, p: 2 }] },
  cajabotin:  { hp: 160,  atk: 14, def: 12, spd: 8,  xp: 12, oro: 25, acc: [{ t: 'robar', n: 'Cobro sorpresa', pow: 0.8, p: 2, sfx: 'despido' }, { t: 'golpe', n: 'Tapazo', pow: 1, p: 2 }] },
  soportebot: { hp: 110,  atk: 10, def: 8,  spd: 10, xp: 10, oro: 12, acc: [{ t: 'curar', n: 'Parche de soporte', pow: 1.8, p: 2, sfx: 'heal' }, { t: 'golpe', n: 'Ticket cerrado', pow: 1, p: 1 }] },
  parchebot:  { hp: 260,  atk: 22, def: 18, spd: 6,  xp: 18, oro: 20, acc: [{ t: 'todos', n: 'Actualización obligatoria', pow: 0.6, p: 1, sfx: 'zap' }, { t: 'golpe', n: 'Parche pesado', pow: 1.1, p: 2 }] },
  // No-Muertos corrompidos
  skeleton:   { hp: 120,  atk: 24, def: 6,  spd: 11, xp: 10, oro: 12, corrupto: true, acc: [{ t: 'golpe', n: 'Huesazo', pow: 1, p: 1 }] },
  zombie:     { hp: 190,  atk: 26, def: 8,  spd: 6,  xp: 12, oro: 12, corrupto: true, acc: [{ t: 'drenar', n: 'Mordisco', pow: 1.1, p: 2 }, { t: 'golpe', n: 'Abrazo', pow: 0.9, p: 1 }] },
  ghostmage:  { hp: 130,  atk: 22, def: 6,  spd: 9,  xp: 14, oro: 14, corrupto: true, acc: [{ t: 'todos', n: 'Niebla helada', pow: 0.7, p: 2, sfx: 'wail' }, { t: 'golpe', n: 'Toque fantasma', pow: 1, p: 1 }] },
  banshee:    { hp: 140,  atk: 22, def: 6,  spd: 10, xp: 14, oro: 14, corrupto: true, acc: [{ t: 'bajar', n: 'Grito triste', p: 1, sfx: 'wail' }, { t: 'golpe', n: 'Chillido', pow: 1, p: 2 }] },
  skullknight:{ hp: 280,  atk: 32, def: 16, spd: 7,  xp: 22, oro: 24, corrupto: true, acc: [{ t: 'golpe', n: 'Espadazo', pow: 1.3, p: 2, sfx: 'slam' }, { t: 'golpe', n: 'Golpe de escudo', pow: 0.9, p: 1 }] },
  // Streamers corrompidos
  subswarm:   { hp: 100,  atk: 24, def: 4,  spd: 14, xp: 12, oro: 14, corrupto: true, acc: [{ t: 'golpe', n: 'Spam', pow: 0.9, p: 1, sfx: 'blip' }] },
  hypebeast:  { hp: 170,  atk: 32, def: 8,  spd: 10, xp: 16, oro: 18, corrupto: true, acc: [{ t: 'golpe', n: 'Hype', pow: 1.2, p: 1, sfx: 'hype' }] },
  viralbot:   { hp: 160,  atk: 28, def: 8,  spd: 10, xp: 16, oro: 18, corrupto: true, acc: [{ t: 'todos', n: 'Contenido viral', pow: 0.7, p: 2, sfx: 'zap' }, { t: 'golpe', n: 'Notificación', pow: 1, p: 1 }] },
  snackmom:   { hp: 150,  atk: 18, def: 8,  spd: 9,  xp: 14, oro: 16, corrupto: true, acc: [{ t: 'curar', n: 'Merienda', pow: 2, p: 2, sfx: 'heal' }, { t: 'golpe', n: 'Zapatillazo', pow: 1.1, p: 1 }] },
  hypetrain:  { hp: 320,  atk: 34, def: 12, spd: 7,  xp: 24, oro: 26, corrupto: true, acc: [{ t: 'todos', n: 'Tren del hype', pow: 0.9, p: 1, sfx: 'horn' }, { t: 'golpe', n: 'Atropello', pow: 1.2, p: 1 }] },
  banhammer:  { hp: 280,  atk: 40, def: 14, spd: 6,  xp: 24, oro: 26, corrupto: true, acc: [{ t: 'aturdir', n: 'Martillo de baneo', pow: 1, p: 1, sfx: 'slam' }, { t: 'golpe', n: 'Martillazo', pow: 1.3, p: 2, sfx: 'slam' }] },
  // jefes
  e_base:     { nombre: 'SurvivalBot', jefe: true, esc: 1.1, hp: 1400, atk: 30, def: 14, spd: 7, xp: 60, oro: 120, gemas: 10, acc: [
    { t: 'golpe', n: 'Láser de los ojos', pow: 1.3, p: 3, sfx: 'eyelaser' }, { t: 'todos', n: 'Despido masivo', pow: 0.8, p: 2, sfx: 'boom' }, { t: 'llamar', n: 'Contratar becarios', que: 'becario', p: 1, sfx: 'summon' }] },
  necrolord:  { nombre: 'NecroLord corrupto', jefe: true, esc: 1.55, corrupto: true, hp: 2000, atk: 36, def: 14, spd: 8, xp: 90, oro: 160, gemas: 15, acc: [
    { t: 'drenar', n: 'Drenaje de almas', pow: 1.3, p: 3, sfx: 'wail' }, { t: 'todos', n: 'Lluvia de lápidas', pow: 0.85, p: 2, sfx: 'boom' }, { t: 'llamar', n: 'Levantar esqueleto', que: 'skeleton', p: 1, sfx: 'summon' }] },
  twitchking: { nombre: 'StreamKing corrupto', jefe: true, esc: 1.5, corrupto: true, hp: 2600, atk: 42, def: 16, spd: 9, xp: 120, oro: 200, gemas: 20, acc: [
    { t: 'aturdir', n: 'Baneo permanente', pow: 0.9, p: 2, sfx: 'zap' }, { t: 'todos', n: 'Raid', pow: 0.9, p: 2, sfx: 'horn' }, { t: 'curar', n: 'Donación de bots', pow: 3, p: 1, sfx: 'heal', yo: true }] },
  ceo:        { nombre: 'El CEO', jefe: true, esc: 1.95, hp: 3400, atk: 48, def: 20, spd: 10, xp: 200, oro: 400, gemas: 40, acc: [
    { t: 'todos', n: 'Despido masivo', pow: 1, p: 3, sfx: 'boom' }, { t: 'bajar', n: 'Recortes', p: 1, sfx: 'despido' }, { t: 'curar', n: 'Bonus de directivo', pow: 3, p: 1, sfx: 'levelup', yo: true },
    { t: 'llamar', n: 'Llamar a seguridad', que: 'fallen', p: 1, sfx: 'summon' }] },
};

/* ---------- mundos (nombres e historias de la campaña de Fans of Rumble) ---------- */
const MUNDOS = [
  { nombre: 'Oficinas de Microblizz', fondo: 'oficina', musica: 'boss0', historia: 'Microblizz, una empresa millonaria, ha comprado el estudio que hacía tus juegos favoritos. Lo primero: despedir a la gente y poner robots.', niveles: [
    { nombre: 'La compra', e: ['becario', 'becario', 'starbot'] },
    { nombre: 'Cartas de despido', e: ['becario', 'fallen', 'starbot'] },
    { nombre: 'Cierre del estudio', e: ['soportebot', 'cajabotin', 'fallen'] },
    { nombre: 'SurvivalBot', e: ['becario', 'e_base', 'becario'], jefe: true }] },
  { nombre: 'Cementerio de juegos', fondo: 'cementerio', musica: 'boss1', historia: 'Aquí entierra Microblizz los juegos que cierra. Los No-Muertos trabajan para ellos… sin cobrar.', niveles: [
    { nombre: 'Tumbas sin nombre', e: ['skeleton', 'zombie', 'skeleton'] },
    { nombre: 'Fosa de las horas extra', e: ['ghostmage', 'zombie', 'banshee'] },
    { nombre: 'Mausoleo de juegos cerrados', e: ['banshee', 'skullknight', 'ghostmage'] },
    { nombre: 'NecroLord corrupto', e: ['skeleton', 'necrolord', 'skeleton'], jefe: true }] },
  { nombre: 'Plató Abandonado', fondo: 'plato', musica: 'boss2', historia: 'Un plató vacío. Microblizz compró el canal, echó al público y ahora solo pone anuncios.', niveles: [
    { nombre: 'Directo sin audio', e: ['subswarm', 'hypebeast', 'subswarm'] },
    { nombre: 'Caída del chat', e: ['viralbot', 'snackmom', 'hypebeast'] },
    { nombre: 'Oleada de baneos', e: ['viralbot', 'banhammer', 'hypetrain'] },
    { nombre: 'StreamKing corrupto', e: ['subswarm', 'twitchking', 'snackmom'], jefe: true }] },
  { nombre: 'Sede de Microblizz', fondo: 'sede', musica: 'boss6', historia: 'La planta 99. Aquí se decide qué juego se cierra cada lunes. El CEO te está esperando… en su sillón de masaje.', niveles: [
    { nombre: 'Recepción', e: ['parchebot', 'soportebot', 'starbot'] },
    { nombre: 'Sala de juntas', e: ['fallen', 'cajabotin', 'parchebot', 'soportebot'] },
    { nombre: 'El despacho del CEO', e: ['becario', 'ceo', 'becario'], jefe: true }] },
];

/* ---------- MONETIZACIÓN ----------
   Precios y productos en un solo sitio. En el prototipo las compras y los anuncios son simulados;
   para publicar, solo hay que conectar pagar() y verAnuncio() de juego.js con Google Play / App Store y AdMob. */
const TIENDA = {
  gemas: [
    { id: 'gemas_s', nombre: 'Puñado de gemas', gemas: 80,   extra: 0,   precio: '0,99 €' },
    { id: 'gemas_m', nombre: 'Bolsa de gemas',  gemas: 450,  extra: 50,  precio: '4,99 €', destacado: 'MÁS VENDIDO' },
    { id: 'gemas_l', nombre: 'Cofre de gemas',  gemas: 1000, extra: 200, precio: '9,99 €' },
    { id: 'gemas_xl', nombre: 'Caja fuerte del CEO', gemas: 2200, extra: 600, precio: '19,99 €', destacado: 'MEJOR VALOR' },
  ],
  ofertas: [
    { id: 'pack_inicio', nombre: 'Pack de inicio', precio: '2,99 €', unaVez: true, desc: '300 gemas, 5 botiquines, 2 contratos y MemeLord desbloqueado.', da: { gemas: 300, items: { botiquin: 5, contrato: 2 }, heroe: 'memelord' } },
    { id: 'sin_anuncios', nombre: 'Sin anuncios', precio: '3,99 €', unaVez: true, desc: 'Las recompensas de los anuncios se cobran al momento, sin verlos.', da: { sinAnuncios: true } },
    { id: 'pase', nombre: 'Pase de temporada', precio: '4,99 €', unaVez: true, desc: 'Doble de oro en todos los combates, para siempre.', da: { pase: true } },
  ],
  anunciosDia: 3,          // anuncios con premio al día en la tienda
  gemasAnuncio: 15,
  diario: [ { oro: 50 }, { oro: 80 }, { gemas: 10 }, { items: { botiquin: 2 } }, { oro: 150 }, { items: { contrato: 1 } }, { gemas: 40 } ],
};

;
// Fans of Rumble: Tácticas · MAQUETA (píxeles): un pincel que pinta píxel a píxel en un lienzo pequeño (con tramas, como el pixel art
// hecho a mano), las ayudas de imagen (ampliar sin emborronar, desenfocar por zonas, brillos de luz) y la perspectiva del suelo.
'use strict';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const trama = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
const azarFijo = (x, y = 0, s = 0) => { let h = Math.imul(x ^ 0x9e3779b9, 374761393) ^ Math.imul(y + s * 7919, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function rgbDe(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const u32 = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const u32De = (hex, a = 255) => { const [r, g, b] = rgbDe(hex); return u32(r, g, b, a); };
const rampa = (...hex) => hex.map(h => u32De(h));
// el tono de una rampa (de la sombra a la luz) para una luz de 0 a 1, con trama: las medias tintas salen a cuadritos
function tono(r, luz, x, y) {
  const n = r.length - 1, v = Math.min(1, Math.max(0, luz)) * n; let i = Math.floor(v);
  if (v - i > trama(x, y)) i++;
  return r[Math.min(n, i)];
}

/* ---------- el pincel ---------- */
class Pincel {
  constructor(w, h) {
    this.w = w; this.h = h; this.c = lienzo(w, h); this.ctx = this.c.getContext('2d');
    this.img = this.ctx.createImageData(w, h); this.d = new Uint32Array(this.img.data.buffer);
  }
  px(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  lee(x, y) { return this.d[y * this.w + x]; }
  rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y)), x1 = Math.min(this.w, Math.floor(x + w)), y1 = Math.min(this.h, Math.floor(y + h));
    if (x1 <= x0) return; for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, j * this.w + x1);
  }
  // degradado vertical con trama entre varios colores
  degradado(x, y, w, h, hexes) {
    const r = rampa(...hexes);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, tono(r, j / Math.max(1, h - 1), x + i, y + j));
  }
  // relleno de un polígono [x, y, x, y…]; c es un color o una función (x, y) → color
  poli(p, c) {
    let y0 = Infinity, y1 = -Infinity; for (let i = 1; i < p.length; i += 2) { y0 = Math.min(y0, p[i]); y1 = Math.max(y1, p[i]); }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, Math.ceil(y1)); y++) {
      const cy = y + 0.5, xs = [];
      for (let i = 0, n = p.length / 2; i < n; i++) {
        const ax = p[i * 2], ay = p[i * 2 + 1], bx = p[((i + 1) % n) * 2], by = p[((i + 1) % n) * 2 + 1];
        if ((ay <= cy && by > cy) || (by <= cy && ay > cy)) xs.push(ax + (cy - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(this.w, Math.round(xs[k + 1])); x++) this.px(x, y, typeof c === 'function' ? c(x, y) : c);
    }
  }
  elipse(cx, cy, rx, ry, c) {
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 0.0001))));
      for (let i = -w; i <= w; i++) this.px(cx + i, cy + j, typeof c === 'function' ? c(cx + i, cy + j, i / (rx || 1), j / (ry || 1)) : c);
    }
  }
  linea(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // aclara (f > 1) u oscurece (f < 1) lo que ya hay pintado; con trama, para que no se note un borde recto
  luz(x, y, w, h, f, borde = 0) {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) {
      if (borde && (i - x < borde || x + w - 1 - i < borde) && trama(i, j) < 0.5) continue;
      const v = this.d[j * this.w + i], k = f;
      const r = Math.min(255, (v & 255) * k), g = Math.min(255, ((v >> 8) & 255) * k), b = Math.min(255, ((v >> 16) & 255) * k);
      this.d[j * this.w + i] = u32(r, g, b, (v >>> 24) & 255);
    }
  }
  // un texto pequeño sin suavizar (cada píxel, o está o no está)
  texto(s, x, y, tam, c, fuente = FONT_D) {
    const t = lienzo(this.w, this.h), tx = t.getContext('2d');
    tx.font = tam + 'px ' + fuente; tx.textAlign = 'center'; tx.textBaseline = 'middle'; tx.fillStyle = '#fff'; tx.fillText(tr(s), x, y);
    const d = tx.getImageData(0, 0, t.width, t.height).data;
    for (let i = 0; i < this.w * this.h; i++) if (d[i * 4 + 3] > 120) this.d[i] = c;
  }
  fin() { this.ctx.putImageData(this.img, 0, 0); return this.c; }
}

/* ---------- ayudas de imagen ---------- */
// amplía un dibujo de píxeles por un número entero sin suavizar: todos los píxeles salen iguales y nítidos
function ampliar(src, n) {
  const a = lienzo(src.width * n, src.height * n), x = a.getContext('2d');
  x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, a.width, a.height);
  return a;
}
// ¿sabe el navegador desenfocar en el canvas? (se prueba de verdad: algunos aceptan la orden y no hacen nada)
const FILTRO = (() => {
  try { const c = lienzo(5, 5), x = c.getContext('2d'); x.filter = 'blur(1px)'; x.fillStyle = '#fff'; x.fillRect(2, 2, 1, 1); return x.getImageData(1, 2, 1, 1).data[3] > 0; }
  catch (e) { return false; }
})();
// copia desenfocada (r en píxeles del lienzo). Sin filter: se reduce y se amplía suavizando, dos veces
function desenfocar(src, r) {
  const out = lienzo(src.width, src.height), x = out.getContext('2d');
  if (r <= 0) { x.drawImage(src, 0, 0); return out; }
  if (FILTRO) { x.filter = `blur(${r}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; return out; }
  let cur = src;
  for (const f of [r * 0.8, r * 1.6]) {
    const s = lienzo(src.width / Math.max(1.5, f), src.height / Math.max(1.5, f)), sx = s.getContext('2d');
    sx.imageSmoothingQuality = 'high'; sx.drawImage(cur, 0, 0, s.width, s.height);
    const b = lienzo(src.width, src.height), bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(s, 0, 0, b.width, b.height); cur = b;
  }
  x.drawImage(cur, 0, 0); return out;
}
// pinta src sobre dst solo donde dice un degradado vertical: paradas = [[y de 0 a 1, opacidad], …]
function conMascara(dst, src, paradas) {
  const t = lienzo(dst.width, dst.height), x = t.getContext('2d');
  x.drawImage(src, 0, 0, t.width, t.height); x.globalCompositeOperation = 'destination-in';
  const g = x.createLinearGradient(0, 0, 0, t.height); for (const [y, a] of paradas) g.addColorStop(Math.min(1, Math.max(0, y)), `rgba(0,0,0,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, t.width, t.height);
  dst.getContext('2d').drawImage(t, 0, 0);
}
// brillos de luz ya hechos (se pintan con 'lighter', que suma luz): uno suave y otro como un disco desenfocado
const BRILLOS = {};
function brillo(col, disco = false) {
  const id = col + (disco ? 'd' : ''); if (BRILLOS[id]) return BRILLOS[id];
  const c = lienzo(64, 64), x = c.getContext('2d'), [r, g, b] = rgbDe(col), k = (a) => `rgba(${r},${g},${b},${a})`;
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (disco) { gr.addColorStop(0, k(0.5)); gr.addColorStop(0.7, k(0.42)); gr.addColorStop(0.86, k(0.28)); gr.addColorStop(1, k(0)); }
  else { gr.addColorStop(0, k(1)); gr.addColorStop(0.22, k(0.55)); gr.addColorStop(0.55, k(0.16)); gr.addColorStop(1, k(0)); }
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return (BRILLOS[id] = c);
}
function pintaBrillo(c, col, x, y, r, a, disco = false, ry = r) {
  if (a <= 0) return; const prev = c.globalAlpha; c.globalAlpha = a; c.drawImage(brillo(col, disco), x - r, y - ry, r * 2, ry * 2); c.globalAlpha = prev;
}

/* ---------- la perspectiva de la maqueta (igual en todos los mundos) ---------- */
const PW = 270, PH = 480;                          // el decorado en píxeles: cada uno ocupa 2 × 2 de la escena de 540 × 960
const PARED_Y = 172;                               // donde el fondo toca el suelo (en píxeles del decorado)
const HOR = -200, KX = 20, KZ = 19267, PCX = 135;  // la cámara: el horizonte queda muy arriba, así el suelo se ve casi desde arriba
const V_PARED = KZ / (PARED_Y - HOR);
const uDe = X => (X - PCX) * KX / (PARED_Y - HOR);                                         // de una x del fondo a baldosas
const sueloXY = (u, v) => { const den = KZ / v; return [PCX + u * den / KX, den + HOR]; };   // de baldosas a píxeles
// pinta el suelo: col(u, v, X, Y, du, dv, s) da el color de cada píxel (u: de lado a lado; s: distancia a la pared)
function pintaSuelo(p, col) {
  for (let Y = PARED_Y; Y < PH; Y++) {
    const den = Y - HOR, v = KZ / den, du = KX / den, dv = KZ / (den * den);
    for (let X = 0; X < PW; X++) p.px(X, Y, col((X - PCX) * du, v, X, Y, du, dv, V_PARED - v));
  }
}
// un ventanal con ciudad: o = { x, w, y, h, cielo: [colores], lejos, cerca, bordeCerca, luces: [colores], marco: rampa, sol }
function ventanal(p, o) {
  const x0 = o.x, x1 = o.x + o.w, y0 = o.y, y1 = o.y + o.h;
  p.rect(x0 - 3, y0 - 3, o.w + 6, o.h + 6, u32De('#0a030c'));
  p.degradado(x0, y0, o.w, o.h, o.cielo);
  if (o.estrellas) for (let i = 0; i < o.w * o.h / 90; i++) { const sx = x0 + Math.floor(azarFijo(i, x0) * o.w), sy = y0 + Math.floor(azarFijo(x0, i) * o.h * 0.5); p.px(sx, sy, azarFijo(i, 9) < 0.3 ? u32De('#ffffff') : u32De('#9aa8ff')); }
  if (o.sol) {
    const [sx, sy, r, cols] = o.sol;
    p.elipse(sx, sy, r, r, (x, y, i, j) => { const d = Math.hypot(i, j); return d < 0.55 ? u32De(cols[0]) : d < 0.82 ? u32De(cols[1]) : (d < 0.95 || trama(x, y) > 0.5) ? u32De(cols[2]) : u32De(cols[3]); });
  }
  for (let x = x0; x < x1; x++) {
    const h = 18 + Math.floor(azarFijo(Math.floor(x / 5), 3 + x0) * 26);
    for (let y = y1 - h; y < y1; y++) p.px(x, y, (y - (y1 - h)) < 1 ? u32De(o.bordeLejos) : u32De(o.lejos));
  }
  let bx = x0;
  while (bx < x1) {
    const bw = 7 + Math.floor(azarFijo(bx, 9) * 9), h = 26 + Math.floor(azarFijo(bx, 5) * 50), top = y1 - h;
    for (let x = bx; x < Math.min(x1, bx + bw); x++) for (let y = top; y < y1; y++) {
      let c = u32De(o.cerca);
      if (x === bx) c = u32De(o.bordeCerca);
      if (y > top + 2 && (x - bx) % 3 === 1 && (y - top) % 4 === 1 && x < bx + bw - 1 && azarFijo(x, y) < 0.42) c = u32De(azarFijo(y, x) < 0.8 ? o.luces[0] : o.luces[1]);
      p.px(x, y, c);
    }
    if (azarFijo(bx, 2) < 0.35) p.linea(bx + 2, top - 1, bx + 2, top - 6, u32De(o.cerca));
    bx += bw + (azarFijo(bx, 7) < 0.3 ? 2 : 0);
  }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {   // brillo del cristal
    const k = ((x - x0) + (y - y0) * 0.7) % 52; if (k < 3 || (k > 7 && k < 8.5)) { const c = p.lee(x, y); p.px(x, y, u32(Math.min(255, (c & 255) * 1.22 + 10), Math.min(255, ((c >> 8) & 255) * 1.22 + 10), Math.min(255, ((c >> 16) & 255) * 1.22 + 10))); }
  }
  const M = o.marco, mx = x0 + Math.floor(o.w / 2) - 1;
  p.rect(mx, y0, 3, o.h, u32De('#12050d')); p.rect(mx, y0, 1, o.h, M[2]);
  p.rect(x0, y0 + 34, o.w, 3, u32De('#12050d')); p.rect(x0, y0 + 34, o.w, 1, M[2]);
  for (let x = x0 - 1; x <= x1; x++) { p.px(x, y0 - 1, M[3]); p.px(x, y1, M[1]); }
  for (let y = y0 - 1; y <= y1; y++) { p.px(x0 - 1, y, M[3]); p.px(x1, y, M[1]); }
  p.rect(x0 - 4, y1 + 2, o.w + 8, 3, M[2]); p.rect(x0 - 4, y1 + 2, o.w + 8, 1, M[4]); p.rect(x0 - 4, y1 + 5, o.w + 8, 1, M[0]);
}
// una hoja: rombo alargado desde (x, y) en el ángulo a, con la mitad que mira a la luz más clara y el nervio oscuro
function hoja(p, r, x, y, a, largo, ancho, luz) {
  const ca = Math.cos(a), sa = Math.sin(a), mx = x + ca * largo * 0.45, my = y + sa * largo * 0.45, px = -sa * ancho, py = ca * ancho;
  const tx = x + ca * largo, ty = y + sa * largo;
  p.poli([x, y, mx + px, my + py, tx, ty], (X, Y) => tono(r, luz + 0.12, X, Y));
  p.poli([x, y, mx - px, my - py, tx, ty], (X, Y) => tono(r, luz - 0.18, X, Y));
  p.linea(x, y, x + ca * largo * 0.8, y + sa * largo * 0.8, r[0]);
}
// planta en maceta (maceta del color de la rampa m)
function planta(p, x0, base, hojas, m) {
  p.linea(x0 + 10, base - 18, x0 + 9, base - 58, u32De('#3a2410')); p.linea(x0 + 11, base - 18, x0 + 12, base - 46, u32De('#5a3a18'));
  for (let i = 0; i < 13; i++) {
    const y = base - 26 - (i % 7) * 8 - azarFijo(i, 2) * 6, a = (i % 2 ? -0.5 : -2.6) + (azarFijo(i, 4) - 0.5) * 0.9;
    hoja(p, hojas, x0 + 10, y, a, 12 + azarFijo(i, 5) * 6, 4.5, Math.cos(a) < 0 ? 0.62 : 0.4);
  }
  p.poli([x0 + 1, base - 18, x0 + 19, base - 18, x0 + 16, base, x0 + 4, base], (x, y) => tono(m, 0.4 + (x < x0 + 6 ? 0.25 : 0) - (y - base + 18) * 0.012, x, y));
  p.rect(x0, base - 20, 21, 3, m[4]); p.rect(x0, base - 17, 21, 1, m[1]);
}

;
// Fans of Rumble: Tácticas · MAQUETA (mundos 1): la Sede de Microblizz (el despacho del CEO al atardecer) y las Oficinas de Microblizz
// (de noche, con fluorescentes y pantallas). Cada mundo dice cómo se pinta en píxeles y qué luces, rayos y polvo lleva encima.
'use strict';
const MUNDOS_MAQUETA = {};
const PAL = {
  madera: rampa('#14060f', '#22091a', '#331226', '#461a34', '#5e2644', '#7a3656'),
  oro: rampa('#3a2410', '#6a4818', '#a07028', '#d6a03a', '#ffd36a', '#fff0b0'),
  marmolA: rampa('#140a1c', '#21132c', '#2f1d3c', '#47304f', '#6e4c62', '#a87868', '#e0a878'),
  marmolB: rampa('#10071a', '#1a0f25', '#261833', '#3c2846', '#5f4058', '#946a60', '#c99470'),
  junta: rampa('#24160a', '#3a2610', '#5e4218', '#8a6424', '#c0902e', '#ecc060'),
  alfombra: rampa('#1e060c', '#3a0a14', '#5e1420', '#8a222c', '#b8363a', '#e2604a', '#ff9a6a'),
  sillon: rampa('#2a0610', '#4a0c18', '#6e1a24', '#962a30', '#c4443c', '#ec7a52'),
  hojas: rampa('#0e2a16', '#1a4424', '#2a6a34', '#4a9a44', '#7cc85a'),
  pared: rampa('#141626', '#1d2034', '#272c46', '#343a5a', '#454d72', '#5d6890'),
  acero: rampa('#1a1c28', '#2a2e40', '#3e4460', '#5a6284', '#8892b4', '#c4ccec'),
  moqueta: rampa('#0c0e1a', '#141828', '#1c2238', '#283048', '#38425e', '#4e5a7a', '#6e7c9e'),
  pantalla: rampa('#06202c', '#0a3a4e', '#126278', '#1e94b0', '#5ad0e8', '#c4f6ff'),
};
const VENTANAS_SEDE = [{ x: 10, w: 82 }, { x: 178, w: 82 }];
const VEN_Y = 24, VEN_H = 126;

/* =========================================================
   SEDE DE MICROBLIZZ · el despacho del CEO, planta 99, al atardecer
   ========================================================= */
const SOL_INC = 0.45;   // el sol entra bajo por detrás y a la izquierda: la luz avanza hacia la cámara y hacia la derecha
function luzSede(u, v, s) {
  let l = 0.22;
  for (const w of VENTANAS_SEDE) {
    const ua = uDe(w.x), ub = uDe(w.x + w.w), um = (ua + ub) / 2, inc = s * SOL_INC, abre = s * 0.03, fuerza = w.x < PCX ? 0.66 : 0.4;
    if (s > 0.3 && u > ua + inc - abre && u < ub + inc + abre) {
      let f = Math.exp(-(s - 0.3) / 13) * fuerza;
      if (Math.abs(u - (um + inc)) < 0.16 + s * 0.008) f *= 0.22;            // sombra del parteluz
      if (Math.abs(s - 4.6) < 0.3 || Math.abs(s - 8.8) < 0.34) f *= 0.3;     // sombras del travesaño
      l += f;
    }
    if (s < 3.2 && u > ua && u < ub && Math.abs(u - um) > 0.12) l += 0.3 * Math.pow(1 - s / 3.2, 1.6);   // reflejo del ventanal
  }
  l += 0.22 * Math.exp(-((u + 0.8) ** 2 + ((v - 50.8) * 1.4) ** 2) / 1.6);   // la lámpara de la mesa
  if (s < 0.9) l *= 0.45 + 0.6 * s;
  return l;
}
function pintaSede() {
  const p = new Pincel(PW, PH), R = PAL;
  // pared de madera, techo con focos, moldura y rodapié
  for (let y = 0; y < PARED_Y; y++) for (let x = 0; x < PW; x++) {
    let l = 0.34 + 0.12 * Math.sin((y / PARED_Y) * Math.PI);
    const k = (x + 7) % 22; if (k === 0) l = 0.08; else if (k === 1) l = 0.62; else if (k === 2) l += 0.08;
    p.px(x, y, tono(R.madera, l, x, y));
  }
  p.rect(0, 0, PW, 10, u32De('#0c0412'));
  for (const fx of [24, 80, 135, 190, 246]) { p.rect(fx - 4, 6, 9, 2, u32De('#ffd36a')); p.rect(fx - 2, 6, 5, 2, u32De('#fff6d8')); }
  for (let x = 0; x < PW; x++) { p.px(x, 10, R.oro[4]); p.px(x, 11, R.oro[2]); p.px(x, 12, R.oro[1]); p.px(x, 13, R.oro[0]); }
  p.rect(0, PARED_Y - 6, PW, 6, u32De('#12050d'));
  for (let x = 0; x < PW; x++) { p.px(x, PARED_Y - 7, R.oro[4]); p.px(x, PARED_Y - 6, R.oro[2]); }
  // ventanales al atardecer (el de la izquierda, con el sol)
  for (const w of VENTANAS_SEDE) ventanal(p, { x: w.x, w: w.w, y: VEN_Y, h: VEN_H, cielo: ['#2a1446', '#4a1d5e', '#7a2a6a', '#b33f6a', '#e8644f', '#ff9a4c', '#ffc46a'],
    lejos: '#7a3466', bordeLejos: '#9a4a72', cerca: '#3a1842', bordeCerca: '#2a0f32', luces: ['#ffcf6b', '#ff8a5a'], marco: R.oro,
    sol: w.x < PCX ? [w.x + 30, VEN_Y + VEN_H - 30, 17, ['#fff6d0', '#ffe08a', '#ffc46a', '#ff9a4c']] : null });
  // panel con el emblema dorado de Microblizz
  const x0 = 98, x1 = 172; p.rect(x0, 18, x1 - x0, PARED_Y - 26, u32De('#1a0712'));
  for (let x = x0; x < x1; x++) { p.px(x, 18, R.oro[3]); p.px(x, PARED_Y - 9, R.oro[1]); }
  for (let y = 18; y < PARED_Y - 8; y++) { p.px(x0, y, R.oro[3]); p.px(x1 - 1, y, R.oro[1]); }
  p.elipse(135, 62, 25, 25, u32De('#20102c'));
  p.elipse(135, 62, 24, 24, (x, y, i, j) => Math.hypot(i, j) > 0.88 ? R.oro[1] : tono(R.oro, 0.62 - (i + j) * 0.28, x, y));
  p.texto('M', 136, 65, 30, R.oro[0]); p.texto('M', 135, 64, 30, u32De('#4a1d0c'));
  // suelo de mármol con juntas doradas y la alfombra roja
  pintaSuelo(p, (u, v, X, Y, du, dv, s) => {
    const l = luzSede(u, v, s), au = Math.abs(u);
    if (au < 1.0) {
      if (au > 0.84) return tono(R.oro, l * 1.05 + (au > 0.97 ? -0.15 : 0), X, Y);
      const fu = ((u + 0.5) * 1.2) % 1, fv = (v * 0.9) % 1, rombo = Math.abs(Math.abs(fu) - 0.5) + Math.abs(fv - 0.5) < 0.17;
      return tono(R.alfombra, l + (rombo ? 0.1 : 0) - (au > 0.76 ? 0.08 : 0), X, Y);
    }
    const fu = u - Math.floor(u), fv = v - Math.floor(v);
    if (fu < du * 1.1 || fv < dv * 1.1) return tono(R.junta, l * 0.8, X, Y);
    const par = (Math.floor(u) + Math.floor(v)) & 1, sem = azarFijo(Math.floor(u) + 50, Math.floor(v) + 50);
    const vena = sem > 0.45 && Math.abs(Math.sin((u * 1.7 + v * 1.1 + sem * 6) * Math.PI + Math.sin(v * 2.6 + sem * 9) * 1.2)) < 0.035;
    return tono(par ? R.marmolA : R.marmolB, l + (vena ? 0.12 : 0) + (fv < dv * 3 ? 0.05 : 0), X, Y);
  });
  // el sillón de masaje y la mesa
  const sx0 = 116, sx1 = 154, sy0 = 98, sy1 = 136;
  p.elipse(135, 100, 13, 8, (x, y, i) => tono(R.sillon, 0.45 + Math.abs(i) * 0.25 + (y < 96 ? 0.2 : 0), x, y));
  for (let y = sy0; y < sy1; y++) for (let x = sx0; x < sx1; x++) {
    const bx = Math.min(x - sx0, sx1 - 1 - x), l = 0.32 + (bx < 3 ? 0.32 : bx < 6 ? 0.12 : 0) + (y < sy0 + 3 ? 0.2 : 0);
    p.px(x, y, (x - sx0) % 7 === 3 && (y - sy0) % 7 === 3 ? R.sillon[0] : tono(R.sillon, l, x, y));
  }
  for (let y = sy0; y < sy1; y += 4) { p.px(sx0, y, R.oro[4]); p.px(sx1 - 1, y, R.oro[4]); }
  const mx0 = 96, mx1 = 174;
  for (let x = mx0; x < mx1; x++) for (let y = 128; y < 134; y++) p.px(x, y, tono(R.madera, 0.62 + (y === 128 ? 0.3 : 0) - (y - 128) * 0.04, x, y));
  for (let x = mx0; x < mx1; x++) { p.px(x, 134, R.oro[4]); p.px(x, 135, R.oro[2]); }
  for (let y = 136; y < 178; y++) for (let x = mx0 + 1; x < mx1 - 1; x++) p.px(x, y, tono(R.madera, 0.3 + (x < mx0 + 3 ? 0.18 : 0), x, y));
  for (const [a, b] of [[mx0 + 5, mx0 + 34], [mx1 - 34, mx1 - 5]]) {
    for (let x = a; x < b; x++) { p.px(x, 141, R.madera[0]); p.px(x, 170, R.madera[4]); }
    for (let y = 141; y < 171; y++) { p.px(a, y, R.madera[0]); p.px(b, y, R.madera[4]); }
    p.rect((a + b) / 2 - 3, 152, 7, 2, R.oro[4]); p.px((a + b) / 2 - 3, 153, R.oro[1]);
  }
  p.rect(mx0, 177, mx1 - mx0, 3, R.madera[0]);
  p.rect(104, 125, 9, 3, R.oro[2]); p.rect(107, 117, 2, 8, R.oro[3]);
  p.elipse(108, 116, 7, 4, (x, y, i, j) => tono(R.oro, 0.62 - j * 0.3 - i * 0.1, x, y)); p.rect(101, 117, 15, 1, R.oro[1]);
  p.rect(118, 121, 13, 7, u32De('#efe4d0')); for (let y = 122; y < 128; y += 2) p.rect(118, y, 13, 1, u32De('#bfb09a')); p.rect(127, 122, 3, 2, u32De('#d8323a'));
  p.rect(133, 124, 15, 4, R.oro[3]); p.rect(133, 124, 15, 1, R.oro[5]); p.rect(136, 126, 9, 1, R.oro[0]);
  p.rect(151, 121, 12, 7, u32De('#3f8f46')); p.rect(151, 121, 12, 1, u32De('#7cd07a')); p.rect(155, 121, 3, 7, u32De('#e8e0c0'));
  planta(p, 3, 176, R.hojas, R.oro);
  // caja fuerte con la copa de un juego que ya han cerrado
  for (let y = 140; y < 177; y++) for (let x = 244; x < 267; x++) p.px(x, y, tono(R.oro, 0.38 + (x < 246 ? 0.3 : 0) + (y < 142 ? 0.25 : 0) - (x > 264 ? 0.2 : 0), x, y));
  p.elipse(256, 156, 6, 6, (x, y, i, j) => Math.hypot(i, j) > 0.75 ? R.oro[5] : u32De('#2a1608'));
  p.linea(256, 156, 259, 153, R.oro[5]); p.rect(262, 152, 2, 9, R.oro[5]);
  p.elipse(255, 129, 6, 4, (x, y, i) => tono(R.oro, 0.7 - i * 0.3, x, y)); p.rect(254, 132, 3, 5, R.oro[3]); p.rect(251, 137, 9, 3, R.oro[2]);
  return p.fin();
}
// los haces de sol: salen del ventanal y bajan hasta la mancha de luz del suelo
function rayosSede(x) {
  for (const w of VENTANAS_SEDE) {
    const fuerza = w.x < PCX ? 1 : 0.55;
    for (const [f0, f1, k] of [[0.03, 0.16, 0.8], [0.2, 0.3, 1.25], [0.33, 0.47, 0.75], [0.53, 0.62, 1.3], [0.66, 0.8, 0.85], [0.84, 0.95, 1.1]]) {
      const sd = 15, [a0, yb] = sueloXY(uDe(w.x + w.w * f0) + sd * SOL_INC, V_PARED - sd), [a1] = sueloXY(uDe(w.x + w.w * f1) + sd * SOL_INC + sd * 0.03, V_PARED - sd);
      haz(x, (w.x + w.w * f0) * 2, (w.x + w.w * f1) * 2, VEN_Y * 2 + 10, a0 * 2, a1 * 2, yb * 2, [255, 196, 110], 0.34 * k * fuerza);
    }
  }
}
// un haz de luz: trapecio de arriba (t0..t1, ya) al suelo (a0..a1, yb), que se apaga hacia abajo
function haz(x, t0, t1, ya, a0, a1, yb, [r, g, b], A) {
  const gr = x.createLinearGradient(0, ya, 0, yb);
  gr.addColorStop(0, `rgba(${r},${g},${b},${A * 0.5})`); gr.addColorStop(0.25, `rgba(${r},${g},${b},${A})`); gr.addColorStop(0.62, `rgba(${r},${g},${b},${A * 0.55})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.beginPath(); x.moveTo(t0, ya); x.lineTo(t1, ya); x.lineTo(a1, yb); x.lineTo(a0, yb); x.closePath(); x.fill();
}
// lo que está delante de la cámara: una planta abajo a la izquierda y el borde de una columna a la derecha
function plantaDelante(x, col1, col2) {
  for (let i = 0; i < 9; i++) {
    const a = -1.95 + i * 0.25, len = 120 + azarFijo(i, 11) * 90;
    x.save(); x.translate(-10, 820); x.rotate(a + Math.PI / 2);
    const g = x.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, '#07140b'); g.addColorStop(0.7, col1); g.addColorStop(1, col2);
    x.fillStyle = g; x.beginPath(); x.ellipse(0, -len / 2, 20 + azarFijo(i, 3) * 10, len / 2, 0, 0, Math.PI * 2); x.fill(); x.restore();
  }
}
function columnaDelante(x, filo) {
  const g = x.createLinearGradient(522, 0, 540, 0); g.addColorStop(0, '#2a0d20'); g.addColorStop(0.3, '#10040c'); g.addColorStop(1, '#07020a');
  x.fillStyle = g; x.fillRect(522, 0, 18, 960); x.fillStyle = filo; x.fillRect(523, 0, 2, 960);
}
const bokehDe = (ventanas, cols, n = 18) => Array.from({ length: n }, (_, i) => {
  const w = ventanas[i % ventanas.length];
  return { x: (w.x + 4 + azarFijo(i, 21) * (w.w - 8)) * 2, y: 120 + azarFijo(i, 22) * 170, r: 6 + azarFijo(i, 23) * 11, col: cols[i % cols.length], a: 0.16 + azarFijo(i, 24) * 0.24, f: azarFijo(i, 25) * 6 };
});
MUNDOS_MAQUETA.sede = {
  pinta: pintaSede, rayos: rayosSede,
  delante: x => { plantaDelante(x, '#123a20', '#2c6a34'); columnaDelante(x, 'rgba(255,211,106,.55)'); },
  luces: [{ col: '#ffc46a', x: 80, y: 238, r: 130, a: 0.5 }, { col: '#fff0b0', x: 80, y: 238, r: 44, a: 0.55 }, { col: '#ffcf6b', x: 216, y: 232, r: 48, a: 0.55 },
    { col: '#ffcb3d', x: 270, y: 124, r: 84, a: 0.22 }, ...[48, 160, 270, 380, 492].map(fx => ({ col: '#ffe08a', x: fx, y: 14, r: 34, a: 0.42 }))],
  bokeh: bokehDe(VENTANAS_SEDE, ['#ffcf6b', '#ff9a5a', '#ff7aa8', '#ffe08a']),
  // el polvo flota casi todo en el haz del ventanal del sol, que cruza en diagonal hasta el grupo
  mota: () => { const izq = Math.random() < 0.82, y = rand(80, 640), f = (y - 58) / 590; return [izq ? lerp(20, 272, f) + rand(0, lerp(164, 254, f)) : lerp(356, 744, f) + rand(0, 160), y]; },
  colMota: '#ffd68a', contraluz: '#ffd88a', cdx: -1.6, cdy: -1.5,
  tinte: [[0, 'rgba(90,60,200,.35)'], [0.4, 'rgba(255,170,90,.2)'], [1, 'rgba(255,120,60,.25)']],
};

/* =========================================================
   OFICINAS DE MICROBLIZZ · de noche, fluorescentes, pantallas encendidas y nadie cobrando horas extra
   ========================================================= */
const VENTANAS_OFI = [{ x: 8, w: 76 }, { x: 186, w: 76 }];
const FLUOR = [[-3.2, 52], [0, 52], [3.2, 52], [-3.2, 47], [0, 47], [3.2, 47], [-3.2, 42], [0, 42], [3.2, 42]];   // fluorescentes del techo, en baldosas (u, v)
function luzOficina(u, v, s) {
  let l = 0.2;
  for (const [fu, fv] of FLUOR) l += 0.2 * Math.exp(-(((u - fu) * 0.9) ** 2 + ((v - fv) * 1.1) ** 2) / 1.4);   // charcos de luz bajo cada fluorescente
  if (s < 2.6) for (const mu of [-4.6, -2.6, 2.6, 4.6]) l += 0.32 * Math.exp(-((u - mu) ** 2) / 0.5) * (1 - s / 2.6);   // el resplandor de las pantallas
  if (s < 0.8) l *= 0.5 + 0.6 * s;
  return l;
}
function mesaOficina(p, x0, R) {
  // mesa gris con dos pantallas encendidas (cian) y la silla
  p.rect(x0 + 4, 120, 26, 18, tono(R.pantalla, 0.1, x0, 120)); p.rect(x0 + 5, 121, 24, 16, R.pantalla[0]);
  for (let y = 122; y < 136; y++) for (let x = x0 + 6; x < x0 + 28; x++) p.px(x, y, tono(R.pantalla, 0.55 + (y < 125 ? 0.25 : 0) - (x > x0 + 24 ? 0.15 : 0), x, y));
  for (let k = 0; k < 4; k++) p.rect(x0 + 8, 126 + k * 2, 6 + Math.floor(azarFijo(x0, k) * 12), 1, R.pantalla[5]);
  p.rect(x0 + 15, 138, 4, 6, R.acero[2]); p.rect(x0 + 11, 143, 12, 2, R.acero[3]);
  for (let y = 145; y < 152; y++) for (let x = x0 - 6; x < x0 + 40; x++) p.px(x, y, tono(R.acero, 0.6 - (y - 145) * 0.07 + (y === 145 ? 0.25 : 0), x, y));
  p.rect(x0 - 4, 152, 3, 22, R.acero[1]); p.rect(x0 + 35, 152, 3, 22, R.acero[1]);
  p.elipse(x0 + 17, 162, 9, 7, (x, y, i, j) => tono(R.sillon, 0.15 + (j < -0.3 ? 0.2 : 0) + (i < -0.4 ? 0.12 : 0), x, y));
  p.rect(x0 + 16, 168, 3, 8, R.acero[1]); p.rect(x0 + 10, 175, 15, 2, R.acero[2]);
}
function pintaOficina() {
  const p = new Pincel(PW, PH), R = PAL;
  // pared de paneles grises con luz fría
  for (let y = 0; y < PARED_Y; y++) for (let x = 0; x < PW; x++) {
    let l = 0.42 - (y / PARED_Y) * 0.18; const k = x % 30;
    if (k === 0) l = 0.1; else if (k === 1) l += 0.16; if (y % 46 === 20) l = 0.12;
    p.px(x, y, tono(R.pared, l, x, y));
  }
  p.rect(0, 0, PW, 12, u32De('#0a0b16'));
  for (const fx of [30, 105, 165, 240]) { p.rect(fx - 18, 7, 36, 3, u32De('#dff4ff')); p.rect(fx - 18, 10, 36, 1, u32De('#8ab4d8')); }
  for (const w of VENTANAS_OFI) ventanal(p, { x: w.x, w: w.w, y: 20, h: 96, cielo: ['#05061a', '#0b0f2c', '#141c44', '#1e2a5a', '#2c3c70'], estrellas: true,
    lejos: '#141a3e', bordeLejos: '#22305a', cerca: '#0a0d24', bordeCerca: '#060818', luces: ['#ffd36b', '#7ad8ff'], marco: R.acero });
  // el cartel de la empresa
  p.rect(94, 26, 82, 40, u32De('#20102c')); p.rect(95, 27, 80, 38, u32De('#b8162c')); p.rect(95, 27, 80, 2, u32De('#ff5a6a')); p.rect(95, 63, 80, 2, u32De('#6a0a18'));
  p.texto('MICROBLIZZ', 135, 40, 14, u32De('#fff6ea'));
  p.texto('SEGUIMOS CRECIENDO', 135, 56, 9, u32De('#ffcbd0'));
  // gráfica de beneficios (sube) y reloj
  p.rect(100, 76, 40, 30, u32De('#e8ecf4')); p.rect(100, 76, 40, 1, u32De('#ffffff'));
  for (let i = 0; i < 6; i++) p.rect(104 + i * 6, 102 - (4 + i * i * 0.6), 4, 4 + i * i * 0.6, u32De(i === 5 ? '#d8323a' : '#4a7ad8'));
  p.elipse(158, 90, 11, 11, (x, y, i, j) => Math.hypot(i, j) > 0.8 ? R.acero[1] : u32De('#f4f6fb'));
  p.linea(158, 90, 158, 82, u32De('#20102c')); p.linea(158, 90, 164, 92, u32De('#d8323a'));
  // rodapié
  p.rect(0, PARED_Y - 5, PW, 5, R.acero[0]); p.rect(0, PARED_Y - 6, PW, 1, R.acero[3]);
  // suelo de moqueta a cuadros con las juntas marcadas
  pintaSuelo(p, (u, v, X, Y, du, dv, s) => {
    const l = luzOficina(u, v, s), fu = (u * 0.5) - Math.floor(u * 0.5), fv = (v * 0.5) - Math.floor(v * 0.5);
    if (fu < du * 0.6 || fv < dv * 0.6) return tono(R.moqueta, l - 0.12, X, Y);
    const par = (Math.floor(u * 0.5) + Math.floor(v * 0.5)) & 1;
    return tono(R.moqueta, l + (par ? 0.05 : -0.03) + (azarFijo(X, Y) < 0.08 ? 0.08 : 0), X, Y);
  });
  // mesas con pantallas pegadas a la pared, el dispensador de agua y una planta
  for (const x0 of [10, 52, 186, 226]) mesaOficina(p, x0, R);
  p.rect(126, 132, 18, 42, R.acero[3]); p.rect(126, 132, 2, 42, R.acero[4]); p.rect(129, 150, 4, 3, u32De('#3a6ad8'));
  p.elipse(135, 120, 8, 12, (x, y, i) => tono(PAL.pantalla, 0.55 + (i < -0.3 ? 0.3 : 0), x, y)); p.rect(127, 109, 16, 2, R.acero[4]);
  planta(p, 98, 176, R.hojas, R.acero);
  return p.fin();
}
MUNDOS_MAQUETA.oficina = {
  pinta: pintaOficina,
  rayos: x => {   // conos suaves de luz fría bajo los fluorescentes
    for (const fx of [60, 210, 330, 480]) for (const k of [0, 1]) {
      const [a0, yb] = sueloXY(uDe(fx / 2) * (k ? 1.4 : 1) - 0.9, 46 - k * 4), [a1] = sueloXY(uDe(fx / 2) * (k ? 1.4 : 1) + 0.9, 46 - k * 4);
      haz(x, fx - 34, fx + 34, 22, a0 * 2, a1 * 2, yb * 2, [190, 225, 255], 0.09);
    }
  },
  delante: x => { plantaDelante(x, '#123a2a', '#2c6a50'); columnaDelante(x, 'rgba(160,200,255,.45)'); },
  luces: [...[30, 105, 165, 240].map(fx => ({ col: '#dff4ff', x: fx * 2, y: 18, r: 70, a: 0.4 })),
    ...[20, 62, 196, 236].map(mx => ({ col: '#5ad0e8', x: (mx + 17) * 2, y: 258, r: 44, a: 0.5 })), { col: '#ff4b5c', x: 270, y: 92, r: 90, a: 0.2 }],
  bokeh: bokehDe(VENTANAS_OFI, ['#ffd36b', '#7ad8ff', '#9a8aff', '#ffe08a'], 14),
  mota: () => [rand(0, 540), rand(80, 640)],
  colMota: '#cfe8ff', contraluz: '#d4ecff', cdx: 0, cdy: -1.8,
  tinte: [[0, 'rgba(60,90,200,.35)'], [0.5, 'rgba(120,160,255,.14)'], [1, 'rgba(60,40,140,.25)']],
};

;
// Fans of Rumble: Tácticas · MAQUETA (mundos 2): el Cementerio de juegos (de noche, luna, verja, niebla y fuegos fatuos) y el Plató
// Abandonado (pantalla gigante, telones y focos de colores). Mismo formato que maqueta-mundos-1.js.
'use strict';
Object.assign(PAL, {
  piedra: rampa('#14121e', '#22202e', '#343246', '#4c4a62', '#6c6a86', '#9694b0'),
  cesped: rampa('#05100c', '#0a1a14', '#10281e', '#18382a', '#244c38', '#36644a'),
  telon: rampa('#1a0408', '#30060e', '#4c0a16', '#6e1220', '#94202c', '#c2363a'),
  escenario: rampa('#04020a', '#0a0614', '#120a20', '#1c1230', '#2a1c44', '#3e2c5e', '#5a4282'),
  led: rampa('#060a1e', '#0c1636', '#14245a', '#203a82', '#3a5cb4', '#7a9ae8'),
});

/* =========================================================
   CEMENTERIO DE JUEGOS · donde Microblizz entierra los juegos que cierra
   ========================================================= */
const TUMBAS_SUELO = [[12, 214, 0.8], [258, 206, 0.8], [262, 300, 1], [8, 336, 1.1], [20, 268, 0.9], [250, 380, 1.2]];
function lapida(p, x, base, esc, R) {   // lápida de piedra con la cruz o la «R.I.P.» rayada y musgo
  const w = Math.round(9 * esc), h = Math.round(14 * esc);
  p.poli([x - w, base, x - w, base - h + w, x - w * 0.7, base - h, x + w * 0.7, base - h, x + w, base - h + w, x + w, base], (X, Y) => tono(R.piedra, 0.5 + (X < x - w * 0.4 ? 0.22 : 0) - (X > x + w * 0.6 ? 0.2 : 0) - (Y - base + h) * 0.008, X, Y));
  p.rect(x - 1, base - h + 3 * esc, 2, 6 * esc, R.piedra[1]); p.rect(x - 3 * esc, base - h + 5 * esc, 6 * esc, 2, R.piedra[1]);
  p.rect(x - w, base - 2, w * 2, 2, R.cesped[3]);
}
function pintaCementerio() {
  const p = new Pincel(PW, PH), R = PAL;
  p.degradado(0, 0, PW, PARED_Y, ['#07041a', '#0e0828', '#170e38', '#221448', '#301c58', '#3e2662', '#4a3068']);
  for (let i = 0; i < 90; i++) { const x = Math.floor(azarFijo(i, 1) * PW), y = Math.floor(azarFijo(1, i) * 110); p.px(x, y, azarFijo(i, 3) < 0.25 ? u32De('#ffffff') : u32De('#a89ae8')); }
  // la luna, con cráteres, y nubes finas que la cruzan
  p.elipse(212, 44, 21, 21, (x, y, i, j) => { const d = Math.hypot(i, j); if (d > 0.92) return u32De('#c8e8e0'); return tono(rampa('#8ab0b0', '#b8dcd4', '#e0f4ec', '#f8fff8'), 0.85 - (i + j) * 0.25, x, y); });
  for (const [cx, cy, r] of [[205, 38, 4], [219, 50, 3], [214, 33, 2], [203, 51, 2]]) p.elipse(cx, cy, r, r, u32De('#a8ccc4'));
  for (const [y, x0, x1] of [[48, 170, 250], [53, 186, 262], [60, 150, 228]]) for (let x = x0; x < x1; x++) if (trama(x, y) < 0.7) p.px(x, y, u32De('#3e2c62'));
  // colinas lejanas (dos capas) y árboles secos
  for (let x = 0; x < PW; x++) {
    const h1 = 112 + Math.sin(x * 0.03) * 10 + Math.sin(x * 0.11) * 4, h2 = 130 + Math.sin(x * 0.045 + 2) * 9 + Math.sin(x * 0.13) * 3;
    for (let y = Math.round(h1); y < PARED_Y; y++) p.px(x, y, u32De('#1c1236'));
    for (let y = Math.round(h2); y < PARED_Y; y++) p.px(x, y, u32De('#120a24'));
  }
  const rama = (x, y, a, l, n) => { if (n <= 0 || l < 2) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; p.linea(x, y, x2, y2, u32De('#08040e')); if (n > 2) p.linea(x + 1, y, x2 + 1, y2, u32De('#08040e')); rama(x2, y2, a - 0.45, l * 0.7, n - 1); rama(x2, y2, a + 0.4, l * 0.66, n - 1); };
  rama(26, 150, -1.6, 22, 5); rama(246, 148, -1.5, 20, 5);
  // el mausoleo: frontón, columnas y la puerta con brillo verde
  const m0 = 106, m1 = 164;
  p.poli([m0 - 4, 96, 135, 74, m1 + 4, 96], (x, y) => tono(R.piedra, 0.55 + (x < 135 ? 0.12 : -0.06), x, y));
  p.texto('GAME OVER', 135, 90, 7, R.piedra[1]);
  for (let y = 96; y < 172; y++) for (let x = m0; x < m1; x++) p.px(x, y, tono(R.piedra, 0.4 + (x < m0 + 3 ? 0.2 : 0) - (x > m1 - 4 ? 0.15 : 0) + ((y - 96) % 12 === 0 ? -0.15 : 0), x, y));
  for (const cx of [m0 + 5, m1 - 9]) for (let y = 100; y < 168; y++) for (let x = cx; x < cx + 5; x++) p.px(x, y, tono(R.piedra, 0.62 - (x - cx) * 0.09, x, y));
  for (let y = 116; y < 170; y++) for (let x = 124; x < 146; x++) { const arco = y < 126 && Math.hypot(x - 135, y - 126) > 11; if (!arco) p.px(x, y, tono(rampa('#04140e', '#0a2a1e', '#145a3e', '#2a9a6a', '#5ef2c0'), 0.15 + (170 - y) * 0.004 + (Math.abs(x - 135) < 4 ? 0.12 : 0), x, y)); }
  // la verja de hierro con puntas (abierta en el centro)
  for (let x = 0; x < PW; x++) { if (x > 116 && x < 154) continue; p.px(x, 152, u32De('#0a0612')); p.px(x, 166, u32De('#0a0612')); p.px(x, 151, u32De('#3a3050')); }
  for (let x = 2; x < PW; x += 6) { if (x > 114 && x < 156) continue; p.rect(x, 142, 2, 30, u32De('#0a0612')); p.px(x, 142, u32De('#4a4066')); p.px(x, 140, u32De('#0a0612')); p.px(x + 1, 141, u32De('#0a0612')); }
  for (const x of [114, 154]) { p.rect(x - 2, 134, 6, 38, R.piedra[2]); p.rect(x - 2, 134, 2, 38, R.piedra[4]); p.rect(x - 3, 132, 8, 3, R.piedra[3]); }
  // el suelo: césped oscuro y el camino de losas hasta el mausoleo; la luz de la luna viene de arriba a la derecha
  pintaSuelo(p, (u, v, X, Y, du, dv, s) => {
    let l = 0.24 + 0.32 * Math.exp(-((u - 1.5 - s * 0.3) ** 2) / 9) * Math.exp(-s / 16);
    if (s < 7 && ((u - s * 0.42) * 2.1 - Math.floor((u - s * 0.42) * 2.1)) < 0.18) l -= 0.1;   // sombras de los barrotes de la verja
    if (s < 0.8) l *= 0.5 + 0.6 * s;
    if (Math.abs(u) < 1.15) {
      const fu = (u + 0.37 * Math.floor(v * 1.4)) * 1.6, fv = v * 1.4;
      if ((fu - Math.floor(fu)) < du * 2.2 || (fv - Math.floor(fv)) < dv * 2.6) return tono(R.cesped, l + 0.05, X, Y);
      return tono(R.piedra, l + azarFijo(Math.floor(fu), Math.floor(fv)) * 0.12 - 0.02, X, Y);
    }
    const mata = azarFijo(X, Y) < 0.12 ? 0.14 : azarFijo(Y, X) < 0.06 ? -0.12 : 0;
    return tono(R.cesped, l + mata, X, Y);
  });
  for (const x of [20, 46, 72, 198, 224, 250]) lapida(p, x, 182 + (x % 3), 1, R);
  for (const [x, y, e] of TUMBAS_SUELO) lapida(p, x, y, e, R);
  for (const [x, y] of [[30, 183], [240, 184], [16, 268]]) { p.rect(x, y - 6, 2, 5, u32De('#efe4d0')); p.px(x, y - 8, u32De('#ffd36a')); p.px(x, y - 7, u32De('#ff9a3c')); }
  return p.fin();
}
MUNDOS_MAQUETA.cementerio = {
  pinta: pintaCementerio,
  rayos: x => { for (const [t0, t1, a0, a1, k] of [[420, 470, 190, 260, 1], [480, 520, 300, 370, 0.8], [360, 400, 90, 150, 0.6]]) haz(x, t0, t1, 60, a0, a1, 660, [170, 240, 230], 0.12 * k); },
  delante: x => {   // bancos de niebla a ras de suelo, matas y una lápida desenfocada
    for (const [cx, cy, rx, ry, a] of [[120, 640, 260, 34, 0.22], [430, 610, 240, 28, 0.18], [270, 700, 320, 40, 0.24], [60, 520, 180, 20, 0.12]]) {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rx); g.addColorStop(0, `rgba(190,230,230,${a})`); g.addColorStop(1, 'rgba(190,230,230,0)');
      x.save(); x.translate(cx, cy); x.scale(1, ry / rx); x.translate(-cx, -cy); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rx, 0, Math.PI * 2); x.fill(); x.restore();
    }
    x.fillStyle = '#0a0812'; x.beginPath(); x.moveTo(470, 960); x.lineTo(470, 760); x.quadraticCurveTo(505, 720, 540, 760); x.lineTo(540, 960); x.fill();
    plantaDelante(x, '#0e2a1e', '#1c4a34');
  },
  luces: [{ col: '#c8fff0', x: 424, y: 88, r: 120, a: 0.35 }, { col: '#ffffff', x: 424, y: 88, r: 50, a: 0.35 }, { col: '#5ef2c0', x: 270, y: 290, r: 70, a: 0.4 },
    ...[[30, 183], [240, 184], [16, 268]].map(([cx, cy]) => ({ col: '#ffb347', x: cx * 2 + 2, y: cy * 2 - 14, r: 22, a: 0.6 }))],
  bokeh: Array.from({ length: 12 }, (_, i) => ({ x: azarFijo(i, 31) * 540, y: 40 + azarFijo(i, 32) * 200, r: 3 + azarFijo(i, 33) * 6, col: i % 3 ? '#c8d4ff' : '#5ef2c0', a: 0.2 + azarFijo(i, 34) * 0.3, f: azarFijo(i, 35) * 6 })),
  mota: () => [rand(0, 540), rand(300, 680)],
  colMota: '#5ef2c0', motaGrande: true, contraluz: '#b8fff0', cdx: 1.6, cdy: -1.4,
  tinte: [[0, 'rgba(80,60,200,.35)'], [0.5, 'rgba(60,200,180,.12)'], [1, 'rgba(40,20,90,.3)']],
};

/* =========================================================
   PLATÓ ABANDONADO · Microblizz compró el canal, echó al público y ahora solo pone anuncios
   ========================================================= */
const FOCOS = [[42, '#a855f7', -3.4, 44], [96, '#22e3ff', -1.2, 48], [174, '#ff3df0', 1.4, 45], [228, '#ffcb3d', 3.4, 50]];   // x del foco, color, y adónde apunta (u, v)
function pintaPlato() {
  const p = new Pincel(PW, PH), R = PAL;
  p.degradado(0, 0, PW, PARED_Y, ['#06030c', '#0a0614', '#100a1e', '#160e28']);
  for (let x = 0; x < PW; x += 18) p.rect(x, 0, 1, PARED_Y, u32De('#1e1430'));
  // telones rojos con pliegues a los lados
  for (const [a, b] of [[0, 44], [226, 270]]) for (let y = 0; y < PARED_Y; y++) for (let x = a; x < b; x++) {
    const f = Math.sin((x - a) * 0.7 + (a ? 1 : 0)) * 0.5 + 0.5, borde = a ? x - a : b - 1 - x;
    p.px(x, y, tono(R.telon, 0.25 + f * 0.45 - y * 0.0012 - (borde < 3 ? 0.2 : 0), x, y));
  }
  // la pantalla gigante: «EN DIRECTO · 0 ESPECTADORES» y un anuncio
  p.rect(60, 26, 150, 96, u32De('#020104'));
  for (let y = 30; y < 118; y++) for (let x = 64; x < 206; x++) p.px(x, y, (y % 2) ? tono(R.led, 0.25 + (y - 30) * 0.004 + (x < 90 ? 0.05 : 0), x, y) : R.led[0]);
  p.elipse(84, 46, 4, 4, u32De('#ff3b4c')); p.texto('EN DIRECTO', 146, 47, 13, u32De('#ffffff'));
  p.texto('0 ESPECTADORES', 135, 70, 10, u32De('#9ab8ff'));
  p.rect(78, 84, 114, 26, u32De('#ffcb3d')); p.rect(78, 84, 114, 2, u32De('#fff0b0'));
  p.texto('COMPRA GEMAS', 135, 98, 11, u32De('#3a1a00'));
  // la estructura de focos (truss) y los focos colgados
  for (let x = 0; x < PW; x++) { p.px(x, 4, R.acero[3]); p.px(x, 12, R.acero[2]); if (x % 6 < 1) p.linea(x, 4, x + 6, 12, R.acero[1]); }
  for (const [fx, col] of FOCOS) { p.rect(fx - 5, 13, 10, 9, R.acero[1]); p.rect(fx - 5, 13, 2, 9, R.acero[3]); p.rect(fx - 4, 21, 8, 2, u32De(col)); p.rect(fx - 2, 21, 4, 1, u32De('#ffffff')); }
  // borde del escenario con tira de luz
  p.rect(0, PARED_Y - 8, PW, 8, u32De('#0a0612')); for (let x = 0; x < PW; x += 3) p.px(x, PARED_Y - 4, u32De(x % 9 === 0 ? '#c08bff' : '#6a3aa8'));
  // suelo negro brillante con la rejilla de neón y el reflejo de la pantalla
  pintaSuelo(p, (u, v, X, Y, du, dv, s) => {
    let l = 0.2;
    if (s < 5 && Math.abs(u + 0.15) < 3.1) l += 0.28 * (1 - s / 5) * (Y % 2 ? 1 : 0.7);
    for (const [, , fu, fv] of FOCOS) l += 0.2 * Math.exp(-((u - fu) ** 2 + ((v - fv) * 1.3) ** 2) / 1.5);
    const gu = (u / 1.5) - Math.floor(u / 1.5), gv = (v / 1.5) - Math.floor(v / 1.5);
    if (gu < du * 0.9 || gv < dv * 0.9) return tono(rampa('#1a0a30', '#3a1a66', '#6a2ab0', '#a855f7', '#d6a6ff'), l + 0.2, X, Y);
    return tono(R.escenario, l, X, Y);
  });
  // cajas de material, un micro con pie y un cartel de «APLAUSOS» apagado
  for (const [x0, w, h] of [[8, 26, 18], [14, 18, 12], [236, 28, 20]]) { const y0 = 186 - h - (w < 20 ? 18 : 0); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) p.px(x, y, tono(R.acero, 0.25 + (y === y0 ? 0.3 : 0) + (x === x0 ? 0.15 : 0), x, y)); p.rect(x0 + 3, y0 + h / 2, w - 6, 1, R.acero[4]); }
  p.linea(204, 186, 204, 150, R.acero[3]); p.elipse(204, 148, 3, 4, R.acero[4]); p.linea(198, 186, 210, 186, R.acero[2]);
  p.rect(98, 132, 74, 14, u32De('#1a0a14')); p.texto('APLAUSOS', 135, 139, 9, u32De('#5a2a3a'));
  return p.fin();
}
MUNDOS_MAQUETA.plato = {
  pinta: pintaPlato,
  rayos: x => {   // conos de los focos hasta su charco de luz en el suelo (con el charco de color)
    for (const [fx, col, fu, fv] of FOCOS) {
      const [cxp, cyp] = sueloXY(fu, fv), rgb = rgbDe(col);
      haz(x, fx * 2 - 8, fx * 2 + 8, 46, cxp * 2 - 70, cxp * 2 + 70, cyp * 2 + 10, rgb, 0.2);
      const g = x.createRadialGradient(cxp * 2, cyp * 2, 0, cxp * 2, cyp * 2, 80); g.addColorStop(0, `rgba(${rgb.join(',')},.35)`); g.addColorStop(1, `rgba(${rgb.join(',')},0)`);
      x.save(); x.translate(cxp * 2, cyp * 2); x.scale(1, 0.4); x.translate(-cxp * 2, -cyp * 2); x.fillStyle = g; x.beginPath(); x.arc(cxp * 2, cyp * 2, 80, 0, Math.PI * 2); x.fill(); x.restore();
    }
  },
  delante: x => {   // una cámara de televisión desenfocada abajo a la izquierda y el cable
    x.fillStyle = '#06040a'; x.beginPath(); rrPath(x, -40, 600, 150, 90, 14); x.fill(); x.fillRect(80, 620, 70, 40);
    x.fillRect(20, 690, 14, 270); x.beginPath(); x.moveTo(-30, 960); x.lineTo(27, 760); x.lineTo(90, 960); x.fill();
    x.strokeStyle = '#06040a'; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 900); x.bezierCurveTo(200, 860, 300, 940, 540, 900); x.stroke();
    x.fillStyle = '#ff3b4c'; x.beginPath(); x.arc(60, 625, 6, 0, Math.PI * 2); x.fill();
    columnaDelante(x, 'rgba(192,139,255,.5)');
  },
  luces: [...FOCOS.map(([fx, col]) => ({ col, x: fx * 2, y: 44, r: 46, a: 0.7 })), { col: '#5a7aff', x: 270, y: 150, r: 170, a: 0.25 }, { col: '#ff3b4c', x: 168, y: 92, r: 18, a: 0.8 }],
  bokeh: Array.from({ length: 16 }, (_, i) => ({ x: azarFijo(i, 41) * 540, y: 30 + azarFijo(i, 42) * 280, r: 6 + azarFijo(i, 43) * 12, col: FOCOS[i % 4][1], a: 0.12 + azarFijo(i, 44) * 0.2, f: azarFijo(i, 45) * 6 })),
  mota: () => [rand(0, 540), rand(80, 640)],
  colMota: ['#c08bff', '#22e3ff', '#ff7af0', '#ffe08a'], contraluz: '#e8c0ff', cdx: 0, cdy: -1.8,
  tinte: [[0, 'rgba(120,60,220,.35)'], [0.5, 'rgba(200,80,255,.12)'], [1, 'rgba(40,20,120,.3)']],
};

;
// Fans of Rumble: Tácticas · MAQUETA (capas): monta lo que se pinta una vez por mundo (el decorado ampliado con el desenfoque de
// maqueta y el resplandor, los rayos de luz, lo de delante de la cámara y la viñeta) y el polvo que flota en cada fotograma.
'use strict';
const MAQ = { id: null, def: null, fondo: null, rayos: null, delante: null, viñeta: null, polvo: [] };
const PIXELES = {};   // el decorado en píxeles de cada mundo (pequeño: se guarda)

function fondoMaqueta(def, tipo, n) {
  const pix = PIXELES[tipo] || (PIXELES[tipo] = def.pinta());
  const nitido = ampliar(pix, n), s = n / 2;
  const out = lienzo(nitido.width, nitido.height), x = out.getContext('2d'); x.drawImage(nitido, 0, 0);
  // profundidad de campo: lo de arriba (lejos) borroso; el suelo donde se pelea, nítido
  conMascara(out, desenfocar(nitido, 1.5 * s), [[0, 1], [0.16, 0.9], [0.28, 0.5], [0.4, 0], [0.8, 0], [1, 0.7]]);
  conMascara(out, desenfocar(nitido, 3.6 * s), [[0, 1], [0.12, 0.85], [0.25, 0]]);
  // resplandor: solo lo más brillante (ventanas, luna, focos, oro) se desenfoca mucho y se suma
  const luz = lienzo(nitido.width / 2, nitido.height / 2), lx = luz.getContext('2d');
  lx.drawImage(nitido, 0, 0, luz.width, luz.height); lx.globalCompositeOperation = 'multiply'; lx.drawImage(luz, 0, 0); lx.drawImage(luz, 0, 0);
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.6; x.drawImage(desenfocar(luz, 7 * s), 0, 0, out.width, out.height); x.globalAlpha = 1;
  // el color del ambiente
  x.globalCompositeOperation = 'soft-light';
  const g = x.createLinearGradient(0, 0, 0, out.height); for (const [y, c] of def.tinte) g.addColorStop(y, c);
  x.fillStyle = g; x.fillRect(0, 0, out.width, out.height);
  return out;
}
// una capa de 540 × 960 lógicos pintada a la mitad (lo borroso no necesita más) y desenfocada
function capaSuave(dibujo, borroso) {
  const c = lienzo(PW, PH), x = c.getContext('2d'); x.scale(0.5, 0.5); x.globalCompositeOperation = 'lighter';
  dibujo(x); return desenfocar(c, borroso);
}
function capaDelante(dibujo) { const c = lienzo(PW, PH), x = c.getContext('2d'); x.scale(0.5, 0.5); dibujo(x); return desenfocar(c, 3.5); }
function capaViñeta() {
  const c = lienzo(540, 960), x = c.getContext('2d');
  const g = x.createRadialGradient(270, 470, 260, 270, 470, 640); g.addColorStop(0, 'rgba(16,6,26,0)'); g.addColorStop(1, 'rgba(16,6,26,.62)');
  x.fillStyle = g; x.fillRect(0, 0, 540, 960);
  const a = x.createLinearGradient(0, 600, 0, 960); a.addColorStop(0, 'rgba(12,5,20,0)'); a.addColorStop(0.3, 'rgba(12,5,20,.5)'); a.addColorStop(1, 'rgba(12,5,20,.78)');
  x.fillStyle = a; x.fillRect(0, 600, 540, 360);
  const b = x.createLinearGradient(0, 0, 0, 110); b.addColorStop(0, 'rgba(12,5,20,.45)'); b.addColorStop(1, 'rgba(12,5,20,0)');
  x.fillStyle = b; x.fillRect(0, 0, 540, 110);
  return c;
}
// prepara (si hace falta) las capas del mundo `tipo` para un lienzo de n píxeles por píxel del decorado
function prepararMaqueta(tipo, n) {
  const id = tipo + n; if (MAQ.id === id) return MAQ;
  const def = MUNDOS_MAQUETA[tipo] || MUNDOS_MAQUETA.sede;
  if (!MAQ.def || MAQ.tipo !== tipo) {
    MAQ.rayos = capaSuave(def.rayos, 1.5); MAQ.delante = capaDelante(def.delante);
    MAQ.polvo = Array.from({ length: 46 }, () => motaNueva(def));
  }
  MAQ.viñeta = MAQ.viñeta || capaViñeta();
  MAQ.fondo = null; MAQ.fondo = fondoMaqueta(def, tipo, n);   // primero se suelta el anterior (ocupa memoria)
  Object.assign(MAQ, { id, def, tipo });
  return MAQ;
}
function motaNueva(def) {
  const [x, y] = def.mota(), col = Array.isArray(def.colMota) ? pick(def.colMota) : def.colMota;
  return { x, y, vy: rand(5, 14), f: rand(0.4, 1.1), s: rand(0, 6), a: rand(0.3, 0.9), tw: rand(1, 3), col, r: def.motaGrande ? rand(2, 4) : 2 };
}
function avanzaPolvo(dt, t) {
  for (const m of MAQ.polvo) { m.y -= m.vy * dt; m.x += Math.sin(t * m.f + m.s) * 6 * dt; if (m.y < 70) Object.assign(m, motaNueva(MAQ.def), { y: rand(560, 650) }); }
}
function pintaPolvo(c, t) {
  for (const m of MAQ.polvo) {
    const a = m.a * (0.55 + 0.45 * Math.sin(t * m.tw + m.s));
    if (m.r > 2) pintaBrillo(c, m.col, m.x, m.y, m.r * 4, a * 0.6);
    c.globalAlpha = a; c.fillStyle = m.col; c.fillRect(Math.round(m.x / 2) * 2, Math.round(m.y / 2) * 2, 2, 2);
  }
  c.globalAlpha = 1;
}

;
// Fans of Rumble: Tácticas · ESCENA: sprites de Fans Of y el dibujo del combate en estilo maqueta: el decorado del mundo (maqueta-*.js),
// los personajes tal cual son (con sombra, reflejo en el suelo y contraluz), efectos con brillo, rayos de luz, polvo, números y barras.
'use strict';
const LW = 540, LH = 960;                       // tamaño lógico de la escena (la pantalla entera del combate)
let B = null;                                   // la batalla en curso
const cv = document.getElementById('cv'), cx = cv.getContext('2d');

/* =========================================================
   DIBUJO DE PERSONAJES (los sprites de Fans Of)
   ========================================================= */
const TINTE = {};
function spriteDe(key, corrupto) {
  const sp = SPR[key]; if (!corrupto) return sp.c;
  if (TINTE[key]) return TINTE[key];
  const c = document.createElement('canvas'); c.width = sp.c.width; c.height = sp.c.height;
  const x = c.getContext('2d'); x.drawImage(sp.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(110,0,60,.34)'; x.fillRect(0, 0, c.width, c.height);
  return (TINTE[key] = c);
}
// dibuja un personaje con los pies en (x, y); giro = -1 mira a la izquierda
function pintarSprite(c, key, x, y, esc = 1, giro = 1, o = {}) {
  const sp = SPR[key]; if (!sp) return;
  c.save(); c.translate(x, y); c.scale(esc * giro, esc * (o.voltea ? -0.8 : 1));
  if (o.rot) c.rotate(o.rot);
  c.globalAlpha = o.alfa == null ? 1 : o.alfa;
  const img = o.img || (o.gris && sp.g ? sp.g : spriteDe(key, o.corrupto));
  c.drawImage(img, -sp.ax, -sp.ay, sp.wd, sp.ht);
  if (o.blanco) { c.globalAlpha *= o.blanco; c.drawImage(sp.w, -sp.ax, -sp.ay, sp.wd, sp.ht); }
  c.restore();
}
// retrato en un canvas pequeño (mapa, grupo, tienda)
function retrato(canvas, key, o = {}) {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = Math.max(40, r.width || 64), h = Math.max(40, r.height || 64);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const sp = SPR[key]; if (!sp) return;
  const esc = Math.min((w * 0.92) / sp.wd, (h * 0.9) / sp.ht);
  c.fillStyle = 'rgba(20,10,30,.3)'; c.beginPath(); c.ellipse(w / 2, h - 5, w * 0.3, 4, 0, 0, Math.PI * 2); c.fill();
  pintarSprite(c, key, w / 2 - (sp.wd / 2 - sp.ax) * esc, h - 5 - (sp.ht - sp.ay) * esc, esc, 1, o);
}
// la silueta del personaje de un color (contraluz) y el personaje que se borra hacia la cabeza (reflejo en el suelo)
const VERSION_SPR = {};
function siluetaDe(key, col) {
  const id = 's' + key + col; if (VERSION_SPR[id]) return VERSION_SPR[id];
  const sp = SPR[key], c = lienzo(sp.w.width, sp.w.height), x = c.getContext('2d');
  x.drawImage(sp.w, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  return (VERSION_SPR[id] = c);
}
function reflejoDe(key) {
  const id = 'r' + key; if (VERSION_SPR[id]) return VERSION_SPR[id];
  const sp = SPR[key], c = lienzo(sp.c.width, sp.c.height), x = c.getContext('2d');
  x.drawImage(sp.c, 0, 0); x.globalCompositeOperation = 'destination-in';
  const fy = sp.ay / sp.ht, g = x.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(Math.max(0, fy - 0.45), 'rgba(0,0,0,0)'); g.addColorStop(fy, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  return (VERSION_SPR[id] = c);
}

/* =========================================================
   DIBUJAR LA ESCENA
   ========================================================= */
function dibujar() {
  const k = cv.width / LW, n = Math.max(2, Math.min(5, Math.round(cv.width / PW)));
  const M = prepararMaqueta(MUNDOS[B.wi].fondo, n), d = M.def, t = B.t;
  const sx = B.temblor ? rand(-B.temblor, B.temblor) : 0, sy = B.temblor ? rand(-B.temblor, B.temblor) : 0;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  cx.fillStyle = '#08030c'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.setTransform(k, 0, 0, k, sx * k, sy * k);
  cx.drawImage(M.fondo, 0, 0, LW, LH);
  cx.globalCompositeOperation = 'lighter';   // las luces del fondo, que respiran un poco
  for (const b of d.bokeh) pintaBrillo(cx, b.col, b.x, b.y, b.r, b.a * (0.75 + 0.25 * Math.sin(t * 1.3 + b.f)), true);
  for (const l of d.luces) pintaBrillo(cx, l.col, l.x, l.y, l.r, l.a * (0.92 + 0.08 * Math.sin(t * 2.1 + l.x)));
  cx.globalCompositeOperation = 'source-over';
  const todos = [...B.enemigos.filter(e => e.alfa > 0), ...B.heroes].sort((a, b) => a.y - b.y);
  pintarFx('detras');
  for (const u of todos) if (u.hp > 0 && !(u.dy < -4)) pintarSprite(cx, u.key, u.x + u.dx, u.y + 2, u.esc, u.lado === 'h' ? -1 : 1, { img: reflejoDe(u.key), voltea: true, alfa: 0.16 * u.alfa });
  for (const u of todos) sombraDe(u);
  for (const u of todos) pintarLuchador(u, d);
  pintarEfectos();
  pintarFx('delante');
  cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.7);
  cx.drawImage(M.rayos, 0, 0, LW, LH); cx.globalAlpha = 1;
  pintaPolvo(cx, t);
  cx.globalCompositeOperation = 'source-over';
  cx.drawImage(M.delante, 0, 0, LW, LH);
  cx.drawImage(M.viñeta, 0, 0, LW, LH);
  pintarBarras();
  // flechas sobre los objetivos que puedes elegir, y sobre el héroe que tiene el turno
  const bote = Math.sin(t * 8) * 5;
  if (B.eligiendo) for (const u of B.eligiendo.lista) flecha(u.x, u.y - alto(u) - (u.lado === 'e' ? (u.jefe ? 76 : 46) : 10) + bote, '#ffcb3d');
  else if (B.menu) flecha(B.menu.h.x, B.menu.h.y - alto(B.menu.h) - 8 + bote, '#ff7a1a');
  cx.setTransform(k, 0, 0, k, 0, 0);
  // números
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  for (const nm of B.nums) {
    const sube = Math.min(1, nm.v * 5), bota = nm.v < 0.3 ? Math.sin(nm.v / 0.3 * Math.PI) * 10 : 0, tam = nm.tam * 1.45;
    cx.globalAlpha = nm.v > 0.8 ? Math.max(0, (1.1 - nm.v) / 0.3) : 1;
    const esc = nm.v < 0.12 ? 0.6 + nm.v / 0.12 * 0.5 : nm.v < 0.22 ? 1.1 - (nm.v - 0.12) : 1;
    cx.save(); cx.translate(nm.x, nm.y - sube * 26 - bota - nm.v * 8); cx.scale(esc, esc);
    cx.font = tam + 'px ' + FONT_D; cx.lineWidth = tam > 36 ? 8 : 6; cx.strokeStyle = OL; cx.strokeText(tr(nm.txt), 0, 0); cx.fillStyle = nm.col; cx.fillText(tr(nm.txt), 0, 0);
    cx.restore();
  }
  cx.globalAlpha = 1;
  pintarFx('pantalla');
}
function sombraDe(u) {
  const sp = SPR[u.key]; if (!sp) return;
  const k = 1 / (1 + Math.max(0, -(u.dy || 0)) / 120), w = sp.wd * 0.36 * u.esc * k; cx.globalAlpha = 0.55 * u.alfa * k;
  cx.drawImage(brillo('#08020c'), u.x + u.dx - w * 1.5, u.y + Math.max(0, u.dy || 0) - 9 * u.esc, w * 3, 18 * u.esc); cx.globalAlpha = 1;
}
function rrFill(x, y, w, h, r) { if (w <= 0) return; cx.beginPath(); rrPath(cx, x, y, w, h, Math.min(r, w / 2)); cx.fill(); }
function flecha(x, y, col) { cx.beginPath(); cx.moveTo(x - 11, y - 15); cx.lineTo(x + 11, y - 15); cx.lineTo(x, y); cx.closePath(); cx.fillStyle = col; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = OL; cx.stroke(); }
function pintarLuchador(u, d) {
  const ko = u.lado === 'h' && u.hp <= 0, giro = u.lado === 'h' ? -1 : 1;
  const sp = SPR[u.key]; if (!sp) return;
  const resp = u.hp > 0 && !u.esperando ? Math.sin(B.t * 3 + u.x) * 0.012 : 0;   // respiración
  const sacude = u.golpe > 0 ? Math.sin(u.golpe * 40) * 4 * u.golpe : 0;
  const x = u.x + u.dx + sacude, y = u.y + (u.dy || 0) + (ko ? 6 : 0), esc = u.esc * (1 + resp);
  if (!ko) pintarSprite(cx, u.key, x + d.cdx, y + d.cdy, esc, giro, { img: siluetaDe(u.key, d.contraluz), alfa: 0.85 * u.alfa });   // contraluz
  pintarSprite(cx, u.key, x, y, esc, giro, {
    corrupto: u.corrupto, alfa: u.lado === 'e' ? u.alfa : ko ? 0.75 : 1, gris: ko, rot: ko ? -1.3 * giro : 0, blanco: u.golpe > 0.6 ? 0.7 : 0 });
  if (u.est.aturdido > 0 && u.hp > 0) { const top = u.y - alto(u) - 4; for (let i = 0; i < 3; i++) { const a = B.t * 4 + i * 2.1; dot(cx, u.x + Math.cos(a) * 18, top + Math.sin(a) * 6, 4, '#ffe58a'); } }
  if (u.guardia && u.hp > 0) { cx.strokeStyle = 'rgba(192,139,255,.85)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(u.x, u.y - alto(u) * 0.45, alto(u) * 0.6, 0, Math.PI * 2); cx.stroke(); }
}
function pintarEfectos() {
  for (const o of B.ondas) {
    const p = o.v / o.dur; cx.save(); cx.globalCompositeOperation = 'lighter';
    if (o.tajo) {
      cx.lineCap = 'round';
      for (const [lw, col, a] of [[16, o.col === '#fff' ? '#ffe58a' : o.col, 0.45], [6, '#fff', 1]]) { cx.strokeStyle = col; cx.globalAlpha = (1 - p) * a; cx.lineWidth = lw * (1 - p * 0.6); cx.beginPath(); cx.moveTo(o.x - 46 + p * 14, o.y - 50 + p * 14); cx.quadraticCurveTo(o.x + 10, o.y - 6, o.x + 48, o.y + 44); cx.stroke(); }
      pintaBrillo(cx, '#ffe58a', o.x, o.y, 70, 0.6 * (1 - p));
    } else if (o.rayo) {
      cx.globalAlpha = 1 - p; cx.strokeStyle = o.col; cx.lineJoin = 'round';
      for (const lw of [12, 4]) { cx.lineWidth = lw; cx.globalAlpha = (1 - p) * (lw > 8 ? 0.35 : 1); cx.beginPath(); cx.moveTo(o.x + 14, 0); cx.lineTo(o.x - 12, o.y - 70); cx.lineTo(o.x + 12, o.y - 56); cx.lineTo(o.x, o.y); cx.stroke(); }
      pintaBrillo(cx, o.col, o.x, o.y, 80, 0.7 * (1 - p));
    } else {
      cx.globalAlpha = 1 - p; cx.strokeStyle = o.col; cx.lineWidth = 7 * (1 - p) + 1;
      cx.beginPath(); cx.ellipse(o.x, o.y, o.r * 1.3 * (0.2 + p), o.r * 1.3 * (0.2 + p) * 0.36, 0, 0, Math.PI * 2); cx.stroke();
      cx.lineWidth = 18 * (1 - p); cx.globalAlpha = 0.25 * (1 - p); cx.stroke();
    }
    cx.restore();
  }
  for (const p of B.parts) {
    const a = Math.min(1, p.v * 3);
    cx.globalCompositeOperation = 'lighter'; pintaBrillo(cx, p.col, p.x, p.y, p.r * 3.4, 0.5 * a);
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = a; cx.fillStyle = p.col;
    if (p.cruz) { cx.fillRect(p.x - p.r, p.y - p.r * 0.35, p.r * 2, p.r * 0.7); cx.fillRect(p.x - p.r * 0.35, p.y - p.r, p.r * 0.7, p.r * 2); }
    else { cx.beginPath(); cx.arc(p.x, p.y, p.r * 1.2, 0, Math.PI * 2); cx.fill(); }
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
// barra con contorno (vida en rojo, turno en cian; llena, en dorado)
function barraE(x, y, w, h, frac, c1, c2) {
  cx.fillStyle = OL; cx.beginPath(); rrPath(cx, x - 2, y - 2, w + 4, h + 4, (h + 4) / 2); cx.fill();
  cx.fillStyle = '#12081c'; cx.beginPath(); rrPath(cx, x, y, w, h, h / 2); cx.fill();
  if (frac > 0) { const g = cx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); cx.fillStyle = g; cx.beginPath(); rrPath(cx, x, y, Math.max(h, w * frac), h, h / 2); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(x + h / 2, y + 1, Math.max(0, w * frac - h), h * 0.3); }
}
function pintarBarras() {
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  for (const e of B.enemigos) if (e.hp > 0 && e.alfa > 0.5) {
    const w = e.jefe ? 156 : 76, top = e.y - alto(e) - (e.jefe ? 34 : 18), x = e.x - w / 2, lleno = e.atb >= 100;
    if (e.jefe) { cx.font = '22px ' + FONT_D; cx.lineWidth = 6; cx.strokeStyle = OL; cx.strokeText(tr(e.nombre), e.x, top - 16); cx.fillStyle = '#fff'; cx.fillText(tr(e.nombre), e.x, top - 16); }
    barraE(x, top, w, e.jefe ? 12 : 9, e.hp / e.hpMax, '#ff8a8a', '#d01c3a');
    barraE(x, top + (e.jefe ? 18 : 14), w, 6, Math.min(1, e.atb / 100), lleno ? '#ffe58a' : '#9af4ff', lleno ? '#ffb000' : '#14a8d8');
  }
}

;
// Fans of Rumble: Tácticas · COMBATE: barras de tiempo (cada uno actúa cuando se le llena), menús, técnicas, objetos, IA enemiga y final del combate.
'use strict';
/* =========================================================
   CREAR LOS LUCHADORES
   ========================================================= */
// las posiciones se piensan en el campo antiguo (y de 205 a 420) y aEscena las lleva al suelo de la maqueta (y de 400 a 650)
const aEscena = ([x, y]) => [x, Math.round(400 + (y - 205) * 1.15)];
const profundidad = y => 0.94 + (y - 430) / 200 * 0.08;   // lo de delante, un poco más grande
const POS_HEROES = [[374, 211], [406, 270], [438, 327], [470, 385]];
const alto = u => (SPR[u.key] ? SPR[u.key].ay : 50) * u.esc;   // altura del dibujo en pantalla
function posEnemigos(lista) {
  const n = lista.length, jefe = lista.findIndex(k => ENEMIGOS[k].jefe);
  if (jefe >= 0) return lista.map((k, i) => i === jefe ? [215, 372] : i < jefe ? [70, 245] : [78, 410]);
  return { 1: [[170, 340]], 2: [[120, 265], [225, 375]], 3: [[105, 240], [240, 310], [105, 395]], 4: [[90, 235], [225, 270], [90, 360], [225, 410]] }[n];
}
const nombreHeroe = key => CFG.cards[key].name;
function nombreDe(key) {
  const e = ENEMIGOS[key]; if (e && e.nombre) return e.nombre;
  const c = CFG.enemyCards[key] || CFG.cards[key];
  return (c && c.name) || key;
}
function estadoVacio() { return { atk: 0, def: 0, prisa: 0, provoca: 0, bajo: 0, aturdido: 0 }; }
function crearHeroe(key, i) {
  const s = statsHeroe(key), g = SAVE.heroes[key];
  const hp = g.hp == null ? s.hp : Math.min(g.hp, s.hp), mp = g.mp == null ? s.mp : Math.min(g.mp, s.mp);
  return { key, lado: 'h', nombre: nombreHeroe(key), lvl: g.lvl, ...s, hpMax: s.hp, mpMax: s.mp, hp, mp, atb: rand(10, 60),
    x: aEscena(POS_HEROES[i])[0], y: aEscena(POS_HEROES[i])[1], esc: 0.95 * 1.25 * profundidad(aEscena(POS_HEROES[i])[1]), id: ++B_ID, est: estadoVacio(), guardia: false, esperando: false, dx: 0, golpe: 0, alfa: 1 };
}
let B_ID = 0;
function crearEnemigo(key, pos) {
  const e = ENEMIGOS[key]; pos = aEscena(pos);
  return { key, lado: 'e', nombre: nombreDe(key), jefe: !!e.jefe, corrupto: !!e.corrupto, hp: e.hp, hpMax: e.hp, mp: 0, mpMax: 0, atk: e.atk, def: e.def, mag: e.atk, spd: e.spd,
    atb: rand(0, 45), x: pos[0], y: pos[1], esc: (e.esc || 1.2) * 1.25 * profundidad(pos[1]), id: ++B_ID, est: estadoVacio(), guardia: false, esperando: false, dx: 0, golpe: 0, alfa: 1, muerto: false, fase2: false };
}

/* =========================================================
   EMPEZAR Y BUCLE
   ========================================================= */
function empezarBatalla(wi, li) {
  const nivel = MUNDOS[wi].niveles[li];
  const pos = posEnemigos(nivel.e);
  const heroes = SAVE.grupo.map((k, i) => crearHeroe(k, i));
  if (heroes.every(h => h.hp <= 0)) { aviso('Tu grupo está fuera de combate: pasa por el café.'); return; }
  B = { wi, li, nivel, heroes, enemigos: nivel.e.map((k, i) => crearEnemigo(k, pos[i])), cola: [], listos: [], menu: null, eligiendo: null,
    ocupado: false, pausa: false, fin: false, t: 0, esperas: [], parts: [], nums: [], ondas: [], fx: [], anims: [], fantasmas: [], parada: 0, temblor: 0, revivido: false, oroRobado: 0, ultimo: 0 };
  mostrar('p-batalla'); ajustarCanvas(); pintarFilas(); cerrarMenu();
  const musica = nivel.jefe ? MUNDOS[wi].musica : HEROES[SAVE.grupo[0]].fac;
  musicSet(TRACKS[musica] ? musica : 'boss');
  cartel(nivel.jefe ? '¡Jefe: ' + nombreDe(nivel.e.find(k => ENEMIGOS[k].jefe)) + '!' : nivel.nombre, nivel.jefe);
  play('horn'); evento('batalla_empieza', { mundo: wi, nivel: li });
  B.ultimo = performance.now(); requestAnimationFrame(bucle);
}
// la escena es de 540 × 960 lógicos: se escala para caber entera en la pantalla (la interfaz de encima, igual)
function ajustarCanvas() {
  const p = $('#p-batalla'), W = p.clientWidth || innerWidth, H = p.clientHeight || innerHeight, K = Math.max(0.2, Math.min(W / LW, H / LH));
  const esc = $('#escena'); esc.style.width = LW * K + 'px'; esc.style.height = LH * K + 'px'; $('#capa').style.transform = `scale(${K})`;
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  cv.width = Math.round(LW * K * dpr); cv.height = Math.round(LH * K * dpr);
}
window.addEventListener('resize', () => { if (B) ajustarCanvas(); });
function bucle(ahora) {
  if (!B) return;
  const dt = Math.min(0.05, (ahora - B.ultimo) / 1000); B.ultimo = ahora;
  if (!B.pausa) actualizar(dt * (SAVE.ajustes.vel || 1));
  dibujar();
  requestAnimationFrame(bucle);
}
// espera en tiempo de juego (se para con la pausa y va más rápido con la velocidad)
function espera(ms) { return new Promise(r => B.esperas.push({ fin: B.t + ms / 1000, r })); }
const vivos = lista => lista.filter(u => u.hp > 0);

function actualizar(dt) {
  if (B.parada > 0) { B.parada -= dt; dt *= 0.08; }   // parón al golpear fuerte
  B.t += dt;
  avanzaFx(dt);
  for (let i = B.esperas.length - 1; i >= 0; i--) if (B.t >= B.esperas[i].fin) { const e = B.esperas.splice(i, 1)[0]; e.r(); }
  // partículas, números y ondas
  for (const p of B.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.v -= dt; }
  B.parts = B.parts.filter(p => p.v > 0);
  for (const n of B.nums) n.v += dt; B.nums = B.nums.filter(n => n.v < 1.1);
  for (const o of B.ondas) o.v += dt; B.ondas = B.ondas.filter(o => o.v < o.dur);
  B.temblor = Math.max(0, B.temblor - dt * 30);
  for (const u of [...B.heroes, ...B.enemigos]) { u.golpe = Math.max(0, u.golpe - dt * 4); if (u.muerto && u.alfa > 0) u.alfa = Math.max(0, u.alfa - dt * 1.6); }
  if (B.fin) return;
  // las barras: se paran mientras alguien actúa y, en modo Espera, mientras eliges
  const parar = B.ocupado || (SAVE.ajustes.espera && B.menu);
  if (!parar) {
    for (const u of [...B.heroes, ...B.enemigos]) {
      if (u.hp <= 0 || u.esperando) continue;
      u.atb += (AJUSTES.atbBase + u.spd * AJUSTES.atbVel) * (u.est.prisa > 0 ? 1.5 : 1) * (u.fase2 ? 1.35 : 1) * dt;
      if (u.atb >= 100) turnoLleno(u);
    }
  }
  if (!B.menu && B.listos.length) abrirMenu(B.listos[0]);
  if (!B.ocupado && B.cola.length) ejecutar(B.cola.shift());
  actualizarFilas();
}
function turnoLleno(u) {
  u.atb = 100; u.guardia = false;
  if (u.est.aturdido > 0) { u.est.aturdido--; u.atb = 0; numero(u, 'ATURDIDO', '#c08bff', 18); return; }
  u.esperando = true;
  if (u.lado === 'h') { B.listos.push(u); play('select'); }
  else B.cola.push(decidirEnemigo(u));
}

/* =========================================================
   EFECTOS
   ========================================================= */
let cartelT = null;
function cartel(txt, malo) { const c = $('#cartel'); c.textContent = txt; c.classList.toggle('malo', !!malo); c.hidden = false; clearTimeout(cartelT); cartelT = setTimeout(() => (c.hidden = true), 1500); }
function numero(u, txt, col = '#fff', tam = 26) { B.nums.push({ x: u.x + rand(-8, 8), y: u.y - alto(u) * 0.7, txt: String(txt), col, tam, v: 0 }); }
function chispas(x, y, cols, n = 14, vel = 160) { for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), s = rand(vel * 0.4, vel); B.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 380, v: rand(0.35, 0.7), r: rand(2, 4.5), col: pick(cols) }); } }
function onda(x, y, col, r = 70, dur = 0.45) { B.ondas.push({ x, y, col, r, dur, v: 0 }); }
function centro(u) { return [u.x, u.y - alto(u) * 0.45]; }
function efecto(fx, u) {
  const [x, y] = centro(u);
  if (fx === 'slam') { onda(x, u.y, '#ffb347', 80); chispas(x, u.y - 6, ['#ffb347', '#ff7a1a', '#fff'], 16); B.temblor = 6; }
  else if (fx === 'tajo') { B.ondas.push({ x, y, col: '#fff', tajo: true, dur: 0.25, v: 0 }); chispas(x, y, ['#fff', '#ffe58a'], 10); }
  else if (fx === 'rayo') { B.ondas.push({ x, y, col: '#22e3ff', rayo: true, dur: 0.3, v: 0 }); chispas(x, y, ['#22e3ff', '#fff'], 12); }
  else if (fx === 'alma') { chispas(x, y, ['#5ef2a0', '#c8ffe0'], 16, 120); onda(x, y, '#5ef2a0', 50); }
  else if (fx === 'balas') { chispas(x, y, ['#ffe14d', '#ff7a1a'], 8, 220); }
  else if (fx === 'cura') { for (let i = 0; i < 10; i++) B.parts.push({ x: x + rand(-18, 18), y: y + rand(-10, 20), vx: 0, vy: rand(-70, -40), v: rand(0.6, 1), r: rand(2.5, 4), col: pick(['#8be06a', '#d6ffc2', '#fff']), cruz: true }); }
  else chispas(x, y, ['#fff', '#ffb347'], 10);
}

/* =========================================================
   CÁLCULOS
   ========================================================= */
function danio(at, ob, stat, pow) {
  let n = at[stat] * pow * 2 * AJUSTES.defensa / (AJUSTES.defensa + ob.def);
  if (at.est.atk > 0) n *= 1.4; if (at.est.bajo > 0) n *= 0.7;
  if (ob.est.def > 0) n *= 0.6; if (ob.guardia) n *= 0.5;
  n *= rand(0.9, 1.1);
  const crit = Math.random() < AJUSTES.critico; if (crit) n *= AJUSTES.critMult;
  return { n: Math.max(1, Math.round(n)), crit };
}
function herir(u, d) {
  if (u.hp <= 0) return;
  u.hp = Math.max(0, u.hp - d.n); u.golpe = 1; luzGolpe(u, d);
  numero(u, d.n, d.crit ? '#ffcb3d' : '#fff', d.crit ? 34 : 26); if (d.crit) { cartelCrit(); B.temblor = Math.max(B.temblor, 5); }
  play('hit');
  if (u.hp <= 0) caer(u);
  else if (u.jefe && !u.fase2 && u.hp < u.hpMax / 2) { u.fase2 = true; cartel(u.nombre + ' se enfada', true); play('womp'); }
}
function cartelCrit() { numeroLibre('¡CRÍTICO!', '#ffcb3d'); }
function numeroLibre(t, col) { B.nums.push({ x: LW / 2, y: 214, txt: t, col, tam: 30, v: 0 }); }
function curar(u, n) { if (u.hp <= 0) return; n = Math.round(Math.min(n, u.hpMax - u.hp)); u.hp += n; numero(u, '+' + n, '#8be06a'); efecto('cura', u); }
function caer(u) {
  u.esperando = false; u.atb = 0; u.est = estadoVacio();
  B.cola = B.cola.filter(a => a.actor !== u);
  if (u.lado === 'h') { B.listos = B.listos.filter(x => x !== u); if (B.menu && B.menu.h === u) cerrarMenu(); play('womp'); }
  else { u.muerto = true; chispas(...centro(u), ['#fff', '#cdb9ea', '#8f7ab0'], 18, 140); play('poof'); }
}
function revivir(u, frac) { u.hp = Math.max(1, Math.round(u.hpMax * frac)); u.muerto = false; u.alfa = 1; u.atb = 0; numero(u, 'REVIVE', '#8be06a', 22); efecto('cura', u); play('revive'); }
function otroVivo(lado, prefer) {
  const l = vivos(lado === 'e' ? B.enemigos : B.heroes); if (prefer && prefer.hp > 0) return prefer; return l.length ? pick(l) : null;
}

/* =========================================================
   EJECUTAR UNA ACCIÓN (de héroe o de enemigo)
   ========================================================= */
async function ejecutar(a) {
  const u = a.actor; if (!u || u.hp <= 0) return;
  B.ocupado = true; B.actuando = u;
  try {
    if (u.lado === 'h') await accionHeroe(u, a); else await accionEnemigo(u, a);
  } catch (err) { console.error(err); }
  u.atb = 0; u.esperando = false;
  for (const k of ['atk', 'def', 'prisa', 'provoca', 'bajo']) if (u.est[k] > 0) u.est[k]--;
  await espera(160);
  B.ocupado = false; B.actuando = null;
  comprobarFin();
}
async function embestir(u, dir) {   // el que actúa da un paso adelante
  const d = u.lado === 'h' ? -1 : 1;
  for (let i = 1; i <= 6; i++) { u.dx = d * 30 * (i / 6); await espera(16); }
  if (dir === 'volver') return;
}
async function retroceder(u) { for (let i = 5; i >= 0; i--) { u.dx = (u.lado === 'h' ? -1 : 1) * 30 * (i / 6); await espera(16); } u.dx = 0; }

async function accionHeroe(h, a) {
  if (a.tipo === 'defender') { h.guardia = true; numero(h, 'DEFIENDE', '#c08bff', 20); play('shield'); await espera(350); return; }
  if (a.tipo === 'atacar') {
    const ob = otroVivo('e', a.obj); if (!ob) return;
    const A = TEC_ANIM.atacar; await A.antes(h, [ob]); play(pick(['hit', 'slam'])); A.golpe(h, ob); herir(ob, danio(h, ob, 'atk', 1)); const gana = Math.min(AJUSTES.caosAtaque, h.mpMax - h.mp); if (gana > 0) { h.mp += gana; numero(h, '+' + gana + ' CAOS', '#f3a6ff', 18); } await espera(260); await A.despues(h); return;
  }
  if (a.tipo === 'objeto') {
    const o = OBJETOS[a.id]; if (!(SAVE.items[a.id] > 0)) { aviso('Ya no te quedan.'); return; }
    SAVE.items[a.id]--; guardar(); cartel(o.nombre); await embestir(h);
    if (o.a === 'grupo') vivos(B.heroes).forEach(x => curar(x, o.curaFija));
    else if (o.revive) { const ob = a.obj && a.obj.hp <= 0 ? a.obj : B.heroes.find(x => x.hp <= 0); if (ob) revivir(ob, o.revive); }
    else { const ob = otroVivo('h', a.obj); if (o.curaFija) curar(ob, o.curaFija); if (o.caos) { const n = Math.min(o.caos, ob.mpMax - ob.mp); ob.mp += n; numero(ob, '+' + n + ' CAOS', '#f3a6ff', 20); } }
    play('heal'); await espera(420); await retroceder(h); return;
  }
  // técnica
  const t = TECNICAS[a.id]; if (h.mp < t.mp) return;
  h.mp -= t.mp; cartel(t.nombre); play(t.sfx || 'card');
  // a quién va (para la animación) y la animación de la técnica (espectaculo-tecnicas.js)
  const obs = t.a === 'enemigo' ? [otroVivo('e', a.obj)] : t.a === 'enemigos' ? vivos(B.enemigos) : t.a === 'aliado' ? [otroVivo('h', a.obj)]
    : t.a === 'caido' ? [a.obj && a.obj.hp <= 0 ? a.obj : B.heroes.find(x => x.hp <= 0)].filter(Boolean) : t.a === 'yo' ? [h] : vivos(B.heroes);
  const an = TEC_ANIM[a.id] || {}, vuelve = () => (an.despues ? an.despues(h, obs) : retroceder(h));
  if (an.antes) await an.antes(h, obs); else { await embestir(h); await espera(120); }
  if (t.ruleta) { await ruleta(h); await vuelve(); return; }
  if (t.a === 'enemigo' || t.a === 'enemigos') {
    for (let g = 0; g < (t.golpes || 1); g++) {
      for (const ob of obs) {
        if (!ob || ob.hp <= 0) continue;
        if (t.pow) { if (an.golpe) an.golpe(h, ob, g); else efecto(t.fx, ob); const d = danio(h, ob, t.st, t.pow); herir(ob, d); if (t.roba) curar(h, d.n * t.roba); }
        if (t.aturde && ob.hp > 0) { if (Math.random() < (ob.jefe ? t.aturde * 0.4 : t.aturde)) { ob.est.aturdido = 1; numero(ob, 'SIN TURNO', '#c08bff', 18); } else numero(ob, 'FALLA', '#cdb9ea', 18); }
      }
      if (t.golpes > 1) { play(t.sfx); await (an.entre ? an.entre(h, obs, g) : espera(200)); }
    }
    if (t.caosGrupo) for (const ob of vivos(B.heroes)) { const n = Math.min(t.caosGrupo, ob.mpMax - ob.mp); if (n > 0) { ob.mp += n; numero(ob, '+' + n + ' CAOS', '#f3a6ff', 20); } }
    if (t.oro) { SAVE.oro += t.oro; numero(h, '+' + t.oro + ' oro', '#ffcb3d', 20); guardar(); }
  } else if (t.a === 'grupo' || t.a === 'yo') {
    const obs = t.a === 'yo' ? [h] : vivos(B.heroes);
    for (const ob of obs) {
      if (t.mejora) { ob.est[t.mejora] = t.turnos + (ob === h ? 1 : 0); if (t.extra) ob.est[t.extra] = t.turnos + 1; numero(ob, { atk: 'ATQ+', def: 'DEF+', prisa: 'PRISA', provoca: 'PROVOCA' }[t.mejora], '#c08bff', 20); }
      if (t.cura) curar(ob, h[t.st] * t.cura * rand(2.6, 3));
    }
  } else if (t.a === 'aliado') {
    const ob = obs[0] || otroVivo('h', a.obj); curar(ob, h[t.st] * t.cura * rand(2.6, 3)); if (t.limpia) { ob.est.bajo = 0; ob.est.aturdido = 0; }
  } else if (t.a === 'caido') {
    const ob = obs[0]; if (ob && ob.hp <= 0) revivir(ob, t.revive); else numero(h, 'FALLA', '#cdb9ea', 18);
  }
  await espera(380); await vuelve();
}
async function ruleta(h) {
  const r = Math.random();
  if (r < 0.3) { cartel('¡Bomba de memes!'); for (const ob of vivos(B.enemigos)) { efecto('slam', ob); herir(ob, danio(h, ob, 'mag', 1.8)); } play('boom'); }
  else if (r < 0.55) { cartel('¡Curación viral!'); vivos(B.heroes).forEach(x => curar(x, x.hpMax * 0.4)); play('heal'); }
  else if (r < 0.75) { cartel('¡Lluvia de oro!'); SAVE.oro += 60; guardar(); numero(h, '+60 oro', '#ffcb3d', 24); play('crown'); }
  else if (r < 0.9) { cartel('normal…'); numero(h, 'NO PASA NADA', '#cdb9ea', 18); play('womp'); }
  else { cartel('¡Le sale mal!', true); herir(h, { n: Math.round(h.hpMax * 0.1), crit: false }); play('laugh'); }
  await espera(500);
}

/* ---------- IA enemiga ---------- */
function decidirEnemigo(u) {
  const accs = ENEMIGOS[u.key].acc.filter(x => {
    if (x.t === 'curar' && !x.yo) return vivos(B.enemigos).some(e => e.hp < e.hpMax * 0.7);
    if (x.t === 'curar' && x.yo) return u.hp < u.hpMax * 0.6;
    if (x.t === 'llamar') return vivos(B.enemigos).length < 4;
    return true;
  });
  let tot = accs.reduce((s, x) => s + x.p, 0), r = Math.random() * tot, elegida = accs[0];
  for (const x of accs) { r -= x.p; if (r <= 0) { elegida = x; break; } }
  return { actor: u, acc: elegida };
}
function objetivoHeroe() {
  const l = vivos(B.heroes); const prov = l.filter(h => h.est.provoca > 0);
  return prov.length ? pick(prov) : pick(l);
}
async function accionEnemigo(u, a) {
  const x = a.acc; cartel(x.n, true);
  await previaEnemigo(u, x); await embestir(u); if (x.sfx) play(x.sfx);
  if (x.t === 'golpe' || x.t === 'drenar' || x.t === 'robar' || x.t === 'aturdir') {
    const h = objetivoHeroe(); if (!h) return;
    efecto(u.jefe ? 'slam' : 'tajo', h); golpeEnemigo(u, h, x); const d = danio(u, h, 'atk', x.pow || 1); herir(h, d);
    if (x.t === 'drenar') curar(u, d.n * 0.5);
    if (x.t === 'robar') { const n = Math.min(SAVE.oro, 10 + Math.round(rand(0, 10))); if (n > 0) { SAVE.oro -= n; B.oroRobado += n; numero(h, '−' + n + ' oro', '#ffcb3d', 20); guardar(); } }
    if (x.t === 'aturdir' && h.hp > 0 && Math.random() < 0.6) { h.est.aturdido = 1; numero(h, 'SIN TURNO', '#c08bff', 18); }
  } else if (x.t === 'todos') {
    B.temblor = 7; for (const h of vivos(B.heroes)) { efecto('slam', h); golpeEnemigo(u, h, x); herir(h, danio(u, h, 'atk', x.pow)); }
  } else if (x.t === 'curar') {
    const l = vivos(B.enemigos).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax); const ob = x.yo ? u : l[0];
    curar(ob, x.yo ? u.hpMax * 0.08 * x.pow : u.atk * x.pow * 2);
  } else if (x.t === 'bajar') {
    for (const h of vivos(B.heroes)) { h.est.bajo = 3; numero(h, 'ATQ−', '#ff8aa0', 20); }
  } else if (x.t === 'llamar') {
    const ocup = B.enemigos.filter(e => !e.muerto).map(e => e.x + ',' + e.y);
    const sitio = [[155, 205], [65, 325], [300, 215], [290, 420]].find(p => !ocup.includes(aEscena(p).join(','))) || [60 + rand(0, 200), 230 + rand(0, 160)];
    const n = crearEnemigo(x.que, sitio); n.atb = 0; B.enemigos.push(n); chispas(n.x, n.y - 20, ['#c08bff', '#fff'], 16); numero(n, '¡CONTRATADO!', '#ff8aa0', 16);
  }
  await espera(380); await retroceder(u);
}


;
// Fans of Rumble: Tácticas · ESPECTÁCULO (efectos): las piezas de las animaciones de los ataques. Rayos de luz al golpear, columnas
// de luz, ondas, tajos gigantes, relámpagos, auras, proyectiles, escudos, lluvias, entrada de técnica con el héroe en grande,
// estelas, parón al golpear (hit-stop) y las animaciones con tiempo (anim). Se pintan en tres capas: detrás, delante y pantalla.
'use strict';
const TAU = Math.PI * 2;

/* ---------- tiempo: animaciones que esperan (se paran con la pausa y van más rápido con la velocidad) ---------- */
function anim(seg, fn) { return new Promise(r => B.anims.push({ ini: B.t, seg, fn, r })); }
const suaveFx = p => p * p * (3 - 2 * p);
const sale = p => 1 - (1 - p) * (1 - p);
const entra = p => p * p;
function parada(seg) { B.parada = Math.max(B.parada || 0, seg); }   // el mundo se congela un instante al golpear fuerte
function fx(o) { o.v = 0; B.fx.push(o); return o; }

function avanzaFx(dtReal) {
  for (let i = B.anims.length - 1; i >= 0; i--) { const a = B.anims[i], p = Math.min(1, (B.t - a.ini) / a.seg); a.fn(p); if (p >= 1) { B.anims.splice(i, 1); a.r(); } }
  for (const o of B.fx) { o.v += dtReal; if (o.mueve) o.mueve(o, dtReal); }
  B.fx = B.fx.filter(o => o.v < o.dur);
  for (const g of B.fantasmas) g.v += dtReal; B.fantasmas = B.fantasmas.filter(g => g.v < 0.3);
  for (const u of [...B.heroes, ...B.enemigos]) if (u.estela) { u.tEstela = (u.tEstela || 0) + dtReal; if (u.tEstela > 0.025) { u.tEstela = 0; B.fantasmas.push({ u, x: u.x + u.dx, y: u.y + (u.dy || 0), col: u.estela, v: 0 }); } }
}

/* ---------- golpes: rayos de luz en cada impacto (los usa herir) ---------- */
function luzGolpe(u, d) {
  const [x, y] = [u.x + (u.dx || 0), u.y - alto(u) * 0.48], fuerte = d.crit || d.n > 80, col = u.lado === 'h' ? '#ff6a5a' : (d.crit ? '#ffcb3d' : '#fff2c0');
  fx({ t: 'rayos', x, y, col, n: fuerte ? 18 : 12, largo: fuerte ? 230 : 150, ancho: fuerte ? 0.09 : 0.07, rot: rand(0, TAU), dur: fuerte ? 0.45 : 0.32 });
  fx({ t: 'nucleo', x, y, col, r: fuerte ? 70 : 50, dur: fuerte ? 0.4 : 0.3 });
  chispasLuz(x, y, col, u.lado === 'h' ? 0 : Math.PI, fuerte ? 18 : 11);
  fx({ t: 'anillo', x, y: u.y, r: fuerte ? 110 : 70, col, grosor: 6, dur: 0.35 });
  parada(fuerte ? 0.11 : 0.05);
  if (d.crit) { fx({ t: 'destello', col: '#fff6d8', a: 0.28, dur: 0.2 }); B.temblor = Math.max(B.temblor, 8); }
}

/* ---------- atajos para las coreografías ---------- */
const rayos = (x, y, col, largo = 200, n = 16, dur = 0.45, ancho = 0.08) => fx({ t: 'rayos', x, y, col, n, largo, ancho, rot: rand(0, TAU), dur });
const nucleo = (x, y, col, r = 80, dur = 0.3) => fx({ t: 'nucleo', x, y, col, r, dur });
const corteLuz = (x, y, col, ang, largo = 170, dur = 0.32) => fx({ t: 'corteLuz', x, y, col, ang, largo, dur });
const franja = (y, col, dur = 0.35) => fx({ t: 'franja', y, col, dur });
// chispas que salen hacia `dir` (0 = derecha, π = izquierda) en abanico
const chispasLuz = (x, y, col, dir, n = 14, dur = 0.45) => fx({ t: 'chispasLuz', x, y, col, dur, chispas: Array.from({ length: n }, () => ({ a: dir + rand(-0.75, 0.75), v: rand(120, 340), g: rand(2, 4.5), blanca: Math.random() < 0.4 })) });
const anillo = (x, y, col, r = 120, dur = 0.45, grosor = 8) => fx({ t: 'anillo', x, y, col, r, grosor, dur });
const pilar = (x, y, col, ancho = 70, dur = 0.8) => fx({ t: 'pilar', x, y, col, ancho, dur });
const destello = (col = '#fff', a = 0.6, dur = 0.25) => fx({ t: 'destello', col, a, dur });
const oscuro = (dur = 1, a = 0.55) => fx({ t: 'oscuro', a, dur });
const aura = (u, col, dur = 0.9) => fx({ t: 'aura', u, col, dur });
const escudo = (u, col, dur = 1.1) => fx({ t: 'escudo', u, col, dur });
const rayoCielo = (x, y, col, dur = 0.4) => fx({ t: 'rayo', x, y, col, dur, semilla: rand(0, 1000) });
const tajoFx = (x, y, col, ang = 0.6, r = 110, dur = 0.32) => fx({ t: 'tajo', x, y, col, ang, r, dur });
const grieta = (x, y, col = '#ffb347', dur = 0.9) => fx({ t: 'grieta', x, y, col, dur, ramas: Array.from({ length: 7 }, (_, i) => ({ a: i / 7 * TAU + rand(-0.3, 0.3), l: rand(60, 130) })) });
const textoFx = (txt, x, y, col, tam = 60, dur = 0.8) => fx({ t: 'texto', txt, x, y, col, tam, dur });
const velocidad = (y, col, dur = 0.5) => fx({ t: 'velocidad', y, col, dur, lineas: Array.from({ length: 14 }, () => ({ y: rand(-60, 60), l: rand(80, 260), x: rand(0, 540), v: rand(900, 1600) })) });
function proyectil(x0, y0, x1, y1, seg, forma, col, arco = 0) {
  return fx({ t: 'proyectil', x0, y0, x1, y1, dur: seg, forma, col, arco, rot: rand(0, TAU) });
}
function lluvia(cx, ancho, forma, col, n = 18, dur = 1.1) {
  return fx({ t: 'lluvia', forma, col, dur, cosas: Array.from({ length: n }, () => ({ x: cx + rand(-ancho / 2, ancho / 2), y: rand(-200, 60), vy: rand(500, 800), r: rand(0, TAU), vr: rand(-8, 8) })),
    mueve: (o, dt) => { for (const c of o.cosas) { c.y += c.vy * dt; c.r += c.vr * dt; } } });
}
const estela = (u, col) => { u.estela = col; };
const sinEstela = u => { u.estela = null; };
// mueve a un luchador (dx: hacia los lados; dy: hacia arriba con negativo) con la curva que se pida
function mover(u, dx, dy, seg, curva = suaveFx, salto = 0) {
  const x0 = u.dx, y0 = u.dy || 0;
  return anim(seg, p => { const k = curva(p); u.dx = lerp(x0, dx, k); u.dy = lerp(y0, dy, k) - Math.sin(p * Math.PI) * salto; });
}
const volverCasa = (u, seg = 0.3, salto = 0) => mover(u, 0, 0, seg, suaveFx, salto);
// la entrada de la técnica: la pantalla se oscurece, una franja cruza con el héroe en grande y el nombre
async function entradaTecnica(h, nombre, col) {
  oscuro(1.1, 0.5); fx({ t: 'corte', key: h.key, nombre, col, dur: 0.95 }); play('card');
  await espera(720);
}

/* =========================================================
   DIBUJO
   ========================================================= */
function pintarFx(capa) {
  const c = cx;
  if (capa === 'detras') {
    for (const g of B.fantasmas) { const sp = SPR[g.u.key]; if (!sp) continue; pintarSprite(c, g.u.key, g.x, g.y, g.u.esc, g.u.lado === 'h' ? -1 : 1, { img: siluetaDe(g.u.key, g.col), alfa: 0.45 * (1 - g.v / 0.3) }); }
  }
  for (const o of B.fx) {
    const p = Math.min(1, o.v / o.dur), cap = CAPA_FX[o.t] || 'delante'; if (cap !== capa) continue;
    c.save(); DIBUJO_FX[o.t](c, o, p); c.restore();
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
const CAPA_FX = { oscuro: 'detras', pilar: 'detras', aura: 'detras', grieta: 'detras', anillo: 'detras', corte: 'pantalla', destello: 'pantalla', texto: 'pantalla', barras: 'pantalla', ruleta: 'pantalla' };
const DIBUJO_FX = {
  oscuro(c, o, p) { c.globalAlpha = o.a * Math.min(1, p * 6, (1 - p) * 4); c.fillStyle = '#07020e'; c.fillRect(-20, -20, 580, 1000); },
  destello(c, o, p) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.a * (1 - p) * (1 - p); c.fillStyle = o.col; c.fillRect(-20, -20, 580, 1000); },
  rayos(c, o, p) {   // haces de luz que salen del golpe en todas direcciones
    c.globalCompositeOperation = 'lighter'; c.translate(o.x, o.y); c.rotate(o.rot + p * 0.5);
    const L = o.largo * sale(Math.min(1, p * 2.2)), a = (1 - p) * (1 - p);
    for (let i = 0; i < o.n; i++) {
      const ang = i / o.n * TAU, l = L * (0.55 + 0.45 * Math.abs(Math.sin(i * 7.3 + o.rot))), w = o.ancho * (i % 2 ? 0.6 : 1);
      const g = c.createLinearGradient(0, 0, Math.cos(ang) * l, Math.sin(ang) * l); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, o.col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = a * 0.9; c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ang - w) * l, Math.sin(ang - w) * l); c.lineTo(Math.cos(ang + w) * l, Math.sin(ang + w) * l); c.closePath(); c.fill();
    }
    c.globalAlpha = 1; pintaBrillo(c, o.col, 0, 0, o.largo * 0.5, a * 0.8);
  },
  nucleo(c, o, p) {   // destello en estrella: cuatro puntas finas y una franja horizontal larga (como la luz en una lente)
    c.globalCompositeOperation = 'lighter'; c.translate(o.x, o.y); const a = (1 - p) * (1 - p), r = o.r * (0.7 + sale(Math.min(1, p * 3)) * 0.6);
    const punta = (ang, largo, ancho, col) => { c.save(); c.rotate(ang); const g = c.createLinearGradient(-largo, 0, largo, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-largo, 0); c.quadraticCurveTo(0, -ancho, largo, 0); c.quadraticCurveTo(0, ancho, -largo, 0); c.fill(); c.restore(); };
    c.globalAlpha = a; punta(0, r * 4.2, r * 0.07, o.col); punta(0, r * 2.4, r * 0.035, '#ffffff');
    c.globalAlpha = a * 0.9; punta(Math.PI / 2, r * 1.5, r * 0.06, o.col); punta(Math.PI / 2, r * 1, r * 0.03, '#ffffff');
    c.globalAlpha = a * 0.6; punta(Math.PI / 4 + o.v, r * 0.9, r * 0.04, '#ffffff'); punta(-Math.PI / 4 + o.v, r * 0.9, r * 0.04, '#ffffff');
    c.globalAlpha = a; pintaBrillo(c, '#ffffff', 0, 0, r * 0.22, 1);
  },
  corteLuz(c, o, p) {   // un corte de luz que cruza al enemigo de lado a lado: aparece de golpe y se afina
    c.globalCompositeOperation = 'lighter'; c.translate(o.x, o.y); c.rotate(o.ang); c.lineCap = 'round';
    const L = o.largo * sale(Math.min(1, p * 5)), a = 1 - Math.max(0, (p - 0.2) / 0.8), afina = 1 - p * 0.85;
    for (const [w, col, al] of [[26, o.col, 0.25], [10, o.col, 0.8], [3.5, '#ffffff', 1]]) {
      c.globalAlpha = a * al; c.strokeStyle = col; c.lineWidth = w * afina; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
    }
    for (const k of [-1, 1]) { c.globalAlpha = a * 0.5; c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-L * 0.8, k * 9 * (1 + p * 3)); c.lineTo(L * 0.8, k * 9 * (1 + p * 3)); c.stroke(); }
  },
  chispasLuz(c, o, p) {   // chispas alargadas que salen disparadas en la dirección del golpe
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const s of o.chispas) {
      const d = s.v * sale(p), x = o.x + Math.cos(s.a) * d, y = o.y + Math.sin(s.a) * d + p * p * 60, cola = 18 + s.v * 0.08 * (1 - p);
      c.globalAlpha = (1 - p); c.strokeStyle = s.blanca ? '#ffffff' : o.col; c.lineWidth = s.g * (1 - p * 0.6);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(s.a) * cola, y - Math.sin(s.a) * cola); c.stroke();
    }
  },
  franja(c, o, p) {   // franja de luz horizontal que cruza toda la pantalla un instante
    c.globalCompositeOperation = 'lighter'; const a = (1 - p) * (1 - p) * 0.55, h = 26 * (1 - p * 0.7);
    const g = c.createLinearGradient(0, o.y - h, 0, o.y + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, o.col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = a; c.fillStyle = g; c.fillRect(-20, o.y - h, 580, h * 2);
  },
  anillo(c, o, p) {   // onda en el suelo hecha de trazos irregulares, que se va borrando alrededor desde un punto
    if (!o.ruido) o.ruido = Array.from({ length: 56 }, () => [rand(0, 1), rand(0, 1), rand(-1, 1)]), o.ini = rand(0, TAU);
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = o.col; c.lineCap = 'round';
    const r = o.r * (0.15 + sale(p) * 0.85), M = 56, borra = p * 1.25;
    for (let k = 0; k < M; k++) {
      const [hueco, grosor, jit] = o.ruido[k]; if (hueco < 0.18) continue;
      const f = k / M, vis = Math.min(1, Math.max(0, (f - borra) / 0.25 + 1)) * (1 - p * 0.5); if (vis <= 0) continue;
      const a1 = o.ini + f * TAU, a2 = o.ini + (k + 0.8) / M * TAU, rr = r * (1 + jit * 0.06);
      for (const [w, al] of [[o.grosor * 2.6, 0.22], [o.grosor * (0.4 + grosor), 0.9]]) {
        c.globalAlpha = al * vis * (0.5 + 0.5 * grosor); c.lineWidth = w * (1 - p * 0.6);
        c.beginPath(); c.ellipse(o.x, o.y, rr, rr * 0.34, 0, a1, a2); c.stroke();
      }
    }
  },
  pilar(c, o, p) {   // columna de luz del cielo al suelo
    c.globalCompositeOperation = 'lighter'; const a = Math.min(1, p * 5) * (1 - p) * 1.4, w = o.ancho * (0.5 + 0.5 * Math.sin(Math.min(1, p * 3) * Math.PI / 2)) * (1 + 0.06 * Math.sin(o.v * 40));
    for (const [k, al] of [[1, 0.35], [0.45, 0.7], [0.15, 1]]) {
      const g = c.createLinearGradient(o.x - w * k, 0, o.x + w * k, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, k < 0.2 ? '#ffffff' : o.col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = a * al; c.fillStyle = g; c.fillRect(o.x - w * k, 0, w * 2 * k, o.y);
    }
    c.globalAlpha = a; c.save(); c.translate(o.x, o.y); c.scale(1, 0.32); pintaBrillo(c, o.col, 0, 0, w * 2.2, 1); c.restore();
  },
  aura(c, o, p) {   // llamas de luz que suben alrededor del luchador
    const u = o.u, x = u.x + u.dx, y = u.y + (u.dy || 0), h = alto(u), a = Math.min(1, p * 5, (1 - p) * 3);
    c.globalCompositeOperation = 'lighter'; pintaBrillo(c, o.col, x, y - h * 0.5, h * 0.9, 0.55 * a);
    for (let i = 0; i < 9; i++) {
      const f = (o.v * 1.8 + i / 9) % 1, ax = x + Math.sin(i * 2.4 + o.v * 3) * h * 0.35, ay = y - f * h * 1.2;
      pintaBrillo(c, o.col, ax, ay, 18 * (1 - f) + 6, a * (1 - f) * 0.9);
    }
    c.globalAlpha = a * 0.8; c.strokeStyle = o.col; c.lineWidth = 3;
    for (let k = 0; k < 2; k++) { const f = (o.v * 1.5 + k * 0.5) % 1; c.globalAlpha = a * (1 - f); c.beginPath(); c.ellipse(x, y - f * h * 0.6, 34 + f * 10, 11, 0, 0, TAU); c.stroke(); }
  },
  escudo(c, o, p) {   // cúpula de hexágonos
    const u = o.u, x = u.x + u.dx, y = u.y - alto(u) * 0.45, R = alto(u) * 0.75, a = Math.min(1, p * 5, (1 - p) * 3);
    c.globalCompositeOperation = 'lighter'; pintaBrillo(c, o.col, x, y, R * 1.3, 0.35 * a);
    c.globalAlpha = a * 0.75; c.strokeStyle = o.col; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, R * (0.8 + 0.2 * sale(Math.min(1, p * 3))), 0, TAU); c.stroke();
    c.globalAlpha = a * 0.45;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const hx = x + i * 22 + (j % 2 ? 11 : 0), hy = y + j * 19; if (Math.hypot(hx - x, hy - y) > R * 0.85) continue;
      c.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + Math.PI / 6; c.lineTo(hx + Math.cos(an) * 10, hy + Math.sin(an) * 10); } c.closePath(); c.stroke();
    }
  },
  rayo(c, o, p) {   // relámpago del cielo, que cambia de forma cada fotograma
    c.globalCompositeOperation = 'lighter'; const a = p < 0.15 ? 1 : (1 - p) * 1.2;
    const pts = [[o.x + rand(-30, 30), 0]], n = 9; for (let i = 1; i < n; i++) pts.push([o.x + rand(-28, 28) * (1 - i / n), o.y * i / n]); pts.push([o.x, o.y]);
    for (const [w, col, al] of [[18, o.col, 0.35], [7, o.col, 0.9], [2.5, '#ffffff', 1]]) { c.globalAlpha = a * al; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    pintaBrillo(c, o.col, o.x, o.y, 110, a * 0.8);
  },
  tajo(c, o, p) {   // media luna de luz: gruesa cerca de la punta, afilada en la cola, con el borde irregular; se borra de la cola a la punta
    if (!o.ruido) o.ruido = Array.from({ length: 41 }, () => rand(-1, 1));
    c.globalCompositeOperation = 'lighter'; c.translate(o.x, o.y); c.rotate(o.ang);
    const N = 40, a0 = -Math.PI * 0.85, arco = Math.PI * 1.25, cabeza = sale(Math.min(1, p * 2.6)), borra = Math.max(0, (p - 0.12) / 0.88) * 1.15;
    const punto = (t, dr) => { const an = a0 + arco * t, r = o.r * (1 + o.ruido[Math.round(t * N)] * 0.05) + dr; return [Math.cos(an) * r, Math.sin(an) * r]; };
    for (const [W, col, al] of [[30, o.col, 0.28], [13, o.col, 0.85], [4.5, '#ffffff', 1]]) {
      for (let i = 0; i < N; i++) {
        const t0 = i / N, t1 = (i + 1) / N; if (t1 > cabeza) break;
        const rel = t0 / Math.max(0.01, cabeza);                                            // 0 en la cola, 1 en la punta
        const ancho = W * Math.pow(rel, 0.8) * (1 - Math.pow(rel, 7)) * (1 + o.ruido[i] * 0.3);
        const vis = Math.min(1, Math.max(0, (t0 - borra) / 0.22 + 1)) * Math.min(1, Math.max(0, (t0 - borra * 0.9) * 6 + 0.4));   // se borra desde la cola
        if (vis <= 0 || ancho <= 0.3) continue;
        const [ax, ay] = punto(t0, ancho / 2), [bx, by] = punto(t1, ancho / 2), [cx2, cy2] = punto(t1, -ancho / 2), [dx2, dy2] = punto(t0, -ancho / 2);
        c.globalAlpha = al * vis * (0.55 + 0.45 * rel); c.fillStyle = col;
        c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(cx2, cy2); c.lineTo(dx2, dy2); c.closePath(); c.fill();
      }
    }
  },
  grieta(c, o, p) {
    c.globalCompositeOperation = 'lighter'; const a = Math.min(1, p * 8) * (1 - p), L = sale(Math.min(1, p * 4));
    c.strokeStyle = o.col; c.lineCap = 'round';
    for (const r of o.ramas) for (const [w, al] of [[7, 0.3], [2.5, 1]]) {
      c.globalAlpha = a * al; c.lineWidth = w; c.beginPath(); c.moveTo(o.x, o.y);
      const mx = o.x + Math.cos(r.a + 0.25) * r.l * 0.5 * L, my = o.y + Math.sin(r.a + 0.25) * r.l * 0.17 * L; c.lineTo(mx, my); c.lineTo(o.x + Math.cos(r.a) * r.l * L, o.y + Math.sin(r.a) * r.l * 0.34 * L); c.stroke();
    }
  },
  texto(c, o, p) {
    const e = p < 0.15 ? 0.4 + p / 0.15 * 0.8 : p < 0.25 ? 1.2 - (p - 0.15) * 2 : 1;
    c.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1; c.translate(o.x, o.y); c.scale(e, e); c.rotate(-0.06);
    c.font = o.tam + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = o.tam * 0.24; c.strokeStyle = OL; c.strokeText(tr(o.txt), 0, 0); c.fillStyle = o.col; c.fillText(tr(o.txt), 0, 0);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.35; c.fillText(tr(o.txt), 0, 0);
  },
  velocidad(c, o, p) {
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = o.col; c.lineCap = 'round';
    for (const l of o.lineas) { const x = (l.x + l.v * o.v) % 700 - 80; c.globalAlpha = (1 - p) * 0.6; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, o.y + l.y); c.lineTo(x - l.l, o.y + l.y); c.stroke(); }
  },
  proyectil(c, o, p) {
    const k = o.forma === 'bala' ? p : suaveFx(p), x = lerp(o.x0, o.x1, k), y = lerp(o.y0, o.y1, k) - Math.sin(p * Math.PI) * o.arco;
    const px = lerp(o.x0, o.x1, Math.max(0, k - 0.12)), py = lerp(o.y0, o.y1, Math.max(0, k - 0.12)) - Math.sin(Math.max(0, p - 0.12) * Math.PI) * o.arco;
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = o.col; c.lineCap = 'round';
    c.globalAlpha = 0.7; c.lineWidth = o.forma === 'bala' ? 3 : 10; c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke();
    pintaBrillo(c, o.col, x, y, o.forma === 'bala' ? 16 : 34, 1);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (o.forma === 'moneda') { c.fillStyle = '#ffcb3d'; c.beginPath(); c.ellipse(x, y, 9 * Math.abs(Math.cos(o.v * 12)) + 2, 9, 0, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
    else dot(c, x, y, o.forma === 'bala' ? 3 : 7, '#ffffff');
  },
  lluvia(c, o, p) {
    const a = Math.min(1, (1 - p) * 4);
    for (const k of o.cosas) {
      if (k.y < -20 || k.y > 980) continue; c.save(); c.globalAlpha = a; c.translate(k.x, k.y); c.rotate(k.r);
      if (o.forma === 'moneda') { c.fillStyle = '#ffcb3d'; c.beginPath(); c.ellipse(0, 0, 9 * Math.abs(Math.cos(k.r)) + 2, 9, 0, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
      else if (o.forma === 'lapida') { c.fillStyle = '#8c8aa0'; c.beginPath(); c.moveTo(-12, 14); c.lineTo(-12, -4); c.arc(0, -4, 12, Math.PI, 0); c.lineTo(12, 14); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke(); }
      else if (o.forma === 'papel') { c.fillStyle = '#f4ead8'; c.fillRect(-9, -6, 18, 12); c.fillStyle = '#d8323a'; c.fillRect(4, -5, 4, 4); c.lineWidth = 1.5; c.strokeStyle = OL; c.strokeRect(-9, -6, 18, 12); }
      else { c.globalCompositeOperation = 'lighter'; pintaBrillo(c, o.col, 0, 0, 14, 0.9); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.fillRect(-2, -6, 4, 12); c.fillRect(-6, -2, 12, 4); }
      c.restore();
    }
  },
  corte(c, o, p) {   // la franja de la técnica: entra, se queda y sale, con el héroe en grande y el nombre
    const ent = p < 0.25 ? sale(p / 0.25) : p > 0.8 ? 1 - entra((p - 0.8) / 0.2) : 1, y = 330, h = 190;
    c.translate(0, y); c.rotate(-0.12);
    c.globalAlpha = 0.92 * ent; const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#120624'); g.addColorStop(0.5, '#2a0f48'); g.addColorStop(1, '#120624');
    c.fillStyle = g; c.fillRect(-60, -h / 2, 660 * ent, h);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = ent;
    for (let i = 0; i < 16; i++) { const yy = (i * 37 % h) - h / 2, x = (o.v * 1800 + i * 97) % 760 - 100; c.fillStyle = o.col; c.globalAlpha = 0.25 * ent; c.fillRect(x, yy, 120 + (i % 3) * 60, 2); }
    c.globalAlpha = ent; c.fillStyle = o.col; c.fillRect(-60, -h / 2, 660, 4); c.fillRect(-60, h / 2 - 4, 660, 4);
    pintaBrillo(c, o.col, 150, 0, 170, 0.5 * ent);
    c.globalCompositeOperation = 'source-over';
    const sp = SPR[o.key]; if (sp) { c.save(); c.beginPath(); c.rect(-60, -h / 2 + 4, 700, h - 8); c.clip(); const e = 3, dx = lerp(-120, 0, ent) + o.v * 20; pintarSprite(c, o.key, 150 + dx, 205, e, 1); c.restore(); }
    c.globalAlpha = ent; c.font = '46px ' + FONT_D; c.textAlign = 'right'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const tx = lerp(700, 520, ent); c.lineWidth = 11; c.strokeStyle = OL; c.strokeText(tr(o.nombre), tx, 18); c.fillStyle = '#fff6ea'; c.fillText(tr(o.nombre), tx, 18);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = ent * 0.5; c.fillStyle = o.col; c.fillText(tr(o.nombre), tx, 18);
  },
  barras(c, o, p) { const k = p < 0.3 ? sale(p / 0.3) : p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1; c.fillStyle = '#000'; c.fillRect(0, 0, 540, 200 * k); c.fillRect(0, 960 - 200 * k, 540, 200 * k); },
  ruleta(c, o, p) {   // la ruleta de MemeLord: gira y frena
    const cols = ['#ff4b5c', '#22e3ff', '#ffcb3d', '#a3e635', '#c08bff', '#ff9a3c'], R = 90, x = 270, y = 300, a = Math.min(1, p * 6, (1 - p) * 6);
    const giro = (1 - Math.pow(1 - Math.min(1, p / 0.8), 3)) * 9 * TAU;
    c.globalAlpha = a; c.translate(x, y);
    c.globalCompositeOperation = 'lighter'; pintaBrillo(c, '#ffcb3d', 0, 0, R * 1.8, 0.4); c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, giro + i / 6 * TAU, giro + (i + 1) / 6 * TAU); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    dot(c, 0, 0, 16, '#fff6ea'); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(-14, -R - 22); c.lineTo(14, -R - 22); c.lineTo(0, -R + 6); c.closePath(); c.fill(); c.stroke();
  },
};

;
// Fans of Rumble: Tácticas · ESPECTÁCULO (técnicas): la animación de cada técnica y del ataque normal. Cada una tiene:
//   antes(h, obs)   lo que pasa antes de golpear (entrada, carrera, salto…) · golpe(h, ob, g) el impacto en cada objetivo
//   entre(h, obs, g) entre golpes (técnicas de varios golpes) · despues(h, obs) la vuelta a su sitio
// El daño, la cura y los números los sigue poniendo combate.js: aquí solo se ve.
'use strict';
const centroDe = u => [u.x + u.dx, u.y + (u.dy || 0) - alto(u) * 0.48];
const medio = l => [l.reduce((s, u) => s + u.x, 0) / l.length, l.reduce((s, u) => s + u.y, 0) / l.length];
// el héroe corre hasta el objetivo (se queda a su derecha) dejando estela, y vuelve
async function correA(h, ob, col, seg = 0.22, sep = 74) {
  estela(h, col); play('blink');
  await mover(h, ob.x + sep - h.x, ob.y - h.y, seg, entra);
}
async function volverA(h, seg = 0.32) { await volverCasa(h, seg, 40); sinEstela(h); }
const golpeLuz = (ob, col, r = 110, ang = rand(0.3, 1)) => { const [x, y] = centroDe(ob); tajoFx(x, y, col, ang, r); corteLuz(x, y, col, ang - 1.2, r * 1.6); nucleo(x, y, col, 70); };

const TEC_ANIM = {
  /* ---------- ataque normal: carrera con estela, tajo de luz ---------- */
  atacar: {
    antes: async (h, [ob]) => { await correA(h, ob, '#ffe58a', 0.18, 80); },
    golpe: (h, ob) => {   // corte de luz en diagonal, destello en estrella, franja que cruza la pantalla y un segundo tajo de remate
      const [x, y] = centroDe(ob), ang = rand(-0.75, -0.45);
      corteLuz(x, y, '#ffd36a', ang, 190, 0.34); tajoFx(x, y, '#ffe58a', ang + 2.2, 85, 0.26); nucleo(x, y, '#ffd36a', 80, 0.42);
      franja(y, '#ffb347', 0.3); chispasLuz(x, y, '#ffe58a', Math.PI + 0.3, 16);
      setTimeout(() => B && corteLuz(x, y + 6, '#ffffff', -ang, 120, 0.22), 70);
    },
    despues: h => volverA(h, 0.26),
  },
  /* ---------- CrazyBunny ---------- */
  saltoCaos: {   // salta fuera de la pantalla y cae en medio de los enemigos
    antes: async (h, obs) => {
      await entradaTecnica(h, 'SALTO CAÓTICO', '#ff9a3c');
      aura(h, '#ff9a3c', 0.5); play('jump'); await espera(250);
      const [mx, my] = medio(obs);
      estela(h, '#ffb347'); await mover(h, (mx - h.x) * 0.5, -900, 0.32, sale); sinEstela(h);
      h.dx = mx - h.x; h.dy = -900; oscuro(0.9, 0.45);
      pilar(mx, my, '#ffb347', 60, 0.7); await espera(380);
      await mover(h, mx - h.x, my - h.y, 0.13, entra);
      play('slam'); play('boom'); B.temblor = 12; parada(0.14); destello('#fff2c8', 0.39, 0.3);
      grieta(mx, my, '#ffb347'); anillo(mx, my, '#ff9a3c', 260, 0.6, 10); rayos(mx, my - 40, '#ffb347', 300, 22, 0.6, 0.06); chispas(mx, my - 10, ['#ffb347', '#ff7a1a', '#fff'], 30, 320);
      await espera(120);
    },
    golpe: (h, ob) => { const [x, y] = centroDe(ob); rayos(x, y, '#ff9a3c', 160, 12, 0.4); },
    despues: async h => { estela(h, '#ffb347'); await mover(h, 0, 0, 0.42, suaveFx); h.dy = 0; sinEstela(h); },
  },
  rabia: {   // llamas rojas en todo el grupo
    antes: async (h, obs) => {
      await entradaTecnica(h, 'RABIA', '#ff4b5c');
      play('hype'); destello('#ff2a2a', 0.19, 0.4); B.temblor = 6;
      for (const u of obs) { aura(u, '#ff4b5c', 1.2); const [x, y] = centroDe(u); rayos(x, y, '#ff6a5a', 160, 14, 0.7); }
      textoFx('¡RABIA!', 270, 300, '#ff6a5a', 70); await espera(700);
    },
  },
  /* ---------- EpicChampion ---------- */
  tajoEpico: {   // carrera dorada y una media luna gigante
    antes: async (h, [ob]) => {
      await entradaTecnica(h, 'TAJO ÉPICO', '#ffcb3d');
      aura(h, '#ffcb3d', 0.5); const [x] = centroDe(h); pilar(x, h.y, '#ffe58a', 50, 0.5); await espera(280);
      await correA(h, ob, '#ffcb3d', 0.16, 90); velocidad(ob.y - 60, '#ffe58a', 0.4);
    },
    golpe: (h, ob) => {
      const [x, y] = centroDe(ob); play('slam'); tajoFx(x, y, '#ffcb3d', 0.5, 170, 0.45); tajoFx(x, y, '#fff6d8', 2.1, 130, 0.4);
      rayos(x, y, '#ffcb3d', 320, 24, 0.6, 0.06); destello('#fff2b0', 0.3, 0.3); parada(0.16); B.temblor = 10;
    },
    despues: h => volverA(h),
  },
  gritoHeroico: {   // ondas doradas y escudos en todo el grupo
    antes: async (h, obs) => {
      await entradaTecnica(h, 'GRITO HEROICO', '#ffcb3d');
      play('horn'); const [x, y] = centroDe(h);
      for (let k = 0; k < 3; k++) { anillo(x, h.y, '#ffcb3d', 220 + k * 60, 0.7); rayos(x, y, '#ffe58a', 200, 18, 0.6); await espera(140); }
      for (const u of obs) escudo(u, '#ffcb3d', 1.2); play('shield'); await espera(600);
    },
  },
  /* ---------- StreamKing ---------- */
  donacion: {   // lluvia de monedas y columnas de luz que curan
    antes: async (h, obs) => {
      await entradaTecnica(h, 'DONACIÓN', '#c084fc');
      play('crown'); for (const u of obs) lluvia(u.x, 90, 'moneda', '#ffcb3d', 7, 1.2);
      await espera(500); play('heal');
      for (const u of obs) { pilar(u.x, u.y, '#8be06a', 55, 0.9); lluvia(u.x, 60, 'luz', '#d6ffc2', 5, 1); }
      await espera(400);
    },
  },
  baneo: {   // un relámpago del cielo con el martillo de baneo
    antes: async (h, [ob]) => {
      await entradaTecnica(h, 'BANEO', '#c084fc');
      aura(h, '#c084fc', 0.5); await espera(300); oscuro(0.6, 0.5);
    },
    golpe: (h, ob) => {
      const [x, y] = centroDe(ob); play('zap'); rayoCielo(x, ob.y - 10, '#d08bff', 0.5); rayoCielo(x + 10, ob.y - 10, '#ffffff', 0.25);
      rayos(x, y, '#c084fc', 260, 20, 0.55); destello('#e6c8ff', 0.28, 0.25); textoFx('BAN', x, y - alto(ob) * 0.6, '#ff6aa8', 54, 0.8); parada(0.12); B.temblor = 8;
    },
  },
  /* ---------- NecroLord ---------- */
  drenaje: {   // las almas del enemigo vuelan al NecroLord
    antes: async (h, [ob]) => {
      await entradaTecnica(h, 'DRENAJE', '#5ef2c0');
      oscuro(1.4, 0.55); aura(h, '#5ef2a0', 1.3); play('wail'); await espera(300);
    },
    golpe: (h, ob) => {
      const [x, y] = centroDe(ob), [hx, hy] = centroDe(h);
      anillo(ob.x, ob.y, '#5ef2a0', 150, 0.6); rayos(x, y, '#5ef2a0', 220, 16, 0.55);
      for (let i = 0; i < 6; i++) setTimeout(() => B && proyectil(x + rand(-20, 20), y + rand(-20, 20), hx, hy, 0.5, 'alma', '#5ef2c0', rand(40, 120)), i * 70);
    },
  },
  levantar: {   // columna de luz sobre el caído
    antes: async (h, obs) => {
      await entradaTecnica(h, 'LEVANTAR CAÍDOS', '#5ef2c0');
      for (const u of obs) { pilar(u.x, u.y, '#c8ffe0', 70, 1.3); lluvia(u.x, 70, 'luz', '#5ef2c0', 8, 1.2); } play('revive'); await espera(700);
    },
  },
  /* ---------- CyberMarine ---------- */
  rafaga: {   // dos ráfagas de balas trazadoras
    antes: async (h, obs) => { await entradaTecnica(h, 'RÁFAGA', '#22e3ff'); },
    golpe: (h, ob, g) => {
      const [hx, hy] = centroDe(h), [x, y] = centroDe(ob); nucleo(hx - 30, hy, '#ffe14d', 50, 0.15);
      for (let i = 0; i < 5; i++) setTimeout(() => B && proyectil(hx - 30, hy + rand(-6, 6), x + rand(-14, 14), y + rand(-18, 18), 0.12, 'bala', '#ffe14d'), i * 45);
      setTimeout(() => B && rayos(x, y, '#ffe14d', 150, 12, 0.35), 160); play('gun');
    },
    entre: async () => { await espera(260); },
  },
  plasma: {   // cúpulas de plasma en todo el grupo
    antes: async (h, obs) => {
      await entradaTecnica(h, 'ESCUDO PLASMA', '#22e3ff');
      play('plasma'); const [x, y] = centroDe(h); rayos(x, y, '#22e3ff', 220, 18, 0.5);
      for (const u of obs) { escudo(u, '#22e3ff', 1.3); anillo(u.x, u.y, '#22e3ff', 110, 0.6); } play('shield'); await espera(700);
    },
  },
  /* ---------- MemeLord ---------- */
  ruleta: {
    antes: async h => { await entradaTecnica(h, 'RULETA RNG', '#a3e635'); fx({ t: 'ruleta', dur: 1.4 }); play('roll'); await espera(1250); destello('#ffffff', 0.22, 0.2); },
  },
  stonks: {   // la gráfica sube y llueve dinero
    antes: async (h, [ob]) => {
      await entradaTecnica(h, 'STONKS', '#a3e635');
      const [x, y] = centroDe(h); proyectil(x, y, x - 120, y - 260, 0.45, 'moneda', '#a3e635', 0); textoFx('STONKS', 270, 280, '#a3e635', 64, 0.9); play('hype'); await espera(450);
    },
    golpe: (h, ob) => { const [x, y] = centroDe(ob); rayoCielo(x, ob.y, '#a3e635', 0.4); rayos(x, y, '#a3e635', 230, 18, 0.5); lluvia(ob.x, 120, 'moneda', '#ffcb3d', 10, 1.1); parada(0.08); },
  },
  /* ---------- ProGamer ---------- */
  combo: {   // tres tajos rapidísimos en ángulos distintos
    antes: async (h, [ob]) => { await entradaTecnica(h, 'COMBO X3', '#4ade80'); await correA(h, ob, '#4ade80', 0.13, 70); },
    golpe: (h, ob, g) => {
      const [x, y] = centroDe(ob), cols = ['#4ade80', '#22e3ff', '#ffe58a'];
      tajoFx(x, y, cols[g], [0.4, 2.4, 1.3][g], 120, 0.3); rayos(x, y, cols[g], 180 + g * 50, 14, 0.4); velocidad(y, cols[g], 0.3);
      textoFx('x' + (g + 1), x + 60, y - 80, cols[g], 44 + g * 8, 0.5); parada(0.06 + g * 0.03); h.dx += g % 2 ? 14 : -14;
    },
    entre: async () => { await espera(170); },
    despues: h => volverA(h),
  },
  energetica: {   // rayos amarillos y velocidad en todo el grupo
    antes: async (h, obs) => {
      await entradaTecnica(h, 'ENERGÉTICA', '#4ade80');
      play('levelup'); for (const u of obs) { const [x] = centroDe(u); rayoCielo(x, u.y, '#ffe14d', 0.35); aura(u, '#ffe14d', 1.1); velocidad(u.y - 40, '#ffe14d', 0.8); }
      destello('#fff3a0', 0.19, 0.25); await espera(700);
    },
  },
  /* ---------- VikingoPerdido ---------- */
  hachazo: {   // salta muy alto y parte el suelo
    antes: async (h, [ob]) => {
      await entradaTecnica(h, 'HACHAZO', '#d6a96a');
      aura(h, '#ffb347', 0.4); play('jump');
      estela(h, '#ffd08a'); await mover(h, ob.x + 60 - h.x, ob.y - h.y - 260, 0.32, sale); await espera(120);
      await mover(h, ob.x + 60 - h.x, ob.y - h.y, 0.1, entra); sinEstela(h);
    },
    golpe: (h, ob) => {
      const [x, y] = centroDe(ob); play('slam'); play('boom'); B.temblor = 13; parada(0.16); destello('#fff2c8', 0.33, 0.3);
      tajoFx(x, y, '#ffd08a', 1.57, 150, 0.4); grieta(ob.x, ob.y, '#ffb347'); anillo(ob.x, ob.y, '#ffb347', 220, 0.6); rayos(x, y, '#ffcf7a', 320, 22, 0.6, 0.06);
      chispas(ob.x, ob.y - 6, ['#ffb347', '#d6a96a', '#fff'], 26, 300);
    },
    despues: h => volverA(h, 0.4),
  },
  provocar: {   // anillos rojos que llaman la atención de los enemigos
    antes: async (h) => {
      await entradaTecnica(h, 'PROVOCAR', '#d6a96a');
      play('horn'); const [x, y] = centroDe(h);
      for (let k = 0; k < 3; k++) { anillo(h.x, h.y, '#ff4b5c', 140 + k * 40, 0.6); await espera(150); }
      aura(h, '#ff4b5c', 1); escudo(h, '#d6a96a', 1); textoFx('¡AQUÍ!', x, y - 120, '#ff6a5a', 50, 0.8); rayos(x, y, '#ff6a5a', 200, 16, 0.5); await espera(450);
    },
  },
  /* ---------- LaDirectora ---------- */
  corten: {   // bandas de cine, flash de cámara y «¡CORTEN!»
    antes: async h => {
      await entradaTecnica(h, '¡CORTEN!', '#ff6b9a');
      fx({ t: 'barras', dur: 1.3 }); play('clank'); await espera(350);
      destello('#ffffff', 0.47, 0.35); textoFx('¡CORTEN!', 270, 330, '#ff6b9a', 76, 0.9); B.temblor = 7; await espera(300);
    },
    golpe: (h, ob) => { const [x, y] = centroDe(ob); rayos(x, y, '#ff6b9a', 180, 14, 0.5); anillo(ob.x, ob.y, '#ffffff', 110, 0.5); },
  },
  remake: {   // columna dorada y estrellas sobre un aliado
    antes: async (h, [ob]) => {
      await entradaTecnica(h, 'REMAKE', '#ff6b9a');
      if (ob) { pilar(ob.x, ob.y, '#ffe58a', 75, 1.2); lluvia(ob.x, 80, 'luz', '#ffe58a', 10, 1.2); const [x, y] = centroDe(ob); rayos(x, y, '#ffe58a', 220, 18, 0.7); }
      play('heal'); await espera(650);
    },
  },
};

/* ---------- los ataques de los jefes también se lucen ---------- */
async function previaEnemigo(u, x) {
  if (!u.jefe) return;
  if (x.t === 'todos' || x.t === 'llamar' || x.t === 'aturdir') {
    oscuro(1.2, 0.5); aura(u, '#ff4b5c', 0.9); const [cx0, cy0] = centroDe(u); rayos(cx0, cy0, '#ff4b5c', 260, 20, 0.6); textoFx(x.n.toUpperCase(), 270, 300, '#ff8a8a', 44, 0.9); play('horn'); await espera(650);
  } else { aura(u, '#ff6a5a', 0.6); await espera(250); }
}
function golpeEnemigo(u, h, x) {
  const [cx0, cy0] = centroDe(h);
  if (x.t === 'todos') { pilar(h.x, h.y, u.jefe ? '#ff4b5c' : '#ff8a5a', 55, 0.7); lluvia(h.x, 90, u.key === 'necrolord' ? 'lapida' : 'papel', '#fff', 4, 0.7); }
  else if (u.jefe) { tajoFx(cx0, cy0, '#ff4b5c', rand(0.3, 2), 130, 0.4); parada(0.08); }
  else tajoFx(cx0, cy0, '#ff8a8a', rand(0.3, 2), 80, 0.28);
}

;
// Fans of Rumble: Tácticas · INTERFAZ DEL COMBATE: la línea de turnos (arriba), las órdenes (abajo a la izquierda), el grupo con vida,
// CAOS y barra de tiempo (abajo a la derecha) y la ventana de técnicas, objetos y objetivos, que se abre encima del grupo.
'use strict';
const menuEl = $('#menu'), ordenesEl = $('#ordenes');
const ICONO_ORDEN = {
  atacar: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.6 19.6 24 5.2 27 5 26.8 8 12.4 22.4Z" fill="#eef0ff" stroke="#20102c" stroke-width="2.2" stroke-linejoin="round"/><path d="M10.5 21.5 5.5 26.5" stroke="#20102c" stroke-width="6.5" stroke-linecap="round"/><path d="M10.5 21.5 5.5 26.5" stroke="#ff9a3c" stroke-width="3" stroke-linecap="round"/><path d="M7 17.5 14.5 25" stroke="#20102c" stroke-width="6.5" stroke-linecap="round"/><path d="M7 17.5 14.5 25" stroke="#ffcb3d" stroke-width="3" stroke-linecap="round"/></svg>',
  tecnicas: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 3c1.5 8 4.5 11 12 12.5-7.5 1.5-10.5 4.5-12 12.5-1.5-8-4.5-11-12-12.5C10.5 14 13.5 11 15 3Z" fill="#c08bff" stroke="#20102c" stroke-width="2.2" stroke-linejoin="round"/><path d="M25 3.5c.5 2.6 1.4 3.5 4 4-2.6.5-3.5 1.4-4 4-.5-2.6-1.4-3.5-4-4 2.6-.5 3.5-1.4 4-4Z" fill="#f3d6ff" stroke="#20102c" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  objetos: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 7h10l-2.5 4.5c6 2 9 7 8 12-.8 4-21.2 4-22 0-1-5 2-10 8-12Z" fill="#ffcb3d" stroke="#20102c" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 11.5h8" stroke="#20102c" stroke-width="2.4" stroke-linecap="round"/><path d="M10 17c-1 2-1.4 4-1 6" stroke="#fff3c4" stroke-width="2" stroke-linecap="round"/></svg>',
  defender: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.5 27 7.5V15c0 7-4.6 11.6-11 13.5C9.6 26.6 5 22 5 15V7.5Z" fill="#b9a6ff" stroke="#20102c" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 7.5v17M9 11.5c0 5 1.5 9 7 11.5" stroke="#7b5cff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
};
$('#lista-ordenes').innerHTML = [['atacar', 'ATACAR'], ['tecnicas', 'TÉCNICAS'], ['objetos', 'OBJETOS'], ['defender', 'DEFENDER']]
  .map(([id, txt]) => `<button class="orden" data-o="${id}">${ICONO_ORDEN[id]}<span class="ol">${txt}</span></button>`).join('');

/* =========================================================
   MENÚ DEL HÉROE
   ========================================================= */
function marcaOrden(id) {
  for (const b of ordenesEl.querySelectorAll('.orden')) b.classList.toggle('sel', b.dataset.o === id);
  const sel = ordenesEl.querySelector('.orden.sel'), cur = $('#cursor');
  if (sel) { cur.removeAttribute('hidden'); cur.style.top = ($('#lista-ordenes').offsetTop + sel.offsetTop + sel.offsetHeight / 2 - 12) + 'px'; } else cur.setAttribute('hidden', '');
}
function abrirMenu(h, vista = 'ordenes') {
  B.menu = { h, vista }; B.eligiendo = null;
  ordenesEl.classList.remove('espera'); $('#ordenes-nom').textContent = h.nombre;
  for (const b of ordenesEl.querySelectorAll('.orden')) b.disabled = false;
  const caos = `<span class="caos-n">CAOS <b>${h.mp}</b></span>`;
  if (vista === 'ordenes') { menuEl.hidden = true; menuEl.innerHTML = ''; marcaOrden('atacar'); return; }
  if (vista === 'tecnicas') {
    marcaOrden('tecnicas');
    menuEl.innerHTML = `<div class="menu-cab"><h3 class="ol violeta-t">TÉCNICAS</h3>${caos}</div><div class="lista-op">${HEROES[h.key].tec.map(id => { const t = TECNICAS[id];
      return `<button class="op" data-tec="${id}" ${h.mp < t.mp ? 'disabled' : ''}><span><b class="ol">${t.nombre}</b><small>${t.desc}</small></span><span class="coste ol">${t.mp}<small>CAOS</small></span></button>`; }).join('')}
      <button class="btn-texto" data-o="volver">‹ Volver</button></div>`;
  } else if (vista === 'objetos') {
    marcaOrden('objetos');
    const hay = OBJETO_ORDEN.filter(k => SAVE.items[k] > 0);
    menuEl.innerHTML = `<div class="menu-cab"><h3 class="ol obj">OBJETOS</h3>${caos}</div><div class="lista-op">${hay.length ? hay.map(k => { const o = OBJETOS[k];
      return `<button class="op" data-obj="${k}"><span><b class="ol">${o.nombre}</b><small>${o.desc}</small></span><span class="cuantos ol">x${SAVE.items[k]}</span></button>`; }).join('') : '<p class="ayuda">No te quedan objetos. Cómpralos en la tienda del mapa.</p>'}
      <button class="btn-texto" data-o="volver">‹ Volver</button></div>`;
  }
  menuEl.hidden = false;
}
function cerrarMenu() {
  if (B) { B.menu = null; B.eligiendo = null; }
  menuEl.hidden = true; menuEl.innerHTML = '';
  ordenesEl.classList.add('espera'); $('#ordenes-nom').textContent = 'Esperando turno';
  for (const b of ordenesEl.querySelectorAll('.orden')) b.disabled = true;
  marcaOrden(null);
}
// elegir a quién: lista encima del grupo y también tocando en la escena
function elegirObjetivo(h, a, alElegir) {
  const lista = a === 'enemigo' ? vivos(B.enemigos) : a === 'aliado' ? vivos(B.heroes) : B.heroes.filter(u => u.hp <= 0);
  if (!lista.length) { aviso(a === 'caido' ? 'No hay nadie fuera de combate.' : 'No hay objetivos.'); return; }
  B.eligiendo = { lista, alElegir };
  menuEl.innerHTML = `<div class="menu-cab"><h3 class="ol">¿A quién?</h3><small>Toca en la lista o en la escena</small></div><div class="lista-op">${lista.map((u, i) =>
    `<button class="op" data-obj-i="${i}"><span><b class="ol">${u.nombre}</b><small>Vida ${u.hp}/${u.hpMax}</small></span></button>`).join('')}<button class="btn-texto" data-o="volver">‹ Volver</button></div>`;
  menuEl.hidden = false;
}
function decidir(h, acc) {
  acc.actor = h; B.cola.push(acc); B.listos = B.listos.filter(x => x !== h); cerrarMenu(); play('card');
}
function alPulsarMenu(e) {
  if (!B || !B.menu) return;
  const h = B.menu.h, b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.o === 'volver') { play('select'); abrirMenu(h); return; }
  if (b.dataset.o === 'atacar') { marcaOrden('atacar'); elegirObjetivo(h, 'enemigo', u => decidir(h, { tipo: 'atacar', obj: u })); }
  else if (b.dataset.o === 'tecnicas') abrirMenu(h, 'tecnicas');
  else if (b.dataset.o === 'objetos') abrirMenu(h, 'objetos');
  else if (b.dataset.o === 'defender') decidir(h, { tipo: 'defender' });
  else if (b.dataset.tec) {
    const id = b.dataset.tec, t = TECNICAS[id];
    if (['enemigo', 'aliado', 'caido'].includes(t.a)) elegirObjetivo(h, t.a, u => decidir(h, { tipo: 'tecnica', id, obj: u }));
    else decidir(h, { tipo: 'tecnica', id });
  } else if (b.dataset.obj) {
    const id = b.dataset.obj, o = OBJETOS[id];
    if (o.a === 'grupo') decidir(h, { tipo: 'objeto', id });
    else elegirObjetivo(h, o.a, u => decidir(h, { tipo: 'objeto', id, obj: u }));
  } else if (b.dataset.objI != null && B.eligiendo) B.eligiendo.alElegir(B.eligiendo.lista[+b.dataset.objI]);
  play('select');
}
menuEl.addEventListener('click', alPulsarMenu);
ordenesEl.addEventListener('click', alPulsarMenu);
// tocar en la escena para elegir objetivo
cv.addEventListener('pointerdown', e => {
  if (!B || !B.eligiendo) return;
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * LW / r.width, y = (e.clientY - r.top) * LH / r.height;
  let mejor = null, md = 1e9;
  for (const u of B.eligiendo.lista) { const d = Math.hypot(u.x - x, u.y - alto(u) * 0.45 - y); if (d < md) { md = d; mejor = u; } }
  if (mejor && md < 120) { play('select'); B.eligiendo.alElegir(mejor); }
});
// tocar una fila de un héroe listo lo pone primero (como cambiar de turno en los clásicos)
$('#filas').addEventListener('click', e => {
  const f = e.target.closest('.fila'); if (!f || !B || B.eligiendo) return;
  const h = B.heroes[+f.dataset.i]; if (B.listos.includes(h) && (!B.menu || B.menu.h !== h)) { B.listos = [h, ...B.listos.filter(x => x !== h)]; abrirMenu(h); play('select'); }
});

/* =========================================================
   CARAS (recortadas del dibujo de cada personaje, en un círculo del color de su facción; los enemigos, en rojo)
   ========================================================= */
const CARAS = {};
function mezclaColor(a, b, k) { const A = rgbDe(a), C = rgbDe(b); return `rgb(${A.map((v, i) => Math.round(v + (C[i] - v) * k)).join(',')})`; }
const colorDe = u => u.lado === 'e' ? '#ff4b5c' : (FAC_COLOR[HEROES[u.key].fac] || '#c08bff');
function caraDe(u) {
  const id = u.key + u.lado + (u.corrupto ? 'c' : ''); if (CARAS[id]) return CARAS[id];
  const sp = SPR[u.key], top = (TYPES[u.key] && TYPES[u.key].top) || TOPS[u.key] || sp.ay * 0.9, ladoR = Math.min(sp.wd, top * 0.64), y0 = Math.max(0, sp.ay - top - top * 0.05);
  const N = 120, c = lienzo(N, N), x = c.getContext('2d'), col = colorDe(u);
  const g = x.createRadialGradient(N * 0.4, N * 0.32, 4, N / 2, N / 2, N * 0.7); g.addColorStop(0, mezclaColor(col, '#ffffff', 0.3)); g.addColorStop(1, mezclaColor(col, '#20102c', 0.62));
  x.fillStyle = g; x.beginPath(); x.arc(N / 2, N / 2, N / 2, 0, Math.PI * 2); x.fill();
  x.save(); x.beginPath(); x.arc(N / 2, N / 2, N / 2 - 1, 0, Math.PI * 2); x.clip();
  x.drawImage(spriteDe(u.key, u.corrupto), (sp.ax - ladoR / 2) * RES, y0 * RES, ladoR * RES, ladoR * RES, 0, 0, N, N);
  x.restore();
  return (CARAS[id] = c.toDataURL());
}

/* =========================================================
   LÍNEA DE TURNOS: quién actúa ahora y quién después (se calcula con lo que le falta a cada barra)
   ========================================================= */
const velAtb = u => (AJUSTES.atbBase + u.spd * AJUSTES.atbVel) * (u.est.prisa > 0 ? 1.5 : 1) * (u.fase2 ? 1.35 : 1);
function ordenTurnos(n = 7) {
  const ahora = B.actuando || (B.menu && B.menu.h) || null, lista = ahora ? [ahora] : [];
  const listos = [...B.listos, ...B.cola.map(a => a.actor)].filter(u => u && u !== ahora && u.hp > 0);
  for (const u of listos) if (!lista.includes(u)) lista.push(u);
  const prox = [];
  for (const u of [...B.heroes, ...B.enemigos]) {
    if (u.hp <= 0) continue;
    const v = velAtb(u), ciclo = 100 / v, aturde = u.est.aturdido > 0 ? ciclo : 0;
    let t0 = u.esperando || lista.includes(u) ? ciclo : (100 - u.atb) / v + aturde;
    for (let k = 0; k < n; k++) prox.push({ u, t: t0 + k * ciclo });
  }
  prox.sort((a, b) => a.t - b.t);
  for (const p of prox) { if (lista.length >= n) break; lista.push(p.u); }
  return { ahora, lista };
}
let firmaTurnos = '', primeroTurnos = null;
function pintarTurnos() {
  const { ahora, lista } = ordenTurnos(), firma = lista.map(u => u.id).join(',') + '|' + (ahora ? ahora.id : '');
  if (firma === firmaTurnos) return; firmaTurnos = firma;
  const caras = $('#caras');
  caras.innerHTML = lista.map((u, k) => `<span class="cara${u.lado === 'e' ? ' mala' : ''}${k === 0 && ahora ? ' ahora' : ''}" style="--anillo:${colorDe(u)}"><img alt="${u.nombre}" src="${caraDe(u)}"></span>`).join('');
  if (lista[0] !== primeroTurnos) { primeroTurnos = lista[0]; caras.classList.remove('entra'); void caras.offsetWidth; caras.classList.add('entra'); }
}

/* =========================================================
   FILAS DEL GRUPO (vida, CAOS y barra de tiempo)
   ========================================================= */
function pintarFilas() {
  firmaTurnos = ''; primeroTurnos = null;
  $('#filas').innerHTML = B.heroes.map((h, i) => `<div class="fila" data-i="${i}"><img class="mini" alt="" src="${caraDe(h)}">
    <div class="datos"><div class="l1"><b class="nom ol">${h.nombre}</b><span class="estados" data-est></span><span class="vida"><b data-hp>${h.hp}</b><small>/${h.hpMax}</small></span></div>
    <div class="bt vida"><i data-hpb></i></div>
    <div class="l3"><span class="caos-n">CAOS <b data-mp>${h.mp}</b></span><div class="bt caos"><i data-mpb></i></div><div class="bt atb"><i data-atb></i></div></div></div></div>`).join('');
  B.filasEl = [...document.querySelectorAll('#filas .fila')].map(f => ({ f, hp: f.querySelector('[data-hp]'), hpb: f.querySelector('[data-hpb]'), mp: f.querySelector('[data-mp]'),
    mpb: f.querySelector('[data-mpb]'), atb: f.querySelector('[data-atb]'), vida: f.querySelector('.vida'), est: f.querySelector('[data-est]') }));
  pintarTurnos();
}
function actualizarFilas() {
  B.heroes.forEach((h, i) => {
    const e = B.filasEl[i]; if (!e) return;
    if (e.hp.textContent !== String(h.hp)) e.hp.textContent = h.hp;
    if (e.mp.textContent !== String(h.mp)) e.mp.textContent = h.mp;
    e.hpb.style.width = (100 * h.hp / h.hpMax) + '%'; e.mpb.style.width = (100 * h.mp / h.mpMax) + '%'; e.atb.style.width = (h.hp > 0 ? Math.min(100, h.atb) : 0) + '%';
    e.atb.parentNode.classList.toggle('llena', h.atb >= 100 && h.hp > 0);
    e.vida.classList.toggle('baja', h.hp > 0 && h.hp < h.hpMax * 0.25);
    e.f.classList.toggle('ko', h.hp <= 0); e.f.classList.toggle('lista', B.listos.includes(h)); e.f.classList.toggle('turno', !!B.menu && B.menu.h === h);
    const l = []; if (h.est.atk) l.push('ATQ+'); if (h.est.def) l.push('DEF+'); if (h.est.prisa) l.push('VEL+'); if (h.est.provoca) l.push('PROV'); if (h.est.bajo) l.push('ATQ−'); if (h.est.aturdido) l.push('ATUR'); if (h.guardia) l.push('GUARD'); if (h.hp <= 0) l.push('K.O.');
    const t = l.join(' '); if (e.est.textContent !== t) e.est.textContent = t;
  });
  pintarTurnos();
}

;
// Fans of Rumble: Tácticas · FINAL DEL COMBATE: victoria (premios y niveles), derrota (revivir con anuncio o gemas) y pausa.
'use strict';
/* =========================================================
   FIN DEL COMBATE
   ========================================================= */
function comprobarFin() {
  if (B.fin) return;
  if (!vivos(B.enemigos).length) { B.fin = true; cerrarMenu(); setTimeout(() => victoria(), 700); }
  else if (!vivos(B.heroes).length) { B.fin = true; cerrarMenu(); setTimeout(() => derrota(), 700); }
}
function guardarGrupo() { for (const h of B.heroes) { const g = SAVE.heroes[h.key]; g.hp = h.hp; g.mp = h.mp; } }
function victoria() {
  musicSet('win'); play('crown');
  const muertos = B.enemigos.map(e => ENEMIGOS[e.key]);
  const xp = muertos.reduce((s, e) => s + e.xp, 0);
  let oro = muertos.reduce((s, e) => s + e.oro, 0) * (SAVE.pase ? 2 : 1);
  const clave = B.wi + '-' + B.li, primera = !SAVE.hechos[clave];
  let gemas = primera ? 5 + muertos.reduce((s, e) => s + (e.gemas || 0), 0) : 0;
  const premioItem = Math.random() < 0.25 ? pick(['botiquin', 'botiquin', 'bebida']) : null;
  guardarGrupo();
  const subidas = [];
  for (const h of B.heroes) { const n = darXp(h.key, h.hp > 0 ? xp : Math.round(xp / 2)); if (n) subidas.push(`${h.nombre} sube a nivel ${SAVE.heroes[h.key].lvl}`); }
  SAVE.hechos[clave] = true; SAVE.oro += oro; SAVE.gemas += gemas; if (premioItem) SAVE.items[premioItem]++;
  const finJuego = B.wi === MUNDOS.length - 1 && B.li === MUNDOS[B.wi].niveles.length - 1;
  guardar(); evento('batalla_ganada', { mundo: B.wi, nivel: B.li, oro, gemas });
  const wi = B.wi;
  ventana(`<h3 class="ol">${finJuego ? '¡HAS SALVADO LOS JUEGOS!' : '¡VICTORIA!'}</h3>
    ${finJuego ? '<p>El CEO ha dimitido con una indemnización millonaria. Los fans recuperan sus juegos… hasta la próxima compra.</p>' : ''}
    <div class="premios">${moneda('oro', oro)}${gemas ? moneda('gemas', gemas) : ''}<span class="moneda">+${xp} XP</span>${premioItem ? `<span class="moneda">+1 ${OBJETOS[premioItem].nombre}</span>` : ''}</div>
    ${subidas.length ? `<div class="subidas">${subidas.map(s => `<span>${s}</span>`).join('')}</div>` : ''}
    <button class="btn dorado ol" id="v-x2">×2 ORO · ANUNCIO</button>
    <button class="btn naranja ol" id="v-ok">CONTINUAR</button>`, () => {
    $('#v-x2').onclick = () => verAnuncio('doblar_oro', () => { SAVE.oro += oro; guardar(); aviso('+' + oro + ' oro'); $('#v-x2').disabled = true; pintarCarteras(); });
    $('#v-ok').onclick = () => { cerrarVentana(); salirBatalla(); irMapa(wi); };
  });
  if (subidas.length) setTimeout(() => play('levelup'), 600);
}
function derrota() {
  musicSet('lose'); play('womp'); evento('batalla_perdida', { mundo: B.wi, nivel: B.li });
  const puedeAnuncio = !B.revivido, wi = B.wi;
  ventana(`<h3 class="ol mal">OS HAN DESPEDIDO</h3><p>Microblizz ha sustituido a tu grupo por un chatbot. ¿Lo intentas otra vez?</p>
    ${puedeAnuncio ? `<button class="btn verde ol" id="d-anuncio">REVIVIR · VER ANUNCIO</button>
    <button class="btn dorado ol" id="d-gemas">REVIVIR · ${AJUSTES.revivirGemas} GEMAS</button>` : ''}
    <button class="btn ol" id="d-salir">VOLVER AL MAPA</button>`, () => {
    const revive = () => { cerrarVentana(); B.revivido = true; B.fin = false; for (const h of B.heroes) revivir(h, 0.5); musicSet(MUNDOS[B.wi].niveles[B.li].jefe ? MUNDOS[B.wi].musica : HEROES[SAVE.grupo[0]].fac); };
    if (puedeAnuncio) {
      $('#d-anuncio').onclick = () => verAnuncio('revivir', revive);
      $('#d-gemas').onclick = () => { if (SAVE.gemas < AJUSTES.revivirGemas) { aviso('No tienes gemas suficientes.'); abrirTienda('gemas'); cerrarVentana(); salirBatalla(); return; } SAVE.gemas -= AJUSTES.revivirGemas; guardar(); revive(); };
    }
    $('#d-salir').onclick = () => { cerrarVentana(); for (const k of SAVE.grupo) { SAVE.heroes[k].hp = null; SAVE.heroes[k].mp = null; } guardar(); salirBatalla(); irMapa(wi); aviso('Recursos Humanos os ha readmitido: grupo curado.'); };
  });
}
function salirBatalla() { B = null; cerrarMenu(); }
function pausar() {
  if (!B || B.fin) return; B.pausa = true; M.lp && M.lp.frequency.setTargetAtTime(600, AC.currentTime, 0.08);
  ventana(`<h3 class="ol">PAUSA</h3>${ajustesHtml()}<button class="btn naranja ol" id="pz-seguir">SEGUIR</button><button class="btn ol" id="pz-huir">HUIR AL MAPA</button>`, () => {
    montarAjustes();
    $('#pz-seguir').onclick = () => { cerrarVentana(); B.pausa = false; M.lp && M.lp.frequency.setTargetAtTime(18000, AC.currentTime, 0.08); };
    $('#pz-huir').onclick = () => { const wi = B.wi; guardarGrupo(); guardar(); cerrarVentana(); M.lp && M.lp.frequency.setTargetAtTime(18000, AC.currentTime, 0.08); salirBatalla(); irMapa(wi); };
  });
}
$('#b-pausa').onclick = pausar;


;
// Fans of Tácticas · Novedades: el informe de cada versión, la más nueva primero. La página de entrada (index.html de la raíz) lo lee.
// La versión que se publica se escribe en index.html (…?v=…); aquí, `v` dice a qué versión corresponde cada informe.
'use strict';
const NEWS = [
  { v: '0.1.83', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.1.82', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.1.81', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.1.80', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.1.79', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.1.78', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.1.77', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.1.76', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.1.75', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.1.74', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.1.73', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.1.72', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.1.71', real: ["<b>MEJORAS POR DENTRO</b>: los prototipos se mudan a su sitio definitivo en la web (las direcciones viejas te siguen llevando) y retoques en los sistemas internos."], joke: ["Microblizz ha mudado todos sus juegos de carpeta. Las cajas siguen en el pasillo y nadie sabe de quién es la grapadora."] },
  { v: '0.1.70', real: ["<b>MEJORAS POR DENTRO</b>: una etiqueta «PROTOTIPO» en el borde que lleva a la ficha del juego para votarlo, mejoras en la pestaña de comentarios y retoques en los sistemas internos."], joke: ["Microblizz ha puesto la etiqueta de PROTOTIPO en el tablero y Phony la ha movido como si fuera una ficha más."] },
  { v: '0.1.69', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se retira siempre a tiempo y los roles de la cuenta se leen de un solo sitio."], joke: ["Microblizz ha apagado la luz de la pantalla de carga y Phony se ha quedado dentro para ver si volvía a encenderse."] },
  { v: '0.1.68', real: ["<b>MEJORAS POR DENTRO</b>: el panel de pruebas se abre según el rol de tu cuenta y se puede copiar la versión y el idioma del juego."], joke: ["Microblizz ha repartido llaves del taller por rol y Phony ha pedido la del cuarto de las escobas."] },
  { v: '0.1.67', real: ["<b>CARGA MÁS LIMPIA</b>: la pantalla de carga sale al instante, las letras las servimos nosotros (ya no se pide nada a Google) y, si una pieza no llega, el aviso dice cuál."], joke: ["Microblizz ha despedido a Google de las letras y Phony ha preguntado si ahora las escribimos a mano."] },
  { v: '0.1.66', real: ["<b>PANTALLA DE CARGA</b>: el juego se tapa con una pantalla de carga hasta que todo ha cargado, para que no veas nada a medias."], joke: ["Microblizz ha puesto una cortina para que no veas cómo se monta el escenario y Phony ha pedido entrar detrás."] },
  { v: '0.1.65', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha engrasado el motor otra vez y Phony ha preguntado si ahora corre más rápido."] },
  { v: '0.1.64', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha afinado las tuercas del motor y Phony ha preguntado si eso se come."] },
  { v: '0.1.63', real: ["<b>MEJORAS POR DENTRO</b>: el recuento anónimo de jugadores conectados ya no cuenta a los bots de las pruebas internas."], joke: ["Microblizz ha dejado de contar a los bots de pruebas como jugadores y Phony ha pedido que cuenten por lo menos como público."] },
  { v: '0.1.62', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de inicio con el logo del estudio sale siempre al abrir el juego, y arreglos en los sistemas internos."], joke: ["Microblizz ha revisado las tripas del juego y ha encontrado a Phony echándose la siesta dentro."] },
  { v: '0.1.61', real: ["<b>PANTALLA DE INICIO</b>: al abrir el juego sale el logo del estudio, Fans Of Games."], joke: ["Microblizz ha pedido que su logo salga más grande en la pantalla de inicio. Phony ha pedido salir él."] },
  { v: '0.1.60', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido salir con su mejor perfil."] },
  { v: '0.1.59', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes ya saben la hora del juego (se puede poner a mano en las pruebas) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha puesto un reloj en el tablero y Phony ha movido las agujas en diagonal."] },
  { v: '0.1.58', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido que salga con su mejor perfil."] },
  { v: '0.1.57', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes ganan un volumen de efectos y otro de música por separado, y las pruebas internas siguen mejorando."], joke: ["Microblizz ha bajado la música y Phony ha movido el silencio en diagonal."] },
  { v: '0.1.56', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes guardan lo pendiente cuando no hay red y lo mandan al volver, y la hora ya sale del servidor."], joke: ["Microblizz ha puesto las fichas en cola y Phony ha movido la de atrás."] },
  { v: '0.1.55', real: ["<b>MEJORAS POR DENTRO</b>: los anuncios tienen una capa común más ordenada (siguen apagados mientras no se abran) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha puesto los anuncios en el banquillo y Phony ha movido una ficha publicitaria."] },
  { v: '0.1.54', real: ["<b>MEJORAS POR DENTRO</b>: los reportes de fallos de las pruebas llegan mejor al equipo (el botón «!» es solo para administradores) y los sistemas comunes siguen mejorando."], joke: ["Microblizz ha puesto un árbitro invisible en el tablero y Phony ha movido una ficha mirando hacia otro lado."] },
  { v: '0.1.53', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie se ordenan para que la máquina de gancho del gachapón sirva a más juegos."], joke: ["Phony propuso usar la garra como táctica secreta. Microblizz la ha clasificado como alto secreto."] },
  { v: '0.1.52', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie se preparan para las compras dentro de la app de Android."], joke: ["Microblizz ha puesto una caja en el campo de batalla. Phony la usa de trinchera."] },
  { v: '0.1.51', real: ["<b>SONIDO ARREGLADO</b>: con el volumen de los efectos a cero ya no se rompe el toque de los botones."], joke: ["Microblizz ha puesto el tablero en silencio y Phony ha movido una ficha de puntillas."] },
  { v: '0.1.50', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie se preparan para jugar con amigos en salas."], joke: ["Microblizz planea salas para jugar con amigos y Phony ya ha dibujado el plan de ataque en la pizarra."] },
  { v: '0.1.49', real: ["<b>MEJORAS POR DENTRO</b>: los avisos de errores y de rendimiento respetan ahora el interruptor de datos anónimos de Opciones."], joke: ["Microblizz ha ocultado las estadísticas del tablero y Phony ha movido una ficha sin dejar rastro."] },
  { v: '0.1.48', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie ya hablan más idiomas (portugués, francés, alemán e italiano; de momento los estrena Fans of Rouflage)."], joke: ["Microblizz ha planeado la estrategia en alemán y Phony ha atacado en italiano sin avisar."] },
  { v: '0.1.47', real: ["<b>MEJORAS POR DENTRO</b>: limpieza de traducciones en los sistemas comunes de la serie y ajustes en el botón de jugar de la web."], joke: ["Microblizz ha repasado el reglamento y Phony ha movido una coma en diagonal."] },
  { v: '0.1.46', real: ["<b>MEJORAS POR DENTRO</b>: en la app de Android el acceso con Google vuelve ya a la app, y todos los juegos van a pantalla completa."], joke: ["Microblizz ha agrandado el tablero a pantalla completa y Phony ha movido una ficha al borde, por si cae."] },
  { v: '0.1.45', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la web puede abrir cada juego por fases y tener una beta para probadores)."], joke: ["Microblizz ha tapado el tablero con una sábana y Phony ha movido una ficha por debajo."] },
  { v: '0.1.44', real: ["<b>MEJORAS POR DENTRO</b>: en Opciones hay un interruptor nuevo, «Datos de partida anónimos», para ayudarnos a mejorar los juegos sin tu nombre, sin email y sin cuenta (lo puedes apagar cuando quieras). Y la promo de otros juegos de la serie dice si es un prototipo o una demo."],
    joke: ["Microblizz ha planeado la recogida de datos con tácticas por turnos. Phony aún está en el turno uno."] },
  { v: '0.1.43', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la promo de otros juegos de la serie ocupa ahora toda la pantalla, con el fondo difuminado y el nombre del juego abajo)."], joke: ["Microblizz ha desplegado un anuncio sobre el tablero y Phony dice que es su turno de mirarlo."] },
  { v: '0.1.42', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la promo de otros juegos de la serie enseña ahora sus capturas, una tras otra)."], joke: ["Microblizz ha puesto fotos de otros juegos en el marco del tablero y Phony mueve las fichas para verlas mejor."] },
  { v: '0.1.41', real: ["<b>OTROS JUEGOS DE FANS OF</b>: los huecos de anuncio enseñan al azar otro de nuestros juegos, nunca el que estás jugando, y te llevan a su página de la Biblioteca. Además, mejoras por dentro en los sistemas de la serie."], joke: ["Microblizz ha colgado carteles de otros juegos junto al tablero y Phony ha movido una ficha hacia ellos."] },
  { v: '0.1.40', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (un aviso más claro antes de comprar como invitado y el guardado en la nube más seguro)."], joke: ["Microblizz ha guardado las fichas con candado y Phony se ha quedado con la del rey en el bolsillo."] },
  { v: '0.1.39', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (se ajusta la economía compartida y la forma de guardar el inventario)."], joke: ["Microblizz ha ordenado la caja de fichas y Phony se ha quedado con la que sobraba."] },
  { v: '0.1.38', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (la tienda de dos monedas se afina y los fallos se apuntan mejor)."], joke: ["Microblizz ha revisado los tableros por dentro y Phony ha movido una ficha cuando nadie miraba."] },
  { v: '0.1.37', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas comunes de la serie para la tienda de dos monedas. No notarás nada."], joke: ["Microblizz ha vuelto a contar las monedas de las tácticas. Phony dice que le sale una de más."] },
  { v: '0.1.36', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando (nueva base de dos monedas para las tiendas, que de momento no se nota)."], joke: ["Microblizz ha puesto dos monedas en la tienda de las tácticas. Phony usa las dos para cambiar siempre la misma jugada."] },
  { v: '0.1.35', real: ["<b>ANÁLISIS ANÓNIMO, SOLO SI TÚ QUIERES</b>: la serie estrena un aviso para medir cuánta gente juega y qué se usa más, y así hacer mejores juegos. Hasta que pulses «Aceptar» no se carga nada de Google ni se guarda ninguna cookie, y puedes decir que no."], joke: ["Microblizz apunta cuántas jugadas salen bien. Phony ha pedido que cuente también las que casi."] },
  { v: '0.1.34', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes de la serie siguen mejorando."], joke: ["Microblizz ha reordenado las fichas por dentro. Phony dice que el rey ya no se esconde tras el peón."] },
  { v: '0.1.33', real: ["<b>FEEDBACK CON ESTRELLAS</b>: la pestaña de feedback pide ahora una nota de 1 a 5 y alguna pregunta corta sobre el último cambio. Y por dentro, los sistemas comunes siguen mejorando."], joke: ["Microblizz ha contado tus estrellas dos veces para asegurarse. Phony las cuenta aparte, en su cuenta."] },
  { v: '0.1.32', real: ["<b>UN SOLO NOMBRE PARA TODA LA SERIE</b>: tu cuenta de Fans Of tiene ahora un único nombre público en todos los juegos, y lo cambias desde «Mi cuenta», donde además ves si tienes el pase de caos ilimitado. Y por dentro, los sistemas comunes miden mejor cómo corre cada juego."], joke: ["Microblizz ha repartido tu nombre por el tablero. Phony sigue sin saber cuál usar."] },
  { v: '0.1.31', real: ["<b>VERSIÓN EN EL FEEDBACK</b>: la pestaña de feedback muestra ahora la versión del juego en la que estás, y se guarda con tu mensaje para poder revisarlo después."], joke: ["Microblizz ha puesto la edad del juego en la pestaña. Phony pregunta si también enseña la suya."] },
  { v: '0.1.30', real: ["<b>SESIÓN MÁS ROBUSTA</b>: si tu sesión de Google caducaba, el feedback, la partida en la nube y los votos fallaban sin decir por qué. Ahora se avisa y puedes entrar otra vez. Y ya no se pelean dos pestañas por renovarla."], joke: ["Microblizz ha renovado tu sesión sin avisar. Phony pregunta si también renueva las suyas."] },
  { v: '0.1.29', real: ["<b>ENTRAR CON GOOGLE, MÁS FÁCIL</b>: ahora hay un solo botón, «Continuar con Google», que sirve tanto para crear la cuenta como para entrar en la que ya tenías. Y si la ventana de cuenta te tapaba la confirmación, ya no pasa."], joke: ["Microblizz ha fundido dos botones de Google en uno. Phony pregunta si el otro se ha ido de vacaciones."] },
  { v: '0.1.28', real: ["<b>CAOS PRIMORDIAL</b>: el contador tiene ahora una barra que se va llenando hasta el siguiente punto, y los números siempre salen enteros. El botón de ver un anuncio es más pequeño."], joke: ["Microblizz ha aprobado la barra de carga tras tres reuniones y un café."] },
  { v: '0.1.27', real: ["<b>FEEDBACK</b>: una pestañita para contarnos una idea, un fallo o tu opinión, con la versión del juego. Si quieres, nos dejas permiso para escribirte por email."], joke: ["Microblizz ha creado una oficina de reclamaciones. Para reclamar hay que rellenar tres formularios."] },
  { v: '0.1.26', real: ["<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal."], joke: ["Phony ha reordenado las fichas del tablero por dentro. Las ha dejado exactamente igual, pero ordenadas."] },
  { v: '0.1.25', real: ["<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal."], joke: ["Microblizz ha reordenado el turno de oficio. Ahora el CEO siempre va primero."] },
  { v: '0.1.24', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: ['Microblizz ha reorganizado el tablero por dentro. Dice que la estrategia es suya y las bajas, vuestras.'] },
  { v: '0.1.23', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.22', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.21', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.20', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.19', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.18', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.17', real: ['<b>TU PARTIDA EN LA NUBE</b>: en Opciones puedes guardar tu progreso con tu cuenta, como en el resto de juegos, y seguir en otros aparatos.', '<b>EN INGLÉS</b>: el juego entero se puede jugar en inglés; el idioma se elige en Opciones, con las mismas banderas que los demás juegos.'],
    joke: ['Microblizz ha pedido que la nube también tenga horas extra. La nube ha dimitido.'] },
  { v: '0.1.16', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.15', real: ['<b>TAJOS DE LUZ IRREGULARES</b>: las medias lunas de los golpes ya no son un arco perfecto: son gruesas cerca de la punta, afiladas en la cola, con el borde irregular, y se van borrando poco a poco de la cola a la punta. La onda del suelo también es ahora de trazos sueltos que se apagan alrededor.'],
    joke: ['Microblizz ha despedido al compás que dibujaba los círculos perfectos. Le han dado una carta de despido con forma de media luna.'] },
  { v: '0.1.14', real: ['<b>GOLPES DE LUZ</b>: el ataque normal ya no suelta una bola de luz: ahora es un corte de luz que cruza al enemigo, un destello en estrella con una franja que atraviesa la pantalla, chispas que salen disparadas en la dirección del golpe y un segundo tajo de remate. Todos los golpes de las técnicas usan el mismo destello nuevo.'],
    joke: ['Microblizz ha patentado el corte de luz. Cada vez que golpeas, le debes 0,01 € al CEO.'] },
  { v: '0.1.13', real: ['<b>MENÚS NUEVOS</b>: el título es ahora el despacho del CEO al atardecer, vivo, con rayos de sol, polvo flotando y tu grupo esperando en el suelo, y el logo brilla con rayos de luz detrás. El mapa, el grupo y la tienda muestran de fondo la maqueta del mundo en el que estás, con ventanas de marco dorado como las del combate, un camino de combates que se ilumina y un candado dibujado en los combates cerrados.'],
    joke: ['Microblizz ha redecorado los menús. La factura del interiorista la pagan los fans.'] },
  { v: '0.1.12', real: ['<b>ATAQUES ESPECTACULARES</b>: cada golpe suelta rayos de luz y el mundo se congela un instante en los golpes fuertes. Las 18 técnicas tienen su propia animación, con una entrada en grande del héroe: CrazyBunny salta fuera de la pantalla y cae en medio de los enemigos, EpicChampion corta con una media luna dorada, el Vikingo parte el suelo de un hachazo, StreamKing hace llover monedas, NecroLord roba almas, LaDirectora grita ¡CORTEN! y mucho más.', '<b>JEFES CON PRESENCIA</b>: los ataques fuertes de los jefes oscurecen la sala y caen como columnas de luz roja.'],
    joke: ['Microblizz ha cobrado un suplemento por cada rayo de luz. Los héroes han pagado con efectos especiales.'] },
  { v: '0.1.11', real: ['<b>COMBATES EN ESTILO MAQUETA</b>: cada mundo es ahora un decorado de píxeles con luz de verdad: el atardecer en el despacho del CEO, los fluorescentes de las oficinas, la luna del cementerio y los focos del plató. Rayos de luz, polvo flotando, brillos en los golpes y números más grandes. Los personajes son los de siempre, con sombra, reflejo en el suelo y contraluz.', '<b>INTERFAZ NUEVA</b>: arriba, la línea de TURNOS dice quién actúa ahora y quién después; abajo a la izquierda, las órdenes (al alcance del pulgar), y a la derecha, tu grupo con su vida, CAOS y barra de tiempo. Las técnicas, los objetos y los objetivos se abren encima del grupo.'],
    joke: ['Microblizz ha subastado el decorado del despacho como NFT. Lo ha comprado el propio CEO.'] },
  { v: '0.1.10', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.9', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.8', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.7', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.6', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'], joke: [] },
  { v: '0.1.5', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'],
    joke: ['Microblizz ha descubierto que puede vender frases hechas. Ha mandado a todo el departamento de marketing a buscar más.'] },
  { v: '0.1.4', real: ['<b>MEJORAS POR DENTRO</b>: cambios en los sistemas comunes de la serie. No notarás nada… y eso es buena señal.'],
    joke: ['Microblizz ha instalado interruptores para encender y apagar cosas desde su despacho. Aún no sabe cuál apaga las luces.'] },
  { v: '0.1.3', real: ['<b>ESTADO FIJO, ESTILO FINAL FANTASY</b>: la vida, el turno y el CAOS de todos salen en una franja entre el campo de batalla y los botones (los enemigos arriba, tu grupo debajo), sin tapar a los personajes.', '<b>NOVEDADES ARREGLADAS</b>: ya se leen bien en el listado de juegos.'],
    joke: ['Microblizz ha colgado un marcador. Dice que lo de «tapar a los personajes» era arte moderno.'] },
  { v: '0.1.2', real: ['<b>MENÚ DEL TÍTULO</b>: ahora hay CAMPAÑA, NOVEDADES y OPCIONES desde la pantalla principal, y en Opciones sale la versión y un botón de novedades.'],
    joke: ['Microblizz ha descubierto que los juegos tienen menú. Ya ha pedido una carta de postres.'] },
  { v: '0.1.1', real: ['<b>VIDA, TURNO Y CAOS A LA VISTA</b>: en los combates, cada personaje (y cada enemigo) muestra bajo los pies su vida en número, su barra de turno y su CAOS, también con el menú abierto.',
      '<b>MÁS CAOS</b>: el ataque normal da 5 CAOS al héroe, y el Tajo épico del EpicChampion da 6 CAOS a todo el grupo.'],
    joke: ['Microblizz ha puesto números a todo. Dice que así los enemigos también saben cuánto les queda.'] },
];

;
// Fans Of · NOVEDADES: el informe de parches, igual en todos los juegos.
//
// Cada juego escribe solo la lista, en su js/novedades.js, con la versión más nueva primero:
//     const NEWS = [
//       { v: '1.2.0', real: ['Lo nuevo de verdad, en lenguaje llano.', '…'], joke: ['Una nota de humor de Microblizz o Phony.'] },
//       { v: '1.1.0', real: ['…'], joke: ['…'] },
//     ];
// Con eso, este archivo hace lo demás:
//   · la ventana NOVEDADES (la última versión arriba y las anteriores debajo), que se abre con los botones #btn-news y #btn-opt-news;
//   · que salga sola la primera vez que se abre el juego después de actualizarse (novedadesPendientes, que cada juego mira al volver a su menú);
//   · el mismo texto para la librería de la raíz, que enseña las novedades de todos los juegos (newsHtml).
// La página del juego solo necesita la ventana: #scr-news con #news-title, #news-body y #btn-news-ok.
'use strict';
const newsLista = (items, cls) => (items && items.length ? `<ul${cls ? ' class="' + cls + '"' : ''}>${items.map(t => `<li>${tr(t)}</li>`).join('')}</ul>` : '');
// el informe entero: la versión más nueva con sus dos títulos y, debajo, las anteriores
function newsHtml(list) {
  if (!list || !list.length) return '';
  const cur = list[0];
  return `<h4>LO NUEVO</h4>${newsLista(cur.real)}<h4>NOTAS DE MICROBLIZZ Y PHONY</h4>${newsLista(cur.joke, 'joke')}`
    + list.slice(1).map(n => `<h4>VERSIÓN ${n.v}</h4>${newsLista(n.real)}${newsLista(n.joke, 'joke')}`).join('');
}
// lo que sigue solo tiene sentido dentro de un juego (la librería usa nada más que newsHtml)
const NEWS_VER = typeof NEWS !== 'undefined' && NEWS.length ? NEWS[0].v : '';   // la última versión con novedades: solo se enseñan solas cuando cambia
const novedadesPendientes = () => !!NEWS_VER && SAVE.seenVer !== NEWS_VER;
function openNews() {
  $('#news-title').textContent = 'NOVEDADES · ' + NEWS_VER;
  $('#news-body').innerHTML = newsHtml(NEWS);
  $('#scr-news').hidden = false; $('#news-body').scrollTop = 0;
}
// al cerrarla queda vista esta versión y el juego sigue con lo que le toque enseñar en el menú (su titlePopups)
function closeNews() {
  $('#scr-news').hidden = true; play('select'); stat('news', 1);
  if (SAVE.seenVer !== NEWS_VER) { SAVE.seenVer = NEWS_VER; saveGame(); }
  updateBadges(); titlePopups();
}
if (NEWS_VER && document.querySelector('#btn-news-ok')) {
  $('#btn-news-ok').onclick = closeNews;
  for (const id of ['#btn-news', '#btn-opt-news']) if ($(id)) $(id).onclick = () => { play('select'); openNews(); };
}

;
// Fans of Rumble: Tácticas · PANTALLAS: partida guardada, título, mapa, grupo, tienda, opciones, recompensa diaria y MONETIZACIÓN (pagos y anuncios simulados).
'use strict';
/* =========================================================
   PARTIDA GUARDADA (en este navegador)
   ========================================================= */
const CLAVE = SAVE_KEY;   // AJUSTES.guardado (core/js/sistema/ligero.js)
function partidaNueva() {
  const heroes = {}; for (const k of HEROE_ORDEN) heroes[k] = { lvl: 1, xp: 0, hp: null, mp: null };
  return { oro: 150, gemas: 30, heroes, desbloq: HEROE_ORDEN.filter(k => !HEROES[k].gemas), grupo: ['bunny', 'epicchampion', 'twitchking', 'necrolord'],
    items: { botiquin: 3, bebida: 2, pizza: 0, contrato: 1 }, hechos: {}, comprados: {}, sinAnuncios: false, pase: false,
    diario: { ultimo: '', dia: 0 }, anuncios: { fecha: '', n: 0 }, ajustes: { vol: 80, mus: 50, espera: true, vel: 1, mudo: false }, mundo: 0 };
}
let SAVE = partidaNueva();
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && g.heroes) SAVE = Object.assign(partidaNueva(), g, { ajustes: Object.assign(partidaNueva().ajustes, g.ajustes) }); } catch (e) { /* sin guardado */ }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(SAVE)); } catch (e) { /* almacenamiento bloqueado: se juega sin guardar */ } CUENTA.cambio(); pintarCarteras(); }

/* ---------- héroes: nivel y experiencia ---------- */
function statsHeroe(key) {
  const b = HEROES[key], L = SAVE.heroes[key].lvl - 1, m = Math.pow(AJUSTES.crecer, L);
  return { hp: Math.round(b.hp * m), mp: Math.round(b.mp * Math.pow(AJUSTES.crecerCaos, L)), atk: Math.round(b.atk * m), def: Math.round(b.def * m), mag: Math.round(b.mag * m), spd: b.spd };
}
function darXp(key, n) {
  const g = SAVE.heroes[key]; let sube = 0; g.xp += n;
  while (g.xp >= AJUSTES.xpNivel(g.lvl)) {
    const antes = statsHeroe(key); g.xp -= AJUSTES.xpNivel(g.lvl); g.lvl++; sube++;
    const ahora = statsHeroe(key); if (g.hp != null && g.hp > 0) g.hp += ahora.hp - antes.hp; if (g.mp != null) g.mp += ahora.mp - antes.mp;
  }
  return sube;
}
const vidaDe = k => { const s = statsHeroe(k), g = SAVE.heroes[k]; return { hp: g.hp == null ? s.hp : g.hp, max: s.hp, mp: g.mp == null ? s.mp : g.mp, mpMax: s.mp }; };

/* =========================================================
   AUDIO (el motor de Fans Of: estos ajustes son los de este juego)
   ========================================================= */
const sonidoApagado = () => SAVE.ajustes.mudo;
const volGeneral = () => (SAVE.ajustes.mudo ? 0 : 0.55 * SAVE.ajustes.vol / 100);
const volMusica = () => 0.7 * SAVE.ajustes.mus / 100;

/* =========================================================
   AYUDAS DE PANTALLA
   ========================================================= */
function mostrar(id) { for (const p of document.querySelectorAll('.pantalla')) p.hidden = p.id !== id; window.scrollTo(0, 0); }
function moneda(tipo, n) { return `<span class="moneda ${tipo}">${tipo === 'oro' ? COIN_SVG : GEM_SVG}${fmt(n)}</span>`; }
function pintarCarteras() { for (const c of document.querySelectorAll('#cartera, [data-cartera]')) c.innerHTML = moneda('oro', SAVE.oro) + moneda('gemas', SAVE.gemas); }
document.addEventListener('click', e => { if (e.target.closest('.moneda.gemas') && !e.target.closest('.ventana')) abrirTienda('gemas'); });
let avisoT = null;
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisoT); avisoT = setTimeout(() => (a.hidden = true), 2200); }
function ventana(html, alMontar) { $('#ventana').innerHTML = html; $('#velo').hidden = false; if (alMontar) alMontar(); const b = $('#ventana button'); if (b) b.focus({ preventScroll: true }); }
function cerrarVentana() { $('#velo').hidden = true; $('#ventana').innerHTML = ''; }
// lo que pide core/js/sistema/cuenta*.js, con las ventanas y el aviso de este juego
function toast(msg) { aviso(msg); }
function cerrarConfirmBox() { cerrarVentana(); }
function confirmBox(titulo, html, okTxt, onOk, noTxt) {
  ventana(`<h3 class="ol">${titulo}</h3><div class="cf-body">${html}</div><div class="cf-btns">` + (okTxt ? `<button class="btn naranja ol" id="cf-ok">${okTxt}</button><button class="btn ol" id="cf-no">${tr('MEJOR NO')}</button>` : `<button class="btn ol" id="cf-no">${noTxt || tr('VAYA')}</button>`) + '</div>', () => {
    $('#cf-no').onclick = () => { play('select'); cerrarVentana(); };
    if (okTxt) $('#cf-ok').onclick = () => { cerrarVentana(); onOk(); };
  });
}
function evento(nombre, datos) { console.info('[analítica]', nombre, datos || ''); }   // aquí se conectará la analítica (Firebase, etc.)
function hoy() { return todayStr(); }

/* =========================================================
   MONETIZACIÓN · los dos puntos que se conectan al publicar
   pagar(): Google Play Billing / App Store (por ejemplo, con Capacitor y RevenueCat)
   verAnuncio(): anuncios con premio, de la capa común ANUNCIOS de core
   En el prototipo los dos simulan, para probar el circuito entero sin cobrar nada.
   ========================================================= */
function pagar(prod, alPagar) {
  evento('compra_abre', { id: prod.id });
  ventana(`<h3 class="ol">${prod.nombre}</h3><p>${prod.desc || (fmt(prod.gemas + (prod.extra || 0)) + ' gemas')}</p>
    <p style="font-family:var(--f-disp);font-size:28px;color:var(--tinta)">${prod.precio}</p>
    <p class="aviso-pago">Esto es un prototipo: no se cobra nada. En la app publicada aquí saldría el pago de Google Play o de la App Store.</p>
    <button class="btn dorado ol" id="pg-si">SIMULAR COMPRA</button><button class="btn-texto" id="pg-no">Cancelar</button>`, () => {
    $('#pg-si').onclick = () => { cerrarVentana(); alPagar(); play('crown'); evento('compra_ok', { id: prod.id, precio: prod.precio }); };
    $('#pg-no').onclick = cerrarVentana;
  });
}
function verAnuncio(motivo, alAcabar) {
  evento('anuncio', { motivo });
  if (SAVE.sinAnuncios) { alAcabar(); return; }
  ANUNCIOS.ver(motivo).then(r => { if (r.visto) alAcabar(); });   // el anuncio lo pone la capa común de core
}

/* =========================================================
   TÍTULO
   ========================================================= */
// el grupo del título se pinta en el fondo de los menús (menu-fondo.js), encima del suelo del despacho; aquí no hace falta nada
function pintarTitulo() {}
$('#t-version').textContent = 'Combate por turnos · Prototipo ' + NEWS_VER;
$('#b-opciones-t').onclick = () => { audioInit(); play('select'); abrirOpciones(); };
$('#b-novedades').onclick = () => { audioInit(); play('select'); abrirNovedades(); };
// el informe de la versión (lo monta el núcleo común: newsHtml); sale solo la primera vez que se abre tras actualizarse
function abrirNovedades() {
  ventana(`<h3 class="ol">NOVEDADES · ${NEWS_VER}</h3><div class="novedades">${newsHtml(NEWS)}</div><button class="btn naranja ol" id="n-ok">¡GENIAL!</button>`, () => {
    $('#n-ok').onclick = () => { play('select'); cerrarVentana(); if (SAVE.seenVer !== NEWS_VER) { SAVE.seenVer = NEWS_VER; guardar(); } };
  });
}
if (novedadesPendientes()) setTimeout(abrirNovedades, 600);
$('#b-jugar').onclick = () => { audioInit(); play('go'); musicSet('menu'); if (!SAVE.visto) { SAVE.visto = true; guardar(); } irMapa(SAVE.mundo || 0); setTimeout(comprobarDiario, 400); };

/* =========================================================
   MAPA
   ========================================================= */
let mundoVisto = 0;
const mundoAbierto = wi => wi === 0 || MUNDOS[wi - 1].niveles.every((_, li) => SAVE.hechos[(wi - 1) + '-' + li]);
function irMapa(wi = mundoVisto) {
  mundoVisto = wi; SAVE.mundo = wi; mostrar('p-mapa');
  if (M.name !== 'menu') musicSet('menu');
  pintarCarteras();
  $('#mundos').innerHTML = MUNDOS.map((m, i) => `<button class="mundo-tab" data-w="${i}" aria-current="${i === wi}" ${mundoAbierto(i) ? '' : 'disabled'}>${i + 1}. ${m.nombre}</button>`).join('');
  const m = MUNDOS[wi]; $('#mundo-nombre').textContent = m.nombre; $('#mundo-historia').textContent = m.historia;
  $('#camino').innerHTML = m.niveles.map((n, li) => {
    const hecho = SAVE.hechos[wi + '-' + li], abierto = li === 0 || SAVE.hechos[wi + '-' + (li - 1)];
    return `<li><button class="nodo ${hecho ? 'hecho' : ''} ${n.jefe ? 'jefe' : ''}" data-l="${li}" ${abierto ? '' : 'disabled'}>
      <canvas data-k="${n.e.find(k => ENEMIGOS[k].jefe) || n.e[n.e.length > 1 ? 1 : 0]}" ${n.e.some(k => ENEMIGOS[k].corrupto) ? 'data-c="1"' : ''}></canvas>
      <span class="n-txt"><span class="n-num">${n.jefe ? 'Jefe' : 'Combate ' + (li + 1)}</span><br><span class="n-nom">${n.nombre}</span></span>
      <span class="n-est">${hecho ? 'HECHO' : abierto ? '¡VAMOS!' : `<span class="candado">${LOCK_SVG}</span>`}</span></button></li>`;
  }).join('');
  for (const c of document.querySelectorAll('#camino canvas')) retrato(c, c.dataset.k, { corrupto: !!c.dataset.c, gris: c.closest('.nodo').disabled });
  pintarGrupoMini();
  const v = SAVE.grupo.map(vidaDe), falta = v.some(x => x.hp < x.max || x.mp < x.mpMax);
  $('#b-cafe').disabled = !falta;
  $('#b-cafe').textContent = falta ? (SAVE.oro >= AJUSTES.cafe ? 'CAFÉ · ' + AJUSTES.cafe : 'CAFÉ · GRATIS') : 'CAFÉ';
}
function pintarGrupoMini() {
  $('#grupo-mini').innerHTML = SAVE.grupo.map(k => { const v = vidaDe(k);
    return `<div class="gm"><canvas data-k="${k}"></canvas><b>${nombreHeroe(k)}</b><small>Nv${SAVE.heroes[k].lvl} · ${v.hp}/${v.max}</small><div class="barrita"><i style="width:${100 * v.hp / v.max}%"></i></div></div>`; }).join('');
  for (const c of document.querySelectorAll('#grupo-mini canvas')) retrato(c, c.dataset.k, { gris: vidaDe(c.dataset.k).hp <= 0 });
}
$('#mundos').onclick = e => { const b = e.target.closest('[data-w]'); if (b && !b.disabled) { play('select'); irMapa(+b.dataset.w); } };
$('#camino').onclick = e => { const b = e.target.closest('.nodo'); if (!b || b.disabled) return; audioInit(); empezarBatalla(mundoVisto, +b.dataset.l); };
$('#b-cafe').onclick = () => {
  const gratis = SAVE.oro < AJUSTES.cafe; if (!gratis) SAVE.oro -= AJUSTES.cafe;
  for (const k of SAVE.grupo) { SAVE.heroes[k].hp = null; SAVE.heroes[k].mp = null; }
  guardar(); play('heal'); aviso(gratis ? 'Café de máquina, gratis. Grupo curado.' : 'Café de especialidad. Grupo curado.'); irMapa();
};
$('#b-grupo').onclick = () => { play('select'); abrirGrupo(); };
$('#b-tienda').onclick = () => { play('select'); abrirTienda('objetos'); };
$('#b-opciones').onclick = () => { play('select'); abrirOpciones(); };

/* =========================================================
   GRUPO
   ========================================================= */
let fichaDe = null;
function abrirGrupo() {
  mostrar('p-grupo'); pintarCarteras();
  $('#heroes').innerHTML = HEROE_ORDEN.map(k => {
    const tiene = SAVE.desbloq.includes(k), en = SAVE.grupo.includes(k);
    return `<button class="heroe ${en ? 'en-grupo' : ''} ${tiene ? '' : 'bloqueado'}" data-k="${k}">
      ${en ? `<span class="marca ol">${SAVE.grupo.indexOf(k) + 1}</span>` : ''}
      <canvas data-k="${k}"></canvas><b>${nombreHeroe(k)}</b>
      ${tiene ? `<small>${HEROES[k].rol} · Nv${SAVE.heroes[k].lvl}</small>` : `<span class="precio">${GEM_SVG}${HEROES[k].gemas}</span>`}</button>`;
  }).join('');
  for (const c of document.querySelectorAll('#heroes canvas')) retrato(c, c.dataset.k);
  pintarFicha();
}
function pintarFicha() {
  const f = $('#ficha'); if (!fichaDe) { f.hidden = true; return; }
  const k = fichaDe, s = statsHeroe(k), tiene = SAVE.desbloq.includes(k), en = SAVE.grupo.includes(k), g = SAVE.heroes[k];
  f.hidden = false;
  f.innerHTML = `<h3 class="ol">${nombreHeroe(k)}</h3><small>${FACTIONS[HEROES[k].fac].name} · ${HEROES[k].rol} · Nivel ${g.lvl} (${g.xp}/${AJUSTES.xpNivel(g.lvl)} XP)</small>
    <div class="stats"><div><span>Vida</span> ${s.hp}</div><div><span>CAOS</span> ${s.mp}</div><div><span>Ataque</span> ${s.atk}</div><div><span>Defensa</span> ${s.def}</div><div><span>Magia</span> ${s.mag}</div><div><span>Velocidad</span> ${s.spd}</div></div>
    ${HEROES[k].tec.map(id => `<div class="tec"><b>${TECNICAS[id].nombre}</b> · ${TECNICAS[id].mp} CAOS<br>${TECNICAS[id].desc}</div>`).join('')}
    <div class="fila-btn">${tiene ? `<button class="btn ${en ? '' : 'naranja'} ol" id="f-grupo">${en ? 'SACAR DEL GRUPO' : 'METER EN EL GRUPO'}</button>` : `<button class="btn dorado ol" id="f-comprar">DESBLOQUEAR · ${HEROES[k].gemas} GEMAS</button>`}</div>`;
  const bg = $('#f-grupo'); if (bg) bg.onclick = () => {
    if (en) { if (SAVE.grupo.length <= 1) { aviso('Necesitas al menos un héroe.'); return; } SAVE.grupo = SAVE.grupo.filter(x => x !== k); }
    else { if (SAVE.grupo.length >= 4) { aviso('El grupo ya tiene 4. Saca a alguien primero.'); return; } SAVE.grupo.push(k); }
    guardar(); play('card'); abrirGrupo();
  };
  const bc = $('#f-comprar'); if (bc) bc.onclick = () => {
    if (SAVE.gemas < HEROES[k].gemas) { aviso('Te faltan gemas.'); abrirTienda('gemas'); return; }
    SAVE.gemas -= HEROES[k].gemas; SAVE.desbloq.push(k); guardar(); play('crown'); evento('heroe_desbloqueado', { k }); aviso(nombreHeroe(k) + ' se une a la resistencia.'); abrirGrupo();
  };
}
$('#heroes').onclick = e => { const b = e.target.closest('.heroe'); if (!b) return; fichaDe = b.dataset.k; play('select'); pintarFicha(); $('#ficha').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' }); };
$('#b-grupo-volver').onclick = () => irMapa();

/* =========================================================
   TIENDA
   ========================================================= */
let pestana = 'objetos';
function abrirTienda(p = pestana) {
  pestana = p; mostrar('p-tienda'); pintarCarteras();
  for (const b of document.querySelectorAll('.pest')) b.setAttribute('aria-selected', b.dataset.pest === p);
  const t = $('#tienda');
  if (p === 'objetos') {
    t.innerHTML = OBJETO_ORDEN.map(k => { const o = OBJETOS[k];
      return `<div class="prod"><div class="p-txt"><div class="p-nom">${o.nombre}</div><div class="p-desc">${o.desc}</div><div class="p-ten">Tienes ${SAVE.items[k]}</div></div>
        <button class="btn naranja ol" data-item="${k}" ${SAVE.oro < o.precio ? 'disabled' : ''}>${COIN_SVG}${o.precio}</button></div>`; }).join('')
      + `<div class="prod"><div class="ico">${GEM_SVG}</div><div class="p-txt"><div class="p-nom">Gemas gratis</div><div class="p-desc">Mira un anuncio y llévate ${TIENDA.gemasAnuncio} gemas. Quedan ${anunciosQuedan()} hoy.</div></div>
        <button class="btn verde ol" id="t-anuncio" ${anunciosQuedan() ? '' : 'disabled'}>VER</button></div>`;
  } else if (p === 'gemas') {
    t.innerHTML = TIENDA.gemas.map(g => `<div class="prod">${g.destacado ? `<span class="cinta">${g.destacado}</span>` : ''}<div class="ico">${GEM_SVG}</div>
      <div class="p-txt"><div class="p-nom">${g.nombre}</div><div class="p-desc">${fmt(g.gemas)} gemas${g.extra ? ` <b style="color:var(--dorado)">+${fmt(g.extra)} de regalo</b>` : ''}</div></div>
      <button class="btn dorado ol" data-gemas="${g.id}">${g.precio}</button></div>`).join('')
      + `<p class="aviso-pago">Prototipo: las compras están simuladas y no cobran nada.</p>`;
  } else {
    t.innerHTML = TIENDA.ofertas.map(o => { const ya = o.unaVez && SAVE.comprados[o.id];
      return `<div class="prod ${ya ? 'comprado' : ''}"><div class="p-txt"><div class="p-nom">${o.nombre}</div><div class="p-desc">${o.desc}</div></div>
        <button class="btn dorado ol" data-oferta="${o.id}" ${ya ? 'disabled' : ''}>${ya ? 'TUYO' : o.precio}</button></div>`; }).join('')
      + `<p class="aviso-pago">Prototipo: las compras están simuladas y no cobran nada.</p>`;
  }
}
function anunciosQuedan() { if (SAVE.anuncios.fecha !== hoy()) SAVE.anuncios = { fecha: hoy(), n: 0 }; return Math.max(0, TIENDA.anunciosDia - SAVE.anuncios.n); }
function darPremio(da) {
  if (da.oro) SAVE.oro += da.oro; if (da.gemas) SAVE.gemas += da.gemas;
  if (da.items) for (const k in da.items) SAVE.items[k] = (SAVE.items[k] || 0) + da.items[k];
  if (da.heroe && !SAVE.desbloq.includes(da.heroe)) SAVE.desbloq.push(da.heroe);
  if (da.sinAnuncios) SAVE.sinAnuncios = true; if (da.pase) SAVE.pase = true;
  guardar();
}
$('.pestanas').onclick = e => { const b = e.target.closest('.pest'); if (b) { play('select'); abrirTienda(b.dataset.pest); } };
$('#tienda').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.item) { const o = OBJETOS[b.dataset.item]; SAVE.oro -= o.precio; SAVE.items[b.dataset.item]++; guardar(); play('card'); evento('compra_oro', { item: b.dataset.item }); abrirTienda(); }
  else if (b.id === 't-anuncio') verAnuncio('gemas_gratis', () => { SAVE.anuncios.n++; SAVE.gemas += TIENDA.gemasAnuncio; guardar(); play('crown'); aviso('+' + TIENDA.gemasAnuncio + ' gemas'); abrirTienda(); });
  else if (b.dataset.gemas) { const g = TIENDA.gemas.find(x => x.id === b.dataset.gemas); pagar(g, () => { darPremio({ gemas: g.gemas + g.extra }); aviso('+' + fmt(g.gemas + g.extra) + ' gemas'); abrirTienda(); }); }
  else if (b.dataset.oferta) { const o = TIENDA.ofertas.find(x => x.id === b.dataset.oferta); pagar(o, () => { SAVE.comprados[o.id] = true; darPremio(o.da); aviso('¡' + o.nombre + ' activado!'); abrirTienda(); }); }
};
$('#b-tienda-volver').onclick = () => irMapa();

/* =========================================================
   RECOMPENSA DIARIA (7 días seguidos)
   ========================================================= */
function premioTxt(p) { return p.oro ? moneda('oro', p.oro) : p.gemas ? moneda('gemas', p.gemas) : Object.keys(p.items).map(k => `<span class="moneda">${p.items[k]} ${OBJETOS[k].nombre}</span>`).join(''); }
function comprobarDiario() {
  if (SAVE.diario.ultimo === hoy()) return;
  const ayer = new Date(); ayer.setDate(ayer.getDate() - 1);
  const ayerStr = `${ayer.getFullYear()}-${ayer.getMonth() + 1}-${ayer.getDate()}`;
  const dia = SAVE.diario.ultimo === ayerStr ? (SAVE.diario.dia % 7) : 0;
  const p = TIENDA.diario[dia];
  ventana(`<h3 class="ol">REGALO DIARIO</h3><p>Entra cada día para no perder la racha.</p>
    <div class="dias">${TIENDA.diario.map((q, i) => `<div class="dia ${i === dia ? 'hoy' : i < dia ? 'cobrado' : ''}">Día ${i + 1}${q.oro ? COIN_SVG : q.gemas ? GEM_SVG : '<span>🎁</span>'}</div>`).join('')}</div>
    <div class="premios">${premioTxt(p)}</div><button class="btn naranja ol" id="dd-ok">COBRAR</button>`, () => {
    $('#dd-ok').onclick = () => { darPremio(p); SAVE.diario = { ultimo: hoy(), dia: dia + 1 }; guardar(); play('crown'); evento('diario', { dia: dia + 1 }); cerrarVentana(); irMapa(); };
  });
}

/* =========================================================
   OPCIONES
   ========================================================= */
function ajustesHtml() {
  const a = SAVE.ajustes;
  return `<div id="o-sonido" class="opt-list"></div>
    <div class="ajuste">Combate <span class="seg" id="o-modo"><button aria-pressed="${a.espera}" data-v="1">Espera</button><button aria-pressed="${!a.espera}" data-v="0">Activo</button></span></div>
    <div class="ajuste">Velocidad <span class="seg" id="o-vel">${[1, 1.5, 2].map(v => `<button aria-pressed="${a.vel === v}" data-v="${v}">x${fmtV(v)}</button>`).join('')}</span></div>
    <p class="aviso-pago">Espera: el tiempo se para mientras eliges. Activo: los enemigos siguen atacando.</p>`;
}
function montarAjustes() {
  const barra = campo => [() => SAVE.ajustes[campo] / 100, v => { SAVE.ajustes[campo] = Math.round(v * 100); applyVolume(); guardar(); }];   // las barras Efectos y Música son de core
  $('#o-sonido').append(OPCIONES.sonido({ efectos: barra('vol'), musica: barra('mus') }));
  $('#o-modo').onclick = e => { const b = e.target.closest('button'); if (!b) return; SAVE.ajustes.espera = b.dataset.v === '1'; guardar(); for (const x of $('#o-modo').children) x.setAttribute('aria-pressed', x === b); };
  $('#o-vel').onclick = e => { const b = e.target.closest('button'); if (!b) return; SAVE.ajustes.vel = +b.dataset.v; guardar(); for (const x of $('#o-vel').children) x.setAttribute('aria-pressed', x === b); };
}
function abrirOpciones() {
  ventana(`<h3 class="ol">OPCIONES</h3>${ajustesHtml()}
    <div class="ajuste">Idioma <span class="idioma-fl" id="idioma-banderas"></span></div>
    <div id="o-cuenta"></div>
    <button class="btn violeta ol" id="o-news">NOVEDADES</button>
    <button class="btn naranja ol" id="o-ok">LISTO</button>
    <p class="nota">Versión ${NEWS_VER}</p>
    <button class="btn-texto" id="o-borrar">Borrar la partida y empezar de cero</button>`, () => {
    montarAjustes(); pintarBanderas($('#idioma-banderas'))(); if (window.filaCuenta) $('#o-cuenta').append(window.filaCuenta); $('#o-ok').onclick = cerrarVentana; $('#o-news').onclick = abrirNovedades;
    $('#o-borrar').onclick = () => ventana(`<h3 class="ol mal">¿BORRAR TODO?</h3><p>Perderás niveles, oro, gemas y héroes. No se puede deshacer.</p>
      <button class="btn ol" id="ob-si" style="background:#ff4b5c">SÍ, BORRAR</button><button class="btn naranja ol" id="ob-no">NO, VOLVER</button>`, () => {
      $('#ob-si').onclick = () => { const aj = SAVE.ajustes; SAVE = partidaNueva(); SAVE.ajustes = aj; guardar(); cerrarVentana(); irMapa(0); aviso('Partida nueva.'); };
      $('#ob-no').onclick = abrirOpciones;
    });
  });
}

/* =========================================================
   ARRANQUE
   ========================================================= */
buildSprites();
pintarCarteras();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { pintarTitulo(); });
pintarTitulo();

;
// Fans of Rumble: Tácticas · FONDO DE LOS MENÚS: detrás del título, el mapa, el grupo y la tienda se ve la maqueta viva (luces,
// rayos de sol y polvo). En el título es el despacho del CEO con tu grupo esperando en el suelo y rayos de luz detrás del logo;
// en el resto, el mundo que estás mirando, más oscuro para que se lea bien lo de encima. Durante el combate no se pinta.
'use strict';
const FM = { cv: document.getElementById('fondo-menu'), t: 0, ultimo: 0 };
FM.c = FM.cv.getContext('2d');
function pantallaVisible() { const p = [...document.querySelectorAll('.pantalla')].find(s => !s.hidden); return p ? p.id : ''; }
function fondoMenu(ahora) {
  requestAnimationFrame(fondoMenu);
  const dt = Math.min(0.05, (ahora - (FM.ultimo || ahora)) / 1000); FM.ultimo = ahora;
  const id = pantallaVisible(); if (B || !id || id === 'p-batalla' || document.hidden) return;
  FM.t += dt;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (FM.cv.width !== Math.round(W * dpr) || FM.cv.height !== Math.round(H * dpr)) { FM.cv.width = Math.round(W * dpr); FM.cv.height = Math.round(H * dpr); }
  const titulo = id === 'p-titulo', tipo = titulo ? 'sede' : MUNDOS[mundoVisto].fondo;
  // la escena de 540 × 960 cubre la pantalla entera (centrada)
  const K = Math.max(W / LW, H / LH), ox = (W - LW * K) / 2, oy = (H - LH * K) / 2;
  const n = Math.max(2, Math.min(4, Math.round(LW * K * dpr / PW)));
  const M = prepararMaqueta(tipo, n), d = M.def, c = FM.c, t = FM.t;
  avanzaPolvo(dt, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#08030c'; c.fillRect(0, 0, FM.cv.width, FM.cv.height);
  c.setTransform(K * dpr, 0, 0, K * dpr, ox * dpr, oy * dpr);
  c.drawImage(M.fondo, 0, 0, LW, LH);
  c.globalCompositeOperation = 'lighter';
  for (const b of d.bokeh) pintaBrillo(c, b.col, b.x, b.y, b.r, b.a * (0.75 + 0.25 * Math.sin(t * 1.3 + b.f)), true);
  for (const l of d.luces) pintaBrillo(c, l.col, l.x, l.y, l.r, l.a * (0.92 + 0.08 * Math.sin(t * 2.1 + l.x)));
  c.globalCompositeOperation = 'source-over';
  const aEsc = r => [(r.left + r.width / 2 - ox) / K, (r.top + r.height / 2 - oy) / K, r.width / K, r.height / K];
  if (titulo) grupoTitulo(c, d, aEsc($('#cv-titulo').getBoundingClientRect()), t);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.7); c.drawImage(M.rayos, 0, 0, LW, LH); c.globalAlpha = 1;
  pintaPolvo(c, t);
  c.globalCompositeOperation = 'source-over'; c.drawImage(M.delante, 0, 0, LW, LH); c.drawImage(M.viñeta, 0, 0, LW, LH);
  if (titulo) rayosLogo(c, aEsc($('.logo').getBoundingClientRect()), t);
  else {   // más oscuro detrás de los menús, para leer bien
    c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, FM.cv.height); g.addColorStop(0, 'rgba(14,6,26,.72)'); g.addColorStop(0.5, 'rgba(14,6,26,.5)'); g.addColorStop(1, 'rgba(14,6,26,.8)');
    c.fillStyle = g; c.fillRect(0, 0, FM.cv.width, FM.cv.height);
  }
}
// tu grupo, de pie en el suelo del despacho, respirando (con sombra, reflejo y contraluz como en el combate)
function grupoTitulo(c, d, [cx0, cy0, w, h], t) {
  const g = (SAVE.grupo || []).slice(0, 4); if (!g.length) return;
  const suelo = cy0 + h / 2;   // el primero del grupo, en el centro y delante
  const sitios = [[0, 10, 1.25], [-0.36, -6, 1.02], [0.36, -6, 1.02], [-0.18, -16, 0.9]];
  for (const i of [3, 1, 2, 0].filter(i => i < g.length)) {
    const key = g[i], sp = SPR[key]; if (!sp) continue;
    const [fx, fy, e0] = sitios[i], x = cx0 + fx * w, y = suelo + fy, esc = e0 * Math.min(1.3, h / 150) * (1 + Math.sin(t * 3 + i) * 0.012), giro = fx > 0.01 ? -1 : 1;
    c.globalAlpha = 0.5; c.drawImage(brillo('#08020c'), x - sp.wd * esc * 0.55, y - 10 * esc, sp.wd * esc * 1.1, 20 * esc); c.globalAlpha = 1;
    pintarSprite(c, key, x, y + 2, esc, giro, { img: reflejoDe(key), voltea: true, alfa: 0.16 });
    pintarSprite(c, key, x + d.cdx, y + d.cdy, esc, giro, { img: siluetaDe(key, d.contraluz), alfa: 0.85 });
    pintarSprite(c, key, x, y, esc, giro);
  }
}
// haces de luz que giran despacio detrás del logo
function rayosLogo(c, [x, y, w], t) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(t * 0.12);
  const L = w * 0.95;
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, an = 0.07 + (i % 2) * 0.04, l = L * (0.7 + 0.3 * Math.sin(i * 3.1 + t));
    const g = c.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - an) * l, Math.sin(a - an) * l); c.lineTo(Math.cos(a + an) * l, Math.sin(a + an) * l); c.closePath(); c.fill();
  }
  c.restore(); c.globalCompositeOperation = 'lighter'; pintaBrillo(c, '#ffb347', x, y, w * 0.6, 0.35); c.globalCompositeOperation = 'source-over';
}
requestAnimationFrame(fondoMenu);
