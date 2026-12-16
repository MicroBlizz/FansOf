// Fans Of · paquete games/puertas/paquetes/juego-1.js (construir, ADR 276): 3 archivos; la tabla de líneas va en games/puertas/paquetes/juego-1.js.lineas.json
// Puertas Giratorias · datos · INSTITUCIONES: las cinco fases, en orden, con su cartel, su norma de quién entra y su gente. Sátira sin
// bando (tarea 881): los jetas llevan traje de cualquier color al azar (PG.TRAJES) y cada color tiene sus tópicos (PG.FRASES_TRAJE), sin nombres reales, siglas ni logos, y solo se patea
// a los jetas que se cuelan; los que esperan su turno llevan siempre un papel VERDE en la mano (verde = entra, sin tener que leer).
// Se escriben en español y la pantalla los pasa por tr() al enseñarlos (el inglés está en idioma/en.js).
// Cada persona: id, jeta (si no debe entrar), bonus (patada que vale más), frase del bocadillo, objeto que lleva y pelo.
'use strict';
// los colores de traje de los jetas y de los diputados: todos por igual, para que nadie sienta que va contra los suyos
PG.TRAJES = PG.congela(['#1f5fbf', '#d8262e', '#8a3fb0', '#f07f1a', '#2a9d4b', '#17a2b8', '#6b3b1f']);
// el nombre de cada color de traje, en el mismo orden: el periódico del final cuenta a qué colores has pateado más
PG.NOMBRES_TRAJE = PG.congela(['azul', 'rojo', 'morado', 'naranja', 'verde', 'turquesa', 'marrón']);
// las frases tópicas de cada color de traje (Pepins, tarjeta del 16-12): cada bando con la misma dosis de cera, sin siglas, lemas reales
// ni nombres. La mitad de los jetas dice una de su color y la otra mitad la de su institución (PG.fraseDe).
PG.FRASES_TRAJE = PG.congela([
  ['Vengo a bajar impuestos. Los míos.', 'Esto con nosotros no pasaba.', 'Lo mío es gestión, no ideología.'],
  ['Defiendo a los trabajadores desde el consejo de administración.', 'Es un servicio público. Muy bien pagado.', 'Lo hago por el progreso. El mío.'],
  ['Yo era de la calle. Ahora soy de la planta noble.', 'Vengo a montar un consejo de administración asambleario.', 'Contra la casta, pero con dietas.'],
  ['Ni de izquierdas ni de derechas: de consejo de administración.', 'Vengo a regenerar. Mi nómina.', 'Soy de centro. Del centro de la mesa del consejo.'],
  ['Vengo a salvar la patria desde una consultora.', 'A mí nadie me regala nada. Salvo este cargo.', 'Aquí se viene a trabajar. Los demás.'],
  ['Mi apoyo vale un consejero y un aeropuerto.', 'Solo vengo a por lo de mi tierra. Y lo mío.', 'Lo mío es innegociable. Salvo por un sillón.'],
  ['Soy independiente: del partido que más pague.', 'Me cambié de traje ayer. No preguntes.', 'Yo no soy de nadie. Por ahora.'],
]);
// lo que dice un visitante al acercarse: los jetas pares, la frase tópica de su color; los demás, la de su institución (sin azar: sale del id)
PG.fraseDe = (v, persona) => {
  if (!persona.jeta || v.id % 2) return persona.frase;
  const frases = PG.FRASES_TRAJE[v.color % PG.FRASES_TRAJE.length];
  return frases[Math.floor(v.id / 2) % frases.length];
};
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
      { id: 'leyluz', jeta: true, frase: 'Hice la ley de la luz. Ahora vengo a cobrarla.', objeto: 'bombilla', pelo: 'calvo' },
      { id: 'agenda', jeta: true, frase: 'Traigo la agenda de teléfonos del ministerio.', objeto: 'carpeta', pelo: 'raya' },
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
      { id: 'consultor', jeta: true, frase: 'Ayer me cesaron. Hoy vuelvo de consultor externo.', objeto: 'maletin', pelo: 'raya' },
      { id: 'firmon', jeta: true, frase: 'Traigo un contrato firmado por mí mismo. Dos veces.', objeto: 'carta', pelo: 'tupe' },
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
      { id: 'aseguradora', jeta: true, frase: 'Vengo de la aseguradora a ver cómo va lo público.', objeto: 'carpeta', pelo: 'calvo' },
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
      { id: 'adedo', jeta: true, frase: 'Nunca he hecho cola: a mí me colocan a dedo.', objeto: 'nada', pelo: 'tupe' },
      { id: 'sillon', jeta: true, frase: 'Busco mi segundo sillón de asesor.', objeto: 'caja', pelo: 'mono' },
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
      { id: 'expresidente', jeta: true, frase: '¡Soy expresidente! Traigo mi propio enchufe.', objeto: 'enchufe', pelo: 'calvo' },
      { id: 'general', jeta: true, frase: 'Vengo del Estado Mayor a vender aviones.', objeto: 'avion', pelo: 'corto' },
      { id: 'reciclado', jeta: true, frase: 'Soy nuevo. No me reconoces con este traje.', objeto: 'chaqueta', pelo: 'gorra' },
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
// la frase del periódico sobre los colores pateados (PG.masPateados); {colores} son los nombres de PG.NOMBRES_TRAJE, ya traducidos
PG.FRASES_COLORES = PG.congela({
  nadie: 'Hoy no has pateado a nadie. Sospechoso.',
  uno: 'Tu traje favorito para patear: el {colores}.',
  empate: 'Empate a patadas entre el {colores}.',
  todos: 'Has pateado a todos los colores por igual. Ejemplar.',
});
// la frase del periódico a partir de las patadas por color (stats.colores), ya traducida
PG.fraseColores = colores => {
  const r = PG.masPateados(colores);
  return tr(PG.FRASES_COLORES[r.tipo], { colores: r.colores.map(i => tr(PG.NOMBRES_TRAJE[i])).join(tr(' y el ')) });
};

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
    stats: { entran: 0, rebotan: 0, patadas: 0, derribados: 0, colados: 0, fallos: 0, colores: Array(R.colores).fill(0) }, mejorPatada: null,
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
    const v = { id: s.siguienteId++, tipo: p.id, jeta: p.jeta, bonus: !!p.bonus, z: 0, t: 0, estado: 'anda', carril: azar() * 2 - 1, color: Math.floor(azar() * R.colores), piel: Math.floor(azar() * 5) };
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
  // el que acaba de cruzar la puerta y aún está a tiro: «¡me he equivocado!», la patada lo saca (Pepins, 16-12)
  const recienEntrado = () => s.visitantes.filter(x => (x.estado === 'cuela' || x.estado === 'entra') && x.t < R.rescate).sort((a, b) => a.t - b.t)[0] || null;
  function rescata(v) {
    if (!v.jeta) { falla(R.prestigio.noPatada); return [{ tipo: 'noPatada', id: v.id }]; }
    s.stats.colados -= 1; cambiaPrestigio(-R.prestigio.cuela);   // el jeta ya no se ha colado: se devuelve lo que costó
    v.z = 1;
    return golpea(v, [], true);
  }
  function patada() {
    const dentro = recienEntrado();
    if (dentro) return rescata(dentro);
    const v = porDelante().find(x => x.z >= R.zPatada);
    if (!v) return [{ tipo: 'vacio', accion: 'patada' }];
    if (!v.jeta) { falla(R.prestigio.noPatada); return [{ tipo: 'noPatada', id: v.id }]; }   // a la gente que espera no se la patea
    const caen = activos().filter(x => x.jeta && x !== v && x.z < v.z && x.z >= v.z - R.bolos);
    return golpea(v, caen, false);
  }
  // el pateado sale volando y los de detrás caen: puntos, colores y la mejor patada
  function golpea(v, caen, rescate) {
    resuelve(v, 'vuela');
    for (const x of caen) resuelve(x, 'cae');
    s.stats.patadas += 1; s.stats.derribados += caen.length;
    for (const x of [v, ...caen]) s.stats.colores[x.color] += 1;   // a qué colores de traje ha pateado (el periódico lo cuenta)
    const puntos = acierta((v.bonus ? R.puntos.patadaBonus : R.puntos.patada) + R.puntos.derribado * caen.length, R.prestigio.patada);
    const mejor = !s.mejorPatada || puntos > s.mejorPatada.puntos;
    if (mejor) s.mejorPatada = { puntos, derribados: caen.length, tipo: v.tipo, fase: s.faseIdx };
    return [{ tipo: 'patada', id: v.id, puntos, derribados: caen.map(x => x.id), bonus: v.bonus, mejor, rescate }];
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
// a qué colores de traje ha pateado más el portero (stats.colores): { tipo: 'nadie' | 'uno' | 'empate' | 'todos', colores: [índices] }.
// Lo cuenta el periódico del final, sin decir nunca de qué partido es cada color.
PG.masPateados = colores => {
  const max = Math.max(0, ...colores);
  if (max === 0) return { tipo: 'nadie', colores: [] };
  const top = colores.flatMap((n, i) => (n === max ? [i] : []));
  if (top.length === colores.length) return { tipo: 'todos', colores: top };
  return { tipo: top.length === 1 ? 'uno' : 'empate', colores: top };
};
