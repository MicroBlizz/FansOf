// Fans of Armada · adaptador · PINTAR: dibuja el mapa en el lienzo con formas planas (el juguete valida reglas, no gráficos): el fondo,
// las naves con sus torres, el escudo por sectores, las barras de blindaje y casco, los arcos de tiro, la orden con sus pasos, su ruta y los
// fantasmas de cada turno, y los disparos.
// Recibe una vista ya montada (las fotos de las naves) y no sabe nada de la partida.
'use strict';
AR.pintar = (() => {
  const COLOR = { jugador: '#5cd4f0', enemigo: '#f2b84b', energia: '#7ad7ff', cinetica: '#f4f1e8', explosiva: '#ff8a3c', fondo: '#0e1320', linea: '#1c2644', panel: '#18203a', tinta: '#e6eaf5', blindaje: '#9aa6c8' };
  const RAD = Math.PI / 180;
  const VUELTA = Math.PI * 2;
  // dónde empieza el arco de cada sector, en grados respecto a la proa
  const SECTOR = { proa: -45, estribor: 45, popa: 135, babor: -135 };

  function circulo(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, VUELTA);
  }
  function rejilla(c, mapa) {
    c.beginPath();
    for (let x = 0; x <= mapa.ancho; x += 100) {
      c.moveTo(x, 0);
      c.lineTo(x, mapa.alto);
    }
    for (let y = 0; y <= mapa.alto; y += 100) {
      c.moveTo(0, y);
      c.lineTo(mapa.ancho, y);
    }
    c.stroke();
  }
  function fondo(c, mapa) {
    c.fillStyle = COLOR.fondo;
    c.fillRect(0, 0, mapa.ancho, mapa.alto);
    c.strokeStyle = COLOR.linea;
    c.lineWidth = 1;
    rejilla(c, mapa);
    c.fillStyle = COLOR.panel;
    circulo(c, mapa.ancho - 190, 150, 90);
    c.fill();
    circulo(c, mapa.ancho - 60, 270, 20);
    c.fill();
  }

  // un punto por torre: delante las de proa, detrás las de popa; más tenue mientras recarga y más pequeño si es un arma secundaria
  function torres(c, n, color) {
    const cuenta = { proa: 0, popa: 0 };
    c.fillStyle = color;
    for (const t of n.torres) {
      const lado = t.montaje === 180 ? 'popa' : 'proa';
      const x = (lado === 'proa' ? 1 : -1) * n.largo * (0.12 + 0.14 * cuenta[lado]);
      cuenta[lado] += 1;
      c.globalAlpha = t.espera > 0 ? 0.35 : 1;
      circulo(c, x, 0, t.arco >= 180 ? 3 : 5);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // el casco: una cuña con la proa a la derecha. El fantasma (dónde acabará el turno) va a trazos y sin torres
  function casco(c, n, color, fantasma) {
    const l = n.largo;
    const a = l * 0.32;
    c.save();
    c.translate(n.x, n.y);
    c.rotate(n.orientacion * RAD);
    c.globalAlpha = fantasma ? 0.45 : 1;
    c.setLineDash(fantasma ? [6, 6] : []);
    c.lineWidth = 3;
    c.strokeStyle = color;
    c.fillStyle = COLOR.panel;
    c.beginPath();
    c.moveTo(l / 2, 0);
    c.lineTo(l / 6, -a);
    c.lineTo(-l / 2, -a * 0.8);
    c.lineTo(-l / 2, a * 0.8);
    c.lineTo(l / 6, a);
    c.closePath();
    c.fill();
    c.stroke();
    if (!fantasma) torres(c, n, color);
    c.restore();
  }

  // el escudo: un arco por sector, más tenue cuanto menos queda
  function escudo(c, n, color) {
    const max = n.defensas.max.escudo;
    c.lineWidth = 5;
    c.strokeStyle = color;
    for (const s of Object.keys(SECTOR)) {
      const f = max ? n.defensas.escudo[s] / max : 0;
      if (f <= 0.01) continue;
      const inicio = (n.orientacion + SECTOR[s] + 4) * RAD;
      c.globalAlpha = 0.15 + 0.7 * f;
      c.beginPath();
      c.arc(n.x, n.y, AR.animacion.radioEscudo(n), inicio, inicio + 82 * RAD);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function barra(c, x, y, ancho, fraccion, color) {
    c.fillStyle = COLOR.panel;
    c.fillRect(x, y, ancho, 6);
    c.fillStyle = color;
    c.fillRect(x, y, ancho * Math.max(0, fraccion), 6);
  }
  // encima de la nave: su nombre (en las propias, con su número de la lista de la escuadra: el de su id), el blindaje y el casco
  function barras(c, n, color) {
    const nombre = n.bando === 'jugador' ? `${n.id.slice(n.id.lastIndexOf('-') + 1)} · ${tr(n.nombre)}` : tr(n.nombre);
    const d = n.defensas;
    const ancho = 90;
    const x = n.x - ancho / 2;
    const y = n.y - n.largo * 0.75 - 40;
    c.fillStyle = COLOR.tinta;
    c.font = '700 16px sans-serif';
    c.textAlign = 'center';
    c.fillText(nombre, n.x, y - 6);
    barra(c, x, y, ancho, d.max.blindaje ? d.blindaje / d.max.blindaje : 0, COLOR.blindaje);
    barra(c, x, y + 9, ancho, d.casco / d.max.casco, color);
    antimisiles(c, n, x + ancho + 8, y);
  }
  // las cargas de la defensa puntual: un punto por carga, lleno si está lista
  function antimisiles(c, n, x, y) {
    const a = n.antimisiles;
    if (!a) return;
    c.strokeStyle = COLOR.tinta;
    c.fillStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    for (let i = 0; i < a.max; i++) {
      circulo(c, x, y + 3 + i * 9, 3);
      if (i < a.cargas) c.fill();
      c.stroke();
    }
  }

  // los arcos de las torres principales de una nave, hasta su alcance
  function arcos(c, n, color) {
    c.fillStyle = color;
    c.globalAlpha = 0.07;
    for (const t of n.torres.filter(x => x.arco < 180)) {
      const medio = (n.orientacion + t.montaje) * RAD;
      c.beginPath();
      c.moveTo(n.x, n.y);
      c.arc(n.x, n.y, t.arma.alcance, medio - t.arco * RAD, medio + t.arco * RAD);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // la ruta prevista, a trazos
  function ruta(c, puntos, color) {
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    c.setLineDash([10, 8]);
    c.beginPath();
    puntos.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.stroke();
    c.setLineDash([]);
  }
  // un paso de la orden con sus dos asas: el aro del sitio (se arrastra para mover) y la punta hacia donde mirará la nave (se arrastra para girar)
  function paso(c, p, color) {
    const punta = AR.puntero.punta(p);
    c.strokeStyle = color;
    c.lineWidth = 3;
    circulo(c, p.x, p.y, 12);
    c.stroke();
    const borde = AR.geo.avanza(p, p.orientacion, 12);   // la línea sale del aro: dentro va el número del paso
    c.beginPath();
    c.moveTo(borde.x, borde.y);
    c.lineTo(punta.x, punta.y);
    c.stroke();
    c.fillStyle = color;
    circulo(c, punta.x, punta.y, 8);
    c.fill();
  }
  // una línea fina de puntos entre dos puntos
  function puntos(c, a, b, color) {
    c.strokeStyle = color;
    c.lineWidth = 1.5;
    c.setLineDash([2, 6]);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
    c.setLineDash([]);
  }
  // la orden: cada paso con sus asas y, si hay varios, su número dentro del aro y una línea de puntos que los une. Si mira a un blanco, otra línea de
  // puntos del primer paso al blanco enseña desde dónde se mide el lado
  function orden(c, o, color) {
    const lista = AR.puntero.pasos(o);
    if (o.mira) puntos(c, o, o.mira, color);
    lista.slice(1).forEach((p, i) => puntos(c, lista[i], p, color));
    c.save();
    c.font = '800 13px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lista.forEach((p, i) => {
      paso(c, p, color);
      if (lista.length > 1) c.fillText(String(i + 1), p.x, p.y + 1);   // dentro del aro: los números de fuera son los de los fantasmas
    });
    c.restore();
  }
  // el «+» y la «✕» junto al último paso: un círculo con su signo
  function botones(c, o, max, color) {
    const b = AR.puntero.botones(o, max);
    const r = AR.puntero.ASA.boton;
    c.lineWidth = 3;
    for (const k of ['mas', 'quita']) {
      if (!b[k]) continue;
      c.fillStyle = COLOR.panel;
      c.strokeStyle = color;
      circulo(c, b[k].x, b[k].y, r);
      c.fill();
      c.stroke();
      const a = r * 0.5;
      c.save();
      c.translate(b[k].x, b[k].y);
      if (k === 'quita') c.rotate(Math.PI / 4);
      c.beginPath();
      c.moveTo(-a, 0);
      c.lineTo(a, 0);
      c.moveTo(0, -a);
      c.lineTo(0, a);
      c.stroke();
      c.restore();
    }
  }
  // la prioridad de fuego de la nave seleccionada: una mira sobre el enemigo marcado y una línea fina desde ella
  function mira(c, v, color) {
    const blanco = v.naves.find(n => n.id === v.blanco && n.viva);
    const nave = v.naves.find(n => n.id === v.seleccionada);
    if (!blanco || !nave) return;
    const r = blanco.largo * 0.95;
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([3, 7]);
    c.beginPath();
    c.moveTo(nave.x, nave.y);
    c.lineTo(blanco.x, blanco.y);
    c.stroke();
    c.setLineDash([14, 10]);
    circulo(c, blanco.x, blanco.y, r);
    c.stroke();
    c.setLineDash([]);
  }
  // los fantasmas: cómo estará la nave al final de cada turno, con su número
  function fantasmas(c, nave, lista, color) {
    c.font = '700 15px sans-serif';
    c.textAlign = 'center';
    for (const f of lista) {
      casco(c, { ...nave, x: f.x, y: f.y, orientacion: f.orientacion }, color, true);
      c.fillStyle = color;
      c.fillText(String(f.turno), f.x, f.y - nave.largo * 0.5);
    }
  }
  // las demás naves propias con orden (o a la deriva): su ruta y su orden en tenue, sin fantasmas
  function otras(c, lista, color) {
    c.globalAlpha = 0.35;
    for (const o of lista) {
      ruta(c, o.ruta, color);
      if (o.orden) orden(c, o.orden, color);
    }
    c.globalAlpha = 1;
  }
  // la nave seleccionada: un aro de puntos alrededor
  function seleccion(c, nave, color) {
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([4, 6]);
    circulo(c, nave.x, nave.y, nave.largo * 0.95);
    c.stroke();
    c.setLineDash([]);
  }
  // todo lo de la planificación del jugador: las otras naves en tenue y, de la seleccionada, su aro, la ruta, los fantasmas y la orden
  // con sus botones (a la deriva, solo la ruta y los fantasmas)
  function plan(c, v, color) {
    const nave = v.naves.find(n => n.id === v.seleccionada && n.viva);
    if (!nave) return;
    otras(c, v.otras || [], color);
    seleccion(c, nave, COLOR.tinta);
    if (!v.orden && !v.suelta) return;
    ruta(c, v.prevision.ruta, color);
    fantasmas(c, nave, v.prevision.fantasmas, color);
    if (!v.orden) return;
    orden(c, v.orden, color);
    botones(c, v.orden, v.maxPasos, color);
  }
  // los disparos recientes: una línea del color de su tipo de daño y, donde acaba, un aro que crece (en la nave), un destello del escudo
  // o el estallido blanco de un misil derribado por la defensa puntual
  function trazas(c, lista) {
    c.lineWidth = 3;
    for (const t of lista) {
      c.globalAlpha = Math.max(0, 1 - t.edad);
      c.strokeStyle = COLOR[t.tipo];
      c.beginPath();
      c.moveTo(t.de.x, t.de.y);
      c.lineTo(t.a.x, t.a.y);
      c.stroke();
      if (t.fin === 'derribado') c.strokeStyle = COLOR.tinta;
      if (t.fin === 'escudo') c.strokeStyle = COLOR.energia;
      circulo(c, t.a.x, t.a.y, t.fin === 'nave' || !t.fin ? 6 + 14 * t.edad : 4 + 22 * t.edad);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // pinta una vista entera: { mapa, naves, arcos, seleccionada, orden, prevision, suelta, maxPasos, otras, blanco, trazas } (al planificar, los arcos son
  // solo los de la seleccionada)
  function dibuja(c, v) {
    const vivas = v.naves.filter(n => n.viva);
    fondo(c, v.mapa);
    if (v.arcos) vivas.filter(n => n.id === v.seleccionada).forEach(n => arcos(c, n, COLOR[n.bando]));
    plan(c, v, COLOR.jugador);
    mira(c, v, COLOR.cinetica);
    for (const n of vivas) {
      escudo(c, n, COLOR[n.bando]);
      casco(c, n, COLOR[n.bando], false);
      barras(c, n, COLOR[n.bando]);
    }
    trazas(c, v.trazas || []);
  }
  return { dibuja, COLOR };
})();
