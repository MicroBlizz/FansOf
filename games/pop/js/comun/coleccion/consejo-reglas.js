// Fans of Pop · EL CONSEJO DE LOLA AL PERDER UN NIVEL (regla de dominio pura; tarea 547 del tablero): cuenta los obstáculos del nivel y
// dice qué compañero del modo Niveles conviene poner, conseguir o subir de estrella. Sin SAVE, DOM, reloj ni azar: el estado de la colección,
// el fx actual de cada compañero (`fxDe`) y si puede subir de estrella (`pasa`) entran por parámetro; los pinta la pantalla de derrota.
// Usa PP_COMP (js/comun/coleccion/companeros-datos.js), PP_COLE (js/comun/coleccion/coleccion.js), PP_ESC (js/comun/coleccion/escondidos.js) y ppEsSuya (js/comun/mundos/regiones/aspas.js,
// el aspa de hielo cuenta como hielo) y ppVecinasTunel (js/comun/mundos/regiones/tunel.js, el túnel del Mundo Píxel): se cargan más tarde que este archivo, pero solo se leen al llamar a las funciones, nunca al cargar.
'use strict';
const PP_CONSEJO = (() => {
  // lo que ataca `prefiere` (PP_ESP): 1 hielo, 2 concha, 3 cohete, 4 burbujeante, 5 pétalo, 6 a 11 aspas y camaleones, 12 moneda (regiones 2 y 3), 13 planeta (región 4), 16 gigante (región 5)
  const TIPOS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16]);
  const AGUJERO = 'agujero';   // y las burbujas pegadas a un agujero gemelo (región 4, tarea 747): no es un tipo de casilla, se cuenta aparte
  const TUBO = 'tubo';   // y las que alcanzan otra por el túnel (región 3, Minerito; tarea 732): tampoco es un tipo de casilla; cada extremo suma 1, así que una línea de túnel ya cuenta 2 y en los mundos con túnel Minerito va primero (a propósito)
  const ORDEN = Object.freeze([...TIPOS, AGUJERO, TUBO]);
  const ordenRar = Object.freeze({ c: 0, r: 1, e: 2, l: 3 });
  const f = Object.freeze;
  // ¿tiene la casilla i un agujero gemelo a su lado (arriba, abajo, izquierda o derecha)? PP_DIRS y ppEsAgujero: js/comun/mundos/regiones/espacio.js
  const pegadaAgujero = (esp, n, i) => PP_DIRS.some(([dx, dy]) => {
    const x = (i % n) + dx, y = Math.floor(i / n) + dy;
    return x >= 0 && y >= 0 && x < n && y < n && ppEsAgujero(esp[y * n + x]);
  });
  // el tipo de la casilla i: el de su pieza o, si es una burbuja normal pegada a un agujero gemelo, AGUJERO; sin nada de eso, undefined
  function tipoDe(esp, n, i) {
    const t = TIPOS.find(x => ppEsSuya(esp[i], x));
    return t || (!esp[i] && pegadaAgujero(esp, n, i) ? AGUJERO : undefined);
  }
  // ¿es un extremo de túnel con otro al otro lado? (el aspa no: su dibujo revienta otra cosa; igual que ppSuyasDe en regiones/aspas.js)
  const esTubo = (esp, n, mask, i) => !(esp[i] >= PP_ESP.aspa && esp[i] <= PP_ESP.moneda) && ppVecinasTunel(n, mask, i).length > 0;
  // cuántas casillas de cada tipo (con `mask` verdadero); sin tablero, nada
  function obstaculos(esp, mask) {
    const r = {};
    if (!esp) return f(r);
    const n = Math.round(Math.sqrt(esp.length));
    const suma = t => { r[t] = (r[t] || 0) + 1; };
    for (let i = 0; i < esp.length; i++) {
      if (!(mask && mask[i])) continue;
      const t = tipoDe(esp, n, i);
      if (t) suma(t);
      if (esTubo(esp, n, mask, i)) suma(TUBO);
    }
    return f(r);
  }
  // lo que vale un compañero fuera de su obstáculo: lluvia (pops por salto), toques extra o rescate
  function ayuda(fx) {
    if (fx.salta) return 10 * fx.golpes / fx.salta;
    if (fx.extra) return 2 * fx.extra;
    return fx.rescate || 0;
  }
  const motivoGeneral = fx => (fx.salta ? 'lluvia' : fx.extra ? 'toques' : 'rescate');
  const idsN = () => PP_COMP.IDS.filter(id => PP_COLE.modoDe(id) === 'N');
  // los tipos con 2 o más casillas, del que más hay al que menos (empate: el número menor)
  function tiposVivos(obst) {
    return ORDEN.filter(t => (obst[t] || 0) >= 2).sort((a, b) => obst[b] - obst[a] || ORDEN.indexOf(a) - ORDEN.indexOf(b));
  }
  // `prefiere` puede ser un tipo o una lista de tipos (Tucán: aspas; Aprendiz: cohetes y pétalos)
  const atiende = (prefiere, tipo) => (Array.isArray(prefiere) ? prefiere.includes(tipo) : prefiere === tipo);
  const especialistas = (tipo, fxDe) => idsN().filter(id => atiende(fxDe(id).prefiere, tipo));
  const estrellasDe = (e, id) => e.tiene[id].est;
  function masEstrellas(e, ids) {
    return ids.reduce((mejor, id) => (mejor === null || estrellasDe(e, id) > estrellasDe(e, mejor) ? id : mejor), null);
  }
  // el de rareza más baja (empate: el primero de IDS), sin los escondidos que aún no tienes: el álbum no los enseña (ADR 199)
  function masComun(ids) {
    return ids.filter(id => !PP_ESC.esEscondido(id)).reduce((mejor, id) => (mejor === null || ordenRar[PP_COMP.INFO[id].rar] < ordenRar[PP_COMP.INFO[mejor].rar] ? id : mejor), null);
  }
  const hayHueco = e => e.eq.N.length < e.cas.N;
  // lo que cuesta quitar a un puesto: un especialista de un tipo que pide el nivel no se toca; el resto vale su ayuda
  function valorPuesto(id, fxDe, vivos) {
    const p = fxDe(id).prefiere;
    return p && vivos.some(t => atiende(p, t)) ? Infinity : ayuda(fxDe(id));
  }
  // el puesto de menos valor para este nivel (empate: el último del equipo); null si hay casilla libre
  function peorPuesto(e, fxDe, vivos) {
    if (hayHueco(e)) return null;
    let peor = null, vp = Infinity;
    for (const id of e.eq.N) {
      const v = valorPuesto(id, fxDe, vivos);
      if (peor === null || v <= vp) { peor = id; vp = v; }
    }
    return peor;
  }
  const poner = (id, motivo, fuera) => f({ tipo: 'poner', id, motivo, fuera });
  // paso 1: el especialista del tipo más abundante que aún no está puesto
  function paso1(e, vivos, fxDe) {
    for (const t of vivos) {
      const esp = especialistas(t, fxDe);
      if (esp.some(id => e.eq.N.includes(id))) continue;
      const mios = esp.filter(id => e.tiene[id]), fuera = peorPuesto(e, fxDe, vivos);
      if (fuera !== null && valorPuesto(fuera, fxDe, vivos) === Infinity) continue;   // el equipo lleno de especialistas que el nivel pide: no se quita a ninguno
      if (mios.length) return poner(masEstrellas(e, mios), t, fuera);
      const falta = masComun(esp);
      if (falta) return f({ tipo: 'conseguir', id: falta, motivo: t });
    }
    return null;
  }
  // paso 2: el mejor ayudante general que no está puesto, si mejora al peor puesto
  function paso2(e, vivos, fxDe) {
    let mejor = null, am = 0;
    for (const id of idsN()) {
      if (!e.tiene[id] || e.eq.N.includes(id)) continue;
      const a = ayuda(fxDe(id));
      if (a > am) { mejor = id; am = a; }
    }
    if (mejor === null) return null;
    const fuera = peorPuesto(e, fxDe, vivos);
    if (fuera !== null && am <= valorPuesto(fuera, fxDe, vivos)) return null;
    return poner(mejor, motivoGeneral(fxDe(mejor)), fuera);
  }
  // paso 3: subir de estrella a un especialista puesto (o, sin obstáculos, al puesto de más ayuda)
  function paso3(e, vivos, fxDe, pasa) {
    const ok = id => f({ tipo: 'estrellas', id });
    for (const t of vivos) {
      const id = especialistas(t, fxDe).find(x => e.eq.N.includes(x) && pasa(x));
      if (id) return f({ ...ok(id), motivo: t });
    }
    if (vivos.length) return null;
    const puestos = e.eq.N.filter(id => ayuda(fxDe(id)) > 0).sort((a, b) => ayuda(fxDe(b)) - ayuda(fxDe(a)));
    const id = puestos.find(pasa);
    return id ? f({ ...ok(id), motivo: motivoGeneral(fxDe(id)) }) : null;
  }
  // el consejo: un resultado { tipo: 'poner'|'conseguir'|'estrellas', id, motivo, fuera? } o null
  function elige({ e, obst, fxDe, pasa }) {
    const vivos = tiposVivos(obst || {});
    return paso1(e, vivos, fxDe) || paso2(e, vivos, fxDe) || paso3(e, vivos, fxDe, pasa || (() => false));
  }
  return f({ obstaculos, elige, ayuda });
})();
