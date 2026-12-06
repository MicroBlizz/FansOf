// Fans of Armada · dominio · RUMBO: cómo se mueve una nave espacial hacia su orden (una pose: posición y hacia dónde mirar). Hay inercia:
// la nave lleva su velocidad y la cambia empujando, en cualquier dirección, con lo que rinda cada motor (AR.maniobra); de lado y hacia
// atrás acelera menos y además viaja más despacio. Para llegar
// cuanto antes hay dos formas de viajar: girando (mira hacia donde va, con el motor principal, y deja el giro hacia el ángulo
// ordenado para el final) o de frente (no gira: se desplaza marcha atrás o de lado manteniendo el ángulo ordenado). Una orden en modo
// rápido se queda con la que llegue antes; en modo frente, siempre la segunda. En modo blanco la orden lleva además el punto al que
// mirar (`mira`, la posición del blanco) y el lado que se le enseña (`lado`: el ángulo de la proa respecto al rumbo al blanco): la nave viaja sin girar hacia donde va y
// conserva ese lado hacia el blanco todo el camino. Funciones puras sobre una cinemática suelta
// ({ x, y, orientacion, vx, vy, velocidad, empuje, giro }): sirven igual para mover la nave que para prever los turnos siguientes.
'use strict';
AR.rumbo = {
  // la velocidad de crucero en una dirección: la máxima de la nave si va de frente, y en proporción a lo que rinden sus motores si se
  // desplaza de lado o hacia atrás
  crucero(e, orientacion, viaje) {
    return e.velocidad * AR.maniobra.hacia(AR.geo.dif(orientacion, viaje), e.empuje) / e.empuje.delante;
  },
  // la velocidad que conviene llevar ahora, mirando hacia `orientacion`: hacia la orden, a la de crucero de esa dirección y sin pasarse
  // de largo (para frenar se cuenta con el peor empuje)
  deseada(e, orden, orientacion, mov) {
    const d = orden ? AR.geo.dist(e, orden) : 0;
    if (d <= mov.llegada) return { x: 0, y: 0 };
    const viaje = AR.geo.rumbo(e, orden);
    const modulo = Math.min(AR.rumbo.crucero(e, orientacion, viaje), Math.sqrt(2 * AR.maniobra.freno(e.empuje) * d));
    return AR.geo.avanza({ x: 0, y: 0 }, viaje, modulo);
  },
  // el ángulo que pide la orden desde donde está la nave: el ordenado o, si mira a un blanco, el que le enseña el lado elegido. Con el
  // blanco casi encima (a `llegada` o menos) no hay rumbo hacia él que valga: la nave se queda como está
  mirada(e, orden, mov) {
    if (!orden.mira) return orden.orientacion;
    if (AR.geo.dist(e, orden.mira) <= mov.llegada) return e.orientacion;
    return AR.geo.norm(AR.geo.rumbo(e, orden.mira) + orden.lado);
  },
  // hacia dónde debe mirar ahora. Viajando de frente, siempre al ángulo que pide la orden (el fijo o el que sigue al blanco). Girando: hacia donde viaja mientras le sobre tiempo,
  // y hacia el ángulo ordenado cuando lo que le queda de viaje es ya lo que tarda en hacer ese giro (con su margen) o ya está en el sitio
  encara(e, orden, mov) {
    const d = AR.geo.dist(e, orden);
    if (orden.viaje === 'frente' || d <= mov.llegada) return AR.rumbo.mirada(e, orden, mov);
    const viaje = AR.geo.rumbo(e, orden);
    const queda = Math.sqrt(2 * d / AR.maniobra.freno(e.empuje));
    const giro = Math.abs(AR.geo.dif(viaje, orden.orientacion)) / e.giro * mov.margenGiro;
    return queda > giro ? viaje : orden.orientacion;
  },
  // empuja para acercar la velocidad a la deseada, hasta donde llega la aceleración en esa dirección durante dt
  empuja(e, deseada, orientacion, dt) {
    const falta = { x: deseada.x - e.vx, y: deseada.y - e.vy };
    const cuanto = Math.hypot(falta.x, falta.y);
    if (cuanto === 0) return { vx: e.vx, vy: e.vy };
    const hacia = AR.geo.rumbo({ x: 0, y: 0 }, falta);
    const maximo = AR.maniobra.hacia(AR.geo.dif(orientacion, hacia), e.empuje) * dt;
    const k = Math.min(1, maximo / cuanto);
    return { vx: e.vx + falta.x * k, vy: e.vy + falta.y * k };
  },
  // un paso de movimiento. Sin orden, la nave frena hasta pararse y no gira
  paso(e, orden, dt, mov) {
    const orientacion = orden ? AR.geo.giraHacia(e.orientacion, AR.rumbo.encara(e, orden, mov), e.giro * dt) : e.orientacion;
    const v = AR.rumbo.empuja(e, AR.rumbo.deseada(e, orden, orientacion, mov), orientacion, dt);
    return { ...e, x: e.x + v.vx * dt, y: e.y + v.vy * dt, orientacion, vx: v.vx, vy: v.vy };
  },
  // si la nave ya cumple su orden: en el sitio, casi parada y mirando adonde debe
  llegado(e, orden, mov) {
    const quieta = Math.hypot(e.vx, e.vy) <= mov.parada;
    const encarada = Math.abs(AR.geo.dif(e.orientacion, AR.rumbo.mirada(e, orden, mov))) <= mov.angulo;
    return quieta && encarada && AR.geo.dist(e, orden) <= mov.llegada;
  },
  // cuántos pasos tarda en cumplir la orden, mirando como mucho `comparados` turnos (Infinity si no llega)
  tarda(e, orden, turno, mov) {
    const tope = AR.rumbo.pasos(turno) * mov.comparados;
    let actual = e;
    for (let i = 1; i <= tope; i++) {
      actual = AR.rumbo.paso(actual, orden, turno.paso, mov);
      if (AR.rumbo.llegado(actual, orden, mov)) return i;
    }
    return Infinity;
  },
  // la forma de viajar de una orden: 'frente' si se pide mantener el frente o el ángulo con el blanco; en modo rápido, la que llegue antes (a igualdad, de
  // frente, que no obliga a girar)
  viaje(e, pose, modo, turno, mov) {
    if (modo !== 'rapido') return 'frente';
    const tarda = viaje => AR.rumbo.tarda(e, { ...pose, viaje }, turno, mov);
    return tarda('frente') <= tarda('gira') ? 'frente' : 'gira';
  },
  // cuántos pasos tiene un turno (la cuenta en enteros evita que los decimales sumen un paso de más)
  pasos: turno => Math.round(turno.duracion / turno.paso),
  // un turno entero de movimiento: devuelve la cinemática final y los puntos por los que pasa
  turno(e, orden, turno, mov) {
    const puntos = [];
    let actual = e;
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      actual = AR.rumbo.paso(actual, orden, turno.paso, mov);
      puntos.push({ x: actual.x, y: actual.y });
    }
    return { fin: actual, puntos };
  },
  // prevé los turnos siguientes con esa orden: la ruta entera, el fantasma (la pose) al final de cada turno y cuántos turnos tarda en
  // cumplirla (0 si ya está cumplida; null si no llega en los previstos)
  preve(e, orden, turno, mov) {
    const ruta = [];
    const fantasmas = [];
    if (AR.rumbo.llegado(e, orden, mov)) return { ruta, fantasmas, turnos: 0 };
    let actual = e;
    for (let n = 1; n <= mov.previstos; n++) {
      const t = AR.rumbo.turno(actual, orden, turno, mov);
      actual = t.fin;
      ruta.push(...t.puntos);
      fantasmas.push({ turno: n, x: actual.x, y: actual.y, orientacion: actual.orientacion });
      if (AR.rumbo.llegado(actual, orden, mov)) return { ruta, fantasmas, turnos: n };
    }
    return { ruta, fantasmas, turnos: null };
  },
};
