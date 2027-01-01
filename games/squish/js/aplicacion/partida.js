// Fans of Squish · aplicación · PARTIDA: poner un puzle, el Reto sin fin y el turno de cada lío.
'use strict';
// la pantalla ha cambiado de alto con un puzle abierto: los que esperan y el topo se recolocan; los puestos no se mueven. Se mira en cada
// cuadro: con un animal cogido o en otra pantalla, espera a que se suelte o se vuelva
SQ.reencuadra = () => {
  const { E } = SQ;
  if (E.alto === E.encuadrado || E.escena !== 'juego' || E.suj) return;
  E.encuadrado = E.alto;
  E.suelo = SQ.encuadre(E.base, E.alto).suelo;
  const espera = SQ.esperaDe(E.base, E.alto);
  E.talla = espera.talla;
  for (const a of E.A) { a.en = espera.donde[a.k]; if (!a.puesto) { [a.x, a.y] = a.en; a.talla = E.talla; } }
  if (!E.topo) return;
  E.topo.casa = SQ.rincon(E);
  if (E.topo.donde === 'null') [E.topo.x, E.topo.y] = E.topo.casa;
};
SQ.coloca = (l, n) => {
  const { E } = SQ, { escena, pantalla, musica } = SQ.puertos, repite = l === E.base;
  const sigue = repite && E.escena === 'juego';   // «Repetir» a medias no pone el cronómetro a cero
  E.alto = E.encuadrado = SQ.altoPara(l, E.cabe);
  Object.assign(E, { n, ...SQ.encuadre(l, E.alto), base: l, huerto: !!l.tema, pistas: repite ? E.pistas : 0, lio: null, suj: null, fin: null, tun: null, lios: 0, ayuda: false, crono: sigue ? E.crono : 0 });
  Object.assign(E, { part: [], bums: [], tiros: [], humos: [], vuelos: [], papel: [], cola: [], mano: { quieto: 0, t: 0, visto: false } });
  for (const a of E.todos) a.b.ve(false);
  E.A = Object.keys(l.ks).map(k => E.todos.find(a => a.k === k));
  if (!repite) for (const a of E.A) a.gesto();   // al repetir, cada uno sigue como estaba
  E.puzle = l;
  if (SQ.puertos.album && SQ.albumApunta(E.guarda.album, l)) SQ.salva();
  const espera = SQ.esperaDe(l, E.alto);
  E.talla = espera.talla;
  for (const a of E.A) { a.en = espera.donde[a.k]; SQ.ponGiro(a, 0); a.reset(); a.talla = E.talla; }
  escena.tablero(l, E.OX, E.OY);
  E.tab.oculto = false; E.tab.hueco = 0;
  for (const q of E.charcos) { q.t = 9; q.a = null; }
  SQ.montaHuerto();
  SQ.seAcabaLaSiesta();
  pantalla.cartel(E);
  musica.entra(E.huerto ? 'huerto' : 'cocina'); musica.llena(0);
};
// los animales caen del techo, uno detrás de otro
SQ.abrePuzle = (l, n) => {
  const { E } = SQ;
  SQ.coloca(l, n);
  SQ.muestra('juego');
  E.entrada = 0.55 + E.A.length * 0.13; E.tab.s = 0.001; E.tab.t = 0;
  E.A.forEach((a, j) => { a.b.ve(false); a.cae = -0.18 - j * 0.13; });
};
SQ.abre = n => {
  const l = SQ.PUZLES[n], { huerto } = SQ.puertos;
  if (!l.tema || huerto.listo) { SQ.abrePuzle(l, n); return; }
  if (SQ.E.escena !== 'inicio') SQ.alInicio();
  huerto.pide(() => SQ.abre(n));   // aún no ha llegado: se abre en cuanto esté
};
SQ.abreRonda = l => {
  const { E } = SQ;
  if (E.reto.huerto) E.reto.jugados.push(l); else E.ronda = l;   // el último de la cocina, para no repetir animales
  SQ.abrePuzle(l, -1);
};
// un Reto por habitación, cada uno con su récord
SQ.abreReto = (huerto = false) => {
  const { E } = SQ, puerto = SQ.puertos.huerto;
  if (huerto && !puerto.listo) { puerto.pide(() => SQ.abreReto(true)); return; }
  E.duelo = null;
  E.reto = { r: 1, vidas: AJUSTES.reglas.reto.vidas, ganado: 0, huerto, jugados: [], antes: E.guarda[SQ.campoRecord(huerto)] };
  SQ.abreRonda(SQ.siguienteRonda(0));
};
SQ.campoRecord = huerto => (huerto ? 'recordHuerto' : 'record');
SQ.siguienteRonda = i => {
  const { E } = SQ, { azar } = SQ.puertos;
  return E.reto.huerto ? SQ.rondaHuerto(i, E.reto.jugados, azar) : SQ.ronda(i, i ? E.puzle : E.ronda, azar);
};
// el reto de un amigo: el mismo puzle, y al ganar se compara
SQ.abreDuelo = duelo => {
  const { E } = SQ;
  E.reto = null; E.duelo = duelo;
  if (duelo.n === -2) SQ.abreHoy(); else SQ.abre(duelo.n);
};
SQ.muestra = escena => { SQ.E.escena = escena; if (escena !== 'fiesta') SQ.puertos.escena.estrellas.quita(); SQ.puertos.pantalla.muestra(escena, SQ.E); };
// sin puerto `huerto` (no llega a montarse) el juego acaba en la cocina
SQ.existe = cual => !cual || !!SQ.puertos.huerto;
// quien prueba la alfa entra en todas las habitaciones (SQ.puertos.todoAbierto); los demás, con sus estrellas
SQ.abierta = cual => SQ.existe(cual) && (!!SQ.puertos.todoAbierto || !SQ.faltanEstrellas(cual, SQ.E.guarda.estrellas));
SQ.seAbre = n => SQ.abierta(SQ.habitacionDe(n));
SQ.alInicio = () => {
  SQ.guardaReloj();
  if (SQ.E.reto) SQ.puertos.ranking.sube();   // si se sale a medias, el récord también cuenta
  Object.assign(SQ.E, { reto: null, duelo: null, suj: null, vuelos: [], pendiente: [] });   // nada a medias: soltar o aterrizar desde el inicio daría por ganado el puzle
  SQ.puertos.musica.entra('cocina');
  SQ.abreCasa();
  SQ.muestra('inicio');
  SQ.despierta();
  SQ.dineroEnCasa();
};
SQ.acabaReto = () => {
  const { E } = SQ, { voz, musica, pantalla, ranking } = SQ.puertos, hechas = E.reto.r - 1, final = SQ.finalReto(hechas, E.reto.antes);
  SQ.muestra('fin');
  pantalla.final(hechas, final, E.reto.ganado);
  musica.llena(0);
  if (final.tipo === 'record') voz.campana(3);
  ranking.sube();
};
// ---- el lío que toca
SQ.empiezaLio = a => {
  const { E } = SQ, especie = SQ.especie(a.k);
  E.lios++;
  if (E.reto) { E.reto.vidas--; SQ.puertos.pantalla.vidas(E.reto.vidas); }
  for (const b of E.A) if (SQ.especie(b.k) === especie) b.liado = true;
  if (!E.guarda.sabe[especie]) { E.guarda.sabe[especie] = 1; SQ.salva(); }
  E.lio = { l: SQ.lioDe(a)(a), t: 0, a, espera: 0.25 };
};
SQ.sigueLio = dt => {
  const { E } = SQ, { lio } = E;
  if (!lio) return;
  if (lio.espera > 0) { lio.espera -= dt; if (lio.espera <= 0) lio.l.empieza(); return; }
  lio.t += dt;
  if (lio.t < lio.l.dur) { lio.l.paso(lio.t); return; }
  lio.l.paso(lio.l.dur - 0.001);
  for (const a of E.A) a.limpio();
  lio.l.acaba();
  E.lio = null; E.mano.quieto = 0;
  if (E.reto && E.reto.vidas <= 0) SQ.acabaReto(); else SQ.revisa();
};
