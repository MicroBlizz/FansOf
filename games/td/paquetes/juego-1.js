// Fans Of · paquete games/td/paquetes/juego-1.js (construir, ADR 276): 15 archivos; la tabla de líneas va en games/td/paquetes/juego-1.js.lineas.json
// Fans of TD · Las cifras de las unidades (de las que salen las torres y los enemigos): vida, daño, alcance y velocidad, el equilibrio por facción y las pasivas. Empiezan igual que en el Rumble pero son de este juego: se pueden cambiar sin tocar al Rumble.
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
    parchebot:  { hp: 760, dmg: 22, cd: 1.3, range: 10, speed: 28, r: 20, sight: 140, armor: 0.3 },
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
// Fans of TD · Las cifras de las cartas: coste, cuántas salen y hechizos. Empiezan igual que en el Rumble pero son de este juego y se añaden a las cartas de core (nombre, rareza y texto).
'use strict';
(() => {
  const poner = (obj, tabla) => { for (const k in tabla) Object.assign(obj[k], tabla[k]); };
  poner(CFG.cards, {
    // Animales Locos
    bunny: { cost: 5, count: 1, respawn: 12 },
    squirrel: { cost: 2, count: 2 },
    beaver: { cost: 2, count: 1 },
    fox: { cost: 3, count: 1 },
    meercat: { cost: 3, count: 1 },
    junkcoon: { cost: 4, count: 1 },
    mechavaca: { cost: 5, count: 1 },
    huron: { cost: 3, count: 1 },
    sp_bellotas: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 80, amt: 150, bld: 0.35, fx: "acorn", col: "#c0742e" } },
    sp_botiquin: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 170, fx: "leaf", col: "#7be04a" } },
    sp_pulgas: { cost: 3, count: 1, spell: { side: "foe", kind: "disarm", r: 85, t: 4, fx: "flea", col: "#8b5530", label: "¡QUÉ PICOR!" } },
    // No-Muertos
    necrolord: { cost: 5, count: 1, respawn: 12 },
    skeleton: { cost: 2, count: 4 },
    zombie: { cost: 3, count: 3 },
    ghostmage: { cost: 3, count: 1 },
    banshee: { cost: 4, count: 1 },
    skullknight: { cost: 4, count: 1 },
    stitchbrute: { cost: 5, count: 1 },
    sombra: { cost: 3, count: 1 },
    sp_lapidas: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 70, amt: 170, bld: 0.35, stun: 0.5, fx: "tomb", col: "#9aa3b2" } },
    sp_formol: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 150, fx: "potion", col: "#7dffb8" } },
    sp_eternas: { cost: 3, count: 1, spell: { side: "foe", kind: "slow", r: 90, t: 6, fx: "clock", col: "#7d5fff", label: "HORAS EXTRA" } },
    sp_crunch: { cost: 3, count: 1, spell: { side: "ally", kind: "crunch", r: 85, t: 6, drain: 0.04, fx: "clock", col: "#ff8a3d", label: "¡CRUNCH!" } },
    // Streamers
    twitchking: { cost: 5, count: 1, respawn: 12 },
    subswarm: { cost: 2, count: 3 },
    hypebeast: { cost: 3, count: 1 },
    viralbot: { cost: 3, count: 1 },
    snackmom: { cost: 3, count: 1 },
    hypetrain: { cost: 4, count: 1 },
    banhammer: { cost: 5, count: 1 },
    hater: { cost: 3, count: 1 },
    sp_donaciones: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 85, amt: 130, bld: 0.3, gain: 0.3, fx: "coin", col: "#ffcb3d" } },
    sp_merienda: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 160, fx: "sandwich", col: "#ffb04f" } },
    sp_baneo: { cost: 4, count: 1, spell: { side: "foe", kind: "ban", r: 75, t: 3, fx: "hammer", col: "#a855f7", label: "BANEADO" } },
    // Héroes
    epicchampion: { cost: 5, count: 1, respawn: 12 },
    cupidarcher: { cost: 2, count: 1 },
    hoplite: { cost: 3, count: 3 },
    shieldmaiden: { cost: 3, count: 1 },
    thundergod: { cost: 4, count: 1 },
    medusa: { cost: 4, count: 1 },
    minotaur: { cost: 5, count: 1 },
    arpia: { cost: 3, count: 1 },
    sp_rayo: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 55, amt: 260, bld: 0.4, fx: "bolt", col: "#ffe14d" } },
    sp_ambrosia: { cost: 4, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 200, fx: "goblet", col: "#ffd166" } },
    sp_nerfeo: { cost: 3, count: 1, spell: { side: "foe", kind: "shrink", r: 85, t: 6, f: 0.6, fx: "arrow", col: "#63cfe0", label: "¡NERFEADO!" } },
    // Ciberpunks
    cybermarine: { cost: 5, count: 1, respawn: 12 },
    nanobot: { cost: 2, count: 4 },
    cyberninja: { cost: 3, count: 1 },
    techdroid: { cost: 3, count: 1 },
    hackerkid: { cost: 3, count: 1 },
    neonsniper: { cost: 4, count: 1 },
    siegemech: { cost: 5, count: 1 },
    dron: { cost: 3, count: 1 },
    sp_orbital: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 65, amt: 240, bld: 0.5, delay: 1.2, fx: "laser", col: "#22e3ff" } },
    sp_nanobots: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 130, shield: 60, fx: "chip", col: "#7df3ff" } },
    sp_update: { cost: 4, count: 1, spell: { side: "foe", kind: "stun", r: 80, t: 3, sk: "update", fx: "bar", col: "#22e3ff", label: "INSTALANDO 1/47…" } },
    // Memes
    memelord: { cost: 5, count: 1, respawn: 12 },
    suchdog: { cost: 2, count: 2 },
    gifblaster: { cost: 3, count: 1 },
    synthcat: { cost: 3, count: 1 },
    trollbot: { cost: 4, count: 1 },
    stonks: { cost: 4, count: 1 },
    chonkcat: { cost: 5, count: 1 },
    clickbait: { cost: 3, count: 1 },
    sp_gatos: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 95, amt: 120, bld: 0.3, crit: 0.25, fx: "cat", col: "#ffb04f" } },
    sp_likes: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 100, amt: 140, fx: "heart", col: "#ff5fa8" } },
    sp_confusion: { cost: 4, count: 1, spell: { side: "foe", kind: "confuse", r: 80, t: 3, fx: "swirl", col: "#ff3df0", label: "¿EH?" } },
    // Comunidad Gamer
    progamer: { cost: 5, count: 1, respawn: 12 },
    noobs: { cost: 2, count: 3 },
    speedrunner: { cost: 3, count: 1 },
    modder: { cost: 3, count: 1 },
    coleccionista: { cost: 4, count: 1 },
    ragequitter: { cost: 4, count: 1 },
    recreativa: { cost: 5, count: 1 },
    campero: { cost: 3, count: 1 },
    sp_critico: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 45, amt: 300, bld: 0.45, fx: "sword", col: "#ff4b5c" } },
    sp_review: { cost: 3, count: 1, spell: { side: "foe", kind: "review", r: 80, t: 8, amp: 0.4, fx: "letter", col: "#ffcb3d", label: "★☆☆☆☆" } },
    sp_energetica: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 85, amt: 120, haste: 5, fx: "can", col: "#7be04a" } },
    sp_ping: { cost: 3, count: 1, spell: { side: "foe", kind: "knock", r: 85, d: 80, t: 1, fx: "wifi", col: "#ff4b5c", label: "LAG" } },
    // Olvidados
    vikingo: { cost: 5, count: 1, respawn: 12 },
    swarmbug: { cost: 2, count: 4 },
    vikingsquad: { cost: 3, count: 3 },
    retromarine: { cost: 3, count: 1 },
    ghostagent: { cost: 4, count: 1 },
    rockracer: { cost: 4, count: 1 },
    titanbeta: { cost: 5, count: 1 },
    espia: { cost: 3, count: 1 },
    sp_cartuchos: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 80, amt: 150, bld: 0.35, fx: "cart", col: "#a16207" } },
    sp_parchefan: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 160, fx: "patch", col: "#fde68a" } },
    sp_cancelado: { cost: 4, count: 1, spell: { side: "foe", kind: "stun", r: 80, t: 3, sk: "stone", fx: "stamp", col: "#9aa3a0", label: "CANCELADO" } },
    // Cultura Pop
    directora: { cost: 5, count: 1, respawn: 12 },
    extras: { cost: 2, count: 4 },
    doble: { cost: 3, count: 1 },
    detective: { cost: 3, count: 1 },
    heroe: { cost: 4, count: 1 },
    spoiler: { cost: 4, count: 1 },
    kaiju: { cost: 5, count: 1 },
    paparazzi: { cost: 3, count: 1 },
    sp_taquilla: { cost: 4, count: 1, spell: { side: "foe", kind: "dmg", r: 95, amt: 170, bld: 0.35, fx: "boom", col: "#ff7a1a" } },
    sp_maquillaje: { cost: 3, count: 1, spell: { side: "ally", kind: "heal", r: 90, amt: 160, fx: "brush", col: "#ff9ab8" } },
    sp_remake: { cost: 4, count: 1, spell: { side: "foe", kind: "remake", r: 90, t: 10, f: 0.6, cut: 0.35, fx: "clap", col: "#ff9ab8", label: "REMAKE" } },
  });
  poner(CFG.enemyCards, {
    // Microblizz
    becario: { cost: 2, count: 2 },
    starbot: { cost: 3, count: 1 },
    fallen: { cost: 5, count: 1 },
    cajabotin: { cost: 3, count: 1 },
    soportebot: { cost: 3, count: 1 },
    parchebot: { cost: 4, count: 1 },
    sp_despido: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 70, amt: 170, bld: 0.3, fx: "letter", col: "#fff6ea", label: "¡DESPEDIDO!" } },
    // Phony
    descargabot: { cost: 2, count: 3 },
    licenciabot: { cost: 3, count: 1 },
    plusbot: { cost: 3, count: 1 },
    cobradlc: { cost: 4, count: 1 },
    servidorbot: { cost: 5, count: 1 },
    remasterbot: { cost: 5, count: 1 },
    sp_cobro: { cost: 3, count: 1, spell: { side: "foe", kind: "dmg", r: 80, amt: 150, bld: 0.3, steal: 0.5, fx: "card9", col: "#ffcb3d", label: "-9,99 €" } },
  });
})();
// los hechizos de daño hacen más a los sanadores, y la carta lo dice
for (const k in CFG.cards) { const c = CFG.cards[k]; if (c.spell && c.spell.kind === 'dmg') c.desc += ' A los sanadores, un 50 % más.'; }

;
// Fans of TD · Datos de las torres: ajustes de la partida (TD), el modo contra la IA (VS), las torres de cada facción y sus pasivas
'use strict';
/* =========================================================
   Todo lo que se puede equilibrar vive aquí.
   Los nombres, el arte y los números base salen de core/js/serie/config.js:
   aquí solo se convierten en torres y oleadas.
   ========================================================= */
const TD = {
  startGold: 400,
  baseHp: 100,            // vida de La Madriguera: los enemigos que llegan la atacan hasta tirarla
  baseDmg: 22, baseCd: 0.7, // la base se defiende: dispara a los enemigos que la están golpeando
  foeHeal: 1,             // cuánto curan los enemigos sanadores respecto al original
  baseAtkCd: 1,           // cada enemigo pega a La Madriguera una vez por segundo
  sellBack: 0.6,          // al vender una torre recuperas el 60 % de lo invertido
  keepSel: 4,             // segundos que la carta sigue elegida después de poner una torre, para poner varias seguidas
  maxLevel: 3,            // hasta aquí se mejora con oro
  fuseMax: 5,             // los niveles 4 y 5 solo se consiguen fusionando dos torres iguales que se tocan
  upCost: [0, 0.8, 1.2],  // mejorar a nivel 2 cuesta el 80 % del precio; a nivel 3, el 120 %
  upDmg: 0.4,             // +40 % de daño por nivel
  upRange: 0.1,           // +10 % de alcance por nivel
  waveBonus: w => 35 + w * 6,
  earlyBonus: 0.5,        // llamar la oleada antes de tiempo: oro extra por cada segundo que te ahorras
  hpGrowth: 0.10,         // cada oleada, los enemigos tienen un 10 % más de vida
  foeHp: 0.85,            // los enemigos tienen el 85 % de la vida del original (aquí no pelean: solo andan)
  rage: { radius: 52, perAlly: 0.10, max: 5 },   // pasiva RABIA del original, ahora entre torres vecinas (las 8 casillas de alrededor)
};

// Modo VS: cada jugador defiende su campo y manda unidades al del rival.
const VS = {
  gold: 400,            // oro inicial de cada uno
  income: 20, tick: 10, // oro que recibes cada «tick» segundos
  sendCost: 22,         // oro por punto de «peso» de la unidad que envías
  incomeRate: 0.15,     // cada envío sube tu income en este % de lo que costó
  bounty: 0.4,          // las bajas dan menos oro que en campaña: aquí el oro viene del income
  steal: 1,             // la vida que tus unidades quitan a la base rival se suma a la tuya
  maxHp: 150,           // tope de vida robando
  hpDouble: 75,         // cada tantos segundos se dobla la vida de las unidades enviadas (para que la partida acabe)
  queue: 12,            // máximo de unidades esperando para salir hacia un campo
  gap: 0.45,            // segundos entre dos unidades enviadas
  upCost: [0, 3, 6],    // mejorar una unidad a nivel 2 cuesta 3 veces lo que cuesta enviarla; a nivel 3, 6 veces
  upHp: 0.6, upLeak: 0.5, // cada nivel: +60 % de vida y +50 % de daño a la base rival
  aiUp: 0.3,            // probabilidad de que el rival mejore una unidad en vez de enviarla
  aiGrace: 20,          // segundos que el rival tarda en mandarte la primera unidad
  aiDef: 0.6,           // el rival gasta este CAOS en defensa por cada 1 que gasta en unidades (enviar y mejorarlas)
  ai: { facil: 0.7, normal: 1, dificil: 1.35 },   // income del rival según la dificultad
};

// Torres de cada facción. key = carta del original (su arte y su nombre vienen de CFG.cards)
// kind: 'hit' (golpe al instante), 'shot' (proyectil), 'lob' (proyectil en arco con daño en área),
//       'stomp' (golpea a todos los que tiene alrededor), 'aura' (no ataca: mejora a las torres cercanas)
// extras de cada golpe: slow {f, t} · stun (s) · crit {every, mult, stun} · chain {n, r, f} (salta a otros enemigos) ·
//       splash (área del proyectil) · mark {t, f} (el enemigo recibe más daño) · first {mult, stun} (primer golpe a cada enemigo) ·
//       ramp {step, max} (cada golpe pega más) · fury {f, mult} (pega más si la base está tocada)
// habilidad con reloj (una por torre): jump · pulse {cd, r, stun, dmg, text} · volley {cd, n, dmg, shot, text} ·
//       teamFight {cd, r, mult} · action {cd, r, t, speed} · hack {cd, r, t} · viral {cd}
// aura: { speed } (las torres cercanas atacan más rápido) o { dmg } (pegan más)
// n: cuántos muñecos se dibujan en la peana (las cartas que en el original sacan varias unidades)
const TOWERS = {
  animales: {
    bunny:     { cost: 150, kind: 'hit',   dmg: 26, cd: 1.0, range: 85,  leader: true, jump: { cd: 8, range: 220, r: 72, dmg: 70, stun: 0.6 },
                 desc: 'Líder (solo uno). Pega fuerte y cada 8 s salta sobre el grupo más grande: daño en área y los deja aturdidos.' },
    squirrel:  { cost: 50, kind: 'shot',  dmg: 11, cd: 0.42, range: 105, shot: 'nut', n: 2,
                 desc: 'Dos ardillas que tiran bellotas a toda velocidad. Baratas y nunca paran.' },
    beaver:    { cost: 70, kind: 'lob',   dmg: 38, cd: 1.9, range: 115, splash: 48, shot: 'dyn',
                 desc: 'Lanza cartuchos de dinamita: daño en área, ideal para los grupos de becarios.' },
    fox:       { cost: 85, kind: 'hit',   dmg: 30, cd: 1.1, range: 95, crit: { every: 3, mult: 3 },
                 desc: 'Ataca desde las sombras: cada tercer golpe hace el triple. Perfecta contra los tanques.' },
    meercat:   { cost: 80, kind: 'aura',  dmg: 0,  cd: 1,   range: 95, aura: { speed: 0.3 },
                 desc: 'La enfermera no pega: las torres que tiene alrededor atacan un 30 % más rápido.' },
    junkcoon:  { cost: 110, kind: 'lob',   dmg: 34, cd: 1.5, range: 145, splash: 44, shot: 'trash', slow: { f: 0.6, t: 1.2 },
                 desc: 'Bolsas de basura desde muy lejos: daño en área y los enemigos pringados van más lentos.' },
    mechavaca: { cost: 160, kind: 'stomp', dmg: 46, cd: 1.4, range: 72, slow: { f: 0.5, t: 1 },
                 desc: 'Un mecha rosa con una vaca dentro. Cada pisotón golpea a todos los que tiene cerca y los frena.' },
  },
  nomuertos: {
    necrolord:   { cost: 150, kind: 'shot',  dmg: 32, cd: 1.2, range: 115, shot: 'shadow', leader: true, volley: { cd: 8, n: 2, dmg: 60, shot: 'skull', text: '¡ARRIBA, HUESOS!' },
                   desc: 'Líder (solo uno). Lanza rayos de sombra y cada 8 s levanta 2 esqueletos que se lanzan contra los enemigos.' },
    skeleton:    { cost: 45, kind: 'hit',   dmg: 10, cd: 0.4, range: 62, n: 3,
                   desc: 'Esqueletos piratas: pegan poco pero rapidísimo. Lo más barato para levantar muros.' },
    zombie:      { cost: 60, kind: 'hit',   dmg: 26, cd: 1.0, range: 66, n: 2,
                   desc: 'Programadores zombis. Lentos, pero cada mordisco duele.' },
    ghostmage:   { cost: 90, kind: 'shot',  dmg: 32, cd: 1.3, range: 125, shot: 'frost', slow: { f: 0.5, t: 1.2 },
                   desc: 'Rayos de escarcha desde lejos: cada impacto frena al enemigo.' },
    banshee:     { cost: 120, kind: 'shot',  dmg: 22, cd: 1.2, range: 95, shot: 'wave', splash: 36, pulse: { cd: 7, r: 95, stun: 1.2, text: '¡AAAAAH!', col: '230,220,255' },
                   desc: 'Sus ondas golpean en área y cada 7 s grita y aturde a todos los enemigos cercanos.' },
    skullknight: { cost: 100, kind: 'hit',   dmg: 44, cd: 1.2, range: 72, slow: { f: 0.5, t: 1.6 },
                   desc: 'Espada rúnica de hielo: golpes fuertes que dejan al enemigo a media velocidad.' },
    stitchbrute: { cost: 160, kind: 'stomp', dmg: 66, cd: 1.6, range: 80,
                   desc: 'Una mole cosida a trozos. Cada golpe revienta a todos los que tiene alrededor.' },
  },
  streamers: {
    twitchking:  { cost: 150, kind: 'hit',   dmg: 36, cd: 1.0, range: 80, leader: true, aura: { dmg: 0.3, r: 100 },
                   desc: 'Líder (solo uno). Pega fuerte y, mientras está en directo, las torres cercanas hacen un 30 % más de daño.' },
    subswarm:    { cost: 50, kind: 'hit',   dmg: 13, cd: 0.45, range: 64, n: 3,
                   desc: 'Tres suscriptores con dedo de espuma. Baratos, rápidos y muy entregados.' },
    hypebeast:   { cost: 75, kind: 'hit',   dmg: 22, cd: 0.5, range: 70,
                   desc: 'Hasta arriba de bebida energética: pega rapidísimo.' },
    viralbot:    { cost: 95, kind: 'shot',  dmg: 24, cd: 1.1, range: 120, shot: 'clip', stun: 0.4,
                   desc: 'Cámara voladora: cada clip que graba deja al enemigo aturdido un instante.' },
    snackmom:    { cost: 80, kind: 'aura',  dmg: 0,  cd: 1,   range: 95, aura: { speed: 0.3 },
                   desc: 'Reparte bocadillos: las torres que tiene alrededor atacan un 30 % más rápido.' },
    hypetrain:   { cost: 120, kind: 'hit',   dmg: 78, cd: 1.3, range: 75,
                   desc: 'El tren del hype: un golpe enorme a un solo enemigo. Ideal contra los grandes.' },
    banhammer:   { cost: 160, kind: 'stomp', dmg: 44, cd: 1.4, range: 76, stun: 0.3,
                   desc: 'El moderador: cada martillazo golpea a todos alrededor y los deja parados un momento.' },
  },
  heroes: {
    epicchampion:{ cost: 150, kind: 'hit',   dmg: 38, cd: 1.1, range: 82, leader: true, teamFight: { cd: 8, r: 110, mult: 1.5 },
                   desc: 'Líder (solo uno). Cada 8 s grita ¡Team Fight! y todas las torres cercanas dan a la vez un golpe extra con +50 % de daño.' },
    cupidarcher: { cost: 50, kind: 'shot',  dmg: 14, cd: 0.7, range: 125, shot: 'arrow',
                   desc: 'Un querubín con arco: flechas rápidas desde lejos. Barato y fiable.' },
    hoplite:     { cost: 65, kind: 'hit',   dmg: 15, cd: 0.5, range: 78, n: 3,
                   desc: 'Tres soldados con lanza larga: llegan más lejos que otras torres de cuerpo a cuerpo.' },
    shieldmaiden:{ cost: 80, kind: 'hit',   dmg: 26, cd: 1.1, range: 70, stun: 0.3,
                   desc: 'Golpea con el escudo: cada golpe deja al enemigo parado un instante.' },
    thundergod:  { cost: 120, kind: 'hit',   dmg: 32, cd: 1.5, range: 115, bolt: true, chain: { n: 2, r: 75, f: 0.7 },
                   desc: 'Su rayo salta del objetivo a otros 2 enemigos cercanos.' },
    medusa:      { cost: 120, kind: 'shot',  dmg: 22, cd: 1.2, range: 100, shot: 'venom', pulse: { cd: 8, r: 100, stun: 1.4, text: '¡MIRADA DE PIEDRA!', col: '200,215,190' },
                   desc: 'Escupe veneno y cada 8 s se baja las gafas de sol y petrifica a los enemigos cercanos.' },
    minotaur:    { cost: 160, kind: 'hit',   dmg: 62, cd: 1.4, range: 76, first: { mult: 2.2, stun: 0.8 },
                   desc: 'Embestida: su primer golpe a cada enemigo hace más del doble y lo aturde.' },
  },
  ciber: {
    cybermarine: { cost: 150, kind: 'shot',  dmg: 15, cd: 0.4, range: 115, shot: 'bullet', leader: true, volley: { cd: 9, n: 2, dmg: 65, shot: 'drone', text: '¡ORBITAL DROP!' },
                   desc: 'Líder (solo uno). Fusil rápido y cada 9 s le caen del cielo 2 drones que se estrellan contra los enemigos.' },
    nanobot:     { cost: 45, kind: 'hit',   dmg: 9, cd: 0.35, range: 62, n: 3,
                   desc: 'Robots diminutos que muerden sin parar. Lo más barato para levantar muros.' },
    cyberninja:  { cost: 80, kind: 'hit',   dmg: 26, cd: 0.75, range: 105,
                   desc: 'Se teletransporta para dar el golpe: cuerpo a cuerpo con mucho alcance.' },
    techdroid:   { cost: 80, kind: 'aura',  dmg: 0,  cd: 1,   range: 95, aura: { speed: 0.3 },
                   desc: 'Droide de soporte: las torres que tiene alrededor atacan un 30 % más rápido.' },
    hackerkid:   { cost: 100, kind: 'shot',  dmg: 16, cd: 1.0, range: 105, shot: 'code', hack: { cd: 8, r: 150, t: 2.5 },
                   desc: 'Cada 8 s hackea al enemigo más duro que tenga cerca y lo deja 2,5 s parado.' },
    neonsniper:  { cost: 130, kind: 'shot',  dmg: 92, cd: 2.4, range: 200, shot: 'snipe', pspeed: 900,
                   desc: 'Francotiradora: dispara despacio, pero desde lejísimos y con muchísimo daño.' },
    siegemech:   { cost: 160, kind: 'lob',   dmg: 52, cd: 2.0, range: 150, splash: 50, shot: 'shell',
                   desc: 'Mecha de asedio: cañonazos con daño en área desde muy lejos.' },
  },
  memes: {
    memelord:    { cost: 150, kind: 'shot',  dmg: 28, cd: 1.1, range: 105, shot: 'card', leader: true, viral: { cd: 7 },
                   desc: 'Líder (solo uno). Cada 7 s juega una carta al azar: bola de fuego, aturdir, CAOS o una jauría de perros.' },
    suchdog:     { cost: 50, kind: 'hit',   dmg: 16, cd: 0.5, range: 68, n: 2,
                   desc: 'Dos perros muy wow. Baratos y muerden rápido.' },
    gifblaster:  { cost: 70, kind: 'shot',  dmg: 10, cd: 0.3, range: 110, shot: 'gif',
                   desc: 'Dispara GIFs en bucle a toda velocidad. Poco daño por disparo, pero no para.' },
    synthcat:    { cost: 90, kind: 'lob',   dmg: 32, cd: 1.4, range: 115, splash: 40, shot: 'note',
                   desc: 'Un gato con teclado: sus notas explotan en área. Nadie sabe por qué.' },
    trollbot:    { cost: 100, kind: 'hit',   dmg: 16, cd: 1.0, range: 80, pulse: { cd: 5, r: 80, stun: 1.0, text: '¡U MAD?', col: '160,230,150' },
                   desc: 'Cada 5 s provoca a los enemigos cercanos, que se paran a discutir con él.' },
    stonks:      { cost: 120, kind: 'hit',   dmg: 22, cd: 1.0, range: 75, ramp: { step: 0.15, max: 10 },
                   desc: 'Cada golpe pega un 15 % más que el anterior (hasta +150 %) mientras tenga a quién pegar.' },
    chonkcat:    { cost: 160, kind: 'stomp', dmg: 36, cd: 1.4, range: 74, pulse: { cd: 6, r: 74, stun: 0.8, dmg: 45, text: '¡SE SIENTA!', col: '255,220,150' },
                   desc: 'Un gato enorme: golpea a todos alrededor y cada 6 s se sienta encima y los aturde.' },
  },
  gamer: {
    progamer:    { cost: 150, kind: 'hit',   dmg: 18, cd: 0.45, range: 80, leader: true, crit: { every: 4, mult: 3, stun: 0.6, text: '¡COMBO!' },
                   desc: 'Líder (solo uno). Ataca rapidísimo y cada 4.º golpe es un ¡COMBO!: triple de daño y aturde.' },
    noobs:       { cost: 45, kind: 'hit',   dmg: 10, cd: 0.5, range: 62, n: 3,
                   desc: 'Tres novatos con gorro de hélice. No saben jugar, pero son baratos y le ponen ganas.' },
    speedrunner: { cost: 75, kind: 'hit',   dmg: 21, cd: 0.4, range: 72,
                   desc: 'Nadie es más rápida: golpes sin parar.' },
    modder:      { cost: 80, kind: 'aura',  dmg: 0,  cd: 1,   range: 95, aura: { speed: 0.3 },
                   desc: 'Arregla el juego mejor que la empresa: las torres cercanas atacan un 30 % más rápido.' },
    coleccionista:{ cost: 110, kind: 'shot', dmg: 30, cd: 1.2, range: 120, shot: 'disc', chain: { n: 1, r: 80, f: 0.6 },
                   desc: 'Lanza sus juegos en disco: cada disco rebota a otro enemigo cercano.' },
    ragequitter: { cost: 110, kind: 'hit',   dmg: 28, cd: 1.0, range: 72, pulse: { cd: 9, r: 80, stun: 0, dmg: 110, text: '¡RAGE QUIT!', col: '255,90,90' },
                   desc: 'Cada 9 s se enfada, tira el mando y explota: 110 de daño a todos los que tiene cerca.' },
    recreativa:  { cost: 160, kind: 'stomp', dmg: 38, cd: 1.3, range: 76, volley: { cd: 8, n: 2, dmg: 45, shot: 'coin', text: '¡INSERT COIN!' },
                   desc: 'Una máquina arcade con piernas: golpea a todos alrededor y cada 8 s dispara 2 monedas.' },
  },
  olvidados: {
    vikingo:     { cost: 150, kind: 'hit',   dmg: 32, cd: 1.0, range: 80, leader: true, pulse: { cd: 8, r: 100, stun: 1.2, text: '¡MURO DE ESCUDOS!', col: '255,215,120' },
                   desc: 'Líder (solo uno). Cada 8 s levanta un muro de escudos que deja parados a los enemigos cercanos.' },
    swarmbug:    { cost: 45, kind: 'hit',   dmg: 8, cd: 0.3, range: 62, n: 3,
                   desc: 'Bichos de un juego que nunca salió. Baratísimos y con muchas ganas de morder.' },
    vikingsquad: { cost: 65, kind: 'hit',   dmg: 16, cd: 0.55, range: 70, n: 3,
                   desc: 'Tres vikingos con escudo y espada. Fiables en cualquier muro.' },
    retromarine: { cost: 85, kind: 'shot',  dmg: 11, cd: 0.32, range: 115, shot: 'bullet',
                   desc: 'Marine espacial de 1998: ráfagas rapidísimas desde lejos.' },
    ghostagent:  { cost: 130, kind: 'shot',  dmg: 84, cd: 2.4, range: 190, shot: 'snipe', pspeed: 900,
                   desc: 'Francotirador invisible: dispara despacio, desde muy lejos y con muchísimo daño.' },
    rockracer:   { cost: 110, kind: 'lob',   dmg: 42, cd: 1.4, range: 125, splash: 38, shot: 'missile',
                   desc: 'Un coche de carreras con lanzamisiles: daño en área.' },
    titanbeta:   { cost: 160, kind: 'stomp', dmg: 44, cd: 1.4, range: 78, fury: { f: 0.5, mult: 1.5 },
                   desc: 'Golpea a todos alrededor. Si tu base baja de la mitad de vida, se enfada y pega un 50 % más.' },
  },
  pop: {
    directora:   { cost: 150, kind: 'shot',  dmg: 26, cd: 1.1, range: 110, shot: 'wave', leader: true, action: { cd: 8, r: 110, t: 4, speed: 0.4 },
                   desc: 'Líder (solo uno). Cada 8 s grita ¡ACCIÓN! y las torres cercanas atacan un 40 % más rápido durante 4 s.' },
    extras:      { cost: 45, kind: 'hit',   dmg: 9, cd: 0.35, range: 62, n: 3,
                   desc: 'Extras con disfraz de cartón. Cobran poco: lo más barato para levantar muros.' },
    doble:       { cost: 80, kind: 'hit',   dmg: 26, cd: 0.75, range: 105,
                   desc: 'El doble de acción salta hasta el enemigo: cuerpo a cuerpo con mucho alcance.' },
    detective:   { cost: 95, kind: 'shot',  dmg: 20, cd: 1.1, range: 125, shot: 'bullet', mark: { t: 4, f: 0.25 },
                   desc: 'Encuentra el punto débil: cada disparo marca al enemigo 4 s y todas las torres le hacen un 25 % más de daño.' },
    heroe:       { cost: 100, kind: 'hit',   dmg: 32, cd: 0.9, range: 100,
                   desc: 'Superhéroe de película barata: vuela hasta el enemigo y pega fuerte.' },
    spoiler:     { cost: 120, kind: 'shot',  dmg: 20, cd: 1.1, range: 95, shot: 'paper', pulse: { cd: 7, r: 95, stun: 1.3, text: '¡SPOILER!', col: '255,240,180' },
                   desc: 'Tira periódicos y cada 7 s grita el final de la película: los enemigos cercanos se quedan en shock.' },
    kaiju:       { cost: 160, kind: 'stomp', dmg: 52, cd: 1.5, range: 82,
                   desc: 'Un monstruo de goma: cada pisotón golpea a todos los que tiene alrededor.' },
  },
};

// Pasiva de cada raza, adaptada a la defensa de torres (el nombre es el del original)
const PASSIVES = {
  animales:  { txt: 'Cada torre pega un 10 % más por cada torre aliada en las casillas de alrededor, hasta +50 %.' },
  nomuertos: { txt: 'Los no-muertos siempre vuelven: al vender una torre recuperas todo el CAOS, así que puedes rehacer el laberinto gratis.' },
  streamers: { per: 10, step: 0.05, max: 5, txt: 'Cada 10 bajas, todas tus torres atacan un 5 % más rápido (hasta +25 %).' },
  heroes:    { per: 12, step: 0.05, max: 5, txt: 'Cada 12 bajas subes de nivel: +5 % de daño a todas tus torres (hasta nivel 5).' },
  ciber:     { amt: 25, delay: 3, regen: 6, txt: 'Tu base lleva un escudo de plasma de 25 que se recarga si pasa 3 s sin recibir daño.' },
  memes:     { muts: { giant: { dmg: 1.25, scale: 1.18 }, turbo: { cd: 0.75 }, glass: { dmg: 1.6, range: 0.8 }, normal: {} },
               txt: 'Cada torre sale con una mutación al azar: gigante (+25 % de daño), turbo (ataca más rápido), de cristal (+60 % de daño, menos alcance) o normal.' },
  gamer:     { step: 0.05, max: 6, txt: 'Todas tus torres pegan un 5 % más por cada tipo distinto de torre que tengas en el campo (hasta +30 %).' },
  olvidados: { mult: 2, txt: 'Nadie se acuerda de ellos: el primer golpe de cada torre a cada enemigo hace el doble de daño.' },
  pop:       { chance: 0.3, mult: 0.5, txt: 'Toda buena película tiene secuela: 3 de cada 10 ataques se repiten enseguida con la mitad de daño.' },
};


;
// Fans of TD · Datos de los enemigos: los de cada oleada, sus rasgos, los mundos (en el orden de la historia del original) y la regla de los niveles
'use strict';

// Enemigos. hp y speed se toman de CFG.units; aquí va lo propio de la defensa de torres.
// gold: oro al tumbarlo · leak: daño que hace a tu base cada vez que la golpea · cost: lo que «pesa» en una oleada.
// Los de Microblizz van a mano; el resto (las unidades de cada raza corrompida y los bots de Phony) se calculan solos más abajo.
const FOES = {
  becario:    { gold: 7,  leak: 1, cost: 1 },
  starbot:    { gold: 10,  leak: 1, cost: 1.6 },
  soportebot: { gold: 12, leak: 1, cost: 2.4 },
  cajabotin:  { gold: 14, leak: 2, cost: 2.8, eject: 'becario', ejectN: 3 },
  fallen:     { gold: 28, leak: 4, cost: 5.5 },
  parchebot:  { gold: 30, leak: 3, cost: 6 },
  drone:      { name: 'Dron' },
  // Jefes: uno por mundo, en la última oleada del 4.º nivel. Usan el arte del original, más grande.
  // despido: deja sin atacar a la torre más cercana · summon: saca refuerzos a su lado
  survivalbot:  { gold: 200, leak: 20, art: 'fallen', name: 'SurvivalBot', hp: 6000, speed: 18, r: 30, scale: 1.65, boss: true, despido: { cd: 7, range: 170, t: 2.5, text: '¡DESPEDIDO!' } },
  b_necrolord:  { gold: 220, leak: 20, art: 'necrolord', name: 'NecroLord corrupto', hp: 5200, speed: 18, r: 30, scale: 1.6, boss: true, summon: { cd: 7, k: 'skeleton', n: 3, text: '¡ARRIBA, HUESOS!' } },
  b_twitchking: { gold: 240, leak: 20, art: 'twitchking', name: 'StreamKing corrupto', hp: 6400, speed: 20, r: 30, scale: 1.6, boss: true, despido: { cd: 6, range: 170, t: 2.5, text: '¡BANEADO!' }, summon: { cd: 10, k: 'subswarm', n: 3, text: '¡SUSCRIPTORES!' } },
  b_epicchampion: { gold: 260, leak: 20, art: 'epicchampion', name: 'EpicChampion corrupto', hp: 6200, speed: 18, r: 30, scale: 1.6, armor: 0.25, boss: true, despido: { cd: 6, range: 170, t: 3, text: '¡NERFEADO!' } },
  b_cybermarine: { gold: 280, leak: 20, art: 'cybermarine', name: 'CyberMarine corrupto', hp: 6200, speed: 18, r: 30, scale: 1.6, boss: true, summon: { cd: 8, k: 'drone', n: 2, text: '¡ORBITAL DROP!' }, despido: { cd: 9, range: 190, t: 3, text: '¡HACKEADA!' } },
  b_memelord:   { gold: 300, leak: 20, art: 'memelord', name: 'MemeLord corrupto', hp: 7000, speed: 19, r: 30, scale: 1.6, boss: true, summon: { cd: 8, k: 'suchdog', n: 2, text: '¡MUCH WOW!' }, despido: { cd: 7, range: 170, t: 2.5, text: '¡TROLEADA!' } },
  b_ceo:        { gold: 400, leak: 25, art: 'ceo', name: 'El CEO de Microblizz', hp: 9000, speed: 17, r: 30, scale: 1.5, boss: true, despido: { cd: 4.5, range: 190, t: 3, text: '¡DESPEDIDO!' }, summon: { cd: 9, k: 'becario', n: 4, text: '¡MÁS BECARIOS!' } },
  b_vikingo:    { gold: 320, leak: 20, art: 'vikingo', name: 'VikingoPerdido corrupto', hp: 6600, speed: 18, r: 30, scale: 1.6, armor: 0.35, boss: true, despido: { cd: 7, range: 170, t: 2.5, text: '¡OLVIDADA!' } },
  b_paystation: { gold: 340, leak: 20, art: 'y_base', name: 'PayStation sin lector', hp: 8500, speed: 16, r: 34, scale: 0.55, top: 90, boss: true, summon: { cd: 7, k: 'descargabot', n: 3, text: '¡DESCARGANDO!' } },
  b_progamer:   { gold: 360, leak: 20, art: 'progamer', name: 'ProGamer corrupto', hp: 6400, speed: 26, r: 30, scale: 1.6, boss: true, despido: { cd: 5, range: 170, t: 2, text: '¡COMBO!' } },
  b_directora:  { gold: 380, leak: 20, art: 'directora', name: 'LaDirectora corrupta', hp: 6800, speed: 18, r: 30, scale: 1.6, boss: true, summon: { cd: 7, k: 'extras', n: 4, text: '¡ACCIÓN!' }, despido: { cd: 9, range: 170, t: 2.5, text: '¡CORTEN!' } },
  b_presi:      { gold: 500, leak: 25, art: 'presi', name: 'El Presidente de Phony', hp: 10000, speed: 17, r: 30, scale: 1.5, boss: true, despido: { cd: 4.5, range: 190, t: 3, text: '¡COBRADA!' }, summon: { cd: 8, k: 'descargabot', n: 4, text: '¡SUSCRIPCIÓN!' } },
};
// el resto de unidades del original también pueden ser enemigos: su peso sale de la vida que tienen y de lo que corren
for (const k in CFG.units) {
  const U = CFG.units[k], F = FOES[k] || (FOES[k] = {}); if (F.cost != null) continue;
  F.cost = Math.max(0.7, Math.round((U.hp / (1 - (U.armor || 0)) / 150 * Math.max(1, U.speed / 45) + (U.healer ? 1 : 0) + (U.eject ? 0.6 : 0)) * 10) / 10);   // los rápidos pesan más
  F.gold = Math.round(4 + F.cost * 4.3); F.leak = F.cost < 2 ? 1 : F.cost < 3.5 ? 2 : F.cost < 5 ? 3 : 4;
  if (U.eject) { F.eject = U.eject; F.ejectN = U.ejectN; }
}
const foeHp = k => FOES[k].hp || CFG.units[k].hp * TD.foeHp;
const foeSpeed = k => FOES[k].speed || CFG.units[k].speed;
const foeName = k => FOES[k].name || cardDef(k).name;

// Lo que tiene de especial cada ejército enemigo (la pasiva de su raza, vuelta contra ti)
const ETRAITS = {
  animales:   { txt: 'Sin trucos: solo muerden.' },   // solo salen como enemigos en el modo VS
  microblizz: { txt: 'Robots de oficina. Sin trucos… salvo los del jefe.' },
  nomuertos:  { hpFrac: 0.6, delay: 1.1, txt: 'RENACER: cada enemigo se levanta una vez con el 60 % de su vida.' },
  streamers:  { speed: 1.2, txt: 'HYPE: todos corren un 20 % más.' },
  heroes:     { growth: 0.03, txt: 'EXPERIENCIA: se hacen más duros con cada oleada.' },
  ciber:      { frac: 0.25, delay: 3, regen: 0.5, txt: 'ESCUDOS: llevan un escudo del 25 % que se recarga si pasan 3 s sin recibir daño.' },
  memes:      { txt: 'RNG: cada enemigo sale con una mutación al azar (gigante, turbo, de cristal o normal).' },
  olvidados:  { fog: 2, txt: 'NOSTALGIA: tus torres tardan 2 s en acordarse de cada enemigo antes de dispararle.' },
  gamer:      { txt: 'COMUNIDAD: juntos son más fuertes, todos tienen mucha más vida.' },
  pop:        { chance: 0.3, hp: 0.5, scale: 0.82, txt: 'SECUELA: 3 de cada 10 enemigos vuelven en versión «2», con la mitad de vida.' },
  phony:      { steal: 2, txt: 'SUSCRIPCIÓN: cada golpe a tu base te quita además 2 de CAOS.' },
};

// Los 12 mundos de la historia del original, con sus niveles y su jefe (el 4.º nivel de cada mundo).
const WORLDS_TD = [
  { name: 'Oficinas de Microblizz', efac: 'microblizz', boss: 'survivalbot', story: 'Microblizz, una empresa millonaria, ha comprado el estudio que hacía tus juegos favoritos. Lo primero: despedir a la gente y poner robots.',
    levels: ['La compra', 'Cartas de despido', 'Cierre del estudio', 'SurvivalBot'] },
  { name: 'Cementerio de juegos', efac: 'nomuertos', boss: 'b_necrolord', story: 'Aquí entierra Microblizz los juegos que cierra. Los No-Muertos trabajan para ellos… sin cobrar.',
    levels: ['Tumbas sin nombre', 'Fosa de las horas extra', 'Mausoleo de juegos cerrados', 'NecroLord corrupto'] },
  { name: 'Plató Abandonado', efac: 'streamers', boss: 'b_twitchking', story: 'Un plató vacío. Microblizz compró el canal, echó al público y ahora solo pone anuncios.',
    levels: ['Directo sin audio', 'Caída del chat', 'Oleada de baneos', 'StreamKing corrupto'] },
  { name: 'Olimpo Abandonado', efac: 'heroes', boss: 'b_epicchampion', story: 'Desde que Microblizz compró a los dioses, nadie arregla su juego. Están de muy mal humor.',
    levels: ['Templo en obras', 'Laberinto de quejas', 'Monte olvidado', 'EpicChampion corrupto'] },
  { name: 'Sector Neón', efac: 'ciber', boss: 'b_cybermarine', story: 'Una ciudad de neón que Microblizz compró entera. Ahora todo es de pago, hasta las farolas.',
    levels: ['Callejón de neón', 'Red de drones', 'Servidor central', 'CyberMarine corrupto'] },
  { name: 'El Foro Infinito', efac: 'memes', boss: 'b_memelord', story: 'El foro de los fans. Microblizz lo compró, borró las quejas y lo llenó de anuncios.',
    levels: ['Hilo infinito', 'Borrado de quejas', 'Lluvia de anuncios', 'MemeLord corrupto'] },
  { name: 'Torre de Microblizz', efac: 'microblizz', boss: 'b_ceo', story: 'La sede de la empresa. En el último piso, el CEO cuenta sus millones mientras decide qué juego cerrar.',
    levels: ['Recepción', 'Planta de las cajas de botín', 'Despacho de los despidos', 'El CEO de Microblizz'] },
  { name: 'El Sótano de Microblizz', efac: 'olvidados', boss: 'b_vikingo', story: 'Con el CEO despedido, encuentras una puerta al sótano. Ahí guardaba Microblizz los juegos que canceló antes de que salieran. Llevan años a oscuras… y están muy enfadados.',
    levels: ['Cajas sin abrir', 'Proyectos en pausa', 'La sala de los cancelados', 'VikingoPerdido corrupto'] },
  { name: 'Tiendas sin discos', efac: 'phony', boss: 'b_paystation', story: 'Phony ha quitado el lector de discos de su consola, la PayStation. Ahora todo es digital, todo es de alquiler… y lo que compras te lo pueden borrar.',
    levels: ['La última tienda', 'Estanterías vacías', 'Devoluciones imposibles', 'PayStation sin lector'] },
  { name: 'La LAN Party', efac: 'gamer', boss: 'b_progamer', story: 'Phony ha comprado los servidores de la comunidad: ahora para jugar online hay que pagar, y los gamers ya no juegan por diversión.',
    levels: ['Mesas sin cables', 'Torneo de pago', 'Servidores cerrados', 'ProGamer corrupto'] },
  { name: 'Estudios Phony', efac: 'pop', boss: 'b_directora', story: 'En los estudios de Phony solo se ruedan secuelas, remakes y anuncios de la PayStation. Los de Cultura Pop están hartos de repetir la misma película.',
    levels: ['Rodaje del remake', 'La secuela de la secuela', 'Pase de prensa', 'LaDirectora corrupta'] },
  { name: 'Sede de Phony', efac: 'phony', boss: 'b_presi', story: 'En el último piso, el Presidente sube otra vez la suscripción mientras los fans protestan en la puerta. Es hora de recuperar los discos.',
    levels: ['Atención al cliente', 'Departamento de precios', 'Sala de licencias', 'El Presidente de Phony'] },
];
// Cada nivel sale de una regla: más oleadas, más tipos de enemigo y un poco más de vida según avanzas.
// deck: las 6 unidades del ejército enemigo, de la más floja a la más dura (en las primeras oleadas solo salen las flojas).
// gold: oro con el que empiezas (algo más en cada mundo) · hp: vida de los enemigos al empezar · growth: cuánto crece esa vida en cada oleada · bud: cuántos enemigos trae cada oleada
const LEVEL_RULE = { waves: [8, 10, 12, 12], kinds: [3, 4, 6, 6], hpWorld: 0.04, hpLevel: 0.05, growth: TD.hpGrowth, growthWorld: 0.02, budWorld: 0.04, budLevel: 0.05, goldWorld: 25 };
WORLDS_TD.forEach((w, wi) => {
  const R = LEVEL_RULE, units = FACTIONS[w.efac].units.slice().sort((a, b) => FOES[a].cost - FOES[b].cost), bal = FAC_BAL[w.efac] ? Math.min(1.15, Math.sqrt(FAC_BAL[w.efac].hp)) : 1;
  w.levels = w.levels.map((name, li) => ({ name, id: `${wi + 1}-${li + 1}`, wi, li, efac: w.efac,
    waves: R.waves[li] + (wi > 0 && li < 2 ? 2 : 0), hp: Math.round((1 + wi * R.hpWorld + li * R.hpLevel) * bal * 100) / 100,
    gold: TD.startGold + wi * R.goldWorld, growth: R.growth + wi * R.growthWorld + (ETRAITS[w.efac].growth || 0), bud: 1 + wi * R.budWorld + li * R.budLevel,
    deck: units.slice(0, wi === 0 && li === 0 ? 2 : R.kinds[li]), boss: li === 3 ? w.boss : null }));
});

// Campo: una explanada de tierra tan ancha como la pantalla, dividida en casillas. Los enemigos salen de la sede de Microblizz
// (arriba) y buscan siempre el camino más corto hasta La Madriguera (abajo). Cada torre ocupa una casilla: con ellas formas
// el laberinto, pero nunca se puede cerrar el paso del todo.
const GRID = { cols: 15, rows: 15, cell: 36, x0: 0, y0: 180, gate: 1 };   // gate: casillas a cada lado del centro que forman la entrada y la salida
const TOWER_R = 17;        // radio de la peana de una torre

;
// Fans of TD · El catálogo de este juego: qué habilidades y objetos de la serie reparte, qué hacen aquí (AJUSTES.fx, en js/ajustes.js),
// lo que suma una carta con lo que lleva (cardMods) y cómo es su partida guardada. Lo común está en core/js/sistema/progreso.js.
'use strict';
const STATS = AJUSTES.stats;   // qué puede mejorar cada faceta de una carta en este juego
// Gashapón de habilidades: una por carta
const ABILITIES = catalogo('ab', Object.fromEntries(['cafeina', 'piel', 'punos', 'reflejos', 'speedrun', 'plasma', 'sigilo', 'escarcha', 'vampiro', 'hitbox', 'microtrans', 'cadena', 'renacer', 'grito', 'iman', 'clon', 'furia', 'gigante'].map(id => [id, id === 'iman' ? { rar: 'epic' } : {}])));   // aquí el Imán de CAOS es épico
// Gashapón de equipamiento: arma, cabeza y accesorio.
const ITEMS = catalogo('eq', Object.fromEntries(['espada_carton', 'mando_cable', 'raton_dpi', 'baguette', 'teclado_rgb', 'lanzaconfeti', 'banhammer_oro', 'cuernos', 'gorra_reves', 'corona_carton', 'casco_vr', 'gorro_aluminio', 'orejas_gato', 'auriculares', 'taza', 'pase_caducado', 'almohada', 'disco_fisico', 'silla_gamer', 'alfombrilla', 'boton_pausa', 'zanahoria_oro', 'corona_huesos', 'microfono_oro', 'yelmo_olimpo', 'nucleo_plasma', 'gafas_pixel', 'raton_campeon', 'cartucho_dorado', 'claqueta_oro', 'diploma', 'corbata_ceo'].map(id => [id, {}])));
// Los efectos vienen de los ajustes del juego. fx: [faceta, qué mejora, valor central]; un valor negativo es una pega y no cambia con la calidad.
// De cada «fx» salen lo que el original guardaba a mano: st (los valores centrales que cambian con la calidad) y desc (el texto con {0}, {1}…)
const SIDES = Object.keys(AJUSTES.facetas);
for (const DB of [ABILITIES, ITEMS]) for (const id in DB) {
  const D = DB[id], by = {}; D.fx = AJUSTES.fx[id] || []; D.st = []; D.fi = [];
  D.fx.forEach(([side, st, c]) => {
    const [txt, , signed] = STATS[side][st], fixed = c <= 0;
    if (!fixed) { D.fi.push(D.st.length); D.st.push(c); } else D.fi.push(-1);
    (by[side] = by[side] || []).push((signed ? (c < 0 ? '−' : '+') : '') + txt.replace('{v}', fixed ? String(Math.abs(c)) : '{' + (D.st.length - 1) + '}'));
  });
  D.side = SIDES.filter(s => by[s]).join('');   // qué facetas mejora
  // el texto: todo seguido, como en el Rumble; o, si el juego quiere enseñar sus facetas (AJUSTES.verFacetas), cada una con su etiqueta
  const junta = l => (l.length > 2 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l.join(' y ')), todo = junta([].concat(...SIDES.filter(s => by[s]).map(s => by[s])));
  D.desc = !D.side ? 'No hace nada en este juego.' : !AJUSTES.verFacetas ? todo.charAt(0).toUpperCase() + todo.slice(1) + '.'
    : SIDES.filter(s => by[s]).map(s => `<i class="${AJUSTES.facetas[s].cls}">${AJUSTES.facetas[s].nombre}</i> ${by[s].join(' y ')}.`).join(' ');
}
// para los textos de los menús: «· TORRE», «mejora la TORRE»…
const sideTag = D => (!AJUSTES.verFacetas ? '' : D.side.length === 1 ? '· ' + AJUSTES.facetas[D.side].nombre : D.side ? '· LAS DOS' : '');
const sideText = D => (!AJUSTES.verFacetas ? '' : D.side.length === 1 ? 'mejora ' + AJUSTES.facetas[D.side].con : D.side ? 'mejora las dos facetas' : 'no hace nada en este juego');

/* ---------- guardado (misma forma que el del original) ---------- */
function metaDefaults(s) {
  const d = { gold: ECON.start.gold, gems: ECON.start.gems, units: {}, inv: [], invSeq: 0, abEquip: {}, equip: {}, pity: {}, giftDay: '', idle: null, seenVer: '', tickets: 0,
    stats: {}, achC: {}, achR: {}, pass: { xp: 0, prem: false, free: [], paid: [] }, login: { last: '', day: 0, best: 0 } };   // retos (core/js/retos.js)
  for (const k in d) if (s[k] == null) s[k] = d[k];
  // partidas guardadas con la primera versión del progreso: nivel por carta, un solo número de calidad y todo el equipo junto
  if (s.cards) { for (const k in s.cards) s.units[k] = { lvl: s.cards[k].lvl || 1, xp: 0 }; delete s.cards; }
  for (const it of s.inv) { if (!it.u) { it.u = 'i' + it.n; delete it.n; } if (!Array.isArray(it.q)) it.q = defOfSafe(it) ? defOfSafe(it).st.map(() => it.q) : [it.q]; }
  if (s.gear) { for (const k in s.gear) for (const sl in s.gear[k]) { const u = 'i' + s.gear[k][sl]; if (sl === 'ab') s.abEquip[k] = u; else (s.equip[k] = s.equip[k] || {})[sl] = u; } delete s.gear; }
  if (s.seq) { s.invSeq = Math.max(s.invSeq, s.seq); delete s.seq; }
  s.inv = s.inv.filter(it => defOfSafe(it));
  // los objetos (arma, cabeza y accesorio) solo los lleva el líder: lo que tuviera puesto otra carta vuelve al inventario
  // y se guardan por facción, como en el Rumble (antes, por la carta del líder)
  for (const k of Object.keys(s.equip)) { if (FACTIONS[k]) continue; const f = isLeader(k) && FACTION_ORDER.find(x => FACTIONS[x].leader === k); if (f && !s.equip[f]) s.equip[f] = s.equip[k]; delete s.equip[k]; }
  return s;
}
const defOfSafe = it => (it.k === 'ab' ? ABILITIES : ITEMS)[it.id];
const facOfCard = k => FACTION_ORDER.find(f => FACTIONS[f].leader === k || FACTIONS[f].units.includes(k));

/* ---------- lo que lleva una carta, sumado y listo para el motor ---------- */
const noSides = () => Object.fromEntries(SIDES.map(s => [s, {}]));
const NOMODS = Object.assign({ lvl: 1, lvlMul: 1, n: 0 }, noSides());
function cardMods(k) {
  const lvl = (SAVE.units[k] && SAVE.units[k].lvl) || 1, M = Object.assign({ lvl, lvlMul: 1 + ECON.lvlStep * (lvl - 1), n: 0 }, noSides()), E = (isLeader(k) && SAVE.equip[facOfCard(k)]) || {};
  for (const it of [invGet(SAVE.abEquip[k]), ...Object.keys(SLOTS).map(sl => invGet(E[sl]))]) {
    if (!it) continue; const D = defOf(it), V = valsOf(it); M.n++;
    D.fx.forEach(([side, st, c], i) => { const v = D.fi[i] < 0 ? c : V[D.fi[i]]; M[side][st] = (M[side][st] || 0) + (st === 'cc' ? 1 : STATS[side][st][1] ? v / 100 : v); });
  }
  return M;
}
/* ---------- experiencia y recompensas de las partidas (cuánto se da lo decide cada juego) ---------- */
function xpGrant(win) { const X = G.xpPlay || {}; let n = 0; for (const k in X) { const g = Math.round(X[k] * (win ? ECON.winXpMult : 1)); uSave(k).xp += g; n += g; } G.xpPlay = {}; return n; }
function give(gold, gems, xp, evento) { ECO.ganar('recompensa', { gold, gems }, evento); saveGame(); return `<span class="rw-chip ol">${COIN_SVG}+${fmt(gold)}</span>${gems ? `<span class="rw-chip ol">${GEM_SVG}+${fmt(gems)}</span>` : ''}${xp ? `<div class="rw-xp">Experiencia: +${fmt(xp)} para las cartas que has usado</div>` : ''}`; }

/* ---------- la partida guardada de este juego ---------- */
function newSave() { return metaDefaults({ v: 1, stars: {}, muted: false }); }
const migrateSave = s => metaDefaults(s);
SAVE = loadSave();

;
// Fans of TD · Cómo usa este juego el progreso común (core/js/meta.js): qué hace con lo que lleva una carta cuando es torre y cuando es unidad,
// cuánta experiencia y qué recompensas da, y cuánto vale un líder haciendo horas extra.
'use strict';
const isUnlocked = () => true;   // aquí todas las razas están disponibles desde el principio
// lo que lleva la carta se aplica a cada unidad tuya que sale en el campo rival. El daño (que también sube a la torre) aquí es daño a la base
function unitGear(f) {
  const M = cardMods(f.k), U = Object.assign({}, M.U, { leak: (M.U.leak || 0) + (M.T.dmg || 0) }); f.U = U;
  f.hp = f.maxHp = Math.max(1, Math.round(f.maxHp * M.lvlMul * Math.max(0.2, 1 + (U.hp || 0))));
  f.speed *= Math.max(0.3, 1 + (U.speed || 0)); f.armor = 1 - (1 - f.armor) * (1 - (U.armor || 0));
  if (U.shield) { f.shMax += Math.round(f.maxHp * U.shield); f.sh = f.shMax; }
  f.fog += U.fog || 0; f.rushT = U.rush || 0; f.cc = !!U.cc; if (U.leak > 0.2) f.sc *= 1.2;
}
// los números que enseña la colección (como effStats del original): vida de la unidad, daño de la torre y qué le suma lo que lleva
function effStats(k) {
  const M = cardMods(k), fac = facOfCard(k), D = TOWERS[fac][k], U = CFG.units[k], b = [], pc = v => (v > 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + ' %';
  if (M.T.dmg) b.push(pc(M.T.dmg) + ' de daño'); if (M.T.range) b.push(pc(M.T.range) + ' de alcance'); if (M.T.spd) b.push(pc(M.T.spd) + ' de velocidad de ataque');
  if (M.U.hp) b.push(pc(M.U.hp) + ' de vida'); if (M.U.speed) b.push(pc(M.U.speed) + ' de velocidad');
  const extra = Object.keys(M.T).filter(s => !['dmg', 'range', 'spd'].includes(s)).length + Object.keys(M.U).filter(s => !['hp', 'speed'].includes(s)).length; if (extra) b.push(extra > 1 ? `${extra} efectos más` : '1 efecto más');
  return { M, hp: U.hp * M.lvlMul * Math.max(0.2, 1 + (M.U.hp || 0)), dmg: D.dmg * M.lvlMul * (1 + (M.T.dmg || 0)), range: D.range * (1 + (M.T.range || 0)), aura: D.kind === 'aura', boosts: b };
}
// la línea de números de una carta en la colección
const cardStats = (k, es) => `Vida ${Math.round(es.hp)} · ${es.aura ? 'Apoyo' : 'Daño ' + Math.round(es.dmg)} · Alcance ${Math.round(es.range)}`;

const cardDesc = k => TOWERS[facOfCard(k)][k].desc;
const passiveText = fac => PASSIVES[fac].txt;

/* ---------- experiencia y recompensas ---------- */
// cada torre que pones y cada unidad que envías da experiencia a su carta; se cobra al acabar la partida
function xpPlay(k) { if (G.vs && G.vsCur === 'ai') return; const X = G.xpPlay || (G.xpPlay = {}); X[k] = Math.min(ECON.xpCap, (X[k] || 0) + ECON.xpPerPlay); }
function campReward(L, win, st, first, first3) {   // el servidor vuelve a calcularlo con el evento (tipo 'camp')
  const C = ECON.camp; let gold = 0, gems = 0;
  if (!win) gold = C.lose; else if (first) { const r = L.boss ? C.boss : C.first; gold = r[0]; gems = r[1]; } else gold = C.replay;
  if (win && first3) { gold += C.stars3[0]; gems += C.stars3[1]; }
  return give(gold, gems, xpGrant(win), { tipo: 'camp', nivel: L.id, dif: 'n', estrellas: st, victoria: win, jefe: !!L.boss });
}
const vsReward = (win, diff) => give(win ? ECON.vs[diff] : ECON.vs.lose, 0, xpGrant(win), { tipo: 'otro', victoria: win });

/* ---------- horas extra ---------- */
// poder del líder: 100 = nivel 1 sin nada. Sube con el nivel y con lo que lleve que le sirva como unidad (el daño cuenta).
function idlePower(fac) {
  const M = cardMods(FACTIONS[fac].leader), U = Object.assign({}, M.U, { leak: (M.U.leak || 0) + (M.T.dmg || 0) });
  const tough = (1 + (U.hp || 0)) * (1 + (U.shield || 0)) / (1 - Math.min(0.6, (U.armor || 0) + (U.dodge || 0))) * (1 + (U.revive || 0) + 2 * (U.clon || 0)) * (1 + 5 * (U.regen || 0));
  const punch = (1 + (U.leak || 0)) * (1 + (U.speed || 0) + 0.1 * (U.rush || 0)) * (1 + (U.steal || 0) * 0.5) * (1 + 0.04 * (U.fog || 0) + 0.04 * (U.pause || 0) + 0.01 * (U.caos || 0) + (U.cc ? 0.1 : 0));
  return Math.max(1, M.lvlMul * Math.sqrt(Math.max(0.2, tough) * Math.max(0.2, punch)) + 0.05 * M.n);
}

;
// Fans of TD · Sonido de este juego: sus efectos, el silencio, los volúmenes y qué canción toca en cada momento.
// El altavoz, los efectos de los menús y el motor de música son comunes: core/js/sistema/sonido.js.
'use strict';
const sonidoApagado = () => !!SAVE.muted;
const volGeneral = () => (SAVE.muted ? 0 : SAVE.vol == null ? 1 : SAVE.vol);
const volMusica = () => 0.3 * (SAVE.mus == null ? 0.5 : SAVE.mus);
M.shepard = true;   // aquí las partidas son largas: la canción no vuelve a empezar, sigue subiendo de tono

// efectos de la partida: [nota inicial, nota final, duración, forma de onda, volumen]
const SFX_TD = { shot: [880, 660, 0.05, 'square', 0.03], hit: [300, 160, 0.07, 'square', 0.05], crit: [520, 900, 0.12, 'sawtooth', 0.06], lob: [300, 520, 0.12, 'triangle', 0.05], boom: [140, 40, 0.3, 'sawtooth', 0.09],
  stomp: [90, 40, 0.22, 'square', 0.08], pop: [600, 900, 0.06, 'triangle', 0.04], coin: [990, 1320, 0.12, 'square', 0.05], place: [220, 440, 0.12, 'triangle', 0.08], up: [440, 880, 0.25, 'triangle', 0.08],
  leak: [220, 110, 0.35, 'sawtooth', 0.09], horn: [196, 262, 0.45, 'sawtooth', 0.07], jump: [300, 1000, 0.3, 'triangle', 0.07], zap: [1200, 300, 0.12, 'sawtooth', 0.05], womp: [200, 80, 0.4, 'square', 0.08], boss: [110, 70, 0.8, 'sawtooth', 0.1], win: [523, 1046, 0.6, 'triangle', 0.1] };
function sfx(k) {
  if (!AC || sonidoApagado() || sfxSilent()) return;   // sfxSilent: en VS solo suena el campo que estás mirando
  const s = SFX_TD[k]; if (s) tone(s[0], s[1], s[2], s[3], s[4]);
}

// decide qué suena según lo que pasa en el juego
function musicUpdate() {
  if (!AC || !M.bus) return;
  const s = G.screen, L = G.level, lastWave = s === 'play' && !G.vs && L && G.wave >= G.waves && G.inWave;
  let want = SAVE.menuMus && TRACKS[SAVE.menuMus] ? SAVE.menuMus : 'menu';   // la del menú la eliges en Opciones
  if (s === 'play') want = G.over ? M.want : lastWave && L.boss ? (TRACKS['boss' + L.wi] ? 'boss' + L.wi : 'boss') : TRACKS[G.fac] ? G.fac : 'menu';   // tu raza; el jefe del mundo cuando sale
  else if (s === 'result') want = document.querySelector('#end-title').classList.contains('win') ? 'win' : 'lose';
  if (want !== M.want) { M.want = want; musicSet(want); }
  M.tmT = lastWave ? 1.18 : 1;                                // la última oleada va más rápida
  const duck = s === 'play' && G.paused;                      // en pausa suena apagada
  if (duck !== M.duck) { M.duck = duck; M.lp.frequency.setTargetAtTime(duck ? 600 : 18000, AC.currentTime, 0.08); }
}
setInterval(() => { try { musicUpdate(); } catch (e) { /* la música nunca debe parar el juego */ } }, 40);

;
// Fans of TD · RETOS de este juego: sus misiones, sus logros y lo que enseña su perfil.
// El sistema (cómo se cuentan, se cobran y se pintan) es común y está en core/js/retos.js; aquí solo van los datos y
// los avisos de lo que pasa en la partida. Para añadir una misión o un logro basta con escribirlo aquí.
'use strict';
/* ---------- lo que pasa en una partida ----------
   Durante la partida solo se apunta (cuenta); al acabar se pasa todo de una vez a misiones y logros (cierraRetos).
   Nombres de lo que se cuenta: torre (torre colocada), play_<carta>, leader (líder colocado), kill, ekf_<facción enemiga>,
   mejora, fusion, envio (unidad enviada en VS), caos (CAOS gastado), wave (oleadas superadas). */
function cuenta(ev, n) { if (G.vs && G.vsCur === 'ai') return; const R = G.rt || (G.rt = {}); R[ev] = (R[ev] || 0) + (n == null ? 1 : n); }
// win: si has ganado · o: { vs, jefe, estrellas (nuevas), vida, camino }
function cierraRetos(win, o) {
  const R = G.rt || {}, fac = G.fac; G.rt = {};
  for (const ev in R) missionEvent(ev, R[ev]);
  missionEvent('play', 1); missionEvent(o.vs ? 'vs' : 'camp', 1);
  const h = new Date().getHours(); if (h < 5) stat('night', 1);
  if ((R.kill || 0) >= 500) stat('massacre', 1);
  if ((R.caos || 0) >= 6000) stat('bigspend', 1);
  if ((o.camino || 0) >= 60) stat('laberinto', 1);
  if (!win) { stat('lose', 1); SAVE.stats.streak = 0; return; }
  missionEvent('win', 1); missionEvent('facwin', 1, fac); stat('fwin_' + fac, 1);
  if (o.vs) missionEvent('vswin', 1);
  if (o.jefe) missionEvent('bosskill', 1);
  if (o.estrellas) missionEvent('star', o.estrellas);
  if (o.vida >= TD.baseHp) missionEvent('flawless', 1);
  if (o.vida < TD.baseHp * 0.15) stat('closecall', 1);
  SAVE.stats.streak = (SAVE.stats.streak || 0) + 1; SAVE.stats.bestStreak = Math.max(SAVE.stats.bestStreak || 0, SAVE.stats.streak);
}
const estrellasMundo = wi => WORLDS_TD[wi].levels.reduce((a, l) => a + starsOf(l.id), 0);
const estrellasTotal = () => WORLDS_TD.reduce((a, w, wi) => a + estrellasMundo(wi), 0);

const RETOS = {
  /* ---------- misiones diarias: cada día salen 4 de esta lista ---------- */
  diarias: [
    { id: 'win2', txt: 'Gana 2 partidas', goal: 2, ev: 'win' },
    { id: 'play3', txt: 'Juega 3 partidas', goal: 3, ev: 'play' },
    { id: 'torres25', txt: 'Coloca 25 torres', goal: 25, ev: 'torre' },
    { id: 'kills300', txt: 'Derrota a 300 enemigos', goal: 300, ev: 'kill' },
    { id: 'olas20', txt: 'Supera 20 oleadas', goal: 20, ev: 'wave' },
    { id: 'stars3', txt: 'Consigue 3 estrellas en la campaña', goal: 3, ev: 'star' },
    { id: 'vs1', txt: 'Juega una partida del modo VS', goal: 1, ev: 'vs' },
    { id: 'envio10', txt: 'Envía 10 unidades en el modo VS', goal: 10, ev: 'envio' },
    { id: 'pull1', txt: 'Gira una vez el gashapón', goal: 1, ev: 'pull' },
    { id: 'lvl1', txt: 'Sube de nivel una carta', goal: 1, ev: 'lvlup' },
    { id: 'leader3', txt: 'Coloca a tu líder 3 veces', goal: 3, ev: 'leader' },
    { id: 'flawless', txt: 'Gana sin que toquen tu base', goal: 1, ev: 'flawless' },
    { id: 'camp2', txt: 'Juega 2 partidas de la campaña', goal: 2, ev: 'camp' },
    { id: 'caos3000', txt: 'Gasta 3.000 de CAOS', goal: 3000, ev: 'caos' },
    { id: 'fusion2', txt: 'Fusiona 2 torres', goal: 2, ev: 'fusion' },
    { id: 'mejora5', txt: 'Mejora 5 torres', goal: 5, ev: 'mejora' },
    { id: 'facwin', txt: 'Gana una partida con {F}', goal: 1, ev: 'facwin' },
    { id: 'gift', txt: 'Recoge el regalo diario de la tienda', goal: 1, ev: 'gift' },
  ],
  /* ---------- misiones semanales: cada lunes salen 4 de esta lista ---------- */
  semanales: [
    { id: 'wwin', txt: 'Gana 15 partidas', goal: 15, ev: 'win' },
    { id: 'wkill', txt: 'Derrota a 3.000 enemigos', goal: 3000, ev: 'kill' },
    { id: 'wtorre', txt: 'Coloca 250 torres', goal: 250, ev: 'torre' },
    { id: 'wola', txt: 'Supera 150 oleadas', goal: 150, ev: 'wave' },
    { id: 'wstar', txt: 'Consigue 12 estrellas en la campaña', goal: 12, ev: 'star' },
    { id: 'wvs', txt: 'Gana 3 partidas del modo VS', goal: 3, ev: 'vswin' },
    { id: 'wfus', txt: 'Fusiona 15 torres', goal: 15, ev: 'fusion' },
    { id: 'wlvl', txt: 'Sube 5 niveles a tus cartas', goal: 5, ev: 'lvlup' },
    { id: 'wpull', txt: 'Gira 5 veces el gashapón', goal: 5, ev: 'pull' },
    { id: 'wdaily', txt: 'Completa 12 misiones diarias', goal: 12, ev: 'dailydone' },
    { id: 'wflaw', txt: 'Gana 5 partidas sin que toquen tu base', goal: 5, ev: 'flawless' },
  ],

  /* ---------- perfil: la línea de debajo del nombre y las casillas de números ---------- */
  perfil() {
    const S = SAVE.stats, st = estrellasTotal(), max = WORLDS_TD.length * 12, vw = S.vswin || 0, vl = (S.vs || 0) - vw;
    return { sub: `Campaña: ${st} ★ · Pase nivel ${passLevel()}`, celdas: [
      ['CAMPAÑA', `${st} / ${max} ★`, 'estrellas'],
      ['MODO VS', `${vw} - ${Math.max(0, vl)}`, 'ganadas - perdidas'],
      ['TORRES', fmt(S.torre || 0), 'colocadas'],
      ['ENEMIGOS', fmt(S.kill || 0), 'despedidos'], celdaLogros(), celdaRacha()] };
  },

  /* ---------- logros: fam(id, categoría, de dónde sale, metas, gemas, nombre, texto, broma, pista si es secreto) ---------- */
  logros(fam, veces) {
    const facLvl = f => [FACTIONS[f].leader, ...FACTIONS[f].units].reduce((a, k) => a + uSave(k).lvl, 0);
    const gearN = f => { const k = FACTIONS[f].leader, E = SAVE.equip[f] || {}; let n = invGet(SAVE.abEquip[k]) ? 1 : 0; for (const sl in SLOTS) if (invGet(E[sl])) n++; return n; };
    const ownCount = k => new Set(SAVE.inv.filter(it => it.k === k).map(it => it.id)).size;
    // -- Batallas
    fam('win', 'b', 'win', [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500], [20, 10, 15, 25, 100, 60, 70, 90, 120, 200],
      ['Primera victoria', 'Cogiendo carrerilla', 'Diez de diez', 'Veterano de la rebelión', 'Pesadilla de Microblizz', 'Cien veces no', 'Imparable', 'Leyenda de la rebelión', 'Mil victorias', 'El terror de los CEO'],
      g => veces(g, 'Gana tu primera partida.', 'Gana {n} partidas.'),
      ['Microblizz ya está nerviosa.', 'Microblizz convoca una reunión de crisis.', 'Microblizz contrata a un consultor.', 'Microblizz culpa a los becarios.', 'El CEO ya no duerme bien.', 'El CEO vende un yate.', 'El CEO vende el otro yate.', 'Microblizz pide un rescate.', 'Microblizz pone tu foto en la entrada.', 'Los CEO de todo el mundo tiemblan.']);
    fam('play', 'b', 'play', [1, 10, 25, 50, 100, 250, 500, 1000, 2500], [5, 5, 10, 15, 20, 30, 45, 60, 90], 'Fichando', g => veces(g, 'Juega tu primera partida.', 'Juega {n} partidas.'), 'Aquí sí cuentan tus horas.');
    fam('kill', 'b', 'kill', [100, 500, 2000, 5000, 10000, 25000, 50000, 100000, 250000, 500000], [5, 10, 50, 30, 35, 45, 55, 70, 90, 120], 'Adiós, robots', g => `Derrota a ${fmt(g)} enemigos.`, 'Microblizz tendrá que comprar más.');
    fam('torre', 'b', 'torre', [10, 50, 200, 500, 1000, 2500, 5000, 10000], [5, 10, 20, 30, 40, 55, 70, 100], 'Arquitecto del caos', g => `Coloca ${fmt(g)} torres.`, 'Sin licencia de obras.');
    fam('wave', 'b', 'wave', [10, 50, 200, 500, 1000, 2500, 5000], [5, 10, 20, 30, 45, 60, 90], 'Ni una oleada más', g => `Supera ${fmt(g)} oleadas.`, 'Microblizz ya no sabe a quién mandar.');
    fam('flaw', 'b', 'flawless', [1, 10, 25, 50, 100, 250], [10, 60, 35, 45, 60, 90], 'Sin un rasguño', g => veces(g, 'Gana una partida sin que toquen tu base.', 'Gana {n} partidas sin que toquen tu base.'), 'Ni un becario llegó a la puerta.');
    fam('caos', 'b', 'caos', [1000, 5000, 20000, 50000, 100000, 250000, 500000, 1000000], [5, 5, 10, 15, 20, 30, 40, 60], 'Agente del CAOS', g => `Gasta ${fmt(g)} de CAOS.`, 'El CAOS es gratis. De momento.');
    fam('mejora', 'b', 'mejora', [5, 25, 100, 250, 500, 1000], [5, 10, 15, 25, 35, 50], 'Formación continua', g => `Mejora ${fmt(g)} torres en las partidas.`, 'En Microblizz eso se paga aparte.');
    fam('fusion', 'b', 'fusion', [1, 10, 50, 100, 250, 500], [10, 10, 20, 30, 45, 70], 'Fusión de departamentos', g => veces(g, 'Fusiona dos torres.', 'Fusiona torres {n} veces.'), 'Dos hacen el trabajo de una. Pero mejor.');
    fam('lead', 'b', 'leader', [5, 25, 50, 100, 250, 500], [5, 5, 10, 15, 25, 40], 'Líder de verdad', g => `Coloca a tu líder ${fmt(g)} veces.`, 'Un jefe que sí baja al campo.');
    fam('campp', 'b', 'camp', [1, 10, 50, 100, 250, 500], [5, 5, 10, 15, 25, 40], 'Modo historia', g => veces(g, 'Juega una partida de la campaña.', 'Juega {n} partidas de la campaña.'), 'La historia que Microblizz quiere borrar.');
    fam('vsp', 'b', 'vs', [1, 10, 50, 100, 250, 500], [5, 5, 10, 15, 25, 40], 'Cara a cara', g => veces(g, 'Juega una partida del modo VS.', 'Juega {n} partidas del modo VS.'), 'El rival también es un becario.');
    fam('vswin', 'b', 'vswin', [1, 5, 10, 25, 50, 100, 250], [10, 10, 15, 25, 40, 60, 90], 'El que ríe el último', g => veces(g, 'Gana una partida del modo VS.', 'Gana {n} partidas del modo VS.'), 'Su base era de alquiler.');
    fam('envio', 'b', 'envio', [10, 100, 500, 1000, 2500, 5000], [5, 10, 20, 30, 45, 70], 'Envío urgente', g => `Envía ${fmt(g)} unidades en el modo VS.`, 'Sin gastos de envío.');
    fam('bkill', 'b', 'bosskill', [1, 5, 12, 25, 50, 100], [15, 20, 40, 40, 60, 90], 'Despido del jefe', g => veces(g, 'Gana un nivel de jefe.', 'Gana {n} niveles de jefe.'), 'Recursos Humanos está en shock.');
    fam('wstreak', 'b', () => SAVE.stats.bestStreak || 0, [3, 5, 10, 15, 25], [10, 15, 30, 45, 80], 'En racha', g => `Gana ${g} partidas seguidas.`, 'Microblizz pide revisar la jugada.');
    // -- Facciones
    const FAC_ACH = { animales: ['Manada salvaje', 'La rabia también es una pasiva.'], nomuertos: ['Ejército eterno', 'Ni muertos trabajan ya para Microblizz.'], streamers: ['En directo', '¡Dale a la campanita!'], heroes: ['Leyenda viva', 'Los dioses vuelven a estar de buen humor.'], ciber: ['Alto voltaje', 'Firmware libre, por fin.'], memes: ['Viral', 'Este logro ya es un meme.'], gamer: ['GG', 'GG, Phony. GG.'], olvidados: ['Recordados', 'Por fin alguien se acuerda de ellos.'], pop: ['Taquillazo', 'Y sin remake.'] };
    for (const f of FACTION_ORDER.filter(f => TOWERS[f])) {
      const F = FACTIONS[f], L = CFG.cards[F.leader].name, [nm, jk] = FAC_ACH[f] || [F.name, ''];
      fam('fw_' + f, 'f', 'fwin_' + f, [1, 10, 25, 50, 100, 250, 500], [5, 10, 15, 20, 25, 35, 50], nm, g => veces(g, `Gana una partida con ${F.name}.`, `Gana {n} partidas con ${F.name}.`), jk);
      fam('fl_' + f, 'f', () => facLvl(f), [14, 28, 42, 56, 70], [5, 10, 15, 20, 30], `Plantilla de ${F.name}`, g => g >= 70 ? `Sube las 7 cartas de ${F.name} a nivel 10.` : `Suma ${g} niveles entre las 7 cartas de ${F.name}.`, 'Aquí se asciende por méritos.');
      fam('fp_' + f, 'f', () => Math.round(idlePower(f) * 100), [120, 150, 200, 250, 300], [5, 10, 15, 20, 35], `Poder de ${L}`, g => `Sube el poder de ${L} a ${g} (nivel, habilidad y equipo).`, 'Se nota en las horas extra.');
      fam('fg_' + f, 'f', () => gearN(f), [1, 2, 3, 4], [5, 5, 5, 10], `${L} bien equipado`, g => g === 4 ? `Pon a ${L} una habilidad y sus 3 objetos.` : g === 1 ? `Equipa a ${L} con una habilidad o un objeto.` : `Equipa a ${L} con ${g} cosas (habilidad u objetos).`, 'Bien vestido para la reunión.');
    }
    // -- Cartas: cada una tiene sus logros de colocarla y de subirla de nivel
    for (const f of FACTION_ORDER.filter(f => TOWERS[f])) for (const k of [FACTIONS[f].leader, ...FACTIONS[f].units]) {
      const nm = CFG.cards[k].name, jk = `Carta de ${FACTIONS[f].name}.`;
      fam('cp_' + k, 'c', 'play_' + k, [1, 10, 50, 100, 250, 500, 1000], [5, 5, 5, 5, 5, 10, 15], `Fan de ${nm}`, g => veces(g, `Coloca a ${nm} por primera vez.`, `Coloca a ${nm} {n} veces.`), jk);
      fam('cl_' + k, 'c', () => uSave(k).lvl, [2, 3, 5, 7, 10], [5, 5, 5, 5, 10], `Ascenso de ${nm}`, g => `Sube a ${nm} a nivel ${g}.`, g => (g === 10 ? 'Nivel máximo. Ni el CEO llega tan alto.' : jk));
    }
    fam('lvl', 'c', 'lvlup', [1, 10, 25, 50, 100, 250, 500], [5, 10, 50, 50, 50, 65, 90], 'Subida de sueldo', g => veces(g, 'Sube de nivel una carta.', 'Sube {n} niveles a tus cartas.'), 'A ti sí te suben el sueldo.');
    // -- Campaña: estrellas de cada mundo, estrellas totales y los dos grandes jefes
    WORLDS_TD.forEach((Wd, wi) => fam('w' + (wi + 1), 'k', () => estrellasMundo(wi), [3, 6, 9, 12], [5, 5, 10, 15], Wd.name, g => g === 12 ? `Consigue las 12 estrellas del mundo ${wi + 1}.` : `Consigue ${g} estrellas en el mundo ${wi + 1}.`, 'Cada estrella, un juego salvado.'));
    const tot = WORLDS_TD.length * 12;
    fam('st', 'k', estrellasTotal, [10, 25, 50, 100, tot], [10, 20, 40, 60, 100], 'Coleccionista de estrellas', g => g === tot ? 'Consigue todas las estrellas de la campaña.' : `Consigue ${g} estrellas en la campaña.`, 'Cada estrella, un juego salvado.');
    fam('ceo', 'k', () => (starsOf('7-4') ? 1 : 0), [1], [150], 'Compra cancelada', () => 'Gana al CEO de Microblizz (nivel 7-4).', 'El CEO tendrá que vender su yate.');
    fam('olvido', 'k', () => (starsOf('8-4') ? 1 : 0), [1], [80], 'Recuerdos recuperados', () => 'Libera a los Olvidados del sótano de Microblizz (nivel 8-4).', 'Por fin alguien se acuerda de ellos.');
    fam('phony', 'k', () => (starsOf('12-4') ? 1 : 0), [1], [150], 'Devolvednos los discos', () => 'Gana al Presidente de Phony (nivel 12-4).', 'Tu colección de discos está a salvo.');
    // -- Enemigos: cada ejército que te ataca
    for (const e of [...new Set(WORLDS_TD.map(w => w.efac))]) {
      const corp = CORP[e], nm = corp ? 'Contra ' + corp : 'Rescate: ' + FACTIONS[e].name, quien = corp ? 'enemigos de ' + corp : FACTIONS[e].corr || FACTIONS[e].name + ' corrompidos';
      fam('ef_' + e, 'e', 'ekf_' + e, corp ? [100, 500, 1000, 2500, 5000, 10000] : [25, 100, 250, 500, 1000], corp ? [5, 10, 15, 25, 35, 50] : [5, 10, 15, 20, 30], nm, g => `Derrota a ${fmt(g)} ${quien}.`, corp ? 'Despidos, pero al revés.' : 'No es nada personal: es para liberarlos.');
    }
    // -- Gashapón y tesoro
    fam('pull', 'g', 'pull', [1, 10, 50, 100, 250, 500, 1000, 2500, 5000], [5, 5, 10, 50, 30, 35, 50, 70, 100], 'Adicto a las cápsulas', g => veces(g, 'Gira el gashapón por primera vez.', 'Gira {n} veces el gashapón.'), 'Microblizz te manda una postal.');
    fam('x10', 'g', 'x10', [1, 10, 25, 50, 100], [10, 15, 25, 40, 60], 'De diez en diez', g => veces(g, 'Haz una tirada x10.', 'Haz {n} tiradas x10.'), 'Diez veces más ilusión.');
    fam('x50', 'g', 'x50', [1, 5, 10, 25, 50], [30, 40, 50, 70, 100], 'Modo ballena', g => veces(g, 'Haz una tirada x50.', 'Haz {n} tiradas x50.'), 'El CEO le ha puesto tu nombre a su yate.');
    fam('leg', 'g', 'leg', [1, 5, 10, 25, 50, 100], [10, 15, 25, 40, 60, 90], 'Suerte legendaria', g => veces(g, 'Consigue una legendaria en el gashapón.', 'Consigue {n} legendarias en el gashapón.'), 'Salen 3 de cada 100. Dicen.');
    fam('epic', 'g', 'epic', [1, 10, 25, 50, 100, 250], [5, 10, 15, 25, 35, 55], 'Épico', g => veces(g, 'Consigue una épica en el gashapón.', 'Consigue {n} épicas en el gashapón.'), 'Épico de verdad, no como el último parche.');
    fam('perfect', 'g', 'perfect', [1, 3, 5, 10, 25], [100, 40, 50, 70, 100], 'Perfeccionista', g => veces(g, 'Consigue una copia de calidad CEO (perfecta).', 'Consigue {n} copias de calidad CEO (perfecta).'), 'Sale una vez de cada cien.');
    fam('scrap', 'g', 'scrap', [10, 50, 100, 250, 500, 1000, 2500], [5, 40, 25, 35, 45, 60, 90], 'Despido masivo', g => `Despide ${fmt(g)} copias en el inventario.`, 'Como Microblizz, pero con cosas.');
    fam('reroll', 'g', 'reroll', [1, 5, 25, 50, 100, 250], [5, 30, 25, 35, 50, 70], 'Segunda oportunidad', g => veces(g, 'Vuelve a tirar los números de una copia.', 'Vuelve a tirar los números de una copia {n} veces.'), 'Más oportunidades de las que da Microblizz.');
    const N_AB = Object.keys(ABILITIES).length, N_EQ = Object.keys(ITEMS).length;
    fam('ownab', 'g', () => ownCount('ab'), [5, 10, 15, N_AB], [10, 20, 30, 80], 'Coleccionista de habilidades', g => g === N_AB ? 'Consigue todas las habilidades.' : `Consigue ${g} habilidades distintas.`, 'Hazte con todas. Sin gastar. Bueno, casi.');
    fam('owneq', 'g', () => ownCount('eq'), [5, 10, 15, 20, N_EQ], [10, 20, 30, 45, 80], 'Coleccionista de objetos', g => g === N_EQ ? 'Consigue todos los objetos.' : `Consigue ${g} objetos distintos.`, 'Tu armario es más grande que la sede de Microblizz.');
    fam('goldb', 'g', () => SAVE.gold, [1000, 5000, 10000, 25000, 50000, 100000, 250000], [5, 10, 15, 20, 30, 45, 70], 'Hucha de oro', g => `Ten ${fmt(g)} de oro a la vez.`, 'El CEO quiere saber tu secreto.');
    fam('gemb', 'g', () => SAVE.gems, [500, 1000, 2500, 5000], [10, 15, 30, 50], 'Hucha de ballena', g => `Ten ${fmt(g)} gemas a la vez.`, g => (g === 2500 ? 'Justo lo que cuesta una tirada x50.' : 'Ahorrar también es un arte.'));
    // -- Constancia
    fam('days', 'd', 'days', [1, 3, 7, 14, 30, 60, 100, 150, 200, 365], [5, 10, 15, 20, 30, 40, 50, 60, 70, 100], 'Fichaje diario', g => veces(g, 'Juega un día.', 'Juega {n} días distintos.'), 'Más constante que los servidores de Phony.');
    fam('lstreak', 'd', () => (SAVE.login && SAVE.login.best) || 0, [3, 7], [15, 50], 'Fan de verdad', g => `Entra ${g} días seguidos.`, 'Microblizz no consigue echarte.');
    fam('daily', 'd', 'dailydone', [1, 10, 25, 50, 100, 250, 500, 1000], [5, 10, 15, 20, 30, 40, 60, 80], 'Misión cumplida', g => veces(g, 'Completa una misión diaria.', 'Completa {n} misiones diarias.'), 'Más productivo que un consejo de dirección.');
    fam('weekly', 'd', 'weekdone', [1, 5, 10, 25, 50, 100], [10, 15, 25, 40, 60, 100], 'Semana completa', g => veces(g, 'Completa una misión semanal.', 'Completa {n} misiones semanales.'), 'Te has ganado el fin de semana.');
    fam('passl', 'd', () => passLevel(), [1, 5, 10, 15, 20, 25, 30], [5, 10, 15, 20, 25, 30, 50], 'Pase de batalla', g => `Llega al nivel ${g} del pase de batalla.`, 'Dura hasta que Microblizz lo cierre.');
    fam('gift', 'd', 'gift', [1, 7, 30, 100, 365], [5, 10, 20, 40, 80], 'Regalo de la casa', g => veces(g, 'Recoge el regalo diario de la tienda.', 'Recoge {n} veces el regalo diario de la tienda.'), 'Lo único gratis de la tienda.');
    fam('login', 'd', 'login', [1, 7, 30, 100, 365], [5, 10, 20, 40, 80], 'Premio diario', g => veces(g, 'Cobra el premio diario.', 'Cobra {n} premios diarios.'), 'Microblizz te premia para que no te vayas.');
    fam('idle', 'd', 'idle', [1, 10, 50, 100, 250, 500], [10, 15, 25, 40, 60, 90], 'Horas extra', g => veces(g, 'Recoge lo que gana tu líder en HORAS EXTRA.', 'Recoge {n} veces las HORAS EXTRA.'), 'Aquí las horas extra sí se pagan.');
    fam('idleh', 'd', 'idleh', [12, 50, 100, 250, 500, 1000, 2500], [10, 15, 20, 30, 40, 60, 100], 'Jornada interminable', g => `Cobra ${fmt(g)} horas en las HORAS EXTRA.`, 'Tu líder pide vacaciones.');
    fam('idleg', 'd', 'idleg', [1000, 10000, 50000, 100000, 500000], [10, 20, 35, 55, 100], 'Sueldo extra', g => `Gana ${fmt(g)} de oro en las HORAS EXTRA.`, 'Mejor pagado que en Microblizz.');
    fam('idlei', 'd', 'idlei', [1, 5, 10, 25, 50], [10, 20, 30, 50, 80], 'Objetos perdidos', g => veces(g, 'Tu líder encuentra un objeto en las HORAS EXTRA.', 'Tu líder encuentra {n} objetos en las HORAS EXTRA.'), 'Nadie sabe de dónde los saca.');
    // -- Secretos: no se sabe qué piden hasta que se consiguen (solo hay una pista)
    const SECRETS = [
      ['night', 'night', 1, 40, 'Turno de noche', 'Juega una partida entre las 0:00 y las 5:00.', 'Microblizz también te vigila de noche.', 'Pista: hay horas en las que hasta Microblizz duerme.'],
      ['laberinto', 'laberinto', 1, 50, 'El Minotauro aprueba', 'Acaba una partida con un camino de 60 casillas o más.', 'Los becarios piden un mapa.', 'Pista: que den muchas, muchas vueltas.'],
      ['spend', 'bigspend', 1, 30, 'Derroche', 'Gasta 6.000 de CAOS en una sola partida.', 'Microblizz quiere ficharte para finanzas.', 'Pista: el CAOS está para gastarlo.'],
      ['massacre', 'massacre', 1, 40, 'Despidos al revés', 'Derrota a 500 enemigos en una sola partida.', 'Recursos humanos no da abasto.', 'Pista: muchísimos enemigos en una sola partida.'],
      ['close', 'closecall', 1, 40, 'Por los pelos', 'Gana con tu base por debajo del 15 % de vida.', 'Ni el VAR lo tenía claro.', 'Pista: ganar cuando todo parecía perdido.'],
      ['nivel5', 'nivel5', 1, 40, 'Fusión total', 'Lleva una torre al nivel 5 a base de fusiones.', 'Cinco becarios en un solo cuerpo.', 'Pista: fusiona, fusiona y vuelve a fusionar.'],
      ['tut', () => (SAVE.tut && SAVE.tut.done ? 1 : 0), 1, 20, 'Ya me lo sé', 'Termina la partida guiada.', 'Bienvenido a la rebelión.', 'Pista: lo primero es lo primero.'],
      ['howto', 'howto', 1, 20, 'Leer las instrucciones', 'Abre «Cómo se juega».', 'Nadie lo hace. Tú sí.', 'Pista: está en el menú principal.'],
      ['speed', 'speed2', 1, 20, 'Con prisa', 'Pon la partida a velocidad x2.', 'El tiempo es oro. Y el oro, de Microblizz.', 'Pista: hay un botón para ir más rápido.'],
      ['export', 'export', 1, 20, 'Copia de seguridad', 'Exporta tu progreso en Opciones.', 'Que no te lo cierren.', 'Pista: mira en Opciones.'],
      ['scrapp', 'scrapperf', 1, 60, 'Esto no se tira', 'Despide una copia de calidad CEO (perfecta).', '¿Seguro que no la querías?', 'Pista: despedir algo que no deberías.'],
      ['broke', 'broke', 1, 30, 'Sin blanca', 'Quédate a cero después de girar el gashapón.', 'Microblizz te quiere mucho.', 'Pista: gástalo todo.'],
      ['prem', () => (SAVE.pass && SAVE.pass.prem ? 1 : 0), 1, 30, 'VIP', 'Activa el pase premium.', 'Gratis en esta versión. Que no se entere el CEO.', 'Pista: el pase tiene dos caminos.'],
      ['full', 'idlefull', 1, 30, 'Almacén lleno', 'Recoge las HORAS EXTRA con el almacén lleno (12 h).', 'Tu líder ya estaba durmiendo.', 'Pista: deja trabajar a tu líder mucho, mucho tiempo.'],
      ['swap', 'idleswap', 1, 20, 'Cambio de turno', 'Cambia de líder en las HORAS EXTRA.', 'Turno de día, turno de noche.', 'Pista: cualquiera puede hacer horas extra.'],
      ['mute', 'mute', 1, 20, 'Silencio, se juega', 'Quita el sonido.', 'Así no oyes al CEO.', 'Pista: ssshhh.'],
      ['lose', 'lose', 10, 30, 'Aprender a perder', 'Pierde 10 partidas.', 'Microblizz lo celebra con otro yate.', 'Pista: de los errores se aprende.'],
      ['pause', 'pause', 10, 20, 'Pausa para el café', 'Pausa la partida 10 veces.', 'Un derecho básico. Menos en Microblizz.', 'Pista: tómate un respiro.'],
      ['news', 'news', 1, 20, 'Al día', 'Lee las novedades del juego.', 'Las notas de Microblizz son de broma. ¿O no?', 'Pista: el juego cambia; entérate.'],
    ];
    for (const [id, src, goal, gm, nm, txt, jk, hint] of SECRETS) fam('s_' + id, 's', src, [goal], [gm], nm, () => txt, jk, hint);
  },
};

;
// Fans of TD · Reglas: casillas y camino, torres (colocar, atacar, pasivas, habilidad del líder) y enemigos (aparecer, moverse, morir)
'use strict';
/* =========================================================
   ESTADO
   ========================================================= */
function sfxSilent() { return !!G.vs && G.screen === 'play' && G.vsCur !== G.vs.view; }   // en VS solo suena el campo que estás mirando
const starsOf = id => SAVE.stars[id] || 0;
const levelOpen = L => SAVE.testAll ? true : L.li === 0 ? L.wi === 0 || worldDone(L.wi - 1) : starsOf(WORLDS_TD[L.wi].levels[L.li - 1].id) > 0;
const worldDone = wi => { const w = WORLDS_TD[wi]; return !!w.levels && w.levels.every(l => starsOf(l.id) > 0); };

const G = { screen: 'title', t: 0, speed: 1, paused: false, level: null, gold: 0, lives: 0, wave: 0, waves: 0, inWave: false, nextT: 0, spawnQ: [], spawnT: 0,
  foes: [], towers: [], projs: [], parts: [], nums: [], place: null, ghost: null, sel: null, leaderOut: false, over: false, fac: 'animales', boss: null };
let uid = 0;

/* ---------- campo en casillas y camino más corto ---------- */
const COLS = GRID.cols, ROWS = GRID.rows, CELL = GRID.cell, GX = GRID.x0, GY = GRID.y0, GY1 = GY + ROWS * CELL, NCELL = COLS * ROWS;
const HQ = { x: 270, y: 150 }, DEN = { x: 270, y: GY1 + 44 };
const idx = (c, r) => r * COLS + c;
const ccx = i => GX + ((i % COLS) + 0.5) * CELL, ccy = i => GY + (((i / COLS) | 0) + 0.5) * CELL;
const cellAt = (x, y) => ({ c: clamp(Math.floor((x - GX) / CELL), 0, COLS - 1), r: clamp(Math.floor((y - GY) / CELL), 0, ROWS - 1) });
const cellOf = (x, y) => { const p = cellAt(x, y); return idx(p.c, p.r); };
const isGate = (c, r) => (r === 0 || r === ROWS - 1) && Math.abs(c - (COLS - 1) / 2) <= GRID.gate;   // entrada arriba, salida abajo
const ENTRY = [], EXIT = new Set();
for (let c = 0; c < COLS; c++) if (isGate(c, 0)) { ENTRY.push(idx(c, 0)); EXIT.add(idx(c, ROWS - 1)); }
const BLOCK = new Uint8Array(NCELL);   // 1 = hay una torre
let DIST = null;                       // distancia (en casillas) de cada casilla hasta La Madriguera
const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2]];
// vecinos por los que se puede andar (en diagonal solo si no se roza la esquina de una torre)
function eachNb(i, block, fn) {
  const c = i % COLS, r = (i / COLS) | 0;
  for (const [dc, dr, w] of NB) {
    const nc = c + dc, nr = r + dr; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
    const j = idx(nc, nr); if (block[j]) continue;
    if (dc && dr && (block[idx(c + dc, r)] || block[idx(c, r + dr)])) continue;
    fn(j, w);
  }
}
// Dijkstra desde La Madriguera: con 225 casillas basta con buscar el mínimo a mano
function flow(block) {
  const D = new Float32Array(NCELL).fill(Infinity), done = new Uint8Array(NCELL);
  for (const i of EXIT) if (!block[i]) D[i] = 0;
  for (;;) {
    let b = -1, bd = Infinity; for (let i = 0; i < NCELL; i++) if (!done[i] && D[i] < bd) { bd = D[i]; b = i; }
    if (b < 0) break; done[b] = 1;
    eachNb(b, block, (j, w) => { if (bd + w < D[j]) D[j] = bd + w; });
  }
  return D;
}
// la casilla siguiente en el camino más corto
function nextCell(i, D = DIST, block = BLOCK) { let b = -1, bd = D[i]; eachNb(i, block, (j, w) => { if (D[j] + w * 0.001 < bd) { bd = D[j] + w * 0.001; b = j; } }); return b; }
function routeFrom(i, D = DIST, block = BLOCK) { const out = [i]; while (!EXIT.has(i) && out.length < NCELL) { i = nextCell(i, D, block); if (i < 0) break; out.push(i); } return out; }
const MID_ENTRY = ENTRY[(ENTRY.length / 2) | 0];
function reflow() {
  DIST = flow(BLOCK); G.route = routeFrom(MID_ENTRY);
  // los que ya andan por el campo recalculan su camino desde la casilla en la que están
  for (const f of G.foes) if (!f.atBase) f.goal = cellOf(f.x - f.ox, f.y - f.oy);
}
// '' si se puede construir; si no, el motivo
function whyNot(c, r) {
  if (!(c >= 0 && r >= 0 && c < COLS && r < ROWS)) return 'fuera';
  const i = idx(c, r);
  if (BLOCK[i]) return 'ocupada';
  if (isGate(c, r)) return 'puerta';
  if (ccx(i) > 420 && ccy(i) > 668) return 'boton';   // debajo del botón de la oleada
  for (const f of G.foes) if (!f.atBase && (cellOf(f.x - f.ox, f.y - f.oy) === i || f.goal === i)) return 'enemigo';
  BLOCK[i] = 1; const D = flow(BLOCK); BLOCK[i] = 0;
  if (D[MID_ENTRY] === Infinity) return 'cierra';
  for (const f of G.foes) if (!f.atBase && D[cellOf(f.x - f.ox, f.y - f.oy)] === Infinity) return 'cierra';
  return '';
}
const canPlace = (c, r) => !whyNot(c, r);
// lo que le queda a un enemigo hasta La Madriguera (para que las torres disparen al más adelantado)
const remOf = f => f.atBase ? -1 : DIST[f.goal] * CELL + Math.hypot(ccx(f.goal) + f.ox - f.x, ccy(f.goal) + f.oy - f.y);

/* ---------- torres ---------- */
const tdef = t => TOWERS[t.fac][t.k];
function rageOf(t) { if (t.fac !== 'animales') return 0; let n = 0; for (const o of G.towers) if (o !== t && o.fac === 'animales' && Math.hypot(o.x - t.x, o.y - t.y) <= TD.rage.radius) n++; return Math.min(n, TD.rage.max); }
function auraOf(t) { let b = 0; for (const o of G.towers) { const D = tdef(o); if (o !== t && D.aura && D.aura.speed && o.stunT <= 0 && Math.hypot(o.x - t.x, o.y - t.y) <= rangeOf(o)) b = Math.max(b, D.aura.speed + 0.1 * (o.lvl - 1)); } return b; }
const rangeOf = t => tdef(t).range * (1 + TD.upRange * (t.lvl - 1)) * (t.mut.range || 1) * (1 + (t.M.T.range || 0));
const dmgOf = t => { const D = tdef(t); return D.dmg * lvlMul(t) * t.M.lvlMul * (1 + (t.M.T.dmg || 0)) * (t.M.T.furia && G.lives < TD.baseHp / 2 ? 1 + t.M.T.furia : 1) * (1 + TD.rage.perAlly * t.rage) * (t.mut.dmg || 1) * (1 + dmgAura(t)) * (D.fury && G.lives < TD.baseHp * D.fury.f ? D.fury.mult : 1) * (D.ramp ? 1 + D.ramp.step * (t.ramp || 0) : 1); };
const upCost = t => Math.round(tdef(t).cost * TD.upCost[t.lvl] / 5) * 5;
const sellOf = t => (t.fac === 'nomuertos' ? t.spent : Math.round(t.spent * TD.sellBack / 5) * 5);   // RENACER: los No-Muertos devuelven todo el oro
function build(k, c, r) {
  const D = TOWERS[G.fac][k];
  if (G.gold < D.cost || !canPlace(c, r) || (D.leader && G.towers.some(t => tdef(t).leader))) return false;
  G.gold -= D.cost;
  const i = idx(c, r), x = ccx(i), y = ccy(i) + 6;
  BLOCK[i] = 1; reflow();
  const t = { id: ++uid, k, fac: G.fac, x, y, cell: i, lvl: 1, spent: D.cost, cdT: 0.3, rage: 0, face: 1, atkT: 0, stunT: 0, critN: 0, jumpT: D.jump ? D.jump.cd * 0.6 : 0, jump: null, dropT: 0.35, abT: D.ab ? D.ab.cd * 0.5 : 0, mut: {}, ramp: 0, hasteT: 0, hasteF: 0, sequel: false };
  t.M = G.vs && G.vsCur === 'ai' ? NOMODS : cardMods(k); t.gritoT = 4;   // lo que lleva equipado la carta (el rival no lleva nada)
  // RNG (Memes): cada torre sale con una mutación al azar
  if (G.fac === 'memes') { const M = pick(CFG.passives.memes.muts); t.mut = Object.assign({ id: M.id, txt: M.txt }, PASSIVES.memes.muts[M.id]); pop(x, y - 56, M.txt, M.color, 15); }
  G.towers.push(t); xpPlay(k); cuenta('torre'); cuenta('play_' + k); cuenta('caos', D.cost); if (D.leader) cuenta('leader'); sfx('place'); puff(x, y, '#d9b77e', 10);
  return true;
}
function upgrade(t) { const c = upCost(t); if (t.lvl >= TD.maxLevel || G.gold < c) return; G.gold -= c; t.spent += c; t.lvl++; cuenta('mejora'); cuenta('caos', c); sfx('up'); pop(t.x, t.y - 50, '¡NIVEL ' + t.lvl + '!', '#ffcb3d', 16); ring(t.x, t.y, 40, 'rgba(255,203,61,.9)'); }
function sell(t) { G.gold += sellOf(t); G.towers = G.towers.filter(o => o !== t); BLOCK[t.cell] = 0; reflow(); if (G.sel === t) G.sel = null; sfx('coin'); puff(t.x, t.y, '#d9b77e', 12); }

/* ---------- ataques, pasivas y habilidades ---------- */
// cada torre tiene como mucho una habilidad con reloj: se deja preparada en D.ab
for (const f in TOWERS) for (const k in TOWERS[f]) { const D = TOWERS[f][k]; for (const type of ['pulse', 'volley', 'teamFight', 'action', 'hack', 'viral']) if (D[type]) D.ab = Object.assign({ type }, D[type]); }
const killLevel = () => { const P = PASSIVES[G.fac]; return P.per ? Math.min(P.max, Math.floor((G.kills || 0) / P.per)) : 0; };
// EXPERIENCIA (Héroes) y COMUNIDAD (Gamers): más daño para todas las torres
function teamDmg() {
  const P = PASSIVES[G.fac];
  if (G.fac === 'heroes') return 1 + P.step * killLevel();
  if (G.fac === 'gamer') return 1 + P.step * Math.min(P.max, new Set(G.towers.map(t => t.k)).size);
  return 1;
}
// HYPE (Streamers): más velocidad de ataque para todas las torres
const teamSpeed = () => (G.fac === 'streamers' ? PASSIVES.streamers.step * killLevel() : 0);
const lvlMul = t => (1 + TD.upDmg * (t.lvl - 1)) * (G.teamDmg || 1);
function dmgAura(t) { let b = 0; for (const o of G.towers) { const A = tdef(o).aura; if (o !== t && A && A.dmg && o.stunT <= 0 && Math.hypot(o.x - t.x, o.y - t.y) <= A.r) b = Math.max(b, A.dmg); } return b; }
function targetOf(t, R = rangeOf(t)) { let tgt = null, tr = Infinity; for (const f of G.foes) if (!f.dead && f.fog <= 0 && Math.hypot(f.x - t.x, f.y - t.y) <= R + f.r) { const rm = remOf(f); if (rm < tr) { tr = rm; tgt = f; } } return tgt; }
const stunFoe = (f, s) => { if (s > 0 && !f.cc) f.stunT = Math.max(f.stunT, FOES[f.k].boss ? s * 0.3 : s); };   // a los jefes les dura mucho menos
const bolt = (x, y, x2, y2, col = '#bfe6ff') => G.parts.push({ kind: 'bolt', x, y, x2, y2, col, t: 0, life: 0.2 });
// el golpe de una torre a un enemigo, con todo lo que lleva encima (frenar, aturdir, marcar, primer golpe…)
function strike(t, f, dmg, crit) {
  if (f.dead || f.hp <= 0) return;
  if (f.markT > 0) dmg *= 1 + f.markF;
  if (t) {
    const D = tdef(t), X = t.M.T; f.lastT = t;
    if (X.crit && Math.random() < X.crit) { dmg *= 3; crit = true; }
    if (X.slowT && !f.cc) { f.slowF = Math.min(f.slowF, 0.6); f.slowT = Math.max(f.slowT, X.slowT); }
    if (!f.seen.has(t.id)) {
      f.seen.add(t.id);
      if (t.fac === 'olvidados') { dmg *= PASSIVES.olvidados.mult; crit = true; }   // NOSTALGIA
      if (D.first) { dmg *= D.first.mult; stunFoe(f, D.first.stun); crit = true; }
    }
    if (D.slow && !f.cc) { f.slowF = D.slow.f; f.slowT = D.slow.t; }
    if (D.stun) stunFoe(f, D.stun);
    if (D.mark) { f.markT = D.mark.t; f.markF = D.mark.f; }
  }
  hurt(f, dmg, crit);
}
function chainFrom(t, f, dmg, C) {
  const hit = [f]; let cur = f;
  for (let i = 0; i < C.n; i++) {
    let best = null, bd = C.r;
    for (const o of G.foes) { if (o.dead || hit.includes(o)) continue; const d = Math.hypot(o.x - cur.x, o.y - cur.y); if (d <= bd) { bd = d; best = o; } }
    if (!best) break;
    bolt(cur.x, cur.y - topOf(cur) * 0.5, best.x, best.y - topOf(best) * 0.5); strike(t, best, dmg * C.f); hit.push(best); cur = best;
  }
}
// lo que añade el equipo al golpe principal de una torre: salpicar y saltar a otro enemigo
function gearHit(t, f, dmg) {
  const X = t.M.T; if (!X.splash && !X.chain) return;
  if (X.splash) for (const o of G.foes) if (o !== f && !o.dead && Math.hypot(o.x - f.x, o.y - f.y) <= 40 + o.r * 0.5) hurt(o, dmg * X.splash);
  if (X.chain) { let best = null, bd = 80; for (const o of G.foes) { if (o === f || o.dead) continue; const d = Math.hypot(o.x - f.x, o.y - f.y); if (d <= bd) { bd = d; best = o; } } if (best) { bolt(f.x, f.y - topOf(f) * 0.5, best.x, best.y - topOf(best) * 0.5, '#ffe14d'); hurt(best, dmg * X.chain); } }
}
function projHit(p, f) {
  strike(p.src, f, p.dmg); if (p.src) gearHit(p.src, f, p.dmg);
  if (p.splash) { ring(f.x, f.y, p.splash, 'rgba(230,220,255,.8)'); for (const o of G.foes) if (o !== f && !o.dead && Math.hypot(o.x - f.x, o.y - f.y) <= p.splash + o.r * 0.5) strike(p.src, o, p.dmg); }
  if (p.chain) chainFrom(p.src, f, p.dmg, p.chain);
}
function attack(t, tgt, mult = 1) {
  const D = tdef(t), R = rangeOf(t); let dmg = dmgOf(t) * mult;
  t.face = tgt.x >= t.x ? 1 : -1; t.atkT = 0.22;
  if (D.kind === 'hit') {
    let crit = false; const ty = tgt.y - topOf(tgt) * 0.5;
    if (D.crit && ++t.critN >= D.crit.every) { t.critN = 0; dmg *= D.crit.mult; crit = true; stunFoe(tgt, D.crit.stun || 0); if (D.crit.text) pop(tgt.x, ty - 26, D.crit.text, '#ffcb3d', 17); }
    if (D.bolt) bolt(t.x, t.y - 40, tgt.x, ty); else slash(tgt.x, ty, crit && !D.crit.text);
    strike(t, tgt, dmg, crit); if (D.chain) chainFrom(t, tgt, dmg, D.chain); gearHit(t, tgt, dmg);
    if (D.ramp) t.ramp = Math.min(D.ramp.max, (t.ramp || 0) + 1);
    sfx(crit ? 'crit' : D.bolt ? 'zap' : 'hit');
  } else if (D.kind === 'shot') {
    G.projs.push({ kind: D.shot, x: t.x + t.face * 8, y: t.y - 26, target: tgt, dmg, speed: D.pspeed || 520, t: 0, src: t, splash: D.splash, chain: D.chain }); sfx('shot');
  } else if (D.kind === 'lob') {
    const lead = Math.min(0.9, Math.hypot(tgt.x - t.x, tgt.y - t.y) / 260), mv = tgt.stunT > 0 ? 0 : lead, p = { x: tgt.x + tgt.vx * mv, y: tgt.y + tgt.vy * mv };
    G.projs.push({ kind: D.shot, x: t.x, y: t.y - 30, sx: t.x, sy: t.y - 30, tx: p.x, ty: p.y, t: 0, dur: lead, dmg, splash: D.splash, src: t, arc: 70 }); sfx('lob');
  } else if (D.kind === 'stomp') {
    for (const f of G.foes) if (Math.hypot(f.x - t.x, f.y - t.y) <= R + f.r) strike(t, f, dmg);
    ring(t.x, t.y, R, 'rgba(255,170,220,.9)'); shake(2); sfx('stomp');
  }
}
// habilidades con reloj. Devuelven false si no había a quién usarla (se reintenta enseguida)
function ability(t, D) {
  const A = D.ab, m = lvlMul(t), near = r => G.foes.filter(f => !f.dead && Math.hypot(f.x - t.x, f.y - t.y) <= r + f.r);
  const shout = (s, col = '#fff6ea') => pop(t.x, t.y - 64, s, col, 16);
  const launch = (fs, n, dmg, shot) => { for (let i = 0; i < n; i++) G.projs.push({ kind: shot, x: t.x + (i - (n - 1) / 2) * 16, y: t.y - 34, target: fs[i % fs.length], dmg, speed: 300, t: 0, src: t }); };
  if (A.type === 'pulse') {
    const fs = near(A.r); if (!fs.length) return false;
    for (const f of fs) { stunFoe(f, A.stun); if (A.dmg) strike(t, f, A.dmg * m); }
    ring(t.x, t.y, A.r, `rgba(${A.col},.95)`); shout(A.text, `rgb(${A.col})`); shake(3); sfx('boom'); return true;
  }
  if (A.type === 'volley') {
    const fs = near(rangeOf(t) * 1.3).sort((a, b) => remOf(a) - remOf(b)); if (!fs.length) return false;
    launch(fs, A.n, A.dmg * m, A.shot); shout(A.text); sfx('jump'); return true;
  }
  if (A.type === 'teamFight') {
    let any = false;
    for (const o of G.towers) { if (o.stunT > 0 || o.jump || tdef(o).kind === 'aura' || Math.hypot(o.x - t.x, o.y - t.y) > A.r) continue; const tg = targetOf(o); if (tg) { attack(o, tg, A.mult); any = true; } }
    if (any) { shout('¡TEAM FIGHT!', '#ffcb3d'); ring(t.x, t.y, A.r, 'rgba(255,203,61,.9)'); sfx('horn'); }
    return any;
  }
  if (A.type === 'action') {
    if (!G.foes.length) return false;
    for (const o of G.towers) if (Math.hypot(o.x - t.x, o.y - t.y) <= A.r) { o.hasteT = A.t; o.hasteF = A.speed; }
    shout('¡ACCIÓN!', '#ffcb3d'); ring(t.x, t.y, A.r, 'rgba(255,203,61,.9)'); sfx('horn'); return true;
  }
  if (A.type === 'hack') {
    let best = null; for (const f of near(A.r)) if (!best || f.hp > best.hp) best = f; if (!best) return false;
    stunFoe(best, A.t); bolt(t.x, t.y - 40, best.x, best.y - topOf(best) * 0.5, '#7dffb0'); pop(best.x, best.y - topOf(best) - 12, '¡HACKEADO!', '#7dffb0', 15); sfx('womp'); return true;
  }
  if (A.type === 'viral') {
    const fs = near(rangeOf(t) * 1.2).sort((a, b) => remOf(a) - remOf(b)); if (!fs.length) return false;
    const c = pick(['fuego', 'aturdir', 'oro', 'perros']);
    if (c === 'fuego') { const g = fs[0]; boom(g.x, g.y, 60, 'dyn'); for (const f of G.foes) if (Math.hypot(f.x - g.x, f.y - g.y) <= 60 + f.r * 0.5) strike(t, f, 70 * m); shout('¡BOLA DE FUEGO!', '#ff7a1a'); }
    else if (c === 'aturdir') { for (const f of fs) stunFoe(f, 1.2); ring(t.x, t.y, rangeOf(t) * 1.2, 'rgba(255,225,77,.95)'); shout('¡ATURDIDOS!', '#ffe14d'); sfx('boom'); }
    else if (c === 'oro') { G.gold += 15; shout('+15 DE CAOS', '#ffcb3d'); sfx('coin'); }
    else { launch(fs, 3, 40 * m, 'dog'); shout('¡MUCH WOW!', '#f0b35a'); sfx('jump'); }
    return true;
  }
  return false;
}
// el daño a la base: primero se come el escudo de plasma de los Ciberpunks
function hitBase(d, f) {
  if (G.vs) {
    G.vs.stolen += d * (f && f.U ? 1 + (f.U.steal || 0) : 1);
    if (f && f.U && f.U.caos && !f.caosDone) { f.caosDone = true; const c = Math.min(G.gold, Math.round(f.U.caos)); G.gold -= c; G.vs.me.gold += c; }   // Microtransacción
  }
  G.shieldT = PASSIVES.ciber.delay;
  if (G.shield > 0) { const a = Math.min(G.shield, d); G.shield -= a; d -= a; }
  G.lives = Math.max(0, G.lives - d);
}

/* ---------- enemigos ---------- */
// la pasiva de la raza enemiga, vuelta contra ti (los jefes no la llevan)
function enemyTrait(f, F) {
  const e = G.efac, E = ETRAITS[e]; if (F.boss) return;
  if (e === 'streamers') f.speed *= E.speed;
  else if (e === 'ciber') f.sh = f.shMax = Math.round(f.maxHp * E.frac);
  else if (e === 'olvidados') f.fog = E.fog;
  else if (e === 'memes') { const M = pick(CFG.passives.memes.muts); f.hp = f.maxHp = Math.round(f.maxHp * M.hp); f.speed *= M.speed; f.sc *= M.scale; f.mutCol = M.id === 'normal' ? null : M.color; }
}
function spawnFoe(k, at = null, hpMul = G.hpMul) {
  const F = FOES[k], U = CFG.units[F.art || k] || {};
  const hp = Math.round(foeHp(k) * hpMul);
  const f = { id: ++uid, k, art: F.art || k, hp, maxHp: hp, speed: foeSpeed(k) * rand(0.95, 1.05), r: F.r || U.r || 12, sc: F.scale || 1, armor: F.armor != null ? F.armor : U.armor || 0, slowT: 0, slowF: 1, stunT: 0, hitT: 0, walk: Math.random() * 6, face: 1, healT: 1.5, despT: F.despido ? F.despido.cd * 0.5 : 0, ox: rand(-6, 6), oy: rand(-6, 6), vx: 0, vy: 0, atkT: 0, atBase: false, seen: new Set(), markT: 0, markF: 0, sumT: F.summon ? F.summon.cd * 0.6 : 0, sh: 0, shMax: 0, shT: 0, fog: 0 };
  enemyTrait(f, F);
  if (G.vs && G.vsCur === 'ai' && !F.boss) unitGear(f);   // tus unidades enviadas llevan el nivel, la habilidad y el equipo de su carta
  // salen de la puerta de Microblizz (o de donde cayó la caja de botín)
  if (at) { f.x = at.x + rand(-8, 8); f.y = at.y + rand(-8, 8); f.atBase = at.atBase; if (at.atBase) { f.bx = f.x; f.by = f.y; } }
  else { f.x = HQ.x + rand(-CELL * (GRID.gate + 0.3), CELL * (GRID.gate + 0.3)); f.y = GY - rand(14, 26); }
  f.goal = cellOf(f.x - f.ox, Math.max(GY + 1, f.y - f.oy));
  G.foes.push(f); if (F.boss) { G.boss = f; sfx('boss'); pop(270, 300, '¡' + foeName(k).toUpperCase() + '!', '#ff4b5c', 34); }
  return f;
}
function hurt(f, dmg, crit) {
  if (f.hp <= 0 || f.invT > 0) return;
  if (f.U && f.U.dodge && Math.random() < f.U.dodge) { num(f.x, f.y - topOf(f) - 6, 'ESQUIVA', '#9fe8ff', 11); return; }
  dmg = dmg * (1 - f.armor); f.hitT = 0.12; f.shT = ETRAITS.ciber.delay;
  if (f.sh > 0) { const a = Math.min(f.sh, dmg); f.sh -= a; dmg -= a; if (dmg <= 0) return; }
  if (f.U && f.U.pause && !f.paused && f.hp - dmg <= 0) { f.paused = true; f.invT = f.U.pause; pop(f.x, f.y - topOf(f) - 8, '¡PAUSA!', '#9fe8ff', 14); return; }
  f.hp -= dmg;
  if (SAVE.blood) for (let i = 0; i < 3; i++) G.parts.push({ kind: 'dot', x: f.x + rand(-4, 4), y: f.y - topOf(f) * 0.5, vx: rand(-45, 45), vy: rand(-60, -10), g: 220, col: 'rgba(196,24,44,.85)', r: rand(1.8, 3), t: 0, life: rand(0.25, 0.45) });
  if ((crit || dmg >= 20) && SAVE.nums !== false) num(f.x + rand(-6, 6), f.y - topOf(f) - 6, Math.round(dmg), crit ? '#ffcb3d' : '#fff6ea', crit ? 18 : 13);
  if (f.hp <= 0) kill(f);
}
function kill(f) {
  const F = FOES[f.k], e = G.efac, E = ETRAITS[e];
  // RENACER: los No-Muertos se levantan una vez (los invocados por el jefe no)
  if (e === 'nomuertos' && !F.boss && !f.revived && !f.minion) { f.revived = true; f.hp = Math.round(f.maxHp * E.hpFrac); f.stunT = Math.max(f.stunT, E.delay); f.seen.clear(); pop(f.x, f.y - topOf(f) - 8, '¡RENACE!', '#b98cff', 14); burst(f.x, f.y - 10, ['#b98cff', '#e6dcff'], f.r); sfx('pop'); return; }
  if (f.U && f.U.revive && !f.revU) { f.revU = true; f.hp = Math.round(f.maxHp * f.U.revive); f.stunT = Math.max(f.stunT, 0.8); pop(f.x, f.y - topOf(f) - 8, '¡RENACE!', '#b98cff', 14); return; }
  const gold = G.vs ? Math.ceil(F.gold * VS.bounty) : F.gold;
  f.dead = true; G.gold += gold; G.kills++; cuenta('kill'); cuenta('ekf_' + e);
  if (f.lastT && f.lastT.M.T.iman) G.gold += Math.round(f.lastT.M.T.iman);
  if (f.U && f.U.clon && !f.isClone) for (let i = 0; i < 2; i++) { const g = spawnFoe(f.k, f, 1); g.hp = g.maxHp = Math.max(1, Math.round(f.maxHp * f.U.clon)); g.sh = g.shMax = 0; g.sc *= 0.8; g.isClone = true; g.U = Object.assign({}, g.U, { clon: 0, revive: 0, pause: 0 }); }
  // SECUELA: algunos de Cultura Pop vuelven en versión «2»
  if (e === 'pop' && !F.boss && !f.sequel && !f.minion && Math.random() < E.chance) { const g = spawnFoe(f.k, f, 1); g.hp = g.maxHp = Math.max(1, Math.round(f.maxHp * E.hp)); g.sc *= E.scale; g.sequel = true; pop(f.x, f.y - topOf(f) - 8, '¡LA SECUELA!', '#ffcb3d', 14); }
  num(f.x, f.y - topOf(f) - 4, '+' + gold, '#ffcb3d', 13); burst(f.x, f.y - 10, ['#8fc2ff', '#2e8bff', '#fff6ea'], f.r);
  if (F.eject) { for (let i = 0; i < F.ejectN; i++) spawnFoe(F.eject, f); pop(f.x, f.y - 40, '¡BOTÍN!', '#ffcb3d', 18); }
  if (F.boss) { G.boss = null; sfx('win'); shake(10); }
  sfx('pop');
}
const topOf = f => (FOES[f.k].top || (TYPES[f.art] && TYPES[f.art].top) || TOPS[f.art] || 40) * f.sc;

const healerOf = f => (CFG.units[f.art] && CFG.units[f.art].healer ? 1 : 0);


;
// Fans of TD · Partida: oleadas, el bucle de juego, el final del nivel, el modo contra la IA y la fusión de torres
'use strict';

/* ---------- oleadas ---------- */
function buildWave(L, w) {
  const R = mulberry32(L.wi * 1000 + L.li * 100 + w * 7 + 3);
  const avail = L.deck.filter((k, i) => w >= 1 + i * 2 - (i ? 1 : 0));
  let budget = (5 + w * 3.4 + Math.pow(w, 1.5) * 0.6) * L.bud;
  const q = [];
  // los fuertes nunca abren la oleada
  q.push(L.deck[0]);
  // pocos sanadores por oleada: un montón curándose entre ellos no hay quien lo tumbe
  let heals = 0; const maxHeals = 1 + ((w / 4) | 0);
  while (budget > 0) { let k = avail[(R() * avail.length) | 0]; if (CFG.units[k].healer && ++heals > maxHeals) k = avail[0]; q.push(k); budget -= FOES[k].cost; }
  if (L.boss && w === L.waves) q.push(L.boss);
  return q.map((k, i) => ({ k, gap: i === 0 ? 0 : FOES[k].cost >= 5 ? 1.7 : FOES[q[i - 1]].cost >= 5 ? 1.2 : 0.75 + R() * 0.35 }));
}
function startWave() {
  if (G.inWave || G.wave >= G.waves || G.over) return;
  if (G.wave > 0 && G.nextT > 0) { const b = Math.round(G.nextT * TD.earlyBonus); if (b > 0) { G.gold += b; num(470, 700, '+' + b, '#ffcb3d', 16); } }
  G.wave++; G.inWave = true; G.spawnQ = buildWave(G.level, G.wave); G.spawnT = 0;
  G.hpMul = G.level.hp * (1 + G.level.growth * (G.wave - 1));
  banner('OLEADA ' + G.wave + (G.wave === G.waves ? ' · ¡LA ÚLTIMA!' : '')); sfx('horn');
}
function waveDone() {
  G.inWave = false; cuenta('wave'); const b = TD.waveBonus(G.wave); G.gold += b; num(270, 420, '+' + b + ' de CAOS', '#ffcb3d', 20);
  if (G.wave >= G.waves) return finish(true);
  G.nextT = 12;
}

/* =========================================================
   BUCLE
   ========================================================= */
function update(dt) {
  G.t += dt;
  if (G.inWave) {
    G.spawnT -= dt; if (G.vs && !G.spawnQ.length) G.spawnT = 0;
    while (G.spawnQ.length && G.spawnT <= 0) { const s = G.spawnQ.shift(), nf = spawnFoe(s.k, null, FOES[s.k].boss ? G.level.hp : G.hpMul); if (s.lvl > 1) unitLevel(nf, s.lvl); G.spawnT += G.spawnQ.length ? G.spawnQ[0].gap : 0; }
    if (!G.vs && !G.spawnQ.length && !G.foes.length) waveDone();
  } else if (G.wave > 0 && G.wave < G.waves && !G.over) { G.nextT -= dt; if (G.nextT <= 0) { G.nextT = 0; startWave(); } }
  // enemigos
  for (const f of G.foes) {
    f.hitT = Math.max(0, f.hitT - dt); f.slowT -= dt; if (f.slowT <= 0) f.slowF = 1;
    if (f.stunT > 0) { f.stunT -= dt; continue; }
    const x0 = f.x, y0 = f.y; walkFoe(f, f.speed * f.slowF * (f.rushT > 0 ? 3 : 1) * dt);
    f.vx = (f.x - x0) / dt; f.vy = (f.y - y0) / dt; f.walk += Math.hypot(f.x - x0, f.y - y0) * 0.22;
    if (f.x - x0 > 0.05) f.face = 1; else if (f.x - x0 < -0.05) f.face = -1;
    const U = CFG.units[f.art];
    if (U && U.healer) { f.healT -= dt; if (f.healT <= 0) { f.healT = U.healCd; let best = null; for (const o of G.foes) if (o !== f && !o.dead && !healerOf(o) && o.hp < o.maxHp && Math.hypot(o.x - f.x, o.y - f.y) < U.healR && (!best || o.hp / o.maxHp < best.hp / best.maxHp)) best = o; if (best) { const h = U.heal * TD.foeHeal * G.hpMul; best.hp = Math.min(best.maxHp, best.hp + h); num(best.x, best.y - topOf(best), '+' + Math.round(h), '#9ef07a', 12); ring(best.x, best.y - 10, 18, 'rgba(158,240,122,.9)'); } } }
    const F = FOES[f.k];
    if (F.despido) { f.despT -= dt; if (f.despT <= 0) { f.despT = F.despido.cd; let best = null, bd = 1e9; for (const t of G.towers) { const dd = Math.hypot(t.x - f.x, t.y - f.y); if (dd < F.despido.range && dd < bd && t.stunT <= 0) { bd = dd; best = t; } } if (best) { best.stunT = F.despido.t * (1 - Math.min(1, best.M.T.desp || 0)); best.stunTxt = F.despido.text; pop(best.x, best.y - 56, F.despido.text, '#fff6ea', 18); G.projs.push({ kind: 'letter', x: f.x, y: f.y - 60, tx: best.x, ty: best.y - 20, t: 0, dur: 0.5 }); sfx('womp'); } } }
    if (F.summon && !f.atBase) { f.sumT -= dt; if (f.sumT <= 0) { f.sumT = F.summon.cd; for (let i = 0; i < F.summon.n; i++) spawnFoe(F.summon.k, f).minion = true; pop(f.x, f.y - topOf(f) - 10, F.summon.text, '#ff4b5c', 17); ring(f.x, f.y, 40, 'rgba(255,75,92,.9)'); sfx('womp'); } }
    if (f.shMax && f.sh < f.shMax) { f.shT -= dt; if (f.shT <= 0) f.sh = Math.min(f.shMax, f.sh + f.shMax * ETRAITS.ciber.regen * dt); }
    if (f.fog > 0) { for (const t of G.towers) if (Math.hypot(t.x - f.x, t.y - f.y) <= rangeOf(t) + f.r) { f.fog -= dt; break; } }
    // en La Madriguera: la atacan una vez por segundo hasta que los tumbes
    if (f.atBase && Math.hypot(f.bx - f.x, f.by - f.y) < 2) {
      f.face = DEN.x >= f.x ? 1 : -1; f.atkT -= dt;
      if (f.atkT <= 0) { f.atkT = TD.baseAtkCd; f.lunge = 0.25; hitBase(F.leak * (f.U ? 1 + (f.U.leak || 0) : 1) * (f.leakM || 1), f); if (ETRAITS[G.efac].steal && G.gold > 0) { const st = Math.min(G.gold, ETRAITS[G.efac].steal); G.gold -= st; num(DEN.x + rand(-30, 30), DEN.y - 60, '-' + st + ' CAOS', '#ffcb3d', 13); } G.denHitT = 0.2; shake(1 + F.leak * 0.5); sfx('leak'); num(f.x, f.y - topOf(f) - 4, '-' + F.leak, '#ff4b5c', 15); spark(lerp(f.x, DEN.x, 0.3), f.y - 12, '#ff4b5c'); if (G.lives <= 0) finish(false); }
    }
    if (f.lunge > 0) f.lunge -= dt;
    if (f.markT > 0) f.markT -= dt;
    if (f.invT > 0) f.invT -= dt; if (f.rushT > 0) f.rushT -= dt;
    if (f.U && f.U.regen && f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + f.maxHp * f.U.regen * dt);
  }
  // la base se defiende sola: dispara a los que la están golpeando (primero a los que curan, luego al más tocado)
  G.denT -= dt;
  if (G.denT <= 0) { let tg = null; for (const f of G.foes) if (f.atBase && !f.dead && (!tg || (healerOf(f) - healerOf(tg) || tg.hp - f.hp) > 0)) tg = f; if (tg) { G.denT = TD.baseCd; bolt(DEN.x, DEN.y - 46, tg.x, tg.y - topOf(tg) * 0.5, '#ffe9a8'); hurt(tg, TD.baseDmg); sfx('shot'); } else G.denT = 0.1; }
  G.foes = G.foes.filter(f => !f.dead);
  // torres
  G.teamDmg = teamDmg(); G.teamSpd = teamSpeed();
  if (G.fac === 'ciber') { G.shieldT -= dt; if (G.shieldT <= 0) G.shield = Math.min(PASSIVES.ciber.amt, G.shield + PASSIVES.ciber.regen * dt); }
  for (const t of G.towers) {
    const D = tdef(t); t.rage = rageOf(t); t.atkT = Math.max(0, t.atkT - dt); t.dropT = Math.max(0, t.dropT - dt); if (t.hasteT > 0) t.hasteT -= dt;
    if (t.stunT > 0) { t.stunT -= dt; continue; }
    if (t.jump) { jumpStep(t, dt); continue; }
    if (D.jump) { t.jumpT -= dt; if (t.jumpT <= 0 && tryJump(t)) continue; }
    if (D.ab) { t.abT -= dt; if (t.abT <= 0) t.abT = ability(t, D) ? D.ab.cd : 0.5; }
    if (t.M.T.grito) { t.gritoT -= dt; if (t.gritoT <= 0) { const fs = G.foes.filter(f => !f.dead && Math.hypot(f.x - t.x, f.y - t.y) <= 75 + f.r); if (fs.length) { t.gritoT = 9; for (const f of fs) stunFoe(f, t.M.T.grito); ring(t.x, t.y, 75, 'rgba(230,220,255,.95)'); pop(t.x, t.y - 64, '¡GRITO!', '#e6dcff', 14); } else t.gritoT = 0.5; } }
    if (D.kind === 'aura') continue;
    t.cdT -= dt * (1 + auraOf(t) + G.teamSpd + (t.hasteT > 0 ? t.hasteF : 0) + (t.M.T.spd || 0));
    if (t.cdT > 0) continue;
    const tgt = targetOf(t);
    if (!tgt) { t.ramp = 0; continue; }
    // SECUELA (Cultura Pop): algunos ataques se repiten enseguida con menos daño
    const seq = t.sequel; t.sequel = false;
    attack(t, tgt, seq ? PASSIVES.pop.mult : 1);
    t.cdT = D.cd * (t.mut.cd || 1);
    if (!seq && t.fac === 'pop' && Math.random() < PASSIVES.pop.chance) { t.sequel = true; t.cdT = 0.22; }
  }
  // proyectiles
  for (const p of G.projs) {
    p.t += dt;
    if (p.target) {
      const f = p.target, ty = f.y - topOf(f) * 0.5, dx = f.x - p.x, dy = ty - p.y, L = Math.hypot(dx, dy), st = p.speed * dt;
      if (f.dead && L > st) { p.target = null; p.tx = f.x; p.ty = ty; p.dur = p.t + L / p.speed; p.sx = p.x; p.sy = p.y; p.t0 = p.t; continue; }
      if (L <= st || f.dead) { p.done = true; if (!f.dead) projHit(p, f); spark(p.x, p.y, '#ffd34d'); continue; }
      p.x += (dx / L) * st; p.y += (dy / L) * st; p.rot = (p.rot || 0) + dt * 14; p.ang = Math.atan2(dy, dx);
    } else if (p.kind === 'letter') { if (p.t >= p.dur) p.done = true; }
    else if (p.sx != null && p.arc) {
      const k = Math.min(1, p.t / p.dur); p.x = lerp(p.sx, p.tx, k); p.y = lerp(p.sy, p.ty, k) - Math.sin(k * Math.PI) * p.arc; p.rot = (p.rot || 0) + dt * 9;
      if (k >= 1) { p.done = true; boom(p.tx, p.ty, p.splash, p.kind); for (const f of G.foes) if (Math.hypot(f.x - p.tx, f.y - p.ty) <= p.splash + f.r * 0.5) strike(p.src, f, p.dmg); }
    } else if (p.t >= (p.dur || 0.3)) p.done = true;
  }
  G.projs = G.projs.filter(p => !p.done);
  for (const q of G.parts) { q.t += dt; q.x += (q.vx || 0) * dt; q.y += (q.vy || 0) * dt; if (q.g) q.vy += q.g * dt; }
  G.parts = G.parts.filter(q => q.t < q.life);
  for (const n of G.nums) { n.t += dt; n.y -= dt * 28; }
  G.nums = G.nums.filter(n => n.t < n.life);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 30);
  if (G.denHitT > 0) G.denHitT -= dt;
}
// anda hacia la casilla siguiente del camino más corto; al llegar a la salida va a pegarle a La Madriguera
function walkFoe(f, step) {
  for (let n = 0; step > 0 && n < 4; n++) {
    let tx, ty;
    if (f.atBase) { tx = f.bx; ty = f.by; }
    else { tx = ccx(f.goal) + f.ox; ty = ccy(f.goal) + f.oy; }
    const dx = tx - f.x, dy = ty - f.y, L = Math.hypot(dx, dy);
    if (L > step) { f.x += (dx / L) * step; f.y += (dy / L) * step; return; }
    f.x = tx; f.y = ty; step -= L;
    if (f.atBase) return;
    if (EXIT.has(f.goal)) { f.atBase = true; f.bx = DEN.x + rand(-48, 48); f.by = GY1 - rand(4, 14); f.atkT = 0.3; continue; }
    const nx = nextCell(f.goal); if (nx < 0) return; f.goal = nx;
  }
}
// CrazyBunny: Chaos Jump sobre el grupo más grande
function tryJump(t) {
  const J = tdef(t).jump; let best = null, bn = 0;
  for (const f of G.foes) { if (Math.hypot(f.x - t.x, f.y - t.y) > J.range) continue; let n = 0; for (const o of G.foes) if (Math.hypot(o.x - f.x, o.y - f.y) <= J.r) n++; if (n > bn) { bn = n; best = f; } }
  if (!best) { t.jumpT = 0.5; return false; }
  t.jump = { t: 0, x0: t.x, y0: t.y, x1: best.x, y1: best.y, hit: false }; t.face = best.x >= t.x ? 1 : -1; sfx('jump'); return true;
}
function jumpStep(t, dt) {
  const J = t.jump, D = tdef(t).jump; J.t += dt;
  if (!J.hit && J.t >= 0.45) {
    J.hit = true; const dmg = D.dmg * lvlMul(t) * (1 + TD.rage.perAlly * t.rage);
    for (const f of G.foes) if (Math.hypot(f.x - J.x1, f.y - J.y1) <= D.r + f.r) { strike(t, f, dmg); stunFoe(f, D.stun); }
    ring(J.x1, J.y1, D.r, 'rgba(255,203,61,.95)'); burst(J.x1, J.y1, ['#ffcb3d', '#fff6ea', '#ff7a1a'], 22); pop(J.x1, J.y1 - 70, '¡CHAOS JUMP!', '#ffcb3d', 20); shake(6); sfx('boom');
  }
  if (J.t >= 1.15) { t.jump = null; t.jumpT = D.cd; t.dropT = 0.25; }
}
function finish(win) {
  if (G.over) return; G.over = true; G.place = null; G.sel = null;
  if (G.vs) { const w = G.vsCur === 'ai'; setTimeout(() => showVsResult(w), 800); return; }   // en VS gana quien tumba la base del otro
  const L = G.level, st = win ? (G.lives >= TD.baseHp * 0.9 ? 3 : G.lives >= TD.baseHp / 2 ? 2 : 1) : 0;
  const first = win && !starsOf(L.id), first3 = win && st === 3 && starsOf(L.id) < 3;
  cierraRetos(win, { jefe: !!L.boss, estrellas: Math.max(0, st - starsOf(L.id)), vida: G.lives, camino: G.route.length });   // misiones y logros
  G.rw = campReward(L, win, st, first, first3) + passMatch(win);
  if (win && st > starsOf(L.id)) { SAVE.stars[L.id] = st; saveGame(); }
  setTimeout(() => showResult(win, st, first), win ? 900 : 600);
}

/* =========================================================
   MODO VS: tú contra un rival que lleva el juego. Cada uno defiende su campo y manda unidades al del otro.
   Los dos campos usan el mismo motor: el estado de un campo se guarda y se carga en G para simularlo o dibujarlo.
   ========================================================= */
const BOARD_F = ['gold', 'lives', 'foes', 'towers', 'projs', 'parts', 'nums', 'spawnQ', 'spawnT', 'route', 'kills', 'fac', 'efac', 'shield', 'shieldT', 'denHitT', 'denT', 'boss', 'teamDmg', 'teamSpd', 'shake', 'hpMul'];
function saveBoard(B) { for (const k of BOARD_F) B[k] = G[k]; B.block.set(BLOCK); B.dist = DIST; }
function loadBoard(B, who) { for (const k of BOARD_F) G[k] = B[k]; BLOCK.set(B.block); DIST = B.dist; G.vsCur = who; }
// fac: la raza que defiende ese campo · efac: la raza de las unidades que le llegan (la del otro jugador)
const newBoard = (fac, efac) => ({ gold: VS.gold, lives: TD.baseHp, foes: [], towers: [], projs: [], parts: [], nums: [], spawnQ: [], spawnT: 0, route: [], kills: 0, fac, efac, shield: fac === 'ciber' ? PASSIVES.ciber.amt : 0, shieldT: 0, denHitT: 0, denT: 0,
  boss: null, teamDmg: 1, teamSpd: 0, shake: 0, hpMul: 1, block: new Uint8Array(NCELL), dist: null, income: VS.income, sent: 0 });
const VS_LEVEL = { id: 'VS', name: 'Modo VS', hp: 1, growth: 0, bud: 1 };
const sendCost = k => Math.max(10, Math.round(FOES[k].cost * VS.sendCost / 5) * 5);
const sendIncome = k => Math.max(1, Math.round(sendCost(k) * VS.incomeRate));
function startVS(diff) {
  G.rt = {};
  const fac = facNow(), rival = pick(FACTION_ORDER.filter(f => f !== fac && TOWERS[f]));
  const me = newBoard(fac, rival), ai = newBoard(rival, fac);
  // el rival empieza con una línea vertical en el centro (los enemigos la recorren entera y todas las torres les pegan)
  // y luego la convierte en un laberinto en serpentina
  const plan = [], mid = (COLS - 1) / 2;
  for (const r of [6, 7, 5, 4, 3, 8, 9, 10, 2, 11, 12]) plan.push([mid, r]);   // la 6.ª (su líder) cae en una fila de muro, que nunca se vende
  // después, muro a muro: antes de cerrar cada fila horizontal vende las torres del centro que taparían el pasillo de encima,
  // para que el camino pase de bajar recto a hacer giros de lado a lado
  [2, 5, 8, 11].forEach((r, ri) => {
    if (ri) for (const sr of [r - 2, r - 1]) plan.push(['vender', mid, sr]);
    const cols = []; for (let c = 0; c < COLS; c++) if (ri % 2 ? c !== 0 : c !== COLS - 1) cols.push(c); cols.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)); cols.forEach(c => plan.push([c, r]));
  });
  plan.push(['vender', mid, 12]);
  Object.assign(G, { screen: 'play', level: VS_LEVEL, wave: 1, waves: 1, inWave: true, nextT: 0, place: null, ghost: null, sel: null, over: false, paused: false, trayMode: 'build' });
  G.vs = { me, ai, view: 'me', t: 0, tickT: VS.tick, stolen: 0, diff, aiT: 1.5, plan, pi: 0, n: 0, def: 0, snd: 0, defDone: false };
  me.ulvl = {}; ai.ulvl = {};   // nivel de cada unidad dentro de esta partida
  loadBoard(ai, 'ai'); reflow(); saveBoard(ai); loadBoard(me, 'me'); reflow();
  BG = bgOf(fac); hidePanel(); showScreen(null); buildTray(); hud();
  banner('VS ' + FACTIONS[rival].name.toUpperCase());
}
// un paso de la partida: tu campo, luego el del rival
function vsUpdate(dt) {
  const V = G.vs; V.t += dt; const hp = Math.pow(2, V.t / VS.hpDouble);
  V.tickT -= dt;
  if (V.tickT <= 0) { V.tickT += VS.tick; G.gold += V.me.income; V.ai.gold += Math.round(V.ai.income * VS.ai[V.diff]); num(70, 96, '+' + V.me.income + ' de ingresos', '#ffcb3d', 15); if (V.view === 'me') sfx('coin'); }
  G.hpMul = hp; update(dt); vsSteal(V.ai);
  if (G.over) return;
  saveBoard(V.me); loadBoard(V.ai, 'ai');
  G.hpMul = hp; V.aiT -= dt; if (V.aiT <= 0) { V.aiT = 0.8; aiThink(); }
  update(dt); G.t -= dt; vsSteal(V.me);
  saveBoard(V.ai); loadBoard(V.me, 'me');
}
// lo que tus unidades le quitan a la base rival se lo queda la tuya (y al revés)
function vsSteal(to) { const V = G.vs; if (V.stolen > 0) { to.lives = Math.min(VS.maxHp, to.lives + V.stolen * VS.steal); V.stolen = 0; } }
function vsSend(k) {
  const V = G.vs, c = sendCost(k); if (G.over || G.gold < c) return false;
  if (V.ai.spawnQ.length >= VS.queue) { num(270, 720, 'COLA LLENA', '#ff4b5c', 14); return false; }
  G.gold -= c; xpPlay(k); cuenta('envio'); cuenta('caos', c); V.me.income += sendIncome(k); V.me.sent++; V.ai.spawnQ.push({ k, gap: VS.gap, lvl: V.me.ulvl[k] || 1 });
  num(270, 720, '+' + sendIncome(k) + ' ingresos', '#ffcb3d', 14); sfx('horn'); return true;
}
// mejorar una unidad dentro de la partida: las que envíes a partir de ahora salen más duras y pegan más a la base
const unitUpCost = (k, lvl) => Math.round(sendCost(k) * VS.upCost[lvl] / 5) * 5;
function vsUpgrade(k) {
  const V = G.vs, l = V.me.ulvl[k] || 1, c = unitUpCost(k, l); if (G.over || l >= TD.maxLevel) return false;
  if (G.gold < c) { num(270, 720, 'FALTA CAOS', '#ffcb3d', 14); return false; }
  G.gold -= c; V.me.ulvl[k] = l + 1; num(270, 720, CFG.cards[k].name + ' · NIVEL ' + (l + 1), '#c58cff', 15); sfx('up'); return true;
}
function unitLevel(f, lvl) {
  const m = 1 + VS.upHp * (lvl - 1);
  f.hp = f.maxHp = Math.round(f.maxHp * m); f.shMax = Math.round(f.shMax * m); f.sh = f.shMax; f.leakM = 1 + VS.upLeak * (lvl - 1); f.ulvl = lvl; f.sc *= 1 + 0.07 * (lvl - 1);
}
// el rival: reparte su oro entre defenderse y mandarte unidades
function aiThink() {
  const V = G.vs, fac = G.fac, ks = Object.keys(TOWERS[fac]), lead = ks[0], rest = ks.slice(1), cheap = rest[0];
  for (let guard = 0; guard < 6; guard++) {
    const threat = G.foes.length > 8 || G.lives < TD.baseHp * 0.7;
    const early = V.t < VS.aiGrace || V.n < 5;   // al principio solo se defiende, para que te dé tiempo a montar algo
    if (!V.defDone && (early || threat || V.def <= V.snd * VS.aiDef)) {
      if (V.pi < V.plan.length && V.plan[V.pi][0] === 'vender') {
        const [, sc, sr] = V.plan[V.pi], t = G.towers.find(o => o.cell === idx(sc, sr)); V.pi++;
        if (t && !tdef(t).leader) sell(t);
      } else if (V.pi < V.plan.length) {
        let k = V.n === 5 ? lead : V.n < 4 ? cheap : rest[(V.n * 7 + 3) % rest.length];
        if (G.gold < TOWERS[fac][k].cost) { if (G.gold >= TOWERS[fac][cheap].cost) k = cheap; else return; }
        const [c, r] = V.plan[V.pi], why = whyNot(c, r);
        if (!why && build(k, c, r)) { V.pi++; V.n++; V.def += TOWERS[fac][k].cost; } else if (why && why !== 'enemigo') V.pi++; else return;
      } else {
        const t = G.towers.filter(o => o.lvl < TD.maxLevel).sort((a, b) => a.lvl - b.lvl)[0]; if (!t) { V.defDone = true; continue; }
        const c = upCost(t); if (G.gold < c) return; upgrade(t); V.def += c;
      }
    } else {
      const opts = FACTIONS[fac].units.filter(k => sendCost(k) <= G.gold).sort((a, b) => sendCost(b) - sendCost(a)); if (!opts.length) return;
      if (early || V.me.spawnQ.length >= VS.queue) return;
      const k = opts[(Math.random() * Math.min(3, opts.length)) | 0], c = sendCost(k);
      // de vez en cuando, en vez de enviar, mejora la unidad que iba a mandar
      const ul = V.ai.ulvl[k] || 1, uc = unitUpCost(k, ul);
      if (ul < TD.maxLevel && G.gold >= uc && Math.random() < VS.aiUp) { G.gold -= uc; V.ai.ulvl[k] = ul + 1; V.snd += uc; continue; }
      G.gold -= c; V.ai.income += sendIncome(k); V.ai.sent++; V.snd += c; V.me.spawnQ.push({ k, gap: VS.gap, lvl: ul });
    }
  }
}
function vsView(v) {
  const V = G.vs; V.view = v; G.place = null; G.ghost = null; G.sel = null; hidePanel(); hud();
}
/* ---------- fusión de torres en contacto ---------- */
// dos torres iguales, del mismo nivel y pegadas (arriba, abajo o a los lados) se pueden fusionar en una de un nivel más
function fuseMate(t) {
  if (t.lvl >= TD.fuseMax || tdef(t).leader) return null;
  const c = t.cell % COLS, r = (t.cell / COLS) | 0;
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dc, nr = r + dr; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue; const o = G.towers.find(o => o.cell === idx(nc, nr)); if (o && o.k === t.k && o.lvl === t.lvl && o.fac === t.fac) return o; }
  return null;
}
function fuse(t) {
  const o = fuseMate(t); if (!o) return;
  G.towers = G.towers.filter(x => x !== o); BLOCK[o.cell] = 0; reflow();
  t.lvl++; t.spent += o.spent; t.dropT = 0.2; cuenta('fusion'); if (t.lvl >= TD.fuseMax) cuenta('nivel5');
  puff(o.x, o.y, '#d9b77e', 12); ring(t.x, t.y, 46, 'rgba(197,140,255,.95)'); burst(t.x, t.y - 20, ['#c58cff', '#ffcb3d', '#fff6ea'], 18); pop(t.x, t.y - 54, '¡FUSIÓN! NIVEL ' + t.lvl, '#c58cff', 16); sfx('up');
}

/* =========================================================
   EFECTOS
   ========================================================= */
const num = (x, y, s, col, size = 14) => G.nums.push({ x, y, s: String(s), col, size, t: 0, life: 0.9 });
// los avisos («¡CHAOS JUMP!», «¡DESPEDIDO!»…) salen encima o, si lo eliges en Opciones, en la caja de abajo a la derecha
const pop = (x, y, s, col, size = 18) => { if (SAVE.feed && G.screen === 'play' && (!G.vs || G.vsCur === G.vs.view)) feedAdd(s, col); else G.nums.push({ x, y, s, col, size, t: 0, life: 1.3, big: true }); };
const ring = (x, y, r, col) => G.parts.push({ kind: 'ring', x, y, r, col, t: 0, life: 0.35 });
const spark = (x, y, col) => G.parts.push({ kind: 'dot', x, y, col, r: 4, t: 0, life: 0.18 });
const shake = n => { if (!REDUCED && SAVE.shake !== false) G.shake = Math.max(G.shake || 0, n); };
function puff(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = rand(20, 70); G.parts.push({ kind: 'dot', x, y: y - 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.5 - 20, col, r: rand(2, 4.5), t: 0, life: rand(0.3, 0.55) }); } }
function burst(x, y, cols, r) { for (let i = 0; i < 8 + r * 0.4; i++) { const a = Math.random() * Math.PI * 2, s = rand(40, 130); G.parts.push({ kind: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 260, col: pick(cols), r: rand(2, 4), t: 0, life: rand(0.35, 0.6) }); } }
function slash(x, y, crit) { G.parts.push({ kind: 'slash', x, y, col: crit ? '#ffcb3d' : '#fff6ea', r: crit ? 20 : 13, a: rand(-0.6, 0.6), t: 0, life: 0.18 }); if (crit) pop(x, y - 22, '¡ZAS!', '#ffcb3d', 17); }
function boom(x, y, r, kind) { ring(x, y, r, kind === 'trash' ? 'rgba(160,220,90,.95)' : 'rgba(255,150,60,.95)'); burst(x, y, kind === 'trash' ? ['#7a8b5a', '#a3c464', '#5a4a3a'] : ['#ff7a1a', '#ffd34d', '#5a3a20'], r * 0.5); sfx('boom'); }
function banner(s) { const b = $('#banner'); b.textContent = s; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

/* =========================================================
   DIBUJO
   ========================================================= */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let SCALE = 1, DPR = 1, BG = null;
function fit() {
  SCALE = Math.min(innerWidth / W, innerHeight / H); DPR = Math.min(2.5, window.devicePixelRatio || 1);
  const st = $('#stage'); st.style.width = W * SCALE + 'px'; st.style.height = H * SCALE + 'px';
  cv.width = Math.round(W * SCALE * DPR); cv.height = Math.round(H * SCALE * DPR);
  $('#ui').style.transform = `scale(${SCALE})`;
}

;
// Fans of TD · Dibujo: el fondo del campo, las torres, los enemigos, los disparos y el tablero
'use strict';

function buildTDBackground(fac) {
  const TH = THEMES[fac] || THEMES.animales;
  const c0 = document.createElement('canvas'); c0.width = W * BG_RES; c0.height = H * BG_RES;
  const c = c0.getContext('2d'); c.scale(BG_RES, BG_RES); c.lineJoin = 'round'; c.lineCap = 'round';
  const R = mulberry32(37), r = (a, b) => a + R() * (b - a);
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fae69'); g.addColorStop(0.25, TH.grad[0]); g.addColorStop(0.6, TH.grad[1]); g.addColorStop(1, TH.grad[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let y = 60; y < H; y += 44) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, y, W, 22); }
  c.lineWidth = 1.2;
  for (let i = 0; i < 3000; i++) { const px = r(0, W), py = r(60, 800); c.strokeStyle = TH.greens[(R() * TH.greens.length) | 0]; c.globalAlpha = r(0.35, 0.75); c.beginPath(); c.moveTo(px, py); c.lineTo(px + r(-1.5, 1.5), py - r(2.5, 5.5)); c.stroke(); }
  c.globalAlpha = 1;
  // la plaza de Microblizz se come el prado alrededor de la sede
  const edge = px => 146 + Math.sin(px * 0.045) * 6 + Math.sin(px * 0.13) * 3 + (Math.abs(px - 270) < 130 ? 22 * Math.cos(((px - 270) / 130) * Math.PI / 2) : 0);
  c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let px = W; px >= 0; px -= 6) c.lineTo(px, edge(px)); c.closePath(); c.fillStyle = '#a9b1bf'; c.fill(); c.clip();
  c.strokeStyle = 'rgba(70,80,100,.22)'; c.lineWidth = 1; c.beginPath(); for (let px = 0; px <= W; px += 26) { c.moveTo(px, 0); c.lineTo(px, 240); } for (let py = 0; py <= 240; py += 26) { c.moveTo(0, py); c.lineTo(W, py); } c.stroke();
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(60,70,95,${r(0.05, 0.13)})`; c.fillRect(Math.floor(r(0, 21)) * 26, Math.floor(r(0, 9)) * 26, 26, 26); }
  c.restore();
  c.beginPath(); for (let px = 0; px <= W; px += 6) px ? c.lineTo(px, edge(px)) : c.moveTo(px, edge(px)); c.strokeStyle = '#7d8597'; c.lineWidth = 3; c.stroke();
  const sky = c.createLinearGradient(0, 0, 0, 62); sky.addColorStop(0, '#24133a'); sky.addColorStop(1, '#5b4a80'); c.fillStyle = sky; c.fillRect(0, 0, W, 62);
  let bx = -10; while (bx < W) { const bw = r(34, 64), bh = r(26, 58); c.fillStyle = '#41506f'; c.fillRect(bx, 62 - bh, bw, bh); c.strokeStyle = OL; c.lineWidth = 1.5; c.strokeRect(bx, 62 - bh, bw, bh); c.fillStyle = 'rgba(255,230,140,.55)'; for (let wy = 62 - bh + 6; wy < 56; wy += 9) for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) if (R() < 0.45) c.fillRect(wx, wy, 4, 4); bx += bw + 2; }
  c.fillStyle = '#5a6582'; c.fillRect(0, 60, W, 5);
  // la explanada de tierra: todo el ancho de la pantalla es camino, y lo cierras tú con torres
  const top = GY - 8;
  c.fillStyle = 'rgba(115,80,42,.55)'; c.fillRect(0, top - 5, W, GY1 - top + 10);
  c.fillStyle = '#d9b77e'; c.fillRect(0, top, W, GY1 - top);
  for (let i = 0; i < NCELL; i++) if (((i % COLS) + ((i / COLS) | 0)) % 2) { c.fillStyle = 'rgba(150,105,55,.10)'; c.fillRect(ccx(i) - CELL / 2, ccy(i) - CELL / 2, CELL, CELL); }
  for (let k = 0; k < 2600; k++) { c.fillStyle = R() < 0.5 ? '#b8935e' : '#ead3a3'; c.beginPath(); c.ellipse(r(0, W), r(top, GY1), r(1, 2.4), r(0.8, 1.6), 0, 0, Math.PI * 2); c.fill(); }
  for (let k = 0; k < 40; k++) { const px = r(8, W - 8), py = r(top + 6, GY1 - 6); shape(c, el(px, py, r(2.5, 4.5), r(2, 3)), '#a88a62', 1.1); }
  // la entrada de Microblizz y el sendero hasta La Madriguera
  const gw = (GRID.gate + 0.5) * CELL;
  c.fillStyle = '#d9b77e'; c.fillRect(HQ.x - gw, top - 30, gw * 2, 34);
  c.beginPath(); c.moveTo(DEN.x - gw, GY1 - 2); c.lineTo(DEN.x + gw, GY1 - 2); c.lineTo(DEN.x + gw * 0.8, GY1 + 40); c.lineTo(DEN.x - gw * 0.8, GY1 + 40); c.closePath(); c.fillStyle = 'rgba(115,80,42,.55)'; c.fill();
  c.fillStyle = '#d9b77e'; c.fillRect(DEN.x - gw + 4, GY1 - 4, gw * 2 - 8, 38);
  // flores y setas en la hierba de abajo
  const fcols = ['#ffffff', '#ffd84d', '#ff8fb1', '#b98cff'];
  for (let i = 0; i < 40; i++) { const px = r(10, W - 10), py = r(GY1 + 12, 790); if (Math.abs(px - DEN.x) < gw + 6) continue; const col = fcols[(R() * 4) | 0]; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; dot(c, px + Math.cos(a) * 2.3, py + Math.sin(a) * 2.3, 1.7, col); } dot(c, px, py, 1.3, '#ffb020'); }
  for (let i = 0; i < 6; i++) { const px = r(20, W - 20), py = r(GY1 + 22, 785); if (Math.abs(px - DEN.x) < gw + 14) continue; shape(c, rr(px - 2.2, py - 7, 4.4, 7, 1.5), '#f3e6cc', 1.3); shape(c, c2 => { c2.moveTo(px - 7, py - 6); c2.quadraticCurveTo(px, py - 16, px + 7, py - 6); c2.closePath(); }, TH.cap, 1.4); dot(c, px - 2.5, py - 9, 1.2, TH.capDot); dot(c, px + 2, py - 10.5, 1, TH.capDot); }
  paintLight(c);
  return c0;
}
function drawSpr(key, x, y, sc, face, o = {}) {
  const s = SPR[key]; if (!s) return; const T = TYPES[key];
  ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; ctx.translate(x, y); if (o.ang) ctx.rotate(o.ang * face); ctx.scale(face * sc * (o.sx || 1), sc * (o.sy || 1));
  ctx.drawImage(s.c, -s.ax, -s.ay, s.wd, s.ht);
  if (T && T.foot && CFG.units[key]) { const r = CFG.units[key].r, l = o.walk != null ? Math.sin(o.walk) * 2.2 : 0; for (const [fx, lift] of [[-0.4, Math.max(0, l)], [0.4, Math.max(0, -l)]]) { ctx.beginPath(); ctx.ellipse(fx * r, -1 - lift, r * 0.3, r * 0.19, 0, 0, Math.PI * 2); ctx.fillStyle = T.foot; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = OL; ctx.stroke(); } }
  if (o.flash > 0) { ctx.globalAlpha = o.flash; ctx.drawImage(s.w, -s.ax, -s.ay, s.wd, s.ht); }
  if (o.grey) { ctx.globalAlpha = 0.55; ctx.drawImage(s.g || s.w, -s.ax, -s.ay, s.wd, s.ht); }
  ctx.restore();
}
function drawStump(x, y, t) {
  ctx.fillStyle = 'rgba(20,10,30,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 3, TOWER_R + 3, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y + 2, TOWER_R, 7.5, 0, 0, Math.PI); ctx.lineTo(x - TOWER_R, y - 3); ctx.closePath(); ctx.fillStyle = '#7a4d1c'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OL; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y - 3, TOWER_R, 7.5, 0, 0, Math.PI * 2); ctx.fillStyle = '#d9a35e'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y - 3, TOWER_R * 0.55, 4, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(122,77,28,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (t && t.lvl > 1) for (let i = 0; i < t.lvl - 1; i++) { ctx.save(); ctx.translate(x + (i - (t.lvl - 2) / 2) * (t.lvl > 3 ? 9 : 14), y + 7); ctx.beginPath(); starPath(ctx, 0, 0, 5.5, 2.4); ctx.fillStyle = '#ffcb3d'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore(); }
}
const TSCALE = { bunny: 0.82, mechavaca: 0.82, junkcoon: 0.95 };
const tscale = k => TSCALE[k] || (CFG.units[k].r >= 21 ? 0.8 : CFG.units[k].r >= 18 ? 0.86 : 1);
// las cartas que en el original sacan varias unidades se dibujan como un grupito en la peana
function drawUnits(k, x, y, sc, face, o, n) {
  if (n === 2) { drawSpr(k, x - 8, y - 1, sc * 0.82, face, o); drawSpr(k, x + 8, y + 2, sc * 0.82, face, o); }
  else if (n === 3) { drawSpr(k, x - 10, y - 3, sc * 0.72, face, o); drawSpr(k, x + 10, y - 2, sc * 0.72, face, o); drawSpr(k, x, y + 3, sc * 0.72, face, o); }
  else drawSpr(k, x, y, sc, face, o);
}
// proyectiles de las razas: [color, radio, forma]
const SHOTS = { shadow: ['#9b6bff', 5], frost: ['#9fe8ff', 5], wave: ['#e6dcff', 6, 'ring'], clip: ['#ff5ea8', 4], arrow: ['#ffe9a8', 2.5, 'line'], venom: ['#8fe36a', 5], bullet: ['#ffe14d', 2.5, 'line'], code: ['#7dffb0', 4],
  snipe: ['#ff5ea8', 3, 'line'], shell: ['#5a6582', 6], card: ['#fff6ea', 5, 'rect'], gif: ['#ffb347', 4, 'rect'], note: ['#c58cff', 5], disc: ['#cfd6e6', 6, 'ring'], paper: ['#f3e6cc', 5, 'rect'], missile: ['#ff7a1a', 5],
  skull: ['#f3ecd8', 7], drone: ['#8fc2ff', 7], coin: ['#ffcb3d', 6], dog: ['#f0b35a', 7] };
function drawTower(t) {
  const D = tdef(t), sc = tscale(t.k) * (t.mut.scale || 1);
  // RABIA: brillo naranja que crece con los aliados cercanos (como en el original)
  if (t.rage > 0 && !SAVE.noBadges) { const k = t.rage / TD.rage.max, pulse = 0.85 + 0.15 * Math.sin(G.t * 8 + t.id), R = TOWER_R * (1.5 + k * 0.8); const g = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, R); g.addColorStop(0, `rgba(255,120,40,${(0.25 + 0.4 * k) * pulse})`); g.addColorStop(1, 'rgba(255,60,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(t.x, t.y, R, R * 0.5, 0, 0, Math.PI * 2); ctx.fill(); }
  if (D.aura && t.stunT <= 0) { ctx.save(); ctx.globalAlpha = 0.3 + 0.1 * Math.sin(G.t * 3); ctx.strokeStyle = '#9ef07a'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -G.t * 12; ctx.beginPath(); const ar = D.aura.r || rangeOf(t); ctx.ellipse(t.x, t.y, ar, ar * 0.92, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (t.hasteT > 0) { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#ffcb3d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(t.x, t.y, TOWER_R + 4, 10, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  drawStump(t.x, t.y, t);
  if (t.jump) return;   // el conejo está en el aire: se dibuja aparte
  let sx = 1, sy = 1, ang = 0, x = t.x, z = 0;
  if (t.dropT > 0) { const k = t.dropT / 0.35; z = k * k * 60; }
  if (t.atkT > 0) { const k = Math.sin((t.atkT / 0.22) * Math.PI); ang = 0.25 * k; sx = 1 + 0.12 * k; sy = 1 - 0.08 * k; x += t.face * 3 * k; }
  else { const br = Math.sin(G.t * 3 + t.id * 1.7) * 0.025; sy = 1 + br; sx = 1 - br * 0.6; }
  const o = { sx, sy, ang, grey: t.stunT > 0 };
  drawUnits(t.k, x, t.y - 3 - z, sc, t.face, o, D.n);
  if (t.stunT > 0) { otxt(ctx, (t.stunTxt || '¡DESPEDIDO!').replace(/[¡!]/g, ''), t.x, t.y - 62, 11, '#fff6ea'); for (let i = 0; i < 3; i++) { const a = G.t * 4 + i * 2.1; dot(ctx, t.x + Math.cos(a) * 14, t.y - 50 + Math.sin(a) * 4, 2.4, '#ffcb3d'); } }
}
function drawBunnyJump(t) {
  const J = t.jump, k = Math.min(1, J.t / 0.45), back = J.t > 0.7 ? Math.min(1, (J.t - 0.7) / 0.45) : 0;
  let x, y, z;
  if (!J.hit) { x = lerp(J.x0, J.x1, k); y = lerp(J.y0, J.y1, k); z = Math.sin(k * Math.PI) * 120; }
  else if (back > 0) { x = lerp(J.x1, J.x0, back); y = lerp(J.y1, J.y0, back); z = Math.sin(back * Math.PI) * 90; }
  else { x = J.x1; y = J.y1; z = 0; }
  ctx.fillStyle = 'rgba(20,10,30,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  drawSpr('bunny', x, y - z, 0.82, t.face, { ang: !J.hit ? k * 0.6 : 0 });
}
function drawFoe(f) {
  ctx.fillStyle = 'rgba(20,10,30,.3)'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, f.r * 1.05, f.r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d9bff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, f.r * 0.95, f.r * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
  if (f.slowT > 0) { ctx.strokeStyle = '#a3c464'; ctx.lineWidth = 3; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, f.r * 1.25, f.r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  if (f.markT > 0) { ctx.strokeStyle = '#ff4b5c'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, f.r * 1.5, f.r * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  const T = TYPES[f.art] || {}, moving = f.stunT <= 0, z = moving ? Math.abs(Math.sin(f.walk)) * 2.4 * (f.r / 14) : 0;
  const ang = moving ? 0.05 + Math.sin(f.walk) * 0.06 : Math.sin(G.t * 11 + f.id) * 0.07;
  if (f.fog > 0) ctx.globalAlpha = 0.45;
  const lg = f.lunge > 0 ? Math.sin((f.lunge / 0.25) * Math.PI) * 6 : 0;
  drawSpr(f.art, f.x + f.face * lg, f.y - z - (T.hover ? 4 + Math.sin(G.t * 4 + f.id) * 1.5 : 0), f.sc, f.face, { ang, walk: moving ? f.walk : null, flash: f.hitT > 0 ? (f.hitT / 0.12) * 0.9 : 0 });
  if (f.stunT > 0) for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.1; dot(ctx, f.x + Math.cos(a) * 12, f.y - topOf(f) - 6 + Math.sin(a) * 3, 2.2, '#ffcb3d'); }
  ctx.globalAlpha = 1;
  if (f.mutCol && !SAVE.noBadges) dot(ctx, f.x, f.y - topOf(f) - 3, 3.2, f.mutCol);
  if (f.ulvl > 1 && !SAVE.noBadges) for (let i = 0; i < f.ulvl - 1; i++) { ctx.beginPath(); starPath(ctx, f.x + (i - (f.ulvl - 2) / 2) * 9, f.y - topOf(f) - 16, 4.6, 2); ctx.fillStyle = '#ffcb3d'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL; ctx.stroke(); }
  if (f.sh > 0) { ctx.strokeStyle = 'rgba(95,227,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y - topOf(f) * 0.45, f.r * 1.25, topOf(f) * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (f.hp < f.maxHp && !FOES[f.k].boss) { const w = Math.max(24, f.r * 2.2), y = f.y - topOf(f) - 8; ctx.fillStyle = OL; ctx.fillRect(f.x - w / 2 - 1.5, y - 1.5, w + 3, 7); ctx.fillStyle = '#173d8f'; ctx.fillRect(f.x - w / 2, y, w, 4); ctx.fillStyle = '#2e8bff'; ctx.fillRect(f.x - w / 2, y, w * Math.max(0, f.hp / f.maxHp), 4); }
}
function drawProj(p) {
  const S = SHOTS[p.kind];
  if (S) {
    const [col, r, shp] = S; ctx.save(); ctx.translate(p.x, p.y);
    if (shp === 'line') { ctx.rotate(p.ang || 0); line(ctx, [-r * 3, 0, r * 2, 0], OL, r + 3); line(ctx, [-r * 3, 0, r * 2, 0], col, r); }
    else if (shp === 'rect') { ctx.rotate(p.rot || 0); shape(ctx, rr(-r, -r * 0.75, r * 2, r * 1.5, 1.5), col, 1.4); }
    else if (shp === 'ring') { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 2.6; ctx.strokeStyle = col; ctx.stroke(); }
    else { dot(ctx, 0, 0, r + 1.6, OL); dot(ctx, 0, 0, r, col); dot(ctx, -r * 0.3, -r * 0.3, r * 0.35, 'rgba(255,255,255,.7)'); }
    ctx.restore(); return;
  }
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
  if (p.kind === 'nut') { shape(ctx, el(0, 1, 4, 4.6), '#a0612b', 1.4); shape(ctx, el(0, -2.5, 4.6, 2.4), '#5a3a20', 1.2); }
  else if (p.kind === 'dyn') { shape(ctx, rr(-3.2, -7, 6.4, 14, 1.6), '#e2463b', 1.4); line(ctx, [0, -7, 2, -11], OL, 1.4); dot(ctx, 2.2, -11.5, 2 + Math.random() * 1.5, '#ffd34d'); }
  else if (p.kind === 'trash') { shape(ctx, el(0, 0, 7, 6.5), '#3b4252', 1.6); shape(ctx, poly(-2, -6, 2, -6, 3, -10, -3, -10), '#3b4252', 1.2); dot(ctx, -2, -1, 1.6, 'rgba(255,255,255,.35)'); }
  else if (p.kind === 'letter') { ctx.rotate(-(p.rot || 0) + Math.sin(p.t * 20) * 0.3); shape(ctx, rr(-8, -5.5, 16, 11, 1.5), '#fff6ea', 1.4); line(ctx, [-8, -5, 0, 1, 8, -5], OL, 1.2); }
  ctx.restore();
  if (p.kind === 'letter') { const k = Math.min(1, p.t / p.dur); p.x = lerp(p.x, p.tx, k * 0.25); p.y = lerp(p.y, p.ty, k * 0.25); }
}
function draw() {
  const V = G.vs;
  if (V && G.screen === 'play' && V.view === 'ai') { saveBoard(V.me); loadBoard(V.ai, 'ai'); drawBoard(); loadBoard(V.me, 'me'); }
  else drawBoard();
}
function drawBoard() {
  ctx.setTransform(SCALE * DPR, 0, 0, SCALE * DPR, 0, 0);
  if (G.screen !== 'play' || !BG) { ctx.fillStyle = '#150b21'; ctx.fillRect(0, 0, W, H); if (BG) ctx.drawImage(BG, 0, 0, W, H); return; }
  const sh = G.shake || 0; if (sh) ctx.translate(rand(-sh, sh) * 0.4, rand(-sh, sh) * 0.4);
  ctx.drawImage(G.vs ? bgOf(G.fac) : BG, 0, 0, W, H);
  // la sede de Microblizz arriba y La Madriguera abajo (arte del original)
  drawSpr(FACTIONS[G.efac].skin + '_base', HQ.x, HQ.y - 6, 0.62, 1);
  // mientras eliges dónde poner una torre: las casillas, la casilla elegida y cómo quedaría el camino
  const gh = G.place && G.ghost;
  if (G.place) {
    ctx.save(); ctx.strokeStyle = 'rgba(90,58,32,.28)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let c = 0; c <= COLS; c++) { ctx.moveTo(GX + c * CELL, GY); ctx.lineTo(GX + c * CELL, GY1); }
    for (let r = 0; r <= ROWS; r++) { ctx.moveTo(GX, GY + r * CELL); ctx.lineTo(GX + COLS * CELL, GY + r * CELL); }
    ctx.stroke(); ctx.restore();
  }
  if (gh) { ctx.fillStyle = G.ghost.ok ? 'rgba(255,255,255,.28)' : 'rgba(255,75,92,.35)'; ctx.fillRect(G.ghost.x - CELL / 2, G.ghost.y - CELL / 2 - 6, CELL, CELL); }
  drawRoute(gh && G.ghost.route ? G.ghost.route : G.route, gh && G.ghost.route ? '#ffcb3d' : 'rgba(255,246,234,.75)');
  // lo que hay que pintar ordenado por altura
  const list = [...G.towers.map(t => ({ y: t.y, f: () => drawTower(t) })), ...G.foes.map(f => ({ y: f.y, f: () => drawFoe(f) })), { y: DEN.y - 70, f: () => drawDen() }];
  list.sort((a, b) => a.y - b.y); for (const e of list) e.f();
  // rango de la torre elegida o de la que vas a poner
  const rs = G.sel || (G.ghost && G.place ? { x: G.ghost.x, y: G.ghost.y, ghost: true } : null);
  if (rs) {
    const R = rs.ghost ? TOWERS[G.fac][G.place].range : rangeOf(rs), ok = rs.ghost ? G.ghost.ok : true;
    ctx.save(); ctx.fillStyle = ok ? 'rgba(255,255,255,.14)' : 'rgba(255,75,92,.18)'; ctx.strokeStyle = ok ? 'rgba(255,255,255,.85)' : 'rgba(255,75,92,.9)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.ellipse(rs.x, rs.y, R, R * 0.92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    if (rs.ghost) { ctx.globalAlpha = 0.75; drawStump(rs.x, rs.y); drawUnits(G.place, rs.x, rs.y - 3, tscale(G.place), 1, {}, TOWERS[G.fac][G.place].n); ctx.globalAlpha = 1; }
  }
  for (const t of G.towers) if (t.jump) drawBunnyJump(t);
  for (const p of G.projs) drawProj(p);
  for (const q of G.parts) {
    const k = q.t / q.life;
    if (q.kind === 'ring') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = q.col; ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * (0.4 + 0.6 * k), q.r * (0.4 + 0.6 * k) * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (q.kind === 'bolt') { ctx.globalAlpha = 1 - k; const dx = q.x2 - q.x, dy = q.y2 - q.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; ctx.beginPath(); ctx.moveTo(q.x, q.y); for (let i = 1; i < 4; i++) { const o = Math.sin(q.x * 0.7 + i * 2.3 + q.y) * 7; ctx.lineTo(q.x + dx * i / 4 + nx * o, q.y + dy * i / 4 + ny * o); } ctx.lineTo(q.x2, q.y2); ctx.lineJoin = 'round'; ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = q.col; ctx.lineWidth = 3; ctx.stroke(); }
    else if (q.kind === 'slash') { ctx.globalAlpha = 1 - k; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, q.r, -2.4, -0.6); ctx.stroke(); ctx.strokeStyle = q.col; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    else { ctx.globalAlpha = 1 - k * 0.7; dot(ctx, q.x, q.y, q.r * (1 - k * 0.5), q.col); }
    ctx.globalAlpha = 1;
  }
  for (const n of G.nums) { ctx.globalAlpha = Math.min(1, (n.life - n.t) * 4); const s = n.big ? n.size * (n.t < 0.12 ? 0.6 + n.t * 3.3 : 1) : n.size; otxt(ctx, n.s, n.x, n.y, s, n.col); ctx.globalAlpha = 1; }
  if (G.boss) { const f = G.boss, w = 300, x = (W - w) / 2, y = 82; ctx.fillStyle = OL; ctx.fillRect(x - 3, y - 3, w + 6, 16); ctx.fillStyle = '#4a1020'; ctx.fillRect(x, y, w, 10); ctx.fillStyle = '#ff4b5c'; ctx.fillRect(x, y, w * Math.max(0, f.hp / f.maxHp), 10); otxt(ctx, foeName(f.k), W / 2, y + 26, 15, '#fff6ea'); }
}
function drawDen() {
  drawSpr(FACTIONS[G.fac].skin + '_base', DEN.x, DEN.y + 14, 0.72, 1, { flash: G.denHitT > 0 ? G.denHitT * 3 : 0 });
  // vida de La Madriguera
  const w = 120, x = DEN.x - w / 2, y = DEN.y + 22, k = Math.min(1, G.lives / TD.baseHp);
  ctx.fillStyle = OL; ctx.fillRect(x - 2, y - 2, w + 4, 11); ctx.fillStyle = '#4a1020'; ctx.fillRect(x, y, w, 7);
  ctx.fillStyle = k > 0.5 ? '#6fd36a' : k > 0.25 ? '#ffcb3d' : '#ff4b5c'; ctx.fillRect(x, y, w * k, 7);
  if (G.fac === 'ciber') { ctx.fillStyle = OL; ctx.fillRect(x - 2, y - 9, w + 4, 8); ctx.fillStyle = '#123a52'; ctx.fillRect(x, y - 7, w, 4); ctx.fillStyle = '#5fe3ff'; ctx.fillRect(x, y - 7, w * (G.shield / PASSIVES.ciber.amt), 4); }
}
// el camino más corto que seguirán los enemigos, con flechitas que avanzan
function drawRoute(route, col) {
  if (!route || route.length < 2) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([2, 9]); ctx.lineDashOffset = -G.t * 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(HQ.x, GY - 14); for (const i of route) ctx.lineTo(ccx(i), ccy(i)); ctx.lineTo(DEN.x, GY1 + 10); ctx.stroke(); ctx.restore();
}

/* =========================================================
   INTERFAZ
   ========================================================= */
function showScreen(id) { if (id !== null) { $('#btn-mode').hidden = true; $('#btn-wave').hidden = true; hidePanel(); } for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; $('#hud').hidden = $('#tray').hidden = id !== null; }
function portrait(cnv, key, h, flip = 1) {
  const k = 3; cnv.width = cnv.clientWidth * k || 180; cnv.height = cnv.clientHeight * k || 180;
  const c = cnv.getContext('2d'); c.scale(k, k); const cw = cnv.width / k, ch = cnv.height / k;
  drawVector(c, key, cw / 2, ch - 4, h || ch * 0.8, flip);
}

;
// Fans of TD · Interfaz: la bandeja de cartas, el marcador, el panel de colocación, los botones y el arranque
'use strict';

function buildTray() {
  const tray = $('#cards'); tray.innerHTML = '';
  if (G.vs && G.trayMode === 'send') {
    // modo VS: las 6 unidades de tu raza, para mandárselas al rival
    for (const k of FACTIONS[G.fac].units) {
      const C = CFG.cards[k], b = document.createElement('button'), l = G.vs.me.ulvl[k] || 1, max = l >= TD.maxLevel; b.className = 'card send r-' + C.rarity; b.dataset.k = k; b.dataset.send = '1';
      b.setAttribute('aria-label', `Enviar ${C.name} de nivel ${l}: ${sendCost(k)} de CAOS, +${sendIncome(k)} de ingresos`);
      b.innerHTML = `<canvas></canvas><span class="nm">${l > 1 ? '★'.repeat(l - 1) + ' ' : ''}+${sendIncome(k)} ingresos</span><span class="cost ol">${sendCost(k)}</span><span class="upg ol${max ? ' max' : ''}" role="button" aria-label="Mejorar ${C.name}">${max ? 'MÁX' : '▲ ' + unitUpCost(k, l)}</span>`;
      tray.appendChild(b); requestAnimationFrame(() => portrait(b.querySelector('canvas'), k, C.rarity === 'epic' ? 40 : 34));
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (e.target.closest('.upg')) { if (vsUpgrade(k)) buildTray(); hud(); return; } vsSend(k); hud(); });
    }
    return;
  }
  for (const k in TOWERS[G.fac]) {
    const D = TOWERS[G.fac][k], C = CFG.cards[k];
    const b = document.createElement('button'); b.className = 'card r-' + C.rarity; b.dataset.k = k; b.setAttribute('aria-label', `${C.name}, ${D.cost} de CAOS`);
    b.innerHTML = `<canvas></canvas><span class="nm">${C.name}</span><span class="cost ol">${D.cost}</span>`;
    tray.appendChild(b);
    requestAnimationFrame(() => portrait(b.querySelector('canvas'), k, C.rarity === 'leader' || C.rarity === 'epic' ? 40 : 34));
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (G.vs && G.vs.view !== 'me') vsView('me'); G.sel = null; hidePanel(); if (G.over) return; if (D.leader && G.towers.some(t => t.k === k)) { showInfo(k); return; } G.placeT = 0; if (G.place === k) { G.place = null; G.ghost = null; } else { G.place = k; G.ghost = null; G.dragging = true; showInfo(k); } refreshTray(); });
  }
}
function showInfo(k) { const C = CFG.cards[k], D = TOWERS[G.fac][k]; $('#info').innerHTML = `<b>${C.name}</b> · ${D.desc}`; $('#info').hidden = false; }
function refreshTray() {
  // ojo: classList.toggle con «undefined» alterna la clase en cada llamada (así parpadeaban las cartas): el segundo valor tiene que ser siempre true o false
  for (const b of document.querySelectorAll('#cards .card')) { const k = b.dataset.k; if (b.dataset.send) { const l = G.vs.me.ulvl[k] || 1; b.classList.toggle('off', G.gold < sendCost(k)); b.querySelector('.upg').classList.toggle('no', l < TD.maxLevel && G.gold < unitUpCost(k, l)); continue; } const D = TOWERS[G.fac][k]; const used = !!D.leader && G.towers.some(t => t.k === k); b.classList.toggle('off', G.gold < D.cost || used); b.classList.toggle('sel', G.place === k); b.classList.toggle('used', !!used); }
  if (!G.place) $('#info').hidden = true;
}
function hud() {
  const V = G.vs, wb = $('#btn-wave');
  setText($('#gold'), G.gold); setText($('#lives'), Math.ceil(G.lives)); $('#ui').classList.toggle('vs', !!V); if ($('#btn-mode').hidden !== !V) $('#btn-mode').hidden = !V;
  if (V) {
    // modo VS: la vida del rival, tu income y el botón para mirar su campo
    setText($('#wave-l'), 'RIVAL ♥'); setText($('#wave'), Math.ceil(V.ai.lives));
    if (wb.hidden !== G.over) wb.hidden = G.over; wb.classList.remove('beat'); setText($('#wave-main'), V.view === 'me' ? 'RIVAL' : 'VOLVER'); setText($('#wave-sub'), V.view === 'me' ? 'ver su campo' : 'a tu campo');
    setText($('#btn-mode'), G.trayMode === 'send' ? 'TORRES' : 'ENVIAR UNIDADES');
    setText($('#btn-speed'), 'x' + G.speed); $('#btn-speed').setAttribute('aria-pressed', String(G.speed > 1));
    setText($('#lvl-name'), (V.view === 'me' ? 'TU CAMPO' : 'CAMPO DE ' + FAC_NAME(V.ai.fac).toUpperCase()) + ` · ingresos +${V.me.income} en ${Math.ceil(V.tickT)} s`);
    refreshTray(); if (G.sel) placePanel(); return;
  }
  setText($('#wave-l'), 'OLEADA'); setText($('#wave-main'), '¡OLEADA!'); setText($('#wave'), `${Math.min(G.wave, G.waves)}/${G.waves}`);
  const can = !G.inWave && G.wave < G.waves && !G.over; if (wb.hidden !== !can) wb.hidden = !can; wb.classList.add('beat');
  if (can) setText($('#wave-sub'), G.wave === 0 ? '¡EMPEZAR!' : Math.ceil(G.nextT) + ' s · +' + Math.round(G.nextT * TD.earlyBonus));
  setText($('#btn-speed'), 'x' + G.speed); $('#btn-speed').setAttribute('aria-pressed', String(G.speed > 1));
  setText($('#lvl-name'), `${G.level.id} · ${G.level.name}` + passiveChip());
  refreshTray(); if (G.sel) placePanel();
}
// lo que lleva ganado la pasiva de la raza, junto al nombre del nivel
function passiveChip() {
  const f = G.fac, pc = v => ' · ' + FACTIONS[f].passive + ' +' + Math.round(v * 100) + ' %';
  if (f === 'streamers') return pc(G.teamSpd);
  if (f === 'heroes') return pc(G.teamDmg - 1);
  if (f === 'gamer') return pc(G.teamDmg - 1);
  if (f === 'ciber') return ' · ESCUDO ' + Math.ceil(G.shield);
  return ' · ' + FACTIONS[f].passive;
}
function placePanel() {
  const t = G.sel, p = $('#panel'), C = CFG.cards[t.k], D = tdef(t), max = t.lvl >= TD.maxLevel, c = max ? 0 : upCost(t), mate = fuseMate(t), canFuse = t.lvl < TD.fuseMax && !D.leader;
  p.hidden = false;
  // los botones solo se vuelven a crear cuando cambia la torre, su nivel o si se puede fusionar; el resto se actualiza sin tocarlos (si no, parpadean)
  const key = [t.id, t.lvl, mate ? mate.id : 0, canFuse].join('|');
  if (p.dataset.h !== key) {
    p.dataset.h = key;
    p.innerHTML = `<div class="pn-t ol">${C.name} <small>NV ${t.lvl}</small></div><div class="pn-s" id="pn-st"></div>${canFuse && !mate ? '<div class="pn-h">Pega al lado otra igual y del mismo nivel para fusionarlas.</div>' : ''}
    <div class="pn-b"><button class="btn-up" id="pn-up">${max ? 'MÁXIMO' : 'MEJORAR<small>' + c + ' CAOS</small>'}</button>${mate ? `<button class="btn-fuse" id="pn-fuse">FUSIONAR<small>nivel ${t.lvl + 1}</small></button>` : ''}<button class="btn-sell" id="pn-sell">VENDER<small>+${sellOf(t)}</small></button></div>`;
    $('#pn-up').onclick = () => { upgrade(t); hud(); }; $('#pn-sell').onclick = () => { sell(t); hidePanel(); hud(); }; const pf = $('#pn-fuse'); if (pf) pf.onclick = () => { fuse(t); hud(); };
  }
  const R = Math.round(rangeOf(t)), dmg = D.kind === 'aura' ? `+${Math.round((D.aura.speed + 0.1 * (t.lvl - 1)) * 100)} % velocidad` : `${Math.round(dmgOf(t) / (D.ramp ? 1 + D.ramp.step * (t.ramp || 0) : 1))} de daño`;
  setHtml($('#pn-st'), `${dmg} · alcance ${R}${t.rage ? ` · <span class="rage">RABIA +${t.rage * 10} %</span>` : ''}${t.mut.id && t.mut.id !== 'normal' ? ` · <span class="rage">${t.mut.txt}</span>` : ''}`);
  const up = $('#pn-up'), off = max || G.gold < c; if (up.disabled !== off) up.disabled = off;
  const x = clamp(t.x, 120, W - 120), y = t.y > 520 ? t.y - 160 : t.y + 40; p.style.left = x - 110 + 'px'; p.style.top = y + 'px';
}
// escribir en la página solo cuando el texto cambia de verdad
function setText(el, v) { v = String(v); if (el.textContent !== v) el.textContent = v; }
function setHtml(el, v) { if (el.dataset.v !== v) { el.dataset.v = v; el.innerHTML = v; } }
function hidePanel() { $('#panel').hidden = true; $('#panel').dataset.h = ''; }

// controles: arrastra una carta al campo o tócala y luego toca el campo
function toField(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / SCALE, y: (e.clientY - r.top) / SCALE }; }
const GHOST_MSG = { cierra: '¡NO CIERRES EL CAMINO!', enemigo: 'HAY ENEMIGOS', puerta: 'ES LA ENTRADA', ocupada: 'YA HAY UNA TORRE', boton: 'AQUÍ NO', fuera: 'AQUÍ NO' };
// la casilla bajo el dedo, si se puede construir y cómo quedaría el camino
function ghostAt(p) {
  if (p.y < GY - 6 || p.y > GY1 + 4 || p.x < GX || p.x > GX + COLS * CELL) return null;
  const { c, r } = cellAt(p.x, p.y), i = idx(c, r), why = whyNot(c, r);
  const g = { c, r, x: ccx(i), y: ccy(i) + 6, why, ok: !why && G.gold >= TOWERS[G.fac][G.place].cost, route: null };
  if (!why) { BLOCK[i] = 1; const D = flow(BLOCK); g.route = routeFrom(MID_ENTRY, D, BLOCK); BLOCK[i] = 0; }
  return g;
}
function tryBuild(g) {
  if (!g) return false;
  const k = G.place;
  if (build(k, g.c, g.r)) {
    // la carta se queda elegida unos segundos por si quieres poner varias seguidas (si es el líder o no te llega el CAOS, se suelta)
    const D = TOWERS[G.fac][k]; G.ghost = null;
    if (D.leader || G.gold < D.cost) { G.place = null; G.placeT = 0; } else G.placeT = TD.keepSel;
    return true;
  }
  pop(g.x, g.y - 30, g.why ? GHOST_MSG[g.why] : 'FALTA CAOS', g.why ? '#ff4b5c' : '#ffcb3d', 14); return false;
}
addEventListener('pointermove', e => {
  if (G.screen !== 'play' || !G.place || !(G.dragging || e.pointerType === 'mouse')) return;
  const g = ghostAt(toField(e)); if (!g) { G.ghost = null; return; }
  if (!G.ghost || G.ghost.c !== g.c || G.ghost.r !== g.r) { G.ghost = g; if (G.placeT > 0) G.placeT = TD.keepSel; }
});
addEventListener('pointerup', e => {
  if (G.screen !== 'play' || !G.dragging) return; G.dragging = false;
  const p = toField(e); if (G.place && p.y < 792 && p.y > 0 && G.ghost) { tryBuild(ghostAt(p)); hud(); }
});
cv.addEventListener('pointerdown', e => {
  if (G.screen !== 'play' || G.over || (G.vs && G.vs.view !== 'me')) return; const p = toField(e);
  if (G.place) {
    const g = ghostAt(p);
    // con la carta aún elegida tras construir, tocar una torre ya puesta la selecciona en vez de dar error
    if (g && g.why === 'ocupada' && G.placeT > 0) { G.place = null; G.ghost = null; G.placeT = 0; refreshTray(); }
    else { if (g) { G.ghost = g; tryBuild(g); hud(); } return; }
  }
  const pc = p.y >= GY && p.y < GY1 ? cellOf(p.x, p.y) : -1;
  const t = G.towers.find(o => o.cell === pc) || G.towers.find(o => Math.hypot(o.x - p.x, o.y - 20 - p.y) < 22);
  G.sel = t && t !== G.sel ? t : null; if (G.sel) placePanel(); else hidePanel();
});
addEventListener('keydown', e => { if (e.key === 'Escape') { G.place = null; G.ghost = null; G.sel = null; hidePanel(); refreshTray(); } if (e.key === ' ' && G.screen === 'play') { e.preventDefault(); startWave(); } });

function startLevel(L) {
  G.vs = null; G.rt = {};
  Object.assign(G, { screen: 'play', level: L, gold: L.gold, lives: TD.baseHp, route: [], wave: 0, waves: L.waves, inWave: false, nextT: 0, spawnQ: [], foes: [], towers: [], projs: [], parts: [], nums: [], place: null, ghost: null, sel: null, over: false, paused: false, boss: null, kills: 0, hpMul: L.hp, fac: facNow(), efac: L.efac, teamDmg: 1, teamSpd: 0, shieldT: 0, denHitT: 0, denT: 0 });
  G.shield = G.fac === 'ciber' ? PASSIVES.ciber.amt : 0; BG = bgOf(G.fac);
  BLOCK.fill(0); reflow();
  hidePanel(); showScreen(null); buildTray(); hud(); $('#lvl-name').textContent = `${L.id} · ${L.name}`;
  banner(`${L.id} · ${L.name.toUpperCase()}`);
}
const FAC_NAME = f => (f && FACTIONS[f] ? (FACTIONS[f].los || 'los ' + FACTIONS[f].name) : '');
// elegir raza: todas están disponibles desde el principio
const facNow = () => (TOWERS[SAVE.fac] ? SAVE.fac : 'animales');
const BGS = {}, bgOf = f => BGS[f] || (BGS[f] = buildTDBackground(f));
/* ---------- botones ---------- */
$('#btn-wave').onclick = () => { if (G.vs) vsView(G.vs.view === 'me' ? 'ai' : 'me'); else { startWave(); hud(); } };
$('#btn-mode').onclick = () => { if (G.vs.view !== 'me') vsView('me'); G.trayMode = G.trayMode === 'send' ? 'build' : 'send'; G.place = null; G.ghost = null; buildTray(); hud(); };
$('#btn-speed').onclick = () => { G.speed = G.speed === 1 ? 2 : 1; if (G.speed === 2) stat('speed2', 1); hud(); };
const soundBtns = () => { for (const b of document.querySelectorAll('.btn-sound')) { b.textContent = SAVE.muted ? '🔇' : '🔊'; b.setAttribute('aria-label', SAVE.muted ? 'Activar sonido' : 'Silenciar sonido'); } };
for (const b of document.querySelectorAll('.btn-sound')) b.onclick = () => { SAVE.muted = !SAVE.muted; if (SAVE.muted) stat('mute', 1); audioInit(); applyVolume(); saveGame(); soundBtns(); };

/* ---------- arranque ---------- */
let last = performance.now(), hudT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.screen === 'play' && !G.paused && !G.over) { const steps = G.speed; for (let i = 0; i < steps && !G.over; i++) (G.vs ? vsUpdate : update)(dt); }
  else if (G.screen === 'play' && G.over) { const d2 = dt; for (const q of G.parts) { q.t += d2; } G.parts = G.parts.filter(q => q.t < q.life); for (const n of G.nums) { n.t += d2; n.y -= d2 * 28; } G.nums = G.nums.filter(n => n.t < n.life); }
  draw(); idleFrame(dt);   // horas extra: su escena solo se mueve mientras se ve el menú
  if (G.placeT > 0) { G.placeT -= dt; if (G.placeT <= 0 && G.place) { G.place = null; G.ghost = null; if (G.screen === 'play') refreshTray(); } }
  hudT -= dt; if (G.screen === 'play' && hudT <= 0) { hudT = 0.1; hud(); }
  requestAnimationFrame(frame);
}
async function boot() {
  try { await Promise.race([document.fonts.load('20px "Luckiest Guy"'), new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* fuente por defecto */ }
  buildSprites(); BG = bgOf('animales');
  for (const b of document.querySelectorAll('[data-fac]')) drawArt(b.querySelector('canvas'), FACTIONS[b.dataset.fac].leader, 56, 44);   // los retratos, otra vez: ahora con las letras ya cargadas
  fit(); addEventListener('resize', fit); soundBtns();
  showMenu();
  window.__TD = { G, TOWERS, vsUpgrade, cardMods, startVS, vsUpdate, vsSend, vsView, fuse, fuseMate, startLevel, startWave, build, sell, upgrade, update, canPlace, whyNot, flow, BLOCK, ENTRY, WORLDS_TD, SAVE, get DIST() { return DIST; } };   // para las pruebas automáticas
  requestAnimationFrame(frame);
}
// boot() se llama al final de js/extras.js, el último archivo del juego

;
// Fans of TD · Menús de este juego: el menú principal, sus opciones y traer el progreso de la dirección antigua.
// La cartera, la colección, el inventario, el gashapón y la tienda son comunes: core/js/sistema/.
'use strict';
const enPartida = () => G.screen === 'play';
function goHome() { showMenu(); }
// al abrir una pantalla de menú se esconde todo lo de la partida
hook('pantalla', id => { $('#btn-mode').hidden = true; $('#btn-wave').hidden = true; hidePanel(); $('#hud').hidden = $('#tray').hidden = true; $('#tut').hidden = true; $('#feed').hidden = true; $('#chat').innerHTML = ''; G.screen = id.slice(4); });
hook('insignias', () => { $('#news-badge').hidden = !novedadesPendientes(); });
// en este juego el equipo no se dibuja sobre el líder: el texto de la máquina de equipo no lo promete
hook('gacha.textos', () => { if (gachaTab === 'eq') $('#gacha-sub').textContent = 'Equipo freak solo para los líderes: arma, cabeza y accesorio. Cada objeto sale con su propia calidad.'; });
function openColl() { updateWallets(); show('scr-coll'); buildColl(); $('#coll-list').scrollTop = 0; }

// al volver al menú principal, de una en una: cómo te llamas (la primera vez), las novedades si hay versión nueva y el premio diario
function titlePopups() { if ($('#scr-title').hidden || !$('#scr-news').hidden) return; if (retosPopups()) return; if (novedadesPendientes()) { openNews(); return; } retosLogin(); }

/* ---------- menú principal ---------- */
function showMenu() {
  G.vs = null; G.xpPlay = {}; show('scr-title'); updateWallets(); titlePopups();
}

/* =========================================================
   OPCIONES de este juego (la música del menú, la versión e instalar son comunes: core/js/sistema/opciones.js)
   ========================================================= */
const optOn = k => SAVE[k] !== false;   // números de daño y temblor vienen activados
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
  optComunes();   // la canción del menú y la versión (core/js/sistema/opciones.js)
  $('#btn-nums').textContent = optOn('nums') ? 'SÍ' : 'NO'; $('#btn-shake').textContent = optOn('shake') ? 'SÍ' : 'NO';
  botonPruebas($('#btn-test'));
}
$('#btn-opts').onclick = () => { play('select'); openOptions(); };
$('#btn-bib').onclick = () => { play('select'); updateWallets(); openBib(); };   // 0.13.1: la Biblioteca (core/js/sistema/biblioteca.js)
$('#btn-nums').onclick = () => { SAVE.nums = !optOn('nums'); saveGame(); play('select'); optButtons(); };
$('#btn-shake').onclick = () => { SAVE.shake = !optOn('shake'); saveGame(); play('select'); optButtons(); };
// modo pruebas: es común (core/js/sistema/pruebas.js); aquí, lo de este juego: todos los niveles con 3 estrellas
hook('pruebas', () => { for (const w of WORLDS_TD) for (const l of w.levels) SAVE.stars[l.id] = 3; });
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
  if (!o || o.v !== 1 || typeof o.stars !== 'object') { play('deny'); toast('Ese código no vale. Cópialo entero desde el otro dispositivo y pégalo en la caja.'); return; }
  confirmBox('¿CARGAR ESE PROGRESO?', 'Se cambia todo tu progreso de este navegador por el del código.<small>No se puede deshacer.</small>', 'CARGAR', () => { SAVE = metaDefaults(o); saveGame(); location.reload(); });
};
$('#btn-reset').onclick = () => confirmBox('¿EMPEZAR DE CERO?', 'Se borra <b>todo</b>: estrellas, oro, gemas, niveles y objetos.<small>No se puede deshacer.</small>', 'BORRAR', () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* sin almacenamiento */ } location.reload(); });

/* ---------- progreso traído desde la dirección antigua de la web ---------- */
// La página antigua redirige aquí con el progreso que tenía guardado en la dirección (…#traer=código). Nunca se carga sin preguntar.
function importFromHash() {
  const m = /^#traer=(.+)$/.exec(location.hash); if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* se queda en la dirección, sin más */ }
  let o = null; try { o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { /* código roto */ }
  if (!o || o.v !== 1 || typeof o.stars !== 'object' || JSON.stringify(o) === JSON.stringify(SAVE)) return;
  const st = Object.keys(o.stars).length;
  confirmBox('¿TRAER TU PROGRESO?', `Vienes de la dirección antigua del juego, donde tenías <b>${fmt(o.gold || 0)} de oro</b>, <b>${fmt(o.gems || 0)} gemas</b> y <b>${st} ${st === 1 ? 'nivel ganado' : 'niveles ganados'}</b>. ¿Quieres seguir aquí con ese progreso?<small>Sustituye al progreso guardado en esta dirección. No se puede deshacer.</small>`, 'TRAER', () => { SAVE = metaDefaults(o); saveGame(); location.reload(); });
}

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
