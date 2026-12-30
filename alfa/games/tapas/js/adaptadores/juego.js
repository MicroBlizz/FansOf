// Fans Of Tapas · adaptador · JUEGO: el bucle y el reparto. Cada imagen pregunta al sonido en qué pulso va, hace pasar el guion de la
// canción (o el de la práctica), junta los toques con las reglas y reparte lo que pasa entre el pez, el cuchillo, las tapas, los letreros
// y el sonido. No sabe de reglas (dominio) ni de cómo se dibuja cada cosa.
'use strict';
FT.creaJuego = ({ R, L, reloj, camara, postura, pez, espina, cuchillo, particulas, vuelo, decorado, gracia, recortes, capa, platos, sonido, pantallas, almacen, ranking, resenas, raiz, rendicion, espejo = false }) => {
  const { cl } = FT, niveles = FT.NIVELES, tam = camara.tam, aux = new THREE.Vector3();
  let nivel = niveles[0], guion = FT.creaGuion(R, nivel, espejo), redoble = FT.creaRedoble([], 0), compasDe = FT.creaCompas(R.pulso);
  const carril = FT.creaCarril(R, p => compasDe.dura(p));
  let fase = 'portada', partida = FT.creaPartida(R, carril, guion), practica = null, pulso = -1, ultimoPulso = -99, compas = 0, ultimaBurbuja = -9, antes = 0, resultado = null;
  const cortes = FT.creaCortes({ R, carril, vuelo, dura: p => compasDe.dura(p) });   // los de la barra en espejo
  const jugando = () => fase === 'jugando', activo = () => ['jugando', 'practica', 'gracia'].includes(fase);
  const vibra = n => { if (almacen.datos.vibra && navigator.vibrate) navigator.vibrate(n); };
  const barra = () => almacen.datos.barra;
  const abajo = (s, fondo, t, dura) => capa.letrero(s, tam.ancho / 2, tam.alto - (barra() === 'abajo' ? (espejo ? 104 * tam.escala : 72) : 30), { fondo, t: t * tam.escala, dura, conBorde: true, canal: 'juicio' });
  const pintaPuntos = () => { const s = partida.estado; pantallas.pintaPuntos(s.puntos, s.combo, partida.multiplo, FT.ritmoDe(s, R)); sonido.animaPalmas(s.combo); };

  function vacila(conTexto) {
    const cual = postura.vacila();
    if (!conTexto || !cual) return;
    const [x, y] = camara.aPantalla(espina.at(0.05, 0.9, 0, aux));
    capa.letrero(tr(FT.VACILES[cual]), x, y - 26, { fondo: '#23395b', t: 22, dura: 1.1 });
  }

  // ---- lo que pasa con cada evento de la partida
  const AL_PASAR = {
    acierto({ n }) {
      vibra(n === 2 ? 16 : 8); sonido.toca('bien', n === 2 ? 1 : 0.5); capa.late(n);
      if (n === 2) abajo(tr('¡Olé!'), '#d3261c', 28, 0.5); else abajo(tr('Bien'), '#c77400', 22, 0.5);
    },
    pirueta({ sube }) {
      if (sube) { pantallas.celebra(); sonido.toca('premio', 0.5); }
      postura.esquiva.pirueta(); sonido.toca('remate', 0.85); sonido.toca('ole', 1); recortes.confeti(18);
    },
    pillado({ puntos }) {
      sonido.toca('premio', 1.3); vibra([40, 60, 120]); postura.pillado();
      capa.letrero(tr('¡LO HAS PILLADO!'), tam.ancho / 2, tam.alto * 0.3, { fondo: '#d3261c', t: 54, dura: 2.6 });
      capa.letrero('+' + puntos, tam.ancho / 2, tam.alto * 0.3 + 58, { tinta: '#23395b', fondo: '#ffc62e', dura: 2.6 });
    },
    tajo({ n, x, y }) { capa.letrero(tr('¡{n} de un tajo!', { n }), x, y - 60, { fondo: '#c77400', t: 24, conBorde: true, canal: 'tajo' }); },
  };
  const reparte = (eventos, donde) => { for (const e of eventos) AL_PASAR[e.tipo]({ ...e, ...donde }); pintaPuntos(); };

  // ---- cortar al compás
  const golpe = FT.creaGolpe({ postura, cuchillo, particulas, sonido, L, doblado: espejo });
  function parteAdornos(x0, y0, x1, y1, dx, dy, dedo) {
    const n = decorado.corta(x0, y0, x1, y1, dx, dy, dedo);
    if (!n) return;
    sonido.toca('tajo');
    if (jugando()) { partida.cortaAdornos(n); pintaPuntos(); }
  }
  function partePorElCamino(tapas, dx, dy, dedo) {
    if (!tapas.length) return;
    for (const t of tapas) {
      capa.salpica(...camara.aPantalla(t.m.position), t.t.color);
      vuelo.corta(t, dx, dy); vibra(10);
      if (t.t.pica) { pica(); continue; }
      dedo.cortes++;
      if (jugando()) reparte(partida.cortaTapa()); else practica.corta();
    }
    sonido.toca('tajo');
    if (jugando()) reparte(partida.tajo(dedo.cortes), { x: dedo.x, y: dedo.y });
  }
  // las comidas que van a compás (barra en espejo): vale según cuándo pasa el dedo
  function parteMarcas(tapas, dx, dy, dedo) {
    cortes.gira(dedo, dx, dy);
    for (const t of tapas) {
      const { que, j } = cortes.pasa(t, dedo, pulso);
      if (que === 'pronto') falla('Pronto');
      if (que === 'tarde') abajo(tr('Tarde'), '#23395b', 24, 0.7);
      if (que !== 'corta' && que !== 'tarde') continue;
      parteComida(t, dx, dy);
      if (j) cobraCorte(j, dedo);
    }
  }
  function parteComida(t, dx, dy) { capa.salpica(...camara.aPantalla(t.m.position), t.t.color); vuelo.corta(t, dx, dy); sonido.toca('tajo'); }
  function cobraCorte(j, dedo) {
    dedo.cortes++;
    if (jugando()) { reparte(partida.cortaMarca(j)); reparte(partida.tajo(dedo.cortes), { x: dedo.x, y: dedo.y }); }
    else { practica.corta(); AL_PASAR.acierto(j); }
  }
  const espejado = FT.creaDedosEspejo({
    R, carril, cortes, ahora: () => pulso, recien: () => redoble.recien(pulso), adorna: (x, y) => parteAdornos(x, y, x, y, 0, 1),
    golpea: m => { const r = golpe.da(m); camara.golpe(); return r; },
    alGolpe(j, r) { if (jugando()) reparte(partida.acierta(j, pulso, r.toca ? r.cerca : 0)); else { practica.toca(); AL_PASAR.acierto(j); } },
    alCorte(j, dedo) {
      const comida = vuelo.enteras.find(o => o.bola === j.bola);
      if (comida) parteComida(comida, 0, 1);
      cobraCorte(j, dedo);
    },
  });
  // has cortado la guindilla: adiós al combo y el boquerón se ríe echando fuego
  function pica() {
    partida.quema(); pintaPuntos(); vibra([60, 40, 60]); sonido.toca('uy'); vacila(false);
    capa.letrero(tr('¡Pica!'), tam.ancho / 2, tam.alto * 0.3, { fondo: '#d3261c', t: 50, dura: 1.3 });
    capa.fuego(...camara.aPantalla(espina.at(0, -0.1, 0.3, aux)));
  }
  // las tapas a las que llega la línea del dedo
  function alcanza(x0, y0, x1, y1, radio) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return vuelo.enteras.filter(o => {
      const [cx, cy] = camara.aPantalla(o.m.position), k = l ? cl(((cx - x0) * dx + (cy - y0) * dy) / l) : 0;
      return Math.hypot(x0 + dx * k - cx, y0 + dy * k - cy) < tam.alto * 0.115 * radio * (o.bola ? R.espejo.alcance : 1) * o.r;
    });
  }
  // en el zapateado cada golpe suma, y el boquerón esquiva como puede
  function zapatea(m) {
    golpe.da(m, true);
    if (!redoble.golpea(performance.now() / 1000)) return;   // el reloj del juego solo avanza con cada imagen
    partida.golpeRedoble(); pintaPuntos(); camara.golpe(); vibra(8);
  }
  function pasaRedoble() {
    const que = redoble.paso(pulso);
    if (que === 'empieza') { capa.letrero(tr('¡Zapateado!'), tam.ancho / 2, tam.alto * 0.2, { fondo: '#d3261c', t: 50, dura: 1.6, canal: 'zapateado' }); sonido.toca('ole', 1); }
    if (que === 'acaba') { capa.letrero(tr('¡{n} golpes!', { n: redoble.estado.golpes }), tam.ancho / 2, tam.alto * 0.2, { fondo: '#1f6fb0', t: 40, dura: 1.6, canal: 'zapateado' }); recortes.confeti(24); }
  }
  // lo a prueba guarda sus récords y jamones aparte, sin pisar los de verdad; para abrir cosas valen los dos
  const ESTILOS = espejo ? FT.ESTILOS_ESPEJO : FT.ESTILOS_BARRA, CAMPO = espejo ? 'estiloEspejo' : 'estilo';
  function ganado() {
    const { records, jamones, prueba } = almacen.datos;
    if (!espejo) return { records, jamones };
    const juntos = { ...jamones };
    for (const [k, n] of Object.entries(prueba.jamones)) juntos[k] = Math.max(n, juntos[k] || 0);
    return { records: prueba.records, jamones: juntos };
  }
  // la barra del ritmo nueva y las que ya se han ganado
  const barras = () => (NUCLEO.desarrollo ? ESTILOS : FT.barrasGanadas(ganado().jamones, R, ESTILOS));
  const estiloBarra = () => (barras().find(b => b.id === almacen.datos[CAMPO]) || ESTILOS[0]).id;
  // devuelve null si vale, o lo que hay que decirle si al final no era un deslizamiento
  function alTocar(x, y, dedo) {
    if (fase === 'gracia') { if (!espejo) return 'golpe'; golpeDeGracia({ x0: x, y0: y }); return null; }
    const m = camara.aMesa(x, y);
    if (jugando() && redoble.estado.activo) { zapatea(m); return null; }
    if (espejo) return espejado.baja(x, y, dedo, m);
    const j = carril.juzga(pulso);
    if (practica && practica.estado.paso) return null;
    const r = golpe.da(m); camara.golpe(); parteAdornos(x, y, x, y, 0, 1);
    if (!j.n) return redoble.recien(pulso) ? null : j.error < 0 ? 'Pronto' : 'Tarde';   // quien sigue zapateando no falla
    j.bola.n = j.n;
    const toque = pulso, vale = () => {
      if (jugando()) reparte(partida.acierta(j, toque, r.toca ? r.cerca : 0));
      else if (practica) { practica.toca(); AL_PASAR.acierto(j); }
    };
    // para el ritmo solo vale el toque; si el dedo acaba deslizando, la bola vuelve al carril
    return { vale, anula: () => carril.devuelve(j.bola) };
  }
  function alDeslizar(dedo, x, y) {
    if (fase === 'gracia') { if (!espejo) rebana(dedo.x, dedo.y, x, y, x - dedo.x0, dedo.y0 - y, dedo); return; }
    if (espejo) espejado.desliza(dedo, camara.aMesa(x, y));
    const dx = x - dedo.x, dy = dedo.y - y;
    const tapas = alcanza(dedo.x, dedo.y, x, y, 1);
    if (espejo) parteMarcas(tapas.filter(o => o.bola), dx, dy, dedo);
    partePorElCamino(tapas.filter(o => !o.bola), dx, dy, dedo);
    parteAdornos(dedo.x, dedo.y, x, y, dx, dy, dedo);
  }
  function alResolver(que, dedo) {
    if (que.vale) { if (activo()) que.vale(); return; }
    if (fase === 'gracia') golpeDeGracia(dedo); else if (activo()) falla(que);
  }
  function falla(texto) {
    abajo(tr(texto), '#23395b', 24, 0.7); sonido.toca('uy'); vacila(false);
    // un toque tarde va a por una bola que además se cuenta como escapada: para el % de ritmo es un solo fallo
    if (jugando()) { partida.falla(texto === 'Tarde'); pintaPuntos(); }
  }
  // sin sonido no hay compás: el juego espera y pide un toque, que es con lo que el navegador deja despertarlo
  const toques = FT.creaToques({ raiz, camara, reloj, activo: () => activo() && !sonido.parado && !pausa.pausado, alTocar, alDeslizar, alResolver });

  // ---- el toque de gracia: unos segundos para cortarlo a tu gusto, y al plato (se rinde y puede salvarse)
  let tajos = 0, cierre = 0;
  // a prueba: solo cortan los golpes, de arriba abajo (`recto`)
  function rebana(...linea) {
    if (pulso < guion.gracia.desde) return;
    const primero = !gracia.tieso, n = gracia.corta(postura.P, compas, reloj.t, pez, ...linea);
    if (!n) return;
    sonido.toca('tajo'); vibra(primero ? [30, 30, 80] : 12); camara.golpe();
    rendicion.arria(); tajos++; cierre = FT.cierreDe(tajos, pulso, cierre);
    if (!primero) return;
    capa.limpia();
    if (resultado.premio === 3) { gracia.lentamente(); sonido.toca('oleLargo', 1); recortes.confeti(60); }
  }
  const ensenaGracia = (x, y, k) => { if (espejo) capa.ensenaToque(x, y, 1 - ((reloj.t * 1.4) % 1), k); else capa.ensenaCorte(x, y, reloj.t, k); };
  function golpeDeGracia({ x0, y0, ...dedo }) {
    if (pulso < guion.gracia.desde) return;
    const m = camara.aMesa(x0, y0);
    rebana(x0, y0, x0, y0, 0.02, 1, espejo ? { recto: m.x } : dedo); golpe.clava(m.x, espejo ? Math.max(m.y + 0.35, postura.P.y + 1.1) : m.y + 0.35);
  }
  function empiezaGracia() {
    toques.zanja();   // el último toque, aún pendiente, entra en la cuenta
    resultado = guardaResultado(); fase = 'gracia';
    carril.limpia(); postura.agotado(); tajos = 0; cierre = guion.gracia.hasta;
    rendicion.iza();
    capa.letrero(tr('¡Se rinde!'), tam.ancho / 2, tam.alto * 0.84, { fondo: '#d3261c', t: 54, dura: 1.8 });
  }
  function sirve() {
    fase = 'fin'; sonido.toca('remate', 0.85); recortes.confeti(90);
    const salvado = !gracia.tieso;
    if (gracia.tieso) gracia.alPlato(resultado.premio); else libera();
    if (resultado.premio < 3 && !salvado) sonido.toca('oleLargo', 1);
    const espera = setTimeout(() => pantallas.cuenta(...resultado.cuenta, almacen.datos.bar, espejo), gracia.tieso || salvado ? 4200 : 2600);
    cuenta = () => clearTimeout(espera);
  }
  function libera() {
    vuelo.limpia(); particulas.limpiaMarcas(); rendicion.suelta(); sonido.toca('oleLargo', 1);
    capa.letrero(tr('¡Libre!'), tam.ancho / 2, tam.alto * 0.2, { fondo: '#1f6fb0', t: 54, dura: 3.6 });
  }
  let cuenta = () => {};   // cancela la cuenta que esté por salir

  // ---- cada pulso nuevo
  const EN_PRACTICA = {
    palma: b => sonido.toca('palma', 0.2, b + 1),
    fuerte: b => sonido.toca('palma', 0.8, b + 1),
    lanza: () => vuelo.lanza(true),
    conseguido: () => sonido.toca('premio', 0.6),
    acaba: () => empieza(),
  };
  // en espejo la comida sale con sus marcas: suelta solo salta la guindilla, por los lados
  function saltaTapa(b) {
    const turno = guion.turno(b), reparto = FT.repartoDe(nivel.id, turno, vuelo.tapas);
    if (!espejo) vuelo.lanza(false, reparto); else if (reparto.guindilla) vuelo.lanza(false, reparto, turno % 2 ? 1 : -1);
  }
  const quienCorta = a => (practica ? { nivel: 'practica', turno: Math.floor(a.b / 4) } : { nivel: nivel.id, turno: guion.marcas.turno(a.b) });
  function pulsoDeCancion(b) {
    const modo = guion.modo(b);
    if (modo !== postura.modo) postura.ponModo(modo);
    for (const bola of guion.bolasDe(b)) carril.pon(bola, guion.marcas.esCorte(bola));
    if (guion.saltaTapa(b)) saltaTapa(b);
    if (guion.cambiaSitio(b) && !postura.haciendo) { postura.casa.x = (Math.random() - 0.5) * 3; postura.casa.y = (Math.random() - 0.5) * 1.8; }
    if (guion.confeti(b)) recortes.confeti(5, false);
    if (partida.estado.combo >= R.pillar.combo && guion.reverencia(b) && !postura.haciendo) postura.reverencia();   // la pista de que casi lo tienes
  }
  function pasaPulso(b) {
    if (jugando()) pulsoDeCancion(b);
    else if (practica) for (const que of practica.pulso(b, vuelo.enteras.length > 0)) EN_PRACTICA[que](b);
  }
  function pierdeBolas(cuantas) {
    if (!cuantas || !jugando()) return;
    partida.pierdeBola(cuantas); pintaPuntos();
    if (!postura.haciendo) vacila(false);
  }

  // ---- empezar y acabar
  function limpia() {
    redoble = FT.creaRedoble([], 0); cuenta(); rendicion.limpia(); gracia.limpia(); vuelo.limpia(); particulas.limpiaMarcas(); postura.descansa(); capa.limpia(); carril.limpia(); espejado.limpia(); recortes.limpia();
    pulso = -1; ultimoPulso = -99; practica = null;
  }
  function empieza() {
    limpia(); almacen.guarda({ visto: true }); ponCuchillo();
    partida = FT.creaPartida(R, carril, guion); fase = 'jugando'; redoble = FT.creaRedoble(guion.redobles, R.zapateado.entre);
    pantallas.juega({ practica: false }); compasDe = FT.creaCompas(R.pulso, guion.cortes); sonido.cancion(guion.sonidos(), compasDe); pintaPuntos();
  }
  function ensena() {
    limpia(); compasDe = FT.creaCompas(R.pulso); practica = FT.creaPractica(R, carril, espejo); fase = 'practica';
    pantallas.juega({ practica: true }); sonido.soloCompas();
  }
  // guarda récord y jamones nada más acabar la canción; la cuenta sale después del toque de gracia
  function guardaResultado() {
    const s = partida.estado, { records, jamones } = ganado(), clave = FT.pizarraDe(nivel.id), previo = records[clave] || 0, premio = FT.jamonesDe(s, guion.bolas, R), esNuevo = s.puntos > previo;
    const ganados = { ...jamones, [clave]: Math.max(jamones[clave] || 0, premio) }, tenia = FT.cuchillosGanados(jamones, R), nuevo = FT.cuchillosGanados(ganados, R).find(c => !tenia.includes(c));
    const barra = FT.barrasGanadas(ganados, R, ESTILOS).find(b => !FT.barrasGanadas(jamones, R, ESTILOS).includes(b));   // la recién ganada se pone sola
    const marcas = { records: { ...records, [clave]: Math.max(previo, s.puntos) }, jamones: ganados };
    almacen.guarda({ ...(barra && { [CAMPO]: barra.id }), ...(nuevo && { cuchillo: nuevo.id }), ...(espejo ? { prueba: marcas } : marcas) });
    if (!espejo) ranking.apunta(FT.tablaDe(nivel.id), s.puntos, premio);
    return { premio, cuenta: [s, Math.max(previo, s.puntos), esNuevo, premio, nuevo] };
  }

  // ---- elegir dificultad
  function ponNivel(id) { nivel = niveles.find(n => n.id === id); guion = FT.creaGuion(R, nivel, espejo); }
  async function preparaMusica() { await sonido.despierta(guion.sonidos().some(t => t.de)); }   // los trozos de más solo se bajan si hacen falta
  const misCuchillos = () => (NUCLEO.desarrollo ? FT.CUCHILLOS : FT.cuchillosGanados(ganado().jamones, R));
  function ponCuchillo() {
    const mios = misCuchillos(), c = mios.find(q => q.id === almacen.datos.cuchillo) || mios[0];
    cuchillo.pon(c.id); pantallas.cuchillo(c.nombre, mios.length);
  }
  function otroCuchillo() {
    const mios = misCuchillos(), i = mios.findIndex(q => q.id === almacen.datos.cuchillo);
    almacen.guarda({ cuchillo: mios[(i + 1) % mios.length].id }); ponCuchillo();
  }
  function eligeNivel() {
    const ganados = ganado().jamones;
    fase = 'portada'; rendicion.limpia(); gracia.limpia(); postura.descansa(); postura.ponModo('portada'); ponCuchillo();
    pantallas.niveles(niveles.map((n, i) => ({ ...n, jamones: ganados[FT.pizarraDe(n.id)] || 0, abierto: NUCLEO.desarrollo || FT.nivelAbierto(i, ganados, R), pide: i ? niveles[i - 1].nombre : '' })),
      async id => { ponNivel(id); await preparaMusica(); empieza(); });
  }

  // ---- salir al título desde la pausa o desde la cuenta
  function alTitulo() {
    sonido.calla(); limpia(); partida = FT.creaPartida(R, carril, guion); fase = 'portada'; postura.ponModo('portada'); ponCuchillo(); pantallas.portada();
  }
  const pausa = FT.creaPausa(raiz, { sonido, estado: () => ({ fase, activo: activo() }), alTitulo, entrada: () => !!entrada && entrada.abierta });
  const entrada = espejo ? FT.creaEntrada(document, { enPartida: () => activo() || pausa.pausado, para: () => pausa.pon(true), alTitulo: pausa.sal }) : null;   // con el móvil de pie (tarea 1061)
  FT.creaTumbar(raiz, { alSalir: () => { if (activo()) pausa.pon(true); } });

  // ---- cada imagen
  function pasaTiempo(dt) {
    pausa.boton(activo());
    if (fase === 'portada') { compas += dt / R.pulso; return; }
    compas = pulso = sonido.pulso(dt, almacen.datos.retraso);
    pantallas.sigue(activo() && sonido.parado);
    if (!activo() || sonido.parado) return;
    if (jugando()) pasaRedoble();
    espejado.paso();
    pierdeBolas(carril.pasa(pulso, dt));
    const b = Math.floor(pulso);
    if (b !== ultimoPulso) { ultimoPulso = b; pasaPulso(b); }
    if (espejo) cortes.lanza(pulso, quienCorta);
    toques.paso();
    if (jugando() && pulso >= guion.final) empiezaGracia();
    if (fase === 'gracia' && pulso >= cierre) sirve();
  }
  function burbujea() {
    const q = Math.floor(compas);
    if (q === ultimaBurbuja) return;
    ultimaBurbuja = q;
    if (postura.modo === 'solo' || q % (jugando() ? 4 : 2) === (jugando() ? 2 : 0)) particulas.burbujea(espina.at(0, -0.1, 0.1, aux));
  }
  function mueveEscena(dt) {
    postura.paso(dt, partida.estado.combo);
    rendicion.paso(dt, postura.P);
    if (gracia.tieso) gracia.paso(dt); else { pez.paso(dt, postura.P, compas, reloj.t); burbujea(); }
    const bola = carril.bolas.find(a => carril.viva(a) && !a.corte);
    if (fase === 'portada') cuchillo.posa(dt); else cuchillo.paso(dt, bola ? bola.b - pulso : Infinity); particulas.paso(dt, cuchillo.tajo);
    if (gracia.servido) camara.miraPlato(FT.sm(cl(gracia.servido / 0.7)));
    else if (gracia.tieso) camara.mueve(dt, gracia.foco, gracia.zoom); else camara.mueve(dt, espina.at(0.13, 0, 0, aux), postura.P.zoom, fase === 'portada');
    decorado.paso(dt); vuelo.paso(fase === 'practica' && !espejo ? dt * 0.6 : dt, espejo ? a => cortes.desde(a, pulso) : null);
    camara.pinta();
  }
  // cuántos recortes de papel asoman ya
  function cuantosRecortes() { return { portada: 5, practica: 0, jugando: cl(Math.floor((pulso / guion.final) * (recortes.total + 1)), 0, recortes.total), gracia: recortes.total, fin: recortes.total }[fase]; }
  // la manita cruza la comida justo en su pulso
  function ensenaTajo(o, k) {
    const s = cortes.desde(o.bola, pulso) + 0.284;
    if (s > 0 && s < 0.85 && !toques.hay) capa.ensenaCorte(...camara.aPantalla(o.m.position), s, k);
  }
  function pintaBarra(dt) {
    const golpes = redoble.estado.activo && { golpes: redoble.estado.golpes, queda: redoble.queda(pulso) };
    if (!espejo) return capa.pintaCarril(carril, pulso, !!practica, dt, barra(), compasDe.dura(pulso), estiloBarra(), golpes);
    capa.pintaEspejo({ carril, pulso, redoble: golpes, calor: practica ? 0 : cl(partida.estado.combo / 32) }, dt, barra(), estiloBarra());
    for (const o of vuelo.enteras) if (o.bola && carril.viva(o.bola)) {
      const s = -cortes.desde(o.bola, pulso);
      capa.aro(...camara.aPantalla(o.m.position), tam.alto * 0.13 * Math.max(0.7, o.r), s, Math.abs(s) < R.clavado);
    }
  }
  function pintaPractica() {
    const k = tam.alto / 520, tapa = vuelo.enteras[0], bola = carril.bolas.find(carril.viva);
    capa.pintaPractica(practica, barra() === 'arriba' ? 40 * tam.escala : 0);
    if (practica.estado.fin) return;
    if (espejo && practica.estado.paso) { if (tapa && tapa.bola) ensenaTajo(tapa, k); return; }
    if (practica.estado.paso) { if (tapa && !toques.hay) capa.ensenaCorte(...camara.aPantalla(tapa.m.position), reloj.t, k); return; }
    if (bola && bola.b - pulso < 3) capa.ensenaToque(...camara.aPantalla(aux.set(postura.P.x + 0.3, postura.P.y, 0.6)), bola.b - pulso, k);
  }
  function pintaCapa(dt) {
    const combo = partida.estado.combo;
    capa.borra();
    recortes.pinta(camara.hc, dt, cuantosRecortes(), compas, fase === 'gracia' || fase === 'fin' || (jugando() && guion.fiesta(pulso)) ? 1 : Math.min(1, combo / 30), fase === 'portada' ? 0 : FT.baileDe(combo, partida.estado.mejor));
    if (gracia.servido) platos.pinta(resultado.premio, gracia.servido);
    toques.estelas().forEach(capa.pintaEstela); capa.pintaGotas(dt);
    if (jugando() || (practica && (espejo || !practica.estado.paso))) pintaBarra(dt);
    for (const o of vuelo.enteras) if (o.t.pica) capa.brasa(...camara.aPantalla(o.m.position), reloj.t);
    if (practica) pintaPractica();
    if (fase === 'gracia' && !gracia.tieso && pulso > guion.gracia.desde + 1 && !toques.hay) ensenaGracia(...camara.aPantalla(aux.set(postura.P.x, postura.P.y, 0.5)), tam.alto / 520);
    capa.pintaLetreros(dt);
    if (jugando() && combo >= 20) capa.pintaSudor(...camara.aPantalla(espina.at(0.1, 0.6, 0.3, aux)), reloj.t);
  }
  function imagen(ahora) {
    requestAnimationFrame(imagen);
    const ms = ahora - antes, dt = cl(ms / 1000, 0, 0.05);   // la primera imagen puede llevar una hora anterior a la de arrancar
    antes = ahora;
    if (document.hidden) return;
    if (entrada) entrada.vigila();
    if (pausa.pausado) { camara.pinta(); return; }   // todo quieto, hasta las burbujas
    reloj.t += dt; camara.vigila(ms);
    pasaTiempo(dt); mueveEscena(dt); pintaCapa(dt);
  }

  const practicar = async () => { ponNivel(niveles[0].id); await preparaMusica(); ensena(); };
  const guia = FT.creaGuia(raiz, practicar);
  FT.creaOpciones(raiz, { almacen, sonido, campo: CAMPO, estilos: () => ESTILOS.map(e => ({ ...e, abierto: barras().includes(e), pide: (niveles.find(n => n.id === e.supera) || {}).nombre })) });
  pantallas.engancha({
    jugar: async () => { if (almacen.datos.visto) return eligeNivel(); await preparaMusica(); ensena(); },
    como: async () => (espejo ? guia.abre() : practicar()),   // en espejo, las páginas; la práctica se abre desde ellas
    repetir: practicar,
    otra: async () => { await preparaMusica(); empieza(); },
    cambiar: eligeNivel,
    // las pizarras: se abren encima de la cuenta o de las dificultades y al volver se quedan como estaban
    verResenas: () => resenas.abre(nivel.id, () => pantallas.titulo(almacen.datos.bar)),
    volver: () => pantallas.portada(),
    otroCuchillo,
    saltar: empieza,
    seguir: () => sonido.sigue(),
    retrasa(n) {
      const A = AJUSTES.retraso, retraso = cl(almacen.datos.retraso + n * A.paso, A.minimo, A.maximo);
      if (n) almacen.guarda({ retraso });
      return retraso;
    },
  });
  document.addEventListener('visibilitychange', () => { if (activo()) sonido.pausa(document.hidden || pausa.pausado); });
  return {
    arranca() { postura.ponModo('portada'); antes = performance.now(); requestAnimationFrame(imagen); },
    get enPartida() { return activo(); },
    get estado() { return { fase, pulso, partida, practica, carril, postura, vuelo, cuchillo, gracia, camara }; },   // para las pruebas en local
  };
};
