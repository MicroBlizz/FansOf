// Fans of Armada · dominio · TURNO: la ejecución de un turno. Con las órdenes ya puestas, avanza el tiempo en pasos fijos: todas las naves
// se mueven, vuelan los proyectiles que había (la defensa puntual derriba los que puede y el resto llega a los escudos o se pierde), siguen
// los haces y las ráfagas en curso, salen los disparos nuevos y por último se aplican todos los golpes (así el orden de las naves no da
// ventaja). Un arma instantánea (railgun, haz) golpea en el acto; una de proyectil crea uno que sigue en el aire entre turnos. Sin azar
// ni reloj: el mismo plan da siempre el mismo turno. Devuelve los cuadros, los proyectiles de cada paso y los sucesos para animarlo.
'use strict';
AR.turno = {
  // el blanco prioritario de una nave, si sigue vivo y es enemigo; si no, null
  prioritario(nave, naves) {
    return naves.find(n => n.viva && n.bando !== nave.bando && n.id === nave.blanco) || null;
  },
  // el blanco de una nave: su blanco prioritario si sigue vivo y es enemigo; si no, el enemigo vivo más cercano que no tapen los
  // asteroides ({ x, y, r })
  blanco(nave, naves, asteroides = []) {
    const prioritario = AR.turno.prioritario(nave, naves);
    if (prioritario) return prioritario;
    const enemigos = naves.filter(n => n.viva && n.bando !== nave.bando && !AR.geo.tapa(nave, n, asteroides));
    enemigos.sort((a, b) => AR.geo.dist(nave, a) - AR.geo.dist(nave, b));
    return enemigos[0] || null;
  },
  // compara dos textos o números para ordenar (-1, 0 o 1)
  cmp: (a, b) => (a > b) - (a < b),

  // un disparo de una torre de una nave sobre un blanco en el instante t: `numero` es el que lleva esa torre (da el id) y `mira` el blanco
  // en ese instante
  tiro(nave, blanco, torre, arma, numero, t) {
    return { t, id: `${nave.id}:${torre}:${numero}`, de: nave.id, bando: nave.bando, a: blanco.id, torre, arma, desde: { x: nave.x, y: nave.y }, mira: blanco.cinematica() };
  },
  // los disparos que empiezan en este instante (sus torres empiezan a recargar), sin aplicar todavía. El haz que se enciende no hace daño
  // hasta el paso siguiente: no sale en la lista. Con un asteroide en medio no dispara
  disparosDe(nave, naves, t, asteroides = []) {
    const blanco = AR.turno.blanco(nave, naves, asteroides);
    if (!blanco || AR.geo.tapa(nave, blanco, asteroides)) return [];
    return nave.torresATiro(blanco).map(i => {
      const arma = nave.dispara(i).valor;
      return AR.turno.tiro(nave, blanco, i, arma, nave.salidos(i), t);
    }).filter(d => !d.arma.sostenido);
  },
  // lo que suelta una nave de sus disparos en curso en este paso: los pulsos de una ráfaga (disparos) y lo que quema un haz encendido
  // (disparo con `haz`: los segundos quemados). Un asteroide en medio corta el haz y la ráfaga
  enCursoDe(nave, naves, t, dt, asteroides = []) {
    const visto = nave.fuego ? AR.turno.blanco(nave, naves, asteroides) : null;
    const blanco = visto && !AR.geo.tapa(nave, visto, asteroides) ? visto : null;
    return nave.sostiene(blanco, dt).flatMap(e => {
      const base = n => AR.turno.tiro(nave, blanco, e.torre, e.arma, n, t);
      return e.haz > 0 ? [{ ...base(0), haz: e.haz }] : e.pulsos.map(base);
    });
  },
  // reparte los disparos que salen: los instantáneos y los haces, en golpes que se aplican ya; el resto, en proyectiles nuevos
  salen(tiros) {
    const golpes = [];
    const nuevos = [];
    for (const d of tiros) {
      const arma = d.arma;
      if (d.haz !== undefined) golpes.push(AR.turno.golpe(d, 'haz', arma.dps * d.haz));
      else if (arma.velocidad) nuevos.push(AR.proyectiles.nuevo(d, d.mira));
      else golpes.push(AR.turno.golpe(d, 'impacto', arma.dano));
    }
    return { golpes, nuevos };
  },
  // un golpe por aplicar: lo que pega, desde dónde (el sector por el que entra sale de ahí), su suceso, el `atraviesa` de su arma si lo
  // trae y su EMP (los instantáneos no llevan)
  golpe(d, suceso, dano) {
    return { suceso, t: d.t, id: d.id, de: d.de, a: d.a, torre: d.torre, tipo: d.arma.tipo, dano, desde: d.desde, atraviesa: d.arma.atraviesa, emp: 0, instantaneo: true };
  },

  // la defensa puntual de cada nave viva derriba, con cada carga, el proyectil derribable enemigo más cercano dentro de su radio. Va por
  // el id de la nave y no por el orden del array. volando = [{ antes, ahora }]. Devuelve los sucesos y los que quedan
  derriba(vivas, volando, t) {
    const sucesos = [];
    let quedan = volando;
    for (const d of [...vivas].sort((a, b) => AR.turno.cmp(a.id, b.id))) {
      let objetivo = AR.turno.masCercano(d, quedan);
      while (objetivo && d.derriba()) {
        const p = objetivo.ahora;
        sucesos.push({ suceso: 'derribado', t, de: p.de, a: p.a, por: d.id, torre: p.torre, tipo: p.tipo, proyectil: p.id, punto: { x: p.x, y: p.y } });
        quedan = quedan.filter(v => v !== objetivo);
        objetivo = AR.turno.masCercano(d, quedan);
      }
    }
    return { sucesos, quedan };
  },
  // el proyectil derribable enemigo más cercano dentro del radio de la defensa puntual de una nave (el de id menor si empatan), o undefined
  masCercano(nave, volando) {
    const cerca = volando.filter(v => v.ahora.derribable && v.ahora.bando !== nave.bando && AR.geo.dist(nave, v.ahora) <= nave.radioDefensa);
    cerca.sort((a, b) => AR.geo.dist(nave, a.ahora) - AR.geo.dist(nave, b.ahora) || AR.turno.cmp(a.antes.id, b.antes.id));
    return cerca[0];
  },
  // los proyectiles que quedan tras la defensa puntual: los que dan en un asteroide o han recorrido demasiado se pierden; los que entran en
  // un escudo se vuelven golpes; el resto sigue en el aire
  llegan(vivas, volando, reglas, t) {
    const golpes = [];
    const sucesos = [];
    const vuelo = [];
    for (const { antes, ahora } of volando) {
      const choque = AR.proyectiles.golpea(antes, ahora, vivas, reglas.escudo.radio);
      const roca = AR.turno.enRoca(antes, ahora, choque, reglas.asteroides || []);
      if (roca) sucesos.push({ suceso: 'perdido', t, de: ahora.de, a: ahora.a, torre: ahora.torre, tipo: ahora.tipo, proyectil: ahora.id, punto: roca });
      else if (choque) golpes.push({ suceso: 'impacto', t, id: ahora.id, de: ahora.de, a: choque.nave.id, torre: ahora.torre, tipo: ahora.tipo, dano: ahora.dano, desde: choque.punto, atraviesa: undefined, emp: ahora.emp });
      else if (AR.proyectiles.caducado(ahora, reglas.proyectiles.caduca)) sucesos.push({ suceso: 'perdido', t, de: ahora.de, a: ahora.a, torre: ahora.torre, tipo: ahora.tipo, proyectil: ahora.id, punto: { x: ahora.x, y: ahora.y } });
      else vuelo.push(ahora);
    }
    return { golpes, sucesos, vuelo };
  },
  // dónde da en un asteroide un proyectil que va de `antes` a `ahora`, si da en uno antes que en el escudo de `choque` (o null)
  enRoca(antes, ahora, choque, asteroides) {
    const s = AR.geo.roca(antes, ahora, asteroides);
    if (s === null) return null;
    const largo = AR.geo.dist(antes, ahora);
    if (choque && largo > 0 && AR.geo.dist(antes, choque.punto) / largo <= s) return null;
    return { x: antes.x + (ahora.x - antes.x) * s, y: antes.y + (ahora.y - antes.y) * s };
  },
  // mueve los proyectiles un paso (los guiados siguen a su blanco si vive) y resuelve qué pasa con cada uno. Devuelve los sucesos de
  // derribos y pérdidas, los golpes que llegan y los proyectiles que siguen en el aire
  vuela(naves, vuelo, reglas, t) {
    const vivas = naves.filter(n => n.viva);
    const volando = [...vuelo].sort((a, b) => AR.turno.cmp(a.id, b.id))
      .map(p => ({ antes: p, ahora: AR.proyectiles.avanza(p, vivas.find(n => n.id === p.a) || null, reglas.turno.paso) }));
    const derribos = AR.turno.derriba(vivas, volando, t);
    const llegan = AR.turno.llegan(vivas, derribos.quedan, reglas, t);
    return { sucesos: [...derribos.sucesos, ...llegan.sucesos], golpes: llegan.golpes, vuelo: llegan.vuelo };
  },

  // aplica los golpes y devuelve los sucesos: cada impacto o haz con su sector y lo que quitó, y las naves que caen. Se aplican por quién
  // dispara, con qué torre y con qué disparo, no por el orden de las naves
  aplica(naves, golpes) {
    const orden = [...golpes].sort((a, b) => AR.turno.cmp(a.de, b.de) || AR.turno.cmp(a.torre, b.torre) || AR.turno.cmp(a.id, b.id));
    return orden.flatMap(g => {
      const blanco = naves.find(n => n.id === g.a);
      return AR.turno.recibe(blanco, AR.turno.esquivado(blanco, g));
    });
  },
  // el golpe de un proyectil contra una nave que esquiva (motores a tope) pierde esa parte de su daño; los instantáneos no se esquivan
  esquivado(blanco, g) {
    const parte = g.instantaneo ? 0 : blanco.esquiva;
    return parte > 0 ? { ...g, dano: g.dano * (1 - parte) } : g;
  },
  // un golpe sobre una nave: su suceso (con el EMP, si lo lleva, aplicado al sector tocado), el de un módulo que se rompe o se aturde
  // ('averia', con su hueco y `roto` o `aturdido`) y el de su caída si cae
  recibe(blanco, g) {
    const antes = blanco.viva;
    const r = blanco.recibe(g.dano, g.tipo, g.desde, g.atraviesa).valor;
    const aturdido = g.emp > 0 && blanco.viva ? blanco.aturde(r.sector, g.emp) : -1;
    const sucesos = [{ suceso: g.suceso, t: g.t, de: g.de, a: g.a, torre: g.torre, proyectil: g.id, tipo: g.tipo, sector: r.sector, quitado: r.quitado, emp: g.emp, ...(g.instantaneo && { instantaneo: true }) }];
    if (r.averia && r.averia.roto) sucesos.push({ suceso: 'averia', t: g.t, nave: blanco.id, hueco: r.averia.hueco, roto: true });
    if (aturdido >= 0) sucesos.push({ suceso: 'averia', t: g.t, nave: blanco.id, hueco: aturdido, aturdido: true });
    if (antes && !blanco.viva) sucesos.push({ suceso: 'destruida', t: g.t, nave: blanco.id });
    return sucesos;
  },

  // el fuego de apoyo de la estación (ADR 351) en el instante t: si cae en este paso (el de reglas.apoyo.instante) y la estación sigue viva, un golpe a cada nave viva
  // de otro bando dentro de su zona, desde la estación, y el suceso del bombardeo para animarlo. Devuelve { golpes, sucesos }
  apoyo(naves, apoyo, t, paso) {
    const de = apoyo && naves.find(n => n.id === apoyo.de);
    if (!de || !de.viva || Math.round(t / paso) !== Math.round(apoyo.instante / paso)) return { golpes: [], sucesos: [] };   // sin estación no hay apoyo
    const dentro = naves.filter(n => n.viva && n.bando !== apoyo.bando && AR.geo.dist(n, apoyo.zona) <= apoyo.zona.radio);
    const golpes = dentro.map(n => ({ suceso: 'apoyo', t, id: `${apoyo.de}:apoyo`, de: apoyo.de, a: n.id, torre: -1, tipo: apoyo.tipo, dano: apoyo.dano,
      desde: { x: de.x, y: de.y }, atraviesa: undefined, emp: 0, instantaneo: true }));
    return { golpes, sucesos: [{ suceso: 'bombardeo', t, de: apoyo.de, punto: { x: apoyo.zona.x, y: apoyo.zona.y }, radio: apoyo.zona.radio }] };
  },
  // un paso del turno: seguir al blanco, mover, recargar torres, escudo y antimisiles, reparar (la nave taller), chocar, volar los proyectiles, sostener haces y
  // ráfagas, disparar y aplicar. `vuelo` = los proyectiles en el aire al empezar el paso. Devuelve { sucesos, vuelo } con los de ese
  // instante y los proyectiles en el aire al acabar
  paso(naves, reglas, t, vuelo = []) {
    const turno = reglas.turno;
    const vivas = naves.filter(n => n.viva);
    for (const n of vivas) n.sigue(AR.turno.prioritario(n, naves));   // todas miran a la misma foto, sin ventaja por el orden
    for (const n of vivas) {
      n.mueve(turno.paso, reglas.movimiento, reglas.mapa);
      n.enfria(turno.paso);
      n.recarga(turno.paso, reglas.escudo);
    }
    const reparaciones = AR.taller.repara(vivas, turno.paso, t);   // antes de los golpes: lo reparado ya cuenta en este paso
    const choques = AR.choques.resuelve(vivas, { ...reglas.choques, radioEscudo: reglas.escudo.radio }, t);
    const aire = AR.turno.vuela(naves, vuelo, reglas, t);
    const rocas = reglas.asteroides || [];
    const enCurso = naves.filter(n => n.viva).flatMap(n => AR.turno.enCursoDe(n, naves, t, turno.paso, rocas));
    const nuevos = naves.filter(n => n.viva && n.fuego).flatMap(n => AR.turno.disparosDe(n, naves, t, rocas));   // una nave que cae en un choque ya no dispara, ni la que tiene el fuego apagado
    const salen = AR.turno.salen([...enCurso, ...nuevos]);
    const apoyo = AR.turno.apoyo(naves, reglas.apoyo, t, turno.paso);
    const golpes = AR.turno.aplica(naves, [...aire.golpes, ...salen.golpes, ...apoyo.golpes]);
    return { sucesos: [...reparaciones, ...choques, ...aire.sucesos, ...apoyo.sucesos, ...golpes], vuelo: [...aire.vuelo, ...salen.nuevos] };
  },
  // la chatarra de un paso: cada nave que ha caído deja su pieza y las naves del jugador recogen las que tienen a su alcance. Devuelve los
  // sucesos de lo recogido
  chatarra(naves, chatarra, sucesos, t) {
    for (const s of sucesos.filter(x => x.suceso === 'destruida')) chatarra.deja(naves.find(n => n.id === s.nave));
    return chatarra.recoge(naves, t);
  },
  // ejecuta el turno entero sobre las naves (las cambia) con los proyectiles que ya estaban en el aire (al empezar actúa lo que el capitán
  // hace de golpe y al acabar su habilidad empieza a contar la espera), y devuelve { cuadros, sucesos,
  // vuelos, restos, proyectiles }: una foto de las naves, otra de los proyectiles y otra de la chatarra en el mapa por paso, y los
  // proyectiles que siguen en el aire al acabar; al acabar, las órdenes que siguen a un blanco se quedan mirando a donde acabó.
  // reglas = { turno, movimiento, choques, escudo, proyectiles } de las cifras; chatarra = AR.Chatarra del combate (o nada)
  ejecuta(naves, reglas, proyectiles = [], chatarra = null) {
    const turno = reglas.turno;
    const cuadros = [];
    const vuelos = [];
    const restos = [];
    const sucesos = [];
    let vuelo = proyectiles;
    for (const n of naves.filter(x => x.viva)) n.empiezaTurno();   // lo que hace el capitán al empezar (rellenar el escudo)
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      const r = AR.turno.paso(naves, reglas, i * turno.paso, vuelo);
      vuelo = r.vuelo;
      sucesos.push(...r.sucesos);
      if (chatarra) sucesos.push(...AR.turno.chatarra(naves, chatarra, r.sucesos, i * turno.paso));
      cuadros.push(naves.map(n => n.foto()));
      vuelos.push(vuelo.map(p => ({ ...p })));
      restos.push(chatarra ? chatarra.piezas : []);
    }
    for (const n of naves.filter(x => x.viva)) {
      n.sigue(AR.turno.prioritario(n, naves));   // la orden que sigue a un blanco queda mirando adonde acabó
    }
    for (const n of naves) n.acabaTurno();   // la habilidad que se usó empieza su espera
    return { cuadros, sucesos, vuelos, restos, proyectiles: vuelo };
  },
};
