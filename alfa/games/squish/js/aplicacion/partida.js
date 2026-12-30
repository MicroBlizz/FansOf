// Fans of Squish · aplicación · PARTIDA: poner un puzle, el Reto sin fin y el turno de cada lío.
'use strict';
SQ.coloca = (l, n) => {
  const { E } = SQ, { escena, pantalla, musica } = SQ.puertos, repite = l === E.base;
  Object.assign(E, { n, ...SQ.encuadre(l), base: l, huerto: !!l.tema, pistas: repite ? E.pistas : 0, lio: null, suj: null, fin: null, tun: null, lios: 0, ayuda: false });
  Object.assign(E, { part: [], bums: [], tiros: [], humos: [], vuelos: [], papel: [], cola: [], mano: { quieto: 0, t: 0, visto: false } });
  for (const a of E.todos) a.b.ve(false);
  E.A = Object.keys(l.ks).map(k => E.todos.find(a => a.k === k));
  if (!repite) for (const a of E.A) a.gesto();   // al repetir, cada uno sigue como estaba
  E.puzle = l;
  for (const a of E.A) { a.en = l.ks[a.k]; SQ.ponGiro(a, 0); a.reset(); }
  escena.tablero(l, E.OX, E.OY);
  E.tab.oculto = false; E.tab.hueco = 0;
  for (const q of E.charcos) { q.t = 9; q.a = null; }
  SQ.montaHuerto();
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
  huerto.pide(n);   // aún no ha llegado: se abre en cuanto esté
};
SQ.abreRonda = l => { SQ.E.ronda = l; SQ.abrePuzle(l, -1); };
SQ.abreReto = () => {
  const { E } = SQ;
  E.reto = { r: 1, vidas: AJUSTES.reglas.reto.vidas, ganado: 0, antes: E.guarda.record };
  SQ.abreRonda(SQ.ronda(0, E.ronda, SQ.puertos.azar));
};
SQ.muestra = escena => { SQ.E.escena = escena; if (escena !== 'fiesta') SQ.puertos.escena.estrellas.quita(); SQ.puertos.pantalla.muestra(escena, SQ.E); };
// el huerto (tarea 1064) solo existe de momento en la alfa: fuera no hay puerto `huerto` y el juego acaba en la cocina
SQ.existe = cual => !cual || !!SQ.puertos.huerto;
// quien prueba la alfa entra en todas (SQ.puertos.todoAbierto); los demás, con sus estrellas
SQ.abierta = cual => SQ.existe(cual) && (!!SQ.puertos.todoAbierto || !SQ.faltanEstrellas(cual, SQ.E.guarda.estrellas));
SQ.seAbre = n => SQ.abierta(SQ.habitacionDe(n));
SQ.alInicio = () => {
  if (SQ.E.reto) SQ.puertos.ranking.sube();   // si se sale a medias, el récord también cuenta
  Object.assign(SQ.E, { reto: null, suj: null, vuelos: [] });   // nada a medias: soltar o aterrizar desde el inicio daría por ganado el puzle
  SQ.puertos.musica.entra('cocina');
  SQ.abreCasa();
  SQ.muestra('inicio');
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
