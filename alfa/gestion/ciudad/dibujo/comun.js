// El único global de la ciudad (CIUDAD) y lo que usa todo el dibujo: colores, estados, ratos, horas, fases de una pizarra y enlaces seguros.
'use strict';
const CIUDAD = {};
(() => {
  const INK = '#47292a',
    ON = '#2f9e5f',
    WAIT = '#e3a008',
    LOOK = '#2f7fd1',
    LIMBO = '#9a86d8',
    STOP = '#d63b32',
    OFF = '#8d86a8';
  /* rojo, algo ha fallado; amarillo, te espera; azul, para revisar; verde, trabajando; lila, dormida o a la espera de otros */
  const TONE = { fail: STOP, block: WAIT, wait: LOOK, work: ON, sleep: LIMBO, rest: LIMBO, done: '#6f8a72' };
  /* el farol de la puerta: la bombilla y la luz que da (rgb) */
  const BULB = { fail: ['#ff4a3d', '255,96,80'], block: ['#ffc62e', '255,190,40'], wait: ['#3f9bff', '90,165,255'], work: ['#35d07a', '80,225,140'], sleep: ['#a98bff', '175,145,255'], rest: ['#a98bff', '175,145,255'] };
  /* las cajas de una pizarra: hecha, en marcha, en revisión, te espera, ha fallado, bloqueada y por empezar */
  const HUE = { d: '#cdbfa9', n: '#58d183', r: '#8ec1f5', w: '#ffd95e', e: '#ff8d80', b: '#cdbdf5', p: '#fffdfb' },
    HUES = {
      d: ['hecha', 'hechas'],
      n: ['en marcha', 'en marcha'],
      r: ['en revisión', 'en revisión'],
      w: ['te espera', 'te esperan'],
      e: ['ha fallado', 'han fallado'],
      b: ['bloqueada', 'bloqueadas'],
      p: ['por empezar', 'por empezar']
    };
  const SAY = { fail: 'Ha fallado', block: 'Te espera', work: 'En marcha', sleep: 'Dormida', wait: 'Para revisar', rest: 'Espera a otros', done: 'Terminada' };
  const RUN = { marcha: ON, pausa: WAIT, libre: '#b3aaa5' };
  /* los colores de cada barrio: el suelo y la tinta */
  const PAINT = [
    ['#b9d3f2', '#4f79bd'],
    ['#f6b9c6', '#d2566f'],
    ['#a9dccd', '#2f8f7a'],
    ['#cbbcf0', '#7a5bbb'],
    ['#f8c9a6', '#cf6a4c'],
    ['#f8d08e', '#cf7a2c'],
    ['#dfe0a0', '#8a8a2e'],
    ['#c4dcf5', '#4f79bd']
  ];
  /* el fondo y la letra de la ficha de cada persona, según su puesto en la lista */
  const FICHAS = [[INK, '#fffdfb'], ['#fffdfb', INK], ['#f6d28b', INK], ['#4f79bd', '#fffdfb'], ['#2f8f7a', '#fffdfb'], ['#d2566f', '#fffdfb']];
  const ficha = (people, who) => FICHAS[Math.max(0, people.indexOf(who)) % FICHAS.length];
  const dark = (hex, f) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f)))
          .toString(16)
          .padStart(2, '0')
      )
      .join('');
  /* las cajas de una pizarra repartidas en columnas: cada una va detrás de lo que necesita (un ciclo no lo cuelga) */
  const layers = (list) => {
    const col = {},
      deep = (q) => {
        if (col[q.id] === undefined) {
          col[q.id] = 0;
          const antes = q.needs.map((id) => list.find((z) => z.id === id)).filter(Boolean);
          col[q.id] = Math.max(0, ...antes.map((z) => deep(z) + 1));
        }
        return col[q.id];
      },
      cols = [];
    for (const q of list) (cols[deep(q)] = cols[deep(q)] || []).push(q);
    return cols.filter(Boolean);
  };
  /* «3 días»: un rato, contado desde que se leyeron los datos */
  const RATOS = [
    [1.5, () => 'un momento'],
    [59.5, (m) => Math.round(m) + ' minutos'],
    [90, () => '1 hora'],
    [2160, (m) => Math.round(m / 60) + ' horas'],
    [Infinity, (m) => Math.round(m / 1440) + ' días']
  ];
  const hace = (ms) => {
    const m = Math.max(0, ms / 6e4);
    return RATOS.find(([tope]) => m < tope)[1](m);
  };
  /* la hora de un momento en la zona de quien mira, con su artículo: «las 18:06» */
  const hora = (iso, zona) => {
    const t = new Date(iso).toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit', timeZone: zona });
    return (/^0?1:/.test(t) ? 'la ' : 'las ') + t;
  };
  const cuandoFue = (iso, zona) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: zona }) + ' a ' + hora(iso, zona);
  /* lo que dice debajo del título: de cuándo son los datos y, si no se han podido leer, por qué */
  const subtitulo = (leido, fallo, zona) => {
    if (!leido) return fallo || 'Leyendo los datos…';
    return fallo ? `Sin datos nuevos desde ${hora(leido, zona)}. ${fallo}` : `Al día a ${hora(leido, zona)}`;
  };
  /* un enlace de los datos solo vale si es https o del mismo origen que la página (también http://localhost en local) */
  const enlaceSeguro = (url, pagina) => {
    if (typeof url !== 'string' || !url) return '#';
    if (url.startsWith('#')) return url;
    try {
      const u = new URL(url, pagina);
      return u.protocol === 'https:' || u.origin === new URL(pagina).origin ? url : '#';
    } catch (e) {
      return '#';
    }
  };
  Object.assign(CIUDAD, { INK, WAIT, STOP, OFF, TONE, BULB, HUE, HUES, SAY, RUN, PAINT, LAND: {}, dark, layers, hace, hora, cuandoFue, subtitulo, enlaceSeguro, ficha });
})();
