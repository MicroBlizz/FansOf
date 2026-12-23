// Fans of Armada · adaptador · PINTAR: dibuja el mapa en el lienzo con formas planas (el juguete valida reglas, no gráficos): el fondo,
// las naves con sus torres, el escudo por sectores, las barras de blindaje y casco con sus módulos, los arcos de tiro, la orden con sus pasos, su ruta y los
// fantasmas de cada turno, los proyectiles en el aire con su trayectoria y los fines de disparo.
// Recibe una vista ya montada (las fotos de las naves) y no sabe nada de la partida.
'use strict';
AR.pintar = (() => {
  const COLOR = { jugador: '#5cd4f0', enemigo: '#f2b84b', energia: '#7ad7ff', cinetica: '#f4f1e8', explosiva: '#ff8a3c', fondo: '#0e1320', marco: '#06080f', linea: '#1c2644', panel: '#18203a', tinta: '#e6eaf5', blindaje: '#9aa6c8',
    pulso: '#bfe9ff', humo: '#8a93ad', emp: '#b36bff', haz: '#e8fbff', aviso: '#ff5a5a',
    oro: '#ffcf4a', roca: '#4a4f63', escolta: '#8ef0a8', reparacion: '#8ef0a8' };
  // el color de una nave: el de su bando, o el del convoy si es una nave escoltada
  const colorDe = n => (n.escolta ? COLOR.escolta : COLOR[n.bando]);
  const RAD = Math.PI / 180;
  const VUELTA = Math.PI * 2;
  // dónde empieza el arco de cada sector, en grados respecto a la proa
  const SECTOR = { proa: -45, estribor: 45, popa: 135, babor: -135 };

  // el aumento con el que se pinta ahora (el de la cámara, AR.camara): lo que debe medir lo mismo en la pantalla con cualquier zoom
  // (los rótulos, las barras y los puntos de las torres) se divide por él, para no tapar el modelo al acercarse
  function aumento(c) {
    const t = c.getTransform();
    return Math.hypot(t.a, t.b) || 1;
  }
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
  // el fondo del mapa; alejada la cámara (tarea 743), alrededor queda el marco, más oscuro, con el borde del mapa marcado
  function fondo(c, mapa) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = COLOR.marco;
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
    c.fillStyle = COLOR.fondo;
    c.fillRect(0, 0, mapa.ancho, mapa.alto);
    c.strokeStyle = COLOR.linea;
    c.lineWidth = 1 / aumento(c);   // la rejilla, fina con cualquier zoom
    rejilla(c, mapa);
    c.fillStyle = COLOR.panel;
    circulo(c, mapa.ancho - 190, 150, 90);
    c.fill();
    circulo(c, mapa.ancho - 60, 270, 20);
    c.fill();
    c.strokeStyle = COLOR.blindaje;
    c.lineWidth = 2 / aumento(c);
    c.strokeRect(0, 0, mapa.ancho, mapa.alto);
  }

  // un punto por torre: en su anclaje del modelo 3D si lo tiene (`pos`) y, si no, delante las de proa y detrás las de popa; más tenue
  // mientras recarga y más pequeño si es un arma secundaria
  function torres(c, n, color, anclajes = null) {
    const cuenta = { proa: 0, popa: 0 };
    const k = 1 / aumento(c);
    c.fillStyle = color;
    for (const t of n.torres) {
      const lado = t.montaje === 180 ? 'popa' : 'proa';
      const pos = (anclajes && t.anclaje && anclajes[t.anclaje]) || t.pos;   // con modelo de facción, su propio anclaje
      const x = pos ? pos[0] * n.largo : (lado === 'proa' ? 1 : -1) * n.largo * (0.12 + 0.14 * cuenta[lado]);
      const y = pos ? pos[1] * n.largo : 0;
      cuenta[lado] += 1;
      c.globalAlpha = t.espera > 0 ? 0.35 : 1;
      circulo(c, x, y, (t.arco >= 180 ? 3 : 5) * k);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  function cuna(c, l) {
    const a = l * 0.32;
    c.beginPath();
    c.moveTo(l / 2, 0);
    c.lineTo(l / 6, -a);
    c.lineTo(-l / 2, -a * 0.8);
    c.lineTo(-l / 2, a * 0.8);
    c.lineTo(l / 6, a);
    c.closePath();
  }
  // el casco: una cuña con la proa a la derecha. El fantasma (dónde acabará el turno) va a trazos y sin torres. `modelo` (de
  // AR.modelosMapa: { anclajes }) si el casco ya lo pinta su modelo 3D: entonces solo un contorno tenue del color del bando y sus torres
  function casco(c, n, color, fantasma, modelo = null) {
    c.save();
    c.translate(n.x, n.y);
    c.rotate(n.orientacion * RAD);
    c.strokeStyle = color;
    cuna(c, n.largo * (modelo ? modelo.ajuste : 1));
    if (modelo) {
      c.globalAlpha = 0.35;
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 1;
      torres(c, n, color, modelo.anclajes);
      c.restore();
      return;
    }
    c.globalAlpha = fantasma ? 0.45 : 1;
    c.setLineDash(fantasma ? [6, 6] : []);
    c.lineWidth = 3;
    c.fillStyle = COLOR.panel;
    c.fill();
    c.stroke();
    if (!fantasma) torres(c, n, color);
    c.restore();
  }

  // el escudo: un arco por sector encendido, más tenue cuanto menos queda y más grueso cuanto más tope tiene (con menos sectores encendidos,
  // cada uno se lleva más reserva); los apagados no se pintan
  function escudo(c, n, color) {
    const max = n.defensas.max.escudo;
    c.strokeStyle = color;
    for (const s of Object.keys(SECTOR)) {
      const tope = n.defensas.tope[s];
      const f = tope ? n.defensas.escudo[s] / tope : 0;
      if (f <= 0.01) continue;
      c.lineWidth = 5 * Math.sqrt(tope / max);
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
    const nombre = n.bando === 'jugador' && !n.escolta ? `${n.id.slice(n.id.lastIndexOf('-') + 1)} · ${tr(n.nombre)}` : tr(n.nombre);
    const d = n.defensas;
    const ancho = 90;
    const x = -ancho / 2;
    const y = -40;
    // miden lo mismo en la pantalla con cualquier zoom: se pintan desde el borde de arriba de la nave a escala 1 / aumento
    const k = 1 / aumento(c);
    c.save();
    c.translate(n.x, n.y - n.largo * 0.75);
    c.scale(k, k);
    c.fillStyle = COLOR.tinta;
    c.font = '700 16px sans-serif';
    c.textAlign = 'center';
    c.fillText(nombre, 0, y - 6);
    barra(c, x, y, ancho, d.max.blindaje ? d.blindaje / d.max.blindaje : 0, COLOR.blindaje);
    barra(c, x, y + 9, ancho, d.casco / d.max.casco, color);
    antimisiles(c, n, x + ancho + 8, y);
    huecos(c, n, x, y + 18);
    c.restore();
  }
  // los módulos bajo las barras, un cuadro por hueco: lleno si funciona, morado si un EMP lo ha apagado y tachado si está roto
  function huecos(c, n, x, y) {
    c.lineWidth = 1.5;
    (n.averias || []).forEach((h, i) => {
      const hx = x + i * 12;
      c.strokeStyle = h.roto ? COLOR.aviso : COLOR.blindaje;
      c.fillStyle = h.aturdido > 0 ? COLOR.emp : COLOR.blindaje;
      if (!h.roto) c.fillRect(hx, y, 8 * Math.max(0.25, h.vida / h.max), 8);
      c.strokeRect(hx, y, 8, 8);
      if (h.roto) {
        c.beginPath();
        c.moveTo(hx, y);
        c.lineTo(hx + 8, y + 8);
        c.moveTo(hx + 8, y);
        c.lineTo(hx, y + 8);
        c.stroke();
      }
    });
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
  // la familia de un proyectil, para su forma: la del arma que lo disparó (`forma`, en ARMADA.armas)
  const familia = p => p.forma;
  // una estela de bolitas detrás de un proyectil que se apagan y se encogen; `paso` es la separación y `n` cuántas
  function estela(c, p, color, n, paso, radio) {
    const rumbo = Math.atan2(p.vy, p.vx);
    c.fillStyle = color;
    for (let k = 1; k <= n; k++) {
      c.globalAlpha = 0.5 * (1 - k / (n + 1));
      circulo(c, p.x - Math.cos(rumbo) * k * paso, p.y - Math.sin(rumbo) * k * paso, radio * (1 - 0.6 * k / n));
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // un trazo corto de largo `l` que acaba en el proyectil, con su grosor y su color
  function trazo(c, p, l, grosor, color) {
    const rumbo = Math.atan2(p.vy, p.vx);
    c.lineCap = 'round';
    c.lineWidth = grosor;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(p.x - Math.cos(rumbo) * l, p.y - Math.sin(rumbo) * l);
    c.lineTo(p.x, p.y);
    c.stroke();
    c.lineCap = 'butt';
  }
  // la punta de un misil o un torpedo: un triángulo apuntando hacia donde va, de largo `l` y ancho `w`
  function punta(c, p, l, w, color) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(Math.atan2(p.vy, p.vx));
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(l, 0);
    c.lineTo(-l * 0.5, -w);
    c.lineTo(-l * 0.5, w);
    c.closePath();
    c.fill();
    c.restore();
  }
  // lo que dibuja cada familia: una forma distinta para reconocerla de un vistazo
  const FORMA = {
    gatling: (c, p) => trazo(c, p, 16, 1.5, COLOR.cinetica),
    canon: (c, p) => {
      trazo(c, p, 9, 2.5, COLOR.cinetica);
      c.fillStyle = COLOR.tinta;
      circulo(c, p.x, p.y, 3.5);
      c.fill();
    },
    artilleria: (c, p) => {
      c.globalAlpha = 0.35;
      c.fillStyle = '#000';
      circulo(c, p.x + 5, p.y + 8, 8);   // la sombra: está alto y va lento
      c.fill();
      c.globalAlpha = 1;
      c.fillStyle = COLOR.blindaje;
      c.strokeStyle = COLOR.tinta;
      c.lineWidth = 2;
      circulo(c, p.x, p.y, 7);
      c.fill();
      c.stroke();
    },
    pulsos: (c, p) => {
      trazo(c, p, 12, 5, COLOR.energia);
      trazo(c, p, 12, 2, COLOR.pulso);
    },
    misil: (c, p) => {
      estela(c, p, COLOR.humo, 6, 8, 5);
      punta(c, p, 9, 4, COLOR.explosiva);
    },
    emp: (c, p) => {
      estela(c, p, COLOR.humo, 6, 8, 5);
      c.strokeStyle = COLOR.emp;
      c.lineWidth = 2;
      c.globalAlpha = 0.8;
      circulo(c, p.x, p.y, 13);
      c.stroke();
      c.globalAlpha = 1;
      punta(c, p, 9, 4, COLOR.emp);
    },
    torpedo: (c, p) => {
      estela(c, p, COLOR.humo, 14, 9, 7);
      punta(c, p, 16, 7, COLOR.explosiva);
      c.fillStyle = COLOR.tinta;
      circulo(c, p.x, p.y, 3);
      c.fill();
    },
  };
  // los proyectiles en el aire, cada uno con la forma de su familia (una forma que no se conoce sale como la bala del cañón)
  function proyectiles(c, lista) {
    for (const p of lista) (FORMA[familia(p)] || FORMA.canon)(c, p);
  }
  // la trayectoria prevista de los proyectiles en el aire: una línea discontinua tenue del color de su daño
  function trayectorias(c, lista) {
    c.lineWidth = 1.5;
    c.setLineDash([5, 7]);
    c.globalAlpha = 0.4;
    for (const p of lista.filter(x => x.prevision)) {
      c.strokeStyle = COLOR[p.tipo];
      c.beginPath();
      p.prevision.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
    }
    c.setLineDash([]);
    c.globalAlpha = 1;
  }
  // el aviso sobre una nave propia a la que va un proyectil: un aro rojo alrededor
  function avisos(c, naves, ids) {
    c.strokeStyle = COLOR.aviso;
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    for (const n of naves.filter(x => ids.includes(x.id) && x.viva)) {
      circulo(c, n.x, n.y, n.largo * 1.1);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // una línea de un disparo instantáneo de un punto a otro
  function linea(c, t, grosor, color) {
    c.lineWidth = grosor;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(t.de.x, t.de.y);
    c.lineTo(t.a.x, t.a.y);
    c.stroke();
  }
  // lo que lleva línea: el haz (gruesa, con brillo), el railgun (fina, con una onda en el blanco) y la trazadora de la defensa puntual
  function lineaDe(c, t) {
    if (t.haz) {
      linea(c, t, 8, COLOR.energia);
      linea(c, t, 3, COLOR.haz);
    } else if (t.railgun) {
      linea(c, t, 2, COLOR[t.tipo]);
    } else if (t.antimisil) {
      linea(c, t, 1.5, COLOR.tinta);
    }
  }
  // el color y el radio del aro donde acaba un disparo: en la nave un aro que crece, en el escudo un destello, un derribo el estallido
  // blanco (más grande), un proyectil perdido un apagado pequeño y el haz sin aro
  function aro(t) {
    if (t.haz) return { color: COLOR.haz, radio: 6 };
    if (t.fin === 'derribado') return { color: COLOR.tinta, radio: 6 + 26 * t.edad };
    if (t.fin === 'perdido') return { color: COLOR.humo, radio: 3 + 8 * t.edad };
    if (t.fin === 'escudo') return { color: COLOR.energia, radio: 4 + 22 * t.edad };
    return { color: COLOR[t.tipo], radio: t.railgun ? 6 + 30 * t.edad : 6 + 14 * t.edad };
  }
  // los fines de disparo recientes: la línea de lo instantáneo (haz, railgun, trazadora antimisil) y, donde acaba, su aro o estallido
  function trazas(c, lista) {
    for (const t of lista) {
      c.globalAlpha = Math.max(0, 1 - t.edad);
      lineaDe(c, t);
      const r = aro(t);
      c.lineWidth = 3;
      c.strokeStyle = r.color;
      circulo(c, t.a.x, t.a.y, r.radio);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // la misión de un escenario: los asteroides, la zona del fuego de apoyo si la hay y el objetivo: el aro dorado de la zona (con un trozo
  // por cada turno que pide, lleno si ya lo lleva) y el pecio en su centro, o el aro alrededor del jefe que hay que hundir
  function mision(c, m, naves) {
    const o = m.objetivo;
    rocas(c, m.asteroides);
    if (m.apoyo) zona(c, m.apoyo);
    if (o.destruir !== undefined) {
      jefe(c, o, naves);
      return;
    }
    c.strokeStyle = COLOR.oro;
    c.lineWidth = 3;
    c.setLineDash([14, 10]);
    circulo(c, o.x, o.y, o.radio);
    c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < o.turnos; i++) {
      c.fillStyle = i < o.llevados ? COLOR.oro : COLOR.panel;
      c.fillRect(o.x - o.turnos * 9 + i * 18, o.y + o.radio + 10, 14, 8);
    }
    c.save();
    c.translate(o.x, o.y);
    c.rotate(0.5);
    c.fillStyle = COLOR.humo;
    c.fillRect(-34, -10, 54, 20);
    c.fillRect(26, -6, 12, 12);
    c.strokeStyle = COLOR.oro;
    c.lineWidth = 2;
    c.strokeRect(-34, -10, 54, 20);
    c.restore();
  }
  // los asteroides, roca gris
  function rocas(c, asteroides) {
    for (const a of asteroides) {
      c.fillStyle = COLOR.roca;
      c.strokeStyle = COLOR.humo;
      c.lineWidth = 2;
      circulo(c, a.x, a.y, a.r);
      c.fill();
      c.stroke();
      c.fillStyle = COLOR.fondo;
      circulo(c, a.x - a.r * 0.3, a.y - a.r * 0.2, a.r * 0.22);
      c.fill();
    }
  }
  // el objetivo de destruir: un aro dorado a trazos alrededor de cada nave viva del casco que hay que hundir
  function jefe(c, o, naves) {
    c.strokeStyle = COLOR.oro;
    c.lineWidth = 3;
    c.setLineDash([14, 10]);
    for (const n of naves.filter(x => x.viva && x.bando === 'enemigo' && x.casco === o.destruir)) {
      circulo(c, n.x, n.y, n.largo * 0.95);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // la zona que marca el fuego de apoyo para este turno: un círculo rojo a trazos con una cruz en el centro
  function zona(c, z) {
    c.strokeStyle = COLOR.aviso;
    c.fillStyle = COLOR.aviso;
    c.lineWidth = 3;
    c.setLineDash([10, 8]);
    circulo(c, z.x, z.y, z.radio);
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 0.12;
    c.fill();
    c.globalAlpha = 1;
    c.beginPath();
    c.moveTo(z.x - 14, z.y);
    c.lineTo(z.x + 14, z.y);
    c.moveTo(z.x, z.y - 14);
    c.lineTo(z.x, z.y + 14);
    c.stroke();
  }
  // los bombardeos del fuego de apoyo mientras se ejecuta el turno: un aro rojo que crece y se apaga
  function bombardeos(c, lista) {
    c.strokeStyle = COLOR.aviso;
    c.lineWidth = 5;
    for (const b of lista) {
      c.globalAlpha = Math.max(0, 1 - b.edad);
      circulo(c, b.punto.x, b.punto.y, b.radio * (0.3 + 0.7 * b.edad));
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // la ruta que le queda al convoy: a trazos, del color del convoy, de paso en paso
  function rutaConvoy(c, rutas, naves) {
    c.strokeStyle = COLOR.escolta;
    c.lineWidth = 2;
    c.setLineDash([4, 10]);
    for (const r of rutas) {
      const n = naves.find(x => x.id === r.id);
      c.beginPath();
      c.moveTo(n ? n.x : r.pasos[0].x, n ? n.y : r.pasos[0].y);
      for (const p of r.pasos) c.lineTo(p.x, p.y);
      c.stroke();
    }
    c.setLineDash([]);
  }
  // la nave taller reparando: una línea fina verde de la taller a cada nave que repara
  function reparaciones(c, lista) {
    c.globalAlpha = 0.7;
    for (const r of lista) linea(c, r, 2, COLOR.reparacion);
    c.globalAlpha = 1;
  }
  // la chatarra en el mapa: unos trozos grises alrededor de su sitio, más cuanto más vale
  function chatarra(c, piezas) {
    c.fillStyle = COLOR.blindaje;
    c.strokeStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    for (const p of piezas) {
      const n = Math.min(8, 2 + Math.round(p.valor / 10));
      for (let i = 0; i < n; i++) {
        const a = i * 2.4;
        const r = 6 + (i % 3) * 8;
        c.save();
        c.translate(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        c.rotate(a);
        c.fillRect(-6, -3.5, 12, 7);
        c.strokeRect(-6, -3.5, 12, 7);
        c.restore();
      }
    }
  }
  // el lienzo limpio (con modelos) o con el fondo, y la cámara puesta
  function empieza(c, v) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (v.modelos) c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    if (v.matriz) c.setTransform(...v.matriz);
    if (!v.modelos) fondo(c, v.mapa);
  }
  // pinta una vista entera: { mapa, naves, proyectiles, avisan, arcos, seleccionada, orden, prevision, suelta, maxPasos, otras, blanco, trazas, reparaciones, bombardeos, chatarra, mision } (al planificar, los arcos son
  // solo los de la seleccionada). `modelos` = { puestas } (opcional, de AR.modelosMapa): entonces el fondo y los modelos van en sus propios
  // lienzos, debajo de este, así que aquí no se pinta el fondo, y las naves de `puestas` (id -> { anclajes }) no llevan casco plano.
  // `matriz` (opcional, de AR.camara.matriz): la cámara con la que se pinta el mapa; sin ella, el mapa entero
  function dibuja(c, v) {
    const vivas = v.naves.filter(n => n.viva);
    empieza(c, v);
    if (v.mision) mision(c, v.mision, v.naves);   // debajo del plan: la ruta y sus asas se ven encima de las rocas
    if (v.mision && v.mision.convoy) rutaConvoy(c, v.mision.convoy, v.naves);
    if (v.arcos && !v.limpia) vivas.filter(n => n.id === v.seleccionada).forEach(n => arcos(c, n, colorDe(n)));
    plan(c, v, COLOR.jugador);
    chatarra(c, v.chatarra || []);
    trayectorias(c, v.proyectiles || []);
    avisos(c, v.naves, v.avisan || []);
    mira(c, v, COLOR.cinetica);
    for (const n of vivas) {
      const modelo = v.modelos ? v.modelos.puestas.get(n.id) : null;
      if (v.limpia && modelo) continue;   // la vista limpia del laboratorio: el modelo solo, sin escudo, contorno, torres ni barras
      escudo(c, n, colorDe(n));
      casco(c, n, colorDe(n), false, modelo);
      barras(c, n, colorDe(n));
    }
    reparaciones(c, v.reparaciones || []);
    bombardeos(c, v.bombardeos || []);
    proyectiles(c, v.proyectiles || []);
    trazas(c, v.trazas || []);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  return { dibuja, fondo, COLOR };
})();
