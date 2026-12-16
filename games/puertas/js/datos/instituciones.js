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
