// Fans Of · paquete games/tiny/paquetes/juego.js (construir, ADR 276): 56 archivos; la tabla de líneas va en games/tiny/paquetes/juego.js.lineas.json
// Tiny Fans · TEXTOS (datos): los nombres de lo que sale en varias pantallas (materiales, mejoras, piezas del nido, bichos y pantallas),
// para que todos los escriban igual. En español; se enseñan con tr(TN.textos.materiales.carton) y su inglés está en idioma/en-base.js.
// Las frases de cada pantalla van en su archivo, con tr('…') y su inglés en el diccionario de su zona. Dueño: N1 (arquitectura).
'use strict';
TN.textos = TN.congela({
  juego: 'TINY FANS',
  materiales: { carton: 'Cartón', grapas: 'Grapas', migas: 'Migas', plastico: 'Plástico', pilas: 'Pilas' },
  mejoras: { 'grapa-doble': 'Grapa doble', 'punta-afilada': 'Punta afilada', 'cafe-cargado': 'Café cargado', 'pila-repuesto': 'Pila de repuesto' },
  piezas: { 'pared-carton': 'Pared de cartón', 'pared-plastico': 'Pared de plástico', puerta: 'Puerta', chinchetas: 'Chinchetas', almacen: 'Almacén',
    ratonera: 'Ratonera', pegamento: 'Charco de pegamento', ventilador: 'Ventilador' },
  bichos: { hormiga: 'Hormiga', arana: 'Araña', cucaracha: 'Cucaracha', zapato: 'Zapato' },
  pantallas: { nido: 'Nido', expedicion: 'Expedición', asalto: 'Asaltos' },
});

;
// Tiny Fans · dominio · AZAR: el dominio no tira dados por su cuenta. TN.azar(semilla) da un generador que, con la misma semilla, repite
// siempre la misma serie: así una expedición se puede repetir en un test o con un robot. La semilla la pone quien llama (el caso de uso).
// Dueño: N1 (arquitectura).
'use strict';
TN.azar = semilla => {
  let a = semilla >>> 0;
  // un número en [0, 1) (mulberry32)
  const uno = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    uno,
    entre: (min, max) => min + uno() * (max - min),                    // un número en [min, max)
    entero: (min, max) => min + Math.floor(uno() * (max - min + 1)),   // un entero de min a max, los dos incluidos
    elige: lista => lista[Math.floor(uno() * lista.length)],
    pasa: probabilidad => uno() < probabilidad,
  };
};

;
// Tiny Fans · dominio · MAPA: el suelo de la parada. Con los datos de reglas.mapa dice en qué anillo cae un punto, si está en el nido,
// en el río (que frena) o en una tela, si choca con un mueble o con el borde y dónde queda tras moverse. El choque es genérico
// (desliza con una lista de muebles y unos límites) y lo usa también el asalto. Puro. Dueño: N3 (dominio de la expedición).
'use strict';
TN.mapa = {
  // 0 (cerca), 1 (en medio) o 2 (lejos)
  anillo(reglas, x, z) {
    const m = reglas.mapa, d = Math.hypot(x - m.nido.x, z - m.nido.z);
    return d < m.anillos[0] ? 0 : d < m.anillos[1] ? 1 : 2;
  },
  enNido(reglas, x, z) {
    const n = reglas.mapa.nido;
    return Math.hypot(x - n.x, z - n.z) <= n.radio;
  },
  // dentro del río y fuera de los puentes
  enRio(reglas, x, z) {
    const { rio, puentes } = reglas.mapa;
    if (puentes.some(p => Math.hypot(x - p.x, z - p.z) <= p.radio)) return false;
    for (let i = 1; i < rio.puntos.length; i++) {
      if (TN.mapa.aSegmento(x, z, rio.puntos[i - 1], rio.puntos[i]) <= rio.ancho / 2) return true;
    }
    return false;
  },
  // cuánto se anda en ese punto (1 normal; menos en el río)
  freno(reglas, x, z) { return TN.mapa.enRio(reglas, x, z) ? reglas.mapa.rio.freno : 1; },
  // distancia de un punto a un segmento [[x, z], [x, z]]
  aSegmento(x, z, a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    const k = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0;
    return Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz);
  },
  // ¿algo de ese radio en (x, z) pisa un mueble o se sale del borde?
  choca(reglas, x, z, radio) {
    const lim = reglas.mapa.limite - radio;
    if (Math.abs(x) > lim || Math.abs(z) > lim) return true;
    return reglas.mapa.muebles.some(m => TN.mapa.empujeDe(m, x, z, radio) !== null);
  },
  // dónde queda algo de ese radio que quiere ir de (x, z) a (ax, az) sin atravesar muebles ni salirse: { x, z }
  mueve(reglas, x, z, ax, az, radio) {
    const l = reglas.mapa.limite;
    return TN.mapa.desliza(x, z, ax, az, radio, reglas.mapa.muebles, { x0: -l, x1: l, z0: -l, z1: l });
  },
  // lo mismo con cualquier lista de muebles y límites { x0, x1, z0, z1 }: va a trocitos para no atravesar lo fino
  desliza(x, z, ax, az, radio, muebles, lim) {
    const trozos = Math.max(1, Math.ceil(Math.hypot(ax - x, az - z) / (radio * 0.8)));
    let p = { x, z };
    for (let i = 1; i <= trozos; i++) {
      p = TN.mapa.sinChoque({ x: p.x + (ax - x) / trozos, z: p.z + (az - z) / trozos }, radio, muebles, lim);
    }
    return p;
  },
};
// saca el punto de los muebles que pisa y lo deja dentro de los límites
TN.mapa.sinChoque = (p, radio, muebles, lim) => {
  let { x, z } = p;
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    for (const m of muebles) {
      const e = TN.mapa.empujeDe(m, x, z, radio);
      if (e) { x += e.x; z += e.z; }
    }
  }
  return { x: Math.max(lim.x0 + radio, Math.min(lim.x1 - radio, x)), z: Math.max(lim.z0 + radio, Math.min(lim.z1 - radio, z)) };
};
// cuánto hay que empujar algo de ese radio para sacarlo del mueble, o null si no lo toca
TN.mapa.empujeDe = (m, x, z, radio) => (m.forma === 'circulo' ? TN.mapa.empujeCirculo(m, x, z, radio) : TN.mapa.empujeCaja(m, x, z, radio));
TN.mapa.empujeCirculo = (m, x, z, radio) => {
  const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), falta = m.radio + radio - d;
  if (falta <= 0) return null;
  return d > 1e-9 ? { x: dx / d * falta, z: dz / d * falta } : { x: falta, z: 0 };
};
TN.mapa.empujeCaja = (m, x, z, radio) => {
  const g = m.giro || 0, c = Math.cos(g), s = Math.sin(g);
  const lx = (x - m.x) * c + (z - m.z) * s, lz = -(x - m.x) * s + (z - m.z) * c;   // al marco del mueble
  const e = TN.mapa.empujeCajaLocal(m.ancho / 2, m.fondo / 2, lx, lz, radio);
  return e && { x: e.x * c - e.z * s, z: e.x * s + e.z * c };
};
TN.mapa.empujeCajaLocal = (hx, hz, lx, lz, radio) => {
  const cx = Math.max(-hx, Math.min(hx, lx)), cz = Math.max(-hz, Math.min(hz, lz));
  const dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz);
  if (d >= radio) return null;
  if (d > 1e-9) return { x: dx / d * (radio - d), z: dz / d * (radio - d) };
  // el centro está dentro: sale por el lado más cercano
  const px = hx - Math.abs(lx) + radio, pz = hz - Math.abs(lz) + radio;
  return px < pz ? { x: Math.sign(lx || 1) * px, z: 0 } : { x: 0, z: Math.sign(lz || 1) * pz };
};

;
// Tiny Fans · dominio · BECARIO: el becario y su batería (gasto por tiempo, batería roja, golpes, pilas, frenado por la tela y el río,
// lanzado por el pisotón). Puro: sin reloj ni pantalla; el paso de tiempo (dt) se le pasa. Dueño: N3 (dominio de la expedición).
'use strict';
TN.Becario = class Becario {
  #x; #z; #bateria; #max; #tela = 0; #telaFreno = 1;

  constructor(x, z, bateria, max) { this.#x = x; this.#z = z; this.#bateria = bateria; this.#max = max; }

  // nace en el nido (o donde se diga) con la batería llena (o la que se diga)
  static nuevo(reglas, x = reglas.mapa.nido.x, z = reglas.mapa.nido.z, bateria = reglas.becario.bateria) {
    return new Becario(x, z, Math.min(bateria, reglas.becario.bateria), reglas.becario.bateria);
  }

  get x() { return this.#x; }
  get z() { return this.#z; }
  get bateria() { return this.#bateria; }
  get max() { return this.#max; }
  get enTela() { return this.#tela > 0; }
  get cayo() { return this.#bateria <= 0; }

  // anda con el mando { mx, mz } (largo de 0 a 1) durante dt segundos; factor: lo que suman las mejoras; freno: el del suelo (río)
  anda(reglas, mx, mz, dt, factor = 1, freno = 1) {
    const largo = Math.hypot(mx, mz), k = largo > 1 ? 1 / largo : 1;
    const v = reglas.becario.velocidad * factor * freno * (this.#tela > 0 ? this.#telaFreno : 1) * dt;
    this.#tela = Math.max(0, this.#tela - dt);
    if (!largo) return;
    this.#pon(TN.mapa.mueve(reglas, this.#x, this.#z, this.#x + mx * k * v, this.#z + mz * k * v, reglas.becario.radio));
  }
  // otra forma de moverse (el asalto, con sus propios muebles): quien llama ya ha calculado dónde queda
  ponEn(p) { this.#pon(p); }
  #pon(p) { this.#x = p.x; this.#z = p.z; }

  // gasto por tiempo: dura = cuánto más dura la batería (mejoras); por debajo de la roja cuenta menos, sin decirlo
  gasta(reglas, dt, dura = 1) {
    const roja = reglas.becario.bateriaRoja;
    const g = reglas.becario.gastoPorSegundo * dt / dura * (this.#bateria < roja.desde ? roja.gasto : 1);
    this.#bateria = Math.max(0, this.#bateria - g);
  }
  // un golpe: devuelve la batería que queda
  golpe(dano) {
    this.#bateria = Math.max(0, this.#bateria - dano);
    return this.#bateria;
  }
  recarga(n) {
    this.#bateria = Math.min(this.#max, this.#bateria + n);
    return this.#bateria;
  }
  // la tela de la araña frena (freno) durante unos segundos
  pisaTela(segundos, freno) {
    this.#tela = segundos;
    this.#telaFreno = freno;
  }
  // el pisotón del zapato: quita lo suyo (nunca tumba de un golpe con más de noTumbaConMasDe) y lanza lejos del centro (cx, cz)
  pisoton(reglas, cx, cz) {
    const g = reglas.gigante;
    const queda = this.#bateria - g.dano;
    this.#bateria = this.#bateria > g.noTumbaConMasDe ? Math.max(1, queda) : Math.max(0, queda);
    const dx = this.#x - cx, dz = this.#z - cz, d = Math.hypot(dx, dz);
    const ux = d > 1e-6 ? dx / d : 1, uz = d > 1e-6 ? dz / d : 0;
    this.#pon(TN.mapa.mueve(reglas, this.#x, this.#z, this.#x + ux * g.lanza, this.#z + uz * g.lanza, reglas.becario.radio));
    return this.#bateria;
  }
};

;
// Tiny Fans · dominio · BICHOS: hormiga, araña y cucaracha (puntos dormidos que despiertan fuera de pantalla, persecución, mordisco,
// grupos de hormigas que rodean, la araña que vuelve a su tela, los que calientan los primeros segundos, el primer mordisco perdonado
// y las oleadas cazadoras). Puro: el tiempo y la posición del becario se le pasan. Dueño: N3 (dominio de la expedición).
'use strict';
TN.Bichos = class Bichos {
  #lista = []; #sig = 1;
  #turno = 0;

  // lista: [{ clase, x, z, grupo?, tela? }], dormidos hasta que el becario se acerca
  static nuevos(reglas, lista) {
    const b = new Bichos();
    for (const d of lista) b.#crea(reglas, d, false, false);
    return b;
  }

  #crea(reglas, d, despierto, caza) {
    const c = reglas.bichos.clases[d.clase];
    const b = { id: this.#sig++, clase: d.clase, x: d.x, z: d.z, vida: c.vida, vidaMax: c.vida, despierto, caza, casa: { x: d.x, z: d.z },
      tela: d.tela || null, hueco: d.hueco || 0, espera: 0, toca: false, visto: 0 };
    this.#lista.push(b);
    return b;
  }

  // los que hay en el suelo, en copia: [{ id, clase, x, z, vida, vidaMax, despierto, caza }]
  get lista() {
    return this.#lista.map(b => ({ id: b.id, clase: b.clase, x: b.x, z: b.z, vida: b.vida, vidaMax: b.vidaMax, despierto: b.despierto, caza: b.caza }));
  }
  get despiertos() { return this.#lista.filter(b => b.despierto).length; }
  // a los que se puede disparar: [{ id, x, z }]
  get blancos() { return this.#lista.filter(b => b.despierto).map(b => ({ id: b.id, x: b.x, z: b.z })); }

  // despierta los puntos dormidos que quedan entre `desde` y `hasta` del becario (así nacen fuera de pantalla). Devuelve eventos
  despierta(reglas, bx, bz) {
    const { desde, hasta } = reglas.bichos.despierta, ev = [];
    for (const b of this.#lista) {
      const d = Math.hypot(b.x - bx, b.z - bz);
      if (b.despierto || d < desde || d >= hasta || this.despiertos >= reglas.bichos.tope) continue;
      b.despierto = true;
      ev.push({ tipo: 'bicho-sale', bicho: b.id, clase: b.clase, x: b.x, z: b.z });
    }
    return ev;
  }

  // una oleada cazadora: [{ clase, x, z, hueco }], ya despierta y persiguiendo desde lejos. Devuelve eventos
  agrega(reglas, lista) {
    return lista.map(d => {
      const b = this.#crea(reglas, d, true, true);
      return { tipo: 'bicho-sale', bicho: b.id, clase: b.clase, x: b.x, z: b.z };
    });
  }

  // la oleada que toca a los t segundos (fila de la tabla), o null antes de la primera
  static oleada(reglas, t) {
    const filas = reglas.bichos.oleadas.tabla.filter(f => t >= f.desde);
    return filas.length ? filas[filas.length - 1] : null;
  }

  // mueve a los despiertos hacia el becario (o a su casa). t: segundos desde que salió (calientan)
  mueve(reglas, dt, t, bx, bz) {
    const torpe = t < reglas.trucos.calientan.segundos ? reglas.trucos.calientan.velocidad : 1;
    for (const b of this.#lista) if (b.despierto) this.#mueveUno(reglas, b, dt * torpe, bx, bz);
  }

  #mueveUno(reglas, b, dt, bx, bz) {
    const m = this.#meta(reglas, b, bx, bz), dx = m.x - b.x, dz = m.z - b.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return;
    const paso = Math.min(d, reglas.bichos.clases[b.clase].velocidad * TN.mapa.freno(reglas, b.x, b.z) * dt);
    const p = TN.mapa.mueve(reglas, b.x, b.z, b.x + dx / d * paso, b.z + dz / d * paso, reglas.bichos.radio);
    b.x = p.x; b.z = p.z;
  }

  // adónde va: al becario si caza o lo tiene cerca (las hormigas, a su hueco alrededor), si no a su casa (la araña, a su tela)
  #meta(reglas, b, bx, bz) {
    const d = Math.hypot(b.x - bx, b.z - bz), casa = b.tela || b.casa;
    const lejosDeCasa = b.tela && Math.hypot(bx - casa.x, bz - casa.z) > reglas.bichos.persigue;
    if (lejosDeCasa || (!b.caza && d >= reglas.bichos.persigue)) return casa;
    const r = reglas.bichos.rodea;
    if (b.clase === 'hormiga' && d < r.desde) return { x: bx + Math.cos(b.hueco) * r.radio, z: bz + Math.sin(b.hueco) * r.radio };
    return { x: bx, z: bz };
  }

  // los mordiscos de este paso: [{ bicho, clase, x, z, dano, perdonado }]. aSalvo: el becario está en el felpudo (no muerden)
  muerden(reglas, dt, t, bx, bz, aSalvo) {
    const fuera = [];
    this.#turno -= dt;   // muerden por turnos: entre un mordisco y el siguiente (de quien sea) pasa un mínimo
    for (const b of this.#lista) {
      if (!b.despierto) continue;
      this.#mira(reglas, b, dt, bx, bz);
      const m = this.#muerde(reglas, b, dt, t, Math.hypot(b.x - bx, b.z - bz) < reglas.bichos.muerde.alcance && !aSalvo);
      if (m) { fuera.push(m); this.#turno = reglas.bichos.muerde.entreMordiscos; }
    }
    return fuera;
  }

  // cuánto tiempo lleva a la vista (dentro de lo que enseña la pantalla alrededor del becario)
  #mira(reglas, b, dt, bx, bz) {
    const v = reglas.trucos.vista;
    if (Math.abs(b.x - bx) < v.ancho && Math.abs(b.z - bz) < v.alto) b.visto += dt;
  }

  #muerde(reglas, b, dt, t, toca) {
    const m = reglas.bichos.muerde, cal = reglas.trucos.calientan;
    if (toca && !b.toca) b.espera = Math.max(b.espera, t < cal.segundos ? cal.esperaAtaque : m.primero);
    b.toca = toca;
    b.espera -= dt;
    if (!toca || b.espera > 0 || this.#turno > 0) return null;
    b.espera = m.cada;
    const perdonado = reglas.trucos.primerMordiscoGratis && b.visto < reglas.trucos.vista.segundos;
    b.visto = Math.max(b.visto, reglas.trucos.vista.segundos);   // ya lo ha visto: el siguiente sí da
    return { bicho: b.id, clase: b.clase, x: b.x, z: b.z, dano: reglas.bichos.clases[b.clase].dano, perdonado };
  }

  // un golpe de grapa: { muere, bicho: { id, clase, x, z }, vida } o null si ese bicho ya no está
  dana(id, dano) {
    const i = this.#lista.findIndex(b => b.id === id);
    if (i < 0) return null;
    const b = this.#lista[i];
    b.vida = Math.max(0, b.vida - dano);
    if (b.vida <= 0) this.#lista.splice(i, 1);
    return { muere: b.vida <= 0, vida: b.vida, bicho: { id: b.id, clase: b.clase, x: b.x, z: b.z } };
  }
};

;
// Tiny Fans · dominio · BOTÍN Y MOCHILA: los montones del suelo (se cogen quedándose encima unos segundos) y la mochila de 8 huecos de 10
// (lo que no cabe se queda en el suelo). TN.Mochila se usa también en el asalto. Puro. Dueño: N3 (dominio de la expedición).
'use strict';
TN.Mochila = class Mochila {
  #huecos = []; #tope; #porHueco;

  constructor(tope, porHueco) { this.#tope = tope; this.#porHueco = porHueco; }

  static nueva(reglas) { return new Mochila(reglas.mochila.huecos, reglas.mochila.porHueco); }
  // Resultado: ok(mochila) o error('mochila-invalida'). huecos: [{ material, cantidad }]
  static desdeHuecos(reglas, huecos) {
    const m = Mochila.nueva(reglas);
    if (!Array.isArray(huecos) || huecos.length > m.#tope) return TN.error('mochila-invalida');
    for (const h of huecos) {
      const vale = h && reglas.botin.materiales[h.material] && Number.isInteger(h.cantidad) && h.cantidad > 0 && h.cantidad <= m.#porHueco;
      if (!vale) return TN.error('mochila-invalida', { hueco: h });
      m.#huecos.push({ material: h.material, cantidad: h.cantidad });
    }
    return TN.ok(m);
  }

  // mete lo que quepa; valor: cuánto ha entrado (0 si está llena)
  mete(material, cantidad) {
    if (!Number.isInteger(cantidad) || cantidad < 0) return TN.error('cantidad-invalida');
    let queda = cantidad;
    for (const h of this.#huecos) {
      if (h.material !== material) continue;
      const entra = Math.min(queda, this.#porHueco - h.cantidad);
      h.cantidad += entra; queda -= entra;
    }
    while (queda > 0 && this.#huecos.length < this.#tope) {
      const entra = Math.min(queda, this.#porHueco);
      this.#huecos.push({ material, cantidad: entra }); queda -= entra;
    }
    return TN.ok(cantidad - queda);
  }
  // saca n de un material (de los últimos huecos). Resultado: ok(n) o error('no-hay')
  saca(material, n = 1) {
    if (this.cuenta(material) < n) return TN.error('no-hay', { material });
    let queda = n;
    for (let i = this.#huecos.length - 1; i >= 0 && queda > 0; i--) {
      const h = this.#huecos[i];
      if (h.material !== material) continue;
      const sale = Math.min(queda, h.cantidad);
      h.cantidad -= sale; queda -= sale;
    }
    this.#huecos = this.#huecos.filter(h => h.cantidad > 0);
    return TN.ok(n);
  }
  cuenta(material) { return this.#huecos.reduce((s, h) => s + (h.material === material ? h.cantidad : 0), 0); }
  // ¿cabe al menos una unidad de ese material?
  cabe(material) { return this.#huecos.length < this.#tope || this.#huecos.some(h => h.material === material && h.cantidad < this.#porHueco); }
  get tope() { return this.#tope; }
  get huecos() { return this.#huecos.map(h => ({ ...h })); }
  get unidades() { return this.#huecos.reduce((s, h) => s + h.cantidad, 0); }
  // { material: cantidad } con todo lo que lleva
  get botin() { return TN.sumaBotin({}, this.#huecos); }
};

// suma una lista de huecos [{ material, cantidad }] a un botín { material: cantidad } (en copia)
TN.sumaBotin = (botin, huecos) => {
  const b = { ...botin };
  for (const h of huecos) b[h.material] = (b[h.material] || 0) + h.cantidad;
  return b;
};

// LOS MONTONES del suelo: [{ material, cantidad, x, z }]. Uno se coge quedándose `reglas.botin.coge` segundos a menos de `recoge`
TN.Montones = class Montones {
  #lista = []; #sig = 1;

  static nuevos(lista) {
    const m = new Montones();
    for (const d of lista) m.#lista.push({ id: m.#sig++, material: d.material, cantidad: d.cantidad, x: d.x, z: d.z, progreso: 0, lleno: false });
    return m;
  }
  // [{ id, material, cantidad, x, z, progreso (0 a 1) }], en copia
  get lista() { return this.#lista.map(m => ({ id: m.id, material: m.material, cantidad: m.cantidad, x: m.x, z: m.z, progreso: m.progreso })); }
  get unidades() { return this.#lista.reduce((s, m) => s + m.cantidad, 0); }

  // el becario en (x, z) durante dt: avanza la cuenta del montón que pisa y mete en la mochila lo que quepa. Devuelve eventos
  paso(reglas, dt, x, z, mochila) {
    const ev = [];
    for (const m of this.#lista) {
      if (Math.hypot(m.x - x, m.z - z) > reglas.botin.recoge) { m.progreso = 0; m.lleno = false; continue; }
      if (!mochila.cabe(m.material)) { this.#llena(m, ev); continue; }
      m.progreso = Math.min(1, m.progreso + dt / reglas.botin.coge);
      if (m.progreso >= 1) this.#coge(m, mochila, ev);
    }
    this.#lista = this.#lista.filter(m => m.cantidad > 0);
    return ev;
  }
  #llena(m, ev) {
    m.progreso = 0;
    if (!m.lleno) ev.push({ tipo: 'mochila-llena', material: m.material, x: m.x, z: m.z });
    m.lleno = true;
  }
  #coge(m, mochila, ev) {
    const entra = mochila.mete(m.material, m.cantidad).valor;
    m.cantidad -= entra;
    m.progreso = 0;
    ev.push({ tipo: 'recoge', material: m.material, cantidad: entra, x: m.x, z: m.z, total: mochila.unidades });
  }
};

;
// Tiny Fans · dominio · COMBATE: la grapadora dispara sola al bicho más cercano dentro de su alcance; con la grapa doble, las grapas de
// más van a otros bichos (si no hay bastantes, se repiten sobre los que hay). Puro. Dueño: N3 (dominio de la expedición).
'use strict';
TN.combate = {
  // el bicho al que dispararía desde (x, z), o null: de una lista [{ id, x, z }]
  objetivo(reglas, x, z, bichos) { return TN.combate.objetivos(reglas, x, z, bichos, 1)[0] || null; },
  // los n blancos de una ráfaga, del más cercano al más lejano, dentro del alcance; con menos bichos que grapas, se repiten
  objetivos(reglas, x, z, bichos, n) {
    const alcance = reglas.arma.grapadora.alcance;
    const cerca = bichos.map(b => ({ b, d: Math.hypot(b.x - x, b.z - z) })).filter(o => o.d <= alcance).sort((a, c) => a.d - c.d || a.b.id - c.b.id);
    if (!cerca.length) return [];
    return Array.from({ length: n }, (_, i) => cerca[i % cerca.length].b);
  },
};

;
// Tiny Fans · dominio · VOLTIOS Y MEJORAS: la barra de voltios (10, 15, 20…), la oferta de 3 mejoras y sus niveles (hasta 3), que solo
// duran la expedición. Sorteo (P4): salen 3 al azar entre las que no están al máximo, y la que se quedó fuera sale seguro la vez
// siguiente. Puro: el azar se le pasa. Dueño: N3 (dominio de la expedición).
'use strict';
TN.Mejoras = class Mejoras {
  #r; #voltios = 0; #meta; #pendientes = 0; #niveles = {}; #oferta = null; #fuera = null;

  constructor(reglas) {
    this.#r = reglas;
    this.#meta = reglas.voltios.primera;
    for (const id of Object.keys(reglas.mejoras.lista)) this.#niveles[id] = 0;
  }
  static nuevas(reglas) { return new Mejoras(reglas); }

  get voltios() { return this.#voltios; }
  get meta() { return this.#meta; }
  get pendientes() { return this.#pendientes; }
  get oferta() { return this.#oferta ? this.#oferta.slice() : null; }
  get niveles() { return { ...this.#niveles }; }
  get cuantas() { return Object.values(this.#niveles).reduce((s, n) => s + n, 0); }
  #nivel(id) { return this.#niveles[id] || 0; }

  // LOS EFECTOS de lo elegido hasta ahora
  get grapas() { return 1 + this.#nivel('grapa-doble') * this.#r.mejoras.lista['grapa-doble'].grapas; }
  get dano() { return this.#r.arma.grapadora.dano + this.#nivel('punta-afilada') * this.#r.mejoras.lista['punta-afilada'].dano; }
  get velocidad() { return 1 + this.#nivel('cafe-cargado') * this.#r.mejoras.lista['cafe-cargado'].velocidad; }
  get dura() { return 1 + this.#nivel('pila-repuesto') * this.#r.mejoras.lista['pila-repuesto'].dura; }

  // suma voltios; cada vez que se llena la barra queda una mejora pendiente y la meta sube. Devuelve { tiene, meta }
  suma(v) {
    this.#voltios += v;
    while (this.#voltios >= this.#meta) {
      this.#voltios -= this.#meta;
      this.#meta += this.#r.voltios.masPorMejora;
      this.#pendientes += 1;
    }
    return { tiene: this.#voltios, meta: this.#meta };
  }

  // las que aún pueden subir
  get #abiertas() { return Object.keys(this.#niveles).filter(id => this.#niveles[id] < this.#r.mejoras.niveles); }

  // saca la oferta de una pendiente. Resultado: ok(oferta) o error('sin-pendientes' | 'ya-ofrecida' | 'todas-al-maximo')
  ofrece(azar) {
    if (this.#oferta) return TN.error('ya-ofrecida');
    if (!this.#pendientes) return TN.error('sin-pendientes');
    const abiertas = this.#abiertas;
    if (!abiertas.length) { this.#pendientes = 0; return TN.error('todas-al-maximo'); }
    const oferta = this.#fuera && abiertas.includes(this.#fuera) ? [this.#fuera] : [];
    const resto = abiertas.filter(id => !oferta.includes(id));
    while (oferta.length < this.#r.voltios.ofrece && resto.length) oferta.push(resto.splice(Math.floor(azar.uno() * resto.length), 1)[0]);
    this.#fuera = resto.length ? resto[Math.floor(azar.uno() * resto.length)] : null;
    this.#oferta = oferta;
    return TN.ok(oferta.slice());
  }

  // elige una de la oferta. Resultado: ok(nivel) o error('no-toca' | 'mejora-desconocida')
  elige(id) {
    if (!this.#oferta) return TN.error('no-toca');
    if (!this.#oferta.includes(id)) return TN.error('mejora-desconocida', { id });
    this.#niveles[id] += 1;
    this.#oferta = null;
    this.#pendientes -= 1;
    return TN.ok(this.#niveles[id]);
  }
};

;
// Tiny Fans · dominio · GIGANTE: el zapato. Recibe sus pisadas ya sorteadas [{ t, x, z, pasada }] y en cada paso dice qué pasa: la
// sombra que avisa (aviso + las décimas de gracia antes del pisotón, sin decirlo), el pisotón y cuándo se va. Si alcanza al becario lo
// dice alcanza() (el borde de la sombra no hace daño); el daño y el lanzamiento los aplica el becario. Nunca pisa el nido: lo asegura
// el sorteo (TN.mundo). Puro. Dueño: N3 (dominio de la expedición).
'use strict';
TN.Gigante = class Gigante {
  #pisadas;

  constructor(pisadas) { this.#pisadas = pisadas.map((p, i) => ({ id: i + 1, t: p.t, x: p.x, z: p.z, pasada: p.pasada || 0, avisada: false, pisada: false })); }
  static nuevo(reglas, pasadas) { return new Gigante(pasadas || []); }

  // ¿hay alguna sombra en el suelo? (la oferta de mejora espera a que pase)
  get hayAviso() { return this.#pisadas.some(p => p.avisada && !p.pisada); }
  // las sombras que hay en el suelo: [{ id, x, z, radio, falta }] (falta: segundos hasta el pisotón, con la gracia incluida)
  sombras(reglas, t) {
    return this.#pisadas.filter(p => p.avisada && !p.pisada).map(p => ({ id: p.id, x: p.x, z: p.z, radio: reglas.gigante.radio, falta: Math.max(0, p.t - t) }));
  }

  // lo que pasa a los t segundos: [{ que: 'aviso' | 'pisa' | 'se-va', x, z }]
  paso(reglas, t) {
    const g = reglas.gigante, fuera = [];
    for (const p of this.#pisadas) {
      if (!p.avisada && t >= p.t - g.aviso - g.gracia.segundos) { p.avisada = true; fuera.push({ que: 'aviso', x: p.x, z: p.z }); }
      if (!p.pisada && t >= p.t) {
        p.pisada = true;
        fuera.push({ que: 'pisa', x: p.x, z: p.z });
        if (this.#ultimaDe(p)) fuera.push({ que: 'se-va', x: p.x, z: p.z });
      }
    }
    return fuera;
  }
  #ultimaDe(p) { return this.#pisadas.every(o => o.pasada !== p.pasada || o.pisada); }

  // ¿el pisotón en (cx, cz) alcanza a quien está en (x, z)? El borde de la sombra no hace daño
  static alcanza(reglas, cx, cz, x, z) {
    const g = reglas.gigante;
    return Math.hypot(x - cx, z - cz) < g.radio * (1 - g.gracia.borde);
  }
};

;
// Tiny Fans · dominio · MUNDO: sortea lo pequeño de una salida (bichos, materiales, pilas y pasadas del gigante) y lo deja como un
// ESCENARIO de datos. Lo grande (muebles, río, telas y sitios) no se sortea: está en reglas.mapa. Con la misma semilla sale el mismo
// escenario; un test escribe el suyo a mano. Puro. Dueño: N3 (dominio de la expedición).
'use strict';
TN.mundo = {
  // datos: { caidasSeguidas }. Devuelve un escenario: { bichos: [{ clase, x, z, hueco?, tela? }], botin: [{ material, cantidad, x, z }],
  // gigante: [{ t, x, z, pasada }], oleadas } (oleadas: cuántas oleadas cazadoras salen, 1 = todas, 0,75 = un 25 % menos, 0 = ninguna)
  genera(reglas, semilla, datos = {}) {
    const azar = TN.azar(semilla), ad = reglas.trucos.seAdapta;
    const menos = (datos.caidasSeguidas || 0) >= ad.caidasSeguidas ? ad.menosBichos : 0;
    const bichos = TN.mundo.quita(azar, reglas.bichos.reparto.flatMap(z => TN.mundo.bichosDe(reglas, azar, z)), menos);
    const botin = reglas.botin.reparto.flatMap(z => TN.mundo.botinDe(reglas, azar, z));
    return { bichos, botin, gigante: TN.mundo.gigante(reglas, azar), oleadas: 1 - menos };
  },

  // el escenario de la PRIMERA salida de una partida: el mismo sorteo, sin bichos cerca del nido y con unos montones fijos a la vista
  primera(reglas, semilla, datos = {}) {
    const esc = TN.mundo.genera(reglas, semilla, datos), p = reglas.trucos.primeraSalida, n = reglas.mapa.nido;
    return { ...esc, bichos: esc.bichos.filter(b => Math.hypot(b.x - n.x, b.z - n.z) >= p.sinBichosA), botin: p.botin.map(b => ({ ...b })).concat(esc.botin) };
  },

  // un punto libre al azar en una zona ('cerca', 'medio', 'lejos' o un sitio señalado), o null si no lo encuentra
  punto(reglas, azar, donde, radio = 1) {
    for (let i = 0; i < 40; i++) {
      const p = TN.mundo.candidato(reglas, azar, donde);
      if (TN.mundo.vale(reglas, p, donde) && !TN.mapa.choca(reglas, p.x, p.z, radio)) return p;
    }
    return null;
  },
  candidato(reglas, azar, donde) {
    const m = reglas.mapa, s = m.sitios.find(o => o.id === donde), l = m.limite - 1;
    const aro = s ? [0, s.radio] : { cerca: [m.cercaDesde, m.anillos[0]], medio: m.anillos }[donde];
    if (!aro) return { x: azar.entre(-l, l), z: azar.entre(-l, l) };   // lejos: todo el cuadrado (vale() quita lo de dentro)
    const c = s || m.nido, a = azar.entre(0, Math.PI * 2), r = Math.sqrt(azar.entre(aro[0] * aro[0], aro[1] * aro[1]));
    return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r };
  },
  // ¿cae en su anillo? (los sitios no miran anillo)
  vale(reglas, p, donde) {
    const anillo = { cerca: 0, medio: 1, lejos: 2 }[donde];
    if (anillo === undefined) return true;
    const n = reglas.mapa.nido, d = Math.hypot(p.x - n.x, p.z - n.z);
    return TN.mapa.anillo(reglas, p.x, p.z) === anillo && d >= reglas.mapa.cercaDesde;
  },

  // los bichos fijos de una zona del reparto
  bichosDe(reglas, azar, zona) {
    const fuera = [];
    for (const n of zona.grupos) fuera.push(...TN.mundo.grupo(reglas, azar, TN.mundo.punto(reglas, azar, zona.donde), n));
    const telas = reglas.mapa.telas.filter(t => t.donde === zona.donde).slice(0, zona.aranas);
    for (const t of telas) fuera.push({ clase: 'arana', x: t.x, z: t.z, tela: { x: t.x, z: t.z, radio: t.radio } });
    for (let i = 0; i < zona.cucarachas; i++) {
      const p = TN.mundo.punto(reglas, azar, zona.donde);
      if (p) fuera.push({ clase: 'cucaracha', x: p.x, z: p.z });
    }
    return fuera;
  },
  // un grupo de n hormigas alrededor de un punto, cada una con su hueco para rodear
  grupo(reglas, azar, p, n) {
    if (!p) return [];
    return Array.from({ length: n }, (_, i) => ({ clase: 'hormiga', x: p.x + azar.entre(-1, 1), z: p.z + azar.entre(-1, 1), hueco: i * 2 * Math.PI / n }));
  },
  // quita una parte de la lista al azar (la dificultad que se adapta)
  quita(azar, lista, parte) {
    const quedan = lista.slice();
    for (let n = Math.round(lista.length * parte); n > 0; n--) quedan.splice(Math.floor(azar.uno() * quedan.length), 1);
    return quedan;
  },

  // los montones de una zona del reparto (con pesos al azar o con su lista fija) y sus pilas, de una en una
  botinDe(reglas, azar, zona) {
    const materiales = zona.lista || Array.from({ length: zona.montones }, () => TN.mundo.pesa(azar, zona.pesos));
    const montones = materiales.map(material => ({ material, cantidad: zona.cantidad }));
    for (let i = 0; i < zona.pilas; i++) montones.push({ material: 'pilas', cantidad: 1 });
    return montones.map(m => ({ ...m, ...TN.mundo.punto(reglas, azar, zona.donde) })).filter(m => Number.isFinite(m.x));
  },
  pesa(azar, pesos) {
    const lista = Object.keys(pesos), total = lista.reduce((s, k) => s + pesos[k], 0);
    let r = azar.uno() * total;
    for (const k of lista) { r -= pesos[k]; if (r < 0) return k; }
    return lista[lista.length - 1];
  },

  // las pisadas del zapato: cada pasada que sale, de su punto de partida al de llegada, alternando a un lado y a otro de la línea
  gigante(reglas, azar) {
    const g = reglas.gigante, fuera = [];
    g.pasadas.forEach((p, i) => {
      if (!azar.pasa(p.prob)) return;
      const t0 = Math.max(g.nuncaAntesDe, azar.entre(p.desde, p.hasta));
      fuera.push(...TN.mundo.pisadas(reglas, p, t0, i));
    });
    return fuera;
  },
  pisadas(reglas, p, t0, pasada) {
    const g = reglas.gigante, n = reglas.mapa.nido;
    const dx = p.a[0] - p.de[0], dz = p.a[1] - p.de[1], largo = Math.hypot(dx, dz), ux = dx / largo, uz = dz / largo;
    const fuera = [];
    for (let i = 0, d = 0; d <= largo; i++, d += g.pisadaCada) {
      const lado = i % 2 ? g.lado : -g.lado;
      const x = p.de[0] + ux * d - uz * lado, z = p.de[1] + uz * d + ux * lado;
      if (Math.hypot(x - n.x, z - n.z) > n.radio + g.radio) fuera.push({ t: t0 + i * g.paso, x, z, pasada });   // nunca pisa el nido
    }
    return fuera;
  },
};

;
// Tiny Fans · dominio · EXPEDICIÓN: la raíz de una salida. paso(entrada) avanza un paso fijo (1 / reglas.simulacion.pasosPorSegundo
// segundos) y devuelve la lista de eventos de ese paso (TN.EVENTOS; el primer paso da 'sale'); foto() da el estado de solo lectura que
// leen los adaptadores. No sabe de pantalla, reloj ni azar propio: todo sale de la semilla. Piezas: TN.Becario, TN.Bichos, TN.Montones,
// TN.Mochila, TN.Mejoras, TN.Gigante, TN.combate y TN.mapa; el escenario lo sortea TN.mundo. Dueño: N3 (dominio de la expedición).
//
// LA FOTO (congelada, se puede guardar entre pasos):
// { t, paso, fase: 'juego' | 'mejora' | 'terminada', fin: null | FIN,
//   becario: { x, z, bateria, max, baja, enNido, enRio, enTela, felpudo (0 a 1: cuánto le falta para volver) },
//   bichos: [{ id, clase, x, z, vida, vidaMax, caza }] (solo los despiertos), telas: [{ x, z, radio }],
//   botin: [{ id, material, cantidad, x, z, progreso (0 a 1) }], bolitas: [{ id, x, z, voltios }],
//   voltios: { tiene, meta }, mejoras: { id: nivel }, oferta: null | [id, id, id],
//   gigante: [{ id, x, z, radio, falta (segundos) }] (las sombras que hay en el suelo),
//   mochila: { huecos: [{ material, cantidad }], unidades, tope, porHueco, pilas },
//   mochilaCaida: null | { x, z, unidades } (la de la salida anterior, aún en el suelo), rescatada (unidades ya recuperadas),
//   mapa: reglas.mapa (muebles, río, puentes, telas, sitios y nido) }
// FIN: { tipo: 'vuelve' | 'cae', segundos, unidades, huecos, botin: { material: cantidad }, x, z, mejoras, bichos (los que tumbó) }
'use strict';
TN.Expedicion = class Expedicion {
  #r; #azar; #dt; #t = 0; #paso = 0; #fase = 'juego'; #fin = null;
  #becario; #bichos; #montones; #mochila; #mejoras; #gigante; #telas;
  #bolitas = []; #sigBolita = 1; #recarga = 0; #muertos = 0;
  #factor; #proxOleada; #fuera = 0; #enNido = true; #felpudo = 0;
  #caida; #rescatada = []; #baja = false;

  constructor(reglas, azar, esc, mochila, caida) {
    this.#r = reglas; this.#azar = azar; this.#dt = 1 / reglas.simulacion.pasosPorSegundo;
    this.#becario = TN.Becario.nuevo(reglas);
    this.#bichos = TN.Bichos.nuevos(reglas, esc.bichos);
    this.#montones = TN.Montones.nuevos(esc.botin);
    this.#gigante = TN.Gigante.nuevo(reglas, esc.gigante);
    this.#mochila = mochila; this.#mejoras = TN.Mejoras.nuevas(reglas); this.#caida = caida;
    this.#telas = esc.bichos.filter(b => b.tela).map(b => ({ x: b.tela.x, z: b.tela.z, radio: b.tela.radio }));
    this.#factor = esc.oleadas === true || esc.oleadas === undefined ? 1 : Number(esc.oleadas) || 0;
    this.#proxOleada = reglas.bichos.oleadas.tabla[0].desde;
  }

  // datos: { semilla, escenario, mochilaCaida: { x, z, huecos } | null, pilas, caidasSeguidas }. Sin escenario, lo sortea TN.mundo.
  // pilas: las que coge del almacén al salir. Resultado: ok(expedicion) o error('escenario-invalido')
  static nueva(reglas, datos = {}) {
    const semilla = (Number(datos.semilla) || 0) >>> 0;
    const esc = datos.escenario || TN.mundo.genera(reglas, semilla, datos);
    if (!Expedicion.#valeEscenario(reglas, esc)) return TN.error('escenario-invalido', { campo: 'escenario' });
    const caida = datos.mochilaCaida || null;
    if (caida && !Expedicion.#valeCaida(reglas, caida)) return TN.error('escenario-invalido', { campo: 'mochilaCaida' });
    const mochila = TN.Mochila.nueva(reglas), pilas = Math.max(0, Math.floor(Number(datos.pilas) || 0));
    if (pilas) mochila.mete('pilas', pilas);
    const copia = caida && { x: caida.x, z: caida.z, huecos: caida.huecos.map(h => ({ material: h.material, cantidad: h.cantidad })) };
    return TN.ok(new Expedicion(reglas, TN.azar(semilla + 7919), esc, mochila, copia));
  }
  static #punto = p => !!p && Number.isFinite(p.x) && Number.isFinite(p.z);
  static #valeEscenario(r, e) {
    if (!e || ![e.bichos, e.botin, e.gigante].every(Array.isArray)) return false;
    const bichos = e.bichos.every(b => Expedicion.#punto(b) && !!r.bichos.clases[b.clase]);
    const botin = e.botin.every(m => Expedicion.#punto(m) && !!r.botin.materiales[m.material] && Number.isInteger(m.cantidad) && m.cantidad > 0);
    return bichos && botin && e.gigante.every(g => Expedicion.#punto(g) && Number.isFinite(g.t));
  }
  static #valeCaida(r, c) {
    const hueco = h => h && !!r.botin.materiales[h.material] && Number.isInteger(h.cantidad) && h.cantidad > 0;
    return Expedicion.#punto(c) && Array.isArray(c.huecos) && c.huecos.every(hueco);
  }

  // entrada: { mx, mz }, el movimiento en ejes del mundo (largo de 0 a 1). Devuelve los eventos del paso (TN.EVENTOS)
  paso(entrada) {
    if (this.#fase !== 'juego') return [];
    const ev = [];
    this.#t += this.#dt; this.#paso += 1;
    if (this.#paso === 1) ev.push({ tipo: 'sale' });
    this.#anda(entrada);
    this.#pasoNido(ev);
    if (this.#fin) return ev;
    if (!this.#enNido) this.#becario.gasta(this.#r, this.#dt, this.#mejoras.dura);
    this.#recoge(ev);
    this.#pasoBichos(ev);
    this.#dispara(ev);
    this.#pasoVoltios(ev);
    this.#pasoGigante(ev);
    this.#pasoBateria(ev);
    this.#ofrece(ev);
    return ev;
  }

  #anda(entrada) {
    const b = this.#becario, mx = Number(entrada && entrada.mx) || 0, mz = Number(entrada && entrada.mz) || 0;
    b.anda(this.#r, mx, mz, this.#dt, this.#mejoras.velocidad, TN.mapa.freno(this.#r, b.x, b.z));
  }

  // entrar y salir del nido; volver es quedarse en el felpudo (dentro del nido) tras haber estado fuera lo mínimo
  #pasoNido(ev) {
    const dentro = TN.mapa.enNido(this.#r, this.#becario.x, this.#becario.z), e = this.#r.expedicion;
    if (dentro !== this.#enNido) { ev.push({ tipo: dentro ? 'entra-nido' : 'sale-nido' }); this.#enNido = dentro; this.#felpudo = 0; }
    if (!dentro) { this.#fuera += this.#dt; return; }
    if (this.#fuera < e.fueraMinimo) return;
    this.#felpudo += this.#dt;
    if (this.#felpudo >= e.felpudo - 1e-9) this.#termina('vuelve', ev);
  }

  #recoge(ev) {
    const b = this.#becario;
    ev.push(...this.#montones.paso(this.#r, this.#dt, b.x, b.z, this.#mochila));
    const c = this.#caida;
    if (!c || Math.hypot(c.x - b.x, c.z - b.z) > this.#r.botin.recoge) return;
    this.#rescatada = c.huecos;
    this.#caida = null;
    ev.push({ tipo: 'mochila-recuperada', x: c.x, z: c.z, unidades: Expedicion.#suma(c.huecos) });
  }
  static #suma = huecos => huecos.reduce((s, h) => s + h.cantidad, 0);

  #pasoBichos(ev) {
    const r = this.#r, b = this.#becario;
    ev.push(...this.#bichos.despierta(r, b.x, b.z));
    this.#oleada(ev);
    this.#bichos.mueve(r, this.#dt, this.#t, b.x, b.z);
    for (const m of this.#bichos.muerden(r, this.#dt, this.#t, b.x, b.z, this.#enNido)) this.#mordisco(m, ev);
    this.#pasoTelas(ev);
  }
  #mordisco(m, ev) {
    if (m.perdonado) { ev.push({ tipo: 'mordisco-perdonado', bicho: m.bicho, clase: m.clase, x: m.x, z: m.z }); return; }
    ev.push({ tipo: 'mordisco', bicho: m.bicho, clase: m.clase, x: m.x, z: m.z, dano: m.dano, bateria: this.#becario.golpe(m.dano) });
  }
  #pasoTelas(ev) {
    const b = this.#becario, tela = this.#r.bichos.clases.arana.tela;
    if (this.#enNido || b.enTela) return;
    const t = this.#telas.find(o => Math.hypot(o.x - b.x, o.z - b.z) <= o.radio);
    if (!t) return;
    b.pisaTela(tela.segundos, tela.freno);
    ev.push({ tipo: 'tela', x: t.x, z: t.z, segundos: tela.segundos });
  }

  // la oleada cazadora: cada tantos segundos, salvo si ya hay demasiados despiertos (entonces espera)
  #oleada(ev) {
    if (!this.#factor || this.#t < this.#proxOleada || this.#bichos.despiertos >= this.#r.bichos.tope) return;
    const fila = TN.Bichos.oleada(this.#r, this.#t);
    this.#proxOleada += this.#r.bichos.oleadas.cada;
    const p = this.#lugarOleada(fila.cualquierLado);
    if (p) ev.push(...this.#bichos.agrega(this.#r, this.#cazadores(fila, p)));
  }
  // a su distancia del becario, por el lado contrario al nido (o por cualquiera), en un sitio libre; null si no lo hay
  #lugarOleada(cualquierLado) {
    const r = this.#r, b = this.#becario, n = r.mapa.nido, o = r.bichos.oleadas;
    const lejos = Math.hypot(b.x - n.x, b.z - n.z) > 1 && !cualquierLado;
    const base = lejos ? Math.atan2(b.z - n.z, b.x - n.x) : this.#azar.entre(0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = base + this.#azar.entre(-o.abanico, o.abanico), p = { x: b.x + Math.cos(a) * o.distancia, z: b.z + Math.sin(a) * o.distancia };
      if (!TN.mapa.choca(r, p.x, p.z, 1)) return p;
    }
    return null;
  }
  #cazadores(fila, p) {
    const h = Math.round(fila.hormigas * this.#factor), c = Math.round(fila.cucarachas * this.#factor), az = this.#azar;
    const cerca = () => ({ x: p.x + az.entre(-1, 1), z: p.z + az.entre(-1, 1) });
    const hormigas = Array.from({ length: h }, (_, i) => ({ clase: 'hormiga', ...cerca(), hueco: i * 2 * Math.PI / h }));
    return hormigas.concat(Array.from({ length: c }, () => ({ clase: 'cucaracha', ...cerca() })));
  }

  // la grapadora: una ráfaga cada `cada` segundos si hay a quién, con tantas grapas como diga la grapa doble
  #dispara(ev) {
    this.#recarga -= this.#dt;
    if (this.#recarga > 0 || this.#enNido) return;   // dentro del nido no se dispara: ahí no se ganan voltios gratis
    const b = this.#becario, blancos = TN.combate.objetivos(this.#r, b.x, b.z, this.#bichos.blancos, this.#mejoras.grapas);
    if (!blancos.length) return;
    this.#recarga = this.#r.arma.grapadora.cada;
    for (const o of blancos) this.#grapa(o.id, ev);
  }
  #grapa(id, ev) {
    const g = this.#bichos.dana(id, this.#mejoras.dano), b = this.#becario;
    if (!g) return;
    const k = g.bicho;
    ev.push({ tipo: 'dispara', bicho: k.id, x: b.x, z: b.z, ax: k.x, az: k.z });
    ev.push({ tipo: 'golpe-bicho', bicho: k.id, clase: k.clase, x: k.x, z: k.z, dano: this.#mejoras.dano, vida: g.vida });
    if (!g.muere) return;
    this.#muertos += 1;
    ev.push({ tipo: 'muere-bicho', bicho: k.id, clase: k.clase, x: k.x, z: k.z });
    const bolita = { id: this.#sigBolita++, x: k.x, z: k.z, voltios: this.#r.voltios.porBicho[k.clase] };
    this.#bolitas.push(bolita);
    ev.push({ tipo: 'voltio-suelta', bolita: bolita.id, x: k.x, z: k.z, voltios: bolita.voltios });
  }

  // las bolitas de voltios vuelan solas al becario si está cerca
  #pasoVoltios(ev) {
    const v = this.#r.voltios, b = this.#becario;
    this.#bolitas = this.#bolitas.filter(o => {
      const d = Math.hypot(b.x - o.x, b.z - o.z);
      if (d > v.coge && d < v.iman) {
        const k = Math.min(d, v.vuela * this.#dt) / d;
        o.x += (b.x - o.x) * k; o.z += (b.z - o.z) * k;
      }
      if (Math.hypot(b.x - o.x, b.z - o.z) > v.coge) return true;
      const barra = this.#mejoras.suma(o.voltios);
      ev.push({ tipo: 'voltio-recoge', bolita: o.id, x: o.x, z: o.z, voltios: o.voltios, tiene: barra.tiene, meta: barra.meta });
      return false;
    });
  }

  #pasoGigante(ev) {
    const r = this.#r, g = r.gigante;
    for (const p of this.#gigante.paso(r, this.#t)) {
      if (p.que === 'aviso') ev.push({ tipo: 'gigante-aviso', x: p.x, z: p.z, radio: g.radio, segundos: g.aviso });
      if (p.que === 'pisa') this.#pisa(p, ev);
      if (p.que === 'se-va') ev.push({ tipo: 'gigante-se-va' });
    }
  }
  #pisa(p, ev) {
    const r = this.#r, b = this.#becario;
    ev.push({ tipo: 'gigante-pisa', x: p.x, z: p.z, radio: r.gigante.radio });
    if (this.#enNido || !TN.Gigante.alcanza(r, p.x, p.z, b.x, b.z)) return;
    ev.push({ tipo: 'pisoton', x: p.x, z: p.z, dano: r.gigante.dano, bateria: b.pisoton(r, p.x, p.z) });
  }

  // la pila automática, el aviso de batería baja y la caída
  #pasoBateria(ev) {
    const r = this.#r.becario, b = this.#becario;
    if (b.bateria < r.pila.solaDesde && this.#mochila.cuenta('pilas') > 0) ev.push(this.#gastaPila(true));
    if (b.bateria < r.bateriaBaja && !this.#baja) ev.push({ tipo: 'bateria-baja', bateria: b.bateria });
    this.#baja = b.bateria < r.bateriaBaja;
    if (b.cayo) this.#termina('cae', ev);
  }
  #gastaPila(sola) {
    this.#mochila.saca('pilas', 1);
    return { tipo: 'pila-usada', bateria: this.#becario.recarga(this.#r.becario.pila.recarga), sola };
  }

  // al llenar la barra se para el juego y se ofrecen 3 mejoras (si hay sombra de zapato, espera a que pase)
  #ofrece(ev) {
    if (this.#fase !== 'juego' || !this.#mejoras.pendientes || this.#gigante.hayAviso) return;
    const o = this.#mejoras.ofrece(this.#azar);
    if (!o.ok) return;
    this.#fase = 'mejora';
    ev.push({ tipo: 'mejora-lista', oferta: o.valor });
  }

  #termina(tipo, ev) {
    const b = this.#becario, huecos = this.#mochila.huecos.concat(this.#rescatada.map(h => ({ ...h })));
    const unidades = Expedicion.#suma(huecos), segundos = this.#t;
    this.#fase = 'terminada';
    this.#fin = { tipo, segundos, unidades, huecos, botin: TN.sumaBotin({}, huecos), x: b.x, z: b.z, mejoras: this.#mejoras.cuantas, bichos: this.#muertos };
    ev.push(tipo === 'vuelve' ? { tipo, botin: { ...this.#fin.botin }, unidades, segundos } : { tipo, x: b.x, z: b.z, unidades, segundos });
  }

  // dejar la salida a medias (cerrar el juego, cambiar de pantalla): cuenta como caer donde esté, así la mochila se puede rescatar.
  // Resultado: ok(eventos) o error('expedicion-terminada')
  abandona() {
    if (this.#fase === 'terminada') return TN.error('expedicion-terminada');
    const ev = [];
    this.#termina('cae', ev);
    return TN.ok(ev);
  }
  // elegir una de las mejoras ofrecidas. Resultado: ok(eventos) o error('no-toca' | 'mejora-desconocida')
  eligeMejora(id) {
    if (this.#fase !== 'mejora') return TN.error('no-toca');
    const r = this.#mejoras.elige(id);
    if (!r.ok) return r;
    this.#fase = 'juego';
    return TN.ok([{ tipo: 'mejora-elegida', mejora: id, nivel: r.valor }]);
  }
  // gastar una pila de la mochila. Resultado: ok(eventos) o error('sin-pilas' | 'bateria-llena' | 'expedicion-terminada')
  usaPila() {
    if (this.#fase === 'terminada') return TN.error('expedicion-terminada');
    if (!this.#mochila.cuenta('pilas')) return TN.error('sin-pilas');
    if (this.#becario.bateria >= this.#becario.max) return TN.error('bateria-llena');
    return TN.ok([this.#gastaPila(false)]);
  }

  // el estado, de solo lectura (su forma: arriba, «LA FOTO»)
  foto() {
    const b = this.#becario, r = this.#r, m = this.#mochila, c = this.#caida;
    return TN.congela({
      t: this.#t, paso: this.#paso, fase: this.#fase, fin: this.#fin && { ...this.#fin, huecos: this.#fin.huecos.map(h => ({ ...h })), botin: { ...this.#fin.botin } },
      becario: { x: b.x, z: b.z, bateria: b.bateria, max: b.max, baja: b.bateria < r.becario.bateriaBaja, enNido: this.#enNido,
        enRio: TN.mapa.enRio(r, b.x, b.z), enTela: b.enTela, felpudo: Math.min(1, this.#felpudo / r.expedicion.felpudo) },
      bichos: this.#bichos.lista.filter(k => k.despierto).map(k => ({ id: k.id, clase: k.clase, x: k.x, z: k.z, vida: k.vida, vidaMax: k.vidaMax, caza: k.caza })),
      telas: this.#telas.map(t => ({ ...t })),
      botin: this.#montones.lista,
      bolitas: this.#bolitas.map(o => ({ ...o })),
      voltios: { tiene: this.#mejoras.voltios, meta: this.#mejoras.meta },
      mejoras: this.#mejoras.niveles, oferta: this.#mejoras.oferta,
      gigante: this.#gigante.sombras(r, this.#t),
      mochila: { huecos: m.huecos, unidades: m.unidades, tope: m.tope, porHueco: r.mochila.porHueco, pilas: m.cuenta('pilas') },
      mochilaCaida: c ? { x: c.x, z: c.z, unidades: Expedicion.#suma(c.huecos) } : null,
      rescatada: Expedicion.#suma(this.#rescatada),
      mapa: r.mapa,
    });
  }
};

;
// Tiny Fans · dominio · NIDO · REJILLA: las casillas (6x6 en el nido propio, 8x8 en el abandonado) y qué pieza hay en cada una.
// Solo guarda y consulta: las reglas (pagar, tope, camino) son del nido. Puro. Dueño: N3 (reglas).
'use strict';
TN.Rejilla = class Rejilla {
  #columnas; #filas; #casillas = new Map();

  constructor(columnas, filas) { this.#columnas = columnas; this.#filas = filas; }
  static nueva(columnas, filas) { return new Rejilla(columnas, filas); }

  get columnas() { return this.#columnas; }
  get filas() { return this.#filas; }
  dentro(col, fila) { return Number.isInteger(col) && Number.isInteger(fila) && col >= 0 && fila >= 0 && col < this.#columnas && fila < this.#filas; }
  #clave(col, fila) { return col + ',' + fila; }
  // la pieza de esa casilla ({ pieza, col, fila, …datos }, en copia) o null
  en(col, fila) {
    const p = this.#casillas.get(this.#clave(col, fila));
    return p ? { ...p } : null;
  }
  pon(col, fila, pieza, datos = {}) { this.#casillas.set(this.#clave(col, fila), { ...datos, pieza, col, fila }); }
  quita(col, fila) { this.#casillas.delete(this.#clave(col, fila)); }
  // todas las piezas, por filas y columnas: [{ pieza, col, fila, … }]
  get piezas() {
    return [...this.#casillas.values()].map(p => ({ ...p })).sort((a, b) => a.fila - b.fila || a.col - b.col);
  }
  copia() {
    const r = new Rejilla(this.#columnas, this.#filas);
    for (const p of this.#casillas.values()) r.#casillas.set(this.#clave(p.col, p.fila), { ...p });
    return r;
  }
};

;
// Tiny Fans · dominio · NIDO · RECETAS: qué cuesta cada pieza, si el almacén lo paga, cómo se paga y qué devuelve al quitarla.
// Puro: trabaja con copias de { material: cantidad }. Dueño: N3 (reglas).
'use strict';
TN.recetas = {
  // lo que falta para pagar esa pieza con ese almacén: {} si llega, o { material: cuánto falta }
  falta(reglas, pieza, almacen) {
    const cuesta = reglas.nido.piezas[pieza].cuesta, falta = {};
    for (const m of Object.keys(cuesta)) if ((almacen[m] || 0) < cuesta[m]) falta[m] = cuesta[m] - (almacen[m] || 0);
    return falta;
  },
  // el almacén tras pagar (copia; no mira si llega: antes se pregunta falta())
  paga(reglas, pieza, almacen) {
    const cuesta = reglas.nido.piezas[pieza].cuesta, queda = { ...almacen };
    for (const m of Object.keys(cuesta)) queda[m] = (queda[m] || 0) - cuesta[m];
    return queda;
  },
  // el almacén tras quitar la pieza (devuelve la parte de lo que costó que digan las reglas, redondeando hacia abajo)
  devuelve(reglas, pieza, almacen) {
    const cuesta = reglas.nido.piezas[pieza].cuesta, queda = { ...almacen };
    for (const m of Object.keys(cuesta)) queda[m] = (queda[m] || 0) + Math.floor(cuesta[m] * reglas.nido.devuelve);
    return queda;
  },
};

;
// Tiny Fans · dominio · NIDO · CAMINO: la regla de que siempre hay un camino de la entrada al almacén (las trampas y las puertas se
// pisan; las paredes no). Búsqueda en anchura por casillas vecinas (sin diagonales). Puro. Dueño: N3 (reglas).
'use strict';
TN.camino = {
  // ¿se llega de una casilla a otra? ocupadas: lista de { col, fila } que no se pueden pisar
  hay(columnas, filas, desde, hasta, ocupadas) {
    const cerrada = new Set(ocupadas.map(c => c.col + ',' + c.fila)), vista = new Set([desde.col + ',' + desde.fila]);
    const cola = [desde];
    while (cola.length) {
      const c = cola.shift();
      if (c.col === hasta.col && c.fila === hasta.fila) return true;
      for (const v of TN.camino.vecinas(columnas, filas, c)) {
        const k = v.col + ',' + v.fila;
        if (vista.has(k) || cerrada.has(k)) continue;
        vista.add(k);
        cola.push(v);
      }
    }
    return false;
  },
  vecinas(columnas, filas, c) {
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, df]) => ({ col: c.col + dc, fila: c.fila + df }))
      .filter(v => v.col >= 0 && v.fila >= 0 && v.col < columnas && v.fila < filas);
  },
};

;
// Tiny Fans · dominio · NIDO: el agregado del nido propio. La rejilla con sus piezas, el almacén de materiales, las recetas, el tope de
// trampas y la regla del camino (de la entrada al almacén, que viene gratis y no se quita ni se lista entre las piezas: su casilla es
// reglas.nido.almacen). Sabe guardarse y cargarse (su JSON va dentro de la partida). Puro. Dueño: N3 (reglas).
'use strict';
TN.Nido = class Nido {
  #r; #rejilla; #almacen = {};

  constructor(reglas) { this.#r = reglas; this.#rejilla = TN.Rejilla.nueva(reglas.nido.columnas, reglas.nido.filas); }
  static nuevo(reglas) { return new Nido(reglas); }

  // Resultado: ok(nido) o error('nido-invalido'). json: lo que dio aJson() (null: un nido nuevo)
  static desdeJson(reglas, json) {
    if (json == null) return TN.ok(new Nido(reglas));
    if (typeof json !== 'object' || !Array.isArray(json.piezas) || !Nido.#valeAlmacen(json.almacen)) return TN.error('nido-invalido', { campo: 'forma' });
    const n = new Nido(reglas);
    n.#almacen = { ...json.almacen };
    for (const p of json.piezas) {
      const malo = p && n.#noCabe(p.pieza, p.col, p.fila);
      if (!p || malo) return TN.error('nido-invalido', { campo: 'piezas', error: malo || 'pieza' });
      n.#rejilla.pon(p.col, p.fila, p.pieza);
    }
    return n.#hayCamino(n.#rejilla) ? TN.ok(n) : TN.error('nido-invalido', { campo: 'piezas', error: 'camino-tapiado' });
  }
  static #valeAlmacen(a) {
    return !!a && typeof a === 'object' && !Array.isArray(a) && Object.values(a).every(n => Number.isInteger(n) && n >= 0);
  }
  aJson() { return { piezas: this.piezas, almacen: this.almacen }; }

  // [{ pieza, col, fila }] y { material: cantidad }, en copia
  get piezas() { return this.#rejilla.piezas.map(p => ({ pieza: p.pieza, col: p.col, fila: p.fila })); }
  get almacen() { return { ...this.#almacen }; }
  get trampas() { return this.piezas.filter(p => this.#r.nido.piezas[p.pieza].clase === 'trampa').length; }

  // guardar botín en el almacén ({ material: cantidad }). Resultado: ok(almacen) o error('botin-invalido')
  guarda(botin) {
    const b = botin || {};
    if (!Object.values(b).every(n => Number.isInteger(n) && n >= 0)) return TN.error('botin-invalido');
    for (const m of Object.keys(b)) this.#almacen[m] = (this.#almacen[m] || 0) + b[m];
    return TN.ok(this.almacen);
  }
  // sacar del almacén (p. ej. la pila que se lleva al salir). Resultado: ok(almacen) o error('sin-materiales', falta)
  saca(botin) {
    const falta = {};
    for (const m of Object.keys(botin)) if ((this.#almacen[m] || 0) < botin[m]) falta[m] = botin[m] - (this.#almacen[m] || 0);
    if (Object.keys(falta).length) return TN.error('sin-materiales', falta);
    for (const m of Object.keys(botin)) this.#almacen[m] -= botin[m];
    return TN.ok(this.almacen);
  }

  // por qué no se puede poner esa pieza ahí sin mirar el almacén: '' si se puede
  #noCabe(pieza, col, fila, rejilla = this.#rejilla) {
    const a = this.#r.nido.almacen, def = this.#r.nido.piezas[pieza];
    if (!def) return 'pieza-desconocida';
    if (!rejilla.dentro(col, fila)) return 'fuera-de-rejilla';
    if (rejilla.en(col, fila) || (col === a.col && fila === a.fila)) return 'casilla-ocupada';
    const trampas = rejilla.piezas.filter(p => this.#r.nido.piezas[p.pieza].clase === 'trampa').length;
    if (def.clase === 'trampa' && trampas >= this.#r.nido.topeTrampas) return 'tope-de-trampas';
    return '';
  }
  // ¿se llega de la entrada al almacén? (las paredes no se pisan)
  #hayCamino(rejilla) {
    const n = this.#r.nido, paredes = rejilla.piezas.filter(p => n.piezas[p.pieza].clase === 'pared');
    if (paredes.some(p => p.col === n.entrada.col && p.fila === n.entrada.fila)) return false;
    return TN.camino.hay(n.columnas, n.filas, n.entrada, n.almacen, paredes);
  }

  // Resultado: ok(eventos) o error('fuera-de-rejilla' | 'casilla-ocupada' | 'pieza-desconocida' | 'sin-materiales' | 'tope-de-trampas' | 'camino-tapiado')
  coloca(pieza, col, fila) {
    const malo = this.#noCabe(pieza, col, fila);
    if (malo) return TN.error(malo, { pieza, col, fila });
    const falta = TN.recetas.falta(this.#r, pieza, this.#almacen);
    if (Object.keys(falta).length) return TN.error('sin-materiales', { pieza, col, fila, falta });
    const prueba = this.#rejilla.copia();
    prueba.pon(col, fila, pieza);
    if (!this.#hayCamino(prueba)) return TN.error('camino-tapiado', { pieza, col, fila });
    this.#rejilla = prueba;
    this.#almacen = TN.recetas.paga(this.#r, pieza, this.#almacen);
    return TN.ok([{ tipo: 'pieza-puesta', pieza, col, fila }, { tipo: 'almacen-cambia', almacen: this.almacen }]);
  }
  // Resultado: ok(eventos) o error('fuera-de-rejilla' | 'casilla-vacia' | 'almacen-fijo')
  quita(col, fila) {
    const a = this.#r.nido.almacen;
    if (!this.#rejilla.dentro(col, fila)) return TN.error('fuera-de-rejilla', { col, fila });
    if (col === a.col && fila === a.fila) return TN.error('almacen-fijo', { col, fila });
    const p = this.#rejilla.en(col, fila);
    if (!p) return TN.error('casilla-vacia', { col, fila });
    this.#rejilla.quita(col, fila);
    this.#almacen = TN.recetas.devuelve(this.#r, p.pieza, this.#almacen);
    return TN.ok([{ tipo: 'pieza-quitada', pieza: p.pieza, col, fila }, { tipo: 'almacen-cambia', almacen: this.almacen }]);
  }
  // Resultado: ok(eventos) o los errores de quitar y de colocar (si no se puede, el nido queda como estaba)
  mueve(col, fila, aCol, aFila) {
    const antes = { rejilla: this.#rejilla.copia(), almacen: this.almacen };
    const q = this.quita(col, fila);
    if (!q.ok) return q;
    const c = this.coloca(q.valor[0].pieza, aCol, aFila);
    if (c.ok) return TN.ok([q.valor[0], c.valor[0], c.valor[1]]);
    this.#rejilla = antes.rejilla;
    this.#almacen = antes.almacen;
    return c;
  }
};

;
// Tiny Fans · dominio · ASALTO · TRAMPAS: lo que hace cada trampa del nido abandonado (chinchetas, ratonera, charco de pegamento y
// ventilador). Una tabla por clase de trampa, nunca un switch. Cada una dice qué pasa al entrar en su casilla (entra: { dano, gasta } o
// null si nada), cuánto frena mientras se está encima (freno) y si sopla (el ventilador empuja en ráfagas: lo aplica TN.Asalto).
// Las trampas se pisan o se esquivan; la grapadora no las rompe. reglas: AJUSTES (sus cifras, en reglas.asalto.trampas). Puro.
// Dueño: N3 (reglas).
'use strict';
TN.trampas = {
  chinchetas: { entra: r => ({ dano: r.asalto.trampas.chinchetas.dano, gasta: false }), freno: () => 1, sopla: false },
  ratonera: { entra: r => ({ dano: r.asalto.trampas.ratonera.dano, gasta: true }), freno: () => 1, sopla: false },
  pegamento: { entra: () => ({ dano: 0, gasta: false }), freno: r => r.asalto.trampas.pegamento.freno, sopla: false },
  ventilador: { entra: () => null, freno: () => 1, sopla: true },
};

;
// Tiny Fans · dominio · ASALTO: la raíz de un asalto al nido abandonado (2 minutos, sin mejoras, la batería solo baja con los golpes;
// romper paredes y puertas, llegar al almacén, coger lo que quepa y salir por la entrada). Misma forma que la expedición: paso(entrada)
// devuelve eventos y foto() el estado de solo lectura. Sin trucos escondidos. El nido sale de reglas.asalto.mapa (una letra por casilla,
// con su leyenda); casillas de reglas.asalto.casilla unidades con el centro de la rejilla en (0, 0). Paredes y puertas no se pisan: la
// grapadora rompe la que tiene justo delante (hacia donde se movió por última vez). Puro. Dueño: N3 (reglas).
//
// LA FOTO: { t, paso, fase: 'juego' | 'terminada', fin: null | { tipo: 'sale' | 'falla', motivo, botin, unidades, segundos }, quedan,
//   becario: { x, z, bateria, max, col, fila, mira: { x, z } }, columnas, filas, casilla, entrada: { col, fila }, almacen: { col, fila },
//   piezas: [{ pieza, clase, col, fila, x, z, aguante, aguanteMax, sopla }], botin (lo que queda en el almacén), cogiendo (0 a 1), cogido,
//   mochila: { huecos, unidades, tope } }
'use strict';
TN.Asalto = class Asalto {
  #r; #dt; #t = 0; #paso = 0; #fase = 'juego'; #fin = null;
  #becario; #rejilla; #entrada; #almacen; #botin; #mochila;
  #celda; #mira = { x: 0, z: -1 }; #recarga = 0; #rafaga = 0; #coge = 0; #cogido = false;

  constructor(reglas, plano, botin, bateria) {
    this.#r = reglas; this.#dt = 1 / reglas.simulacion.pasosPorSegundo;
    this.#rejilla = plano.rejilla; this.#entrada = plano.entrada; this.#almacen = plano.almacen;
    this.#botin = { ...botin }; this.#mochila = TN.Mochila.nueva(reglas);
    const p = this.centro(plano.entrada.col, plano.entrada.fila);
    this.#becario = TN.Becario.nuevo(reglas, p.x, p.z, bateria);
    this.#celda = { ...plano.entrada };
  }

  // datos: { semilla, botin (lo que guarda hoy; si no, el de las reglas), bateria }. Resultado: ok(asalto) o error('asalto-invalido')
  static nuevo(reglas, datos = {}) {
    const plano = Asalto.#lee(reglas);
    if (!plano) return TN.error('asalto-invalido', { campo: 'mapa' });
    const botin = datos.botin || reglas.asalto.botin;
    if (!Object.keys(botin).every(m => reglas.botin.materiales[m] && Number.isInteger(botin[m]) && botin[m] >= 0)) return TN.error('asalto-invalido', { campo: 'botin' });
    return TN.ok(new Asalto(reglas, plano, botin, Number(datos.bateria) || reglas.asalto.bateria));
  }
  // la clase ('pared', 'puerta' o 'trampa') y el aguante de una pieza del nido abandonado
  static #def(r, pieza) {
    const p = r.nido.piezas[pieza] || r.asalto.piezas[pieza];
    if (p) return { clase: p.clase, aguante: p.aguante || 0 };
    return TN.trampas[pieza] ? { clase: 'trampa', aguante: 0 } : null;
  }
  // el plano: la rejilla con sus piezas, la entrada y el almacén; null si el mapa no vale
  static #lee(r) {
    const filas = r.asalto.mapa, cols = filas[0].length, rejilla = TN.Rejilla.nueva(cols, filas.length), plano = { rejilla };
    for (let f = 0; f < filas.length; f++) {
      if (filas[f].length !== cols) return null;
      for (let c = 0; c < cols; c++) if (!Asalto.#ponLetra(r, plano, filas[f][c], c, f)) return null;
    }
    return plano.entrada && plano.almacen ? plano : null;
  }
  static #ponLetra(r, plano, letra, col, fila) {
    if (letra === '.') return true;
    const l = r.asalto.leyenda[letra];
    if (!l) return false;
    if (l.pieza === 'entrada' || l.pieza === 'almacen') { plano[l.pieza] = { col, fila }; return true; }
    const def = Asalto.#def(r, l.pieza);
    if (!def) return false;
    plano.rejilla.pon(col, fila, l.pieza, { clase: def.clase, aguante: def.aguante, aguanteMax: def.aguante, sopla: l.sopla || 0 });
    return true;
  }

  // el centro de una casilla en unidades, y la casilla de un punto
  centro(col, fila) {
    const s = this.#r.asalto.casilla, g = this.#rejilla;
    return { x: (col + 0.5 - g.columnas / 2) * s, z: (fila + 0.5 - g.filas / 2) * s };
  }
  casillaDe(x, z) {
    const s = this.#r.asalto.casilla, g = this.#rejilla;
    return { col: Math.floor(x / s + g.columnas / 2), fila: Math.floor(z / s + g.filas / 2) };
  }
  #solida(p) { return !!p && (p.clase === 'pared' || p.clase === 'puerta'); }
  get #muebles() {
    const s = this.#r.asalto.casilla;
    return this.#rejilla.piezas.filter(p => this.#solida(p)).map(p => ({ forma: 'caja', ...this.centro(p.col, p.fila), ancho: s, fondo: s, giro: 0 }));
  }
  get #limites() {
    const s = this.#r.asalto.casilla, g = this.#rejilla;
    return { x0: -g.columnas * s / 2, x1: g.columnas * s / 2, z0: -g.filas * s / 2, z1: g.filas * s / 2 };
  }
  #lleva(ax, az) {
    const b = this.#becario;
    b.ponEn(TN.mapa.desliza(b.x, b.z, ax, az, this.#r.becario.radio, this.#muebles, this.#limites));
  }

  // entrada: { mx, mz }, como en la expedición. Devuelve los eventos del paso
  paso(entrada) {
    if (this.#fase !== 'juego') return [];
    const ev = [];
    this.#t += this.#dt; this.#paso += 1;
    if (this.#paso === 1) ev.push({ tipo: 'asalto-empieza', segundos: this.#r.asalto.segundos });
    this.#anda(entrada);
    this.#pisa(ev);
    this.#sopla(ev);
    this.#rompe(ev);
    this.#pasoAlmacen(ev);
    this.#acaba(ev);
    return ev;
  }

  #anda(entrada) {
    const mx = Number(entrada && entrada.mx) || 0, mz = Number(entrada && entrada.mz) || 0, largo = Math.hypot(mx, mz);
    if (!largo) return;
    const b = this.#becario, k = largo > 1 ? 1 / largo : 1, aqui = this.#rejilla.en(this.#celda.col, this.#celda.fila);
    const freno = aqui && aqui.clase === 'trampa' ? TN.trampas[aqui.pieza].freno(this.#r) : 1;
    const v = this.#r.becario.velocidad * freno * this.#dt;
    this.#mira = { x: mx / largo, z: mz / largo };
    this.#lleva(b.x + mx * k * v, b.z + mz * k * v);
  }

  // al entrar en una casilla con trampa, la trampa hace lo suyo
  #pisa(ev) {
    const b = this.#becario, c = this.casillaDe(b.x, b.z);
    if (c.col === this.#celda.col && c.fila === this.#celda.fila) return;
    this.#celda = c;
    const p = this.#rejilla.en(c.col, c.fila);
    const efecto = p && p.clase === 'trampa' ? TN.trampas[p.pieza].entra(this.#r) : null;
    if (!efecto) return;
    if (efecto.gasta) this.#rejilla.quita(c.col, c.fila);
    ev.push({ tipo: 'trampa', trampa: p.pieza, col: c.col, fila: c.fila, x: b.x, z: b.z, dano: efecto.dano, bateria: b.golpe(efecto.dano) });
  }

  // cada tantos segundos los ventiladores soplan por su fila y empujan al becario si le pillan (sin nada sólido en medio)
  #sopla(ev) {
    const v = this.#r.asalto.trampas.ventilador;
    this.#rafaga += this.#dt;
    if (this.#rafaga < v.rafaga) return;
    this.#rafaga = 0;
    for (const p of this.#rejilla.piezas) if (TN.trampas[p.pieza] && TN.trampas[p.pieza].sopla && this.#pilla(p)) this.#empuja(p, ev);
  }
  #pilla(p) {
    const c = this.#celda, d = (c.col - p.col) * p.sopla;
    if (c.fila !== p.fila || d < 1 || d > this.#r.asalto.trampas.ventilador.alcance) return false;
    for (let i = 1; i < d; i++) if (this.#solida(this.#rejilla.en(p.col + i * p.sopla, p.fila))) return false;
    return true;
  }
  #empuja(p, ev) {
    const b = this.#becario, s = this.#r.asalto.casilla;
    this.#lleva(b.x + p.sopla * this.#r.asalto.trampas.ventilador.empuja * s, b.z);
    ev.push({ tipo: 'trampa', trampa: p.pieza, col: p.col, fila: p.fila, x: b.x, z: b.z, dano: 0, bateria: b.bateria });
  }

  // la grapadora rompe la pared o puerta que tiene justo delante
  #rompe(ev) {
    this.#recarga -= this.#dt;
    if (this.#recarga > 0) return;
    const blanco = this.#delante();
    if (!blanco) return;
    const g = this.#r.arma.grapadora, b = this.#becario;
    this.#recarga = g.cada;
    const aguante = Math.max(0, blanco.aguante - g.dano);
    ev.push({ tipo: 'dispara', bicho: null, x: b.x, z: b.z, ax: blanco.x, az: blanco.z });
    ev.push({ tipo: 'golpe-pieza', pieza: blanco.pieza, col: blanco.col, fila: blanco.fila, dano: g.dano, aguante });
    if (aguante > 0) { this.#rejilla.pon(blanco.col, blanco.fila, blanco.pieza, { clase: blanco.clase, aguante, aguanteMax: blanco.aguanteMax, sopla: blanco.sopla }); return; }
    this.#rejilla.quita(blanco.col, blanco.fila);
    ev.push({ tipo: 'rompe', pieza: blanco.pieza, col: blanco.col, fila: blanco.fila });
  }
  #delante() {
    const b = this.#becario, m = this.#mira;
    let mejor = null;
    for (const p of this.#rejilla.piezas.filter(o => this.#solida(o))) {
      const c = this.centro(p.col, p.fila), dx = c.x - b.x, dz = c.z - b.z, d = Math.hypot(dx, dz);
      const enfrente = d <= this.#r.asalto.alcance && (dx * m.x + dz * m.z) >= 0.7 * d;
      if (enfrente && (!mejor || d < mejor.d)) mejor = { ...p, ...c, d };
    }
    return mejor;
  }

  // en el almacén se coge el botín (unos segundos quieto encima); después hay que salir por la entrada
  #pasoAlmacen(ev) {
    const c = this.#celda, a = this.#almacen, e = this.#entrada;
    if (this.#cogido && c.col === e.col && c.fila === e.fila) { this.#termina('sale', '', ev); return; }
    if (this.#cogido || c.col !== a.col || c.fila !== a.fila) { this.#coge = 0; return; }
    this.#coge += this.#dt;
    if (this.#coge >= this.#r.asalto.coge - 1e-9) this.#cogeBotin(ev);
  }
  #cogeBotin(ev) {
    const cogido = {};
    for (const m of Object.keys(this.#botin)) {
      const entra = this.#mochila.mete(m, this.#botin[m]).valor;
      if (entra) { cogido[m] = entra; this.#botin[m] -= entra; }
    }
    this.#cogido = true;
    ev.push({ tipo: 'asalto-coge', botin: cogido, unidades: this.#mochila.unidades });
  }

  #acaba(ev) {
    if (this.#fase !== 'juego') return;
    if (this.#becario.bateria <= 0) this.#termina('falla', 'bateria', ev);
    else if (this.#t >= this.#r.asalto.segundos - 1e-9) this.#termina('falla', 'tiempo', ev);
  }
  #termina(tipo, motivo, ev) {
    const sale = tipo === 'sale', botin = sale ? this.#mochila.botin : {}, unidades = sale ? this.#mochila.unidades : 0;
    this.#fase = 'terminada';
    this.#fin = { tipo, motivo, botin, unidades, segundos: this.#t };
    ev.push(sale ? { tipo: 'asalto-sale', botin: { ...botin }, unidades, segundos: this.#t } : { tipo: 'asalto-falla', motivo });
  }
  // irse sin nada (el botón de salir). Resultado: ok(eventos) o error('asalto-terminado')
  abandona() {
    if (this.#fase !== 'juego') return TN.error('asalto-terminado');
    const ev = [];
    this.#termina('falla', 'abandona', ev);
    return TN.ok(ev);
  }

  foto() {
    const b = this.#becario, s = this.#r.asalto.casilla, m = this.#mochila;
    return TN.congela({
      t: this.#t, paso: this.#paso, fase: this.#fase, fin: this.#fin && { ...this.#fin, botin: { ...this.#fin.botin } },
      quedan: Math.max(0, this.#r.asalto.segundos - this.#t),
      becario: { x: b.x, z: b.z, bateria: b.bateria, max: b.max, col: this.#celda.col, fila: this.#celda.fila, mira: { ...this.#mira } },
      columnas: this.#rejilla.columnas, filas: this.#rejilla.filas, casilla: s, entrada: { ...this.#entrada }, almacen: { ...this.#almacen },
      piezas: this.#rejilla.piezas.map(p => ({ ...p, ...this.centro(p.col, p.fila) })),
      botin: { ...this.#botin }, cogiendo: Math.min(1, this.#coge / this.#r.asalto.coge), cogido: this.#cogido,
      mochila: { huecos: m.huecos, unidades: m.unidades, tope: m.tope },
    });
  }
};

;
// Tiny Fans · dominio · PARTIDA: la raíz de todo lo que se guarda en el móvil (formato `for-tiny-v1`, v: 1). Lleva el nido (el JSON que
// le da TN.Nido, sin mirarlo por dentro), la mochila caída, si el asalto está abierto, los contadores y los «extras» de otros módulos
// (metas, medidas, sonido). Solo cambia por sus métodos, que devuelven un resultado; una partida guardada que no vale no se carga a
// medias. No pide la hora: se le pasa. Los campos nuevos son opcionales para que las partidas de antes sigan valiendo.
// Dueño: N1 (arquitectura). Contrato: docs/guia/juegos/tiny/README.md, «Formato de guardado».
'use strict';
TN.Partida = class Partida {
  static CONTADORES = ['salidas', 'vueltas', 'vueltasConBotin', 'caidas', 'caidasSeguidas', 'asaltos', 'asaltosConBotin'];
  #nido = null; #mochilaCaida = null; #asaltoAbierto = false; #contadores = {}; #extras = {};

  constructor() { for (const c of Partida.CONTADORES) this.#contadores[c] = 0; }

  static nueva() { return new Partida(); }

  // Resultado: la partida guardada, o 'partida-invalida' (con el campo que no vale) si no se puede cargar entera
  static desdeJson(j) {
    if (!Partida.#esObjeto(j) || j.v !== 1) return TN.error('partida-invalida', { campo: 'v' });
    const p = new Partida(), malo = p.#carga(j);
    return malo ? TN.error('partida-invalida', { campo: malo }) : TN.ok(p);
  }

  static #esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  static #copia = x => JSON.parse(JSON.stringify(x));
  static #esMochila = m => Partida.#esObjeto(m) && [m.x, m.z, m.cae].every(Number.isFinite) && Array.isArray(m.huecos);
  static #esCuenta = n => Number.isInteger(n) && n >= 0;

  // rellena desde el JSON; devuelve el nombre del campo que lo impide, o nada
  #carga(j) {
    if (j.nido != null && !Partida.#esObjeto(j.nido)) return 'nido';
    if (j.mochilaCaida != null && !Partida.#esMochila(j.mochilaCaida)) return 'mochilaCaida';
    if (j.contadores != null && !Partida.#esObjeto(j.contadores)) return 'contadores';
    if (j.extras != null && !Partida.#esObjeto(j.extras)) return 'extras';
    for (const c of Partida.CONTADORES) {
      const n = (j.contadores || {})[c];
      if (n !== undefined && !Partida.#esCuenta(n)) return 'contadores';
      this.#contadores[c] = n || 0;
    }
    this.#nido = j.nido ? Partida.#copia(j.nido) : null;
    this.#mochilaCaida = j.mochilaCaida ? Partida.#copia(j.mochilaCaida) : null;
    this.#asaltoAbierto = !!j.asaltoAbierto;
    this.#extras = j.extras ? Partida.#copia(j.extras) : {};
    return '';
  }

  aJson() {
    return { v: 1, nido: Partida.#copia(this.#nido), mochilaCaida: Partida.#copia(this.#mochilaCaida), asaltoAbierto: this.#asaltoAbierto,
      contadores: { ...this.#contadores }, extras: Partida.#copia(this.#extras) };
  }

  // EL NIDO: el JSON de TN.Nido.aJson() (o null si aún no se ha construido nada). La partida no lo valida por dentro: lo hace TN.Nido al cargarlo
  get nido() { return Partida.#copia(this.#nido); }
  ponNido(json) {
    if (!Partida.#esObjeto(json)) return TN.error('nido-invalido');
    this.#nido = Partida.#copia(json);
    return TN.ok(true);
  }

  // LOS CONTADORES (copia) y si el asalto ya se ha abierto
  get contadores() { return { ...this.#contadores }; }
  get asaltoAbierto() { return this.#asaltoAbierto; }
  cuenta(nombre, n = 1) {
    if (!Partida.CONTADORES.includes(nombre)) return TN.error('contador-desconocido', { nombre });
    if (!Partida.#esCuenta(n)) return TN.error('cantidad-invalida', { n });
    this.#contadores[nombre] += n;
    return TN.ok(this.#contadores[nombre]);
  }

  // EMPIEZA UNA EXPEDICIÓN: cuenta la salida
  anotaSalida() { return this.cuenta('salidas'); }
  // VUELVE AL NIDO: se corta la racha de caídas y, si trae botín, cuenta para abrir el asalto (abreTras: cuántas vueltas con botín hacen falta)
  anotaVuelta(conBotin, abreTras = 1) {
    this.#contadores.vueltas += 1;
    this.#contadores.caidasSeguidas = 0;
    if (conBotin) this.#contadores.vueltasConBotin += 1;
    if (this.#contadores.vueltasConBotin >= abreTras) this.#asaltoAbierto = true;
    return TN.ok({ asaltoAbierto: this.#asaltoAbierto });
  }
  // CAE: pierde la mochila, que se queda en el suelo. mochila: { x, z, huecos: [{ material, cantidad }] }; ahora: la hora en ms
  anotaCaida(mochila, ahora) {
    const m = { ...mochila, cae: ahora };
    if (!Partida.#esMochila(m)) return TN.error('mochila-invalida');
    this.#contadores.caidas += 1;
    this.#contadores.caidasSeguidas += 1;
    this.#mochilaCaida = m.huecos.length ? Partida.#copia(m) : null;   // una mochila vacía no deja nada que recoger
    return TN.ok(this.mochilaCaida(ahora, Infinity));
  }
  // LA MOCHILA CAÍDA que sigue en el suelo: { x, z, huecos, cae }, o null si no hay o si ya han pasado sus horas (duraMs)
  mochilaCaida(ahora, duraMs) {
    const m = this.#mochilaCaida;
    return m && ahora - m.cae < duraMs ? Partida.#copia(m) : null;
  }
  recogeMochila() {
    if (!this.#mochilaCaida) return TN.error('sin-mochila-caida');
    const m = this.#mochilaCaida;
    this.#mochilaCaida = null;
    return TN.ok(m);
  }

  // LOS EXTRAS: lo que guardan otros módulos en el mismo sobre (metas, medidas, sonido). Un valor que no se puede guardar en JSON se rechaza
  extra(nombre) { return Partida.#copia(this.#extras[nombre] === undefined ? null : this.#extras[nombre]); }
  ponExtra(nombre, valor) {
    let copia;
    try { copia = Partida.#copia(valor); } catch (e) { return TN.error('extra-invalido', { nombre }); }
    if (typeof nombre !== 'string' || !nombre || copia === undefined) return TN.error('extra-invalido', { nombre });
    this.#extras[nombre] = copia;
    return TN.ok(true);
  }
};

;
// Tiny Fans · aplicación · EVENTOS: la lista CERRADA de lo que puede pasar (con los datos que lleva cada evento) y el tablón donde se
// anuncia. El dominio no conoce el tablón: devuelve listas de eventos { tipo, …datos } y el caso de uso las anuncia con emite(). Cada
// adaptador (sonido, efectos, marcadores, guía) se apunta solo con oye(). Un tipo que no está en la lista, o un evento al que le falta
// un dato, es un fallo de programación y lanza. Añadir un evento se pide al integrador. Dueño: N1. Tabla: docs/guia/juegos/tiny/README.md.
'use strict';
TN.EVENTOS = TN.congela({
  // la expedición
  sale: [],
  'sale-nido': [], 'entra-nido': [],
  dispara: ['bicho', 'x', 'z', 'ax', 'az'],
  'golpe-bicho': ['bicho', 'clase', 'x', 'z', 'dano', 'vida'],
  'muere-bicho': ['bicho', 'clase', 'x', 'z'],
  'bicho-sale': ['bicho', 'clase', 'x', 'z'],
  mordisco: ['bicho', 'clase', 'x', 'z', 'dano', 'bateria'],
  'mordisco-perdonado': ['bicho', 'clase', 'x', 'z'],
  tela: ['x', 'z', 'segundos'],
  'voltio-suelta': ['bolita', 'x', 'z', 'voltios'],
  'voltio-recoge': ['bolita', 'x', 'z', 'voltios', 'tiene', 'meta'],
  'mejora-lista': ['oferta'],
  'mejora-elegida': ['mejora', 'nivel'],
  recoge: ['material', 'cantidad', 'x', 'z', 'total'],
  'mochila-llena': ['material', 'x', 'z'],
  'pila-usada': ['bateria', 'sola'],
  'bateria-baja': ['bateria'],
  'gigante-aviso': ['x', 'z', 'radio', 'segundos'],
  'gigante-pisa': ['x', 'z', 'radio'],
  pisoton: ['x', 'z', 'dano', 'bateria'],
  'gigante-se-va': [],
  'mochila-recuperada': ['x', 'z', 'unidades'],
  vuelve: ['botin', 'unidades', 'segundos'],
  cae: ['x', 'z', 'unidades', 'segundos'],
  // el nido
  'pieza-puesta': ['pieza', 'col', 'fila'],
  'pieza-quitada': ['pieza', 'col', 'fila'],
  'pieza-rechazada': ['pieza', 'col', 'fila', 'error'],
  'almacen-cambia': ['almacen'],
  // el asalto
  'asalto-empieza': ['segundos'],
  trampa: ['trampa', 'col', 'fila', 'x', 'z', 'dano', 'bateria'],
  'golpe-pieza': ['pieza', 'col', 'fila', 'dano', 'aguante'],
  rompe: ['pieza', 'col', 'fila'],
  'asalto-coge': ['botin', 'unidades'],
  'asalto-sale': ['botin', 'unidades', 'segundos'],
  'asalto-falla': ['motivo'],
  // el juego
  pantalla: ['de', 'a'],
  'meta-avanza': ['meta', 'tiene', 'pide'],
  'meta-cumplida': ['meta'],
  'regalo-diario': ['regalo', 'racha'],
});
// lo que le falta a un evento para valer: '' si está bien
TN.eventoMal = e => {
  if (!e || typeof e.tipo !== 'string' || !TN.EVENTOS[e.tipo]) return 'tipo desconocido: ' + (e && e.tipo);
  const falta = TN.EVENTOS[e.tipo].filter(campo => e[campo] === undefined);
  return falta.length ? e.tipo + ' sin ' + falta.join(', ') : '';
};
TN.creaEventos = () => {
  const oyentes = new Map(), todos = [];
  const exige = tipo => { if (!TN.EVENTOS[tipo]) throw new Error('Tiny Fans: evento desconocido «' + tipo + '»'); };
  return {
    // fn(evento) cada vez que pase algo de ese tipo (o de varios: una lista). Devuelve la función que lo desapunta
    oye(tipos, fn) {
      const lista = [].concat(tipos);
      lista.forEach(exige);
      for (const t of lista) oyentes.set(t, (oyentes.get(t) || []).concat(fn));
      return () => { for (const t of lista) oyentes.set(t, oyentes.get(t).filter(f => f !== fn)); };
    },
    // fn(evento) con todo lo que pase (medidas, pruebas)
    oyeTodo(fn) { todos.push(fn); },
    // anuncia un evento o una lista, en orden
    emite(eventos) {
      for (const e of [].concat(eventos)) {
        const mal = TN.eventoMal(e);
        if (mal) throw new Error('Tiny Fans: evento mal formado (' + mal + ')');
        for (const fn of (oyentes.get(e.tipo) || []).concat(todos)) fn(e);
      }
    },
  };
};
TN.eventos = TN.creaEventos();   // el tablón del juego: los adaptadores se apuntan al cargarse

;
// Tiny Fans · aplicación · SESIÓN: la partida cargada (TN.Partida) y la única puerta para guardarla. La comparten los casos de uso de
// la expedición, del nido y del asalto: piden sesion.partida, hacen su acción y llaman a sesion.guarda(). Puerto que recibe:
//   almacen: { cargaPartida() → json | null, guardaPartida(json) }
// Sin partida, o con una que no vale, se empieza de cero (y `empezoDeCero` lo dice). Dueño: N1 (arquitectura).
'use strict';
TN.creaSesion = ({ almacen }) => {
  const guardada = almacen.cargaPartida();
  const r = guardada ? TN.Partida.desdeJson(guardada) : null;
  let partida = r && r.ok ? r.valor : TN.Partida.nueva();
  return {
    get partida() { return partida; },
    empezoDeCero: !(r && r.ok),
    descartada: r && !r.ok ? r : null,   // el error de la partida guardada que no se pudo cargar, si lo hubo
    guarda() { almacen.guardaPartida(partida.aJson()); },
    // cargar otra partida en vez de la actual (pruebas). Resultado: el de TN.Partida.desdeJson
    cargaDe(json) {
      const otra = TN.Partida.desdeJson(json);
      if (otra.ok) { partida = otra.valor; this.guarda(); }
      return otra;
    },
    reinicia() { partida = TN.Partida.nueva(); this.guarda(); },
  };
};

;
// Tiny Fans · aplicación · BUCLE de paso fijo: la simulación avanza siempre a pasos iguales (AJUSTES.simulacion.pasosPorSegundo) y el
// pintado va aparte, a lo que dé la pantalla. fotograma(ms) da los pasos que tocan y pinta una vez con `alfa`, la parte de paso que
// falta por dar (de 0 a 1), para suavizar. No pide la hora ni lee el joystick: se los pasan. En pausa pinta pero no avanza; avanza(n)
// da pasos a mano (pruebas). Dueño: N1 (arquitectura).
'use strict';
TN.creaBucle = ({ reglas, entrada, paso, pinta }) => {
  const PASO = 1000 / reglas.pasosPorSegundo, TOPE = reglas.maxPasosPorFotograma;
  let antes = null, debe = 0, pasos = 0, enPausa = false;
  const da = e => { paso(e); pasos += 1; };
  return {
    get pasos() { return pasos; },
    get enPausa() { return enPausa; },
    fotograma(ms) {
      const dt = antes === null ? 0 : Math.max(0, ms - antes);
      antes = ms;
      if (!enPausa) {
        debe = Math.min(debe + dt, PASO * TOPE);   // tras un atasco no se recupera todo de golpe
        for (; debe >= PASO - 1e-6; debe = Math.max(0, debe - PASO)) da(entrada());   // el margen evita perder un paso por el redondeo
      }
      pinta(enPausa ? 0 : debe / PASO, dt / 1000);
    },
    // pasos a mano, todos con la misma entrada ({ mx, mz } en ejes del mundo)
    avanza(n, e = { mx: 0, mz: 0 }) { for (let i = 0; i < n; i++) da(e); },
    pausa() { enPausa = true; debe = 0; },
    reanuda() { enPausa = false; },
  };
};

;
// Tiny Fans · aplicación · CASOS DE USO DE LA EXPEDICIÓN: salir, dar un paso, elegir mejora, gastar una pila y terminar (volver: el botín
// pasa al almacén del nido; caer: la mochila se queda en el suelo). No tienen reglas: piden al dominio, anuncian los eventos y guardan.
// Puertos: { reglas, sesion, reloj, eventos }.
'use strict';
TN.creaCasosExpedicion = ({ reglas, sesion, reloj, eventos }) => {
  let exp = null, cerrada = true;
  const HORA = 3600000;
  const nido = () => { const r = TN.Nido.desdeJson(reglas, sesion.partida.nido); return r.ok ? r.valor : TN.Nido.nuevo(reglas); };
  // al volver, el botín entra en el almacén; si traía la mochila caída, deja de estar en el suelo
  function vuelve(fin, rescato) {
    const p = sesion.partida, n = nido();
    if (fin.unidades) { n.guarda(fin.botin); p.ponNido(n.aJson()); }
    if (rescato) p.recogeMochila();
    p.anotaVuelta(fin.unidades > 0, reglas.asalto.abreTrasVueltasConBotin || 1);
  }
  // al caer, lo que llevaba (y lo rescatado) se queda donde cayó; con las manos vacías, la mochila de antes sigue donde estaba
  function cae(fin, rescato) {
    const p = sesion.partida;
    if (fin.unidades || rescato) p.anotaCaida({ x: fin.x, z: fin.z, huecos: fin.huecos }, reloj.ahora());
    else { p.cuenta('caidas'); p.cuenta('caidasSeguidas'); }
  }
  function termina(foto) {
    if (cerrada) return;
    cerrada = true;
    (foto.fin.tipo === 'vuelve' ? vuelve : cae)(foto.fin, foto.rescatada > 0);
    sesion.guarda();
  }
  const anuncia = lista => { eventos.emite(lista); return lista; };
  return {
    get enCurso() { return !!exp && !cerrada; },
    // empieza una salida (escenario y semilla: solo en pruebas). Resultado: ok(foto) o el error del dominio
    sale(datos = {}) {
      const p = sesion.partida, n = nido(), pilas = n.almacen.pilas > 0 ? 1 : 0;
      const semilla = datos.semilla === undefined ? reloj.semilla() : datos.semilla;
      const escenario = datos.escenario || (p.contadores.salidas === 0 ? TN.mundo.primera(reglas, semilla, { caidasSeguidas: 0 }) : undefined);
      const r = TN.Expedicion.nueva(reglas, { semilla, escenario,
        mochilaCaida: p.mochilaCaida(reloj.ahora(), reglas.mochila.caidaHoras * HORA), pilas, caidasSeguidas: p.contadores.caidasSeguidas });
      if (!r.ok) return r;
      if (pilas) { n.saca({ pilas }); p.ponNido(n.aJson()); }
      exp = r.valor; cerrada = false;
      p.anotaSalida(); sesion.guarda();
      return TN.ok(exp.foto());
    },
    // un paso de simulación; anuncia y devuelve sus eventos
    paso(entrada) {
      if (!exp || cerrada) return [];
      const lista = exp.paso(entrada), foto = exp.foto();
      if (foto.fin) termina(foto);
      return anuncia(lista);
    },
    // dejarla a medias: la mochila se queda en el suelo, como al caer. callado: sin anunciar (al cerrar la página)
    abandona(callado) {
      if (!exp || cerrada) return TN.error('sin-expedicion');
      const r = exp.abandona();
      if (r.ok) { termina(exp.foto()); if (!callado) anuncia(r.valor); }
      return r;
    },
    foto: () => (exp ? exp.foto() : null),
    eligeMejora(id) { if (!exp) return TN.error('sin-expedicion'); const r = exp.eligeMejora(id); if (r.ok) anuncia(r.valor); return r; },
    usaPila() { if (!exp) return TN.error('sin-expedicion'); const r = exp.usaPila(); if (r.ok) anuncia(r.valor); return r; },
  };
};

;
// Tiny Fans · aplicación · CASOS DE USO DEL NIDO: colocar, quitar y mover piezas. No tienen reglas: cargan el nido de la partida, piden
// al dominio, anuncian los eventos y guardan. Un intento rechazado se anuncia como 'pieza-rechazada'. Puertos: { reglas, sesion, reloj, eventos }.
'use strict';
TN.creaCasosNido = ({ reglas, sesion, eventos }) => {
  const carga = () => { const r = TN.Nido.desdeJson(reglas, sesion.partida.nido); return r.ok ? r.valor : TN.Nido.nuevo(reglas); };
  // hace la acción sobre el nido cargado y, si sale bien, lo guarda y anuncia lo que ha pasado
  function hace(accion, pieza, col, fila) {
    const n = carga(), r = accion(n);
    if (!r.ok) { eventos.emite({ tipo: 'pieza-rechazada', pieza: pieza || '', col, fila, error: r.error }); return r; }
    sesion.partida.ponNido(n.aJson()); sesion.guarda();
    eventos.emite(r.valor);
    return r;
  }
  return {
    get nido() { return carga(); },
    coloca: (pieza, col, fila) => hace(n => n.coloca(pieza, col, fila), pieza, col, fila),
    quita: (col, fila) => hace(n => n.quita(col, fila), '', col, fila),
    mueve: (col, fila, aCol, aFila) => hace(n => n.mueve(col, fila, aCol, aFila), '', aCol, aFila),
  };
};

;
// Tiny Fans · aplicación · CASOS DE USO DEL ASALTO: entrar al nido abandonado, dar un paso, abandonar y terminar (con éxito, el botín
// pasa al almacén). El nido abandonado se queda vacío tras un asalto con éxito y se rellena cuando se vuelve de `rellenaCada`
// expediciones con botín (se apunta en el extra 'asalto'). Puertos: { reglas, sesion, reloj, eventos }.
'use strict';
TN.creaCasosAsalto = ({ reglas, sesion, eventos }) => {
  let asalto = null, cerrado = true;
  const A = reglas.asalto;
  // cuántas expediciones con botín faltan para que vuelva a haber algo que llevarse (0: se puede asaltar)
  function faltan() {
    const x = sesion.partida.extra('asalto');
    return x ? Math.max(0, A.rellenaCada - (sesion.partida.contadores.vueltasConBotin - x.vaciadoCon)) : 0;
  }
  function termina(fin) {
    if (cerrado) return;
    cerrado = true;
    const p = sesion.partida;
    p.cuenta('asaltos');
    if (fin.tipo === 'sale' && fin.unidades) {
      const r = TN.Nido.desdeJson(reglas, p.nido), n = r.ok ? r.valor : TN.Nido.nuevo(reglas);
      n.guarda(fin.botin); p.ponNido(n.aJson());
      p.cuenta('asaltosConBotin'); p.ponExtra('asalto', { vaciadoCon: p.contadores.vueltasConBotin });
    }
    sesion.guarda();
  }
  const anuncia = lista => { eventos.emite(lista); return lista; };
  return {
    get abierto() { return sesion.partida.asaltoAbierto; },
    get enCurso() { return !!asalto && !cerrado; },
    faltan,
    // Resultado: ok(foto) o error('asalto-cerrado' | 'asalto-vacio', { faltan })
    entra(datos = {}) {
      if (!sesion.partida.asaltoAbierto) return TN.error('asalto-cerrado');
      if (faltan()) return TN.error('asalto-vacio', { faltan: faltan() });
      const r = TN.Asalto.nuevo(reglas, datos);
      if (!r.ok) return r;
      asalto = r.valor; cerrado = false;
      anuncia({ tipo: 'asalto-empieza', segundos: A.segundos });
      return TN.ok(asalto.foto());
    },
    paso(entrada) {
      if (!asalto || cerrado) return [];
      const lista = asalto.paso(entrada), foto = asalto.foto();
      if (foto.fin) termina(foto.fin);
      return anuncia(lista);
    },
    abandona() {
      if (!asalto || cerrado) return TN.error('sin-asalto');
      const r = asalto.abandona();
      if (r.ok) { termina(asalto.foto().fin); anuncia(r.valor); }
      return r;
    },
    foto: () => (asalto ? asalto.foto() : null),
  };
};

;
// Tiny Fans · aplicación · METAS Y MEDIDAS: la meta del nido que toca (la primera de la escalera que no está cumplida) y las medidas
// locales de «otra más» (salidas seguidas, segundos hasta salir, caídas), que se guardan en los extras de la partida: 'metas' y 'medidas'.
// Escucha los eventos y anuncia 'meta-cumplida' la primera vez que se cumple cada una. Puertos: { reglas, sesion, reloj, eventos }.
'use strict';
TN.creaMetas = ({ reglas, sesion, reloj, eventos }) => {
  const nido = () => { const r = TN.Nido.desdeJson(reglas, sesion.partida.nido); return r.ok ? r.valor : TN.Nido.nuevo(reglas); };
  const tiene = m => (m.cuenta.pieza ? nido().piezas.filter(p => p.pieza === m.cuenta.pieza).length : sesion.partida.contadores[m.cuenta.contador] || 0);
  const hechas = () => sesion.partida.extra('metas') || [];
  // apunta las metas recién cumplidas (en orden) y las anuncia
  function repasa() {
    const ya = hechas(), nuevas = [];
    for (const m of reglas.metas.lista) { if (ya.includes(m.id)) continue; if (tiene(m) < m.pide) break; nuevas.push(m.id); }
    if (!nuevas.length) return;
    sesion.partida.ponExtra('metas', ya.concat(nuevas)); sesion.guarda();
    eventos.emite(nuevas.map(meta => ({ tipo: 'meta-cumplida', meta })));
  }
  function mide(cambio) { const m = sesion.partida.extra('medidas') || {}; sesion.partida.ponExtra('medidas', cambio(m)); sesion.guarda(); }
  let entroAlNido = reloj.ahora();
  eventos.oye(['pieza-puesta', 'pieza-quitada', 'asalto-sale'], repasa);
  eventos.oye('pantalla', e => { if (e.a === 'nido') entroAlNido = reloj.ahora(); });
  eventos.oye('sale', () => mide(m => ({ ...m, salidas: (m.salidas || 0) + 1, segundosHastaSalir: Math.round((reloj.ahora() - entroAlNido) / 1000) })));
  eventos.oye('cae', () => mide(m => ({ ...m, caidas: (m.caidas || 0) + 1 })));
  return {
    // la meta que toca: { id, texto, tiene, pide } o null si están todas
    actual() {
      const ya = hechas(), m = reglas.metas.lista.find(x => !ya.includes(x.id));
      return m ? { id: m.id, texto: tr(m.texto), tiene: Math.min(m.pide, tiene(m)), pide: m.pide } : null;
    },
    hechas, repasa,
    medidas: () => sesion.partida.extra('medidas') || {},
  };
};

;
// Tiny Fans · aplicación · PAQUETE DEL DÍA: un regalo de materiales al día, que va al almacén. Los días seguidos suben la racha y la
// racha elige el regalo (reglas.diario.regalos, en rueda). Se apunta en el extra 'diario' de la partida: { dia, racha }.
// Puertos: { reglas, sesion, reloj, eventos }.
'use strict';
TN.creaDiario = ({ reglas, sesion, reloj, eventos }) => {
  const DIA = 86400000;
  // el número de día del calendario del jugador (cambia a su medianoche)
  const hoy = () => { const d = new Date(reloj.ahora()); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DIA); };
  const dato = () => sesion.partida.extra('diario') || { dia: -1, racha: 0 };
  return {
    get disponible() { return dato().dia !== hoy(); },
    get racha() { return dato().racha; },
    // Resultado: ok({ regalo, racha }) o error('regalo-cogido')
    abre() {
      const d = dato(), dia = hoy();
      if (d.dia === dia) return TN.error('regalo-cogido');
      const racha = d.dia === dia - 1 ? d.racha + 1 : 1, lista = reglas.diario.regalos, regalo = lista[(racha - 1) % lista.length];
      const r = TN.Nido.desdeJson(reglas, sesion.partida.nido), nido = r.ok ? r.valor : TN.Nido.nuevo(reglas);
      nido.guarda(regalo); sesion.partida.ponNido(nido.aJson()); sesion.partida.ponExtra('diario', { dia, racha }); sesion.guarda();
      eventos.emite({ tipo: 'regalo-diario', regalo, racha });
      return TN.ok({ regalo, racha });
    },
  };
};

;
// Tiny Fans · adaptador · DOM: las tres ayudas de página que usan todas las pantallas y ventanas. TN.$ busca, TN.esc escapa un texto
// para meterlo en HTML y TN.crea monta un elemento. La capa donde se monta la interfaz es #tn-capa (TN.capa()). Dueño: N1 (arquitectura).
'use strict';
TN.$ = selector => document.querySelector(selector);
TN.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// TN.crea('button', { className: 'tn-boton', textContent: tr('Vale'), onclick: fn }, hijo1, hijo2…)
TN.crea = (etiqueta, props = {}, ...hijos) => {
  const e = Object.assign(document.createElement(etiqueta), props);
  e.append(...hijos);
  return e;
};
TN.capa = () => document.getElementById('tn-capa');

;
// Tiny Fans · adaptador · ALMACÉN LOCAL: la partida del prototipo en el localStorage de este móvil, con la clave de AJUSTES.guardado
// (`for-tiny-v1`). Un solo JSON: el de TN.Partida.aJson(). Sin servidor ni cuentas; nada se comparte con otros juegos.
// Sin almacenamiento (modo privado) o con el JSON roto no hay partida y se juega igual, sin guardar. Dueño: N1 (arquitectura).
'use strict';
TN.creaAlmacenLocal = (clave, almacenamiento) => ({
  cargaPartida() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || null; } catch (e) { return null; }   // sin almacenamiento o JSON roto: no hay partida
  },
  guardaPartida(json) {
    try { almacenamiento.setItem(clave, JSON.stringify(json)); return true; } catch (e) { return false; }   // sin almacenamiento: se juega igual, sin guardar
  },
  borra() {
    try { almacenamiento.removeItem(clave); } catch (e) { /* sin almacenamiento: no hay nada que borrar */ }
  },
});

;
// Tiny Fans · adaptador · RELOJ: la hora de verdad, en milisegundos, para lo que dura horas (la mochila caída). Es la de core (HORA.ahora:
// la del aparato, o la puesta a mano en desarrollo) más lo que se adelante con DEV, que no se guarda. La simulación NO usa este reloj:
// cuenta sus pasos. El azar de verdad también sale de aquí: una semilla nueva para cada expedición. Dueño: N1 (arquitectura).
'use strict';
TN.creaReloj = (hora = () => HORA.ahora(), azar = Math.random) => {
  let desfase = 0;
  return {
    ahora: () => hora() + desfase,
    adelanta(horas) { desfase += horas * 3600000; },   // DEV
    semilla: () => Math.floor(azar() * 4294967296),    // un entero de 32 bits para TN.azar
  };
};

;
// Tiny Fans · adaptador · SONIDO: los efectos hechos por código con el motor de core (tone y noise: sin archivos) y la vibración, que se
// puede apagar. Se apunta solo a los eventos (TN.eventos.oye) y guarda el silencio en el extra 'sonido' de la partida. Sin música.
// Las cuatro funciones sueltas del final son las que pide por su nombre el motor de sonido de core.
'use strict';
TN.sonido = (() => {
  const puede = () => typeof tone === 'function' && typeof noise === 'function';
  // cada sonido: una función que llama a tone(f0, f1, segundos, onda, volumen, retraso) y noise(segundos, volumen, frecuencia, filtro, retraso)
  const SONIDOS = {
    boton: () => tone(520, 620, .06, 'square', .12),
    abre: () => { tone(400, 600, .08, 'triangle', .16); tone(600, 800, .08, 'triangle', .14, .07); },
    cierra: () => tone(600, 380, .09, 'triangle', .14),
    dispara: () => { noise(.04, .16, 2600, 'highpass'); tone(900, 500, .05, 'square', .07); },
    'golpe-bicho': () => tone(240, 160, .06, 'square', .12),
    'muere-bicho': () => { noise(.09, .2, 900, 'lowpass'); tone(300, 90, .12, 'sawtooth', .12); },
    mordisco: () => { tone(160, 90, .14, 'sawtooth', .22); noise(.08, .16, 500, 'lowpass'); },
    'voltio-recoge': () => tone(880, 1320, .07, 'sine', .14),
    'mejora-lista': () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .12, 'triangle', .18, i * .08)); },
    'mejora-elegida': () => { tone(659, 988, .14, 'triangle', .2); tone(988, 1319, .16, 'triangle', .16, .1); },
    recoge: () => { tone(660, 880, .07, 'triangle', .18); tone(880, 1100, .08, 'triangle', .16, .06); },
    'mochila-llena': () => { tone(330, 330, .09, 'square', .14); tone(262, 262, .12, 'square', .14, .1); },
    'pila-usada': () => { tone(300, 900, .22, 'sine', .2); },
    'bateria-baja': () => { tone(440, 440, .1, 'square', .16); tone(440, 440, .1, 'square', .16, .18); },
    'gigante-aviso': () => tone(90, 60, .5, 'sine', .3),
    'gigante-pisa': () => { noise(.4, .45, 220, 'lowpass'); tone(70, 35, .4, 'sine', .4); },
    pisoton: () => tone(200, 60, .3, 'sawtooth', .3),
    'mochila-recuperada': () => { [523, 784, 1047].forEach((f, i) => tone(f, f, .12, 'triangle', .2, i * .09)); },
    vuelve: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .14, 'triangle', .2, i * .09)); },
    cae: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, f * .9, .2, 'sawtooth', .18, i * .16)); },
    'pieza-puesta': () => { noise(.05, .2, 700, 'lowpass'); tone(300, 380, .07, 'triangle', .16); },
    'pieza-quitada': () => tone(380, 260, .08, 'triangle', .14),
    'pieza-rechazada': () => { tone(180, 150, .1, 'square', .16); tone(150, 120, .12, 'square', .16, .1); },
    'asalto-empieza': () => { tone(196, 196, .15, 'sawtooth', .2); tone(262, 262, .2, 'sawtooth', .2, .16); },
    trampa: () => { noise(.1, .3, 1800, 'bandpass'); tone(500, 120, .16, 'square', .18); },
    'golpe-pieza': () => noise(.05, .18, 500, 'lowpass'),
    rompe: () => { noise(.2, .3, 400, 'lowpass'); tone(200, 80, .15, 'square', .14); },
    'asalto-coge': () => { [659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .1, 'triangle', .2, i * .07)); },
    'asalto-sale': () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .14, 'triangle', .2, i * .09)); },
    'asalto-falla': () => { [330, 262, 196].forEach((f, i) => tone(f, f * .9, .22, 'sawtooth', .18, i * .18)); },
    'meta-cumplida': () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .16, 'triangle', .2, i * .1)); },
  };
  // lo que no debe sonar más que cada tantos milisegundos
  const FRENO = { dispara: 90, 'golpe-bicho': 60, 'voltio-recoge': 50, 'golpe-pieza': 90 }, ultimo = {};
  const ajuste = () => (TN.sesion && TN.sesion.partida.extra('sonido')) || {};
  function guarda(cambio) { TN.sesion.partida.ponExtra('sonido', { ...ajuste(), ...cambio }); TN.sesion.guarda(); if (typeof applyVolume === 'function') applyVolume(); }
  const yo = {
    nombres: () => Object.keys(SONIDOS),
    toca(nombre) {
      const f = SONIDOS[nombre], ahora = performance.now();
      if (!f || yo.apagado || !puede() || ahora - (ultimo[nombre] || 0) < (FRENO[nombre] || 0)) return false;
      ultimo[nombre] = ahora;
      if (typeof audioInit === 'function') audioInit();
      f(); return true;
    },
    vibra(nombre) {
      const ms = AJUSTES.sonido.vibra[nombre];
      if (ms && !yo.sinVibrar && navigator.vibrate) navigator.vibrate(ms);
    },
    get apagado() { return !!ajuste().apagado; },
    get sinVibrar() { return !!ajuste().sinVibrar; },
    alterna() { guarda({ apagado: !yo.apagado }); },
    alternaVibrar() { guarda({ sinVibrar: !yo.sinVibrar }); },
  };
  TN.eventos.oyeTodo(e => { yo.toca(e.tipo); yo.vibra(e.tipo); });
  return yo;
})();
function sonidoApagado() { return TN.sonido.apagado; }
function volGeneral() { return sonidoApagado() ? 0 : AJUSTES.sonido.volumen; }
function volMusica() { return 0; }
function musicUpdate() { /* el prototipo no tiene música */ }

;
// Tiny Fans · adaptador · ICONOS: los dibujos de la interfaz, hechos a mano en SVG con contorno grueso y los colores del juego (nada de
// emojis). TN.iconos.svg(nombre, lado) da el HTML de un <svg>; un nombre que no existe da un recuadro vacío.
'use strict';
TN.iconos = (() => {
  const T = '#3a2414', S = `stroke="${T}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  const DIBUJOS = {
    pila: `<rect x="4" y="8" width="14" height="10" rx="2" fill="#4fae3c" ${S}/><rect x="18" y="8" width="5" height="10" rx="1" fill="#ffd23f" ${S}/><rect x="23" y="11" width="3" height="4" fill="#b9c9d6" ${S}/>`,
    mochila: `<path d="M9 9a6 6 0 0 1 12 0" fill="none" ${S}/><rect x="5" y="9" width="20" height="17" rx="5" fill="#ff8a1f" ${S}/><rect x="10" y="16" width="10" height="6" rx="2" fill="#ffd23f" ${S}/>`,
    rayo: `<path d="M17 3 6 17h7l-2 10 12-15h-8z" fill="#7cf0ff" ${S}/>`,
    casa: `<path d="M4 15 15 5l11 10v11H4z" fill="#fff4dc" ${S}/><path d="M2 16 15 4l13 12" fill="none" ${S}/><rect x="12" y="17" width="6" height="9" fill="#ff8a1f" ${S}/>`,
    flecha: `<path d="M4 15h16M14 7l8 8-8 8" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15h16M14 7l8 8-8 8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    carton: `<path d="M4 11 15 6l11 5v10l-11 5-11-5z" fill="#c9a063" ${S}/><path d="M4 11l11 5 11-5M15 16v10" fill="none" ${S}/>`,
    grapas: `<path d="M5 20V10h20v10" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 20V10h20v10" fill="none" stroke="#dbe6ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    migas: `<circle cx="12" cy="17" r="7" fill="#d9a55a" ${S}/><circle cx="21" cy="12" r="4" fill="#e8bf7a" ${S}/><circle cx="22" cy="22" r="3" fill="#c48f45" ${S}/>`,
    plastico: `<path d="M9 5h12l3 8-4 13H10L6 13z" fill="#4fb8e8" ${S}/><path d="M11 9h6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    pilas: `<rect x="5" y="9" width="8" height="16" rx="2" fill="#4fae3c" ${S}/><rect x="7" y="5" width="4" height="4" fill="#ffd23f" ${S}/><rect x="17" y="9" width="8" height="16" rx="2" fill="#4fae3c" ${S}/><rect x="19" y="5" width="4" height="4" fill="#ffd23f" ${S}/>`,
    'grapa-doble': `<path d="M4 17V8h9v9M17 22v-9h9v9" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 17V8h9v9M17 22v-9h9v9" fill="none" stroke="#dbe6ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    'punta-afilada': `<path d="M15 3l5 14H10z" fill="#dbe6ee" ${S}/><rect x="8" y="17" width="14" height="5" rx="2" fill="#e2452f" ${S}/><rect x="13" y="22" width="4" height="5" fill="#3a2414"/>`,
    'cafe-cargado': `<path d="M6 11h15v9a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6z" fill="#fff4dc" ${S}/><path d="M21 13h3a3 3 0 0 1 0 7h-3" fill="none" ${S}/><path d="M10 7c0-3 3-2 3-5M16 7c0-3 3-2 3-5" fill="none" ${S}/>`,
    'pila-repuesto': `<rect x="4" y="10" width="15" height="10" rx="2" fill="#4fae3c" ${S}/><rect x="19" y="13" width="3" height="4" fill="#ffd23f" ${S}/><path d="M24 6v8M20 10h8" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>`,
    asalto: `<path d="M5 25 20 8l4-1-1 4L8 26z" fill="#dbe6ee" ${S}/><path d="M5 19l6 6" fill="none" ${S}/><path d="M25 25 10 8 6 7l1 4 15 15z" fill="#dbe6ee" ${S}/><path d="M25 19l-6 6" fill="none" ${S}/>`,
    expedicion: `<circle cx="15" cy="15" r="11" fill="#fff4dc" ${S}/><path d="M19 9l-2 8-6 4 2-8z" fill="#e2452f" ${S}/>`,
    construir: `<rect x="4" y="16" width="22" height="9" rx="1" fill="#c9a063" ${S}/><rect x="8" y="7" width="14" height="9" rx="1" fill="#c9a063" ${S}/>`,
    reloj: `<circle cx="15" cy="16" r="10" fill="#fff4dc" ${S}/><path d="M15 10v6l4 3M12 3h6" fill="none" ${S}/>`,
    sonido: `<path d="M5 12h5l6-5v16l-6-5H5z" fill="#ffd23f" ${S}/><path d="M20 11a6 6 0 0 1 0 8M23 8a10 10 0 0 1 0 14" fill="none" ${S}/>`,
    silencio: `<path d="M5 12h5l6-5v16l-6-5H5z" fill="#ffd23f" ${S}/><path d="M20 11l6 8M26 11l-6 8" fill="none" ${S}/>`,
    cerrar: `<path d="M8 8l14 14M22 8 8 22" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`,
    paquete: `<rect x="4" y="10" width="22" height="16" rx="2" fill="#c9a063" ${S}/><path d="M4 15h22M15 10v16" fill="none" stroke="#e2452f" stroke-width="3"/><path d="M15 10c-6-8-10 0 0 0 10 0 6-8 0 0" fill="#e2452f" ${S}/>`,
    papelera: `<path d="M7 10h16l-2 16H9z" fill="#e2452f" ${S}/><path d="M5 10h20M12 6h6" fill="none" ${S}/>`,
  };
  for (const n of ['pared-carton', 'pared-plastico', 'puerta', 'chinchetas', 'almacen', 'ratonera', 'pegamento', 'ventilador']) DIBUJOS[n] = ({
    'pared-carton': `<rect x="4" y="8" width="22" height="16" rx="1" fill="#c9a063" ${S}/><path d="M4 14h22M4 19h22" fill="none" stroke="#9c7340" stroke-width="2"/>`,
    'pared-plastico': `<rect x="4" y="8" width="22" height="16" rx="3" fill="#4fb8e8" ${S}/><path d="M8 12h8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    puerta: `<path d="M7 26V9a8 8 0 0 1 16 0v17z" fill="#8a5630" ${S}/><circle cx="19" cy="17" r="2" fill="#ffd23f" ${S}/>`,
    chinchetas: `<path d="M8 24l3-12 3 12zM17 24l3-12 3 12z" fill="#dbe6ee" ${S}/><circle cx="11" cy="10" r="4" fill="#e2452f" ${S}/><circle cx="20" cy="10" r="4" fill="#e2452f" ${S}/>`,
    almacen: `<rect x="4" y="10" width="22" height="15" rx="2" fill="#2f8fd8" ${S}/><rect x="11" y="15" width="8" height="5" rx="1" fill="#ffd23f" ${S}/><path d="M4 10l3-5h16l3 5" fill="#58a8e6" ${S}/>`,
    ratonera: `<rect x="4" y="18" width="22" height="7" rx="1" fill="#d8b06a" ${S}/><path d="M7 18c0-12 16-12 16 0" fill="none" ${S}/>`,
    pegamento: `<ellipse cx="15" cy="20" rx="11" ry="5" fill="#fff0a0" ${S}/><path d="M12 5h6v8h-6z" fill="#fff4dc" ${S}/>`,
    ventilador: `<circle cx="15" cy="15" r="11" fill="#fff4dc" ${S}/><path d="M15 15c-6-8 4-10 2-2 8-6 10 4 2 2 6 8-4 10-2 2-8 6-10-4-2-2z" fill="#4fb8e8" ${S}/>`,
  })[n];
  return {
    nombres: () => Object.keys(DIBUJOS),
    svg(nombre, lado = 30) {
      const d = DIBUJOS[nombre] || `<rect x="4" y="4" width="22" height="22" rx="3" fill="none" ${S}/>`;
      return `<svg class="tn-icono" viewBox="0 0 30 30" width="${lado}" height="${lado}" aria-hidden="true">${d}</svg>`;
    },
    // un <span> con el icono dentro, listo para meter con TN.crea
    nodo(nombre, lado) { const s = document.createElement('span'); s.className = 'tn-ico'; s.innerHTML = this.svg(nombre, lado); return s; },
  };
})();

;
// Tiny Fans · adaptador · VISTA 3D · PÍXEL: las dos texturas pequeñas, el contorno suave por profundidad, el azul de las sombras y la
// ampliación con píxel entero (los sombreadores del boceto 4). Lo usa vista3d.js: TN.vistaPixel.crea(renderer, lejos) da
// { tamano(anchoReal, altoReal, anchoPixeles), pinta(escena, camara, sub), escala, ancho, alto }.
'use strict';
TN.vistaPixel = {
  POST: `precision highp float; uniform sampler2D tColor, tDepth; uniform vec2 uRes; uniform float uRango, uBorde, uUmbral; varying vec2 vUv;
    float D(vec2 o){ return texture2D(tDepth, vUv + o / uRes).r * uRango; }
    void main(){
      vec3 c = texture2D(tColor, vUv).rgb; float d = D(vec2(0.)), e = 0.;
      e += step(uUmbral, D(vec2(1.,0.)) - d); e += step(uUmbral, D(vec2(-1.,0.)) - d); e += step(uUmbral, D(vec2(0.,1.)) - d); e += step(uUmbral, D(vec2(0.,-1.)) - d);
      c *= 1. - uBorde * clamp(e, 0., 1.);
      float l = dot(c, vec3(.299,.587,.114));
      c = mix(c, c * vec3(.85,.92,1.18), (1. - l) * .45);
      c = mix(vec3(l), c, 1.1);
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
    }`,
  COPIA: 'precision highp float; uniform sampler2D tPost; uniform vec2 uRes; uniform float uEscala; uniform vec2 uSub; void main(){ vec2 p = floor((gl_FragCoord.xy + uSub * uEscala) / uEscala) + 1.; gl_FragColor = texture2D(tPost, (p + .5) / uRes); }',
  crea(renderer, lejos) {
    const T = THREE;
    const textura = () => new T.WebGLRenderTarget(2, 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat, generateMipmaps: false });
    const escena = textura(), post = textura(), sub = new T.Vector2();
    escena.depthTexture = new T.DepthTexture(2, 2); escena.depthTexture.type = T.UnsignedShortType;
    const postMat = new T.ShaderMaterial({ depthTest: false, fragmentShader: TN.vistaPixel.POST,
      uniforms: { tColor: { value: escena.texture }, tDepth: { value: escena.depthTexture }, uRes: { value: new T.Vector2(2, 2) }, uRango: { value: lejos - .1 }, uBorde: { value: .34 }, uUmbral: { value: .3 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }' });
    const copiaMat = new T.ShaderMaterial({ depthTest: false, fragmentShader: TN.vistaPixel.COPIA,
      uniforms: { tPost: { value: post.texture }, uRes: { value: new T.Vector2(2, 2) }, uEscala: { value: 1 }, uSub: { value: sub } },
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }' });
    const cuadro = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), postEsc = new T.Scene(), copiaEsc = new T.Scene();
    postEsc.add(new T.Mesh(new T.PlaneGeometry(2, 2), postMat)); copiaEsc.add(new T.Mesh(new T.PlaneGeometry(2, 2), copiaMat));
    const yo = { escala: 1, ancho: 2, alto: 2,
      // píxel entero: todos cuadrados e iguales; 2 de margen para el ajuste fino de la cámara
      tamano(anchoReal, altoReal, anchoPixeles) {
        yo.escala = Math.max(1, Math.round(anchoReal / anchoPixeles));
        yo.ancho = Math.ceil(anchoReal / yo.escala) + 2; yo.alto = Math.ceil(altoReal / yo.escala) + 2;
        escena.setSize(yo.ancho, yo.alto); post.setSize(yo.ancho, yo.alto);
        postMat.uniforms.uRes.value.set(yo.ancho, yo.alto); copiaMat.uniforms.uRes.value.set(yo.ancho, yo.alto); copiaMat.uniforms.uEscala.value = yo.escala;
      },
      pinta(esc, camara, subX, subY) {
        sub.set(subX, subY);
        renderer.setRenderTarget(escena); renderer.render(esc, camara);
        renderer.setRenderTarget(post); renderer.render(postEsc, cuadro);
        renderer.setRenderTarget(null); renderer.render(copiaEsc, cuadro);
      } };
    return yo;
  },
};

;
// Tiny Fans · adaptador · VISTA 3D · CÁMARA: la cámara ortográfica anclada a la rejilla de píxeles, sus encuadres, el seguimiento suave
// y las cuentas de mundo a pantalla y de pantalla a mundo. Lo usa vista3d.js: TN.vistaCamara.crea(reglasVista, lejos).
'use strict';
TN.vistaCamara = {
  crea(reglas, lejos) {
    const T = THREE, cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, lejos);
    const dir = new T.Vector3(), R = new T.Vector3(), U = new T.Vector3(), F = new T.Vector3(), sigue = new T.Vector3(), meta = new T.Vector3(), ideal = new T.Vector3();
    let nombre = '', anterior = '', vuelveEn = 0, alto = 20, altoMeta = 20, az = 0, el = 0, azMeta = 0, elMeta = 0, porCss = 1;
    function orienta() {
      dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      cam.position.copy(dir).multiplyScalar(100); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      R.set(1, 0, 0).applyQuaternion(cam.quaternion); U.set(0, 1, 0).applyQuaternion(cam.quaternion); F.set(0, 0, -1).applyQuaternion(cam.quaternion);
    }
    const yo = {
      camara: cam,
      get encuadreActual() { return nombre; },
      // cambia de encuadre; con segundos, vuelve solo al anterior. salto: sin transición
      encuadre(n, segundos, salto) {
        const e = reglas.encuadres[n]; if (!e) return;
        if (segundos) { anterior = nombre || n; vuelveEn = segundos; } else vuelveEn = 0;
        nombre = n; altoMeta = e.alto; azMeta = e.az; elMeta = e.el;
        if (salto || !alto) { alto = altoMeta; az = azMeta; el = elMeta; }
        orienta();
      },
      sigue(x, z, salto) { meta.set(x, .6, z); if (salto) sigue.copy(meta); },
      // avanza y coloca la cámara. ancho y alto: los de la textura pequeña; escala y dpr, para pasar a píxeles de CSS. Devuelve el resto { x, y }
      paso(dt, anchoTx, altoTx, escala, dpr) {
        if (vuelveEn > 0 && (vuelveEn -= dt) <= 0) yo.encuadre(anterior);
        const k = 1 - Math.exp(-reglas.sigue * dt), k2 = 1 - Math.exp(-4 * dt);
        sigue.lerp(meta, k); alto += (altoMeta - alto) * k2; az += (azMeta - az) * k2; el += (elMeta - el) * k2; orienta();
        const asp = anchoTx / altoTx, px = alto / altoTx;
        porCss = px / escala * dpr;
        cam.top = alto / 2; cam.bottom = -alto / 2; cam.left = -alto * asp / 2; cam.right = alto * asp / 2; cam.updateProjectionMatrix();
        ideal.copy(sigue).addScaledVector(dir, 100);
        const x = ideal.dot(R), y = ideal.dot(U), z = ideal.dot(F), sx = Math.round(x / px) * px, sy = Math.round(y / px) * px;
        cam.position.set(0, 0, 0).addScaledVector(R, sx).addScaledVector(U, sy).addScaledVector(F, z);
        return { x: (x - sx) / px, y: (y - sy) / px };
      },
      // un punto del mundo en píxeles de CSS (ancho y alto de la caja en CSS)
      aPantalla(x, y, z, ancho, altoCss) {
        const dx = (x - sigue.x) * R.x + (y - sigue.y) * R.y + (z - sigue.z) * R.z, dy = (x - sigue.x) * U.x + (y - sigue.y) * U.y + (z - sigue.z) * U.z;
        const px = ancho / 2 + dx / porCss, py = altoCss / 2 - dy / porCss;
        return { x: px, y: py, visible: px >= 0 && px <= ancho && py >= 0 && py <= altoCss };
      },
      // un toque en el punto del suelo (y = 0) que señala
      deToque(px, py, ancho, altoCss) {
        const ox = (px - ancho / 2) * porCss, oy = (altoCss / 2 - py) * porCss;
        const o = new T.Vector3().copy(sigue).addScaledVector(dir, 100).addScaledVector(R, ox).addScaledVector(U, oy), t = F.y ? -o.y / F.y : 0;
        return { x: o.x + F.x * t, z: o.z + F.z * t };
      },
      // un vector de pantalla (y hacia arriba) en dirección del suelo, del mismo largo
      aSuelo(vx, vy) {
        const rl = Math.hypot(R.x, R.z) || 1, ul = Math.hypot(U.x, U.z) || 1;
        return { x: vx * R.x / rl + vy * U.x / ul, z: vx * R.z / rl + vy * U.z / ul };
      },
      // cuántas unidades del mundo mide un píxel de CSS (para los marcadores que flotan)
      get porCss() { return porCss; },
      get centro() { return { x: sigue.x, z: sigue.z }; },
    };
    return yo;
  },
};

;
// Tiny Fans · adaptador · VISTA 3D: el motor gráfico del boceto 4 con Three.js r128 (global THREE). Pinta una escena en una textura pequeña
// y la amplía con píxel entero; la cámara es ortográfica, no gira, va anclada a la rejilla de píxeles y sigue un punto. Un solo lienzo
// y un solo motor para todas las pantallas: cada pantalla trae su escena. Sin WebGL, `lista` es false y todo lo demás no hace nada.
'use strict';
TN.creaVista = (lienzo, reglas) => {
  const T = THREE, V = reglas.vista, caja = lienzo.parentElement;
  let renderer = null;
  try { renderer = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'low-power' }); } catch (e) { renderer = null; }   // sin WebGL: el juego avisa (lista = false)
  if (!renderer) return { lista: false, tamano() {}, escena: () => null, pinta() {}, sigue() {}, encuadre() {}, aPantalla: () => ({ x: 0, y: 0, visible: false }), deToque: () => ({ x: 0, z: 0 }), aSuelo: (x, y) => ({ x, z: -y }) };
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.BasicShadowMap;
  const pixel = TN.vistaPixel.crea(renderer, V.lejos), camara = TN.vistaCamara.crea(V, V.lejos);
  let dpr = 1;
  camara.encuadre('juego', 0, true);
  const medidas = () => [caja.clientWidth || 1, caja.clientHeight || 1];
  return {
    lista: true,
    tamano() {
      const [w, h] = medidas();
      dpr = Math.min(window.devicePixelRatio || 1, 3); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      pixel.tamano(Math.floor(w * dpr), Math.floor(h * dpr), V.anchoPixeles);
    },
    // una escena nueva con el cielo, la niebla y las luces del boceto 4. El sol sigue a la cámara para que las sombras lleguen a todo el mapa
    escena() {
      const e = new T.Scene();
      e.background = new T.Color(V.cielo); e.fog = new T.Fog(V.cielo, 96, 168);
      e.add(new T.AmbientLight(0xb6b0ea, .52)); e.add(new T.HemisphereLight(0xfff1dc, 0x8f9bd6, .12));
      const sol = new T.DirectionalLight(0xffe2b8, .56); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0008; sol.shadow.normalBias = .03;
      Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sol.shadow.camera.updateProjectionMatrix();
      e.add(sol); e.add(sol.target); e.userData.sol = sol;
      return e;
    },
    pinta(escena, dt) {
      if (!escena) return;
      const sub = camara.paso(Math.min(.05, dt || 0), pixel.ancho, pixel.alto, pixel.escala, dpr), c = camara.centro, sol = escena.userData.sol;
      if (sol) { sol.position.set(c.x - 22, 30, c.z + 16); sol.target.position.set(c.x, 0, c.z); sol.target.updateMatrixWorld(); }
      pixel.pinta(escena, camara.camara, sub.x, sub.y);
    },
    sigue: (x, z, salto) => camara.sigue(x, z, salto),
    encuadre: (nombre, segundos, salto) => camara.encuadre(nombre, segundos, salto),
    aPantalla(x, y, z) { const [w, h] = medidas(); return camara.aPantalla(x, y, z, w, h); },
    deToque(px, py) { const [w, h] = medidas(); return camara.deToque(px, py, w, h); },
    aSuelo: (vx, vy) => camara.aSuelo(vx, vy),
  };
};

;
// Tiny Fans · adaptador · ENTRADA: el joystick de un dedo, que nace donde se apoya el pulgar (y las flechas o WASD en un ordenador).
// Solo da un vector de pantalla; quien lo pasa a los ejes del mundo es la vista (aSuelo) y lo hace principal.js. Un toque sobre un botón
// de la interfaz no mueve al becario.
'use strict';
TN.creaEntrada = (capa, reglas) => {
  const R = reglas.entrada, caja = capa.parentElement, teclas = new Set();
  const base = TN.crea('div', { className: 'tn-joy' }), pomo = TN.crea('div', { className: 'tn-joy-pomo' });
  base.append(pomo); base.hidden = true; caja.append(base);
  let activo = false, dedo = null, ox = 0, oy = 0, vx = 0, vy = 0;
  const suelta = () => { dedo = null; vx = vy = 0; base.hidden = true; };
  function mueve(e) {
    const dx = e.clientX - ox, dy = e.clientY - oy, d = Math.hypot(dx, dy) || 1, largo = Math.min(1, d / R.radio);
    pomo.style.transform = `translate(${dx / d * largo * R.radio}px, ${dy / d * largo * R.radio}px)`;
    const util = largo <= R.zonaMuerta ? 0 : (largo - R.zonaMuerta) / (1 - R.zonaMuerta);
    vx = dx / d * util; vy = -dy / d * util;
  }
  caja.addEventListener('pointerdown', e => {
    if (!activo || dedo !== null || e.target.closest('button, .tn-ventana, .tn-toca')) return;
    const r = caja.getBoundingClientRect();
    dedo = e.pointerId; ox = e.clientX; oy = e.clientY;
    base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; pomo.style.transform = ''; base.hidden = false;
  });
  window.addEventListener('pointermove', e => { if (e.pointerId === dedo) mueve(e); });
  for (const fin of ['pointerup', 'pointercancel']) window.addEventListener(fin, e => { if (e.pointerId === dedo) suelta(); });
  window.addEventListener('blur', () => { suelta(); teclas.clear(); });
  const TECLAS = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, 1], w: [0, 1], ArrowDown: [0, -1], s: [0, -1] };
  window.addEventListener('keydown', e => { if (TECLAS[e.key]) teclas.add(e.key); });
  window.addEventListener('keyup', e => teclas.delete(e.key));
  function teclado() {
    let x = 0, y = 0;
    for (const k of teclas) { x += TECLAS[k][0]; y += TECLAS[k][1]; }
    const d = Math.hypot(x, y);
    return d ? { x: x / d, y: y / d } : null;
  }
  return {
    vector() { return activo ? (dedo !== null ? { x: vx, y: vy } : teclado() || { x: 0, y: 0 }) : { x: 0, y: 0 }; },
    activa(si) { activo = !!si; if (!activo) suelta(); },
    // para las pruebas: suelta el dedo que hubiera
    suelta,
  };
};

;
// Tiny Fans · adaptador · PIEZAS 3D: las ayudas para montar muñecos con cajas, bolas, cilindros, conos y palos, con el material de dibujo
// plano de 4 tonos del boceto 4 (materiales y geometrías compartidos). Aquí nace TN.modelos, donde cada archivo modelos-*.js cuelga los
// suyos. También las texturas pixeladas pintadas por código (TN.piezas3d.textura).
'use strict';
TN.piezas3d = (() => {
  const T = THREE, mats = new Map(), geos = new Map(), a = new T.Vector3(), b = new T.Vector3();
  // rampa de 4 tonos: una sola banda de sombra y casi todo en su color de paleta
  const rampa = new T.DataTexture(new Uint8Array([105, 105, 105, 255, 150, 150, 150, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1, T.RGBAFormat);
  rampa.minFilter = rampa.magFilter = T.NearestFilter; rampa.needsUpdate = true;
  const CAJA = new T.BoxGeometry(1, 1, 1), BOLA = new T.SphereGeometry(1, 10, 7);
  function material(color, opciones) {
    const k = color + (opciones ? JSON.stringify(opciones) : '');
    if (!mats.has(k)) mats.set(k, new T.MeshToonMaterial(Object.assign({ color, gradientMap: rampa }, opciones || {})));
    return mats.get(k);
  }
  const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
  function pon(g, ge, mat, x, y, z, giro, escala, sinSombra) {
    const m = new T.Mesh(ge, mat); m.position.set(x || 0, y || 0, z || 0);
    if (giro) m.rotation.set(giro[0], giro[1], giro[2]);
    if (escala) m.scale.set(escala[0], escala[1], escala[2]);
    m.castShadow = !sinSombra && !mat.transparent; m.receiveShadow = !sinSombra; g.add(m); return m;
  }
  const yo = {
    rampa, material,
    grupo: () => new T.Group(),
    caja: (g, c, ancho, alto, fondo, x, y, z, giro, o) => pon(g, CAJA, material(c, o), x, y, z, giro, [ancho, alto, fondo]),
    bola: (g, c, rx, ry, rz, x, y, z, giro, o) => pon(g, BOLA, material(c, o), x, y, z, giro, [rx, ry, rz]),
    cilindro: (g, c, ra, rb, alto, x, y, z, giro, lados, o) => pon(g, geo(`c${ra}_${rb}_${alto}_${lados || 10}`, () => new T.CylinderGeometry(ra, rb, alto, lados || 10)), material(c, o), x, y, z, giro),
    cono: (g, c, radio, alto, x, y, z, giro, lados, o) => pon(g, geo(`k${radio}_${alto}_${lados || 8}`, () => new T.ConeGeometry(radio, alto, lados || 8)), material(c, o), x, y, z, giro),
    // un palo entre dos puntos (patas, antenas, cables)
    palo(g, c, grosor, ax, ay, az, bx, by, bz, o) {
      g.updateWorldMatrix(true, false); a.set(ax, ay, az); b.set(bx, by, bz);
      const m = pon(g, CAJA, material(c, o), (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, null, [grosor, grosor, a.distanceTo(b)]);
      m.lookAt(g.localToWorld(b.clone())); return m;
    },
    // patas de bicho a los dos lados: zs, dónde nace cada par
    patas(g, c, grosor, ancho, y, zs, largo, rodilla) {
      for (const z of zs) for (const s of [-1, 1]) {
        yo.palo(g, c, grosor, s * ancho, y, z, s * (ancho + largo * .5), rodilla, z * 1.5);
        yo.palo(g, c, grosor, s * (ancho + largo * .5), rodilla, z * 1.5, s * (ancho + largo), 0, z * 2.1);
      }
    },
    // un aro plano en el suelo, con filo claro para que contraste con la moqueta
    aro(g, color, radio, x, z) {
      const grupo = new T.Group(), plano = (ri, re, c, op) => {
        const m = new T.Mesh(geo(`a${ri}_${re}`, () => new T.RingGeometry(ri, re, 20)), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; grupo.add(m); return m;
      };
      plano(radio * .8, radio, color, .95); plano(radio, radio * 1.12, 0xfff7d1, .9);
      grupo.position.set(x || 0, .04, z || 0); g.add(grupo); return grupo;
    },
    // un disco plano en el suelo (sombras de aviso, charcos)
    disco(g, color, radio, x, z, opacidad) {
      const m = new T.Mesh(geo('d' + radio, () => new T.CircleGeometry(radio, 24)), new T.MeshBasicMaterial({ color, transparent: true, opacity: opacidad === undefined ? .5 : opacidad, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x || 0, .03, z || 0); g.add(m); return m;
    },
    // un halo de luz suave alrededor de algo que brilla
    halo(g, color, radio, x, y, z) {
      return pon(g, BOLA, new T.MeshBasicMaterial({ color, transparent: true, opacity: .16, depthWrite: false, blending: T.AdditiveBlending }), x, y, z, null, [radio, radio, radio], true);
    },
    // una textura pixelada pintada por código: pinta(ctx, ancho, alto)
    textura(ancho, alto, pinta) {
      const c = document.createElement('canvas'); c.width = ancho; c.height = alto; pinta(c.getContext('2d'), ancho, alto);
      const t = new T.CanvasTexture(c); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
    },
    // un plano del suelo con una textura que se repite
    suelo(g, textura, ancho, fondo, x, z, y, repite) {
      const tx = textura.clone(); tx.needsUpdate = true; tx.repeat.set(ancho / repite, fondo / repite);
      const m = new T.Mesh(new T.PlaneGeometry(ancho, fondo), new T.MeshToonMaterial({ map: tx, gradientMap: rampa }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y || 0, z); m.receiveShadow = true; g.add(m); return m;
    },
  };
  return yo;
})();
// Cada modelo es una función que devuelve un THREE.Group nuevo, con el suelo en y = 0 y mirando a +z. Si se mueve, lleva
// grupo.userData.anima(t, datos): t en segundos; datos, lo que haga falta (andando, golpeado…)
TN.modelos = {};

;
// Tiny Fans · adaptador · MODELOS · BECARIO: el becario encogido (un robotito claro) con su mochila naranja y la grapadora en la mano
// derecha (que no cambia de mano al girar: el muñeco gira entero). anima(t, { andando, golpe }) mueve los pies y lo hace botar.
'use strict';
TN.modelos.becario = () => {
  const P = TN.piezas3d, K = AJUSTES.modelos.color, g = P.grupo(), c = P.grupo(), pies = [];
  pies.push(P.caja(g, 0x4a5670, .2, .12, .3, -.17, .06, .04), P.caja(g, 0x4a5670, .2, .12, .3, .17, .06, .04));
  g.add(c);
  P.caja(c, K.robot, .72, .66, .56, 0, .47, 0);
  P.caja(c, 0xd7dee9, .5, .07, .05, 0, .76, .27);
  P.caja(c, 0x1b4fc4, .56, .34, .06, 0, .55, .27);
  P.caja(c, 0xe8f1ff, .14, .045, .03, -.13, .6, .305, [0, 0, -.14]); P.caja(c, 0xe8f1ff, .14, .045, .03, .13, .6, .305, [0, 0, .14]);
  P.caja(c, 0xe8f1ff, .1, .03, .03, 0, .47, .305);
  P.palo(c, K.rojo, .035, -.2, .37, .29, 0, .2, .3); P.palo(c, K.rojo, .035, .2, .37, .29, 0, .2, .3);
  P.caja(c, 0xffffff, .2, .15, .03, 0, .19, .3); P.caja(c, 0x2e8bff, .16, .04, .035, 0, .22, .3);
  P.cilindro(c, 0x3a4252, .02, .02, .2, 0, .9, 0); P.bola(c, K.rojo, .07, .07, .07, 0, 1.03, 0, null, { emissive: 0x661010 });
  P.bola(c, K.robot, .11, .11, .11, -.44, .4, .05); P.bola(c, K.robot, .11, .11, .11, .44, .4, .05);
  // la mochila de expedición
  P.caja(c, K.naranja, .5, .46, .24, 0, .5, -.4); P.caja(c, 0xc96a10, .52, .14, .26, 0, .7, -.4); P.caja(c, K.oro, .12, .1, .03, 0, .62, -.535);
  P.cilindro(c, K.verde, .08, .08, .5, 0, .84, -.4, [0, 0, Math.PI / 2]);
  // la grapadora, en la mano derecha
  const arma = P.grupo(); c.add(arma);
  P.caja(arma, K.tinta, .12, .05, .5, .5, .34, .3); P.caja(arma, K.rojo, .13, .1, .48, .5, .45, .3, [-.14, 0, 0]); P.caja(arma, K.metal, .1, .04, .08, .5, .39, .56);
  g.scale.setScalar(AJUSTES.modelos.escalaBecario);
  P.aro(g, AJUSTES.modelos.aro.becario, .62, 0, 0);
  g.userData.anima = (t, d = {}) => {
    const paso = d.andando ? Math.sin(t * 14) : 0;
    pies[0].position.z = .04 + paso * .12; pies[1].position.z = .04 - paso * .12;
    c.position.y = d.andando ? Math.abs(Math.sin(t * 14)) * .06 : Math.sin(t * 2.4) * .015;
    c.rotation.z = paso * .05;
    arma.position.z = d.dispara ? -.08 : 0;
  };
  return g;
};

;
// Tiny Fans · adaptador · MODELOS · BICHOS: hormiga, araña y cucaracha hechas con bolas y palos, cada una con su aro rojo de peligro, y
// la tela de araña en el suelo. anima(t, { golpe }) las hace corretear y encogerse al recibir una grapa.
'use strict';
(() => {
  const P = TN.piezas3d, K = AJUSTES.modelos.color, ROJO = AJUSTES.modelos.aro.peligro;
  const ojos = (g, sep, y, z, r) => { for (const s of [-1, 1]) { P.bola(g, 0xffffff, r, r, r, s * sep, y, z); P.bola(g, K.tinta, r * .55, r * .55, r * .55, s * sep, y, z + r * .8); } };
  // envuelve un cuerpo en un grupo con su aro y su animación de correteo
  function bicho(cuerpo, escala, radioAro, ritmo) {
    const g = P.grupo(); cuerpo.scale.setScalar(escala); g.add(cuerpo); P.aro(g, ROJO, radioAro, 0, 0);
    g.userData.anima = (t, d = {}) => {
      cuerpo.position.y = Math.abs(Math.sin(t * ritmo)) * .05 * escala;
      cuerpo.rotation.z = Math.sin(t * ritmo) * .06;
      const k = d.golpe ? .82 : 1; cuerpo.scale.set(escala * (2 - k), escala * k, escala * (2 - k));
    };
    return g;
  }
  TN.modelos.hormiga = () => {
    const g = P.grupo(), c = 0x8a3324;
    P.bola(g, c, .2, .17, .24, 0, .24, -.32); P.bola(g, c, .13, .12, .18, 0, .22, 0); P.bola(g, 0x9c3d2a, .15, .14, .15, 0, .27, .26);
    ojos(g, .08, .33, .36, .045);
    for (const s of [-1, 1]) P.palo(g, c, .02, s * .06, .38, .3, s * .17, .54, .46);
    P.patas(g, c, .03, .1, .2, [-.08, .01, .1], .3, .3);
    return bicho(g, 1.5, .55, 18);
  };
  TN.modelos.arana = () => {
    const g = P.grupo(), c = 0x4a3426;
    P.bola(g, c, .34, .3, .38, 0, .42, -.32); P.bola(g, 0x5c4230, .22, .18, .24, 0, .36, .12); P.bola(g, K.naranja, .14, .03, .2, 0, .71, -.32);
    ojos(g, .08, .42, .33, .06);
    P.patas(g, c, .05, .16, .34, [-.16, -.04, .1, .22], .62, .78);
    return bicho(g, 1.5, .95, 11);
  };
  TN.modelos.cucaracha = () => {
    const g = P.grupo(), c = 0x6b3a1a;
    P.bola(g, c, .36, .2, .58, 0, .3, -.1); P.bola(g, 0x8a4e22, .3, .12, .5, 0, .42, -.14); P.bola(g, 0x3a2414, .22, .16, .2, 0, .3, .5);
    ojos(g, .1, .36, .64, .05);
    for (const s of [-1, 1]) P.palo(g, K.tinta, .02, s * .08, .4, .62, s * .34, .62, 1.2);
    P.patas(g, K.tinta, .045, .28, .26, [-.3, -.02, .26], .5, .46);
    return bicho(g, 1.7, 1.15, 14);
  };
  // la tela pegajosa en el suelo
  TN.modelos.tela = radio => {
    const g = P.grupo();
    P.disco(g, 0xffffff, radio, 0, 0, .28);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; P.palo(g, 0xffffff, .05, 0, .05, 0, Math.cos(a) * radio, .05, Math.sin(a) * radio); }
    return g;
  };
  TN.modelos.bicho = clase => (TN.modelos[clase] || TN.modelos.hormiga)();
})();

;
// Tiny Fans · adaptador · MODELOS · GIGANTE: el zapato enorme que cae del cielo y su disco de aviso en el suelo (liso a propósito: no
// delata el margen de gracia). zapato() mide unas 9 unidades de largo y se apoya en y = 0.
'use strict';
TN.modelos.zapato = () => {
  const P = TN.piezas3d, g = P.grupo();
  P.caja(g, 0x2b2118, 4.6, .7, 9.4, 0, .35, 0);                 // la suela
  P.caja(g, 0x7a4a26, 4.2, 2.2, 5.4, 0, 1.8, -1.9);             // el talón
  P.caja(g, 0x8a5630, 4.2, 1.4, 3.8, 0, 1.4, 2.6);              // la puntera
  P.bola(g, 0x8a5630, 2.1, 1.1, 1.6, 0, 1.3, 4.2);
  P.caja(g, 0x3a4a7a, 3.4, 5, 3.4, 0, 5.2, -2.4);               // el pantalón
  for (let i = 0; i < 3; i++) P.caja(g, 0xfff7d1, 2.6, .12, .3, 0, 2.2, 1.2 + i * .8);   // los cordones
  return g;
};
// el disco de sombra que avisa de dónde va a pisar
TN.modelos.sombraGigante = radio => {
  const P = TN.piezas3d, g = P.grupo();
  g.userData.disco = P.disco(g, 0x2b2118, radio, 0, 0, .35);
  return g;
};

;
// Tiny Fans · adaptador · MODELOS · OBJETOS: lo que se recoge (un montón de cada material, siempre con su aro amarillo), la bolita de
// voltio, la mochila caída y la grapa que vuela. Los montones flotan y giran un poco para que se vean (anima).
'use strict';
(() => {
  const P = TN.piezas3d, K = AJUSTES.modelos.color, ORO = AJUSTES.modelos.aro.recoge;
  const MONTON = {
    carton(g) { P.caja(g, K.carton, .9, .5, .7, 0, .25, 0, [0, .3, 0]); P.caja(g, 0x9c7340, .6, .4, .5, .2, .7, .1, [0, -.4, 0]); },
    grapas(g) { for (let i = 0; i < 4; i++) P.caja(g, K.metal, .7, .1, .12, 0, .1 + i * .12, (i % 2) * .16 - .08, [0, i * .5, 0]); },
    migas(g) { P.bola(g, 0xd9a55a, .4, .3, .36, 0, .3, 0); P.bola(g, 0xe8bf7a, .22, .2, .22, .34, .2, .2); P.bola(g, 0xc48f45, .18, .16, .18, -.3, .16, .24); },
    plastico(g) { P.cilindro(g, 0x4fb8e8, .34, .34, .16, 0, .1, 0, null, 12, { transparent: true, opacity: .85 }); P.cilindro(g, 0x2e8bff, .22, .3, .36, .1, .36, .05, [.3, 0, .2], 12); },
    pilas(g) { P.cilindro(g, 0x2e7d32, .2, .2, .8, 0, .22, 0, [0, 0, Math.PI / 2], 10); P.cilindro(g, K.oro, .21, .21, .2, .36, .22, 0, [0, 0, Math.PI / 2], 10); P.cilindro(g, K.metal, .08, .08, .1, .5, .22, 0, [0, 0, Math.PI / 2], 8); },
  };
  function flota(g, cuerpo) {
    g.userData.anima = t => { cuerpo.position.y = .12 + Math.sin(t * 3 + g.position.x) * .08; cuerpo.rotation.y = t * .8; };
    return g;
  }
  TN.modelos.material = nombre => {
    const g = P.grupo(), cuerpo = P.grupo(); g.add(cuerpo);
    (MONTON[nombre] || MONTON.carton)(cuerpo);
    cuerpo.scale.setScalar(1.25);
    P.aro(g, ORO, .85, 0, 0); P.halo(g, 0xffd23f, .9, 0, .45, 0);
    return flota(g, cuerpo);
  };
  TN.modelos.voltio = () => {
    const g = P.grupo(), cuerpo = P.grupo(); g.add(cuerpo);
    P.bola(cuerpo, 0x7cf0ff, .2, .2, .2, 0, .3, 0, null, { emissive: 0x2aa8c8 }); P.halo(g, 0x7cf0ff, .42, 0, .4, 0);
    return flota(g, cuerpo);
  };
  TN.modelos.mochilaCaida = () => {
    const g = P.grupo(), cuerpo = P.grupo(); g.add(cuerpo);
    P.caja(cuerpo, K.naranja, .9, .8, .5, 0, .4, 0, [0, 0, .5]); P.caja(cuerpo, 0xc96a10, .92, .24, .52, .18, .68, 0, [0, 0, .5]); P.caja(cuerpo, K.oro, .2, .18, .06, 0, .46, .27, [0, 0, .5]);
    P.aro(g, AJUSTES.modelos.aro.peligro, 1.1, 0, 0); P.halo(g, 0xff5a3c, 1.2, 0, .5, 0);
    return flota(g, cuerpo);
  };
  // la grapa que sale de la grapadora
  TN.modelos.grapa = () => { const g = P.grupo(); P.caja(g, 0xf4f8fb, .1, .1, .46, 0, 0, 0, null, { emissive: 0x8fa3b3 }); return g; };
})();

;
// Tiny Fans · adaptador · MODELOS · PARADA: el suelo de la parada de la máquina de café (moqueta azul con su rodapié), las franjas de sol
// de la persiana, el río de café, los puentes y los muebles de reglas.mapa.muebles. Un mueble de un tipo sin modelo propio se pinta como
// una caja o un cilindro de su tamaño. Todo es fijo: se monta una vez por expedición.
'use strict';
(() => {
  const P = TN.piezas3d, T = THREE;
  let semilla = 7;
  const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  function ruido(x, w, h, base, cols, n) { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = cols[(rnd() * cols.length) | 0]; x.fillRect((rnd() * w) | 0, (rnd() * h) | 0, 1, 1); } }
  let TX = null;
  const texturas = () => TX || (TX = {
    moqueta: P.textura(16, 16, (x, w, h) => { ruido(x, w, h, '#5f86b0', ['#5b82ac', '#638ab4'], 60); x.fillStyle = '#58809f'; x.fillRect(0, 0, w, 1); x.fillRect(0, 0, 1, h); }),
    baldosa: P.textura(16, 16, (x, w, h) => { ruido(x, w, h, '#f3e3c2', ['#f0dfbc'], 20); x.fillStyle = '#d9c39a'; x.fillRect(0, 0, w, 1); x.fillRect(0, 0, 1, h); }),
    cafe: P.textura(16, 32, (x, w, h) => { x.fillStyle = '#6b3f1f'; x.fillRect(0, 0, w, h); x.fillStyle = '#8a5a30'; for (let i = 0; i < 5; i++) x.fillRect((rnd() * w) | 0, (rnd() * h) | 0, 2, 5); x.fillStyle = '#e8cfa0'; for (let i = 0; i < 3; i++) x.fillRect((rnd() * w) | 0, (rnd() * h) | 0, 1, 3); }),
  });
  // cada tipo de mueble: su color y, si lo tiene, su dibujo propio (a = alto del mueble). Lo que no esté aquí sale como caja de cartón
  const TIPOS = {
    'maquina-cafe': { color: 0xc8443a, extra(g, m, a) { const f = m.fondo / 2; P.caja(g, 0x2b2118, m.ancho * .78, a * .25, 1.6, 0, a * .2, f - .6); P.caja(g, 0x2e7d32, m.ancho * .36, a * .06, .2, -2, a * .68, f + .06, null, { emissive: 0x1d6a22 }); P.caja(g, 0x2b2118, m.ancho + .6, 1.4, m.fondo + .6, 0, a + .7, 0); P.halo(g, 0x9bd67a, 2, -2, a * .68, f + .5); for (const [c, x] of [[0xf5b800, 3.2], [0x7cc4f2, 4.8], [0xffffff, 6.4]]) P.caja(g, c, 1.1, 1.1, .3, x, a * .68, f + .1, null, { emissive: c }); } },
    'bandeja-goteo': { color: 0x9aa7b2 }, cajonera: { color: 0xb98a52, extra(g, m, a) { for (let i = 0; i < 3; i++) { P.caja(g, 0x9c7340, m.ancho * .9, a * .26, .3, 0, a * (.18 + i * .31), m.fondo / 2 + .1); P.caja(g, 0xf5b800, 3, .6, .5, 0, a * (.18 + i * .31), m.fondo / 2 + .4); } } },
    'lateral-cajon': { color: 0x9c7340 }, papelera: { color: 0x58a05c, extra(g, m, a) { for (let i = -2; i <= 2; i++) P.caja(g, 0x3f7f45, .5, a * .8, .2, i * m.ancho / 5, a / 2, m.fondo / 2 + .08); P.bola(g, 0xfff7d1, 2.2, 1.6, 2, 1, a + .6, 0); } },
    taza: { color: 0xfff7d1, extra(g, m, a) { P.cilindro(g, 0x6b3f1f, m.radio * .86, m.radio * .86, .2, 0, a + .02, 0, null, 16); P.caja(g, 0xe2452f, m.radio * 2.02, a * .25, .3, 0, a * .5, m.radio * .96); } },
    maceta: { color: 0xc4643a, extra(g, m, a) { const r = m.radio; for (let i = 0; i < 6; i++) { const b = i * 1.05; P.bola(g, i % 2 ? 0x5a9a3c : 0x6fb04a, r * .5, r * 1.2, r * .2, Math.cos(b) * r * .5, a + r * .9, Math.sin(b) * r * .5, [0, -b, .5]); } P.cilindro(g, 0x4a3020, r * .9, r * .9, .3, 0, a, 0, null, 14); } },
    'pata-mesa': { color: 0xd8b06a }, lapiz: { color: 0xf5b800, extra(g, m, a) { P.caja(g, 0xf2a0a0, m.ancho, a, 2, 0, a / 2, -m.fondo / 2 + 1); P.caja(g, 0x2b2118, m.ancho * .6, a * .6, 1.4, 0, a / 2, m.fondo / 2 + .5); } },
    'taco-notas': { color: 0xffe98a }, terrones: { color: 0xfbf7ef, extra(g, m, a) { P.caja(g, 0xffffff, m.ancho * .5, a * .8, m.fondo * .5, .6, a * 1.4, -.4, [0, .5, 0]); } },
    'pila-gigante': { color: 0x2e7d32, extra(g, m, a) { P.caja(g, 0xf5b800, m.ancho * .22, a + .04, m.fondo + .04, m.ancho * .39, a / 2, 0); P.caja(g, 0xb9c9d6, .6, a * .5, m.fondo * .4, m.ancho / 2 + .3, a / 2, 0); } },
    'chincheta-guirnalda': { color: 0xb9c9d6, extra(g, m, a) { P.cilindro(g, 0xe2452f, 1, 1, .5, 0, a, 0, null, 12); P.cilindro(g, 0xe2452f, .5, .6, .9, 0, a + .6, 0, null, 10); P.halo(g, 0xffc46b, 1.4, 0, a + .4, 0); } },
  };
  TN.modelos.mueble = m => {
    const g = P.grupo(), t = TIPOS[m.tipo] || { color: 0xc9a063 }, alto = Math.min(m.alto || 4, 60);   // lo muy alto (la pata de la mesa) se corta: la cámara no lo ve entero
    if (m.forma === 'circulo') P.cilindro(g, t.color, m.radio, m.radio * .92, alto, 0, alto / 2, 0, null, 16);
    else P.caja(g, t.color, m.ancho, alto, m.fondo, 0, alto / 2, 0);
    if (t.extra) t.extra(g, m, alto);
    g.position.set(m.x, 0, m.z); g.rotation.y = m.giro || 0;
    return g;
  };
  // el río: una cinta por los puntos [[x, z]…] con el café corriendo; y sus puentes (reglas sobre gomas)
  function rio(g, r) {
    const tx = texturas().cafe.clone(); tx.needsUpdate = true;
    const mat = new T.MeshToonMaterial({ map: tx, gradientMap: P.rampa, side: T.DoubleSide }), pos = [], uv = [], idx = [];
    const curva = new T.CatmullRomCurve3(r.puntos.map(p => new T.Vector3(p[0], .06, p[1]))), N = Math.max(20, r.puntos.length * 14);
    let dist = 0, prev = null;
    for (let i = 0; i <= N; i++) {
      const p = curva.getPoint(i / N), tg = curva.getTangent(i / N), nx = -tg.z, nz = tg.x, w = r.ancho / 2;
      if (prev) dist += p.distanceTo(prev); prev = p;
      pos.push(p.x + nx * w, .06, p.z + nz * w, p.x - nx * w, .06, p.z - nz * w); uv.push(0, dist / 2, 1, dist / 2);
      if (i) { const a = 2 * (i - 1); idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
    const m = new T.Mesh(ge, mat); m.receiveShadow = true; g.add(m);
    return dt => { tx.offset.y -= dt * .35; };
  }
  // un puente: una regla sobre dos gomas, cruzada sobre el río (se orienta con el tramo de río más cercano)
  function puente(g, p, rio) {
    let giro = 0, mejor = Infinity;
    for (let i = 1; i < rio.puntos.length; i++) { const [ax, az] = rio.puntos[i - 1], [bx, bz] = rio.puntos[i], d = Math.hypot((ax + bx) / 2 - p.x, (az + bz) / 2 - p.z); if (d < mejor) { mejor = d; giro = Math.atan2(bx - ax, bz - az) + Math.PI / 2; } }
    const pu = P.grupo(), largo = rio.ancho + 3.4, ancho = p.radio * 1.3; pu.position.set(p.x, 0, p.z); pu.rotation.y = giro;
    for (const s of [-1, 1]) P.caja(pu, 0xf2a0a0, ancho, .42, 1, 0, .21, s * (largo / 2 - .5));
    P.caja(pu, 0xf2d06b, ancho, .14, largo, 0, .49, 0);
    for (let i = 0; i < largo - 1; i += 1) P.caja(pu, 0x2b2118, i % 4 ? .4 : .8, .02, .08, -ancho / 2 + .5, .57, -largo / 2 + i + .5);
    g.add(pu);
  }
  // cosas pequeñas y bajas tiradas por toda la moqueta (no estorban ni tapan): notas, clips, lápices, gomas, monedas, migas y manchas
  const COSAS = [
    (g, x, z, a) => P.caja(g, [0xffe98a, 0x9bd67a, 0xff8a1f, 0x7cc4f2, 0xf2a0a0][Math.floor(a * 7) % 5], 1.3, .05, 1.3, x, .03, z, [0, a, 0]),
    (g, x, z, a) => { const c = Math.cos(a), s = Math.sin(a); P.palo(g, 0xb9c9d6, .07, x - c * .5, .05, z - s * .5, x + c * .5, .05, z + s * .5); P.palo(g, 0xb9c9d6, .07, x + c * .5, .05, z + s * .5, x + c * .3 - s * .2, .05, z + s * .3 + c * .2); },
    (g, x, z, a) => { const l = P.grupo(); l.position.set(x, .14, z); l.rotation.y = a; P.caja(l, 0xf5b800, .26, .26, 2.6, 0, 0, 0); P.caja(l, 0xf2a0a0, .27, .27, .3, 0, 0, -1.4); P.cono(l, 0xe8cfa0, .15, .4, 0, 0, 1.5, [Math.PI / 2, 0, 0]); g.add(l); },
    (g, x, z, a) => P.caja(g, 0xf2a0a0, .9, .32, .5, x, .16, z, [0, a, 0]),
    (g, x, z) => P.cilindro(g, 0xf2c94c, .5, .5, .07, x, .04, z, null, 12),
    (g, x, z, a) => { for (let i = 0; i < 3; i++) P.bola(g, 0xd9a55a, .13, .1, .13, x + Math.cos(a + i * 2) * .3, .08, z + Math.sin(a + i * 2) * .3); },
    (g, x, z) => P.disco(g, 0x6b3f1f, 1.1, x, z, .28),
    (g, x, z, a) => { P.cilindro(g, [0xe2452f, 0x2f8fd8, 0x4fae3c][Math.floor(a * 5) % 3], .26, .26, .08, x, .04, z, null, 10); P.cono(g, 0xb9c9d6, .06, .3, x, .2, z); },
  ];
  function decora(g, mapa) {
    semilla = 99; const l = mapa.limite - 2;
    for (let i = 0; i < 230; i++) {
      const x = (rnd() * 2 - 1) * l, z = (rnd() * 2 - 1) * l, a = rnd() * 6.28, cual = (rnd() * COSAS.length) | 0;
      if (Math.hypot(x - mapa.nido.x, z - mapa.nido.z) < mapa.nido.radio + 1.5 || TN.mapa.choca(AJUSTES, x, z, 1.4) || TN.mapa.enRio(AJUSTES, x, z)) continue;
      COSAS[cual](g, x, z, a);
    }
  }
  // un suelo de moqueta suelto (lo que se ve alrededor del nido por dentro y del nido abandonado)
  TN.modelos.moqueta = (lado, y) => { const g = P.grupo(); P.suelo(g, texturas().moqueta, lado, lado, 0, 0, y || 0, 3); return g; };
  // toda la parada con los datos del mapa. Devuelve el grupo; grupo.userData.anima(t, dt) mueve el café
  TN.modelos.parada = mapa => {
    const g = P.grupo(), L = mapa.lado, H = L / 2, tx = texturas(), vivos = [];
    P.suelo(g, tx.moqueta, L + 60, L + 60, 0, 0, 0, 3);
    for (const z of mapa.baldosas || []) P.suelo(g, tx.baldosa, z.ancho, z.fondo, z.x, z.z, .04, 2);
    // el rodapié por los cuatro lados; detrás (lejos de la cámara), pared alta
    for (const [x, z, w, d, alto] of [[0, -H - 1, L + 4, 2, 26], [-H - 1, 0, 2, L + 4, 26], [0, H + 1, L + 4, 2, 1.2], [H + 1, 0, 2, L + 4, 1.2]]) P.caja(g, alto > 2 ? 0xe9dcc0 : 0xb9a988, w, alto, d, x, alto / 2, z);
    if (mapa.rio) vivos.push(rio(g, mapa.rio));
    for (const p of mapa.puentes || []) puente(g, p, mapa.rio);
    for (const t of mapa.telas || []) { const tela = TN.modelos.tela(t.radio); tela.position.set(t.x, 0, t.z); g.add(tela); }
    for (const s of mapa.sitios || []) P.aro(g, 0xffd23f, s.radio, s.x, s.z);
    g.userData.muebles = mapa.muebles.map(m => { const grupo = TN.modelos.mueble(m); g.add(grupo); return { grupo, m }; });
    // decorado que no estorba, a la vista del nido: un camino de notas adhesivas hacia fuera y clips sueltos
    const notas = [0xffe98a, 0x9bd67a, 0xff8a1f, 0x7cc4f2];
    for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 7 + (i % 5) * 3.2; P.caja(g, notas[i % 4], 1.25, .05, 1.25, mapa.nido.x + Math.cos(a) * d, .03, mapa.nido.z + Math.sin(a) * d, [0, a, 0]); }
    for (let i = 0; i < 8; i++) { const a = i * 1.7 + .6, d = 10 + (i % 3) * 5; P.palo(g, 0x7cc4f2, .08, mapa.nido.x + Math.cos(a) * d, .06, mapa.nido.z + Math.sin(a) * d, mapa.nido.x + Math.cos(a) * d + .9, .06, mapa.nido.z + Math.sin(a) * d + .5); }
    decora(g, mapa);
    // las franjas de sol de la persiana, repetidas por toda la moqueta
    const franja = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .08, depthWrite: false, blending: T.AdditiveBlending });
    for (let i = -8; i <= 8; i++) { const f = new T.Mesh(new T.PlaneGeometry(L * 1.6, 1.3), franja); f.rotation.set(-Math.PI / 2, 0, .62); f.position.set(i * 1.2, .09, i * 7.5); g.add(f); }
    g.userData.anima = (t, dt) => { for (const f of vivos) f(dt); };
    return g;
  };
})();

;
// Tiny Fans · adaptador · MODELOS · NIDO: el robot aspirador con la casita de cartón encima (el nido visto desde fuera, con el felpudo
// de entrada), el suelo del nido por dentro y cada pieza que se construye o que hay en un asalto (paredes, puerta, chinchetas, almacén
// y trampas). Las piezas van centradas en su casilla, que mide 1 unidad.
'use strict';
(() => {
  const P = TN.piezas3d, K = AJUSTES.modelos.color;
  TN.modelos.aspirador = () => {
    const g = P.grupo(), y0 = 1.18;
    P.cilindro(g, 0xf2efe6, 5.2, 5.2, 1, 0, .65, 0, null, 24); P.cilindro(g, K.tinta, 5.3, 5.3, .3, 0, .4, 0, null, 24); P.cilindro(g, 0xbfcbd8, 4.4, 4.4, .06, 0, 1.17, 0, null, 24);
    P.cilindro(g, K.verde, .5, .5, .1, 0, 1.2, -4.3, null, 10, { emissive: 0x1d6a22 });
    // la casita: paredes de cartón, tejado de notas adhesivas y ventanas con luz
    P.caja(g, K.carton, 4.6, .14, 4.6, 0, y0, 0);
    P.caja(g, K.carton, 3.2, 2.1, 2.4, -.2, y0 + 1.1, -.4);
    for (const s of [-1, 1]) P.caja(g, K.nota, 3.6, .08, 1.75, -.2, y0 + 2.55, -.4 + s * .62, [s * .62, 0, 0]);
    P.caja(g, 0x5b3418, .8, 1.25, .06, .25, y0 + .66, .82); P.bola(g, K.oro, .07, .07, .04, .5, y0 + .66, .86);
    for (const x of [-1.15, -.45]) { P.caja(g, 0xffd27a, .48, .48, .05, x, y0 + 1.35, .82, null, { emissive: 0xffa53d }); P.halo(g, 0xffb45c, .5, x, y0 + 1.35, 1.05); }
    P.cilindro(g, K.rojo, .32, .32, .5, .7, y0 + 2.75, -.9, null, 12);
    P.palo(g, 0xd8b06a, .05, 1.8, y0, 1.6, 1.8, y0 + 2.4, 1.6); P.caja(g, K.naranja, .7, .42, .04, 2.15, y0 + 2.15, 1.6);
    for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55; P.palo(g, 0xe9c98a, .07, a, y0, 2.2, a, y0 + .5, 2.2); }
    // el felpudo naranja delante: ahí se entra al nido
    P.caja(g, K.naranja, 3.2, .08, 2, 0, .05, 6.4); P.caja(g, 0xfff7d1, 2.4, .09, .3, 0, .06, 6.4);
    return g;
  };
  TN.modelos.sueloNido = (columnas, filas) => {
    const g = P.grupo();
    for (let c = 0; c < columnas; c++) for (let f = 0; f < filas; f++) P.caja(g, (c + f) % 2 ? 0xd9b77c : 0xcfa968, .98, .1, .98, c + .5, -.05, f + .5);
    P.caja(g, 0x9c7340, columnas + .6, .5, filas + .6, columnas / 2, -.36, filas / 2);
    return g;
  };
  const PIEZAS = {
    'pared-carton': g => { P.caja(g, 0xa9763a, .96, 1.1, .96, 0, .55, 0); P.caja(g, 0x8a5c28, .98, .14, .98, 0, 1.12, 0); },
    'pared-plastico': g => { P.caja(g, 0x4fb8e8, .96, 1.2, .96, 0, .6, 0); P.caja(g, 0x2e8bff, .98, .12, .98, 0, 1.2, 0); },
    puerta: g => { P.caja(g, 0x5b3418, .9, 1, .24, 0, .5, 0); P.bola(g, K.oro, .07, .07, .07, .26, .5, .14); },
    chinchetas: g => { for (const [x, z] of [[-.25, -.25], [.25, -.2], [0, .22], [-.28, .2], [.3, .28]]) { P.cono(g, K.metal, .07, .34, x, .2, z); P.cilindro(g, K.rojo, .12, .12, .05, x, .03, z); } },
    almacen: g => { P.caja(g, K.azul, .84, .56, .64, 0, .28, 0); P.caja(g, K.oro, .5, .28, .03, 0, .3, .33); P.halo(g, 0xffd23f, .7, 0, .5, 0); },
    ratonera: g => { P.caja(g, 0xd8b06a, .86, .08, .6, 0, .04, 0); P.palo(g, K.metal, .05, -.3, .1, -.2, .3, .1, -.2); P.caja(g, K.oro, .16, .1, .16, 0, .12, .12); },
    pegamento: g => { P.disco(g, 0xfff0a0, .44, 0, 0, .8); P.bola(g, 0xfff7d1, .2, .06, .16, .1, .05, -.08); },
    ventilador: g => { P.cilindro(g, 0x3a4252, .34, .4, .2, 0, .1, 0, null, 12); const a = P.grupo(); g.add(a); a.position.y = .3; for (let i = 0; i < 3; i++) P.caja(a, 0x7cc4f2, .7, .04, .16, 0, 0, 0, [0, i * 2.09, 0]); g.userData.anima = t => { a.rotation.y = t * 9; }; },
  };
  TN.modelos.pieza = nombre => { const g = P.grupo(); (PIEZAS[nombre] || PIEZAS['pared-carton'])(g); return g; };
})();

;
// Tiny Fans · adaptador · EFECTOS: lo que se ve un instante y se va: la grapa que vuela, las chispas de un golpe, el humo de un bicho
// que cae, el zapato que baja y las chispas al recoger. Se apunta a los eventos mientras está montado en una escena.
'use strict';
TN.efectos = (() => {
  const P = TN.piezas3d;
  let escena = null, vivos = [], desapunta = null;
  // añade algo que vive `segundos`: mueve(k, objeto) con k de 0 a 1
  function vive(objeto, segundos, mueve) { escena.add(objeto); vivos.push({ objeto, segundos, t: 0, mueve }); }
  function chispas(x, z, color, cuantas, alto) {
    for (let i = 0; i < cuantas; i++) {
      const g = P.grupo(), a = Math.random() * 6.28, v = .8 + Math.random() * 1.6;
      P.caja(g, color, .14, .14, .14, 0, 0, 0, null, { emissive: color });
      vive(g, .35, k => { g.position.set(x + Math.cos(a) * v * k, alto + Math.sin(k * Math.PI) * .8, z + Math.sin(a) * v * k); g.scale.setScalar(1 - k * .7); });
    }
  }
  const HACE = {
    dispara(e) {
      const g = TN.modelos.grapa(), dx = e.ax - e.x, dz = e.az - e.z; g.rotation.y = Math.atan2(dx, dz);
      vive(g, AJUSTES.efectos.grapa.segundos, k => g.position.set(e.x + dx * k, .7, e.z + dz * k));
    },
    'golpe-bicho': e => chispas(e.x, e.z, 0xfff7d1, 3, .5),
    'muere-bicho': e => chispas(e.x, e.z, 0xff8a1f, 7, .4),
    recoge: e => chispas(e.x, e.z, 0xffd23f, 6, .5),
    'voltio-recoge': e => chispas(e.x, e.z, 0x7cf0ff, 2, .6),
    mordisco: e => chispas(e.x, e.z, 0xe2452f, 4, .8),
    'mochila-recuperada': e => chispas(e.x, e.z, 0xffd23f, 12, .6),
    rompe: e => chispas(e.x === undefined ? e.col + .5 : e.x, e.z === undefined ? e.fila + .5 : e.z, 0xc9a063, 9, .5),
    trampa: e => chispas(e.x, e.z, 0xe2452f, 8, .5),
    'gigante-pisa'(e) {
      const g = TN.modelos.zapato(); g.rotation.y = Math.random() * 6.28; g.scale.setScalar(e.radio / 4.6);
      vive(g, 1.1, k => g.position.set(e.x, k < .15 ? (1 - k / .15) * 30 : (k > .7 ? (k - .7) / .3 * 40 : 0), e.z));
      chispas(e.x, e.z, 0xfff7d1, 10, .3);
    },
  };
  return {
    monta(esc) {
      this.desmonta(); escena = esc;
      desapunta = TN.eventos.oye(Object.keys(HACE), e => { if (escena) HACE[e.tipo](e); });
    },
    pinta(dt) {
      for (const v of vivos) { v.t += dt; v.mueve(Math.min(1, v.t / v.segundos), v.objeto); }
      for (const v of vivos.filter(v => v.t >= v.segundos)) escena.remove(v.objeto);
      vivos = vivos.filter(v => v.t < v.segundos);
    },
    desmonta() { if (escena) for (const v of vivos) escena.remove(v.objeto); vivos = []; escena = null; if (desapunta) desapunta(); desapunta = null; },
  };
})();

;
// Tiny Fans · adaptador · BARRA DEL NIDO: los botones grandes de abajo en la pantalla del nido. «Expedición» es el naranja; «Asaltos»
// no existe hasta que se abre (nada en gris); con una mochila caída, el botón de salir avisa en rojo.
'use strict';
TN.hudBarra = (() => {
  let caja = null;
  return {
    // datos: { asaltoAbierto, mochilaCaida, construyendo }; alIr(id): 'expedicion' | 'asalto' | 'construir'
    monta(capa, datos, alIr) {
      this.desmonta();
      const boton = (id, texto, clase) => TN.crea('button', { type: 'button', className: 'tn-boton ' + clase, onclick: () => alIr(id) }, TN.iconos.nodo(id, 30), TN.crea('span', { textContent: tr(texto) }));
      caja = TN.crea('nav', { className: 'tn-barra-nido' },
        boton('construir', datos.construyendo ? 'Listo' : 'Construir', datos.construyendo ? 'tn-verde' : ''),
        boton('expedicion', datos.mochilaCaida ? '¡A por la mochila!' : 'Expedición', 'tn-principal' + (datos.mochilaCaida ? ' tn-rescate' : '')),
        ...(datos.asaltoAbierto ? [boton('asalto', 'Asaltos', 'tn-asalto')] : []));
      capa.append(caja);
    },
    desmonta() { if (caja) caja.remove(); caja = null; },
  };
})();

;
// Tiny Fans · adaptador · ELECCIÓN DE MEJORA: tres tarjetas grandes al llenar la barra de voltios. Solo aceptan un dedo que se haya
// levantado antes (el que lleva el joystick no elige sin querer) y esperan medio segundo antes de dejarse pulsar.
'use strict';
TN.hudMejoras = (() => {
  let caja = null;
  const DICE = { 'grapa-doble': 'Una grapa más por disparo', 'punta-afilada': 'Cada grapa hace más daño', 'cafe-cargado': 'Corres más deprisa', 'pila-repuesto': 'La batería dura más' };
  return {
    abre(oferta, niveles, alElegir) {
      this.cierra();
      const desde = performance.now() + 500;
      const tarjeta = id => TN.crea('button', { type: 'button', className: 'tn-mejora',
        onclick: () => { if (performance.now() >= desde) alElegir(id); } },
      TN.iconos.nodo(id, 54), TN.crea('b', { textContent: tr(TN.textos.mejoras[id] || id) }), TN.crea('small', { textContent: tr(DICE[id] || '') }),
      TN.crea('em', { textContent: tr('Nivel {n}', { n: (niveles[id] || 0) + 1 }) }));
      caja = TN.crea('div', { className: 'tn-ventana tn-mejoras' }, TN.crea('h2', { className: 'tn-titulo', textContent: tr('¡Mejora!') }), ...oferta.map(tarjeta));
      TN.capa().append(caja);
    },
    cierra() { if (caja) caja.remove(); caja = null; },
    get abierta() { return !!caja; },
  };
})();

;
// Tiny Fans · adaptador · RESUMEN de una salida: una sola pantalla con lo que traes (o lo que has perdido si caes), la meta que tienes
// a medias y el botón naranja para salir otra vez de un toque.
'use strict';
TN.hudResumen = (() => {
  let caja = null;
  const TITULO = { vuelve: '¡De vuelta en el nido!', cae: 'Sin batería', 'asalto-sale': '¡Asalto conseguido!', 'asalto-falla': 'El asalto ha fallado' };
  const linea = (material, cantidad) => TN.crea('li', {}, TN.iconos.nodo(material, 34), TN.crea('b', { textContent: '+' + cantidad }), TN.crea('span', { textContent: tr(TN.textos.materiales[material] || material) }));
  return {
    // datos: { motivo, botin: { material: cantidad }, unidades, segundos, meta: { texto, tiene, pide } | null, rescate: bool }; acciones: { otra(), nido() }
    abre(d, acciones) {
      this.cierra(); TN.guia.limpia();
      const cae = d.motivo === 'cae' || d.motivo === 'asalto-falla', botin = Object.entries(d.botin || {}).filter(([, c]) => c > 0);
      const cuerpo = cae
        ? TN.crea('p', { className: 'tn-aviso', textContent: d.aviso || tr(d.unidades ? 'Tu mochila se ha quedado en el suelo. Tienes 4 horas para ir a por ella.' : 'Te has quedado sin batería. No llevabas nada: no pierdes nada.') })
        : (botin.length ? TN.crea('ul', { className: 'tn-botin' }, ...botin.map(([m, c]) => linea(m, c))) : TN.crea('p', { className: 'tn-aviso', textContent: tr('Has vuelto con la mochila vacía.') }));
      const meta = d.meta ? TN.crea('div', { className: 'tn-meta' }, TN.crea('span', { textContent: d.meta.texto }), TN.crea('span', { className: 'tn-barra' }, TN.crea('i', { style: `width:${Math.min(100, d.meta.tiene / d.meta.pide * 100)}%` })), TN.crea('b', { textContent: d.meta.tiene + '/' + d.meta.pide })) : '';
      caja = TN.crea('div', { className: 'tn-ventana tn-resumen' + (cae ? ' tn-cae' : '') },
        TN.crea('h2', { className: 'tn-titulo', textContent: tr(TITULO[d.motivo] || '') }), cuerpo, meta,
        ...(d.construir
          ? [TN.crea('button', { type: 'button', className: 'tn-boton tn-verde tn-grande', textContent: tr('¡A construir!'), onclick: acciones.nido }),
            TN.crea('button', { type: 'button', className: 'tn-boton tn-principal', textContent: tr('Otra salida'), onclick: acciones.otra })]
          : [TN.crea('button', { type: 'button', className: 'tn-boton tn-principal tn-grande', textContent: tr(d.motivo === 'cae' && d.unidades ? 'Ir a por ella' : 'Otra salida'), onclick: acciones.otra }),
            TN.crea('button', { type: 'button', className: 'tn-boton', textContent: tr('Al nido'), onclick: acciones.nido })]));
      TN.capa().append(caja);
    },
    cierra() { if (caja) caja.remove(); caja = null; },
    get abierto() { return !!caja; },
  };
})();

;
// Tiny Fans · adaptador · MARCADORES de la expedición y del asalto: batería y mochila arriba, la barra de voltios, el botón de la pila a
// la derecha, la flecha naranja al nido, la roja a la mochila caída, el borde rojo de batería baja y la cuenta atrás del asalto. El
// tercio de abajo queda libre para el pulgar. Lee datos sencillos que le prepara la pantalla; no toca el dominio.
'use strict';
TN.hud = (() => {
  let caja = null, n = {}, flechas = [];
  const pct = (a, b) => Math.max(0, Math.min(100, b ? a / b * 100 : 0)).toFixed(0) + '%';
  function flecha(clase) { const f = TN.crea('div', { className: 'tn-flecha tn-flecha-' + clase }); f.innerHTML = TN.iconos.svg('flecha', 40); caja.append(f); return f; }
  // coloca una flecha en el borde, apuntando a un punto que queda fuera de la vista
  function apunta(f, p, w, h, marca) {
    const m = AJUSTES.interfaz.flechaMargen, dx = p.x - w / 2, dy = p.y - h / 2;
    const dentro = p.x > m && p.x < w - m && p.y > m + 60 && p.y < h - m;
    f.hidden = dentro && !marca; if (dentro && !marca) return;
    if (dentro) { f.style.transform = `translate(${(p.x - 20).toFixed(0)}px, ${(p.y - 84 + Math.sin(performance.now() / 160) * 5).toFixed(0)}px) rotate(1.571rad)`; return; }   // a la vista: encima, señalando
    const k = Math.min((w / 2 - m) / Math.abs(dx || 1e-6), (h / 2 - m - 40) / Math.abs(dy || 1e-6));
    f.style.transform = `translate(${(w / 2 + dx * k - 20).toFixed(0)}px, ${(h / 2 + dy * k - 20).toFixed(0)}px) rotate(${Math.atan2(dy, dx).toFixed(2)}rad)`;
  }
  return {
    // acciones: { usaPila() }
    monta(capa, acciones) {
      this.desmonta();
      n.bateria = TN.crea('i'); n.voltios = TN.crea('i'); n.mochila = TN.crea('b'); n.pilas = TN.crea('b'); n.cuenta = TN.crea('b', { className: 'tn-cuenta', hidden: true });
      n.pila = TN.crea('button', { type: 'button', className: 'tn-pila', onclick: acciones.usaPila }, TN.iconos.nodo('pila', 40), n.pilas);
      n.borde = TN.crea('div', { className: 'tn-borde-rojo', hidden: true });
      caja = TN.crea('div', { className: 'tn-hud' }, n.borde,
        TN.crea('div', { className: 'tn-hud-arriba' },
          TN.crea('div', { className: 'tn-medidor tn-m-bateria' }, TN.iconos.nodo('pila', 26), TN.crea('span', { className: 'tn-barra' }, n.bateria)),
          TN.crea('div', { className: 'tn-medidor tn-m-mochila' }, TN.iconos.nodo('mochila', 26), n.mochila)),
        TN.crea('div', { className: 'tn-medidor tn-m-voltios' }, TN.iconos.nodo('rayo', 22), TN.crea('span', { className: 'tn-barra' }, n.voltios)),
        n.cuenta, n.pila);
      flechas = [flecha('nido'), flecha('mochila')];
      capa.append(caja);
    },
    // datos: { bateria, bateriaMax, baja, unidades, tope, voltios, meta, pilas, cuenta (segundos, opcional), nido: {x,z}|null, caida: {x,z}|null }
    pinta(d, vista) {
      if (!caja) return;
      n.bateria.style.width = pct(d.bateria, d.bateriaMax); n.bateria.className = d.baja ? 'tn-roja' : '';
      n.voltios.style.width = pct(d.voltios, d.meta);
      n.mochila.textContent = d.unidades + '/' + d.tope; n.mochila.className = d.unidades >= d.tope ? 'tn-llena' : '';
      n.pilas.textContent = d.pilas; n.pila.hidden = !d.pilas;
      n.borde.hidden = !d.baja;
      n.cuenta.hidden = d.cuenta === undefined;
      if (d.cuenta !== undefined) { const s = Math.max(0, Math.ceil(d.cuenta)); n.cuenta.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); n.cuenta.classList.toggle('tn-prisa', s <= 20); }
      const w = caja.clientWidth, h = caja.clientHeight;
      caja.classList.toggle('tn-marca', !!d.marca);
      [d.nido, d.caida].forEach((p, i) => { if (!p) { flechas[i].hidden = true; return; } apunta(flechas[i], vista.aPantalla(p.x, 0, p.z), w, h, d.marca); });
    },
    // un destello rojo al recibir un golpe
    golpe() { if (!caja) return; const d = TN.crea('div', { className: 'tn-destello' }); caja.append(d); setTimeout(() => d.remove(), 260); },
    desmonta() { if (caja) caja.remove(); caja = null; n = {}; flechas = []; },
  };
})();

;
// Tiny Fans · adaptador · VENTANAS: los avisos del juego con pinta de oficina (nota adhesiva, hoja o circular de MicroBlizz). Una a la
// vez, encima de todo; el fondo no deja pasar los toques, así que ninguno se pierde ni se cuela al juego.
'use strict';
TN.ventanas = (() => {
  let velo = null, alCerrar = null;
  const yo = {
    // { clase: 'nota' | 'hoja' | 'circular', titulo, cuerpo (texto o elemento), sello, botones: [{ texto, clase, alPulsar }], alCerrar }
    abre(d) {
      yo.cierra();
      alCerrar = d.alCerrar || null;
      const botones = (d.botones || [{ texto: tr('Vale') }]).map(b => TN.crea('button', { type: 'button', className: 'tn-boton ' + (b.clase || 'tn-principal'), textContent: b.texto,
        onclick: () => { yo.cierra(); if (b.alPulsar) b.alPulsar(); } }));
      const cuerpo = typeof d.cuerpo === 'string' ? TN.crea('p', { textContent: d.cuerpo }) : (d.cuerpo || '');
      velo = TN.crea('div', { className: 'tn-ventana tn-velo' }, TN.crea('section', { className: 'tn-papel tn-' + (d.clase || 'nota') },
        d.sello ? TN.crea('span', { className: 'tn-sello-rojo', textContent: d.sello }) : '', TN.crea('h2', { className: 'tn-titulo', textContent: d.titulo || '' }), cuerpo, TN.crea('div', { className: 'tn-fila' }, ...botones)));
      TN.capa().append(velo);
    },
    cierra() { if (!velo) return; velo.remove(); velo = null; const f = alCerrar; alCerrar = null; if (f) f(); },
    get abierta() { return !!velo; },
    circular(texto, fin) { yo.abre({ clase: 'circular', titulo: tr('CIRCULAR DE MICROBLIZZ'), cuerpo: texto, sello: tr('URGENTE'), alCerrar: fin }); },
  };
  return yo;
})();

;
// Tiny Fans · adaptador · BOCADILLOS: textos cortos que salen sobre el mundo y se van solos (lo que dice el becario, «+3», «¡Llena!»).
// No estorban a los toques.
'use strict';
TN.bocadillos = (() => {
  const vivos = new Set();
  return {
    // punto: { x, y } en píxeles de CSS dentro de #tn-escenario (vista.aPantalla); clase: 'bueno' | 'malo' | '' ; segundos: lo que dura
    dice(texto, punto, segundos = 1.2, clase = '') {
      const b = TN.crea('div', { className: 'tn-bocadillo ' + clase, textContent: texto });
      b.style.left = Math.max(120, Math.min(TN.capa().clientWidth - 120, punto.x)) + 'px'; b.style.top = punto.y + 'px'; b.style.animationDuration = segundos + 's';
      TN.capa().append(b); vivos.add(b);
      setTimeout(() => { b.remove(); vivos.delete(b); }, segundos * 1000);
    },
    limpia() { for (const b of vivos) b.remove(); vivos.clear(); },
  };
})();

;
// Tiny Fans · adaptador · GUÍA del primer minuto: frases cortas que salen bajo los marcadores en las dos primeras salidas (cómo moverse,
// que la grapadora dispara sola, cómo se coge el botín, volver a casa) y el «¡A casa!» de batería baja, que sale siempre. Se apunta sola
// a los eventos; cada frase sale una vez por salida y no tapa el tercio de abajo.
'use strict';
TN.guia = (() => {
  let cartel = null, reloj = 0, dichas = new Set(), nueva = false;
  function dice(clave, texto, segundos = 4, urgente = false) {
    if (dichas.has(clave)) return;
    dichas.add(clave);
    if (cartel) cartel.remove();
    cartel = TN.crea('div', { className: 'tn-guia' + (urgente ? ' tn-urgente' : '') + (TN.pantallas.actual === 'nido' ? ' tn-baja' : ''), textContent: tr(texto) });
    TN.capa().append(cartel);
    clearTimeout(reloj); reloj = setTimeout(() => { if (cartel) cartel.remove(); cartel = null; }, segundos * 1000);
  }
  const FRASES = {
    sale() { dichas = new Set(); nueva = TN.sesion.partida.contadores.salidas <= 2; if (nueva) dice('mueve', 'Arrastra el dedo para moverte'); },
    'sale-nido': () => nueva && dice('dispara', 'La grapadora dispara sola'),
    'voltio-recoge': () => nueva && dice('voltios', 'Llena la barra azul y elige una mejora'),
    'muere-bicho': () => nueva && dice('botin', 'Pasa por encima de lo amarillo para cogerlo', 5),
    recoge: () => nueva && dice('vuelve', 'Vuelve al nido para guardar lo que llevas', 5),
    'mochila-llena': () => dice('llena', '¡Mochila llena! Vuelve al nido', 4, true),
    'bateria-baja': () => dice('casa', '¡A casa! Te queda poca batería', 4, true),
    'gigante-aviso': () => dice('gigante', '¡Sal de la sombra!', 3, true),
    pantalla() { if (cartel) cartel.remove(); cartel = null; clearTimeout(reloj); },
  };
  TN.eventos.oye(Object.keys(FRASES), e => FRASES[e.tipo](e));
  const limpia = () => { if (cartel) cartel.remove(); cartel = null; clearTimeout(reloj); };
  return { dice, limpia, olvida: clave => dichas.delete(clave) };
})();

;
// Tiny Fans · adaptador · GESTOR DE PANTALLAS: cada pantalla es un archivo que se apunta solo con TN.pantallas.registra({ id, … }) al
// cargarse; principal.js no las conoce por su nombre. Solo hay una a la vista: ve(id, datos) saca la actual (sale) y mete la nueva
// (entra), y el bucle le pasa cada paso de simulación y cada pintado. No toca la página: eso es cosa de cada pantalla.
// Una pantalla: { id, joystick?, enPartida?, entra(datos), sale(), paso(entrada), pinta(alfa, dt), estado()? }. Dueño: N1 (arquitectura).
'use strict';
TN.creaGestorPantallas = () => {
  const pantallas = new Map(), alCambiar = [];
  let actual = null;
  const OBLIGATORIAS = ['entra', 'sale', 'paso', 'pinta'];
  return {
    registra(p) {
      if (!p || typeof p.id !== 'string' || !p.id) throw new Error('Tiny Fans: una pantalla necesita su id');
      const falta = OBLIGATORIAS.filter(f => typeof p[f] !== 'function');
      if (falta.length) throw new Error('Tiny Fans: a la pantalla «' + p.id + '» le falta ' + falta.join(', '));
      if (pantallas.has(p.id)) throw new Error('Tiny Fans: la pantalla «' + p.id + '» ya está apuntada');
      pantallas.set(p.id, p);
    },
    ids: () => [...pantallas.keys()],
    get actual() { return actual ? actual.id : ''; },
    // cambia de pantalla. Resultado: ok(id) o error('pantalla-desconocida')
    ve(id, datos) {
      const nueva = pantallas.get(id);
      if (!nueva) return TN.error('pantalla-desconocida', { id });
      const de = actual ? actual.id : '';
      if (actual) actual.sale();
      actual = nueva;
      nueva.entra(datos);
      for (const fn of alCambiar) fn({ de, a: id });
      return TN.ok(id);
    },
    alCambiar(fn) { alCambiar.push(fn); },
    paso(entrada) { if (actual) actual.paso(entrada); },
    pinta(alfa, dt) { if (actual) actual.pinta(alfa, dt); },
    joystick: () => !!(actual && actual.joystick),
    enPartida: () => !!(actual && actual.enPartida),
    // para las pruebas: qué pantalla hay y lo que ella quiera contar de su estado (una copia)
    estado: () => ({ pantalla: actual ? actual.id : '', ...(actual && actual.estado ? actual.estado() : {}) }),
  };
};
TN.pantallas = TN.creaGestorPantallas();

;
// Tiny Fans · adaptador · PANTALLA «nido»: el nido en vivo, que es la pantalla principal. Arriba, el almacén y la meta; abajo, los
// botones grandes. En modo construir se elige una pieza y se pinta con el dedo sobre las casillas (arrastrar pone varias); la goma quita.
// Un intento que no vale dice por qué en un bocadillo, encima de la casilla.
'use strict';
(() => {
  let escena = null, piezas = null, arriba = null, paleta = null, construyendo = false, elegida = 'pared-carton', ultima = '', t = 0, becario = null, oyentes = [];
  const R = () => AJUSTES.nido, casos = () => TN.casosNido;
  const PORQUE = { 'sin-materiales': 'Te faltan materiales', 'camino-tapiado': '¡Tapas el camino al almacén!', 'tope-de-trampas': 'Ya tienes todas las trampas', 'casilla-ocupada': 'Ahí ya hay algo',
    'almacen-fijo': 'El almacén no se mueve', 'casilla-vacia': '', 'fuera-de-rejilla': '' };
  const centro = (col, fila) => TN.vista.aPantalla(col + .5, 1, fila + .5);
  // vuelve a poner en la escena las piezas del nido
  function pintaPiezas() {
    if (!escena) return;
    for (const m of piezas.values()) escena.remove(m);
    piezas.clear();
    const n = casos().nido, pon = (nombre, col, fila) => { const m = TN.modelos.pieza(nombre); m.position.set(col + .5, 0, fila + .5); escena.add(m); piezas.set(col + ',' + fila, m); };
    pon('almacen', R().almacen.col, R().almacen.fila);
    for (const p of n.piezas) pon(p.pieza, p.col, p.fila);
  }
  function pintaArriba() {
    const a = casos().nido.almacen, meta = TN.metas.actual();
    arriba.replaceChildren(
      TN.crea('div', { className: 'tn-almacen' }, ...Object.keys(TN.textos.materiales).map(m => TN.crea('span', {}, TN.iconos.nodo(m, 28), TN.crea('b', { textContent: a[m] || 0 })))),
      meta ? TN.crea('div', { className: 'tn-meta' }, TN.crea('span', { textContent: meta.texto }), TN.crea('b', { textContent: meta.tiene + '/' + meta.pide })) : TN.crea('div', { className: 'tn-meta', textContent: tr('¡Nido completo! Sal a por más.') }),
      paquete());
  }
  // el paquete del día: un botón amarillo mientras no se haya abierto hoy (después no hay nada: nada en gris)
  function paquete() {
    if (!TN.diario.disponible) return '';
    return TN.crea('button', { type: 'button', className: 'tn-paquete tn-toca', onclick: abrePaquete }, TN.iconos.nodo('paquete', 34), TN.crea('span', { textContent: tr('Paquete del día') }));
  }
  function abrePaquete() {
    const r = TN.diario.abre(); if (!r.ok) return;
    const lista = TN.crea('ul', { className: 'tn-botin' }, ...Object.entries(r.valor.regalo).map(([m, c]) => TN.crea('li', {}, TN.iconos.nodo(m, 34), TN.crea('b', { textContent: '+' + c }), TN.crea('span', { textContent: tr(TN.textos.materiales[m]) }))));
    TN.ventanas.abre({ clase: 'hoja', titulo: tr('Mensajería interna'), sello: tr('Día {n}', { n: r.valor.racha }),
      cuerpo: TN.crea('div', { className: 'tn-regalo' }, lista, TN.crea('p', { textContent: tr('Mañana llega otro. Si vienes varios días seguidos, el paquete es mejor.') })), botones: [{ texto: tr('¡Gracias!') }] });
    pintaArriba(); empuja();
  }
  // si ya alcanza para la pieza de la meta y aún no está construyendo, lo dice y hace latir el botón de construir
  function empuja() {
    const m = TN.metas.actual(), dato = m && AJUSTES.metas.lista.find(x => x.id === m.id), pieza = dato && dato.cuenta.pieza;
    const puede = !construyendo && !!pieza && !Object.keys(TN.recetas.falta(AJUSTES, pieza, casos().nido.almacen)).length;
    const boton = document.querySelector('.tn-barra-nido .tn-boton');
    if (boton) boton.classList.toggle('tn-llama', puede);
    if (puede && casos().nido.piezas.length < 2) { TN.guia.olvida('construye'); TN.guia.dice('construye', 'Pulsa CONSTRUIR y pinta paredes con el dedo', 7); }
  }
  const cuesta = pieza => Object.entries(R().piezas[pieza].cuesta).map(([m, c]) => TN.crea('em', {}, TN.iconos.nodo(m, 18), String(c)));
  function pintaPaleta() {
    if (paleta) paleta.remove(); paleta = null;
    if (!construyendo) return;
    const boton = (id, hijos) => TN.crea('button', { type: 'button', className: 'tn-pieza' + (elegida === id ? ' tn-elegida' : ''), onclick: () => { elegida = id; TN.sonido.toca('boton'); pintaPaleta(); } }, ...hijos);
    paleta = TN.crea('div', { className: 'tn-paleta tn-toca' },
      ...Object.keys(R().piezas).map(id => boton(id, [TN.iconos.nodo(id, 40), TN.crea('span', { className: 'tn-coste' }, ...cuesta(id))])),
      boton('quitar', [TN.iconos.nodo('papelera', 40), TN.crea('span', { className: 'tn-coste', textContent: tr('Quitar') })]));
    TN.capa().append(paleta);
  }
  function barra() {
    const p = TN.sesion.partida;
    TN.hudBarra.monta(TN.capa(), { asaltoAbierto: p.asaltoAbierto, mochilaCaida: !!p.mochilaCaida(TN.reloj.ahora(), AJUSTES.mochila.caidaHoras * 3600000), construyendo }, id => {
      TN.sonido.toca('boton');
      if (id !== 'construir') return TN.pantallas.ve(id);
      construyendo = !construyendo; TN.vista.encuadre(construyendo ? 'construir' : 'nido'); barra(); pintaPaleta(); TN.guia.limpia(); empuja();
    });
  }
  // un dedo sobre una casilla en modo construir: pone la pieza elegida o quita la que haya
  function toca(e) {
    if (!construyendo || e.target.closest('button, .tn-ventana')) return;
    const caja = TN.capa().getBoundingClientRect(), s = TN.vista.deToque(e.clientX - caja.left, e.clientY - caja.top), col = Math.floor(s.x), fila = Math.floor(s.z), clave = col + ',' + fila;
    if (clave === ultima || col < 0 || fila < 0 || col >= R().columnas || fila >= R().filas) return;
    ultima = clave;
    const r = elegida === 'quitar' ? casos().quita(col, fila) : casos().coloca(elegida, col, fila);
    if (!r.ok && PORQUE[r.error]) TN.bocadillos.dice(tr(PORQUE[r.error]), centro(col, fila), 1.3, 'malo');
  }
  const alBajar = e => { ultima = ''; toca(e); }, alMover = e => { if (e.buttons || e.pointerType === 'touch') toca(e); };
  TN.pantallas.registra({
    id: 'nido',
    entra() {
      construyendo = false; t = 0; piezas = new Map();
      escena = TN.vista.escena();
      if (escena) {
        escena.add(TN.modelos.sueloNido(R().columnas, R().filas)); escena.add(TN.modelos.moqueta(90, -.62));
        TN.piezas3d.caja(escena, 0xff8a1f, .9, .06, .5, R().entrada.col + .5, .03, R().entrada.fila + 1.3);   // el felpudo de la entrada
        becario = TN.modelos.becario(); becario.scale.setScalar(.75); becario.position.set(R().entrada.col + .5, 0, R().entrada.fila + .5); becario.rotation.y = Math.PI; escena.add(becario);
        pintaPiezas();
      }
      arriba = TN.crea('header', { className: 'tn-nido-arriba' }); TN.capa().append(arriba);
      pintaArriba(); barra();
      oyentes = [TN.eventos.oye(['pieza-puesta', 'pieza-quitada', 'meta-cumplida'], () => { pintaPiezas(); pintaArriba(); }),
        TN.eventos.oye('meta-cumplida', () => TN.bocadillos.dice(tr('¡Meta cumplida!'), { x: TN.capa().clientWidth / 2, y: 240 }, 1.8, 'bueno'))];
      TN.capa().addEventListener('pointerdown', alBajar); TN.capa().addEventListener('pointermove', alMover);
      const vacio = !casos().nido.piezas.length && !Object.values(casos().nido.almacen).some(c => c > 0);
      setTimeout(() => { if (TN.pantallas.actual !== 'nido') return; if (vacio && TN.diario.disponible) { TN.guia.olvida('paquete'); TN.guia.dice('paquete', 'Abre el paquete del día: trae cartón', 7); } else if (vacio) { TN.guia.olvida('nido-vacio'); TN.guia.dice('nido-vacio', 'Sal de expedición a por materiales para tu nido', 7); } else empuja(); }, 50);
      TN.vista.encuadre('nido', 0, true); TN.vista.sigue(R().columnas / 2, R().filas / 2 + .6, true);
    },
    sale() {
      for (const f of oyentes) f(); oyentes = [];
      TN.capa().removeEventListener('pointerdown', alBajar); TN.capa().removeEventListener('pointermove', alMover);
      TN.hudBarra.desmonta(); TN.bocadillos.limpia(); if (arriba) arriba.remove(); if (paleta) paleta.remove();
      escena = piezas = arriba = paleta = becario = null;
    },
    paso() {},
    pinta(alfa, dt) {
      if (!escena) return;
      t += dt; becario.userData.anima(t, {});
      for (const m of piezas.values()) if (m.userData.anima) m.userData.anima(t);
      TN.vista.pinta(escena, dt);
    },
    estado: () => ({ construyendo, elegida, piezas: casos().nido.piezas, almacen: casos().nido.almacen, meta: TN.metas.actual() }),
  });
})();

;
// Tiny Fans · adaptador · PANTALLA «expedicion»: la salida. Une las reglas (por sus casos de uso) con los modelos, los marcadores, los
// efectos y las ventanas de mejora y de resultado. Cada pintado lee la foto de la expedición y coloca un muñeco por cada cosa viva.
'use strict';
(() => {
  let escena = null, parada = null, becario = null, grupos = null, mira = 0, andando = false, dispara = 0, oyentes = [], t = 0;
  const casos = () => TN.casosExpedicion;
  // tipos de cosas vivas: cómo se hace el muñeco de cada una
  const FABRICA = {
    bichos: b => TN.modelos.bicho(b.clase), botin: m => TN.modelos.material(m.material), bolitas: () => TN.modelos.voltio(),
    gigante: g => TN.modelos.sombraGigante(g.radio), caida: () => TN.modelos.mochilaCaida(),
  };
  // deja en la escena un muñeco por cada elemento de la lista (por su id) y quita los que ya no están
  function sincroniza(tipo, lista, coloca) {
    const mapa = grupos[tipo], vistos = new Set();
    for (const e of lista) {
      let m = mapa.get(e.id);
      if (!m) { m = FABRICA[tipo](e); m.position.set(e.x, 0, e.z); escena.add(m); mapa.set(e.id, m); }
      vistos.add(e.id); coloca(m, e);
    }
    for (const [id, m] of mapa) if (!vistos.has(id)) { escena.remove(m); mapa.delete(id); }
  }
  const suave = (m, e, k) => { m.position.x += (e.x - m.position.x) * k; m.position.z += (e.z - m.position.z) * k; };
  function colocaBicho(m, e, f) {
    const dx = f.becario.x - e.x, dz = f.becario.z - e.z;
    if (e.caza) m.rotation.y = Math.atan2(dx, dz);
    suave(m, e, .45); m.userData.anima(t + e.id, { golpe: m.userData.golpe > t });
  }
  function pintaMundo(f, dt) {
    const b = f.becario, dx = b.x - becario.position.x, dz = b.z - becario.position.z;
    andando = Math.hypot(dx, dz) > .004;
    if (dispara > t) { /* mira al bicho al que acaba de disparar */ } else if (andando) mira = Math.atan2(dx, dz);
    let giro = mira - becario.rotation.y; giro = Math.atan2(Math.sin(giro), Math.cos(giro)); becario.rotation.y += giro * Math.min(1, dt * 14);
    suave(becario, b, .5); becario.userData.anima(t, { andando, dispara: dispara > t });
    sincroniza('bichos', f.bichos, (m, e) => colocaBicho(m, e, f));
    sincroniza('botin', f.botin, (m, e) => { m.userData.anima(t); m.scale.setScalar(1 - e.progreso * .35); });
    sincroniza('bolitas', f.bolitas, (m, e) => { suave(m, e, .6); m.userData.anima(t); });
    sincroniza('gigante', f.gigante, (m, e) => { m.userData.disco.material.opacity = .25 + .4 * (1 - Math.min(1, e.falta / AJUSTES.gigante.aviso)); });
    sincroniza('caida', f.mochilaCaida ? [{ id: 1, ...f.mochilaCaida }] : [], m => m.userData.anima(t));
    parada.userData.anima(t, dt); agacha(b);
  }
  // un mueble alto que taparía al becario (queda entre él y la cámara) se encoge mientras esté detrás, para no perderlo de vista
  function agacha(b) {
    const lejos = TN.vista.aSuelo(0, 1), lado = TN.vista.aSuelo(1, 0);
    for (const { grupo, m } of parada.userData.muebles) {
      const alto = Math.min(m.alto || 4, 60); if (alto < 2.5) continue;
      const ext = m.radio || Math.max(m.ancho, m.fondo) / 2, dx = b.x - m.x, dz = b.z - m.z, fondo = dx * lejos.x + dz * lejos.z, ancho = Math.abs(dx * lado.x + dz * lado.z);
      const tapa = fondo > -ext && fondo < ext + alto * 1.3 && ancho < ext + 1.5;
      grupo.scale.y += ((tapa ? Math.max(.06, 1.2 / alto) : 1) - grupo.scale.y) * .2;
    }
  }
  const datosHud = f => ({ bateria: f.becario.bateria, bateriaMax: f.becario.max, baja: f.becario.baja, unidades: f.mochila.unidades, tope: f.mochila.tope * f.mochila.porHueco,
    voltios: f.voltios.tiene, meta: f.voltios.meta, pilas: f.mochila.pilas, nido: f.becario.enNido ? null : f.mapa.nido, caida: f.mochilaCaida });
  const sobre = (x, z, alto = 2.2) => TN.vista.aPantalla(x, alto, z);
  // lo que hace la pantalla cuando pasa cada cosa
  const AL = {
    dispara(e) { mira = Math.atan2(e.ax - e.x, e.az - e.z); dispara = t + .18; },
    'golpe-bicho'(e) { const m = grupos.bichos.get(e.bicho); if (m) m.userData.golpe = t + .1; },
    mordisco: e => (TN.hud.golpe(), TN.bocadillos.dice('-' + Math.round(e.dano), sobre(becario.position.x, becario.position.z), .8, 'malo')),
    pisoton: e => (TN.hud.golpe(), TN.bocadillos.dice('-' + Math.round(e.dano), sobre(becario.position.x, becario.position.z), 1, 'malo')),
    recoge: e => TN.bocadillos.dice('+' + e.cantidad + ' ' + tr(TN.textos.materiales[e.material]), sobre(e.x, e.z), 1.2, 'bueno'),
    'mochila-llena': e => TN.bocadillos.dice(tr('¡Mochila llena!'), sobre(e.x, e.z), 1.4, 'malo'),
    'mochila-recuperada': e => TN.bocadillos.dice(tr('¡Mochila recuperada!') + ' +' + e.unidades, sobre(e.x, e.z), 1.6, 'bueno'),
    'pila-usada': e => TN.bocadillos.dice('+' + tr('Pila'), sobre(becario.position.x, becario.position.z), 1, 'bueno'),
    'gigante-aviso': e => TN.vista.encuadre('ras', e.segundos + 1),
    'mejora-lista': e => TN.hudMejoras.abre(e.oferta, casos().foto().mejoras, id => { if (casos().eligeMejora(id).ok) TN.hudMejoras.cierra(); }),
    vuelve: () => resumen(), cae: () => resumen(),
  };
  function resumen() {
    const fin = casos().foto().fin, meta = TN.metas && TN.metas.actual();
    // si con lo que hay en el almacén ya se puede poner la pieza de la meta, el botón grande manda a construir
    const dato = meta && AJUSTES.metas.lista.find(m => m.id === meta.id), pieza = dato && dato.cuenta.pieza;
    const construir = fin.tipo === 'vuelve' && !!pieza && !Object.keys(TN.recetas.falta(AJUSTES, pieza, TN.casosNido.nido.almacen)).length;
    TN.hudMejoras.cierra();
    TN.hudResumen.abre({ motivo: fin.tipo, botin: fin.tipo === 'vuelve' ? fin.botin : {}, unidades: fin.unidades, segundos: fin.segundos, meta: meta && meta.texto ? meta : null, construir }, {
      otra: () => TN.pantallas.ve('expedicion'), nido: () => TN.pantallas.ve('nido') });
  }
  TN.pantallas.registra({
    id: 'expedicion', joystick: true, enPartida: true,
    entra(datos) {
      const R = AJUSTES.mapa;
      escena = TN.vista.escena(); t = 0; mira = 0; dispara = 0;
      grupos = { bichos: new Map(), botin: new Map(), bolitas: new Map(), gigante: new Map(), caida: new Map() };
      if (escena) {
        parada = TN.modelos.parada(R); escena.add(parada);
        const nido = TN.modelos.aspirador(); nido.scale.setScalar(.8); nido.position.set(R.nido.x - 5.5, 0, R.nido.z - 7.5); nido.rotation.y = .5; escena.add(nido);
        TN.piezas3d.disco(escena, 0xff8a1f, R.nido.radio, R.nido.x, R.nido.z, .55); TN.piezas3d.aro(escena, 0xff8a1f, R.nido.radio, R.nido.x, R.nido.z);
        becario = TN.modelos.becario(); becario.position.set(R.nido.x, 0, R.nido.z); escena.add(becario);
        TN.efectos.monta(escena);
      }
      TN.hud.monta(TN.capa(), { usaPila: () => casos().usaPila() });
      oyentes = [TN.eventos.oye(Object.keys(AL), e => AL[e.tipo](e))];
      casos().sale(datos || {});
      TN.vista.encuadre('juego', 0, true); TN.vista.sigue(R.nido.x, R.nido.z, true);
    },
    sale() {
      for (const f of oyentes) f(); oyentes = [];
      casos().abandona(true);   // irse a medias no borra el botín: la mochila se queda en el suelo
      TN.hud.desmonta(); TN.hudMejoras.cierra(); TN.hudResumen.cierra(); TN.bocadillos.limpia(); TN.efectos.desmonta();
      escena = parada = becario = grupos = null;
    },
    // mientras se elige mejora, o con el resultado delante, el mundo espera
    paso(entrada) { if (!TN.hudMejoras.abierta && !TN.hudResumen.abierto) casos().paso(entrada); },
    pinta(alfa, dt) {
      const f = casos().foto(); if (!f) return;
      t += dt;
      if (escena) { pintaMundo(f, dt); TN.efectos.pinta(dt); TN.vista.sigue(becario.position.x, becario.position.z); TN.vista.pinta(escena, dt); }
      TN.hud.pinta(datosHud(f), TN.vista);
    },
    estado: () => { const f = casos().foto(); return f ? { fase: f.fase, fin: f.fin, t: f.t, becario: f.becario, bichos: f.bichos.length, botin: f.botin.length, mochila: f.mochila, voltios: f.voltios, mejoras: f.mejoras, oferta: f.oferta, mejorasAbierta: TN.hudMejoras.abierta, resumen: TN.hudResumen.abierto } : {}; },
  });
})();

;
// Tiny Fans · adaptador · PANTALLA «asalto»: el asalto al nido abandonado. Dos minutos para romper paredes, esquivar trampas, llegar al
// almacén, coger lo que quepa y salir por donde se entró. Si el nido abandonado aún está vacío, lo dice y vuelve al nido.
'use strict';
(() => {
  let escena = null, becario = null, piezas = null, oyentes = [], t = 0, salir = null, destino = {};
  const casos = () => TN.casosAsalto;
  const FALLA = { tiempo: 'Se acabó el tiempo', bateria: 'Te has quedado sin batería', abandona: 'Te has ido con las manos vacías' };
  function monta(f) {
    const k = f.casilla, suelo = TN.modelos.sueloNido(f.columnas, f.filas);
    escena.add(TN.modelos.moqueta(90, -.75));
    suelo.scale.setScalar(k); suelo.position.set(-f.columnas * k / 2, 0, -f.filas * k / 2); escena.add(suelo);
    for (const p of f.piezas) {
      if (p.pieza === 'entrada') { TN.piezas3d.disco(escena, 0xff8a1f, k * .45, p.x, p.z, .7); continue; }
      const m = TN.modelos.pieza(p.pieza === 'puerta-plastico' ? 'puerta' : p.pieza); m.scale.set(k, p.clase === 'pared' ? k * .22 : (p.clase === 'puerta' ? k * .45 : k), k); m.position.set(p.x, 0, p.z); escena.add(m);   // paredes bajas: que no tapen el pasillo piezas.set(p.col + ',' + p.fila, m);
    }
    const e = f.piezas.find(p => p.pieza === 'entrada'), a = f.piezas.find(p => p.pieza === 'almacen');
    if (a) TN.piezas3d.aro(escena, 0xffd23f, k * .55, a.x, a.z);
    destino = { almacen: a ? { x: a.x, z: a.z } : null, entrada: { x: f.becario.x, z: f.becario.z } };
    if (!e) TN.piezas3d.disco(escena, 0xff8a1f, k * .45, f.becario.x, f.becario.z, .7);
    becario = TN.modelos.becario(); becario.scale.setScalar(1.05); becario.position.set(f.becario.x, 0, f.becario.z); escena.add(becario);
  }
  const sobre = () => TN.vista.aPantalla(becario.position.x, 2, becario.position.z);
  const AL = {
    rompe(e) { const m = piezas.get(e.col + ',' + e.fila); if (m) { escena.remove(m); piezas.delete(e.col + ',' + e.fila); } },
    'golpe-pieza'(e) { const m = piezas.get(e.col + ',' + e.fila); if (m) m.userData.golpe = t + .1; },
    trampa: e => { TN.hud.golpe(); TN.bocadillos.dice(e.dano ? '-' + Math.round(e.dano) : tr('¡Trampa!'), sobre(), .9, 'malo'); },
    'asalto-coge': e => { TN.bocadillos.dice(tr('¡Botín!') + ' +' + e.unidades, sobre(), 1.6, 'bueno'); TN.guia.dice('asalto-sal', '¡Lo tienes! Sal por donde entraste', 5, true); },
    'asalto-sale': () => resumen(), 'asalto-falla': () => resumen(),
  };
  function resumen() {
    const fin = casos().foto().fin;
    if (salir) salir.hidden = true;
    TN.hudResumen.abre({ motivo: fin.tipo === 'sale' ? 'asalto-sale' : 'asalto-falla', botin: fin.botin, unidades: fin.unidades, segundos: fin.segundos, aviso: tr(FALLA[fin.motivo] || '') },
      { otra: () => TN.pantallas.ve('expedicion'), nido: () => TN.pantallas.ve('nido') });
  }
  TN.pantallas.registra({
    id: 'asalto', joystick: true, enPartida: true,
    entra(datos) {
      t = 0; piezas = new Map(); escena = null;
      const r = casos().entra(datos || {});
      if (!r.ok) {
        const n = r.datos && r.datos.faltan;
        return TN.ventanas.abre({ clase: 'nota', titulo: tr('Nido vacío'), cuerpo: tr(n === 1 ? 'Ya te lo llevaste todo. Vuelve de 1 expedición con botín y se habrá llenado otra vez.' : 'Ya te lo llevaste todo. Vuelve de {n} expediciones con botín y se habrá llenado otra vez.', { n }),
          alCerrar: () => TN.pantallas.ve('nido') });
      }
      escena = TN.vista.escena();
      if (escena) { monta(r.valor); TN.efectos.monta(escena); }
      TN.hud.monta(TN.capa(), { usaPila() {} });
      salir = TN.crea('button', { type: 'button', className: 'tn-boton tn-salir', textContent: tr('Irme'), onclick: () => casos().abandona() }); TN.capa().append(salir);
      oyentes = [TN.eventos.oye(Object.keys(AL), e => AL[e.tipo](e))];
      setTimeout(() => { TN.guia.olvida('asalto'); TN.guia.dice('asalto', 'Sigue la flecha: coge el botín y sal', 6); }, 60);
      TN.vista.encuadre('asalto', 0, true); TN.vista.sigue(r.valor.becario.x, r.valor.becario.z, true);
    },
    sale() {
      for (const f of oyentes) f(); oyentes = [];
      TN.hud.desmonta(); TN.hudResumen.cierra(); TN.bocadillos.limpia(); TN.efectos.desmonta(); if (salir) salir.remove();
      escena = becario = piezas = salir = null;
    },
    paso(entrada) { if (escena !== null && !TN.hudResumen.abierto && !TN.ventanas.abierta) casos().paso(entrada); },
    pinta(alfa, dt) {
      const f = casos().foto(); if (!f || !escena) return;
      t += dt;
      const b = f.becario, dx = b.x - becario.position.x, dz = b.z - becario.position.z;
      becario.rotation.y = Math.atan2(b.mira.x, b.mira.z);
      becario.position.x += dx * .5; becario.position.z += dz * .5; becario.userData.anima(t, { andando: Math.hypot(dx, dz) > .004 });
      for (const m of piezas.values()) { if (m.userData.anima) m.userData.anima(t); m.rotation.z = m.userData.golpe > t ? .08 : 0; }
      TN.efectos.pinta(dt); TN.vista.sigue(becario.position.x, becario.position.z); TN.vista.pinta(escena, dt);
      TN.hud.pinta({ bateria: b.bateria, bateriaMax: b.max, baja: b.bateria < AJUSTES.becario.bateriaBaja, unidades: f.mochila.unidades, tope: f.mochila.tope * AJUSTES.mochila.porHueco,
        voltios: f.cogiendo, meta: 1, pilas: 0, cuenta: f.quedan, nido: f.cogido ? destino.entrada : destino.almacen, caida: null, marca: true }, TN.vista);
    },
    estado: () => { const f = casos().foto(); return f ? { fase: f.fase, fin: f.fin, quedan: f.quedan, becario: f.becario, cogido: f.cogido, piezas: f.piezas.length } : {}; },
  });
})();

;
// Tiny Fans · adaptador · DEV: los ganchos de prueba (TN.dev) y la sección «Tiny Fans» del panel DEV de core (UTILIDADES_JUEGO), solo
// en modo desarrollo. Con los ganchos, una prueba mueve el juego sin dedos ni esperas: avanza(segundos, entrada) da pasos de simulación
// a mano (y deja el tiempo real en pausa hasta reanuda()), estado() lee lo que hay y ve(pantalla) salta a otra. Cada módulo añade sus
// botones al panel con TN.dev.boton('texto', fn) al cargarse, sin tocar este archivo. Dueño: N1 (arquitectura).
'use strict';
TN.dev = (() => {
  const botones = [];
  const boton = (texto, fn) => { botones.push([texto, fn]); };
  // avanza la simulación `segundos` con la misma entrada en cada paso: { mx, mz } en ejes del mundo (x a la derecha, z hacia el jugador)
  function avanza(segundos, entrada) {
    const n = Math.round(segundos * AJUSTES.simulacion.pasosPorSegundo);
    TN.bucle.pausa();
    TN.bucle.avanza(n, entrada);
    return n;
  }
  const estado = () => ({ ...TN.pantallas.estado(), pasos: TN.bucle.pasos, enPausa: TN.bucle.enPausa, partida: TN.sesion.partida.aJson() });
  const ve = (id, datos) => TN.pantallas.ve(id, datos);
  // materiales de sobra para probar el nido, y el asalto abierto sin tener que volver con botín
  function regala(n = 50) {
    const p = TN.sesion.partida, r = TN.Nido.desdeJson(AJUSTES, p.nido), nido = r.ok ? r.valor : TN.Nido.nuevo(AJUSTES);
    nido.guarda({ carton: n, grapas: n, migas: n, plastico: n, pilas: 5 }); p.ponNido(nido.aJson()); TN.sesion.guarda();
    return ve(TN.pantallas.actual);
  }
  function abreAsalto() { TN.sesion.partida.anotaVuelta(true, 1); TN.sesion.guarda(); return ve(TN.pantallas.actual); }
  function reinicia() { TN.sesion.reinicia(); return ve(AJUSTES.pantallas.inicial); }
  // la sección del panel DEV: saltar a cada pantalla, el tiempo y la partida; detrás, los botones de cada módulo
  function panel(caja) {
    const fijos = [...TN.pantallas.ids().map(id => ['Ir a: ' + id, () => ve(id)]), ['+1 s', () => avanza(1)], ['+10 s', () => avanza(10)],
      ['Reanudar', () => TN.bucle.reanuda()], ['+1 h de reloj', () => TN.reloj.adelanta(1)], ['Partida nueva', reinicia], ['+50 materiales', () => regala()], ['Abrir asalto', abreAsalto]];
    const fila = TN.crea('div', { className: 'fila' });
    for (const [texto, fn] of fijos.concat(botones)) fila.append(TN.crea('button', { type: 'button', textContent: texto, onclick: fn }));
    caja.append(fila);
  }
  return { boton, avanza, estado, ve, reinicia, regala, abreAsalto, reanuda: () => TN.bucle.reanuda(), pausa: () => TN.bucle.pausa(), panel };
})();
// el nombre que busca el panel DEV de core (core/js/sistema/desarrollo.js): es suyo, no un global nuevo del juego
const UTILIDADES_JUEGO = NUCLEO.desarrollo ? [{ titulo: 'Tiny Fans', pinta: caja => TN.dev.panel(caja) }] : [];

;
// Tiny Fans · PRINCIPAL: la composición. Crea los adaptadores (almacén, reloj, vista 3D, joystick), la sesión con la partida y los casos
// de uso, y arranca el bucle de paso fijo y la primera pantalla. Es el único archivo que conoce todas las piezas; las pantallas, los
// oyentes de eventos y los botones DEV se apuntan solos, así que añadir uno no pide tocar este archivo.
// Prototipo solo para la alfa: fuera de la alfa y del modo desarrollo no arranca y enseña un aviso. Dueño: N1 (arquitectura).
'use strict';
TN.abierto = () => !!(NUCLEO.alfa || NUCLEO.desarrollo);

// lo que cada pieza necesita, creado en orden; las pantallas lo encuentran colgado de TN
TN.compone = () => {
  TN.almacen = TN.creaAlmacenLocal(SAVE_KEY, localStorage);
  TN.reloj = TN.creaReloj();
  TN.sesion = TN.creaSesion({ almacen: TN.almacen });
  TN.vista = TN.creaVista(document.getElementById('tn-lienzo'), AJUSTES);
  TN.entrada = TN.creaEntrada(TN.capa(), AJUSTES);
  const puertos = { reglas: AJUSTES, sesion: TN.sesion, reloj: TN.reloj, eventos: TN.eventos };
  TN.casosExpedicion = TN.creaCasosExpedicion(puertos);
  TN.casosNido = TN.creaCasosNido(puertos);
  TN.casosAsalto = TN.creaCasosAsalto(puertos);
  TN.metas = TN.creaMetas(puertos);
  TN.diario = TN.creaDiario(puertos);
  TN.bucle = TN.creaBucle({
    reglas: AJUSTES.simulacion,
    // el joystick da un vector de pantalla y la vista lo pasa a los ejes del mundo: el dominio solo ve { mx, mz }
    entrada: () => { const j = TN.entrada.vector(), m = TN.vista.aSuelo(j.x, j.y); return { mx: m.x, mz: m.z }; },
    paso: entrada => TN.pantallas.paso(entrada),
    pinta: (alfa, dt) => TN.pantallas.pinta(alfa, dt),
  });
  TN.pantallas.alCambiar(cambio => { TN.entrada.activa(TN.pantallas.joystick()); TN.eventos.emite({ tipo: 'pantalla', ...cambio }); });
};

TN.quitaCarga = () => {
  const carga = document.getElementById('tn-carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core espera a esto para irse
};

TN.arranca = () => {
  if (!TN.abierto()) {   // la release: el prototipo no se enseña todavía
    TN.capa().append(TN.crea('section', { className: 'tn-provisional' }, TN.crea('h1', { className: 'tn-titulo', textContent: tr(TN.textos.juego) }),
      TN.crea('p', { textContent: tr('Este prototipo está en obras. Vuelve pronto.') })));
    return TN.quitaCarga();
  }
  TN.compone();
  window.enPartida = () => TN.pantallas.enPartida();   // core pregunta con este nombre si se está jugando (esconde su etiqueta y su aviso)
  window.addEventListener('resize', () => TN.vista.tamano());
  window.addEventListener('pagehide', () => { TN.casosExpedicion.abandona(true); });   // cerrar o recargar a media salida: la mochila queda en el suelo
  TN.vista.tamano();
  TN.pantallas.ve(AJUSTES.pantallas.inicial);
  TN.quitaCarga();
  const fotograma = ms => { TN.bucle.fotograma(ms); requestAnimationFrame(fotograma); };
  requestAnimationFrame(fotograma);
};
TN.arranca();
