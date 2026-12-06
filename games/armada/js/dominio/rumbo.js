// Fans of Armada · dominio · RUMBO: cómo se mueve una nave espacial hacia su orden (una pose: posición y hacia dónde mirar). Hay inercia:
// la nave lleva su velocidad y la cambia empujando, en cualquier dirección, con lo que rinda cada motor (AR.maniobra); de lado y hacia
// atrás acelera menos y además viaja más despacio. Para llegar
// cuanto antes hay dos formas de viajar: girando (mira hacia donde va, con el motor principal, y deja el giro hacia el ángulo
// ordenado para el final) o de frente (no gira: se desplaza marcha atrás o de lado manteniendo el ángulo ordenado). Una orden en modo
// rápido se queda con la que llegue antes; en modo frente, siempre la segunda. En modo blanco la orden lleva además el punto al que
// mirar (`mira`, la posición del blanco) y el lado que se le enseña (`lado`: el ángulo de la proa respecto al rumbo al blanco): la nave viaja sin girar hacia donde va y
// conserva ese lado hacia el blanco todo el camino. Una orden puede tener hasta 3 pasos (`siguientes`: los que van después del primero):
// la nave pasa por los intermedios sin pararse (a menos de `pasa` ya los da por pasados) y solo se para en el último. Una nave suelta
// deriva: sigue con su velocidad, sin empujar ni girar. Funciones puras sobre una cinemática suelta
// ({ x, y, orientacion, vx, vy, velocidad, empuje, giro }): sirven igual para mover la nave que para prever los turnos siguientes.
'use strict';
AR.rumbo = {
  // la velocidad de crucero en una dirección: la máxima de la nave si va de frente, y en proporción a lo que rinden sus motores si se
  // desplaza de lado o hacia atrás
  crucero(e, orientacion, viaje) {
    return e.velocidad * AR.maniobra.hacia(AR.geo.dif(orientacion, viaje), e.empuje) / e.empuje.delante;
  },
  // si a la orden le quedan pasos después del actual (la nave pasa por el actual sin pararse)
  quedan: orden => Boolean(orden && orden.siguientes && orden.siguientes.length),
  // la velocidad que conviene llevar ahora, mirando hacia `orientacion`: hacia la orden, a la de crucero de esa dirección y sin pasarse
  // de largo (para frenar se cuenta con el peor empuje). Con pasos por delante no frena: va a crucero hacia el paso
  deseada(e, orden, orientacion, mov) {
    const d = orden ? AR.geo.dist(e, orden) : 0;
    const sigue = AR.rumbo.quedan(orden);
    if (d <= mov.llegada && !sigue) return { x: 0, y: 0 };
    const viaje = AR.geo.rumbo(e, orden);
    const crucero = AR.rumbo.crucero(e, orientacion, viaje);
    const modulo = sigue ? crucero : Math.min(crucero, Math.sqrt(2 * AR.maniobra.freno(e.empuje) * d));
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
  // y hacia el ángulo ordenado cuando lo que le queda de viaje es ya lo que tarda en hacer ese giro (con su margen) o ya está en el sitio.
  // Con pasos por delante y girando, mira siempre hacia donde viaja
  encara(e, orden, mov) {
    const d = AR.geo.dist(e, orden);
    const sigue = AR.rumbo.quedan(orden);
    if (orden.viaje === 'frente' || (d <= mov.llegada && !sigue)) return AR.rumbo.mirada(e, orden, mov);
    const viaje = AR.geo.rumbo(e, orden);
    if (sigue) return viaje;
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
  // si la nave ha pasado por el paso actual de su orden y le quedan más, la orden pasa a ser la del paso siguiente (con el resto de pasos
  // por delante, y en modo blanco con su `mira` y su `lado`); si no, es la misma
  pasa(e, orden, mov) {
    if (!AR.rumbo.quedan(orden) || AR.geo.dist(e, orden) > mov.pasa) return orden;
    const [siguiente, ...resto] = orden.siguientes;
    return { ...orden, x: siguiente.x, y: siguiente.y, orientacion: siguiente.orientacion, siguientes: resto };
  },
  // un paso de movimiento con la orden ya avanzada si toca: { e, orden }
  sigue(e, orden, dt, mov) {
    const actual = AR.rumbo.pasa(e, orden, mov);
    return { e: AR.rumbo.paso(e, actual, dt, mov), orden: actual };
  },
  // la deriva: un paso sin empujar ni girar, con la velocidad que lleva. No sale del mapa: en el borde se queda y pierde la velocidad
  // que la sacaba
  deriva(e, dt, mapa) {
    const libre = { x: e.x + e.vx * dt, y: e.y + e.vy * dt };
    const p = AR.geo.dentro(libre, mapa);
    return { ...e, x: p.x, y: p.y, vx: p.x === libre.x ? e.vx : 0, vy: p.y === libre.y ? e.vy : 0 };
  },
  // si la nave ya cumple su orden: en el último paso, casi parada y mirando adonde debe
  llegado(e, orden, mov) {
    if (AR.rumbo.quedan(orden)) return false;
    const quieta = Math.hypot(e.vx, e.vy) <= mov.parada;
    const encarada = Math.abs(AR.geo.dif(e.orientacion, AR.rumbo.mirada(e, orden, mov))) <= mov.angulo;
    return quieta && encarada && AR.geo.dist(e, orden) <= mov.llegada;
  },
  // cuántos pasos tarda en cumplir la orden, mirando como mucho `comparados` turnos (Infinity si no llega)
  tarda(e, orden, turno, mov) {
    const tope = AR.rumbo.pasos(turno) * mov.comparados;
    let actual = e;
    let o = orden;
    for (let i = 1; i <= tope; i++) {
      ({ e: actual, orden: o } = AR.rumbo.sigue(actual, o, turno.paso, mov));
      if (AR.rumbo.llegado(actual, o, mov)) return i;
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
  // un turno entero de movimiento: devuelve la cinemática final, los puntos por los que pasa y la orden con la que acaba (ya sin los
  // pasos que haya pasado)
  turno(e, orden, turno, mov) {
    const puntos = [];
    let actual = e;
    let o = orden;
    for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
      ({ e: actual, orden: o } = AR.rumbo.sigue(actual, o, turno.paso, mov));
      puntos.push({ x: actual.x, y: actual.y });
    }
    return { fin: actual, puntos, orden: o };
  },
  // prevé los turnos siguientes con esa orden: la ruta entera, el fantasma (la pose) al final de cada turno y cuántos turnos tarda en
  // cumplirla (0 si ya está cumplida; null si no llega en los previstos)
  preve(e, orden, turno, mov) {
    const ruta = [];
    const fantasmas = [];
    if (AR.rumbo.llegado(e, orden, mov)) return { ruta, fantasmas, turnos: 0 };
    let actual = e;
    let o = orden;
    for (let n = 1; n <= mov.previstos; n++) {
      const t = AR.rumbo.turno(actual, o, turno, mov);
      actual = t.fin;
      o = t.orden;
      ruta.push(...t.puntos);
      fantasmas.push({ turno: n, x: actual.x, y: actual.y, orientacion: actual.orientacion });
      if (AR.rumbo.llegado(actual, o, mov)) return { ruta, fantasmas, turnos: n };
    }
    return { ruta, fantasmas, turnos: null };
  },
  // prevé la deriva de una nave suelta (sin orden, con la velocidad que lleva): la ruta entera y el fantasma al final de cada turno
  // previsto. `turnos` es null: no hay nada que cumplir
  preveDeriva(e, turno, mov, mapa) {
    const ruta = [];
    const fantasmas = [];
    let actual = e;
    for (let n = 1; n <= mov.previstos; n++) {
      for (let i = 0; i < AR.rumbo.pasos(turno); i++) {
        actual = AR.rumbo.deriva(actual, turno.paso, mapa);
        ruta.push({ x: actual.x, y: actual.y });
      }
      fantasmas.push({ turno: n, x: actual.x, y: actual.y, orientacion: actual.orientacion });
    }
    return { ruta, fantasmas, turnos: null };
  },
};
