// Fans of Nova · PRECOCINADO DEL MODO 3D (flag nova-3d, ADR 255): decide qué pilas de lonchas se cocinan al empezar la misión (96 ángulos con las DOS inclinaciones, para cambiar de cámara sin esperas),
// las cocina por pasos (la pantalla de carga va llamando a paso()) y da las pilas ya cocinadas al dibujo. En plena partida NO se cocina nada: lo que falta se sustituye por el tamaño cocinado más cercano o, si está lejos, por un plano.
// PRESUPUESTO (NOVA_PILAS.presupuesto, cuentas en dominio/presupuesto.js): un tope de memoria (mb) que se llena por prioridad (tu nave y sus torretas, lo cercano a tu rango, lo lejano), una ventana de rangos de enemigos,
// pocos tamaños de roca (pasoAsteroide por octava) y solo los rangos de tu nave que se pueden alcanzar (rangosNave). Los 96 ángulos y el aspecto no se tocan.
'use strict';
NV.Precocina3d = (() => {
  const T = NOVA_PILAS, PR = T.presupuesto, D = NV.Pilas, B = NV.Presupuesto, PORTADORES = ['railgun', 'flak', 'laser', 'lanzador'], TAMS = ['S', 'M', 'L'];
  const familias = new Map();   // 'en|id|tipo' · 'nave|casco|k|tm|tam' · 'torreta|portador|tam|color' → [{ m (n o f), res }]
  const estado = { planos: 0, aprox: 0, otra: 0 };
  const cocinados = new Map();   // clave del item → { it, res, bytes }: lo cocinado se queda entre misiones y la siguiente solo cocina lo que le falta   // contadores de lo que se ha tenido que sustituir al dibujar
  const redondea = f => Math.round(f * 1000) / 1000;
  const Ks = () => NV.Proyeccion.VISTAS_3D.map(v => NV.Camara.VISTAS[v].K);
  // La opción de LONCHAS con la que se cocina y se pinta (tiene que ser la misma: es la clave de su caché)
  const op = K => ({ K, alto: 1, borde: false, sombra: 0 });
  const tipoPieza = tipo => T.tipoEnemigo[tipo] || T.tipoEnemigo.defecto;
  // Una S «como si» tu nave fuera de rango R: lo que usan PilasNova y las cuentas de aquí
  const sDe = (S, R) => ({ casco: S.casco, duenoSector: S.duenoSector, nave: { rango: R, armas: S.nave.armas, escala: nvEscalaRango(R) } });
  const radioEnemigo = (tipo, q) => (q > 1 ? Math.round(NV_ENEM[tipo].r * nvFactor(q)) : NV_ENEM[tipo].r);
  // el sprite de un tipo en el sector: el de la facción que lo controla, si lo tiene (como idFaccion de pilas-nova.js)
  function idFaccion(tipo, fac) {
    const id = fac + '-' + tipo;
    return fac && (tipo in NV_ENEM_FAC_ETAPA || tipo === 'nido' || tipo === 'jefe') && NVE.meta[id] ? id : tipo;
  }
  const bytesEnemigo = (n, tp) => B.bytesPilaKs(n, n, B.hojasEnemigo(n, T.piezas[tp]), Ks());

  // ---- la lista de lo que se cocina ----
  const rangosDe = S => Array.from({ length: PR.rangosNave + 1 }, (_, i) => S.nave.rango + i);
  const pasoDe = tipo => PR.pasos[tipo] || T.paso;
  const famNave = (casco, k, tm, tam, asp) => ['nave', casco, k, tm, tam].concat(asp ? ['asp', asp.clave] : []).join('|');   // la familia de tu nave: con la pintura y el emblema que lleva
  // Las pilas de tu nave (una por clase: dentro de una clase la nave ocupa lo mismo en pantalla) y las torretas (todas las armas y tamaños, con una luz neutra: el color de la carga se pone al dibujar,
  // así coger un arma nueva en plena misión no pide cocinar nada; la base es la misma para todas las armas y se cocina una sola vez por tamaño)
  function itemsNave(S, prios) {
    const out = [], vistos = new Set(), asp = nvAspecto3d(S.lleva);   // solo el aspecto que llevas: no se cocinan otras pinturas
    for (const R of rangosDe(S)) {
      const f = redondea(nvPixelesMundo(S, R) * nvEscalaRango(R)), [tm, tam] = nvMotorRango(S.casco, R), k = nvClase(R, S.casco), fam = famNave(S.casco, k, tm, tam, asp), clave = fam + '|' + f;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      out.push({ clave, fam, m: f, tipo: 'nave', prio: 1000 - prios * R, construye: () => NV.PilasNova.nave(S.casco, R, f, asp) });
      for (const p of PORTADORES) for (const t of TAMS) {
        const cl = ['torreta', p, t, f].join('|');
        if (!vistos.has(cl)) { vistos.add(cl); out.push({ clave: cl, fam: ['torreta', p, t].join('|'), m: f, tipo: 'torreta', base: p === PORTADORES[0], prio: 900 - prios * R, construye: () => NV.PilasNova.torreta(p, t, T.torreta.luz, f) }); }
      }
    }
    return out;
  }
  // Los rangos que puede tener un enemigo de ese tipo: los que salen a tu paso (la ventana respecto a R), y los del principio del mundo (rango 1); el nido nace de rango R - 2; el jefe, de rango 1
  function rangosEnemigo(tipo, R) {
    if (tipo === 'jefe') return [1];
    const out = new Set(tipo === 'nido' ? [Math.max(1, R - 2)] : []);
    if (tipo !== 'nido') for (let q = Math.max(1, R + PR.ventana[0]); q <= Math.min(40, R + PR.ventana[1]); q++) out.add(q);
    if (tipo === 'nido' || tipo === 'capitan') out.add(1);
    return [...out];
  }
  const UNICOS = new Set(['jefe', 'nido']);   // el jefe y los nidos salen pocas veces pero se ven mucho: nunca planos (justo detrás de tu nave)
  // Los enemigos que no son rocas: cada tipo en sus rangos, con su tamaño en píxeles de la pila a cada rango tuyo
  function itemsEnemigos(S, prios) {
    const out = [], vistos = new Set(), fac = nvFacSector(S);
    for (const R of rangosDe(S)) {
      const P = nvPixelesMundo(S, R);
      for (const tipo of Object.keys(NV_ENEM)) {
        if (tipo === 'asteroide') continue;
        const id = idFaccion(tipo, fac), tp = tipoPieza(tipo);
        for (const q of rangosEnemigo(tipo, R)) {
          const n = D.escalon(NV.PilasNova.tamEnemigo(id, radioEnemigo(tipo, q), P), pasoDe(tipo)), clave = ['en', id, tp, n].join('|');
          if (vistos.has(clave)) continue;
          vistos.add(clave);
          out.push({ clave, fam: ['en', id, tp].join('|'), m: n, tipo: tp, bytes: bytesEnemigo(n, tp), prio: 500 + (UNICOS.has(tipo) ? 400 : 0) - prios * (R - S.nave.rango) - 20 * Math.abs(q - R), construye: () => NV.PilasNova.enemigoExacto(id, tipo, n) });
        }
      }
    }
    return out;
  }
  // Las rocas: su radio va de 20 a 50 (por el factor del rango al que nacen: hasta nvFactor(R)^0,8), así que su tamaño es continuo; se cocinan unos pocos tamaños. Si el tope no da para las siete
  // variantes de arte en todos los tamaños, caen primero las últimas variantes (prio por variante antes que por rango): en cada tamaño, la roca sin pila usa otra variante del mismo tamaño.
  function itemsRocas(S, prios) {
    const out = [], vistos = new Set(), ids = NV.PilasNova.variantesAsteroide();
    for (const R of rangosDe(S)) {
      const P = nvPixelesMundo(S, R), lo = 20 * 2.3 * P, hi = 50 * Math.pow(nvFactor(R), 0.8) * 2.3 * P;
      for (const n of B.niveles(lo, hi, pasoDe('asteroide'))) ids.forEach((id, j) => {
        const clave = ['en', id, 'asteroide', n].join('|');
        if (vistos.has(clave)) return;
        vistos.add(clave);
        out.push({ clave, fam: 'en|rocas', id, m: n, tipo: 'asteroide', bytes: bytesEnemigo(n, 'asteroide'), prio: 450 - 10 * j - (R - S.nave.rango), construye: () => NV.PilasNova.enemigoExacto(id, 'asteroide', n) });
      });
    }
    return out;
  }
  // Las pilas que se cocinan de un item ya construido: la torreta sin «base» (todas menos la primera) solo cocina su cañón
  const pilasDeItem = (it, res) => (it.tipo === 'torreta' && !it.base ? [res.canon] : NV.PilasNova.pilasDe(res));
  const bytesItem = (it, res) => pilasDeItem(it, res).reduce((s, p) => s + B.bytesPilaKs(p.an, p.la, p.hojas.length, Ks()), 0);
  // El tope de memoria: el de siempre o, con «Ahorro de batería» (core, ADR 218), el pequeño; lo que no cabe se pinta plano
  const topeMb = () => (typeof AHORRO !== 'undefined' && AHORRO.activo() && PR.mbAhorro ? PR.mbAhorro : PR.mb);
  // El plan: { dentro, fuera, bytes, tope } con los items por prioridad y recortados al tope de memoria
  function planea(S) {
    const prios = 25, nave = itemsNave(S, prios);
    for (const it of nave) { const r = it.construye(); it.bytes = r ? bytesItem(it, r) : 0; }
    const tope = topeMb() * B.MB, plan = B.recorta(nave.concat(itemsEnemigos(S, prios), itemsRocas(S, prios)), tope);
    return Object.assign(plan, { tope });
  }

  // ---- cocinar por pasos ----
  const registra = (it, res) => {
    const alta = (fam, r) => { if (!familias.has(fam)) familias.set(fam, []); familias.get(fam).push({ m: it.m, id: it.id, res: r }); };
    alta(it.fam, res);
    if (it.tipo === 'torreta' && it.base) alta('torbase|' + it.fam.split('|')[2], res);
  };
  // Se queda con lo cocinado que la misión nueva también usa (lo demás se suelta: no pasa del tope) y dice qué falta por cocinar
  function conserva(plan) {
    const quiere = new Set(plan.dentro.map(it => it.clave));
    for (const k of [...cocinados.keys()]) if (!quiere.has(k)) cocinados.delete(k);
    familias.clear(); NV.PilasNova.vacia();
    for (const c of cocinados.values()) registra(c.it, c.res);
    return { falta: plan.dentro.filter(it => !cocinados.has(it.clave)), bytes: [...cocinados.values()].reduce((a, c) => a + c.bytes, 0) };
  }
  // Los bytes reales de una pila ya cocinada: lo que miden sus sprites × 96 ángulos, por inclinación
  function bytesReales(pila) { return Ks().reduce((s, K) => { const sp = LONCHAS.sprite(pila, 0, op(K)); return s + sp.cv.width * sp.cv.height * 4 * LONCHAS.PASOS; }, 0); }
  function cocina(it, res) {
    let bytes = 0;
    for (const pila of pilasDeItem(it, res)) { for (const K of Ks()) LONCHAS.precalienta(pila, op(K)); bytes += bytesReales(pila); }
    return bytes;
  }
  // Empieza el precocinado de la misión de S: da { total, hechos, bytes (reales hasta ahora, con lo que ya estaba), reusadas, ms, plan, pendientes, paso(), terminada(), reintenta() }.
  // Lo de misiones anteriores que esta también usa no se vuelve a cocinar (total cuenta solo lo que falta).
  // paso() cocina un item y dice si queda más; los que aún no tienen PNG listo van a `pendientes` y reintenta() los vuelve a probar.
  function inicia(S) {
    estado.planos = 0; estado.aprox = 0; estado.otra = 0;
    const plan = planea(S), ya = conserva(plan), cola = ya.falta;
    const t = { total: cola.length, hechos: 0, bytes: ya.bytes, reusadas: plan.dentro.length - cola.length, ms: 0, plan, pendientes: [], sprites0: LONCHAS.cuenta.sprites };
    const una = it => { const res = it.construye(); if (!res) return false; registra(it, res); const b = cocina(it, res); cocinados.set(it.clave, { it, res, bytes: b }); t.bytes += b; return true; };
    t.paso = () => {
      const ini = performance.now(), it = cola.shift();
      if (it && !una(it)) t.pendientes.push(it);
      t.hechos = t.total - cola.length; t.ms += performance.now() - ini;
      return cola.length > 0;
    };
    t.terminada = () => cola.length === 0;
    t.reintenta = () => { const antes = t.pendientes.length; t.pendientes = t.pendientes.filter(it => !una(it)); return antes - t.pendientes.length; };
    t.cocinaTodo = () => { while (t.paso()); return t; };
    return t;
  }

  // ---- lo cocinado, para el dibujo: la pila del tamaño más cercano si no se aparta de la tolerancia; si no, null (el dibujo usa un plano) ----
  function busca(fam, m, id) {
    const lista = familias.get(fam) || [], c = B.cercano(lista.map(x => x.m), m);
    if (!c || !B.vale(c.razon, PR.tolerancia)) { estado.planos++; return null; }
    if (c.n !== m) estado.aprox++;
    const mismos = lista.filter(x => x.m === c.n), uno = mismos.find(x => x.id === id) || mismos[0];
    if (uno.id !== id && id !== undefined) estado.otra++;
    return uno.res;
  }
  // Un enemigo (id de sprite, tipo de NV_ENEM, tamaño en píxeles de la pila)
  const enemigo = (id, tipo, px) => (tipoPieza(tipo) === 'asteroide' ? busca('en|rocas', px, id) : busca(['en', id, tipoPieza(tipo)].join('|'), px));
  const nave = (casco, rango, f, asp) => { const [tm, tam] = nvMotorRango(casco, rango); return busca(famNave(casco, nvClase(rango, casco), tm, tam, asp), f); };
  // Una torreta: su base (la de railgun, igual para todas) y el cañón de su portador, de la nave que más se parece a f; sin la luz de color (se pinta al dibujar)
  function torreta(portador, tam, f) {
    const c = busca(['torreta', portador, tam].join('|'), f), b = busca('torbase|' + tam, f);
    return c && b ? { base: b.base, canon: c.canon, sube: c.sube, alto: c.alto, hb: b.hb } : null;
  }
  function vacia() { cocinados.clear(); familias.clear(); estado.planos = 0; estado.aprox = 0; estado.otra = 0; NV.PilasNova.vacia(); }
  const resumen = () => ({ familias: familias.size, planos: estado.planos, aprox: estado.aprox, otraVariante: estado.otra });

  return { PRESUPUESTO: PR, op, Ks, planea, inicia, enemigo, nave, torreta, vacia, resumen, bytesReales };
})();
// El precocinado entero de una vez (la pantalla de carga usa NV.Precocina3d.inicia(S) y va llamando a paso()); sin el flag no hace nada
function nvPrecocina3d(S) { return nvModo3d() ? NV.Precocina3d.inicia(S).cocinaTodo() : null; }
