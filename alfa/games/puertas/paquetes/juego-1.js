// Fans Of · paquete games/puertas/paquetes/juego-1.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/puertas/paquetes/juego-1.js.lineas.json
// Puertas Giratorias · datos · INSTITUCIONES: las cinco fases, en orden, con su cartel, su norma de quién entra y su gente. Sátira sin
// bando (tarea 881): los jetas llevan traje de cualquier color al azar (PG.TRAJES), sin nombres reales, siglas ni logos, y solo se patea
// a los jetas que se cuelan; los que esperan su turno llevan siempre un papel VERDE en la mano (verde = entra, sin tener que leer).
// Se escriben en español y la pantalla los pasa por tr() al enseñarlos (el inglés está en idioma/en.js).
// Cada persona: id, jeta (si no debe entrar), bonus (patada que vale más), frase del bocadillo, objeto que lleva y pelo.
'use strict';
// los colores de traje de los jetas y de los diputados: todos por igual, para que nadie sienta que va contra los suyos
PG.TRAJES = PG.congela(['#1f5fbf', '#d8262e', '#8a3fb0', '#f07f1a', '#2a9d4b', '#17a2b8', '#6b3b1f']);
// la ropa de la gente normal: jerséis y chaquetas de calle
PG.ROPA = PG.congela(['#c9a227', '#4f7c3a', '#b5563a', '#3d6e9c', '#a0466a', '#d98c2b']);
PG.PIELES = PG.congela(['#f2c9a0', '#e0ac7e', '#c68a5c', '#8d5a3b', '#f5d6b8']);

PG.INSTITUCIONES = PG.congela([
  {
    id: 'banco', nombre: 'BANCO IBÉRICO', sub: 'Consejo de administración', colores: { pared: '#2b3f66', suelo: '#c9b37a', cielo: '#f4a259', acento: '#ffd23f' },
    norma: 'Solo entran clientes con número de turno', lema: 'Gobierno en funciones: los que se van buscan sillón.',
    gente: [
      { id: 'cliente', jeta: false, frase: '¡Tengo el número 47!', objeto: 'turno', pelo: 'corto' },
      { id: 'exministro', jeta: true, bonus: true, frase: '¡Vengo a por mi sillón de consejero!', objeto: 'caja', pelo: 'calvo' },
      { id: 'transfuga', jeta: true, frase: '¡Desde hoy soy de los vuestros!', objeto: 'chaqueta', pelo: 'tupe' },
      { id: 'cunado', jeta: true, frase: 'Me ha dicho mi cuñado que pase.', objeto: 'sobre', pelo: 'raya' },
    ],
  },
  {
    id: 'ayuntamiento', nombre: 'AYUNTAMIENTO', sub: 'Ventanilla y pleno', colores: { pared: '#6b2d2d', suelo: '#d9c7a3', cielo: '#8fd3f4', acento: '#ffcf56' },
    norma: 'Solo entran vecinos con cita', lema: 'Licencias eternas y asesores a dedo.',
    gente: [
      { id: 'vecina', jeta: false, frase: 'Vengo a por mi licencia, con cita.', objeto: 'turno', pelo: 'mono' },
      { id: 'asesor', jeta: true, bonus: true, frase: '¡Soy el sobrino del alcalde!', objeto: 'cafe', pelo: 'tupe' },
      { id: 'contratista', jeta: true, frase: 'Traigo un sobrecito para agilizar.', objeto: 'maletin', pelo: 'calvo' },
      { id: 'candidato', jeta: true, frase: '¡Vótame, que reparto globos!', objeto: 'globos', pelo: 'raya' },
    ],
  },
  {
    id: 'hospital', nombre: 'HOSPITAL GENERAL', sub: 'Urgencias', colores: { pared: '#2f6f73', suelo: '#e6eef0', cielo: '#b8e0d2', acento: '#ffffff' },
    norma: 'Solo entran pacientes con volante', lema: 'Lista de espera: once meses. La foto: cinco minutos.',
    gente: [
      { id: 'paciente', jeta: false, frase: 'Tengo volante para el especialista.', objeto: 'turno', pelo: 'corto' },
      { id: 'fotos', jeta: true, bonus: true, frase: '¡Solo vengo a hacerme la foto!', objeto: 'camara', pelo: 'tupe' },
      { id: 'listillo', jeta: true, frase: 'Lo mío es solo preguntar un segundo.', objeto: 'nada', pelo: 'gorra' },
      { id: 'visitador', jeta: true, frase: 'Traigo muestras para el jefe.', objeto: 'maletin', pelo: 'raya' },
    ],
  },
  {
    id: 'empleo', nombre: 'OFICINA DE EMPLEO', sub: 'Cita previa y sellado', colores: { pared: '#4a5a2a', suelo: '#d6cfb4', cielo: '#c7d38a', acento: '#ff8a1f' },
    norma: 'Solo entran los que tienen cita previa', lema: 'Cita previa en tres meses. Enchufe en tres minutos.',
    gente: [
      { id: 'parado', jeta: false, frase: 'Aquí está mi cita previa.', objeto: 'turno', pelo: 'gorra' },
      { id: 'enchufado', jeta: true, bonus: true, frase: 'Vengo recomendado por el ministerio.', objeto: 'carta', pelo: 'tupe' },
      { id: 'excargo', jeta: true, frase: '¡Vengo a cobrar la cesantía!', objeto: 'caja', pelo: 'calvo' },
      { id: 'tertuliano', jeta: true, frase: 'Yo de esto sé más que nadie.', objeto: 'microfono', pelo: 'raya' },
    ],
  },
  {
    id: 'congreso', nombre: 'EL CONGRESO', sub: 'Noche de pactos', colores: { pared: '#7a1f2b', suelo: '#e2d2a8', cielo: '#2b2f5a', acento: '#ffd23f' },
    norma: 'Solo entran diputados con su acta', lema: 'Votación al límite: cada escaño cuenta.',
    gente: [
      { id: 'diputado', jeta: false, traje: true, frase: 'Traigo mi acta: vengo a votar.', objeto: 'turno', pelo: 'raya' },
      { id: 'lobista', jeta: true, bonus: true, frase: 'Traigo las enmiendas ya escritas.', objeto: 'maletin', pelo: 'calvo' },
      { id: 'negociador', jeta: true, frase: 'Mi apoyo tiene noventa y tres condiciones.', objeto: 'carpeta', pelo: 'tupe' },
      { id: 'influencer', jeta: true, frase: '¡Directo desde el hemiciclo, suscribíos!', objeto: 'movil', pelo: 'mono' },
    ],
  },
]);

;
// Puertas Giratorias · datos · TEXTOS: los rangos del portero según los puntos y los titulares del periódico del final (El Boletín del
// Portero). Se escriben en español y la pantalla los pasa por tr() al enseñarlos (el inglés está en idioma/en.js).
'use strict';
PG.RANGOS = PG.congela([
  { desde: 0, nombre: 'Becario de la puerta' },
  { desde: 4000, nombre: 'Portero de discoteca' },
  { desde: 10000, nombre: 'Jefe de seguridad' },
  { desde: 20000, nombre: 'Guardián de la democracia' },
]);
PG.rangoDe = puntos => PG.RANGOS.filter(r => puntos >= r.desde).at(-1);
PG.TITULARES = PG.congela({
  despedido: 'DESPEDIDO: el portero deja pasar a todos los jetas',
  legislatura: 'FIN DE LA LEGISLATURA: el portero aguanta hasta el final',
});

;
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
