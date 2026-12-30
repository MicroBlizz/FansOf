// Fans of Pop · utilidades del panel DEV (31-10-2026, Daniel: «dinero ficticio para comprar las cosas del juego y probar los packs»).
// El panel DEV de core (core/js/sistema/desarrollo.js) solo existe en la alfa y en localhost, nunca en la web publicada: lo que se
// toca aquí es solo para probar. Incluye las COMPRAS DE PRUEBA: con ellas encendidas, los packs con euros (ofertas, perlas, hucha y
// pase) se dan sin cobrar nada (el interruptor SAVE.devCompras; lo leen ppCompraDePrueba, en js/comun/partida/entorno.js, la tienda y las ofertas).
// Las PERLAS de los botones «+100» y «+1000» (tarea #120, ADR 146): con cuenta de probador (rol alfa) y el monedero de Pop abierto las suma
// el servidor (PP_SRV.regala → PROBADOR.regalo) y son de verdad, las mismas que da el bloque «Probador» de core; sin cuenta, sin rol, sin
// monedero son de prueba, solo de este navegador. Si el servidor falla, se avisa y no se suma nada.
'use strict';
// Los botones van en grupos (tarea 503): cada utilidad es un grupo plegable de la pestaña «Este juego» del panel DEV, con su `resumen` y sus `atajos`
// (la fila fija de arriba). ppDevHaz envuelve cada acción: la hace, guarda y refresca el juego, y devuelve el aviso. Los textos de los botones
// siguen en español (es una herramienta de desarrollo); los títulos de grupo y los atajos nuevos llevan su inglés (idioma/en-dev.js), que traduce el panel al pintarlos.
const ppDevHaz = f => async () => { const aviso = await f(); ppGuarda(); ppRefrescaTodo(); return aviso; };
const ppDevAtajo = (texto, f) => ({ texto, hazlo: ppDevHaz(f) });
const ppDevAcc = {   // las acciones que usan un botón y, a veces, un atajo
  perlas: n => async () => ppDevPerlas(await PP_SRV.regala(n), n),
  corazones: () => { SAVE.vidas = PP_CFG.vida; SAVE.vidaT = Date.now(); },
  paseMas: () => ppPaseSuma(30),   // el pase lleva sus puntos aparte (SAVE.pase.p2)
  mundos: () => { if (!PP_P && !ppSigueCamino()) ppNuevaRuta(); PP_P.nivel = PP_TOTAL_NIVELES; PP_P.pendientes = []; ppGuardaCamino(); },
  companeros: () => ppColeGuarda(PP_COLE.todosAlMaximo(ppCole())),   // 5 estrellas y casillas al tope (Pepins, 25-11-2026)
  // tarea 835: todos menos los místicos, el mítico y el Panda, con las páginas sin cobrar, para recoger cada premio como un jugador (Pepins, 12-12-2026)
  albumListo: () => ppColeGuarda(PP_COLE.albumParaRecoger(ppCole())),
  misticosLlenos: () => PP_MIS.gana(PP_MIS.tengo()),   // la barra de todos los místicos que tienes, llena
};
// pinta botones en filas de `caja`: cada fila es una lista de [texto, accion]; el estado (si lo hay) se pone al día tras cada pulsación
function ppDevBotones(caja, filas, alTocar) {
  for (const fila of filas) {
    const d = document.createElement('div'); d.className = 'fila'; caja.append(d);
    for (const [txt, f] of fila) d.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: async () => { const aviso = await ppDevHaz(f)(); if (alTocar) alTocar(aviso); } }));
  }
}
const UTILIDADES_JUEGO = [{ titulo: 'Dinero y vidas', resumen: () => `${tr('Perlas')} ${SAVE.perlas || 0} · ${tr('Monedas')} ${SAVE.monedas} · ${tr('Corazones')} ${ppVidas()}`,
  atajos: [ppDevAtajo('+1000 perlas', ppDevAcc.perlas(1000)), ppDevAtajo('Llenar corazones', ppDevAcc.corazones)],
  pinta(caja) {
    const estado = Object.assign(document.createElement('p'), { textContent: ppDevEstado(), style: 'margin:4px 0;color:#9fd4e6' });
    caja.append(estado);
    const perlas = n => async () => { estado.textContent = tr('Pidiendo las perlas…'); return ppDevPerlas(await PP_SRV.regala(n), n); };
    ppDevBotones(caja, [
      [['+100 perlas', perlas(100)], ['+1000 perlas', perlas(1000)], ['+1000 monedas', () => { SAVE.monedas += 1000; }], ['+10000 monedas', () => { SAVE.monedas += 10000; }]],
      [['+5 de cada ayuda', () => { for (const k in PP_CFG.ayudas) ppDaAyuda(k, 5); }], ['Llenar corazones', ppDevAcc.corazones],
        ['Quitar corazones', () => { SAVE.vidas = 0; SAVE.vidaT = Date.now(); SAVE.infinitas = 0; }], ['Infinitos 1 h', () => ppDaInfinitas(60)]],
    ], aviso => { estado.textContent = (aviso ? aviso + ' · ' : '') + ppDevEstado(); });
    caja.append(Object.assign(document.createElement('p'), { textContent: tr('Perlas: con cuenta de probador y el monedero de Pop abierto las suma el servidor y son de verdad (como las del bloque «Probador»); si no, son de prueba y solo valen en este navegador.'), style: 'margin:4px 0;color:#9fd4e6' }));
  } }, { titulo: 'Tienda y ofertas', resumen: () => tr('Compras de prueba:') + ' ' + (SAVE.devCompras ? tr('SÍ') : tr('NO')),
  pinta(caja) {
    const pinta = () => {
      caja.innerHTML = '';
      ppDevBotones(caja, [[[(SAVE.devCompras ? '● ' : '') + tr('Compras con euros DE PRUEBA'), () => { SAVE.devCompras = !SAVE.devCompras; }],
        ['Volver a ver las ofertas', () => { SAVE.compras = {}; SAVE.vistoBienvenida = false; SAVE.atascoDia = ''; SAVE.regaloDia = ''; if (typeof PP_PASE_VISTO !== 'undefined') PP_PASE_VISTO.regalo = false; }],
        ['Hucha llena', () => { SAVE.hucha = PP_CFG.hucha.max; }]]], () => pinta());
    };
    pinta();
  } }, { titulo: 'Pase y regalos', resumen: () => tr('Pase premium:') + ' ' + (SAVE.pase && SAVE.pase.premium ? tr('SÍ') : tr('NO')),
  atajos: [ppDevAtajo('Pase +30', ppDevAcc.paseMas)],
  pinta(caja) {
    ppDevBotones(caja, [
      [['Pase: +30 puntos', ppDevAcc.paseMas], ['Pase premium sí/no', () => { const P = ppPaseAlDia(); P.premium = !P.premium; }],
        ['Todas las bandejas', () => { SAVE.bandejas = {}; for (const B of PP_BANDEJAS) SAVE.bandejas[B.id] = true; }], ['Racha al tope', () => { SAVE.racha = PP_CFG.racha.max; }]],
      [['Regalo: pasa 1 día', () => ppDevRegalo(1)], ['Regalo: falto 1 día', () => ppDevRegalo(2)], ['Regalo: falto 2 días', () => ppDevRegalo(3)],
        ['Regalo: de cero', () => { SAVE.diasSeguidos = null; SAVE.regaloDia = ''; PP_PASE_VISTO.regalo = false; }], ['Amigos: te adelanta uno', ppAdelantoDev]],
    ]);
  } }, { titulo: 'Mundos y compañeros', resumen: () => (SAVE.devCopiaCamino ? tr('Hay copia del camino guardada') : ''),
  atajos: [ppDevAtajo('Abrir todos los mundos', ppDevAcc.mundos), ppDevAtajo('Compañeros al máximo', ppDevAcc.companeros), ppDevAtajo('Álbum listo para recoger', ppDevAcc.albumListo)],
  pinta(caja) {
    const pinta = () => {
      caja.innerHTML = '';
      ppDevBotones(caja, [
        [['Abrir todos los mundos', ppDevAcc.mundos], ['Abrir todas las pesadillas', ppDevPesadillas]],   // Pepins, 26-11-2026
        [[(SAVE.devCopiaCamino ? '● ' : '') + tr('Ponerme en el jefe del Jardín'), ppDevAlJefe], ['Devolver mi partida', ppDevDevuelve]],
        [['Burbuja arcoíris: compañero nuevo', () => ppDevBurbuja(true)], ['Burbuja arcoíris: repetido', () => ppDevBurbuja(false)]],   // tarea #329: para probar el duelo por un escondido
        [['Todos los compañeros al máximo', ppDevAcc.companeros]],
        [['Nivel dorado hoy', () => PP_DORADO.fuerza()]],   // tarea 966: aunque hoy no tocara
        [['Excursión: que vuelva ya', () => PP_EXCURSION.fuerza()], ['Excursión: segunda plaza (sí o no)', PP_EXCURSION.fuerzaPlazas]],   // tareas 960 y 978
        [['Álbum listo para recoger', ppDevAcc.albumListo], ['Místicos con la barra llena', ppDevAcc.misticosLlenos]],   // tarea 835
        [[(PP_YOSHI.probando() ? '● ' : '') + tr('Ver el camino en píxeles (prueba)'), ppDevCaminoPixel]],   // tarea 584: la región 3 «Mundo Píxel»
      ], () => pinta());
    };
    pinta();
  } }, { titulo: 'Prácticas', resumen: () => `${PP_PRACTICAS_DATOS.lista.length + PP_PRACTICAS_AYUDAS.lista.length} ${tr('prácticas')}`, pinta(caja) {
    // una por botón: la abre ya (sin mirar récords ni el flag) y al acabar entra en su primer nivel enlazado (js/comun/practicas/practica-juego.js)
    const abre = id => () => {
      if (PP_P && PP_P.T) return tr('Sal antes del nivel');
      if (!PP_P && !ppSigueCamino()) ppNuevaRuta();
      const panel = document.getElementById('dev-panel'); if (panel) panel.hidden = true;
      PP_PRACTICA.abre(id); return '';
    };
    ppDevBotones(caja, [...PP_PRACTICAS_DATOS.lista, ...PP_PRACTICAS_AYUDAS.lista].map(p => [[p.titulo, abre(p.id)]]));
  } }, { titulo: 'Feria del finde', pinta(caja) {
  // finge el día moviendo solo la hora que lee la pantalla (ppFeriaAhora en js/comun/feria/feria-pantalla.js); el dominio no se toca
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#9fd4e6' });
  const pinta = () => { estado.textContent = `${tr('Hora de la feria:')} ${ppFeriaAhora().toLocaleString()} · ${tr('tickets')} ${SAVE.feria && SAVE.feria.estado ? SAVE.feria.estado.tickets : '-'}`; };
  const d = document.createElement('div'); d.className = 'fila';
  const boton = (txt, f) => d.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: () => { f(); ppGuarda(); ppRefrescaTodo(); pinta(); if (PP_PANT.actual === 'mapa') ppFeriaAlLlegar(); } }));
  boton('Viernes', () => ppFeriaDevDia(0, 10));
  boton('Domingo 22:00', () => ppFeriaDevDia(2, 22));
  boton('Lunes', () => ppFeriaDevDia(3, 10));
  boton('Hora real', () => { SAVE.devFeria = 0; });
  boton('+10 tickets', () => { const r = SAVE.feria && SAVE.feria.estado && PP_FERIA.suma(SAVE.feria.estado, 10); if (r && r.ok) SAVE.feria.estado = r.estado; });
  boton('Borrar la feria', () => { SAVE.feria = null; });
  caja.append(estado, d); pinta();
} }, { titulo: 'Mundo de Nieve (evento)', pinta(caja) {
  // mueve SAVE.evento y la hora del evento (la misma que la de la feria, ppFeriaAhora); el dominio no se toca (js/comun/evento/evento-juego.js, tarea 857)
  const estado = Object.assign(document.createElement('p'), { style: 'margin:4px 0;color:#9fd4e6' });
  const pinta = () => { estado.textContent = `${ppFeriaAhora().toLocaleString()} · ${tr('copos')} ${SAVE.evento && SAVE.evento.estado ? SAVE.evento.estado.copos : '-'}`; };
  const d = document.createElement('div'); d.className = 'fila';
  const boton = (txt, f) => d.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: () => { f(); ppGuarda(); ppRefrescaTodo(); pinta(); if (PP_PANT.actual === 'mapa') ppEventoAlLlegar(); } }));
  boton('Evento: +10 copos', ppEventoDevCopos);
  boton('Evento: borrar', () => { SAVE.evento = null; });
  boton('Evento: cerrar hoy', () => ppEventoDevHora(1));
  boton('Hora real', () => { SAVE.devFeria = 0; });
  caja.append(estado, d); pinta();
} }];
// la burbuja arcoíris sale en el próximo nivel normal con un compañero escondido que falta (o con un repetido); js/comun/coleccion/escondidos-juego.js
function ppDevBurbuja(nuevo) {
  const tiene = ppCole().tiene, id = nuevo ? PP_ESC.ids().find(x => !(x in tiene)) : Object.keys(tiene)[0];
  if (!id) return tr('Ya tienes todos los escondidos');
  ppEscGuardado().pend = { sale: true, az: [0, 0.5, 0.5], dev: id };
  const { mundo, l } = PP_ESC.DESDE;
  return `${tr('En el próximo nivel normal desde {m} {n} (no tutorial ni duelo) sale', { m: tr(PP_MUNDOS[mundo].nombre), n: l })} ${id}`;
}
// pone la hora del evento a las 12:00 de su último día más `dias` (0: a punto de cerrar; 1: ya cerrado, para ver la entrega sola) y, con `dias` null, en medio del evento
function ppEventoDevHora(dias) {
  const e = PP_EVENTO.EVENTOS[0], f = e.hasta, hoy = new Date();
  SAVE.devFeria = (dias === null ? new Date(e.desde[0], e.desde[1] - 1, e.desde[2] + 2, 12) : new Date(f[0], f[1] - 1, f[2] + dias, 12)) - hoy;
}
// suma 10 copos; si el evento no está abierto (hoy aún no, o ya cerró), mueve antes la hora al segundo día del evento
function ppEventoDevCopos() {
  if (!ppEventoAlDia().abierta) { ppEventoDevHora(null); ppEventoAlDia(); }
  const r = PP_EVENTO.suma(SAVE.evento.estado, 10);
  if (r.ok) SAVE.evento.estado = r.estado;
}
// pone la hora de la feria en el día `dias` tras el viernes de este finde (o del siguiente, de lunes a jueves) a las `hora`:00
function ppFeriaDevDia(dias, hora) {
  const hoy = new Date(), desdeViernes = (hoy.getDay() + 2) % 7, alViernes = desdeViernes < 3 ? -desdeViernes : 7 - desdeViernes;
  SAVE.devFeria = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + alViernes + dias, hora) - hoy;
}
// lo que dice el panel tras pedir perlas: de dónde han salido, o por qué no han llegado
const ppDevPerlas = (r, n) => (!r.ok ? PROBADOR.texto(r.error) : `+${n} ${tr('perlas')} ${r.prueba ? tr('de prueba (solo en este navegador)') : tr('de verdad (servidor)')}`);
// los botones «Regalo: …» del panel: mueven el día apuntado, cierran el panel y abren ya el regalo de hoy, para ver al momento qué toca
// (Pepins, 25-11-2026, tarea 383: antes había que volver al camino o tocar el botón Regalo, y parecía que no hacía nada)
function ppDevRegalo(n) {
  ppRegaloDevPasan(n); PP_PASE_VISTO.regalo = true;   // ya se enseña aquí: al volver al camino no sale otra vez
  const panel = document.getElementById('dev-panel');   // el panel de core (como en Pets): se cierra para que se vea la ventana
  if (panel) panel.hidden = true;
  ppVentanaRegalo();
}
const ppDevEstado = () => `${tr('Perlas')} ${SAVE.perlas || 0} · ${tr('Monedas')} ${SAVE.monedas} · ${tr('Corazones')} ${ppVidas()} · ${tr('Compras de prueba:')} ${SAVE.devCompras ? tr('SÍ') : tr('NO')}`;
// probar «ABRIR MUNDO 2» (tarea #95) sin perder el camino: guarda una copia (solo la primera vez) y deja el camino en el jefe del Jardín, sin fallos
function ppDevAlJefe() {
  if (PP_P && PP_P.T) return tr('Sal antes del nivel');
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();
  if (!SAVE.devCopiaCamino) { const { T, ...resto } = PP_P; SAVE.devCopiaCamino = JSON.parse(JSON.stringify(resto)); }
  const g = ppInicioMundo(1) - 1;
  PP_P.nivel = g; PP_P.pendientes = [];
  if (SAVE.fallos) delete SAVE.fallos[ppPrefijo(0) + g];
  ppGuardaCamino();
  return tr('Camino en el jefe del Jardín (copia guardada)');
}
// todos los niveles de pesadilla de todos los mundos, para jugar el que quieras (Pepins, 26-11-2026): la pesadilla se abre al ganar el
// difícil entero (ppPesAbierta en js/comun/partida/partida.js), así que se dan por pasados el camino, los difíciles y las pesadillas. Lo ya avanzado
// no baja
function ppDevPesadillas() {
  if (PP_P && PP_P.T) return tr('Sal antes del nivel');
  if (!PP_P && !ppSigueCamino()) ppNuevaRuta();
  PP_P.nivel = PP_TOTAL_NIVELES; PP_P.pendientes = []; PP_P.pes = PP_P.pes || {};
  PP_MUNDOS.forEach((M, m) => { PP_P.dif[m] = Math.max(PP_P.dif[m] || 0, M.niveles); PP_P.pes[m] = Math.max(PP_P.pes[m] || 0, M.niveles); });
  ppGuardaCamino();
  return tr('Todas las pesadillas abiertas');
}
// vuelve el camino de la copia; las perlas y lo demás no se tocan
function ppDevDevuelve() {
  if (PP_P && PP_P.T) return tr('Sal antes del nivel');
  if (!SAVE.devCopiaCamino) return tr('No hay copia guardada');
  SAVE.run = SAVE.devCopiaCamino; SAVE.devCopiaCamino = null;
  PP_P = null; ppSigueCamino();
  return tr('Partida devuelta');
}
// pinta el camino que estés viendo con el arte en píxeles de un mundo de la región 3 (js/comun/dibujo/yoshi-nuevo.js); cada toque pasa
// al siguiente mundo píxel y, tras el último, vuelve al camino de siempre
function ppDevCaminoPixel() {
  const lista = PP_YOSHI.pixeles, i = lista.indexOf(PP_YOSHI.probando());
  PP_YOSHI.probar(i + 1 < lista.length ? lista[i + 1] : null);
  return PP_YOSHI.probando() ? tr('Ve al camino: sale con el arte en píxeles') : tr('Camino de siempre');
}
