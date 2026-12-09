// Fans of Armada · AJUSTES: el nombre del juego para core y TODAS las cifras del juguete (mapa, turno, multiplicadores de daño, armas y
// cascos). Se carga antes de lo común. Calibrar Armada es tocar solo este archivo. Son suposiciones de partida (docs/armada/PLAN.md).
'use strict';
const AJUSTES = {
  // sin `id` a propósito: la cuenta de core queda apagada y la partida del juguete vive solo en este navegador
  id: '',
  nombre: 'Fans of Armada',
  guardado: 'for-armada-v1',
  sinFeedback: true,
};
const ARMADA = {
  mapa: { ancho: 1600, alto: 900, margen: 40 },
  // la cámara del combate (AR.camara y AR.zoom, tarea 728): hasta `maximo` aumentos sobre el mapa entero; la rueda del ratón acerca
  // e^(`rueda` × píxeles girados) por paso (una muesca de 100 px, unos ×1,16). Aleja hasta `minimo` (tarea 743): se ve un marco alrededor
  // del mapa y se puede mover para sacar el borde de debajo de la cabecera, la lista o la barra; cada combate empieza así
  camara: { minimo: 0.8, maximo: 5, rueda: 0.0015 },
  // un turno: se planifica sin límite (el temporizador llega con el cooperativo) y se ejecutan 6 segundos en pasos de una décima
  turno: { duracion: 6, paso: 0.1 },
  // la recarga del escudo, por sector y a cada paso: tras `espera` segundos sin golpes en ese sector recupera `recarga` de su máximo por
  // segundo, sin pasarse; un sector que se ha quedado a cero espera `reinicio` segundos en vez de `espera`. `radio`: el escudo envuelve la
  // nave a (largo × radio) unidades de su centro: ahí chocan los proyectiles y ahí se tocan dos escudos. `traspaso`: al apagar un sector,
  // qué parte de su carga y de su máximo pasa, a partes iguales, a los que siguen encendidos (el resto se pierde): con 1 y uno solo
  // encendido, su tope es el cuádruple; con 0,5, 2,5 veces
  escudo: { recarga: 0.08, espera: 2, reinicio: 4, radio: 0.75, traspaso: 0.5 },
  // el movimiento, con inercia. Una nave ha llegado a su orden cuando está a menos de `llegada`, casi parada (`parada`, unidades por
  // segundo) y mirando adonde debe (`angulo`, grados). `previstos`: cuántos turnos se prevén al planificar; `inmediato`: a partir de
  // cuántos se avisa de que la orden tarda. `ayudaLateral`: qué parte de la propulsión lateral ayuda al giroscopio a girar la nave.
  // `margenGiro`: con cuánta holgura empieza el giro final (1 = justo a tiempo). `comparados`: hasta cuántos turnos se simula cada forma de
  // viajar para quedarse con la que llega antes. `iman`: en modo blanco, a menos de cuántos grados de la proa, un costado o la popa el
  // lado elegido se queda justo en ese lado. `pasa`: a menos de cuántas unidades de un paso intermedio de la ruta se da por pasado (la
  // nave no se para en él y sigue hacia el siguiente)
  movimiento: { llegada: 12, parada: 6, angulo: 3, previstos: 6, inmediato: 2, ayudaLateral: 0.3, margenGiro: 1.2, comparados: 12, iman: 15, pasa: 30 },
  // la ruta de una orden: `pasos` es el máximo de pasos por orden (el primero y los que siguen) y `nuevo`, a cuántas unidades más allá del
  // último pone el «+» el paso siguiente
  ruta: { pasos: 3, nuevo: 150 },
  // el daño por tipo: cuánto rinde contra cada capa (nunca cero) y qué parte `atraviesa` un escudo que aún tiene carga sin gastarlo. La
  // energía (láser) se queda entera en el escudo y es lo que más carga le gasta; lo cinético pasa frenado (×0,4) al blindaje y al casco;
  // lo explosivo (misiles y torpedos) revienta contra el escudo y, sin él, es lo que más rompe el casco
  multiplicadores: {
    energia: { escudo: 1.5, blindaje: 0.5, casco: 1, atraviesa: 0 },
    cinetica: { escudo: 1, blindaje: 1.5, casco: 0.5, atraviesa: 0.4 },
    explosiva: { escudo: 1, blindaje: 1, casco: 1.5, atraviesa: 0 },
  },
  // el catálogo de armas (docs/armada/ARMAS.md). Cada una: tipo de daño, `dano` por disparo (el haz usa `dps`: daño por segundo mientras
  // está encendido), `recarga` en segundos, `alcance` (y `minimo`: por debajo no dispara) en unidades del mapa y `velocidad` del proyectil
  // en unidades por segundo (sin ella es instantáneo). `giro`: grados por segundo con que el proyectil sigue a su blanco (sin él, sin guía).
  // `derribable`: lo puede derribar una defensa puntual. `emp`: segundos que el sector tocado no recarga (y la defensa puntual del blanco
  // pierde sus cargas listas). `atraviesa`: la parte del daño que pasa un escudo con carga, en vez de la de su tipo. `sostenido`: segundos
  // que el haz está encendido (la recarga empieza al apagarse). `rafaga`: disparos por salva, uno cada `entre` segundos (la recarga empieza
  // con el último). `perfil`: alcance, golpe, cadencia y velocidad de 1 a 4 y `especial` de -2 a +2 (lo que cuesta si ayuda, lo que da si
  // estorba); los cinco suman siempre 10. `forma`: cómo se dibuja su proyectil en pantalla
  armas: {
    gatling: { nombre: 'Gatling', forma: 'gatling', tipo: 'cinetica', dano: 3.6, recarga: 0.4, alcance: 300, velocidad: 900,
      perfil: { alcance: 2, golpe: 1, cadencia: 4, velocidad: 3, especial: 0 } },
    canon: { nombre: 'Cañón', forma: 'canon', tipo: 'cinetica', dano: 22, recarga: 3, alcance: 480, velocidad: 700,
      perfil: { alcance: 3, golpe: 2, cadencia: 2, velocidad: 3, especial: 0 } },
    artilleria: { nombre: 'Artillería', forma: 'artilleria', tipo: 'cinetica', dano: 78, recarga: 8, alcance: 900, minimo: 350, velocidad: 220,
      perfil: { alcance: 4, golpe: 4, cadencia: 1, velocidad: 1, especial: 0 } },
    railgun: { nombre: 'Railgun', forma: 'railgun', tipo: 'cinetica', dano: 60, recarga: 9, alcance: 850, atraviesa: 0.7,
      perfil: { alcance: 4, golpe: 3, cadencia: 1, velocidad: 4, especial: -2 } },
    haz: { nombre: 'Láser de haz', forma: 'haz', tipo: 'energia', dps: 18, sostenido: 2, recarga: 4, alcance: 600,
      perfil: { alcance: 3, golpe: 1, cadencia: 4, velocidad: 4, especial: -2 } },
    pulsos: { nombre: 'Repetidor de pulsos', forma: 'pulsos', tipo: 'energia', dano: 18, rafaga: 3, entre: 0.2, recarga: 6.5, alcance: 350, velocidad: 1200,
      perfil: { alcance: 2, golpe: 3, cadencia: 2, velocidad: 3, especial: 0 } },
    misil: { nombre: 'Misil', forma: 'misil', tipo: 'explosiva', dano: 21, recarga: 2.5, alcance: 600, velocidad: 260, giro: 120, derribable: true,
      perfil: { alcance: 3, golpe: 2, cadencia: 3, velocidad: 2, especial: 0 } },
    emp: { nombre: 'Misil EMP', forma: 'emp', tipo: 'explosiva', dano: 8, rafaga: 2, entre: 0.3, recarga: 5, alcance: 600, velocidad: 260, giro: 120, derribable: true, emp: 6,
      perfil: { alcance: 3, golpe: 1, cadencia: 2, velocidad: 2, especial: 2 } },
    torpedo: { nombre: 'Torpedo', forma: 'torpedo', tipo: 'explosiva', dano: 100, rafaga: 2, entre: 0.8, recarga: 18, alcance: 700, velocidad: 110, giro: 40, derribable: true,
      perfil: { alcance: 2, golpe: 4, cadencia: 1, velocidad: 1, especial: 2 } },
  },
  // las habilidades del capitán (ADR del capitán): se piden al planificar y actúan durante el turno que se ejecuta; después la nave pasa
  // `espera` turnos sin poder usarla. `empuje` y `velocidad` multiplican los de los motores (y el giro, con el empuje); `esquiva`, la parte
  // del daño de los proyectiles que no le llega (el haz y el railgun no se esquivan); `recarga`, lo deprisa que recargan las torres;
  // `escudo`, lo que recarga el escudo mientras tanto (0: la energía va a las armas); `llena`, rellena todos los sectores del escudo al
  // empezar el turno. Se contrarrestan en ciclo: motores > escudos > andanada > motores (ADR 341). Cada casco trae la suya en `capitan`
  capitanes: {
    motores: { nombre: 'Motores a tope', espera: 3, empuje: 1.5, velocidad: 1.3, esquiva: 0.4 },
    escudos: { nombre: 'Escudos de emergencia', espera: 3, llena: true },
    andanada: { nombre: 'Andanada', espera: 4, recarga: 1.5, escudo: 0 },
  },
  // los módulos que se montan en los huecos de un casco (`huecos`; los que trae de serie, en `modulos`; hacia qué sector mira cada hueco, en
  // `sectores`, para el daño por módulo). Cada uno mejora una cifra y empeora otra (ADR 342): `blindaje`, `escudo`, `casco`, `velocidad` y `propulsion` (los cuatro motores) multiplican la del casco; `cargas` suma
  // cargas a su defensa puntual; `cadencia` multiplica lo deprisa que recargan sus torres; `recargaEscudo` multiplica lo que recarga su
  // escudo por segundo y `esperaEscudo` suma segundos antes de que empiece a recargar; `esquiva` suma la parte del daño de los proyectiles
  // que esquiva (se junta con la del capitán). Repetir un módulo suma su efecto. Cifras medidas con armada_planes.mjs (escenarios 8 y 9)
  modulos: {
    blindaje: { nombre: 'Blindaje extra', corto: 'Blindaje', blindaje: 1.25, velocidad: 0.92 },
    generador: { nombre: 'Generador de escudo', corto: 'Generador', escudo: 1.25, esperaEscudo: 1 },
    antimisiles: { nombre: 'Antimisiles', corto: 'Antimisiles', cargas: 1 },
    propulsores: { nombre: 'Propulsores', corto: 'Propulsores', propulsion: 1.2, esquiva: 0.08, casco: 0.9 },
    cargador: { nombre: 'Cargador', corto: 'Cargador', cadencia: 1.1, recargaEscudo: 0.6, casco: 0.95 },
  },
  // el daño por módulo (ADR del daño por módulo): cuando un impacto quita casco, `parte` de lo quitado cae sobre un módulo (el del hueco que
  // mira hacia ese sector o, si no hay, el que más vida tiene); cada módulo tiene `vida` y a cero se rompe hasta el final del combate. Un
  // EMP deja sin funcionar `emp` segundos el módulo del sector donde da. Un módulo apagado pierde sus mejoras y conserva sus costes
  averias: { parte: 0.3, vida: 30, emp: 6 },
  // la chatarra (ADR 344): cada nave que cae deja en su sitio la de su casco (`valor`) y se la queda la nave del jugador que pase
  // a menos de `radio` unidades (`radios`: el de un casco que recoge de más lejos)
  chatarra: { valor: { corbeta: 10, fragata: 20, acorazado: 40, taller: 20, carguero: 30, estacion: 80 }, radio: 60, radios: { corbeta: 90 } },
  // la campaña (docs/armada/PLAN.md, ADR 345): cada escenario con su nombre, las naves de cada bando, dónde salen (`salida`, como
  // en `combate`), su objetivo (llevar una nave propia a menos de `radio` del punto y quedarse allí `turnos` turnos seguidos), los
  // refuerzos del enemigo (entran al empezar su `turno`, en línea en su `sitio`) y los asteroides ({ x, y, r }: tapan la línea de tiro)
  // el primer sistema solar de la campaña (ADR 347): se empieza con las naves de `inicio` y se juegan sus nodos en orden; un nodo sin
  // escenario en `campana` sale en el mapa como «próximamente». Al ganar un escenario se recluta su nave (`recluta`), si cabe en la flota
  // Ninguna nave se pierde (ADR 361): una caída vuelve al siguiente con `hundida` de cada capa por reparar, y al ganar un escenario las
  // vivas se curan gratis `cura` de cada capa (fracciones del máximo)
  sistema: {
    inicio: ['fragata'],
    hundida: 0.5,
    cura: 0.5,
    nodos: ['pecio', 'anillo', 'convoy', 'estacion'],
  },
  campana: {
    pecio: {
      nombre: 'Pecio en el cinturón',
      enemigas: ['fragata'],
      // la nave que se une a la flota al ganar, con los puntos que le faltan de cada capa
      recluta: { casco: 'corbeta', danos: { blindaje: 10, casco: 30 } },
      salida: { jugador: { x: 260, y: 700, orientacion: -30 }, enemigo: { x: 1180, y: 330, orientacion: 180 } },
      objetivo: { x: 1300, y: 270, radio: 100, turnos: 3 },
      refuerzos: [{ turno: 4, naves: ['corbeta'], sitio: { x: 1500, y: 500, orientacion: 200 } }],
      // el astillero tras el escenario: los módulos que ofrece (cada uno se puede montar una vez por visita) y lo que cuesta cada uno
      oferta: { modulos: ['blindaje', 'propulsores', 'generador'], precio: 15 },
      asteroides: [{ x: 640, y: 470, r: 60 }, { x: 760, y: 350, r: 42 }, { x: 560, y: 600, r: 38 }, { x: 880, y: 560, r: 55 },
        { x: 980, y: 300, r: 40 }, { x: 820, y: 180, r: 34 }, { x: 1050, y: 660, r: 36 }],
    },
    // el anillo de una luna cruza el mapa de arriba abajo con dos pasillos; la salida está al otro lado y el enemigo llega por los dos
    anillo: {
      nombre: 'Emboscada en el anillo',
      enemigas: ['corbeta', 'corbeta'],
      recluta: { casco: 'acorazado', danos: { blindaje: 40, casco: 80 } },
      salida: { jugador: { x: 220, y: 450, orientacion: 0 }, enemigo: { x: 1200, y: 450, orientacion: 180 } },
      objetivo: { x: 1400, y: 450, radio: 110, turnos: 2 },
      refuerzos: [{ turno: 3, naves: ['corbeta'], sitio: { x: 80, y: 450, orientacion: 0 } }],
      oferta: { modulos: ['antimisiles', 'cargador', 'blindaje'], precio: 15 },
      asteroides: [{ x: 761, y: 60, r: 40 }, { x: 764, y: 135, r: 40 }, { x: 784, y: 330, r: 40 },
        { x: 793, y: 400, r: 40 }, { x: 803, y: 470, r: 40 }, { x: 812, y: 540, r: 40 }, { x: 832, y: 710, r: 40 },
        { x: 837, y: 785, r: 40 }, { x: 840, y: 860, r: 40 }],
    },
    // un carguero aliado cruza el mapa por una ruta fija (`convoy`, ADR 350) y tiene que llegar vivo al objetivo; los enemigos le salen
    // al paso y llegan más por arriba
    convoy: {
      nombre: 'Escolta del convoy',
      enemigas: ['corbeta', 'corbeta', 'fragata'],
      recluta: { casco: 'taller', danos: { blindaje: 20, casco: 50 } },
      salida: { jugador: { x: 220, y: 560, orientacion: -15 }, enemigo: { x: 1050, y: 560, orientacion: 200 } },
      convoy: { casco: 'carguero', salida: { x: 120, y: 760, orientacion: -15 },
        ruta: [{ x: 600, y: 600, orientacion: -15 }, { x: 1050, y: 420, orientacion: -25 }, { x: 1330, y: 300, orientacion: -25 }] },
      objetivo: { x: 1330, y: 300, radio: 110, turnos: 1 },
      refuerzos: [{ turno: 3, naves: ['corbeta'], sitio: { x: 900, y: 60, orientacion: 100 } }],
      oferta: { modulos: ['generador', 'propulsores', 'antimisiles'], precio: 15 },
      asteroides: [{ x: 420, y: 330, r: 50 }, { x: 760, y: 220, r: 40 }, { x: 820, y: 760, r: 45 }, { x: 1250, y: 620, r: 50 }],
    },
    // el jefe (ADR 351): una estación inmóvil en la órbita de un planeta con escoltas que van entrando. `objetivo.destruir`: se gana al
    // hundir las naves de ese casco. `apoyo`: el fuego de apoyo de la órbita; cada `cada` turnos marca al planificar una zona de `radio`
    // sobre tu nave más cercana a la estación y en el segundo `instante` del turno golpea con `dano` a las que sigan dentro. `premio`:
    // los huecos de más que puedes dar en el astillero (cada uno, a una nave). `limite`: el último turno para hundirla. Al ganar se acaba
    // el sistema
    estacion: {
      nombre: 'Estación de la órbita',
      enemigas: ['estacion', 'corbeta'],
      salida: { jugador: { x: 240, y: 450, orientacion: 0 }, enemigo: { x: 1280, y: 450, orientacion: 180 } },
      objetivo: { destruir: 'estacion' },
      apoyo: { desde: 'estacion', cada: 2, instante: 4, radio: 90, dano: 80, tipo: 'explosiva' },
      limite: 14,
      premio: { huecos: 1 },
      refuerzos: [{ turno: 3, naves: ['corbeta'], sitio: { x: 1400, y: 90, orientacion: 150 } },
        { turno: 5, naves: ['corbeta'], sitio: { x: 1350, y: 830, orientacion: 210 } }],
      oferta: { modulos: ['blindaje', 'generador', 'cargador'], precio: 15 },
      asteroides: [{ x: 700, y: 250, r: 45 }, { x: 650, y: 680, r: 50 }, { x: 900, y: 470, r: 35 }],
    },
  },
  // los proyectiles: caducan al recorrer (alcance de su arma × `caduca`) unidades sin dar con nada
  proyectiles: { caduca: 1.2 },
  // velocidad máxima en unidades por segundo. La maniobra sale de la masa y de la propulsión: cada motor da su empuje entre la masa
  // como aceleración (principal: hacia delante; retro: hacia atrás, la que frena; lateral: de lado), y el giro en grados por segundo es
  // (giroscopio + ayudaLateral × lateral) entre la masa. Cuanto más pesa una nave, peor maniobra; mejorar un motor es subir su cifra.
  // El escudo es por sector (proa, estribor, popa, babor). `antimisiles`: la defensa puntual, con sus cargas (cada una derriba un proyectil
  // derribable que entra en su `radio`) y los segundos que tarda en volver cada carga gastada, de una en una.
  // Cada torre: hacia dónde mira montada (0 = proa, 180 = popa), medio arco en grados y su arma. Con modelo 3D, también `anclaje` (su id
  // en la ficha del modelo, dominio/banco/modelos.js) y `pos`: dónde se dibuja sobre la nave, en fracción del largo (x a proa, y a
  // estribor), la del anclaje entre el largo del modelo (la ficha manda; un test comprueba que coinciden). Solo es dibujo: el arco y el
  // alcance se miden desde el centro de la nave y siguen siendo los del juguete. El acorazado base lleva el torpedo en su
  // cuarta torre, el lanzador de proa D (ADR 336); en los de facción, D cae aún en el hueco de módulo m2b
  cascos: {
    corbeta: {
      nombre: 'Corbeta', largo: 46, velocidad: 70, masa: 10,
      propulsion: { principal: 300, retro: 120, lateral: 150, giroscopio: 355 },
      escudo: 20, blindaje: 20, casco: 90, antimisiles: { cargas: 1, recarga: 5, radio: 120 }, capitan: 'motores',
      huecos: 2, modulos: ['generador', 'propulsores'], sectores: ['proa', 'popa'],
      torres: [{ montaje: 0, arco: 135, arma: 'canon', anclaje: 'A', pos: [0.2, -0.009] },
        { montaje: 0, arco: 180, arma: 'gatling', anclaje: 'G', pos: [-0.057, 0] }],
    },
    fragata: {
      nombre: 'Fragata', largo: 64, velocidad: 50, masa: 25,
      propulsion: { principal: 450, retro: 180, lateral: 225, giroscopio: 560 },
      escudo: 35, blindaje: 60, casco: 140, antimisiles: { cargas: 1, recarga: 4, radio: 120 }, capitan: 'escudos',
      huecos: 3, modulos: ['generador', 'antimisiles', 'cargador'], sectores: ['popa', 'estribor', 'babor'],
      torres: [{ montaje: 0, arco: 135, arma: 'canon', anclaje: 'A', pos: [0.229, 0.001] },
        { montaje: 180, arco: 135, arma: 'pulsos', anclaje: 'B', pos: [-0.2, -0.001] },
        { montaje: 0, arco: 180, arma: 'misil', anclaje: 'M', pos: [0.029, 0.203] }],
    },
    acorazado: {
      nombre: 'Acorazado', largo: 92, velocidad: 32, masa: 60,
      propulsion: { principal: 540, retro: 216, lateral: 270, giroscopio: 760 },
      escudo: 45, blindaje: 120, casco: 220, antimisiles: { cargas: 2, recarga: 4, radio: 120 }, capitan: 'andanada',
      huecos: 4, modulos: ['blindaje', 'antimisiles', 'cargador', 'cargador'], sectores: ['proa', 'estribor', 'babor', 'popa'],
      torres: [{ montaje: 0, arco: 135, arma: 'artilleria', anclaje: 'A', pos: [0.193, -0.034] },
        { montaje: 0, arco: 135, arma: 'haz', anclaje: 'B', pos: [0.179, 0.074] },
        { montaje: 180, arco: 135, arma: 'gatling', anclaje: 'C', pos: [0.021, 0.001] },
        { montaje: 180, arco: 180, arma: 'torpedo', anclaje: 'D', pos: [0.271, 0.009] }],
    },
    // la nave taller (ADR 350): poco armada, repara el blindaje de las naves de su bando a menos de `reparacion.radio`, `ritmo` por segundo
    taller: {
      nombre: 'Taller', largo: 70, velocidad: 55, masa: 30,
      propulsion: { principal: 500, retro: 200, lateral: 250, giroscopio: 640 },
      escudo: 40, blindaje: 50, casco: 150, antimisiles: { cargas: 2, recarga: 4, radio: 140 }, capitan: 'escudos',
      huecos: 2, modulos: ['generador', 'blindaje'], sectores: ['proa', 'popa'],
      reparacion: { radio: 300, ritmo: 10 },
      torres: [{ montaje: 0, arco: 180, arma: 'gatling' }],
    },
    // el carguero del convoy (ADR 350): solo sale como nave escoltada en la campaña (`escaramuza: false`), sin habilidad ni módulos
    carguero: {
      nombre: 'Carguero', largo: 80, velocidad: 38, masa: 40, escaramuza: false,
      propulsion: { principal: 520, retro: 200, lateral: 240, giroscopio: 600 },
      escudo: 30, blindaje: 60, casco: 260, antimisiles: { cargas: 1, recarga: 5, radio: 120 },
      huecos: 0, modulos: [],
      torres: [{ montaje: 0, arco: 180, arma: 'gatling' }],
    },
    // la estación del jefe (ADR 351): solo en la campaña, `fija` (no se mueve nunca), mucho casco y torres hacia los cuatro lados
    estacion: {
      nombre: 'Estación', largo: 150, velocidad: 1, masa: 5000, escaramuza: false, fija: true,
      propulsion: { principal: 1, retro: 1, lateral: 1, giroscopio: 1 },
      escudo: 80, blindaje: 150, casco: 500, antimisiles: { cargas: 3, recarga: 3, radio: 160 },
      huecos: 0, modulos: [],
      torres: [{ montaje: 0, arco: 180, arma: 'canon' }, { montaje: 90, arco: 180, arma: 'misil' }, { montaje: 270, arco: 180, arma: 'gatling' }],
    },
  },
  // el aspecto en 3D (AR.modelosMapa): de qué facción es el modelo de cada bando (null: el del casco). Una lista se reparte por orden entre
  // las naves del bando. Un casco sin modelo se dibuja plano. `relleno`: cada modelo se escala para que su caja, del centro a la esquina,
  // mida relleno × el largo de su nave (el tamaño lo da la clase, no lo ancho del modelo); menor que escudo.radio, para que el casco
  // quede siempre dentro de su escudo
  aspecto: { jugador: null, enemigo: ['nomuertos', 'ciber', 'olvidados', 'memes'], relleno: 0.6 },
  // el combate del juguete: cuántas naves puede llevar cada bando (`maxNaves`), cuántos huecos de módulo puede tener como mucho una nave
  // con los de más de la campaña (`maxHuecos`) y dónde sale cada uno. Las naves de un bando salen en línea de
  // frente centrada en su punto, separadas `separacion` unidades en perpendicular a su orientación. El enemigo saca los mismos cascos que el
  // jugador. Los bandos salen a unas 600 unidades, casi a tiro: en el primer turno ya hay disparos
  combate: { maxNaves: 4, maxHuecos: 6, separacion: 150, jugador: { x: 520, y: 560, orientacion: -20 }, enemigo: { x: 1080, y: 340, orientacion: 160 } },
  // los choques entre naves (de cualquier bando). Cada una pone su borde a (largo × `radio`), o a (largo × escudo.radio) si el sector que
  // mira a la otra tiene carga: entonces el golpe se queda en el escudo. Se tocan a menos de la suma de los dos bordes. `rebote`: cuánto de la
  // velocidad con que se acercan conservan al separarse (0, se quedan pegadas; 1, rebote perfecto). El daño total es la energía que se
  // pierde en el choque × `dano`, y se reparte al revés del blindaje que le queda a cada una (contando al menos `blindajeMinimo`)
  choques: { radio: 0.5, rebote: 0.3, dano: 0.003, blindajeMinimo: 10 },
  // la IA busca esta fracción de su mayor alcance y rodea al blanco este ángulo por turno. Flanqueo (tarea 743): prueba `flanco.puntos` sitios alrededor del blanco y elige el que menos
  // cuesta: `flanco.escudo` si el sector del escudo del blanco que queda de cara está encendido (0 si está apagado) más lo que se aparta
  // del rodeo de siempre (de 0 a 1 por media vuelta, × `flanco.giro`; iguales, nunca da media vuelta entera por un lado apagado). Usa la habilidad del capitán en cuanto está
  // lista y le sirve: los motores siempre (para esquivar), la andanada si su blanco está más cerca de (su mayor alcance × `cerca`) y los
  // escudos si le queda menos de `escudo` de la carga total de su escudo. La nave taller se queda junto a la aliada más dañada, a su radio
  // de reparación × `taller.cerca` de adonde va
  ia: { distancia: 0.7, rodeo: 35, flanco: { puntos: 8, escudo: 1, giro: 1 }, habilidad: { cerca: 1.1, escudo: 0.8 }, taller: { cerca: 0.5 } },
  // el banco de aspecto (banco.html): solo para ver las naves; nada de esto es equilibrio. Cada nave recorre un ocho (semiejes en
  // vóxeles y vueltas por segundo), las torres giran `giroTorre` grados/s y disparan cada `recarga` segundos si tienen el blanco en su arco
  banco: {
    vista: { ancho: 240, alto: 160, cerca: 2.6 },
    recorridos: {
      acorazado: { rx: 60, ry: 26, vel: 0.05, fase: 0 },
      corbeta: { rx: 95, ry: 52, vel: 0.075, fase: 2.2 },
    },
    // la prueba de rendimiento (banco.html?flota=40): rejilla por bando, a `hueco` del centro, y un ocho pequeño por nave
    flota: {
      hueco: 60, separacion: [85, 50], recorrido: { rx: 22, ry: 10, vel: 0.05 }, ancho: 900,
      facciones: ['animales', 'nomuertos', 'streamers', 'heroes', 'ciber', 'memes', 'gamer', 'olvidados', 'pop'],
    },
    giroTorre: 70,
    // por familia (las del juguete; el láser del banco es su «haz»), más rápidas que en armas para verlas disparar. `salva`: entre
    // misil y misil de una torre de misiles; `rafaga`: disparos y segundos entre ellos de las que tiran en ráfaga, los mismos que en armas
    recarga: { canon: 2.6, laser: 3.4, misil: 4.5, gatling: 0.5, artilleria: 6, railgun: 6, pulsos: 3, emp: 5, torpedo: 7 },
    alineado: 6,
    salva: 0.14,
    rafaga: { pulsos: [3, 0.2], emp: [2, 0.3], torpedo: [2, 0.8] },
    propulsion: { cada: 0.035, vel: 45 },
    auxiliar: { umbral: 9, cada: 0.05, vel: 30 },
    // el escudo envuelve la caja del casco con este margen; el láser que lo toca deja un golpe cada `cadaHaz` s con fuerza `fuerzaHaz`
    escudo: {
      margen: 1.3, cadaHaz: 0.09, fuerzaHaz: 0.6,
      // lo que gasta un golpe de cada familia (por su fuerza) y la recarga, como el juguete: 8 % por segundo tras 2 s sin golpes (4 s si cae)
      gasto: { laser: 0.18, rail: 0.25, bala: 0.03, obus: 0.12, granada: 0.2, pulso: 0.1, misil: 0.15, emp: 0.3, torpedo: 0.4 },
      recarga: { ritmo: 0.08, espera: 2, esperaCaido: 4 },
    },
    // defensa puntual: cargas por casco, segundos para recargar cada una y a qué distancia del centro derriba el misil
    defensa: { cargas: { corbeta: 1, acorazado: 2 }, recarga: 3, alcance: 70 },
  },
};
