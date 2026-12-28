// Fans Of Tapas · adaptador · LOGOS DE BAR: los diez sellos redondos para escoger, pintados en un lienzo con el nombre del bar en el aro de
// arriba. `objetos` son los dibujos de papel de los menús (FT.creaObjetos), que cuatro sellos reutilizan.
'use strict';
FT.creaLogos = objetos => {
  const LADO = 276, VUELTA = Math.PI * 2;
  const imagen = src => Object.assign(new Image(), { src });
  const papel = { jamon: imagen(objetos.jamon), abanico: imagen(objetos.normal), castanuelas: imagen(objetos.dificil), clavel: imagen(objetos.facil) };
  const listo = Promise.all(Object.values(papel).map(i => i.decode().catch(e => console.warn('Tapas: un dibujo de logo no carga', e))));
  const O = (x, X, Y, r, color, ry = r) => { x.fillStyle = color; x.beginPath(); x.ellipse(X, Y, r, ry, 0, 0, VUELTA); x.fill(); };
  const P = (x, color, d, borde, ancho) => {
    const q = new Path2D(d);
    if (color) { x.fillStyle = color; x.fill(q); }
    if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.lineCap = 'round'; x.stroke(q); }
  };
  const recorte = nombre => x => x.drawImage(papel[nombre], -70, -70, 140, 140);
  const boqueron = x => {
    P(x, '#2b6ca3', 'M-62 0 q40 -36 80 -4 l28 -20 q-8 24 0 48 l-28 -20 q-40 32 -80 -4 Z');
    O(x, -38, -6, 7, '#fff'); O(x, -38, -6, 3, '#23395b'); P(x, null, 'M-20 -14 q12 14 0 30', '#cfe6f5', 4);
  };
  const pulpo = x => {
    for (const i of [-2, -1, 0, 1, 2]) P(x, null, `M${i * 14} 10 q${i * 4} 34 ${i * 16} 36 q${i * 9 || 6} 0 ${i * 7 || 4} -14`, '#c4375a', 11);
    O(x, 0, -18, 38, '#d8476a', 34);
    for (const s of [-13, 13]) { O(x, s, -18, 8, '#fff'); O(x, s, -17, 4, '#23120d'); }
  };
  const aceituna = x => {
    P(x, null, 'M-55 55 L55 -55', '#a8743a', 7);
    for (const [X, Y] of [[-26, 26], [20, -20]]) { O(x, X, Y, 30, '#7f9a2c', 27); O(x, X + 9, Y - 7, 10, '#d3261c'); }
  };
  const tortilla = x => {
    const cuna = 'M0 0 L62 0 A62 62 0 1 1 31 -54 Z';
    P(x, '#f1b62c', cuna); P(x, null, cuna, '#b56b10', 7);
    for (const [X, Y] of [[-20, -14], [-28, 20], [8, 30], [30, 22], [-2, -30]]) O(x, X, Y, 7, '#fbe08a');
  };
  const porron = x => {
    P(x, '#9ec9c2', 'M-34 50 q-18 -50 24 -62 l2 -40 h20 l2 40 q40 10 28 62 Z'); P(x, '#a3160f', 'M-32 46 q-10 -26 10 -40 q26 8 44 -2 q22 14 14 42 Z');
    P(x, null, 'M22 6 L60 -50', '#9ec9c2', 12); P(x, '#8a5528', 'M-12 -62 h24 v12 h-24 Z');
  };
  const gamba = x => {
    P(x, null, 'M30 -34 q-70 -14 -66 34 q6 36 52 34', '#f26b3a', 30);
    for (const d of ['M6 -38 l-8 30', 'M-22 -26 l18 22', 'M-32 2 l28 4']) P(x, null, d, '#ffc0a0', 5);
    P(x, '#d94d1f', 'M18 34 l34 -16 l-4 20 l4 16 Z'); O(x, 34, -38, 7, '#23120d'); P(x, null, 'M38 -44 q22 -18 26 -34', '#d94d1f', 3);
  };
  // [dibujo, color del aro, color del fondo], en el orden del número que guarda el servidor
  const SELLOS = [[recorte('jamon'), '#d3261c', '#fffdf6'], [boqueron, '#2b6ca3', '#fffdf6'], [pulpo, '#8f130c', '#ffe9a8'], [aceituna, '#3f7d2e', '#fffdf6'],
    [tortilla, '#c25a00', '#fffdf6'], [porron, '#23395b', '#f6d9b8'], [gamba, '#e07a12', '#fffdf6'], [recorte('abanico'), '#a3160f', '#fff3d6'],
    [recorte('castanuelas'), '#5a2a10', '#ffe9a8'], [recorte('clavel'), '#1f6fb0', '#fffdf6']];
  function rotulo(x, texto) {
    x.font = '700 30px "Oleo Script"'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const letras = [...texto], anchos = letras.map(l => x.measureText(l).width), total = anchos.reduce((a, b) => a + b, 0);
    const k = Math.min(1, 250 / (total || 1)), R = 108;
    let a = -(total * k) / 2 / R;
    letras.forEach((l, i) => {
      a += (anchos[i] * k) / 2 / R;
      x.save(); x.rotate(a); x.translate(0, -R); x.scale(k, 1); x.fillText(l, 0, 0); x.restore();
      a += (anchos[i] * k) / 2 / R;
    });
  }
  const hechos = new Map();
  // la imagen (dataURL) del sello n con ese nombre alrededor; hay que esperar antes a `listo`
  function de(n, nombre = '') {
    const clave = `${n}|${nombre}`;
    if (hechos.has(clave)) return hechos.get(clave);
    const [dibuja, color, fondo] = SELLOS[n] || SELLOS[0];
    const lienzo = Object.assign(document.createElement('canvas'), { width: LADO, height: LADO }), x = lienzo.getContext('2d');
    x.translate(LADO / 2, LADO / 2);
    O(x, 0, 0, 137, color); O(x, 0, 0, 127, fondo);
    x.strokeStyle = color; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 86, 0, VUELTA); x.stroke();
    x.save(); if (!nombre) x.scale(1.3, 1.3); dibuja(x); x.restore();
    x.fillStyle = color;
    if (nombre) { rotulo(x, nombre); x.font = '700 22px "Oleo Script"'; x.fillText(tr('Bar de tapas'), 0, 108); }
    const url = lienzo.toDataURL();
    hechos.set(clave, url);
    return url;
  }
  return { listo, de };
};
