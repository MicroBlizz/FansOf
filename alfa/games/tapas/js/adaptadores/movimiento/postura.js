// Fans Of Tapas · adaptador · POSTURA: cómo está puesto el boquerón. Una postura es una lista de números (dónde está, cuánto se arquea, los
// párpados, la boca…): la de base, según el momento de la canción, más un movimiento por encima (esquivas y vaciles), escrito en claves
// [cuándo, cuánto dura, { número: valor }]; null es «vuelve a la base».
'use strict';
FT.creaPostura = reloj => {
  const { PI, cl, lerp, sm, atras } = FT;
  const QUIETO = { x: 0, y: 0, z: 0.5, yaw: 0, pitch: 0, arch: 0, wave: 1.1, wy: 0.5, tz: 0, hz: 0, ty: 0, hy: 0, roll: 0, twist: 0, len: 1, lid: 0.22, mouth: 0, look: 0, ly: 0,
    fan: 0, ps: 0.35, wink: 0, sl: 0.25, low: 0.15, smile: 0.4, tong: 0, beat: 0, zoom: 0, sh: 0, cas: 0, cla: 0,
    dc: 0, dcEn: 0.85, dh: 0, dhEn: 0.3 };   // cuánto dobla la cola y la cabeza hacia arriba (radianes) y por dónde
  const MODOS = {
    normal: {},
    tablao: { yaw: -PI / 2, len: 0.8, y: 0.55, wave: 2.4, wy: 0.2, ps: 1.2, cas: 1, cla: 1, smile: 1 },   // de pie, con castañuelas y clavel
    portada: { x: 0.1, y: -0.1, z: 0.7, arch: -0.45, hz: -0.12, wave: 0, lid: 0.62, sl: 0.5, low: 0.45, smile: 0.95, look: -0.6, fan: 1, ps: 2.1, cla: 1 },   // te reta con el abanico
    solo: { mouth: 1.1, beat: 1, hz: -0.9, cla: 1, wave: 1.6, lid: 0.12, smile: 0.7 },   // cantando
  };
  const SUAVES = new Set(['lid', 'fan', 'roll', 'z', 'yaw', 'zoom', 'wink', 'mouth', 'low', 'cas', 'cla']);   // los demás se pasan un poco y vuelven
  const DOBLEZ = 1.75;
  const casa = { x: 0, y: 0 };
  let modo = 'normal', base = { ...QUIETO }, P = { ...QUIETO }, mov = null;
  const vuelta = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; };
  const nul = (...c) => Object.fromEntries(c.map(x => [x, null]));

  function objetivo(combo) {
    const b = { ...QUIETO, x: casa.x, y: casa.y, ...MODOS[modo] };
    if (combo >= 20) Object.assign(b, { lid: 0.02, mouth: Math.max(b.mouth, 0.35), beat: 1, smile: 0 });   // empieza a sudar
    return b;
  }
  const EN_EL_AIRE = new Set(['brinco', 'agotado', 'pillado']);   // lo único que interrumpe un brinco: lo demás lo bajaría sobre la hoja
  function mueve(claves, nombre) {
    if (mov && mov.nombre === 'brinco' && !EN_EL_AIRE.has(nombre)) return;
    const de = { ...P, roll: vuelta(P.roll) }, cambia = new Set(claves.flatMap(k => Object.keys(k[2])));
    // lo que estaba moviendo el anterior y este no toca, vuelve a su sitio
    for (const c of mov ? mov.cambia : []) if (!cambia.has(c)) { cambia.add(c); claves = [[0, 0.15, { [c]: null }], ...claves]; }
    mov = { t0: reloj.t, claves, cambia, de, fin: Math.max(...claves.map(k => k[0] + k[1])), nombre };
  }
  function aplica(c, valor, q) {
    let desde = P[c], hasta = valor;
    if (valor === null) {
      hasta = base[c];
      if (c === 'roll') desde = vuelta(desde);
      if (c === 'yaw') desde = hasta + vuelta(desde - hasta);
    }
    P[c] = lerp(desde, hasta, q >= 1 ? 1 : SUAVES.has(c) ? sm(q) : atras(q));
  }
  function dobla(cuanto, donde, en, gesto) {
    if (P[cuanto] < 0.1) P[donde] = en;   // el pliegue nace en su sitio, no viaja por el cuerpo
    mueve([[0, 0.055, { [cuanto]: DOBLEZ, [donde]: en, wave: 0.12, arch: 0, ...gesto }], [0.4, 0.2, nul(cuanto, 'wave', 'arch', ...Object.keys(gesto))], [0.6, 0.01, nul(donde)]], cuanto === 'dc' ? 'cola' : 'cabeza');
  }
  const esquiva = {
    torero: () => mueve([[0, 0.09, { arch: -0.9, wave: 0.2, lid: 0, look: 0.5, smile: 0.9 }], [0.36, 0.3, nul('arch', 'wave', 'lid', 'look', 'smile')]], 'torero'),
    cola: () => mueve([[0, 0.08, { ty: -2.6, look: 0.8, wave: 0.2 }], [0.34, 0.3, nul('ty', 'wave', 'look')]], 'cola'),
    cabeza: () => mueve([[0, 0.08, { x: P.x + 0.5, look: -1, lid: 0, wave: 0.2, mouth: 0.4 }], [0.36, 0.3, nul('x', 'look', 'lid', 'wave', 'mouth')]], 'cabeza'),
    // como en el vídeo: levanta la parte a la que va el cuchillo
    alzaCola: () => mueve([[0, 0.09, { ty: -2.6, tz: -1.9, look: 0.8, wave: 0.15, lid: 0 }], [0.36, 0.3, nul('ty', 'tz', 'wave', 'look', 'lid')]], 'cola'),
    alzaCabeza: () => mueve([[0, 0.09, { hy: 2.4, hz: 1.7, x: P.x + 0.25, look: -1, lid: 0, wave: 0.15, mouth: 0.45 }], [0.36, 0.3, nul('hy', 'hz', 'x', 'look', 'lid', 'wave', 'mouth')]], 'cabeza'),
    // dobla solo la parte a la que va el cuchillo, de golpe, y la hoja cae donde estaba; el resto del cuerpo ni se mueve. `s`: dónde cae
    doblaCola: s => dobla('dc', 'dcEn', cl(s - 0.16, 0.6, 0.9), { look: 0.9, lid: 0 }),
    doblaCabeza: s => dobla('dh', 'dhEn', cl(s + 0.2, 0.26, 0.38), { look: -0.6, lid: 0, mouth: 0.3 }),
    // salta en el sitio para que la hoja le pase por debajo
    brinco: () => mueve([[0, 0.05, { z: 2.7, wave: 0.25, arch: -0.3, lid: 0, look: 0.6 }], [0.4, 0.18, nul('z', 'wave', 'arch', 'lid', 'look')]], 'brinco'),
    salto: () => mueve([[0, 0.09, { z: 1.1, wave: 0.3 }], [0.03, 0.4, { roll: -2 * PI }], [0.34, 0.16, nul('z', 'wave')], [0.46, 0.05, nul('roll')]], 'salto'),
    pirueta: () => mueve([[0.2, 0.12, { z: 2.4, wave: 0.2, smile: 1.4, cla: 1 }], [0.22, 0.52, { roll: -4 * PI }], [0.24, 0.5, { yaw: P.yaw - 2 * PI }], [0.66, 0.12, nul('z', 'wave')],
      [0.76, 0.04, nul('roll', 'yaw')], [0.9, 0.12, { wink: 1 }], [1.5, 0.25, nul('wink', 'smile', 'cla')]], 'pirueta'),
    baila(tx) {
      const l = tx < P.x ? 1 : -1;
      casa.x = cl(P.x + l * 0.6, -2.4, 2.4);
      mueve([[0, 0.12, { x: casa.x, arch: 0.3 * l }], [0.3, 0.3, nul('x', 'arch')]], 'baila');
    },
  };
  const vaciles = {
    lengua: () => mueve([[0, 0.13, { mouth: 0.62, tong: 1, lid: 0.55, sl: 0.4, low: 0.5, smile: 1.2 }], [0.95, 0.15, nul('mouth', 'tong', 'lid', 'sl', 'low', 'smile')]], 'vacila'),
    guino: () => mueve([[0, 0.15, { smile: 1.3, low: 0.5, sl: 0.4 }], [0.15, 0.1, { wink: 1 }], [0.5, 0.12, nul('wink')], [0.75, 0.2, nul('smile', 'low', 'sl')]], 'vacila'),
    bosteza: () => mueve([[0, 0.3, { mouth: 1.25, lid: 0.8, hz: -0.5 }], [0.9, 0.2, nul('mouth', 'lid', 'hz')]], 'vacila'),
    abanico: () => mueve([[0, 0.25, { fan: 1, ps: 2.1, lid: 0.62, arch: -0.5, wave: 0.4, look: -0.7 }], [1.35, 0.25, nul('fan', 'ps', 'lid', 'arch', 'wave', 'look')]], 'vacila'),
    no: () => mueve([[0, 0.15, { sh: 1, lid: 0.5, sl: 0.45, low: 0.45, smile: 1 }], [1.15, 0.2, nul('sh', 'lid', 'sl', 'low', 'smile')]], 'vacila'),
  };
  let ultimo = '';
  return {
    casa, esquiva,
    get P() { return P; },
    get modo() { return modo; },
    get haciendo() { return mov && mov.nombre; },
    ponModo(m) { modo = m; casa.x = casa.y = 0; },
    descansa() { this.ponModo('normal'); mov = null; },
    // hace uno al azar, sin repetir el último, y devuelve cuál (de pie no puede sacar el abanico)
    vacila() {
      if (mov && mov.nombre === 'brinco') return null;   // en el aire no se vacila: bajaría encima de la hoja
      const puede = Object.keys(vaciles).filter(x => x !== ultimo && !(modo === 'tablao' && x === 'abanico'));
      ultimo = puede[Math.floor(Math.random() * puede.length)];
      vaciles[ultimo]();
      return ultimo;
    },
    reverencia: () => mueve([[0, 0.25, { hz: 1.1, arch: 0.5, lid: 0.5 }], [0.95, 0.25, nul('hz', 'arch', 'lid')]], 'reverencia'),
    // al acabar la canción: agotado en la tabla, jadeando; si nadie lo corta, guiña un ojo y se va
    agotado: () => mueve([[0, 0.5, { x: 0, y: 0, z: 0.42, yaw: 0, len: 1, hz: 0.25, arch: 0.12, wave: 0.25, lid: 0.5, sl: -0.25, mouth: 0.7, beat: 1, smile: 0, cla: 0, cas: 0, tong: 0.5 }], [60, 0, {}]], 'agotado'),
    pillado: () => mueve([[0, 0.2, { zoom: 0.6, lid: 0, mouth: 1.2, low: 0, smile: 0, cla: 1 }], [1, 0.3, { mouth: 0, hz: 1.2, lid: 0.6, smile: 1.3 }], [1.7, 0.12, { wink: 1 }], [2.1, 0.12, { wink: 0 }],
      [2.5, 0.35, nul('zoom', 'lid', 'mouth', 'low', 'smile', 'cla', 'hz', 'wink')]], 'pillado'),
    paso(dt, combo) {
      const meta = objetivo(combo), k = 1 - Math.exp(-dt * 9);
      for (const c in meta) base[c] = lerp(base[c], meta[c], k);
      P = { ...base };
      if (!mov) return;
      const t = reloj.t - mov.t0;
      for (const c of mov.cambia) P[c] = mov.de[c];
      for (const [cuando, dura, valores] of mov.claves) if (t >= cuando) for (const c in valores) aplica(c, valores[c], cl((t - cuando) / dura));
      if (t > mov.fin) mov = null;
    },
  };
};
