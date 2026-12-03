// Fans of Nova · La partida: estado, bucle, movimiento de la nave, chatarra, rangos y fin de partida (prototipo de la fase 1).
// El dibujo está en dibujo.js y los menús en interfaz.js. Todo el estado vive en S; no se guarda nada (la partida dura 3-5 min).
'use strict';
const NV_ESCALA_NAVE = 0.2;                // tamaño inicial de la nave dibujada (1 = el PNG de arte tal cual); empiezas muy pequeño y creces; el hitbox sale de él
const NV_ARENA = 2900;                       // radio de la zona donde se reparte el mundo al empezar (el sector no tiene bordes: da la vuelta)
// Sin rango máximo: chatarra acumulada para pasar del rango k al k+1.
// Unos 30 rangos con subidas pequeñas: cada rango es un 7 % más grande (tú y las naves enemigas, con la misma regla).
function nvUmbral(k) { return Math.round(250 * (Math.pow(1.3, k) - 1)); }
function nvUmbralS(S, k) { return Math.round(nvUmbral(k) * (S.cap === 'epicchampion' ? 0.8 : 1)); }
function nvFactor(r) { return Math.pow(1.07, r - 1); }
function nvEscalaRango(r) { return NV_ESCALA_NAVE * nvFactor(r); }
// Flag nova-3d: gráficos 3D en lonchas y disparo solo por alcance (ADR 255). Se pregunta en el momento, nunca en una constante.
// En el bucle de la partida vale el modo con que nació la misión (NVP.m3d): no se lee el flag en cada cálculo ni cambia a media misión si se recargan los flags
function nvModo3d() { return NVP.m3d !== undefined ? NVP.m3d : typeof NUCLEO !== 'undefined' && NUCLEO.flag('nova-3d', 'Nova: gráficos 3D en lonchas y disparo solo por alcance', false); }
// Cámara de REFERENCIA (la de juego de siempre): de ella salen las reglas (alcance enemigo, distancia del jefe, estilo de vuelo). No depende de lo que se dibuje.
function nvVistaRef(S) { return 560 * Math.pow(nvFactor(S.nave.rango), 0.9); }   // la cámara se aleja según creces
// Cámara de DIBUJO: con nova-3d la nave no pasa del tope de ancho (NV.Camara); sin él, la de referencia.
function nvVista(S) { return nvModo3d() ? NV.Camara.vista(nvVistaRef(S), nvAnchoNave(S), nvTopeNave(S)) : nvVistaRef(S); }
function nvAnchoNave(S) { const n = S.nave; return (n.rAncho || 0) * 2 * n.escala; }   // ancho dibujado de las alas
// Tope de la nave de este casco: el 8 % o, si ya ocupa más en rango 1, esa fracción (se calcula una vez por partida), y más por cada clase que sube
function nvTopeNave(S) { return NV.Camara.topeClase(nvTopeBase(S), nvClase(S.nave.rango, S.casco)); }
function nvTopeBase(S) { return S.topeNave || (S.topeNave = NV.Camara.topeNave(nvRAncho(S.casco, 1) * 2 * nvEscalaRango(1), 560 * Math.pow(nvFactor(1), 0.9))); }
// Mitad del ancho y del alto de la vista de JUEGO: la del tope sin lo que sube por clase (siempre ≥ la que se dibuja). De ella salen dónde nace y adónde salta
// lo que llega, así el tamaño de tu nave en pantalla no cambia la partida (equilibrio-3d.md).
function nvMediaNace(S) { const w = (nvModo3d() ? NV.Camara.vista(nvVistaRef(S), nvAnchoNave(S), nvTopeBase(S)) : nvVistaRef(S)) / 2; return [w, w * (S.aspecto || 16 / 9)]; }
// Mitad del ancho y del alto de lo que se ve, en unidades de mundo (S.aspecto = alto/ancho del lienzo; sin lienzo, móvil en vertical).
function nvMediaPantalla(S) { const w = nvVista(S) / 2; return [w, w * (S.aspecto || 16 / 9)]; }
// Lo mismo con la cámara de referencia: es la medida de las reglas (alcance y distancias de los enemigos).
function nvMediaRef(S) { const w = nvVistaRef(S) / 2; return [w, w * (S.aspecto || 16 / 9)]; }
// ¿Está (x, y) dentro de la pantalla? `m` > 0 exige ese margen hacia dentro. Nada dispara desde fuera de la pantalla.
function nvEnPantalla(S, x, y, m) { const [hw, hh] = nvMediaPantalla(S); return Math.abs(x - S.cam.x) < hw - (m || 0) && Math.abs(y - S.cam.y) < hh - (m || 0); }
// ¿Puede ser objetivo de un disparo? Sin nova-3d, solo lo que está en pantalla; con él, vale cualquier sitio y manda el alcance del arma.
function nvDisparable(S, x, y, m) { return NV.Camara.cuentaParaDisparar(nvModo3d(), nvEnPantalla(S, x, y, m)); }
// ¿Se ve (x, y)? Con margen m hacia fuera (lo de fuera no se dibuja ni revienta en trozos).
// En las vistas 3D (inclinadas o giradas) se ve más hacia delante: vale el círculo de NV.Camara.radioVisto alrededor de la nave.
// `juego` = medir con la vista de juego (nvMediaNace) y no con la dibujada: lo que toca a la partida (y a su azar) no cambia con el tamaño de tu nave en pantalla.
function nvVisible(S, x, y, m, juego) {
  const [hw, hh] = juego ? nvMediaNace(S) : nvMediaPantalla(S), v = typeof nvModoVista === 'function' ? nvModoVista(S) : 'd2', V = NV.Camara.VISTAS[v];
  if (v !== 'd2' && V) return Math.hypot(x - S.nave.x, y - S.nave.y) < NV.Camara.radioVisto({ hw, hh, centroY: V.centroY, K: V.K, margenAlto: NV.Camara.margenAlto(hw) }) + m;
  return Math.abs(x - S.cam.x) < hw + m && Math.abs(y - S.cam.y) < hh + m;
}
function nvZ(S) { return nvVista(S) / 560; }   // cuántas unidades de mundo mide «un píxel de rango 1»: los efectos y trazos fijos se multiplican por esto para verse igual a cualquier tamaño
function nvTier(r) { return Math.min(5, 1 + Math.floor((r - 1) / 5)); }   // el casco gana ranuras y motores cada 5 rangos
// Chatarra de un enemigo según su tamaño frente al tuyo: uno mayor da muchísimo, uno menor casi nada.
function nvValorKill(base, rangoE, rangoN) { const d = rangoE - rangoN; return base * (d >= 0 ? Math.pow(1.5, Math.min(d, 8)) : Math.pow(0.6, Math.min(-d, 6))); }

const NVP = { casco: 'caza', cap: 'progamer', ofi: null, S: null, ult: 0, raf: 0, entrada: { x: 0, y: 0 }, teclas: {}, joy: null, auto: false, vel: 1 };   // auto y vel solo para pruebas (?auto=1&vel=4)

// Cascos del prototipo: cada facción empieza con un arma de su clase ya montada (afinidad de datos-cascos.js).
const NV_CASCOS = {
  caza:    { hp: 220, vel: 215, arma: ['flak', 'cinetica'] },
  crucero: { hp: 230, vel: 190, arma: ['laser', 'termica'] },
  fragata: { hp: 290, vel: 160, arma: ['flak', 'explosiva'] }
};
// Sector sin bordes: es un toro de lado L que crece con la nave. La nave nunca salta; lo que queda a más de L/2 de ella
// reaparece por el otro lado (siempre fuera de la pantalla), así que todo se ve, se apunta y se mide en su copia más cercana.
function nvLado(S) { return Math.max(2 * NV_ARENA, nvVistaRef(S) * 8); }   // el tamaño del sector es de reglas: sale de la cámara de referencia, no de la de dibujo
function nvEnvuelve(S) {
  const L = nvLado(S), h = L / 2, n = S.nave;
  const mueve = o => {
    let sx = 0, sy = 0; const dx = o.x - n.x, dy = o.y - n.y;
    if (dx > h || dx < -h) sx = -L * Math.round(dx / L);
    if (dy > h || dy < -h) sy = -L * Math.round(dy / L);
    if (!sx && !sy) return;
    o.x += sx; o.y += sy; if (o.x0 !== undefined) { o.x0 += sx; o.y0 += sy; }
  };
  for (const l of [S.enem, S.proy, S.eproy, S.restos, S.pecios, S.estaciones, S.nebulosas, S.saltos, S.trozos || [], S.parts, S.fx, S.nums]) for (const o of l) mueve(o);
}
function nvNuevaPartida(casco, cap, ofi) {
  casco = casco || 'caza'; cap = cap || NVP.cap || 'progamer'; ofi = ofi === undefined ? NVP.ofi : ofi;
  const H = NOVA_PIEZAS.cascos[casco], C = NV_CASCOS[casco], alas = NVA.meta[casco + '-alas'];
  const S = {
    t: 0, modo3d: nvModo3d(), estado: 'juego', cartas: null, rr: [], aviso: null, jefe: null, libre: false, casco, faccion: H.faccion, capMuertos: 0, cartera: 0,
    nave: { x: 0, y: 0, vx: 0, vy: 0, ang: 0, rango: 1, hp: C.hp, hpMax: C.hp, vel: C.vel, escala: NV_ESCALA_NAVE, armas: [], esc: null, golpeado: 0, r: 0 },
    enem: [], saltos: [], proy: [], eproy: [], rayosE: [], restos: [], parts: [], nums: [], fx: [], o_t: {}, mejoras: {}, sist: {},
    chat: 0, cam: { x: 0, y: 0, rot: 0 }, vista: 'd2',   // vista: 'd2', 'fija' o 'cola' (vista3d.js, modo nova-3d); cam.rot: el giro del mundo de la vista de cola
    stats: { dano: 0, mayor: 0, muertos: 0, tragados: 0, recibido: 0, reacciones: {}, combos: {}, cartas: [], rangoT: [] }, nuevos: [], colaDescubre: [], descubre: null
  };
  S.nave.rAncho = alas ? alas.ancho / 2 : 200;   // semienvergadura en unidades de nave: el hitbox sale del dibujo
  S.nave.r = 0.42 * S.nave.rAncho * S.nave.escala;
  NVP.S = S;
  const sl = nvRanuras(1, S)[0];
  S.nave.armas.push(nvArmaNueva(sl, C.arma[0], C.arma[1]));
  if (C.arma[2]) S.nave.armas[0].variante = C.arma[2];   // el arma insignia de la facción (facciones.js)
  nvSectorPartida(S);
  nvGeneraMundo(S);
  S.cap = cap; S.ofi = ofi; S.kills = [];
  nvAplicaTripulacion(S);
  nvAplicaCampana(S);
  nvHabInicio(S);   // habilidad.js: la habilidad activa de tu facción
  nvGuionInicio(S);   // guion.js: la primera misión guiada
  nvAspectoInicio(S);   // cosmeticos-dibujo.js: los cosméticos que llevas puestos
  return S;
}

// ---------- un paso de simulación (dt en segundos) ----------
function nvPaso(S, dt) {
  const fin = S.estado === 'final';   // los segundos del final: el mundo sigue, tú ya no
  if (S.estado !== 'juego' && !fin) return;
  if (!fin) { S.t += dt; nvMueve(S, dt); nvSpawn(S, dt); nvSaltos(S, dt); nvMundo(S, dt); nvTripulacionPaso(S); nvLiderPaso(S, dt); nvHabPaso(S, dt); nvGuionPaso(S, dt); }
  const dtE = dt * nvHabLento(S);   // Bullet time: los enemigos y sus balas, a cámara lenta
  nvEnemigos(S, dtE);
  if (!fin) { nvSumaChatarra(S, 0); nvArmas(S, dt); }
  nvProyectiles(S, dt);
  nvProyectilesEnemigos(S, dtE);
  if (!fin) nvRestos(S, dt);
  nvPasoTrozos(S, dt);
  NV.Nave.recupera(S.nave, S.mejoras, dt);
  nvEnvuelve(S);
  nvPasoEfectos(S, dt);
  if (fin) { nvPasoFinal(S, dt); return; }
  S.cam.x += (S.nave.x - S.cam.x) * Math.min(1, dt * 6); S.cam.y += (S.nave.y - S.cam.y) * Math.min(1, dt * 6);   // cámara suave
  if (S.vista !== 'd2') nvCamaraPaso(S, dt);   // vista3d.js: el giro de la cámara de cola
}
// Chispas, números y destellos: se mueven y se apagan; y el aviso de arriba caduca
function nvPasoEfectos(S, dt) {
  for (const l of [S.parts, S.nums, S.fx]) for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; o.t -= dt; if (o.vx) { o.x += o.vx * dt; o.y += o.vy * dt; } else if (o.txt) o.y -= 30 * nvZ(S) * dt; if (o.t <= 0) l.splice(i, 1); }
  if (S.aviso && (S.aviso.t -= dt) <= 0) S.aviso = null;
  nvDescubrePaso(S, dt);   // combos-ui.js: la franja de combo nuevo
}
function nvMueve(S, dt) {
  const n = S.nave, e = NVP.entrada;
  let ix = e.x, iy = e.y;
  if (NVP.teclas.ArrowLeft || NVP.teclas.a) ix -= 1;
  if (NVP.teclas.ArrowRight || NVP.teclas.d) ix += 1;
  if (NVP.teclas.ArrowUp || NVP.teclas.w) iy -= 1;
  if (NVP.teclas.ArrowDown || NVP.teclas.s) iy += 1;
  if (NVP.auto) { const g = nvBotMeta(S); ix = g[0]; iy = g[1]; }   // bot de pruebas (ya en coordenadas del mundo)
  else if (S.vista !== 'd2') [ix, iy] = nvEntradaMundo(S, ix, iy);   // vista3d.js: con la cámara de cola, arriba en pantalla es adelante
  const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
  const vmax = (n.vel + 2.5 * Math.min(30, n.rango - 1)) * (S.mejoras.vel || 1) * nvHabVel(S);
  n.vx += (ix * vmax - n.vx) * Math.min(1, dt * 5); n.vy += (iy * vmax - n.vy) * Math.min(1, dt * 5);
  n.x += n.vx * dt; n.y += n.vy * dt;
  // la proa mira hacia donde te mueves (parado, se queda como estaba); las armas son las que apuntan a los enemigos
  if (m > 0.1) {
    let df = Math.atan2(n.vx, -n.vy) - n.ang; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283;
    n.ang += Math.max(-7 * dt, Math.min(7 * dt, df));
  }
}
// Bot de pruebas: va a la estación si tiene chatarra, si no a lo comestible más cercano (rocas, pecios, nidos, capitanes) y huye si le queda poca vida.
function nvBotMeta(S) {
  const n = S.nave, peligro = nvBotUltimoPeligro(S);   // si hay varios, huye del último de la lista, como siempre
  if (peligro) { const hx = n.x - peligro.x, hy = n.y - peligro.y, hd = Math.hypot(hx, hy) || 1; return [hx / hd, hy / hd]; }
  const mejor = S.jefe && !S.jefe.muerto ? [S.jefe.x, S.jefe.y] : nvBotObjetivo(S);
  if (!mejor) return [Math.cos(S.t * 0.6), Math.sin(S.t * 0.7)];
  const dx = mejor[0] - n.x, dy = mejor[1] - n.y, d = Math.hypot(dx, dy) || 1, k = n.hp < n.hpMax * 0.25 ? -1 : 1;
  return [dx / d * k, dy / d * k];
}
// Un enemigo que saca 3 rangos al bot y está cerca: hay que huir (los jefes no, a esos se les planta cara)
function nvBotPeligro(n, e) { return !e.d.pasivo && e.rango >= n.rango + 3 && !e.d.jefe && Math.hypot(e.x - n.x, e.y - n.y) < 450 + e.r; }
function nvBotUltimoPeligro(S) { let p = null; for (const e of S.enem) if (!e.muerto && nvBotPeligro(S.nave, e)) p = e; return p; }
// Lo más apetecible (distancia × peso): rocas, naves armadas de su tamaño, chatarra, pecios y, con dinero, estaciones
function nvBotObjetivo(S) {
  const n = S.nave;
  let mejor = null, md = 1e12;
  const mira = (x, y, peso) => { const d = (Math.hypot(x - n.x, y - n.y) + 1) * peso; if (d < md) { md = d; mejor = [x, y]; } };
  for (const e of S.enem) {
    if (e.muerto || nvBotPeligro(n, e)) continue;
    if (e.d.pasivo === 1) mira(e.x, e.y, 1.3);
    else if (!e.d.pasivo && !e.d.nido && e.armas && e.rango <= n.rango + 1) mira(e.x, e.y, 1.1);   // da caza a las naves que mantienen la distancia
  }
  for (const r of S.restos) mira(r.x, r.y, 0.5);
  for (const p of S.pecios) mira(p.x, p.y, 0.7);
  if (S.cartera >= 90) for (const st of S.estaciones) mira(st.x, st.y, 1);
  return mejor;
}
function nvRestos(S, dt) {
  const n = S.nave, im = 70 + 45 * (S.mejoras.iman || 0) + 6 * n.rango;
  for (let i = S.restos.length - 1; i >= 0; i--) {
    const r = S.restos[i], d = Math.hypot(n.x - r.x, n.y - r.y);
    r.t += dt;
    if (d < im || r.t > 6) { const v = Math.min(1, dt * (d < im ? 7 : 0)); r.x += (n.x - r.x) * v; r.y += (n.y - r.y) * v; }
    if (d < n.r + 10) { S.restos.splice(i, 1); S.stats.tragados++; nvGuion(S, 'chatarra'); nvSumaChatarra(S, r.v); }
    else if (r.t > 25) S.restos.splice(i, 1);
  }
}
function nvSumaChatarra(S, v) {
  if (v > 0) nvSnd('nvChatarra', S);
  S.chat += v; S.cartera += v;
  const n = S.nave;
  if (S.estado === 'juego' && S.chat >= nvUmbralS(S, n.rango)) {   // una subida cada vez; si queda chatarra, la siguiente llega tras elegir la carta
    n.rango++; n.escala = nvEscalaRango(n.rango); n.rAncho = nvRAncho(S.casco, n.rango); n.r = 0.42 * n.rAncho * n.escala;
    const hpAntes = n.hpMax; n.hpMax = Math.round(hpAntes * 1.08); n.hp += n.hpMax - hpAntes;   // el casco máximo crece poco a poco y solo ganas esa vida nueva: subir de rango no cura
    S.stats.rangoT.push(Math.round(S.t));
    S.aviso = { t: 2, txt: tr('Rango') + ' ' + n.rango + '!' };
    if (nvClase(n.rango) !== nvClase(n.rango - 1)) { S.aviso = { t: 3.5, txt: tr('Evolución') + ': ' + tr(NV_ETAPAS[nvClase(n.rango)].nombre) + '!' }; S.tEvolucion = S.t; }   // la nave cambia de clase (en 3D, la cámara se acerca: dibujo-3d.js)
    nvSnd(nvClase(n.rango) !== nvClase(n.rango - 1) ? 'nvEvolucion' : 'nvRango', S);
    nvAjustaTamanos(S);
    nvAbrirCartas(S);
  }
}

// ---------- bucle y entrada ----------
const NV_VISTAS_REND = ['d2', 'fija', 'cola'];   // cómo va la vista en el informe de rendimiento (número: RENDIMIENTO.dato guarda el mayor)
// Fps en pantalla y, al acabar la partida, resumen anónimo al servidor; con lo que ayuda a leerlo: tamaño de la partida y, con nova-3d, la vista
// más 3D que usó (0 2D, 1 fija, 2 cola), los MB precocinados y cuánto se fue de media en cada parte (décimas de ms: simulación, dibujo y escena 3D)
function nvApuntaRendimiento(S, msSim, msDib) {
  if (typeof RENDIMIENTO === 'undefined') return;
  const T = S.rendT || (S.rendT = { sim: 0, dib: 0, esc: 0, n: 0 });
  T.sim += msSim; T.dib += msDib; T.esc += NVP.msEscena || 0; T.n++; NVP.msEscena = 0;
  RENDIMIENTO.dato('enemigos', S.enem.length); RENDIMIENTO.dato('balas', S.proy.length + S.eproy.length); RENDIMIENTO.dato('particulas', S.parts.length + S.fx.length); RENDIMIENTO.dato('rango', S.nave.rango); RENDIMIENTO.dato('armas', S.nave.armas.length);
  if (S.modo3d) { RENDIMIENTO.dato('vista', NV_VISTAS_REND.indexOf(nvModoVista(S))); if (NVP.precocina) RENDIMIENTO.dato('mb3d', NVP.precocina.bytes / 1e6); nvApuntaSprites(S); }
  if ((S.estado === 'victoria' || S.estado === 'derrota') && !S.rendEnviado) { S.rendEnviado = true; nvCierraRendimiento(S); }
}
// Ángulos de lonchas que se tuvieron que cocinar EN la partida (no estaban precocinados): por minuto, para ver si hay tirones por eso
function nvApuntaSprites(S) {
  if (typeof LONCHAS === 'undefined') return;
  if (S.spr0 === undefined) { S.spr0 = LONCHAS.cuenta.sprites; S.sprT0 = S.t; return; }
  if (S.t - S.sprT0 > 10) RENDIMIENTO.dato('spr_min', (LONCHAS.cuenta.sprites - S.spr0) / ((S.t - S.sprT0) / 60));
}
// Los tiempos medios entran justo antes de mandar el resumen (RENDIMIENTO.dato se queda con el mayor: aquí solo se apunta una vez)
function nvCierraRendimiento(S) {
  const T = S.rendT;
  if (T && T.n) { RENDIMIENTO.dato('sim_dms', T.sim / T.n * 10); RENDIMIENTO.dato('dib_dms', T.dib / T.n * 10); RENDIMIENTO.dato('esc_dms', T.esc / T.n * 10); }
  RENDIMIENTO.parar();
}
function nvBucle(ahora) {
  const S = NVP.S;
  if (!S) return;
  NVP.m3d = S.modo3d;
  const real = ahora - (NVP.ult || ahora), dt = Math.min(0.05, real / 1000); NVP.ult = ahora;
  nvGrafMide(S, real);   // graficos.js: fps de la partida en 2D y los del primer segundo tras la carga
  if (NVP.auto && S.estado === 'cartas') nvElegirCarta(S, 0);   // bot de pruebas (?auto=1): elige la primera carta
  if (NVP.auto && S.estado === 'estacion') nvBotEstacion(S);
  const t0 = performance.now();
  if (!NVP.tuto) for (let i = 0; i < NVP.vel; i++) nvPaso(S, dt);   // con la ayuda abierta, la partida espera
  const t1 = performance.now();
  nvDibuja(S);
  nvApuntaRendimiento(S, t1 - t0, performance.now() - t1);
  NVP.m3d = undefined;
  NVP.raf = requestAnimationFrame(nvBucle);
}
// Empieza la misión: crea la partida y la vista de salida y, con el 3D posible, prepara el precocinado; la pantalla de carga (carga-ui.js) lo hace por pasos y llama a nvArranca.
// Con ?auto=1 (pruebas y bot) no sale la carga: se cocina de una vez y se empieza.
function nvEmpieza(casco, cap, ofi) {
  cancelAnimationFrame(NVP.raf);
  nvNuevaPartida(casco, cap, ofi);
  nvIniciaVista(NVP.S);   // vista3d.js: la de la preferencia de Gráficos o la de ?vista= (desarrollo)
  const S = NVP.S, falta = nvArteFaltaNave(S);   // arte.js: el arte de clase se baja bajo demanda; tu nave no sale a medias ni con otro dibujo
  nvArtePrecarga(S);   // en segundo plano: las clases siguientes y las de la facción del sector
  if (!falta.length) nvEmpiezaListo(S);
  else { nvEsperaArte(true); nvArtePide(falta).then(() => { if (NVP.S === S) { nvEsperaArte(false); nvEmpiezaListo(S); } }); }
}
// Mientras llega el arte de tu nave (conexión lenta): un panel que lo dice, en lugar de la pantalla vacía
function nvEsperaArte(sale) {
  const cont = typeof document !== 'undefined' && document.getElementById && document.getElementById('nv-paneles'); if (!cont) return;
  cont.textContent = ''; if (!sale) return;
  const p = nvEl('nv-panel nv-carga'); p.appendChild(nvEl('nv-ctxt', tr('Preparando la misión…'))); cont.appendChild(p);
}
// El arte de tu nave ya está: el precocinado y la carga (o el arranque directo)
function nvEmpiezaListo(S) {
  NVP.precocina = nvGrafCocina(S) ? NV.Precocina3d.inicia(S) : null;   // precocina-3d.js: las pilas de lonchas de la misión, por pasos
  if (NVP.auto) { if (NVP.precocina) NVP.precocina.cocinaTodo(); nvArranca(); }
  else if (S.modo3d) nvCargaMision(S, NVP.precocina, nvArranca);   // el briefing es del modo 3D (ADR 255): con el flag cerrado se juega como siempre
  else nvArranca();
}
// La partida echa a andar (tras la carga): el bucle, los fps y la ayuda de la primera misión
function nvArranca() {
  nvGrafArranca();
  if (typeof RENDIMIENTO !== 'undefined') RENDIMIENTO.activar();
  NVP.ult = 0;
  cancelAnimationFrame(NVP.raf);
  NVP.raf = requestAnimationFrame(nvBucle);
  if (typeof nvTuto === 'function') nvTuto('mision');   // la primera misión explica los controles (no existe en el simulador)
}
function nvParar() { cancelAnimationFrame(NVP.raf); if (NVP.S && typeof nvGrafCierra === 'function') nvGrafCierra(); NVP.precocina = null;   /* lo cocinado se queda para la siguiente misión (NV.Precocina3d); se suelta al pasar a 2D */ if (typeof RENDIMIENTO !== 'undefined') { if (NVP.S && !NVP.S.rendEnviado) nvCierraRendimiento(NVP.S); else RENDIMIENTO.parar(); } NVP.S = null; }

// Simulación sin dibujar, para el bot de pruebas: devuelve cuando acaba la partida o pasan `max` segundos.
function nvSimular(max, dt, bot) {
  const S = NVP.S || nvNuevaPartida(NVP.casco);
  NVP.auto = true;
  let pasos = 0;
  while (S.estado !== 'victoria' && S.estado !== 'derrota' && S.t < max && pasos++ < 400000) {
    if (S.estado === 'cartas') { nvElegirCarta(S, bot ? bot(S) : 0); continue; }
    if (S.estado === 'estacion') { nvBotEstacion(S); continue; }
    nvPaso(S, dt || 1 / 30);
  }
  return S;
}

// Bot en la estación: repara si hace falta y, si no, se va (los cambios de arma son cosa del jugador).
function nvBotEstacion(S) {
  for (let hecho = true; hecho;) { hecho = false; const a = S.nave.armas.filter(w => w.portador !== 'defensa'); for (const x of a) { const y = a.find(w => nvPuedeUnir(x, w)); if (y) { nvUneArmas(S, x, y); hecho = true; break; } } }   // el bot une las armas iguales
  if (S.nave.hp < S.nave.hpMax * 0.6 && S.cartera >= 40) { S.cartera -= 40; S.nave.hp = S.nave.hpMax; }
  S.est.cd = 25; S.estado = 'juego'; S.est = null;
}

// ---------- tripulación: capitán (ventaja y pega) y un oficial (faceta). Solo los capitanes que ya tienen mecánica en el prototipo ----------
const NV_CAPITANES = ['progamer', 'bunny', 'necrolord', 'twitchking', 'epicchampion', 'cybermarine', 'memelord', 'vikingo', 'directora'];   // los cuatro últimos, en lideres.js
const NV_OFICIALES = {   // faceta de datos-tripulacion.js → efecto en la partida
  fuego: S => { S.mejoras.dano = (S.mejoras.dano || 1) * 1.1; },
  defensa: S => { S.nave.hpMax = Math.round(S.nave.hpMax * 1.15); S.nave.hp = S.nave.hpMax; },
  ingenieria: S => { S.mejoras.regen = (S.mejoras.regen || 0) + 0.8; S.mejoras.robo = (S.mejoras.robo || 0) + 0.01; },
  tacticas: S => { S.rerollExtra = 1; },
  navegacion: S => { S.mejoras.vel = (S.mejoras.vel || 1) * 1.08; S.mejoras.iman = (S.mejoras.iman || 0) + 1; }
};
function nvAplicaTripulacion(S) {
  const K = NOVA_TRIPULACION.capitanes.find(c => c.id === S.cap);
  S.capFaccion = K ? K.faccion : NVP.camp && NVP.camp.faccion || null;   // una unidad de comandante es de la facción de la campaña
  const fc = typeof nvCapFaceta === 'function' ? nvCapFaceta(S.cap) : null;   // comandantes.js: líderes sin pasiva y unidades dan su faceta
  if (fc && NV_OFICIALES[fc]) NV_OFICIALES[fc](S);
  nvLiderInicio(S);   // lideres.js
  if (S.ofi && NV_OFICIALES[S.ofi]) NV_OFICIALES[S.ofi](S);
}
function nvTripulacionPaso(S) {
  const n = S.nave;
  if (S.cap === 'bunny') {   // +10 % de daño por enemigo cerca, hasta +50 %
    let k = 0; const R = 140 * nvFactor(n.rango);
    for (const e of S.enem) if (!e.muerto && !e.d.pasivo && Math.hypot(e.x - n.x, e.y - n.y) < R + e.r) k++;
    S.capDano = Math.min(0.5, 0.1 * k);
  }
  if (S.cap === 'twitchking') {   // cada baja en los últimos 2 s da +5 % de cadencia, hasta +50 %
    S.kills = S.kills.filter(t => S.t - t < 2);
    S.hype = 1 + Math.min(0.5, 0.05 * S.kills.length);
  }
}
