// Fans of Squish · aplicación · VICTORIA: lo que se gana al caber todos, la fiesta y a dónde se va después.
'use strict';
(() => {
  function ganaRonda(E) {
    const { r, vidas } = E.reto, premio = SQ.premioRonda(r, vidas, AJUSTES.reglas);
    E.reto.ganado += premio.pago;
    if (premio.vida) E.reto.vidas++;
    const campo = SQ.campoRecord(E.reto.huerto);
    E.guarda[campo] = Math.max(E.guarda[campo], r);
    E.reto.sig = SQ.siguienteRonda(r);
    return { pago: premio.pago, vida: premio.vida };
  }
  function ganaPuzle(E) {
    const { guarda, n, hechas, ayuda } = E, premio = SQ.premioPuzle(guarda, { n, hechas, ayuda, limpio: !E.lios && !ayuda }, AJUSTES.reglas);
    guarda.racha = premio.racha; guarda.estrellas[n] = premio.mejor;
    if (premio.corona) guarda.corona[n] = 1;
    SQ.descansoGana(E, premio);
    return premio;
  }
  // lo que se puede mandar a un amigo (sin pista, que si no el tiempo no dice nada) y, si se venía de su reto, quién ha ganado
  function marca(E) {
    if (E.reto || E.ayuda) return { mia: null, duelo: null };
    const mia = { n: E.n, s: SQ.segundos(E.crono), e: E.hechas, ...(E.n === -2 ? { dia: E.diaHoy } : {}) };
    const d = E.duelo && E.duelo.n === E.n ? E.duelo : null;
    return { mia, duelo: d && { que: SQ.duelo(mia, d), de: d.de, suyo: d.s, mio: mia.s } };
  }
  SQ.gana = () => {
    const { E } = SQ, { voz, musica, pantalla, azar } = SQ.puertos;
    E.hechas = SQ.estrellas(E.puzle, SQ.puestos());
    const premio = E.reto ? ganaRonda(E) : E.n === -2 ? SQ.ganaHoy(E) : ganaPuzle(E);
    E.guarda.monedas += premio.pago;
    SQ.dineroGana(E);
    SQ.salva();
    if (E.n === -2 && !E.reto) SQ.puertos.ranking.sube();
    E.fin = { pago: premio.pago, t: 0, sale: 0, ...marca(E) };
    SQ.muestra('fiesta');
    for (const a of E.A) { a.contento = a.mal ? 0 : 99; a.sueno = 0; }
    musica.llena(1);
    pantalla.fiesta(E, premio);
    E.papel = SQ.papelitos(E.hechas === 3 ? 70 : 30, azar);
    E.A.forEach((a, i) => setTimeout(() => voz.habla(a.k, a.mal ? 'no' : 'bien'), 160 * i));
  };
  // las estrellas salen una a una
  SQ.sigueFiesta = dt => {
    const { E } = SQ, { fin, hechas } = E;
    if (E.escena !== 'fiesta' || !fin) return;
    fin.t += dt;
    const toca = Math.min(hechas, Math.floor((fin.t - 0.1) / 0.32));
    while (fin.sale < toca) { SQ.puertos.pantalla.saleEstrella(fin.sale); SQ.puertos.escena.estrellas.sale(fin.sale); SQ.puertos.voz.campana(fin.sale); fin.sale++; }
    if (fin.t > 0.1 + hechas * 0.32) SQ.puertos.pantalla.saleEstrella(-1);
  };
  SQ.dobla = () => {
    const { fin, guarda } = SQ.E;
    if (!fin || fin.doble) return false;
    fin.doble = true; guarda.monedas += fin.pago;
    SQ.salva();
    return true;
  };
  // de la fiesta se pasa por la foto si están todos contentos, y luego al túnel
  SQ.sigue = () => {
    const { reto, hechas, n } = SQ.E;
    if (!reto && hechas === 3) SQ.puertos.pantalla.foto(); else if (reto) SQ.alTunel('ronda'); else SQ.siguiente(n);
  };
  // tras la fiesta (y la foto): primero el descanso que toque; del puzle de hoy se vuelve al inicio
  SQ.siguiente = n => SQ.trasDescansar(() => SQ.trasVender(() => (n === -2 ? SQ.puertos.descansoUi.hoy(SQ.E, SQ.alInicio) : SQ.alTunel(n + 1))));
  const COLORES = ['#ff5a4d', '#ffb41f', '#3ecf5a', '#2fb7d8', '#ff7fb0', '#fff3a8'];
  SQ.papelitos = (cuantos, azar) => Array.from({ length: cuantos }, (_, i) => ({ x: azar() * SQ.W, y: -azar() * 5, v: 2.2 + azar() * 2, f: azar() * 9, c: COLORES[i % 6], a: 0.09 + azar() * 0.08 }));
})();
