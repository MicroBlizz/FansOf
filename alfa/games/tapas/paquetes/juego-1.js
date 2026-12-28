// Fans Of · paquete games/tapas/paquetes/juego-1.js (construir, ADR 276): 11 archivos; la tabla de líneas va en games/tapas/paquetes/juego-1.js.lineas.json
// Fans Of Tapas · datos · TEXTOS: los apodos de la cuenta final (desde cuántos puntos) y lo que dice el boquerón cuando vacila.
'use strict';
FT.APODOS = FT.congela([
  [0, 'Manazas de Cádiz'], [4000, 'Pinche de chiringuito'], [12000, 'Cortador de jamón'], [25000, 'Maestro del compás'], [45000, 'Duende con cuchillo'],
]);
FT.apodoDe = puntos => FT.APODOS.filter(a => puntos >= a[0]).pop()[1];
FT.VACILES = FT.congela({ lengua: '¡Lero lero!', guino: 'Casi, casi...', bosteza: 'Qué sueño...', abanico: 'Uf, qué calor', no: 'Que no, que no' });

;
// Fans Of Tapas · datos · NIVELES: los trozos de la canción y las cuatro dificultades, que son listas de trozos cada vez más largas. Cada
// trozo dura una frase (16 pulsos) y dice de qué grabación sale (`de`: 0 la canción, 1 los trozos de más), en qué pulso de ella empieza
// (`en`), cómo está el boquerón (`modo`), cada cuántos pulsos salta una tapa (`tapa`) y cuántas bolas trae (`fuerza`, de 0 a 2).
'use strict';
FT.TROZOS = (() => {
  const cancion = (n, modo, tapa, fuerza) => ({ de: 0, en: 4 + 16 * n, modo, tapa, fuerza });
  const mas = (n, modo, tapa, fuerza) => ({ de: 1, en: 1 + 18 * n, modo, tapa, fuerza });   // en la segunda grabación hay 2 pulsos de eco entre trozo y trozo
  return FT.congela({
    a1: cancion(0, 'normal', 8, 0), b1: cancion(1, 'normal', 8, 1), tablao: cancion(2, 'tablao', 8, 1), b2: cancion(3, 'normal', 4, 1),
    solo: cancion(4, 'solo', 2, 0), a2: cancion(5, 'normal', 4, 1), tablao2: cancion(6, 'tablao', 8, 1), final: cancion(7, 'normal', 4, 2),
    taconeo: mas(0, 'solo', 4, 0), falseta: mas(1, 'tablao', 8, 1), lento: mas(2, 'normal', 2, 0), alegre: mas(3, 'normal', 4, 1), duelo: mas(4, 'solo', 4, 1),
    sube1: mas(5, 'normal', 4, 2), sube2: mas(6, 'normal', 4, 2), arpegios: mas(7, 'solo', 2, 1), quieto: mas(8, 'tablao', 8, 0),
  });
})();
// `patrones`: en qué pulsos de cada 8 hay que cortar, para fuerza 0, 1 y 2
FT.NIVELES = FT.congela([
  { id: 'facil', nombre: 'Fácil', trozos: 'a1 b1 tablao b2 solo a2 tablao2 final'.split(' '),
    patrones: [[0, 4], [0, 2, 4, 6], [0, 2, 4, 6, 7]] },
  { id: 'normal', nombre: 'Normal', trozos: 'a1 b1 tablao b2 taconeo alegre falseta duelo solo a2 tablao2 final'.split(' '),
    patrones: [[0, 4], [0, 2, 4, 6], [0, 2, 3, 4, 6, 7]] },
  { id: 'dificil', nombre: 'Difícil', trozos: 'a1 b1 tablao b2 falseta duelo alegre solo lento b1 taconeo sube1 sube2 arpegios quieto a2 tablao2 final'.split(' '),
    patrones: [[0, 2, 4, 6], [0, 2, 4, 6, 7], [0, 1, 2, 4, 5, 6]] },
  { id: 'pesadilla', nombre: 'Pesadilla',
    trozos: ('a1 b1 tablao b2 taconeo alegre falseta duelo solo a2 lento b2 arpegios sube1 sube2 quieto tablao b2 taconeo duelo solo lento arpegios sube1 sube2 a2 tablao2 final').split(' '),
    patrones: [[0, 2, 4, 6], [0, 2, 3, 4, 6, 7], [0, 1, 2, 3, 4, 6, 7]] },
]);

;
// Fans Of Tapas · datos · CUCHILLOS: los que hay, en orden, y qué dificultad hay que superar para ganar cada uno (el primero es de serie).
// Solo cambian de aspecto. Sus modelos, con el mismo `id`, en js/adaptadores/escena/cuchillos.js.
'use strict';
FT.CUCHILLOS = FT.congela([
  { id: 'negro', nombre: 'Forjado negro' },
  { id: 'macheta', nombre: 'Macheta de carnicero', supera: 'normal' },
  { id: 'navaja', nombre: 'Navaja de Albacete', supera: 'dificil' },
]);

;
// Fans Of Tapas · datos · RESEÑAS: las que deja la clientela en la pizarra, todas buenas y escritas de antemano (los jugadores no escriben
// ninguna). Cada una: las estrellas que lleva, quién firma y qué dice.
'use strict';
FT.RESENAS = FT.congela([
  [2, 'Un guiri', 'No entendí nada, pero la aceituna muy rica.'],
  [2, 'Tito Paco', 'He visto cortar peor. Poco, pero he visto.'],
  [2, 'La del quinto', 'El pan, estupendo. El arte ya vendrá.'],
  [3, 'Un vecino', 'Se come bien y el pez se lo pasa mejor.'],
  [3, 'Mi suegra', 'No está mal, y eso en mi boca es mucho.'],
  [3, 'El cartero', 'Volveré, aunque solo sea por la tortilla.'],
  [4, 'Un guiri', 'Very olé. The fish was rude to me.'],
  [4, 'Cliente fijo', 'La tortilla, de diez. El pez se rió de mí.'],
  [4, 'Una despedida', 'Vinimos a por una ronda y cayeron nueve.'],
  [5, 'Abuela Pura', 'Qué arte cortando. Le he dado mi nieto en adopción.'],
  [5, 'Mi cuñado', 'No he encontrado ninguna pega. Estoy preocupado.'],
  [5, 'El boquerón', 'Aún estoy temblando. Volveré.'],
]);

;
// Fans Of Tapas · dominio · VIGÍA DEL SONIDO: la canción es el reloj de la partida, así que si el audio se para hay que saberlo. Puro: cada
// imagen se le dice si el motor está en marcha y por qué segundo va.
'use strict';
FT.creaVigia = (quieta = 0.12, parada = 0.5) => {
  let ultimo = null, quieto = 0;
  return {
    paso(dt, enMarcha, segundo) {
      quieto = enMarcha && segundo !== ultimo ? 0 : quieto + dt;
      ultimo = segundo;
    },
    get quieto() { return quieto > quieta; },   // no avanzar el compás: el audio no corre
    get parado() { return quieto > parada; },   // lleva así un rato: hay que pedir un toque
  };
};

;
// Fans Of Tapas · dominio · CARRIL: las bolas que dicen en qué pulso hay que cortar. Cada bola es { b, n, t, pasada }: su pulso, cómo se
// acertó (0 aún no, 1 bien, 2 clavada), los segundos desde que se resolvió y si se perdió. Puro: el pulso actual siempre llega de fuera.
'use strict';
FT.creaCarril = R => {
  let bolas = [];
  const viva = a => !a.n && !a.pasada;
  function cercana(pulso) {
    let mejor = null;
    for (const a of bolas) if (!a.n && (!mejor || Math.abs(pulso - a.b) < Math.abs(pulso - mejor.b))) mejor = a;
    return mejor;
  }
  return {
    get bolas() { return bolas; },
    viva,
    pon(b) { if (!bolas.some(a => a.b === b)) bolas.push({ b, n: 0, t: 0, pasada: false }); },
    // Juzga un toque contra su bola: n 2 clavado, 1 bien, 0 fuera; `error` en segundos (negativo, pronto)
    juzga(pulso) {
      const bola = cercana(pulso);
      if (!bola) return { n: 0, bola: null, error: -Infinity };
      const error = (pulso - bola.b) * R.pulso, lejos = Math.abs(error);
      return { n: lejos < R.clavado ? 2 : lejos < R.bien ? 1 : 0, bola, error };
    },
    // Avanza: quita las ya resueltas y devuelve cuántas se han escapado ahora
    pasa(pulso, dt) {
      let perdidas = 0;
      for (const a of bolas) {
        if (!viva(a)) a.t += dt;
        else if ((pulso - a.b) * R.pulso > R.perdida) { a.pasada = true; perdidas++; }
      }
      bolas = bolas.filter(a => a.t <= 0.3);
      return perdidas;
    },
    limpia() { bolas = []; },
  };
};

;
// Fans Of Tapas · dominio · GUION: qué pasa en cada pulso de la canción de un nivel (cómo está el boquerón, si entra una bola, si salta una
// tapa…), cuánto dura y de qué trozos de grabación se compone. Puro: el mismo pulso da siempre lo mismo.
'use strict';
FT.creaGuion = (R, nivel) => {
  const trozos = nivel.trozos.map(t => FT.TROZOS[t]), ultima = trozos.length - 1;
  const cierre = R.entrada + trozos.length * R.frase, final = cierre + R.cierre;   // el cierre son los acordes de después del último trozo
  const parte = b => Math.floor((b - R.entrada) / R.frase);
  const trozo = b => trozos[FT.cl(parte(b), 0, ultima)];
  const enFrase = b => (((b - R.entrada) % R.frase) + R.frase) % R.frase;   // en qué pulso de su frase cae, de 0 a 16
  function modo(b) {
    if (b < R.entrada) return 'normal';
    return b < cierre ? trozo(b).modo : 'solo';
  }
  // la bola que entra ahora por la derecha: la de dentro de `vista` pulsos
  function bola(b) {
    const q = b + R.vista + 1;
    if (q < 8 || q > final - 2) return null;
    return nivel.patrones[trozo(q).fuerza].includes(q % 8) ? q : null;
  }
  function saltaTapa(b) {
    if (b < 13 || b >= final - 8) return false;
    const cada = trozo(b).tapa;
    return b % cada === (cada > 2 ? 1 : 0);
  }
  // Qué suena: { de, desde, en, dura, eco } en pulsos. Los trozos seguidos de la misma grabación van de una vez, sin costura
  function sonidos() {
    const lista = [{ de: 0, desde: 0, en: 0, dura: R.entrada, eco: 0 }];
    const pon = (de, desde, en, dura) => {
      const u = lista[lista.length - 1];
      if (u.de === 0 && de === 0 && u.desde + u.dura === desde) u.dura += dura;
      else lista.push({ de, desde, en, dura, eco: de ? 2 : 0 });
    };
    trozos.forEach((t, i) => pon(t.de, t.en, R.entrada + i * R.frase, R.frase));
    pon(0, FT.TROZOS.final.en + R.frase, cierre, R.cierre + R.coleta);
    // el toque de gracia: la frase del final otra vez y sus primeros acordes para cerrar
    lista.push({ de: 0, desde: FT.TROZOS.final.en, en: gracia.desde, dura: R.gracia, eco: 0 }, { de: 0, desde: FT.TROZOS.final.en + R.frase, en: gracia.hasta, dura: 4, eco: 2 });
    return lista;
  }
  const gracia = { desde: final + R.coleta, hasta: final + R.coleta + R.gracia };   // entre qué pulsos se puede cortar al boquerón a tu gusto
  let bolas = 0;
  for (let b = 0; b < final; b++) if (bola(b) !== null) bolas++;
  return {
    final, gracia, bolas, parte, enFrase, modo, bola, saltaTapa, sonidos,
    cambiaSitio: b => modo(b) === 'normal' && b % 8 === 0,
    confeti: b => parte(b) >= ultima && b % 4 === 0,
    reverencia: b => enFrase(b) === 13 && modo(b) !== 'tablao',
    fiesta: b => parte(b) >= ultima,
  };
};

;
// Fans Of Tapas · dominio · PARTIDA: los puntos y el combo de una canción. No hay vidas: fallar solo rompe el combo. Cada acción devuelve
// lo que ha pasado como eventos con nombre ({ tipo: 'acierto' | 'pirueta' | 'pillado' | 'tajo' }), y quien la usa los dibuja y los hace sonar.
'use strict';
FT.creaPartida = (R, carril, guion) => {
  const s = { puntos: 0, combo: 0, mejor: 0, oles: 0, bien: 0, fallos: 0, tapas: 0, pillado: false };
  const multiplo = () => Math.min(R.combo.maximo, 1 + Math.floor(s.combo / R.combo.paso));

  // suma con el multiplicador de ahora; cada 8 aciertos, pirueta
  function suma(puntos, eventos) {
    s.puntos += Math.round(puntos * multiplo());
    s.combo++;
    s.mejor = Math.max(s.mejor, s.combo);
    if (s.combo % R.combo.paso === 0) eventos.push({ tipo: 'pirueta', sube: s.combo < R.combo.paso * R.combo.maximo });
    return eventos;
  }
  const loPilla = (j, pulso, cerca) => cerca > 0 && j.n === 2 && !s.pillado && s.combo >= R.pillar.combo && guion.enFrase(pulso) > R.pillar.desde && Math.abs(j.error) < R.pillar.margen;

  return {
    estado: s,
    get multiplo() { return multiplo(); },
    // Un toque ya juzgado y acertado; `cerca` va de 0 (lejos del pez) a 1 (rozándolo)
    acierta(j, pulso, cerca) {
      if (loPilla(j, pulso, cerca)) {
        s.pillado = true; s.oles++; s.puntos += R.puntos.pillado; s.combo++; s.mejor = Math.max(s.mejor, s.combo);
        return [{ tipo: 'pillado', puntos: R.puntos.pillado }];
      }
      if (j.n === 2) s.oles++; else s.bien++;
      return suma((j.n === 2 ? R.puntos.clavado : R.puntos.bien) + Math.round(R.puntos.cerca * cerca), [{ tipo: 'acierto', n: j.n }]);
    },
    falla() { s.fallos++; s.combo = 0; },
    pierdeBola() { const tenia = s.combo > 0; s.combo = 0; return tenia; },
    cortaTapa() { s.tapas++; return suma(R.puntos.tapa, []); },
    cortaAdornos(n) { s.puntos += R.puntos.adorno * n; },
    // varias tapas con el mismo dedo sin levantarlo
    tajo(n) { if (n < 2) return []; s.puntos += R.puntos.tajo * n; return [{ tipo: 'tajo', n }]; },
  };
};

;
// Fans Of Tapas · dominio · PRÁCTICA: enseñar jugando. Paso 0, cortar tres veces con la bola; paso 1, partir dos tapas; y a jugar. Aquí no
// se puede perder. pulso(b, hayTapa) devuelve lo que toca en ese pulso: 'palma', 'fuerte', 'lanza', 'conseguido' o 'acaba'.
'use strict';
FT.creaPractica = (R, carril) => {
  const s = { paso: 0, toques: 0, cortes: 0, fin: 0, siguiente: 0 };
  function ensenaToque(b) {
    if (s.toques >= R.practica.toques) { s.paso = 1; carril.limpia(); s.siguiente = b + 2; }
    else if (b >= 0 && b % 4 === 0) carril.pon(b + R.vista + 1);
    return [];
  }
  function ensenaCorte(b, hayTapa) {
    if (s.cortes >= R.practica.cortes) { s.fin = b + 4; return ['conseguido']; }
    if (b < s.siguiente || hayTapa) return [];
    s.siguiente = b + 3;
    return ['lanza'];
  }
  return {
    estado: s,
    get faltan() { return s.paso ? { hechos: s.cortes, total: R.practica.cortes } : { hechos: s.toques, total: R.practica.toques }; },
    toca() { if (!s.paso) s.toques++; },
    corta() { if (s.paso) s.cortes++; },
    pulso(b, hayTapa) {
      if (s.fin) return b >= s.fin ? ['acaba'] : [];
      return [(b + 1) % 4 === 2 ? 'fuerte' : 'palma', ...(s.paso ? ensenaCorte(b, hayTapa) : ensenaToque(b))];
    },
  };
};

;
// Fans Of Tapas · dominio · PREMIOS: los jamones (de 0 a 3) que gana una partida y qué dificultades y qué
// cuchillos abre. Puro. `ganados` es siempre { idDeNivel: jamones }.
'use strict';
FT.jamonesDe = (s, bolas, R) => {
  const nota = (s.oles + s.bien * R.premio.bien - s.fallos * R.premio.fallo) / bolas;   // 1 sería clavarlas todas
  return R.premio.notas.filter(n => nota >= n).length;
};
FT.superado = (id, ganados, R) => (ganados[id] || 0) >= R.premio.abre;
FT.nivelAbierto = (i, ganados, R) => i === 0 || FT.superado(FT.NIVELES[i - 1].id, ganados, R);   // el primero, siempre
FT.cuchillosGanados = (ganados, R) => FT.CUCHILLOS.filter(c => !c.supera || FT.superado(c.supera, ganados, R));

;
// Fans Of Tapas · dominio · BAR: el nombre del bar (las mismas letras y largos que acepta el servidor, servidor/354-tapas-ranking.sql; las
// palabras feas solo las mira él), las estrellas de una partida y qué reseña le toca a un bar. Puro.
'use strict';
FT.BAR = FT.congela({ minimo: 3, maximo: 18, logos: 10 });
FT.nombreDeBar = texto => {
  const n = String(texto || '').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, FT.BAR.maximo).trim();
  return n.length >= FT.BAR.minimo ? n : null;
};
FT.estrellasDe = jamones => 2 + jamones;
// siempre la misma para el mismo bar y el mismo `vez`; `nota` es la media de estrellas
FT.resenaDe = (nombre, nota, vez = 0) => {
  const estrellas = FT.cl(Math.round(nota), 2, 5), suyas = FT.RESENAS.filter(r => r[0] === estrellas);
  const semilla = [...nombre].reduce((a, l) => a + l.codePointAt(0), vez);
  const [, autor, texto] = suyas[semilla % suyas.length];
  return { estrellas, autor, texto };
};
