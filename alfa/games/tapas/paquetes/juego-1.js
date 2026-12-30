// Fans Of · paquete games/tapas/paquetes/juego-1.js (construir, ADR 276): 21 archivos; la tabla de líneas va en games/tapas/paquetes/juego-1.js.lineas.json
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
  { id: 'facil', nombre: 'Fácil', tabla: 'facil2', trozos: 'a1 b1 tablao b2 solo a2 tablao2 final'.split(' '),
    patrones: [[0, 4], [0, 2, 4, 6], [0, 2, 4, 6, 7]], rafagas: [{ en: 8, golpes: 2 }] },
  { id: 'normal', nombre: 'Normal', tabla: 'normal2', trozos: 'a1 b1 tablao b2 taconeo alegre falseta duelo solo a2 tablao2 final'.split(' '),
    patrones: [[0, 4], [0, 2, 4, 6], [0, 2, 3, 4, 6, 7]], rafagas: [{ en: 4, golpes: 2 }, { en: 12, golpes: 2 }] },
  { id: 'dificil', nombre: 'Difícil', tabla: 'dificil2', trozos: 'a1 b1 tablao b2 falseta duelo alegre solo lento b1 taconeo sube1 sube2 arpegios quieto a2 tablao2 final'.split(' '),
    patrones: [[0, 2, 4, 6], [0, 2, 4, 6, 7], [0, 1, 2, 4, 5, 6]], rafagas: [{ en: 4, golpes: 2 }, { en: 12, golpes: 3 }] },
  { id: 'pesadilla', nombre: 'Pesadilla', tabla: 'pesadilla3',
    trozos: ('a1 b1 tablao b2 taconeo alegre falseta duelo solo a2 lento b2 arpegios sube1 sube2 quieto tablao b2 taconeo duelo solo lento arpegios sube1 sube2 a2 tablao2 final').split(' '),
    // la canción acaba un 15 % más rápida. `pizarra`: con qué nombre se guardan en el móvil su récord y sus jamones; `tabla`: su clasificación en el servidor
    patrones: [[0, 2, 3, 4, 6, 7], [0, 1, 2, 3, 4, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]], acelera: 1.15, pizarra: 'pesadilla2', rafagas: [{ en: 2, golpes: 3 }, { en: 8, golpes: 2 }, { en: 12, golpes: 3 }] },
]);
// el nombre de un nivel en lo guardado en el móvil, y el de su clasificación en el servidor: cambia cuando se puntúa de otra forma, sin
// borrar los récords ni los jamones de nadie
FT.pizarraDe = id => (FT.NIVELES.find(n => n.id === id) || {}).pizarra || id;
FT.tablaDe = id => (FT.NIVELES.find(n => n.id === id) || {}).tabla || id;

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
// ninguna). Cada una: las estrellas que lleva, quién firma y qué dice. Hay más de veinte por nota para que una pizarra no repita ninguna.
// Su inglés, en idioma/en-resenas.js.
'use strict';
FT.RESENAS = FT.congela([
  [2, 'Un guiri', 'No entendí nada, pero la aceituna muy rica.'],
  [2, 'Tito Paco', 'He visto cortar peor. Poco, pero he visto.'],
  [2, 'La del quinto', 'El pan, estupendo. El arte ya vendrá.'],
  [2, 'Mi suegra', 'El sitio tiene encanto. Lo tenía antes de que llegaras.'],
  [2, 'Mi cuñado', 'Yo lo cortaría mejor, pero hoy no he traído la muñeca.'],
  [2, 'El cartero', 'He venido a traer una carta y me han tirado una croqueta.'],
  [2, 'El gato del bar', 'Cae mucha comida al suelo. Cinco bigotes.'],
  [2, 'El niño de la Loli', 'Mola. Mi madre corta peor y no le pongo nota.'],
  [2, 'El fontanero', 'Vuelvo el lunes. O el jueves. O no, pero muy majos.'],
  [2, 'Un guiri', 'I asked for a paella. They gave me a fan. Nice fan.'],
  [2, 'El guardia', 'La tortilla estaba mal aparcada, pero buena.'],
  [2, 'El cura', 'He rezado por el jamón. Sigue entero.'],
  [2, 'Un vecino', 'Se oye la música desde casa. Ya me la sé.'],
  [2, 'Un crítico', 'Una propuesta valiente. No diré más.'],
  [2, 'La peña del dominó', 'Se nos ha enfriado el café, pero qué risas.'],
  [2, 'Mi ex', 'Sigues sin llegar a tiempo, pero la tapa bien.'],
  [2, 'Cliente fijo', 'Hoy no era tu día. La cerveza sí.'],
  [2, 'Abuela Pura', 'Hijo, come algo, que así no se puede cortar.'],
  [2, 'Mi jefe', 'Voluntad hay. Puntería, en pedido.'],
  [2, 'El boquerón', 'Gracias por fallar. De corazón.'],
  [2, 'Una despedida', 'La novia se ha dormido, pero con buena cara.'],
  [2, 'Tito Paco', 'En mis tiempos se cortaba con la mirada.'],
  [2, 'La del quinto', 'No me quejo. Bueno, sí, pero poquito.'],
  [2, 'Mi cuñado', 'Te doy dos porque me has invitado.'],
  [3, 'Un vecino', 'Se come bien y el pez se lo pasa mejor.'],
  [3, 'Mi suegra', 'No está mal, y eso en mi boca es mucho.'],
  [3, 'El cartero', 'Volveré, aunque solo sea por la tortilla.'],
  [3, 'Tito Paco', 'Corta con gracia. Poca, pero suya.'],
  [3, 'El fontanero', 'Trabajo fino. Sin factura, como a mí me gusta.'],
  [3, 'Un guiri', 'The chorizo was flying. Is this normal in Spain?'],
  [3, 'El gato del bar', 'He cazado un calamar al vuelo. Repetiré.'],
  [3, 'El niño de la Loli', 'De mayor quiero ser cuchillo.'],
  [3, 'El cura', 'El ritmo, discutible. La empanadilla, un milagro.'],
  [3, 'El guardia', 'Exceso de velocidad con el cuchillo. Se lo perdono.'],
  [3, 'Un crítico', 'Hay técnica. Hay aceituna. Hay esperanza.'],
  [3, 'La peña del dominó', 'Hemos apostado el café a tu favor. A ratos.'],
  [3, 'Mi jefe', 'Para ser lunes, aceptable.'],
  [3, 'Abuela Pura', 'Muy apañado. Le falta un hervor, como al arroz.'],
  [3, 'La del quinto', 'He bajado en bata y no me arrepiento.'],
  [3, 'Mi cuñado', 'Eso lo hago yo con los ojos cerrados. Algún día.'],
  [3, 'Una despedida', 'Tres estrellas y el teléfono del camarero.'],
  [3, 'Mi ex', 'Has mejorado. No te hagas ilusiones.'],
  [3, 'Cliente fijo', 'Lo de siempre: bueno, bonito y con aplausos.'],
  [3, 'El boquerón', 'Me he librado por poco. Emocionante.'],
  [3, 'Un vecino', 'La siesta, perdida. La ración, ganada.'],
  [3, 'El cartero', 'Aquí los perros no muerden. Las tapas vuelan.'],
  [3, 'Tito Paco', 'Con dos vasitos más, pongo cuatro.'],
  [3, 'Mi suegra', 'Se nota que alguien te ha enseñado. No sería mi hija.'],
  [4, 'Un guiri', 'Very olé. The fish was rude to me.'],
  [4, 'Cliente fijo', 'La tortilla, de diez. El pez se rió de mí.'],
  [4, 'Una despedida', 'Vinimos a por una ronda y cayeron nueve.'],
  [4, 'Mi suegra', 'Casi perfecto. El casi soy yo, que soy así.'],
  [4, 'Tito Paco', 'Ese corte lo enmarco y lo pongo en el comedor.'],
  [4, 'La del quinto', 'He dejado el puchero al fuego por verlo. Huele raro.'],
  [4, 'El cartero', 'He repartido la noticia por todo el barrio.'],
  [4, 'El fontanero', 'Ni una fuga de ritmo. Profesional.'],
  [4, 'El gato del bar', 'No ha caído casi nada. Muy bien tú, muy mal yo.'],
  [4, 'El niño de la Loli', 'He aplaudido tanto que se me ha caído el chupete de reserva.'],
  [4, 'El cura', 'Esto no puede ser natural. Lo consultaré.'],
  [4, 'El guardia', 'Circulen. Yo me quedo.'],
  [4, 'Un crítico', 'Vine a destrozarlo y he repetido postre.'],
  [4, 'La peña del dominó', 'Hemos dejado la partida a medias. Histórico.'],
  [4, 'Mi jefe', 'Vale por el aumento. No habrá aumento.'],
  [4, 'Abuela Pura', 'Qué manos. Para pelar ajos te quiero yo.'],
  [4, 'Mi cuñado', 'Se lo he enseñado yo. No preguntéis cuándo.'],
  [4, 'Mi ex', 'Ahora sí que tienes ritmo. Qué casualidad.'],
  [4, 'El boquerón', 'Me he visto en el plato. He reflexionado.'],
  [4, 'Un vecino', 'He llamado para quejarme del ruido y he reservado.'],
  [4, 'Una despedida', 'La novia quiere casarse aquí. El novio no sabe nada.'],
  [4, 'Un guiri', 'My new dream: live under this table.'],
  [4, 'Cliente fijo', 'Hasta las croquetas parecían contentas de caer.'],
  [4, 'Tito Paco', 'Un poco más y te sacan a hombros.'],
  [5, 'Abuela Pura', 'Qué arte cortando. Le he dado mi nieto en adopción.'],
  [5, 'Mi cuñado', 'No he encontrado ninguna pega. Estoy preocupado.'],
  [5, 'El boquerón', 'Aún estoy temblando. Volveré.'],
  [5, 'Mi suegra', 'Me ha gustado. Que no salga de aquí.'],
  [5, 'Tito Paco', 'Con ese compás se te perdona hasta la herencia.'],
  [5, 'Un guiri', 'I cancelled my flight. I live here now.'],
  [5, 'Un crítico', 'Le daría seis, pero el jefe de redacción no me deja.'],
  [5, 'La del quinto', 'He colgado el delantal. Ya no tiene sentido cocinar.'],
  [5, 'El cartero', 'Han llegado cartas de pueblos pidiendo mesa.'],
  [5, 'El fontanero', 'He llegado puntual. Así de bueno es el sitio.'],
  [5, 'El gato del bar', 'He decidido ser su gato para siempre.'],
  [5, 'El niño de la Loli', 'Le he cambiado mis cromos por una foto.'],
  [5, 'El cura', 'El domingo la misa será aquí.'],
  [5, 'El guardia', 'He puesto una multa por abuso de arte.'],
  [5, 'La peña del dominó', 'Nos cambiamos de bar. A este. Para siempre.'],
  [5, 'Mi jefe', 'No ha ido hoy a trabajar y lo entiendo.'],
  [5, 'Mi ex', 'Vuelve conmigo. O al menos invítame.'],
  [5, 'Una despedida', 'La boda se ha suspendido. Nos quedamos a vivir.'],
  [5, 'Cliente fijo', 'Treinta años viniendo y hoy he llorado.'],
  [5, 'Un vecino', 'El ayuntamiento quiere poner una placa. Yo pongo el clavo.'],
  [5, 'El boquerón', 'Cortado así, da gusto.'],
  [5, 'Abuela Pura', 'En mi pueblo ya te habrían puesto una calle.'],
  [5, 'Mi suegra', 'Retiro todo lo que dije en la boda.'],
  [5, 'Mi cuñado', 'Somos familia. Lo repito por si no quedó claro.'],
]);

;
// Fans Of Tapas · datos · GUÍA: las páginas del «Cómo se juega» de la barra en espejo, una idea por página: título, texto y su foto
// (img/guia/<foto>.webp, sacada del propio juego).
'use strict';
FT.GUIA = FT.congela([
  { foto: 'ritmo', titulo: 'El ritmo', texto: 'Las marcas entran por los dos lados y se juntan en el centro. Actúa justo cuando se junten.' },
  { foto: 'golpe', titulo: 'Marca grande: golpe', texto: 'Toca la pantalla y cae el cuchillo. Deslizar también vale. Si lo clavas, ¡Olé!; si casi, Bien.' },
  { foto: 'corte', titulo: 'Marca pequeña: corte', texto: 'Salta una comida: córtala deslizando o toca la pantalla cuando el aro la toque. Vale lo mismo.' },
  { foto: 'dobles', titulo: 'Dobles y triples', texto: 'Si van unidas por una tira, son seguidas y siempre de golpe: un toque por cada una.' },
  { foto: 'zapateado', titulo: 'Zapateado', texto: 'Cuando la barra se ponga dorada, toca todo lo rápido que puedas. Cada golpe suma.' },
  { foto: 'tajo', titulo: 'De un tajo', texto: 'Corta varias comidas sin levantar el dedo y te llevas puntos de más. Los adornos de la mesa también se cortan.' },
  { foto: 'guindilla', titulo: 'La guindilla', texto: 'La que va en llamas es una trampa. No la cortes o adiós al combo.' },
  { foto: 'boqueron', titulo: 'El boquerón', texto: 'Esquiva tus golpes y se burla. Cuanto más cerca le caiga el cuchillo, más puntos.' },
  { foto: 'combo', titulo: 'El combo', texto: 'Cada 8 aciertos seguidos tus puntos se multiplican más, hasta x5. Un fallo lo rompe.' },
  { foto: 'pillado', titulo: 'Pillar al boquerón', texto: 'Con 24 de combo, clávale un golpe encima al final de una frase, cuando hace la reverencia: 5.000 puntos.' },
  { foto: 'bandera', titulo: 'Bandera blanca', texto: 'Al acabar la canción se rinde. Dos cortes y va al plato; si no le cortas, se escapa.' },
  { foto: 'jamones', titulo: 'Los jamones', texto: 'Ganas de 0 a 3 según tu ritmo. Con 2 se abre la siguiente dificultad.' },
  { foto: 'premios', titulo: 'Los premios', texto: 'Al superar dificultades ganas cuchillos y barras del ritmo nuevas. La barra se cambia en Opciones.' },
  { foto: 'bar', titulo: 'Tu bar', texto: 'Ponle nombre y logo a tu bar en Ranking y compite con los demás.' },
]);

;
// Fans Of Tapas · dominio · COMPÁS: cuántos segundos dura cada pulso. La canción puede ir acelerando: `cortes` es [[pulso, velocidad]…] y
// desde cada corte se va a esa velocidad (1 es la de la grabación). Puro: solo pasa de pulsos a segundos y al revés.
'use strict';
FT.creaCompas = (dura, cortes = []) => {
  const tramos = [{ p: 0, t: 0, v: 1 }];
  for (const [p, v] of cortes) { const a = tramos[tramos.length - 1]; tramos.push({ p, t: a.t + ((p - a.p) * dura) / a.v, v }); }
  const tramo = (campo, x) => tramos.reduce((u, t) => (x >= t[campo] ? t : u), tramos[0]);
  return {
    cortes,
    en(pulso) { const t = tramo('p', pulso); return t.t + ((pulso - t.p) * dura) / t.v; },
    pulso(segundos) { const t = tramo('t', segundos); return t.p + ((segundos - t.t) * t.v) / dura; },
    velocidad: pulso => tramo('p', pulso).v,
    dura: pulso => dura / tramo('p', pulso).v,
  };
};

;
// Fans Of Tapas · dominio · COMIDA: qué salta en cada turno, igual para todo el mundo. La suerte sale de una semilla (la dificultad y el
// turno), no del azar del aparato: dos móviles con la misma canción ven la misma tapa, en el mismo sitio y con el mismo giro.
'use strict';
FT.dado = semilla => {   // como Math.random, pero repetible
  let a = [...semilla].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
// cada cuántas tapas cae la guindilla trampa, y en cuál del grupo
FT.GUINDILLA = Object.freeze({ cada: 7, en: 4 });
// { indice: qué tapa de `total`, guindilla, dado }. Salen en bolsa barajada: ninguna se repite en la misma vuelta (la guindilla ocupa el sitio de la que tocaba)
FT.repartoDe = (nivel, turno, total) => {
  const vuelta = Math.floor(turno / total), azar = FT.dado(`${nivel}:bolsa:${vuelta}`);
  const bolsa = Array.from({ length: total }, (_, i) => [azar(), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  return { indice: bolsa[turno % total], guindilla: turno % FT.GUINDILLA.cada === FT.GUINDILLA.en, dado: FT.dado(`${nivel}:${turno}`) };
};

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
// acertó (0 aún no, 1 bien, 2 clavada), los segundos desde que se resolvió y si se perdió. `corte`: se corta deslizando (barra en espejo). Puro: el pulso actual siempre llega de fuera.
'use strict';
FT.creaCarril = (R, dura = () => R.pulso) => {   // dura(pulso): segundos que dura ahí un pulso
  let bolas = [];
  const viva = a => !a.n && !a.pasada;
  function cercana(pulso, corte) {
    let mejor = null;
    for (const a of bolas) if (!a.n && (corte === null || a.corte === corte) && (!mejor || Math.abs(pulso - a.b) < Math.abs(pulso - mejor.b))) mejor = a;
    return mejor;
  }
  return {
    get bolas() { return bolas; },
    viva,
    pon(b, corte = false) { if (!bolas.some(a => a.b === b)) bolas.push({ b, n: 0, t: 0, pasada: false, corte }); },
    // Juzga un toque contra su bola: n 2 clavado, 1 bien, 0 fuera; `error` en segundos (negativo, pronto)
    // corte: solo contra las de cortar (true) o las de golpe (false); null, contra todas
    juzga(pulso, corte = null) {
      const bola = cercana(pulso, corte);
      if (!bola) return { n: 0, bola: null, error: -Infinity };
      const error = (pulso - bola.b) * dura(pulso), lejos = Math.abs(error);
      return { n: lejos < R.clavado ? 2 : lejos < R.bien ? 1 : 0, bola, error };
    },
    // Avanza: quita las ya resueltas y devuelve cuántas se han escapado ahora
    pasa(pulso, dt) {
      let perdidas = 0;
      for (const a of bolas) {
        if (!viva(a)) a.t += dt;
        else if ((pulso - a.b) * dura(pulso) > R.perdida) { a.pasada = true; perdidas++; }
      }
      bolas = bolas.filter(a => a.t <= 0.3);
      return perdidas;
    },
    // la bola que se había dado por cortada vuelve al carril: aquel toque no contaba
    devuelve(bola) { bola.n = 0; bola.t = 0; },
    limpia() { bolas = []; },
  };
};

;
// Fans Of Tapas · dominio · MARCAS de la barra en espejo: cuáles son de golpe (grandes, de cuchillo) y cuáles de cortar
// (pequeñas: salta una comida). Todas valen igual tocando que deslizando. También dice dónde sale esa comida y qué pasa cuando un tajo la alcanza. Puro.
'use strict';
// en los trozos en que antes llovían tapas, hay una marca cada dos pulsos
FT.patronEspejo = (patron, trozo) => (trozo.tapa === 2 ? [...new Set([...patron, 0, 2, 4, 6])] : patron);
FT.creaMarcas = ({ espejo, todas, nivel, enFrase, trozo }) => {
  const AIRE = 2;      // pulsos que hay como poco entre un corte y el siguiente: deslizar pide más sitio que tocar
  const REMATE = 14;   // en el final de la frase, tras la reverencia, siempre golpe: es cuando se puede pillar al boquerón (R.pillar.desde)
  // el doble o triple al que pertenece: cuántas van antes y cuántas son; si va sola, null
  function grupo(q) {
    const r = nivel.rafagas.find(g => enFrase(q) >= g.en && enFrase(q) <= g.en + (g.golpes - 1) / 2);
    return r ? { i: (enFrase(q) - r.en) * 2, n: r.golpes } : null;
  }
  // en los dobles y triples nunca, ni pegado a ellos
  function puedeCorte(q) {
    if (!espejo || grupo(q) || todas.has(q - 0.5) || todas.has(q + 0.5) || enFrase(q) === REMATE) return false;
    const t = trozo(q), tranquilo = t.tapa === 2 || nivel.patrones[t.fuerza].length <= 2;
    return q % (tranquilo ? 8 : 4) !== 0;
  }
  const cortes = [];
  for (const q of [...todas].filter(puedeCorte).sort((a, b) => a - b)) if (!cortes.length || q - cortes[cortes.length - 1] >= AIRE) cortes.push(q);
  return { esCorte: q => cortes.includes(q), grupo, cortes, turno: q => cortes.indexOf(q) };
};
// dónde está la comida en su pulso, en la mesa: una a cada lado
FT.sitioDeCorte = (turno, dado) => ({ x: (turno % 2 ? 1 : -1) * (0.8 + dado() * 1.9), alto: 0.1 + dado() * 1.2 });
// Un dedo que baja, ya juzgado por el carril: 'cuenta', 'espera' (algo pronto a por una comida: puede ser el principio de un tajo que la
// cruce mejor, y si no la cruza cuenta igual) o null (fuera de compás)
FT.juzgaDedo = j => {
  if (!j.n) return null;
  return j.bola.corte && j.n === 1 && j.error < 0 ? 'espera' : 'cuenta';
};
// Un tajo pasa por la comida de una marca: 'corta', 'pronto' (rompe el combo y ese tajo ya no vale), 'tarde' (se parte sin puntos) o null
// (no pasa nada). error: segundos respecto a su pulso; tajo: { muerto, cortes }; hayOtra: hay otra marca de cortar en su momento
FT.juzgaTajo = (error, tajo, hayOtra, R) => {
  if (error >= R.bien) return 'tarde';
  if (tajo.muerto) return null;
  if (error > -R.bien) return 'corta';
  return error > -R.espejo.pronto && !tajo.cortes && !hayOtra ? 'pronto' : null;
};

;
// Fans Of Tapas · dominio · GUION: qué pasa en cada pulso de la canción de un nivel (cómo está el boquerón, si entra una bola, si salta una
// tapa…), cuánto dura y de qué trozos de grabación se compone. Puro: el mismo pulso da siempre lo mismo.
'use strict';
// Lleva dobles y triples a compás (`rafagas` del nivel) y dos zapateados sin bolas ni tapas.
// `espejo`: las reglas de la barra en espejo, con marcas de golpe y marcas de cortar (dominio/marcas.js).
FT.creaGuion = (R, nivel, espejo = false) => {
  const trozos = nivel.trozos.map(t => FT.TROZOS[t]), ultima = trozos.length - 1;
  const cierre = R.entrada + trozos.length * R.frase, final = cierre + R.cierre;   // el cierre son los acordes de después del último trozo
  const parte = b => Math.floor((b - R.entrada) / R.frase);
  const trozo = b => trozos[FT.cl(parte(b), 0, ultima)];
  const enFrase = b => (((b - R.entrada) % R.frase) + R.frase) % R.frase;   // en qué pulso de su frase cae, de 0 a 16
  const redobles = [Math.floor(trozos.length * 0.4), trozos.length - 2].map(i => {
    const desde = R.entrada + i * R.frase + R.zapateado.en;
    return { desde, hasta: desde + R.zapateado.dura };
  });
  const enRedoble = (b, antes, despues) => redobles.some(r => b >= r.desde - antes && b < r.hasta + despues);
  // las bolas que entran ahora: la del patrón y el doble o triple que caiga en ese pulso de la frase
  function bolasDe(b) {
    const q = b + R.vista + 1, sola = bola(b), lista = sola === null ? [] : [sola];
    if (q < 8 || q > final - 2) return lista;
    const r = nivel.rafagas.find(g => g.en === enFrase(q));
    if (r) for (let i = 0; i < r.golpes; i++) if (!lista.includes(q + i / 2)) lista.push(q + i / 2);
    return lista.filter(x => !enRedoble(x, 1, 1) && x <= final - 2);
  }
  function modo(b) {
    if (b < R.entrada) return 'normal';
    return b < cierre ? trozo(b).modo : 'solo';
  }
  // la bola que entra ahora por la derecha: la de dentro de `vista` pulsos
  function bola(b) {
    const q = b + R.vista + 1;
    if (q < 8 || q > final - 2) return null;
    const t = trozo(q), patron = nivel.patrones[t.fuerza];
    return (espejo ? FT.patronEspejo(patron, t) : patron).includes(q % 8) ? q : null;
  }
  function saltaTapa(b) {
    if (b < 13 || b >= final - 8 || enRedoble(b, 4, 0)) return false;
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
  // la canción acelera frase a frase hasta `acelera`; en los acordes del final vuelve a su paso
  const cortes = nivel.acelera ? trozos.map((t, i) => [R.entrada + i * R.frase, 1 + (nivel.acelera - 1) * (i / ultima)]).concat([[cierre, 1]]) : [];
  const saltos = Array.from({ length: Math.ceil(final) }, (_, b) => b).filter(saltaTapa);
  const todas = new Set();
  for (let b = 0; b < final; b++) for (const x of bolasDe(b)) todas.add(x);
  const bolas = todas.size;
  const marcas = FT.creaMarcas({ espejo, todas, nivel, enFrase, trozo });
  return {
    final, gracia, bolas, marcas, cortes, redobles, bolasDe,
    turno: b => saltos.indexOf(b),   // la de este pulso, qué número de tapa de la canción es
    parte, enFrase, modo, bola, saltaTapa, sonidos,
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
  const s = { puntos: 0, combo: 0, mejor: 0, oles: 0, bien: 0, fallos: 0, tapas: 0, escapadas: 0, repetidos: 0, guindillas: 0, pillado: false };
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
    // repetido: el fallo de una bola que además va a contar como escapada
    falla(repetido = false) { s.fallos++; s.combo = 0; if (repetido) s.repetidos++; },
    pierdeBola(cuantas = 1) { const tenia = s.combo > 0; s.combo = 0; s.escapadas += cuantas; return tenia; },
    quema() { s.guindillas++; s.combo = 0; },   // la guindilla trampa: se pierde el combo
    // barra en espejo: la comida de una marca pequeña, cortada a compás. Vale lo del ritmo y lo de la tapa, y es un solo acierto
    cortaMarca(j) {
      s.tapas++;
      if (j.n === 2) s.oles++; else s.bien++;
      return suma((j.n === 2 ? R.puntos.clavado : R.puntos.bien) + R.puntos.tapa, [{ tipo: 'acierto', n: j.n }]);
    },
    cortaTapa() { s.tapas++; return suma(R.puntos.tapa, []); },
    golpeRedoble() { s.puntos += R.puntos.redoble; },   // zapateado: suma, sin tocar combo ni ritmo
    cortaAdornos(n) { s.puntos += R.puntos.adorno * n; },
    // varias tapas con el mismo dedo sin levantarlo
    tajo(n) { if (n < 2) return []; s.puntos += R.puntos.tajo * n; return [{ tipo: 'tajo', n }]; },
  };
};

;
// Fans Of Tapas · dominio · BAILE: cuándo salen los bailaores de papel y cuándo bailan pegados a su sevillana, según lo bien que vayas.
'use strict';
FT.BAILE = Object.freeze({ salen: 8, pegados: 24 });   // aciertos seguidos
// 0: aún no han salido; 1: cada uno por su lado; 2: pegados. Una vez fuera ya no se van: si rompes el combo, se sueltan
FT.baileDe = (combo, mejor) => { if (combo >= FT.BAILE.pegados) return 2; return Math.max(combo, mejor) >= FT.BAILE.salen ? 1 : 0; };

;
// Fans Of Tapas · dominio · PRÁCTICA: enseñar jugando. Paso 0, cortar tres veces con la bola; paso 1, partir dos tapas; y a jugar. Aquí no
// se puede perder. pulso(b, hayTapa) devuelve lo que toca en ese pulso: 'palma', 'fuerte', 'lanza', 'conseguido' o 'acaba'.
'use strict';
// En espejo, los dos cortes también van a compás: en vez de 'lanza', entra una marca de cortar.
FT.creaPractica = (R, carril, espejo = false) => {
  const s = { paso: 0, toques: 0, cortes: 0, fin: 0, siguiente: 0 };
  function ensenaToque(b) {
    if (s.toques >= R.practica.toques) { s.paso = 1; carril.limpia(); s.siguiente = b + 2; }
    else if (b >= 0 && b % 4 === 0) carril.pon(b + R.vista + 1);
    return [];
  }
  function ensenaCorte(b, hayTapa) {
    if (s.cortes >= R.practica.cortes) { s.fin = b + 4; return ['conseguido']; }
    if (espejo) { if (b >= s.siguiente && b % 4 === 0) carril.pon(b + R.vista + 1, true); return []; }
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
// las barras del ritmo: como los cuchillos, se ganan superando dificultades
FT.ESTILOS_BARRA = Object.freeze([{ id: 'madera', nombre: 'Madera' }, { id: 'azulejo', nombre: 'Azulejo', supera: 'facil' }, { id: 'manton', nombre: 'Mantón', supera: 'normal' }]);
// las de la barra en espejo (a prueba en la alfa, tarea 1047)
FT.ESTILOS_ESPEJO = Object.freeze([{ id: 'aceitunas', nombre: 'Aceitunas' }, { id: 'abanico', nombre: 'Abanico', supera: 'facil' }, { id: 'espejo', nombre: 'Espejo dorado', supera: 'normal' }, { id: 'castanuelas', nombre: 'Castañuelas', supera: 'dificil' }]);
FT.barrasGanadas = (ganados, R, estilos = FT.ESTILOS_BARRA) => estilos.filter(b => !b.supera || FT.superado(b.supera, ganados, R));
FT.cuchillosGanados = (ganados, R) => FT.CUCHILLOS.filter(c => !c.supera || FT.superado(c.supera, ganados, R));

// el % de ritmo: de todo lo que había que acertar o se ha intentado, cuánto ha ido a compás (un Bien cuenta lo que en los jamones)
FT.ritmoDe = (s, R) => {
  const total = s.oles + s.bien + s.fallos + s.escapadas - (s.repetidos || 0);
  return total ? Math.round((100 * (s.oles + R.premio.bien * s.bien)) / total) : 100;
};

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
// siempre la misma para el mismo bar y el mismo `vez`; `nota` es la media de estrellas. Con `usadas` (las ya puestas en esa pizarra) salta
// a la siguiente libre, para que no se repita ninguna
FT.resenaDe = (nombre, nota, vez = 0, usadas = new Set()) => {
  const estrellas = FT.cl(Math.round(nota), 2, 5), suyas = FT.RESENAS.filter(r => r[0] === estrellas);
  const semilla = [...nombre].reduce((a, l) => a + l.codePointAt(0), vez);
  let i = semilla % suyas.length;
  for (let k = 1; k < suyas.length && usadas.has(suyas[i][2]); k++) i = (i + 1) % suyas.length;
  const [, autor, texto] = suyas[i];
  usadas.add(texto);
  return { estrellas, autor, texto };
};

;
// Fans Of Tapas · dominio · ATRÁS: qué toca hacer al pulsar el botón atrás del móvil según lo que haya delante. Puro: se le dice qué se ve.
'use strict';
FT.queHaceAtras = ({ entrada, parado, guia, opciones, resenas, pausa, jugando, fase, fin, niveles }) => {
  if (entrada) return pausa || jugando ? 'titulo' : 'salir';   // la pantalla derecha del móvil de pie lo tapa todo
  if (parado) return 'nada';            // el cartel de «toca para seguir» pide un toque de verdad
  if (guia) return 'cerrarGuia';
  if (opciones) return 'cerrarOpciones';
  if (resenas) return 'cerrarResenas';
  if (pausa) return 'seguir';
  if (jugando) return 'pausar';
  if (fase === 'fin') return fin ? 'titulo' : 'nada';   // entre el plato y la cuenta no se corta
  return niveles ? 'titulo' : 'salir';
};

;
// Fans Of Tapas · dominio · DÓNDE CAE EL CUCHILLO: hasta dónde llega la punta según dónde se toca y desde qué lado entra. Puro.
'use strict';
// y: dónde se ha tocado; pez: la altura del boquerón. El cuchillo entra siempre desde abajo, con el mango hacia el jugador, y corta por toda
// la pantalla: si el toque queda por encima del pez, el boquerón brinca y la hoja le pasa por debajo (`brinco`).
FT.golpeDe = (y, pez, dePie) => ({ punta: y + 0.35, brinco: !dePie && y > pez + 0.55 });
// en qué parte del cuerpo cae un toque: s es 0 en el morro y 1 en la cola
FT.zonaDe = s => (s > 0.72 ? 'cola' : s < 0.22 ? 'cabeza' : 'lomo');
// el toque de gracia de quien se rinde: con dos tajos ya va al plato sin esperar; con ninguno, se salva
FT.RENDICION = FT.congela({ tajos: 2, margen: 2 });
FT.cierreDe = (tajos, pulso, hasta) => (tajos >= FT.RENDICION.tajos ? Math.min(hasta, pulso + FT.RENDICION.margen) : hasta);
// cómo esquiva un golpe y hasta dónde llega la hoja. `doblado`: dobla la cola o la cabeza y el cuchillo cae donde estaban; ahí, y en el
// zapateado (que son muchos golpes seguidos), no brinca: se quedaría flotando.
FT.LOMO_BAJO = 0.9;
FT.esquivaDe = ({ s, toca, dePie, brinco, punta, pez, doblado, zapateado, azar }) => {
  const zona = FT.zonaDe(s), dobla = doblado && !dePie && zona !== 'lomo' && s > -0.12 && s < 1.15;
  if (dobla) return { que: toca || brinco ? (zona === 'cola' ? 'doblaCola' : 'doblaCabeza') : null, brinco: false, punta };
  if (doblado && zapateado && brinco) return { que: 'torero', brinco: false, punta: Math.min(punta, pez + FT.LOMO_BAJO) };
  if (brinco) return { que: 'brinco', brinco, punta };
  if (!toca) return { que: null, brinco, punta };
  if (dePie) return { que: 'baila', brinco, punta };
  if (doblado && zapateado) return { que: 'torero', brinco, punta };
  return { que: zona === 'cola' ? 'alzaCola' : zona === 'cabeza' ? 'alzaCabeza' : azar < 0.65 ? 'torero' : 'salto', brinco, punta };
};

;
// Fans Of Tapas · dominio · QUÉ HAY DENTRO DEL BOQUERÓN según por dónde se corta (s: 0 el morro, 1 la cola). Puro.
// cráneo: hueso, seso y boca · agallas: las branquias a los lados y el corazón abajo · tronco: hígado, estómago y vejiga natatoria ·
// vientre: tripa y huevas · cola: solo carne y espina
'use strict';
FT.SECCIONES = FT.congela([['craneo', 0.13], ['agallas', 0.24], ['tronco', 0.42], ['vientre', 0.63], ['cola', Infinity]]);
FT.seccionDe = (s, mandibula = false) => (mandibula ? 'mandibula' : FT.SECCIONES.find(([, hasta]) => s < hasta)[0]);

;
// Fans Of Tapas · dominio · ZAPATEADO: los tramos en que se toca lo más rápido que se pueda. Cuenta los golpes, con un mínimo de tiempo
// entre dos para que no valga un pulsador automático. Puro: el pulso y los segundos llegan de fuera.
'use strict';
FT.creaRedoble = (ventanas, entre) => {
  const s = { activo: null, golpes: 0, ultimo: -Infinity };
  return {
    estado: s,
    // con cada imagen: 'empieza', 'acaba' o null
    paso(pulso) {
      const v = ventanas.find(q => pulso >= q.desde && pulso < q.hasta) || null;
      if (v === s.activo) return null;
      s.activo = v;
      if (!v) return 'acaba';
      s.golpes = 0; s.ultimo = -Infinity;
      return 'empieza';
    },
    golpea(segundos) {
      if (!s.activo || segundos - s.ultimo < entre) return false;
      s.ultimo = segundos; s.golpes++;
      return true;
    },
    // ¿acaba de terminar uno? En ese momento los golpes de más no son fallos
    recien: pulso => ventanas.some(v => pulso >= v.hasta && pulso < v.hasta + 1.5),
    // de 1 a 0: lo que queda del tramo
    queda: pulso => (s.activo ? FT.cl((s.activo.hasta - pulso) / (s.activo.hasta - s.activo.desde), 0, 1) : 0),
  };
};

;
// Fans Of Tapas · dominio · ENTRADA: qué pantalla derecha toca con el móvil de pie, y cuánto se agrandan los menús en una pantalla grande. Puro.
'use strict';
// null: no toca ninguna. tumbar: un toque y el móvil se tumba solo. girar: hay que girarlo a mano (iPhone, o el navegador se ha negado).
// Las de pausa, igual pero a media partida.
FT.queEntrada = ({ dePie, tactil, asi, enPartida, fija }) => {
  if (!dePie || !tactil || asi) return null;
  return (enPartida ? 'pausa-' : '') + (fija ? 'tumbar' : 'girar');
};
// 1 en el móvil; en tableta y ordenador, lo que quepa hasta un poco más del doble
FT.escalaPantalla = (ancho, alto) => FT.cl(Math.min(ancho / 800, alto / 520), 1, 2.2);
