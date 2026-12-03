// Fans Of · paquete games/cooking/paquetes/juego-2.js (construir, ADR 276): 7 archivos; la tabla de líneas va en games/cooking/paquetes/juego-2.js.lineas.json
// Fans of Cooking · IA: el compañero de cocina (y los bots de las pruebas de equilibrio): lo que DECIDE. Cada paso mira la cocina y decide qué hacer
// con los pedidos, del más urgente al más nuevo: apagar fuegos, encender lo apagado, ir a por ingredientes, cortar, cocinar, emplatar, servir, lavar o mandar cosas por la
// cinta si lo que necesita está al otro lado. Camina por un camino (BFS) hasta la casilla de al lado del objetivo y pulsa COGER o USAR como una persona.
// Andar hasta el objetivo y pulsar está en ia-camino.js (se carga antes). Sin DOM: se prueba con Node. Las decisiones se recalculan cada pocos pasos.
'use strict';
const IA = (() => {
  const T = COOK.tile, { distancias, acceso, alcanzable, ruta } = IA_CAMINO;
  const estado = c => (c.ia && c.ia.espera !== undefined) ? c.ia : (c.ia = { plan: null, ruta: null, acc: null, t: 0, claim: null, espera: 0, ultimo: 0, huye: 0, mejor: 1e9, sinAvance: 0 });
  const tileDe = c => [Math.floor(c.x / T), Math.floor(c.y / T)];
  const esMulti = (sub, lista) => { const m = {}; for (const [a, b] of lista) m[a + ':' + b] = (m[a + ':' + b] || 0) + 1; for (const [a, b] of sub) { if (!m[a + ':' + b]) return false; m[a + ':' + b]--; } return true; };
  const resta = (lista, sub) => { const r = lista.slice(); for (const [a, b] of sub) { const i = r.findIndex(([x, y]) => x === a && y === b); if (i >= 0) r.splice(i, 1); } return r; };

  /* ---------- buscar cosas en la cocina ---------- */
  const casillas = P => P.tiles.flat();
  const lista = (P, f) => casillas(P).filter(f);
  const libre = t => (t.t === 'encimera' || t.t === 'tabla') && !t.item && !t.fuego;
  const masCerca = (D, ts) => { let m = null, md = 1e9; for (const t of ts) { const a = acceso(D, t); if (a && a.d < md) { md = a.d; m = t; } } return m; };
  const conItem = (P, f) => lista(P, t => t.item && t.t !== 'cinta' && f(t.item, t));   // lo que va por la cinta está en tránsito
  const esIng = (it, ing, est) => it.tipo === 'ing' && it.ing === ing && it.estado === est;
  const INGS = ing => INGREDIENTES[ing] || {};
  // el estado en que sale del cajón o de la tabla, y a dónde va luego, para un [ingrediente, estado final]
  function pasos(ing, est) {
    const I = INGS(ing), p = [];
    if (I.cortar) p.push('tabla');
    if (est === 'cocinado') p.push('fogon');
    return p;
  }

  /* ---------- qué hacer: devuelve { objetivo: tile, accion: 'coger'|'usar'|'lanzar', claim } o { espera } ---------- */
  function decide(P, c, D) {
    const otro = P.cocineros.find(o => o !== c), claimOtro = otro && otro.ia ? otro.ia.claim : null, m = c.item;
    const propio = (clave) => claimOtro !== clave;
    // 1. fuego: a por el extintor y a apagar
    const fuegos = lista(P, t => t.fuego && alcanzable(D, t));
    if (fuegos.length) {
      if (m && m.tipo === 'extintor') return { objetivo: masCerca(D, fuegos), accion: 'usar', claim: 'fuego' };
      const ext = conItem(P, (it, t) => it.tipo === 'extintor' && alcanzable(D, t));
      if (ext.length && propio('fuego')) { if (m) return soltar(P, c, D); return { objetivo: masCerca(D, ext), accion: 'coger', claim: 'fuego' }; }
    }
    if (m && m.tipo === 'extintor') { const sitio = lista(P, t => t.t === 'extintor' && !t.item && alcanzable(D, t)); if (sitio.length) return { objetivo: masCerca(D, sitio), accion: 'coger' }; return soltar(P, c, D); }
    // 2. lo apagado se enciende
    const apagados = lista(P, t => t.apagado && !t.fuego && alcanzable(D, t));
    if (apagados.length) return { objetivo: masCerca(D, apagados), accion: 'lanzar' };
    // 3. lo quemado, a la basura
    if (m && m.estado === 'quemado') { const b = lista(P, t => t.t === 'basura' && alcanzable(D, t)); if (b.length) return { objetivo: masCerca(D, b), accion: 'coger' }; }
    const quemados = conItem(P, (it, t) => it.estado === 'quemado' && (t.t === 'fogon' || t.t === 'horno' || t.t === 'olla') && !t.fuego && alcanzable(D, t));
    if (quemados.length && !m) return { objetivo: masCerca(D, quemados), accion: 'coger' };
    // 4. los pedidos, del más urgente al más nuevo: si con uno solo puedo esperar (se está cocinando), adelanto el siguiente
    const peds = P.pedidos.slice().sort((a, b) => a.t - b.t);
    if (!peds.length) return ocio(P, c, D);
    let primero = null;
    for (const ped of peds) { const r = pedido(P, c, D, ped); if (!r) continue; if (!r.espera) return r; if (!primero) primero = r; }
    return primero || ocio(P, c, D);
  }
  // qué hacer por un pedido concreto (o { espera } si por él no puedo hacer nada ahora)
  function pedido(P, c, D, ped) {
    const otro = P.cocineros.find(o => o !== c), claimOtro = otro && otro.ia ? otro.ia.claim : null, m = c.item, miClaim = c.ia ? c.ia.claim : null;
    // una tarea es mía si el otro no la tiene pedida; si los dos la pedimos a la vez, se la queda el cocinero 1 y el 2 cede (así no se intercambian sin parar)
    const propio = (clave) => claimOtro !== clave || (c.i === 0 && miClaim === clave);
    const R = RECETA[ped.receta], F = recetaFinal(R);
    // mi plato: en la mano o en una encimera a mi alcance, con cosas que valen para este pedido (el más completo)
    const platos = conItem(P, (it, t) => it.tipo === 'plato' && !it.sucio && esMulti(it.ings, F) && (t.t === 'encimera' || t.t === 'tabla' || t.t === 'suelo') && alcanzable(D, t)).sort((a, b) => b.item.ings.length - a.item.ings.length);
    const miPlatoEnMano = m && m.tipo === 'plato' && !m.sucio && esMulti(m.ings, F);
    const om = otro && otro.item, platoOtro = om && om.tipo === 'plato' && !om.sucio && esMulti(om.ings, F) ? { item: om, otro: true } : null;
    const plato = miPlatoEnMano ? { item: m, mano: true } : platos.length ? { item: platos[0].item, tile: platos[0] } : platoOtro;
    const faltan = plato ? resta(F, plato.item.ings) : F.slice();
    const vent = lista(P, t => t.t === 'ventanilla');
    // plato completo: a servir (o a la cinta si la ventanilla está al otro lado)
    if (plato && !faltan.length) {
      if (plato.otro) return ocio(P, c, D);   // lo lleva el otro: que lo sirva
      if (!plato.mano) { if (m) return soltar(P, c, D); return { objetivo: plato.tile, accion: 'coger' }; }
      const v = masCerca(D, vent); if (v) return { objetivo: v, accion: 'coger' };
      return enviar(P, c, D);
    }
    // si llevo algo que no es mi plato ni sirve para lo que falta: si vale para otro pedido, paso a ese; si no, lo dejo
    if (m && !miPlatoEnMano) {
      if (!sirvePara(m, R, faltan)) { if (P.pedidos.some(p2 => p2 !== ped && sirvePara(m, RECETA[p2.receta], recetaFinal(RECETA[p2.receta])))) return null; return soltar(P, c, D); }
    }
    // sopa: la olla
    if (R.olla) return sopa(P, c, D, R, plato, F);
    // receta normal sin plato todavía: primero el plato, que es la «base» en una encimera a la que van los ingredientes
    if (!plato && !R.horno && !R.olla && !m && propio('plato:' + ped.id)) {
      const algoListo = F.some(([ing, est]) => conItem(P, (it, t) => esIng(it, ing, est) && alcanzable(D, t)).length);
      if (algoListo) { const pl = platoLimpio(P, D); if (pl) return Object.assign(pl, { claim: 'plato:' + ped.id }); }
    }
    if (R.horno) return horneado(P, c, D, R, plato, F);
    // receta normal: cada ingrediente que falta, por orden; el otro bot no repite el mismo
    const tareas = faltan.map(([ing, est], i) => ({ ing, est, clave: ped.id + ':' + ing + ':' + faltan.slice(0, i).filter(([a]) => a === ing).length }));
    // primero lo que ya tenía pedido, luego lo que llevo en la mano: así no cambio de tarea a cada paso
    tareas.sort((a, b) => (b.clave === miClaim) - (a.clave === miClaim) || ((m && m.tipo === 'ing') ? (b.ing === m.ing) - (a.ing === m.ing) : 0));
    const listoYa = (ing, est) => conItem(P, (it, t) => esIng(it, ing, est) && alcanzable(D, t)).length > 0;
    for (const { ing, est, clave } of tareas) {
      // lo que ya está listo lo recoge quien lleva el plato, aunque lo preparase el otro
      if (!propio(clave) && !(plato && plato.mano && listoYa(ing, est))) continue;
      const r = ingrediente(P, c, D, ing, est, plato, clave); if (r) return r;
    }
    if (plato && plato.mano && m) return soltar(P, c, D);   // con el plato en la mano y nada que recoger: lo dejo y ayudo
    return ocio(P, c, D);
  }
  // ¿lo que llevo vale para esta receta (o para lo que le falta al plato)?
  function sirvePara(m, R, faltan) {
    if (m.tipo === 'ing') return faltan.some(([a, b]) => a === m.ing && (b === m.estado || pasos(m.ing, b).length)) || (!!R.olla && R.olla.includes(m.ing)) || (!!R.horno && R.ings.some(([a]) => a === m.ing));
    if (m.tipo === 'monton') return !!R.horno && esMulti(m.ings, R.ings);
    return false;
  }
  // consigue [ing, est] y llévalo al plato. Mira primero si ya hay uno listo o a medias.
  function ingrediente(P, c, D, ing, est, plato, clave) {
    const m = c.item, I = INGS(ing);
    // llevo justo ese ingrediente listo: al plato (si el plato está en la mano del otro, a una encimera)
    if (m && esIng(m, ing, est)) return alPlato(P, c, D, plato, clave);
    // listo en una estación (fogón) o en una encimera, tabla, suelo o cinta
    const listos = conItem(P, (it, t) => esIng(it, ing, est) && alcanzable(D, t) && !t.fuego);
    // el plato lo lleva el otro: lo que ya está listo lo recoge él; yo solo preparo lo que falte
    if (plato && plato.otro && listos.length) return { espera: true, claim: clave };
    // con el plato en la mano: si el ingrediente ya está listo en algún sitio, voy a recogerlo con el plato; si se está haciendo, espero al lado; si no, dejo el plato y lo preparo
    const cocinando = conItem(P, (it, t) => it.tipo === 'ing' && it.ing === ing && t.t === 'fogon' && it.estado !== 'cocinado' && it.estado !== 'quemado' && alcanzable(D, t));
    if (plato && plato.mano) {
      if (listos.length) return { objetivo: masCerca(D, listos), accion: 'coger', claim: clave };
      if (cocinando.length && est === 'cocinado') return { objetivo: masCerca(D, cocinando), accion: 'esperar', claim: clave };
      return null;   // nada que recoger de este: a ver el siguiente (y si no hay nada, pedido() deja el plato y ayuda)
    }
    const enEstacion = listos.filter(t => t.t === 'fogon' || t.t === 'olla' || t.t === 'horno'), sueltos = listos.filter(t => t.t !== 'fogon' && t.t !== 'olla' && t.t !== 'horno');
    if (enEstacion.length) {   // con el plato en la mano se recoge directamente
      if (plato && plato.mano) return { objetivo: masCerca(D, enEstacion), accion: 'coger', claim: clave };
      if (plato && plato.tile) { if (m) return soltar(P, c, D, clave); return { objetivo: plato.tile, accion: 'coger', claim: clave }; }
      if (!m && !plato) { const pl = platoLimpio(P, D); if (pl) return pl; }
      if (!m) return { objetivo: masCerca(D, enEstacion), accion: 'coger', claim: clave };
    }
    if (sueltos.length) {
      if (m) return soltar(P, c, D, clave);
      if (!plato && sueltos.every(t => t.t !== 'tabla')) return { espera: true, claim: clave };   // ya está listo en una encimera y no hay plato aún: se queda ahí hasta que llegue
      return { objetivo: masCerca(D, sueltos), accion: 'coger', claim: clave };
    }
    // a medias: cocinándose (espero), o crudo en la tabla (corto), o cortado y hay que cocinarlo
    if (cocinando.length && est === 'cocinado') {   // se está haciendo: voy a por el plato y espero al lado para sacarlo a tiempo
      if (plato && plato.mano) return { objetivo: masCerca(D, cocinando), accion: 'esperar', claim: clave };
      if (plato && plato.tile) { if (m) return soltar(P, c, D, clave); return { objetivo: plato.tile, accion: 'coger', claim: clave }; }
      if (!m && !plato) { const pl = platoLimpio(P, D); if (pl) return Object.assign(pl, { claim: clave }); }
      if (m) return soltar(P, c, D, clave);
      return { espera: true, claim: clave };
    }
    if (I.cortar) {
      const enTabla = conItem(P, (it, t) => t.t === 'tabla' && esIng(it, ing, 'crudo') && alcanzable(D, t));
      if (enTabla.length) { if (m) return soltar(P, c, D, clave); return { objetivo: masCerca(D, enTabla), accion: 'usar', claim: clave }; }
      const cortados = conItem(P, (it, t) => esIng(it, ing, 'cortado') && t.t !== 'fogon' && alcanzable(D, t));
      if (est === 'cocinado' && cortados.length) { if (m && !esIng(m, ing, 'cortado')) return soltar(P, c, D, clave); if (!m) return { objetivo: masCerca(D, cortados), accion: 'coger', claim: clave }; }
    }
    if (m && esIng(m, ing, 'cortado') && est === 'cocinado') return aEstacion(P, c, D, 'fogon', clave);
    if (m && esIng(m, ing, 'crudo')) {
      if (I.cortar) return aEstacion(P, c, D, 'tabla', clave);
      if (est === 'cocinado') return aEstacion(P, c, D, 'fogon', clave);
      return alPlato(P, c, D, plato, clave);
    }
    // empezar: uno crudo que ande suelto (llegado por la cinta, por ejemplo) o el cajón, con las manos vacías
    if (m) return soltar(P, c, D, clave);
    const crudos = conItem(P, (it, t) => esIng(it, ing, 'crudo') && t.t !== 'tabla' && t.t !== 'fogon' && t.t !== 'horno' && alcanzable(D, t));
    if (crudos.length) return { objetivo: masCerca(D, crudos), accion: 'coger', claim: clave };
    if (yaEnviados(P, c, D, ing) >= hacenFalta(P, ing)) return { espera: true, claim: clave };   // ya hay bastantes de ese al otro lado o de camino
    const cajones = lista(P, t => t.t === 'cajon' && t.ing === ing && alcanzable(D, t));
    if (cajones.length) return { objetivo: masCerca(D, cajones), accion: 'coger', claim: clave };
    return null;   // no está a mi alcance: que lo haga el otro
  }
  function aEstacion(P, c, D, tipo, clave) {
    const libres = lista(P, t => t.t === tipo && !t.item && !t.fuego && (tipo !== 'olla' || !t.ings.length || t.ings.length < 3) && alcanzable(D, t));
    if (libres.length) return { objetivo: masCerca(D, libres), accion: 'coger', claim: clave };
    const hay = lista(P, t => t.t === tipo);
    if (hay.length && !hay.some(t => alcanzable(D, t))) {   // está al otro lado: por la cinta (si no va ya de camino lo que piden)
      if (c.item && c.item.tipo === 'ing' && yaEnviados(P, c, D, c.item.ing) >= hacenFalta(P, c.item.ing)) return { espera: true, claim: clave };
      return enviar(P, c, D, clave);
    }
    if (tipo === 'tabla' && c.item) {   // la tabla está ocupada: si hay encimera libre dejo lo mío y corto lo que haya; si no, espero a que se libere
      const enc = lista(P, t => t.t === 'encimera' && !t.item && !t.fuego && alcanzable(D, t)); if (enc.length) return soltar(P, c, D, clave);
      const atascada = lista(P, t => t.t === 'tabla' && alcanzable(D, t)).every(t => t.item && t.item.estado !== 'crudo');
      return atascada ? soltar(P, c, D, clave) : { espera: true, claim: clave };
    }
    if (tipo === 'tabla' && !c.item) { const ocupadas = lista(P, t => t.t === 'tabla' && t.item && t.item.estado !== 'crudo' && alcanzable(D, t)); if (ocupadas.length) return { objetivo: masCerca(D, ocupadas), accion: 'coger', claim: clave }; }
    return { espera: true, claim: clave };
  }
  function alPlato(P, c, D, plato, clave) {
    if (plato && plato.otro) return soltar(P, c, D, clave);   // el plato lo lleva el otro: se lo dejo en una encimera y lo recoge
    if (plato && !plato.mano) return { objetivo: plato.tile, accion: 'coger', claim: clave };
    if (plato && plato.mano) return null;
    // no hay plato: dejo el ingrediente en una encimera y voy a por uno; si los platos están al otro lado, lo mando por la cinta
    const pl = platoLimpio(P, D); if (!pl) { const Pt = lista(P, t => t.t === 'platos' || t.t === 'fregadero'); if (Pt.length && !Pt.some(t => alcanzable(D, t))) return enviar(P, c, D, clave); }
    return soltar(P, c, D, clave);
  }
  function platoLimpio(P, D) {
    const sitios = lista(P, t => ((t.t === 'platos' && t.platos > 0) || (t.t === 'fregadero' && t.limpios > 0)) && alcanzable(D, t));
    if (sitios.length) return { objetivo: masCerca(D, sitios), accion: 'coger' };
    const sueltos = conItem(P, (it, t) => it.tipo === 'plato' && !it.sucio && !it.ings.length && alcanzable(D, t));
    if (sueltos.length) return { objetivo: masCerca(D, sueltos), accion: 'coger' };
    const lavar = lista(P, t => t.t === 'fregadero' && t.sucios > 0 && alcanzable(D, t));
    if (lavar.length) return { objetivo: masCerca(D, lavar), accion: 'usar' };
    return null;
  }
  function sopa(P, c, D, R, plato, F) {
    const m = c.item, ollas = lista(P, t => t.t === 'olla' && !t.fuego && alcanzable(D, t));
    const hecha = ollas.filter(t => t.item && t.item.ing === 'sopa' && t.item.estado === R.olla.slice().sort().join('+'));
    if (hecha.length) {
      if (plato && plato.mano) return { objetivo: masCerca(D, hecha), accion: 'coger' };
      if (m) return soltar(P, c, D);
      if (plato) return { objetivo: plato.tile, accion: 'coger' };
      return platoLimpio(P, D) || { espera: true };
    }
    const raras = ollas.filter(t => t.item && t.item.ing === 'sopa'); if (raras.length && !m) return { objetivo: masCerca(D, raras), accion: 'coger' };
    // qué falta en la olla (la que más tenga de esta receta)
    const olla = ollas.filter(t => !t.item && t.ings.every(([n]) => R.olla.includes(n))).sort((a, b) => b.ings.length - a.ings.length)[0];
    if (!olla) {   // la olla está al otro lado (o todas ocupadas con otra cosa)
      if (ollas.length) return { espera: true };
      if (m) {
        if (m.tipo === 'plato') return enviar(P, c, D, 'plato:cinta');
        if (m.tipo === 'ing' && R.olla.includes(m.ing)) { const est = INGS(m.ing).cortar ? 'cortado' : 'crudo', clave = 'cinta:' + m.ing; if (m.estado === est) return enviar(P, c, D, clave); return ingrediente(P, c, D, m.ing, est, null, clave) || soltar(P, c, D); }
        return soltar(P, c, D);
      }
      return mandarPlato(P, c, D, 'olla') || enviarIngs(P, c, D, R.olla.map(n => [n, INGS(n).cortar ? 'cortado' : 'crudo']), 'olla');
    }
    const faltan = R.olla.slice(); for (const [n] of olla.ings) { const i = faltan.indexOf(n); if (i >= 0) faltan.splice(i, 1); }
    const otro = P.cocineros.find(o => o !== c), claimOtro = otro && otro.ia ? otro.ia.claim : null;
    if (!faltan.length) return esperarCon(P, c, D, olla, plato, m, claimOtro);   // se está haciendo: a por el plato y a esperar al lado
    for (const ing of faltan) {
      const est = INGS(ing).cortar ? 'cortado' : 'crudo', clave = 'olla:' + ing; if (claimOtro === clave) continue;
      if (m && esIng(m, ing, est)) return { objetivo: olla, accion: 'coger', claim: clave };
      const r = ingrediente(P, c, D, ing, est, { tile: olla, item: { ings: [] } }, clave); if (r) return r;
    }
    return ocio(P, c, D);
  }
  function horneado(P, c, D, R, plato, F) {
    const m = c.item, hornos = lista(P, t => t.t === 'horno' && !t.fuego && alcanzable(D, t));
    const hecho = hornos.filter(t => t.item && t.item.tipo === 'monton' && t.item.estado === 'horneado' && claveIngs(t.item.ings) === claveIngs(F));
    if (hecho.length) {
      if (plato && plato.mano) return { objetivo: masCerca(D, hecho), accion: 'coger' };
      if (m) return soltar(P, c, D);
      if (plato) return { objetivo: plato.tile, accion: 'coger' };
      return platoLimpio(P, D) || { espera: true };
    }
    if (!hornos.length && lista(P, t => t.t === 'horno').length && !m) { const r = mandarPlato(P, c, D, 'horno'); if (r) return r; }
    const cociendo = hornos.filter(t => t.item && t.item.estado !== 'quemado');
    if (cociendo.length) {   // se está haciendo: si llevo otro montón, a otro horno; si no, a por el plato y a esperar al lado
      if (m && m.tipo === 'monton') return aEstacion(P, c, D, 'horno', 'horno');
      const otro = P.cocineros.find(o => o !== c);
      return esperarCon(P, c, D, masCerca(D, cociendo), plato, m, otro && otro.ia ? otro.ia.claim : null);
    }
    // el montón: en la mano o en una encimera
    const completo = ings => claveIngs(ings) === claveIngs(R.ings);
    if (m && m.tipo === 'monton' && completo(m.ings)) return aEstacion(P, c, D, 'horno', 'horno');
    // el montón puede ser un montón de verdad o un solo ingrediente de la receta esperando en una encimera
    const ingsDe = it => it.tipo === 'monton' ? it.ings : [[it.ing, it.estado]];
    const montones = conItem(P, (it, t) => ((it.tipo === 'monton' && it.estado === 'crudo') || (it.tipo === 'ing' && t.t === 'encimera')) && esMulti(ingsDe(it), R.ings) && (t.t === 'encimera' || t.t === 'tabla' || t.t === 'suelo') && alcanzable(D, t)).sort((a, b) => ingsDe(b.item).length - ingsDe(a.item).length);
    const mont = m && m.tipo === 'monton' ? { item: { ings: m.ings }, mano: true } : montones.length ? { item: { ings: ingsDe(montones[0].item) }, tile: montones[0] } : null;
    if (mont && completo(mont.item.ings) && !mont.mano) { if (m) return soltar(P, c, D); return { objetivo: mont.tile, accion: 'coger' }; }
    const faltan = resta(R.ings, mont ? mont.item.ings : []);
    const otro = P.cocineros.find(o => o !== c), claimOtro = otro && otro.ia ? otro.ia.claim : null;
    for (const [ing, est] of faltan) {
      const clave = 'horno:' + ing; if (claimOtro === clave) continue;
      if (m && esIng(m, ing, est)) {
        if (mont && !mont.mano) return { objetivo: mont.tile, accion: 'coger', claim: clave };
        if (mont && mont.mano) return null;
        // no hay montón: este ingrediente empieza uno en una encimera libre
        const libres = lista(P, t => t.t === 'encimera' && !t.item && !t.fuego && alcanzable(D, t)); if (libres.length) return { objetivo: masCerca(D, libres), accion: 'coger', claim: clave };
        return enviar(P, c, D, clave);
      }
      if (m && m.tipo === 'monton' && mont && mont.mano) {   // llevo el montón y el ingrediente que falta está suelto: lo dejo y voy a por él
        const sueltos = conItem(P, (it, t) => esIng(it, ing, est) && alcanzable(D, t)); if (sueltos.length) return soltar(P, c, D);
        return { espera: true };
      }
      const r = ingrediente(P, c, D, ing, est, mont ? { tile: mont.tile, item: { ings: [] }, mano: mont.mano } : null, clave); if (r) return r;
    }
    return ocio(P, c, D);
  }
  // algo se está cocinando en `t` (olla u horno): quien lleve el plato espera al lado; si nadie lo lleva, uno va a por él
  function esperarCon(P, c, D, t, plato, m, claimOtro) {
    if (plato && plato.mano) return { objetivo: t, accion: 'esperar', claim: 'plato:' + t.t };
    if (!m && !plato && claimOtro !== 'plato:' + t.t) { const pl = platoLimpio(P, D); if (pl) return Object.assign(pl, { claim: 'plato:' + t.t }); }
    return { espera: true };
  }
  // deja lo que llevo en una encimera libre (o en la cinta si no hay)
  function soltar(P, c, D, clave) {
    const m = c.item; if (!m) return null;
    const r = soltarDonde(P, c, D, m); if (r && clave) r.claim = clave; return r;
  }
  function soltarDonde(P, c, D, m) {
    const encimeras = lista(P, t => t.t === 'encimera' && !t.item && !t.fuego && alcanzable(D, t)); if (encimeras.length) return { objetivo: masCerca(D, encimeras), accion: 'coger' };
    if (m.tipo !== 'plato') { const libres = lista(P, t => libre(t) && alcanzable(D, t)); if (libres.length) return { objetivo: masCerca(D, libres), accion: 'coger' }; }
    const cintas = lista(P, t => t.t === 'cinta' && !t.item && alcanzable(D, t) && seAleja(P, D, t)); if (cintas.length) return { objetivo: masCerca(D, cintas), accion: 'coger' };
    if (m.tipo === 'plato' && !m.ings.length) { const pl = lista(P, t => t.t === 'platos' && alcanzable(D, t)); if (pl.length) return { objetivo: masCerca(D, pl), accion: 'coger' }; }
    if (m.tipo !== 'plato') { const b = lista(P, t => t.t === 'basura' && alcanzable(D, t)); if (b.length) return { objetivo: masCerca(D, b), accion: 'coger' }; }
    return { espera: true };
  }
  // lo que llevo va al otro lado: a una cinta libre
  function enviar(P, c, D, clave) {
    const cintas = lista(P, t => t.t === 'cinta' && !t.item && alcanzable(D, t) && seAleja(P, D, t)); if (cintas.length && c.item) return { objetivo: masCerca(D, cintas), accion: 'coger', claim: clave };
    return { espera: true, claim: clave };
  }
  // ¿esta cinta lleva las cosas al otro lado? Sigue la cinta hasta donde suelta y mira si esa casilla no es mía
  function seAleja(P, D, t) {
    let x = t.x, y = t.y;
    for (let i = 0; i < 20; i++) { const u = PARTIDA.tile(x, y); if (!u || u.t !== 'cinta') return !!u && (u.t === 'suelo' || u.t === 'encimera') && D.dist[x + ',' + y] === undefined && !alcanzable(D, u); x += u.dir[0]; y += u.dir[1]; }
    return false;
  }
  // la estación está al otro lado y allí no tienen plato limpio ni va uno por la cinta: les mando uno
  function mandarPlato(P, c, D, tipo) {
    const otro = P.cocineros.find(o => o !== c); if (!otro || !otro.ia || !otro.ia.D) return null;
    const cocinando = lista(P, t => t.t === tipo && (t.item || (t.ings && t.ings.length))); if (!cocinando.length) return null;
    if (platoLimpio(P, otro.ia.D) || (otro.item && otro.item.tipo === 'plato')) return null;
    if (lista(P, t => t.t === 'cinta' && t.item && t.item.tipo === 'plato').length) return null;
    const pl = platoLimpio(P, D); if (pl && pl.accion === 'coger') return Object.assign(pl, { claim: 'plato:cinta' });
    return null;
  }
  // desde el lado de los cajones: preparar ingredientes y mandarlos por la cinta (olla al otro lado)
  function enviarIngs(P, c, D, lista_, tipo) {
    for (const [ing, est] of lista_) {
      if (yaEnviados(P, c, D, ing) >= hacenFalta(P, ing)) continue;   // ya va de camino lo que piden
      const r = ingrediente(P, c, D, ing, est, null, 'cinta:' + ing); if (r && !r.espera) return r;
    }
    return ocio(P, c, D);
  }
  // cuántos de ese ingrediente ya están al otro lado, en la cinta, en la mano del otro o dentro de una olla
  function yaEnviados(P, c, D, ing) {
    const otro = P.cocineros.find(o => o !== c); let n = 0;
    for (const t of casillas(P)) {
      if (t.item && t.item.tipo === 'ing' && t.item.ing === ing && t.item.estado !== 'quemado' && (t.t === 'cinta' || !alcanzable(D, t))) n++;
      if (t.ings) for (const [a] of t.ings) if (a === ing) n++;
    }
    if (otro && otro.item && otro.item.tipo === 'ing' && otro.item.ing === ing) n++;
    return n;
  }
  // cuántos de ese ingrediente piden los pedidos de ahora, quitando los platos, sopas y horneados que ya lo llevan
  function hacenFalta(P, ing) {
    let n = 0; for (const p of P.pedidos) { const R = RECETA[p.receta]; n += (R.olla || R.ings.map(([a]) => a)).filter(a => a === ing).length; }
    for (const t of casillas(P)) { const it = t.item; if (!it) continue; if (it.tipo === 'ing' && it.ing === 'sopa' && it.estado !== 'quemado') n -= it.estado.split('+').filter(a => a === ing).length; else if ((it.tipo === 'plato' || it.tipo === 'monton') && it.estado !== 'quemado') n -= it.ings.filter(([a]) => a === ing).length; }
    for (const c of P.cocineros) { const it = c.item; if (it && (it.tipo === 'plato' || it.tipo === 'monton')) n -= it.ings.filter(([a]) => a === ing).length; }
    return Math.max(0, n);
  }
  // sin nada que hacer: lavar platos, recoger lo que llegue por la cinta o quedarse quieto
  function ocio(P, c, D) {
    if (c.item) return soltar(P, c, D);
    // lo que llega por la cinta se queda en el suelo y la atasca: lo recojo y lo dejo en una encimera
    const llegados = conItem(P, (it, t) => t.t === 'suelo' && alcanzable(D, t)); if (llegados.length && lista(P, t => t.t === 'encimera' && !t.item && alcanzable(D, t)).length) return { objetivo: masCerca(D, llegados), accion: 'coger' };
    const lavar = lista(P, t => t.t === 'fregadero' && t.sucios > 0 && alcanzable(D, t)); if (lavar.length) return { objetivo: masCerca(D, lavar), accion: 'usar' };
    return { espera: true };
  }

  return { paso: IA_CAMINO.paso, decide, distancias };
})();

;
// Fans of Cooking · CONTROLES: el teclado compartido. Cada tecla pulsada se apunta aquí y, en cada paso, se vuelca en la entrada de su cocinero
// (moverse, coger, usar, cambiar). Sin ratón: todo lo de la partida se hace con teclas; las pantallas tienen botones por si acaso.
'use strict';
const CONTROLES = (() => {
  const abajo = new Set(), pulsadas = new Set();   // las que están pulsadas ahora y las que se han pulsado desde el último paso (flancos)
  let activo = true;
  addEventListener('keydown', e => {
    if (!activo || e.repeat) { if (activo && esDeJuego(e.code)) e.preventDefault(); return; }
    if (esDeJuego(e.code)) { abajo.add(e.code); pulsadas.add(e.code); e.preventDefault(); }
  });
  addEventListener('keyup', e => { abajo.delete(e.code); });
  addEventListener('blur', () => abajo.clear());
  const TODAS = new Set(); for (const j of ['j1', 'j2']) for (const k in COOK.teclas[j]) for (const c of COOK.teclas[j][k]) TODAS.add(c);
  function esDeJuego(code) { return TODAS.has(code); }
  const alguna = (lista, set) => lista.some(c => set.has(c));

  // vuelca las teclas en los cocineros. En solitario las dos manos (WASD y flechas) llevan al cocinero activo.
  function volcar(P) {
    for (const c of P.cocineros) {
      const e = c.entrada; e.mx = 0; e.my = 0;
      if (c.ia) continue;   // al compañero IA no le llegan teclas
      const juegos = P.modo === 'dobles' ? [c.i ? 'j2' : 'j1'] : (c.i === P.activo ? ['j1', 'j2'] : []);
      for (const j of juegos) {
        const K = COOK.teclas[j];
        if (alguna(K.izquierda, abajo)) e.mx -= 1; if (alguna(K.derecha, abajo)) e.mx += 1;
        if (alguna(K.arriba, abajo)) e.my -= 1; if (alguna(K.abajo, abajo)) e.my += 1;
        if (alguna(K.coger, pulsadas)) e.coger = true;
        if (alguna(K.usar, pulsadas)) e.lanzar = true;
        if (alguna(K.usar, abajo)) e.usar = true; else if (!alguna(K.usar, abajo) && juegos.length === 1) e.usar = false;
        if (alguna(K.cambiar, pulsadas) && P.modo === 'solo') e.cambiar = true;
      }
      if (P.modo !== 'dobles' && c.i === P.activo) e.usar = ['j1', 'j2'].some(j => alguna(COOK.teclas[j].usar, abajo));
      if (P.modo === 'dobles') e.usar = alguna(COOK.teclas[c.i ? 'j2' : 'j1'].usar, abajo);
    }
    pulsadas.clear();
  }
  const pausaPulsada = () => { const si = alguna(COOK.teclas.pausa, pulsadas); return si; };
  function limpia() { pulsadas.clear(); abajo.clear(); }
  return { volcar, limpia, activar: v => { activo = v; if (!v) limpia(); }, pulsada: code => pulsadas.has(code), pausaPulsada };
})();

;
// Fans of Cooking · Novedades: el registro de versiones (publicar.py busca aquí la entrada de cada versión; la web la enseña en ACTUALIZACIONES).
'use strict';
const NEWS = [
  { v: '0.2.30', real: ["<b>MEJORAS POR DENTRO</b>: los juegos se bajan más rápido al actualizar: solo se descargan los archivos que han cambiado."], joke: ["Microblizz ha puesto una etiqueta a cada archivo y Phony ha intentado descargarse a sí mismo."] },
  { v: '0.2.29', real: ["<b>MEJORAS POR DENTRO</b>: el panel de herramientas de desarrollo se ordena en pestañas de colores."], joke: ["Microblizz ha ordenado el cajón de herramientas y Phony ha encontrado el calcetín que le faltaba."] },
  { v: '0.2.28', real: ["<b>MEJORAS POR DENTRO</b>: hemos hecho limpieza en los sistemas internos para que todo vaya más ligero."], joke: ["Microblizz ha barrido los interruptores viejos y Phony sigue buscando dónde se enciende la luz."] },
  { v: '0.2.27', real: ["<b>MEJORAS POR DENTRO</b>: la portada en inglés ya no se queda solo con el fondo la primera vez que entras."], joke: ["Microblizz ha subido el telón y Phony ya no se queda solo entre bambalinas."] },
  { v: '0.2.26', real: ["<b>MEJORAS POR DENTRO</b>: la niebla de la pantalla de carga cambia con la estación del año."], joke: ["Microblizz ha sacado la niebla de temporada y Phony ha vuelto a ponerse la bufanda en pleno verano."] },
  { v: '0.2.25', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se cubre de niebla nevada en invierno."], joke: ["Microblizz ha sacudido la niebla y Phony se ha hecho un muñeco de nieve sin pedir permiso."] },
  { v: '0.2.24', real: ["<b>MEJORAS POR DENTRO</b>: el botón atrás del móvil ahora lo escucha el núcleo de Fans Of, y cada juego decide qué hacer."], joke: ["Microblizz ha enseñado al botón atrás a no salir corriendo y Phony se ha quedado dentro del armario."] },
  { v: '0.2.23', real: ["<b>MEJORAS POR DENTRO</b>: la ventana de elegir partida recuerda lo que elegiste y no deja pisar tu partida al recargar."], joke: ["Microblizz ha puesto un candado a tu partida y Phony ha perdido la llave en el microondas."] },
  { v: '0.2.22', real: ["<b>MEJORAS POR DENTRO</b>: ajustes de rendimiento y de ahorro de batería en los sistemas internos de la web."], joke: ["Microblizz ha puesto la web en modo ahorro y Phony ha apagado hasta la luz de la nevera de los becarios."] },
  { v: '0.2.21', real: ["<b>MEJORAS POR DENTRO</b>: la web tiene una página 404 propia que reenvía las direcciones antiguas, y el anuncio con premio es más claro."], joke: ["Microblizz ha puesto un cartel de «te has perdido» en la web y Phony ya ha pedido una copia para la cocina."] },
  { v: '0.2.20', real: ["<b>MEJORAS POR DENTRO</b>: la web reintenta leer los avisos y ajustes del servidor cuando la conexión falla un momento."], joke: ["Microblizz le ha dicho a la conexión que insista y Phony ha aprovechado para pedir lo mismo con el café."] },
  { v: '0.2.19', real: ["<b>MEJORAS POR DENTRO</b>: ajustes en los sistemas internos de la web y de la portada."], joke: ["Microblizz ha cambiado los muebles de sitio en la portada y Phony jura que él no ha tocado nada."] },
  { v: '0.2.18', real: ["<b>MEJORAS POR DENTRO</b>: los prototipos se mudan a su sitio definitivo en la web (las direcciones viejas te siguen llevando) y retoques en los sistemas internos."], joke: ["Microblizz ha mudado todos sus juegos de carpeta. Las cajas siguen en el pasillo y nadie sabe de quién es la grapadora."] },
  { v: '0.2.17', real: ["<b>MEJORAS POR DENTRO</b>: una etiqueta «PROTOTIPO» en el borde que lleva a la ficha del juego para votarlo, mejoras en la pestaña de comentarios y retoques en los sistemas internos."], joke: ["Microblizz ha puesto la etiqueta de PROTOTIPO en el delantal y Phony la ha confundido con la receta."] },
  { v: '0.2.16', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de carga se retira siempre a tiempo y los roles de la cuenta se leen de un solo sitio."], joke: ["Microblizz ha apagado la luz de la pantalla de carga y Phony se ha quedado dentro para ver si volvía a encenderse."] },
  { v: '0.2.15', real: ["<b>MEJORAS POR DENTRO</b>: el panel de pruebas se abre según el rol de tu cuenta y se puede copiar la versión y el idioma del juego."], joke: ["Microblizz ha repartido llaves del taller por rol y Phony ha pedido la del cuarto de las escobas."] },
  { v: '0.2.14', real: ["<b>CARGA MÁS LIMPIA</b>: la pantalla de carga sale al instante, las letras las servimos nosotros (ya no se pide nada a Google) y, si una pieza no llega, el aviso dice cuál."], joke: ["Microblizz ha despedido a Google de las letras y Phony ha preguntado si ahora las escribimos a mano."] },
  { v: '0.2.13', real: ["<b>PANTALLA DE CARGA</b>: el juego se tapa con una pantalla de carga hasta que todo ha cargado, para que no veas nada a medias."], joke: ["Microblizz ha puesto una cortina para que no veas cómo se monta el escenario y Phony ha pedido entrar detrás."] },
  { v: '0.2.12', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha engrasado el motor otra vez y Phony ha preguntado si ahora corre más rápido."] },
  { v: '0.2.11', real: ["<b>MEJORAS POR DENTRO</b>: retoques en los sistemas internos para que todo vaya más fino."], joke: ["Microblizz ha afinado las tuercas del motor y Phony ha preguntado si eso se come."] },
  { v: '0.2.10', real: ["<b>MEJORAS POR DENTRO</b>: el recuento anónimo de jugadores conectados ya no cuenta a los bots de las pruebas internas."], joke: ["Microblizz ha dejado de contar a los bots de pruebas como jugadores y Phony ha pedido que cuenten por lo menos como público."] },
  { v: '0.2.9', real: ["<b>MEJORAS POR DENTRO</b>: la pantalla de inicio con el logo del estudio sale siempre al abrir el juego, y arreglos en los sistemas internos."], joke: ["Phony quería saltarse la pantalla de inicio. Microblizz le ha recordado que el logo también ficha."] },
  { v: '0.2.8', real: ["<b>CARA NUEVA</b>: el juego estrena icono con sus iniciales y, al abrirlo, sale la pantalla de inicio con el logo del estudio, Fans Of Games."], joke: ["Microblizz ha intentado registrar las iniciales del juego a su nombre. Phony ya ha pedido unas para él."] },
  { v: '0.2.7', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido salir con su mejor perfil."] },
  { v: '0.2.6', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes ya saben la hora del juego (se puede poner a mano en las pruebas) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha puesto un reloj en la cocina y Phony lo ha adelantado para que el asado salga antes."] },
  { v: '0.2.5', real: ["<b>MEJORAS POR DENTRO</b>: la web se ve mejor al compartirla y las pruebas internas siguen mejorando."], joke: ["Microblizz ha repasado la tarjeta de visita del juego y Phony ha pedido que salga con su mejor perfil."] },
  { v: '0.2.4', real: ["<b>VOLUMEN POR SEPARADO</b>: en Opciones hay una barra para los efectos y otra para la música, las mismas que el resto de juegos."], joke: ["Microblizz ha bajado la música de la cocina y Phony ha subido la freidora."] },
  { v: '0.2.3', real: ["<b>MEJORAS POR DENTRO</b>: los sistemas comunes guardan lo pendiente cuando no hay red y lo mandan al volver, y la hora ya sale del servidor."], joke: ["Microblizz ha apuntado los pedidos en una cola y Phony se ha colado con una tarta."] },
  { v: '0.2.2', real: ["<b>MEJORAS POR DENTRO</b>: los anuncios tienen una capa común más ordenada (siguen apagados mientras no se abran) y las pruebas internas siguen mejorando."], joke: ["Microblizz ha puesto un anuncio en la nevera y Phony ha jurado que solo anunciaba queso."] },
  { v: '0.2.1', real: ["<b>MEJORAS POR DENTRO</b>: los reportes de fallos de las pruebas llegan mejor al equipo (el botón «!» es solo para administradores) y los sistemas comunes siguen mejorando."], joke: ["Microblizz ha pedido un informe de la cocina y Phony ha entregado uno con salsa."] },
  { v: '0.2.0', real: ["<b>EL EDIFICIO</b>: tres campañas en tres oficinas (la Torre Microblizz, la oficina de Phony y el centro de datos de IAhorro) que se suben planta a planta, y al final de cada planta el <b>ASCENSOR</b>: un nivel de jefe en una cabina diminuta con el jefe comiendo al otro lado de la ventanilla.", "<b>COMPAÑERO IA</b>: el modo nuevo por defecto en solitario. Él se reparte el trabajo contigo, corta, cocina, manda cosas por la cinta y recoge lo que dejes en las encimeras.", "El cliente de cada planta come en la ventanilla y comenta lo que le sirves. La olla solo arranca cuando lleva una receta completa. Cocinas con más encimeras y estrellas recalculadas por el ritmo de pedidos."], joke: ["El compañero IA no cobra. IAhorro ya ha pedido que lo cobren a él.", "Phony ha instalado un torno en el ascensor: subir cuesta dos euros, bajar tres."] },
  { v: '0.1.0', real: ["<b>PRIMER PROTOTIPO</b>: la cafetería de Microblizz, en solitario o a dobles en el mismo teclado. Campaña «De becario a CEO»: seis cocinas, diecisiete niveles, dieciséis recetas, sartén, olla, horno, cintas, fuegos y los apagones de IAhorro."], joke: ["Microblizz ha puesto la cafetería a cargo de los becarios. Phony cobra por el agua del fregadero."] },
];

;
// Fans of Cooking · PINTAR: la cocina en el lienzo (960 de ancho lógico): el suelo y las estaciones con un poco de relieve, los ingredientes,
// los platos, los dos cocineros (dibujos de la serie, con gorro), lo que vuela, el humo, el fuego y las barras de progreso.
'use strict';
const PINTAR = (() => {
  const T = COOK.tile, V = { w: 960, h: 600, ox: 64, oy: COOK.hud };
  const COLOR = { encimera: ['#9aa7c4', '#6f7c9a'], tabla: ['#c99a62', '#8f673a'], fogon: ['#5a5f74', '#3a3e4e'], horno: ['#6b4f3f', '#4a3328'], olla: ['#5a5f74', '#3a3e4e'],
    fregadero: ['#8fc5e8', '#5a8fb3'], platos: ['#9aa7c4', '#6f7c9a'], ventanilla: ['#ffcb3d', '#c9931a'], basura: ['#4d5563', '#2f3540'], extintor: ['#9aa7c4', '#6f7c9a'],
    cinta: ['#3b3f52', '#262938'], cajon: ['#c99a62', '#8f673a'], pared: ['#3a2b52', '#2a1e3c'] };
  const tamano = (w, h) => { V.w = w; V.h = h; V.ox = Math.round((w - 13 * T) / 2); };
  const px = (x, y) => [V.ox + x * T, V.oy + y * T];
  const rr = (c, x, y, w, h, r) => { c.beginPath(); rrPath(c, x, y, w, h, r); };
  const trazo = (c, lw = 2.5) => { c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); };

  /* ---------- los ingredientes ---------- */
  function ingrediente(c, ing, estado, x, y, s = 1) {
    if (ing === 'sopa') { sopa(c, estado, x, y, s); return; }
    const I = INGREDIENTES[ing]; if (!I) return;
    const quemado = estado === 'quemado', hecho = estado === 'cocinado' || estado === 'horneado';
    let col = I.color, det = I.detalle;
    if (quemado) { col = '#2a2024'; det = '#4a3a3e'; } else if (hecho) { col = sombra(col, 0.72); det = sombra(det, 0.72); }
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    const cortado = estado === 'cortado' || hecho || quemado;
    switch (I.forma) {
      case 'tomate': if (cortado) { for (const dx of [-9, 1, 10]) { c.beginPath(); c.arc(dx, 2, 7, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c, 2); dot(c, dx, 2, 2.6, det); } } else { c.beginPath(); c.arc(0, 2, 13, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c); c.beginPath(); c.moveTo(0, -10); c.lineTo(-7, -16); c.lineTo(0, -12); c.lineTo(7, -16); c.closePath(); c.fillStyle = det; c.fill(); trazo(c, 2); } break;
      case 'hoja': if (cortado) { for (const [dx, dy] of [[-8, -2], [4, 4], [8, -5]]) { c.beginPath(); c.ellipse(dx, dy, 7, 5, 0.4, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c, 2); } } else { c.beginPath(); c.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c); line(c, [-10, 0, 10, 0], det, 2.5); } break;
      case 'pan': if (cortado) { rr(c, -14, -4, 28, 8, 3); c.fillStyle = det; c.fill(); trazo(c, 2); rr(c, -14, 4, 28, 8, 3); c.fillStyle = col; c.fill(); trazo(c, 2); } else { rr(c, -15, -8, 30, 20, 9); c.fillStyle = col; c.fill(); trazo(c); line(c, [-8, -1, 8, -1], det, 2.5); } break;
      case 'queso': if (cortado) { for (const dx of [-9, 2, 11]) { rr(c, dx - 5, -5, 10, 10, 2); c.fillStyle = col; c.fill(); trazo(c, 2); dot(c, dx, 0, 1.8, det); } } else { c.beginPath(); c.moveTo(-14, 10); c.lineTo(14, 10); c.lineTo(10, -10); c.closePath(); c.fillStyle = col; c.fill(); trazo(c); dot(c, 2, 4, 2.5, det); dot(c, 7, -1, 1.8, det); } break;
      case 'oval': if (cortado) { for (const dx of [-9, 1, 10]) { c.beginPath(); c.ellipse(dx, 2, 6, 7, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c, 2); } } else { c.beginPath(); c.ellipse(0, 1, 15, 10, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c); dot(c, -5, -2, 2, det); dot(c, 5, 3, 2, det); } break;
      case 'disco': c.beginPath(); c.arc(0, 1, 15, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c); c.beginPath(); c.arc(0, 1, 10, 0, Math.PI * 2); c.strokeStyle = det; c.lineWidth = 2; c.stroke(); break;
      case 'nube': for (const [dx, dy, r] of [[-8, 2, 8], [0, -3, 10], [9, 3, 8]]) { c.beginPath(); c.arc(dx, dy, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } c.beginPath(); c.arc(-8, 2, 8, 0, Math.PI * 2); c.arc(0, -3, 10, 0, Math.PI * 2); c.arc(9, 3, 8, 0, Math.PI * 2); trazo(c, 2); break;
      case 'cerezas': line(c, [-6, 2, -2, -12, 6, 2], det, 2.5); dot(c, -7, 5, 6.5, col); dot(c, 7, 5, 6.5, col); c.beginPath(); c.arc(-7, 5, 6.5, 0, Math.PI * 2); trazo(c, 2); c.beginPath(); c.arc(7, 5, 6.5, 0, Math.PI * 2); trazo(c, 2); break;
      case 'hueso': if (cortado) { for (const dx of [-9, 1, 10]) { rr(c, dx - 4, -6, 8, 12, 3); c.fillStyle = col; c.fill(); trazo(c, 2); } } else { rr(c, -12, -3, 24, 6, 3); c.fillStyle = col; c.fill(); trazo(c, 2); for (const sx of [-12, 12]) for (const sy of [-4, 4]) { dot(c, sx, sy, 4.5, col); } c.beginPath(); for (const sx of [-12, 12]) for (const sy of [-4, 4]) { c.moveTo(sx + 4.5, sy); c.arc(sx, sy, 4.5, 0, Math.PI * 2); } trazo(c, 2); } break;
      case 'ojo': c.beginPath(); c.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c); dot(c, 2, 0, 5.5, det); dot(c, 3, 0, 2.5, OL); dot(c, 4.5, -1.5, 1, '#fff'); break;
      case 'granos': for (const [dx, dy] of [[-8, -3], [2, -6], [8, 3], [-3, 5]]) { c.beginPath(); c.ellipse(dx, dy, 5.5, 4, 0.6, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c, 1.8); line(c, [dx - 2, dy + 2, dx + 2, dy - 2], det, 1.5); } break;
      case 'fideos': rr(c, -12, -6, 24, 14, 4); c.fillStyle = col; c.fill(); trazo(c, 2); for (const dx of [-7, -2, 3, 8]) line(c, [dx, -4, dx, 6], det, 1.6); break;
      default: c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c);
    }
    c.restore();
  }
  function sopa(c, estado, x, y, s) {
    const n = (estado || '').split('+'), I = INGREDIENTES[n[0]], col = estado === 'quemado' ? '#2a2024' : I ? I.color : '#e0a95c';
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 4, 17, 8, 0, 0, Math.PI); c.lineTo(-17, 4); c.closePath(); c.fillStyle = '#f4f0ff'; c.fill(); trazo(c, 2);
    c.beginPath(); c.ellipse(0, 4, 17, 7, 0, 0, Math.PI * 2); c.fillStyle = '#f4f0ff'; c.fill(); trazo(c, 2);
    c.beginPath(); c.ellipse(0, 4, 13, 5, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); trazo(c, 1.6);
    if (estado !== 'quemado') for (const [dx, dy] of [[-5, 3], [4, 5], [1, 2]]) dot(c, dx, dy, 1.6, 'rgba(255,255,255,.6)');
    c.restore();
  }
  function sombra(hex, k) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * k, g = ((n >> 8) & 255) * k, b = (n & 255) * k; return `rgb(${r | 0},${g | 0},${b | 0})`; }

  function item(c, it, x, y, s = 1) {
    if (!it) return;
    if (it.tipo === 'extintor') { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -7, -16, 14, 30, 5); c.fillStyle = '#e53935'; c.fill(); trazo(c, 2.2); rr(c, -4, -22, 8, 7, 2); c.fillStyle = '#20102c'; c.fill(); line(c, [4, -18, 12, -8], OL, 3); c.restore(); return; }
    if (it.tipo === 'ing') { ingrediente(c, it.ing, it.estado, x, y, s); return; }
    if (it.tipo === 'monton') { it.ings.forEach(([n, e], i) => ingrediente(c, n, e, x + (i - (it.ings.length - 1) / 2) * 6 * s, y - i * 5 * s, s * 0.78)); return; }
    if (it.tipo === 'plato') {
      c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.ellipse(0, 4, 22, 12, 0, 0, Math.PI * 2); c.fillStyle = it.sucio ? '#b9a98f' : '#fff'; c.fill(); trazo(c, 2.4);
      c.beginPath(); c.ellipse(0, 4, 15, 7.5, 0, 0, Math.PI * 2); c.strokeStyle = it.sucio ? '#8a7a60' : '#cdd6ea'; c.lineWidth = 1.8; c.stroke();
      if (it.sucio) { dot(c, -6, 2, 3, '#6a5a40'); dot(c, 5, 6, 2.5, '#6a5a40'); }
      c.restore();
      it.ings.forEach(([n, e], i) => ingrediente(c, n, e, x + (i - (it.ings.length - 1) / 2) * 7 * s, y - 2 * s - i * 3 * s, s * 0.68));
    }
  }

  /* ---------- la cocina ---------- */
  function casilla(c, t, tiempo) {
    const [x, y] = px(t.x, t.y);
    if (t.t === 'vacio') return;
    if (t.t === 'suelo') { c.fillStyle = (t.x + t.y) % 2 ? '#3f2f5e' : '#463566'; c.fillRect(x, y, T, T); return; }
    if (t.t === 'pared') { c.fillStyle = '#2a1e3c'; c.fillRect(x, y, T, T); c.fillStyle = '#3a2b52'; c.fillRect(x, y, T, T - 12); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 13); return; }
    const [top, front] = COLOR[t.t] || COLOR.encimera;
    c.fillStyle = front; rr(c, x + 2, y + 10, T - 4, T - 10, 6); c.fill(); trazo(c, 2);
    c.fillStyle = top; rr(c, x + 2, y + 2, T - 4, T - 18, 6); c.fill(); trazo(c, 2);
    const cx = x + T / 2, cy = y + 24;
    switch (t.t) {
      case 'tabla': rr(c, x + 10, y + 8, T - 20, 30, 4); c.fillStyle = '#e2b67c'; c.fill(); trazo(c, 2); if (!t.item) { line(c, [x + 40, y + 12, x + 46, y + 30], '#cfd8e8', 3); } break;
      case 'fogon': c.beginPath(); c.arc(cx, cy, 20, 0, Math.PI * 2); c.fillStyle = t.apagado ? '#2a2d3a' : '#20102c'; c.fill(); trazo(c, 2); c.beginPath(); c.arc(cx, cy, 15, 0, Math.PI * 2); c.fillStyle = t.apagado ? '#3a3e4e' : (t.item ? '#ff7a1a' : '#ff5a1a'); c.fill(); if (!t.apagado) { c.beginPath(); c.arc(cx, cy, 9, 0, Math.PI * 2); c.fillStyle = '#ffcb3d'; c.fill(); }
        // la sartén
        c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2); c.fillStyle = '#4a4f63'; c.fill(); trazo(c, 2); c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fillStyle = '#2b2e3b'; c.fill(); line(c, [cx + 15, cy - 6, cx + 30, cy - 14], OL, 5); break;
      case 'olla': c.beginPath(); c.arc(cx, cy, 20, 0, Math.PI * 2); c.fillStyle = t.apagado ? '#2a2d3a' : '#20102c'; c.fill(); trazo(c, 2); rr(c, cx - 19, cy - 14, 38, 32, 8); c.fillStyle = '#6a7090'; c.fill(); trazo(c, 2); c.beginPath(); c.ellipse(cx, cy - 12, 19, 7, 0, 0, Math.PI * 2); c.fillStyle = '#3a3e52'; c.fill(); trazo(c, 2);
        if (t.ings.length && !t.item) { c.beginPath(); c.ellipse(cx, cy - 12, 14, 4.5, 0, 0, Math.PI * 2); c.fillStyle = INGREDIENTES[t.ings[0][0]].color; c.fill(); } for (const sx of [-24, 24]) line(c, [cx + sx * 0.8, cy, cx + sx, cy], OL, 5); break;
      case 'horno': rr(c, x + 8, y + 6, T - 16, 34, 5); c.fillStyle = '#2b2026'; c.fill(); trazo(c, 2); rr(c, x + 13, y + 11, T - 26, 22, 3); c.fillStyle = t.apagado ? '#3a3238' : (t.item ? '#ff8a3a' : '#7a3d2a'); c.fill(); trazo(c, 1.6); for (const dx of [16, 48]) dot(c, x + dx, y + 44, 3.5, '#ffcb3d'); break;
      case 'fregadero': rr(c, x + 8, y + 8, T - 16, 30, 6); c.fillStyle = '#3b7aa6'; c.fill(); trazo(c, 2); c.beginPath(); c.ellipse(cx, cy, 20, 10, 0, 0, Math.PI * 2); c.fillStyle = '#7fd0ff'; c.fill(); line(c, [cx + 18, y + 6, cx + 18, y - 4, cx + 8, y - 4], OL, 4);
        for (let i = 0; i < Math.min(4, t.sucios); i++) item(c, { tipo: 'plato', ings: [], sucio: true }, x + 16, y + 20 - i * 4, 0.55); for (let i = 0; i < Math.min(4, t.limpios); i++) item(c, { tipo: 'plato', ings: [], sucio: false }, x + 48, y + 20 - i * 4, 0.55); break;
      case 'platos': for (let i = 0; i < Math.min(5, t.platos); i++) item(c, { tipo: 'plato', ings: [], sucio: false }, cx, cy + 4 - i * 4, 0.9); break;
      case 'ventanilla': rr(c, x + 6, y + 4, T - 12, 34, 6); c.fillStyle = '#20102c'; c.fill(); rr(c, x + 10, y + 8, T - 20, 26, 4); c.fillStyle = '#fff1c2'; c.fill(); trazo(c, 1.6); otxt(c, 'SERVIR', cx, y + 21, 13, '#ff7a1a'); break;
      case 'basura': rr(c, cx - 15, y + 8, 30, 32, 4); c.fillStyle = '#2f3540'; c.fill(); trazo(c, 2); rr(c, cx - 18, y + 4, 36, 8, 3); c.fillStyle = '#4d5563'; c.fill(); trazo(c, 2); for (const dx of [-7, 0, 7]) line(c, [cx + dx, y + 16, cx + dx, y + 34], '#20102c', 2); break;
      case 'extintor': rr(c, x + 14, y + 6, T - 28, 32, 4); c.fillStyle = '#ffd6d6'; c.fill(); trazo(c, 2); if (!t.item) otxt(c, 'VACÍO', cx, cy, 11, '#e53935'); break;
      case 'cinta': { const [dx, dy] = t.dir, f = (tiempo * 60) % 20; for (let i = -1; i < 4; i++) { const k = (i * 20 + f) - 20, ax = cx + dx * k, ay = cy + 2 + dy * k; if (Math.abs(ax - cx) > 26 || Math.abs(ay - cy - 2) > 20) continue; c.beginPath(); c.moveTo(ax - dy * 10 - dx * 6, ay + dx * 10 - dy * 6); c.lineTo(ax + dx * 6, ay + dy * 6); c.lineTo(ax + dy * 10 - dx * 6, ay - dx * 10 - dy * 6); c.strokeStyle = '#7f86a8'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); } break; }
      case 'cajon': { rr(c, x + 8, y + 6, T - 16, 32, 5); c.fillStyle = '#b07a3e'; c.fill(); trazo(c, 2); line(c, [x + 14, y + 22, x + 50, y + 22], '#8f5e2a', 2); ingrediente(c, t.ing, 'crudo', cx, cy - 2, 0.8); break; }
      default: break;
    }
  }
  function progreso(c, t, k) {
    const [x, y] = px(t.x, t.y); if (!(k > 0 && k < 1)) return;
    rr(c, x + 10, y - 10, T - 20, 9, 4); c.fillStyle = 'rgba(20,10,30,.85)'; c.fill(); trazo(c, 1.5);
    rr(c, x + 11.5, y - 8.5, (T - 23) * k, 6, 3); c.fillStyle = k > 0.8 ? '#ff5a1a' : '#9be58a'; c.fill();
  }
  function cocineroPinta(c, k, tiempo, activo, solo) {
    const sp = SPR[k.key]; const esc = sp ? 72 / sp.ht : 1, bote = Math.abs(Math.sin(k.anda)) * 3, x = V.ox + k.x, y = V.oy + k.y + 10 - bote;
    c.save(); c.globalAlpha = 0.35; c.beginPath(); c.ellipse(x, V.oy + k.y + 12, 20, 8, 0, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.restore();
    if (solo && activo) { c.beginPath(); c.moveTo(x, y - 86); c.lineTo(x - 9, y - 100); c.lineTo(x + 9, y - 100); c.closePath(); c.fillStyle = k.color; c.fill(); trazo(c, 2); }
    if (sp) { c.save(); c.translate(x, y); c.scale(esc * (k.fx < 0 ? -1 : 1), esc); c.drawImage(sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); c.restore(); }
    else { c.beginPath(); c.arc(x, y - 28, 22, 0, Math.PI * 2); c.fillStyle = k.color; c.fill(); trazo(c); }
    // el gorro de cocina y el delantal del color del jugador
    const gy = y - (sp ? sp.ay * esc : 50) + 2; c.save(); c.translate(x, gy); rr(c, -13, -4, 26, 9, 3); c.fillStyle = '#fff'; c.fill(); trazo(c, 2); c.beginPath(); c.arc(-7, -8, 8, 0, Math.PI * 2); c.arc(7, -8, 8, 0, Math.PI * 2); c.arc(0, -13, 9, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(-13, -4); c.arc(-7, -8, 8, Math.PI * 0.9, Math.PI * 1.6); c.arc(0, -13, 9, Math.PI * 1.15, Math.PI * 1.85); c.arc(7, -8, 8, Math.PI * 1.4, Math.PI * 2.1); c.lineTo(13, -4); trazo(c, 2); c.restore();
    c.fillStyle = k.color; rr(c, x - 7, y - 30, 14, 10, 3); c.fill(); trazo(c, 1.5);
    if (k.item) item(c, k.item, x + k.fx * 22, y - 26 + (k.fy > 0 ? 10 : k.fy < 0 ? -14 : 0), 0.85);
  }
  function fuego(c, t, tiempo) {
    const [x, y] = px(t.x, t.y), cx = x + T / 2;
    for (let i = 0; i < 4; i++) { const f = (tiempo * 3 + i * 0.7) % 1, h = 22 + 14 * Math.sin(tiempo * 9 + i); c.beginPath(); c.moveTo(cx - 16 + i * 10, y + 30); c.quadraticCurveTo(cx - 20 + i * 10, y + 30 - h / 2, cx - 11 + i * 10 + Math.sin(tiempo * 7 + i) * 4, y + 30 - h); c.quadraticCurveTo(cx - 2 + i * 10, y + 30 - h / 2, cx - 6 + i * 10, y + 30); c.closePath(); c.fillStyle = i % 2 ? '#ff7a1a' : '#ffcb3d'; c.globalAlpha = 0.85 + 0.15 * f; c.fill(); c.globalAlpha = 1; trazo(c, 1.8); }
  }
  function humo(c, t, tiempo, k) {
    const [x, y] = px(t.x, t.y), cx = x + T / 2;
    for (let i = 0; i < 3; i++) { const f = ((tiempo * 0.7 + i * 0.33) % 1); c.globalAlpha = (1 - f) * 0.55 * k; c.beginPath(); c.arc(cx + Math.sin(tiempo * 2 + i) * 8, y + 10 - f * 40, 7 + f * 10, 0, Math.PI * 2); c.fillStyle = '#9aa0b4'; c.fill(); }
    c.globalAlpha = 1;
  }
  // el cliente de la planta (su jefe) come al otro lado de la ventanilla y reacciona a lo que le sirves
  let reac = null;
  function reaccion(texto, color) { reac = { texto, color, t: 0 }; }
  function cliente(c, P, dt, tiempo) {
    const sp = SPR[P.rango.jefe]; if (!sp) return;
    if (reac) { reac.t += dt; if (reac.t > 1.8) reac = null; }
    for (const f of P.tiles) for (const t of f) if (t.t === 'ventanilla') {
      const [x, y] = px(t.x + 1, t.y), cx = x + T / 2, pie = y + T - 4, esc = Math.min(58 / sp.wd, 68 / sp.ht), bob = Math.sin(tiempo * 3) * 2;
      c.save(); c.translate(cx, pie + bob); c.scale(-esc, esc); c.drawImage(sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); c.restore();
      if (reac) {   // el bocadillo
        const u = reac.t / 1.8; c.save(); c.globalAlpha = 1 - Math.max(0, u - 0.7) / 0.3; c.font = '800 13px "Baloo 2", system-ui, sans-serif';
        const w = c.measureText(reac.texto).width + 18, bx = Math.min(V.w - w - 4, cx - w / 2), by = y - 30 - u * 8;
        rr(c, bx, by, w, 24, 8); c.fillStyle = '#fff'; c.fill(); trazo(c, 2.5);
        c.fillStyle = reac.color || '#20102c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(reac.texto, bx + w / 2, by + 12); c.restore();
      }
    }
  }
  // el hueco del ascensor: la cabina sube por un pozo oscuro con cables y marcas de planta que bajan
  function pozo(c, P, tiempo) {
    const x0 = V.ox + 3 * T, x1 = V.ox + 10 * T, y0 = V.oy - 8, h = P.alto * T + 20;
    c.fillStyle = '#0d0a16'; c.fillRect(0, y0, V.w, h);
    c.strokeStyle = '#2a2240'; c.lineWidth = 6; for (const x of [x0 - 22, x1 + 22]) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + h); c.stroke(); }
    const des = (tiempo * 90) % 160; c.fillStyle = '#1e1830';
    for (let y = y0 - 160 + des; y < y0 + h; y += 160) { c.fillRect(0, Math.max(y0, y), x0 - 40, Math.min(6, y0 + h - Math.max(y0, y))); c.fillRect(x1 + 40, Math.max(y0, y), V.w - x1 - 40, Math.min(6, y0 + h - Math.max(y0, y))); }
    c.strokeStyle = '#555'; c.lineWidth = 3; for (const x of [x0 + 2 * T, x1 - 2 * T]) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, V.oy); c.stroke(); }
  }
  function frame(c, P, dt, tiempo) {
    c.fillStyle = '#1b1130'; c.fillRect(0, 0, V.w, V.h);
    const fondo = c.createLinearGradient(0, V.oy, 0, V.oy + P.alto * T); fondo.addColorStop(0, '#2a1e3c'); fondo.addColorStop(1, '#1b1130'); c.fillStyle = fondo; c.fillRect(0, V.oy - 8, V.w, P.alto * T + 20);
    if (P.nivel.ascensor) pozo(c, P, tiempo);
    for (const f of P.tiles) for (const t of f) casilla(c, t, tiempo);
    cliente(c, P, dt, tiempo);
    if (P.nivel.ascensor) otxt(c, tr('PLANTA {n}', { n: P.nivel.ri + 1 }), V.ox + 1.5 * T, V.oy + 30, 16, '#7fd0ff');
    // la casilla que tiene delante cada cocinero
    for (const k of P.cocineros) { if (P.modo !== 'dobles' && k.i !== P.activo) continue; const t = PARTIDA.delante(k); if (!t) continue; const [x, y] = px(t.x, t.y); c.save(); c.strokeStyle = k.color; c.lineWidth = 3; c.globalAlpha = 0.9; rr(c, x + 3, y + 3, T - 6, T - 6, 7); c.stroke(); c.restore(); }
    // lo que hay encima de cada casilla, los cocineros y lo que vuela, de arriba abajo
    const capas = [];
    for (const f of P.tiles) for (const t of f) if (t.item && t.t !== 'extintor' && t.t !== 'cajon') capas.push({ y: t.y * T + (t.t === 'suelo' ? 40 : 10), f: () => { const [x, y] = px(t.x, t.y); item(c, t.item, x + T / 2, y + (t.t === 'suelo' ? 38 : 20), t.t === 'suelo' ? 0.8 : 0.95); } });
    for (const k of P.cocineros) capas.push({ y: k.y + 8, f: () => cocineroPinta(c, k, tiempo, k.i === P.activo, P.modo === 'solo') });
    for (const v of P.vuelos) { v.t += dt; const u = Math.min(1, v.t / v.dur), x = lerp(v.x0, v.x1, u) + V.ox, y = lerp(v.y0, v.y1, u) + V.oy - Math.sin(u * Math.PI) * 50; capas.push({ y: 9999, f: () => item(c, v.it, x, y, 0.9) }); }
    P.vuelos = P.vuelos.filter(v => v.t < v.dur);
    capas.sort((a, b) => a.y - b.y).forEach(l => l.f());
    for (const f of P.tiles) for (const t of f) {
      if (t.fuego) fuego(c, t, tiempo); else if (t.humo > 0) humo(c, t, tiempo, Math.min(1, t.humo / COOK.fuego.aviso + 0.3));
      if (t.t === 'fogon' || t.t === 'horno' || t.t === 'olla') { const it = t.item, T0 = COOK.tiempos; if (t.apagado) otxt(c, 'APAGADO', px(t.x, t.y)[0] + T / 2, px(t.x, t.y)[1] - 6, 12, '#7fd0ff'); else if (it && it.estado !== 'quemado' && (it.estado === 'crudo' || it.estado === 'cortado' || (t.t === 'olla' && it.ing === 'sopa' && false))) progreso(c, t, t.prog / (t.t === 'fogon' ? T0.sarten : T0.horno)); else if (it && (it.estado === 'cocinado' || it.estado === 'horneado' || (it.ing === 'sopa' && it.estado !== 'quemado'))) { const k = t.prog / (t.t === 'olla' ? T0.quemar * 1.6 : T0.quemar); if (k > 0.45) { const [x, y] = px(t.x, t.y); otxt(c, '¡SACA!', x + T / 2, y - 6, 12, Math.sin(tiempo * 12) > 0 ? '#ff5a1a' : '#ffcb3d'); } } else if (t.t === 'olla' && t.ings.length && !it) progreso(c, t, t.prog / T0.olla); }
      else if (t.prog > 0 && t.prog < 1) progreso(c, t, t.prog);
    }
  }
  // el fondo de las pantallas: una cocina vacía a media luz
  let fondoTiles = null;
  function fondo(c, tiempo) {
    if (!fondoTiles) fondoTiles = PARTIDA.construye(RANGOS[3].niveles[2].mapa).tiles;
    c.fillStyle = '#1b1130'; c.fillRect(0, 0, V.w, V.h);
    for (const f of fondoTiles) for (const t of f) casilla(c, t, tiempo);
    c.fillStyle = 'rgba(21,11,33,.72)'; c.fillRect(0, 0, V.w, V.h);
  }
  return { frame, fondo, tamano, item, ingrediente, V , reaccion };
})();

;
// Fans of Cooking · HUD: lo que se pinta encima de la partida en el lienzo: las tarjetas de los pedidos (con su tiempo), el reloj, los puntos,
// el combo, la franja de abajo con quién lleva a quién y los avisos flotantes (puntos al servir, «¡Fuego!», IAhorro…).
'use strict';
const HUD = (() => {
  const T = COOK.tile; let avisos = [];
  const rr = (c, x, y, w, h, r) => { c.beginPath(); rrPath(c, x, y, w, h, r); };
  const trazo = (c, lw = 2.5) => { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };
  function aviso(texto, x, y, color = '#fff', tam = 18) { avisos.push({ texto, x, y, color, tam, t: 0 }); }

  function tarjeta(c, p, x, y, w, nuevo) {
    const r = RECETA[p.receta], k = clamp(p.t / p.dura, 0, 1), fin = recetaFinal(r);
    c.save(); if (nuevo > 0) c.translate(0, -nuevo * 60);
    rr(c, x, y, w, 84, 10); c.fillStyle = 'rgba(38,20,60,.96)'; c.fill(); trazo(c, 3);
    c.font = '800 12px ' + '"Baloo 2", system-ui, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'top';
    const nombre = tr(r.nombre); let tam = 13; c.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`; while (c.measureText(nombre).width > w - 14 && tam > 9) { tam--; c.font = `800 ${tam}px "Baloo 2", system-ui, sans-serif`; }
    c.fillText(nombre, x + 7, y + 5);
    const n = fin.length, paso = Math.min(30, (w - 16) / n), ix = x + w / 2 - ((n - 1) * paso) / 2;
    fin.forEach(([ing, est], i) => PINTAR.ingrediente(c, ing, est, ix + i * paso, y + 42, 0.62));
    if (r.olla) { c.fillStyle = '#cdb9ea'; c.font = '700 10px "Baloo 2", system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(tr('OLLA') + ': ' + r.olla.map(i => tr(INGREDIENTES[i].nombre)).join(' + '), x + w / 2, y + 56); }
    else if (r.horno) { c.fillStyle = '#cdb9ea'; c.font = '700 10px "Baloo 2", system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(tr('MONTAR Y AL HORNO'), x + w / 2, y + 56); }
    rr(c, x + 6, y + 70, w - 12, 8, 4); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); trazo(c, 1.5);
    rr(c, x + 7, y + 71, (w - 14) * k, 6, 3); c.fillStyle = k > 0.5 ? '#9be58a' : k > 0.25 ? '#ffcb3d' : '#ff5a1a'; c.fill();
    c.restore();
  }
  function frame(c, P, dt) {
    const V = PINTAR.V;
    // la franja de arriba: pedidos a la izquierda, reloj y puntos a la derecha
    c.fillStyle = '#20102c'; c.fillRect(0, 0, V.w, COOK.hud);
    const w = 150; P.pedidos.forEach((p, i) => tarjeta(c, p, 10 + i * (w + 8), 10, w, p.nuevo));
    if (!P.pedidos.length) { c.font = '800 16px "Baloo 2", system-ui, sans-serif'; c.fillStyle = '#cdb9ea'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(tr('Sin pedidos… de momento.'), 14, 52); }
    const m = Math.floor(P.tiempo / 60), s = Math.floor(P.tiempo % 60), prisa = P.tiempo < 20;
    otxt(c, `${m}:${s < 10 ? '0' : ''}${s}`, V.w - 80, 30, 34, prisa && Math.sin(P.t * 10) > 0 ? '#ff5a1a' : '#fff');
    otxt(c, String(P.puntos), V.w - 80, 70, 28, '#ffcb3d');
    c.font = '800 12px "Baloo 2", system-ui, sans-serif'; c.fillStyle = '#cdb9ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr('PUNTOS'), V.w - 80, 92);
    if (P.combo > 1) otxt(c, 'x' + Math.min(P.combo, COOK.pedidos.comboMax) + ' ' + tr('COMBO'), V.w - 190, 70, 18, '#9be58a');
    // las estrellas del nivel, según los puntos
    const E = P.nivel.estrellas; for (let i = 0; i < 3; i++) { const on = P.puntos >= E[i]; c.beginPath(); starPath(c, V.w - 215 + i * 24, 30, 10, 4.5); c.fillStyle = on ? '#ffcb3d' : 'rgba(255,255,255,.12)'; c.fill(); trazo(c, 1.6); }
    c.font = '700 11px "Baloo 2", system-ui, sans-serif'; c.fillStyle = '#cdb9ea'; c.fillText(tr('siguiente') + ': ' + (E.find(u => P.puntos < u) || tr('¡todas!')), V.w - 191, 50);
    // la franja de abajo: quién lleva a quién
    const by = COOK.hud + P.alto * T + 2; c.fillStyle = '#20102c'; c.fillRect(0, by, V.w, V.h - by);
    c.font = '800 14px "Baloo 2", system-ui, sans-serif'; c.textBaseline = 'middle';
    P.cocineros.forEach((k, i) => {
      const x = i ? V.w - 20 : 20; c.textAlign = i ? 'right' : 'left';
      const activo = P.modo === 'dobles' || P.activo === i || !!k.ia;
      c.fillStyle = activo ? k.color : '#5a4a74';
      const teclas = k.ia ? tr('compañero IA') : P.modo === 'dobles' ? (i ? tr('FLECHAS · INTRO coge · MAYÚS der. usa') : tr('WASD · ESPACIO coge · Q usa')) : P.modo === 'ia' ? tr('WASD o FLECHAS · ESPACIO coge · Q usa') : (activo ? tr('WASD o FLECHAS · ESPACIO coge · Q usa · TAB cambia') : tr('esperando (TAB para cambiar)'));
      c.fillText((k.nombre || tr('Jugador {n}', { n: i + 1 })) + ' · ' + teclas, x, by + 24);
    });
    // los avisos flotantes
    for (const a of avisos) { a.t += dt; const u = a.t / 1.4; c.globalAlpha = 1 - Math.max(0, u - 0.6) / 0.4; otxt(c, a.texto, a.x, a.y - u * 40, a.tam, a.color); }
    c.globalAlpha = 1; avisos = avisos.filter(a => a.t < 1.4);
  }
  // los sucesos de la partida: sonidos y avisos
  function procesa(P, sucesos) {
    const V = PINTAR.V, pos = s => [V.ox + (s.x !== undefined ? (s.x > 20 ? s.x : (s.x + 0.5) * T) : V.w / 2), V.oy + (s.y !== undefined ? (s.y > 20 ? s.y : s.y * T) : 200)];
    for (const s of sucesos) {
      const [x, y] = pos(s);
      switch (s.t) {
        case 'sirve': play('crown'); aviso('+' + s.puntos + (s.combo > 1 ? '  x' + Math.min(s.combo, COOK.pedidos.comboMax) : ''), x, y - 60, '#ffcb3d', 24); PINTAR.reaccion(tr(pick(['¡Ñam!', 'Aceptable.', 'Sin propina.', '¿Lleva gluten?', 'Otro.'])), '#2a7a3a'); break;
        case 'caduca': play('womp'); aviso(tr('¡Se ha ido sin comer!') + ' ' + COOK.pedidos.caduca, V.w / 2, 140, '#ff5a1a', 20); PINTAR.reaccion(tr(pick(['Me voy.', 'Reseña de una estrella.', 'Llamo a IAhorro.'])), '#c0392b'); break;
        case 'rechazo': play('deny'); aviso(tr('Nadie ha pedido eso'), x, y - 60, '#ff5a1a', 16); PINTAR.reaccion(tr('Eso no lo he pedido'), '#c0392b'); break;
        case 'falta': play('deny'); aviso(tr('Le falta algo'), x, y - 20, '#cdb9ea', 14); break;
        case 'corta': play('clank'); break;
        case 'lava': play('blip'); break;
        case 'coge': play('pop'); break;
        case 'suelta': case 'junta': play('card'); break;
        case 'tira': play('trash'); break;
        case 'lanza': play('jump'); break;
        case 'listo': play('note'); aviso(tr('¡Listo!'), x, y - 24, '#9be58a', 14); break;
        case 'quema': play('womp'); aviso(tr('¡Quemado!'), x, y - 24, '#ff5a1a', 14); break;
        case 'fuego': play('boom'); aviso(tr('¡FUEGO!'), x, y - 30, '#ff5a1a', 20); break;
        case 'apagado': play('heal'); break;
        case 'apagon': play('hack'); aviso(tr('IAhorro ha apagado esto «para ahorrar luz»'), V.w / 2, 150, '#7fd0ff', 16); break;
        case 'enciende': play('zap'); break;
        case 'pedido': play('tick'); break;
        case 'cambio': play('select'); break;
        case 'platoVuelve': play('clank'); break;
        case 'fin': play(P.estrellas ? 'win' : 'lose'); break;
        default: break;
      }
    }
  }
  return { frame, procesa, aviso, limpia: () => { avisos = []; } };
})();

;
// Fans of Cooking · PANTALLAS: lo que va en HTML encima del lienzo: la portada, la campaña (rangos y niveles), preparar la partida (solo o dobles,
// cocineros), la pausa, el final del nivel, las opciones y las novedades. Todo se maneja también con el teclado (flechas, INTRO, ESC).
'use strict';
const PANT = (() => {
  const ui = () => $('#ck-ui');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let escena = 'portada', rangoSel = 0, nivelSel = null, foco = 0;
  const PREP = { modo: SAVE.modo || 'solo', cocineros: SAVE.cocineros.slice(), nombres: SAVE.nombres.slice() };
  const estrellasHtml = (n, max = 3) => `<span class="ck-estrellas">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(max - n)}</span>`;
  function cierraTodo() { for (const id of ['#ck-portada', '#ck-campana', '#ck-prepara', '#ck-modal', '#ck-pausa']) $(id).hidden = true; CONTROLES.activar(false); }

  /* ---------- el teclado en las pantallas: flechas para moverse entre botones, INTRO para pulsar, ESC para volver ---------- */
  function botones() { const raiz = !$('#ck-modal').hidden ? $('#ck-modal') : !$('#ck-prepara').hidden ? $('#ck-prepara') : !$('#ck-campana').hidden ? $('#ck-campana') : $('#ck-portada'); return [...raiz.querySelectorAll('button:not([disabled]), input')].filter(b => b.offsetParent !== null); }
  function enfoca(i) { const bs = botones(); if (!bs.length) return; foco = ((i % bs.length) + bs.length) % bs.length; bs.forEach((b, k) => b.classList.toggle('ck-foco', k === foco)); bs[foco].focus({ preventScroll: true }); }
  addEventListener('keydown', e => {
    if (escena === 'partida' && $('#ck-modal').hidden) return;
    const bs = botones(); if (!bs.length) return;
    const act = document.activeElement, enInput = act && act.tagName === 'INPUT';
    if (e.key === 'Escape') { const atras = (!$('#ck-modal').hidden ? $('#ck-modal') : ui()).querySelector('[data-atras]'); if (atras && atras.offsetParent !== null) { e.preventDefault(); atras.click(); } return; }
    if (enInput && e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'Tab') return;
    const i = Math.max(0, bs.indexOf(act));
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); enfoca(i + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); enfoca(i - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { if (act && act.tagName === 'BUTTON') { e.preventDefault(); act.click(); } }
  });
  const prepFoco = sel => { const b = sel ? ui().querySelector(sel) : null; const bs = botones(); enfoca(b ? Math.max(0, bs.indexOf(b)) : 0); };

  /* ---------- portada ---------- */
  function portada() {
    escena = 'portada'; cierraTodo(); PARTIDA.parar(); $('#ck-portada').hidden = false;
    $('#ck-total').innerHTML = `${tr('Estrellas')}: <b>${estrellasTotal()}</b> / ${RANGOS.reduce((s, r) => s + r.niveles.length * 3, 0)}`;
    if (typeof musicSet === 'function') musicSet('menu'); prepFoco('#ck-jugar');
  }
  /* ---------- la campaña: el edificio de cada campaña, sus plantas (de abajo arriba) y los niveles de la planta elegida ---------- */
  function campana(ri) {
    escena = 'campana'; cierraTodo(); if (ri !== undefined) rangoSel = ri;
    const R = RANGOS[rangoSel], C = CAMPANA(R.campana), plantas = plantasDe(C.id), abierto = r => nivelAbierto(r.niveles[0]), campAbierta = cc => abierto(plantasDe(cc.id)[0]);
    $('#ck-campana').innerHTML = `
      <h2 class="ck-h2">${tr(C.nombre)}</h2>
      <div class="ck-campanas">${CAMPANAS.map(cc => `<button data-camp="${cc.id}" class="${cc === C ? 'ck-on' : ''} ${campAbierta(cc) ? '' : 'ck-cerrado'}" style="--c:${cc.color}" ${campAbierta(cc) ? '' : 'disabled'}>${tr(cc.nombre)}</button>`).join('')}</div>
      <div class="ck-edificio-fila">
        <div class="ck-edificio" style="--c:${C.color}">
          ${plantas.map((r, k) => { const i = RANGOS.indexOf(r); return `<button class="ck-planta ${r === R ? 'ck-on' : ''} ${abierto(r) ? '' : 'ck-cerrado'}" data-rango="${i}" style="--c:${r.color}" ${abierto(r) ? '' : 'disabled'}>
            <span class="ck-num">${k + 1}</span><canvas class="ck-jefe" data-jefe="${r.jefe}" width="64" height="64"></canvas><span><b>${tr(r.nombre)}</b><small>${estrellasRango(i)} / ${r.niveles.length * 3}</small></span></button>`; }).join('')}
          <div class="ck-tejado"></div>
        </div>
        <div class="ck-col">
          <div class="ck-rango-info" style="--c:${R.color}"><h3>${tr(R.cocina)}</h3><p class="ck-nota">${tr(R.historia)}</p></div>
          <div class="ck-niveles">${R.niveles.map(n => { const ab = nivelAbierto(n), g = SAVE.niveles[n.id]; return `<button class="ck-nivel ${n.ascensor ? 'ck-ascensor' : ''} ${ab ? '' : 'ck-cerrado'}" data-nivel="${n.id}" ${ab ? '' : 'disabled'}>
            <span class="ck-nid">${n.ascensor ? tr('ASCENSOR') : n.id}</span><b>${tr(n.nombre)}</b><small>${n.recetas.map(id => tr(RECETA[id].nombre)).join(' · ')}</small>${estrellasHtml(estrellasDe(n.id))}${g && g.p ? `<em>${tr('Mejor')}: ${g.p}</em>` : ''}</button>`; }).join('')}</div>
        </div>
      </div>
      <p class="ck-nota">${tr(C.historia)} ${tr('Un nivel se abre con una estrella en el anterior; una planta nueva, con la mitad de las estrellas de la anterior.')}</p>
      <div class="ck-fila-b"><button class="ck-btn ck-sec" data-atras id="ck-volver">${tr('VOLVER')}</button></div>`;
    $('#ck-campana').hidden = false;
    $('#ck-campana').querySelectorAll('[data-camp]').forEach(b => { b.onclick = () => { play('select'); campana(RANGOS.indexOf(plantasDe(b.dataset.camp)[0])); }; });
    $('#ck-campana').querySelectorAll('[data-rango]').forEach(b => { b.onclick = () => { play('select'); campana(+b.dataset.rango); }; });
    $('#ck-campana').querySelectorAll('[data-nivel]').forEach(b => { b.onclick = () => { play('select'); nivelSel = NIVEL(b.dataset.nivel); prepara(); }; });
    $('#ck-volver').onclick = () => { play('select'); portada(); };
    $('#ck-campana').querySelectorAll('canvas[data-jefe]').forEach(cv => retratoJefe(cv, cv.dataset.jefe));
    prepFoco(`[data-nivel="${(R.niveles.find(n => nivelAbierto(n) && estrellasDe(n.id) === 0) || R.niveles[0]).id}"]`);
  }
  function retratoJefe(cv, key) {
    const sp = SPR[key]; if (!sp) return; const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64);
    const esc = Math.min(56 / sp.wd, 58 / sp.ht); c.save(); c.translate(32, 60); c.scale(esc, esc); c.drawImage(sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); c.restore();
  }
  function retratoCocinero(cv, key) {
    const sp = SPR[key]; if (!sp) return; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
    const esc = Math.min((cv.width - 8) / sp.wd, (cv.height - 8) / sp.ht); c.save(); c.translate(cv.width / 2, cv.height - 4); c.scale(esc, esc); c.drawImage(sp.c, -sp.ax, -sp.ay, sp.wd, sp.ht); c.restore();
  }
  /* ---------- preparar: solo o dobles, los cocineros ---------- */
  function prepara() {
    escena = 'prepara'; cierraTodo(); const N = nivelSel, R = RANGOS[N.ri];
    const abiertos = COOK.cocineros.filter(cocineroAbierto);
    for (let i = 0; i < 2; i++) if (!abiertos.some(c => c.key === PREP.cocineros[i])) PREP.cocineros[i] = abiertos[i % abiertos.length].key;
    const fila = i => { const c = COOK.cocineros.find(k => k.key === PREP.cocineros[i]); return `
      <div class="ck-slot" style="--eq:${COOK.colores[i ? 'j2' : 'j1']}"><span class="ck-punto"></span>
        <canvas class="ck-cara" data-cara="${c.key}" width="72" height="72"></canvas>
        <div class="ck-slot-col"><input class="ck-nombre" data-i="${i}" maxlength="12" value="${esc(PREP.nombres[i])}" placeholder="${tr(i ? 'Jugador 2' : 'Jugador 1')}">
        <button class="ck-chip" data-coc="${i}">${esc(c.nombre)} ▸</button></div>
        <small class="ck-teclas">${PREP.modo === 'dobles' ? (i ? tr('Flechas · INTRO coge · MAYÚS derecha usa') : tr('WASD · ESPACIO coge · Q usa')) : PREP.modo === 'ia' ? (i ? tr('Lo lleva el compañero IA') : tr('WASD o flechas · ESPACIO coge · Q usa')) : (i ? tr('Se cambia con TAB') : tr('WASD o flechas · ESPACIO coge · Q usa · TAB cambia de cocinero'))}</small></div>`; };
    $('#ck-prepara').innerHTML = `
      <h2 class="ck-h2">${tr(N.nombre)} <small>${N.ascensor ? tr('ASCENSOR') : N.id} · ${tr(R.cocina)}</small></h2>
      <div class="ck-tabs"><button data-modo="ia" class="${PREP.modo === 'ia' ? 'ck-on' : ''}">${tr('CON COMPAÑERO IA')}</button><button data-modo="solo" class="${PREP.modo === 'solo' ? 'ck-on' : ''}">${tr('SOLO (CAMBIO CON TAB)')}</button><button data-modo="dobles" class="${PREP.modo === 'dobles' ? 'ck-on' : ''}">${tr('A DOBLES')}</button></div>
      <div class="ck-slots">${fila(0)}${fila(1)}</div>
      <div class="ck-recetas">${N.recetas.map(id => { const r = RECETA[id]; return `<div class="ck-receta"><canvas data-receta="${id}" width="110" height="40"></canvas><b>${tr(r.nombre)}</b><small>${r.olla ? tr('OLLA') + ': ' + r.olla.map(i => tr(INGREDIENTES[i].nombre)).join(' + ') : r.horno ? tr('MONTAR Y AL HORNO') : r.ings.map(([i, e]) => tr(INGREDIENTES[i].nombre) + (e === 'cortado' ? ' (' + tr('cortado') + ')' : e === 'cocinado' ? ' (' + tr('a la sartén') + ')' : '')).join(' + ')}</small></div>`; }).join('')}</div>
      <p class="ck-nota">${tr('Tiempo: {t} s · Estrellas con {a}, {b} y {c} puntos.', { t: N.tiempo, a: N.estrellas[0], b: N.estrellas[1], c: N.estrellas[2] })} ${PREP.modo === 'solo' ? tr('En solitario llevas a los dos: el que dejas sigue cortando o lavando hasta terminar.') : PREP.modo === 'ia' ? tr('Tú llevas a uno y el compañero IA al otro: se reparte el trabajo solo y recoge lo que dejes en las encimeras.') : tr('Dos personas en el mismo teclado, cada una con sus teclas.')} ${N.ascensor ? tr('Es el ascensor: cocina diminuta, el jefe de la planta come al otro lado y los pedidos duran menos.') : ''}</p>
      <div class="ck-fila-b"><button class="ck-btn ck-sec" data-atras id="ck-atras">${tr('VOLVER')}</button><button class="ck-btn" id="ck-empezar">${tr('A COCINAR')}</button></div>`;
    $('#ck-prepara').hidden = false;
    const q = (s, f) => $('#ck-prepara').querySelectorAll(s).forEach(f);
    q('[data-modo]', b => { b.onclick = () => { play('select'); PREP.modo = b.dataset.modo; prepara(); }; });
    q('[data-coc]', b => { b.onclick = () => { play('select'); const i = +b.dataset.coc, k = abiertos.findIndex(c => c.key === PREP.cocineros[i]); let s = abiertos[(k + 1) % abiertos.length].key; if (s === PREP.cocineros[1 - i] && abiertos.length > 2) s = abiertos[(k + 2) % abiertos.length].key; PREP.cocineros[i] = s; prepara(); prepFoco(`[data-coc="${i}"]`); }; });
    q('.ck-nombre', inp => { inp.oninput = () => { PREP.nombres[+inp.dataset.i] = inp.value.trim().slice(0, 12); }; });
    q('canvas[data-cara]', cv => retratoCocinero(cv, cv.dataset.cara));
    q('canvas[data-receta]', cv => { const c = cv.getContext('2d'), fin = recetaFinal(RECETA[cv.dataset.receta]); fin.forEach(([ing, est], i) => PINTAR.ingrediente(c, ing, est, 55 + (i - (fin.length - 1) / 2) * 26, 22, 0.7)); });
    $('#ck-atras').onclick = () => { play('select'); campana(); };
    $('#ck-empezar').onclick = () => { play('go'); SAVE.modo = PREP.modo; SAVE.cocineros = PREP.cocineros.slice(); SAVE.nombres = PREP.nombres.slice(); ckGuarda(); juega(); };
    prepFoco('#ck-empezar');
  }
  function juega() {
    cierraTodo(); escena = 'partida'; CONTROLES.activar(true); HUD.limpia();
    const cocs = PREP.cocineros.map((key, i) => ({ key, nombre: PREP.nombres[i] || COOK.cocineros.find(c => c.key === key).nombre }));
    PARTIDA.nueva({ nivel: nivelSel, modo: PREP.modo, cocineros: cocs });
    if (typeof musicSet === 'function') musicSet(TRACKS[RANGOS[nivelSel.ri].fac] ? RANGOS[nivelSel.ri].fac : 'animales');
    $('#ck-pausa').hidden = false; ultimaFase = ''; revisa();
  }
  let ultimaFase = '';
  function revisa() {
    const P = PARTIDA.get(); if (!P || escena !== 'partida') return;
    if (P.fase === ultimaFase) return; ultimaFase = P.fase;
    if (P.fase === 'fin') fin(P);
  }
  function fin(P) {
    const N = P.nivel, antes = estrellasTotal(); apuntaResultado(N.id, P.puntos, P.estrellas);
    const nuevos = COOK.cocineros.filter(c => c.estrellas > antes && c.estrellas <= estrellasTotal());
    const sig = (() => { const r = RANGOS[N.ri]; if (N.ni + 1 < r.niveles.length) return r.niveles[N.ni + 1]; return RANGOS[N.ri + 1] ? RANGOS[N.ri + 1].niveles[0] : null; })();
    const frases = P.estrellas === 3 ? ['El CEO ha dicho «aceptable». Es lo más bonito que ha dicho nunca.', 'Microblizz estudia cobrarte por usar la sartén.'] : P.estrellas ? ['Nadie ha llamado a sanidad. Hoy no.', 'Phony quiere vender la receta como DLC.'] : ['Los becarios han pedido pizza por teléfono.', 'IAhorro propone cerrar la cafetería para ahorrar.'];
    CONTROLES.activar(false); if (typeof musicSet === 'function') musicSet(P.estrellas ? 'win' : 'lose');
    $('#ck-modal').innerHTML = `<div class="ck-tarjeta" style="--eq:${P.rango.color}"><p class="ck-eq">${tr(P.rango.cocina)}</p><h2>${P.estrellas ? tr('¡SERVICIO TERMINADO!') : tr('SIN ESTRELLAS')}</h2>
      ${estrellasHtml(P.estrellas)}<p class="ck-quien">${P.puntos} <small>${tr('puntos')}</small></p>
      <p class="ck-nota">${tr('Platos servidos: {s} · Clientes que se fueron: {c}', { s: P.servidos, c: P.caducados })}</p>
      <p class="ck-nota ck-chiste">${tr(pick(frases))}</p>
      ${nuevos.length ? `<p class="ck-nota ck-nuevo">${tr('¡Cocinero nuevo!')} <b>${nuevos.map(c => c.nombre).join(', ')}</b></p>` : ''}
      <div class="ck-fila-b"><button class="ck-btn" id="ck-otra">${tr('REPETIR')}</button>${sig && nivelAbierto(sig) ? `<button class="ck-btn" id="ck-sig">${tr('SIGUIENTE')}</button>` : ''}<button class="ck-btn ck-sec" data-atras id="ck-camp">${tr('CAMPAÑA')}</button></div></div>`;
    $('#ck-modal').hidden = false; $('#ck-pausa').hidden = true;
    $('#ck-otra').onclick = () => { play('select'); juega(); };
    if ($('#ck-sig')) $('#ck-sig').onclick = () => { play('select'); nivelSel = sig; prepara(); };
    $('#ck-camp').onclick = () => { play('select'); PARTIDA.parar(); campana(nivelSel.ri); };
    prepFoco(sig && nivelAbierto(sig) ? '#ck-sig' : '#ck-otra');
  }
  function pausa() {
    const P = PARTIDA.get(); if (!P || P.fase === 'fin' || escena !== 'partida') return;
    P.pausa = true; CONTROLES.activar(false);
    $('#ck-modal').innerHTML = `<div class="ck-tarjeta"><h2>${tr('PAUSA')}</h2><p class="ck-nota">${tr('Microblizz también para a tomar café. Diez minutos. Sin cobrar.')}</p>
      <div class="ck-col"><button class="ck-btn" data-atras id="ck-seguir">${tr('SEGUIR')}</button><button class="ck-btn ck-sec" id="ck-reinicia">${tr('REINICIAR')}</button><button class="ck-btn ck-sec" id="ck-opc">${tr('OPCIONES')}</button><button class="ck-btn ck-sec" id="ck-salir">${tr('ABANDONAR')}</button></div></div>`;
    $('#ck-modal').hidden = false;
    $('#ck-seguir').onclick = () => { play('select'); $('#ck-modal').hidden = true; P.pausa = false; CONTROLES.activar(true); };
    $('#ck-reinicia').onclick = () => { play('select'); $('#ck-modal').hidden = true; juega(); };
    $('#ck-opc').onclick = () => { play('select'); opciones(pausa); };
    $('#ck-salir').onclick = () => { play('select'); confirmBox(tr('¿ABANDONAR LA PARTIDA?'), tr('Se pierde el servicio en curso.'), tr('ABANDONAR'), () => { $('#ck-modal').hidden = true; PARTIDA.parar(); campana(nivelSel.ri); }, tr('SEGUIR')); };
    prepFoco('#ck-seguir');
  }
  function opciones(volver) {
    const filas = OPCIONES.lista({
      filas: [
        OPCIONES.sonido({ efectos: [() => SAVE.vol, v => { SAVE.vol = v; applyVolume(); ckGuarda(); }], musica: [() => SAVE.mus, v => { SAVE.mus = v; applyVolume(); ckGuarda(); }] }),
        'idioma', 'cuenta', OPCIONES.novedades(() => novedades(() => opciones(volver))), 'instalar',
      ],
      versionTexto: tr('Fans of Cooking · versión ' + VERSION), alCerrar: () => { if (volver) volver(); else { $('#ck-modal').hidden = true; prepFoco('#ck-jugar'); } },
    });
    const t = document.createElement('div'); t.className = 'ck-tarjeta'; const h = document.createElement('h2'); h.textContent = tr('OPCIONES');
    filas.cerrar.setAttribute('data-atras', ''); t.append(h, filas.lista, filas.version, filas.cerrar); $('#ck-modal').replaceChildren(t); $('#ck-modal').hidden = false; enfoca(0);
  }
  function novedades(volver) {
    const lista = l => (l && l.length ? `<ul>${l.map(x => `<li>${tr(x)}</li>`).join('')}</ul>` : '');
    const cuerpo = NEWS.map((n, i) => `<h4>${i ? tr('VERSIÓN') + ' ' + n.v : tr('LO NUEVO')}</h4>${lista(n.real)}${i ? '' : '<h4>' + tr('NOTAS DE MICROBLIZZ Y PHONY') + '</h4>'}${lista(n.joke)}`).join('');
    $('#ck-modal').innerHTML = `<div class="ck-tarjeta ck-news"><h2>${tr('NOVEDADES')} · ${NEWS[0].v}</h2><div class="ck-news-txt">${cuerpo}</div><button class="ck-btn" data-atras id="ck-news-ok">${tr('CERRAR')}</button></div>`;
    $('#ck-modal').hidden = false; $('#ck-news-ok').onclick = () => { play('select'); volver(); }; enfoca(0);
  }
  function inicia() {
    ui().innerHTML = `
      <section id="ck-portada" class="ck-pantalla"><div class="ck-logo"><span>FANS OF</span><b>COOKING</b></div>
        <p class="ck-lema">${tr('Dos cocineros, un teclado y los becarios con hambre.')}</p>
        <div class="ck-col"><button class="ck-btn ck-enorme" id="ck-jugar">${tr('JUGAR')}</button><button class="ck-btn ck-sec" id="ck-opciones">${tr('OPCIONES')}</button></div><p id="ck-total" class="ck-nota"></p></section>
      <section id="ck-campana" class="ck-pantalla" hidden></section>
      <section id="ck-prepara" class="ck-pantalla" hidden></section>
      <button id="ck-pausa" class="ck-pausa" aria-label="${tr('Pausa')}" hidden><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="#fff" stroke="#20102c" stroke-width="2" stroke-linejoin="round"/></svg></button>
      <section id="ck-modal" class="ck-velo" hidden></section>`;
    $('#ck-jugar').onclick = () => { audioInit(); play('select'); campana(); };
    $('#ck-opciones').onclick = () => { audioInit(); play('select'); opciones(null); };
    $('#ck-pausa').onclick = () => { audioInit(); play('select'); pausa(); };
    if (typeof buildSprites === 'function' && !SPR.bunny) buildSprites();
    portada();
  }
  return { inicia, revisa, pausa, enPartida: () => escena === 'partida' };
})();

;
// Fans of Cooking · PRINCIPAL: el tamaño del lienzo, el bucle (paso fijo para la simulación, dibujo en cada fotograma) y el arranque.
'use strict';
const CK_CV = document.getElementById('cv'), CK_CTX = CK_CV.getContext('2d'), CK_ESC = document.getElementById('stage'), CK_UI = document.getElementById('ck-ui');
const CK_V = { sc: 1, dpr: 1, lw: 960, lh: 600 };
window.enPartida = () => PANT.enPartida() && !!PARTIDA.get() && PARTIDA.get().fase !== 'fin';   // lo pregunta core (por ejemplo, para no tapar el aviso con la cuenta)

function ckAjusta() {
  const bw = document.body.clientWidth, bh = document.body.clientHeight, pad = bw < 700 ? 0 : 16;
  const lw = CK_V.lw, lh = CK_V.lh;
  let w = bw - pad * 2, h = (w * lh) / lw;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * lw) / lh; }
  w = Math.floor(w); h = Math.floor((w * lh) / lw);
  CK_ESC.style.width = w + 'px'; CK_ESC.style.height = h + 'px';
  CK_V.sc = w / lw; CK_V.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  CK_CV.width = Math.round(w * CK_V.dpr); CK_CV.height = Math.round(h * CK_V.dpr);
  CK_UI.style.width = lw + 'px'; CK_UI.style.height = lh + 'px'; CK_UI.style.transform = `scale(${w / lw})`;
  PINTAR.tamano(lw, lh);
}
addEventListener('resize', ckAjusta);

/* ---------- el bucle ---------- */
let ckAntes = 0, ckAcum = 0, ckT = 0;
function ckFotograma(ahora) {
  requestAnimationFrame(ckFotograma);
  const dt = Math.min(0.1, (ahora - ckAntes) / 1000 || 0.016); ckAntes = ahora; ckT += dt;
  const k = CK_V.sc * CK_V.dpr, c = CK_CTX; c.setTransform(k, 0, 0, k, 0, 0);
  const P = PARTIDA.get();
  if (P) {
    if (!P.pausa && P.fase === 'juego') {
      if (CONTROLES.pausaPulsada()) { PANT.pausa(); }
      else { CONTROLES.volcar(P); for (ckAcum += dt; ckAcum >= COOK.paso; ckAcum -= COOK.paso) PARTIDA.paso(); }
    }
    HUD.procesa(P, PARTIDA.sucesos());
    PINTAR.frame(c, P, P.pausa ? 0 : dt, ckT); HUD.frame(c, P, P.pausa ? 0 : dt);
    PANT.revisa();
  } else {   // en las pantallas: una cocina de fondo, vacía y a media luz
    PINTAR.fondo(c, ckT);
  }
}
ckAjusta(); PANT.inicia(); requestAnimationFrame(ckFotograma);
