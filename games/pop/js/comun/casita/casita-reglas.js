// Fans of Pop · LA CASITA de los compañeros, las reglas (tarea 959, ADR 465): una habitación con seis huecos y tres estilos de mueble por
// hueco. Los muebles se ganan juntando estrellas jugando (no se compran). Dominio puro: las estrellas, lo guardado y los muebles
// ganados entran por parámetro; lo conecta js/comun/casita/casita-juego.js.
'use strict';
const PP_CASITA_R = (() => {
  const HUECOS_ESTRELLAS = Object.freeze(['cama', 'alfombra', 'cuadro', 'planta', 'lampara', 'juguete']);
  // la pared y el suelo solo llegan con los packs de cada mundo (tarea 987)
  const HUECOS = Object.freeze([...HUECOS_ESTRELLAS, 'pared', 'suelo']);
  const ESTILOS = Object.freeze(['chuche', 'playa', 'espacio']);
  // las estrellas que pide cada mueble, en el orden en que se ganan: primero los seis de chuche, luego playa y espacio
  const PRECIOS = Object.freeze([0, 0, 10, 20, 30, 45, 60, 75, 95, 115, 140, 165, 195, 225, 260, 300, 350, 400]);
  const MUEBLES = Object.freeze(ESTILOS.flatMap((estilo, i) => HUECOS_ESTRELLAS.map((hueco, j) =>
    Object.freeze({ id: `${hueco}-${estilo}`, hueco, estilo, estrellas: PRECIOS[i * HUECOS_ESTRELLAS.length + j] }))));
  // un estilo: uno de los de estrellas o el de un mundo (`m<mundo>`, y en dorado `o<mundo>`)
  const esEstilo = v => typeof v === 'string' && (ESTILOS.includes(v) || /^[mo][a-z]+$/.test(v));
  // la suma de los récords de estrellas de cada nivel, en cualquier dificultad
  const estrellasDe = mejor => Object.values(mejor || {}).reduce((t, v) => t + (Number.isFinite(v) && v > 0 ? v : 0), 0);
  const ganados = estrellas => MUEBLES.filter(m => estrellas >= m.estrellas).map(m => m.id);
  // el próximo mueble y cuánto falta, o null si ya están todos; `desde` es lo que pedía el anterior (para la barra)
  function siguiente(estrellas) {
    const i = MUEBLES.findIndex(m => estrellas < m.estrellas);
    if (i < 0) return null;
    const desde = i ? MUEBLES[i - 1].estrellas : 0, hasta = MUEBLES[i].estrellas;
    return { mueble: MUEBLES[i], faltan: hasta - estrellas, parte: (estrellas - desde) / (hasta - desde) };
  }
  // lo guardado: lo que has elegido en cada hueco ('' = vacío a propósito) y los muebles que ya has visto
  function lee(g) {
    const puesto = {};
    for (const h of HUECOS) {
      const v = g && g.puesto ? g.puesto[h] : undefined;
      if (v === '' || esEstilo(v)) puesto[h] = v;
    }
    return { puesto, vistos: Array.isArray(g && g.vistos) ? g.vistos.filter(x => typeof x === 'string') : [], regalo: g && typeof g.regalo === 'string' ? g.regalo : '' };
  }
  // qué se ve en un hueco: lo elegido si lo tienes; sin elegir, el primero que ganaste
  function enHueco(estado, hueco, lista) {
    const elegido = estado.puesto[hueco];
    if (elegido === '') return null;
    if (elegido && lista.includes(`${hueco}-${elegido}`)) return elegido;
    return ESTILOS.find(e => lista.includes(`${hueco}-${e}`)) || null;
  }
  // poner (o quitar con '') el mueble de un hueco
  function pon(estado, hueco, estilo, lista) {
    if (!HUECOS.includes(hueco)) return { ok: false, error: 'hueco' };
    if (estilo !== '' && !lista.includes(`${hueco}-${estilo}`)) return { ok: false, error: 'no_tiene' };
    return { ok: true, estado: { ...estado, puesto: { ...estado.puesto, [hueco]: estilo } } };
  }
  const nuevos = (estado, lista) => lista.filter(id => !estado.vistos.includes(id));
  const ve = (estado, lista) => ({ ...estado, vistos: [...estado.vistos, ...nuevos(estado, lista)] });
  return Object.freeze({ HUECOS, ESTILOS, MUEBLES, estrellasDe, ganados, siguiente, lee, enHueco, pon, nuevos, ve });
})();
if (typeof module !== 'undefined') module.exports = PP_CASITA_R;
