// Fans of Pop · AJUSTES DE LA RAID (tareas 656 y 716, ADR 363): TODAS las cifras de la raid, colgadas de PP_CFG.raid. Van aparte de
// js/comun/partida/ajustes.js para que este no pase de 25 KB (Pepins, 08-12-2026). Se carga justo detrás de él (index.html, `antes`).
// Las REGLAS 3 (los pops salpicados y su bloque de prueba; docs/pop/tarea-656/diseno.md) van al final. Se ajustan jugando.
// El `cada` de los tipos de trozo (y el hielo, el código 5) sigue siendo PP_CFG.raid.reglas2.tipos.cada.
'use strict';
// RAID ENTRE TODOS (tarea 448, ADR 243; js/raid/dominio/; cifras de ejemplo de Pepins, 27-11-2026, para calibrar en la alfa). Un tablero de 512x512
// burbujas compartido toda la semana (lunes a domingo, hora de Madrid). Las cifras entran al dominio por parámetro; el servidor copia las suyas.
PP_CFG.raid = {
  deposito: { capacidad: 30, cadaMs: 20000 },   // el depósito de toques: caben 30 y se recarga 1 cada 20 s
  // premio por burbujas (más golpes al jefe) de cada jugador, de menor a mayor: se cobra el más alto que alcances. 20 escalones (Pepins,
  // 01-12-2026, tarea 489: «que le dé ganas de jugar más»). El marco, desde 1.000. PERLAS SOLO ARRIBA (tarea 497, Pepins 01-12-2026: daba
  // hasta 80 perlas a la semana gratis): solo los 4 últimos dan perlas, 30 como mucho; los de en medio dan ayudas de la raid (`ayudas`, al
  // inventario del móvil como las monedas) y las MONEDAS, la mitad que en la 489 (para no saltarse los precios de las casillas de
  // compañeros). Las mismas cifras en servidor/221-pop-raid-perlas-arriba.sql (lo compara tests/pop/modos/raid/dominio/raid-cifras.test.mjs)
  escalones: [
    { desde: 1, monedas: 100, perlas: 0, marco: false },
    { desde: 50, monedas: 175, perlas: 0, marco: false },
    { desde: 100, monedas: 250, perlas: 0, marco: false },
    { desde: 250, monedas: 300, perlas: 0, marco: false },
    { desde: 500, monedas: 400, perlas: 0, marco: false, ayudas: { martillo: 1 } },
    { desde: 750, monedas: 450, perlas: 0, marco: false, ayudas: { bomba: 1 } },
    { desde: 1000, monedas: 500, perlas: 0, marco: true, ayudas: { martillo: 2 } },
    { desde: 1500, monedas: 600, perlas: 0, marco: true, ayudas: { bomba: 2 } },
    { desde: 2000, monedas: 700, perlas: 0, marco: true, ayudas: { martillo: 2, bomba: 1 } },
    { desde: 3000, monedas: 800, perlas: 0, marco: true, ayudas: { martillo: 2, bomba: 2 } },
    { desde: 4000, monedas: 900, perlas: 0, marco: true, ayudas: { martillo: 3, bomba: 2 } },
    { desde: 5000, monedas: 1000, perlas: 0, marco: true, ayudas: { superbomba: 1 } },
    { desde: 6500, monedas: 1150, perlas: 0, marco: true, ayudas: { superbomba: 1, martillo: 2 } },
    { desde: 8000, monedas: 1300, perlas: 0, marco: true, ayudas: { superbomba: 1, bomba: 2 } },
    { desde: 10000, monedas: 1500, perlas: 0, marco: true, ayudas: { superbomba: 1, martillo: 2, bomba: 2 } },
    { desde: 12500, monedas: 1700, perlas: 0, marco: true, ayudas: { superbomba: 2 } },
    { desde: 15000, monedas: 1900, perlas: 10, marco: true, ayudas: { superbomba: 2 } },
    { desde: 20000, monedas: 2150, perlas: 15, marco: true, ayudas: { superbomba: 2 } },
    { desde: 25000, monedas: 2400, perlas: 20, marco: true, ayudas: { superbomba: 2 } },
    { desde: 30000, monedas: 2750, perlas: 30, marco: true, ayudas: { superbomba: 2 } },
  ],
  extraVaciada: 0.5,                            // si entre todos vacían el tablero: +50 % de monedas sobre el escalón
  cofres: { cantidad: 64, min: 20, max: 60, lado: 512 },   // burbujas de cofre escondidas (posiciones por semilla): cuántos y monedas de cada uno
  // la raid 'prueba' del panel DEV (solo alfa; servidor/205-pop-raid.sql): solo vive el bloque 48x48 de x,y en [232, 280); sus cofres van dentro
  prueba: { cofres: { cantidad: 8, min: 20, max: 60, lado: 512, zona: { x: 232, y: 232, lado: 48 } } },
  faseFinal: 0.05,                             // «quedan pocas»: con el 5 % o menos de burbujas vivas sale el jefe CEO
  // la red de la raid (js/modos/raid/aplicacion/sincronia.js; sin Realtime en el plan gratis): el móvil pregunta cada `sondeoMs` solo por los trozos que ve;
  // lo que toca se junta en una tanda que sale a los `tandaMs` o al juntar `tandaMax` toques y golpes (nunca más que la capacidad del depósito)
  red: { sondeoMs: 3000, tandaMs: 700, tandaMax: 30 },
  // lo que la raid suma a lo demás del juego (Pepins, 28-11-2026, «cofres y escalones»): cada cofre abierto da tickets de la Feria (si está
  // abierta) y cada escalón de premio alcanzado, puntos del Pase (con su tope diario: ppPaseSumaJugando). Solo en el móvil: no pasa por el servidor
  juego: { ticketsCofre: 1, puntosEscalon: 5 },
  // OBJETOS Y DIFICULTAD (nodo n8, Pepins 28-11-2026; js/modos/raid/dominio/objetos.js y dobles.js; las mismas cifras en servidor/208-pop-raid-objetos.sql).
  // Los objetos salen del inventario del móvil (SAVE.ayudas) y el servidor solo pone un tope por jugador y raid, de cada tipo.
  //   toques3: toques que mete en el depósito (aunque esté lleno) · bomba: lado del cuadrado · martillo: ancho de la fila · martilloJefe: vida que quita al CEO
  //   superbomba (solo raid, tarea 460): radio del círculo (317 casillas) · superbombaPops: pops en cada una (2: las dobles hacen pop del todo) · superbombaJefe: vida que quita al CEO · topes: el tope propio de un tipo
  // tope (tarea 495, Pepins 01-12-2026, opción equilibrada): 15 por raid (bomba, martillo), +3 toques 20 y superbomba 5 (antes 40; servidor/223 _pop_raid_tope)
  // anuncios: ver un anuncio da `hueco` huecos más de ese tipo (huecos: el propio de un tipo, la superbomba 5), como mucho esos anuncios por jugador y raid (servidor/223: `between 0 and 2`;
  // la superbomba, hasta 10 y 5 huecos cada uno: sin tope semanal, un anuncio lo vuelve a empezar, tarea 368 del tablero, Pepins 12-12-2026; servidor/324)
  objetos: { tope: 15, topes: { toques3: 20, superbomba: 5 }, anuncios: { toques3: 2, bomba: 2, martillo: 2, superbomba: 10 }, hueco: 3, huecos: { superbomba: 5 }, regalo: { toques3: 1, bomba: 1, martillo: 1 }, toques3: 3, bomba: 5, martillo: 9, martilloJefe: 5, superbomba: 10, superbombaPops: 2, superbombaJefe: 300 },
  // la SUPERBOMBA como premio (tarea 460, Pepins 29-11-2026; js/modos/raid/dominio/premios.js y adaptadores/sucesos.js): 1 de cada `cadaCofres` cofres
  // (por su índice en la semilla) da una; otra al llegar a cada cifra de `escalones` (burbujas + golpes) y otra en cada racha de `rachas`; una vez por raid
  superbomba: { cadaCofres: 8, escalones: [1000, 5000], rachas: [50, 100] },
  dobles: { cada: 3 },                         // BURBUJAS DOBLES (2 pops): uno de cada 3 trozos de 32x32, según la semilla de la raid
  // REGLAS 2 de la raid (tarea 626, Pepins 05-12-2026; docs/pop/tarea-626/diseno.md; js/modos/raid/dominio/tipos.js y sorpresa.js): depósito de 100, +3 toques mete 10,
  // un trozo de cada 9 (de los que no son nata) es caramelo, otro pinchos y otro cristal, y 262 burbujas sorpresa con premio (milésimas, suman 1000)
  reglas2: {
    deposito: { capacidad: 100, cadaMs: 36000 },
    objetos: { toques3: 10 },
    tipos: { cada: 9, caramelo: 3 },
    sorpresa: { cantidad: 262, lado: 512, premios: [
      { mil: 415, tipo: 'monedas', n: 15 }, { mil: 200, tipo: 'monedas', n: 30 }, { mil: 150, tipo: 'toques', n: 3 },
      { mil: 100, tipo: 'bomba', n: 1 }, { mil: 60, tipo: 'martillo', n: 1 }, { mil: 40, tipo: 'monedas', n: 100 },
      { mil: 15, tipo: 'superbomba', n: 1 }, { mil: 15, tipo: 'perlas', n: 1 }, { mil: 4, tipo: 'perlas', n: 5 },
      { mil: 1, tipo: 'pegatina', n: 1, id: 'arcoiris-raid' }] },
    prueba: { sorpresa: { cantidad: 46, lado: 512, zona: { x: 232, y: 232, lado: 48 } } },
  },
  jefe: { vida: 6000, vidaPrueba: 2000 },        // la vida del jefe CEO en la raid de la semana (el doble que al principio) y en la de prueba (SQL 220: con 200 moría de un golpe de equipo)
  // la pelea contra el jefe (tarea 488, Pepins 30-11-2026; cifras de ejemplo para calibrar en la alfa; las de `debil` y `equipo` se copian en el servidor)
  pelea: {
    fases: [0.66, 0.33],                 // vida que le queda para pasar a fase 2 y a fase 3
    ataques: { cadaMs: [12000, 9000, 6000], tipos: ['maletin', 'facturas', 'grito'], duraMs: { maletin: 2000, facturas: 3000, grito: 1200 }, facturas: 6 },
    debil: { cadaMs: 20000, duraMs: 4000, margenMs: 2500, vale: 5 },
    equipo: { ventanaMs: 10000, umbral: 50, dano: 300 },
  },
};
PP_CFG.raid.reglas3 = Object.freeze({
  // pops salpicados: casillas sueltas que al reventar hacen algo (js/modos/raid/dominio/pops.js). `lado` = el del tablero, `alcance` = hasta dónde llegan
  // pétalo, molinillo y cohete, `concha` = toques que gana quien revienta una concha. Los tipos van por orden: su código es su posición (1 a 5).
  // 524 de cada uno y 262 conchas: 1 de cada 500 y de cada 1.000 casillas
  pops: Object.freeze({
    lado: 512, alcance: 4, concha: 1,
    tipos: Object.freeze([
      Object.freeze({ tipo: 'burbujeante', cantidad: 524 }), Object.freeze({ tipo: 'petalo', cantidad: 524 }), Object.freeze({ tipo: 'molinillo', cantidad: 524 }),
      Object.freeze({ tipo: 'cohete', cantidad: 524 }), Object.freeze({ tipo: 'concha', cantidad: 262 })]),
  }),
  // la raid de prueba: sus pops caen en su bloque de 48 x 48, con estas cantidades (en el orden de los tipos)
  prueba: Object.freeze({ pops: Object.freeze({ zona: Object.freeze({ x: 232, y: 232, lado: 48 }), cantidades: Object.freeze([12, 12, 12, 12, 6]) }) }),
});
