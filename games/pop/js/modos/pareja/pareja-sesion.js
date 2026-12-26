// Fans of Pop · JUGAR EN PAREJA, la sesión (tarea 967): la sala de 2 (salas de core, juego «pop-pareja»), el envío de cada toque con entrega
// segura (core/js/sistema/salas-entrega.js), el turno de 20 s y la ausencia. No pinta nada: avisa por los ganchos que le pasan. El reloj y la
// red llegan de fuera, así la prueba juega con dos móviles a la vez (tests/pop/integracion/pareja-dos-clientes.test.mjs). Reglas: pareja-reglas.js.
'use strict';
const PP_PAREJA_SESION = (() => {
  // o: red (SALAS.red), entrega (SALAS_ENTREGA), R (PP_PAREJA_R), reloj { ahora, cada, para }, tablero() (lo pone quien invita),
  // valeTablero(t), alEmpezar(tablero, pareja), alTocar(i, mio) → { hecho, sinToques }, alPasar(mio), alFrase(k), alFin(fin), alError(e)
  function crea(o) {
    const { R, reloj } = o;
    let canal = null, sala = null, estado = null, yo = null, otro = null, cerrada = false, limite = 0, senal = 0, latido = 0;
    const ahora = () => reloj.ahora();
    const nuevoTurno = () => { limite = ahora() + R.TURNO * 1000; };
    function acaba(siguiente) {
      estado = siguiente;
      if (estado.fin) o.alFin(estado.fin); else nuevoTurno();
    }
    const rompe = () => { if (estado && !estado.fin) acaba(R.rota(estado)); };
    function juega(i, mio) {
      const r = o.alTocar(i, mio);
      if (r) acaba(R.trasToque(estado, mio ? otro : yo, r));
      return !!r;
    }
    function pasa(mio) { o.alPasar(mio); acaba(R.pasa(estado, mio ? otro : yo)); }
    const llega = {
      toque: m => { if (R.vale(estado, otro, m.n)) juega(m.i, false); },
      pasa: m => { if (R.vale(estado, otro, m.n)) pasa(false); },
      frase: m => { if (Number.isInteger(m.k) && R.FRASES[m.k]) o.alFrase(m.k); },
      adios: () => rompe(),
      latido: () => {},
    };
    function mensaje(m) {
      if (cerrada || !estado || !m || !Object.hasOwn(llega, m.t)) return;
      senal = ahora();
      llega[m.t](m);
    }
    function empieza(s) {
      const mio = s.jugadores.find(j => j.yo), suyo = s.jugadores.find(j => !j.yo);
      if (!mio || !suyo) return;
      if (!o.valeTablero(s.datos.tablero)) { cerrada = true; o.alError(new Error('tablero_no_valido')); return; }
      yo = mio.orden; otro = suyo.orden; estado = R.empieza(s.datos.empieza);
      senal = latido = ahora(); nuevoTurno();
      canal = o.entrega.canal(o.red, mensaje, null, { reloj });
      o.alEmpezar(s.datos.tablero, suyo.nombre);
    }
    function reparte(s) {
      const mio = s.jugadores.find(j => j.yo);
      o.red.poner({ tablero: o.tablero(), empieza: mio.orden }, true).catch(e => { if (!cerrada) o.alError(e); });
    }
    let repartido = false;
    function cambia(s) {
      if (cerrada || !s) return;
      sala = s;
      if (s.estado === 'espera' && s.anfitrion && !repartido && s.jugadores.filter(j => j.vivo).length >= 2) { repartido = true; reparte(s); }
      if (s.estado !== 'jugando' || !s.datos || !s.datos.tablero) return;
      if (!estado) empieza(s);
      else if (!s.jugadores.some(j => !j.yo)) rompe();   // ha salido de la sala a propósito
    }
    // si el último toque aún no ha llegado, se sigue reenviando un rato antes de salir: si no, la otra persona vería «se ha ido»
    function despide() {
      const sale = () => { if (canal) canal.cerrar(); o.red.salir(); };
      if (!canal || !canal.pendientes()) { sale(); return; }
      const tope = ahora() + 10000;
      const id = reloj.cada(() => { if (canal.pendientes() && ahora() < tope) return; reloj.para(id); sale(); }, 500);
    }
    return {
      crear() { o.red.seguir(cambia); return o.red.crear(2, {}).then(s => { if (cerrada) o.red.salir(); return s.codigo; }); },
      unirse(codigo) { o.red.seguir(cambia); return o.red.unirse(codigo, {}).then(() => { if (cerrada) o.red.salir(); }); },
      toca(i) {
        if (cerrada || !estado || !R.esSuTurno(estado, yo)) return false;
        const n = estado.n;
        if (!juega(i, true)) return false;
        canal.enviarSeguro({ t: 'toque', n, i });
        return true;
      },
      frase(k) { if (canal && !cerrada && R.FRASES[k]) canal.enviar({ t: 'frase', k }); },
      // se llama un par de veces por segundo; `espera`: mientras Lola habla, tu turno no corre
      tic(espera = false) {
        if (cerrada || !estado || estado.fin) return;
        const t = ahora();
        if (t - latido >= R.LATIDO * 1000) { latido = t; canal.enviar({ t: 'latido' }); }
        if (t - senal >= R.SILENCIO * 1000) { rompe(); return; }
        if (!R.esSuTurno(estado, yo)) return;
        if (espera) nuevoTurno();
        else if (t >= limite) { canal.enviarSeguro({ t: 'pasa', n: estado.n }); pasa(true); }
      },
      vista: () => ({ sala, estado, miTurno: !!estado && R.esSuTurno(estado, yo), quedan: R.quedan(limite, ahora()) }),
      cierra() {
        if (cerrada) return;
        cerrada = true;
        if (canal && estado && !estado.fin) canal.enviar({ t: 'adios' });
        despide();
      },
    };
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_PAREJA_SESION;
