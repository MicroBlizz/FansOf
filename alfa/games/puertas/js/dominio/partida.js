// Puertas Giratorias · dominio · PARTIDA: la cola que llega a la puerta, las tres acciones del portero (abrir, bloquear y patada con
// efecto bolos), los puntos con su combo, el prestigio y el paso por las cinco instituciones. Pura: sin reloj (recibe dt), sin pantalla
// y con el azar que le pasan. Cada llamada devuelve la lista de lo que ha pasado (eventos con nombre) para que la pantalla lo pinte y
// suene. Estados de un visitante: anda, espera (en la puerta), y ya resuelto: entra, cuela, rebota, portazo, cansado, vuela o cae.
// Contrato: docs/guia/juegos/puertas/README.md.
'use strict';
PG.creaPartida = ({ reglas, instituciones, azar }) => {
  const R = reglas;
  const s = {
    faseIdx: 0, tiempo: 0, tiempoFase: 0, puntos: 0, combo: 0, mejorCombo: 0, prestigio: R.prestigio.inicial,
    terminada: false, motivo: null, visitantes: [], proxima: R.aviso, siguienteId: 1,
    stats: { entran: 0, rebotan: 0, patadas: 0, derribados: 0, colados: 0, fallos: 0 }, mejorPatada: null,
  };
  const fase = () => instituciones[s.faseIdx];
  const activos = () => s.visitantes.filter(v => v.estado === 'anda' || v.estado === 'espera');
  const porDelante = () => activos().sort((a, b) => b.z - a.z);
  const multiplo = () => Math.min(1 + Math.floor(s.combo / R.comboPorMultiplo), R.multiploMax);
  const velocidad = () => R.velocidad * (1 + R.velocidadSube * s.faseIdx);
  const paciencia = () => Math.max(1, R.paciencia - R.pacienciaBaja * s.faseIdx);

  function cambiaPrestigio(d) {
    s.prestigio = PG.limita(s.prestigio + d, 0, R.prestigio.maximo);
    if (s.prestigio <= 0) termina('despedido');
  }
  function termina(motivo) {
    if (s.terminada) return;
    s.terminada = true; s.motivo = motivo;
  }
  function acierta(puntos, prestigio) {
    const ganados = puntos * multiplo();
    s.puntos += ganados; s.combo += 1; s.mejorCombo = Math.max(s.mejorCombo, s.combo);
    cambiaPrestigio(prestigio);
    return ganados;
  }
  function falla(prestigio) {
    s.combo = 0; s.stats.fallos += 1;
    cambiaPrestigio(prestigio);
  }
  function resuelve(v, estado) { v.estado = estado; v.t = 0; }

  // ---- la cola
  function nuevo() {
    const gente = fase().gente, jeta = azar() < R.jetas;
    const lista = gente.filter(p => p.jeta === jeta);
    const p = lista[Math.floor(azar() * lista.length)];
    const v = { id: s.siguienteId++, tipo: p.id, jeta: p.jeta, bonus: !!p.bonus, z: 0, t: 0, estado: 'anda', carril: azar() * 2 - 1, color: Math.floor(azar() * 7), piel: Math.floor(azar() * 5) };
    s.visitantes.push(v);
    return { tipo: 'aparece', id: v.id };
  }
  function llega(dt) {
    s.proxima -= dt;
    if (s.proxima > 0) return [];
    s.proxima = Math.max(0.6, R.intervalo - R.intervaloBaja * s.faseIdx) * (0.7 + 0.6 * azar());
    return [nuevo()];
  }
  function avanza(dt) {
    const eventos = [];
    let delante = null;
    for (const v of porDelante()) {
      const tope = delante ? delante.z - R.hueco : 1;
      if (v.estado === 'anda') {
        v.z = Math.min(v.z + velocidad() * dt, Math.max(v.z, tope));
        if (v.z >= 1) resuelve(v, 'espera');
      } else if ((v.t += dt) >= paciencia()) eventos.push(seImpacienta(v));
      delante = v;
    }
    return eventos;
  }
  function seImpacienta(v) {
    if (v.jeta) return cuela(v);
    resuelve(v, 'cansado'); falla(R.prestigio.cansado);
    return { tipo: 'cansado', id: v.id };
  }
  function cuela(v) {
    resuelve(v, 'cuela'); s.stats.colados += 1; falla(R.prestigio.cuela);
    return { tipo: 'cuela', id: v.id };
  }
  function envejece(dt) {
    for (const v of s.visitantes) if (v.estado !== 'anda' && v.estado !== 'espera') v.t += dt;
    s.visitantes = s.visitantes.filter(v => v.estado === 'anda' || v.estado === 'espera' || v.t < R.vidaAnimacion);
  }

  // ---- las instituciones
  function cambiaFase() {
    if (s.tiempoFase < R.duracionFase) return [];
    if (s.faseIdx + 1 >= instituciones.length) { termina('legislatura'); return [{ tipo: 'fin', motivo: 'legislatura' }]; }
    s.faseIdx += 1; s.tiempoFase = 0; s.proxima = R.aviso;
    for (const v of activos()) resuelve(v, 'fuera');   // la cola de la institución anterior se va
    return [{ tipo: 'fase', fase: s.faseIdx }];
  }

  // ---- lo que hace el portero
  const enLaPuerta = () => porDelante().find(v => v.z >= R.zDecision) || null;
  function abrir() {
    const v = enLaPuerta();
    if (!v) return [{ tipo: 'vacio', accion: 'abrir' }];
    if (v.jeta) return [cuela(v)];
    resuelve(v, 'entra'); s.stats.entran += 1;
    return [{ tipo: 'entra', id: v.id, puntos: acierta(R.puntos.entra, R.prestigio.entra) }];
  }
  function bloquear() {
    const v = enLaPuerta();
    if (!v) return [{ tipo: 'vacio', accion: 'bloquear' }];
    if (!v.jeta) { resuelve(v, 'portazo'); falla(R.prestigio.portazo); return [{ tipo: 'portazo', id: v.id }]; }
    resuelve(v, 'rebota'); s.stats.rebotan += 1;
    return [{ tipo: 'rebota', id: v.id, puntos: acierta(R.puntos.rebota, R.prestigio.rebota) }];
  }
  function patada() {
    const v = porDelante().find(x => x.z >= R.zPatada);
    if (!v) return [{ tipo: 'vacio', accion: 'patada' }];
    if (!v.jeta) { falla(R.prestigio.noPatada); return [{ tipo: 'noPatada', id: v.id }]; }   // a la gente que espera no se la patea
    const caen = activos().filter(x => x.jeta && x !== v && x.z < v.z && x.z >= v.z - R.bolos);
    resuelve(v, 'vuela');
    for (const x of caen) resuelve(x, 'cae');
    s.stats.patadas += 1; s.stats.derribados += caen.length;
    const puntos = acierta((v.bonus ? R.puntos.patadaBonus : R.puntos.patada) + R.puntos.derribado * caen.length, R.prestigio.patada);
    const mejor = !s.mejorPatada || puntos > s.mejorPatada.puntos;
    if (mejor) s.mejorPatada = { puntos, derribados: caen.length, tipo: v.tipo, fase: s.faseIdx };
    return [{ tipo: 'patada', id: v.id, puntos, derribados: caen.map(x => x.id), bonus: v.bonus, mejor }];
  }
  const ACCIONES = { abrir, bloquear, patada };

  return {
    get estado() { return s; },
    get fase() { return fase(); },
    get multiplo() { return multiplo(); },
    paso(dt) {
      if (s.terminada) return [];
      s.tiempo += dt; s.tiempoFase += dt;
      const eventos = cambiaFase();
      if (s.terminada) return eventos;
      envejece(dt);
      eventos.push(...llega(dt), ...avanza(dt));
      if (s.terminada) eventos.push({ tipo: 'fin', motivo: s.motivo });
      return eventos;
    },
    accion(nombre) {
      if (s.terminada || !ACCIONES[nombre]) return [];
      const eventos = ACCIONES[nombre]();
      if (s.terminada) eventos.push({ tipo: 'fin', motivo: s.motivo });
      return eventos;
    },
  };
};
